const { DISCORD_CLIENT_ID: id, DISCORD_CLIENT_SECRET: secret } = process.env;
if (!id || !secret)
  throw new Error('DISCORD_CLIENT_ID と DISCORD_CLIENT_SECRET を設定してください。');

const tokenResponse = await fetch('https://discord.com/api/v10/oauth2/token', {
  method: 'POST',
  body: new URLSearchParams({
    grant_type: 'client_credentials',
    client_id: id,
    client_secret: secret,
    scope: 'applications.commands.update',
  }),
});
if (!tokenResponse.ok) throw new Error(`トークン取得失敗: ${tokenResponse.status}`);
const { access_token } = await tokenResponse.json();
const endpoint = `https://discord.com/api/v10/applications/${id}/commands`;
const headers = { Authorization: `Bearer ${access_token}`, 'Content-Type': 'application/json' };
const list = await fetch(endpoint, { headers });
if (!list.ok) throw new Error(`コマンド取得失敗: ${list.status}`);
const commands = await list.json();
const entry = commands.find((command) => command.type === 4);
const payload = {
  name: 'launch',
  description: 'Dockyard を起動',
  type: 4,
  handler: 1,
  integration_types: [1],
  contexts: [0, 1, 2],
};
const response = await fetch(entry ? `${endpoint}/${entry.id}` : endpoint, {
  method: entry ? 'PATCH' : 'POST',
  headers,
  body: JSON.stringify(payload),
});
if (!response.ok) throw new Error(`Entry Point 更新失敗: ${response.status}`);
console.log('Entry Point を APP_HANDLER に設定しました。');
