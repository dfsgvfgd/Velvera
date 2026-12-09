import {
  BLADE_AURAS,
  getVelveraSkinTheme,
  getVelveraSkinVisualColors,
  LUNA_SCYTHE_STYLES,
  LYRA_WEAPON_STYLES,
  LYRIA_WEAPON_STYLES,
  REN_WEAPON_STYLES,
  WITCH_WEAPON_STYLES,
} from '../game/progression';
import type {
  BladeAuraId,
  BladeStyleId,
  LyraWeaponId,
  LyriaWeaponId,
  MonsterType,
  RenSkinId,
  RenWeaponId,
  ScytheWeaponId,
  VelveraSkinTheme,
  WitchWeaponId,
} from '../game/types';
import {
  getLoadedLyraPoseImage,
  getLoadedLyriaPoseImage,
  getLoadedRenPoseImage,
  getLoadedRenRun24Frame,
  getLoadedRenSkinPoseImage,
  getLoadedSeraphinaPoseImage,
  getRenRun24GridPos,
  getSheetPoseKey,
  preloadAllHeroSheetImages,
  REN_RUN_CELL_H,
  REN_RUN_CELL_W,
} from './heroSheetAssets';
import {
  getLoadedRenBasicAtk24Frame,
  getLoadedRenBasicAtk8Frame,
  getLoadedRenBlink24Frame,
  getLoadedRenBlink8Frame,
  getRenBasicAtk24GridPos,
  getRenBasicAtk8GridPos,
  getRenBlink24GridPos,
  getRenBlink8GridPos,
  REN_SHEET24_CELL_H,
  REN_SHEET24_CELL_W,
  REN_SHEET8_CELL_H,
  REN_SHEET8_CELL_W,
  type RenBasicAtk24FrameName,
  type RenBasicAtk8FrameName,
  type RenBlink24FrameName,
  type RenBlink8FrameName,
} from './ren24Assets';
import {
  getLoadedLunaPoseImage,
  getLunaPoseKey,
  preloadLunaImages,
} from './lunaAssets';
import {
  getLoadedVelveraDualBladesImage,
  getLoadedVelveraPoseImage,
  getLoadedVelveraRun24Frame,
  getVelveraPoseKey,
  getVelveraRun24GridPos,
  preloadVelveraImages,
  VELVERA_RUN_CELL_H,
  VELVERA_RUN_CELL_W,
} from './velveraAssets';
import {
  getLoadedMonsterCellCanvas,
  preloadMonsterSheet,
} from './monsterAssets';
import { safeDrawImage, safeDrawImageSliced } from '../game/canvasSafety';

export type VelveraAnimFrame =
  | 'idle0'
  | 'idle1'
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
  | 'run23'
  | 'jump'
  | 'fall'
  | 'slash1'
  | 'slash2'
  | 'slash3'
  | 'slash_seq_0'
  | 'slash_seq_1'
  | 'slash_seq_2'
  | 'slash_seq_3'
  | 'slash_seq_4'
  | 'slash_seq_5'
  | 'slash_seq_6'
  | 'slash_seq_7'
  | 'slash_seq_8'
  | 'slash_seq_9'
  | 'dash'
  | 'cast'
  | RenBlink24FrameName
  | RenBasicAtk24FrameName
  | RenBlink8FrameName
  | RenBasicAtk8FrameName;

export type EnemyAnimPose = 'idle' | 'walk' | 'windup' | 'attack' | 'recover';
export type MonsterAnimFrame = 0 | 1 | 2 | 3;

const rawSpriteCache = new Map<string, HTMLCanvasElement>();
const MAX_SPRITE_CACHE = 340;
const spriteCache = {
  get(key: string): HTMLCanvasElement | undefined {
    const entry = rawSpriteCache.get(key);
    if (!entry) return undefined;
    if (
      !Number.isFinite(entry.width) ||
      !Number.isFinite(entry.height) ||
      entry.width <= 0 ||
      entry.height <= 0
    ) {
      rawSpriteCache.delete(key);
      return undefined;
    }
    return entry;
  },
  set(key: string, canvas: HTMLCanvasElement): void {
    if (
      !canvas ||
      !Number.isFinite(canvas.width) ||
      !Number.isFinite(canvas.height) ||
      canvas.width <= 0 ||
      canvas.height <= 0
    ) {
      return;
    }
    if (rawSpriteCache.size >= MAX_SPRITE_CACHE && !rawSpriteCache.has(key)) {
      const oldestKey = rawSpriteCache.keys().next().value;
      if (oldestKey !== undefined) {
        rawSpriteCache.delete(oldestKey);
      }
    }
    rawSpriteCache.set(key, canvas);
  },
};

function makeOffscreen(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(Number.isFinite(w) && w > 0 ? w : 1));
  c.height = Math.max(1, Math.round(Number.isFinite(h) && h > 0 ? h : 1));
  const ctx =
    c.getContext('2d', { willReadFrequently: true }) ??
    c.getContext('2d');
  if (ctx) {
    ctx.imageSmoothingEnabled = false;
  }
  return [c, ctx as CanvasRenderingContext2D];
}

function px(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function linePx(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  thickness: number,
  color: string
): void {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  ctx.fillStyle = color;
  const half = Math.floor(thickness / 2);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const cx = Math.round(x0 + (x1 - x0) * t) - half;
    const cy = Math.round(y0 + (y1 - y0) * t) - half;
    ctx.fillRect(cx, cy, thickness, thickness);
  }
}

/** Rasterizes a crisp pixel-art filled ellipse (no boxy corners!). */
function fillOval(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color: string
): void {
  ctx.fillStyle = color;
  const ix = Math.round(cx);
  const iy = Math.round(cy);
  const irx = Math.max(1, Math.round(rx));
  const iry = Math.max(1, Math.round(ry));
  for (let dy = -iry; dy <= iry; dy++) {
    const ratio = dy / iry;
    const span = Math.round(irx * Math.sqrt(Math.max(0, 1 - ratio * ratio)));
    if (span > 0) {
      ctx.fillRect(ix - span, iy + dy, span * 2, 1);
    }
  }
}

/** Rasterizes a smooth tapered limb or horn between two points. */
function fillTaperedCurve(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  cx: number,
  cy: number,
  x1: number,
  y1: number,
  rStart: number,
  rEnd: number,
  color: string
): void {
  const steps = Math.max(12, Math.round(Math.hypot(x1 - x0, y1 - y0) * 1.4));
  ctx.fillStyle = color;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const mt = 1 - t;
    const x = mt * mt * x0 + 2 * mt * t * cx + t * t * x1;
    const y = mt * mt * y0 + 2 * mt * t * cy + t * t * y1;
    const r = Math.max(1, Math.round(rStart + (rEnd - rStart) * t));
    fillOval(ctx, x, y, r, r, color);
  }
}

/** Rasterizes a filled polygon using crisp pixel rows. */
function fillPoly(
  ctx: CanvasRenderingContext2D,
  points: Array<[number, number]>,
  color: string
): void {
  if (points.length < 3) return;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const [, y] of points) {
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  minY = Math.floor(minY);
  maxY = Math.ceil(maxY);
  ctx.fillStyle = color;

  for (let y = minY; y <= maxY; y++) {
    const intersections: number[] = [];
    for (let i = 0; i < points.length; i++) {
      const [x1, y1] = points[i];
      const [x2, y2] = points[(i + 1) % points.length];
      if ((y1 <= y && y2 > y) || (y2 <= y && y1 > y)) {
        const ix = x1 + ((y - y1) * (x2 - x1)) / (y2 - y1);
        intersections.push(ix);
      }
    }
    intersections.sort((a, b) => a - b);
    for (let i = 0; i + 1 < intersections.length; i += 2) {
      const startX = Math.round(intersections[i]);
      const endX = Math.round(intersections[i + 1]);
      if (endX > startX) {
        ctx.fillRect(startX, y, endX - startX, 1);
      }
    }
  }
}

/** Adds a crisp 1px dark Dungeon-Slasher silhouette outline around opaque pixels. */
function applyPixelOutline(
  canvas: HTMLCanvasElement,
  outlineHex = '#100C18'
): HTMLCanvasElement {
  const w = canvas.width;
  const h = canvas.height;
  const srcCtx = canvas.getContext('2d');
  if (!srcCtx || w <= 2 || h <= 2) return canvas;
  try {
    const img = srcCtx.getImageData(0, 0, w, h);
    const src = img.data;

    const rOut = parseInt(outlineHex.slice(1, 3), 16);
    const gOut = parseInt(outlineHex.slice(3, 5), 16);
    const bOut = parseInt(outlineHex.slice(5, 7), 16);

    const outData = new Uint8ClampedArray(src);
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const idx = (y * w + x) * 4;
        if (src[idx + 3] > 20) continue;
        const up = src[((y - 1) * w + x) * 4 + 3] > 120;
        const dn = src[((y + 1) * w + x) * 4 + 3] > 120;
        const lt = src[(y * w + x - 1) * 4 + 3] > 120;
        const rt = src[(y * w + x + 1) * 4 + 3] > 120;
        if (up || dn || lt || rt) {
          outData[idx] = rOut;
          outData[idx + 1] = gOut;
          outData[idx + 2] = bOut;
          outData[idx + 3] = 240;
        }
      }
    }
    img.data.set(outData);
    srcCtx.putImageData(img, 0, 0);
  } catch {
    // Ignore readback failure on constrained canvases
  }
  return canvas;
}

function applySoftHurtTint(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.globalCompositeOperation = 'source-atop';
  ctx.fillStyle = 'rgba(248, 113, 113, 0.56)';
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = 'source-over';
}

/**
 * Adds a thin top-right directional rim light on opaque interior edge pixels
 * before the 1px dark outer silhouette outline, giving hand-polished pixel volume.
 */
function applyPixelRimLight(
  canvas: HTMLCanvasElement,
  rimHex = '#A5B4FC',
  strength = 0.28
): void {
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext('2d');
  if (!ctx || w <= 2 || h <= 2) return;
  try {
    const img = ctx.getImageData(0, 0, w, h);
    const d = img.data;
    const rr = parseInt(rimHex.slice(1, 3), 16);
    const rg = parseInt(rimHex.slice(3, 5), 16);
    const rb = parseInt(rimHex.slice(5, 7), 16);

    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const idx = (y * w + x) * 4;
        if (d[idx + 3] < 180) continue;
        const topEmpty = d[((y - 1) * w + x) * 4 + 3] < 60;
        const rightEmpty = d[(y * w + x + 1) * 4 + 3] < 60;
        if (topEmpty || rightEmpty) {
          d[idx] = Math.min(255, Math.round(d[idx] * (1 - strength) + rr * strength));
          d[idx + 1] = Math.min(255, Math.round(d[idx + 1] * (1 - strength) + rg * strength));
          d[idx + 2] = Math.min(255, Math.round(d[idx + 2] * (1 - strength) + rb * strength));
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  } catch {
    // Ignore readback failure
  }
}

/**
 * Character 0 (Main): Luna — Hooded Dark Assassin with Two-Handed Cosmic Crescent Scythe
 * Faithful to dark red & black hooded assassin stance + glowing cosmic-purple crescent scythe.
 * 160x148 canvas with feet cleanly grounded at y=134 so wide swings & cape flare never clip.
 * Supports 10 sequential attack frames ('slash_seq_0'..'slash_seq_9'):
 *   0-1: Anticipation (low dip, back foot weight, scythe pulled far over shoulder, cape trailing)
 *   2-6: The Swing (explosive forward lunge, hip/shoulder twist, wide scythe arc + cosmic energy blur, cape flare)
 *   7-9: Follow-through / Recovery (momentum deceleration back to two-handed combat-ready stance)
 */
export function getLunaSprite(
  frame: VelveraAnimFrame,
  scytheStyle: ScytheWeaponId = 'umbral_crescent_scythe',
  hurtFlash = false
): HTMLCanvasElement {
  const poseKey = getLunaPoseKey(frame);
  const key = `luna_ref_v1:${poseKey}:${frame}:${scytheStyle}:${hurtFlash ? '1' : '0'}`;
  const cached = spriteCache.get(key);
  if (cached) return cached;

  const poseImg = getLoadedLunaPoseImage(poseKey);
  if (poseImg && poseImg.complete && poseImg.naturalWidth > 0 && poseImg.naturalHeight > 0) {
    try {
      const [canvas, ctx] = makeOffscreen(360, 300);
      const { dx, bobY } = computeSheetPoseMotion(frame);
      let drawn = false;
      if (poseKey === 'run' && frame.startsWith('run')) {
        drawn = drawArticulatedRunSheet(ctx, poseImg, frame, HERO_RUN_ANATOMY.luna);
      } else {
        drawn = safeDrawImage(ctx, poseImg, dx, bobY, 360, 300);
      }
      if (drawn) {
        if (scytheStyle !== 'umbral_crescent_scythe') {
          const sStyle = LUNA_SCYTHE_STYLES[scytheStyle] ?? LUNA_SCYTHE_STYLES.umbral_crescent_scythe;
          const glintPts: Array<[number, number]> =
            poseKey === 'slash'
              ? [[304 + dx, 188 + bobY], [116 + dx, 102 + bobY]]
              : poseKey === 'special'
                ? [[318 + dx, 206 + bobY], [54 + dx, 128 + bobY]]
                : poseKey === 'jump'
                  ? [[92 + dx, 84 + bobY], [122 + dx, 54 + bobY]]
                  : [[274 + dx, 238 + bobY], [256 + dx, 266 + bobY]];
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = 0.68;
          for (const [gx, gy] of glintPts) {
            ctx.fillStyle = sStyle.bladeGlow;
            ctx.fillRect(gx - 5, gy - 1, 11, 3);
            ctx.fillRect(gx - 1, gy - 5, 3, 11);
            ctx.fillStyle = sStyle.bladeCore;
            ctx.fillRect(gx - 1, gy - 1, 3, 3);
          }
          ctx.restore();
        }

        if (hurtFlash) {
          applySoftHurtTint(ctx, 360, 300);
        }
        spriteCache.set(key, canvas);
        return canvas;
      }
    } catch {
      // Fallback to procedural sprite below
    }
  }

  preloadLunaImages();
  const [canvas, ctx] = makeOffscreen(160, 148);
  const sStyle = LUNA_SCYTHE_STYLES[scytheStyle] ?? LUNA_SCYTHE_STYLES.umbral_crescent_scythe;

  // Map legacy slash1/2/3 cleanly into key sequential phases
  const seqIdx = frame.startsWith('slash_seq_')
    ? Math.max(0, Math.min(9, Number(frame.slice(10)) || 0))
    : frame === 'slash1'
      ? 4
      : frame === 'slash2'
        ? 3
        : frame === 'slash3'
          ? 5
          : -1;

  const isIdle1 = frame === 'idle1';
  const runCycleIdx = frame.startsWith('run') ? Number(frame.slice(3)) % 4 : -1;
  const isRun0 = runCycleIdx === 0;
  const isRun1 = runCycleIdx === 1;
  const isRun2 = runCycleIdx === 2;
  const isRun3 = runCycleIdx === 3;
  const isRunning = runCycleIdx >= 0;
  const isJump = frame === 'jump';
  const isFall = frame === 'fall';
  const isDash = frame === 'dash';
  const isCast = frame === 'cast';
  const isAttacking = seqIdx >= 0;

  // Per-frame sequential pose table (10 distinct sequential frames)
  // lean: horizontal torso offset, drop: crouch drop (+down), hipTwist: shoulder/hip turn,
  // capeBack: cape stretch (-backwards/+relaxed), capeFlareY: vertical flare,
  // scytheAngle: angle in radians from grip-to-head (0=forward, -PI/2=up, -PI=back, +PI/2=down)
  const SEQ_POSES: Array<{
    lean: number;
    drop: number;
    capeBack: number;
    capeFlareY: number;
    gripX: number;
    gripY: number;
    scytheAngle: number;
    headFlip: 1 | -1;
    trailArc?: { startAng: number; endAng: number; alpha: number };
  }> = [
    // 0: Anticipation 1 — dipping low, coiling weight onto back foot
    { lean: -4, drop: 5, capeBack: -10, capeFlareY: -2, gripX: -8, gripY: 68, scytheAngle: -2.25, headFlip: 1 },
    // 1: Anticipation 2 — deep crouch wind-up, scythe pulled far back over shoulder
    { lean: -7, drop: 7, capeBack: -16, capeFlareY: -5, gripX: -14, gripY: 64, scytheAngle: -2.62, headFlip: 1 },
    // 2: Swing 1 — exploding forward, hips twisting, whipping blade over crown
    {
      lean: 3,
      drop: 3,
      capeBack: -24,
      capeFlareY: -9,
      gripX: 6,
      gripY: 56,
      scytheAngle: -1.52,
      headFlip: 1,
      trailArc: { startAng: -2.55, endAng: -1.35, alpha: 0.48 },
    },
    // 3: Swing 2 — fierce upper-diagonal cleave, cape snapping wide back
    {
      lean: 8,
      drop: 2,
      capeBack: -34,
      capeFlareY: -12,
      gripX: 16,
      gripY: 58,
      scytheAngle: -0.68,
      headFlip: 1,
      trailArc: { startAng: -2.15, endAng: -0.45, alpha: 0.78 },
    },
    // 4: Swing 3 (Peak Impact) — full extension forward horizontal slash + massive blurred arc
    {
      lean: 11,
      drop: 4,
      capeBack: -38,
      capeFlareY: -8,
      gripX: 20,
      gripY: 66,
      scytheAngle: 0.16,
      headFlip: 1,
      trailArc: { startAng: -1.55, endAng: 0.34, alpha: 0.95 },
    },
    // 5: Swing 4 — lower-forward sweeping follow arc with swirling cosmic wake
    {
      lean: 10,
      drop: 5,
      capeBack: -34,
      capeFlareY: -4,
      gripX: 18,
      gripY: 72,
      scytheAngle: 0.88,
      headFlip: 1,
      trailArc: { startAng: -0.82, endAng: 1.05, alpha: 0.82 },
    },
    // 6: Swing 5 — blade sweeping low past front foot, energy dissipating
    {
      lean: 8,
      drop: 4,
      capeBack: -26,
      capeFlareY: -1,
      gripX: 14,
      gripY: 75,
      scytheAngle: 1.42,
      headFlip: 1,
      trailArc: { startAng: 0.05, endAng: 1.54, alpha: 0.46 },
    },
    // 7: Recovery 1 — momentum pulls body slightly forward as arc ends
    { lean: 6, drop: 3, capeBack: -18, capeFlareY: 2, gripX: 11, gripY: 74, scytheAngle: 1.72, headFlip: 1 },
    // 8: Recovery 2 — decelerating, re-centering weight & drawing shaft back across guard
    { lean: 3, drop: 1, capeBack: -10, capeFlareY: 1, gripX: 7, gripY: 71, scytheAngle: -0.52, headFlip: 1 },
    // 9: Recovery 3 — settled tensed ready combat stance
    { lean: 1, drop: 0, capeBack: -5, capeFlareY: 0, gripX: 4, gripY: 68, scytheAngle: -0.92, headFlip: 1 },
  ];

  const pose = isAttacking ? SEQ_POSES[seqIdx] : null;
  const bobY = pose
    ? pose.drop
    : isIdle1
      ? 2
      : isRun1 || isRun3
        ? 2
        : isRun0 || isRun2
          ? -1
          : isJump
            ? -5
            : isFall
              ? 2
              : 0;
  const leanX = pose
    ? pose.lean
    : isRunning || isDash
      ? 6
      : isCast
        ? 3
        : 2;
  const cx = 68 + leanX;
  const footY = 134;

  const CLOAK_DEEP = '#14111E';
  const CLOAK_MID = '#252036';
  const CLOAK_HIGHLIGHT = '#3F375B';
  const CRIMSON_DARK = '#591022';
  const CRIMSON_BRIGHT = '#B4203F';
  const HAIR_DARK = '#111019';
  const HAIR_MID = '#272336';
  const HAIR_LIGHT = '#4A4366';
  const SKIN = '#F2DDD5';
  const SKIN_SHADE = '#C8A7A1';
  const ARMOR_DARK = '#1C1929';
  const ARMOR_MID = '#34304B';
  const ARMOR_STEEL = '#676F91';
  const LEATHER = '#4E2D2C';
  const WRAP_LIGHT = '#D6C5B3';
  const WRAP_SHADE = '#A89480';
  const BELT_BUCKLE = '#CBD5E1';

  // Helper: Draw Luna's Iconic Cosmic Crescent-Moon Scythe at arbitrary angle (matching image_b0116cac.png)
  const drawCosmicScytheAngled = (
    gx: number,
    gy: number,
    angle: number,
    headFlip: 1 | -1,
    shaftBack = 24,
    shaftFwd = 46,
    showAuraSparks = true
  ) => {
    const ux = Math.cos(angle);
    const uy = Math.sin(angle);
    // Normal vector (blade curves toward normal * headFlip)
    const nx = -uy * headFlip;
    const ny = ux * headFlip;

    const p0x = gx - ux * shaftBack;
    const p0y = gy - uy * shaftBack;
    const hx = gx + ux * shaftFwd;
    const hy = gy + uy * shaftFwd;

    // 1. Spiked lower hook-pommel & dark segmented metal shaft
    const pomX = p0x - ux * 6;
    const pomY = p0y - uy * 6;
    linePx(ctx, pomX, pomY, p0x, p0y, 4, ARMOR_STEEL);
    fillOval(ctx, pomX + nx * 2, pomY + ny * 2, 2.5, 2.5, ARMOR_DARK);
    linePx(ctx, p0x, p0y, hx, hy, 4, sStyle.shaftHex);
    linePx(ctx, p0x + nx * 1, p0y + ny * 1, hx + nx * 1, hy + ny * 1, 1, ARMOR_STEEL);
    // Segmented metal grip wraps
    for (let s = 0.18; s <= 0.84; s += 0.16) {
      const rx = p0x + (hx - p0x) * s;
      const ry = p0y + (hy - p0y) * s;
      fillOval(ctx, rx, ry, 2.6, 2.6, s === 0.34 || s === 0.66 ? sStyle.bladeMid : ARMOR_MID);
    }

    // 2. Sculpted Twin-Horn Dorsal Collar + Glowing Cosmic Orb (image_b0116cac.png signature silhouette)
    const horn1X = hx - nx * 15 - ux * 6;
    const horn1Y = hy - ny * 15 - uy * 6;
    const horn2X = hx - nx * 12 + ux * 6;
    const horn2Y = hy - ny * 12 + uy * 6;
    fillPoly(
      ctx,
      [
        [hx - ux * 5, hy - uy * 5],
        [horn1X, horn1Y],
        [hx - nx * 5, hy - ny * 5],
        [horn2X, horn2Y],
        [hx + ux * 6, hy + uy * 6],
      ],
      ARMOR_DARK
    );
    fillPoly(
      ctx,
      [
        [hx - ux * 2, hy - uy * 2],
        [horn2X - ux * 1, horn2Y - uy * 1],
        [hx + ux * 4, hy + uy * 4],
      ],
      ARMOR_STEEL
    );

    // Ornate socket + glowing cosmic purple-magenta orb
    fillOval(ctx, hx, hy, 6.5, 6.5, ARMOR_MID);
    fillOval(ctx, hx + ux * 1.5, hy + uy * 1.5, 4.5, 4.5, '#A855F7');
    fillOval(ctx, hx + ux * 1.5, hy + uy * 1.5, 2.8, 2.8, '#F5D0FE');
    px(ctx, hx + ux * 1.5, hy + uy * 1.5, 2, 2, '#FFFFFF');

    // 3. Sweeping Massive Crescent-Moon Blade
    const archX = hx + ux * 12 + nx * 24;
    const archY = hy + uy * 12 + ny * 24;
    const tipX = hx - ux * 14 + nx * 42;
    const tipY = hy - uy * 14 + ny * 42;

    // Dark forged steel outer crescent spine
    fillTaperedCurve(ctx, hx + ux * 4, hy + uy * 4, archX + ux * 4, archY + uy * 4, tipX, tipY, 7, 1, sStyle.bladeDark);
    // Deep nebula violet body
    fillTaperedCurve(ctx, hx + ux * 2, hy + uy * 2, archX + ux * 1, archY + uy * 1, tipX, tipY, 5, 1, sStyle.bladeMid);
    // Glowing cosmic-purple & blue energy wave along inner blade bevel
    fillTaperedCurve(
      ctx,
      hx - ux * 1 + nx * 2,
      hy - uy * 1 + ny * 2,
      archX - ux * 3 + nx * 1,
      archY - uy * 3 + ny * 1,
      tipX - ux * 2,
      tipY - uy * 2,
      3.2,
      1,
      sStyle.bladeGlow
    );
    // Razor luminous cyan-lavender inner edge
    fillTaperedCurve(
      ctx,
      hx - ux * 2 + nx * 4,
      hy - uy * 2 + ny * 4,
      archX - ux * 5 + nx * 1,
      archY - uy * 5 + ny * 1,
      tipX - ux * 1,
      tipY - uy * 1,
      1.6,
      1,
      sStyle.bladeCore
    );

    // Starry cosmic nebula specks + floating purple/blue pixels
    px(ctx, archX + ux * 1, archY + uy * 1, 2, 2, '#E0F2FE');
    px(ctx, (hx + archX) * 0.5, (hy + archY) * 0.5, 2, 2, '#F5D0FE');
    if (showAuraSparks) {
      px(ctx, archX + nx * 7, archY + ny * 7, 2, 2, '#A855F7');
      px(ctx, tipX + ux * 4 + nx * 3, tipY + uy * 4 + ny * 3, 2, 2, '#38BDF8');
      px(ctx, hx + nx * 18 - ux * 3, hy + ny * 18 - uy * 3, 2, 2, '#C084FC');
    }
  };

  // Helper: Swirling Cosmic Energy Trail for Active Swing Frames 2..6
  const drawSwingEnergyTrail = (
    gx: number,
    gy: number,
    startAng: number,
    endAng: number,
    alpha: number
  ) => {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const rOuter = 68;
    const rInner = 46;
    const steps = 18;
    for (let i = 0; i < steps; i++) {
      const t0 = i / steps;
      const t1 = (i + 1) / steps;
      const a0 = startAng + (endAng - startAng) * t0;
      const a1 = startAng + (endAng - startAng) * t1;
      const wFactor = Math.sin(t1 * Math.PI);
      const rIn = rOuter - (rOuter - rInner) * Math.min(1, t1 * 1.15);

      ctx.globalAlpha = alpha * (0.28 + t1 * 0.72);
      ctx.fillStyle = i % 3 === 0 ? '#38BDF8' : '#A855F7';
      ctx.beginPath();
      ctx.moveTo(gx + Math.cos(a0) * rIn, gy + Math.sin(a0) * rIn);
      ctx.lineTo(gx + Math.cos(a0) * rOuter, gy + Math.sin(a0) * rOuter);
      ctx.lineTo(gx + Math.cos(a1) * rOuter, gy + Math.sin(a1) * rOuter);
      ctx.lineTo(gx + Math.cos(a1) * rIn, gy + Math.sin(a1) * rIn);
      ctx.closePath();
      ctx.fill();

      if (wFactor > 0.45 && i % 2 === 1) {
        ctx.globalAlpha = alpha * 0.92;
        ctx.fillStyle = '#F5D0FE';
        ctx.fillRect(
          Math.round(gx + Math.cos(a1) * (rOuter - 3)),
          Math.round(gy + Math.sin(a1) * (rOuter - 3)),
          3,
          3
        );
      }
    }
    ctx.restore();
  };

  // 1. Flowing Dark Red & Black Assassin Cape (follows momentum dynamically)
  const cloakFlow = pose
    ? pose.capeBack
    : isRunning || isDash
      ? -20
      : isJump
        ? -10
        : isIdle1
          ? 2
          : -3;
  const cloakLift = pose
    ? pose.capeFlareY
    : isJump
      ? -6
      : isFall
        ? -12
        : isDash
          ? -4
          : 0;
  fillPoly(
    ctx,
    [
      [cx - 8, 56 + bobY],
      [cx - 34 + cloakFlow, 60 + bobY + cloakLift],
      [cx - 52 + cloakFlow * 1.05, 84 + bobY + cloakLift],
      [cx - 38 + cloakFlow * 0.9, 108 + bobY + cloakLift * 0.4],
      [cx - 14, 98 + bobY],
      [cx - 4, 72 + bobY],
    ],
    CLOAK_DEEP
  );
  // Crimson inner cape lining & crisp edge highlight
  fillPoly(
    ctx,
    [
      [cx - 10, 64 + bobY],
      [cx - 40 + cloakFlow, 82 + bobY + cloakLift],
      [cx - 34 + cloakFlow * 0.9, 104 + bobY + cloakLift * 0.4],
      [cx - 12, 92 + bobY],
    ],
    CRIMSON_DARK
  );
  fillTaperedCurve(
    ctx,
    cx - 10,
    58 + bobY,
    cx - 28 + cloakFlow * 0.65,
    60 + bobY + cloakLift,
    cx - 50 + cloakFlow * 1.02,
    82 + bobY + cloakLift,
    3,
    1,
    CLOAK_HIGHLIGHT
  );
  fillTaperedCurve(
    ctx,
    cx - 12,
    90 + bobY,
    cx - 24 + cloakFlow * 0.55,
    98 + bobY + cloakLift * 0.3,
    cx - 34 + cloakFlow * 0.9,
    105 + bobY + cloakLift * 0.4,
    2,
    1,
    CRIMSON_BRIGHT
  );

  // 2. Sculpted Flowing Black Hair behind shoulder
  const hairSwing = isRunning || isDash || (pose && pose.lean > 4) ? -10 : 0;
  fillTaperedCurve(ctx, cx - 6, 44 + bobY, cx - 16 + hairSwing, 62 + bobY, cx - 20 + hairSwing, 82 + bobY, 7, 2, HAIR_DARK);
  fillTaperedCurve(ctx, cx + 6, 46 + bobY, cx + 14 + hairSwing * 0.3, 64 + bobY, cx + 18 + hairSwing * 0.3, 80 + bobY, 5, 1, HAIR_MID);
  fillTaperedCurve(ctx, cx + 8, 50 + bobY, cx + 13, 64 + bobY, cx + 15, 76 + bobY, 2, 1, HAIR_LIGHT);

  // 3. Articulated Legs, Beige Wraps (front thigh) & Armored Knee-High Boots (image_ff598730.png)
  const drawLunaLeg = (
    hx: number,
    hy: number,
    kx: number,
    ky: number,
    fx: number,
    fy: number,
    front: boolean
  ) => {
    // Upper thigh
    fillTaperedCurve(ctx, hx, hy, (hx + kx) / 2, (hy + ky) / 2, kx, ky, 5.5, 4, front ? SKIN : SKIN_SHADE);
    if (front) {
      // Criss-crossed beige bandage wraps matching image_ff598730.png
      const mx = (hx + kx) * 0.5;
      const my = (hy + ky) * 0.5;
      px(ctx, mx - 4, my - 4, 8, 2, WRAP_LIGHT);
      px(ctx, mx - 4, my - 1, 8, 2, WRAP_SHADE);
      px(ctx, mx - 3, my + 2, 7, 2, WRAP_LIGHT);
    } else {
      px(ctx, (hx + kx) / 2 - 3, (hy + ky) / 2 - 2, 7, 2, LEATHER);
      px(ctx, (hx + kx) / 2 - 3, (hy + ky) / 2 + 2, 7, 2, LEATHER);
    }
    // Knee-high dark armored boot
    fillTaperedCurve(ctx, kx, ky, (kx + fx) / 2, (ky + fy) / 2, fx, fy, 4.5, 3, front ? ARMOR_MID : ARMOR_DARK);
    fillOval(ctx, kx + 1, ky, 4.2, 4.2, ARMOR_STEEL);
    px(ctx, kx, ky - 2, 2, 2, '#CBD5E1');
    px(ctx, kx - 2, ky + 3, 5, 1, CRIMSON_BRIGHT);
    // Sleek heeled combat boot anchored to fy
    fillOval(ctx, fx + 3, fy - 1, 6.5, 3, ARMOR_DARK);
    px(ctx, fx + 2, fy - 2, 4, 1, ARMOR_STEEL);
  };

  if (isRun0) {
    drawLunaLeg(cx - 5, 94, cx - 15, 112, cx - 24, footY - 2, false);
    drawLunaLeg(cx + 5, 94, cx + 16, 110, cx + 25, footY - 5, true);
  } else if (isRun1) {
    drawLunaLeg(cx - 3, 95, cx - 4, 114, cx - 6, footY, false);
    drawLunaLeg(cx + 5, 94, cx + 15, 108, cx + 12, footY - 9, true);
  } else if (isRun2) {
    drawLunaLeg(cx + 4, 94, cx + 16, 110, cx + 24, footY - 3, true);
    drawLunaLeg(cx - 5, 94, cx - 14, 112, cx - 22, footY - 2, false);
  } else if (isRun3) {
    drawLunaLeg(cx + 3, 95, cx + 5, 114, cx + 7, footY, true);
    drawLunaLeg(cx - 4, 94, cx - 13, 108, cx - 10, footY - 9, false);
  } else if (isJump) {
    drawLunaLeg(cx - 5, 90, cx - 14, 104, cx - 18, 120, false);
    drawLunaLeg(cx + 6, 90, cx + 14, 103, cx + 18, 119, true);
  } else if (isFall) {
    drawLunaLeg(cx - 5, 93, cx - 10, 110, cx - 12, 128, false);
    drawLunaLeg(cx + 6, 93, cx + 12, 111, cx + 15, 129, true);
  } else if (isDash) {
    drawLunaLeg(cx - 6, 94, cx - 18, 110, cx - 30, 127, false);
    drawLunaLeg(cx + 6, 94, cx + 18, 111, cx + 26, 129, true);
  } else if (pose) {
    // Weight shifts smoothly from back leg (anticipation) to braced front lunge (swing impact)
    const backX = seqIdx <= 1 ? -19 : seqIdx <= 6 ? -26 : -17;
    const frontX = seqIdx <= 1 ? 15 : seqIdx <= 6 ? 27 : 18;
    const kneeBend = Math.round(pose.drop * 0.6);
    drawLunaLeg(cx - 6, 93 + bobY, cx - 14, 112 + kneeBend, cx + backX, footY, false);
    drawLunaLeg(cx + 6, 93 + bobY, cx + 16 + Math.round(pose.lean * 0.4), 111 + kneeBend, cx + frontX, footY, true);
  } else {
    // Combat-ready wide planted stance from image_ff598730.png (feet firmly at y=134)
    drawLunaLeg(cx - 6, 94 + bobY, cx - 14, 113 + bobY * 0.5, cx - 18, footY, false);
    drawLunaLeg(cx + 6, 94 + bobY, cx + 15, 112 + bobY * 0.5, cx + 19, footY, true);
  }

  // 4. Layered Leather/Crimson Combat Bodice, Belt & Battle Tassets
  fillPoly(
    ctx,
    [
      [cx - 9, 61 + bobY],
      [cx + 9, 61 + bobY],
      [cx + 7, 87 + bobY],
      [cx - 7, 87 + bobY],
    ],
    CLOAK_MID
  );
  px(ctx, cx - 7, 64 + bobY, 14, 3, CRIMSON_BRIGHT);
  px(ctx, cx - 6, 70 + bobY, 12, 2, LEATHER);
  px(ctx, cx - 6, 76 + bobY, 12, 2, LEATHER);
  px(ctx, cx - 9, 84 + bobY, 18, 4, LEATHER);
  px(ctx, cx - 2, 84 + bobY, 4, 4, BELT_BUCKLE);
  px(ctx, cx - 11, 86 + bobY, 5, 6, CLOAK_DEEP);
  fillPoly(
    ctx,
    [
      [cx - 9, 87 + bobY],
      [cx + 9, 87 + bobY],
      [cx + 15, 103 + bobY],
      [cx + 4, 98 + bobY],
      [cx - 15, 104 + bobY],
    ],
    CLOAK_DEEP
  );
  linePx(ctx, cx - 14, 102 + bobY, cx + 14, 101 + bobY, 1, CRIMSON_BRIGHT);

  // Engraved Steel Shoulder Pauldron & Collar Scarf
  fillOval(ctx, cx - 9, 61 + bobY, 7, 5, ARMOR_MID);
  fillOval(ctx, cx - 9, 60 + bobY, 5, 3, ARMOR_STEEL);
  px(ctx, cx - 11, 59 + bobY, 3, 2, '#E2E8F0');
  fillOval(ctx, cx, 57 + bobY, 10, 4, CLOAK_DEEP);
  px(ctx, cx - 1, 58 + bobY, 3, 3, CRIMSON_BRIGHT);

  // 5. Pointed Crimson-Lined Assassin Hood & Expressive Face (image_ff598730.png)
  fillOval(ctx, cx - 1, 41 + bobY, 15, 16, CLOAK_MID);
  // Pointed rear hood crest tip
  fillPoly(
    ctx,
    [
      [cx - 10, 26 + bobY],
      [cx - 19, 25 + bobY],
      [cx - 13, 36 + bobY],
    ],
    CLOAK_MID
  );
  fillPoly(
    ctx,
    [
      [cx - 6, 25 + bobY],
      [cx + 8, 27 + bobY],
      [cx - 14, 42 + bobY],
    ],
    CLOAK_HIGHLIGHT
  );
  fillOval(ctx, cx + 2, 43 + bobY, 11, 13, CRIMSON_DARK);
  fillOval(ctx, cx + 3, 44 + bobY, 9, 10, SKIN);
  fillOval(ctx, cx + 4, 50 + bobY, 6, 4, SKIN_SHADE);
  fillTaperedCurve(ctx, cx - 4, 32 + bobY, cx + 2, 37 + bobY, cx + 1, 43 + bobY, 4, 1, HAIR_DARK);
  fillTaperedCurve(ctx, cx + 3, 32 + bobY, cx + 10, 37 + bobY, cx + 11, 49 + bobY, 4, 1, HAIR_MID);
  fillTaperedCurve(ctx, cx - 6, 35 + bobY, cx - 7, 44 + bobY, cx - 5, 54 + bobY, 3, 1, HAIR_DARK);
  // Sharp violet assassin eyes (focused glint during swings)
  px(ctx, cx - 1, 42 + bobY, 4, 3, '#120C1C');
  px(ctx, cx, 43 + bobY, 2, 2, '#A855F7');
  px(ctx, cx + 1, 43 + bobY, 1, 1, '#FFFFFF');
  px(ctx, cx + 6, 42 + bobY, 4, 3, '#120C1C');
  px(ctx, cx + 7, 43 + bobY, 2, 2, '#38BDF8');
  px(ctx, cx + 8, 43 + bobY, 1, 1, '#FFFFFF');
  // Subtle crimson V-trim along hood seams
  fillTaperedCurve(ctx, cx - 11, 35 + bobY, cx, 27 + bobY, cx + 12, 35 + bobY, 2, 1, CRIMSON_BRIGHT);
  linePx(ctx, cx - 7, 29 + bobY, cx - 2, 33 + bobY, 1, CRIMSON_BRIGHT);

  // 6. Two-Handed Combat Grip & Articulated Cosmic Scythe (Idle, Run, Cast, Dash, or 10-Frame Swing)
  if (pose) {
    const gx = cx + pose.gripX;
    const gy = pose.gripY + bobY;
    const ux = Math.cos(pose.scytheAngle);
    const uy = Math.sin(pose.scytheAngle);
    const rearHandX = Math.round(gx - ux * 11);
    const rearHandY = Math.round(gy - uy * 11);
    const leadHandX = Math.round(gx + ux * 9);
    const leadHandY = Math.round(gy + uy * 9);

    // Rear arm reaching to back hand on shaft
    fillTaperedCurve(ctx, cx - 6, 62 + bobY, (cx - 6 + rearHandX) * 0.5, (62 + bobY + rearHandY) * 0.5, rearHandX, rearHandY, 3, 3, ARMOR_DARK);
    // Scythe & swing trail
    if (pose.trailArc) {
      drawSwingEnergyTrail(gx, gy, pose.trailArc.startAng, pose.trailArc.endAng, pose.trailArc.alpha);
    }
    drawCosmicScytheAngled(gx, gy, pose.scytheAngle, pose.headFlip, 24, 48, true);
    // Lead hand + rear hand gripping shaft cleanly
    fillOval(ctx, rearHandX, rearHandY, 3.5, 3.2, LEATHER);
    fillTaperedCurve(ctx, cx + 7, 63 + bobY, (cx + 7 + leadHandX) * 0.5, (63 + bobY + leadHandY) * 0.5, leadHandX, leadHandY, 3, 3, ARMOR_MID);
    fillOval(ctx, leadHandX, leadHandY, 4, 3.5, LEATHER);
    px(ctx, leadHandX - 2, leadHandY - 2, 4, 2, ARMOR_STEEL);
  } else if (isCast) {
    const gx = cx + 12;
    const gy = 58 + bobY;
    drawCosmicScytheAngled(gx, gy, -1.48, 1, 20, 48, true);
    fillOval(ctx, gx + 2, gy - 44, 6, 6, sStyle.bladeCore);
    fillTaperedCurve(ctx, cx + 6, 60 + bobY, cx + 11, 56 + bobY, gx + 2, gy - 8, 3, 3, ARMOR_MID);
    fillOval(ctx, gx + 2, gy - 8, 4, 3.5, LEATHER);
    fillTaperedCurve(ctx, cx - 6, 62 + bobY, cx + 2, 66 + bobY, gx - 2, gy + 10, 3, 3, ARMOR_DARK);
    fillOval(ctx, gx - 2, gy + 10, 3.5, 3, LEATHER);
  } else if (isDash) {
    const gx = cx - 4;
    const gy = 68 + bobY;
    drawCosmicScytheAngled(gx, gy, -2.85, -1, 20, 44, true);
    fillTaperedCurve(ctx, cx - 4, 63 + bobY, cx - 12, 66 + bobY, gx - 10, gy + 2, 3, 3, ARMOR_MID);
    fillOval(ctx, gx - 10, gy + 2, 3.5, 3.5, LEATHER);
  } else {
    // Two-handed combat-ready grip across body (idle & running)
    const gx = cx + 6;
    const gy = 70 + bobY;
    const readyAng = isRunning ? -1.06 : -0.92;
    const ux = Math.cos(readyAng);
    const uy = Math.sin(readyAng);
    const rearHandX = Math.round(gx - ux * 12);
    const rearHandY = Math.round(gy - uy * 12);
    const leadHandX = Math.round(gx + ux * 8);
    const leadHandY = Math.round(gy + uy * 8);

    fillTaperedCurve(ctx, cx - 8, 63 + bobY, cx - 5, 72 + bobY, rearHandX, rearHandY, 3, 3, ARMOR_DARK);
    drawCosmicScytheAngled(gx, gy, readyAng, 1, 24, 46, true);
    fillOval(ctx, rearHandX, rearHandY, 3.5, 3.5, LEATHER);
    fillTaperedCurve(ctx, cx + 7, 63 + bobY, cx + 11, 66 + bobY, leadHandX, leadHandY, 3, 3, ARMOR_MID);
    fillOval(ctx, leadHandX, leadHandY, 4, 3.5, LEATHER);
    px(ctx, leadHandX - 3, leadHandY - 2, 5, 2, ARMOR_STEEL);
  }

  applyPixelRimLight(canvas, sStyle.bladeCore, 0.22);
  applyPixelOutline(canvas, '#0A0814');
  if (hurtFlash) {
    applySoftHurtTint(ctx, canvas.width, canvas.height);
  }

  spriteCache.set(key, canvas);
  return canvas;
}

interface BladeRegionInfo {
  count: number;
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  sumX: number;
  sumY: number;
  outerTipX: number;
  outerTipY: number;
}

function parseHexRgb(hex: string): [number, number, number] {
  const clean = hex.startsWith('#') ? hex.slice(1) : hex;
  const num = parseInt(clean.length === 3
    ? clean.split('').map((c) => c + c).join('')
    : clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function lerpRgb(
  a: [number, number, number],
  b: [number, number, number],
  t: number
): [number, number, number] {
  const k = Math.max(0, Math.min(1, t));
  return [
    Math.round(a[0] + (b[0] - a[0]) * k),
    Math.round(a[1] + (b[1] - a[1]) * k),
    Math.round(a[2] + (b[2] - a[2]) * k),
  ];
}

function drawFourPointStarPx(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  fillHex: string,
  coreHex: string
): void {
  const ix = Math.round(cx);
  const iy = Math.round(cy);
  const inner = Math.max(2, Math.round(r * 0.34));
  ctx.fillStyle = fillHex;
  ctx.beginPath();
  ctx.moveTo(ix, iy - r);
  ctx.lineTo(ix + inner, iy - inner);
  ctx.lineTo(ix + r, iy);
  ctx.lineTo(ix + inner, iy + inner);
  ctx.lineTo(ix, iy + r);
  ctx.lineTo(ix - inner, iy + inner);
  ctx.lineTo(ix - r, iy);
  ctx.lineTo(ix - inner, iy - inner);
  ctx.closePath();
  ctx.fill();

  const cr = Math.max(2, Math.round(r * 0.52));
  const ci = Math.max(1, Math.round(cr * 0.36));
  ctx.fillStyle = coreHex;
  ctx.beginPath();
  ctx.moveTo(ix, iy - cr);
  ctx.lineTo(ix + ci, iy - ci);
  ctx.lineTo(ix + cr, iy);
  ctx.lineTo(ix + ci, iy + ci);
  ctx.lineTo(ix, iy + cr);
  ctx.lineTo(ix - ci, iy + ci);
  ctx.lineTo(ix - cr, iy);
  ctx.lineTo(ix - ci, iy - ci);
  ctx.closePath();
  ctx.fill();
}

function drawSkinWeaponOverlay(
  ctx: CanvasRenderingContext2D,
  theme: VelveraSkinTheme,
  region: BladeRegionInfo,
  side: 'left' | 'right',
  scale = 1
): void {
  if (region.count < 12 || theme === 'abyss') return;
  const cx = region.sumX / region.count;
  const cy = region.sumY / region.count;
  const dir = side === 'left' ? -1 : 1;
  const tipX = region.outerTipX;
  const tipY = region.outerTipY;
  const span = Math.max(22, Math.hypot(region.maxX - region.minX, region.maxY - region.minY));

  ctx.save();
  if (theme === 'soulfire') {
    // Blazing cold-blue fire tongues & sparks wrapping the daggers
    ctx.globalCompositeOperation = 'lighter';
    const flamePoints: Array<[number, number, number]> = [
      [cx, cy - 4 * scale, 11 * scale],
      [tipX, tipY - 3 * scale, 9 * scale],
      [(cx + tipX) * 0.5, (cy + tipY) * 0.5 - 6 * scale, 10 * scale],
      [cx + dir * 7 * scale, cy + 5 * scale, 7 * scale],
    ];
    for (let i = 0; i < flamePoints.length; i++) {
      const [fx, fy, fh] = flamePoints[i];
      ctx.globalAlpha = 0.72;
      ctx.fillStyle = '#0EA5E9';
      ctx.beginPath();
      ctx.moveTo(fx - 5 * scale, fy + 3 * scale);
      ctx.quadraticCurveTo(fx + dir * 2 * scale, fy - fh * 1.25, fx + dir * 4 * scale, fy - fh * 1.45);
      ctx.quadraticCurveTo(fx + 5 * scale, fy - fh * 0.35, fx + 5 * scale, fy + 3 * scale);
      ctx.closePath();
      ctx.fill();

      ctx.globalAlpha = 0.9;
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath();
      ctx.moveTo(fx - 3 * scale, fy + 2 * scale);
      ctx.quadraticCurveTo(fx + dir * 1.5 * scale, fy - fh * 0.85, fx + dir * 3 * scale, fy - fh);
      ctx.quadraticCurveTo(fx + 3 * scale, fy - fh * 0.25, fx + 3 * scale, fy + 2 * scale);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#E0F2FE';
      ctx.fillRect(Math.round(fx - 1), Math.round(fy - fh * 0.45), Math.max(2, Math.round(2 * scale)), Math.max(3, Math.round(4 * scale)));
    }
    // Floating icy fire embers
    ctx.globalAlpha = 0.92;
    ctx.fillStyle = '#E0F2FE';
    ctx.fillRect(Math.round(tipX + dir * 4 * scale), Math.round(tipY - 12 * scale), 3, 3);
    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(Math.round(cx - dir * 4 * scale), Math.round(cy - 15 * scale), 3, 3);
  } else if (theme === 'thundersoul') {
    // Crackling golden-yellow jagged lightning arcs around blades
    ctx.globalCompositeOperation = 'lighter';
    const xA = cx - dir * span * 0.26;
    const yA = cy - span * 0.14;
    const xB = tipX + dir * 6 * scale;
    const yB = tipY - 3 * scale;
    const midX = (xA + xB) * 0.5;
    const midY = (yA + yB) * 0.5;
    ctx.lineJoin = 'miter';
    ctx.lineCap = 'square';

    ctx.globalAlpha = 0.82;
    ctx.strokeStyle = '#EAB308';
    ctx.lineWidth = 3.2 * scale;
    ctx.beginPath();
    ctx.moveTo(xA, yA);
    ctx.lineTo(midX - 5 * scale, midY - 10 * scale);
    ctx.lineTo(midX + 4 * scale, midY + 7 * scale);
    ctx.lineTo(xB, yB);
    ctx.stroke();

    ctx.globalAlpha = 0.98;
    ctx.strokeStyle = '#FEF9C3';
    ctx.lineWidth = 1.5 * scale;
    ctx.beginPath();
    ctx.moveTo(xA, yA);
    ctx.lineTo(midX - 5 * scale, midY - 10 * scale);
    ctx.lineTo(midX + 4 * scale, midY + 7 * scale);
    ctx.lineTo(xB, yB);
    ctx.stroke();

    // Jagged electric fork teeth
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 2 * scale;
    ctx.beginPath();
    ctx.moveTo(midX - 5 * scale, midY - 10 * scale);
    ctx.lineTo(midX - 11 * scale, midY - 18 * scale);
    ctx.moveTo(midX + 4 * scale, midY + 7 * scale);
    ctx.lineTo(midX + 10 * scale, midY + 15 * scale);
    ctx.stroke();
  } else if (theme === 'crimson_thorn') {
    // Dark crimson thorny brambles & rose spikes protruding from blade silhouette
    const x0 = cx - dir * span * 0.24;
    const y0 = cy + span * 0.12;
    const x1 = tipX;
    const y1 = tipY;
    ctx.globalAlpha = 0.94;
    ctx.strokeStyle = '#4C0519';
    ctx.lineWidth = 3 * scale;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cx, cy - 11 * scale, x1, y1);
    ctx.stroke();

    ctx.strokeStyle = '#E11D48';
    ctx.lineWidth = 1.6 * scale;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cx, cy - 11 * scale, x1, y1);
    ctx.stroke();

    const thorns: Array<[number, number, number, number]> = [
      [cx - dir * 8 * scale, cy - 5 * scale, -dir * 7 * scale, -9 * scale],
      [cx + dir * 2 * scale, cy - 7 * scale, dir * 5 * scale, -10 * scale],
      [(cx + tipX) * 0.5, (cy + tipY) * 0.5 + 4 * scale, dir * 8 * scale, 8 * scale],
      [tipX - dir * 4 * scale, tipY - 3 * scale, dir * 6 * scale, -7 * scale],
    ];
    for (const [bx, by, tx, ty] of thorns) {
      ctx.fillStyle = '#4C0519';
      ctx.beginPath();
      ctx.moveTo(bx - 2.5 * scale, by);
      ctx.lineTo(bx + tx, by + ty);
      ctx.lineTo(bx + 2.5 * scale, by + 2 * scale);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#F43F5E';
      ctx.beginPath();
      ctx.moveTo(bx - 1.2 * scale, by);
      ctx.lineTo(bx + tx * 0.85, by + ty * 0.85);
      ctx.lineTo(bx + 1.2 * scale, by + 1 * scale);
      ctx.closePath();
      ctx.fill();
    }
  } else if (theme === 'starfall') {
    // Cyan crystalline 4-point star heads mounted at blade tips + bright crystal facets
    const starR = Math.round(Math.max(9, Math.min(18, span * 0.28)) * scale);
    ctx.globalAlpha = 0.96;
    drawFourPointStarPx(ctx, tipX, tipY, starR, '#06B6D4', '#FFFFFF');
    drawFourPointStarPx(ctx, cx, cy, Math.max(6, Math.round(starR * 0.58)), '#67E8F9', '#FFFFFF');
  }
  ctx.restore();
}

function recolorVelveraBladesAndOverlay(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  style: BladeStyleId,
  aura: BladeAuraId,
  excludeEyeBox: boolean,
  overlayScale = 1
): void {
  const theme = getVelveraSkinTheme(style);
  if (theme === 'abyss' && aura === 'violet_abyss') {
    return;
  }
  const palette = getVelveraSkinVisualColors(style, aura);
  const cDark = parseHexRgb(palette.dark);
  const cMid = parseHexRgb(palette.mid);
  const cBright = parseHexRgb(palette.bright);
  const cCore = parseHexRgb(palette.core);

  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  const splitX = Math.round(w * 0.52);

  const leftRegion: BladeRegionInfo = {
    count: 0,
    minX: w,
    minY: h,
    maxX: 0,
    maxY: 0,
    sumX: 0,
    sumY: 0,
    outerTipX: 0,
    outerTipY: 0,
  };
  const rightRegion: BladeRegionInfo = {
    count: 0,
    minX: w,
    minY: h,
    maxX: 0,
    maxY: 0,
    sumX: 0,
    sumY: 0,
    outerTipX: 0,
    outerTipY: 0,
  };
  let bestLeftEdgeDist = -1;
  let bestRightEdgeDist = -1;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (excludeEyeBox && x >= 170 && x <= 238 && y >= 78 && y <= 114) {
        continue;
      }
      const idx = (y * w + x) * 4;
      const a = d[idx + 3];
      if (a < 24) continue;
      const r = d[idx];
      const g = d[idx + 1];
      const b = d[idx + 2];

      // Detect purple / magenta energy & blade pixels strictly while leaving silver hair & charcoal armor intact
      const isBladePurple =
        b > 82 &&
        r > 48 &&
        b > g * 1.18 &&
        b - g > 28 &&
        r >= g * 0.92;
      if (!isBladePurple) continue;

      const lum = (r * 0.28 + g * 0.34 + b * 0.38) / 255;
      let rgb: [number, number, number];
      if (lum < 0.42) {
        rgb = lerpRgb(cDark, cMid, lum / 0.42);
      } else if (lum < 0.72) {
        rgb = lerpRgb(cMid, cBright, (lum - 0.42) / 0.3);
      } else {
        rgb = lerpRgb(cBright, cCore, (lum - 0.72) / 0.28);
      }
      d[idx] = rgb[0];
      d[idx + 1] = rgb[1];
      d[idx + 2] = rgb[2];

      if (a > 120) {
        const reg = x < splitX ? leftRegion : rightRegion;
        reg.count++;
        if (x < reg.minX) reg.minX = x;
        if (x > reg.maxX) reg.maxX = x;
        if (y < reg.minY) reg.minY = y;
        if (y > reg.maxY) reg.maxY = y;
        reg.sumX += x;
        reg.sumY += y;

        const distFromCenter = Math.hypot(x - splitX, y - h * 0.52);
        if (x < splitX) {
          if (distFromCenter > bestLeftEdgeDist) {
            bestLeftEdgeDist = distFromCenter;
            reg.outerTipX = x;
            reg.outerTipY = y;
          }
        } else if (distFromCenter > bestRightEdgeDist) {
          bestRightEdgeDist = distFromCenter;
          reg.outerTipX = x;
          reg.outerTipY = y;
        }
      }
    }
  }
  ctx.putImageData(img, 0, 0);

  if (theme !== 'abyss') {
    drawSkinWeaponOverlay(ctx, theme, leftRegion, 'left', overlayScale);
    drawSkinWeaponOverlay(ctx, theme, rightRegion, 'right', overlayScale);
  }
}

