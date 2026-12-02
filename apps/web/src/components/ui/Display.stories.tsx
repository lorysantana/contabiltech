import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { stockPercent, stockStatus } from '@/lib/tones';
import { Alert } from './Alert';
import { Avatar } from './Avatar';
import { Badge } from './Badge';
import { Card, CardHeader } from './Card';
import { FilterChip } from './FilterChip';
import { ProgressBar } from './ProgressBar';
import { SegmentedControl } from './SegmentedControl';
import { StatCard } from './StatCard';
import { Toast } from './Toast';

const meta = {
  title: 'Primitivos/Exibição',
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Badges: Story = {
  name: 'Badge',
  render: () => (
    <div className="flex flex-col gap-[14px]">
      <div className="flex flex-wrap gap-[8px]">
        <Badge tone="bad">Vencida</Badge>
        <Badge tone="warn">Vence em 3 dias</Badge>
        <Badge tone="info">Em aberto</Badge>
        <Badge tone="ok">Paga</Badge>
        <Badge tone="neu">Consumo</Badge>
      </div>
      <div className="flex flex-wrap gap-[8px]">
        <Badge tone="info">Administrador</Badge>
        <Badge tone="ok">Financeiro</Badge>
        <Badge tone="neu">Colaborador</Badge>
        <Badge tone="ok">Entrada</Badge>
        <Badge tone="neu">Saída</Badge>
      </div>
      <div className="flex flex-wrap items-center gap-[8px]">
        <Badge tone="warn" size={20}>
          Vence em 2 dias
        </Badge>
        <Badge size={24}>Honorários contábeis</Badge>
      </div>
    </div>
  ),
};

export const Avatares: Story = {
  name: 'Avatar',
  render: () => (
    <div className="flex items-center gap-[16px]">
      <Avatar name="Marta Oliveira" />
      <Avatar name="Carlos Henrique" variant="soft" />
      <Avatar name="Ana Paula Souza" variant="soft" />
    </div>
  ),
};

export const Indicadores: Story = {
  name: 'StatCard',
  render: () => (
    <div className="flex w-[1120px] flex-col gap-[16px]">
      <div className="grid grid-cols-4 gap-[16px]">
        <StatCard size="lg" variant="dark" footClassName="font-semibold" label="Saldo em caixa" value="R$ 48.392,15" foot="Resultado de novembro + R$ 12.418,40" onClick={() => {}} />
        <StatCard size="lg" label="Entradas do mês" value="R$ 36.400,00" valueClassName="text-ok" foot="9 lançamentos" onClick={() => {}} />
        <StatCard size="lg" label="Saídas do mês" value="R$ 23.981,60" foot="21 lançamentos" onClick={() => {}} />
        <StatCard size="lg" label="A pagar · 30 dias" value="R$ 9.870,00" valueClassName="text-primary-ink" foot="7 contas" onClick={() => {}} />
      </div>
      <div className="grid grid-cols-3 gap-[16px]">
        <StatCard label="Total em aberto" value="R$ 9.870,00" valueClassName="text-primary-ink" />
        <StatCard label="Vencido" value="R$ 389,90" valueClassName="text-bad" />
        <StatCard label="Vence nos próximos 7 dias" value="R$ 4.320,00" valueClassName="text-warn" />
      </div>
    </div>
  ),
};

export const Cartoes: Story = {
  name: 'Card',
  render: () => (
    <Card className="w-[420px]">
      <CardHeader title="Próximas contas" action={{ label: 'Ver todas' }} />
      <div className="px-[20px] py-[24px] text-[14px] text-muted">Conteúdo do cartão.</div>
    </Card>
  ),
};

export const Barras: Story = {
  name: 'ProgressBar',
  render: () => (
    <div className="flex w-[320px] flex-col gap-[14px]">
      {[
        [0, 1],
        [3, 4],
        [4, 4],
        [8, 6],
      ].map(([q, m]) => (
        <div key={`${q}-${m}`} className="flex flex-col gap-[6px] text-[13px] text-muted">
          {q} de mín. {m} · {stockStatus(q, m).label}
          <ProgressBar value={stockPercent(q, m)} tone={stockStatus(q, m).tone} />
        </div>
      ))}
      <ProgressBar value={64} tone="neu" height={8} label="Saídas" />
      <ProgressBar value={88} tone="info" height={8} label="Entradas" />
    </div>
  ),
};

function SegDemo() {
  const [tipo, setTipo] = useState<'T' | 'E' | 'S'>('T');
  const [f, setF] = useState<'E' | 'S'>('S');
  return (
    <div className="flex flex-col gap-[16px]">
      <SegmentedControl
        label="Tipo"
        value={tipo}
        onChange={setTipo}
        options={[
          { value: 'T', label: 'Todos' },
          { value: 'E', label: 'Entradas' },
          { value: 'S', label: 'Saídas' },
        ]}
      />
      <SegmentedControl
        label="Tipo do lançamento"
        size="wide"
        value={f}
        onChange={setF}
        options={[
          { value: 'E', label: 'Entrada' },
          { value: 'S', label: 'Saída' },
        ]}
      />
    </div>
  );
}

export const Segmentado: Story = { name: 'SegmentedControl', render: () => <SegDemo /> };

function ChipsDemo() {
  const [cur, setCur] = useState('todos');
  const opts = [
    ['todos', 'Todos'],
    ['Copa', 'Copa'],
    ['Limpeza', 'Limpeza'],
    ['Escritório', 'Escritório'],
    ['baixo', 'Em baixa · 3'],
  ];
  return (
    <div className="flex gap-[6px]">
      {opts.map(([v, l]) => (
        <FilterChip key={v} active={cur === v} onClick={() => setCur(v)}>
          {l}
        </FilterChip>
      ))}
    </div>
  );
}

export const Chips: Story = { name: 'FilterChip', render: () => <ChipsDemo /> };

export const Avisos: Story = {
  name: 'Alert',
  render: () => (
    <div className="flex w-[396px] flex-col gap-[14px]">
      <Alert tone="bad">E-mail ou senha incorretos.</Alert>
      <Alert>A redefinição é feita pelo administrador do sistema. Fale com a Marta Oliveira para receber uma nova senha provisória.</Alert>
      <Alert size="sm">Uma saída será lançada no fluxo de caixa. A conta de dezembro será criada.</Alert>
    </div>
  ),
};

export const Toasts: Story = {
  name: 'Toast',
  render: () => <Toast>Conta paga · saída de R$ 1.850,00 lançada no caixa.</Toast>,
};
