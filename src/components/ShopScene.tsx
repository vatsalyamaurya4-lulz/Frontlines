import { useState } from 'react';
import {
  CentralSkin,
  Coalition1812Skin,
  EntenteSkin,
  EraId,
  French1812Skin,
  Team,
  TeamSkins,
  UnitSkin,
  UnitType,
} from '../game/types';
import { ArrowLeftIcon, CheckIcon } from './Icons';
import { UnitSpriteCanvas } from './UnitSpriteCanvas';

interface ShopSceneProps {
  skins: TeamSkins;
  initialEra?: EraId;
  onSelectCentralSkin: (skin: CentralSkin) => void;
  onSelectEntenteSkin: (skin: EntenteSkin) => void;
  onSelectCoalition1812Skin: (skin: Coalition1812Skin) => void;
  onSelectFrench1812Skin: (skin: French1812Skin) => void;
  onBackToMenu: () => void;
}

interface SkinCatalogEntry<T extends UnitSkin> {
  id: T;
  name: string;
  isDefault?: boolean;
  description: string;
}

const CENTRAL_SKINS: SkinCatalogEntry<CentralSkin>[] = [
  {
    id: 'germany',
    name: 'Germany',
    isDefault: true,
    description:
      'Imperial German charcoal-black uniforms, Pickelhaube helmets, Stahlhelm stormtroopers, and Iron Cross hull markings.',
  },
  {
    id: 'bulgaria',
    name: 'Bulgaria',
    description:
      'Olive-brown uniforms, Bulgarian peaked military caps, golden-crowned Coat of Arms emblems, and heavier siege artillery.',
  },
  {
    id: 'austria',
    name: 'Austria',
    description:
      'Field-grey Austro-Hungarian uniforms, grey Feldkappe caps, grey Stahlhelm helmets, and Red-White-Red insignia.',
  },
];

const ENTENTE_SKINS: SkinCatalogEntry<EntenteSkin>[] = [
  {
    id: 'france',
    name: 'France',
    isDefault: true,
    description:
      'Horizon-blue uniforms, crimson Képi caps, and Blue-White-Red tricolore roundels and armor stripes.',
  },
  {
    id: 'britain',
    name: 'Britain',
    description:
      'Khaki service dress, Mk I Brodie steel helmets, Red-White-Red tank recognition stripes, and British Union Jack flags.',
  },
  {
    id: 'italy',
    name: 'Italy',
    description:
      'Light-blue Italian uniforms, feathered Adrian helmets, Green-White-Red tricolore stripes, and Italian roundels.',
  },
];

const COALITION_1812_SKINS: SkinCatalogEntry<Coalition1812Skin>[] = [
  {
    id: 'coalition',
    name: 'Coalition',
    isDefault: true,
    description:
      'Crimson-scarlet uniforms with gold trim, tall brass-plated shakos, oak gun carriages, and dappled grey cuirassier mounts.',
  },
  {
    id: 'prussia_1812',
    name: 'Prussia',
    description:
      'Jet-black Prussian uniforms with crimson collars, crisp white cross-belts, silver shako lace, slate gun carriages, and black chargers.',
  },
  {
    id: 'austria_1812',
    name: 'Austria',
    description:
      'Imperial Austrian white uniforms with scarlet trim, Habsburg yellow-and-black plumes, ochre gun carriages, and bay cuirassiers.',
  },
];

const FRENCH_1812_SKINS: SkinCatalogEntry<French1812Skin>[] = [
  {
    id: 'france_1812',
    name: 'French Empire',
    isDefault: true,
    description:
      'Imperial dark-blue uniforms with crimson trim, tall red plumes, olive Gribeauval gun carriages, and chestnut cuirassiers.',
  },
  {
    id: 'warsaw_1812',
    name: 'Duchy of Warsaw',
    description:
      'White and crimson-red Polish uniforms, square-topped red-and-white Czapka caps, crimson-white gun carriages, and white cavalry mounts.',
  },
];

const PREVIEW_UNITS_1916: Array<{ type: UnitType; label: string; scale: number }> = [
  { type: 'soldier', label: 'Infantry', scale: 0.98 },
  { type: 'artillery', label: 'Artillery', scale: 0.86 },
  { type: 'tank', label: 'Tank', scale: 0.84 },
  { type: 'biplane', label: 'Biplane', scale: 0.88 },
];

