"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Heart, Minus, Plus, ShoppingBag, Check } from "lucide-react";
import { useCartActions } from "@/hooks/useCartActions";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import type { ProductDTO } from "@/types";

export default function ProductDetailActions({ product }: { product: ProductDTO }) {
  const router = useRouter();
  const { addItem } = useCartActions();
  const wishlistIds = useWishlistStore((s) => s.productIds);
  const wishlistHydrated = useWishlistStore((s) => s.hasHydrated);
  const toggleWishlist = useWishlistStore((s) => s.toggle);

  const variants = product.variants.length > 0 ? product.variants : ["Standard"];
  const [selectedVariant, setSelectedVariant] = useState(variants[0]);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const isWishlisted = wishlistHydrated && wishlistIds.includes(product._id);
  const outOfStock = product.stock <= 0;

  async function handleAddToCart() {
    if (outOfStock || adding) return;
    setAdding(true);
    try {
      await addItem({
        productId: product._id,
        name: product.name,
        price: product.price,
        image: product.images[0] || "/images/logo.webp",
        variant: selectedVariant,
        quantity,
        stock: product.stock,
      });
      setAddedFeedback(true);
      setTimeout(() => setAddedFeedback(false), 2000);
    } finally {
      setAdding(false);
    }
  }

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={() => router.back()}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" /> Back
      </button>

      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Select Variant
        </p>
        <div className="flex flex-wrap gap-2">
          {variants.map((variant) => (
            <button
              key={variant}
              type="button"
              onClick={() => setSelectedVariant(variant)}
              className={`rounded-xl border px-3.5 py-2 text-sm font-medium transition ${
                selectedVariant === variant
                  ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                  : "border-slate-300 bg-white text-slate-700 hover:border-slate-400"
              }`}
            >
              {variant}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center rounded-xl border border-slate-300 bg-white">
          <button
            type="button"
            aria-label="Decrease quantity"
            disabled={outOfStock || quantity <= 1}
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="p-3 text-slate-600 hover:text-slate-900 disabled:opacity-40"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="min-w-[2.5rem] text-center text-sm font-semibold">{quantity}</span>
          <button
            type="button"
            aria-label="Increase quantity"
            disabled={outOfStock || quantity >= product.stock}
            onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
            className="p-3 text-slate-600 hover:text-slate-900 disabled:opacity-40"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        <button
          type="button"
          disabled={outOfStock || adding}
          onClick={handleAddToCart}
          className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {addedFeedback ? (
            <>
              <Check className="h-4 w-4" /> Added to Cart
            </>
          ) : (
            <>
              <ShoppingBag className="h-4 w-4" />
              {outOfStock ? "Out of Stock" : adding ? "Adding..." : "Add to Cart"}
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => toggleWishlist(product._id)}
          aria-label={isWishlisted ? "Remove from wishlist" : "Save to wishlist"}
          className={`rounded-xl border p-3 transition ${
            isWishlisted
              ? "border-rose-200 bg-rose-50 text-rose-600"
              : "border-slate-300 bg-white text-slate-600 hover:border-rose-300 hover:text-rose-600"
          }`}
        >
          <Heart className={`h-5 w-5 ${isWishlisted ? "fill-current" : ""}`} />
        </button>
      </div>
    </div>
  );
}
