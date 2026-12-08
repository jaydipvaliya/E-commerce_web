"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal, X } from "lucide-react";

interface CategoryEntry {
  category: string;
  count: number;
  subCategories: { name: string; count: number }[];
}

interface ProductFiltersSidebarProps {
  categories: CategoryEntry[];
  brands: string[];
}

export default function ProductFiltersSidebar({
  categories,
  brands,
}: ProductFiltersSidebarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const activeCategory = searchParams.get("category") || "";
  const activeSubCategory = searchParams.get("subCategory") || "";
  const activeBrand = searchParams.get("brand") || "";
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");
  const [mobileOpen, setMobileOpen] = useState(false);

  function pushParams(updates: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [k, v] of Object.entries(updates)) {
      if (v === null || v === "") params.delete(k);
      else params.set(k, v);
    }
    params.delete("page");
    const target = pathname.startsWith("/products/") ? "/products" : pathname;
    const qs = params.toString();
    router.push(qs ? `${target}?${qs}` : target);
  }

  function applyPriceFilter(e: React.FormEvent) {
    e.preventDefault();
    pushParams({ minPrice: minPrice.trim() || null, maxPrice: maxPrice.trim() || null });
  }

  function clearAll() {
    setMinPrice("");
    setMaxPrice("");
    router.push("/products");
  }

  const content = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">Filters</h2>
        {(activeCategory || activeSubCategory || activeBrand || minPrice || maxPrice) && (
          <button
            type="button"
            onClick={clearAll}
            className="text-xs font-medium text-indigo-600 hover:underline"
          >
            Reset all
          </button>
        )}
      </div>

      <div>
        <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Categories
        </h3>
        <ul className="space-y-1.5 text-sm">
          <li>
            <button
              type="button"
              onClick={() => pushParams({ category: null, subCategory: null })}
              className={`w-full rounded-lg px-2.5 py-1.5 text-left capitalize transition ${
                !activeCategory
                  ? "bg-indigo-50 font-semibold text-indigo-700"
                  : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              All Products
            </button>
          </li>
          {categories.map((cat) => {
            const isCatActive = activeCategory === cat.category;
            return (
              <li key={cat.category}>
                <button
                  type="button"
                  onClick={() => pushParams({ category: cat.category, subCategory: null })}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left capitalize transition ${
                    isCatActive && !activeSubCategory
                      ? "bg-indigo-50 font-semibold text-indigo-700"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <span>{cat.category}</span>
                  <span className="text-xs text-slate-400">{cat.count}</span>
                </button>
                <ul className="ml-3 mt-1 space-y-1 border-l border-slate-200 pl-2.5">
                  {cat.subCategories.map((sub) => {
                    const isSubActive = isCatActive && activeSubCategory === sub.name;
                    return (
                      <li key={sub.name}>
                        <Link
                          href={`/products?category=${encodeURIComponent(
                            cat.category
                          )}&subCategory=${encodeURIComponent(sub.name)}`}
                          className={`flex items-center justify-between rounded-md px-2 py-1 text-xs capitalize transition ${
                            isSubActive
                              ? "bg-indigo-50 font-semibold text-indigo-700"
                              : "text-slate-600 hover:bg-slate-100"
                          }`}
                        >
                          <span>{sub.name}</span>
                          <span className="text-slate-400">{sub.count}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </li>
            );
          })}
        </ul>
      </div>

      <div>
        <label
          htmlFor="filter-brand"
          className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500"
        >
          Brand
        </label>
        <select
          id="filter-brand"
          value={activeBrand}
          onChange={(e) => pushParams({ brand: e.target.value || null })}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-indigo-500"
        >
          <option value="">All Brands</option>
          {brands.map((brand) => (
            <option key={brand} value={brand}>
              {brand}
            </option>
          ))}
        </select>
      </div>

      <form onSubmit={applyPriceFilter} className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Price Range (₹)
        </p>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="min-price" className="sr-only">
              Minimum price
            </label>
            <input
              id="min-price"
              type="number"
              min={0}
              placeholder="Min"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label htmlFor="max-price" className="sr-only">
              Maximum price
            </label>
            <input
              id="max-price"
              type="number"
              min={0}
              placeholder="Max"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm outline-none focus:border-indigo-500"
            />
          </div>
        </div>
        <button
          type="submit"
          className="w-full rounded-lg border border-slate-300 bg-white py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          Apply Price
        </button>
      </form>
    </div>
  );

  return (
    <>
      <div className="lg:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <SlidersHorizontal className="h-4 w-4" />}
          {mobileOpen ? "Hide Filters" : "Show Filters"}
        </button>
        {mobileOpen && (
          <div className="mt-3 rounded-2xl border border-slate-200 bg-white p-4">
            {content}
          </div>
        )}
      </div>

      <aside className="hidden lg:block w-64 shrink-0">
        <div className="sticky top-20 rounded-2xl border border-slate-200 bg-white p-5">
          {content}
        </div>
      </aside>
    </>
  );
}
