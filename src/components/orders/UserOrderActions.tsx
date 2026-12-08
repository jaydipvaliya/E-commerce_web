"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { getAllowedNextTransitions, type OrderStatus } from "@/lib/order-status";
import { cancelOrderAction, requestReturnAction } from "@/actions/order.actions";

export default function UserOrderActions({
  orderId,
  status,
  deliveredAt,
}: {
  orderId: string;
  status: OrderStatus;
  deliveredAt?: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [activeTarget, setActiveTarget] = useState<OrderStatus | null>(null);
  const [reason, setReason] = useState("");
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const allowed = getAllowedNextTransitions(status, "USER", deliveredAt);
  if (allowed.length === 0) return null;

  function handleConfirm(e: React.FormEvent) {
    e.preventDefault();
    if (!activeTarget) return;
    setFeedback(null);

    startTransition(async () => {
      const res =
        activeTarget === "CANCELLED"
          ? await cancelOrderAction(orderId, reason)
          : await requestReturnAction(orderId, reason);

      if (!res.success) {
        setFeedback({ ok: false, msg: res.message });
        return;
      }

      setActiveTarget(null);
      setReason("");
      setFeedback({ ok: true, msg: res.message });
      router.refresh();
    });
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        {allowed.map((rule) => (
          <button
            key={rule.to}
            type="button"
            disabled={pending}
            onClick={() => {
              setActiveTarget(rule.to);
              setFeedback(null);
            }}
            className="rounded-xl border border-red-300 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
          >
            {rule.label}
          </button>
        ))}
      </div>

      {activeTarget && (
        <form onSubmit={handleConfirm} className="space-y-3 border-t border-slate-100 pt-4">
          <label htmlFor="order-action-reason" className="block text-sm font-medium text-slate-700">
            {activeTarget === "CANCELLED"
              ? "Reason for cancelling this order"
              : "Reason for requesting a return"}
          </label>
          <textarea
            id="order-action-reason"
            rows={2}
            required
            minLength={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Enter a short reason..."
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
          />
          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={pending}
              className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
            >
              {pending ? "Processing..." : "Confirm"}
            </button>
            <button
              type="button"
              onClick={() => setActiveTarget(null)}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Back
            </button>
          </div>
        </form>
      )}

      {feedback && (
        <p
          role="alert"
          className={`text-sm font-medium ${feedback.ok ? "text-emerald-600" : "text-red-600"}`}
        >
          {feedback.msg}
        </p>
      )}
    </div>
  );
}
