import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Field } from './Field';
import { Select } from './Select';
import { Switch } from './Switch';
import { MoneyInput, PasswordInput, SearchField, Textarea, TextInput } from './TextInput';

const meta = {
  title: 'Primitivos/Formulário',
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const CATS = [
  { value: '', label: 'Selecione' },
  { value: 'c1', label: 'Honorários contábeis' },
  { value: 'c5', label: 'Aluguel' },
  { value: 'c10', label: 'Mantimentos' },
];

export const CampoDeTexto: Story = {
  name: 'TextInput e Field',
  render: () => (
    <div className="flex w-[532px] flex-col gap-[16px]">
      <Field label="Descrição">
        <TextInput placeholder="Ex.: Honorários · Fazenda Santa Rita" />
      </Field>
      <Field label="Descrição" error="Informe a descrição.">
        <TextInput invalid />
      </Field>
      <Field label="Unidade" hint="Ex.: un, pct, cx">
        <TextInput placeholder="un, pct, cx…" />
      </Field>
      <div className="grid grid-cols-2 gap-[16px]">
        <Field label="Data">
          <TextInput type="date" defaultValue="2026-11-30" />
        </Field>
        <Field label="Quantidade">
          <TextInput inputMode="numeric" defaultValue="2" />
        </Field>
      </div>
    </div>
  ),
};

export const Login: Story = {
  name: 'Campos do login',
  render: () => (
    <div className="flex w-[396px] flex-col gap-[18px]">
      <Field label="E-mail" size="md">
        <TextInput type="email" size="lg" placeholder="nome@escritoriorural.com.br" />
      </Field>
      <Field label="Senha" size="md">
        <PasswordInput placeholder="Sua senha" defaultValue="erm2026" />
      </Field>
    </div>
  ),
};

function MoneyDemo() {
  const [v, setV] = useState('1.850,00');
  return (
    <div className="grid w-[532px] grid-cols-2 gap-[16px]">
      <Field label="Valor">
        <MoneyInput value={v} onChange={(e) => setV(e.target.value)} />
      </Field>
      <Field label="Valor" error="Informe um valor maior que zero.">
        <MoneyInput invalid />
      </Field>
    </div>
  );
}

export const Dinheiro: Story = { name: 'MoneyInput', render: () => <MoneyDemo /> };

export const Selects: Story = {
  name: 'Select',
  render: () => (
    <div className="flex w-[532px] flex-col gap-[16px]">
      <div className="flex gap-[12px]">
        <Select size="sm" aria-label="Mês" options={[{ value: '2026-11', label: 'Novembro de 2026' }]} />
        <Select size="sm" aria-label="Categoria" className="min-w-[220px]" options={[{ value: '', label: 'Todas as categorias' }, ...CATS.slice(1)]} />
      </div>
      <Field label="Categoria">
        <Select options={CATS} />
      </Field>
      <Field label="Fornecedor" optional>
        <Select options={[{ value: '', label: 'Nenhum' }, { value: 'f1', label: 'Imobiliária Ingá' }]} />
      </Field>
    </div>
  ),
};

export const Observacoes: Story = {
  name: 'Textarea',
  render: () => (
    <Field label="Observação" className="w-[532px]">
      <Textarea placeholder="Nº do documento, referência…" />
    </Field>
  ),
};

export const Busca: Story = {
  name: 'SearchField',
  render: () => (
    <div className="flex w-[420px]">
      <SearchField placeholder="Buscar por descrição ou fornecedor" />
    </div>
  ),
};

function SwitchDemo() {
  const [rec, setRec] = useState(true);
  const [caixa, setCaixa] = useState(false);
  return (
    <div className="flex w-[532px] flex-col gap-[16px]">
      <Switch checked={rec} onChange={setRec} label="Repetir todo mês" description="Ao pagar, a conta do mês seguinte é criada automaticamente." />
      <Switch variant="plain" checked={caixa} onChange={setCaixa} label="Lançar a compra no caixa" description="Cria uma saída na categoria Mantimentos." />
    </div>
  );
}

export const Interruptor: Story = { name: 'Switch', render: () => <SwitchDemo /> };
