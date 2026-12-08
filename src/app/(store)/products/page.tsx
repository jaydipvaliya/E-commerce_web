import Link from "next/link";
import { Suspense } from "react";
import { listProducts } from "@/lib/services/product.service";
import ProductCard from "@/components/store/ProductCard";
import ProductsSortSearch from "@/components/store/ProductsSortSearch";

export const revalidate = 60;

type SearchParams = Promise<{
  search?: string;
  page?: string;
  sort?: string;
  category?: string;
  subCategory?: string;
  brand?: string;
  minPrice?: string;
  maxPrice?: string;
}>;

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);

  const result = await listProducts({
    search: sp.search,
    category: sp.category,
    subCategory: sp.subCategory,
    brand: sp.brand,
    minPrice: sp.minPrice ? Number(sp.minPrice) : undefined,
    maxPrice: sp.maxPrice ? Number(sp.maxPrice) : undefined,
    sort: sp.sort || "newest",
    page,
    limit: 12,
  });

  function buildPageHref(nextPage: number) {
    const params = new URLSearchParams();
    if (sp.search) params.set("search", sp.search);
    if (sp.sort) params.set("sort", sp.sort);
    if (sp.category) params.set("category", sp.category);
    if (sp.subCategory) params.set("subCategory", sp.subCategory);
    if (sp.brand) params.set("brand", sp.brand);
    if (sp.minPrice) params.set("minPrice", sp.minPrice);
    if (sp.maxPrice) params.set("maxPrice", sp.maxPrice);
    params.set("page", String(nextPage));
    return `/products?${params.toString()}`;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 capitalize">
            {sp.subCategory
              ? `${sp.category} / ${sp.subCategory}`
              : sp.category
              ? sp.category
              : "All Products"}
          </h1>
          <p className="text-sm text-slate-500">
            Showing {result.products.length} of {result.total} products
          </p>
        </div>
      </div>

      <Suspense fallback={null}>
        <ProductsSortSearch />
      </Suspense>

      {result.products.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <p className="text-base font-semibold text-slate-900">No matching products found.</p>
          <p className="mt-1 text-sm text-slate-500">
            Try clearing your search or adjusting the sidebar filters.
          </p>
          <Link
            href="/products"
            className="mt-4 inline-block rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            View All Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {result.products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}

      {result.totalPages > 1 && (
        <nav aria-label="Pagination" className="flex items-center justify-center gap-2 pt-4">
          {page > 1 && (
            <Link
              href={buildPageHref(page - 1)}
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Previous
            </Link>
          )}
          <span className="px-3 text-sm text-slate-600">
            Page {result.page} of {result.totalPages}
          </span>
          {page < result.totalPages && (
            <Link
              href={buildPageHref(page + 1)}
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Next
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}
