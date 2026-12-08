"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth-helpers";
import {
  orderStatusUpdateSchema,
  shippingAddressSchema,
  type ShippingAddressInput,
} from "@/lib/validations/order";
import {
  createOrderFromUserCart,
  ServiceError,
  transitionOrderStatus,
} from "@/lib/services/order.service";
import type { OrderStatus } from "@/lib/order-status";
import type { ActionResult, OrderDTO } from "@/types";

function revalidateOrderPaths(orderId?: string) {
  revalidatePath("/orders");
  revalidatePath("/products");
  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  if (orderId) {
    revalidatePath(`/orders/${orderId}`);
    revalidatePath(`/admin/orders/${orderId}`);
  }
}

export async function placeOrderAction(
  shippingAddress: ShippingAddressInput
): Promise<ActionResult<OrderDTO>> {
  const user = await getSessionUser();
  if (!user) {
    return { success: false, message: "Please log in to place an order." };
  }

  const parsed = shippingAddressSchema.safeParse(shippingAddress);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please check your shipping details.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  let createdOrderId: string | null = null;
  try {
    const order = await createOrderFromUserCart(user.id, parsed.data);
    createdOrderId = order._id;
    revalidateOrderPaths(order._id);
  } catch (err) {
    if (err instanceof ServiceError) {
      return { success: false, message: err.message };
    }
    return { success: false, message: "Failed to place order. Please try again." };
  }

  // redirect() called strictly outside try/catch
  redirect(`/orders/${createdOrderId}/success`);
}

export async function cancelOrderAction(
  orderId: string,
  reason: string
): Promise<ActionResult<OrderDTO>> {
  const user = await getSessionUser();
  if (!user) return { success: false, message: "Authentication required." };

  const parsed = orderStatusUpdateSchema.safeParse({
    orderId,
    targetStatus: "CANCELLED",
    reason,
  });
  if (!parsed.success) {
    return {
      success: false,
      message: "Please provide a valid cancellation reason.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const updated = await transitionOrderStatus({
      orderId: parsed.data.orderId,
      targetStatus: "CANCELLED",
      actorId: user.id,
      actorRole: user.role,
      reason: parsed.data.reason,
    });
    revalidateOrderPaths(orderId);
    return { success: true, message: "Order cancelled.", data: updated };
  } catch (err) {
    if (err instanceof ServiceError) {
      return { success: false, message: err.message };
    }
    return { success: false, message: "Unable to cancel order." };
  }
}

export async function requestReturnAction(
  orderId: string,
  reason: string
): Promise<ActionResult<OrderDTO>> {
  const user = await getSessionUser();
  if (!user) return { success: false, message: "Authentication required." };

  const parsed = orderStatusUpdateSchema.safeParse({
    orderId,
    targetStatus: "RETURN_REQUESTED",
    reason,
  });
  if (!parsed.success) {
    return {
      success: false,
      message: "Please provide a valid return reason.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const updated = await transitionOrderStatus({
      orderId: parsed.data.orderId,
      targetStatus: "RETURN_REQUESTED",
      actorId: user.id,
      actorRole: "USER",
      reason: parsed.data.reason,
    });
    revalidateOrderPaths(orderId);
    return { success: true, message: "Return request submitted.", data: updated };
  } catch (err) {
    if (err instanceof ServiceError) {
      return { success: false, message: err.message };
    }
    return { success: false, message: "Unable to request return." };
  }
}

export async function adminUpdateOrderStatusAction(
  orderId: string,
  targetStatus: OrderStatus,
  reason?: string
): Promise<ActionResult<OrderDTO>> {
  const user = await getSessionUser();
  if (!user) return { success: false, message: "Authentication required." };
  if (user.role !== "ADMIN") return { success: false, message: "Admin access required." };

  const parsed = orderStatusUpdateSchema.safeParse({ orderId, targetStatus, reason });
  if (!parsed.success) {
    return {
      success: false,
      message: "Invalid status update payload.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const updated = await transitionOrderStatus({
      orderId: parsed.data.orderId,
      targetStatus: parsed.data.targetStatus,
      actorId: user.id,
      actorRole: "ADMIN",
      reason: parsed.data.reason,
    });
    revalidateOrderPaths(orderId);
    return {
      success: true,
      message: `Order updated to ${parsed.data.targetStatus}.`,
      data: updated,
    };
  } catch (err) {
    if (err instanceof ServiceError) {
      return { success: false, message: err.message };
    }
    return { success: false, message: "Unable to update order status." };
  }
}
