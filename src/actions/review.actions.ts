"use server";

import { revalidatePath } from "next/cache";
import { getSessionUser } from "@/lib/auth-helpers";
import { reviewSchema } from "@/lib/validations/review";
import { deleteReview, upsertUserReview } from "@/lib/services/review.service";
import { ServiceError } from "@/lib/services/order.service";
import type { ActionResult } from "@/types";

export async function submitReviewAction(
  _prevState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) {
    return { success: false, message: "Please log in to write a review." };
  }

  const parsed = reviewSchema.safeParse({
    productId: formData.get("productId"),
    rating: formData.get("rating"),
    comment: formData.get("comment"),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the review errors.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    await upsertUserReview({
      userId: user.id,
      productId: parsed.data.productId,
      rating: parsed.data.rating,
      comment: parsed.data.comment,
    });

    revalidatePath(`/products/${parsed.data.productId}`);
    revalidatePath("/products");
    revalidatePath("/admin/reviews");
    return { success: true, message: "Review saved." };
  } catch (err) {
    if (err instanceof ServiceError) {
      return { success: false, message: err.message };
    }
    return { success: false, message: "Failed to save review." };
  }
}

export async function deleteReviewAction(reviewId: string): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) {
    return { success: false, message: "Authentication required." };
  }

  try {
    const productId = await deleteReview({
      reviewId,
      actorId: user.id,
      actorRole: user.role,
    });
    revalidatePath(`/products/${productId}`);
    revalidatePath("/products");
    revalidatePath("/admin/reviews");
    return { success: true, message: "Review deleted." };
  } catch (err) {
    if (err instanceof ServiceError) {
      return { success: false, message: err.message };
    }
    return { success: false, message: "Failed to delete review." };
  }
}
