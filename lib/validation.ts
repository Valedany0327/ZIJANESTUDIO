import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(2, "Nombre demasiado corto").max(80),
  email: z.string().email("Correo inválido").max(120),
  phone: z
    .string()
    .min(7)
    .max(20)
    .regex(/^[0-9+\s()-]+$/, "Teléfono inválido")
    .optional()
    .or(z.literal("")),
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres").max(100),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const forgotSchema = z.object({
  email: z.string().email(),
});

export const resetSchema = z.object({
  token: z.string().min(10),
  password: z.string().min(8).max(100),
});

export const addressSchema = z.object({
  customerName: z.string().min(2).max(80),
  email: z.string().email(),
  phone: z.string().min(7).max(20),
  department: z.string().min(2).max(60),
  city: z.string().min(2).max(80),
  address: z.string().min(5).max(200),
});

export const checkoutItemSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().min(1).max(50),
});

export const checkoutSchema = addressSchema.extend({
  items: z.array(checkoutItemSchema).min(1, "El carrito está vacío"),
  couponCode: z.string().max(40).optional().or(z.literal("")),
  paymentProvider: z.enum(["WOMPI", "MERCADOPAGO", "WHATSAPP"]),
});

export const reviewSchema = z.object({
  productId: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  title: z.string().max(120).optional().or(z.literal("")),
  body: z.string().min(10, "Escribe al menos 10 caracteres").max(2000),
  photos: z.array(z.string().url()).max(4).optional(),
});

export const couponInputSchema = z.object({
  code: z.string().min(2).max(40),
  subtotal: z.number().int().min(0),
});

export const productSchema = z.object({
  slug: z.string().min(2).max(120),
  name: z.string().min(2).max(140),
  brand: z.string().min(1).max(60),
  line: z.string().min(1).max(60),
  category: z.string().min(1).max(60),
  price: z.number().int().min(0),
  compareAtPrice: z.number().int().min(0).nullable().optional(),
  size: z.string().min(1).max(40),
  description: z.string().min(1).max(4000),
  highlights: z.array(z.string().max(160)).max(8),
  concern: z.array(z.string().max(60)).max(12),
  hairType: z.array(z.string().max(60)).max(12),
  image: z.string().max(300),
  stock: z.number().int().min(0),
  weightGrams: z.number().int().min(1).max(20000),
  featured: z.boolean(),
  active: z.boolean(),
});

export const couponAdminSchema = z.object({
  code: z.string().min(2).max(40),
  type: z.enum(["PERCENT", "FIXED"]),
  value: z.number().int().min(1),
  minSubtotal: z.number().int().min(0).nullable().optional(),
  maxUses: z.number().int().min(1).nullable().optional(),
  expiresAt: z.string().nullable().optional(),
  active: z.boolean(),
});
