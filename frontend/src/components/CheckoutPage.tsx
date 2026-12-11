import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { DELIVERY_SLOTS, ORDER_STAGES, PROMO_CODES } from '../data/cakes';
import { capturePayPalCheckoutOrder, createPayPalCheckoutOrder } from '../services/api';
import { CartItem, FulfillmentType, Order, PaymentMethod, UserAccount } from '../types';
import {
  detectCardBrand,
  formatCardNumber,
  formatExpiry,
  formatMoney,
  formatNowTime,
  generateOrderId,
  getTomorrowDateValue,
} from '../utils/storage';
import { GoogleMapsView } from './GoogleMapsView';
import {
  ArrowRightIcon,
  CashIcon,
  CheckIcon,
  CreditCardIcon,
  ShieldIcon,
  TruckIcon,
  WalletIcon,
} from './Icons';

interface CheckoutPageProps {
  items: CartItem[];
  promoCode: string;
  user: UserAccount | null;
  onOpenAuth: (mode: 'login' | 'signup') => void;
  onOrderComplete: (order: Order) => void;
  onTrackOrder: (orderId: string) => void;
  onBrowseCakes: () => void;
}

export const CheckoutPage: React.FC<CheckoutPageProps> = ({
  items,
  promoCode,
  user,
  onOpenAuth,
  onOrderComplete,
  onTrackOrder,
  onBrowseCakes,
}) => {
  const [step, setStep] = useState<'details' | 'payment' | 'confirmed'>('details');
  const [fulfillment, setFulfillment] = useState<FulfillmentType>('delivery');
  const [customerName, setCustomerName] = useState(user?.fullName || '');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '');
  const [street, setStreet] = useState(user?.address || '');
  const [city, setCity] = useState(user?.city || 'Pithampur');
  const [postalCode, setPostalCode] = useState(user?.postalCode || '454775');
  const [deliveryDate, setDeliveryDate] = useState(getTomorrowDateValue());
  const [deliverySlot, setDeliverySlot] = useState(DELIVERY_SLOTS[2]);
  const [deliveryNotes, setDeliveryNotes] = useState('');

  // Payment fields
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('paypal');
  const [paypalEmail, setPaypalEmail] = useState(user?.email || 'apurva@gmail.com');
  const [cardHolder, setCardHolder] = useState(user?.fullName || '');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [upiId, setUpiId] = useState('');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (!user) return;
    setCustomerName((prev) => prev || user.fullName);
    setCustomerEmail((prev) => prev || user.email);
    setCustomerPhone((prev) => prev || user.phone);
    setStreet((prev) => prev || user.address);
    setCity((prev) => prev || user.city || 'Pithampur');
    setPostalCode((prev) => prev || user.postalCode || '454775');
    setCardHolder((prev) => prev || user.fullName);
    setPaypalEmail((prev) => (prev === 'apurva@gmail.com' ? user.email : prev || user.email));
  }, [user]);

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
  const activePromo = promoCode ? PROMO_CODES[promoCode.toUpperCase()] : undefined;
  const discount = activePromo ? Number(((subtotal * activePromo.discountPct) / 100).toFixed(2)) : 0;
  const deliveryFee =
    fulfillment === 'pickup' || subtotal === 0 || subtotal - discount >= 75 ? 0 : 8;
  const tax = Number(((subtotal - discount) * 0.08).toFixed(2));
  const total = Number(Math.max(0, subtotal - discount + deliveryFee + tax).toFixed(2));

  if (items.length === 0 && step !== 'confirmed') {
    return (
      <section className="section-block container">
        <div className="panel-card" style={{ textAlign: 'center', paddingBlock: 64 }}>
          <h1 className="serif" style={{ fontSize: 30 }}>
            Your checkout bag is empty
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: 8 }}>
            Add an artisan cake from our varieties menu before proceeding to payment.
          </p>
          <button
            type="button"
            className="btn btn-primary btn-lg"
            style={{ marginTop: 20 }}
            onClick={onBrowseCakes}
          >
            Browse Cake Varieties
          </button>
        </div>
      </section>
    );
  }

  const handleContinueToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (customerName.trim().length < 2) {
      setError('Please enter recipient full name.');
      return;
    }
    if (!customerEmail.includes('@')) {
      setError('Please enter a valid email for your order receipt.');
      return;
    }
    if (customerPhone.trim().length < 7) {
      setError('Please enter a valid contact phone number.');
      return;
    }
    if (fulfillment === 'delivery' && street.trim().length < 4) {
      setError('Please enter your delivery street address.');
      return;
    }
    if (!cardHolder) setCardHolder(customerName);
    setStep('payment');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFillTestCard = () => {
    setCardHolder(customerName || 'Apurva Patil');
    setCardNumber('4242 4242 4242 4242');
    setCardExpiry('08/29');
    setCardCvv('842');
    setError(null);
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    let paymentSummary = 'Cash on Delivery';
    let paypalOrderId: string | undefined;

    if (paymentMethod === 'paypal') {
      if (!paypalEmail.includes('@')) {
        setError('Please enter your PayPal account email to approve payment.');
        return;
      }
      setProcessing(true);
      try {
        const created = await createPayPalCheckoutOrder(total, 'USD');
        const captured = await capturePayPalCheckoutOrder(created.paypalOrderId);
        paypalOrderId = captured.captureId;
        paymentSummary = `PayPal (${paypalEmail.trim()}) · ${paypalOrderId}`;
      } catch {
        setProcessing(false);
        setError('Unable to reach PayPal checkout. Please try again.');
        return;
      }
    } else if (paymentMethod === 'card') {
      const digits = cardNumber.replace(/\D/g, '');
      if (digits.length < 15) {
        setError('Please enter a valid 16-digit card number (or click "Fill Test Card").');
        return;
      }
      if (!/^\d{2}\/\d{2}$/.test(cardExpiry)) {
        setError('Please enter expiry in MM/YY format.');
        return;
      }
      if (cardCvv.replace(/\D/g, '').length < 3) {
        setError('Please enter a valid 3 or 4 digit CVV.');
        return;
      }
      paymentSummary = `${detectCardBrand(cardNumber)} ending in ${digits.slice(-4)}`;
      setProcessing(true);
    } else if (paymentMethod === 'upi') {
      if (!upiId.includes('@')) {
        setError('Please enter a valid UPI ID (e.g. apurva@okaxis) or pick a quick wallet.');
        return;
      }
      paymentSummary = `Express UPI (${upiId.trim()})`;
      setProcessing(true);
    } else {
      setProcessing(true);
    }

    window.setTimeout(() => {
      const orderId = generateOrderId();
      const nowLabel = formatNowTime();
      const newOrder: Order = {
        id: orderId,
        userEmail: (user?.email || customerEmail).trim().toLowerCase(),
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        fulfillment,
        deliveryAddress:
          fulfillment === 'pickup'
            ? 'Apurva Cake Shop · Housing Board Colony, Pithampur (Contact: 9302232222)'
            : `${street.trim()}, ${city.trim()} ${postalCode.trim()}`,
        deliveryDate,
        deliverySlot,
        deliveryNotes: deliveryNotes.trim(),
        items: [...items],
        subtotal,
        discount,
        promoCode: activePromo ? promoCode.toUpperCase() : undefined,
        deliveryFee,
        tax,
        total,
        paymentMethod,
        paymentSummary,
        paymentStatus: paymentMethod === 'cod' ? 'Pay on Delivery' : 'Paid',
        paypalOrderId,
        stageIndex: 0,
        createdAt: `Today, ${nowLabel}`,
        estimatedEta: ORDER_STAGES[0].etaText,
        bakerName: 'Chef Apurva Patil',
        courierName:
          fulfillment === 'pickup' ? 'Apurva Cake Shop Counter Pickup' : 'Rohan S. · Chilled Van #04',
        timeline: [
          {
            stage: 0,
            title: ORDER_STAGES[0].title,
            detail: ORDER_STAGES[0].defaultDetail,
            timestamp: nowLabel,
          },
        ],
      };

      setProcessing(false);
      setConfirmedOrder(newOrder);
      setStep('confirmed');
      onOrderComplete(newOrder);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, paymentMethod === 'paypal' ? 450 : 900);
  };

  if (step === 'confirmed' && confirmedOrder) {
    return (
      <section className="section-block container">
        <motion.div
          className="panel-card"
          style={{ maxWidth: 740, marginInline: 'auto', padding: 'clamp(24px, 4vw, 40px)' }}
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <div style={{ textAlign: 'center' }}>
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: '50%',
                background: 'var(--success-soft)',
                color: 'var(--success)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 14,
              }}
            >
              <CheckIcon size={30} />
            </div>
            <span className="eyebrow" style={{ color: 'var(--success)' }}>
              Order &amp; Payment Confirmed
            </span>
            <h1 className="serif" style={{ fontSize: 34, marginTop: 6 }}>
              Thank you, {confirmedOrder.customerName.split(' ')[0]}!
            </h1>
            <p style={{ color: 'var(--text-secondary)', marginTop: 8 }}>
              Your artisan bake ticket has been sent directly to our pastry kitchen.
            </p>

            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 10,
                background: 'var(--bg-subtle)',
                border: '1px solid var(--border-strong)',
                padding: '10px 20px',
                borderRadius: 999,
                marginTop: 18,
              }}
            >
              <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Order ID:</span>
              <strong className="mono" style={{ fontSize: 17, color: 'var(--accent)' }}>
                {confirmedOrder.id}
              </strong>
            </div>
          </div>

          <div
            style={{
              marginTop: 28,
              paddingTop: 22,
              borderTop: '1px solid var(--border)',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: 16,
              fontSize: 14,
            }}
          >
            <div>
              <span className="field-label">Delivery Window</span>
              <p style={{ marginTop: 4, fontWeight: 600 }}>
                {confirmedOrder.deliveryDate} · {confirmedOrder.deliverySlot}
              </p>
              <p style={{ color: 'var(--text-secondary)', marginTop: 2 }}>
                {confirmedOrder.deliveryAddress}
              </p>
            </div>
            <div>
              <span className="field-label">Payment Details</span>
              <p style={{ marginTop: 4, fontWeight: 600 }}>
                {confirmedOrder.paymentSummary} ({confirmedOrder.paymentStatus})
              </p>
              <p className="mono" style={{ color: 'var(--accent)', fontWeight: 700, marginTop: 2 }}>
                Total: {formatMoney(confirmedOrder.total)}
              </p>
            </div>
          </div>

          <div
            style={{
              marginTop: 28,
              display: 'flex',
              flexWrap: 'wrap',
              gap: 12,
              justifyContent: 'center',
            }}
          >
            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={() => onTrackOrder(confirmedOrder.id)}
            >
              <TruckIcon size={17} />
              Track Live Order Progress
            </button>
            <button type="button" className="btn btn-secondary btn-lg" onClick={onBrowseCakes}>
              Continue Browsing Cakes
            </button>
          </div>
        </motion.div>
      </section>
    );
  }

  return (
    <section className="section-block container">
      <div style={{ marginBottom: 22 }}>
        <span className="eyebrow">Secure Atelier Checkout</span>
        <h1 className="page-title" style={{ marginTop: 6 }}>
          Order &amp; Payment
        </h1>
      </div>

      {/* Step Indicator */}
      <div className="step-tabs">
        <button
          type="button"
          className={`step-pill ${step === 'details' ? 'is-active' : 'is-done'}`}
          onClick={() => setStep('details')}
        >
          <span>1. Delivery &amp; Schedule</span>
        </button>
        <span style={{ color: 'var(--text-muted)' }}>→</span>
        <div className={`step-pill ${step === 'payment' ? 'is-active' : ''}`}>
          <span>2. Payment &amp; Confirm</span>
        </div>
      </div>

      {!user && (
        <div
          className="panel-card"
          style={{
            marginBottom: 22,
            padding: '14px 20px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            background: 'var(--bg-subtle)',
          }}
        >
          <span style={{ fontSize: 14 }}>
            Have an account? Sign in to auto-fill your address and earn{' '}
            <strong>Sweet Points</strong> on this order.
          </span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onOpenAuth('login')}
            >
              Log In
            </button>
            <button
              type="button"
              className="btn btn-soft btn-sm"
              onClick={() => onOpenAuth('signup')}
            >
              Sign Up
            </button>
          </div>
        </div>
      )}

      <div className="checkout-grid">
        {/* Left Step Panel */}
        <div className="panel-card">
          {error && (
            <div className="error-text" style={{ marginBottom: 16 }}>
              {error}
            </div>
          )}

          {step === 'details' ? (
            <form onSubmit={handleContinueToPayment}>
              <h2 className="serif" style={{ fontSize: 23, marginBottom: 16 }}>
                Delivery &amp; Celebration Schedule
              </h2>

              <div className="auth-tabs" style={{ marginBottom: 20 }}>
                <button
                  type="button"
                  className={`auth-tab ${fulfillment === 'delivery' ? 'is-active' : ''}`}
                  onClick={() => setFulfillment('delivery')}
                >
                  Chilled Van Delivery
                </button>
                <button
                  type="button"
                  className={`auth-tab ${fulfillment === 'pickup' ? 'is-active' : ''}`}
                  onClick={() => setFulfillment('pickup')}
                >
                  Boutique Pickup (Free)
                </button>
              </div>

              <div className="form-grid">
                <div className="form-field">
                  <label htmlFor="co-name" className="field-label">
                    Recipient Full Name
                  </label>
                  <input
                    id="co-name"
                    type="text"
                    required
                    className="input-field"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Apurva Patil"
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="co-phone" className="field-label">
                    Mobile Phone (for courier)
                  </label>
                  <input
                    id="co-phone"
                    type="tel"
                    required
                    className="input-field"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="9302232222"
                  />
                </div>

                <div className="form-field form-field-full">
                  <label htmlFor="co-email" className="field-label">
                    Email for Order Receipt &amp; Tracking Link
                  </label>
                  <input
                    id="co-email"
                    type="email"
                    required
                    className="input-field"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="apurva@gmail.com"
                  />
                </div>

                {fulfillment === 'delivery' && (
                  <>
                    <div className="form-field form-field-full">
                      <label htmlFor="co-street" className="field-label">
                        Street Address &amp; House / Colony
                      </label>
                      <input
                        id="co-street"
                        type="text"
                        required
                        className="input-field"
                        value={street}
                        onChange={(e) => setStreet(e.target.value)}
                        placeholder="Housing Board Colony"
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="co-city" className="field-label">
                        City
                      </label>
                      <input
                        id="co-city"
                        type="text"
                        required
                        className="input-field"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="co-zip" className="field-label">
                        Postal Code
                      </label>
                      <input
                        id="co-zip"
                        type="text"
                        required
                        className="input-field mono"
                        value={postalCode}
                        onChange={(e) => setPostalCode(e.target.value)}
                      />
                    </div>
                  </>
                )}

                <div className="form-field">
                  <label htmlFor="co-date" className="field-label">
                    {fulfillment === 'delivery' ? 'Delivery Date' : 'Pickup Date'}
                  </label>
                  <input
                    id="co-date"
                    type="date"
                    required
                    className="input-field"
                    value={deliveryDate}
                    onChange={(e) => setDeliveryDate(e.target.value)}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="co-slot" className="field-label">
                    Time Window
                  </label>
                  <select
                    id="co-slot"
                    className="select-field"
                    value={deliverySlot}
                    onChange={(e) => setDeliverySlot(e.target.value)}
                  >
                    {DELIVERY_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field form-field-full">
                  <label htmlFor="co-notes" className="field-label">
                    Delivery / Celebration Instructions (Optional)
                  </label>
                  <textarea
                    id="co-notes"
                    rows={2}
                    className="textarea-field"
                    value={deliveryNotes}
                    onChange={(e) => setDeliveryNotes(e.target.value)}
                    placeholder="Gate code, surprise delivery note, or allergen reminder..."
                  />
                </div>
              </div>

              {/* Google Maps Delivery Route / Pickup Preview */}
              <div style={{ marginTop: 18 }}>
                <GoogleMapsView
                  mode={fulfillment === 'pickup' ? 'shop' : 'route'}
                  destinationAddress={
                    fulfillment === 'delivery' && street.trim()
                      ? `${street.trim()}, ${city.trim()} ${postalCode.trim()}`
                      : undefined
                  }
                  height={210}
                  title={
                    fulfillment === 'pickup'
                      ? 'Pickup Shop · Housing Board Colony, Pithampur'
                      : 'Google Maps Delivery Area Preview'
                  }
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-lg btn-full"
                style={{ marginTop: 22 }}
              >
                Continue to Payment
                <ArrowRightIcon size={17} />
              </button>
            </form>
          ) : (
            <form onSubmit={handlePlaceOrder}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 10,
                  marginBottom: 16,
                }}
              >
                <h2 className="serif" style={{ fontSize: 23 }}>
                  Choose Payment Method
                </h2>
                <span className="badge badge-gold">Demo Payment · No Real Charge</span>
              </div>

              <div className="payment-method-grid payment-method-grid-4">
                <button
                  type="button"
                  className={`payment-method-card ${paymentMethod === 'paypal' ? 'is-active' : ''}`}
                  onClick={() => {
                    setPaymentMethod('paypal');
                    setError(null);
                  }}
                >
                  <span className="paypal-wordmark">PayPal</span>
                  <span>PayPal Express</span>
                </button>

                <button
                  type="button"
                  className={`payment-method-card ${paymentMethod === 'card' ? 'is-active' : ''}`}
                  onClick={() => {
                    setPaymentMethod('card');
                    setError(null);
                  }}
                >
                  <CreditCardIcon size={20} />
                  <span>Credit / Debit</span>
                </button>

                <button
                  type="button"
                  className={`payment-method-card ${paymentMethod === 'upi' ? 'is-active' : ''}`}
                  onClick={() => {
                    setPaymentMethod('upi');
                    setError(null);
                  }}
                >
                  <WalletIcon size={20} />
                  <span>UPI / Wallet</span>
                </button>

                <button
                  type="button"
                  className={`payment-method-card ${paymentMethod === 'cod' ? 'is-active' : ''}`}
                  onClick={() => {
                    setPaymentMethod('cod');
                    setError(null);
                  }}
                >
                  <CashIcon size={20} />
                  <span>Cash on Delivery</span>
                </button>
              </div>

              {paymentMethod === 'paypal' && (
                <div className="paypal-box">
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 10,
                      flexWrap: 'wrap',
                    }}
                  >
                    <div className="paypal-brand-lockup">
                      <span className="paypal-p">Pay</span>
                      <span className="paypal-pal">Pal</span>
                      <span className="badge badge-neutral mono" style={{ marginLeft: 8 }}>
                        REST v2 Integrated
                      </span>
                    </div>
                    <span className="mono" style={{ fontWeight: 700, fontSize: 16 }}>
                      {formatMoney(total)}
                    </span>
                  </div>

                  <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', marginTop: 10 }}>
                    Pay securely with your PayPal account. Connects directly to Django{' '}
                    <span className="mono">/api/payments/paypal/create-order/</span> and{' '}
                    <span className="mono">capture-order/</span> endpoints (sandbox ready).
                  </p>

                  <div className="form-field" style={{ marginTop: 14 }}>
                    <label htmlFor="paypal-email" className="field-label">
                      PayPal Account Email
                    </label>
                    <input
                      id="paypal-email"
                      type="email"
                      required
                      className="input-field"
                      value={paypalEmail}
                      onChange={(e) => setPaypalEmail(e.target.value)}
                      placeholder="apurva@gmail.com"
                    />
                  </div>
                </div>
              )}

              {paymentMethod === 'card' && (
                <>
                  {/* Live Visual Credit Card */}
                  <div className="credit-card-preview">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 12, letterSpacing: '0.12em', opacity: 0.85 }}>
                        APURVA CAKE SHOP PAY
                      </span>
                      <span className="mono" style={{ fontWeight: 700, fontSize: 14 }}>
                        {detectCardBrand(cardNumber)}
                      </span>
                    </div>
                    <div className="mono" style={{ fontSize: 21, letterSpacing: '0.14em' }}>
                      {cardNumber || '•••• •••• •••• ••••'}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                      <div>
                        <div style={{ fontSize: 10, opacity: 0.7 }}>CARDHOLDER</div>
                        <div style={{ fontWeight: 600 }}>
                          {(cardHolder || 'YOUR NAME').toUpperCase()}
                        </div>
                      </div>
                      <div>
                        <div style={{ fontSize: 10, opacity: 0.7 }}>EXPIRES</div>
                        <div className="mono" style={{ fontWeight: 600 }}>
                          {cardExpiry || 'MM/YY'}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
                    <button
                      type="button"
                      className="btn btn-soft btn-sm"
                      onClick={handleFillTestCard}
                    >
                      Auto-Fill Demo Test Card
                    </button>
                  </div>

                  <div className="form-grid">
                    <div className="form-field form-field-full">
                      <label htmlFor="card-holder" className="field-label">
                        Name on Card
                      </label>
                      <input
                        id="card-holder"
                        type="text"
                        required
                        className="input-field"
                        value={cardHolder}
                        onChange={(e) => setCardHolder(e.target.value)}
                        placeholder="Apurva Patil"
                      />
                    </div>
                    <div className="form-field form-field-full">
                      <label htmlFor="card-number" className="field-label">
                        Card Number
                      </label>
                      <input
                        id="card-number"
                        type="text"
                        inputMode="numeric"
                        required
                        className="input-field mono"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                        placeholder="4242 4242 4242 4242"
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="card-exp" className="field-label">
                        Expiry (MM/YY)
                      </label>
                      <input
                        id="card-exp"
                        type="text"
                        inputMode="numeric"
                        required
                        className="input-field mono"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                        placeholder="08/29"
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="card-cvv" className="field-label">
                        CVV / Security Code
                      </label>
                      <input
                        id="card-cvv"
                        type="password"
                        inputMode="numeric"
                        maxLength={4}
                        required
                        className="input-field mono"
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                        placeholder="•••"
                      />
                    </div>
                  </div>
                </>
              )}

              {paymentMethod === 'upi' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div className="form-field">
                    <label htmlFor="upi-input" className="field-label">
                      Enter UPI ID or Digital Wallet Handle
                    </label>
                    <input
                      id="upi-input"
                      type="text"
                      required
                      className="input-field mono"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="yourname@okaxis"
                    />
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {['apurva@okaxis', 'apurva@gpay', 'cake@upi'].map((sample) => (
                      <button
                        key={sample}
                        type="button"
                        className="filter-pill mono"
                        onClick={() => setUpiId(sample)}
                      >
                        Use {sample}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {paymentMethod === 'cod' && (
                <div className="success-box">
                  Pay in cash or tap-to-pay directly with our chilled delivery courier upon
                  inspecting your cake box at the doorstep.
                </div>
              )}

              <div
                style={{
                  display: 'flex',
                  gap: 10,
                  marginTop: 22,
                  flexWrap: 'wrap',
                }}
              >
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setStep('details')}
                  disabled={processing}
                >
                  ← Back
                </button>
                <button
                  type="submit"
                  className={`btn btn-lg ${paymentMethod === 'paypal' ? 'btn-paypal' : 'btn-primary'}`}
                  style={{ flex: 1 }}
                  disabled={processing}
                >
                  {processing
                    ? paymentMethod === 'paypal'
                      ? 'Approving PayPal Payment...'
                      : 'Confirming Order...'
                    : paymentMethod === 'paypal'
                    ? `Pay ${formatMoney(total)} with PayPal`
                    : paymentMethod === 'cod'
                    ? `Place Order · ${formatMoney(total)}`
                    : `Pay ${formatMoney(total)} Now`}
                </button>
              </div>

              <div
                style={{
                  marginTop: 14,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  fontSize: 12.5,
                  color: 'var(--text-muted)',
                }}
              >
                <ShieldIcon size={15} />
                <span>256-bit simulated demo checkout · Order saves immediately to Track Order.</span>
              </div>
            </form>
          )}
        </div>

        {/* Right Summary Panel */}
        <aside className="panel-card">
          <h2 className="serif" style={{ fontSize: 21, marginBottom: 16 }}>
            Order Summary ({items.reduce((s, i) => s + i.qty, 0)})
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 18 }}>
            {items.map((item) => (
              <div key={item.key} style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <img
                  src={item.image}
                  alt={item.name}
                  style={{ width: 56, height: 56, borderRadius: 10, objectFit: 'cover' }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>{item.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                    {item.sizeLabel} × {item.qty}
                    {item.eggless ? ' · Eggless' : ''}
                  </div>
                  {item.inscription && (
                    <div style={{ fontSize: 12, color: 'var(--accent)' }}>
                      “{item.inscription}”
                    </div>
                  )}
                </div>
                <span className="mono" style={{ fontWeight: 600, fontSize: 14 }}>
                  {formatMoney(item.unitPrice * item.qty)}
                </span>
              </div>
            ))}
          </div>

          <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
            <div className="summary-row">
              <span>Subtotal</span>
              <span className="mono">{formatMoney(subtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="summary-row" style={{ color: 'var(--success)' }}>
                <span>Promo ({promoCode})</span>
                <span className="mono">−{formatMoney(discount)}</span>
              </div>
            )}
            <div className="summary-row">
              <span>{fulfillment === 'pickup' ? 'Boutique Pickup' : 'Chilled Van Delivery'}</span>
              <span className="mono">{deliveryFee === 0 ? 'FREE' : formatMoney(deliveryFee)}</span>
            </div>
            <div className="summary-row">
              <span>Estimated Tax (8%)</span>
              <span className="mono">{formatMoney(tax)}</span>
            </div>
            <div className="summary-total">
              <span>Total</span>
              <span className="mono" style={{ color: 'var(--accent)' }}>
                {formatMoney(total)}
              </span>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
};
