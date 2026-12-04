import { useEffect, useRef } from 'react';
import { drawUnitSprite } from '../game/sprites';
import { Team, UNIT_SPECS, UnitSkin, UnitState, UnitType } from '../game/types';

interface UnitSpriteCanvasProps {
  type: UnitType;
  team: Team;
  state: UnitState;
  skin?: UnitSkin;
  width?: number;
  height?: number;
  scale?: number;
  className?: string;
}

export function UnitSpriteCanvas({
  type,
  team,
  state,
  skin,
  width = 84,
  height = 64,
  scale = 1.2,
  className = '',
}: UnitSpriteCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    let rafId = 0;
    const start = performance.now();

    const frame = (now: number) => {
      if (!document.hidden) {
        const animTime = (now - start) / 1000;
        const cycleSec = Math.max(
          0.8,
          Math.min(2.6, UNIT_SPECS[type].fireInterval * 0.55)
        );
        const reloadProgress =
          state === 'reloading' ? (animTime / cycleSec) % 1 : 0;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, width, height);

        ctx.save();
        ctx.translate(width / 2, height / 2 + 4);
        drawUnitSprite(
          ctx,
          type,
          team,
          state,
          animTime,
          1,
          scale,
          false,
          skin,
          reloadProgress
        );
        ctx.restore();
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [type, team, state, skin, width, height, scale]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width, height }}
      className={className}
      aria-hidden="true"
    />
  );
}
