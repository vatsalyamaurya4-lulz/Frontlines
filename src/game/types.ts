export type Team = 'red' | 'blue';

export type EraId = '1916' | '1812';

export interface EraSpec {
  id: EraId;
  title: string;
  subtitle: string;
  yearsLabel: string;
  description: string;
  defaultMapId: MapId;
  defaultPresetId: string;
  defaultUnit: UnitType;
  teamLabels: Record<Team, string>;
}

export const DEFAULT_ERA_ID: EraId = '1916';

export const ERA_TEAM_LABELS: Record<EraId, Record<Team, string>> = {
  '1916': {
    red: 'Central Powers',
    blue: 'Entente',
  },
  '1812': {
    red: 'Coalition',
    blue: 'French Empire',
  },
};

export type CentralSkin = 'germany' | 'bulgaria' | 'austria';
export type EntenteSkin = 'france' | 'britain' | 'italy';
export type Coalition1812Skin = 'coalition' | 'prussia_1812' | 'austria_1812';
export type French1812Skin = 'france_1812' | 'warsaw_1812';
export type UnitSkin =
  | CentralSkin
  | EntenteSkin
  | Coalition1812Skin
  | French1812Skin;

export interface TeamSkins {
  red: CentralSkin;
  blue: EntenteSkin;
  coalition1812: Coalition1812Skin;
  french1812: French1812Skin;
}

export const DEFAULT_SKINS: TeamSkins = {
  red: 'germany',
  blue: 'france',
  coalition1812: 'coalition',
  french1812: 'france_1812',
};

export function getSkinForUnit(
  type: UnitType,
  team: Team,
  skins?: TeamSkins
): UnitSkin | undefined {
  if (!skins) return undefined;
  const is1812 =
    type === 'musket_soldier' ||
    type === 'napoleonic_artillery' ||
    type === 'napoleonic_cavalry';
  if (is1812) {
    return team === 'red' ? skins.coalition1812 : skins.french1812;
  }
  return team === 'red' ? skins.red : skins.blue;
}

export type MapId = 'somme' | 'ypres' | 'isonzo' | 'dorian' | 'alps' | 'village';

export interface BattleMapSpec {
  id: MapId;
  era: EraId;
  name: string;
  effectLabel: string;
  description: string;
}

export const DEFAULT_MAP_ID: MapId = 'somme';

export const BATTLE_ERAS: EraSpec[] = [
  {
    id: '1916',
    title: '1916',
    subtitle: 'The Great War',
    yearsLabel: 'First World War · Mechanized Fronts',
    description:
      'Command infantry, machine gunners, heavy artillery, tanks, cavalry, and early aircraft across four 1916 battlegrounds.',
    defaultMapId: 'somme',
    defaultPresetId: 'somme',
    defaultUnit: 'soldier',
    teamLabels: ERA_TEAM_LABELS['1916'],
  },
  {
    id: '1812',
    title: '1812',
    subtitle: 'Napoleonic Campaign',
    yearsLabel: 'Black Powder Era · Line & Maneuver Warfare',
    description:
      'Lead disciplined musket lines, Napoleonic bronze cannons, and cuirassier cavalry across alpine peaks and rural villages.',
    defaultMapId: 'alps',
    defaultPresetId: 'alps_line',
    defaultUnit: 'musket_soldier',
    teamLabels: ERA_TEAM_LABELS['1812'],
  },
];

