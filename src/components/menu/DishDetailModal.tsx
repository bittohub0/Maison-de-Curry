import React, { useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Compass, RotateCw, Sparkles, X } from 'lucide-react';
import { getDishProvenance } from '../../data/culinaryOrigins';
import { MenuItem } from '../../types/restaurant';
import { ModelLoader } from '../3d/ModelLoader';
import { Button } from '../common/Button';
import { useReservationModal } from '../layout/Layout';

interface DishDetailModalProps {
  dish: MenuItem | null;
  onClose: () => void;
}

export const DishDetailModal: React.FC<DishDetailModalProps> = ({
  dish,
  onClose,
}) => {
  const { openReservationModal } = useReservationModal();
  const [show3DModel, setShow3DModel] = useState(false);

  useEffect(() => {
    setShow3DModel(false);
    if (!dish) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [dish, onClose]);

  if (!dish) return null;

  const provenance = getDishProvenance(dish);
  const imageSrc = dish.imageUrl || dish.image;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0D0A08]/88"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dish-modal-title"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl bg-[#17130F] border border-[#C4A46A]/40 overflow-hidden max-h-[92vh] overflow-y-auto"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dish details"
          className="absolute top-4 right-4 z-20 p-2 bg-[#17130F]/85 border border-[#C4A46A]/25 text-[#F3EBDD] hover:text-[#C4A46A] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Visual Header: Interactive 3D Model when dish.modelUrl exists, Photography, or Typographic Studio Fallback */}
        <div className="relative aspect-[16/9] w-full bg-[#241D17] border-b border-[#C4A46A]/20">
          {dish.modelUrl && show3DModel ? (
            <Canvas dpr={[1, 1.5]} camera={{ position: [0, 1.2, 2.5], fov: 38 }}>
              <ambientLight intensity={0.75} />
              <directionalLight position={[3, 4, 3]} intensity={1.45} color="#F3D9AC" />
              <ModelLoader
                modelUrl={dish.modelUrl}
                fallback={
                  <mesh>
                    <cylinderGeometry args={[0.75, 0.6, 0.16, 32]} />
                    <meshStandardMaterial color="#C4A46A" roughness={0.28} metalness={0.65} />
                  </mesh>
                }
              />
              <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={1.4} />
            </Canvas>
          ) : imageSrc ? (
            <img
              src={imageSrc}
              alt={dish.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#30251D] to-[#17130F] flex flex-col items-center justify-center p-8 text-center">
              <span className="text-[11px] uppercase tracking-[0.22em] text-[#C4A46A]">
                {provenance.originRegion} Tradition
              </span>
              <span className="mt-2 font-display text-3xl text-[#F3EBDD]">
                {dish.name}
              </span>
            </div>
          )}

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#17130F]/80 via-transparent to-transparent" />

          {dish.modelUrl && (
            <button
              type="button"
              onClick={() => setShow3DModel((prev) => !prev)}
              className="absolute bottom-4 right-4 z-10 inline-flex items-center gap-1.5 bg-[#17130F]/90 border border-[#C4A46A]/45 px-3 py-1.5 text-xs text-[#F3EBDD] hover:border-[#C4A46A] transition-colors"
            >
              <RotateCw className="w-3.5 h-3.5 text-[#C4A46A]" />
              {show3DModel ? 'View Photography' : 'Inspect 3D Dish'}
            </button>
          )}
        </div>

        {/* Dish Details Body */}
        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-[#C4A46A]">
                <Compass className="w-3 h-3" />
                {provenance.originRegion} Culinary Tradition
              </span>
              <h3 id="dish-modal-title" className="mt-1.5 font-display text-3xl sm:text-4xl text-[#F3EBDD]">
                {dish.name}
              </h3>
            </div>
            <span className="text-sm font-medium text-[#C4A46A] tabular-nums whitespace-nowrap">
              {dish.available === false ? 'Currently Unavailable' : dish.priceNote}
            </span>
          </div>

          <p className="mt-4 text-sm sm:text-base text-[#F3EBDD]/84 leading-relaxed">
            {dish.description}
          </p>

          {/* Spice Profile & Pairing */}
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-b border-[#F3EBDD]/10 py-5">
            <div>
              <p className="text-[10px] uppercase tracking-[0.18em] text-[#C4A46A]">
                Spice &amp; Flavor Profile
              </p>
              <p className="mt-1.5 text-xs sm:text-sm text-[#F3EBDD]/88 flex items-start gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#C4A46A] shrink-0 mt-0.5" />
                <span>{provenance.spiceProfile}</span>
              </p>
              <p className="mt-2 text-xs text-[#F3EBDD]/68">
                {provenance.aromaticNotes.join(' · ')}
              </p>
            </div>

            <div>
              <p className="text-[10px] uppercase tracking-[0.18em] text-[#C4A46A]">
                Table Pairing Note
              </p>
              <p className="mt-1.5 text-xs sm:text-sm text-[#F3EBDD]/85 leading-relaxed">
                {provenance.pairingSuggestion}
              </p>
            </div>
          </div>

          {/* Dietary & Allergens (unboxed typographic separators) */}
          {(dish.dietary.length > 0 || (dish.allergens && dish.allergens.length > 0)) && (
            <div className="mt-4 space-y-1.5 text-xs">
              {dish.dietary.length > 0 && (
                <p className="text-[#C4A46A]">{dish.dietary.join(' · ')}</p>
              )}
              {dish.allergens && dish.allergens.length > 0 && (
                <p className="text-[#F3EBDD]/65">
                  Allergen Notes: {dish.allergens.join(' · ')}
                </p>
              )}
            </div>
          )}

          <div className="mt-6 pt-5 border-t border-[#F3EBDD]/10 flex flex-wrap items-center justify-between gap-3">
            <p className="text-[11px] text-[#F3EBDD]/55">
              Live pricing &amp; seasonal kitchen variations confirmed at the venue.
            </p>
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm" onClick={onClose}>
                Close
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  const dishName = dish.name;
                  onClose();
                  openReservationModal({ dishNote: `Interested in ${dishName}` });
                }}
              >
                Reserve Table for This Dish
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
