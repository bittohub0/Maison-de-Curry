import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { CulinaryCenterpiece } from './CulinaryCenterpiece';
import { DubaiFountain } from './DubaiFountain';
import {
  createEspressoWoodTexture,
  createSoftGlowSprite,
  createTravertineTexture,
} from './webglUtils';

export interface HotspotDefinition {
  id: string;
  label: string;
  description: string;
  position: [number, number, number];
  cameraPreset: 'overview' | 'terrace' | 'lounge' | 'skyline';
}

export const EXPERIENCE_HOTSPOTS: HotspotDefinition[] = [
  {
    id: 'terrace',
    label: 'Waterfront Terrace',
    description: 'Open-air promenade seating facing the Dubai Fountain and Burj Khalifa.',
    position: [2.6, 1.35, 1.2],
    cameraPreset: 'terrace',
  },
  {
    id: 'colonnade',
    label: 'Arched Colonnade',
    description: 'Souk-inspired stone arches framing warm evening dining tables.',
    position: [-3.4, 2.2, -0.6],
    cameraPreset: 'lounge',
  },
  {
    id: 'skyline',
    label: 'Downtown Skyline Horizon',
    description: 'Nighttime architectural skyline silhouette inspired by Downtown Dubai.',
    position: [0.0, 3.8, -14.0],
    cameraPreset: 'skyline',
  },
];

interface HeroSceneProps {
  mode?: 'terrace' | 'interior';
  atmosphere?: 'sunset' | 'night';
  reducedMotion?: boolean;
  isSoftwareGl?: boolean;
  showHotspots?: boolean;
  activeHotspotId?: string | null;
  onSelectHotspot?: (hotspot: HotspotDefinition) => void;
  scrollProgressRef?: React.MutableRefObject<number>;
}