export const BATTLE_MAPS: BattleMapSpec[] = [
  {
    id: 'somme',
    era: '1916',
    name: 'Somme',
    effectLabel: 'Central River · 0.25× Speed',
    description:
      'A wide river cuts straight down the frontline, slowing wading ground units to 0.25× speed.',
  },
  {
    id: 'ypres',
    era: '1916',
    name: 'Ypres',
    effectLabel: 'Barren Wasteland · 1.0× Speed',
    description:
      'Shell-churned mud and scorched earth replace the grass across a grim, barren no-man’s-land.',
  },
  {
    id: 'isonzo',
    era: '1916',
    name: 'Isonzo',
    effectLabel: 'Mountain Ridge · 0.25× Speed',
    description:
      'A steep rocky mountain spine spans the center, slowing climbing ground troops to 0.25× speed.',
  },
  {
    id: 'dorian',
    era: '1916',
    name: 'Dorian',
    effectLabel: 'Central Lake · Go Around',
    description:
      'A deep lake fills the center of the battlefield, forcing ground armies to flank around the northern and southern shores.',
  },
  {
    id: 'alps',
    era: '1812',
    name: 'Alps',
    effectLabel: 'Full Mountain · Super Slow (0.20× Speed)',
    description:
      'The entire battlefield is a rugged, snow-swept alpine mountain that slows every ground soldier to a grueling crawl.',
  },
  {
    id: 'village',
    era: '1812',
    name: 'Village',
    effectLabel: 'Hamlet & Trees · 1.0× Speed',
    description:
      'A countryside 1812 crossroads village dotted with thatched wooden huts, dirt lanes, and lush oak and pine groves.',
  },
];

export function getMapEra(mapId: MapId): EraId {
  return BATTLE_MAPS.find((m) => m.id === mapId)?.era ?? '1916';
}

export type UnitType =
  | 'soldier'
  | 'musket_soldier'
  | 'napoleonic_artillery'
  | 'napoleonic_cavalry'
  | 'machinegunner'
  | 'artillery'
  | 'tank'
  | 'armoured_car'
  | 'bicycle'
  | 'stormtrooper'
  | 'cavalry'
  | 'zeppelin'
  | 'biplane';

export type UnitState = 'idle' | 'moving' | 'attacking' | 'reloading' | 'retreating';

export type GamePhase = 'SETUP' | 'BATTLE' | 'PAUSED' | 'VICTORY';

export const MAP_WIDTH = 1400;
export const MAP_HEIGHT = 700;
export const CENTER_X = MAP_WIDTH / 2;
export const VIEW_WIDTH = 1200;
export const VIEW_HEIGHT = 600;
export const DEPLOY_MARGIN = 34;
export const FRONT_BUFFER = 22;

export type MapObstacleKind =
  | 'oak'
  | 'pine'
  | 'dead_tree'
  | 'boulder'
  | 'hedge'
  | 'ruin'
  | 'sandbag'
  | 'hut';

export interface MapObstacle {
  id: string;
  kind: MapObstacleKind;
  x: number;
  y: number;
  /** Solid physical collision radius for ground units */
  radius: number;
  /** Visual radius (e.g. wider leafy canopy than trunk) */
  visualRadius: number;
  rotation: number;
  seed: number;
}

export interface CameraState {
  x: number;
  y: number;
  zoom: number;
}

export interface UnitSpec {
  type: UnitType;
  name: string;
  shortName: string;
  role: string;
  exclusiveTeam?: Team;
  attack: number;
  range: number;
  health: number;
  speed: number;
  fireInterval: number; // seconds between attack cycles
  burstCount: number; // rounds per attack cycle
  burstDelay: number; // seconds between burst rounds
  attackAnimDuration: number;
  splashRadius: number;
  retreatHpRatio: number;
  minSafeRange: number; // e.g. artillery withdraws if enemy closes in
  radius: number;
  projectileKind: 'bullet' | 'tracer' | 'shell' | 'artillery' | 'grenade' | 'bomb';
  projectileSpeed: number;
  spriteScale: number;
  grenadeDamage?: number;
  burstShotDamage?: number;
  isMelee?: boolean;
  isFlying?: boolean;
}

export const UNIT_ORDER: UnitType[] = [
  'soldier',
  'machinegunner',
  'artillery',
  'tank',
  'armoured_car',
  'bicycle',
  'stormtrooper',
  'cavalry',
  'zeppelin',
  'biplane',
];

export const ERA_UNIT_ORDER: Record<EraId, UnitType[]> = {
  '1916': UNIT_ORDER,
  '1812': ['musket_soldier', 'napoleonic_artillery', 'napoleonic_cavalry'],
};

export function formatUnitCooldown(spec: UnitSpec): string {
  const rounded = Math.round(spec.fireInterval * 100) / 100;
  return `${rounded}s`;
}

