import Link from "next/link";
import { Star } from "lucide-react";
import { connectToDatabase } from "@/lib/mongodb";
import Review from "@/models/Review";
import DeleteReviewButton from "@/components/store/DeleteReviewButton";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  await connectToDatabase();
  const reviews = await Review.find()
    .populate("user", "name email")
    .populate("product", "name")
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Reviews</h1>
        <p className="text-sm text-slate-500">Moderate customer product reviews.</p>
      </div>

      {reviews.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          No reviews submitted yet.
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((rev) => {
            const user = rev.user as unknown as { name?: string; email?: string } | null;
            const prod = rev.product as unknown as { _id?: unknown; name?: string } | null;
            return (
              <div
                key={String(rev._id)}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    <span className="font-semibold text-slate-900">{user?.name || "User"}</span>
                    <span className="text-slate-400">on</span>
                    {prod?._id ? (
                      <Link
                        href={`/products/${String(prod._id)}`}
                        className="font-medium text-indigo-600 hover:underline"
                      >
                        {prod.name}
                      </Link>
                    ) : (
                      <span className="text-slate-500">Deleted product</span>
                    )}
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-800">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" /> {rev.rating}
                    </span>
                  </div>
                  <p className="text-sm text-slate-700">{rev.comment}</p>
                </div>

                <DeleteReviewButton reviewId={String(rev._id)} />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
