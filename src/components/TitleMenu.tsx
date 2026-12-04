import { useEffect, useRef } from 'react';
import { drawUnitSprite } from '../game/sprites';
import { Team, TeamSkins, UnitState, UnitType } from '../game/types';
import {
  MapIcon,
  ShoppingBagIcon,
  SwordsIcon,
  Volume2Icon,
  VolumeXIcon,
} from './Icons';

interface TitleMenuProps {
  onPlay: () => void;
  onCampaign: () => void;
  onShop: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  skins?: TeamSkins;
}

interface BackdropUnit {
  type: UnitType;
  team: Team;
  state: UnitState;
  xRatio: number;
  yRatio: number;
  speed: number;
  facing: 1 | -1;
  scale: number;
}

const BACKDROP_UNITS: BackdropUnit[] = [
  { type: 'artillery', team: 'red', state: 'idle', xRatio: 0.11, yRatio: 0.72, speed: 0, facing: 1, scale: 1.1 },
  { type: 'tank', team: 'red', state: 'moving', xRatio: 0.22, yRatio: 0.64, speed: 12, facing: 1, scale: 1.1 },
  { type: 'soldier', team: 'red', state: 'moving', xRatio: 0.31, yRatio: 0.56, speed: 18, facing: 1, scale: 1.05 },
  { type: 'stormtrooper', team: 'red', state: 'moving', xRatio: 0.34, yRatio: 0.76, speed: 26, facing: 1, scale: 1.05 },
  { type: 'zeppelin', team: 'red', state: 'moving', xRatio: 0.24, yRatio: 0.24, speed: 14, facing: 1, scale: 1.2 },
  { type: 'biplane', team: 'red', state: 'moving', xRatio: 0.38, yRatio: 0.19, speed: 52, facing: 1, scale: 1.05 },

  { type: 'artillery', team: 'blue', state: 'idle', xRatio: 0.89, yRatio: 0.72, speed: 0, facing: -1, scale: 1.1 },
  { type: 'tank', team: 'blue', state: 'moving', xRatio: 0.78, yRatio: 0.65, speed: -12, facing: -1, scale: 1.1 },
  { type: 'soldier', team: 'blue', state: 'moving', xRatio: 0.69, yRatio: 0.56, speed: -18, facing: -1, scale: 1.05 },
  { type: 'bicycle', team: 'blue', state: 'moving', xRatio: 0.66, yRatio: 0.77, speed: -32, facing: -1, scale: 1.05 },
  { type: 'biplane', team: 'blue', state: 'moving', xRatio: 0.63, yRatio: 0.22, speed: -52, facing: -1, scale: 1.05 },
];

