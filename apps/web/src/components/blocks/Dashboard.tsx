import { cn } from '@/lib/cn';
import { brl, dayMonth, signedBrl } from '@/lib/format';
import { ENTRY_KIND, stockPercent, stockStatus } from '@/lib/tones';
import type { EntryKind, Status } from '@/lib/types';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Card, CardHeader } from '../ui/Card';
import { ProgressBar } from '../ui/ProgressBar';
import { KindIcon } from './DataTable';

export interface MonthFlow {
  /** Rótulo do mês ("Setembro"). */
  mes: string;
  /** Totais em centavos. */
  entradas: number;
  saidas: number;
}

export interface CashFlowChartProps {
  months: MonthFlow[];
  onSelect?: (index: number) => void;
  className?: string;
}

/** Barras de entradas (azul) x saídas (grafite) por mês, com o resultado embaixo. A maior barra tem 160 px. */
export function CashFlowChart({ months, onSelect, className }: CashFlowChartProps) {
  const max = Math.max(1, ...months.flatMap((m) => [m.entradas, m.saidas]));
  const h = (v: number) => `${Math.round((v / max) * 160)}px`;
  return (
    <Card className={cn('flex flex-col', className)}>
      <CardHeader
        title={`Entradas x saídas · últimos ${months.length} meses`}
        aside={
          <div className="flex gap-[16px] text-[13px] text-muted">
            <span className="flex items-center gap-[6px]">
              <span className="size-[10px] rounded-[2px] bg-primary" />
              Entradas
            </span>
            <span className="flex items-center gap-[6px]">
              <span className="size-[10px] rounded-[2px] bg-neu" />
              Saídas
            </span>
          </div>
        }
      />
      <div className="grid flex-1 items-end gap-[12px] px-[24px] pt-[20px] pb-[18px]" style={{ gridTemplateColumns: `repeat(${months.length},minmax(0,1fr))` }}>
        {months.map((m, i) => {
          const res = m.entradas - m.saidas;
          return (
            <button
              key={m.mes}
              type="button"
              onClick={() => onSelect?.(i)}
              aria-label={`${m.mes}: entradas ${brl(m.entradas)}, saídas ${brl(m.saidas)}`}
              className="flex flex-col items-center gap-[10px] rounded-[6px] border-none bg-transparent p-[8px] text-ink hover:bg-hover"
            >
              <div className="flex h-[164px] items-end gap-[8px]">
                <div className="w-[40px] rounded-t-[3px] bg-primary" style={{ height: h(m.entradas) }} />
                <div className="w-[40px] rounded-t-[3px] bg-neu" style={{ height: h(m.saidas) }} />
              </div>
              <span className="text-[15px] font-semibold">{m.mes}</span>
              <span className={cn('text-[13px] font-semibold', res >= 0 ? 'text-ok' : 'text-bad')}>{signedBrl(res)}</span>
            </button>
          );
        })}
      </div>
    </Card>
  );
}

export interface UpcomingBill {
  id: string;
  /** Vencimento ISO (aaaa-mm-dd). */
  venc: string;
  desc: string;
  status: Status;
  valor: number;
}

export interface UpcomingBillsProps {
  bills: UpcomingBill[];
  /** Mostra o botão Pagar (Administrador e Financeiro). */
  canPay?: boolean;
  onPay?: (id: string) => void;
  onSeeAll?: () => void;
  className?: string;
}

