export type CombatTextKind =
  | 'normal'
  | 'crit'
  | 'burn'
  | 'freeze'
  | 'poison'
  | 'heal'
  | 'chain'
  | 'hurt';

const MONO_FONT_CACHE = new Map<number, string>();
const SANS_FONT_CACHE = new Map<number, string>();

function getMonoFont(pxSize: number): string {
  const clamped = Math.max(8, Math.min(34, pxSize));
  let f = MONO_FONT_CACHE.get(clamped);
  if (!f) {
    f = `700 ${clamped}px "JetBrains Mono", monospace`;
    MONO_FONT_CACHE.set(clamped, f);
  }
  return f;
}

function getSansFont(pxSize: number): string {
  const clamped = Math.max(8, Math.min(24, pxSize));
  let f = SANS_FONT_CACHE.get(clamped);
  if (!f) {
    f = `700 ${clamped}px "Plus Jakarta Sans", sans-serif`;
    SANS_FONT_CACHE.set(clamped, f);
  }
  return f;
}

export interface PooledParticle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  gravity: number;
  additive: boolean;
}

export type SlashArcVariant = 'basic' | 'skill' | 'sub';

export interface PooledSlashArc {
  active: boolean;
  x: number;
  y: number;
  facing: 1 | -1;
  radius: number;
  angleStart: number;
  angleEnd: number;
  life: number;
  maxLife: number;
  coreColor: string;
  glowColor: string;
  thickness: number;
  variant: SlashArcVariant;
}

export interface PooledFloatingText {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  text: string;
  subText: string;
  color: string;
  strokeColor: string;
  scale: number;
  life: number;
  maxLife: number;
  kind: CombatTextKind;
  isDamageNumber: boolean;
}

export interface PooledAfterimage {
  active: boolean;
  x: number;
  y: number;
  facing: 1 | -1;
  life: number;
  maxLife: number;
  tint: string;
  frame: string;
}

export interface PooledSlotCursor {
  value: number;
}

/**
 * Zero-GC fixed-capacity slot acquisition: prefers inactive slots first,
 * falling back to ring-buffer overwrite of the oldest slot when saturated.
 */
export function acquirePooledSlot<T extends { active: boolean }>(
  pool: readonly T[],
  cursor: PooledSlotCursor
): T {
  const len = pool.length;
  for (let offset = 0; offset < len; offset++) {
    const idx = (cursor.value + offset) % len;
    if (!pool[idx].active) {
      cursor.value = (idx + 1) % len;
      return pool[idx];
    }
  }
  const slot = pool[cursor.value % len];
  cursor.value = (cursor.value + 1) % len;
  return slot;
}

/**
 * Zero-GC fixed-capacity ring buffers for smooth 60fps performance on mid-range mobile devices.
 */
export class VisualPool {
  readonly particles: PooledParticle[] = [];
  readonly arcs: PooledSlashArc[] = [];
  readonly texts: PooledFloatingText[] = [];
  readonly afterimages: PooledAfterimage[] = [];

  public showDamageNumbers = true;
  public showCombatText = true;

  private pCursor = 0;
  private aCursor = 0;
  private tCursor = 0;
  private iCursor = 0;

  constructor(
    particleCap = 240,
    arcCap = 22,
    textCap = 44,
    afterimageCap = 14
  ) {
    for (let i = 0; i < particleCap; i++) {
      this.particles.push({
        active: false,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        size: 3,
        life: 0,
        maxLife: 1,
        color: '#A855F7',
        gravity: 0,
        additive: false,
      });
    }
    for (let i = 0; i < arcCap; i++) {
      this.arcs.push({
        active: false,
        x: 0,
        y: 0,
        facing: 1,
        radius: 50,
        angleStart: -0.9,
        angleEnd: 0.9,
        life: 0,
        maxLife: 0.16,
        coreColor: '#E9D5FF',
        glowColor: '#A855F7',
        thickness: 6,
        variant: 'basic',
      });
    }
    for (let i = 0; i < textCap; i++) {
      this.texts.push({
        active: false,
        x: 0,
        y: 0,
        vx: 0,
        vy: -48,
        text: '',
        subText: '',
        color: '#FFFFFF',
        strokeColor: '#09090E',
        scale: 1,
        life: 0,
        maxLife: 0.72,
        kind: 'normal',
        isDamageNumber: false,
      });
    }
    for (let i = 0; i < afterimageCap; i++) {
      this.afterimages.push({
        active: false,
        x: 0,
        y: 0,
        facing: 1,
        life: 0,
        maxLife: 0.22,
        tint: '#9333EA',
        frame: 'dash',
      });
    }
  }

