/*
 * Contrato das rotas da API (Etapa 2). Fonte única: o cliente monta as requisições a partir desta
 * tabela, o mock (`api/mock`) implementa cada rota em memória e a API em Hono deve implementar as
 * mesmas, com os mesmos status e códigos de erro.
 *
 * - Tudo fica sob `/api`, na mesma origem do frontend.
 * - Corpo e respostas em JSON; erros sempre em `{ "error": { "code", "message" } }`, com a mensagem
 *   em português pronta para a tela. Códigos: 400 `invalid_input`, 401 `unauthorized`,
 *   403 `forbidden` / `trocar_senha`, 404 `not_found`, 409 `conflict` / `in_use`.
 * - Sessão: `POST /api/auth/login` grava um JWT em cookie HttpOnly; as demais rotas exigem sessão.
 *   Com senha provisória (`Sessao.trocarSenha`), só `sessao` e `trocarSenha` respondem; as outras dão 403 `trocar_senha`.
 * - `perfis` diz quem pode chamar (RN01): Colaborador acessa painel, lançamentos (sem excluir) e
 *   mantimentos; Financeiro acessa tudo menos usuários; Administrador acessa tudo.
 * - Tipos de entrada e resposta em `@contabiltech/shared` (domain.ts) e validação em schemas.ts.
 */
import type { Perfil } from '@contabiltech/shared';

export type Method = 'GET' | 'POST' | 'PUT' | 'DELETE';

export interface RouteSpec {
  method: Method;
  /** Caminho com parâmetros `:id`. */
  path: string;
  /** Perfis com acesso; `publica` dispensa sessão. */
  perfis: readonly Perfil[] | 'publica';
  /** Corpo, consulta e resposta, para quem implementa a API. */
  doc: string;
}

const TODOS = ['Administrador', 'Financeiro', 'Colaborador'] as const;
const FIN = ['Administrador', 'Financeiro'] as const;
const ADMIN = ['Administrador'] as const;