/** Próximas contas: caixinha com dia e mês, descrição, situação e valor. */
export function UpcomingBills({ bills, canPay = true, onPay, onSeeAll, className }: UpcomingBillsProps) {
  return (
    <Card className={cn('flex flex-col', className)}>
      <CardHeader title="Próximas contas" action={{ label: 'Ver todas', onClick: onSeeAll }} />
      <div className="flex flex-col px-[20px] py-[4px]">
        {bills.map((c) => {
          const d = dayMonth(c.venc);
          return (
            <div key={c.id} className="flex items-center gap-[12px] border-b border-solid border-row py-[11px]">
              <div className="box-content flex w-[44px] shrink-0 flex-col items-center rounded-[6px] border border-solid border-border py-[3px]">
                <span className="font-display text-[20px] leading-[1.1] font-semibold">{d.day}</span>
                <span className="text-[11px] font-semibold text-muted">{d.mon}</span>
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-[3px]">
                <span className="truncate text-[14px] font-semibold">{c.desc}</span>
                <span className="flex items-center gap-[8px]">
                  <Badge size={20} tone={c.status.tone}>
                    {c.status.label}
                  </Badge>
                  <span className="text-[14px] font-semibold">{brl(c.valor)}</span>
                </span>
              </div>
              {canPay && (
                <Button size="h32" variant="outline-primary" onClick={() => onPay?.(c.id)}>
                  Pagar
                </Button>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}

export interface RecentEntry {
  id: string;
  tipo: EntryKind;
  desc: string;
  /** Data já formatada ("28/11/2026"). */
  data: string;
  cat: string;
  valor: number;
}

export interface RecentEntriesProps {
  entries: RecentEntry[];
  onOpen?: (id: string) => void;
  onSeeAll?: () => void;
  className?: string;
}

/** Últimos lançamentos: ícone de entrada/saída, descrição, data · categoria e valor com sinal. */
export function RecentEntries({ entries, onOpen, onSeeAll, className }: RecentEntriesProps) {
  return (
    <Card className={className}>
      <CardHeader title="Últimos lançamentos" action={{ label: 'Ver todos', onClick: onSeeAll }} />
      <div className="flex flex-col px-[8px] py-[4px]">
        {entries.map((l) => (
          <button
            key={l.id}
            type="button"
            onClick={() => onOpen?.(l.id)}
            className="flex items-center gap-[12px] rounded-[6px] border-none bg-transparent px-[12px] py-[10px] text-left text-ink hover:bg-hover"
          >
            <KindIcon kind={l.tipo} size={34} />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-[14px] font-semibold">{l.desc}</span>
              <span className="text-[13px] text-muted">
                {l.data} · {l.cat}
              </span>
            </span>
            <span className={cn('text-[15px] font-semibold', ENTRY_KIND[l.tipo].amount)}>{signedBrl(l.tipo === 'E' ? l.valor : -l.valor)}</span>
          </button>
        ))}
      </div>
    </Card>
  );
}

export interface StockItem {
  id: string;
  nome: string;
  qtd: number;
  min: number;
  un: string;
}

export interface RestockListProps {
  items: StockItem[];
  onRestock?: (id: string) => void;
  onSeeStock?: () => void;
  className?: string;
}

/** Mantimentos para repor: nome, quantidade e mínimo, barra de estoque e botão Repor. */
export function RestockList({ items, onRestock, onSeeStock, className }: RestockListProps) {
  return (
    <Card className={className}>
      <CardHeader title="Mantimentos para repor" action={{ label: 'Ver estoque', onClick: onSeeStock }} />
      {items.length === 0 && <div className="px-[20px] py-[24px] text-[14px] text-muted">Tudo acima do estoque mínimo.</div>}
      <div className="flex flex-col px-[20px] pt-[4px] pb-[8px]">
        {items.map((i) => {
          const st = stockStatus(i.qtd, i.min);
          return (
            <div key={i.id} className="flex items-center gap-[12px] border-b border-solid border-row py-[10px]">
              <div className="flex min-w-0 flex-1 flex-col gap-[6px]">
                <div className="flex justify-between gap-[8px]">
                  <span className="truncate text-[14px] font-semibold">{i.nome}</span>
                  <span className="text-[13px] whitespace-nowrap text-muted">
                    {i.qtd} {i.un} · mín. {i.min} {i.un}
                  </span>
                </div>
                <ProgressBar value={stockPercent(i.qtd, i.min)} tone={st.tone} label={`Estoque de ${i.nome}`} />
              </div>
              <Button size="h32" variant="outline-primary" onClick={() => onRestock?.(i.id)}>
                Repor
              </Button>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
