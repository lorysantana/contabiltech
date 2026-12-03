/*
 * Hooks do TanStack Query: a única porta das telas para os dados. Toda mutação invalida as consultas
 * de dados (prefixo "dados"), já que uma ação mexe em várias telas (pagar uma conta muda contas,
 * lançamentos, painel e relatório).
 */
import type { FiltroContas, FiltroLancamentos, Sessao } from '@contabiltech/shared';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { api } from './index';
import { UNAUTHORIZED_EVENT } from './transport';

export const keys = {
  sessao: ['sessao'] as const,
  dados: ['dados'] as const,
  painel: ['dados', 'painel'] as const,
  lancamentos: (f: FiltroLancamentos) => ['dados', 'lancamentos', f] as const,
  lancamento: (id: string) => ['dados', 'lancamento', id] as const,
  contas: (s: FiltroContas) => ['dados', 'contas', s] as const,
  estoque: ['dados', 'estoque'] as const,
  movimentacoes: ['dados', 'movimentacoes'] as const,
  relatorio: (mes: string) => ['dados', 'relatorio', mes] as const,
  categorias: ['dados', 'categorias'] as const,
  fornecedores: ['dados', 'fornecedores'] as const,
  usuarios: ['dados', 'usuarios'] as const,
};

// Sessão ----------------------------------------------------------------------------------

export function useSession() {
  return useQuery({ queryKey: keys.sessao, queryFn: api.auth.sessao, staleTime: 60_000 });
}

export function useSignIn() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.auth.entrar,
    onSuccess: (s) => {
      qc.removeQueries({ queryKey: keys.dados });
      qc.setQueryData<Sessao | null>(keys.sessao, s);
    },
  });
}

/** Troca a própria senha; a sessão volta sem a pendência e o guard libera o app. */
export function useChangePassword() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.auth.trocarSenha,
    onSuccess: (s) => {
      qc.setQueryData<Sessao | null>(keys.sessao, s);
    },
  });
}

export function useSignOut() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.auth.sair,
    onSettled: () => {
      qc.setQueryData<Sessao | null>(keys.sessao, null);
      qc.removeQueries({ queryKey: keys.dados });
    },
  });
}

/** Quando uma rota responde 401, derruba a sessão e o guard leva ao login. */
export function useSessionExpiry() {
  const qc = useQueryClient();
  useEffect(() => {
    const onExpire = () => qc.setQueryData<Sessao | null>(keys.sessao, null);
    window.addEventListener(UNAUTHORIZED_EVENT, onExpire);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, onExpire);
  }, [qc]);
}

// Consultas --------------------------------------------------------------------------------

export const usePainel = () => useQuery({ queryKey: keys.painel, queryFn: api.painel.obter });

export const useLancamentos = (f: FiltroLancamentos) =>
  useQuery({ queryKey: keys.lancamentos(f), queryFn: () => api.lancamentos.listar(f), placeholderData: keepPreviousData });

export const useLancamento = (id: string) => useQuery({ queryKey: keys.lancamento(id), queryFn: () => api.lancamentos.obter(id) });

export const useContas = (s: FiltroContas, enabled = true) =>
  useQuery({ queryKey: keys.contas(s), queryFn: () => api.contas.listar(s), placeholderData: keepPreviousData, enabled });

export const useEstoque = () => useQuery({ queryKey: keys.estoque, queryFn: api.mantimentos.estoque });

export const useMovimentacoes = () => useQuery({ queryKey: keys.movimentacoes, queryFn: api.mantimentos.movimentacoes });

export const useRelatorio = (mes: string) =>
  useQuery({ queryKey: keys.relatorio(mes), queryFn: () => api.relatorios.mensal(mes), placeholderData: keepPreviousData });

export const useCategorias = () => useQuery({ queryKey: keys.categorias, queryFn: api.categorias.listar });

export const useFornecedores = () => useQuery({ queryKey: keys.fornecedores, queryFn: api.fornecedores.listar });

export const useUsuarios = (enabled = true) => useQuery({ queryKey: keys.usuarios, queryFn: api.usuarios.listar, enabled });

// Mutações ---------------------------------------------------------------------------------

/** Mutação que, ao dar certo, recarrega os dados de todas as telas. */
function useDataMutation<I, O>(fn: (input: I) => Promise<O>) {
  const qc = useQueryClient();
  return useMutation({ mutationFn: fn, onSuccess: () => qc.invalidateQueries({ queryKey: keys.dados }) });
}

type WithId<T> = { id: string; input: T };

export const useSaveLancamento = () =>
  useDataMutation(({ id, input }: { id?: string; input: Parameters<typeof api.lancamentos.criar>[0] }) =>
    id ? api.lancamentos.atualizar(id, input) : api.lancamentos.criar(input),
  );
export const useDeleteLancamento = () => useDataMutation(api.lancamentos.excluir);

export const useSaveConta = () =>
  useDataMutation(({ id, input }: { id?: string; input: Parameters<typeof api.contas.criar>[0] }) => (id ? api.contas.atualizar(id, input) : api.contas.criar(input)));
export const useDeleteConta = () => useDataMutation(api.contas.excluir);
export const usePagarConta = () => useDataMutation(({ id, input }: WithId<Parameters<typeof api.contas.pagar>[1]>) => api.contas.pagar(id, input));

export const useSaveItem = () =>
  useDataMutation(({ id, input }: { id?: string; input: Parameters<typeof api.mantimentos.criar>[0] }) =>
    id ? api.mantimentos.atualizar(id, input) : api.mantimentos.criar(input),
  );
export const useDeleteItem = () => useDataMutation(api.mantimentos.excluir);
export const useMovimentar = () => useDataMutation(api.mantimentos.movimentar);

export const useExportar = () => useMutation({ mutationFn: ({ mes, formato }: { mes: string; formato: 'pdf' | 'csv' }) => api.relatorios.exportar(mes, formato) });

/** Cadastros: categorias, fornecedores e usuários têm o mesmo CRUD. */
export type Cadastro = 'categorias' | 'fornecedores' | 'usuarios';

export const useSaveCadastro = <K extends Cadastro>(kind: K) =>
  useDataMutation(({ id, input }: { id?: string; input: Parameters<(typeof api)[K]['criar']>[0] }) =>
    // O cast une as três assinaturas; `input` já foi tipado pelo cadastro escolhido.
    id ? (api[kind].atualizar as (id: string, i: unknown) => Promise<unknown>)(id, input) : (api[kind].criar as (i: unknown) => Promise<unknown>)(input),
  );
/** Gera outra senha provisória para o usuário e encerra as sessões dele. */
export const useGerarSenha = () => useMutation({ mutationFn: api.usuarios.gerarSenha });
export const useDeleteCadastro = (kind: Cadastro) => useDataMutation((id: string) => api[kind].excluir(id));
