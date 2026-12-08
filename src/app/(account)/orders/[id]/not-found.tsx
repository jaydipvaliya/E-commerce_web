import Link from "next/link";

export default function OrderNotFound() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center space-y-3">
      <h1 className="text-2xl font-bold text-slate-900">Order Not Found</h1>
      <p className="text-sm text-slate-500">
        We couldn&apos;t find that order or you don&apos;t have permission to view it.
      </p>
      <Link
        href="/orders"
        className="inline-block rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
      >
        Back to My Orders
      </Link>
    </div>
  );
}
