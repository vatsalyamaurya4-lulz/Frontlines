import { useState } from 'react';
import { CloseIcon } from './Icons';
import {
  ERA_TEAM_LABELS,
  ERA_UNIT_ORDER,
  EraId,
  MAP_WIDTH,
  Team,
  TeamSkins,
  UNIT_SPECS,
  UnitState,
  formatUnitCooldown,
  getSkinForUnit,
} from '../game/types';
import { UnitSpriteCanvas } from './UnitSpriteCanvas';

interface SpriteGuideModalProps {
  open: boolean;
  onClose: () => void;
  skins?: TeamSkins;
  eraId?: EraId;
}

const STATES: Array<{ key: UnitState; label: string; desc: string }> = [
  { key: 'idle', label: 'Idle', desc: 'Standing ready' },
  { key: 'moving', label: 'Moving', desc: 'Advancing across the field' },
  { key: 'attacking', label: 'Attacking', desc: 'Firing with recoil & flash' },
  { key: 'reloading', label: 'Reloading', desc: 'Weapon reload & cycling' },
  { key: 'retreating', label: 'Retreating', desc: 'Falls back to rear & heals 5 HP/s' },
];

export function SpriteGuideModal({
  open,
  onClose,
  skins,
  eraId = '1916',
}: SpriteGuideModalProps) {
  const [team, setTeam] = useState<Team>('red');

  if (!open) return null;

  const teamLabels = ERA_TEAM_LABELS[eraId];
  const eraUnits = ERA_UNIT_ORDER[eraId];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sprite-guide-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl max-h-[88vh] overflow-y-auto rounded-lg border border-[#323632] bg-[#1A1D1A] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#2C302C] pb-4">
          <div>
            <h2
              id="sprite-guide-title"
              className="font-display text-2xl font-semibold tracking-wide text-[#F3F0E6]"
            >
              {eraId} Unit Roster &amp; Combat Sprites
            </h2>
            <p className="mt-1 text-sm text-[#A5A39A]">
              Every unit transitions through Idle, Moving, Attacking, Reloading, and Retreating animations, and disappears when health reaches zero.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center rounded-md bg-[#121412] p-1 border border-[#2C302C]">
              <button
                type="button"
                onClick={() => setTeam('red')}
                className={`px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors ${
                  team === 'red'
                    ? 'bg-[#B92E2E] text-white'
                    : 'text-[#A5A39A] hover:text-white'
                }`}
              >
                {teamLabels.red}
              </button>
              <button
                type="button"
                onClick={() => setTeam('blue')}
                className={`px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors ${
                  team === 'blue'
                    ? 'bg-[#2B66BD] text-white'
                    : 'text-[#A5A39A] hover:text-white'
                }`}
              >
                {teamLabels.blue}
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close unit roster"
              className="flex h-10 w-10 items-center justify-center rounded-md border border-[#323632] text-[#A5A39A] hover:bg-[#252925] hover:text-white transition-colors"
            >
              <CloseIcon className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-5 divide-y divide-[#292D29]">
          {eraUnits.map((unitType) => {
            const spec = UNIT_SPECS[unitType];
            const spriteTeam: Team = spec.exclusiveTeam ?? team;
            return (
              <div
                key={unitType}
                className="grid grid-cols-1 gap-4 py-5 md:grid-cols-[235px_1fr] md:items-center"
              >
                <div>
                  <div className="flex items-baseline gap-2">
                    <h3 className="font-display text-lg font-semibold text-[#F3F0E6]">
                      {spec.name}
                    </h3>
                    {spec.exclusiveTeam === 'blue' && (
                      <span className="text-[11px] font-medium text-[#6CA6F5]">
                        {teamLabels.blue} Only
                      </span>
                    )}
                    {spec.exclusiveTeam === 'red' && (
                      <span className="text-[11px] font-medium text-[#EF6A6A]">
                        {teamLabels.red} Only
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-[#9A988F]">{spec.role}</p>

                  <div className="mt-3 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
                    <div>
                      <div className="text-[#88867E]">Attack</div>
                      <div className="font-mono-tabular mt-0.5 text-sm font-semibold text-[#F3F0E6]">
                        {spec.attack}
                        {spec.burstCount > 1 && !spec.grenadeDamage
                          ? `×${spec.burstCount}`
                          : ''}
                      </div>
                    </div>
                    <div>
                      <div className="text-[#88867E]">Range</div>
                      <div className="font-mono-tabular mt-0.5 text-sm font-semibold text-[#F3F0E6]">
                        {spec.isMelee
                          ? 'Melee'
                          : spec.range >= MAP_WIDTH
                          ? 'Full Map'
                          : spec.range}
                      </div>
                    </div>
                    <div>
                      <div className="text-[#88867E]">Cooldown</div>
                      <div className="font-mono-tabular mt-0.5 text-sm font-semibold text-[#F3F0E6]">
                        {formatUnitCooldown(spec)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[#88867E]">Health</div>
                      <div className="font-mono-tabular mt-0.5 text-sm font-semibold text-[#F3F0E6]">
                        {spec.health}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                  {STATES.map((st) => (
                    <div
                      key={st.key}
                      className="flex flex-col items-center rounded-md border border-[#2C302C] bg-[#141714] px-2 py-2.5"
                    >
                      <UnitSpriteCanvas
                        type={unitType}
                        team={spriteTeam}
                        skin={getSkinForUnit(unitType, spriteTeam, skins)}
                        state={st.key}
                        width={96}
                        height={62}
                        scale={
                          unitType === 'zeppelin'
                            ? 0.92
                            : unitType === 'biplane'
                            ? 1.02
                            : unitType === 'tank'
                            ? 1.05
                            : unitType === 'armoured_car' ||
                              unitType === 'napoleonic_artillery'
                            ? 1.02
                            : unitType === 'cavalry' ||
                              unitType === 'napoleonic_cavalry'
                            ? 1.0
                            : unitType === 'bicycle'
                            ? 1.08
                            : 1.15
                        }
                      />
                      <div className="mt-1 text-xs font-semibold text-[#ECEAE3]">
                        {st.label}
                      </div>
                      <div className="text-[11px] text-[#8E8C83] text-center">
                        {st.desc}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
