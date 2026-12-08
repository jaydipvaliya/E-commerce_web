"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, Trash2 } from "lucide-react";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import { formatPrice } from "@/lib/pricing";
import type { ProductDTO } from "@/types";

export default function WishlistPage() {
  const productIds = useWishlistStore((s) => s.productIds);
  const hasHydrated = useWishlistStore((s) => s.hasHydrated);
  const remove = useWishlistStore((s) => s.remove);

  const [allProducts, setAllProducts] = useState<ProductDTO[]>([]);
  const [fetched, setFetched] = useState(false);

  useEffect(() => {
    if (!hasHydrated || productIds.length === 0) return;

    let cancelled = false;
    fetch("/api/products?limit=48")
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled && Array.isArray(data.products)) {
          setAllProducts(data.products);
        }
      })
      .finally(() => {
        if (!cancelled) setFetched(true);
      });

    return () => {
      cancelled = true;
    };
  }, [hasHydrated, productIds.length]);

  const products = allProducts.filter((p) => productIds.includes(p._id));
  const loading = !hasHydrated || (productIds.length > 0 && !fetched);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Wishlist</h1>
        <p className="text-sm text-slate-500">Products you saved for later.</p>
      </div>

      {!hasHydrated || loading ? (
        <div className="h-40 animate-pulse rounded-2xl border border-slate-200 bg-white" />
      ) : products.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center space-y-3">
          <Heart className="mx-auto h-10 w-10 text-slate-300" />
          <p className="font-semibold text-slate-900">Your wishlist is empty.</p>
          <Link
            href="/products"
            className="inline-block rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {products.map((product) => (
            <div
              key={product._id}
              className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4"
            >
              <Link
                href={`/products/${product._id}`}
                className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-100"
              >
                <Image
                  src={product.images[0] || "/images/logo.webp"}
                  alt={product.name}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </Link>
              <div className="min-w-0 flex-1">
                <Link
                  href={`/products/${product._id}`}
                  className="line-clamp-1 font-semibold text-slate-900 hover:text-indigo-600"
                >
                  {product.name}
                </Link>
                <p className="text-sm font-bold text-slate-800">{formatPrice(product.price)}</p>
              </div>
              <button
                type="button"
                aria-label={`Remove ${product.name} from wishlist`}
                onClick={() => remove(product._id)}
                className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
