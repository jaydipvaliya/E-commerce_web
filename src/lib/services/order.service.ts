import crypto from "crypto";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import Cart from "@/models/Cart";
import Order from "@/models/Order";
import Product from "@/models/Product";
import RevenueEntry from "@/models/RevenueEntry";
import { calculateShippingFee } from "@/lib/pricing";
import {
  STOCK_RESTORE_STATUSES,
  validateTransition,
  type ActorRole,
  type OrderStatus,
} from "@/lib/order-status";
import type { ShippingAddressInput } from "@/lib/validations/order";
import type { OrderDTO } from "@/types";

export class ServiceError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export function serializeOrder(doc: Record<string, unknown>): OrderDTO {
  const userField = doc.user;
  const serializedUser =
    userField && typeof userField === "object" && "email" in (userField as Record<string, unknown>)
      ? {
          _id: String((userField as Record<string, unknown>)._id),
          name: String((userField as Record<string, unknown>).name),
          email: String((userField as Record<string, unknown>).email),
        }
      : String(userField);

  const items = Array.isArray(doc.items)
    ? doc.items.map((item: Record<string, unknown>) => ({
        product: String(item.product),
        name: String(item.name),
        image: String(item.image),
        price: Number(item.price),
        variant: String(item.variant),
        quantity: Number(item.quantity),
      }))
    : [];

  const history = Array.isArray(doc.statusHistory)
    ? doc.statusHistory.map((h: Record<string, unknown>) => ({
        status: h.status as OrderStatus,
        changedBy: String(h.changedBy),
        role: h.role as ActorRole,
        note: h.note ? String(h.note) : undefined,
        changedAt: new Date(h.changedAt as string).toISOString(),
      }))
    : [];

  return {
    _id: String(doc._id),
    orderNumber: String(doc.orderNumber),
    user: serializedUser,
    items,
    shippingAddress: doc.shippingAddress as OrderDTO["shippingAddress"],
    subtotal: Number(doc.subtotal),
    shippingFee: Number(doc.shippingFee),
    total: Number(doc.total),
    paymentMethod: "COD",
    status: doc.status as OrderStatus,
    statusHistory: history,
    deliveredAt: doc.deliveredAt ? new Date(doc.deliveredAt as string).toISOString() : undefined,
    createdAt: new Date(doc.createdAt as string).toISOString(),
    updatedAt: new Date(doc.updatedAt as string).toISOString(),
  };
}

function generateOrderNumber(): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `SK-${datePart}-${rand}`;
}

export async function createOrderFromUserCart(
  userId: string,
  shippingAddress: ShippingAddressInput
): Promise<OrderDTO> {
  await connectToDatabase();

  const cart = await Cart.findOne({ user: userId }).lean();
  if (!cart || cart.items.length === 0) {
    throw new ServiceError("Your cart is empty.", 400);
  }

  const productIds = cart.items.map((i) => i.product);
  const products = await Product.find({ _id: { $in: productIds } }).lean();
  const productMap = new Map(products.map((p) => [String(p._id), p]));

  // Validate availability before decrementing stock
  for (const item of cart.items) {
    const prod = productMap.get(String(item.product));
    if (!prod || !prod.isActive) {
      throw new ServiceError("One or more products in your cart are no longer available.", 409);
    }
    if (prod.stock < item.quantity) {
      throw new ServiceError(
        `Insufficient stock for "${prod.name}". Only ${prod.stock} left.`,
        409
      );
    }
  }

  // Atomically decrement stock for each item, rolling back if a concurrent checkout wins
  const decremented: { productId: mongoose.Types.ObjectId; quantity: number }[] = [];
  try {
    for (const item of cart.items) {
      const updated = await Product.findOneAndUpdate(
        { _id: item.product, isActive: true, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } },
        { new: true }
      );
      if (!updated) {
        const prod = productMap.get(String(item.product));
        throw new ServiceError(
          `"${prod?.name ?? "Product"}" went out of stock during checkout.`,
          409
        );
      }
      decremented.push({ productId: item.product, quantity: item.quantity });
    }

    const orderItems = cart.items.map((item) => {
      const prod = productMap.get(String(item.product))!;
      return {
        product: prod._id,
        name: prod.name,
        image: prod.images[0] || "/images/logo.webp",
        price: prod.price,
        variant: item.variant || "Standard",
        quantity: item.quantity,
      };
    });

    const subtotal = orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const shippingFee = calculateShippingFee(subtotal);
    const total = subtotal + shippingFee;

    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      user: userId,
      items: orderItems,
      shippingAddress,
      subtotal,
      shippingFee,
      total,
      paymentMethod: "COD",
      status: "PENDING",
      statusHistory: [
        {
          status: "PENDING",
          changedBy: new mongoose.Types.ObjectId(userId),
          role: "USER",
          note: "Order placed (Cash on Delivery)",
          changedAt: new Date(),
        },
      ],
    });

    await Cart.findOneAndUpdate({ user: userId }, { $set: { items: [] } });
    return serializeOrder(order.toObject() as unknown as Record<string, unknown>);
  } catch (error) {
    // Roll back stock decrements on any failure before order creation completes
    await Promise.all(
      decremented.map((d) =>
        Product.updateOne({ _id: d.productId }, { $inc: { stock: d.quantity } })
      )
    );
    throw error;
  }
}

