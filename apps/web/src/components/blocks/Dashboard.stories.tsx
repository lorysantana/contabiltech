import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { brl } from '@/lib/format';
import { BILLS, ENTRIES, ITENS, MONTHS } from '@/mocks/sample';
import { StatCard } from '../ui/StatCard';
import { CashFlowChart, RecentEntries, RestockList, UpcomingBills } from './Dashboard';

const meta = {
  title: 'Blocos/Painel',
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const bills = BILLS.filter((b) => b.status.tone !== 'ok').slice(0, 5);
const recent = ENTRIES.slice(0, 6).map((l) => ({ ...l, data: l.data.slice(0, 5) }));
const low = ITENS.filter((i) => i.qtd <= i.min);

export const Indicadores: Story = {
  name: 'Indicadores do painel',
  render: () => (
    <div className="grid w-[1100px] grid-cols-4 gap-[16px]">
      <StatCard size="lg" variant="dark" footClassName="font-semibold" label="Saldo em caixa" value={brl(4839215)} foot="Resultado de novembro + R$ 12.418,40" onClick={fn()} />
      <StatCard size="lg" label="Entradas do mês" value={brl(3640000)} valueClassName="text-ok" foot="9 lançamentos" onClick={fn()} />
      <StatCard size="lg" label="Saídas do mês" value={brl(2398160)} foot="21 lançamentos" onClick={fn()} />
      <StatCard size="lg" label="A pagar · 30 dias" value={brl(578460)} valueClassName="text-primary-ink" foot="5 contas" onClick={fn()} />
    </div>
  ),
};

export const Grafico: Story = {
  name: 'CashFlowChart',
  render: () => <CashFlowChart className="w-[796px]" months={MONTHS} onSelect={fn()} />,
};

export const ProximasContas: Story = {
  name: 'UpcomingBills',
  render: () => <UpcomingBills className="w-[496px]" bills={bills} onPay={fn()} onSeeAll={fn()} />,
};

export const ProximasContasColaborador: Story = {
  name: 'UpcomingBills (sem Pagar)',
  render: () => <UpcomingBills className="w-[496px]" bills={bills} canPay={false} />,
};

export const UltimosLancamentos: Story = {
  name: 'RecentEntries',
  render: () => <RecentEntries className="w-[796px]" entries={recent} onOpen={fn()} onSeeAll={fn()} />,
};

export const ParaRepor: Story = {
  name: 'RestockList',
  render: () => <RestockList className="w-[496px]" items={low} onRestock={fn()} onSeeStock={fn()} />,
};

export const ParaReporVazio: Story = {
  name: 'RestockList vazia',
  render: () => <RestockList className="w-[496px]" items={[]} />,
};

/** As peças montadas como no conteúdo do Painel (1440 − 276 de sidebar − 64 de padding). */
export const PainelCompleto: Story = {
  name: 'Painel montado',
  parameters: { layout: 'padded' },
  render: () => (
    <div className="flex w-[1100px] flex-col gap-[20px]">
      <div className="grid grid-cols-4 gap-[16px]">
        <StatCard size="lg" variant="dark" footClassName="font-semibold" label="Saldo em caixa" value={brl(4839215)} foot="Resultado de novembro + R$ 12.418,40" onClick={fn()} />
        <StatCard size="lg" label="Entradas do mês" value={brl(3640000)} valueClassName="text-ok" foot="9 lançamentos" onClick={fn()} />
        <StatCard size="lg" label="Saídas do mês" value={brl(2398160)} foot="21 lançamentos" onClick={fn()} />
        <StatCard size="lg" label="A pagar · 30 dias" value={brl(578460)} valueClassName="text-primary-ink" foot="5 contas" onClick={fn()} />
      </div>
      <div className="grid grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] gap-[20px]">
        <CashFlowChart months={MONTHS} />
        <UpcomingBills bills={bills} />
      </div>
      <div className="grid grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] items-start gap-[20px]">
        <RecentEntries entries={recent} />
        <RestockList items={low} />
      </div>
    </div>
  ),
};
