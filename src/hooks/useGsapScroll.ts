import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { getChapterForProgress } from '../components/3d/scrollChoreography';

gsap.registerPlugin(ScrollTrigger);

export function useGsapReveal<T extends HTMLElement = HTMLDivElement>(
  selector = '.gsap-reveal'
) {
  const containerRef = useRef<T>(null);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const elements = gsap.utils.toArray<HTMLElement>(selector, root);
      elements.forEach((el, index) => {
        gsap.fromTo(
          el,
          {
            opacity: 0,
            y: isMobile ? 12 : 24,
          },
          {
            opacity: 1,
            y: 0,
            duration: isMobile ? 0.45 : 0.75,
            delay: Math.min(index * 0.04, 0.16),
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              once: true,
            },
          }
        );
      });

      // Continuous compositor-only 3D perspective depth tilt on scroll across marked cards/media
      const depthEls = gsap.utils.toArray<HTMLElement>('.gsap-3d-depth', root);
      depthEls.forEach((el) => {
        const startRotateX = isMobile ? 2.5 : 4.5;
        const startY = isMobile ? 10 : 22;
        gsap.fromTo(
          el,
          {
            transformPerspective: 1000,
            rotateX: startRotateX,
            y: startY,
            scale: 0.985,
          },
          {
            transformPerspective: 1000,
            rotateX: -startRotateX * 0.35,
            y: -startY * 0.35,
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: el,
              start: 'top 95%',
              end: 'bottom 15%',
              scrub: 0.45,
            },
          }
        );
      });
    }, root);

    return () => {
      ctx.revert();
    };
  }, [selector]);

  return containerRef;
}

/**
 * Tracks overall scroll progress of a container without causing per-pixel React state updates.
 * Updates `scrollProgressRef.current` smoothly and invokes `onChapterChange` only when switching acts.
 */
export function useScrollJourney<T extends HTMLElement = HTMLDivElement>(
  onChapterChange?: (chapterIndex: number) => void
) {
  const journeyRef = useRef<T>(null);
  const scrollProgressRef = useRef(0);
  const lastChapterRef = useRef(0);

  useEffect(() => {
    const root = journeyRef.current;
    if (!root) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      scrollProgressRef.current = 0;
      onChapterChange?.(0);
      return;
    }

    const trigger = ScrollTrigger.create({
      trigger: root,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        scrollProgressRef.current = self.progress;
        const nextChapter = getChapterForProgress(self.progress);
        if (nextChapter !== lastChapterRef.current) {
          lastChapterRef.current = nextChapter;
          onChapterChange?.(nextChapter);
        }
      },
    });

    return () => {
      trigger.kill();
    };
  }, [onChapterChange]);

  return { journeyRef, scrollProgressRef };
}

/**
 * Applies smooth GPU compositor parallax to secondary PageHero banners.
 */
export function usePageHeroParallax<T extends HTMLElement = HTMLImageElement>() {
  const mediaRef = useRef<T>(null);

  useEffect(() => {
    const el = mediaRef.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        {
          yPercent: isMobile ? -4 : -8,
          scale: isMobile ? 1.06 : 1.12,
        },
        {
          yPercent: isMobile ? 6 : 12,
          scale: isMobile ? 1.03 : 1.05,
          ease: 'none',
          scrollTrigger: {
            trigger: el.parentElement || el,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.4,
          },
        }
      );
    });

    return () => ctx.revert();
  }, []);

  return mediaRef;
}
