import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Mail,
  MessageCircle,
  Phone,
  User,
  Users,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { RESTAURANT_INFO } from '../../data/restaurantInfo';
import { submitTableReservation } from '../../services/dataService';
import { ReservationSubmissionResult } from '../../types/restaurant';
import { ReservationDraft } from '../layout/Layout';
import { Button } from './Button';

interface ReservationModalProps {
  isOpen: boolean;
  onClose: () => void;
  draft: ReservationDraft;
  onChangeDraft: React.Dispatch<React.SetStateAction<ReservationDraft>>;
}

export const SEATING_OPTIONS = [
  'Fountain Terrace (Burj View)',
  'Indoor Dining Room',
  'Lounge / Bar',
] as const;

export const DINING_SLOT_OPTIONS = [
  'Afternoon Lunch · 1:00 PM',
  'Sunset · 6:00 PM',
  'Prime Fountain · 8:30 PM',
  'Late Lounge · 10:30 PM',
] as const;

export const GUEST_COUNT_OPTIONS = [
  '1',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8+ (Group)',
] as const;

export function buildConciergeWhatsappUrl(
  brandName: string,
  whatsappRaw: string,
  draft: ReservationDraft
): string {
  const whatsappDigits = whatsappRaw.replace(/\D/g, '');
  const parts = [
    `Hello ${brandName}, I would like to reserve a table for ${draft.guests} ${
      draft.guests === '1' ? 'guest' : 'guests'
    }`,
    `Seating preference: ${draft.seating}`,
    `Preferred window: ${draft.timeSlot}`,
  ];
  if (draft.preferredDate) {
    parts.push(`Date: ${draft.preferredDate}`);
  }
  if (draft.dishNote.trim()) {
    parts.push(`Culinary / occasion note: ${draft.dishNote.trim()}`);
  }
  return `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(parts.join(' | '))}`;
}

