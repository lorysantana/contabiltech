/*
 * Estado global de interface: o toast de confirmação e o modal aberto. Como no protótipo, um único
 * modal por vez, aberto de qualquer tela (o painel abre "Pagar", "Repor", lançamentos…).
 */
import type { CategoriaView, ContaView, FornecedorView, ItemMantimento, LancamentoView, SenhaProvisoria, Tipo, Usuario } from '@contabiltech/shared';
import { useSyncExternalStore } from 'react';
import type { RegistryKind } from '@/components';

export type ModalState =
  | { kind: 'lanc'; tipo: Tipo; lanc?: LancamentoView }
  | { kind: 'lancView'; id: string }
  | { kind: 'conta'; conta?: ContaView }
  | { kind: 'pagar'; conta: ContaView }
  | { kind: 'mov'; tipo: Tipo; item?: string }
  | { kind: 'item'; item?: ItemMantimento }
  | { kind: 'cad'; aba: 'cat'; registro?: CategoriaView }
  | { kind: 'cad'; aba: 'forn'; registro?: FornecedorView }
  | { kind: 'cad'; aba: 'user'; registro?: Usuario }
  | ({ kind: 'senha'; nova: boolean } & SenhaProvisoria)
  | ({ kind: 'confirm'; onConfirm: () => Promise<unknown> | void } & ConfirmText);

export interface ConfirmText {
  title: string;
  message: string;
  confirmLabel: string;
  /** Ícone do aviso; sem ele, a lixeira das exclusões. */
  icon?: string;
}

export type CadModal = Extract<ModalState, { kind: 'cad' }>;
export type { RegistryKind };

interface UiState {
  modal: ModalState | null;
  toast: { id: number; message: string } | null;
}

let state: UiState = { modal: null, toast: null };
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setTimeout> | undefined;

function set(patch: Partial<UiState>) {
  state = { ...state, ...patch };
  for (const l of listeners) l();
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export const useUi = () => useSyncExternalStore(subscribe, () => state);

export const openModal = (modal: ModalState) => set({ modal });
export const closeModal = () => set({ modal: null });
/** Fecha só se `modal` ainda for o aberto: a ação confirmada pode ter aberto outro no lugar. */
export const closeIfOpen = (modal: ModalState) => {
  if (state.modal === modal) closeModal();
};

/** Confirmação escura por 3,2 s (como no protótipo). */
export function toast(message: string) {
  clearTimeout(timer);
  set({ toast: { id: Date.now(), message } });
  timer = setTimeout(() => set({ toast: null }), 3200);
}

/** Pede confirmação antes de uma exclusão. */
export const confirmAction = (title: string, message: string, confirmLabel: string, onConfirm: () => Promise<unknown> | void) =>
  openModal({ kind: 'confirm', title, message, confirmLabel, onConfirm });

/** Mostra o erro de uma rota (mensagem pronta da API) como toast. */
export function toastError(e: unknown) {
  toast(e instanceof Error ? e.message : 'Algo deu errado. Tente de novo.');
}
