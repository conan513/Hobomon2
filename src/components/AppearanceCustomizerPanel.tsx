import React, { useState } from 'react';
import { Shuffle } from 'lucide-react';
import {
  BagStyleId,
  BodyBuildId,
  BodyShapeId,
  BottomStyleId,
  FaceArchetypeId,
  HairStyleId,
  HatStyleId,
  HeadShapeId,
  HeroGender,
  PlayerAppearance
} from '../types/game';
import { soundFx } from '../utils/sound';
import { HeroCustomSprite, HeroMirrorPortrait } from './HeroSprites';

export const SKIN_SWATCHES = ['#f9d5be', '#f1be9e', '#dea079', '#b87650', '#7e4a30'];
export const HAIR_SWATCHES = ['#2a1b14', '#4a2e1d', '#8c5328', '#d6a44e', '#64748b'];
export const FEMALE_HAIR_SWATCHES = ['#241612', '#5c3322', '#a0522d', '#e5b869', '#881337', '#475569'];
export const JACKET_SWATCHES = ['#2563eb', '#dc2626', '#0f766e', '#7c3aed', '#d97706', '#334155'];
export const FEMALE_JACKET_SWATCHES = ['#be185d', '#e11d48', '#7e22ce', '#0f766e', '#d97706', '#2563eb', '#cbd5e1', '#334155'];
export const PANTS_SWATCHES = ['#1e293b', '#334155', '#1d4ed8', '#3f3f46', '#57534e'];
export const FEMALE_BOTTOM_SWATCHES = ['#334155', '#881337', '#be185d', '#1d4ed8', '#5b21b6', '#78350f', '#0f172a', '#d6d3d1'];
export const BAG_SWATCHES = ['#3b82f6', '#dc2626', '#16a34a', '#d97706', '#7c3aed', '#334155'];
export const FEMALE_BAG_SWATCHES = ['#e879a8', '#be123c', '#a855f7', '#0d9488', '#d97706', '#e2e8f0'];

export const HAIR_STYLES: { id: HairStyleId; label: string }[] = [
  { id: 'messy', label: 'Kócos' },
  { id: 'short', label: 'Rövid' },
  { id: 'long', label: 'Hosszú' },
  { id: 'bun', label: 'Konty' },
  { id: 'bald', label: 'Kopasz' }
];

export const FEMALE_HAIR_STYLES: { id: HairStyleId; label: string }[] = [
  { id: 'wavy', label: 'Hullámos' },
  { id: 'long', label: 'Hosszú' },
  { id: 'ponytail', label: 'Lófarok' },
  { id: 'bob', label: 'Bubi' },
  { id: 'bun', label: 'Konty' },
  { id: 'twin_tails', label: 'Két copf' }
];

export const HAT_STYLES: { id: HatStyleId; label: string }[] = [
  { id: 'cap_red', label: 'Piros sildes' },
  { id: 'cap_black', label: 'Fekete sildes' },
  { id: 'beanie', label: 'Sapka' },
  { id: 'hood', label: 'Kapucni' },
  { id: 'none', label: 'Nincs' }
];

export const FEMALE_HAT_STYLES: { id: HatStyleId; label: string }[] = [
  { id: 'bow', label: 'Masni' },
  { id: 'headband', label: 'Hajpánt' },
  { id: 'beret', label: 'Barett' },
  { id: 'sunhat', label: 'Szalmakalap' },
  { id: 'beanie', label: 'Sapka' },
  { id: 'hood', label: 'Kapucni' },
  { id: 'none', label: 'Nincs' }
];

export const FEMALE_BOTTOM_STYLES: { id: BottomStyleId; label: string }[] = [
  { id: 'pleated_skirt', label: 'Rakott szoknya' },
  { id: 'skirt', label: 'Szoknya' },
  { id: 'shorts', label: 'Sort' },
  { id: 'pants', label: 'Nadrág' }
];

