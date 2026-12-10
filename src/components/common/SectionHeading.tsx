import React from 'react';

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  className?: string;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  eyebrow,
  title,
  description,
  align = 'left',
  className = '',
}) => {
  const alignment = align === 'center' ? 'text-center mx-auto items-center' : 'text-left items-start';

  return (
    <div className={`flex flex-col ${alignment} max-w-2xl ${className}`}>
      <span className="text-[11px] uppercase tracking-[0.22em] text-[#C4A46A] font-medium">
        {eyebrow}
      </span>
      <h2 className="mt-3 font-display text-3xl sm:text-4xl lg:text-5xl text-[#F3EBDD] font-normal leading-[1.12]">
        {title}
      </h2>
      <div
        className={`mt-4 h-px w-14 bg-[#C4A46A]/65 ${
          align === 'center' ? 'mx-auto' : ''
        }`}
        aria-hidden="true"
      />
      {description && (
        <p className="mt-5 text-sm sm:text-base text-[#F3EBDD]/78 leading-relaxed">
          {description}
        </p>
      )}
    </div>
  );
};
