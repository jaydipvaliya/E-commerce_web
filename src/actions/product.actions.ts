"use server";

import { revalidatePath } from "next/cache";
import { getSessionUser } from "@/lib/auth-helpers";
import {
  parseCsvOrNewlineList,
  productFormSchema,
  type ProductFormInput,
} from "@/lib/validations/product";
import {
  createProduct,
  deleteProduct,
  updateProduct,
} from "@/lib/services/product.service";
import type { ActionResult, ProductDTO } from "@/types";

function revalidateProductPaths(idOrSlug?: string) {
  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/categories");
  revalidatePath("/admin");
  revalidatePath("/admin/products");
  if (idOrSlug) {
    revalidatePath(`/products/${idOrSlug}`);
  }
}

export async function createProductAction(
  input: ProductFormInput
): Promise<ActionResult<ProductDTO>> {
  const user = await getSessionUser();
  if (!user) return { success: false, message: "Authentication required." };
  if (user.role !== "ADMIN") return { success: false, message: "Admin access required." };

  const parsed = productFormSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the validation errors.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const images = parseCsvOrNewlineList(parsed.data.imagesText);
  if (images.length === 0) {
    return {
      success: false,
      message: "At least one image URL is required.",
      fieldErrors: { imagesText: ["Provide at least one image URL"] },
    };
  }

  const variants = parseCsvOrNewlineList(parsed.data.variantsText);

  try {
    const product = await createProduct({
      name: parsed.data.name,
      description: parsed.data.description,
      price: parsed.data.price,
      stock: parsed.data.stock,
      category: parsed.data.category,
      subCategory: parsed.data.subCategory,
      brand: parsed.data.brand,
      images,
      variants: variants.length > 0 ? variants : ["Standard"],
      isFeatured: Boolean(parsed.data.isFeatured),
      isActive: parsed.data.isActive ?? true,
    });

    revalidateProductPaths(product._id);
    return { success: true, message: "Product created successfully.", data: product };
  } catch {
    return { success: false, message: "Failed to create product." };
  }
}

export async function updateProductAction(
  id: string,
  input: ProductFormInput
): Promise<ActionResult<ProductDTO>> {
  const user = await getSessionUser();
  if (!user) return { success: false, message: "Authentication required." };
  if (user.role !== "ADMIN") return { success: false, message: "Admin access required." };

  const parsed = productFormSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the validation errors.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const images = parseCsvOrNewlineList(parsed.data.imagesText);
  if (images.length === 0) {
    return {
      success: false,
      message: "At least one image URL is required.",
      fieldErrors: { imagesText: ["Provide at least one image URL"] },
    };
  }

  const variants = parseCsvOrNewlineList(parsed.data.variantsText);

  try {
    const updated = await updateProduct(id, {
      name: parsed.data.name,
      description: parsed.data.description,
      price: parsed.data.price,
      stock: parsed.data.stock,
      category: parsed.data.category,
      subCategory: parsed.data.subCategory,
      brand: parsed.data.brand,
      images,
      variants: variants.length > 0 ? variants : ["Standard"],
      isFeatured: Boolean(parsed.data.isFeatured),
      isActive: parsed.data.isActive ?? true,
    });

    if (!updated) {
      return { success: false, message: "Product not found." };
    }

    revalidateProductPaths(id);
    revalidateProductPaths(updated.slug);
    return { success: true, message: "Product updated successfully.", data: updated };
  } catch {
    return { success: false, message: "Failed to update product." };
  }
}

export async function deleteProductAction(id: string): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) return { success: false, message: "Authentication required." };
  if (user.role !== "ADMIN") return { success: false, message: "Admin access required." };

  try {
    const res = await deleteProduct(id);
    if (!res.found) {
      return { success: false, message: "Product not found." };
    }
    revalidateProductPaths(id);
    return {
      success: true,
      message: res.softDeleted
        ? "Product archived (it belongs to existing orders)."
        : "Product deleted permanently.",
    };
  } catch {
    return { success: false, message: "Failed to delete product." };
  }
}
