import type { ActiveSkillId } from '../game/types';

export type VelveraPoseKey = 'idle' | 'run' | 'jump' | 'lunge' | 'sweep';

export const VELVERA_PORTRAIT_PATH = './assets/velvera/portrait.png';
export const VELVERA_DUAL_BLADES_ART_PATH = './assets/velvera/dual_blades_angled.png';
export const VELVERA_DUAL_BLADES_HORIZ_PATH = './assets/velvera/dual_blades_horiz.png';

export const VELVERA_POSE_PATHS: Record<VelveraPoseKey, string> = {
  idle: './assets/velvera/pose_idle.png',
  run: './assets/velvera/pose_run.png',
  jump: './assets/velvera/pose_jump.png',
  lunge: './assets/velvera/pose_lunge.png',
  sweep: './assets/velvera/pose_sweep.png',
};

export const VELVERA_SKILL_ICON_PATHS: Partial<Record<ActiveSkillId, string>> = {
  phantom_blink: './assets/velvera/skill_demon_step.png',
  abyssal_crescent: './assets/velvera/skill_twin_slash.png',
  void_tempest: './assets/velvera/skill_vortex.png',
  demon_eclipse: './assets/velvera/skill_dark_surge.png',
  soul_rend: './assets/velvera/skill_abyssal_shield.png',
};

export function getVelveraPoseKey(frame: string): VelveraPoseKey {
  if (frame === 'jump' || frame === 'fall') return 'jump';
  if (frame.startsWith('run') || frame === 'dash') {
    return 'run';
  }
  if (frame === 'slash1') return 'lunge';
  if (frame === 'slash2' || frame === 'slash3' || frame === 'cast') return 'sweep';
  if (frame.startsWith('slash_seq_')) {
    const idx = Number(frame.slice(10)) || 0;
    return idx <= 4 ? 'lunge' : 'sweep';
  }
  return 'idle';
}

const poseImages = new Map<VelveraPoseKey, HTMLImageElement>();
const readyListeners = new Set<() => void>();
let preloadStarted = false;

function notifyReady(): void {
  for (const cb of readyListeners) {
    try {
      cb();
    } catch {
      // Ignore UI unmount callback races
    }
  }
}

export function preloadVelveraImages(): void {
  if (preloadStarted || typeof Image === 'undefined') return;
  preloadStarted = true;
  (Object.keys(VELVERA_POSE_PATHS) as VelveraPoseKey[]).forEach((key) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => notifyReady();
    img.src = VELVERA_POSE_PATHS[key];
    poseImages.set(key, img);
  });
}

export function getLoadedVelveraPoseImage(key: VelveraPoseKey): HTMLImageElement | null {
  if (typeof Image === 'undefined') return null;
  if (!preloadStarted) {
    preloadVelveraImages();
  }
  const img = poseImages.get(key);
  if (img && img.complete && img.naturalWidth > 0) {
    return img;
  }
  return null;
}

export function areVelveraPosesLoaded(): boolean {
  if (typeof Image === 'undefined') return false;
  if (!preloadStarted) preloadVelveraImages();
  for (const key of Object.keys(VELVERA_POSE_PATHS) as VelveraPoseKey[]) {
    const img = poseImages.get(key);
    if (!img || !img.complete || img.naturalWidth <= 0) return false;
  }
  return true;
}

export function subscribeVelveraAssetsReady(cb: () => void): () => void {
  readyListeners.add(cb);
  if (typeof Image !== 'undefined' && !preloadStarted) {
    preloadVelveraImages();
  }
  if (areVelveraPosesLoaded()) {
    cb();
  }
  return () => {
    readyListeners.delete(cb);
  };
}
