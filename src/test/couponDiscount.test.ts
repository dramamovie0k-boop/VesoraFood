import { expect, test } from "vitest";
import { couponDiscountFor } from "@/lib/couponDiscount";

test("coupon follows quantity changes and never exceeds subtotal", () => {
  const coupon = {discountType: "percentage", discountValue: 10};
  expect(couponDiscountFor(100, coupon)).toBe(10);
  expect(couponDiscountFor(200, coupon)).toBe(20);
  expect(couponDiscountFor(5, {...coupon, discountType: "fixed"})).toBe(5);
  expect(couponDiscountFor(5, {...coupon, discountType: "free_shipping"})).toBe(0);
});
