import { FormEvent, useEffect, useState } from 'react';
import {
  CampaignHexDef,
  CampaignSave,
  WWI_HEXES,
  WWI_HEX_MAP,
  areHexesAdjacent,
  countCampaignHexes,
  getHexCenter,
  getHexPolygonPoints,
} from '../game/campaign';
import { MapId, Team } from '../game/types';
import {
  ArrowLeftIcon,
  CheckIcon,
  FolderOpenIcon,
  MapIcon,
  PlusIcon,
  SaveIcon,
  Trash2Icon,
} from './Icons';

interface CampaignSceneProps {
  campaigns: CampaignSave[];
  activeCampaign: CampaignSave | null;
  onCreateCampaign: (name: string, playerFaction: Team) => void;
  onOpenCampaign: (campaignId: string) => void;
  onSaveCampaign: () => void;
  onDeleteCampaign: (campaignId: string) => void;
  onLaunchHexBattle: (sourceHexId: string, targetHexId: string) => void;
  onBackToMenu: () => void;
}

const MAP_TERRAIN_TAG: Record<MapId, string> = {
  somme: 'River',
  ypres: 'Barren',
  isonzo: 'Mountain',
  dorian: 'Lake',
  alps: 'Alpine Peak',
  village: 'Village',
};

const HEX_SIZE = 52;
const ORIGIN_X = 95;
const ORIGIN_Y = 76;

function formatSavedTime(ts: number): string {
  try {
    return new Date(ts).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return 'Saved locally';
  }
}

