import { usoCadastro, type CategoriaView, type FornecedorView } from '@contabiltech/shared';
import { seed } from '@contabiltech/shared/seed';
import { afterEach, describe, expect, test } from 'vitest';
import { criarUsuario } from '../auth/usuarios.ts';
import { contasPagar } from '../db/schema.ts';
import { setup, type TestEnv } from '../testing.ts';

const email = (nome: string) => `${nome}@escritoriorural.com.br`;

let env: TestEnv | undefined;
afterEach(async () => {
  await env?.close();
  env = undefined;
});

/** Ambiente novo já logado (padrão: Financeiro). */
async function como(nome = 'carlos') {
  const e = (env = await setup());
  expect((await e.entrar(email(nome))).status).toBe(200);
  return e;
}

/** Status e erro da resposta, para comparar numa linha só. */
async function erro(res: { status: number; json(): Promise<{ error: { code: string; message: string } }> }) {
  return { status: res.status, ...(await res.json()).error };
}

describe('acesso (RN01)', () => {
  test('sem sessão, todas as rotas respondem 401', async () => {
    env = await setup();
    for (const p of ['categorias', 'fornecedores', 'usuarios']) {
      expect((await env.request(`/api/${p}`)).status).toBe(401);
      expect((await env.json(`/api/${p}`, 'POST', {})).status).toBe(401);
      expect((await env.json(`/api/${p}/x1`, 'DELETE')).status).toBe(401);
    }
  });

  test('Colaborador consulta categorias e fornecedores, mas não altera', async () => {
    const e = await como('ana');
    for (const [p, body] of [
      ['categorias', { nome: 'X', tipo: 'S' }],
      ['fornecedores', { nome: 'X', doc: '', tel: '' }],
    ] as const) {
      expect((await e.request(`/api/${p}`)).status).toBe(200);
      const id = `${p[0]}1`;
      for (const res of [await e.json(`/api/${p}`, 'POST', body), await e.json(`/api/${p}/${id}`, 'PUT', body), await e.json(`/api/${p}/${id}`, 'DELETE')]) {
        expect(await erro(res)).toMatchObject({ status: 403, code: 'forbidden' });
      }
    }
  });

  test('só o Administrador acessa os usuários', async () => {
    const e = await como('carlos');
    const body = { nome: 'X', email: 'x@exemplo.com', perfil: 'Administrador' };
    for (const res of [
      await e.request('/api/usuarios'),
      await e.json('/api/usuarios', 'POST', body),
      await e.json('/api/usuarios/u2', 'PUT', body),
      await e.json('/api/usuarios/u3', 'DELETE'),
      await e.json('/api/usuarios/u3/senha', 'POST'),
    ]) {
      expect(await erro(res)).toMatchObject({ status: 403, code: 'forbidden' });
    }
  });
});