/**
 * Renders Velvera's dual-blade showcase weapon art tinted & stylized for each of the 5 skins
 * (used in Sanctum Weapon Forge & Weapon Shop preview panels).
 */
export function getVelveraDualBladeArtCanvas(
  style: BladeStyleId,
  aura: BladeAuraId = 'violet_abyss'
): HTMLCanvasElement {
  const key = `velvera_blade_art_v1:${style}:${aura}`;
  const cached = spriteCache.get(key);
  if (cached) return cached;

  const img = getLoadedVelveraDualBladesImage();
  if (img && img.complete && img.naturalWidth > 0 && img.naturalHeight > 0) {
    try {
      const w = img.naturalWidth;
      const h = img.naturalHeight;
      const [canvas, ctx] = makeOffscreen(w, h);
      if (safeDrawImage(ctx, img, 0, 0, w, h)) {
        recolorVelveraBladesAndOverlay(ctx, w, h, style, aura, false, Math.max(0.85, w / 160));
        spriteCache.set(key, canvas);
        return canvas;
      }
    } catch {
      // Fallback to procedural blades below
    }
  }

  preloadVelveraImages();
  const [canvas, ctx] = makeOffscreen(96, 160);
  const pal = getVelveraSkinVisualColors(style, aura);
  const theme = pal.theme;
  // Crisp fallback dual daggers silhouette
  for (const dir of [-1, 1] as const) {
    const bx = 48 + dir * 18;
    const by = 128;
    const tx = 48 + dir * 28;
    const ty = 22;
    fillTaperedCurve(ctx, bx, by, 48 + dir * 32, 76, tx, ty, 6, 1.5, pal.dark);
    fillTaperedCurve(ctx, bx, by, 48 + dir * 30, 76, tx, ty, 4, 1, pal.mid);
    fillTaperedCurve(ctx, bx, by, 48 + dir * 28, 76, tx, ty + 3, 2, 1, pal.bright);
    fillOval(ctx, bx, by, 5, 4, '#B09567');
    if (theme === 'starfall') {
      drawFourPointStarPx(ctx, tx, ty + 6, 12, '#06B6D4', '#FFFFFF');
    } else if (theme === 'thundersoul') {
      linePx(ctx, bx, by - 12, tx - dir * 5, ty + 20, 2, '#FEF9C3');
    } else if (theme === 'crimson_thorn') {
      fillOval(ctx, bx + dir * 12, 76, 4, 2, '#E11D48');
    }
  }
  return canvas;
}

/**
 * Smooth Dungeon-Slasher Style 112x128 Pixel Art for Velvera (Curved Horns, Flowing Cloak, 4-Frame Run)
 */
