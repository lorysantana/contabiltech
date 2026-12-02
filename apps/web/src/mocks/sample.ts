/*
 * Dados de exemplo copiados do protótipo ERM Gestor, usados pelas stories.
 * Valores em centavos e datas ISO; "hoje" no protótipo é 30/11/2026.
 */
import type { StockItem } from '@/components/blocks/Dashboard';
import type { SidebarUser } from '@/components/blocks/Navigation';
import type { EntryKind, Option, Status } from '@/lib/types';

export const HOJE = 'Segunda-feira, 30 de novembro de 2026';

export const USERS: SidebarUser[] = [
  { nome: 'Marta Oliveira', email: 'marta@escritoriorural.com.br', perfil: 'Administrador' },
  { nome: 'Carlos Henrique', email: 'carlos@escritoriorural.com.br', perfil: 'Financeiro' },
  { nome: 'Ana Paula Souza', email: 'ana@escritoriorural.com.br', perfil: 'Colaborador' },
  { nome: 'Rafael Tanaka', email: 'rafael@escritoriorural.com.br', perfil: 'Colaborador' },
];

export const CATS: { id: string; nome: string; tipo: EntryKind; uso: number }[] = [
  { id: 'c1', nome: 'Honorários contábeis', tipo: 'E', uso: 21 },
  { id: 'c2', nome: 'Serviços avulsos', tipo: 'E', uso: 4 },
  { id: 'c3', nome: 'Reembolsos', tipo: 'E', uso: 1 },
  { id: 'c4', nome: 'Folha de pagamento', tipo: 'S', uso: 6 },
  { id: 'c5', nome: 'Aluguel', tipo: 'S', uso: 3 },
  { id: 'c6', nome: 'Energia elétrica', tipo: 'S', uso: 3 },
  { id: 'c7', nome: 'Internet e telefone', tipo: 'S', uso: 3 },
  { id: 'c8', nome: 'Software e sistemas', tipo: 'S', uso: 3 },
  { id: 'c9', nome: 'Impostos e taxas', tipo: 'S', uso: 4 },
  { id: 'c10', nome: 'Mantimentos', tipo: 'S', uso: 5 },
  { id: 'c11', nome: 'Material de escritório', tipo: 'S', uso: 2 },
  { id: 'c12', nome: 'Manutenção', tipo: 'S', uso: 1 },
];

export const FORNS = [
  { id: 'f1', nome: 'Imobiliária Ingá', doc: '12.418.903/0001-40', tel: '(44) 3025-1100', uso: 3 },
  { id: 'f2', nome: 'Copel', doc: '76.483.817/0001-20', tel: '0800 51 00 116', uso: 3 },
  { id: 'f3', nome: 'Conecta Fibra', doc: '21.774.560/0001-08', tel: '(44) 3220-8800', uso: 3 },
  { id: 'f4', nome: 'ContaSoft Sistemas', doc: '09.331.275/0001-61', tel: '(11) 4003-2210', uso: 3 },
  { id: 'f5', nome: 'Mercado Bom Preço', doc: '33.102.448/0001-95', tel: '(44) 3262-4410', uso: 4 },
  { id: 'f6', nome: 'Papelaria Central', doc: '05.889.012/0001-37', tel: '(44) 3226-0190', uso: 2 },
  { id: 'f7', nome: 'Receita Federal', doc: '—', tel: '—', uso: 4 },
  { id: 'f8', nome: 'ClimaTec Refrigeração', doc: '28.640.115/0001-72', tel: '(44) 99812-4455', uso: 1 },
];

