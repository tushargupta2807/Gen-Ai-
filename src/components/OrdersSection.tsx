import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Loader2,
  LogIn,
  Package,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { fetchUserOrders } from '../lib/database';
import { DbOrder, OrderConfirmation } from '../types/restaurant';
import { ScrollReveal } from './ScrollReveal';

interface OrdersSectionProps {
  refreshTrigger: number;
  sessionOrders: OrderConfirmation[];
  onOpenAuth: () => void;
}

export function OrdersSection({
  refreshTrigger,
  sessionOrders,
  onOpenAuth,
}: OrdersSectionProps) {
  const { user, isConfigured } = useAuth();
  const [orders, setOrders] = useState<DbOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    if (!user || !isConfigured) {
      setOrders([]);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await fetchUserOrders(user.id);
      setOrders(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not load orders from ret.'
      );
    } finally {
      setLoading(false);
    }
  }, [user, isConfigured]);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders, refreshTrigger]);

  return (
    <section
      id="orders"
      className="scroll-mt-16 border-b border-[#E6DAC8] bg-white py-14 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] text-[#7A1C24] uppercase">
                Order Tracker
              </p>
              <h2 className="mt-1.5 font-serif text-2xl font-bold text-[#2B060C] sm:text-3xl">
                Your Recent Orders
              </h2>
            </div>

            {user && isConfigured ? (
              <button
                type="button"
                onClick={() => void loadOrders()}
                disabled={loading}
                className="inline-flex min-h-[44px] items-center gap-2 self-start rounded-lg border border-[#E6DAC8] bg-[#FAF6F0] px-4 py-2 text-sm font-semibold text-[#4A0E17] transition-colors hover:border-[#7A1C24] hover:bg-white disabled:opacity-60 sm:self-auto"
              >
                <RefreshCw
                  className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>Refresh Orders</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenAuth}
                className="inline-flex min-h-[44px] items-center gap-2 self-start rounded-lg bg-[#7A1C24] px-4 py-2 text-sm font-semibold text-[#FAF6F0] transition-colors hover:bg-[#5E141B] sm:self-auto"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                <span>Sign In to View Saved Orders</span>
              </button>
            )}
          </div>

          {error && (
            <div
              role="alert"
              className="mt-6 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-[#991B1B]"
            >
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
              <button
                type="button"
                onClick={() => void loadOrders()}
                className="font-semibold underline"
              >
                Retry
              </button>
            </div>
          )}

          {loading ? (
            <div className="mt-8 flex items-center justify-center gap-2 rounded-xl border border-[#E6DAC8] bg-[#FAF6F0] py-12 text-sm text-[#5C4448]">
              <Loader2
                className="h-5 w-5 animate-spin text-[#7A1C24]"
                aria-hidden="true"
              />
              <span>Loading your orders...</span>
            </div>
          ) : user && isConfigured ? (
            orders.length === 0 ? (
              <div className="mt-6 rounded-xl border border-[#E6DAC8] bg-[#FAF6F0] px-6 py-10 text-center">
                <Package
                  className="mx-auto mb-2.5 h-8 w-8 text-[#7A1C24]/55"
                  aria-hidden="true"
                />
                <p className="font-serif text-lg font-semibold text-[#2B060C]">
                  No orders found for your account yet
                </p>
                <p className="mt-1 text-sm text-[#5C4448]">
                  Place an order from the menu above and it will appear right
                  here immediately.
                </p>
              </div>
            ) : (
              <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {orders.map((order) => (
                  <article
                    key={order.id}
                    className="flex flex-col justify-between rounded-xl border border-[#E6DAC8] bg-[#FAF6F0] p-5"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-serif text-lg font-bold text-[#4A0E17] tabular-nums">
                          {order.order_code}
                        </span>
                        <span className="text-xs font-semibold capitalize text-emerald-800">
                          {order.status} · {order.order_type}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-[#6B5054]">
                        {order.customer_name} ·{' '}
                        {new Date(order.created_at).toLocaleString()}
                      </p>

                      <ul className="mt-3 space-y-1 border-t border-[#E6DAC8] pt-3 text-xs text-[#2B060C]">
                        {order.items.map((item, idx) => (
                          <li key={idx} className="flex justify-between gap-2">
                            <span className="truncate">
                              {item.name} × {item.quantity}
                            </span>
                            <span className="shrink-0 font-medium tabular-nums">
                              ₹{item.price * item.quantity}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-[#E6DAC8] pt-3 text-sm font-bold text-[#4A0E17]">
                      <span>Grand Total</span>
                      <span className="tabular-nums">₹{order.grand_total}</span>
                    </div>
                  </article>
                ))}
              </div>
            )
          ) : sessionOrders.length > 0 ? (
            <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {sessionOrders.map((order) => (
                <article
                  key={order.orderId}
                  className="flex flex-col justify-between rounded-xl border border-[#E6DAC8] bg-[#FAF6F0] p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-serif text-lg font-bold text-[#4A0E17] tabular-nums">
                        {order.orderId}
                      </span>
                      <span className="text-xs font-semibold text-emerald-800">
                        Confirmed · {order.orderType}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[#6B5054]">
                      {order.customerName} · {order.placedAt}
                    </p>

                    <ul className="mt-3 space-y-1 border-t border-[#E6DAC8] pt-3 text-xs text-[#2B060C]">
                      {order.items.map(({ dish, quantity }) => (
                        <li
                          key={dish.id}
                          className="flex justify-between gap-2"
                        >
                          <span className="truncate">
                            {dish.name} × {quantity}
                          </span>
                          <span className="shrink-0 font-medium tabular-nums">
                            ₹{dish.price * quantity}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[#E6DAC8] pt-3 text-sm font-bold text-[#4A0E17]">
                    <span>Grand Total</span>
                    <span className="tabular-nums">₹{order.grandTotal}</span>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-xl border border-[#E6DAC8] bg-[#FAF6F0] px-6 py-8 text-center">
              <p className="text-sm text-[#5C4448]">
                {isConfigured
                  ? 'Orders you place appear here right away. Sign in to load all your saved orders from Supabase (ret).'
                  : 'Add VITE_SUPABASE_PUBLISHABLE_KEY for project kzbbrgjrnxasxkdvvcui in Settings -> Secrets to sync live orders with Supabase.'}
              </p>
            </div>
          )}
        </ScrollReveal>
      </div>
    </section>
  );
}
