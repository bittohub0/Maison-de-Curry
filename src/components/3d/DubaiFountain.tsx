import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createSoftGlowSprite } from './webglUtils';

interface DubaiFountainProps {
  atmosphere?: 'sunset' | 'night';
  reducedMotion?: boolean;
  isSoftwareGl?: boolean;
  scrollProgressRef?: React.MutableRefObject<number>;
}

const JET_COUNT = 34;

const _dummy = new THREE.Object3D();
const _sunsetColor = new THREE.Color('#FFCF91');
const _nightColor = new THREE.Color('#F3E3C3');
const _currentEmissive = new THREE.Color('#F3E3C3');

export const DubaiFountain: React.FC<DubaiFountainProps> = ({
  atmosphere = 'night',
  reducedMotion = false,
  isSoftwareGl = false,
  scrollProgressRef,
}) => {
  const instancedRef = useRef<THREE.InstancedMesh>(null);
  const mistRef = useRef<THREE.Points>(null);
  const fountainLightRef = useRef<THREE.PointLight>(null);

  const mistSprite = useMemo(() => createSoftGlowSprite(), []);

  const jetLayout = useMemo(() => {
    const items: { x: number; z: number; baseAmp: number; phase: number; speed: number }[] = [];
    for (let i = 0; i < JET_COUNT; i++) {
      const t = i / (JET_COUNT - 1);
      const x = (t - 0.5) * 22;
      const z = -11.5 - Math.cos((t - 0.5) * Math.PI) * 3.8;
      // Central cathedral crescendo spires + sweeping outer wing plumes
      const centerBell = Math.exp(-Math.pow((t - 0.5) * 4.4, 2));
      const wingBell =
        Math.exp(-Math.pow((t - 0.24) * 7.0, 2)) +
        Math.exp(-Math.pow((t - 0.76) * 7.0, 2));
      const baseAmp = 1.6 + centerBell * 5.4 + wingBell * 2.4;
      items.push({
        x,
        z,
        baseAmp,
        phase: Math.abs(t - 0.5) * 5.2,
        speed: 1.45 + (i % 3) * 0.22,
      });
    }
    return items;
  }, []);

  const mistPositions = useMemo(() => {
    const count = 84;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const t = (i % 28) / 27;
      arr[i * 3] = (t - 0.5) * 20 + Math.sin(i * 4.1) * 0.5;
      arr[i * 3 + 1] = 0.25 + ((i * 0.43) % 4.4);
      arr[i * 3 + 2] = -12.5 - Math.cos((t - 0.5) * Math.PI) * 3.5 + (i % 3 - 1) * 0.35;
    }
    return arr;
  }, []);

  const jetGeo = useMemo(() => new THREE.CylinderGeometry(0.055, 0.14, 1, 10), []);

  const jetMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#F3EBDD',
        emissive: '#F3E3C3',
        emissiveIntensity: 1.15,
        roughness: 0.14,
        metalness: 0.05,
        transparent: true,
        opacity: isSoftwareGl ? 0.55 : 0.78,
        depthWrite: false,
      }),
    [isSoftwareGl]
  );

  useEffect(() => {
    // Initialize static matrix bounds cleanly on mount
    if (instancedRef.current) {
      for (let i = 0; i < JET_COUNT; i++) {
        const j = jetLayout[i];
        const h = j.baseAmp * 0.72;
        _dummy.position.set(j.x, -0.35 + h * 0.5, j.z);
        _dummy.scale.set(1, h, 1);
        _dummy.rotation.set(0, 0, (j.x / 18) * 0.08);
        _dummy.updateMatrix();
        instancedRef.current.setMatrixAt(i, _dummy.matrix);
      }
      instancedRef.current.instanceMatrix.needsUpdate = true;
      instancedRef.current.computeBoundingSphere();
    }

    return () => {
      jetGeo.dispose();
      jetMat.dispose();
      mistSprite.dispose();
    };
  }, [jetGeo, jetMat, mistSprite, jetLayout]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();
    const scrollP = scrollProgressRef?.current ?? 0;

    // Atmosphere tint transition (sunset amber vs crisp night gold)
    const targetEmissive = atmosphere === 'sunset' ? _sunsetColor : _nightColor;
    _currentEmissive.lerp(targetEmissive, Math.min(1, dt * 4));
    jetMat.emissive.copy(_currentEmissive);
    jetMat.emissiveIntensity = THREE.MathUtils.damp(
      jetMat.emissiveIntensity,
      atmosphere === 'sunset' ? 0.75 : 1.32,
      4,
      dt
    );

    if (fountainLightRef.current) {
      const targetLight = atmosphere === 'sunset' ? 4.2 : 7.5;
      fountainLightRef.current.intensity = THREE.MathUtils.damp(
        fountainLightRef.current.intensity,
        targetLight + (scrollP > 0.45 && scrollP < 0.75 ? 2.5 : 0),
        3.5,
        dt
      );
      fountainLightRef.current.color.copy(_currentEmissive);
    }

    if (reducedMotion || !instancedRef.current) return;

    // Choreograph synchronized Dubai Fountain sweep + crescendo
    const showWave = 0.55 + 0.45 * Math.sin(t * 0.65 + scrollP * 2.8);
    for (let i = 0; i < JET_COUNT; i++) {
      const j = jetLayout[i];
      const ripple = 0.48 + 0.52 * Math.sin(t * j.speed - j.phase);
      const h = Math.max(0.45, j.baseAmp * (0.45 + 0.55 * ripple) * (0.72 + 0.35 * showWave));
      _dummy.position.set(j.x, -0.35 + h * 0.5, j.z);
      _dummy.scale.set(0.85 + ripple * 0.35, h, 0.85 + ripple * 0.35);
      _dummy.rotation.set(0, 0, (j.x / 18) * 0.1);
      _dummy.updateMatrix();
      instancedRef.current.setMatrixAt(i, _dummy.matrix);
    }
    instancedRef.current.instanceMatrix.needsUpdate = true;

    if (mistRef.current) {
      mistRef.current.position.y = Math.sin(t * 1.1) * 0.25 + showWave * 0.4;
    }
  });

  return (
    <group>
      <instancedMesh
        ref={instancedRef}
        args={[jetGeo, jetMat, JET_COUNT]}
        frustumCulled={false}
      />

      <pointLight
        ref={fountainLightRef}
        position={[0, 1.8, -13.5]}
        intensity={7.5}
        distance={26}
        decay={1.8}
        color="#F3E3C3"
      />

      <points ref={mistRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[mistPositions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          map={mistSprite}
          color={atmosphere === 'sunset' ? '#FFD7A3' : '#F3EBDD'}
          size={0.28}
          transparent
          opacity={0.42}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
};
