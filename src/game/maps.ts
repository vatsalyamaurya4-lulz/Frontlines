import {
  CENTER_X,
  DEPLOY_MARGIN,
  MAP_HEIGHT,
  MAP_WIDTH,
  MapId,
  MapObstacle,
  MapObstacleKind,
} from './types';

// Somme river geometry (runs down the center of the 1400x700 battlefield)
export const SOMME_RIVER_HALF_WIDTH = 40;

export function getSommeRiverCenterX(y: number): number {
  return CENTER_X + Math.sin(y * 0.011) * 32 + Math.cos(y * 0.022) * 12;
}

export function isInSommeRiver(x: number, y: number): boolean {
  const cx = getSommeRiverCenterX(y);
  return Math.abs(x - cx) <= SOMME_RIVER_HALF_WIDTH;
}

// Isonzo alpine mountain ridge geometry (spans the central frontline)
export function getIsonzoMountainHalfWidth(y: number): number {
  return 68 + Math.sin(y * 0.014 + 0.6) * 16 + Math.cos(y * 0.028) * 10;
}

export function getIsonzoMountainCenterX(y: number): number {
  return CENTER_X + Math.sin(y * 0.01) * 20;
}

export function isOnIsonzoMountain(x: number, y: number): boolean {
  const cx = getIsonzoMountainCenterX(y);
  const hw = getIsonzoMountainHalfWidth(y);
  return Math.abs(x - cx) <= hw;
}

