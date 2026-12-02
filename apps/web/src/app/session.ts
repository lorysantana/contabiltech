import type { Sessao } from '@contabiltech/shared';
import { podeAdministrar, podeFinanceiro } from '@contabiltech/shared';
import { createContext, use } from 'react';

/** Sessão do usuário logado, posta pelo guard em volta das telas internas. */
export const SessionContext = createContext<Sessao | null>(null);

export function useSessao() {
  const s = use(SessionContext);
  if (!s) throw new Error('useSessao fora do app autenticado');
  return {
    ...s,
    mesAtual: s.hoje.slice(0, 7),
    /** Administrador e Financeiro: contas, relatórios, cadastros e exclusões. */
    fin: podeFinanceiro(s.usuario.perfil),
    admin: podeAdministrar(s.usuario.perfil),
  };
}
