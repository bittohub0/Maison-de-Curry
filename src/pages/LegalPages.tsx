import React from 'react';
import { Button } from '../components/common/Button';
import { PageHero } from '../components/common/PageHero';
import { SeoHead } from '../components/common/SeoHead';
import { useSiteSettings } from '../context/SiteSettingsContext';

export function PrivacyPolicyPage() {
  const { settings } = useSiteSettings();
  const emailHref = `mailto:${settings.email}`;

  return (
    <div className="bg-[#17130F] text-[#F3EBDD]">
      <SeoHead
        title="Privacy Policy"
        description="Privacy Policy for Maison de Curry, Souk Al Bahar, Downtown Dubai."
      />
      <PageHero
        eyebrow="Legal"
        title="Privacy Policy"
        subtitle="Transparency regarding guest enquiries, booking handoffs, and data handling."
        imageSrc="/src/assets/images/interior_dining_room_1796727083066.jpg"
        imageAlt="Maison de Curry interior"
      />
      <section className="py-16 lg:py-24 max-w-4xl mx-auto px-6 lg:px-10 space-y-6 text-sm text-[#F3EBDD]/80 leading-relaxed">
        <p>{settings.privacyPolicyNotice}</p>
        <p>
          Guest enquiry forms submitted on our Contact and Private Dining pages are validated on our server and stored in encrypted Cloud Firestore access-controlled exclusively for authorized {settings.brandName} hospitality administrators.
        </p>
        <p>
          Table reservations initiated via OpenTable or official external portals are governed by the respective booking provider’s privacy terms.
        </p>
        <p>
          For privacy enquiries or data deletion requests, contact{' '}
          <a href={emailHref} className="text-[#C4A46A] underline">
            {settings.email}
          </a>{' '}
          or call {settings.phone}.
        </p>
      </section>
    </div>
  );
}

export function TermsPage() {
  const { settings } = useSiteSettings();

  return (
    <div className="bg-[#17130F] text-[#F3EBDD]">
      <SeoHead
        title="Terms and Conditions"
        description="Terms and Conditions for Maison de Curry, Souk Al Bahar, Downtown Dubai."
      />
      <PageHero
        eyebrow="Legal"
        title="Terms &amp; Conditions"
        subtitle="General terms governing website usage, menu availability, and reservations."
        imageSrc="/src/assets/images/hero_dubai_terrace_1796727081205.jpg"
        imageAlt="Maison de Curry terrace"
      />
      <section className="py-16 lg:py-24 max-w-4xl mx-auto px-6 lg:px-10 space-y-6 text-sm text-[#F3EBDD]/80 leading-relaxed">
        <p>{settings.termsNotice}</p>
        <p>
          Private dining capacities, minimum spend requirements, and special event packages (including New Year&apos;s Eve celebrations) are confirmed solely via written agreement with the {settings.brandName} events desk at {settings.address}.
        </p>
        <p>
          Online table bookings depend on live availability through our official reservation portal or direct confirmation from our hospitality concierge.
        </p>
      </section>
    </div>
  );
}

export function NotFoundPage() {
  return (
    <div className="min-h-[75vh] bg-[#17130F] text-[#F3EBDD] flex items-center justify-center px-6 pt-28 pb-20">
      <SeoHead
        title="Page Not Found"
        description="The requested page on Maison de Curry could not be found."
      />
      <div className="max-w-lg text-center">
        <span className="text-xs uppercase tracking-[0.24em] text-[#C4A46A] tabular-nums">
          404 · Page Unavailable
        </span>
        <h1 className="mt-4 font-display text-5xl text-[#F3EBDD]">
          Return to Souk Al Bahar
        </h1>
        <p className="mt-4 text-sm text-[#F3EBDD]/75 leading-relaxed">
          The page you requested could not be located. Continue exploring Maison de Curry’s menu, Downtown Dubai terrace experience, or table reservations.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Button to="/" variant="primary">
            Back to Home
          </Button>
          <Button to="/menu" variant="outline">
            Explore Menu
          </Button>
        </div>
      </div>
    </div>
  );
}
