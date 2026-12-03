/*
 * Colunas das tabelas de cada tela (lançamentos, contas, estoque, movimentações e cadastros), como
 * no protótipo. Usadas pelas telas e pelas stories de "Listas e tabelas": cada uma recebe as linhas
 * já no formato de exibição e, quando há botões, as ações por linha.
 */
import { cn } from '@/lib/cn';
import { brl, dateBR, signedBrl } from '@/lib/format';
import { ENTRY_KIND, PERFIL_TONE, stockPercent, stockStatus } from '@/lib/tones';
import type { EntryKind, Perfil, Status } from '@/lib/types';
import { Avatar } from '../ui/Avatar';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { IconButton } from '../ui/IconButton';
import { ProgressBar } from '../ui/ProgressBar';
import { CellTitle, EmptyState, KindIcon, RowActions, type Column } from './DataTable';

type RowAction = (id: string) => void;

// Lançamentos ---------------------------------------------------------------------------

export interface EntryRow {
  id: string;
  tipo: EntryKind;
  desc: string;
  /** Fornecedor e origem ("Copel · Conta a pagar"). */
  sub: string;
  /** Data já formatada (dd/mm/aaaa). */
  data: string;
  cat: string;
  forma: string;
  valor: number;
}

export const ENTRY_COLUMNS: Column<EntryRow>[] = [
  { key: 'data', header: 'Data', width: '110px', render: (l) => <span className="text-muted">{l.data}</span> },
  {
    key: 'desc',
    header: 'Descrição',
    width: 'minmax(0,1fr)',
    render: (l) => (
      <span className="flex min-w-0 items-center gap-[10px]">
        <KindIcon kind={l.tipo} />
        <CellTitle title={l.desc} sub={l.sub} />
      </span>
    ),
  },
  { key: 'cat', header: 'Categoria', width: '210px', render: (l) => <Badge size={24}>{l.cat}</Badge> },
  { key: 'forma', header: 'Forma', width: '150px', render: (l) => <span className="text-muted">{l.forma}</span> },
  {
    key: 'valor',
    header: 'Valor',
    width: '160px',
    align: 'right',
    render: (l) => <span className={`text-[15px] font-semibold ${ENTRY_KIND[l.tipo].amount}`}>{signedBrl(l.tipo === 'E' ? l.valor : -l.valor)}</span>,
  },
  { key: 'go', header: '', width: '36px', render: () => <Icon name="chevron_right" size={20} className="text-subtle" /> },
];

export const ENTRY_EMPTY = <EmptyState icon="filter_alt_off" title="Nenhum lançamento encontrado" text="Ajuste os filtros ou registre um novo lançamento." />;

// Contas a pagar ------------------------------------------------------------------------

export interface BillRow {
  id: string;
  /** Vencimento ISO. */
  venc: string;
  desc: string;
  recorrente: boolean;
  /** Nomes do fornecedor e da categoria. */
  forn: string;
  cat: string;
  valor: number;
  status: Status;
  /** "Paga em 05/11/2026"; vazio em aberto. */
  pagoEm?: string;
}

export interface BillActions {
  onPay?: RowAction;
  onEdit?: RowAction;
  onDelete?: RowAction;
  onView?: RowAction;
}

export function billColumns({ onPay, onEdit, onDelete, onView }: BillActions = {}): Column<BillRow>[] {
  return [
    { key: 'venc', header: 'Vencimento', width: '96px', render: (c) => <span className="text-muted">{dateBR(c.venc)}</span> },
    { key: 'desc', header: 'Descrição', width: 'minmax(0,1fr)', render: (c) => <CellTitle title={c.desc} sub={c.recorrente ? 'Recorrente mensal' : 'Avulsa'} /> },
    { key: 'forn', header: 'Fornecedor', width: '150px', render: (c) => <span className="block truncate text-ink-2">{c.forn}</span> },
    { key: 'cat', header: 'Categoria', width: '160px', render: (c) => <span className="block truncate text-ink-2">{c.cat}</span> },
    { key: 'valor', header: 'Valor', width: '120px', align: 'right', render: (c) => <span className="text-[15px] font-semibold">{brl(c.valor)}</span> },
    {
      key: 'sit',
      header: 'Situação',
      width: '150px',
      render: (c) => (
        <span className="flex flex-col items-start gap-[2px]">
          <Badge tone={c.status.tone}>{c.status.label}</Badge>
          {c.pagoEm && <span className="text-[12px] text-muted">{c.pagoEm}</span>}
        </span>
      ),
    },
    {
      key: 'acoes',
      header: 'Ações',
      width: '148px',
      align: 'right',
      render: (c) =>
        c.pagoEm ? (
          <RowActions>
            <Button size="h32" variant="outline-primary" onClick={() => onView?.(c.id)}>
              Ver lançamento
            </Button>
          </RowActions>
        ) : (
          <RowActions>
            <Button size="h32" onClick={() => onPay?.(c.id)}>
              Pagar
            </Button>
            <IconButton icon="edit" label="Editar" onClick={() => onEdit?.(c.id)} />
            <IconButton icon="delete" label="Excluir" variant="danger" onClick={() => onDelete?.(c.id)} />
          </RowActions>
        ),
    },
  ];
}

