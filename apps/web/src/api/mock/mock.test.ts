import { describe, expect, test } from 'vitest';
import { createApi } from '../client';
import { ApiError } from '../transport';
import type { SessionStore } from './context';
import { createMockTransport } from './index';

const SENHA = 'erm@2026';

function memorySession(): SessionStore {
  let v: string | null = null;
  return { get: () => v, set: (x) => void (v = x) };
}

/** Api sobre um mock novo, já logado com o e-mail dado. */
async function as(email = 'marta@escritoriorural.com.br') {
  const api = createApi(createMockTransport({ session: memorySession() }));
  await api.auth.entrar({ email, senha: SENHA });
  return api;
}

async function error(p: Promise<unknown>) {
  try {
    await p;
  } catch (e) {
    if (e instanceof ApiError) return { status: e.status, code: e.code, message: e.message };
    throw e;
  }
  throw new Error('esperava um erro da API');
}

describe('sessão (RN01)', () => {
  test('sem sessão, as rotas respondem 401 e a sessão é nula', async () => {
    const api = createApi(createMockTransport({ session: memorySession() }));
    expect(await api.auth.sessao()).toBeNull();
    expect(await error(api.painel.obter())).toMatchObject({ status: 401, code: 'unauthorized' });
  });

  test('senha errada não entra', async () => {
    const api = createApi(createMockTransport({ session: memorySession() }));
    expect(await error(api.auth.entrar({ email: 'marta@escritoriorural.com.br', senha: 'errada' }))).toMatchObject({
      status: 401,
      message: 'E-mail ou senha incorretos.',
    });
  });

  test('login devolve usuário, hoje e meses; logout encerra', async () => {
    const api = await as();
    const s = await api.auth.sessao();
    expect(s).toMatchObject({ usuario: { nome: 'Marta Oliveira', perfil: 'Administrador' }, hoje: '2026-11-30', meses: ['2026-09', '2026-10', '2026-11'] });
    await api.auth.sair();
    expect(await api.auth.sessao()).toBeNull();
  });

  test('trocar a senha exige a atual e passa a valer no login', async () => {
    const api = await as();
    expect(await error(api.auth.trocarSenha({ atual: 'errada', nova: 'nova-senha-1' }))).toMatchObject({ status: 400, message: 'A senha atual está incorreta.' });
    expect(await api.auth.trocarSenha({ atual: SENHA, nova: 'nova-senha-1' })).toMatchObject({ trocarSenha: false });
    expect(await error(api.auth.entrar({ email: 'marta@escritoriorural.com.br', senha: SENHA }))).toMatchObject({ status: 401 });
    await api.auth.entrar({ email: 'marta@escritoriorural.com.br', senha: 'nova-senha-1' });
  });

  test('Colaborador não acessa contas nem exclui lançamentos, mas lança', async () => {
    const api = await as('ana@escritoriorural.com.br');
    expect(await error(api.contas.listar('aberto'))).toMatchObject({ status: 403, code: 'forbidden' });
    expect(await error(api.relatorios.mensal('2026-11'))).toMatchObject({ status: 403 });
    expect(await error(api.lancamentos.excluir('l1'))).toMatchObject({ status: 403 });
    const l = await api.lancamentos.criar({ tipo: 'E', desc: 'Teste', valor: 100, data: '2026-11-30', cat: 'c2', forma: 'Pix', forn: '', obs: '' });
    expect(l.origem).toBe('manual');
  });

  test('Financeiro não acessa usuários', async () => {
    const api = await as('carlos@escritoriorural.com.br');
    expect(await error(api.usuarios.listar())).toMatchObject({ status: 403 });
  });
});

