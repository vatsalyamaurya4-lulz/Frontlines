import {
  CENTER_X,
  DEPLOY_MARGIN,
  MAP_HEIGHT,
  MAP_WIDTH,
  MapId,
  MapObstacle,
  MapObstacleKind,
} from './types';

// Somme river geometry (runs down the center of the expanded 2200x1100 battlefield)
export const SOMME_RIVER_HALF_WIDTH = 56;

export function getSommeRiverCenterX(y: number): number {
  return CENTER_X + Math.sin(y * 0.0072) * 48 + Math.cos(y * 0.015) * 18;
}

export function isInSommeRiver(x: number, y: number): boolean {
  const cx = getSommeRiverCenterX(y);
  return Math.abs(x - cx) <= SOMME_RIVER_HALF_WIDTH;
}

// Isonzo alpine mountain ridge geometry (spans the central frontline)
export function getIsonzoMountainHalfWidth(y: number): number {
  return 98 + Math.sin(y * 0.009 + 0.6) * 24 + Math.cos(y * 0.019) * 14;
}

export function getIsonzoMountainCenterX(y: number): number {
  return CENTER_X + Math.sin(y * 0.0065) * 28;
}

export function isOnIsonzoMountain(x: number, y: number): boolean {
  const cx = getIsonzoMountainCenterX(y);
  const hw = getIsonzoMountainHalfWidth(y);
  return Math.abs(x - cx) <= hw;
}

// Dorian central lake geometry (ground units cannot cross and must route around)
export const LAKE_CX = CENTER_X;
export const LAKE_CY = MAP_HEIGHT / 2;
export const LAKE_RX = 186;
export const LAKE_RY = 248;

export function getLakeShapeRadiiAtAngle(angle: number): { rx: number; ry: number } {
  const wave =
    1 +
    0.048 * Math.sin(angle * 3 + 0.5) +
    0.032 * Math.cos(angle * 5 - 0.8);
  return {
    rx: LAKE_RX * wave,
    ry: LAKE_RY * wave,
  };
}

export function isPointInLake(x: number, y: number, padding = 0): boolean {
  const dx = x - LAKE_CX;
  const dy = y - LAKE_CY;
  const angle = Math.atan2(dy, dx);
  const { rx, ry } = getLakeShapeRadiiAtAngle(angle);
  const effRx = rx + padding;
  const effRy = ry + padding;
  return (dx * dx) / (effRx * effRx) + (dy * dy) / (effRy * effRy) <= 1;
}

export function pushOutOfLake(
  x: number,
  y: number,
  padding = 0
): { x: number; y: number } {
  const dx = x - LAKE_CX;
  const dy = y - LAKE_CY;
  const angle = Math.atan2(dy || 0.001, dx || 0.001);
  const { rx, ry } = getLakeShapeRadiiAtAngle(angle);
  const effRx = rx + padding;
  const effRy = ry + padding;
  const norm = Math.hypot(dx / effRx, dy / effRy);
  if (norm >= 1) return { x, y };

  const safeNorm = norm > 0.0001 ? norm : 1;
  const nx = LAKE_CX + (dx / safeNorm) * 1.02;
  const ny = LAKE_CY + (dy / safeNorm) * 1.02;
  return {
    x: Math.max(DEPLOY_MARGIN, Math.min(MAP_WIDTH - DEPLOY_MARGIN, nx)),
    y: Math.max(DEPLOY_MARGIN, Math.min(MAP_HEIGHT - DEPLOY_MARGIN, ny)),
  };
}

// ============================================================================
// Natural Trees & Battlefield Obstacles (Deterministic per Map)
// ============================================================================

