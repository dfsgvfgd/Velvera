import type { ActiveSkillId } from '../game/types';

export type SheetPoseKey = 'idle' | 'run' | 'jump' | 'slash' | 'special';

export const SERAPHINA_PORTRAIT_PATH = './assets/seraphina/portrait.png';
export const SERAPHINA_STAFF_ART_PATH = './assets/seraphina/staff.png';
export const SERAPHINA_MAGIC_WAVE_PATH = './assets/seraphina/magic_wave.png';

export const SERAPHINA_POSE_PATHS: Record<SheetPoseKey, string> = {
  idle: './assets/seraphina/pose_idle.png',
  run: './assets/seraphina/pose_run.png',
  jump: './assets/seraphina/pose_jump.png',
  slash: './assets/seraphina/pose_slash.png',
  special: './assets/seraphina/pose_special.png',
};

export const SERAPHINA_SKILL_ICON_PATHS: Partial<Record<ActiveSkillId, string>> = {
  witch_raven_arcana: './assets/seraphina/skill_stardust_blast.png',
  witch_void_vortex: './assets/seraphina/skill_blink.png',
  witch_starfall_meteor: './assets/seraphina/skill_meteor_call.png',
  witch_arcane_lightning: './assets/seraphina/skill_arcane_shield.png',
  witch_chrono_nova: './assets/seraphina/skill_celestial_nova.png',
};

export const LYRIA_PORTRAIT_PATH = './assets/lyria/portrait.png';
export const LYRIA_BOOK_ART_PATH = './assets/lyria/spell_book.png';
export const LYRIA_MAGIC_WAVE_PATH = './assets/lyria/magic_wave.png';

export const LYRIA_POSE_PATHS: Record<SheetPoseKey, string> = {
  idle: './assets/lyria/pose_idle.png',
  run: './assets/lyria/pose_run.png',
  jump: './assets/lyria/pose_jump.png',
  slash: './assets/lyria/pose_slash.png',
  special: './assets/lyria/pose_special.png',
};

export const LYRIA_SKILL_ICON_PATHS: Partial<Record<ActiveSkillId, string>> = {
  lyria_abyssal_light: './assets/lyria/skill_abyssal_light.png',
  lyria_dash_spell: './assets/lyria/skill_dash_spell.png',
  lyria_astral_vortex: './assets/lyria/skill_astral_vortex.png',
  lyria_dark_tome: './assets/lyria/skill_dark_tome.png',
  lyria_divine_shield: './assets/lyria/skill_divine_shield.png',
};

export const LYRA_PORTRAIT_PATH = './assets/lyra/portrait.png';
export const LYRA_CHI_AURA_PATH = './assets/lyra/chi_aura.png';
export const LYRA_CHI_WAVE_PATH = './assets/lyra/chi_wave.png';

export const LYRA_POSE_PATHS: Record<SheetPoseKey, string> = {
  idle: './assets/lyra/pose_idle.png',
  run: './assets/lyra/pose_run.png',
  jump: './assets/lyra/pose_jump.png',
  slash: './assets/lyra/pose_slash.png',
  special: './assets/lyra/pose_special.png',
};

export const LYRA_SKILL_ICON_PATHS: Partial<Record<ActiveSkillId, string>> = {
  lyra_fist_rush: './assets/lyra/skill_phoenix_fist.png',
  lyra_phoenix_uppercut: './assets/lyra/skill_chi_dash.png',
  lyra_cyclone_kick: './assets/lyra/skill_dragon_kick.png',
  lyra_aura_overdrive: './assets/lyra/skill_iron_will.png',
  lyra_earthshaker_slam: './assets/lyra/skill_impact_wave.png',
};

export const REN_PORTRAIT_PATH = './assets/ren/portrait.png';
export const REN_KATANA_ART_PATH = './assets/ren/katana.png';
export const REN_EMBERS_SLASH_PATH = './assets/ren/embers_slash.png';

export const REN_POSE_PATHS: Record<SheetPoseKey, string> = {
  idle: './assets/ren/pose_idle.png',
  run: './assets/ren/pose_run.png',
  jump: './assets/ren/pose_jump.png',
  slash: './assets/ren/pose_slash.png',
  special: './assets/ren/pose_special.png',
};

