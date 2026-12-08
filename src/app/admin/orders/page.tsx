import Link from "next/link";
import { listAdminOrders } from "@/lib/services/order.service";
import { formatPrice } from "@/lib/pricing";
import { OrderStatusBadge } from "@/components/orders/OrderStatusTimeline";

export const dynamic = "force-dynamic";

const STATUS_TABS = [
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "RETURN_REQUESTED",
  "RETURNED",
  "CANCELLED",
  "REJECTED",
  "ALL",
];

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; search?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const activeStatus = sp.status || "PENDING";
  const page = Math.max(1, Number(sp.page) || 1);

  const result = await listAdminOrders({
    status: activeStatus,
    search: sp.search,
    page,
    limit: 15,
  });

  function buildHref(nextStatus: string, nextPage = 1) {
    const params = new URLSearchParams();
    params.set("status", nextStatus);
    if (sp.search) params.set("search", sp.search);
    if (nextPage > 1) params.set("page", String(nextPage));
    return `/admin/orders?${params.toString()}`;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Orders</h1>
          <p className="text-sm text-slate-500">
            Review and transition customer orders through allowed states.
          </p>
        </div>

        <form action="/admin/orders" method="get" className="flex gap-2">
          <input type="hidden" name="status" value={activeStatus} />
          <label htmlFor="admin-order-search" className="sr-only">
            Search order number or customer email
          </label>
          <input
            id="admin-order-search"
            name="search"
            defaultValue={sp.search || ""}
            placeholder="Order # or email..."
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
          />
          <button
            type="submit"
            className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Search
          </button>
        </form>
      </div>

      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((tab) => (
          <Link
            key={tab}
            href={buildHref(tab, 1)}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
              activeStatus === tab
                ? "bg-indigo-600 text-white"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            {tab.replace("_", " ")}
          </Link>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {result.orders.length === 0 ? (
          <p className="p-10 text-center text-sm text-slate-500">
            No orders match this status or search query.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Order #</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Items</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {result.orders.map((order) => {
                  const customer =
                    typeof order.user === "object"
                      ? `${order.user.name} (${order.user.email})`
                      : "Customer";
                  return (
                    <tr key={order._id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-semibold">
                        <Link
                          href={`/admin/orders/${order._id}`}
                          className="text-indigo-600 hover:underline"
                        >
                          {order.orderNumber}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-slate-700">{customer}</td>
                      <td className="px-4 py-3 text-slate-500">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {order.items.reduce((s, i) => s + i.quantity, 0)}
                      </td>
                      <td className="px-4 py-3 font-bold text-slate-900">
                        {formatPrice(order.total)}
                      </td>
                      <td className="px-4 py-3">
                        <OrderStatusBadge status={order.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {result.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          {page > 1 && (
            <Link
              href={buildHref(activeStatus, page - 1)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
            >
              Previous
            </Link>
          )}
          <span className="text-sm text-slate-600">
            Page {result.page} of {result.totalPages}
          </span>
          {page < result.totalPages && (
            <Link
              href={buildHref(activeStatus, page + 1)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
            >
              Next
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
