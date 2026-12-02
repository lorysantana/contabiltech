import { cn } from '@/lib/cn';
import { brl } from '@/lib/format';
import { Card, CardHeader } from '../ui/Card';
import { ProgressBar } from '../ui/ProgressBar';

export interface CategoryTotal {
  nome: string;
  /** Total em centavos. */
  valor: number;
}

export interface CategoryBreakdownProps {
  title: string;
  items: CategoryTotal[];
  /** Cor das barras: grafite para saídas, azul para entradas. */
  tone?: 'neu' | 'info';
  className?: string;
}

/** Totais por categoria com a fatia de cada uma e barra proporcional à maior (mínimo de 2%, como no protótipo). */
export function CategoryBreakdown({ title, items, tone = 'neu', className }: CategoryBreakdownProps) {
  const total = items.reduce((s, c) => s + c.valor, 0) || 1;
  const max = Math.max(1, ...items.map((c) => c.valor));
  return (
    <Card className={className}>
      <CardHeader title={title} />
      <div className="flex flex-col gap-[14px] px-[20px] py-[18px]">
        {items.map((c) => (
          <div key={c.nome} className="flex flex-col gap-[6px]">
            <div className="flex justify-between gap-[12px] text-[14px]">
              <span className="font-semibold">{c.nome}</span>
              <span className="text-muted">
                <span className="font-semibold text-ink">{brl(c.valor)}</span> · {Math.round((c.valor / total) * 100)}%
              </span>
            </div>
            <ProgressBar value={Math.max(2, Math.round((c.valor / max) * 100))} tone={tone} height={8} label={c.nome} />
          </div>
        ))}
      </div>
    </Card>
  );
}

export interface ConsumptionListProps {
  items: { nome: string; qtd: string }[];
  className?: string;
}

/** Consumo de mantimentos no período: item e quantidade usada. */
export function ConsumptionList({ items, className }: ConsumptionListProps) {
  return (
    <Card className={cn(className)}>
      <CardHeader title="Consumo de mantimentos" />
      {items.length === 0 && <div className="p-[20px] text-[14px] text-muted">Nenhum consumo registrado no período.</div>}
      <div className="flex flex-col px-[20px] pt-[4px] pb-[8px]">
        {items.map((c) => (
          <div key={c.nome} className="flex justify-between gap-[12px] border-b border-solid border-row py-[10px] text-[14px]">
            <span>{c.nome}</span>
            <span className="font-semibold">{c.qtd}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}
