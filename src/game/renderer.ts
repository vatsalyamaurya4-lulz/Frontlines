import { SimulationWorld } from './engine';
import {
  LAKE_CX,
  LAKE_CY,
  LAKE_RX,
  LAKE_RY,
  SOMME_RIVER_HALF_WIDTH,
  getDeploymentBlockReason,
  getIsonzoMountainCenterX,
  getIsonzoMountainHalfWidth,
  getLakeShapeRadiiAtAngle,
  getMapObstacles,
  getSommeRiverCenterX,
  isInSommeRiver,
} from './maps';
import { drawUnitSprite } from './sprites';
import {
  CENTER_X,
  CameraState,
  ERA_TEAM_LABELS,
  GamePhase,
  MAP_HEIGHT,
  MAP_WIDTH,
  MapId,
  MapObstacle,
  Team,
  TeamSkins,
  UNIT_SPECS,
  UnitEntity,
  UnitType,
  VIEW_HEIGHT,
  VIEW_WIDTH,
  getMapEra,
  getSkinForUnit,
} from './types';

export const MINIMAP_RECT = {
  x: VIEW_WIDTH - 166,
  y: VIEW_HEIGHT - 88,
  w: 152,
  h: 76,
};

export interface RenderOptions {
  phase: GamePhase;
  showAllRanges: boolean;
  hoveredUnitId: string | null;
  hoverPos: { x: number; y: number } | null;
  selectedTool: UnitType | 'erase' | 'pan';
  placementTeamMode: 'auto' | Team;
  terrainImage?: HTMLImageElement | null;
  globalTime: number;
  skins?: TeamSkins;
  camera?: CameraState;
  showMinimap?: boolean;
}

// ============================================================================
// Deterministic Ground Details for 1400x700 Battlefield
// ============================================================================

interface GrassTuft {
  x: number;
  y: number;
  h: number;
  lean: number;
  shade: string;
}

interface MeadowPatch {
  x: number;
  y: number;
  rx: number;
  ry: number;
  angle: number;
  color: string;
}

interface Wildflower {
  x: number;
  y: number;
  color: string;
  size: number;
}

const { GRASS_TUFTS, MEADOW_PATCHES, WILDFLOWERS } = (() => {
  const tufts: GrassTuft[] = [];
  const patches: MeadowPatch[] = [];
  const flowers: Wildflower[] = [];
  let seed = 19160701;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  const patchColors = [
    'rgba(71, 108, 55, 0.28)',
    'rgba(104, 142, 76, 0.22)',
    'rgba(82, 118, 62, 0.25)',
    'rgba(62, 92, 48, 0.24)',
  ];
  for (let i = 0; i < 72; i++) {
    patches.push({
      x: 30 + rand() * (MAP_WIDTH - 60),
      y: 30 + rand() * (MAP_HEIGHT - 60),
      rx: 22 + rand() * 44,
      ry: 14 + rand() * 28,
      angle: rand() * Math.PI * 2,
      color: patchColors[Math.floor(rand() * patchColors.length)],
    });
  }

  const shades = ['#486B3A', '#638E50', '#4F7740', '#5E8A4B', '#6F995B'];
  for (let i = 0; i < 520; i++) {
    tufts.push({
      x: 16 + rand() * (MAP_WIDTH - 32),
      y: 16 + rand() * (MAP_HEIGHT - 32),
      h: 4.0 + rand() * 4.8,
      lean: (rand() - 0.5) * 4.0,
      shade: shades[Math.floor(rand() * shades.length)],
    });
  }

  const flowerColors = ['#E9D87C', '#EFECE0', '#D9A758'];
  for (let i = 0; i < 155; i++) {
    flowers.push({
      x: 24 + rand() * (MAP_WIDTH - 48),
      y: 24 + rand() * (MAP_HEIGHT - 48),
      color: flowerColors[Math.floor(rand() * flowerColors.length)],
      size: 1.2 + rand() * 1.2,
    });
  }

  return { GRASS_TUFTS: tufts, MEADOW_PATCHES: patches, WILDFLOWERS: flowers };
})();

