import { proximoMes, saldoCaixa, type RelatorioMensal, type Tipo, type TotalCategoria } from '@contabiltech/shared';
import { and, count, eq, lt, sum } from 'drizzle-orm';
import type { Db } from '../db/client.ts';
import { noMes } from '../db/consultas.ts';
import { categorias, configuracao, itensMantimento, lancamentos, movimentacoesEstoque } from '../db/schema.ts';

/** Saldo do caixa interno ao fim do mês `ate` (aaaa-mm), ou de todo o período (RN07). */
export async function saldoDoCaixa(db: Db, ate?: string) {
  const [[config], totais] = await Promise.all([
    db.select({ saldoInicial: configuracao.saldoInicial }).from(configuracao),
    db
      .select({ tipo: lancamentos.tipo, total: sum(lancamentos.valor).mapWith(Number) })
      .from(lancamentos)
      .where(ate ? lt(lancamentos.data, `${proximoMes(ate)}-01`) : undefined)
      .groupBy(lancamentos.tipo),
  ]);
  const total = (t: Tipo) => totais.find((x) => x.tipo === t)?.total ?? 0;
  return saldoCaixa(config?.saldoInicial ?? 0, total('E'), total('S'));
}

/** Fechamento do mês (RN07): totais, saldo, categorias e consumo, do maior para o menor. */
export async function relatorioMensal(db: Db, mes: string): Promise<RelatorioMensal> {
  const [porCategoria, consumo, saldoFinal] = await Promise.all([
    db
      .select({ tipo: lancamentos.tipo, cat: categorias.id, nome: categorias.nome, valor: sum(lancamentos.valor).mapWith(Number), n: count() })
      .from(lancamentos)
      .innerJoin(categorias, eq(categorias.id, lancamentos.categoriaId))
      .where(noMes(lancamentos.data, mes))
      .groupBy(lancamentos.tipo, categorias.id, categorias.nome),
    db
      .select({
        item: itensMantimento.id,
        nome: itensMantimento.nome,
        un: itensMantimento.unidade,
        excluidoEm: itensMantimento.excluidoEm,
        qtd: sum(movimentacoesEstoque.quantidade).mapWith(Number),
      })
      .from(movimentacoesEstoque)
      .innerJoin(itensMantimento, eq(itensMantimento.id, movimentacoesEstoque.itemId))
      .where(and(eq(movimentacoesEstoque.tipo, 'S'), noMes(movimentacoesEstoque.data, mes)))
      .groupBy(itensMantimento.id),
    saldoDoCaixa(db, mes),
  ]);

  const resumo = (tipo: Tipo) => {
    const linhas = porCategoria.filter((c) => c.tipo === tipo).sort((a, b) => b.valor - a.valor || a.nome.localeCompare(b.nome, 'pt-BR'));
    return {
      total: linhas.reduce((s, c) => s + c.valor, 0),
      n: linhas.reduce((s, c) => s + c.n, 0),
      categorias: linhas.map(({ cat, nome, valor }): TotalCategoria => ({ cat, nome, valor })),
    };
  };
  const e = resumo('E');
  const s = resumo('S');
  return {
    mes,
    entradas: e.total,
    saidas: s.total,
    nEntradas: e.n,
    nSaidas: s.n,
    saldoFinal,
    entradasPorCategoria: e.categorias,
    saidasPorCategoria: s.categorias,
    consumo: consumo
      .sort((a, b) => b.qtd - a.qtd || a.nome.localeCompare(b.nome, 'pt-BR'))
      .map(({ item, nome, un, excluidoEm, qtd }) => ({ item, nome: excluidoEm ? null : nome, un: excluidoEm ? '' : un, qtd })),
  };
}
