import { getRelatedProducts } from "@/lib/services/product.service";
import ProductCard from "@/components/store/ProductCard";
import type { ProductDTO } from "@/types";

export default async function RelatedProducts({ product }: { product: ProductDTO }) {
  const related = await getRelatedProducts(product, 4);
  if (related.length === 0) return null;

  return (
    <section className="space-y-5 border-t border-slate-200 pt-10">
      <h2 className="text-2xl font-bold text-slate-900">Related Products</h2>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {related.map((item) => (
          <ProductCard key={item._id} product={item} />
        ))}
      </div>
    </section>
  );
}
