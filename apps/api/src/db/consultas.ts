import { mesesComMovimento, proximoMes, situacaoConta, type Conta, type ContaView, type ItemMantimento, type Lancamento, type LancamentoView, type Tipo } from '@contabiltech/shared';
import { and, asc, desc, eq, gte, isNull, lt, min, sql, type AnyColumn, type SQL } from 'drizzle-orm';
import { fail } from '../http.ts';
import type { Db } from './client.ts';
import { categorias, contasPagar, fornecedores, itensMantimento, lancamentos } from './schema.ts';

/*
 * Conversão das linhas do banco para os formatos da API e consultas usadas por mais de um módulo.
 * `db` pode ser também a transação em andamento.
 */

export function lancamentoApi(l: typeof lancamentos.$inferSelect): Lancamento {
  return {
    id: l.id,
    tipo: l.tipo,
    desc: l.descricao,
    valor: l.valor,
    data: l.data,
    cat: l.categoriaId,
    forma: l.forma,
    forn: l.fornecedorId ?? '',
    obs: l.obs,
    origem: l.origem,
  };
}

export function contaApi(c: typeof contasPagar.$inferSelect): Conta {
  return {
    id: c.id,
    desc: c.descricao,
    forn: c.fornecedorId ?? '',
    cat: c.categoriaId,
    valor: c.valor,
    venc: c.vencimento,
    status: c.status,
    pagoEm: c.pagoEm ?? '',
    forma: c.forma,
    recorrente: c.recorrente,
    lancId: c.lancamentoId ?? '',
  };
}

export const itemApi = (i: typeof itensMantimento.$inferSelect): ItemMantimento => ({
  id: i.id,
  nome: i.nome,
  grupo: i.grupo,
  un: i.unidade,
  qtd: i.quantidade,
  min: i.estoqueMinimo,
});

/** Datas dentro do mês (aaaa-mm). */
export const noMes = (data: AnyColumn, mes: string) => and(gte(data, `${mes}-01`), lt(data, `${proximoMes(mes)}-01`));

/** Meses com movimento no caixa, do primeiro lançamento até o mês de `hoje`. */
export async function listarMeses(db: Db, hoje: string) {
  const [{ primeira }] = await db.select({ primeira: min(lancamentos.data) }).from(lancamentos);
  return mesesComMovimento(primeira, hoje);
}

/** Itens do estoque (sem os excluídos), na ordem de cadastro. */
export async function listarItens(db: Db) {
  const rows = await db.select().from(itensMantimento).where(isNull(itensMantimento.excluidoEm)).orderBy(sql`length(${itensMantimento.id})`, asc(itensMantimento.id));
  return rows.map(itemApi);
}

/** Lançamentos com os nomes, do mais recente ao mais antigo (no mesmo dia, o último lançado vem antes). */
export async function listarLancamentos(db: Db, filtro?: SQL, limite?: number): Promise<LancamentoView[]> {
  const consulta = db
    .select({ l: lancamentos, catNome: categorias.nome, fornNome: fornecedores.nome })
    .from(lancamentos)
    .innerJoin(categorias, eq(categorias.id, lancamentos.categoriaId))
    .leftJoin(fornecedores, eq(fornecedores.id, lancamentos.fornecedorId))
    .where(filtro)
    .orderBy(desc(lancamentos.data), sql`length(${lancamentos.id}) desc`, desc(lancamentos.id));
  const rows = await (limite === undefined ? consulta : consulta.limit(limite));
  return rows.map((r) => ({ ...lancamentoApi(r.l), catNome: r.catNome, fornNome: r.fornNome ?? '' }));
}

/** Contas com os nomes e a situação em relação a `hoje` (RN05), por vencimento. */
export async function listarContas(db: Db, hoje: string, filtro?: SQL): Promise<ContaView[]> {
  const rows = await db
    .select({ c: contasPagar, catNome: categorias.nome, fornNome: fornecedores.nome })
    .from(contasPagar)
    .innerJoin(categorias, eq(categorias.id, contasPagar.categoriaId))
    .leftJoin(fornecedores, eq(fornecedores.id, contasPagar.fornecedorId))
    .where(filtro)
    .orderBy(contasPagar.vencimento, sql`length(${contasPagar.id})`, contasPagar.id);
  return rows.map((r) => {
    const c = contaApi(r.c);
    return { ...c, ...situacaoConta(c, hoje), catNome: r.catNome, fornNome: r.fornNome ?? '' };
  });
}

/** RN02: a categoria precisa existir e ser do tipo dado. O fornecedor é opcional, mas precisa existir. */
export async function checarCadastros(db: Db, { cat, forn, tipo }: { cat: string; forn: string; tipo: Tipo }) {
  const [c] = await db.select({ tipo: categorias.tipo }).from(categorias).where(eq(categorias.id, cat));
  if (c?.tipo !== tipo) fail(400, 'invalid_input', `Escolha uma categoria de ${tipo === 'E' ? 'entrada' : 'saída'}.`);
  if (!forn) return;
  const [f] = await db.select({ id: fornecedores.id }).from(fornecedores).where(eq(fornecedores.id, forn));
  if (!f) fail(400, 'invalid_input', 'Escolha um fornecedor cadastrado.');
}
