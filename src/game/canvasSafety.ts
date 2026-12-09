import type { LobbyRoomId } from './types';

export interface ClampedCanvasBackingSize {
  cssW: number;
  cssH: number;
  dpr: number;
  backingW: number;
  backingH: number;
  effectiveDprX: number;
  effectiveDprY: number;
}

export interface SafeSrcRect {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
}

export interface LobbyTransitionState {
  active: boolean;
  phase: 'none' | 'fade_out' | 'hold' | 'fade_in';
  timer: number;
  startedAtMs?: number;
  targetRoom: LobbyRoomId | null;
  spawnSide: 'left' | 'right' | 'monolith';
  swapped: boolean;
}

export interface StepLobbyTransitionResult {
  next: LobbyTransitionState;
  shouldSwapRoom: boolean;
  finished: boolean;
}

export const LOBBY_TRANSITION_MAX_SEC = 1.3;
export const LOBBY_TRANSITION_WATCHDOG_SEC = 2.2;
export const LOBBY_TRANSITION_WALL_TIMEOUT_MS = 2200;
export const TARGET_RENDER_FPS = 30;
export const TARGET_FRAME_INTERVAL_MS = 1000 / TARGET_RENDER_FPS;
export const MAX_FRAME_DT_SEC = 0.067;

export function safeFinite(value: number, fallback = 0): number {
  return Number.isFinite(value) ? value : fallback;
}

export function clampFrameIndex(index: number, length: number): number {
  if (!Number.isFinite(length) || length <= 0) return 0;
  const maxIdx = Math.max(0, Math.floor(length) - 1);
  if (!Number.isFinite(index)) return 0;
  return Math.max(0, Math.min(maxIdx, Math.floor(index)));
}

export interface FramePacingState {
  lastStepAtMs: number;
  nextFrameDueMs: number;
}

export interface StepFramePacingResult {
  shouldRender: boolean;
  dt: number;
  rawDt: number;
  next: FramePacingState;
}

export function createFramePacingState(): FramePacingState {
  return {
    lastStepAtMs: 0,
    nextFrameDueMs: 0,
  };
}

export function stepFramePacing(
  state: FramePacingState,
  nowMs: number,
  targetFps = TARGET_RENDER_FPS
): StepFramePacingResult {
  const safeFps = Number.isFinite(targetFps) && targetFps > 0 ? targetFps : TARGET_RENDER_FPS;
  const intervalMs = 1000 / safeFps;
  if (!Number.isFinite(nowMs) || nowMs < 0) {
    return {
      shouldRender: false,
      dt: 0,
      rawDt: 0,
      next: state,
    };
  }

  if (state.lastStepAtMs <= 0) {
    const baseDt = Math.min(1 / safeFps, MAX_FRAME_DT_SEC);
    return {
      shouldRender: true,
      dt: baseDt,
      rawDt: baseDt,
      next: {
        lastStepAtMs: nowMs,
        nextFrameDueMs: nowMs + intervalMs,
      },
    };
  }

  // Allow tiny 1.5ms tolerance so 60Hz/90Hz/120Hz vblanks align cleanly to 30 FPS without dropping to 20 FPS
  if (nowMs + 1.5 < state.nextFrameDueMs) {
    return {
      shouldRender: false,
      dt: 0,
      rawDt: 0,
      next: state,
    };
  }

  const rawDt = Math.max(0, (nowMs - state.lastStepAtMs) / 1000);
  const dt = Math.min(rawDt > 0 ? rawDt : 1 / safeFps, MAX_FRAME_DT_SEC);
  let nextFrameDueMs = state.nextFrameDueMs + intervalMs;
  if (!Number.isFinite(nextFrameDueMs) || nextFrameDueMs <= nowMs + 1.5) {
    nextFrameDueMs = nowMs + intervalMs;
  }

  return {
    shouldRender: true,
    dt,
    rawDt,
    next: {
      lastStepAtMs: nowMs,
      nextFrameDueMs,
    },
  };
}

export function createIdleLobbyTransition(): LobbyTransitionState {
  return {
    active: false,
    phase: 'none',
    timer: 0,
    startedAtMs: undefined,
    targetRoom: null,
    spawnSide: 'left',
    swapped: false,
  };
}

