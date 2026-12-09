import { clampFrameIndex, getDrawSourceSize } from '../game/canvasSafety';
import type { ActiveSkillId, RenSkinId } from '../game/types';
import type { VelveraRunFrameName } from './velveraAssets';
import { preloadRen24Sheets } from './ren24Assets';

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

export const REN_RUN_SHEET_24_PATH = './assets/aistudio/image_45d1fb5c.png';
export const REN_RUN_CELL_W = 360;
export const REN_RUN_CELL_H = 300;
export const REN_RUN_FRAME_COUNT = 24;
export const REN_RUN_STRIDE_PX = 11;
export const REN_RUN_SPEED = 365;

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

export const REN_SKIN_POSE_PATHS: Record<RenSkinId, { idle: string; jump: string }> = {
  default: {
    idle: './assets/ren/pose_idle.png',
    jump: './assets/ren/pose_jump.png',
  },
  crimson_ronin: {
    idle: './assets/ren/skins/crimson_ronin/pose_idle.png',
    jump: './assets/ren/skins/crimson_ronin/pose_jump.png',
  },
  astral: {
    idle: './assets/ren/skins/astral/pose_idle.png',
    jump: './assets/ren/skins/astral/pose_jump.png',
  },
  wraith: {
    idle: './assets/ren/skins/wraith/pose_idle.png',
    jump: './assets/ren/skins/wraith/pose_jump.png',
  },
};

export const REN_SKIN_KATANA_PATHS: Record<RenSkinId, string> = {
  default: './assets/ren/katana.png',
  crimson_ronin: './assets/ren/skins/crimson_ronin/katana.png',
  astral: './assets/ren/skins/astral/katana.png',
  wraith: './assets/ren/skins/wraith/katana.png',
};

export const REN_SKIN_BLINK_ICON_PATHS: Record<RenSkinId, string> = {
  default: './assets/ren/skill_blink.png',
  crimson_ronin: './assets/ren/skins/crimson_ronin/skill_blink.png',
  astral: './assets/ren/skins/astral/skill_blink.png',
  wraith: './assets/ren/skins/wraith/skill_blink.png',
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
  if (frame === 'slash1' || frame.startsWith('ren_atk_') || frame.startsWith('ren_atk8_')) return 'slash';
  if (
    frame === 'slash2' ||
    frame === 'slash3' ||
    frame === 'cast' ||
    frame.startsWith('blink_seq_') ||
    frame.startsWith('ren_blink8_')
  ) {
    return 'special';
  }
  if (frame.startsWith('slash_seq_')) {
    const idx = Number(frame.slice(10)) || 0;
    return idx <= 4 ? 'slash' : 'special';
  }
  return 'idle';
}

export function getRenRun24GridPos(
  frame: string
): { index: number; row: number; col: number } | null {
  if (!frame.startsWith('run')) return null;
  const raw = Number(frame.slice(3));
  if (!Number.isFinite(raw)) return null;
  const index = Math.max(0, Math.min(REN_RUN_FRAME_COUNT - 1, Math.floor(raw)));
  return {
    index,
    row: Math.floor(index / 6),
    col: index % 6,
  };
}

export const REN_RUN_KEYFRAMES_30FPS = [0, 2, 4, 7, 10, 12, 15, 17, 20, 22] as const;
export const REN_COMPACT_RUN_STRIDE_PX = 18;

export function resolveRenMoveFrame(runDist: number): VelveraRunFrameName {
  const safeDist = Number.isFinite(runDist) && runDist >= 0 ? runDist : 0;
  const step = Math.floor(safeDist / REN_RUN_STRIDE_PX) % REN_RUN_FRAME_COUNT;
  return `run${step}` as VelveraRunFrameName;
}

export function resolveRenCompactRunFrame(runDist: number): VelveraRunFrameName {
  const safeDist = Number.isFinite(runDist) && runDist >= 0 ? runDist : 0;
  const slot = Math.floor(safeDist / REN_COMPACT_RUN_STRIDE_PX) % REN_RUN_KEYFRAMES_30FPS.length;
  const idx = REN_RUN_KEYFRAMES_30FPS[slot] ?? 0;
  return `run${idx}` as VelveraRunFrameName;
}

