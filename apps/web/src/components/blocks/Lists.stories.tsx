import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { fn } from 'storybook/test';
import { brl, dateBR, signedBrl } from '@/lib/format';
import { ENTRY_KIND, stockPercent, stockStatus } from '@/lib/tones';
import { BILLS, CATS, ENTRIES, FORNS, ITENS, MOVS, USERS, type SampleBill, type SampleEntry } from '@/mocks/sample';
import { Avatar } from '../ui/Avatar';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { FilterChip } from '../ui/FilterChip';
import { Icon } from '../ui/Icon';
import { IconButton } from '../ui/IconButton';
import { ProgressBar } from '../ui/ProgressBar';
import { SegmentedControl } from '../ui/SegmentedControl';
import { Select } from '../ui/Select';
import { SearchField } from '../ui/TextInput';
import { CellTitle, DataTable, EmptyState, FilterBar, KindIcon, RowActions, SummaryStrip, type Column } from './DataTable';

const meta = {
  title: 'Blocos/Listas e tabelas',
  parameters: { layout: 'padded' },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

/** Largura do conteúdo das telas: 1440 − 276 (sidebar) − 64 (padding). */
const W = 'w-[1100px]';

// Lançamentos ---------------------------------------------------------------------------

const ENTRY_COLS: Column<SampleEntry>[] = [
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

const ENTRY_EMPTY = <EmptyState icon="filter_alt_off" title="Nenhum lançamento encontrado" text="Ajuste os filtros ou registre um novo lançamento." />;

function EntriesDemo() {
  const [tipo, setTipo] = useState<'T' | 'E' | 'S'>('T');
  const [q, setQ] = useState('');
  const rows = ENTRIES.filter((l) => (tipo === 'T' || l.tipo === tipo) && `${l.desc} ${l.sub}`.toLowerCase().includes(q.toLowerCase()));
  const e = rows.filter((l) => l.tipo === 'E').reduce((s, l) => s + l.valor, 0);
  const s = rows.filter((l) => l.tipo === 'S').reduce((acc, l) => acc + l.valor, 0);
  return (
    <div className={`flex flex-col gap-[16px] ${W}`}>
      <FilterBar>
        <SegmentedControl
          label="Tipo"
          value={tipo}
          onChange={setTipo}
          options={[
            { value: 'T', label: 'Todos' },
            { value: 'E', label: 'Entradas' },
            { value: 'S', label: 'Saídas' },
          ]}
        />
        <Select size="sm" aria-label="Mês" options={[{ value: '2026-11', label: 'Novembro de 2026' }, { value: '2026-10', label: 'Outubro de 2026' }]} />
        <Select size="sm" aria-label="Categoria" className="min-w-[220px]" options={[{ value: '', label: 'Todas as categorias' }, ...CATS.map((c) => ({ value: c.id, label: c.nome }))]} />
        <SearchField placeholder="Buscar por descrição ou fornecedor" value={q} onChange={(ev) => setQ(ev.target.value)} />
        <Button
          variant="link"
          className="px-[12px] text-[14px]"
          onClick={() => {
            setTipo('T');
            setQ('');
          }}
        >
          Limpar filtros
        </Button>
      </FilterBar>
      <SummaryStrip
        items={[
          { label: 'Entradas', value: brl(e), valueClassName: 'text-ok' },
          { label: 'Saídas', value: brl(s) },
          { label: 'Resultado do filtro', value: signedBrl(e - s), valueClassName: e - s >= 0 ? 'text-ok' : 'text-bad' },
          { label: 'Registros', value: rows.length },
        ]}
      />
      <DataTable label="Lançamentos" columns={ENTRY_COLS} rows={rows} getKey={(l) => l.id} onRowClick={fn()} empty={ENTRY_EMPTY} />
    </div>
  );
}

export const Lancamentos: Story = { name: 'Lançamentos (filtros, totais e tabela)', render: () => <EntriesDemo /> };

export const LancamentosVazio: Story = {
  name: 'Lançamentos sem resultado',
  render: () => (
    <div className={W}>
      <DataTable label="Lançamentos" columns={ENTRY_COLS} rows={[]} getKey={(l) => l.id} empty={ENTRY_EMPTY} />
    </div>
  ),
};

// Contas a pagar ------------------------------------------------------------------------

const BILL_COLS: Column<SampleBill>[] = [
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
          <Button size="h32" variant="outline-primary">
            Ver lançamento
          </Button>
        </RowActions>
      ) : (
        <RowActions>
          <Button size="h32">Pagar</Button>
          <IconButton icon="edit" label="Editar" />
          <IconButton icon="delete" label="Excluir" variant="danger" />
        </RowActions>
      ),
  },
];

