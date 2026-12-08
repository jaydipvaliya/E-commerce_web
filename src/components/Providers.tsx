"use client";

import { useEffect, useRef } from "react";
import { SessionProvider, useSession } from "next-auth/react";
import { useCartStore } from "@/lib/stores/cart.store";
import { syncCartOnLoginAction } from "@/actions/cart.actions";

function CartSyncBridge() {
  const { data: session, status } = useSession();
  const hasHydrated = useCartStore((s) => s.hasHydrated);
  const setItems = useCartStore((s) => s.setItems);
  const syncedUserRef = useRef<string | null>(null);

  useEffect(() => {
    if (!hasHydrated) return;

    if (status === "unauthenticated") {
      syncedUserRef.current = null;
      sessionStorage.removeItem("shopkart-cart-synced-user");
      return;
    }

    const userId = session?.user?.id;
    if (status !== "authenticated" || !userId) return;

    const alreadySynced =
      syncedUserRef.current === userId ||
      sessionStorage.getItem("shopkart-cart-synced-user") === userId;

    if (alreadySynced) return;

    syncedUserRef.current = userId;
    const localItems = useCartStore.getState().items.map((i) => ({
      productId: i.productId,
      variant: i.variant,
      quantity: i.quantity,
    }));

    syncCartOnLoginAction(localItems).then((res) => {
      if (res.success && res.data) {
        setItems(res.data);
        sessionStorage.setItem("shopkart-cart-synced-user", userId);
      }
    });
  }, [hasHydrated, status, session?.user?.id, setItems]);

  return null;
}

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <CartSyncBridge />
      {children}
    </SessionProvider>
  );
}
