import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { requireUser } from "@/lib/auth-helpers";
import { getOrderByIdForActor } from "@/lib/services/order.service";
import { formatPrice } from "@/lib/pricing";
import ClearCartOnMount from "@/components/orders/ClearCartOnMount";
import { OrderStatusBadge } from "@/components/orders/OrderStatusTimeline";

export const dynamic = "force-dynamic";

export default async function OrderSuccessPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireUser(`/orders/${id}/success`);
  const order = await getOrderByIdForActor(id, user.id, user.role);

  if (!order) {
    notFound();
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8 space-y-6">
      <ClearCartOnMount />

      <div className="flex items-start gap-4">
        <CheckCircle2 className="h-10 w-10 shrink-0 text-emerald-600" />
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Order Placed Successfully!</h1>
          <p className="mt-1 text-sm text-slate-600">
            Order <strong>{order.orderNumber}</strong> has been received and is currently{" "}
            <OrderStatusBadge status={order.status} />.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 border-t border-slate-100 pt-6 md:grid-cols-2 text-sm">
        <div>
          <h2 className="font-semibold text-slate-900 mb-2">Shipping To</h2>
          <p className="text-slate-700">{order.shippingAddress.fullName}</p>
          <p className="text-slate-600">{order.shippingAddress.addressLine}</p>
          <p className="text-slate-600">
            {order.shippingAddress.city}, {order.shippingAddress.state} -{" "}
            {order.shippingAddress.pincode}
          </p>
          <p className="text-slate-600">Phone: {order.shippingAddress.phone}</p>
        </div>

        <div>
          <h2 className="font-semibold text-slate-900 mb-2">Items &amp; Total</h2>
          <ul className="space-y-1 text-slate-600">
            {order.items.map((item, idx) => (
              <li key={idx} className="flex justify-between">
                <span>
                  {item.name} ({item.variant}) × {item.quantity}
                </span>
                <span>{formatPrice(item.price * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex justify-between border-t border-slate-100 pt-2 font-bold text-slate-900">
            <span>Total (Cash on Delivery)</span>
            <span>{formatPrice(order.total)}</span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 pt-2">
        <Link
          href={`/orders/${order._id}`}
          className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          View Order
        </Link>
        <Link
          href="/products"
          className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}
