/*
 * Interface `Api` usada pelos hooks (as telas nunca chamam rotas direto) e sua implementação única,
 * que transforma cada método numa rota de `routes.ts`. Trocar o mock pela API real é só trocar o
 * transporte (api/index.ts).
 */
import type {
  Categoria,
  CategoriaView,
  Conta,
  Credenciais,
  Estoque,
  FiltroContas,
  FiltroLancamentos,
  Fornecedor,
  FornecedorView,
  ItemMantimento,
  Lancamento,
  LancamentoView,
  ListaContas,
  MovimentacaoView,
  NovaCategoria,
  NovaConta,
  NovaMovimentacao,
  NovoFornecedor,
  NovoItem,
  NovoLancamento,
  NovoUsuario,
  Pagamento,
  Painel,
  RelatorioMensal,
  ResultadoMovimentacao,
  ResultadoPagamento,
  SenhaProvisoria,
  Sessao,
  TrocaSenha,
  Usuario,
} from '@contabiltech/shared';
import { ROUTES, type RouteKey } from './routes';
import { ApiError, type Request, type Transport } from './transport';

export interface Crud<T, V, N> {
  listar(): Promise<V[]>;
  criar(input: N): Promise<T>;
  atualizar(id: string, input: N): Promise<T>;
  excluir(id: string): Promise<void>;
}

export interface Api {
  auth: {
    /** Sessão atual ou nulo (sem sessão). */
    sessao(): Promise<Sessao | null>;
    entrar(c: Credenciais): Promise<Sessao>;
    sair(): Promise<void>;
    /** Troca a própria senha e devolve a sessão atualizada. */
    trocarSenha(t: TrocaSenha): Promise<Sessao>;
  };
  painel: { obter(): Promise<Painel> };
  lancamentos: {
    listar(f: FiltroLancamentos): Promise<LancamentoView[]>;
    obter(id: string): Promise<LancamentoView>;
    criar(input: NovoLancamento): Promise<Lancamento>;
    atualizar(id: string, input: NovoLancamento): Promise<Lancamento>;
    excluir(id: string): Promise<void>;
  };
  contas: {
    listar(situacao: FiltroContas): Promise<ListaContas>;
    criar(input: NovaConta): Promise<Conta>;
    atualizar(id: string, input: NovaConta): Promise<Conta>;
    excluir(id: string): Promise<void>;
    pagar(id: string, input: Pagamento): Promise<ResultadoPagamento>;
  };
  mantimentos: {
    estoque(): Promise<Estoque>;
    criar(input: NovoItem): Promise<ItemMantimento>;
    atualizar(id: string, input: NovoItem): Promise<ItemMantimento>;
    excluir(id: string): Promise<void>;
    movimentacoes(): Promise<MovimentacaoView[]>;
    movimentar(input: NovaMovimentacao): Promise<ResultadoMovimentacao>;
  };
  relatorios: {
    mensal(mes: string): Promise<RelatorioMensal>;
    /** Baixa o arquivo do mês; o mock só confirma, como no protótipo. */
    exportar(mes: string, formato: 'pdf' | 'csv'): Promise<void>;
  };
  categorias: Crud<Categoria, CategoriaView, NovaCategoria>;
  fornecedores: Crud<Fornecedor, FornecedorView, NovoFornecedor>;
  usuarios: Omit<Crud<Usuario, Usuario, NovoUsuario>, 'criar'> & {
    criar(input: NovoUsuario): Promise<SenhaProvisoria>;
    /** Gera outra senha provisória ("Esqueci minha senha"). */
    gerarSenha(id: string): Promise<SenhaProvisoria>;
  };
}

export function createApi(transport: Transport): Api {
  /** Chama a rota `key`, trocando `:param` pelos valores de `params`. */
  function call<T>(key: RouteKey, opts: { params?: Record<string, string>; query?: Request['query']; body?: unknown } = {}): Promise<T> {
    const route = ROUTES[key];
    const path = route.path.replace(/:(\w+)/g, (_, p: string) => encodeURIComponent(opts.params?.[p] ?? ''));
    return transport({ route, path, query: opts.query, body: opts.body }) as Promise<T>;
  }
  const id = (v: string) => ({ params: { id: v } });

  function download(blob: unknown, name: string) {
    if (!(blob instanceof Blob)) return;
    const url = URL.createObjectURL(blob);
    const a = Object.assign(document.createElement('a'), { href: url, download: name });
    a.click();
    URL.revokeObjectURL(url);
  }

  return {
    auth: {
      sessao: () =>
        call<Sessao>('sessao').catch((e: unknown) => {
          if (e instanceof ApiError && e.status === 401) return null;
          throw e;
        }),
      entrar: (body) => call('login', { body }),
      sair: () => call('logout'),
      trocarSenha: (body) => call('trocarSenha', { body }),
    },
    painel: { obter: () => call('painel') },
    lancamentos: {
      listar: (f) => call('lancamentosListar', { query: { tipo: f.tipo, mes: f.mes, cat: f.cat, q: f.q } }),
      obter: (v) => call('lancamentoObter', id(v)),
      criar: (body) => call('lancamentoCriar', { body }),
      atualizar: (v, body) => call('lancamentoAtualizar', { ...id(v), body }),
      excluir: (v) => call('lancamentoExcluir', id(v)),
    },
    contas: {
      listar: (situacao) => call('contasListar', { query: { situacao } }),
      criar: (body) => call('contaCriar', { body }),
      atualizar: (v, body) => call('contaAtualizar', { ...id(v), body }),
      excluir: (v) => call('contaExcluir', id(v)),
      pagar: (v, body) => call('contaPagar', { ...id(v), body }),
    },
    mantimentos: {
      estoque: () => call('estoque'),
      criar: (body) => call('itemCriar', { body }),
      atualizar: (v, body) => call('itemAtualizar', { ...id(v), body }),
      excluir: (v) => call('itemExcluir', id(v)),
      movimentacoes: () => call('movimentacoesListar'),
      movimentar: (body) => call('movimentacaoCriar', { body }),
    },
    relatorios: {
      mensal: (mes) => call('relatorioMensal', { query: { mes } }),
      exportar: async (mes, formato) => {
        const file = await call<unknown>(formato === 'pdf' ? 'relatorioPdf' : 'relatorioCsv', { query: { mes } });
        download(file, `relatorio-${mes}.${formato}`);
      },
    },
    categorias: {
      listar: () => call('categoriasListar'),
      criar: (body) => call('categoriaCriar', { body }),
      atualizar: (v, body) => call('categoriaAtualizar', { ...id(v), body }),
      excluir: (v) => call('categoriaExcluir', id(v)),
    },
    fornecedores: {
      listar: () => call('fornecedoresListar'),
      criar: (body) => call('fornecedorCriar', { body }),
      atualizar: (v, body) => call('fornecedorAtualizar', { ...id(v), body }),
      excluir: (v) => call('fornecedorExcluir', id(v)),
    },
    usuarios: {
      listar: () => call('usuariosListar'),
      criar: (body) => call('usuarioCriar', { body }),
      atualizar: (v, body) => call('usuarioAtualizar', { ...id(v), body }),
      excluir: (v) => call('usuarioExcluir', id(v)),
      gerarSenha: (v) => call('usuarioSenha', id(v)),
    },
  };
}
