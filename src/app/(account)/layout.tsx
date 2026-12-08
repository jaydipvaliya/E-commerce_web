import Link from "next/link";
import { headers } from "next/headers";
import { Package, User, Heart, ShoppingBag } from "lucide-react";
import { requireUser } from "@/lib/auth-helpers";

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const hdrs = await headers();
  const currentUrl = hdrs.get("next-url") || "/orders";
  await requireUser(currentUrl);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-8 md:flex-row">
        <aside className="w-full shrink-0 md:w-56">
          <nav
            aria-label="Account navigation"
            className="flex flex-row flex-wrap gap-1 rounded-2xl border border-slate-200 bg-white p-2 md:flex-col"
          >
            <Link
              href="/orders"
              className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              <Package className="h-4 w-4 text-indigo-600" /> My Orders
            </Link>
            <Link
              href="/account"
              className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              <User className="h-4 w-4 text-indigo-600" /> Profile
            </Link>
            <Link
              href="/wishlist"
              className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              <Heart className="h-4 w-4 text-rose-500" /> Wishlist
            </Link>
            <Link
              href="/cart"
              className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              <ShoppingBag className="h-4 w-4 text-slate-500" /> Cart
            </Link>
          </nav>
        </aside>

        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
