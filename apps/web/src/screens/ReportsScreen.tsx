import { CategoryBreakdown, ConsumptionList, Select, StatCard } from '@/components';
import { useRelatorio } from '@/api/hooks';
import { useSessao } from '@/app/session';
import { brl, mesLabel, signedBrl } from '@/lib/format';
import { useQueryParams } from '@/lib/useQueryParams';

/** Relatórios: fechamento do mês escolhido (RN07). A exportação fica no cabeçalho. */
export function ReportsScreen() {
  const { mesAtual, meses } = useSessao();
  const [q, setQ] = useQueryParams({ mes: mesAtual });
  const { data: r } = useRelatorio(q.mes);
  if (!r) return null;
  const res = r.entradas - r.saidas;

  return (
    <div className="flex flex-col gap-[16px]">
      <div className="flex items-center gap-[12px]">
        <span className="text-[14px] font-semibold text-ink-2">Período</span>
        <Select
          size="sm"
          aria-label="Período"
          className="min-w-[200px]"
          value={q.mes}
          onChange={(e) => setQ({ mes: e.target.value })}
          options={[...meses].reverse().map((m) => ({ value: m, label: mesLabel(m) }))}
        />
      </div>
      <div className="grid grid-cols-4 gap-[16px]">
        <StatCard label="Entradas" value={brl(r.entradas)} valueClassName="text-ok" foot={`${r.nEntradas} lançamentos`} />
        <StatCard label="Saídas" value={brl(r.saidas)} foot={`${r.nSaidas} lançamentos`} />
        <StatCard label="Resultado" value={signedBrl(res)} valueClassName={res >= 0 ? 'text-ok' : 'text-bad'} foot={mesLabel(r.mes)} />
        <StatCard variant="dark" label="Saldo ao fim do período" value={brl(r.saldoFinal)} foot="Caixa interno" />
      </div>
      <div className="grid grid-cols-2 items-start gap-[20px]">
        <CategoryBreakdown title="Saídas por categoria" items={r.saidasPorCategoria} />
        <div className="flex flex-col gap-[20px]">
          <CategoryBreakdown title="Entradas por categoria" items={r.entradasPorCategoria} tone="info" />
          <ConsumptionList items={r.consumo.map((c) => ({ nome: c.nome ?? 'Item removido', qtd: `${c.qtd} ${c.un}`.trim() }))} />
        </div>
      </div>
    </div>
  );
}
