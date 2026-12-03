import { z } from 'zod';

/** Segredo do dev e dos testes, público no repositório: a produção recusa. */
const JWT_SECRET_DEV = 'segredo-de-desenvolvimento-nao-use-em-producao';

/** Configuração lida das variáveis de ambiente (`.env` no dev, painel da Vercel em produção). */
const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().default(3000),
  /** Ver `openDatabase`. No dev, o padrão é um PGlite em `apps/api/.data`. */
  DATABASE_URL: z.string().default('pglite://.data/dev'),
  /** Assina o token de sessão. Obrigatório em produção; no dev há um valor padrão. */
  JWT_SECRET: z.string().min(32, 'JWT_SECRET precisa ter pelo menos 32 caracteres').default(JWT_SECRET_DEV),
  /** Endereço público do app (frontend e API no mesmo domínio). */
  APP_URL: z.url().default('http://localhost:5173'),
});

export type Config = z.infer<typeof schema>;

export function loadConfig(env: Record<string, string | undefined> = process.env): Config {
  const config = schema.parse(env);
  if (config.NODE_ENV === 'production' && !/^postgres(ql)?:\/\//.test(config.DATABASE_URL)) {
    throw new Error('Em produção, DATABASE_URL deve ser a URL do Neon');
  }
  if (config.NODE_ENV === 'production' && config.JWT_SECRET === JWT_SECRET_DEV) {
    throw new Error('Em produção, JWT_SECRET é obrigatório');
  }
  // Com o padrão do dev, o cookie de sessão sairia sem `Secure`.
  if (config.NODE_ENV === 'production' && !config.APP_URL.startsWith('https://')) {
    throw new Error('Em produção, APP_URL deve ser o endereço https do app');
  }
  return config;
}

/** Recursos de desenvolvimento existem só fora de produção. */
export const isDev = (config: Config) => config.NODE_ENV !== 'production';
