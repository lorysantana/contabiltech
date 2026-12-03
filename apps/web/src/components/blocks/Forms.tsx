import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { ENTRY_KIND } from '@/lib/tones';
import type { EntryKind, Option, Perfil } from '@/lib/types';
import { Alert } from '../ui/Alert';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Field } from '../ui/Field';
import { Icon } from '../ui/Icon';
import { ModalBody, ModalFooter, ModalHeader } from '../ui/Modal';
import { SegmentedControl } from '../ui/SegmentedControl';
import { Select } from '../ui/Select';
import { Switch } from '../ui/Switch';
import { MoneyInput, Textarea, TextInput } from '../ui/TextInput';
import { FORMAS } from './constants';

/** Props comuns dos formulários controlados: o rascunho, um patch por mudança e os erros por campo. */
export interface FormProps<D> {
  value: D;
  onChange: (patch: Partial<D>) => void;
  errors?: Partial<Record<keyof D, string>>;
}

const TIPO_OPTS: Option<EntryKind>[] = [
  { value: 'E', label: 'Entrada' },
  { value: 'S', label: 'Saída' },
];

export interface FormDialogProps {
  title: string;
  saveLabel: string;
  onClose?: () => void;
  onSave?: () => void;
  children: ReactNode;
}

/** Cabeçalho, corpo do formulário e rodapé Cancelar / salvar, para colocar dentro do Modal. */
export function FormDialog({ title, saveLabel, onClose, onSave, children }: FormDialogProps) {
  return (
    <>
      <ModalHeader title={title} onClose={onClose} />
      <ModalBody>{children}</ModalBody>
      <ModalFooter>
        <Button size="h40" variant="outline" onClick={onClose}>
          Cancelar
        </Button>
        <Button size="h40" className="px-[18px]" onClick={onSave}>
          {saveLabel}
        </Button>
      </ModalFooter>
    </>
  );
}

// Lançamento ----------------------------------------------------------------------------

export interface EntryDraft {
  tipo: EntryKind;
  desc: string;
  valor: string;
  data: string;
  cat: string;
  forma: string;
  forn: string;
  obs: string;
}

export interface EntryFormProps extends FormProps<EntryDraft> {
  categorias: Option[];
  fornecedores: Option[];
}

/** Novo lançamento ou edição: tipo, descrição, valor, data, categoria, forma, fornecedor e observação. */
export function EntryForm({ value: f, onChange, errors = {}, categorias, fornecedores }: EntryFormProps) {
  return (
    <>
      <SegmentedControl label="Tipo do lançamento" size="wide" options={TIPO_OPTS} value={f.tipo} onChange={(tipo) => onChange({ tipo, cat: '' })} />
      <Field label="Descrição" error={errors.desc}>
        <TextInput value={f.desc} invalid={!!errors.desc} onChange={(e) => onChange({ desc: e.target.value })} placeholder="Ex.: Honorários · Fazenda Santa Rita" />
      </Field>
      <div className="grid grid-cols-2 gap-[16px]">
        <Field label="Valor" error={errors.valor}>
          <MoneyInput value={f.valor} invalid={!!errors.valor} onChange={(e) => onChange({ valor: e.target.value })} />
        </Field>
        <Field label="Data" error={errors.data}>
          <TextInput type="date" value={f.data} invalid={!!errors.data} onChange={(e) => onChange({ data: e.target.value })} />
        </Field>
        <Field label="Categoria" error={errors.cat}>
          <Select options={categorias} value={f.cat} invalid={!!errors.cat} onChange={(e) => onChange({ cat: e.target.value })} />
        </Field>
        <Field label="Forma de pagamento">
          <Select options={FORMAS} value={f.forma} onChange={(e) => onChange({ forma: e.target.value })} />
        </Field>
      </div>
      <Field label="Fornecedor" optional>
        <Select options={fornecedores} value={f.forn} onChange={(e) => onChange({ forn: e.target.value })} />
      </Field>
      <Field label="Observação">
        <Textarea value={f.obs} onChange={(e) => onChange({ obs: e.target.value })} placeholder="Nº do documento, referência…" />
      </Field>
    </>
  );
}

