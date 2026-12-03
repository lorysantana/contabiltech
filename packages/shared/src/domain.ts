/*
 * Tipos de domínio do ContabilTech: as entidades da modelagem (Capítulo 1 do relatório) e os
 * formatos de entrada e de resposta das rotas da API. Valem para o frontend (mock e HTTP) e para a
 * API da Etapa 2. Valores em centavos, datas ISO (aaaa-mm-dd), meses aaaa-mm e referências por id.
 */

/** Perfis de acesso (RN01). */
export const PERFIS = ['Administrador', 'Financeiro', 'Colaborador'] as const;
export type Perfil = (typeof PERFIS)[number];

/** Entrada (E) ou saída (S) de caixa; nas movimentações de estoque, compra (E) ou consumo (S). */
export type Tipo = 'E' | 'S';

export const FORMAS_PAGAMENTO = ['Pix', 'Boleto', 'Transferência', 'Cartão de crédito', 'Cartão de débito', 'Dinheiro'] as const;
export type FormaPagamento = (typeof FORMAS_PAGAMENTO)[number];

/** De onde veio o lançamento: digitado, pagamento de conta ou compra de mantimentos. */
export type Origem = 'manual' | 'conta' | 'mantimento';

export const GRUPOS_ITEM = ['Copa', 'Limpeza', 'Escritório'] as const;
export type GrupoItem = (typeof GRUPOS_ITEM)[number];

/** Categoria das compras de mantimentos lançadas no caixa (RN06); criada pela migração do banco. */
export const CATEGORIA_MANTIMENTOS = 'c10';

// Entidades ------------------------------------------------------------------------------

export interface Usuario {
  id: string;
  nome: string;
  email: string;
  perfil: Perfil;
}

export interface Categoria {
  id: string;
  nome: string;
  tipo: Tipo;
}

export interface Fornecedor {
  id: string;
  nome: string;
  /** CNPJ ou CPF. */
  doc: string;
  tel: string;
}

export interface Lancamento {
  id: string;
  tipo: Tipo;
  desc: string;
  valor: number;
  data: string;
  /** Id da categoria (do mesmo tipo do lançamento, RN02). */
  cat: string;
  forma: string;
  /** Id do fornecedor ou vazio. */
  forn: string;
  obs: string;
  origem: Origem;
}

export interface Conta {
  id: string;
  desc: string;
  forn: string;
  cat: string;
  valor: number;
  venc: string;
  status: 'aberta' | 'paga';
  /** Data do pagamento, vazia em aberto. */
  pagoEm: string;
  forma: string;
  recorrente: boolean;
  /** Lançamento de saída gerado no pagamento (RN04), vazio em aberto. */
  lancId: string;
}

export interface ItemMantimento {
  id: string;
  nome: string;
  grupo: GrupoItem;
  /** Unidade ("pct", "un", "cx"…). */
  un: string;
  qtd: number;
  min: number;
}

export interface Movimentacao {
  id: string;
  item: string;
  /** E = compra (entrada no estoque), S = consumo. */
  tipo: Tipo;
  qtd: number;
  data: string;
  /** Nome de quem registrou. */
  user: string;
  obs: string;
}

// Entradas das rotas ---------------------------------------------------------------------

export interface Credenciais {
  email: string;
  senha: string;
}

/** Troca da própria senha. */
export interface TrocaSenha {
  atual: string;
  nova: string;
}

export type NovoLancamento = Omit<Lancamento, 'id' | 'origem'>;

export type NovaConta = Pick<Conta, 'desc' | 'forn' | 'cat' | 'valor' | 'venc' | 'recorrente' | 'forma'>;

export interface Pagamento {
  valor: number;
  pagoEm: string;
  forma: string;
}

export interface NovaMovimentacao {
  item: string;
  tipo: Tipo;
  qtd: number;
  data: string;
  obs: string;
  /** Só na compra: lança a saída no caixa, na categoria Mantimentos (RN06). */
  caixa: boolean;
  /** Valor da compra (centavos); com 0, nada é lançado no caixa. */
  valor: number;
  forma: string;
}

export interface NovoItem {
  nome: string;
  grupo: GrupoItem;
  un: string;
  min: number;
  /** Quantidade inicial, só no cadastro. */
  qtd?: number;
}

export type NovaCategoria = Omit<Categoria, 'id'>;
export type NovoFornecedor = Omit<Fornecedor, 'id'>;
export type NovoUsuario = Omit<Usuario, 'id'>;

