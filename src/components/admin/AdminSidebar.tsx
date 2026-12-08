"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  MessageSquare,
  Store,
  LogOut,
} from "lucide-react";
import { useCartStore } from "@/lib/stores/cart.store";

const LINKS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/reviews", label: "Reviews", icon: MessageSquare },
];

export default function AdminSidebar({ adminName }: { adminName: string }) {
  const pathname = usePathname();
  const clearCart = useCartStore((s) => s.clearCart);

  async function handleLogout() {
    clearCart();
    sessionStorage.removeItem("shopkart-cart-synced-user");
    await signOut({ callbackUrl: "/" });
  }

  return (
    <aside className="flex w-full shrink-0 flex-col bg-slate-900 text-slate-200 md:min-h-screen md:w-64">
      <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
        <div>
          <p className="text-base font-bold tracking-tight text-white">ShopKart Admin</p>
          <p className="text-xs text-slate-400">Operations Console</p>
        </div>
      </div>

      <nav aria-label="Admin navigation" className="flex flex-row flex-wrap gap-1 p-3 md:flex-1 md:flex-col">
        {LINKS.map((link) => {
          const Icon = link.icon;
          const active = link.exact
            ? pathname === link.href
            : pathname.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                active
                  ? "bg-indigo-600 text-white"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4" />
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-800 p-3 space-y-1">
        <p className="px-3 py-1 text-xs text-slate-400 truncate">Signed in as {adminName}</p>
        <Link
          href="/"
          className="flex items-center gap-3 rounded-xl px-3.5 py-2 text-sm text-slate-300 hover:bg-slate-800 hover:text-white"
        >
          <Store className="h-4 w-4" /> Storefront
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2 text-left text-sm text-red-400 hover:bg-slate-800 hover:text-red-300"
        >
          <LogOut className="h-4 w-4" /> Logout
        </button>
      </div>
    </aside>
  );
}