export const BAG_STYLES: { id: BagStyleId; label: string }[] = [
  { id: 'classic', label: 'Hátizsák' },
  { id: 'tactical', label: 'Taktikai' },
  { id: 'satchel', label: 'Oldaltáska' },
  { id: 'sport', label: 'Sportzsák' },
  { id: 'none', label: 'Nincs' }
];

export const FEMALE_BAG_STYLES: { id: BagStyleId; label: string }[] = [
  { id: 'mini_backpack', label: 'Kishátizsák' },
  { id: 'purse', label: 'Kézitáska' },
  { id: 'tote', label: 'Vászontáska' },
  { id: 'satchel', label: 'Oldaltáska' },
  { id: 'none', label: 'Nincs' }
];

export const FACE_ARCHETYPES: { id: FaceArchetypeId; label: string }[] = [
  { id: 'classic', label: 'Alap' },
  { id: 'slim', label: 'Hosszúkás' },
  { id: 'square', label: 'Szögletes' },
  { id: 'round', label: 'Kerek' }
];

export const HEAD_SHAPES: { id: HeadShapeId; label: string }[] = [
  { id: 'classic', label: 'Alap' },
  { id: 'slim', label: 'Hosszúkás' },
  { id: 'round', label: 'Kerek' },
  { id: 'square', label: 'Szögletes' },
  { id: 'pear', label: 'Körte' },
  { id: 'heart', label: 'Szív' },
  { id: 'wide', label: 'Széles' }
];

export const BODY_BUILDS: { id: BodyBuildId; label: string }[] = [
  { id: 'skinny', label: 'Vékony' },
  { id: 'normal', label: 'Átlagos' },
  { id: 'athletic', label: 'Sportos' },
  { id: 'chubby', label: 'Telt' },
  { id: 'stocky', label: 'Zömök' },
  { id: 'heavy', label: 'Termetes' }
];

export const BODY_SHAPES: { id: BodyShapeId; label: string }[] = [
  { id: 'balanced', label: 'Kiegyensúlyozott' },
  { id: 'inverted_triangle', label: 'V-alak' },
  { id: 'pear', label: 'A-alak' },
  { id: 'rectangle', label: 'Téglalap' },
  { id: 'apple', label: 'Alma' },
  { id: 'hourglass', label: 'Homokóra' }
];

function headShapeToLegacyArchetype(shape: HeadShapeId): FaceArchetypeId {
  if (shape === 'classic' || shape === 'slim' || shape === 'round' || shape === 'square') {
    return shape;
  }
  if (shape === 'heart') return 'slim';
  return 'round';
}

export const EXPRESSION_STYLES: { id: NonNullable<PlayerAppearance['expression']>; label: string }[] = [
  { id: 'gentle', label: 'Kedves' },
  { id: 'determined', label: 'Eltökélt' },
  { id: 'sleepy', label: 'Álmos' },
  { id: 'happy', label: 'Vidám' },
  { id: 'smug', label: 'Gúnyos' },
  { id: 'surprised', label: 'Meglepett' }
];

function normalizeForGender(app: PlayerAppearance, gender: HeroGender): PlayerAppearance {
  if (gender !== 'lány') {
    return { ...app, gender: 'fiú' };
  }
  const hairOk = FEMALE_HAIR_STYLES.some((h) => h.id === app.hairStyle);
  const hatOk = FEMALE_HAT_STYLES.some((h) => h.id === app.hatStyle);
  const bagOk = FEMALE_BAG_STYLES.some((b) => b.id === app.bagStyle);
  return {
    ...app,
    gender: 'lány',
    hasBeard: false,
    hairStyle: hairOk ? app.hairStyle : app.hairStyle === 'short' ? 'bob' : 'wavy',
    hatStyle: hatOk ? app.hatStyle : 'bow',
    bagStyle: bagOk ? app.bagStyle : 'mini_backpack',
    bottomStyle: app.bottomStyle || 'pleated_skirt'
  };
}

interface AppearanceCustomizerPanelProps {
  appearance: PlayerAppearance;
  gender?: HeroGender;
  onChange: (next: PlayerAppearance) => void;
  onClose?: () => void;
  title?: string;
  confirmLabel?: string;
  stacked?: boolean;
}

