import Link from "next/link";
import { ArrowRight, ShieldCheck, Truck, RefreshCw } from "lucide-react";
import { getFilterMetadata, listProducts } from "@/lib/services/product.service";
import ProductCard from "@/components/store/ProductCard";

export const revalidate = 60;

export default async function HomePage() {
  let featured = [] as Awaited<ReturnType<typeof listProducts>>["products"];
  let arrivals = [] as Awaited<ReturnType<typeof listProducts>>["products"];
  let categories = [] as Awaited<ReturnType<typeof getFilterMetadata>>["categories"];

  try {
    const [featuredRes, arrivalsRes, meta] = await Promise.all([
      listProducts({ featuredOnly: true, limit: 4 }),
      listProducts({ sort: "newest", limit: 4 }),
      getFilterMetadata(),
    ]);
    featured = featuredRes.products;
    arrivals = arrivalsRes.products;
    categories = meta.categories;
  } catch {
    // Allow static build when DB is not connected locally
  }

  return (
    <div className="space-y-16 pb-16">
      <section className="bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
          <div className="max-w-2xl space-y-6">
            <span className="inline-block rounded-full bg-indigo-500/20 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-indigo-200">
              Cash on Delivery · 7-Day Returns
            </span>
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
              Everyday tech, fashion, and home essentials built to last.
            </h1>
            <p className="text-base text-slate-300 sm:text-lg">
              Shop curated gear with real-time stock, verified buyer reviews, and hassle-free order tracking from checkout to delivery.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-400"
              >
                Shop All Products <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/categories"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/60 px-6 py-3 text-sm font-semibold text-slate-100 transition hover:bg-slate-800"
              >
                Browse Categories
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-5">
            <Truck className="h-6 w-6 shrink-0 text-indigo-600" />
            <div>
              <h2 className="font-semibold text-slate-900">Free Shipping Above ₹999</h2>
              <p className="mt-1 text-xs text-slate-500">Fast dispatch with Cash on Delivery available.</p>
            </div>
          </div>
          <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-5">
            <RefreshCw className="h-6 w-6 shrink-0 text-indigo-600" />
            <div>
              <h2 className="font-semibold text-slate-900">7-Day Easy Returns</h2>
              <p className="mt-1 text-xs text-slate-500">Request a return directly from your order timeline.</p>
            </div>
          </div>
          <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-5">
            <ShieldCheck className="h-6 w-6 shrink-0 text-indigo-600" />
            <div>
              <h2 className="font-semibold text-slate-900">Verified Buyer Reviews</h2>
              <p className="mt-1 text-xs text-slate-500">Ratings only from customers who received the item.</p>
            </div>
          </div>
        </div>
      </section>

      {categories.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-slate-900">Shop by Category</h2>
            <Link href="/categories" className="text-sm font-semibold text-indigo-600 hover:underline">
              View all
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {categories.map((cat) => (
              <Link
                key={cat.category}
                href={`/categories/${encodeURIComponent(cat.category)}`}
                className="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-indigo-300 hover:shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold capitalize text-slate-900 group-hover:text-indigo-600">
                    {cat.category}
                  </h3>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                    {cat.count} items
                  </span>
                </div>
                <p className="mt-2 text-xs capitalize text-slate-500">
                  {cat.subCategories.map((s) => s.name).join(" · ")}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {featured.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-slate-900">Featured Products</h2>
            <Link href="/products" className="text-sm font-semibold text-indigo-600 hover:underline">
              Explore all
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </section>
      )}

      {arrivals.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-slate-900">New Arrivals</h2>
            <Link href="/products?sort=newest" className="text-sm font-semibold text-indigo-600 hover:underline">
              See newest
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {arrivals.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
