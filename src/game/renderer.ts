import { SimulationWorld } from './engine';
import {
  LAKE_CX,
  LAKE_CY,
  SOMME_RIVER_HALF_WIDTH,
  canDeployUnitAt,
  getIsonzoMountainCenterX,
  getIsonzoMountainHalfWidth,
  getLakeShapeRadiiAtAngle,
  getSommeRiverCenterX,
  isInSommeRiver,
} from './maps';
import { drawUnitSprite } from './sprites';
import {
  CENTER_X,
  GamePhase,
  MAP_HEIGHT,
  MAP_WIDTH,
  MapId,
  Team,
  TeamSkins,
  UNIT_SPECS,
  UnitEntity,
  UnitType,
} from './types';

export interface RenderOptions {
  phase: GamePhase;
  showAllRanges: boolean;
  hoveredUnitId: string | null;
  hoverPos: { x: number; y: number } | null;
  selectedTool: UnitType | 'erase';
  placementTeamMode: 'auto' | Team;
  terrainImage?: HTMLImageElement | null;
  globalTime: number;
  skins?: TeamSkins;
}

// Deterministic grass blades cached once so plain grass stays crisp at 60fps
interface GrassTuft {
  x: number;
  y: number;
  h: number;
  lean: number;
  shade: string;
}

const GRASS_TUFTS: GrassTuft[] = (() => {
  const tufts: GrassTuft[] = [];
  let seed = 19160701;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const shades = ['#4A6E3B', '#608A4E', '#4F753F', '#5E884B'];
  for (let i = 0; i < 240; i++) {
    tufts.push({
      x: 16 + rand() * (MAP_WIDTH - 32),
      y: 16 + rand() * (MAP_HEIGHT - 32),
      h: 4 + rand() * 4.5,
      lean: (rand() - 0.5) * 4,
      shade: shades[Math.floor(rand() * shades.length)],
    });
  }
  return tufts;
})();

function drawPlainGrassField(ctx: CanvasRenderingContext2D) {
  // Clean plain grass meadow fill
  ctx.fillStyle = '#567D46';
  ctx.fillRect(0, 0, MAP_WIDTH, MAP_HEIGHT);

  // Subtle natural sunlit field gradient so it doesn't look flat plastic
  const sunGrad = ctx.createRadialGradient(
    MAP_WIDTH * 0.5,
    MAP_HEIGHT * 0.45,
    80,
    MAP_WIDTH * 0.5,
    MAP_HEIGHT * 0.5,
    MAP_WIDTH * 0.65
  );
  sunGrad.addColorStop(0, 'rgba(130, 178, 96, 0.14)');
  sunGrad.addColorStop(1, 'rgba(26, 46, 20, 0.16)');
  ctx.fillStyle = sunGrad;
  ctx.fillRect(0, 0, MAP_WIDTH, MAP_HEIGHT);

  // Fine subtle grass tufts
  ctx.lineWidth = 1.2;
  ctx.lineCap = 'round';
  for (const t of GRASS_TUFTS) {
    ctx.strokeStyle = t.shade;
    ctx.beginPath();
    ctx.moveTo(t.x, t.y);
    ctx.lineTo(t.x + t.lean, t.y - t.h);
    ctx.moveTo(t.x + 2.5, t.y + 0.5);
    ctx.lineTo(t.x + 2.5 + t.lean * 0.7 + 1.2, t.y - t.h * 0.8);
    ctx.stroke();
  }
}

interface BarrenFeature {
  x: number;
  y: number;
  r: number;
  kind: 'mud' | 'puddle' | 'crater' | 'rock';
  angle: number;
}

const YPRES_FEATURES: BarrenFeature[] = (() => {
  const features: BarrenFeature[] = [];
  let seed = 19171110;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < 120; i++) {
    const roll = rand();
    const kind: BarrenFeature['kind'] =
      roll < 0.35
        ? 'mud'
        : roll < 0.56
        ? 'puddle'
        : roll < 0.78
        ? 'crater'
        : 'rock';
    features.push({
      x: 24 + rand() * (MAP_WIDTH - 48),
      y: 24 + rand() * (MAP_HEIGHT - 48),
      r:
        kind === 'mud'
          ? 12 + rand() * 20
          : kind === 'puddle'
          ? 7 + rand() * 11
          : kind === 'crater'
          ? 8 + rand() * 10
          : 2.5 + rand() * 3.5,
      kind,
      angle: rand() * Math.PI * 2,
    });
  }
  return features;
})();