export function getVelveraSprite(
  frame: VelveraAnimFrame,
  style: BladeStyleId,
  aura: BladeAuraId,
  hurtFlash = false
): HTMLCanvasElement {
  const poseKey = getVelveraPoseKey(frame);
  const runGrid = getVelveraRun24GridPos(frame);
  const key = `velvera_ref_v4:${poseKey}:${frame}:${style}:${aura}:${hurtFlash ? '1' : '0'}`;
  const cached = spriteCache.get(key);
  if (cached) return cached;

  const run24Cell = runGrid ? getLoadedVelveraRun24Frame(runGrid.index) : null;
  const poseImg = getLoadedVelveraPoseImage(poseKey);
  if (runGrid && run24Cell && run24Cell.width > 0 && run24Cell.height > 0) {
    try {
      const [canvas, ctx] = makeOffscreen(VELVERA_RUN_CELL_W, VELVERA_RUN_CELL_H);
      ctx.imageSmoothingEnabled = false;
      if (safeDrawImage(ctx, run24Cell, 0, 0, VELVERA_RUN_CELL_W, VELVERA_RUN_CELL_H)) {
        recolorVelveraBladesAndOverlay(
          ctx,
          VELVERA_RUN_CELL_W,
          VELVERA_RUN_CELL_H,
          style,
          aura,
          true,
          0.92
        );

        if (hurtFlash) {
          applySoftHurtTint(ctx, VELVERA_RUN_CELL_W, VELVERA_RUN_CELL_H);
        }
        spriteCache.set(key, canvas);
        return canvas;
      }
    } catch {
      // Fallback below
    }
  }

  if (poseImg && poseImg.complete && poseImg.naturalWidth > 0 && poseImg.naturalHeight > 0) {
    try {
      const [canvas, ctx] = makeOffscreen(360, 300);
      const { dx, bobY } = computeSheetPoseMotion(frame);
      let drawn = false;
      if (poseKey === 'run' && frame.startsWith('run')) {
        drawn = drawArticulatedRunSheet(ctx, poseImg, frame, HERO_RUN_ANATOMY.velvera);
      } else {
        drawn = safeDrawImage(ctx, poseImg, dx, bobY, 360, 300);
      }

      if (drawn) {
        recolorVelveraBladesAndOverlay(ctx, 360, 300, style, aura, true, 1.0);

        if (hurtFlash) {
          applySoftHurtTint(ctx, 360, 300);
        }
        spriteCache.set(key, canvas);
        return canvas;
      }
    } catch {
      // Fallback below
    }
  }

  preloadVelveraImages();
  const [fallbackCanvas, fallbackCtx] = makeOffscreen(360, 300);
  const [canvas, ctx] = makeOffscreen(112, 128);
  const auraDef = BLADE_AURAS[aura];

  const seqIdx = frame.startsWith('slash_seq_')
    ? Math.max(0, Math.min(9, Number(frame.slice(10)) || 0))
    : -1;
  const isIdle1 = frame === 'idle1';
  const runCycleIdx = frame.startsWith('run') ? Number(frame.slice(3)) % 4 : -1;
  const isRun0 = runCycleIdx === 0;
  const isRun1 = runCycleIdx === 1;
  const isRun2 = runCycleIdx === 2;
  const isRun3 = runCycleIdx === 3;
  const isRunning = runCycleIdx >= 0;
  const isJump = frame === 'jump';
  const isFall = frame === 'fall';
  const isDash = frame === 'dash';
  const isSlashWindup = seqIdx === 0 || seqIdx === 1;
  const isSlashFollow = seqIdx >= 7;
  const isSlash1 = frame === 'slash1' || seqIdx === 2 || seqIdx === 3;
  const isSlash2 = frame === 'slash2' || seqIdx === 4;
  const isSlash3 = frame === 'slash3' || seqIdx === 5 || seqIdx === 6;
  const isCast = frame === 'cast';

  const bobY = isIdle1
    ? 2
    : isSlashWindup
      ? 3
      : isSlash2 || isSlash3
        ? 1
        : isRun1 || isRun3
          ? 2
          : isRun0 || isRun2
            ? -1
            : isJump
              ? -3
              : isFall
                ? 2
                : 0;
  const leanX = isSlashWindup
    ? -4
    : isRunning || isDash || isSlash1 || isSlash2 || isSlash3
      ? 6
      : isSlashFollow
        ? 2
        : isFall
          ? 2
          : 0;
  const cx = 54 + leanX;

  const HORN_DARK = '#1C1829';
  const HORN_MID = '#3B3156';
  const HORN_RIDGE = '#7A6DA6';
  const HORN_TIP = '#B4A7DB';

  const HAIR_LIGHT = '#F8FAFF';
  const HAIR_MID = '#D5DFF2';
  const HAIR_SHADE = '#92A1BD';

  const SKIN = '#EFE7E4';
  const SKIN_SHADE = '#C9B8BE';
  const EYE_GLOW = '#C084FC';

  const WING_DARK = '#171222';
  const WING_MID = '#2D2145';
  const WING_VEIN = '#6D28D9';
  const WING_RIM = '#C084FC';

  const ARMOR_DARK = '#1A1726';
  const ARMOR_MID = '#312A45';
  const ARMOR_LIGHT = '#4D426E';
  const BRONZE = '#D6B67E';
  const BRONZE_DARK = '#7D6340';

  const BLADE_CORE = auraDef.coreHex;
  const BLADE_GLOW = auraDef.glowHex;
  const BLADE_TRAIL = auraDef.trailHex;

  // 1. Curved Tattered Bat-Demon Wings + Flowing Abyssal Scarf/Cloak
  const wingLift = isJump || isCast || isSlash3 ? -8 : isDash ? 4 : isIdle1 ? 2 : 0;
  fillPoly(
    ctx,
    [
      [cx - 8, 52 + bobY],
      [cx - 34, 34 + bobY + wingLift],
      [cx - 46, 48 + bobY + wingLift],
      [cx - 36, 70 + bobY + wingLift],
      [cx - 24, 64 + bobY],
      [cx - 16, 76 + bobY],
    ],
    WING_DARK
  );
  fillPoly(
    ctx,
    [
      [cx - 10, 53 + bobY],
      [cx - 32, 39 + bobY + wingLift],
      [cx - 40, 50 + bobY + wingLift],
      [cx - 31, 64 + bobY + wingLift],
    ],
    WING_MID
  );
  fillTaperedCurve(ctx, cx - 8, 52 + bobY, cx - 24, 42 + bobY + wingLift, cx - 44, 48 + bobY + wingLift, 2, 1, WING_VEIN);
  fillTaperedCurve(ctx, cx - 10, 55 + bobY, cx - 24, 56 + bobY + wingLift, cx - 35, 68 + bobY + wingLift, 2, 1, WING_RIM);

  // Flowing Rear Scarf/Cloak Ribbon
  const scarfSwing = isRunning || isDash ? -14 : isSlash1 || isSlash3 ? -10 : isIdle1 ? 2 : 0;
  fillPoly(
    ctx,
    [
      [cx - 10, 52 + bobY],
      [cx - 26 + scarfSwing, 76 + bobY],
      [cx - 32 + scarfSwing, 98 + bobY],
      [cx - 18 + scarfSwing, 92 + bobY],
      [cx - 8, 70 + bobY],
    ],
    WING_MID
  );
  fillTaperedCurve(ctx, cx - 10, 53 + bobY, cx - 22 + scarfSwing, 74 + bobY, cx - 31 + scarfSwing, 97 + bobY, 3, 1, WING_VEIN);

  // 2. Smooth Curved Hair Silhouette (back hair)
  const hairTailX = isRunning || isDash ? -9 : 0;
  fillOval(ctx, cx - 3, 39 + bobY, 17, 17, HAIR_SHADE);
  fillTaperedCurve(ctx, cx - 11, 36 + bobY, cx - 19 + hairTailX, 54 + bobY, cx - 24 + hairTailX, 76 + bobY, 8, 2, HAIR_MID);
  fillTaperedCurve(ctx, cx - 6, 40 + bobY, cx - 14 + hairTailX, 58 + bobY, cx - 16 + hairTailX, 79 + bobY, 5, 1, HAIR_LIGHT);

  // 3. Curved Swept Obsidian Horns (bezier curves, zero blocky stairs)
  fillTaperedCurve(ctx, cx - 9, 25 + bobY, cx - 22, 18 + bobY, cx - 27, 4 + bobY, 5, 1, HORN_DARK);
  fillTaperedCurve(ctx, cx - 10, 24 + bobY, cx - 20, 17 + bobY, cx - 25, 6 + bobY, 3, 1, HORN_MID);
  fillTaperedCurve(ctx, cx - 16, 17 + bobY, cx - 21, 11 + bobY, cx - 26, 4 + bobY, 2, 1, HORN_RIDGE);

  fillTaperedCurve(ctx, cx + 8, 25 + bobY, cx + 22, 18 + bobY, cx + 26, 4 + bobY, 5, 1, HORN_DARK);
  fillTaperedCurve(ctx, cx + 8, 24 + bobY, cx + 19, 17 + bobY, cx + 24, 6 + bobY, 3, 1, HORN_MID);
  fillTaperedCurve(ctx, cx + 15, 17 + bobY, cx + 21, 11 + bobY, cx + 25, 4 + bobY, 2, 1, HORN_TIP);

  // Crown Amethyst Gem
  fillOval(ctx, cx + 3, 24 + bobY, 4, 4, '#A855F7');
  px(ctx, cx + 2, 22 + bobY, 2, 2, '#F5E8FF');

  // 4. Sculpted Face, Jawline, Bangs & Glowing Demon Eyes
  fillOval(ctx, cx + 1, 37 + bobY, 12, 12, SKIN);
  fillOval(ctx, cx + 2, 43 + bobY, 9, 5, SKIN_SHADE);
  fillOval(ctx, cx, 38 + bobY, 11, 10, SKIN);
  // Bangs & Cheek Locks
  fillOval(ctx, cx, 26 + bobY, 13, 6, HAIR_LIGHT);
  fillTaperedCurve(ctx, cx - 10, 27 + bobY, cx - 12, 37 + bobY, cx - 10, 48 + bobY, 4, 2, HAIR_LIGHT);
  fillTaperedCurve(ctx, cx + 9, 27 + bobY, cx + 12, 35 + bobY, cx + 10, 45 + bobY, 3, 1, HAIR_MID);
  fillTaperedCurve(ctx, cx - 2, 24 + bobY, cx, 30 + bobY, cx - 1, 34 + bobY, 3, 1, HAIR_MID);
  fillTaperedCurve(ctx, cx + 4, 24 + bobY, cx + 6, 29 + bobY, cx + 6, 33 + bobY, 3, 1, HAIR_LIGHT);
  // Expressive Eyes
  px(ctx, cx - 4, 34 + bobY, 4, 4, '#181024');
  px(ctx, cx - 3, 35 + bobY, 3, 3, EYE_GLOW);
  px(ctx, cx - 2, 35 + bobY, 2, 2, '#FFFFFF');
  px(ctx, cx + 5, 34 + bobY, 4, 4, '#181024');
  px(ctx, cx + 6, 35 + bobY, 3, 3, EYE_GLOW);
  px(ctx, cx + 7, 35 + bobY, 2, 2, '#FFFFFF');

  // 5. Rounded Torso, Pauldrons & Flared Combat Tunic
  fillOval(ctx, cx, 55 + bobY, 14, 9, ARMOR_MID);
  fillOval(ctx, cx - 12, 53 + bobY, 6, 5, ARMOR_LIGHT);
  fillOval(ctx, cx + 12, 53 + bobY, 6, 5, ARMOR_LIGHT);
  px(ctx, cx - 13, 52 + bobY, 3, 2, BRONZE);
  px(ctx, cx + 10, 52 + bobY, 3, 2, BRONZE);

  // Corset waist -> flared battle skirt
  fillPoly(
    ctx,
    [
      [cx - 9, 54 + bobY],
      [cx + 9, 54 + bobY],
      [cx + 7, 75 + bobY],
      [cx - 7, 75 + bobY],
    ],
    ARMOR_DARK
  );
  fillOval(ctx, cx, 67 + bobY, 4, 5, SKIN_SHADE);
  fillOval(ctx, cx, 67 + bobY, 2, 4, SKIN);
  // Bronze Belt & Hip Skirt Flares
  px(ctx, cx - 9, 74 + bobY, 18, 4, BRONZE);
  px(ctx, cx - 2, 73 + bobY, 5, 5, '#A855F7');
  fillPoly(
    ctx,
    [
      [cx - 9, 77 + bobY],
      [cx + 9, 77 + bobY],
      [cx + 15, 91 + bobY],
      [cx - 14, 91 + bobY],
    ],
    ARMOR_MID
  );
  px(ctx, cx - 13, 89 + bobY, 27, 2, BRONZE_DARK);

  // 6. Articulated Legs (Smooth 4-Frame Run, Jump, Fall, Slash stances)
  const drawLeg = (hx: number, hy: number, kx: number, ky: number, fx: number, fy: number, tone: string) => {
    fillTaperedCurve(ctx, hx, hy, (hx + kx) / 2, (hy + ky) / 2, kx, ky, 5, 4, tone);
    fillTaperedCurve(ctx, kx, ky, (kx + fx) / 2, (ky + fy) / 2, fx, fy, 4, 3, ARMOR_DARK);
    fillOval(ctx, fx + 2, fy + 1, 6, 3, ARMOR_LIGHT);
    px(ctx, kx - 3, ky - 1, 7, 3, BRONZE);
  };

  if (isRun0) {
    drawLeg(cx - 4, 84, cx - 10, 100, cx - 18, 115, ARMOR_MID);
    drawLeg(cx + 5, 84, cx + 14, 98, cx + 22, 113, ARMOR_DARK);
  } else if (isRun1) {
    drawLeg(cx - 2, 85, cx - 3, 102, cx - 6, 118, ARMOR_MID);
    drawLeg(cx + 4, 84, cx + 14, 96, cx + 10, 109, ARMOR_DARK);
  } else if (isRun2) {
    drawLeg(cx + 3, 84, cx + 14, 98, cx + 21, 114, ARMOR_MID);
    drawLeg(cx - 4, 84, cx - 12, 100, cx - 20, 115, ARMOR_DARK);
  } else if (isRun3) {
    drawLeg(cx + 2, 85, cx + 4, 102, cx + 6, 118, ARMOR_MID);
    drawLeg(cx - 3, 84, cx - 12, 96, cx - 10, 109, ARMOR_DARK);
  } else if (isJump) {
    drawLeg(cx - 4, 82, cx - 12, 95, cx - 15, 107, ARMOR_MID);
    drawLeg(cx + 5, 82, cx + 12, 94, cx + 16, 108, ARMOR_DARK);
  } else if (isFall) {
    drawLeg(cx - 4, 84, cx - 8, 99, cx - 10, 114, ARMOR_MID);
    drawLeg(cx + 5, 84, cx + 10, 100, cx + 13, 116, ARMOR_DARK);
  } else if (isSlash1 || isSlash3) {
    drawLeg(cx - 6, 84, cx - 14, 100, cx - 20, 116, ARMOR_DARK);
    drawLeg(cx + 6, 84, cx + 15, 99, cx + 21, 116, ARMOR_MID);
  } else {
    drawLeg(cx - 5, 83 + bobY, cx - 6, 100 + bobY, cx - 7, 116, ARMOR_DARK);
    drawLeg(cx + 5, 83 + bobY, cx + 6, 100 + bobY, cx + 7, 116, ARMOR_MID);
  }

  // 7. Curved Dual Blades & Gauntlets
  const drawBlade = (bx: number, by: number, dirX: number, dirY: number, length: number) => {
    const endX = bx + dirX * length;
    const endY = by + dirY * length;
    const midX = (bx + endX) / 2 - dirY * 4;
    const midY = (by + endY) / 2 + dirX * 4;
    fillOval(ctx, bx, by, 4, 4, BRONZE);

    if (style === 'amethyst_crescent') {
      // Soulfire Daggers (api biru dingin)
      const cMidX = (bx + endX) / 2 - dirY * 6;
      const cMidY = (by + endY) / 2 + dirX * 6;
      fillTaperedCurve(ctx, bx, by, cMidX, cMidY, endX, endY, 5, 1, '#0C4A6E');
      fillTaperedCurve(ctx, bx, by, cMidX, cMidY, endX, endY, 3.5, 1, '#0EA5E9');
      fillTaperedCurve(ctx, bx, by, cMidX, cMidY, endX - dirX * 2, endY - dirY * 2, 1.8, 1, '#E0F2FE');
      fillOval(ctx, cMidX, cMidY - 3, 3, 4, '#38BDF8');
      px(ctx, cMidX - 1, cMidY - 5, 2, 3, '#E0F2FE');
    } else if (style === 'obsidian_claw') {
      // Thundersoul Edge (listrik kuning)
      fillTaperedCurve(ctx, bx, by, midX, midY, endX, endY, 5, 1.5, '#713F12');
      fillTaperedCurve(ctx, bx, by, midX, midY, endX, endY, 3.2, 1, '#FACC15');
      linePx(ctx, bx + dirX * 3, by + dirY * 3, endX, endY, 2, '#FEF9C3');
      linePx(ctx, midX - 2, midY - 4, midX + 3, midY + 4, 1, '#FACC15');
    } else if (style === 'eclipse_edge') {
      // Crimson Thorn (duri merah darah)
      const cMidX = (bx + endX) / 2 - dirY * 8;
      const cMidY = (by + endY) / 2 + dirX * 8;
      fillTaperedCurve(ctx, bx, by, cMidX, cMidY, endX, endY, 5, 1.5, '#4C0519');
      fillTaperedCurve(ctx, bx, by, cMidX, cMidY, endX, endY, 3.2, 1, '#E11D48');
      linePx(ctx, bx + dirX * 2, by + dirY * 2, endX, endY, 1, '#FFE4E6');
      fillOval(ctx, cMidX - dirY * 3, cMidY + dirX * 3, 2, 2, '#F43F5E');
    } else if (style === 'starfall_reaver') {
      // Starfall Reaver (kristal bintang)
      fillTaperedCurve(ctx, bx, by, midX, midY, endX, endY, 4.5, 1.5, '#164E63');
      fillTaperedCurve(ctx, bx, by, midX, midY, endX, endY, 3, 1, '#22D3EE');
      linePx(ctx, bx + dirX * 2, by + dirY * 2, endX, endY, 1, '#FFFFFF');
      drawFourPointStarPx(ctx, endX, endY, 6, '#67E8F9', '#FFFFFF');
    } else {
      // abyss_fang: sleek forked abyssal fang infused with active aura
      fillTaperedCurve(ctx, bx, by, midX, midY, endX, endY, 4, 1, BLADE_TRAIL);
      fillTaperedCurve(ctx, bx, by, midX, midY, endX, endY, 3, 1, BLADE_GLOW);
      fillTaperedCurve(ctx, bx, by, midX, midY, endX - dirX * 2, endY - dirY * 2, 1.5, 1, BLADE_CORE);
      const barbX = bx + dirX * (length * 0.42) + dirY * 5;
      const barbY = by + dirY * (length * 0.42) - dirX * 5;
      linePx(ctx, bx + dirX * 4, by + dirY * 4, barbX, barbY, 2, BLADE_GLOW);
      px(ctx, Math.round(bx + dirX * 3), Math.round(by + dirY * 3), 2, 2, BLADE_CORE);
    }
  };

  if (isSlashWindup) {
    fillTaperedCurve(ctx, cx - 10, 56 + bobY, cx - 19, 51 + bobY, cx - 24, 48 + bobY, 4, 3, BRONZE_DARK);
    drawBlade(cx - 24, 48 + bobY, -0.8, -0.58, 28);
    drawBlade(cx + 12, 62 + bobY, 0.45, 0.72, 24);
  } else if (isSlash1) {
    fillTaperedCurve(ctx, cx + 8, 56, cx + 18, 55, cx + 25, 56, 4, 3, BRONZE);
    drawBlade(cx + 26, 56, 1, -0.18, 32);
    drawBlade(cx - 18, 63, -1, 0.3, 22);
  } else if (isSlash2) {
    fillTaperedCurve(ctx, cx + 8, 53, cx + 17, 49, cx + 24, 48, 4, 3, BRONZE);
    drawBlade(cx + 24, 48, 0.9, -0.58, 32);
    drawBlade(cx + 18, 68, 0.95, 0.35, 28);
  } else if (isSlash3 || isCast) {
    drawBlade(cx + 26, 54, 1, -0.05, 34);
    drawBlade(cx - 22, 54, -1, -0.2, 28);
  } else if (isSlashFollow) {
    drawBlade(cx + 19, 66 + bobY, 0.75, 0.65, 28);
    drawBlade(cx - 17, 64 + bobY, -0.8, 0.55, 24);
  } else if (isDash) {
    drawBlade(cx - 16, 62, -1, 0.14, 30);
    drawBlade(cx - 12, 70, -1, 0.24, 26);
  } else {
    fillTaperedCurve(ctx, cx - 11, 56 + bobY, cx - 16, 61 + bobY, cx - 19, 66 + bobY, 3, 3, BRONZE_DARK);
    drawBlade(cx - 19, 66 + bobY, -0.75, 0.65, 24);
    fillTaperedCurve(ctx, cx + 11, 55 + bobY, cx + 17, 58 + bobY, cx + 21, 61 + bobY, 3, 3, BRONZE);
    drawBlade(cx + 21, 61 + bobY, 0.85, 0.45, 27);
  }

  applyPixelRimLight(canvas, '#E9D5FF', 0.22);
  applyPixelOutline(canvas, '#0A0812');
  if (hurtFlash) {
    applySoftHurtTint(ctx, canvas.width, canvas.height);
  }

  // Do NOT cache pre-load fallback so the real pixel-art PNG swaps in immediately once loaded
  safeDrawImage(fallbackCtx, canvas, 180 - 136 * 0.5, 292 - 148, 136, 154);
  return fallbackCanvas;
}

interface RunSheetAnatomy {
  hipX: number;
  pivotY: number;
  legSplitX: number;
  legSplitY: number;
  rearMinX: number;
  cloakSplitX: number;
  cloakMaxY?: number;
  hasCoatTailBelowSplit?: boolean;
}

const HERO_RUN_ANATOMY = {
  velvera: { hipX: 148, pivotY: 216, legSplitX: 143, legSplitY: 242, rearMinX: 80, cloakSplitX: 124 },
  luna: { hipX: 178, pivotY: 216, legSplitX: 176, legSplitY: 242, rearMinX: 118, cloakSplitX: 152 },
  lyra: { hipX: 186, pivotY: 216, legSplitX: 189, legSplitY: 243, rearMinX: 121, cloakSplitX: 121, cloakMaxY: 226 },
  witch: { hipX: 174, pivotY: 218, legSplitX: 171, legSplitY: 244, rearMinX: 104, cloakSplitX: 146 },
  lyria: { hipX: 166, pivotY: 218, legSplitX: 168, legSplitY: 244, rearMinX: 109, cloakSplitX: 136, hasCoatTailBelowSplit: true },
  ren: { hipX: 172, pivotY: 218, legSplitX: 172, legSplitY: 244, rearMinX: 108, cloakSplitX: 142, hasCoatTailBelowSplit: true },
} as const satisfies Record<string, RunSheetAnatomy>;

interface RunCycleLegPose {
  /** 'ext' = full extended leg+boot; 'extFlip' = horizontally mirrored forward-stride leg; 'bent' = tucked passing knee */
  shape: 'ext' | 'extFlip' | 'bent';
  /** Rotation in radians around hip pivot (0 = natural source pose angle) */
  rot: number;
  xOff: number;
  yOff: number;
  scaleY: number;
}

interface RunCyclePhase {
  dx: number;
  bobY: number;
  lean: number;
  cloakFlutterY: number;
  cloakRot: number;
  /** True when far-side (shaded) leg passes in front of near-side leg? Usually near leg stays in front */
  farOnTop: boolean;
  nearLeg: RunCycleLegPose;
  farLeg: RunCycleLegPose;
}

// True 8-frame two-leg alternating run cycle:
// Frames 0..3: Near leg strikes forward -> plants -> pushes back, while Far leg kicks back -> tucks forward -> extends forward.
// Frames 4..7: Far leg strikes forward -> plants -> pushes back, while Near leg kicks back -> tucks forward -> extends forward.
const RUN_CYCLE_PHASES: RunCyclePhase[] = [
  // 0: Contact A — Near leg extended forward-right, Far leg extended backward-left
  {
    dx: 2, bobY: 0, lean: 0.04, cloakFlutterY: -1, cloakRot: -0.03, farOnTop: false,
    nearLeg: { shape: 'extFlip', rot: 0.06, xOff: 10, yOff: -1, scaleY: 1.0 },
    farLeg:  { shape: 'ext',     rot: 0.06, xOff: -4, yOff: 0,  scaleY: 1.0 },
  },
  // 1: Plant A — Near leg vertical weight-bearing under hip, Far leg lifting behind to swing through
  {
    dx: 3, bobY: 4, lean: 0.07, cloakFlutterY: 3, cloakRot: 0.035, farOnTop: false,
    nearLeg: { shape: 'extFlip', rot: 0.56, xOff: 4,  yOff: 2,  scaleY: 0.96 },
    farLeg:  { shape: 'ext',     rot: 0.22, xOff: -7, yOff: -5, scaleY: 0.92 },
  },
  // 2: Push-Off A — Near leg drives backward-left, Far knee drives forward-right
  {
    dx: 1, bobY: -1, lean: 0.05, cloakFlutterY: 2, cloakRot: 0.02, farOnTop: false,
    nearLeg: { shape: 'ext',     rot: -0.22, xOff: -3, yOff: 1,  scaleY: 0.99 },
    farLeg:  { shape: 'bent',    rot: -0.20, xOff: 7,  yOff: -3, scaleY: 1.04 },
  },
  // 3: Flight / Crossover A — Near leg kicks far back, Far leg unfolds forward for landing
  {
    dx: -2, bobY: -5, lean: 0.025, cloakFlutterY: -3, cloakRot: -0.04, farOnTop: false,
    nearLeg: { shape: 'ext',     rot: 0.16,  xOff: -6, yOff: -3, scaleY: 0.97 },
    farLeg:  { shape: 'extFlip', rot: -0.08, xOff: 8,  yOff: -4, scaleY: 1.01 },
  },
  // 4: Contact B (exact opposite stride) — Far leg extended forward-right, Near leg extended backward-left
  {
    dx: 2, bobY: 0, lean: 0.04, cloakFlutterY: -2, cloakRot: -0.03, farOnTop: false,
    nearLeg: { shape: 'ext',     rot: 0.06, xOff: -4, yOff: 0,  scaleY: 1.0 },
    farLeg:  { shape: 'extFlip', rot: 0.06, xOff: 10, yOff: -1, scaleY: 1.0 },
  },
  // 5: Plant B — Far leg vertical weight-bearing under hip, Near leg lifting behind to swing through
  {
    dx: 3, bobY: 4, lean: 0.07, cloakFlutterY: 3, cloakRot: 0.04, farOnTop: false,
    nearLeg: { shape: 'ext',     rot: 0.22, xOff: -7, yOff: -5, scaleY: 0.92 },
    farLeg:  { shape: 'extFlip', rot: 0.56, xOff: 4,  yOff: 2,  scaleY: 0.96 },
  },
  // 6: Push-Off B — Far leg drives backward-left, Near knee drives forward-right
  {
    dx: 0, bobY: -1, lean: 0.045, cloakFlutterY: 2, cloakRot: 0.02, farOnTop: false,
    nearLeg: { shape: 'bent',    rot: -0.20, xOff: 7,  yOff: -3, scaleY: 1.04 },
    farLeg:  { shape: 'ext',     rot: -0.22, xOff: -3, yOff: 1,  scaleY: 0.99 },
  },
  // 7: Flight / Crossover B — Far leg kicks far back, Near leg unfolds forward for Beat A Contact
  {
    dx: -2, bobY: -5, lean: 0.02, cloakFlutterY: -3, cloakRot: -0.045, farOnTop: false,
    nearLeg: { shape: 'extFlip', rot: -0.08, xOff: 8,  yOff: -4, scaleY: 1.01 },
    farLeg:  { shape: 'ext',     rot: 0.16,  xOff: -6, yOff: -3, scaleY: 0.97 },
  },
];

interface CachedRunLegParts {
  extNear: HTMLCanvasElement;
  extFar: HTMLCanvasElement;
  extFlipNear: HTMLCanvasElement;
  extFlipFar: HTMLCanvasElement;
  bentNear: HTMLCanvasElement;
  bentFar: HTMLCanvasElement;
}

const runLegPartsCache = new Map<string, CachedRunLegParts>();

function shadeLegCanvas(src: HTMLCanvasElement): HTMLCanvasElement {
  const [shaded, sctx] = makeOffscreen(src.width, src.height);
  if (safeDrawImage(sctx, src, 0, 0)) {
    sctx.globalCompositeOperation = 'source-atop';
    sctx.fillStyle = 'rgba(8, 8, 18, 0.28)';
    sctx.fillRect(0, 0, src.width, src.height);
    sctx.globalCompositeOperation = 'source-over';
  }
  return shaded;
}

function getRunLegParts(poseImg: HTMLImageElement, anatomy: RunSheetAnatomy): CachedRunLegParts | null {
  if (!poseImg.complete || poseImg.naturalWidth <= 0 || poseImg.naturalHeight <= 0) {
    return null;
  }
  const key = `${poseImg.src}:${anatomy.hipX}:${anatomy.legSplitX}:${anatomy.rearMinX}:${anatomy.legSplitY}`;
  const existing = runLegPartsCache.get(key);
  if (existing) return existing;

  const { hipX, pivotY, legSplitX, legSplitY, rearMinX } = anatomy;
  const sliceTopY = Math.max(pivotY + 12, legSplitY - 5);
  const legH = 300 - sliceTopY;
  const rearW = Math.max(1, legSplitX - rearMinX);
  const frontW = Math.max(1, 360 - legSplitX);

  const [extNear, extCtx] = makeOffscreen(360, 300);
  const ok1 = safeDrawImageSliced(
    extCtx,
    poseImg,
    rearMinX,
    sliceTopY,
    rearW,
    legH,
    rearMinX,
    sliceTopY,
    rearW,
    legH
  );

  // Horizontally flipped extended leg around hipX so boot toes point forward-right
  const [extFlipNear, flipCtx] = makeOffscreen(360, 300);
  flipCtx.save();
  flipCtx.translate(hipX * 2, 0);
  flipCtx.scale(-1, 1);
  const ok2 = safeDrawImageSliced(
    flipCtx,
    poseImg,
    rearMinX,
    sliceTopY,
    rearW,
    legH,
    rearMinX,
    sliceTopY,
    rearW,
    legH
  );
  flipCtx.restore();

  const [bentNear, bentCtx] = makeOffscreen(360, 300);
  const ok3 = safeDrawImageSliced(
    bentCtx,
    poseImg,
    legSplitX,
    sliceTopY,
    frontW,
    legH,
    legSplitX,
    sliceTopY,
    frontW,
    legH
  );

  if (!ok1 && !ok2 && !ok3) {
    return null;
  }

  const parts: CachedRunLegParts = {
    extNear,
    extFar: shadeLegCanvas(extNear),
    extFlipNear,
    extFlipFar: shadeLegCanvas(extFlipNear),
    bentNear,
    bentFar: shadeLegCanvas(bentNear),
  };
  runLegPartsCache.set(key, parts);
  return parts;
}

function drawArticulatedRunSheet(
  ctx: CanvasRenderingContext2D,
  poseImg: HTMLImageElement,
  frame: VelveraAnimFrame,
  anatomy: RunSheetAnatomy
): boolean {
  if (!poseImg.complete || poseImg.naturalWidth <= 0 || poseImg.naturalHeight <= 0) {
    return false;
  }
  const runIdx = frame.startsWith('run')
    ? Math.max(0, (Number(frame.slice(3)) || 0) % 8)
    : 0;
  const p = RUN_CYCLE_PHASES[runIdx];
  const { hipX, pivotY, legSplitY, cloakSplitX, hasCoatTailBelowSplit } = anatomy;
  const parts = getRunLegParts(poseImg, anatomy);
  if (!parts) {
    return safeDrawImage(ctx, poseImg, p.dx, p.bobY, 360, 300);
  }

  const drawLeg = (pose: RunCycleLegPose, shaded: boolean) => {
    const legCanvas =
      pose.shape === 'ext'
        ? shaded
          ? parts.extFar
          : parts.extNear
        : pose.shape === 'extFlip'
          ? shaded
            ? parts.extFlipFar
            : parts.extFlipNear
          : shaded
            ? parts.bentFar
            : parts.bentNear;
    ctx.save();
    ctx.translate(hipX + p.dx + pose.xOff, pivotY + p.bobY + pose.yOff);
    ctx.rotate(pose.rot);
    ctx.scale(1, pose.scaleY);
    safeDrawImage(ctx, legCanvas, -hipX, -pivotY);
    ctx.restore();
  };

  // 1. Draw far (shaded) and near (bright) legs alternating forward & backward in depth
  if (p.farOnTop) {
    drawLeg(p.nearLeg, false);
    drawLeg(p.farLeg, true);
  } else {
    drawLeg(p.farLeg, true);
    drawLeg(p.nearLeg, false);
  }

  // 2. Trailing hair/cape/coat follow-through (left side behind shoulder/hip)
  const cloakMaxY =
    anatomy.cloakMaxY ??
    (hasCoatTailBelowSplit ? Math.max(legSplitY + 8, 250) : legSplitY + 3);
  ctx.save();
  ctx.translate(hipX + p.dx, pivotY + p.bobY + p.cloakFlutterY);
  ctx.rotate(p.lean + p.cloakRot);
  safeDrawImageSliced(
    ctx,
    poseImg,
    0,
    0,
    cloakSplitX,
    cloakMaxY,
    -hipX,
    -pivotY,
    cloakSplitX,
    cloakMaxY
  );
  ctx.restore();

  // 3. Upper torso, head, leading arm & weapon with synced bobbing & athletic forward lean
  ctx.save();
  ctx.translate(hipX + p.dx, pivotY + p.bobY);
  ctx.rotate(p.lean);
  safeDrawImageSliced(
    ctx,
    poseImg,
    cloakSplitX - 2,
    0,
    360 - (cloakSplitX - 2),
    legSplitY + 4,
    cloakSplitX - 2 - hipX,
    -pivotY,
    360 - (cloakSplitX - 2),
    legSplitY + 4
  );
  ctx.restore();
  return true;
}

function computeSheetPoseMotion(frame: VelveraAnimFrame): { dx: number; bobY: number } {
  const seqIdx = frame.startsWith('slash_seq_')
    ? Math.max(0, Math.min(9, Number(frame.slice(10)) || 0))
    : -1;
  let dx = 0;
  let bobY = 0;
  if (frame === 'idle1') bobY = 3;
  else if (frame.startsWith('run')) {
    const runIdx = Math.max(0, (Number(frame.slice(3)) || 0) % 8);
    return { dx: RUN_CYCLE_PHASES[runIdx].dx, bobY: RUN_CYCLE_PHASES[runIdx].bobY };
  } else if (frame === 'dash') {
    dx = 6;
    bobY = 2;
  } else if (frame === 'jump') bobY = -4;
  else if (frame === 'fall') bobY = 3;
  else if (seqIdx === 0 || seqIdx === 1) {
    dx = -7;
    bobY = 2;
  } else if (frame === 'slash1' || (seqIdx >= 2 && seqIdx <= 4)) {
    dx = 8;
    bobY = 0;
  } else if (
    frame === 'slash2' ||
    frame === 'slash3' ||
    frame === 'cast' ||
    (seqIdx >= 5 && seqIdx <= 7)
  ) {
    dx = 4;
    bobY = 0;
  } else if (seqIdx >= 8) {
    dx = 0;
    bobY = 2;
  }
  return { dx, bobY };
}

function drawSheetSparkGlints(
  ctx: CanvasRenderingContext2D,
  pts: Array<[number, number]>,
  glowColor: string,
  coreColor: string,
  alpha = 0.72
): void {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = alpha;
  for (const [gx, gy] of pts) {
    ctx.fillStyle = glowColor;
    ctx.fillRect(Math.round(gx - 5), Math.round(gy - 1), 11, 3);
    ctx.fillRect(Math.round(gx - 1), Math.round(gy - 5), 3, 11);
    ctx.fillStyle = coreColor;
    ctx.fillRect(Math.round(gx - 1), Math.round(gy - 1), 3, 3);
  }
  ctx.restore();
}

/**
 * Character 2: Lyra — Pixel-Art Martial Artist (Chi Aura, Twin-Tail Brown Hair, Dark Gold-Trim Qipao)
 */