export function formatUnitCooldownDetail(spec: UnitSpec): string {
  const base = formatUnitCooldown(spec);
  if (spec.burstCount > 1 && !spec.grenadeDamage) {
    return `${base} (after ${spec.burstCount}-round burst)`;
  }
  if (spec.grenadeDamage && spec.burstCount > 1) {
    return `${base} (after burst)`;
  }
  return base;
}

export const UNIT_SPECS: Record<UnitType, UnitSpec> = {
  soldier: {
    type: 'soldier',
    name: 'Soldier',
    shortName: 'Rifleman',
    role: 'Frontline infantry (1s cooldown) · Bayonet charges lone MGs & Artillery (2× speed & damage)',
    attack: 15,
    range: 185,
    health: 100,
    speed: 52,
    fireInterval: 1.0,
    burstCount: 1,
    burstDelay: 0,
    attackAnimDuration: 0.34,
    splashRadius: 0,
    retreatHpRatio: 0.3,
    minSafeRange: 0,
    radius: 14,
    projectileKind: 'bullet',
    projectileSpeed: 540,
    spriteScale: 1,
  },
  musket_soldier: {
    type: 'musket_soldier',
    name: 'Soldier',
    shortName: 'Musketman',
    role: '1812 flintlock infantry · Heavy musket shot (30 dmg · mid range · 5s cooldown)',
    attack: 30,
    range: 235,
    health: 100,
    speed: 48,
    fireInterval: 5.0,
    burstCount: 1,
    burstDelay: 0,
    attackAnimDuration: 0.48,
    splashRadius: 0,
    retreatHpRatio: 0.3,
    minSafeRange: 0,
    radius: 14,
    projectileKind: 'bullet',
    projectileSpeed: 560,
    spriteScale: 1,
  },
  napoleonic_artillery: {
    type: 'napoleonic_artillery',
    name: 'Artillery',
    shortName: '12-Pdr Cannon',
    role: '1812 bronze smoothbore cannon · Full-battlefield iron roundshot barrage (5s cooldown)',
    attack: 48,
    range: 2600,
    health: 115,
    speed: 21,
    fireInterval: 5.0,
    burstCount: 1,
    burstDelay: 0,
    attackAnimDuration: 0.56,
    splashRadius: 58,
    retreatHpRatio: 0.34,
    minSafeRange: 135,
    radius: 22,
    projectileKind: 'artillery',
    projectileSpeed: 380,
    spriteScale: 1,
  },
  napoleonic_cavalry: {
    type: 'napoleonic_cavalry',
    name: 'Cavalry',
    shortName: 'Cuirassier',
    role: '1812 shock cavalry (2× Bicycle speed) · 50 dmg saber charge every 1.5s · 40 HP',
    attack: 50,
    range: 34,
    health: 40,
    speed: 244,
    fireInterval: 1.5,
    burstCount: 1,
    burstDelay: 0,
    attackAnimDuration: 0.34,
    splashRadius: 0,
    retreatHpRatio: 0.25,
    minSafeRange: 0,
    radius: 18,
    projectileKind: 'bullet',
    projectileSpeed: 0,
    spriteScale: 1,
    isMelee: true,
  },
  machinegunner: {
    type: 'machinegunner',
    name: 'Machine Gunner',
    shortName: 'Heavy MG',
    role: 'Rapid 3-round burst suppression team · 1s cooldown after burst',
    attack: 9,
    range: 250,
    health: 135,
    speed: 28,
    fireInterval: 1.0,
    burstCount: 3,
    burstDelay: 0.11,
    attackAnimDuration: 0.32,
    splashRadius: 0,
    retreatHpRatio: 0.28,
    minSafeRange: 0,
    radius: 17,
    projectileKind: 'tracer',
    projectileSpeed: 620,
    spriteScale: 1,
  },
  artillery: {
    type: 'artillery',
    name: 'Artillery',
    shortName: 'Field Gun',
    role: 'Full-battlefield arcing explosive barrage (5s cooldown)',
    attack: 48,
    range: 2600,
    health: 115,
    speed: 21,
    fireInterval: 5.0,
    burstCount: 1,
    burstDelay: 0,
    attackAnimDuration: 0.52,
    splashRadius: 58,
    retreatHpRatio: 0.34,
    minSafeRange: 135,
    radius: 22,
    projectileKind: 'artillery',
    projectileSpeed: 380,
    spriteScale: 1,
  },
  tank: {
    type: 'tank',
    name: 'Early Tank',
    shortName: 'Mark I Landship',
    role: 'Heavy armored breakthrough landship (2s cooldown)',
    attack: 34,
    range: 215,
    health: 420,
    speed: 25,
    fireInterval: 2.0,
    burstCount: 1,
    burstDelay: 0,
    attackAnimDuration: 0.45,
    splashRadius: 24,
    retreatHpRatio: 0.22,
    minSafeRange: 0,
    radius: 26,
    projectileKind: 'shell',
    projectileSpeed: 420,
    spriteScale: 1,
  },
  armoured_car: {
    type: 'armoured_car',
    name: 'Armoured Car',
    shortName: 'MG Car',
    role: 'Fast as Bicycle · 3-round MG burst (1s cooldown after burst) · Targets Biplanes · 260 HP',
    attack: 9,
    range: 250,
    health: 260,
    speed: 122,
    fireInterval: 1.0,
    burstCount: 3,
    burstDelay: 0.11,
    attackAnimDuration: 0.32,
    splashRadius: 0,
    retreatHpRatio: 0.25,
    minSafeRange: 0,
    radius: 21,
    projectileKind: 'tracer',
    projectileSpeed: 620,
    spriteScale: 1,
  },
  bicycle: {
    type: 'bicycle',
    name: 'Bicycle',
    shortName: 'Cyclist',
    role: 'Entente exclusive · Super-fast pistol cyclist (0.8s cooldown)',
    exclusiveTeam: 'blue',
    attack: 22,
    range: 105,
    health: 95,
    speed: 122,
    fireInterval: 0.8,
    burstCount: 1,
    burstDelay: 0,
    attackAnimDuration: 0.28,
    splashRadius: 0,
    retreatHpRatio: 0.3,
    minSafeRange: 0,
    radius: 16,
    projectileKind: 'bullet',
    projectileSpeed: 580,
    spriteScale: 1,
  },
  stormtrooper: {
    type: 'stormtrooper',
    name: 'Stormtroopers',
    shortName: 'Stoßtruppen',
    role: 'Central Powers exclusive · Throws grenade (30) + 3-shot burst (3×10) · 2s cooldown after burst',
    exclusiveTeam: 'red',
    attack: 60,
    grenadeDamage: 30,
    burstShotDamage: 10,
    range: 185,
    health: 120,
    speed: 104,
    fireInterval: 2.0,
    burstCount: 3,
    burstDelay: 0.11,
    attackAnimDuration: 0.42,
    splashRadius: 34,
    retreatHpRatio: 0.25,
    minSafeRange: 0,
    radius: 15,
    projectileKind: 'grenade',
    projectileSpeed: 295,
    spriteScale: 1,
  },
  cavalry: {
    type: 'cavalry',
    name: 'Cavalry',
    shortName: 'Saber Charger',
    role: 'Ultra-fast shock rider (2× Bicycle speed) · 50 dmg sword melee every 1.5s · 40 HP',
    attack: 50,
    range: 34,
    health: 40,
    speed: 244,
    fireInterval: 1.5,
    burstCount: 1,
    burstDelay: 0,
    attackAnimDuration: 0.34,
    splashRadius: 0,
    retreatHpRatio: 0.25,
    minSafeRange: 0,
    radius: 18,
    projectileKind: 'bullet',
    projectileSpeed: 0,
    spriteScale: 1,
    isMelee: true,
  },
  zeppelin: {
    type: 'zeppelin',
    name: 'Zeppelin',
    shortName: 'Airship',
    role: 'Central Powers exclusive · Tank-speed flying bomber · Bombs nearby enemies (60 dmg / 3s) · 450 HP',
    exclusiveTeam: 'red',
    attack: 60,
    range: 92,
    health: 450,
    speed: 25,
    fireInterval: 3.0,
    burstCount: 1,
    burstDelay: 0,
    attackAnimDuration: 0.48,
    splashRadius: 40,
    retreatHpRatio: 0.25,
    minSafeRange: 0,
    radius: 26,
    projectileKind: 'bomb',
    projectileSpeed: 175,
    spriteScale: 1,
    isFlying: true,
  },
  biplane: {
    type: 'biplane',
    name: 'Biplane',
    shortName: 'Scout Plane',
    role: 'Fast as Cavalry · 3-round MG strafe (1s cooldown after burst) · 80 HP · Hit by MGs, Armoured Cars, Artillery, Biplanes & Zeppelins',
    attack: 9,
    range: 250,
    health: 80,
    speed: 244,
    fireInterval: 1.0,
    burstCount: 3,
    burstDelay: 0.11,
    attackAnimDuration: 0.32,
    splashRadius: 0,
    retreatHpRatio: 0.28,
    minSafeRange: 0,
    radius: 18,
    projectileKind: 'tracer',
    projectileSpeed: 620,
    spriteScale: 1,
    isFlying: true,
  },
};

