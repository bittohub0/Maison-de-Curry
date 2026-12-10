import * as THREE from 'three';

export interface ScrollChapter {
  id: string;
  index: number;
  label: string;
  subtitle: string;
  progressStart: number;
  progressEnd: number;
}

export const HOME_SCROLL_CHAPTERS: ScrollChapter[] = [
  {
    id: 'act-hero',
    index: 0,
    label: 'The Terrace',
    subtitle: 'Souk Al Bahar Arrival',
    progressStart: 0.0,
    progressEnd: 0.14,
  },
  {
    id: 'act-story',
    index: 1,
    label: 'Colonnade',
    subtitle: 'Culinary Philosophy',
    progressStart: 0.14,
    progressEnd: 0.31,
  },
  {
    id: 'act-kitchen',
    index: 2,
    label: 'Signature Dish',
    subtitle: 'Chef Showcase',
    progressStart: 0.31,
    progressEnd: 0.50,
  },
  {
    id: 'act-skyline',
    index: 3,
    label: 'Dubai Skyline',
    subtitle: 'Fountain Promenade',
    progressStart: 0.50,
    progressEnd: 0.68,
  },
  {
    id: 'act-private',
    index: 4,
    label: 'Private Salon',
    subtitle: 'Evenings & Hosting',
    progressStart: 0.68,
    progressEnd: 0.85,
  },
  {
    id: 'act-visit',
    index: 5,
    label: 'Downtown View',
    subtitle: 'Visit Us',
    progressStart: 0.85,
    progressEnd: 1.0,
  },
];

export function getChapterForProgress(progress: number): number {
  const clamped = THREE.MathUtils.clamp(progress, 0, 1);
  for (let i = HOME_SCROLL_CHAPTERS.length - 1; i >= 0; i--) {
    if (clamped >= HOME_SCROLL_CHAPTERS[i].progressStart) {
      return i;
    }
  }
  return 0;
}

// Spline waypoints mapped evenly across the 6 acts of HomePage
export const CAMERA_SPLINE_POSITIONS = [
  new THREE.Vector3(0.4, 2.85, 8.6),    // Act 0: Waterfront terrace arrival
  new THREE.Vector3(-3.35, 2.25, 3.85), // Act 1: Beneath Souk Al Bahar arched colonnade
  new THREE.Vector3(3.15, 1.88, 2.55),  // Act 2: Close orbit on Signature Culinary Centerpiece
  new THREE.Vector3(0.45, 1.98, -1.35), // Act 3: Waterfront balustrade facing Downtown Dubai
  new THREE.Vector3(-2.35, 3.05, 4.35), // Act 4: Elevated private dining candlelit sweep
  new THREE.Vector3(0.25, 4.35, 9.85),  // Act 5: High architectural finale over full promenade
];

export const CAMERA_SPLINE_TARGETS = [
  new THREE.Vector3(0.0, 1.5, -7.5),    // Act 0: Horizon & terrace tables
  new THREE.Vector3(-2.3, 1.65, -1.5),  // Act 1: Colonnade arches & lantern glow
  new THREE.Vector3(1.65, 1.05, 0.25),  // Act 2: Signature Dish & Lifting Cloche pedestal
  new THREE.Vector3(0.0, 2.45, -18.0),  // Act 3: Lagoon basin & multi-tiered Burj spire
  new THREE.Vector3(0.5, 1.3, -3.2),    // Act 4: Candlelit salon across the deck
  new THREE.Vector3(0.0, 2.0, -14.0),   // Act 5: Panoramic terrace + skyline silhouette
];

export const CAMERA_FOV_STOPS = [44, 43, 38, 46, 42, 45];

export const cameraPositionCurve = new THREE.CatmullRomCurve3(
  CAMERA_SPLINE_POSITIONS,
  false,
  'catmullrom',
  0.45
);

export const cameraTargetCurve = new THREE.CatmullRomCurve3(
  CAMERA_SPLINE_TARGETS,
  false,
  'catmullrom',
  0.45
);

export function sampleCameraFov(progress: number): number {
  const t = THREE.MathUtils.clamp(progress, 0, 1) * (CAMERA_FOV_STOPS.length - 1);
  const idx = Math.floor(t);
  const frac = t - idx;
  const a = CAMERA_FOV_STOPS[idx];
  const b = CAMERA_FOV_STOPS[Math.min(idx + 1, CAMERA_FOV_STOPS.length - 1)];
  return THREE.MathUtils.lerp(a, b, frac);
}

/**
 * Computes cloche lift amount (0 = closed, 1 = fully lifted & unveiled) peaking in Act 2 (Signature Dish).
 */
export function computeClocheLiftFactor(progress: number): number {
  // Ramp up between 0.22 -> 0.34, hold open through 0.48, close gently by 0.62
  if (progress <= 0.22 || progress >= 0.62) return 0;
  if (progress < 0.34) {
    return THREE.MathUtils.smoothstep(progress, 0.22, 0.34);
  }
  if (progress <= 0.48) {
    return 1;
  }
  return 1 - THREE.MathUtils.smoothstep(progress, 0.48, 0.62);
}
