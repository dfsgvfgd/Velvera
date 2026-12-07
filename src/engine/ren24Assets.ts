import type { VelveraRunFrameName } from './velveraAssets';

export const REN_BLINK_SHEET_24_PATH = './assets/aistudio/image_5fde8bc7.png';
export const REN_BASIC_ATK_SHEET_24_PATH = './assets/aistudio/image_07ad29ca.png';
export const REN_BLINK_VFX_SHEET_24_PATH = './assets/aistudio/image_af25221f.png';
export const REN_BASIC_ATK_VFX_SHEET_24_PATH = './assets/aistudio/image_52ca6a64.png';

export const REN_SHEET24_FRAME_COUNT = 24;
export const REN_SHEET24_CELL_W = 360;
export const REN_SHEET24_CELL_H = 300;

export type RenBlink24FrameName =
  | 'blink_seq_0'
  | 'blink_seq_1'
  | 'blink_seq_2'
  | 'blink_seq_3'
  | 'blink_seq_4'
  | 'blink_seq_5'
  | 'blink_seq_6'
  | 'blink_seq_7'
  | 'blink_seq_8'
  | 'blink_seq_9'
  | 'blink_seq_10'
  | 'blink_seq_11'
  | 'blink_seq_12'
  | 'blink_seq_13'
  | 'blink_seq_14'
  | 'blink_seq_15'
  | 'blink_seq_16'
  | 'blink_seq_17'
  | 'blink_seq_18'
  | 'blink_seq_19'
  | 'blink_seq_20'
  | 'blink_seq_21'
  | 'blink_seq_22'
  | 'blink_seq_23';

export type RenBasicAtk24FrameName =
  | 'ren_atk_0'
  | 'ren_atk_1'
  | 'ren_atk_2'
  | 'ren_atk_3'
  | 'ren_atk_4'
  | 'ren_atk_5'
  | 'ren_atk_6'
  | 'ren_atk_7'
  | 'ren_atk_8'
  | 'ren_atk_9'
  | 'ren_atk_10'
  | 'ren_atk_11'
  | 'ren_atk_12'
  | 'ren_atk_13'
  | 'ren_atk_14'
  | 'ren_atk_15'
  | 'ren_atk_16'
  | 'ren_atk_17'
  | 'ren_atk_18'
  | 'ren_atk_19'
  | 'ren_atk_20'
  | 'ren_atk_21'
  | 'ren_atk_22'
  | 'ren_atk_23';

export type Ren24ExtendedFrameName =
  | VelveraRunFrameName
  | RenBlink24FrameName
  | RenBasicAtk24FrameName;

export function resolveRenSheet24FrameIndex(progress: number): number {
  if (!Number.isFinite(progress)) return 0;
  const clamped = Math.max(0, Math.min(0.9999, progress));
  return Math.max(0, Math.min(REN_SHEET24_FRAME_COUNT - 1, Math.floor(clamped * REN_SHEET24_FRAME_COUNT)));
}

export function resolveRenBlinkFrame(progress: number): RenBlink24FrameName {
  return `blink_seq_${resolveRenSheet24FrameIndex(progress)}` as RenBlink24FrameName;
}

export function resolveRenBasicAtkFrame(progress: number): RenBasicAtk24FrameName {
  return `ren_atk_${resolveRenSheet24FrameIndex(progress)}` as RenBasicAtk24FrameName;
}

/**
 * Shared origin-to-destination X interpolation for Ren's 24-frame Blink cycle:
 * - Frames 1..4 (progress < 0.167): hold at origin during smoke/spark prep
 * - Frames 5..10 (0.167..0.417): fast eased dash streak toward destination
 * - Frames 11..24 (progress >= 0.417): settle at destination for dissolve burst, vortex reappear & stomp
 */
