import React, { lazy, Suspense } from 'react';
import { LoadingFallback } from '../components/3d/LoadingFallback';
import { Button } from '../components/common/Button';
import { PageHero } from '../components/common/PageHero';
import { SectionHeading } from '../components/common/SectionHeading';
import { SeoHead } from '../components/common/SeoHead';
import { useReservationModal } from '../components/layout/Layout';
import { useGsapReveal } from '../hooks/useGsapScroll';

const ExperienceExplorer3D = lazy(() =>
  import('../components/3d/ExperienceExplorer3D').then((m) => ({
    default: m.ExperienceExplorer3D,
  }))
);

export default function ExperiencePage() {
  const { openReservationModal } = useReservationModal();
  const revealRef = useGsapReveal<HTMLDivElement>();

  return (
    <div ref={revealRef} className="bg-[#17130F] text-[#F3EBDD]">
      <SeoHead
        title="The Experience"
        description="Explore Maison de Curry's indoor dining room, waterfront terrace, Dubai Fountain promenade, and Burj Khalifa views in Downtown Dubai."
      />

      <PageHero
        eyebrow="Atmosphere & Spaces"
        title="Front-Row Downtown Dubai"
        subtitle="From intimate espresso-clad interior salons to an open-air terrace facing the Burj Khalifa and Dubai Fountain."
        imageSrc="/src/assets/images/hero_dubai_terrace_1796727081205.jpg"
        imageAlt="Maison de Curry terrace overlooking Burj Khalifa"
      />

      {/* Interactive 3D Spatial Exploration */}
      <section className="py-20 lg:py-28 border-b border-[#C4A46A]/15">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <div className="gsap-reveal mb-10">
            <SectionHeading
              eyebrow="3D Spatial Preview"
              title="Explore the Evening Setting"
              description="Switch between the Waterfront Terrace and Arched Interior Colonnade, or click spatial hotspots to transition camera perspectives."
            />
          </div>

          <Suspense fallback={<LoadingFallback subtitle="Loading interactive 3D explorer..." />}>
            <ExperienceExplorer3D />
          </Suspense>
        </div>
      </section>

      {/* Interior & Terrace Editorial Split */}
      <section className="py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 space-y-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center gsap-reveal">
            <div className="lg:col-span-6">
              <div className="gsap-3d-depth aspect-[16/10] overflow-hidden border border-[#C4A46A]/20">
                <img
                  src="/src/assets/images/interior_dining_room_1796727083066.jpg"
                  alt="Maison de Curry interior dining salon"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <div className="lg:col-span-6">
              <SectionHeading
                eyebrow="01. The Dining Room"
                title="Warm Timber, Brass & Stone"
                description="Inside, arched masonry frames supple leather banquettes and soft golden pendant illumination—designed for unhurried dinners and celebratory evenings."
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center gsap-reveal">
            <div className="lg:col-span-6 lg:order-2">
              <div className="gsap-3d-depth aspect-[16/10] overflow-hidden border border-[#C4A46A]/20">
                <img
                  src="/src/assets/images/hero_dubai_terrace_1796727081205.jpg"
                  alt="Outdoor terrace facing Dubai Fountain and Burj Khalifa"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <div className="lg:col-span-6 lg:order-1">
              <SectionHeading
                eyebrow="02. The Waterfront Terrace"
                title="Burj Khalifa & Dubai Fountain Views"
                description="Step out onto Level 2 of Souk Al Bahar for unobstructed views of the Dubai skyline and evening fountain performances—open daily from midday through late night."
              />
              <div className="mt-8 flex flex-wrap gap-4">
                <Button onClick={openReservationModal} variant="primary">
                  Request Terrace Seating
                </Button>
                <Button to="/gallery" variant="outline">
                  View Gallery
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
