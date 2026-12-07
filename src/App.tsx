import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeftIcon as ArrowLeft,
  BookOpenIcon as BookOpen,
  CheckIcon as Check,
  DownloadIcon as Download,
  EraserIcon as Eraser,
  ExpandIcon as Expand,
  HandIcon as Hand,
  PauseIcon as Pause,
  PlayIcon as Play,
  RotateCcwIcon as RotateCcw,
  SwordsIcon as Swords,
  TargetIcon as Target,
  Trash2Icon as Trash2,
  Volume2Icon as Volume2,
  VolumeXIcon as VolumeX,
  ZoomInIcon as ZoomIn,
  ZoomOutIcon as ZoomOut,
} from './components/Icons';
import { CampaignScene } from './components/CampaignScene';
import { EraSelectScene } from './components/EraSelectScene';
import { MapSelectScene } from './components/MapSelectScene';
import { ShopScene } from './components/ShopScene';
import { SpriteGuideModal } from './components/SpriteGuideModal';
import { TitleMenu } from './components/TitleMenu';
import { UnitSpriteCanvas } from './components/UnitSpriteCanvas';
import {
  CampaignSave,
  WWI_HEX_MAP,
  createCampaign,
  loadActiveCampaignId,
  loadSavedCampaigns,
  persistActiveCampaignId,
  persistCampaignList,
} from './game/campaign';
import {
  SimulationWorld,
  clampPlacementToTeam,
  createEmptyWorld,
  createUnit,
  loadPresetIntoWorld,
  restoreFormation,
  snapshotInitialCounts,
  stepSimulation,
} from './game/engine';
import { canDeployUnitAt } from './game/maps';
import { MINIMAP_RECT, renderBattlefield } from './game/renderer';
import { soundEngine } from './game/sound';
import {
  BATTLE_ERAS,
  BATTLE_MAPS,
  BATTLE_PRESETS,
  BattleSummary,
  CENTER_X,
  CameraState,
  CentralSkin,
  Coalition1812Skin,
  DEFAULT_ERA_ID,
  DEFAULT_MAP_ID,
  DEFAULT_SKINS,
  ERA_TEAM_LABELS,
  ERA_UNIT_ORDER,
  EntenteSkin,
  EraId,
  French1812Skin,
  GamePhase,
  MAP_HEIGHT,
  MAP_WIDTH,
  MapId,
  Team,
  TeamSkins,
  UNIT_SPECS,
  UnitState,
  UnitType,
  VIEW_HEIGHT,
  VIEW_WIDTH,
  formatUnitCooldown,
  formatUnitCooldownDetail,
  getMapEra,
  getSkinForUnit,
} from './game/types';

const FIT_ZOOM = Math.min(VIEW_WIDTH / MAP_WIDTH, VIEW_HEIGHT / MAP_HEIGHT);
const MIN_ZOOM = FIT_ZOOM;
const MAX_ZOOM = 1.75;
const DEFAULT_CAMERA_ZOOM = 1.0;

function clampCameraState(cam: CameraState): CameraState {
  const zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, cam.zoom));
  const halfW = VIEW_WIDTH / (2 * zoom);
  const halfH = VIEW_HEIGHT / (2 * zoom);
  const x =
    halfW >= MAP_WIDTH / 2
      ? CENTER_X
      : Math.max(halfW, Math.min(MAP_WIDTH - halfW, cam.x));
  const y =
    halfH >= MAP_HEIGHT / 2
      ? MAP_HEIGHT / 2
      : Math.max(halfH, Math.min(MAP_HEIGHT - halfH, cam.y));
  return { x, y, zoom };
}

interface SavedUnit {
  team: Team;
  type: UnitType;
  x: number;
  y: number;
}

interface HoveredUnitInfo {
  id: string;
  team: Team;
  type: UnitType;
  hp: number;
  maxHp: number;
  state: UnitState;
  attackCooldown: number;
  bayonetCharging: boolean;
  isRegenerating: boolean;
}

const STATE_LABELS: Record<UnitState, string> = {
  idle: 'Idle',
  moving: 'Moving',
  attacking: 'Attacking',
  reloading: 'Reloading',
  retreating: 'Retreating',
};

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

type AppScene = 'menu' | 'eras' | 'maps' | 'campaign' | 'game' | 'shop';

interface PendingCampaignBattle {
  campaignId: string;
  sourceHexId: string;
  targetHexId: string;
  resolvedWinner: Team | 'draw' | null;
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const worldRef = useRef<SimulationWorld>(
    loadPresetIntoWorld(BATTLE_PRESETS[0], DEFAULT_MAP_ID)
  );
  const savedFormationRef = useRef<SavedUnit[]>(
    BATTLE_PRESETS[0].units.map((u) => ({ ...u }))
  );

