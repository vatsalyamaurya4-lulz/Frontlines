import { useEffect, useRef } from 'react';
import { renderMapPreview } from '../game/renderer';
import {
  BATTLE_ERAS,
  BATTLE_MAPS,
  EraId,
  MapId,
} from '../game/types';
import { ArrowLeftIcon, SwordsIcon } from './Icons';

interface MapSelectSceneProps {
  eraId: EraId;
  selectedMapId: MapId;
  onSelectMap: (mapId: MapId) => void;
  onBackToEras: () => void;
  onBackToMenu: () => void;
}

function MapPreviewCanvas({ mapId }: { mapId: MapId }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = 440;
    const height = 220;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const animated = !prefersReducedMotion && (mapId === 'somme' || mapId === 'dorian');

    let rafId = 0;
    const start = performance.now();

    const draw = (now: number) => {
      if (!document.hidden) {
        const elapsed = animated ? (now - start) / 1000 : 0;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        renderMapPreview(ctx, mapId, width, height, elapsed);
      }
      if (animated) {
        rafId = requestAnimationFrame(draw);
      }
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [mapId]);

  return (
    <canvas
      ref={canvasRef}
      className="block w-full aspect-[2/1] rounded-lg bg-[#121412]"
      aria-hidden="true"
    />
  );
}

export function MapSelectScene({
  eraId,
  selectedMapId,
  onSelectMap,
  onBackToEras,
  onBackToMenu,
}: MapSelectSceneProps) {
  const eraSpec = BATTLE_ERAS.find((e) => e.id === eraId) ?? BATTLE_ERAS[0];
  const eraMaps = BATTLE_MAPS.filter((m) => m.era === eraId);

  return (
    <div className="min-h-screen flex flex-col bg-[#141614] text-[#ECEAE3]">
      <header className="h-14 shrink-0 border-b border-[#272B27] bg-[#191C19] px-4 lg:px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="font-display text-lg sm:text-xl font-bold tracking-wider text-[#F4F1E8] whitespace-nowrap shrink-0">
            Frontlines
          </span>
          <span className="text-[#4F544F]" aria-hidden="true">
            ·
          </span>
          <span className="text-xs sm:text-sm font-semibold text-[#D99B26] whitespace-nowrap shrink-0">
            {eraSpec.title} Era
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBackToEras}
            className="inline-flex items-center gap-2 rounded-md border border-[#323632] bg-[#1F231F] px-3.5 py-2 text-xs sm:text-sm font-medium text-[#ECEAE3] hover:bg-[#2A2F2A] hover:text-white whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D99B26]"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            Back to Eras
          </button>

          <button
            type="button"
            onClick={onBackToMenu}
            className="inline-flex items-center gap-2 rounded-md border border-[#323632] bg-[#1F231F] px-3.5 py-2 text-xs sm:text-sm font-medium text-[#B2AFA5] hover:bg-[#2A2F2A] hover:text-white whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D99B26]"
          >
            Menu
          </button>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:py-10">
        <div className="border-b border-[#272B27] pb-5">
          <p className="text-xs font-medium tracking-wider text-[#C7B382]">
            {eraSpec.title} Theater of Operations · {eraSpec.subtitle}
          </p>
          <h1 className="font-display mt-1.5 text-3xl sm:text-4xl font-bold tracking-wide text-[#F4F1E8]">
            Choose Battlefield Map
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#A5A39A]">
            Pick a historical {eraSpec.title} battleground before deploying your{' '}
            {eraSpec.teamLabels.red} and {eraSpec.teamLabels.blue} forces.
          </p>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-2">
          {eraMaps.map((map) => {
            const isSelected = map.id === selectedMapId;
            return (
              <article
                key={map.id}
                className={`flex flex-col justify-between rounded-xl border p-4 sm:p-5 transition-colors ${
                  isSelected
                    ? 'border-[#D99B26] bg-[#1E211C]'
                    : 'border-[#2B302B] bg-[#181B18] hover:border-[#414741]'
                }`}
              >
                <div>
                  <MapPreviewCanvas mapId={map.id} />

                  <div className="mt-4 flex items-start justify-between gap-4">
                    <div>
                      <h2 className="font-display text-2xl font-semibold tracking-wide text-[#F4F1E8]">
                        {map.name}
                      </h2>
                      <p className="mt-0.5 text-xs font-medium text-[#D99B26]">
                        {map.effectLabel}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectMap(map.id)}
                      className="inline-flex items-center gap-1.5 rounded-md bg-[#D99B26] px-4 py-2 text-xs sm:text-sm font-semibold text-[#141410] hover:bg-[#E7AA33] whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D99B26]"
                    >
                      <SwordsIcon className="h-3.5 w-3.5" />
                      Deploy
                    </button>
                  </div>

                  <p className="mt-2.5 text-sm leading-relaxed text-[#B2AFA5]">
                    {map.description}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </main>
    </div>
  );
}
