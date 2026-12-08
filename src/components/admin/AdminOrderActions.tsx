"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  getAllowedNextTransitions,
  type OrderStatus,
  type TransitionRule,
} from "@/lib/order-status";
import { adminUpdateOrderStatusAction } from "@/actions/order.actions";

export default function AdminOrderActions({
  orderId,
  status,
}: {
  orderId: string;
  status: OrderStatus;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [promptRule, setPromptRule] = useState<TransitionRule | null>(null);
  const [reason, setReason] = useState("");
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const allowed = getAllowedNextTransitions(status, "ADMIN");

  function executeTransition(targetStatus: OrderStatus, note?: string) {
    setFeedback(null);
    startTransition(async () => {
      const res = await adminUpdateOrderStatusAction(orderId, targetStatus, note);
      if (!res.success) {
        setFeedback({ ok: false, msg: res.message });
        return;
      }
      setPromptRule(null);
      setReason("");
      setFeedback({ ok: true, msg: res.message });
      router.refresh();
    });
  }

  function handleButtonClick(rule: TransitionRule) {
    if (rule.requiresReason) {
      setPromptRule(rule);
      setFeedback(null);
      return;
    }
    if (!confirm(`${rule.label}?`)) return;
    executeTransition(rule.to);
  }

  function handleReasonSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!promptRule) return;
    executeTransition(promptRule.to, reason);
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
      <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
        Order Actions
      </h2>

      {allowed.length === 0 ? (
        <p className="text-sm text-slate-500">
          This order is in a terminal state (<strong>{status}</strong>). No further transitions are allowed.
        </p>
      ) : (
        <div className="flex flex-wrap gap-3">
          {allowed.map((rule) => (
            <button
              key={rule.to}
              type="button"
              disabled={pending}
              onClick={() => handleButtonClick(rule)}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition disabled:opacity-50 ${
                rule.tone === "danger"
                  ? "border border-red-300 bg-red-50 text-red-700 hover:bg-red-100"
                  : "bg-indigo-600 text-white hover:bg-indigo-700"
              }`}
            >
              {rule.label}
            </button>
          ))}
        </div>
      )}

      {promptRule && (
        <form onSubmit={handleReasonSubmit} className="space-y-3 border-t border-slate-100 pt-4">
          <label htmlFor="admin-reason" className="block text-sm font-medium text-slate-700">
            Reason for &ldquo;{promptRule.label}&rdquo;
          </label>
          <textarea
            id="admin-reason"
            rows={2}
            required
            minLength={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Enter a short note or reason..."
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={pending}
              className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {pending ? "Updating..." : "Confirm"}
            </button>
            <button
              type="button"
              onClick={() => setPromptRule(null)}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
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
