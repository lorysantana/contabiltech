import { afterEach, expect, test } from 'vitest';
import { setup, type TestEnv } from './testing.ts';

let env: TestEnv | undefined;
afterEach(() => env?.close());

test('GET /api/health responde ok com o relógio do app', async () => {
  env = await setup({ sample: false, now: '2026-12-01T12:00:00Z' });
  const res = await env.request('/api/health');
  expect(res.status).toBe(200);
  expect(res.headers.get('cache-control')).toBe('no-store');
  expect(await res.json()).toEqual({ ok: true, now: '2026-12-01T12:00:00.000Z' });
});

test('rota desconhecida devolve 404 no formato da API', async () => {
  env = await setup({ sample: false });
  const res = await env.request('/api/nao-existe');
  expect(res.status).toBe(404);
  expect(await res.json()).toEqual({ error: { code: 'not_found', message: 'Rota não encontrada' } });
});
