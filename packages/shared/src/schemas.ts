/*
 * Validação das entradas das rotas, com as mensagens do protótipo. O frontend usa estes schemas
 * para apontar o campo com erro antes de salvar; o mock (e a API da Etapa 2) responde 400
 * `invalid_input` com a primeira mensagem.
 */
import { z } from 'zod';
import { GRUPOS_ITEM, PERFIS } from './domain';

const EMAIL = /^\S+@\S+\.\S+$/;
const ISO = /^\d{4}-\d{2}-\d{2}$/;

const tipo = z.enum(['E', 'S']);
/** Dia que existe no calendário; anos antes de 2000 são erro de digitação ("0026"). */
const dataValida = (s: string) => ISO.test(s) && s >= '2000' && new Date(Date.parse(s) || 0).toISOString().slice(0, 10) === s;
const data = (msg: string) => z.string().refine(dataValida, msg);
/** Maior valor da coluna `integer` do banco, em centavos (R$ 21.474.836,47). */
const MAX_CENTAVOS = 2_147_483_647;
const centavos = (msg: string) => z.number({ error: msg }).int(msg).positive(msg).max(MAX_CENTAVOS, 'O valor é alto demais.');
/** Limite folgado para o estoque, longe do máximo da coluna do banco mesmo depois de muitas compras. */
const MAX_QTD = 1_000_000;
const QTD_ALTA = 'A quantidade é alta demais.';
const texto = z.string().trim();

export const credenciaisSchema = z.object({
  email: z.string().trim().regex(EMAIL, 'Informe um e-mail válido.'),
  senha: z.string().min(1, 'E-mail ou senha incorretos.'),
});

/** Troca da própria senha. O limite de 72 é o do bcrypt, que ignora o que passar disso. */
export const trocaSenhaSchema = z
  .object({
    atual: z.string().min(1, 'Informe a senha atual.'),
    nova: z.string().min(8, 'A nova senha precisa ter pelo menos 8 caracteres.').max(72, 'A nova senha pode ter no máximo 72 caracteres.'),
  })
  .refine((s) => s.nova !== s.atual, { path: ['nova'], message: 'A nova senha precisa ser diferente da atual.' });

/** RN02 e RN03: descrição, valor maior que zero, data e categoria são obrigatórios. */
export const lancamentoSchema = z.object({
  tipo,
  desc: texto.min(1, 'Informe uma descrição.'),
  valor: centavos('Informe um valor maior que zero.'),
  data: data('Informe a data.'),
  cat: z.string().min(1, 'Escolha uma categoria.'),
  forma: z.string(),
  forn: z.string(),
  obs: z.string(),
});

export const contaSchema = z.object({
  desc: texto.min(1, 'Informe uma descrição.'),
  valor: centavos('Informe um valor maior que zero.'),
  venc: data('Informe o vencimento.'),
  cat: z.string().min(1, 'Escolha uma categoria.'),
  forn: z.string(),
  recorrente: z.boolean(),
  forma: z.string(),
});

export const pagamentoSchema = z.object({
  valor: centavos('Informe o valor pago.'),
  pagoEm: data('Informe a data do pagamento.'),
  forma: z.string(),
});

export const movimentacaoSchema = z.object({
  item: z.string().min(1, 'Escolha o item.'),
  tipo,
  qtd: z.number({ error: 'Informe a quantidade.' }).int('Informe a quantidade.').positive('Informe a quantidade.').max(MAX_QTD, QTD_ALTA),
  data: data('Informe a data.'),
  obs: z.string(),
  caixa: z.boolean(),
  valor: z.number().int().min(0).max(MAX_CENTAVOS, 'O valor é alto demais.'),
  forma: z.string(),
});

export const itemSchema = z.object({
  nome: texto.min(1, 'Informe o nome do item.'),
  grupo: z.enum(GRUPOS_ITEM),
  un: texto.min(1, 'Informe a unidade.'),
  min: z.number({ error: 'Informe o mínimo.' }).int('Informe o mínimo.').min(0, 'Informe o mínimo.').max(MAX_QTD, QTD_ALTA),
  qtd: z.number().int().min(0).max(MAX_QTD, QTD_ALTA).optional(),
});

export const categoriaSchema = z.object({
  nome: texto.min(1, 'Informe o nome.'),
  tipo,
});

export const fornecedorSchema = z.object({
  nome: texto.min(1, 'Informe o nome.'),
  doc: z.string(),
  tel: z.string(),
});

export const usuarioSchema = z.object({
  nome: texto.min(1, 'Informe o nome.'),
  email: z.string().trim().regex(EMAIL, 'Informe um e-mail válido.'),
  perfil: z.enum(PERFIS),
});

/** Erros por campo (primeira mensagem de cada um), para os formulários. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? '');
    if (key && !out[key]) out[key] = issue.message;
  }
  return out;
}
