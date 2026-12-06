import {
  LAKE_CY,
  LAKE_RY,
  getSteeredDirection,
  getTerrainSpeedMultiplier,
  isInSommeRiver,
  isOnIsonzoMountain,
  isPointInLake,
  pushOutOfLake,
  resolveObstacleCollisions,
} from './maps';
import { SoundKind } from './sound';
import {
  BattlePreset,
  BattleSummary,
  CENTER_X,
  CraterDecal,
  DEFAULT_MAP_ID,
  DEPLOY_MARGIN,
  FRONT_BUFFER,
  MAP_HEIGHT,
  MAP_WIDTH,
  MapId,
  Particle,
  Projectile,
  Team,
  TreadDecal,
  UNIT_SPECS,
  UnitEntity,
  UnitType,
} from './types';

let idCounter = 1;
function nextId(prefix: string): string {
  idCounter += 1;
  return `${prefix}_${idCounter}`;
}

export function canUnitAttack(attacker: UnitType, target: UnitType): boolean {
  if (target === 'biplane') {
    return (
      attacker === 'machinegunner' ||
      attacker === 'armoured_car' ||
      attacker === 'artillery' ||
      attacker === 'napoleonic_artillery' ||
      attacker === 'biplane' ||
      attacker === 'zeppelin'
    );
  }
  return true;
}

export interface SimulationWorld {
  mapId: MapId;
  units: UnitEntity[];
  projectiles: Projectile[];
  particles: Particle[];
  craters: CraterDecal[];
  treads: TreadDecal[];
  elapsed: number;
  redInitial: number;
  blueInitial: number;
  redKills: number;
  blueKills: number;
  screenShake: number;
  redBayonetTriggered: boolean;
  blueBayonetTriggered: boolean;
}

export function createEmptyWorld(mapId: MapId = DEFAULT_MAP_ID): SimulationWorld {
  return {
    mapId,
    units: [],
    projectiles: [],
    particles: [],
    craters: [],
    treads: [],
    elapsed: 0,
    redInitial: 0,
    blueInitial: 0,
    redKills: 0,
    blueKills: 0,
    screenShake: 0,
    redBayonetTriggered: false,
    blueBayonetTriggered: false,
  };
}

export function clampPlacementToTeam(
  team: Team,
  x: number,
  y: number
): { x: number; y: number } {
  const minX = team === 'red' ? DEPLOY_MARGIN : CENTER_X + FRONT_BUFFER;
  const maxX = team === 'red' ? CENTER_X - FRONT_BUFFER : MAP_WIDTH - DEPLOY_MARGIN;
  const clampedX = Math.max(minX, Math.min(maxX, x));
  const clampedY = Math.max(DEPLOY_MARGIN, Math.min(MAP_HEIGHT - DEPLOY_MARGIN, y));
  return { x: clampedX, y: clampedY };
}

export function createUnit(
  team: Team,
  type: UnitType,
  rawX: number,
  rawY: number
): UnitEntity {
  const spec = UNIT_SPECS[type];
  const { x, y } = clampPlacementToTeam(team, rawX, rawY);
  return {
    id: nextId('u'),
    team,
    type,
    x,
    y,
    spawnX: x,
    spawnY: y,
    facing: team === 'red' ? 1 : -1,
    hp: spec.health,
    maxHp: spec.health,
    state: 'idle',
    animTime: Math.random() * 4,
    attackCooldown: 0.1 + Math.random() * 0.25,
    cooldownDuration: 0,
    attackAnimTimer: 0,
    burstRemaining: 0,
    burstTimer: 0,
    retreatTimer: 0,
    retreatCooldown: 0,
    isRetreating: false,
    isRegenerating: false,
    hitFlashTimer: 0,
    targetId: null,
    treadTimer: 0,
    bayonetCharging: false,
  };
}

function sanitizeUnitPositionForMap(
  mapId: MapId,
  team: Team,
  type: UnitType,
  rawX: number,
  rawY: number
): { x: number; y: number } {
  let { x, y } = clampPlacementToTeam(team, rawX, rawY);
  const spec = UNIT_SPECS[type];
  if (!spec.isFlying) {
    if (mapId === 'dorian' && isPointInLake(x, y, spec.radius + 4)) {
      const pushed = pushOutOfLake(x, y, spec.radius + 6);
      const clamped = clampPlacementToTeam(team, pushed.x, pushed.y);
      x = clamped.x;
      y = clamped.y;
      if (isPointInLake(x, y, spec.radius + 4)) {
        const aboveY = Math.max(DEPLOY_MARGIN, LAKE_CY - LAKE_RY - spec.radius - 14);
        const belowY = Math.min(MAP_HEIGHT - DEPLOY_MARGIN, LAKE_CY + LAKE_RY + spec.radius + 14);
        y = y <= LAKE_CY ? aboveY : belowY;
      }
    }
    const resolved = resolveObstacleCollisions(mapId, x, y, spec.radius + 2, false);
    const clampedAfter = clampPlacementToTeam(team, resolved.x, resolved.y);
    x = clampedAfter.x;
    y = clampedAfter.y;
  }
  return { x, y };
}

