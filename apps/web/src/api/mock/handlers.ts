/*
 * Implementação em memória de cada rota de `routes.ts`, com as regras de negócio RN01 a RN08 e os
 * mesmos status e mensagens de erro esperados da API. O tipo `Record<RouteKey, Handler>` obriga a
 * existir um handler para toda rota do contrato.
 */
import {
  addDias,
  addMonth,
  categoriaSchema,
  contaSchema,
  credenciaisSchema,
  fornecedorSchema,
  itemSchema,
  lancamentoSchema,
  movimentacaoSchema,
  pagamentoSchema,
  soma,
  trocaSenhaSchema,
  usuarioSchema,
  type CategoriaView,
  type Conta,
  type Estoque,
  type FiltroContas,
  type FornecedorView,
  type Lancamento,
  type ListaContas,
  type MovimentacaoView,
  type Painel,
  type RelatorioMensal,
  type ResultadoMovimentacao,
  type ResultadoPagamento,
  type SenhaProvisoria,
  type Sessao,
  type Tipo,
  type TotalCategoria,
  type Usuario,
} from '@contabiltech/shared';
import { CATEGORIA_MANTIMENTOS, SENHA_TESTE } from '@contabiltech/shared/seed';
import type { RouteKey } from '../routes';
import { fail, found, parse, type Ctx, type Handler } from './context';
import type { Db } from './db';

const sessao = (db: Db, userId: string): Sessao => ({
  usuario: found(db.usuarios, userId, 'Usuário'),
  hoje: db.hoje,
  meses: db.meses(),
  trocarSenha: db.provisorias.has(userId),
});

const senhaDe = (db: Db, userId: string) => db.senhas.get(userId) ?? SENHA_TESTE;

/** RN02: a categoria precisa existir e ser do mesmo tipo do lançamento. */
function checaCategoria(db: Db, cat: string, tipo: Tipo) {
  const c = db.categorias.find((x) => x.id === cat);
  if (!c || c.tipo !== tipo) fail(400, 'invalid_input', `Escolha uma categoria de ${tipo === 'E' ? 'entrada' : 'saída'}.`);
}

function porCategoria(db: Db, ls: Lancamento[], tipo: Tipo): TotalCategoria[] {
  const m = new Map<string, number>();
  for (const l of ls) if (l.tipo === tipo) m.set(l.cat, (m.get(l.cat) ?? 0) + l.valor);
  return [...m.entries()].sort((a, b) => b[1] - a[1]).map(([cat, valor]) => ({ cat, nome: db.catNome(cat), valor }));
}

const auth = {
  login: ({ db, session, body }: Ctx) => {
    const c = parse(credenciaisSchema, body);
    const u = db.usuarios.find((x) => x.email.toLowerCase() === c.email.toLowerCase());
    // O mock aceita a senha de teste para quem não a trocou; a API confere o hash bcrypt.
    if (!u || c.senha !== senhaDe(db, u.id)) fail(401, 'unauthorized', 'E-mail ou senha incorretos.');
    session.set(u.id);
    return sessao(db, u.id);
  },
  logout: ({ session }: Ctx) => {
    session.set(null);
  },
  trocarSenha: ({ db, user, body }: Ctx) => {
    const t = parse(trocaSenhaSchema, body);
    if (t.atual !== senhaDe(db, user.id)) fail(400, 'invalid_input', 'A senha atual está incorreta.');
    db.senhas.set(user.id, t.nova);
    db.provisorias.delete(user.id);
    return sessao(db, user.id);
  },
  sessao: ({ db, user }: Ctx) => sessao(db, user.id),
} satisfies Partial<Record<RouteKey, Handler>>;

