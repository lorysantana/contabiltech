import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { fn } from 'storybook/test';
import { CAT_OPTIONS_E, CAT_OPTIONS_S, FORN_OPTIONS, GRUPO_OPTIONS, ITEM_OPTIONS } from '@/mocks/sample';
import { Modal } from '../ui/Modal';
import { Toast } from '../ui/Toast';
import {
  BillForm,
  ConfirmDialog,
  EntryDetail,
  EntryForm,
  FormDialog,
  ProvisionalPasswordDialog,
  ItemForm,
  PayBillForm,
  RegistryForm,
  StockMoveForm,
  type BillDraft,
  type EntryDraft,
  type ItemDraft,
  type PayDraft,
  type RegistryDraft,
  type RegistryKind,
  type StockMoveDraft,
} from './Forms';

const meta = {
  title: 'Blocos/Modais e formulários',
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

/** Estado do rascunho com patch, como as telas vão usar. */
function useDraft<D>(initial: D) {
  const [value, setValue] = useState(initial);
  return { value, onChange: (patch: Partial<D>) => setValue((v) => ({ ...v, ...patch })) };
}

function EntryDemo({ withErrors }: { withErrors?: boolean }) {
  const d = useDraft<EntryDraft>({
    tipo: 'S',
    desc: withErrors ? '' : 'Energia elétrica · novembro',
    valor: withErrors ? '' : '412,37',
    data: '2026-11-27',
    cat: withErrors ? '' : 'c6',
    forma: 'Boleto',
    forn: 'f2',
    obs: '',
  });
  return (
    <Modal inline label="Novo lançamento">
      <FormDialog title={withErrors ? 'Nova saída' : 'Editar lançamento'} saveLabel="Salvar lançamento" onClose={fn()} onSave={fn()}>
        <EntryForm
          {...d}
          categorias={d.value.tipo === 'E' ? CAT_OPTIONS_E : CAT_OPTIONS_S}
          fornecedores={FORN_OPTIONS}
          errors={withErrors ? { desc: 'Informe a descrição.', valor: 'Informe um valor maior que zero.', cat: 'Escolha uma categoria.' } : undefined}
        />
      </FormDialog>
    </Modal>
  );
}

export const Lancamento: Story = { name: 'Lançamento', render: () => <EntryDemo /> };
export const LancamentoComErros: Story = { name: 'Lançamento com erros', render: () => <EntryDemo withErrors /> };

export const Detalhe: Story = {
  name: 'EntryDetail',
  render: () => (
    <Modal inline label="Lançamento">
      <EntryDetail
        entry={{
          tipo: 'E',
          desc: 'Honorários · Fazenda Santa Rita',
          valor: 'R$ 6.800,00',
          data: '28/11/2026',
          cat: 'Honorários contábeis',
          forma: 'Pix',
          forn: '—',
          origem: 'Lançamento manual',
          obs: 'Referente a novembro',
        }}
        onClose={fn()}
        onEdit={fn()}
        onDelete={fn()}
      />
    </Modal>
  ),
};

function BillDemo() {
  const d = useDraft<BillDraft>({ desc: 'Aluguel da sala', valor: '1.850,00', venc: '2026-12-05', cat: 'c5', forn: 'f1', recorrente: true });
  return (
    <Modal inline label="Nova conta">
      <FormDialog title="Nova conta a pagar" saveLabel="Salvar conta" onClose={fn()} onSave={fn()}>
        <BillForm {...d} categorias={CAT_OPTIONS_S} fornecedores={FORN_OPTIONS} />
      </FormDialog>
    </Modal>
  );
}

export const Conta: Story = { name: 'Conta a pagar', render: () => <BillDemo /> };

function PayDemo() {
  const d = useDraft<PayDraft>({ valor: '1.850,00', pagoEm: '2026-11-30', forma: 'Boleto' });
  return (
    <Modal inline label="Pagar conta">
      <FormDialog title="Pagar conta" saveLabel="Confirmar pagamento" onClose={fn()} onSave={fn()}>
        <PayBillForm
          {...d}
          bill={{ desc: 'Aluguel da sala · dezembro', forn: 'Imobiliária Ingá', cat: 'Aluguel', venc: '05/12/2026', valor: 'R$ 1.850,00', recorrente: true }}
        />
      </FormDialog>
    </Modal>
  );
}

export const Pagar: Story = { name: 'Pagar conta', render: () => <PayDemo /> };

function MoveDemo({ tipo }: { tipo: 'E' | 'S' }) {
  const d = useDraft<StockMoveDraft>({ tipo, item: 'i1', qtd: tipo === 'E' ? '6' : '1', data: '2026-11-30', caixa: true, valor: '107,40', forma: 'Cartão de débito', obs: '' });
  return (
    <Modal inline label="Registrar movimentação">
      <FormDialog title="Registrar movimentação" saveLabel="Registrar" onClose={fn()} onSave={fn()}>
        <StockMoveForm {...d} itens={ITEM_OPTIONS} stockHint="Em estoque: 3 pct · mínimo 4 pct" />
      </FormDialog>
    </Modal>
  );
}

export const Consumo: Story = { name: 'Movimentação · consumo', render: () => <MoveDemo tipo="S" /> };
export const Compra: Story = { name: 'Movimentação · compra', render: () => <MoveDemo tipo="E" /> };

function ItemDemo() {
  const d = useDraft<ItemDraft>({ nome: '', grupo: 'Copa', un: '', min: '1', qtd: '0' });
  return (
    <Modal inline label="Novo item">
      <FormDialog title="Novo item" saveLabel="Salvar item" onClose={fn()} onSave={fn()}>
        <ItemForm {...d} grupos={GRUPO_OPTIONS} isNew />
      </FormDialog>
    </Modal>
  );
}

export const Item: Story = { name: 'Item de mantimento', render: () => <ItemDemo /> };

const REG_TITLE: Record<RegistryKind, string> = { cat: 'Nova categoria', forn: 'Novo fornecedor', user: 'Novo usuário' };

function RegistryDemo({ kind }: { kind: RegistryKind }) {
  const d = useDraft<RegistryDraft>({ nome: '', tipo: 'S', doc: '', tel: '', email: '', perfil: 'Colaborador' });
  return (
    <Modal inline label={REG_TITLE[kind]}>
      <FormDialog title={REG_TITLE[kind]} saveLabel="Salvar" onClose={fn()} onSave={fn()}>
        <RegistryForm {...d} kind={kind} />
      </FormDialog>
    </Modal>
  );
}

export const Categoria: Story = { name: 'Cadastro · categoria', render: () => <RegistryDemo kind="cat" /> };
export const Fornecedor: Story = { name: 'Cadastro · fornecedor', render: () => <RegistryDemo kind="forn" /> };
export const Usuario: Story = { name: 'Cadastro · usuário', render: () => <RegistryDemo kind="user" /> };

export const Confirmacao: Story = {
  name: 'ConfirmDialog',
  render: () => (
    <Modal inline label="Excluir lançamento">
      <ConfirmDialog
        title="Excluir lançamento?"
        message="“Energia elétrica · novembro” será removido do fluxo de caixa. Essa ação não pode ser desfeita."
        onCancel={fn()}
        onConfirm={fn()}
      />
    </Modal>
  ),
};

export const ConfirmacaoSenha: Story = {
  name: 'ConfirmDialog · gerar nova senha',
  render: () => (
    <Modal inline label="Gerar nova senha">
      <ConfirmDialog
        icon="lock_reset"
        title="Gerar nova senha?"
        message="A senha atual de “Ana Paula Souza” deixa de valer e o acesso aberto é encerrado."
        confirmLabel="Gerar nova senha"
        onCancel={fn()}
        onConfirm={fn()}
      />
    </Modal>
  ),
};

const SENHA = { title: 'Usuário cadastrado', nome: 'Ana Paula Souza', email: 'ana@escritoriorural.com.br', senha: 'kT7m-Xw4p-Rb9e', onCopy: fn(), onClose: fn() };

export const SenhaProvisoria: Story = {
  name: 'ProvisionalPasswordDialog',
  render: () => (
    <Modal inline label={SENHA.title}>
      <ProvisionalPasswordDialog {...SENHA} />
    </Modal>
  ),
};

export const SenhaCopiada: Story = {
  name: 'ProvisionalPasswordDialog · copiada',
  render: () => (
    <Modal inline label={SENHA.title}>
      <ProvisionalPasswordDialog {...SENHA} copied />
    </Modal>
  ),
};

function OverlayDemo() {
  const [open, setOpen] = useState(true);
  return (
    <div className="relative h-[900px] w-[1440px] bg-app">
      {!open && (
        <button type="button" className="m-[32px] text-[14px] font-semibold text-primary-ink" onClick={() => setOpen(true)}>
          Abrir confirmação
        </button>
      )}
      {open && (
        <Modal label="Excluir conta" onClose={() => setOpen(false)}>
          <ConfirmDialog
            title="Excluir conta?"
            message="“Internet fibra 500 MB” sairá das contas a pagar."
            onCancel={() => setOpen(false)}
            onConfirm={() => setOpen(false)}
          />
        </Modal>
      )}
      <Toast className="absolute right-[28px] bottom-[28px] z-30">Cadastro excluído.</Toast>
    </div>
  );
}

export const ComFundo: Story = { name: 'Modal com fundo e toast', parameters: { layout: 'fullscreen' }, render: () => <OverlayDemo /> };
