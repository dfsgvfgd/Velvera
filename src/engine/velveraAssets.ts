import type { ActiveSkillId, BladeStyleId, VelveraSkinTheme } from '../game/types';

export type VelveraPoseKey = 'idle' | 'run' | 'jump' | 'lunge' | 'sweep';
export type VelveraRunFrameName =
  | 'run0'
  | 'run1'
  | 'run2'
  | 'run3'
  | 'run4'
  | 'run5'
  | 'run6'
  | 'run7'
  | 'run8'
  | 'run9'
  | 'run10'
  | 'run11'
  | 'run12'
  | 'run13'
  | 'run14'
  | 'run15'
  | 'run16'
  | 'run17'
  | 'run18'
  | 'run19'
  | 'run20'
  | 'run21'
  | 'run22'
  | 'run23';

export type VelveraRun24Phase =
  | 'contact'
  | 'support'
  | 'thrust'
  | 'flight'
  | 'landing_contact_2'
  | 'support_2'
  | 'thrust_2'
  | 'flight_2';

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

export const VELVERA_RUN_SHEET_24_PATH = './assets/aistudio/image_62d66113.png';
export const VELVERA_RUN_CELL_W = 360;
export const VELVERA_RUN_CELL_H = 300;
export const VELVERA_RUN_FRAME_COUNT = 24;
export const VELVERA_RUN_STRIDE_PX = 11;
export const VELVERA_RUN_SPEED = 365;
export const HERO_RUN_STRIDE_PX = 21;

export const VELVERA_RUN_24_PHASES: readonly VelveraRun24Phase[] = [
  'contact',         // 1
  'support',         // 2
  'support',         // 3
  'thrust',          // 4
  'thrust',          // 5
  'thrust',          // 6
  'thrust',          // 7
  'thrust',          // 8
  'thrust',          // 9
  'thrust',          // 10
  'thrust',          // 11
  'flight',          // 12
  'flight',          // 13
  'flight',          // 14
  'flight',          // 15
  'flight',          // 16
  'landing_contact_2', // 17
  'support_2',       // 18
  'support_2',       // 19
  'thrust_2',        // 20
  'support_2',       // 21
  'thrust_2',        // 22
  'flight_2',        // 23
  'flight_2',        // 24
];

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

export function getVelveraRun24GridPos(
  frame: string
): { index: number; row: number; col: number; phase: VelveraRun24Phase } | null {
  let index = -1;
  if (frame.startsWith('run')) {
    index = Math.max(0, Math.min(VELVERA_RUN_FRAME_COUNT - 1, Number(frame.slice(3)) || 0));
  } else if (frame === 'dash') {
    index = 11; // Crisp Flight thrust pose for Demon Step / Dash afterimages
  }
  if (index < 0) return null;
  return {
    index,
    row: Math.floor(index / 6),
    col: index % 6,
    phase: VELVERA_RUN_24_PHASES[index],
  };
}

export function getVelveraTargetMoveSpeed(
  dir: -1 | 0 | 1,
  moveSpeedMult: number,
  overdriveMoveMult: number
): number {
  if (dir === 0) return 0;
  return dir * VELVERA_RUN_SPEED * moveSpeedMult * overdriveMoveMult;
}

export const VELVERA_RUN_KEYFRAMES_30FPS = [0, 2, 4, 7, 10, 12, 14, 17, 19, 22] as const;
export const VELVERA_COMPACT_RUN_STRIDE_PX = 18;

export function resolveVelveraMoveFrame(runDist: number): VelveraRunFrameName {
  const step = Math.floor(Math.max(0, runDist) / VELVERA_RUN_STRIDE_PX) % VELVERA_RUN_FRAME_COUNT;
  return `run${step}` as VelveraRunFrameName;
}

export function resolveVelveraCompactRunFrame(runDist: number): VelveraRunFrameName {
  const safeDist = Number.isFinite(runDist) && runDist >= 0 ? runDist : 0;
  const slot = Math.floor(safeDist / VELVERA_COMPACT_RUN_STRIDE_PX) % VELVERA_RUN_KEYFRAMES_30FPS.length;
  const idx = VELVERA_RUN_KEYFRAMES_30FPS[slot] ?? 0;
  return `run${idx}` as VelveraRunFrameName;
}