const painel = {
  painel: ({ db }: Ctx): Painel => {
    const mes = db.mesAtual;
    const cur = db.doMes(mes);
    const abertas = db.abertas();
    const prox30 = abertas.filter((c) => c.venc <= addDias(db.hoje, 30));
    const meses = db.meses().slice(-3);
    return {
      mes,
      saldo: db.saldo(),
      entradasMes: soma(cur, 'E'),
      saidasMes: soma(cur, 'S'),
      nEntradasMes: cur.filter((l) => l.tipo === 'E').length,
      nSaidasMes: cur.filter((l) => l.tipo === 'S').length,
      aPagar30: prox30.reduce((s, c) => s + c.valor, 0),
      nAPagar30: prox30.length,
      nVencidas: db.vencidas().length,
      fluxo: meses.map((m) => {
        const ls = db.doMes(m);
        return { mes: m, entradas: soma(ls, 'E'), saidas: soma(ls, 'S') };
      }),
      proximas: abertas.slice(0, 5).map((c) => db.contaView(c)),
      repor: db.emBaixa(),
      ultimos: db.lancamentosOrdenados().slice(0, 6).map((l) => db.lancView(l)),
    };
  },
} satisfies Partial<Record<RouteKey, Handler>>;

const lancamentos = {
  lancamentosListar: ({ db, query }: Ctx) => {
    const { tipo, mes, cat } = query;
    const q = query.q?.toLowerCase();
    return db
      .lancamentosOrdenados()
      .filter(
        (l) =>
          (!tipo || l.tipo === tipo) &&
          (!mes || l.data.startsWith(mes)) &&
          (!cat || l.cat === cat) &&
          (!q || `${l.desc} ${db.fornNome(l.forn)}`.toLowerCase().includes(q)),
      )
      .map((l) => db.lancView(l));
  },
  lancamentoObter: ({ db, params }: Ctx) => db.lancView(found(db.lancamentos, params.id, 'Lançamento')),
  lancamentoCriar: ({ db, body }: Ctx) => {
    const input = parse(lancamentoSchema, body);
    checaCategoria(db, input.cat, input.tipo);
    const l: Lancamento = { ...input, id: db.nid('l'), origem: 'manual' };
    db.lancamentos = [l, ...db.lancamentos];
    return l;
  },
  lancamentoAtualizar: ({ db, params, body }: Ctx) => {
    const atual = found(db.lancamentos, params.id, 'Lançamento');
    const input = parse(lancamentoSchema, body);
    checaCategoria(db, input.cat, input.tipo);
    const l = { ...atual, ...input };
    db.lancamentos = db.lancamentos.map((x) => (x.id === l.id ? l : x));
    return l;
  },
  lancamentoExcluir: ({ db, params }: Ctx) => {
    const l = found(db.lancamentos, params.id, 'Lançamento');
    db.lancamentos = db.lancamentos.filter((x) => x.id !== l.id);
    // RN08: a conta paga por este lançamento volta para "em aberto".
    db.contas = db.contas.map((c) => (c.lancId === l.id ? { ...c, status: 'aberta', pagoEm: '', lancId: '' } : c));
  },
} satisfies Partial<Record<RouteKey, Handler>>;

