import { z } from "zod";

export const reviewSchema = z.object({
  productId: z.string().trim().min(1, "Product ID is required"),
  rating: z.coerce.number().int().min(1, "Rating must be between 1 and 5").max(5, "Rating must be between 1 and 5"),
  comment: z.string().trim().min(5, "Comment must be at least 5 characters").max(1000, "Comment is too long"),
});

export const cartSyncSchema = z.object({
  items: z.array(
    z.object({
      productId: z.string().trim().min(1),
      variant: z.string().trim().min(1).default("Standard"),
      quantity: z.coerce.number().int().min(1).max(99),
    })
  ),
});

export type ReviewInput = z.infer<typeof reviewSchema>;
export type CartSyncInput = z.infer<typeof cartSyncSchema>;
