import { z } from "zod";

export const productFormSchema = z.object({
  name: z.string().trim().min(2, "Product name must be at least 2 characters").max(120),
  description: z.string().trim().min(10, "Description must be at least 10 characters").max(2000),
  price: z.coerce.number().positive("Price must be greater than 0"),
  stock: z.coerce.number().int("Stock must be a whole number").min(0, "Stock cannot be negative"),
  category: z.string().trim().min(2, "Category is required").max(50),
  subCategory: z.string().trim().min(2, "Subcategory is required").max(50),
  brand: z.string().trim().min(1, "Brand is required").max(60),
  imagesText: z
    .string()
    .trim()
    .min(1, "Provide at least one image URL"),
  variantsText: z.string().trim().optional(),
  isFeatured: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

export const productApiSchema = z.object({
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().min(10).max(2000),
  price: z.coerce.number().positive(),
  stock: z.coerce.number().int().min(0),
  category: z.string().trim().min(2).max(50).transform((s) => s.toLowerCase()),
  subCategory: z.string().trim().min(2).max(50).transform((s) => s.toLowerCase()),
  brand: z.string().trim().min(1).max(60),
  images: z.array(z.string().trim().min(1)).min(1, "At least one image URL is required"),
  variants: z.array(z.string().trim().min(1)).optional(),
  isFeatured: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

export type ProductFormInput = z.infer<typeof productFormSchema>;

export function parseCsvOrNewlineList(raw?: string): string[] {
  if (!raw) return [];
  return raw
    .split(/[\n,]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