export async function transitionOrderStatus(params: {
  orderId: string;
  targetStatus: OrderStatus;
  actorId: string;
  actorRole: ActorRole;
  reason?: string;
}): Promise<OrderDTO> {
  if (!mongoose.Types.ObjectId.isValid(params.orderId)) {
    throw new ServiceError("Order not found.", 404);
  }
  await connectToDatabase();

  const order = await Order.findById(params.orderId);
  if (!order) {
    throw new ServiceError("Order not found.", 404);
  }

  if (params.actorRole === "USER" && String(order.user) !== params.actorId) {
    throw new ServiceError("You do not have access to this order.", 403);
  }

  const check = validateTransition(order.status, params.targetStatus, params.actorRole, {
    reason: params.reason,
    deliveredAt: order.deliveredAt,
  });

  if (!check.ok) {
    throw new ServiceError(check.error, 409);
  }

  const now = new Date();
  const setFields: Record<string, unknown> = { status: params.targetStatus };
  if (params.targetStatus === "DELIVERED") {
    setFields.deliveredAt = now;
  }

  // Condition on current status prevents concurrent double-transitions
  const updated = await Order.findOneAndUpdate(
    { _id: order._id, status: order.status },
    {
      $set: setFields,
      $push: {
        statusHistory: {
          status: params.targetStatus,
          changedBy: new mongoose.Types.ObjectId(params.actorId),
          role: params.actorRole,
          note: params.reason?.trim() || undefined,
          changedAt: now,
        },
      },
    },
    { new: true }
  )
    .populate("user", "name email")
    .lean();

  if (!updated) {
    throw new ServiceError("Order status changed concurrently. Please refresh and try again.", 409);
  }

  if (STOCK_RESTORE_STATUSES.has(params.targetStatus)) {
    await Promise.all(
      order.items.map((item) =>
        Product.updateOne({ _id: item.product }, { $inc: { stock: item.quantity } })
      )
    );
  }

  if (params.targetStatus === "DELIVERED") {
    await RevenueEntry.updateOne(
      { order: order._id, type: "SALE" },
      { $setOnInsert: { order: order._id, type: "SALE", amount: order.total, createdAt: now } },
      { upsert: true }
    );
  } else if (params.targetStatus === "RETURNED") {
    await RevenueEntry.updateOne(
      { order: order._id, type: "REFUND" },
      { $setOnInsert: { order: order._id, type: "REFUND", amount: -order.total, createdAt: now } },
      { upsert: true }
    );
  }

  return serializeOrder(updated as unknown as Record<string, unknown>);
}

export async function listUserOrders(userId: string, statusGroup?: string): Promise<OrderDTO[]> {
  await connectToDatabase();
  const filter: Record<string, unknown> = { user: userId };

  if (statusGroup === "active") {
    filter.status = { $in: ["PENDING", "CONFIRMED", "SHIPPED"] };
  } else if (statusGroup === "delivered") {
    filter.status = "DELIVERED";
  } else if (statusGroup === "cancelled") {
    filter.status = { $in: ["CANCELLED", "REJECTED"] };
  } else if (statusGroup === "returns") {
    filter.status = { $in: ["RETURN_REQUESTED", "RETURNED", "RETURN_REJECTED"] };
  }

  const docs = await Order.find(filter).sort({ createdAt: -1 }).lean();
  return docs.map((d) => serializeOrder(d as unknown as Record<string, unknown>));
}

export async function listAdminOrders(options: {
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
}) {
  await connectToDatabase();
  const page = Math.max(1, Number(options.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(options.limit) || 15));
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = {};
  if (options.status && options.status !== "ALL") {
    filter.status = options.status;
  }

  if (options.search && options.search.trim()) {
    const q = options.search.trim();
    const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    const matchingUsers = await mongoose.models.User.find({ email: rx }).select("_id").lean();
    const userIds = matchingUsers.map((u) => u._id);
    filter.$or = [{ orderNumber: rx }, ...(userIds.length > 0 ? [{ user: { $in: userIds } }] : [])];
  }

  const [docs, total] = await Promise.all([
    Order.find(filter)
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Order.countDocuments(filter),
  ]);

  return {
    orders: docs.map((d) => serializeOrder(d as unknown as Record<string, unknown>)),
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function getOrderByIdForActor(
  orderId: string,
  actorId: string,
  actorRole: ActorRole
): Promise<OrderDTO | null> {
  if (!mongoose.Types.ObjectId.isValid(orderId)) return null;
  await connectToDatabase();

  const doc = await Order.findById(orderId).populate("user", "name email").lean();
  if (!doc) return null;

  const ownerId =
    doc.user && typeof doc.user === "object" && "_id" in doc.user
      ? String((doc.user as { _id: unknown })._id)
      : String(doc.user);

  if (actorRole !== "ADMIN" && ownerId !== actorId) {
    return null;
  }

  return serializeOrder(doc as unknown as Record<string, unknown>);
}
