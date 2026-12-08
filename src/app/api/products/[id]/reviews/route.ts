import { NextResponse } from "next/server";
import { listProductReviews } from "@/lib/services/review.service";
import { getProductById } from "@/lib/services/product.service";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const product = await getProductById(id, true);
    if (!product) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }
    const reviews = await listProductReviews(product._id);
    return NextResponse.json({ reviews }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Failed to fetch reviews." }, { status: 500 });
  }
}
