import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { Button } from '../common/Button';

const DESKTOP_NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'Our Story', to: '/our-story' },
  { label: 'Menu', to: '/menu' },
  { label: 'Experience', to: '/experience' },
  { label: 'Private Dining', to: '/private-dining' },
  { label: 'Events', to: '/events' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'Contact', to: '/contact' },
];

const MOBILE_NAV_ITEMS = [
  ...DESKTOP_NAV_ITEMS,
  { label: 'Reservations', to: '/reservations' },
  { label: 'Reviews', to: '/reviews' },
];

interface HeaderProps {
  onOpenReserveModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenReserveModal }) => {
  const { pathname } = useLocation();
  const isHome = pathname === '/';
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen]);

  const useTransparent = isHome && !scrolled && !mobileOpen;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-colors duration-300 ${
        useTransparent
          ? 'bg-gradient-to-b from-[#17130F]/80 to-transparent border-b border-transparent'
          : 'bg-[#17130F]/95 border-b border-[#C4A46A]/20'
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 h-16 lg:h-20 flex items-center justify-between gap-6">
        <Link
          to="/"
          aria-label="Maison de Curry Home"
          className="focus-visible:outline-[#C4A46A]"
        >
          <BrandLogo />
        </Link>

        {/* Desktop Single-Line Navigation */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-5 xl:gap-6"
        >
          {DESKTOP_NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `relative py-1 text-[11px] uppercase tracking-[0.16em] whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'text-[#C4A46A]'
                    : 'text-[#F3EBDD]/85 hover:text-[#F3EBDD]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 right-0 -bottom-0.5 h-px bg-[#C4A46A]"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Desktop Primary CTA & Mobile Menu Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden sm:block">
            <Button
              variant="primary"
              size="sm"
              onClick={onOpenReserveModal}
            >
              Reserve a Table
            </Button>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden p-2.5 text-[#F3EBDD] hover:text-[#C4A46A] border border-[#C4A46A]/30 transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-navigation-drawer"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden bg-[#17130F] border-b border-[#C4A46A]/25 px-6 py-6 max-h-[calc(100vh-4rem)] overflow-y-auto"
          >
            <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
              {MOBILE_NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `py-3 px-2 text-xs uppercase tracking-[0.18em] border-b border-[#F3EBDD]/8 transition-colors ${
                      isActive ? 'text-[#C4A46A]' : 'text-[#F3EBDD]/85'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>

            <div className="mt-6 flex flex-col gap-3">
              <Button
                variant="primary"
                size="md"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenReserveModal();
                }}
                className="w-full"
              >
                Reserve a Table
              </Button>
              <div className="flex items-center justify-center gap-6 pt-2 text-xs text-[#F3EBDD]/60">
                <Link to="/privacy-policy" className="hover:text-[#C4A46A]">
                  Privacy Policy
                </Link>
                <Link to="/terms" className="hover:text-[#C4A46A]">
                  Terms & Conditions
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
