import { ApiError, queryString, UNAUTHORIZED_EVENT, type Transport } from './transport';

/** Transporte real: `fetch` na mesma origem, com o cookie de sessão. */
export const httpTransport: Transport = async ({ route, path, query, body }) => {
  let res: Response;
  try {
    res = await fetch(path + queryString(query), {
      method: route.method,
      credentials: 'same-origin',
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, 'offline', 'Sem conexão com o servidor. Verifique a internet e tente de novo.');
  }
  if (res.status === 204) return undefined;
  if (res.ok) {
    const type = res.headers.get('Content-Type') ?? '';
    return type.includes('application/json') ? res.json() : res.blob();
  }
  const err = (await res.json().catch(() => null)) as { error?: { code?: string; message?: string } } | null;
  if (res.status === 401) window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
  throw new ApiError(res.status, err?.error?.code ?? 'http_error', err?.error?.message ?? 'Algo deu errado. Tente de novo.');
};
