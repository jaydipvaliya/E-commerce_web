"use client";

import { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { registerAction } from "@/actions/auth.actions";
import { useCartStore } from "@/lib/stores/cart.store";
import type { ActionResult } from "@/types";

const initialState: ActionResult = { success: false, message: "" };

export default function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/";

  const [state, formAction, isPending] = useActionState(registerAction, initialState);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [autoLoggingIn, setAutoLoggingIn] = useState(false);

  useEffect(() => {
    if (!state.success) return;

    let cancelled = false;
    async function finishSignIn() {
      setAutoLoggingIn(true);
      const res = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });
      if (!cancelled && res && !res.error) {
        const localItems = useCartStore.getState().items.map((i) => ({
          productId: i.productId,
          variant: i.variant,
          quantity: i.quantity,
        }));
        const cartRes = await fetch("/api/cart", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mode: "merge", items: localItems }),
        });
        if (cartRes.ok) {
          const data = await cartRes.json();
          if (Array.isArray(data.items)) {
            useCartStore.getState().setItems(data.items);
          }
        }
        router.push(callbackUrl);
        router.refresh();
      } else if (!cancelled) {
        router.push("/login");
      }
    }

    finishSignIn();
    return () => {
      cancelled = true;
    };
  }, [state.success, email, password, callbackUrl, router]);

  return (
    <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
      <h1 className="text-2xl font-bold text-slate-900">Create Account</h1>
      <p className="mt-1 text-sm text-slate-500">Join ShopKart to track orders and save your cart.</p>

      <form action={formAction} noValidate className="mt-6 space-y-4">
        <div>
          <label htmlFor="reg-name" className="mb-1.5 block text-sm font-medium text-slate-700">
            Full Name
          </label>
          <input
            id="reg-name"
            type="text"
            name="name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-describedby={state.fieldErrors?.name ? "reg-name-err" : undefined}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
            placeholder="Jaydip Valiya"
          />
          {state.fieldErrors?.name && (
            <p id="reg-name-err" role="alert" className="mt-1 text-xs text-red-600">
              {state.fieldErrors.name[0]}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="reg-email" className="mb-1.5 block text-sm font-medium text-slate-700">
            Email Address
          </label>
          <input
            id="reg-email"
            type="email"
            name="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-describedby={state.fieldErrors?.email ? "reg-email-err" : undefined}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
            placeholder="you@example.com"
          />
          {state.fieldErrors?.email && (
            <p id="reg-email-err" role="alert" className="mt-1 text-xs text-red-600">
              {state.fieldErrors.email[0]}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="reg-password" className="mb-1.5 block text-sm font-medium text-slate-700">
            Password
          </label>
          <input
            id="reg-password"
            type="password"
            name="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-describedby={state.fieldErrors?.password ? "reg-password-err" : undefined}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
            placeholder="At least 6 characters"
          />
          {state.fieldErrors?.password && (
            <p id="reg-password-err" role="alert" className="mt-1 text-xs text-red-600">
              {state.fieldErrors.password[0]}
            </p>
          )}
        </div>

        {state.message && !state.success && (
          <div role="alert" className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
            {state.message}
          </div>
        )}

        <button
          type="submit"
          disabled={isPending || autoLoggingIn}
          className="w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
        >
          {isPending || autoLoggingIn ? "Creating account..." : "Create Account"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-indigo-600 hover:underline">
          Login
        </Link>
      </p>
    </div>
  );
}