export function getLyraSprite(
  frame: VelveraAnimFrame,
  auraOverdrive = false,
  hurtFlash = false,
  lyraWeaponId: LyraWeaponId = 'iron_knuckle'
): HTMLCanvasElement {
  const poseKey = getSheetPoseKey(frame);
  const key = `lyra_sheet_v1:${poseKey}:${frame}:${auraOverdrive ? '1' : '0'}:${hurtFlash ? '1' : '0'}:${lyraWeaponId}`;
  const cached = spriteCache.get(key);
  if (cached) return cached;

  const poseImg = getLoadedLyraPoseImage(poseKey);
  if (poseImg && poseImg.complete && poseImg.naturalWidth > 0 && poseImg.naturalHeight > 0) {
    try {
      const [canvas, ctx] = makeOffscreen(360, 300);
      const { dx, bobY } = computeSheetPoseMotion(frame);
      const drawn =
        poseKey === 'run' && frame.startsWith('run')
          ? drawArticulatedRunSheet(ctx, poseImg, frame, HERO_RUN_ANATOMY.lyra)
          : safeDrawImage(ctx, poseImg, dx, bobY, 360, 300);

      if (drawn) {
        const wStyle = LYRA_WEAPON_STYLES[lyraWeaponId] ?? LYRA_WEAPON_STYLES.iron_knuckle;
        if (auraOverdrive) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const chiGrad = ctx.createRadialGradient(180 + dx, 170 + bobY, 16, 180 + dx, 170 + bobY, 112);
          chiGrad.addColorStop(0, 'rgba(254, 240, 138, 0.32)');
          chiGrad.addColorStop(0.55, 'rgba(249, 115, 22, 0.24)');
          chiGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
          ctx.fillStyle = chiGrad;
          ctx.beginPath();
          ctx.arc(180 + dx, 170 + bobY, 112, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        if (lyraWeaponId !== 'iron_knuckle' || auraOverdrive) {
          const pts: Array<[number, number]> =
            poseKey === 'slash' || poseKey === 'special'
              ? [[286 + dx, 152 + bobY], [250 + dx, 198 + bobY]]
              : [[224 + dx, 148 + bobY], [142 + dx, 172 + bobY]];
          drawSheetSparkGlints(ctx, pts, wStyle.auraHex, '#FEF08A', auraOverdrive ? 0.85 : 0.65);
        }

        if (hurtFlash) applySoftHurtTint(ctx, 360, 300);
        spriteCache.set(key, canvas);
        return canvas;
      }
    } catch {
      // Fallback below
    }
  }

  preloadAllHeroSheetImages();
  const [fallbackCanvas, fallbackCtx] = makeOffscreen(360, 300);
  fillOval(fallbackCtx, 180, 186, 36, 74, '#272028');
  fillOval(fallbackCtx, 180, 112, 22, 22, '#F5DFD7');
  fillOval(fallbackCtx, 170, 96, 18, 12, '#6B422E');
  if (hurtFlash) applySoftHurtTint(fallbackCtx, 360, 300);
  return fallbackCanvas;
}

/**
 * Character 3: Seraphina (Celestial Witch) — Pixel-Art Red Hair, Star Witch Hat, Celestial Staff
 */
export function getWitchSprite(
  frame: VelveraAnimFrame,
  witchWeaponId: WitchWeaponId = 'raven_gnarled_staff',
  hurtFlash = false
): HTMLCanvasElement {
  const poseKey = getSheetPoseKey(frame);
  const key = `seraphina_sheet_v1:${poseKey}:${frame}:${witchWeaponId}:${hurtFlash ? '1' : '0'}`;
  const cached = spriteCache.get(key);
  if (cached) return cached;

  const poseImg = getLoadedSeraphinaPoseImage(poseKey);
  if (poseImg && poseImg.complete && poseImg.naturalWidth > 0 && poseImg.naturalHeight > 0) {
    try {
      const [canvas, ctx] = makeOffscreen(360, 300);
      const { dx, bobY } = computeSheetPoseMotion(frame);
      const drawn =
        poseKey === 'run' && frame.startsWith('run')
          ? drawArticulatedRunSheet(ctx, poseImg, frame, HERO_RUN_ANATOMY.witch)
          : safeDrawImage(ctx, poseImg, dx, bobY, 360, 300);

      if (drawn) {
        if (witchWeaponId !== 'raven_gnarled_staff') {
          const wStyle = WITCH_WEAPON_STYLES[witchWeaponId] ?? WITCH_WEAPON_STYLES.raven_gnarled_staff;
          const pts: Array<[number, number]> =
            poseKey === 'slash'
              ? [[300 + dx, 174 + bobY], [270 + dx, 134 + bobY]]
              : poseKey === 'special'
                ? [[296 + dx, 184 + bobY], [94 + dx, 134 + bobY]]
                : poseKey === 'jump'
                  ? [[106 + dx, 58 + bobY], [250 + dx, 198 + bobY]]
                  : [[96 + dx, 76 + bobY], [268 + dx, 118 + bobY]];
          drawSheetSparkGlints(ctx, pts, wStyle.lanternGlow, '#F5D0FE', 0.72);
        }

        if (hurtFlash) applySoftHurtTint(ctx, 360, 300);
        spriteCache.set(key, canvas);
        return canvas;
      }
    } catch {
      // Fallback below
    }
  }

  preloadAllHeroSheetImages();
  const [fallbackCanvas, fallbackCtx] = makeOffscreen(360, 300);
  fillOval(fallbackCtx, 180, 190, 40, 72, '#1E1632');
  fillOval(fallbackCtx, 180, 114, 22, 22, '#F5DFD7');
  fillOval(fallbackCtx, 180, 88, 40, 14, '#3B1E66');
  if (hurtFlash) applySoftHurtTint(fallbackCtx, 360, 300);
  return fallbackCanvas;
}

/**
 * Character 4: Lyria — Silver-Blue Hair, Dark Gold-Patterned Dress, Turquoise-Gem Spell Book
 */
export function getLyriaSprite(
  frame: VelveraAnimFrame,
  lyriaWeaponId: LyriaWeaponId = 'abyssal_codex',
  hurtFlash = false
): HTMLCanvasElement {
  const poseKey = getSheetPoseKey(frame);
  const key = `lyria_sheet_v1:${poseKey}:${frame}:${lyriaWeaponId}:${hurtFlash ? '1' : '0'}`;
  const cached = spriteCache.get(key);
  if (cached) return cached;

  const poseImg = getLoadedLyriaPoseImage(poseKey);
  if (poseImg && poseImg.complete && poseImg.naturalWidth > 0 && poseImg.naturalHeight > 0) {
    try {
      const [canvas, ctx] = makeOffscreen(360, 300);
      const { dx, bobY } = computeSheetPoseMotion(frame);
      const drawn =
        poseKey === 'run' && frame.startsWith('run')
          ? drawArticulatedRunSheet(ctx, poseImg, frame, HERO_RUN_ANATOMY.lyria)
          : safeDrawImage(ctx, poseImg, dx, bobY, 360, 300);

      if (drawn) {
        if (lyriaWeaponId !== 'abyssal_codex') {
          const wStyle = LYRIA_WEAPON_STYLES[lyriaWeaponId] ?? LYRIA_WEAPON_STYLES.abyssal_codex;
          const pts: Array<[number, number]> =
            poseKey === 'slash' || poseKey === 'special'
              ? [[286 + dx, 142 + bobY], [254 + dx, 182 + bobY]]
              : [[262 + dx, 152 + bobY], [140 + dx, 198 + bobY]];
          drawSheetSparkGlints(ctx, pts, wStyle.tomeGlow, wStyle.trimGold, 0.72);
        }

        if (hurtFlash) applySoftHurtTint(ctx, 360, 300);
        spriteCache.set(key, canvas);
        return canvas;
      }
    } catch {
      // Fallback below
    }
  }

  preloadAllHeroSheetImages();
  const [fallbackCanvas, fallbackCtx] = makeOffscreen(360, 300);
  fillOval(fallbackCtx, 180, 188, 38, 72, '#141B2D');
  fillOval(fallbackCtx, 180, 112, 22, 22, '#F5DFD7');
  fillOval(fallbackCtx, 180, 96, 26, 14, '#CBD5E1');
  if (hurtFlash) applySoftHurtTint(fallbackCtx, 360, 300);
  return fallbackCanvas;
}

function applyRenSkinPaletteToCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  skin: RenSkinId,
  preserveHeadAndHair = true
): void {
  if (skin === 'default') return;
  try {
    const imgData = ctx.getImageData(0, 0, w, h);
    const d = imgData.data;

    let minX = w;
    let maxX = -1;
    let minY = h;
    let maxY = -1;
    for (let y = 0; y < h; y++) {
      const rowOff = y * w;
      for (let x = 0; x < w; x++) {
        if (d[(rowOff + x) * 4 + 3] > 24) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    if (maxX < minX || maxY < minY) return;

    const bboxW = Math.max(1, maxX - minX + 1);
    const bboxH = Math.max(1, maxY - minY + 1);
    const centerX = (minX + maxX) * 0.5;
    const headBandY = minY + Math.round(bboxH * 0.27);
    const waistMinY = minY + Math.round(bboxH * 0.45);
    const waistMaxY = minY + Math.round(bboxH * 0.59);
    const legPantsY = minY + Math.round(bboxH * 0.68);

    for (let y = minY; y <= maxY; y++) {
      const relY = (y - minY) / bboxH;
      const rowOff = y * w;
      for (let x = minX; x <= maxX; x++) {
        const p = (rowOff + x) * 4;
        const a = d[p + 3];
        if (a === 0) continue;

        const r = d[p];
        const g = d[p + 1];
        const b = d[p + 2];
        const maxC = r > g ? (r > b ? r : b) : g > b ? g : b;
        const minC = r < g ? (r < b ? r : b) : g < b ? g : b;
        const sat = maxC - minC;
        const lum = (r * 3 + g * 4 + b) >> 3;
        const dxCenter = Math.abs(x - centerX);

        // Preserve dark line-art outlines strictly across all skins
        if (lum <= 24 && sat <= 16) continue;

        if (preserveHeadAndHair && y <= headBandY) {
          // Preserve warm peach skin tones & orange-gold hair fire sparks (restricted near head/hair)
          const isSkin = r >= 140 && g >= 95 && b >= 75 && r - b >= 18 && r - g >= 12 && g - b <= 48;
          const isHairFire =
            relY < 0.28 && dxCenter <= bboxW * 0.26 && r >= 145 && r - b >= 32 && g >= 62;
          // Preserve Ren's messy black hair around upper head silhouette
          const isHair = relY < 0.24 && dxCenter <= bboxW * 0.26 && lum <= 96 && sat <= 20;
          if (isSkin || isHairFire || isHair) continue;
        }

        // Preserve exposed hand/wrist skin tones below head
        const isHandSkin =
          r >= 150 && g >= 102 && b >= 82 && r - b >= 22 && r - g >= 14 && g - b <= 44;
        if (isHandSkin) continue;

        const isWarmGoldOrEmber = r >= 118 && r - b >= 28 && b <= r * 0.72;
        const isNeutralGarment = sat <= 24;
        const isLowerInnerTrouser = y >= legPantsY && dxCenter <= bboxW * 0.17 && lum >= 36 && lum <= 116;

        if (skin === 'crimson_ronin') {
          if (isWarmGoldOrEmber) {
            if (r > g * 1.38 || lum < 175) {
              // Red trim, obi tassel, shoulder border, crimson sword edge
              d[p] = Math.min(255, Math.round(r * 1.12 + 28));
              d[p + 1] = Math.max(22, Math.round(g * 0.34));
              d[p + 2] = Math.max(24, Math.round(b * 0.42 + 10));
            } else {
              // White-hot amber highlights in slashes
              d[p] = 255;
              d[p + 1] = Math.min(210, Math.round(g * 0.72 + 24));
              d[p + 2] = Math.min(165, Math.round(b * 0.45 + 22));
            }
          } else if (isNeutralGarment && !isLowerInnerTrouser) {
            if (y >= waistMinY && y <= waistMaxY && dxCenter <= bboxW * 0.22 && lum >= 30) {
              // Bright crimson obi waist sash
              d[p] = Math.min(255, Math.round(lum * 1.65 + 48));
              d[p + 1] = Math.max(18, Math.round(lum * 0.28));
              d[p + 2] = Math.max(20, Math.round(lum * 0.32));
            } else if (lum >= 145) {
              // Katana steel highlight -> subtle crimson glint
              d[p] = Math.min(255, Math.round(r * 1.06 + 18));
              d[p + 1] = Math.max(85, Math.round(g * 0.62));
              d[p + 2] = Math.max(92, Math.round(b * 0.65));
            } else if (lum >= 26) {
              // Deep samurai crimson-burgundy haori & shoulder armor
              d[p] = Math.min(220, Math.round(lum * 1.44 + 26));
              d[p + 1] = Math.max(18, Math.round(lum * 0.42));
              d[p + 2] = Math.max(22, Math.round(lum * 0.48));
            }
          }
        } else if (skin === 'astral') {
          if (isWarmGoldOrEmber) {
            // Convert warm gold buttons/lapel/fire slash -> silver-blue & celestial cyan
            const boost = Math.min(1, lum / 220);
            d[p] = Math.min(255, Math.round(80 + boost * 155));
            d[p + 1] = Math.min(255, Math.round(165 + boost * 82));
            d[p + 2] = Math.min(255, Math.round(225 + boost * 30));
          } else if (isNeutralGarment && !isLowerInnerTrouser) {
            if (lum >= 138) {
              // Silver-blue ninjato blade & silver cuffs
              d[p] = Math.min(242, Math.round(r * 0.88 + 18));
              d[p + 1] = Math.min(248, Math.round(g * 0.96 + 24));
              d[p + 2] = 255;
            } else if (relY > 0.42 && dxCenter > bboxW * 0.16 && lum >= 68) {
              // Coat hem & lapel silver trim
              d[p] = Math.min(228, Math.round(lum * 1.35 + 30));
              d[p + 1] = Math.min(238, Math.round(lum * 1.48 + 38));
              d[p + 2] = Math.min(255, Math.round(lum * 1.7 + 48));
            } else if (lum >= 25) {
              // Midnight royal-blue trench coat
              d[p] = Math.max(14, Math.round(lum * 0.46 + 4));
              d[p + 1] = Math.max(24, Math.round(lum * 0.74 + 14));
              d[p + 2] = Math.min(210, Math.round(lum * 1.54 + 44));
            }
          }
        } else if (skin === 'wraith') {
          if (isWarmGoldOrEmber) {
            if (r > g * 1.58 && r > b + 36) {
              // Deep crimson ceremonial accents
              d[p] = Math.min(245, Math.round(r * 0.98 + 14));
              d[p + 1] = Math.max(24, Math.round(g * 0.42));
              d[p + 2] = Math.max(46, Math.round(b * 0.72 + 22));
            } else {
              // Rich ceremonial gold pauldrons/trim
              d[p] = Math.min(255, Math.round(r * 1.05 + 14));
              d[p + 1] = Math.min(245, Math.round(g * 1.06 + 10));
              d[p + 2] = Math.min(180, Math.round(b * 0.75 + 10));
            }
          } else if (isNeutralGarment && !isLowerInnerTrouser) {
            if (y >= waistMinY && y <= waistMaxY && dxCenter <= bboxW * 0.19 && lum <= 78) {
              // Dark sash belt for contrast on bone-white cloak
              d[p] = Math.max(28, Math.round(lum * 0.8));
              d[p + 1] = Math.max(26, Math.round(lum * 0.75));
              d[p + 2] = Math.max(30, Math.round(lum * 0.78));
            } else if (lum >= 145) {
              // Gleaming gilded ceremonial steel
              d[p] = Math.min(255, Math.round(r * 1.04 + 14));
              d[p + 1] = Math.min(250, Math.round(g * 1.02 + 10));
              d[p + 2] = Math.min(230, Math.round(b * 0.92));
            } else if (lum >= 26) {
              // Bone-white / warm ivory mantle & shoulder cape
              const t = Math.min(1, Math.max(0, (lum - 24) / 88));
              d[p] = Math.min(244, Math.round(122 + t * 116));
              d[p + 1] = Math.min(238, Math.round(115 + t * 112));
              d[p + 2] = Math.min(220, Math.round(100 + t * 104));
            }
          }
        }
      }
    }

    ctx.putImageData(imgData, 0, 0);
  } catch {
    // Ignore readback safety error
  }
}

/**
 * Character 5: Ren — Ember Katana Duelist (1/1 HP, Endless MP, Weakness Sight, Blink)
 */
export function getRenSprite(
  frame: VelveraAnimFrame,
  renWeaponId: RenWeaponId = 'ember_obsidian_katana',
  hurtFlash = false,
  renSkin: RenSkinId = 'default'
): HTMLCanvasElement {
  const poseKey = getSheetPoseKey(frame);
  const blink8Grid = getRenBlink8GridPos(frame);
  const atk8Grid = getRenBasicAtk8GridPos(frame);
  const blinkGrid = getRenBlink24GridPos(frame);
  const atkGrid = getRenBasicAtk24GridPos(frame);
  const runGrid = getRenRun24GridPos(frame);
  const key = `ren_sheet_v5:${renSkin}:${poseKey}:${frame}:${renWeaponId}:${hurtFlash ? '1' : '0'}`;
  const cached = spriteCache.get(key);
  if (cached) return cached;

  // Dedicated high-detail artist skin poses for Idle & Jump when skin is active
  if (
    renSkin !== 'default' &&
    (poseKey === 'idle' || poseKey === 'jump') &&
    !blink8Grid &&
    !atk8Grid &&
    !blinkGrid &&
    !atkGrid &&
    !runGrid
  ) {
    const skinPoseImg = getLoadedRenSkinPoseImage(renSkin, poseKey);
    if (skinPoseImg && skinPoseImg.complete && skinPoseImg.naturalWidth > 0 && skinPoseImg.naturalHeight > 0) {
      try {
        const [canvas, ctx] = makeOffscreen(360, 300);
        const { dx, bobY } = computeSheetPoseMotion(frame);
        if (safeDrawImage(ctx, skinPoseImg, dx, bobY, 360, 300)) {
          if (hurtFlash) applySoftHurtTint(ctx, 360, 300);
          spriteCache.set(key, canvas);
          return canvas;
        }
      } catch {
        // Fallback below
      }
    }
  }

  // Dedicated 8-frame Blink sheet (image_a2c3f53a.png)
  const blink8Cell = blink8Grid ? getLoadedRenBlink8Frame(blink8Grid.index) : null;
  if (blink8Grid && blink8Cell && blink8Cell.width > 0 && blink8Cell.height > 0) {
    try {
      const [canvas, ctx] = makeOffscreen(REN_SHEET8_CELL_W, REN_SHEET8_CELL_H);
      ctx.imageSmoothingEnabled = false;
      if (safeDrawImage(ctx, blink8Cell, 0, 0, REN_SHEET8_CELL_W, REN_SHEET8_CELL_H)) {
        const isCharFrame = blink8Grid.index !== 2 && blink8Grid.index !== 4;
        if (renSkin !== 'default') {
          applyRenSkinPaletteToCanvas(
            ctx,
            REN_SHEET8_CELL_W,
            REN_SHEET8_CELL_H,
            renSkin,
            isCharFrame
          );
        } else if (renWeaponId !== 'ember_obsidian_katana' && isCharFrame) {
          const wStyle = REN_WEAPON_STYLES[renWeaponId] ?? REN_WEAPON_STYLES.ember_obsidian_katana;
          drawSheetSparkGlints(
            ctx,
            blink8Grid.index >= 5 ? [[228, 250], [160, 212]] : [[238, 178], [168, 198]],
            wStyle.crimsonArc,
            wStyle.emberGold,
            0.66
          );
        }
        if (hurtFlash) applySoftHurtTint(ctx, REN_SHEET8_CELL_W, REN_SHEET8_CELL_H);
        spriteCache.set(key, canvas);
        return canvas;
      }
    } catch {
      // Fallback below
    }
  }

  // Dedicated 8-frame Basic Attack sheet (image_2b8b142c.png)
  const atk8Cell = atk8Grid ? getLoadedRenBasicAtk8Frame(atk8Grid.index) : null;
  if (atk8Grid && atk8Cell && atk8Cell.width > 0 && atk8Cell.height > 0) {
    try {
      const [canvas, ctx] = makeOffscreen(REN_SHEET8_CELL_W, REN_SHEET8_CELL_H);
      ctx.imageSmoothingEnabled = false;
      if (safeDrawImage(ctx, atk8Cell, 0, 0, REN_SHEET8_CELL_W, REN_SHEET8_CELL_H)) {
        if (renSkin !== 'default') {
          applyRenSkinPaletteToCanvas(
            ctx,
            REN_SHEET8_CELL_W,
            REN_SHEET8_CELL_H,
            renSkin,
            true
          );
        } else if (renWeaponId !== 'ember_obsidian_katana') {
          const wStyle = REN_WEAPON_STYLES[renWeaponId] ?? REN_WEAPON_STYLES.ember_obsidian_katana;
          drawSheetSparkGlints(
            ctx,
            atk8Grid.index >= 3 && atk8Grid.index <= 4
              ? [[286, 176], [244, 148]]
              : [[230, 184], [156, 206]],
            wStyle.crimsonArc,
            wStyle.emberGold,
            0.7
          );
        }
        if (hurtFlash) applySoftHurtTint(ctx, REN_SHEET8_CELL_W, REN_SHEET8_CELL_H);
        spriteCache.set(key, canvas);
        return canvas;
      }
    } catch {
      // Fallback below
    }
  }

  const blink24Cell = blinkGrid ? getLoadedRenBlink24Frame(blinkGrid.index) : null;
  if (blinkGrid && blink24Cell && blink24Cell.width > 0 && blink24Cell.height > 0) {
    try {
      const [canvas, ctx] = makeOffscreen(REN_SHEET24_CELL_W, REN_SHEET24_CELL_H);
      ctx.imageSmoothingEnabled = false;
      if (safeDrawImage(ctx, blink24Cell, 0, 0, REN_SHEET24_CELL_W, REN_SHEET24_CELL_H)) {
        if (renSkin !== 'default') {
          const isCharFrame = blinkGrid.index <= 7 || blinkGrid.index >= 18;
          applyRenSkinPaletteToCanvas(
            ctx,
            REN_SHEET24_CELL_W,
            REN_SHEET24_CELL_H,
            renSkin,
            isCharFrame
          );
        }
        // Keep vanish/silhouette frames (8..18) pure without adding extra glint dots
        if (
          renSkin === 'default' &&
          renWeaponId !== 'ember_obsidian_katana' &&
          (blinkGrid.index <= 6 || blinkGrid.index >= 18)
        ) {
          const wStyle = REN_WEAPON_STYLES[renWeaponId] ?? REN_WEAPON_STYLES.ember_obsidian_katana;
          drawSheetSparkGlints(
            ctx,
            blinkGrid.index >= 18 ? [[228, 250], [160, 212]] : [[238, 178], [168, 198]],
            wStyle.crimsonArc,
            wStyle.emberGold,
            0.66
          );
        }
        if (hurtFlash) applySoftHurtTint(ctx, REN_SHEET24_CELL_W, REN_SHEET24_CELL_H);
        spriteCache.set(key, canvas);
        return canvas;
      }
    } catch {
      // Fallback below
    }
  }

  const atk24Cell = atkGrid ? getLoadedRenBasicAtk24Frame(atkGrid.index) : null;
  if (atkGrid && atk24Cell && atk24Cell.width > 0 && atk24Cell.height > 0) {
    try {
      const [canvas, ctx] = makeOffscreen(REN_SHEET24_CELL_W, REN_SHEET24_CELL_H);
      ctx.imageSmoothingEnabled = false;
      if (safeDrawImage(ctx, atk24Cell, 0, 0, REN_SHEET24_CELL_W, REN_SHEET24_CELL_H)) {
        if (renSkin !== 'default') {
          const isCharFrame = atkGrid.index <= 8 || atkGrid.index >= 14;
          applyRenSkinPaletteToCanvas(
            ctx,
            REN_SHEET24_CELL_W,
            REN_SHEET24_CELL_H,
            renSkin,
            isCharFrame
          );
        }
        if (
          renSkin === 'default' &&
          renWeaponId !== 'ember_obsidian_katana' &&
          (atkGrid.index <= 8 || atkGrid.index >= 14)
        ) {
          const wStyle = REN_WEAPON_STYLES[renWeaponId] ?? REN_WEAPON_STYLES.ember_obsidian_katana;
          drawSheetSparkGlints(
            ctx,
            atkGrid.index >= 7 && atkGrid.index <= 8
              ? [[286, 176], [244, 148]]
              : [[230, 184], [156, 206]],
            wStyle.crimsonArc,
            wStyle.emberGold,
            0.7
          );
        }
        if (hurtFlash) applySoftHurtTint(ctx, REN_SHEET24_CELL_W, REN_SHEET24_CELL_H);
        spriteCache.set(key, canvas);
        return canvas;
      }
    } catch {
      // Fallback below
    }
  }

  const run24Cell = runGrid ? getLoadedRenRun24Frame(runGrid.index) : null;
  if (runGrid && run24Cell && run24Cell.width > 0 && run24Cell.height > 0) {
    try {
      const [canvas, ctx] = makeOffscreen(REN_RUN_CELL_W, REN_RUN_CELL_H);
      ctx.imageSmoothingEnabled = false;
      if (safeDrawImage(ctx, run24Cell, 0, 0, REN_RUN_CELL_W, REN_RUN_CELL_H)) {
        if (renSkin !== 'default') {
          applyRenSkinPaletteToCanvas(ctx, REN_RUN_CELL_W, REN_RUN_CELL_H, renSkin, true);
        } else if (renWeaponId !== 'ember_obsidian_katana') {
          const wStyle = REN_WEAPON_STYLES[renWeaponId] ?? REN_WEAPON_STYLES.ember_obsidian_katana;
          drawSheetSparkGlints(
            ctx,
            [[148, 178], [214, 152]],
            wStyle.crimsonArc,
            wStyle.emberGold,
            0.7
          );
        }
        if (hurtFlash) applySoftHurtTint(ctx, REN_RUN_CELL_W, REN_RUN_CELL_H);
        spriteCache.set(key, canvas);
        return canvas;
      }
    } catch {
      // Fallback below
    }
  }

  const poseImg = getLoadedRenPoseImage(poseKey);
  if (poseImg && poseImg.complete && poseImg.naturalWidth > 0 && poseImg.naturalHeight > 0) {
    try {
      const [canvas, ctx] = makeOffscreen(360, 300);
      const { dx, bobY } = computeSheetPoseMotion(frame);
      const drawn =
        poseKey === 'run' && frame.startsWith('run')
          ? drawArticulatedRunSheet(ctx, poseImg, frame, HERO_RUN_ANATOMY.ren)
          : safeDrawImage(ctx, poseImg, dx, bobY, 360, 300);

      if (drawn) {
        if (renSkin !== 'default') {
          applyRenSkinPaletteToCanvas(ctx, 360, 300, renSkin, true);
        } else if (renWeaponId !== 'ember_obsidian_katana') {
          const wStyle = REN_WEAPON_STYLES[renWeaponId] ?? REN_WEAPON_STYLES.ember_obsidian_katana;
          const pts: Array<[number, number]> =
            poseKey === 'slash' || poseKey === 'special'
              ? [[296 + dx, 186 + bobY], [268 + dx, 132 + bobY]]
              : [[246 + dx, 188 + bobY], [136 + dx, 174 + bobY]];
          drawSheetSparkGlints(ctx, pts, wStyle.crimsonArc, wStyle.emberGold, 0.74);
        }

        if (hurtFlash) applySoftHurtTint(ctx, 360, 300);
        spriteCache.set(key, canvas);
        return canvas;
      }
    } catch {
      // Fallback below
    }
  }

  preloadAllHeroSheetImages();
  const [fallbackCanvas, fallbackCtx] = makeOffscreen(360, 300);
  const wStyle = REN_WEAPON_STYLES[renWeaponId] ?? REN_WEAPON_STYLES.ember_obsidian_katana;
  const fallbackCoat =
    renSkin === 'crimson_ronin'
      ? '#7F1D1D'
      : renSkin === 'astral'
        ? '#1E3A8A'
        : renSkin === 'wraith'
          ? '#E7E5E4'
          : '#18181B';
  const fallbackTrim =
    renSkin === 'crimson_ronin'
      ? '#EF4444'
      : renSkin === 'astral'
        ? '#38BDF8'
        : renSkin === 'wraith'
          ? '#FACC15'
          : '#F59E0B';
  // Coat, legs & mantle
  fillOval(fallbackCtx, 180, 198, 40, 74, fallbackCoat);
  fillOval(fallbackCtx, 166, 258, 12, 26, '#27272A');
  fillOval(fallbackCtx, 196, 258, 12, 26, '#27272A');
  px(fallbackCtx, 150, 174, 60, 8, fallbackTrim);
  // Katana silhouette + blade sheen
  linePx(fallbackCtx, 146, 194, 248, 146, 5, '#09090B');
  linePx(fallbackCtx, 150, 192, 244, 148, 2, wStyle.crimsonArc);
  // Head, messy black hair & signature orange-gold hair spark (never Velvera horns!)
  fillOval(fallbackCtx, 180, 114, 21, 21, '#F5DFD7');
  fillOval(fallbackCtx, 180, 96, 25, 15, '#111827');
  fillOval(fallbackCtx, 162, 86, 6, 8, '#F97316');
  fillOval(fallbackCtx, 162, 84, 3, 5, '#FEF08A');
  if (hurtFlash) applySoftHurtTint(fallbackCtx, 360, 300);
  return fallbackCanvas;
}

interface SheetMonsterLayout {
  canvasW: number;
  canvasH: number;
  targetH: number;
  baseFootY: number;
  anchorXOffset?: number;
}

const SHEET_MONSTER_LAYOUTS: Record<MonsterType, SheetMonsterLayout> = {
  goblin: { canvasW: 112, canvasH: 92, targetH: 76, baseFootY: 89 },
  goblin_sapper: { canvasW: 108, canvasH: 92, targetH: 76, baseFootY: 89 },
  skeleton: { canvasW: 108, canvasH: 96, targetH: 80, baseFootY: 93 },
  crypt_stalker: { canvasW: 112, canvasH: 94, targetH: 78, baseFootY: 91 },
  spore_spitter: { canvasW: 108, canvasH: 94, targetH: 78, baseFootY: 91 },
  blight_grenadier: { canvasW: 116, canvasH: 98, targetH: 83, baseFootY: 95 },
  crimson_cultist: { canvasW: 112, canvasH: 100, targetH: 84, baseFootY: 97 },
  hex_weaver: { canvasW: 114, canvasH: 100, targetH: 84, baseFootY: 97 },
  pyre_channeler: { canvasW: 118, canvasH: 100, targetH: 84, baseFootY: 97 },
  abyssal_bomber: { canvasW: 128, canvasH: 100, targetH: 84, baseFootY: 97 },
  cinder_marksman: { canvasW: 126, canvasH: 98, targetH: 82, baseFootY: 95 },
  nightshade_archer: { canvasW: 122, canvasH: 98, targetH: 82, baseFootY: 95 },
  rift_hound: { canvasW: 124, canvasH: 86, targetH: 69, baseFootY: 83 },
  mana_leech: { canvasW: 128, canvasH: 80, targetH: 64, baseFootY: 74 },
  kelalawar: { canvasW: 164, canvasH: 74, targetH: 56, baseFootY: 66 },
  zombie_knight: { canvasW: 156, canvasH: 114, targetH: 96, baseFootY: 111 },
};

function drawSheetMonsterVfx(
  ctx: CanvasRenderingContext2D,
  type: MonsterType,
  cx: number,
  topY: number,
  drawW: number,
  drawH: number,
  safeFrame: MonsterAnimFrame,
  pose: EnemyAnimPose
): void {
  const pulse = safeFrame % 2 === 0;
  const rx = cx + drawW * 0.5;
  const midY = topY + drawH * 0.52;

  if (type === 'goblin_sapper') {
    const sx = Math.round(rx - drawW * 0.08);
    const sy = Math.round(topY + drawH * 0.44);
    px(ctx, sx + (pulse ? 1 : -1), sy - (safeFrame % 3), 3, 3, pulse ? '#FEF08A' : '#F97316');
    px(ctx, sx + 4, sy - 4 + (safeFrame % 2) * 2, 2, 2, '#EF4444');
    if (pose === 'windup') {
      fillOval(ctx, sx + 2, sy, 5, 5, 'rgba(251, 146, 60, 0.55)');
    } else if (pose === 'attack') {
      const fx = rx + 6 + safeFrame * 4;
      fillOval(ctx, fx, midY - 4, 6, 5, '#F97316');
      fillOval(ctx, fx + 2, midY - 4, 3, 3, '#FEF08A');
      px(ctx, fx - 5, midY - 10, 3, 3, '#EF4444');
      px(ctx, fx + 5, midY + 2, 3, 3, '#FDE047');
    }
  } else if (type === 'blight_grenadier') {
    const gx = Math.round(rx - drawW * 0.06);
    const gy = Math.round(topY + drawH * 0.24 - (safeFrame % 3) * 2);
    fillOval(ctx, gx, gy, 4, 3, 'rgba(74, 222, 128, 0.55)');
    px(ctx, gx + (pulse ? 3 : -2), gy - 4, 3, 2, '#BBF7D0');
    if (pose === 'attack') {
      const tx = rx + 4 + safeFrame * 4;
      fillOval(ctx, tx, midY - 2, 8, 6, 'rgba(34, 197, 94, 0.7)');
      fillOval(ctx, tx + 4, midY - 6, 5, 4, '#86EFAC');
      px(ctx, tx - 3, midY + 5, 3, 3, '#4ADE80');
    }
  } else if (type === 'crimson_cultist') {
    const sx = Math.round(rx - drawW * 0.14);
    const sy = Math.round(topY + drawH * 0.16);
    px(ctx, sx - 1, sy - (safeFrame % 2) * 2, 3, 4, pulse ? '#FEF08A' : '#F97316');
    if (pose === 'windup') {
      fillOval(ctx, sx, sy + 2, 6, 6, 'rgba(244, 63, 94, 0.45)');
    } else if (pose === 'attack') {
      linePx(ctx, sx + 4, sy + 8, rx + 18, midY, 3, '#DC2626');
      linePx(ctx, sx + 6, sy + 8, rx + 16, midY, 1, '#FDA4AF');
      fillOval(ctx, rx + 12 + safeFrame * 2, midY, 5, 4, '#F43F5E');
    }
  } else if (type === 'mana_leech') {
    const ey = Math.round(topY + drawH * 0.42);
    const ex = Math.round(cx - drawW * 0.04);
    fillOval(ctx, ex, ey, pulse ? 4 : 3, pulse ? 4 : 3, 'rgba(56, 189, 248, 0.55)');
    px(ctx, Math.round(rx - 2), Math.round(topY + drawH * 0.56 + (pulse ? 0 : 2)), 3, 3, '#4ADE80');
    if (pose === 'windup') {
      fillOval(ctx, rx + 2, ey + 2, 4, 4, '#7DD3FC');
    } else if (pose === 'attack') {
      linePx(ctx, rx - 4, ey + 2, rx + 20, ey + 2, 3, '#38BDF8');
      linePx(ctx, rx - 2, ey + 2, rx + 18, ey + 2, 1, '#E0F2FE');
      fillOval(ctx, rx + 14 + safeFrame * 2, ey + 2, 4, 4, '#7DD3FC');
    }
  } else if (type === 'spore_spitter') {
    const sx = Math.round(rx - 2 + (safeFrame % 2) * 3);
    const sy = Math.round(midY + (safeFrame % 3) - 2);
    px(ctx, sx, sy - 6, 3, 3, '#A3E635');
    px(ctx, sx + 5, sy + 3, 2, 2, '#4ADE80');
    if (pose === 'attack') {
      const off = safeFrame * 4;
      fillOval(ctx, rx + 4 + off, midY - 3, 4, 4, '#84CC16');
      fillOval(ctx, rx + 11 + off, midY + 4, 3, 3, '#A855F7');
      px(ctx, rx + 8 + off, midY - 8, 3, 3, '#ECFCCB');
    }
  } else if (type === 'hex_weaver') {
    const ox = Math.round(rx - drawW * 0.14);
    const oy = Math.round(topY + drawH * 0.18);
    fillOval(ctx, ox, oy, pulse ? 5 : 4, pulse ? 5 : 4, 'rgba(168, 85, 247, 0.45)');
    px(ctx, ox + (pulse ? 3 : -3), oy - 3, 2, 2, '#F5D0FE');
    if (pose === 'attack') {
      fillTaperedCurve(ctx, ox + 2, oy + 6, rx + 10, midY - 12 + safeFrame * 2, rx + 18, midY + 4, 3, 1, '#A855F7');
      fillOval(ctx, rx + 10 + safeFrame * 3, midY - 2, 4, 4, '#F5D0FE');
    }
  } else if (type === 'pyre_channeler') {
    const fx = Math.round(rx - drawW * 0.12);
    const fy = Math.round(topY + drawH * 0.16);
    px(ctx, fx + (pulse ? 1 : -1), fy - 3 - (safeFrame % 2), 3, 3, '#FEF08A');
    px(ctx, Math.round(cx), Math.round(topY + 2 - (safeFrame % 2)), 3, 3, '#F97316');
    if (pose === 'attack') {
      const bx = rx + 6 + safeFrame * 4;
      fillOval(ctx, bx, midY - 8, 8, 6, '#EA580C');
      fillOval(ctx, bx + 2, midY - 8, 4, 4, '#FEF08A');
    }
  } else if (type === 'abyssal_bomber') {
    const bx = Math.round(rx - drawW * 0.12);
    const by = Math.round(topY + drawH * 0.44);
    px(ctx, bx, by - 4 - (safeFrame % 3), 3, 4, pulse ? '#FEF08A' : '#F97316');
    if (pose === 'windup') {
      fillOval(ctx, bx, by, 6, 6, 'rgba(249, 115, 22, 0.45)');
    } else if (pose === 'attack') {
      fillTaperedCurve(ctx, rx - 4, topY + 22, rx + 16, midY, rx + 4, topY + drawH - 12, 4, 1, '#F97316');
      fillOval(ctx, rx + 8, midY, 5, 5, '#FEF08A');
    }
  } else if (type === 'crypt_stalker') {
    const dx = Math.round(rx - drawW * 0.12);
    const dy = Math.round(topY + drawH * 0.48);
    px(ctx, dx + (pulse ? 0 : 2), dy - (safeFrame % 2) * 3, 3, 3, '#7DD3FC');
    if (pose === 'windup') {
      fillOval(ctx, dx, dy, 5, 5, 'rgba(56, 189, 248, 0.45)');
    } else if (pose === 'attack') {
      fillTaperedCurve(ctx, rx - 8, topY + 14, rx + 18, midY - 2 + safeFrame * 2, rx - 2, topY + drawH - 10, 3.5, 1, '#38BDF8');
      fillTaperedCurve(ctx, rx - 4, topY + 18, rx + 20, midY + safeFrame * 2, rx + 2, topY + drawH - 14, 2, 1, '#E0F2FE');
    }
  } else if (type === 'rift_hound') {
    const sx = Math.round(cx - drawW * 0.04);
    const sy = Math.round(topY + drawH * 0.22);
    px(ctx, sx + (safeFrame % 3) * 3, sy - (pulse ? 2 : 0), 3, 3, '#7DD3FC');
    if (pose === 'attack') {
      fillTaperedCurve(ctx, rx - 14, topY + 16, rx + 16, midY - 2, rx + 2, topY + drawH - 10, 3, 1, '#38BDF8');
      fillTaperedCurve(ctx, rx - 10, topY + 22, rx + 18, midY + 4, rx + 4, topY + drawH - 14, 2, 1, '#E0F2FE');
    }
  } else if (type === 'cinder_marksman') {
    const ax = Math.round(rx - drawW * 0.08);
    const ay = Math.round(topY + drawH * 0.45);
    px(ctx, ax + (pulse ? 1 : -1), ay - (safeFrame % 2) * 2, 3, 3, pulse ? '#FEF08A' : '#F97316');
    if (pose === 'attack') {
      const fx = rx + 2 + safeFrame * 4;
      linePx(ctx, rx - 6, ay, fx + 12, ay, 3, '#F97316');
      fillPoly(ctx, [[fx + 8, ay - 4], [fx + 16, ay], [fx + 8, ay + 4]], '#FEF08A');
    }
  } else if (type === 'nightshade_archer') {
    const ax = Math.round(rx - drawW * 0.06);
    const ay = Math.round(topY + drawH * 0.45);
    px(ctx, ax, ay - (safeFrame % 2) * 2, 3, 3, '#4ADE80');
    if (pose === 'attack') {
      const fx = rx + 2 + safeFrame * 4;
      linePx(ctx, rx - 6, ay, fx + 12, ay, 2, '#A855F7');
      fillPoly(ctx, [[fx + 8, ay - 4], [fx + 16, ay], [fx + 8, ay + 4]], '#4ADE80');
    }
  } else if (type === 'goblin') {
    if (pose === 'windup') {
      px(ctx, Math.round(rx - 8), Math.round(topY + drawH * 0.34), 4, 4, '#F8FAFC');
    } else if (pose === 'attack') {
      fillTaperedCurve(ctx, rx - 6, topY + 14, rx + 18, midY + safeFrame * 2, rx - 2, topY + drawH - 12, 3.5, 1, '#F43F5E');
      fillTaperedCurve(ctx, rx - 2, topY + 18, rx + 20, midY + safeFrame * 2, rx + 2, topY + drawH - 16, 2, 1, '#F8FAFC');
    }
  } else if (type === 'skeleton') {
    if (pose === 'windup') {
      px(ctx, Math.round(rx - 6), Math.round(topY + drawH * 0.46), 4, 4, '#F8FAFC');
    } else if (pose === 'attack') {
      const fx = rx + 2 + safeFrame * 4;
      linePx(ctx, rx - 8, midY - 2, fx + 12, midY - 2, 2, '#E2E8F0');
      fillPoly(ctx, [[fx + 8, midY - 6], [fx + 16, midY - 2], [fx + 8, midY + 2]], '#F8FAFC');
    }
  } else if (type === 'kelalawar') {
    if (pose === 'windup') {
      fillOval(ctx, cx + 6, topY + drawH * 0.44, 4, 4, 'rgba(244, 63, 94, 0.5)');
    } else if (pose === 'attack') {
      const sy = Math.round(topY + drawH * 0.5);
      linePx(ctx, cx + 10, sy, rx + 12, sy + 2, 3, '#F43F5E');
      linePx(ctx, cx + 12, sy, rx + 10, sy + 2, 1, '#FFE4E6');
      fillOval(ctx, cx + 24 + safeFrame * 5, sy + 1, 4, 5, '#FDA4AF');
    }
  } else if (type === 'zombie_knight') {
    const sx = Math.round(rx - drawW * 0.14);
    const sy = Math.round(topY + drawH * 0.36);
    px(ctx, sx + (pulse ? 2 : -2), sy - (safeFrame % 3) * 3, 3, 4, pulse ? '#E879F9' : '#A855F7');
    px(ctx, sx + 6, sy - 6 - (safeFrame % 2) * 2, 2, 3, '#F5D0FE');
    if (pose === 'windup') {
      fillOval(ctx, sx, sy + 6, 7, 7, 'rgba(192, 132, 252, 0.42)');
    } else if (pose === 'attack') {
      fillTaperedCurve(ctx, rx - 14, topY + 14, rx + 22, midY + safeFrame * 2, rx - 4, topY + drawH - 8, 5, 2, '#9333EA');
      fillTaperedCurve(ctx, rx - 8, topY + 20, rx + 24, midY + safeFrame * 2, rx, topY + drawH - 12, 2.5, 1, '#F5D0FE');
    }
  }
}

function renderSheetMonsterSprite(
  type: MonsterType,
  cell: HTMLCanvasElement,
  safeFrame: MonsterAnimFrame,
  pose: EnemyAnimPose,
  hurtFlash: boolean
): HTMLCanvasElement {
  const layout = SHEET_MONSTER_LAYOUTS[type];
  const [canvas, ctx] = makeOffscreen(layout.canvasW, layout.canvasH);
  const drawH = layout.targetH;
  const drawW = Math.max(16, Math.round(drawH * (cell.width / Math.max(1, cell.height))));

  const breathScaleY = [1, 1.022, 1.038, 1.016][safeFrame];
  const breathScaleX = [1, 0.99, 0.982, 0.992][safeFrame];
  const walkBob = [0, -3, 0, -2][safeFrame];
  const walkTilt = [-0.015, 0.025, 0.01, -0.02][safeFrame];
  const windupPct = 0.4 + safeFrame * 0.2;
  const atkPct = safeFrame / 3;
  const recPct = (3 - safeFrame) * 0.25;

  let sx = 1;
  let sy = 1;
  let dx = 0;
  let dy = 0;
  let tilt = 0;

  if (type === 'kelalawar') {
    const flapScaleY = [1.0, 0.9, 1.1, 0.95][safeFrame];
    const flapScaleX = [1.0, 1.03, 0.94, 1.01][safeFrame];
    sx = flapScaleX;
    sy = flapScaleY;
    dy = [0, -3, -5, -2][safeFrame];
    if (pose === 'windup') {
      dx = -Math.round(3 + windupPct * 3);
      sx = 0.94;
      sy = 1.08;
    } else if (pose === 'attack') {
      dx = Math.round(5 + atkPct * 4);
      sx = 1.04;
      sy = 0.94;
    }
  } else if (type === 'mana_leech') {
    dy = [0, -2, -4, -2][safeFrame];
    if (pose === 'windup') {
      dx = -Math.round(2 + windupPct * 3);
      dy -= 2;
      sx = 0.96;
      sy = 1.04;
    } else if (pose === 'attack') {
      dx = Math.round(4 + atkPct * 3);
      sx = 1.04;
      sy = 0.96;
    }
  } else if (pose === 'idle') {
    sx = breathScaleX;
    sy = breathScaleY;
  } else if (pose === 'walk') {
    dy = walkBob;
    tilt = walkTilt;
    sx = safeFrame % 2 === 1 ? 1.02 : 0.99;
    sy = safeFrame % 2 === 1 ? 0.985 : 1.015;
  } else if (pose === 'windup') {
    dx = -Math.round(3 + windupPct * 3);
    sx = 0.95;
    sy = 1.04;
    tilt = -0.045;
  } else if (pose === 'attack') {
    dx = Math.round(5 + atkPct * 5);
    sx = 1.05;
    sy = 0.96;
    tilt = 0.045;
  } else {
    dx = Math.round(3 * recPct);
    tilt = 0.015 * recPct;
  }

  // Bias character slightly left inside wider canvas so right side holds forward lunge & attack VFX cleanly
  const cx = Math.round(layout.canvasW * 0.45) + dx;
  const footY = layout.baseFootY + dy;

  ctx.save();
  ctx.translate(cx, footY);
  if (Math.abs(tilt) > 0.002) {
    ctx.rotate(tilt);
  }
  ctx.scale(sx, sy);
  ctx.imageSmoothingEnabled = false;
  safeDrawImage(ctx, cell, Math.round(-drawW * 0.5), -drawH, drawW, drawH);
  ctx.restore();

  drawSheetMonsterVfx(
    ctx,
    type,
    cx,
    footY - Math.round(drawH * sy),
    Math.round(drawW * sx),
    Math.round(drawH * sy),
    safeFrame,
    pose
  );

  if (hurtFlash) {
    applySoftHurtTint(ctx, layout.canvasW, layout.canvasH);
  }
  return canvas;
}

/**
 * High-Detail 16-Bit Dark-Fantasy Monster & 2x Boss Sprites.
 * Uses extracted 16-bit dark fantasy sprite sheet (image_88fb6407.png) for all 16 monster types,
 * with synchronized multi-frame poses and integrated pixel VFX, plus procedural fallback.
 */
export function getMonsterSprite(
  type: MonsterType | 'boss',
  frame: number = 0,
  stage = 1,
  hurtFlash = false,
  pose: EnemyAnimPose = 'idle'
): HTMLCanvasElement {
  const safeFrame = (Math.max(0, Math.min(3, Math.floor(frame || 0))) as MonsterAnimFrame);
  const rawCell = type === 'boss' ? null : getLoadedMonsterCellCanvas(type);
  const sheetCell = rawCell && rawCell.width > 0 && rawCell.height > 0 ? rawCell : null;
  const sheetFlag = sheetCell ? 's1' : 's0';
  const key = `monster_ds_v6:${type}:${sheetFlag}:${safeFrame}:${pose}:${type === 'boss' ? stage : 0}:${hurtFlash ? '1' : '0'}`;
  const cached = spriteCache.get(key);
  if (cached) return cached;

  if (type !== 'boss') {
    preloadMonsterSheet();
    if (sheetCell) {
      try {
        const rendered = renderSheetMonsterSprite(type, sheetCell, safeFrame, pose, hurtFlash);
        if (rendered.width > 0 && rendered.height > 0) {
          spriteCache.set(key, rendered);
          return rendered;
        }
      } catch {
        // Fall through to procedural monster sprite below
      }
    }
  }

  let w = 80;
  let h = 82;
  if (type === 'skeleton') {
    w = 78;
    h = 86;
  } else if (type === 'kelalawar' || type === 'mana_leech') {
    w = 94;
    h = 68;
  } else if (type === 'rift_hound') {
    w = 96;
    h = 70;
  } else if (type === 'zombie_knight') {
    w = 108;
    h = 106;
  } else if (
    type === 'abyssal_bomber' ||
    type === 'blight_grenadier' ||
    type === 'crimson_cultist'
  ) {
    w = 92;
    h = 88;
  } else if (
    type === 'hex_weaver' ||
    type === 'pyre_channeler' ||
    type === 'nightshade_archer' ||
    type === 'cinder_marksman' ||
    type === 'spore_spitter' ||
    type === 'crypt_stalker' ||
    type === 'goblin_sapper'
  ) {
    w = 88;
    h = 84;
  } else if (type === 'boss') {
    w = 156;
    h = 184;
  }

  const [canvas, ctx] = makeOffscreen(w, h);
  const breathCycle = [0, -1, -2, -1][safeFrame];
  const capeWave = [0, 1, 2, 1][safeFrame];
  const walkCycle = [0, 3, 0, -3][safeFrame];
  const walkBob = [0, -1, 0, -1][safeFrame];
  const windupPct = 0.4 + safeFrame * 0.2;
  const atkPct = safeFrame / 3;
  const recPct = (3 - safeFrame) * 0.25;

  const dy =
    pose === 'idle'
      ? breathCycle
      : pose === 'walk'
        ? walkBob
        : pose === 'windup'
          ? Math.round(-1 - windupPct * 2)
          : pose === 'attack'
            ? Math.round(2 - atkPct * 1.5)
            : Math.round(recPct * 1.5);
  const stride =
    pose === 'idle'
      ? 0
      : pose === 'walk'
        ? walkCycle
        : pose === 'windup'
          ? -Math.round(3 + windupPct * 3)
          : pose === 'attack'
            ? Math.round(6 - atkPct * 2)
            : Math.round(recPct * 2);
  const OUTLINE = '#0B0A12';
  const legacyFrame: 0 | 1 = safeFrame % 2 === 1 ? 1 : 0;

  if (type === 'goblin') {
    const cx = 36 + (pose === 'attack' ? 5 : pose === 'windup' ? -3 : 0);
    // Cloak/ragged pelt behind
    fillPoly(
      ctx,
      [
        [cx - 14, 43 + dy],
        [cx - 25 - capeWave - stride * 0.4, 58 + dy],
        [cx - 12, 60 + dy],
      ],
      '#3F2312'
    );
    // Pointed goblin ears with dark crease
    fillPoly(ctx, [[cx - 13, 27 + dy], [cx - 29, 19 + dy - capeWave * 0.3], [cx - 22, 30 + dy], [cx - 14, 31 + dy]], '#3F6212');
    fillPoly(ctx, [[cx + 13, 27 + dy], [cx + 29, 19 + dy - capeWave * 0.3], [cx + 22, 30 + dy], [cx + 14, 31 + dy]], '#4D7C0F');
    // Head + layered shading + scarred skullcap
    fillOval(ctx, cx, 30 + dy, 15, 11, '#65A30D');
    fillOval(ctx, cx - 1, 25 + dy, 12, 6, '#4D7C0F');
    fillPoly(ctx, [[cx - 13, 25 + dy], [cx, 14 + dy], [cx + 12, 24 + dy], [cx + 7, 26 + dy], [cx - 10, 26 + dy]], '#5C3A21');
    px(ctx, cx - 3, 17 + dy, 5, 3, '#A8A29E');
    fillOval(ctx, cx - 6, 29 + dy, 3.2, 3, '#FACC15');
    fillOval(ctx, cx + 8, 29 + dy, 3.2, 3, '#FACC15');
    px(ctx, cx - 6, 28 + dy, 2, 2, pose === 'windup' || pose === 'attack' ? '#FFFFFF' : '#DC2626');
    px(ctx, cx + 8, 28 + dy, 2, 2, pose === 'windup' || pose === 'attack' ? '#FFFFFF' : '#DC2626');
    fillOval(ctx, cx + 1, 37 + dy, 8, 2.5, '#1A2E05');
    px(ctx, cx - 5, 35 + dy, 3, 4, '#F8FAFC');
    px(ctx, cx + 4, 35 + dy, 3, 4, '#F8FAFC');
    // Tunic & fur mantle
    fillPoly(ctx, [[cx - 14, 40 + dy], [cx + 14, 40 + dy], [cx + 16, 61 + dy], [cx - 14, 61 + dy]], '#5C2B13');
    fillOval(ctx, cx, 41 + dy, 14, 4, '#78716C');
    fillOval(ctx, cx + 1, 49 + dy, 11, 7, '#9A3412');
    fillTaperedCurve(ctx, cx - 13, 53 + dy, cx + 1, 56 + dy, cx + 15, 53 + dy, 2, 2, '#D6B67E');
    fillOval(ctx, cx + 1, 54 + dy, 3, 3, '#FACC15');
    // Grounded boots/legs
    fillTaperedCurve(ctx, cx - 8, 59, cx - 11 - stride, 68, cx - 12 - stride, 77, 4.5, 3, '#3F6212');
    fillTaperedCurve(ctx, cx + 9, 59 - dy * 0.4, cx + 11 + stride, 68 - dy * 0.4, cx + 13 + stride, 77, 4.5, 3, '#4D7C0F');
    // Cleaver + integrated red/steel slash arc on attack
    const cleaverY =
      pose === 'windup'
        ? -Math.round(12 + windupPct * 6)
        : pose === 'attack'
          ? Math.round(6 + atkPct * 4)
          : pose === 'recover'
            ? Math.round(4 * recPct)
            : Math.round(-capeWave * 0.5);
    const cleaverX = pose === 'attack' ? Math.round(6 + atkPct * 4) : pose === 'windup' ? -5 : 0;
    fillPoly(
      ctx,
      [
        [cx + 13 + cleaverX, 43 + dy + cleaverY],
        [cx + 33 + cleaverX, 36 + dy + cleaverY],
        [cx + 30 + cleaverX, 45 + dy + cleaverY],
        [cx + 24 + cleaverX, 44 + dy + cleaverY],
        [cx + 21 + cleaverX, 48 + dy + cleaverY],
        [cx + 13 + cleaverX, 49 + dy + cleaverY],
      ],
      '#94A3B8'
    );
    linePx(ctx, cx + 15 + cleaverX, 44 + dy + cleaverY, cx + 31 + cleaverX, 38 + dy + cleaverY, 1, '#F8FAFC');
    px(ctx, cx + 11 + cleaverX, 41 + dy + cleaverY, 4, 10, '#451A03');
    if (pose === 'attack') {
      fillTaperedCurve(ctx, cx + 22, 22, cx + 41, 38 + safeFrame * 2, cx + 26, 58, 3.5, 1, '#F43F5E');
      fillTaperedCurve(ctx, cx + 26, 26, cx + 43, 40 + safeFrame * 2, cx + 30, 54, 2, 1, '#FFE4E6');
    }
  } else if (type === 'skeleton') {
    const cx = 36;
    fillPoly(
      ctx,
      [
        [cx - 12, 32 + dy],
        [cx - 26 - capeWave - stride * 0.4, 65 + dy],
        [cx - 14, 62 + dy],
        [cx - 4, 66 + dy],
      ],
      '#2E1065'
    );
    fillOval(ctx, cx, 20 + dy, 13, 11, '#E2E8F0');
    fillOval(ctx, cx - 1, 15 + dy, 9, 5, '#F8FAFC');
    fillTaperedCurve(ctx, cx - 12, 17 + dy, cx, 13 + dy, cx + 12, 17 + dy, 2, 2, '#475569');
    fillOval(ctx, cx - 6, 20 + dy, 3.2, 3.2, '#0F172A');
    fillOval(ctx, cx + 6, 20 + dy, 3.2, 3.2, '#0F172A');
    px(ctx, cx - 7, 19 + dy, 2, 2, pose === 'windup' ? '#FEF08A' : '#F43F5E');
    px(ctx, cx + 5, 19 + dy, 2, 2, pose === 'windup' ? '#FEF08A' : '#F43F5E');
    fillPoly(ctx, [[cx - 8, 27 + dy], [cx + 8, 27 + dy], [cx + 5, 32 + dy], [cx - 5, 32 + dy]], '#94A3B8');
    fillPoly(ctx, [[cx - 13, 33 + dy], [cx + 13, 33 + dy], [cx + 16, 60 + dy], [cx - 16, 60 + dy]], '#4C1D95');
    fillOval(ctx, cx - 12, 35 + dy, 6, 4, '#475569');
    fillOval(ctx, cx + 12, 35 + dy, 6, 4, '#475569');
    fillTaperedCurve(ctx, cx, 34 + dy, cx, 46 + dy, cx, 57 + dy, 3, 2, '#CBD5E1');
    fillTaperedCurve(ctx, cx - 9, 38 + dy, cx, 40 + dy, cx + 9, 38 + dy, 2, 2, '#F8FAFC');
    fillTaperedCurve(ctx, cx - 9, 44 + dy, cx, 46 + dy, cx + 9, 44 + dy, 2, 2, '#E2E8F0');
    fillTaperedCurve(ctx, cx - 7, 50 + dy, cx, 52 + dy, cx + 7, 50 + dy, 2, 2, '#CBD5E1');
    fillOval(ctx, cx, 44 + dy, 3, 4, '#F43F5E');
    fillTaperedCurve(ctx, cx - 7, 60, cx - 9 - stride * 0.7, 72, cx - 10 - stride * 0.8, 83, 3, 3, '#CBD5E1');
    fillTaperedCurve(ctx, cx + 7, 60 - dy * 0.4, cx + 8 + stride * 0.7, 72 - dy * 0.4, cx + 9 + stride * 0.8, 83, 3, 3, '#CBD5E1');
    const bowBend = pose === 'windup' ? Math.round(3 + windupPct * 4) : 0;
    const pull = pose === 'windup' ? Math.round(3 + windupPct * 5) : 0;
    fillTaperedCurve(ctx, cx + 15, 24 + dy, cx + 26 + bowBend, 44 + dy, cx + 15, 64 + dy, 3.5, 3.5, '#C4A472');
    linePx(ctx, cx + 14 - pull, 44 + dy, cx + 14, 27 + dy, 1, '#94A3B8');
    linePx(ctx, cx + 14 - pull, 44 + dy, cx + 14, 61 + dy, 1, '#94A3B8');
    if (pose !== 'attack') {
      linePx(ctx, cx + 9 - pull, 44 + dy, cx + 28, 44 + dy, 2, '#F8FAFC');
      fillPoly(ctx, [[cx + 24, 40 + dy], [cx + 33, 44 + dy], [cx + 24, 48 + dy]], pose === 'windup' ? '#FDA4AF' : '#F43F5E');
    } else {
      const boltX = cx + 22 + safeFrame * 5;
      linePx(ctx, cx + 18, 44 + dy, boltX + 14, 44 + dy, 2, '#FFE4E6');
      fillPoly(ctx, [[boltX + 11, 39 + dy], [boltX + 20, 44 + dy], [boltX + 11, 49 + dy]], '#F43F5E');
      px(ctx, cx + 21, 41 + dy, 3, 6, '#FDA4AF');
    }
  } else if (type === 'kelalawar') {
    const cx = 47;
    const hover = pose === 'idle' ? [0, -2, -3, -1][safeFrame] : walkBob;
    const wingBeat = [4, 14, 28, 16][safeFrame];
    const wingY =
      pose === 'windup'
        ? Math.round(8 - windupPct * 6)
        : pose === 'attack'
          ? Math.round(28 + atkPct * 6)
          : wingBeat;
    const wingTipY = wingY + 13;
    fillPoly(
      ctx,
      [
        [cx - 10, 29 + hover],
        [cx - 42, wingY],
        [cx - 36, wingTipY],
        [cx - 26, wingTipY - 4],
        [cx - 20, wingTipY + 4],
        [cx - 11, 39 + hover],
      ],
      '#1F1633'
    );
    fillPoly(
      ctx,
      [
        [cx + 10, 29 + hover],
        [cx + 42, wingY],
        [cx + 36, wingTipY],
        [cx + 26, wingTipY - 4],
        [cx + 20, wingTipY + 4],
        [cx + 11, 39 + hover],
      ],
      '#1F1633'
    );
    fillTaperedCurve(ctx, cx - 11, 29 + hover, cx - 26, wingY + 5, cx - 40, wingY + 2, 2.5, 1, pose === 'windup' ? '#F43F5E' : '#A855F7');
    fillTaperedCurve(ctx, cx + 11, 29 + hover, cx + 26, wingY + 5, cx + 40, wingY + 2, 2.5, 1, pose === 'windup' ? '#F43F5E' : '#A855F7');
    fillOval(ctx, cx, 35 + hover, 14, 15, '#2E2244');
    fillOval(ctx, cx, 30 + hover, 9, 6, '#581C87');
    fillTaperedCurve(ctx, cx - 10, 22 + hover, cx - 12, 14 + hover, cx - 14, 8 + hover, 3, 1, '#1E1B2E');
    fillTaperedCurve(ctx, cx + 10, 22 + hover, cx + 12, 14 + hover, cx + 14, 8 + hover, 3, 1, '#1E1B2E');
    fillOval(ctx, cx - 6, 31 + hover, pose === 'windup' ? 4.5 : 3.5, 3.2, '#F43F5E');
    px(ctx, cx - 6, 30 + hover, 2, 2, '#FFE4E6');
    fillOval(ctx, cx + 6, 31 + hover, pose === 'windup' ? 4.5 : 3.5, 3.2, '#F43F5E');
    px(ctx, cx + 6, 30 + hover, 2, 2, '#FFE4E6');
    px(ctx, cx - 5, 40 + hover, 3, 6, '#F8FAFC');
    px(ctx, cx + 2, 40 + hover, 3, 6, '#F8FAFC');
    if (pose === 'attack') {
      linePx(ctx, cx + 8, 32 + hover, cx + 44, 36 + hover, 4, '#F43F5E');
      linePx(ctx, cx + 10, 32 + hover, cx + 42, 36 + hover, 2, '#FFE4E6');
      fillOval(ctx, cx + 18 + safeFrame * 6, 34 + hover, 4, 6, '#FDA4AF');
    }
  } else if (type === 'zombie_knight') {
    const cx = 50 + (pose === 'attack' ? 6 : pose === 'windup' ? -4 : 0);
    const footY = 101;
    const bodyY = dy + (pose === 'windup' ? -2 : pose === 'attack' ? 3 : 0);

    fillPoly(
      ctx,
      [
        [cx - 12, 41 + bodyY],
        [cx - 34 - capeWave - stride * 0.4, 64 + bodyY],
        [cx - 31 - capeWave - stride * 0.3, 86 + bodyY],
        [cx - 21, 78 + bodyY],
        [cx - 12, 87 + bodyY],
        [cx + 6, 77 + bodyY],
        [cx + 12, 43 + bodyY],
      ],
      '#181224'
    );
    fillPoly(
      ctx,
      [
        [cx - 12, 46 + bodyY],
        [cx - 28 - capeWave * 0.7, 67 + bodyY],
        [cx - 24, 81 + bodyY],
        [cx - 6, 74 + bodyY],
      ],
      '#31163F'
    );

    fillTaperedCurve(ctx, cx - 10, 72 + bodyY, cx - 13 - stride, 86, cx - 14 - stride, footY, 6, 5, '#1E293B');
    fillOval(ctx, cx - 12 - stride, footY - 2, 7, 3.5, '#334155');
    px(ctx, cx - 14 - stride, 82, 5, 3, '#7C2D12');
    fillTaperedCurve(ctx, cx + 9, 72 + bodyY, cx + 11 + stride, 86, cx + 13 + stride, footY, 6, 5, '#334155');
    fillOval(ctx, cx + 15 + stride, footY - 2, 7, 3.5, '#475569');
    px(ctx, cx + 10 + stride, 81, 5, 4, '#64748B');

    fillPoly(
      ctx,
      [
        [cx - 18, 41 + bodyY],
        [cx + 18, 41 + bodyY],
        [cx + 14, 72 + bodyY],
        [cx - 14, 72 + bodyY],
      ],
      '#1E293B'
    );
    fillOval(ctx, cx, 52 + bodyY, 15, 11, '#334155');
    linePx(ctx, cx - 10, 46 + bodyY, cx + 5, 61 + bodyY, 2, '#7C2D12');
    linePx(ctx, cx + 8, 44 + bodyY, cx - 4, 64 + bodyY, 1, '#0F172A');
    px(ctx, cx - 14, 67 + bodyY, 28, 5, '#451A03');
    px(ctx, cx - 3, 66 + bodyY, 6, 6, '#B45309');
    fillPoly(
      ctx,
      [
        [cx, 45 + bodyY],
        [cx + 5, 52 + bodyY],
        [cx, 60 + bodyY],
        [cx - 5, 52 + bodyY],
      ],
      '#A855F7'
    );
    px(ctx, cx - 1, 49 + bodyY, 2, 7, '#F5D0FE');

    fillPoly(ctx, [[cx - 15, 71 + bodyY], [cx - 3, 71 + bodyY], [cx - 5, 81 + bodyY], [cx - 17, 79 + bodyY]], '#273142');
    fillPoly(ctx, [[cx + 3, 71 + bodyY], [cx + 15, 71 + bodyY], [cx + 17, 79 + bodyY], [cx + 5, 81 + bodyY]], '#334155');

    fillOval(ctx, cx, 25 + bodyY, 14, 14, '#334155');
    fillOval(ctx, cx, 19 + bodyY, 10, 5, '#64748B');
    fillTaperedCurve(ctx, cx - 11, 19 + bodyY, cx - 22, 12 + bodyY, cx - 24, 4 + bodyY, 4.5, 1.5, '#94A3B8');
    fillTaperedCurve(ctx, cx + 11, 19 + bodyY, cx + 22, 12 + bodyY, cx + 24, 4 + bodyY, 4.5, 1.5, '#94A3B8');
    px(ctx, cx - 18, 10 + bodyY, 3, 3, '#7C2D12');
    fillPoly(ctx, [[cx - 10, 25 + bodyY], [cx + 10, 25 + bodyY], [cx + 7, 34 + bodyY], [cx - 7, 34 + bodyY]], '#0F172A');
    px(ctx, cx - 7, 27 + bodyY, 5, 2.5, pose === 'windup' ? '#F43F5E' : '#84CC16');
    px(ctx, cx + 2, 27 + bodyY, 5, 2.5, pose === 'windup' ? '#F43F5E' : '#84CC16');
    px(ctx, cx - 5, 31 + bodyY, 10, 1.5, '#475569');

    fillOval(ctx, cx - 18, 43 + bodyY, 10, 7, '#475569');
    fillPoly(ctx, [[cx - 25, 40 + bodyY], [cx - 22, 29 + bodyY], [cx - 15, 39 + bodyY]], '#94A3B8');
    fillOval(ctx, cx + 18, 43 + bodyY, 10, 7, '#475569');
    fillPoly(ctx, [[cx + 15, 39 + bodyY], [cx + 22, 29 + bodyY], [cx + 25, 40 + bodyY]], '#94A3B8');

    fillPoly(
      ctx,
      [
        [cx - 32, 43 + bodyY],
        [cx - 15, 43 + bodyY],
        [cx - 17, 70 + bodyY],
        [cx - 24, 80 + bodyY],
        [cx - 31, 70 + bodyY],
      ],
      '#1E293B'
    );
    fillPoly(
      ctx,
      [
        [cx - 29, 46 + bodyY],
        [cx - 18, 46 + bodyY],
        [cx - 20, 67 + bodyY],
        [cx - 24, 74 + bodyY],
        [cx - 28, 67 + bodyY],
      ],
      '#3B0764'
    );
    px(ctx, cx - 25, 51 + bodyY, 3, 15, '#C084FC');
    px(ctx, cx - 28, 56 + bodyY, 9, 2, '#94A3B8');

    if (pose === 'windup') {
      linePx(ctx, cx + 16, 44 + bodyY, cx + 6, 20 + bodyY, 4, '#78350F');
      fillPoly(
        ctx,
        [
          [cx + 6, 20 + bodyY],
          [cx - 14 - safeFrame * 2, 5 + bodyY],
          [cx - 24 - safeFrame * 2, 10 + bodyY],
          [cx - 17, 19 + bodyY],
          [cx + 2, 26 + bodyY],
        ],
        '#94A3B8'
      );
      linePx(ctx, cx + 3, 21 + bodyY, cx - 18 - safeFrame * 2, 9 + bodyY, 2, '#C084FC');
      fillOval(ctx, cx + 7, 22 + bodyY, 6, 3, '#B45309');
    } else if (pose === 'attack') {
      fillOval(ctx, cx + 22, 56 + bodyY, 7, 3, '#B45309');
      fillPoly(
        ctx,
        [
          [cx + 24, 52 + bodyY],
          [cx + 49, 54 + bodyY],
          [cx + 46, 62 + bodyY],
          [cx + 22, 60 + bodyY],
        ],
        '#94A3B8'
      );
      linePx(ctx, cx + 24, 56 + bodyY, cx + 48, 57 + bodyY, 2, '#C084FC');
      px(ctx, cx + 32, 53 + bodyY, 5, 3, '#7C2D12');
      // Heavy dark-fantasy crescent shockwave arc
      fillTaperedCurve(ctx, cx + 18, 20, cx + 54, 48 + safeFrame * 3, cx + 24, 84, 6, 2, '#3B0764');
      fillTaperedCurve(ctx, cx + 24, 24, cx + 56, 49 + safeFrame * 3, cx + 28, 80, 3, 1, '#C084FC');
    } else {
      const tipLean = pose === 'recover' ? Math.round(8 * recPct) : capeWave;
      fillPoly(
        ctx,
        [
          [cx + 22 + tipLean, 18 + bodyY],
          [cx + 27 + tipLean, 10 + bodyY],
          [cx + 32 + tipLean, 18 + bodyY],
          [cx + 29, 61 + bodyY],
          [cx + 20, 61 + bodyY],
        ],
        '#94A3B8'
      );
      px(ctx, cx + 22, 36 + bodyY, 5, 4, '#7C2D12');
      linePx(ctx, cx + 26 + tipLean, 15 + bodyY, cx + 25, 58 + bodyY, 2, '#C084FC');
      fillOval(ctx, cx + 24, 59 + bodyY, 10, 3.5, '#B45309');
    }
  } else if (type === 'crypt_stalker') {
    const cx = 40 + (pose === 'attack' ? 8 : pose === 'windup' ? -5 : 0);
    const bodyY = dy + (pose === 'attack' ? 4 : pose === 'idle' ? [0, 1, 2, 1][safeFrame] : 0);
    // Slinky dark-shadow shroud rippling behind
    fillPoly(
      ctx,
      [
        [cx - 8, 23 + bodyY],
        [cx - 31 - capeWave - stride * 0.5, 55 + bodyY],
        [cx - 22 - capeWave * 0.5, 65 + bodyY],
        [cx + 4, 60 + bodyY],
      ],
      '#18181B'
    );
    fillPoly(
      ctx,
      [
        [cx - 6, 27 + bodyY],
        [cx - 22 - capeWave * 0.6, 52 + bodyY],
        [cx - 10, 58 + bodyY],
      ],
      '#3F3F46'
    );
    fillTaperedCurve(ctx, cx - 7, 58 + bodyY, cx - 11 - stride, 70, cx - 13 - stride, 79, 4, 3, '#18181B');
    fillTaperedCurve(ctx, cx + 7, 58 + bodyY, cx + 11 + stride, 70, cx + 13 + stride, 79, 4, 3, '#27272A');
    fillPoly(ctx, [[cx - 10, 34 + bodyY], [cx + 12, 34 + bodyY], [cx + 9, 59 + bodyY], [cx - 9, 59 + bodyY]], '#09090B');
    fillOval(ctx, cx + 1, 44 + bodyY, 8, 6, '#27272A');
    px(ctx, cx - 8, 51 + bodyY, 16, 3, '#52525B');
    // Deep cowl & glowing amber-gold predator eyes
    fillPoly(ctx, [[cx - 12, 30 + bodyY], [cx - 4, 11 + bodyY], [cx + 12, 15 + bodyY], [cx + 14, 32 + bodyY]], '#27272A');
    fillOval(ctx, cx + 2, 24 + bodyY, 8, 7, '#09090E');
    px(ctx, cx, 22 + bodyY, 4, 2, pose === 'windup' || pose === 'attack' ? '#F43F5E' : '#FACC15');
    px(ctx, cx + 6, 22 + bodyY, 4, 2, pose === 'windup' || pose === 'attack' ? '#F43F5E' : '#FACC15');
    // Extended twin bone-obsidian claws + violet shadow lunge slash VFX
    const bShift =
      pose === 'windup'
        ? -Math.round(6 + windupPct * 6)
        : pose === 'attack'
          ? Math.round(11 + atkPct * 5)
          : Math.round(capeWave * 0.5);
    fillPoly(ctx, [[cx + 10, 41 + bodyY], [cx + 28 + bShift, 33 + bodyY], [cx + 33 + bShift, 37 + bodyY], [cx + 13, 46 + bodyY]], '#CBD5E1');
    linePx(ctx, cx + 12, 42 + bodyY, cx + 30 + bShift, 35 + bodyY, 1, '#F8FAFC');
    fillPoly(ctx, [[cx - 11, 45 + bodyY], [cx - 24 - bShift * 0.3, 53 + bodyY], [cx - 19 - bShift * 0.3, 57 + bodyY], [cx - 8, 49 + bodyY]], '#64748B');
    if (pose === 'attack') {
      fillTaperedCurve(ctx, cx + 18, 22 + bodyY, cx + 45, 38 + bodyY, cx + 24, 58 + bodyY, 3, 1, '#A855F7');
      fillTaperedCurve(ctx, cx + 22, 27 + bodyY, cx + 46, 42 + bodyY, cx + 28, 54 + bodyY, 2, 1, '#F8FAFC');
    }
  } else if (type === 'rift_hound') {
    const cx = 44 + (pose === 'attack' ? 8 : pose === 'windup' ? -6 : 0);
    const crouch =
      pose === 'windup'
        ? Math.round(3 + windupPct * 3)
        : pose === 'attack'
          ? -4
          : dy;
    const tailTipY = 16 + crouch + capeWave * 2;
    fillTaperedCurve(ctx, cx - 18, 34 + crouch, cx - 32, 24 + crouch, cx - 37, tailTipY, 3.5, 1.5, '#581C87');
    px(ctx, cx - 39, tailTipY - 2, 4, 4, '#38BDF8');
    fillTaperedCurve(ctx, cx - 16, 42 + crouch, cx - 21 - stride, 53, cx - 22 - stride, 64, 4.5, 3, '#44403C');
    fillTaperedCurve(ctx, cx - 8, 44 + crouch, cx - 9 + stride, 54, cx - 10 + stride, 64, 4, 3, '#57534E');
    fillTaperedCurve(ctx, cx + 9, 42 + crouch, cx + 13 - stride, 53, cx + 14 - stride, 64, 4.5, 3, '#44403C');
    fillTaperedCurve(ctx, cx + 16, 42 + crouch, cx + 22 + stride, 53, cx + 24 + stride, 64, 4.5, 3, '#57534E');
    // Muscled dark-bronze fur hide + cyan rift aura
    fillOval(ctx, cx, 36 + crouch, 21, 11, '#57534E');
    fillOval(ctx, cx - 2, 32 + crouch, 17, 6, '#78716C');
    fillPoly(ctx, [[cx - 12, 26 + crouch], [cx - 8, 16 + crouch], [cx - 4, 26 + crouch]], '#292524');
    fillPoly(ctx, [[cx - 2, 25 + crouch], [cx + 2, 14 + crouch], [cx + 6, 25 + crouch]], '#44403C');
    fillPoly(ctx, [[cx + 8, 27 + crouch], [cx + 12, 18 + crouch], [cx + 15, 27 + crouch]], '#292524');
    linePx(ctx, cx - 10, 36 + crouch, cx + 6, 38 + crouch, 2, '#38BDF8');
    linePx(ctx, cx - 6, 41 + crouch, cx + 9, 36 + crouch, 1, '#C084FC');
    // Fanged beast head
    fillPoly(ctx, [[cx + 14, 24 + crouch], [cx + 34, 28 + crouch], [cx + 36, 38 + crouch], [cx + 14, 41 + crouch]], '#44403C');
    fillTaperedCurve(ctx, cx + 17, 25 + crouch, cx + 10, 14 + crouch, cx + 5, 9 + crouch, 3.5, 1.5, '#CBD5E1');
    px(ctx, cx + 24, 28 + crouch, 4, 3, pose === 'windup' || pose === 'attack' ? '#F43F5E' : '#38BDF8');
    fillPoly(ctx, [[cx + 22, 36 + crouch], [cx + 36, 36 + crouch], [cx + 33, 44 + crouch], [cx + 22, 42 + crouch]], '#09090E');
    px(ctx, cx + 27, 36 + crouch, 2, 3, '#F8FAFC');
    px(ctx, cx + 32, 36 + crouch, 2, 3, '#F8FAFC');
    if (pose === 'attack') {
      // Twin cyan-blue rift rush streaks wrapping snout and flanks (image_3b625016 style)
      fillTaperedCurve(ctx, cx - 26, 28 + crouch, cx + 12, 20 + crouch, cx + 44, 30 + crouch, 2.5, 1, '#38BDF8');
      fillTaperedCurve(ctx, cx - 22, 44 + crouch, cx + 18, 46 + crouch, cx + 46, 38 + crouch, 2.5, 1, '#7DD3FC');
      fillTaperedCurve(ctx, cx + 30, 18 + crouch, cx + 48, 34 + crouch, cx + 34, 50 + crouch, 3, 1, '#E0F2FE');
    }
  } else if (type === 'cinder_marksman') {
    const cx = 36;
    fillPoly(ctx, [[cx - 10, 26 + dy], [cx - 26 - capeWave - stride * 0.3, 62 + dy], [cx - 10, 64 + dy]], '#451A03');
    fillPoly(ctx, [[cx - 12, 32 + dy], [cx + 12, 32 + dy], [cx + 14, 61 + dy], [cx - 14, 61 + dy]], '#292524');
    fillOval(ctx, cx, 42 + dy, 10, 7, '#7C2D12');
    px(ctx, cx - 11, 51 + dy, 22, 4, '#B45309');
    fillTaperedCurve(ctx, cx - 7, 60 + dy, cx - 9 - stride, 70, cx - 10 - stride, 79, 4, 3, '#44403C');
    fillTaperedCurve(ctx, cx + 7, 60 + dy, cx + 9 + stride, 70, cx + 10 + stride, 79, 4, 3, '#57534E');
    fillPoly(ctx, [[cx - 12, 28 + dy], [cx, 9 + dy], [cx + 13, 18 + dy], [cx + 11, 31 + dy]], '#7C2D12');
    fillOval(ctx, cx + 2, 22 + dy, 9, 7, '#1C1917');
    fillOval(ctx, cx + 1, 22 + dy, 3.2, 3.2, '#F97316');
    fillOval(ctx, cx + 8, 22 + dy, 3.2, 3.2, '#FACC15');
    // Flame-tipped recurve bow / repeating cinder shooter (image_3b625016 style)
    const pull = pose === 'windup' ? Math.round(3 + windupPct * 4) : 0;
    fillTaperedCurve(ctx, cx + 16, 22 + dy, cx + 30 + pull, 43 + dy, cx + 16, 64 + dy, 3.5, 3.5, '#78350F');
    linePx(ctx, cx + 14 - pull, 43 + dy, cx + 16, 24 + dy, 1, '#CBD5E1');
    linePx(ctx, cx + 14 - pull, 43 + dy, cx + 16, 62 + dy, 1, '#CBD5E1');
    if (pose === 'attack') {
      const fx = cx + 28 + safeFrame * 4;
      linePx(ctx, cx + 18, 43 + dy, fx + 16, 43 + dy, 3, '#F97316');
      fillPoly(ctx, [[fx + 10, 38 + dy], [fx + 20, 43 + dy], [fx + 10, 48 + dy]], '#FEF08A');
      px(ctx, cx + 28, 37 + dy, 4, 4, '#F97316');
      px(ctx, cx + 31, 46 + dy, 3, 3, '#FACC15');
    } else {
      linePx(ctx, cx + 12 - pull, 43 + dy, cx + 34, 43 + dy, 2, '#F97316');
      fillOval(ctx, cx + 35, 43 + dy, pose === 'windup' ? 4.5 : 3, 3.5, '#FEF08A');
    }
  } else if (type === 'nightshade_archer') {
    const cx = 36;
    fillPoly(ctx, [[cx - 9, 25 + dy], [cx - 27 - capeWave - stride * 0.3, 64 + dy], [cx - 8, 65 + dy]], '#1E1B4B');
    fillPoly(ctx, [[cx - 11, 33 + dy], [cx + 11, 33 + dy], [cx + 12, 60 + dy], [cx - 12, 60 + dy]], '#14532D');
    fillPoly(ctx, [[cx - 11, 33 + dy], [cx, 44 + dy], [cx + 11, 33 + dy]], '#3B0764');
    fillTaperedCurve(ctx, cx - 7, 59 + dy, cx - 8 - stride, 70, cx - 9 - stride, 79, 4, 3, '#1E293B');
    fillTaperedCurve(ctx, cx + 7, 59 + dy, cx + 8 + stride, 70, cx + 9 + stride, 79, 4, 3, '#334155');
    fillPoly(ctx, [[cx - 12, 29 + dy], [cx - 2, 10 + dy], [cx + 12, 16 + dy], [cx + 12, 31 + dy]], '#3B0764');
    fillOval(ctx, cx + 2, 23 + dy, 8, 7, '#0F172A');
    px(ctx, cx - 1, 21 + dy, 4, 2, '#4ADE80');
    px(ctx, cx + 6, 21 + dy, 4, 2, '#4ADE80');
    // Swirling shadow wisps around ranger (image_3b625016 style)
    if (pose === 'idle' || pose === 'attack') {
      fillTaperedCurve(ctx, cx - 14, 24 + dy, cx - 26, 38 + capeWave * 2, cx - 18, 56, 2, 1, '#581C87');
    }
    const pull = pose === 'windup' ? Math.round(3 + windupPct * 4) : 0;
    fillTaperedCurve(ctx, cx + 16, 21 + dy, cx + 29 + pull, 43 + dy, cx + 16, 65 + dy, 3.5, 3.5, '#6B21A8');
    linePx(ctx, cx + 15 - pull, 43 + dy, cx + 16, 23 + dy, 1, '#A7F3D0');
    linePx(ctx, cx + 15 - pull, 43 + dy, cx + 16, 63 + dy, 1, '#A7F3D0');
    if (pose === 'attack') {
      const ax = cx + 28 + safeFrame * 4;
      linePx(ctx, cx + 16, 43 + dy, ax + 16, 43 + dy, 2, '#A855F7');
      fillPoly(ctx, [[ax + 12, 38 + dy], [ax + 21, 43 + dy], [ax + 12, 48 + dy]], '#4ADE80');
      fillTaperedCurve(ctx, cx + 10, 26 + dy, cx + 28, 16 + dy, cx + 40, 28 + dy, 2, 1, '#7E22CE');
    } else {
      linePx(ctx, cx + 10 - pull, 43 + dy, cx + 34, 43 + dy, 2, '#CBD5E1');
      fillPoly(ctx, [[cx + 30, 39 + dy], [cx + 36, 43 + dy], [cx + 30, 47 + dy]], '#4ADE80');
    }
  } else if (type === 'spore_spitter') {
    const cx = 38;
    const swell = pose === 'windup' ? Math.round(2 + windupPct * 3) : capeWave;
    fillTaperedCurve(ctx, cx - 10, 56 + dy, cx - 13 - stride, 68, cx - 14 - stride, 78, 5, 3.5, '#14532D');
    fillTaperedCurve(ctx, cx + 9, 56 + dy, cx + 12 + stride, 68, cx + 13 + stride, 78, 5, 3.5, '#166534');
    fillOval(ctx, cx, 49 + dy, 14 + swell * 0.5, 13, '#166534');
    fillOval(ctx, cx + 2, 50 + dy, 9 + swell * 0.5, 9, pose === 'windup' ? '#86EFAC' : '#4ADE80');
    px(ctx, cx - 1, 47 + dy, 4, 4, '#ECFCCB');
    fillPoly(
      ctx,
      [
        [cx - 26, 34 + dy],
        [cx - 17, 15 + dy],
        [cx, 10 + dy],
        [cx + 18, 15 + dy],
        [cx + 26, 34 + dy],
      ],
      '#581C87'
    );
    fillOval(ctx, cx, 33 + dy, 24, 5, '#3B0764');
    fillOval(ctx, cx - 11, 21 + dy, 4.5, 3.5, '#4ADE80');
    fillOval(ctx, cx + 9, 19 + dy, 5, 3.5, '#A3E635');
    fillOval(ctx, cx - 1, 26 + dy, 3.5, 2.5, '#86EFAC');
    px(ctx, cx - 6, 37 + dy, 4, 3, '#FEF08A');
    px(ctx, cx + 5, 37 + dy, 4, 3, '#FEF08A');
    fillOval(ctx, cx + 7, 43 + dy, pose === 'windup' || pose === 'attack' ? 6 : 3, 4, '#052E16');
    if (pose === 'attack') {
      const sOff = safeFrame * 4;
      fillOval(ctx, cx + 20 + sOff, 39 + dy, 5, 4, '#84CC16');
      fillOval(ctx, cx + 29 + sOff, 34 + dy, 4, 3, '#A3E635');
      fillOval(ctx, cx + 31 + sOff, 46 + dy, 4, 3, '#4ADE80');
      px(ctx, cx + 24 + sOff, 42 + dy, 3, 3, '#ECFCCB');
    }
  } else if (type === 'hex_weaver') {
    const cx = 36;
    const staffLift =
      pose === 'windup'
        ? -Math.round(5 + windupPct * 6)
        : pose === 'attack'
          ? Math.round(4 + atkPct * 3)
          : -capeWave;
    fillPoly(ctx, [[cx - 13, 32 + dy], [cx + 13, 32 + dy], [cx + 18 + capeWave, 77 + dy], [cx - 18 - capeWave, 77 + dy]], '#3B0764');
    fillPoly(ctx, [[cx - 6, 34 + dy], [cx + 6, 34 + dy], [cx + 9, 77 + dy], [cx - 9, 77 + dy]], '#7E22CE');
    px(ctx, cx - 14, 52 + dy, 28, 4, '#FACC15');
    fillOval(ctx, cx, 23 + dy, 10, 9, '#0F172A');
    fillPoly(ctx, [[cx - 11, 20 + dy], [cx - 4, 4 + dy], [cx + 4, 4 + dy], [cx + 11, 20 + dy]], '#581C87');
    fillTaperedCurve(ctx, cx - 9, 17 + dy, cx - 16, 9 + dy, cx - 17, 3 + dy, 3, 1.5, '#E2E8F0');
    fillTaperedCurve(ctx, cx + 9, 17 + dy, cx + 16, 9 + dy, cx + 17, 3 + dy, 3, 1.5, '#E2E8F0');
    px(ctx, cx - 5, 22 + dy, 3, 2, '#E879F9');
    px(ctx, cx + 3, 22 + dy, 3, 2, '#E879F9');
    linePx(ctx, cx + 19, 18 + dy + staffLift, cx + 17, 76 + dy, 3, '#78350F');
    fillOval(ctx, cx + 19, 15 + dy + staffLift, 6.5 + (pose === 'windup' ? 1.5 : 0), 6.5 + (pose === 'windup' ? 1.5 : 0), '#A855F7');
    fillOval(ctx, cx + 19, 15 + dy + staffLift, 3.5, 3.5, '#F5D0FE');
    if (pose === 'attack') {
      fillTaperedCurve(ctx, cx + 18, 30 + dy, cx + 35, 22 + safeFrame * 2, cx + 48, 36 + dy, 3, 1, '#C084FC');
      fillTaperedCurve(ctx, cx + 18, 42 + dy, cx + 37, 48 - safeFrame * 2, cx + 47, 44 + dy, 2.5, 1, '#F472B6');
      fillOval(ctx, cx + 34 + safeFrame * 4, 38 + dy, 5, 5, '#F5D0FE');
    }
  } else if (type === 'pyre_channeler') {
    const cx = 36;
    const lift =
      pose === 'windup'
        ? -Math.round(5 + windupPct * 5)
        : pose === 'attack'
          ? 4
          : -capeWave;
    fillPoly(ctx, [[cx - 14, 32 + dy], [cx + 14, 32 + dy], [cx + 19 + capeWave, 77 + dy], [cx - 19 - capeWave, 77 + dy]], '#450A0A');
    fillPoly(ctx, [[cx - 7, 34 + dy], [cx + 7, 34 + dy], [cx + 10, 77 + dy], [cx - 10, 77 + dy]], '#B91C1C');
    px(ctx, cx - 12, 49 + dy, 24, 4, '#F59E0B');
    fillOval(ctx, cx, 22 + dy, 10, 10, '#F59E0B');
    fillOval(ctx, cx, 22 + dy, 7, 7, '#78350F');
    fillPoly(ctx, [[cx - 8, 14 + dy], [cx, 3 + dy - (safeFrame % 2)], [cx + 8, 14 + dy]], '#F97316');
    px(ctx, cx - 5, 20 + dy, 3, 2, '#FEF08A');
    px(ctx, cx + 2, 20 + dy, 3, 2, '#FEF08A');
    linePx(ctx, cx + 19, 20 + dy + lift, cx + 18, 76 + dy, 3, '#44403C');
    fillPoly(ctx, [[cx + 12, 18 + dy + lift], [cx + 26, 18 + dy + lift], [cx + 23, 24 + dy + lift], [cx + 15, 24 + dy + lift]], '#D97706');
    fillOval(ctx, cx + 19, 14 + dy + lift, 6 + (safeFrame % 2), 6 + (safeFrame % 2), '#F97316');
    fillOval(ctx, cx + 19, 12 + dy + lift, 3, 3, '#FEF08A');
    if (pose === 'attack') {
      const fx = cx + 28 + safeFrame * 4;
      fillOval(ctx, fx + 8, 34 + dy, 11, 8, '#EA580C');
      fillOval(ctx, fx + 11, 34 + dy, 7, 5, '#FACC15');
      fillOval(ctx, fx + 13, 34 + dy, 3.5, 3, '#FEF08A');
      linePx(ctx, cx + 14, 34 + dy, fx + 2, 34 + dy, 3, '#F97316');
    }
  } else if (type === 'abyssal_bomber') {
    const cx = 40;
    const bombLift =
      pose === 'windup'
        ? -Math.round(5 + windupPct * 5)
        : pose === 'attack'
          ? 8
          : -capeWave;
    const bombFwd = pose === 'attack' ? Math.round(14 + atkPct * 8) : 0;
    fillTaperedCurve(ctx, cx - 10, 58 + dy, cx - 12 - stride, 70, cx - 13 - stride, 82, 5.5, 4.5, '#1E293B');
    fillTaperedCurve(ctx, cx + 10, 58 + dy, cx + 12 + stride, 70, cx + 13 + stride, 82, 5.5, 4.5, '#334155');
    fillPoly(ctx, [[cx - 17, 35 + dy], [cx + 17, 35 + dy], [cx + 14, 61 + dy], [cx - 14, 61 + dy]], '#312E81');
    fillOval(ctx, cx, 47 + dy, 13, 9, '#4C1D95');
    fillOval(ctx, cx - 16, 38 + dy, 8, 6, '#475569');
    fillOval(ctx, cx + 16, 38 + dy, 8, 6, '#475569');
    fillOval(ctx, cx, 25 + dy, 11, 10, '#1E293B');
    px(ctx, cx - 6, 23 + dy, 4, 3, '#F43F5E');
    px(ctx, cx + 3, 23 + dy, 4, 3, '#F43F5E');
    const bx = cx + 11 + bombFwd;
    const by = 24 + dy + bombLift;
    fillOval(ctx, bx, by, 11, 11, '#0F172A');
    fillOval(ctx, bx - 2, by - 2, 6, 6, '#3B0764');
    px(ctx, bx - 3, by - 3, 5, 5, '#C084FC');
    linePx(ctx, bx + 2, by - 10, bx + 7, by - 16, 2, '#D97706');
    px(ctx, bx + 6, by - 18, 4, 4, safeFrame % 2 === 0 ? '#FEF08A' : '#F43F5E');
    if (pose === 'attack') {
      fillTaperedCurve(ctx, cx + 10, 22 + dy, cx + 22, 16 + dy, bx - 4, by, 2, 1, '#C084FC');
    }
  } else if (type === 'goblin_sapper') {
    const cx = 38;
    fillPoly(ctx, [[cx - 21, 31 + dy], [cx - 8, 31 + dy], [cx - 8, 56 + dy], [cx - 21, 56 + dy]], '#78350F');
    px(ctx, cx - 21, 37 + dy, 13, 3, '#94A3B8');
    px(ctx, cx - 21, 48 + dy, 13, 3, '#94A3B8');
    linePx(ctx, cx - 15, 31 + dy, cx - 19, 23 + dy, 2, '#F97316');
    px(ctx, cx - 21, 20 + dy, 4, 4, safeFrame % 2 === 0 ? '#FEF08A' : '#EF4444');
    fillTaperedCurve(ctx, cx - 7, 56 + dy, cx - 9 - stride, 68, cx - 10 - stride, 78, 4, 3, '#3F6212');
    fillTaperedCurve(ctx, cx + 7, 56 + dy, cx + 9 + stride, 68, cx + 10 + stride, 78, 4, 3, '#4D7C0F');
    fillPoly(ctx, [[cx - 10, 36 + dy], [cx + 12, 36 + dy], [cx + 13, 57 + dy], [cx - 10, 57 + dy]], '#5C2B13');
    fillOval(ctx, cx + 2, 26 + dy, 12, 9, '#65A30D');
    fillPoly(ctx, [[cx - 8, 22 + dy], [cx + 13, 22 + dy], [cx + 11, 28 + dy], [cx - 6, 28 + dy]], '#B45309');
    fillOval(ctx, cx - 1, 25 + dy, 3.5, 3.5, '#FEF08A');
    fillOval(ctx, cx + 7, 25 + dy, 3.5, 3.5, '#FEF08A');
    const bx = cx + 18 + (pose === 'attack' ? safeFrame * 5 : 0);
    const by =
      pose === 'windup'
        ? Math.round(24 + dy - windupPct * 4)
        : pose === 'attack'
          ? 28 + dy + safeFrame * 2
          : 39 + dy;
    fillOval(ctx, bx, by, 8.5, 8.5, '#1E293B');
    fillOval(ctx, bx - 2, by - 2, 3, 3, '#64748B');
    linePx(ctx, bx, by - 8, bx + 5, by - 13, 2, '#F59E0B');
    px(ctx, bx + 4, by - 15, 4, 4, safeFrame % 2 === 0 ? '#EF4444' : '#FEF08A');
  } else if (type === 'blight_grenadier') {
    const cx = 42;
    fillPoly(ctx, [[cx - 24, 33 + dy], [cx - 12, 33 + dy], [cx - 12, 59 + dy], [cx - 24, 59 + dy]], '#1E293B');
    px(ctx, cx - 22, 37 + dy, 8, 18, '#22C55E');
    px(ctx, cx - 20, 40 + dy + (safeFrame % 2) * 2, 3, 4, '#BBF7D0');
    fillTaperedCurve(ctx, cx - 8, 60 + dy, cx - 10 - stride, 72, cx - 11 - stride, 82, 5, 4, '#1E293B');
    fillTaperedCurve(ctx, cx + 9, 60 + dy, cx + 11 + stride, 72, cx + 12 + stride, 82, 5, 4, '#334155');
    fillPoly(ctx, [[cx - 14, 36 + dy], [cx + 14, 36 + dy], [cx + 12, 62 + dy], [cx - 12, 62 + dy]], '#334155');
    px(ctx, cx - 11, 49 + dy, 22, 4, '#4D7C0F');
    fillOval(ctx, cx + 2, 24 + dy, 10, 10, '#1E293B');
    fillPoly(ctx, [[cx + 8, 22 + dy], [cx + 21, 27 + dy], [cx + 19, 31 + dy], [cx + 7, 30 + dy]], '#64748B');
    fillOval(ctx, cx + 3, 22 + dy, 3.2, 3.2, '#4ADE80');
    const gx = cx + 19 + (pose === 'attack' ? safeFrame * 5 : 0);
    const gy = pose === 'windup' ? Math.round(23 + dy - windupPct * 4) : pose === 'attack' ? 28 + dy + safeFrame * 2 : 43 + dy;
    fillOval(ctx, gx, gy, 8, 8, '#15803D');
    fillOval(ctx, gx, gy, 5, 5, '#4ADE80');
    px(ctx, gx - 2, gy - 10, 4, 4, '#B45309');
    if (pose === 'attack') {
      fillOval(ctx, gx - 8, gy + 2, 4, 3, '#86EFAC');
    }
  } else if (type === 'crimson_cultist') {
    const cx = 40;
    const raise = pose === 'windup' || pose === 'attack' ? -10 : -capeWave;
    fillPoly(ctx, [[cx - 15, 34 + dy], [cx + 15, 34 + dy], [cx + 20 + capeWave, 82 + dy], [cx - 20 - capeWave, 82 + dy]], '#7F1D1D');
    fillPoly(ctx, [[cx - 7, 36 + dy], [cx + 7, 36 + dy], [cx + 10, 82 + dy], [cx - 10, 82 + dy]], '#DC2626');
    px(ctx, cx - 12, 51 + dy, 24, 4, '#FACC15');
    px(ctx, cx - 2, 42 + dy, 4, 24, '#FDE047');
    fillPoly(ctx, [[cx - 12, 32 + dy], [cx, 10 + dy], [cx + 12, 18 + dy], [cx + 12, 33 + dy]], '#991B1B');
    fillOval(ctx, cx + 1, 24 + dy, 7, 7, '#09090E');
    px(ctx, cx - 2, 23 + dy, 3, 2, '#FDA4AF');
    px(ctx, cx + 4, 23 + dy, 3, 2, '#FDA4AF');
    linePx(ctx, cx + 17, 32 + dy + raise, cx + 17, 47 + dy + raise, 3, '#FACC15');
    fillPoly(ctx, [[cx + 10, 28 + dy + raise], [cx + 24, 28 + dy + raise], [cx + 20, 36 + dy + raise], [cx + 14, 36 + dy + raise]], '#F59E0B');
    fillOval(ctx, cx + 17, 25 + dy + raise, 5, 5, '#F43F5E');
    px(ctx, cx + 15, 22 + dy + raise, 4, 4, '#FFE4E6');
    if (pose === 'attack') {
      // Blood ritual pulse wave (image_3b625016 style)
      linePx(ctx, cx + 19, 32 + dy, cx + 46, 30 + dy, 4, '#991B1B');
      linePx(ctx, cx + 21, 32 + dy, cx + 45, 30 + dy, 2, '#F43F5E');
      fillOval(ctx, cx + 41, 30 + dy, 6, 4, '#FB7185');
    }
  } else if (type === 'mana_leech') {
    const cx = 47;
    const hover = pose === 'idle' ? [0, -2, -4, -2][safeFrame] : walkBob;
    const flap = pose === 'windup' ? -8 : pose === 'attack' ? 7 : [4, -3, -6, 2][safeFrame];
    fillPoly(ctx, [[cx - 8, 28 + hover], [cx - 35, 17 + flap], [cx - 29, 35 + flap], [cx - 12, 37 + hover]], '#1E3A8A');
    fillPoly(ctx, [[cx + 8, 28 + hover], [cx + 35, 17 + flap], [cx + 29, 35 + flap], [cx + 12, 37 + hover]], '#1E3A8A');
    linePx(ctx, cx - 11, 28 + hover, cx - 32, 19 + flap, 2, '#38BDF8');
    linePx(ctx, cx + 11, 28 + hover, cx + 32, 19 + flap, 2, '#38BDF8');
    fillTaperedCurve(ctx, cx - 8, 42 + hover, cx - 14, 51 + hover, cx - 18 - capeWave, 61, 3, 1.5, '#6366F1');
    fillTaperedCurve(ctx, cx, 44 + hover, cx, 53 + hover, cx, 62, 3, 1.5, '#38BDF8');
    fillTaperedCurve(ctx, cx + 8, 42 + hover, cx + 14, 51 + hover, cx + 18 + capeWave, 61, 3, 1.5, '#6366F1');
    fillOval(ctx, cx, 32 + hover, 15, 13, '#312E81');
    fillOval(ctx, cx, 30 + hover, 10, 8, '#0284C7');
    fillOval(ctx, cx, 29 + hover, 5, 4, pose === 'windup' || pose === 'attack' ? '#FFFFFF' : '#7DD3FC');
    fillPoly(ctx, [[cx - 8, 37 + hover], [cx - 4, 47 + hover], [cx - 2, 38 + hover]], '#E0F2FE');
    fillPoly(ctx, [[cx + 8, 37 + hover], [cx + 4, 47 + hover], [cx + 2, 38 + hover]], '#E0F2FE');
    if (pose === 'attack') {
      linePx(ctx, cx + 12, 30 + hover, cx + 44, 30 + hover, 3, '#38BDF8');
      fillOval(ctx, cx + 40, 30 + hover, 6, 5, '#E0F2FE');
      fillTaperedCurve(ctx, cx - 22, 30 + hover, cx, 22 + hover, cx + 32, 26 + hover, 2, 1, '#7DD3FC');
    }
  } else {
    drawStageBossSprite(ctx, stage, dy, legacyFrame, pose);
    applyPixelRimLight(canvas, '#CBD5E1', 0.16);
    applyPixelOutline(canvas, OUTLINE);
    if (hurtFlash) applySoftHurtTint(ctx, canvas.width, canvas.height);
    spriteCache.set(key, canvas);
    return canvas;
  }

  applyPixelRimLight(canvas, '#94A3B8', 0.18);
  applyPixelOutline(canvas, OUTLINE);
  if (hurtFlash) {
    applySoftHurtTint(ctx, canvas.width, canvas.height);
  }

  spriteCache.set(key, canvas);
  return canvas;
}

/**
 * 2x Larger Stage Boss Sprites (156x184 native pixels) matching each Stage's unique habitat.
 */
function drawStageBossSprite(
  ctx: CanvasRenderingContext2D,
  stage: number,
  dy: number,
  frame: 0 | 1,
  pose: EnemyAnimPose = 'walk'
): void {
  const OUTLINE = '#0B0A12';
  const GOLD = '#FACC15';
  const stride = pose === 'windup' ? -7 : pose === 'attack' ? 8 : frame === 1 ? 5 : -4;
  const wShiftY = pose === 'windup' ? -14 : pose === 'attack' ? 11 : 0;

  if (stage === 1) {
    // Stage 1: Abyssal Slime King — layered gelatinous crown beast, trapped skull core & golden crest
    fillOval(ctx, 78, 166, 70, 14, '#052E16');
    fillOval(ctx, 78, 168, 58, 8, '#22C55E');
    fillOval(ctx, 78, 108 + dy, 60, 50, '#14532D');
    fillOval(ctx, 78, 106 + dy, 52, 44, '#16A34A');
    fillOval(ctx, 78, 104 + dy, 42, 34, '#22C55E');
    // Floating engulfed skull & dark ooze bubbles inside translucent gel
    fillOval(ctx, 98, 118 + dy, 10, 9, '#CBD5E1');
    px(ctx, 93, 116 + dy, 3, 3, '#0F172A');
    px(ctx, 100, 116 + dy, 3, 3, '#0F172A');
    fillOval(ctx, 56, 80 + dy, 22, 11, '#86EFAC');
    fillOval(ctx, 52, 76 + dy, 10, 4, '#DCFCE7');
    // Royal Bejeweled Gold Crown
    fillPoly(
      ctx,
      [
        [45, 50 + dy],
        [42, 16 + dy],
        [60, 29 + dy],
        [78, 6 + dy],
        [96, 29 + dy],
        [114, 16 + dy],
        [111, 50 + dy],
      ],
      '#CA8A04'
    );
    fillPoly(
      ctx,
      [
        [49, 48 + dy],
        [47, 22 + dy],
        [62, 32 + dy],
        [78, 12 + dy],
        [94, 32 + dy],
        [109, 22 + dy],
        [107, 48 + dy],
      ],
      GOLD
    );
    fillOval(ctx, 78, 34 + dy, 6, 7, '#EF4444');
    // Slanted Crimson Boss Eyes & Acid Maw
    fillPoly(ctx, [[45, 84 + dy], [65, 90 + dy], [61, 99 + dy], [45, 95 + dy]], OUTLINE);
    fillPoly(ctx, [[111, 84 + dy], [91, 90 + dy], [95, 99 + dy], [111, 95 + dy]], OUTLINE);
    fillOval(ctx, 55, 92 + dy, 4, 3, '#F43F5E');
    fillOval(ctx, 101, 92 + dy, 4, 3, '#F43F5E');
    fillOval(ctx, 78, 128 + dy, 22, 6, '#052E16');
  } else if (stage === 2) {
    // Stage 2: Goblin Warlord King — ragged crimson warcloak, skull-trophied pauldrons & colossal waraxe
    fillPoly(ctx, [[36, 54 + dy], [118, 54 + dy], [134, 152 + dy], [16, 152 + dy]], '#7F1D1D');
    fillPoly(ctx, [[42, 62 + dy], [112, 62 + dy], [122, 142 + dy], [28, 142 + dy]], '#991B1B');
    fillOval(ctx, 74, 44 + dy, 31, 22, '#4D7C0F');
    fillOval(ctx, 72, 35 + dy, 21, 8, '#84CC16');
    fillPoly(ctx, [[44, 36 + dy], [18, 25 + dy], [29, 44 + dy]], '#3F6212');
    fillPoly(ctx, [[104, 36 + dy], [130, 25 + dy], [119, 44 + dy]], '#3F6212');
    fillPoly(
      ctx,
      [[50, 26 + dy], [47, 3 + dy], [63, 14 + dy], [74, 0 + dy], [86, 14 + dy], [101, 3 + dy], [98, 26 + dy]],
      GOLD
    );
    fillOval(ctx, 59, 43 + dy, 5, 4, '#EF4444');
    fillOval(ctx, 89, 43 + dy, 5, 4, '#EF4444');
    fillPoly(ctx, [[51, 63 + dy], [56, 49 + dy], [62, 63 + dy]], '#F8FAFC');
    fillPoly(ctx, [[87, 63 + dy], [92, 49 + dy], [98, 63 + dy]], '#F8FAFC');
    fillPoly(ctx, [[34, 66 + dy], [116, 66 + dy], [105, 124 + dy], [43, 124 + dy]], '#1E293B');
    fillOval(ctx, 75, 90 + dy, 26, 18, '#334155');
    fillOval(ctx, 33, 70 + dy, 16, 12, '#B09567');
    fillOval(ctx, 115, 70 + dy, 16, 12, '#B09567');
    fillTaperedCurve(ctx, 56, 122, 51 - stride, 148, 49 - stride, 178, 12, 9, '#3F6212');
    fillTaperedCurve(ctx, 94, 122 - dy * 0.5, 99 + stride, 148 - dy * 0.5, 101 + stride, 178, 12, 9, '#4D7C0F');
    linePx(ctx, 129, 28 + dy + wShiftY, 129, 146 + dy + wShiftY * 0.4, 8, '#78350F');
    fillPoly(
      ctx,
      [
        [131, 18 + dy + wShiftY],
        [154, 12 + dy + wShiftY],
        [151, 56 + dy + wShiftY],
        [131, 49 + dy + wShiftY],
      ],
      '#CBD5E1'
    );
    linePx(ctx, 151, 16 + dy + wShiftY, 149, 52 + dy + wShiftY, 2, '#F8FAFC');
  } else if (stage === 3) {
    // Stage 3: Abyssal Black Knight — grand tattered cloak, towering curved horns & crimson runeblade
    fillPoly(ctx, [[77, 46 + dy], [10, 142 + dy], [44, 134 + dy], [78, 146 + dy], [114, 134 + dy], [144, 142 + dy]], '#450A0A');
    fillTaperedCurve(ctx, 52, 28 + dy, 34, 16 + dy, 28, 1 + dy, 8, 2, '#1E293B');
    fillTaperedCurve(ctx, 102, 28 + dy, 120, 16 + dy, 126, 1 + dy, 8, 2, '#1E293B');
    fillOval(ctx, 77, 41 + dy, 24, 19, '#1E293B');
    fillOval(ctx, 77, 33 + dy, 16, 7, '#475569');
    px(ctx, 63, 40 + dy, 28, 4, pose === 'windup' ? '#FEF08A' : '#EF4444');
    fillPoly(ctx, [[34, 62 + dy], [120, 62 + dy], [106, 124 + dy], [48, 124 + dy]], '#0F172A');
    fillOval(ctx, 33, 70 + dy, 16, 13, '#334155');
    fillOval(ctx, 121, 70 + dy, 16, 13, '#334155');
    fillPoly(ctx, [[77, 68 + dy], [94, 88 + dy], [77, 108 + dy], [60, 88 + dy]], '#991B1B');
    fillPoly(ctx, [[77, 74 + dy], [87, 88 + dy], [77, 102 + dy], [67, 88 + dy]], '#F43F5E');
    fillTaperedCurve(ctx, 56, 122, 52 - stride, 148, 50 - stride, 178, 12, 9, '#1E293B');
    fillTaperedCurve(ctx, 98, 122 - dy * 0.5, 102 + stride, 148 - dy * 0.5, 104 + stride, 178, 12, 9, '#334155');
    fillPoly(
      ctx,
      [
        [127, 14 + dy + wShiftY],
        [136, 2 + dy + wShiftY],
        [145, 14 + dy + wShiftY],
        [143, 118 + dy + wShiftY * 0.5],
        [129, 118 + dy + wShiftY * 0.5],
      ],
      '#475569'
    );
    linePx(ctx, 136, 14 + dy + wShiftY, 136, 114 + dy + wShiftY * 0.5, 4, '#EF4444');
    fillOval(ctx, 136, 116 + dy + wShiftY * 0.5, 19, 5, '#94A3B8');
  } else if (stage === 4) {
    // Stage 4: Abyssal Spider Matriarch — spiked chitin abdomen, violet-jointed 8 limbs & glowing cluster eyes
    for (let k = 0; k < 4; k++) {
      const ly = 74 + k * 20 + (frame === 1 && k % 2 === 0 ? -8 : 3) + (pose === 'windup' ? -6 : 0);
      fillTaperedCurve(ctx, 48, 84, 22, ly - 22, 6, ly - 10, 6.5, 4, '#1E1B2E');
      fillTaperedCurve(ctx, 6, ly - 10, 12, ly + 16, 16, ly + 42, 4, 2, '#7E22CE');
      fillTaperedCurve(ctx, 108, 84, 134, ly - 22, 150, ly - 10, 6.5, 4, '#1E1B2E');
      fillTaperedCurve(ctx, 150, ly - 10, 144, ly + 16, 140, ly + 42, 4, 2, '#7E22CE');
    }
    fillOval(ctx, 78, 54 + dy, 40, 30, '#3B0764');
    fillOval(ctx, 78, 50 + dy, 24, 16, '#A855F7');
    fillOval(ctx, 78, 50 + dy, 10, 8, '#F5D0FE');
    fillOval(ctx, 78, 106 + dy, 31, 23, '#1E1B2E');
    fillOval(ctx, 56, 101 + dy, 5, 5, '#EF4444');
    fillOval(ctx, 68, 97 + dy, 4, 4, '#FACC15');
    fillOval(ctx, 78, 100 + dy, 6, 6, '#F43F5E');
    fillOval(ctx, 88, 97 + dy, 4, 4, '#FACC15');
    fillOval(ctx, 100, 101 + dy, 5, 5, '#EF4444');
    fillPoly(ctx, [[55, 124 + dy], [66, 124 + dy], [60, 150 + dy]], '#E2E8F0');
    fillPoly(ctx, [[90, 124 + dy], [101, 124 + dy], [96, 150 + dy]], '#E2E8F0');
  } else if (stage === 5) {
    // Stage 5: Abyssal Mermaid Queen — iridescent fin ribbons, coral-gold diadem & storm trident
    fillPoly(ctx, [[42, 144], [114, 144], [136, 178], [92, 168], [78, 180], [64, 168], [20, 178]], '#0F766E');
    fillOval(ctx, 78, 132, 34, 22, '#14B8A6');
    fillOval(ctx, 78, 66 + dy, 38, 34, '#1E3A8A');
    fillOval(ctx, 78, 40 + dy, 24, 18, '#E2E8F0');
    fillOval(ctx, 78, 82 + dy, 22, 26, '#0D9488');
    fillPoly(ctx, [[52, 24 + dy], [58, 2 + dy], [78, 14 + dy], [98, 2 + dy], [104, 24 + dy]], '#F43F5E');
    fillOval(ctx, 78, 11 + dy, 6, 8, GOLD);
    fillOval(ctx, 66, 39 + dy, 4, 3, '#38BDF8');
    fillOval(ctx, 90, 39 + dy, 4, 3, '#38BDF8');
    linePx(ctx, 130, 22 + dy + wShiftY, 130, 170 + dy + wShiftY * 0.3, 7, GOLD);
    fillTaperedCurve(ctx, 112, 22 + dy + wShiftY, 130, 28 + dy + wShiftY, 148, 22 + dy + wShiftY, 4, 4, GOLD);
    fillPoly(ctx, [[109, 22 + dy + wShiftY], [113, 2 + dy + wShiftY], [118, 22 + dy + wShiftY]], '#7DD3FC');
    fillPoly(ctx, [[126, 22 + dy + wShiftY], [130, 0 + dy + wShiftY], [134, 22 + dy + wShiftY]], '#E0F2FE');
    fillPoly(ctx, [[142, 22 + dy + wShiftY], [147, 2 + dy + wShiftY], [151, 22 + dy + wShiftY]], '#7DD3FC');
  } else if (stage === 6) {
    // Stage 6: Naga Serpent Sovereign (Manusia Ular) — coiled scales, wide cobra hood & venomous glaive
    fillTaperedCurve(ctx, 36, 172, 78, 138, 126, 166, 20, 13, '#14532D');
    fillTaperedCurve(ctx, 44, 168, 78, 142, 118, 162, 12, 8, '#22C55E');
    fillPoly(ctx, [[78, 8 + dy], [126, 38 + dy], [112, 74 + dy], [44, 74 + dy], [30, 38 + dy]], '#14532D');
    fillOval(ctx, 78, 42 + dy, 26, 20, '#4ADE80');
    fillOval(ctx, 65, 36 + dy, 5, 4, '#EF4444');
    fillOval(ctx, 91, 36 + dy, 5, 4, '#EF4444');
    fillOval(ctx, 78, 96 + dy, 30, 26, '#14532D');
    fillOval(ctx, 78, 94 + dy, 21, 17, '#D6B67E');
    linePx(ctx, 132, 20 + dy + wShiftY, 132, 152 + dy + wShiftY * 0.4, 6, '#78350F');
    fillPoly(ctx, [[128, 22 + dy + wShiftY], [144, 6 + dy + wShiftY], [148, 38 + dy + wShiftY], [130, 44 + dy + wShiftY]], '#4ADE80');
  } else if (stage === 7) {
    // Stage 7: Obsidian Magma Lizar — volcanic magma fissures, sweeping fire horns & blazing halberd
    fillTaperedCurve(ctx, 64, 28 + dy, 52, 14 + dy, 46, 2 + dy, 8, 2, '#F97316');
    fillTaperedCurve(ctx, 92, 28 + dy, 104, 14 + dy, 110, 2 + dy, 8, 2, '#F97316');
    fillOval(ctx, 78, 40 + dy, 34, 20, '#991B1B');
    fillOval(ctx, 66, 38 + dy, 5, 4, '#FACC15');
    fillOval(ctx, 92, 38 + dy, 5, 4, '#FACC15');
    fillOval(ctx, 78, 90 + dy, 38, 30, '#451A03');
    fillOval(ctx, 78, 90 + dy, 24, 20, '#EA580C');
    fillOval(ctx, 78, 90 + dy, 10, 12, '#FEF08A');
    fillTaperedCurve(ctx, 60, 118, 55 - stride, 148, 52 - stride, 178, 12, 9, '#9A3412');
    fillTaperedCurve(ctx, 96, 118 - dy * 0.5, 101 + stride, 148 - dy * 0.5, 104 + stride, 178, 12, 9, '#9A3412');
    linePx(ctx, 132, 14 + dy + wShiftY, 132, 166 + dy + wShiftY * 0.3, 8, '#451A03');
    fillOval(ctx, 132, 34 + dy + wShiftY, 18, 18, '#F97316');
    fillOval(ctx, 132, 34 + dy + wShiftY, 10, 10, '#FEF08A');
  } else if (stage === 8) {
    // Stage 8: Granite Titan Golem — monolithic faceted stone plates & amethyst crystal core
    fillPoly(ctx, [[50, 24 + dy], [106, 24 + dy], [116, 56 + dy], [40, 56 + dy]], '#334155');
    fillOval(ctx, 78, 40 + dy, 20, 6, pose === 'windup' ? '#FDE047' : '#C084FC');
    fillPoly(ctx, [[32, 60 + dy], [124, 60 + dy], [112, 130 + dy], [44, 130 + dy]], '#1E293B');
    fillPoly(ctx, [[78, 68 + dy], [96, 92 + dy], [78, 116 + dy], [60, 92 + dy]], '#A855F7');
    fillPoly(ctx, [[78, 76 + dy], [88, 92 + dy], [78, 108 + dy], [68, 92 + dy]], '#F5D0FE');
    fillPoly(ctx, [[6, 52 + dy + wShiftY], [34, 46 + dy + wShiftY], [36, 128 + dy + wShiftY * 0.5], [10, 138 + dy + wShiftY * 0.5]], '#475569');
    fillPoly(ctx, [[122, 46 + dy + wShiftY], [150, 52 + dy + wShiftY], [146, 138 + dy + wShiftY * 0.5], [120, 128 + dy + wShiftY * 0.5]], '#475569');
    fillTaperedCurve(ctx, 56, 128, 52 - stride * 0.5, 152, 52 - stride * 0.5, 178, 14, 11, '#334155');
    fillTaperedCurve(ctx, 100, 128 - dy * 0.5, 104 + stride * 0.5, 152 - dy * 0.5, 104 + stride * 0.5, 178, 14, 11, '#334155');
  } else if (stage === 9) {
    // Stage 9: Infernal Dragon — veined demon-dragon wings, sweeping golden horns & furnace core
    const wingLift = pose === 'windup' ? -14 : pose === 'attack' ? 16 : frame === 0 ? -4 : 14;
    fillPoly(ctx, [[48, 64], [2, 16 + wingLift], [10, 92 + wingLift], [44, 96]], '#DC2626');
    fillTaperedCurve(ctx, 48, 64, 24, 42 + wingLift, 4, 18 + wingLift, 3.5, 1, GOLD);
    fillPoly(ctx, [[108, 64], [154, 16 + wingLift], [146, 92 + wingLift], [112, 96]], '#DC2626');
    fillTaperedCurve(ctx, 108, 64, 132, 42 + wingLift, 152, 18 + wingLift, 3.5, 1, GOLD);
    fillTaperedCurve(ctx, 54, 28 + dy, 42, 14 + dy, 36, 1 + dy, 7, 2, GOLD);
    fillTaperedCurve(ctx, 102, 28 + dy, 114, 14 + dy, 120, 1 + dy, 7, 2, GOLD);
    fillOval(ctx, 78, 42 + dy, 28, 22, '#7F1D1D');
    fillOval(ctx, 66, 40 + dy, 6, 4, '#FEF08A');
    fillOval(ctx, 90, 40 + dy, 6, 4, '#FEF08A');
    fillOval(ctx, 78, 96 + dy, 36, 33, '#450A0A');
    fillOval(ctx, 78, 92 + dy, 16, 18, '#F97316');
    fillOval(ctx, 78, 92 + dy, 8, 10, '#FEF08A');
    fillTaperedCurve(ctx, 56, 128, 52 - stride, 154, 50 - stride, 180, 12, 9, '#7F1D1D');
    fillTaperedCurve(ctx, 100, 128 - dy * 0.5, 104 + stride, 154 - dy * 0.5, 106 + stride, 180, 12, 9, '#7F1D1D');
  } else {
    // Stage 10: Celestial GOD — radiant sacred halo, quad seraph wings & luminous astral spear
    fillOval(ctx, 78, 14 + dy, 34, 7, GOLD);
    const wingShift = pose === 'windup' ? -10 : pose === 'attack' ? 12 : frame === 0 ? -4 : 8;
    fillPoly(ctx, [[48, 66], [2, 28 + wingShift], [12, 96 - wingShift], [46, 100]], '#F8FAFC');
    fillPoly(ctx, [[108, 66], [154, 28 + wingShift], [144, 96 - wingShift], [110, 100]], '#F8FAFC');
    fillOval(ctx, 78, 40 + dy, 24, 20, '#F8FAFC');
    fillOval(ctx, 78, 40 + dy, 16, 14, '#1E1B4B');
    fillOval(ctx, 78, 34 + dy, 5, 5, GOLD);
    fillOval(ctx, 67, 45 + dy, 5, 3, '#C084FC');
    fillOval(ctx, 89, 45 + dy, 5, 3, '#C084FC');
    fillOval(ctx, 78, 98 + dy, 36, 36, '#312E81');
    fillOval(ctx, 78, 96 + dy, 26, 28, '#F8FAFC');
    fillOval(ctx, 78, 90 + dy, 12, 16, GOLD);
    fillTaperedCurve(ctx, 58, 132, 56 - stride * 0.5, 156, 54 - stride * 0.5, 180, 11, 8, '#1E1B4B');
    fillTaperedCurve(ctx, 98, 132 - dy * 0.5, 100 + stride * 0.5, 156 - dy * 0.5, 102 + stride * 0.5, 180, 11, 8, '#1E1B4B');
    linePx(ctx, 136, 14 + dy + wShiftY, 136, 162 + dy + wShiftY * 0.4, 8, GOLD);
    fillOval(ctx, 136, 12 + dy + wShiftY, 12, 12, '#FEF08A');
  }
}

export function getOneEyedBatSprite(
  frame: number = 0,
  hurtFlash = false,
  pose: EnemyAnimPose = 'idle'
): HTMLCanvasElement {
  const safeFrame = Math.max(0, Math.min(3, Math.floor(frame || 0)));
  const key = `boss_bat_ds_v4:${safeFrame}:${pose}:${hurtFlash ? '1' : '0'}`;
  const cached = spriteCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeOffscreen(104, 84);
  const flapWing = [9, 19, 31, 20][safeFrame];
  const wingY =
    pose === 'windup'
      ? Math.max(2, 6 - safeFrame)
      : pose === 'attack'
        ? 30 + (safeFrame % 2) * 4
        : pose === 'recover'
          ? 24 - safeFrame * 2
          : flapWing;
  const hoverDy = pose === 'idle' || pose === 'walk' ? [0, -2, 0, 2][safeFrame] : 0;
  fillPoly(ctx, [[36, 36 + hoverDy], [2, wingY], [8, wingY + 22], [22, wingY + 18], [34, 48 + hoverDy]], '#7F1D1D');
  fillPoly(ctx, [[68, 36 + hoverDy], [102, wingY], [96, wingY + 22], [82, wingY + 18], [70, 48 + hoverDy]], '#7F1D1D');
  fillTaperedCurve(ctx, 36, 36 + hoverDy, 20, wingY + 8, 5, wingY + 3, 2, 1, pose === 'windup' ? '#FDE047' : '#F43F5E');
  fillTaperedCurve(ctx, 68, 36 + hoverDy, 84, wingY + 8, 99, wingY + 3, 2, 1, pose === 'windup' ? '#FDE047' : '#F43F5E');
  fillOval(ctx, 52, 39 + hoverDy, 18, 21, '#3B0764');
  fillOval(ctx, 52, 36 + hoverDy, pose === 'windup' ? 13 : 11, 8, '#F8FAFC');
  fillOval(ctx, 52, 36 + hoverDy, pose === 'windup' ? 7 : 6, 5, '#EF4444');
  px(ctx, 50, 34 + hoverDy, 4, 4, '#FEF08A');
  px(ctx, 43, 50 + hoverDy, 5, 8, '#F8FAFC');
  px(ctx, 56, 50 + hoverDy, 5, 8, '#F8FAFC');

  applyPixelOutline(canvas, '#0B0A12');
  if (hurtFlash) {
    applySoftHurtTint(ctx, canvas.width, canvas.height);
  }
  spriteCache.set(key, canvas);
  return canvas;
}

/**
 * Lobby NPC: Pedagang Senjata (Weapon Shop Merchant) — placed on the right near Portal!
 */
export function getWeaponNpcSprite(frame: 0 | 1): HTMLCanvasElement {
  const key = `lobby_weapon_npc_profile_v2:${frame}`;
  const cached = spriteCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeOffscreen(92, 118);
  const bob = frame === 1 ? 1 : 0;

  // Compact Wooden Weapon Pack & Hanging Rack behind his back (left side, flush y=118)
  px(ctx, 10, 48, 22, 6, '#5C3A21');
  px(ctx, 14, 54, 5, 64, '#451A03');
  linePx(ctx, 12, 34, 24, 62, 3, '#A855F7');
  px(ctx, 9, 32, 7, 4, '#FACC15');
  fillOval(ctx, 22, 46, 5, 5, '#F97316');

  // Traveling Cloak & Merchant Pack behind shoulder (left side)
  fillPoly(
    ctx,
    [
      [28, 46 + bob],
      [44, 46 + bob],
      [34, 96 + bob],
      [20, 92 + bob],
    ],
    '#431407'
  );

  // Merchant Head in 3/4 Profile Facing RIGHT (+X), Bandana & Brass Goggles
  fillOval(ctx, 49, 34 + bob, 12, 12, '#F3D2BD');
  fillOval(ctx, 47, 24 + bob, 14, 7, '#9A3412');
  // Brass goggles angled rightward
  px(ctx, 43, 21 + bob, 8, 6, '#FACC15');
  px(ctx, 53, 21 + bob, 7, 5, '#FACC15');
  px(ctx, 45, 22 + bob, 4, 4, '#38BDF8');
  px(ctx, 54, 22 + bob, 4, 3, '#38BDF8');
  // Eyes & nose ridge looking right
  px(ctx, 49, 33 + bob, 3, 3, '#1E1B18');
  px(ctx, 57, 33 + bob, 2, 3, '#1E1B18');
  px(ctx, 59, 36 + bob, 3, 3, '#E2B49A');
  // Swept beard pointing forward-right
  fillPoly(
    ctx,
    [
      [42, 41 + bob],
      [60, 40 + bob],
      [63, 47 + bob],
      [45, 48 + bob],
    ],
    '#64748B'
  );

  // Tunic, Leather Apron & Gold Merchant Sash
  fillPoly(
    ctx,
    [
      [34, 47 + bob],
      [60, 47 + bob],
      [63, 91 + bob],
      [31, 91 + bob],
    ],
    '#7C2D12'
  );
  px(ctx, 40, 52 + bob, 20, 35, '#334155');
  px(ctx, 34, 66 + bob, 28, 5, '#FACC15');
  px(ctx, 51, 65 + bob, 7, 7, '#F97316');

  // Boots firmly grounded at y=118 (stride angled right)
  px(ctx, 35, 91, 9, 27, '#1E1B18');
  px(ctx, 49, 91, 10, 27, '#1E1B18');
  px(ctx, 56, 112, 5, 6, '#332C26');

  // Welcoming Merchant Arm & Glowing Weapon Appraisal Lantern extended RIGHT (+X)
  fillTaperedCurve(ctx, 56, 54 + bob, 66, 62 + bob, 74, 58 + bob, 6, 4, '#9A3412');
  px(ctx, 72, 55 + bob, 6, 6, '#F3D2BD');
  // Merchant Forge Hammer held forward-right
  px(ctx, 73, 52 + bob, 4, 24, '#78350F');
  px(ctx, 68, 45 + bob, 14, 8, '#94A3B8');
  px(ctx, 72, 47 + bob, 6, 4, '#FDE047');

  applyPixelOutline(canvas, '#100C18');
  spriteCache.set(key, canvas);
  return canvas;
}

/**
 * Monumental Dark-Fantasy Lady Justice Sanctuary Statue (Patung Dewi Keadilan)
 * Loaded from image_ecc57947.png with 4-edge BFS white background removal & opaque bounding crop.
 */
const GACHA_STATUE_IMAGE_PATH = './assets/aistudio/image_ecc57947.png';
let gachaStatueImg: HTMLImageElement | null = null;
let gachaStatueProcessed: HTMLCanvasElement | null = null;
let gachaStatueStarted = false;
const gachaStatueReadyListeners = new Set<() => void>();

function notifyGachaStatueReady(): void {
  for (const cb of gachaStatueReadyListeners) {
    try {
      cb();
    } catch {
      // Ignore disposed callback races
    }
  }
}

function buildCroppedLadyJusticeStatue(img: HTMLImageElement): HTMLCanvasElement | null {
  try {
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) {
      return null;
    }
    const [rawCanvas, rawCtx] = makeOffscreen(w, h);
    if (!rawCtx || !safeDrawImage(rawCtx, img, 0, 0)) {
      return null;
    }
    const imgData = rawCtx.getImageData(0, 0, w, h);
    const data = imgData.data;

    // 4-edge BFS flood-fill to strip solid/near-white background without harming bright gold/pearl interior pixels
    const total = w * h;
    const visited = new Uint8Array(total);
    const queue = new Int32Array(total);
    let head = 0;
    let tail = 0;

    const isBgCandidate = (idx: number): boolean => {
      const p = idx * 4;
      const a = data[p + 3];
      if (a <= 12) return true;
      const r = data[p];
      const g = data[p + 1];
      const b = data[p + 2];
      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      return minC >= 228 && maxC - minC <= 22;
    };

    const enqueueIfBg = (x: number, y: number) => {
      const idx = y * w + x;
      if (visited[idx]) return;
      if (!isBgCandidate(idx)) return;
      visited[idx] = 1;
      queue[tail++] = idx;
    };

    for (let x = 0; x < w; x++) {
      enqueueIfBg(x, 0);
      enqueueIfBg(x, h - 1);
    }
    for (let y = 1; y < h - 1; y++) {
      enqueueIfBg(0, y);
      enqueueIfBg(w - 1, y);
    }

    while (head < tail) {
      const idx = queue[head++];
      data[idx * 4 + 3] = 0;
      const x = idx % w;
      const y = (idx - x) / w;
      if (x > 0) enqueueIfBg(x - 1, y);
      if (x + 1 < w) enqueueIfBg(x + 1, y);
      if (y > 0) enqueueIfBg(x, y - 1);
      if (y + 1 < h) enqueueIfBg(x, y + 1);
    }

    // Also clear enclosed interior white background pockets (between scales, arms, robes, and sword)
    const pocketVisited = new Uint8Array(total);
    const compQueue = new Int32Array(total);
    for (let startIdx = 0; startIdx < total; startIdx++) {
      if (visited[startIdx] || pocketVisited[startIdx]) continue;
      if (!isBgCandidate(startIdx)) continue;
      let cHead = 0;
      let cTail = 0;
      pocketVisited[startIdx] = 1;
      compQueue[cTail++] = startIdx;
      while (cHead < cTail) {
        const idx = compQueue[cHead++];
        const x = idx % w;
        const y = (idx - x) / w;
        const neighbors = [
          x > 0 ? idx - 1 : -1,
          x + 1 < w ? idx + 1 : -1,
          y > 0 ? idx - w : -1,
          y + 1 < h ? idx + w : -1,
        ];
        for (let k = 0; k < 4; k++) {
          const nIdx = neighbors[k];
          if (nIdx >= 0 && !visited[nIdx] && !pocketVisited[nIdx] && isBgCandidate(nIdx)) {
            pocketVisited[nIdx] = 1;
            compQueue[cTail++] = nIdx;
          }
        }
      }
      if (cTail >= 8) {
        for (let i = 0; i < cTail; i++) {
          const pIdx = compQueue[i];
          visited[pIdx] = 1;
          data[pIdx * 4 + 3] = 0;
        }
      }
    }

    // Gentle 1px anti-halo fringe trim on opaque pixels bordering cleared background
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const idx = y * w + x;
        if (visited[idx]) continue;
        const touchesBg =
          visited[idx - 1] || visited[idx + 1] || visited[idx - w] || visited[idx + w];
        if (!touchesBg) continue;
        const p = idx * 4;
        const r = data[p];
        const g = data[p + 1];
        const b = data[p + 2];
        const minC = Math.min(r, g, b);
        const maxC = Math.max(r, g, b);
        if (minC >= 205 && maxC - minC <= 26) {
          data[p + 3] = minC >= 222 ? 0 : 96;
        }
      }
    }

    rawCtx.putImageData(imgData, 0, 0);

    // Scan tight opaque bounding box so the pedestal rests cleanly at bottom y = height
    let minX = w;
    let minY = h;
    let maxX = -1;
    let maxY = -1;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const a = data[(y * w + x) * 4 + 3];
        if (a > 16) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }

    if (maxX < minX || maxY < minY) {
      return rawCanvas;
    }

    const cropW = maxX - minX + 1;
    const cropH = maxY - minY + 1;
    const targetH = 310;
    const targetW = Math.max(64, Math.round((cropW / cropH) * targetH));
    const [outCanvas, outCtx] = makeOffscreen(targetW, targetH);
    outCtx.imageSmoothingEnabled = false;
    safeDrawImageSliced(outCtx, rawCanvas, minX, minY, cropW, cropH, 0, 0, targetW, targetH);
    return outCanvas;
  } catch {
    return null;
  }
}

