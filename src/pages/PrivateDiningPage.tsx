import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, MessageCircle } from 'lucide-react';
import { Button } from '../components/common/Button';
import { PageHero } from '../components/common/PageHero';
import { SectionHeading } from '../components/common/SectionHeading';
import { SeoHead } from '../components/common/SeoHead';
import { useGsapReveal } from '../hooks/useGsapScroll';
import { fetchPrivateDiningSpaces, submitPrivateDiningEnquiry } from '../services/dataService';
import { PrivateDiningSpace, ServiceSubmissionResult } from '../types/restaurant';

const privateDiningSchema = z.object({
  name: z.string().min(2, 'Please enter your full name.'),
  email: z.string().email('Please enter a valid email address.'),
  phone: z.string().min(7, 'Please enter a valid phone or WhatsApp number.'),
  eventDate: z.string().min(1, 'Please select a preferred event date.'),
  guestCount: z.coerce
    .number()
    .int()
    .min(6, 'Private dining enquiries start from 6 guests.')
    .max(500, 'Please enter a realistic guest count.'),
  eventType: z.string().min(2, 'Please select an occasion type.'),
  message: z.string().min(10, 'Please share brief notes about your event.'),
  website: z.string().optional(),
});

type PrivateDiningFormValues = z.infer<typeof privateDiningSchema>;