describe('painel e lançamentos', () => {
  test('painel com os números do protótipo', async () => {
    const api = await as();
    const p = await api.painel.obter();
    expect(p.mes).toBe('2026-11');
    expect(p.nEntradasMes).toBe(9);
    expect(p.nVencidas).toBe(1);
    expect(p.proximas[0]).toMatchObject({ desc: 'Internet fibra 500 MB', situacao: 'vencida', dias: -2 });
    expect(p.fluxo.map((m) => m.mes)).toEqual(['2026-09', '2026-10', '2026-11']);
    expect(p.repor.map((i) => i.id)).toEqual(['i1', 'i3', 'i8']);
    expect(p.ultimos).toHaveLength(6);
    const rel = await api.relatorios.mensal('2026-11');
    expect(rel.saldoFinal).toBe(p.saldo);
  });

  test('filtros por tipo, mês, categoria e busca (inclui o fornecedor)', async () => {
    const api = await as();
    expect(await api.lancamentos.listar({ tipo: 'E', mes: '2026-11' })).toHaveLength(9);
    const copel = await api.lancamentos.listar({ q: 'copel' });
    expect(copel.length).toBe(3);
    expect(copel.every((l) => l.fornNome === 'Copel')).toBe(true);
    const cat = await api.lancamentos.listar({ cat: 'c10', mes: '2026-11' });
    expect(cat.every((l) => l.cat === 'c10' && l.data.startsWith('2026-11'))).toBe(true);
  });

  test('RN03: valor maior que zero e categoria do mesmo tipo', async () => {
    const api = await as();
    const base = { tipo: 'S' as const, desc: 'Café', valor: 0, data: '2026-11-30', cat: 'c10', forma: 'Pix', forn: '', obs: '' };
    expect(await error(api.lancamentos.criar(base))).toMatchObject({ status: 400, message: 'Informe um valor maior que zero.' });
    expect(await error(api.lancamentos.criar({ ...base, valor: 100, cat: 'c1' }))).toMatchObject({ status: 400, message: 'Escolha uma categoria de saída.' });
    expect(await error(api.lancamentos.criar({ ...base, valor: 100, desc: '  ' }))).toMatchObject({ message: 'Informe uma descrição.' });
  });
});

describe('contas a pagar (RN04, RN05, RN08)', () => {
  test('pagar conta recorrente lança a saída e cria a do mês seguinte', async () => {
    const api = await as();
    const antes = await api.contas.listar('aberto');
    const internet = antes.contas.find((c) => c.desc === 'Internet fibra 500 MB')!;
    const r = await api.contas.pagar(internet.id, { valor: internet.valor, pagoEm: '2026-11-30', forma: 'Pix' });
    expect(r.lancamento).toMatchObject({ tipo: 'S', valor: 24990, origem: 'conta', cat: 'c7' });
    expect(r.proxima).toMatchObject({ venc: '2026-12-28', status: 'aberta' });
    expect(r.conta.situacao).toBe('paga');
    const depois = await api.contas.listar('aberto');
    expect(depois.contagem.venc).toBe(0);
    expect(depois.contagem.aberto).toBe(antes.contagem.aberto);
    expect(await error(api.contas.pagar(internet.id, { valor: 1, pagoEm: '2026-11-30', forma: 'Pix' }))).toMatchObject({ status: 409 });
  });

  test('excluir o lançamento do pagamento devolve a conta para em aberto', async () => {
    const api = await as();
    const pagas = await api.contas.listar('pagas');
    const c = pagas.contas[0];
    await api.lancamentos.excluir(c.lancId);
    const todas = await api.contas.listar('todas');
    expect(todas.contas.find((x) => x.id === c.id)).toMatchObject({ status: 'aberta', lancId: '', pagoEm: '' });
  });

  test('totais e situações', async () => {
    const api = await as();
    const l = await api.contas.listar('aberto');
    expect(l.contagem).toEqual({ aberto: 7, venc: 1, pagas: 17, todas: 24 });
    expect(l.totais.vencido).toBe(24990);
    expect(l.contas.map((c) => c.situacao)).toContain('vence_em_breve');
  });
});

