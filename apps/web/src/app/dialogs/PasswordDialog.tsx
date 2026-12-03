/* Senha provisória de um usuário novo ou redefinida pelo administrador: aparece uma única vez. */
import type { SenhaProvisoria } from '@contabiltech/shared';
import { useState } from 'react';
import { Modal, ProvisionalPasswordDialog } from '@/components';
import { closeModal, toast } from '../feedback';

export function PasswordDialog({ usuario, senhaProvisoria, nova }: SenhaProvisoria & { nova: boolean }) {
  const [copied, setCopied] = useState(false);
  const title = nova ? 'Nova senha provisória' : 'Usuário cadastrado';

  const copy = () =>
    navigator.clipboard.writeText(senhaProvisoria).then(
      () => setCopied(true),
      () => toast('Não foi possível copiar. Selecione a senha e copie.'),
    );

  // Sem fechar no clique fora nem no Esc: a senha não pode ser vista de novo.
  return (
    <Modal label={title}>
      <ProvisionalPasswordDialog title={title} nome={usuario.nome} email={usuario.email} senha={senhaProvisoria} copied={copied} onCopy={() => void copy()} onClose={closeModal} />
    </Modal>
  );
}
