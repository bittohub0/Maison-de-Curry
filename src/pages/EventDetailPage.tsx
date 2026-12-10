import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Check, MessageCircle } from 'lucide-react';
import { Button } from '../components/common/Button';
import { PageHero } from '../components/common/PageHero';
import { SeoHead } from '../components/common/SeoHead';
import { useReservationModal } from '../components/layout/Layout';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { RESTAURANT_EVENTS } from '../data/eventsData';
import { fetchEvents } from '../services/dataService';
import { RestaurantEvent } from '../types/restaurant';

export default function EventDetailPage({ forcedSlug }: { forcedSlug?: string }) {
  const { slug } = useParams<{ slug: string }>();
  const activeSlug = forcedSlug || slug;
  const { openReservationModal } = useReservationModal();
  const { settings } = useSiteSettings();
  const [events, setEvents] = useState<RestaurantEvent[]>(RESTAURANT_EVENTS);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetchEvents()
      .then((res) => {
        if (res.all.length > 0) setEvents(res.all);
      })
      .finally(() => setLoaded(true));
  }, []);

  const event = useMemo(
    () => events.find((ev) => ev.slug === activeSlug) || null,
    [events, activeSlug]
  );

  const eventJsonLd = useMemo(() => {
    if (!event) return null;
    return {
      '@context': 'https://schema.org',
      '@type': 'Event',
      name: event.title,
      description: event.description,
      eventStatus:
        event.status === 'past'
          ? 'https://schema.org/EventCompleted'
          : 'https://schema.org/EventScheduled',
      eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
      ...(event.startDateIso ? { startDate: event.startDateIso } : {}),
      ...(event.endDateIso ? { endDate: event.endDateIso } : {}),
      location: {
        '@type': 'Place',
        name: settings.brandName,
        address: {
          '@type': 'PostalAddress',
          streetAddress: settings.address,
          addressLocality: 'Downtown Dubai',
          addressCountry: 'AE',
        },
      },
      organizer: {
        '@type': 'Restaurant',
        name: settings.brandName,
        url: 'https://maisondecurry.com/',
      },
    };
  }, [event, settings.address, settings.brandName]);

  if (!loaded && !event) {
    return (
      <div className="pt-40 pb-28 text-center text-sm text-[#F3EBDD]/65">
        Loading event details...
      </div>
    );
  }

  if (!event) {
    return (
      <div className="pt-40 pb-28 max-w-3xl mx-auto px-6 text-center">
        <SeoHead
          title="Event Not Found"
          description="The requested Maison de Curry event could not be found."
        />
        <h1 className="font-display text-4xl text-[#F3EBDD]">Event Not Found</h1>
        <p className="mt-4 text-sm text-[#F3EBDD]/75">
          The event you are looking for may have concluded or moved.
        </p>
        <div className="mt-8">
          <Button to="/events" variant="outline">
            Return to Events
          </Button>
        </div>
      </div>
    );
  }

  const isNye = event.slug === 'new-years-eve';
  const whatsappDigits = (settings.whatsappNumber || settings.phone).replace(/\D/g, '');
  const whatsappHref = `https://wa.me/${whatsappDigits}`;

  return (
    <div className="bg-[#17130F] text-[#F3EBDD]">
      <SeoHead
        title={event.title}
        description={event.description}
        jsonLd={eventJsonLd}
      />

      <PageHero
        eyebrow={event.subtitle}
        title={event.title}
        subtitle={event.description}
        imageSrc={event.imageUrl || event.image || '/src/assets/images/hero_dubai_terrace_1796727081205.jpg'}
        imageAlt={event.title}
      />

      <section className="py-20 lg:py-24">
        <div className="max-w-5xl mx-auto px-6 lg:px-10">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center justify-between gap-4 text-xs text-[#F3EBDD]/65"
          >
            <Link
              to="/events"
              className="inline-flex items-center gap-2 uppercase tracking-[0.16em] text-[#C4A46A] hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              All Events
            </Link>
            <div className="flex items-center gap-2">
              <Link to="/" className="hover:text-[#C4A46A]">
                Home
              </Link>
              <span>/</span>
              <Link to="/events" className="hover:text-[#C4A46A]">
                Events
              </Link>
              <span>/</span>
              <span className="text-[#F3EBDD]">{event.title}</span>
            </div>
          </nav>

          <div className="mt-8 bg-[#1D1712] border border-[#C4A46A]/25 p-8 sm:p-12 space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#F3EBDD]/10">
              <div className="flex items-center gap-2.5 text-sm text-[#C4A46A]">
                <Calendar className="w-4 h-4" />
                <span>{event.scheduleLabel}</span>
              </div>
              <span className="text-xs text-[#F3EBDD]/70">{event.pricingNote}</span>
            </div>

            <div>
              <h2 className="font-display text-3xl text-[#F3EBDD]">
                {isNye ? 'Celebration Overview & Seating Tiers' : 'Event Highlights'}
              </h2>
              <ul className="mt-5 space-y-3">
                {event.highlights.map((hl, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-sm text-[#F3EBDD]/82">
                    <Check className="w-4 h-4 text-[#C4A46A] shrink-0 mt-0.5" />
                    <span>{hl}</span>
                  </li>
                ))}
              </ul>
            </div>

            {isNye && (
              <div className="p-6 bg-[#30251D]/55 border border-[#C4A46A]/30 text-sm text-[#F3EBDD]/80 leading-relaxed">
                <strong className="text-[#C4A46A] font-medium block mb-1">
                  New Year&apos;s Eve Verification Notice
                </strong>
                Official gala menu inclusions, minimum spend per zone (Terrace vs. Indoor Salon), and deposit terms are published seasonally via our CMS and must be confirmed directly with the Maison de Curry concierge prior to booking.
              </div>
            )}

            <div className="pt-4 flex flex-wrap gap-4">
              <Button
                onClick={() =>
                  openReservationModal({ dishNote: `Event: ${event.title}` })
                }
                variant="primary"
              >
                Reserve Table for Event
              </Button>
              <Button href={whatsappHref} variant="outline">
                <MessageCircle className="w-4 h-4" />
                Confirm Details on WhatsApp
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
