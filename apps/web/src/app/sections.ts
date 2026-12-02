import type { Perfil } from '@contabiltech/shared';
import { SECTIONS_BY_PERFIL, type SectionKey } from '@/components';

/** Caminho de cada seção do menu. */
export const SECTION_PATH: Record<SectionKey, string> = {
  painel: '/',
  lanc: '/lancamentos',
  contas: '/contas',
  mant: '/mantimentos',
  rel: '/relatorios',
  cad: '/cadastros',
};

export function sectionFromPath(pathname: string): SectionKey {
  const hit = (Object.entries(SECTION_PATH) as [SectionKey, string][]).find(([, p]) => p !== '/' && pathname.startsWith(p));
  return hit?.[0] ?? 'painel';
}

export const canSee = (perfil: Perfil, k: SectionKey) => SECTIONS_BY_PERFIL[perfil].includes(k);