function makeRng(initialSeed: number) {
  let seed = initialSeed >>> 0;
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function getObstacleRadii(
  kind: MapObstacleKind,
  scale: number
): { radius: number; visualRadius: number } {
  switch (kind) {
    case 'oak':
      return { radius: 14 * scale, visualRadius: 34 * scale };
    case 'pine':
      return { radius: 13 * scale, visualRadius: 28 * scale };
    case 'dead_tree':
      return { radius: 12 * scale, visualRadius: 24 * scale };
    case 'boulder':
      return { radius: 18 * scale, visualRadius: 22 * scale };
    case 'hedge':
      return { radius: 18 * scale, visualRadius: 24 * scale };
    case 'ruin':
      return { radius: 22 * scale, visualRadius: 26 * scale };
    case 'sandbag':
      return { radius: 19 * scale, visualRadius: 23 * scale };
  }
}

function canPlaceObstacleAt(
  mapId: MapId,
  x: number,
  y: number,
  radius: number,
  existing: MapObstacle[]
): boolean {
  // Keep rear trenches & map perimeter open
  if (x < 175 || x > MAP_WIDTH - 175) return false;
  if (y < 68 || y > MAP_HEIGHT - 68) return false;

  // Never cover the main river channel or central lake
  if (mapId === 'somme') {
    const riverX = getSommeRiverCenterX(y);
    if (Math.abs(x - riverX) < SOMME_RIVER_HALF_WIDTH + radius + 24) {
      return false;
    }
  }
  if (mapId === 'dorian' && isPointInLake(x, y, radius + 34)) {
    return false;
  }

  // Keep enough navigable space between any two obstacles for wide tanks
  for (const obs of existing) {
    const minDist = obs.radius + radius + 72;
    if (Math.hypot(x - obs.x, y - obs.y) < minDist) {
      return false;
    }
  }
  return true;
}

function generateObstaclesForMap(mapId: MapId): MapObstacle[] {
  const obstacles: MapObstacle[] = [];
  const seedMap: Record<MapId, number> = {
    somme: 19160701,
    ypres: 19170731,
    isonzo: 19160806,
    dorian: 19160918,
    alps: 18120907,
  };
  const rand = makeRng(seedMap[mapId]);
  let nextIdx = 1;

  const tryAdd = (
    kind: MapObstacleKind,
    x: number,
    y: number,
    scale = 0.9 + rand() * 0.28
  ) => {
    const { radius, visualRadius } = getObstacleRadii(kind, scale);
    if (!canPlaceObstacleAt(mapId, x, y, radius, obstacles)) return false;
    obstacles.push({
      id: `${mapId}_obs_${nextIdx++}`,
      kind,
      x: Math.round(x),
      y: Math.round(y),
      radius: Math.round(radius * 10) / 10,
      visualRadius: Math.round(visualRadius * 10) / 10,
      rotation: rand() * Math.PI * 2,
      seed: rand() * 100,
    });
    return true;
  };

  if (mapId === 'somme') {
    // Hand-curated natural groves, hedgerows & tactical ruins framing the Somme valley
    const groves: Array<{ cx: number; cy: number; count: number; spread: number; kind: MapObstacleKind }> = [
      { cx: 560, cy: 175, count: 6, spread: 135, kind: 'oak' },
      { cx: 1640, cy: 185, count: 6, spread: 135, kind: 'oak' },
      { cx: 580, cy: 915, count: 6, spread: 135, kind: 'oak' },
      { cx: 1620, cy: 905, count: 6, spread: 135, kind: 'oak' },
      { cx: 920, cy: 145, count: 4, spread: 95, kind: 'oak' },
      { cx: 1280, cy: 955, count: 4, spread: 95, kind: 'oak' },
    ];
    for (const g of groves) {
      for (let i = 0; i < g.count * 2; i++) {
        const a = rand() * Math.PI * 2;
        const d = (0.25 + rand() * 0.75) * g.spread;
        tryAdd(g.kind, g.cx + Math.cos(a) * d, g.cy + Math.sin(a) * d);
      }
    }

    // Riverside oaks, boulders, and shattered central trees near No Man's Land
    for (let y = 130; y <= MAP_HEIGHT - 130; y += 165) {
      const rx = getSommeRiverCenterX(y);
      tryAdd(rand() < 0.55 ? 'oak' : 'boulder', rx - 125 - rand() * 55, y + (rand() - 0.5) * 40);
      tryAdd(rand() < 0.55 ? 'oak' : 'boulder', rx + 125 + rand() * 55, y + (rand() - 0.5) * 40);
    }

    // Scattered hedgerows, farmstead ruins, and sandbags across mid-field
    const landmarks: Array<[MapObstacleKind, number, number]> = [
      ['ruin', 790, 480],
      ['ruin', 1410, 620],
      ['sandbag', 945, 340],
      ['sandbag', 1255, 760],
      ['hedge', 470, 560],
      ['hedge', 1730, 540],
      ['dead_tree', 990, 620],
      ['dead_tree', 1210, 480],
      ['boulder', 720, 690],
      ['boulder', 1480, 410],
    ];
    for (const [kind, lx, ly] of landmarks) {
      tryAdd(kind, lx, ly, 1.0);
    }

    // Natural scatter of extra trees, hedges, and rocks
    for (let i = 0; i < 42; i++) {
      const x = 250 + rand() * (MAP_WIDTH - 500);
      const y = 90 + rand() * (MAP_HEIGHT - 180);
      const roll = rand();
      const kind: MapObstacleKind =
        roll < 0.45
          ? 'oak'
          : roll < 0.65
          ? 'hedge'
          : roll < 0.84
          ? 'boulder'
          : roll < 0.94
          ? 'dead_tree'
          : 'sandbag';
      tryAdd(kind, x, y);
    }
  } else if (mapId === 'ypres') {
    // Barren shell-torn wasteland: dead tree snags, ruined walls, sandbags, rubble boulders
    const ruins: Array<[MapObstacleKind, number, number]> = [
      ['ruin', 780, 320],
      ['ruin', 1420, 780],
      ['ruin', 1050, 520],
      ['ruin', 1170, 660],
      ['sandbag', 890, 720],
      ['sandbag', 1310, 380],
      ['sandbag', 610, 540],
      ['sandbag', 1590, 560],
    ];
    for (const [kind, rx, ry] of ruins) {
      tryAdd(kind, rx, ry, 1.04);
    }

    for (let i = 0; i < 74; i++) {
      const x = 230 + rand() * (MAP_WIDTH - 460);
      const y = 85 + rand() * (MAP_HEIGHT - 170);
      const roll = rand();
      const kind: MapObstacleKind =
        roll < 0.48
          ? 'dead_tree'
          : roll < 0.74
          ? 'boulder'
          : roll < 0.89
          ? 'ruin'
          : 'sandbag';
      tryAdd(kind, x, y);
    }
  } else if (mapId === 'isonzo') {
    // Alpine pine woods on lower slopes & flanks + rocky granite boulders along mountain approaches
    const pineGroves: Array<{ cx: number; cy: number; count: number; spread: number }> = [
      { cx: 510, cy: 190, count: 6, spread: 140 },
      { cx: 1690, cy: 200, count: 6, spread: 140 },
      { cx: 520, cy: 900, count: 6, spread: 140 },
      { cx: 1680, cy: 890, count: 6, spread: 140 },
      { cx: 790, cy: 170, count: 4, spread: 100 },
      { cx: 1410, cy: 930, count: 4, spread: 100 },
    ];
    for (const g of pineGroves) {
      for (let i = 0; i < g.count * 2; i++) {
        const a = rand() * Math.PI * 2;
        const d = (0.2 + rand() * 0.8) * g.spread;
        tryAdd('pine', g.cx + Math.cos(a) * d, g.cy + Math.sin(a) * d);
      }
    }

    // Granite boulders & alpine rock outcrops flanking the ridge
    for (let y = 115; y <= MAP_HEIGHT - 115; y += 135) {
      const cx = getIsonzoMountainCenterX(y);
      const hw = getIsonzoMountainHalfWidth(y);
      tryAdd('boulder', cx - hw - 34 + (rand() - 0.5) * 45, y + (rand() - 0.5) * 35, 1.05);
      tryAdd('boulder', cx + hw + 34 + (rand() - 0.5) * 45, y + (rand() - 0.5) * 35, 1.05);
    }

    for (let i = 0; i < 48; i++) {
      const x = 230 + rand() * (MAP_WIDTH - 460);
      const y = 85 + rand() * (MAP_HEIGHT - 170);
      const onRidge = isOnIsonzoMountain(x, y);
      const kind: MapObstacleKind = onRidge
        ? 'boulder'
        : rand() < 0.62
        ? 'pine'
        : rand() < 0.88
        ? 'boulder'
        : 'ruin';
      tryAdd(kind, x, y);
    }
  } else if (mapId === 'alps') {
    // 1812 High Alps: dense granite boulders, wind-swept alpine pine stands & stone watchtower ruins
    const alpinePines: Array<{ cx: number; cy: number; count: number; spread: number }> = [
      { cx: 430, cy: 195, count: 5, spread: 120 },
      { cx: 1770, cy: 205, count: 5, spread: 120 },
      { cx: 450, cy: 905, count: 5, spread: 120 },
      { cx: 1750, cy: 895, count: 5, spread: 120 },
      { cx: 920, cy: 215, count: 4, spread: 100 },
      { cx: 1280, cy: 885, count: 4, spread: 100 },
    ];
    for (const g of alpinePines) {
      for (let i = 0; i < g.count * 2; i++) {
        const a = rand() * Math.PI * 2;
        const d = (0.25 + rand() * 0.75) * g.spread;
        tryAdd('pine', g.cx + Math.cos(a) * d, g.cy + Math.sin(a) * d);
      }
    }

    const alpineLandmarks: Array<[MapObstacleKind, number, number]> = [
      ['ruin', 860, 440],
      ['ruin', 1340, 660],
      ['boulder', 1020, 320],
      ['boulder', 1180, 780],
      ['boulder', 660, 560],
      ['boulder', 1540, 540],
    ];
    for (const [kind, lx, ly] of alpineLandmarks) {
      tryAdd(kind, lx, ly, 1.08);
    }

    for (let i = 0; i < 66; i++) {
      const x = 220 + rand() * (MAP_WIDTH - 440);
      const y = 80 + rand() * (MAP_HEIGHT - 160);
      const roll = rand();
      const kind: MapObstacleKind =
        roll < 0.62 ? 'boulder' : roll < 0.92 ? 'pine' : 'ruin';
      tryAdd(kind, x, y, 0.95 + rand() * 0.32);
    }
  } else {
    // Dorian: lakeside oaks/pines framing north & south flanking corridors + shoreline rocks
    const shoreGroves: Array<{ cx: number; cy: number; count: number; spread: number; kind: MapObstacleKind }> = [
      { cx: 740, cy: 195, count: 5, spread: 120, kind: 'oak' },
      { cx: 1460, cy: 195, count: 5, spread: 120, kind: 'oak' },
      { cx: 740, cy: 905, count: 5, spread: 120, kind: 'oak' },
      { cx: 1460, cy: 905, count: 5, spread: 120, kind: 'oak' },
      { cx: 470, cy: 550, count: 4, spread: 115, kind: 'pine' },
      { cx: 1730, cy: 550, count: 4, spread: 115, kind: 'pine' },
    ];
    for (const g of shoreGroves) {
      for (let i = 0; i < g.count * 2; i++) {
        const a = rand() * Math.PI * 2;
        const d = (0.25 + rand() * 0.75) * g.spread;
        tryAdd(g.kind, g.cx + Math.cos(a) * d, g.cy + Math.sin(a) * d);
      }
    }

    // Shoreline boulders around Lake Dorian perimeter
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + 0.18;
      const { rx, ry } = getLakeShapeRadiiAtAngle(a);
      const bx = LAKE_CX + Math.cos(a) * (rx + 56 + rand() * 24);
      const by = LAKE_CY + Math.sin(a) * (ry + 56 + rand() * 24);
      tryAdd(rand() < 0.68 ? 'boulder' : 'hedge', bx, by);
    }

    for (let i = 0; i < 42; i++) {
      const x = 230 + rand() * (MAP_WIDTH - 460);
      const y = 85 + rand() * (MAP_HEIGHT - 170);
      const roll = rand();
      const kind: MapObstacleKind =
        roll < 0.4
          ? 'oak'
          : roll < 0.65
          ? 'pine'
          : roll < 0.82
          ? 'boulder'
          : roll < 0.92
          ? 'hedge'
          : 'sandbag';
      tryAdd(kind, x, y);
    }
  }

  return obstacles;
}

