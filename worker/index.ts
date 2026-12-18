import type { D1Database } from '@cloudflare/workers-types';
import { configureEntry } from './setup-entry';

interface Env {
  DISCORD_CLIENT_ID?: string;
  DISCORD_CLIENT_SECRET?: string;
  DISCORD_PUBLIC_KEY?: string;
  DB?: D1Database;
}

const json = (body: unknown, status = 200) =>
  Response.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store' },
  });

async function readBytes(request: Request, max: number): Promise<Uint8Array<ArrayBuffer>> {
  const reader = request.body?.getReader();
  if (!reader) throw new Error('empty');
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > max) {
      await reader.cancel();
      throw new Error('too large');
    }
    chunks.push(value);
  }
  const buffer = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    buffer.set(chunk, offset);
    offset += chunk.length;
  }
  return buffer;
}

async function readJson(request: Request, max: number): Promise<unknown> {
  return JSON.parse(new TextDecoder().decode(await readBytes(request, max)));
}

export async function verifySignature(
  body: string,
  timestamp: string,
  signature: string,
  publicKey: string,
): Promise<boolean> {
  if (!/^[0-9a-f]{128}$/i.test(signature) || !/^[0-9a-f]{64}$/i.test(publicKey)) return false;
  const hex = (s: string) => Uint8Array.from(s.match(/../g)!, (x) => parseInt(x, 16));
  try {
    const key = await crypto.subtle.importKey('raw', hex(publicKey), { name: 'Ed25519' }, false, [
      'verify',
    ]);
    return await crypto.subtle.verify(
      'Ed25519',
      key,
      hex(signature),
      new TextEncoder().encode(timestamp + body),
    );
  } catch {
    return false;
  }
}

