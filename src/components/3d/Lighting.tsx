import React, { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

interface LightingProps {
  mode?: 'terrace' | 'interior';
  atmosphere?: 'sunset' | 'night';
  isSoftwareGl?: boolean;
  scrollProgressRef?: React.MutableRefObject<number>;
  reducedMotion?: boolean;
}

const _sunsetBg = new THREE.Color('#271711');
const _nightBg = new THREE.Color('#120E0B');
const _interiorBg = new THREE.Color('#17130F');
const _sunsetHemiSky = new THREE.Color('#F29E68');
const _nightHemiSky = new THREE.Color('#7084A6');
const _sunsetKeyColor = new THREE.Color('#FFC689');
const _nightKeyColor = new THREE.Color('#F6DFB6');
const _curBg = new THREE.Color('#120E0B');

export const Lighting: React.FC<LightingProps> = ({
  mode = 'terrace',
  atmosphere = 'night',
  isSoftwareGl = false,
  scrollProgressRef,
  reducedMotion = false,
}) => {
  const { gl, scene } = useThree();
  const lanternLeftRef = useRef<THREE.PointLight>(null);
  const lanternRightRef = useRef<THREE.PointLight>(null);
  const dishSpotlightRef = useRef<THREE.PointLight>(null);
  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight>(null);
  const fogRef = useRef<THREE.FogExp2>(null);
  const bgRef = useRef<THREE.Color>(null);

  useEffect(() => {
    const pmremGenerator = new THREE.PMREMGenerator(gl);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity =
      mode === 'interior' ? 0.68 : atmosphere === 'sunset' ? 0.72 : 0.52;

    return () => {
      scene.environment = null;
      envTarget.dispose();
      roomEnv.dispose();
      pmremGenerator.dispose();
    };
  }, [gl, scene, mode, atmosphere]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = scrollProgressRef ? THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1) : 0;
    const isSunset = atmosphere === 'sunset' && mode === 'terrace';

    const targetBg =
      mode === 'interior' ? _interiorBg : isSunset ? _sunsetBg : _nightBg;
    _curBg.lerp(targetBg, reducedMotion ? 1 : Math.min(1, dt * 3.5));

    if (bgRef.current) {
      bgRef.current.copy(_curBg);
    }
    if (fogRef.current) {
      fogRef.current.color.copy(_curBg);
      const skylineClear =
        scrollProgressRef && !reducedMotion && p > 0.46 && p < 0.76
          ? Math.sin(THREE.MathUtils.clamp((p - 0.46) / 0.3, 0, 1) * Math.PI)
          : 0;
      const baseFog = mode === 'interior' ? 0.032 : isSunset ? 0.019 : 0.024;
      fogRef.current.density = THREE.MathUtils.damp(
        fogRef.current.density,
        baseFog - skylineClear * 0.007,
        3.5,
        dt
      );
    }

    if (hemiLightRef.current) {
      hemiLightRef.current.color.lerp(
        isSunset ? _sunsetHemiSky : _nightHemiSky,
        reducedMotion ? 1 : Math.min(1, dt * 3.5)
      );
      hemiLightRef.current.intensity = THREE.MathUtils.damp(
        hemiLightRef.current.intensity,
        isSunset ? 0.85 : 0.48,
        3.5,
        dt
      );
    }

    if (keyLightRef.current) {
      keyLightRef.current.color.lerp(
        isSunset ? _sunsetKeyColor : _nightKeyColor,
        reducedMotion ? 1 : Math.min(1, dt * 3.5)
      );
      const targetKeyIntensity =
        mode === 'interior' ? 1.1 : isSunset ? 2.05 : 1.35;
      keyLightRef.current.intensity = THREE.MathUtils.damp(
        keyLightRef.current.intensity,
        targetKeyIntensity,
        3.5,
        dt
      );
      const tx = isSunset ? 13 : 9;
      const ty = isSunset ? 7.2 : 14;
      const tz = isSunset ? -16 : 7;
      keyLightRef.current.position.x = THREE.MathUtils.damp(
        keyLightRef.current.position.x,
        tx,
        3.0,
        dt
      );
      keyLightRef.current.position.y = THREE.MathUtils.damp(
        keyLightRef.current.position.y,
        ty,
        3.0,
        dt
      );
      keyLightRef.current.position.z = THREE.MathUtils.damp(
        keyLightRef.current.position.z,
        tz,
        3.0,
        dt
      );
    }

    if (!scrollProgressRef || reducedMotion) return;

    const colonnadeWarmth =
      p > 0.08 && p < 0.36
        ? Math.sin(THREE.MathUtils.clamp((p - 0.08) / 0.28, 0, 1) * Math.PI)
        : 0;
    const dishFocus =
      p > 0.24 && p < 0.55
        ? Math.sin(THREE.MathUtils.clamp((p - 0.24) / 0.31, 0, 1) * Math.PI)
        : 0;

    if (lanternLeftRef.current) {
      lanternLeftRef.current.intensity = THREE.MathUtils.damp(
        lanternLeftRef.current.intensity,
        (isSunset ? 2.4 : 3.2) + colonnadeWarmth * 2.4,
        4.0,
        dt
      );
    }
    if (lanternRightRef.current) {
      lanternRightRef.current.intensity = THREE.MathUtils.damp(
        lanternRightRef.current.intensity,
        (isSunset ? 2.2 : 3.0) + dishFocus * 1.4,
        4.0,
        dt
      );
    }
    if (dishSpotlightRef.current) {
      dishSpotlightRef.current.intensity = THREE.MathUtils.damp(
        dishSpotlightRef.current.intensity,
        1.8 + dishFocus * 4.2,
        4.5,
        dt
      );
    }
  });

  const initialFog =
    mode === 'interior' ? '#17130F' : atmosphere === 'sunset' ? '#271711' : '#120E0B';

  return (
    <>
      <color ref={bgRef} attach="background" args={[initialFog]} />
      <fogExp2
        ref={fogRef}
        attach="fog"
        args={[initialFog, mode === 'terrace' ? 0.024 : 0.032]}
      />

      {/* Cool twilight / Golden Sunset sky fill */}
      <hemisphereLight
        ref={hemiLightRef}
        args={[atmosphere === 'sunset' ? '#F29E68' : '#7084A6', '#1A140F', 0.52]}
      />

      {/* Primary Key Directional Light (single shadow caster) */}
      <directionalLight
        ref={keyLightRef}
        position={[9, 14, 7]}
        intensity={mode === 'terrace' ? 1.35 : 1.1}
        color="#F6DFB6"
        castShadow={!isSoftwareGl}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={38}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
        shadow-bias={-0.0005}
        shadow-normalBias={0.02}
      />

      {/* Rim / City Skyline Cool Fill */}
      <directionalLight
        position={[-10, 6, -14]}
        intensity={atmosphere === 'sunset' ? 0.72 : 0.55}
        color={atmosphere === 'sunset' ? '#F4A66C' : '#7EA1C4'}
      />

      {/* Warm dining lantern fills */}
      <pointLight
        ref={lanternLeftRef}
        position={[-3.2, 2.2, 1.5]}
        intensity={3.2}
        distance={11}
        decay={2}
        color="#E6B265"
      />
      <pointLight
        ref={lanternRightRef}
        position={[3.4, 2.2, 0.8]}
        intensity={3.0}
        distance={11}
        decay={2}
        color="#E6B265"
      />
      <pointLight
        ref={dishSpotlightRef}
        position={[1.65, 2.35, 0.25]}
        intensity={1.8}
        distance={8}
        decay={2}
        color="#FFE0A3"
      />
      <pointLight
        position={[0, 3.6, -2.5]}
        intensity={2.4}
        distance={14}
        decay={2}
        color="#C4A46A"
      />
    </>
  );
};
