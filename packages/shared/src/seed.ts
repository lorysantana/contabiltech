/*
 * Dados fictícios do protótipo "ERM Gestor" (setembro a novembro de 2026), copiados da função
 * seed() e das constantes do protótipo. O mock do frontend parte deles, e a API da Etapa 2 pode
 * usá-los para popular o banco de desenvolvimento. Exportado em `@contabiltech/shared/seed`, fora do
 * índice, para não entrar no build de produção do frontend.
 */
import type { Categoria, Conta, Fornecedor, ItemMantimento, Lancamento, Movimentacao, Usuario } from './domain';

/** "Hoje" fixo do protótipo. */
export const HOJE = '2026-11-30';

/** Saldo do caixa interno antes do primeiro lançamento (centavos). */
export const SALDO_INICIAL = 1850000;

/** Senha dos usuários de teste. */
export const SENHA_TESTE = 'erm@2026';

export const CATEGORIAS: Categoria[] = [
  { id: 'c1', nome: 'Honorários contábeis', tipo: 'E' },
  { id: 'c2', nome: 'Serviços avulsos', tipo: 'E' },
  { id: 'c3', nome: 'Reembolsos', tipo: 'E' },
  { id: 'c4', nome: 'Folha de pagamento', tipo: 'S' },
  { id: 'c5', nome: 'Aluguel', tipo: 'S' },
  { id: 'c6', nome: 'Energia elétrica', tipo: 'S' },
  { id: 'c7', nome: 'Internet e telefone', tipo: 'S' },
  { id: 'c8', nome: 'Software e sistemas', tipo: 'S' },
  { id: 'c9', nome: 'Impostos e taxas', tipo: 'S' },
  { id: 'c10', nome: 'Mantimentos', tipo: 'S' },
  { id: 'c11', nome: 'Material de escritório', tipo: 'S' },
  { id: 'c12', nome: 'Manutenção', tipo: 'S' },
];

/** Categoria das compras de mantimentos lançadas no caixa (RN06). */
export const CATEGORIA_MANTIMENTOS = 'c10';

export const FORNECEDORES: Fornecedor[] = [
  { id: 'f1', nome: 'Imobiliária Ingá', doc: '12.418.903/0001-40', tel: '(44) 3025-1100' },
  { id: 'f2', nome: 'Copel', doc: '76.483.817/0001-20', tel: '0800 51 00 116' },
  { id: 'f3', nome: 'Conecta Fibra', doc: '21.774.560/0001-08', tel: '(44) 3220-8800' },
  { id: 'f4', nome: 'ContaSoft Sistemas', doc: '09.331.275/0001-61', tel: '(11) 4003-2210' },
  { id: 'f5', nome: 'Mercado Bom Preço', doc: '33.102.448/0001-95', tel: '(44) 3262-4410' },
  { id: 'f6', nome: 'Papelaria Central', doc: '05.889.012/0001-37', tel: '(44) 3226-0190' },
  { id: 'f7', nome: 'Receita Federal', doc: '—', tel: '—' },
  { id: 'f8', nome: 'ClimaTec Refrigeração', doc: '28.640.115/0001-72', tel: '(44) 99812-4455' },
];

export const USUARIOS: Usuario[] = [
  { id: 'u1', nome: 'Marta Oliveira', email: 'marta@escritoriorural.com.br', perfil: 'Administrador' },
  { id: 'u2', nome: 'Carlos Henrique', email: 'carlos@escritoriorural.com.br', perfil: 'Financeiro' },
  { id: 'u3', nome: 'Ana Paula Souza', email: 'ana@escritoriorural.com.br', perfil: 'Colaborador' },
  { id: 'u4', nome: 'Rafael Tanaka', email: 'rafael@escritoriorural.com.br', perfil: 'Colaborador' },
];

export const ITENS: ItemMantimento[] = [
  { id: 'i1', nome: 'Café torrado e moído 500 g', un: 'pct', qtd: 3, min: 4, grupo: 'Copa' },
  { id: 'i2', nome: 'Açúcar refinado 1 kg', un: 'pct', qtd: 5, min: 3, grupo: 'Copa' },
  { id: 'i3', nome: 'Adoçante líquido 100 ml', un: 'fr', qtd: 2, min: 2, grupo: 'Copa' },
  { id: 'i4', nome: 'Copo descartável 180 ml (100 un)', un: 'pct', qtd: 6, min: 4, grupo: 'Copa' },
  { id: 'i5', nome: 'Água mineral galão 20 L', un: 'gal', qtd: 4, min: 3, grupo: 'Copa' },
  { id: 'i6', nome: 'Chá sortido', un: 'cx', qtd: 4, min: 2, grupo: 'Copa' },
  { id: 'i7', nome: 'Papel A4 (resma 500 fl)', un: 'resma', qtd: 12, min: 10, grupo: 'Escritório' },
  { id: 'i8', nome: 'Toner da impressora', un: 'un', qtd: 0, min: 1, grupo: 'Escritório' },
  { id: 'i9', nome: 'Papel toalha (fardo)', un: 'fardo', qtd: 8, min: 6, grupo: 'Limpeza' },
  { id: 'i10', nome: 'Detergente 500 ml', un: 'un', qtd: 3, min: 2, grupo: 'Limpeza' },
];