export const AppearanceCustomizerPanel: React.FC<AppearanceCustomizerPanelProps> = ({
  appearance,
  gender,
  onChange,
  onClose,
  title,
  confirmLabel = 'Kész',
  stacked = false
}) => {
  const effectiveGender: HeroGender = gender ?? appearance.gender ?? 'fiú';
  const isFemale = effectiveGender === 'lány';
  const current = normalizeForGender(appearance, effectiveGender);

  const hairOptions = isFemale ? FEMALE_HAIR_STYLES : HAIR_STYLES;
  const hairSwatches = isFemale ? FEMALE_HAIR_SWATCHES : HAIR_SWATCHES;
  const hatOptions = isFemale ? FEMALE_HAT_STYLES : HAT_STYLES;
  const jacketSwatches = isFemale ? FEMALE_JACKET_SWATCHES : JACKET_SWATCHES;
  const bottomSwatches = isFemale ? FEMALE_BOTTOM_SWATCHES : PANTS_SWATCHES;
  const bagOptions = isFemale ? FEMALE_BAG_STYLES : BAG_STYLES;
  const bagSwatches = isFemale ? FEMALE_BAG_SWATCHES : BAG_SWATCHES;

  const patch = (partial: Partial<PlayerAppearance>) => {
    const next = normalizeForGender({ ...current, ...partial }, effectiveGender);
    onChange(next);
  };

  const randomizeAppearance = () => {
    soundFx.playSelect();
    const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
    const randHead = pick(HEAD_SHAPES).id;
    const randBuild = pick(BODY_BUILDS).id;
    const randShape = pick(BODY_SHAPES).id;
    if (isFemale) {
      onChange({
        ...current,
        gender: 'lány',
        headShape: randHead,
        faceArchetype: headShapeToLegacyArchetype(randHead),
        bodyBuild: randBuild,
        bodyShape: randShape,
        skinTone: pick(SKIN_SWATCHES),
        hairStyle: pick(FEMALE_HAIR_STYLES).id,
        hairColor: pick(FEMALE_HAIR_SWATCHES),
        hatStyle: pick(FEMALE_HAT_STYLES).id,
        jacketColor: pick(FEMALE_JACKET_SWATCHES),
        pantsColor: pick(FEMALE_BOTTOM_SWATCHES),
        bottomStyle: pick(FEMALE_BOTTOM_STYLES).id,
        bagStyle: pick(FEMALE_BAG_STYLES).id,
        bagColor: pick(FEMALE_BAG_SWATCHES),
        hasGlasses: Math.random() < 0.3,
        hasBeard: false,
        hasEarrings: Math.random() < 0.7,
        hasMakeup: Math.random() < 0.65,
        expression: pick(EXPRESSION_STYLES).id
      });
      return;
    }
    onChange({
      ...current,
      gender: 'fiú',
      headShape: randHead,
      faceArchetype: headShapeToLegacyArchetype(randHead),
      bodyBuild: randBuild,
      bodyShape: randShape,
      skinTone: pick(SKIN_SWATCHES),
      hairStyle: pick(HAIR_STYLES).id,
      hairColor: pick(HAIR_SWATCHES),
      hatStyle: pick(HAT_STYLES).id,
      jacketColor: pick(JACKET_SWATCHES),
      pantsColor: pick(PANTS_SWATCHES),
      bottomStyle: 'pants',
      bagStyle: pick(BAG_STYLES).id,
      bagColor: pick(BAG_SWATCHES),
      hasGlasses: Math.random() < 0.35,
      hasBeard: Math.random() < 0.4,
      hasEarrings: false,
      hasMakeup: false,
      expression: pick(EXPRESSION_STYLES).id
    });
  };

  return (
    <section
      className={
        stacked
          ? 'w-full text-xs space-y-3'
          : 'w-full bg-[#101622] border border-slate-700/90 p-3.5 sm:p-4 shadow-xl text-xs'
      }
    >
      {(title || onClose) && (
        <div className="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-slate-700/80">
          <span className="font-pixel text-sm sm:text-base text-amber-300">
            {title || 'Tükör · Megjelenés'}
          </span>
          {onClose && (
            <button
              type="button"
              onClick={() => {
                soundFx.playSelect();
                onClose();
              }}
              className="px-3.5 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-pixel text-xs font-bold border border-amber-200 transition-colors cursor-pointer"
            >
              {confirmLabel}
            </button>
          )}
        </div>
      )}

      <div className={stacked ? 'space-y-3' : 'grid grid-cols-1 md:grid-cols-3 gap-4'}>
        {/* Block 1: Name, Skin */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="hero-name-input" className="font-semibold text-amber-300">
              {isFemale ? 'Hősnő neve' : 'Hős neve'}
            </label>
            <button
              type="button"
              onClick={randomizeAppearance}
              className="flex items-center gap-1 px-2 py-0.5 text-[11px] bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 transition-colors cursor-pointer"
            >
              <Shuffle className="w-3 h-3" />
              Véletlen
            </button>
          </div>
          <input
            id="hero-name-input"
            type="text"
            maxLength={18}
            value={current.name}
            onChange={(e) => patch({ name: e.target.value })}
            placeholder={isFemale ? 'Hősnőnk' : 'Hősünk'}
            className="w-full px-2.5 py-1.5 bg-[#090d16] border border-slate-700 text-slate-100 focus:outline-none focus:border-amber-400"
          />

          <div className="space-y-1">
            <span className="text-slate-400">Bőrszín</span>
            <div className="flex items-center gap-1.5">
              {SKIN_SWATCHES.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  aria-label={`Bőrszín ${hex}`}
                  onClick={() => {
                    soundFx.playSelect();
                    patch({ skinTone: hex });
                  }}
                  className={`w-6 h-6 border transition-transform cursor-pointer ${
                    current.skinTone === hex
                      ? 'border-amber-300 scale-110 ring-1 ring-amber-300'
                      : 'border-slate-700'
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <span className="text-slate-400">Fejforma</span>
            <div className="flex flex-wrap gap-1">
              {HEAD_SHAPES.map((hs) => {
                const activeHead = current.headShape || current.faceArchetype || (isFemale ? 'slim' : 'classic');
                return (
                  <button
                    key={hs.id}
                    type="button"
                    onClick={() => {
                      soundFx.playSelect();
                      patch({
                        headShape: hs.id,
                        faceArchetype: headShapeToLegacyArchetype(hs.id)
                      });
                    }}
                    className={`px-2 py-1 border text-[11px] transition-colors cursor-pointer ${
                      activeHead === hs.id
                        ? 'bg-amber-500 text-slate-950 border-amber-300 font-bold'
                        : 'bg-slate-900 border-slate-700 text-slate-200 hover:bg-slate-800'
                    }`}
                  >
                    {hs.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1">
            <span className="text-slate-400">Testalkat</span>
            <div className="flex flex-wrap gap-1">
              {BODY_BUILDS.map((bb) => {
                const activeBuild = current.bodyBuild || 'normal';
                return (
                  <button
                    key={bb.id}
                    type="button"
                    onClick={() => {
                      soundFx.playSelect();
                      patch({ bodyBuild: bb.id });
                    }}
                    className={`px-2 py-1 border text-[11px] transition-colors cursor-pointer ${
                      activeBuild === bb.id
                        ? 'bg-amber-500 text-slate-950 border-amber-300 font-bold'
                        : 'bg-slate-900 border-slate-700 text-slate-200 hover:bg-slate-800'
                    }`}
                  >
                    {bb.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1">
            <span className="text-slate-400">Testforma</span>
            <div className="flex flex-wrap gap-1">
              {BODY_SHAPES.map((bs) => {
                const activeShape = current.bodyShape || (isFemale ? 'hourglass' : 'balanced');
                return (
                  <button
                    key={bs.id}
                    type="button"
                    onClick={() => {
                      soundFx.playSelect();
                      patch({ bodyShape: bs.id });
                    }}
                    className={`px-2 py-1 border text-[11px] transition-colors cursor-pointer ${
                      activeShape === bs.id
                        ? 'bg-amber-500 text-slate-950 border-amber-300 font-bold'
                        : 'bg-slate-900 border-slate-700 text-slate-200 hover:bg-slate-800'
                    }`}
                  >
                    {bs.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Block 2: Hair Style, Hair Color, Accessories */}
        <div className={stacked ? 'space-y-2.5 pt-2.5 border-t border-slate-800/80' : 'space-y-2.5'}>
          <div className="space-y-1">
            <span className="text-slate-400">Frizura</span>
            <div className="flex flex-wrap gap-1">
              {hairOptions.map((hs) => (
                <button
                  key={hs.id}
                  type="button"
                  onClick={() => {
                    soundFx.playSelect();
                    patch({ hairStyle: hs.id });
                  }}
                  className={`px-2 py-1 border text-[11px] transition-colors cursor-pointer ${
                    current.hairStyle === hs.id
                      ? 'bg-amber-500 text-slate-950 border-amber-300 font-bold'
                      : 'bg-slate-900 border-slate-700 text-slate-200 hover:bg-slate-800'
                  }`}
                >
                  {hs.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <span className="text-slate-400">Hajszín</span>
            <div className="flex flex-wrap items-center gap-1.5">
              {hairSwatches.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  aria-label={`Hajszín ${hex}`}
                  onClick={() => {
                    soundFx.playSelect();
                    patch({ hairColor: hex });
                  }}
                  className={`w-6 h-6 border transition-transform cursor-pointer ${
                    current.hairColor === hex
                      ? 'border-amber-300 scale-110 ring-1 ring-amber-300'
                      : 'border-slate-700'
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <span className="text-slate-400">Tekintet</span>
            <div className="flex flex-wrap gap-1">
              {EXPRESSION_STYLES.map((ex) => (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => {
                    soundFx.playSelect();
                    patch({ expression: ex.id });
                  }}
                  className={`px-2 py-1 border text-[11px] transition-colors cursor-pointer ${
                    (current.expression || 'gentle') === ex.id
                      ? 'bg-amber-500 text-slate-950 border-amber-300 font-bold'
                      : 'bg-slate-900 border-slate-700 text-slate-200 hover:bg-slate-800'
                  }`}
                >
                  {ex.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            <button
              type="button"
              onClick={() => {
                soundFx.playSelect();
                patch({ hasGlasses: !current.hasGlasses });
              }}
              className={`px-2.5 py-1 border text-[11px] transition-colors cursor-pointer ${
                current.hasGlasses
                  ? 'bg-sky-500/25 border-sky-400 text-sky-200 font-semibold'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
              }`}
            >
              Szemüveg: {current.hasGlasses ? 'Van' : 'Nincs'}
            </button>
            {isFemale ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    soundFx.playSelect();
                    patch({ hasEarrings: !current.hasEarrings });
                  }}
                  className={`px-2.5 py-1 border text-[11px] transition-colors cursor-pointer ${
                    current.hasEarrings
                      ? 'bg-amber-500/25 border-amber-400 text-amber-200 font-semibold'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  Fülbevaló: {current.hasEarrings ? 'Van' : 'Nincs'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundFx.playSelect();
                    patch({ hasMakeup: !current.hasMakeup });
                  }}
                  className={`px-2.5 py-1 border text-[11px] transition-colors cursor-pointer ${
                    current.hasMakeup
                      ? 'bg-rose-500/25 border-rose-400 text-rose-200 font-semibold'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  Smink: {current.hasMakeup ? 'Van' : 'Nincs'}
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  soundFx.playSelect();
                  patch({ hasBeard: !current.hasBeard });
                }}
                className={`px-2.5 py-1 border text-[11px] transition-colors cursor-pointer ${
                  current.hasBeard
                    ? 'bg-amber-500/25 border-amber-400 text-amber-200 font-semibold'
                    : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                }`}
              >
                Szakáll: {current.hasBeard ? 'Van' : 'Nincs'}
              </button>
            )}
          </div>
        </div>

        {/* Block 3: Hat, Bottom Style, Jacket, Pants/Skirt, Bag */}
        <div className={stacked ? 'space-y-2.5 pt-2.5 border-t border-slate-800/80' : 'space-y-2.5'}>
          <div className="space-y-1">
            <span className="text-slate-400">{isFemale ? 'Fejdísz / Fejfedő' : 'Fejfedő'}</span>
            <div className="flex flex-wrap gap-1">
              {hatOptions.map((ht) => (
                <button
                  key={ht.id}
                  type="button"
                  onClick={() => {
                    soundFx.playSelect();
                    patch({ hatStyle: ht.id });
                  }}
                  className={`px-2 py-1 border text-[11px] transition-colors cursor-pointer ${
                    current.hatStyle === ht.id
                      ? 'bg-amber-500 text-slate-950 border-amber-300 font-bold'
                      : 'bg-slate-900 border-slate-700 text-slate-200 hover:bg-slate-800'
                  }`}
                >
                  {ht.label}
                </button>
              ))}
            </div>
          </div>

          {isFemale && (
            <div className="space-y-1">
              <span className="text-slate-400">Alsó fazon</span>
              <div className="flex flex-wrap gap-1">
                {FEMALE_BOTTOM_STYLES.map((bt) => (
                  <button
                    key={bt.id}
                    type="button"
                    onClick={() => {
                      soundFx.playSelect();
                      patch({ bottomStyle: bt.id });
                    }}
                    className={`px-2 py-1 border text-[11px] transition-colors cursor-pointer ${
                      (current.bottomStyle || 'pleated_skirt') === bt.id
                        ? 'bg-amber-500 text-slate-950 border-amber-300 font-bold'
                        : 'bg-slate-900 border-slate-700 text-slate-200 hover:bg-slate-800'
                    }`}
                  >
                    {bt.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-start gap-x-5 gap-y-2">
            <div className="space-y-1">
              <span className="text-slate-400">{isFemale ? 'Felső / Kardigán' : 'Kabát'}</span>
              <div className="flex flex-wrap gap-1.5">
                {jacketSwatches.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    aria-label={`${isFemale ? 'Felső' : 'Kabát'} ${hex}`}
                    onClick={() => {
                      soundFx.playSelect();
                      patch({ jacketColor: hex });
                    }}
                    className={`w-6 h-6 border transition-transform cursor-pointer ${
                      current.jacketColor === hex
                        ? 'border-amber-300 scale-110 ring-1 ring-amber-300'
                        : 'border-slate-700'
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>
            <div className="space-y-1">
              <span className="text-slate-400">
                {isFemale
                  ? current.bottomStyle === 'pants'
                    ? 'Nadrág színe'
                    : current.bottomStyle === 'shorts'
                    ? 'Sort színe'
                    : 'Szoknya színe'
                  : 'Nadrág'}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {bottomSwatches.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    aria-label={`Alsó ${hex}`}
                    onClick={() => {
                      soundFx.playSelect();
                      patch({ pantsColor: hex });
                    }}
                    className={`w-6 h-6 border transition-transform cursor-pointer ${
                      current.pantsColor === hex
                        ? 'border-amber-300 scale-110 ring-1 ring-amber-300'
                        : 'border-slate-700'
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-slate-800/80">
            <span className="text-slate-400">Táska</span>
            <div className="flex flex-wrap gap-1">
              {bagOptions.map((bg) => (
                <button
                  key={bg.id}
                  type="button"
                  onClick={() => {
                    soundFx.playSelect();
                    patch({ bagStyle: bg.id });
                  }}
                  className={`px-2 py-1 border text-[11px] transition-colors cursor-pointer ${
                    (current.bagStyle || (isFemale ? 'mini_backpack' : 'classic')) === bg.id
                      ? 'bg-amber-500 text-slate-950 border-amber-300 font-bold'
                      : 'bg-slate-900 border-slate-700 text-slate-200 hover:bg-slate-800'
                  }`}
                >
                  {bg.label}
                </button>
              ))}
            </div>
            {(current.bagStyle || (isFemale ? 'mini_backpack' : 'classic')) !== 'none' && (
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {bagSwatches.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    aria-label={`Táska szín ${hex}`}
                    onClick={() => {
                      soundFx.playSelect();
                      patch({ bagColor: hex });
                    }}
                    className={`w-6 h-6 border transition-transform cursor-pointer ${
                      (current.bagColor || (isFemale ? '#e879a8' : '#3b82f6')) === hex
                        ? 'border-amber-300 scale-110 ring-1 ring-amber-300'
                        : 'border-slate-700'
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

interface MirrorCustomizerModalProps {
  appearance: PlayerAppearance;
  gender?: HeroGender;
  onChange: (next: PlayerAppearance) => void;
  onClose: () => void;
  title?: string;
  confirmLabel?: string;
}

/**
 * Full side-by-side Bathroom Mirror modal shared between the Intro and in-game Bathroom.
 * Left side: enlarged animated mirror reflection (with optional full-body view toggle).
 * Right side: scrollable appearance customization controls.
 */
export const MirrorCustomizerModal: React.FC<MirrorCustomizerModalProps> = ({
  appearance,
  gender,
  onChange,
  onClose,
  title = 'Fürdőszobai Tükör',
  confirmLabel = 'Kész vagyok ▶'
}) => {
  const effectiveGender: HeroGender = gender ?? appearance.gender ?? 'fiú';
  const isFemale = effectiveGender === 'lány';
  const previewAppearance = normalizeForGender(appearance, effectiveGender);
  const [previewMode, setPreviewMode] = useState<'bust' | 'full'>('bust');
  const [fullDir, setFullDir] = useState<'south' | 'east' | 'north' | 'west'>('south');

  const rotateDir = (step: 1 | -1) => {
    const order: ('south' | 'east' | 'north' | 'west')[] = ['south', 'east', 'north', 'west'];
    const idx = order.indexOf(fullDir);
    soundFx.playSelect();
    setFullDir(order[(idx + step + order.length) % order.length]);
  };

  return (
    <div
      className="fixed inset-0 z-[2200] bg-slate-950/88 flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="w-full max-w-4xl max-h-[90vh] bg-[#0b1019]/96 border-2 border-amber-400/85 shadow-[0_24px_64px_rgba(0,0,0,0.75)] flex flex-col md:flex-row overflow-hidden animate-intro-pop">
        {/* LEFT SIDE: Enlarged Live Mirror Reflection */}
        <div className="md:w-[44%] shrink-0 flex flex-col items-center justify-between gap-3 p-4 sm:p-5 bg-gradient-to-b from-[#1a2232] via-[#111827] to-[#0b1019] border-b md:border-b-0 md:border-r border-slate-700/80">
          {/* Warm Vanity Light Fixture Bar above the mirror */}
          <div className="w-full flex flex-col items-center gap-1">
            <div className="w-28 h-2 bg-amber-100/90 border border-amber-300 shadow-[0_0_24px_rgba(255,214,135,0.85)]" />
            <span className="font-pixel text-xs text-amber-200/90 tracking-wide">
              {previewAppearance.name.trim() || (isFemale ? 'Hősnőnk' : 'Hősünk')}
            </span>
          </div>

          {/* Framed Glass Mirror */}
          <div className="relative w-full max-w-[270px] aspect-[4/5] p-2.5 bg-gradient-to-br from-slate-500 via-slate-700 to-slate-900 border-2 border-slate-400/70 shadow-[inset_0_2px_6px_rgba(255,255,255,0.35),0_12px_28px_rgba(0,0,0,0.65)]">
            <div
              className="relative w-full h-full overflow-hidden border border-amber-100/35 flex items-end justify-center"
              style={{
                background:
                  'radial-gradient(ellipse at 50% 24%, rgba(255,214,135,0.30) 0%, rgba(30,41,59,0.78) 58%, rgba(9,13,22,0.94) 100%)'
              }}
            >
              {/* Subtle retro bathroom tile reflection behind the hero */}
              <div
                aria-hidden="true"
                className="absolute inset-0 opacity-20 pointer-events-none"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, rgba(226,232,240,0.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(226,232,240,0.35) 1px, transparent 1px)',
                  backgroundSize: '28px 28px'
                }}
              />

              {/* Enlarged animated reflection */}
              {previewMode === 'bust' ? (
                <div className="relative z-10 w-[108%] shrink-0 aspect-square translate-y-[4%] flex items-end justify-center [&_canvas]:!w-full [&_canvas]:!h-full">
                  <HeroMirrorPortrait appearance={previewAppearance} size={260} />
                </div>
              ) : (
                <div className="relative z-10 h-[92%] shrink-0 flex items-end justify-center pb-1">
                  <HeroCustomSprite
                    appearance={previewAppearance}
                    dir8={fullDir}
                    isMoving={false}
                    fullHeight
                    disableDropShadow
                  />
                </div>
              )}

              {/* Diagonal glass sheen & edge frost */}
              <div
                aria-hidden="true"
                className="absolute inset-0 z-20 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(125deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.06) 22%, transparent 38%, transparent 66%, rgba(255,255,255,0.12) 82%, transparent 100%)'
                }}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 z-20 pointer-events-none shadow-[inset_0_0_28px_rgba(0,0,0,0.55)]"
              />
            </div>

            {/* Ceramic shelf bar underneath mirror */}
            <div
              aria-hidden="true"
              className="absolute -bottom-2 -left-1.5 -right-1.5 h-2.5 bg-gradient-to-b from-slate-200 to-slate-400 border border-slate-700 shadow-md"
            />
          </div>

          {/* Preview mode switcher (Zoomed Reflection vs Full Body with rotate) */}
          <div className="flex items-center justify-center gap-1.5 pt-1">
            <button
              type="button"
              onClick={() => {
                soundFx.playSelect();
                setPreviewMode('bust');
              }}
              className={`px-2.5 py-1 border font-pixel text-[11px] transition-colors cursor-pointer ${
                previewMode === 'bust'
                  ? 'bg-amber-500 text-slate-950 border-amber-200 font-bold'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
              }`}
            >
              Közelkép
            </button>
            <button
              type="button"
              onClick={() => {
                soundFx.playSelect();
                setPreviewMode('full');
              }}
              className={`px-2.5 py-1 border font-pixel text-[11px] transition-colors cursor-pointer ${
                previewMode === 'full'
                  ? 'bg-amber-500 text-slate-950 border-amber-200 font-bold'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
              }`}
            >
              Teljes alak
            </button>
            {previewMode === 'full' && (
              <>
                <button
                  type="button"
                  onClick={() => rotateDir(-1)}
                  aria-label="Elforgatás balra"
                  className="px-2 py-1 border bg-slate-900 border-slate-700 text-amber-200 hover:bg-slate-800 font-pixel text-[11px] cursor-pointer"
                >
                  ◀
                </button>
                <button
                  type="button"
                  onClick={() => rotateDir(1)}
                  aria-label="Elforgatás jobbra"
                  className="px-2 py-1 border bg-slate-900 border-slate-700 text-amber-200 hover:bg-slate-800 font-pixel text-[11px] cursor-pointer"
                >
                  ▶
                </button>
              </>
            )}
          </div>
        </div>

        {/* RIGHT SIDE: Appearance Customization Controls */}
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden bg-[#0e1523]">
          <div className="flex-1 overflow-y-auto p-4 sm:p-5">
            <AppearanceCustomizerPanel
              appearance={previewAppearance}
              gender={effectiveGender}
              onChange={onChange}
              onClose={onClose}
              title={title}
              confirmLabel={confirmLabel}
              stacked
            />
          </div>
        </div>
      </div>
    </div>
  );
};