export const ITENS: (StockItem & { grupo: string })[] = [
  { id: 'i1', nome: 'Café torrado e moído 500 g', un: 'pct', qtd: 3, min: 4, grupo: 'Copa' },
  { id: 'i2', nome: 'Açúcar refinado 1 kg', un: 'pct', qtd: 5, min: 3, grupo: 'Copa' },
  { id: 'i3', nome: 'Adoçante líquido 100 ml', un: 'fr', qtd: 2, min: 2, grupo: 'Copa' },
  { id: 'i4', nome: 'Copo descartável 180 ml (100 un)', un: 'pct', qtd: 6, min: 4, grupo: 'Copa' },
  { id: 'i5', nome: 'Água mineral galão 20 L', un: 'gal', qtd: 4, min: 3, grupo: 'Copa' },
  { id: 'i6', nome: 'Chá sortido', un: 'cx', qtd: 4, min: 2, grupo: 'Copa' },
  { id: 'i7', nome: 'Papel A4 (resma 500 fl)', un: 'resma', qtd: 12, min: 10, grupo: 'Escritório' },
  { id: 'i8', nome: 'Toner da impressora', un: 'un', qtd: 0, min: 1, grupo: 'Escritório' },
  { id: 'i9', nome: 'Papel toalha (fardo)', un: 'fardo', qtd: 8, min: 6, grupo: 'Limpeza' },
  { id: 'i10', nome: 'Detergente 500 ml', un: 'un', qtd: 3, min: 2, grupo: 'Limpeza' },
];

export const MOVS: { id: string; data: string; item: string; tipo: EntryKind; qtd: string; user: string; obs: string }[] = [
  { id: 'm9', data: '27/11/2026', item: 'Açúcar refinado 1 kg', tipo: 'S', qtd: '1 pct', user: 'Rafael Tanaka', obs: '—' },
  { id: 'm8', data: '26/11/2026', item: 'Café torrado e moído 500 g', tipo: 'S', qtd: '3 pct', user: 'Ana Paula Souza', obs: '—' },
  { id: 'm7', data: '22/11/2026', item: 'Papel toalha (fardo)', tipo: 'E', qtd: '4 fardo', user: 'Ana Paula Souza', obs: '—' },
  { id: 'm6', data: '20/11/2026', item: 'Água mineral galão 20 L', tipo: 'S', qtd: '2 gal', user: 'Ana Paula Souza', obs: '—' },
  { id: 'm5', data: '18/11/2026', item: 'Toner da impressora', tipo: 'S', qtd: '1 un', user: 'Rafael Tanaka', obs: 'Troca do toner' },
  { id: 'm4', data: '14/11/2026', item: 'Papel A4 (resma 500 fl)', tipo: 'S', qtd: '3 resma', user: 'Carlos Henrique', obs: 'Impressão de declarações' },
  { id: 'm2', data: '08/11/2026', item: 'Copo descartável 180 ml (100 un)', tipo: 'E', qtd: '4 pct', user: 'Ana Paula Souza', obs: 'Compra no Mercado Bom Preço' },
  { id: 'm1', data: '08/11/2026', item: 'Café torrado e moído 500 g', tipo: 'E', qtd: '6 pct', user: 'Ana Paula Souza', obs: 'Compra no Mercado Bom Preço' },
];

export interface SampleEntry {
  id: string;
  tipo: EntryKind;
  desc: string;
  sub: string;
  data: string;
  cat: string;
  forma: string;
  valor: number;
}