export const REN_SKILL_ICON_PATHS: Partial<Record<ActiveSkillId, string>> = {
  ren_blink: './assets/ren/skill_blink.png',
};

export const REN_PASSIVE_ICON_PATHS = {
  weakness_sight: './assets/ren/passive_weakness_sight.png',
  endless_mp: './assets/ren/passive_endless_mp.png',
} as const;

export function getSheetPoseKey(frame: string): SheetPoseKey {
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

type HeroSheetId = 'seraphina' | 'lyria' | 'lyra' | 'ren';

const HERO_POSE_MAPS: Record<HeroSheetId, Record<SheetPoseKey, string>> = {
  seraphina: SERAPHINA_POSE_PATHS,
  lyria: LYRIA_POSE_PATHS,
  lyra: LYRA_POSE_PATHS,
  ren: REN_POSE_PATHS,
};

const poseStores: Record<HeroSheetId, Map<SheetPoseKey, HTMLImageElement>> = {
  seraphina: new Map(),
  lyria: new Map(),
  lyra: new Map(),
  ren: new Map(),
};

const startedFlags: Record<HeroSheetId, boolean> = {
  seraphina: false,
  lyria: false,
  lyra: false,
  ren: false,
};

const readyListeners = new Set<() => void>();

function notifyReady(): void {
  for (const cb of readyListeners) {
    try {
      cb();
    } catch {
      // Ignore unmounted UI listener errors
    }
  }
}

function preloadSheet(hero: HeroSheetId): void {
  if (startedFlags[hero] || typeof Image === 'undefined') return;
  startedFlags[hero] = true;
  const paths = HERO_POSE_MAPS[hero];
  const store = poseStores[hero];
  (Object.keys(paths) as SheetPoseKey[]).forEach((key) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => notifyReady();
    img.onerror = () => notifyReady();
    img.src = paths[key];
    store.set(key, img);
  });
}

function getLoadedSheetPoseImage(hero: HeroSheetId, key: SheetPoseKey): HTMLImageElement | null {
  if (typeof Image === 'undefined') return null;
  if (!startedFlags[hero]) preloadSheet(hero);
  const img = poseStores[hero].get(key);
  if (img && img.complete && img.naturalWidth > 0) {
    return img;
  }
  return null;
}

function areSheetPosesLoaded(hero: HeroSheetId): boolean {
  if (typeof Image === 'undefined') return false;
  if (!startedFlags[hero]) preloadSheet(hero);
  const store = poseStores[hero];
  for (const key of Object.keys(HERO_POSE_MAPS[hero]) as SheetPoseKey[]) {
    const img = store.get(key);
    if (!img || !img.complete || img.naturalWidth <= 0) return false;
  }
  return true;
}

export function preloadSeraphinaImages(): void {
  preloadSheet('seraphina');
}
export function preloadLyriaImages(): void {
  preloadSheet('lyria');
}
export function preloadLyraImages(): void {
  preloadSheet('lyra');
}
export function preloadRenImages(): void {
  preloadSheet('ren');
}

export function preloadAllHeroSheetImages(): void {
  preloadSeraphinaImages();
  preloadLyriaImages();
  preloadLyraImages();
  preloadRenImages();
}

export function getLoadedSeraphinaPoseImage(key: SheetPoseKey): HTMLImageElement | null {
  return getLoadedSheetPoseImage('seraphina', key);
}
export function getLoadedLyriaPoseImage(key: SheetPoseKey): HTMLImageElement | null {
  return getLoadedSheetPoseImage('lyria', key);
}
export function getLoadedLyraPoseImage(key: SheetPoseKey): HTMLImageElement | null {
  return getLoadedSheetPoseImage('lyra', key);
}
export function getLoadedRenPoseImage(key: SheetPoseKey): HTMLImageElement | null {
  return getLoadedSheetPoseImage('ren', key);
}

export function subscribeHeroSheetAssetsReady(cb: () => void): () => void {
  readyListeners.add(cb);
  if (typeof Image !== 'undefined') {
    preloadAllHeroSheetImages();
  }
  if (
    areSheetPosesLoaded('seraphina') &&
    areSheetPosesLoaded('lyria') &&
    areSheetPosesLoaded('lyra') &&
    areSheetPosesLoaded('ren')
  ) {
    cb();
  }
  return () => {
    readyListeners.delete(cb);
  };
}
