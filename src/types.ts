export type Category =
  | 'smartphones'
  | 'iphones'
  | 'accessories'
  | 'home-appliances'
  | 'home appliances'
  | 'phone'
  | 'accessory'
  | 'audio'
  | 'appliance';

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: Category;
  price: number;
  mrp: number;
  rating: number;
  reviews: number;
  color: string;
  colors?: string[];
  badge?: string;
  specs: string[];
  stock: number;
  reorderAt: number;
  sku: string;
  description: string;
  storage?: string[];
  image?: string;
  images?: string[];
  subCategory?: string;
  emi?: number;
  warrantyMonths?: number;
  returnDays?: number;
}

export interface CartLine {
  id: string;
  qty: number;
}

export type OrderStatus = 'Placed' | 'Packed' | 'Shipped' | 'Delivered' | 'Cancelled';

export interface OrderItem {
  productId: string;
  name: string;
  qty: number;
  price: number;
}

export interface Order {
  id: string;
  customer: string;
  phone: string;
  email?: string;
  city: string;
  address: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  cancelReason?: string;
  payment: string;
  paymentStatus?: 'Pending' | 'Paid' | 'Failed' | 'Refunded';
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  date: string;
}

export type TicketStatus = 'Open' | 'In Progress' | 'Ready' | 'Closed';

export interface Ticket {
  id: string;
  userId?: string;
  customer: string;
  phone: string;
  device: string;
  issue: string;
  status: TicketStatus;
  tech: string;
  eta: string;
  cost: number;
}

export interface Testimonial {
  name: string;
  meta: string;
  text: string;
}

export interface FlashDealItem {
  id: string;
  name: string;
  brand: string;
  category: Category;
  price: number;
  mrp: number;
  color: string;
  image?: string;
  badge?: string;
  stock: number;
  claimedPct: number;
  description?: string;
}

export interface FlashDealConfig {
  isActive: boolean;
  title: string;
  subtitle: string;
  festivalName: string;
  endTime?: string;
  items: FlashDealItem[];
}
export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'customer' | 'admin' | string;
  phone?: string;
  avatar?: string;
  cart?: CartLine[];
  wishlist?: string[];
}

export type UserProfile = AuthUser;