export const ENTRIES: SampleEntry[] = [
  { id: 'l1', tipo: 'E', desc: 'Honorários · Fazenda Santa Rita', sub: 'Fazenda Santa Rita', data: '28/11/2026', cat: 'Honorários contábeis', forma: 'Pix', valor: 680000 },
  { id: 'l2', tipo: 'S', desc: 'Energia elétrica · novembro', sub: 'Copel', data: '27/11/2026', cat: 'Energia elétrica', forma: 'Boleto', valor: 41237 },
  { id: 'l3', tipo: 'E', desc: 'Honorários · Cerealista Norte Novo', sub: 'Cerealista Norte Novo', data: '26/11/2026', cat: 'Honorários contábeis', forma: 'Transferência', valor: 750000 },
  { id: 'l4', tipo: 'S', desc: 'Compra de mantimentos', sub: 'Mercado Bom Preço', data: '22/11/2026', cat: 'Mantimentos', forma: 'Cartão de débito', valor: 18640 },
  { id: 'l5', tipo: 'S', desc: 'ContaSoft · licença mensal', sub: 'ContaSoft Sistemas', data: '20/11/2026', cat: 'Software e sistemas', forma: 'Cartão de crédito', valor: 38990 },
  { id: 'l6', tipo: 'E', desc: 'Declaração de ITR · Sítio Boa Vista', sub: 'Serviço avulso', data: '18/11/2026', cat: 'Serviços avulsos', forma: 'Pix', valor: 95000 },
  { id: 'l7', tipo: 'S', desc: 'Folha de pagamento · novembro', sub: '4 colaboradores', data: '05/11/2026', cat: 'Folha de pagamento', forma: 'Transferência', valor: 1484000 },
  { id: 'l8', tipo: 'S', desc: 'Aluguel da sala · novembro', sub: 'Imobiliária Ingá', data: '05/11/2026', cat: 'Aluguel', forma: 'Boleto', valor: 185000 },
];

export interface SampleBill {
  id: string;
  venc: string;
  desc: string;
  recorrente: boolean;
  forn: string;
  cat: string;
  valor: number;
  status: Status;
  pagoEm?: string;
}

export const BILLS: SampleBill[] = [
  { id: 'b1', venc: '2026-11-25', desc: 'ContaSoft · licença mensal', recorrente: true, forn: 'ContaSoft Sistemas', cat: 'Software e sistemas', valor: 38990, status: { label: 'Vencida há 5 dias', tone: 'bad' } },
  { id: 'b2', venc: '2026-12-01', desc: 'Internet fibra 500 MB', recorrente: true, forn: 'Conecta Fibra', cat: 'Internet e telefone', valor: 21990, status: { label: 'Vence amanhã', tone: 'warn' } },
  { id: 'b3', venc: '2026-12-05', desc: 'Aluguel da sala · dezembro', recorrente: true, forn: 'Imobiliária Ingá', cat: 'Aluguel', valor: 185000, status: { label: 'Vence em 5 dias', tone: 'warn' } },
  { id: 'b4', venc: '2026-12-10', desc: 'Energia elétrica · dezembro', recorrente: true, forn: 'Copel', cat: 'Energia elétrica', valor: 42000, status: { label: 'Em aberto', tone: 'info' } },
  { id: 'b5', venc: '2026-12-18', desc: 'DAS · Simples Nacional', recorrente: true, forn: 'Receita Federal', cat: 'Impostos e taxas', valor: 297480, status: { label: 'Em aberto', tone: 'info' } },
  { id: 'b6', venc: '2026-11-10', desc: 'Manutenção do ar-condicionado', recorrente: false, forn: 'ClimaTec Refrigeração', cat: 'Manutenção', valor: 32000, status: { label: 'Paga', tone: 'ok' }, pagoEm: 'Paga em 10/11/2026' },
];

export const MONTHS = [
  { mes: 'Setembro', entradas: 3410000, saidas: 2602000 },
  { mes: 'Outubro', entradas: 3585000, saidas: 2390000 },
  { mes: 'Novembro', entradas: 3640000, saidas: 2398160 },
];

const toOptions = (list: { id: string; nome: string }[], empty: string): Option[] => [{ value: '', label: empty }, ...list.map((x) => ({ value: x.id, label: x.nome }))];

export const CAT_OPTIONS_S = toOptions(CATS.filter((c) => c.tipo === 'S'), 'Selecione');
export const CAT_OPTIONS_E = toOptions(CATS.filter((c) => c.tipo === 'E'), 'Selecione');
export const FORN_OPTIONS = toOptions(FORNS, 'Nenhum');
export const ITEM_OPTIONS: Option[] = ITENS.map((i) => ({ value: i.id, label: i.nome }));
export const GRUPO_OPTIONS: Option[] = ['Copa', 'Limpeza', 'Escritório'].map((g) => ({ value: g, label: g }));
