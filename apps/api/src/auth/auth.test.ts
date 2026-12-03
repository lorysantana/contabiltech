import { podeAdministrar, podeFinanceiro } from '@contabiltech/shared';
import { SENHA_TESTE } from '@contabiltech/shared/seed';
import { eq } from 'drizzle-orm';
import { Hono } from 'hono';
import { afterEach, describe, expect, test } from 'vitest';
import { usuarios } from '../db/schema.ts';
import { loadConfig } from '../env.ts';
import { setup, type TestEnv } from '../testing.ts';
import { criarAdministrador } from './admin.ts';
import { exigePerfil, exigeSessao } from './middleware.ts';
import { COOKIE_SESSAO, DURACAO_SESSAO } from './sessao.ts';

const MARTA = 'marta@escritoriorural.com.br';

let env: TestEnv | undefined;
afterEach(async () => {
  await env?.close();
  env = undefined;
});

describe('login e sessão (RN01)', () => {
  test('entra sem depender de maiúsculas e grava o cookie seguro', async () => {
    env = await setup();
    const res = await env.entrar(' Marta@EscritorioRural.com.br ');
    expect(res.status).toBe(200);
    const sessao = {
      usuario: { id: 'u1', nome: 'Marta Oliveira', email: MARTA, perfil: 'Administrador' },
      hoje: '2026-11-30',
      meses: ['2026-09', '2026-10', '2026-11'],
      trocarSenha: false,
    };
    expect(await res.json()).toEqual(sessao);
    const cookie = res.headers.get('set-cookie');
    for (const attr of ['HttpOnly', 'Secure', 'SameSite=Lax', 'Path=/', `Max-Age=${DURACAO_SESSAO}`]) expect(cookie).toContain(attr);
    expect(await (await env.request('/api/sessao')).json()).toEqual(sessao);
  });

  test('sem https (dev), o cookie não é Secure', async () => {
    env = await setup();
    env.deps.config.APP_URL = 'http://localhost:5173';
    const cookie = (await env.entrar(MARTA)).headers.get('set-cookie');
    expect(cookie).toContain('HttpOnly');
    expect(cookie).not.toContain('Secure');
  });

  test('senha errada e e-mail sem cadastro dão a mesma resposta, sem cookie', async () => {
    env = await setup();
    for (const res of [await env.entrar(MARTA, 'errada'), await env.entrar('ninguem@escritoriorural.com.br')]) {
      expect(res.status).toBe(401);
      expect(await res.json()).toEqual({ error: { code: 'unauthorized', message: 'E-mail ou senha incorretos.' } });
      expect(res.headers.get('set-cookie')).toBeNull();
    }
  });

  test('entrada inválida responde 400 no formato da API', async () => {
    env = await setup();
    const res = await env.entrar('marta');
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: { code: 'invalid_input', message: 'Informe um e-mail válido.' } });
    const malformado = await env.request('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{' });
    expect(malformado.status).toBe(400);
    expect(await malformado.json()).toMatchObject({ error: { code: 'invalid_input' } });
  });

  test('sem sessão, com token adulterado ou vencido, responde 401', async () => {
    env = await setup();
    expect((await env.request('/api/sessao')).status).toBe(401);
    await env.entrar(MARTA);
    const token = env.cookies.get(COOKIE_SESSAO) ?? '';
    const [cabecalho, corpo, assinatura] = token.split('.');
    const dados = JSON.parse(Buffer.from(corpo, 'base64url').toString());
    const adulterado = Buffer.from(JSON.stringify({ ...dados, exp: dados.exp + 60 })).toString('base64url');
    env.cookies.set(COOKIE_SESSAO, `${cabecalho}.${adulterado}.${assinatura}`);
    expect((await env.request('/api/sessao')).status).toBe(401);

    env.cookies.set(COOKIE_SESSAO, token);
    expect((await env.request('/api/sessao')).status).toBe(200);
    env.clock.now = new Date(env.clock.now.getTime() + DURACAO_SESSAO * 1000);
    expect((await env.request('/api/sessao')).status).toBe(401);
  });

  test('logout apaga o cookie', async () => {
    env = await setup();
    await env.entrar(MARTA);
    expect((await env.json('/api/auth/logout', 'POST')).status).toBe(204);
    expect(env.cookies.size).toBe(0);
    expect((await env.request('/api/sessao')).status).toBe(401);
  });

  test('excluir o usuário corta o acesso na hora', async () => {
    env = await setup();
    await env.entrar(MARTA);
    await env.db.delete(usuarios).where(eq(usuarios.email, MARTA));
    expect((await env.request('/api/sessao')).status).toBe(401);
  });

  test('"hoje" é o dia em São Paulo, não em UTC', async () => {
    env = await setup({ now: '2026-12-01T02:59:00Z' });
    expect(await (await env.entrar(MARTA)).json()).toMatchObject({ hoje: '2026-11-30' });
    env.clock.now = new Date('2026-12-01T03:00:00Z');
    expect(await (await env.request('/api/sessao')).json()).toMatchObject({ hoje: '2026-12-01' });
  });
});

