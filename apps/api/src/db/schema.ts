import { GRUPOS_ITEM, PERFIS } from '@contabiltech/shared';
import { sql } from 'drizzle-orm';
import {
  boolean,
  check,
  date,
  foreignKey,
  index,
  integer,
  pgEnum,
  pgSequence,
  pgTable,
  text,
  timestamp,
  unique,
} from 'drizzle-orm/pg-core';

/*
 * Modelo do banco (Capítulo 1 do relatório). Espelha os tipos de `@contabiltech/shared/domain`:
 * - valores em centavos inteiros e datas como `date` (dia, sem hora);
 * - ids em texto com o prefixo do protótipo (u, c, f, l, k, i, m) e um número de uma sequência por
 *   tabela, para os ids do mock, do seed e da API serem iguais;
 * - "sem fornecedor" é `null` no banco e `''` na API.
 */

const criadoEm = () => timestamp('criado_em', { withTimezone: true }).notNull().defaultNow();

/** Id `<prefixo><número>` gerado pelo banco a partir da sequência da tabela. */
function idColumn(seq: string, prefixo: string) {
  return text('id')
    .primaryKey()
    .default(sql.raw(`'${prefixo}' || nextval('${seq}')`));
}

export const perfil = pgEnum('perfil', PERFIS);
/** E = entrada, S = saída. Nas movimentações de estoque, E = compra e S = consumo. */
export const tipo = pgEnum('tipo', ['E', 'S']);
export const origem = pgEnum('origem', ['manual', 'conta', 'mantimento']);
export const statusConta = pgEnum('status_conta', ['aberta', 'paga']);
export const grupoItem = pgEnum('grupo_item', GRUPOS_ITEM);

export const usuariosSeq = pgSequence('usuarios_id_seq');
export const categoriasSeq = pgSequence('categorias_id_seq');
export const fornecedoresSeq = pgSequence('fornecedores_id_seq');
export const lancamentosSeq = pgSequence('lancamentos_id_seq');
export const contasSeq = pgSequence('contas_pagar_id_seq');
export const itensSeq = pgSequence('itens_mantimento_id_seq');
export const movimentacoesSeq = pgSequence('movimentacoes_estoque_id_seq');

/** Quem acessa o sistema (RN01). Não há cadastro aberto: o Administrador cria cada usuário. */
export const usuarios = pgTable(
  'usuarios',
  {
    id: idColumn('usuarios_id_seq', 'u'),
    nome: text('nome').notNull(),
    /** Sempre em minúsculas, para o login não depender de maiúsculas. */
    email: text('email').notNull().unique(),
    senhaHash: text('senha_hash').notNull(),
    perfil: perfil('perfil').notNull(),
    /** Senha provisória: o usuário precisa trocá-la ao entrar. */
    trocarSenha: boolean('trocar_senha').notNull().default(true),
    criadoEm: criadoEm(),
  },
  (t) => [check('usuarios_email_minusculo', sql`${t.email} = lower(${t.email})`)],
);

/** Categorias de entrada e de saída (RN02). */
export const categorias = pgTable(
  'categorias',
  {
    id: idColumn('categorias_id_seq', 'c'),
    nome: text('nome').notNull(),
    tipo: tipo('tipo').notNull(),
  },
  // Alvo da chave estrangeira (categoria, tipo) dos lançamentos.
  (t) => [unique('categorias_id_tipo').on(t.id, t.tipo)],
);

export const fornecedores = pgTable('fornecedores', {
  id: idColumn('fornecedores_id_seq', 'f'),
  nome: text('nome').notNull(),
  /** CNPJ ou CPF. */
  doc: text('doc').notNull().default(''),
  tel: text('tel').notNull().default(''),
});

/**
 * Fluxo de caixa. A chave estrangeira (categoria, tipo) garante no banco que a categoria é do mesmo
 * tipo do lançamento (RN02), e categorias e fornecedores usados não podem ser excluídos (RN08).
 */
