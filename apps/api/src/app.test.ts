import { afterAll, expect, test } from 'vitest';
import { createApp } from './app.ts';
import { openDatabase } from './db/client.ts';
import { loadConfig } from './env.ts';

const database = await openDatabase('memory://');
await database.migrate();
afterAll(() => database.close());

const app = createApp({
  db: database.db,
  config: loadConfig({ NODE_ENV: 'test', APP_URL: 'https://contabiltech.test' }),
  now: () => new Date('2026-12-01T12:00:00Z'),
});

test('GET /api/health responde ok', async () => {
  const res = await app.request('/api/health');
  expect(res.status).toBe(200);
  expect(res.headers.get('cache-control')).toBe('no-store');
  expect(await res.json()).toEqual({ ok: true, now: '2026-12-01T12:00:00.000Z' });
});

test('rota desconhecida devolve 404 no formato da API', async () => {
  const res = await app.request('/api/nao-existe');
  expect(res.status).toBe(404);
  expect(await res.json()).toEqual({ error: { code: 'not_found', message: 'Rota não encontrada' } });
});
