import {
  addDias,
  addMonth,
  contaSchema,
  pagamentoSchema,
  podeFinanceiro,
  type ContaView,
  type FiltroContas,
  type ListaContas,
  type NovaConta,
  type ResultadoPagamento,
} from '@contabiltech/shared';
import { and, eq } from 'drizzle-orm';
import { Hono } from 'hono';
import { z } from 'zod';
import { exigePerfil, exigeSessao, type AuthEnv } from '../auth/middleware.ts';
import type { Deps } from '../context.ts';
import { hojeEmSaoPaulo } from '../datas.ts';
import { checarCadastros, contaApi, lancamentoApi, listarContas } from '../db/consultas.ts';
import { contasPagar, lancamentos } from '../db/schema.ts';
import { fail, validate } from '../http.ts';

const filtroSchema = z.object({ situacao: z.enum(['aberto', 'venc', 'pagas', 'todas'], 'Situação inválida.').default('aberto') });

const colunas = (c: NovaConta) => ({
  descricao: c.desc,
  fornecedorId: c.forn || null,
  categoriaId: c.cat,
  valor: c.valor,
  vencimento: c.venc,
  recorrente: c.recorrente,
  forma: c.forma,
});

const total = (cs: ContaView[]) => cs.reduce((s, c) => s + c.valor, 0);

/** Contas a pagar (RN04, RN05), só para Administrador e Financeiro. */
export function contasRoutes(deps: Deps) {
  const { db } = deps;
  const hoje = () => hojeEmSaoPaulo(deps.now());
  const emAberto = (id: string) => and(eq(contasPagar.id, id), eq(contasPagar.status, 'aberta'));

  /** Nenhuma conta em aberto com o id: ou ela não existe (404), ou já foi paga (409). */
  async function recusar(id: string, seEstiverPaga: string): Promise<never> {
    const existe = await db.$count(contasPagar, eq(contasPagar.id, id));
    return existe ? fail(409, 'conflict', seEstiverPaga) : fail(404, 'not_found', 'Conta não encontrada.');
  }

  return new Hono<AuthEnv>()
    .use(exigeSessao(deps), exigePerfil(podeFinanceiro))
    .get('/', validate('query', filtroSchema), async (c) => {
      const dia = hoje();
      const porVencimento = await listarContas(db, dia);
      const aberto = porVencimento.filter((x) => x.status === 'aberta');
      const venc = aberto.filter((x) => x.situacao === 'vencida');
      const pagas = porVencimento.filter((x) => x.status === 'paga').sort((a, b) => b.pagoEm.localeCompare(a.pagoEm));
      const listas: Record<FiltroContas, ContaView[]> = { aberto, venc, pagas, todas: porVencimento.toReversed() };
      const resposta: ListaContas = {
        contas: listas[c.req.valid('query').situacao],
        contagem: { aberto: aberto.length, venc: venc.length, pagas: pagas.length, todas: porVencimento.length },
        totais: { aberto: total(aberto), vencido: total(venc), semana: total(aberto.filter((x) => x.venc <= addDias(dia, 7))) },
      };
      return c.json(resposta);
    })
    .post('/', validate('json', contaSchema), async (c) => {
      const input = c.req.valid('json');
      await checarCadastros(db, { ...input, tipo: 'S' });
      const [conta] = await db.insert(contasPagar).values(colunas(input)).returning();
      return c.json(contaApi(conta));
    })
    .put('/:id', validate('json', contaSchema), async (c) => {
      const id = c.req.param('id');
      const input = c.req.valid('json');
      await checarCadastros(db, { ...input, tipo: 'S' });
      const [conta] = await db.update(contasPagar).set(colunas(input)).where(emAberto(id)).returning();
      return conta ? c.json(contaApi(conta)) : recusar(id, 'Esta conta já foi paga e não pode ser alterada.');
    })
    .delete('/:id', async (c) => {
      const id = c.req.param('id');
      const [conta] = await db.delete(contasPagar).where(emAberto(id)).returning();
      return conta ? c.body(null, 204) : recusar(id, 'Contas pagas não podem ser excluídas. Exclua o lançamento do pagamento.');
    })
    // RN04: o pagamento lança a saída no caixa e, se a conta é recorrente, cria a do mês seguinte.
    .post('/:id/pagamento', validate('json', pagamentoSchema), async (c) => {
      const id = c.req.param('id');
      const p = c.req.valid('json');
      const resultado = await db.transaction(async (tx): Promise<ResultadoPagamento | null> => {
        // A trava na linha faz um segundo pagamento simultâneo esperar e encontrar a conta já paga.
        const [conta] = await tx.select().from(contasPagar).where(emAberto(id)).for('update');
        if (!conta) return null;
        const [lancamento] = await tx
          .insert(lancamentos)
          .values({
            tipo: 'S',
            descricao: conta.descricao,
            valor: p.valor,
            data: p.pagoEm,
            categoriaId: conta.categoriaId,
            forma: p.forma,
            fornecedorId: conta.fornecedorId,
            obs: 'Pagamento de conta',
            origem: 'conta',
          })
          .returning();
        await tx
          .update(contasPagar)
          .set({ status: 'paga', pagoEm: p.pagoEm, forma: p.forma, valor: p.valor, lancamentoId: lancamento.id })
          .where(eq(contasPagar.id, id));

        let proxima: ResultadoPagamento['proxima'] = null;
        if (conta.recorrente) {
          const { descricao, fornecedorId, categoriaId, valor, forma, recorrente } = conta;
          const vencimento = addMonth(conta.vencimento);
          // Já existe se o pagamento foi desfeito (RN08) e a conta está sendo paga de novo.
          const jaExiste = await tx.$count(contasPagar, and(eq(contasPagar.descricao, descricao), eq(contasPagar.vencimento, vencimento)));
          if (!jaExiste) {
            const [nova] = await tx.insert(contasPagar).values({ descricao, fornecedorId, categoriaId, valor, forma, recorrente, vencimento }).returning();
            proxima = contaApi(nova);
          }
        }
        const [paga] = await listarContas(tx, hoje(), eq(contasPagar.id, id));
        return { conta: paga, lancamento: lancamentoApi(lancamento), proxima };
      });
      return resultado ? c.json(resultado) : recusar(id, 'Esta conta já foi paga.');
    });
}