export const lancamentos = pgTable(
  'lancamentos',
  {
    id: idColumn('lancamentos_id_seq', 'l'),
    tipo: tipo('tipo').notNull(),
    descricao: text('descricao').notNull(),
    valor: integer('valor').notNull(),
    data: date('data', { mode: 'string' }).notNull(),
    categoriaId: text('categoria_id').notNull(),
    forma: text('forma').notNull().default(''),
    fornecedorId: text('fornecedor_id').references(() => fornecedores.id, { onDelete: 'restrict' }),
    obs: text('obs').notNull().default(''),
    origem: origem('origem').notNull().default('manual'),
    criadoEm: criadoEm(),
  },
  (t) => [
    foreignKey({ name: 'lancamentos_categoria_fk', columns: [t.categoriaId, t.tipo], foreignColumns: [categorias.id, categorias.tipo] }).onDelete('restrict'),
    check('lancamentos_valor_positivo', sql`${t.valor} > 0`),
    index('lancamentos_data_idx').on(t.data),
    index('lancamentos_categoria_idx').on(t.categoriaId),
    index('lancamentos_fornecedor_idx').on(t.fornecedorId),
  ],
);

/**
 * Contas a pagar. Pagar grava a data, a forma e o lançamento de saída gerado (RN04). Excluir esse
 * lançamento solta o vínculo (`set null`) e a rota devolve a conta para "em aberto" (RN08).
 */
export const contasPagar = pgTable(
  'contas_pagar',
  {
    id: idColumn('contas_pagar_id_seq', 'k'),
    descricao: text('descricao').notNull(),
    fornecedorId: text('fornecedor_id').references(() => fornecedores.id, { onDelete: 'restrict' }),
    categoriaId: text('categoria_id')
      .notNull()
      .references(() => categorias.id, { onDelete: 'restrict' }),
    valor: integer('valor').notNull(),
    vencimento: date('vencimento', { mode: 'string' }).notNull(),
    status: statusConta('status').notNull().default('aberta'),
    pagoEm: date('pago_em', { mode: 'string' }),
    forma: text('forma').notNull().default(''),
    recorrente: boolean('recorrente').notNull().default(false),
    lancamentoId: text('lancamento_id').references(() => lancamentos.id, { onDelete: 'set null' }),
    criadoEm: criadoEm(),
  },
  (t) => [
    check('contas_pagar_valor_positivo', sql`${t.valor} > 0`),
    check('contas_pagar_pago_em', sql`(${t.status} = 'paga') = (${t.pagoEm} is not null)`),
    index('contas_pagar_vencimento_idx').on(t.vencimento),
    index('contas_pagar_categoria_idx').on(t.categoriaId),
    index('contas_pagar_fornecedor_idx').on(t.fornecedorId),
  ],
);

/**
 * Itens de copa, limpeza e escritório (RN06). Excluir um item só o marca como excluído, para o
 * histórico de movimentações continuar apontando para ele.
 */
export const itensMantimento = pgTable(
  'itens_mantimento',
  {
    id: idColumn('itens_mantimento_id_seq', 'i'),
    nome: text('nome').notNull(),
    grupo: grupoItem('grupo').notNull(),
    unidade: text('unidade').notNull(),
    quantidade: integer('quantidade').notNull().default(0),
    estoqueMinimo: integer('estoque_minimo').notNull().default(0),
    excluidoEm: timestamp('excluido_em', { withTimezone: true }),
    criadoEm: criadoEm(),
  },
  (t) => [
    // O consumo nunca deixa o estoque negativo (RN06).
    check('itens_mantimento_quantidade', sql`${t.quantidade} >= 0`),
    check('itens_mantimento_minimo', sql`${t.estoqueMinimo} >= 0`),
  ],
);

/** Compras (E) e consumos (S) de mantimentos. O responsável é o nome de quem registrou. */
export const movimentacoesEstoque = pgTable(
  'movimentacoes_estoque',
  {
    id: idColumn('movimentacoes_estoque_id_seq', 'm'),
    itemId: text('item_id')
      .notNull()
      .references(() => itensMantimento.id, { onDelete: 'restrict' }),
    tipo: tipo('tipo').notNull(),
    quantidade: integer('quantidade').notNull(),
    data: date('data', { mode: 'string' }).notNull(),
    responsavel: text('responsavel').notNull(),
    obs: text('obs').notNull().default(''),
    criadoEm: criadoEm(),
  },
  (t) => [
    check('movimentacoes_estoque_quantidade', sql`${t.quantidade} > 0`),
    index('movimentacoes_estoque_item_idx').on(t.itemId),
    index('movimentacoes_estoque_data_idx').on(t.data),
  ],
);

/** Configuração do escritório: uma linha só (id = 1). */
export const configuracao = pgTable(
  'configuracao',
  {
    id: integer('id').primaryKey().default(1),
    /** Saldo do caixa interno antes do primeiro lançamento, em centavos (RN07). */
    saldoInicial: integer('saldo_inicial').notNull().default(0),
  },
  (t) => [check('configuracao_linha_unica', sql`${t.id} = 1`)],
);
