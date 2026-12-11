import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AboutPage } from './components/AboutPage';
import { AccountPage } from './components/AccountPage';
import { AuthModal } from './components/AuthModal';
import { AuthPage } from './components/AuthPage';
import { CakeDetailModal } from './components/CakeDetailModal';
import { CakesPage } from './components/CakesPage';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutPage } from './components/CheckoutPage';
import { Header } from './components/Header';
import { HomePage } from './components/HomePage';
import { CakeLogoIcon, CheckIcon, IndiaFlagIcon } from './components/Icons';
import { LocomotiveBackground } from './components/LocomotiveBackground';
import { SkiperFloatingDock, useLocomotiveScroll } from './components/SkiperMotionUI';
import { TrackOrderPage } from './components/TrackOrderPage';
import { ORDER_STAGES } from './data/cakes';
import {
  DeliveryUpdatePayload,
  syncAdvanceOrderToDjango,
  syncDeliveryUpdateToDjango,
  syncOrderToDjango,
  syncSignupToDjango,
} from './services/api';
import { AppPage, Cake, CartItem, Order, UserAccount } from './types';
import {
  advanceOrderStage,
  formatNowTime,
  loadCart,
  loadOrders,
  loadSessionEmail,
  loadUsers,
  saveCart,
  saveOrders,
  saveSessionEmail,
  saveUsers,
} from './utils/storage';

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [page, setPage] = useState<AppPage>('home');
  const [users, setUsers] = useState<UserAccount[]>(() => loadUsers());
  const [sessionEmail, setSessionEmail] = useState<string | null>(() => loadSessionEmail());
  const [cart, setCart] = useState<CartItem[]>(() => loadCart());
  const [promoCode, setPromoCode] = useState<string>('');
  const [orders, setOrders] = useState<Order[]>(() => loadOrders());

  const [selectedCake, setSelectedCake] = useState<Cake | null>(null);
  const [bagOpen, setBagOpen] = useState(false);
  const [authModal, setAuthModal] = useState<'login' | 'signup' | null>(null);
  const [trackingOrderId, setTrackingOrderId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Smooth scrolling powered by Locomotive Scroll v5 + GSAP ScrollTrigger sync
  useLocomotiveScroll(page);

  const currentUser =
    users.find((u) => u.email.toLowerCase() === sessionEmail?.toLowerCase()) || null;

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    saveUsers(users);
  }, [users]);

  useEffect(() => {
    saveSessionEmail(sessionEmail);
  }, [sessionEmail]);

  useEffect(() => {
    saveCart(cart);
  }, [cart]);

  useEffect(() => {
    saveOrders(orders);
  }, [orders]);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 3000);
  };

  const navigateTo = (nextPage: AppPage) => {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddToBag = (item: CartItem, buyNow = false) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.key === item.key);
      if (existing) {
        return prev.map((i) => (i.key === item.key ? { ...i, qty: i.qty + item.qty } : i));
      }
      return [...prev, item];
    });
    setSelectedCake(null);
    if (buyNow) {
      setBagOpen(false);
      navigateTo('checkout');
    } else {
      setBagOpen(true);
      showToast(`Added ${item.name} to your bag`);
    }
  };

  const handleQuickAdd = (cake: Cake) => {
    const isVegan = cake.dietary.includes('Vegan');
    handleAddToBag(
      {
        key: `${cake.id}|half-kg|${isVegan ? 'eggless' : 'classic'}||`,
        cakeId: cake.id,
        name: cake.name,
        image: cake.image,
        sizeLabel: '0.5 kg · 6"',
        unitPrice: cake.basePrice,
        eggless: isVegan,
        inscription: '',
        addons: [],
        qty: 1,
      },
      false
    );
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => (item.key === key ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  };

  const handleRemoveItem = (key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const handleLoginSuccess = (user: UserAccount) => {
    setSessionEmail(user.email);
    setAuthModal(null);
    showToast(`Welcome back, ${user.fullName.split(' ')[0]}!`);
    if (page === 'login' || page === 'register') {
      navigateTo('account');
    }
  };

  const handleSignupSuccess = (newUser: UserAccount) => {
    setUsers((prev) => [...prev, newUser]);
    setSessionEmail(newUser.email);
    setAuthModal(null);
    syncSignupToDjango(newUser).catch(() => {});
    showToast(`Account created! +100 Sweet Points added.`);
    if (page === 'register' || page === 'login') {
      navigateTo('account');
    }
  };

  const handleLogout = () => {
    setSessionEmail(null);
    showToast('You have been logged out.');
    navigateTo('home');
  };

  const handleUpdateProfile = (updated: UserAccount) => {
    setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
  };

  const handleOrderComplete = (order: Order) => {
    setOrders((prev) => [order, ...prev]);
    setCart([]);
    setPromoCode('');
    syncOrderToDjango(order).catch(() => {});
    if (currentUser) {
      const earned = Math.max(15, Math.round(order.total));
      handleUpdateProfile({ ...currentUser, points: currentUser.points + earned });
    }
    showToast(`Order ${order.id} confirmed & sent to kitchen!`);
  };

  const handleTrackLookup = (orderId: string) => {
    setTrackingOrderId(orderId);
    navigateTo('track');
  };

  const handleAdvanceStage = (orderId: string) => {
    setOrders((prev) =>
      prev.map((order) => (order.id === orderId ? advanceOrderStage(order) : order))
    );
    syncAdvanceOrderToDjango(orderId).catch(() => {});
    showToast(`Live status updated for ${orderId}`);
  };

  const handleDeliveryUpdate = (orderId: string, payload: DeliveryUpdatePayload) => {
    const nowLabel = formatNowTime();
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        const nextStage = payload.stageIndex !== undefined ? payload.stageIndex : order.stageIndex;
        const nextTimeline = payload.updateMessage
          ? [
              ...order.timeline,
              {
                stage: nextStage,
                title:
                  payload.stageIndex !== undefined
                    ? ORDER_STAGES[nextStage].title
                    : 'Delivery Update',
                detail: payload.updateMessage,
                timestamp: nowLabel,
              },
            ]
          : order.timeline;

        return {
          ...order,
          stageIndex: nextStage,
          estimatedEta: payload.estimatedEta ?? order.estimatedEta,
          courierName: payload.courierName ?? order.courierName,
          deliverySlot: payload.deliverySlot ?? order.deliverySlot,
          deliveryAddress: payload.deliveryAddress ?? order.deliveryAddress,
          deliveryNotes: payload.deliveryNotes ?? order.deliveryNotes,
          customerPhone: payload.customerPhone ?? order.customerPhone,
          timeline: nextTimeline,
        };
      })
    );
    syncDeliveryUpdateToDjango(orderId, payload).catch(() => {});
    showToast(`Delivery updated for ${orderId}`);
  };

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  return (
    <div
      style={{
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        zIndex: 1,
      }}
    >
      <LocomotiveBackground theme={theme} />
      <Header
        currentPage={page}
        onNavigate={navigateTo}
        cartCount={cartCount}
        onOpenBag={() => setBagOpen(true)}
        user={currentUser}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
      />

      <main style={{ flex: 1 }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={page}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            {page === 'home' && (
              <HomePage
                onNavigate={navigateTo}
                onSelectCake={(cake) => setSelectedCake(cake)}
                onQuickAdd={handleQuickAdd}
                onTrackLookup={handleTrackLookup}
                onOpenAuth={(mode) => navigateTo(mode === 'signup' ? 'register' : 'login')}
                isLoggedIn={Boolean(currentUser)}
              />
            )}

            {page === 'about' && <AboutPage onNavigate={navigateTo} />}

            {page === 'cakes' && (
              <CakesPage
                onSelectCake={(cake) => setSelectedCake(cake)}
                onQuickAdd={handleQuickAdd}
              />
            )}

            {page === 'checkout' && (
              <CheckoutPage
                items={cart}
                promoCode={promoCode}
                user={currentUser}
                onOpenAuth={(mode) => setAuthModal(mode)}
                onOrderComplete={handleOrderComplete}
                onTrackOrder={handleTrackLookup}
                onBrowseCakes={() => navigateTo('cakes')}
              />
            )}

            {page === 'track' && (
              <TrackOrderPage
                orders={orders}
                initialOrderId={trackingOrderId}
                onAdvanceStage={handleAdvanceStage}
                onDeliveryUpdate={handleDeliveryUpdate}
                onBrowseCakes={() => navigateTo('cakes')}
              />
            )}

            {(page === 'register' || page === 'login') && (
              <AuthPage
                mode={page}
                users={users}
                onSwitchMode={navigateTo}
                onLoginSuccess={handleLoginSuccess}
                onSignupSuccess={handleSignupSuccess}
              />
            )}

            {page === 'account' && (
              <AccountPage
                user={currentUser}
                orders={orders}
                onOpenAuth={(mode) => navigateTo(mode === 'signup' ? 'register' : 'login')}
                onLogout={handleLogout}
                onUpdateProfile={handleUpdateProfile}
                onTrackOrder={handleTrackLookup}
                onBrowseCakes={() => navigateTo('cakes')}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className="site-footer" style={{ paddingBottom: 92 }}>
        <div className="container footer-grid">
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
            <span className="brand-emblem" style={{ width: 34, height: 34, marginTop: 2 }}>
              <CakeLogoIcon size={17} />
            </span>
            <div>
              <strong className="serif" style={{ fontSize: 18 }}>
                Apurva Cake Shop
              </strong>
              <span style={{ color: 'var(--text-muted)', fontSize: 13, marginLeft: 10 }}>
                Owner: Apurva Patil
              </span>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
                Housing Board Colony, Pithampur ·{' '}
                <a href="tel:9302232222" style={{ fontWeight: 600, color: 'var(--accent)' }}>
                  9302232222
                </a>{' '}
                ·{' '}
                <a
                  href="mailto:apurva@gmail.com"
                  style={{ fontWeight: 600, color: 'var(--accent)' }}
                >
                  apurva@gmail.com
                </a>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
            <span className="india-pride-badge">
              <IndiaFlagIcon width={20} height={13} />
              <span>Proudly Made in India</span>
            </span>
            <div className="zsyio-credit">
              <span>Powered &amp; Made by</span>
              <strong>zsyio2026</strong>
              <span style={{ opacity: 0.4 }}>·</span>
              <a
                href="https://zsyio.com"
                target="_blank"
                rel="noreferrer"
                className="zsyio-link"
              >
                zsyio.com
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* Skiper UI Floating Quick-Action Dock */}
      <SkiperFloatingDock
        currentPage={page}
        cartCount={cartCount}
        onNavigate={navigateTo}
        onOpenBag={() => setBagOpen(true)}
      />

      {/* Cake Customizer Modal */}
      {selectedCake && (
        <CakeDetailModal
          cake={selectedCake}
          onClose={() => setSelectedCake(null)}
          onAddToBag={handleAddToBag}
        />
      )}

      {/* Slide-Over Cart Bag */}
      <CartDrawer
        open={bagOpen}
        items={cart}
        promoCode={promoCode}
        onApplyPromo={setPromoCode}
        onClose={() => setBagOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onCheckout={() => {
          setBagOpen(false);
          navigateTo('checkout');
        }}
        onBrowseCakes={() => navigateTo('cakes')}
      />

      {/* Quick Auth Modal (used from Checkout inline prompt) */}
      {authModal && (
        <AuthModal
          initialMode={authModal}
          users={users}
          onClose={() => setAuthModal(null)}
          onLoginSuccess={handleLoginSuccess}
          onSignupSuccess={handleSignupSuccess}
        />
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="toast-banner" role="status" aria-live="polite">
          <CheckIcon size={16} />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
