import { SALDO_INICIAL, SENHA_TESTE, seed } from '@contabiltech/shared/seed';
import { sql } from 'drizzle-orm';
import { hashSenha } from '../auth/senha.ts';
import type { Db } from './client.ts';
import {
  categorias,
  configuracao,
  contasPagar,
  fornecedores,
  itensMantimento,
  lancamentos,
  movimentacoesEstoque,
  usuarios,
} from './schema.ts';

/** Tabelas com id `<prefixo><número>` e a sequência de cada uma. */
const SEQUENCIAS = [
  ['usuarios', 'usuarios_id_seq'],
  ['categorias', 'categorias_id_seq'],
  ['fornecedores', 'fornecedores_id_seq'],
  ['lancamentos', 'lancamentos_id_seq'],
  ['contas_pagar', 'contas_pagar_id_seq'],
  ['itens_mantimento', 'itens_mantimento_id_seq'],
  ['movimentacoes_estoque', 'movimentacoes_estoque_id_seq'],
] as const;

/** O hash da senha de teste é calculado uma vez só por processo (os testes carregam os dados várias vezes). */
let hashTeste: Promise<string> | undefined;

/**
 * Carrega os dados fictícios do protótipo (set. a nov. de 2026, os mesmos do mock do frontend), com os
 * mesmos ids. Apaga tudo o que havia antes. Os usuários de exemplo entram com a senha de teste
 * (`SENHA_TESTE`), já trocada. Usado pelo `db:seed` (banco local) e pelos testes; nunca em produção.
 */
export async function loadSampleData(db: Db) {
  const data = seed();
  const senhaHash = await (hashTeste ??= hashSenha(SENHA_TESTE));

  // Ordem inversa das chaves estrangeiras.
  await db.delete(movimentacoesEstoque);
  await db.delete(contasPagar);
  await db.delete(lancamentos);
  await db.delete(itensMantimento);
  await db.delete(fornecedores);
  await db.delete(categorias);
  await db.delete(usuarios);

  await db.insert(usuarios).values(data.usuarios.map((u) => ({ id: u.id, nome: u.nome, email: u.email.toLowerCase(), perfil: u.perfil, senhaHash, trocarSenha: false })));
  await db.insert(categorias).values(data.categorias);
  await db.insert(fornecedores).values(data.fornecedores);
  await db.insert(lancamentos).values(
    data.lancamentos.map((l) => ({
      id: l.id,
      tipo: l.tipo,
      descricao: l.desc,
      valor: l.valor,
      data: l.data,
      categoriaId: l.cat,
      forma: l.forma,
      fornecedorId: l.forn || null,
      obs: l.obs,
      origem: l.origem,
    })),
  );
  await db.insert(contasPagar).values(
    data.contas.map((c) => ({
      id: c.id,
      descricao: c.desc,
      fornecedorId: c.forn || null,
      categoriaId: c.cat,
      valor: c.valor,
      vencimento: c.venc,
      status: c.status,
      pagoEm: c.pagoEm || null,
      forma: c.forma,
      recorrente: c.recorrente,
      lancamentoId: c.lancId || null,
    })),
  );
  await db.insert(itensMantimento).values(data.itens.map((i) => ({ id: i.id, nome: i.nome, grupo: i.grupo, unidade: i.un, quantidade: i.qtd, estoqueMinimo: i.min })));
  await db.insert(movimentacoesEstoque).values(
    data.movimentacoes.map((m) => ({ id: m.id, itemId: m.item, tipo: m.tipo, quantidade: m.qtd, data: m.data, responsavel: m.user, obs: m.obs })),
  );
  await db
    .insert(configuracao)
    .values({ id: 1, saldoInicial: SALDO_INICIAL })
    .onConflictDoUpdate({ target: configuracao.id, set: { saldoInicial: SALDO_INICIAL } });

  // Os próximos ids continuam depois dos do protótipo.
  for (const [tabela, seq] of SEQUENCIAS) {
    await db.execute(
      sql.raw(`select setval('${seq}', coalesce((select max(substring(id from 2)::int) from ${tabela}), 0) + 1, false)`),
    );
  }
  return data;
}
