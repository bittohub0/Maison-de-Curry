import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Compass, Eye, Moon, Sun } from 'lucide-react';
import { CameraController, CameraPresetKey } from './CameraController';
import { EXPERIENCE_HOTSPOTS, HeroScene, HotspotDefinition } from './HeroScene';
import { Lighting } from './Lighting';
import { SceneCanvas } from './SceneCanvas';

export const ExperienceExplorer3D: React.FC = () => {
  const [mode, setMode] = useState<'terrace' | 'interior'>('terrace');
  const [atmosphere, setAtmosphere] = useState<'sunset' | 'night'>('night');
  const [preset, setPreset] = useState<CameraPresetKey>('overview');
  const [activeHotspot, setActiveHotspot] = useState<HotspotDefinition>(
    EXPERIENCE_HOTSPOTS[0]
  );
  const [controlsOpen, setControlsOpen] = useState(true);

  const handleSelectHotspot = (hs: HotspotDefinition) => {
    setActiveHotspot(hs);
    setPreset(hs.cameraPreset);
    if (hs.id === 'colonnade') {
      setMode('interior');
    } else if (hs.id === 'terrace' || hs.id === 'skyline') {
      setMode('terrace');
    }
  };

  return (
    <div className="relative w-full h-[540px] md:h-[640px] bg-[#17130F] border border-[#C4A46A]/20 overflow-hidden">
      <SceneCanvas
        className="w-full h-full"
        fallbackImage="/src/assets/images/hero_dubai_terrace_1796727081205.jpg"
        fallbackAlt="Maison de Curry interactive 3D architectural lounge and terrace preview"
      >
        {({ isSoftwareGl, reducedMotion }) => (
          <>
            <Lighting mode={mode} atmosphere={atmosphere} isSoftwareGl={isSoftwareGl} />
            <CameraController
              preset={preset}
              enablePointerParallax={true}
              reducedMotion={reducedMotion}
            />
            <HeroScene
              mode={mode}
              atmosphere={atmosphere}
              isSoftwareGl={isSoftwareGl}
              reducedMotion={reducedMotion}
              showHotspots={true}
              activeHotspotId={activeHotspot?.id}
              onSelectHotspot={handleSelectHotspot}
            />
          </>
        )}
      </SceneCanvas>

      {/* Top-left subtle architectural disclaimer */}
      <div className="pointer-events-none absolute top-4 left-4 right-4 flex items-start justify-between gap-4">
        <div className="bg-[#17130F]/85 border border-[#C4A46A]/25 px-4 py-2.5 max-w-md">
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#C4A46A]">
            Interactive Spatial Preview
          </p>
          <p className="mt-1 text-xs text-[#F3EBDD]/85 leading-relaxed">
            {activeHotspot.label} — {activeHotspot.description}
          </p>
          <p className="mt-1 text-[11px] text-[#F3EBDD]/55">
            Procedural 3D architectural interpretation inspired by Downtown Dubai dining.
          </p>
        </div>
      </div>

      {/* Collapsible Bottom Control Dock (Zero Viewport Occlusion) */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-[94%] max-w-3xl flex flex-col items-center z-20">
        <button
          type="button"
          onClick={() => setControlsOpen((prev) => !prev)}
          className="mb-1.5 inline-flex items-center gap-1.5 bg-[#17130F]/90 border border-[#C4A46A]/30 px-3 py-1 text-[11px] uppercase tracking-[0.16em] text-[#F3EBDD] hover:border-[#C4A46A] transition-colors whitespace-nowrap"
        >
          {controlsOpen ? (
            <>
              <ChevronDown className="w-3.5 h-3.5 text-[#C4A46A]" />
              Hide Controls
            </>
          ) : (
            <>
              <ChevronUp className="w-3.5 h-3.5 text-[#C4A46A]" />
              Show Controls
            </>
          )}
        </button>

        {controlsOpen && (
          <div className="w-full bg-[#17130F]/92 border border-[#C4A46A]/25 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            {/* Environment Setting Toggle */}
            <div className="flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-[#C4A46A] shrink-0 mr-1" />
              <button
                type="button"
                onClick={() => {
                  setMode('terrace');
                  setPreset('terrace');
                }}
                className={`px-3 py-1.5 text-xs tracking-wide transition-colors whitespace-nowrap ${
                  mode === 'terrace'
                    ? 'bg-[#C4A46A] text-[#17130F] font-semibold'
                    : 'bg-[#30251D] text-[#F3EBDD]/80 hover:text-[#F3EBDD]'
                }`}
              >
                Terrace View
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('interior');
                  setPreset('lounge');
                }}
                className={`px-3 py-1.5 text-xs tracking-wide transition-colors whitespace-nowrap ${
                  mode === 'interior'
                    ? 'bg-[#C4A46A] text-[#17130F] font-semibold'
                    : 'bg-[#30251D] text-[#F3EBDD]/80 hover:text-[#F3EBDD]'
                }`}
              >
                Interior Colonnade
              </button>
            </div>

            {/* Hotspot & Camera Presets */}
            <div className="flex flex-wrap items-center gap-1.5">
              <Eye className="w-3.5 h-3.5 text-[#C4A46A] shrink-0 mr-1" />
              {EXPERIENCE_HOTSPOTS.map((hs) => (
                <button
                  key={hs.id}
                  type="button"
                  onClick={() => handleSelectHotspot(hs)}
                  className={`px-2.5 py-1.5 text-xs transition-colors whitespace-nowrap ${
                    activeHotspot?.id === hs.id
                      ? 'border border-[#C4A46A] text-[#C4A46A]'
                      : 'border border-[#F3EBDD]/15 text-[#F3EBDD]/75 hover:border-[#C4A46A]/50'
                  }`}
                >
                  {hs.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setPreset('overview')}
                className={`px-2.5 py-1.5 text-xs transition-colors whitespace-nowrap ${
                  preset === 'overview'
                    ? 'border border-[#C4A46A] text-[#C4A46A]'
                    : 'border border-[#F3EBDD]/15 text-[#F3EBDD]/75 hover:border-[#C4A46A]/50'
                }`}
              >
                Overview
              </button>
              <button
                type="button"
                onClick={() =>
                  setAtmosphere((prev) => (prev === 'sunset' ? 'night' : 'sunset'))
                }
                aria-pressed={atmosphere === 'sunset'}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs border border-[#C4A46A]/45 text-[#F3EBDD] hover:border-[#C4A46A] transition-colors whitespace-nowrap"
              >
                {atmosphere === 'sunset' ? (
                  <>
                    <Sun className="w-3.5 h-3.5 text-[#C4A46A]" />
                    <span>Sunset</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5 text-[#C4A46A]" />
                    <span>Night</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
