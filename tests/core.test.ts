import test from "node:test";
import assert from "node:assert/strict";
import {
  getAllowedNextTransitions,
  isWithinReturnWindow,
  validateTransition,
} from "../src/lib/order-status";
import { getDashboardDateRanges } from "../src/lib/date-ranges";
import { calculateShippingFee } from "../src/lib/pricing";
import { mergeRawCartItems } from "../src/lib/services/cart.service";
import { shippingAddressSchema } from "../src/lib/validations/order";

test("order status transitions enforce state machine and roles", () => {
  assert.equal(validateTransition("PENDING", "CONFIRMED", "ADMIN").ok, true);
  assert.equal(validateTransition("PENDING", "CONFIRMED", "USER").ok, false);
  assert.equal(validateTransition("PENDING", "CANCELLED", "USER", { reason: "Changed mind" }).ok, true);
  assert.equal(validateTransition("PENDING", "CANCELLED", "USER", { reason: "" }).ok, false);

  // Blocked transitions
  assert.equal(validateTransition("SHIPPED", "CANCELLED", "USER", { reason: "Too late" }).ok, false);
  assert.equal(validateTransition("DELIVERED", "REJECTED", "ADMIN", { reason: "Nope" }).ok, false);
  assert.equal(validateTransition("PENDING", "DELIVERED", "ADMIN").ok, false);
  assert.equal(validateTransition("CANCELLED", "CONFIRMED", "ADMIN").ok, false);
});

test("return window allows returns within 7 days and blocks after", () => {
  const now = new Date("2026-12-10T12:00:00Z");
  const threeDaysAgo = new Date("2026-12-07T12:00:00Z");
  const tenDaysAgo = new Date("2026-11-30T12:00:00Z");

  assert.equal(isWithinReturnWindow(threeDaysAgo, now), true);
  assert.equal(isWithinReturnWindow(tenDaysAgo, now), false);

  assert.equal(
    validateTransition("DELIVERED", "RETURN_REQUESTED", "USER", {
      reason: "Defective screen",
      deliveredAt: threeDaysAgo,
      now,
    }).ok,
    true
  );

  assert.equal(
    validateTransition("DELIVERED", "RETURN_REQUESTED", "USER", {
      reason: "Defective screen",
      deliveredAt: tenDaysAgo,
      now,
    }).ok,
    false
  );

  assert.equal(getAllowedNextTransitions("DELIVERED", "USER", tenDaysAgo, now).length, 0);
});

test("dashboard date ranges compute Monday-start week boundaries", () => {
  // Wednesday Dec 9, 2026 15:30 local
  const ref = new Date(2026, 11, 9, 15, 30, 0, 0);
  const ranges = getDashboardDateRanges(ref);

  assert.equal(ranges.todayStart.getDate(), 9);
  assert.equal(ranges.todayStart.getHours(), 0);
  assert.equal(ranges.yesterdayStart.getDate(), 8);
  assert.equal(ranges.thisWeekStart.getDate(), 7); // Monday Dec 7
  assert.equal(ranges.lastWeekStart.getDate(), 30); // Monday Nov 30
});

test("cart merge sums matching product+variant pairs", () => {
  const merged = mergeRawCartItems(
    [
      { productId: "p1", variant: "Black", quantity: 2 },
      { productId: "p2", variant: "Standard", quantity: 1 },
    ],
    [
      { productId: "p1", variant: "Black", quantity: 3 },
      { productId: "p1", variant: "Silver", quantity: 1 },
    ]
  );

  assert.equal(merged.length, 3);
  assert.equal(merged.find((i) => i.productId === "p1" && i.variant === "Black")?.quantity, 5);
  assert.equal(merged.find((i) => i.productId === "p1" && i.variant === "Silver")?.quantity, 1);
});

test("shipping fee calculation and address validation", () => {
  assert.equal(calculateShippingFee(0), 0);
  assert.equal(calculateShippingFee(500), 49);
  assert.equal(calculateShippingFee(999), 0);

  const valid = shippingAddressSchema.safeParse({
    fullName: "Jaydip Valiya",
    phone: "9876543210",
    addressLine: "12 MG Road, Navrangpura",
    city: "Ahmedabad",
    state: "Gujarat",
    pincode: "380009",
  });
  assert.equal(valid.success, true);
});