function preloadGachaStatueImage(): void {
  if (gachaStatueStarted || typeof Image === 'undefined' || typeof document === 'undefined') return;
  gachaStatueStarted = true;
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    if (img.naturalWidth > 0 && img.naturalHeight > 0) {
      gachaStatueProcessed = buildCroppedLadyJusticeStatue(img);
      notifyGachaStatueReady();
    }
  };
  img.onerror = () => {
    gachaStatueProcessed = null;
    notifyGachaStatueReady();
  };
  img.src = GACHA_STATUE_IMAGE_PATH;
  gachaStatueImg = img;
}

export function subscribeGachaStatueReady(cb: () => void): () => void {
  gachaStatueReadyListeners.add(cb);
  preloadGachaStatueImage();
  if (gachaStatueProcessed) {
    cb();
  }
  return () => {
    gachaStatueReadyListeners.delete(cb);
  };
}

export function getGachaStatueSprite(frame: 0 | 1): HTMLCanvasElement {
  preloadGachaStatueImage();
  if (gachaStatueProcessed) {
    return gachaStatueProcessed;
  }
  if (gachaStatueImg && gachaStatueImg.complete && gachaStatueImg.naturalWidth > 0) {
    gachaStatueProcessed = buildCroppedLadyJusticeStatue(gachaStatueImg);
    if (gachaStatueProcessed) {
      return gachaStatueProcessed;
    }
  }

  const key = `lobby_gacha_statue_goddess_v3:${frame}`;
  const cached = spriteCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeOffscreen(220, 320);
  const pulse = frame === 1 ? -3 : 0;

  // 1. Ornate 3-Tier Carved Obsidian & Gold Relief Pedestal (flush to bottom y=320)
  fillPoly(ctx, [[12, 320], [20, 286], [200, 286], [208, 320]], '#141722');
  px(ctx, 20, 286, 180, 5, '#3A4159');
  px(ctx, 26, 260, 168, 26, '#1E2233');
  px(ctx, 30, 260, 160, 4, '#525C7D');
  px(ctx, 42, 238, 136, 22, '#2B3147');
  px(ctx, 46, 238, 128, 4, '#707CA3');
  // Sculpted gold trim arches & corner buttresses
  px(ctx, 46, 243, 128, 4, '#EAB308');
  px(ctx, 30, 289, 160, 3, '#A16207');
  fillPoly(ctx, [[16, 288], [32, 264], [38, 318], [16, 318]], '#252B3D');
  fillPoly(ctx, [[204, 288], [188, 264], [182, 318], [204, 318]], '#252B3D');
  px(ctx, 24, 294, 4, 18, '#D4AF37');
  px(ctx, 192, 294, 4, 18, '#D4AF37');
  // Central Faceted Astral Summon Seal
  fillPoly(ctx, [[110, 255], [136, 272], [110, 289], [84, 272]], '#170B2B');
  fillPoly(ctx, [[110, 260], [129, 272], [110, 284], [91, 272]], '#9333EA');
  fillPoly(ctx, [[110, 264], [122, 272], [110, 280], [98, 272]], '#E9D5FF');
  px(ctx, 108, 270, 4, 4, '#FFFFFF');
  // Ancient moss weathering
  px(ctx, 22, 312, 20, 6, '#1B3A2A');
  px(ctx, 174, 284, 18, 5, '#1B3A2A');

  // 2. Intricate Geometric Celestial Astral Ring Halo behind Statue
  fillOval(ctx, 110, 74, 46, 46, '#78350F');
  fillOval(ctx, 110, 74, 42, 42, '#FACC15');
  fillOval(ctx, 110, 74, 35, 35, '#171926');
  fillOval(ctx, 110, 74, 28, 28, '#2D2047');
  fillOval(ctx, 110, 74, 24, 24, '#12131E');
  // Cardinal gold crown spires on halo
  fillPoly(ctx, [[105, 29], [110, 12], [115, 29]], '#FDE047');
  fillPoly(ctx, [[64, 69], [48, 74], [64, 79]], '#FDE047');
  fillPoly(ctx, [[156, 69], [172, 74], [156, 79]], '#FDE047');
  px(ctx, 78, 38, 4, 4, '#A855F7');
  px(ctx, 138, 38, 4, 4, '#A855F7');

  // 3. Sweeping Layered Sanctuary Angel Wings with Gold Filigree Ribs
  for (const side of [-1, 1] as const) {
    const xBase = 110 + side * 20;
    fillPoly(
      ctx,
      [
        [xBase, 130],
        [110 + side * 98, 56],
        [110 + side * 102, 124],
        [110 + side * 86, 182],
        [110 + side * 46, 202],
        [xBase + side * 4, 196],
      ],
      '#283044'
    );
    fillPoly(
      ctx,
      [
        [xBase, 134],
        [110 + side * 88, 72],
        [110 + side * 90, 124],
        [110 + side * 74, 170],
        [110 + side * 42, 188],
      ],
      '#3F4A66'
    );
    fillPoly(
      ctx,
      [
        [xBase, 140],
        [110 + side * 72, 92],
        [110 + side * 72, 132],
        [110 + side * 56, 164],
      ],
      '#64748B'
    );
    for (let f = 0; f < 5; f++) {
      linePx(ctx, xBase + side * 4, 136 + f * 9, 110 + side * (94 - f * 7), 80 + f * 19, 2, f === 0 ? '#D4AF37' : '#94A3B8');
    }
  }

  // 4. Sculpted Draped Sanctuary Priestess Robes with Gold Trim & Mantle
  fillPoly(ctx, [[80, 102], [140, 102], [160, 238], [60, 238]], '#334155');
  fillPoly(ctx, [[86, 106], [134, 106], [148, 236], [72, 236]], '#475569');
  fillPoly(ctx, [[94, 110], [126, 110], [136, 234], [84, 234]], '#94A3B8');
  linePx(ctx, 96, 130, 84, 232, 3, '#CBD5E1');
  linePx(ctx, 110, 138, 110, 234, 3, '#E2E8F0');
  linePx(ctx, 124, 130, 136, 232, 3, '#CBD5E1');
  px(ctx, 84, 158, 52, 7, '#CA8A04');
  px(ctx, 88, 160, 44, 3, '#FDE047');
  px(ctx, 64, 230, 92, 6, '#B45309');
  px(ctx, 68, 232, 84, 2, '#FACC15');

  // 5. Veiled Hooded Goddess Visage & Gold Diadem
  fillPoly(ctx, [[86, 58], [134, 58], [144, 114], [76, 114]], '#475569');
  fillOval(ctx, 110, 74, 20, 22, '#94A3B8');
  fillOval(ctx, 110, 76, 15, 17, '#CBD5E1');
  px(ctx, 98, 76, 7, 3, '#475569');
  px(ctx, 115, 76, 7, 3, '#475569');
  px(ctx, 107, 83, 6, 2, '#64748B');
  fillPoly(ctx, [[91, 60], [110, 48], [129, 60], [124, 65], [96, 65]], '#FACC15');
  fillOval(ctx, 110, 56, 4, 5, '#A855F7');

  // 6. Clasped Hands Cradling Swirling Faceted Cosmic Wish Crystal + Orbiting Shards
  fillTaperedCurve(ctx, 84, 114, 84, 138, 104, 138, 7, 5, '#CBD5E1');
  fillTaperedCurve(ctx, 136, 114, 136, 138, 116, 138, 7, 5, '#CBD5E1');
  fillOval(ctx, 110, 134, 8, 12, '#E2E8F0');

  // Faceted diamond wish crystal core
  fillPoly(
    ctx,
    [
      [110, 86 + pulse],
      [124, 106 + pulse],
      [110, 126 + pulse],
      [96, 106 + pulse],
    ],
    '#7E22CE'
  );
  fillPoly(
    ctx,
    [
      [110, 91 + pulse],
      [120, 106 + pulse],
      [110, 121 + pulse],
      [100, 106 + pulse],
    ],
    '#C084FC'
  );
  fillPoly(
    ctx,
    [
      [110, 96 + pulse],
      [115, 106 + pulse],
      [110, 116 + pulse],
      [105, 106 + pulse],
    ],
    '#F5D0FE'
  );
  px(ctx, 108, 104 + pulse, 4, 4, '#FFFFFF');
  // Floating crystal shards & star rays
  px(ctx, 85, 98 + pulse, 4, 6, '#38BDF8');
  px(ctx, 131, 98 + pulse, 4, 6, '#38BDF8');
  px(ctx, 109, 77 + pulse, 2, 7, '#FDE047');
  px(ctx, 90, 105 + pulse, 5, 2, '#E9D5FF');
  px(ctx, 125, 105 + pulse, 5, 2, '#E9D5FF');

  applyPixelOutline(canvas, '#0D0E16');
  spriteCache.set(key, canvas);
  return canvas;
}

