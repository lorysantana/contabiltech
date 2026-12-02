import type { CategoriaView, FornecedorView, Tipo } from '@contabiltech/shared';

/** Fornecedores do select, com "Sem fornecedor" primeiro. */
export const fornOptions = (forns: FornecedorView[]) => [{ value: '', label: 'Sem fornecedor' }, ...forns.map((f) => ({ value: f.id, label: f.nome }))];

/** Categorias do tipo do lançamento (RN02). */
export const catOptions = (cats: CategoriaView[], tipo: Tipo) => cats.filter((c) => c.tipo === tipo).map((c) => ({ value: c.id, label: c.nome }));
