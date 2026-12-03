import { ConfirmDialog, Modal, Toast } from '@/components';
import { closeIfOpen, closeModal, toastError, useUi, type ModalState } from '../feedback';
import { BillDialog, PayDialog } from './BillDialogs';
import { EntryDialog, EntryViewDialog } from './EntryDialogs';
import { RegistryDialog } from './RegistryDialog';
import { PasswordDialog } from './PasswordDialog';
import { ItemDialog, MoveDialog } from './StockDialogs';

function Confirm({ m }: { m: Extract<ModalState, { kind: 'confirm' }> }) {
  const run = async () => {
    try {
      await m.onConfirm();
    } catch (e) {
      toastError(e);
    }
    closeIfOpen(m);
  };
  return (
    <Modal label={m.title} onClose={closeModal}>
      <ConfirmDialog title={m.title} message={m.message} confirmLabel={m.confirmLabel} icon={m.icon} onCancel={closeModal} onConfirm={() => void run()} />
    </Modal>
  );
}

/** Modal aberto (um por vez) e o toast de confirmação no canto inferior direito. */
export function ModalHost() {
  const { modal: m, toast } = useUi();
  return (
    <>
      {m?.kind === 'lanc' && <EntryDialog key={m.lanc?.id ?? m.tipo} tipo={m.tipo} lanc={m.lanc} />}
      {m?.kind === 'lancView' && <EntryViewDialog id={m.id} />}
      {m?.kind === 'conta' && <BillDialog conta={m.conta} />}
      {m?.kind === 'pagar' && <PayDialog conta={m.conta} />}
      {m?.kind === 'mov' && <MoveDialog tipo={m.tipo} item={m.item} />}
      {m?.kind === 'item' && <ItemDialog item={m.item} />}
      {m?.kind === 'cad' && <RegistryDialog {...m} />}
      {m?.kind === 'senha' && <PasswordDialog {...m} />}
      {m?.kind === 'confirm' && <Confirm m={m} />}
      {toast && (
        <Toast key={toast.id} className="fixed right-[28px] bottom-[28px] z-30">
          {toast.message}
        </Toast>
      )}
    </>
  );
}