export function clampCanvasBackingSize(
  cssW: number,
  cssH: number,
  rawDpr: number,
  maxPixels = 2_200_000,
  maxDim = 2048
): ClampedCanvasBackingSize {
  const safeCssW = Math.max(
    320,
    Math.round(Number.isFinite(cssW) && cssW > 0 ? cssW : 1280)
  );
  const safeCssH = Math.max(
    240,
    Math.round(Number.isFinite(cssH) && cssH > 0 ? cssH : 720)
  );
  const safeMaxPixels =
    Number.isFinite(maxPixels) && maxPixels >= 320 * 240 ? maxPixels : 2_200_000;
  const safeMaxDim = Number.isFinite(maxDim) && maxDim >= 320 ? maxDim : 2048;

  const isCompactMobile = safeCssW <= 960 || safeCssH <= 540;
  const dprCap = isCompactMobile ? 1.25 : 1.5;
  const finiteDpr =
    Number.isFinite(rawDpr) && rawDpr > 0 ? Math.max(1, Math.min(dprCap, rawDpr)) : 1;

  let backingW = Math.max(1, Math.round(safeCssW * finiteDpr));
  let backingH = Math.max(1, Math.round(safeCssH * finiteDpr));

  const axisShrink = Math.min(1, safeMaxDim / backingW, safeMaxDim / backingH);
  const area = backingW * backingH;
  const areaShrink = area > safeMaxPixels ? Math.sqrt(safeMaxPixels / area) : 1;
  const shrink = Math.min(axisShrink, areaShrink);

  let effectiveDpr = finiteDpr;
  if (shrink < 1) {
    effectiveDpr = Math.max(0.25, finiteDpr * shrink);
    backingW = Math.max(1, Math.min(safeMaxDim, Math.round(safeCssW * effectiveDpr)));
    backingH = Math.max(1, Math.min(safeMaxDim, Math.round(safeCssH * effectiveDpr)));
  }

  return {
    cssW: safeCssW,
    cssH: safeCssH,
    dpr: effectiveDpr,
    backingW,
    backingH,
    effectiveDprX: backingW / safeCssW,
    effectiveDprY: backingH / safeCssH,
  };
}

export function computeSafeSrcRect(
  srcW: number,
  srcH: number,
  sx: number,
  sy: number,
  sw: number,
  sh: number
): SafeSrcRect | null {
  if (
    !Number.isFinite(srcW) ||
    !Number.isFinite(srcH) ||
    !Number.isFinite(sx) ||
    !Number.isFinite(sy) ||
    !Number.isFinite(sw) ||
    !Number.isFinite(sh)
  ) {
    return null;
  }
  const intW = Math.floor(srcW);
  const intH = Math.floor(srcH);
  if (intW <= 0 || intH <= 0 || sw <= 0 || sh <= 0) {
    return null;
  }
  const x0 = Math.max(0, Math.min(intW - 1, Math.floor(sx)));
  const y0 = Math.max(0, Math.min(intH - 1, Math.floor(sy)));
  const x1 = Math.max(x0, Math.min(intW, Math.ceil(sx + sw)));
  const y1 = Math.max(y0, Math.min(intH, Math.ceil(sy + sh)));
  const cw = x1 - x0;
  const ch = y1 - y0;
  if (cw <= 0 || ch <= 0) {
    return null;
  }
  return { sx: x0, sy: y0, sw: cw, sh: ch };
}

export function computeLobbyTransitionAlpha(
  phase: LobbyTransitionState['phase'],
  timer: number,
  active: boolean,
  startedAtMs?: number,
  nowMs?: number
): number {
  if (!active || phase === 'none' || !Number.isFinite(timer)) return 0;
  if (
    typeof startedAtMs === 'number' &&
    Number.isFinite(startedAtMs) &&
    startedAtMs > 0 &&
    typeof nowMs === 'number' &&
    Number.isFinite(nowMs) &&
    nowMs - startedAtMs >= LOBBY_TRANSITION_WALL_TIMEOUT_MS
  ) {
    return 0;
  }
  const t = Math.max(0, timer);
  if (t >= LOBBY_TRANSITION_WATCHDOG_SEC) return 0;
  if (phase === 'fade_out') {
    return Math.max(0, Math.min(1, t / 0.44));
  }
  if (phase === 'hold') {
    return 1;
  }
  if (phase === 'fade_in') {
    return Math.max(0, Math.min(1, 1 - (t - 0.82) / 0.48));
  }
  return 0;
}

export function stepLobbyTransition(
  state: LobbyTransitionState,
  dt: number,
  nowMs?: number
): StepLobbyTransitionResult {
  if (!state.active) {
    return {
      next: state.phase === 'none' ? state : createIdleLobbyTransition(),
      shouldSwapRoom: false,
      finished: false,
    };
  }

  const wallExpired =
    typeof state.startedAtMs === 'number' &&
    Number.isFinite(state.startedAtMs) &&
    state.startedAtMs > 0 &&
    typeof nowMs === 'number' &&
    Number.isFinite(nowMs) &&
    nowMs - state.startedAtMs >= LOBBY_TRANSITION_WALL_TIMEOUT_MS;

  if (wallExpired) {
    return {
      next: createIdleLobbyTransition(),
      shouldSwapRoom: !state.swapped && Boolean(state.targetRoom),
      finished: true,
    };
  }

  const safeTimer = Number.isFinite(state.timer) && state.timer >= 0 ? state.timer : 0;
  const safeDt = Number.isFinite(dt) && dt >= 0 ? Math.min(dt, 0.1) : 0.016;
  const nextTimer = safeTimer + safeDt;
  const startedAtMs =
    typeof state.startedAtMs === 'number' && Number.isFinite(state.startedAtMs)
      ? state.startedAtMs
      : typeof nowMs === 'number' && Number.isFinite(nowMs)
        ? nowMs
        : undefined;

  if (nextTimer >= LOBBY_TRANSITION_MAX_SEC || nextTimer >= LOBBY_TRANSITION_WATCHDOG_SEC) {
    return {
      next: createIdleLobbyTransition(),
      shouldSwapRoom: !state.swapped && Boolean(state.targetRoom),
      finished: true,
    };
  }

  if (nextTimer < 0.44) {
    return {
      next: {
        ...state,
        startedAtMs,
        phase: 'fade_out',
        timer: nextTimer,
      },
      shouldSwapRoom: false,
      finished: false,
    };
  }

  if (nextTimer < 0.82) {
    const shouldSwapRoom = !state.swapped && Boolean(state.targetRoom);
    return {
      next: {
        ...state,
        startedAtMs,
        phase: 'hold',
        timer: nextTimer,
        swapped: state.swapped || shouldSwapRoom,
      },
      shouldSwapRoom,
      finished: false,
    };
  }

  const shouldSwapRoom = !state.swapped && Boolean(state.targetRoom);
  return {
    next: {
      ...state,
      startedAtMs,
      phase: 'fade_in',
      timer: nextTimer,
      swapped: state.swapped || shouldSwapRoom,
    },
    shouldSwapRoom,
    finished: false,
  };
}

