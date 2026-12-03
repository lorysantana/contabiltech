import { SENHA_TESTE } from '@contabiltech/shared/seed';
import { createApp } from './app.ts';
import type { Deps } from './context.ts';
import { openDatabase } from './db/client.ts';
import { loadSampleData } from './db/sample.ts';
import { loadConfig } from './env.ts';

/*
 * Ambiente de teste: PGlite em memória já migrado, dados do protótipo e relógio controlável. As
 * requisições passam pelo app inteiro (`app.request`), guardando os cookies como um navegador.
 */

export const APP_URL = 'https://contabiltech.test';
/** Cabeçalho que o navegador manda nas mutações; sem ele o CSRF do Hono recusa. */
export const ORIGIN = { Origin: APP_URL };

/** Resposta de teste: `json()` sem tipo, para os testes compararem o corpo livremente. */
// oxlint-disable-next-line typescript/no-explicit-any
export type TestResponse = Omit<Response, 'json'> & { json(): Promise<any> };

/** Status e erro de uma resposta, para comparar numa linha só. */
export async function erro(res: TestResponse): Promise<{ status: number; code: string; message: string }> {
  return { status: res.status, ...(await res.json()).error };
}

export interface SetupOptions {
  /** Instante atual. Padrão: o "hoje" do protótipo, 30/11/2026, ao meio-dia em São Paulo. */
  now?: string;
  /** Carrega os dados do protótipo (padrão). Com `false`, o banco fica só com o que as migrações criam. */
  sample?: boolean;
}

export async function setup(opts: SetupOptions = {}) {
  const database = await openDatabase('memory://');
  await database.migrate();
  if (opts.sample !== false) await loadSampleData(database.db);
  const clock = { now: new Date(opts.now ?? '2026-11-30T15:00:00Z') };
  const config = loadConfig({ NODE_ENV: 'test', APP_URL, DATABASE_URL: 'memory://' });
  const deps: Deps = { db: database.db, config, now: () => clock.now };
  const app = createApp(deps);

  /** Cookies do "navegador" do teste, por nome. */
  const cookies = new Map<string, string>();
  async function request(path: string, init: RequestInit = {}): Promise<TestResponse> {
    const headers = new Headers(init.headers);
    const jar = [...cookies].map(([k, v]) => `${k}=${v}`);
    if (jar.length) headers.set('Cookie', [headers.get('Cookie'), ...jar].filter(Boolean).join('; '));
    const res: TestResponse = await app.request(path, { ...init, headers });
    for (const set of res.headers.getSetCookie()) {
      const [pair, ...attrs] = set.split(';');
      const eq = pair.indexOf('=');
      const name = pair.slice(0, eq).trim();
      const value = pair.slice(eq + 1).trim();
      const expired = !value || attrs.some((a) => /^\s*max-age=0\s*$/i.test(a));
      if (expired) cookies.delete(name);
      else cookies.set(name, value);
    }
    return res;
  }
  /** Requisição com corpo JSON e a origem do app (mutações). */
  const json = (path: string, method: string, body?: unknown) =>
    request(path, {
      method,
      headers: { 'Content-Type': 'application/json', ...ORIGIN },
      body: body === undefined ? undefined : JSON.stringify(body),
    });

  /** Entra com um usuário dos dados de exemplo (senha de teste). */
  const entrar = (email: string, senha = SENHA_TESTE) => json('/api/auth/login', 'POST', { email, senha });

  return { app, deps, db: database.db, clock, cookies, request, json, entrar, close: () => database.close() };
}

export type TestEnv = Awaited<ReturnType<typeof setup>>;