export const MOVIMENTACOES: Movimentacao[] = [
  { id: 'm1', item: 'i1', tipo: 'E', qtd: 6, data: '2026-11-08', user: 'Ana Paula Souza', obs: 'Compra no Mercado Bom Preço' },
  { id: 'm2', item: 'i4', tipo: 'E', qtd: 4, data: '2026-11-08', user: 'Ana Paula Souza', obs: 'Compra no Mercado Bom Preço' },
  { id: 'm3', item: 'i1', tipo: 'S', qtd: 2, data: '2026-11-12', user: 'Rafael Tanaka', obs: '' },
  { id: 'm4', item: 'i7', tipo: 'S', qtd: 3, data: '2026-11-14', user: 'Carlos Henrique', obs: 'Impressão de declarações' },
  { id: 'm5', item: 'i8', tipo: 'S', qtd: 1, data: '2026-11-18', user: 'Rafael Tanaka', obs: 'Troca do toner' },
  { id: 'm6', item: 'i5', tipo: 'S', qtd: 2, data: '2026-11-20', user: 'Ana Paula Souza', obs: '' },
  { id: 'm7', item: 'i9', tipo: 'E', qtd: 4, data: '2026-11-22', user: 'Ana Paula Souza', obs: '' },
  { id: 'm8', item: 'i1', tipo: 'S', qtd: 3, data: '2026-11-26', user: 'Ana Paula Souza', obs: '' },
  { id: 'm9', item: 'i2', tipo: 'S', qtd: 1, data: '2026-11-27', user: 'Rafael Tanaka', obs: '' },
  { id: 'm10', item: 'i1', tipo: 'S', qtd: 2, data: '2026-10-15', user: 'Ana Paula Souza', obs: '' },
  { id: 'm11', item: 'i7', tipo: 'S', qtd: 4, data: '2026-10-21', user: 'Carlos Henrique', obs: '' },
];

const MESES_SEED = ['2026-09', '2026-10', '2026-11'];

const CLIENTES: [string, number][] = [
  ['Fazenda Santa Rita', 680000],
  ['Agropecuária Vale do Ivaí', 540000],
  ['Cerealista Norte Novo', 750000],
  ['Sítio Boa Vista', 210000],
  ['Comercial Pioneiro', 390000],
  ['Granja São Jorge', 460000],
  ['Laticínios Paraná Leite', 560000],
];

const AVULSOS: Record<string, [string, number, number][]> = {
  '2026-09': [
    ['Declaração de ITR · João Batista Ferreira', 65000, 24],
    ['Declaração de ITR · Sítio Esperança', 65000, 26],
  ],
  '2026-10': [['Abertura de empresa · Mercearia Zona 7', 120000, 14]],
  '2026-11': [
    ['Regularização CAR · Fazenda Água Limpa', 90000, 12],
    ['Planejamento tributário · Granja São Jorge', 150000, 19],
  ],
};

/** Despesas fixas: descrição, categoria, fornecedor, valor (ou um por mês), dia e forma. */
const FIXAS: [string, string, string, number | number[], number, string][] = [
  ['Folha de pagamento', 'c4', '', 1860000, 5, 'Transferência'],
  ['Energia elétrica', 'c6', 'f2', [61240, 58890, 64215], 5, 'Boleto'],
  ['Aluguel da sala', 'c5', 'f1', 320000, 10, 'Boleto'],
  ['Licença do sistema contábil', 'c8', 'f4', 48900, 15, 'Cartão de crédito'],
  ['DAS · Simples Nacional', 'c9', 'f7', [208450, 214320, 221780], 20, 'Boleto'],
  ['Internet fibra 500 MB', 'c7', 'f3', 24990, 28, 'Boleto'],
];

