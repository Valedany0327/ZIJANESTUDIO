import type { Coupon } from "@prisma/client";

export interface CouponResult {
  valid: boolean;
  discount: number;
  reason?: string;
  code?: string;
}

export function evaluateCoupon(coupon: Coupon | null, subtotal: number): CouponResult {
  if (!coupon) return { valid: false, discount: 0, reason: "Cupón no encontrado" };
  if (!coupon.active) return { valid: false, discount: 0, reason: "Cupón inactivo" };
  if (coupon.expiresAt && coupon.expiresAt.getTime() < Date.now())
    return { valid: false, discount: 0, reason: "Cupón vencido" };
  if (coupon.maxUses != null && coupon.usedCount >= coupon.maxUses)
    return { valid: false, discount: 0, reason: "Cupón agotado" };
  if (coupon.minSubtotal != null && subtotal < coupon.minSubtotal)
    return {
      valid: false,
      discount: 0,
      reason: `Compra mínima no alcanzada`,
    };

  const raw =
    coupon.type === "PERCENT"
      ? Math.round((subtotal * coupon.value) / 100)
      : coupon.value;
  const discount = Math.min(raw, subtotal);
  return { valid: true, discount, code: coupon.code };
}
