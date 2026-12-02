/* Conta a pagar: nova, edição e pagamento (RN04). */
import { addMonth, contaSchema, pagamentoSchema, type CategoriaView, type ContaView, type FornecedorView } from '@contabiltech/shared';
import { BillForm, FormDialog, Modal, PayBillForm, type BillDraft, type PayDraft } from '@/components';
import { useCategorias, useFornecedores, usePagarConta, useSaveConta } from '@/api/hooks';
import { brl, dateBR, maskMoney, moneyField, unmaskMoney } from '@/lib/format';
import { closeModal, toast } from '../feedback';
import { useSessao } from '../session';
import { catOptions, fornOptions } from './options';
import { useDraft } from './useDraft';

export function BillDialog({ conta }: { conta?: ContaView }) {
  const cats = useCategorias();
  const forns = useFornecedores();
  if (!cats.data || !forns.data) return null;
  return <BillFormDialog conta={conta} cats={cats.data} forns={forns.data} />;
}

function BillFormDialog({ conta, cats, forns }: { conta?: ContaView; cats: CategoriaView[]; forns: FornecedorView[] }) {
  const { hoje } = useSessao();
  const save = useSaveConta();
  const d = useDraft<BillDraft>(
    () =>
      conta
        ? { desc: conta.desc, valor: moneyField(conta.valor), venc: conta.venc, cat: conta.cat, forn: conta.forn, recorrente: conta.recorrente }
        : { desc: '', valor: '', venc: hoje, cat: cats.find((c) => c.tipo === 'S')?.id ?? '', forn: '', recorrente: true },
    { valor: maskMoney },
  );
  const f = d.value;

  const onSave = () => {
    const input = d.validate(contaSchema, { ...f, valor: unmaskMoney(f.valor), forma: conta?.forma || 'Boleto' });
    if (!input) return;
    void d.submit(
      () => save.mutateAsync({ id: conta?.id, input }),
      (c) => {
        closeModal();
        toast(conta ? 'Conta atualizada.' : `Conta cadastrada · vence em ${dateBR(c.venc)}.`);
      },
    );
  };

  const title = conta ? 'Editar conta a pagar' : 'Nova conta a pagar';
  return (
    <Modal label={title} onClose={closeModal}>
      <FormDialog title={title} saveLabel="Salvar conta" onClose={closeModal} onSave={onSave}>
        <BillForm value={f} onChange={d.onChange} errors={d.errors} categorias={catOptions(cats, 'S')} fornecedores={fornOptions(forns)} />
      </FormDialog>
    </Modal>
  );
}

export function PayDialog({ conta: c }: { conta: ContaView }) {
  const { hoje } = useSessao();
  const pay = usePagarConta();
  const d = useDraft<PayDraft>(() => ({ valor: moneyField(c.valor), pagoEm: hoje, forma: c.forma || 'Boleto' }), { valor: maskMoney });
  const f = d.value;

  const onSave = () => {
    const input = d.validate(pagamentoSchema, { ...f, valor: unmaskMoney(f.valor) });
    if (!input) return;
    void d.submit(
      () => pay.mutateAsync({ id: c.id, input }),
      ({ lancamento }) => {
        closeModal();
        toast(`Conta paga · saída de ${brl(lancamento.valor)} lançada no caixa.${c.recorrente ? ` Próxima gerada para ${dateBR(addMonth(c.venc))}.` : ''}`);
      },
    );
  };

  return (
    <Modal label="Registrar pagamento" onClose={closeModal}>
      <FormDialog title="Registrar pagamento" saveLabel="Confirmar pagamento" onClose={closeModal} onSave={onSave}>
        <PayBillForm
          value={f}
          onChange={d.onChange}
          errors={d.errors}
          bill={{ desc: c.desc, forn: c.fornNome || '—', cat: c.catNome, venc: dateBR(c.venc), valor: brl(c.valor), recorrente: c.recorrente }}
        />
      </FormDialog>
    </Modal>
  );
}
