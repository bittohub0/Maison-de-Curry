import React from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Mail, MapPin, Phone } from 'lucide-react';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { RESTAURANT_INFO } from '../../data/restaurantInfo';
import { BrandLogo } from '../common/BrandLogo';
import { Button } from '../common/Button';

interface FooterProps {
  onOpenReserveModal: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenReserveModal }) => {
  const { settings } = useSiteSettings();
  const phoneHref = `tel:${settings.phone.replace(/[^+\d]/g, '')}`;
  const emailHref = `mailto:${settings.email}`;

  return (
    <footer className="relative z-20 bg-[#120F0B] border-t border-[#C4A46A]/20 text-[#F3EBDD]/80">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12">
          {/* Brand & Tagline */}
          <div className="lg:col-span-4">
            <Link to="/" aria-label={settings.brandName}>
              <BrandLogo />
            </Link>
            <p className="mt-4 font-display text-lg tracking-wide text-[#C4A46A]">
              {settings.tagline || RESTAURANT_INFO.tagline}
            </p>
            <p className="mt-3 text-sm text-[#F3EBDD]/70 leading-relaxed max-w-sm">
              {settings.footerNote || RESTAURANT_INFO.heroSubtitle}
            </p>
            <div className="mt-6">
              <Button variant="outline" size="sm" onClick={onOpenReserveModal}>
                Reserve a Table
              </Button>
            </div>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-2">
            <h3 className="text-[11px] uppercase tracking-[0.2em] text-[#C4A46A]">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/" className="hover:text-[#C4A46A] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/our-story" className="hover:text-[#C4A46A] transition-colors">
                  Our Story
                </Link>
              </li>
              <li>
                <Link to="/menu" className="hover:text-[#C4A46A] transition-colors">
                  Menu
                </Link>
              </li>
              <li>
                <Link to="/experience" className="hover:text-[#C4A46A] transition-colors">
                  Experience
                </Link>
              </li>
              <li>
                <Link to="/gallery" className="hover:text-[#C4A46A] transition-colors">
                  Gallery
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-[11px] uppercase tracking-[0.2em] text-[#C4A46A]">
              Hospitality
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/reservations" className="hover:text-[#C4A46A] transition-colors">
                  Reservations
                </Link>
              </li>
              <li>
                <Link to="/private-dining" className="hover:text-[#C4A46A] transition-colors">
                  Private Dining
                </Link>
              </li>
              <li>
                <Link to="/events" className="hover:text-[#C4A46A] transition-colors">
                  Events
                </Link>
              </li>
              <li>
                <Link to="/reviews" className="hover:text-[#C4A46A] transition-colors">
                  Reviews
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#C4A46A] transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Hours */}
          <div className="lg:col-span-4 space-y-4 text-sm">
            <h3 className="text-[11px] uppercase tracking-[0.2em] text-[#C4A46A]">
              Visit & Contact
            </h3>
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[#C4A46A] shrink-0 mt-1" />
              <span>{settings.address}</span>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="w-4 h-4 text-[#C4A46A] shrink-0" />
              <a
                href={phoneHref}
                className="hover:text-[#C4A46A] transition-colors tabular-nums"
              >
                {settings.phone}
              </a>
            </div>
            <div className="flex items-center gap-3">
              <Mail className="w-4 h-4 text-[#C4A46A] shrink-0" />
              <a
                href={emailHref}
                className="hover:text-[#C4A46A] transition-colors"
              >
                {settings.email}
              </a>
            </div>
            <div className="pt-2 border-t border-[#F3EBDD]/10 space-y-1 text-xs text-[#F3EBDD]/68">
              <div className="flex justify-between gap-4">
                <span>Monday – Thursday</span>
                <span className="tabular-nums text-[#F3EBDD]/85">{settings.hoursWeekday}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span>Friday – Sunday</span>
                <span className="tabular-nums text-[#F3EBDD]/85">{settings.hoursWeekend}</span>
              </div>
            </div>
            <div className="pt-2 flex items-center gap-4">
              <a
                href={settings.instagramUrl || RESTAURANT_INFO.social.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-xs text-[#C4A46A] hover:underline underline-offset-4"
              >
                <Instagram className="w-4 h-4" />
                {RESTAURANT_INFO.social.instagramHandle}
              </a>
            </div>
          </div>
        </div>

        {/* Legal Bottom Bar */}
        <div className="mt-14 pt-6 border-t border-[#F3EBDD]/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#F3EBDD]/55">
          <p>
            © {new Date().getFullYear()} {settings.brandName} · Souk Al Bahar, Downtown Dubai.
          </p>
          <div className="flex items-center gap-6">
            <Link to="/privacy-policy" className="hover:text-[#C4A46A] transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-[#C4A46A] transition-colors">
              Terms & Conditions
            </Link>
            <Link to="/admin" className="hover:text-[#C4A46A] transition-colors">
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
