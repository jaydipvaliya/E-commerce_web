import { ORDER_STATUS_META, type OrderStatus } from "@/lib/order-status";

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const meta = ORDER_STATUS_META[status] ?? {
    label: status,
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}`}
    >
      {meta.label}
    </span>
  );
}

export function OrderStatusTimeline({
  history,
}: {
  history: {
    status: OrderStatus;
    role: string;
    note?: string;
    changedAt: string;
  }[];
}) {
  return (
    <ol className="space-y-4">
      {history.map((entry, idx) => (
        <li key={`${entry.status}-${idx}`} className="relative flex gap-3 pl-4">
          <span className="absolute left-0 top-1.5 h-2.5 w-2.5 rounded-full bg-indigo-600" />
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <OrderStatusBadge status={entry.status} />
              <span className="text-xs text-slate-500">
                by {entry.role} · {new Date(entry.changedAt).toLocaleString()}
              </span>
            </div>
            {entry.note && <p className="text-sm text-slate-600">{entry.note}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}
