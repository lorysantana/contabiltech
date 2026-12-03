import type { Usuario } from '@contabiltech/shared';
import type { ZodType } from 'zod';
import { ApiError } from '../transport';
import type { Db } from './db';

/** Onde o mock guarda o id do usuário logado (no navegador, localStorage). */
export interface SessionStore {
  get(): string | null;
  set(userId: string | null): void;
}

export interface Ctx {
  db: Db;
  session: SessionStore;
  /** Usuário logado; nas rotas públicas pode ser nulo. */
  user: Usuario;
  params: Record<string, string>;
  query: Record<string, string | undefined>;
  body: unknown;
}

export type Handler = (ctx: Ctx) => unknown;

/** Responde com erro no formato da API. */
export function fail(status: number, code: string, message: string): never {
  throw new ApiError(status, code, message);
}

/** Valida o corpo como a API (400 invalid_input com a primeira mensagem). */
export function parse<T>(schema: ZodType<T>, body: unknown): T {
  const r = schema.safeParse(body);
  if (!r.success) fail(400, 'invalid_input', r.error.issues[0]?.message ?? 'Dados inválidos.');
  return r.data;
}

/** Busca por id ou responde 404. */
export function found<T extends { id: string }>(list: T[], id: string, what: string): T {
  const x = list.find((v) => v.id === id);
  if (!x) fail(404, 'not_found', `${what} não ${what.endsWith('a') ? 'encontrada' : 'encontrado'}.`);
  return x;
}
