import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { quoteShipping } from "@/lib/shipping";

const schema = z.object({
  department: z.string().min(2),
  items: z.array(z.object({ productId: z.string(), quantity: z.number().int().min(1) })).min(1),
});

export async function POST(req: Request) {
  const json = await req.json().catch(() => null);
  const parsed = schema.safeParse(json);
  if (!parsed.success) return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });

  const ids = parsed.data.items.map((i) => i.productId);
  const products = await prisma.product.findMany({ where: { id: { in: ids } } });
  let subtotal = 0;
  let weight = 0;
  for (const item of parsed.data.items) {
    const p = products.find((x) => x.id === item.productId);
    if (!p) continue;
    subtotal += p.price * item.quantity;
    weight += p.weightGrams * item.quantity;
  }
  const quote = quoteShipping({ department: parsed.data.department, subtotal, weightGrams: weight });
  return NextResponse.json(quote);
}
