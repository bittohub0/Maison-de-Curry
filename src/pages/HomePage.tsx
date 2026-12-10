import React, { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { ArrowRight, Calendar, ChevronDown, Clock, MapPin, Phone, Sparkles } from 'lucide-react';
import { DishShowcaseCard } from '../components/3d/DishShowcaseCard';
import { LoadingFallback } from '../components/3d/LoadingFallback';
import { ScrollChapterDock } from '../components/3d/ScrollChapterDock';
import { usePrefersReducedMotion } from '../components/3d/webglUtils';
import { Button } from '../components/common/Button';
import { SectionHeading } from '../components/common/SectionHeading';
import { SeoHead } from '../components/common/SeoHead';
import { VipBookingBar } from '../components/common/VipBookingBar';
import { DishDetailModal } from '../components/menu/DishDetailModal';
import { SpiceOriginExplorer } from '../components/menu/SpiceOriginExplorer';
import { useReservationModal } from '../components/layout/Layout';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { MENU_ITEMS } from '../data/menuData';
import { RESTAURANT_INFO } from '../data/restaurantInfo';
import { useGsapReveal, useScrollJourney } from '../hooks/useGsapScroll';
import {
  fetchEvents,
  fetchMenuCatalog,
  fetchPrivateDiningSpaces,
  fetchReviewsOverview,
} from '../services/dataService';
import {
  MenuItem,
  PrivateDiningSpace,
  RestaurantEvent,
  ReviewSourceSummary,
} from '../types/restaurant';

// Dynamic 3D imports so initial route rendering and non-WebGL fallbacks remain decoupled
const SceneCanvas = lazy(() =>
  import('../components/3d/SceneCanvas').then((m) => ({ default: m.SceneCanvas }))
);
const HeroScene = lazy(() =>
  import('../components/3d/HeroScene').then((m) => ({ default: m.HeroScene }))
);
const Lighting = lazy(() =>
  import('../components/3d/Lighting').then((m) => ({ default: m.Lighting }))
);
const CameraController = lazy(() =>
  import('../components/3d/CameraController').then((m) => ({ default: m.CameraController }))
);

export default function HomePage() {
  const { openReservationModal } = useReservationModal();
  const { settings } = useSiteSettings();
  const reducedMotion = usePrefersReducedMotion();
  const revealRef = useGsapReveal<HTMLDivElement>();
  const [activeChapter, setActiveChapter] = useState(0);
  const [atmosphere, setAtmosphere] = useState<'sunset' | 'night'>('night');
  const [inspectedDish, setInspectedDish] = useState<MenuItem | null>(null);

  const handleChapterChange = useCallback((idx: number) => {
    setActiveChapter(idx);
  }, []);

  const { journeyRef, scrollProgressRef } = useScrollJourney<HTMLDivElement>(
    handleChapterChange
  );

  const [menuItems, setMenuItems] = useState<MenuItem[]>(MENU_ITEMS);
  const [featuredDishes, setFeaturedDishes] = useState<MenuItem[]>(
    MENU_ITEMS.filter((item) => item.featured)
  );
  const [eventsData, setEventsData] = useState<{
    recurring: RestaurantEvent[];
    upcoming: RestaurantEvent[];
  }>({ recurring: [], upcoming: [] });
  const [spaces, setSpaces] = useState<PrivateDiningSpace[]>([]);
  const [reviewSummaries, setReviewSummaries] = useState<ReviewSourceSummary[]>([]);

  useEffect(() => {
    fetchMenuCatalog().then((res) => {
      if (res.items.length > 0) setMenuItems(res.items);
      const featured = res.items.filter((item) => item.featured);
      if (featured.length > 0) setFeaturedDishes(featured.slice(0, 6));
    });
    fetchEvents().then((res) =>
      setEventsData({ recurring: res.recurring, upcoming: res.upcoming })
    );
    fetchPrivateDiningSpaces().then(setSpaces);
    fetchReviewsOverview().then((res) => setReviewSummaries(res.summaries));
  }, []);

  const highlightedEvents = [...eventsData.upcoming, ...eventsData.recurring];
  const phoneHref = `tel:${settings.phone.replace(/[^+\d]/g, '')}`;

  return (
    <div
      ref={(node) => {
        revealRef.current = node;
        journeyRef.current = node;
      }}
      className="relative bg-[#17130F] text-[#F3EBDD]"
    >
      <SeoHead
        title="Luxury Dining & Burj Khalifa Views"
        description="Maison de Curry at Souk Al Bahar, Downtown Dubai. Global curry-inspired international cuisine with front-row Burj Khalifa and Dubai Fountain views."
      />

      {/* PERSISTENT FULL-VIEWPORT 3D SCROLL STAGE (ZERO-OCCLUSION FLYTHROUGH BACKDROP) */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <Suspense
          fallback={
            <LoadingFallback
              title="Maison de Curry"
              subtitle="Souk Al Bahar · Downtown Dubai"
            />
          }
        >
          <SceneCanvas
            className="w-full h-full"
            fallbackImage="/src/assets/images/hero_dubai_terrace_1796727081205.jpg"
            fallbackAlt="Maison de Curry terrace overlooking Burj Khalifa and Dubai Fountain"
          >
            {({ isSoftwareGl, reducedMotion: rm }) => (
              <>
                <Lighting
                  mode="terrace"
                  atmosphere={atmosphere}
                  isSoftwareGl={isSoftwareGl}
                  scrollProgressRef={scrollProgressRef}
                  reducedMotion={rm}
                />
                <CameraController
                  scrollProgressRef={scrollProgressRef}
                  enablePointerParallax={true}
                  reducedMotion={rm}
                />
                <HeroScene
                  mode="terrace"
                  atmosphere={atmosphere}
                  isSoftwareGl={isSoftwareGl}
                  reducedMotion={rm}
                  scrollProgressRef={scrollProgressRef}
                />
              </>
            )}
          </SceneCanvas>
        </Suspense>

        {/* Smooth solid-alpha gradient scrim (no backdrop-filter over WebGL) */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#17130F]/55 via-[#17130F]/45 to-[#17130F]/75"
        />
      </div>

      {/* ACT 0: CINEMATIC FULL-SCREEN 3D HERO */}
      <section
        id="act-hero"
        className="relative z-10 min-h-screen w-full flex items-center py-20 lg:py-24"
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-10 w-full pb-12">
          <div className="max-w-4xl">
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#C4A46A]">
              Souk Al Bahar · Downtown Dubai
            </p>
            <h1 className="mt-3.5 font-display text-5xl sm:text-6xl lg:text-7xl text-[#F3EBDD] font-normal tracking-[0.02em] leading-[1.03]">
              GOOD TIMES. GREAT TASTES.
            </h1>
            <p className="mt-4 text-base sm:text-lg text-[#F3EBDD]/88 max-w-xl leading-relaxed">
              {RESTAURANT_INFO.heroSubtitle}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <Button to="/experience" variant="outline" size="lg">
                Explore Experience
              </Button>
              <Button onClick={() => openReservationModal()} variant="primary" size="lg">
                Reserve a Table
              </Button>
            </div>

            <VipBookingBar />

            <button
              type="button"
              onClick={() =>
                document.getElementById('act-story')?.scrollIntoView({
                  behavior: reducedMotion ? 'auto' : 'smooth',
                })
              }
              className="mt-7 inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-[#C4A46A] hover:text-[#F3EBDD] transition-colors"
            >
              <span>Scroll the 3D Journey</span>
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* ACT 1: COLONNADE GLIDE — INTRODUCTION & CULINARY PHILOSOPHY */}
      <section
        id="act-story"
        className="relative z-10 py-24 lg:py-32 border-t border-[#C4A46A]/20 bg-[#17130F]/72"
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
          <div className="lg:col-span-6 gsap-reveal flex flex-col justify-center">
            <SectionHeading
              eyebrow="Act II · Culinary Philosophy"
              title="A Global Table in the Heart of Downtown Dubai"
              description="Maison de Curry pairs welcoming hospitality with an international kitchen tracing culinary and spice traditions across Asia, Europe, Africa, and South America."
            />
            <p className="mt-5 text-sm sm:text-base text-[#F3EBDD]/82 leading-relaxed">
              Set on Level 2 of Souk Al Bahar directly opposite the Dubai Fountain and Burj Khalifa, the dining room and waterfront terrace transition effortlessly from sunlit afternoon lunches to candlelit late-night dining.
            </p>
            <div className="mt-8 grid grid-cols-2 gap-6 border-t border-[#F3EBDD]/12 pt-6">
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#C4A46A]">
                  Cuisine Traditions
                </p>
                <p className="mt-1.5 text-sm text-[#F3EBDD]/88">
                  Asia · Europe · Africa · South America
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#C4A46A]">
                  Setting
                </p>
                <p className="mt-1.5 text-sm text-[#F3EBDD]/88">
                  Indoor Dining Room &amp; Fountain Terrace
                </p>
              </div>
            </div>
            <div className="mt-9">
              <Button to="/our-story" variant="outline">
                Our Story
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>

          <div className="lg:col-span-6 gsap-reveal">
            <div className="gsap-3d-depth relative h-full min-h-[380px] overflow-hidden border border-[#C4A46A]/25 bg-[#17130F]">
              <img
                src="/src/assets/images/interior_dining_room_1796727083066.jpg"
                alt="Maison de Curry interior dining room with espresso woodwork and warm pendant lighting"
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ACT 2: SIGNATURE KITCHEN SHOWCASE (CLOCHE UNVEILING IN 3D STAGE) */}
      <section
        id="act-kitchen"
        className="relative z-10 py-24 lg:py-32 bg-gradient-to-b from-[#17130F]/55 via-[#17130F]/68 to-[#17130F]/78 border-t border-[#C4A46A]/20"
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 gsap-reveal">
            <SectionHeading
              eyebrow="Act III · Signature Kitchen"
              title="Featured Culinary Creations"
              description="Selected plates from our international menu. Full seasonal selections and live pricing are verified directly at the venue."
            />
            <Button to="/menu" variant="outline">
              Explore Full Menu
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </div>

          {/* Floating spatial spotlight window keeping 3D rotating dish centerpiece visible */}
          <div className="mt-10 p-5 sm:p-6 border border-[#C4A46A]/25 bg-[#17130F]/72 max-w-lg">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#C4A46A]">
              Live 3D Table Centerpiece
            </p>
            <p className="mt-1.5 text-sm text-[#F3EBDD]/82 leading-relaxed">
              Notice the sculptural smoked-glass cloche rising over the saffron risotto and spiced lobster plinth as you scroll through this chapter.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8 gsap-reveal">
            {featuredDishes.map((dish) => (
              <div key={dish.id} className="gsap-3d-depth">
                <DishShowcaseCard dish={dish} onInspect={setInspectedDish} />
              </div>
            ))}
          </div>

          <div className="mt-16 gsap-reveal">
            <SpiceOriginExplorer
              dishes={menuItems}
              onSelectDish={setInspectedDish}
            />
          </div>
        </div>
      </section>

      {/* ACT 3: WATERFRONT BALUSTRADE & SKYLINE HORIZON */}
      <section
        id="act-skyline"
        className="relative z-10 py-24 lg:py-32 bg-[#17130F]/64 border-t border-[#C4A46A]/20"
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center gsap-reveal">
            <div className="lg:col-span-7">
              <div className="gsap-3d-depth relative aspect-[16/10] overflow-hidden border border-[#C4A46A]/25 bg-[#17130F]">
                <img
                  src="/src/assets/images/hero_dubai_terrace_1796727081205.jpg"
                  alt="Maison de Curry outdoor terrace facing Burj Khalifa and Dubai Fountain"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#17130F]/70 via-transparent to-transparent" />
              </div>
            </div>

            <div className="lg:col-span-5 bg-[#17130F]/75 border border-[#C4A46A]/20 p-7 sm:p-9">
              <SectionHeading
                eyebrow="Act IV · Atmosphere & Views"
                title="Front-Row Burj Khalifa & Fountain Terrace"
                description="Whether seated beneath the arched timber colonnades indoors or out along the waterfront balustrade, every evening unfolds to the rhythm of Downtown Dubai."
              />
              <div className="mt-8 space-y-4 text-sm text-[#F3EBDD]/82">
                <p>
                  <strong className="text-[#C4A46A] font-medium">The Terrace:</strong>{' '}
                  Unobstructed views of the Burj Khalifa and Dubai Fountain choreographies.
                </p>
                <p>
                  <strong className="text-[#C4A46A] font-medium">The Dining Room:</strong>{' '}
                  Espresso paneling, warm brass lanterns, and intimate booth seating.
                </p>
              </div>
              <div className="mt-9">
                <Button to="/experience" variant="primary">
                  Discover the Experience
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ACT 4: PRIVATE DINING SALON & WEEKLY EVENTS */}
      <section
        id="act-private"
        className="relative z-10 py-24 lg:py-32 bg-[#17130F]/78 border-t border-[#C4A46A]/20 space-y-24 lg:space-y-32"
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch gsap-reveal">
          <div className="lg:col-span-5 flex flex-col justify-center">
            <SectionHeading
              eyebrow="Act V · Bespoke Gatherings"
              title="Private Dining & Celebrations"
              description="Host milestone birthdays, executive hospitality, and curated evening receptions with tailored menus and skyline views."
            />
            <div className="mt-6 space-y-3 text-sm text-[#F3EBDD]/80">
              {spaces.map((sp) => (
                <div
                  key={sp.id}
                  className="py-3 border-b border-[#F3EBDD]/12 flex items-baseline justify-between gap-4"
                >
                  <span className="font-display text-lg text-[#F3EBDD]">{sp.name}</span>
                  <span className="text-xs text-[#C4A46A]">{sp.setting}</span>
                </div>
              ))}
            </div>
            <p className="mt-4 text-xs text-[#F3EBDD]/60">
              Exact seating capacities and group buyout packages require verification with our events team.
            </p>
            <div className="mt-8">
              <Button to="/private-dining" variant="outline">
                Enquire for Private Dining
              </Button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="gsap-3d-depth relative h-full min-h-[360px] overflow-hidden border border-[#C4A46A]/25 bg-[#17130F]">
              <img
                src="/src/assets/images/private_dining_salon_1796727084118.jpg"
                alt="Maison de Curry private dining table set with brass candelabras overlooking Downtown Dubai"
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* WEEKLY RITUALS & EVENTS */}
        <div className="max-w-7xl mx-auto px-6 lg:px-10 pt-8 border-t border-[#C4A46A]/15">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 gsap-reveal">
            <SectionHeading
              eyebrow="Evenings & Programming"
              title="Signature Weekly Rituals & Events"
              description="Verified recurring evenings at Maison de Curry, alongside seasonal celebration templates."
            />
            <Button to="/events" variant="outline">
              All Events
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </div>

          {highlightedEvents.length === 0 ? (
            <div className="mt-12 p-10 border border-[#C4A46A]/25 bg-[#17130F]/80 text-center">
              <p className="font-display text-2xl text-[#F3EBDD]">
                No upcoming dated events published at this moment.
              </p>
              <p className="mt-2 text-sm text-[#F3EBDD]/70">
                Contact our concierge via WhatsApp for seasonal calendar releases.
              </p>
            </div>
          ) : (
            <div className="mt-14 grid grid-cols-1 md:grid-cols-2 gap-8 gsap-reveal">
              {highlightedEvents.map((ev) => (
                <article
                  key={ev.id}
                  className="gsap-3d-depth bg-[#241D17]/90 border border-[#C4A46A]/25 p-7 flex flex-col justify-between gap-6"
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#C4A46A]">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{ev.scheduleLabel}</span>
                    </div>
                    <h3 className="mt-3 font-display text-3xl text-[#F3EBDD]">
                      {ev.title}
                    </h3>
                    <p className="mt-3 text-sm text-[#F3EBDD]/80 leading-relaxed">
                      {ev.description}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-4 border-t border-[#F3EBDD]/10">
                    <span className="text-xs text-[#F3EBDD]/62">{ev.pricingNote}</span>
                    <Button to={`/events/${ev.slug}`} variant="ghost" size="sm">
                      Details
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ACT 5: ARCHITECTURAL FINALE — REVIEWS & VISIT SOUK AL BAHAR */}
      <section
        id="act-visit"
        className="relative z-10 py-24 lg:py-32 bg-[#17130F]/82 border-t border-[#C4A46A]/20 space-y-24 lg:space-y-32 pb-28"
      >
        {/* GUEST CONSENSUS */}
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 gsap-reveal">
            <SectionHeading
              eyebrow="Act VI · Guest Perspective"
              title="Verified Dining Consensus"
              description="Published platform ratings and recurring guest themes—presented transparently without fabricated quotes."
            />
            <Button to="/reviews" variant="outline">
              Reviews Overview
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </div>

          <div className="mt-14 grid grid-cols-1 md:grid-cols-2 gap-8 gsap-reveal">
            {reviewSummaries.map((item) => (
              <div
                key={item.id}
                className="gsap-3d-depth bg-[#17130F]/92 border border-[#C4A46A]/25 p-8 flex flex-col justify-between gap-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-xs uppercase tracking-[0.18em] text-[#C4A46A]">
                      {item.platform}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#F3EBDD] tabular-nums">
                      <Sparkles className="w-3.5 h-3.5 text-[#C4A46A]" />
                      {item.ratingLabel}
                    </span>
                  </div>
                  <p className="mt-4 text-base text-[#F3EBDD]/85 leading-relaxed">
                    {item.reviewFocus}
                  </p>
                </div>
                <p className="text-xs text-[#F3EBDD]/55 border-t border-[#F3EBDD]/10 pt-4">
                  {item.attributionNote}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* LOCATION & MAP */}
        <div className="max-w-7xl mx-auto px-6 lg:px-10 pt-8 border-t border-[#C4A46A]/15 grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch gsap-reveal">
          <div className="lg:col-span-5 flex flex-col justify-center">
            <SectionHeading
              eyebrow="Visit Us"
              title="Souk Al Bahar, Downtown Dubai"
            />
            <div className="mt-8 space-y-5 text-sm text-[#F3EBDD]/85">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#C4A46A] shrink-0 mt-1" />
                <div>
                  <p className="font-medium text-[#F3EBDD]">Address</p>
                  <p className="mt-1 text-[#F3EBDD]/78">
                    {settings.address}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#C4A46A] shrink-0 mt-1" />
                <div className="w-full max-w-xs">
                  <p className="font-medium text-[#F3EBDD]">Opening Hours</p>
                  <div className="mt-1 space-y-1 text-[#F3EBDD]/78">
                    <div className="flex justify-between gap-4">
                      <span>Monday – Thursday</span>
                      <span className="tabular-nums">{settings.hoursWeekday}</span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span>Friday – Sunday</span>
                      <span className="tabular-nums">{settings.hoursWeekend}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#C4A46A] shrink-0 mt-1" />
                <div>
                  <p className="font-medium text-[#F3EBDD]">Phone &amp; WhatsApp</p>
                  <a
                    href={phoneHref}
                    className="mt-1 inline-block text-[#C4A46A] hover:underline tabular-nums"
                  >
                    {settings.phone}
                  </a>
                </div>
              </div>
            </div>

            <div className="mt-9 flex flex-wrap gap-4">
              <Button href={RESTAURANT_INFO.location.directionsUrl} variant="outline">
                Get Directions
              </Button>
              <Button onClick={() => openReservationModal()} variant="primary">
                Reserve a Table
              </Button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="gsap-3d-depth h-full min-h-[360px] bg-[#241D17] border border-[#C4A46A]/25 overflow-hidden">
              <iframe
                title="Maison de Curry Souk Al Bahar Downtown Dubai Map"
                src="https://maps.google.com/maps?q=Maison%20de%20Curry%20Souk%20Al%20Bahar%20Dubai&t=&z=16&ie=UTF8&iwloc=&output=embed"
                loading="lazy"
                className="w-full h-full min-h-[360px] border-0 opacity-90 contrast-110 grayscale-[30%]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* COLLAPSIBLE BOTTOM SCROLL CHAPTER WAYFINDER & ATMOSPHERE SWITCHER */}
      <ScrollChapterDock
        activeChapter={activeChapter}
        atmosphere={atmosphere}
        onChangeAtmosphere={setAtmosphere}
        reducedMotion={reducedMotion}
      />

      {/* LUXURY DISH INSPECTION MODAL */}
      <DishDetailModal
        dish={inspectedDish}
        onClose={() => setInspectedDish(null)}
      />
    </div>
  );
}