// Conta a pagar -------------------------------------------------------------------------

export interface BillDraft {
  desc: string;
  valor: string;
  venc: string;
  cat: string;
  forn: string;
  recorrente: boolean;
}

export interface BillFormProps extends FormProps<BillDraft> {
  categorias: Option[];
  fornecedores: Option[];
}

/** Nova conta a pagar, com a opção de repetir todo mês. */
export function BillForm({ value: f, onChange, errors = {}, categorias, fornecedores }: BillFormProps) {
  return (
    <>
      <Field label="Descrição" error={errors.desc}>
        <TextInput value={f.desc} invalid={!!errors.desc} onChange={(e) => onChange({ desc: e.target.value })} placeholder="Ex.: Aluguel da sala" />
      </Field>
      <div className="grid grid-cols-2 gap-[16px]">
        <Field label="Valor" error={errors.valor}>
          <MoneyInput value={f.valor} invalid={!!errors.valor} onChange={(e) => onChange({ valor: e.target.value })} />
        </Field>
        <Field label="Vencimento" error={errors.venc}>
          <TextInput type="date" value={f.venc} invalid={!!errors.venc} onChange={(e) => onChange({ venc: e.target.value })} />
        </Field>
        <Field label="Categoria">
          <Select options={categorias} value={f.cat} onChange={(e) => onChange({ cat: e.target.value })} />
        </Field>
        <Field label="Fornecedor">
          <Select options={fornecedores} value={f.forn} onChange={(e) => onChange({ forn: e.target.value })} />
        </Field>
      </div>
      <Switch
        checked={f.recorrente}
        onChange={(recorrente) => onChange({ recorrente })}
        label="Repetir todo mês"
        description="Ao pagar, a conta do mês seguinte é criada automaticamente."
      />
    </>
  );
}

// Pagar conta ---------------------------------------------------------------------------

export interface PayDraft {
  valor: string;
  pagoEm: string;
  forma: string;
}

export interface BillSummary {
  desc: string;
  forn: string;
  cat: string;
  /** Datas e valores já formatados. */
  venc: string;
  valor: string;
  recorrente?: boolean;
}

export interface PayBillFormProps extends FormProps<PayDraft> {
  bill: BillSummary;
}

/** Baixa de uma conta: resumo, valor pago, data, forma e o aviso de que vira uma saída no caixa. */
export function PayBillForm({ value: f, onChange, errors = {}, bill }: PayBillFormProps) {
  const rows: [string, string][] = [
    ['Conta', bill.desc],
    ['Fornecedor', bill.forn],
    ['Categoria', bill.cat],
    ['Vencimento', bill.venc],
    ['Valor previsto', bill.valor],
  ];
  return (
    <>
      <dl className="m-0 grid grid-cols-[130px_minmax(0,1fr)] gap-y-[8px] rounded-[8px] border border-solid border-border bg-table-head px-[16px] py-[14px] text-[14px]">
        {rows.map(([k, v], i) => (
          <div key={k} className="contents">
            <dt className="text-muted">{k}</dt>
            <dd className={cn('m-0', (i === 0 || i === 4) && 'font-semibold')}>{v}</dd>
          </div>
        ))}
      </dl>
      <div className="grid grid-cols-2 gap-[16px]">
        <Field label="Valor pago" error={errors.valor}>
          <MoneyInput value={f.valor} invalid={!!errors.valor} onChange={(e) => onChange({ valor: e.target.value })} />
        </Field>
        <Field label="Data do pagamento" error={errors.pagoEm}>
          <TextInput type="date" value={f.pagoEm} invalid={!!errors.pagoEm} onChange={(e) => onChange({ pagoEm: e.target.value })} />
        </Field>
      </div>
      <Field label="Forma de pagamento">
        <Select options={FORMAS} value={f.forma} onChange={(e) => onChange({ forma: e.target.value })} />
      </Field>
      <Alert size="sm">
        Uma saída será lançada no fluxo de caixa.{bill.recorrente ? ' A conta do mês seguinte será criada automaticamente.' : ''}
      </Alert>
    </>
  );
}

// Movimentação de estoque ---------------------------------------------------------------

