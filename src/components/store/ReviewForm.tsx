"use client";

import { useActionState, useState } from "react";
import { Star } from "lucide-react";
import { submitReviewAction } from "@/actions/review.actions";
import type { ActionResult } from "@/types";

const initialState: ActionResult = { success: false, message: "" };

export default function ReviewForm({
  productId,
  existingReview,
}: {
  productId: string;
  existingReview?: { rating: number; comment: string } | null;
}) {
  const [state, formAction, isPending] = useActionState(submitReviewAction, initialState);
  const [rating, setRating] = useState(existingReview?.rating ?? 5);
  const [comment, setComment] = useState(existingReview?.comment ?? "");

  return (
    <form
      action={formAction}
      className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5"
    >
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="rating" value={rating} />

      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-slate-900">
          {existingReview ? "Update Your Review" : "Write a Verified Review"}
        </h3>
        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
          Verified Buyer
        </span>
      </div>

      <div>
        <span className="mb-1.5 block text-sm font-medium text-slate-700">Rating</span>
        <div className="flex items-center gap-1" role="radiogroup" aria-label="Star rating">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              aria-label={`${star} star${star > 1 ? "s" : ""}`}
              className="rounded p-1 hover:bg-slate-100"
            >
              <Star
                className={`h-6 w-6 ${
                  star <= rating ? "fill-amber-400 text-amber-400" : "text-slate-300"
                }`}
              />
            </button>
          ))}
        </div>
        {state.fieldErrors?.rating && (
          <p role="alert" className="mt-1 text-xs text-red-600">
            {state.fieldErrors.rating[0]}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="review-comment" className="mb-1.5 block text-sm font-medium text-slate-700">
          Your Review
        </label>
        <textarea
          id="review-comment"
          name="comment"
          rows={3}
          required
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          aria-describedby={state.fieldErrors?.comment ? "review-comment-error" : undefined}
          placeholder="Share what you liked or disliked about this product..."
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
        />
        {state.fieldErrors?.comment && (
          <p id="review-comment-error" role="alert" className="mt-1 text-xs text-red-600">
            {state.fieldErrors.comment[0]}
          </p>
        )}
      </div>

      {state.message && (
        <p
          role="alert"
          className={`text-sm font-medium ${state.success ? "text-emerald-600" : "text-red-600"}`}
        >
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
      >
        {isPending ? "Submitting..." : existingReview ? "Update Review" : "Submit Review"}
      </button>
    </form>
  );
}
