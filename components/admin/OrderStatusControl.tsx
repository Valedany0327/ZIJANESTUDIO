"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const STATUSES = [
  ["PENDING_PAYMENT", "Pendiente de pago"],
  ["PAID", "Pago confirmado"],
  ["PREPARING", "En preparación"],
  ["SHIPPED", "Enviado"],
  ["DELIVERED", "Entregado"],
  ["CANCELLED", "Cancelado"],
] as const;

export default function OrderStatusControl({
  orderId,
  status,
}: {
  orderId: string;
  status: string;
}) {
  const router = useRouter();
  const [value, setValue] = useState(status);
  const [saving, setSaving] = useState(false);

  async function change(next: string) {
    setValue(next);
    setSaving(true);
    await fetch(`/api/admin/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    setSaving(false);
    router.refresh();
  }

  return (
    <select
      value={value}
      disabled={saving}
      onChange={(e) => change(e.target.value)}
      className="field !py-2 text-xs"
    >
      {STATUSES.map(([v, l]) => (
        <option key={v} value={v}>{l}</option>
      ))}
    </select>
  );
}
