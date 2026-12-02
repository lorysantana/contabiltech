import type { Meta, StoryObj } from '@storybook/react-vite';
import { brl } from '@/lib/format';
import { Select } from '../ui/Select';
import { StatCard } from '../ui/StatCard';
import { CategoryBreakdown, ConsumptionList } from './Report';

const meta = {
  title: 'Blocos/Relatórios',
  parameters: { layout: 'padded' },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const SAIDAS = [
  { nome: 'Folha de pagamento', valor: 1484000 },
  { nome: 'Impostos e taxas', valor: 297480 },
  { nome: 'Aluguel', valor: 185000 },
  { nome: 'Energia elétrica', valor: 41237 },
  { nome: 'Software e sistemas', valor: 38990 },
  { nome: 'Mantimentos', valor: 18640 },
];
const ENTRADAS = [
  { nome: 'Honorários contábeis', valor: 3545000 },
  { nome: 'Serviços avulsos', valor: 95000 },
];
const CONSUMO = [
  { nome: 'Café torrado e moído 500 g', qtd: '5 pct' },
  { nome: 'Papel A4 (resma 500 fl)', qtd: '3 resma' },
  { nome: 'Água mineral galão 20 L', qtd: '2 gal' },
  { nome: 'Toner da impressora', qtd: '1 un' },
];

export const SaidasPorCategoria: Story = {
  name: 'CategoryBreakdown (saídas)',
  render: () => <CategoryBreakdown className="w-[554px]" title="Saídas por categoria" items={SAIDAS} />,
};

export const EntradasPorCategoria: Story = {
  name: 'CategoryBreakdown (entradas)',
  render: () => <CategoryBreakdown className="w-[554px]" title="Entradas por categoria" items={ENTRADAS} tone="info" />,
};

export const Consumo: Story = {
  name: 'ConsumptionList',
  render: () => (
    <div className="flex w-[554px] flex-col gap-[20px]">
      <ConsumptionList items={CONSUMO} />
      <ConsumptionList items={[]} />
    </div>
  ),
};

/** As peças montadas como na tela de Relatórios. */
export const RelatorioMontado: Story = {
  name: 'Relatório montado',
  render: () => (
    <div className="flex w-[1100px] flex-col gap-[16px]">
      <div className="flex items-center gap-[12px]">
        <span className="text-[14px] font-semibold text-ink-2">Período</span>
        <Select size="sm" aria-label="Período" className="min-w-[200px]" options={[{ value: '2026-11', label: 'Novembro de 2026' }]} />
      </div>
      <div className="grid grid-cols-4 gap-[16px]">
        <StatCard label="Entradas" value={brl(3640000)} valueClassName="text-ok" foot="9 lançamentos" />
        <StatCard label="Saídas" value={brl(2398160)} foot="21 lançamentos" />
        <StatCard label="Resultado" value="+ R$ 12.418,40" valueClassName="text-ok" foot="Novembro de 2026" />
        <StatCard variant="dark" label="Saldo ao fim do período" value={brl(4839215)} foot="Caixa interno" />
      </div>
      <div className="grid grid-cols-2 items-start gap-[20px]">
        <CategoryBreakdown title="Saídas por categoria" items={SAIDAS} />
        <div className="flex flex-col gap-[20px]">
          <CategoryBreakdown title="Entradas por categoria" items={ENTRADAS} tone="info" />
          <ConsumptionList items={CONSUMO} />
        </div>
      </div>
    </div>
  ),
};
