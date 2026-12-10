import React from 'react';
import { Button } from '../components/common/Button';
import { PageHero } from '../components/common/PageHero';
import { SectionHeading } from '../components/common/SectionHeading';
import { SeoHead } from '../components/common/SeoHead';
import { useReservationModal } from '../components/layout/Layout';
import { RESTAURANT_INFO } from '../data/restaurantInfo';
import { useGsapReveal } from '../hooks/useGsapScroll';

export default function OurStoryPage() {
  const { openReservationModal } = useReservationModal();
  const revealRef = useGsapReveal<HTMLDivElement>();

  return (
    <div ref={revealRef} className="bg-[#17130F] text-[#F3EBDD]">
      <SeoHead
        title="Our Story"
        description="Discover the culinary philosophy of Maison de Curry at Souk Al Bahar, Downtown Dubai—blending global curry inspirations across four continents."
      />

      <PageHero
        eyebrow="Our Story"
        title="Global Spice Craft Meets Downtown Dubai"
        subtitle="A contemporary restaurant tracing the evolution of curry and international flavors across Asia, Europe, Africa, and South America."
        imageSrc="/src/assets/images/interior_dining_room_1796727083066.jpg"
        imageAlt="Maison de Curry main dining room interior"
      />

      {/* Brand Introduction & Philosophy */}
      <section className="py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center gsap-reveal">
          <div className="lg:col-span-6">
            <SectionHeading
              eyebrow="Brand Identity"
              title="Good Times. Great Tastes."
              description="Maison de Curry was conceived as a welcoming, elevated dining destination in Souk Al Bahar—uniting warm hospitality with an inventive kitchen that refuses to be confined to a single border."
            />
            <p className="mt-5 text-sm sm:text-base text-[#F3EBDD]/78 leading-relaxed">
              Rather than presenting a single regional canon, the menu treats spice as a global culinary bridge: folding aromatic jungle curries into Italian-style risotto, pairing Kashmiri Rogan Josh warmth with slow-braised bologneise, and balancing crisp heirloom salads with bright citrus dressings.
            </p>
            <div className="mt-6 p-5 bg-[#30251D]/40 border border-[#C4A46A]/20 text-xs text-[#F3EBDD]/70 leading-relaxed">
              <strong className="text-[#C4A46A] font-medium">Verification Notice:</strong>{' '}
              {RESTAURANT_INFO.verificationNotices.history}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="gsap-3d-depth aspect-[16/10] overflow-hidden border border-[#C4A46A]/20">
              <img
                src="/src/assets/images/hero_dubai_terrace_1796727081205.jpg"
                alt="Maison de Curry terrace overlooking Burj Khalifa"
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Four Continents of Inspiration */}
      <section className="py-20 lg:py-28 bg-[#1D1712] border-t border-[#C4A46A]/15">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <div className="gsap-reveal">
            <SectionHeading
              eyebrow="Cuisine Inspiration"
              title="Four Continents at One Table"
              description="Every plate draws from genuine spice traditions and seasonal produce across four culinary regions."
            />
          </div>

          <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 gsap-reveal">
            {RESTAURANT_INFO.culinaryRoots.map((root, index) => (
              <div
                key={root.region}
                className="gsap-3d-depth bg-[#17130F] border border-[#C4A46A]/20 p-7 flex flex-col justify-between gap-4"
              >
                <div>
                  <span className="text-xs text-[#C4A46A] tabular-nums">
                    0{index + 1}.
                  </span>
                  <h3 className="mt-2 font-display text-3xl text-[#F3EBDD]">
                    {root.region}
                  </h3>
                </div>
                <p className="text-sm text-[#F3EBDD]/75 leading-relaxed">{root.focus}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Dining Atmosphere & CTA */}
      <section className="py-20 lg:py-28 border-t border-[#C4A46A]/15">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center gsap-reveal">
          <div className="lg:col-span-6">
            <div className="gsap-3d-depth aspect-[4/3] overflow-hidden border border-[#C4A46A]/20">
              <img
                src="/src/assets/images/dish_rogan_josh_1796727082175.jpg"
                alt="Signature slow-braised curry dish at Maison de Curry"
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-6">
            <SectionHeading
              eyebrow="Hospitality"
              title="Designed for Memorable Evenings"
              description="From leisurely afternoon lunches on the waterfront promenade to late-night gatherings under the Downtown Dubai skyline, every detail is paced for unhurried conversation."
            />
            <div className="mt-9 flex flex-wrap gap-4">
              <Button to="/menu" variant="outline">
                Explore the Menu
              </Button>
              <Button onClick={openReservationModal} variant="primary">
                Reserve a Table
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