async function userId(request: Request, env: Env): Promise<string | null> {
  const token = request.headers.get('Authorization')?.match(/^Bearer ([^\s]+)$/)?.[1];
  if (!token || !env.DISCORD_CLIENT_ID) return null;
  const response = await fetch('https://discord.com/api/v10/oauth2/@me', {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) return null;
  const data = (await response.json()) as {
    application?: { id: string };
    user?: { id: string };
    scopes?: string[];
  };
  return data.application?.id === env.DISCORD_CLIENT_ID &&
    data.scopes?.includes('identify') &&
    /^\d+$/.test(data.user?.id ?? '')
    ? data.user!.id
    : null;
}

export default {
  async scheduled(_controller: unknown, env: Env): Promise<void> {
    if (!env.DB || !env.DISCORD_CLIENT_ID || !env.DISCORD_CLIENT_SECRET) return;
    const previous = await env.DB.prepare('SELECT state FROM user_state WHERE user_id = ?')
      .bind('__dockyard_setup__')
      .first<{ state: string }>();
    if (previous && JSON.parse(previous.state).status === 'ok') return;
    let status = 'request-failed';
    try {
      status = await configureEntry(env.DISCORD_CLIENT_ID, env.DISCORD_CLIENT_SECRET);
    } catch {
      /* 認証情報をログに出さず再試行する */
    }
    await env.DB.prepare(
      'INSERT INTO user_state (user_id, state) VALUES (?, ?) ON CONFLICT(user_id) DO UPDATE SET state = excluded.state, updated_at = CURRENT_TIMESTAMP',
    )
      .bind('__dockyard_setup__', JSON.stringify({ status }))
      .run();
  },
  async fetch(request: Request, env: Env): Promise<Response> {
    const path = new URL(request.url).pathname;
    try {
      if (path === '/api/setup-status' && request.method === 'GET' && env.DB) {
        const row = await env.DB.prepare('SELECT state FROM user_state WHERE user_id = ?')
          .bind('__dockyard_setup__')
          .first<{ state: string }>();
        return json({ status: row ? JSON.parse(row.state).status : 'pending' });
      }
      if (path === '/api/token' && request.method === 'POST') {
        if (!env.DISCORD_CLIENT_ID || !env.DISCORD_CLIENT_SECRET)
          return json({ error: 'not configured' }, 503);
        const data = (await readJson(request, 4096)) as { code?: unknown };
        if (!data || typeof data.code !== 'string' || !data.code)
          return json({ error: 'invalid code' }, 400);
        const response = await fetch('https://discord.com/api/v10/oauth2/token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({
            client_id: env.DISCORD_CLIENT_ID,
            client_secret: env.DISCORD_CLIENT_SECRET,
            grant_type: 'authorization_code',
            code: data.code,
          }),
        });
        if (!response.ok) return json({ error: 'exchange failed' }, 401);
        const result = (await response.json()) as { access_token: string };
        return json({ access_token: result.access_token });
      }
      if (path === '/api/attachment' && request.method === 'POST') {
        if (!(await userId(request, env))) return json({ error: 'unauthorized' }, 401);
        const bytes = await readBytes(request, 8 * 1024 * 1024 + 65536);
        const form = await new Request('https://local.invalid', {
          method: 'POST',
          headers: { 'Content-Type': request.headers.get('Content-Type') ?? '' },
          body: bytes,
        }).formData();
        const file = form.get('file');
        if (!file || typeof file === 'string' || file.size > 8 * 1024 * 1024)
          return json({ error: 'invalid file' }, 400);
        const magic = new TextDecoder().decode(await file.slice(0, 6).arrayBuffer());
        if (magic !== 'GIF87a' && magic !== 'GIF89a') return json({ error: 'invalid GIF' }, 400);
        const upload = new FormData();
        upload.append('file', new Blob([file], { type: 'image/gif' }), 'animation.gif');
        const response = await fetch(
          `https://discord.com/api/v10/applications/${env.DISCORD_CLIENT_ID}/attachment`,
          {
            method: 'POST',
            headers: { Authorization: request.headers.get('Authorization')! },
            body: upload,
          },
        );
        if (!response.ok) return json({ error: 'upload failed' }, 502);
        const attachment = (await response.json()) as { attachment?: { url?: string } };
        if (!attachment.attachment?.url) return json({ error: 'invalid response' }, 502);
        return json({ url: attachment.attachment.url });
      }
      if (path === '/api/state' && (request.method === 'GET' || request.method === 'PUT')) {
        const id = await userId(request, env);
        if (!id) return json({ error: 'unauthorized' }, 401);
        if (!env.DB) return json({ error: 'database not configured' }, 503);
        if (request.method === 'GET') {
          const row = await env.DB.prepare('SELECT state FROM user_state WHERE user_id = ?')
            .bind(id)
            .first<{ state: string }>();
          return json({ state: row ? JSON.parse(row.state) : null });
        }
        const state = await readJson(request, 262144);
        if (!state || typeof state !== 'object' || Array.isArray(state))
          return json({ error: 'invalid state' }, 400);
        await env.DB.prepare(
          'INSERT INTO user_state (user_id, state) VALUES (?, ?) ON CONFLICT(user_id) DO UPDATE SET state = excluded.state, updated_at = CURRENT_TIMESTAMP',
        )
          .bind(id, JSON.stringify(state))
          .run();
        return json({ ok: true });
      }
      if (path === '/api/interactions' && request.method === 'POST') {
        if (!env.DISCORD_PUBLIC_KEY) return json({ error: 'not configured' }, 503);
        const signature = request.headers.get('X-Signature-Ed25519') ?? '';
        const timestamp = request.headers.get('X-Signature-Timestamp') ?? '';
        const length = Number(request.headers.get('Content-Length') ?? 0);
        if (length > 65536) return json({ error: 'too large' }, 413);
        const body = await request.text();
        if (
          body.length > 65536 ||
          !(await verifySignature(body, timestamp, signature, env.DISCORD_PUBLIC_KEY))
        )
          return json({ error: 'invalid signature' }, 401);
        const interaction = JSON.parse(body) as { type: number; data?: { type?: number } };
        if (interaction.type === 1) return json({ type: 1 });
        if (interaction.type === 2 && interaction.data?.type === 4) return json({ type: 12 });
        return json({ error: 'unsupported interaction' }, 400);
      }
      return json({ error: 'not found' }, 404);
    } catch {
      return json({ error: 'request failed' }, 400);
    }
  },
};