describe('categorias e fornecedores (RN02, RN08)', () => {
  test('a lista vem na ordem de cadastro, com o uso em lançamentos e contas', async () => {
    const e = await como();
    const data = seed();
    const uso = (campo: 'cat' | 'forn', id: string) => {
      const contas = data.contas.filter((c) => c[campo] === id);
      return usoCadastro({
        lancamentos: data.lancamentos.filter((l) => l[campo] === id).length,
        contas: contas.length,
        contasAbertas: contas.filter((c) => c.status === 'aberta').length,
      });
    };
    const cats: CategoriaView[] = await (await e.request('/api/categorias')).json();
    expect(cats).toEqual(data.categorias.map((c) => ({ ...c, ...uso('cat', c.id) })));
    const forns: FornecedorView[] = await (await e.request('/api/fornecedores')).json();
    expect(forns).toEqual(data.fornecedores.map((f) => ({ ...f, ...uso('forn', f.id) })));
  });

  test('categoria: cria, edita e exclui', async () => {
    const e = await como();
    const nova = await (await e.json('/api/categorias', 'POST', { nome: ' Brindes ', tipo: 'S' })).json();
    expect(nova).toEqual({ id: 'c13', nome: 'Brindes', tipo: 'S' });
    expect(await (await e.json('/api/categorias/c13', 'PUT', { nome: 'Eventos', tipo: 'E' })).json()).toEqual({ id: 'c13', nome: 'Eventos', tipo: 'E' });
    expect((await e.json('/api/categorias/c13', 'DELETE')).status).toBe(204);
    expect(await (await e.request('/api/categorias')).json()).toHaveLength(12);
  });

  test('fornecedor: cria, edita e exclui', async () => {
    const e = await como();
    const novo = await (await e.json('/api/fornecedores', 'POST', { nome: 'Sanepar', doc: '', tel: '115' })).json();
    expect(novo).toEqual({ id: 'f9', nome: 'Sanepar', doc: '', tel: '115' });
    const editado = { nome: 'Sanepar S.A.', doc: '1', tel: '' };
    expect(await (await e.json('/api/fornecedores/f9', 'PUT', editado)).json()).toEqual({ id: 'f9', ...editado });
    expect((await e.json('/api/fornecedores/f9', 'DELETE')).status).toBe(204);
    expect(await (await e.request('/api/fornecedores')).json()).toHaveLength(8);
  });

  test('entrada inválida responde 400, e id que não existe, 404', async () => {
    const e = await como();
    for (const [p, body, message] of [
      ['categorias', { nome: 'X', tipo: 'S' }, 'Categoria não encontrada.'],
      ['fornecedores', { nome: 'X', doc: '', tel: '' }, 'Fornecedor não encontrado.'],
    ] as const) {
      expect(await erro(await e.json(`/api/${p}`, 'POST', { ...body, nome: ' ' }))).toEqual({ status: 400, code: 'invalid_input', message: 'Informe o nome.' });
      expect(await erro(await e.json(`/api/${p}/x99`, 'PUT', body))).toEqual({ status: 404, code: 'not_found', message });
      expect(await erro(await e.json(`/api/${p}/x99`, 'DELETE'))).toEqual({ status: 404, code: 'not_found', message });
    }
  });

  test('usados em lançamentos não podem ser excluídos', async () => {
    const e = await como();
    expect(await erro(await e.json('/api/categorias/c1', 'DELETE'))).toEqual({
      status: 409,
      code: 'in_use',
      message: 'Categoria em uso em lançamentos — não pode ser excluída.',
    });
    expect(await erro(await e.json('/api/fornecedores/f2', 'DELETE'))).toEqual({
      status: 409,
      code: 'in_use',
      message: 'Fornecedor em uso em lançamentos — não pode ser excluído.',
    });
  });

  test('usados só numa conta, mesmo paga, também não', async () => {
    const e = await como();
    await e.json('/api/categorias', 'POST', { nome: 'Nova', tipo: 'S' });
    await e.json('/api/fornecedores', 'POST', { nome: 'Novo', doc: '', tel: '' });
    await e.db
      .insert(contasPagar)
      .values({ descricao: 'Conta', categoriaId: 'c13', fornecedorId: 'f9', valor: 100, vencimento: '2026-11-30', status: 'paga', pagoEm: '2026-11-30' });
    expect(await erro(await e.json('/api/categorias/c13', 'DELETE'))).toMatchObject({ status: 409, code: 'in_use' });
    expect(await erro(await e.json('/api/fornecedores/f9', 'DELETE'))).toMatchObject({ status: 409, code: 'in_use' });
    // O tipo também fica preso, e o nome continua editável.
    expect(await erro(await e.json('/api/categorias/c13', 'PUT', { nome: 'Nova', tipo: 'E' }))).toMatchObject({ status: 409, code: 'in_use' });
    expect((await e.json('/api/categorias/c13', 'PUT', { nome: 'Outro nome', tipo: 'S' })).status).toBe(200);
  });

  test('a categoria das compras de mantimentos é protegida mesmo sem uso (RN06)', async () => {
    const e = (env = await setup({ sample: false }));
    const criado = await criarUsuario(e.db, { nome: 'Dev', email: 'dev@exemplo.com', perfil: 'Administrador' });
    await e.entrar('dev@exemplo.com', criado?.senhaProvisoria);
    expect((await e.json('/api/categorias/c10', 'DELETE')).status).toBe(403);
    await e.json('/api/auth/senha', 'PUT', { atual: criado?.senhaProvisoria, nova: 'minha-senha-nova' });
    expect(await erro(await e.json('/api/categorias/c10', 'DELETE'))).toMatchObject({ status: 409, code: 'in_use' });
    expect(await erro(await e.json('/api/categorias/c10', 'PUT', { nome: 'Mantimentos', tipo: 'E' }))).toMatchObject({ status: 409, code: 'in_use' });
    expect((await e.json('/api/categorias/c11', 'DELETE')).status).toBe(204);
  });
});