export function getTrainingDummySprite(hitShake: boolean): HTMLCanvasElement {
  const key = `lobby_dummy_uhd3:${hitShake ? '1' : '0'}`;
  const cached = spriteCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeOffscreen(64, 96);
  const sx = hitShake ? 3 : 0;
  // Heavy iron-bound timber base & crossbeam
  px(ctx, 16, 88, 32, 8, '#3B2314');
  px(ctx, 18, 88, 28, 3, '#5C3A21');
  px(ctx, 28, 42, 8, 48, '#52321C');
  px(ctx, 30, 44, 3, 44, '#6E462A');
  fillTaperedCurve(ctx, 8 + sx, 49, 32 + sx, 48, 56 + sx, 49, 4, 4, '#784A2A');
  px(ctx, 6 + sx, 46, 5, 6, '#92400E');
  px(ctx, 53 + sx, 46, 5, 6, '#92400E');

  // Woven Straw Conical Hat with bamboo shading
  fillPoly(
    ctx,
    [
      [8 + sx, 24],
      [32 + sx, 7],
      [56 + sx, 24],
    ],
    '#B45309'
  );
  fillPoly(
    ctx,
    [
      [14 + sx, 22],
      [32 + sx, 9],
      [50 + sx, 22],
    ],
    '#D97706'
  );
  fillPoly(
    ctx,
    [
      [22 + sx, 20],
      [32 + sx, 11],
      [42 + sx, 20],
    ],
    '#F59E0B'
  );

  // Stitched burlap head
  fillOval(ctx, 32 + sx, 33, 10, 10, '#C29B6C');
  fillOval(ctx, 31 + sx, 32, 7, 7, '#DFBE92');
  px(ctx, 26 + sx, 30, 3, 3, '#1E1B18');
  px(ctx, 35 + sx, 30, 3, 3, '#1E1B18');
  px(ctx, 27 + sx, 37, 10, 2, '#78350F');

  // Armored straw torso + bullseye target
  fillPoly(
    ctx,
    [
      [19 + sx, 42],
      [45 + sx, 42],
      [47 + sx, 74],
      [17 + sx, 74],
    ],
    '#9A7245'
  );
  px(ctx, 21 + sx, 44, 22, 26, '#B88D5B');
  px(ctx, 19 + sx, 62, 26, 4, '#78350F'); // rope belt
  fillOval(ctx, 32 + sx, 53, 8, 8, '#DC2626');
  fillOval(ctx, 32 + sx, 53, 5, 5, '#F8FAFC');
  fillOval(ctx, 32 + sx, 53, 2, 2, '#DC2626');

  applyPixelOutline(canvas, '#140F0B');
  spriteCache.set(key, canvas);
  return canvas;
}

