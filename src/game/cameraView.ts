export const VIEW_WORLD_W = 1280;
export const VIEW_WORLD_H = 720;

export type ViewportCameraMode = 'title' | 'lobby' | 'playing' | 'paused' | 'gameover';

export interface ViewportCameraFit {
  scale: number;
  visibleWorldW: number;
  visibleWorldH: number;
  offsetX: number;
  offsetY: number;
  isCompactMobile: boolean;
}

/**
 * Computes responsive world-to-CSS scale and visible world bounds.
 * On compact mobile landscape viewports (h <= 520 or w <= 960), keeps characters
 * large and crisp (~85-108px CSS height) while maintaining wide platform & boss visibility.
 */
export function computeViewportCameraFit(
  viewW: number,
  viewH: number,
  activeWorldW: number,
  activeWorldH: number
): ViewportCameraFit {
  const safeW = Math.max(320, Math.round(Number.isFinite(viewW) && viewW > 0 ? viewW : VIEW_WORLD_W));
  const safeH = Math.max(240, Math.round(Number.isFinite(viewH) && viewH > 0 ? viewH : VIEW_WORLD_H));
  const safeWorldW = Number.isFinite(activeWorldW) && activeWorldW > 0 ? activeWorldW : VIEW_WORLD_W;
  const safeWorldH = Number.isFinite(activeWorldH) && activeWorldH > 0 ? activeWorldH : VIEW_WORLD_H;
  const scaleX = safeW / VIEW_WORLD_W;
  const scaleY = safeH / VIEW_WORLD_H;
  const isCompactMobile = safeH <= 520 || safeW <= 960;

  let scale: number;
  if (isCompactMobile) {
    scale = Math.max(0.56, Math.min(0.92, Math.min(safeW / 1060, safeH / 490)));
  } else {
    scale = Math.min(scaleX, scaleY);
    if (safeW > VIEW_WORLD_W && safeH > VIEW_WORLD_H) {
      scale = Math.max(scaleX, scaleY * 0.92);
    }
  }
  if (!Number.isFinite(scale) || scale <= 0) {
    scale = 1;
  }

  const visibleWorldW = safeW / scale;
  const visibleWorldH = safeH / scale;
  const offsetX = Math.max(0, (safeW - safeWorldW * scale) * 0.5);
  const offsetY = Math.max(0, (safeH - safeWorldH * scale) * 0.5);

  return {
    scale,
    visibleWorldW,
    visibleWorldH,
    offsetX,
    offsetY,
    isCompactMobile,
  };
}

/**
 * Computes target vertical camera offset so both Lobby and Dungeon main ground floors
 * remain clearly visible above mobile touch controls rather than clipped or letterboxed.
 */
export function computeTargetCameraY(params: {
  mode: ViewportCameraMode;
  playerY: number;
  playerH: number;
  visibleWorldH: number;
  worldH: number;
  lobbyGroundY?: number;
}): number {
  const { mode, playerY, playerH, visibleWorldH, worldH, lobbyGroundY = 530 } = params;
  if (mode === 'title') return 0;

  const safeVisibleH = Number.isFinite(visibleWorldH) && visibleWorldH > 0 ? visibleWorldH : VIEW_WORLD_H;
  const safeWorldH = Number.isFinite(worldH) && worldH > 0 ? worldH : VIEW_WORLD_H;
  const maxCamY = Math.max(0, safeWorldH - safeVisibleH);
  if (maxCamY <= 0) return 0;

  if (mode === 'lobby') {
    const desiredGroundFocus = lobbyGroundY - safeVisibleH * 0.74;
    const clamped = Math.max(0, Math.min(maxCamY, desiredGroundFocus));
    return Number.isFinite(clamped) ? clamped : 0;
  }

  const safePy = Number.isFinite(playerY) ? playerY : 0;
  const safePh = Number.isFinite(playerH) ? playerH : 0;
  const playerCenterY = safePy + safePh * 0.5;
  const clamped = Math.max(0, Math.min(maxCamY, playerCenterY - safeVisibleH * 0.52));
  return Number.isFinite(clamped) ? clamped : 0;
}

/**
 * Adds screen-shake trauma with diminishing returns so rapid multi-hits
 * stay responsive without pinning shake intensity to 1.0 indefinitely.
 */
export function addDampedTrauma(
  currentTrauma: number,
  impulse: number,
  maxCap = 0.78
): number {
  const clampedCur = Math.max(0, Math.min(1, currentTrauma));
  const clampedImpulse = Math.max(0, Math.min(1, impulse));
  const effectiveCap = Math.max(clampedCur, Math.min(1, maxCap));
  const next =
    clampedCur >= clampedImpulse
      ? clampedCur + clampedImpulse * 0.22
      : clampedImpulse + clampedCur * 0.25;
  return Math.min(effectiveCap, next);
}

/**
 * Computes integer pixel-snapped screen-shake offsets with smooth multi-frequency
 * oscillation (zero subpixel blur and zero per-frame allocations).
 */
export function computePixelScreenShake(
  trauma: number,
  timeSec: number,
  maxDisplacementPx = 9
): { x: number; y: number } {
  if (trauma <= 0.04) {
    return { x: 0, y: 0 };
  }
  const mag = trauma * trauma * maxDisplacementPx;
  if (mag < 0.45) {
    return { x: 0, y: 0 };
  }
  const rawX = Math.sin(timeSec * 52.0) * 0.65 + Math.cos(timeSec * 83.0) * 0.35;
  const rawY = Math.cos(timeSec * 47.0) * 0.65 + Math.sin(timeSec * 71.0) * 0.35;
  const x = Math.round(rawX * mag) || 0;
  const y = Math.round(rawY * mag) || 0;
  return { x, y };
}

