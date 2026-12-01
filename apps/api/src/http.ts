import { zValidator } from '@hono/zod-validator';
import type { ValidationTargets } from 'hono';
import { HTTPException } from 'hono/http-exception';
import type { ContentfulStatusCode } from 'hono/utils/http-status';
import type { ZodType } from 'zod';

/** Formato único de erro da API: `{ error: { code, message } }`, com a mensagem em português. */
export interface ApiErrorBody {
  error: { code: string; message: string };
}

export const errorBody = (code: string, message: string): ApiErrorBody => ({ error: { code, message } });

/** Interrompe a requisição com um erro no formato da API. */
export function fail(status: ContentfulStatusCode, code: string, message: string): never {
  throw new HTTPException(status, { res: Response.json(errorBody(code, message), { status }) });
}

/** `zValidator` que responde 400 com a primeira mensagem do Zod (ex.: "Informe o produto"). */
export const validate = <T extends ZodType, K extends keyof ValidationTargets>(target: K, schema: T) =>
  zValidator(target, schema, (result, c) => {
    if (!result.success) {
      const issue = result.error.issues[0];
      return c.json(errorBody('invalid_input', issue?.message ?? 'Dados inválidos'), 400);
    }
  });
