// 一度だけ実行する Entry Point 設定。完了後に Cron 設定を撤去する。
export async function configureEntry(id: string, secret: string): Promise<string> {
  const tokenResponse = await fetch('https://discord.com/api/v10/oauth2/token', {
    method: 'POST',
    body: new URLSearchParams({
      grant_type: 'client_credentials',
      client_id: id,
      client_secret: secret,
      scope: 'applications.commands.update',
    }),
  });
  if (!tokenResponse.ok) return `token:${tokenResponse.status}`;
  const { access_token } = (await tokenResponse.json()) as { access_token: string };
  const headers = { Authorization: `Bearer ${access_token}`, 'Content-Type': 'application/json' };
  const endpoint = `https://discord.com/api/v10/applications/${id}/commands`;
  const list = await fetch(endpoint, { headers });
  if (!list.ok) return `list:${list.status}`;
  const commands = (await list.json()) as { id: string; type: number; handler?: number }[];
  const entry = commands.find((command) => command.type === 4);
  if (!entry) return 'entry-missing';
  if (entry.handler !== 1) {
    const update = await fetch(`${endpoint}/${entry.id}`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify({ handler: 1, integration_types: [1], contexts: [0, 1, 2] }),
    });
    if (!update.ok) return `update:${update.status}`;
  }
  const verify = await fetch(`${endpoint}/${entry.id}`, { headers });
  if (!verify.ok) return `verify:${verify.status}`;
  const result = (await verify.json()) as { handler?: number };
  return result.handler === 1 ? 'ok' : 'verification-failed';
}
