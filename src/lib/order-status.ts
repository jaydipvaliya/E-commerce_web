export const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REJECTED",
  "RETURN_REQUESTED",
  "RETURNED",
  "RETURN_REJECTED",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];
export type ActorRole = "USER" | "ADMIN";

export const RETURN_WINDOW_DAYS = 7;

export interface TransitionRule {
  to: OrderStatus;
  allowedActors: ActorRole[];
  requiresReason: boolean;
  label: string;
  tone: "primary" | "danger" | "neutral";
}

export const ORDER_TRANSITIONS: Record<OrderStatus, TransitionRule[]> = {
  PENDING: [
    { to: "CONFIRMED", allowedActors: ["ADMIN"], requiresReason: false, label: "Confirm Order", tone: "primary" },
    { to: "REJECTED", allowedActors: ["ADMIN"], requiresReason: true, label: "Reject Order", tone: "danger" },
    { to: "CANCELLED", allowedActors: ["USER", "ADMIN"], requiresReason: true, label: "Cancel Order", tone: "danger" },
  ],
  CONFIRMED: [
    { to: "SHIPPED", allowedActors: ["ADMIN"], requiresReason: false, label: "Mark Shipped", tone: "primary" },
    { to: "REJECTED", allowedActors: ["ADMIN"], requiresReason: true, label: "Reject Order", tone: "danger" },
    { to: "CANCELLED", allowedActors: ["USER", "ADMIN"], requiresReason: true, label: "Cancel Order", tone: "danger" },
  ],
  SHIPPED: [
    { to: "DELIVERED", allowedActors: ["ADMIN"], requiresReason: false, label: "Mark Delivered", tone: "primary" },
  ],
  DELIVERED: [
    { to: "RETURN_REQUESTED", allowedActors: ["USER"], requiresReason: true, label: "Request Return", tone: "danger" },
  ],
  RETURN_REQUESTED: [
    { to: "RETURNED", allowedActors: ["ADMIN"], requiresReason: true, label: "Approve Return", tone: "primary" },
    { to: "RETURN_REJECTED", allowedActors: ["ADMIN"], requiresReason: true, label: "Reject Return", tone: "danger" },
  ],
  CANCELLED: [],
  REJECTED: [],
  RETURNED: [],
  RETURN_REJECTED: [],
};

export const TERMINAL_STATUSES: ReadonlySet<OrderStatus> = new Set([
  "CANCELLED",
  "REJECTED",
  "RETURNED",
  "RETURN_REJECTED",
]);

export const STOCK_RESTORE_STATUSES: ReadonlySet<OrderStatus> = new Set([
  "CANCELLED",
  "REJECTED",
  "RETURNED",
]);

export function isWithinReturnWindow(deliveredAt?: Date | string | null, now = new Date()): boolean {
  if (!deliveredAt) return false;
  const deliveredDate = deliveredAt instanceof Date ? deliveredAt : new Date(deliveredAt);
  if (Number.isNaN(deliveredDate.getTime())) return false;
  const diffMs = now.getTime() - deliveredDate.getTime();
  return diffMs >= 0 && diffMs <= RETURN_WINDOW_DAYS * 24 * 60 * 60 * 1000;
}

export function getAllowedNextTransitions(
  currentStatus: OrderStatus,
  actorRole: ActorRole,
  deliveredAt?: Date | string | null,
  now = new Date()
): TransitionRule[] {
  const rules = ORDER_TRANSITIONS[currentStatus] ?? [];
  return rules.filter((rule) => {
    if (!rule.allowedActors.includes(actorRole)) return false;
    if (currentStatus === "DELIVERED" && rule.to === "RETURN_REQUESTED") {
      return isWithinReturnWindow(deliveredAt, now);
    }
    return true;
  });
}

export function validateTransition(
  currentStatus: OrderStatus,
  targetStatus: OrderStatus,
  actorRole: ActorRole,
  options?: { reason?: string; deliveredAt?: Date | string | null; now?: Date }
): { ok: true; rule: TransitionRule } | { ok: false; error: string } {
  const rules = ORDER_TRANSITIONS[currentStatus] ?? [];
  const rule = rules.find((r) => r.to === targetStatus);
  if (!rule) {
    return {
      ok: false,
      error: `Transition from ${currentStatus} to ${targetStatus} is not allowed.`,
    };
  }
  if (!rule.allowedActors.includes(actorRole)) {
    return {
      ok: false,
      error: `${actorRole} is not permitted to change order from ${currentStatus} to ${targetStatus}.`,
    };
  }
  if (currentStatus === "DELIVERED" && targetStatus === "RETURN_REQUESTED") {
    if (!isWithinReturnWindow(options?.deliveredAt, options?.now)) {
      return {
        ok: false,
        error: `Return window of ${RETURN_WINDOW_DAYS} days after delivery has expired.`,
      };
    }
  }
  if (rule.requiresReason && (!options?.reason || options.reason.trim().length < 3)) {
    return {
      ok: false,
      error: "A short reason (at least 3 characters) is required for this action.",
    };
  }
  return { ok: true, rule };
}

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; badgeClass: string }
> = {
  PENDING: { label: "Pending", badgeClass: "bg-amber-100 text-amber-800 border-amber-200" },
  CONFIRMED: { label: "Confirmed", badgeClass: "bg-blue-100 text-blue-800 border-blue-200" },
  SHIPPED: { label: "Shipped", badgeClass: "bg-indigo-100 text-indigo-800 border-indigo-200" },
  DELIVERED: { label: "Delivered", badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200" },
  CANCELLED: { label: "Cancelled", badgeClass: "bg-gray-100 text-gray-700 border-gray-200" },
  REJECTED: { label: "Rejected", badgeClass: "bg-red-100 text-red-800 border-red-200" },
  RETURN_REQUESTED: { label: "Return Requested", badgeClass: "bg-orange-100 text-orange-800 border-orange-200" },
  RETURNED: { label: "Returned", badgeClass: "bg-purple-100 text-purple-800 border-purple-200" },
  RETURN_REJECTED: { label: "Return Rejected", badgeClass: "bg-rose-100 text-rose-800 border-rose-200" },
};