  const [scene, setScene] = useState<AppScene>('menu');
  const [activeEra, setActiveEra] = useState<EraId>(DEFAULT_ERA_ID);
  const [campaigns, setCampaigns] = useState<CampaignSave[]>(() =>
    loadSavedCampaigns()
  );
  const [activeCampaignId, setActiveCampaignId] = useState<string | null>(() => {
    const savedList = loadSavedCampaigns();
    const storedActive = loadActiveCampaignId();
    if (storedActive && savedList.some((c) => c.id === storedActive)) {
      return storedActive;
    }
    return savedList[0]?.id ?? null;
  });
  const [pendingCampaignBattle, setPendingCampaignBattle] =
    useState<PendingCampaignBattle | null>(null);
  const [activeMapId, setActiveMapId] = useState<MapId>(DEFAULT_MAP_ID);
  const [phase, setPhase] = useState<GamePhase>('SETUP');
  const [selectedTool, setSelectedTool] = useState<UnitType | 'erase' | 'pan'>('soldier');
  const [placementTeamMode, setPlacementTeamMode] = useState<'auto' | Team>('auto');
  const [activePresetId, setActivePresetId] = useState<string>('somme');
  const [speed, setSpeed] = useState<1 | 2>(1);
  const [showAllRanges, setShowAllRanges] = useState(false);
  const [cameraZoomPct, setCameraZoomPct] = useState<number>(() =>
    Math.round(DEFAULT_CAMERA_ZOOM * 100)
  );
  const [isPanningMap, setIsPanningMap] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem('frontline1916_sound');
      const enabled = saved !== 'false';
      soundEngine.enabled = enabled;
      return enabled;
    } catch {
      return true;
    }
  });
  const [spriteGuideOpen, setSpriteGuideOpen] = useState(false);
  const [summary, setSummary] = useState<BattleSummary | null>(null);
  const [offlineSaveState, setOfflineSaveState] = useState<
    'idle' | 'saving' | 'saved'
  >('idle');
  const saveResetTimerRef = useRef<number | null>(null);

  const [counts, setCounts] = useState<{
    red: number;
    blue: number;
    elapsed: number;
  }>(() => ({
    red: BATTLE_PRESETS[0].units.filter((u) => u.team === 'red').length,
    blue: BATTLE_PRESETS[0].units.filter((u) => u.team === 'blue').length,
    elapsed: 0,
  }));

  const [hoveredUnit, setHoveredUnit] = useState<HoveredUnitInfo | null>(null);
  const [previewDockTeam, setPreviewDockTeam] = useState<Team>('red');
  const [skins, setSkins] = useState<TeamSkins>(() => {
    try {
      const raw = window.localStorage.getItem('frontline1916_skins');
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<TeamSkins>;
        return {
          red:
            parsed.red === 'bulgaria' || parsed.red === 'austria'
              ? parsed.red
              : 'germany',
          blue:
            parsed.blue === 'britain' || parsed.blue === 'italy'
              ? parsed.blue
              : 'france',
          coalition1812:
            parsed.coalition1812 === 'prussia_1812' ||
            parsed.coalition1812 === 'austria_1812'
              ? parsed.coalition1812
              : 'coalition',
          french1812:
            parsed.french1812 === 'warsaw_1812'
              ? parsed.french1812
              : 'france_1812',
        };
      }
    } catch {
      // Ignore invalid or restricted storage
    }
    return DEFAULT_SKINS;
  });

  const activeEraSpec =
    BATTLE_ERAS.find((e) => e.id === activeEra) ?? BATTLE_ERAS[0];
  const eraUnits = ERA_UNIT_ORDER[activeEra];
  const eraDefaultUnit = activeEraSpec.defaultUnit;
  const teamLabels = ERA_TEAM_LABELS[activeEra];

  // Mutable refs for 60fps loop without re-binding RAF
  const cameraRef = useRef<CameraState>({
    x: CENTER_X,
    y: MAP_HEIGHT / 2,
    zoom: DEFAULT_CAMERA_ZOOM,
  });
  const pendingCampaignBattleRef = useRef(pendingCampaignBattle);
  pendingCampaignBattleRef.current = pendingCampaignBattle;
  const skinsRef = useRef(skins);
  skinsRef.current = skins;
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const speedRef = useRef(speed);
  speedRef.current = speed;
  const showAllRangesRef = useRef(showAllRanges);
  showAllRangesRef.current = showAllRanges;
  const selectedToolRef = useRef(selectedTool);
  selectedToolRef.current = selectedTool;
  const placementTeamModeRef = useRef(placementTeamMode);
  placementTeamModeRef.current = placementTeamMode;
  const eraUnitsRef = useRef(eraUnits);
  eraUnitsRef.current = eraUnits;
  const eraDefaultUnitRef = useRef(eraDefaultUnit);
  eraDefaultUnitRef.current = eraDefaultUnit;

  const hoverPosRef = useRef<{ x: number; y: number } | null>(null);
  const hoveredUnitIdRef = useRef<string | null>(null);
  const isDraggingRef = useRef(false);
  const lastDragPlaceRef = useRef<{ x: number; y: number } | null>(null);
  const panGestureRef = useRef<{
    mode: 'pan' | 'right_pending' | 'minimap';
    startClientX: number;
    startClientY: number;
    startCamX: number;
    startCamY: number;
    moved: boolean;
  } | null>(null);

  // Complete boot progress smoothly once fonts and sprites are ready
  useEffect(() => {
    let cancelled = false;
    const boot = window.__frontlineBoot;

    const finalizeBoot = async () => {
      boot?.setProgress(78, 'Preparing grass battlefield...', '~1s left');

      if (document.fonts && document.fonts.ready) {
        await Promise.race([
          document.fonts.ready,
          new Promise((r) => setTimeout(r, 500)),
        ]);
      }

      if (cancelled) return;
      boot?.setProgress(95, 'Preparing units and sprites...', 'Almost ready');
      await new Promise((r) => setTimeout(r, 90));

      if (!cancelled) {
        boot?.finish();
      }
    };

    finalizeBoot();

    return () => {
      cancelled = true;
    };
  }, []);

  const syncCounts = useCallback(() => {
    const w = worldRef.current;
    let red = 0;
    let blue = 0;
    for (const u of w.units) {
      if (u.team === 'red') red += 1;
      else blue += 1;
    }
    setCounts({ red, blue, elapsed: w.elapsed });
  }, []);

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      soundEngine.enabled = next;
      try {
        window.localStorage.setItem('frontline1916_sound', String(next));
      } catch {
        // Ignore storage errors in restricted environments
      }
      return next;
    });
  }, []);

  const updateSkins = useCallback((updater: (prev: TeamSkins) => TeamSkins) => {
    setSkins((prev) => {
      const next = updater(prev);
      try {
        window.localStorage.setItem('frontline1916_skins', JSON.stringify(next));
      } catch {
        // Ignore storage errors in restricted environments
      }
      return next;
    });
  }, []);

  const handleSelectCentralSkin = useCallback(
    (skin: CentralSkin) => {
      updateSkins((prev) => ({ ...prev, red: skin }));
    },
    [updateSkins]
  );

  const handleSelectEntenteSkin = useCallback(
    (skin: EntenteSkin) => {
      updateSkins((prev) => ({ ...prev, blue: skin }));
    },
    [updateSkins]
  );

  const handleSelectCoalition1812Skin = useCallback(
    (skin: Coalition1812Skin) => {
      updateSkins((prev) => ({ ...prev, coalition1812: skin }));
    },
    [updateSkins]
  );

  const handleSelectFrench1812Skin = useCallback(
    (skin: French1812Skin) => {
      updateSkins((prev) => ({ ...prev, french1812: skin }));
    },
    [updateSkins]
  );

  useEffect(() => {
    return () => {
      if (saveResetTimerRef.current !== null) {
        window.clearTimeout(saveResetTimerRef.current);
      }
    };
  }, []);

  const handleSaveOffline = useCallback(async () => {
    if (offlineSaveState === 'saving') return;
    setOfflineSaveState('saving');

    const triggerDownload = (htmlContent: string) => {
      const blob = new Blob([htmlContent], {
        type: 'text/html;charset=utf-8',
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'frontlines.html';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    };

    try {
      const res = await fetch('/frontline-1916-offline.html', {
        credentials: 'same-origin',
      });
      if (res.ok) {
        const rawHtml = await res.text();
        if (
          (rawHtml.includes('Frontlines') || rawHtml.includes('Frontline 1916')) &&
          rawHtml.includes('<script')
        ) {
          const cleanHtml = rawHtml.replace(
            /<script\b[^>]*src=["'][^"']*_aistudio-iframe[^"']*["'][^>]*>\s*<\/script>\s*/gi,
            ''
          );
          triggerDownload(cleanHtml);
          setOfflineSaveState('saved');
          if (saveResetTimerRef.current !== null) {
            window.clearTimeout(saveResetTimerRef.current);
          }
          saveResetTimerRef.current = window.setTimeout(() => {
            setOfflineSaveState('idle');
          }, 2000);
          return;
        }
      }
    } catch {
      // Fallback to serializing current document if offline endpoint is unreachable
    }

    const cloned = document.documentElement.cloneNode(true) as HTMLElement;
    const clonedRoot = cloned.querySelector('#root');
    if (clonedRoot) clonedRoot.innerHTML = '';
    const clonedBoot = cloned.querySelector('#boot-loader');
    if (clonedBoot) clonedBoot.remove();
    cloned
      .querySelectorAll('link[href*="fonts.googleapis.com"], link[href*="fonts.gstatic.com"], script[src*="_aistudio-iframe"]')
      .forEach((el) => el.remove());

    triggerDownload(`<!doctype html>\n${cloned.outerHTML}`);
    setOfflineSaveState('saved');
    if (saveResetTimerRef.current !== null) {
      window.clearTimeout(saveResetTimerRef.current);
    }
    saveResetTimerRef.current = window.setTimeout(() => {
      setOfflineSaveState('idle');
    }, 2000);
  }, [offlineSaveState]);

  const applyCamera = useCallback((next: CameraState) => {
    const clamped = clampCameraState(next);
    cameraRef.current = clamped;
    const pct = Math.round(clamped.zoom * 100);
    setCameraZoomPct((prev) => (prev === pct ? prev : pct));
  }, []);

  const resetCameraToCenter = useCallback(() => {
    applyCamera({ x: CENTER_X, y: MAP_HEIGHT / 2, zoom: DEFAULT_CAMERA_ZOOM });
  }, [applyCamera]);

  const fitCameraToMap = useCallback(() => {
    applyCamera({ x: CENTER_X, y: MAP_HEIGHT / 2, zoom: FIT_ZOOM });
  }, [applyCamera]);

  const zoomCameraBy = useCallback(
    (factor: number, anchorViewPt?: { vx: number; vy: number }) => {
      const cur = cameraRef.current;
      const nextZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, cur.zoom * factor));
      if (Math.abs(nextZoom - cur.zoom) < 1e-4) return;
      if (anchorViewPt) {
        const worldAnchorX = cur.x + (anchorViewPt.vx - VIEW_WIDTH / 2) / cur.zoom;
        const worldAnchorY = cur.y + (anchorViewPt.vy - VIEW_HEIGHT / 2) / cur.zoom;
        const nextX = worldAnchorX - (anchorViewPt.vx - VIEW_WIDTH / 2) / nextZoom;
        const nextY = worldAnchorY - (anchorViewPt.vy - VIEW_HEIGHT / 2) / nextZoom;
        applyCamera({ x: nextX, y: nextY, zoom: nextZoom });
      } else {
        applyCamera({ x: cur.x, y: cur.y, zoom: nextZoom });
      }
    },
    [applyCamera]
  );

  const handleLoadPreset = useCallback(
    (presetId: string) => {
      const preset = BATTLE_PRESETS.find((p) => p.id === presetId);
      if (!preset) return;
      const nextWorld = loadPresetIntoWorld(preset, activeMapId);
      worldRef.current = nextWorld;
      savedFormationRef.current = nextWorld.units.map((u) => ({
        team: u.team,
        type: u.type,
        x: u.x,
        y: u.y,
      }));
      setActivePresetId(presetId);
      setPhase('SETUP');
      setSummary(null);
      syncCounts();
    },
    [activeMapId, syncCounts]
  );

  const handleSelectEra = useCallback(
    (eraId: EraId) => {
      const spec = BATTLE_ERAS.find((e) => e.id === eraId) ?? BATTLE_ERAS[0];
      setActiveEra(eraId);
      setActiveMapId(spec.defaultMapId);
      setSelectedTool(spec.defaultUnit);
      setPlacementTeamMode('auto');

      const preset =
        BATTLE_PRESETS.find((p) => p.id === spec.defaultPresetId) ??
        BATTLE_PRESETS.find((p) => p.era === eraId) ??
        BATTLE_PRESETS[0];
      const nextWorld = loadPresetIntoWorld(preset, spec.defaultMapId);
      worldRef.current = nextWorld;
      savedFormationRef.current = nextWorld.units.map((u) => ({
        team: u.team,
        type: u.type,
        x: u.x,
        y: u.y,
      }));
      setActivePresetId(preset.id);
      setPhase('SETUP');
      setSummary(null);
      setHoveredUnit(null);
      resetCameraToCenter();
      syncCounts();
      setScene('maps');
    },
    [resetCameraToCenter, syncCounts]
  );

  const handleSelectMap = useCallback(
    (mapId: MapId) => {
      const mapEra = getMapEra(mapId);
      const eraSpec = BATTLE_ERAS.find((e) => e.id === mapEra) ?? BATTLE_ERAS[0];
      setActiveEra(mapEra);
      setActiveMapId(mapId);

      setSelectedTool((prev) => {
        if (prev === 'erase' || prev === 'pan') return eraSpec.defaultUnit;
        return ERA_UNIT_ORDER[mapEra].includes(prev) ? prev : eraSpec.defaultUnit;
      });

      const matchingPreset =
        BATTLE_PRESETS.find(
          (p) => p.id === activePresetId && p.era === mapEra
        ) ??
        BATTLE_PRESETS.find((p) => p.id === eraSpec.defaultPresetId) ??
        BATTLE_PRESETS.find((p) => p.era === mapEra);

      const nextWorld = matchingPreset
        ? loadPresetIntoWorld(matchingPreset, mapId)
        : restoreFormation(savedFormationRef.current, mapId);
      worldRef.current = nextWorld;
      savedFormationRef.current = nextWorld.units.map((u) => ({
        team: u.team,
        type: u.type,
        x: u.x,
        y: u.y,
      }));
      if (matchingPreset) {
        setActivePresetId(matchingPreset.id);
      }
      setPhase('SETUP');
      setSummary(null);
      setHoveredUnit(null);
      resetCameraToCenter();
      syncCounts();
      setScene('game');
    },
    [activePresetId, resetCameraToCenter, syncCounts]
  );

  const handleClearMap = useCallback(() => {
    worldRef.current = createEmptyWorld(activeMapId);
    savedFormationRef.current = [];
    setActivePresetId('custom');
    setPhase('SETUP');
    setSummary(null);
    setHoveredUnit(null);
    syncCounts();
  }, [activeMapId, syncCounts]);

  const handleResetFormation = useCallback(() => {
    worldRef.current = restoreFormation(savedFormationRef.current, activeMapId);
    setPhase('SETUP');
    setSummary(null);
    syncCounts();
  }, [activeMapId, syncCounts]);

  const handleStartBattle = useCallback(() => {
    const w = worldRef.current;
    const redCount = w.units.filter((u) => u.team === 'red').length;
    const blueCount = w.units.filter((u) => u.team === 'blue').length;
    if (redCount === 0 || blueCount === 0) return;

    savedFormationRef.current = w.units.map((u) => ({
      team: u.team,
      type: u.type,
      x: u.x,
      y: u.y,
    }));
    snapshotInitialCounts(w);
    setSummary(null);
    setPhase('BATTLE');
    soundEngine.play('whistle');
    syncCounts();
  }, [syncCounts]);

  const handleReplayBattle = useCallback(() => {
    const w = restoreFormation(savedFormationRef.current, activeMapId);
    const redCount = w.units.filter((u) => u.team === 'red').length;
    const blueCount = w.units.filter((u) => u.team === 'blue').length;
    if (redCount === 0 || blueCount === 0) {
      worldRef.current = w;
      setPhase('SETUP');
      setSummary(null);
      syncCounts();
      return;
    }
    snapshotInitialCounts(w);
    worldRef.current = w;
    setSummary(null);
    setPhase('BATTLE');
    soundEngine.play('whistle');
    syncCounts();
  }, [activeMapId, syncCounts]);

  const handleTogglePause = useCallback(() => {
    setPhase((prev) => {
      if (prev === 'BATTLE') return 'PAUSED';
      if (prev === 'PAUSED') return 'BATTLE';
      return prev;
    });
  }, []);

  const handleCreateCampaign = useCallback(
    (name: string, playerFaction: Team) => {
      const created = createCampaign(name, playerFaction);
      setCampaigns((prev) => {
        const next = [created, ...prev];
        persistCampaignList(next);
        return next;
      });
      setActiveCampaignId(created.id);
      persistActiveCampaignId(created.id);
    },
    []
  );

  const handleOpenCampaign = useCallback((campaignId: string) => {
    setActiveCampaignId(campaignId);
    persistActiveCampaignId(campaignId);
  }, []);

  const handleSaveCampaign = useCallback(() => {
    if (!activeCampaignId) return;
    setCampaigns((prev) => {
      const next = prev.map((c) =>
        c.id === activeCampaignId ? { ...c, updatedAt: Date.now() } : c
      );
      persistCampaignList(next);
      return next;
    });
  }, [activeCampaignId]);

  const handleDeleteCampaign = useCallback(
    (campaignId: string) => {
      setCampaigns((prev) => {
        const next = prev.filter((c) => c.id !== campaignId);
        persistCampaignList(next);
        if (activeCampaignId === campaignId) {
          const fallbackId = next[0]?.id ?? null;
          setActiveCampaignId(fallbackId);
          persistActiveCampaignId(fallbackId);
        }
        return next;
      });
    },
    [activeCampaignId]
  );

  const handleLaunchHexBattle = useCallback(
    (sourceHexId: string, targetHexId: string) => {
      if (!activeCampaignId) return;
      const targetHex = WWI_HEX_MAP[targetHexId];
      if (!targetHex) return;

      const preset =
        BATTLE_PRESETS.find((p) => p.id === targetHex.presetId) ??
        BATTLE_PRESETS[0];
      const nextWorld = loadPresetIntoWorld(preset, targetHex.mapId);
      worldRef.current = nextWorld;
      savedFormationRef.current = nextWorld.units.map((u) => ({
        team: u.team,
        type: u.type,
        x: u.x,
        y: u.y,
      }));
      setActiveEra('1916');
      setActiveMapId(targetHex.mapId);
      setActivePresetId(preset.id);
      setSelectedTool((prev) =>
        prev === 'erase' ||
        prev === 'pan' ||
        !ERA_UNIT_ORDER['1916'].includes(prev)
          ? 'soldier'
          : prev
      );
      setPhase('SETUP');
      setSummary(null);
      setHoveredUnit(null);
      resetCameraToCenter();
      setPendingCampaignBattle({
        campaignId: activeCampaignId,
        sourceHexId,
        targetHexId,
        resolvedWinner: null,
      });
      syncCounts();
      setScene('game');
    },
    [activeCampaignId, resetCameraToCenter, syncCounts]
  );

  const resolveCampaignBattle = useCallback((winner: Team | 'draw') => {
    const pending = pendingCampaignBattleRef.current;
    if (!pending || pending.resolvedWinner !== null) return;

    const targetHex = WWI_HEX_MAP[pending.targetHexId];
    const targetName = targetHex?.name ?? pending.targetHexId;
    const campaignLabels = ERA_TEAM_LABELS['1916'];
    const resultNote =
      winner === 'red'
        ? `${campaignLabels.red} captured ${targetName}`
        : winner === 'blue'
        ? `${campaignLabels.blue} captured ${targetName}`
        : `Stalemate at ${targetName}`;

    const resolvedPending: PendingCampaignBattle = {
      ...pending,
      resolvedWinner: winner,
    };
    pendingCampaignBattleRef.current = resolvedPending;
    setPendingCampaignBattle(resolvedPending);

    setCampaigns((prev) => {
      const next = prev.map((c) => {
        if (c.id !== pending.campaignId) return c;
        const nextOwners = { ...c.owners };
        if (winner === 'red' || winner === 'blue') {
          nextOwners[pending.targetHexId] = winner;
        }
        return {
          ...c,
          owners: nextOwners,
          battlesFought: c.battlesFought + 1,
          lastResult: resultNote,
          updatedAt: Date.now(),
        };
      });
      persistCampaignList(next);
      return next;
    });
  }, []);

  const handleReturnToCampaign = useCallback(() => {
    isDraggingRef.current = false;
    lastDragPlaceRef.current = null;
    hoverPosRef.current = null;
    hoveredUnitIdRef.current = null;
    setHoveredUnit(null);
    setSpriteGuideOpen(false);
    setPendingCampaignBattle(null);
    setSummary(null);
    setPhase('SETUP');
    setScene('campaign');
  }, []);

  const handleBackToMenu = useCallback(() => {
    isDraggingRef.current = false;
    lastDragPlaceRef.current = null;
    hoverPosRef.current = null;
    hoveredUnitIdRef.current = null;
    setHoveredUnit(null);
    setSpriteGuideOpen(false);
    setPendingCampaignBattle(null);
    setPhase((prev) => (prev === 'BATTLE' ? 'PAUSED' : prev));
    setScene('menu');
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    if (scene !== 'game') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (spriteGuideOpen) {
        if (e.key === 'Escape') setSpriteGuideOpen(false);
        return;
      }
      if (e.key >= '1' && e.key <= '9') {
        const idx = Number(e.key) - 1;
        const unitType = eraUnitsRef.current[idx];
        if (!unitType) return;
        setSelectedTool(unitType);
        const exclusive = UNIT_SPECS[unitType].exclusiveTeam;
        if (exclusive) {
          setPreviewDockTeam(exclusive);
          setPlacementTeamMode((prev) =>
            prev !== 'auto' && prev !== exclusive ? exclusive : prev
          );
        }
      } else if (e.key === '0' && eraUnitsRef.current[9]) {
        const unitType = eraUnitsRef.current[9];
        setSelectedTool(unitType);
        const exclusive = UNIT_SPECS[unitType].exclusiveTeam;
        if (exclusive) {
          setPreviewDockTeam(exclusive);
          setPlacementTeamMode((prev) =>
            prev !== 'auto' && prev !== exclusive ? exclusive : prev
          );
        }
      } else if (e.key === 'e' || e.key === 'E' || e.key === 'x' || e.key === 'X') {
        setSelectedTool((prev) =>
          prev === 'erase' ? eraDefaultUnitRef.current : 'erase'
        );
      } else if (e.key === 'h' || e.key === 'H' || e.key === 'm' || e.key === 'M') {
        setSelectedTool((prev) =>
          prev === 'pan' ? eraDefaultUnitRef.current : 'pan'
        );
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        const cur = cameraRef.current;
        applyCamera({ ...cur, x: cur.x - 130 / cur.zoom });
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        const cur = cameraRef.current;
        applyCamera({ ...cur, x: cur.x + 130 / cur.zoom });
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        const cur = cameraRef.current;
        applyCamera({ ...cur, y: cur.y - 110 / cur.zoom });
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        const cur = cameraRef.current;
        applyCamera({ ...cur, y: cur.y + 110 / cur.zoom });
      } else if (e.key === '=' || e.key === '+') {
        zoomCameraBy(1.18);
      } else if (e.key === '-' || e.key === '_') {
        zoomCameraBy(1 / 1.18);
      } else if (e.key === 'f' || e.key === 'F' || e.key === '0') {
        fitCameraToMap();
      } else if (e.key === ' ') {
        e.preventDefault();
        if (phaseRef.current === 'SETUP') handleStartBattle();
        else if (phaseRef.current === 'BATTLE' || phaseRef.current === 'PAUSED') {
          handleTogglePause();
        } else if (phaseRef.current === 'VICTORY') {
          handleReplayBattle();
        }
      } else if (e.key === 'r' || e.key === 'R') {
        if (phaseRef.current !== 'SETUP') {
          handleResetFormation();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    scene,
    spriteGuideOpen,
    applyCamera,
    zoomCameraBy,
    fitCameraToMap,
    handleStartBattle,
    handleTogglePause,
    handleReplayBattle,
    handleResetFormation,
  ]);

  // Non-passive mouse-wheel zoom & trackpad pan on battlefield canvas
  useEffect(() => {
    if (scene !== 'game') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const vx = ((e.clientX - rect.left) / rect.width) * VIEW_WIDTH;
      const vy = ((e.clientY - rect.top) / rect.height) * VIEW_HEIGHT;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && !e.ctrlKey) {
        const cur = cameraRef.current;
        applyCamera({
          ...cur,
          x: cur.x + e.deltaX / cur.zoom,
          y: cur.y + e.deltaY / cur.zoom,
        });
      } else if (Math.abs(e.deltaY) > 0) {
        const factor = e.deltaY < 0 ? 1.12 : 1 / 1.12;
        zoomCameraBy(factor, { vx, vy });
      }
    };
    canvas.addEventListener('wheel', onWheel, { passive: false });
    return () => canvas.removeEventListener('wheel', onWheel);
  }, [scene, applyCamera, zoomCameraBy]);

  // Main 60fps simulation & render loop
  useEffect(() => {
    if (scene !== 'game') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = VIEW_WIDTH * dpr;
    canvas.height = VIEW_HEIGHT * dpr;

    let rafId = 0;
    let lastTime = performance.now();
    let hudSyncAccum = 0;

    const loop = (now: number) => {
      const rawDt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const world = worldRef.current;
      const curPhase = phaseRef.current;

      if (curPhase === 'BATTLE') {
        const simDt = rawDt * speedRef.current;
        const steps = speedRef.current;
        const subDt = simDt / steps;
        for (let i = 0; i < steps; i++) {
          const result = stepSimulation(world, subDt, (s) => soundEngine.play(s));
          if (result) {
            resolveCampaignBattle(result.winner);
            setSummary(result);
            setPhase('VICTORY');
            syncCounts();
            break;
          }
        }
        hudSyncAccum += rawDt;
        if (hudSyncAccum >= 0.14) {
          hudSyncAccum = 0;
          syncCounts();
          if (hoveredUnitIdRef.current) {
            const found = world.units.find(
              (u) => u.id === hoveredUnitIdRef.current
            );
            if (found) {
              setHoveredUnit({
                id: found.id,
                team: found.team,
                type: found.type,
                hp: Math.max(0, Math.ceil(found.hp)),
                maxHp: found.maxHp,
                state: found.state,
                attackCooldown: found.attackCooldown,
                bayonetCharging: found.bayonetCharging,
                isRegenerating: found.isRegenerating,
              });
            } else {
              hoveredUnitIdRef.current = null;
              setHoveredUnit(null);
            }
          }
        }
      } else if (curPhase === 'SETUP') {
        // Gentle idle breathing animation while planning formation
        for (const u of world.units) {
          u.animTime += rawDt;
        }
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      renderBattlefield(ctx, world, {
        phase: curPhase,
        showAllRanges: showAllRangesRef.current,
        hoveredUnitId: hoveredUnitIdRef.current,
        hoverPos: hoverPosRef.current,
        selectedTool: selectedToolRef.current,
        placementTeamMode: placementTeamModeRef.current,
        globalTime: now / 1000,
        skins: skinsRef.current,
        camera: cameraRef.current,
        showMinimap: true,
      });

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [resolveCampaignBattle, syncCounts, scene]);

  // Coordinate helpers: client pointer -> viewport (1200x600) & world (1400x700)
  const getViewPoint = (e: React.PointerEvent | React.MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const vx = ((e.clientX - rect.left) / rect.width) * VIEW_WIDTH;
    const vy = ((e.clientY - rect.top) / rect.height) * VIEW_HEIGHT;
    return { vx, vy, rect };
  };

  const getMapPoint = (e: React.PointerEvent | React.MouseEvent) => {
    const vp = getViewPoint(e);
    if (!vp) return null;
    const cam = cameraRef.current;
    return {
      x: cam.x + (vp.vx - VIEW_WIDTH / 2) / cam.zoom,
      y: cam.y + (vp.vy - VIEW_HEIGHT / 2) / cam.zoom,
    };
  };

  const isPointInMinimap = (vx: number, vy: number) =>
    vx >= MINIMAP_RECT.x &&
    vx <= MINIMAP_RECT.x + MINIMAP_RECT.w &&
    vy >= MINIMAP_RECT.y &&
    vy <= MINIMAP_RECT.y + MINIMAP_RECT.h;

  const panToMinimapPoint = (vx: number, vy: number) => {
    const wx = ((vx - MINIMAP_RECT.x) / MINIMAP_RECT.w) * MAP_WIDTH;
    const wy = ((vy - MINIMAP_RECT.y) / MINIMAP_RECT.h) * MAP_HEIGHT;
    applyCamera({ ...cameraRef.current, x: wx, y: wy });
  };

  const findUnitAt = (x: number, y: number) => {
    const units = worldRef.current.units;
    let best = null;
    let bestDist = Infinity;
    for (const u of units) {
      const r = UNIT_SPECS[u.type].radius + 8;
      const d = Math.hypot(u.x - x, u.y - y);
      if (d <= r && d < bestDist) {
        bestDist = d;
        best = u;
      }
    }
    return best;
  };

  const removeUnitAt = (x: number, y: number) => {
    const target = findUnitAt(x, y);
    if (!target) return false;
    worldRef.current.units = worldRef.current.units.filter(
      (u) => u.id !== target.id
    );
    savedFormationRef.current = worldRef.current.units.map((u) => ({
      team: u.team,
      type: u.type,
      x: u.x,
      y: u.y,
    }));
    setActivePresetId('custom');
    soundEngine.play('remove');
    syncCounts();
    return true;
  };

  const placeUnitAt = (x: number, y: number) => {
    if (selectedTool === 'pan') return;
    if (selectedTool === 'erase') {
      removeUnitAt(x, y);
      return;
    }

    const sideTeam: Team = x < CENTER_X ? 'red' : 'blue';
    const spec = UNIT_SPECS[selectedTool];

    if (spec.exclusiveTeam && sideTeam !== spec.exclusiveTeam) {
      return;
    }
    if (placementTeamMode !== 'auto' && placementTeamMode !== sideTeam) {
      return;
    }

    const team = spec.exclusiveTeam
      ? spec.exclusiveTeam
      : placementTeamMode === 'auto'
      ? sideTeam
      : placementTeamMode;
    const clamped = clampPlacementToTeam(team, x, y);

    if (!canDeployUnitAt(activeMapId, clamped.x, clamped.y, spec.radius, Boolean(spec.isFlying))) {
      return;
    }

    // Prevent overlapping units too tightly (airships fly above ground troops)
    for (const existing of worldRef.current.units) {
      if (Boolean(UNIT_SPECS[existing.type].isFlying) !== Boolean(spec.isFlying)) {
        continue;
      }
      const minGap = (spec.radius + UNIT_SPECS[existing.type].radius) * 0.78;
      if (Math.hypot(existing.x - clamped.x, existing.y - clamped.y) < minGap) {
        return;
      }
    }

    const newUnit = createUnit(team, selectedTool, clamped.x, clamped.y);
    worldRef.current.units.push(newUnit);
    savedFormationRef.current = worldRef.current.units.map((u) => ({
      team: u.team,
      type: u.type,
      x: u.x,
      y: u.y,
    }));
    setActivePresetId('custom');
    soundEngine.play('place');
    syncCounts();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const vp = getViewPoint(e);
    const pt = getMapPoint(e);
    if (!vp || !pt) return;

    // 1. Clicking inside the tactical minimap jumps the camera there
    if (isPointInMinimap(vp.vx, vp.vy)) {
      panGestureRef.current = {
        mode: 'minimap',
        startClientX: e.clientX,
        startClientY: e.clientY,
        startCamX: cameraRef.current.x,
        startCamY: cameraRef.current.y,
        moved: true,
      };
      setIsPanningMap(true);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unavailable
      }
      panToMinimapPoint(vp.vx, vp.vy);
      return;
    }

    // 2. During battle/pause/victory OR with Pan tool OR middle-mouse: drag pans the map
    if (
      phase !== 'SETUP' ||
      selectedTool === 'pan' ||
      e.button === 1
    ) {
      panGestureRef.current = {
        mode: 'pan',
        startClientX: e.clientX,
        startClientY: e.clientY,
        startCamX: cameraRef.current.x,
        startCamY: cameraRef.current.y,
        moved: false,
      };
      setIsPanningMap(true);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unavailable
      }
      return;
    }

    // 3. Right-mouse in Setup: drag (>5px) pans the map; quick right-click removes unit
    if (e.button === 2) {
      panGestureRef.current = {
        mode: 'right_pending',
        startClientX: e.clientX,
        startClientY: e.clientY,
        startCamX: cameraRef.current.x,
        startCamY: cameraRef.current.y,
        moved: false,
      };
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unavailable
      }
      return;
    }

    if (e.button === 0) {
      isDraggingRef.current = true;
      lastDragPlaceRef.current = pt;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unavailable
      }
      placeUnitAt(pt.x, pt.y);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const vp = getViewPoint(e);
    if (!vp) return;

    const gesture = panGestureRef.current;
    if (gesture) {
      if (gesture.mode === 'minimap') {
        panToMinimapPoint(vp.vx, vp.vy);
        return;
      }

      const dxClient = e.clientX - gesture.startClientX;
      const dyClient = e.clientY - gesture.startClientY;
      if (gesture.mode === 'right_pending' && Math.hypot(dxClient, dyClient) > 5) {
        gesture.mode = 'pan';
        gesture.moved = true;
        setIsPanningMap(true);
      }

      if (gesture.mode === 'pan') {
        gesture.moved = true;
        const scaleX = VIEW_WIDTH / vp.rect.width;
        const scaleY = VIEW_HEIGHT / vp.rect.height;
        const cam = cameraRef.current;
        applyCamera({
          ...cam,
          x: gesture.startCamX - (dxClient * scaleX) / cam.zoom,
          y: gesture.startCamY - (dyClient * scaleY) / cam.zoom,
        });
        return;
      }
    }

    const pt = getMapPoint(e);
    if (!pt) return;
    hoverPosRef.current = isPointInMinimap(vp.vx, vp.vy) ? null : pt;

    if (placementTeamMode === 'auto') {
      const hoveredSide: Team = pt.x < CENTER_X ? 'red' : 'blue';
      setPreviewDockTeam((prev) => (prev === hoveredSide ? prev : hoveredSide));
    }

    const hit = findUnitAt(pt.x, pt.y);
    if (hit) {
      hoveredUnitIdRef.current = hit.id;
      setHoveredUnit({
        id: hit.id,
        team: hit.team,
        type: hit.type,
        hp: Math.max(0, Math.ceil(hit.hp)),
        maxHp: hit.maxHp,
        state: hit.state,
        attackCooldown: hit.attackCooldown,
        bayonetCharging: hit.bayonetCharging,
        isRegenerating: hit.isRegenerating,
      });
    } else if (hoveredUnitIdRef.current !== null) {
      hoveredUnitIdRef.current = null;
      setHoveredUnit(null);
    }

    if (phase === 'SETUP' && isDraggingRef.current && selectedTool !== 'pan') {
      const last = lastDragPlaceRef.current;
      const minSpacing =
        selectedTool === 'erase' ? 16 : UNIT_SPECS[selectedTool].radius * 2.2;
      if (!last || Math.hypot(pt.x - last.x, pt.y - last.y) >= minSpacing) {
        lastDragPlaceRef.current = pt;
        placeUnitAt(pt.x, pt.y);
      }
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const gesture = panGestureRef.current;
    if (gesture) {
      if (gesture.mode === 'right_pending' && !gesture.moved && phase === 'SETUP') {
        const pt = getMapPoint(e);
        if (pt) removeUnitAt(pt.x, pt.y);
      }
      panGestureRef.current = null;
      setIsPanningMap(false);
    }
    isDraggingRef.current = false;
    lastDragPlaceRef.current = null;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore if pointer capture is unavailable
    }
  };

  const handlePointerLeave = () => {
    panGestureRef.current = null;
    setIsPanningMap(false);
    isDraggingRef.current = false;
    lastDragPlaceRef.current = null;
    hoverPosRef.current = null;
    hoveredUnitIdRef.current = null;
    setHoveredUnit(null);
  };

  const dockTeam: Team =
    placementTeamMode === 'auto' ? previewDockTeam : placementTeamMode;
  const canStartBattle = counts.red > 0 && counts.blue > 0;

  const activeMap = BATTLE_MAPS.find((m) => m.id === activeMapId) ?? BATTLE_MAPS[0];
  const eraPresets = BATTLE_PRESETS.filter((p) => p.era === activeEra);
  const activeCampaign =
    campaigns.find((c) => c.id === activeCampaignId) ?? null;
  const pendingSourceHex = pendingCampaignBattle
    ? WWI_HEX_MAP[pendingCampaignBattle.sourceHexId] ?? null
    : null;
  const pendingTargetHex = pendingCampaignBattle
    ? WWI_HEX_MAP[pendingCampaignBattle.targetHexId] ?? null
    : null;

  if (scene === 'menu') {
    return (
      <TitleMenu
        onPlay={() => {
          setPendingCampaignBattle(null);
          setScene('eras');
        }}
        onCampaign={() => {
          setPendingCampaignBattle(null);
          setScene('campaign');
        }}
        onShop={() => setScene('shop')}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        skins={skins}
      />
    );
  }

  if (scene === 'eras') {
    return (
      <EraSelectScene
        selectedEra={activeEra}
        onSelectEra={handleSelectEra}
        onBackToMenu={() => setScene('menu')}
        skins={skins}
      />
    );
  }

  if (scene === 'campaign') {
    return (
      <CampaignScene
        campaigns={campaigns}
        activeCampaign={activeCampaign}
        onCreateCampaign={handleCreateCampaign}
        onOpenCampaign={handleOpenCampaign}
        onSaveCampaign={handleSaveCampaign}
        onDeleteCampaign={handleDeleteCampaign}
        onLaunchHexBattle={handleLaunchHexBattle}
        onBackToMenu={() => {
          setPendingCampaignBattle(null);
          setScene('menu');
        }}
      />
    );
  }

  if (scene === 'maps') {
    return (
      <MapSelectScene
        eraId={activeEra}
        selectedMapId={activeMapId}
        onSelectMap={handleSelectMap}
        onBackToEras={() => setScene('eras')}
        onBackToMenu={() => setScene('menu')}
      />
    );
  }

  if (scene === 'shop') {
    return (
      <ShopScene
        skins={skins}
        initialEra={activeEra}
        onSelectCentralSkin={handleSelectCentralSkin}
        onSelectEntenteSkin={handleSelectEntenteSkin}
        onSelectCoalition1812Skin={handleSelectCoalition1812Skin}
        onSelectFrench1812Skin={handleSelectFrench1812Skin}
        onBackToMenu={() => setScene('menu')}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#141614] text-[#ECEAE3]">
      {/* Top Bar Contract: 3 zones — Wordmark | Live Force Balance | Primary CTA */}
      <header className="min-h-14 shrink-0 border-b border-[#272B27] bg-[#191C19] px-3 py-2 sm:py-0 sm:px-4 lg:px-6 flex flex-wrap sm:flex-nowrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
          <span className="font-display text-lg sm:text-xl font-bold tracking-wider text-[#F4F1E8]">
            Frontlines
          </span>
          <span className="text-[#4E534E]" aria-hidden="true">
            ·
          </span>
          <span className="text-xs font-semibold text-[#D99B26]">
            {activeEraSpec.title}
          </span>
        </div>

        <div className="order-3 sm:order-2 w-full sm:w-auto flex items-center justify-center gap-3 sm:gap-5 text-xs sm:text-sm whitespace-nowrap shrink-0">
          <div className="flex items-center gap-2">
            <span className="font-medium text-[#EF6A6A]">{teamLabels.red}</span>
            <span className="font-mono-tabular font-semibold text-[#F4F1E8]">
              {counts.red}
            </span>
          </div>

          <span className="text-[#5C605C]" aria-hidden="true">
            ·
          </span>

          <span className="font-mono-tabular text-xs text-[#9C9A91]">
            {phase === 'SETUP' ? 'Deployment' : formatTime(counts.elapsed)}
          </span>

          <span className="text-[#5C605C]" aria-hidden="true">
            ·
          </span>

          <div className="flex items-center gap-2">
            <span className="font-mono-tabular font-semibold text-[#F4F1E8]">
              {counts.blue}
            </span>
            <span className="font-medium text-[#6CA6F5]">{teamLabels.blue}</span>
          </div>
        </div>

        <div className="order-2 sm:order-3 flex items-center shrink-0">
          {phase === 'SETUP' ? (
            <button
              type="button"
              onClick={handleStartBattle}
              disabled={!canStartBattle}
              className={`inline-flex items-center gap-2 rounded-md px-5 py-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D99B26] ${
                canStartBattle
                  ? 'bg-[#D99B26] text-[#141410] hover:bg-[#E7AA33]'
                  : 'bg-[#2B2E2B] text-[#7A7B75] cursor-not-allowed'
              }`}
            >
              <Swords className="h-4 w-4" />
              Battle
            </button>
          ) : phase === 'VICTORY' ? (
            <button
              type="button"
              onClick={handleResetFormation}
              className="inline-flex items-center gap-2 rounded-md bg-[#D99B26] px-5 py-2 text-sm font-semibold text-[#141410] hover:bg-[#E7AA33] whitespace-nowrap shrink-0 transition-colors"
            >
              <RotateCcw className="h-4 w-4" />
              Rematch
            </button>
          ) : (
            <button
              type="button"
              onClick={handleTogglePause}
              className="inline-flex items-center gap-2 rounded-md bg-[#D99B26] px-5 py-2 text-sm font-semibold text-[#141410] hover:bg-[#E7AA33] whitespace-nowrap shrink-0 transition-colors"
            >
              {phase === 'BATTLE' ? (
                <>
                  <Pause className="h-4 w-4" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" />
                  Resume
                </>
              )}
            </button>
          )}
        </div>
      </header>

      {/* Secondary Workspace Controls Bar */}
      <div className="border-b border-[#242824] bg-[#161916] px-4 lg:px-6 py-2 flex flex-wrap items-center justify-between gap-3">
        {/* Left: Back to Campaign/Menu + Presets during Setup OR Speed/Reset during Battle */}
        <div className="flex flex-wrap items-center gap-2">
          {pendingCampaignBattle ? (
            <button
              type="button"
              onClick={handleReturnToCampaign}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#3B4237] bg-[#1F241E] px-2.5 py-1.5 text-xs font-medium text-[#F4CA6C] hover:bg-[#2A3028] whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D99B26]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Campaign
            </button>
          ) : null}

          <button
            type="button"
            onClick={handleBackToMenu}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#2C302C] bg-[#1D201D] px-2.5 py-1.5 text-xs font-medium text-[#ECEAE3] hover:bg-[#272B27] hover:text-white whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D99B26]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Menu
          </button>

          {pendingCampaignBattle && pendingTargetHex ? (
            <span className="inline-flex items-center gap-1.5 rounded-md border border-[#2C302C] bg-[#1D201D] px-2.5 py-1.5 text-xs font-medium text-[#D6D3C9] whitespace-nowrap shrink-0">
              <span className="text-[#F4CA6C] font-semibold">
                {pendingSourceHex ? `${pendingSourceHex.name} → ` : ''}
                {pendingTargetHex.name}
              </span>
              <span className="text-[#78766E]">·</span>
              <span>{activeMap.name}</span>
            </span>
          ) : (
            <button
              type="button"
              onClick={() => {
                setPhase((prev) => (prev === 'BATTLE' ? 'PAUSED' : prev));
                setScene('maps');
              }}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#2C302C] bg-[#1D201D] px-2.5 py-1.5 text-xs font-medium text-[#D6D3C9] hover:bg-[#272B27] hover:text-white whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D99B26]"
            >
              Map: <span className="text-[#F4CA6C] font-semibold">{activeMap.name}</span>
            </button>
          )}

          <span className="h-4 w-px bg-[#2A2E2A] mx-0.5 hidden sm:inline-block" aria-hidden="true" />

          {phase === 'SETUP' ? (
            <>
              <span className="text-xs text-[#8C8A82] mr-1">Formations</span>
              <div className="flex items-center rounded-md bg-[#111311] p-0.5 border border-[#282C28]">
                {eraPresets.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleLoadPreset(preset.id)}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors ${
                      activePresetId === preset.id
                        ? 'bg-[#2C312C] text-[#F4F1E8]'
                        : 'text-[#9A9890] hover:text-[#ECEAE3]'
                    }`}
                  >
                    {preset.name}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleClearMap}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#2C302C] px-2.5 py-1.5 text-xs font-medium text-[#B7B4AA] hover:bg-[#232723] hover:text-white whitespace-nowrap shrink-0 transition-colors"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear
              </button>
            </>
          ) : (
            <>
              <span className="text-xs text-[#8C8A82] mr-1">Speed</span>
              <div className="flex items-center rounded-md bg-[#111311] p-0.5 border border-[#282C28]">
                <button
                  type="button"
                  onClick={() => setSpeed(1)}
                  className={`px-2.5 py-1.5 text-xs font-mono-tabular font-medium rounded whitespace-nowrap shrink-0 transition-colors ${
                    speed === 1
                      ? 'bg-[#2C312C] text-[#F4F1E8]'
                      : 'text-[#9A9890] hover:text-white'
                  }`}
                >
                  1x
                </button>
                <button
                  type="button"
                  onClick={() => setSpeed(2)}
                  className={`px-2.5 py-1.5 text-xs font-mono-tabular font-medium rounded whitespace-nowrap shrink-0 transition-colors ${
                    speed === 2
                      ? 'bg-[#2C312C] text-[#F4F1E8]'
                      : 'text-[#9A9890] hover:text-white'
                  }`}
                >
                  2x
                </button>
              </div>

              <button
                type="button"
                onClick={handleResetFormation}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#2C302C] px-3 py-1.5 text-xs font-medium text-[#D6D3C9] hover:bg-[#232723] hover:text-white whitespace-nowrap shrink-0 transition-colors"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>

              <button
                type="button"
                onClick={handleClearMap}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#2C302C] px-2.5 py-1.5 text-xs font-medium text-[#A4A198] hover:bg-[#232723] hover:text-white whitespace-nowrap shrink-0 transition-colors"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear
              </button>
            </>
          )}
        </div>

        {/* Center/Right: Side Placement Selector & Utility Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {phase === 'SETUP' && (
            <div className="flex items-center rounded-md bg-[#111311] p-0.5 border border-[#282C28]">
              <button
                type="button"
                onClick={() => setPlacementTeamMode('auto')}
                className={`px-2.5 py-1.5 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors ${
                  placementTeamMode === 'auto'
                    ? 'bg-[#2C312C] text-[#F4F1E8]'
                    : 'text-[#9A9890] hover:text-white'
                }`}
              >
                Both Sides
              </button>
              <button
                type="button"
                onClick={() => setPlacementTeamMode('red')}
                className={`px-2.5 py-1.5 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors ${
                  placementTeamMode === 'red'
                    ? 'bg-[#9E2828] text-white'
                    : 'text-[#CE7A7A] hover:text-white'
                }`}
              >
                {teamLabels.red}
              </button>
              <button
                type="button"
                onClick={() => setPlacementTeamMode('blue')}
                className={`px-2.5 py-1.5 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors ${
                  placementTeamMode === 'blue'
                    ? 'bg-[#2557A4] text-white'
                    : 'text-[#7AA8E6] hover:text-white'
                }`}
              >
                {teamLabels.blue}
              </button>
            </div>
          )}

          {phase === 'SETUP' && (
            <button
              type="button"
              onClick={() =>
                setSelectedTool((prev) => (prev === 'pan' ? eraDefaultUnit : 'pan'))
              }
              title="Drag across map (Shortcut: H)"
              className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                selectedTool === 'pan'
                  ? 'border-[#D99B26] bg-[#D99B26]/15 text-[#F4CA6C]'
                  : 'border-[#2C302C] text-[#B7B4AA] hover:bg-[#232723] hover:text-white'
              }`}
            >
              <Hand className="h-3.5 w-3.5" />
              Pan Map
            </button>
          )}

          {/* Compact Map Zoom & Fit Controls */}
          <div className="flex items-center rounded-md bg-[#111311] p-0.5 border border-[#282C28]">
            <button
              type="button"
              onClick={() => zoomCameraBy(1 / 1.18)}
              aria-label="Zoom out"
              title="Zoom out (-)"
              className="px-2 py-1.5 text-xs text-[#A4A198] hover:text-white rounded transition-colors"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={fitCameraToMap}
              title="Fit entire battlefield (0)"
              className="px-2 py-1 text-[11px] font-mono-tabular font-medium text-[#D6D3C9] hover:text-white whitespace-nowrap transition-colors"
            >
              {cameraZoomPct}%
            </button>
            <button
              type="button"
              onClick={() => zoomCameraBy(1.18)}
              aria-label="Zoom in"
              title="Zoom in (+)"
              className="px-2 py-1.5 text-xs text-[#A4A198] hover:text-white rounded transition-colors"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={resetCameraToCenter}
              aria-label="Center camera"
              title="Center on frontline"
              className="px-2 py-1.5 text-xs text-[#A4A198] hover:text-white rounded transition-colors border-l border-[#232723]"
            >
              <Expand className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowAllRanges((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              showAllRanges
                ? 'border-[#D99B26] bg-[#D99B26]/15 text-[#F4CA6C]'
                : 'border-[#2C302C] text-[#B7B4AA] hover:bg-[#232723] hover:text-white'
            }`}
          >
            <Target className="h-3.5 w-3.5" />
            Ranges
          </button>

          <button
            type="button"
            onClick={() => setSpriteGuideOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#2C302C] px-2.5 py-1.5 text-xs font-medium text-[#B7B4AA] hover:bg-[#232723] hover:text-white whitespace-nowrap shrink-0 transition-colors"
          >
            <BookOpen className="h-3.5 w-3.5" />
            Sprites
          </button>

          <button
            type="button"
            onClick={handleSaveOffline}
            disabled={offlineSaveState === 'saving'}
            aria-label="Download offline HTML copy"
            className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              offlineSaveState === 'saved'
                ? 'border-[#2E7D4F] bg-[#193324] text-[#7BE0A3]'
                : 'border-[#2C302C] text-[#B7B4AA] hover:bg-[#232723] hover:text-white'
            }`}
          >
            {offlineSaveState === 'saved' ? (
              <Check className="h-3.5 w-3.5" />
            ) : (
              <Download className="h-3.5 w-3.5" />
            )}
            {offlineSaveState === 'saving'
              ? 'Saving...'
              : offlineSaveState === 'saved'
              ? 'Saved'
              : 'Save Offline'}
          </button>

          <button
            type="button"
            onClick={handleToggleSound}
            aria-label={soundEnabled ? 'Mute sound' : 'Unmute sound'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#2C302C] text-[#B7B4AA] hover:bg-[#232723] hover:text-white transition-colors"
          >
            {soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-[#7A7872]" />
            )}
          </button>
        </div>
      </div>

      {/* Main Battlefield Stage */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-2 lg:px-6 min-h-0">
        <div className="relative w-full max-w-[1040px]">
          <div className="relative overflow-hidden rounded-lg border border-[#2D312D] bg-[#1E1C18] shadow-xl">
            <canvas
              ref={canvasRef}
              role="img"
              aria-label="Frontlines tactical battlefield"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onPointerLeave={handlePointerLeave}
              onContextMenu={(e) => e.preventDefault()}
              className={`block w-full aspect-[2/1] select-none touch-none ${
                isPanningMap
                  ? 'cursor-grabbing'
                  : phase !== 'SETUP' || selectedTool === 'pan'
                  ? 'cursor-grab'
                  : selectedTool === 'erase'
                  ? 'cursor-not-allowed'
                  : 'cursor-crosshair'
              }`}
            />

            {/* Paused Overlay */}
            {phase === 'PAUSED' && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]">
                <div className="w-full max-w-xs rounded-lg border border-[#383C38] bg-[#1A1D1A]/95 p-5 text-center shadow-2xl">
                  <div className="font-display text-2xl font-bold tracking-wider text-[#F4F1E8]">
                    Battle Paused
                  </div>
                  <p className="mt-1 text-xs text-[#9C9A91]">
                    Press Space to resume or R to return to deployment
                  </p>
                  <div className="mt-4 flex items-center justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleTogglePause}
                      className="inline-flex items-center gap-1.5 rounded-md bg-[#D99B26] px-4 py-2 text-xs font-semibold text-[#141410] hover:bg-[#E7AA33] whitespace-nowrap transition-colors"
                    >
                      <Play className="h-3.5 w-3.5" />
                      Resume
                    </button>
                    <button
                      type="button"
                      onClick={handleResetFormation}
                      className="inline-flex items-center gap-1.5 rounded-md border border-[#343834] px-3.5 py-2 text-xs font-medium text-[#D6D3C9] hover:bg-[#252925] whitespace-nowrap transition-colors"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reset
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Victory / End of Battle Overlay */}
            {phase === 'VICTORY' && summary && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/62 p-4 backdrop-blur-[2px]">
                <div className="w-full max-w-md rounded-lg border border-[#383C38] bg-[#1A1D1A] p-6 text-center shadow-2xl">
                  <div className="text-xs font-medium text-[#A4A198]">
                    Battle Complete · {formatTime(summary.duration)}
                  </div>
                  <h2
                    className={`font-display mt-1 text-3xl font-bold tracking-wide ${
                      summary.winner === 'red'
                        ? 'text-[#EF6A6A]'
                        : summary.winner === 'blue'
                        ? 'text-[#6CA6F5]'
                        : 'text-[#ECEAE3]'
                    }`}
                  >
                    {summary.winner === 'red'
                      ? `${teamLabels.red} Victory`
                      : summary.winner === 'blue'
                      ? `${teamLabels.blue} Victory`
                      : 'Mutual Stalemate'}
                  </h2>

                  {pendingCampaignBattle && pendingTargetHex && (
                    <div className="mt-3 rounded-md border border-[#2D322D] bg-[#141714] px-3 py-2 text-xs">
                      {summary.winner === 'red' || summary.winner === 'blue' ? (
                        <span
                          className={
                            summary.winner === 'red'
                              ? 'font-medium text-[#EF6A6A]'
                              : 'font-medium text-[#6CA6F5]'
                          }
                        >
                          {teamLabels[summary.winner]} captures {pendingTargetHex.name}!
                        </span>
                      ) : (
                        <span className="font-medium text-[#D6D3C9]">
                          Stalemate — {pendingTargetHex.name} ownership unchanged
                        </span>
                      )}
                    </div>
                  )}

                  <div className="mt-5 grid grid-cols-2 gap-4 border-y border-[#2A2E2A] py-4 text-sm">
                    <div>
                      <div className="text-xs text-[#EF6A6A]">{teamLabels.red}</div>
                      <div className="font-mono-tabular mt-1 text-xl font-semibold text-[#F4F1E8]">
                        {summary.redRemaining} / {summary.redInitial}
                      </div>
                      <div className="text-xs text-[#908E86]">
                        Surviving · {summary.redKills} defeated
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-[#6CA6F5]">{teamLabels.blue}</div>
                      <div className="font-mono-tabular mt-1 text-xl font-semibold text-[#F4F1E8]">
                        {summary.blueRemaining} / {summary.blueInitial}
                      </div>
                      <div className="text-xs text-[#908E86]">
                        Surviving · {summary.blueKills} defeated
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                    {pendingCampaignBattle ? (
                      <>
                        <button
                          type="button"
                          onClick={handleReturnToCampaign}
                          className="inline-flex items-center gap-2 rounded-md bg-[#D99B26] px-4 py-2 text-sm font-semibold text-[#141410] hover:bg-[#E7AA33] whitespace-nowrap shrink-0 transition-colors"
                        >
                          <ArrowLeft className="h-4 w-4" />
                          Return to Campaign Map
                        </button>
                        <button
                          type="button"
                          onClick={handleReplayBattle}
                          className="inline-flex items-center gap-2 rounded-md border border-[#343834] px-4 py-2 text-sm font-medium text-[#D6D3C9] hover:bg-[#252925] whitespace-nowrap shrink-0 transition-colors"
                        >
                          <Swords className="h-4 w-4" />
                          Replay Battle
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={handleReplayBattle}
                          className="inline-flex items-center gap-2 rounded-md bg-[#D99B26] px-4 py-2 text-sm font-semibold text-[#141410] hover:bg-[#E7AA33] whitespace-nowrap shrink-0 transition-colors"
                        >
                          <Swords className="h-4 w-4" />
                          Replay Battle
                        </button>
                        <button
                          type="button"
                          onClick={handleResetFormation}
                          className="inline-flex items-center gap-2 rounded-md border border-[#343834] px-4 py-2 text-sm font-medium text-[#D6D3C9] hover:bg-[#252925] whitespace-nowrap shrink-0 transition-colors"
                        >
                          <RotateCcw className="h-4 w-4" />
                          Edit Formation
                        </button>
                        <button
                          type="button"
                          onClick={handleClearMap}
                          className="inline-flex items-center gap-2 rounded-md border border-[#343834] px-3.5 py-2 text-sm font-medium text-[#A4A198] hover:bg-[#252925] hover:text-white whitespace-nowrap shrink-0 transition-colors"
                        >
                          Clear
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Quiet Single-Line Battlefield Context & Unit Inspector Strip */}
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[#9C9A91] min-h-5">
            {hoveredUnit ? (
              <div className="flex flex-wrap items-center gap-2.5 text-[#ECEAE3]">
                <span
                  className={
                    hoveredUnit.team === 'red'
                      ? 'font-semibold text-[#EF6A6A]'
                      : 'font-semibold text-[#6CA6F5]'
                  }
                >
                  {teamLabels[hoveredUnit.team]}{' '}
                  {UNIT_SPECS[hoveredUnit.type].name}
                </span>
                <span className="text-[#565A56]" aria-hidden="true">
                  ·
                </span>
                <span
                  className={
                    hoveredUnit.isRegenerating
                      ? 'text-[#4ADE80]'
                      : 'text-[#E6C067]'
                  }
                >
                  State:{' '}
                  {hoveredUnit.isRegenerating
                    ? 'Regenerating (+5 HP/s)'
                    : hoveredUnit.bayonetCharging
                    ? hoveredUnit.state === 'attacking'
                      ? 'Bayonet Melee'
                      : 'Bayonet Charge'
                    : hoveredUnit.state === 'reloading' &&
                      hoveredUnit.attackCooldown > 0.05
                    ? `Reloading (${hoveredUnit.attackCooldown.toFixed(1)}s)`
                    : STATE_LABELS[hoveredUnit.state]}
                </span>
                <span className="text-[#565A56]" aria-hidden="true">
                  ·
                </span>
                <span className="font-mono-tabular">
                  Health {hoveredUnit.hp}/{hoveredUnit.maxHp}
                </span>
                <span className="text-[#565A56]" aria-hidden="true">
                  ·
                </span>
                <span className="font-mono-tabular">
                  Attack{' '}
                  {hoveredUnit.bayonetCharging
                    ? `${UNIT_SPECS[hoveredUnit.type].attack * 2} (2×)`
                    : `${UNIT_SPECS[hoveredUnit.type].attack}${
                        UNIT_SPECS[hoveredUnit.type].burstCount > 1 &&
                        !UNIT_SPECS[hoveredUnit.type].grenadeDamage
                          ? `×${UNIT_SPECS[hoveredUnit.type].burstCount}`
                          : ''
                      }`}
                </span>
                <span className="text-[#565A56]" aria-hidden="true">
                  ·
                </span>
                <span className="font-mono-tabular">
                  Range{' '}
                  {UNIT_SPECS[hoveredUnit.type].isMelee
                    ? 'Melee'
                    : UNIT_SPECS[hoveredUnit.type].range >= MAP_WIDTH
                    ? 'Full Map'
                    : UNIT_SPECS[hoveredUnit.type].range}
                </span>
                <span className="text-[#565A56]" aria-hidden="true">
                  ·
                </span>
                <span className="font-mono-tabular">
                  Cooldown {formatUnitCooldownDetail(UNIT_SPECS[hoveredUnit.type])}
                </span>
              </div>
            ) : phase === 'SETUP' ? (
              <div>
                {selectedTool === 'pan'
                  ? 'Drag anywhere on the battlefield or minimap to explore · Scroll to zoom · Press Space to start'
                  : selectedTool !== 'erase' && UNIT_SPECS[selectedTool].exclusiveTeam === 'blue'
                  ? `${teamLabels.blue} exclusive · Click or drag right half to deploy ${UNIT_SPECS[selectedTool].name} · Right-drag or Pan Map to move camera`
                  : selectedTool !== 'erase' && UNIT_SPECS[selectedTool].exclusiveTeam === 'red'
                  ? `${teamLabels.red} exclusive · Click or drag left half to deploy ${UNIT_SPECS[selectedTool].name} · Right-drag or Pan Map to move camera`
                  : 'Click or drag half to deploy · Right-click removes · Right-drag, Pan Map, or minimap drags camera · Scroll zooms'}
              </div>
            ) : (
              <div>
                Drag anywhere on the battlefield or minimap to pan · Scroll to
                zoom · Hover any unit to inspect
              </div>
            )}

            {!canStartBattle && phase === 'SETUP' && (
              <div className="text-[#E6B24C]">
                Deploy at least one unit for both {teamLabels.red} and{' '}
                {teamLabels.blue} to start
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Bottom Unit Selection & Stats Dock */}
      <section
        aria-label="Unit Deployment Bar"
        className="shrink-0 border-t border-[#272B27] bg-[#191C19] px-3 py-2.5 lg:px-5"
      >
        <div
          className={
            eraUnits.length === 1
              ? 'mx-auto max-w-[680px] grid grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_84px_92px]'
              : eraUnits.length <= 4
              ? 'mx-auto max-w-[1180px] grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-[repeat(3,minmax(0,1fr))_76px_84px]'
              : 'mx-auto max-w-[1760px] grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 min-[1740px]:grid-cols-[repeat(10,minmax(0,1fr))_54px_54px]'
          }
        >
          {eraUnits.map((unitType, idx) => {
            const spec = UNIT_SPECS[unitType];
            const isSelected = selectedTool === unitType;
            const disabled = phase !== 'SETUP';
            const cardTeam: Team = spec.exclusiveTeam ?? dockTeam;
            const isSpaciousEraDock = eraUnits.length <= 4;

            return (
              <button
                key={unitType}
                type="button"
                disabled={disabled}
                onClick={() => {
                  setSelectedTool(unitType);
                  if (spec.exclusiveTeam) {
                    setPreviewDockTeam(spec.exclusiveTeam);
                    if (placementTeamMode !== 'auto' && placementTeamMode !== spec.exclusiveTeam) {
                      setPlacementTeamMode(spec.exclusiveTeam);
                    }
                  }
                }}
                className={`group flex items-center gap-1.5 rounded-lg border p-2 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D99B26] ${
                  isSelected && !disabled
                    ? 'border-[#D99B26] bg-[#242721]'
                    : 'border-[#2B2F2B] bg-[#141714] hover:border-[#424742] hover:bg-[#1B1F1B]'
                } ${disabled ? 'opacity-70 cursor-default' : ''}`}
              >
                <div
                  className={`shrink-0 rounded-md bg-[#1D201D] ${
                    isSpaciousEraDock ? 'p-1' : 'p-0.5'
                  }`}
                >
                  <UnitSpriteCanvas
                    type={unitType}
                    team={cardTeam}
                    skin={getSkinForUnit(unitType, cardTeam, skins)}
                    state={isSelected && !disabled ? 'attacking' : 'idle'}
                    width={isSpaciousEraDock ? 54 : 46}
                    height={isSpaciousEraDock ? 44 : 40}
                    scale={
                      unitType === 'zeppelin'
                        ? 0.64
                        : unitType === 'biplane'
                        ? 0.75
                        : unitType === 'tank'
                        ? 0.72
                        : unitType === 'armoured_car' ||
                          unitType === 'napoleonic_artillery'
                        ? 0.78
                        : unitType === 'cavalry' ||
                          unitType === 'napoleonic_cavalry'
                        ? 0.76
                        : unitType === 'bicycle'
                        ? 0.82
                        : 0.88
                    }
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-1">
                    <span className="font-display text-[13px] xl:text-[14px] font-semibold tracking-wide text-[#F3F0E6] truncate">
                      {spec.name}
                      {isSpaciousEraDock ? ` · ${spec.shortName}` : ''}
                    </span>
                    <span className="font-mono-tabular text-[11px] text-[#7A7972] shrink-0">
                      {spec.exclusiveTeam === 'blue' ? (
                        <span className="text-[#6CA6F5] mr-1 font-sans text-[10px] font-medium">
                          {teamLabels.blue}
                        </span>
                      ) : spec.exclusiveTeam === 'red' ? (
                        <span className="text-[#EF6A6A] mr-1 font-sans text-[10px] font-medium">
                          {teamLabels.red}
                        </span>
                      ) : null}
                      {idx === 9 ? 0 : idx + 1}
                    </span>
                  </div>

                  <div
                    className={`mt-1 grid ${
                      isSpaciousEraDock
                        ? 'grid-cols-4 gap-1 text-[11px]'
                        : 'grid-cols-2 gap-x-2 gap-y-0.5 text-[10px] sm:text-[11px]'
                    }`}
                  >
                    <div>
                      <div className="text-[#86847C]">Attack</div>
                      <div className="font-mono-tabular font-semibold text-[#ECEAE3]">
                        {spec.attack}
                        {spec.burstCount > 1 && !spec.grenadeDamage
                          ? `×${spec.burstCount}`
                          : ''}
                      </div>
                    </div>
                    <div>
                      <div className="text-[#86847C]">Range</div>
                      <div className="font-mono-tabular font-semibold text-[#ECEAE3]">
                        {spec.isMelee
                          ? 'Melee'
                          : spec.range >= MAP_WIDTH
                          ? 'Full'
                          : spec.range}
                      </div>
                    </div>
                    <div>
                      <div className="text-[#86847C]">Cooldown</div>
                      <div className="font-mono-tabular font-semibold text-[#ECEAE3]">
                        {formatUnitCooldown(spec)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[#86847C]">Health</div>
                      <div className="font-mono-tabular font-semibold text-[#ECEAE3]">
                        {spec.health}
                      </div>
                    </div>
                  </div>
                </div>
              </button>
            );
          })}

          {/* Pan / Drag Map Tool */}
          <button
            type="button"
            disabled={phase !== 'SETUP'}
            onClick={() =>
              setSelectedTool((prev) => (prev === 'pan' ? eraDefaultUnit : 'pan'))
            }
            className={`col-span-1 flex flex-row min-[1740px]:flex-col items-center justify-center gap-1.5 rounded-lg border px-2 py-2.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D99B26] ${
              selectedTool === 'pan' && phase === 'SETUP'
                ? 'border-[#D99B26] bg-[#242721] text-[#F4CA6C]'
                : 'border-[#2B2F2B] bg-[#141714] text-[#B2AFA5] hover:border-[#424742] hover:text-white'
            } ${phase !== 'SETUP' ? 'opacity-50 cursor-default' : ''}`}
          >
            <Hand className="h-4 w-4" />
            <span className="whitespace-nowrap">Pan</span>
          </button>

          {/* Remove / Erase Unit Tool */}
          <button
            type="button"
            disabled={phase !== 'SETUP'}
            onClick={() =>
              setSelectedTool((prev) => (prev === 'erase' ? eraDefaultUnit : 'erase'))
            }
            className={`col-span-1 flex flex-row min-[1740px]:flex-col items-center justify-center gap-1.5 rounded-lg border px-2 py-2.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D99B26] ${
              selectedTool === 'erase' && phase === 'SETUP'
                ? 'border-[#DC4C4C] bg-[#311A1A] text-[#F8B4B4]'
                : 'border-[#2B2F2B] bg-[#141714] text-[#B2AFA5] hover:border-[#424742] hover:text-white'
            } ${phase !== 'SETUP' ? 'opacity-50 cursor-default' : ''}`}
          >
            <Eraser className="h-4 w-4" />
            <span className="whitespace-nowrap">Remove</span>
          </button>
        </div>
      </section>

      <SpriteGuideModal
        open={spriteGuideOpen}
        onClose={() => setSpriteGuideOpen(false)}
        skins={skins}
        eraId={activeEra}
      />
    </div>
  );
}
