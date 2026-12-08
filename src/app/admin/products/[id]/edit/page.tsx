import { notFound } from "next/navigation";
import { getProductById } from "@/lib/services/product.service";
import { updateProductAction } from "@/actions/product.actions";
import ProductForm from "@/components/admin/ProductForm";

export const dynamic = "force-dynamic";

export default async function AdminEditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProductById(id, true);
  if (!product) {
    notFound();
  }

  const boundUpdateAction = updateProductAction.bind(null, product._id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Edit Product</h1>
        <p className="text-sm text-slate-500">{product.name}</p>
      </div>

      <ProductForm
        initialProduct={product}
        submitAction={boundUpdateAction}
        submitLabel="Save Changes"
      />
    </div>
  );
}
