import type { ActiveSkillId } from '../game/types';

export type LunaPoseKey = 'idle' | 'run' | 'jump' | 'slash' | 'special';

export const LUNA_PORTRAIT_PATH = './assets/luna/portrait.png';
export const LUNA_SCYTHE_ART_PATH = './assets/luna/scythe.png';
export const LUNA_SCYTHE_SLASH_ART_PATH = './assets/luna/scythe_slash.png';

export const LUNA_POSE_PATHS: Record<LunaPoseKey, string> = {
  idle: './assets/luna/pose_idle.png',
  run: './assets/luna/pose_run.png',
  jump: './assets/luna/pose_jump.png',
  slash: './assets/luna/pose_slash.png',
  special: './assets/luna/pose_special.png',
};

export const LUNA_SKILL_ICON_PATHS: Partial<Record<ActiveSkillId, string>> = {
  luna_soul_harvest: './assets/luna/skill_lifesteal.png',
  luna_umbral_rush: './assets/luna/skill_dash_tebas.png',
  luna_lunar_eclipse: './assets/luna/skill_gerhana.png',
  luna_phantom_scythe: './assets/luna/skill_shadow_strike.png',
  luna_abyssal_execution: './assets/luna/skill_dark_cloak.png',
};

export function getLunaPoseKey(frame: string): LunaPoseKey {
  if (frame === 'jump' || frame === 'fall') return 'jump';
  if (frame.startsWith('run') || frame === 'dash') {
    return 'run';
  }
  if (frame === 'slash1') return 'slash';
  if (frame === 'slash2' || frame === 'slash3' || frame === 'cast') return 'special';
  if (frame.startsWith('slash_seq_')) {
    const idx = Number(frame.slice(10)) || 0;
    return idx <= 4 ? 'slash' : 'special';
  }
  return 'idle';
}

const poseImages = new Map<LunaPoseKey, HTMLImageElement>();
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

export function preloadLunaImages(): void {
  if (preloadStarted || typeof Image === 'undefined') return;
  preloadStarted = true;
  (Object.keys(LUNA_POSE_PATHS) as LunaPoseKey[]).forEach((key) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => notifyReady();
    img.onerror = () => notifyReady();
    img.src = LUNA_POSE_PATHS[key];
    poseImages.set(key, img);
  });
}

export function getLoadedLunaPoseImage(key: LunaPoseKey): HTMLImageElement | null {
  if (typeof Image === 'undefined') return null;
  if (!preloadStarted) {
    preloadLunaImages();
  }
  const img = poseImages.get(key);
  if (img && img.complete && img.naturalWidth > 0) {
    return img;
  }
  return null;
}

export function areLunaPosesLoaded(): boolean {
  if (typeof Image === 'undefined') return false;
  if (!preloadStarted) preloadLunaImages();
  for (const key of Object.keys(LUNA_POSE_PATHS) as LunaPoseKey[]) {
    const img = poseImages.get(key);
    if (!img || !img.complete || img.naturalWidth <= 0) return false;
  }
  return true;
}

export function subscribeLunaAssetsReady(cb: () => void): () => void {
  readyListeners.add(cb);
  if (typeof Image !== 'undefined' && !preloadStarted) {
    preloadLunaImages();
  }
  if (areLunaPosesLoaded()) {
    cb();
  }
  return () => {
    readyListeners.delete(cb);
  };
}