export interface UnitEntity {
  id: string;
  team: Team;
  type: UnitType;
  x: number;
  y: number;
  spawnX: number;
  spawnY: number;
  facing: 1 | -1;
  hp: number;
  maxHp: number;
  state: UnitState;
  animTime: number;
  attackCooldown: number;
  cooldownDuration: number;
  attackAnimTimer: number;
  burstRemaining: number;
  burstTimer: number;
  retreatTimer: number;
  retreatCooldown: number;
  isRetreating: boolean;
  isRegenerating: boolean;
  hitFlashTimer: number;
  targetId: string | null;
  treadTimer: number;
  bayonetCharging: boolean;
}

export interface Projectile {
  id: string;
  team: Team;
  attackerType: UnitType;
  kind: 'bullet' | 'tracer' | 'shell' | 'artillery' | 'grenade' | 'bomb';
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  vx: number;
  vy: number;
  progress: number;
  duration: number;
  arcHeight: number;
  damage: number;
  splashRadius: number;
  targetId: string | null;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  endSize: number;
  alpha: number;
  color: string;
  life: number;
  maxLife: number;
  kind: 'smoke' | 'spark' | 'mud' | 'ring' | 'casing';
}

export interface CraterDecal {
  x: number;
  y: number;
  radius: number;
  alpha: number;
}

