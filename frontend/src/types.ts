export type AppPage = 'home' | 'about' | 'cakes' | 'track' | 'checkout' | 'register' | 'login' | 'account';

export type CakeCategory =
  | 'All'
  | 'Signature Layer'
  | 'Celebration & Tiered'
  | 'Cheesecakes & Entremets'
  | 'Eggless & Plant-Based';

export type DietaryTag = 'Eggless Available' | 'Vegan' | 'Nut-Free' | 'Gluten-Free';

export interface CakeSizeOption {
  id: string;
  label: string;
  servings: string;
  multiplier: number;
}

export interface CakeAddon {
  id: string;
  name: string;
  price: number;
}

export interface Cake {
  id: string;
  name: string;
  subtitle: string;
  category: Exclude<CakeCategory, 'All'>;
  basePrice: number;
  rating: number;
  reviewCount: number;
  prepTime: string;
  image: string;
  description: string;
  flavorNotes: string[];
  dietary: DietaryTag[];
  featured?: boolean;
  badge?: string;
}

export interface CartItem {
  key: string;
  cakeId: string;
  name: string;
  image: string;
  sizeLabel: string;
  unitPrice: number;
  eggless: boolean;
  inscription: string;
  addons: CakeAddon[];
  qty: number;
}

export interface UserAccount {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  password: string;
  address: string;
  city: string;
  postalCode: string;
  points: number;
  createdAt: string;
}

export type PaymentMethod = 'paypal' | 'card' | 'upi' | 'cod';

export type FulfillmentType = 'delivery' | 'pickup';

export type OrderStageIndex = 0 | 1 | 2 | 3 | 4 | 5;

export interface OrderTimelineEntry {
  stage: OrderStageIndex;
  title: string;
  detail: string;
  timestamp: string;
}

export interface Order {
  id: string;
  userEmail: string;
  customerName: string;
  customerPhone: string;
  fulfillment: FulfillmentType;
  deliveryAddress: string;
  deliveryDate: string;
  deliverySlot: string;
  deliveryNotes: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  promoCode?: string;
  deliveryFee: number;
  tax: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentSummary: string;
  paymentStatus: 'Paid' | 'Pay on Delivery';
  paypalOrderId?: string;
  stageIndex: OrderStageIndex;
  createdAt: string;
  estimatedEta: string;
  bakerName: string;
  courierName: string;
  timeline: OrderTimelineEntry[];
}