describe('perfis de acesso (RN01)', () => {
  test.each([
    ['marta', 200, 200],
    ['carlos', 200, 403],
    ['ana', 403, 403],
  ])('%s: financeiro %i, administração %i', async (nome, fin, adm) => {
    env = await setup();
    const rotas = new Hono()
      .use(exigeSessao(env.deps))
      .get('/fin', exigePerfil(podeFinanceiro), (c) => c.text('ok'))
      .get('/adm', exigePerfil(podeAdministrar), (c) => c.text('ok'));
    expect((await rotas.request('/fin')).status).toBe(401);
    await env.entrar(`${nome}@escritoriorural.com.br`);
    const headers = { Cookie: `${COOKIE_SESSAO}=${env.cookies.get(COOKIE_SESSAO)}` };
    expect((await rotas.request('/fin', { headers })).status).toBe(fin);
    const res = await rotas.request('/adm', { headers });
    expect(res.status).toBe(adm);
    if (adm === 403) expect(await res.json()).toMatchObject({ error: { code: 'forbidden' } });
  });
});

describe('troca de senha', () => {
  const trocar = (e: TestEnv, atual: string, nova: string) => e.json('/api/auth/senha', 'PUT', { atual, nova });

  test('primeiro acesso: o administrador criado precisa trocar a senha provisória', async () => {
    const e = (env = await setup({ sample: false }));
    const { usuario, senhaProvisoria: senha } = await criarAdministrador(e.db, { nome: 'Dev Teste', email: 'Dev@Exemplo.com' });
    expect(usuario).toEqual({ id: 'u1', nome: 'Dev Teste', email: 'dev@exemplo.com', perfil: 'Administrador' });
    const [gravado] = await e.db.select().from(usuarios);
    expect(gravado.trocarSenha).toBe(true);
    expect(gravado.senhaHash).not.toContain(senha);

    expect(await (await e.entrar('dev@exemplo.com', senha)).json()).toMatchObject({ trocarSenha: true, meses: ['2026-11'] });
    const rotas = new Hono().get('/dados', exigeSessao(e.deps), (c) => c.text('ok'));
    const dados = () => rotas.request('/dados', { headers: { Cookie: `${COOKIE_SESSAO}=${e.cookies.get(COOKIE_SESSAO)}` } });
    const bloqueado = await dados();
    expect(bloqueado.status).toBe(403);
    expect(await bloqueado.json()).toMatchObject({ error: { code: 'trocar_senha' } });

    const res = await trocar(e, senha, 'minha-senha-nova');
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ trocarSenha: false });
    expect((await dados()).status).toBe(200);

    expect((await e.entrar('dev@exemplo.com', senha)).status).toBe(401);
    expect((await e.entrar('dev@exemplo.com', 'minha-senha-nova')).status).toBe(200);
  });

  test('recusa senha atual errada, nova curta ou repetida, sem derrubar a sessão', async () => {
    env = await setup();
    await env.entrar(MARTA);
    for (const [atual, nova, message] of [
      ['errada', 'minha-senha-nova', 'A senha atual está incorreta.'],
      [SENHA_TESTE, 'curta', 'A nova senha precisa ter pelo menos 8 caracteres.'],
      [SENHA_TESTE, SENHA_TESTE, 'A nova senha precisa ser diferente da atual.'],
    ]) {
      const res = await trocar(env, atual, nova);
      expect(res.status).toBe(400);
      expect(await res.json()).toEqual({ error: { code: 'invalid_input', message } });
    }
    expect((await env.request('/api/sessao')).status).toBe(200);
  });

  test('exige sessão e encerra as outras sessões do usuário', async () => {
    env = await setup();
    expect((await trocar(env, SENHA_TESTE, 'minha-senha-nova')).status).toBe(401);
    await env.entrar(MARTA);
    const outra = env.cookies.get(COOKIE_SESSAO) ?? '';
    expect((await trocar(env, SENHA_TESTE, 'minha-senha-nova')).status).toBe(200);
    expect((await env.request('/api/sessao')).status).toBe(200);
    env.cookies.set(COOKIE_SESSAO, outra);
    expect((await env.request('/api/sessao')).status).toBe(401);
  });
});

test('criarAdministrador valida os dados e não mexe em quem já existe', async () => {
  env = await setup();
  await expect(criarAdministrador(env.db, { nome: 'X', email: 'x' })).rejects.toThrow('Informe um e-mail válido.');
  await expect(criarAdministrador(env.db, { nome: 'Outra', email: MARTA })).rejects.toThrow('Já existe um usuário com este e-mail.');
  expect((await env.entrar(MARTA)).status).toBe(200);
});

test('produção exige JWT_SECRET próprio e APP_URL com https', () => {
  const prod = { NODE_ENV: 'production', DATABASE_URL: 'postgresql://x', APP_URL: 'https://contabiltech.test' };
  expect(() => loadConfig(prod)).toThrow('JWT_SECRET é obrigatório');
  expect(() => loadConfig({ ...prod, JWT_SECRET: 'curto' })).toThrow('32 caracteres');
  const JWT_SECRET = 'x'.repeat(48);
  expect(loadConfig({ ...prod, JWT_SECRET }).JWT_SECRET).toBe(JWT_SECRET);
  expect(() => loadConfig({ ...prod, JWT_SECRET, APP_URL: undefined })).toThrow('APP_URL');
});
