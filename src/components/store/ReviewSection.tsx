import Link from "next/link";
import { Star, BadgeCheck } from "lucide-react";
import { getSessionUser } from "@/lib/auth-helpers";
import { canUserReviewProduct, listProductReviews } from "@/lib/services/review.service";
import ReviewForm from "@/components/store/ReviewForm";
import DeleteReviewButton from "@/components/store/DeleteReviewButton";

export default async function ReviewSection({
  productId,
  rating,
  numReviews,
}: {
  productId: string;
  rating: number;
  numReviews: number;
}) {
  const [user, reviews] = await Promise.all([
    getSessionUser(),
    listProductReviews(productId),
  ]);

  const eligible = user ? await canUserReviewProduct(user.id, productId) : false;
  const ownReview = user ? reviews.find((r) => r.user._id === user.id) ?? null : null;

  return (
    <section className="space-y-6 border-t border-slate-200 pt-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Customer Reviews</h2>
          <div className="mt-1 flex items-center gap-2 text-sm text-slate-600">
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
            <span className="font-semibold text-slate-900">
              {rating > 0 ? rating.toFixed(1) : "No ratings yet"}
            </span>
            <span>· {numReviews} review{numReviews === 1 ? "" : "s"}</span>
          </div>
        </div>
      </div>

      {user ? (
        eligible ? (
          <ReviewForm
            productId={productId}
            existingReview={
              ownReview ? { rating: ownReview.rating, comment: ownReview.comment } : null
            }
          />
        ) : (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
            Only customers with a <strong>Delivered</strong> order containing this product can write a review.
          </div>
        )
      ) : (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
          <Link href={`/login?callbackUrl=/products/${productId}`} className="font-semibold text-indigo-600 hover:underline">
            Log in
          </Link>{" "}
          to review products you have purchased.
        </div>
      )}

      {reviews.length === 0 ? (
        <p className="text-sm text-slate-500">No reviews yet. Be the first verified buyer to leave feedback.</p>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => {
            const isOwner = user && review.user._id === user.id;
            return (
              <div
                key={review._id}
                className="rounded-2xl border border-slate-200 bg-white p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-900">{review.user.name}</span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
                      <BadgeCheck className="h-3.5 w-3.5" /> Verified Purchase
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-slate-400">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </span>
                    {isOwner && <DeleteReviewButton reviewId={review._id} />}
                  </div>
                </div>

                <div className="mt-2 flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`h-4 w-4 ${
                        s <= review.rating ? "fill-amber-400 text-amber-400" : "text-slate-200"
                      }`}
                    />
                  ))}
                </div>

                <p className="mt-2.5 text-sm leading-relaxed text-slate-700">{review.comment}</p>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
