import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, Clock, Instagram, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { Button } from '../components/common/Button';
import { PageHero } from '../components/common/PageHero';
import { SectionHeading } from '../components/common/SectionHeading';
import { SeoHead } from '../components/common/SeoHead';
import { useReservationModal } from '../components/layout/Layout';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { RESTAURANT_INFO } from '../data/restaurantInfo';
import { submitContactEnquiry } from '../services/dataService';
import { ServiceSubmissionResult } from '../types/restaurant';

const contactSchema = z.object({
  name: z.string().min(2, 'Please enter your name.'),
  email: z.string().email('Please enter a valid email address.'),
  phone: z.string().optional(),
  subject: z.string().min(2, 'Please provide a subject.'),
  message: z.string().min(10, 'Please enter a message of at least 10 characters.'),
  website: z.string().optional(),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export default function ContactPage() {
  const { openReservationModal } = useReservationModal();
  const { settings } = useSiteSettings();
  const [submission, setSubmission] = useState<ServiceSubmissionResult | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      subject: 'General & Dining Enquiry',
      website: '',
    },
  });

  const onSubmit = async (values: ContactFormValues) => {
    setSubmitError(null);
    try {
      const res = await submitContactEnquiry(values);
      setSubmission(res);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Unable to record message right now. Please reach us directly by phone or WhatsApp.'
      );
    }
  };

  const phoneHref = `tel:${settings.phone.replace(/[^+\d]/g, '')}`;
  const emailHref = `mailto:${settings.email}`;
  const whatsappDigits = (settings.whatsappNumber || settings.phone).replace(/\D/g, '');
  const whatsappUrl = `https://wa.me/${whatsappDigits}`;

  return (
    <div className="bg-[#17130F] text-[#F3EBDD]">
      <SeoHead
        title="Contact & Location"
        description="Contact Maison de Curry at Level 2, Souk Al Bahar, Downtown Dubai. Call +971 52 406 6183, email mdc@passionfandb.com, or message on WhatsApp."
      />

      <PageHero
        eyebrow="Downtown Dubai"
        title="Contact &amp; Directions"
        subtitle="Reach our Souk Al Bahar concierge desk directly by phone, WhatsApp, email, or the enquiry form below."
        imageSrc="/src/assets/images/interior_dining_room_1796727083066.jpg"
        imageAlt="Maison de Curry entrance and dining salon"
      />

      <section className="py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Verified Contact Details */}
          <div className="lg:col-span-5 space-y-8">
            <SectionHeading
              eyebrow="Souk Al Bahar"
              title="Visit Maison de Curry"
            />

            <div className="space-y-6 text-sm text-[#F3EBDD]/82">
              <div className="flex items-start gap-3.5">
                <MapPin className="w-4 h-4 text-[#C4A46A] shrink-0 mt-1" />
                <div>
                  <p className="font-medium text-[#F3EBDD]">Address</p>
                  <p className="mt-1 text-[#F3EBDD]/75 leading-relaxed">
                    {settings.address}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Clock className="w-4 h-4 text-[#C4A46A] shrink-0 mt-1" />
                <div className="w-full max-w-xs">
                  <p className="font-medium text-[#F3EBDD]">Opening Hours</p>
                  <div className="mt-1.5 space-y-1.5 text-[#F3EBDD]/75">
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
              </div>

              <div className="flex items-start gap-3.5">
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

              <div className="flex items-start gap-3.5">
                <Mail className="w-4 h-4 text-[#C4A46A] shrink-0 mt-1" />
                <div>
                  <p className="font-medium text-[#F3EBDD]">Email</p>
                  <a
                    href={emailHref}
                    className="mt-1 inline-block text-[#C4A46A] hover:underline"
                  >
                    {settings.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Instagram className="w-4 h-4 text-[#C4A46A] shrink-0 mt-1" />
                <div>
                  <p className="font-medium text-[#F3EBDD]">Instagram</p>
                  <a
                    href={settings.instagramUrl || RESTAURANT_INFO.social.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-block text-[#C4A46A] hover:underline"
                  >
                    {RESTAURANT_INFO.social.instagramHandle}
                  </a>
                </div>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap gap-3">
              <Button href={whatsappUrl} variant="primary" size="sm">
                <MessageCircle className="w-3.5 h-3.5" />
                WhatsApp Concierge
              </Button>
              <Button href={RESTAURANT_INFO.location.directionsUrl} variant="outline" size="sm">
                Google Maps Directions
              </Button>
              <Button onClick={openReservationModal} variant="outline" size="sm">
                Reserve a Table
              </Button>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7">
            <div className="bg-[#1D1712] border border-[#C4A46A]/25 p-8 sm:p-10">
              <h2 className="font-display text-3xl text-[#F3EBDD]">Send a Message</h2>
              <p className="mt-2 text-sm text-[#F3EBDD]/72">
                Validated enquiries are recorded securely for our Souk Al Bahar hospitality concierge.
              </p>

              {submission ? (
                <div className="mt-8 p-6 bg-[#30251D]/50 border border-[#C4A46A]/40 space-y-4">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#C4A46A] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-display text-2xl text-[#F3EBDD]">
                        Message Ready ({submission.referenceId})
                      </p>
                      <p className="mt-2 text-sm text-[#F3EBDD]/80">{submission.summary}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <Button href={submission.directFallbackUrl} external={false} variant="primary" size="sm">
                      Open Email Dispatch
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSubmission(null);
                        reset();
                      }}
                    >
                      New Message
                    </Button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit(onSubmit)}
                  noValidate
                  className="mt-8 space-y-5"
                >
                  {/* Hidden honeypot field */}
                  <div className="sr-only" aria-hidden="true">
                    <label htmlFor="c-website">Website</label>
                    <input
                      id="c-website"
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

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="c-name"
                        className="block text-[11px] uppercase tracking-[0.16em] text-[#C4A46A] mb-2"
                      >
                        Full Name
                      </label>
                      <input
                        id="c-name"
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
                        htmlFor="c-email"
                        className="block text-[11px] uppercase tracking-[0.16em] text-[#C4A46A] mb-2"
                      >
                        Email
                      </label>
                      <input
                        id="c-email"
                        type="email"
                        {...register('email')}
                        className="w-full bg-[#17130F] border border-[#C4A46A]/30 px-4 py-2.5 text-sm text-[#F3EBDD] focus:border-[#C4A46A] focus:outline-none"
                      />
                      {errors.email && (
                        <p className="mt-1.5 text-xs text-[#E5989B]">{errors.email.message}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="c-phone"
                        className="block text-[11px] uppercase tracking-[0.16em] text-[#C4A46A] mb-2"
                      >
                        Phone (Optional)
                      </label>
                      <input
                        id="c-phone"
                        type="tel"
                        {...register('phone')}
                        className="w-full bg-[#17130F] border border-[#C4A46A]/30 px-4 py-2.5 text-sm text-[#F3EBDD] focus:border-[#C4A46A] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="c-subject"
                        className="block text-[11px] uppercase tracking-[0.16em] text-[#C4A46A] mb-2"
                      >
                        Subject
                      </label>
                      <input
                        id="c-subject"
                        type="text"
                        {...register('subject')}
                        className="w-full bg-[#17130F] border border-[#C4A46A]/30 px-4 py-2.5 text-sm text-[#F3EBDD] focus:border-[#C4A46A] focus:outline-none"
                      />
                      {errors.subject && (
                        <p className="mt-1.5 text-xs text-[#E5989B]">
                          {errors.subject.message}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="c-message"
                      className="block text-[11px] uppercase tracking-[0.16em] text-[#C4A46A] mb-2"
                    >
                      Message
                    </label>
                    <textarea
                      id="c-message"
                      rows={4}
                      {...register('message')}
                      className="w-full bg-[#17130F] border border-[#C4A46A]/30 px-4 py-3 text-sm text-[#F3EBDD] focus:border-[#C4A46A] focus:outline-none"
                    />
                    {errors.message && (
                      <p className="mt-1.5 text-xs text-[#E5989B]">
                        {errors.message.message}
                      </p>
                    )}
                  </div>

                  <div className="pt-2 flex justify-end">
                    <Button type="submit" variant="primary" disabled={isSubmitting}>
                      {isSubmitting ? 'Submitting...' : 'Send Enquiry'}
                    </Button>
                  </div>
                </form>
              )}
            </div>

            {/* Map Embed */}
            <div className="mt-8 h-72 bg-[#30251D]/40 border border-[#C4A46A]/25 overflow-hidden">
              <iframe
                title="Maison de Curry Location Map"
                src="https://maps.google.com/maps?q=Maison%20de%20Curry%20Souk%20Al%20Bahar%20Dubai&t=&z=16&ie=UTF8&iwloc=&output=embed"
                loading="lazy"
                className="w-full h-full border-0 opacity-90 contrast-110 grayscale-[30%]"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
