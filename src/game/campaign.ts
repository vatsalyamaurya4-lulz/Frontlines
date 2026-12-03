import { MapId, Team } from './types';

export interface CampaignHexDef {
  id: string;
  name: string;
  theater: string;
  col: number;
  row: number;
  initialOwner: Team;
  mapId: MapId;
  presetId: string;
}

export interface CampaignSave {
  id: string;
  name: string;
  playerFaction: Team;
  owners: Record<string, Team>;
  battlesFought: number;
  lastResult: string | null;
  createdAt: number;
  updatedAt: number;
}

export const CAMPAIGNS_STORAGE_KEY = 'frontline1916_campaigns_v1';
export const ACTIVE_CAMPAIGN_ID_KEY = 'frontline1916_active_campaign_id_v1';

// WWI European Theater hex grid (odd-r offset coordinates, col 0..7, row 0..4)
export const WWI_HEXES: CampaignHexDef[] = [
  // Row 0 (North Sea, Low Countries, North Germany, Baltic)
  { id: 'dover', name: 'Dover', theater: 'British Isles', col: 0, row: 0, initialOwner: 'blue', mapId: 'ypres', presetId: 'somme' },
  { id: 'ypres', name: 'Ypres', theater: 'Western Front', col: 1, row: 0, initialOwner: 'blue', mapId: 'ypres', presetId: 'somme' },
  { id: 'antwerp', name: 'Antwerp', theater: 'Western Front', col: 2, row: 0, initialOwner: 'red', mapId: 'ypres', presetId: 'cambrai' },
  { id: 'hannover', name: 'Hannover', theater: 'German Empire', col: 3, row: 0, initialOwner: 'red', mapId: 'somme', presetId: 'cambrai' },
  { id: 'berlin', name: 'Berlin', theater: 'German Empire', col: 4, row: 0, initialOwner: 'red', mapId: 'ypres', presetId: 'verdun' },
  { id: 'prussia', name: 'Prussia', theater: 'Eastern Front', col: 5, row: 0, initialOwner: 'red', mapId: 'ypres', presetId: 'somme' },
  { id: 'riga', name: 'Riga', theater: 'Eastern Front', col: 6, row: 0, initialOwner: 'blue', mapId: 'somme', presetId: 'somme' },

  // Row 1 (Picardy, Belgium, Rhineland, Poland, Belarus)
  { id: 'somme', name: 'Somme', theater: 'Western Front', col: 0, row: 1, initialOwner: 'blue', mapId: 'somme', presetId: 'somme' },
  { id: 'brussels', name: 'Brussels', theater: 'Western Front', col: 1, row: 1, initialOwner: 'red', mapId: 'ypres', presetId: 'cambrai' },
  { id: 'rhineland', name: 'Rhineland', theater: 'German Empire', col: 2, row: 1, initialOwner: 'red', mapId: 'somme', presetId: 'cambrai' },
  { id: 'bavaria', name: 'Bavaria', theater: 'German Empire', col: 3, row: 1, initialOwner: 'red', mapId: 'isonzo', presetId: 'somme' },
  { id: 'silesia', name: 'Silesia', theater: 'German Empire', col: 4, row: 1, initialOwner: 'red', mapId: 'ypres', presetId: 'verdun' },
  { id: 'warsaw', name: 'Warsaw', theater: 'Eastern Front', col: 5, row: 1, initialOwner: 'red', mapId: 'somme', presetId: 'somme' },
  { id: 'minsk', name: 'Minsk', theater: 'Eastern Front', col: 6, row: 1, initialOwner: 'blue', mapId: 'ypres', presetId: 'verdun' },

  // Row 2 (France, Alsace, Austria-Hungary, Galicia, Ukraine)
  { id: 'paris', name: 'Paris', theater: 'Western Front', col: 0, row: 2, initialOwner: 'blue', mapId: 'somme', presetId: 'somme' },
  { id: 'verdun', name: 'Verdun', theater: 'Western Front', col: 1, row: 2, initialOwner: 'blue', mapId: 'ypres', presetId: 'verdun' },
  { id: 'alsace', name: 'Alsace', theater: 'Western Front', col: 2, row: 2, initialOwner: 'red', mapId: 'ypres', presetId: 'cambrai' },
  { id: 'tyrol', name: 'Tyrol', theater: 'Italian Front', col: 3, row: 2, initialOwner: 'red', mapId: 'isonzo', presetId: 'somme' },
  { id: 'vienna', name: 'Vienna', theater: 'Austria-Hungary', col: 4, row: 2, initialOwner: 'red', mapId: 'isonzo', presetId: 'verdun' },
  { id: 'budapest', name: 'Budapest', theater: 'Austria-Hungary', col: 5, row: 2, initialOwner: 'red', mapId: 'somme', presetId: 'cambrai' },
  { id: 'galicia', name: 'Galicia', theater: 'Eastern Front', col: 6, row: 2, initialOwner: 'red', mapId: 'isonzo', presetId: 'verdun' },
  { id: 'kiev', name: 'Kiev', theater: 'Eastern Front', col: 7, row: 2, initialOwner: 'blue', mapId: 'somme', presetId: 'somme' },

  // Row 3 (Northern Italy, Alps, Balkans, Romania)
  { id: 'piedmont', name: 'Piedmont', theater: 'Italian Front', col: 1, row: 3, initialOwner: 'blue', mapId: 'isonzo', presetId: 'somme' },
  { id: 'isonzo', name: 'Isonzo', theater: 'Italian Front', col: 2, row: 3, initialOwner: 'blue', mapId: 'isonzo', presetId: 'verdun' },
  { id: 'trieste', name: 'Trieste', theater: 'Italian Front', col: 3, row: 3, initialOwner: 'red', mapId: 'isonzo', presetId: 'cambrai' },
  { id: 'belgrade', name: 'Belgrade', theater: 'Balkan Front', col: 4, row: 3, initialOwner: 'red', mapId: 'dorian', presetId: 'somme' },
  { id: 'sofia', name: 'Sofia', theater: 'Balkan Front', col: 5, row: 3, initialOwner: 'red', mapId: 'isonzo', presetId: 'verdun' },
  { id: 'bucharest', name: 'Bucharest', theater: 'Eastern Front', col: 6, row: 3, initialOwner: 'blue', mapId: 'dorian', presetId: 'somme' },

  // Row 4 (Italy, Macedonia / Lake Dorian, Greece, Gallipoli)
  { id: 'venice', name: 'Venice', theater: 'Italian Front', col: 2, row: 4, initialOwner: 'blue', mapId: 'isonzo', presetId: 'somme' },
  { id: 'rome', name: 'Rome', theater: 'Italian Front', col: 3, row: 4, initialOwner: 'blue', mapId: 'isonzo', presetId: 'cambrai' },
  { id: 'dorian', name: 'Dorian', theater: 'Balkan Front', col: 4, row: 4, initialOwner: 'blue', mapId: 'dorian', presetId: 'somme' },
  { id: 'salonika', name: 'Salonika', theater: 'Balkan Front', col: 5, row: 4, initialOwner: 'blue', mapId: 'dorian', presetId: 'cambrai' },
  { id: 'gallipoli', name: 'Gallipoli', theater: 'Balkan Front', col: 6, row: 4, initialOwner: 'red', mapId: 'dorian', presetId: 'verdun' },
];

