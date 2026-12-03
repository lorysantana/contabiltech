/** Código do Postgres (SQLSTATE) de um erro do banco; o Drizzle guarda o erro original em `cause`. */
function codigo(e: unknown): string | undefined {
  for (let x = e; x instanceof Error; x = x.cause) if ('code' in x && typeof x.code === 'string') return x.code;
  return undefined;
}

/** Registro ainda usado por outra tabela: `foreign_key_violation` ou `restrict_violation`. */
export const erroEmUso = (e: unknown) => ['23503', '23001'].includes(codigo(e) ?? '');

/** Valor repetido numa coluna única. */
export const erroDuplicado = (e: unknown) => codigo(e) === '23505';
