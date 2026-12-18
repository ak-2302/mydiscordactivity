import { describe, expect, it } from 'vitest';
import { calculate } from '../src/apps/calculator';
import { emptyState, normalizeState } from '../src/storage/state';
import { apps } from '../src/apps/registry';
import worker, { verifySignature } from '../worker/index';

describe('calculator', () => {
  it('respects precedence, parentheses and unary signs', () => {
    expect(calculate('2 + 3 * (4 - 1)')).toBe(11);
    expect(calculate('-2 * .5')).toBe(-1);
  });
  it('rejects invalid expressions and non-finite results', () => {
    for (const input of ['1/0', 'alert(1)', '(2+1', '2 3', ''])
      expect(() => calculate(input)).toThrow();
  });
});

describe('workspace', () => {
  it('normalizes malformed and duplicate state', () => {
    expect(normalizeState(null)).toEqual(emptyState());
    expect(
      normalizeState({
        favorites: ['notes', 'notes', 3],
        theme: 'bad',
        data: { notes: 'ok', bad: 3 },
      }),
    ).toEqual({ ...emptyState(), favorites: ['notes'], data: { notes: 'ok' } });
  });
  it('has unique app ids and personal mode', () => {
    expect(new Set(apps.map((a) => a.id)).size).toBe(apps.length);
    expect(apps.every((a) => a.modes.includes('personal'))).toBe(true);
  });
});

describe('worker', () => {
  it('fails closed without configuration', async () => {
    const token = await worker.fetch(
      new Request('https://example.test/api/token', { method: 'POST' }),
      {},
    );
    const state = await worker.fetch(new Request('https://example.test/api/state'), {});
    const interaction = await worker.fetch(
      new Request('https://example.test/api/interactions', { method: 'POST' }),
      {},
    );
    expect([token.status, state.status, interaction.status]).toEqual([503, 401, 503]);
  });
  it('verifies signed interaction bodies', async () => {
    const keys = await crypto.subtle.generateKey('Ed25519', true, ['sign', 'verify']);
    const hex = (buf: ArrayBuffer) =>
      [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
    const publicKey = hex(await crypto.subtle.exportKey('raw', keys.publicKey));
    const sig = hex(
      await crypto.subtle.sign(
        'Ed25519',
        keys.privateKey,
        new TextEncoder().encode('123{"type":1}'),
      ),
    );
    expect(await verifySignature('{"type":1}', '123', sig, publicKey)).toBe(true);
    expect(await verifySignature('{"type":2}', '123', sig, publicKey)).toBe(false);
    expect(await verifySignature('', '', 'bad', publicKey)).toBe(false);
  });
});

describe('authenticated state', () => {
  it('rejects tokens belonging to another application', async () => {
    const { vi } = await import('vitest');
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(
        Response.json({ application: { id: '999' }, user: { id: '123' }, scopes: ['identify'] }),
      );
    try {
      const response = await worker.fetch(
        new Request('https://example.test/api/state', {
          headers: { Authorization: 'Bearer token' },
        }),
        { DISCORD_CLIENT_ID: '456' },
      );
      expect(response.status).toBe(401);
    } finally {
      fetchMock.mockRestore();
    }
  });

  it('uses the verified Discord user id for writes', async () => {
    const { vi } = await import('vitest');
    const bind = vi.fn().mockReturnValue({ run: vi.fn().mockResolvedValue({}) });
    const prepare = vi.fn().mockReturnValue({ bind });
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(
        Response.json({ application: { id: '456' }, user: { id: '123' }, scopes: ['identify'] }),
      );
    try {
      const response = await worker.fetch(
        new Request('https://example.test/api/state', {
          method: 'PUT',
          headers: { Authorization: 'Bearer token', 'Content-Type': 'application/json' },
          body: JSON.stringify({ user_id: '999', data: { notes: 'hello' } }),
        }),
        {
          DISCORD_CLIENT_ID: '456',
          DB: { prepare } as unknown as import('@cloudflare/workers-types').D1Database,
        },
      );
      expect(response.status).toBe(200);
      expect(bind).toHaveBeenCalledWith('123', expect.any(String));
    } finally {
      fetchMock.mockRestore();
    }
  });
});

it('returns the Discord attachment URL for a verified GIF upload', async () => {
  const { vi } = await import('vitest');
  const fetchMock = vi
    .spyOn(globalThis, 'fetch')
    .mockResolvedValueOnce(
      Response.json({ application: { id: '456' }, user: { id: '123' }, scopes: ['identify'] }),
    )
    .mockResolvedValueOnce(
      Response.json({ attachment: { url: 'https://cdn.discordapp.com/example.gif' } }),
    );
  try {
    const form = new FormData();
    form.append('file', new Blob(['GIF89a'], { type: 'image/gif' }), 'test.gif');
    const response = await worker.fetch(
      new Request('https://example.test/api/attachment', {
        method: 'POST',
        headers: { Authorization: 'Bearer token' },
        body: form,
      }),
      { DISCORD_CLIENT_ID: '456' },
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ url: 'https://cdn.discordapp.com/example.gif' });
  } finally {
    fetchMock.mockRestore();
  }
});

it('updates only the entry point handler and verifies it', async () => {
  const { vi } = await import('vitest');
  const { configureEntry } = await import('../worker/setup-entry');
  const fetchMock = vi
    .spyOn(globalThis, 'fetch')
    .mockResolvedValueOnce(Response.json({ access_token: 'test' }))
    .mockResolvedValueOnce(Response.json([{ id: '42', type: 4, handler: 2 }]))
    .mockResolvedValueOnce(Response.json({ id: '42', handler: 1 }))
    .mockResolvedValueOnce(Response.json({ id: '42', handler: 1 }));
  try {
    expect(await configureEntry('123', 'test-secret')).toBe('ok');
    expect(fetchMock.mock.calls[2][1]?.method).toBe('PATCH');
  } finally {
    fetchMock.mockRestore();
  }
});