// 4x6 grid geometry in public/assets/aistudio/image_62d66113.png (1200x896)
const RUN24_COL_BOUNDS: ReadonlyArray<readonly [number, number]> = [
  [31, 216],
  [217, 402],
  [403, 591],
  [592, 788],
  [789, 974],
  [975, 1152],
];
const RUN24_ROW_BOUNDS: ReadonlyArray<readonly [number, number]> = [
  [0, 218],
  [219, 440],
  [441, 661],
  [662, 884],
];
const RUN24_SCALE = 1.38;
const RUN24_TORSO_ANCHOR_X = 184;
const RUN24_FOOT_ANCHOR_Y = 292;
const BG_R = 178;
const BG_G = 185;
const BG_B = 189;

function maxBgDiff(r: number, g: number, b: number): number {
  const dr = r > BG_R ? r - BG_R : BG_R - r;
  const dg = g > BG_G ? g - BG_G : BG_G - g;
  const db = b > BG_B ? b - BG_B : BG_B - b;
  return dr > dg ? (dr > db ? dr : db) : dg > db ? dg : db;
}

function extractRun24Cell(sheetImg: HTMLImageElement, index: number): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const row = Math.floor(index / 6);
  const col = index % 6;
  const colBounds = RUN24_COL_BOUNDS[col];
  const rowBounds = RUN24_ROW_BOUNDS[row];
  if (!colBounds || !rowBounds) return null;
  const [x0, x1] = colBounds;
  const [y0, y1] = rowBounds;
  const cw = x1 - x0 + 1;
  const ch = y1 - y0 + 1;
  if (
    !sheetImg.complete ||
    !Number.isFinite(sheetImg.naturalWidth) ||
    !Number.isFinite(sheetImg.naturalHeight) ||
    sheetImg.naturalWidth < x1 + 1 ||
    sheetImg.naturalHeight < y1 + 1 ||
    cw <= 0 ||
    ch <= 0
  ) {
    return null;
  }

  try {
    const work = document.createElement('canvas');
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
    if (d[p + 3] === 0 || maxBgDiff(d[p], d[p + 1], d[p + 2]) <= 22) {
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
    if (lx > 0) {
      const n = idx - 1;
      if (!isBg[n]) {
        const p = n * 4;
        if (d[p + 3] === 0 || maxBgDiff(d[p], d[p + 1], d[p + 2]) <= 22) {
          isBg[n] = 1;
          queue[qTail++] = n;
        }
      }
    }
    if (lx + 1 < cw) {
      const n = idx + 1;
      if (!isBg[n]) {
        const p = n * 4;
        if (d[p + 3] === 0 || maxBgDiff(d[p], d[p + 1], d[p + 2]) <= 22) {
          isBg[n] = 1;
          queue[qTail++] = n;
        }
      }
    }
    if (ly > 0) {
      const n = idx - cw;
      if (!isBg[n]) {
        const p = n * 4;
        if (d[p + 3] === 0 || maxBgDiff(d[p], d[p + 1], d[p + 2]) <= 22) {
          isBg[n] = 1;
          queue[qTail++] = n;
        }
      }
    }
    if (ly + 1 < ch) {
      const n = idx + cw;
      if (!isBg[n]) {
        const p = n * 4;
        if (d[p + 3] === 0 || maxBgDiff(d[p], d[p + 1], d[p + 2]) <= 22) {
          isBg[n] = 1;
          queue[qTail++] = n;
        }
      }
    }
  }

  // Top-left corner frame numbers (1..24) in image_62d66113.png sit isolated in (lx <= 44, ly <= 36).
  // Mark pixels inside the top-left digit band ONLY if they don't reach below ly=38, leaving connected hero art intact.
  const digitW = index >= 9 ? 44 : 28;
  for (let ly = 0; ly < Math.min(ch, 37); ly++) {
    for (let lx = 0; lx < Math.min(cw, digitW); lx++) {
      isBg[ly * cw + lx] = 1;
    }
  }

  // Keep only the primary connected hero silhouette (+ tiny attached highlights within body bounds)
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

    while (cHead < cTail) {
      const idx = queue[cHead++];
      const lx = idx % cw;
      const ly = (idx / cw) | 0;
      if (lx < minX) minX = lx;
      if (lx > maxX) maxX = lx;
      if (ly < minY) minY = ly;
      if (ly > maxY) maxY = ly;
      if (lx > 0) {
        const n = idx - 1;
        if (!visited[n] && !isBg[n]) {
          visited[n] = 1;
          compIds[n] = cid;
          queue[cTail++] = n;
        }
      }
      if (lx + 1 < cw) {
        const n = idx + 1;
        if (!visited[n] && !isBg[n]) {
          visited[n] = 1;
          compIds[n] = cid;
          queue[cTail++] = n;
        }
      }
      if (ly > 0) {
        const n = idx - cw;
        if (!visited[n] && !isBg[n]) {
          visited[n] = 1;
          compIds[n] = cid;
          queue[cTail++] = n;
        }
      }
      if (ly + 1 < ch) {
        const n = idx + cw;
        if (!visited[n] && !isBg[n]) {
          visited[n] = 1;
          compIds[n] = cid;
          queue[cTail++] = n;
        }
      }
    }

    compSizes.push(cTail);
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
      // Discard stray edge ticks & top-left frame numbers while preserving tiny enclosed highlights inside body bounds
      const insideLowerBody =
        compSizes[cid] <= 24 &&
        compMinX[cid] >= bestMinX &&
        compMaxX[cid] <= bestMaxX &&
        compMinY[cid] >= bestMinY + 26 &&
        compMaxY[cid] <= bestMaxY - 4;
      if (!insideLowerBody) {
        isBg[i] = 1;
      }
    }
  }

  // Clear trapped background pockets (between arms, cloak, blades, and crossed legs) without touching white hair highlights
  const pocketVisited = new Uint8Array(total);
  const heroH = Math.max(1, bestMaxY - bestMinY + 1);
  const lowerBodyCutoffY = bestMinY + Math.round(heroH * 0.34);
  for (let i = 0; i < total; i++) {
    if (isBg[i] || pocketVisited[i]) continue;
    const p = i * 4;
    const diff = maxBgDiff(d[p], d[p + 1], d[p + 2]);
    if (diff > 15) continue;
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
      const tryNbr = (n: number) => {
        if (isBg[n] || pocketVisited[n]) return;
        const np = n * 4;
        const nd = maxBgDiff(d[np], d[np + 1], d[np + 2]);
        if (nd <= 15) {
          if (nd > maxDiffInComp) maxDiffInComp = nd;
          pocketVisited[n] = 1;
          queue[cTail++] = n;
        }
      };
      if (lx > 0) tryNbr(idx - 1);
      if (lx + 1 < cw) tryNbr(idx + 1);
      if (ly > 0) tryNbr(idx - cw);
      if (ly + 1 < ch) tryNbr(idx + cw);
    }
    const isGenuineBgPocket =
      (cTail >= 48 && maxDiffInComp <= 14) ||
      (minPy >= lowerBodyCutoffY && cTail >= 15);
    if (isGenuineBgPocket) {
      for (let k = 0; k < cTail; k++) {
        isBg[queue[k]] = 1;
      }
    }
  }

  // Apply transparency and clean 1px bright-gray edge fringe bordering transparent background
  for (let i = 0; i < total; i++) {
    const p = i * 4;
    if (isBg[i]) {
      d[p + 3] = 0;
      continue;
    }
    const r = d[p];
    const g = d[p + 1];
    const b = d[p + 2];
    if (r > 152 && g > 160 && b > 170 && maxBgDiff(r, g, b) <= 32) {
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

  // Measure torso horizontal center and true bottom foot pixel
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
  const topBandStart = fMinY + Math.round(fH * 0.18);
  const topBandEnd = fMinY + Math.round(fH * 0.52);
  const torsoLeftBound = fMinX + Math.round(fW * 0.35);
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
  out.width = VELVERA_RUN_CELL_W;
  out.height = VELVERA_RUN_CELL_H;
  const octx = out.getContext('2d', { willReadFrequently: true });
  if (!octx) return null;
  octx.imageSmoothingEnabled = false;

  const cropW = fMaxX - fMinX + 1;
  const cropH = fMaxY - fMinY + 1;
  if (cropW <= 0 || cropH <= 0) return null;
  const dstW = Math.round(cropW * RUN24_SCALE);
  const dstH = Math.round(cropH * RUN24_SCALE);
  if (dstW <= 0 || dstH <= 0) return null;
  const relTorsoX = (bodyCenterX - fMinX) * RUN24_SCALE;
  const isFlightPeak = index === 10 || index === 11 || index === 19 || index === 20;
  const isPushOff = index === 9 || index === 14 || index === 21;
  const flightLift = isFlightPeak ? 3 : isPushOff ? 1 : 0;
  const dstX = Math.round(RUN24_TORSO_ANCHOR_X - relTorsoX);
  const dstY = Math.round(RUN24_FOOT_ANCHOR_Y - flightLift - dstH);

  octx.drawImage(work, fMinX, fMinY, cropW, cropH, dstX, dstY, dstW, dstH);
  return out;
  } catch {
    return null;
  }
}

