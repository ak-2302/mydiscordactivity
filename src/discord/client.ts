import type { DiscordSDK } from '@discord/embedded-app-sdk';

export interface DiscordSession {
  sdk: DiscordSDK;
  token: string;
  username: string;
  userId: string;
}

export async function connectDiscord(): Promise<DiscordSession | null> {
  const id = import.meta.env.VITE_DISCORD_CLIENT_ID;
  if (!id || !new URLSearchParams(window.location.search).has('frame_id')) return null;
  const { DiscordSDK } = await import('@discord/embedded-app-sdk');
  const sdk = new DiscordSDK(id);
  await sdk.ready();
  const { code } = await sdk.commands.authorize({
    client_id: id,
    response_type: 'code',
    state: '',
    prompt: 'none',
    scope: ['identify'],
  });
  const response = await fetch('/api/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code }),
  });
  if (!response.ok) throw new Error('Discordの認証に失敗しました');
  const { access_token: token } = (await response.json()) as { access_token: string };
  const auth = await sdk.commands.authenticate({ access_token: token });
  if (!auth?.user) throw new Error('Discordのユーザー情報を取得できませんでした');
  return {
    sdk,
    token,
    username: auth.user.global_name ?? auth.user.username,
    userId: auth.user.id,
  };
}

export async function shareText(session: DiscordSession | null, text: string): Promise<void> {
  if (session) {
    if (text.length > 1000) throw new Error('Discordへの共有は1000文字以内にしてください。');
    const result = await session.sdk.commands.shareLink({
      message: text,
    });
    if (!result.success) throw new Error('共有がキャンセルされました');
  } else {
    await navigator.clipboard.writeText(text);
  }
}
