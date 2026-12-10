import React from 'react';
import { usePageHeroParallax } from '../../hooks/useGsapScroll';

interface PageHeroProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  imageSrc: string;
  imageAlt: string;
}

export const PageHero: React.FC<PageHeroProps> = ({
  eyebrow,
  title,
  subtitle,
  imageSrc,
  imageAlt,
}) => {
  const imageRef = usePageHeroParallax<HTMLImageElement>();

  return (
    <section className="relative pt-32 pb-20 sm:pt-40 sm:pb-24 bg-[#17130F] overflow-hidden border-b border-[#C4A46A]/15">
      <img
        ref={imageRef}
        src={imageSrc}
        alt={imageAlt}
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-35 will-change-transform"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#17130F] via-[#17130F]/75 to-[#17130F]/60" />

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-10">
        <span className="inline-block text-[11px] uppercase tracking-[0.24em] text-[#C4A46A]">
          {eyebrow}
        </span>
        <h1 className="mt-4 font-display text-4xl sm:text-5xl lg:text-6xl text-[#F3EBDD] font-normal max-w-3xl leading-[1.08]">
          {title}
        </h1>
        <p className="mt-5 text-base sm:text-lg text-[#F3EBDD]/82 max-w-2xl leading-relaxed">
          {subtitle}
        </p>
      </div>
    </section>
  );
};
