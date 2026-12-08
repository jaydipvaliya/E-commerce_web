import Link from "next/link";

export default function AdminOrderNotFound() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center space-y-3">
      <h1 className="text-xl font-bold text-slate-900">Order Not Found</h1>
      <Link
        href="/admin/orders"
        className="inline-block rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white"
      >
        Back to Orders
      </Link>
    </div>
  );
}