  clear(): void {
    for (let i = 0; i < this.particles.length; i++) this.particles[i].active = false;
    for (let i = 0; i < this.arcs.length; i++) this.arcs[i].active = false;
    for (let i = 0; i < this.texts.length; i++) this.texts[i].active = false;
    for (let i = 0; i < this.afterimages.length; i++) this.afterimages[i].active = false;
  }

  getActiveStats(): {
    activeParticles: number;
    activeArcs: number;
    activeTexts: number;
    activeAfterimages: number;
  } {
    let activeParticles = 0;
    for (let i = 0; i < this.particles.length; i++) {
      if (this.particles[i].active) activeParticles++;
    }
    let activeArcs = 0;
    for (let i = 0; i < this.arcs.length; i++) {
      if (this.arcs[i].active) activeArcs++;
    }
    let activeTexts = 0;
    for (let i = 0; i < this.texts.length; i++) {
      if (this.texts[i].active) activeTexts++;
    }
    let activeAfterimages = 0;
    for (let i = 0; i < this.afterimages.length; i++) {
      if (this.afterimages[i].active) activeAfterimages++;
    }
    return { activeParticles, activeArcs, activeTexts, activeAfterimages };
  }

  spawnParticle(
    x: number,
    y: number,
    vx: number,
    vy: number,
    size: number,
    maxLife: number,
    color: string,
    gravity = 240,
    additive = false
  ): void {
    const p = this.particles[this.pCursor];
    this.pCursor = (this.pCursor + 1) % this.particles.length;
    p.active = true;
    p.x = x;
    p.y = y;
    p.vx = vx;
    p.vy = vy;
    p.size = size;
    p.life = maxLife;
    p.maxLife = maxLife;
    p.color = color;
    p.gravity = gravity;
    p.additive = additive;
  }

  spawnBurst(
    x: number,
    y: number,
    count: number,
    colors: string[],
    speedMin = 60,
    speedMax = 240,
    size = 4,
    additive = false
  ): void {
    const cappedCount = Math.min(24, Math.max(1, count));
    for (let i = 0; i < cappedCount; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = speedMin + Math.random() * (speedMax - speedMin);
      const col = colors[i % colors.length];
      this.spawnParticle(
        x,
        y,
        Math.cos(ang) * spd,
        Math.sin(ang) * spd - 40,
        size + (i % 2),
        0.24 + Math.random() * 0.25,
        col,
        320,
        additive
      );
    }
  }

  spawnSlashArc(
    x: number,
    y: number,
    facing: 1 | -1,
    radius: number,
    angleStart: number,
    angleEnd: number,
    coreColor: string,
    glowColor: string,
    thickness = 7,
    maxLife = 0.16,
    variant: SlashArcVariant = 'basic'
  ): void {
    const a = this.arcs[this.aCursor];
    this.aCursor = (this.aCursor + 1) % this.arcs.length;
    a.active = true;
    a.x = x;
    a.y = y;
    a.facing = facing;
    a.radius = radius;
    a.angleStart = angleStart;
    a.angleEnd = angleEnd;
    a.coreColor = coreColor;
    a.glowColor = glowColor;
    a.thickness = thickness;
    a.life = maxLife;
    a.maxLife = maxLife;
    a.variant = variant;
  }

  spawnText(
    x: number,
    y: number,
    text: string,
    color: string,
    scale = 1,
    kind: CombatTextKind = 'normal',
    subText = '',
    isDamageNumber?: boolean
  ): void {
    const classifiedDamage =
      isDamageNumber !== undefined
        ? isDamageNumber
        : /^[+-]?\d+(?:\s*\(SHIELD\))?$/.test(text.trim());

    let spawnX = x + (Math.random() * 14 - 7);
    let spawnY = y;
    let collidePass = 0;
    for (let i = 0; i < this.texts.length && collidePass < 4; i++) {
      const other = this.texts[i];
      if (!other.active) continue;
      if (Math.abs(other.x - spawnX) < 34 && Math.abs(other.y - spawnY) < 20) {
        collidePass++;
        spawnY -= 16;
        spawnX += (collidePass % 2 === 1 ? 1 : -1) * 16;
      }
    }

    const t = this.texts[this.tCursor];
    this.tCursor = (this.tCursor + 1) % this.texts.length;
    t.active = true;
    t.x = spawnX;
    t.y = spawnY;
    t.vx = kind === 'crit' ? (Math.random() - 0.5) * 24 : (Math.random() - 0.5) * 14;
    t.vy = kind === 'crit' ? -72 : kind === 'chain' ? -60 : -52;
    t.text = text;
    t.subText = subText;
    t.color = color;
    t.strokeColor = kind === 'crit' ? '#451A03' : '#09090E';
    t.scale = scale;
    t.life = kind === 'chain' ? 1.1 : kind === 'crit' ? 0.85 : 0.68;
    t.maxLife = t.life;
    t.kind = kind;
    t.isDamageNumber = classifiedDamage;
  }

