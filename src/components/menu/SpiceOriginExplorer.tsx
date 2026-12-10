import React, { useMemo, useState } from 'react';
import { ArrowRight, Compass, Sparkles } from 'lucide-react';
import {
  CULINARY_ORIGIN_PROFILES,
  CulinaryOriginId,
  getDishProvenance,
} from '../../data/culinaryOrigins';
import { MenuItem } from '../../types/restaurant';

interface SpiceOriginExplorerProps {
  dishes: MenuItem[];
  onSelectDish?: (dish: MenuItem) => void;
}

export const SpiceOriginExplorer: React.FC<SpiceOriginExplorerProps> = ({
  dishes,
  onSelectDish,
}) => {
  const [activeRegion, setActiveRegion] = useState<CulinaryOriginId>('Asia');

  const activeProfile = useMemo(
    () =>
      CULINARY_ORIGIN_PROFILES.find((p) => p.id === activeRegion) ||
      CULINARY_ORIGIN_PROFILES[0],
    [activeRegion]
  );

  const regionDishes = useMemo(() => {
    const matched = dishes.filter((dish) => {
      const prov = getDishProvenance(dish);
      return (
        prov.originRegion === activeRegion ||
        activeProfile.featuredDishIds.includes(dish.id)
      );
    });
    return matched.slice(0, 4);
  }, [dishes, activeRegion, activeProfile]);

  return (
    <div className="bg-[#17130F]/88 border border-[#C4A46A]/25 p-6 sm:p-9">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[#F3EBDD]/10">
        <div>
          <span className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-[#C4A46A]">
            <Compass className="w-3.5 h-3.5" />
            Four-Continent Spice Heritage
          </span>
          <h3 className="mt-2 font-display text-3xl sm:text-4xl text-[#F3EBDD]">
            Explore Our Global Culinary Traditions
          </h3>
        </div>

        {/* Continent Switcher */}
        <div
          role="tablist"
          aria-label="Culinary heritage continents"
          className="flex flex-wrap items-center gap-2"
        >
          {CULINARY_ORIGIN_PROFILES.map((region) => {
            const isActive = region.id === activeRegion;
            return (
              <button
                key={region.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveRegion(region.id)}
                className={`px-4 py-2 text-xs uppercase tracking-[0.16em] transition-colors whitespace-nowrap shrink-0 border ${
                  isActive
                    ? 'bg-[#C4A46A] text-[#17130F] border-[#C4A46A] font-semibold'
                    : 'bg-[#241D17] text-[#F3EBDD]/78 border-[#C4A46A]/20 hover:border-[#C4A46A]/55 hover:text-[#F3EBDD]'
                }`}
              >
                {region.id}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Region Craft & Dishes */}
      <div className="mt-7 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-6 space-y-5">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#C4A46A]">
              {activeProfile.id} Tradition
            </p>
            <h4 className="mt-1.5 font-display text-2xl text-[#F3EBDD]">
              {activeProfile.headline}
            </h4>
            <p className="mt-3 text-sm text-[#F3EBDD]/82 leading-relaxed">
              {activeProfile.craftFocus}
            </p>
            <p className="mt-2 text-xs text-[#F3EBDD]/62 leading-relaxed">
              {activeProfile.accentDescription}
            </p>
          </div>

          <div className="pt-4 border-t border-[#F3EBDD]/10">
            <p className="text-[10px] uppercase tracking-[0.18em] text-[#C4A46A]">
              Key Aromatics &amp; Craft Notes
            </p>
            <p className="mt-2 text-xs sm:text-sm text-[#F3EBDD]/88 leading-relaxed">
              {activeProfile.aromatics.join(' · ')}
            </p>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-3">
          <p className="text-[10px] uppercase tracking-[0.18em] text-[#C4A46A]">
            Plates Tracing {activeProfile.id}
          </p>
          {regionDishes.length === 0 ? (
            <div className="p-5 border border-[#C4A46A]/20 bg-[#241D17]/55 text-xs text-[#F3EBDD]/70">
              Seasonal selections for {activeProfile.id} are presented nightly at the venue.
            </div>
          ) : (
            <div className="divide-y divide-[#F3EBDD]/10 border border-[#C4A46A]/20 bg-[#241D17]/55">
              {regionDishes.map((dish) => {
                const prov = getDishProvenance(dish);
                return (
                  <button
                    key={dish.id}
                    type="button"
                    onClick={() => onSelectDish?.(dish)}
                    className="w-full text-left p-4 hover:bg-[#30251D]/65 transition-colors flex items-center justify-between gap-4 group"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-3.5 h-3.5 text-[#C4A46A] shrink-0" />
                        <span className="font-display text-lg text-[#F3EBDD] group-hover:text-[#C4A46A] transition-colors truncate">
                          {dish.name}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#F3EBDD]/68 truncate">
                        {prov.spiceProfile}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-xs text-[#C4A46A] tabular-nums whitespace-nowrap">
                        {dish.available === false ? 'Unavailable' : dish.priceNote}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#C4A46A] group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
