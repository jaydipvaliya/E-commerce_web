"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItemDTO } from "@/types";

interface CartState {
  items: CartItemDTO[];
  hasHydrated: boolean;
  setHasHydrated: (hydrated: boolean) => void;
  setItems: (items: CartItemDTO[]) => void;
  addItem: (item: CartItemDTO) => void;
  removeItem: (productId: string, variant: string) => void;
  increaseQuantity: (productId: string, variant: string) => void;
  decreaseQuantity: (productId: string, variant: string) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      hasHydrated: false,
      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),
      setItems: (items) => set({ items }),
      addItem: (newItem) =>
        set((state) => {
          if (newItem.stock <= 0) return state;
          const variant = newItem.variant || "Standard";
          const idx = state.items.findIndex(
            (i) => i.productId === newItem.productId && i.variant === variant
          );
          if (idx > -1) {
            const updated = [...state.items];
            const current = updated[idx];
            const nextQty = Math.min(current.quantity + Math.max(1, newItem.quantity), newItem.stock);
            updated[idx] = { ...current, quantity: nextQty, stock: newItem.stock, price: newItem.price };
            return { items: updated };
          }
          return {
            items: [
              ...state.items,
              {
                ...newItem,
                variant,
                quantity: Math.min(Math.max(1, newItem.quantity), newItem.stock),
              },
            ],
          };
        }),
      removeItem: (productId, variant) =>
        set((state) => ({
          items: state.items.filter(
            (i) => !(i.productId === productId && i.variant === variant)
          ),
        })),
      increaseQuantity: (productId, variant) =>
        set((state) => ({
          items: state.items.map((i) =>
            i.productId === productId && i.variant === variant
              ? { ...i, quantity: Math.min(i.quantity + 1, Math.max(1, i.stock)) }
              : i
          ),
        })),
      decreaseQuantity: (productId, variant) =>
        set((state) => ({
          items: state.items.map((i) =>
            i.productId === productId && i.variant === variant
              ? { ...i, quantity: Math.max(1, i.quantity - 1) }
              : i
          ),
        })),
      clearCart: () => set({ items: [] }),
    }),
    {
      name: "shopkart-cart",
      partialize: (state) => ({ items: state.items }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
