/*
 * A Api do app. Com `npm run dev:mock` (modo "mock" do Vite) as rotas são respondidas pelo servidor
 * em memória de `api/mock`; nos demais modos, pela API real via fetch. O import dinâmico dentro da
 * condição constante deixa o mock e os dados fictícios fora do build de produção.
 */
import { createApi } from './client';
import { httpTransport } from './http';

export const IS_MOCK = import.meta.env.MODE === 'mock';

export const api = createApi(IS_MOCK ? (await import('./mock')).mockTransport : httpTransport);

export type { Api } from './client';
export { ApiError } from './transport';