export interface FiltroLancamentos {
  tipo?: Tipo;
  /** aaaa-mm; vazio = todos os meses. */
  mes?: string;
  cat?: string;
  /** Busca na descrição e no nome do fornecedor. */
  q?: string;
}

/** Abas de contas a pagar. */
export type FiltroContas = 'aberto' | 'venc' | 'pagas' | 'todas';

// Respostas das rotas --------------------------------------------------------------------

export interface Sessao {
  usuario: Usuario;
  /** Data de hoje no servidor (o protótipo fixa 30/11/2026). */
  hoje: string;
  /** Meses com movimento, do mais antigo ao atual (aaaa-mm). */
  meses: string[];
  /** Senha provisória: o usuário precisa trocá-la antes de usar o sistema. */
  trocarSenha: boolean;
}

/** Usuário criado ou com a senha redefinida. A senha só aparece nesta resposta: o banco guarda o hash. */
export interface SenhaProvisoria {
  usuario: Usuario;
  senhaProvisoria: string;
}

/** Lançamento com os nomes de categoria e fornecedor já resolvidos. */
export interface LancamentoView extends Lancamento {
  catNome: string;
  fornNome: string;
}

/** Situação de uma conta (RN05). */
export type Situacao = 'paga' | 'vencida' | 'vence_hoje' | 'vence_em_breve' | 'em_aberto';

export interface ContaView extends Conta {
  situacao: Situacao;
  /** Dias até o vencimento (negativo = vencida). */
  dias: number;
  catNome: string;
  fornNome: string;
}

export interface ListaContas {
  contas: ContaView[];
  /** Quantidade em cada aba. */
  contagem: Record<FiltroContas, number>;
  /** Somas em centavos: em aberto, vencido e vencendo em até 7 dias. */
  totais: { aberto: number; vencido: number; semana: number };
}

export interface ResultadoPagamento {
  conta: ContaView;
  lancamento: Lancamento;
  /** Conta do mês seguinte, quando a paga é recorrente (RN04). */
  proxima: Conta | null;
}

export interface FluxoMes {
  mes: string;
  entradas: number;
  saidas: number;
}

export interface Painel {
  /** Mês corrente (aaaa-mm). */
  mes: string;
  saldo: number;
  entradasMes: number;
  saidasMes: number;
  nEntradasMes: number;
  nSaidasMes: number;
  /** Contas em aberto que vencem nos próximos 30 dias (incluindo as vencidas). */
  aPagar30: number;
  nAPagar30: number;
  nVencidas: number;
  /** Últimos 3 meses. */
  fluxo: FluxoMes[];
  /** Próximas 5 contas em aberto. */
  proximas: ContaView[];
  /** Itens no mínimo ou abaixo dele. */
  repor: ItemMantimento[];
  /** Últimos 6 lançamentos. */
  ultimos: LancamentoView[];
}

export interface Estoque {
  itens: ItemMantimento[];
  /** Unidades consumidas no mês corrente. */
  consumoMes: number;
  /** Gasto com mantimentos no mês corrente (centavos). */
  gastoMes: number;
}

export interface MovimentacaoView extends Movimentacao {
  /** Nulo se o item foi excluído. */
  itemNome: string | null;
  un: string;
}

export interface ResultadoMovimentacao {
  item: ItemMantimento;
  /** Saída lançada no caixa pela compra, se houve. */
  lancamento: Lancamento | null;
}

export interface TotalCategoria {
  cat: string;
  nome: string;
  valor: number;
}

export interface RelatorioMensal {
  mes: string;
  entradas: number;
  saidas: number;
  nEntradas: number;
  nSaidas: number;
  /** Saldo do caixa interno ao fim do mês (RN07). */
  saldoFinal: number;
  entradasPorCategoria: TotalCategoria[];
  saidasPorCategoria: TotalCategoria[];
  consumo: { item: string; nome: string | null; un: string; qtd: number }[];
}

/** Uso de categorias e fornecedores em lançamentos e contas (RN08). */
export interface Uso {
  /** Lançamentos mais contas em aberto que usam o cadastro. */
  uso: number;
  /** Usado em qualquer lançamento ou conta: não pode ser excluído. */
  emUso: boolean;
}

export type CategoriaView = Categoria & Uso;
export type FornecedorView = Fornecedor & Uso;
