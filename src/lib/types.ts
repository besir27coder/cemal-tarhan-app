export type ProductImage = { src: string; variants: Record<string, string>; alt: string };

export type Product = {
  id: string;
  name: string;
  brand: string | null;
  description: string;
  cat: string;
  sub: string;
  categoryId: string | null;
  price: number;
  basePrice: number;
  salePrice: number | null;
  image: string;
  imageVariants: Record<string, string>;
  gallery: ProductImage[];
  sizes: number[];
  stock: { size: number; quantity: number | null }[];
  isNew: boolean;
  badge: string | null;
  imageAlt: string;
  url: string;
};

export type Pricing = {
  shippingFee: number;
  freeShippingThreshold: number;
  cashOnDeliveryFee: number;
  cartDiscountThreshold: number;
  cartDiscountAmount: number;
};

export type Catalog = {
  version: number;
  products: Product[];
  categoryPaths: string[];
  pricing: Pricing;
  support: { phone: string; href: string; whatsapp: string; email: string };
};

export type CartLine = { lineId: string; productId: string; size: number };

export type CheckoutInfo = { ad: string; tel: string; eposta: string; il: string; ilce: string; adres: string; not?: string };