const DiningTableAssembly: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  woodMat: THREE.Material;
  brassMat: THREE.Material;
  glassMat: THREE.Material;
  ivoryMat: THREE.Material;
  emberMat: THREE.Material;
}> = ({
  position,
  rotationY = 0,
  woodMat,
  brassMat,
  glassMat,
  ivoryMat,
  emberMat,
}) => {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Cast base */}
      <mesh position={[0, 0.03, 0]} material={brassMat} receiveShadow>
        <cylinderGeometry args={[0.32, 0.38, 0.06, 24]} />
      </mesh>
      {/* Pedestal column */}
      <mesh position={[0, 0.39, 0]} material={woodMat} castShadow>
        <cylinderGeometry args={[0.065, 0.085, 0.68, 16]} />
      </mesh>
      {/* Tabletop */}
      <mesh position={[0, 0.74, 0]} material={woodMat} castShadow receiveShadow>
        <cylinderGeometry args={[0.78, 0.75, 0.05, 32]} />
      </mesh>
      {/* Champagne gold table edge rim */}
      <mesh position={[0, 0.74, 0]} material={brassMat}>
        <torusGeometry args={[0.77, 0.015, 10, 40]} />
      </mesh>

      {/* Brass table lantern */}
      <group position={[0, 0.77, 0]}>
        <mesh position={[0, 0.02, 0]} material={brassMat}>
          <cylinderGeometry args={[0.08, 0.095, 0.04, 16]} />
        </mesh>
        <mesh position={[0, 0.14, 0]} material={glassMat}>
          <cylinderGeometry args={[0.062, 0.062, 0.2, 16]} />
        </mesh>
        <mesh position={[0, 0.12, 0]} material={emberMat}>
          <sphereGeometry args={[0.032, 12, 12]} />
        </mesh>
        <mesh position={[0, 0.26, 0]} material={brassMat}>
          <coneGeometry args={[0.085, 0.07, 16]} />
        </mesh>
      </group>

      {/* Two place settings (plates + crystal wine glasses) */}
      {[-0.42, 0.42].map((offsetX, idx) => (
        <group key={idx} position={[offsetX, 0.77, 0.08]}>
          <mesh position={[0, 0.01, 0]} material={ivoryMat}>
            <cylinderGeometry args={[0.14, 0.11, 0.02, 24]} />
          </mesh>
          <mesh position={[0.12, 0.01, -0.14]} material={glassMat}>
            <cylinderGeometry args={[0.035, 0.035, 0.01, 12]} />
          </mesh>
          <mesh position={[0.12, 0.07, -0.14]} material={glassMat}>
            <cylinderGeometry args={[0.008, 0.008, 0.11, 8]} />
          </mesh>
          <mesh position={[0.12, 0.15, -0.14]} material={glassMat}>
            <cylinderGeometry args={[0.042, 0.028, 0.09, 16]} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

export const HeroScene: React.FC<HeroSceneProps> = ({
  mode = 'terrace',
  atmosphere = 'night',
  reducedMotion = false,
  isSoftwareGl = false,
  showHotspots = false,
  activeHotspotId = null,
  onSelectHotspot,
  scrollProgressRef,
}) => {
  const { gl } = useThree();
  const particlesRef = useRef<THREE.Points>(null);
  const waterRef = useRef<THREE.Mesh>(null);
  const spireCrownRef = useRef<THREE.Group>(null);

  const textures = useMemo(() => {
    const maxAniso = gl?.capabilities?.getMaxAnisotropy?.() || 4;
    return {
      wood: createEspressoWoodTexture(maxAniso),
      travertine: createTravertineTexture(maxAniso),
      glow: createSoftGlowSprite(),
    };
  }, [gl]);

  const materials = useMemo(() => {
    const woodMat = new THREE.MeshStandardMaterial({
      map: textures.wood,
      roughness: 0.58,
      metalness: 0.08,
    });
    const travertineMat = new THREE.MeshStandardMaterial({
      map: textures.travertine,
      color: '#4E3E31',
      roughness: 0.72,
      metalness: 0.04,
    });
    const brassMat = new THREE.MeshPhysicalMaterial({
      color: '#C4A46A',
      metalness: 0.92,
      roughness: 0.22,
      clearcoat: 0.35,
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: '#F3EBDD',
      roughness: 0.08,
      metalness: 0.05,
      transmission: isSoftwareGl ? 0 : 0.78,
      transparent: true,
      opacity: isSoftwareGl ? 0.38 : 0.92,
      ior: 1.5,
      thickness: 0.4,
    });
    const ivoryMat = new THREE.MeshStandardMaterial({
      color: '#EAE0D0',
      roughness: 0.32,
      metalness: 0.05,
    });
    const emberMat = new THREE.MeshStandardMaterial({
      color: '#FFCE7A',
      emissive: '#E3A44E',
      emissiveIntensity: 2.2,
      roughness: 0.2,
    });
    const waterMat = new THREE.MeshPhysicalMaterial({
      color: '#0D141C',
      roughness: 0.14,
      metalness: 0.25,
      clearcoat: 0.9,
      clearcoatRoughness: 0.12,
    });
    const skylineMat = new THREE.MeshStandardMaterial({
      color: '#161A22',
      roughness: 0.45,
      metalness: 0.65,
    });
    const spireWindowMat = new THREE.MeshStandardMaterial({
      color: '#C4A46A',
      emissive: '#D8B778',
      emissiveIntensity: 1.15,
      roughness: 0.25,
      metalness: 0.5,
    });

    return {
      woodMat,
      travertineMat,
      brassMat,
      glassMat,
      ivoryMat,
      emberMat,
      waterMat,
      skylineMat,
      spireWindowMat,
    };
  }, [textures, isSoftwareGl]);

  const archGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-1.35, 0);
    shape.lineTo(-1.35, 3.6);
    shape.lineTo(1.35, 3.6);
    shape.lineTo(1.35, 0);
    shape.lineTo(1.05, 0);
    shape.lineTo(1.05, 2.25);
    shape.absarc(0, 2.25, 1.05, 0, Math.PI, false);
    shape.lineTo(-1.05, 0);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.45,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.04,
      bevelSegments: 2,
    });
    geo.center();
    return geo;
  }, []);

  const particlePositions = useMemo(() => {
    const count = 110;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = Math.sin(i * 12.9898) * 9.5;
      arr[i * 3 + 1] = 0.55 + ((i * 0.37) % 4.9);
      arr[i * 3 + 2] = -7 + ((i * 0.71) % 14);
    }
    return arr;
  }, []);

  const skylineTowers = useMemo(
    () => [
      { pos: [-15, 4.5, -24] as [number, number, number], size: [2.4, 9, 2.4] as [number, number, number] },
      { pos: [-11, 6.2, -26] as [number, number, number], size: [2.8, 12.4, 2.6] as [number, number, number] },
      { pos: [-6.8, 5.2, -25] as [number, number, number], size: [2.1, 10.4, 2.1] as [number, number, number] },
      { pos: [6.4, 5.8, -25] as [number, number, number], size: [2.3, 11.6, 2.3] as [number, number, number] },
      { pos: [11.2, 7.0, -26] as [number, number, number], size: [3.0, 14.0, 2.6] as [number, number, number] },
      { pos: [15.8, 4.8, -24] as [number, number, number], size: [2.5, 9.6, 2.4] as [number, number, number] },
    ],
    []
  );

  useEffect(() => {
    return () => {
      textures.wood.dispose();
      textures.travertine.dispose();
      textures.glow.dispose();
      archGeometry.dispose();
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [textures, archGeometry, materials]);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();
    const scrollP = scrollProgressRef?.current ?? 0;

    if (particlesRef.current) {
      particlesRef.current.rotation.y += dt * 0.025 + scrollP * 0.002;
      particlesRef.current.position.y = Math.sin(t * 0.4) * 0.12;
    }
    if (waterRef.current) {
      waterRef.current.position.y = -0.35 + Math.sin(t * 0.9) * 0.014;
    }
    if (spireCrownRef.current) {
      const baseIntensity = atmosphere === 'sunset' ? 0.65 : 1.15;
      const pulse = baseIntensity + Math.sin(t * 1.1 + scrollP * 4.0) * 0.25;
      materials.spireWindowMat.emissiveIntensity = pulse;
    }
  });

  return (
    <group>
      {/* Main Terrace Deck Floor */}
      <mesh
        position={[0, -0.05, 1.2]}
        receiveShadow
        material={materials.woodMat}
      >
        <boxGeometry args={[15, 0.12, 10.5]} />
      </mesh>

      {/* Travertine Promenade Trim */}
      <mesh
        position={[0, 0.02, -3.95]}
        receiveShadow
        material={materials.travertineMat}
      >
        <boxGeometry args={[15.2, 0.12, 0.5]} />
      </mesh>

      {/* Glass & Brass Terrace Balustrade */}
      <group position={[0, 0.55, -3.95]}>
        <mesh position={[0, 0.44, 0]} material={materials.brassMat}>
          <boxGeometry args={[14.8, 0.05, 0.07]} />
        </mesh>
        <mesh position={[0, 0.0, 0]} material={materials.glassMat}>
          <boxGeometry args={[14.6, 0.84, 0.03]} />
        </mesh>
        {[-6, -3, 0, 3, 6].map((x) => (
          <mesh key={x} position={[x, 0.0, 0]} material={materials.brassMat}>
            <boxGeometry args={[0.06, 0.92, 0.07]} />
          </mesh>
        ))}
      </group>

      {/* Souk-inspired Arched Colonnade on Left Flank */}
      <group position={[-5.3, 1.8, -0.2]} rotation={[0, Math.PI / 2, 0]}>
        {[-2.8, 0, 2.8].map((offsetX, idx) => (
          <mesh
            key={idx}
            geometry={archGeometry}
            material={materials.travertineMat}
            position={[offsetX, 0, 0]}
            castShadow
            receiveShadow
          />
        ))}
      </group>

      {/* Interior Overhead Canopy when in Interior Mode */}
      {mode === 'interior' && (
        <mesh position={[0, 4.1, 1.0]} material={materials.woodMat}>
          <boxGeometry args={[15, 0.2, 10.5]} />
        </mesh>
      )}

      {/* Dining Table Ensemble */}
      <DiningTableAssembly
        position={[-2.4, 0.01, 1.6]}
        rotationY={0.25}
        woodMat={materials.woodMat}
        brassMat={materials.brassMat}
        glassMat={materials.glassMat}
        ivoryMat={materials.ivoryMat}
        emberMat={materials.emberMat}
      />
      <DiningTableAssembly
        position={[3.2, 0.01, -1.95]}
        rotationY={-0.42}
        woodMat={materials.woodMat}
        brassMat={materials.brassMat}
        glassMat={materials.glassMat}
        ivoryMat={materials.ivoryMat}
        emberMat={materials.emberMat}
      />
      <DiningTableAssembly
        position={[-0.25, 0.01, -1.85]}
        rotationY={0.12}
        woodMat={materials.woodMat}
        brassMat={materials.brassMat}
        glassMat={materials.glassMat}
        ivoryMat={materials.ivoryMat}
        emberMat={materials.emberMat}
      />
      <DiningTableAssembly
        position={[-2.9, 0.01, -1.9]}
        rotationY={0.6}
        woodMat={materials.woodMat}
        brassMat={materials.brassMat}
        glassMat={materials.glassMat}
        ivoryMat={materials.ivoryMat}
        emberMat={materials.emberMat}
      />

      {/* Signature Chef Showcase Pedestal with Rotating 3D Dish & Scroll-Animated Lifting Cloche */}
      <CulinaryCenterpiece
        position={[1.65, 0.01, 0.25]}
        scrollProgressRef={scrollProgressRef}
        reducedMotion={reducedMotion}
        isSoftwareGl={isSoftwareGl}
        woodMat={materials.woodMat}
        brassMat={materials.brassMat}
      />

      {/* Waterfront Basin */}
      <mesh
        ref={waterRef}
        position={[0, -0.35, -14]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={materials.waterMat}
      >
        <planeGeometry args={[64, 24]} />
      </mesh>

      {/* Choreographed 3D Dubai Fountain Jets */}
      <DubaiFountain
        atmosphere={atmosphere}
        reducedMotion={reducedMotion}
        isSoftwareGl={isSoftwareGl}
        scrollProgressRef={scrollProgressRef}
      />

      {/* Distant Downtown Skyline Silhouettes & Central Spire */}
      <group position={[0, -0.4, 0]}>
        {skylineTowers.map((tower, idx) => (
          <group key={idx} position={tower.pos}>
            <mesh material={materials.skylineMat}>
              <boxGeometry args={tower.size} />
            </mesh>
            {/* Illuminated architectural crown */}
            <mesh
              position={[0, tower.size[1] / 2 - 0.35, 0]}
              material={materials.spireWindowMat}
            >
              <boxGeometry args={[tower.size[0] + 0.05, 0.14, tower.size[2] + 0.05]} />
            </mesh>
          </group>
        ))}

        {/* Multi-Tiered Central Architectural Spire */}
        <group ref={spireCrownRef} position={[0, 0, -27]}>
          <mesh position={[0, 4.0, 0]} material={materials.skylineMat}>
            <cylinderGeometry args={[1.3, 1.85, 8, 6]} />
          </mesh>
          <mesh position={[0, 9.5, 0]} material={materials.skylineMat}>
            <cylinderGeometry args={[0.85, 1.25, 4.5, 6]} />
          </mesh>
          <mesh position={[0, 13.5, 0]} material={materials.skylineMat}>
            <cylinderGeometry args={[0.45, 0.8, 4.2, 6]} />
          </mesh>
          <mesh position={[0, 17.5, 0]} material={materials.spireWindowMat}>
            <coneGeometry args={[0.32, 4.6, 6]} />
          </mesh>
          {/* Glowing spire tiers */}
          {[3.5, 7.6, 11.4, 15.2].map((y, idx) => (
            <mesh key={idx} position={[0, y, 0]} material={materials.spireWindowMat}>
              <torusGeometry args={[1.45 - idx * 0.28, 0.04, 8, 24]} />
            </mesh>
          ))}
        </group>
      </group>

      {/* Floating Warm Atmospheric Embers */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[particlePositions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          map={textures.glow}
          size={0.14}
          transparent
          opacity={0.78}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Optional Interactive Exploration Hotspots */}
      {showHotspots &&
        EXPERIENCE_HOTSPOTS.map((hs) => {
          const isSelected = activeHotspotId === hs.id;
          return (
            <group
              key={hs.id}
              position={hs.position}
              onClick={(e) => {
                e.stopPropagation();
                onSelectHotspot?.(hs);
              }}
            >
              <mesh>
                <sphereGeometry args={[isSelected ? 0.2 : 0.14, 16, 16]} />
                <meshStandardMaterial
                  color={isSelected ? '#F3EBDD' : '#C4A46A'}
                  emissive="#C4A46A"
                  emissiveIntensity={isSelected ? 2.4 : 1.4}
                />
              </mesh>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <ringGeometry args={[0.24, 0.3, 24]} />
                <meshBasicMaterial
                  color="#C4A46A"
                  side={THREE.DoubleSide}
                  transparent
                  opacity={isSelected ? 0.95 : 0.55}
                />
              </mesh>
            </group>
          );
        })}
    </group>
  );
};