const OBSTACLE_CACHE: Partial<Record<MapId, MapObstacle[]>> = {};

export function getMapObstacles(mapId: MapId): MapObstacle[] {
  let list = OBSTACLE_CACHE[mapId];
  if (!list) {
    list = generateObstaclesForMap(mapId);
    OBSTACLE_CACHE[mapId] = list;
  }
  return list;
}

export function findObstacleAt(
  mapId: MapId,
  x: number,
  y: number,
  padding = 0
): MapObstacle | null {
  const obstacles = getMapObstacles(mapId);
  for (const obs of obstacles) {
    if (Math.hypot(x - obs.x, y - obs.y) < obs.radius + padding) {
      return obs;
    }
  }
  return null;
}

export function resolveObstacleCollisions(
  mapId: MapId,
  x: number,
  y: number,
  radius: number,
  isFlying = false
): { x: number; y: number } {
  if (isFlying) {
    return {
      x: Math.max(DEPLOY_MARGIN, Math.min(MAP_WIDTH - DEPLOY_MARGIN, x)),
      y: Math.max(DEPLOY_MARGIN, Math.min(MAP_HEIGHT - DEPLOY_MARGIN, y)),
    };
  }

  let nx = x;
  let ny = y;

  if (mapId === 'dorian' && isPointInLake(nx, ny, radius + 2)) {
    const out = pushOutOfLake(nx, ny, radius + 2);
    nx = out.x;
    ny = out.y;
  }

  const obstacles = getMapObstacles(mapId);
  for (let pass = 0; pass < 2; pass++) {
    for (const obs of obstacles) {
      const dx = nx - obs.x;
      const dy = ny - obs.y;
      const dist = Math.hypot(dx, dy);
      const minDist = obs.radius + radius + 1;
      if (dist < minDist) {
        if (dist > 0.001) {
          nx = obs.x + (dx / dist) * minDist;
          ny = obs.y + (dy / dist) * minDist;
        } else {
          nx = obs.x + minDist;
        }
      }
    }
  }

  return {
    x: Math.max(DEPLOY_MARGIN, Math.min(MAP_WIDTH - DEPLOY_MARGIN, nx)),
    y: Math.max(DEPLOY_MARGIN, Math.min(MAP_HEIGHT - DEPLOY_MARGIN, ny)),
  };
}

