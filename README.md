# zijanestudio — Tienda capilar de nivel empresarial

Tienda virtual premium de productos capilares originales (Kérastase y L'Oréal
Professionnel) para Colombia, construida con **Next.js 14 (App Router)**,
**Prisma + PostgreSQL**, **NextAuth**, y pagos con **Wompi** y **Mercado Pago**.

## Funcionalidades

- **Catálogo y carrito** con búsqueda, filtros y favoritos.
- **Cuentas de usuario**: registro, inicio de sesión, recuperación de contraseña
  (con token por correo), historial de pedidos y lista de deseos.
- **Pagos reales**:
  - **Wompi** (PSE, tarjetas crédito/débito, Nequi, Daviplata) vía Web Checkout con
    firma de integridad.
  - **Mercado Pago** vía preferencia de pago.
  - Ambos con **webhooks firmados** que confirman el pago y descuentan inventario.
  - Fallback automático a **WhatsApp** si no hay llaves configuradas.
- **Cálculo automático de envío** por región de Colombia + envío gratis por umbral.
- **Cupones de descuento** (porcentaje o monto fijo, con mínimo, vencimiento y usos).
- **Seguimiento de pedidos** por número, con línea de estado.
- **Reseñas con fotos** (verificadas automáticamente si el usuario compró el producto).
- **Facturación**: factura imprimible / PDF por pedido.
- **Notificaciones por correo** (bienvenida, confirmación de pedido, cambios de estado,
  recuperación de contraseña).
- **Panel de administración** (`/admin`, solo rol ADMIN):
  - Tablero con ventas, número de pedidos, clientes e inventario bajo.
  - Gestión de productos e inventario (crear, editar, desactivar).
  - Gestión de pedidos con cambio de estado.
  - Listado de clientes con total gastado.
  - Gestión de cupones.
- **Seguridad**: contraseñas con bcrypt, validación con zod, rate limiting,
  protección de rutas por rol (middleware), cabeceras de seguridad, webhooks firmados,
  y recálculo de precios en el servidor (nunca se confía en el cliente).

## Puesta en marcha (local)

Requisitos: Node.js 18+ y una base de datos PostgreSQL.

```bash
# 1. Instalar dependencias (genera el cliente de Prisma automáticamente)
npm install

# 2. Configurar variables de entorno
cp .env.example .env.local
#   Edita .env.local y define al menos DATABASE_URL y NEXTAUTH_SECRET
#   Genera el secreto:  openssl rand -base64 32

# 3. Crear las tablas y sembrar datos (18 productos + admin + cupones)
npx prisma migrate dev --name init
npm run db:seed

# 4. Ejecutar
npm run dev
```

Abre http://localhost:3000

**Admin inicial** (definido por el seed, cámbialo tras el primer ingreso):
`admin@zijanestudio.com` / `Admin1234!` → entra en `/ingresar` y ve a `/admin`.

> Sin `SMTP_*` configurado, los correos se imprimen en la consola del servidor
> (útil para ver el enlace de recuperación de contraseña en desarrollo).

## Despliegue en Vercel

1. Sube el repositorio a GitHub y créalo como proyecto en Vercel.
2. Crea una base de datos PostgreSQL (Supabase, Neon o Vercel Postgres) y copia su
   cadena de conexión en `DATABASE_URL`.
3. Define todas las variables de `.env.example` en Vercel (Project → Settings → Environment
   Variables). Ajusta `NEXTAUTH_URL` y `NEXT_PUBLIC_SITE_URL` a tu dominio.
4. En el primer despliegue, ejecuta las migraciones y el seed una vez:
   `npx prisma migrate deploy` y `npm run db:seed` (por ejemplo desde tu máquina apuntando
   a la base de datos de producción).

### URLs de webhook (configúralas en cada pasarela)

- Wompi:        `https://TU-DOMINIO/api/webhooks/wompi`
- Mercado Pago: `https://TU-DOMINIO/api/webhooks/mercadopago`

## Pendientes recomendados para producción

- **Fotos de reseñas**: en Vercel el sistema de archivos es efímero. Reemplaza la lógica
  de `app/api/upload/route.ts` por un proveedor como **Cloudinary**, **AWS S3** o
  **Vercel Blob** (deja el resto del flujo igual, solo cambia dónde se guarda la imagen).
- **Rate limiting distribuido**: `lib/rate-limit.ts` usa memoria local; con múltiples
  instancias usa Upstash Redis.
- **Facturación electrónica DIAN**: la factura actual es un comprobante imprimible;
  intégrala con un proveedor tecnológico autorizado si necesitas factura electrónica legal.

## Estructura

- `prisma/schema.prisma` — modelo de datos.
- `lib/` — lógica de negocio (pagos, envío, cupones, correo, sesión, facturación).
- `app/api/` — endpoints (checkout, webhooks, auth, admin, reseñas, etc.).
- `app/admin/` — panel de administración.
- `components/` — interfaz de la tienda.
