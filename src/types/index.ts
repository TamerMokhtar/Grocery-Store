export type Category =
  | 'Fruits'
  | 'Vegetables'
  | 'Dairy'
  | 'Bakery'
  | 'Meat & Fish'
  | 'Beverages'
  | 'Snacks'
  | 'Pantry';

export interface Product {
  id: string;
  name: string;
  category: Category;
  /** Regular price in USD. */
  price: number;
  /** "lb", "each", "pack"… */
  unit: string;
  rating: number;
  reviews: number;
  stock: number;
  emoji: string;
  description: string;
  organic: boolean;
  /** 0–100. 0 means "not on sale". */
  discountPercent: number;
}

/** A product joined with its cart quantity and the price the customer actually pays. */
export interface PricedLine {
  product: Product;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface CustomerInfo {
  fullName: string;
  email: string;
  address: string;
  city: string;
  zip: string;
}

export interface PriceBreakdown {
  subtotal: number;
  discount: number;
  shipping: number;
  tax: number;
  total: number;
}

export interface OrderLine {
  productId: string;
  name: string;
  emoji: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface Order {
  id: string;
  createdAt: string;
  customer: CustomerInfo;
  paymentLabel: string;
  lines: OrderLine[];
  breakdown: PriceBreakdown;
  couponCode: string | null;
}

export type RequestStatus = 'idle' | 'loading' | 'succeeded' | 'failed';
