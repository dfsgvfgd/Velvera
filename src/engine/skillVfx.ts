import { safeDrawImage } from '../game/canvasSafety';
import type { RenSkinId } from '../game/types';
import {
  computeRenBlinkVisualX,
  getLoadedRenBasicAtkVfx24Frame,
  getLoadedRenBlinkVfx24Frame,
  getSkinnedRenVfxCanvas,
  resolveRenBasicAtkKeyframeIndex,
  resolveRenBlinkKeyframeIndex,
} from './ren24Assets';

export type SkillVfxKind =
  | 'eclipse_dome'
  | 'scythe_eclipse'
  | 'blood_scythe_reap'
  | 'cross_slash'
  | 'dash_ribbon'
  | 'curse_sigil'
  | 'drain_tendril'
  | 'sustain_pulse'
  | 'inward_motes'
  | 'launch_flash'
  | 'cast_eclipse_ring'
  | 'cyclone_vortex'
  | 'tornado_column'
  | 'demon_wings'
  | 'star_pillar'
  | 'singularity'
  | 'lightning_bolt'
  | 'frost_ring'
  | 'sonic_cone'
  | 'shadow_blades_spin'
  | 'dark_chain_snare'
  | 'abyss_crystal_spear'
  | 'blood_scythe_burst'
  | 'violet_thunder_pillar'
  | 'floor_shadow_spikes'
  | 'razor_whirl_aura'
  | 'crescent_boomerang'
  | 'vertical_shockwave'
  | 'cosmic_needle_rain'
  | 'abyssal_shield_barrier'
  | 'boss_cleave_arc'
  | 'boss_shockwave'
  | 'astral_light_cross'
  | 'divine_halo_shield'
  | 'dark_tome_aura'
  | 'ember_triple_crescent'
  | 'stardust_star_wave'
  | 'arcane_rune_shield'
  | 'demon_step_wake'
  | 'ren_vanish_flash'
  | 'ren_blink_tear'
  | 'reaper_shadow_wake'
  | 'chi_flame_surge'
  | 'starlight_blink_sigil'
  | 'astral_sigil_glide'
  | 'dragon_manifest_breath'
  | 'ren_blink_sheet_vfx'
  | 'ren_basic_atk_sheet_vfx';

export interface PooledSkillVfx {
  active: boolean;
  kind: SkillVfxKind;
  x: number;
  y: number;
  tx: number;
  ty: number;
  facing: 1 | -1;
  radius: number;
  angle: number;
  life: number;
  maxLife: number;
  color: string;
  coreColor: string;
  accentColor: string;
  orbitCount: number;
  seed: number;
  followPlayer: boolean;
  trackTargetToPlayer: boolean;
  variant?: string;
  syncedProgress?: number;
}

const CACHED_GLOW_SPRITES = new Map<string, HTMLCanvasElement>();

function getCachedRadialGlow(
  key: string,
  stops: ReadonlyArray<[number, string]>
): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const existing = CACHED_GLOW_SPRITES.get(key);
  if (existing) return existing;
  const size = 128;
  const half = size * 0.5;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const gctx = c.getContext('2d');
  if (!gctx) return null;
  const grad = gctx.createRadialGradient(half, half, 0, half, half, half);
  for (let i = 0; i < stops.length; i++) {
    grad.addColorStop(stops[i][0], stops[i][1]);
  }
  gctx.fillStyle = grad;
  gctx.fillRect(0, 0, size, size);
  CACHED_GLOW_SPRITES.set(key, c);
  return c;
}

function drawCachedGlow(
  ctx: CanvasRenderingContext2D,
  key: string,
  stops: ReadonlyArray<[number, string]>,
  cx: number,
  cy: number,
  radius: number
): void {
  if (!Number.isFinite(cx) || !Number.isFinite(cy) || !Number.isFinite(radius) || radius <= 0) {
    return;
  }
  const sprite = getCachedRadialGlow(key, stops);
  if (!sprite) return;
  safeDrawImage(ctx, sprite, cx - radius, cy - radius, radius * 2, radius * 2);
}

/**
 * Zero-GC ring buffer for mechanically & geometrically distinct skill VFX silhouettes.
 * Keeps actors readable by using crisp dark silhouettes, sharp razor cores, and controlled alpha.
 */
export class SkillVfxPool {
  readonly items: PooledSkillVfx[] = [];
  private cursor = 0;

  constructor(capacity = 44) {
    for (let i = 0; i < capacity; i++) {
      this.items.push({
        active: false,
        kind: 'eclipse_dome',
        x: 0,
        y: 0,
        tx: 0,
        ty: 0,
        facing: 1,
        radius: 80,
        angle: 0,
        life: 0,
        maxLife: 0.5,
        color: '#A855F7',
        coreColor: '#E9D5FF',
        accentColor: '#38BDF8',
        orbitCount: 8,
        seed: i * 0.73,
        followPlayer: false,
        trackTargetToPlayer: false,
        variant: undefined,
        syncedProgress: -1,
      });
    }
  }

  getActiveCount(): number {
    let count = 0;
    for (let i = 0; i < this.items.length; i++) {
      if (this.items[i].active) count++;
    }
    return count;
  }

  clear(): void {
    for (let i = 0; i < this.items.length; i++) {
      this.items[i].active = false;
      this.items[i].syncedProgress = -1;
    }
  }

  clearByKind(kind: SkillVfxKind): void {
    for (let i = 0; i < this.items.length; i++) {
      if (this.items[i].active && this.items[i].kind === kind) {
        this.items[i].active = false;
        this.items[i].syncedProgress = -1;
      }
    }
  }

  syncKindProgress(kind: SkillVfxKind, progress: number, facing?: 1 | -1): void {
    const clamped = Number.isFinite(progress) ? Math.max(0, Math.min(0.9999, progress)) : 0;
    for (let i = 0; i < this.items.length; i++) {
      const v = this.items[i];
      if (!v.active || v.kind !== kind) continue;
      v.syncedProgress = clamped;
      v.life = Math.max(0.05, v.maxLife * (1 - clamped));
      if (facing !== undefined) {
        v.facing = facing;
      }
    }
  }

  spawn(cfg: Omit<PooledSkillVfx, 'active' | 'life' | 'seed'> & { seed?: number }): void {
    const len = this.items.length;
    let v = this.items[this.cursor];
    for (let offset = 0; offset < len; offset++) {
      const idx = (this.cursor + offset) % len;
      if (!this.items[idx].active) {
        v = this.items[idx];
        this.cursor = (idx + 1) % len;
        break;
      }
      if (offset === len - 1) {
        this.cursor = (this.cursor + 1) % len;
      }
    }
    v.active = true;
    v.kind = cfg.kind;
    v.x = cfg.x;
    v.y = cfg.y;
    v.tx = cfg.tx;
    v.ty = cfg.ty;
    v.facing = cfg.facing;
    v.radius = cfg.radius;
    v.angle = cfg.angle;
    v.life = cfg.maxLife;
    v.maxLife = cfg.maxLife;
    v.color = cfg.color;
    v.coreColor = cfg.coreColor;
    v.accentColor = cfg.accentColor;
    v.orbitCount = cfg.orbitCount;
    v.seed = cfg.seed ?? Math.random() * 6.28;
    v.followPlayer = cfg.followPlayer;
    v.trackTargetToPlayer = cfg.trackTargetToPlayer;
    v.variant = cfg.variant;
    v.syncedProgress = cfg.syncedProgress ?? -1;
  }

  update(dt: number, playerCx: number, playerCy: number, playerFootY = playerCy): void {
    for (let i = 0; i < this.items.length; i++) {
      const v = this.items[i];
      if (!v.active) continue;
      if (v.syncedProgress !== undefined && v.syncedProgress >= 0) {
        v.life = Math.max(v.life, 0.05);
      } else {
        v.life -= dt;
        if (v.life <= 0) {
          v.active = false;
          continue;
        }
      }
      if (v.followPlayer) {
        v.x = playerCx;
        v.y =
          v.kind === 'ren_basic_atk_sheet_vfx' || v.kind === 'ren_blink_sheet_vfx'
            ? playerFootY
            : playerCy;
      }
      if (v.trackTargetToPlayer) {
        v.tx = playerCx;
        v.ty = v.kind === 'ren_blink_sheet_vfx' ? playerFootY : playerCy;
      }
    }
  }

  render(
    ctx: CanvasRenderingContext2D,
    viewLeft = -Infinity,
    viewRight = Infinity
  ): void {
    const cullLeft = viewLeft - 90;
    const cullRight = viewRight + 90;
    for (let i = 0; i < this.items.length; i++) {
      const v = this.items[i];
      if (!v.active) continue;
      const extent = Math.max(80, v.radius * 1.4);
      const minX = Math.min(v.x, v.tx) - extent;
      const maxX = Math.max(v.x, v.tx) + extent;
      if (maxX < cullLeft || minX > cullRight) continue;
      const alpha = Math.max(0, Math.min(1, v.life / Math.max(0.01, v.maxLife)));
      const progress = 1 - alpha;

      ctx.save();
      try {
      switch (v.kind) {
        case 'eclipse_dome':
          this.drawEclipseDome(ctx, v, alpha, progress);
          break;
        case 'scythe_eclipse':
          this.drawScytheEclipse(ctx, v, alpha, progress);
          break;
        case 'blood_scythe_reap':
          this.drawBloodScytheReap(ctx, v, alpha, progress);
          break;
        case 'cross_slash':
          this.drawCrossSlash(ctx, v, alpha, progress);
          break;
        case 'dash_ribbon':
          this.drawDashRibbon(ctx, v, alpha, progress);
          break;
        case 'curse_sigil':
          this.drawCurseSigil(ctx, v, alpha, progress);
          break;
        case 'drain_tendril':
          this.drawDrainTendril(ctx, v, alpha, progress);
          break;
        case 'sustain_pulse':
          this.drawSustainPulse(ctx, v, alpha, progress);
          break;
        case 'inward_motes':
          this.drawInwardMotes(ctx, v, alpha, progress);
          break;
        case 'launch_flash':
          this.drawLaunchFlash(ctx, v, alpha, progress);
          break;
        case 'cast_eclipse_ring':
          this.drawCastEclipseRing(ctx, v, alpha, progress);
          break;
        case 'cyclone_vortex':
          this.drawCycloneVortex(ctx, v, alpha, progress);
          break;
        case 'tornado_column':
          this.drawTornadoColumn(ctx, v, alpha, progress);
          break;
        case 'demon_wings':
          this.drawDemonWings(ctx, v, alpha, progress);
          break;
        case 'star_pillar':
          this.drawStarPillar(ctx, v, alpha, progress);
          break;
        case 'singularity':
          this.drawSingularity(ctx, v, alpha, progress);
          break;
        case 'lightning_bolt':
          this.drawLightningBolt(ctx, v, alpha);
          break;
        case 'frost_ring':
          this.drawFrostRing(ctx, v, alpha, progress);
          break;
        case 'sonic_cone':
          this.drawSonicCone(ctx, v, alpha, progress);
          break;
        case 'shadow_blades_spin':
          this.drawShadowBladesSpin(ctx, v, alpha, progress);
          break;
        case 'dark_chain_snare':
          this.drawDarkChainSnare(ctx, v, alpha, progress);
          break;
        case 'abyss_crystal_spear':
          this.drawAbyssCrystalSpear(ctx, v, alpha, progress);
          break;
        case 'blood_scythe_burst':
          this.drawBloodScytheBurst(ctx, v, alpha, progress);
          break;
        case 'violet_thunder_pillar':
          this.drawVioletThunderPillar(ctx, v, alpha, progress);
          break;
        case 'floor_shadow_spikes':
          this.drawFloorShadowSpikes(ctx, v, alpha, progress);
          break;
        case 'razor_whirl_aura':
          this.drawRazorWhirlAura(ctx, v, alpha, progress);
          break;
        case 'crescent_boomerang':
          this.drawCrescentBoomerang(ctx, v, alpha, progress);
          break;
        case 'vertical_shockwave':
          this.drawVerticalShockwave(ctx, v, alpha, progress);
          break;
        case 'cosmic_needle_rain':
          this.drawCosmicNeedleRain(ctx, v, alpha, progress);
          break;
        case 'abyssal_shield_barrier':
          this.drawAbyssalShieldBarrier(ctx, v, alpha, progress);
          break;
        case 'boss_cleave_arc':
          this.drawBossCleaveArc(ctx, v, alpha, progress);
          break;
        case 'boss_shockwave':
          this.drawBossShockwave(ctx, v, alpha, progress);
          break;
        case 'astral_light_cross':
          this.drawAstralLightCross(ctx, v, alpha, progress);
          break;
        case 'divine_halo_shield':
          this.drawDivineHaloShield(ctx, v, alpha, progress);
          break;
        case 'dark_tome_aura':
          this.drawDarkTomeAura(ctx, v, alpha, progress);
          break;
        case 'ember_triple_crescent':
          this.drawEmberTripleCrescent(ctx, v, alpha, progress);
          break;
        case 'stardust_star_wave':
          this.drawStardustStarWave(ctx, v, alpha, progress);
          break;
        case 'arcane_rune_shield':
          this.drawArcaneRuneShield(ctx, v, alpha, progress);
          break;
        case 'demon_step_wake':
          this.drawDemonStepWake(ctx, v, alpha, progress);
          break;
        case 'ren_vanish_flash':
          this.drawRenVanishFlash(ctx, v, alpha, progress);
          break;
        case 'ren_blink_tear':
          this.drawRenBlinkTear(ctx, v, alpha, progress);
          break;
        case 'reaper_shadow_wake':
          this.drawReaperShadowWake(ctx, v, alpha, progress);
          break;
        case 'chi_flame_surge':
          this.drawChiFlameSurge(ctx, v, alpha, progress);
          break;
        case 'starlight_blink_sigil':
          this.drawStarlightBlinkSigil(ctx, v, alpha, progress);
          break;
        case 'astral_sigil_glide':
          this.drawAstralSigilGlide(ctx, v, alpha, progress);
          break;
        case 'dragon_manifest_breath':
          this.drawDragonManifestBreath(ctx, v, alpha, progress);
          break;
        case 'ren_blink_sheet_vfx':
          this.drawRenBlinkSheetVfx(ctx, v, alpha, progress);
          break;
        case 'ren_basic_atk_sheet_vfx':
          this.drawRenBasicAtkSheetVfx(ctx, v, alpha, progress);
          break;
      }
      } catch {
        // Isolate malformed VFX frame so main render loop continues safely
      } finally {
        ctx.restore();
      }
    }
  }

