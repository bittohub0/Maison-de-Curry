import React, { Component, Suspense, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { LoadingFallback, WebGLStaticFallback } from './LoadingFallback';
import {
  detectSoftwareWebGL,
  detectWebGLSupport,
  usePrefersReducedMotion,
} from './webglUtils';

interface CanvasErrorBoundaryProps {
  fallback: React.ReactNode;
  children: React.ReactNode;
}

interface CanvasErrorBoundaryState {
  hasError: boolean;
}

class CanvasErrorBoundary extends Component<
  CanvasErrorBoundaryProps,
  CanvasErrorBoundaryState
> {
  constructor(props: CanvasErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): CanvasErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export interface SceneCanvasProps {
  className?: string;
  fallbackImage?: string;
  fallbackAlt?: string;
  children: (ctx: { isSoftwareGl: boolean; reducedMotion: boolean }) => React.ReactNode;
}

export const SceneCanvas: React.FC<SceneCanvasProps> = ({
  className = 'w-full h-full',
  fallbackImage,
  fallbackAlt,
  children,
}) => {
  const [webGLAvailable, setWebGLAvailable] = useState(true);
  const [isSoftwareGl, setIsSoftwareGl] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const supported = detectWebGLSupport();
    setWebGLAvailable(supported);
    if (supported) {
      setIsSoftwareGl(detectSoftwareWebGL());
    }
    if (typeof window !== 'undefined') {
      setIsMobileViewport(window.innerWidth < 768);
    }
  }, []);

  if (!webGLAvailable || contextLost) {
    return (
      <div className={className}>
        <WebGLStaticFallback imageSrc={fallbackImage} alt={fallbackAlt} />
      </div>
    );
  }

  return (
    <div className={className}>
      <CanvasErrorBoundary
        fallback={<WebGLStaticFallback imageSrc={fallbackImage} alt={fallbackAlt} />}
      >
        <Suspense fallback={<LoadingFallback imageSrc={fallbackImage} />}>
          <Canvas
            shadows={!isSoftwareGl}
            dpr={isSoftwareGl ? 1 : isMobileViewport ? [1, 1.4] : [1, 1.5]}
            camera={{ fov: 44, near: 0.1, far: 120, position: [0.4, 2.85, 8.6] }}
            gl={{
              antialias: !isSoftwareGl,
              powerPreference: 'high-performance',
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.08,
            }}
            onCreated={({ gl }) => {
              gl.outputColorSpace = THREE.SRGBColorSpace;
              const canvas = gl.domElement;
              const onLost = (e: Event) => {
                e.preventDefault();
                setContextLost(true);
              };
              const onRestored = () => {
                setContextLost(false);
              };
              canvas.addEventListener('webglcontextlost', onLost, false);
              canvas.addEventListener('webglcontextrestored', onRestored, false);
            }}
          >
            {children({ isSoftwareGl, reducedMotion })}
          </Canvas>
        </Suspense>
      </CanvasErrorBoundary>
    </div>
  );
};
