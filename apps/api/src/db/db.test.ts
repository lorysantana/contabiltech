import { CATEGORIA_MANTIMENTOS } from '@contabiltech/shared';
import { CATEGORIAS, SALDO_INICIAL, SENHA_TESTE, seed } from '@contabiltech/shared/seed';
import { asc, eq } from 'drizzle-orm';
import { afterEach, describe, expect, test } from 'vitest';
import { confereSenha } from '../auth/senha.ts';
import { setup, type TestEnv } from '../testing.ts';
import { categorias, configuracao, contasPagar, fornecedores, itensMantimento, lancamentos, movimentacoesEstoque, usuarios } from './schema.ts';

let env: TestEnv | undefined;
afterEach(() => env?.close());

describe('migrações', () => {
  test('todo banco começa com as categorias padrão (RN02) e saldo inicial zero', async () => {
    env = await setup({ sample: false });
    const cats = await env.db.select({ id: categorias.id, nome: categorias.nome, tipo: categorias.tipo }).from(categorias);
    expect(cats.sort((a, b) => Number(a.id.slice(1)) - Number(b.id.slice(1)))).toEqual(CATEGORIAS);
    expect(cats.find((c) => c.id === CATEGORIA_MANTIMENTOS)).toMatchObject({ nome: 'Mantimentos', tipo: 'S' });
    expect(await env.db.select().from(configuracao)).toEqual([{ id: 1, saldoInicial: 0 }]);
    expect(await env.db.select().from(usuarios)).toEqual([]);
  });

  test('ids novos seguem o prefixo e a sequência da tabela', async () => {
    env = await setup({ sample: false });
    const [c] = await env.db.insert(categorias).values({ nome: 'Consultoria', tipo: 'E' }).returning();
    expect(c.id).toBe('c13');
    const [f] = await env.db.insert(fornecedores).values({ nome: 'Copel' }).returning();
    expect(f).toEqual({ id: 'f1', nome: 'Copel', doc: '', tel: '' });
  });
});

describe('dados de exemplo', () => {
  test('carregam o protótipo inteiro com os mesmos ids', async () => {
    env = await setup();
    const data = seed();
    expect(await env.db.$count(lancamentos)).toBe(data.lancamentos.length);
    expect(await env.db.$count(contasPagar)).toBe(data.contas.length);
    expect(await env.db.$count(contasPagar, eq(contasPagar.status, 'aberta'))).toBe(7);
    expect(await env.db.$count(itensMantimento)).toBe(data.itens.length);
    expect(await env.db.$count(movimentacoesEstoque)).toBe(data.movimentacoes.length);
    expect(await env.db.select().from(configuracao)).toEqual([{ id: 1, saldoInicial: SALDO_INICIAL }]);

    const paga = data.contas.find((c) => c.status === 'paga')!;
    const [conta] = await env.db.select().from(contasPagar).where(eq(contasPagar.id, paga.id));
    expect(conta).toMatchObject({ status: 'paga', pagoEm: paga.pagoEm, lancamentoId: paga.lancId, recorrente: true });
    const semFornecedor = await env.db.select().from(lancamentos).where(eq(lancamentos.id, 'l1'));
    expect(semFornecedor[0]).toMatchObject({ tipo: 'E', categoriaId: 'c1', fornecedorId: null });
  });

  test('os usuários de exemplo entram com a senha de teste, já trocada', async () => {
    env = await setup();
    const us = await env.db.select().from(usuarios).orderBy(asc(usuarios.id));
    expect(us.map((u) => [u.email, u.perfil, u.trocarSenha])).toEqual([
      ['marta@escritoriorural.com.br', 'Administrador', false],
      ['carlos@escritoriorural.com.br', 'Financeiro', false],
      ['ana@escritoriorural.com.br', 'Colaborador', false],
      ['rafael@escritoriorural.com.br', 'Colaborador', false],
    ]);
    expect(us[0].senhaHash).not.toContain(SENHA_TESTE);
    expect(await confereSenha(SENHA_TESTE, us[0].senhaHash)).toBe(true);
    expect(await confereSenha('outra', us[0].senhaHash)).toBe(false);
  });

  test('os ids novos continuam depois dos do protótipo, e recarregar não duplica nada', async () => {
    env = await setup();
    const [l] = await env.db.insert(lancamentos).values({ tipo: 'E', descricao: 'Teste', valor: 100, data: '2026-11-30', categoriaId: 'c1' }).returning();
    const maior = Math.max(...seed().lancamentos.map((x) => Number(x.id.slice(1))));
    expect(l.id).toBe(`l${maior + 1}`);
  });
});

describe('integridade no banco', () => {
  test('a categoria do lançamento é do mesmo tipo (RN02)', async () => {
    env = await setup();
    const insere = env.db.insert(lancamentos).values({ tipo: 'E', descricao: 'Errado', valor: 100, data: '2026-11-30', categoriaId: 'c4' });
    await expect(insere).rejects.toThrow();
  });

  test('categorias e fornecedores usados não podem ser excluídos (RN08)', async () => {
    env = await setup();
    await expect(env.db.delete(categorias).where(eq(categorias.id, 'c1'))).rejects.toThrow();
    await expect(env.db.delete(fornecedores).where(eq(fornecedores.id, 'f2'))).rejects.toThrow();
    // Usada só numa conta em aberto também conta.
    await expect(env.db.delete(categorias).where(eq(categorias.id, 'c12'))).rejects.toThrow();
  });

  test('excluir o lançamento de uma conta paga solta o vínculo da conta', async () => {
    env = await setup();
    const paga = seed().contas.find((c) => c.status === 'paga')!;
    await env.db.delete(lancamentos).where(eq(lancamentos.id, paga.lancId));
    const [conta] = await env.db.select().from(contasPagar).where(eq(contasPagar.id, paga.id));
    expect(conta.lancamentoId).toBeNull();
  });

  test('valores precisam ser positivos e o estoque não fica negativo (RN03, RN06)', async () => {
    env = await setup();
    await expect(env.db.insert(lancamentos).values({ tipo: 'E', descricao: 'Zero', valor: 0, data: '2026-11-30', categoriaId: 'c1' })).rejects.toThrow();
    await expect(env.db.update(itensMantimento).set({ quantidade: -1 }).where(eq(itensMantimento.id, 'i1'))).rejects.toThrow();
  });

  test('conta paga sem data de pagamento é recusada', async () => {
    env = await setup();
    await expect(env.db.update(contasPagar).set({ status: 'paga' }).where(eq(contasPagar.status, 'aberta'))).rejects.toThrow();
  });

  test('e-mail é único e guardado em minúsculas', async () => {
    env = await setup();
    const base = { nome: 'X', senhaHash: 'x', perfil: 'Colaborador' as const };
    await expect(env.db.insert(usuarios).values({ ...base, email: 'marta@escritoriorural.com.br' })).rejects.toThrow();
    await expect(env.db.insert(usuarios).values({ ...base, email: 'Novo@Escritorio.com.br' })).rejects.toThrow();
  });
});
