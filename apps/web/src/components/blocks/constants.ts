import type { Option, Perfil } from '@/lib/types';

export type SectionKey = 'painel' | 'lanc' | 'contas' | 'mant' | 'rel' | 'cad';

export interface NavItem {
  key: SectionKey;
  label: string;
  icon: string;
  /** Crumb e título do cabeçalho da tela. */
  crumb: string;
  title: string;
}

/** Seções do app, na ordem da navegação (NAV e TT do protótipo). */
export const SECTIONS: NavItem[] = [
  { key: 'painel', label: 'Painel', icon: 'space_dashboard', crumb: 'Visão geral', title: 'Painel' },
  { key: 'lanc', label: 'Lançamentos', icon: 'swap_vert', crumb: 'Fluxo de caixa', title: 'Lançamentos' },
  { key: 'contas', label: 'Contas a pagar', icon: 'receipt_long', crumb: 'Financeiro', title: 'Contas a pagar' },
  { key: 'mant', label: 'Mantimentos', icon: 'inventory_2', crumb: 'Estoque interno', title: 'Mantimentos' },
  { key: 'rel', label: 'Relatórios', icon: 'monitoring', crumb: 'Análise', title: 'Relatórios' },
  { key: 'cad', label: 'Cadastros', icon: 'tune', crumb: 'Configurações', title: 'Cadastros' },
];

/** Seções que cada perfil vê. Colaborador: painel, lançamentos e mantimentos. */
export const SECTIONS_BY_PERFIL: Record<Perfil, SectionKey[]> = {
  Administrador: ['painel', 'lanc', 'contas', 'mant', 'rel', 'cad'],
  Financeiro: ['painel', 'lanc', 'contas', 'mant', 'rel', 'cad'],
  Colaborador: ['painel', 'lanc', 'mant'],
};

/** Formas de pagamento do protótipo. */
export const FORMAS: Option[] = ['Pix', 'Boleto', 'Transferência', 'Cartão de crédito', 'Cartão de débito', 'Dinheiro'].map((f) => ({ value: f, label: f }));
