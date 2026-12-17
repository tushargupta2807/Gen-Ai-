import { FormEvent, useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Loader2,
  LogOut,
  Package,
  RefreshCw,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  cancelUserReservation,
  deleteUserReservation,
  fetchUserOrders,
  fetchUserReservations,
  upsertUserProfile,
} from '../lib/database';
import { DbOrder, DbReservation } from '../types/restaurant';

interface AuthAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'login' | 'register';
}

export function AuthAccountModal({
  isOpen,
  onClose,
  initialMode = 'login',
}: AuthAccountModalProps) {
  const {
    user,
    profile,
    isConfigured,
    signIn,
    signUp,
    signOut,
    refreshProfile,
  } = useAuth();

  // Auth form states
  const [authTab, setAuthTab] = useState<'login' | 'register'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSuccess, setAuthSuccess] = useState<string | null>(null);

  // Account dashboard states
  const [accountTab, setAccountTab] = useState<
    'orders' | 'reservations' | 'profile'
  >('orders');
  const [orders, setOrders] = useState<DbOrder[]>([]);
  const [reservations, setReservations] = useState<DbReservation[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);
  const [actionBusyId, setActionBusyId] = useState<string | null>(null);

  // Profile form states
  const [profName, setProfName] = useState('');
  const [profPhone, setProfPhone] = useState('');
  const [profAddress, setProfAddress] = useState('');
  const [profSaving, setProfSaving] = useState(false);
  const [profSaved, setProfSaved] = useState(false);

  useEffect(() => {
    setAuthTab(initialMode);
  }, [initialMode]);

  useEffect(() => {
    if (!isOpen) {
      setAuthError(null);
      setAuthSuccess(null);
      setDataError(null);
      setProfSaved(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (user) {
      setProfName(
        profile?.full_name ||
          (user.user_metadata?.full_name as string | undefined) ||
          ''
      );
      setProfPhone(
        profile?.phone || (user.user_metadata?.phone as string | undefined) || ''
      );
      setProfAddress(profile?.default_address || '');
    }
  }, [user, profile]);

  const loadAccountData = useCallback(async () => {
    if (!user || !isConfigured) return;
    setDataLoading(true);
    setDataError(null);
    try {
      const [ordersData, reservationsData] = await Promise.all([
        fetchUserOrders(user.id),
        fetchUserReservations(user.id),
      ]);
      setOrders(ordersData);
      setReservations(reservationsData);
    } catch (err) {
      setDataError(
        err instanceof Error ? err.message : 'Unable to load account records.'
      );
    } finally {
      setDataLoading(false);
    }
  }, [user, isConfigured]);

  useEffect(() => {
    if (isOpen && user) {
      void loadAccountData();
    }
  }, [isOpen, user, loadAccountData]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSuccess(null);

    if (!isConfigured) {
      setAuthError(
        'Supabase keys are not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to your environment.'
      );
      return;
    }

    if (!email.trim() || !email.includes('@')) {
      setAuthError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setAuthError('Password must be at least 6 characters long.');
      return;
    }
    if (authTab === 'register' && fullName.trim().length < 2) {
      setAuthError('Please enter your full name.');
      return;
    }

    setAuthSubmitting(true);
    try {
      if (authTab === 'register') {
        const result = await signUp({
          email,
          password,
          fullName,
          phone,
        });
        if (result.needsEmailConfirmation) {
          setAuthSuccess(
            'Registration successful! Please check your email inbox to confirm your account before signing in.'
          );
          setAuthTab('login');
        } else {
          setAuthSuccess('Account created and signed in.');
        }
      } else {
        await signIn(email, password);
      }
      setPassword('');
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Authentication failed.'
      );
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    setAuthSubmitting(true);
    setDataError(null);
    try {
      await signOut();
      setOrders([]);
      setReservations([]);
      onClose();
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Sign out failed.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleCancelReservation = async (resId: string) => {
    if (!user) return;
    setActionBusyId(resId);
    setDataError(null);
    try {
      const updated = await cancelUserReservation(resId, user.id);
      setReservations((prev) =>
        prev.map((item) => (item.id === resId ? updated : item))
      );
    } catch (err) {
      setDataError(
        err instanceof Error ? err.message : 'Could not cancel reservation.'
      );
    } finally {
      setActionBusyId(null);
    }
  };

  const handleDeleteReservation = async (resId: string) => {
    if (!user) return;
    setActionBusyId(resId);
    setDataError(null);
    try {
      await deleteUserReservation(resId, user.id);
      setReservations((prev) => prev.filter((item) => item.id !== resId));
    } catch (err) {
      setDataError(
        err instanceof Error ? err.message : 'Could not remove reservation.'
      );
    } finally {
      setActionBusyId(null);
    }
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setProfSaving(true);
    setProfSaved(false);
    setDataError(null);
    try {
      await upsertUserProfile({
        id: user.id,
        full_name: profName,
        phone: profPhone,
        default_address: profAddress,
      });
      await refreshProfile();
      setProfSaved(true);
    } catch (err) {
      setDataError(
        err instanceof Error ? err.message : 'Could not update profile.'
      );
    } finally {
      setProfSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[#1E0509]/70 backdrop-blur-xs"
      />

      <div className="animate-scale-in relative z-10 flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-[#E6DAC8] bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between bg-[#4A0E17] px-6 py-4 text-[#FAF6F0]">
          <div className="flex items-center gap-2.5">
            <User className="h-5 w-5 text-[#F3C874]" aria-hidden="true" />
            <h2
              id="auth-modal-title"
              className="font-serif text-xl font-semibold"
            >
              {user ? 'Your Spice Garden Account' : 'Guest Sign In & Registration'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close account modal"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[#FAF6F0]/85 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        {!user ? (
          <div className="overflow-y-auto p-6">
            {!isConfigured && (
              <div
                role="alert"
                className="mb-4 flex items-start gap-2.5 rounded-lg border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950"
              >
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
                  aria-hidden="true"
                />
                <p>
                  Supabase environment keys are not configured yet. Add{' '}
                  <code className="font-semibold">VITE_SUPABASE_URL</code> and{' '}
                  <code className="font-semibold">
                    VITE_SUPABASE_PUBLISHABLE_KEY
                  </code>{' '}
                  in your project Secrets / <code className="font-semibold">.env</code>{' '}
                  to enable live authentication.
                </p>
              </div>
            )}

            {/* Auth Mode Tabs */}
            <div className="mb-5 grid grid-cols-2 gap-1 rounded-lg border border-[#E6DAC8] bg-[#FAF6F0] p-1">
              <button
                type="button"
                onClick={() => {
                  setAuthTab('login');
                  setAuthError(null);
                }}
                className={`min-h-[44px] rounded-md text-sm font-semibold transition-colors ${
                  authTab === 'login'
                    ? 'bg-[#7A1C24] text-[#FAF6F0] shadow-xs'
                    : 'text-[#5C4448] hover:text-[#2B060C]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthTab('register');
                  setAuthError(null);
                }}
                className={`min-h-[44px] rounded-md text-sm font-semibold transition-colors ${
                  authTab === 'register'
                    ? 'bg-[#7A1C24] text-[#FAF6F0] shadow-xs'
                    : 'text-[#5C4448] hover:text-[#2B060C]'
                }`}
              >
                Create Account
              </button>
            </div>

            {authError && (
              <div
                role="alert"
                className="mb-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-[#991B1B]"
              >
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <span>{authError}</span>
              </div>
            )}

            {authSuccess && (
              <div
                role="status"
                className="mb-4 flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-900"
              >
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
                  aria-hidden="true"
                />
                <span>{authSuccess}</span>
              </div>
            )}

            <form onSubmit={handleAuthSubmit} noValidate className="space-y-4">
              {authTab === 'register' && (
                <>
                  <div>
                    <label
                      htmlFor="auth-fullname"
                      className="mb-1.5 block text-sm font-medium text-[#2B060C]"
                    >
                      Full Name <span className="text-[#991B1B]">*</span>
                    </label>
                    <input
                      id="auth-fullname"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Aarav Sharma"
                      className="min-h-[44px] w-full rounded-lg border border-[#E6DAC8] bg-[#FAF6F0] px-3.5 py-2 text-sm text-[#2B060C] focus:border-[#7A1C24] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="auth-phone"
                      className="mb-1.5 block text-sm font-medium text-[#2B060C]"
                    >
                      Phone Number (Optional)
                    </label>
                    <input
                      id="auth-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98204 71290"
                      className="min-h-[44px] w-full rounded-lg border border-[#E6DAC8] bg-[#FAF6F0] px-3.5 py-2 text-sm text-[#2B060C] focus:border-[#7A1C24] focus:bg-white focus:outline-none"
                    />
                  </div>
                </>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="mb-1.5 block text-sm font-medium text-[#2B060C]"
                >
                  Email Address <span className="text-[#991B1B]">*</span>
                </label>
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="min-h-[44px] w-full rounded-lg border border-[#E6DAC8] bg-[#FAF6F0] px-3.5 py-2 text-sm text-[#2B060C] focus:border-[#7A1C24] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="mb-1.5 block text-sm font-medium text-[#2B060C]"
                >
                  Password <span className="text-[#991B1B]">*</span>
                </label>
                <input
                  id="auth-password"
                  type="password"
                  autoComplete={
                    authTab === 'login' ? 'current-password' : 'new-password'
                  }
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="min-h-[44px] w-full rounded-lg border border-[#E6DAC8] bg-[#FAF6F0] px-3.5 py-2 text-sm text-[#2B060C] focus:border-[#7A1C24] focus:bg-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={authSubmitting}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#7A1C24] px-5 py-3 text-sm font-semibold text-[#FAF6F0] transition-colors hover:bg-[#5E141B] disabled:cursor-not-allowed disabled:opacity-65"
              >
                {authSubmitting && (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                )}
                <span>
                  {authSubmitting
                    ? authTab === 'register'
                      ? 'Creating Account...'
                      : 'Signing In...'
                    : authTab === 'register'
                      ? 'Create Account'
                      : 'Sign In'}
                </span>
              </button>
            </form>
          </div>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col">
            {/* Signed-in User Bar */}
            <div className="flex items-center justify-between gap-3 border-b border-[#E6DAC8] bg-[#FAF6F0] px-6 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[#2B060C]">
                  {profName || user.email}
                </p>
                <p className="truncate text-xs text-[#6B5054]">{user.email}</p>
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                disabled={authSubmitting}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#E6DAC8] bg-white px-3 py-1.5 text-xs font-semibold text-[#7A1C24] transition-colors hover:bg-[#7A1C24] hover:text-[#FAF6F0] disabled:opacity-60"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>

            {/* Account Section Tabs */}
            <div className="grid grid-cols-3 border-b border-[#E6DAC8] bg-white px-6">
              {(
                [
                  { id: 'orders', label: 'Orders', icon: Package },
                  { id: 'reservations', label: 'Bookings', icon: Calendar },
                  { id: 'profile', label: 'Profile', icon: User },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = accountTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setAccountTab(tab.id)}
                    className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 border-b-2 text-xs font-semibold transition-colors sm:text-sm ${
                      active
                        ? 'border-[#7A1C24] text-[#7A1C24]'
                        : 'border-transparent text-[#6B5054] hover:text-[#2B060C]'
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Scrollable Account Content */}
            <div className="flex-1 overflow-y-auto p-6">
              {dataError && (
                <div
                  role="alert"
                  className="mb-4 flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-[#991B1B]"
                >
                  <div className="flex items-center gap-2">
                    <AlertCircle
                      className="h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{dataError}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => void loadAccountData()}
                    className="inline-flex items-center gap-1 font-semibold underline"
                  >
                    <RefreshCw className="h-3 w-3" aria-hidden="true" />
                    <span>Retry</span>
                  </button>
                </div>
              )}

              {dataLoading ? (
                <div className="flex flex-col items-center justify-center py-12 text-[#6B5054]">
                  <Loader2
                    className="mb-2 h-6 w-6 animate-spin text-[#7A1C24]"
                    aria-hidden="true"
                  />
                  <p className="text-sm">Loading your records...</p>
                </div>
              ) : accountTab === 'orders' ? (
                orders.length === 0 ? (
                  <div className="py-10 text-center">
                    <Package
                      className="mx-auto mb-2 h-8 w-8 text-[#7A1C24]/50"
                      aria-hidden="true"
                    />
                    <p className="font-serif text-lg font-semibold text-[#2B060C]">
                      No saved orders yet
                    </p>
                    <p className="mt-1 text-sm text-[#5C4448]">
                      Orders placed while signed in will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {orders.map((order) => (
                      <div
                        key={order.id}
                        className="rounded-xl border border-[#E6DAC8] bg-[#FAF6F0] p-4"
                      >
                        <div className="flex items-center justify-between gap-2 text-sm">
                          <span className="font-bold text-[#4A0E17] tabular-nums">
                            {order.order_code}
                          </span>
                          <span className="text-xs font-semibold capitalize text-emerald-800">
                            {order.status} · {order.order_type}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[#6B5054]">
                          {new Date(order.created_at).toLocaleString()}
                        </p>
                        <ul className="mt-2.5 space-y-1 border-t border-[#E6DAC8] pt-2 text-xs text-[#2B060C]">
                          {order.items.map((item, i) => (
                            <li key={i} className="flex justify-between">
                              <span>
                                {item.name} × {item.quantity}
                              </span>
                              <span className="tabular-nums">
                                ₹{item.price * item.quantity}
                              </span>
                            </li>
                          ))}
                        </ul>
                        <div className="mt-2 flex justify-between border-t border-[#E6DAC8] pt-2 text-sm font-bold text-[#4A0E17]">
                          <span>Total</span>
                          <span className="tabular-nums">
                            ₹{order.grand_total}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )
              ) : accountTab === 'reservations' ? (
                reservations.length === 0 ? (
                  <div className="py-10 text-center">
                    <Calendar
                      className="mx-auto mb-2 h-8 w-8 text-[#7A1C24]/50"
                      aria-hidden="true"
                    />
                    <p className="font-serif text-lg font-semibold text-[#2B060C]">
                      No table reservations
                    </p>
                    <p className="mt-1 text-sm text-[#5C4448]">
                      Book a table in the Contact section to manage it here.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {reservations.map((res) => (
                      <div
                        key={res.id}
                        className="rounded-xl border border-[#E6DAC8] bg-[#FAF6F0] p-4"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-[#4A0E17] tabular-nums">
                            {res.reservation_code}
                          </span>
                          <span
                            className={`text-xs font-semibold capitalize ${
                              res.status === 'cancelled'
                                ? 'text-[#991B1B]'
                                : 'text-emerald-800'
                            }`}
                          >
                            {res.status}
                          </span>
                        </div>
                        <p className="mt-1 text-sm font-medium text-[#2B060C] tabular-nums">
                          {res.reservation_date} at {res.reservation_time} ·{' '}
                          {res.party_size}
                        </p>
                        {res.special_request && (
                          <p className="mt-1 text-xs text-[#5C4448]">
                            Note: {res.special_request}
                          </p>
                        )}
                        <div className="mt-3 flex items-center gap-2">
                          {res.status === 'confirmed' && (
                            <button
                              type="button"
                              disabled={actionBusyId === res.id}
                              onClick={() =>
                                void handleCancelReservation(res.id)
                              }
                              className="inline-flex min-h-[36px] items-center rounded-md border border-[#E6DAC8] bg-white px-3 py-1 text-xs font-semibold text-[#7A1C24] hover:bg-[#7A1C24] hover:text-white disabled:opacity-50"
                            >
                              {actionBusyId === res.id
                                ? 'Updating...'
                                : 'Cancel Booking'}
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={actionBusyId === res.id}
                            onClick={() => void handleDeleteReservation(res.id)}
                            aria-label={`Remove reservation ${res.reservation_code}`}
                            className="inline-flex min-h-[36px] items-center gap-1 rounded-md border border-[#E6DAC8] bg-white px-3 py-1 text-xs font-semibold text-[#5C4448] hover:border-red-300 hover:text-[#991B1B] disabled:opacity-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )
              ) : (
                <form onSubmit={handleSaveProfile} className="space-y-4">
                  {profSaved && (
                    <div
                      role="status"
                      className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-900"
                    >
                      <CheckCircle2
                        className="h-4 w-4 text-emerald-700"
                        aria-hidden="true"
                      />
                      <span>Profile saved to your account.</span>
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="prof-name"
                      className="mb-1.5 block text-sm font-medium text-[#2B060C]"
                    >
                      Full Name
                    </label>
                    <input
                      id="prof-name"
                      type="text"
                      value={profName}
                      onChange={(e) => setProfName(e.target.value)}
                      className="min-h-[44px] w-full rounded-lg border border-[#E6DAC8] bg-[#FAF6F0] px-3.5 py-2 text-sm text-[#2B060C] focus:border-[#7A1C24] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="prof-phone"
                      className="mb-1.5 block text-sm font-medium text-[#2B060C]"
                    >
                      Default Phone Number
                    </label>
                    <input
                      id="prof-phone"
                      type="tel"
                      value={profPhone}
                      onChange={(e) => setProfPhone(e.target.value)}
                      placeholder="+91 98204 71290"
                      className="min-h-[44px] w-full rounded-lg border border-[#E6DAC8] bg-[#FAF6F0] px-3.5 py-2 text-sm text-[#2B060C] focus:border-[#7A1C24] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="prof-address"
                      className="mb-1.5 block text-sm font-medium text-[#2B060C]"
                    >
                      Saved Delivery Address
                    </label>
                    <textarea
                      id="prof-address"
                      rows={2}
                      value={profAddress}
                      onChange={(e) => setProfAddress(e.target.value)}
                      placeholder="Flat / House No., Building, Street, Bandra West..."
                      className="w-full rounded-lg border border-[#E6DAC8] bg-[#FAF6F0] px-3.5 py-2 text-sm text-[#2B060C] focus:border-[#7A1C24] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={profSaving}
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#7A1C24] px-5 py-3 text-sm font-semibold text-[#FAF6F0] transition-colors hover:bg-[#5E141B] disabled:opacity-60"
                  >
                    {profSaving && (
                      <Loader2
                        className="h-4 w-4 animate-spin"
                        aria-hidden="true"
                      />
                    )}
                    <span>{profSaving ? 'Saving...' : 'Save Profile'}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
