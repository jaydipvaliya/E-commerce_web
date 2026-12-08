"use client";

import { useSession } from "next-auth/react";
import { useCartStore } from "@/lib/stores/cart.store";
import { saveCartAction } from "@/actions/cart.actions";
import type { CartItemDTO } from "@/types";

export function useCartActions() {
  const { status } = useSession();
  const items = useCartStore((s) => s.items);
  const hasHydrated = useCartStore((s) => s.hasHydrated);
  const addItemLocal = useCartStore((s) => s.addItem);
  const removeItemLocal = useCartStore((s) => s.removeItem);
  const increaseLocal = useCartStore((s) => s.increaseQuantity);
  const decreaseLocal = useCartStore((s) => s.decreaseQuantity);
  const clearLocal = useCartStore((s) => s.clearCart);
  const setItems = useCartStore((s) => s.setItems);

  async function persistIfLoggedIn(nextItems: CartItemDTO[]) {
    if (status !== "authenticated") return;
    const res = await saveCartAction(
      nextItems.map((i) => ({
        productId: i.productId,
        variant: i.variant,
        quantity: i.quantity,
      }))
    );
    if (res.success && res.data) {
      setItems(res.data);
    }
  }

  async function addItem(item: CartItemDTO) {
    addItemLocal(item);
    await persistIfLoggedIn(useCartStore.getState().items);
  }

  async function removeItem(productId: string, variant: string) {
    removeItemLocal(productId, variant);
    await persistIfLoggedIn(useCartStore.getState().items);
  }

  async function increaseQuantity(productId: string, variant: string) {
    increaseLocal(productId, variant);
    await persistIfLoggedIn(useCartStore.getState().items);
  }

  async function decreaseQuantity(productId: string, variant: string) {
    decreaseLocal(productId, variant);
    await persistIfLoggedIn(useCartStore.getState().items);
  }

  async function clearCart() {
    clearLocal();
    await persistIfLoggedIn([]);
  }

  return {
    items,
    hasHydrated,
    addItem,
    removeItem,
    increaseQuantity,
    decreaseQuantity,
    clearCart,
  };
}
