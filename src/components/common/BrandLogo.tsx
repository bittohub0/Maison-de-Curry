import React from 'react';

interface BrandLogoProps {
  className?: string;
  showCrest?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  className = '',
  showCrest = true,
}) => {
  return (
    <span className={`inline-flex items-center gap-3 whitespace-nowrap shrink-0 ${className}`}>
      {showCrest && (
        <svg
          width="28"
          height="28"
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
          className="shrink-0 text-[#C4A46A]"
        >
          <rect
            x="18"
            y="2.5"
            width="21.9"
            height="21.9"
            transform="rotate(45 18 2.5)"
            stroke="currentColor"
            strokeWidth="1.25"
          />
          <path
            d="M11 23V13L18 19.5L25 13V23"
            stroke="#F3EBDD"
            strokeWidth="1.35"
            strokeLinecap="square"
            strokeLinejoin="miter"
          />
        </svg>
      )}
      <span className="font-display text-xl sm:text-2xl tracking-[0.08em] uppercase text-[#F3EBDD] font-medium">
        Maison de Curry
      </span>
    </span>
  );
};
