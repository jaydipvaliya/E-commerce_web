import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/auth-helpers";
import { listAdminOrders, listUserOrders } from "@/lib/services/order.service";

export async function GET(request: Request) {
  const authRes = await requireApiUser();
  if (!authRes.ok) {
    return NextResponse.json({ error: authRes.error }, { status: authRes.status });
  }

  const { searchParams } = new URL(request.url);
  try {
    if (authRes.user.role === "ADMIN") {
      const res = await listAdminOrders({
        status: searchParams.get("status") || "ALL",
        search: searchParams.get("search") || undefined,
        page: searchParams.get("page") ? Number(searchParams.get("page")) : 1,
      });
      return NextResponse.json(res, { status: 200 });
    }

    const orders = await listUserOrders(authRes.user.id, searchParams.get("filter") || undefined);
    return NextResponse.json({ orders }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Failed to fetch orders." }, { status: 500 });
  }
}