export function computeRenBlinkVisualX(startX: number, endX: number, progress: number): number {
  const sx = Number.isFinite(startX) ? startX : 0;
  const ex = Number.isFinite(endX) ? endX : sx;
  const p = Number.isFinite(progress) ? Math.max(0, Math.min(1, progress)) : 1;
  if (p < 0.167) return sx;
  if (p >= 0.417) return ex;
  const u = (p - 0.167) / 0.25;
  const eased = 1 - (1 - u) * (1 - u);
  return sx + (ex - sx) * eased;
}

export function getRenBlink24GridPos(
  frame: string
): { index: number; row: number; col: number } | null {
  if (!frame.startsWith('blink_seq_')) return null;
  const raw = Number(frame.slice(10));
  if (!Number.isFinite(raw)) return null;
  const index = Math.max(0, Math.min(REN_SHEET24_FRAME_COUNT - 1, Math.floor(raw)));
  return {
    index,
    row: Math.floor(index / 6),
    col: index % 6,
  };
}

export function getRenBasicAtk24GridPos(
  frame: string
): { index: number; row: number; col: number } | null {
  if (!frame.startsWith('ren_atk_')) return null;
  const raw = Number(frame.slice(8));
  if (!Number.isFinite(raw)) return null;
  const index = Math.max(0, Math.min(REN_SHEET24_FRAME_COUNT - 1, Math.floor(raw)));
  return {
    index,
    row: Math.floor(index / 6),
    col: index % 6,
  };
}

// Clean inner cell rects inside 1200x896 4x6 sprite sheets (excluding dark 1-3px divider lines)
const SHEET24_COL_BOUNDS: ReadonlyArray<readonly [number, number]> = [
  [2, 196],
  [203, 396],
  [403, 596],
  [603, 796],
  [803, 996],
  [1003, 1197],
];
const SHEET24_ROW_BOUNDS: ReadonlyArray<readonly [number, number]> = [
  [2, 220],
  [227, 445],
  [452, 670],
  [677, 894],
];

// Shared constant cell-to-360x300 calibration so all 24 frames (grounded, airborne slash, mid-air embers) stay aligned 1:1
const REN24_SCALE = 1.35;
const REN24_CELL_CENTER_X = 97;
const REN24_CELL_GROUND_Y = 207;
const REN24_OUT_ANCHOR_X = 180;
const REN24_OUT_FOOT_Y = 290;

interface SheetExtractConfig {
  bgR: number;
  bgG: number;
  bgB: number;
  edgeTol: number;
  isDarkVfxBg: boolean;
}

const SHEET_CONFIGS: Record<'blinkChar' | 'basicChar' | 'blinkVfx' | 'basicVfx', SheetExtractConfig> = {
  blinkChar: { bgR: 144, bgG: 144, bgB: 144, edgeTol: 18, isDarkVfxBg: false },
  basicChar: { bgR: 141, bgG: 141, bgB: 141, edgeTol: 18, isDarkVfxBg: false },
  blinkVfx: { bgR: 60, bgG: 63, bgB: 69, edgeTol: 11, isDarkVfxBg: true },
  basicVfx: { bgR: 66, bgG: 68, bgB: 72, edgeTol: 11, isDarkVfxBg: true },
};

function maxRgbDiff(r: number, g: number, b: number, br: number, bg: number, bb: number): number {
  const dr = r > br ? r - br : br - r;
  const dg = g > bg ? g - bg : bg - g;
  const db = b > bb ? b - bb : bb - b;
  return dr > dg ? (dr > db ? dr : db) : dg > db ? dg : db;
}

