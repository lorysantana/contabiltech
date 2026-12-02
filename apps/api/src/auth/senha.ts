import bcrypt from 'bcryptjs';

/** Custo do bcrypt: cerca de 100 ms por senha, o bastante contra força bruta sem pesar no login. */
const CUSTO = 10;

/** Hash bcrypt da senha (RN01). A senha em si nunca é gravada. */
export const hashSenha = (senha: string) => bcrypt.hash(senha, CUSTO);

/** Confere a senha digitada com o hash guardado. */
export const confereSenha = (senha: string, hash: string) => bcrypt.compare(senha, hash);
