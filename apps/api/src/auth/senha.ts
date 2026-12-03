import { randomInt } from 'node:crypto';
import bcrypt from 'bcryptjs';

/** Custo do bcrypt: cerca de 100 ms por senha, o bastante contra força bruta sem pesar no login. */
const CUSTO = 10;

/** Hash bcrypt da senha (RN01). A senha em si nunca é gravada. */
export const hashSenha = (senha: string) => bcrypt.hash(senha, CUSTO);

/** Confere a senha digitada com o hash guardado. */
export const confereSenha = (senha: string, hash: string) => bcrypt.compare(senha, hash);

/** Sem 0/O e 1/l/I: a senha provisória é ditada ou copiada à mão. */
const ALFABETO = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';

/** Senha provisória aleatória em três grupos de quatro, que o usuário é obrigado a trocar ao entrar. */
export function gerarSenhaProvisoria() {
  const grupo = () => Array.from({ length: 4 }, () => ALFABETO[randomInt(ALFABETO.length)]).join('');
  return [grupo(), grupo(), grupo()].join('-');
}