export interface StockMoveDraft {
  /** S = consumo, E = compra. */
  tipo: EntryKind;
  item: string;
  qtd: string;
  data: string;
  /** Na compra: lança a saída no caixa. */
  caixa: boolean;
  valor: string;
  forma: string;
  obs: string;
}

export interface StockMoveFormProps extends FormProps<StockMoveDraft> {
  itens: Option[];
  /** Estoque atual do item escolhido ("Em estoque: 3 pct · mínimo 4"). */
  stockHint?: string;
}

const MOV_OPTS: Option<EntryKind>[] = [
  { value: 'S', label: 'Consumo (saída)' },
  { value: 'E', label: 'Compra (entrada)' },
];

/** Registrar consumo ou compra de mantimento; a compra pode virar saída no caixa. */
export function StockMoveForm({ value: f, onChange, errors = {}, itens, stockHint }: StockMoveFormProps) {
  return (
    <>
      <SegmentedControl label="Tipo da movimentação" options={MOV_OPTS} value={f.tipo} onChange={(tipo) => onChange({ tipo })} />
      <Field label="Item" hint={stockHint}>
        <Select options={itens} value={f.item} onChange={(e) => onChange({ item: e.target.value })} />
      </Field>
      <div className="grid grid-cols-2 gap-[16px]">
        <Field label="Quantidade" error={errors.qtd}>
          <TextInput inputMode="numeric" value={f.qtd} invalid={!!errors.qtd} onChange={(e) => onChange({ qtd: e.target.value })} />
        </Field>
        <Field label="Data" error={errors.data}>
          <TextInput type="date" value={f.data} invalid={!!errors.data} onChange={(e) => onChange({ data: e.target.value })} />
        </Field>
      </div>
      {f.tipo === 'E' && (
        <div className="flex flex-col gap-[14px] rounded-[8px] border border-solid border-border bg-table-head p-[14px]">
          <Switch
            variant="plain"
            checked={f.caixa}
            onChange={(caixa) => onChange({ caixa })}
            label="Lançar a compra no caixa"
            description="Cria uma saída na categoria Mantimentos."
          />
          <div className="grid grid-cols-2 gap-[16px]">
            <Field label="Valor da compra" error={errors.valor}>
              <MoneyInput value={f.valor} invalid={!!errors.valor} onChange={(e) => onChange({ valor: e.target.value })} />
            </Field>
            <Field label="Forma de pagamento">
              <Select options={FORMAS} value={f.forma} onChange={(e) => onChange({ forma: e.target.value })} />
            </Field>
          </div>
        </div>
      )}
      <Field label="Observação">
        <TextInput value={f.obs} onChange={(e) => onChange({ obs: e.target.value })} placeholder="Opcional" />
      </Field>
    </>
  );
}

// Item de estoque -----------------------------------------------------------------------

export interface ItemDraft {
  nome: string;
  grupo: string;
  un: string;
  min: string;
  qtd: string;
}

export interface ItemFormProps extends FormProps<ItemDraft> {
  grupos: Option[];
  /** Item novo mostra a quantidade inicial. */
  isNew?: boolean;
}

/** Cadastro de item de mantimento: nome, grupo, unidade, mínimo e quantidade inicial. */
export function ItemForm({ value: f, onChange, errors = {}, grupos, isNew }: ItemFormProps) {
  return (
    <>
      <Field label="Nome do item" error={errors.nome}>
        <TextInput value={f.nome} invalid={!!errors.nome} onChange={(e) => onChange({ nome: e.target.value })} placeholder="Ex.: Café torrado e moído 500 g" />
      </Field>
      <div className="grid grid-cols-2 gap-[16px]">
        <Field label="Grupo">
          <Select options={grupos} value={f.grupo} onChange={(e) => onChange({ grupo: e.target.value })} />
        </Field>
        <Field label="Unidade" error={errors.un}>
          <TextInput value={f.un} invalid={!!errors.un} onChange={(e) => onChange({ un: e.target.value })} placeholder="un, pct, cx…" />
        </Field>
        <Field label="Estoque mínimo" error={errors.min}>
          <TextInput inputMode="numeric" value={f.min} invalid={!!errors.min} onChange={(e) => onChange({ min: e.target.value })} />
        </Field>
        {isNew && (
          <Field label="Quantidade inicial">
            <TextInput inputMode="numeric" value={f.qtd} onChange={(e) => onChange({ qtd: e.target.value })} />
          </Field>
        )}
      </div>
    </>
  );
}