export default function PrivateDiningPage() {
  const revealRef = useGsapReveal<HTMLDivElement>();
  const [spaces, setSpaces] = useState<PrivateDiningSpace[]>([]);
  const [submission, setSubmission] = useState<ServiceSubmissionResult | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<PrivateDiningFormValues>({
    resolver: zodResolver(privateDiningSchema) as never,
    defaultValues: {
      guestCount: 12,
      eventType: 'Birthday Celebration',
      website: '',
    },
  });

  useEffect(() => {
    fetchPrivateDiningSpaces().then(setSpaces);
  }, []);

  const onSubmit = async (values: PrivateDiningFormValues) => {
    setSubmitError(null);
    try {
      const res = await submitPrivateDiningEnquiry(values);
      setSubmission(res);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Unable to submit enquiry right now. Please contact our concierge on WhatsApp.'
      );
    }
  };

  return (
    <div ref={revealRef} className="bg-[#17130F] text-[#F3EBDD]">
      <SeoHead
        title="Private Dining"
        description="Host private celebrations, corporate dinners, and skyline receptions at Maison de Curry, Souk Al Bahar, Downtown Dubai."
      />

      <PageHero
        eyebrow="Private Hospitality"
        title="Private Dining &amp; Bespoke Celebrations"
        subtitle="Curated group dining and waterfront hospitality overlooking the Burj Khalifa and Dubai Fountain."
        imageSrc="/src/assets/images/private_dining_salon_1796727084118.jpg"
        imageAlt="Maison de Curry private dining table overlooking Downtown Dubai"
      />

      {/* Available Spaces */}
      <section className="py-20 lg:py-24 border-b border-[#C4A46A]/15">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <SectionHeading
            eyebrow="Settings"
            title="Available Spaces"
            description="Exact room seating capacities, minimum spend packages, and technical AV specifications require verification directly with our events desk."
          />

          <div className="mt-12 grid grid-cols-1 lg:grid-cols-3 gap-8">
            {spaces.map((sp) => (
              <article
                key={sp.id}
                className="gsap-3d-depth bg-[#1D1712] border border-[#C4A46A]/20 flex flex-col overflow-hidden"
              >
                {sp.image && (
                  <div className="aspect-[16/10] bg-[#30251D] overflow-hidden">
                    <img
                      src={sp.image}
                      alt={sp.name}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="p-7 flex-1 flex flex-col justify-between gap-5">
                  <div>
                    <span className="text-[11px] uppercase tracking-[0.18em] text-[#C4A46A]">
                      {sp.setting} · {sp.capacityLabel}
                    </span>
                    <h3 className="mt-2 font-display text-2xl text-[#F3EBDD]">
                      {sp.name}
                    </h3>
                    <p className="mt-3 text-sm text-[#F3EBDD]/78 leading-relaxed">
                      {sp.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#F3EBDD]/10 space-y-2 text-xs text-[#F3EBDD]/70">
                    <p>
                      <strong className="text-[#C4A46A] font-medium">Occasions:</strong>{' '}
                      {sp.suitableOccasions.join(' · ')}
                    </p>
                    <p>{sp.facilitiesNote}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Enquiry Form */}
      <section className="py-20 lg:py-28">
        <div className="max-w-4xl mx-auto px-6 lg:px-10">
          <SectionHeading
            eyebrow="Events Concierge"
            title="Private Dining Enquiry"
            description="Complete the form below to submit your event brief to the Maison de Curry events concierge."
          />

          {submission ? (
            <div className="mt-10 p-8 bg-[#1D1712] border border-[#C4A46A]/40 space-y-5">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-[#C4A46A] shrink-0 mt-0.5" />
                <div>
                  <p className="font-display text-2xl text-[#F3EBDD]">
                    Enquiry Brief Prepared ({submission.referenceId})
                  </p>
                  <p className="mt-2 text-sm text-[#F3EBDD]/80 leading-relaxed">
                    {submission.summary}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-4 pt-2">
                <Button href={submission.directFallbackUrl} variant="primary">
                  <MessageCircle className="w-4 h-4" />
                  Send Brief via WhatsApp
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setSubmission(null);
                    reset();
                  }}
                >
                  Submit Another Enquiry
                </Button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              className="mt-10 bg-[#1D1712] border border-[#C4A46A]/25 p-8 sm:p-10 space-y-6"
            >
              {/* Hidden honeypot field for automated bot mitigation */}
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="pd-website">Website</label>
                <input
                  id="pd-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  {...register('website')}
                />
              </div>

              {submitError && (
                <div
                  role="alert"
                  className="p-4 bg-[#3B1D1D] border border-[#E5989B]/40 text-sm text-[#F3EBDD]"
                >
                  {submitError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label
                    htmlFor="pd-name"
                    className="block text-[11px] uppercase tracking-[0.16em] text-[#C4A46A] mb-2"
                  >
                    Full Name
                  </label>
                  <input
                    id="pd-name"
                    type="text"
                    {...register('name')}
                    className="w-full bg-[#17130F] border border-[#C4A46A]/30 px-4 py-2.5 text-sm text-[#F3EBDD] focus:border-[#C4A46A] focus:outline-none"
                  />
                  {errors.name && (
                    <p className="mt-1.5 text-xs text-[#E5989B]">{errors.name.message}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="pd-email"
                    className="block text-[11px] uppercase tracking-[0.16em] text-[#C4A46A] mb-2"
                  >
                    Email Address
                  </label>
                  <input
                    id="pd-email"
                    type="email"
                    {...register('email')}
                    className="w-full bg-[#17130F] border border-[#C4A46A]/30 px-4 py-2.5 text-sm text-[#F3EBDD] focus:border-[#C4A46A] focus:outline-none"
                  />
                  {errors.email && (
                    <p className="mt-1.5 text-xs text-[#E5989B]">{errors.email.message}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="pd-phone"
                    className="block text-[11px] uppercase tracking-[0.16em] text-[#C4A46A] mb-2"
                  >
                    Phone / WhatsApp
                  </label>
                  <input
                    id="pd-phone"
                    type="tel"
                    {...register('phone')}
                    placeholder="+971 50 000 0000"
                    className="w-full bg-[#17130F] border border-[#C4A46A]/30 px-4 py-2.5 text-sm text-[#F3EBDD] placeholder:text-[#F3EBDD]/35 focus:border-[#C4A46A] focus:outline-none"
                  />
                  {errors.phone && (
                    <p className="mt-1.5 text-xs text-[#E5989B]">{errors.phone.message}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="pd-date"
                    className="block text-[11px] uppercase tracking-[0.16em] text-[#C4A46A] mb-2"
                  >
                    Preferred Date
                  </label>
                  <input
                    id="pd-date"
                    type="date"
                    {...register('eventDate')}
                    className="w-full bg-[#17130F] border border-[#C4A46A]/30 px-4 py-2.5 text-sm text-[#F3EBDD] focus:border-[#C4A46A] focus:outline-none"
                  />
                  {errors.eventDate && (
                    <p className="mt-1.5 text-xs text-[#E5989B]">
                      {errors.eventDate.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="pd-guests"
                    className="block text-[11px] uppercase tracking-[0.16em] text-[#C4A46A] mb-2"
                  >
                    Estimated Guest Count
                  </label>
                  <input
                    id="pd-guests"
                    type="number"
                    min={6}
                    {...register('guestCount')}
                    className="w-full bg-[#17130F] border border-[#C4A46A]/30 px-4 py-2.5 text-sm text-[#F3EBDD] tabular-nums focus:border-[#C4A46A] focus:outline-none"
                  />
                  {errors.guestCount && (
                    <p className="mt-1.5 text-xs text-[#E5989B]">
                      {errors.guestCount.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="pd-type"
                    className="block text-[11px] uppercase tracking-[0.16em] text-[#C4A46A] mb-2"
                  >
                    Occasion Type
                  </label>
                  <select
                    id="pd-type"
                    {...register('eventType')}
                    className="w-full bg-[#17130F] border border-[#C4A46A]/30 px-4 py-2.5 text-sm text-[#F3EBDD] focus:border-[#C4A46A] focus:outline-none"
                  >
                    <option value="Birthday Celebration">Birthday Celebration</option>
                    <option value="Corporate Dinner">Corporate Dinner</option>
                    <option value="Cocktail Reception">Cocktail Reception</option>
                    <option value="Anniversary / Family Gathering">
                      Anniversary / Family Gathering
                    </option>
                    <option value="Full Venue Buyout">Full Venue Buyout</option>
                  </select>
                  {errors.eventType && (
                    <p className="mt-1.5 text-xs text-[#E5989B]">
                      {errors.eventType.message}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="pd-message"
                  className="block text-[11px] uppercase tracking-[0.16em] text-[#C4A46A] mb-2"
                >
                  Preferences &amp; Message
                </label>
                <textarea
                  id="pd-message"
                  rows={4}
                  {...register('message')}
                  placeholder="Share seating preferences (terrace vs indoor), dietary requirements, or timing notes..."
                  className="w-full bg-[#17130F] border border-[#C4A46A]/30 px-4 py-3 text-sm text-[#F3EBDD] placeholder:text-[#F3EBDD]/35 focus:border-[#C4A46A] focus:outline-none"
                />
                {errors.message && (
                  <p className="mt-1.5 text-xs text-[#E5989B]">{errors.message.message}</p>
                )}
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                <p className="text-xs text-[#F3EBDD]/55">
                  Server-validated enquiry · Direct WhatsApp concierge handoff provided on submission.
                </p>
                <Button type="submit" variant="primary" disabled={isSubmitting}>
                  {isSubmitting ? 'Submitting...' : 'Submit Private Enquiry'}
                </Button>
              </div>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
