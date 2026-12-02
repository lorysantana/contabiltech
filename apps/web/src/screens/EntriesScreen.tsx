import type { LancamentoView, Tipo } from '@contabiltech/shared';
import { Button, DataTable, ENTRY_COLUMNS, ENTRY_EMPTY, FilterBar, SearchField, SegmentedControl, Select, SummaryStrip, type EntryRow } from '@/components';
import { useCategorias, useLancamentos } from '@/api/hooks';
import { openModal } from '@/app/feedback';
import { useSessao } from '@/app/session';
import { brl, dateBR, mesLabel, plural, signedBrl } from '@/lib/format';
import { useQueryParams } from '@/lib/useQueryParams';

type TipoFiltro = 'T' | Tipo;

const TIPOS: { value: TipoFiltro; label: string }[] = [
  { value: 'T', label: 'Todos' },
  { value: 'E', label: 'Entradas' },
  { value: 'S', label: 'Saídas' },
];

/** Linha da tabela: fornecedor e origem embaixo da descrição. */
function entryRow(l: LancamentoView): EntryRow {
  const origem = l.origem === 'conta' ? 'Conta a pagar' : l.origem === 'mantimento' ? 'Mantimentos' : '';
  return {
    id: l.id,
    tipo: l.tipo,
    desc: l.desc,
    sub: [l.fornNome, origem].filter(Boolean).join(' · ') || 'Lançamento manual',
    data: dateBR(l.data),
    cat: l.catNome,
    forma: l.forma,
    valor: l.valor,
  };
}

/** Lançamentos: fluxo de caixa com filtros por tipo, mês, categoria e busca, e os totais do filtro. */
export function EntriesScreen() {
  const { mesAtual, meses } = useSessao();
  const [f, setF] = useQueryParams({ tipo: 'T', mes: mesAtual, cat: '', q: '' });
  const tipo = (['E', 'S'].includes(f.tipo) ? f.tipo : 'T') as TipoFiltro;
  const cats = useCategorias();
  const { data: rows = [] } = useLancamentos({ tipo: tipo === 'T' ? undefined : tipo, mes: f.mes, cat: f.cat, q: f.q });

  const e = rows.filter((l) => l.tipo === 'E').reduce((s, l) => s + l.valor, 0);
  const s = rows.filter((l) => l.tipo === 'S').reduce((acc, l) => acc + l.valor, 0);

  return (
    <div className="flex flex-col gap-[16px]">
      <FilterBar>
        <SegmentedControl label="Tipo" value={tipo} onChange={(t) => setF({ tipo: t, cat: '' })} options={TIPOS} />
        <Select
          size="sm"
          aria-label="Mês"
          value={f.mes}
          onChange={(ev) => setF({ mes: ev.target.value })}
          options={[{ value: '', label: 'Todos os meses' }, ...[...meses].reverse().map((m) => ({ value: m, label: mesLabel(m) }))]}
        />
        <Select
          size="sm"
          aria-label="Categoria"
          className="min-w-[220px]"
          value={f.cat}
          onChange={(ev) => setF({ cat: ev.target.value })}
          options={[
            { value: '', label: 'Todas as categorias' },
            ...(cats.data ?? []).filter((c) => tipo === 'T' || c.tipo === tipo).map((c) => ({ value: c.id, label: c.nome })),
          ]}
        />
        <SearchField placeholder="Buscar por descrição ou fornecedor" aria-label="Buscar" value={f.q} onChange={(ev) => setF({ q: ev.target.value })} />
        <Button variant="link" className="px-[12px] text-[14px]" onClick={() => setF({ tipo: 'T', mes: '', cat: '', q: '' })}>
          Limpar filtros
        </Button>
      </FilterBar>
      <SummaryStrip
        items={[
          { label: 'Entradas', value: brl(e), valueClassName: 'text-ok' },
          { label: 'Saídas', value: brl(s) },
          { label: 'Resultado do filtro', value: signedBrl(e - s), valueClassName: e - s >= 0 ? 'text-ok' : 'text-bad' },
          { label: 'Registros', value: `${rows.length} ${plural(rows.length, 'lançamento', 'lançamentos')}` },
        ]}
      />
      <DataTable
        label="Lançamentos"
        columns={ENTRY_COLUMNS}
        rows={rows.map(entryRow)}
        getKey={(l) => l.id}
        onRowClick={(l) => openModal({ kind: 'lancView', id: l.id })}
        empty={ENTRY_EMPTY}
      />
    </div>
  );
}
