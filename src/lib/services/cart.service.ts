import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import Cart from "@/models/Cart";
import Product from "@/models/Product";
import type { CartItemDTO } from "@/types";

export interface RawCartItemInput {
  productId: string;
  variant: string;
  quantity: number;
}

/**
 * Pure helper for merging two cart item lists:
 * sums quantities for identical (productId, variant) pairs.
 */
export function mergeRawCartItems(
  existing: RawCartItemInput[],
  incoming: RawCartItemInput[]
): RawCartItemInput[] {
  const map = new Map<string, RawCartItemInput>();
  for (const item of [...existing, ...incoming]) {
    if (!item.productId || item.quantity <= 0) continue;
    const variant = item.variant?.trim() || "Standard";
    const key = `${item.productId}::${variant}`;
    const prev = map.get(key);
    if (prev) {
      prev.quantity += item.quantity;
    } else {
      map.set(key, { productId: item.productId, variant, quantity: item.quantity });
    }
  }
  return Array.from(map.values());
}

async function resolveAndSanitizeCartItems(rawItems: RawCartItemInput[]): Promise<CartItemDTO[]> {
  const validIds = rawItems
    .map((i) => i.productId)
    .filter((id) => mongoose.Types.ObjectId.isValid(id));

  if (validIds.length === 0) return [];

  const products = await Product.find({
    _id: { $in: validIds },
    isActive: true,
    stock: { $gt: 0 },
  })
    .select("_id name price images stock variants")
    .lean();

  const productMap = new Map(products.map((p) => [String(p._id), p]));
  const result: CartItemDTO[] = [];

  for (const item of rawItems) {
    const prod = productMap.get(item.productId);
    if (!prod) continue;
    const clampedQty = Math.min(Math.max(1, Math.floor(item.quantity)), prod.stock);
    const variant =
      prod.variants.includes(item.variant) || item.variant === "Standard"
        ? item.variant
        : prod.variants[0] || "Standard";

    result.push({
      productId: String(prod._id),
      name: prod.name,
      price: prod.price,
      image: prod.images[0] || "/images/logo.webp",
      variant,
      quantity: clampedQty,
      stock: prod.stock,
    });
  }

  return result;
}

async function saveSanitizedCart(userId: string, items: CartItemDTO[]) {
  await Cart.findOneAndUpdate(
    { user: userId },
    {
      $set: {
        items: items.map((i) => ({
          product: new mongoose.Types.ObjectId(i.productId),
          variant: i.variant,
          quantity: i.quantity,
        })),
      },
    },
    { upsert: true, new: true }
  );
}

export async function getUserCart(userId: string): Promise<CartItemDTO[]> {
  await connectToDatabase();
  const cart = await Cart.findOne({ user: userId }).lean();
  if (!cart || cart.items.length === 0) return [];

  const raw: RawCartItemInput[] = cart.items.map((i) => ({
    productId: String(i.product),
    variant: i.variant,
    quantity: i.quantity,
  }));

  const sanitized = await resolveAndSanitizeCartItems(raw);
  if (sanitized.length !== cart.items.length) {
    await saveSanitizedCart(userId, sanitized);
  }
  return sanitized;
}

export async function mergeAndSaveCart(
  userId: string,
  incomingItems: RawCartItemInput[]
): Promise<CartItemDTO[]> {
  await connectToDatabase();
  const existingCart = await Cart.findOne({ user: userId }).lean();
  const existingRaw: RawCartItemInput[] = (existingCart?.items ?? []).map((i) => ({
    productId: String(i.product),
    variant: i.variant,
    quantity: i.quantity,
  }));

  const merged = mergeRawCartItems(existingRaw, incomingItems);
  const sanitized = await resolveAndSanitizeCartItems(merged);
  await saveSanitizedCart(userId, sanitized);
  return sanitized;
}

export async function replaceUserCart(
  userId: string,
  items: RawCartItemInput[]
): Promise<CartItemDTO[]> {
  await connectToDatabase();
  const merged = mergeRawCartItems([], items);
  const sanitized = await resolveAndSanitizeCartItems(merged);
  await saveSanitizedCart(userId, sanitized);
  return sanitized;
}

export async function clearUserCart(userId: string): Promise<void> {
  await connectToDatabase();
  await Cart.findOneAndUpdate({ user: userId }, { $set: { items: [] } });
}