export function loadPresetIntoWorld(
  preset: BattlePreset,
  mapId: MapId = DEFAULT_MAP_ID
): SimulationWorld {
  const world = createEmptyWorld(mapId);
  for (const item of preset.units) {
    const pos = sanitizeUnitPositionForMap(mapId, item.team, item.type, item.x, item.y);
    world.units.push(createUnit(item.team, item.type, pos.x, pos.y));
  }
  return world;
}

export function snapshotInitialCounts(world: SimulationWorld) {
  world.redInitial = world.units.filter((u) => u.team === 'red').length;
  world.blueInitial = world.units.filter((u) => u.team === 'blue').length;
  world.redKills = 0;
  world.blueKills = 0;
  world.elapsed = 0;
  world.projectiles = [];
  world.particles = [];
  world.craters = [];
  world.treads = [];
  world.screenShake = 0;
  world.redBayonetTriggered = false;
  world.blueBayonetTriggered = false;
  for (const u of world.units) {
    u.spawnX = u.x;
    u.spawnY = u.y;
    u.hp = u.maxHp;
    u.state = 'idle';
    u.retreatTimer = 0;
    u.retreatCooldown = 0;
    u.isRetreating = false;
    u.isRegenerating = false;
    u.attackAnimTimer = 0;
    u.burstRemaining = 0;
    u.attackCooldown = 0.08 + Math.random() * 0.2;
    u.cooldownDuration = 0;
    u.facing = u.team === 'red' ? 1 : -1;
    u.bayonetCharging = false;
  }
}

export function restoreFormation(
  savedUnits: Array<{ team: Team; type: UnitType; x: number; y: number }>,
  mapId: MapId = DEFAULT_MAP_ID
): SimulationWorld {
  const world = createEmptyWorld(mapId);
  for (const item of savedUnits) {
    const pos = sanitizeUnitPositionForMap(mapId, item.team, item.type, item.x, item.y);
    world.units.push(createUnit(item.team, item.type, pos.x, pos.y));
  }
  return world;
}

function spawnParticles(
  world: SimulationWorld,
  x: number,
  y: number,
  count: number,
  options: {
    kind: Particle['kind'];
    color: string;
    speedMin: number;
    speedMax: number;
    sizeMin: number;
    sizeMax: number;
    endSizeScale?: number;
    lifeMin: number;
    lifeMax: number;
    alpha?: number;
  }
) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed =
      options.speedMin + Math.random() * (options.speedMax - options.speedMin);
    const size =
      options.sizeMin + Math.random() * (options.sizeMax - options.sizeMin);
    const maxLife =
      options.lifeMin + Math.random() * (options.lifeMax - options.lifeMin);
    world.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size,
      endSize: size * (options.endSizeScale ?? 1.8),
      alpha: options.alpha ?? 0.8,
      color: options.color,
      life: 0,
      maxLife,
      kind: options.kind,
    });
  }
}

function spawnExplosion(
  world: SimulationWorld,
  x: number,
  y: number,
  radius: number,
  big: boolean
) {
  // Shockwave ring
  world.particles.push({
    x,
    y,
    vx: 0,
    vy: 0,
    size: 6,
    endSize: radius * 1.25,
    alpha: big ? 0.72 : 0.5,
    color: big ? '#FFB347' : '#FFD382',
    life: 0,
    maxLife: big ? 0.36 : 0.24,
    kind: 'ring',
  });

  // Fireball sparks
  spawnParticles(world, x, y, big ? 14 : 7, {
    kind: 'spark',
    color: '#FF922B',
    speedMin: 25,
    speedMax: big ? 145 : 80,
    sizeMin: big ? 3 : 2,
    sizeMax: big ? 6 : 4,
    endSizeScale: 0.2,
    lifeMin: 0.18,
    lifeMax: big ? 0.42 : 0.28,
    alpha: 0.95,
  });

  // Mud & dirt plume
  spawnParticles(world, x, y, big ? 12 : 5, {
    kind: 'mud',
    color: '#3D3126',
    speedMin: 18,
    speedMax: big ? 95 : 55,
    sizeMin: 2.5,
    sizeMax: big ? 5.5 : 3.5,
    endSizeScale: 0.6,
    lifeMin: 0.3,
    lifeMax: 0.6,
    alpha: 0.85,
  });

  // Smoke cloud
  spawnParticles(world, x, y, big ? 8 : 4, {
    kind: 'smoke',
    color: '#736E67',
    speedMin: 8,
    speedMax: big ? 38 : 22,
    sizeMin: big ? 7 : 4,
    sizeMax: big ? 14 : 8,
    endSizeScale: 2.1,
    lifeMin: 0.45,
    lifeMax: big ? 1.05 : 0.65,
    alpha: 0.55,
  });

  if (big) {
    world.craters.push({
      x,
      y,
      radius: 16 + Math.random() * 11,
      alpha: 0.65,
    });
    if (world.craters.length > 48) {
      world.craters.shift();
    }
    world.screenShake = Math.min(9, world.screenShake + 5);
  }
}