const contas = {
  contasListar: ({ db, query }: Ctx): ListaContas => {
    const abertas = db.abertas();
    const venc = db.vencidas();
    const pagas = db.contas.filter((c) => c.status === 'paga').sort((a, b) => (a.pagoEm < b.pagoEm ? 1 : -1));
    const todas = [...db.contas].sort((a, b) => (a.venc < b.venc ? 1 : -1));
    const listas: Record<FiltroContas, Conta[]> = { aberto: abertas, venc, pagas, todas };
    const f = (query.situacao ?? 'aberto') as FiltroContas;
    if (!listas[f]) fail(400, 'invalid_input', 'Situação inválida.');
    const total = (cs: Conta[]) => cs.reduce((s, c) => s + c.valor, 0);
    return {
      contas: listas[f].map((c) => db.contaView(c)),
      contagem: { aberto: abertas.length, venc: venc.length, pagas: pagas.length, todas: todas.length },
      totais: { aberto: total(abertas), vencido: total(venc), semana: total(abertas.filter((c) => c.venc <= addDias(db.hoje, 7))) },
    };
  },
  contaCriar: ({ db, body }: Ctx) => {
    const input = parse(contaSchema, body);
    checaCategoria(db, input.cat, 'S');
    const c: Conta = { ...input, id: db.nid('k'), status: 'aberta', pagoEm: '', lancId: '' };
    db.contas = [...db.contas, c];
    return c;
  },
  contaAtualizar: ({ db, params, body }: Ctx) => {
    const atual = found(db.contas, params.id, 'Conta');
    if (atual.status === 'paga') fail(409, 'conflict', 'Esta conta já foi paga e não pode ser alterada.');
    const input = parse(contaSchema, body);
    checaCategoria(db, input.cat, 'S');
    const c = { ...atual, ...input };
    db.contas = db.contas.map((x) => (x.id === c.id ? c : x));
    return c;
  },
  contaExcluir: ({ db, params }: Ctx) => {
    const c = found(db.contas, params.id, 'Conta');
    if (c.status === 'paga') fail(409, 'conflict', 'Contas pagas não podem ser excluídas. Exclua o lançamento do pagamento.');
    db.contas = db.contas.filter((x) => x.id !== c.id);
  },
  /** RN04: o pagamento lança a saída no caixa e, se a conta é recorrente, cria a do mês seguinte. */
  contaPagar: ({ db, params, body }: Ctx): ResultadoPagamento => {
    const c = found(db.contas, params.id, 'Conta');
    if (c.status === 'paga') fail(409, 'conflict', 'Esta conta já foi paga.');
    const p = parse(pagamentoSchema, body);
    const lancamento: Lancamento = {
      id: db.nid('l'),
      tipo: 'S',
      desc: c.desc,
      valor: p.valor,
      data: p.pagoEm,
      cat: c.cat,
      forma: p.forma,
      forn: c.forn,
      obs: 'Pagamento de conta',
      origem: 'conta',
    };
    const paga: Conta = { ...c, status: 'paga', pagoEm: p.pagoEm, forma: p.forma, valor: p.valor, lancId: lancamento.id };
    db.contas = db.contas.map((x) => (x.id === c.id ? paga : x));
    db.lancamentos = [lancamento, ...db.lancamentos];
    let proxima: Conta | null = null;
    const next = c.recorrente ? addMonth(c.venc) : null;
    if (next && !db.contas.some((x) => x.desc === c.desc && x.venc === next)) {
      proxima = { ...c, id: db.nid('k'), venc: next, status: 'aberta', pagoEm: '', lancId: '' };
      db.contas = [...db.contas, proxima];
    }
    return { conta: db.contaView(paga), lancamento, proxima };
  },
} satisfies Partial<Record<RouteKey, Handler>>;

const mantimentos = {
  estoque: ({ db }: Ctx): Estoque => ({
    itens: db.itens,
    consumoMes: db.movimentacoes.filter((m) => m.tipo === 'S' && m.data.startsWith(db.mesAtual)).reduce((s, m) => s + m.qtd, 0),
    gastoMes: db.doMes(db.mesAtual).filter((l) => l.cat === CATEGORIA_MANTIMENTOS).reduce((s, l) => s + l.valor, 0),
  }),
  itemCriar: ({ db, body }: Ctx) => {
    const input = parse(itemSchema, body);
    const i = { id: db.nid('i'), nome: input.nome, grupo: input.grupo, un: input.un, min: input.min, qtd: input.qtd ?? 0 };
    db.itens = [...db.itens, i];
    return i;
  },
  itemAtualizar: ({ db, params, body }: Ctx) => {
    const atual = found(db.itens, params.id, 'Item');
    const input = parse(itemSchema, body);
    // A quantidade só muda por movimentação.
    const i = { ...atual, nome: input.nome, grupo: input.grupo, un: input.un, min: input.min };
    db.itens = db.itens.map((x) => (x.id === i.id ? i : x));
    return i;
  },
  itemExcluir: ({ db, params }: Ctx) => {
    const i = found(db.itens, params.id, 'Item');
    db.itens = db.itens.filter((x) => x.id !== i.id);
  },
  movimentacoesListar: ({ db }: Ctx): MovimentacaoView[] =>
    [...db.movimentacoes]
      .sort((a, b) => (a.data < b.data ? 1 : a.data > b.data ? -1 : 0))
      .map((m) => {
        const it = db.item(m.item);
        return { ...m, itemNome: it?.nome ?? null, un: it?.un ?? '' };
      }),
  /** RN06: o consumo não passa do estoque; a compra pode virar saída no caixa (Mantimentos). */
  movimentacaoCriar: ({ db, user, body }: Ctx): ResultadoMovimentacao => {
    const m = parse(movimentacaoSchema, body);
    const it = found(db.itens, m.item, 'Item');
    if (m.tipo === 'S' && m.qtd > it.qtd) fail(400, 'invalid_input', `Estoque atual: ${it.qtd} ${it.un}.`);
    const item = { ...it, qtd: it.qtd + (m.tipo === 'E' ? m.qtd : -m.qtd) };
    db.itens = db.itens.map((x) => (x.id === item.id ? item : x));
    db.movimentacoes = [{ id: db.nid('m'), item: m.item, tipo: m.tipo, qtd: m.qtd, data: m.data, user: user.nome, obs: m.obs }, ...db.movimentacoes];
    let lancamento: Lancamento | null = null;
    if (m.tipo === 'E' && m.caixa && m.valor > 0) {
      lancamento = {
        id: db.nid('l'),
        tipo: 'S',
        desc: `Compra de mantimentos · ${it.nome}`,
        valor: m.valor,
        data: m.data,
        cat: CATEGORIA_MANTIMENTOS,
        forma: m.forma,
        forn: '',
        obs: m.obs,
        origem: 'mantimento',
      };
      db.lancamentos = [lancamento, ...db.lancamentos];
    }
    return { item, lancamento };
  },
} satisfies Partial<Record<RouteKey, Handler>>;

