import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireApiUser } from "@/lib/auth-helpers";
import { parseJsonBody } from "@/lib/http";
import { orderStatusUpdateSchema } from "@/lib/validations/order";
import {
  getOrderByIdForActor,
  ServiceError,
  transitionOrderStatus,
} from "@/lib/services/order.service";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: RouteContext) {
  const authRes = await requireApiUser();
  if (!authRes.ok) {
    return NextResponse.json({ error: authRes.error }, { status: authRes.status });
  }

  const { id } = await params;
  try {
    const order = await getOrderByIdForActor(id, authRes.user.id, authRes.user.role);
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }
    return NextResponse.json({ order }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Failed to fetch order." }, { status: 500 });
  }
}

export async function PATCH(request: Request, { params }: RouteContext) {
  const authRes = await requireApiUser();
  if (!authRes.ok) {
    return NextResponse.json({ error: authRes.error }, { status: authRes.status });
  }

  const bodyRes = await parseJsonBody(request);
  if (!bodyRes.ok) return bodyRes.response;

  const { id } = await params;
  const parsed = orderStatusUpdateSchema.safeParse({
    ...(typeof bodyRes.data === "object" && bodyRes.data !== null ? bodyRes.data : {}),
    orderId: id,
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  try {
    const updated = await transitionOrderStatus({
      orderId: id,
      targetStatus: parsed.data.targetStatus,
      actorId: authRes.user.id,
      actorRole: authRes.user.role,
      reason: parsed.data.reason,
    });
    revalidatePath("/orders");
    revalidatePath(`/orders/${id}`);
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${id}`);
    return NextResponse.json({ order: updated }, { status: 200 });
  } catch (err) {
    if (err instanceof ServiceError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to update order status." }, { status: 500 });
  }
}