export const ROUTES = {
  // Sessão (RN01) -------------------------------------------------------------------------
  login: { method: 'POST', path: '/api/auth/login', perfis: 'publica', doc: 'Credenciais → Sessao. 400 e-mail inválido; 401 "E-mail ou senha incorretos."' },
  logout: { method: 'POST', path: '/api/auth/logout', perfis: 'publica', doc: '→ 204. Apaga o cookie de sessão.' },
  trocarSenha: { method: 'PUT', path: '/api/auth/senha', perfis: TODOS, doc: 'TrocaSenha → Sessao. 400 se a senha atual estiver errada ou a nova for inválida. Encerra as outras sessões do usuário.' },
  sessao: { method: 'GET', path: '/api/sessao', perfis: TODOS, doc: '→ Sessao (usuário, hoje, meses com movimento e se precisa trocar a senha). 401 sem sessão.' },

  // Painel --------------------------------------------------------------------------------
  painel: { method: 'GET', path: '/api/painel', perfis: TODOS, doc: '→ Painel: saldo, mês corrente, a pagar em 30 dias, fluxo de 3 meses, próximas contas, itens para repor e últimos lançamentos.' },

  // Lançamentos (RN02, RN03, RN08) ---------------------------------------------------------
  lancamentosListar: { method: 'GET', path: '/api/lancamentos', perfis: TODOS, doc: '?tipo=E|S&mes=aaaa-mm&cat=id&q=texto → LancamentoView[] do mais recente ao mais antigo.' },
  lancamentoObter: { method: 'GET', path: '/api/lancamentos/:id', perfis: TODOS, doc: '→ LancamentoView. 404.' },
  lancamentoCriar: { method: 'POST', path: '/api/lancamentos', perfis: TODOS, doc: 'NovoLancamento → Lancamento (origem manual). 400 se a categoria não for do mesmo tipo.' },
  lancamentoAtualizar: { method: 'PUT', path: '/api/lancamentos/:id', perfis: TODOS, doc: 'NovoLancamento → Lancamento. 404.' },
  lancamentoExcluir: { method: 'DELETE', path: '/api/lancamentos/:id', perfis: FIN, doc: '→ 204. Se veio do pagamento de uma conta, a conta volta para "em aberto" (RN08).' },

  // Contas a pagar (RN04, RN05) ------------------------------------------------------------
  contasListar: { method: 'GET', path: '/api/contas', perfis: FIN, doc: '?situacao=aberto|venc|pagas|todas → ListaContas (contas da aba, contagem por aba e totais).' },
  contaCriar: { method: 'POST', path: '/api/contas', perfis: FIN, doc: 'NovaConta → Conta em aberto.' },
  contaAtualizar: { method: 'PUT', path: '/api/contas/:id', perfis: FIN, doc: 'NovaConta → Conta. 404; 409 se já estiver paga.' },
  contaExcluir: { method: 'DELETE', path: '/api/contas/:id', perfis: FIN, doc: '→ 204. 409 se já estiver paga.' },
  contaPagar: { method: 'POST', path: '/api/contas/:id/pagamento', perfis: FIN, doc: 'Pagamento → ResultadoPagamento: lança a saída no caixa e, se recorrente, cria a conta do mês seguinte. 409 se já paga.' },

  // Mantimentos (RN06) ---------------------------------------------------------------------
  estoque: { method: 'GET', path: '/api/mantimentos', perfis: TODOS, doc: '→ Estoque: itens, consumo e gasto do mês.' },
  itemCriar: { method: 'POST', path: '/api/mantimentos', perfis: TODOS, doc: 'NovoItem → ItemMantimento.' },
  itemAtualizar: { method: 'PUT', path: '/api/mantimentos/:id', perfis: TODOS, doc: 'NovoItem (sem qtd) → ItemMantimento. 404.' },
  itemExcluir: { method: 'DELETE', path: '/api/mantimentos/:id', perfis: FIN, doc: '→ 204. O histórico de movimentações é mantido.' },
  movimentacoesListar: { method: 'GET', path: '/api/mantimentos/movimentacoes', perfis: TODOS, doc: '→ MovimentacaoView[] da mais recente à mais antiga.' },
  movimentacaoCriar: { method: 'POST', path: '/api/mantimentos/movimentacoes', perfis: TODOS, doc: 'NovaMovimentacao → ResultadoMovimentacao. 400 se o consumo passar do estoque; a compra com caixa e valor lança a saída em Mantimentos.' },

  // Relatórios (RN07) ----------------------------------------------------------------------
  relatorioMensal: { method: 'GET', path: '/api/relatorios/mensal', perfis: FIN, doc: '?mes=aaaa-mm → RelatorioMensal.' },
  relatorioPdf: { method: 'GET', path: '/api/relatorios/mensal.pdf', perfis: FIN, doc: '?mes=aaaa-mm → application/pdf (fechamento do mês).' },
  relatorioCsv: { method: 'GET', path: '/api/relatorios/mensal.csv', perfis: FIN, doc: '?mes=aaaa-mm → text/csv (lançamentos do mês).' },

  // Cadastros (RN02, RN08) -----------------------------------------------------------------
  categoriasListar: { method: 'GET', path: '/api/categorias', perfis: TODOS, doc: '→ CategoriaView[] (com uso).' },
  categoriaCriar: { method: 'POST', path: '/api/categorias', perfis: FIN, doc: 'NovaCategoria → Categoria.' },
  categoriaAtualizar: { method: 'PUT', path: '/api/categorias/:id', perfis: FIN, doc: 'NovaCategoria → Categoria. 404; 409 in_use ao mudar o tipo de uma categoria em uso.' },
  categoriaExcluir: { method: 'DELETE', path: '/api/categorias/:id', perfis: FIN, doc: '→ 204. 409 in_use se usada em lançamentos ou contas, ou se for a das compras de mantimentos.' },
  fornecedoresListar: { method: 'GET', path: '/api/fornecedores', perfis: TODOS, doc: '→ FornecedorView[] (com uso).' },
  fornecedorCriar: { method: 'POST', path: '/api/fornecedores', perfis: FIN, doc: 'NovoFornecedor → Fornecedor.' },
  fornecedorAtualizar: { method: 'PUT', path: '/api/fornecedores/:id', perfis: FIN, doc: 'NovoFornecedor → Fornecedor. 404.' },
  fornecedorExcluir: { method: 'DELETE', path: '/api/fornecedores/:id', perfis: FIN, doc: '→ 204. 409 in_use se usado em lançamentos ou contas.' },
  usuariosListar: { method: 'GET', path: '/api/usuarios', perfis: ADMIN, doc: '→ Usuario[].' },
  usuarioCriar: { method: 'POST', path: '/api/usuarios', perfis: ADMIN, doc: 'NovoUsuario → SenhaProvisoria: a API gera a senha, que só aparece nesta resposta, e o usuário a troca ao entrar. 409 e-mail já cadastrado.' },
  usuarioSenha: { method: 'POST', path: '/api/usuarios/:id/senha', perfis: ADMIN, doc: '→ SenhaProvisoria: gera outra senha provisória e encerra as sessões do usuário. 404; 409 para o próprio usuário.' },
  usuarioAtualizar: { method: 'PUT', path: '/api/usuarios/:id', perfis: ADMIN, doc: 'NovoUsuario → Usuario. 404; 409 e-mail já cadastrado ou ao mudar o próprio perfil.' },
  usuarioExcluir: { method: 'DELETE', path: '/api/usuarios/:id', perfis: ADMIN, doc: '→ 204. 409 ao excluir o próprio usuário.' },
} as const satisfies Record<string, RouteSpec>;

export type RouteKey = keyof typeof ROUTES;