/** O protótipo só confirma a exportação; o arquivo de verdade vem da API. */
const semArquivo = () => undefined;

const relatorios = {
  /** RN07: entradas, saídas, resultado e saldo ao fim do mês, por categoria, e consumo de mantimentos. */
  relatorioMensal: ({ db, query }: Ctx): RelatorioMensal => {
    const mes = query.mes ?? db.mesAtual;
    if (!/^\d{4}-\d{2}$/.test(mes)) fail(400, 'invalid_input', 'Informe o mês.');
    const ls = db.doMes(mes);
    const cons = new Map<string, number>();
    for (const m of db.movimentacoes) if (m.tipo === 'S' && m.data.startsWith(mes)) cons.set(m.item, (cons.get(m.item) ?? 0) + m.qtd);
    return {
      mes,
      entradas: soma(ls, 'E'),
      saidas: soma(ls, 'S'),
      nEntradas: ls.filter((l) => l.tipo === 'E').length,
      nSaidas: ls.filter((l) => l.tipo === 'S').length,
      saldoFinal: db.saldo(mes),
      entradasPorCategoria: porCategoria(db, ls, 'E'),
      saidasPorCategoria: porCategoria(db, ls, 'S'),
      consumo: [...cons.entries()]
        .sort((a, b) => b[1] - a[1])
        .map(([item, qtd]) => {
          const it = db.item(item);
          return { item, nome: it?.nome ?? null, un: it?.un ?? '', qtd };
        }),
    };
  },
  relatorioPdf: semArquivo,
  relatorioCsv: semArquivo,
} satisfies Partial<Record<RouteKey, Handler>>;

