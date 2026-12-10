import React from 'react';

interface LoadingFallbackProps {
  title?: string;
  subtitle?: string;
  imageSrc?: string;
}

export const LoadingFallback: React.FC<LoadingFallbackProps> = ({
  title = 'Maison de Curry',
  subtitle = 'Preparing Downtown Dubai evening atmosphere...',
  imageSrc = '/src/assets/images/hero_dubai_terrace_1796727081205.jpg',
}) => {
  return (
    <div className="relative w-full h-full min-h-[420px] bg-[#17130F] overflow-hidden flex items-center justify-center">
      <img
        src={imageSrc}
        alt="Maison de Curry terrace overlooking Burj Khalifa at night"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-45 scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#17130F] via-[#17130F]/60 to-[#17130F]/40" />
      <div className="relative z-10 text-center px-6">
        <div className="mx-auto mb-4 h-10 w-10 border border-[#C4A46A]/60 rotate-45 flex items-center justify-center">
          <div className="h-3 w-3 bg-[#C4A46A]/80" />
        </div>
        <p className="font-display text-2xl text-[#F3EBDD] tracking-wide">{title}</p>
        <p className="mt-1 text-xs tracking-[0.2em] uppercase text-[#C4A46A]">{subtitle}</p>
      </div>
    </div>
  );
};

export const WebGLStaticFallback: React.FC<{
  imageSrc?: string;
  alt?: string;
  caption?: string;
}> = ({
  imageSrc = '/src/assets/images/hero_dubai_terrace_1796727081205.jpg',
  alt = 'Maison de Curry terrace at Souk Al Bahar overlooking Downtown Dubai',
  caption = 'Downtown Dubai Evening Atmosphere',
}) => {
  return (
    <div className="relative w-full h-full bg-[#17130F] overflow-hidden">
      <img
        src={imageSrc}
        alt={alt}
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#17130F] via-[#17130F]/45 to-[#17130F]/35" />
      <span className="sr-only">{caption}</span>
    </div>
  );
};
