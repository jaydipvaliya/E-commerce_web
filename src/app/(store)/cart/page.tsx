"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { useCartActions } from "@/hooks/useCartActions";
import { calculateShippingFee, formatPrice } from "@/lib/pricing";

export default function CartPage() {
  const router = useRouter();
  const { status } = useSession();
  const {
    items,
    hasHydrated,
    removeItem,
    increaseQuantity,
    decreaseQuantity,
    clearCart,
  } = useCartActions();

  if (!hasHydrated) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white" />
      </div>
    );
  }

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shippingFee = calculateShippingFee(subtotal);
  const total = subtotal + shippingFee;

  function handleProceedToCheckout() {
    if (status === "authenticated") {
      router.push("/checkout");
    } else {
      router.push("/login?callbackUrl=/checkout");
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Shopping Cart</h1>
          <p className="text-sm text-slate-500">
            {items.length} item{items.length === 1 ? "" : "s"} in your cart
          </p>
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={() => clearCart()}
            className="rounded-xl border border-red-200 px-3.5 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
          >
            Clear Cart
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-14 text-center space-y-4">
          <ShoppingBag className="mx-auto h-12 w-12 text-slate-300" />
          <h2 className="text-xl font-semibold text-slate-900">Your cart is empty</h2>
          <p className="text-sm text-slate-500">
            Explore our catalog and add items to your cart.
          </p>
          <Link
            href="/products"
            className="inline-block rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => (
              <div
                key={`${item.productId}-${item.variant}`}
                className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center"
              >
                <Link
                  href={`/products/${item.productId}`}
                  className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100"
                >
                  <Image
                    src={item.image || "/images/logo.webp"}
                    alt={item.name}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </Link>

                <div className="min-w-0 flex-1 space-y-1">
                  <Link
                    href={`/products/${item.productId}`}
                    className="font-semibold text-slate-900 hover:text-indigo-600"
                  >
                    {item.name}
                  </Link>
                  <p className="text-xs text-slate-500">Variant: {item.variant}</p>
                  <p className="text-sm font-bold text-slate-800">{formatPrice(item.price)}</p>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="flex items-center rounded-xl border border-slate-300">
                    <button
                      type="button"
                      aria-label={`Decrease quantity for ${item.name}`}
                      disabled={item.quantity <= 1}
                      onClick={() => decreaseQuantity(item.productId, item.variant)}
                      className="p-2 text-slate-600 hover:text-slate-900 disabled:opacity-40"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="min-w-[2rem] text-center text-sm font-semibold">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      aria-label={`Increase quantity for ${item.name}`}
                      disabled={item.quantity >= item.stock}
                      onClick={() => increaseQuantity(item.productId, item.variant)}
                      className="p-2 text-slate-600 hover:text-slate-900 disabled:opacity-40"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <p className="min-w-[5rem] text-right font-bold text-slate-900">
                    {formatPrice(item.price * item.quantity)}
                  </p>

                  <button
                    type="button"
                    aria-label={`Remove ${item.name}`}
                    onClick={() => removeItem(item.productId, item.variant)}
                    className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
            <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Shipping Fee</span>
                <span>{shippingFee === 0 ? "Free" : formatPrice(shippingFee)}</span>
              </div>
              <div className="border-t border-slate-200 pt-3 flex justify-between text-base font-bold text-slate-900">
                <span>Total</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleProceedToCheckout}
              className="w-full rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              Proceed to Checkout
            </button>
            <p className="text-center text-xs text-slate-400">
              Payment via Cash on Delivery (COD)
            </p>
          </aside>
        </div>
      )}
    </div>
  );
}