// Cadastros -----------------------------------------------------------------------------

export type RegistryKind = 'cat' | 'forn' | 'user';

export interface RegistryDraft {
  nome: string;
  /** Categoria: entrada ou saída. */
  tipo: EntryKind;
  /** Fornecedor. */
  doc: string;
  tel: string;
  /** Usuário. */
  email: string;
  perfil: Perfil;
}

export interface RegistryFormProps extends FormProps<RegistryDraft> {
  kind: RegistryKind;
}

const PERFIS: Option<Perfil>[] = (['Administrador', 'Financeiro', 'Colaborador'] as const).map((p) => ({ value: p, label: p }));

/** Categoria, fornecedor ou usuário: o nome é comum e o resto depende do tipo de cadastro. */
export function RegistryForm({ value: f, onChange, errors = {}, kind }: RegistryFormProps) {
  return (
    <>
      <Field label="Nome" error={errors.nome}>
        <TextInput value={f.nome} invalid={!!errors.nome} onChange={(e) => onChange({ nome: e.target.value })} />
      </Field>
      {kind === 'cat' && (
        <Field label="Tipo" asGroup>
          <SegmentedControl label="Tipo da categoria" size="wide" options={TIPO_OPTS} value={f.tipo} onChange={(tipo) => onChange({ tipo })} />
        </Field>
      )}
      {kind === 'forn' && (
        <div className="grid grid-cols-2 gap-[16px]">
          <Field label="CNPJ / CPF">
            <TextInput value={f.doc} onChange={(e) => onChange({ doc: e.target.value })} placeholder="00.000.000/0000-00" />
          </Field>
          <Field label="Telefone">
            <TextInput value={f.tel} onChange={(e) => onChange({ tel: e.target.value })} placeholder="(44) 0000-0000" />
          </Field>
        </div>
      )}
      {kind === 'user' && (
        <>
          <Field label="E-mail" error={errors.email}>
            <TextInput type="email" value={f.email} invalid={!!errors.email} onChange={(e) => onChange({ email: e.target.value })} placeholder="nome@escritoriorural.com.br" />
          </Field>
          <Field
            label="Perfil de acesso"
            hint="Administrador: tudo, incluindo usuários · Financeiro: tudo exceto usuários · Colaborador: painel, lançamentos e mantimentos."
          >
            <Select options={PERFIS} value={f.perfil} onChange={(e) => onChange({ perfil: e.target.value as Perfil })} />
          </Field>
        </>
      )}
    </>
  );
}

// Detalhe e confirmação -----------------------------------------------------------------

export interface EntryDetailData {
  tipo: EntryKind;
  desc: string;
  /** Valor e data já formatados ("R$ 6.800,00", "28/11/2026"). */
  valor: string;
  data: string;
  cat: string;
  forma: string;
  forn: string;
  origem: string;
  obs: string;
}

export interface EntryDetailProps {
  entry: EntryDetailData;
  /** Excluir aparece para Administrador e Financeiro. */
  canDelete?: boolean;
  onDelete?: () => void;
  onEdit?: () => void;
  onClose?: () => void;
}

