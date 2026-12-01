import type { Db } from './db/client.ts';
import type { Config } from './env.ts';

/** Dependências injetadas no app: o servidor local, a Vercel e os testes montam cada uma do seu jeito. */
export interface Deps {
  db: Db;
  config: Config;
  now: () => Date;
}
