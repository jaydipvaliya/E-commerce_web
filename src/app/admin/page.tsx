import { Suspense } from "react";
import Link from "next/link";
import { getAdminDashboardStats } from "@/lib/services/stats.service";
import { formatPrice } from "@/lib/pricing";
import { OrderStatusBadge } from "@/components/orders/OrderStatusTimeline";

export const dynamic = "force-dynamic";

async function DashboardOverview() {
  const stats = await getAdminDashboardStats();
  const maxDayAmount = Math.max(1, ...stats.last7Days.map((d) => Math.abs(d.amount)));

  const orderCards = [
    { label: "Total Orders", value: stats.ordersSummary.total, tone: "text-slate-900" },
    { label: "Pending", value: stats.ordersSummary.pending, tone: "text-amber-600" },
    { label: "In Progress", value: stats.ordersSummary.inProgress, tone: "text-indigo-600" },
    { label: "Delivered", value: stats.ordersSummary.delivered, tone: "text-emerald-600" },
    { label: "Cancelled / Rejected", value: stats.ordersSummary.cancelledOrRejected, tone: "text-red-600" },
    { label: "Return Requests", value: stats.ordersSummary.returnRequested, tone: "text-orange-600" },
  ];

  const revenueCards = [
    { label: "Today's Revenue", value: stats.revenueSummary.today },
    { label: "Yesterday's Revenue", value: stats.revenueSummary.yesterday },
    { label: "This Week", value: stats.revenueSummary.thisWeek },
    { label: "Last Week", value: stats.revenueSummary.lastWeek },
    { label: "This Month", value: stats.revenueSummary.thisMonth },
    { label: "Total Net Revenue", value: stats.revenueSummary.allTime },
  ];

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
          Order Statistics
        </h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {orderCards.map((card) => (
            <div key={card.label} className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-medium text-slate-500">{card.label}</p>
              <p className={`mt-2 text-2xl font-extrabold ${card.tone}`}>{card.value}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            Revenue Ledger (COD Delivered − Returned)
          </h2>
          <div className="text-xs text-slate-500">
            Active Products: <strong>{stats.totalProducts}</strong> · Customers:{" "}
            <strong>{stats.totalCustomers}</strong>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {revenueCards.map((card) => (
            <div key={card.label} className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-medium text-slate-500">{card.label}</p>
              <p className="mt-2 text-xl font-extrabold text-slate-900">
                {formatPrice(card.value)}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
        <h2 className="text-base font-bold text-slate-900">Last 7 Days Net Revenue</h2>
        <div className="grid grid-cols-7 gap-3 items-end h-36 pt-4">
          {stats.last7Days.map((day) => {
            const pct = Math.max(6, Math.round((Math.max(0, day.amount) / maxDayAmount) * 100));
            return (
              <div key={day.date} className="flex flex-col items-center gap-1.5 h-full justify-end">
                <span className="text-[11px] font-medium text-slate-600">
                  {formatPrice(day.amount)}
                </span>
                <div
                  style={{ height: `${pct}%` }}
                  className={`w-full max-w-[40px] rounded-t-lg ${
                    day.amount < 0 ? "bg-red-400" : "bg-indigo-600"
                  }`}
                />
                <span className="text-[11px] text-slate-400">{day.date.slice(5)}</span>
              </div>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Recent Orders</h2>
            <Link href="/admin/orders" className="text-xs font-semibold text-indigo-600 hover:underline">
              View all orders
            </Link>
          </div>
          {stats.recentOrders.length === 0 ? (
            <p className="text-sm text-slate-500">No orders yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-100 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="py-2 pr-3">Order</th>
                    <th className="py-2 pr-3">Customer</th>
                    <th className="py-2 pr-3">Total</th>
                    <th className="py-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stats.recentOrders.map((order) => {
                    const customerName =
                      typeof order.user === "object" ? order.user.name : "Customer";
                    return (
                      <tr key={order._id}>
                        <td className="py-2.5 pr-3 font-medium">
                          <Link
                            href={`/admin/orders/${order._id}`}
                            className="text-indigo-600 hover:underline"
                          >
                            {order.orderNumber}
                          </Link>
                        </td>
                        <td className="py-2.5 pr-3 text-slate-600">{customerName}</td>
                        <td className="py-2.5 pr-3 font-semibold">{formatPrice(order.total)}</td>
                        <td className="py-2.5">
                          <OrderStatusBadge status={order.status} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Low Stock (≤ 5)</h2>
            <Link href="/admin/products" className="text-xs font-semibold text-indigo-600 hover:underline">
              Manage
            </Link>
          </div>
          {stats.lowStockProducts.length === 0 ? (
            <p className="text-sm text-slate-500">All active products are well stocked.</p>
          ) : (
            <ul className="divide-y divide-slate-100 text-sm">
              {stats.lowStockProducts.map((p) => (
                <li key={p._id} className="py-2.5 flex items-center justify-between gap-2">
                  <Link
                    href={`/admin/products/${p._id}/edit`}
                    className="truncate font-medium text-slate-800 hover:text-indigo-600"
                  >
                    {p.name}
                  </Link>
                  <span className="shrink-0 rounded-full bg-red-50 px-2 py-0.5 text-xs font-bold text-red-700">
                    {p.stock} left
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-sm text-slate-500">Live order counts, revenue ledger, and inventory alerts.</p>
      </div>

      <Suspense
        fallback={
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="h-32 animate-pulse rounded-2xl bg-white" />
            <div className="h-32 animate-pulse rounded-2xl bg-white" />
            <div className="h-32 animate-pulse rounded-2xl bg-white" />
          </div>
        }
      >
        <DashboardOverview />
      </Suspense>
    </div>
  );
}
