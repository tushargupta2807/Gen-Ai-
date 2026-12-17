import { FormEvent, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CalendarCheck,
  Clock,
  Loader2,
  MapPin,
  Phone,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { RESTAURANT_INFO } from '../data/menuData';
import { createReservationRecord } from '../lib/database';
import { ScrollReveal } from './ScrollReveal';

interface ContactProps {
  onOpenAuth: () => void;
}

interface ReservationErrors {
  guestName?: string;
  phone?: string;
  date?: string;
}

export function Contact({ onOpenAuth }: ContactProps) {
  const { user, profile, isConfigured } = useAuth();
  const [guestName, setGuestName] = useState('');
  const [phone, setPhone] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('19:30');
  const [guests, setGuests] = useState('2 Guests');
  const [specialRequest, setSpecialRequest] = useState('');
  const [errors, setErrors] = useState<ReservationErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);
  const [savedToAccount, setSavedToAccount] = useState(false);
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
    const key = `${user.id}:${profile ? 'loaded' : 'meta'}`;
    if (prefilledForUserRef.current === key) return;
    prefilledForUserRef.current = key;

    setGuestName((prev) => prev || defaultName);
    setPhone((prev) => prev || defaultPhone);
  }, [user, profile]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const nextErrors: ReservationErrors = {};
    if (guestName.trim().length < 2) {
      nextErrors.guestName = 'Please enter your name.';
    }
    if (phone.replace(/\D/g, '').length < 10) {
      nextErrors.phone = 'Enter a valid 10-digit phone number.';
    }
    if (!date) {
      nextErrors.date = 'Please choose a reservation date.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const code = `TBL-${Math.floor(100 + Math.random() * 900)}`;
    setIsSubmitting(true);
    try {
      let persisted = false;
      if (isConfigured) {
        await createReservationRecord({
          reservationCode: code,
          userId: user?.id ?? null,
          guestName,
          phone,
          reservationDate: date,
          reservationTime: time,
          partySize: guests,
          specialRequest,
        });
        persisted = Boolean(user);
      }
      setSavedToAccount(persisted);
      setConfirmedRef(code);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Could not save your reservation. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="bg-spice-pattern scroll-mt-16 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold tracking-[0.18em] text-[#7A1C24] uppercase">
              Visit &amp; Reservations
            </p>
            <h2 className="mt-2 font-serif text-3xl font-bold text-[#2B060C] sm:text-4xl">
              Dine With Us in Bandra West
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#5C4448]">
              Reserve an intimate courtyard table or reach us directly for
              catering and family feast bookings.
            </p>
          </div>
        </ScrollReveal>

        <div className="mt-12 grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          {/* Contact Details + Google Map Embed */}
          <ScrollReveal className="flex flex-col justify-between gap-6 lg:col-span-6">
            <div className="rounded-2xl border border-[#E6DAC8] bg-white p-6 sm:p-8">
              <h3 className="font-serif text-2xl font-bold text-[#2B060C]">
                Restaurant Details
              </h3>

              <dl className="mt-6 space-y-5 text-sm">
                <div className="flex items-start gap-3.5">
                  <MapPin
                    className="mt-0.5 h-5 w-5 shrink-0 text-[#7A1C24]"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="font-semibold text-[#2B060C]">Address</dt>
                    <dd className="mt-0.5 text-[#5C4448]">
                      {RESTAURANT_INFO.address}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Phone
                    className="mt-0.5 h-5 w-5 shrink-0 text-[#7A1C24]"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="font-semibold text-[#2B060C]">
                      Phone &amp; Takeaway Desk
                    </dt>
                    <dd className="mt-0.5">
                      <a
                        href={`tel:${RESTAURANT_INFO.phone.replace(/\s+/g, '')}`}
                        className="font-medium text-[#7A1C24] tabular-nums hover:underline"
                      >
                        {RESTAURANT_INFO.phone}
                      </a>
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Clock
                    className="mt-0.5 h-5 w-5 shrink-0 text-[#7A1C24]"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="font-semibold text-[#2B060C]">
                      Opening Hours
                    </dt>
                    <dd className="mt-1 space-y-1 text-[#5C4448]">
                      {RESTAURANT_INFO.hours.map((row) => (
                        <p key={row.days} className="tabular-nums">
                          <span className="font-medium text-[#2B060C]">
                            {row.days}:
                          </span>{' '}
                          {row.time}
                        </p>
                      ))}
                    </dd>
                  </div>
                </div>
              </dl>
            </div>

            {/* Embedded Google Map */}
            <div className="overflow-hidden rounded-2xl border border-[#E6DAC8] bg-[#F3ECE1] shadow-xs">
              <iframe
                title="Spice Garden location map in Bandra West, Mumbai"
                src="https://maps.google.com/maps?q=Bandra%20West%2C%20Mumbai&t=&z=14&ie=UTF8&iwloc=&output=embed"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-64 w-full border-0"
              />
            </div>
          </ScrollReveal>

          {/* Table Reservation Form */}
          <ScrollReveal delayMs={100} className="lg:col-span-6">
            <div className="flex h-full flex-col justify-between rounded-2xl border border-[#E6DAC8] bg-white p-6 sm:p-8">
              <div>
                <h3 className="font-serif text-2xl font-bold text-[#2B060C]">
                  Book a Table
                </h3>
                <p className="mt-1.5 text-sm text-[#5C4448]">
                  Instant table hold for lunch or dinner service.
                </p>
              </div>

              {confirmedRef ? (
                <div className="my-auto rounded-xl border border-emerald-200 bg-emerald-50/70 p-6 text-center">
                  <CalendarCheck
                    className="mx-auto mb-3 h-10 w-10 text-emerald-700"
                    aria-hidden="true"
                  />
                  <h4 className="font-serif text-xl font-bold text-[#2B060C]">
                    Table Reserved
                  </h4>
                  <p className="mt-1.5 text-sm text-[#4C3639]">
                    Reference <strong className="tabular-nums">{confirmedRef}</strong>{' '}
                    for <strong>{guestName}</strong> ({guests}) on{' '}
                    <span className="tabular-nums">{date}</span> at{' '}
                    <span className="tabular-nums">{time}</span>.
                  </p>
                  {savedToAccount && (
                    <p className="mt-1.5 text-xs font-medium text-emerald-800">
                      Saved to your account bookings.
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmedRef(null);
                      setSavedToAccount(false);
                      setDate('');
                      setSpecialRequest('');
                    }}
                    className="mt-5 inline-flex min-h-[44px] items-center rounded-lg bg-[#7A1C24] px-5 py-2.5 text-sm font-semibold text-[#FAF6F0] transition-colors hover:bg-[#5E141B]"
                  >
                    Make Another Reservation
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="mt-6 space-y-4"
                >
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

                  {isConfigured && !user && (
                    <div className="flex items-center justify-between gap-2 rounded-lg border border-[#E6DAC8] bg-[#FAF6F0] px-3.5 py-2 text-xs text-[#4C3639]">
                      <span>Sign in to view or cancel bookings later.</span>
                      <button
                        type="button"
                        onClick={onOpenAuth}
                        className="shrink-0 font-semibold text-[#7A1C24] underline underline-offset-4 hover:text-[#4A0E17]"
                      >
                        Sign In
                      </button>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="res-name"
                        className="mb-1.5 block text-sm font-medium text-[#2B060C]"
                      >
                        Your Name <span className="text-[#991B1B]">*</span>
                      </label>
                      <input
                        id="res-name"
                        type="text"
                        value={guestName}
                        onChange={(e) => {
                          setGuestName(e.target.value);
                          if (errors.guestName)
                            setErrors((p) => ({ ...p, guestName: undefined }));
                        }}
                        placeholder="Priya Nair"
                        className="min-h-[44px] w-full rounded-lg border border-[#E6DAC8] bg-[#FAF6F0] px-3.5 py-2 text-sm text-[#2B060C] focus:border-[#7A1C24] focus:bg-white focus:outline-none"
                      />
                      {errors.guestName && (
                        <p className="mt-1 text-xs font-medium text-[#991B1B]">
                          {errors.guestName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="res-phone"
                        className="mb-1.5 block text-sm font-medium text-[#2B060C]"
                      >
                        Phone Number <span className="text-[#991B1B]">*</span>
                      </label>
                      <input
                        id="res-phone"
                        type="tel"
                        inputMode="tel"
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value);
                          if (errors.phone)
                            setErrors((p) => ({ ...p, phone: undefined }));
                        }}
                        placeholder="+91 98204 71290"
                        className="min-h-[44px] w-full rounded-lg border border-[#E6DAC8] bg-[#FAF6F0] px-3.5 py-2 text-sm text-[#2B060C] focus:border-[#7A1C24] focus:bg-white focus:outline-none"
                      />
                      {errors.phone && (
                        <p className="mt-1 text-xs font-medium text-[#991B1B]">
                          {errors.phone}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                      <label
                        htmlFor="res-date"
                        className="mb-1.5 block text-sm font-medium text-[#2B060C]"
                      >
                        Date <span className="text-[#991B1B]">*</span>
                      </label>
                      <input
                        id="res-date"
                        type="date"
                        value={date}
                        onChange={(e) => {
                          setDate(e.target.value);
                          if (errors.date)
                            setErrors((p) => ({ ...p, date: undefined }));
                        }}
                        className="min-h-[44px] w-full rounded-lg border border-[#E6DAC8] bg-[#FAF6F0] px-3 py-2 text-sm text-[#2B060C] focus:border-[#7A1C24] focus:bg-white focus:outline-none"
                      />
                      {errors.date && (
                        <p className="mt-1 text-xs font-medium text-[#991B1B]">
                          {errors.date}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="res-time"
                        className="mb-1.5 block text-sm font-medium text-[#2B060C]"
                      >
                        Time
                      </label>
                      <select
                        id="res-time"
                        value={time}
                        onChange={(e) => setTime(e.target.value)}
                        className="min-h-[44px] w-full rounded-lg border border-[#E6DAC8] bg-[#FAF6F0] px-3 py-2 text-sm text-[#2B060C] focus:border-[#7A1C24] focus:bg-white focus:outline-none"
                      >
                        <option value="12:30">12:30 PM (Lunch)</option>
                        <option value="13:30">01:30 PM (Lunch)</option>
                        <option value="19:30">07:30 PM (Dinner)</option>
                        <option value="20:30">08:30 PM (Dinner)</option>
                        <option value="21:30">09:30 PM (Dinner)</option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="res-guests"
                        className="mb-1.5 block text-sm font-medium text-[#2B060C]"
                      >
                        Guests
                      </label>
                      <select
                        id="res-guests"
                        value={guests}
                        onChange={(e) => setGuests(e.target.value)}
                        className="min-h-[44px] w-full rounded-lg border border-[#E6DAC8] bg-[#FAF6F0] px-3 py-2 text-sm text-[#2B060C] focus:border-[#7A1C24] focus:bg-white focus:outline-none"
                      >
                        <option value="2 Guests">2 Guests</option>
                        <option value="4 Guests">4 Guests</option>
                        <option value="6 Guests">6 Guests</option>
                        <option value="8+ Family Table">8+ Family Table</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="res-note"
                      className="mb-1.5 block text-sm font-medium text-[#2B060C]"
                    >
                      Special Request (Optional)
                    </label>
                    <textarea
                      id="res-note"
                      rows={3}
                      value={specialRequest}
                      onChange={(e) => setSpecialRequest(e.target.value)}
                      placeholder="Anniversary table, high chair, Jain food preference..."
                      className="w-full rounded-lg border border-[#E6DAC8] bg-[#FAF6F0] px-3.5 py-2.5 text-sm text-[#2B060C] focus:border-[#7A1C24] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#7A1C24] px-6 py-3 text-sm font-semibold text-[#FAF6F0] shadow-xs transition-all duration-150 hover:bg-[#5E141B] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
                  >
                    {isSubmitting && (
                      <Loader2
                        className="h-4 w-4 animate-spin"
                        aria-hidden="true"
                      />
                    )}
                    <span>{isSubmitting ? 'Reserving...' : 'Reserve Table'}</span>
                  </button>
                </form>
              )}
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
