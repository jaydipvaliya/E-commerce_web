import Link from "next/link";
import { listProducts } from "@/lib/services/product.service";
import ProductCard from "@/components/store/ProductCard";

export const revalidate = 60;

export default async function CategorySlugPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const category = decodeURIComponent(slug[0] || "").toLowerCase();
  const subCategory = slug[1] ? decodeURIComponent(slug[1]).toLowerCase() : undefined;

  const { products, total } = await listProducts({
    category,
    subCategory,
    limit: 24,
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-8">
      <div className="space-y-2">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-slate-500 capitalize">
          <Link href="/categories" className="hover:text-slate-900">Categories</Link>
          <span>/</span>
          <Link href={`/categories/${encodeURIComponent(category)}`} className="hover:text-slate-900">
            {category}
          </Link>
          {subCategory && (
            <>
              <span>/</span>
              <span className="font-medium text-slate-800">{subCategory}</span>
            </>
          )}
        </nav>

        <h1 className="text-3xl font-bold capitalize text-slate-900">
          {subCategory ? `${category} — ${subCategory}` : category}
        </h1>
        <p className="text-sm text-slate-500">{total} product{total === 1 ? "" : "s"} found</p>
      </div>

      {products.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <p className="font-semibold text-slate-900">No products in this category yet.</p>
          <Link
            href="/products"
            className="mt-4 inline-block rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Browse All Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
