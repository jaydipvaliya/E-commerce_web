import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import Order from "@/models/Order";
import Product from "@/models/Product";
import Review from "@/models/Review";
import { ServiceError } from "@/lib/services/order.service";
import type { ReviewDTO } from "@/types";

function serializeReview(doc: Record<string, unknown>): ReviewDTO {
  const user = doc.user as Record<string, unknown>;
  return {
    _id: String(doc._id),
    product: String(doc.product),
    user: {
      _id: String(user._id),
      name: String(user.name),
      image: user.image ? String(user.image) : undefined,
    },
    rating: Number(doc.rating),
    comment: String(doc.comment),
    createdAt: new Date(doc.createdAt as string).toISOString(),
    updatedAt: new Date(doc.updatedAt as string).toISOString(),
  };
}

export async function listProductReviews(productId: string): Promise<ReviewDTO[]> {
  if (!mongoose.Types.ObjectId.isValid(productId)) return [];
  await connectToDatabase();

  const docs = await Review.find({ product: productId })
    .populate("user", "name image")
    .sort({ createdAt: -1 })
    .lean();

  return docs
    .filter((d) => d.user && typeof d.user === "object")
    .map((d) => serializeReview(d as unknown as Record<string, unknown>));
}

export async function canUserReviewProduct(userId: string, productId: string): Promise<boolean> {
  if (!mongoose.Types.ObjectId.isValid(productId)) return false;
  await connectToDatabase();

  const deliveredOrder = await Order.exists({
    user: userId,
    status: "DELIVERED",
    "items.product": new mongoose.Types.ObjectId(productId),
  });
  return Boolean(deliveredOrder);
}

export async function recalculateProductRating(productId: string | mongoose.Types.ObjectId) {
  const pid = typeof productId === "string" ? new mongoose.Types.ObjectId(productId) : productId;
  const stats = await Review.aggregate<{ avgRating: number; count: number }>([
    { $match: { product: pid } },
    { $group: { _id: null, avgRating: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]);

  const rating = stats[0] ? Math.round(stats[0].avgRating * 10) / 10 : 0;
  const numReviews = stats[0]?.count ?? 0;

  await Product.updateOne({ _id: pid }, { $set: { rating, numReviews } });
}

export async function upsertUserReview(params: {
  userId: string;
  productId: string;
  rating: number;
  comment: string;
}) {
  if (!mongoose.Types.ObjectId.isValid(params.productId)) {
    throw new ServiceError("Product not found.", 404);
  }
  await connectToDatabase();

  const eligible = await canUserReviewProduct(params.userId, params.productId);
  if (!eligible) {
    throw new ServiceError("Only verified buyers with a delivered order can review this product.", 403);
  }

  const review = await Review.findOneAndUpdate(
    {
      product: new mongoose.Types.ObjectId(params.productId),
      user: new mongoose.Types.ObjectId(params.userId),
    },
    {
      $set: {
        rating: params.rating,
        comment: params.comment.trim(),
      },
    },
    { upsert: true, new: true, runValidators: true }
  );

  await recalculateProductRating(params.productId);
  return review;
}

export async function deleteReview(params: {
  reviewId: string;
  actorId: string;
  actorRole: "USER" | "ADMIN";
}) {
  if (!mongoose.Types.ObjectId.isValid(params.reviewId)) {
    throw new ServiceError("Review not found.", 404);
  }
  await connectToDatabase();

  const review = await Review.findById(params.reviewId);
  if (!review) {
    throw new ServiceError("Review not found.", 404);
  }

  if (params.actorRole !== "ADMIN" && String(review.user) !== params.actorId) {
    throw new ServiceError("You can only delete your own review.", 403);
  }

  const productId = review.product;
  await Review.deleteOne({ _id: review._id });
  await recalculateProductRating(productId);
  return String(productId);
}