function drawYpresBarrenField(ctx: CanvasRenderingContext2D) {
  // Barren mud & scorched earth wasteland (no green grass)
  ctx.fillStyle = '#4E4032';
  ctx.fillRect(0, 0, MAP_WIDTH, MAP_HEIGHT);

  const scorchGrad = ctx.createRadialGradient(
    MAP_WIDTH * 0.5,
    MAP_HEIGHT * 0.5,
    60,
    MAP_WIDTH * 0.5,
    MAP_HEIGHT * 0.5,
    MAP_WIDTH * 0.65
  );
  scorchGrad.addColorStop(0, 'rgba(42, 33, 25, 0.34)');
  scorchGrad.addColorStop(1, 'rgba(92, 74, 56, 0.14)');
  ctx.fillStyle = scorchGrad;
  ctx.fillRect(0, 0, MAP_WIDTH, MAP_HEIGHT);

  for (const f of YPRES_FEATURES) {
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.rotate(f.angle);
    if (f.kind === 'mud') {
      ctx.fillStyle = 'rgba(58, 45, 34, 0.45)';
      ctx.beginPath();
      ctx.ellipse(0, 0, f.r, f.r * 0.6, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (f.kind === 'crater') {
      ctx.fillStyle = 'rgba(32, 25, 19, 0.52)';
      ctx.beginPath();
      ctx.arc(0, 0, f.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(98, 82, 64, 0.38)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    } else if (f.kind === 'puddle') {
      ctx.fillStyle = 'rgba(78, 84, 78, 0.48)';
      ctx.beginPath();
      ctx.ellipse(0, 0, f.r, f.r * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#6A5B4B';
      ctx.fillRect(-f.r, -f.r * 0.6, f.r * 2, f.r * 1.2);
    }
    ctx.restore();
  }
}

function drawSommeRiver(ctx: CanvasRenderingContext2D, globalTime: number) {
  ctx.save();

  const buildBandPath = (extraWidth: number) => {
    ctx.beginPath();
    for (let y = -10; y <= MAP_HEIGHT + 10; y += 12) {
      const x = getSommeRiverCenterX(y) - (SOMME_RIVER_HALF_WIDTH + extraWidth);
      if (y === -10) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    for (let y = MAP_HEIGHT + 10; y >= -10; y -= 12) {
      const x = getSommeRiverCenterX(y) + (SOMME_RIVER_HALF_WIDTH + extraWidth);
      ctx.lineTo(x, y);
    }
    ctx.closePath();
  };

  // Muddy wet riverbanks
  buildBandPath(10);
  ctx.fillStyle = '#5C4D3B';
  ctx.fill();

  // Shallow sandy shelf
  buildBandPath(4);
  ctx.fillStyle = '#4B6E78';
  ctx.fill();

  // Main River Somme water channel
  buildBandPath(0);
  const waterGrad = ctx.createLinearGradient(
    CENTER_X - SOMME_RIVER_HALF_WIDTH,
    0,
    CENTER_X + SOMME_RIVER_HALF_WIDTH,
    0
  );
  waterGrad.addColorStop(0, '#367A98');
  waterGrad.addColorStop(0.5, '#255F7C');
  waterGrad.addColorStop(1, '#367A98');
  ctx.fillStyle = waterGrad;
  ctx.fill();

  // Subtle flowing current lines
  ctx.save();
  buildBandPath(-4);
  ctx.clip();
  ctx.strokeStyle = 'rgba(188, 228, 248, 0.28)';
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  const flowOffset = (globalTime * 22) % 44;
  for (let lane = -24; lane <= 24; lane += 16) {
    for (let y = -44 + flowOffset; y < MAP_HEIGHT + 44; y += 44) {
      const cx = getSommeRiverCenterX(y) + lane;
      const cx2 = getSommeRiverCenterX(y + 18) + lane;
      ctx.beginPath();
      ctx.moveTo(cx, y);
      ctx.lineTo(cx2, y + 18);
      ctx.stroke();
    }
  }
  ctx.restore();

  ctx.restore();
}

function drawIsonzoMountain(ctx: CanvasRenderingContext2D) {
  ctx.save();

  const buildRidgeBand = (scale: number, xShift = 0) => {
    ctx.beginPath();
    for (let y = -10; y <= MAP_HEIGHT + 10; y += 12) {
      const cx = getIsonzoMountainCenterX(y) + xShift;
      const hw = getIsonzoMountainHalfWidth(y) * scale;
      if (y === -10) ctx.moveTo(cx - hw, y);
      else ctx.lineTo(cx - hw, y);
    }
    for (let y = MAP_HEIGHT + 10; y >= -10; y -= 12) {
      const cx = getIsonzoMountainCenterX(y) + xShift;
      const hw = getIsonzoMountainHalfWidth(y) * scale;
      ctx.lineTo(cx + hw, y);
    }
    ctx.closePath();
  };

  // Outer gravel scree slope
  buildRidgeBand(1.06);
  ctx.fillStyle = '#5E5B52';
  ctx.fill();

  // Lower mountain rock strata (exact 0.25x slow zone)
  buildRidgeBand(1.0);
  ctx.fillStyle = '#6E6A60';
  ctx.fill();
  ctx.strokeStyle = 'rgba(34, 32, 28, 0.45)';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Mid elevation granite contour
  buildRidgeBand(0.72, -2);
  ctx.fillStyle = '#827E74';
  ctx.fill();

  // Upper rocky ridge
  buildRidgeBand(0.42, -3);
  ctx.fillStyle = '#979288';
  ctx.fill();

  // Craggy snow-dusted alpine peaks along the ridge spine
  for (let y = 48; y <= MAP_HEIGHT - 44; y += 72) {
    const px = getIsonzoMountainCenterX(y) - 2;
    const peakR = 16 + ((y * 7) % 9);

    ctx.fillStyle = '#706C64';
    ctx.beginPath();
    ctx.moveTo(px - peakR, y + peakR * 0.7);
    ctx.lineTo(px, y - peakR * 0.9);
    ctx.lineTo(px + peakR, y + peakR * 0.7);
    ctx.closePath();
    ctx.fill();

    // Sunlit stone face
    ctx.fillStyle = '#ACA79C';
    ctx.beginPath();
    ctx.moveTo(px - peakR, y + peakR * 0.7);
    ctx.lineTo(px, y - peakR * 0.9);
    ctx.lineTo(px + 2, y + peakR * 0.7);
    ctx.closePath();
    ctx.fill();

    // Alpine snow cap
    ctx.fillStyle = '#DCE2E8';
    ctx.beginPath();
    ctx.moveTo(px - peakR * 0.36, y - peakR * 0.28);
    ctx.lineTo(px, y - peakR * 0.9);
    ctx.lineTo(px + peakR * 0.38, y - peakR * 0.24);
    ctx.lineTo(px + 2, y - peakR * 0.1);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

function drawDorianLake(ctx: CanvasRenderingContext2D, globalTime: number) {
  ctx.save();

  const traceLakeRing = (pad: number) => {
    ctx.beginPath();
    const steps = 64;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const { rx, ry } = getLakeShapeRadiiAtAngle(a);
      const px = LAKE_CX + Math.cos(a) * (rx + pad);
      const py = LAKE_CY + Math.sin(a) * (ry + pad);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  };

  // Sandy / stony shore border
  traceLakeRing(10);
  ctx.fillStyle = '#7C7058';
  ctx.fill();

  // Shallow littoral water rim
  traceLakeRing(3);
  ctx.fillStyle = '#4B8EA8';
  ctx.fill();

  // Deep Lake Dorian water fill
  traceLakeRing(0);
  const lakeGrad = ctx.createRadialGradient(
    LAKE_CX - 18,
    LAKE_CY - 28,
    18,
    LAKE_CX,
    LAKE_CY,
    160
  );
  lakeGrad.addColorStop(0, '#1D526E');
  lakeGrad.addColorStop(0.68, '#286C8C');
  lakeGrad.addColorStop(1, '#3B84A3');
  ctx.fillStyle = lakeGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(214, 240, 252, 0.38)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Gentle water surface shimmer streaks
  ctx.save();
  traceLakeRing(-6);
  ctx.clip();
  ctx.strokeStyle = 'rgba(205, 236, 252, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.lineCap = 'round';
  const shimmer = Math.sin(globalTime * 1.4) * 6;
  for (let row = -95; row <= 95; row += 32) {
    const lx = LAKE_CX - 48 + ((row * 3) % 25) + shimmer;
    ctx.beginPath();
    ctx.moveTo(lx, LAKE_CY + row);
    ctx.lineTo(lx + 42, LAKE_CY + row);
    ctx.stroke();
  }
  ctx.restore();

  ctx.restore();
}

function drawMapTerrain(
  ctx: CanvasRenderingContext2D,
  mapId: MapId,
  globalTime: number
) {
  if (mapId === 'ypres') {
    drawYpresBarrenField(ctx);
  } else {
    drawPlainGrassField(ctx);
    if (mapId === 'somme') {
      drawSommeRiver(ctx, globalTime);
    } else if (mapId === 'isonzo') {
      drawIsonzoMountain(ctx);
    } else if (mapId === 'dorian') {
      drawDorianLake(ctx, globalTime);
    }
  }
}

export function renderMapPreview(
  ctx: CanvasRenderingContext2D,
  mapId: MapId,
  width: number,
  height: number,
  globalTime = 0
) {
  ctx.save();
  ctx.scale(width / MAP_WIDTH, height / MAP_HEIGHT);
  drawMapTerrain(ctx, mapId, globalTime);
  drawTrenchLine(ctx, 48, 1, '#C93B3B');
  drawTrenchLine(ctx, MAP_WIDTH - 48, -1, '#4C8CE0');
  drawBarbedWireCenter(ctx, 'BATTLE');
  ctx.restore();
}

function drawTrenchLine(
  ctx: CanvasRenderingContext2D,
  xBase: number,
  facingDir: 1 | -1,
  teamColor: string
) {
  ctx.save();
  // Dug earth parapet shadow
  ctx.strokeStyle = 'rgba(20, 15, 11, 0.72)';
  ctx.lineWidth = 14;
  ctx.lineCap = 'square';
  ctx.lineJoin = 'miter';
  ctx.beginPath();
  let y = 26;
  ctx.moveTo(xBase, y);
  while (y < MAP_HEIGHT - 26) {
    const seg = 52;
    const indent = facingDir * 14;
    ctx.lineTo(xBase, Math.min(MAP_HEIGHT - 26, y + seg * 0.55));
    ctx.lineTo(xBase + indent, Math.min(MAP_HEIGHT - 26, y + seg * 0.55));
    ctx.lineTo(xBase + indent, Math.min(MAP_HEIGHT - 26, y + seg));
    ctx.lineTo(xBase, Math.min(MAP_HEIGHT - 26, y + seg));
    y += seg;
  }
  ctx.stroke();

  // Wooden duckboard inner trench floor
  ctx.strokeStyle = 'rgba(72, 54, 36, 0.78)';
  ctx.lineWidth = 6;
  ctx.stroke();

  // Sandbag parapet facing No Man's Land
  ctx.strokeStyle = teamColor;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 2.5;
  ctx.translate(facingDir * 8, 0);
  ctx.stroke();
  ctx.restore();
}

function drawBarbedWireCenter(ctx: CanvasRenderingContext2D, phase: GamePhase) {
  ctx.save();

  // Dashed tactical frontline divider
  ctx.strokeStyle =
    phase === 'SETUP' ? 'rgba(248, 246, 236, 0.72)' : 'rgba(248, 246, 236, 0.34)';
  ctx.lineWidth = phase === 'SETUP' ? 2 : 1.3;
  ctx.setLineDash([8, 8]);
  ctx.beginPath();
  ctx.moveTo(CENTER_X, 12);
  ctx.lineTo(CENTER_X, MAP_HEIGHT - 12);
  ctx.stroke();
  ctx.setLineDash([]);

  // Subtle wooden X-stakes along center border
  ctx.strokeStyle = 'rgba(56, 44, 30, 0.52)';
  ctx.lineWidth = 1.5;
  for (let y = 38; y < MAP_HEIGHT - 24; y += 52) {
    ctx.beginPath();
    ctx.moveTo(CENTER_X - 4.5, y - 4.5);
    ctx.lineTo(CENTER_X + 4.5, y + 4.5);
    ctx.moveTo(CENTER_X + 4.5, y - 4.5);
    ctx.lineTo(CENTER_X - 4.5, y + 4.5);
    ctx.stroke();
  }

  ctx.restore();
}

function drawHealthBar(
  ctx: CanvasRenderingContext2D,
  unit: UnitEntity,
  alwaysShow: boolean
) {
  if (!alwaysShow && !unit.isRegenerating && unit.hp >= unit.maxHp) return;
  const spec = UNIT_SPECS[unit.type];
  const width =
    unit.type === 'zeppelin'
      ? 48
      : unit.type === 'tank'
      ? 42
      : unit.type === 'artillery'
      ? 36
      : unit.type === 'biplane'
      ? 32
      : 28;
  const height = 4.5;
  const x = unit.x - width / 2;
  const y =
    unit.y -
    (unit.type === 'zeppelin'
      ? 32
      : unit.type === 'biplane'
      ? 31
      : spec.radius + 13);
  const ratio = Math.max(0, Math.min(1, unit.hp / unit.maxHp));

  ctx.save();
  ctx.fillStyle = 'rgba(15, 14, 13, 0.82)';
  ctx.fillRect(x - 1, y - 1, width + 2, height + 2);

  let fillColor = unit.team === 'red' ? '#E04848' : '#4C8DF0';
  if (unit.isRegenerating) {
    fillColor = '#4ADE80';
  } else if (ratio <= 0.3) {
    fillColor = '#F59E0B';
  }
  ctx.fillStyle = fillColor;
  ctx.fillRect(x, y, width * ratio, height);

  // Small crisp green '+' healing cross above bar while regenerating at rear
  if (unit.isRegenerating) {
    const cx = unit.x;
    const cy = y - 6.5;
    ctx.fillStyle = 'rgba(15, 18, 15, 0.8)';
    ctx.beginPath();
    ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4ADE80';
    ctx.fillRect(cx - 2.6, cy - 0.8, 5.2, 1.6);
    ctx.fillRect(cx - 0.8, cy - 2.6, 1.6, 5.2);
  }
  ctx.restore();
}

export function renderBattlefield(
  ctx: CanvasRenderingContext2D,
  world: SimulationWorld,
  opts: RenderOptions
) {
  ctx.save();

  // Subtle camera shake on artillery impacts
  if (world.screenShake > 0.1) {
    const sx = (Math.random() - 0.5) * world.screenShake;
    const sy = (Math.random() - 0.5) * world.screenShake;
    ctx.translate(sx, sy);
  }

  // 1. Map Terrain Background (Somme, Ypres, Isonzo, or Dorian)
  drawMapTerrain(ctx, world.mapId, opts.globalTime);

  // 2. Subtle Central Powers (Left) / Entente (Right) Sector Split
  const setupBoost = opts.phase === 'SETUP' ? 1 : 0.45;

  // Left half: CENTRAL POWERS
  const leftGrad = ctx.createLinearGradient(0, 0, CENTER_X, 0);
  leftGrad.addColorStop(0, `rgba(24, 24, 28, ${0.18 * setupBoost})`);
  leftGrad.addColorStop(0.75, `rgba(170, 38, 38, ${0.06 * setupBoost})`);
  leftGrad.addColorStop(1, `rgba(170, 38, 38, ${0.02 * setupBoost})`);
  ctx.fillStyle = leftGrad;
  ctx.fillRect(0, 0, CENTER_X, MAP_HEIGHT);

  // Right half: ENTENTE
  const rightGrad = ctx.createLinearGradient(CENTER_X, 0, MAP_WIDTH, 0);
  rightGrad.addColorStop(0, `rgba(38, 102, 202, ${0.02 * setupBoost})`);
  rightGrad.addColorStop(0.25, `rgba(38, 102, 202, ${0.07 * setupBoost})`);
  rightGrad.addColorStop(1, `rgba(34, 92, 190, ${0.18 * setupBoost})`);
  ctx.fillStyle = rightGrad;
  ctx.fillRect(CENTER_X, 0, CENTER_X, MAP_HEIGHT);

  // Subtle tactical grid lines in Setup phase
  if (opts.phase === 'SETUP') {
    ctx.strokeStyle = 'rgba(255, 255, 245, 0.07)';
    ctx.lineWidth = 1;
    for (let gx = 60; gx < MAP_WIDTH; gx += 60) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, MAP_HEIGHT);
      ctx.stroke();
    }
    for (let gy = 60; gy < MAP_HEIGHT; gy += 60) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(MAP_WIDTH, gy);
      ctx.stroke();
    }
  }

  // Sector perimeter border lines (Left Central Powers, Right Entente)
  ctx.strokeStyle = 'rgba(214, 68, 68, 0.62)';
  ctx.lineWidth = 3;
  ctx.strokeRect(2, 2, CENTER_X - 4, MAP_HEIGHT - 4);

  ctx.strokeStyle = 'rgba(72, 140, 240, 0.65)';
  ctx.lineWidth = 3;
  ctx.strokeRect(CENTER_X + 2, 2, CENTER_X - 4, MAP_HEIGHT - 4);

  // Rear trench lines
  drawTrenchLine(ctx, 48, 1, '#C93B3B');
  drawTrenchLine(ctx, MAP_WIDTH - 48, -1, '#4C8CE0');

  // Center frontline divider
  drawBarbedWireCenter(ctx, opts.phase);

  // Corner sector labels on battlefield canvas
  ctx.save();
  ctx.font = '600 13px "Oswald", sans-serif';
  ctx.letterSpacing = '1.5px';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
  ctx.shadowBlur = 4;
  ctx.fillStyle = 'rgba(248, 244, 234, 0.9)';
  ctx.textAlign = 'left';
  ctx.fillText('CENTRAL POWERS', 18, 24);

  ctx.fillStyle = 'rgba(226, 240, 255, 0.92)';
  ctx.textAlign = 'right';
  ctx.fillText('ENTENTE', MAP_WIDTH - 18, 24);
  ctx.restore();

  // 3. Tank Tread Decals
  for (const tr of world.treads) {
    ctx.save();
    ctx.translate(tr.x, tr.y);
    ctx.rotate(tr.angle);
    ctx.fillStyle = `rgba(22, 17, 13, ${tr.alpha})`;
    ctx.fillRect(-10, -8, 20, 4);
    ctx.fillRect(-10, 4, 20, 4);
    ctx.restore();
  }

  // 4. Artillery Shell Craters
  for (const cr of world.craters) {
    ctx.save();
    const g = ctx.createRadialGradient(cr.x, cr.y, 2, cr.x, cr.y, cr.radius);
    g.addColorStop(0, `rgba(16, 12, 9, ${cr.alpha})`);
    g.addColorStop(0.65, `rgba(38, 30, 22, ${cr.alpha * 0.72})`);
    g.addColorStop(1, 'rgba(38, 30, 22, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cr.x, cr.y, cr.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 5. Attack Range Rings (when toggled or hovered)
  for (const u of world.units) {
    const isHovered = u.id === opts.hoveredUnitId;
    if (!opts.showAllRanges && !isHovered) continue;
    const spec = UNIT_SPECS[u.type];
    ctx.save();
    ctx.strokeStyle =
      u.team === 'red'
        ? isHovered
          ? 'rgba(248, 113, 113, 0.8)'
          : 'rgba(248, 113, 113, 0.24)'
        : isHovered
        ? 'rgba(96, 165, 250, 0.8)'
        : 'rgba(96, 165, 250, 0.24)';
    ctx.fillStyle =
      u.team === 'red'
        ? isHovered
          ? 'rgba(239, 68, 68, 0.08)'
          : 'rgba(239, 68, 68, 0.02)'
        : isHovered
        ? 'rgba(59, 130, 246, 0.08)'
        : 'rgba(59, 130, 246, 0.02)';
    ctx.lineWidth = isHovered ? 2 : 1;
    ctx.setLineDash(isHovered ? [6, 4] : [4, 6]);
    if (spec.range >= MAP_WIDTH) {
      // Full-battlefield artillery range indicator
      if (isHovered) {
        ctx.fillRect(8, 8, MAP_WIDTH - 16, MAP_HEIGHT - 16);
        ctx.strokeRect(8, 8, MAP_WIDTH - 16, MAP_HEIGHT - 16);
      }
    } else {
      ctx.beginPath();
      ctx.arc(u.x, u.y, spec.range, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  // 6. Placement Ghost Preview during SETUP
  if (opts.phase === 'SETUP' && opts.hoverPos) {
    const { x, y } = opts.hoverPos;
    if (opts.selectedTool === 'erase') {
      ctx.save();
      ctx.strokeStyle = 'rgba(248, 113, 113, 0.85)';
      ctx.fillStyle = 'rgba(239, 68, 68, 0.14)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else {
      const sideTeam: Team = x < CENTER_X ? 'red' : 'blue';
      const spec = UNIT_SPECS[opts.selectedTool];
      const matchesExclusive =
        !spec.exclusiveTeam || sideTeam === spec.exclusiveTeam;
      const inPlayableTerrain = canDeployUnitAt(
        world.mapId,
        x,
        y,
        spec.radius,
        Boolean(spec.isFlying)
      );
      const validSide =
        inPlayableTerrain &&
        matchesExclusive &&
        (opts.placementTeamMode === 'auto' || opts.placementTeamMode === sideTeam);
      const previewTeam = spec.exclusiveTeam
        ? spec.exclusiveTeam
        : opts.placementTeamMode === 'auto'
        ? sideTeam
        : opts.placementTeamMode;

      ctx.save();
      // Range preview (circle or full-map dashed border for artillery)
      ctx.strokeStyle = validSide
        ? previewTeam === 'red'
          ? 'rgba(248, 113, 113, 0.55)'
          : 'rgba(96, 165, 250, 0.55)'
        : 'rgba(245, 158, 11, 0.55)';
      ctx.fillStyle = validSide
        ? previewTeam === 'red'
          ? 'rgba(239, 68, 68, 0.05)'
          : 'rgba(59, 130, 246, 0.05)'
        : 'rgba(245, 158, 11, 0.05)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([6, 5]);
      if (spec.range >= MAP_WIDTH) {
        ctx.fillRect(8, 8, MAP_WIDTH - 16, MAP_HEIGHT - 16);
        ctx.strokeRect(8, 8, MAP_WIDTH - 16, MAP_HEIGHT - 16);
      } else {
        ctx.beginPath();
        ctx.arc(x, y, spec.range, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // Ghost unit sprite
      ctx.globalAlpha = validSide ? 0.72 : 0.34;
      ctx.save();
      ctx.translate(x, y);
      drawUnitSprite(
        ctx,
        opts.selectedTool,
        previewTeam,
        'idle',
        opts.globalTime,
        previewTeam === 'red' ? 1 : -1,
        spec.spriteScale,
        false,
        opts.skins?.[previewTeam]
      );
      ctx.restore();

      if (!validSide) {
        const reason = !inPlayableTerrain
          ? 'Cannot deploy in lake'
          : spec.exclusiveTeam === 'blue'
          ? 'Entente sector only'
          : spec.exclusiveTeam === 'red'
          ? 'Central Powers sector only'
          : opts.placementTeamMode === 'red'
          ? 'Central Powers sector only'
          : 'Entente sector only';
        ctx.globalAlpha = 0.95;
        ctx.font = '600 11px "Plus Jakarta Sans", system-ui, sans-serif';
        const textW = ctx.measureText(reason).width;
        const padX = 8;
        const boxW = textW + padX * 2;
        const boxH = 20;
        const boxX = Math.max(8, Math.min(MAP_WIDTH - boxW - 8, x - boxW / 2));
        const boxY = Math.min(MAP_HEIGHT - boxH - 8, y + 24);
        ctx.fillStyle = 'rgba(20, 22, 20, 0.9)';
        ctx.strokeStyle = 'rgba(245, 158, 11, 0.75)';
        ctx.lineWidth = 1;
        ctx.fillRect(boxX, boxY, boxW, boxH);
        ctx.strokeRect(boxX, boxY, boxW, boxH);
        ctx.fillStyle = '#FCD34D';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(reason, boxX + boxW / 2, boxY + boxH / 2 + 0.5);
      }
      ctx.restore();
    }
  }

  // 7. Units sorted by altitude (ground first, flying airships overhead) then Y coordinate
  const sortedUnits = [...world.units].sort((a, b) => {
    const aFly = UNIT_SPECS[a.type].isFlying ? 1 : 0;
    const bFly = UNIT_SPECS[b.type].isFlying ? 1 : 0;
    if (aFly !== bFly) return aFly - bFly;
    return a.y - b.y;
  });
  for (const u of sortedUnits) {
    const spec = UNIT_SPECS[u.type];
    const isHovered = u.id === opts.hoveredUnitId;

    // Ground team identification ring
    ctx.save();
    ctx.strokeStyle =
      u.team === 'red'
        ? isHovered
          ? 'rgba(255, 120, 120, 0.95)'
          : 'rgba(220, 62, 62, 0.55)'
        : isHovered
        ? 'rgba(130, 185, 255, 0.95)'
        : 'rgba(66, 134, 232, 0.55)';
    ctx.lineWidth = isHovered ? 2.2 : 1.4;
    ctx.beginPath();
    ctx.ellipse(
      u.x,
      u.y +
        (u.type === 'tank' ||
        u.type === 'artillery' ||
        u.type === 'zeppelin' ||
        u.type === 'biplane'
          ? 14
          : 12),
      spec.radius * 0.88,
      spec.radius * 0.34,
      0,
      0,
      Math.PI * 2
    );
    ctx.stroke();
    ctx.restore();

    // Shallow water ripple ring when wading through the River Somme
    if (!spec.isFlying && world.mapId === 'somme' && isInSommeRiver(u.x, u.y)) {
      ctx.save();
      const pulse = 0.8 + 0.22 * Math.sin(u.animTime * 6);
      ctx.strokeStyle = 'rgba(210, 240, 255, 0.65)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.ellipse(
        u.x,
        u.y + 13,
        spec.radius * 0.96 * pulse,
        spec.radius * 0.38 * pulse,
        0,
        0,
        Math.PI * 2
      );
      ctx.stroke();
      ctx.restore();
    }

    // Draw sprite
    ctx.save();
    ctx.translate(u.x, u.y);
    drawUnitSprite(
      ctx,
      u.type,
      u.team,
      u.state,
      u.animTime,
      u.facing,
      spec.spriteScale,
      u.bayonetCharging,
      opts.skins?.[u.team]
    );

    // Crisp hit flash feedback
    if (u.hitFlashTimer > 0) {
      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.65, u.hitFlashTimer * 4)})`;
      ctx.fillRect(-46, -42, 92, 84);
    }
    ctx.restore();

    // Health bar
    drawHealthBar(ctx, u, isHovered);
  }

  // 8. Projectiles
  for (const p of world.projectiles) {
    ctx.save();
    if (p.kind === 'artillery') {
      const t = Math.min(1, p.progress);
      const elevation = Math.sin(t * Math.PI) * p.arcHeight;
      const drawY = p.y - elevation;

      // Ground shadow under arcing shell
      ctx.fillStyle = `rgba(0, 0, 0, ${0.35 * (1 - elevation / 200)})`;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, 5.5, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Shell body rotated along flight trajectory
      const dx = p.targetX - p.startX;
      const dy =
        p.targetY - p.startY - Math.cos(t * Math.PI) * Math.PI * p.arcHeight;
      const angle = Math.atan2(dy, dx);
      ctx.translate(p.x, drawY);
      ctx.rotate(angle);
      ctx.fillStyle = '#22211F';
      ctx.strokeStyle = '#F5C451';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 6.2, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (p.kind === 'grenade') {
      // Spinning German Stielhandgranate (stick grenade) with ground shadow
      const t = Math.min(1, p.progress);
      const elevation = Math.sin(t * Math.PI) * p.arcHeight;
      const drawY = p.y - elevation;

      ctx.fillStyle = `rgba(0, 0, 0, ${0.32 * (1 - elevation / 90)})`;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, 4, 1.8, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.translate(p.x, drawY);
      ctx.rotate(t * Math.PI * 6);
      ctx.fillStyle = '#7C542F';
      ctx.strokeStyle = '#151210';
      ctx.lineWidth = 1;
      ctx.fillRect(-5, -1, 5.5, 2);
      ctx.strokeRect(-5, -1, 5.5, 2);
      ctx.fillStyle = '#2A2E33';
      ctx.fillRect(0.4, -2.1, 4, 4.2);
      ctx.strokeRect(0.4, -2.1, 4, 4.2);
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(1.6, -1.8, 1.1, 3.6);
    } else if (p.kind === 'bomb') {
      // Falling WWI Zeppelin aerial bomb descending from altitude onto ground target
      const t = Math.min(1, p.progress);
      const elevation = (1 - t * t) * p.arcHeight;
      const drawY = p.y - elevation;

      // Ground target shadow grows darker as the bomb nears impact
      ctx.fillStyle = `rgba(0, 0, 0, ${0.14 + 0.36 * t})`;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, 3.2 + t * 3.5, 1.5 + t * 1.4, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.translate(p.x, drawY);
      const tilt = Math.atan2(p.targetY - p.startY + 26, p.targetX - p.startX || 0.001);
      ctx.rotate(tilt * 0.25 + Math.PI * 0.42);
      // Bomb casing
      ctx.fillStyle = '#1E2126';
      ctx.strokeStyle = '#101010';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(0, 0, 5.2, 2.7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Red tail fins & brass nose fuze
      ctx.fillStyle = '#C93636';
      ctx.fillRect(-5.6, -2.5, 2.1, 5.0);
      ctx.fillStyle = '#F5C451';
      ctx.fillRect(4.0, -1.1, 1.6, 2.2);
    } else if (p.kind === 'shell') {
      // Tank 6-pounder direct shell
      const angle = Math.atan2(p.vy, p.vx);
      ctx.strokeStyle = 'rgba(255, 186, 73, 0.6)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(p.x - Math.cos(angle) * 14, p.y - Math.sin(angle) * 14);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();

      ctx.fillStyle = '#FFF3B0';
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'tracer') {
      // Machine gun glowing tracer bolt
      const angle = Math.atan2(p.vy, p.vx);
      ctx.strokeStyle = p.team === 'red' ? '#FF9F43' : '#FFE066';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(p.x - Math.cos(angle) * 13, p.y - Math.sin(angle) * 13);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    } else {
      // Soldier rifle bullet
      const angle = Math.atan2(p.vy, p.vx);
      ctx.strokeStyle = '#F8E39A';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(p.x - Math.cos(angle) * 9, p.y - Math.sin(angle) * 9);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 9. Particles (Smoke, Explosions, Mud, Shockwave Rings)
  for (const pt of world.particles) {
    const t = Math.min(1, pt.life / pt.maxLife);
    const curSize = pt.size + (pt.endSize - pt.size) * t;
    const curAlpha = pt.alpha * (1 - t);
    ctx.save();
    ctx.globalAlpha = Math.max(0, curAlpha);
    if (pt.kind === 'ring') {
      ctx.strokeStyle = pt.color;
      ctx.lineWidth = Math.max(1, 3 * (1 - t));
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, Math.max(1, curSize), 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, Math.max(0.5, curSize), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.restore();
}
