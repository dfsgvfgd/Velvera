import type { ActiveSkillId, BladeStyleId, VelveraSkinTheme } from '../game/types';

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

export const VELVERA_LOCOMOTION_SHEET_PATH = './assets/velvera/locomotion_sheet.png';
export const VELVERA_LOCOMOTION_CELL_W = 360;
export const VELVERA_LOCOMOTION_CELL_H = 300;
export const VELVERA_WALK_FRAME_COUNT = 6;
export const VELVERA_RUN_FRAME_COUNT = 8;
export const VELVERA_WALK_STRIDE_PX = 16;
export const VELVERA_RUN_STRIDE_PX = 21;
export const VELVERA_WALK_SPEED = 205;
export const VELVERA_RUN_SPEED = 365;
export const VELVERA_LOBBY_RUN_HOLD_SEC = 0.85;
export const VELVERA_RUN_SPEED_THRESHOLD = 225;

export const VELVERA_SKILL_ICON_PATHS: Partial<Record<ActiveSkillId, string>> = {
  phantom_blink: './assets/velvera/skill_demon_step.png',
  abyssal_crescent: './assets/velvera/skill_twin_slash.png',
  void_tempest: './assets/velvera/skill_vortex.png',
  demon_eclipse: './assets/velvera/skill_dark_surge.png',
  soul_rend: './assets/velvera/skill_abyssal_shield.png',
};

export function resolveVelveraIconSkinTheme(bladeStyle?: BladeStyleId): VelveraSkinTheme {
  switch (bladeStyle) {
    case 'amethyst_crescent':
      return 'soulfire';
    case 'obsidian_claw':
      return 'thundersoul';
    case 'eclipse_edge':
      return 'crimson_thorn';
    case 'starfall_reaver':
      return 'starfall';
    case 'abyss_fang':
    default:
      return 'abyss';
  }
}

export function getVelveraSkillAccentHex(
  skillId: ActiveSkillId,
  bladeStyle?: BladeStyleId,
  fallbackHex = '#C084FC'
): string {
  if (!(skillId in VELVERA_SKILL_ICON_PATHS)) return fallbackHex;
  switch (resolveVelveraIconSkinTheme(bladeStyle)) {
    case 'soulfire':
      return '#38BDF8';
    case 'thundersoul':
      return '#FACC15';
    case 'crimson_thorn':
      return '#F43F5E';
    case 'starfall':
      return '#22D3EE';
    case 'abyss':
    default:
      return fallbackHex;
  }
}

export function getVelveraPoseKey(frame: string): VelveraPoseKey {
  if (frame === 'jump' || frame === 'fall') return 'jump';
  if (frame.startsWith('walk') || frame.startsWith('run') || frame === 'dash') {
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

export function getVelveraLocomotionCell(frame: string): { row: 0 | 1; col: number } | null {
  if (frame.startsWith('walk')) {
    const idx = Math.max(0, Math.min(VELVERA_WALK_FRAME_COUNT - 1, Number(frame.slice(4)) || 0));
    return { row: 0, col: idx };
  }
  if (frame.startsWith('run')) {
    const idx = Math.max(0, Math.min(VELVERA_RUN_FRAME_COUNT - 1, Number(frame.slice(3)) || 0));
    return { row: 1, col: idx };
  }
  if (frame === 'dash') {
    return { row: 1, col: 2 };
  }
  return null;
}

export function getVelveraTargetMoveSpeed(
  mode: 'lobby' | 'playing',
  dir: -1 | 0 | 1,
  lobbyMoveHoldSec: number,
  moveSpeedMult: number,
  overdriveMoveMult: number
): number {
  if (dir === 0) return 0;
  if (mode === 'lobby' && lobbyMoveHoldSec < VELVERA_LOBBY_RUN_HOLD_SEC) {
    return dir * VELVERA_WALK_SPEED * moveSpeedMult;
  }
  return dir * VELVERA_RUN_SPEED * moveSpeedMult * overdriveMoveMult;
}

export function resolveVelveraMoveFrame(
  absPvx: number,
  walkDist: number,
  runDist: number
): `walk${0 | 1 | 2 | 3 | 4 | 5}` | `run${0 | 1 | 2 | 3 | 4 | 5 | 6 | 7}` {
  if (absPvx <= VELVERA_RUN_SPEED_THRESHOLD) {
    const step = (Math.floor(Math.max(0, walkDist) / VELVERA_WALK_STRIDE_PX) % VELVERA_WALK_FRAME_COUNT) as
      | 0
      | 1
      | 2
      | 3
      | 4
      | 5;
    return `walk${step}`;
  }
  const step = (Math.floor(Math.max(0, runDist) / VELVERA_RUN_STRIDE_PX) % VELVERA_RUN_FRAME_COUNT) as
    | 0
    | 1
    | 2
    | 3
    | 4
    | 5
    | 6
    | 7;
  return `run${step}`;
}

const poseImages = new Map<VelveraPoseKey, HTMLImageElement>();
let locomotionSheetImage: HTMLImageElement | null = null;
let dualBladesImage: HTMLImageElement | null = null;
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
  const sheet = new Image();
  sheet.crossOrigin = 'anonymous';
  sheet.onload = () => notifyReady();
  sheet.src = VELVERA_LOCOMOTION_SHEET_PATH;
  locomotionSheetImage = sheet;

  const blades = new Image();
  blades.crossOrigin = 'anonymous';
  blades.onload = () => notifyReady();
  blades.src = VELVERA_DUAL_BLADES_ART_PATH;
  dualBladesImage = blades;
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

export function getLoadedVelveraLocomotionSheet(): HTMLImageElement | null {
  if (typeof Image === 'undefined') return null;
  if (!preloadStarted) {
    preloadVelveraImages();
  }
  if (locomotionSheetImage && locomotionSheetImage.complete && locomotionSheetImage.naturalWidth > 0) {
    return locomotionSheetImage;
  }
  return null;
}

export function getLoadedVelveraDualBladesImage(): HTMLImageElement | null {
  if (typeof Image === 'undefined') return null;
  if (!preloadStarted) {
    preloadVelveraImages();
  }
  if (dualBladesImage && dualBladesImage.complete && dualBladesImage.naturalWidth > 0) {
    return dualBladesImage;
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
  if (!locomotionSheetImage || !locomotionSheetImage.complete || locomotionSheetImage.naturalWidth <= 0) {
    return false;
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