/** Outros lançamentos: descrição, categoria, fornecedor, valor, dia, forma e tipo (S se omitido). */
const OUTROS: Record<string, [string, string, string, number, number, string, ('E' | 'S')?][]> = {
  '2026-09': [
    ['Compra de mantimentos', 'c10', 'f5', 18740, 9, 'Cartão de débito'],
    ['Resmas de papel e canetas', 'c11', 'f6', 34200, 16, 'Pix'],
    ['Compra de mantimentos', 'c10', 'f5', 9630, 23, 'Cartão de débito'],
  ],
  '2026-10': [
    ['Compra de mantimentos', 'c10', 'f5', 21480, 7, 'Cartão de débito'],
    ['Toner e pastas suspensas', 'c11', 'f6', 46900, 13, 'Pix'],
    ['Reembolso de deslocamento · cliente', 'c3', '', 18000, 22, 'Pix', 'E'],
  ],
  '2026-11': [
    ['Compra de mantimentos', 'c10', 'f5', 21460, 8, 'Cartão de débito'],
    ['Produtos de limpeza', 'c10', 'f5', 9630, 22, 'Cartão de débito'],
    ['Pastas e etiquetas', 'c11', 'f6', 12750, 17, 'Pix'],
  ],
};

export interface SeedData {
  lancamentos: Lancamento[];
  contas: Conta[];
  categorias: Categoria[];
  fornecedores: Fornecedor[];
  usuarios: Usuario[];
  itens: ItemMantimento[];
  movimentacoes: Movimentacao[];
  /** Último número usado nos ids gerados (l1…, k2…). */
  seq: number;
}

/** Gera a base inicial (sempre a mesma), como a seed() do protótipo. */
export function seed(): SeedData {
  let n = 0;
  const id = (p: string) => `${p}${++n}`;
  const L: Lancamento[] = [];
  const C: Conta[] = [];
  const pad = (x: number) => String(x).padStart(2, '0');

  MESES_SEED.forEach((ym, k) => {
    const d = (x: number) => `${ym}-${pad(x)}`;
    CLIENTES.forEach(([c, v], i) =>
      L.push({ id: id('l'), tipo: 'E', desc: `Honorários · ${c}`, valor: v, data: d(5 + i), cat: 'c1', forma: i % 2 ? 'Pix' : 'Boleto', forn: '', obs: '', origem: 'manual' }),
    );
    (AVULSOS[ym] ?? []).forEach(([desc, v, day]) =>
      L.push({ id: id('l'), tipo: 'E', desc, valor: v, data: d(day), cat: 'c2', forma: 'Pix', forn: '', obs: '', origem: 'manual' }),
    );
    FIXAS.forEach(([desc, cat, forn, v, day, forma]) => {
      const valor = Array.isArray(v) ? v[k] : v;
      const venc = d(day);
      if (ym === '2026-11' && day === 28) {
        C.push({ id: id('k'), desc, forn, cat, valor, venc, status: 'aberta', pagoEm: '', forma, recorrente: true, lancId: '' });
        return;
      }
      const lid = id('l');
      L.push({ id: lid, tipo: 'S', desc, valor, data: venc, cat, forma, forn, obs: 'Pagamento de conta', origem: 'conta' });
      C.push({ id: id('k'), desc, forn, cat, valor, venc, status: 'paga', pagoEm: venc, forma, recorrente: true, lancId: lid });
    });
    (OUTROS[ym] ?? []).forEach(([desc, cat, forn, v, day, forma, t]) =>
      L.push({ id: id('l'), tipo: t ?? 'S', desc, valor: v, data: d(day), cat, forma, forn, obs: '', origem: cat === CATEGORIA_MANTIMENTOS ? 'mantimento' : 'manual' }),
    );
  });
  FIXAS.filter((f) => f[4] !== 28).forEach(([desc, cat, forn, v, day, forma]) =>
    C.push({ id: id('k'), desc, forn, cat, valor: Array.isArray(v) ? v[2] : v, venc: `2026-12-${pad(day)}`, status: 'aberta', pagoEm: '', forma, recorrente: true, lancId: '' }),
  );
  C.push({ id: id('k'), desc: 'Manutenção do ar-condicionado', forn: 'f8', cat: 'c12', valor: 38000, venc: '2026-12-01', status: 'aberta', pagoEm: '', forma: 'Pix', recorrente: false, lancId: '' });

  return {
    lancamentos: L,
    contas: C,
    categorias: CATEGORIAS.map((x) => ({ ...x })),
    fornecedores: FORNECEDORES.map((x) => ({ ...x })),
    usuarios: USUARIOS.map((x) => ({ ...x })),
    itens: ITENS.map((x) => ({ ...x })),
    movimentacoes: MOVIMENTACOES.map((x) => ({ ...x })),
    seq: n + 100,
  };
}
