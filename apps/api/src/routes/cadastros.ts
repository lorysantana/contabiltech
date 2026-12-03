import { CATEGORIA_MANTIMENTOS, categoriaSchema, fornecedorSchema, podeFinanceiro, usoCadastro, type CategoriaView, type FornecedorView } from '@contabiltech/shared';
import { asc, count, eq, sql } from 'drizzle-orm';
import { Hono } from 'hono';
import { exigePerfil, exigeSessao, type AuthEnv } from '../auth/middleware.ts';
import type { Deps } from '../context.ts';
import type { Db } from '../db/client.ts';
import { erroEmUso } from '../db/erros.ts';
import { categorias, contasPagar, fornecedores, lancamentos } from '../db/schema.ts';
import { fail, validate } from '../http.ts';

/** Uso de cada categoria ou fornecedor em lançamentos e contas (RN08), por id. */
async function contarUso(db: Db, campo: 'categoriaId' | 'fornecedorId') {
  const [ls, cs] = await Promise.all([
    db.select({ id: lancamentos[campo], n: count() }).from(lancamentos).groupBy(lancamentos[campo]),
    db
      .select({ id: contasPagar[campo], n: count(), abertas: sql`count(*) filter (where ${contasPagar.status} = 'aberta')`.mapWith(Number) })
      .from(contasPagar)
      .groupBy(contasPagar[campo]),
  ]);
  const porLancamento = new Map(ls.map((l) => [l.id, l.n]));
  const porConta = new Map(cs.map((c) => [c.id, c]));
  return (id: string) =>
    usoCadastro({ lancamentos: porLancamento.get(id) ?? 0, contas: porConta.get(id)?.n ?? 0, contasAbertas: porConta.get(id)?.abertas ?? 0 });
}

/** Categorias de entrada e saída (RN02). Todos consultam; Administrador e Financeiro alteram. */
export function categoriasRoutes(deps: Deps) {
  const { db } = deps;
  const fin = exigePerfil(podeFinanceiro);
  const naoEncontrada = () => fail(404, 'not_found', 'Categoria não encontrada.');

  return new Hono<AuthEnv>()
    .use(exigeSessao(deps))
    .get('/', async (c) => {
      // Ordem de cadastro: "c2" antes de "c10".
      const rows = await db.select().from(categorias).orderBy(sql`length(${categorias.id})`, asc(categorias.id));
      const uso = await contarUso(db, 'categoriaId');
      return c.json(rows.map((r): CategoriaView => ({ ...r, ...uso(r.id) })));
    })
    .post('/', fin, validate('json', categoriaSchema), async (c) => {
      const [nova] = await db.insert(categorias).values(c.req.valid('json')).returning();
      return c.json(nova);
    })
    .put('/:id', fin, validate('json', categoriaSchema), async (c) => {
      const id = c.req.param('id');
      const input = c.req.valid('json');
      const tipoFixo = () => fail(409, 'in_use', 'Categoria em uso — o tipo não pode ser alterado.');
      const [atual] = await db.select().from(categorias).where(eq(categorias.id, id));
      if (!atual) return naoEncontrada();
      // Mudar o tipo deixaria lançamentos e contas com categoria do tipo errado (RN02).
      if (input.tipo !== atual.tipo && (id === CATEGORIA_MANTIMENTOS || (await contarUso(db, 'categoriaId'))(id).emUso)) return tipoFixo();
      const [salva] = await db
        .update(categorias)
        .set(input)
        .where(eq(categorias.id, id))
        .returning()
        .catch((e: unknown) => (erroEmUso(e) ? tipoFixo() : Promise.reject(e)));
      return salva ? c.json(salva) : naoEncontrada();
    })
    .delete('/:id', fin, async (c) => {
      const id = c.req.param('id');
      // As compras de mantimentos são sempre lançadas nela (RN06), mesmo que ainda não haja nenhuma.
      if (id === CATEGORIA_MANTIMENTOS) return fail(409, 'in_use', 'Categoria usada nas compras de mantimentos — não pode ser excluída.');
      // Quem decide se está em uso é o banco, pelas chaves estrangeiras (RN08).
      const [excluida] = await db
        .delete(categorias)
        .where(eq(categorias.id, id))
        .returning()
        .catch((e: unknown) => (erroEmUso(e) ? fail(409, 'in_use', 'Categoria em uso em lançamentos — não pode ser excluída.') : Promise.reject(e)));
      return excluida ? c.body(null, 204) : naoEncontrada();
    });
}

/** Fornecedores. Todos consultam; Administrador e Financeiro alteram. */
export function fornecedoresRoutes(deps: Deps) {
  const { db } = deps;
  const fin = exigePerfil(podeFinanceiro);
  const naoEncontrado = () => fail(404, 'not_found', 'Fornecedor não encontrado.');

  return new Hono<AuthEnv>()
    .use(exigeSessao(deps))
    .get('/', async (c) => {
      const rows = await db.select().from(fornecedores).orderBy(sql`length(${fornecedores.id})`, asc(fornecedores.id));
      const uso = await contarUso(db, 'fornecedorId');
      return c.json(rows.map((r): FornecedorView => ({ ...r, ...uso(r.id) })));
    })
    .post('/', fin, validate('json', fornecedorSchema), async (c) => {
      const [novo] = await db.insert(fornecedores).values(c.req.valid('json')).returning();
      return c.json(novo);
    })
    .put('/:id', fin, validate('json', fornecedorSchema), async (c) => {
      const [salvo] = await db.update(fornecedores).set(c.req.valid('json')).where(eq(fornecedores.id, c.req.param('id'))).returning();
      return salvo ? c.json(salvo) : naoEncontrado();
    })
    .delete('/:id', fin, async (c) => {
      const [excluido] = await db
        .delete(fornecedores)
        .where(eq(fornecedores.id, c.req.param('id')))
        .returning()
        .catch((e: unknown) => (erroEmUso(e) ? fail(409, 'in_use', 'Fornecedor em uso em lançamentos — não pode ser excluído.') : Promise.reject(e)));
      return excluido ? c.body(null, 204) : naoEncontrado();
    });
}