export const BILL_EMPTY = <EmptyState icon="task_alt" title="Nada por aqui" text="Nenhuma conta nesta situação." />;

// Mantimentos ---------------------------------------------------------------------------

export interface ItemRow {
  id: string;
  nome: string;
  grupo: string;
  un: string;
  qtd: number;
  min: number;
}

export interface ItemActions {
  onUse?: RowAction;
  onRestock?: RowAction;
  onEdit?: RowAction;
  onDelete?: RowAction;
  /** Excluir aparece para Administrador e Financeiro. */
  canDelete?: boolean;
}

export function itemColumns({ onUse, onRestock, onEdit, onDelete, canDelete = true }: ItemActions = {}): Column<ItemRow>[] {
  return [
    { key: 'nome', header: 'Item', width: 'minmax(0,1fr)', render: (i) => <span className="block truncate font-semibold">{i.nome}</span> },
    { key: 'grupo', header: 'Grupo', width: '90px', render: (i) => <span className="text-muted">{i.grupo}</span> },
    {
      key: 'qtd',
      header: 'Estoque atual',
      width: '200px',
      render: (i) => {
        const st = stockStatus(i.qtd, i.min);
        return (
          <span className="flex items-center gap-[10px]">
            <span className="min-w-[28px] text-right font-display text-[22px] font-semibold">{i.qtd}</span>
            <span className="w-[40px] text-[13px] text-muted">{i.un}</span>
            <ProgressBar className="flex-1" value={stockPercent(i.qtd, i.min)} tone={st.tone} label={`Estoque de ${i.nome}`} />
          </span>
        );
      },
    },
    { key: 'min', header: 'Mínimo', width: '90px', render: (i) => <span className="text-muted">{`${i.min} ${i.un}`}</span> },
    {
      key: 'sit',
      header: 'Situação',
      width: '140px',
      render: (i) => {
        const st = stockStatus(i.qtd, i.min);
        return <Badge tone={st.tone}>{st.label}</Badge>;
      },
    },
    {
      key: 'acoes',
      header: 'Ações',
      width: '196px',
      align: 'right',
      render: (i) => (
        <RowActions>
          <Button size="h32" variant="outline" icon="remove" className="px-[10px]" title="Registrar consumo" onClick={() => onUse?.(i.id)}>
            Usar
          </Button>
          <Button size="h32" variant="outline-primary" icon="add" className="px-[10px]" title="Registrar compra" onClick={() => onRestock?.(i.id)}>
            Repor
          </Button>
          <IconButton icon="edit" label="Editar" onClick={() => onEdit?.(i.id)} />
          {canDelete && <IconButton icon="delete" label="Excluir" variant="danger" onClick={() => onDelete?.(i.id)} />}
        </RowActions>
      ),
    },
  ];
}

export const ITEM_EMPTY = <EmptyState text="Nenhum item neste filtro." />;

export interface MoveRow {
  id: string;
  /** Data já formatada. */
  data: string;
  item: string;
  tipo: EntryKind;
  /** Quantidade com a unidade ("3 pct"). */
  qtd: string;
  user: string;
  obs: string;
}

export const MOVE_COLUMNS: Column<MoveRow>[] = [
  { key: 'data', header: 'Data', width: '110px', render: (m) => <span className="text-muted">{m.data}</span> },
  { key: 'item', header: 'Item', width: 'minmax(0,1fr)', render: (m) => <span className="block truncate font-semibold">{m.item}</span> },
  { key: 'tipo', header: 'Tipo', width: '120px', render: (m) => <Badge tone={m.tipo === 'E' ? 'ok' : 'neu'}>{m.tipo === 'E' ? 'Entrada' : 'Consumo'}</Badge> },
  {
    key: 'qtd',
    header: 'Quantidade',
    width: '120px',
    align: 'right',
    render: (m) => <span className={cn('font-semibold', m.tipo === 'E' ? 'text-ok' : 'text-ink')}>{`${m.tipo === 'E' ? '+ ' : '− '}${m.qtd}`}</span>,
  },
  { key: 'user', header: 'Responsável', width: '180px', render: (m) => <span className="text-ink-2">{m.user}</span> },
  { key: 'obs', header: 'Observação', width: 'minmax(0,1fr)', render: (m) => <span className="block truncate text-muted">{m.obs}</span> },
];