function drawDirtTracks(ctx: CanvasRenderingContext2D, mapId: MapId) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const drawRoad = (points: Array<[number, number]>, width: number) => {
    const trace = () => {
      ctx.beginPath();
      ctx.moveTo(points[0][0], points[0][1]);
      for (let i = 1; i < points.length - 1; i++) {
        const xc = (points[i][0] + points[i + 1][0]) * 0.5;
        const yc = (points[i][1] + points[i + 1][1]) * 0.5;
        ctx.quadraticCurveTo(points[i][0], points[i][1], xc, yc);
      }
      const last = points[points.length - 1];
      ctx.lineTo(last[0], last[1]);
    };

    // Soft verge
    trace();
    ctx.strokeStyle =
      mapId === 'ypres'
        ? 'rgba(62, 50, 38, 0.45)'
        : mapId === 'alps'
        ? 'rgba(78, 84, 90, 0.48)'
        : 'rgba(95, 86, 62, 0.34)';
    ctx.lineWidth = width + 9;
    ctx.stroke();

    // Packed pass track
    trace();
    ctx.strokeStyle =
      mapId === 'ypres'
        ? 'rgba(78, 63, 49, 0.62)'
        : mapId === 'alps'
        ? 'rgba(116, 122, 128, 0.56)'
        : 'rgba(128, 112, 82, 0.52)';
    ctx.lineWidth = width;
    ctx.stroke();

    // Subtle wheel / boot ruts
    trace();
    ctx.strokeStyle =
      mapId === 'ypres'
        ? 'rgba(42, 33, 25, 0.35)'
        : mapId === 'alps'
        ? 'rgba(54, 58, 64, 0.32)'
        : 'rgba(84, 70, 49, 0.28)';
    ctx.lineWidth = width * 0.36;
    ctx.setLineDash([11, 8]);
    ctx.stroke();
    ctx.setLineDash([]);
  };

  if (mapId === 'dorian') {
    // Northern & southern bypass roads flanking Lake Dorian
    drawRoad(
      [
        [72, 230],
        [300, 170],
        [545, 132],
        [700, 120],
        [865, 132],
        [1100, 172],
        [1328, 230],
      ],
      20
    );
    drawRoad(
      [
        [72, 480],
        [300, 535],
        [545, 572],
        [700, 584],
        [865, 572],
        [1100, 535],
        [1328, 480],
      ],
      20
    );
  } else if (mapId === 'village') {
    // Central east-west village main lane through the hamlet crossroads
    drawRoad(
      [
        [48, 350],
        [270, 344],
        [520, 354],
        [700, 350],
        [880, 346],
        [1130, 355],
        [1352, 350],
      ],
      24
    );
    // Winding north-south village lane meeting at the central square
    drawRoad(
      [
        [692, 24],
        [706, 175],
        [700, 350],
        [694, 525],
        [708, 676],
      ],
      20
    );
    // Gentle outer farmstead paths skirting the north & south cottages
    drawRoad(
      [
        [185, 215],
        [435, 195],
        [698, 172],
        [965, 198],
        [1215, 220],
      ],
      12
    );
    drawRoad(
      [
        [185, 490],
        [435, 512],
        [696, 528],
        [965, 505],
        [1215, 488],
      ],
      12
    );

    // Packed-earth village crossroads square + rustic cobblestone well ring
    ctx.fillStyle = 'rgba(134, 117, 86, 0.56)';
    ctx.beginPath();
    ctx.ellipse(CENTER_X, MAP_HEIGHT / 2, 54, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(84, 70, 49, 0.32)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Small decorative stone crossroads well curb (walkable ground landmark)
    ctx.fillStyle = '#7E7970';
    ctx.strokeStyle = '#3B3732';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(CENTER_X, MAP_HEIGHT / 2, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#2B5368';
    ctx.beginPath();
    ctx.arc(CENTER_X, MAP_HEIGHT / 2, 4.4, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Main northern & southern cross-front cart roads
    drawRoad(
      [
        [72, 185],
        [330, 215],
        [565, 180],
        [700, 198],
        [860, 185],
        [1095, 220],
        [1328, 188],
      ],
      18
    );
    drawRoad(
      [
        [72, 505],
        [325, 475],
        [560, 512],
        [700, 495],
        [855, 510],
        [1090, 480],
        [1328, 512],
      ],
      18
    );
  }

  ctx.restore();
}

function drawVillageCountrysidePatches(ctx: CanvasRenderingContext2D) {
  // Subtle pastoral tilled hay & wheat field plots on the village outskirts
  ctx.save();
  const plots: Array<{ x: number; y: number; w: number; h: number; angle: number; col: string }> = [
    { x: 185, y: 120, w: 125, h: 72, angle: -0.05, col: 'rgba(132, 118, 68, 0.24)' },
    { x: 1210, y: 125, w: 125, h: 70, angle: 0.04, col: 'rgba(128, 114, 65, 0.24)' },
    { x: 195, y: 585, w: 132, h: 68, angle: 0.04, col: 'rgba(116, 104, 62, 0.24)' },
    { x: 1205, y: 580, w: 132, h: 68, angle: -0.05, col: 'rgba(124, 112, 64, 0.24)' },
  ];
  for (const pl of plots) {
    ctx.save();
    ctx.translate(pl.x, pl.y);
    ctx.rotate(pl.angle);
    ctx.fillStyle = pl.col;
    ctx.fillRect(-pl.w / 2, -pl.h / 2, pl.w, pl.h);
    // Subtle plow furrow lines
    ctx.strokeStyle = 'rgba(84, 72, 42, 0.22)';
    ctx.lineWidth = 1.2;
    for (let fy = -pl.h / 2 + 8; fy < pl.h / 2 - 4; fy += 9) {
      ctx.beginPath();
      ctx.moveTo(-pl.w / 2 + 5, fy);
      ctx.lineTo(pl.w / 2 - 5, fy);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}

function drawPlainGrassField(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = '#567D46';
  ctx.fillRect(0, 0, MAP_WIDTH, MAP_HEIGHT);

  const sunGrad = ctx.createRadialGradient(
    MAP_WIDTH * 0.5,
    MAP_HEIGHT * 0.45,
    140,
    MAP_WIDTH * 0.5,
    MAP_HEIGHT * 0.5,
    MAP_WIDTH * 0.65
  );
  sunGrad.addColorStop(0, 'rgba(136, 184, 102, 0.16)');
  sunGrad.addColorStop(1, 'rgba(24, 44, 18, 0.18)');
  ctx.fillStyle = sunGrad;
  ctx.fillRect(0, 0, MAP_WIDTH, MAP_HEIGHT);

  // Subtle organic meadow color variation
  for (const p of MEADOW_PATCHES) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, p.rx, p.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Fine grass tufts
  ctx.lineWidth = 1.25;
  ctx.lineCap = 'round';
  for (const t of GRASS_TUFTS) {
    ctx.strokeStyle = t.shade;
    ctx.beginPath();
    ctx.moveTo(t.x, t.y);
    ctx.lineTo(t.x + t.lean, t.y - t.h);
    ctx.moveTo(t.x + 2.8, t.y + 0.6);
    ctx.lineTo(t.x + 2.8 + t.lean * 0.7 + 1.4, t.y - t.h * 0.8);
    ctx.stroke();
  }

  // Subtle wildflowers
  for (const f of WILDFLOWERS) {
    ctx.fillStyle = f.color;
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.size, 0, Math.PI * 2);
    ctx.fill();
  }
}

interface BarrenFeature {
  x: number;
  y: number;
  r: number;
  kind: 'mud' | 'puddle' | 'crater' | 'rock' | 'plank';
  angle: number;
}

const YPRES_FEATURES: BarrenFeature[] = (() => {
  const features: BarrenFeature[] = [];
  let seed = 19171110;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < 280; i++) {
    const roll = rand();
    const kind: BarrenFeature['kind'] =
      roll < 0.34
        ? 'mud'
        : roll < 0.54
        ? 'puddle'
        : roll < 0.78
        ? 'crater'
        : roll < 0.92
        ? 'rock'
        : 'plank';
    features.push({
      x: 20 + rand() * (MAP_WIDTH - 40),
      y: 20 + rand() * (MAP_HEIGHT - 40),
      r:
        kind === 'mud'
          ? 12 + rand() * 24
          : kind === 'puddle'
          ? 8 + rand() * 12
          : kind === 'crater'
          ? 8 + rand() * 13
          : kind === 'plank'
          ? 10 + rand() * 8
          : 2.5 + rand() * 3.5,
      kind,
      angle: rand() * Math.PI * 2,
    });
  }
  return features;
})();

function drawYpresBarrenField(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = '#4E4032';
  ctx.fillRect(0, 0, MAP_WIDTH, MAP_HEIGHT);

  const scorchGrad = ctx.createRadialGradient(
    MAP_WIDTH * 0.5,
    MAP_HEIGHT * 0.5,
    110,
    MAP_WIDTH * 0.5,
    MAP_HEIGHT * 0.5,
    MAP_WIDTH * 0.65
  );
  scorchGrad.addColorStop(0, 'rgba(38, 30, 22, 0.38)');
  scorchGrad.addColorStop(1, 'rgba(92, 74, 56, 0.14)');
  ctx.fillStyle = scorchGrad;
  ctx.fillRect(0, 0, MAP_WIDTH, MAP_HEIGHT);

  for (const f of YPRES_FEATURES) {
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.rotate(f.angle);
    if (f.kind === 'mud') {
      ctx.fillStyle = 'rgba(56, 43, 32, 0.48)';
      ctx.beginPath();
      ctx.ellipse(0, 0, f.r, f.r * 0.6, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (f.kind === 'crater') {
      ctx.fillStyle = 'rgba(28, 22, 16, 0.58)';
      ctx.beginPath();
      ctx.arc(0, 0, f.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(104, 86, 67, 0.42)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    } else if (f.kind === 'puddle') {
      ctx.fillStyle = 'rgba(72, 82, 80, 0.54)';
      ctx.beginPath();
      ctx.ellipse(0, 0, f.r, f.r * 0.58, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(165, 182, 184, 0.22)';
      ctx.lineWidth = 1;
      ctx.stroke();
    } else if (f.kind === 'plank') {
      ctx.fillStyle = '#5E4B39';
      ctx.fillRect(-f.r, -2.0, f.r * 2, 4.0);
      ctx.fillStyle = '#3E3024';
      ctx.fillRect(-f.r * 0.4, -2.0, 2, 4.0);
      ctx.fillRect(f.r * 0.4, -2.0, 2, 4.0);
    } else {
      ctx.fillStyle = '#6A5B4B';
      ctx.fillRect(-f.r, -f.r * 0.6, f.r * 2, f.r * 1.2);
    }
    ctx.restore();
  }
}

interface AlpsMountainDetail {
  x: number;
  y: number;
  r: number;
  kind: 'snow' | 'scree' | 'ridge' | 'peak';
  angle: number;
}

const ALPS_FEATURES: AlpsMountainDetail[] = (() => {
  const items: AlpsMountainDetail[] = [];
  let seed = 18120907;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < 190; i++) {
    const roll = rand();
    const kind: AlpsMountainDetail['kind'] =
      roll < 0.44 ? 'snow' : roll < 0.78 ? 'scree' : 'ridge';
    items.push({
      x: 24 + rand() * (MAP_WIDTH - 48),
      y: 24 + rand() * (MAP_HEIGHT - 48),
      r:
        kind === 'snow'
          ? 18 + rand() * 38
          : kind === 'scree'
          ? 10 + rand() * 18
          : 20 + rand() * 32,
      kind,
      angle: rand() * Math.PI * 2,
    });
  }
  for (let i = 0; i < 24; i++) {
    items.push({
      x: 78 + rand() * (MAP_WIDTH - 156),
      y: 55 + rand() * (MAP_HEIGHT - 110),
      r: 15 + rand() * 12,
      kind: 'peak',
      angle: (rand() - 0.5) * 0.2,
    });
  }
  return items;
})();

function drawAlpsFullMountainField(ctx: CanvasRenderingContext2D) {
  // Base granite alpine slope covering the entire 1400x700 battlefield
  const baseGrad = ctx.createLinearGradient(0, 0, MAP_WIDTH, MAP_HEIGHT);
  baseGrad.addColorStop(0, '#5B6168');
  baseGrad.addColorStop(0.5, '#6C727A');
  baseGrad.addColorStop(1, '#545A62');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, MAP_WIDTH, MAP_HEIGHT);

  // Sweeping alpine elevation strata & rocky ridges across the full map
  ctx.save();
  for (let band = 0; band < 6; band++) {
    const baseY = 62 + band * 105;
    ctx.beginPath();
    ctx.moveTo(0, baseY);
    for (let x = 0; x <= MAP_WIDTH; x += 56) {
      const wave =
        Math.sin(x * 0.0065 + band * 1.1) * 22 +
        Math.cos(x * 0.014 - band) * 10;
      ctx.lineTo(x, baseY + wave);
    }
    ctx.lineTo(MAP_WIDTH, baseY + 62);
    ctx.lineTo(0, baseY + 62);
    ctx.closePath();
    ctx.fillStyle =
      band % 2 === 0
        ? 'rgba(130, 138, 146, 0.24)'
        : 'rgba(54, 59, 66, 0.22)';
    ctx.fill();

    // Crisp rocky contour rim
    ctx.strokeStyle = 'rgba(34, 38, 44, 0.24)';
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    for (let x = 0; x <= MAP_WIDTH; x += 56) {
      const wave =
        Math.sin(x * 0.0065 + band * 1.1) * 22 +
        Math.cos(x * 0.014 - band) * 10;
      if (x === 0) ctx.moveTo(x, baseY + wave);
      else ctx.lineTo(x, baseY + wave);
    }
    ctx.stroke();
  }
  ctx.restore();

  // Snowdrifts, granite scree patches, and craggy snow-capped peaks everywhere
  for (const f of ALPS_FEATURES) {
    ctx.save();
    ctx.translate(f.x, f.y);
    if (f.kind === 'snow') {
      ctx.rotate(f.angle);
      ctx.fillStyle = 'rgba(222, 230, 238, 0.36)';
      ctx.beginPath();
      ctx.ellipse(0, 0, f.r, f.r * 0.46, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(242, 246, 250, 0.28)';
      ctx.beginPath();
      ctx.ellipse(-f.r * 0.15, -f.r * 0.08, f.r * 0.62, f.r * 0.28, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (f.kind === 'scree') {
      ctx.rotate(f.angle);
      ctx.fillStyle = 'rgba(72, 76, 82, 0.42)';
      ctx.beginPath();
      ctx.ellipse(0, 0, f.r, f.r * 0.68, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (f.kind === 'ridge') {
      ctx.rotate(f.angle);
      ctx.strokeStyle = 'rgba(38, 42, 48, 0.36)';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-f.r, 0);
      ctx.quadraticCurveTo(0, -10, f.r, 3);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(224, 232, 240, 0.3)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-f.r * 0.85, -3);
      ctx.quadraticCurveTo(0, -13, f.r * 0.85, 0);
      ctx.stroke();
    } else {
      const peakR = f.r;
      // Shaded east granite slope
      ctx.fillStyle = 'rgba(66, 70, 76, 0.72)';
      ctx.beginPath();
      ctx.moveTo(-peakR, peakR * 0.68);
      ctx.lineTo(0, -peakR * 0.92);
      ctx.lineTo(peakR, peakR * 0.68);
      ctx.closePath();
      ctx.fill();

      // Sunlit west granite slope
      ctx.fillStyle = 'rgba(136, 142, 150, 0.68)';
      ctx.beginPath();
      ctx.moveTo(-peakR, peakR * 0.68);
      ctx.lineTo(0, -peakR * 0.92);
      ctx.lineTo(2, peakR * 0.68);
      ctx.closePath();
      ctx.fill();

      // Heavy Alpine snow cap
      ctx.fillStyle = 'rgba(232, 238, 245, 0.86)';
      ctx.beginPath();
      ctx.moveTo(-peakR * 0.46, -peakR * 0.18);
      ctx.lineTo(0, -peakR * 0.92);
      ctx.lineTo(peakR * 0.48, -peakR * 0.14);
      ctx.lineTo(4, -peakR * 0.02);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawSommeRiver(ctx: CanvasRenderingContext2D, globalTime: number) {
  ctx.save();

  const buildBandPath = (extraWidth: number) => {
    ctx.beginPath();
    for (let y = -12; y <= MAP_HEIGHT + 12; y += 16) {
      const x = getSommeRiverCenterX(y) - (SOMME_RIVER_HALF_WIDTH + extraWidth);
      if (y === -12) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    for (let y = MAP_HEIGHT + 12; y >= -12; y -= 16) {
      const x = getSommeRiverCenterX(y) + (SOMME_RIVER_HALF_WIDTH + extraWidth);
      ctx.lineTo(x, y);
    }
    ctx.closePath();
  };

  // Muddy wet riverbanks
  buildBandPath(14);
  ctx.fillStyle = '#5C4D3B';
  ctx.fill();

  // Shallow sandy shelf
  buildBandPath(5);
  ctx.fillStyle = '#4B6E78';
  ctx.fill();

  // Main River Somme water channel
  buildBandPath(0);
  const waterGrad = ctx.createLinearGradient(
    CENTER_X - SOMME_RIVER_HALF_WIDTH - 28,
    0,
    CENTER_X + SOMME_RIVER_HALF_WIDTH + 28,
    0
  );
  waterGrad.addColorStop(0, '#367A98');
  waterGrad.addColorStop(0.5, '#225B78');
  waterGrad.addColorStop(1, '#367A98');
  ctx.fillStyle = waterGrad;
  ctx.fill();

  // Subtle flowing current lines
  ctx.save();
  buildBandPath(-4);
  ctx.clip();
  ctx.strokeStyle = 'rgba(188, 228, 248, 0.28)';
  ctx.lineWidth = 1.5;
  ctx.lineCap = 'round';
  const flowOffset = (globalTime * 22) % 42;
  for (let lane = -24; lane <= 24; lane += 12) {
    for (let y = -42 + flowOffset; y < MAP_HEIGHT + 42; y += 42) {
      const cx = getSommeRiverCenterX(y) + lane;
      const cx2 = getSommeRiverCenterX(y + 18) + lane;
      ctx.beginPath();
      ctx.moveTo(cx, y);
      ctx.lineTo(cx2, y + 18);
      ctx.stroke();
    }
  }
  ctx.restore();

  // Riverbank reed clusters
  ctx.strokeStyle = '#3C5F30';
  ctx.lineWidth = 1.5;
  for (let y = 34; y < MAP_HEIGHT - 28; y += 62) {
    const cx = getSommeRiverCenterX(y);
    for (const side of [-1, 1]) {
      const rx = cx + side * (SOMME_RIVER_HALF_WIDTH + 6);
      ctx.beginPath();
      ctx.moveTo(rx, y + 4);
      ctx.lineTo(rx - 2, y - 6);
      ctx.moveTo(rx + 2.5, y + 4);
      ctx.lineTo(rx + 3.5, y - 5);
      ctx.moveTo(rx - 2.5, y + 4);
      ctx.lineTo(rx - 4.5, y - 4);
      ctx.stroke();
    }
  }

  ctx.restore();
}

function drawIsonzoMountain(ctx: CanvasRenderingContext2D) {
  ctx.save();

  const buildRidgeBand = (scale: number, xShift = 0) => {
    ctx.beginPath();
    for (let y = -12; y <= MAP_HEIGHT + 12; y += 16) {
      const cx = getIsonzoMountainCenterX(y) + xShift;
      const hw = getIsonzoMountainHalfWidth(y) * scale;
      if (y === -12) ctx.moveTo(cx - hw, y);
      else ctx.lineTo(cx - hw, y);
    }
    for (let y = MAP_HEIGHT + 12; y >= -12; y -= 16) {
      const cx = getIsonzoMountainCenterX(y) + xShift;
      const hw = getIsonzoMountainHalfWidth(y) * scale;
      ctx.lineTo(cx + hw, y);
    }
    ctx.closePath();
  };

  // Outer gravel scree slope
  buildRidgeBand(1.08);
  ctx.fillStyle = '#5E5B52';
  ctx.fill();

  // Lower mountain rock strata (exact 0.25x slow zone)
  buildRidgeBand(1.0);
  ctx.fillStyle = '#6E6A60';
  ctx.fill();
  ctx.strokeStyle = 'rgba(34, 32, 28, 0.48)';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Mid elevation granite contour
  buildRidgeBand(0.72, -2);
  ctx.fillStyle = '#827E74';
  ctx.fill();

  // Upper rocky ridge
  buildRidgeBand(0.42, -4);
  ctx.fillStyle = '#979288';
  ctx.fill();

  // Craggy snow-dusted alpine peaks along the ridge spine
  for (let y = 46; y <= MAP_HEIGHT - 42; y += 68) {
    const px = getIsonzoMountainCenterX(y) - 2;
    const peakR = 16 + ((y * 7) % 9);

    ctx.fillStyle = '#6C6860';
    ctx.beginPath();
    ctx.moveTo(px - peakR, y + peakR * 0.72);
    ctx.lineTo(px, y - peakR * 0.92);
    ctx.lineTo(px + peakR, y + peakR * 0.72);
    ctx.closePath();
    ctx.fill();

    // Sunlit stone face
    ctx.fillStyle = '#AEA99E';
    ctx.beginPath();
    ctx.moveTo(px - peakR, y + peakR * 0.72);
    ctx.lineTo(px, y - peakR * 0.92);
    ctx.lineTo(px + 2.5, y + peakR * 0.72);
    ctx.closePath();
    ctx.fill();

    // Alpine snow cap
    ctx.fillStyle = '#DCE2E8';
    ctx.beginPath();
    ctx.moveTo(px - peakR * 0.38, y - peakR * 0.28);
    ctx.lineTo(px, y - peakR * 0.92);
    ctx.lineTo(px + peakR * 0.4, y - peakR * 0.24);
    ctx.lineTo(px + 2.5, y - peakR * 0.1);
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
  traceLakeRing(3.5);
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
    170
  );
  lakeGrad.addColorStop(0, '#1B4E6B');
  lakeGrad.addColorStop(0.68, '#286C8C');
  lakeGrad.addColorStop(1, '#3B84A3');
  ctx.fillStyle = lakeGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(214, 240, 252, 0.38)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Gentle water surface shimmer streaks
  ctx.save();
  traceLakeRing(-8);
  ctx.clip();
  ctx.strokeStyle = 'rgba(205, 236, 252, 0.24)';
  ctx.lineWidth = 1.5;
  ctx.lineCap = 'round';
  const shimmer = Math.sin(globalTime * 1.4) * 6;
  for (let row = -105; row <= 105; row += 30) {
    const lx = LAKE_CX - 50 + ((row * 3) % 24) + shimmer;
    ctx.beginPath();
    ctx.moveTo(lx, LAKE_CY + row);
    ctx.lineTo(lx + 48, LAKE_CY + row);
    ctx.stroke();
  }
  ctx.restore();

  ctx.restore();
}

// ============================================================================
// Natural Trees & Obstacle Rendering (Ground Pass + Canopy Pass)
// ============================================================================

function drawObstacleGroundPass(ctx: CanvasRenderingContext2D, obs: MapObstacle) {
  ctx.save();
  ctx.translate(obs.x, obs.y);

  if (obs.kind === 'oak') {
    // Soft canopy cast shadow on grass
    ctx.fillStyle = 'rgba(18, 28, 14, 0.34)';
    ctx.beginPath();
    ctx.ellipse(9, 10, obs.visualRadius * 0.96, obs.visualRadius * 0.72, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // Trunk & root flare
    ctx.fillStyle = '#4B3624';
    ctx.beginPath();
    ctx.arc(0, 0, obs.radius * 0.56, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#332316';
    ctx.lineWidth = 2;
    ctx.stroke();
  } else if (obs.kind === 'pine') {
    ctx.fillStyle = 'rgba(16, 24, 16, 0.34)';
    ctx.beginPath();
    ctx.ellipse(8, 9, obs.visualRadius * 0.9, obs.visualRadius * 0.7, 0.15, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#4A3321';
    ctx.beginPath();
    ctx.arc(0, 0, obs.radius * 0.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (obs.kind === 'dead_tree') {
    // Scorched earth ring around shattered tree
    ctx.fillStyle = 'rgba(32, 24, 18, 0.42)';
    ctx.beginPath();
    ctx.arc(0, 0, obs.radius + 7, 0, Math.PI * 2);
    ctx.fill();

    // Cast shadow
    ctx.save();
    ctx.rotate(obs.rotation);
    ctx.fillStyle = 'rgba(16, 12, 9, 0.42)';
    ctx.beginPath();
    ctx.ellipse(6, 5, obs.visualRadius * 0.85, 5, 0.25, 0, Math.PI * 2);
    ctx.fill();

    // Fallen splintered branch + charred stump
    ctx.strokeStyle = '#3E3127';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-obs.visualRadius * 0.55, 2);
    ctx.lineTo(obs.visualRadius * 0.7, -3);
    ctx.moveTo(2, -1);
    ctx.lineTo(obs.visualRadius * 0.42, 8);
    ctx.stroke();

    ctx.fillStyle = '#534335';
    ctx.strokeStyle = '#241B14';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, obs.radius * 0.68, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (obs.kind === 'boulder') {
    ctx.save();
    ctx.rotate(obs.rotation);

    // Rock ground shadow
    ctx.fillStyle = 'rgba(16, 18, 14, 0.36)';
    ctx.beginPath();
    ctx.ellipse(5, 6, obs.visualRadius * 1.02, obs.visualRadius * 0.78, 0.1, 0, Math.PI * 2);
    ctx.fill();

    // Main granite boulder polygon
    const r = obs.visualRadius;
    ctx.fillStyle = '#6A6962';
    ctx.strokeStyle = '#363631';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-r * 0.86, -r * 0.22);
    ctx.lineTo(-r * 0.38, -r * 0.82);
    ctx.lineTo(r * 0.46, -r * 0.76);
    ctx.lineTo(r * 0.92, -r * 0.08);
    ctx.lineTo(r * 0.64, r * 0.74);
    ctx.lineTo(-r * 0.28, r * 0.84);
    ctx.lineTo(-r * 0.88, r * 0.38);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sunlit top facet
    ctx.fillStyle = '#8F8E85';
    ctx.beginPath();
    ctx.moveTo(-r * 0.68, -r * 0.18);
    ctx.lineTo(-r * 0.32, -r * 0.68);
    ctx.lineTo(r * 0.38, -r * 0.62);
    ctx.lineTo(r * 0.26, r * 0.12);
    ctx.lineTo(-r * 0.42, r * 0.22);
    ctx.closePath();
    ctx.fill();

    // Small companion stone & moss dab
    ctx.fillStyle = '#536A3E';
    ctx.beginPath();
    ctx.arc(-r * 0.4, r * 0.34, r * 0.22, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#78776F';
    ctx.strokeStyle = '#3A3A34';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(r * 0.62, r * 0.54, r * 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (obs.kind === 'hedge') {
    ctx.save();
    ctx.rotate(obs.rotation);
    const r = obs.visualRadius;

    ctx.fillStyle = 'rgba(18, 28, 14, 0.34)';
    ctx.beginPath();
    ctx.ellipse(4, 6, r * 1.15, r * 0.65, 0, 0, Math.PI * 2);
    ctx.fill();

    // Dense shrub pads
    const blobs = [
      { x: -r * 0.55, y: 2, rad: r * 0.54, col: '#315127' },
      { x: r * 0.52, y: -1, rad: r * 0.52, col: '#345529' },
      { x: 0, y: 0, rad: r * 0.66, col: '#3D6231' },
      { x: -r * 0.28, y: -4, rad: r * 0.44, col: '#4D783D' },
      { x: r * 0.28, y: -3, rad: r * 0.4, col: '#578546' },
    ];
    for (const b of blobs) {
      ctx.fillStyle = b.col;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.rad, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else if (obs.kind === 'ruin') {
    ctx.save();
    ctx.rotate(obs.rotation);
    const r = obs.visualRadius;

    // Rubble dust bed
    ctx.fillStyle = 'rgba(72, 62, 50, 0.48)';
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.05, 0, Math.PI * 2);
    ctx.fill();

    // Wall shadow
    ctx.fillStyle = 'rgba(14, 12, 10, 0.45)';
    ctx.fillRect(-r * 0.7 + 4, -r * 0.55 + 5, r * 1.45, r * 0.42);
    ctx.fillRect(-r * 0.7 + 4, -r * 0.55 + 5, r * 0.42, r * 1.2);

    // Broken brick/stone L-wall
    ctx.fillStyle = '#7E6A58';
    ctx.strokeStyle = '#362D25';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-r * 0.74, -r * 0.58);
    ctx.lineTo(r * 0.74, -r * 0.58);
    ctx.lineTo(r * 0.74, -r * 0.16);
    ctx.lineTo(-r * 0.3, -r * 0.16);
    ctx.lineTo(-r * 0.3, r * 0.68);
    ctx.lineTo(-r * 0.74, r * 0.68);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Fallen bricks & timber beam
    ctx.fillStyle = '#5B412C';
    ctx.fillRect(-r * 0.1, r * 0.08, r * 0.62, r * 0.18);
    ctx.fillStyle = '#8F5947';
    ctx.fillRect(r * 0.18, r * 0.42, 6, 4);
    ctx.fillRect(r * 0.42, r * 0.25, 5, 4);
    ctx.restore();
  } else if (obs.kind === 'sandbag') {
    ctx.save();
    ctx.rotate(obs.rotation);
    const r = obs.visualRadius;

    // Trench pit shadow
    ctx.fillStyle = 'rgba(20, 16, 12, 0.45)';
    ctx.beginPath();
    ctx.ellipse(2, 4, r * 1.06, r * 0.58, 0, 0, Math.PI * 2);
    ctx.fill();

    // Stacked burlap sandbags
    ctx.strokeStyle = '#3B3224';
    ctx.lineWidth = 1.2;
    const bags = [
      { x: -r * 0.52, y: -3, w: 12, h: 6, col: '#9B8969' },
      { x: 0, y: -4, w: 13, h: 6, col: '#A89675' },
      { x: r * 0.52, y: -2, w: 12, h: 6, col: '#948263' },
      { x: -r * 0.3, y: 2, w: 12, h: 6, col: '#B3A180' },
      { x: r * 0.28, y: 2, w: 12, h: 6, col: '#A59372' },
    ];
    for (const bg of bags) {
      ctx.fillStyle = bg.col;
      ctx.beginPath();
      ctx.ellipse(bg.x, bg.y, bg.w * 0.5, bg.h * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  } else if (obs.kind === 'hut') {
    // 1812 European thatched timber village hut (ground footprint, timber base walls & yard)
    ctx.save();
    const tilt = ((obs.seed % 100) / 100 - 0.5) * 0.24;
    ctx.rotate(tilt);
    const r = obs.visualRadius;
    const hw = r * 0.96;
    const hh = r * 0.72;

    // Packed dirt cottage yard pad
    ctx.fillStyle = 'rgba(116, 98, 70, 0.44)';
    ctx.beginPath();
    ctx.ellipse(0, 2, r * 1.25, r * 0.96, 0, 0, Math.PI * 2);
    ctx.fill();

    // Warm drop shadow cast to southeast
    ctx.fillStyle = 'rgba(16, 20, 12, 0.44)';
    ctx.fillRect(-hw + 6, -hh + 7, hw * 2, hh * 2);

    // Lower limewashed wattle-and-daub timber wall skirt visible under eaves
    ctx.fillStyle = '#D2C6AE';
    ctx.strokeStyle = '#3B2C1E';
    ctx.lineWidth = 1.6;
    ctx.fillRect(-hw * 0.92, -hh * 0.86, hw * 1.84, hh * 1.86);
    ctx.strokeRect(-hw * 0.92, -hh * 0.86, hw * 1.84, hh * 1.86);

    // Timber corner posts & rustic wooden doorway facing the village lane
    ctx.fillStyle = '#5C3D24';
    ctx.fillRect(-hw * 0.92, hh * 0.72, 4.2, hh * 0.28);
    ctx.fillRect(hw * 0.92 - 4.2, hh * 0.72, 4.2, hh * 0.28);
    ctx.fillStyle = '#4B301B';
    ctx.fillRect(-4.2, hh * 0.66, 8.4, hh * 0.34);

    // Stacked firewood pile beside the hut wall
    ctx.fillStyle = '#6E4A2B';
    ctx.strokeStyle = '#2B1C10';
    ctx.lineWidth = 1;
    ctx.fillRect(hw * 0.88, -hh * 0.2, 5.5, hh * 0.72);
    ctx.strokeRect(hw * 0.88, -hh * 0.2, 5.5, hh * 0.72);

    ctx.restore();
  }

  ctx.restore();
}

function drawTreeCanopyPass(
  ctx: CanvasRenderingContext2D,
  obs: MapObstacle,
  globalTime: number
) {
  if (obs.kind === 'hut') {
    // Pitched golden-straw thatched roof & stone chimney above ground units
    ctx.save();
    ctx.translate(obs.x, obs.y);
    const tilt = ((obs.seed % 100) / 100 - 0.5) * 0.24;
    ctx.rotate(tilt);
    const r = obs.visualRadius;
    const hw = r * 1.02;
    const hh = r * 0.76;

    // North-west sunlit thatch roof slope
    ctx.fillStyle = '#C9A45A';
    ctx.strokeStyle = '#3A2A16';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-hw, -hh);
    ctx.lineTo(hw, -hh);
    ctx.lineTo(hw * 0.84, 0);
    ctx.lineTo(-hw * 0.84, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // South-east shaded thatch roof slope
    ctx.fillStyle = '#9E7B3B';
    ctx.beginPath();
    ctx.moveTo(-hw * 0.84, 0);
    ctx.lineTo(hw * 0.84, 0);
    ctx.lineTo(hw, hh);
    ctx.lineTo(-hw, hh);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Gable end triangles (hipped peasant thatch ends)
    ctx.fillStyle = '#B08C47';
    ctx.beginPath();
    ctx.moveTo(-hw, -hh);
    ctx.lineTo(-hw * 0.84, 0);
    ctx.lineTo(-hw, hh);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#8B6B31';
    ctx.beginPath();
    ctx.moveTo(hw, -hh);
    ctx.lineTo(hw * 0.84, 0);
    ctx.lineTo(hw, hh);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Straw thatch texture lines
    ctx.strokeStyle = 'rgba(72, 52, 24, 0.36)';
    ctx.lineWidth = 1.05;
    for (let sx = -hw * 0.72; sx <= hw * 0.72; sx += 5.5) {
      ctx.beginPath();
      ctx.moveTo(sx, -hh + 1.5);
      ctx.lineTo(sx * 0.94, -1.2);
      ctx.moveTo(sx * 0.94, 1.2);
      ctx.lineTo(sx, hh - 1.5);
      ctx.stroke();
    }

    // Timber thatch ridge beam cap
    ctx.fillStyle = '#5F4323';
    ctx.fillRect(-hw * 0.86, -2.0, hw * 1.72, 4.0);
    ctx.strokeStyle = '#2E1F10';
    ctx.lineWidth = 1;
    ctx.strokeRect(-hw * 0.86, -2.0, hw * 1.72, 4.0);

    // Rustic stone hearth chimney on one side of the ridge
    const chimX = obs.seed % 2 > 1 ? hw * 0.42 : -hw * 0.46;
    const chimY = -hh * 0.36;
    ctx.fillStyle = '#6C675E';
    ctx.strokeStyle = '#2B2824';
    ctx.lineWidth = 1.2;
    ctx.fillRect(chimX - 3.6, chimY - 3.6, 7.2, 7.2);
    ctx.strokeRect(chimX - 3.6, chimY - 3.6, 7.2, 7.2);
    ctx.fillStyle = '#24211E';
    ctx.fillRect(chimX - 1.8, chimY - 1.8, 3.6, 3.6);

    // Soft drifting hearth smoke wisp above the chimney
    const drift = Math.sin(globalTime * 1.4 + obs.seed) * 2.5;
    ctx.fillStyle = 'rgba(232, 230, 224, 0.34)';
    ctx.beginPath();
    ctx.arc(chimX + 2 + drift * 0.5, chimY - 5, 3.2, 0, Math.PI * 2);
    ctx.arc(chimX + 5 + drift, chimY - 9.5, 4.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    return;
  }

  if (obs.kind !== 'oak' && obs.kind !== 'pine') return;

  const swayX = Math.sin(globalTime * 1.25 + obs.seed) * 1.5;
  const swayY = Math.cos(globalTime * 0.95 + obs.seed * 0.7) * 0.9;

  ctx.save();
  ctx.translate(obs.x + swayX, obs.y + swayY);

  const r = obs.visualRadius;
  if (obs.kind === 'oak') {
    // Rich multi-lobed broadleaf oak canopy
    const lobes = [
      { x: -r * 0.38, y: r * 0.18, rad: r * 0.56, col: '#2D4F24' },
      { x: r * 0.34, y: r * 0.22, rad: r * 0.54, col: '#2B4B22' },
      { x: 0, y: 0, rad: r * 0.72, col: '#3B642E' },
      { x: -r * 0.3, y: -r * 0.26, rad: r * 0.52, col: '#4C7A3A' },
      { x: r * 0.26, y: -r * 0.24, rad: r * 0.48, col: '#457135' },
      { x: -r * 0.08, y: -r * 0.14, rad: r * 0.42, col: '#62944B' },
    ];
    for (const l of lobes) {
      ctx.fillStyle = l.col;
      ctx.beginPath();
      ctx.arc(l.x, l.y, l.rad, 0, Math.PI * 2);
      ctx.fill();
    }
    // Crisp dark rim highlight on canopy edge
    ctx.strokeStyle = 'rgba(22, 38, 18, 0.35)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    // Tiered alpine evergreen pine crown
    const tiers = [
      { scale: 1.0, spikes: 9, col: '#203E26', rot: obs.rotation },
      { scale: 0.74, spikes: 8, col: '#2C5332', rot: obs.rotation + 0.35 },
      { scale: 0.46, spikes: 7, col: '#3E6E43', rot: obs.rotation + 0.7 },
    ];
    for (const tier of tiers) {
      ctx.fillStyle = tier.col;
      ctx.beginPath();
      const outer = r * tier.scale;
      const inner = outer * 0.58;
      const count = tier.spikes * 2;
      for (let i = 0; i <= count; i++) {
        const a = tier.rot + (i / count) * Math.PI * 2;
        const rad = i % 2 === 0 ? outer : inner;
        const px = Math.cos(a) * rad;
        const py = Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    }
  }

  ctx.restore();
}

function drawMapTerrain(
  ctx: CanvasRenderingContext2D,
  mapId: MapId,
  globalTime: number
) {
  if (mapId === 'ypres') {
    drawYpresBarrenField(ctx);
    drawDirtTracks(ctx, mapId);
  } else if (mapId === 'alps') {
    drawAlpsFullMountainField(ctx);
    drawDirtTracks(ctx, mapId);
  } else {
    drawPlainGrassField(ctx);
    if (mapId === 'village') {
      drawVillageCountrysidePatches(ctx);
    }
    drawDirtTracks(ctx, mapId);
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
  const obstacles = getMapObstacles(mapId);
  for (const obs of obstacles) {
    drawObstacleGroundPass(ctx, obs);
  }
  for (const obs of obstacles) {
    drawTreeCanopyPass(ctx, obs, globalTime);
  }
  if (getMapEra(mapId) === '1916') {
    drawTrenchLine(ctx, 54, 1, '#C93B3B');
    drawTrenchLine(ctx, MAP_WIDTH - 54, -1, '#4C8CE0');
  }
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
  ctx.strokeStyle = 'rgba(20, 15, 11, 0.72)';
  ctx.lineWidth = 14;
  ctx.lineCap = 'square';
  ctx.lineJoin = 'miter';
  ctx.beginPath();
  let y = 26;
  ctx.moveTo(xBase, y);
  while (y < MAP_HEIGHT - 26) {
    const seg = 56;
    const indent = facingDir * 14;
    ctx.lineTo(xBase, Math.min(MAP_HEIGHT - 26, y + seg * 0.55));
    ctx.lineTo(xBase + indent, Math.min(MAP_HEIGHT - 26, y + seg * 0.55));
    ctx.lineTo(xBase + indent, Math.min(MAP_HEIGHT - 26, y + seg));
    ctx.lineTo(xBase, Math.min(MAP_HEIGHT - 26, y + seg));
    y += seg;
  }
  ctx.stroke();

  // Duckboard timber floor
  ctx.strokeStyle = 'rgba(78, 58, 39, 0.8)';
  ctx.lineWidth = 6.5;
  ctx.stroke();

  // Subtle duckboard slat ticks along straight bays
  ctx.strokeStyle = 'rgba(42, 30, 20, 0.55)';
  ctx.lineWidth = 1.4;
  for (let sy = 34; sy < MAP_HEIGHT - 30; sy += 14) {
    ctx.beginPath();
    ctx.moveTo(xBase - 3, sy);
    ctx.lineTo(xBase + 3, sy);
    ctx.stroke();
  }

  ctx.strokeStyle = teamColor;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 2.4;
  ctx.translate(facingDir * 8, 0);
  ctx.stroke();
  ctx.restore();
}

function drawBarbedWireCenter(ctx: CanvasRenderingContext2D, phase: GamePhase) {
  ctx.save();

  ctx.strokeStyle =
    phase === 'SETUP' ? 'rgba(248, 246, 236, 0.72)' : 'rgba(248, 246, 236, 0.34)';
  ctx.lineWidth = phase === 'SETUP' ? 2.1 : 1.4;
  ctx.setLineDash([9, 9]);
  ctx.beginPath();
  ctx.moveTo(CENTER_X, 14);
  ctx.lineTo(CENTER_X, MAP_HEIGHT - 14);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.strokeStyle = 'rgba(56, 44, 30, 0.52)';
  ctx.lineWidth = 1.5;
  for (let y = 36; y < MAP_HEIGHT - 24; y += 52) {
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
  const showHp = alwaysShow || unit.isRegenerating || unit.hp < unit.maxHp;
  const showReload =
    unit.state === 'reloading' &&
    unit.cooldownDuration > 0 &&
    (alwaysShow || unit.cooldownDuration >= 1.2);
  if (!showHp && !showReload) return;

  const spec = UNIT_SPECS[unit.type];
  const width =
    unit.type === 'zeppelin'
      ? 48
      : unit.type === 'tank'
      ? 42
      : unit.type === 'artillery' ||
        unit.type === 'napoleonic_artillery' ||
        unit.type === 'armoured_car'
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

  ctx.save();
  if (showHp) {
    const ratio = Math.max(0, Math.min(1, unit.hp / unit.maxHp));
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
  }

  if (showReload) {
    const reloadRatio = Math.max(
      0,
      Math.min(1, 1 - unit.attackCooldown / unit.cooldownDuration)
    );
    const reloadY = showHp ? y + height + 2.5 : y + 1;
    const reloadH = 2.5;
    ctx.fillStyle = 'rgba(15, 14, 13, 0.78)';
    ctx.fillRect(x - 0.5, reloadY - 0.5, width + 1, reloadH + 1);
    ctx.fillStyle = '#D99B26';
    ctx.fillRect(x, reloadY, width * reloadRatio, reloadH);
  }
  ctx.restore();
}

function drawMinimap(
  ctx: CanvasRenderingContext2D,
  world: SimulationWorld,
  camera: CameraState
) {
  const { x: mx, y: my, w: mw, h: mh } = MINIMAP_RECT;
  const sx = mw / MAP_WIDTH;
  const sy = mh / MAP_HEIGHT;

  ctx.save();
  ctx.translate(mx, my);

  // Minimap frame
  ctx.fillStyle =
    world.mapId === 'ypres'
      ? '#3B3025'
      : world.mapId === 'alps'
      ? '#5C6269'
      : '#3A582F';
  ctx.fillRect(0, 0, mw, mh);

  // Terrain signature on minimap
  if (world.mapId === 'alps') {
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.4)';
    ctx.lineWidth = 2;
    for (let ry = 14; ry < mh; ry += 18) {
      ctx.beginPath();
      ctx.moveTo(4, ry);
      ctx.lineTo(mw - 4, ry + ((ry % 36 === 14) ? 5 : -4));
      ctx.stroke();
    }
  } else if (world.mapId === 'somme') {
    ctx.strokeStyle = '#367A98';
    ctx.lineWidth = Math.max(4, SOMME_RIVER_HALF_WIDTH * 2 * sx);
    ctx.beginPath();
    for (let y = 0; y <= MAP_HEIGHT; y += 60) {
      const rx = getSommeRiverCenterX(y) * sx;
      if (y === 0) ctx.moveTo(rx, 0);
      else ctx.lineTo(rx, y * sy);
    }
    ctx.stroke();
  } else if (world.mapId === 'isonzo') {
    ctx.strokeStyle = '#7E7A70';
    ctx.lineWidth = 12;
    ctx.beginPath();
    for (let y = 0; y <= MAP_HEIGHT; y += 60) {
      const rx = getIsonzoMountainCenterX(y) * sx;
      if (y === 0) ctx.moveTo(rx, 0);
      else ctx.lineTo(rx, y * sy);
    }
    ctx.stroke();
  } else if (world.mapId === 'village') {
    ctx.strokeStyle = 'rgba(176, 152, 108, 0.52)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(4, mh / 2);
    ctx.lineTo(mw - 4, mh / 2);
    ctx.moveTo(mw / 2, 3);
    ctx.lineTo(mw / 2, mh - 3);
    ctx.stroke();
  } else if (world.mapId === 'dorian') {
    ctx.fillStyle = '#286C8C';
    ctx.beginPath();
    ctx.ellipse(
      LAKE_CX * sx,
      LAKE_CY * sy,
      LAKE_RX * sx,
      LAKE_RY * sy,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  // Centerline divider
  ctx.strokeStyle = 'rgba(248, 246, 236, 0.25)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(mw / 2, 0);
  ctx.lineTo(mw / 2, mh);
  ctx.stroke();

  // Subtle obstacle dots (golden-ochre rectangles for village huts, deep green for trees)
  const obstacles = getMapObstacles(world.mapId);
  for (const obs of obstacles) {
    if (obs.kind === 'hut') {
      ctx.fillStyle = '#C9A45A';
      ctx.fillRect(obs.x * sx - 2.2, obs.y * sy - 1.6, 4.4, 3.2);
    } else {
      ctx.fillStyle =
        obs.kind === 'oak' || obs.kind === 'pine' || obs.kind === 'hedge'
          ? 'rgba(26, 46, 22, 0.7)'
          : 'rgba(65, 62, 56, 0.72)';
      ctx.fillRect(obs.x * sx - 1, obs.y * sy - 1, 2, 2);
    }
  }

  // Unit dots
  for (const u of world.units) {
    ctx.fillStyle = u.team === 'red' ? '#F05252' : '#5EA1FF';
    ctx.beginPath();
    ctx.arc(u.x * sx, u.y * sy, 1.9, 0, Math.PI * 2);
    ctx.fill();
  }

  // Camera viewport box
  const viewW = (VIEW_WIDTH / camera.zoom) * sx;
  const viewH = (VIEW_HEIGHT / camera.zoom) * sy;
  const vx = (camera.x - VIEW_WIDTH / (2 * camera.zoom)) * sx;
  const vy = (camera.y - VIEW_HEIGHT / (2 * camera.zoom)) * sy;

  ctx.fillStyle = 'rgba(244, 202, 108, 0.08)';
  ctx.fillRect(vx, vy, viewW, viewH);
  ctx.strokeStyle = '#F4CA6C';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(vx, vy, viewW, viewH);

  // Outer crisp border
  ctx.strokeStyle = 'rgba(218, 214, 200, 0.45)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(0, 0, mw, mh);

  ctx.restore();
}

export function renderBattlefield(
  ctx: CanvasRenderingContext2D,
  world: SimulationWorld,
  opts: RenderOptions
) {
  const camera: CameraState = opts.camera ?? {
    x: CENTER_X,
    y: MAP_HEIGHT / 2,
    zoom: Math.min(VIEW_WIDTH / MAP_WIDTH, VIEW_HEIGHT / MAP_HEIGHT),
  };

  ctx.save();
  ctx.fillStyle = '#121512';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);

  // Apply Camera Viewport Transform + Subtle Screen Shake
  ctx.translate(VIEW_WIDTH / 2, VIEW_HEIGHT / 2);
  if (world.screenShake > 0.1) {
    const sx = (Math.random() - 0.5) * world.screenShake;
    const sy = (Math.random() - 0.5) * world.screenShake;
    ctx.translate(sx, sy);
  }
  ctx.scale(camera.zoom, camera.zoom);
  ctx.translate(-camera.x, -camera.y);

  // 1. Map Terrain Background (Somme, Ypres, Isonzo, or Dorian)
  drawMapTerrain(ctx, world.mapId, opts.globalTime);

  // 2. Subtle Central Powers (Left) / Entente (Right) Sector Split
  const setupBoost = opts.phase === 'SETUP' ? 1 : 0.42;

  const leftGrad = ctx.createLinearGradient(0, 0, CENTER_X, 0);
  leftGrad.addColorStop(0, `rgba(24, 24, 28, ${0.18 * setupBoost})`);
  leftGrad.addColorStop(0.75, `rgba(170, 38, 38, ${0.06 * setupBoost})`);
  leftGrad.addColorStop(1, `rgba(170, 38, 38, ${0.02 * setupBoost})`);
  ctx.fillStyle = leftGrad;
  ctx.fillRect(0, 0, CENTER_X, MAP_HEIGHT);

  const rightGrad = ctx.createLinearGradient(CENTER_X, 0, MAP_WIDTH, 0);
  rightGrad.addColorStop(0, `rgba(38, 102, 202, ${0.02 * setupBoost})`);
  rightGrad.addColorStop(0.25, `rgba(38, 102, 202, ${0.07 * setupBoost})`);
  rightGrad.addColorStop(1, `rgba(34, 92, 190, ${0.18 * setupBoost})`);
  ctx.fillStyle = rightGrad;
  ctx.fillRect(CENTER_X, 0, CENTER_X, MAP_HEIGHT);

  // Subtle tactical grid lines in Setup phase
  if (opts.phase === 'SETUP') {
    ctx.strokeStyle = 'rgba(255, 255, 245, 0.065)';
    ctx.lineWidth = 1.2;
    for (let gx = 100; gx < MAP_WIDTH; gx += 100) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, MAP_HEIGHT);
      ctx.stroke();
    }
    for (let gy = 100; gy < MAP_HEIGHT; gy += 100) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(MAP_WIDTH, gy);
      ctx.stroke();
    }
  }

  // Sector perimeter border lines (Left Central Powers, Right Entente)
  ctx.strokeStyle = 'rgba(214, 68, 68, 0.62)';
  ctx.lineWidth = 4;
  ctx.strokeRect(3, 3, CENTER_X - 6, MAP_HEIGHT - 6);

  ctx.strokeStyle = 'rgba(72, 140, 240, 0.65)';
  ctx.lineWidth = 4;
  ctx.strokeRect(CENTER_X + 3, 3, CENTER_X - 6, MAP_HEIGHT - 6);

  const era = getMapEra(world.mapId);
  const eraLabels = ERA_TEAM_LABELS[era];

  // Rear lines (1916 trenches vs open 1812 Napoleonic battlegrounds)
  if (era === '1916') {
    drawTrenchLine(ctx, 54, 1, '#C93B3B');
    drawTrenchLine(ctx, MAP_WIDTH - 54, -1, '#4C8CE0');
  }

  // Center frontline divider
  drawBarbedWireCenter(ctx, opts.phase);

  // Corner sector labels on battlefield canvas
  ctx.save();
  ctx.font = '600 16px "Oswald", sans-serif';
  ctx.letterSpacing = '2px';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.72)';
  ctx.shadowBlur = 5;
  ctx.fillStyle = 'rgba(248, 244, 234, 0.9)';
  ctx.textAlign = 'left';
  ctx.fillText(eraLabels.red.toUpperCase(), 20, 28);

  ctx.fillStyle = 'rgba(226, 240, 255, 0.92)';
  ctx.textAlign = 'right';
  ctx.fillText(eraLabels.blue.toUpperCase(), MAP_WIDTH - 20, 28);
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

  // 4b. Natural Obstacles & Tree Trunks (ground layer before ground units)
  const obstacles = getMapObstacles(world.mapId);
  for (const obs of obstacles) {
    drawObstacleGroundPass(ctx, obs);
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
      if (isHovered) {
        ctx.fillRect(10, 10, MAP_WIDTH - 20, MAP_HEIGHT - 20);
        ctx.strokeRect(10, 10, MAP_WIDTH - 20, MAP_HEIGHT - 20);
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
  if (opts.phase === 'SETUP' && opts.hoverPos && opts.selectedTool !== 'pan') {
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
      const terrainBlockReason = getDeploymentBlockReason(
        world.mapId,
        x,
        y,
        spec.radius,
        Boolean(spec.isFlying)
      );
      const validSide =
        terrainBlockReason === null &&
        matchesExclusive &&
        (opts.placementTeamMode === 'auto' || opts.placementTeamMode === sideTeam);
      const previewTeam = spec.exclusiveTeam
        ? spec.exclusiveTeam
        : opts.placementTeamMode === 'auto'
        ? sideTeam
        : opts.placementTeamMode;

      ctx.save();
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
        ctx.fillRect(10, 10, MAP_WIDTH - 20, MAP_HEIGHT - 20);
        ctx.strokeRect(10, 10, MAP_WIDTH - 20, MAP_HEIGHT - 20);
      } else {
        ctx.beginPath();
        ctx.arc(x, y, spec.range, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.setLineDash([]);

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
        getSkinForUnit(opts.selectedTool, previewTeam, opts.skins)
      );
      ctx.restore();

      if (!validSide) {
        const reason =
          terrainBlockReason ??
          (spec.exclusiveTeam === 'blue'
            ? `${eraLabels.blue} sector only`
            : spec.exclusiveTeam === 'red'
            ? `${eraLabels.red} sector only`
            : opts.placementTeamMode === 'red'
            ? `${eraLabels.red} sector only`
            : `${eraLabels.blue} sector only`);
        ctx.globalAlpha = 0.95;
        ctx.font = '600 12px "Plus Jakarta Sans", system-ui, sans-serif';
        const textW = ctx.measureText(reason).width;
        const padX = 9;
        const boxW = textW + padX * 2;
        const boxH = 22;
        const boxX = Math.max(8, Math.min(MAP_WIDTH - boxW - 8, x - boxW / 2));
        const boxY = Math.min(MAP_HEIGHT - boxH - 8, y + 24);
        ctx.fillStyle = 'rgba(20, 22, 20, 0.92)';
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

  // 7. Ground Units (sorted by Y coordinate) -> Tree Canopies -> Flying Units
  const groundUnits: UnitEntity[] = [];
  const flyingUnits: UnitEntity[] = [];
  for (const u of world.units) {
    if (UNIT_SPECS[u.type].isFlying) flyingUnits.push(u);
    else groundUnits.push(u);
  }
  groundUnits.sort((a, b) => a.y - b.y);
  flyingUnits.sort((a, b) => a.y - b.y);

  const drawSingleUnit = (u: UnitEntity) => {
    const spec = UNIT_SPECS[u.type];
    const isHovered = u.id === opts.hoveredUnitId;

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
        u.type === 'armoured_car' ||
        u.type === 'artillery' ||
        u.type === 'napoleonic_artillery' ||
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

    const reloadProgress =
      u.state === 'reloading' && u.cooldownDuration > 0
        ? Math.max(0, Math.min(1, 1 - u.attackCooldown / u.cooldownDuration))
        : 0;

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
      getSkinForUnit(u.type, u.team, opts.skins),
      reloadProgress
    );

    if (u.hitFlashTimer > 0) {
      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.65, u.hitFlashTimer * 4)})`;
      ctx.fillRect(-46, -42, 92, 84);
    }
    ctx.restore();
  };

  for (const u of groundUnits) {
    drawSingleUnit(u);
  }

  // Natural tree canopies above ground troops, beneath flying aircraft
  for (const obs of obstacles) {
    drawTreeCanopyPass(ctx, obs, opts.globalTime);
  }

  for (const u of flyingUnits) {
    drawSingleUnit(u);
  }

  // Health bars drawn cleanly on top so foliage never hides combat status
  for (const u of groundUnits) {
    drawHealthBar(ctx, u, u.id === opts.hoveredUnitId);
  }
  for (const u of flyingUnits) {
    drawHealthBar(ctx, u, u.id === opts.hoveredUnitId);
  }

  // 8. Projectiles
  for (const p of world.projectiles) {
    ctx.save();
    if (p.kind === 'artillery') {
      const t = Math.min(1, p.progress);
      const elevation = Math.sin(t * Math.PI) * p.arcHeight;
      const drawY = p.y - elevation;

      ctx.fillStyle = `rgba(0, 0, 0, ${0.35 * (1 - elevation / 200)})`;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, 5.5, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();

      const dx = p.targetX - p.startX;
      const dy =
        p.targetY - p.startY - Math.cos(t * Math.PI) * Math.PI * p.arcHeight;
      const angle = Math.atan2(dy, dx);
      ctx.translate(p.x, drawY);
      ctx.rotate(angle);
      if (p.attackerType === 'napoleonic_artillery') {
        // 1812 cast-iron roundshot cannonball with hot powder ember tail
        const tailGrad = ctx.createLinearGradient(-15, 0, -2, 0);
        tailGrad.addColorStop(0, 'rgba(235, 232, 224, 0)');
        tailGrad.addColorStop(0.55, 'rgba(235, 232, 224, 0.45)');
        tailGrad.addColorStop(1, 'rgba(255, 166, 62, 0.85)');
        ctx.strokeStyle = tailGrad;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(-15, 0);
        ctx.lineTo(-2, 0);
        ctx.stroke();

        ctx.fillStyle = '#202328';
        ctx.strokeStyle = '#0D0E10';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(0, 0, 4.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#8F96A0';
        ctx.beginPath();
        ctx.arc(-1.3, -1.4, 1.35, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = '#22211F';
        ctx.strokeStyle = '#F5C451';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(0, 0, 6.2, 2.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    } else if (p.kind === 'grenade') {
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
      const t = Math.min(1, p.progress);
      const elevation = (1 - t * t) * p.arcHeight;
      const drawY = p.y - elevation;

      ctx.fillStyle = `rgba(0, 0, 0, ${0.14 + 0.36 * t})`;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, 3.2 + t * 3.5, 1.5 + t * 1.4, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.translate(p.x, drawY);
      const tilt = Math.atan2(p.targetY - p.startY + 26, p.targetX - p.startX || 0.001);
      ctx.rotate(tilt * 0.25 + Math.PI * 0.42);
      ctx.fillStyle = '#1E2126';
      ctx.strokeStyle = '#101010';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(0, 0, 5.2, 2.7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#C93636';
      ctx.fillRect(-5.6, -2.5, 2.1, 5.0);
      ctx.fillStyle = '#F5C451';
      ctx.fillRect(4.0, -1.1, 1.6, 2.2);
    } else if (p.kind === 'shell') {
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
      const angle = Math.atan2(p.vy, p.vx);
      ctx.strokeStyle = p.team === 'red' ? '#FF9F43' : '#FFE066';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(p.x - Math.cos(angle) * 13, p.y - Math.sin(angle) * 13);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    } else {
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

  // 10. Screen-space Tactical Minimap
  if (opts.showMinimap !== false) {
    drawMinimap(ctx, world, camera);
  }
}
