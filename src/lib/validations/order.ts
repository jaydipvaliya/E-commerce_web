import { z } from "zod";
import { ORDER_STATUSES } from "@/lib/order-status";

export const shippingAddressSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(80),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s]{7,15}$/, "Enter a valid phone number"),
  addressLine: z.string().trim().min(5, "Address line must be at least 5 characters").max(200),
  city: z.string().trim().min(2, "City is required").max(60),
  state: z.string().trim().min(2, "State is required").max(60),
  pincode: z
    .string()
    .trim()
    .regex(/^[0-9A-Za-z\-\s]{4,10}$/, "Enter a valid postal/pincode"),
});

export const orderStatusUpdateSchema = z.object({
  orderId: z.string().trim().min(1, "Order ID is required"),
  targetStatus: z.enum(ORDER_STATUSES),
  reason: z.string().trim().max(300).optional(),
});

export type ShippingAddressInput = z.infer<typeof shippingAddressSchema>;
export type OrderStatusUpdateInput = z.infer<typeof orderStatusUpdateSchema>;