export function getEnchantAltarSprite(frame: 0 | 1): HTMLCanvasElement {
  const key = `lobby_enchant_altar_uhd2:${frame}`;
  const cached = spriteCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeOffscreen(88, 96);
  // Beveled stone altar base with gold rune trim
  px(ctx, 10, 74, 68, 22, '#1A1D2B');
  px(ctx, 12, 74, 64, 4, '#333952');
  px(ctx, 16, 60, 56, 14, '#262B3D');
  px(ctx, 22, 42, 44, 18, '#3B425E');
  px(ctx, 14, 35, 60, 9, '#576185');
  px(ctx, 16, 35, 56, 3, '#94A3B8');
  px(ctx, 26, 38, 36, 4, '#38BDF8');
  px(ctx, 34, 48, 20, 8, '#0EA5E9');
  px(ctx, 38, 50, 12, 4, '#E0F2FE');

  // Floating faceted arcane prism
  const cy = frame === 0 ? 11 : 7;
  fillPoly(
    ctx,
    [
      [44, cy - 2],
      [54, cy + 12],
      [44, cy + 26],
      [34, cy + 12],
    ],
    '#0284C7'
  );
  fillPoly(
    ctx,
    [
      [44, cy],
      [50, cy + 12],
      [44, cy + 22],
      [38, cy + 12],
    ],
    '#38BDF8'
  );
  fillOval(ctx, 44, cy + 11, 3, 6, '#F0F9FF');

  applyPixelOutline(canvas, '#0D111A');
  spriteCache.set(key, canvas);
  return canvas;
}