export interface TreadDecal {
  x: number;
  y: number;
  angle: number;
  alpha: number;
}

export interface BattleSummary {
  winner: Team | 'draw';
  duration: number;
  redInitial: number;
  blueInitial: number;
  redRemaining: number;
  blueRemaining: number;
  redKills: number;
  blueKills: number;
}

export interface PresetUnitPlacement {
  team: Team;
  type: UnitType;
  x: number;
  y: number;
}

export interface BattlePreset {
  id: string;
  era: EraId;
  name: string;
  units: PresetUnitPlacement[];
}

export const BATTLE_PRESETS: BattlePreset[] = [
  {
    id: 'somme',
    era: '1916',
    name: 'Somme Line',
    units: [
      // Red Army (Left)
      { team: 'red', type: 'soldier', x: 540, y: 155 },
      { team: 'red', type: 'soldier', x: 575, y: 260 },
      { team: 'red', type: 'soldier', x: 575, y: 440 },
      { team: 'red', type: 'soldier', x: 540, y: 545 },
      { team: 'red', type: 'machinegunner', x: 430, y: 240 },
      { team: 'red', type: 'machinegunner', x: 430, y: 460 },
      { team: 'red', type: 'tank', x: 485, y: 350 },
      { team: 'red', type: 'artillery', x: 175, y: 275 },
      { team: 'red', type: 'artillery', x: 175, y: 425 },

      // Blue Army (Right)
      { team: 'blue', type: 'soldier', x: 860, y: 155 },
      { team: 'blue', type: 'soldier', x: 825, y: 260 },
      { team: 'blue', type: 'soldier', x: 825, y: 440 },
      { team: 'blue', type: 'soldier', x: 860, y: 545 },
      { team: 'blue', type: 'machinegunner', x: 970, y: 240 },
      { team: 'blue', type: 'machinegunner', x: 970, y: 460 },
      { team: 'blue', type: 'tank', x: 915, y: 350 },
      { team: 'blue', type: 'artillery', x: 1225, y: 275 },
      { team: 'blue', type: 'artillery', x: 1225, y: 425 },
    ],
  },
  {
    id: 'cambrai',
    era: '1916',
    name: 'Tank Push',
    units: [
      // Red armored spearhead
      { team: 'red', type: 'tank', x: 540, y: 235 },
      { team: 'red', type: 'tank', x: 570, y: 350 },
      { team: 'red', type: 'tank', x: 540, y: 465 },
      { team: 'red', type: 'soldier', x: 440, y: 175 },
      { team: 'red', type: 'soldier', x: 440, y: 290 },
      { team: 'red', type: 'soldier', x: 440, y: 410 },
      { team: 'red', type: 'soldier', x: 440, y: 525 },
      { team: 'red', type: 'artillery', x: 170, y: 350 },

      // Blue defensive batteries & nests
      { team: 'blue', type: 'machinegunner', x: 865, y: 190 },
      { team: 'blue', type: 'machinegunner', x: 865, y: 350 },
      { team: 'blue', type: 'machinegunner', x: 865, y: 510 },
      { team: 'blue', type: 'soldier', x: 805, y: 265 },
      { team: 'blue', type: 'soldier', x: 805, y: 435 },
      { team: 'blue', type: 'tank', x: 1005, y: 350 },
      { team: 'blue', type: 'artillery', x: 1195, y: 210 },
      { team: 'blue', type: 'artillery', x: 1225, y: 350 },
      { team: 'blue', type: 'artillery', x: 1195, y: 490 },
    ],
  },
  {
    id: 'verdun',
    era: '1916',
    name: 'Barrage Duel',
    units: [
      // Red heavy artillery & infantry screen
      { team: 'red', type: 'artillery', x: 165, y: 165 },
      { team: 'red', type: 'artillery', x: 165, y: 350 },
      { team: 'red', type: 'artillery', x: 165, y: 535 },
      { team: 'red', type: 'machinegunner', x: 435, y: 260 },
      { team: 'red', type: 'machinegunner', x: 435, y: 440 },
      { team: 'red', type: 'soldier', x: 585, y: 165 },
      { team: 'red', type: 'soldier', x: 600, y: 290 },
      { team: 'red', type: 'soldier', x: 600, y: 410 },
      { team: 'red', type: 'soldier', x: 585, y: 535 },

      // Blue heavy artillery & infantry screen
      { team: 'blue', type: 'artillery', x: 1235, y: 165 },
      { team: 'blue', type: 'artillery', x: 1235, y: 350 },
      { team: 'blue', type: 'artillery', x: 1235, y: 535 },
      { team: 'blue', type: 'machinegunner', x: 965, y: 260 },
      { team: 'blue', type: 'machinegunner', x: 965, y: 440 },
      { team: 'blue', type: 'soldier', x: 815, y: 165 },
      { team: 'blue', type: 'soldier', x: 800, y: 290 },
      { team: 'blue', type: 'soldier', x: 800, y: 410 },
      { team: 'blue', type: 'soldier', x: 815, y: 535 },
    ],
  },
  {
    id: 'alps_line',
    era: '1812',
    name: 'Alpine Line',
    units: [
      // Coalition musket line, bronze battery & cavalry flanks (Left)
      { team: 'red', type: 'musket_soldier', x: 555, y: 185 },
      { team: 'red', type: 'musket_soldier', x: 568, y: 265 },
      { team: 'red', type: 'musket_soldier', x: 575, y: 350 },
      { team: 'red', type: 'musket_soldier', x: 568, y: 435 },
      { team: 'red', type: 'musket_soldier', x: 555, y: 515 },
      { team: 'red', type: 'napoleonic_cavalry', x: 475, y: 125 },
      { team: 'red', type: 'napoleonic_cavalry', x: 475, y: 575 },
      { team: 'red', type: 'napoleonic_artillery', x: 210, y: 270 },
      { team: 'red', type: 'napoleonic_artillery', x: 210, y: 430 },

      // French Empire musket line, bronze battery & cuirassier flanks (Right)
      { team: 'blue', type: 'musket_soldier', x: 845, y: 185 },
      { team: 'blue', type: 'musket_soldier', x: 832, y: 265 },
      { team: 'blue', type: 'musket_soldier', x: 825, y: 350 },
      { team: 'blue', type: 'musket_soldier', x: 832, y: 435 },
      { team: 'blue', type: 'musket_soldier', x: 845, y: 515 },
      { team: 'blue', type: 'napoleonic_cavalry', x: 925, y: 125 },
      { team: 'blue', type: 'napoleonic_cavalry', x: 925, y: 575 },
      { team: 'blue', type: 'napoleonic_artillery', x: 1190, y: 270 },
      { team: 'blue', type: 'napoleonic_artillery', x: 1190, y: 430 },
    ],
  },
  {
    id: 'alps_volley',
    era: '1812',
    name: 'Volley Ranks',
    units: [
      // Coalition twin firing ranks + cannon support
      { team: 'red', type: 'musket_soldier', x: 585, y: 190 },
      { team: 'red', type: 'musket_soldier', x: 585, y: 296 },
      { team: 'red', type: 'musket_soldier', x: 585, y: 404 },
      { team: 'red', type: 'musket_soldier', x: 585, y: 510 },
      { team: 'red', type: 'musket_soldier', x: 485, y: 245 },
      { team: 'red', type: 'musket_soldier', x: 485, y: 350 },
      { team: 'red', type: 'musket_soldier', x: 485, y: 455 },
      { team: 'red', type: 'napoleonic_artillery', x: 205, y: 350 },

      // French Empire twin firing ranks + cannon support
      { team: 'blue', type: 'musket_soldier', x: 815, y: 190 },
      { team: 'blue', type: 'musket_soldier', x: 815, y: 296 },
      { team: 'blue', type: 'musket_soldier', x: 815, y: 404 },
      { team: 'blue', type: 'musket_soldier', x: 815, y: 510 },
      { team: 'blue', type: 'musket_soldier', x: 915, y: 245 },
      { team: 'blue', type: 'musket_soldier', x: 915, y: 350 },
      { team: 'blue', type: 'musket_soldier', x: 915, y: 455 },
      { team: 'blue', type: 'napoleonic_artillery', x: 1195, y: 350 },
    ],
  },
  {
    id: 'alps_grand_battery',
    era: '1812',
    name: 'Grand Battery',
    units: [
      // Coalition grand battery + cuirassier charge
      { team: 'red', type: 'napoleonic_artillery', x: 185, y: 185 },
      { team: 'red', type: 'napoleonic_artillery', x: 185, y: 350 },
      { team: 'red', type: 'napoleonic_artillery', x: 185, y: 515 },
      { team: 'red', type: 'musket_soldier', x: 525, y: 240 },
      { team: 'red', type: 'musket_soldier', x: 525, y: 350 },
      { team: 'red', type: 'musket_soldier', x: 525, y: 460 },
      { team: 'red', type: 'napoleonic_cavalry', x: 430, y: 135 },
      { team: 'red', type: 'napoleonic_cavalry', x: 570, y: 350 },
      { team: 'red', type: 'napoleonic_cavalry', x: 430, y: 565 },

      // French Empire grand battery + cuirassier charge
      { team: 'blue', type: 'napoleonic_artillery', x: 1215, y: 185 },
      { team: 'blue', type: 'napoleonic_artillery', x: 1215, y: 350 },
      { team: 'blue', type: 'napoleonic_artillery', x: 1215, y: 515 },
      { team: 'blue', type: 'musket_soldier', x: 875, y: 240 },
      { team: 'blue', type: 'musket_soldier', x: 875, y: 350 },
      { team: 'blue', type: 'musket_soldier', x: 875, y: 460 },
      { team: 'blue', type: 'napoleonic_cavalry', x: 970, y: 135 },
      { team: 'blue', type: 'napoleonic_cavalry', x: 830, y: 350 },
      { team: 'blue', type: 'napoleonic_cavalry', x: 970, y: 565 },
    ],
  },
];
