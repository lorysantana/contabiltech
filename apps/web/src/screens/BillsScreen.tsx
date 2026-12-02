import type { ContaView, FiltroContas } from '@contabiltech/shared';
import { BILL_EMPTY, billColumns, DataTable, SegmentedControl, StatCard, type BillRow } from '@/components';
import { useContas, useDeleteConta } from '@/api/hooks';
import { confirmAction, openModal, toast, toastError } from '@/app/feedback';
import { brl, dateBR } from '@/lib/format';
import { billStatus } from '@/lib/tones';
import { useQueryParams } from '@/lib/useQueryParams';

const FILTROS: FiltroContas[] = ['aberto', 'venc', 'pagas', 'todas'];

const billRow = (c: ContaView): BillRow => ({
  id: c.id,
  venc: c.venc,
  desc: c.desc,
  recorrente: c.recorrente,
  forn: c.fornNome || '—',
  cat: c.catNome,
  valor: c.valor,
  status: billStatus(c),
  pagoEm: c.pagoEm ? `Paga em ${dateBR(c.pagoEm)}` : '',
});

/** Contas a pagar: totais, abas por situação (RN05), pagamento, edição e exclusão. */
export function BillsScreen() {
  const [q, setQ] = useQueryParams({ situacao: 'aberto' });
  const situacao = (FILTROS.includes(q.situacao as FiltroContas) ? q.situacao : 'aberto') as FiltroContas;
  const { data } = useContas(situacao);
  const del = useDeleteConta();
  if (!data) return null;

  const find = (id: string) => data.contas.find((c) => c.id === id)!;
  const columns = billColumns({
    onPay: (id) => openModal({ kind: 'pagar', conta: find(id) }),
    onEdit: (id) => openModal({ kind: 'conta', conta: find(id) }),
    onView: (id) => {
      const c = find(id);
      if (c.lancId) openModal({ kind: 'lancView', id: c.lancId });
    },
    onDelete: (id) => {
      const c = find(id);
      confirmAction('Excluir conta?', `“${c.desc}” com vencimento em ${dateBR(c.venc)} será removida.`, 'Excluir conta', () =>
        del.mutateAsync(c.id).then(() => toast('Conta excluída.'), toastError),
      );
    },
  });
  const n = data.contagem;

  return (
    <div className="flex flex-col gap-[16px]">
      <div className="grid grid-cols-3 gap-[16px]">
        <StatCard label="Total em aberto" value={brl(data.totais.aberto)} valueClassName="text-primary-ink" />
        <StatCard label="Vencido" value={brl(data.totais.vencido)} valueClassName="text-bad" />
        <StatCard label="Vence nos próximos 7 dias" value={brl(data.totais.semana)} valueClassName="text-warn" />
      </div>
      <SegmentedControl
        label="Situação"
        value={situacao}
        onChange={(v) => setQ({ situacao: v })}
        options={[
          { value: 'aberto', label: `Em aberto · ${n.aberto}` },
          { value: 'venc', label: `Vencidas · ${n.venc}` },
          { value: 'pagas', label: `Pagas · ${n.pagas}` },
          { value: 'todas', label: 'Todas' },
        ]}
      />
      <DataTable label="Contas a pagar" columns={columns} rows={data.contas.map(billRow)} getKey={(c) => c.id} rowHeight={58} empty={BILL_EMPTY} />
    </div>
  );
}
