import nodemailer from "nodemailer";

const FROM = process.env.EMAIL_FROM || "zijanestudio <no-reply@zijanestudio.com>";
const SITE = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

function getTransport() {
  const host = process.env.SMTP_HOST;
  if (!host) return null;
  return nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: process.env.SMTP_USER
      ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
      : undefined,
  });
}

async function send(to: string, subject: string, html: string) {
  const transport = getTransport();
  if (!transport) {
    // Sin SMTP configurado: registra en consola (útil en desarrollo).
    console.info(`\n[email→${to}] ${subject}\n${html}\n`);
    return { delivered: false };
  }
  await transport.sendMail({ from: FROM, to, subject, html });
  return { delivered: true };
}

function shell(title: string, inner: string) {
  return `<div style="font-family:Arial,Helvetica,sans-serif;background:#0A0A0A;color:#F6F3EC;padding:32px">
    <div style="max-width:560px;margin:0 auto;background:#141414;border:1px solid rgba(198,161,91,.25);border-radius:14px;overflow:hidden">
      <div style="padding:22px 28px;border-bottom:1px solid rgba(255,255,255,.08)">
        <span style="font-size:20px;letter-spacing:.18em;color:#C6A15B">ZIJANE&nbsp;STUDIO</span>
      </div>
      <div style="padding:28px">
        <h1 style="font-size:20px;margin:0 0 14px;color:#F6F3EC">${title}</h1>
        ${inner}
      </div>
      <div style="padding:18px 28px;border-top:1px solid rgba(255,255,255,.08);font-size:12px;color:#9a958a">
        zijanestudio · Productos capilares originales · Colombia
      </div>
    </div>
  </div>`;
}

export function sendWelcomeEmail(to: string, name: string) {
  return send(
    to,
    "Bienvenida a zijanestudio",
    shell(
      `Hola ${name}, tu cuenta está lista`,
      `<p style="color:#c9c4b8;line-height:1.6">Gracias por registrarte. Ya puedes comprar productos originales de Kérastase y L'Oréal Professionnel, guardar favoritos y seguir tus pedidos.</p>
       <a href="${SITE}/catalogo" style="display:inline-block;margin-top:14px;background:#C6A15B;color:#0A0A0A;text-decoration:none;padding:12px 22px;border-radius:9px;font-weight:bold">Explorar catálogo</a>`
    )
  );
}

export function sendPasswordResetEmail(to: string, token: string) {
  const link = `${SITE}/recuperar/${token}`;
  return send(
    to,
    "Recupera tu contraseña",
    shell(
      "Restablecer contraseña",
      `<p style="color:#c9c4b8;line-height:1.6">Recibimos una solicitud para restablecer tu contraseña. El enlace vence en 1 hora.</p>
       <a href="${link}" style="display:inline-block;margin-top:14px;background:#C6A15B;color:#0A0A0A;text-decoration:none;padding:12px 22px;border-radius:9px;font-weight:bold">Crear nueva contraseña</a>
       <p style="color:#8a857a;font-size:12px;margin-top:16px">Si no fuiste tú, ignora este correo.</p>`
    )
  );
}

export function sendOrderConfirmationEmail(
  to: string,
  order: { id: string; total: number; customerName: string }
) {
  const link = `${SITE}/seguimiento?order=${order.id}`;
  const money = new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(order.total);
  return send(
    to,
    `Pedido ${order.id} recibido`,
    shell(
      `Gracias por tu compra, ${order.customerName}`,
      `<p style="color:#c9c4b8;line-height:1.6">Tu pedido <strong style="color:#F6F3EC">${order.id}</strong> por <strong style="color:#C6A15B">${money}</strong> fue registrado. Te avisaremos cuando el pago se confirme y cuando sea despachado.</p>
       <a href="${link}" style="display:inline-block;margin-top:14px;background:#C6A15B;color:#0A0A0A;text-decoration:none;padding:12px 22px;border-radius:9px;font-weight:bold">Seguir mi pedido</a>`
    )
  );
}

export function sendOrderStatusEmail(
  to: string,
  order: { id: string; status: string; customerName: string }
) {
  const link = `${SITE}/seguimiento?order=${order.id}`;
  return send(
    to,
    `Actualización de tu pedido ${order.id}`,
    shell(
      `Novedad en tu pedido`,
      `<p style="color:#c9c4b8;line-height:1.6">Hola ${order.customerName}, el estado de tu pedido <strong style="color:#F6F3EC">${order.id}</strong> cambió a <strong style="color:#C6A15B">${order.status}</strong>.</p>
       <a href="${link}" style="display:inline-block;margin-top:14px;background:#C6A15B;color:#0A0A0A;text-decoration:none;padding:12px 22px;border-radius:9px;font-weight:bold">Ver seguimiento</a>`
    )
  );
}
