import { Facebook, Instagram, MessageCircle } from 'lucide-react';
import { RESTAURANT_INFO } from '../data/menuData';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#2B060C] text-[#FAF6F0]/85">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 border-b border-white/10 pb-10 md:grid-cols-12">
          {/* Brand */}
          <div className="md:col-span-5">
            <a
              href="#home"
              className="font-serif text-2xl font-bold text-[#FAF6F0]"
            >
              Spice Garden
            </a>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#FAF6F0]/75">
              {RESTAURANT_INFO.tagline} Authentic charcoal-fired tandoor dishes,
              regional Indian curries, and handcrafted desserts served daily in
              Bandra West.
            </p>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3">
            <h3 className="font-serif text-base font-semibold text-[#F3C874]">
              Explore
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <a href="#home" className="hover:text-[#F3C874]">
                  Home
                </a>
              </li>
              <li>
                <a href="#menu" className="hover:text-[#F3C874]">
                  Online Menu
                </a>
              </li>
              <li>
                <a href="#about" className="hover:text-[#F3C874]">
                  Our Story
                </a>
              </li>
              <li>
                <a href="#contact" className="hover:text-[#F3C874]">
                  Reservations &amp; Map
                </a>
              </li>
            </ul>
          </div>

          {/* Contact & Social */}
          <div className="md:col-span-4">
            <h3 className="font-serif text-base font-semibold text-[#F3C874]">
              Visit &amp; Connect
            </h3>
            <p className="mt-3 text-sm text-[#FAF6F0]/75">
              {RESTAURANT_INFO.address}
            </p>
            <p className="mt-1 text-sm tabular-nums text-[#FAF6F0]/75">
              {RESTAURANT_INFO.phone} · {RESTAURANT_INFO.email}
            </p>

            <div className="mt-4 flex items-center gap-3">
              <a
                href={`https://wa.me/${RESTAURANT_INFO.whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Spice Garden on WhatsApp"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-white/15 bg-white/5 text-[#FAF6F0] transition-colors hover:border-[#F3C874] hover:text-[#F3C874]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href="#contact"
                aria-label="Spice Garden on Instagram"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-white/15 bg-white/5 text-[#FAF6F0] transition-colors hover:border-[#F3C874] hover:text-[#F3C874]"
              >
                <Instagram className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href="#contact"
                aria-label="Spice Garden on Facebook"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-white/15 bg-white/5 text-[#FAF6F0] transition-colors hover:border-[#F3C874] hover:text-[#F3C874]"
              >
                <Facebook className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-3 text-xs text-[#FAF6F0]/60 sm:flex-row">
          <p>&copy; {year} Spice Garden Restaurant. All rights reserved.</p>
          <p>Freshly prepared daily · Bandra West, Mumbai</p>
        </div>
      </div>
    </footer>
  );
}
