import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import { PageHero } from '../components/common/PageHero';
import { SeoHead } from '../components/common/SeoHead';
import { GALLERY_ITEMS } from '../data/galleryData';
import { useGsapReveal } from '../hooks/useGsapScroll';
import { fetchGalleryItems } from '../services/dataService';
import { GalleryCategory, GalleryItem } from '../types/restaurant';

const CATEGORIES: ('All' | GalleryCategory)[] = [
  'All',
  'Food',
  'Interior',
  'Terrace',
  'Events',
  'Atmosphere',
];

export default function GalleryPage() {
  const revealRef = useGsapReveal<HTMLDivElement>();
  const [items, setItems] = useState<GalleryItem[]>(GALLERY_ITEMS);
  const [selectedCategory, setSelectedCategory] = useState<'All' | GalleryCategory>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    fetchGalleryItems().then(setItems);
  }, []);

  const filtered = useMemo(() => {
    if (selectedCategory === 'All') return items;
    return items.filter((item) => item.category === selectedCategory);
  }, [items, selectedCategory]);

  const handleNext = useCallback(() => {
    setLightboxIndex((prev) =>
      prev === null ? null : (prev + 1) % filtered.length
    );
  }, [filtered.length]);

  const handlePrev = useCallback(() => {
    setLightboxIndex((prev) =>
      prev === null ? null : (prev - 1 + filtered.length) % filtered.length
    );
  }, [filtered.length]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, handleNext, handlePrev]);

  const activeItem = lightboxIndex !== null ? filtered[lightboxIndex] : null;

  return (
    <div ref={revealRef} className="bg-[#17130F] text-[#F3EBDD]">
      <SeoHead
        title="Gallery"
        description="View photographs of Maison de Curry's dining room, Souk Al Bahar terrace overlooking Burj Khalifa, signature dishes, and private events."
      />

      <PageHero
        eyebrow="Visual Archive"
        title="Gallery"
        subtitle="Culinary compositions, Downtown Dubai terrace views, and evening hospitality at Souk Al Bahar."
        imageSrc="/src/assets/images/interior_dining_room_1796727083066.jpg"
        imageAlt="Maison de Curry interior dining room gallery preview"
      />

      <section className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          {/* Category Filters */}
          <div
            className="flex flex-wrap items-center gap-2 pb-8 border-b border-[#F3EBDD]/10"
            role="tablist"
            aria-label="Gallery Categories"
          >
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat}
                onClick={() => {
                  setSelectedCategory(cat);
                  setLightboxIndex(null);
                }}
                className={`px-4 py-2 text-xs uppercase tracking-[0.14em] transition-colors whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-[#C4A46A] text-[#17130F] font-semibold'
                    : 'bg-[#30251D]/55 text-[#F3EBDD]/80 hover:text-[#F3EBDD]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Responsive Image Grid */}
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {filtered.map((item, idx) => {
              const src = item.imageUrl || item.image;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  className="gsap-3d-depth group text-left bg-[#1D1712] border border-[#C4A46A]/20 hover:border-[#C4A46A]/55 transition-colors overflow-hidden focus-visible:outline-[#C4A46A]"
                >
                  <div className="relative aspect-[4/3] bg-[#30251D] overflow-hidden">
                    {src && (
                      <img
                        src={src}
                        alt={item.altText || item.title}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#17130F]/75 via-transparent to-transparent" />
                    <span className="absolute top-3 right-3 p-2 bg-[#17130F]/75 text-[#C4A46A] opacity-0 group-hover:opacity-100 transition-opacity">
                      <Maximize2 className="w-4 h-4" />
                    </span>
                  </div>
                  <div className="p-5">
                    <span className="text-[11px] uppercase tracking-[0.16em] text-[#C4A46A]">
                      {item.category}
                    </span>
                    <h2 className="mt-1.5 font-display text-2xl text-[#F3EBDD]">
                      {item.title}
                    </h2>
                    <p className="mt-1.5 text-xs text-[#F3EBDD]/70 leading-relaxed">
                      {item.caption}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Keyboard-Accessible Fullscreen Lightbox */}
      {activeItem && (
        <div
          className="fixed inset-0 z-50 bg-[#0A0806]/95 flex flex-col items-center justify-center p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          onClick={() => setLightboxIndex(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            aria-label="Close lightbox"
            className="absolute top-5 right-5 p-3 text-[#F3EBDD] hover:text-[#C4A46A]"
          >
            <X className="w-6 h-6" />
          </button>

          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-5xl flex items-center gap-3 sm:gap-6"
          >
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous image"
              className="p-3 bg-[#17130F]/80 border border-[#C4A46A]/35 text-[#F3EBDD] hover:text-[#C4A46A] shrink-0"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="flex-1 bg-[#17130F] border border-[#C4A46A]/25 overflow-hidden">
              {(activeItem.imageUrl || activeItem.image) && (
                <img
                  src={activeItem.imageUrl || activeItem.image}
                  alt={activeItem.altText || activeItem.title}
                  className="w-full max-h-[70vh] object-contain mx-auto bg-[#0E0B09]"
                />
              )}
              <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-t border-[#F3EBDD]/10">
                <div>
                  <span className="text-[11px] uppercase tracking-[0.18em] text-[#C4A46A]">
                    {activeItem.category}
                  </span>
                  <h3 className="font-display text-2xl text-[#F3EBDD]">
                    {activeItem.title}
                  </h3>
                  <p className="text-xs text-[#F3EBDD]/75 mt-1">{activeItem.caption}</p>
                </div>
                <span className="text-xs text-[#F3EBDD]/55 tabular-nums shrink-0">
                  {(lightboxIndex ?? 0) + 1} / {filtered.length}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleNext}
              aria-label="Next image"
              className="p-3 bg-[#17130F]/80 border border-[#C4A46A]/35 text-[#F3EBDD] hover:text-[#C4A46A] shrink-0"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