export const WWI_HEX_MAP: Record<string, CampaignHexDef> = Object.fromEntries(
  WWI_HEXES.map((h) => [h.id, h])
);

export function areHexesAdjacent(a: CampaignHexDef, b: CampaignHexDef): boolean {
  if (a.id === b.id) return false;
  const dc = b.col - a.col;
  const dr = b.row - a.row;
  if (Math.abs(dr) > 1) return false;
  if (dr === 0) return Math.abs(dc) === 1;
  if (a.row % 2 === 0) {
    return dc === -1 || dc === 0;
  }
  return dc === 0 || dc === 1;
}

export function getHexCenter(
  col: number,
  row: number,
  size: number,
  originX: number,
  originY: number
): { x: number; y: number } {
  const w = Math.sqrt(3) * size;
  const h = size * 1.5;
  const xOffset = row % 2 === 1 ? w * 0.5 : 0;
  return {
    x: originX + col * w + xOffset,
    y: originY + row * h,
  };
}

export function getHexPolygonPoints(cx: number, cy: number, size: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 180) * (60 * i - 30);
    const px = cx + size * Math.cos(angle);
    const py = cy + size * Math.sin(angle);
    pts.push(`${px.toFixed(1)},${py.toFixed(1)}`);
  }
  return pts.join(' ');
}

export function createInitialHexOwners(): Record<string, Team> {
  const owners: Record<string, Team> = {};
  for (const hex of WWI_HEXES) {
    owners[hex.id] = hex.initialOwner;
  }
  return owners;
}

export function createCampaign(name: string, playerFaction: Team): CampaignSave {
  const now = Date.now();
  const cleanName = name.trim() || 'Great War 1916';
  return {
    id: `cmp_${now}_${Math.random().toString(36).slice(2, 7)}`,
    name: cleanName,
    playerFaction,
    owners: createInitialHexOwners(),
    battlesFought: 0,
    lastResult: null,
    createdAt: now,
    updatedAt: now,
  };
}

export function countCampaignHexes(campaign: CampaignSave): {
  red: number;
  blue: number;
  total: number;
} {
  let red = 0;
  let blue = 0;
  for (const hex of WWI_HEXES) {
    const owner = campaign.owners[hex.id] ?? hex.initialOwner;
    if (owner === 'red') red += 1;
    else blue += 1;
  }
  return { red, blue, total: WWI_HEXES.length };
}

export function loadSavedCampaigns(): CampaignSave[] {
  try {
    const raw = window.localStorage.getItem(CAMPAIGNS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is CampaignSave =>
          Boolean(item) &&
          typeof item.id === 'string' &&
          typeof item.name === 'string' &&
          (item.playerFaction === 'red' || item.playerFaction === 'blue') &&
          typeof item.owners === 'object' &&
          item.owners !== null
      )
      .map((item) => ({
        ...item,
        owners: { ...createInitialHexOwners(), ...item.owners },
        battlesFought: typeof item.battlesFought === 'number' ? item.battlesFought : 0,
        lastResult: typeof item.lastResult === 'string' ? item.lastResult : null,
        createdAt: typeof item.createdAt === 'number' ? item.createdAt : Date.now(),
        updatedAt: typeof item.updatedAt === 'number' ? item.updatedAt : Date.now(),
      }))
      .sort((a, b) => b.updatedAt - a.updatedAt);
  } catch {
    return [];
  }
}

export function persistCampaignList(campaigns: CampaignSave[]) {
  try {
    window.localStorage.setItem(CAMPAIGNS_STORAGE_KEY, JSON.stringify(campaigns));
  } catch {
    // Ignore storage quota or restricted mode errors
  }
}

export function loadActiveCampaignId(): string | null {
  try {
    return window.localStorage.getItem(ACTIVE_CAMPAIGN_ID_KEY);
  } catch {
    return null;
  }
}

export function persistActiveCampaignId(id: string | null) {
  try {
    if (id) {
      window.localStorage.setItem(ACTIVE_CAMPAIGN_ID_KEY, id);
    } else {
      window.localStorage.removeItem(ACTIVE_CAMPAIGN_ID_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}
