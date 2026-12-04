export type Team = 'red' | 'blue';

export type CentralSkin = 'germany' | 'bulgaria' | 'austria';
export type EntenteSkin = 'france' | 'britain' | 'italy';
export type UnitSkin = CentralSkin | EntenteSkin;

export interface TeamSkins {
  red: CentralSkin;
  blue: EntenteSkin;
}

export const DEFAULT_SKINS: TeamSkins = {
  red: 'germany',
  blue: 'france',
};

export type MapId = 'somme' | 'ypres' | 'isonzo' | 'dorian';

export interface BattleMapSpec {
  id: MapId;
  name: string;
  effectLabel: string;
  description: string;
}

export const DEFAULT_MAP_ID: MapId = 'somme';

export const BATTLE_MAPS: BattleMapSpec[] = [
  {
    id: 'somme',
    name: 'Somme',
    effectLabel: 'Central River · 0.25× Speed',
    description:
      'A wide river cuts straight down the frontline, slowing wading ground units to 0.25× speed.',
  },
  {
    id: 'ypres',
    name: 'Ypres',
    effectLabel: 'Barren Wasteland · 1.0× Speed',
    description:
      'Shell-churned mud and scorched earth replace the grass across a grim, barren no-man’s-land.',
  },
  {
    id: 'isonzo',
    name: 'Isonzo',
    effectLabel: 'Mountain Ridge · 0.25× Speed',
    description:
      'A steep rocky mountain spine spans the center, slowing climbing ground troops to 0.25× speed.',
  },
  {
    id: 'dorian',
    name: 'Dorian',
    effectLabel: 'Central Lake · Go Around',
    description:
      'A deep lake fills the center of the battlefield, forcing ground armies to flank around the northern and southern shores.',
  },
];

export type UnitType =
  | 'soldier'
  | 'machinegunner'
  | 'artillery'
  | 'tank'
  | 'bicycle'
  | 'stormtrooper'
  | 'cavalry'
  | 'zeppelin'
  | 'biplane';

export type UnitState = 'idle' | 'moving' | 'attacking' | 'retreating';

export type GamePhase = 'SETUP' | 'BATTLE' | 'PAUSED' | 'VICTORY';

export const MAP_WIDTH = 2200;
export const MAP_HEIGHT = 1100;
export const CENTER_X = MAP_WIDTH / 2;
export const VIEW_WIDTH = 1200;
export const VIEW_HEIGHT = 600;
export const DEPLOY_MARGIN = 42;
export const FRONT_BUFFER = 26;

export type MapObstacleKind =
  | 'oak'
  | 'pine'
  | 'dead_tree'
  | 'boulder'
  | 'hedge'
  | 'ruin'
  | 'sandbag';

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
  'bicycle',
  'stormtrooper',
  'cavalry',
  'zeppelin',
  'biplane',
];

