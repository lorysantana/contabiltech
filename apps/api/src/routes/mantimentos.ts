import {
  CATEGORIA_MANTIMENTOS,
  itemSchema,
  movimentacaoSchema,
  podeFinanceiro,
  type Estoque,
  type ItemMantimento,
  type MovimentacaoView,
  type ResultadoMovimentacao,
} from '@contabiltech/shared';
import { and, asc, desc, eq, isNull, sql, sum } from 'drizzle-orm';
import { Hono } from 'hono';
import { exigePerfil, exigeSessao, type AuthEnv } from '../auth/middleware.ts';
import type { Deps } from '../context.ts';
import { hojeEmSaoPaulo } from '../datas.ts';
import { lancamentoApi, noMes } from '../db/consultas.ts';
import { itensMantimento, lancamentos, movimentacoesEstoque } from '../db/schema.ts';
import { fail, validate } from '../http.ts';

const itemApi = (i: typeof itensMantimento.$inferSelect): ItemMantimento => ({
  id: i.id,
  nome: i.nome,
  grupo: i.grupo,
  un: i.unidade,
  qtd: i.quantidade,
  min: i.estoqueMinimo,
});

/** Estoque de copa, limpeza e escritório (RN06). Todos registram; só Administrador e Financeiro excluem itens. */
export function mantimentosRoutes(deps: Deps) {
  const { db } = deps;
  const naoEncontrado = () => fail(404, 'not_found', 'Item não encontrado.');
  /** Item excluído continua na tabela, só para o histórico; para as rotas, ele não existe mais. */
  const ativo = (id: string) => and(eq(itensMantimento.id, id), isNull(itensMantimento.excluidoEm));

  return new Hono<AuthEnv>()
    .use(exigeSessao(deps))
    .get('/', async (c) => {
      const mes = hojeEmSaoPaulo(deps.now()).slice(0, 7);
      const [itens, [consumo], [gasto]] = await Promise.all([
        db.select().from(itensMantimento).where(isNull(itensMantimento.excluidoEm)).orderBy(sql`length(${itensMantimento.id})`, asc(itensMantimento.id)),
        db
          .select({ total: sum(movimentacoesEstoque.quantidade) })
          .from(movimentacoesEstoque)
          .where(and(eq(movimentacoesEstoque.tipo, 'S'), noMes(movimentacoesEstoque.data, mes))),
        db
          .select({ total: sum(lancamentos.valor) })
          .from(lancamentos)
          .where(and(eq(lancamentos.categoriaId, CATEGORIA_MANTIMENTOS), noMes(lancamentos.data, mes))),
      ]);
      // `sum` volta como texto (bigint), ou nulo sem linhas.
      const resposta: Estoque = { itens: itens.map(itemApi), consumoMes: Number(consumo.total ?? 0), gastoMes: Number(gasto.total ?? 0) };
      return c.json(resposta);
    })
    .post('/', validate('json', itemSchema), async (c) => {
      const i = c.req.valid('json');
      const [item] = await db
        .insert(itensMantimento)
        .values({ nome: i.nome, grupo: i.grupo, unidade: i.un, estoqueMinimo: i.min, quantidade: i.qtd ?? 0 })
        .returning();
      return c.json(itemApi(item));
    })
    .get('/movimentacoes', async (c) => {
      const rows = await db
        .select({ m: movimentacoesEstoque, nome: itensMantimento.nome, un: itensMantimento.unidade, excluidoEm: itensMantimento.excluidoEm })
        .from(movimentacoesEstoque)
        .innerJoin(itensMantimento, eq(itensMantimento.id, movimentacoesEstoque.itemId))
        .orderBy(desc(movimentacoesEstoque.data), sql`length(${movimentacoesEstoque.id}) desc`, desc(movimentacoesEstoque.id));
      return c.json(
        rows.map(
          ({ m, nome, un, excluidoEm }): MovimentacaoView => ({
            id: m.id,
            item: m.itemId,
            tipo: m.tipo,
            qtd: m.quantidade,
            data: m.data,
            user: m.responsavel,
            obs: m.obs,
            itemNome: excluidoEm ? null : nome,
            un: excluidoEm ? '' : un,
          }),
        ),
      );
    })
    // O consumo não passa do estoque; a compra pode virar saída no caixa, na categoria Mantimentos.
    .post('/movimentacoes', validate('json', movimentacaoSchema), async (c) => {
      const m = c.req.valid('json');
      const resultado = await db.transaction(async (tx): Promise<ResultadoMovimentacao> => {
        // A trava na linha faz movimentações simultâneas do mesmo item esperarem a vez.
        const [atual] = await tx.select().from(itensMantimento).where(ativo(m.item)).for('update');
        if (!atual) return naoEncontrado();
        if (m.tipo === 'S' && m.qtd > atual.quantidade) return fail(400, 'invalid_input', `Estoque atual: ${atual.quantidade} ${atual.unidade}.`);
        const [item] = await tx
          .update(itensMantimento)
          .set({ quantidade: atual.quantidade + (m.tipo === 'E' ? m.qtd : -m.qtd) })
          .where(eq(itensMantimento.id, atual.id))
          .returning();
        await tx
          .insert(movimentacoesEstoque)
          .values({ itemId: atual.id, tipo: m.tipo, quantidade: m.qtd, data: m.data, responsavel: c.var.usuario.nome, obs: m.obs });
        if (m.tipo === 'S' || !m.caixa || m.valor === 0) return { item: itemApi(item), lancamento: null };
        const [lancamento] = await tx
          .insert(lancamentos)
          .values({
            tipo: 'S',
            descricao: `Compra de mantimentos · ${atual.nome}`,
            valor: m.valor,
            data: m.data,
            categoriaId: CATEGORIA_MANTIMENTOS,
            forma: m.forma,
            obs: m.obs,
            origem: 'mantimento',
          })
          .returning();
        return { item: itemApi(item), lancamento: lancamentoApi(lancamento) };
      });
      return c.json(resultado);
    })
    .put('/:id', validate('json', itemSchema), async (c) => {
      const i = c.req.valid('json');
      // A quantidade só muda por movimentação.
      const [item] = await db
        .update(itensMantimento)
        .set({ nome: i.nome, grupo: i.grupo, unidade: i.un, estoqueMinimo: i.min })
        .where(ativo(c.req.param('id')))
        .returning();
      return item ? c.json(itemApi(item)) : naoEncontrado();
    })
    .delete('/:id', exigePerfil(podeFinanceiro), async (c) => {
      const [item] = await db.update(itensMantimento).set({ excluidoEm: deps.now() }).where(ativo(c.req.param('id'))).returning();
      return item ? c.body(null, 204) : naoEncontrado();
    });
}
