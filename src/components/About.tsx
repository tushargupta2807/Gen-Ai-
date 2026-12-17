import { useEffect, useRef, useState } from 'react';
import { Award } from 'lucide-react';
import { HERO_MEDIA } from '../data/menuData';
import { ScrollReveal } from './ScrollReveal';

interface CounterProps {
  target: number;
  suffix?: string;
  label: string;
}

function AnimatedCounter({ target, suffix = '', label }: CounterProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [value, setValue] = useState(0);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started) {
          setStarted(true);
          if (prefersReduced) {
            setValue(target);
            observer.disconnect();
            return;
          }

          const duration = 1200;
          const startTime = performance.now();

          const tick = (now: number) => {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setValue(Math.round(target * eased));
            if (progress < 1) {
              requestAnimationFrame(tick);
            }
          };

          requestAnimationFrame(tick);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [target, started]);

  return (
    <div ref={ref} className="pt-4 sm:pt-0">
      <p className="font-serif text-3xl font-bold text-[#4A0E17] tabular-nums sm:text-4xl">
        {value.toLocaleString('en-IN')}
        <span className="text-[#D97706]">{suffix}</span>
      </p>
      <p className="mt-1 text-xs font-medium tracking-wide text-[#5C4448] uppercase sm:text-sm">
        {label}
      </p>
    </div>
  );
}

export function About() {
  const [chefImgError, setChefImgError] = useState(false);

  return (
    <section
      id="about"
      className="scroll-mt-16 border-b border-[#E6DAC8] bg-white py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Chef Portrait */}
          <ScrollReveal className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-2xl border border-[#E6DAC8] bg-[#F3ECE1] shadow-lg">
              {!chefImgError ? (
                <img
                  src={HERO_MEDIA.chefPortrait}
                  alt="Executive Chef Rakesh Sharma standing beside the charcoal tandoor at Spice Garden"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={() => setChefImgError(true)}
                  className="aspect-[3/4] w-full object-cover object-top"
                />
              ) : (
                <div className="flex aspect-[3/4] w-full flex-col items-center justify-center bg-[#4A0E17] p-8 text-center text-[#FAF6F0]">
                  <Award className="mb-3 h-12 w-12 text-[#F3C874]" />
                  <p className="font-serif text-2xl font-semibold">
                    Chef Rakesh Sharma
                  </p>
                  <p className="mt-1 text-sm text-[#F3C874]">
                    Founder &amp; Executive Chef
                  </p>
                </div>
              )}
              <div className="border-t border-[#E6DAC8] bg-[#FAF6F0] px-5 py-3.5">
                <p className="font-serif text-base font-semibold text-[#2B060C]">
                  Chef Rakesh Sharma
                </p>
                <p className="text-xs text-[#6B5054]">
                  Founder &amp; Culinary Director · Est. 2004
                </p>
              </div>
            </div>
          </ScrollReveal>

          {/* Story & Animated Counters */}
          <ScrollReveal delayMs={100} className="lg:col-span-7">
            <p className="text-xs font-semibold tracking-[0.18em] text-[#7A1C24] uppercase">
              Our Heritage
            </p>
            <h2 className="mt-2 font-serif text-3xl font-bold text-[#2B060C] sm:text-4xl">
              Two Decades of Open-Flame Craft &amp; Warm Hospitality
            </h2>
            <p className="mt-5 text-base leading-relaxed text-[#4C3639]">
              Founded in Bandra West in 2004, Spice Garden began with a single
              hand-built clay tandoor and a family ledger of heirloom spice
              blends. Every morning before dawn, our kitchen roasts and stone-grinds
              whole Kashmiri chillies, green cardamom, and black peppercorns in
              small batches.
            </p>
            <p className="mt-4 text-base leading-relaxed text-[#4C3639]">
              Whether you are sharing crisp Samosa Chaat over evening chai,
              gathering around a royal Veg Thali at lunch, or savouring 18-hour
              Dal Makhani and Mutton Rogan Josh at dinner, every plate is cooked
              to order with honest ingredients and zero shortcuts.
            </p>

            {/* Animated Counter Strip */}
            <div className="mt-10 grid grid-cols-1 gap-6 border-t border-[#E6DAC8] pt-8 sm:grid-cols-3 sm:gap-8">
              <AnimatedCounter
                target={22}
                suffix="+"
                label="Years of Craft"
              />
              <AnimatedCounter
                target={32}
                suffix="+"
                label="Signature Dishes"
              />
              <AnimatedCounter
                target={48000}
                suffix="+"
                label="Happy Guests"
              />
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