function BillsDemo() {
  const [f, setF] = useState('aberto');
  const rows = BILLS.filter((b) => (f === 'todas' ? true : f === 'pagas' ? !!b.pagoEm : f === 'venc' ? b.status.tone === 'bad' : !b.pagoEm));
  return (
    <div className={`flex flex-col gap-[16px] ${W}`}>
      <SegmentedControl
        label="Situação"
        value={f}
        onChange={setF}
        options={[
          { value: 'aberto', label: 'Em aberto · 5' },
          { value: 'venc', label: 'Vencidas · 1' },
          { value: 'pagas', label: 'Pagas · 1' },
          { value: 'todas', label: 'Todas' },
        ]}
      />
      <DataTable
        label="Contas a pagar"
        columns={BILL_COLS}
        rows={rows}
        getKey={(c) => c.id}
        rowHeight={58}
        empty={<EmptyState icon="task_alt" title="Nada por aqui" text="Nenhuma conta nesta situação." />}
      />
    </div>
  );
}

export const Contas: Story = { name: 'Contas a pagar', render: () => <BillsDemo /> };

// Mantimentos ---------------------------------------------------------------------------

type Item = (typeof ITENS)[number];

const ITEM_COLS: Column<Item>[] = [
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
    render: () => (
      <RowActions>
        <Button size="h32" variant="outline" icon="remove" className="px-[10px]" title="Registrar consumo">
          Usar
        </Button>
        <Button size="h32" variant="outline-primary" icon="add" className="px-[10px]" title="Registrar compra">
          Repor
        </Button>
        <IconButton icon="edit" label="Editar" />
        <IconButton icon="delete" label="Excluir" variant="danger" />
      </RowActions>
    ),
  },
];

function StockDemo() {
  const [g, setG] = useState('todos');
  const rows = ITENS.filter((i) => (g === 'todos' ? true : g === 'baixo' ? i.qtd <= i.min : i.grupo === g));
  return (
    <div className={`flex flex-col gap-[16px] ${W}`}>
      <div className="flex items-center justify-between gap-[12px]">
        <SegmentedControl label="Aba" value="est" onChange={() => {}} options={[{ value: 'est', label: 'Estoque' }, { value: 'mov', label: 'Movimentações' }]} />
        <div className="flex gap-[6px]">
          {[
            ['todos', 'Todos'],
            ['Copa', 'Copa'],
            ['Limpeza', 'Limpeza'],
            ['Escritório', 'Escritório'],
            ['baixo', 'Em baixa · 3'],
          ].map(([v, l]) => (
            <FilterChip key={v} active={g === v} onClick={() => setG(v)}>
              {l}
            </FilterChip>
          ))}
        </div>
      </div>
      <DataTable label="Estoque" columns={ITEM_COLS} rows={rows} getKey={(i) => i.id} empty={<EmptyState text="Nenhum item neste filtro." />} />
    </div>
  );
}

export const Estoque: Story = { name: 'Mantimentos · estoque', render: () => <StockDemo /> };

type Mov = (typeof MOVS)[number];

const MOV_COLS: Column<Mov>[] = [
  { key: 'data', header: 'Data', width: '110px', render: (m) => <span className="text-muted">{m.data}</span> },
  { key: 'item', header: 'Item', width: 'minmax(0,1fr)', render: (m) => <span className="block truncate font-semibold">{m.item}</span> },
  { key: 'tipo', header: 'Tipo', width: '120px', render: (m) => <Badge tone={m.tipo === 'E' ? 'ok' : 'neu'}>{m.tipo === 'E' ? 'Entrada' : 'Consumo'}</Badge> },
  {
    key: 'qtd',
    header: 'Quantidade',
    width: '120px',
    align: 'right',
    render: (m) => <span className={`font-semibold ${m.tipo === 'E' ? 'text-ok' : 'text-ink'}`}>{`${m.tipo === 'E' ? '+ ' : '− '}${m.qtd}`}</span>,
  },
  { key: 'user', header: 'Responsável', width: '180px', render: (m) => <span className="text-ink-2">{m.user}</span> },
  { key: 'obs', header: 'Observação', width: 'minmax(0,1fr)', render: (m) => <span className="block truncate text-muted">{m.obs}</span> },
];