// Dorian central lake geometry (ground units cannot cross and must route around)
export const LAKE_CX = CENTER_X;
export const LAKE_CY = MAP_HEIGHT / 2;
export const LAKE_RX = 122;
export const LAKE_RY = 154;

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
      return { radius: 12 * scale, visualRadius: 27 * scale };
    case 'pine':
      return { radius: 11 * scale, visualRadius: 23 * scale };
    case 'dead_tree':
      return { radius: 10 * scale, visualRadius: 20 * scale };
    case 'boulder':
      return { radius: 15 * scale, visualRadius: 18 * scale };
    case 'hedge':
      return { radius: 15 * scale, visualRadius: 20 * scale };
    case 'ruin':
      return { radius: 18 * scale, visualRadius: 22 * scale };
    case 'sandbag':
      return { radius: 16 * scale, visualRadius: 19 * scale };
    case 'hut':
      return { radius: 22 * scale, visualRadius: 27 * scale };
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
  if (x < 145 || x > MAP_WIDTH - 145) return false;
  if (y < 58 || y > MAP_HEIGHT - 58) return false;

  // Never cover the main river channel or central lake
  if (mapId === 'somme') {
    const riverX = getSommeRiverCenterX(y);
    if (Math.abs(x - riverX) < SOMME_RIVER_HALF_WIDTH + radius + 22) {
      return false;
    }
  }
  if (mapId === 'dorian' && isPointInLake(x, y, radius + 30)) {
    return false;
  }

  // Keep generous open ground between obstacles so formations move freely
  for (const obs of existing) {
    const minDist = obs.radius + radius + 96;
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
    village: 18120624,
  };
  const rand = makeRng(seedMap[mapId]);
  let nextIdx = 1;

  const tryAdd = (
    kind: MapObstacleKind,
    x: number,
    y: number,
    scale = 0.88 + rand() * 0.24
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
    // Sparse, natural Somme valley landmarks framing the flanks while leaving main battle lanes wide open
    const sommeFeatures: Array<[MapObstacleKind, number, number, number?]> = [
      ['oak', 330, 105, 1.04],
      ['oak', 415, 155, 0.92],
      ['oak', 1070, 110, 1.02],
      ['oak', 985, 165, 0.9],
      ['oak', 345, 590, 1.02],
      ['oak', 1055, 585, 1.0],
      ['boulder', 610, 125, 0.95],
      ['boulder', 795, 575, 0.95],
      ['dead_tree', 615, 495, 0.94],
      ['dead_tree', 785, 210, 0.94],
      ['ruin', 495, 310, 0.96],
      ['ruin', 905, 395, 0.96],
      ['sandbag', 585, 345, 0.95],
      ['sandbag', 815, 355, 0.95],
    ];
    for (const [kind, fx, fy, scale] of sommeFeatures) {
      tryAdd(kind, fx, fy, scale);
    }
  } else if (mapId === 'ypres') {
    // Sparse shell-torn snags, ruins & sandbag cover across Ypres wasteland
    const ypresFeatures: Array<[MapObstacleKind, number, number, number?]> = [
      ['dead_tree', 390, 130, 0.96],
      ['dead_tree', 1010, 570, 0.96],
      ['dead_tree', 625, 465, 0.92],
      ['dead_tree', 775, 235, 0.92],
      ['dead_tree', 515, 565, 0.9],
      ['dead_tree', 885, 135, 0.9],
      ['ruin', 490, 225, 0.98],
      ['ruin', 910, 475, 0.98],
      ['boulder', 645, 165, 0.92],
      ['boulder', 755, 535, 0.92],
      ['sandbag', 575, 345, 0.94],
      ['sandbag', 825, 355, 0.94],
    ];
    for (const [kind, fx, fy, scale] of ypresFeatures) {
      tryAdd(kind, fx, fy, scale);
    }
  } else if (mapId === 'isonzo') {
    // Light alpine pines on the flanks + select granite boulders near the mountain ridge
    const isonzoFeatures: Array<[MapObstacleKind, number, number, number?]> = [
      ['pine', 310, 115, 1.04],
      ['pine', 390, 165, 0.92],
      ['pine', 1090, 120, 1.04],
      ['pine', 1010, 175, 0.92],
      ['pine', 320, 585, 1.0],
      ['pine', 1080, 580, 1.0],
      ['boulder', 580, 175, 0.98],
      ['boulder', 820, 210, 0.96],
      ['boulder', 570, 515, 0.98],
      ['boulder', 830, 485, 0.96],
      ['boulder', 685, 345, 0.88],
      ['ruin', 485, 355, 0.94],
      ['ruin', 915, 345, 0.94],
    ];
    for (const [kind, fx, fy, scale] of isonzoFeatures) {
      tryAdd(kind, fx, fy, scale);
    }
  } else if (mapId === 'alps') {
    // 1812 High Alps: sparse granite boulders & small alpine pine stands with open volley lanes
    const alpsFeatures: Array<[MapObstacleKind, number, number, number?]> = [
      ['pine', 295, 120, 1.02],
      ['pine', 1105, 125, 1.02],
      ['pine', 305, 580, 1.0],
      ['pine', 1095, 575, 1.0],
      ['boulder', 475, 175, 0.96],
      ['boulder', 925, 525, 0.96],
      ['boulder', 640, 215, 0.94],
      ['boulder', 760, 485, 0.94],
      ['boulder', 460, 505, 0.95],
      ['boulder', 940, 195, 0.95],
      ['ruin', 605, 350, 0.94],
      ['ruin', 795, 350, 0.94],
    ];
    for (const [kind, fx, fy, scale] of alpsFeatures) {
      tryAdd(kind, fx, fy, scale);
    }
  } else if (mapId === 'village') {
    // 1812 Countryside Village: thatched timber huts flanking a central crossroads + oak & pine groves
    const villageFeatures: Array<[MapObstacleKind, number, number, number?]> = [
      // Central hamlet huts lining the east-west & north-south village lanes
      ['hut', 625, 225, 1.04],
      ['hut', 775, 220, 1.02],
      ['hut', 625, 478, 1.02],
      ['hut', 778, 475, 1.05],
      // Outer farmstead huts framing the western & eastern approaches
      ['hut', 435, 345, 0.96],
      ['hut', 965, 355, 0.96],
      ['hut', 505, 112, 0.94],
      ['hut', 895, 588, 0.94],
      // Village oaks & pines around the hamlet perimeter and orchards
      ['oak', 295, 125, 1.06],
      ['oak', 1105, 130, 1.04],
      ['oak', 310, 575, 1.05],
      ['oak', 1090, 570, 1.04],
      ['oak', 700, 90, 0.98],
      ['oak', 700, 610, 0.98],
      ['pine', 305, 260, 0.94],
      ['pine', 1095, 445, 0.94],
      ['pine', 305, 450, 0.92],
      ['pine', 1095, 250, 0.92],
    ];
    for (const [kind, fx, fy, scale] of villageFeatures) {
      tryAdd(kind, fx, fy, scale);
    }
  } else {
    // Dorian: sparse lakeside oaks/pines & shoreline rocks leaving wide north/south bypass routes
    const dorianFeatures: Array<[MapObstacleKind, number, number, number?]> = [
      ['oak', 370, 115, 1.0],
      ['oak', 1030, 115, 1.0],
      ['oak', 370, 585, 1.0],
      ['oak', 1030, 585, 1.0],
      ['pine', 295, 350, 0.98],
      ['pine', 1105, 350, 0.98],
      ['boulder', 540, 250, 0.95],
      ['boulder', 860, 450, 0.95],
      ['boulder', 540, 450, 0.92],
      ['boulder', 860, 250, 0.92],
      ['hedge', 700, 105, 0.92],
      ['hedge', 700, 595, 0.92],
    ];
    for (const [kind, fx, fy, scale] of dorianFeatures) {
      tryAdd(kind, fx, fy, scale);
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
    if (obs.kind === 'hut') {
      return 'Blocked by hut';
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
      const northY = Math.max(DEPLOY_MARGIN + 12, LAKE_CY - padRy - 18);
      const southY = Math.min(MAP_HEIGHT - DEPLOY_MARGIN - 12, LAKE_CY + padRy + 18);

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
        Math.abs(x - LAKE_CX) < 38 && Math.abs(y - wpY) < 46 ? goalX : LAKE_CX;

      const sdx = wpX - x;
      const sdy = wpY - y;
      const sdist = Math.hypot(sdx, sdy) || 1;
      vx = sdx / sdist;
      vy = sdy / sdist;
    }
  }

  // 2. Smoothly steer around the closest blocking natural tree or obstacle ahead
  const lookAhead = Math.min(rawDist, radius + 48);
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
