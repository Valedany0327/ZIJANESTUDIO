import { prisma } from "@/lib/prisma";
import CouponManager from "@/components/admin/CouponManager";

export const dynamic = "force-dynamic";

export default async function AdminCouponsPage() {
  const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: "desc" } });
  const plain = coupons.map((c) => ({
    id: c.id, code: c.code, type: c.type, value: c.value,
    minSubtotal: c.minSubtotal, maxUses: c.maxUses, usedCount: c.usedCount, active: c.active,
  }));
  return (
    <div>
      <h2 className="mb-6 font-display text-2xl text-cream">Cupones de descuento</h2>
      <CouponManager coupons={plain} />
    </div>
  );
}
