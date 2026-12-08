import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/auth-helpers";
import { parseJsonBody } from "@/lib/http";
import { cartSyncSchema } from "@/lib/validations/review";
import { getUserCart, mergeAndSaveCart, replaceUserCart } from "@/lib/services/cart.service";

export async function GET() {
  const authRes = await requireApiUser();
  if (!authRes.ok) {
    return NextResponse.json({ error: authRes.error }, { status: authRes.status });
  }

  try {
    const items = await getUserCart(authRes.user.id);
    return NextResponse.json({ items }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Failed to fetch cart." }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const authRes = await requireApiUser();
  if (!authRes.ok) {
    return NextResponse.json({ error: authRes.error }, { status: authRes.status });
  }

  const bodyRes = await parseJsonBody(request);
  if (!bodyRes.ok) return bodyRes.response;

  const payload = bodyRes.data as { items?: unknown; mode?: "merge" | "replace" };
  const parsed = cartSyncSchema.safeParse({ items: payload?.items });
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  try {
    const items =
      payload?.mode === "merge"
        ? await mergeAndSaveCart(authRes.user.id, parsed.data.items)
        : await replaceUserCart(authRes.user.id, parsed.data.items);
    return NextResponse.json({ items }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Failed to update cart." }, { status: 500 });
  }
}
