import { formatCOP } from "@/lib/utils";

interface InvoiceOrder {
  id: string;
  createdAt: Date;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  department: string;
  subtotal: number;
  shippingCost: number;
  discount: number;
  total: number;
  couponCode?: string | null;
  status: string;
  items: { name: string; price: number; quantity: number }[];
}

const NIT = process.env.INVOICE_NIT || "—";
const LEGAL_NAME = process.env.INVOICE_LEGAL_NAME || "zijanestudio";

export function buildInvoiceHtml(order: InvoiceOrder): string {
  const rows = order.items
    .map(
      (i) => `<tr>
        <td style="padding:8px 6px;border-bottom:1px solid #eee">${escapeHtml(i.name)}</td>
        <td style="padding:8px 6px;border-bottom:1px solid #eee;text-align:center">${i.quantity}</td>
        <td style="padding:8px 6px;border-bottom:1px solid #eee;text-align:right">${formatCOP(i.price)}</td>
        <td style="padding:8px 6px;border-bottom:1px solid #eee;text-align:right">${formatCOP(i.price * i.quantity)}</td>
      </tr>`
    )
    .join("");

  const date = new Intl.DateTimeFormat("es-CO", { dateStyle: "long", timeStyle: "short" }).format(
    order.createdAt
  );

  return `<!doctype html><html lang="es"><head><meta charset="utf-8">
  <title>Factura ${order.id}</title>
  <style>
    @media print { .no-print { display:none } }
    body{font-family:Arial,Helvetica,sans-serif;color:#111;max-width:760px;margin:0 auto;padding:32px}
    .head{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #C6A15B;padding-bottom:16px}
    h1{font-size:22px;letter-spacing:.14em;margin:0;color:#0A0A0A}
    table{width:100%;border-collapse:collapse;margin-top:20px;font-size:14px}
    th{text-align:left;font-size:12px;text-transform:uppercase;letter-spacing:.06em;color:#666;border-bottom:2px solid #ddd;padding:8px 6px}
    .totals{margin-top:16px;margin-left:auto;width:280px;font-size:14px}
    .totals div{display:flex;justify-content:space-between;padding:4px 0}
    .grand{font-size:18px;font-weight:bold;border-top:2px solid #C6A15B;margin-top:6px;padding-top:8px}
    .muted{color:#666;font-size:13px;line-height:1.5}
    .btn{display:inline-block;margin:18px 0;background:#0A0A0A;color:#fff;padding:10px 20px;border-radius:8px;text-decoration:none;cursor:pointer;border:none;font-size:14px}
  </style></head><body>
    <div class="head">
      <div>
        <h1>ZIJANE STUDIO</h1>
        <p class="muted">${escapeHtml(LEGAL_NAME)}<br>NIT: ${escapeHtml(NIT)}</p>
      </div>
      <div style="text-align:right">
        <p class="muted"><strong>Factura de venta</strong><br>N.º ${escapeHtml(order.id)}<br>${date}</p>
      </div>
    </div>
    <div style="margin-top:18px" class="muted">
      <strong>Cliente:</strong> ${escapeHtml(order.customerName)}<br>
      ${escapeHtml(order.email)} · ${escapeHtml(order.phone)}<br>
      ${escapeHtml(order.address)}, ${escapeHtml(order.city)}, ${escapeHtml(order.department)}
    </div>
    <table>
      <thead><tr><th>Producto</th><th style="text-align:center">Cant.</th><th style="text-align:right">Precio</th><th style="text-align:right">Subtotal</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="totals">
      <div><span>Subtotal</span><span>${formatCOP(order.subtotal)}</span></div>
      ${order.discount > 0 ? `<div><span>Descuento${order.couponCode ? ` (${escapeHtml(order.couponCode)})` : ""}</span><span>- ${formatCOP(order.discount)}</span></div>` : ""}
      <div><span>Envío</span><span>${order.shippingCost === 0 ? "Gratis" : formatCOP(order.shippingCost)}</span></div>
      <div class="grand"><span>Total</span><span>${formatCOP(order.total)}</span></div>
    </div>
    <p class="muted" style="margin-top:26px">Estado del pedido: <strong>${escapeHtml(order.status)}</strong></p>
    <button class="btn no-print" onclick="window.print()">Imprimir / Guardar PDF</button>
  </body></html>`;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