function fireProjectile(
  world: SimulationWorld,
  shooter: UnitEntity,
  target: UnitEntity,
  onSound: (kind: SoundKind) => void,
  overrideKind?: Projectile['kind'],
  overrideDamage?: number
) {
  const spec = UNIT_SPECS[shooter.type];
  const kind = overrideKind ?? spec.projectileKind;
  const isGrenade = kind === 'grenade';
  const isBomb = kind === 'bomb';
  const damage = overrideDamage ?? (isGrenade ? spec.grenadeDamage ?? spec.attack : spec.attack);
  const projectileSpeed = overrideKind === 'bullet' ? 580 : spec.projectileSpeed;
  const splashRadius = overrideKind === 'bullet' ? 0 : spec.splashRadius;

  const muzzleOffsetX =
    isBomb
      ? 0
      : isGrenade
      ? 14
      : shooter.type === 'artillery' || shooter.type === 'napoleonic_artillery'
      ? 22
      : shooter.type === 'tank'
      ? 24
      : shooter.type === 'armoured_car'
      ? 21
      : shooter.type === 'machinegunner'
      ? 22
      : shooter.type === 'biplane'
      ? 20
      : shooter.type === 'bicycle'
      ? 18
      : shooter.type === 'musket_soldier'
      ? 22
      : 19;
  const muzzleOffsetY =
    isBomb
      ? 0
      : isGrenade
      ? -9
      : shooter.type === 'artillery' || shooter.type === 'napoleonic_artillery'
      ? -6
      : shooter.type === 'tank'
      ? 0
      : shooter.type === 'armoured_car'
      ? -10
      : shooter.type === 'machinegunner'
      ? -2
      : shooter.type === 'biplane'
      ? -11
      : shooter.type === 'bicycle'
      ? -7
      : shooter.type === 'musket_soldier'
      ? -5
      : -4;

  const startX = shooter.x + shooter.facing * muzzleOffsetX;
  const startY = shooter.y + muzzleOffsetY;

  // Slight realistic dispersion
  const spread =
    shooter.type === 'artillery' || shooter.type === 'napoleonic_artillery'
      ? 26
      : isBomb
      ? 10
      : isGrenade
      ? 10
      : shooter.type === 'machinegunner' ||
        shooter.type === 'armoured_car' ||
        shooter.type === 'biplane'
      ? 16
      : shooter.type === 'tank'
      ? 12
      : shooter.type === 'musket_soldier'
      ? 11
      : shooter.type === 'bicycle'
      ? 10
      : 8;
  const tx = target.x + (Math.random() - 0.5) * spread;
  const ty = target.y + (Math.random() - 0.5) * spread;
  const dx = tx - startX;
  const dy = ty - startY;
  const dist = Math.hypot(dx, dy) || 1;
  const duration = isBomb
    ? Math.max(0.32, dist / projectileSpeed)
    : Math.max(0.14, dist / projectileSpeed);

  world.projectiles.push({
    id: nextId('p'),
    team: shooter.team,
    attackerType: shooter.type,
    kind,
    x: startX,
    y: startY,
    prevX: startX,
    prevY: startY,
    startX,
    startY,
    targetX: tx,
    targetY: ty,
    vx: (dx / dist) * projectileSpeed,
    vy: (dy / dist) * projectileSpeed,
    progress: 0,
    duration,
    arcHeight:
      kind === 'artillery'
        ? Math.min(185, 52 + dist * 0.2)
        : isGrenade
        ? Math.min(64, 22 + dist * 0.18)
        : isBomb
        ? 30
        : 0,
    damage,
    splashRadius,
    targetId: target.id,
  });

  if (!isGrenade && !isBomb) {
    // Muzzle smoke wisp (extra thick white black-powder cloud for 1812 muskets & cannons)
    const isMusket = shooter.type === 'musket_soldier';
    const isNapoleonicCannon = shooter.type === 'napoleonic_artillery';
    const isBlackPowder = isMusket || isNapoleonicCannon;
    spawnParticles(
      world,
      startX,
      startY,
      isNapoleonicCannon ? 9 : shooter.type === 'artillery' ? 5 : isMusket ? 6 : 2,
      {
        kind: 'smoke',
        color: isBlackPowder ? '#ECECE6' : '#D5D0C5',
        speedMin: 12,
        speedMax: isNapoleonicCannon ? 60 : isMusket ? 52 : 42,
        sizeMin: isNapoleonicCannon ? 6 : shooter.type === 'artillery' ? 5 : isMusket ? 4 : 2.5,
        sizeMax: isNapoleonicCannon ? 11.5 : shooter.type === 'artillery' ? 9 : isMusket ? 7.5 : 4.5,
        endSizeScale: isBlackPowder ? 2.3 : 1.9,
        lifeMin: isNapoleonicCannon ? 0.45 : isMusket ? 0.35 : 0.22,
        lifeMax: isNapoleonicCannon ? 1.05 : isMusket ? 0.78 : 0.45,
        alpha: isBlackPowder ? 0.68 : 0.5,
      }
    );
  }

  if (isBomb) onSound('bomb_drop');
  else if (isGrenade) onSound('grenade_throw');
  else if (shooter.type === 'musket_soldier') onSound('musket');
  else if (shooter.type === 'soldier' || shooter.type === 'stormtrooper') onSound('rifle');
  else if (shooter.type === 'bicycle') onSound('pistol');
  else if (
    shooter.type === 'machinegunner' ||
    shooter.type === 'armoured_car' ||
    shooter.type === 'biplane'
  )
    onSound('mg');
  else if (shooter.type === 'artillery' || shooter.type === 'napoleonic_artillery')
    onSound('artillery_fire');
  else if (shooter.type === 'tank') onSound('tank_fire');
}

