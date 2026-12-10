import React, { useEffect, useState } from 'react';
import { ExternalLink, Sparkles } from 'lucide-react';
import { Button } from '../components/common/Button';
import { PageHero } from '../components/common/PageHero';
import { SectionHeading } from '../components/common/SectionHeading';
import { SeoHead } from '../components/common/SeoHead';
import { useReservationModal } from '../components/layout/Layout';
import { useGsapReveal } from '../hooks/useGsapScroll';
import { fetchReviewsOverview } from '../services/dataService';
import { ReviewSourceSummary, VerifiedReviewEntry } from '../types/restaurant';

export default function ReviewsPage() {
  const { openReservationModal } = useReservationModal();
  const revealRef = useGsapReveal<HTMLDivElement>();
  const [summaries, setSummaries] = useState<ReviewSourceSummary[]>([]);
  const [entries, setEntries] = useState<VerifiedReviewEntry[]>([]);

  useEffect(() => {
    fetchReviewsOverview().then((res) => {
      setSummaries(res.summaries);
      setEntries(res.entries);
    });
  }, []);

  return (
    <div ref={revealRef} className="bg-[#17130F] text-[#F3EBDD]">
      <SeoHead
        title="Guest Reviews"
        description="Verified public dining rating summaries and guest perspectives for Maison de Curry at Souk Al Bahar, Downtown Dubai."
      />

      <PageHero
        eyebrow="Guest Feedback"
        title="Reviews &amp; Dining Consensus"
        subtitle="Published platform rating summaries and verified themes—presented transparently without fabricated quotes."
        imageSrc="/src/assets/images/hero_dubai_terrace_1796727081205.jpg"
        imageAlt="Maison de Curry terrace evening service"
      />

      <section className="py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 space-y-16">
          {/* Verified Aggregated Sources */}
          <div>
            <SectionHeading
              eyebrow="Verified Public Sources"
              title="Platform Standing"
              description="Aggregated rating ranges and guest highlights observed across public dining platforms."
            />

            <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8">
              {summaries.map((item) => (
                <article
                  key={item.id}
                  className="gsap-3d-depth bg-[#1D1712] border border-[#C4A46A]/25 p-8 flex flex-col justify-between gap-6"
                >
                  <div>
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-xs uppercase tracking-[0.18em] text-[#C4A46A]">
                        {item.platform}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#F3EBDD] tabular-nums">
                        <Sparkles className="w-4 h-4 text-[#C4A46A]" />
                        {item.ratingLabel}
                      </span>
                    </div>
                    <p className="mt-5 text-base text-[#F3EBDD]/85 leading-relaxed">
                      {item.reviewFocus}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#F3EBDD]/10 flex items-center justify-between gap-4 text-xs text-[#F3EBDD]/60">
                    <span>{item.attributionNote}</span>
                    {item.verifiedUrl && (
                      <a
                        href={item.verifiedUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-[#C4A46A] hover:underline whitespace-nowrap shrink-0"
                      >
                        View Source
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Individual Verbatim Testimonials Boundary */}
          <div className="bg-[#30251D]/35 border border-[#C4A46A]/20 p-8 sm:p-10">
            <h2 className="font-display text-3xl text-[#F3EBDD]">
              Individual Guest Testimonials
            </h2>
            {entries.length === 0 ? (
              <div className="mt-4 space-y-4 text-sm text-[#F3EBDD]/78 max-w-3xl leading-relaxed">
                <p>
                  To preserve strict authenticity, individual verbatim guest quotes are never fabricated. Only moderated, verifiable reviews approved in our hospitality management console render here.
                </p>
                <div className="pt-2 flex flex-wrap gap-4">
                  <Button onClick={openReservationModal} variant="primary">
                    Reserve Your Experience
                  </Button>
                  <Button to="/menu" variant="outline">
                    Explore the Menu
                  </Button>
                </div>
              </div>
            ) : (
              <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                {entries.map((rev) => (
                  <blockquote
                    key={rev.id}
                    className="p-6 bg-[#17130F] border border-[#C4A46A]/20 flex flex-col justify-between gap-4"
                  >
                    <p className="text-sm text-[#F3EBDD]/85 leading-relaxed">
                      “{rev.highlight}”
                    </p>
                    <footer className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#C4A46A]">
                      <span>
                        {rev.author} · {rev.source}
                        {rev.rating ? ` · ${rev.rating}/5` : ''}
                        {rev.dateLabel ? ` · ${rev.dateLabel}` : ''}
                      </span>
                      {rev.sourceUrl && (
                        <a
                          href={rev.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 hover:underline"
                        >
                          Source
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </footer>
                  </blockquote>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