const poseImages = new Map<VelveraPoseKey, HTMLImageElement>();
let runSheet24Image: HTMLImageElement | null = null;
const run24FrameCache = new Map<number, HTMLCanvasElement>();
let run24PrewarmStarted = false;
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

function scheduleRun24Prewarm(): void {
  if (run24PrewarmStarted || typeof document === 'undefined') return;
  if (!runSheet24Image || !runSheet24Image.complete || runSheet24Image.naturalWidth <= 0) return;
  run24PrewarmStarted = true;
  let nextIdx = 0;
  const step = () => {
    if (!runSheet24Image) return;
    const end = Math.min(VELVERA_RUN_FRAME_COUNT, nextIdx + 4);
    for (let i = nextIdx; i < end; i++) {
      if (!run24FrameCache.has(i)) {
        try {
          const c = extractRun24Cell(runSheet24Image, i);
          if (c) run24FrameCache.set(i, c);
        } catch {
          // Skip faulty frame safely
        }
      }
    }
    nextIdx = end;
    if (nextIdx < VELVERA_RUN_FRAME_COUNT) {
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

export function preloadVelveraImages(): void {
  if (preloadStarted || typeof Image === 'undefined') return;
  preloadStarted = true;
  (Object.keys(VELVERA_POSE_PATHS) as VelveraPoseKey[]).forEach((key) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => notifyReady();
    img.onerror = () => notifyReady();
    img.src = VELVERA_POSE_PATHS[key];
    poseImages.set(key, img);
  });
  const sheet = new Image();
  sheet.crossOrigin = 'anonymous';
  sheet.onload = () => {
    scheduleRun24Prewarm();
    notifyReady();
  };
  sheet.onerror = () => notifyReady();
  sheet.src = VELVERA_RUN_SHEET_24_PATH;
  runSheet24Image = sheet;

  const blades = new Image();
  blades.crossOrigin = 'anonymous';
  blades.onload = () => notifyReady();
  blades.onerror = () => notifyReady();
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

export function getLoadedVelveraRun24Frame(index: number): HTMLCanvasElement | null {
  if (typeof Image === 'undefined') return null;
  if (!preloadStarted) {
    preloadVelveraImages();
  }
  const safeIdx = Math.max(0, Math.min(VELVERA_RUN_FRAME_COUNT - 1, Math.floor(index) || 0));
  const cached = run24FrameCache.get(safeIdx);
  if (cached) return cached;
  if (runSheet24Image && runSheet24Image.complete && runSheet24Image.naturalWidth > 0) {
    const c = extractRun24Cell(runSheet24Image, safeIdx);
    if (c) {
      run24FrameCache.set(safeIdx, c);
      scheduleRun24Prewarm();
      return c;
    }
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
  if (!runSheet24Image || !runSheet24Image.complete || runSheet24Image.naturalWidth <= 0) {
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