function applyDamage(
  world: SimulationWorld,
  unit: UnitEntity,
  amount: number
) {
  unit.hp -= amount;
  unit.hitFlashTimer = 0.14;
}

export function stepSimulation(
  world: SimulationWorld,
  dt: number,
  onSound: (kind: SoundKind) => void
): BattleSummary | null {
  world.elapsed += dt;
  world.screenShake = Math.max(0, world.screenShake - dt * 20);

  // Partition living units by team
  const redUnits: UnitEntity[] = [];
  const blueUnits: UnitEntity[] = [];
  for (const u of world.units) {
    if (u.hp > 0) {
      if (u.team === 'red') redUnits.push(u);
      else blueUnits.push(u);
    }
  }

  // Bayonet Charge condition: enemy has ONLY Machine Gunners and/or Artillery left
  // (zero enemy Soldiers and zero enemy Tanks remaining).
  const redCanBayonetCharge =
    blueUnits.length > 0 &&
    blueUnits.every(
      (e) => e.type === 'machinegunner' || e.type === 'artillery'
    );
  const blueCanBayonetCharge =
    redUnits.length > 0 &&
    redUnits.every(
      (e) => e.type === 'machinegunner' || e.type === 'artillery'
    );

  if (
    redCanBayonetCharge &&
    !world.redBayonetTriggered &&
    redUnits.some((u) => u.type === 'soldier')
  ) {
    world.redBayonetTriggered = true;
    onSound('bayonet_charge');
  }
  if (
    blueCanBayonetCharge &&
    !world.blueBayonetTriggered &&
    blueUnits.some((u) => u.type === 'soldier')
  ) {
    world.blueBayonetTriggered = true;
    onSound('bayonet_charge');
  }

  // Update each unit
  for (const u of world.units) {
    if (u.hp <= 0) continue;

    const spec = UNIT_SPECS[u.type];
    u.animTime += dt;
    if (u.burstRemaining === 0) {
      u.attackCooldown = Math.max(0, u.attackCooldown - dt);
      if (u.attackCooldown <= 0) {
        u.cooldownDuration = 0;
      }
    }
    u.attackAnimTimer = Math.max(0, u.attackAnimTimer - dt);
    u.retreatCooldown = Math.max(0, u.retreatCooldown - dt);
    u.hitFlashTimer = Math.max(0, u.hitFlashTimer - dt);

    const enemies = u.team === 'red' ? blueUnits : redUnits;
    if (enemies.length === 0) {
      u.state = 'idle';
      u.targetId = null;
      u.bayonetCharging = false;
      u.isRetreating = false;
      u.isRegenerating = false;
      continue;
    }

    // Activate bayonet charge mode for Soldiers when enemy has only MGs/Artillery left
    // (if already retreating to heal, finish healing first before charging back in)
    const shouldBayonetCharge =
      u.type === 'soldier' &&
      !u.isRetreating &&
      (u.team === 'red' ? redCanBayonetCharge : blueCanBayonetCharge);
    u.bayonetCharging = shouldBayonetCharge;

    // Acquire nearest attackable enemy (Biplanes can only be targeted by Machine Gunners & Artillery)
    let nearest: UnitEntity | null = null;
    let nearestDist = Infinity;
    for (const e of enemies) {
      if (!canUnitAttack(u.type, e.type)) continue;
      const d = Math.hypot(e.x - u.x, e.y - u.y);
      if (d < nearestDist) {
        nearestDist = d;
        nearest = e;
      }
    }

    if (!nearest) {
      u.state = 'idle';
      u.targetId = null;
      u.bayonetCharging = false;
      u.burstRemaining = 0;
      continue;
    }
    u.targetId = nearest.id;

    // Evaluate tactical retreat trigger (bayonet-charging soldiers press forward fearlessly)
    const homeEdgeX =
      u.team === 'red' ? DEPLOY_MARGIN + 12 : MAP_WIDTH - DEPLOY_MARGIN - 12;
    const distToHomeEdge = Math.abs(u.x - homeEdgeX);
    const lowHp = u.hp / u.maxHp <= spec.retreatHpRatio;
    const crowdedArtillery =
      spec.minSafeRange > 0 && nearestDist < spec.minSafeRange && distToHomeEdge > 24;

    if (
      !u.bayonetCharging &&
      !u.isRetreating &&
      u.retreatCooldown <= 0 &&
      (lowHp || crowdedArtillery)
    ) {
      u.isRetreating = true;
      u.isRegenerating = false;
      u.burstRemaining = 0;
    }

    // 1. RETREATING TO BACK OF SIDE & REGENERATING 5 HP/SEC UNTIL FULL HP
    if (u.isRetreating) {
      const reachedBack = Math.abs(u.x - homeEdgeX) <= 6;

      if (!reachedBack) {
        // Sprint all the way back to own side's rear line
        u.state = 'retreating';
        u.isRegenerating = false;
        u.facing = u.team === 'red' ? 1 : -1;

        const sideBias = u.id.charCodeAt(u.id.length - 1) % 2 === 0 ? 1 : -1;
        const steered = getSteeredDirection(
          world.mapId,
          u.x,
          u.y,
          homeEdgeX,
          u.y + (u.y >= nearest.y ? 26 : -26),
          spec.radius,
          Boolean(spec.isFlying),
          sideBias
        );
        const retreatSpeedMult =
          u.type === 'tank' ||
          u.type === 'artillery' ||
          u.type === 'napoleonic_artillery' ||
          u.type === 'zeppelin'
            ? 0.92
            : 1.18;
        const terrainMult = getTerrainSpeedMultiplier(
          world.mapId,
          u.x,
          u.y,
          Boolean(spec.isFlying)
        );
        const effRetreatSpeed = spec.speed * retreatSpeedMult * terrainMult;

        const nextX = u.x + steered.vx * effRetreatSpeed * dt;
        const nextY = u.y + steered.vy * effRetreatSpeed * dt;
        const dirToBackX = homeEdgeX > u.x ? 1 : -1;
        // Clamp cleanly onto homeEdgeX so we never overshoot back and forth
        if (
          (dirToBackX < 0 && nextX <= homeEdgeX) ||
          (dirToBackX > 0 && nextX >= homeEdgeX)
        ) {
          u.x = homeEdgeX;
        } else {
          u.x = nextX;
        }
        u.y = nextY;
        const resolvedRetreat = resolveObstacleCollisions(
          world.mapId,
          u.x,
          u.y,
          spec.radius,
          Boolean(spec.isFlying)
        );
        u.x = resolvedRetreat.x;
        u.y = resolvedRetreat.y;

        // Dust / splash / alpine snow kickup while retreating (ground units only)
        if (!spec.isFlying && Math.random() < dt * 7) {
          const inRiver = world.mapId === 'somme' && isInSommeRiver(u.x, u.y);
          spawnParticles(world, u.x, u.y + 11, 1, {
            kind: 'smoke',
            color: inRiver
              ? '#B8DCF2'
              : world.mapId === 'alps'
              ? '#DCE3EA'
              : u.type === 'tank' || u.type === 'armoured_car'
              ? '#363432'
              : world.mapId === 'ypres'
              ? '#5E4B3B'
              : '#7D6E59',
            speedMin: 6,
            speedMax: 20,
            sizeMin: 2.5,
            sizeMax: 5,
            endSizeScale: 1.7,
            lifeMin: 0.25,
            lifeMax: 0.45,
            alpha: 0.45,
          });
        }
        continue;
      }

      // Reached the back of own side: hold position and regenerate 5 HP/sec until full HP
      u.x = homeEdgeX;
      u.facing = u.team === 'red' ? 1 : -1;

      if (u.hp < u.maxHp) {
        u.isRegenerating = true;
        u.state = 'idle';
        u.hp = Math.min(u.maxHp, u.hp + 5 * dt);

        // Gentle upward green healing motes while regenerating
        if (Math.random() < dt * 3.2) {
          world.particles.push({
            x: u.x + (Math.random() - 0.5) * 16,
            y: u.y + 4,
            vx: (Math.random() - 0.5) * 6,
            vy: -18 - Math.random() * 14,
            size: 2.2,
            endSize: 1.0,
            alpha: 0.85,
            color: '#4ADE80',
            life: 0,
            maxLife: 0.55,
            kind: 'spark',
          });
        }

        if (u.hp < u.maxHp) {
          continue;
        }
      }

      // Back at full HP — rally and rejoin the advance!
      u.hp = u.maxHp;
      u.isRetreating = false;
      u.isRegenerating = false;
      u.retreatCooldown = 4.0;
    }

    // Handle active burst fire rounds (Machine Gunner, Biplane & Stormtrooper post-grenade 3-shot burst)
    if (u.burstRemaining > 0) {
      u.burstTimer -= dt;
      u.facing = nearest.x >= u.x ? 1 : -1;
      if (u.burstTimer <= 0) {
        if (u.type === 'stormtrooper') {
          fireProjectile(
            world,
            u,
            nearest,
            onSound,
            'bullet',
            spec.burstShotDamage ?? 10
          );
        } else {
          fireProjectile(world, u, nearest, onSound);
        }
        u.burstRemaining -= 1;
        u.burstTimer = spec.burstDelay;
        u.attackAnimTimer = Math.max(u.attackAnimTimer, spec.attackAnimDuration);
        if (u.burstRemaining === 0) {
          // Cooldown begins cleanly AFTER the 3-round burst completes
          const cd = spec.fireInterval * (0.95 + Math.random() * 0.1);
          u.attackCooldown = cd;
          u.cooldownDuration = cd;
        }
      }
    }

    // 2. ATTACKING / RELOADING / IN RANGE (Melee distance for Bayonet Charge & Cavalry)
    const meleeRange = spec.radius + UNIT_SPECS[nearest.type].radius + 10;
    const effectiveRange =
      u.bayonetCharging || spec.isMelee ? meleeRange : spec.range;

    if (nearestDist <= effectiveRange) {
      u.facing = nearest.x >= u.x ? 1 : -1;
      if (u.attackCooldown <= 0 && u.burstRemaining === 0) {
        if (u.bayonetCharging || spec.isMelee) {
          // Melee strike: Bayonet Charge (2× Soldier dmg) or Cavalry Saber Slash
          const dmg = u.bayonetCharging ? spec.attack * 2 : spec.attack;
          applyDamage(world, nearest, dmg);
          onSound(
            u.type === 'cavalry' || u.type === 'napoleonic_cavalry'
              ? 'sword'
              : 'bayonet'
          );
          const midX = (u.x + nearest.x) * 0.5;
          const midY = (u.y + nearest.y) * 0.5;
          spawnParticles(world, midX, midY, 6, {
            kind: 'spark',
            color: '#F4F7FA',
            speedMin: 28,
            speedMax: 95,
            sizeMin: 1.8,
            sizeMax: 3.4,
            endSizeScale: 0.15,
            lifeMin: 0.12,
            lifeMax: 0.24,
            alpha: 0.95,
          });
          const cd = spec.fireInterval * (0.94 + Math.random() * 0.12);
          u.attackCooldown = cd;
          u.cooldownDuration = cd;
          u.attackAnimTimer = spec.attackAnimDuration;
        } else if (u.type === 'stormtrooper') {
          // Stormtrooper combo: throw stick grenade (30 dmg), then fire 3-round burst (3x10 = 30 dmg) = 60 total dmg
          fireProjectile(world, u, nearest, onSound, 'grenade', spec.grenadeDamage ?? 30);
          u.attackCooldown = spec.fireInterval;
          u.cooldownDuration = 0;
          u.attackAnimTimer = spec.attackAnimDuration;
          u.burstRemaining = spec.burstCount;
          u.burstTimer = 0.24;
        } else {
          fireProjectile(world, u, nearest, onSound);
          u.attackAnimTimer = spec.attackAnimDuration;
          if (spec.burstCount > 1) {
            u.attackCooldown = spec.fireInterval;
            u.cooldownDuration = 0;
            u.burstRemaining = spec.burstCount - 1;
            u.burstTimer = spec.burstDelay;
          } else {
            const cd = spec.fireInterval * (0.94 + Math.random() * 0.12);
            u.attackCooldown = cd;
            u.cooldownDuration = cd;
          }
        }
      }
      if (u.attackAnimTimer > 0 || u.burstRemaining > 0) {
        u.state = 'attacking';
      } else if (!u.bayonetCharging && u.attackCooldown > 0 && u.cooldownDuration > 0) {
        u.state = 'reloading';
      } else {
        u.state = 'idle';
      }
    } else {
      // 3. MOVING TOWARD TARGET (2x sprint speed during Bayonet Charge, 0.25x in Somme river / Isonzo mountain, steered around Lake Dorian)
      u.state = 'moving';
      const dx = nearest.x - u.x;
      const dy = nearest.y - u.y;
      const sideBias = u.id.charCodeAt(u.id.length - 1) % 2 === 0 ? 1 : -1;
      const steered = getSteeredDirection(
        world.mapId,
        u.x,
        u.y,
        nearest.x,
        nearest.y,
        spec.radius,
        Boolean(spec.isFlying),
        sideBias
      );
      let vx = steered.vx;
      let vy = steered.vy;

      // Friendly separation force (ground units separate from ground units; flying units fly over ground troops)
      const friendlies = u.team === 'red' ? redUnits : blueUnits;
      let sepX = 0;
      let sepY = 0;
      for (const f of friendlies) {
        if (f.id === u.id) continue;
        if (Boolean(spec.isFlying) !== Boolean(UNIT_SPECS[f.type].isFlying)) continue;
        const sdx = u.x - f.x;
        const sdy = u.y - f.y;
        const sd = Math.hypot(sdx, sdy);
        const minSpace = spec.radius + UNIT_SPECS[f.type].radius + (u.bayonetCharging ? 2 : 8);
        if (sd > 0.01 && sd < minSpace) {
          const push = (minSpace - sd) / minSpace;
          sepX += (sdx / sd) * push * 1.4;
          sepY += (sdy / sd) * push * 1.4;
        }
      }

      vx += sepX;
      vy += sepY;
      const vLen = Math.hypot(vx, vy) || 1;
      const terrainMult = getTerrainSpeedMultiplier(
        world.mapId,
        u.x,
        u.y,
        Boolean(spec.isFlying)
      );
      const baseMoveSpeed = u.bayonetCharging ? spec.speed * 2 : spec.speed;
      const moveSpeed = baseMoveSpeed * terrainMult;
      u.x += (vx / vLen) * moveSpeed * dt;
      u.y += (vy / vLen) * moveSpeed * dt;

      const resolvedMove = resolveObstacleCollisions(
        world.mapId,
        u.x,
        u.y,
        spec.radius,
        Boolean(spec.isFlying)
      );
      u.x = resolvedMove.x;
      u.y = resolvedMove.y;
      u.facing = Math.abs(vx) > 0.08 ? (vx >= 0 ? 1 : -1) : dx >= 0 ? 1 : -1;

      // Energetic turf dust / water splash / alpine snow puffs while advancing
      const inRiver = !spec.isFlying && world.mapId === 'somme' && isInSommeRiver(u.x, u.y);
      const onMountain =
        !spec.isFlying &&
        ((world.mapId === 'isonzo' && isOnIsonzoMountain(u.x, u.y)) ||
          world.mapId === 'alps');
      if (
        (u.bayonetCharging ||
          u.type === 'armoured_car' ||
          u.type === 'bicycle' ||
          u.type === 'stormtrooper' ||
          u.type === 'cavalry' ||
          u.type === 'napoleonic_cavalry' ||
          inRiver ||
          world.mapId === 'alps') &&
        Math.random() <
          dt *
            (inRiver
              ? 8
              : u.type === 'cavalry' || u.type === 'napoleonic_cavalry'
              ? 14
              : world.mapId === 'alps'
              ? 3.5
              : 10)
      ) {
        spawnParticles(
          world,
          u.x -
            u.facing *
              (u.type === 'armoured_car' ||
              u.type === 'bicycle' ||
              u.type === 'cavalry' ||
              u.type === 'napoleonic_cavalry'
                ? 14
                : 6),
          u.y + 12,
          1,
          {
            kind: 'smoke',
            color: inRiver
              ? '#BCE0F7'
              : world.mapId === 'alps'
              ? '#DCE3EA'
              : onMountain
              ? '#9E9A92'
              : world.mapId === 'ypres'
              ? '#6A5644'
              : '#A9B896',
            speedMin: 8,
            speedMax: 24,
            sizeMin: 2,
            sizeMax: 4,
            endSizeScale: 1.5,
            lifeMin: 0.16,
            lifeMax: 0.3,
            alpha: 0.48,
          }
        );
      }

      // Tank leaves caterpillar tread decals
      if (u.type === 'tank') {
        u.treadTimer += dt;
        if (u.treadTimer >= 0.42) {
          u.treadTimer = 0;
          world.treads.push({
            x: u.x,
            y: u.y + 11,
            angle: Math.atan2(vy, vx),
            alpha: 0.36,
          });
          if (world.treads.length > 90) {
            world.treads.shift();
          }
        }
      }
    }
  }

  // Update projectiles
  const survivingProjectiles: Projectile[] = [];
  for (const p of world.projectiles) {
    p.prevX = p.x;
    p.prevY = p.y;
    p.progress += dt / p.duration;

    if (p.kind === 'artillery') {
      const t = Math.min(1, p.progress);
      p.x = p.startX + (p.targetX - p.startX) * t;
      p.y = p.startY + (p.targetY - p.startY) * t;

      // Arc smoke trail
      if (Math.random() < dt * 22) {
        const arcY = p.y - Math.sin(t * Math.PI) * p.arcHeight;
        world.particles.push({
          x: p.x,
          y: arcY,
          vx: (Math.random() - 0.5) * 10,
          vy: (Math.random() - 0.5) * 10,
          size: 3.2,
          endSize: 6.5,
          alpha: 0.42,
          color: '#C5C0B4',
          life: 0,
          maxLife: 0.38,
          kind: 'smoke',
        });
      }

      if (p.progress >= 1) {
        // Detonate high-explosive artillery shell
        spawnExplosion(world, p.targetX, p.targetY, p.splashRadius, true);
        onSound('explosion');
        for (const u of world.units) {
          if (u.hp <= 0 || u.team === p.team) continue;
          if (!canUnitAttack(p.attackerType, u.type)) continue;
          const d = Math.hypot(u.x - p.targetX, u.y - p.targetY);
          if (d <= p.splashRadius + UNIT_SPECS[u.type].radius) {
            const falloff = Math.max(0.45, 1 - d / (p.splashRadius + 30));
            applyDamage(world, u, Math.round(p.damage * falloff));
          }
        }
        continue;
      }
      survivingProjectiles.push(p);
    } else if (p.kind === 'grenade') {
      const t = Math.min(1, p.progress);
      p.x = p.startX + (p.targetX - p.startX) * t;
      p.y = p.startY + (p.targetY - p.startY) * t;

      if (p.progress >= 1) {
        spawnExplosion(world, p.targetX, p.targetY, p.splashRadius, false);
        world.screenShake = Math.min(5, world.screenShake + 1.8);
        onSound('grenade_explode');
        for (const u of world.units) {
          if (u.hp <= 0 || u.team === p.team) continue;
          if (!canUnitAttack(p.attackerType, u.type)) continue;
          const d = Math.hypot(u.x - p.targetX, u.y - p.targetY);
          if (d <= p.splashRadius + UNIT_SPECS[u.type].radius) {
            const falloff =
              u.id === p.targetId
                ? 1
                : Math.max(0.5, 1 - d / (p.splashRadius + 24));
            applyDamage(world, u, Math.round(p.damage * falloff));
          }
        }
        continue;
      }
      survivingProjectiles.push(p);
    } else if (p.kind === 'bomb') {
      const t = Math.min(1, p.progress);
      p.x = p.startX + (p.targetX - p.startX) * t;
      p.y = p.startY + (p.targetY - p.startY) * t;

      if (p.progress >= 1) {
        spawnExplosion(world, p.targetX, p.targetY, p.splashRadius, true);
        onSound('explosion');
        for (const u of world.units) {
          if (u.hp <= 0 || u.team === p.team) continue;
          if (!canUnitAttack(p.attackerType, u.type)) continue;
          const d = Math.hypot(u.x - p.targetX, u.y - p.targetY);
          if (d <= p.splashRadius + UNIT_SPECS[u.type].radius) {
            const falloff =
              u.id === p.targetId
                ? 1
                : Math.max(0.55, 1 - d / (p.splashRadius + 28));
            applyDamage(world, u, Math.round(p.damage * falloff));
          }
        }
        continue;
      }
      survivingProjectiles.push(p);
    } else {
      // Direct-fire bullet / tracer / tank shell
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      let impacted = false;
      for (const u of world.units) {
        if (u.hp <= 0 || u.team === p.team) continue;
        if (!canUnitAttack(p.attackerType, u.type)) continue;
        const hitRadius = UNIT_SPECS[u.type].radius + (p.kind === 'shell' ? 6 : 3);
        const d = Math.hypot(u.x - p.x, u.y - p.y);
        if (d <= hitRadius) {
          impacted = true;
          if (p.splashRadius > 0) {
            spawnExplosion(world, p.x, p.y, p.splashRadius, false);
            onSound('explosion');
            for (const other of world.units) {
              if (other.hp <= 0 || other.team === p.team) continue;
              if (!canUnitAttack(p.attackerType, other.type)) continue;
              const sd = Math.hypot(other.x - p.x, other.y - p.y);
              if (sd <= p.splashRadius + UNIT_SPECS[other.type].radius) {
                const mult = other.id === u.id ? 1 : 0.6;
                applyDamage(world, other, Math.round(p.damage * mult));
              }
            }
          } else {
            applyDamage(world, u, p.damage);
            spawnParticles(world, p.x, p.y, 4, {
              kind: 'spark',
              color: '#FFD166',
              speedMin: 20,
              speedMax: 70,
              sizeMin: 1.5,
              sizeMax: 3,
              endSizeScale: 0.2,
              lifeMin: 0.1,
              lifeMax: 0.22,
              alpha: 0.9,
            });
          }
          break;
        }
      }

      if (!impacted && p.progress < 1.15) {
        survivingProjectiles.push(p);
      } else if (!impacted && p.kind === 'shell') {
        spawnExplosion(world, p.x, p.y, p.splashRadius, false);
      }
    }
  }
  world.projectiles = survivingProjectiles;

  // Remove dead units immediately so they disappear when dead (with brief vanish dust puff)
  const aliveUnits: UnitEntity[] = [];
  for (const u of world.units) {
    if (u.hp <= 0) {
      if (u.team === 'red') world.blueKills += 1;
      else world.redKills += 1;

      const isVehicle =
        u.type === 'tank' ||
        u.type === 'armoured_car' ||
        u.type === 'artillery' ||
        u.type === 'napoleonic_artillery' ||
        u.type === 'zeppelin' ||
        u.type === 'biplane';
      if (isVehicle) {
        spawnExplosion(
          world,
          u.x,
          u.y,
          u.type === 'zeppelin' ? 44 : 32,
          u.type === 'zeppelin'
        );
        onSound('explosion');
      } else {
        spawnParticles(world, u.x, u.y, 7, {
          kind: 'smoke',
          color: '#A69F93',
          speedMin: 12,
          speedMax: 42,
          sizeMin: 3,
          sizeMax: 6,
          endSizeScale: 1.8,
          lifeMin: 0.25,
          lifeMax: 0.5,
          alpha: 0.6,
        });
      }
    } else {
      aliveUnits.push(u);
    }
  }
  world.units = aliveUnits;

  // Update particles (capped for consistent 60fps performance)
  const aliveParticles: Particle[] = [];
  for (const pt of world.particles) {
    pt.life += dt;
    if (pt.life >= pt.maxLife) continue;
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vx *= 0.94;
    pt.vy *= 0.94;
    aliveParticles.push(pt);
  }
  if (aliveParticles.length > 450) {
    aliveParticles.splice(0, aliveParticles.length - 450);
  }
  world.particles = aliveParticles;

  // Check victory (or stalemate if only mutually untargetable units remain, e.g. Biplane vs Biplane)
  const redRemaining = world.units.filter((u) => u.team === 'red').length;
  const blueRemaining = world.units.filter((u) => u.team === 'blue').length;

  const anyCombatPossible =
    redRemaining > 0 &&
    blueRemaining > 0 &&
    world.units.some((a) =>
      world.units.some((b) => b.team !== a.team && canUnitAttack(a.type, b.type))
    );

  if (
    redRemaining === 0 ||
    blueRemaining === 0 ||
    (!anyCombatPossible && world.projectiles.length === 0)
  ) {
    const winner: Team | 'draw' =
      (redRemaining === 0 && blueRemaining === 0) ||
      (redRemaining > 0 && blueRemaining > 0)
        ? 'draw'
        : redRemaining > 0
        ? 'red'
        : 'blue';
    onSound('victory');
    return {
      winner,
      duration: world.elapsed,
      redInitial: world.redInitial,
      blueInitial: world.blueInitial,
      redRemaining,
      blueRemaining,
      redKills: world.redKills,
      blueKills: world.blueKills,
    };
  }

  return null;
}