export function getTerrainSpeedMultiplier(
  mapId: MapId,
  x: number,
  y: number,
  isFlying = false
): number {
  if (isFlying) return 1;
  if (mapId === 'alps') {
    return 0.2;
  }
  if (mapId === 'somme' && isInSommeRiver(x, y)) {
    return 0.25;
  }
  if (mapId === 'isonzo' && isOnIsonzoMountain(x, y)) {
    return 0.25;
  }
  return 1;
}

export function getDeploymentBlockReason(
  mapId: MapId,
  x: number,
  y: number,
  radius: number,
  isFlying = false
): string | null {
  if (isFlying) return null;
  if (mapId === 'dorian' && isPointInLake(x, y, radius + 3)) {
    return 'Cannot deploy in lake';
  }
  const obs = findObstacleAt(mapId, x, y, radius + 3);
  if (obs) {
    if (obs.kind === 'oak' || obs.kind === 'pine' || obs.kind === 'dead_tree') {
      return 'Blocked by tree';
    }
    if (obs.kind === 'boulder') {
      return 'Blocked by rock';
    }
    return 'Blocked by obstacle';
  }
  return null;
}

export function canDeployUnitAt(
  mapId: MapId,
  x: number,
  y: number,
  radius: number,
  isFlying = false
): boolean {
  return getDeploymentBlockReason(mapId, x, y, radius, isFlying) === null;
}

