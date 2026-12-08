"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { productFormSchema, type ProductFormInput } from "@/lib/validations/product";
import type { ActionResult, ProductDTO } from "@/types";

interface ProductFormProps {
  initialProduct?: ProductDTO;
  submitAction: (input: ProductFormInput) => Promise<ActionResult<ProductDTO>>;
  submitLabel: string;
}

export default function ProductForm({
  initialProduct,
  submitAction,
  submitLabel,
}: ProductFormProps) {
  const router = useRouter();
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormInput>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(productFormSchema) as any,
    defaultValues: {
      name: initialProduct?.name ?? "",
      description: initialProduct?.description ?? "",
      price: initialProduct?.price ?? 0,
      stock: initialProduct?.stock ?? 10,
      category: initialProduct?.category ?? "",
      subCategory: initialProduct?.subCategory ?? "",
      brand: initialProduct?.brand ?? "",
      imagesText: initialProduct?.images.join("\n") ?? "",
      variantsText: initialProduct?.variants.join(", ") ?? "Standard",
      isFeatured: initialProduct?.isFeatured ?? false,
      isActive: initialProduct?.isActive ?? true,
    },
  });

  async function onSubmit(data: ProductFormInput) {
    setServerError("");
    const res = await submitAction(data);
    if (!res.success) {
      setServerError(res.message);
      if (res.fieldErrors) {
        for (const [k, msgs] of Object.entries(res.fieldErrors)) {
          if (msgs?.[0]) {
            setError(k as keyof ProductFormInput, { message: msgs[0] });
          }
        }
      }
      return;
    }

    router.push("/admin/products");
    router.refresh();
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="max-w-3xl space-y-5 rounded-2xl border border-slate-200 bg-white p-6"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="prod-name" className="mb-1.5 block text-sm font-medium text-slate-700">
            Product Name
          </label>
          <input
            id="prod-name"
            type="text"
            {...register("name")}
            aria-describedby={errors.name ? "err-name" : undefined}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
          />
          {errors.name && (
            <p id="err-name" role="alert" className="mt-1 text-xs text-red-600">
              {errors.name.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="prod-brand" className="mb-1.5 block text-sm font-medium text-slate-700">
            Brand
          </label>
          <input
            id="prod-brand"
            type="text"
            {...register("brand")}
            aria-describedby={errors.brand ? "err-brand" : undefined}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
          />
          {errors.brand && (
            <p id="err-brand" role="alert" className="mt-1 text-xs text-red-600">
              {errors.brand.message}
            </p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="prod-desc" className="mb-1.5 block text-sm font-medium text-slate-700">
          Description
        </label>
        <textarea
          id="prod-desc"
          rows={4}
          {...register("description")}
          aria-describedby={errors.description ? "err-desc" : undefined}
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
        />
        {errors.description && (
          <p id="err-desc" role="alert" className="mt-1 text-xs text-red-600">
            {errors.description.message}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div>
          <label htmlFor="prod-price" className="mb-1.5 block text-sm font-medium text-slate-700">
            Price (₹)
          </label>
          <input
            id="prod-price"
            type="number"
            min={1}
            step="1"
            {...register("price")}
            aria-describedby={errors.price ? "err-price" : undefined}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
          />
          {errors.price && (
            <p id="err-price" role="alert" className="mt-1 text-xs text-red-600">
              {errors.price.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="prod-stock" className="mb-1.5 block text-sm font-medium text-slate-700">
            Stock
          </label>
          <input
            id="prod-stock"
            type="number"
            min={0}
            step="1"
            {...register("stock")}
            aria-describedby={errors.stock ? "err-stock" : undefined}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
          />
          {errors.stock && (
            <p id="err-stock" role="alert" className="mt-1 text-xs text-red-600">
              {errors.stock.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="prod-cat" className="mb-1.5 block text-sm font-medium text-slate-700">
            Category
          </label>
          <input
            id="prod-cat"
            type="text"
            placeholder="electronics"
            {...register("category")}
            aria-describedby={errors.category ? "err-cat" : undefined}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
          />
          {errors.category && (
            <p id="err-cat" role="alert" className="mt-1 text-xs text-red-600">
              {errors.category.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="prod-subcat" className="mb-1.5 block text-sm font-medium text-slate-700">
            Subcategory
          </label>
          <input
            id="prod-subcat"
            type="text"
            placeholder="mobile"
            {...register("subCategory")}
            aria-describedby={errors.subCategory ? "err-subcat" : undefined}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
          />
          {errors.subCategory && (
            <p id="err-subcat" role="alert" className="mt-1 text-xs text-red-600">
              {errors.subCategory.message}
            </p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="prod-images" className="mb-1.5 block text-sm font-medium text-slate-700">
          Image URLs (one per line or comma-separated)
        </label>
        <textarea
          id="prod-images"
          rows={3}
          {...register("imagesText")}
          aria-describedby={errors.imagesText ? "err-images" : undefined}
          placeholder="https://images.unsplash.com/..."
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
        />
        {errors.imagesText && (
          <p id="err-images" role="alert" className="mt-1 text-xs text-red-600">
            {errors.imagesText.message}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="prod-variants" className="mb-1.5 block text-sm font-medium text-slate-700">
          Variants (comma-separated)
        </label>
        <input
          id="prod-variants"
          type="text"
          {...register("variantsText")}
          placeholder="128GB Black, 256GB Silver"
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
        />
      </div>

      <div className="flex flex-wrap gap-6">
        <label className="inline-flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" {...register("isFeatured")} className="h-4 w-4 rounded" />
          Featured on Home
        </label>
        <label className="inline-flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" {...register("isActive")} className="h-4 w-4 rounded" />
          Active on Storefront
        </label>
      </div>

      {serverError && (
        <div role="alert" className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-700">
          {serverError}
        </div>
      )}

      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {isSubmitting ? "Saving..." : submitLabel}
        </button>
        <button
          type="button"
          onClick={() => router.push("/admin/products")}
          className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