function extractRen24Cell(
  sheetImg: HTMLImageElement,
  index: number,
  cfg: SheetExtractConfig
): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const row = Math.floor(index / 6);
  const col = index % 6;
  const colBounds = SHEET24_COL_BOUNDS[col];
  const rowBounds = SHEET24_ROW_BOUNDS[row];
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

    const { bgR, bgG, bgB, edgeTol, isDarkVfxBg } = cfg;

    const isBackdropColor = (r: number, g: number, b: number, a: number, tol: number): boolean => {
      if (a === 0) return true;
      if (maxRgbDiff(r, g, b, bgR, bgG, bgB) > tol) return false;
      // Preserve warm brown/amber smoke and fire on dark-slate VFX sheets
      if (isDarkVfxBg && r > b + 2) return false;
      return true;
    };

    // 1. Edge-seeded flood-fill for exterior backdrop removal
    const trySeed = (lx: number, ly: number) => {
      const idx = ly * cw + lx;
      if (isBg[idx]) return;
      const p = idx * 4;
      if (isBackdropColor(d[p], d[p + 1], d[p + 2], d[p + 3], edgeTol)) {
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
        if (isBackdropColor(d[p], d[p + 1], d[p + 2], d[p + 3], edgeTol)) {
          isBg[n] = 1;
          queue[qTail++] = n;
        }
      };
      if (lx > 0) tryNbr(idx - 1);
      if (lx + 1 < cw) tryNbr(idx + 1);
      if (ly > 0) tryNbr(idx - cw);
      if (ly + 1 < ch) tryNbr(idx + cw);
    }

    // 2. Strip ONLY the exact top-left frame number badge (1..24), preserving detached embers & dust
    const digitW = index >= 9 ? 36 : 22;
    const digitH = 27;
    for (let ly = 0; ly < Math.min(ch, digitH); ly++) {
      for (let lx = 0; lx < Math.min(cw, digitW); lx++) {
        isBg[ly * cw + lx] = 1;
      }
    }

    // 3. Clear trapped interior backdrop pockets (between legs, katana, or inside smoke swirls)
    // WITHOUT discarding intentional detached sparks/embers/smoke wisps!
    const pocketVisited = new Uint8Array(total);
    const pocketTol = isDarkVfxBg ? 8 : 13;
    const minPocketSize = isDarkVfxBg ? 18 : 16;

    for (let i = 0; i < total; i++) {
      if (isBg[i] || pocketVisited[i]) continue;
      const p = i * 4;
      const diff = maxRgbDiff(d[p], d[p + 1], d[p + 2], bgR, bgG, bgB);
      if (diff > pocketTol) continue;
      if (isDarkVfxBg && d[p + 2] < d[p]) continue;

      let cHead = 0;
      let cTail = 0;
      pocketVisited[i] = 1;
      queue[cTail++] = i;
      let maxDiff = diff;

      while (cHead < cTail) {
        const idx = queue[cHead++];
        const lx = idx % cw;
        const ly = (idx / cw) | 0;
        const tryPocketNbr = (n: number) => {
          if (isBg[n] || pocketVisited[n]) return;
          const np = n * 4;
          const nd = maxRgbDiff(d[np], d[np + 1], d[np + 2], bgR, bgG, bgB);
          if (nd <= pocketTol && (!isDarkVfxBg || d[np + 2] >= d[np])) {
            if (nd > maxDiff) maxDiff = nd;
            pocketVisited[n] = 1;
            queue[cTail++] = n;
          }
        };
        if (lx > 0) tryPocketNbr(idx - 1);
        if (lx + 1 < cw) tryPocketNbr(idx + 1);
        if (ly > 0) tryPocketNbr(idx - cw);
        if (ly + 1 < ch) tryPocketNbr(idx + cw);
      }

      if (cTail >= minPocketSize && maxDiff <= pocketTol) {
        for (let k = 0; k < cTail; k++) {
          isBg[queue[k]] = 1;
        }
      }
    }

    // 4. Apply alpha, clean cool-slate halo fringes, and softly feather dust/streaks at cell boundaries
    for (let i = 0; i < total; i++) {
      const p = i * 4;
      if (isBg[i]) {
        d[p + 3] = 0;
        continue;
      }
      const r = d[p];
      const g = d[p + 1];
      const b = d[p + 2];
      const lx = i % cw;
      const ly = (i / cw) | 0;
      const touchesBg =
        (lx > 0 && isBg[i - 1] === 1) ||
        (lx + 1 < cw && isBg[i + 1] === 1) ||
        (ly > 0 && isBg[i - cw] === 1) ||
        (ly + 1 < ch && isBg[i + cw] === 1);

      const diff = maxRgbDiff(r, g, b, bgR, bgG, bgB);
      if (touchesBg) {
        if (isDarkVfxBg) {
          if (diff <= 18 && b >= r - 1) {
            const fade = Math.max(0, Math.min(1, (diff - 8) / 10));
            d[p + 3] = Math.round(d[p + 3] * fade * 0.78);
          }
        } else if (r > 116 && g > 116 && b > 116 && diff <= 25) {
          d[p + 3] = 0;
          continue;
        }
      } else if (isDarkVfxBg && diff <= 14 && b >= r && Math.abs(r - g) <= 4) {
        // Soften outer semi-slate compression haze inside dark VFX clouds without erasing warm embers
        const fade = Math.max(0, Math.min(1, (diff - 6) / 8));
        d[p + 3] = Math.round(d[p + 3] * (0.35 + 0.65 * fade));
      }

      // Smoothly feather trailing dust/motion streaks that touch the cell divider lines (x<10, x>=cw-8, y>=ch-5)
      if (d[p + 3] > 0) {
        let edgeFade = 1;
        if (lx < 10) edgeFade = Math.min(edgeFade, lx / 10);
        if (lx >= cw - 8) edgeFade = Math.min(edgeFade, (cw - 1 - lx) / 8);
        if (ly >= ch - 5) edgeFade = Math.min(edgeFade, (ch - 1 - ly) / 5);
        if (edgeFade < 1) {
          d[p + 3] = Math.round(d[p + 3] * Math.max(0, edgeFade));
        }
      }
    }

    wctx.putImageData(imgData, 0, 0);

    // 5. Find opaque bounds so empty cells return null safely and non-empty cells blit cleanly
    let fMinX = cw;
    let fMaxX = -1;
    let fMinY = ch;
    let fMaxY = -1;
    for (let ly = 0; ly < ch; ly++) {
      for (let lx = 0; lx < cw; lx++) {
        if (d[(ly * cw + lx) * 4 + 3] > 14) {
          if (lx < fMinX) fMinX = lx;
          if (lx > fMaxX) fMaxX = lx;
          if (ly < fMinY) fMinY = ly;
          if (ly > fMaxY) fMaxY = ly;
        }
      }
    }
    if (fMaxX < fMinX || fMaxY < fMinY) return null;

    const out = document.createElement('canvas');
    out.width = REN_SHEET24_CELL_W;
    out.height = REN_SHEET24_CELL_H;
    const octx = out.getContext('2d', { willReadFrequently: true });
    if (!octx) return null;
    octx.imageSmoothingEnabled = false;

    const cropW = fMaxX - fMinX + 1;
    const cropH = fMaxY - fMinY + 1;
    const dstX = Math.round(REN24_OUT_ANCHOR_X + (fMinX - REN24_CELL_CENTER_X) * REN24_SCALE);
    const dstY = Math.round(REN24_OUT_FOOT_Y + (fMinY - REN24_CELL_GROUND_Y) * REN24_SCALE);
    const dstW = Math.max(1, Math.round(cropW * REN24_SCALE));
    const dstH = Math.max(1, Math.round(cropH * REN24_SCALE));

    octx.drawImage(work, fMinX, fMinY, cropW, cropH, dstX, dstY, dstW, dstH);
    return out;
  } catch {
    return null;
  }
}

