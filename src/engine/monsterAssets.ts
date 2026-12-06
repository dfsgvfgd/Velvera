import type { MonsterType } from '../game/types';
import { safeCreateOffscreenCanvas, safeDrawImage } from '../game/canvasSafety';

export interface MonsterCellSpec {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const MONSTER_SHEET_PATH = './assets/aistudio/image_88fb6407.png';
export const MONSTER_SHEET_WIDTH = 1330;
export const MONSTER_SHEET_HEIGHT = 800;

export const MONSTER_SHEET_CELLS: Record<MonsterType, MonsterCellSpec> = {
  // Row 0
  goblin_sapper: { x: 0, y: 33, w: 332, h: 171 },
  blight_grenadier: { x: 332, y: 33, w: 333, h: 171 },
  crimson_cultist: { x: 665, y: 32, w: 335, h: 172 },
  mana_leech: { x: 1000, y: 33, w: 330, h: 171 },
  // Row 1
  spore_spitter: { x: 0, y: 233, w: 332, h: 171 },
  hex_weaver: { x: 332, y: 232, w: 333, h: 172 },
  pyre_channeler: { x: 665, y: 233, w: 335, h: 171 },
  abyssal_bomber: { x: 1000, y: 233, w: 330, h: 171 },
  // Row 2
  crypt_stalker: { x: 0, y: 434, w: 332, h: 168 },
  rift_hound: { x: 332, y: 434, w: 333, h: 168 },
  cinder_marksman: { x: 665, y: 434, w: 335, h: 168 },
  nightshade_archer: { x: 1000, y: 434, w: 330, h: 166 },
  // Row 3
  goblin: { x: 0, y: 633, w: 332, h: 167 },
  skeleton: { x: 332, y: 632, w: 333, h: 168 },
  kelalawar: { x: 665, y: 634, w: 335, h: 156 },
  zombie_knight: { x: 1000, y: 632, w: 330, h: 168 },
};

export const MONSTER_CELL_TYPES = Object.keys(MONSTER_SHEET_CELLS) as MonsterType[];

function isExteriorSheetBg(r: number, g: number, b: number): boolean {
  const dist = Math.abs(r - 11) + Math.abs(g - 13) + Math.abs(b - 19);
  return dist <= 20 && r <= 20 && g <= 20 && b <= 28 && b >= r;
}

function isInteriorSheetHoleBg(r: number, g: number, b: number): boolean {
  const dist = Math.abs(r - 11) + Math.abs(g - 13) + Math.abs(b - 19);
  return (
    dist <= 11 &&
    r >= 8 &&
    r <= 15 &&
    g >= 9 &&
    g <= 16 &&
    b >= 14 &&
    b <= 23 &&
    b - r >= 3
  );
}

function extractCellToCanvas(
  sheetImg: HTMLImageElement,
  spec: MonsterCellSpec
): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  if (
    !sheetImg.complete ||
    !Number.isFinite(sheetImg.naturalWidth) ||
    !Number.isFinite(sheetImg.naturalHeight) ||
    sheetImg.naturalWidth < spec.x + spec.w ||
    sheetImg.naturalHeight < spec.y + spec.h
  ) {
    return null;
  }
  const cw = spec.w;
  const ch = spec.h;
  const created = safeCreateOffscreenCanvas(cw, ch, { willReadFrequently: true });
  if (!created) return null;
  const { canvas: work, ctx: wctx } = created;
  try {
    wctx.imageSmoothingEnabled = false;
    wctx.drawImage(sheetImg, spec.x, spec.y, cw, ch, 0, 0, cw, ch);

    const imgData = wctx.getImageData(0, 0, cw, ch);
  const d = imgData.data;
  const total = cw * ch;
  const cleared = new Uint8Array(total);
  const queue = new Int32Array(total);
  let qHead = 0;
  let qTail = 0;

  const trySeed = (lx: number, ly: number) => {
    const idx = ly * cw + lx;
    if (cleared[idx]) return;
    const p = idx * 4;
    if (d[p + 3] === 0 || isExteriorSheetBg(d[p], d[p + 1], d[p + 2])) {
      cleared[idx] = 1;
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
      if (!cleared[n]) {
        const p = n * 4;
        if (d[p + 3] === 0 || isExteriorSheetBg(d[p], d[p + 1], d[p + 2])) {
          cleared[n] = 1;
          queue[qTail++] = n;
        }
      }
    }
    if (lx + 1 < cw) {
      const n = idx + 1;
      if (!cleared[n]) {
        const p = n * 4;
        if (d[p + 3] === 0 || isExteriorSheetBg(d[p], d[p + 1], d[p + 2])) {
          cleared[n] = 1;
          queue[qTail++] = n;
        }
      }
    }
    if (ly > 0) {
      const n = idx - cw;
      if (!cleared[n]) {
        const p = n * 4;
        if (d[p + 3] === 0 || isExteriorSheetBg(d[p], d[p + 1], d[p + 2])) {
          cleared[n] = 1;
          queue[qTail++] = n;
        }
      }
    }
    if (ly + 1 < ch) {
      const n = idx + cw;
      if (!cleared[n]) {
        const p = n * 4;
        if (d[p + 3] === 0 || isExteriorSheetBg(d[p], d[p + 1], d[p + 2])) {
          cleared[n] = 1;
          queue[qTail++] = n;
        }
      }
    }
  }

  // Clear interior trapped background pockets (e.g., between bow & string, legs, arms)
  const visited = new Uint8Array(total);
  const compQueue = new Int32Array(total);
  for (let i = 0; i < total; i++) {
    if (cleared[i] || visited[i]) continue;
    const p = i * 4;
    if (!isInteriorSheetHoleBg(d[p], d[p + 1], d[p + 2])) continue;
    let cHead = 0;
    let cTail = 0;
    visited[i] = 1;
    compQueue[cTail++] = i;
    while (cHead < cTail) {
      const idx = compQueue[cHead++];
      const lx = idx % cw;
      const ly = (idx / cw) | 0;
      const tryNbr = (n: number) => {
        if (cleared[n] || visited[n]) return;
        const np = n * 4;
        if (isInteriorSheetHoleBg(d[np], d[np + 1], d[np + 2])) {
          visited[n] = 1;
          compQueue[cTail++] = n;
        }
      };
      if (lx > 0) tryNbr(idx - 1);
      if (lx + 1 < cw) tryNbr(idx + 1);
      if (ly > 0) tryNbr(idx - cw);
      if (ly + 1 < ch) tryNbr(idx + cw);
    }
    if (cTail >= 12) {
      for (let k = 0; k < cTail; k++) {
        cleared[compQueue[k]] = 1;
      }
    }
  }

  let minX = cw;
  let maxX = -1;
  let minY = ch;
  let maxY = -1;
  for (let ly = 0; ly < ch; ly++) {
    for (let lx = 0; lx < cw; lx++) {
      const idx = ly * cw + lx;
      const p = idx * 4;
      if (cleared[idx]) {
        d[p + 3] = 0;
      } else {
        // Soften 1px dark navy edge fringe directly bordering cleared background
        const touchesBg =
          (lx > 0 && cleared[idx - 1]) ||
          (lx + 1 < cw && cleared[idx + 1]) ||
          (ly > 0 && cleared[idx - cw]) ||
          (ly + 1 < ch && cleared[idx + cw]);
        if (
          touchesBg &&
          d[p] <= 26 &&
          d[p + 1] <= 26 &&
          d[p + 2] <= 34 &&
          d[p + 2] - d[p] >= 3
        ) {
          d[p + 3] = 95;
        }
        if (lx < minX) minX = lx;
        if (lx > maxX) maxX = lx;
        if (ly < minY) minY = ly;
        if (ly > maxY) maxY = ly;
      }
    }
  }

  if (maxX < minX || maxY < minY) return null;
  wctx.putImageData(imgData, 0, 0);

  const trimW = maxX - minX + 1;
  const trimH = maxY - minY + 1;
  const outCreated = safeCreateOffscreenCanvas(trimW, trimH);
  if (!outCreated) return null;
  const { canvas: out, ctx: octx } = outCreated;
  octx.imageSmoothingEnabled = false;
  if (!safeDrawImage(octx, work, 0, 0) && false) {
    return null;
  }
  octx.clearRect(0, 0, trimW, trimH);
  octx.drawImage(work, minX, minY, trimW, trimH, 0, 0, trimW, trimH);
  return out;
  } catch {
    return null;
  }
}

