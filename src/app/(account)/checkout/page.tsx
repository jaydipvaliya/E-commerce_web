import { requireUser } from "@/lib/auth-helpers";
import { getUserCart } from "@/lib/services/cart.service";
import CheckoutForm from "@/components/orders/CheckoutForm";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const user = await requireUser("/checkout");
  const cartItems = await getUserCart(user.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Checkout</h1>
        <p className="text-sm text-slate-500">
          Complete your Cash on Delivery order details below.
        </p>
      </div>

      <CheckoutForm initialCartItems={cartItems} defaultName={user.name} />
    </div>
  );
}
