/* Banco em memória do mock e as consultas derivadas que as rotas devolvem. */
import {
  emBaixa,
  mesesComMovimento,
  saldoCaixa,
  situacaoConta,
  soma,
  usoCadastro,
  type Categoria,
  type Conta,
  type ContaView,
  type Fornecedor,
  type ItemMantimento,
  type Lancamento,
  type LancamentoView,
  type Movimentacao,
  type Usuario,
} from '@contabiltech/shared';
import type { SeedData } from '@contabiltech/shared/seed';

export class Db {
  lancamentos: Lancamento[];
  contas: Conta[];
  categorias: Categoria[];
  fornecedores: Fornecedor[];
  usuarios: Usuario[];
  itens: ItemMantimento[];
  movimentacoes: Movimentacao[];
  /** Senhas trocadas, por id do usuário; os demais usam a senha de teste. */
  readonly senhas = new Map<string, string>();
  /** Ids de quem está com senha provisória. */
  readonly provisorias = new Set<string>();
  readonly hoje: string;
  readonly saldoInicial: number;
  private seq: number;

  constructor(data: SeedData, hoje: string, saldoInicial: number) {
    this.hoje = hoje;
    this.saldoInicial = saldoInicial;
    const copy = structuredClone(data);
    this.lancamentos = copy.lancamentos;
    this.contas = copy.contas;
    this.categorias = copy.categorias;
    this.fornecedores = copy.fornecedores;
    this.usuarios = copy.usuarios;
    this.itens = copy.itens;
    this.movimentacoes = copy.movimentacoes;
    this.seq = copy.seq;
  }

  /** Novo id com o prefixo do tipo (l, k, i, m, c, f, u), como no protótipo. */
  nid(prefix: string) {
    return `${prefix}${++this.seq}`;
  }

  get mesAtual() {
    return this.hoje.slice(0, 7);
  }

  catNome(id: string) {
    return this.categorias.find((c) => c.id === id)?.nome ?? '—';
  }

  fornNome(id: string) {
    return this.fornecedores.find((f) => f.id === id)?.nome ?? '';
  }

  item(id: string) {
    return this.itens.find((i) => i.id === id);
  }

  lancView(l: Lancamento): LancamentoView {
    return { ...l, catNome: this.catNome(l.cat), fornNome: this.fornNome(l.forn) };
  }

  contaView(c: Conta): ContaView {
    return { ...c, ...situacaoConta(c, this.hoje), catNome: this.catNome(c.cat), fornNome: this.fornNome(c.forn) };
  }

  /** Lançamentos do mais recente ao mais antigo. */
  lancamentosOrdenados() {
    return [...this.lancamentos].sort((a, b) => (a.data < b.data ? 1 : a.data > b.data ? -1 : 0));
  }

  doMes(ym: string) {
    return this.lancamentos.filter((l) => l.data.slice(0, 7) === ym);
  }

  /** Contas em aberto por vencimento. */
  abertas() {
    return this.contas.filter((c) => c.status === 'aberta').sort((a, b) => (a.venc < b.venc ? -1 : 1));
  }

  vencidas() {
    return this.abertas().filter((c) => c.venc < this.hoje);
  }

  emBaixa() {
    return this.itens.filter(emBaixa);
  }

  /** Saldo do caixa interno até o fim do mês `ate` (inclusive) ou de todo o período. */
  saldo(ate?: string) {
    const ls = ate ? this.lancamentos.filter((l) => l.data.slice(0, 7) <= ate) : this.lancamentos;
    return saldoCaixa(this.saldoInicial, soma(ls, 'E'), soma(ls, 'S'));
  }

  /** Meses com movimento, do primeiro lançamento até o mês de hoje. */
  meses() {
    const primeira = this.lancamentos.reduce<string | null>((m, l) => (m === null || l.data < m ? l.data : m), null);
    return mesesComMovimento(primeira, this.hoje);
  }

  /** Lançamentos e contas em aberto que usam a categoria ou o fornecedor (coluna "Uso"). */
  uso(campo: 'cat' | 'forn', id: string) {
    const emConta = this.contas.filter((c) => c[campo] === id);
    return usoCadastro({
      lancamentos: this.lancamentos.filter((l) => l[campo] === id).length,
      contasAbertas: emConta.filter((c) => c.status === 'aberta').length,
      contas: emConta.length,
    });
  }
}
