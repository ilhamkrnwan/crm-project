import { create } from 'zustand';
import type { Product } from '../mock';

export const TAX_RATE = 0.11;

export interface CartLine {
  product: Product;
  qty: number;
}

interface CartState {
  items: CartLine[];
  add: (product: Product) => void;
  remove: (id: string) => void;
  setQty: (id: string, n: number) => void;
  clear: () => void;
}

export const useCartStore = create<CartState>((set) => ({
  items: [],
  add: (product) =>
    set((state) => {
      const existing = state.items.find((it) => it.product.id === product.id);
      if (existing) {
        return {
          items: state.items.map((it) =>
            it.product.id === product.id ? { ...it, qty: it.qty + 1 } : it
          )
        };
      }
      return { items: [...state.items, { product, qty: 1 }] };
    }),
  remove: (id) => set((state) => ({ items: state.items.filter((it) => it.product.id !== id) })),
  setQty: (id, n) =>
    set((state) => ({
      // qty < 1 buang baris dari keranjang.
      items:
        n < 1
          ? state.items.filter((it) => it.product.id !== id)
          : state.items.map((it) => (it.product.id === id ? { ...it, qty: n } : it))
    })),
  clear: () => set({ items: [] })
}));

/** Derived totals dari daftar item keranjang. */
export function cartTotals(items: CartLine[]) {
  const subtotal = items.reduce((sum, it) => sum + it.product.price * it.qty, 0);
  const tax = Math.round(subtotal * TAX_RATE);
  return { subtotal, tax, total: subtotal + tax };
}
