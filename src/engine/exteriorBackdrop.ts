import {
  LOBBY_EXTERIOR_W,
  LOBBY_GROUND_Y,
  LOBBY_H,
  LOBBY_KINGDOM_W,
} from '../game/lobbyLayout';
import type { LobbyRoomId } from '../game/types';

export interface ExteriorBrazierGlow {
  x: number;
  y: number;
  kind: 'warm' | 'arcane' | 'violet';
  baseRadius: number;
}

export interface ExteriorBackdropAsset {
  canvas: HTMLCanvasElement;
  glows: ExteriorBrazierGlow[];
}

function hash01(seed: number): number {
  const s = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return s - Math.floor(s);
}

function drawOrganicStars(
  ctx: CanvasRenderingContext2D,
  w: number,
  maxY: number,
  count: number,
  seedOffset: number,
  palette: [string, string, string]
): void {
  for (let i = 0; i < count; i++) {
    const rx = hash01(i * 3.1 + seedOffset);
    const ry = hash01(i * 7.7 + seedOffset + 19);
    const rSize = hash01(i * 11.3 + seedOffset + 41);
    const sx = Math.floor(rx * (w - 32)) + 16;
    const sy = Math.floor(ry * maxY) + 12;
    const sz = rSize > 0.84 ? 3 : 2;
    ctx.fillStyle = rSize > 0.88 ? palette[0] : rSize > 0.45 ? palette[1] : palette[2];
    ctx.fillRect(sx, sy, sz, sz);
  }
}

function drawPixelMountainLayer(
  ctx: CanvasRenderingContext2D,
  w: number,
  baseY: number,
  seed: number,
  minH: number,
  maxH: number,
  peakSpan: number,
  fill: string,
  rimFill: string
): void {
  // Sloped jagged dark-fantasy mountain peaks (never flat-topped rectangular buildings!)
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(0, baseY);
  let x = 0;
  let idx = 0;
  const ridgePoints: Array<{ x: number; y: number }> = [{ x: 0, y: baseY - Math.round(minH * 0.7) }];
  ctx.lineTo(0, ridgePoints[0].y);
  while (x < w + peakSpan) {
    const hRatio = hash01(seed + idx * 5.3);
    const wJitter = 0.72 + hash01(seed + idx * 9.1) * 0.65;
    const segW = Math.round(peakSpan * wJitter);
    const midX = x + Math.round(segW * (0.38 + hash01(seed + idx * 2.7) * 0.24));
    const peakY = baseY - Math.round(minH + (maxH - minH) * hRatio);
    const saddleY = baseY - Math.round(minH * (0.35 + hash01(seed + idx * 13.7) * 0.45));

    // Stepped 16-bit slope up to peak and down to saddle
    const q1x = Math.round((x + midX) * 0.5);
    const q1y = Math.round((ridgePoints[ridgePoints.length - 1].y + peakY) * 0.5) - 6;
    const q2x = Math.round((midX + (x + segW)) * 0.5);
    const q2y = Math.round((peakY + saddleY) * 0.5) - 4;

    ctx.lineTo(q1x, q1y);
    ctx.lineTo(midX, peakY);
    ctx.lineTo(q2x, q2y);
    ctx.lineTo(x + segW, saddleY);

    ridgePoints.push({ x: q1x, y: q1y }, { x: midX, y: peakY }, { x: q2x, y: q2y }, { x: x + segW, y: saddleY });
    x += segW;
    idx++;
  }
  ctx.lineTo(w + peakSpan, baseY);
  ctx.closePath();
  ctx.fill();

  // Crisp moonlight rim on left-facing mountain slopes
  ctx.strokeStyle = rimFill;
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < ridgePoints.length; i++) {
    const pt = ridgePoints[i];
    if (i === 0) ctx.moveTo(pt.x, pt.y);
    else ctx.lineTo(pt.x, pt.y);
  }
  ctx.stroke();
}

function drawDistantPineRidge(
  ctx: CanvasRenderingContext2D,
  w: number,
  baseY: number,
  seed: number,
  minH: number,
  maxH: number,
  fill: string
): void {
  ctx.fillStyle = fill;
  ctx.fillRect(0, baseY - Math.round(minH * 0.45), w, Math.round(minH * 0.45));
  for (let x = -12; x < w + 24; x += 26) {
    const h = Math.round(minH + hash01(seed + x * 0.13) * (maxH - minH));
    const cx = x + 13;
    // Layered triangular pixel pine silhouette
    for (let tier = 0; tier < 5; tier++) {
      const ty = baseY - h + tier * Math.round((h * 0.65) / 5);
      const tw = 8 + tier * 7;
      ctx.fillRect(cx - Math.floor(tw / 2), ty, tw, Math.round(h * 0.25));
    }
  }
}

