import type { RouteSpec } from './routes';

/** Erro de uma rota no formato da API: status HTTP, código e mensagem pronta para a tela. */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

/** Disparado quando uma rota responde 401: a sessão expirou e o app volta para o login. */
export const UNAUTHORIZED_EVENT = 'contabiltech:unauthorized';

export interface Request {
  route: RouteSpec;
  /** Caminho já com os parâmetros, sem a consulta (ex.: /api/contas/k12/pagamento). */
  path: string;
  query?: Record<string, string | undefined>;
  body?: unknown;
}

/** Leva a requisição até a API: `fetch` em produção (http.ts) ou o servidor em memória (mock). */
export type Transport = (req: Request) => Promise<unknown>;

/** Monta "?a=1&b=2" ignorando valores vazios. */
export function queryString(query: Request['query']) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(query ?? {})) if (v) p.set(k, v);
  const s = p.toString();
  return s ? `?${s}` : '';
}
