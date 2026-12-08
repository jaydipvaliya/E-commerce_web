import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Star } from "lucide-react";
import { getProductById, listProducts } from "@/lib/services/product.service";
import { formatPrice } from "@/lib/pricing";
import ProductDetailActions from "@/components/store/ProductDetailActions";
import ReviewSection from "@/components/store/ReviewSection";
import RelatedProducts from "@/components/store/RelatedProducts";

export const revalidate = 60;

export async function generateStaticParams() {
  try {
    const { products } = await listProducts({ limit: 8 });
    return products.map((p) => ({ id: p._id }));
  } catch {
    return [];
  }
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProductById(id);
  if (!product) {
    notFound();
  }

  const mainImage = product.images[0] || "/images/logo.webp";

  return (
    <div className="space-y-12">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-slate-500 capitalize">
        <Link href="/products" className="hover:text-slate-900">Products</Link>
        <span>/</span>
        <Link href={`/categories/${encodeURIComponent(product.category)}`} className="hover:text-slate-900">
          {product.category}
        </Link>
        <span>/</span>
        <Link
          href={`/categories/${encodeURIComponent(product.category)}/${encodeURIComponent(product.subCategory)}`}
          className="hover:text-slate-900"
        >
          {product.subCategory}
        </Link>
      </nav>

      <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
        <div className="space-y-3">
          <div className="relative aspect-square overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <Image
              src={mainImage}
              alt={product.name}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
              priority
            />
          </div>
          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {product.images.map((img, i) => (
                <div
                  key={`${img}-${i}`}
                  className="relative aspect-square overflow-hidden rounded-xl border border-slate-200 bg-white"
                >
                  <Image
                    src={img}
                    alt={`${product.name} view ${i + 1}`}
                    fill
                    sizes="150px"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              {product.brand}
            </p>
            <h1 className="mt-1 text-3xl font-bold text-slate-900">{product.name}</h1>

            <div className="mt-3 flex items-center gap-3 text-sm">
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 font-medium text-amber-800">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                {product.rating > 0 ? product.rating.toFixed(1) : "New"}
              </span>
              <span className="text-slate-500">
                {product.numReviews} review{product.numReviews === 1 ? "" : "s"}
              </span>
              <span
                className={`font-semibold ${
                  product.stock > 0 ? "text-emerald-600" : "text-red-600"
                }`}
              >
                {product.stock > 0 ? `In Stock (${product.stock} left)` : "Out of Stock"}
              </span>
            </div>
          </div>

          <p className="text-3xl font-extrabold text-slate-900">{formatPrice(product.price)}</p>

          <p className="leading-relaxed text-slate-600">{product.description}</p>

          <ProductDetailActions product={product} />
        </div>
      </div>

      <Suspense
        fallback={
          <div className="h-40 animate-pulse rounded-2xl border border-slate-200 bg-white p-6" />
        }
      >
        <ReviewSection
          productId={product._id}
          rating={product.rating}
          numReviews={product.numReviews}
        />
      </Suspense>

      <Suspense
        fallback={
          <div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white p-6" />
        }
      >
        <RelatedProducts product={product} />
      </Suspense>
    </div>
  );
}
