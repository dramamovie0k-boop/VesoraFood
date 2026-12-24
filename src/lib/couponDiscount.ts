export function couponDiscountFor(subtotal: number, coupon?: {
  discountType: string;
  discountValue: number;
} | null) {
  if (!coupon || coupon.discountType === "free_shipping") return 0;
  const amount = coupon.discountType === "percentage"
    ? Math.round(subtotal * coupon.discountValue / 100)
    : coupon.discountValue;
  return Math.min(subtotal, amount);
}
