/* Mantimentos: movimentação (consumo ou compra, RN06) e cadastro de item. */
import { GRUPOS_ITEM, itemSchema, movimentacaoSchema, type ItemMantimento, type Tipo } from '@contabiltech/shared';
import { FormDialog, ItemForm, Modal, StockMoveForm, type ItemDraft, type StockMoveDraft } from '@/components';
import { useEstoque, useMovimentar, useSaveItem } from '@/api/hooks';
import { brl, digits, maskMoney, unmaskMoney } from '@/lib/format';
import { closeModal, toast } from '../feedback';
import { useSessao } from '../session';
import { useDraft } from './useDraft';

export function MoveDialog({ tipo, item }: { tipo: Tipo; item?: string }) {
  const estoque = useEstoque();
  if (!estoque.data) return null;
  return <MoveFormDialog tipo={tipo} item={item} itens={estoque.data.itens} />;
}

function MoveFormDialog({ tipo, item, itens }: { tipo: Tipo; item?: string; itens: ItemMantimento[] }) {
  const { hoje } = useSessao();
  const move = useMovimentar();
  const d = useDraft<StockMoveDraft>(
    () => ({ tipo, item: item ?? itens[0]?.id ?? '', qtd: '1', data: hoje, caixa: true, valor: '', forma: 'Cartão de débito', obs: '' }),
    { valor: maskMoney, qtd: digits },
  );
  const f = d.value;
  const it = itens.find((i) => i.id === f.item);

  const onSave = () => {
    const qtd = Number.parseInt(f.qtd, 10) || 0;
    // RN06: o consumo não pode passar do estoque (a API confere de novo).
    const extra = f.tipo === 'S' && it && qtd > it.qtd ? { qtd: `Estoque atual: ${it.qtd} ${it.un}.` } : {};
    const input = d.validate(movimentacaoSchema, { ...f, qtd, valor: unmaskMoney(f.valor) }, extra);
    if (!input) return;
    void d.submit(
      () => move.mutateAsync(input),
      ({ item: novo, lancamento }) => {
        closeModal();
        toast(`${novo.nome}: ${input.tipo === 'E' ? '+' : '−'}${input.qtd} ${novo.un}${lancamento ? ` · saída de ${brl(lancamento.valor)} lançada no caixa.` : '.'}`);
      },
    );
  };

  return (
    <Modal label="Registrar movimentação" onClose={closeModal}>
      <FormDialog title="Registrar movimentação" saveLabel="Registrar" onClose={closeModal} onSave={onSave}>
        <StockMoveForm
          value={f}
          onChange={d.onChange}
          errors={d.errors}
          itens={itens.map((i) => ({ value: i.id, label: `${i.nome} · ${i.qtd} ${i.un}` }))}
          stockHint={`Em estoque: ${it?.qtd ?? 0} ${it?.un ?? ''}`}
        />
      </FormDialog>
    </Modal>
  );
}

const GRUPOS = GRUPOS_ITEM.map((g) => ({ value: g, label: g }));

export function ItemDialog({ item }: { item?: ItemMantimento }) {
  const save = useSaveItem();
  const d = useDraft<ItemDraft>(
    () => (item ? { nome: item.nome, grupo: item.grupo, un: item.un, min: String(item.min), qtd: String(item.qtd) } : { nome: '', grupo: 'Copa', un: 'un', min: '1', qtd: '0' }),
    { min: digits, qtd: digits },
  );
  const f = d.value;

  const onSave = () => {
    const input = d.validate(itemSchema, {
      nome: f.nome,
      grupo: f.grupo,
      un: f.un,
      min: f.min === '' ? Number.NaN : Number.parseInt(f.min, 10),
      qtd: item ? undefined : Number.parseInt(f.qtd, 10) || 0,
    });
    if (!input) return;
    void d.submit(
      () => save.mutateAsync({ id: item?.id, input }),
      (i) => {
        closeModal();
        toast(item ? 'Item atualizado.' : `Item “${i.nome}” cadastrado.`);
      },
    );
  };

  const title = item ? 'Editar item' : 'Novo item de mantimento';
  return (
    <Modal label={title} onClose={closeModal}>
      <FormDialog title={title} saveLabel="Salvar item" onClose={closeModal} onSave={onSave}>
        <ItemForm value={f} onChange={d.onChange} errors={d.errors} grupos={GRUPOS} isNew={!item} />
      </FormDialog>
    </Modal>
  );
}
