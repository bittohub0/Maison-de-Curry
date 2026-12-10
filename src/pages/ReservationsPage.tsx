import React, { useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  User,
  Users,
} from 'lucide-react';
import { Button } from '../components/common/Button';
import { PageHero } from '../components/common/PageHero';
import { SectionHeading } from '../components/common/SectionHeading';
import { SeoHead } from '../components/common/SeoHead';
import {
  buildConciergeWhatsappUrl,
  DINING_SLOT_OPTIONS,
  GUEST_COUNT_OPTIONS,
  SEATING_OPTIONS,
} from '../components/common/ReservationModal';
import { useReservationModal } from '../components/layout/Layout';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { RESTAURANT_INFO } from '../data/restaurantInfo';
import { submitTableReservation } from '../services/dataService';
import { ReservationSubmissionResult } from '../types/restaurant';

export default function ReservationsPage() {
  const { settings } = useSiteSettings();
  const { draft, setDraft } = useReservationModal();
  const todayIso = useMemo(() => new Date().toISOString().slice(0, 10), []);

  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [partySize, setPartySize] = useState(draft.guests);
  const [preferredDate, setPreferredDate] = useState(draft.preferredDate || todayIso);
  const [seatingArea, setSeatingArea] = useState(draft.seating);
  const [timeSlot, setTimeSlot] = useState(draft.timeSlot);
  const [specialNotes, setSpecialNotes] = useState(draft.dishNote);
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<ReservationSubmissionResult | null>(null);

  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (guestName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(guestEmail.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (guestPhone.trim().length < 6) {
      setError('Please enter a valid phone or WhatsApp number.');
      return;
    }

    setDraft((prev) => ({
      ...prev,
      guests: partySize,
      preferredDate,
      seating: seatingArea,
      timeSlot,
      dishNote: specialNotes,
    }));

    setSubmitting(true);
    try {
      const receipt = await submitTableReservation(
        {
          guestName: guestName.trim(),
          guestEmail: guestEmail.trim(),
          guestPhone: guestPhone.trim(),
          partySize,
          seating: seatingArea,
          timeSlot,
          preferredDate: preferredDate || todayIso,
          specialNotes: specialNotes.trim(),
          website: honeypot,
        },
        settings.whatsappNumber || settings.phone
      );
      setConfirmation(receipt);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to submit reservation right now. Please contact +971 52 406 6183 directly.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const phoneHref = `tel:${settings.phone.replace(/[^+\d]/g, '')}`;
  const whatsappDirect = buildConciergeWhatsappUrl(
    settings.brandName,
    settings.whatsappNumber || settings.phone,
    {
      guests: partySize,
      seating: seatingArea,
      timeSlot,
      preferredDate,
      dishNote: specialNotes,
    }
  );

  return (
    <div className="bg-[#17130F] text-[#F3EBDD]">
      <SeoHead
        title="Reservations"
        description="Reserve a table directly at Maison de Curry, Souk Al Bahar, Downtown Dubai with instant booking reference and WhatsApp concierge support."
      />

      <PageHero
        eyebrow="Table Bookings"
        title="Reserve Your Table"
        subtitle="Book your Fountain Terrace, Indoor Dining Room, or Lounge table directly with Maison de Curry."
        imageSrc="/src/assets/images/hero_dubai_terrace_1796727081205.jpg"
        imageAlt="Candlelit terrace dining table overlooking Dubai Fountain"
      />

      <section className="py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Native In-App Table Reservation Form */}
          <div className="lg:col-span-7 bg-[#1D1712] border border-[#C4A46A]/25 p-8 sm:p-10">
            <SectionHeading
              eyebrow="Direct Table Booking"
              title="Instant Reservation Request"
              description={RESTAURANT_INFO.reservations.widgetStatusNote}
            />

            {error && (
              <div
                role="alert"
                className="mt-6 p-4 bg-[#3B1D1D] border border-[#E5989B]/45 text-sm text-[#F3EBDD]"
              >
                {error}
              </div>
            )}

            {confirmation ? (
              <div
                role="status"
                className="mt-8 p-7 bg-[#241D17] border border-[#C4A46A]/45 space-y-6"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-[#C4A46A] shrink-0 mt-1" />
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.2em] text-[#C4A46A]">
                      Reservation Saved
                    </p>
                    <h3 className="mt-1 font-display text-3xl text-[#F3EBDD]">
                      Reference: <span className="tabular-nums">{confirmation.bookingReference}</span>
                    </h3>
                  </div>
                </div>

                <p className="text-sm text-[#F3EBDD]/85 leading-relaxed">
                  {confirmation.summary} Our hospitality concierge confirms final seating placement directly via phone or WhatsApp.
                </p>

                <div className="flex flex-wrap gap-3">
                  <Button href={confirmation.whatsappConciergeUrl} variant="primary">
                    <MessageCircle className="w-3.5 h-3.5" />
                    Send Reference to WhatsApp Concierge
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setConfirmation(null)}
                  >
                    Make Another Reservation
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleConfirmBooking} className="mt-8 space-y-5">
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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="res-guests"
                      className="block text-[11px] uppercase tracking-[0.16em] text-[#C4A46A] mb-2"
                    >
                      <Users className="w-3.5 h-3.5 inline mr-1.5" />
                      Party Size
                    </label>
                    <select
                      id="res-guests"
                      value={partySize}
                      onChange={(e) => setPartySize(e.target.value)}
                      className="w-full bg-[#17130F] border border-[#C4A46A]/30 px-3.5 py-2.5 text-sm text-[#F3EBDD] focus:border-[#C4A46A] focus:outline-none tabular-nums"
                    >
                      {GUEST_COUNT_OPTIONS.map((n) => (
                        <option key={n} value={n}>
                          {n} {n === '1' ? 'Guest' : 'Guests'}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="res-date"
                      className="block text-[11px] uppercase tracking-[0.16em] text-[#C4A46A] mb-2"
                    >
                      <Calendar className="w-3.5 h-3.5 inline mr-1.5" />
                      Preferred Date *
                    </label>
                    <input
                      id="res-date"
                      type="date"
                      min={todayIso}
                      required
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="w-full bg-[#17130F] border border-[#C4A46A]/30 px-3.5 py-2.5 text-sm text-[#F3EBDD] focus:border-[#C4A46A] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="res-seating"
                      className="block text-[11px] uppercase tracking-[0.16em] text-[#C4A46A] mb-2"
                    >
                      Seating Preference
                    </label>
                    <select
                      id="res-seating"
                      value={seatingArea}
                      onChange={(e) => setSeatingArea(e.target.value)}
                      className="w-full bg-[#17130F] border border-[#C4A46A]/30 px-3.5 py-2.5 text-sm text-[#F3EBDD] focus:border-[#C4A46A] focus:outline-none"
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
                      htmlFor="res-slot"
                      className="block text-[11px] uppercase tracking-[0.16em] text-[#C4A46A] mb-2"
                    >
                      <Clock className="w-3.5 h-3.5 inline mr-1.5" />
                      Dining Window
                    </label>
                    <select
                      id="res-slot"
                      value={timeSlot}
                      onChange={(e) => setTimeSlot(e.target.value)}
                      className="w-full bg-[#17130F] border border-[#C4A46A]/30 px-3.5 py-2.5 text-sm text-[#F3EBDD] focus:border-[#C4A46A] focus:outline-none"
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
                      htmlFor="res-name"
                      className="block text-[11px] uppercase tracking-[0.16em] text-[#C4A46A] mb-2"
                    >
                      <User className="w-3.5 h-3.5 inline mr-1.5" />
                      Full Name *
                    </label>
                    <input
                      id="res-name"
                      type="text"
                      required
                      minLength={2}
                      maxLength={120}
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full bg-[#17130F] border border-[#C4A46A]/30 px-3.5 py-2.5 text-sm text-[#F3EBDD] placeholder:text-[#F3EBDD]/40 focus:border-[#C4A46A] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="res-phone"
                      className="block text-[11px] uppercase tracking-[0.16em] text-[#C4A46A] mb-2"
                    >
                      <Phone className="w-3.5 h-3.5 inline mr-1.5" />
                      Phone / WhatsApp *
                    </label>
                    <input
                      id="res-phone"
                      type="tel"
                      required
                      minLength={6}
                      maxLength={40}
                      value={guestPhone}
                      onChange={(e) => setGuestPhone(e.target.value)}
                      placeholder="+971 5X XXX XXXX"
                      className="w-full bg-[#17130F] border border-[#C4A46A]/30 px-3.5 py-2.5 text-sm text-[#F3EBDD] placeholder:text-[#F3EBDD]/40 focus:border-[#C4A46A] focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="res-email"
                      className="block text-[11px] uppercase tracking-[0.16em] text-[#C4A46A] mb-2"
                    >
                      <Mail className="w-3.5 h-3.5 inline mr-1.5" />
                      Email Address *
                    </label>
                    <input
                      id="res-email"
                      type="email"
                      required
                      maxLength={200}
                      value={guestEmail}
                      onChange={(e) => setGuestEmail(e.target.value)}
                      placeholder="guest@example.com"
                      className="w-full bg-[#17130F] border border-[#C4A46A]/30 px-3.5 py-2.5 text-sm text-[#F3EBDD] placeholder:text-[#F3EBDD]/40 focus:border-[#C4A46A] focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="res-notes"
                      className="block text-[11px] uppercase tracking-[0.16em] text-[#C4A46A] mb-2"
                    >
                      Special Requests / Dish Interest (Optional)
                    </label>
                    <input
                      id="res-notes"
                      type="text"
                      maxLength={1000}
                      value={specialNotes}
                      onChange={(e) => setSpecialNotes(e.target.value)}
                      placeholder="e.g., Fountain-side table for anniversary, Lobster Risotto"
                      className="w-full bg-[#17130F] border border-[#C4A46A]/30 px-3.5 py-2.5 text-sm text-[#F3EBDD] placeholder:text-[#F3EBDD]/40 focus:border-[#C4A46A] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-4 pt-2">
                  <Button type="submit" variant="primary" disabled={submitting}>
                    {submitting ? 'Confirming Reservation...' : 'Confirm Table Reservation'}
                  </Button>
                  <Button href={whatsappDirect} variant="outline">
                    <MessageCircle className="w-3.5 h-3.5" />
                    Book via WhatsApp Concierge
                  </Button>
                </div>
              </form>
            )}
          </div>

          {/* Direct Hours & Group Info */}
          <div className="lg:col-span-5 space-y-8">
            <div className="bg-[#30251D]/35 border border-[#C4A46A]/20 p-8">
              <h3 className="font-display text-2xl text-[#F3EBDD]">
                Opening Hours &amp; Location
              </h3>
              <div className="mt-5 space-y-4 text-sm text-[#F3EBDD]/80">
                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#C4A46A] shrink-0 mt-1" />
                  <div className="w-full space-y-1.5">
                    <div className="flex justify-between gap-4">
                      <span>Monday – Thursday</span>
                      <span className="tabular-nums text-[#F3EBDD]">{settings.hoursWeekday}</span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span>Friday – Sunday</span>
                      <span className="tabular-nums text-[#F3EBDD]">{settings.hoursWeekend}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3 pt-2 border-t border-[#F3EBDD]/10">
                  <MapPin className="w-4 h-4 text-[#C4A46A] shrink-0 mt-1" />
                  <span>{settings.address}</span>
                </div>
                <div className="flex items-center gap-3 pt-2 border-t border-[#F3EBDD]/10">
                  <Phone className="w-4 h-4 text-[#C4A46A] shrink-0" />
                  <a
                    href={phoneHref}
                    className="text-[#C4A46A] hover:underline tabular-nums"
                  >
                    {settings.phone}
                  </a>
                </div>
              </div>
            </div>

            <div className="bg-[#1D1712] border border-[#C4A46A]/20 p-8">
              <h3 className="font-display text-2xl text-[#F3EBDD]">
                Large Parties &amp; Private Events
              </h3>
              <p className="mt-3 text-sm text-[#F3EBDD]/75 leading-relaxed">
                For group celebrations, birthday dinners, or full terrace inquiries, submit a tailored brief through our Private Dining page or message our events desk directly.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button to="/private-dining" variant="outline" size="sm">
                  Private Dining Enquiry
                </Button>
                <Button href={whatsappDirect} variant="ghost" size="sm">
                  <MessageCircle className="w-3.5 h-3.5" />
                  WhatsApp Desk
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