// 4x6 grid geometry in public/assets/aistudio/image_45d1fb5c.png (1200x896)
const REN_RUN24_COL_BOUNDS: ReadonlyArray<readonly [number, number]> = [
  [4, 191],
  [192, 391],
  [392, 592],
  [593, 793],
  [794, 995],
  [996, 1188],
];
const REN_RUN24_ROW_BOUNDS: ReadonlyArray<readonly [number, number]> = [
  [0, 215],
  [216, 442],
  [443, 667],
  [668, 890],
];
const REN_RUN24_SCALE = 1.36;
const REN_RUN24_TORSO_ANCHOR_X = 182;
const REN_RUN24_FOOT_ANCHOR_Y = 290;
const REN_BG_R = 139;
const REN_BG_G = 139;
const REN_BG_B = 138;

function renMaxBgDiff(r: number, g: number, b: number): number {
  const dr = r > REN_BG_R ? r - REN_BG_R : REN_BG_R - r;
  const dg = g > REN_BG_G ? g - REN_BG_G : REN_BG_G - g;
  const db = b > REN_BG_B ? b - REN_BG_B : REN_BG_B - b;
  return dr > dg ? (dr > db ? dr : db) : dg > db ? dg : db;
}

function extractRenRun24Cell(sheetImg: HTMLImageElement, index: number): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const row = Math.floor(index / 6);
  const col = index % 6;
  const colBounds = REN_RUN24_COL_BOUNDS[col];
  const rowBounds = REN_RUN24_ROW_BOUNDS[row];
  if (!colBounds || !rowBounds) return null;
  const [x0, x1] = colBounds;
  const [y0, y1] = rowBounds;
  const cw = x1 - x0 + 1;
  const ch = y1 - y0 + 1;
  const srcSize = getDrawSourceSize(sheetImg);
  if (!srcSize || srcSize.w < x1 + 1 || srcSize.h < y1 + 1 || cw <= 0 || ch <= 0) {
    return null;
  }

  let work: HTMLCanvasElement | null = null;
  try {
    work = document.createElement('canvas');
    work.width = cw;
    work.height = ch;
    const wctx = work.getContext('2d', { willReadFrequently: true });
    if (!wctx) return null;
    wctx.imageSmoothingEnabled = false;
    wctx.drawImage(sheetImg, x0, y0, cw, ch, 0, 0, cw, ch);

    const imgData = wctx.getImageData(0, 0, cw, ch);
    const d = imgData.data;
    const total = cw * ch;
    const isBg = new Uint8Array(total);
    const queue = new Int32Array(total);
    let qHead = 0;
    let qTail = 0;

    const trySeed = (lx: number, ly: number) => {
      const idx = ly * cw + lx;
      if (isBg[idx]) return;
      const p = idx * 4;
      if (d[p + 3] === 0 || renMaxBgDiff(d[p], d[p + 1], d[p + 2]) <= 20) {
        isBg[idx] = 1;
        queue[qTail++] = idx;
      }
    };

    for (let lx = 0; lx < cw; lx++) {
      trySeed(lx, 0);
      trySeed(lx, ch - 1);
    }
    for (let ly = 0; ly < ch; ly++) {
      trySeed(0, ly);
      trySeed(cw - 1, ly);
    }

    while (qHead < qTail) {
      const idx = queue[qHead++];
      const lx = idx % cw;
      const ly = (idx / cw) | 0;
      const tryNbr = (n: number) => {
        if (isBg[n]) return;
        const p = n * 4;
        if (d[p + 3] === 0 || renMaxBgDiff(d[p], d[p + 1], d[p + 2]) <= 20) {
          isBg[n] = 1;
          queue[qTail++] = n;
        }
      };
      if (lx > 0) tryNbr(idx - 1);
      if (lx + 1 < cw) tryNbr(idx + 1);
      if (ly > 0) tryNbr(idx - cw);
      if (ly + 1 < ch) tryNbr(idx + cw);
    }

    // Strip top-left corner frame number (1..24) cleanly
    const digitW = index >= 9 ? 44 : 28;
    for (let ly = 0; ly < Math.min(ch, 37); ly++) {
      for (let lx = 0; lx < Math.min(cw, digitW); lx++) {
        isBg[ly * cw + lx] = 1;
      }
    }

    // Keep primary silhouette + detached yellow-orange hair fire sparks while discarding stray dots
    const visited = new Uint8Array(total);
    const compIds = new Int32Array(total);
    compIds.fill(-1);
    let compCount = 0;
    let bestCompId = 0;
    let bestCompSize = 0;
    let bestMinX = cw;
    let bestMaxX = 0;
    let bestMinY = ch;
    let bestMaxY = 0;
    const compSizes: number[] = [];
    const compWarmCounts: number[] = [];
    const compMinY: number[] = [];
    const compMaxY: number[] = [];
    const compMinX: number[] = [];
    const compMaxX: number[] = [];

    for (let i = 0; i < total; i++) {
      if (visited[i] || isBg[i]) continue;
      const cid = compCount++;
      let cHead = 0;
      let cTail = 0;
      visited[i] = 1;
      compIds[i] = cid;
      queue[cTail++] = i;
      let minX = cw;
      let maxX = 0;
      let minY = ch;
      let maxY = 0;
      let warmCount = 0;

      while (cHead < cTail) {
        const idx = queue[cHead++];
        const lx = idx % cw;
        const ly = (idx / cw) | 0;
        if (lx < minX) minX = lx;
        if (lx > maxX) maxX = lx;
        if (ly < minY) minY = ly;
        if (ly > maxY) maxY = ly;
        const p = idx * 4;
        if (d[p] > d[p + 2] + 20 && d[p] > 140) {
          warmCount++;
        }
        const tryCompNbr = (n: number) => {
          if (!visited[n] && !isBg[n]) {
            visited[n] = 1;
            compIds[n] = cid;
            queue[cTail++] = n;
          }
        };
        if (lx > 0) tryCompNbr(idx - 1);
        if (lx + 1 < cw) tryCompNbr(idx + 1);
        if (ly > 0) tryCompNbr(idx - cw);
        if (ly + 1 < ch) tryCompNbr(idx + cw);
      }

      compSizes.push(cTail);
      compWarmCounts.push(warmCount);
      compMinX.push(minX);
      compMaxX.push(maxX);
      compMinY.push(minY);
      compMaxY.push(maxY);
      if (cTail > bestCompSize) {
        bestCompSize = cTail;
        bestCompId = cid;
        bestMinX = minX;
        bestMaxX = maxX;
        bestMinY = minY;
        bestMaxY = maxY;
      }
    }

    for (let i = 0; i < total; i++) {
      const cid = compIds[i];
      if (cid < 0) {
        isBg[i] = 1;
        continue;
      }
      if (cid !== bestCompId) {
        const isHairFireSpark =
          compSizes[cid] >= 4 &&
          compWarmCounts[cid] >= 3 &&
          compMinX[cid] >= bestMinX + 40 &&
          compMinY[cid] >= bestMinY - 12 &&
          compMaxY[cid] <= bestMinY + 60;
        const insideLowerBody =
          compSizes[cid] <= 24 &&
          compMinX[cid] >= bestMinX &&
          compMaxX[cid] <= bestMaxX &&
          compMinY[cid] >= bestMinY + 26 &&
          compMaxY[cid] <= bestMaxY - 4;
        if (!isHairFireSpark && !insideLowerBody) {
          isBg[i] = 1;
        }
      }
    }

    // Clear trapped gray background pockets between legs, coat tails, and katana
    const pocketVisited = new Uint8Array(total);
    const heroH = Math.max(1, bestMaxY - bestMinY + 1);
    const lowerBodyCutoffY = bestMinY + Math.round(heroH * 0.34);
    for (let i = 0; i < total; i++) {
      if (isBg[i] || pocketVisited[i]) continue;
      const p = i * 4;
      const diff = renMaxBgDiff(d[p], d[p + 1], d[p + 2]);
      if (diff > 14) continue;
      let cHead = 0;
      let cTail = 0;
      pocketVisited[i] = 1;
      queue[cTail++] = i;
      let minPy = ch;
      let maxDiffInComp = diff;
      while (cHead < cTail) {
        const idx = queue[cHead++];
        const lx = idx % cw;
        const ly = (idx / cw) | 0;
        if (ly < minPy) minPy = ly;
        const tryPocketNbr = (n: number) => {
          if (isBg[n] || pocketVisited[n]) return;
          const np = n * 4;
          const nd = renMaxBgDiff(d[np], d[np + 1], d[np + 2]);
          if (nd <= 14) {
            if (nd > maxDiffInComp) maxDiffInComp = nd;
            pocketVisited[n] = 1;
            queue[cTail++] = n;
          }
        };
        if (lx > 0) tryPocketNbr(idx - 1);
        if (lx + 1 < cw) tryPocketNbr(idx + 1);
        if (ly > 0) tryPocketNbr(idx - cw);
        if (ly + 1 < ch) tryPocketNbr(idx + cw);
      }
      const isGenuineBgPocket =
        (cTail >= 36 && maxDiffInComp <= 13) ||
        (minPy >= lowerBodyCutoffY && cTail >= 12);
      if (isGenuineBgPocket) {
        for (let k = 0; k < cTail; k++) {
          isBg[queue[k]] = 1;
        }
      }
    }

    // Apply transparency and clean 1px neutral gray fringe bordering transparent background
    for (let i = 0; i < total; i++) {
      const p = i * 4;
      if (isBg[i]) {
        d[p + 3] = 0;
        continue;
      }
      const r = d[p];
      const g = d[p + 1];
      const b = d[p + 2];
      if (r > 116 && g > 116 && b > 116 && renMaxBgDiff(r, g, b) <= 26) {
        const lx = i % cw;
        const ly = (i / cw) | 0;
        const touchesBg =
          (lx > 0 && isBg[i - 1] === 1) ||
          (lx + 1 < cw && isBg[i + 1] === 1) ||
          (ly > 0 && isBg[i - cw] === 1) ||
          (ly + 1 < ch && isBg[i + cw] === 1);
        if (touchesBg) {
          d[p + 3] = 0;
        }
      }
    }

    wctx.putImageData(imgData, 0, 0);

    let fMinX = cw;
    let fMaxX = 0;
    let fMinY = ch;
    let fMaxY = 0;
    for (let ly = 0; ly < ch; ly++) {
      for (let lx = 0; lx < cw; lx++) {
        if (d[(ly * cw + lx) * 4 + 3] > 20) {
          if (lx < fMinX) fMinX = lx;
          if (lx > fMaxX) fMaxX = lx;
          if (ly < fMinY) fMinY = ly;
          if (ly > fMaxY) fMaxY = ly;
        }
      }
    }
    const fH = Math.max(1, fMaxY - fMinY + 1);
    const fW = Math.max(1, fMaxX - fMinX + 1);
    let hxSum = 0;
    let hCnt = 0;
    const topBandStart = fMinY + Math.round(fH * 0.16);
    const topBandEnd = fMinY + Math.round(fH * 0.54);
    const torsoLeftBound = fMinX + Math.round(fW * 0.34);
    for (let ly = topBandStart; ly <= topBandEnd; ly++) {
      for (let lx = torsoLeftBound; lx <= fMaxX; lx++) {
        if (d[(ly * cw + lx) * 4 + 3] > 20) {
          hxSum += lx;
          hCnt++;
        }
      }
    }
    const bodyCenterX = hCnt > 0 ? hxSum / hCnt : (fMinX + fMaxX) * 0.5;

    const out = document.createElement('canvas');
    out.width = REN_RUN_CELL_W;
    out.height = REN_RUN_CELL_H;
    const octx = out.getContext('2d', { willReadFrequently: true });
    if (!octx) return null;
    octx.imageSmoothingEnabled = false;

    const cropW = fMaxX - fMinX + 1;
    const cropH = fMaxY - fMinY + 1;
    if (cropW <= 0 || cropH <= 0) return null;
    const dstW = Math.round(cropW * REN_RUN24_SCALE);
    const dstH = Math.round(cropH * REN_RUN24_SCALE);
    if (dstW <= 0 || dstH <= 0) return null;
    const relTorsoX = (bodyCenterX - fMinX) * REN_RUN24_SCALE;
    const isFlightFrame =
      index === 3 || index === 9 || index === 10 || index === 15 || index === 16 || index === 21;
    const flightLift = isFlightFrame ? 2 : 0;
    const dstX = Math.round(REN_RUN24_TORSO_ANCHOR_X - relTorsoX);
    const dstY = Math.round(REN_RUN24_FOOT_ANCHOR_Y - flightLift - dstH);

    octx.drawImage(work, fMinX, fMinY, cropW, cropH, dstX, dstY, dstW, dstH);
    return out.width > 0 && out.height > 0 ? out : null;
  } catch {
    return null;
  } finally {
    if (work) {
      work.width = 0;
      work.height = 0;
    }
  }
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