export const Movimentacoes: Story = {
  name: 'Mantimentos · movimentações',
  render: () => (
    <div className={W}>
      <DataTable label="Movimentações" columns={MOV_COLS} rows={MOVS} getKey={(m) => m.id} rowHeight={50} />
    </div>
  ),
};

// Cadastros -----------------------------------------------------------------------------

const editDel = (
  <RowActions>
    <IconButton icon="edit" label="Editar" />
    <IconButton icon="delete" label="Excluir" variant="danger" />
  </RowActions>
);

const CAT_COLS: Column<(typeof CATS)[number]>[] = [
  { key: 'nome', header: 'Categoria', width: 'minmax(0,1fr)', render: (c) => <span className="font-semibold">{c.nome}</span> },
  { key: 'tipo', header: 'Tipo', width: '140px', render: (c) => <Badge tone={c.tipo === 'E' ? 'ok' : 'neu'}>{c.tipo === 'E' ? 'Entrada' : 'Saída'}</Badge> },
  { key: 'uso', header: 'Uso', width: '200px', render: (c) => <span className="text-muted">{c.uso} lançamentos</span> },
  { key: 'acoes', header: '', width: '90px', render: () => editDel },
];

const FORN_COLS: Column<(typeof FORNS)[number]>[] = [
  { key: 'nome', header: 'Fornecedor', width: 'minmax(0,1fr)', render: (c) => <span className="font-semibold">{c.nome}</span> },
  { key: 'doc', header: 'CNPJ / CPF', width: '200px', render: (c) => <span className="text-ink-2">{c.doc}</span> },
  { key: 'tel', header: 'Telefone', width: '180px', render: (c) => <span className="text-ink-2">{c.tel}</span> },
  { key: 'uso', header: 'Uso', width: '160px', render: (c) => <span className="text-muted">{c.uso} lançamentos</span> },
  { key: 'acoes', header: '', width: '90px', render: () => editDel },
];

const PERFIL_TONE = { Administrador: 'info', Financeiro: 'ok', Colaborador: 'neu' } as const;

const USER_COLS: Column<(typeof USERS)[number]>[] = [
  {
    key: 'nome',
    header: 'Usuário',
    width: 'minmax(0,1fr)',
    render: (u) => (
      <span className="flex items-center gap-[10px]">
        <Avatar name={u.nome} variant="soft" />
        <span className="font-semibold">{u.nome}</span>
        {u === USERS[0] && <span className="text-[12px] text-muted">(você)</span>}
      </span>
    ),
  },
  { key: 'email', header: 'E-mail', width: 'minmax(0,1fr)', render: (u) => <span className="text-ink-2">{u.email}</span> },
  { key: 'perfil', header: 'Perfil', width: '160px', render: (u) => <Badge tone={PERFIL_TONE[u.perfil]}>{u.perfil}</Badge> },
  {
    key: 'acoes',
    header: '',
    width: '90px',
    render: (u) => (
      <RowActions>
        <IconButton icon="edit" label="Editar" />
        {u !== USERS[0] && <IconButton icon="delete" label="Excluir" variant="danger" />}
      </RowActions>
    ),
  },
];

function RegistryDemo() {
  const [tab, setTab] = useState<'cat' | 'forn' | 'user'>('cat');
  return (
    <div className={`flex flex-col gap-[16px] ${W}`}>
      <SegmentedControl
        label="Cadastro"
        value={tab}
        onChange={setTab}
        options={[
          { value: 'cat', label: `Categorias · ${CATS.length}` },
          { value: 'forn', label: `Fornecedores · ${FORNS.length}` },
          { value: 'user', label: `Usuários · ${USERS.length}` },
        ]}
      />
      {tab === 'cat' && <DataTable label="Categorias" columns={CAT_COLS} rows={CATS} getKey={(c) => c.id} rowHeight={50} />}
      {tab === 'forn' && <DataTable label="Fornecedores" columns={FORN_COLS} rows={FORNS} getKey={(c) => c.id} rowHeight={50} />}
      {tab === 'user' && <DataTable label="Usuários" columns={USER_COLS} rows={USERS} getKey={(u) => u.email} />}
    </div>
  );
}

export const Cadastros: Story = { name: 'Cadastros', render: () => <RegistryDemo /> };

export const Usuarios: Story = {
  name: 'Cadastros · usuários',
  render: () => (
    <div className={W}>
      <DataTable label="Usuários" columns={USER_COLS} rows={USERS} getKey={(u) => u.email} />
    </div>
  ),
};