type SheetSlotKey = keyof typeof SHEET_CONFIGS;

interface SheetStore {
  path: string;
  cfg: SheetExtractConfig;
  img: HTMLImageElement | null;
  cache: Map<number, HTMLCanvasElement>;
  prewarmStarted: boolean;
}

const stores: Record<SheetSlotKey, SheetStore> = {
  blinkChar: {
    path: REN_BLINK_SHEET_24_PATH,
    cfg: SHEET_CONFIGS.blinkChar,
    img: null,
    cache: new Map(),
    prewarmStarted: false,
  },
  basicChar: {
    path: REN_BASIC_ATK_SHEET_24_PATH,
    cfg: SHEET_CONFIGS.basicChar,
    img: null,
    cache: new Map(),
    prewarmStarted: false,
  },
  blinkVfx: {
    path: REN_BLINK_VFX_SHEET_24_PATH,
    cfg: SHEET_CONFIGS.blinkVfx,
    img: null,
    cache: new Map(),
    prewarmStarted: false,
  },
  basicVfx: {
    path: REN_BASIC_ATK_VFX_SHEET_24_PATH,
    cfg: SHEET_CONFIGS.basicVfx,
    img: null,
    cache: new Map(),
    prewarmStarted: false,
  },
};

let preloadStarted = false;
const readyListeners = new Set<() => void>();

