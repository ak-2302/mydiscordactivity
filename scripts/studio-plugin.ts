import { readFile, rename, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Plugin } from 'vite';
import { isCustomApps } from '../src/studio/model.ts';

export function studioPlugin(): Plugin {
  const file = resolve('src/apps/custom.json');
  function reply(res: ServerResponse, status: number, body: unknown) {
    res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(body));
  }
  async function handle(req: IncomingMessage, res: ServerResponse) {
    const address = req.socket.remoteAddress;
    const host = req.headers.host ?? '';
    const origin = req.headers.origin;
    if (
      !['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(address ?? '') ||
      !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host) ||
      (origin && origin !== `http://${host}`)
    )
      return reply(res, 403, { error: 'ローカル開発環境でのみ利用できます。' });
    if (req.method === 'GET') {
      return reply(res, 200, JSON.parse(await readFile(file, 'utf8')));
    }
    if (req.method !== 'PUT' || req.headers['content-type']?.split(';')[0] !== 'application/json') {
      return reply(res, 405, { error: 'JSON の PUT を使用してください。' });
    }
    const chunks: Buffer[] = [];
    let size = 0;
    for await (const chunk of req) {
      const buffer = Buffer.from(chunk);
      size += buffer.length;
      if (size > 2_000_000) return reply(res, 413, { error: 'データが大きすぎます。' });
      chunks.push(buffer);
    }
    const apps: unknown = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    if (!isCustomApps(apps)) return reply(res, 400, { error: 'アプリの形式が無効です。' });
    const temporary = `${file}.${crypto.randomUUID()}.tmp`;
    await writeFile(temporary, JSON.stringify(apps, null, 2) + '\n');
    await rename(temporary, file);
    return reply(res, 200, { ok: true });
  }
  return {
    name: 'local-app-studio',
    apply: 'serve',
    handleHotUpdate(context) {
      if (resolve(context.file) === file) {
        context.server.ws.send({ type: 'custom', event: 'studio:apps-changed' });
        return [];
      }
    },
    configureServer(server) {
      server.middlewares.use('/__studio/apps', (req, res) => {
        void handle(req, res).catch(() => {
          if (!res.headersSent) reply(res, 400, { error: '保存データを処理できませんでした。' });
        });
      });
    },
  };
}
