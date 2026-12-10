import React, { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Box, RotateCw } from 'lucide-react';
import { MenuItem } from '../../types/restaurant';
import { ModelLoader } from './ModelLoader';

import { usePrefersReducedMotion } from './webglUtils';

interface DishShowcaseCardProps {
  dish: MenuItem;
  onInspect?: (dish: MenuItem) => void;
}

export const DishShowcaseCard: React.FC<DishShowcaseCardProps> = ({
  dish,
  onInspect,
}) => {
  const reducedMotion = usePrefersReducedMotion();
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [is3DActive, setIs3DActive] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    if (typeof window !== 'undefined' && window.innerWidth < 768) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 7, ry: px * 7 });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  return (
    <article
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
      }}
      className="group relative bg-[#30251D]/55 border border-[#C4A46A]/18 hover:border-[#C4A46A]/45 transition-colors flex flex-col overflow-hidden"
    >
      {/* Visual Frame: Real 3D Model when dish.modelUrl exists, else Studio Food Photography with 3D Depth */}
      <div className="relative aspect-[4/3] w-full bg-[#17130F] overflow-hidden">
        {dish.modelUrl && is3DActive ? (
          <Canvas dpr={[1, 1.5]} camera={{ position: [0, 1.1, 2.4], fov: 38 }}>
            <ambientLight intensity={0.7} />
            <directionalLight position={[3, 4, 3]} intensity={1.4} color="#F3D9AC" />
            <ModelLoader
              modelUrl={dish.modelUrl}
              fallback={
                <mesh>
                  <cylinderGeometry args={[0.7, 0.55, 0.14, 32]} />
                  <meshStandardMaterial color="#C4A46A" roughness={0.3} metalness={0.6} />
                </mesh>
              }
            />
            <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={1.6} />
          </Canvas>
        ) : dish.imageUrl || dish.image ? (
          <img
            src={dish.imageUrl || dish.image}
            alt={dish.name}
            loading="lazy"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#30251D] to-[#17130F] flex flex-col items-center justify-center p-6 text-center">
            <span className="font-display text-2xl text-[#C4A46A]">{dish.name}</span>
            <span className="mt-2 text-xs text-[#F3EBDD]/60">
              Culinary photography curated at Maison de Curry
            </span>
          </div>
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#17130F]/80 via-transparent to-transparent" />

        {dish.modelUrl && (
          <button
            type="button"
            onClick={() => setIs3DActive((v) => !v)}
            className="absolute top-3 right-3 inline-flex items-center gap-1.5 bg-[#17130F]/85 border border-[#C4A46A]/40 px-2.5 py-1 text-[11px] text-[#F3EBDD] hover:border-[#C4A46A]"
          >
            <RotateCw className="w-3 h-3 text-[#C4A46A]" />
            {is3DActive ? 'Photo View' : '3D Model'}
          </button>
        )}
      </div>

      {/* Dish Content */}
      <div className="p-6 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="font-display text-2xl text-[#F3EBDD] tracking-wide">
              {dish.name}
            </h3>
            <span className="text-sm font-medium text-[#C4A46A] tabular-nums whitespace-nowrap shrink-0">
              {dish.available === false ? 'Unavailable' : dish.priceNote}
            </span>
          </div>

          <p className="mt-2.5 text-sm text-[#F3EBDD]/78 leading-relaxed">
            {dish.description}
          </p>
        </div>

        <div className="pt-3 border-t border-[#F3EBDD]/10 flex items-center justify-between gap-3">
          <div className="text-xs text-[#C4A46A]/85 truncate">
            {dish.dietary.length > 0 ? dish.dietary.join(' · ') : 'International Kitchen'}
          </div>

          {onInspect && (
            <button
              type="button"
              onClick={() => onInspect(dish)}
              className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-[#F3EBDD] hover:text-[#C4A46A] transition-colors whitespace-nowrap shrink-0"
            >
              <Box className="w-3.5 h-3.5 text-[#C4A46A]" />
              Details
            </button>
          )}
        </div>
      </div>
    </article>
  );
};
