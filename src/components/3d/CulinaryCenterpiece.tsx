import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { computeClocheLiftFactor } from './scrollChoreography';

interface CulinaryCenterpieceProps {
  position: [number, number, number];
  scrollProgressRef?: React.MutableRefObject<number>;
  reducedMotion?: boolean;
  isSoftwareGl?: boolean;
  woodMat: THREE.Material;
  brassMat: THREE.Material;
}

export const CulinaryCenterpiece: React.FC<CulinaryCenterpieceProps> = ({
  position,
  scrollProgressRef,
  reducedMotion = false,
  isSoftwareGl = false,
  woodMat,
  brassMat,
}) => {
  const plateGroupRef = useRef<THREE.Group>(null);
  const clocheRef = useRef<THREE.Group>(null);
  const spiceRingRef = useRef<THREE.Group>(null);
  const currentLiftRef = useRef(0);

  const geometries = useMemo(() => {
    // Organic coupe plate profile
    const platePoints = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.19, 0.0),
      new THREE.Vector2(0.24, 0.018),
      new THREE.Vector2(0.285, 0.055),
      new THREE.Vector2(0.295, 0.062),
      new THREE.Vector2(0.275, 0.068),
      new THREE.Vector2(0.21, 0.025),
      new THREE.Vector2(0.0, 0.02),
    ];
    const plateGeo = new THREE.LatheGeometry(platePoints, 40);

    // Smoked glass cloche dome profile (open bottom)
    const domePoints: THREE.Vector2[] = [];
    const steps = 16;
    const radius = 0.275;
    for (let i = 0; i <= steps; i++) {
      const angle = (i / steps) * (Math.PI / 2);
      const r = Math.cos(angle) * radius;
      const y = Math.sin(angle) * 0.26;
      domePoints.push(new THREE.Vector2(Math.max(r, 0.002), y));
    }
    const domeGeo = new THREE.LatheGeometry(domePoints, 40);

    return { plateGeo, domeGeo };
  }, []);

  const materials = useMemo(() => {
    const ceramicMat = new THREE.MeshPhysicalMaterial({
      color: '#F3EBDD',
      roughness: 0.25,
      metalness: 0.04,
      clearcoat: 0.65,
      clearcoatRoughness: 0.15,
    });
    const saffronRisottoMat = new THREE.MeshPhysicalMaterial({
      color: '#DFA03A',
      roughness: 0.42,
      metalness: 0.02,
      clearcoat: 0.45,
    });
    const lobsterGlazeMat = new THREE.MeshPhysicalMaterial({
      color: '#C24D27',
      roughness: 0.28,
      metalness: 0.08,
      clearcoat: 0.78,
      clearcoatRoughness: 0.12,
    });
    const curryReductionMat = new THREE.MeshPhysicalMaterial({
      color: '#B86A14',
      emissive: '#4A2404',
      emissiveIntensity: 0.35,
      roughness: 0.18,
      clearcoat: 0.9,
    });
    const herbMat = new THREE.MeshStandardMaterial({
      color: '#345836',
      roughness: 0.55,
      metalness: 0.05,
    });
    const smokedGlassMat = new THREE.MeshPhysicalMaterial({
      color: '#EBD9BE',
      roughness: 0.06,
      metalness: 0.05,
      transmission: isSoftwareGl ? 0 : 0.82,
      transparent: true,
      opacity: isSoftwareGl ? 0.35 : 0.92,
      ior: 1.48,
      thickness: 0.18,
      side: THREE.DoubleSide,
    });

    return {
      ceramicMat,
      saffronRisottoMat,
      lobsterGlazeMat,
      curryReductionMat,
      herbMat,
      smokedGlassMat,
    };
  }, [isSoftwareGl]);

  useEffect(() => {
    return () => {
      geometries.plateGeo.dispose();
      geometries.domeGeo.dispose();
      Object.values(materials).forEach((mat) => mat.dispose());
    };
  }, [geometries, materials]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();

    if (plateGroupRef.current && !reducedMotion) {
      plateGroupRef.current.rotation.y += dt * 0.32;
    }

    if (spiceRingRef.current && !reducedMotion) {
      spiceRingRef.current.rotation.y -= dt * 0.22;
      spiceRingRef.current.position.y = 0.98 + Math.sin(t * 1.4) * 0.015;
    }

    if (clocheRef.current) {
      const targetLift = reducedMotion
        ? 0.42
        : scrollProgressRef
        ? computeClocheLiftFactor(scrollProgressRef.current)
        : 0.35;

      currentLiftRef.current = reducedMotion
        ? targetLift
        : THREE.MathUtils.damp(currentLiftRef.current, targetLift, 4.5, dt);

      const lift = currentLiftRef.current;
      clocheRef.current.position.y = 0.03 + lift * 0.52;
      clocheRef.current.rotation.z = lift * 0.14;
      clocheRef.current.rotation.x = -lift * 0.08;
    }
  });

  return (
    <group position={position}>
      {/* Bespoke Chef Tasting Table Pedestal */}
      <mesh position={[0, 0.035, 0]} material={brassMat} receiveShadow>
        <cylinderGeometry args={[0.34, 0.4, 0.07, 28]} />
      </mesh>
      <mesh position={[0, 0.41, 0]} material={woodMat} castShadow>
        <cylinderGeometry args={[0.075, 0.095, 0.7, 20]} />
      </mesh>
      <mesh position={[0, 0.77, 0]} material={woodMat} castShadow receiveShadow>
        <cylinderGeometry args={[0.62, 0.58, 0.055, 36]} />
      </mesh>
      <mesh position={[0, 0.77, 0]} material={brassMat}>
        <torusGeometry args={[0.61, 0.016, 12, 48]} />
      </mesh>

      {/* Turned Brass Turntable Stage */}
      <group position={[0, 0.805, 0]}>
        <mesh position={[0, 0.015, 0]} material={brassMat} receiveShadow>
          <cylinderGeometry args={[0.34, 0.36, 0.03, 36]} />
        </mesh>

        {/* Rotating Dish Presentation */}
        <group ref={plateGroupRef} position={[0, 0.03, 0]}>
          {/* Hand-glazed ceramic stoneware coupe dish */}
          <mesh geometry={geometries.plateGeo} material={materials.ceramicMat} castShadow receiveShadow />

          {/* Golden saffron risotto bed */}
          <mesh position={[0, 0.034, 0]} material={materials.saffronRisottoMat} castShadow>
            <cylinderGeometry args={[0.145, 0.165, 0.032, 28]} />
          </mesh>
          <mesh position={[0, 0.052, 0]} scale={[1, 0.35, 1]} material={materials.saffronRisottoMat}>
            <sphereGeometry args={[0.135, 24, 16]} />
          </mesh>

          {/* Spiced lobster medallions arranged in a crescent */}
          {[0, 0.55, 1.1, 1.65].map((angle, idx) => (
            <mesh
              key={idx}
              position={[Math.cos(angle) * 0.068, 0.072, Math.sin(angle) * 0.068]}
              rotation={[0.32, -angle, 0.15]}
              scale={[1.2, 0.75, 0.9]}
              material={materials.lobsterGlazeMat}
              castShadow
            >
              <sphereGeometry args={[0.034, 16, 12]} />
            </mesh>
          ))}

          {/* Curry reduction glaze droplets around plate rim */}
          {[0.4, 1.4, 2.5, 3.6, 4.7, 5.6].map((angle, idx) => (
            <mesh
              key={idx}
              position={[Math.cos(angle) * 0.19, 0.026, Math.sin(angle) * 0.19]}
              scale={[1, 0.45, 1]}
              material={materials.curryReductionMat}
            >
              <sphereGeometry args={[0.015 + (idx % 2) * 0.005, 10, 10]} />
            </mesh>
          ))}

          {/* Fresh aromatic micro-herb leaves */}
          {[
            [0.02, 0.092, -0.02, 0.4],
            [-0.04, 0.088, 0.03, -0.5],
            [0.05, 0.085, 0.04, 0.8],
          ].map(([x, y, z, rot], idx) => (
            <mesh
              key={idx}
              position={[x, y, z]}
              rotation={[0.2, rot, 0.3]}
              scale={[1.4, 0.25, 0.7]}
              material={materials.herbMat}
            >
              <sphereGeometry args={[0.018, 10, 8]} />
            </mesh>
          ))}
        </group>

        {/* Scroll-Responsive Smoked Glass & Brass Dome Cloche */}
        <group ref={clocheRef} position={[0, 0.03, 0]}>
          <mesh geometry={geometries.domeGeo} material={materials.smokedGlassMat} />
          {/* Lower brass cloche band */}
          <mesh position={[0, 0.006, 0]} rotation={[Math.PI / 2, 0, 0]} material={brassMat}>
            <torusGeometry args={[0.275, 0.01, 10, 44]} />
          </mesh>
          {/* Turned top brass finial knob */}
          <mesh position={[0, 0.27, 0]} material={brassMat}>
            <cylinderGeometry args={[0.018, 0.024, 0.024, 16]} />
          </mesh>
          <mesh position={[0, 0.295, 0]} material={brassMat}>
            <sphereGeometry args={[0.026, 16, 16]} />
          </mesh>
        </group>
      </group>

      {/* Subtle orbiting champagne gold spice garnish sparks */}
      <group ref={spiceRingRef} position={[0, 0.98, 0]}>
        {[0, 1.57, 3.14, 4.71].map((angle, idx) => (
          <mesh
            key={idx}
            position={[Math.cos(angle) * 0.36, Math.sin(idx) * 0.04, Math.sin(angle) * 0.36]}
            material={materials.curryReductionMat}
          >
            <sphereGeometry args={[0.01, 8, 8]} />
          </mesh>
        ))}
      </group>
    </group>
  );
};
