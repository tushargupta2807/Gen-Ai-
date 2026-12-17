import { useEffect, useState } from 'react';
import {
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { RESTAURANT_INFO } from '../data/menuData';
import { useAuth } from '../context/AuthContext';
import { createOrderRecord } from '../lib/database';
import {
  CartItem,
  CheckoutFormData,
  OrderConfirmation,
  OrderType,
} from '../types/restaurant';
import { Checkout } from './Checkout';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQty: (dishId: string, delta: number) => void;
  onRemoveItem: (dishId: string) => void;
  onClearCart: () => void;
  onOpenAuth: () => void;
  onOrderPlaced?: (order: OrderConfirmation) => void;
}

export function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onOpenAuth,
  onOrderPlaced,
}: CartDrawerProps) {
  const { user, isConfigured } = useAuth();
  const [step, setStep] = useState<'cart' | 'checkout'>('cart');
  const [orderType, setOrderType] = useState<OrderType>('Delivery');
  const [confirmation, setConfirmation] = useState<OrderConfirmation | null>(
    null
  );

  useEffect(() => {
    if (!isOpen) {
      setStep('cart');
    }
  }, [isOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (confirmation) {
          setConfirmation(null);
        } else if (isOpen) {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose, confirmation]);

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.dish.price * item.quantity,
    0
  );
  const gst = Math.round(subtotal * 0.05);
  const deliveryFee =
    orderType === 'Delivery' && subtotal > 0 && subtotal < 600 ? 40 : 0;
  const grandTotal = subtotal + gst + deliveryFee;

  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const handlePlaceOrder = async (formData: CheckoutFormData) => {
    if (!isConfigured) {
      throw new Error(
        'Backend is not connected yet. Add your Supabase Publishable Key (VITE_SUPABASE_PUBLISHABLE_KEY) for project kzbbrgjrnxasxkdvvcui in Settings -> Secrets and reload.'
      );
    }

    const randomCode = Math.floor(1000 + Math.random() * 9000);
    const orderCode = `SG-${randomCode}`;

    await createOrderRecord({
      orderCode,
      userId: user?.id ?? null,
      customerName: formData.name,
      phone: formData.phone,
      orderType: formData.orderType,
      address: formData.address,
      notes: formData.notes,
      items: cartItems,
      subtotal,
      gst,
      deliveryFee,
      grandTotal,
    });

    const savedToBackend = true;
    const savedToAccount = Boolean(user);

    const orderData: OrderConfirmation = {
      orderId: orderCode,
      customerName: formData.name,
      phone: formData.phone,
      orderType: formData.orderType,
      address: formData.address,
      notes: formData.notes,
      items: [...cartItems],
      subtotal,
      gst,
      deliveryFee,
      grandTotal,
      placedAt: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
      savedToAccount,
      savedToBackend,
    };

    onClearCart();
    onClose();
    setStep('cart');
    setConfirmation(orderData);
    onOrderPlaced?.(orderData);
  };

  const buildWhatsAppUrl = (order: OrderConfirmation) => {
    const itemLines = order.items
      .map(
        (item) =>
          `• ${item.dish.name} x${item.quantity} (₹${
            item.dish.price * item.quantity
          })`
      )
      .join('\n');

    const text = [
      `*New Order — ${RESTAURANT_INFO.name}*`,
      `Order ID: ${order.orderId}`,
      `Type: ${order.orderType}`,
      `Name: ${order.customerName}`,
      `Phone: ${order.phone}`,
      order.address ? `Address/Note: ${order.address}` : '',
      order.notes ? `Instructions: ${order.notes}` : '',
      '',
      '*Items:*',
      itemLines,
      '',
      `Subtotal: ₹${order.subtotal}`,
      `GST (5%): ₹${order.gst}`,
      `Delivery: ${order.deliveryFee === 0 ? 'Free' : `₹${order.deliveryFee}`}`,
      `*Grand Total: ₹${order.grandTotal}*`,
    ]
      .filter(Boolean)
      .join('\n');

    return `https://wa.me/${RESTAURANT_INFO.whatsappNumber}?text=${encodeURIComponent(
      text
    )}`;
  };

  return (
    <>
      {/* Slide-in Cart & Checkout Drawer */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Order Cart"
        >
          {/* Backdrop */}
          <div
            onClick={onClose}
            className="fixed inset-0 bg-[#1E0509]/60 backdrop-blur-xs transition-opacity"
          />

          {/* Drawer Panel — full-screen on mobile, 440px on tablet/desktop */}
          <aside className="relative z-10 flex h-full w-full flex-col bg-white shadow-2xl sm:w-[440px]">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#E6DAC8] bg-[#4A0E17] px-5 py-4 text-[#FAF6F0]">
              <div className="flex items-center gap-2.5">
                <ShoppingBag
                  className="h-5 w-5 text-[#F3C874]"
                  aria-hidden="true"
                />
                <h2 className="font-serif text-xl font-semibold">
                  {step === 'cart' ? 'Your Order' : 'Checkout Details'}
                </h2>
                {totalItems > 0 && (
                  <span className="text-xs font-medium text-[#F3C874] tabular-nums">
                    ({totalItems} {totalItems === 1 ? 'item' : 'items'})
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close cart drawer"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[#FAF6F0]/85 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Body */}
            {cartItems.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#FAF6F0] text-[#7A1C24]">
                  <ShoppingBag className="h-8 w-8" aria-hidden="true" />
                </div>
                <h3 className="font-serif text-xl font-semibold text-[#2B060C]">
                  Your plate is waiting
                </h3>
                <p className="mt-2 max-w-xs text-sm leading-relaxed text-[#5C4448]">
                  Add starters, biryanis, curries, or desserts from our menu to
                  start your order.
                </p>
                <a
                  href="#menu"
                  onClick={onClose}
                  className="mt-6 inline-flex min-h-[44px] items-center rounded-lg bg-[#7A1C24] px-6 py-2.5 text-sm font-semibold text-[#FAF6F0] transition-colors hover:bg-[#5E141B]"
                >
                  Browse Menu
                </a>
              </div>
            ) : step === 'checkout' ? (
              <Checkout
                orderType={orderType}
                onOrderTypeChange={setOrderType}
                grandTotal={grandTotal}
                onBackToCart={() => setStep('cart')}
                onPlaceOrder={handlePlaceOrder}
                onOpenAuth={() => {
                  onClose();
                  onOpenAuth();
                }}
              />
            ) : (
              <>
                {/* Itemized List */}
                <div className="flex-1 divide-y divide-[#F3ECE1] overflow-y-auto px-5 py-2">
                  {cartItems.map(({ dish, quantity }) => (
                    <div key={dish.id} className="flex gap-3.5 py-4">
                      <img
                        src={dish.image}
                        alt={dish.name}
                        referrerPolicy="no-referrer"
                        style={{ objectPosition: dish.imagePosition || 'center' }}
                        className="h-16 w-20 shrink-0 rounded-lg object-cover bg-[#F3ECE1]"
                      />
                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span
                                className={`inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[2px] border ${
                                  dish.isVeg
                                    ? 'border-emerald-700'
                                    : 'border-[#991B1B]'
                                }`}
                              >
                                <span
                                  className={`h-1.5 w-1.5 rounded-full ${
                                    dish.isVeg
                                      ? 'bg-emerald-700'
                                      : 'bg-[#991B1B]'
                                  }`}
                                />
                              </span>
                              <h3 className="truncate font-serif text-base font-semibold text-[#2B060C]">
                                {dish.name}
                              </h3>
                            </div>
                            <p className="mt-0.5 text-xs text-[#6B5054]">
                              {dish.category} · ₹{dish.price} each
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => onRemoveItem(dish.id)}
                            aria-label={`Remove ${dish.name} from cart`}
                            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md text-[#7A5E62] transition-colors hover:bg-[#FAF6F0] hover:text-[#991B1B]"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>

                        <div className="mt-2.5 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-lg border border-[#E6DAC8] bg-[#FAF6F0]">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(dish.id, -1)}
                              aria-label={`Decrease quantity of ${dish.name}`}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-l-lg text-[#4A0E17] hover:bg-[#E6DAC8]/60"
                            >
                              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <span className="min-w-[26px] text-center text-xs font-bold text-[#2B060C] tabular-nums">
                              {quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(dish.id, 1)}
                              aria-label={`Increase quantity of ${dish.name}`}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-r-lg text-[#4A0E17] hover:bg-[#E6DAC8]/60"
                            >
                              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>

                          <span className="text-sm font-bold text-[#4A0E17] tabular-nums">
                            ₹{dish.price * quantity}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Order Summary & Proceed */}
                <div className="border-t border-[#E6DAC8] bg-[#FAF6F0] px-5 py-4">
                  {/* Delivery Fee Info Banner */}
                  {orderType === 'Delivery' && subtotal < 600 && (
                    <p className="mb-3 rounded-lg border border-[#E6DAC8] bg-white px-3 py-2 text-xs text-[#5C4448]">
                      Add{' '}
                      <span className="font-semibold text-[#7A1C24] tabular-nums">
                        ₹{600 - subtotal}
                      </span>{' '}
                      more for free delivery (₹40 fee waived at ₹600+).
                    </p>
                  )}

                  {/* Quick Order Type Preview */}
                  <div className="mb-3 flex items-center justify-between text-xs text-[#5C4448]">
                    <span>Fulfillment</span>
                    <div className="flex gap-1.5">
                      {(['Delivery', 'Takeaway', 'Dine-in'] as const).map(
                        (type) => (
                          <button
                            key={type}
                            type="button"
                            onClick={() => setOrderType(type)}
                            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                              orderType === type
                                ? 'bg-[#4A0E17] text-[#FAF6F0]'
                                : 'bg-white text-[#5C4448] hover:text-[#2B060C]'
                            }`}
                          >
                            {type}
                          </button>
                        )
                      )}
                    </div>
                  </div>

                  <dl className="space-y-1.5 text-sm">
                    <div className="flex justify-between text-[#5C4448]">
                      <dt>Subtotal</dt>
                      <dd className="font-medium text-[#2B060C] tabular-nums">
                        ₹{subtotal}
                      </dd>
                    </div>
                    <div className="flex justify-between text-[#5C4448]">
                      <dt>GST (5%)</dt>
                      <dd className="font-medium text-[#2B060C] tabular-nums">
                        ₹{gst}
                      </dd>
                    </div>
                    <div className="flex justify-between text-[#5C4448]">
                      <dt>Delivery Fee</dt>
                      <dd className="font-medium text-[#2B060C] tabular-nums">
                        {deliveryFee === 0 ? 'Free' : `₹${deliveryFee}`}
                      </dd>
                    </div>
                    <div className="flex justify-between border-t border-[#E6DAC8] pt-2 text-base font-bold text-[#2B060C]">
                      <dt>Grand Total</dt>
                      <dd className="text-[#4A0E17] tabular-nums">
                        ₹{grandTotal}
                      </dd>
                    </div>
                  </dl>

                  <button
                    type="button"
                    onClick={() => setStep('checkout')}
                    className="mt-4 inline-flex min-h-[48px] w-full items-center justify-center rounded-lg bg-[#7A1C24] px-5 py-3 text-sm font-semibold text-[#FAF6F0] shadow-sm transition-all duration-150 hover:bg-[#5E141B] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
                  >
                    Proceed to Checkout
                  </button>
                </div>
              </>
            )}
          </aside>
        </div>
      )}

      {/* Order Placed Confirmation Modal */}
      {confirmation && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="order-success-title"
        >
          <div
            onClick={() => setConfirmation(null)}
            className="fixed inset-0 bg-[#1E0509]/70 backdrop-blur-xs"
          />

          <div className="animate-scale-in relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-[#E6DAC8] bg-white shadow-2xl">
            <div className="bg-[#4A0E17] px-6 py-7 text-center text-[#FAF6F0]">
              {/* Animated SVG Checkmark */}
              <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-[#FAF6F0]/10">
                <svg
                  width="44"
                  height="44"
                  viewBox="0 0 44 44"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <circle
                    cx="22"
                    cy="22"
                    r="19"
                    stroke="#F3C874"
                    strokeWidth="2.5"
                  />
                  <path
                    d="M13.5 22.5L19.5 28.5L31 16.5"
                    stroke="#FAF6F0"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="animate-draw-check"
                  />
                </svg>
              </div>
              <p className="text-xs font-semibold tracking-[0.18em] text-[#F3C874] uppercase">
                Order Confirmed
              </p>
              <h3
                id="order-success-title"
                className="mt-1 font-serif text-2xl font-bold"
              >
                Thank you, {confirmation.customerName}
              </h3>
              <p className="mt-1 text-sm text-[#FAF6F0]/80 tabular-nums">
                Order ID: <strong className="text-[#F3C874]">{confirmation.orderId}</strong> ·{' '}
                {confirmation.orderType} at {confirmation.placedAt}
              </p>
              {confirmation.savedToAccount ? (
                <p className="mt-1 text-xs font-medium text-[#F3C874]/90">
                  Saved to your account order history
                </p>
              ) : confirmation.savedToBackend ? (
                <p className="mt-1 text-xs font-medium text-[#F3C874]/90">
                  Order saved to Spice Garden kitchen
                </p>
              ) : null}
            </div>

            <div className="p-6">
              <div className="max-h-44 space-y-1.5 overflow-y-auto rounded-lg border border-[#E6DAC8] bg-[#FAF6F0] p-3.5 text-sm">
                {confirmation.items.map(({ dish, quantity }) => (
                  <div
                    key={dish.id}
                    className="flex justify-between text-[#2B060C]"
                  >
                    <span>
                      {dish.name} × {quantity}
                    </span>
                    <span className="font-semibold tabular-nums">
                      ₹{dish.price * quantity}
                    </span>
                  </div>
                ))}
                <div className="flex justify-between border-t border-[#E6DAC8] pt-2 font-bold text-[#4A0E17]">
                  <span>Total Paid</span>
                  <span className="tabular-nums">₹{confirmation.grandTotal}</span>
                </div>
              </div>

              <div className="mt-5 flex flex-col gap-2.5">
                <a
                  href={buildWhatsAppUrl(confirmation)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#15803D] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#166534]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Send Order on WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => setConfirmation(null)}
                  className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg border border-[#E6DAC8] bg-white px-5 py-2.5 text-sm font-semibold text-[#2B060C] transition-colors hover:bg-[#FAF6F0]"
                >
                  Continue Browsing
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
