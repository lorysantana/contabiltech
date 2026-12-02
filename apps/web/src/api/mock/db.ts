/* Banco em memória do mock e as consultas derivadas que as rotas devolvem. */
import {
  emBaixa,
  situacaoConta,
  type Categoria,
  type Conta,
  type ContaView,
  type Fornecedor,
  type ItemMantimento,
  type Lancamento,
  type LancamentoView,
  type Movimentacao,
  type Tipo,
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
    return this.saldoInicial + soma(ls, 'E') - soma(ls, 'S');
  }

  /** Meses com movimento, do primeiro lançamento até o mês de hoje. */
  meses() {
    const first = this.lancamentos.reduce((m, l) => (l.data < m ? l.data : m), this.hoje).slice(0, 7);
    const out: string[] = [];
    for (let ym = first; ym <= this.mesAtual; ym = proximoMes(ym)) out.push(ym);
    return out;
  }

  /** Lançamentos e contas em aberto que usam a categoria ou o fornecedor (coluna "Uso"). */
  uso(campo: 'cat' | 'forn', id: string) {
    const emLanc = this.lancamentos.filter((l) => l[campo] === id).length;
    const emConta = this.contas.filter((c) => c[campo] === id);
    return {
      uso: emLanc + emConta.filter((c) => c.status === 'aberta').length,
      emUso: emLanc > 0 || emConta.length > 0,
    };
  }
}

export function soma(ls: Lancamento[], tipo: Tipo) {
  return ls.filter((l) => l.tipo === tipo).reduce((s, l) => s + l.valor, 0);
}

export function proximoMes(ym: string) {
  const y = Number(ym.slice(0, 4));
  const m = Number(ym.slice(5, 7));
  return m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, '0')}`;
}