function notifyReady(): void {
  for (const cb of readyListeners) {
    try {
      cb();
    } catch {
      // Ignore unmounted UI listeners
    }
  }
}

function scheduleStorePrewarm(key: SheetSlotKey): void {
  const s = stores[key];
  if (s.prewarmStarted || typeof document === 'undefined') return;
  if (!s.img || !s.img.complete || s.img.naturalWidth <= 0) return;
  s.prewarmStarted = true;
  let nextIdx = 0;

  const step = () => {
    if (!s.img) return;
    const end = Math.min(REN_SHEET24_FRAME_COUNT, nextIdx + 4);
    for (let i = nextIdx; i < end; i++) {
      if (!s.cache.has(i)) {
        try {
          const c = extractRen24Cell(s.img, i, s.cfg);
          if (c) s.cache.set(i, c);
        } catch {
          // Skip faulty frame safely
        }
      }
    }
    nextIdx = end;
    if (nextIdx < REN_SHEET24_FRAME_COUNT) {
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

export function preloadRen24Sheets(): void {
  if (preloadStarted || typeof Image === 'undefined') return;
  preloadStarted = true;

  (Object.keys(stores) as SheetSlotKey[]).forEach((key) => {
    const s = stores[key];
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      scheduleStorePrewarm(key);
      notifyReady();
    };
    img.onerror = () => notifyReady();
    img.src = s.path;
    s.img = img;
  });
}

export function areRen24SheetsLoaded(): boolean {
  if (typeof Image === 'undefined') return false;
  if (!preloadStarted) preloadRen24Sheets();
  for (const key of Object.keys(stores) as SheetSlotKey[]) {
    const img = stores[key].img;
    if (!img || !img.complete || img.naturalWidth <= 0) return false;
  }
  return true;
}

export function subscribeRen24Ready(cb: () => void): () => void {
  readyListeners.add(cb);
  if (typeof Image !== 'undefined') {
    preloadRen24Sheets();
  }
  if (areRen24SheetsLoaded()) {
    cb();
  }
  return () => {
    readyListeners.delete(cb);
  };
}

function getLoadedStoreFrame(key: SheetSlotKey, index: number): HTMLCanvasElement | null {
  if (typeof Image === 'undefined') return null;
  if (!preloadStarted) preloadRen24Sheets();
  const safeIdx = Math.max(0, Math.min(REN_SHEET24_FRAME_COUNT - 1, Math.floor(index) || 0));
  const s = stores[key];
  const cached = s.cache.get(safeIdx);
  if (cached) return cached;
  if (s.img && s.img.complete && s.img.naturalWidth > 0) {
    const c = extractRen24Cell(s.img, safeIdx, s.cfg);
    if (c) {
      s.cache.set(safeIdx, c);
      scheduleStorePrewarm(key);
      return c;
    }
  }
  return null;
}

export function getLoadedRenBlink24Frame(index: number): HTMLCanvasElement | null {
  return getLoadedStoreFrame('blinkChar', index);
}

export function getLoadedRenBasicAtk24Frame(index: number): HTMLCanvasElement | null {
  return getLoadedStoreFrame('basicChar', index);
}

export function getLoadedRenBlinkVfx24Frame(index: number): HTMLCanvasElement | null {
  return getLoadedStoreFrame('blinkVfx', index);
}

export function getLoadedRenBasicAtkVfx24Frame(index: number): HTMLCanvasElement | null {
  return getLoadedStoreFrame('basicVfx', index);
}