export const ReservationModal: React.FC<ReservationModalProps> = ({
  isOpen,
  onClose,
  draft,
  onChangeDraft,
}) => {
  const { settings } = useSiteSettings();
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<ReservationSubmissionResult | null>(null);

  const todayIso = useMemo(() => new Date().toISOString().slice(0, 10), []);

  useEffect(() => {
    if (!isOpen) return;
    if (!draft.preferredDate) {
      onChangeDraft((prev) => ({ ...prev, preferredDate: prev.preferredDate || todayIso }));
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose, draft.preferredDate, onChangeDraft, todayIso]);

  const phoneHref = `tel:${settings.phone.replace(/[^+\d]/g, '')}`;

  const whatsappHref = useMemo(
    () =>
      buildConciergeWhatsappUrl(
        settings.brandName,
        settings.whatsappNumber || settings.phone,
        draft
      ),
    [settings.brandName, settings.whatsappNumber, settings.phone, draft]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const activeDate = draft.preferredDate || todayIso;
    if (guestName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(guestEmail.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (guestPhone.trim().length < 6) {
      setError('Please enter a contact phone or WhatsApp number.');
      return;
    }

    setSubmitting(true);
    try {
      const receipt = await submitTableReservation(
        {
          guestName: guestName.trim(),
          guestEmail: guestEmail.trim(),
          guestPhone: guestPhone.trim(),
          partySize: draft.guests,
          seating: draft.seating,
          timeSlot: draft.timeSlot,
          preferredDate: activeDate,
          specialNotes: draft.dishNote.trim(),
          website: honeypot,
        },
        settings.whatsappNumber || settings.phone
      );
      setConfirmation(receipt);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to record reservation right now. Please try again or reach our concierge on WhatsApp.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reservation-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#0D0A08]/88"
          />

          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.22 }}
            className="relative z-10 w-full max-w-xl bg-[#17130F] border border-[#C4A46A]/40 p-6 sm:p-8 max-h-[92vh] overflow-y-auto"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close reservation dialog"
              className="absolute top-5 right-5 p-2 text-[#F3EBDD]/70 hover:text-[#C4A46A] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {confirmation ? (
              <div className="py-2 space-y-6">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-[#C4A46A] shrink-0 mt-1" />
                  <div>
                    <span className="text-[11px] uppercase tracking-[0.22em] text-[#C4A46A]">
                      Reservation Recorded
                    </span>
                    <h2
                      id="reservation-modal-title"
                      className="mt-1 font-display text-3xl text-[#F3EBDD]"
                    >
                      Booking Reference Issued
                    </h2>
                  </div>
                </div>

                <div className="bg-[#241D17] border border-[#C4A46A]/35 p-5 space-y-3 text-xs">
                  <div className="flex items-baseline justify-between gap-4 border-b border-[#F3EBDD]/10 pb-3">
                    <span className="uppercase tracking-[0.16em] text-[#C4A46A]">
                      Reference ID
                    </span>
                    <span className="font-mono text-base font-semibold text-[#F3EBDD] tabular-nums">
                      {confirmation.bookingReference}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-[#F3EBDD]/65">Guest</span>
                    <span className="text-[#F3EBDD]">{guestName}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-[#F3EBDD]/65">Party &amp; Date</span>
                    <span className="text-[#F3EBDD] tabular-nums">
                      {draft.guests} {draft.guests === '1' ? 'Guest' : 'Guests'} ·{' '}
                      {draft.preferredDate || todayIso}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-[#F3EBDD]/65">Setting &amp; Window</span>
                    <span className="text-[#F3EBDD] text-right">
                      {draft.seating} · {draft.timeSlot}
                    </span>
                  </div>
                  {draft.dishNote.trim() && (
                    <div className="flex justify-between gap-4 pt-2 border-t border-[#F3EBDD]/10">
                      <span className="text-[#F3EBDD]/65">Note</span>
                      <span className="text-[#F3EBDD]/90 text-right">
                        {draft.dishNote}
                      </span>
                    </div>
                  )}
                </div>

                <p className="text-xs text-[#F3EBDD]/78 leading-relaxed">
                  {confirmation.summary} Final table placement is confirmed directly by our Souk Al Bahar concierge team.
                </p>

                <div className="flex flex-col sm:flex-row gap-3">
                  <Button
                    href={confirmation.whatsappConciergeUrl}
                    variant="primary"
                    className="flex-1 justify-center"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    Send Reference on WhatsApp
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setConfirmation(null)}
                    className="justify-center"
                  >
                    Make Another Booking
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <span className="text-[11px] uppercase tracking-[0.22em] text-[#C4A46A]">
                  VIP Table Concierge
                </span>
                <h2
                  id="reservation-modal-title"
                  className="mt-2 font-display text-3xl text-[#F3EBDD]"
                >
                  Reserve at {settings.brandName}
                </h2>
                <p className="mt-2 text-xs sm:text-sm text-[#F3EBDD]/78 leading-relaxed">
                  {RESTAURANT_INFO.reservations.widgetStatusNote}
                </p>

                {error && (
                  <div
                    role="alert"
                    className="mt-4 p-3 bg-[#3B1D1D] border border-[#E5989B]/45 text-xs text-[#F3EBDD]"
                  >
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                  {/* Honeypot field */}
                  <input
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                    className="hidden"
                    aria-hidden="true"
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 border-t border-[#F3EBDD]/10 pt-4">
                    <div>
                      <label
                        htmlFor="modal-guests"
                        className="block text-[10px] uppercase tracking-[0.16em] text-[#C4A46A] mb-1"
                      >
                        <Users className="w-3 h-3 inline mr-1.5" />
                        Party Size
                      </label>
                      <select
                        id="modal-guests"
                        value={draft.guests}
                        onChange={(e) =>
                          onChangeDraft((prev) => ({ ...prev, guests: e.target.value }))
                        }
                        className="w-full bg-[#241D17] border border-[#C4A46A]/30 px-3 py-2 text-xs text-[#F3EBDD] focus:border-[#C4A46A] focus:outline-none tabular-nums"
                      >
                        {GUEST_COUNT_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt} {opt === '1' ? 'Guest' : 'Guests'}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="modal-date"
                        className="block text-[10px] uppercase tracking-[0.16em] text-[#C4A46A] mb-1"
                      >
                        <Calendar className="w-3 h-3 inline mr-1.5" />
                        Preferred Date
                      </label>
                      <input
                        id="modal-date"
                        type="date"
                        min={todayIso}
                        required
                        value={draft.preferredDate || todayIso}
                        onChange={(e) =>
                          onChangeDraft((prev) => ({ ...prev, preferredDate: e.target.value }))
                        }
                        className="w-full bg-[#241D17] border border-[#C4A46A]/30 px-3 py-2 text-xs text-[#F3EBDD] focus:border-[#C4A46A] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="modal-seating"
                        className="block text-[10px] uppercase tracking-[0.16em] text-[#C4A46A] mb-1"
                      >
                        Seating Setting
                      </label>
                      <select
                        id="modal-seating"
                        value={draft.seating}
                        onChange={(e) =>
                          onChangeDraft((prev) => ({ ...prev, seating: e.target.value }))
                        }
                        className="w-full bg-[#241D17] border border-[#C4A46A]/30 px-3 py-2 text-xs text-[#F3EBDD] focus:border-[#C4A46A] focus:outline-none"
                      >
                        {SEATING_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="modal-slot"
                        className="block text-[10px] uppercase tracking-[0.16em] text-[#C4A46A] mb-1"
                      >
                        <Clock className="w-3 h-3 inline mr-1.5" />
                        Dining Window
                      </label>
                      <select
                        id="modal-slot"
                        value={draft.timeSlot}
                        onChange={(e) =>
                          onChangeDraft((prev) => ({ ...prev, timeSlot: e.target.value }))
                        }
                        className="w-full bg-[#241D17] border border-[#C4A46A]/30 px-3 py-2 text-xs text-[#F3EBDD] focus:border-[#C4A46A] focus:outline-none"
                      >
                        {DINING_SLOT_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="modal-guest-name"
                        className="block text-[10px] uppercase tracking-[0.16em] text-[#C4A46A] mb-1"
                      >
                        <User className="w-3 h-3 inline mr-1.5" />
                        Full Name *
                      </label>
                      <input
                        id="modal-guest-name"
                        type="text"
                        required
                        minLength={2}
                        maxLength={120}
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        placeholder="Your full name"
                        className="w-full bg-[#241D17] border border-[#C4A46A]/30 px-3 py-2 text-xs text-[#F3EBDD] placeholder:text-[#F3EBDD]/40 focus:border-[#C4A46A] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="modal-guest-phone"
                        className="block text-[10px] uppercase tracking-[0.16em] text-[#C4A46A] mb-1"
                      >
                        <Phone className="w-3 h-3 inline mr-1.5" />
                        Phone / WhatsApp *
                      </label>
                      <input
                        id="modal-guest-phone"
                        type="tel"
                        required
                        minLength={6}
                        maxLength={40}
                        value={guestPhone}
                        onChange={(e) => setGuestPhone(e.target.value)}
                        placeholder="+971 5X XXX XXXX"
                        className="w-full bg-[#241D17] border border-[#C4A46A]/30 px-3 py-2 text-xs text-[#F3EBDD] placeholder:text-[#F3EBDD]/40 focus:border-[#C4A46A] focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label
                        htmlFor="modal-guest-email"
                        className="block text-[10px] uppercase tracking-[0.16em] text-[#C4A46A] mb-1"
                      >
                        <Mail className="w-3 h-3 inline mr-1.5" />
                        Email Address *
                      </label>
                      <input
                        id="modal-guest-email"
                        type="email"
                        required
                        maxLength={200}
                        value={guestEmail}
                        onChange={(e) => setGuestEmail(e.target.value)}
                        placeholder="guest@example.com"
                        className="w-full bg-[#241D17] border border-[#C4A46A]/30 px-3 py-2 text-xs text-[#F3EBDD] placeholder:text-[#F3EBDD]/40 focus:border-[#C4A46A] focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label
                        htmlFor="modal-note"
                        className="block text-[10px] uppercase tracking-[0.16em] text-[#C4A46A] mb-1"
                      >
                        Special Dish or Occasion Note (Optional)
                      </label>
                      <input
                        id="modal-note"
                        type="text"
                        maxLength={1000}
                        value={draft.dishNote}
                        onChange={(e) =>
                          onChangeDraft((prev) => ({ ...prev, dishNote: e.target.value }))
                        }
                        placeholder="e.g., Lobster Risotto, Anniversary table facing Dubai Fountain"
                        className="w-full bg-[#241D17] border border-[#C4A46A]/30 px-3 py-2 text-xs text-[#F3EBDD] placeholder:text-[#F3EBDD]/40 focus:border-[#C4A46A] focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Venue Hours */}
                  <div className="space-y-1.5 border-t border-[#F3EBDD]/10 pt-3 text-xs text-[#F3EBDD]/70">
                    <div className="flex justify-between gap-4">
                      <span className="text-[#C4A46A]">Monday – Thursday</span>
                      <span className="tabular-nums">{settings.hoursWeekday}</span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-[#C4A46A]">Friday – Sunday</span>
                      <span className="tabular-nums">{settings.hoursWeekend}</span>
                    </div>
                  </div>

                  <div className="pt-2 flex flex-col gap-3">
                    <Button
                      type="submit"
                      variant="primary"
                      disabled={submitting}
                      className="w-full justify-center"
                    >
                      {submitting ? 'Confirming Reservation...' : 'Confirm Table Reservation'}
                    </Button>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <Button
                        href={whatsappHref}
                        variant="outline"
                        className="w-full justify-center"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        WhatsApp Concierge
                      </Button>
                      <Button
                        href={phoneHref}
                        external={false}
                        variant="outline"
                        className="w-full justify-center"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        {settings.phone}
                      </Button>
                    </div>

                    <div className="pt-1 text-center">
                      <Link
                        to="/reservations"
                        onClick={onClose}
                        className="text-xs text-[#C4A46A] hover:underline underline-offset-4"
                      >
                        Open Full Reservations &amp; Group Page
                      </Link>
                    </div>
                  </div>
                </form>
              </>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
