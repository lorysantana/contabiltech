import { useNavigate } from 'react-router';
import { CashFlowChart, RecentEntries, RestockList, StatCard, UpcomingBills } from '@/components';
import { usePainel } from '@/api/hooks';
import { openModal } from '@/app/feedback';
import { useSessao } from '@/app/session';
import { brl, dateBR, MESES, mesNome, plural, signedBrl } from '@/lib/format';
import { billStatus } from '@/lib/tones';

/** Painel: indicadores do mês, fluxo de 3 meses, próximas contas, últimos lançamentos e itens para repor. */
export function DashboardScreen() {
  const { fin, mesAtual } = useSessao();
  const navigate = useNavigate();
  const { data: p } = usePainel();
  if (!p) return null;

  const mes = mesNome(p.mes);
  const goLanc = (q: string) => navigate(`/lancamentos?${q}`);
  const goContas = () => fin && navigate('/contas');

  return (
    <div className="flex flex-col gap-[20px]">
      <div className="grid grid-cols-4 gap-[16px]">
        <StatCard
          size="lg"
          variant="dark"
          footClassName="font-semibold"
          label="Saldo em caixa"
          value={brl(p.saldo)}
          foot={`Resultado de ${mes} ${signedBrl(p.entradasMes - p.saidasMes)}`}
          onClick={() => goLanc('mes=')}
        />
        <StatCard
          size="lg"
          label="Entradas do mês"
          value={brl(p.entradasMes)}
          valueClassName="text-ok"
          foot={`${p.nEntradasMes} recebimentos em ${mes}`}
          onClick={() => goLanc(`tipo=E&mes=${mesAtual}`)}
        />
        <StatCard size="lg" label="Saídas do mês" value={brl(p.saidasMes)} foot={`${p.nSaidasMes} pagamentos em ${mes}`} onClick={() => goLanc(`tipo=S&mes=${mesAtual}`)} />
        <StatCard
          size="lg"
          label="A pagar · 30 dias"
          value={brl(p.aPagar30)}
          valueClassName="text-primary-ink"
          foot={`${p.nAPagar30} contas · ${p.nVencidas} ${plural(p.nVencidas, 'vencida', 'vencidas')}`}
          onClick={goContas}
        />
      </div>
      <div className="grid grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] gap-[20px]">
        <CashFlowChart
          months={p.fluxo.map((m) => ({ mes: MESES[Number(m.mes.slice(5, 7)) - 1], entradas: m.entradas, saidas: m.saidas }))}
          onSelect={(i) => goLanc(`mes=${p.fluxo[i].mes}`)}
        />
        <UpcomingBills
          bills={p.proximas.map((c) => ({ id: c.id, venc: c.venc, desc: c.desc, status: billStatus(c), valor: c.valor }))}
          canPay={fin}
          onPay={(id) => {
            const conta = p.proximas.find((c) => c.id === id);
            if (conta) openModal({ kind: 'pagar', conta });
          }}
          onSeeAll={goContas}
        />
      </div>
      <div className="grid grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] items-start gap-[20px]">
        <RecentEntries
          entries={p.ultimos.map((l) => ({ id: l.id, tipo: l.tipo, desc: l.desc, data: dateBR(l.data), cat: l.catNome, valor: l.valor }))}
          onOpen={(id) => openModal({ kind: 'lancView', id })}
          onSeeAll={() => goLanc('mes=')}
        />
        <RestockList items={p.repor} onRestock={(id) => openModal({ kind: 'mov', tipo: 'E', item: id })} onSeeStock={() => navigate('/mantimentos?grupo=baixo')} />
      </div>
    </div>
  );
}