export const UNIT_SPECS: Record<UnitType, UnitSpec> = {
  soldier: {
    type: 'soldier',
    name: 'Soldier',
    shortName: 'Rifleman',
    role: 'Frontline infantry · Bayonet charges lone MGs & Artillery (2× speed & damage)',
    attack: 15,
    range: 185,
    health: 100,
    speed: 52,
    fireInterval: 0.92,
    burstCount: 1,
    burstDelay: 0,
    attackAnimDuration: 0.36,
    splashRadius: 0,
    retreatHpRatio: 0.3,
    minSafeRange: 0,
    radius: 14,
    projectileKind: 'bullet',
    projectileSpeed: 540,
    spriteScale: 1,
  },
  machinegunner: {
    type: 'machinegunner',
    name: 'Machine Gunner',
    shortName: 'Heavy MG',
    role: 'Rapid 3-round burst suppression team',
    attack: 9,
    range: 250,
    health: 135,
    speed: 28,
    fireInterval: 0.98,
    burstCount: 3,
    burstDelay: 0.11,
    attackAnimDuration: 0.48,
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
    role: 'Full-battlefield arcing explosive barrage (7.5s reload)',
    attack: 48,
    range: 2600,
    health: 115,
    speed: 21,
    fireInterval: 7.5,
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
    role: 'Heavy armored breakthrough landship',
    attack: 34,
    range: 215,
    health: 420,
    speed: 25,
    fireInterval: 1.65,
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
  bicycle: {
    type: 'bicycle',
    name: 'Bicycle',
    shortName: 'Cyclist',
    role: 'Entente exclusive · Super-fast pistol cyclist',
    exclusiveTeam: 'blue',
    attack: 22,
    range: 105,
    health: 95,
    speed: 122,
    fireInterval: 0.72,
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
    role: 'Central Powers exclusive · Assault speed · Throws grenade (30) + 3-shot burst (3×10) = 60 dmg',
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
    attackAnimDuration: 0.68,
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
    role: 'Fast as Cavalry · 3-round MG strafe · 80 HP · Hit by MGs, Artillery, Biplanes & Zeppelins',
    attack: 9,
    range: 250,
    health: 80,
    speed: 244,
    fireInterval: 0.98,
    burstCount: 3,
    burstDelay: 0.11,
    attackAnimDuration: 0.48,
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
  name: string;
  units: PresetUnitPlacement[];
}

export const BATTLE_PRESETS: BattlePreset[] = [
  {
    id: 'somme',
    name: 'Somme Line',
    units: [
      // Red Army (Left)
      { team: 'red', type: 'soldier', x: 850, y: 245 },
      { team: 'red', type: 'soldier', x: 895, y: 405 },
      { team: 'red', type: 'soldier', x: 895, y: 695 },
      { team: 'red', type: 'soldier', x: 850, y: 855 },
      { team: 'red', type: 'machinegunner', x: 675, y: 375 },
      { team: 'red', type: 'machinegunner', x: 675, y: 725 },
      { team: 'red', type: 'tank', x: 760, y: 550 },
      { team: 'red', type: 'artillery', x: 280, y: 430 },
      { team: 'red', type: 'artillery', x: 280, y: 670 },

      // Blue Army (Right)
      { team: 'blue', type: 'soldier', x: 1350, y: 245 },
      { team: 'blue', type: 'soldier', x: 1305, y: 405 },
      { team: 'blue', type: 'soldier', x: 1305, y: 695 },
      { team: 'blue', type: 'soldier', x: 1350, y: 855 },
      { team: 'blue', type: 'machinegunner', x: 1525, y: 375 },
      { team: 'blue', type: 'machinegunner', x: 1525, y: 725 },
      { team: 'blue', type: 'tank', x: 1440, y: 550 },
      { team: 'blue', type: 'artillery', x: 1920, y: 430 },
      { team: 'blue', type: 'artillery', x: 1920, y: 670 },
    ],
  },
  {
    id: 'cambrai',
    name: 'Tank Push',
    units: [
      // Red armored spearhead
      { team: 'red', type: 'tank', x: 850, y: 365 },
      { team: 'red', type: 'tank', x: 890, y: 550 },
      { team: 'red', type: 'tank', x: 850, y: 735 },
      { team: 'red', type: 'soldier', x: 695, y: 270 },
      { team: 'red', type: 'soldier', x: 695, y: 460 },
      { team: 'red', type: 'soldier', x: 695, y: 640 },
      { team: 'red', type: 'soldier', x: 695, y: 830 },
      { team: 'red', type: 'artillery', x: 265, y: 550 },

      // Blue defensive batteries & nests
      { team: 'blue', type: 'machinegunner', x: 1355, y: 295 },
      { team: 'blue', type: 'machinegunner', x: 1355, y: 550 },
      { team: 'blue', type: 'machinegunner', x: 1355, y: 805 },
      { team: 'blue', type: 'soldier', x: 1265, y: 415 },
      { team: 'blue', type: 'soldier', x: 1265, y: 685 },
      { team: 'blue', type: 'tank', x: 1580, y: 550 },
      { team: 'blue', type: 'artillery', x: 1875, y: 330 },
      { team: 'blue', type: 'artillery', x: 1925, y: 550 },
      { team: 'blue', type: 'artillery', x: 1875, y: 770 },
    ],
  },
  {
    id: 'verdun',
    name: 'Barrage Duel',
    units: [
      // Red heavy artillery & infantry screen
      { team: 'red', type: 'artillery', x: 255, y: 255 },
      { team: 'red', type: 'artillery', x: 255, y: 550 },
      { team: 'red', type: 'artillery', x: 255, y: 845 },
      { team: 'red', type: 'machinegunner', x: 685, y: 405 },
      { team: 'red', type: 'machinegunner', x: 685, y: 695 },
      { team: 'red', type: 'soldier', x: 925, y: 260 },
      { team: 'red', type: 'soldier', x: 945, y: 455 },
      { team: 'red', type: 'soldier', x: 945, y: 645 },
      { team: 'red', type: 'soldier', x: 925, y: 840 },

      // Blue heavy artillery & infantry screen
      { team: 'blue', type: 'artillery', x: 1945, y: 255 },
      { team: 'blue', type: 'artillery', x: 1945, y: 550 },
      { team: 'blue', type: 'artillery', x: 1945, y: 845 },
      { team: 'blue', type: 'machinegunner', x: 1515, y: 405 },
      { team: 'blue', type: 'machinegunner', x: 1515, y: 695 },
      { team: 'blue', type: 'soldier', x: 1275, y: 260 },
      { team: 'blue', type: 'soldier', x: 1255, y: 455 },
      { team: 'blue', type: 'soldier', x: 1255, y: 645 },
      { team: 'blue', type: 'soldier', x: 1275, y: 840 },
    ],
  },
];
