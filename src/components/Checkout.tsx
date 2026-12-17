import { FormEvent, useEffect, useRef, useState } from 'react';
import { AlertCircle, ArrowLeft, CheckCircle2, Loader2, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { CheckoutFormData, OrderType } from '../types/restaurant';

interface CheckoutProps {
  orderType: OrderType;
  onOrderTypeChange: (type: OrderType) => void;
  grandTotal: number;
  onBackToCart: () => void;
  onPlaceOrder: (formData: CheckoutFormData) => Promise<void>;
  onOpenAuth: () => void;
}

interface FormErrors {
  name?: string;
  phone?: string;
  address?: string;
}

export function Checkout({
  orderType,
  onOrderTypeChange,
  grandTotal,
  onBackToCart,
  onPlaceOrder,
  onOpenAuth,
}: CheckoutProps) {
  const { user, profile, isConfigured } = useAuth();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const prefilledForUserRef = useRef<string | null>(null);

  useEffect(() => {
    if (!user) {
      prefilledForUserRef.current = null;
      return;
    }
    const defaultName =
      profile?.full_name ||
      (user.user_metadata?.full_name as string | undefined) ||
      '';
    const defaultPhone =
      profile?.phone ||
      (user.user_metadata?.phone as string | undefined) ||
      '';
    const defaultAddress = profile?.default_address || '';

    const key = `${user.id}:${profile ? 'loaded' : 'meta'}`;
    if (prefilledForUserRef.current === key) return;
    prefilledForUserRef.current = key;

    setName((prev) => prev || defaultName);
    setPhone((prev) => prev || defaultPhone);
    setAddress((prev) => prev || defaultAddress);
  }, [user, profile]);

  const validate = (): boolean => {
    const nextErrors: FormErrors = {};
    if (name.trim().length < 2) {
      nextErrors.name = 'Please enter your full name (at least 2 characters).';
    }
    const digitsOnly = phone.replace(/\D/g, '');
    if (digitsOnly.length < 10 || digitsOnly.length > 13) {
      nextErrors.phone = 'Enter a valid 10-digit mobile number.';
    }
    if (orderType === 'Delivery' && address.trim().length < 8) {
      nextErrors.address =
        'Please provide a complete delivery address with street or flat number.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await onPlaceOrder({
        name: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
        orderType,
        notes: notes.trim(),
      });
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Could not place your order. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex min-h-0 flex-1 flex-col overflow-hidden"
    >
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-5">
        <button
          type="button"
          onClick={onBackToCart}
          className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#7A1C24] hover:text-[#4A0E17]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Cart Items</span>
        </button>

        {!isConfigured && (
          <div
            role="status"
            className="flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-950"
          >
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
              aria-hidden="true"
            />
            <span>
              Supabase environment keys are not set yet. Configure{' '}
              <code className="font-semibold">VITE_SUPABASE_URL</code> and{' '}
              <code className="font-semibold">VITE_SUPABASE_PUBLISHABLE_KEY</code>{' '}
              to save orders to your database.
            </span>
          </div>
        )}

        {isConfigured && !user && (
          <div className="flex items-center justify-between gap-2 rounded-lg border border-[#E6DAC8] bg-[#FAF6F0] px-3.5 py-2.5 text-xs text-[#4C3639]">
            <span>Ordering as guest — or sign in to track order history.</span>
            <button
              type="button"
              onClick={onOpenAuth}
              className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#7A1C24] underline underline-offset-4 hover:text-[#4A0E17]"
            >
              <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign In</span>
            </button>
          </div>
        )}

        {submitError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-[#991B1B]"
          >
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0"
              aria-hidden="true"
            />
            <span>{submitError}</span>
          </div>
        )}

        {/* Order Type Selector */}
        <div>
          <label className="mb-2 block text-xs font-semibold tracking-wider text-[#5C4448] uppercase">
            Order Type
          </label>
          <div className="grid grid-cols-3 gap-2 rounded-lg border border-[#E6DAC8] bg-[#FAF6F0] p-1">
            {(['Delivery', 'Takeaway', 'Dine-in'] as const).map((type) => {
              const active = orderType === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => {
                    onOrderTypeChange(type);
                    if (type !== 'Delivery') {
                      setErrors((prev) => ({ ...prev, address: undefined }));
                    }
                  }}
                  className={`min-h-[44px] rounded-md px-2 text-xs font-semibold whitespace-nowrap transition-colors sm:text-sm ${
                    active
                      ? 'bg-[#7A1C24] text-[#FAF6F0] shadow-xs'
                      : 'text-[#5C4448] hover:text-[#2B060C]'
                  }`}
                >
                  {type}
                </button>
              );
            })}
          </div>
        </div>

        {/* Name */}
        <div>
          <label
            htmlFor="checkout-name"
            className="mb-1.5 block text-sm font-medium text-[#2B060C]"
          >
            Full Name <span className="text-[#991B1B]">*</span>
          </label>
          <input
            id="checkout-name"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (errors.name) setErrors((p) => ({ ...p, name: undefined }));
            }}
            placeholder="e.g. Aarav Sharma"
            className="min-h-[44px] w-full rounded-lg border border-[#E6DAC8] bg-white px-3.5 py-2.5 text-sm text-[#2B060C] focus:border-[#7A1C24] focus:outline-none"
          />
          {errors.name && (
            <p className="mt-1 text-xs font-medium text-[#991B1B]">
              {errors.name}
            </p>
          )}
        </div>

        {/* Phone */}
        <div>
          <label
            htmlFor="checkout-phone"
            className="mb-1.5 block text-sm font-medium text-[#2B060C]"
          >
            Phone Number <span className="text-[#991B1B]">*</span>
          </label>
          <input
            id="checkout-phone"
            type="tel"
            inputMode="tel"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              if (errors.phone) setErrors((p) => ({ ...p, phone: undefined }));
            }}
            placeholder="e.g. +91 98204 71290"
            className="min-h-[44px] w-full rounded-lg border border-[#E6DAC8] bg-white px-3.5 py-2.5 text-sm text-[#2B060C] focus:border-[#7A1C24] focus:outline-none"
          />
          {errors.phone && (
            <p className="mt-1 text-xs font-medium text-[#991B1B]">
              {errors.phone}
            </p>
          )}
        </div>

        {/* Address or Table Preference */}
        <div>
          <label
            htmlFor="checkout-address"
            className="mb-1.5 block text-sm font-medium text-[#2B060C]"
          >
            {orderType === 'Delivery'
              ? 'Delivery Address'
              : orderType === 'Dine-in'
                ? 'Preferred Table / Arrival Time (Optional)'
                : 'Pickup Time Note (Optional)'}
            {orderType === 'Delivery' && (
              <span className="text-[#991B1B]"> *</span>
            )}
          </label>
          <textarea
            id="checkout-address"
            rows={2}
            value={address}
            onChange={(e) => {
              setAddress(e.target.value);
              if (errors.address)
                setErrors((p) => ({ ...p, address: undefined }));
            }}
            placeholder={
              orderType === 'Delivery'
                ? 'Flat / House No., Building, Street, Landmark...'
                : orderType === 'Dine-in'
                  ? 'e.g. Courtyard table for 4 at 8:00 PM'
                  : 'e.g. Will pick up in 25 minutes'
            }
            className="w-full rounded-lg border border-[#E6DAC8] bg-white px-3.5 py-2.5 text-sm text-[#2B060C] focus:border-[#7A1C24] focus:outline-none"
          />
          {errors.address && (
            <p className="mt-1 text-xs font-medium text-[#991B1B]">
              {errors.address}
            </p>
          )}
        </div>

        {/* Optional Notes */}
        <div>
          <label
            htmlFor="checkout-notes"
            className="mb-1.5 block text-sm font-medium text-[#2B060C]"
          >
            Cooking Instructions (Optional)
          </label>
          <input
            id="checkout-notes"
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g. Less spicy, extra mint chutney, no onions"
            className="min-h-[44px] w-full rounded-lg border border-[#E6DAC8] bg-white px-3.5 py-2.5 text-sm text-[#2B060C] focus:border-[#7A1C24] focus:outline-none"
          />
        </div>
      </div>

      {/* Submit Footer */}
      <div className="shrink-0 border-t border-[#E6DAC8] bg-[#FAF6F0] px-5 py-4 shadow-[0_-8px_20px_-8px_rgba(74,14,23,0.12)]">
        <div className="mb-3 flex items-center justify-between text-sm font-semibold text-[#2B060C]">
          <span>Payable Total (incl. 5% GST)</span>
          <span className="text-lg font-bold text-[#4A0E17] tabular-nums">
            ₹{grandTotal}
          </span>
        </div>
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#7A1C24] px-5 py-3 text-sm font-semibold text-[#FAF6F0] shadow-sm transition-all duration-150 hover:bg-[#5E141B] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
        >
          {isSubmitting ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          )}
          <span>{isSubmitting ? 'Placing Order...' : 'Place Order'}</span>
        </button>
      </div>
    </form>
  );
}
