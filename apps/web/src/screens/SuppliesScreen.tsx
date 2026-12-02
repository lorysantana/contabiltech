import { emBaixa } from '@contabiltech/shared';
import { DataTable, FilterChip, ITEM_EMPTY, itemColumns, MOVE_COLUMNS, SegmentedControl, StatCard } from '@/components';
import { useDeleteItem, useEstoque, useMovimentacoes } from '@/api/hooks';
import { confirmAction, openModal, toast, toastError } from '@/app/feedback';
import { useSessao } from '@/app/session';
import { brl, dateBR, mesNome } from '@/lib/format';
import { useQueryParams } from '@/lib/useQueryParams';

const ABAS = [
  { value: 'estoque', label: 'Estoque' },
  { value: 'movs', label: 'Movimentações' },
];

/** Mantimentos: estoque com mínimo e situação, consumo e compra (RN06) e histórico. */
export function SuppliesScreen() {
  const { fin, mesAtual } = useSessao();
  const [q, setQ] = useQueryParams({ aba: 'estoque', grupo: 'todos' });
  const estoque = useEstoque();
  const movs = useMovimentacoes();
  const del = useDeleteItem();
  const e = estoque.data;
  if (!e) return null;

  const isEst = q.aba !== 'movs';
  const baixo = e.itens.filter(emBaixa);
  const itens = e.itens.filter((i) => q.grupo === 'todos' || (q.grupo === 'baixo' ? emBaixa(i) : i.grupo === q.grupo));
  const mes = mesNome(mesAtual);

  const columns = itemColumns({
    canDelete: fin,
    onUse: (id) => openModal({ kind: 'mov', tipo: 'S', item: id }),
    onRestock: (id) => openModal({ kind: 'mov', tipo: 'E', item: id }),
    onEdit: (id) => openModal({ kind: 'item', item: e.itens.find((i) => i.id === id) }),
    onDelete: (id) => {
      const i = e.itens.find((x) => x.id === id)!;
      confirmAction('Excluir item?', `“${i.nome}” e seu saldo de estoque serão removidos. O histórico de movimentações é mantido.`, 'Excluir item', () =>
        del.mutateAsync(i.id).then(() => toast('Item excluído.'), toastError),
      );
    },
  });

  const chips: [string, string][] = [
    ['todos', 'Todos'],
    ['Copa', 'Copa'],
    ['Limpeza', 'Limpeza'],
    ['Escritório', 'Escritório'],
    ['baixo', `Em baixa · ${baixo.length}`],
  ];

  return (
    <div className="flex flex-col gap-[16px]">
      <div className="grid grid-cols-4 gap-[16px]">
        <StatCard label="Itens cadastrados" value={e.itens.length} />
        <StatCard label="Para repor" value={baixo.length} valueClassName="text-warn" onClick={() => setQ({ aba: 'estoque', grupo: 'baixo' })} />
        <StatCard label={`Consumo em ${mes}`} value={`${e.consumoMes} unidades`} onClick={() => setQ({ aba: 'movs' })} />
        <StatCard label={`Gasto com mantimentos · ${mes.slice(0, 3)}`} value={brl(e.gastoMes)} />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-[12px]">
        <SegmentedControl label="Aba" value={isEst ? 'estoque' : 'movs'} onChange={(aba) => setQ({ aba })} options={ABAS} />
        {isEst && (
          <div className="flex gap-[6px]">
            {chips.map(([v, l]) => (
              <FilterChip key={v} active={q.grupo === v} onClick={() => setQ({ grupo: v })}>
                {l}
              </FilterChip>
            ))}
          </div>
        )}
      </div>
      {isEst ? (
        <DataTable label="Estoque" columns={columns} rows={itens} getKey={(i) => i.id} empty={ITEM_EMPTY} />
      ) : (
        <DataTable
          label="Movimentações"
          columns={MOVE_COLUMNS}
          rows={(movs.data ?? []).map((m) => ({
            id: m.id,
            data: dateBR(m.data),
            item: m.itemNome ?? 'Item removido',
            tipo: m.tipo,
            qtd: `${m.qtd} ${m.un}`.trim(),
            user: m.user,
            obs: m.obs || '—',
          }))}
          getKey={(m) => m.id}
          rowHeight={50}
        />
      )}
    </div>
  );
}
