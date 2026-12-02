import type { CSSProperties, ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { ENTRY_KIND, TONE_CLASS } from '@/lib/tones';
import type { EntryKind } from '@/lib/types';
import { Icon } from '../ui/Icon';

export interface Column<T> {
  key: string;
  header: ReactNode;
  /** Largura no grid (ex.: "110px", "minmax(0,1fr)"). */
  width: string;
  align?: 'left' | 'right';
  render: (row: T) => ReactNode;
}

export interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[];
  getKey: (row: T) => string;
  /** Linhas clicáveis (abre o detalhe); sem isto, as linhas são estáticas. */
  onRowClick?: (row: T) => void;
  /** Altura mínima da linha: 50, 56 ou 58 px conforme a tabela. */
  rowHeight?: number;
  /** Mostrado quando não há linhas. */
  empty?: ReactNode;
  /** Nome da tabela para leitores de tela. */
  label?: string;
  className?: string;
}

/**
 * Tabela em grid das telas do protótipo: cabeçalho cinza em caixa alta, linhas de 14 px com
 * divisória, colunas com gap 16 e padding lateral 20. Como no protótipo, linhas clicáveis são
 * botões (border-box) e as demais são divs content-box: a borda soma 1 px à altura mínima.
 */
export function DataTable<T>({ columns, rows, getKey, onRowClick, rowHeight = 56, empty, label, className }: DataTableProps<T>) {
  const grid: CSSProperties = { gridTemplateColumns: columns.map((c) => c.width).join(' ') };
  const align = (c: Column<T>) => (c.align === 'right' ? 'text-right' : undefined);
  return (
    <div role="table" aria-label={label} className={cn('overflow-hidden rounded-[8px] border border-solid border-border bg-white', className)}>
      <div
        role="row"
        style={grid}
        className="box-content grid h-[42px] items-center gap-[16px] border-b border-solid border-divider bg-table-head px-[20px] text-[12px] font-semibold tracking-[.06em] text-muted uppercase"
      >
        {columns.map((c) => (
          <span key={c.key} role="columnheader" className={align(c)}>
            {c.header}
          </span>
        ))}
      </div>
      {rows.length === 0 && empty}
      {rows.map((row) => {
        const cells = columns.map((c) => (
          <span key={c.key} role="cell" className={cn('min-w-0', align(c))}>
            {c.render(row)}
          </span>
        ));
        const cls = 'grid items-center gap-[16px] border-x-0 border-t-0 border-b border-solid border-row bg-white px-[20px] text-left text-[14px] text-ink';
        return onRowClick ? (
          <button key={getKey(row)} type="button" role="row" style={{ ...grid, minHeight: rowHeight }} onClick={() => onRowClick(row)} className={cn(cls, 'w-full hover:bg-table-head')}>
            {cells}
          </button>
        ) : (
          <div key={getKey(row)} role="row" style={{ ...grid, minHeight: rowHeight }} className={cn(cls, 'box-content')}>
            {cells}
          </div>
        );
      })}
    </div>
  );
}

export interface EmptyStateProps {
  /** Sem ícone e título, mostra só o texto centralizado (estoque). */
  icon?: string;
  title?: string;
  text: string;
}

/** Estado vazio de tabela: ícone 32, título e orientação. */
export function EmptyState({ icon, title, text }: EmptyStateProps) {
  if (!icon && !title) return <div className="px-[20px] py-[40px] text-center text-[14px] text-muted">{text}</div>;
  return (
    <div className="flex flex-col items-center gap-[8px] px-[20px] py-[48px] text-muted">
      {icon && <Icon name={icon} size={32} />}
      {title && <span className="text-[15px] font-semibold text-ink">{title}</span>}
      <span className="text-[14px]">{text}</span>
    </div>
  );
}

/** Quadradinho com a seta de entrada (verde) ou saída (cinza). 28 px nas tabelas, 34 no painel. */
export function KindIcon({ kind, size = 28 }: { kind: EntryKind; size?: 28 | 34 }) {
  const k = ENTRY_KIND[kind];
  return (
    <span
      aria-label={k.label}
      role="img"
      className={cn('flex shrink-0 items-center justify-center rounded-[6px]', TONE_CLASS[k.tone], size === 28 ? 'size-[28px]' : 'size-[34px]')}
    >
      <Icon name={k.icon} size={size === 28 ? 17 : 19} />
    </span>
  );
}

/** Duas linhas numa célula: título em negrito e apoio em cinza, ambos cortados com reticências. */
export function CellTitle({ title, sub }: { title: ReactNode; sub?: ReactNode }) {
  return (
    <span className="flex min-w-0 flex-col">
      <span className="truncate font-semibold">{title}</span>
      {sub && <span className="truncate text-[13px] text-muted">{sub}</span>}
    </span>
  );
}

/** Botões de ação alinhados à direita na última coluna. */
export function RowActions({ children }: { children: ReactNode }) {
  return <span className="flex justify-end gap-[4px]">{children}</span>;
}

export interface SummaryItem {
  label: string;
  value: ReactNode;
  valueClassName?: string;
}

/** Faixa de totais logo acima da tabela de lançamentos (valores em Barlow Condensed 26). */
export function SummaryStrip({ items }: { items: SummaryItem[] }) {
  return (
    <div className="grid rounded-[8px] border border-solid border-border bg-white" style={{ gridTemplateColumns: `repeat(${items.length},minmax(0,1fr))` }}>
      {items.map((it, i) => (
        <div key={it.label} className={cn('flex flex-col gap-[2px] px-[20px] py-[14px]', i < items.length - 1 && 'border-r border-solid border-divider')}>
          <span className="text-[13px] font-semibold text-muted">{it.label}</span>
          <span className={cn('font-display text-[26px] font-semibold', it.valueClassName)}>{it.value}</span>
        </div>
      ))}
    </div>
  );
}

/** Linha de filtros acima das tabelas (segmentado, selects, busca, limpar). */
export function FilterBar({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('flex flex-wrap items-center gap-[12px]', className)}>{children}</div>;
}
