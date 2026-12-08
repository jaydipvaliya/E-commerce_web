"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, ShoppingBag, Star } from "lucide-react";
import { formatPrice } from "@/lib/pricing";
import { useCartActions } from "@/hooks/useCartActions";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import type { ProductDTO } from "@/types";

export default function ProductCard({ product }: { product: ProductDTO }) {
  const { addItem } = useCartActions();
  const wishlistIds = useWishlistStore((s) => s.productIds);
  const wishlistHydrated = useWishlistStore((s) => s.hasHydrated);
  const toggleWishlist = useWishlistStore((s) => s.toggle);
  const [adding, setAdding] = useState(false);

  const isWishlisted = wishlistHydrated && wishlistIds.includes(product._id);
  const imageSrc = product.images[0] || "/images/logo.webp";
  const defaultVariant = product.variants[0] || "Standard";

  async function handleQuickAdd() {
    if (product.stock <= 0 || adding) return;
    setAdding(true);
    try {
      await addItem({
        productId: product._id,
        name: product.name,
        price: product.price,
        image: imageSrc,
        variant: defaultVariant,
        quantity: 1,
        stock: product.stock,
      });
    } finally {
      setAdding(false);
    }
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:shadow-md">
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
        <Link href={`/products/${product._id}`} className="block h-full w-full">
          <Image
            src={imageSrc}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
            className="object-cover transition duration-300 group-hover:scale-105"
          />
        </Link>

        <button
          type="button"
          onClick={() => toggleWishlist(product._id)}
          aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
          className={`absolute right-3 top-3 rounded-full p-2 shadow-sm backdrop-blur transition ${
            isWishlisted
              ? "bg-rose-600 text-white"
              : "bg-white/90 text-slate-600 hover:bg-white hover:text-rose-600"
          }`}
        >
          <Heart className={`h-4 w-4 ${isWishlisted ? "fill-current" : ""}`} />
        </button>

        {product.stock <= 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-slate-900/85 px-2.5 py-1 text-xs font-semibold text-white">
            Out of Stock
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1 flex items-center justify-between text-xs uppercase tracking-wider text-slate-500">
          <span>{product.category}</span>
          <span>{product.brand}</span>
        </div>

        <Link
          href={`/products/${product._id}`}
          className="line-clamp-2 text-base font-semibold text-slate-900 hover:text-indigo-600"
        >
          {product.name}
        </Link>

        <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-600">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          <span className="font-medium text-slate-800">
            {product.rating > 0 ? product.rating.toFixed(1) : "New"}
          </span>
          <span>({product.numReviews})</span>
        </div>

        <div className="mt-auto flex items-center justify-between pt-4">
          <span className="text-lg font-bold text-slate-900">
            {formatPrice(product.price)}
          </span>
          <button
            type="button"
            disabled={product.stock <= 0 || adding}
            onClick={handleQuickAdd}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            {product.stock <= 0 ? "Unavailable" : adding ? "Adding..." : "Add"}
          </button>
        </div>
      </div>
    </article>
  );
}
