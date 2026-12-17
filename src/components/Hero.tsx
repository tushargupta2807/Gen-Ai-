import { useEffect, useState } from 'react';
import { ArrowDown, UtensilsCrossed } from 'lucide-react';
import { HERO_MEDIA } from '../data/menuData';

interface HeroProps {
  onOrderNow: () => void;
}

export function Hero({ onOrderNow }: HeroProps) {
  const [parallaxOffset, setParallaxOffset] = useState(0);

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const handleScroll = () => {
      const offset = Math.min(window.scrollY * 0.25, 160);
      setParallaxOffset(offset);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <section
      id="home"
      className="relative flex min-h-[92vh] w-full items-center justify-center overflow-hidden bg-[#2B060C] pt-16 text-[#FAF6F0]"
    >
      {/* Parallax background media layer (poster-backed video + crisp local culinary kitchen image) */}
      <div
        className="pointer-events-none absolute inset-0 will-change-transform"
        style={{ transform: `translate3d(0, ${parallaxOffset}px, 0)` }}
      >
        <img
          src={HERO_MEDIA.posterImage}
          alt="Master Indian chef tossing spices in a flaming copper kadai pan at Spice Garden"
          className="animate-hero-zoom h-[112%] w-full object-cover object-center"
          referrerPolicy="no-referrer"
        />
        <video
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          poster={HERO_MEDIA.posterImage}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-0"
        />
        {/* Measured scrim for crisp >= 4.5:1 text contrast */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#1E0509]/92 via-[#2B060C]/65 to-[#1E0509]/55" />
        <div className="absolute inset-0 bg-radial from-transparent via-[#2B060C]/25 to-[#1E0509]/70" />
      </div>

      {/* Hero Foreground Content */}
      <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center px-4 py-16 text-center sm:px-6 lg:px-8">
        {/* Small Animated SVG Chef flipping a pan */}
        <div
          className="animate-fade-slide-up mb-5 flex flex-col items-center"
          aria-hidden="true"
        >
          <svg
            width="84"
            height="72"
            viewBox="0 0 84 72"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="drop-shadow-[0_6px_18px_rgba(0,0,0,0.45)]"
          >
            {/* Rising spice dots & aroma */}
            <circle
              cx="56"
              cy="20"
              r="2.5"
              fill="#F3C874"
              className="animate-spice-toss"
            />
            <circle
              cx="64"
              cy="14"
              r="2"
              fill="#D97706"
              className="animate-spice-toss"
              style={{ animationDelay: '0.35s' }}
            />
            <circle
              cx="49"
              cy="13"
              r="1.8"
              fill="#FAF6F0"
              className="animate-spice-toss"
              style={{ animationDelay: '0.65s' }}
            />

            {/* Chef silhouette & hat */}
            <path
              d="M16 25C12.686 25 10 22.314 10 19C10 15.88 12.38 13.314 15.42 13.027C16.82 10.614 19.43 9 22.42 9C24.1 9 25.66 9.51 26.95 10.38C28.18 9.52 29.68 9 31.3 9C35.75 9 39.36 12.61 39.36 17.06C39.36 17.34 39.34 17.61 39.31 17.88C41.18 18.8 42.47 20.72 42.47 22.94C42.47 25.98 39.99 28.45 36.94 28.45H16V25Z"
              fill="#FAF6F0"
              stroke="#E59A2A"
              strokeWidth="1.8"
            />
            <rect
              x="16"
              y="28"
              width="20"
              height="6"
              rx="1.5"
              fill="#7A1C24"
              stroke="#E59A2A"
              strokeWidth="1.5"
            />
            {/* Chef smiling face & shoulders */}
            <circle cx="26" cy="40" r="6" fill="#F3C874" />
            <path
              d="M15 58C15 51.925 19.925 47 26 47C32.075 47 37 51.925 37 58"
              fill="#7A1C24"
              stroke="#FAF6F0"
              strokeWidth="1.8"
            />

            {/* Animated Pan flipping */}
            <g className="animate-pan-flip">
              <line
                x1="34"
                y1="49"
                x2="48"
                y2="46"
                stroke="#E59A2A"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path
                d="M47 44H71C71 49.5 66.5 53 59 53C51.5 53 47 49.5 47 44Z"
                fill="#2B060C"
                stroke="#F3C874"
                strokeWidth="2"
              />
              <path
                d="M53 42C55 37 62 37 64 42"
                stroke="#D97706"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </g>
          </svg>
        </div>

        <p className="animate-fade-slide-up mb-3 text-xs font-medium tracking-[0.22em] text-[#F3C874] uppercase sm:text-sm">
          Authentic Indian Multi-Cuisine Kitchen
        </p>

        <h1
          className="animate-fade-slide-up font-serif font-bold tracking-tight text-[#FAF6F0] drop-shadow-sm"
          style={{ fontSize: 'clamp(2.45rem, 5.2vw, 4.4rem)', lineHeight: 1.08 }}
        >
          Fresh. Spicy. Unforgettable.
        </h1>

        <p
          className="animate-fade-slide-up mt-5 max-w-2xl text-base leading-relaxed text-[#FAF6F0]/88 sm:text-lg"
          style={{ animationDelay: '100ms' }}
        >
          Clay-oven tandoori kebabs, 18-hour slow-simmered dals, and saffron-kissed
          biryanis crafted fresh to order and delivered hot to your table.
        </p>

        <div
          className="animate-fade-slide-up mt-9 flex flex-wrap items-center justify-center gap-4"
          style={{ animationDelay: '180ms' }}
        >
          <a
            href="#menu"
            className="inline-flex min-h-[48px] items-center gap-2 rounded-lg bg-[#D97706] px-7 py-3 text-sm font-semibold text-[#1F1214] shadow-lg transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#E59A2A] active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F3C874]"
          >
            <UtensilsCrossed className="h-4 w-4" aria-hidden="true" />
            <span>View Menu</span>
          </a>

          <button
            type="button"
            onClick={onOrderNow}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-lg border border-[#F3C874]/65 bg-[#2B060C]/65 px-7 py-3 text-sm font-semibold text-[#FAF6F0] backdrop-blur-sm transition-all duration-150 hover:-translate-y-0.5 hover:border-[#F3C874] hover:bg-[#4A0E17] active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F3C874]"
          >
            <span>Order Now</span>
          </button>
        </div>

        {/* Clean single-line kitchen heritage note */}
        <div
          className="animate-fade-slide-up mt-12 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs font-medium text-[#FAF6F0]/75 sm:text-sm"
          style={{ animationDelay: '260ms' }}
        >
          <span>Charcoal Tandoor</span>
          <span aria-hidden="true" className="text-[#E59A2A]">
            ·
          </span>
          <span>Freshly Ground Whole Spices</span>
          <span aria-hidden="true" className="text-[#E59A2A]">
            ·
          </span>
          <span>Bandra West, Mumbai</span>
        </div>
      </div>

      {/* Subtle scroll cue */}
      <a
        href="#menu"
        aria-label="Scroll down to menu"
        className="absolute bottom-6 left-1/2 -translate-x-1/2 rounded-full p-2 text-[#F3C874]/80 transition-colors hover:text-[#FAF6F0] focus-visible:outline-2 focus-visible:outline-[#F3C874]"
      >
        <ArrowDown className="h-5 w-5 animate-bounce" aria-hidden="true" />
      </a>
    </section>
  );
}
