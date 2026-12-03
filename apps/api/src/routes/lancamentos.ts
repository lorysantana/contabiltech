import { lancamentoSchema, podeFinanceiro, proximoMes, type NovoLancamento } from '@contabiltech/shared';
import { eq, gte, lt } from 'drizzle-orm';
import { Hono } from 'hono';
import { z } from 'zod';
import { exigePerfil, exigeSessao, type AuthEnv } from '../auth/middleware.ts';
import type { Deps } from '../context.ts';
import { checarCadastros, lancamentoApi, listarLancamentos } from '../db/consultas.ts';
import { contasPagar, lancamentos } from '../db/schema.ts';
import { fail, validate } from '../http.ts';

/** Filtros da listagem; vazio é o mesmo que não mandar. */
const filtrosSchema = z.object({
  tipo: z.enum(['E', 'S', ''], 'Tipo inválido.').optional(),
  mes: z
    .string()
    .regex(/^([12]\d{3}-(0[1-9]|1[0-2]))?$/, 'Mês inválido.')
    .optional(),
  cat: z.string().optional(),
  q: z.string().optional(),
});

const colunas = (l: NovoLancamento) => ({
  tipo: l.tipo,
  descricao: l.desc,
  valor: l.valor,
  data: l.data,
  categoriaId: l.cat,
  forma: l.forma,
  fornecedorId: l.forn || null,
  obs: l.obs,
});

/** Fluxo de caixa (RN02, RN03). Todos lançam e editam; só Administrador e Financeiro excluem. */
export function lancamentosRoutes(deps: Deps) {
  const { db } = deps;
  const naoEncontrado = () => fail(404, 'not_found', 'Lançamento não encontrado.');

  return new Hono<AuthEnv>()
    .use(exigeSessao(deps))
    .get('/', validate('query', filtrosSchema), async (c) => {
      const { tipo, mes, cat, q } = c.req.valid('query');
      const lista = await listarLancamentos(
        db,
        tipo ? eq(lancamentos.tipo, tipo) : undefined,
        mes ? gte(lancamentos.data, `${mes}-01`) : undefined,
        mes ? lt(lancamentos.data, `${proximoMes(mes)}-01`) : undefined,
        cat ? eq(lancamentos.categoriaId, cat) : undefined,
      );
      // A busca fica no JS: no Postgres, ignorar maiúsculas acentuadas depende do locale do banco.
      const busca = q?.toLowerCase();
      return c.json(busca ? lista.filter((l) => `${l.desc} ${l.fornNome}`.toLowerCase().includes(busca)) : lista);
    })
    .get('/:id', async (c) => {
      const [l] = await listarLancamentos(db, eq(lancamentos.id, c.req.param('id')));
      return l ? c.json(l) : naoEncontrado();
    })
    .post('/', validate('json', lancamentoSchema), async (c) => {
      const input = c.req.valid('json');
      await checarCadastros(db, input);
      const [l] = await db.insert(lancamentos).values(colunas(input)).returning();
      return c.json(lancamentoApi(l));
    })
    .put('/:id', validate('json', lancamentoSchema), async (c) => {
      const input = c.req.valid('json');
      await checarCadastros(db, input);
      const [l] = await db.update(lancamentos).set(colunas(input)).where(eq(lancamentos.id, c.req.param('id'))).returning();
      return l ? c.json(lancamentoApi(l)) : naoEncontrado();
    })
    .delete('/:id', exigePerfil(podeFinanceiro), async (c) => {
      const id = c.req.param('id');
      await db.transaction(async (tx) => {
        // RN08: a conta paga por este lançamento volta para "em aberto".
        await tx.update(contasPagar).set({ status: 'aberta', pagoEm: null, lancamentoId: null }).where(eq(contasPagar.lancamentoId, id));
        const [l] = await tx.delete(lancamentos).where(eq(lancamentos.id, id)).returning();
        if (!l) naoEncontrado();
      });
      return c.body(null, 204);
    });
}