export function CampaignScene({
  campaigns,
  activeCampaign,
  onCreateCampaign,
  onOpenCampaign,
  onSaveCampaign,
  onDeleteCampaign,
  onLaunchHexBattle,
  onBackToMenu,
}: CampaignSceneProps) {
  const [view, setView] = useState<'map' | 'saves'>(() =>
    activeCampaign ? 'map' : 'saves'
  );
  const [newName, setNewName] = useState('Great War 1916');
  const [newFaction, setNewFaction] = useState<Team>('blue');
  const [selectedHexId, setSelectedHexId] = useState<string | null>(null);
  const [hoveredHexId, setHoveredHexId] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState(false);

  // Sync view if activeCampaign disappears (e.g. deleted)
  useEffect(() => {
    if (!activeCampaign && view === 'map') {
      setView('saves');
    }
  }, [activeCampaign, view]);

  // Clear hex selection when switching active campaign
  useEffect(() => {
    setSelectedHexId(null);
  }, [activeCampaign?.id]);

  useEffect(() => {
    if (!justSaved) return;
    const t = window.setTimeout(() => setJustSaved(false), 1800);
    return () => window.clearTimeout(t);
  }, [justSaved]);

  const handleCreateSubmit = (e: FormEvent) => {
    e.preventDefault();
    onCreateCampaign(newName, newFaction);
    setSelectedHexId(null);
    setView('map');
  };

  const handleOpenSaved = (id: string) => {
    onOpenCampaign(id);
    setSelectedHexId(null);
    setView('map');
  };

  const handleSaveClick = () => {
    onSaveCampaign();
    setJustSaved(true);
  };

  const handleHexClick = (hex: CampaignHexDef) => {
    if (!selectedHexId) {
      setSelectedHexId(hex.id);
      return;
    }
    if (selectedHexId === hex.id) {
      setSelectedHexId(null);
      return;
    }
    const sourceHex = WWI_HEX_MAP[selectedHexId];
    if (sourceHex && areHexesAdjacent(sourceHex, hex)) {
      onLaunchHexBattle(sourceHex.id, hex.id);
      return;
    }
    // Clicking a non-adjacent hex switches selection to that hex smoothly
    setSelectedHexId(hex.id);
  };

  const counts = activeCampaign ? countCampaignHexes(activeCampaign) : null;
  const selectedHex = selectedHexId ? WWI_HEX_MAP[selectedHexId] ?? null : null;
  const hoveredHex = hoveredHexId ? WWI_HEX_MAP[hoveredHexId] ?? null : null;

  const campaignWinner: Team | null =
    counts && counts.red === counts.total
      ? 'red'
      : counts && counts.blue === counts.total
      ? 'blue'
      : null;

  return (
    <div className="min-h-screen flex flex-col bg-[#141614] text-[#ECEAE3]">
      <header className="min-h-14 shrink-0 border-b border-[#272B27] bg-[#191C19] px-4 py-2 lg:px-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="font-display text-lg sm:text-xl font-bold tracking-wider text-[#F4F1E8] whitespace-nowrap shrink-0">
            Frontlines
          </span>
          {activeCampaign && view === 'map' && counts && (
            <>
              <span className="text-[#4F544F]" aria-hidden="true">
                ·
              </span>
              <span className="text-xs sm:text-sm font-semibold text-[#D6D3C9] truncate max-w-[200px]">
                {activeCampaign.name}
              </span>
              <span className="hidden md:inline-flex items-center gap-2 text-xs text-[#9C9A91] whitespace-nowrap shrink-0">
                <span className="font-semibold text-[#EF6A6A]">
                  Central {counts.red}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-[#6CA6F5]">
                  Entente {counts.blue}
                </span>
              </span>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {activeCampaign && view === 'map' && (
            <>
              <button
                type="button"
                onClick={handleSaveClick}
                className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D99B26] ${
                  justSaved
                    ? 'border-[#2E7D4F] bg-[#193324] text-[#7BE0A3]'
                    : 'border-[#323632] bg-[#1F231F] text-[#ECEAE3] hover:bg-[#2A2F2A]'
                }`}
              >
                {justSaved ? (
                  <CheckIcon className="h-3.5 w-3.5" />
                ) : (
                  <SaveIcon className="h-3.5 w-3.5" />
                )}
                {justSaved ? 'Saved' : 'Save'}
              </button>

              <button
                type="button"
                onClick={() => setView('saves')}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#323632] bg-[#1F231F] px-3 py-1.5 text-xs sm:text-sm font-medium text-[#ECEAE3] hover:bg-[#2A2F2A] whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D99B26]"
              >
                <FolderOpenIcon className="h-3.5 w-3.5" />
                New / Open
              </button>
            </>
          )}

          {activeCampaign && view === 'saves' && (
            <button
              type="button"
              onClick={() => setView('map')}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#D99B26] px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-[#141410] hover:bg-[#E7AA33] whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D99B26]"
            >
              <MapIcon className="h-3.5 w-3.5" />
              Resume Map
            </button>
          )}

          <button
            type="button"
            onClick={onBackToMenu}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#323632] bg-[#1F231F] px-3.5 py-1.5 text-xs sm:text-sm font-medium text-[#ECEAE3] hover:bg-[#2A2F2A] hover:text-white whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D99B26]"
          >
            <ArrowLeftIcon className="h-3.5 w-3.5" />
            Back to Menu
          </button>
        </div>
      </header>

      {view === 'saves' || !activeCampaign ? (
        <main className="flex-1 mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:py-10">
          <div className="border-b border-[#272B27] pb-5">
            <p className="text-xs font-medium tracking-wider text-[#C7B382]">
              Grand Campaign · Local Saves
            </p>
            <h1 className="font-display mt-1.5 text-3xl sm:text-4xl font-bold tracking-wide text-[#F4F1E8]">
              WWI Campaign Command
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-[#A5A39A]">
              Create a new campaign or open a locally saved war map. Capture
              adjacent hexes across Europe by winning tactical battles.
            </p>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-[360px_1fr]">
            {/* Create New Campaign */}
            <form
              onSubmit={handleCreateSubmit}
              className="rounded-xl border border-[#2B302B] bg-[#181B18] p-5 flex flex-col justify-between"
            >
              <div>
                <h2 className="font-display text-xl font-semibold tracking-wide text-[#F4F1E8]">
                  Create New Campaign
                </h2>
                <p className="mt-1 text-xs text-[#9C9A91]">
                  Starts a fresh 33-hex WWI Europe map saved locally in this app.
                </p>

                <div className="mt-5">
                  <label
                    htmlFor="campaign-name-input"
                    className="block text-xs font-medium text-[#D6D3C9]"
                  >
                    Campaign Name
                  </label>
                  <input
                    id="campaign-name-input"
                    type="text"
                    maxLength={40}
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Great War 1916"
                    className="mt-1.5 w-full rounded-md border border-[#343934] bg-[#121412] px-3 py-2 text-sm text-[#F4F1E8] placeholder:text-[#6E6D66] focus:border-[#D99B26] focus:outline-none"
                  />
                </div>

                <div className="mt-4">
                  <span className="block text-xs font-medium text-[#D6D3C9]">
                    Commander Faction
                  </span>
                  <div className="mt-1.5 grid grid-cols-2 gap-2 rounded-md border border-[#2C302C] bg-[#121412] p-1">
                    <button
                      type="button"
                      onClick={() => setNewFaction('red')}
                      className={`rounded px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                        newFaction === 'red'
                          ? 'bg-[#9E2828] text-white'
                          : 'text-[#CE7A7A] hover:text-white'
                      }`}
                    >
                      Central Powers
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewFaction('blue')}
                      className={`rounded px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                        newFaction === 'blue'
                          ? 'bg-[#2557A4] text-white'
                          : 'text-[#7AA8E6] hover:text-white'
                      }`}
                    >
                      Entente
                    </button>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="mt-6 w-full inline-flex items-center justify-center gap-2 rounded-md bg-[#D99B26] px-5 py-2.5 text-sm font-semibold text-[#141410] hover:bg-[#E7AA33] whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D99B26]"
              >
                <PlusIcon className="h-4 w-4" />
                Create &amp; Start
              </button>
            </form>

            {/* Open Locally Saved Campaigns */}
            <section className="rounded-xl border border-[#2B302B] bg-[#181B18] p-5">
              <div className="flex items-baseline justify-between gap-4">
                <h2 className="font-display text-xl font-semibold tracking-wide text-[#F4F1E8]">
                  Saved Campaigns
                </h2>
                <span className="font-mono-tabular text-xs text-[#95938B]">
                  {campaigns.length} {campaigns.length === 1 ? 'save' : 'saves'}
                </span>
              </div>

              {campaigns.length === 0 ? (
                <div className="mt-6 rounded-lg bg-[#131513] px-5 py-10 text-center">
                  <p className="text-sm font-medium text-[#C8C5BC]">
                    No local campaigns saved yet
                  </p>
                  <p className="mt-1 text-xs text-[#8E8C84]">
                    Create a campaign on the left to open the WWI hex map.
                  </p>
                </div>
              ) : (
                <div className="mt-4 divide-y divide-[#262A26]">
                  {campaigns.map((cmp) => {
                    const c = countCampaignHexes(cmp);
                    const isCurrent = activeCampaign?.id === cmp.id;
                    return (
                      <div
                        key={cmp.id}
                        className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-1 last:pb-1"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-display text-lg font-semibold text-[#F4F1E8] truncate">
                              {cmp.name}
                            </span>
                            {isCurrent && (
                              <span className="text-[11px] font-semibold text-[#D99B26]">
                                · Active
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-xs text-[#9A988F]">
                            <span
                              className={
                                cmp.playerFaction === 'red'
                                  ? 'text-[#EF6A6A]'
                                  : 'text-[#6CA6F5]'
                              }
                            >
                              {cmp.playerFaction === 'red'
                                ? 'Central Powers'
                                : 'Entente'}
                            </span>
                            {' · '}
                            Central {c.red} – Entente {c.blue}
                            {' · '}
                            {cmp.battlesFought}{' '}
                            {cmp.battlesFought === 1 ? 'battle' : 'battles'}
                            {' · '}
                            {formatSavedTime(cmp.updatedAt)}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleOpenSaved(cmp.id)}
                            className="inline-flex items-center gap-1.5 rounded-md bg-[#D99B26] px-3.5 py-1.5 text-xs font-semibold text-[#141410] hover:bg-[#E7AA33] whitespace-nowrap shrink-0 transition-colors"
                          >
                            <FolderOpenIcon className="h-3.5 w-3.5" />
                            Open
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteCampaign(cmp.id)}
                            aria-label={`Delete ${cmp.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#323632] text-[#A4A198] hover:border-[#C94A4A] hover:bg-[#2F1B1B] hover:text-[#F5A8A8] transition-colors"
                          >
                            <Trash2Icon className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        </main>
      ) : (
        <main className="flex-1 mx-auto w-full max-w-6xl px-3 py-4 sm:px-6 flex flex-col items-center justify-center">
          <div className="w-full">
            {/* Campaign Victory Banner when one side controls all 33 hexes */}
            {campaignWinner && (
              <div className="mb-3 rounded-lg border border-[#D99B26]/70 bg-[#232117] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-display text-lg font-bold text-[#F4CA6C]">
                    {campaignWinner === 'red'
                      ? 'Central Powers Win the Great War!'
                      : 'Entente Wins the Great War!'}
                  </div>
                  <div className="text-xs text-[#C7C2B5]">
                    All {counts?.total} European theater hexes are under one
                    command. You can still replay any sector or start a new
                    campaign.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setView('saves')}
                  className="rounded-md bg-[#D99B26] px-3.5 py-1.5 text-xs font-semibold text-[#141410] hover:bg-[#E7AA33] whitespace-nowrap shrink-0"
                >
                  New Campaign
                </button>
              </div>
            )}

            {/* WWI European Theater Hex Map */}
            <div className="relative overflow-hidden rounded-xl border border-[#2C312C] bg-[#121A20] shadow-2xl">
              <svg
                viewBox="0 0 860 470"
                role="img"
                aria-label="World War I European Theater Hex Map"
                className="block w-full h-auto select-none"
              >
                {/* Sea background gradient */}
                <defs>
                  <radialGradient id="ww1-sea-grad" cx="50%" cy="48%" r="65%">
                    <stop offset="0%" stopColor="#1A2630" />
                    <stop offset="100%" stopColor="#0E151B" />
                  </radialGradient>
                </defs>
                <rect width="860" height="470" fill="url(#ww1-sea-grad)" />

                {/* Subtle stylized WWI Europe landmass silhouettes beneath hexes */}
                <g fill="#1D261F" stroke="#2D3C32" strokeWidth="1.5">
                  {/* Great Britain coast */}
                  <polygon points="36,36 128,28 134,116 40,124" />
                  {/* Continental Europe (France, Germany, Austria-Hungary, Russia) */}
                  <polygon points="32,126 164,34 696,26 818,164 786,278 656,310 644,432 520,444 436,416 392,318 334,436 276,436 218,314 108,308 32,262" />
                </g>

                {/* Cartographic sea labels */}
                <g
                  fill="rgba(162, 194, 214, 0.25)"
                  fontSize="12"
                  fontFamily="Oswald, sans-serif"
                  letterSpacing="2.4"
                >
                  <text x="195" y="34">
                    NORTH SEA
                  </text>
                  <text x="86" y="378">
                    MEDITERRANEAN SEA
                  </text>
                  <text x="724" y="388">
                    BLACK SEA
                  </text>
                </g>

                {/* Subtle frontlines / hex tiles */}
                {WWI_HEXES.map((hex) => {
                  const owner = activeCampaign.owners[hex.id] ?? hex.initialOwner;
                  const { x, y } = getHexCenter(
                    hex.col,
                    hex.row,
                    HEX_SIZE,
                    ORIGIN_X,
                    ORIGIN_Y
                  );
                  const points = getHexPolygonPoints(x, y, HEX_SIZE - 2);
                  const isSelected = selectedHexId === hex.id;
                  const isAdjacent =
                    selectedHex !== null && areHexesAdjacent(selectedHex, hex);
                  const isHovered = hoveredHexId === hex.id;
                  const dimmed =
                    selectedHex !== null && !isSelected && !isAdjacent;

                  const fill =
                    owner === 'red'
                      ? isSelected
                        ? '#993030'
                        : isAdjacent
                        ? '#872D2D'
                        : isHovered
                        ? '#7D2929'
                        : '#672222'
                      : isSelected
                      ? '#2C5FA8'
                      : isAdjacent
                      ? '#275596'
                      : isHovered
                      ? '#254F8C'
                      : '#1E3F70';

                  const stroke = isSelected
                    ? '#F5C451'
                    : isAdjacent
                    ? '#E8AA35'
                    : owner === 'red'
                    ? '#D15454'
                    : '#5A95E6';

                  return (
                    <g
                      key={hex.id}
                      onClick={() => handleHexClick(hex)}
                      onMouseEnter={() => setHoveredHexId(hex.id)}
                      onMouseLeave={() =>
                        setHoveredHexId((prev) => (prev === hex.id ? null : prev))
                      }
                      style={{ cursor: 'pointer', opacity: dimmed ? 0.68 : 1 }}
                      role="button"
                      tabIndex={0}
                      aria-label={`${hex.name} (${
                        owner === 'red' ? 'Central Powers' : 'Entente'
                      }, ${MAP_TERRAIN_TAG[hex.mapId]} battlefield)`}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleHexClick(hex);
                        }
                      }}
                    >
                      <polygon
                        points={points}
                        fill={fill}
                        stroke={stroke}
                        strokeWidth={isSelected ? 3.2 : isAdjacent ? 2.4 : 1.5}
                        strokeDasharray={isAdjacent ? '5 3' : undefined}
                      />

                      {/* Inner hex accent line for selected / adjacent targets */}
                      {(isSelected || isAdjacent) && (
                        <polygon
                          points={getHexPolygonPoints(x, y, HEX_SIZE - 8)}
                          fill="none"
                          stroke={
                            isSelected
                              ? 'rgba(255, 224, 130, 0.65)'
                              : 'rgba(232, 170, 53, 0.45)'
                          }
                          strokeWidth="1"
                        />
                      )}

                      <text
                        x={x}
                        y={y - 3}
                        textAnchor="middle"
                        fill="#F4F1E8"
                        fontSize="12.5"
                        fontWeight="600"
                        fontFamily="Oswald, sans-serif"
                        letterSpacing="0.5"
                        style={{
                          paintOrder: 'stroke',
                          stroke: 'rgba(12, 14, 14, 0.85)',
                          strokeWidth: 3,
                        }}
                      >
                        {hex.name}
                      </text>

                      <text
                        x={x}
                        y={y + 14}
                        textAnchor="middle"
                        fill="rgba(236, 234, 227, 0.72)"
                        fontSize="9.5"
                        fontFamily="Plus Jakarta Sans, system-ui, sans-serif"
                      >
                        {MAP_TERRAIN_TAG[hex.mapId]}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Quiet Campaign Instruction & Inspector Strip */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 px-1 text-xs sm:text-sm text-[#B2AFA5]">
              <div className="flex flex-wrap items-center gap-2">
                {selectedHex ? (
                  <>
                    <span className="font-semibold text-[#F4CA6C]">
                      Selected: {selectedHex.name}
                    </span>
                    <span className="text-[#585C58]" aria-hidden="true">
                      ·
                    </span>
                    <span>
                      Click any highlighted adjacent hex to open battle
                      {hoveredHex && areHexesAdjacent(selectedHex, hoveredHex)
                        ? ` (${selectedHex.name} → ${hoveredHex.name} on ${MAP_TERRAIN_TAG[hoveredHex.mapId]})`
                        : '.'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedHexId(null)}
                      className="ml-1 rounded border border-[#343934] px-2 py-0.5 text-xs text-[#D6D3C9] hover:bg-[#232723]"
                    >
                      Cancel
                    </button>
                  </>
                ) : hoveredHex ? (
                  <>
                    <span
                      className={
                        (activeCampaign.owners[hoveredHex.id] ??
                          hoveredHex.initialOwner) === 'red'
                          ? 'font-semibold text-[#EF6A6A]'
                          : 'font-semibold text-[#6CA6F5]'
                      }
                    >
                      {hoveredHex.name}
                    </span>
                    <span className="text-[#585C58]" aria-hidden="true">
                      ·
                    </span>
                    <span>
                      {hoveredHex.theater} · {MAP_TERRAIN_TAG[hoveredHex.mapId]}{' '}
                      Map · Click to select
                    </span>
                  </>
                ) : (
                  <span>
                    Click any hex, then click an adjacent hex to start a battle.
                    The winner captures the contested hex.
                  </span>
                )}
              </div>

              {activeCampaign.lastResult && (
                <div className="text-xs text-[#9C9A91]">
                  Last: {activeCampaign.lastResult}
                </div>
              )}
            </div>
          </div>
        </main>
      )}
    </div>
  );
}
