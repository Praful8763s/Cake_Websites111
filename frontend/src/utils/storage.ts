import { DEMO_USER, ORDER_STAGES, SEED_ORDERS } from '../data/cakes';
import { CartItem, Order, OrderStageIndex, UserAccount } from '../types';

const KEYS = {
  USERS: 'acs_users_v2',
  SESSION: 'acs_session_email_v2',
  CART: 'acs_cart_v2',
  ORDERS: 'acs_orders_v2',
  THEME: 'acs_theme_v2',
};

export function formatMoney(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

export function formatNowTime(): string {
  return new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

export function generateOrderId(): string {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `MC-2026-${randomDigits}`;
}

export function loadUsers(): UserAccount[] {
  try {
    const raw = localStorage.getItem(KEYS.USERS);
    if (!raw) {
      localStorage.setItem(KEYS.USERS, JSON.stringify([DEMO_USER]));
      return [DEMO_USER];
    }
    const parsed = JSON.parse(raw) as UserAccount[];
    if (!parsed.some((u) => u.email.toLowerCase() === DEMO_USER.email.toLowerCase())) {
      parsed.unshift(DEMO_USER);
    }
    return parsed;
  } catch {
    return [DEMO_USER];
  }
}

export function saveUsers(users: UserAccount[]): void {
  try {
    localStorage.setItem(KEYS.USERS, JSON.stringify(users));
  } catch {
    // Ignore storage quota errors in private mode
  }
}

export function loadSessionEmail(): string | null {
  try {
    return localStorage.getItem(KEYS.SESSION);
  } catch {
    return null;
  }
}

export function saveSessionEmail(email: string | null): void {
  try {
    if (email) {
      localStorage.setItem(KEYS.SESSION, email);
    } else {
      localStorage.removeItem(KEYS.SESSION);
    }
  } catch {
    // Ignore
  }
}

export function loadCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(KEYS.CART);
    return raw ? (JSON.parse(raw) as CartItem[]) : [];
  } catch {
    return [];
  }
}

export function saveCart(cart: CartItem[]): void {
  try {
    localStorage.setItem(KEYS.CART, JSON.stringify(cart));
  } catch {
    // Ignore
  }
}

export function loadOrders(): Order[] {
  try {
    const raw = localStorage.getItem(KEYS.ORDERS);
    if (!raw) {
      localStorage.setItem(KEYS.ORDERS, JSON.stringify(SEED_ORDERS));
      return SEED_ORDERS;
    }
    const parsed = JSON.parse(raw) as Order[];
    return parsed.length > 0 ? parsed : SEED_ORDERS;
  } catch {
    return SEED_ORDERS;
  }
}

export function saveOrders(orders: Order[]): void {
  try {
    localStorage.setItem(KEYS.ORDERS, JSON.stringify(orders));
  } catch {
    // Ignore
  }
}

export function advanceOrderStage(order: Order): Order {
  if (order.stageIndex >= 5) return order;
  const nextStage = (order.stageIndex + 1) as OrderStageIndex;
  const meta = ORDER_STAGES[nextStage];
  return {
    ...order,
    stageIndex: nextStage,
    estimatedEta: meta.etaText,
    timeline: [
      ...order.timeline,
      {
        stage: nextStage,
        title: meta.title,
        detail: meta.defaultDetail,
        timestamp: formatNowTime(),
      },
    ],
  };
}

export function formatCardNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function formatExpiry(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 4);
  if (digits.length >= 3) {
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  }
  return digits;
}

export function detectCardBrand(cardNumber: string): string {
  const digits = cardNumber.replace(/\D/g, '');
  if (digits.startsWith('4')) return 'VISA';
  if (/^5[1-5]/.test(digits)) return 'MASTERCARD';
  if (/^3[47]/.test(digits)) return 'AMEX';
  return 'CARD';
}

export function getTomorrowDateValue(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
}
