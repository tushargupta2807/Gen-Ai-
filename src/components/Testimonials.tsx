import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Quote, Star } from 'lucide-react';
import { TESTIMONIALS } from '../data/menuData';
import { ScrollReveal } from './ScrollReveal';

export function Testimonials() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % TESTIMONIALS.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [paused]);

  const handlePrev = () => {
    setActiveIndex(
      (prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length
    );
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % TESTIMONIALS.length);
  };

  const current = TESTIMONIALS[activeIndex];

  return (
    <section
      aria-label="Guest Testimonials"
      className="bg-maroon-pattern py-16 text-[#FAF6F0] sm:py-24"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="text-center">
            <p className="text-xs font-semibold tracking-[0.18em] text-[#F3C874] uppercase">
              Words From Our Table
            </p>
            <h2 className="mt-2 font-serif text-3xl font-bold text-[#FAF6F0] sm:text-4xl">
              Loved by Families &amp; Food Critics
            </h2>
          </div>

          {/* Review Slider Card */}
          <div className="mt-10 rounded-2xl border border-[#F3C874]/20 bg-[#2B060C]/85 p-6 shadow-xl backdrop-blur-xs sm:p-10">
            <div className="flex items-center justify-between gap-4">
              <Quote
                className="h-8 w-8 text-[#D97706]/85"
                aria-hidden="true"
              />
              <div
                className="flex items-center gap-1"
                aria-label={`${current.rating} out of 5 stars`}
              >
                {Array.from({ length: current.rating }).map((_, idx) => (
                  <Star
                    key={idx}
                    className="h-4 w-4 fill-[#F3C874] text-[#F3C874]"
                    aria-hidden="true"
                  />
                ))}
              </div>
            </div>

            <blockquote className="mt-6 min-h-[112px] font-serif text-lg leading-relaxed text-[#FAF6F0] sm:text-2xl">
              &ldquo;{current.quote}&rdquo;
            </blockquote>

            <div className="mt-6 flex flex-col gap-4 border-t border-white/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-semibold text-[#FAF6F0]">{current.name}</p>
                <p className="text-xs text-[#FAF6F0]/75 sm:text-sm">
                  {current.role} · Ordered {current.dishOrdered}
                </p>
              </div>

              {/* Navigation Controls */}
              <div className="flex items-center gap-2 self-end sm:self-auto">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous review"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-white/15 bg-white/5 text-[#FAF6F0] transition-colors hover:border-[#F3C874] hover:bg-[#7A1C24]"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next review"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-white/15 bg-white/5 text-[#FAF6F0] transition-colors hover:border-[#F3C874] hover:bg-[#7A1C24]"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Slide Dots */}
          <div
            className="mt-6 flex items-center justify-center gap-2"
            role="tablist"
            aria-label="Select testimonial slide"
          >
            {TESTIMONIALS.map((item, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Show review by ${item.name}`}
                  onClick={() => setActiveIndex(idx)}
                  className={`h-2.5 rounded-full transition-all duration-200 ${
                    active
                      ? 'w-7 bg-[#F3C874]'
                      : 'w-2.5 bg-white/30 hover:bg-white/55'
                  }`}
                />
              );
            })}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
