import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Compass, Moon, Sun } from 'lucide-react';
import { HOME_SCROLL_CHAPTERS } from './scrollChoreography';

interface ScrollChapterDockProps {
  activeChapter: number;
  atmosphere: 'sunset' | 'night';
  onChangeAtmosphere: (mode: 'sunset' | 'night') => void;
  reducedMotion?: boolean;
}

export const ScrollChapterDock: React.FC<ScrollChapterDockProps> = ({
  activeChapter,
  atmosphere,
  onChangeAtmosphere,
  reducedMotion = false,
}) => {
  const [open, setOpen] = useState(true);
  const current = HOME_SCROLL_CHAPTERS[activeChapter] || HOME_SCROLL_CHAPTERS[0];

  const jumpToChapter = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (!el) return;
    el.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  return (
    <aside
      aria-label="3D Scroll Journey Chapters"
      className="fixed bottom-3 left-1/2 -translate-x-1/2 z-30 w-[94%] max-w-4xl flex flex-col items-center pointer-events-auto"
    >
      <div className="mb-1.5 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="inline-flex items-center gap-2 bg-[#17130F]/94 border border-[#C4A46A]/35 px-3 py-1 text-[10px] uppercase tracking-[0.18em] text-[#F3EBDD] hover:border-[#C4A46A] transition-colors whitespace-nowrap"
        >
          <Compass className="w-3 h-3 text-[#C4A46A]" />
          <span className="tabular-nums text-[#C4A46A]">
            0{current.index + 1}/0{HOME_SCROLL_CHAPTERS.length}
          </span>
          <span className="hidden sm:inline">· {current.label}</span>
          {open ? (
            <ChevronDown className="w-3 h-3 text-[#C4A46A]" />
          ) : (
            <ChevronUp className="w-3 h-3 text-[#C4A46A]" />
          )}
        </button>

        <button
          type="button"
          onClick={() => onChangeAtmosphere(atmosphere === 'sunset' ? 'night' : 'sunset')}
          aria-pressed={atmosphere === 'sunset'}
          className="inline-flex items-center gap-1.5 bg-[#17130F]/94 border border-[#C4A46A]/35 px-3 py-1 text-[10px] uppercase tracking-[0.16em] text-[#F3EBDD] hover:border-[#C4A46A] transition-colors whitespace-nowrap"
        >
          {atmosphere === 'sunset' ? (
            <>
              <Sun className="w-3 h-3 text-[#C4A46A]" />
              <span>Sunset</span>
            </>
          ) : (
            <>
              <Moon className="w-3 h-3 text-[#C4A46A]" />
              <span>Night</span>
            </>
          )}
        </button>
      </div>

      {open && (
        <div className="w-full bg-[#17130F]/94 border border-[#C4A46A]/30 px-2.5 py-2 sm:px-4 sm:py-2.5 flex items-center justify-between gap-1.5 overflow-x-auto">
          {HOME_SCROLL_CHAPTERS.map((chapter) => {
            const isActive = chapter.index === activeChapter;
            return (
              <button
                key={chapter.id}
                type="button"
                onClick={() => jumpToChapter(chapter.id)}
                aria-current={isActive ? 'step' : undefined}
                className={`px-2.5 py-1 text-[10px] sm:text-[11px] uppercase tracking-[0.14em] transition-colors whitespace-nowrap shrink-0 border ${
                  isActive
                    ? 'bg-[#C4A46A] text-[#17130F] border-[#C4A46A] font-semibold'
                    : 'bg-[#241D17] text-[#F3EBDD]/75 border-transparent hover:border-[#C4A46A]/45 hover:text-[#F3EBDD]'
                }`}
              >
                <span className="tabular-nums mr-1.5 opacity-75">
                  0{chapter.index + 1}
                </span>
                {chapter.label}
              </button>
            );
          })}
        </div>
      )}
    </aside>
  );
};