const PREVIEW_UNITS_1812: Array<{ type: UnitType; label: string; scale: number }> = [
  { type: 'musket_soldier', label: 'Musketman', scale: 1.0 },
  { type: 'napoleonic_artillery', label: '12-Pdr Cannon', scale: 0.88 },
  { type: 'napoleonic_cavalry', label: 'Cavalry', scale: 0.86 },
];

function SkinCard<T extends UnitSkin>({
  entry,
  team,
  equipped,
  previewUnits,
  onEquip,
}: {
  entry: SkinCatalogEntry<T>;
  team: Team;
  equipped: boolean;
  previewUnits: Array<{ type: UnitType; label: string; scale: number }>;
  onEquip: (skin: T) => void;
}) {
  return (
    <article
      className={`flex flex-col justify-between rounded-xl border p-5 transition-colors ${
        equipped
          ? 'border-[#D99B26] bg-[#1E211C]'
          : 'border-[#2B302B] bg-[#181B18] hover:border-[#3E443E]'
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="font-display text-2xl font-semibold tracking-wide text-[#F4F1E8]">
              {entry.name}
            </h3>
            <p className="mt-0.5 text-xs font-medium text-[#A4A198]">
              Free
              {entry.isDefault ? ' · Default' : ''}
              {equipped ? ' · Equipped' : ''}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onEquip(entry.id)}
            aria-pressed={equipped}
            className={`inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D99B26] ${
              equipped
                ? 'bg-[#D99B26] text-[#141410]'
                : 'border border-[#383D38] bg-[#222622] text-[#ECEAE3] hover:border-[#D99B26]/70 hover:bg-[#2A2F2A]'
            }`}
          >
            {equipped && <CheckIcon className="h-3.5 w-3.5" />}
            {equipped ? 'Equipped' : 'Equip'}
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-[#B2AFA5]">
          {entry.description}
        </p>
      </div>

      <div
        className={`mt-5 grid gap-2 rounded-lg bg-[#121412] px-2 py-3 ${
          previewUnits.length === 3 ? 'grid-cols-3' : 'grid-cols-4'
        }`}
      >
        {previewUnits.map((unit) => (
          <div
            key={unit.type}
            className="flex flex-col items-center justify-end text-center"
          >
            <UnitSpriteCanvas
              type={unit.type}
              team={team}
              skin={entry.id}
              state="idle"
              width={previewUnits.length === 3 ? 86 : 72}
              height={54}
              scale={unit.scale}
            />
            <span className="mt-1 text-[11px] font-medium text-[#9A988F]">
              {unit.label}
            </span>
          </div>
        ))}
      </div>
    </article>
  );
}

export function ShopScene({
  skins,
  initialEra = '1916',
  onSelectCentralSkin,
  onSelectEntenteSkin,
  onSelectCoalition1812Skin,
  onSelectFrench1812Skin,
  onBackToMenu,
}: ShopSceneProps) {
  const [selectedEraTab, setSelectedEraTab] = useState<EraId>(initialEra);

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

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
        <div className="flex flex-col gap-5 border-b border-[#272B27] pb-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-medium tracking-wider text-[#C7B382]">
              Quartermaster Depot · Faction Skins
            </p>
            <h1 className="font-display mt-1.5 text-3xl sm:text-4xl font-bold tracking-wide text-[#F4F1E8]">
              Army Regiments &amp; Skins
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-[#A5A39A]">
              Equip historical uniform skins for 1916 and 1812 armies. All skins
              are currently free and update every unit sprite on the battlefield.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Select Era Skins"
            className="inline-flex shrink-0 rounded-lg border border-[#2C312C] bg-[#181B18] p-1 self-start md:self-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedEraTab === '1916'}
              onClick={() => setSelectedEraTab('1916')}
              className={`rounded-md px-4 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D99B26] ${
                selectedEraTab === '1916'
                  ? 'bg-[#D99B26] text-[#141410]'
                  : 'text-[#B2AFA5] hover:text-white'
              }`}
            >
              1916 · Great War
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={selectedEraTab === '1812'}
              onClick={() => setSelectedEraTab('1812')}
              className={`rounded-md px-4 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D99B26] ${
                selectedEraTab === '1812'
                  ? 'bg-[#D99B26] text-[#141410]'
                  : 'text-[#B2AFA5] hover:text-white'
              }`}
            >
              1812 · Napoleonic
            </button>
          </div>
        </div>

        {selectedEraTab === '1916' ? (
          <>
            <section
              className="mt-7"
              aria-labelledby="central-powers-skins-heading"
            >
              <div className="flex items-baseline justify-between gap-4">
                <h2
                  id="central-powers-skins-heading"
                  className="font-display text-xl font-semibold tracking-wide text-[#EF6A6A]"
                >
                  Central Powers
                </h2>
                <span className="text-xs text-[#95938B]">
                  Active:{' '}
                  <strong className="font-semibold text-[#ECEAE3]">
                    {CENTRAL_SKINS.find((s) => s.id === skins.red)?.name}
                  </strong>
                </span>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {CENTRAL_SKINS.map((entry) => (
                  <SkinCard
                    key={entry.id}
                    entry={entry}
                    team="red"
                    equipped={skins.red === entry.id}
                    previewUnits={PREVIEW_UNITS_1916}
                    onEquip={onSelectCentralSkin}
                  />
                ))}
              </div>
            </section>

            <section className="mt-9" aria-labelledby="entente-skins-heading">
              <div className="flex items-baseline justify-between gap-4">
                <h2
                  id="entente-skins-heading"
                  className="font-display text-xl font-semibold tracking-wide text-[#6CA6F5]"
                >
                  Entente
                </h2>
                <span className="text-xs text-[#95938B]">
                  Active:{' '}
                  <strong className="font-semibold text-[#ECEAE3]">
                    {ENTENTE_SKINS.find((s) => s.id === skins.blue)?.name}
                  </strong>
                </span>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {ENTENTE_SKINS.map((entry) => (
                  <SkinCard
                    key={entry.id}
                    entry={entry}
                    team="blue"
                    equipped={skins.blue === entry.id}
                    previewUnits={PREVIEW_UNITS_1916}
                    onEquip={onSelectEntenteSkin}
                  />
                ))}
              </div>
            </section>
          </>
        ) : (
          <>
            <section
              className="mt-7"
              aria-labelledby="coalition-1812-skins-heading"
            >
              <div className="flex items-baseline justify-between gap-4">
                <h2
                  id="coalition-1812-skins-heading"
                  className="font-display text-xl font-semibold tracking-wide text-[#EF6A6A]"
                >
                  1812 Coalition
                </h2>
                <span className="text-xs text-[#95938B]">
                  Active:{' '}
                  <strong className="font-semibold text-[#ECEAE3]">
                    {
                      COALITION_1812_SKINS.find(
                        (s) => s.id === skins.coalition1812
                      )?.name
                    }
                  </strong>
                </span>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {COALITION_1812_SKINS.map((entry) => (
                  <SkinCard
                    key={entry.id}
                    entry={entry}
                    team="red"
                    equipped={skins.coalition1812 === entry.id}
                    previewUnits={PREVIEW_UNITS_1812}
                    onEquip={onSelectCoalition1812Skin}
                  />
                ))}
              </div>
            </section>

            <section
              className="mt-9"
              aria-labelledby="french-1812-skins-heading"
            >
              <div className="flex items-baseline justify-between gap-4">
                <h2
                  id="french-1812-skins-heading"
                  className="font-display text-xl font-semibold tracking-wide text-[#6CA6F5]"
                >
                  1812 French Empire
                </h2>
                <span className="text-xs text-[#95938B]">
                  Active:{' '}
                  <strong className="font-semibold text-[#ECEAE3]">
                    {
                      FRENCH_1812_SKINS.find((s) => s.id === skins.french1812)
                        ?.name
                    }
                  </strong>
                </span>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {FRENCH_1812_SKINS.map((entry) => (
                  <SkinCard
                    key={entry.id}
                    entry={entry}
                    team="blue"
                    equipped={skins.french1812 === entry.id}
                    previewUnits={PREVIEW_UNITS_1812}
                    onEquip={onSelectFrench1812Skin}
                  />
                ))}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