  private drawScytheEclipse(
    ctx: CanvasRenderingContext2D,
    v: PooledSkillVfx,
    alpha: number,
    progress: number
  ): void {
    // Luna Skill 3 (Gerhana): Colossal Eclipsed Moon Disc + Blazing Crimson-Violet Corona + Detonation Wave + Ash Embers
    const bloom = Math.sin(Math.min(1, progress * 1.35) * Math.PI * 0.5);
    const r = v.radius * (0.72 + 0.36 * bloom);
    ctx.save();
    ctx.translate(Math.round(v.x), Math.round(v.y));

    // 1. Eclipsed Total-Dark Moon Disc + Luminous Rim Corona (cached offscreen sprite)
    const moonR = r * 0.56;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha * 0.92;
    drawCachedGlow(
      ctx,
      'scythe_eclipse_corona',
      [
        [0, 'rgba(244, 63, 94, 0)'],
        [0.44, 'rgba(244, 63, 94, 0)'],
        [0.68, 'rgba(168, 85, 247, 0.42)'],
        [0.84, 'rgba(251, 146, 60, 0.55)'],
        [1, 'rgba(129, 140, 248, 0)'],
      ],
      0,
      -18,
      moonR * 1.48
    );
    ctx.restore();

    // Pitch-black shadow moon silhouette
    ctx.globalAlpha = alpha * 0.9;
    ctx.fillStyle = '#06040D';
    ctx.beginPath();
    ctx.arc(0, -18, moonR, 0, Math.PI * 2);
    ctx.fill();

    // Inner razor silver-violet lunar corona ring
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha * 0.94;
    ctx.strokeStyle = v.coreColor;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(0, -18, moonR + 2, 0, Math.PI * 2);
    ctx.stroke();

    // 2. Twin Giant Counter-Sweeping Eclipse Scythe Arcs around the Moon
    for (let s = 0; s < 2; s++) {
      ctx.save();
      const dir = s === 0 ? 1 : -1;
      ctx.rotate((-0.45 + progress * 1.9 * dir) * v.facing + s * Math.PI);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = alpha * 0.8;
      ctx.fillStyle = '#0B0616';
      ctx.beginPath();
      ctx.arc(0, 0, r * (0.98 - s * 0.1), -1.25, 1.25);
      ctx.arc(-20, 0, r * (0.74 - s * 0.08), 1.25, -1.25, true);
      ctx.closePath();
      ctx.fill();

      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = alpha * 0.92;
      ctx.fillStyle = s === 0 ? v.color : '#F43F5E';
      ctx.beginPath();
      ctx.arc(2, 0, r * (0.96 - s * 0.1), -1.18, 1.18);
      ctx.arc(-14, 0, r * (0.78 - s * 0.08), 1.18, -1.18, true);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // 3. Expanding Eclipse Detonation Shockwave Ring
    const waveR = r * (0.55 + progress * 0.72);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = alpha * 0.75;
    ctx.strokeStyle = '#090612';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(0, 0, waveR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha * 0.92;
    ctx.strokeStyle = v.accentColor;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, waveR, 0, Math.PI * 2);
    ctx.stroke();

    // 4. Scattering Dark & Light Eclipse Ash/Ember Flecks (batched by composite op)
    const emberCount = Math.min(18, Math.max(10, v.orbitCount * 2));
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = alpha * 0.88;
    ctx.fillStyle = '#0A0614';
    for (let o = 0; o < emberCount; o += 3) {
      const ang = v.seed + (o * Math.PI * 2) / emberCount + progress * 0.65;
      const dist = r * (0.4 + progress * (0.75 + (o % 3) * 0.18));
      const ex = Math.cos(ang) * dist;
      const ey = Math.sin(ang) * dist * 0.85 - progress * 16;
      ctx.fillRect(Math.round(ex - 2), Math.round(ey - 2), 4, 4);
    }
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha * 0.95;
    for (let o = 0; o < emberCount; o++) {
      if (o % 3 === 0) continue;
      const ang = v.seed + (o * Math.PI * 2) / emberCount + progress * 0.65;
      const dist = r * (0.4 + progress * (0.75 + (o % 3) * 0.18));
      const ex = Math.cos(ang) * dist;
      const ey = Math.sin(ang) * dist * 0.85 - progress * 16;
      ctx.fillStyle = o % 2 === 0 ? v.coreColor : '#FB923C';
      ctx.fillRect(Math.round(ex - 2), Math.round(ey - 2), 4, 4);
    }

    ctx.restore();
  }

  private drawBloodScytheReap(
    ctx: CanvasRenderingContext2D,
    v: PooledSkillVfx,
    alpha: number,
    progress: number
  ): void {
    const r = v.radius * (0.78 + 0.26 * Math.sin(Math.min(1, progress * 1.6) * (Math.PI * 0.5)));
    ctx.save();
    ctx.translate(Math.round(v.x), Math.round(v.y));
    ctx.scale(v.facing, 1);

    // Twin razor crimson-violet scythe reaping crescents (zero hexagram mage circles)
    for (let k = 0; k < 2; k++) {
      ctx.save();
      ctx.rotate((k === 0 ? -0.35 : 0.45) + progress * 0.85);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = alpha * 0.78;
      ctx.fillStyle = '#14051A';
      ctx.beginPath();
      ctx.arc(0, 0, r * (0.94 - k * 0.14), -1.35, 1.35);
      ctx.arc(-18, 0, r * (0.72 - k * 0.12), 1.35, -1.35, true);
      ctx.closePath();
      ctx.fill();

      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = alpha * 0.92;
      ctx.fillStyle = k === 0 ? v.color : v.accentColor;
      ctx.beginPath();
      ctx.arc(2, 0, r * (0.92 - k * 0.14), -1.28, 1.28);
      ctx.arc(-13, 0, r * (0.76 - k * 0.12), 1.28, -1.28, true);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = v.coreColor;
      ctx.lineWidth = k === 0 ? 2.6 : 1.8;
      ctx.beginPath();
      ctx.arc(2, 0, r * (0.92 - k * 0.14), -1.2, 1.2);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  private drawEclipseDome(
    ctx: CanvasRenderingContext2D,
    v: PooledSkillVfx,
    alpha: number,
    progress: number
  ): void {
    const r = v.radius * (0.76 + 0.28 * Math.sin(Math.min(1, progress * 1.45) * (Math.PI * 0.5)));
    ctx.save();
    ctx.translate(Math.round(v.x), Math.round(v.y));

    // Translucent lunar eclipse dome veil (cached radial sprite)
    ctx.globalAlpha = alpha;
    drawCachedGlow(
      ctx,
      'eclipse_dome_veil',
      [
        [0, 'rgba(10, 8, 26, 0.04)'],
        [0.68, 'rgba(30, 27, 75, 0.16)'],
        [0.92, 'rgba(129, 140, 248, 0.24)'],
        [1, 'rgba(56, 189, 248, 0)'],
      ],
      0,
      0,
      r
    );

    // Outer dark ink silhouette ring + crisp bright rim
    ctx.globalAlpha = alpha * 0.6;
    ctx.strokeStyle = '#090714';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.94, 0, Math.PI * 2);
    ctx.stroke();

    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha * 0.85;
    ctx.strokeStyle = v.color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.94, 0, Math.PI * 2);
    ctx.stroke();

    // Twin sweeping crescent moon-phase arcs rotating around the dome
    const rot = v.seed + progress * Math.PI * 2.4 * v.facing;
    for (let k = 0; k < 2; k++) {
      const a0 = rot + k * Math.PI;
      ctx.save();
      ctx.rotate(a0);
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.88, -0.95, 0.95);
      ctx.arc(-14, 0, r * 0.74, 0.95, -0.95, true);
      ctx.closePath();
      ctx.globalAlpha = alpha * 0.62;
      ctx.fillStyle = k === 0 ? v.accentColor : v.color;
      ctx.fill();
      ctx.globalAlpha = alpha * 0.95;
      ctx.strokeStyle = v.coreColor;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }

    // Sharp intersecting razor light-lines cutting across the dome
    const rayCount = 4;
    for (let j = 0; j < rayCount; j++) {
      const rayAng = v.seed * 0.5 + (j * Math.PI) / rayCount + progress * 0.8;
      const len = r * (0.85 + 0.18 * Math.sin(progress * Math.PI));
      ctx.save();
      ctx.rotate(rayAng);
      ctx.globalAlpha = alpha * 0.82;
      ctx.strokeStyle = j % 2 === 0 ? v.coreColor : v.accentColor;
      ctx.lineWidth = j % 2 === 0 ? 2.5 : 1.6;
      ctx.beginPath();
      ctx.moveTo(-len, 0);
      ctx.lineTo(len, 0);
      ctx.stroke();
      ctx.restore();
    }

    // Orbiting astral shards revolving along perimeter
    const count = Math.max(4, v.orbitCount);
    for (let o = 0; o < count; o++) {
      const oa = rot * 1.35 + (o * Math.PI * 2) / count;
      const ox = Math.cos(oa) * r * 0.9;
      const oy = Math.sin(oa) * r * 0.9;
      ctx.save();
      ctx.translate(ox, oy);
      ctx.rotate(oa + Math.PI * 0.5);
      ctx.globalAlpha = alpha * 0.95;
      ctx.fillStyle = o % 2 === 0 ? v.coreColor : v.accentColor;
      ctx.beginPath();
      ctx.moveTo(9, 0);
      ctx.lineTo(0, -3.5);
      ctx.lineTo(-7, 0);
      ctx.lineTo(0, 3.5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  private drawCrossSlash(
    ctx: CanvasRenderingContext2D,
    v: PooledSkillVfx,
    alpha: number,
    progress: number
  ): void {
    const len = v.radius * (0.72 + progress * 0.38);
    const width = Math.max(3, 12 * alpha);
    ctx.save();
    ctx.translate(Math.round(v.x), Math.round(v.y));

    const angles = [v.angle, v.angle + Math.PI * 0.48];
    for (let idx = 0; idx < angles.length; idx++) {
      ctx.save();
      ctx.rotate(angles[idx]);
      // Dark outline for high contrast
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = alpha * 0.65;
      ctx.fillStyle = '#090714';
      ctx.beginPath();
      ctx.moveTo(-len, 0);
      ctx.quadraticCurveTo(0, -width * 1.2, len, 0);
      ctx.quadraticCurveTo(0, width * 1.2, -len, 0);
      ctx.fill();

      // Layered luminous slash blade (outer mid tone + bright core crescent)
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = alpha * 0.65;
      ctx.fillStyle = v.color;
      ctx.beginPath();
      ctx.moveTo(-len, 0);
      ctx.quadraticCurveTo(0, -width * 0.9, len, 0);
      ctx.quadraticCurveTo(0, width * 0.9, -len, 0);
      ctx.fill();

      ctx.globalAlpha = alpha * 0.72;
      ctx.fillStyle = v.accentColor;
      ctx.beginPath();
      ctx.moveTo(-len * 0.84, 0);
      ctx.quadraticCurveTo(0, -width * 0.56, len * 0.84, 0);
      ctx.quadraticCurveTo(0, width * 0.56, -len * 0.84, 0);
      ctx.fill();

      // Razor white/themed center gleam
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = v.coreColor;
      ctx.lineWidth = Math.max(1.5, width * 0.3);
      ctx.beginPath();
      ctx.moveTo(-len * 0.92, 0);
      ctx.lineTo(len * 0.92, 0);
      ctx.stroke();

      // Velvera weapon skin thematic flourishes along each crossed blade
      if (v.variant === 'soulfire') {
        // Cold blue ethereal flame tongues licking along blade edge
        for (let f = -2; f <= 2; f++) {
          if (f === 0) continue;
          const fx = f * len * 0.28;
          const fh = (10 + Math.abs(f) * 3) * alpha;
          ctx.fillStyle = f % 2 === 0 ? v.coreColor : v.accentColor;
          ctx.globalAlpha = alpha * 0.85;
          ctx.beginPath();
          ctx.moveTo(fx - 4, 0);
          ctx.lineTo(fx - 1, -fh * (f > 0 ? 1 : -1));
          ctx.lineTo(fx + 5, 0);
          ctx.closePath();
          ctx.fill();
        }
      } else if (v.variant === 'thundersoul') {
        // Crackling golden lightning arc snapping along blade axis
        ctx.strokeStyle = v.coreColor;
        ctx.lineWidth = 2;
        ctx.globalAlpha = alpha * 0.95;
        ctx.beginPath();
        ctx.moveTo(-len * 0.85, 0);
        for (let s = -3; s <= 3; s++) {
          const sx = (s / 4) * len * 0.85;
          const sy = (s % 2 === 0 ? 1 : -1) * (6 + Math.abs(s) * 2) * alpha;
          ctx.lineTo(sx, sy);
        }
        ctx.lineTo(len * 0.85, 0);
        ctx.stroke();
      } else if (v.variant === 'crimson_thorn') {
        // Sharp crimson rose-thorn barbs projecting along blade edge
        for (let b = -3; b <= 3; b++) {
          if (b === 0) continue;
          const bx = (b / 4) * len * 0.82;
          const dir = b % 2 === 0 ? 1 : -1;
          ctx.fillStyle = Math.abs(b) % 2 === 1 ? v.coreColor : v.color;
          ctx.globalAlpha = alpha * 0.9;
          ctx.beginPath();
          ctx.moveTo(bx - 3, 0);
          ctx.lineTo(bx + 2, dir * (9 + (3 - Math.abs(b)) * 2.5) * alpha);
          ctx.lineTo(bx + 5, 0);
          ctx.closePath();
          ctx.fill();
        }
      } else if (v.variant === 'starfall') {
        // Diamond prism stardust flecks orbiting tips
        for (let p = -1; p <= 1; p += 2) {
          const px = p * len * 0.72;
          const py = p * 7 * alpha;
          const sr = 5.5 * alpha;
          ctx.fillStyle = '#FFFFFF';
          ctx.globalAlpha = alpha * 0.94;
          ctx.beginPath();
          ctx.moveTo(px, py - sr);
          ctx.lineTo(px + sr * 0.45, py);
          ctx.lineTo(px, py + sr);
          ctx.lineTo(px - sr * 0.45, py);
          ctx.closePath();
          ctx.fill();
        }
      }
      ctx.restore();
    }

    if (v.variant === 'starfall') {
      // Crisp 4-point starlight flare at cross center
      const cr = 18 * alpha;
      const ci = cr * 0.24;
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = alpha * 0.95;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(0, -cr);
      ctx.lineTo(ci, -ci);
      ctx.lineTo(cr, 0);
      ctx.lineTo(ci, ci);
      ctx.lineTo(0, cr);
      ctx.lineTo(-ci, ci);
      ctx.lineTo(-cr, 0);
      ctx.lineTo(-ci, -ci);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  private drawDashRibbon(
    ctx: CanvasRenderingContext2D,
    v: PooledSkillVfx,
    alpha: number,
    progress: number
  ): void {
    ctx.save();
    const dx = v.tx - v.x;
    const dy = v.ty - v.y;
    const len = Math.hypot(dx, dy);
    if (len < 4) {
      ctx.restore();
      return;
    }
    const ang = Math.atan2(dy, dx);
    ctx.translate(Math.round(v.x), Math.round(v.y));
    ctx.rotate(ang);

    // Crisp 2-layer dash wake ribbon (shadow sheath + vibrant trail)
    ctx.globalAlpha = alpha * 0.48;
    ctx.fillStyle = '#0F0A1E';
    ctx.beginPath();
    ctx.moveTo(0, -14 * alpha);
    ctx.lineTo(len, -3);
    ctx.lineTo(len, 3);
    ctx.lineTo(0, 14 * alpha);
    ctx.closePath();
    ctx.fill();

    ctx.globalAlpha = alpha * 0.42;
    ctx.fillStyle = v.accentColor;
    ctx.beginPath();
    ctx.moveTo(len * 0.3, -9 * alpha);
    ctx.lineTo(len, -2);
    ctx.lineTo(len, 2);
    ctx.lineTo(len * 0.3, 9 * alpha);
    ctx.closePath();
    ctx.fill();

    // Glowing multi-layered streaks along dash vector
    ctx.globalCompositeOperation = 'lighter';
    for (let s = -1; s <= 1; s++) {
      const yOff = s * 9 * alpha;
      const midX = len * 0.45;
      const midY = yOff + (s === 0 ? 0 : Math.sin(v.seed + s) * 6);
      ctx.globalAlpha = alpha * (s === 0 ? 0.88 : 0.62);
      ctx.strokeStyle = s === 0 ? v.color : v.accentColor;
      ctx.lineWidth = s === 0 ? 3.8 : 2.1;
      ctx.beginPath();
      ctx.moveTo(len * progress * 0.3, yOff);
      ctx.lineTo(midX, midY);
      ctx.lineTo(len, yOff * 0.25);
      ctx.stroke();

      ctx.globalAlpha = alpha * 0.92;
      ctx.strokeStyle = v.coreColor;
      ctx.lineWidth = s === 0 ? 1.8 : 1.0;
      ctx.beginPath();
      ctx.moveTo(midX, midY);
      ctx.lineTo(len, yOff * 0.25);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawCurseSigil(
    ctx: CanvasRenderingContext2D,
    v: PooledSkillVfx,
    alpha: number,
    progress: number
  ): void {
    const r = v.radius * (0.78 + 0.25 * Math.sin(Math.min(1, progress * 1.5) * (Math.PI * 0.5)));
    ctx.save();
    ctx.translate(Math.round(v.x), Math.round(v.y));
    ctx.rotate(v.seed + progress * 2.2);

    // Subtle dark curse circle
    ctx.globalAlpha = alpha * 0.38;
    ctx.fillStyle = '#120721';
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();

    // Outer dashed rune ring
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha * 0.85;
    ctx.strokeStyle = v.color;
    ctx.lineWidth = 3;
    ctx.setLineDash([12, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.95, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Inner hexagram / occult diamond sigil
    ctx.globalAlpha = alpha * 0.72;
    ctx.strokeStyle = v.coreColor;
    ctx.lineWidth = 1.8;
    for (let t = 0; t < 2; t++) {
      ctx.beginPath();
      for (let p = 0; p < 3; p++) {
        const a = t * (Math.PI / 3) + (p * Math.PI * 2) / 3;
        const px = Math.cos(a) * r * 0.74;
        const py = Math.sin(a) * r * 0.74;
        if (p === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawDrainTendril(
    ctx: CanvasRenderingContext2D,
    v: PooledSkillVfx,
    alpha: number,
    progress: number
  ): void {
    ctx.save();
    const mx = (v.x + v.tx) * 0.5;
    const my = (v.y + v.ty) * 0.5 - 42 * Math.sin(v.seed * 3.1 + progress * 2.5);

    // Outer dark curse tendril
    ctx.globalAlpha = alpha * 0.72;
    ctx.strokeStyle = '#140826';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(v.x, v.y);
    ctx.quadraticCurveTo(mx, my, v.tx, v.ty);
    ctx.stroke();

    // Inner glowing soul-drain tendril
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha * 0.88;
    ctx.strokeStyle = v.color;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(v.x, v.y);
    ctx.quadraticCurveTo(mx, my, v.tx, v.ty);
    ctx.stroke();

    // Traveling light particles pulled from enemy -> character along quadratic curve
    for (let k = 0; k < 3; k++) {
      const t = Math.min(1, Math.max(0, (progress * 1.35 + k * 0.24) % 1));
      const inv = 1 - t;
      const ox = inv * inv * v.x + 2 * inv * t * mx + t * t * v.tx;
      const oy = inv * inv * v.y + 2 * inv * t * my + t * t * v.ty;
      ctx.globalAlpha = alpha * 0.95;
      ctx.fillStyle = k === 0 ? v.accentColor : v.coreColor;
      ctx.beginPath();
      ctx.arc(ox, oy, 4.5 - k * 0.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawSustainPulse(
    ctx: CanvasRenderingContext2D,
    v: PooledSkillVfx,
    alpha: number,
    progress: number
  ): void {
    const r = v.radius * (0.45 + 0.65 * Math.sin(progress * Math.PI * 0.75));
    ctx.save();
    ctx.translate(Math.round(v.x), Math.round(v.y));

    // Dark outer contrast ring so ritual pulse stays sharp over dark stone
    ctx.globalAlpha = alpha * 0.55;
    ctx.strokeStyle = '#090612';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha * 0.82;
    ctx.strokeStyle = v.accentColor;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.globalAlpha = alpha * 0.62;
    ctx.strokeStyle = v.color;
    ctx.lineWidth = 2;
    ctx.setLineDash([12, 8]);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // 4 rotating cardinal 4-point ritual crests along outer ring
    const rot = v.seed + progress * 2.4;
    ctx.fillStyle = v.coreColor;
    ctx.globalAlpha = alpha * 0.92;
    for (let i = 0; i < 4; i++) {
      const a = rot + (i * Math.PI) / 2;
      const gx = Math.cos(a) * r;
      const gy = Math.sin(a) * r;
      ctx.beginPath();
      ctx.moveTo(gx, gy - 6);
      ctx.lineTo(gx + 3, gy);
      ctx.lineTo(gx, gy + 6);
      ctx.lineTo(gx - 3, gy);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  private drawInwardMotes(
    ctx: CanvasRenderingContext2D,
    v: PooledSkillVfx,
    alpha: number,
    progress: number
  ): void {
    ctx.save();
    ctx.translate(Math.round(v.x), Math.round(v.y));

    // Sharp shadow-crimson inward scythe streaks converging onto Luna (2 batched passes)
    const count = Math.min(12, Math.max(6, v.orbitCount));
    const easeIn = progress * progress;
    const dist = v.radius * (1.1 - easeIn * 0.9);
    ctx.globalAlpha = alpha * 0.75;
    ctx.strokeStyle = '#090612';
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const baseAng = v.seed + (i * Math.PI * 2) / count + progress * 1.4;
      const px = Math.cos(baseAng) * dist;
      const py = Math.sin(baseAng) * dist * 0.72;
      const tailX = Math.cos(baseAng - 0.16) * (dist + 16);
      const tailY = Math.sin(baseAng - 0.16) * (dist + 16) * 0.72;
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(px, py);
    }
    ctx.stroke();

    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha * 0.92;
    ctx.lineWidth = 2;
    for (let i = 0; i < count; i++) {
      const baseAng = v.seed + (i * Math.PI * 2) / count + progress * 1.4;
      const px = Math.cos(baseAng) * dist;
      const py = Math.sin(baseAng) * dist * 0.72;
      const tailX = Math.cos(baseAng - 0.16) * (dist + 16);
      const tailY = Math.sin(baseAng - 0.16) * (dist + 16) * 0.72;
      ctx.strokeStyle = i % 2 === 0 ? v.accentColor : v.color;
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(px, py);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawLaunchFlash(
    ctx: CanvasRenderingContext2D,
    v: PooledSkillVfx,
    alpha: number,
    progress: number
  ): void {
    ctx.save();
    ctx.translate(Math.round(v.x), Math.round(v.y));
    ctx.scale(v.facing, 1);

    // Crisp dark silhouette crescent behind launch burst
    const r = v.radius * (0.72 + progress * 0.35);
    ctx.globalAlpha = alpha * 0.65;
    ctx.fillStyle = '#090714';
    ctx.beginPath();
    ctx.arc(4, 0, r * 0.78, -1.05, 1.05);
    ctx.arc(-8, 0, r * 0.62, 1.05, -1.05, true);
    ctx.closePath();
    ctx.fill();

    // Sharp directional crescent flash & speed needles at dash origin
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha * 0.92;
    ctx.fillStyle = v.color;
    ctx.beginPath();
    ctx.arc(6, 0, r * 0.75, -0.95, 0.95);
    ctx.arc(-4, 0, r * 0.62, 0.95, -0.95, true);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = v.coreColor;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(6, 0, r * 0.75, -0.88, 0.88);
    ctx.stroke();

    // Backward air-cleave needles from launch point (skin-themed for Velvera)
    for (let k = -2; k <= 2; k++) {
      const sy = k * 9;
      const sx = -12 - Math.abs(k) * 9 - progress * 30;
      ctx.globalAlpha = alpha * 0.88;
      ctx.strokeStyle = k === 0 ? v.coreColor : v.accentColor;
      ctx.lineWidth = k === 0 ? 2.6 : 1.6;
      ctx.beginPath();
      ctx.moveTo(sx + 20, sy);
      if (v.variant === 'thundersoul') {
        ctx.lineTo(sx + 10, sy + (k % 2 === 0 ? -5 : 5));
      }
      ctx.lineTo(sx, sy + k * 2);
      ctx.stroke();
    }
    if (v.variant === 'starfall') {
      const sr = 12 * alpha;
      ctx.fillStyle = '#FFFFFF';
      ctx.globalAlpha = alpha * 0.92;
      ctx.beginPath();
      ctx.moveTo(4, -sr);
      ctx.lineTo(6.5, -2.5);
      ctx.lineTo(4 + sr, 0);
      ctx.lineTo(6.5, 2.5);
      ctx.lineTo(4, sr);
      ctx.lineTo(1.5, 2.5);
      ctx.lineTo(4 - sr, 0);
      ctx.lineTo(1.5, -2.5);
      ctx.closePath();
      ctx.fill();
    } else if (v.variant === 'soulfire') {
      ctx.fillStyle = v.coreColor;
      ctx.globalAlpha = alpha * 0.8;
      ctx.beginPath();
      ctx.arc(-8 - progress * 14, -10, 4.5 * alpha, 0, Math.PI * 2);
      ctx.arc(-10 - progress * 16, 10, 3.8 * alpha, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawCastEclipseRing(
    ctx: CanvasRenderingContext2D,
    v: PooledSkillVfx,
    alpha: number,
    progress: number
  ): void {
    const r = v.radius * (0.62 + progress * 0.45);
    ctx.save();
    ctx.translate(Math.round(v.x), Math.round(v.y));

    // Sharp eclipsed dark disc + razor crescent scythe arc (zero floating sparkles)
    ctx.globalAlpha = alpha * 0.7;
    ctx.fillStyle = '#080512';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.56, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalCompositeOperation = 'lighter';
    ctx.save();
    ctx.rotate(v.seed + progress * Math.PI * 2.1 * v.facing);
    ctx.globalAlpha = alpha * 0.96;
    ctx.fillStyle = v.coreColor;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.96, -1.05, 1.05);
    ctx.arc(-10, 0, r * 0.78, 1.05, -1.05, true);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = v.accentColor;
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  private drawCycloneVortex(
    ctx: CanvasRenderingContext2D,
    v: PooledSkillVfx,
    alpha: number,
    progress: number
  ): void {
    const r = v.radius * (0.72 + progress * 0.32);
    ctx.save();
    ctx.translate(Math.round(v.x), Math.round(v.y));
    ctx.globalCompositeOperation = 'lighter';

    const baseRot = v.seed + progress * Math.PI * 4.5;
    for (let arm = 0; arm < 4; arm++) {
      const a0 = baseRot + (arm * Math.PI) / 2;
      ctx.save();
      ctx.rotate(a0);
      ctx.globalAlpha = alpha * 0.85;
      ctx.strokeStyle = arm % 2 === 0 ? v.color : v.coreColor;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(10, 0, r * 0.72, -0.7, 0.85);
      ctx.stroke();

      // Razor wind needle / skin-themed blade tip
      ctx.fillStyle = v.accentColor;
      if (v.variant === 'thundersoul') {
        ctx.strokeStyle = v.coreColor;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(r * 0.54, -4);
        ctx.lineTo(r * 0.74, 4);
        ctx.lineTo(r * 0.98, -2);
        ctx.stroke();
      } else if (v.variant === 'crimson_thorn') {
        ctx.beginPath();
        ctx.moveTo(r * 1.04, 0);
        ctx.lineTo(r * 0.64, -7);
        ctx.lineTo(r * 0.72, -1);
        ctx.lineTo(r * 0.56, 6);
        ctx.closePath();
        ctx.fill();
      } else if (v.variant === 'starfall') {
        const sx = r * 0.86;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.moveTo(sx, -6);
        ctx.lineTo(sx + 2.5, -2);
        ctx.lineTo(sx + 7, 0);
        ctx.lineTo(sx + 2.5, 2);
        ctx.lineTo(sx, 6);
        ctx.lineTo(sx - 2.5, 2);
        ctx.lineTo(sx - 7, 0);
        ctx.lineTo(sx - 2.5, -2);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.moveTo(r * 0.96, 0);
        ctx.lineTo(r * 0.62, -5);
        ctx.lineTo(r * 0.68, 5);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  private drawTornadoColumn(
    ctx: CanvasRenderingContext2D,
    v: PooledSkillVfx,
    alpha: number,
    progress: number
  ): void {
    const h = v.radius * 1.45;
    const baseW = v.radius * 0.55;
    ctx.save();
    ctx.translate(Math.round(v.x), Math.round(v.y));
    ctx.globalCompositeOperation = 'lighter';

    // Tilted fiery martial heel-kick spiral rings rising upward
    for (let layer = 0; layer < 5; layer++) {
      const frac = layer / 4;
      const ry = 35 - frac * h - progress * 35;
      const rx = baseW * (0.45 + frac * 0.75);
      ctx.save();
      ctx.translate(0, ry);
      ctx.rotate(Math.sin(progress * 10 + layer) * 0.16);
      ctx.globalAlpha = alpha * (0.85 - frac * 0.25);
      ctx.strokeStyle = layer % 2 === 0 ? v.color : v.coreColor;
      ctx.lineWidth = 4.5 - frac * 1.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, Math.max(8, rx * 0.28), 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  private drawDemonWings(
    ctx: CanvasRenderingContext2D,
    v: PooledSkillVfx,
    alpha: number,
    progress: number
  ): void {
    const spread = 0.6 + 0.5 * Math.sin(Math.min(1, progress * 1.8) * (Math.PI * 0.5));
    const span = v.radius * spread;
    ctx.save();
    ctx.translate(Math.round(v.x), Math.round(v.y - 14));

    for (const side of [-1, 1] as const) {
      ctx.save();
      ctx.scale(side, 1);
      ctx.globalAlpha = alpha * 0.55;
      ctx.fillStyle = '#190829';
      ctx.strokeStyle = v.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(6, 0);
      ctx.lineTo(span * 0.55, -span * 0.52);
      ctx.lineTo(span, -span * 0.34);
      ctx.lineTo(span * 0.72, 6);
      ctx.lineTo(span * 0.85, span * 0.22);
      ctx.lineTo(span * 0.42, span * 0.16);
      ctx.lineTo(14, span * 0.24);
      ctx.closePath();
      ctx.fill();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = alpha * 0.9;
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  private drawStarPillar(
    ctx: CanvasRenderingContext2D,
    v: PooledSkillVfx,
    alpha: number,
    progress: number
  ): void {
    const w = 44 * (1 - progress * 0.45);
    const h = v.radius * 2.15;
    ctx.save();
    ctx.translate(Math.round(v.x), Math.round(v.y));

    // Dark obsidian silhouette spire behind starlight beam
    ctx.globalAlpha = alpha * 0.58;
    ctx.fillStyle = '#090614';
    ctx.beginPath();
    ctx.moveTo(0, -h * 1.06);
    ctx.lineTo(w * 0.65, -h * 0.12);
    ctx.lineTo(w * 0.85, 4);
    ctx.lineTo(-w * 0.85, 4);
    ctx.lineTo(-w * 0.65, -h * 0.12);
    ctx.closePath();
    ctx.fill();

    ctx.globalCompositeOperation = 'lighter';

    // Tapered astral lance beam
    ctx.globalAlpha = alpha * 0.68;
    ctx.fillStyle = v.color;
    ctx.beginPath();
    ctx.moveTo(0, -h);
    ctx.lineTo(w * 0.48, -h * 0.1);
    ctx.lineTo(w * 0.64, 2);
    ctx.lineTo(-w * 0.64, 2);
    ctx.lineTo(-w * 0.48, -h * 0.1);
    ctx.closePath();
    ctx.fill();

    // Inner razor white-gold star spire
    ctx.globalAlpha = alpha * 0.94;
    ctx.fillStyle = v.coreColor;
    ctx.beginPath();
    ctx.moveTo(0, -h * 0.92);
    ctx.lineTo(w * 0.22, 0);
    ctx.lineTo(-w * 0.22, 0);
    ctx.closePath();
    ctx.fill();

    // Expanding ground impact chevron flare + 4-point star seal
    const sealRx = 54 * (0.55 + progress * 0.55);
    ctx.globalAlpha = alpha * 0.92;
    ctx.strokeStyle = v.accentColor;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, 0, sealRx, 13, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(0, -24 * alpha);
    ctx.lineTo(6, -6);
    ctx.lineTo(26 * alpha, -2);
    ctx.lineTo(6, 2);
    ctx.lineTo(0, 10 * alpha);
    ctx.lineTo(-6, 2);
    ctx.lineTo(-26 * alpha, -2);
    ctx.lineTo(-6, -6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  private drawSingularity(
    ctx: CanvasRenderingContext2D,
    v: PooledSkillVfx,
    alpha: number,
    progress: number
  ): void {
    const r = v.radius;
    const pulse = 1 + Math.sin(progress * Math.PI * 10) * 0.08;
    ctx.save();
    ctx.translate(Math.round(v.x), Math.round(v.y));

    // Accretion gravity field (skin-matched cached radial sprite, zero purple leak)
    ctx.globalAlpha = alpha;
    const glowKey =
      v.variant === 'soulfire'
        ? 'singularity_soulfire'
        : v.variant === 'thundersoul'
          ? 'singularity_thundersoul'
          : v.variant === 'crimson_thorn'
            ? 'singularity_crimson_thorn'
            : v.variant === 'starfall'
              ? 'singularity_starfall'
              : 'singularity_field';
    const glowStops: ReadonlyArray<[number, string]> =
      v.variant === 'soulfire'
        ? [
            [0, 'rgba(4, 18, 34, 0.92)'],
            [0.28, 'rgba(14, 116, 144, 0.55)'],
            [0.75, 'rgba(56, 189, 248, 0.18)'],
            [1, 'rgba(56, 189, 248, 0)'],
          ]
        : v.variant === 'thundersoul'
          ? [
              [0, 'rgba(22, 16, 4, 0.92)'],
              [0.28, 'rgba(180, 83, 9, 0.52)'],
              [0.75, 'rgba(250, 204, 21, 0.18)'],
              [1, 'rgba(250, 204, 21, 0)'],
            ]
          : v.variant === 'crimson_thorn'
            ? [
                [0, 'rgba(22, 4, 10, 0.92)'],
                [0.28, 'rgba(159, 18, 57, 0.55)'],
                [0.75, 'rgba(244, 63, 94, 0.18)'],
                [1, 'rgba(244, 63, 94, 0)'],
              ]
            : v.variant === 'starfall'
              ? [
                  [0, 'rgba(4, 16, 32, 0.92)'],
                  [0.28, 'rgba(6, 182, 212, 0.52)'],
                  [0.75, 'rgba(103, 232, 249, 0.2)'],
                  [1, 'rgba(103, 232, 249, 0)'],
                ]
              : [
                  [0, 'rgba(8, 4, 18, 0.92)'],
                  [0.28, 'rgba(88, 28, 135, 0.5)'],
                  [0.75, 'rgba(192, 132, 252, 0.16)'],
                  [1, 'rgba(192, 132, 252, 0)'],
                ];
    drawCachedGlow(ctx, glowKey, glowStops, 0, 0, r * pulse);

    // Spiraling inward gravity arcs + skin motifs
    ctx.globalCompositeOperation = 'lighter';
    const rot = progress * Math.PI * 6;
    for (let s = 0; s < 3; s++) {
      const a0 = rot + (s * Math.PI * 2) / 3;
      ctx.save();
      ctx.rotate(a0);
      ctx.globalAlpha = alpha * 0.85;
      ctx.strokeStyle = s === 0 ? v.accentColor : v.color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, r * (0.4 + s * 0.16), -0.9, 1.1);
      ctx.stroke();
      ctx.restore();
    }

    if (v.variant === 'thundersoul') {
      ctx.strokeStyle = v.coreColor;
      ctx.lineWidth = 2;
      for (let b = 0; b < 4; b++) {
        const ang = rot * 0.8 + (b * Math.PI) / 2;
        ctx.save();
        ctx.rotate(ang);
        ctx.globalAlpha = alpha * 0.92;
        ctx.beginPath();
        ctx.moveTo(20, 0);
        ctx.lineTo(r * 0.45, -7);
        ctx.lineTo(r * 0.65, 6);
        ctx.lineTo(r * 0.88, -2);
        ctx.stroke();
        ctx.restore();
      }
    } else if (v.variant === 'soulfire') {
      for (let f = 0; f < 6; f++) {
        const ang = rot * 0.7 + (f * Math.PI) / 3;
        const fr = r * 0.58;
        const fx = Math.cos(ang) * fr;
        const fy = Math.sin(ang) * fr;
        ctx.fillStyle = f % 2 === 0 ? v.coreColor : v.accentColor;
        ctx.globalAlpha = alpha * 0.85;
        ctx.beginPath();
        ctx.moveTo(fx, fy - 8 * alpha);
        ctx.lineTo(fx + 5, fy + 4);
        ctx.lineTo(fx - 5, fy + 4);
        ctx.closePath();
        ctx.fill();
      }
    } else if (v.variant === 'crimson_thorn') {
      for (let t = 0; t < 6; t++) {
        const ang = -rot * 0.75 + (t * Math.PI) / 3;
        ctx.save();
        ctx.rotate(ang);
        ctx.fillStyle = t % 2 === 0 ? v.color : v.coreColor;
        ctx.globalAlpha = alpha * 0.9;
        ctx.beginPath();
        ctx.moveTo(r * 0.88, 0);
        ctx.lineTo(r * 0.52, -5);
        ctx.lineTo(r * 0.62, 0);
        ctx.lineTo(r * 0.52, 5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    } else if (v.variant === 'starfall') {
      for (let s = 0; s < 5; s++) {
        const ang = rot * 0.65 + (s * Math.PI * 2) / 5;
        const sx = Math.cos(ang) * r * 0.62;
        const sy = Math.sin(ang) * r * 0.62;
        const sr = 6 * alpha;
        ctx.fillStyle = s % 2 === 0 ? '#FFFFFF' : v.accentColor;
        ctx.globalAlpha = alpha * 0.95;
        ctx.beginPath();
        ctx.moveTo(sx, sy - sr);
        ctx.lineTo(sx + sr * 0.35, sy);
        ctx.lineTo(sx, sy + sr);
        ctx.lineTo(sx - sr * 0.35, sy);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Dark event-horizon core with skin-colored rim
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#06040C';
    ctx.beginPath();
    ctx.arc(0, 0, 20 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = v.coreColor;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();
  }

  private drawLightningBolt(
    ctx: CanvasRenderingContext2D,
    v: PooledSkillVfx,
    alpha: number
  ): void {
    ctx.save();
    const segs = 6;
    const dx = v.tx - v.x;
    const dy = v.ty - v.y;
    const len = Math.max(1, Math.hypot(dx, dy));
    const nx = -dy / len;
    const ny = dx / len;

    // Dark-ink silhouette understroke for sharp 16-bit readability
    ctx.globalAlpha = alpha * 0.72;
    ctx.strokeStyle = '#0B0618';
    ctx.lineWidth = 9.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(v.x, v.y);
    for (let s = 1; s < segs; s++) {
      const t = s / segs;
      const jitter = Math.sin(v.seed * 17 + s * 9.3) * 19;
      ctx.lineTo(v.x + dx * t + nx * jitter, v.y + dy * t + ny * jitter);
    }
    ctx.lineTo(v.tx, v.ty);
    ctx.stroke();

    ctx.globalCompositeOperation = 'lighter';
    for (let pass = 0; pass < 2; pass++) {
      ctx.globalAlpha = alpha * (pass === 0 ? 0.78 : 0.98);
      ctx.strokeStyle = pass === 0 ? v.color : v.coreColor;
      ctx.lineWidth = pass === 0 ? 5.2 : 2.1;
      ctx.beginPath();
      ctx.moveTo(v.x, v.y);
      for (let s = 1; s < segs; s++) {
        const t = s / segs;
        const jitter = Math.sin(v.seed * 17 + s * 9.3) * 19;
        ctx.lineTo(v.x + dx * t + nx * jitter, v.y + dy * t + ny * jitter);
      }
      ctx.lineTo(v.tx, v.ty);
      ctx.stroke();
    }

    // Secondary forked micro-arc branch from midpoint
    const midX = v.x + dx * 0.48 + nx * Math.sin(v.seed * 17 + 27.9) * 19;
    const midY = v.y + dy * 0.48 + ny * Math.sin(v.seed * 17 + 27.9) * 19;
    ctx.globalAlpha = alpha * 0.78;
    ctx.strokeStyle = v.accentColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(midX, midY);
    ctx.lineTo(midX + dx * 0.14 - nx * 24, midY + dy * 0.14 - ny * 24);
    ctx.lineTo(midX + dx * 0.28 + nx * 10, midY + dy * 0.28 + ny * 10);
    ctx.stroke();

    // 4-point star impact node at strike point
    const sr = 11 * alpha;
    ctx.fillStyle = v.coreColor;
    ctx.beginPath();
    ctx.moveTo(v.tx, v.ty - sr);
    ctx.lineTo(v.tx + sr * 0.3, v.ty - sr * 0.3);
    ctx.lineTo(v.tx + sr, v.ty);
    ctx.lineTo(v.tx + sr * 0.3, v.ty + sr * 0.3);
    ctx.lineTo(v.tx, v.ty + sr);
    ctx.lineTo(v.tx - sr * 0.3, v.ty + sr * 0.3);
    ctx.lineTo(v.tx - sr, v.ty);
    ctx.lineTo(v.tx - sr * 0.3, v.ty - sr * 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  private drawFrostRing(
    ctx: CanvasRenderingContext2D,
    v: PooledSkillVfx,
    alpha: number,
    progress: number
  ): void {
    const r = v.radius * (0.45 + progress * 0.6);
    ctx.save();
    ctx.translate(Math.round(v.x), Math.round(v.y));

    // Dark ice contrast rim
    ctx.globalAlpha = alpha * 0.62;
    ctx.strokeStyle = '#082F49';
    ctx.lineWidth = 6;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = v.seed + (i * Math.PI) / 3;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();

    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha * 0.9;
    ctx.strokeStyle = v.color;
    ctx.lineWidth = 2.8;
    ctx.stroke();

    // 6 radial faceted diamond ice spikes
    for (let i = 0; i < 6; i++) {
      const a = v.seed + (i * Math.PI) / 3;
      ctx.save();
      ctx.rotate(a);
      ctx.fillStyle = v.color;
      ctx.globalAlpha = alpha * 0.82;
      ctx.beginPath();
      ctx.moveTo(r * 1.24, 0);
      ctx.lineTo(r * 0.84, -6);
      ctx.lineTo(r * 0.64, 0);
      ctx.lineTo(r * 0.84, 6);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = v.coreColor;
      ctx.globalAlpha = alpha * 0.96;
      ctx.beginPath();
      ctx.moveTo(r * 1.18, 0);
      ctx.lineTo(r * 0.86, -2.5);
      ctx.lineTo(r * 0.72, 0);
      ctx.lineTo(r * 0.86, 2.5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  private drawSonicCone(
    ctx: CanvasRenderingContext2D,
    v: PooledSkillVfx,
    alpha: number,
    progress: number
  ): void {
    ctx.save();
    ctx.translate(Math.round(v.x), Math.round(v.y));
    ctx.scale(v.facing, 1);

    for (let k = 0; k < 2; k++) {
      const r = v.radius * (0.55 + progress * 0.55 + k * 0.22);
      // Dark outer sheath
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = alpha * (0.52 - k * 0.14);
      ctx.fillStyle = '#090714';
      ctx.beginPath();
      ctx.arc(0, 0, r + 2, -0.84, 0.84);
      ctx.arc(-10, 0, Math.max(8, r * 0.78), 0.84, -0.84, true);
      ctx.closePath();
      ctx.fill();

      // Tapered luminous shock crescent
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = alpha * (0.9 - k * 0.24);
      ctx.fillStyle = k === 0 ? v.color : v.accentColor;
      ctx.beginPath();
      ctx.arc(2, 0, r, -0.78, 0.78);
      ctx.arc(-6, 0, Math.max(8, r * 0.84), 0.78, -0.78, true);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = v.coreColor;
      ctx.lineWidth = k === 0 ? 2.4 : 1.6;
      ctx.beginPath();
      ctx.arc(2, 0, r, -0.72, 0.72);
      ctx.stroke();

      if (k === 0 && v.variant === 'soulfire') {
        for (let f = -1; f <= 1; f += 2) {
          ctx.fillStyle = v.coreColor;
          ctx.globalAlpha = alpha * 0.86;
          ctx.beginPath();
          ctx.moveTo(r * 0.72, f * r * 0.58);
          ctx.lineTo(r * 0.48, f * r * 0.7);
          ctx.lineTo(r * 0.64, f * r * 0.44);
          ctx.closePath();
          ctx.fill();
        }
      } else if (k === 0 && v.variant === 'thundersoul') {
        ctx.strokeStyle = v.coreColor;
        ctx.lineWidth = 2;
        ctx.globalAlpha = alpha * 0.94;
        ctx.beginPath();
        ctx.moveTo(r * 0.7, -r * 0.5);
        ctx.lineTo(r * 0.96, -r * 0.18);
        ctx.lineTo(r * 0.8, 0);
        ctx.lineTo(r * 1.02, r * 0.22);
        ctx.lineTo(r * 0.7, r * 0.5);
        ctx.stroke();
      } else if (k === 0 && v.variant === 'crimson_thorn') {
        for (let b = -2; b <= 2; b++) {
          const ang = b * 0.28;
          const bx = Math.cos(ang) * r;
          const by = Math.sin(ang) * r;
          ctx.fillStyle = b % 2 === 0 ? v.coreColor : v.color;
          ctx.globalAlpha = alpha * 0.92;
          ctx.beginPath();
          ctx.moveTo(bx + Math.cos(ang) * 9, by + Math.sin(ang) * 9);
          ctx.lineTo(bx - Math.sin(ang) * 3.5, by + Math.cos(ang) * 3.5);
          ctx.lineTo(bx + Math.sin(ang) * 3.5, by - Math.cos(ang) * 3.5);
          ctx.closePath();
          ctx.fill();
        }
      } else if (k === 0 && v.variant === 'starfall') {
        const sr = 8 * alpha;
        ctx.fillStyle = '#FFFFFF';
        ctx.globalAlpha = alpha * 0.95;
        ctx.beginPath();
        ctx.moveTo(r, -sr);
        ctx.lineTo(r + sr * 0.28, -sr * 0.28);
        ctx.lineTo(r + sr, 0);
        ctx.lineTo(r + sr * 0.28, sr * 0.28);
        ctx.lineTo(r, sr);
        ctx.lineTo(r - sr * 0.28, sr * 0.28);
        ctx.lineTo(r - sr, 0);
        ctx.lineTo(r - sr * 0.28, -sr * 0.28);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();
  }

  private drawShadowBladesSpin(
    ctx: CanvasRenderingContext2D,
    v: PooledSkillVfx,
    alpha: number,
    progress: number
  ): void {
    const r = v.radius * (0.85 + Math.sin(progress * Math.PI) * 0.2);
    const blades = Math.min(8, Math.max(4, v.orbitCount));
    ctx.save();
    ctx.translate(Math.round(v.x), Math.round(v.y));
    const spin = v.seed + progress * Math.PI * 5.2;

    ctx.globalAlpha = alpha * 0.35;
    ctx.strokeStyle = '#090612';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.86, 0, Math.PI * 2);
    ctx.stroke();

    // Pass 1: dark silhouettes
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = alpha * 0.9;
    ctx.fillStyle = '#0A0614';
    for (let b = 0; b < blades; b++) {
      const a = spin + (b * Math.PI * 2) / blades;
      const bx = Math.cos(a) * r * 0.86;
      const by = Math.sin(a) * r * 0.86;
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(a + Math.PI * 0.5);
      ctx.beginPath();
      ctx.moveTo(17, 0);
      ctx.lineTo(-4, -6);
      ctx.lineTo(-13, 0);
      ctx.lineTo(-4, 6);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Pass 2: luminous cores (single composite switch)
    ctx.globalCompositeOperation = 'lighter';
    for (let b = 0; b < blades; b++) {
      const a = spin + (b * Math.PI * 2) / blades;
      const bx = Math.cos(a) * r * 0.86;
      const by = Math.sin(a) * r * 0.86;
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(a + Math.PI * 0.5);
      ctx.fillStyle = b % 2 === 0 ? v.color : v.accentColor;
      ctx.beginPath();
      ctx.moveTo(15, 0);
      ctx.lineTo(-3, -3.5);
      ctx.lineTo(-10, 0);
      ctx.lineTo(-3, 3.5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  private drawDarkChainSnare(
    ctx: CanvasRenderingContext2D,
    v: PooledSkillVfx,
    alpha: number,
    progress: number
  ): void {
    ctx.save();
    const dx = v.tx - v.x;
    const dy = v.ty - v.y;
    const dist = Math.max(8, Math.hypot(dx, dy));
    const ang = Math.atan2(dy, dx);
    const links = Math.min(18, Math.max(5, Math.floor(dist / 18)));

    ctx.save();
    ctx.translate(v.x, v.y);
    ctx.rotate(ang);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = alpha * 0.85;
    ctx.strokeStyle = '#0B0618';
    ctx.lineWidth = 6;
    for (let i = 0; i < links; i++) {
      const lx = (i + 0.5) * (dist / links);
      const wave = Math.sin(progress * 10 + i * 0.9) * 3.5;
      ctx.beginPath();
      ctx.ellipse(lx, wave, 8, 4, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineWidth = 2.2;
    for (let i = 0; i < links; i++) {
      const lx = (i + 0.5) * (dist / links);
      const wave = Math.sin(progress * 10 + i * 0.9) * 3.5;
      ctx.strokeStyle = i % 2 === 0 ? v.color : v.accentColor;
      ctx.beginPath();
      ctx.ellipse(lx, wave, 7, 3.2, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    // Snare cuffs / dark iron bind ring around target
    ctx.translate(Math.round(v.tx), Math.round(v.ty));
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha * 0.92;
    ctx.strokeStyle = v.coreColor;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.ellipse(0, 0, 26 * (1 - progress * 0.25), 11, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  private drawAbyssCrystalSpear(
    ctx: CanvasRenderingContext2D,
    v: PooledSkillVfx,
    alpha: number,
    progress: number
  ): void {
    ctx.save();
    ctx.translate(Math.round(v.x), Math.round(v.y));
    ctx.rotate(v.angle);
    const len = v.radius * (0.7 + progress * 0.35);

    ctx.globalAlpha = alpha * 0.85;
    ctx.fillStyle = '#070A18';
    ctx.beginPath();
    ctx.moveTo(len, 0);
    ctx.lineTo(len * 0.22, -13);
    ctx.lineTo(-len * 0.6, -5);
    ctx.lineTo(-len * 0.72, 0);
    ctx.lineTo(-len * 0.6, 5);
    ctx.lineTo(len * 0.22, 13);
    ctx.closePath();
    ctx.fill();

    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha * 0.94;
    ctx.fillStyle = v.color;
    ctx.beginPath();
    ctx.moveTo(len * 0.96, 0);
    ctx.lineTo(len * 0.22, -9);
    ctx.lineTo(-len * 0.55, -2.5);
    ctx.lineTo(-len * 0.55, 2.5);
    ctx.lineTo(len * 0.22, 9);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = v.coreColor;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-len * 0.5, 0);
    ctx.lineTo(len * 0.95, 0);
    ctx.stroke();
    ctx.restore();
  }

  private drawBloodScytheBurst(
    ctx: CanvasRenderingContext2D,
    v: PooledSkillVfx,
    alpha: number,
    progress: number
  ): void {
    const r = v.radius * (0.65 + progress * 0.45);
    ctx.save();
    ctx.translate(Math.round(v.x), Math.round(v.y));

    for (let k = 0; k < 2; k++) {
      ctx.save();
      ctx.rotate(v.seed + k * Math.PI * 0.55 + progress * 2.1 * (k === 0 ? 1 : -1));
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = alpha * 0.82;
      ctx.fillStyle = '#19040B';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.95, -1.2, 1.2);
      ctx.arc(-16, 0, r * 0.72, 1.2, -1.2, true);
      ctx.closePath();
      ctx.fill();

      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = k === 0 ? v.color : '#FB7185';
      ctx.beginPath();
      ctx.arc(2, 0, r * 0.92, -1.14, 1.14);
      ctx.arc(-12, 0, r * 0.74, 1.14, -1.14, true);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  private drawVioletThunderPillar(
    ctx: CanvasRenderingContext2D,
    v: PooledSkillVfx,
    alpha: number,
    progress: number
  ): void {
    const h = v.radius * 2.2;
    const w = 42 * (1 - progress * 0.4);
    ctx.save();
    ctx.translate(Math.round(v.x), Math.round(v.y));

    // Dark silhouette spire
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = alpha * 0.68;
    ctx.fillStyle = '#140626';
    ctx.beginPath();
    ctx.moveTo(0, -h * 1.04);
    ctx.lineTo(w * 0.58, -h * 0.14);
    ctx.lineTo(w * 0.75, 4);
    ctx.lineTo(-w * 0.75, 4);
    ctx.lineTo(-w * 0.58, -h * 0.14);
    ctx.closePath();
    ctx.fill();

    // Luminous violet plasma core
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha * 0.64;
    ctx.fillStyle = v.color;
    ctx.beginPath();
    ctx.moveTo(0, -h);
    ctx.lineTo(w * 0.42, -h * 0.12);
    ctx.lineTo(w * 0.56, 2);
    ctx.lineTo(-w * 0.56, 2);
    ctx.lineTo(-w * 0.42, -h * 0.12);
    ctx.closePath();
    ctx.fill();

    // Jagged inner lightning bolt down pillar center + secondary arc
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -h);
    for (let s = 1; s <= 5; s++) {
      const jitter = Math.sin(v.seed * 19 + s * 7.1 + progress * 12) * 14;
      ctx.lineTo(jitter, -h + (h * s) / 5);
    }
    ctx.stroke();

    ctx.strokeStyle = v.coreColor;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(4, -h * 0.9);
    for (let s = 1; s <= 4; s++) {
      const jitter = Math.cos(v.seed * 13 + s * 6.4 + progress * 14) * 16;
      ctx.lineTo(jitter, -h * 0.9 + (h * 0.9 * s) / 4);
    }
    ctx.stroke();

    // Ground impact rune ring
    ctx.strokeStyle = v.accentColor;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.ellipse(0, 0, 50 * (0.5 + progress * 0.65), 12, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  private drawFloorShadowSpikes(
    ctx: CanvasRenderingContext2D,
    v: PooledSkillVfx,
    alpha: number,
    progress: number
  ): void {
    const count = Math.min(12, Math.max(5, v.orbitCount));
    const erupt = Math.min(1, progress * 3.2);
    ctx.save();
    ctx.translate(Math.round(v.x), Math.round(v.y));

    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = alpha * 0.92;
    ctx.fillStyle = '#090614';
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const frac = count === 1 ? 0 : i / (count - 1) - 0.5;
      const sx = frac * v.radius * 1.5;
      const sh = (46 + (i % 2) * 20) * erupt;
      ctx.moveTo(sx - 10, 4);
      ctx.lineTo(sx + Math.sin(v.seed + i) * 5, -sh);
      ctx.lineTo(sx + 10, 4);
      ctx.closePath();
    }
    ctx.fill();

    ctx.globalCompositeOperation = 'lighter';
    ctx.lineWidth = 2;
    for (let i = 0; i < count; i++) {
      const frac = count === 1 ? 0 : i / (count - 1) - 0.5;
      const sx = frac * v.radius * 1.5;
      const sh = (46 + (i % 2) * 20) * erupt;
      ctx.strokeStyle = i % 2 === 0 ? v.color : v.coreColor;
      ctx.beginPath();
      ctx.moveTo(sx - 10, 4);
      ctx.lineTo(sx + Math.sin(v.seed + i) * 5, -sh);
      ctx.lineTo(sx + 10, 4);
      ctx.closePath();
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawRazorWhirlAura(
    ctx: CanvasRenderingContext2D,
    v: PooledSkillVfx,
    alpha: number,
    progress: number
  ): void {
    const r = v.radius;
    const count = Math.max(4, v.orbitCount);
    ctx.save();
    ctx.translate(Math.round(v.x), Math.round(v.y));
    ctx.globalCompositeOperation = 'lighter';

    ctx.globalAlpha = alpha * 0.45;
    ctx.strokeStyle = v.color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, r, r * 0.48, 0, 0, Math.PI * 2);
    ctx.stroke();

    const rot = v.seed + progress * Math.PI * 6;
    for (let i = 0; i < count; i++) {
      const a = rot + (i * Math.PI * 2) / count;
      const ox = Math.cos(a) * r;
      const oy = Math.sin(a) * r * 0.48;
      ctx.save();
      ctx.translate(ox, oy);
      ctx.rotate(a + Math.PI * 0.5);
      ctx.globalAlpha = alpha * 0.95;
      ctx.fillStyle = i % 2 === 0 ? v.coreColor : v.accentColor;
      ctx.beginPath();
      ctx.moveTo(12, 0);
      ctx.lineTo(-4, -4);
      ctx.lineTo(-9, 0);
      ctx.lineTo(-4, 4);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  private drawCrescentBoomerang(
    ctx: CanvasRenderingContext2D,
    v: PooledSkillVfx,
    alpha: number,
    progress: number
  ): void {
    const r = Math.max(24, v.radius * 0.34);
    ctx.save();
    ctx.translate(Math.round(v.x), Math.round(v.y));
    ctx.rotate(v.seed + progress * Math.PI * 8);

    ctx.globalAlpha = alpha * 0.82;
    ctx.fillStyle = '#0D061A';
    ctx.beginPath();
    ctx.arc(0, 0, r, -1.5, 1.5);
    ctx.arc(-10, 0, r * 0.65, 1.5, -1.5, true);
    ctx.closePath();
    ctx.fill();

    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha * 0.95;
    ctx.fillStyle = v.color;
    ctx.beginPath();
    ctx.arc(2, 0, r * 0.96, -1.4, 1.4);
    ctx.arc(-8, 0, r * 0.68, 1.4, -1.4, true);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = v.coreColor;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.restore();
  }

  private drawVerticalShockwave(
    ctx: CanvasRenderingContext2D,
    v: PooledSkillVfx,
    alpha: number,
    progress: number
  ): void {
    const w = 44 * (1 - progress * 0.35);
    const h = v.radius * (1.2 + progress * 0.55);
    ctx.save();
    ctx.translate(Math.round(v.x), Math.round(v.y));

    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = alpha * 0.72;
    ctx.fillStyle = '#180804';
    ctx.beginPath();
    ctx.moveTo(-w * 0.6, 8);
    ctx.quadraticCurveTo(0, -h * 1.15, w * 0.6, 8);
    ctx.closePath();
    ctx.fill();

    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha * 0.92;
    ctx.fillStyle = v.color;
    ctx.beginPath();
    ctx.moveTo(-w * 0.42, 6);
    ctx.quadraticCurveTo(0, -h * 1.05, w * 0.42, 6);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = v.coreColor;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-w * 0.25, 4);
    ctx.lineTo(0, -h * 0.95);
    ctx.lineTo(w * 0.25, 4);
    ctx.stroke();
    ctx.restore();
  }

  private drawCosmicNeedleRain(
    ctx: CanvasRenderingContext2D,
    v: PooledSkillVfx,
    alpha: number,
    progress: number
  ): void {
    ctx.save();
    const dx = v.tx - v.x;
    const dy = v.ty - v.y;
    const ang = Math.atan2(dy, dx);
    const curX = v.x + dx * Math.min(1, progress * 1.25);
    const curY = v.y + dy * Math.min(1, progress * 1.25);

    ctx.translate(curX, curY);
    ctx.rotate(ang);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha * 0.95;

    ctx.fillStyle = v.color;
    ctx.beginPath();
    ctx.moveTo(20, 0);
    ctx.lineTo(-14, -3.5);
    ctx.lineTo(-22, 0);
    ctx.lineTo(-14, 3.5);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = v.coreColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-28, 0);
    ctx.lineTo(20, 0);
    ctx.stroke();
    ctx.restore();
  }

  private drawBossCleaveArc(
    ctx: CanvasRenderingContext2D,
    v: PooledSkillVfx,
    alpha: number,
    progress: number
  ): void {
    const r = v.radius * (0.78 + progress * 0.28);
    ctx.save();
    ctx.translate(Math.round(v.x), Math.round(v.y));
    ctx.scale(v.facing, 1);

    ctx.globalAlpha = alpha * 0.85;
    ctx.fillStyle = '#140507';
    ctx.beginPath();
    ctx.arc(0, 0, r, -1.15, 1.15);
    ctx.arc(-18, 0, r * 0.72, 1.15, -1.15, true);
    ctx.closePath();
    ctx.fill();

    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha * 0.94;
    ctx.fillStyle = v.color;
    ctx.beginPath();
    ctx.arc(2, 0, r * 0.96, -1.08, 1.08);
    ctx.arc(-12, 0, r * 0.76, 1.08, -1.08, true);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = v.coreColor;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  }

  private drawBossShockwave(
    ctx: CanvasRenderingContext2D,
    v: PooledSkillVfx,
    alpha: number,
    progress: number
  ): void {
    const rx = v.radius * (0.4 + progress * 0.85);
    ctx.save();
    ctx.translate(Math.round(v.x), Math.round(v.y));

    ctx.globalAlpha = alpha * 0.75;
    ctx.strokeStyle = '#09060E';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, Math.max(12, rx * 0.26), 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha * 0.92;
    ctx.strokeStyle = v.color;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, Math.max(12, rx * 0.26), 0, 0, Math.PI * 2);
    ctx.stroke();

    // Jagged ground impact fissures erupting upward
    for (let k = -2; k <= 2; k++) {
      const fx = k * rx * 0.32;
      const fh = (36 - Math.abs(k) * 7) * (1 - progress * 0.45);
      ctx.fillStyle = k === 0 ? v.coreColor : v.accentColor;
      ctx.beginPath();
      ctx.moveTo(fx - 7, 2);
      ctx.lineTo(fx, -fh);
      ctx.lineTo(fx + 7, 2);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  private drawAbyssalShieldBarrier(
    ctx: CanvasRenderingContext2D,
    v: PooledSkillVfx,
    alpha: number,
    progress: number
  ): void {
    const r = v.radius * (0.86 + Math.sin(progress * Math.PI) * 0.16);
    ctx.save();
    ctx.translate(Math.round(v.x), Math.round(v.y));

    // Jagged skin-matched shield outline with glowing pixel-crest flares
    ctx.globalAlpha = alpha * 0.48;
    ctx.fillStyle =
      v.variant === 'soulfire'
        ? '#061A2B'
        : v.variant === 'thundersoul'
          ? '#1F1605'
          : v.variant === 'crimson_thorn'
            ? '#1C050D'
            : v.variant === 'starfall'
              ? '#061529'
              : '#120624';
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.05);
    ctx.lineTo(r * 0.78, -r * 0.62);
    ctx.lineTo(r * 0.72, r * 0.35);
    ctx.lineTo(0, r * 1.02);
    ctx.lineTo(-r * 0.72, r * 0.35);
    ctx.lineTo(-r * 0.78, -r * 0.62);
    ctx.closePath();
    ctx.fill();

    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha * 0.92;
    ctx.strokeStyle = v.color;
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.strokeStyle = v.coreColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.88);
    ctx.lineTo(r * 0.62, -r * 0.5);
    ctx.lineTo(r * 0.56, r * 0.26);
    ctx.lineTo(0, r * 0.84);
    ctx.lineTo(-r * 0.56, r * 0.26);
    ctx.lineTo(-r * 0.62, -r * 0.5);
    ctx.closePath();
    ctx.stroke();

    // Orbiting skin-matched motifs along shield perimeter
    const spikeCount = Math.max(6, v.orbitCount);
    for (let i = 0; i < spikeCount; i++) {
      const ang = v.seed + (i * Math.PI * 2) / spikeCount + progress * 1.4;
      const sx = Math.cos(ang) * r * 0.88;
      const sy = Math.sin(ang) * r * 0.92;
      ctx.fillStyle = i % 2 === 0 ? v.coreColor : v.accentColor;
      if (v.variant === 'starfall') {
        ctx.beginPath();
        ctx.moveTo(sx, sy - 5);
        ctx.lineTo(sx + 1.6, sy - 1.6);
        ctx.lineTo(sx + 5, sy);
        ctx.lineTo(sx + 1.6, sy + 1.6);
        ctx.lineTo(sx, sy + 5);
        ctx.lineTo(sx - 1.6, sy + 1.6);
        ctx.lineTo(sx - 5, sy);
        ctx.lineTo(sx - 1.6, sy - 1.6);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.moveTo(sx, sy - 4);
        ctx.lineTo(sx + 3.5, sy);
        ctx.lineTo(sx, sy + 4);
        ctx.lineTo(sx - 3.5, sy);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();
  }

  private drawAstralLightCross(
    ctx: CanvasRenderingContext2D,
    v: PooledSkillVfx,
    alpha: number,
    progress: number
  ): void {
    // Lyria Skill 1 (Abyssal Light): Multi-stop blue->gold->white 4-point star flare & piercing light beam
    const r = v.radius * (0.72 + Math.sin(Math.min(1, progress * 1.6) * Math.PI * 0.5) * 0.36);
    ctx.save();
    ctx.translate(Math.round(v.x), Math.round(v.y));

    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha * 0.85;
    drawCachedGlow(
      ctx,
      `astral_cross_${v.color}_${v.coreColor}`,
      [
        [0, 'rgba(255, 255, 255, 0.88)'],
        [0.35, v.coreColor],
        [0.7, v.color],
        [1, 'rgba(15, 23, 42, 0)'],
      ],
      0,
      0,
      r
    );

    // 4-point sharp celestial cross flare (layered crisp fills)
    ctx.rotate(v.angle);
    for (const rot of [0, Math.PI * 0.5]) {
      ctx.save();
      ctx.rotate(rot);
      ctx.globalAlpha = alpha * 0.72;
      ctx.fillStyle = v.color;
      ctx.beginPath();
      ctx.moveTo(-r * 1.12, 0);
      ctx.quadraticCurveTo(0, -14 * alpha, r * 1.12, 0);
      ctx.quadraticCurveTo(0, 14 * alpha, -r * 1.12, 0);
      ctx.fill();

      ctx.globalAlpha = alpha * 0.96;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(-r * 0.72, 0);
      ctx.quadraticCurveTo(0, -6 * alpha, r * 0.72, 0);
      ctx.quadraticCurveTo(0, 6 * alpha, -r * 0.72, 0);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  private drawDivineHaloShield(
    ctx: CanvasRenderingContext2D,
    v: PooledSkillVfx,
    alpha: number,
    progress: number
  ): void {
    // Lyria Divine Shield: golden-turquoise multi-ring astral halo + 4 orbiting luminous orbs
    const r = v.radius * (0.9 + Math.sin(progress * Math.PI) * 0.12);
    ctx.save();
    ctx.translate(Math.round(v.x), Math.round(v.y));
    ctx.globalCompositeOperation = 'lighter';

    ctx.globalAlpha = alpha * 0.9;
    drawCachedGlow(
      ctx,
      'divine_halo_ring',
      [
        [0, 'rgba(56, 189, 248, 0)'],
        [0.48, 'rgba(56, 189, 248, 0)'],
        [0.72, 'rgba(250, 204, 21, 0.25)'],
        [0.9, 'rgba(125, 211, 252, 0.45)'],
        [1, 'rgba(56, 189, 248, 0)'],
      ],
      0,
      0,
      r
    );

    ctx.strokeStyle = v.coreColor;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.84, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = v.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.64, 0, Math.PI * 2);
    ctx.stroke();

    const rot = v.seed + progress * Math.PI * 2.2;
    for (let i = 0; i < 4; i++) {
      const a = rot + (i * Math.PI) / 2;
      const ox = Math.cos(a) * r * 0.84;
      const oy = Math.sin(a) * r * 0.84;
      drawCachedGlow(
        ctx,
        `divine_orb_${v.accentColor}`,
        [
          [0, '#FFFFFF'],
          [0.45, v.accentColor],
          [1, 'rgba(56, 189, 248, 0)'],
        ],
        ox,
        oy,
        11
      );
    }
    ctx.restore();
  }

  private drawDarkTomeAura(
    ctx: CanvasRenderingContext2D,
    v: PooledSkillVfx,
    alpha: number,
    progress: number
  ): void {
    // Lyria Dark Tome: floating turquoise rune seal & layered expanding blue-gold shockwaves
    const r = v.radius * (0.65 + progress * 0.42);
    ctx.save();
    ctx.translate(Math.round(v.x), Math.round(v.y));

    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha * 0.9;
    drawCachedGlow(
      ctx,
      'dark_tome_seal',
      [
        [0, 'rgba(45, 212, 191, 0.35)'],
        [0.6, 'rgba(14, 165, 233, 0.24)'],
        [1, 'rgba(15, 23, 42, 0)'],
      ],
      0,
      0,
      r
    );

    ctx.rotate(v.seed + progress * 2.5);
    ctx.strokeStyle = v.coreColor;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const rad = i % 2 === 0 ? r * 0.9 : r * 0.56;
      const px = Math.cos(a) * rad;
      const py = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();

    ctx.strokeStyle = v.color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.95, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  private drawEmberTripleCrescent(
    ctx: CanvasRenderingContext2D,
    v: PooledSkillVfx,
    alpha: number,
    progress: number
  ): void {
    // Ren Katana & Blink Slash: structured tapered 16-bit crescents (#09090B -> #991B1B -> #F59E0B -> #FEF9C3)
    const count = Math.max(1, Math.min(3, Math.round(v.orbitCount || 1)));
    const baseR = v.radius * (0.82 + progress * 0.24);
    const SEGS = 16;
    const span = count === 1 ? 1.85 : 2.15;
    const aStart = -span * 0.5;
    const offsets = count === 1 ? [0] : count === 2 ? [-0.18, 0.22] : [-0.28, 0, 0.28];

    ctx.save();
    ctx.translate(Math.round(v.x), Math.round(v.y));
    ctx.scale(v.facing, 1);

    const buildCrescent = (rad: number, belly: number) => {
      ctx.beginPath();
      for (let s = 0; s <= SEGS; s++) {
        const t = s / SEGS;
        const ang = aStart + span * t;
        const w = Math.pow(Math.sin(t * Math.PI), 0.78) * belly;
        const ro = rad + w * 0.45;
        const px = Math.cos(ang) * ro;
        const py = Math.sin(ang) * ro;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      for (let s = SEGS; s >= 0; s--) {
        const t = s / SEGS;
        const ang = aStart + span * t;
        const w = Math.pow(Math.sin(t * Math.PI), 0.78) * belly;
        const ri = Math.max(8, rad - w * 0.85);
        ctx.lineTo(Math.cos(ang) * ri, Math.sin(ang) * ri);
      }
      ctx.closePath();
    };

    for (let k = 0; k < offsets.length; k++) {
      const r = baseR * (1 - k * 0.11);
      const belly = (count === 1 ? 15 : 17 - k * 2.5) * (0.65 + 0.35 * alpha);
      ctx.save();
      ctx.rotate(v.angle + offsets[k]);

      // Layer 1: sharp charcoal/obsidian outer shadow sheath
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = alpha * 0.82;
      ctx.fillStyle = '#09090B';
      buildCrescent(r + 1.5, belly + 4);
      ctx.fill();

      // Layer 2: rich crimson -> ember orange -> molten gold layered solid crescents
      ctx.globalAlpha = alpha * (k === 0 || offsets.length === 1 ? 0.88 : 0.72);
      ctx.fillStyle = v.accentColor || '#DC2626';
      buildCrescent(r, belly);
      ctx.fill();

      ctx.globalAlpha = alpha * (k === 0 || offsets.length === 1 ? 0.92 : 0.75);
      ctx.fillStyle = v.color || '#F59E0B';
      buildCrescent(r + 1.2, belly * 0.56);
      ctx.fill();

      // Layer 3: razor-thin luminous white-gold cutting edge along outer rim
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = alpha * 0.94;
      ctx.strokeStyle = v.coreColor || '#FEF9C3';
      ctx.lineWidth = k === 0 || offsets.length === 1 ? 2.4 : 1.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let s = 1; s < SEGS; s++) {
        const t = s / SEGS;
        const ang = aStart + span * t;
        const w = Math.pow(Math.sin(t * Math.PI), 0.78) * belly;
        const rRim = r + w * 0.32;
        const px = Math.cos(ang) * rRim;
        const py = Math.sin(ang) * rRim;
        if (s === 1) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Neat small tapered ember flecks along arc tips (no squares)
      if (k === 0) {
        for (let e = 0; e < 3; e++) {
          const et = 0.22 + e * 0.28 + progress * 0.12;
          const eAng = aStart + span * Math.min(0.95, et);
          const er = r + 7 + e * 4 + progress * 10;
          const ex = Math.cos(eAng) * er;
          const ey = Math.sin(eAng) * er;
          ctx.fillStyle = e === 1 ? '#FEF9C3' : v.color || '#F59E0B';
          ctx.globalAlpha = alpha * 0.85;
          ctx.beginPath();
          ctx.moveTo(ex + Math.cos(eAng) * 5, ey + Math.sin(eAng) * 5);
          ctx.lineTo(ex - Math.sin(eAng) * 1.5, ey + Math.cos(eAng) * 1.5);
          ctx.lineTo(ex - Math.cos(eAng) * 6, ey - Math.sin(eAng) * 6);
          ctx.lineTo(ex + Math.sin(eAng) * 1.5, ey - Math.cos(eAng) * 1.5);
          ctx.closePath();
          ctx.fill();
        }
      }
      ctx.restore();
    }
    ctx.restore();
  }

  private drawStardustStarWave(
    ctx: CanvasRenderingContext2D,
    v: PooledSkillVfx,
    alpha: number,
    progress: number
  ): void {
    // Seraphina Celestial Staff wave: multi-layered violet -> magenta-pink -> starlight white curved blast
    const r = v.radius * (0.75 + progress * 0.34);
    ctx.save();
    ctx.translate(Math.round(v.x), Math.round(v.y));
    ctx.scale(v.facing, 1);

    ctx.globalAlpha = alpha * 0.78;
    ctx.fillStyle = '#1B072E';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.98, -1.24, 1.24);
    ctx.arc(-16, 0, r * 0.74, 1.24, -1.24, true);
    ctx.closePath();
    ctx.fill();

    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha * 0.86;
    ctx.fillStyle = v.color;
    ctx.beginPath();
    ctx.arc(4, 0, r * 0.95, -1.16, 1.16);
    ctx.arc(-11, 0, r * 0.78, 1.16, -1.16, true);
    ctx.closePath();
    ctx.fill();

    ctx.globalAlpha = alpha * 0.92;
    ctx.fillStyle = v.accentColor;
    ctx.beginPath();
    ctx.arc(6, 0, r * 0.95, -1.04, 1.04);
    ctx.arc(-4, 0, r * 0.84, 1.04, -1.04, true);
    ctx.closePath();
    ctx.fill();

    // Central 4-point stardust glint
    const gx = r * 0.88;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(gx, -14 * alpha);
    ctx.lineTo(gx + 5, -5);
    ctx.lineTo(gx + 14 * alpha, 0);
    ctx.lineTo(gx + 5, 5);
    ctx.lineTo(gx, 14 * alpha);
    ctx.lineTo(gx - 5, 5);
    ctx.lineTo(gx - 14 * alpha, 0);
    ctx.lineTo(gx - 5, -5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  private drawArcaneRuneShield(
    ctx: CanvasRenderingContext2D,
    v: PooledSkillVfx,
    alpha: number,
    progress: number
  ): void {
    // Seraphina Arcane Shield: layered violet-pink circular magic barrier with 4-point star & crescent moon arc
    const r = v.radius * (0.88 + Math.sin(progress * Math.PI) * 0.12);
    ctx.save();
    ctx.translate(Math.round(v.x), Math.round(v.y));
    ctx.globalCompositeOperation = 'lighter';

    ctx.globalAlpha = alpha * 0.9;
    drawCachedGlow(
      ctx,
      'arcane_rune_shield_glow',
      [
        [0, 'rgba(192, 132, 252, 0.04)'],
        [0.68, 'rgba(217, 70, 239, 0.28)'],
        [0.92, 'rgba(244, 114, 182, 0.45)'],
        [1, 'rgba(217, 70, 239, 0)'],
      ],
      0,
      0,
      r
    );

    ctx.strokeStyle = v.accentColor;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.9, 0, Math.PI * 2);
    ctx.stroke();

    // Sweeping crescent arc & star crests
    ctx.rotate(v.seed + progress * Math.PI * 2);
    ctx.strokeStyle = v.coreColor;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.72, -1.05, 1.05);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.72, Math.PI - 1.05, Math.PI + 1.05);
    ctx.stroke();
    ctx.restore();
  }

  private drawDemonStepWake(
    ctx: CanvasRenderingContext2D,
    v: PooledSkillVfx,
    alpha: number,
    progress: number
  ): void {
    ctx.save();
    const dx = v.tx - v.x;
    const dy = v.ty - v.y;
    const dist = Math.max(12, Math.hypot(dx, dy));
    ctx.translate(Math.round(v.x), Math.round(v.y));
    ctx.rotate(Math.atan2(dy, dx));
    ctx.globalCompositeOperation = 'lighter';

    // 3 razor aerodynamic sprint streaks trailing behind Velvera's Demon Step stride
    for (let lane = -1; lane <= 1; lane++) {
      const ly = lane * 11;
      ctx.globalAlpha = alpha * (lane === 0 ? 0.9 : 0.65);
      ctx.strokeStyle = lane === 0 ? v.coreColor : v.color;
      ctx.lineWidth = lane === 0 ? 3 : 1.8;
      ctx.beginPath();
      ctx.moveTo(dist * 0.08, ly);
      if (v.variant === 'thundersoul') {
        const segs = 4;
        for (let s = 1; s < segs; s++) {
          ctx.lineTo((dist * s) / segs, ly + (s % 2 === 0 ? -5 : 5));
        }
      }
      ctx.lineTo(dist, ly * 0.4);
      ctx.stroke();
    }

    // Skin-matched sprint wake crests along stride corridor
    const count = 4;
    for (let i = 0; i < count; i++) {
      const px = (dist * (i + 0.5)) / count;
      const py = ((i % 2 === 0 ? -1 : 1) * 9) * (1 - progress * 0.4);
      ctx.globalAlpha = alpha * 0.85;
      ctx.fillStyle = i % 2 === 0 ? v.coreColor : v.accentColor;
      if (v.variant === 'starfall') {
        const sr = 5.5 * alpha;
        ctx.beginPath();
        ctx.moveTo(px, py - sr);
        ctx.lineTo(px + sr * 0.35, py);
        ctx.lineTo(px, py + sr);
        ctx.lineTo(px - sr * 0.35, py);
        ctx.closePath();
        ctx.fill();
      } else if (v.variant === 'crimson_thorn') {
        ctx.beginPath();
        ctx.moveTo(px + 7, py);
        ctx.lineTo(px - 4, py - 5);
        ctx.lineTo(px - 1, py + 4);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.moveTo(px + 6, py);
        ctx.lineTo(px - 5, py - 3.5);
        ctx.lineTo(px - 5, py + 3.5);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();
  }

  private drawRenVanishFlash(
    ctx: CanvasRenderingContext2D,
    v: PooledSkillVfx,
    alpha: number,
    progress: number
  ): void {
    // Compressed spatial-collapse sheath snap at Ren's blink origin
    const len = v.radius * (0.9 + progress * 0.5);
    ctx.save();
    ctx.translate(Math.round(v.x), Math.round(v.y));
    ctx.globalAlpha = alpha * 0.88;
    ctx.fillStyle = '#09070B';
    ctx.beginPath();
    ctx.moveTo(-len, 0);
    ctx.lineTo(0, -6 * alpha);
    ctx.lineTo(len, 0);
    ctx.lineTo(0, 6 * alpha);
    ctx.closePath();
    ctx.fill();

    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = v.coreColor;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-len * 1.1, 0);
    ctx.lineTo(len * 1.1, 0);
    ctx.stroke();

    ctx.strokeStyle = v.accentColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(8, 22 * (1 - progress * 0.55)), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  private drawRenBlinkTear(
    ctx: CanvasRenderingContext2D,
    v: PooledSkillVfx,
    alpha: number,
    progress: number
  ): void {
    const dx = v.tx - v.x;
    const dy = v.ty - v.y;
    const len = Math.max(10, Math.hypot(dx, dy));
    ctx.save();
    ctx.translate(Math.round(v.x), Math.round(v.y));
    ctx.rotate(Math.atan2(dy, dx));

    // Pitch-black katana spatial-tear core
    ctx.globalAlpha = alpha * 0.86;
    ctx.fillStyle = '#050408';
    ctx.beginPath();
    ctx.moveTo(0, -3.5 * alpha);
    ctx.lineTo(len, -1);
    ctx.lineTo(len, 1);
    ctx.lineTo(0, 3.5 * alpha);
    ctx.closePath();
    ctx.fill();

    // Razor ember-gold & crimson edges along spatial cut
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha * 0.96;
    ctx.strokeStyle = v.coreColor;
    ctx.lineWidth = Math.max(1.5, 3 * alpha);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(len, 0);
    ctx.stroke();

    ctx.strokeStyle = v.accentColor;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(len * 0.08, -5 * alpha);
    ctx.lineTo(len * 0.92, 3 * alpha);
    ctx.stroke();

    // Small diagonal ember cuts snapping across the tear
    for (let s = 1; s <= 3; s++) {
      const sx = (len * s) / 4;
      const spread = (8 + progress * 8) * alpha;
      ctx.strokeStyle = s % 2 === 0 ? v.color : v.accentColor;
      ctx.beginPath();
      ctx.moveTo(sx - 6, -spread);
      ctx.lineTo(sx + 6, spread);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawReaperShadowWake(
    ctx: CanvasRenderingContext2D,
    v: PooledSkillVfx,
    alpha: number,
    progress: number
  ): void {
    const dx = v.tx - v.x;
    const dy = v.ty - v.y;
    const dist = Math.max(12, Math.hypot(dx, dy));
    ctx.save();
    ctx.translate(Math.round(v.x), Math.round(v.y));
    ctx.rotate(Math.atan2(dy, dx));

    // Dark-ink serrated reaper shroud ribbon
    ctx.globalAlpha = alpha * 0.78;
    ctx.fillStyle = '#090412';
    ctx.beginPath();
    ctx.moveTo(0, -18 * alpha);
    ctx.lineTo(dist * 0.28, -9 * alpha);
    ctx.lineTo(dist * 0.48, -14 * alpha);
    ctx.lineTo(dist * 0.74, -6 * alpha);
    ctx.lineTo(dist, 0);
    ctx.lineTo(dist * 0.74, 6 * alpha);
    ctx.lineTo(dist * 0.48, 14 * alpha);
    ctx.lineTo(dist * 0.28, 9 * alpha);
    ctx.lineTo(0, 18 * alpha);
    ctx.closePath();
    ctx.fill();

    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha * 0.92;
    ctx.strokeStyle = v.color;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(4, -7 * alpha);
    ctx.quadraticCurveTo(dist * 0.52, 6 * alpha, dist, 0);
    ctx.stroke();

    // Crimson-violet reaper moon shards trailing behind dash tip
    for (let m = 0; m < 2; m++) {
      const mx = dist * (0.34 + m * 0.34);
      const my = (m === 0 ? -11 : 10) * alpha;
      ctx.fillStyle = m === 0 ? v.accentColor : v.coreColor;
      ctx.beginPath();
      ctx.moveTo(mx + 12, my);
      ctx.lineTo(mx - 6, my - 5);
      ctx.lineTo(mx - 2, my);
      ctx.lineTo(mx - 6, my + 5);
      ctx.closePath();
      ctx.fill();
    }

    // Twin crescent scythe cleave arcs at destination apex
    const cx = dist * (0.72 + progress * 0.26);
    ctx.strokeStyle = v.coreColor;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(cx, 0, 24 * alpha, -1.12, 1.12);
    ctx.stroke();
    ctx.strokeStyle = v.accentColor;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(cx - 8, 0, 17 * alpha, -0.95, 0.95);
    ctx.stroke();
    ctx.restore();
  }

  private drawChiFlameSurge(
    ctx: CanvasRenderingContext2D,
    v: PooledSkillVfx,
    alpha: number,
    progress: number
  ): void {
    const dx = v.tx - v.x;
    const dy = v.ty - v.y;
    const dist = Math.max(20, Math.hypot(dx, dy));
    ctx.save();
    ctx.translate(Math.round(v.x), Math.round(v.y));
    ctx.rotate(Math.atan2(dy, dx));

    // Sweeping dark-ink Phoenix Chi flame-wing silhouette behind surge
    ctx.globalAlpha = alpha * 0.68;
    ctx.fillStyle = '#1E0804';
    ctx.beginPath();
    ctx.moveTo(dist * 0.96, 0);
    ctx.quadraticCurveTo(dist * 0.48, -28 * alpha, 0, -24 * alpha);
    ctx.lineTo(dist * 0.14, -7);
    ctx.lineTo(0, 0);
    ctx.lineTo(dist * 0.14, 7);
    ctx.lineTo(0, 24 * alpha);
    ctx.quadraticCurveTo(dist * 0.48, 28 * alpha, dist * 0.96, 0);
    ctx.closePath();
    ctx.fill();

    ctx.globalCompositeOperation = 'lighter';
    // Dual Phoenix Flame Wing blades flaring backward from impact fist
    for (const sgn of [-1, 1] as const) {
      ctx.globalAlpha = alpha * 0.88;
      ctx.fillStyle = v.color;
      ctx.beginPath();
      ctx.moveTo(dist * 0.84, sgn * 3);
      ctx.quadraticCurveTo(dist * 0.42, sgn * (28 + progress * 8), 2, sgn * 22);
      ctx.quadraticCurveTo(dist * 0.34, sgn * 12, dist * 0.62, sgn * 2);
      ctx.closePath();
      ctx.fill();

      // Feather-ember darts trailing the wing sweep
      ctx.fillStyle = v.coreColor;
      ctx.beginPath();
      ctx.moveTo(dist * 0.46, sgn * 16);
      ctx.lineTo(dist * 0.24, sgn * 26);
      ctx.lineTo(dist * 0.32, sgn * 15);
      ctx.closePath();
      ctx.fill();
    }

    // Twin tapered V-shaped sonic fist shock-chevrons breaking forward
    for (let ring = 0; ring < 2; ring++) {
      const rx = dist * (0.38 + ring * 0.36);
      const ry = (19 + ring * 7) * (0.85 + progress * 0.3);
      ctx.globalAlpha = alpha * (0.9 - ring * 0.15);
      ctx.strokeStyle = ring === 0 ? v.accentColor : v.coreColor;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(rx - 14, -ry);
      ctx.lineTo(rx + 6, 0);
      ctx.lineTo(rx - 14, ry);
      ctx.stroke();
    }

    // Tapered golden spear tip core
    ctx.globalAlpha = alpha * 0.95;
    ctx.fillStyle = v.coreColor;
    ctx.beginPath();
    ctx.moveTo(dist + 8, 0);
    ctx.lineTo(dist * 0.22, -4.5);
    ctx.lineTo(0, 0);
    ctx.lineTo(dist * 0.22, 4.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  private drawStarlightBlinkSigil(
    ctx: CanvasRenderingContext2D,
    v: PooledSkillVfx,
    alpha: number,
    progress: number
  ): void {
    const r = v.radius * (0.65 + progress * 0.35);
    ctx.save();
    ctx.translate(Math.round(v.x), Math.round(v.y));

    // Dark celestial outline ring
    ctx.globalAlpha = alpha * 0.65;
    ctx.strokeStyle = '#120624';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.68, 0, Math.PI * 2);
    ctx.stroke();

    ctx.globalCompositeOperation = 'lighter';
    // Twin opposing crescent moon astrolabe arcs
    ctx.save();
    ctx.rotate(v.seed - progress * 3.2);
    for (let c = 0; c < 2; c++) {
      ctx.rotate(Math.PI);
      ctx.globalAlpha = alpha * 0.88;
      ctx.strokeStyle = c === 0 ? v.color : v.accentColor;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.72, -0.85, 0.85);
      ctx.stroke();
    }
    ctx.restore();

    ctx.rotate(v.seed + progress * Math.PI * 2.5);
    const sr = r * 0.62;
    const si = sr * 0.24;
    ctx.fillStyle = v.coreColor;
    ctx.globalAlpha = alpha * 0.94;
    ctx.beginPath();
    ctx.moveTo(0, -sr);
    ctx.lineTo(si, -si);
    ctx.lineTo(sr, 0);
    ctx.lineTo(si, si);
    ctx.lineTo(0, sr);
    ctx.lineTo(-si, si);
    ctx.lineTo(-sr, 0);
    ctx.lineTo(-si, -si);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  private drawAstralSigilGlide(
    ctx: CanvasRenderingContext2D,
    v: PooledSkillVfx,
    alpha: number,
    progress: number
  ): void {
    const dx = v.tx - v.x;
    const dy = v.ty - v.y;
    const dist = Math.max(16, Math.hypot(dx, dy));
    ctx.save();
    ctx.translate(Math.round(v.x), Math.round(v.y));
    ctx.rotate(Math.atan2(dy, dx));
    ctx.globalCompositeOperation = 'lighter';

    // Dual intertwined sinusoidal azure & gold Arcane Tome ribbons (never a flat line)
    for (let strand = 0; strand < 2; strand++) {
      const sign = strand === 0 ? 1 : -1;
      ctx.globalAlpha = alpha * (strand === 0 ? 0.86 : 0.72);
      ctx.strokeStyle = strand === 0 ? v.color : v.accentColor;
      ctx.lineWidth = strand === 0 ? 3.2 : 2.2;
      ctx.beginPath();
      const segs = 10;
      for (let s = 0; s <= segs; s++) {
        const t = s / segs;
        const rx = t * dist;
        const ry = Math.sin(t * Math.PI * 2.5 + progress * 6) * (10 + (1 - t) * 4) * sign;
        if (s === 0) ctx.moveTo(rx, ry);
        else ctx.lineTo(rx, ry);
      }
      ctx.stroke();
    }

    // 3 floating open Grimoire Rune Pages + 4-point celestial star glints along path
    for (let i = 0; i < 3; i++) {
      const gx = (dist * (i + 0.45)) / 3;
      const gy = Math.sin(progress * 8 + i * 2.1) * 11;
      const w = 8 * (0.75 + alpha * 0.25);
      const h = 11 * (0.75 + alpha * 0.25);
      ctx.globalAlpha = alpha * 0.92;
      ctx.fillStyle = '#0B1730';
      ctx.beginPath();
      ctx.moveTo(gx - w, gy - h * 0.6);
      ctx.lineTo(gx, gy - h * 0.35);
      ctx.lineTo(gx + w, gy - h * 0.6);
      ctx.lineTo(gx + w, gy + h * 0.6);
      ctx.lineTo(gx, gy + h * 0.35);
      ctx.lineTo(gx - w, gy + h * 0.6);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = i % 2 === 0 ? v.accentColor : v.coreColor;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Central celestial star glint inside tome glyph
      ctx.fillStyle = v.coreColor;
      ctx.fillRect(Math.round(gx - 1.5), Math.round(gy - 1.5), 3, 3);
    }
    ctx.restore();
  }

  private drawDragonManifestBreath(
    ctx: CanvasRenderingContext2D,
    v: PooledSkillVfx,
    alpha: number,
    progress: number
  ): void {
    const reach = v.radius;
    const expand = Math.sin(Math.min(1, progress * 1.9) * Math.PI * 0.5);
    const beamLen = reach * (0.38 + 0.62 * expand);
    const breathW = 28 * (0.65 + 0.45 * expand) * Math.min(1, alpha * 1.35);

    ctx.save();
    ctx.translate(Math.round(v.x), Math.round(v.y));
    ctx.scale(v.facing, 1);

    // 1. Crimson-Gold Scaled Dragon Neck & Roaring Head Silhouette behind/above Lyra
    ctx.save();
    ctx.translate(-12, -16 - Math.sin(progress * Math.PI) * 6);
    ctx.globalAlpha = alpha * 0.96;

    // Dark ink obsidian dragon silhouette outline
    ctx.fillStyle = '#180506';
    ctx.beginPath();
    ctx.moveTo(-64, 34); // lower neck scale
    ctx.lineTo(-56, -8); // back nape
    ctx.lineTo(-78, -32); // rear upper horn tip
    ctx.lineTo(-42, -26); // crown ridge
    ctx.lineTo(-52, -48); // tall crown horn tip
    ctx.lineTo(-18, -32); // brow crest
    ctx.lineTo(24, -22); // snout bridge
    ctx.lineTo(38, -14); // upper fang tip
    ctx.lineTo(20, -4); // upper jaw interior
    ctx.lineTo(8, -1); // roaring throat
    ctx.lineTo(32, 12); // lower jaw tip
    ctx.lineTo(8, 22); // chin spike
    ctx.lineTo(-24, 24); // throat ridge
    ctx.closePath();
    ctx.fill();

    // Inner Crimson Scales & Golden Brow Crest
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.moveTo(-58, 28);
    ctx.lineTo(-50, -6);
    ctx.lineTo(-22, -26);
    ctx.lineTo(20, -18);
    ctx.lineTo(31, -13);
    ctx.lineTo(14, -7);
    ctx.lineTo(2, -1);
    ctx.lineTo(25, 11);
    ctx.lineTo(6, 17);
    ctx.lineTo(-24, 18);
    ctx.closePath();
    ctx.fill();

    // Swept Molten-Gold Horns & Dorsal Spines
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.moveTo(-72, -29);
    ctx.lineTo(-34, -22);
    ctx.lineTo(-46, -43);
    ctx.lineTo(-18, -26);
    ctx.lineTo(-26, -15);
    ctx.lineTo(-48, -14);
    ctx.closePath();
    ctx.fill();

    // Sharp White-Gold Fangs inside roaring jaws
    ctx.fillStyle = '#FFFBEB';
    ctx.beginPath();
    ctx.moveTo(26, -13); ctx.lineTo(23, -5); ctx.lineTo(20, -12);
    ctx.moveTo(16, -10); ctx.lineTo(14, -3); ctx.lineTo(11, -9);
    ctx.moveTo(24, 10); ctx.lineTo(21, 3); ctx.lineTo(18, 9);
    ctx.closePath();
    ctx.fill();

    // Fierce Blazing Dragon Eye Slit
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.moveTo(-6, -19);
    ctx.lineTo(8, -17);
    ctx.lineTo(2, -12);
    ctx.lineTo(-9, -15);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 2. Blazing Forward Dragon Breath Beam & Serrated Shock Rings
    const mouthX = 18;
    const mouthY = -12;

    // Dark flame envelope beneath additive layer
    ctx.globalAlpha = alpha * 0.72;
    ctx.fillStyle = '#1E0604';
    ctx.beginPath();
    ctx.moveTo(mouthX, mouthY - 12);
    ctx.quadraticCurveTo(mouthX + beamLen * 0.55, mouthY - breathW * 1.15, mouthX + beamLen, mouthY);
    ctx.quadraticCurveTo(mouthX + beamLen * 0.55, mouthY + breathW * 1.15, mouthX, mouthY + 12);
    ctx.closePath();
    ctx.fill();

    ctx.globalCompositeOperation = 'lighter';
    // Cached warm muzzle bloom at dragon jaws
    drawCachedGlow(
      ctx,
      'dragon_breath_muzzle',
      [
        [0, 'rgba(254, 240, 138, 0.78)'],
        [0.45, 'rgba(249, 115, 22, 0.45)'],
        [1, 'rgba(220, 38, 38, 0)'],
      ],
      mouthX + 12,
      mouthY,
      54
    );

    // Outer crimson-orange dragon flame torrent
    ctx.globalAlpha = alpha * 0.9;
    ctx.fillStyle = '#EA580C';
    ctx.beginPath();
    ctx.moveTo(mouthX, mouthY - 10);
    ctx.quadraticCurveTo(mouthX + beamLen * 0.52, mouthY - breathW * 0.96, mouthX + beamLen, mouthY);
    ctx.quadraticCurveTo(mouthX + beamLen * 0.52, mouthY + breathW * 0.96, mouthX, mouthY + 10);
    ctx.closePath();
    ctx.fill();

    // Inner molten gold dragon energy beam
    ctx.globalAlpha = alpha * 0.95;
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.moveTo(mouthX, mouthY - 5.5);
    ctx.quadraticCurveTo(mouthX + beamLen * 0.5, mouthY - breathW * 0.52, mouthX + beamLen * 0.94, mouthY);
    ctx.quadraticCurveTo(mouthX + beamLen * 0.5, mouthY + breathW * 0.52, mouthX, mouthY + 5.5);
    ctx.closePath();
    ctx.fill();

    // White-hot center core lance
    ctx.fillStyle = '#FFFBEB';
    ctx.beginPath();
    ctx.moveTo(mouthX + 2, mouthY - 2.5);
    ctx.lineTo(mouthX + beamLen * 0.86, mouthY);
    ctx.lineTo(mouthX + 2, mouthY + 2.5);
    ctx.closePath();
    ctx.fill();

    // 3 serrated forward dragon-breath shock rings + flame fang darts
    for (let ring = 0; ring < 3; ring++) {
      const rx = mouthX + beamLen * (0.24 + ring * 0.28);
      const ry = breathW * (0.95 - ring * 0.14);
      ctx.globalAlpha = alpha * (0.88 - ring * 0.14);
      ctx.strokeStyle = ring === 1 ? '#FFFBEB' : '#FACC15';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(rx - 10, mouthY - ry);
      ctx.lineTo(rx + 8, mouthY);
      ctx.lineTo(rx - 10, mouthY + ry);
      ctx.stroke();

      // Forward ember fang streak
      const fx = rx + 18 + progress * 24;
      const fy = mouthY + (ring % 2 === 0 ? -1 : 1) * (ry * 0.75);
      ctx.fillStyle = '#FB923C';
      ctx.beginPath();
      ctx.moveTo(fx + 10, fy);
      ctx.lineTo(fx - 7, fy - 3.5);
      ctx.lineTo(fx - 3, fy);
      ctx.lineTo(fx - 7, fy + 3.5);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  private drawRenBlinkSheetVfx(
    ctx: CanvasRenderingContext2D,
    v: PooledSkillVfx,
    alpha: number,
    progress: number
  ): void {
    const effectiveProgress =
      v.syncedProgress !== undefined && v.syncedProgress >= 0 ? v.syncedProgress : progress;
    const frameIdx = resolveRenBlinkKeyframeIndex(effectiveProgress);
    const rawVfxCanvas = getLoadedRenBlinkVfx24Frame(frameIdx);
    const skin = (v.variant as RenSkinId) ?? 'default';
    const vfxCanvas = rawVfxCanvas
      ? getSkinnedRenVfxCanvas(rawVfxCanvas, skin, `blink_vfx_${frameIdx}`)
      : null;
    const drawX = computeRenBlinkVisualX(v.x, v.tx, effectiveProgress);
    const drawY = v.y;

    if (!vfxCanvas) {
      // Safe immediate fallback while image decodes on first cast
      if (effectiveProgress < 0.25) {
        this.drawRenVanishFlash(ctx, v, alpha, effectiveProgress);
      } else {
        this.drawRenBlinkTear(ctx, v, alpha, effectiveProgress);
      }
      return;
    }

    ctx.save();
    ctx.translate(Math.round(drawX), Math.round(drawY));
    ctx.scale(v.facing, 1);
    ctx.globalAlpha =
      effectiveProgress > 0.88
        ? Math.max(0.25, ((1 - effectiveProgress) / 0.12) * 0.94)
        : 0.96;
    safeDrawImage(ctx, vfxCanvas, -72, -116, 144, 120);
    ctx.restore();
  }

  private drawRenBasicAtkSheetVfx(
    ctx: CanvasRenderingContext2D,
    v: PooledSkillVfx,
    alpha: number,
    progress: number
  ): void {
    const effectiveProgress =
      v.syncedProgress !== undefined && v.syncedProgress >= 0 ? v.syncedProgress : progress;
    const frameIdx = resolveRenBasicAtkKeyframeIndex(effectiveProgress);
    const rawVfxCanvas = getLoadedRenBasicAtkVfx24Frame(frameIdx);
    const skin = (v.variant as RenSkinId) ?? 'default';
    const vfxCanvas = rawVfxCanvas
      ? getSkinnedRenVfxCanvas(rawVfxCanvas, skin, `basic_vfx_${frameIdx}`)
      : null;

    if (!vfxCanvas) {
      this.drawEmberTripleCrescent(ctx, v, alpha, effectiveProgress);
      return;
    }

    ctx.save();
    ctx.translate(Math.round(v.x), Math.round(v.y));
    ctx.scale(v.facing, 1);
    ctx.globalAlpha =
      effectiveProgress > 0.88
        ? Math.max(0.25, ((1 - effectiveProgress) / 0.12) * 0.95)
        : 0.95;
    safeDrawImage(ctx, vfxCanvas, -72, -116, 144, 120);
    ctx.restore();
  }
}

/**
 * Shapedcrimson-gold target eye reticle rendered on monsters & bosses for Ren's Weakness Sight passive.
 * Strictly layered circular/diamond/eye geometry (never box/rect shaped!).
 */
export function drawWeaknessSightReticle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  time: number,
  isBoss: boolean
): void {
  const pulse = 1 + Math.sin(time * 7.5) * 0.1;
  const r = (isBoss ? 26 : 16) * pulse;
  ctx.save();
  ctx.translate(Math.round(cx), Math.round(cy));
  ctx.globalCompositeOperation = 'lighter';

  // Cached radial fiery glow
  drawCachedGlow(
    ctx,
    'weakness_sight_reticle',
    [
      [0, 'rgba(254, 240, 138, 0.45)'],
      [0.55, 'rgba(239, 68, 68, 0.25)'],
      [1, 'rgba(220, 38, 38, 0)'],
    ],
    0,
    0,
    r * 1.35
  );

  // Outer dashed target circle
  ctx.strokeStyle = '#EF4444';
  ctx.lineWidth = isBoss ? 2.4 : 1.8;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();

  // Crosshair ticks (N/S/E/W)
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = isBoss ? 2.4 : 1.8;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * (r * 0.65), Math.sin(a) * (r * 0.65));
    ctx.lineTo(Math.cos(a) * (r * 1.28), Math.sin(a) * (r * 1.28));
    ctx.stroke();
  }

  // Almond eye silhouette + golden pupil core matching Weakness Sight icon
  ctx.strokeStyle = '#FACC15';
  ctx.lineWidth = isBoss ? 2.2 : 1.6;
  ctx.beginPath();
  ctx.moveTo(-r * 0.72, 0);
  ctx.quadraticCurveTo(0, -r * 0.52, r * 0.72, 0);
  ctx.quadraticCurveTo(0, r * 0.52, -r * 0.72, 0);
  ctx.stroke();

  ctx.fillStyle = '#FEF08A';
  ctx.beginPath();
  ctx.arc(0, 0, isBoss ? 4.5 : 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