function segmentIntersectsEllipse(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  cx: number,
  cy: number,
  rx: number,
  ry: number
): boolean {
  const ax = (x1 - cx) / rx;
  const ay = (y1 - cy) / ry;
  const bx = (x2 - cx) / rx;
  const by = (y2 - cy) / ry;

  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 1e-6) {
    return ax * ax + ay * ay <= 1;
  }
  const t = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / lenSq));
  const px = ax + dx * t;
  const py = ay + dy * t;
  return px * px + py * py <= 1;
}

/**
 * Computes unit movement direction, cleanly routing ground units around Lake Dorian
 * and steering smoothly around trees, boulders, hedgerows, and ruins.
 */
export function getSteeredDirection(
  mapId: MapId,
  x: number,
  y: number,
  goalX: number,
  goalY: number,
  radius: number,
  isFlying = false,
  sideBiasSign = 1
): { vx: number; vy: number } {
  const rawDx = goalX - x;
  const rawDy = goalY - y;
  const rawDist = Math.hypot(rawDx, rawDy) || 1;
  let vx = rawDx / rawDist;
  let vy = rawDy / rawDist;

  if (isFlying) {
    return { vx, vy };
  }

  // 1. Route around Lake Dorian when the direct path crosses the water
  if (mapId === 'dorian') {
    const padRx = LAKE_RX * 1.06 + radius + 12;
    const padRy = LAKE_RY * 1.06 + radius + 12;

    if (segmentIntersectsEllipse(x, y, goalX, goalY, LAKE_CX, LAKE_CY, padRx, padRy)) {
      const northY = Math.max(DEPLOY_MARGIN + 14, LAKE_CY - padRy - 24);
      const southY = Math.min(MAP_HEIGHT - DEPLOY_MARGIN - 14, LAKE_CY + padRy + 24);

      const northCost =
        Math.hypot(LAKE_CX - x, northY - y) +
        Math.hypot(goalX - LAKE_CX, goalY - northY);
      const southCost =
        Math.hypot(LAKE_CX - x, southY - y) +
        Math.hypot(goalX - LAKE_CX, goalY - southY);

      const bias = y <= LAKE_CY ? -10 : 10;
      const useNorth = northCost + bias <= southCost;
      const wpY = useNorth ? northY : southY;
      const wpX =
        Math.abs(x - LAKE_CX) < 48 && Math.abs(y - wpY) < 56 ? goalX : LAKE_CX;

      const sdx = wpX - x;
      const sdy = wpY - y;
      const sdist = Math.hypot(sdx, sdy) || 1;
      vx = sdx / sdist;
      vy = sdy / sdist;
    }
  }

  // 2. Smoothly steer around the closest blocking natural tree or obstacle ahead
  const lookAhead = Math.min(rawDist, radius + 58);
  const obstacles = getMapObstacles(mapId);
  let nearestBlocking: MapObstacle | null = null;
  let nearestForward = Infinity;

  for (const obs of obstacles) {
    const ox = obs.x - x;
    const oy = obs.y - y;
    const proj = ox * vx + oy * vy;
    if (proj <= -4 || proj > lookAhead + obs.radius) continue;

    // Perpendicular distance from movement ray to obstacle center
    const perp = ox * -vy + oy * vx;
    const clearance = obs.radius + radius + 10;
    if (Math.abs(perp) < clearance && proj < nearestForward) {
      nearestForward = proj;
      nearestBlocking = obs;
    }
  }

  if (nearestBlocking) {
    const ox = nearestBlocking.x - x;
    const oy = nearestBlocking.y - y;
    const perp = ox * -vy + oy * vx;
    // Steer away from obstacle center perpendicular to ray; break exact head-on ties consistently
    const avoidDir =
      Math.abs(perp) > 1.5 ? (perp >= 0 ? -1 : 1) : sideBiasSign >= 0 ? 1 : -1;
    const tangentX = -vy * avoidDir;
    const tangentY = vx * avoidDir;
    const proximity = Math.max(
      0.35,
      1 - nearestForward / (lookAhead + nearestBlocking.radius)
    );
    const blendX = vx * (1 - proximity * 0.25) + tangentX * (0.95 + proximity * 0.9);
    const blendY = vy * (1 - proximity * 0.25) + tangentY * (0.95 + proximity * 0.9);
    const bLen = Math.hypot(blendX, blendY) || 1;
    return { vx: blendX / bLen, vy: blendY / bLen };
  }

  return { vx, vy };
}