/**
 * Dark Fantasy Gothic Carved Stone Archway — Enchant Portal (104x152 pixels, grounded flush at y=152)
 */
export function getEnchantPortalSprite(frame: 0 | 1): HTMLCanvasElement {
  const key = `enchant_portal_fantasy_v3:${frame}`;
  const cached = spriteCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeOffscreen(104, 152);
  // Sculpted Gothic Pointed Stone Archway Outer Silhouette (no boxy rectangle frame!)
  fillPoly(
    ctx,
    [
      [52, 2],
      [76, 16],
      [91, 42],
      [96, 138],
      [102, 144],
      [102, 152],
      [2, 152],
      [2, 144],
      [8, 138],
      [13, 42],
      [28, 16],
    ],
    '#1A2133'
  );
  // Inner carved basalt arch bevel
  fillPoly(
    ctx,
    [
      [52, 8],
      [72, 20],
      [85, 44],
      [89, 138],
      [15, 138],
      [19, 44],
      [32, 20],
    ],
    '#2C3652'
  );
  // Stepped weathered sanctuary plinth anchored at y=152
  fillPoly(ctx, [[4, 143], [100, 143], [102, 152], [2, 152]], '#171C2B');
  fillPoly(ctx, [[8, 137], [96, 137], [99, 143], [5, 143]], '#394566');
  px(ctx, 14, 139, 16, 3, '#1E3A2F');
  px(ctx, 74, 145, 14, 3, '#1E3A2F');
  px(ctx, 42, 140, 20, 4, '#38BDF8');

  // Carved Pointed Portal Aperture Void
  fillPoly(
    ctx,
    [
      [52, 21],
      [67, 32],
      [76, 52],
      [77, 137],
      [27, 137],
      [28, 52],
      [37, 32],
    ],
    '#070B14'
  );

  // Swirling Mystical Azure-Gold Portal Core
  fillOval(ctx, 52, 84, 23, 52, '#075985');
  fillOval(ctx, 52, 84, 18, 44, '#0284C7');
  fillOval(ctx, 52, 84, 13, 34, '#38BDF8');
  fillTaperedCurve(ctx, 35, 96, 48, 62 + (frame === 1 ? -4 : 3), 68, 72, 3, 1, '#BAE6FD');
  fillTaperedCurve(ctx, 68, 102, 54, 114 - (frame === 1 ? -4 : 3), 38, 86, 3, 1, '#7DD3FC');
  fillOval(ctx, 52, frame === 0 ? 82 : 86, 8, 22, '#E0F2FE');
  fillOval(ctx, 52, frame === 0 ? 84 : 80, 4, 11, '#FEF9C3');

  // Sculpted keystone sigil & weathered arch runes
  fillPoly(ctx, [[52, 2], [59, 12], [52, 21], [45, 12]], '#D4AF37');
  fillOval(ctx, 52, 11, 3, 4, '#FEF08A');
  px(ctx, 16, 70, 5, 10, '#38BDF8');
  px(ctx, 83, 70, 5, 10, '#38BDF8');
  px(ctx, 15, 96, 4, 7, '#818CF8');
  px(ctx, 85, 96, 4, 7, '#818CF8');

  applyPixelOutline(canvas, '#090D16');
  spriteCache.set(key, canvas);
  return canvas;
}

/**
 * Dark Fantasy Gothic Carved Stone Archway — Stage / Return Portal (104x152 pixels, grounded flush at y=152)
 */
export function getPortalSprite(frame: 0 | 1): HTMLCanvasElement {
  const key = `portal_fantasy_v3:${frame}`;
  const cached = spriteCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeOffscreen(104, 152);
  // Sculpted Gothic Pointed Stone Archway Outer Silhouette (no boxy Minecraft blocks)
  fillPoly(
    ctx,
    [
      [52, 2],
      [76, 16],
      [91, 42],
      [96, 138],
      [102, 144],
      [102, 152],
      [2, 152],
      [2, 144],
      [8, 138],
      [13, 42],
      [28, 16],
    ],
    '#1C172B'
  );
  // Chiseled dark-granite arch masonry & weathered stone ribs
  fillPoly(
    ctx,
    [
      [52, 8],
      [72, 20],
      [85, 44],
      [89, 138],
      [15, 138],
      [19, 44],
      [32, 20],
    ],
    '#302847'
  );
  fillTaperedCurve(ctx, 18, 136, 19, 42, 52, 10, 4, 2, '#4A3F6E');
  fillTaperedCurve(ctx, 86, 136, 85, 42, 52, 10, 4, 2, '#4A3F6E');

  // Stepped cracked runic base anchored cleanly at y=152
  fillPoly(ctx, [[4, 143], [100, 143], [102, 152], [2, 152]], '#171324');
  fillPoly(ctx, [[8, 137], [96, 137], [99, 143], [5, 143]], '#3F355C');
  px(ctx, 18, 139, 14, 3, '#1E3A2A');
  px(ctx, 72, 145, 15, 3, '#1E3A2A');
  px(ctx, 41, 140, 22, 4, '#C084FC');

  // Deep Gothic Pointed Portal Aperture
  fillPoly(
    ctx,
    [
      [52, 21],
      [67, 32],
      [76, 52],
      [77, 137],
      [27, 137],
      [28, 52],
      [37, 32],
    ],
    '#080510'
  );

  // Swirling Abyssal-Violet & Crimson-Spark Vortex Core
  fillOval(ctx, 52, 84, 23, 52, '#3B0764');
  fillOval(ctx, 52, 84, 18, 44, '#6B21A8');
  fillOval(ctx, 52, 84, 13, 34, '#A855F7');
  fillTaperedCurve(ctx, 35, 98, 49, 60 + (frame === 1 ? -4 : 4), 68, 74, 3, 1, '#F5D0FE');
  fillTaperedCurve(ctx, 68, 100, 52, 114 - (frame === 1 ? -4 : 4), 38, 84, 3, 1, '#E879F9');
  fillOval(ctx, 52, frame === 0 ? 82 : 86, 8, 22, '#F3E8FF');
  fillOval(ctx, 52, frame === 0 ? 84 : 80, 4, 11, '#FFFFFF');

  // Crown rune keystone & glowing side carved runes
  fillPoly(ctx, [[52, 2], [59, 12], [52, 21], [45, 12]], '#D4AF37');
  fillOval(ctx, 52, 11, 3, 4, '#F5D0FE');
  px(ctx, 16, 68, 5, 11, '#A855F7');
  px(ctx, 83, 68, 5, 11, '#A855F7');
  px(ctx, 15, 95, 4, 8, '#F43F5E');
  px(ctx, 85, 95, 4, 8, '#F43F5E');

  applyPixelOutline(canvas, '#0A0712');
  spriteCache.set(key, canvas);
  return canvas;
}

/**
 * Dark Fantasy 16-bit Carved Stone Temple Exit Archway leading out under twilight sky (108x160 pixels, anchored y=160)
 */
export function getTempleExitSprite(frame: 0 | 1): HTMLCanvasElement {
  const key = `temple_exit_gate_v1:${frame}`;
  const cached = spriteCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeOffscreen(108, 160);

  // Exterior twilight sky & misty mountain/forest horizon seen beyond the temple exit
  fillPoly(
    ctx,
    [
      [20, 148],
      [20, 48],
      [34, 24],
      [54, 14],
      [74, 24],
      [88, 48],
      [88, 148],
    ],
    '#0B132B'
  );
  // Subtle moonlit sky gradient bands & distant twilight mist
  px(ctx, 24, 34, 60, 32, '#162447');
  px(ctx, 22, 66, 64, 36, '#1F3460');
  px(ctx, 22, 102, 64, 42, '#2B4570');
  // Distant crescent moon & stars outside the temple
  fillOval(ctx, 64, 46, 9, 9, '#FEF9C3');
  fillOval(ctx, 67, 44, 7, 7, '#162447');
  px(ctx, 36, 38, 2, 2, '#E0F2FE');
  px(ctx, 48, 52, 2, 2, '#FEF08A');
  px(ctx, 73, 62, 2, 2, '#E0F2FE');
  // Distant jagged pines/ruins silhouette & ground mist
  fillPoly(ctx, [[22, 146], [22, 122], [32, 108], [42, 126], [56, 114], [70, 128], [86, 118], [86, 146]], '#0F172A');
  px(ctx, 22, 136, 64, 10, '#334155');

  // Heavy Carved Sandstone & Basalt Temple Gate Archway
  fillPoly(
    ctx,
    [
      [54, 4],
      [79, 16],
      [96, 44],
      [100, 148],
      [105, 152],
      [105, 160],
      [84, 160],
      [84, 52],
      [71, 28],
      [54, 18],
      [37, 28],
      [24, 52],
      [24, 160],
      [3, 160],
      [3, 152],
      [8, 148],
      [12, 44],
      [29, 16],
    ],
    '#232033'
  );
  // Inner carved highlights & gilded rune trim
  fillPoly(ctx, [[10, 148], [14, 46], [29, 20], [34, 24], [22, 50], [21, 148]], '#3D3759');
  fillPoly(ctx, [[98, 148], [94, 46], [79, 20], [74, 24], [86, 50], [87, 148]], '#3D3759');
  // Threshold stepped flagstones anchored at y=160
  px(ctx, 18, 146, 72, 7, '#475569');
  px(ctx, 10, 153, 88, 7, '#2E3448');
  px(ctx, 24, 147, 60, 2, '#94A3B8');

  // Open heavy iron-strapped timber temple doors swung outward inside jambs
  px(ctx, 21, 56, 7, 90, '#3F2718');
  px(ctx, 80, 56, 7, 90, '#3F2718');
  px(ctx, 21, 72, 7, 4, '#B09567');
  px(ctx, 21, 114, 7, 4, '#B09567');
  px(ctx, 80, 72, 7, 4, '#B09567');
  px(ctx, 80, 114, 7, 4, '#B09567');

  // Keystone emblem & mossy weathered stones
  fillPoly(ctx, [[54, 4], [61, 13], [54, 22], [47, 13]], '#D4AF37');
  px(ctx, 52, 11, 4, 4, '#FEF08A');
  px(ctx, 12, 142, 12, 4, '#1E3A2A');
  px(ctx, 84, 138, 12, 4, '#1E3A2A');

  // Warm iron wall lanterns flanking the exit arch
  const glowR = frame === 1 ? '#FEF08A' : '#FACC15';
  px(ctx, 8, 74, 8, 12, '#475569');
  px(ctx, 10, 77, 4, 7, '#EA580C');
  px(ctx, 11, 78, 2, 4, glowR);
  px(ctx, 92, 74, 8, 12, '#475569');
  px(ctx, 94, 77, 4, 7, '#EA580C');
  px(ctx, 95, 78, 2, 4, glowR);

  applyPixelOutline(canvas, '#090910');
  spriteCache.set(key, canvas);
  return canvas;
}

export function getChestSprite(opened: boolean): HTMLCanvasElement {
  const key = `chest_uhd2:${opened ? 'open' : 'closed'}`;
  const cached = spriteCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeOffscreen(56, 48);
  px(ctx, 6, 22, 44, 24, '#181524');
  px(ctx, 8, 25, 40, 18, '#28213D');
  px(ctx, 6, 22, 44, 4, '#D4AF37');
  px(ctx, 6, 42, 44, 4, '#A16207');
  px(ctx, 10, 26, 6, 16, '#8A7656');
  px(ctx, 40, 26, 6, 16, '#8A7656');
  px(ctx, 23, 24, 10, 10, '#FACC15');
  px(ctx, 26, 26, 4, 6, '#FEF08A');
  if (!opened) {
    px(ctx, 4, 10, 48, 13, '#2E2842');
    px(ctx, 6, 12, 44, 7, '#453C63');
    px(ctx, 4, 10, 48, 4, '#FACC15');
    px(ctx, 24, 14, 8, 8, '#A855F7');
    px(ctx, 26, 16, 4, 4, '#F3E8FF');
  } else {
    px(ctx, 4, 2, 48, 9, '#2E2842');
    px(ctx, 4, 2, 48, 3, '#D4AF37');
    px(ctx, 10, 12, 36, 10, '#A855F7');
    px(ctx, 17, 14, 22, 6, '#F5E8FF');
  }

  spriteCache.set(key, canvas);
  return canvas;
}

export function getOrangeChestSprite(opened: boolean): HTMLCanvasElement {
  const key = `orange_chest_uhd2:${opened ? 'open' : 'closed'}`;
  const cached = spriteCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeOffscreen(56, 48);
  px(ctx, 6, 22, 44, 24, '#431407');
  px(ctx, 8, 25, 40, 18, '#C2410C');
  px(ctx, 12, 28, 32, 12, '#EA580C');
  px(ctx, 6, 22, 44, 4, '#FACC15');
  px(ctx, 6, 42, 44, 4, '#B45309');
  px(ctx, 11, 26, 6, 16, '#D97706');
  px(ctx, 39, 26, 6, 16, '#D97706');
  px(ctx, 23, 24, 10, 10, '#FDE047');
  px(ctx, 26, 26, 4, 6, '#FFFFFF');
  if (!opened) {
    px(ctx, 4, 10, 48, 13, '#EA580C');
    px(ctx, 6, 12, 44, 8, '#FB923C');
    px(ctx, 4, 10, 48, 4, '#FACC15');
    px(ctx, 23, 14, 10, 8, '#FEF08A');
    px(ctx, 25, 16, 6, 4, '#FFFFFF');
  } else {
    px(ctx, 4, 2, 48, 9, '#9A3412');
    px(ctx, 4, 2, 48, 3, '#FACC15');
    px(ctx, 10, 12, 36, 10, '#FB923C');
    px(ctx, 18, 14, 20, 6, '#FEF08A');
  }

  spriteCache.set(key, canvas);
  return canvas;
}

export const getSupplyChestSprite = getOrangeChestSprite;

export function getTombSprite(awakened: boolean): HTMLCanvasElement {
  const key = `tomb_uhd2:${awakened ? 'awakened' : 'sealed'}`;
  const cached = spriteCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeOffscreen(64, 84);
  px(ctx, 4, 72, 56, 12, '#1B1D29');
  px(ctx, 6, 72, 52, 3, '#3F445E');
  px(ctx, 10, 64, 44, 8, '#2B2F42');
  px(ctx, 14, 16, 36, 48, '#232636');
  px(ctx, 18, 18, 28, 44, '#30344A');
  px(ctx, 18, 8, 28, 10, '#2E3247');
  px(ctx, 24, 2, 16, 8, '#424763');
  px(ctx, 8, 20, 6, 14, '#33374B');
  px(ctx, 50, 20, 6, 14, '#33374B');
  px(ctx, 17, 18, 3, 44, '#14151E');
  px(ctx, 44, 18, 3, 44, '#14151E');
  const runeMain = awakened ? '#475569' : '#A855F7';
  const runeCore = awakened ? '#64748B' : '#F5E8FF';
  px(ctx, 30, 22, 4, 28, runeMain);
  px(ctx, 22, 30, 20, 4, runeMain);
  px(ctx, 28, 28, 8, 8, runeCore);
  if (!awakened) {
    px(ctx, 24, 54, 16, 5, '#C084FC');
    px(ctx, 28, 55, 8, 3, '#F5E8FF');
  }

  spriteCache.set(key, canvas);
  return canvas;
}

/**
 * Enchant Room Decor: Merchant Display Table & Arcane Goods Stall (116x84, anchored flush at y=84)
 */
export function getMerchantDisplayTableSprite(frame: 0 | 1): HTMLCanvasElement {
  const key = `enchant_merchant_table_v1:${frame}`;
  const cached = spriteCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeOffscreen(116, 84);
  const lanternGlow = frame === 1 ? '#FEF08A' : '#FDE047';

  // Wooden canopy posts & hanging brass lantern
  px(ctx, 10, 14, 6, 70, '#451A03');
  px(ctx, 100, 14, 6, 70, '#451A03');
  px(ctx, 6, 10, 104, 8, '#7C2D12');
  px(ctx, 8, 12, 100, 3, '#D97706');
  // Hanging warm lantern on left beam
  px(ctx, 20, 18, 2, 7, '#64748B');
  px(ctx, 16, 25, 10, 11, '#F59E0B');
  px(ctx, 18, 27, 6, 7, lanternGlow);

  // Heavy oak counter table + crimson runner cloth
  px(ctx, 8, 48, 100, 7, '#78350F');
  px(ctx, 10, 48, 96, 3, '#B45309');
  px(ctx, 16, 55, 84, 29, '#2D1A12');
  px(ctx, 36, 55, 44, 22, '#7F1D1D');
  px(ctx, 38, 74, 40, 3, '#D4AF37');
  px(ctx, 12, 55, 7, 29, '#451A03');
  px(ctx, 97, 55, 7, 29, '#451A03');

  // Displayed merchandise: cosmic dagger, rune orb, potion vials, scrolls & coin pouch
  linePx(ctx, 22, 46, 36, 35, 3, '#A855F7');
  px(ctx, 19, 44, 6, 4, '#FACC15');
  px(ctx, 44, 38, 7, 10, '#0EA5E9');
  px(ctx, 45, 35, 5, 3, '#CBD5E1');
  px(ctx, 54, 40, 7, 8, '#DC2626');
  px(ctx, 55, 37, 5, 3, '#CBD5E1');
  fillOval(ctx, 72, 42, 6, 6, '#9333EA');
  px(ctx, 71, 40, 3, 3, '#F5D0FE');
  px(ctx, 84, 41, 12, 7, '#E7E5E4');
  px(ctx, 87, 43, 6, 3, '#B45309');

  applyPixelOutline(canvas, '#100C18');
  spriteCache.set(key, canvas);
  return canvas;
}

/**
 * Enchant Room Decor: Ancient Carved Basalt Rune Obelisk (72x156, anchored flush at y=156)
 */
export function getAncientObeliskSprite(frame: 0 | 1): HTMLCanvasElement {
  const key = `enchant_obelisk_v1:${frame}`;
  const cached = spriteCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeOffscreen(72, 156);
  const pulseCol = frame === 1 ? '#7DD3FC' : '#38BDF8';

  // Stepped carved stone plinth
  px(ctx, 6, 140, 60, 16, '#151824');
  px(ctx, 8, 140, 56, 4, '#333A52');
  px(ctx, 12, 126, 48, 14, '#202538');
  px(ctx, 14, 126, 44, 3, '#47506E');

  // Tapered basalt obelisk shaft
  fillPoly(
    ctx,
    [
      [20, 30],
      [36, 10],
      [52, 30],
      [54, 126],
      [18, 126],
    ],
    '#23283B'
  );
  fillPoly(
    ctx,
    [
      [36, 10],
      [52, 30],
      [54, 126],
      [36, 126],
    ],
    '#191D2C'
  );
  // Gold filigree collar & glowing arcane glyphs
  px(ctx, 18, 30, 36, 4, '#B48E54');
  px(ctx, 32, 42, 8, 14, pulseCol);
  px(ctx, 29, 46, 14, 4, '#E0F2FE');
  px(ctx, 33, 68, 6, 14, '#A855F7');
  px(ctx, 33, 94, 6, 12, pulseCol);
  fillOval(ctx, 36, 22, 4, 4, '#F5D0FE');

  applyPixelOutline(canvas, '#0A0D16');
  spriteCache.set(key, canvas);
  return canvas;
}

/**
 * Enchant Room Decor: Ancient Arcane Forge Anvil & Grimoire Lectern (104x108, anchored flush at y=108)
 */
export function getArcaneForgeStationSprite(frame: 0 | 1): HTMLCanvasElement {
  const key = `enchant_forge_station_v1:${frame}`;
  const cached = spriteCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeOffscreen(104, 108);
  const ember = frame === 1 ? '#FB923C' : '#F97316';

  // Stone forge hearth pedestal (left half)
  px(ctx, 6, 94, 92, 14, '#181B29');
  px(ctx, 8, 94, 88, 3, '#3B425E');
  // Glowing Forge Brazier
  px(ctx, 14, 54, 30, 40, '#23283B');
  px(ctx, 10, 48, 38, 8, '#3B425E');
  px(ctx, 16, 42, 26, 7, ember);
  px(ctx, 21, 38 + (frame === 1 ? -2 : 0), 16, 8, '#FEF08A');

  // Heavy Runic Steel Anvil (right half)
  px(ctx, 56, 72, 34, 22, '#2B3045');
  px(ctx, 48, 56, 48, 14, '#47506E');
  px(ctx, 50, 56, 44, 4, '#94A3B8');
  px(ctx, 64, 62, 16, 5, '#38BDF8');
  // Forged crystal hammer resting on anvil
  px(ctx, 68, 42, 6, 14, '#78350F');
  px(ctx, 60, 38, 20, 8, '#64748B');
  px(ctx, 64, 40, 12, 4, '#C084FC');

  applyPixelOutline(canvas, '#0A0D16');
  spriteCache.set(key, canvas);
  return canvas;
}

/**
 * Mystical Traveling Dungeon Merchant: Kucing Putih (84x96 pixels, grounded flush at y=96).
 * Spawns every 3 stages selling Run Items & Sub-Skills for Silver.
 */
export function getWhiteCatNpcSprite(frame: 0 | 1): HTMLCanvasElement {
  const key = `white_cat_npc_v1:${frame}`;
  const cached = spriteCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeOffscreen(84, 96);
  const bob = frame === 1 ? -1 : 0;

  // Curled fluffy white cat tail swaying softly
  fillTaperedCurve(ctx, 25, 76 + bob, 9, 72 + bob, 12, 46 + (frame === 1 ? -4 : 0), 5, 3, '#E2E8F0');
  fillTaperedCurve(ctx, 25, 76 + bob, 11, 70 + bob, 13, 47 + (frame === 1 ? -4 : 0), 3, 2, '#FFFFFF');

  // Wooden traveling merchant crate / satchel beside cat (grounded y=96)
  px(ctx, 54, 62, 22, 34, '#451A03');
  px(ctx, 56, 64, 18, 28, '#78350F');
  px(ctx, 54, 70, 22, 4, '#D97706');
  px(ctx, 62, 58, 7, 5, '#FACC15'); // silver/gold bell clasp
  // Hanging warm lantern on staff pole behind crate
  linePx(ctx, 73, 28, 73, 94, 3, '#5C3A21');
  linePx(ctx, 73, 28, 63, 28, 3, '#5C3A21');
  px(ctx, 60, 31, 7, 9, '#F59E0B');
  px(ctx, 62, 33, 3, 5, frame === 1 ? '#FEF08A' : '#FDE047');

  // Fluffy snow-white paws grounded cleanly at y=96
  fillOval(ctx, 32, 91, 6, 4, '#CBD5E1');
  fillOval(ctx, 32, 90, 5, 3, '#FFFFFF');
  fillOval(ctx, 47, 91, 6, 4, '#CBD5E1');
  fillOval(ctx, 47, 90, 5, 3, '#FFFFFF');

  // Crimson & obsidian velvet merchant cloak & white belly fur
  fillPoly(
    ctx,
    [
      [25, 50 + bob],
      [53, 50 + bob],
      [58, 86 + bob],
      [20, 86 + bob],
    ],
    '#7F1D1D'
  );
  fillPoly(
    ctx,
    [
      [29, 52 + bob],
      [49, 52 + bob],
      [52, 83 + bob],
      [26, 83 + bob],
    ],
    '#B91C1C'
  );
  fillOval(ctx, 39, 69 + bob, 8, 12, '#F8FAFC');
  // Silver coin pouch & collar bell
  px(ctx, 27, 50 + bob, 24, 4, '#D4AF37');
  fillOval(ctx, 39, 54 + bob, 4, 4, '#FACC15');
  px(ctx, 38, 53 + bob, 2, 2, '#FFFFFF');

  // Pointed Cat Ears with pink inner ear + round snow-white cat head
  fillPoly(ctx, [[26, 31 + bob], [22, 13 + bob], [35, 24 + bob]], '#E2E8F0');
  fillPoly(ctx, [[26, 29 + bob], [25, 18 + bob], [32, 24 + bob]], '#FDA4AF');
  fillPoly(ctx, [[52, 31 + bob], [56, 13 + bob], [43, 24 + bob]], '#E2E8F0');
  fillPoly(ctx, [[52, 29 + bob], [53, 18 + bob], [46, 24 + bob]], '#FDA4AF');

  fillOval(ctx, 39, 36 + bob, 16, 14, '#E2E8F0');
  fillOval(ctx, 39, 35 + bob, 14, 12, '#FFFFFF');
  // Expressive Mystic Amber-Violet Cat Eyes, cute pink nose & whiskers
  fillOval(ctx, 32, 35 + bob, 3.2, frame === 1 ? 2.2 : 3.2, '#1E1B2E');
  fillOval(ctx, 46, 35 + bob, 3.2, frame === 1 ? 2.2 : 3.2, '#1E1B2E');
  px(ctx, 31, 34 + bob, 2, 2, '#C084FC');
  px(ctx, 45, 34 + bob, 2, 2, '#C084FC');
  px(ctx, 38, 39 + bob, 3, 2, '#F43F5E');
  // Forehead amethyst moon charm
  fillPoly(ctx, [[39, 25 + bob], [42, 28 + bob], [39, 31 + bob], [36, 28 + bob]], '#A855F7');

  applyPixelOutline(canvas, '#100C18');
  spriteCache.set(key, canvas);
  return canvas;
}

/**
 * Luminous White Circular Cloud & Light Portal (136x144 pixels, centered hovering just above ground at y=144).
 * Placed beside the giant monolith in Crescent Cliff (exterior4) and at the Royal Citadel arrival plaza (kingdom_city).
 */
export function getWhiteCloudPortalSprite(frame: 0 | 1): HTMLCanvasElement {
  const key = `white_cloud_portal_v1:${frame}`;
  const cached = spriteCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeOffscreen(136, 144);
  const cx = 68;
  const cy = 68;
  const shift = frame === 1 ? 2 : 0;

  // Soft outer pale-sky/ivory halo cloud wisps behind the circular ring
  fillOval(ctx, cx, cy, 52, 52, 'rgba(224, 242, 254, 0.26)');
  fillOval(ctx, cx, cy, 44, 44, 'rgba(248, 250, 252, 0.42)');

  // Outer billowing white pixel clouds framing the top-left, top-right, and sides of the circle
  const outerClouds: Array<[number, number, number, number, string]> = [
    [cx - 34, cy - 26 + shift, 14, 10, '#CBD5E1'],
    [cx - 32, cy - 28 + shift, 12, 8, '#F8FAFC'],
    [cx + 35, cy - 24 - shift, 14, 10, '#CBD5E1'],
    [cx + 33, cy - 26 - shift, 12, 8, '#F8FAFC'],
    [cx - 42, cy + 8 - shift, 13, 9, '#E2E8F0'],
    [cx - 40, cy + 6 - shift, 11, 7, '#FFFFFF'],
    [cx + 42, cy + 10 + shift, 13, 9, '#E2E8F0'],
    [cx + 40, cy + 8 + shift, 11, 7, '#FFFFFF'],
    [cx, cy - 44 + (frame === 1 ? -1 : 1), 16, 8, '#E0F2FE'],
    [cx, cy - 45 + (frame === 1 ? -1 : 1), 13, 6, '#FFFFFF'],
  ];
  for (const [ox, oy, rx, ry, col] of outerClouds) {
    fillOval(ctx, ox, oy, rx, ry, col);
  }

  // Crisp luminous pure-white circular portal vortex core
  fillOval(ctx, cx, cy, 38, 38, '#94A3B8');
  fillOval(ctx, cx, cy, 36, 36, '#E0F2FE');
  fillOval(ctx, cx, cy, 33, 33, '#F8FAFC');
  fillOval(ctx, cx, cy, 29, 29, '#FFFFFF');

  // Subtle pearlescent sky-silver & warm sunlit inner swirl bands (distinctly radiant white, never purple)
  fillTaperedCurve(ctx, cx - 22, cy + 10, cx - 6, cy - 20 + shift, cx + 20, cy - 12, 3, 1, '#BAE6FD');
  fillTaperedCurve(ctx, cx + 22, cy - 8, cx + 8, cy + 20 - shift, cx - 18, cy + 12, 3, 1, '#E2E8F0');
  fillOval(ctx, cx, cy, 19, 19, '#FFFFFF');
  fillOval(ctx, cx + (frame === 1 ? 1 : -1), cy - 1, 10, 10, '#FEF9C3');
  fillOval(ctx, cx, cy, 6, 6, '#FFFFFF');

  // Diagonal crisp pixel light rays radiating inside/outside the white ring
  px(ctx, cx - 1, cy - 48, 2, 10, '#FFFFFF');
  px(ctx, cx - 1, cy + 36, 2, 9, '#FFFFFF');
  px(ctx, cx - 49, cy - 1, 10, 2, '#FFFFFF');
  px(ctx, cx + 39, cy - 1, 10, 2, '#FFFFFF');

  // Billowing layered snow-white cloud bank cradling the lower arc & floating above ground
  const baseClouds: Array<[number, number, number, number, string]> = [
    [cx - 28, cy + 34, 18, 11, '#94A3B8'],
    [cx + 28, cy + 34, 18, 11, '#94A3B8'],
    [cx, cy + 38, 24, 12, '#CBD5E1'],
    [cx - 28, cy + 31, 17, 10, '#E2E8F0'],
    [cx + 28, cy + 31, 17, 10, '#E2E8F0'],
    [cx - 12, cy + 34, 18, 11, '#F1F5F9'],
    [cx + 12, cy + 34, 18, 11, '#F1F5F9'],
    [cx, cy + 30 + (frame === 1 ? -1 : 0), 21, 11, '#FFFFFF'],
    [cx - 26, cy + 27, 13, 8, '#FFFFFF'],
    [cx + 26, cy + 27, 13, 8, '#FFFFFF'],
  ];
  for (const [bx, by, rx, ry, col] of baseClouds) {
    fillOval(ctx, bx, by, rx, ry, col);
  }

  // Sparkling light motes in the cloud halo
  px(ctx, cx - 36, cy - 8 - shift, 3, 3, '#FEF9C3');
  px(ctx, cx + 35, cy - 14 + shift, 3, 3, '#FFFFFF');
  px(ctx, cx + 22, cy - 36, 2, 2, '#BAE6FD');
  px(ctx, cx - 22, cy - 34, 2, 2, '#FFFFFF');

  spriteCache.set(key, canvas);
  return canvas;
}

