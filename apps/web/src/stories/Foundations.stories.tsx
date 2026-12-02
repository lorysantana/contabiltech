import type { Meta, StoryObj } from '@storybook/react-vite';
import logo from '@/assets/brand/erm-logo.svg';
import mark from '@/assets/brand/erm-mark.svg';
import { Icon } from '@/components/ui/Icon';

const meta = {
  title: 'Fundamentos/Tokens',
  parameters: { layout: 'padded' },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const GROUPS: [string, [string, string, string][]][] = [
  [
    'Azul · marca e ação principal',
    [
      ['primary', '#0476D9', 'Botão principal, item ativo da navegação'],
      ['primary-ink', '#034C8C', 'Hover do botão, links'],
      ['focus', '#29B9F2', 'Contorno de foco dos botões'],
      ['accent', '#3DE0F2', 'Ciano sobre o fundo escuro'],
    ],
  ],
  [
    'Escuro · sidebar, login e saldo',
    [
      ['sidebar', '#1E262F', 'Fundo escuro'],
      ['sidebar-text', '#C9D2DC', 'Itens da navegação'],
      ['sidebar-muted', '#AEB9C5', 'Perfil, rótulos'],
      ['sidebar-strong', '#E3E8ED', 'Nome do escritório'],
    ],
  ],
  [
    'Texto',
    [
      ['ink', '#1C232B', 'Texto principal'],
      ['ink-2', '#2E3741', 'Rótulos, células'],
      ['muted', '#5A6571', 'Texto de apoio'],
      ['subtle', '#8C99A7', 'Chevron, rodapé'],
    ],
  ],
  [
    'Neutros',
    [
      ['canvas', '#E9EDF1', 'Fundo da página'],
      ['app', '#F1F3F6', 'Fundo do app'],
      ['border', '#DCE1E7', 'Borda de cartões'],
      ['border-input', '#C9D1DA', 'Borda de campos'],
      ['divider', '#E8ECF0', 'Divisória de cabeçalho'],
      ['row', '#EEF1F4', 'Divisória de linhas'],
      ['table-head', '#F7F9FB', 'Cabeçalho de tabela'],
      ['hover', '#F4F6F9', 'Hover de linha'],
      ['track', '#E3E8ED', 'Trilho do segmentado'],
      ['bar-track', '#EDF0F3', 'Trilho das barras'],
    ],
  ],
  [
    'Tons de status',
    [
      ['ok / ok-soft', '#1E6B45', 'Entrada, paga, OK · fundo #E4F3EB'],
      ['bad / bad-soft', '#A8322A', 'Vencida, sem estoque · fundo #FBE7E4'],
      ['warn / warn-soft', '#7A4A00', 'Vence em breve, em baixa · fundo #FDF0D9'],
      ['info / info-soft', '#034C8C', 'Em aberto, administrador · fundo #E6F1FC'],
      ['neu / neu-soft', '#454E59', 'Saída, consumo · fundo #EDF0F3'],
    ],
  ],
  [
    'Barras e destaques',
    [
      ['bar-ok', '#2E8B5B', 'Estoque OK'],
      ['bar-bad', '#C2412F', 'Sem estoque'],
      ['bar-warn', '#D9921F', 'Estoque em baixa'],
      ['danger', '#C2412F', 'Confirmar exclusão'],
      ['badge-bad', '#E0533F', 'Contador de contas vencidas'],
      ['badge-warn', '#F0B44C', 'Contador de itens em baixa'],
    ],
  ],
];

export const Cores: Story = {
  render: () => (
    <div className="flex flex-col gap-[28px]">
      {GROUPS.map(([title, colors]) => (
        <section key={title} className="flex flex-col gap-[10px]">
          <h3 className="m-0 font-display text-[21px] font-semibold">{title}</h3>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(190px,1fr))] gap-[12px]">
            {colors.map(([name, hex, use]) => (
              <div key={name} className="overflow-hidden rounded-[8px] border border-solid border-border bg-white">
                <div className="h-[64px]" style={{ background: hex }} />
                <div className="flex flex-col gap-[2px] p-[10px] text-[13px]">
                  <span className="font-semibold">{name}</span>
                  <span className="font-medium text-muted">{hex}</span>
                  <span className="text-muted">{use}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  ),
};

const TYPE: [string, string, string][] = [
  ['font-display text-[46px] font-semibold leading-[1.05]', 'Barlow Condensed 46 · 600', 'Gestão financeira interna'],
  ['font-display text-[36px] font-semibold leading-[1.05]', 'Barlow Condensed 36 · 600', 'R$ 48.392,15'],
  ['font-display text-[30px] font-semibold leading-none', 'Barlow Condensed 30 · 600', 'Contas a pagar'],
  ['font-display text-[26px] font-semibold', 'Barlow Condensed 26 · 600', 'R$ 12.418,40'],
  ['font-display text-[24px] font-semibold', 'Barlow Condensed 24 · 600', 'Novo lançamento'],
  ['font-display text-[21px] font-semibold', 'Barlow Condensed 21 · 600', 'Próximas contas'],
  ['text-[18px] font-semibold', 'Barlow 18 · 600', 'Aluguel da sala · novembro'],
  ['text-[16px] font-semibold', 'Barlow 16 · 600', 'Entrar'],
  ['text-[15px] font-medium', 'Barlow 15 · 500', 'Lançamentos'],
  ['text-[14px] font-semibold', 'Barlow 14 · 600', 'Honorários · Fazenda Santa Rita'],
  ['text-[14px] text-muted', 'Barlow 14 · 400', 'Segunda-feira, 30 de novembro de 2026'],
  ['text-[13px] text-muted', 'Barlow 13 · 400', '28/11 · Honorários contábeis'],
  ['text-[12px] font-semibold tracking-[.08em] text-muted uppercase', 'Barlow 12 · 600 · caixa alta', 'Fluxo de caixa'],
];

export const Tipografia: Story = {
  render: () => (
    <div className="flex flex-col gap-[14px]">
      {TYPE.map(([cls, spec, sample]) => (
        <div key={spec} className="grid grid-cols-[240px_1fr] items-baseline gap-[16px]">
          <span className="text-[13px] font-semibold text-muted">{spec}</span>
          <span className={cls}>{sample}</span>
        </div>
      ))}
      <p className="m-0 mt-[8px] text-[13px] text-muted">Os números usam algarismos tabulares (font-variant-numeric: tabular-nums) em todo o app.</p>
    </div>
  ),
};

const RADII: [number, string][] = [
  [4, 'Badge'],
  [5, 'Segmento'],
  [6, 'Botão, campo'],
  [7, 'Trilho do segmentado'],
  [8, 'Cartão, toast'],
  [10, 'Modal'],
  [16, 'Chip de filtro'],
];
// Classes escritas por extenso para o Tailwind encontrá-las no código.
const SHADOWS: [string, string][] = [
  ['segment', 'shadow-segment'],
  ['focus', 'shadow-focus'],
  ['menu', 'shadow-menu'],
  ['toast', 'shadow-toast'],
  ['modal', 'shadow-modal'],
  ['device', 'shadow-device'],
];

export const RaiosESombras: Story = {
  name: 'Raios e sombras',
  render: () => (
    <div className="flex flex-col gap-[32px]">
      <div className="flex flex-wrap gap-[20px]">
        {RADII.map(([r, use]) => (
          <div key={r} className="flex flex-col items-center gap-[6px] text-[13px] font-semibold text-muted">
            <div className="size-[72px] border-2 border-solid border-primary bg-info-soft" style={{ borderRadius: r }} />
            {r}px
            <span className="font-normal">{use}</span>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-[28px] p-[20px]">
        {SHADOWS.map(([s, cls]) => (
          <div key={s} className="flex flex-col items-center gap-[10px] text-[13px] font-semibold text-muted">
            <div className={`size-[110px] rounded-[8px] bg-white ${cls}`} />
            shadow-{s}
          </div>
        ))}
      </div>
    </div>
  ),
};

const ICONS = [
  'space_dashboard', 'swap_vert', 'receipt_long', 'inventory_2', 'monitoring', 'tune',
  'south_west', 'north_east', 'add', 'remove', 'sync_alt', 'edit', 'delete', 'close',
  'search', 'expand_more', 'chevron_right', 'unfold_more', 'logout', 'visibility', 'visibility_off',
  'table_view', 'picture_as_pdf', 'filter_alt_off', 'task_alt', 'check_circle', 'error', 'info',
];

export const Icones: Story = {
  name: 'Ícones e marca',
  render: () => (
    <div className="flex flex-col gap-[28px]">
      <div className="grid grid-cols-[repeat(auto-fill,minmax(130px,1fr))] gap-[10px]">
        {ICONS.map((i) => (
          <div key={i} className="flex flex-col items-center gap-[6px] rounded-[8px] border border-solid border-border bg-white p-[12px] text-[12px] font-semibold text-muted">
            <Icon name={i} size={28} className="text-ink" />
            {i}
          </div>
        ))}
      </div>
      <p className="m-0 text-[14px] text-muted">Material Symbols Outlined (fonte estática, peso 400).</p>
      <div className="flex items-end gap-[40px] rounded-[8px] bg-sidebar p-[32px]">
        <img src={logo} alt="ERM · Escritório Rural de Maringá" className="w-[420px]" />
        <img src={mark} alt="ERM" className="h-[52px]" />
      </div>
    </div>
  ),
};
