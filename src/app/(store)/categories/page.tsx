import Link from "next/link";
import { getFilterMetadata } from "@/lib/services/product.service";

export const revalidate = 60;

export default async function CategoriesPage() {
  let categories: Awaited<ReturnType<typeof getFilterMetadata>>["categories"] = [];
  try {
    const meta = await getFilterMetadata();
    categories = meta.categories;
  } catch {
    // Allow build when DB is unavailable
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Browse Categories</h1>
        <p className="mt-1 text-sm text-slate-500">
          Explore products organized by department and subcategory.
        </p>
      </div>

      {categories.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          No categories available yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {categories.map((cat) => (
            <div
              key={cat.category}
              className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <Link
                  href={`/categories/${encodeURIComponent(cat.category)}`}
                  className="text-xl font-bold capitalize text-slate-900 hover:text-indigo-600"
                >
                  {cat.category}
                </Link>
                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                  {cat.count}
                </span>
              </div>

              <ul className="space-y-2 border-t border-slate-100 pt-3">
                {cat.subCategories.map((sub) => (
                  <li key={sub.name}>
                    <Link
                      href={`/categories/${encodeURIComponent(cat.category)}/${encodeURIComponent(
                        sub.name
                      )}`}
                      className="flex items-center justify-between rounded-lg px-2.5 py-1.5 text-sm capitalize text-slate-700 hover:bg-slate-50 hover:text-indigo-600"
                    >
                      <span>{sub.name}</span>
                      <span className="text-xs text-slate-400">{sub.count}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
