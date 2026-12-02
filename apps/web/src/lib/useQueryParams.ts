import { useSearchParams } from 'react-router';

/**
 * Filtros da tela na URL (?tipo=E&mes=2026-11), para os atalhos do painel levarem ao filtro certo
 * e o filtro sobreviver ao recarregar. Um parâmetro ausente usa o padrão; presente e vazio vale "".
 */
export function useQueryParams<T extends Record<string, string>>(defaults: T) {
  const [sp, setSp] = useSearchParams();
  const value = Object.fromEntries(Object.entries(defaults).map(([k, d]) => [k, sp.get(k) ?? d])) as T;
  const set = (patch: Partial<T>) =>
    setSp(
      (prev) => {
        const next = new URLSearchParams(prev);
        for (const [k, v] of Object.entries(patch)) {
          if (v === undefined || v === defaults[k]) next.delete(k);
          else next.set(k, v);
        }
        return next;
      },
      { replace: true },
    );
  return [value, set] as const;
}
