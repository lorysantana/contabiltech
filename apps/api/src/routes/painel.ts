import { addDias, emBaixa, type FluxoMes, type Painel, type Tipo } from '@contabiltech/shared';
import { eq, gte, sql, sum } from 'drizzle-orm';
import { Hono } from 'hono';
import { exigeSessao, type AuthEnv } from '../auth/middleware.ts';
import type { Deps } from '../context.ts';
import { hojeEmSaoPaulo } from '../datas.ts';
import { listarContas, listarItens, listarLancamentos, listarMeses } from '../db/consultas.ts';
import { contasPagar, lancamentos } from '../db/schema.ts';
import { relatorioMensal, saldoDoCaixa } from '../relatorios/mensal.ts';

/** Visão geral do caixa, das contas e do estoque, para todos os perfis. */
export function painelRoutes(deps: Deps) {
  const { db } = deps;

  /** Entradas e saídas dos últimos 3 meses com movimento. */
  async function fluxo(hoje: string): Promise<FluxoMes[]> {
    const meses = (await listarMeses(db, hoje)).slice(-3);
    const mes = sql<string>`to_char(${lancamentos.data}, 'YYYY-MM')`;
    const totais = await db
      .select({ mes, tipo: lancamentos.tipo, total: sum(lancamentos.valor).mapWith(Number) })
      .from(lancamentos)
      .where(gte(lancamentos.data, `${meses[0]}-01`))
      .groupBy(sql`1`, lancamentos.tipo);
    const total = (m: string, t: Tipo) => totais.find((x) => x.mes === m && x.tipo === t)?.total ?? 0;
    return meses.map((m) => ({ mes: m, entradas: total(m, 'E'), saidas: total(m, 'S') }));
  }

  return new Hono<AuthEnv>().use(exigeSessao(deps)).get('/', async (c) => {
    const hoje = hojeEmSaoPaulo(deps.now());
    const mes = hoje.slice(0, 7);
    const [saldo, doMes, meses, abertas, itens, ultimos] = await Promise.all([
      saldoDoCaixa(db),
      relatorioMensal(db, mes),
      fluxo(hoje),
      listarContas(db, hoje, eq(contasPagar.status, 'aberta')),
      listarItens(db),
      listarLancamentos(db, undefined, 6),
    ]);
    const em30Dias = abertas.filter((x) => x.venc <= addDias(hoje, 30));
    const painel: Painel = {
      mes,
      saldo,
      entradasMes: doMes.entradas,
      saidasMes: doMes.saidas,
      nEntradasMes: doMes.nEntradas,
      nSaidasMes: doMes.nSaidas,
      aPagar30: em30Dias.reduce((s, x) => s + x.valor, 0),
      nAPagar30: em30Dias.length,
      nVencidas: abertas.filter((x) => x.situacao === 'vencida').length,
      fluxo: meses,
      proximas: abertas.slice(0, 5),
      repor: itens.filter(emBaixa),
      ultimos,
    };
    return c.json(painel);
  });
}