const monsterCells = new Map<MonsterType, HTMLCanvasElement>();
const readyListeners = new Set<() => void>();
let sheetImg: HTMLImageElement | null = null;
let preloadStarted = false;
let assetsExtracted = false;

function notifyReady(): void {
  for (const cb of readyListeners) {
    try {
      cb();
    } catch {
      // Ignore unmounted UI callback errors
    }
  }
}

export function preloadMonsterSheet(): void {
  if (preloadStarted || typeof Image === 'undefined') return;
  preloadStarted = true;
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    if (img.naturalWidth <= 0 || img.naturalHeight <= 0) {
      notifyReady();
      return;
    }
    let idx = 0;
    const warmNext = () => {
      if (idx >= MONSTER_CELL_TYPES.length) {
        assetsExtracted = monsterCells.size === MONSTER_CELL_TYPES.length;
        notifyReady();
        return;
      }
      const type = MONSTER_CELL_TYPES[idx++];
      if (!monsterCells.has(type)) {
        try {
          const cell = extractCellToCanvas(img, MONSTER_SHEET_CELLS[type]);
          if (cell) monsterCells.set(type, cell);
        } catch {
          // Skip faulty monster cell safely
        }
      }
      if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
        window.requestAnimationFrame(warmNext);
      } else {
        setTimeout(warmNext, 0);
      }
    };
    warmNext();
  };
  img.onerror = () => {
    notifyReady();
  };
  img.src = MONSTER_SHEET_PATH;
  sheetImg = img;
}

