import React, { useEffect, useState } from 'react';
import { ArrowRight, Calendar } from 'lucide-react';
import { Button } from '../components/common/Button';
import { PageHero } from '../components/common/PageHero';
import { SectionHeading } from '../components/common/SectionHeading';
import { SeoHead } from '../components/common/SeoHead';
import { useReservationModal } from '../components/layout/Layout';
import { useGsapReveal } from '../hooks/useGsapScroll';
import { fetchEvents } from '../services/dataService';
import { RestaurantEvent } from '../types/restaurant';

export default function EventsPage() {
  const { openReservationModal } = useReservationModal();
  const revealRef = useGsapReveal<HTMLDivElement>();
  const [eventsState, setEventsState] = useState<{
    recurring: RestaurantEvent[];
    upcoming: RestaurantEvent[];
    past: RestaurantEvent[];
    templates: RestaurantEvent[];
  }>({ recurring: [], upcoming: [], past: [], templates: [] });

  useEffect(() => {
    fetchEvents().then((res) =>
      setEventsState({
        recurring: res.recurring,
        upcoming: res.upcoming,
        past: res.past,
        templates: res.templates,
      })
    );
  }, []);

  return (
    <div ref={revealRef} className="bg-[#17130F] text-[#F3EBDD]">
      <SeoHead
        title="Events"
        description="Explore daily Happy Hour, Wednesday & Sunday Ladies Night, and seasonal celebration templates at Maison de Curry, Downtown Dubai."
      />

      <PageHero
        eyebrow="Gatherings & Evenings"
        title="Events &amp; Weekly Rituals"
        subtitle="Verified recurring evenings at Souk Al Bahar, along with seasonal celebration previews."
        imageSrc="/src/assets/images/hero_dubai_terrace_1796727081205.jpg"
        imageAlt="Maison de Curry evening atmosphere overlooking Dubai Fountain"
      />

      {/* Recurring Weekly Programming */}
      <section className="py-20 lg:py-24 border-b border-[#C4A46A]/15">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <SectionHeading
            eyebrow="Weekly Calendar"
            title="Recurring Evenings"
            description="Published weekly programming verified on Maison de Curry's official channels."
          />

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-8">
            {eventsState.recurring.map((ev) => (
              <article
                key={ev.id}
                className="gsap-3d-depth bg-[#1D1712] border border-[#C4A46A]/20 overflow-hidden flex flex-col"
              >
                {ev.image && (
                  <div className="aspect-[16/9] bg-[#30251D] overflow-hidden">
                    <img
                      src={ev.image}
                      alt={ev.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="p-8 flex-1 flex flex-col justify-between gap-6">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#C4A46A]">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{ev.scheduleLabel}</span>
                    </div>
                    <h3 className="mt-3 font-display text-3xl text-[#F3EBDD]">
                      {ev.title}
                    </h3>
                    <p className="mt-3 text-sm text-[#F3EBDD]/78 leading-relaxed">
                      {ev.description}
                    </p>
                  </div>
                  <div className="pt-4 border-t border-[#F3EBDD]/10 flex items-center justify-between gap-4">
                    <span className="text-xs text-[#F3EBDD]/60">{ev.pricingNote}</span>
                    <Button to={`/events/${ev.slug}`} variant="outline" size="sm">
                      View Details
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Upcoming Special Events (with Proper Empty State) */}
      <section className="py-20 lg:py-24 border-b border-[#C4A46A]/15 bg-[#1D1712]">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <SectionHeading
            eyebrow="Special Dates"
            title="Upcoming Dated Events"
            description="Only active, non-expired dated events are displayed as upcoming."
          />

          {eventsState.upcoming.length === 0 ? (
            <div className="mt-10 p-10 bg-[#17130F] border border-[#C4A46A]/25 text-center max-w-2xl">
              <p className="font-display text-2xl text-[#F3EBDD]">
                No Special Dated Events Currently Published
              </p>
              <p className="mt-3 text-sm text-[#F3EBDD]/75 leading-relaxed">
                New seasonal evenings and special holiday releases will be published here once confirmed. For upcoming celebrations, explore our New Year&apos;s Eve template or contact our concierge.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-4">
                <Button to="/events/new-years-eve" variant="outline">
                  New Year&apos;s Eve Preview
                </Button>
                <Button onClick={openReservationModal} variant="primary">
                  Reserve a Table
                </Button>
              </div>
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8">
              {eventsState.upcoming.map((ev) => (
                <article
                  key={ev.id}
                  className="bg-[#17130F] border border-[#C4A46A]/20 p-8"
                >
                  <p className="text-xs text-[#C4A46A]">{ev.scheduleLabel}</p>
                  <h3 className="mt-2 font-display text-3xl text-[#F3EBDD]">{ev.title}</h3>
                  <p className="mt-3 text-sm text-[#F3EBDD]/78">{ev.description}</p>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Seasonal Template & Past Archive */}
      <section className="py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7">
            <SectionHeading
              eyebrow="Flagship Seasonal Template"
              title="New Year's Eve Celebration"
              description="Prepared template for Downtown Dubai's flagship evening facing the Burj Khalifa. Official pricing and seating release require verification each season."
            />
            <div className="mt-8">
              {eventsState.templates.map((tpl) => (
                <div
                  key={tpl.id}
                  className="bg-[#30251D]/45 border border-[#C4A46A]/25 p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6"
                >
                  <div>
                    <p className="text-xs text-[#C4A46A]">{tpl.scheduleLabel}</p>
                    <h3 className="mt-2 font-display text-2xl text-[#F3EBDD]">
                      {tpl.title}
                    </h3>
                    <p className="mt-2 text-sm text-[#F3EBDD]/75">{tpl.pricingNote}</p>
                  </div>
                  <Button to="/events/new-years-eve" variant="primary" size="sm">
                    Open NYE Template
                  </Button>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <SectionHeading
              eyebrow="Archive"
              title="Past Events"
              description="Completed seasonal gatherings archived after their end date."
            />
            <div className="mt-8 p-7 bg-[#1D1712] border border-[#F3EBDD]/10 text-sm text-[#F3EBDD]/68">
              {eventsState.past.length === 0 ? (
                <p>No archived past events are currently listed.</p>
              ) : (
                <ul className="space-y-4">
                  {eventsState.past.map((ev) => (
                    <li
                      key={ev.id}
                      className="pb-4 last:pb-0 border-b last:border-b-0 border-[#F3EBDD]/10"
                    >
                      <p className="text-xs text-[#C4A46A]">{ev.scheduleLabel}</p>
                      <p className="mt-1 font-display text-xl text-[#F3EBDD]">{ev.title}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
