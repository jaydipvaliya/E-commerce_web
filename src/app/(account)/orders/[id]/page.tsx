import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth-helpers";
import { getOrderByIdForActor } from "@/lib/services/order.service";
import { formatPrice } from "@/lib/pricing";
import { OrderStatusBadge, OrderStatusTimeline } from "@/components/orders/OrderStatusTimeline";
import UserOrderActions from "@/components/orders/UserOrderActions";

export const dynamic = "force-dynamic";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireUser(`/orders/${id}`);
  const order = await getOrderByIdForActor(id, user.id, user.role);

  if (!order) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link href="/orders" className="text-xs font-medium text-indigo-600 hover:underline">
            ← Back to My Orders
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">Order {order.orderNumber}</h1>
          <p className="text-xs text-slate-500">
            Placed on {new Date(order.createdAt).toLocaleString()} · Payment: Cash on Delivery
          </p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      <UserOrderActions
        orderId={order._id}
        status={order.status}
        deliveredAt={order.deliveredAt}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            <h2 className="text-base font-bold text-slate-900">Items</h2>
            <ul className="divide-y divide-slate-100">
              {order.items.map((item, idx) => (
                <li key={`${item.product}-${idx}`} className="py-3 flex items-center gap-4">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                    <Image
                      src={item.image || "/images/logo.webp"}
                      alt={item.name}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/products/${item.product}`}
                      className="font-semibold text-slate-900 hover:text-indigo-600"
                    >
                      {item.name}
                    </Link>
                    <p className="text-xs text-slate-500">
                      {item.variant} · Qty {item.quantity} × {formatPrice(item.price)}
                    </p>
                  </div>
                  <span className="font-bold text-slate-900">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            <h2 className="text-base font-bold text-slate-900">Status Timeline</h2>
            <OrderStatusTimeline history={order.statusHistory} />
          </div>
        </div>

        <aside className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3 text-sm">
            <h2 className="text-base font-bold text-slate-900">Shipping Address</h2>
            <p className="font-semibold text-slate-800">{order.shippingAddress.fullName}</p>
            <p className="text-slate-600">{order.shippingAddress.addressLine}</p>
            <p className="text-slate-600">
              {order.shippingAddress.city}, {order.shippingAddress.state} -{" "}
              {order.shippingAddress.pincode}
            </p>
            <p className="text-slate-600">Phone: {order.shippingAddress.phone}</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2 text-sm">
            <h2 className="text-base font-bold text-slate-900">Summary</h2>
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span>{formatPrice(order.subtotal)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Shipping</span>
              <span>{order.shippingFee === 0 ? "Free" : formatPrice(order.shippingFee)}</span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900">
              <span>Total (COD)</span>
              <span>{formatPrice(order.total)}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
