import { podeFinanceiro } from '@contabiltech/shared';
import { Hono } from 'hono';
import { z } from 'zod';
import { exigePerfil, exigeSessao, type AuthEnv } from '../auth/middleware.ts';
import type { Deps } from '../context.ts';
import { hojeEmSaoPaulo } from '../datas.ts';
import { listarLancamentos, noMes } from '../db/consultas.ts';
import { lancamentos } from '../db/schema.ts';
import { validate } from '../http.ts';
import { lancamentosCsv } from '../relatorios/csv.ts';
import { relatorioMensal } from '../relatorios/mensal.ts';
import { relatorioPdf } from '../relatorios/pdf.ts';

/** Sem `mes`, vale o mês corrente. */
const filtroSchema = z.object({
  mes: z
    .string()
    .regex(/^[12]\d{3}-(0[1-9]|1[0-2])$/, 'Informe o mês.')
    .optional(),
});

const arquivo = (tipo: string, nome: string) => ({ 'Content-Type': tipo, 'Content-Disposition': `attachment; filename="${nome}"` });

/** Fechamento do mês (RN07) na tela, em PDF e em CSV, só para Administrador e Financeiro. */
export function relatoriosRoutes(deps: Deps) {
  const { db } = deps;
  const hoje = () => hojeEmSaoPaulo(deps.now());
  const filtro = validate('query', filtroSchema);

  return new Hono<AuthEnv>()
    .use(exigeSessao(deps), exigePerfil(podeFinanceiro))
    .get('/mensal', filtro, async (c) => c.json(await relatorioMensal(db, c.req.valid('query').mes ?? hoje().slice(0, 7))))
    .get('/mensal.pdf', filtro, async (c) => {
      const dia = hoje();
      const mes = c.req.valid('query').mes ?? dia.slice(0, 7);
      const pdf = await relatorioPdf(await relatorioMensal(db, mes), dia, deps.now());
      return c.body(pdf, 200, arquivo('application/pdf', `relatorio-${mes}.pdf`));
    })
    .get('/mensal.csv', filtro, async (c) => {
      const mes = c.req.valid('query').mes ?? hoje().slice(0, 7);
      // Em ordem de data, como num extrato.
      const lista = (await listarLancamentos(db, noMes(lancamentos.data, mes))).reverse();
      return c.body(lancamentosCsv(lista), 200, arquivo('text/csv; charset=utf-8', `relatorio-${mes}.csv`));
    });
}