export function getDrawSourceSize(
  src: HTMLCanvasElement | HTMLImageElement | null | undefined
): { w: number; h: number } | null {
  if (!src) return null;
  if ('naturalWidth' in src) {
    if (
      !src.complete ||
      !Number.isFinite(src.naturalWidth) ||
      !Number.isFinite(src.naturalHeight) ||
      src.naturalWidth <= 0 ||
      src.naturalHeight <= 0
    ) {
      return null;
    }
    return { w: src.naturalWidth, h: src.naturalHeight };
  }
  if (
    !Number.isFinite(src.width) ||
    !Number.isFinite(src.height) ||
    src.width <= 0 ||
    src.height <= 0
  ) {
    return null;
  }
  return { w: src.width, h: src.height };
}

export function safeCreateOffscreenCanvas(
  width: number,
  height: number,
  contextOptions?: CanvasRenderingContext2DSettings
): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } | null {
  if (typeof document === 'undefined') return null;
  const w = Number.isFinite(width) ? Math.max(1, Math.min(4096, Math.round(width))) : 0;
  const h = Number.isFinite(height) ? Math.max(1, Math.min(2048, Math.round(height))) : 0;
  if (w <= 0 || h <= 0) return null;
  try {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = contextOptions
      ? canvas.getContext('2d', contextOptions)
      : canvas.getContext('2d');
    if (!ctx) return null;
    ctx.imageSmoothingEnabled = false;
    return { canvas, ctx };
  } catch {
    return null;
  }
}

export function safeDrawImage(
  ctx: CanvasRenderingContext2D | null | undefined,
  src: HTMLCanvasElement | HTMLImageElement | null | undefined,
  dx: number,
  dy: number,
  dw?: number,
  dh?: number
): boolean {
  if (!ctx || !Number.isFinite(dx) || !Number.isFinite(dy)) return false;
  const size = getDrawSourceSize(src);
  if (!size || !src) return false;
  try {
    if (dw !== undefined && dh !== undefined) {
      if (!Number.isFinite(dw) || !Number.isFinite(dh) || dw <= 0 || dh <= 0) {
        return false;
      }
      ctx.drawImage(src, dx, dy, dw, dh);
    } else {
      ctx.drawImage(src, dx, dy);
    }
    return true;
  } catch {
    return false;
  }
}

export function safeDrawImageSliced(
  ctx: CanvasRenderingContext2D | null | undefined,
  src: HTMLCanvasElement | HTMLImageElement | null | undefined,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  dx: number,
  dy: number,
  dw: number,
  dh: number
): boolean {
  if (
    !ctx ||
    !Number.isFinite(dx) ||
    !Number.isFinite(dy) ||
    !Number.isFinite(dw) ||
    !Number.isFinite(dh) ||
    dw <= 0 ||
    dh <= 0
  ) {
    return false;
  }
  const size = getDrawSourceSize(src);
  if (!size || !src) return false;
  const rect = computeSafeSrcRect(size.w, size.h, sx, sy, sw, sh);
  if (!rect) return false;

  // Adjust destination coordinates if source rectangle was clipped at boundary
  const scaleX = dw / sw;
  const scaleY = dh / sh;
  const adjDx = dx + (rect.sx - sx) * scaleX;
  const adjDy = dy + (rect.sy - sy) * scaleY;
  const adjDw = rect.sw * scaleX;
  const adjDh = rect.sh * scaleY;
  if (
    !Number.isFinite(adjDx) ||
    !Number.isFinite(adjDy) ||
    !Number.isFinite(adjDw) ||
    !Number.isFinite(adjDh) ||
    adjDw <= 0 ||
    adjDh <= 0
  ) {
    return false;
  }
  try {
    ctx.drawImage(src, rect.sx, rect.sy, rect.sw, rect.sh, adjDx, adjDy, adjDw, adjDh);
    return true;
  } catch {
    return false;
  }
}
