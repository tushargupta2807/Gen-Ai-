import { useEffect, useState } from 'react';
import { ShoppingBag } from 'lucide-react';
import { About } from './components/About';
import { AuthAccountModal } from './components/AuthAccountModal';
import { CartDrawer } from './components/CartDrawer';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { LoadingScreen } from './components/LoadingScreen';
import { MenuSection } from './components/MenuSection';
import { Navbar } from './components/Navbar';
import { OrdersSection } from './components/OrdersSection';
import { Testimonials } from './components/Testimonials';
import { AuthProvider } from './context/AuthContext';
import { CartItem, Dish, OrderConfirmation } from './types/restaurant';

const CART_STORAGE_KEY = 'spice_garden_cart_v1';
const RECENT_ORDERS_KEY = 'spice_garden_recent_orders_v1';

function loadInitialRecentOrders(): OrderConfirmation[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(RECENT_ORDERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadInitialCart(): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [cartItems, setCartItems] = useState<CartItem[]>(loadInitialCart);
  const [recentOrders, setRecentOrders] = useState<OrderConfirmation[]>(
    loadInitialRecentOrders
  );
  const [orderRefreshKey, setOrderRefreshKey] = useState(0);
  const [cartOpen, setCartOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [addedToast, setAddedToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [cartItems]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        RECENT_ORDERS_KEY,
        JSON.stringify(recentOrders.slice(0, 6))
      );
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [recentOrders]);

  useEffect(() => {
    if (!addedToast) return;
    const timer = window.setTimeout(() => setAddedToast(null), 2100);
    return () => window.clearTimeout(timer);
  }, [addedToast]);

  const totalCartCount = cartItems.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const handleAddToCart = (dish: Dish) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.dish.id === dish.id);
      if (existing) {
        return prev.map((item) =>
          item.dish.id === dish.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { dish, quantity: 1 }];
    });
    setAddedToast(`${dish.name} added to order`);
  };

  const handleUpdateQty = (dishId: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.dish.id === dishId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (dishId: string) => {
    setCartItems((prev) => prev.filter((item) => item.dish.id !== dishId));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  const handleOrderNow = () => {
    if (totalCartCount > 0) {
      setCartOpen(true);
      return;
    }
    const menuEl = document.getElementById('menu');
    menuEl?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <AuthProvider>
      <div className="min-h-screen bg-[#FAF6F0] text-[#1F1214]">
        <LoadingScreen />

        <Navbar
          cartCount={totalCartCount}
          onOpenCart={() => setCartOpen(true)}
          onOpenAuth={() => setAuthModalOpen(true)}
        />

        <main>
          <Hero onOrderNow={handleOrderNow} />
          <MenuSection
            cartItems={cartItems}
            onAddToCart={handleAddToCart}
            onUpdateQty={handleUpdateQty}
          />
          <OrdersSection
            refreshTrigger={orderRefreshKey}
            sessionOrders={recentOrders}
            onOpenAuth={() => setAuthModalOpen(true)}
          />
          <About />
          <Testimonials />
          <Contact onOpenAuth={() => setAuthModalOpen(true)} />
        </main>

        <Footer />

        <CartDrawer
          isOpen={cartOpen}
          onClose={() => setCartOpen(false)}
          cartItems={cartItems}
          onUpdateQty={handleUpdateQty}
          onRemoveItem={handleRemoveItem}
          onClearCart={handleClearCart}
          onOpenAuth={() => setAuthModalOpen(true)}
          onOrderPlaced={(order) => {
            setRecentOrders((prev) => [order, ...prev].slice(0, 6));
            setOrderRefreshKey((k) => k + 1);
          }}
        />

        <AuthAccountModal
          isOpen={authModalOpen}
          onClose={() => setAuthModalOpen(false)}
        />

      {/* Subtle Add-to-Cart Toast Feedback */}
      {addedToast && !cartOpen && (
        <div
          role="status"
          aria-live="polite"
          className="animate-fade-slide-up fixed bottom-20 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 rounded-lg border border-[#F3C874]/40 bg-[#2B060C] px-4 py-2.5 text-sm font-medium text-[#FAF6F0] shadow-xl md:bottom-6"
        >
          <span>{addedToast}</span>
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="font-semibold text-[#F3C874] underline underline-offset-4 hover:text-white"
          >
            View Cart
          </button>
        </div>
      )}

        {/* Floating Mobile Order Now Button (kept compact <= 15% total sticky height) */}
        {!cartOpen && (
          <button
            type="button"
            onClick={handleOrderNow}
            className="fixed right-4 bottom-4 z-30 inline-flex h-11 items-center gap-2 rounded-full bg-[#7A1C24] px-5 text-sm font-semibold text-[#FAF6F0] shadow-lg ring-1 ring-[#F3C874]/40 transition-transform active:scale-95 md:hidden"
          >
            <ShoppingBag className="h-4 w-4 text-[#F3C874]" aria-hidden="true" />
            <span>
              {totalCartCount > 0
                ? `Order Now (${totalCartCount})`
                : 'Order Now'}
            </span>
          </button>
        )}
      </div>
    </AuthProvider>
  );
}