/** RN08: categorias e fornecedores usados em lançamentos ou contas não podem ser excluídos. */
const cadastros = {
  categoriasListar: ({ db }: Ctx): CategoriaView[] => db.categorias.map((c) => ({ ...c, ...db.uso('cat', c.id) })),
  categoriaCriar: ({ db, body }: Ctx) => {
    const c = { ...parse(categoriaSchema, body), id: db.nid('c') };
    db.categorias = [...db.categorias, c];
    return c;
  },
  categoriaAtualizar: ({ db, params, body }: Ctx) => {
    const atual = found(db.categorias, params.id, 'Categoria');
    const c = { ...atual, ...parse(categoriaSchema, body) };
    if (c.tipo !== atual.tipo && (c.id === CATEGORIA_MANTIMENTOS || db.uso('cat', c.id).emUso)) fail(409, 'in_use', 'Categoria em uso — o tipo não pode ser alterado.');
    db.categorias = db.categorias.map((x) => (x.id === c.id ? c : x));
    return c;
  },
  categoriaExcluir: ({ db, params }: Ctx) => {
    const c = found(db.categorias, params.id, 'Categoria');
    if (c.id === CATEGORIA_MANTIMENTOS) fail(409, 'in_use', 'Categoria usada nas compras de mantimentos — não pode ser excluída.');
    if (db.uso('cat', c.id).emUso) fail(409, 'in_use', 'Categoria em uso em lançamentos — não pode ser excluída.');
    db.categorias = db.categorias.filter((x) => x.id !== c.id);
  },
  fornecedoresListar: ({ db }: Ctx): FornecedorView[] => db.fornecedores.map((f) => ({ ...f, ...db.uso('forn', f.id) })),
  fornecedorCriar: ({ db, body }: Ctx) => {
    const f = { ...parse(fornecedorSchema, body), id: db.nid('f') };
    db.fornecedores = [...db.fornecedores, f];
    return f;
  },
  fornecedorAtualizar: ({ db, params, body }: Ctx) => {
    const f = { ...found(db.fornecedores, params.id, 'Fornecedor'), ...parse(fornecedorSchema, body) };
    db.fornecedores = db.fornecedores.map((x) => (x.id === f.id ? f : x));
    return f;
  },
  fornecedorExcluir: ({ db, params }: Ctx) => {
    const f = found(db.fornecedores, params.id, 'Fornecedor');
    if (db.uso('forn', f.id).emUso) fail(409, 'in_use', 'Fornecedor em uso em lançamentos — não pode ser excluído.');
    db.fornecedores = db.fornecedores.filter((x) => x.id !== f.id);
  },
  usuariosListar: ({ db }: Ctx) => db.usuarios,
  usuarioCriar: ({ db, body }: Ctx) => {
    const input = parse(usuarioSchema, body);
    emailLivre(db, input.email);
    const u = { ...input, id: db.nid('u') };
    db.usuarios = [...db.usuarios, u];
    return senhaProvisoria(db, u);
  },
  usuarioAtualizar: ({ db, params, body, user }: Ctx) => {
    const atual = found(db.usuarios, params.id, 'Usuário');
    const input = parse(usuarioSchema, body);
    if (atual.id === user.id && input.perfil !== atual.perfil) fail(409, 'conflict', 'Você não pode mudar o próprio perfil.');
    emailLivre(db, input.email, atual.id);
    const u = { ...atual, ...input };
    db.usuarios = db.usuarios.map((x) => (x.id === u.id ? u : x));
    return u;
  },
  usuarioExcluir: ({ db, params, user }: Ctx) => {
    const u = found(db.usuarios, params.id, 'Usuário');
    if (u.id === user.id) fail(409, 'conflict', 'Você não pode excluir o próprio usuário.');
    db.usuarios = db.usuarios.filter((x) => x.id !== u.id);
  },
  usuarioSenha: ({ db, params, user }: Ctx) => {
    const u = found(db.usuarios, params.id, 'Usuário');
    if (u.id === user.id) fail(409, 'conflict', 'Você não pode gerar uma senha provisória para o próprio usuário.');
    return senhaProvisoria(db, u);
  },
} satisfies Partial<Record<RouteKey, Handler>>;

function senhaProvisoria(db: Db, usuario: Usuario): SenhaProvisoria {
  const senha = `provisoria-${Math.random().toString(36).slice(2, 8)}`;
  db.senhas.set(usuario.id, senha);
  db.provisorias.add(usuario.id);
  return { usuario, senhaProvisoria: senha };
}

function emailLivre(db: Db, email: string, exceto?: string) {
  if (db.usuarios.some((u) => u.id !== exceto && u.email.toLowerCase() === email.toLowerCase())) fail(409, 'conflict', 'Este e-mail já está cadastrado.');
}

export const handlers: Record<RouteKey, Handler> = { ...auth, ...painel, ...lancamentos, ...contas, ...mantimentos, ...relatorios, ...cadastros };