// Cadastros -----------------------------------------------------------------------------

export interface RegistryActions {
  onEdit?: RowAction;
  onDelete?: RowAction;
}

function editDelete(id: string, { onEdit, onDelete }: RegistryActions) {
  return (
    <RowActions>
      <IconButton icon="edit" label="Editar" onClick={() => onEdit?.(id)} />
      <IconButton icon="delete" label="Excluir" variant="danger" onClick={() => onDelete?.(id)} />
    </RowActions>
  );
}

function userActions(id: string, { onEdit, onDelete, onResetPassword }: UserActions, isMe: boolean) {
  return (
    <RowActions>
      {!isMe && <IconButton icon="lock_reset" label="Gerar nova senha" onClick={() => onResetPassword?.(id)} />}
      <IconButton icon="edit" label="Editar" onClick={() => onEdit?.(id)} />
      {!isMe && <IconButton icon="delete" label="Excluir" variant="danger" onClick={() => onDelete?.(id)} />}
    </RowActions>
  );
}

export interface CategoryRow {
  id: string;
  nome: string;
  tipo: EntryKind;
  uso: number;
}

export function categoryColumns(actions: RegistryActions = {}): Column<CategoryRow>[] {
  return [
    { key: 'nome', header: 'Categoria', width: 'minmax(0,1fr)', render: (c) => <span className="font-semibold">{c.nome}</span> },
    { key: 'tipo', header: 'Tipo', width: '140px', render: (c) => <Badge tone={c.tipo === 'E' ? 'ok' : 'neu'}>{c.tipo === 'E' ? 'Entrada' : 'Saída'}</Badge> },
    { key: 'uso', header: 'Uso', width: '200px', render: (c) => <span className="text-muted">{c.uso} lançamentos</span> },
    { key: 'acoes', header: '', width: '90px', render: (c) => editDelete(c.id, actions) },
  ];
}

export interface SupplierRow {
  id: string;
  nome: string;
  doc: string;
  tel: string;
  uso: number;
}

export function supplierColumns(actions: RegistryActions = {}): Column<SupplierRow>[] {
  return [
    { key: 'nome', header: 'Fornecedor', width: 'minmax(0,1fr)', render: (c) => <span className="font-semibold">{c.nome}</span> },
    { key: 'doc', header: 'CNPJ / CPF', width: '200px', render: (c) => <span className="text-ink-2">{c.doc || '—'}</span> },
    { key: 'tel', header: 'Telefone', width: '180px', render: (c) => <span className="text-ink-2">{c.tel || '—'}</span> },
    { key: 'uso', header: 'Uso', width: '160px', render: (c) => <span className="text-muted">{c.uso} lançamentos</span> },
    { key: 'acoes', header: '', width: '90px', render: (c) => editDelete(c.id, actions) },
  ];
}

export interface UserRow {
  id: string;
  nome: string;
  email: string;
  perfil: Perfil;
}

export interface UserActions extends RegistryActions {
  onResetPassword?: RowAction;
  meId?: string;
}

/** `meId` marca "(você)" e esconde, na própria linha, o Excluir e o Gerar nova senha. */
export function userColumns({ meId, onResetPassword, ...actions }: UserActions = {}): Column<UserRow>[] {
  return [
    {
      key: 'nome',
      header: 'Usuário',
      width: 'minmax(0,1fr)',
      render: (u) => (
        <span className="flex items-center gap-[10px]">
          <Avatar name={u.nome} variant="soft" />
          <span className="font-semibold">{u.nome}</span>
          {u.id === meId && <span className="text-[12px] text-muted">(você)</span>}
        </span>
      ),
    },
    { key: 'email', header: 'E-mail', width: 'minmax(0,1fr)', render: (u) => <span className="text-ink-2">{u.email}</span> },
    { key: 'perfil', header: 'Perfil', width: '160px', render: (u) => <Badge tone={PERFIL_TONE[u.perfil]}>{u.perfil}</Badge> },
    { key: 'acoes', header: '', width: '124px', render: (u) => userActions(u.id, { ...actions, onResetPassword }, u.id === meId) },
  ];
}
