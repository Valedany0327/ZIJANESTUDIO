// Tipos del lado del cliente. Los productos provienen de la base de datos
// (Prisma) y se serializan a esta forma plana para los componentes cliente.

export type Brand = string;
export type Category = string;

export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string;
  line: string;
  category: string;
  price: number;
  compareAtPrice?: number | null;
  size: string;
  concern: string[];
  hairType: string[];
  description: string;
  highlights: string[];
  image: string;
  stock: number;
  featured?: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type OrderStatus =
  | "PENDING_PAYMENT"
  | "PAID"
  | "PREPARING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export interface OrderView {
  id: string;
  createdAt: string;
  status: OrderStatus;
  total: number;
  subtotal: number;
  shippingCost: number;
  discount: number;
  items: { name: string; quantity: number; price: number }[];
  customerName: string;
  city: string;
  department: string;
}
