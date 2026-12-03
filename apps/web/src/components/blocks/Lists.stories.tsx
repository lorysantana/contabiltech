import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { fn } from 'storybook/test';
import { brl, signedBrl } from '@/lib/format';
import { BILLS, CATS, ENTRIES, FORNS, ITENS, MOVS, USERS } from '@/mocks/sample';
import { Button } from '../ui/Button';
import { FilterChip } from '../ui/FilterChip';
import { SegmentedControl } from '../ui/SegmentedControl';
import { Select } from '../ui/Select';
import { SearchField } from '../ui/TextInput';
import {
  BILL_EMPTY,
  billColumns,
  categoryColumns,
  ENTRY_COLUMNS,
  ENTRY_EMPTY,
  ITEM_EMPTY,
  itemColumns,
  MOVE_COLUMNS,
  supplierColumns,
  userColumns,
} from './Columns';
import { DataTable, FilterBar, SummaryStrip } from './DataTable';

const meta = {
  title: 'Blocos/Listas e tabelas',
  parameters: { layout: 'padded' },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

/** Largura do conteúdo das telas: 1440 − 276 (sidebar) − 64 (padding). */
const W = 'w-[1100px]';

const BILL_COLUMNS = billColumns({ onPay: fn(), onEdit: fn(), onDelete: fn(), onView: fn() });
const ITEM_COLUMNS = itemColumns({ onUse: fn(), onRestock: fn(), onEdit: fn(), onDelete: fn() });
const CAT_COLUMNS = categoryColumns({ onEdit: fn(), onDelete: fn() });
const FORN_COLUMNS = supplierColumns({ onEdit: fn(), onDelete: fn() });
const USER_ROWS = USERS.map((u, i) => ({ ...u, id: `u${i + 1}` }));
const USER_COLUMNS = userColumns({ meId: 'u1', onResetPassword: fn(), onEdit: fn(), onDelete: fn() });

// Lançamentos ---------------------------------------------------------------------------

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
      <DataTable label="Lançamentos" columns={ENTRY_COLUMNS} rows={rows} getKey={(l) => l.id} onRowClick={fn()} empty={ENTRY_EMPTY} />
    </div>
  );
}

export const Lancamentos: Story = { name: 'Lançamentos (filtros, totais e tabela)', render: () => <EntriesDemo /> };

export const LancamentosVazio: Story = {
  name: 'Lançamentos sem resultado',
  render: () => (
    <div className={W}>
      <DataTable label="Lançamentos" columns={ENTRY_COLUMNS} rows={[]} getKey={(l) => l.id} empty={ENTRY_EMPTY} />
    </div>
  ),
};

// Contas a pagar ------------------------------------------------------------------------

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
        columns={BILL_COLUMNS}
        rows={rows}
        getKey={(c) => c.id}
        rowHeight={58}
        empty={BILL_EMPTY}
      />
    </div>
  );
}

export const Contas: Story = { name: 'Contas a pagar', render: () => <BillsDemo /> };

// Mantimentos ---------------------------------------------------------------------------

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
      <DataTable label="Estoque" columns={ITEM_COLUMNS} rows={rows} getKey={(i) => i.id} empty={ITEM_EMPTY} />
    </div>
  );
}

export const Estoque: Story = { name: 'Mantimentos · estoque', render: () => <StockDemo /> };

export const Movimentacoes: Story = {
  name: 'Mantimentos · movimentações',
  render: () => (
    <div className={W}>
      <DataTable label="Movimentações" columns={MOVE_COLUMNS} rows={MOVS} getKey={(m) => m.id} rowHeight={50} />
    </div>
  ),
};

// Cadastros -----------------------------------------------------------------------------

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
      {tab === 'cat' && <DataTable label="Categorias" columns={CAT_COLUMNS} rows={CATS} getKey={(c) => c.id} rowHeight={50} />}
      {tab === 'forn' && <DataTable label="Fornecedores" columns={FORN_COLUMNS} rows={FORNS} getKey={(c) => c.id} rowHeight={50} />}
      {tab === 'user' && <DataTable label="Usuários" columns={USER_COLUMNS} rows={USER_ROWS} getKey={(u) => u.id} />}
    </div>
  );
}

export const Cadastros: Story = { name: 'Cadastros', render: () => <RegistryDemo /> };

export const Usuarios: Story = {
  name: 'Cadastros · usuários',
  render: () => (
    <div className={W}>
      <DataTable label="Usuários" columns={USER_COLUMNS} rows={USER_ROWS} getKey={(u) => u.id} />
    </div>
  ),
};