  spawnAfterimage(x: number, y: number, facing: 1 | -1, tint: string, frame = 'dash'): void {
    const img = this.afterimages[this.iCursor];
    this.iCursor = (this.iCursor + 1) % this.afterimages.length;
    img.active = true;
    img.x = x;
    img.y = y;
    img.facing = facing;
    img.tint = tint;
    img.frame = frame;
    img.life = 0.2;
    img.maxLife = 0.2;
  }

  update(dt: number): void {
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }

    for (let i = 0; i < this.arcs.length; i++) {
      const a = this.arcs[i];
      if (!a.active) continue;
      a.life -= dt;
      if (a.life <= 0) a.active = false;
    }

    for (let i = 0; i < this.texts.length; i++) {
      const t = this.texts[i];
      if (!t.active) continue;
      t.life -= dt;
      if (t.life <= 0) {
        t.active = false;
        continue;
      }
      t.x += t.vx * dt;
      t.y += t.vy * dt;
      const dampScale = Math.min(2.5, Math.max(0.1, dt * 60));
      t.vy *= Math.pow(0.93, dampScale);
      t.vx *= Math.pow(0.92, dampScale);
    }

    for (let i = 0; i < this.afterimages.length; i++) {
      const img = this.afterimages[i];
      if (!img.active) continue;
      img.life -= dt;
      if (img.life <= 0) img.active = false;
    }
  }

  render(
    ctx: CanvasRenderingContext2D,
    viewLeft = -Infinity,
    viewRight = Infinity
  ): void {
    const cullLeft = viewLeft - 90;
    const cullRight = viewRight + 90;

    // 1. Tapered Crescent Slash Arcs (Basic vs Skill vs Sub-Skill hierarchy)
    const ARC_SEGMENTS = 12;
    for (let i = 0; i < this.arcs.length; i++) {
      const a = this.arcs[i];
      if (!a.active) continue;
      if (a.x + a.radius < cullLeft || a.x - a.radius > cullRight) continue;
      const alpha = Math.max(0, a.life / a.maxLife);
      const progress = 1 - alpha;
      ctx.save();
      ctx.translate(Math.round(a.x), Math.round(a.y));
      ctx.scale(a.facing, 1);

      if (a.variant === 'sub') {
        // Compact, sharp tapered crescent for auto sub-skills without obscuring actors
        const subSpan = a.angleEnd - a.angleStart;
        const subR = a.radius * (0.86 + progress * 0.22);
        const subThick = Math.max(4, a.thickness * 1.15) * alpha;
        ctx.beginPath();
        for (let s = 0; s <= 8; s++) {
          const t = s / 8;
          const ang = a.angleStart + subSpan * t;
          const bulge = Math.sin(t * Math.PI) * subThick;
          const ro = subR + bulge * 0.45;
          const px = Math.cos(ang) * ro;
          const py = Math.sin(ang) * ro;
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        for (let s = 8; s >= 0; s--) {
          const t = s / 8;
          const ang = a.angleStart + subSpan * t;
          const bulge = Math.sin(t * Math.PI) * subThick;
          const ri = Math.max(6, subR - bulge * 0.72);
          ctx.lineTo(Math.cos(ang) * ri, Math.sin(ang) * ri);
        }
        ctx.closePath();

        ctx.globalAlpha = alpha * 0.48;
        ctx.strokeStyle = '#090714';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = alpha * 0.72;
        ctx.fillStyle = a.glowColor;
        ctx.fill();

        ctx.globalAlpha = alpha * 0.9;
        ctx.strokeStyle = a.coreColor;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, subR + subThick * 0.28, a.angleStart + subSpan * 0.12, a.angleEnd - subSpan * 0.12);
        ctx.stroke();
        ctx.restore();
        continue;
      }

      const span = a.angleEnd - a.angleStart;
      const rScale = a.variant === 'skill' ? 0.94 + progress * 0.14 : 0.96 + progress * 0.08;
      const rBase = a.radius * rScale;
      const outerThickness = a.variant === 'skill' ? a.thickness * 2.2 : a.thickness * 1.45;

      // Build tapered crescent path (sharp leading & trailing tips, thick cutting belly)
      ctx.beginPath();
      for (let s = 0; s <= ARC_SEGMENTS; s++) {
        const t = s / ARC_SEGMENTS;
        const ang = a.angleStart + span * t;
        const bulge = Math.pow(Math.sin(t * Math.PI), 0.72) * outerThickness * alpha;
        const ro = rBase + bulge * 0.52;
        const px = Math.cos(ang) * ro;
        const py = Math.sin(ang) * ro;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      for (let s = ARC_SEGMENTS; s >= 0; s--) {
        const t = s / ARC_SEGMENTS;
        const ang = a.angleStart + span * t;
        const bulge = Math.pow(Math.sin(t * Math.PI), 0.72) * outerThickness * alpha;
        const ri = Math.max(4, rBase - bulge * 0.78);
        ctx.lineTo(Math.cos(ang) * ri, Math.sin(ang) * ri);
      }
      ctx.closePath();

      // Subtle dark outer contrast edge so luminous slash pops over dark stone & fire
      ctx.globalAlpha = alpha * 0.56;
      ctx.strokeStyle = '#090714';
      ctx.lineWidth = a.variant === 'skill' ? 4.2 : 2.8;
      ctx.stroke();

      // Luminous energy fill
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = alpha * (a.variant === 'skill' ? 0.88 : 0.75);
      ctx.fillStyle = a.glowColor;
      ctx.fill();

      // Razor-sharp inner highlight core along the outer cutting rim
      ctx.globalAlpha = alpha * 0.98;
      ctx.strokeStyle = a.coreColor;
      ctx.lineWidth = Math.max(2, a.thickness * (a.variant === 'skill' ? 0.58 : 0.44));
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let s = 1; s < ARC_SEGMENTS; s++) {
        const t = s / ARC_SEGMENTS;
        const ang = a.angleStart + span * t;
        const rRim = rBase + Math.pow(Math.sin(t * Math.PI), 0.72) * outerThickness * alpha * 0.34;
        const px = Math.cos(ang) * rRim;
        const py = Math.sin(ang) * rRim;
        if (s === 1) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Secondary dramatic inner shock arc + tip glint for Main Skills
      if (a.variant === 'skill') {
        ctx.globalAlpha = alpha * 0.58;
        ctx.strokeStyle = a.coreColor;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(12, rBase * 0.72), a.angleStart + span * 0.14, a.angleEnd - span * 0.14);
        ctx.stroke();

        const midAng = a.angleStart + span * 0.5;
        const gx = Math.cos(midAng) * (rBase + outerThickness * alpha * 0.45);
        const gy = Math.sin(midAng) * (rBase + outerThickness * alpha * 0.45);
        const gSize = 7 * alpha;
        ctx.fillStyle = '#FFFFFF';
        ctx.globalAlpha = alpha * 0.9;
        ctx.beginPath();
        ctx.moveTo(gx, gy - gSize);
        ctx.lineTo(gx + gSize * 0.3, gy - gSize * 0.3);
        ctx.lineTo(gx + gSize, gy);
        ctx.lineTo(gx + gSize * 0.3, gy + gSize * 0.3);
        ctx.lineTo(gx, gy + gSize);
        ctx.lineTo(gx - gSize * 0.3, gy + gSize * 0.3);
        ctx.lineTo(gx - gSize, gy);
        ctx.lineTo(gx - gSize * 0.3, gy - gSize * 0.3);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    const drawSparkShape = (
      px: number,
      py: number,
      vx: number,
      vy: number,
      radius: number,
      starGlint: boolean
    ) => {
      const spdSq = vx * vx + vy * vy;
      if (spdSq > 1764) {
        const invSpd = 1 / Math.sqrt(spdSq);
        const nx = vx * invSpd;
        const ny = vy * invSpd;
        const pxPerp = -ny;
        const pyPerp = nx;
        const lead = radius * 2.05;
        const tail = radius * 2.6;
        const width = Math.max(1.15, radius * 0.56);
        ctx.beginPath();
        ctx.moveTo(px + nx * lead, py + ny * lead);
        ctx.lineTo(px + pxPerp * width, py + pyPerp * width);
        ctx.lineTo(px - nx * tail, py - ny * tail);
        ctx.lineTo(px - pxPerp * width, py - pyPerp * width);
        ctx.closePath();
        ctx.fill();
      } else if (starGlint) {
        const r = Math.max(2.2, radius * 1.15);
        const inner = r * 0.34;
        ctx.beginPath();
        ctx.moveTo(px, py - r);
        ctx.lineTo(px + inner, py - inner);
        ctx.lineTo(px + r, py);
        ctx.lineTo(px + inner, py + inner);
        ctx.lineTo(px, py + r);
        ctx.lineTo(px - inner, py + inner);
        ctx.lineTo(px - r, py);
        ctx.lineTo(px - inner, py - inner);
        ctx.closePath();
        ctx.fill();
      } else {
        const r = Math.max(1.4, radius * 0.85);
        ctx.beginPath();
        ctx.moveTo(px, py - r * 1.25);
        ctx.lineTo(px + r * 0.85, py);
        ctx.lineTo(px, py + r * 1.25);
        ctx.lineTo(px - r * 0.85, py);
        ctx.closePath();
        ctx.fill();
      }
    };

    // 2. Crisp angled spark & diamond pixel particles (viewport culled)
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      if (!p.active || p.additive) continue;
      if (p.x < cullLeft || p.x > cullRight) continue;
      const alpha = Math.max(0, p.life / p.maxLife);
      if (alpha < 0.04) continue;
      ctx.globalAlpha = alpha * 0.92;
      ctx.fillStyle = p.color;
      const r = Math.max(1.5, p.size * (0.45 + 0.55 * alpha));
      drawSparkShape(p.x, p.y, p.vx, p.vy, r, false);
    }

    // 2b. Single-pass additive luminous ember & arcane diamond sparks (avoids double path rasterization)
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      if (!p.active || !p.additive) continue;
      if (p.x < cullLeft || p.x > cullRight) continue;
      const alpha = Math.max(0, p.life / p.maxLife);
      if (alpha < 0.04) continue;
      const r = Math.max(1.6, p.size * (0.52 + 0.52 * alpha)) * 1.12;
      ctx.globalAlpha = alpha * 0.88;
      ctx.fillStyle = p.color;
      drawSparkShape(p.x, p.y, p.vx, p.vy, r, p.size >= 4);
    }
    ctx.restore();
    ctx.globalAlpha = 1;

    // 3. Floating Combat Text (Damage numbers, Critical Hit indicators, Elemental Status & Combo Chain)
    if (this.showDamageNumbers || this.showCombatText) {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let i = 0; i < this.texts.length; i++) {
        const t = this.texts[i];
        if (!t.active) continue;
        if (t.x < cullLeft || t.x > cullRight) continue;

        const showMainText = t.isDamageNumber ? this.showDamageNumbers : this.showCombatText;
        const showSubText = Boolean(t.subText) && this.showCombatText;
        if (!showMainText && !showSubText) continue;

        const progress = 1 - t.life / t.maxLife;
        const pop = progress < 0.16 ? 0.8 + (progress / 0.16) * 0.42 : 1.22 - (progress - 0.16) * 0.26;
        const alpha = Math.min(1, (t.life / t.maxLife) * 1.45);
        if (alpha < 0.04) continue;
        ctx.globalAlpha = alpha;

        const rx = Math.round(t.x);
        const ry = Math.round(t.y);
        const pxSize = Math.round(14 * t.scale * pop);

        if (showMainText) {
          ctx.font = getMonoFont(pxSize);
          ctx.lineWidth = t.kind === 'crit' ? 4 : 3;
          ctx.strokeStyle = t.strokeColor;
          ctx.strokeText(t.text, rx, ry);
          ctx.fillStyle = t.color;
          ctx.fillText(t.text, rx, ry);
        }

        if (showSubText) {
          const subY = showMainText ? ry - Math.round(pxSize * 0.78) : ry;
          ctx.font = getSansFont(Math.round(10 * t.scale));
          ctx.lineWidth = 2.5;
          ctx.strokeStyle = '#09090E';
          ctx.strokeText(t.subText, rx, subY);
          ctx.fillStyle = t.kind === 'crit' ? '#FEF08A' : t.color;
          ctx.fillText(t.subText, rx, subY);
        }
      }
      ctx.globalAlpha = 1;
    }
  }
}
