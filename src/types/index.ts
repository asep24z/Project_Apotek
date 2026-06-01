export interface Product {
  id: string;
  name: string;
  slug: string;
  brand: string;
  category: string;
  price: number;
  originalPrice: number | null;
  stock: number;
  description: string;
  imageUrl: string; // can be emoji, URL path, or illustration
  requiresPrescription: boolean;
  badge?: string | null; // e.g. "Promo", "Terlaris", "Diskon"
  deliveryOptions?: ("24 Menit" | "1 Jam" | "Reguler")[];
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string; // emoji or SVG key
  color: string; // Tailwind bg class
  textColor: string; // Tailwind text class
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  address: string;
  phone: string;
}

export interface Order {
  id: string;
  userId: string;
  items: CartItem[];
  totalPrice: number;
  status: 'PENDING' | 'PAID' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
  deliveryType: '24 Menit' | '1 Jam' | 'Reguler';
  createdAt: string;
}
