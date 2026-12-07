import { useEffect, useRef } from 'react';
import { renderMapPreview } from '../game/renderer';
import { drawUnitSprite } from '../game/sprites';
import {
  BATTLE_ERAS,
  BATTLE_MAPS,
  ERA_UNIT_ORDER,
  EraId,
  EraSpec,
  TeamSkins,
} from '../game/types';
import { ArrowLeftIcon, SwordsIcon } from './Icons';

interface EraSelectSceneProps {
  selectedEra: EraId;
  onSelectEra: (eraId: EraId) => void;
  onBackToMenu: () => void;
  skins?: TeamSkins;
}

function EraPreviewCanvas({
  era,
  skins,
}: {
  era: EraSpec;
  skins?: TeamSkins;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = 460;
    const height = 230;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    renderMapPreview(ctx, era.defaultMapId, width, height, 0);

    // Scrim band along bottom for crisp era unit silhouette preview
    const grad = ctx.createLinearGradient(0, height * 0.45, 0, height);
    grad.addColorStop(0, 'rgba(16, 18, 16, 0)');
    grad.addColorStop(1, 'rgba(16, 18, 16, 0.55)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, height * 0.45, width, height * 0.55);

    if (era.id === '1812') {
      // Coalition (left): Bronze cannon, musket line, and charging cuirassier
      ctx.save();
      ctx.translate(90, 146);
      drawUnitSprite(ctx, 'napoleonic_artillery', 'red', 'attacking', 0.4, 1, 1.0, false, skins?.coalition1812);
      ctx.restore();
      ctx.save();
      ctx.translate(158, 102);
      drawUnitSprite(ctx, 'musket_soldier', 'red', 'attacking', 0.4, 1, 1.1, false, skins?.coalition1812);
      ctx.restore();
      ctx.save();
      ctx.translate(182, 162);
      drawUnitSprite(ctx, 'napoleonic_cavalry', 'red', 'moving', 0.4, 1, 1.05, false, skins?.coalition1812);
      ctx.restore();

      // French Empire (right): Bronze cannon, musket line, and charging cuirassier
      ctx.save();
      ctx.translate(370, 146);
      drawUnitSprite(ctx, 'napoleonic_artillery', 'blue', 'idle', 0.4, -1, 1.0, false, skins?.french1812);
      ctx.restore();
      ctx.save();
      ctx.translate(302, 102);
      drawUnitSprite(ctx, 'musket_soldier', 'blue', 'idle', 0.4, -1, 1.1, false, skins?.french1812);
      ctx.restore();
      ctx.save();
      ctx.translate(278, 162);
      drawUnitSprite(ctx, 'napoleonic_cavalry', 'blue', 'attacking', 0.4, -1, 1.05, false, skins?.french1812);
      ctx.restore();
    } else {
      ctx.save();
      ctx.translate(120, 146);
      drawUnitSprite(ctx, 'tank', 'red', 'moving', 0.4, 1, 1.0, false, skins?.red);
      ctx.restore();
      ctx.save();
      ctx.translate(174, 108);
      drawUnitSprite(ctx, 'soldier', 'red', 'attacking', 0.4, 1, 1.05, false, skins?.red);
      ctx.restore();
      ctx.save();
      ctx.translate(292, 108);
      drawUnitSprite(ctx, 'soldier', 'blue', 'attacking', 0.4, -1, 1.05, false, skins?.blue);
      ctx.restore();
      ctx.save();
      ctx.translate(342, 146);
      drawUnitSprite(ctx, 'machinegunner', 'blue', 'attacking', 0.4, -1, 1.0, false, skins?.blue);
      ctx.restore();
    }
  }, [era, skins]);

  return (
    <canvas
      ref={canvasRef}
      className="block w-full aspect-[2/1] rounded-lg bg-[#121412]"
      aria-hidden="true"
    />
  );
}

export function EraSelectScene({
  selectedEra,
  onSelectEra,
  onBackToMenu,
  skins,
}: EraSelectSceneProps) {
  return (
    <div className="min-h-screen flex flex-col bg-[#141614] text-[#ECEAE3]">
      <header className="h-14 shrink-0 border-b border-[#272B27] bg-[#191C19] px-4 lg:px-6 flex items-center justify-between gap-8">
        <span className="font-display text-lg sm:text-xl font-bold tracking-wider text-[#F4F1E8] whitespace-nowrap shrink-0">
          Frontlines
        </span>

        <button
          type="button"
          onClick={onBackToMenu}
          className="inline-flex items-center gap-2 rounded-md border border-[#323632] bg-[#1F231F] px-4 py-2 text-xs sm:text-sm font-medium text-[#ECEAE3] hover:bg-[#2A2F2A] hover:text-white whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D99B26]"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          Back to Menu
        </button>
      </header>

      <main className="flex-1 mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:py-10">
        <div className="border-b border-[#272B27] pb-5">
          <p className="text-xs font-medium tracking-wider text-[#C7B382]">
            Campaign Archive · Select Historical Period
          </p>
          <h1 className="font-display mt-1.5 text-3xl sm:text-4xl font-bold tracking-wide text-[#F4F1E8]">
            Choose Era
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#A5A39A]">
            Select an era to view its historical battlefields, factions, and
            period-authentic units.
          </p>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-6 md:grid-cols-2">
          {BATTLE_ERAS.map((era) => {
            const isSelected = era.id === selectedEra;
            const eraMaps = BATTLE_MAPS.filter((m) => m.era === era.id);
            const eraUnits = ERA_UNIT_ORDER[era.id];

            return (
              <article
                key={era.id}
                className={`flex flex-col justify-between rounded-xl border p-4 sm:p-5 transition-colors ${
                  isSelected
                    ? 'border-[#D99B26] bg-[#1E211C]'
                    : 'border-[#2B302B] bg-[#181B18] hover:border-[#414741]'
                }`}
              >
                <div>
                  <EraPreviewCanvas era={era} skins={skins} />

                  <div className="mt-4 flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-baseline gap-2.5">
                        <h2 className="font-display text-3xl font-bold tracking-wide text-[#F4F1E8]">
                          {era.title}
                        </h2>
                        <span className="text-sm font-medium text-[#D99B26]">
                          {era.subtitle}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs font-medium text-[#9C9A91]">
                        {era.yearsLabel}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectEra(era.id)}
                      className="inline-flex items-center gap-1.5 rounded-md bg-[#D99B26] px-4 py-2 text-xs sm:text-sm font-semibold text-[#141410] hover:bg-[#E7AA33] whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D99B26]"
                    >
                      <SwordsIcon className="h-3.5 w-3.5" />
                      Select Era
                    </button>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-[#B2AFA5]">
                    {era.description}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-[#282C28] flex flex-wrap items-center justify-between gap-2 text-xs text-[#9C9A91]">
                  <span>
                    <strong className="font-semibold text-[#ECEAE3]">
                      {eraMaps.length}
                    </strong>{' '}
                    {eraMaps.length === 1 ? 'Map' : 'Maps'} (
                    {eraMaps.map((m) => m.name).join(', ')})
                  </span>
                  <span>
                    <strong className="font-semibold text-[#ECEAE3]">
                      {eraUnits.length}
                    </strong>{' '}
                    {eraUnits.length === 1 ? 'Unit' : 'Units'} ·{' '}
                    {era.teamLabels.red} vs {era.teamLabels.blue}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </main>
    </div>
  );
}
