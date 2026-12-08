"use server";

import { getSessionUser } from "@/lib/auth-helpers";
import { cartSyncSchema } from "@/lib/validations/review";
import {
  getUserCart,
  mergeAndSaveCart,
  replaceUserCart,
  type RawCartItemInput,
} from "@/lib/services/cart.service";
import type { ActionResult, CartItemDTO } from "@/types";

export async function syncCartOnLoginAction(
  localItems: RawCartItemInput[]
): Promise<ActionResult<CartItemDTO[]>> {
  const user = await getSessionUser();
  if (!user) {
    return { success: false, message: "Authentication required." };
  }

  const parsed = cartSyncSchema.safeParse({ items: localItems });
  if (!parsed.success) {
    return { success: false, message: "Invalid cart items." };
  }

  try {
    const merged = await mergeAndSaveCart(user.id, parsed.data.items);
    return { success: true, message: "Cart synced.", data: merged };
  } catch {
    return { success: false, message: "Failed to sync cart." };
  }
}

export async function saveCartAction(
  items: RawCartItemInput[]
): Promise<ActionResult<CartItemDTO[]>> {
  const user = await getSessionUser();
  if (!user) {
    return { success: false, message: "Authentication required." };
  }

  const parsed = cartSyncSchema.safeParse({ items });
  if (!parsed.success) {
    return { success: false, message: "Invalid cart items." };
  }

  try {
    const saved = await replaceUserCart(user.id, parsed.data.items);
    return { success: true, message: "Cart saved.", data: saved };
  } catch {
    return { success: false, message: "Failed to save cart." };
  }
}

export async function getCartAction(): Promise<ActionResult<CartItemDTO[]>> {
  const user = await getSessionUser();
  if (!user) {
    return { success: false, message: "Authentication required." };
  }
  try {
    const items = await getUserCart(user.id);
    return { success: true, message: "OK", data: items };
  } catch {
    return { success: false, message: "Failed to fetch cart." };
  }
}
