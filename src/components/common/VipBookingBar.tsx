import React, { useMemo } from 'react';
import { Clock, Compass, MessageCircle, Users } from 'lucide-react';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { useReservationModal } from '../layout/Layout';
import { Button } from './Button';
import {
  buildConciergeWhatsappUrl,
  DINING_SLOT_OPTIONS,
  GUEST_COUNT_OPTIONS,
  SEATING_OPTIONS,
} from './ReservationModal';

export const VipBookingBar: React.FC = () => {
  const { draft, setDraft, openReservationModal } = useReservationModal();
  const { settings } = useSiteSettings();

  const whatsappHref = useMemo(
    () =>
      buildConciergeWhatsappUrl(
        settings.brandName,
        settings.whatsappNumber || settings.phone,
        draft
      ),
    [settings.brandName, settings.whatsappNumber, settings.phone, draft]
  );

  return (
    <div
      aria-label="VIP Table Concierge Bar"
      className="mt-8 w-full max-w-4xl bg-[#17130F]/90 border border-[#C4A46A]/35 p-4 sm:p-5"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
        {/* Party Size */}
        <div className="lg:col-span-2">
          <label
            htmlFor="hero-vip-guests"
            className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-[#C4A46A] mb-1.5"
          >
            <Users className="w-3 h-3" />
            Guests
          </label>
          <select
            id="hero-vip-guests"
            value={draft.guests}
            onChange={(e) =>
              setDraft((prev) => ({ ...prev, guests: e.target.value }))
            }
            className="w-full bg-[#241D17] border border-[#C4A46A]/25 px-3 py-2 text-xs text-[#F3EBDD] focus:border-[#C4A46A] focus:outline-none tabular-nums"
          >
            {GUEST_COUNT_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt} {opt === '1' ? 'Guest' : 'Guests'}
              </option>
            ))}
          </select>
        </div>

        {/* Seating Setting */}
        <div className="lg:col-span-3">
          <label
            htmlFor="hero-vip-seating"
            className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-[#C4A46A] mb-1.5"
          >
            <Compass className="w-3 h-3" />
            Setting
          </label>
          <select
            id="hero-vip-seating"
            value={draft.seating}
            onChange={(e) =>
              setDraft((prev) => ({ ...prev, seating: e.target.value }))
            }
            className="w-full bg-[#241D17] border border-[#C4A46A]/25 px-3 py-2 text-xs text-[#F3EBDD] focus:border-[#C4A46A] focus:outline-none"
          >
            {SEATING_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        {/* Dining Window */}
        <div className="lg:col-span-3">
          <label
            htmlFor="hero-vip-slot"
            className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-[#C4A46A] mb-1.5"
          >
            <Clock className="w-3 h-3" />
            Window
          </label>
          <select
            id="hero-vip-slot"
            value={draft.timeSlot}
            onChange={(e) =>
              setDraft((prev) => ({ ...prev, timeSlot: e.target.value }))
            }
            className="w-full bg-[#241D17] border border-[#C4A46A]/25 px-3 py-2 text-xs text-[#F3EBDD] focus:border-[#C4A46A] focus:outline-none"
          >
            {DINING_SLOT_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        {/* CTAs */}
        <div className="sm:col-span-2 lg:col-span-4 flex flex-col sm:flex-row gap-2.5">
          <Button
            onClick={() => openReservationModal()}
            variant="primary"
            size="sm"
            className="flex-1 justify-center whitespace-nowrap"
          >
            Reserve Preferred Table
          </Button>
          <Button
            href={whatsappHref}
            variant="outline"
            size="sm"
            className="justify-center whitespace-nowrap shrink-0"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            WhatsApp VIP
          </Button>
        </div>
      </div>
    </div>
  );
};
