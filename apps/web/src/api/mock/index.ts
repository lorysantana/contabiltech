/*
 * Servidor em memória que responde às rotas de `routes.ts`, usado com `npm run dev:mock` enquanto a
 * API da Etapa 2 não existe. Casa método e caminho como um roteador HTTP, exige sessão e perfil
 * conforme o contrato e devolve cópias dos dados (nada da tela altera o "banco" sem uma rota).
 * Os dados voltam ao estado inicial ao recarregar a página; só a sessão fica no localStorage.
 */
import { HOJE, SALDO_INICIAL, seed, type SeedData } from '@contabiltech/shared/seed';
import { ROUTES, type RouteKey } from '../routes';
import { ApiError, UNAUTHORIZED_EVENT, type Transport } from '../transport';
import { fail, type SessionStore } from './context';
import { Db } from './db';
import { handlers } from './handlers';

const SESSION_KEY = 'contabiltech:sessao';

/** Sessão no localStorage, com memória como reserva (abas privadas, testes). */
function browserSession(): SessionStore {
  let mem: string | null = null;
  return {
    get: () => {
      try {
        return localStorage.getItem(SESSION_KEY);
      } catch {
        return mem;
      }
    },
    set: (v) => {
      mem = v;
      try {
        if (v) localStorage.setItem(SESSION_KEY, v);
        else localStorage.removeItem(SESSION_KEY);
      } catch {
        /* sem localStorage: fica só na memória */
      }
    },
  };
}

interface CompiledRoute {
  key: RouteKey;
  method: string;
  regex: RegExp;
  names: string[];
  static: boolean;
}

const COMPILED: CompiledRoute[] = (Object.keys(ROUTES) as RouteKey[])
  .map((key) => {
    const { method, path } = ROUTES[key];
    const names: string[] = [];
    const src = path.replace(/[.]/g, '\\.').replace(/:(\w+)/g, (_, n: string) => {
      names.push(n);
      return '([^/]+)';
    });
    return { key, method, regex: new RegExp(`^${src}$`), names, static: names.length === 0 };
  })
  // Caminhos fixos antes dos com parâmetro (/api/mantimentos/movimentacoes antes de /api/mantimentos/:id).
  .sort((a, b) => Number(b.static) - Number(a.static));

export interface MockOptions {
  data?: SeedData;
  hoje?: string;
  session?: SessionStore;
}

/** Cria um servidor novo (os testes criam um por caso). */
export function createMockTransport({ data = seed(), hoje = HOJE, session = browserSession() }: MockOptions = {}): Transport {
  const db = new Db(data, hoje, SALDO_INICIAL);

  return async ({ route, path, query = {}, body }) => {
    try {
      const match = COMPILED.filter((r) => r.method === route.method)
        .map((r) => ({ r, m: r.regex.exec(path) }))
        .find((x) => x.m);
      if (!match?.m) fail(404, 'not_found', 'Rota não encontrada');
      const spec = ROUTES[match.r.key];
      const params = Object.fromEntries(match.r.names.map((n, i) => [n, decodeURIComponent(match.m![i + 1])]));

      const userId = session.get();
      const user = userId ? db.usuarios.find((u) => u.id === userId) : undefined;
      if (spec.perfis !== 'publica') {
        if (!user) fail(401, 'unauthorized', 'Sua sessão expirou. Entre de novo.');
        if (!(spec.perfis as readonly string[]).includes(user.perfil)) fail(403, 'forbidden', 'Seu perfil não tem acesso a esta ação.');
        if (db.provisorias.has(user.id) && match.r.key !== 'sessao' && match.r.key !== 'trocarSenha') fail(403, 'trocar_senha', 'Troque a senha provisória para continuar.');
      }

      const out = handlers[match.r.key]({ db, session, user: user!, params, query, body: body === undefined ? undefined : structuredClone(body) });
      return out === undefined ? undefined : structuredClone(out);
    } catch (e) {
      if (e instanceof ApiError && e.status === 401 && route.perfis !== 'publica' && typeof window !== 'undefined') {
        window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
      }
      throw e;
    }
  };
}

export const mockTransport = createMockTransport();