describe('usuários (RN01)', () => {
  test('a lista não expõe o hash da senha', async () => {
    const e = await como('marta');
    expect(await (await e.request('/api/usuarios')).json()).toEqual(seed().usuarios);
  });

  test('criar devolve a senha provisória, que entra e precisa ser trocada', async () => {
    const e = await como('marta');
    const { usuario, senhaProvisoria } = await (await e.json('/api/usuarios', 'POST', { nome: 'Bia', email: 'Bia@Exemplo.com', perfil: 'Colaborador' })).json();
    expect(usuario).toEqual({ id: 'u5', nome: 'Bia', email: 'bia@exemplo.com', perfil: 'Colaborador' });
    expect(await (await e.entrar('bia@exemplo.com', senhaProvisoria)).json()).toMatchObject({ usuario, trocarSenha: true });
    expect(await erro(await e.request('/api/categorias'))).toMatchObject({ status: 403, code: 'trocar_senha' });
  });

  test('editar muda nome, e-mail e perfil sem mexer na senha', async () => {
    const e = await como('marta');
    const input = { nome: 'Ana Souza', email: 'Ana.Souza@exemplo.com', perfil: 'Financeiro' };
    const salvo = { id: 'u3', ...input, email: 'ana.souza@exemplo.com' };
    expect(await (await e.json('/api/usuarios/u3', 'PUT', input)).json()).toEqual(salvo);
    expect(await (await e.entrar('ana.souza@exemplo.com')).json()).toMatchObject({ usuario: salvo, trocarSenha: false });
  });

  test('ninguém muda o próprio perfil, mas pode editar os outros dados', async () => {
    const e = await como('marta');
    const input = { nome: 'Marta O.', email: email('marta'), perfil: 'Financeiro' };
    expect(await erro(await e.json('/api/usuarios/u1', 'PUT', input))).toEqual({ status: 409, code: 'conflict', message: 'Você não pode mudar o próprio perfil.' });
    expect(await (await e.json('/api/usuarios/u1', 'PUT', { ...input, perfil: 'Administrador' })).json()).toMatchObject({ nome: 'Marta O.', perfil: 'Administrador' });
  });

  test('e-mail já cadastrado responde 409 ao criar e ao editar, sem depender de maiúsculas', async () => {
    const e = await como('marta');
    const input = { nome: 'X', email: 'Carlos@EscritorioRural.com.br', perfil: 'Colaborador' };
    const conflito = { status: 409, code: 'conflict', message: 'Este e-mail já está cadastrado.' };
    expect(await erro(await e.json('/api/usuarios', 'POST', input))).toEqual(conflito);
    expect(await erro(await e.json('/api/usuarios/u3', 'PUT', input))).toEqual(conflito);
    // Salvar o próprio e-mail de novo não é conflito.
    expect((await e.json('/api/usuarios/u2', 'PUT', { ...input, perfil: 'Financeiro' })).status).toBe(200);
  });

  test('gerar nova senha encerra as sessões e invalida a senha antiga', async () => {
    const e = await como('ana');
    const daAna = new Map(e.cookies);
    await e.entrar(email('marta'));
    const { usuario, senhaProvisoria } = await (await e.json('/api/usuarios/u3/senha', 'POST')).json();
    expect(usuario.id).toBe('u3');
    for (const [k, v] of daAna) e.cookies.set(k, v);
    expect((await e.request('/api/sessao')).status).toBe(401);
    expect((await e.entrar(email('ana'))).status).toBe(401);
    expect(await (await e.entrar(email('ana'), senhaProvisoria)).json()).toMatchObject({ trocarSenha: true });
  });

  test('excluir corta o acesso; o próprio usuário não se exclui nem redefine a própria senha', async () => {
    const e = await como('marta');
    expect(await erro(await e.json('/api/usuarios/u1', 'DELETE'))).toEqual({
      status: 409,
      code: 'conflict',
      message: 'Você não pode excluir o próprio usuário.',
    });
    expect(await erro(await e.json('/api/usuarios/u1/senha', 'POST'))).toMatchObject({ status: 409, code: 'conflict' });
    expect((await e.json('/api/usuarios/u4', 'DELETE')).status).toBe(204);
    expect((await e.entrar(email('rafael'))).status).toBe(401);
  });

  test('entrada inválida responde 400, e id que não existe, 404', async () => {
    const e = await como('marta');
    const input = { nome: 'X', email: 'x@exemplo.com', perfil: 'Colaborador' };
    expect(await erro(await e.json('/api/usuarios', 'POST', { ...input, email: 'x' }))).toMatchObject({ status: 400, message: 'Informe um e-mail válido.' });
    expect((await e.json('/api/usuarios', 'POST', { ...input, perfil: 'Chefe' })).status).toBe(400);
    for (const res of [await e.json('/api/usuarios/u99', 'PUT', input), await e.json('/api/usuarios/u99', 'DELETE'), await e.json('/api/usuarios/u99/senha', 'POST')]) {
      expect(await erro(res)).toEqual({ status: 404, code: 'not_found', message: 'Usuário não encontrado.' });
    }
  });
});
