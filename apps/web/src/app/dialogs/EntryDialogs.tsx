/* Lançamento: novo, edição e detalhe (com excluir). */
import { lancamentoSchema, type CategoriaView, type FornecedorView, type LancamentoView, type Tipo } from '@contabiltech/shared';
import { EntryDetail, EntryForm, FormDialog, Modal, type EntryDraft } from '@/components';
import { useCategorias, useDeleteLancamento, useFornecedores, useLancamento, useSaveLancamento } from '@/api/hooks';
import { brl, dateBR, maskMoney, moneyField, unmaskMoney } from '@/lib/format';
import { closeModal, confirmAction, openModal, toast, toastError } from '../feedback';
import { useSessao } from '../session';
import { catOptions, fornOptions } from './options';
import { useDraft } from './useDraft';


export function EntryDialog({ tipo, lanc }: { tipo: Tipo; lanc?: LancamentoView }) {
  const cats = useCategorias();
  const forns = useFornecedores();
  if (!cats.data || !forns.data) return null;
  return <EntryFormDialog tipo={tipo} lanc={lanc} cats={cats.data} forns={forns.data} />;
}

function EntryFormDialog({ tipo, lanc, cats, forns }: { tipo: Tipo; lanc?: LancamentoView; cats: CategoriaView[]; forns: FornecedorView[] }) {
  const { hoje } = useSessao();
  const save = useSaveLancamento();
  const firstCat = (t: Tipo) => cats.find((c) => c.tipo === t)?.id ?? '';
  const d = useDraft<EntryDraft>(
    () =>
      lanc
        ? { tipo: lanc.tipo, desc: lanc.desc, valor: moneyField(lanc.valor), data: lanc.data, cat: lanc.cat, forma: lanc.forma, forn: lanc.forn, obs: lanc.obs }
        : { tipo, desc: '', valor: '', data: hoje, cat: firstCat(tipo), forma: 'Pix', forn: '', obs: '' },
    { valor: maskMoney },
  );
  const f = d.value;

  // Ao trocar o tipo, mantém a categoria se for do novo tipo; senão, a primeira dele.
  const onChange = (patch: Partial<EntryDraft>) => {
    if (patch.tipo) {
      const t = patch.tipo;
      d.onChange({ ...patch, cat: cats.some((c) => c.id === f.cat && c.tipo === t) ? f.cat : firstCat(t) });
    } else d.onChange(patch);
  };

  const onSave = () => {
    const input = d.validate(lancamentoSchema, { ...f, valor: unmaskMoney(f.valor) });
    if (!input) return;
    void d.submit(
      () => save.mutateAsync({ id: lanc?.id, input }),
      (l) => {
        closeModal();
        toast(lanc ? 'Lançamento atualizado.' : `${l.tipo === 'E' ? 'Entrada' : 'Saída'} de ${brl(l.valor)} registrada.`);
      },
    );
  };

  const title = lanc ? 'Editar lançamento' : f.tipo === 'E' ? 'Nova entrada' : 'Nova saída';
  return (
    <Modal label={title} onClose={closeModal}>
      <FormDialog title={title} saveLabel="Salvar lançamento" onClose={closeModal} onSave={onSave}>
        <EntryForm value={f} onChange={onChange} errors={d.errors} categorias={catOptions(cats, f.tipo)} fornecedores={fornOptions(forns)} />
      </FormDialog>
    </Modal>
  );
}

const ORIGEM = { conta: 'Pagamento de conta a pagar', mantimento: 'Compra de mantimentos', manual: 'Lançamento manual' } as const;

export function EntryViewDialog({ id }: { id: string }) {
  const { fin } = useSessao();
  const q = useLancamento(id);
  const del = useDeleteLancamento();
  const l = q.data;
  if (!l) return null;

  const onDelete = () =>
    confirmAction(
      'Excluir lançamento?',
      `“${l.desc}” de ${brl(l.valor)} sairá do fluxo de caixa.${l.origem === 'conta' ? ' A conta a pagar vinculada volta para “em aberto”.' : ''}`,
      'Excluir lançamento',
      () =>
        del.mutateAsync(l.id).then(
          () => toast('Lançamento excluído.'),
          (e: unknown) => toastError(e),
        ),
    );

  return (
    <Modal label="Lançamento" onClose={closeModal}>
      <EntryDetail
        entry={{
          tipo: l.tipo,
          desc: l.desc,
          valor: brl(l.valor),
          data: dateBR(l.data),
          cat: l.catNome,
          forma: l.forma,
          forn: l.fornNome || '—',
          origem: ORIGEM[l.origem],
          obs: l.obs || '—',
        }}
        canDelete={fin}
        onDelete={onDelete}
        onEdit={() => openModal({ kind: 'lanc', tipo: l.tipo, lanc: l })}
        onClose={closeModal}
      />
    </Modal>
  );
}