describe('mantimentos (RN06)', () => {
  test('consumo não passa do estoque', async () => {
    const api = await as('rafael@escritoriorural.com.br');
    const mov = { item: 'i1', tipo: 'S' as const, qtd: 4, data: '2026-11-30', obs: '', caixa: false, valor: 0, forma: 'Pix' };
    expect(await error(api.mantimentos.movimentar(mov))).toMatchObject({ status: 400, message: 'Estoque atual: 3 pct.' });
    const r = await api.mantimentos.movimentar({ ...mov, qtd: 3 });
    expect(r.item.qtd).toBe(0);
    const movs = await api.mantimentos.movimentacoes();
    expect(movs[0]).toMatchObject({ item: 'i1', user: 'Rafael Tanaka', itemNome: 'Café torrado e moído 500 g' });
  });

  test('compra com caixa lança a saída em Mantimentos', async () => {
    const api = await as();
    const r = await api.mantimentos.movimentar({ item: 'i8', tipo: 'E', qtd: 2, data: '2026-11-30', obs: '', caixa: true, valor: 18990, forma: 'Pix' });
    expect(r.item.qtd).toBe(2);
    expect(r.lancamento).toMatchObject({ tipo: 'S', cat: 'c10', valor: 18990, origem: 'mantimento', desc: 'Compra de mantimentos · Toner da impressora' });
    const sem = await api.mantimentos.movimentar({ item: 'i8', tipo: 'E', qtd: 1, data: '2026-11-30', obs: '', caixa: false, valor: 5000, forma: 'Pix' });
    expect(sem.lancamento).toBeNull();
  });

  test('item excluído some do estoque e fica no histórico como removido', async () => {
    const api = await as();
    await api.mantimentos.excluir('i1');
    expect((await api.mantimentos.estoque()).itens.some((i) => i.id === 'i1')).toBe(false);
    expect((await api.mantimentos.movimentacoes()).find((m) => m.item === 'i1')?.itemNome).toBeNull();
  });
});

describe('cadastros (RN08)', () => {
  test('categoria e fornecedor em uso não podem ser excluídos', async () => {
    const api = await as();
    expect(await error(api.categorias.excluir('c1'))).toMatchObject({ status: 409, code: 'in_use' });
    expect(await error(api.fornecedores.excluir('f2'))).toMatchObject({ status: 409, code: 'in_use' });
    const nova = await api.categorias.criar({ nome: 'Brindes', tipo: 'S' });
    expect((await api.categorias.listar()).find((c) => c.id === nova.id)).toMatchObject({ uso: 0, emUso: false });
    await api.categorias.excluir(nova.id);
    expect((await api.categorias.listar()).some((c) => c.id === nova.id)).toBe(false);
  });

  test('usuários: e-mail único, perfil válido e não exclui a si mesmo', async () => {
    const api = await as();
    expect(await error(api.usuarios.criar({ nome: 'X', email: 'carlos@escritoriorural.com.br', perfil: 'Colaborador' }))).toMatchObject({ status: 409 });
    expect(await error(api.usuarios.criar({ nome: 'X', email: 'invalido', perfil: 'Colaborador' }))).toMatchObject({ message: 'Informe um e-mail válido.' });
    expect(await error(api.usuarios.excluir('u1'))).toMatchObject({ status: 409 });
    expect(await error(api.usuarios.atualizar('u1', { nome: 'Marta', email: 'marta@escritoriorural.com.br', perfil: 'Financeiro' }))).toMatchObject({ status: 409 });
    await api.usuarios.excluir('u4');
    expect(await api.usuarios.listar()).toHaveLength(3);
  });

  test('usuário novo entra com a senha provisória e precisa trocá-la', async () => {
    const api = await as();
    expect(await error(api.usuarios.gerarSenha('u1'))).toMatchObject({ status: 409 });
    const { usuario, senhaProvisoria } = await api.usuarios.criar({ nome: 'Bia', email: 'bia@escritoriorural.com.br', perfil: 'Colaborador' });
    const outra = await api.usuarios.gerarSenha(usuario.id);
    expect(await error(api.auth.entrar({ email: usuario.email, senha: senhaProvisoria }))).toMatchObject({ status: 401 });
    expect(await api.auth.entrar({ email: usuario.email, senha: outra.senhaProvisoria })).toMatchObject({ trocarSenha: true });
    expect(await error(api.painel.obter())).toMatchObject({ status: 403, code: 'trocar_senha' });
    expect(await api.auth.trocarSenha({ atual: outra.senhaProvisoria, nova: 'nova-senha-1' })).toMatchObject({ trocarSenha: false });
    await api.painel.obter();
  });

  test('categoria em uso não muda de tipo, e a de mantimentos não é excluída', async () => {
    const api = await as();
    expect(await error(api.categorias.atualizar('c1', { nome: 'X', tipo: 'S' }))).toMatchObject({ status: 409, code: 'in_use' });
    expect(await error(api.categorias.excluir('c10'))).toMatchObject({ status: 409, code: 'in_use' });
  });
});