/** Detalhe de um lançamento: tipo, descrição, valor grande e ficha com os demais campos. */
export function EntryDetail({ entry: e, canDelete = true, onDelete, onEdit, onClose }: EntryDetailProps) {
  const k = ENTRY_KIND[e.tipo];
  const rows: [string, string][] = [
    ['Data', e.data],
    ['Categoria', e.cat],
    ['Forma de pagamento', e.forma],
    ['Fornecedor', e.forn],
    ['Origem', e.origem],
    ['Observação', e.obs],
  ];
  return (
    <>
      <ModalHeader title="Lançamento" onClose={onClose} />
      <ModalBody className="gap-[18px]">
        <div className="flex flex-col gap-[6px]">
          <Badge tone={k.tone} className="self-start">
            {k.label}
          </Badge>
          <span className="text-[18px] font-semibold">{e.desc}</span>
          <span className={cn('font-display text-[36px] font-semibold', k.amount)}>
            {e.tipo === 'E' ? '+ ' : '− '}
            {e.valor}
          </span>
        </div>
        <dl className="m-0 grid grid-cols-[160px_minmax(0,1fr)] gap-y-[12px] border-t border-solid border-divider pt-[16px] text-[14px]">
          {rows.map(([label, v]) => (
            <div key={label} className="contents">
              <dt className="text-muted">{label}</dt>
              <dd className="m-0 font-medium">{v}</dd>
            </div>
          ))}
        </dl>
      </ModalBody>
      <ModalFooter className="justify-between">
        {canDelete && (
          <Button size="h40" variant="ghost-danger" icon="delete" className="px-[14px]" onClick={onDelete}>
            Excluir
          </Button>
        )}
        <div className="ml-auto flex gap-[10px]">
          <Button size="h40" variant="outline" onClick={onClose}>
            Fechar
          </Button>
          <Button size="h40" onClick={onEdit}>
            Editar
          </Button>
        </div>
      </ModalFooter>
    </>
  );
}

export interface ConfirmDialogProps {
  title: string;
  message: ReactNode;
  confirmLabel?: string;
  /** Com outro ícone, o aviso fica azul: não é uma exclusão. */
  icon?: string;
  onCancel?: () => void;
  onConfirm?: () => void;
}

/** Confirmação: ícone, título, mensagem e Cancelar / Excluir (vermelha) ou outra ação (azul). */
export function ConfirmDialog({ title, message, confirmLabel = 'Excluir', icon, onCancel, onConfirm }: ConfirmDialogProps) {
  return (
    <>
      <div className="flex gap-[16px] px-[24px] pt-[24px] pb-[8px]">
        <span className={cn('flex size-[44px] shrink-0 items-center justify-center rounded-full', icon ? 'bg-info-soft text-info' : 'bg-bad-soft text-bad')}>
          <Icon name={icon ?? 'delete'} size={24} />
        </span>
        <div className="flex flex-col gap-[6px]">
          <span className="font-display text-[24px] font-semibold">{title}</span>
          <span className="text-[15px] leading-[1.5] text-pretty text-ink-2">{message}</span>
        </div>
      </div>
      <div className="flex justify-end gap-[10px] px-[24px] py-[20px]">
        <Button size="h40" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button size="h40" variant={icon ? 'primary' : 'danger'} onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </>
  );
}

export interface ProvisionalPasswordDialogProps {
  title: string;
  nome: string;
  email: string;
  senha: string;
  /** Já copiada: o botão confirma. */
  copied?: boolean;
  onCopy?: () => void;
  onClose?: () => void;
}

/** Senha provisória para o administrador repassar pessoalmente: aparece uma única vez. */
export function ProvisionalPasswordDialog({ title, nome, email, senha, copied, onCopy, onClose }: ProvisionalPasswordDialogProps) {
  return (
    <>
      <ModalHeader title={title} />
      <ModalBody>
        <div className="text-[15px] leading-[1.5] text-pretty text-ink-2">
          Entregue esta senha pessoalmente para <span className="font-semibold text-ink">{nome}</span>, que entra com o e-mail{' '}
          <span className="font-semibold [overflow-wrap:anywhere] text-ink">{email}</span> e cria a própria senha no primeiro acesso.
        </div>
        <div className="flex items-center justify-between gap-[12px] rounded-[6px] border border-solid border-border bg-table-head px-[16px] py-[12px]">
          <span className="font-mono text-[20px] font-semibold select-all">{senha}</span>
          <Button size="h40" variant="outline" icon={copied ? 'check' : 'content_copy'} onClick={onCopy}>
            {copied ? 'Copiada' : 'Copiar'}
          </Button>
        </div>
        <Alert size="sm">A senha não será mostrada de novo. Se ela se perder, gere outra em Cadastros · Usuários.</Alert>
      </ModalBody>
      <ModalFooter>
        <Button size="h40" className="px-[18px]" onClick={onClose}>
          Já anotei
        </Button>
      </ModalFooter>
    </>
  );
}
