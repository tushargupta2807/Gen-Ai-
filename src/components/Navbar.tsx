import { useEffect, useState } from 'react';
import { Menu, ShoppingBag, User, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
  onOpenAuth: () => void;
}

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Menu', href: '#menu' },
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#contact' },
];

export function Navbar({ cartCount, onOpenCart, onOpenAuth }: NavbarProps) {
  const { user, authLoading } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLinkClick = () => {
    setMobileMenuOpen(false);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-200 ${
        scrolled || mobileMenuOpen
          ? 'border-b border-[#E6DAC8] bg-[#FAF6F0]/95 text-[#2B060C] backdrop-blur-md shadow-sm'
          : 'border-b border-white/10 bg-[#1E0509]/55 text-[#FAF6F0] backdrop-blur-sm'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:h-[72px] sm:px-6 lg:px-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#home"
          className="font-serif text-xl font-bold tracking-tight whitespace-nowrap shrink-0 sm:text-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D97706]"
        >
          Spice Garden
        </a>

        {/* Zone 2: Concise single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-8 md:flex"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-0 after:bg-[#D97706] after:transition-all after:duration-200 hover:after:w-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D97706] ${
                scrolled
                  ? 'text-[#3D0B13] hover:text-[#7A1C24]'
                  : 'text-[#FAF6F0]/90 hover:text-[#F3C874]'
              }`}
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Primary action (Account + Cart button + Mobile menu trigger) */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenAuth}
            aria-label={user ? 'Open your account' : 'Sign in or register'}
            className={`hidden min-h-[44px] items-center gap-1.5 rounded-lg border px-3.5 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors sm:inline-flex focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706] ${
              scrolled || mobileMenuOpen
                ? 'border-[#E6DAC8] bg-white text-[#2B060C] hover:border-[#7A1C24] hover:text-[#7A1C24]'
                : 'border-white/25 bg-white/10 text-[#FAF6F0] hover:bg-white/20'
            }`}
          >
            <User className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {authLoading ? 'Account' : user ? 'Account' : 'Sign In'}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open order cart, ${cartCount} items`}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706] ${
              scrolled || mobileMenuOpen
                ? 'bg-[#7A1C24] text-[#FAF6F0] hover:bg-[#5E141B]'
                : 'bg-[#D97706] text-[#1F1214] hover:bg-[#E59A2A]'
            }`}
          >
            <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Cart</span>
            <span
              className={`inline-flex min-w-[22px] items-center justify-center rounded-md px-1.5 py-0.5 text-xs font-bold tabular-nums ${
                scrolled || mobileMenuOpen
                  ? 'bg-[#FAF6F0]/18 text-[#FAF6F0]'
                  : 'bg-[#1E0509]/20 text-[#1F1214]'
              }`}
            >
              {cartCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg transition-colors md:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706] ${
              scrolled || mobileMenuOpen
                ? 'text-[#2B060C] hover:bg-[#E6DAC8]/60'
                : 'text-[#FAF6F0] hover:bg-white/10'
            }`}
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile navigation panel */}
      {mobileMenuOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="border-t border-[#E6DAC8] bg-[#FAF6F0] px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={handleLinkClick}
                className="flex min-h-[44px] items-center rounded-lg px-3 text-base font-medium text-[#2B060C] transition-colors hover:bg-[#F3ECE1] hover:text-[#7A1C24]"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAuth();
              }}
              className="mt-1 flex min-h-[44px] items-center gap-2 rounded-lg border border-[#E6DAC8] bg-white px-3 text-base font-medium text-[#7A1C24] transition-colors hover:bg-[#F3ECE1]"
            >
              <User className="h-4 w-4" aria-hidden="true" />
              <span>{user ? 'My Account & Orders' : 'Sign In / Register'}</span>
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
