import Link from "next/link";

export default function ProductNotFound() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
      <h1 className="text-2xl font-bold text-slate-900">Product Not Found</h1>
      <p className="mt-2 text-sm text-slate-500">
        The product you are looking for does not exist or is no longer available.
      </p>
      <Link
        href="/products"
        className="mt-5 inline-block rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
      >
        Browse Products
      </Link>
    </div>
  );
}
