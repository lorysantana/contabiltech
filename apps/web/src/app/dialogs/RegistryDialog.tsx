/* Cadastros: categoria, fornecedor ou usuário (novo e edição). */
import { categoriaSchema, fornecedorSchema, usuarioSchema, type SenhaProvisoria } from '@contabiltech/shared';
import { FormDialog, Modal, RegistryForm, type RegistryDraft } from '@/components';
import { useSaveCadastro } from '@/api/hooks';
import { closeModal, openModal, toast, type CadModal } from '../feedback';
import { useDraft } from './useDraft';

const NOME = { cat: 'categoria', forn: 'fornecedor', user: 'usuário' } as const;
const KIND = { cat: 'categorias', forn: 'fornecedores', user: 'usuarios' } as const;

export function RegistryDialog(m: CadModal) {
  const save = useSaveCadastro(KIND[m.aba]);
  const r = m.registro;
  const d = useDraft<RegistryDraft>(() => ({
    nome: r?.nome ?? '',
    tipo: m.aba === 'cat' && m.registro ? m.registro.tipo : 'S',
    doc: m.aba === 'forn' && m.registro ? m.registro.doc : '',
    tel: m.aba === 'forn' && m.registro ? m.registro.tel : '',
    email: m.aba === 'user' && m.registro ? m.registro.email : '',
    perfil: m.aba === 'user' && m.registro ? m.registro.perfil : 'Colaborador',
  }));
  const f = d.value;

  const onSave = () => {
    const input =
      m.aba === 'cat'
        ? d.validate(categoriaSchema, { nome: f.nome, tipo: f.tipo })
        : m.aba === 'forn'
          ? d.validate(fornecedorSchema, { nome: f.nome, doc: f.doc, tel: f.tel })
          : d.validate(usuarioSchema, { nome: f.nome, email: f.email, perfil: f.perfil });
    if (!input) return;
    void d.submit(
      // O schema da aba já garantiu o formato da entrada.
      () => save.mutateAsync({ id: r?.id, input: input as never }),
      (salvo) => {
        // Usuário novo: a API devolve a senha provisória, que só aparece agora.
        if (m.aba === 'user' && !r) return openModal({ kind: 'senha', nova: false, ...(salvo as SenhaProvisoria) });
        closeModal();
        const ed = !!r;
        toast(
          m.aba === 'cat'
            ? ed
              ? 'Categoria atualizada.'
              : 'Categoria cadastrada.'
            : m.aba === 'forn'
              ? ed
                ? 'Fornecedor atualizado.'
                : 'Fornecedor cadastrado.'
              : 'Usuário atualizado.',
        );
      },
    );
  };

  const title = `${r ? 'Editar ' : 'Novo cadastro · '}${NOME[m.aba]}`;
  return (
    <Modal label={title} onClose={closeModal}>
      <FormDialog title={title} saveLabel="Salvar" onClose={closeModal} onSave={onSave}>
        <RegistryForm kind={m.aba} value={f} onChange={d.onChange} errors={d.errors} />
      </FormDialog>
    </Modal>
  );
}