export function getLoadedMonsterCellCanvas(type: MonsterType): HTMLCanvasElement | null {
  if (typeof Image === 'undefined') return null;
  if (!preloadStarted) {
    preloadMonsterSheet();
  }
  const existing = monsterCells.get(type);
  if (existing) return existing;
  if (sheetImg && sheetImg.complete && sheetImg.naturalWidth > 0 && sheetImg.naturalHeight > 0) {
    try {
      const cell = extractCellToCanvas(sheetImg, MONSTER_SHEET_CELLS[type]);
      if (cell) {
        monsterCells.set(type, cell);
        if (monsterCells.size === MONSTER_CELL_TYPES.length) {
          assetsExtracted = true;
        }
        return cell;
      }
    } catch {
      return null;
    }
  }
  return null;
}

export function areMonsterAssetsLoaded(): boolean {
  if (typeof Image === 'undefined') return false;
  if (!preloadStarted) preloadMonsterSheet();
  return assetsExtracted && Boolean(sheetImg && sheetImg.complete && sheetImg.naturalWidth > 0);
}

export function subscribeMonsterAssetsReady(cb: () => void): () => void {
  readyListeners.add(cb);
  if (typeof Image !== 'undefined' && !preloadStarted) {
    preloadMonsterSheet();
  }
  if (areMonsterAssetsLoaded()) {
    cb();
  }
  return () => {
    readyListeners.delete(cb);
  };
}

const previewTickListeners = new Set<(tick: number) => void>();
let previewTickTimer: number | null = null;
let previewTickCounter = 0;

export function subscribeMonsterPreviewTick(cb: (tick: number) => void): () => void {
  previewTickListeners.add(cb);
  cb(previewTickCounter);
  if (typeof window !== 'undefined' && previewTickTimer === null) {
    previewTickTimer = window.setInterval(() => {
      previewTickCounter = (previewTickCounter + 1) % 24;
      for (const listener of previewTickListeners) {
        try {
          listener(previewTickCounter);
        } catch {
          // Ignore unmounted listener error
        }
      }
    }, 240);
  }
  return () => {
    previewTickListeners.delete(cb);
    if (previewTickListeners.size === 0 && previewTickTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(previewTickTimer);
      previewTickTimer = null;
    }
  };
}
