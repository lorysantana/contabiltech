import { fieldErrors } from '@contabiltech/shared';
import { useState } from 'react';
import type { ZodType } from 'zod';
import { toastError } from '../feedback';

type Errors<D> = Partial<Record<keyof D, string>>;

/**
 * Rascunho de um formulário controlado: cada mudança passa pelas máscaras (`normalize`) e apaga o
 * erro do campo alterado, como no protótipo.
 */
export function useDraft<D extends object>(initial: () => D, normalize: Partial<{ [K in keyof D]: (v: D[K]) => D[K] }> = {}) {
  const [value, setValue] = useState(initial);
  const [errors, setErrors] = useState<Errors<D>>({});

  const onChange = (patch: Partial<D>) => {
    const next = { ...patch };
    for (const k of Object.keys(next) as (keyof D)[]) {
      const fn = normalize[k];
      if (fn) next[k] = fn(next[k] as D[typeof k]);
    }
    setValue((v) => ({ ...v, ...next }));
    setErrors((e) => {
      const out = { ...e };
      for (const k of Object.keys(next) as (keyof D)[]) delete out[k];
      return out;
    });
  };

  /**
   * Valida `input` com o schema compartilhado (mesmas mensagens da API). Com erro, aponta os campos
   * e devolve nulo; senão devolve os dados validados.
   */
  function validate<T>(schema: ZodType<T>, input: unknown, extra: Errors<D> = {}): T | null {
    const r = schema.safeParse(input);
    const errs = { ...(r.success ? {} : (fieldErrors(r.error) as Errors<D>)), ...extra };
    if (Object.keys(errs).length) {
      setErrors(errs);
      return null;
    }
    return r.success ? r.data : null;
  }

  /** Envia para a rota; erros da API viram toast. */
  async function submit<O>(run: () => Promise<O>, onDone: (out: O) => void) {
    try {
      onDone(await run());
    } catch (e) {
      toastError(e);
    }
  }

  return { value, errors, onChange, setErrors, validate, submit };
}
