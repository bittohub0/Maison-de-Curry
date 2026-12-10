import React, { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  cameraPositionCurve,
  cameraTargetCurve,
  sampleCameraFov,
} from './scrollChoreography';

export type CameraPresetKey = 'overview' | 'terrace' | 'lounge' | 'skyline';

export interface CameraPreset {
  position: [number, number, number];
  target: [number, number, number];
}

export const CAMERA_PRESETS: Record<CameraPresetKey, CameraPreset> = {
  overview: {
    position: [0.4, 2.85, 8.6],
    target: [0, 1.45, -6.0],
  },
  terrace: {
    position: [3.2, 2.1, 5.4],
    target: [-0.8, 1.1, -2.2],
  },
  lounge: {
    position: [-3.9, 2.0, 4.2],
    target: [-2.4, 1.35, -1.5],
  },
  skyline: {
    position: [0.0, 3.3, 4.8],
    target: [0, 3.4, -22.0],
  },
};

interface CameraControllerProps {
  preset?: CameraPresetKey;
  scrollProgress?: number;
  scrollProgressRef?: React.MutableRefObject<number>;
  enablePointerParallax?: boolean;
  reducedMotion?: boolean;
}

const _desiredPos = new THREE.Vector3();
const _desiredTarget = new THREE.Vector3();
const _curvePos = new THREE.Vector3();
const _curveTarget = new THREE.Vector3();
const _currentTarget = new THREE.Vector3(0, 1.45, -6.0);

export const CameraController: React.FC<CameraControllerProps> = ({
  preset = 'overview',
  scrollProgress = 0,
  scrollProgressRef,
  enablePointerParallax = true,
  reducedMotion = false,
}) => {
  const { camera } = useThree();
  const pointerRef = useRef({ x: 0, y: 0 });
  const initializedRef = useRef(false);
  const isMobileRef = useRef(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      isMobileRef.current = window.innerWidth < 768;
    }
    if (!enablePointerParallax || reducedMotion) return;
    const handlePointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      pointerRef.current.x = THREE.MathUtils.clamp(nx, -1, 1);
      pointerRef.current.y = THREE.MathUtils.clamp(ny, -1, 1);
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, [enablePointerParallax, reducedMotion]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const parallaxScale = isMobileRef.current ? 0.22 : 0.55;
    const parallaxX =
      enablePointerParallax && !reducedMotion
        ? pointerRef.current.x * parallaxScale
        : 0;
    const parallaxY =
      enablePointerParallax && !reducedMotion
        ? -pointerRef.current.y * (parallaxScale * 0.45)
        : 0;

    if (scrollProgressRef) {
      // Multi-act continuous flythrough driven by ScrollTrigger ref
      const rawP = reducedMotion ? 0 : THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1);
      cameraPositionCurve.getPointAt(rawP, _curvePos);
      cameraTargetCurve.getPointAt(rawP, _curveTarget);

      _desiredPos.set(
        _curvePos.x + parallaxX,
        _curvePos.y + parallaxY,
        _curvePos.z
      );
      _desiredTarget.set(
        _curveTarget.x + parallaxX * 0.35,
        _curveTarget.y + parallaxY * 0.25,
        _curveTarget.z
      );

      const perspectiveCam = camera as THREE.PerspectiveCamera;
      if (typeof perspectiveCam.fov === 'number') {
        const targetFov = reducedMotion ? 44 : sampleCameraFov(rawP);
        if (!initializedRef.current || reducedMotion) {
          perspectiveCam.fov = targetFov;
          perspectiveCam.updateProjectionMatrix();
        } else {
          const nextFov = THREE.MathUtils.damp(perspectiveCam.fov, targetFov, 4.2, dt);
          if (Math.abs(nextFov - perspectiveCam.fov) > 0.005) {
            perspectiveCam.fov = nextFov;
            perspectiveCam.updateProjectionMatrix();
          }
        }
      }
    } else {
      // Discrete preset mode (used on Experience Explorer)
      const activePreset = CAMERA_PRESETS[preset] || CAMERA_PRESETS.overview;
      const scrollOffsetZ = reducedMotion ? 0 : scrollProgress * -2.1;
      const scrollOffsetY = reducedMotion ? 0 : scrollProgress * 0.55;

      _desiredPos.set(
        activePreset.position[0] + parallaxX,
        activePreset.position[1] + parallaxY + scrollOffsetY,
        activePreset.position[2] + scrollOffsetZ
      );

      _desiredTarget.set(
        activePreset.target[0] + parallaxX * 0.3,
        activePreset.target[1] + parallaxY * 0.2,
        activePreset.target[2]
      );
    }

    if (!initializedRef.current || reducedMotion) {
      camera.position.copy(_desiredPos);
      _currentTarget.copy(_desiredTarget);
      camera.lookAt(_currentTarget);
      initializedRef.current = true;
      return;
    }

    const lambda = scrollProgressRef ? 4.8 : 3.2;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, _desiredPos.x, lambda, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, _desiredPos.y, lambda, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, _desiredPos.z, lambda, dt);

    _currentTarget.x = THREE.MathUtils.damp(_currentTarget.x, _desiredTarget.x, lambda, dt);
    _currentTarget.y = THREE.MathUtils.damp(_currentTarget.y, _desiredTarget.y, lambda, dt);
    _currentTarget.z = THREE.MathUtils.damp(_currentTarget.z, _desiredTarget.z, lambda, dt);

    camera.lookAt(_currentTarget);
  });

  return null;
};