let renRunSheet24Image: HTMLImageElement | null = null;
const renRun24FrameCache = new Map<number, HTMLCanvasElement>();
let renRun24PrewarmStarted = false;
const renSkinPoseImages = new Map<string, HTMLImageElement>();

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

function scheduleRenRun24Prewarm(): void {
  if (renRun24PrewarmStarted || typeof document === 'undefined') return;
  if (!renRunSheet24Image || !renRunSheet24Image.complete || renRunSheet24Image.naturalWidth <= 0) {
    return;
  }
  renRun24PrewarmStarted = true;
  let nextIdx = 0;
  const step = () => {
    if (!renRunSheet24Image) return;
    const end = Math.min(REN_RUN_FRAME_COUNT, nextIdx + 4);
    for (let i = nextIdx; i < end; i++) {
      if (!renRun24FrameCache.has(i)) {
        try {
          const c = extractRenRun24Cell(renRunSheet24Image, i);
          if (c) renRun24FrameCache.set(i, c);
        } catch {
          // Skip faulty frame safely
        }
      }
    }
    nextIdx = end;
    if (nextIdx < REN_RUN_FRAME_COUNT) {
      if (typeof requestAnimationFrame !== 'undefined') {
        requestAnimationFrame(step);
      } else {
        setTimeout(step, 0);
      }
    } else {
      notifyReady();
    }
  };
  if (typeof requestAnimationFrame !== 'undefined') {
    requestAnimationFrame(step);
  } else {
    setTimeout(step, 0);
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
  if (hero === 'ren') {
    preloadRen24Sheets();
    if (!renRunSheet24Image) {
      const runSheet = new Image();
      runSheet.crossOrigin = 'anonymous';
      runSheet.onload = () => {
        scheduleRenRun24Prewarm();
        notifyReady();
      };
      runSheet.onerror = () => notifyReady();
      runSheet.src = REN_RUN_SHEET_24_PATH;
      renRunSheet24Image = runSheet;
    }
    (Object.keys(REN_SKIN_POSE_PATHS) as RenSkinId[]).forEach((skin) => {
      if (skin === 'default') return;
      const sp = REN_SKIN_POSE_PATHS[skin];
      (['idle', 'jump'] as const).forEach((pose) => {
        const key = `${skin}:${pose}`;
        if (!renSkinPoseImages.has(key)) {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => notifyReady();
          img.onerror = () => notifyReady();
          img.src = sp[pose];
          renSkinPoseImages.set(key, img);
        }
      });
    });
  }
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
  if (
    hero === 'ren' &&
    (!renRunSheet24Image || !renRunSheet24Image.complete || renRunSheet24Image.naturalWidth <= 0)
  ) {
    return false;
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

export function getLoadedRenSkinPoseImage(
  skin: RenSkinId,
  pose: 'idle' | 'jump'
): HTMLImageElement | null {
  if (typeof Image === 'undefined') return null;
  if (!startedFlags.ren) preloadSheet('ren');
  if (skin === 'default') {
    return getLoadedRenPoseImage(pose);
  }
  const key = `${skin}:${pose}`;
  const img = renSkinPoseImages.get(key);
  if (img && img.complete && img.naturalWidth > 0) {
    return img;
  }
  return null;
}

export function getLoadedRenRun24Frame(index: number): HTMLCanvasElement | null {
  if (typeof Image === 'undefined') return null;
  if (!startedFlags.ren) preloadRenImages();
  const safeIdx = clampFrameIndex(index, REN_RUN_FRAME_COUNT);
  const cached = renRun24FrameCache.get(safeIdx);
  if (cached && cached.width > 0 && cached.height > 0) return cached;
  if (renRunSheet24Image && getDrawSourceSize(renRunSheet24Image)) {
    const c = extractRenRun24Cell(renRunSheet24Image, safeIdx);
    if (c && c.width > 0 && c.height > 0) {
      renRun24FrameCache.set(safeIdx, c);
      scheduleRenRun24Prewarm();
      return c;
    }
  }
  return null;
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
