import { createProductAction } from "@/actions/product.actions";
import ProductForm from "@/components/admin/ProductForm";

export default function AdminNewProductPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Add Product</h1>
        <p className="text-sm text-slate-500">Add a new item to the ShopKart catalog.</p>
      </div>

      <ProductForm submitAction={createProductAction} submitLabel="Create Product" />
    </div>
  );
}