export function TitleMenu({
  onPlay,
  onCampaign,
  onShop,
  soundEnabled,
  onToggleSound,
  skins,
}: TitleMenuProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const skinsRef = useRef(skins);
  skinsRef.current = skins;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    const start = performance.now();

    const drawFrame = (now: number) => {
      const width = canvas.clientWidth || 1200;
      const height = canvas.clientHeight || 720;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      if (
        canvas.width !== Math.round(width * dpr) ||
        canvas.height !== Math.round(height * dpr)
      ) {
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
      }

      const elapsed = prefersReducedMotion ? 0 : (now - start) / 1000;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Subtle grass battlefield backdrop
      ctx.fillStyle = '#33482B';
      ctx.fillRect(0, 0, width, height);

      const centerX = width * 0.5;

      // Central Powers & Entente sector tints
      const leftGrad = ctx.createLinearGradient(0, 0, centerX, 0);
      leftGrad.addColorStop(0, 'rgba(130, 32, 32, 0.2)');
      leftGrad.addColorStop(1, 'rgba(130, 32, 32, 0.02)');
      ctx.fillStyle = leftGrad;
      ctx.fillRect(0, 0, centerX, height);

      const rightGrad = ctx.createLinearGradient(centerX, 0, width, 0);
      rightGrad.addColorStop(0, 'rgba(38, 92, 184, 0.02)');
      rightGrad.addColorStop(1, 'rgba(38, 92, 184, 0.2)');
      ctx.fillStyle = rightGrad;
      ctx.fillRect(centerX, 0, centerX, height);

      // Center tactical frontline dashed divider
      ctx.save();
      ctx.strokeStyle = 'rgba(248, 246, 236, 0.24)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([10, 10]);
      ctx.beginPath();
      ctx.moveTo(centerX, 24);
      ctx.lineTo(centerX, height - 24);
      ctx.stroke();
      ctx.restore();

      // Patrol sprites across the field
      for (const unit of BACKDROP_UNITS) {
        const patrolSpan = width * 0.34;
        const baseX = unit.xRatio * width;
        const offset =
          unit.speed === 0
            ? 0
            : ((elapsed * unit.speed) % patrolSpan + patrolSpan) % patrolSpan -
              patrolSpan * 0.3;
        const drawX =
          unit.facing === 1
            ? Math.min(centerX - 36, Math.max(40, baseX + offset * 0.4))
            : Math.max(centerX + 36, Math.min(width - 40, baseX + offset * 0.4));
        const drawY = unit.yRatio * height;

        ctx.save();
        ctx.globalAlpha = 0.72;
        ctx.translate(drawX, drawY);
        drawUnitSprite(
          ctx,
          unit.type,
          unit.team,
          unit.state,
          elapsed,
          unit.facing,
          unit.scale,
          false,
          skinsRef.current?.[unit.team]
        );
        ctx.restore();
      }

      // Contrast scrim so foreground typography & buttons remain high-contrast
      const vignette = ctx.createRadialGradient(
        centerX,
        height * 0.48,
        40,
        centerX,
        height * 0.5,
        Math.max(width, height) * 0.65
      );
      vignette.addColorStop(0, 'rgba(18, 20, 18, 0.74)');
      vignette.addColorStop(0.55, 'rgba(18, 20, 18, 0.68)');
      vignette.addColorStop(1, 'rgba(12, 14, 12, 0.88)');
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, width, height);

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    rafId = requestAnimationFrame(drawFrame);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <div className="relative min-h-screen flex flex-col bg-[#141614] text-[#ECEAE3] overflow-hidden">
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 h-full w-full"
      />

      {/* Quiet top bar */}
      <header className="relative z-10 flex items-center justify-between px-6 py-4">
        <span className="font-display text-lg font-bold tracking-wider text-[#F4F1E8] whitespace-nowrap shrink-0">
          Frontlines
        </span>

        <button
          type="button"
          onClick={onToggleSound}
          aria-label={soundEnabled ? 'Mute sound' : 'Unmute sound'}
          className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#323632] bg-[#191C19]/85 text-[#B7B4AA] hover:bg-[#242824] hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D99B26]"
        >
          {soundEnabled ? (
            <Volume2Icon className="h-4 w-4" />
          ) : (
            <VolumeXIcon className="h-4 w-4 text-[#7A7872]" />
          )}
        </button>
      </header>

      {/* Main Title Centerpiece */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-lg rounded-xl border border-[#323632] bg-[#161916]/92 px-6 py-10 sm:px-10 sm:py-12 text-center shadow-2xl backdrop-blur-xs">
          <p className="text-xs font-medium tracking-wider text-[#C7B382]">
            Historical Eras · Tactical Battle Simulator
          </p>

          <h1 className="font-display mt-3 text-5xl sm:text-6xl font-bold tracking-wide text-[#F4F1E8] text-balance">
            Frontlines
          </h1>

          <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#B2AFA5]">
            Choose an era and deploy formations across historical battlegrounds —
            from Napoleonic alpine passes to Great War fronts.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={onPlay}
              className="w-full sm:w-auto min-w-[136px] inline-flex items-center justify-center gap-2 rounded-md bg-[#D99B26] px-6 py-3 text-base font-semibold text-[#141410] hover:bg-[#E7AA33] whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D99B26]"
            >
              <SwordsIcon className="h-4 w-4" />
              Play
            </button>

            <button
              type="button"
              onClick={onCampaign}
              className="w-full sm:w-auto min-w-[136px] inline-flex items-center justify-center gap-2 rounded-md border border-[#383D38] bg-[#1D201D] px-6 py-3 text-base font-semibold text-[#ECEAE3] hover:border-[#D99B26]/70 hover:bg-[#252925] whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D99B26]"
            >
              <MapIcon className="h-4 w-4" />
              Campaign
            </button>

            <button
              type="button"
              onClick={onShop}
              className="w-full sm:w-auto min-w-[136px] inline-flex items-center justify-center gap-2 rounded-md border border-[#383D38] bg-[#1D201D] px-6 py-3 text-base font-semibold text-[#ECEAE3] hover:border-[#D99B26]/70 hover:bg-[#252925] whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D99B26]"
            >
              <ShoppingBagIcon className="h-4 w-4" />
              Shop
            </button>
          </div>

          <div className="mt-8 pt-6 border-t border-[#282C28] flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-[#95938B]">
            <span>1812 &amp; 1916 Eras</span>
            <span aria-hidden="true">·</span>
            <span>5 Historical Maps</span>
            <span aria-hidden="true">·</span>
            <span>Real-Time Tactics</span>
          </div>
        </div>
      </main>
    </div>
  );
}
