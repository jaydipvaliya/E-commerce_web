"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { shippingAddressSchema, type ShippingAddressInput } from "@/lib/validations/order";
import { placeOrderAction } from "@/actions/order.actions";
import { useCartStore } from "@/lib/stores/cart.store";
import { calculateShippingFee, formatPrice } from "@/lib/pricing";
import type { CartItemDTO } from "@/types";

export default function CheckoutForm({
  initialCartItems,
  defaultName,
}: {
  initialCartItems: CartItemDTO[];
  defaultName: string;
}) {
  const storeItems = useCartStore((s) => s.items);
  const setItems = useCartStore((s) => s.setItems);
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Keep Zustand store synced with server-fetched DB cart
  useEffect(() => {
    setItems(initialCartItems);
  }, [initialCartItems, setItems]);

  const items = initialCartItems.length > 0 ? initialCartItems : storeItems;
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const shippingFee = calculateShippingFee(subtotal);
  const total = subtotal + shippingFee;

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ShippingAddressInput>({
    resolver: zodResolver(shippingAddressSchema),
    defaultValues: {
      fullName: defaultName,
      phone: "",
      addressLine: "",
      city: "",
      state: "",
      pincode: "",
    },
  });

  async function onSubmit(data: ShippingAddressInput) {
    if (submitting) return;
    setServerError("");
    setSubmitting(true);

    const res = await placeOrderAction(data);
    // placeOrderAction redirects on success; if we reach here, an error occurred
    if (res && !res.success) {
      setServerError(res.message);
      if (res.fieldErrors) {
        for (const [key, messages] of Object.entries(res.fieldErrors)) {
          if (messages?.[0]) {
            setError(key as keyof ShippingAddressInput, { message: messages[0] });
          }
        }
      }
    }
    setSubmitting(false);
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center space-y-4">
        <h2 className="text-xl font-bold text-slate-900">Your cart is empty</h2>
        <p className="text-sm text-slate-500">Add items to your cart before checking out.</p>
        <Link
          href="/products"
          className="inline-block rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="lg:col-span-2 space-y-5 rounded-2xl border border-slate-200 bg-white p-6"
      >
        <h2 className="text-xl font-bold text-slate-900">Shipping Address</h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="fullName" className="mb-1.5 block text-sm font-medium text-slate-700">
              Full Name
            </label>
            <input
              id="fullName"
              type="text"
              {...register("fullName")}
              aria-describedby={errors.fullName ? "err-fullName" : undefined}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
            />
            {errors.fullName && (
              <p id="err-fullName" role="alert" className="mt-1 text-xs text-red-600">
                {errors.fullName.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="phone" className="mb-1.5 block text-sm font-medium text-slate-700">
              Phone Number
            </label>
            <input
              id="phone"
              type="tel"
              {...register("phone")}
              aria-describedby={errors.phone ? "err-phone" : undefined}
              placeholder="9876543210"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
            />
            {errors.phone && (
              <p id="err-phone" role="alert" className="mt-1 text-xs text-red-600">
                {errors.phone.message}
              </p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="addressLine" className="mb-1.5 block text-sm font-medium text-slate-700">
            Address Line
          </label>
          <input
            id="addressLine"
            type="text"
            {...register("addressLine")}
            aria-describedby={errors.addressLine ? "err-addressLine" : undefined}
            placeholder="House/Flat no., Street, Landmark"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
          />
          {errors.addressLine && (
            <p id="err-addressLine" role="alert" className="mt-1 text-xs text-red-600">
              {errors.addressLine.message}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="city" className="mb-1.5 block text-sm font-medium text-slate-700">
              City
            </label>
            <input
              id="city"
              type="text"
              {...register("city")}
              aria-describedby={errors.city ? "err-city" : undefined}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
            />
            {errors.city && (
              <p id="err-city" role="alert" className="mt-1 text-xs text-red-600">
                {errors.city.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="state" className="mb-1.5 block text-sm font-medium text-slate-700">
              State
            </label>
            <input
              id="state"
              type="text"
              {...register("state")}
              aria-describedby={errors.state ? "err-state" : undefined}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
            />
            {errors.state && (
              <p id="err-state" role="alert" className="mt-1 text-xs text-red-600">
                {errors.state.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="pincode" className="mb-1.5 block text-sm font-medium text-slate-700">
              Pincode
            </label>
            <input
              id="pincode"
              type="text"
              {...register("pincode")}
              aria-describedby={errors.pincode ? "err-pincode" : undefined}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
            />
            {errors.pincode && (
              <p id="err-pincode" role="alert" className="mt-1 text-xs text-red-600">
                {errors.pincode.message}
              </p>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-4">
          <p className="text-sm font-semibold text-indigo-950">Payment Method: Cash on Delivery (COD)</p>
          <p className="mt-0.5 text-xs text-indigo-800">
            Pay in cash or UPI when your order arrives at your doorstep.
          </p>
        </div>

        {serverError && (
          <div role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
            {serverError}
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting || submitting}
          className="w-full rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
        >
          {isSubmitting || submitting ? "Placing Order..." : `Place Order (${formatPrice(total)})`}
        </button>
      </form>

      <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>
        <ul className="divide-y divide-slate-100 text-sm">
          {items.map((item) => (
            <li key={`${item.productId}-${item.variant}`} className="py-3 flex justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate font-medium text-slate-900">{item.name}</p>
                <p className="text-xs text-slate-500">
                  {item.variant} × {item.quantity}
                </p>
              </div>
              <span className="font-semibold text-slate-900">
                {formatPrice(item.price * item.quantity)}
              </span>
            </li>
          ))}
        </ul>

        <div className="space-y-2 border-t border-slate-200 pt-4 text-sm">
          <div className="flex justify-between text-slate-600">
            <span>Subtotal</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Shipping Fee</span>
            <span>{shippingFee === 0 ? "Free" : formatPrice(shippingFee)}</span>
          </div>
          <div className="flex justify-between pt-2 text-base font-bold text-slate-900">
            <span>Total</span>
            <span>{formatPrice(total)}</span>
          </div>
        </div>
      </aside>
    </div>
  );
}
