import { Order, OrderStageIndex, UserAccount } from '../types';

const CONFIGURED_API = (import.meta.env.VITE_API_URL as string | undefined)?.trim();

function getActiveApiBase(): string | null {
  if (CONFIGURED_API) return CONFIGURED_API;
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1') {
      return 'http://127.0.0.1:8000/api';
    }
  }
  return null;
}

async function tryDjangoFetch<T>(
  path: string,
  options?: RequestInit
): Promise<{ ok: true; data: T } | { ok: false }> {
  const base = getActiveApiBase();
  if (!base) {
    // Avoid noisy failed localhost network requests when running in HTTPS hosted preview
    return { ok: false };
  }

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 1600);
  try {
    const res = await fetch(`${base}${path}`, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(options?.headers || {}),
      },
    });
    if (!res.ok) return { ok: false };
    const data = (await res.json()) as T;
    return { ok: true, data };
  } catch {
    return { ok: false };
  } finally {
    window.clearTimeout(timeout);
  }
}

export async function syncSignupToDjango(user: UserAccount): Promise<boolean> {
  const result = await tryDjangoFetch('/auth/signup/', {
    method: 'POST',
    body: JSON.stringify({
      full_name: user.fullName,
      email: user.email,
      phone: user.phone,
      password: user.password,
      address: user.address,
      city: user.city,
      postal_code: user.postalCode,
    }),
  });
  return result.ok;
}

export async function syncOrderToDjango(order: Order): Promise<boolean> {
  const result = await tryDjangoFetch('/orders/', {
    method: 'POST',
    body: JSON.stringify(order),
  });
  return result.ok;
}

export async function syncAdvanceOrderToDjango(orderId: string): Promise<boolean> {
  const result = await tryDjangoFetch(`/orders/${encodeURIComponent(orderId)}/advance/`, {
    method: 'POST',
  });
  return result.ok;
}

export interface DeliveryUpdatePayload {
  stageIndex?: OrderStageIndex;
  estimatedEta?: string;
  courierName?: string;
  deliverySlot?: string;
  deliveryAddress?: string;
  deliveryNotes?: string;
  customerPhone?: string;
  updateMessage?: string;
}

export async function syncDeliveryUpdateToDjango(
  orderId: string,
  payload: DeliveryUpdatePayload
): Promise<boolean> {
  const result = await tryDjangoFetch(`/orders/${encodeURIComponent(orderId)}/delivery-update/`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return result.ok;
}

export interface PayPalOrderResponse {
  paypalOrderId: string;
  mode: 'live' | 'sandbox' | 'demo';
  approvalUrl?: string;
}

export async function createPayPalCheckoutOrder(
  amount: number,
  currency = 'USD'
): Promise<PayPalOrderResponse> {
  const result = await tryDjangoFetch<{
    paypal_order_id: string;
    mode: 'live' | 'sandbox' | 'demo';
    approval_url?: string;
  }>('/payments/paypal/create-order/', {
    method: 'POST',
    body: JSON.stringify({ amount: amount.toFixed(2), currency }),
  });

  if (result.ok && result.data.paypal_order_id) {
    return {
      paypalOrderId: result.data.paypal_order_id,
      mode: result.data.mode || 'sandbox',
      approvalUrl: result.data.approval_url,
    };
  }

  return {
    paypalOrderId: `PAYPAL-SBX-${Math.floor(100000 + Math.random() * 900000)}`,
    mode: 'demo',
  };
}

export async function capturePayPalCheckoutOrder(
  paypalOrderId: string
): Promise<{ status: string; captureId: string }> {
  const result = await tryDjangoFetch<{ status: string; capture_id: string }>(
    '/payments/paypal/capture-order/',
    {
      method: 'POST',
      body: JSON.stringify({ paypal_order_id: paypalOrderId }),
    }
  );
  if (result.ok) {
    return {
      status: result.data.status || 'COMPLETED',
      captureId: result.data.capture_id || paypalOrderId,
    };
  }
  return { status: 'COMPLETED', captureId: paypalOrderId };
}