function drawCrescentMoon(
  ctx: CanvasRenderingContext2D,
  moonX: number,
  moonY: number,
  radius: number,
  skyBg: string,
  glowInner: string,
  glowOuter: string
): void {
  const glow = ctx.createRadialGradient(moonX, moonY, radius * 0.4, moonX, moonY, radius * 3.8);
  glow.addColorStop(0, glowInner);
  glow.addColorStop(0.5, glowOuter);
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(moonX, moonY, radius * 3.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#FEF3C7';
  ctx.beginPath();
  ctx.arc(moonX, moonY, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = skyBg;
  ctx.beginPath();
  ctx.arc(moonX + Math.round(radius * 0.4), moonY - Math.round(radius * 0.22), Math.round(radius * 0.86), 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(moonX - Math.round(radius * 0.52), moonY - Math.round(radius * 0.28), 5, 5);
  ctx.fillRect(moonX - Math.round(radius * 0.62), moonY + Math.round(radius * 0.18), 4, 4);
}

function drawGnarledTree(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  height: number,
  trunkW: number,
  canopyTone: 'dead' | 'pine' | 'misty',
  flip = false
): void {
  const dir = flip ? -1 : 1;
  const topY = groundY - height;

  // Tapered flared root base
  ctx.fillStyle = '#120F1C';
  ctx.fillRect(x - trunkW - 10, groundY - 8, trunkW * 2 + 20, 8);
  ctx.fillRect(x - Math.round(trunkW * 0.85), groundY - 22, Math.round(trunkW * 1.7), 14);

  // Tapered multi-segment trunk (organic bend instead of rigid pillar)
  const segs = 6;
  const segH = Math.ceil((height - 28) / segs);
  for (let s = 0; s < segs; s++) {
    const sy = groundY - 18 - (s + 1) * segH;
    const sw = Math.max(8, Math.round(trunkW * (1 - s * 0.11)));
    const ox = Math.round(Math.sin(s * 0.9) * 5 * dir);
    ctx.fillStyle = '#1A1424';
    ctx.fillRect(x - Math.floor(sw / 2) + ox, sy, sw, segH + 2);
    ctx.fillStyle = '#2B2239';
    ctx.fillRect(x - Math.floor(sw / 2) + ox + (flip ? sw - 5 : 2), sy + 2, 4, segH);
  }

  // Diagonal stepped-pixel limbs branching organically
  const drawBranch = (bx: number, by: number, lenX: number, riseY: number, thick: number) => {
    const steps = 6;
    for (let i = 0; i < steps; i++) {
      const px = Math.round(bx + (lenX * i) / steps);
      const py = Math.round(by - (riseY * i) / steps);
      const t = Math.max(3, Math.round(thick * (1 - i * 0.12)));
      ctx.fillStyle = '#161220';
      ctx.fillRect(px, py, Math.ceil(Math.abs(lenX) / steps) + 3, t);
      ctx.fillStyle = '#282035';
      ctx.fillRect(px, py, Math.ceil(Math.abs(lenX) / steps) + 2, 2);
    }
  };

  drawBranch(x, topY + Math.round(height * 0.44), dir * Math.round(height * 0.3), Math.round(height * 0.18), 9);
  drawBranch(x, topY + Math.round(height * 0.56), -dir * Math.round(height * 0.25), Math.round(height * 0.15), 8);
  drawBranch(x, topY + Math.round(height * 0.28), dir * Math.round(height * 0.18), Math.round(height * 0.14), 6);

  if (canopyTone === 'dead') {
    // Twisted bare dark-fantasy twigs & hanging silver-green moss curtains
    drawBranch(x - dir * 18, topY + 46, -dir * 34, 24, 5);
    drawBranch(x + dir * 10, topY + 26, dir * 28, 20, 4);
    ctx.fillStyle = '#254338';
    for (let m = -3; m <= 3; m++) {
      const mx = x + m * 14;
      const my = topY + Math.round(height * 0.34) + Math.abs(m) * 7;
      const ml = 14 + ((Math.abs(m) * 7) % 16);
      ctx.fillRect(mx, my, 3, ml);
      ctx.fillRect(mx + 2, my + 4, 2, Math.max(6, ml - 6));
    }
    return;
  }

  if (canopyTone === 'pine') {
    // Layered dark-fantasy tiered spruce/cypress boughs (organic triangular tiers, not flat boxes)
    const tiers = 5;
    for (let t = 0; t < tiers; t++) {
      const ty = topY + 12 + t * 32;
      const halfW = 24 + t * 14;
      ctx.fillStyle = '#0B1A1F';
      ctx.fillRect(x - halfW, ty + 14, halfW * 2, 16);
      ctx.fillRect(x - Math.round(halfW * 0.72), ty + 5, Math.round(halfW * 1.44), 12);
      ctx.fillRect(x - Math.round(halfW * 0.4), ty - 2, Math.round(halfW * 0.8), 9);
      ctx.fillStyle = '#152F33';
      ctx.fillRect(x - Math.round(halfW * 0.82), ty + 10, Math.round(halfW * 1.64), 10);
      ctx.fillStyle = '#224C4A';
      ctx.fillRect(x - Math.round(halfW * 0.55), ty + 3, Math.round(halfW * 0.9), 5);
    }
    return;
  }

  // 'misty': organic stepped pixel canopy dome (circular pixel clusters, no rigid horizontal bars)
  const blobs = [
    { ox: 0, oy: topY + 28, rx: 52, ry: 26 },
    { ox: -38, oy: topY + 50, rx: 44, ry: 22 },
    { ox: 40, oy: topY + 48, rx: 44, ry: 22 },
    { ox: 0, oy: topY + 58, rx: 64, ry: 24 },
  ];
  for (const b of blobs) {
    ctx.fillStyle = '#0F1B26';
    ctx.beginPath();
    ctx.ellipse(x + b.ox, b.oy + 4, b.rx, b.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#182A39';
    ctx.beginPath();
    ctx.ellipse(x + b.ox - 4, b.oy, b.rx - 8, b.ry - 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#264154';
    ctx.beginPath();
    ctx.ellipse(x + b.ox - 8, b.oy - 5, Math.max(12, b.rx - 20), Math.max(6, b.ry - 13), 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawStoneRuinPillar(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  h: number,
  w: number,
  broken: boolean,
  runeColor?: string
): void {
  const topY = groundY - h;
  ctx.fillStyle = '#1E1B2E';
  ctx.fillRect(x - 10, groundY - 24, w + 20, 24);
  ctx.fillStyle = '#332F4A';
  ctx.fillRect(x - 8, groundY - 28, w + 16, 4);

  ctx.fillStyle = '#171525';
  ctx.fillRect(x, topY, w, h - 24);
  ctx.fillStyle = '#29263E';
  ctx.fillRect(x + 4, topY + 6, 8, h - 34);
  ctx.fillStyle = '#3A3656';
  ctx.fillRect(x + 4, topY + 6, 3, h - 34);
  ctx.fillStyle = '#0F0D19';
  ctx.fillRect(x + w - 8, topY + 6, 6, h - 34);

  ctx.fillStyle = '#110F1C';
  for (let by = topY + 34; by < groundY - 30; by += 36) {
    ctx.fillRect(x, by, w, 3);
  }

  // Moss patches
  ctx.fillStyle = '#1F4A38';
  ctx.fillRect(x + 2, groundY - 34, 14, 10);
  ctx.fillRect(x + w - 16, topY + Math.round(h * 0.42), 14, 10);

  if (broken) {
    ctx.fillStyle = '#29263E';
    ctx.fillRect(x + 4, topY - 12, Math.floor(w * 0.38), 12);
    ctx.fillRect(x + Math.floor(w * 0.56), topY - 6, Math.floor(w * 0.34), 6);
  } else {
    ctx.fillStyle = '#35314F';
    ctx.fillRect(x - 8, topY - 14, w + 16, 14);
    ctx.fillStyle = '#8A7656';
    ctx.fillRect(x - 6, topY - 2, w + 12, 3);
  }

  if (runeColor) {
    ctx.fillStyle = runeColor;
    const rx = x + Math.floor(w / 2) - 3;
    ctx.fillRect(rx, topY + Math.round(h * 0.28), 6, 14);
    ctx.fillRect(rx - 4, topY + Math.round(h * 0.28) + 4, 14, 4);
    ctx.fillRect(rx, topY + Math.round(h * 0.52), 6, 10);
  }
}

function drawRuinedArchway(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  spanW: number,
  archH: number,
  brokenTop = false
): void {
  const pillarW = 34;
  const innerW = spanW - pillarW * 2;
  drawStoneRuinPillar(ctx, x, groundY, archH, pillarW, false);
  drawStoneRuinPillar(ctx, x + spanW - pillarW, groundY, archH, pillarW, brokenTop);

  const lintelY = groundY - archH;
  ctx.fillStyle = '#1B192B';
  ctx.fillRect(x - 6, lintelY - 34, spanW + 12, 36);
  ctx.fillStyle = '#2D2944';
  ctx.fillRect(x - 4, lintelY - 30, spanW + 8, 8);
  ctx.fillStyle = '#433E63';
  ctx.fillRect(x - 4, lintelY - 32, spanW + 8, 3);

  ctx.fillStyle = '#1B192B';
  ctx.fillRect(x + pillarW, lintelY, 26, 26);
  ctx.fillRect(x + pillarW, lintelY + 26, 14, 18);
  ctx.fillRect(x + pillarW + innerW - 26, lintelY, 26, 26);
  ctx.fillRect(x + pillarW + innerW - 14, lintelY + 26, 14, 18);

  if (brokenTop) {
    ctx.fillStyle = '#141222';
    ctx.fillRect(x + Math.round(spanW * 0.62), lintelY - 36, Math.round(spanW * 0.34), 22);
  } else {
    ctx.fillStyle = '#252238';
    for (let bx = x; bx < x + spanW - 16; bx += 36) {
      ctx.fillRect(bx, lintelY - 50, 22, 16);
    }
  }
}

function drawFantasyBrazier(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  style: 'iron' | 'stone_lantern' | 'abyssal',
  flamePalette: 'warm' | 'arcane' | 'violet'
): ExteriorBrazierGlow {
  if (style === 'stone_lantern') {
    ctx.fillStyle = '#1D1B2C';
    ctx.fillRect(x - 16, groundY - 16, 32, 16);
    ctx.fillStyle = '#2B2842';
    ctx.fillRect(x - 9, groundY - 76, 18, 60);
    ctx.fillRect(x - 16, groundY - 84, 32, 8);
    ctx.fillStyle = '#12101D';
    ctx.fillRect(x - 12, groundY - 110, 24, 26);
    ctx.fillStyle = '#383454';
    ctx.fillRect(x - 12, groundY - 110, 4, 26);
    ctx.fillRect(x + 8, groundY - 110, 4, 26);
    ctx.fillStyle = flamePalette === 'arcane' ? '#38BDF8' : flamePalette === 'violet' ? '#C084FC' : '#EA580C';
    ctx.fillRect(x - 6, groundY - 104, 12, 16);
    ctx.fillStyle = flamePalette === 'arcane' ? '#E0F2FE' : flamePalette === 'violet' ? '#F3E8FF' : '#FEF08A';
    ctx.fillRect(x - 3, groundY - 101, 6, 10);
    ctx.fillStyle = '#332F4D';
    ctx.fillRect(x - 20, groundY - 118, 40, 8);
    ctx.fillRect(x - 13, groundY - 126, 26, 8);
    ctx.fillRect(x - 4, groundY - 134, 8, 8);
    return { x, y: groundY - 96, kind: flamePalette, baseRadius: 112 };
  }

  const h = style === 'abyssal' ? 96 : 80;
  ctx.fillStyle = '#221F33';
  ctx.fillRect(x - 18, groundY - 18, 36, 18);
  ctx.fillStyle = '#35314E';
  ctx.fillRect(x - 12, groundY - h + 18, 24, h - 36);
  ctx.fillStyle = '#8A7656';
  ctx.fillRect(x - 14, groundY - h + 16, 28, 4);
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(x - 20, groundY - h, 40, 16);
  ctx.fillStyle = '#475569';
  ctx.fillRect(x - 22, groundY - h - 3, 44, 5);
  const outer = flamePalette === 'arcane' ? '#0284C7' : flamePalette === 'violet' ? '#9333EA' : '#EA580C';
  const inner = flamePalette === 'arcane' ? '#BAE6FD' : flamePalette === 'violet' ? '#F3E8FF' : '#FEF08A';
  ctx.fillStyle = outer;
  ctx.fillRect(x - 12, groundY - h - 22, 24, 20);
  ctx.fillRect(x - 7, groundY - h - 30, 14, 10);
  ctx.fillStyle = inner;
  ctx.fillRect(x - 6, groundY - h - 16, 12, 14);
  ctx.fillRect(x - 3, groundY - h - 22, 6, 8);
  return { x, y: groundY - h - 14, kind: flamePalette, baseRadius: 132 };
}

function drawStoneSignpost(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  pointingLeft: boolean,
  runeCol: string
): void {
  ctx.fillStyle = '#201D30';
  ctx.fillRect(x - 12, groundY - 12, 24, 12);
  ctx.fillStyle = '#2C2842';
  ctx.fillRect(x - 6, groundY - 82, 12, 70);
  ctx.fillStyle = '#3E395B';
  const dir = pointingLeft ? -1 : 1;
  ctx.fillRect(x - 18 + dir * 8, groundY - 76, 36, 18);
  ctx.fillRect(x + dir * 24, groundY - 72, 8, 10);
  ctx.fillStyle = runeCol;
  ctx.fillRect(x + dir * 10 - 6, groundY - 70, 12, 5);
}

function drawMossyRubble(ctx: CanvasRenderingContext2D, x: number, groundY: number): void {
  ctx.fillStyle = '#1D1B2C';
  ctx.fillRect(x - 22, groundY - 16, 26, 16);
  ctx.fillRect(x + 2, groundY - 12, 20, 12);
  ctx.fillStyle = '#2E2B44';
  ctx.fillRect(x - 16, groundY - 24, 18, 10);
  ctx.fillStyle = '#224F3C';
  ctx.fillRect(x - 18, groundY - 18, 14, 4);
}

function drawToweringTempleGate(
  ctx: CanvasRenderingContext2D,
  W: number,
  groundY: number
): ExteriorBrazierGlow[] {
  const glows: ExteriorBrazierGlow[] = [];
  const gateX = W - 292;
  const gateW = 292;
  const wallTopY = 18;

  // Massive Ashlar Stone Bastion Wall rising nearly to screen ceiling
  ctx.fillStyle = '#151323';
  ctx.fillRect(gateX, wallTopY + 26, gateW, groundY - wallTopY - 26);

  for (let by = wallTopY + 38; by < groundY - 20; by += 28) {
    ctx.fillStyle = '#100E1B';
    ctx.fillRect(gateX, by, gateW, 2);
    const offset = ((by / 28) % 2) * 28;
    for (let bx = gateX + offset; bx < W; bx += 56) {
      ctx.fillRect(bx, by, 2, 28);
    }
  }

  // Ornate upper cornice, bronze trim, and battlements
  ctx.fillStyle = '#29253E';
  ctx.fillRect(gateX - 12, wallTopY + 14, gateW + 12, 16);
  ctx.fillStyle = '#8A7656';
  ctx.fillRect(gateX - 10, wallTopY + 28, gateW + 10, 4);
  for (let bx = gateX - 6; bx < W - 18; bx += 42) {
    ctx.fillStyle = '#221E36';
    ctx.fillRect(bx, 4, 28, 16);
    ctx.fillStyle = '#3B3657';
    ctx.fillRect(bx, 4, 28, 3);
  }

  // Twin Towering Buttress Columns (~470px tall)
  const leftPillarX = gateX + 20;
  const rightPillarX = W - 54;
  for (const px of [leftPillarX, rightPillarX]) {
    ctx.fillStyle = '#232036';
    ctx.fillRect(px, wallTopY + 34, 38, groundY - wallTopY - 34);
    ctx.fillStyle = '#383354';
    ctx.fillRect(px + 4, wallTopY + 40, 8, groundY - wallTopY - 56);
    ctx.fillStyle = '#4B456E';
    ctx.fillRect(px + 4, wallTopY + 40, 3, groundY - wallTopY - 56);
    ctx.fillStyle = '#9C7E54';
    ctx.fillRect(px - 4, 128, 46, 6);
    ctx.fillRect(px - 4, 276, 46, 6);
    ctx.fillStyle = '#2E2A45';
    ctx.fillRect(px - 8, groundY - 36, 54, 36);
  }

  // Monumental Pointed Gothic Archway Opening (~318px tall vs ~115px character height!)
  const portalX = gateX + 74;
  const portalW = 152;
  const portalApexY = groundY - 318;
  const archSpringY = groundY - 246;

  ctx.fillStyle = '#2E2A45';
  ctx.fillRect(portalX - 18, archSpringY, portalW + 36, groundY - archSpringY);
  for (let step = 0; step < 12; step++) {
    const inset = step * 7;
    const sw = portalW + 36 - inset * 2;
    if (sw <= 14) break;
    ctx.fillStyle = step % 2 === 0 ? '#363152' : '#2A2640';
    ctx.fillRect(portalX - 18 + inset, archSpringY - (step + 1) * 7, sw, 8);
  }

  // Ornate gilded crest & amethyst gem keystone
  ctx.fillStyle = '#8A7656';
  ctx.fillRect(portalX + Math.floor(portalW / 2) - 18, portalApexY - 46, 36, 30);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(portalX + Math.floor(portalW / 2) - 10, portalApexY - 40, 20, 18);
  ctx.fillStyle = '#7E22CE';
  ctx.fillRect(portalX + Math.floor(portalW / 2) - 4, portalApexY - 35, 8, 8);

  // Dark interior sanctuary threshold
  ctx.fillStyle = '#07060C';
  ctx.fillRect(portalX, archSpringY, portalW, groundY - archSpringY);
  for (let step = 0; step < 10; step++) {
    const inset = step * 7;
    const sw = portalW - inset * 2;
    if (sw <= 10) break;
    ctx.fillRect(portalX + inset, archSpringY - (step + 1) * 7, sw, 8);
  }

  // Warm sanctuary interior light gradient
  const innerGrad = ctx.createLinearGradient(0, portalApexY, 0, groundY);
  innerGrad.addColorStop(0, 'rgba(126, 34, 206, 0.22)');
  innerGrad.addColorStop(0.45, 'rgba(245, 158, 11, 0.34)');
  innerGrad.addColorStop(1, 'rgba(253, 224, 71, 0.42)');
  ctx.fillStyle = innerGrad;
  ctx.fillRect(portalX + 10, archSpringY + 6, portalW - 20, groundY - archSpringY - 6);
  for (let step = 0; step < 8; step++) {
    const inset = step * 7 + 8;
    const sw = portalW - inset * 2;
    if (sw <= 8) break;
    ctx.fillRect(portalX + inset, archSpringY - (step + 1) * 6, sw, 7);
  }

  // Raised iron portcullis teeth
  ctx.fillStyle = '#1E293B';
  for (let px = portalX + 12; px < portalX + portalW - 8; px += 18) {
    ctx.fillRect(px, archSpringY - 18, 4, 28);
  }

  // Entrance stone steps
  ctx.fillStyle = '#332F4A';
  ctx.fillRect(portalX - 24, groundY - 14, portalW + 48, 14);
  ctx.fillStyle = '#4B456E';
  ctx.fillRect(portalX - 18, groundY - 22, portalW + 36, 8);

  glows.push(drawFantasyBrazier(ctx, gateX - 22, groundY, 'abyssal', 'warm'));
  glows.push(drawFantasyBrazier(ctx, W - 28, groundY, 'abyssal', 'warm'));
  glows.push({
    x: portalX + Math.floor(portalW / 2),
    y: groundY - 145,
    kind: 'warm',
    baseRadius: 195,
  });

  return glows;
}

function drawFlagstoneGround(
  ctx: CanvasRenderingContext2D,
  W: number,
  groundY: number,
  H: number,
  mossDensity: 'light' | 'medium' | 'heavy',
  cliffLeftWidth = 0
): void {
  ctx.fillStyle = '#090910';
  ctx.fillRect(0, groundY, W, H - groundY);

  for (let x = cliffLeftWidth; x < W; x += 56) {
    const tone = (x / 56) % 2 === 0 ? '#1C1B2D' : '#161525';
    ctx.fillStyle = tone;
    ctx.fillRect(x + 2, groundY + 7, 50, 15);
    ctx.fillStyle = '#292740';
    ctx.fillRect(x + 4, groundY + 7, 46, 3);

    ctx.fillStyle = '#131220';
    ctx.fillRect(x + 14, groundY + 26, 48, 16);

    const mod = mossDensity === 'heavy' ? 1 : mossDensity === 'medium' ? 2 : 3;
    if ((Math.floor(x / 56) % mod) === 0) {
      ctx.fillStyle = '#204A38';
      ctx.fillRect(x + 6, groundY + 2, 14, 5);
      ctx.fillStyle = '#2F6B50';
      ctx.fillRect(x + 9, groundY + 2, 7, 3);
    }
  }

  if (cliffLeftWidth > 0) {
    ctx.fillStyle = '#05050B';
    ctx.fillRect(0, groundY + 12, cliffLeftWidth, H - groundY - 12);
    ctx.fillStyle = '#171525';
    ctx.fillRect(0, groundY, cliffLeftWidth, 12);
    ctx.fillStyle = '#2B2742';
    ctx.fillRect(cliffLeftWidth - 26, groundY + 12, 26, H - groundY - 12);
  }
}

export function buildExteriorRoomAsset(room: LobbyRoomId): ExteriorBackdropAsset {
  const W = LOBBY_EXTERIOR_W;
  const off = document.createElement('canvas');
  off.width = W;
  off.height = LOBBY_H;
  const glows: ExteriorBrazierGlow[] = [];
  const ctx = off.getContext('2d');
  if (!ctx) return { canvas: off, glows };
  ctx.imageSmoothingEnabled = false;

  if (room === 'exterior') {
    const sky = ctx.createLinearGradient(0, 0, 0, LOBBY_GROUND_Y);
    sky.addColorStop(0, '#04050E');
    sky.addColorStop(0.45, '#0B0D20');
    sky.addColorStop(0.84, '#16142E');
    sky.addColorStop(1, '#201B3C');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, LOBBY_GROUND_Y);

    drawOrganicStars(ctx, W - 260, 225, 115, 101, ['#FEF08A', '#C7D2FE', '#94A3B8']);
    drawCrescentMoon(ctx, 460, 108, 44, '#090B1C', 'rgba(226, 232, 240, 0.24)', 'rgba(167, 139, 250, 0.09)');

    // Sloped craggy mountain ridges + distant dark forest treeline (no boxy city outlines!)
    drawPixelMountainLayer(ctx, W, LOBBY_GROUND_Y, 120, 115, 235, 145, '#0B0C1C', '#242244');
    drawDistantPineRidge(ctx, W, LOBBY_GROUND_Y, 340, 70, 125, '#111124');

    const mist = ctx.createLinearGradient(0, LOBBY_GROUND_Y - 140, 0, LOBBY_GROUND_Y);
    mist.addColorStop(0, 'rgba(30, 27, 60, 0)');
    mist.addColorStop(1, 'rgba(79, 70, 135, 0.16)');
    ctx.fillStyle = mist;
    ctx.fillRect(0, LOBBY_GROUND_Y - 140, W, 140);

    for (let wx = 40; wx < 1760; wx += 96) {
      if ((wx / 96) % 4 === 2) continue;
      ctx.fillStyle = '#181626';
      ctx.fillRect(wx, LOBBY_GROUND_Y - 44, 82, 44);
      ctx.fillStyle = '#29263F';
      ctx.fillRect(wx, LOBBY_GROUND_Y - 47, 82, 5);
      ctx.fillStyle = '#204A38';
      ctx.fillRect(wx + 12, LOBBY_GROUND_Y - 49, 18, 4);
    }

    drawGnarledTree(ctx, 190, LOBBY_GROUND_Y, 275, 26, 'dead', false);
    drawRuinedArchway(ctx, 350, LOBBY_GROUND_Y, 220, 205, true);
    drawStoneRuinPillar(ctx, 690, LOBBY_GROUND_Y, 220, 42, true, '#A78BFA');
    drawGnarledTree(ctx, 880, LOBBY_GROUND_Y, 245, 22, 'misty', true);
    drawMossyRubble(ctx, 765, LOBBY_GROUND_Y);
    drawStoneRuinPillar(ctx, 1080, LOBBY_GROUND_Y, 250, 46, false, '#FACC15');
    drawRuinedArchway(ctx, 1210, LOBBY_GROUND_Y, 236, 218, false);
    drawGnarledTree(ctx, 1550, LOBBY_GROUND_Y, 265, 24, 'dead', false);
    drawStoneRuinPillar(ctx, 1735, LOBBY_GROUND_Y, 240, 46, false, '#A78BFA');

    glows.push(drawFantasyBrazier(ctx, 285, LOBBY_GROUND_Y, 'iron', 'warm'));
    glows.push(drawFantasyBrazier(ctx, 615, LOBBY_GROUND_Y, 'stone_lantern', 'arcane'));
    glows.push(drawFantasyBrazier(ctx, 1015, LOBBY_GROUND_Y, 'iron', 'warm'));
    glows.push(drawFantasyBrazier(ctx, 1485, LOBBY_GROUND_Y, 'stone_lantern', 'arcane'));
    glows.push(drawFantasyBrazier(ctx, 1825, LOBBY_GROUND_Y, 'iron', 'warm'));

    drawStoneSignpost(ctx, 78, LOBBY_GROUND_Y, true, '#38BDF8');
    glows.push(...drawToweringTempleGate(ctx, W, LOBBY_GROUND_Y));
    drawFlagstoneGround(ctx, W, LOBBY_GROUND_Y, LOBBY_H, 'light');
    return { canvas: off, glows };
  }

  if (room === 'exterior2') {
    const sky = ctx.createLinearGradient(0, 0, 0, LOBBY_GROUND_Y);
    sky.addColorStop(0, '#050510');
    sky.addColorStop(0.5, '#0D0E22');
    sky.addColorStop(1, '#1C1636');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, LOBBY_GROUND_Y);

    drawOrganicStars(ctx, W, 220, 100, 202, ['#FDE68A', '#DDD6FE', '#94A3B8']);
    drawCrescentMoon(ctx, 1520, 118, 40, '#0B0C1E', 'rgba(196, 181, 253, 0.24)', 'rgba(56, 189, 248, 0.08)');
    drawPixelMountainLayer(ctx, W, LOBBY_GROUND_Y, 880, 115, 230, 155, '#0B0B1B', '#28234C');

    // Background Broken Multi-Bay Aqueduct Silhouette (open gothic viaduct arches)
    ctx.fillStyle = '#131024';
    ctx.fillRect(140, 210, 1780, 32);
    for (let ax = 160; ax < 1880; ax += 180) {
      if (ax === 880 || ax === 1240) continue;
      ctx.fillStyle = '#131024';
      ctx.fillRect(ax, 242, 42, LOBBY_GROUND_Y - 242);
      ctx.fillRect(ax + 42, 242, 26, 26);
      ctx.fillRect(ax + 112, 242, 26, 26);
    }

    drawGnarledTree(ctx, 170, LOBBY_GROUND_Y, 265, 24, 'pine', false);
    drawRuinedArchway(ctx, 320, LOBBY_GROUND_Y, 250, 238, false);
    drawStoneRuinPillar(ctx, 680, LOBBY_GROUND_Y, 175, 44, true, '#38BDF8');
    drawMossyRubble(ctx, 790, LOBBY_GROUND_Y);

    drawRuinedArchway(ctx, 940, LOBBY_GROUND_Y, 270, 252, true);
    drawGnarledTree(ctx, 1340, LOBBY_GROUND_Y, 280, 26, 'dead', true);
    drawStoneRuinPillar(ctx, 1520, LOBBY_GROUND_Y, 232, 44, false, '#C084FC');
    drawRuinedArchway(ctx, 1690, LOBBY_GROUND_Y, 235, 226, false);

    glows.push(drawFantasyBrazier(ctx, 255, LOBBY_GROUND_Y, 'stone_lantern', 'arcane'));
    glows.push(drawFantasyBrazier(ctx, 620, LOBBY_GROUND_Y, 'iron', 'violet'));
    glows.push(drawFantasyBrazier(ctx, 1265, LOBBY_GROUND_Y, 'stone_lantern', 'arcane'));
    glows.push(drawFantasyBrazier(ctx, 1625, LOBBY_GROUND_Y, 'iron', 'warm'));
    glows.push(drawFantasyBrazier(ctx, 1985, LOBBY_GROUND_Y, 'stone_lantern', 'warm'));

    drawStoneSignpost(ctx, 78, LOBBY_GROUND_Y, true, '#38BDF8');
    drawStoneSignpost(ctx, W - 78, LOBBY_GROUND_Y, false, '#FACC15');

    drawFlagstoneGround(ctx, W, LOBBY_GROUND_Y, LOBBY_H, 'medium');
    return { canvas: off, glows };
  }

  if (room === 'exterior3') {
    const sky = ctx.createLinearGradient(0, 0, 0, LOBBY_GROUND_Y);
    sky.addColorStop(0, '#040910');
    sky.addColorStop(0.55, '#09141F');
    sky.addColorStop(1, '#13242E');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, LOBBY_GROUND_Y);

    drawOrganicStars(ctx, W, 195, 85, 303, ['#FEF08A', '#BAE6FD', '#94A3B8']);
    drawPixelMountainLayer(ctx, W, LOBBY_GROUND_Y, 310, 100, 200, 150, '#08111A', '#1B3345');
    drawDistantPineRidge(ctx, W, LOBBY_GROUND_Y, 512, 85, 145, '#0C1A22');

    const forestMist = ctx.createLinearGradient(0, 260, 0, LOBBY_GROUND_Y);
    forestMist.addColorStop(0, 'rgba(15, 36, 48, 0)');
    forestMist.addColorStop(1, 'rgba(56, 189, 248, 0.14)');
    ctx.fillStyle = forestMist;
    ctx.fillRect(0, 260, W, LOBBY_GROUND_Y - 260);

    drawGnarledTree(ctx, 175, LOBBY_GROUND_Y, 310, 32, 'pine', false);
    drawGnarledTree(ctx, 410, LOBBY_GROUND_Y, 275, 26, 'misty', true);
    drawStoneRuinPillar(ctx, 640, LOBBY_GROUND_Y, 190, 38, true, '#38BDF8');
    drawGnarledTree(ctx, 790, LOBBY_GROUND_Y, 295, 28, 'dead', false);
    drawMossyRubble(ctx, 520, LOBBY_GROUND_Y);

    // Forgotten Wayside Rune Altar
    const altarX = 1060;
    ctx.fillStyle = '#1E2434';
    ctx.fillRect(altarX - 96, LOBBY_GROUND_Y - 18, 192, 18);
    ctx.fillRect(altarX - 68, LOBBY_GROUND_Y - 34, 136, 16);
    ctx.fillStyle = '#2B344A';
    ctx.fillRect(altarX - 42, LOBBY_GROUND_Y - 118, 84, 84);
    ctx.fillStyle = '#36415C';
    ctx.fillRect(altarX - 30, LOBBY_GROUND_Y - 156, 60, 38);
    ctx.fillRect(altarX - 16, LOBBY_GROUND_Y - 178, 32, 22);
    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(altarX - 12, LOBBY_GROUND_Y - 134, 24, 4);
    ctx.fillRect(altarX - 2, LOBBY_GROUND_Y - 144, 4, 34);
    ctx.fillStyle = '#C084FC';
    ctx.fillRect(altarX - 6, LOBBY_GROUND_Y - 102, 12, 12);
    glows.push({ x: altarX, y: LOBBY_GROUND_Y - 120, kind: 'arcane', baseRadius: 165 });

    drawGnarledTree(ctx, 1340, LOBBY_GROUND_Y, 300, 30, 'pine', true);
    drawStoneRuinPillar(ctx, 1525, LOBBY_GROUND_Y, 210, 40, false, '#38BDF8');
    drawGnarledTree(ctx, 1740, LOBBY_GROUND_Y, 270, 26, 'misty', false);
    drawGnarledTree(ctx, 1995, LOBBY_GROUND_Y, 305, 30, 'pine', true);

    glows.push(drawFantasyBrazier(ctx, 295, LOBBY_GROUND_Y, 'stone_lantern', 'arcane'));
    glows.push(drawFantasyBrazier(ctx, 915, LOBBY_GROUND_Y, 'stone_lantern', 'violet'));
    glows.push(drawFantasyBrazier(ctx, 1205, LOBBY_GROUND_Y, 'stone_lantern', 'violet'));
    glows.push(drawFantasyBrazier(ctx, 1635, LOBBY_GROUND_Y, 'iron', 'arcane'));
    glows.push(drawFantasyBrazier(ctx, 1895, LOBBY_GROUND_Y, 'stone_lantern', 'arcane'));

    drawStoneSignpost(ctx, 78, LOBBY_GROUND_Y, true, '#C084FC');
    drawStoneSignpost(ctx, W - 78, LOBBY_GROUND_Y, false, '#38BDF8');

    drawFlagstoneGround(ctx, W, LOBBY_GROUND_Y, LOBBY_H, 'heavy');
    return { canvas: off, glows };
  }

  // ROOM 4: ABYSSAL CRESCENT CLIFF & ANCIENT MONOLITH ('exterior4')
  const sky = ctx.createLinearGradient(0, 0, 0, LOBBY_GROUND_Y);
  sky.addColorStop(0, '#05040D');
  sky.addColorStop(0.45, '#130B24');
  sky.addColorStop(0.85, '#251136');
  sky.addColorStop(1, '#34183D');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, LOBBY_GROUND_Y);

  drawOrganicStars(ctx, W, 240, 125, 404, ['#FDE68A', '#E9D5FF', '#94A3B8']);
  drawCrescentMoon(ctx, 380, 132, 66, '#0E081C', 'rgba(232, 121, 249, 0.28)', 'rgba(139, 92, 246, 0.12)');
  drawPixelMountainLayer(ctx, W, LOBBY_GROUND_Y, 720, 120, 260, 160, '#0F081B', '#3E225D');

  // Towering Ancient Abyssal Monolith & Sword Shrine on the western cliff
  const monoX = 540;
  ctx.fillStyle = '#1D182C';
  ctx.fillRect(monoX - 110, LOBBY_GROUND_Y - 22, 220, 22);
  ctx.fillRect(monoX - 80, LOBBY_GROUND_Y - 40, 160, 18);
  ctx.fillStyle = '#110E1D';
  ctx.fillRect(monoX - 36, LOBBY_GROUND_Y - 350, 72, 310);
  ctx.fillRect(monoX - 24, LOBBY_GROUND_Y - 388, 48, 38);
  ctx.fillRect(monoX - 10, LOBBY_GROUND_Y - 418, 20, 30);
  ctx.fillStyle = '#261F3E';
  ctx.fillRect(monoX - 30, LOBBY_GROUND_Y - 344, 14, 300);
  ctx.fillStyle = '#E879F9';
  ctx.fillRect(monoX - 4, LOBBY_GROUND_Y - 330, 8, 22);
  ctx.fillRect(monoX - 14, LOBBY_GROUND_Y - 294, 28, 5);
  ctx.fillRect(monoX - 4, LOBBY_GROUND_Y - 266, 8, 56);
  ctx.fillRect(monoX - 4, LOBBY_GROUND_Y - 178, 8, 34);
  glows.push({ x: monoX, y: LOBBY_GROUND_Y - 235, kind: 'violet', baseRadius: 190 });

  const swordX = 260;
  ctx.fillStyle = '#252138';
  ctx.fillRect(swordX - 32, LOBBY_GROUND_Y - 34, 64, 34);
  ctx.fillStyle = '#383254';
  ctx.fillRect(swordX - 20, LOBBY_GROUND_Y - 44, 40, 10);
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(swordX - 3, LOBBY_GROUND_Y - 94, 6, 52);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(swordX - 14, LOBBY_GROUND_Y - 96, 28, 5);
  ctx.fillStyle = '#7E22CE';
  ctx.fillRect(swordX - 3, LOBBY_GROUND_Y - 114, 6, 18);

  // Westernmost cliffside stone parapet
  ctx.fillStyle = '#1D182C';
  ctx.fillRect(14, LOBBY_GROUND_Y - 76, 146, 76);
  ctx.fillStyle = '#2E2846';
  ctx.fillRect(14, LOBBY_GROUND_Y - 82, 146, 8);
  ctx.fillStyle = '#3F3760';
  ctx.fillRect(14, LOBBY_GROUND_Y - 134, 28, 52);

  drawStoneRuinPillar(ctx, 840, LOBBY_GROUND_Y, 240, 44, true, '#E879F9');
  drawGnarledTree(ctx, 1040, LOBBY_GROUND_Y, 275, 26, 'dead', false);
  drawRuinedArchway(ctx, 1220, LOBBY_GROUND_Y, 240, 224, true);
  drawGnarledTree(ctx, 1590, LOBBY_GROUND_Y, 285, 28, 'misty', true);
  drawStoneRuinPillar(ctx, 1820, LOBBY_GROUND_Y, 220, 42, false, '#38BDF8');

  glows.push(drawFantasyBrazier(ctx, 195, LOBBY_GROUND_Y, 'abyssal', 'violet'));
  glows.push(drawFantasyBrazier(ctx, 770, LOBBY_GROUND_Y, 'abyssal', 'violet'));
  glows.push(drawFantasyBrazier(ctx, 1140, LOBBY_GROUND_Y, 'iron', 'violet'));
  glows.push(drawFantasyBrazier(ctx, 1500, LOBBY_GROUND_Y, 'stone_lantern', 'arcane'));
  glows.push(drawFantasyBrazier(ctx, 1950, LOBBY_GROUND_Y, 'abyssal', 'arcane'));

  drawStoneSignpost(ctx, W - 78, LOBBY_GROUND_Y, false, '#38BDF8');

  drawFlagstoneGround(ctx, W, LOBBY_GROUND_Y, LOBBY_H, 'light', 110);
  return { canvas: off, glows };
}

function drawRoyalBanner(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  h: number,
  cloth: string,
  trim: string
): void {
  ctx.fillStyle = '#B09567';
  ctx.fillRect(x - 10, y - 4, 20, 4);
  ctx.fillStyle = cloth;
  ctx.fillRect(x - 8, y, 16, h - 8);
  ctx.beginPath();
  ctx.moveTo(x - 8, y + h - 8);
  ctx.lineTo(x, y + h);
  ctx.lineTo(x + 8, y + h - 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = trim;
  ctx.fillRect(x - 8, y, 2, h - 10);
  ctx.fillRect(x + 6, y, 2, h - 10);
  ctx.fillRect(x - 3, y + 8, 6, 6);
}

function drawFantasyGuildHouse(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  w: number,
  bodyH: number,
  roofH: number,
  roofColor: string,
  roofHighlight: string,
  bannerColor: string,
  hasSpire = false
): ExteriorBrazierGlow[] {
  const glows: ExteriorBrazierGlow[] = [];
  const wallTop = groundY - bodyH;

  // Stone foundation & cream/sandstone fantasy medieval plaster facade with dark oak beams
  ctx.fillStyle = '#1E2438';
  ctx.fillRect(x, groundY - 36, w, 36);
  ctx.fillStyle = '#334155';
  ctx.fillRect(x, groundY - 38, w, 4);

  ctx.fillStyle = '#262C42';
  ctx.fillRect(x + 4, wallTop, w - 8, bodyH - 36);
  ctx.fillStyle = '#3A4363';
  ctx.fillRect(x + 8, wallTop + 6, w - 16, bodyH - 46);

  // Dark fantasy timber framing
  ctx.fillStyle = '#1C1414';
  ctx.fillRect(x + 4, wallTop, 8, bodyH - 36);
  ctx.fillRect(x + w - 12, wallTop, 8, bodyH - 36);
  ctx.fillRect(x + Math.floor(w * 0.5) - 3, wallTop, 6, bodyH - 36);
  ctx.fillRect(x + 4, wallTop + Math.floor(bodyH * 0.42), w - 8, 7);

  // Steep pitched medieval fantasy roof + highlight trim
  ctx.fillStyle = roofColor;
  ctx.beginPath();
  ctx.moveTo(x - 14, wallTop + 4);
  ctx.lineTo(x + Math.floor(w * 0.5), wallTop - roofH);
  ctx.lineTo(x + w + 14, wallTop + 4);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = roofHighlight;
  ctx.beginPath();
  ctx.moveTo(x - 14, wallTop + 4);
  ctx.lineTo(x + Math.floor(w * 0.5), wallTop - roofH);
  ctx.lineTo(x + Math.floor(w * 0.5) - 10, wallTop - roofH + 14);
  ctx.lineTo(x + 2, wallTop + 4);
  ctx.closePath();
  ctx.fill();

  // Golden gable finial or spire turret
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(x + Math.floor(w * 0.5) - 2, wallTop - roofH - (hasSpire ? 26 : 12), 4, hasSpire ? 26 : 12);
  if (hasSpire) {
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(x + Math.floor(w * 0.5) - 6, wallTop - roofH - 12, 12, 6);
  }

  // Warm arched mullioned windows
  const winCols = w >= 190 ? 3 : 2;
  const winStep = Math.floor((w - 44) / winCols);
  for (let i = 0; i < winCols; i++) {
    const wx = x + 22 + i * winStep;
    const wy = wallTop + 26;
    ctx.fillStyle = '#181424';
    ctx.fillRect(wx - 2, wy - 2, 24, 34);
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(wx, wy, 20, 30);
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(wx + 3, wy + 3, 14, 22);
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(wx + 9, wy, 2, 30);
    ctx.fillRect(wx, wy + 13, 20, 2);
    glows.push({ x: wx + 10, y: wy + 14, kind: 'warm', baseRadius: 68 });
  }

  // Arched wooden guild door on ground level
  const doorX = x + Math.floor(w * 0.5) - 18;
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(doorX - 5, groundY - 62, 46, 62);
  ctx.fillStyle = '#5C341A';
  ctx.fillRect(doorX, groundY - 56, 36, 56);
  ctx.fillStyle = '#B09567';
  ctx.fillRect(doorX + 2, groundY - 40, 32, 3);
  ctx.fillRect(doorX + 26, groundY - 28, 4, 5);

  drawRoyalBanner(ctx, x + 20, wallTop + Math.floor(bodyH * 0.42) + 8, 42, bannerColor, '#FACC15');
  drawRoyalBanner(ctx, x + w - 20, wallTop + Math.floor(bodyH * 0.42) + 8, 42, bannerColor, '#FACC15');

  return glows;
}

function drawRoyalLanternPost(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  kind: 'warm' | 'arcane'
): ExteriorBrazierGlow {
  ctx.fillStyle = '#1E2436';
  ctx.fillRect(x - 10, groundY - 16, 20, 16);
  ctx.fillStyle = '#334155';
  ctx.fillRect(x - 4, groundY - 122, 8, 106);
  ctx.fillStyle = '#D4AF37';
  ctx.fillRect(x - 7, groundY - 122, 14, 5);
  ctx.fillRect(x - 6, groundY - 64, 12, 4);
  // Hanging wrought-iron arm + radiant royal lantern
  ctx.fillStyle = '#475569';
  ctx.fillRect(x - 14, groundY - 128, 28, 4);
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(x - 8, groundY - 148, 16, 20);
  ctx.fillStyle = kind === 'arcane' ? '#38BDF8' : '#F59E0B';
  ctx.fillRect(x - 5, groundY - 144, 10, 13);
  ctx.fillStyle = kind === 'arcane' ? '#E0F2FE' : '#FEF9C3';
  ctx.fillRect(x - 3, groundY - 141, 6, 8);
  ctx.fillStyle = '#D4AF37';
  ctx.fillRect(x - 10, groundY - 152, 20, 4);
  return { x, y: groundY - 138, kind, baseRadius: 126 };
}

export function buildKingdomCityAsset(): ExteriorBackdropAsset {
  const W = LOBBY_KINGDOM_W;
  const off = document.createElement('canvas');
  off.width = W;
  off.height = LOBBY_H;
  const glows: ExteriorBrazierGlow[] = [];
  const ctx = off.getContext('2d');
  if (!ctx) return { canvas: off, glows };
  ctx.imageSmoothingEnabled = false;

  // Radiant twilight royal azure-indigo sky above the Fantasy Kingdom City
  const sky = ctx.createLinearGradient(0, 0, 0, LOBBY_GROUND_Y);
  sky.addColorStop(0, '#070E26');
  sky.addColorStop(0.45, '#13244D');
  sky.addColorStop(0.82, '#224075');
  sky.addColorStop(1, '#335B96');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, LOBBY_GROUND_Y);

  drawOrganicStars(ctx, W, 200, 120, 909, ['#FEF9C3', '#E0F2FE', '#C7D2FE']);
  // Bright luminous full silver-gold royal moon on upper right
  const moonX = 1860;
  const moonY = 104;
  const moonGlow = ctx.createRadialGradient(moonX, moonY, 18, moonX, moonY, 160);
  moonGlow.addColorStop(0, 'rgba(254, 249, 195, 0.36)');
  moonGlow.addColorStop(0.5, 'rgba(186, 230, 253, 0.14)');
  moonGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = moonGlow;
  ctx.beginPath();
  ctx.arc(moonX, moonY, 160, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FEF9C3';
  ctx.beginPath();
  ctx.arc(moonX, moonY, 36, 0, Math.PI * 2);
  ctx.fill();

  // Distant Fantasy Royal Mountain Horizon & Citadel Skyline Silhouette
  drawPixelMountainLayer(ctx, W, LOBBY_GROUND_Y, 555, 105, 220, 165, '#142347', '#3B5E9C');

  // Grand Distant Royal Castle Keep & Towering Spires behind the plaza (x = 920..1520)
  const keepX = 960;
  ctx.fillStyle = '#18284D';
  ctx.fillRect(keepX, 240, 520, LOBBY_GROUND_Y - 240);
  ctx.fillStyle = '#223663';
  ctx.fillRect(keepX + 24, 210, 472, 32);
  // Battlements along castle curtain wall
  for (let bx = keepX; bx < keepX + 510; bx += 36) {
    ctx.fillStyle = '#2A4378';
    ctx.fillRect(bx, 196, 22, 16);
  }
  // Five majestic pointed castle towers & spires
  const towers: Array<[number, number, number, string]> = [
    [keepX + 18, 76, 150, '#1D4ED8'],
    [keepX + 126, 68, 120, '#2563EB'],
    [keepX + 220, 104, 72, '#B45309'], // Grand central golden-spire keep
    [keepX + 340, 68, 122, '#2563EB'],
    [keepX + 438, 76, 152, '#1D4ED8'],
  ];
  for (const [tx, tw, topY, roofCol] of towers) {
    ctx.fillStyle = '#1C2E57';
    ctx.fillRect(tx, topY + 62, tw, LOBBY_GROUND_Y - topY - 62);
    ctx.fillStyle = '#2D4780';
    ctx.fillRect(tx + 6, topY + 66, 12, LOBBY_GROUND_Y - topY - 80);
    // Pointed fantasy conical roof
    ctx.fillStyle = roofCol;
    ctx.beginPath();
    ctx.moveTo(tx - 8, topY + 64);
    ctx.lineTo(tx + Math.floor(tw / 2), topY);
    ctx.lineTo(tx + tw + 8, topY + 64);
    ctx.closePath();
    ctx.fill();
    // Spire finial & glowing castle rose windows
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(tx + Math.floor(tw / 2) - 2, topY - 18, 4, 18);
    ctx.fillRect(tx + Math.floor(tw / 2) - 10, topY + 96, 20, 28);
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(tx + Math.floor(tw / 2) - 6, topY + 100, 12, 20);
  }

  // City Stone Battlement Rampart running along the mid-ground
  ctx.fillStyle = '#19223B';
  ctx.fillRect(0, LOBBY_GROUND_Y - 115, W, 115);
  ctx.fillStyle = '#2B385C';
  ctx.fillRect(0, LOBBY_GROUND_Y - 119, W, 6);
  for (let bx = 24; bx < W; bx += 64) {
    ctx.fillStyle = '#232E4D';
    ctx.fillRect(bx, LOBBY_GROUND_Y - 134, 34, 16);
  }

  // Fantasy Royal Guild Houses & Noble Mansions flanking the central royal plaza
  glows.push(
    ...drawFantasyGuildHouse(ctx, 370, LOBBY_GROUND_Y, 210, 184, 78, '#1E3A8A', '#3B82F6', '#B91C1C', true)
  );
  glows.push(
    ...drawFantasyGuildHouse(ctx, 635, LOBBY_GROUND_Y, 196, 166, 72, '#7F1D1D', '#DC2626', '#1D4ED8', false)
  );
  glows.push(
    ...drawFantasyGuildHouse(ctx, 1520, LOBBY_GROUND_Y, 208, 182, 76, '#065F46', '#10B981', '#D97706', true)
  );
  glows.push(
    ...drawFantasyGuildHouse(ctx, 1790, LOBBY_GROUND_Y, 224, 198, 84, '#1E3A8A', '#60A5FA', '#B91C1C', true)
  );
  glows.push(
    ...drawFantasyGuildHouse(ctx, 2070, LOBBY_GROUND_Y, 215, 174, 74, '#78350F', '#D97706', '#1D4ED8', false)
  );

  // Grand Central Royal Fountain Plaza (x = 1220)
  const fX = 1220;
  ctx.fillStyle = '#27314A';
  ctx.fillRect(fX - 116, LOBBY_GROUND_Y - 28, 232, 28);
  ctx.fillStyle = '#475569';
  ctx.fillRect(fX - 122, LOBBY_GROUND_Y - 34, 244, 8);
  // Crystal azure fountain water basin & sculpted upper marble tiers
  ctx.fillStyle = '#0284C7';
  ctx.fillRect(fX - 102, LOBBY_GROUND_Y - 38, 204, 8);
  ctx.fillStyle = '#BAE6FD';
  ctx.fillRect(fX - 90, LOBBY_GROUND_Y - 40, 180, 4);
  ctx.fillStyle = '#334155';
  ctx.fillRect(fX - 24, LOBBY_GROUND_Y - 108, 48, 74);
  ctx.fillStyle = '#64748B';
  ctx.fillRect(fX - 58, LOBBY_GROUND_Y - 82, 116, 12);
  ctx.fillRect(fX - 34, LOBBY_GROUND_Y - 126, 68, 10);
  ctx.fillStyle = '#E0F2FE';
  ctx.fillRect(fX - 50, LOBBY_GROUND_Y - 85, 100, 4);
  ctx.fillRect(fX - 4, LOBBY_GROUND_Y - 154, 8, 28);
  ctx.fillStyle = '#7DD3FC';
  ctx.fillRect(fX - 42, LOBBY_GROUND_Y - 70, 5, 34);
  ctx.fillRect(fX + 37, LOBBY_GROUND_Y - 70, 5, 34);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(fX - 10, LOBBY_GROUND_Y - 136, 20, 8);
  glows.push({ x: fX, y: LOBBY_GROUND_Y - 96, kind: 'arcane', baseRadius: 170 });

  // Ornate Royal Street Lanterns lining the cobblestone promenade
  for (const [lx, lKind] of [
    [110, 'arcane'],
    [330, 'warm'],
    [605, 'warm'],
    [875, 'arcane'],
    [1060, 'warm'],
    [1380, 'warm'],
    [1495, 'arcane'],
    [1755, 'warm'],
    [2040, 'warm'],
    [2315, 'arcane'],
  ] as const) {
    glows.push(drawRoyalLanternPost(ctx, lx, LOBBY_GROUND_Y, lKind));
  }

  // Polished Royal Sandstone & Slate Cobblestone Boulevard Ground
  ctx.fillStyle = '#121626';
  ctx.fillRect(0, LOBBY_GROUND_Y, W, LOBBY_H - LOBBY_GROUND_Y);
  for (let gx = 0; gx < W; gx += 48) {
    const isAlt = (gx / 48) % 2 === 0;
    ctx.fillStyle = isAlt ? '#2B3552' : '#232B45';
    ctx.fillRect(gx + 2, LOBBY_GROUND_Y + 6, 44, 16);
    ctx.fillStyle = '#47557A';
    ctx.fillRect(gx + 4, LOBBY_GROUND_Y + 6, 40, 3);
    ctx.fillStyle = '#1B2238';
    ctx.fillRect(gx + 10, LOBBY_GROUND_Y + 26, 42, 16);
  }
  // Golden-bronze royal promenade trim line
  ctx.fillStyle = '#9C7E54';
  ctx.fillRect(0, LOBBY_GROUND_Y, W, 3);

  return { canvas: off, glows };
}

