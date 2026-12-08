import { Suspense } from "react";
import { getFilterMetadata } from "@/lib/services/product.service";
import ProductFiltersSidebar from "@/components/store/ProductFiltersSidebar";

export default async function ProductsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let meta: Awaited<ReturnType<typeof getFilterMetadata>> = {
    categories: [],
    brands: [],
  };
  try {
    meta = await getFilterMetadata();
  } catch {
    // Allow build when DB is unavailable
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-8 lg:flex-row">
        <Suspense fallback={<div className="w-64 shrink-0 text-sm text-slate-400">Loading filters...</div>}>
          <ProductFiltersSidebar categories={meta.categories} brands={meta.brands} />
        </Suspense>
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
