import { CENTER_X, DEPLOY_MARGIN, MAP_HEIGHT, MAP_WIDTH, MapId } from './types';

// Somme river geometry (runs down the center of the battlefield)
export const SOMME_RIVER_HALF_WIDTH = 44;

export function getSommeRiverCenterX(y: number): number {
  return CENTER_X + Math.sin(y * 0.011) * 26 + Math.cos(y * 0.023) * 10;
}

export function isInSommeRiver(x: number, y: number): boolean {
  const cx = getSommeRiverCenterX(y);
  return Math.abs(x - cx) <= SOMME_RIVER_HALF_WIDTH;
}

// Isonzo alpine mountain ridge geometry (spans the central frontline)
export function getIsonzoMountainHalfWidth(y: number): number {
  return 68 + Math.sin(y * 0.014 + 0.6) * 14 + Math.cos(y * 0.029) * 8;
}

export function getIsonzoMountainCenterX(y: number): number {
  return CENTER_X + Math.sin(y * 0.009) * 14;
}

export function isOnIsonzoMountain(x: number, y: number): boolean {
  const cx = getIsonzoMountainCenterX(y);
  const hw = getIsonzoMountainHalfWidth(y);
  return Math.abs(x - cx) <= hw;
}

// Dorian central lake geometry (ground units cannot cross and must route around)
export const LAKE_CX = CENTER_X;
export const LAKE_CY = MAP_HEIGHT / 2;
export const LAKE_RX = 112;
export const LAKE_RY = 148;

export function getLakeShapeRadiiAtAngle(angle: number): { rx: number; ry: number } {
  const wave =
    1 +
    0.045 * Math.sin(angle * 3 + 0.5) +
    0.03 * Math.cos(angle * 5 - 0.8);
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

export function getTerrainSpeedMultiplier(
  mapId: MapId,
  x: number,
  y: number,
  isFlying = false
): number {
  if (isFlying) return 1;
  if (mapId === 'somme' && isInSommeRiver(x, y)) {
    return 0.25;
  }
  if (mapId === 'isonzo' && isOnIsonzoMountain(x, y)) {
    return 0.25;
  }
  return 1;
}

export function canDeployUnitAt(
  mapId: MapId,
  x: number,
  y: number,
  radius: number,
  isFlying = false
): boolean {
  if (isFlying) return true;
  if (mapId === 'dorian' && isPointInLake(x, y, radius + 3)) {
    return false;
  }
  return true;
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
 * Computes unit movement direction, cleanly routing ground units around the
 * north or south shore of Lake Dorian when the direct path crosses the water.
 */
export function getSteeredDirection(
  mapId: MapId,
  x: number,
  y: number,
  goalX: number,
  goalY: number,
  radius: number,
  isFlying = false
): { vx: number; vy: number } {
  const rawDx = goalX - x;
  const rawDy = goalY - y;
  const rawDist = Math.hypot(rawDx, rawDy) || 1;
  const direct = { vx: rawDx / rawDist, vy: rawDy / rawDist };

  if (isFlying || mapId !== 'dorian') {
    return direct;
  }

  const padRx = LAKE_RX * 1.06 + radius + 10;
  const padRy = LAKE_RY * 1.06 + radius + 10;

  if (!segmentIntersectsEllipse(x, y, goalX, goalY, LAKE_CX, LAKE_CY, padRx, padRy)) {
    return direct;
  }

  const northY = Math.max(DEPLOY_MARGIN + 10, LAKE_CY - padRy - 18);
  const southY = Math.min(MAP_HEIGHT - DEPLOY_MARGIN - 10, LAKE_CY + padRy + 18);

  const northCost =
    Math.hypot(LAKE_CX - x, northY - y) +
    Math.hypot(goalX - LAKE_CX, goalY - northY);
  const southCost =
    Math.hypot(LAKE_CX - x, southY - y) +
    Math.hypot(goalX - LAKE_CX, goalY - southY);

  // Subtle hysteresis based on side of lake center to avoid oscillation near y = LAKE_CY
  const bias = y <= LAKE_CY ? -8 : 8;
  const useNorth = northCost + bias <= southCost;
  const wpY = useNorth ? northY : southY;
  // Aim slightly ahead along X if already past center toward goal
  const wpX =
    Math.abs(x - LAKE_CX) < 34 && Math.abs(y - wpY) < 42 ? goalX : LAKE_CX;

  const sdx = wpX - x;
  const sdy = wpY - y;
  const sdist = Math.hypot(sdx, sdy) || 1;
  return { vx: sdx / sdist, vy: sdy / sdist };
}
