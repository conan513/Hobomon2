import React, { useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Scissors,
  Shirt,
  Shuffle,
  Smile,
  Sparkles,
  User,
  X
} from 'lucide-react';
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

export const BODY_BUILDS: { id: BodyBuildId; label: string; hint: string }[] = [
  { id: 'skinny', label: 'Vékony', hint: 'Karcsú, szikár' },
  { id: 'normal', label: 'Átlagos', hint: 'Kiegyensúlyozott' },
  { id: 'athletic', label: 'Sportos', hint: 'Széles váll, feszes' },
  { id: 'chubby', label: 'Telt', hint: 'Puhább vonalak' },
  { id: 'stocky', label: 'Zömök', hint: 'Masszív, erős' },
  { id: 'heavy', label: 'Termetes', hint: 'Nagydarab alkat' }
];

export const BODY_SHAPES: { id: BodyShapeId; label: string; hint: string }[] = [
  { id: 'balanced', label: 'Kiegyensúlyozott', hint: 'Harmonikus arány' },
  { id: 'inverted_triangle', label: 'V-alak', hint: 'Erősebb felsőtest' },
  { id: 'pear', label: 'A-alak', hint: 'Hangsúlyosabb csípő' },
  { id: 'rectangle', label: 'Téglalap', hint: 'Egyenes sziluett' },
  { id: 'apple', label: 'Alma', hint: 'Kerekebb derék' },
  { id: 'hourglass', label: 'Homokóra', hint: 'Karcsú derék' }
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

interface StylePreset {
  id: string;
  label: string;
  desc: string;
  patch: Partial<PlayerAppearance>;
}

const MALE_PRESETS: StylePreset[] = [
  {
    id: 'classic',
    label: 'Blaha Alap',
    desc: 'Kék dzseki, piros sildes',
    patch: {
      skinTone: '#f1be9e',
      headShape: 'classic',
      faceArchetype: 'classic',
      bodyBuild: 'normal',
      bodyShape: 'balanced',
      hairStyle: 'messy',
      hairColor: '#2a1b14',
      hatStyle: 'cap_red',
      jacketColor: '#2563eb',
      pantsColor: '#1e293b',
      bagStyle: 'classic',
      bagColor: '#3b82f6',
      hasGlasses: false,
      hasBeard: false,
      expression: 'determined'
    }
  },
  {
    id: 'rebel',
    label: 'Aluljáró Punk',
    desc: 'Lila kapucni, sötét sapka',
    patch: {
      skinTone: '#f9d5be',
      headShape: 'square',
      faceArchetype: 'square',
      bodyBuild: 'athletic',
      bodyShape: 'inverted_triangle',
      hairStyle: 'short',
      hairColor: '#64748b',
      hatStyle: 'cap_black',
      jacketColor: '#7c3aed',
      pantsColor: '#3f3f46',
      bagStyle: 'tactical',
      bagColor: '#334155',
      hasGlasses: false,
      hasBeard: true,
      expression: 'smug'
    }
  },
  {
    id: 'scholar',
    label: 'Kockafej',
    desc: 'Szemüveg, oldaltáska',
    patch: {
      skinTone: '#f1be9e',
      headShape: 'slim',
      faceArchetype: 'slim',
      bodyBuild: 'skinny',
      bodyShape: 'rectangle',
      hairStyle: 'short',
      hairColor: '#4a2e1d',
      hatStyle: 'none',
      jacketColor: '#0f766e',
      pantsColor: '#334155',
      bagStyle: 'satchel',
      bagColor: '#d97706',
      hasGlasses: true,
      hasBeard: false,
      expression: 'gentle'
    }
  },
  {
    id: 'veteran',
    label: 'Panel Öregúr',
    desc: 'Szakáll, meleg sapka',
    patch: {
      skinTone: '#dea079',
      headShape: 'round',
      faceArchetype: 'round',
      bodyBuild: 'stocky',
      bodyShape: 'apple',
      hairStyle: 'short',
      hairColor: '#64748b',
      hatStyle: 'beanie',
      jacketColor: '#d97706',
      pantsColor: '#57534e',
      bagStyle: 'sport',
      bagColor: '#16a34a',
      hasGlasses: true,
      hasBeard: true,
      expression: 'sleepy'
    }
  }
];

const FEMALE_PRESETS: StylePreset[] = [
  {
    id: 'classic_f',
    label: 'Városi Alap',
    desc: 'Bordó felső, rakott szoknya',
    patch: {
      skinTone: '#f1be9e',
      headShape: 'heart',
      faceArchetype: 'slim',
      bodyBuild: 'normal',
      bodyShape: 'hourglass',
      hairStyle: 'wavy',
      hairColor: '#5c3322',
      hatStyle: 'bow',
      jacketColor: '#be185d',
      pantsColor: '#334155',
      bottomStyle: 'pleated_skirt',
      bagStyle: 'mini_backpack',
      bagColor: '#e879a8',
      hasGlasses: false,
      hasEarrings: true,
      hasMakeup: true,
      expression: 'happy'
    }
  },
  {
    id: 'street_f',
    label: 'Pesti Lázadó',
    desc: 'Lila kardigán, kapucni',
    patch: {
      skinTone: '#f9d5be',
      headShape: 'square',
      faceArchetype: 'square',
      bodyBuild: 'athletic',
      bodyShape: 'balanced',
      hairStyle: 'bob',
      hairColor: '#881337',
      hatStyle: 'hood',
      jacketColor: '#7e22ce',
      pantsColor: '#0f172a',
      bottomStyle: 'shorts',
      bagStyle: 'satchel',
      bagColor: '#a855f7',
      hasGlasses: false,
      hasEarrings: true,
      hasMakeup: true,
      expression: 'smug'
    }
  },
  {
    id: 'artist_f',
    label: 'Kávézó Művész',
    desc: 'Barett, vászontáska',
    patch: {
      skinTone: '#dea079',
      headShape: 'classic',
      faceArchetype: 'classic',
      bodyBuild: 'skinny',
      bodyShape: 'pear',
      hairStyle: 'bun',
      hairColor: '#a0522d',
      hatStyle: 'beret',
      jacketColor: '#0f766e',
      pantsColor: '#78350f',
      bottomStyle: 'skirt',
      bagStyle: 'tote',
      bagColor: '#d97706',
      hasGlasses: true,
      hasEarrings: true,
      hasMakeup: false,
      expression: 'gentle'
    }
  },
  {
    id: 'sporty_f',
    label: 'Sportos',
    desc: 'Lófarok, kényelmes nadrág',
    patch: {
      skinTone: '#f1be9e',
      headShape: 'round',
      faceArchetype: 'round',
      bodyBuild: 'athletic',
      bodyShape: 'inverted_triangle',
      hairStyle: 'ponytail',
      hairColor: '#e5b869',
      hatStyle: 'headband',
      jacketColor: '#2563eb',
      pantsColor: '#1d4ed8',
      bottomStyle: 'pants',
      bagStyle: 'mini_backpack',
      bagColor: '#0d9488',
      hasGlasses: false,
      hasEarrings: false,
      hasMakeup: false,
      expression: 'determined'
    }
  }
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

function buildRandomAppearance(current: PlayerAppearance, isFemale: boolean): PlayerAppearance {
  const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
  const randHead = pick(HEAD_SHAPES).id;
  const randBuild = pick(BODY_BUILDS).id;
  const randShape = pick(BODY_SHAPES).id;
  if (isFemale) {
    return {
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
    };
  }
  return {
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
  };
}

type CasCategory = 'base' | 'face' | 'body' | 'hair' | 'outfit';

const CAS_TABS: { id: CasCategory; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'base', label: 'Alap', icon: Sparkles },
  { id: 'face', label: 'Arc', icon: Smile },
  { id: 'body', label: 'Test', icon: User },
  { id: 'hair', label: 'Haj', icon: Scissors },
  { id: 'outfit', label: 'Ruha', icon: Shirt }
];

const SwatchRow: React.FC<{
  label: string;
  swatches: string[];
  value: string;
  onSelect: (hex: string) => void;
  ariaPrefix: string;
}> = ({ label, swatches, value, onSelect, ariaPrefix }) => (
  <div className="space-y-2">
    <div className="text-xs font-medium text-slate-300">{label}</div>
    <div className="flex flex-wrap items-center gap-2">
      {swatches.map((hex) => {
        const active = value === hex;
        return (
          <button
            key={hex}
            type="button"
            aria-label={`${ariaPrefix} ${hex}`}
            aria-pressed={active}
            onClick={() => {
              soundFx.playSelect();
              onSelect(hex);
            }}
            className={`w-9 h-9 rounded-lg border-2 flex items-center justify-center transition-all cursor-pointer ${
              active
                ? 'border-amber-300 scale-105 ring-2 ring-amber-400/50 shadow-md'
                : 'border-slate-700 hover:border-slate-400'
            }`}
            style={{ backgroundColor: hex }}
          >
            {active && <Check className="w-4 h-4 text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]" />}
          </button>
        );
      })}
    </div>
  </div>
);

interface AppearanceCustomizerPanelProps {
  appearance: PlayerAppearance;
  gender?: HeroGender;
  onChange: (next: PlayerAppearance) => void;
  onClose?: () => void;
  title?: string;
  confirmLabel?: string;
  stacked?: boolean;
  activeTab?: CasCategory;
  onTabChange?: (tab: CasCategory) => void;
  hideNameInput?: boolean;
}

export const AppearanceCustomizerPanel: React.FC<AppearanceCustomizerPanelProps> = ({
  appearance,
  gender,
  onChange,
  onClose,
  title,
  confirmLabel = 'Kész',
  stacked = false,
  activeTab,
  onTabChange,
  hideNameInput = false
}) => {
  const effectiveGender: HeroGender = gender ?? appearance.gender ?? 'fiú';
  const isFemale = effectiveGender === 'lány';
  const current = normalizeForGender(appearance, effectiveGender);
  const [internalTab, setInternalTab] = useState<CasCategory>('base');
  const tab = activeTab ?? internalTab;
  const setTab = (next: CasCategory) => {
    soundFx.playSelect();
    if (onTabChange) onTabChange(next);
    else setInternalTab(next);
  };

  const hairOptions = isFemale ? FEMALE_HAIR_STYLES : HAIR_STYLES;
  const hairSwatches = isFemale ? FEMALE_HAIR_SWATCHES : HAIR_SWATCHES;
  const hatOptions = isFemale ? FEMALE_HAT_STYLES : HAT_STYLES;
  const jacketSwatches = isFemale ? FEMALE_JACKET_SWATCHES : JACKET_SWATCHES;
  const bottomSwatches = isFemale ? FEMALE_BOTTOM_SWATCHES : PANTS_SWATCHES;
  const bagOptions = isFemale ? FEMALE_BAG_STYLES : BAG_STYLES;
  const bagSwatches = isFemale ? FEMALE_BAG_SWATCHES : BAG_SWATCHES;
  const presets = isFemale ? FEMALE_PRESETS : MALE_PRESETS;

  const patch = (partial: Partial<PlayerAppearance>) => {
    const next = normalizeForGender({ ...current, ...partial }, effectiveGender);
    onChange(next);
  };

  const randomizeAppearance = () => {
    soundFx.playSelect();
    onChange(buildRandomAppearance(current, isFemale));
  };

  const optionBtnClass = (active: boolean) =>
    `px-3 py-2 rounded-lg border text-xs transition-all cursor-pointer whitespace-nowrap text-center ${
      active
        ? 'bg-amber-400 text-slate-950 border-amber-200 font-semibold shadow-sm'
        : 'bg-slate-900/90 border-slate-700/85 text-slate-200 hover:bg-slate-800 hover:border-slate-500'
    }`;

  return (
    <section
      className={
        stacked
          ? 'w-full text-xs space-y-4'
          : 'w-full bg-[#101622] border border-slate-700/90 p-4 shadow-xl text-xs space-y-4 rounded-xl'
      }
    >
      {(title || onClose) && (
        <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-800">
          <span className="font-pixel text-base text-amber-300">
            {title || 'Tükör · Megjelenés'}
          </span>
          {onClose && (
            <button
              type="button"
              onClick={() => {
                soundFx.playSelect();
                onClose();
              }}
              className="px-4 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-pixel text-sm font-bold border border-amber-200 transition-colors cursor-pointer"
            >
              {confirmLabel}
            </button>
          )}
        </div>
      )}

      {/* Sims-style Category Tab Bar */}
      <div className="grid grid-cols-5 gap-1 p-1 rounded-xl bg-slate-950/90 border border-slate-800">
        {CAS_TABS.map(({ id, label, icon: Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex items-center justify-center gap-1.5 px-2 py-2 rounded-lg text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-amber-400 text-slate-950 shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{label}</span>
            </button>
          );
        })}
      </div>

      {/* Category Content */}
      {tab === 'base' && (
        <div className="space-y-5">
          {!hideNameInput && (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="hero-name-input" className="text-xs font-medium text-slate-300">
                  {isFemale ? 'Hősnő neve' : 'Hős neve'}
                </label>
                <button
                  type="button"
                  onClick={randomizeAppearance}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 transition-colors cursor-pointer"
                >
                  <Shuffle className="w-3.5 h-3.5" />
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
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 text-sm focus:outline-none focus:border-amber-400"
              />
            </div>
          )}

          <SwatchRow
            label="Bőrszín"
            swatches={SKIN_SWATCHES}
            value={current.skinTone}
            onSelect={(hex) => patch({ skinTone: hex })}
            ariaPrefix="Bőrszín"
          />

          <div className="space-y-2">
            <div className="text-xs font-medium text-slate-300">Gyors stílusminták</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {presets.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    soundFx.playSelect();
                    patch(preset.patch);
                  }}
                  className="p-3 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 hover:border-amber-400/70 text-left transition-all cursor-pointer flex items-center gap-3"
                >
                  <div
                    className="w-9 h-9 rounded-lg border border-white/20 shrink-0 flex items-center justify-center overflow-hidden"
                    style={{ backgroundColor: preset.patch.jacketColor || '#334155' }}
                  >
                    <div
                      className="w-4 h-4 rounded-full border border-slate-950/60"
                      style={{ backgroundColor: preset.patch.skinTone || '#f1be9e' }}
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-white truncate">
                      {preset.label}
                    </div>
                    <div className="text-[11px] text-slate-400 truncate">
                      {preset.desc}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'face' && (
        <div className="space-y-5">
          <div className="space-y-2">
            <div className="text-xs font-medium text-slate-300">Fejforma</div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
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
                    className={optionBtnClass(activeHead === hs.id)}
                  >
                    {hs.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-medium text-slate-300">Tekintet / Arckifejezés</div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {EXPRESSION_STYLES.map((ex) => (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => {
                    soundFx.playSelect();
                    patch({ expression: ex.id });
                  }}
                  className={optionBtnClass((current.expression || 'gentle') === ex.id)}
                >
                  {ex.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 pt-3 border-t border-slate-800">
            <div className="text-xs font-medium text-slate-300">Arc kiegészítők</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  soundFx.playSelect();
                  patch({ hasGlasses: !current.hasGlasses });
                }}
                className={`px-3.5 py-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-2 ${
                  current.hasGlasses
                    ? 'bg-sky-500/20 border-sky-400 text-white'
                    : 'bg-slate-900/90 border-slate-700/80 text-slate-300 hover:bg-slate-800'
                }`}
              >
                <span className="text-xs font-medium">Szemüveg</span>
                <span className={`text-xs ${current.hasGlasses ? 'text-sky-300' : 'text-slate-500'}`}>
                  {current.hasGlasses ? 'Be' : 'Ki'}
                </span>
              </button>

              {isFemale ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playSelect();
                      patch({ hasEarrings: !current.hasEarrings });
                    }}
                    className={`px-3.5 py-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-2 ${
                      current.hasEarrings
                        ? 'bg-amber-500/20 border-amber-400 text-white'
                        : 'bg-slate-900/90 border-slate-700/80 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <span className="text-xs font-medium">Fülbevaló</span>
                    <span className={`text-xs ${current.hasEarrings ? 'text-amber-300' : 'text-slate-500'}`}>
                      {current.hasEarrings ? 'Be' : 'Ki'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playSelect();
                      patch({ hasMakeup: !current.hasMakeup });
                    }}
                    className={`px-3.5 py-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-2 ${
                      current.hasMakeup
                        ? 'bg-rose-500/20 border-rose-400 text-white'
                        : 'bg-slate-900/90 border-slate-700/80 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <span className="text-xs font-medium">Smink</span>
                    <span className={`text-xs ${current.hasMakeup ? 'text-rose-300' : 'text-slate-500'}`}>
                      {current.hasMakeup ? 'Be' : 'Ki'}
                    </span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    soundFx.playSelect();
                    patch({ hasBeard: !current.hasBeard });
                  }}
                  className={`px-3.5 py-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-2 ${
                    current.hasBeard
                      ? 'bg-amber-500/20 border-amber-400 text-white'
                      : 'bg-slate-900/90 border-slate-700/80 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <span className="text-xs font-medium">Szakáll és bajusz</span>
                  <span className={`text-xs ${current.hasBeard ? 'text-amber-300' : 'text-slate-500'}`}>
                    {current.hasBeard ? 'Be' : 'Ki'}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {tab === 'body' && (
        <div className="space-y-5">
          <div className="space-y-2">
            <div className="text-xs font-medium text-slate-300">Testalkat</div>
            <div className="grid grid-cols-2 gap-2">
              {BODY_BUILDS.map((bb) => {
                const active = (current.bodyBuild || 'normal') === bb.id;
                return (
                  <button
                    key={bb.id}
                    type="button"
                    onClick={() => {
                      soundFx.playSelect();
                      patch({ bodyBuild: bb.id });
                    }}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      active
                        ? 'bg-amber-400 text-slate-950 border-amber-200 shadow-sm'
                        : 'bg-slate-900/90 border-slate-700/85 text-slate-200 hover:bg-slate-800 hover:border-slate-500'
                    }`}
                  >
                    <div className="text-xs font-semibold">{bb.label}</div>
                    <div className={`text-[11px] mt-0.5 ${active ? 'text-slate-800' : 'text-slate-400'}`}>
                      {bb.hint}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2 pt-3 border-t border-slate-800">
            <div className="text-xs font-medium text-slate-300">Testforma</div>
            <div className="grid grid-cols-2 gap-2">
              {BODY_SHAPES.map((bs) => {
                const active = (current.bodyShape || (isFemale ? 'hourglass' : 'balanced')) === bs.id;
                return (
                  <button
                    key={bs.id}
                    type="button"
                    onClick={() => {
                      soundFx.playSelect();
                      patch({ bodyShape: bs.id });
                    }}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      active
                        ? 'bg-amber-400 text-slate-950 border-amber-200 shadow-sm'
                        : 'bg-slate-900/90 border-slate-700/85 text-slate-200 hover:bg-slate-800 hover:border-slate-500'
                    }`}
                  >
                    <div className="text-xs font-semibold">{bs.label}</div>
                    <div className={`text-[11px] mt-0.5 ${active ? 'text-slate-800' : 'text-slate-400'}`}>
                      {bs.hint}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {tab === 'hair' && (
        <div className="space-y-5">
          <div className="space-y-2">
            <div className="text-xs font-medium text-slate-300">Frizura</div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {hairOptions.map((hs) => (
                <button
                  key={hs.id}
                  type="button"
                  onClick={() => {
                    soundFx.playSelect();
                    patch({ hairStyle: hs.id });
                  }}
                  className={optionBtnClass(current.hairStyle === hs.id)}
                >
                  {hs.label}
                </button>
              ))}
            </div>
          </div>

          <SwatchRow
            label="Hajszín"
            swatches={hairSwatches}
            value={current.hairColor}
            onSelect={(hex) => patch({ hairColor: hex })}
            ariaPrefix="Hajszín"
          />

          <div className="space-y-2 pt-3 border-t border-slate-800">
            <div className="text-xs font-medium text-slate-300">
              {isFemale ? 'Fejdísz / Fejfedő' : 'Fejfedő'}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {hatOptions.map((ht) => (
                <button
                  key={ht.id}
                  type="button"
                  onClick={() => {
                    soundFx.playSelect();
                    patch({ hatStyle: ht.id });
                  }}
                  className={optionBtnClass(current.hatStyle === ht.id)}
                >
                  {ht.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'outfit' && (
        <div className="space-y-5">
          <SwatchRow
            label={isFemale ? 'Felső / Kardigán színe' : 'Kabát színe'}
            swatches={jacketSwatches}
            value={current.jacketColor}
            onSelect={(hex) => patch({ jacketColor: hex })}
            ariaPrefix={isFemale ? 'Felső' : 'Kabát'}
          />

          {isFemale && (
            <div className="space-y-2 pt-3 border-t border-slate-800">
              <div className="text-xs font-medium text-slate-300">Alsó fazon</div>
              <div className="grid grid-cols-2 gap-2">
                {FEMALE_BOTTOM_STYLES.map((bt) => (
                  <button
                    key={bt.id}
                    type="button"
                    onClick={() => {
                      soundFx.playSelect();
                      patch({ bottomStyle: bt.id });
                    }}
                    className={optionBtnClass((current.bottomStyle || 'pleated_skirt') === bt.id)}
                  >
                    {bt.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="pt-3 border-t border-slate-800">
            <SwatchRow
              label={
                isFemale
                  ? current.bottomStyle === 'pants'
                    ? 'Nadrág színe'
                    : current.bottomStyle === 'shorts'
                    ? 'Sort színe'
                    : 'Szoknya színe'
                  : 'Nadrág színe'
              }
              swatches={bottomSwatches}
              value={current.pantsColor}
              onSelect={(hex) => patch({ pantsColor: hex })}
              ariaPrefix="Alsó"
            />
          </div>

          <div className="space-y-3 pt-3 border-t border-slate-800">
            <div className="space-y-2">
              <div className="text-xs font-medium text-slate-300">Táska fazon</div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {bagOptions.map((bg) => (
                  <button
                    key={bg.id}
                    type="button"
                    onClick={() => {
                      soundFx.playSelect();
                      patch({ bagStyle: bg.id });
                    }}
                    className={optionBtnClass(
                      (current.bagStyle || (isFemale ? 'mini_backpack' : 'classic')) === bg.id
                    )}
                  >
                    {bg.label}
                  </button>
                ))}
              </div>
            </div>

            {(current.bagStyle || (isFemale ? 'mini_backpack' : 'classic')) !== 'none' && (
              <SwatchRow
                label="Táska színe"
                swatches={bagSwatches}
                value={current.bagColor || (isFemale ? '#e879a8' : '#3b82f6')}
                onSelect={(hex) => patch({ bagColor: hex })}
                ariaPrefix="Táska"
              />
            )}
          </div>
        </div>
      )}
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

const DIR_ORDER: ('south' | 'east' | 'north' | 'west')[] = ['south', 'east', 'north', 'west'];
const DIR_LABELS: Record<'south' | 'east' | 'north' | 'west', string> = {
  south: 'Elöl',
  east: 'Jobb profil',
  north: 'Hátul',
  west: 'Bal profil'
};

/**
 * Sims CAS-style Bathroom Mirror Character Creator modal shared between Intro and playable Bathroom.
 * Left: Live vanity mirror stage with turntable rotation, close-up / full-body camera, and name bar.
 * Right: Categorized tabbed appearance inspector (Alap / Arc / Test / Haj / Ruha).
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
  const initialSnapshotRef = useRef<PlayerAppearance>(previewAppearance);

  const [previewMode, setPreviewMode] = useState<'bust' | 'full'>('full');
  const [fullDir, setFullDir] = useState<'south' | 'east' | 'north' | 'west'>('south');
  const [activeTab, setActiveTab] = useState<CasCategory>('base');

  const rotateDir = (step: 1 | -1) => {
    const idx = DIR_ORDER.indexOf(fullDir);
    soundFx.playSelect();
    if (previewMode === 'bust') setPreviewMode('full');
    setFullDir(DIR_ORDER[(idx + step + DIR_ORDER.length) % DIR_ORDER.length]);
  };

  const handleReset = () => {
    soundFx.playSelect();
    onChange(normalizeForGender(initialSnapshotRef.current, effectiveGender));
  };

  const handleRandomize = () => {
    soundFx.playSelect();
    onChange(buildRandomAppearance(previewAppearance, isFemale));
  };

  const displayName = previewAppearance.name.trim() || (isFemale ? 'Hősnőnk' : 'Hősünk');

  return (
    <div
      className="fixed inset-0 z-[2200] bg-slate-950/90 backdrop-blur-[3px] flex items-center justify-center p-2.5 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="w-full max-w-5xl max-h-[92vh] rounded-2xl bg-[#0c111b] border border-amber-400/65 shadow-[0_28px_72px_rgba(0,0,0,0.8)] flex flex-col overflow-hidden animate-intro-pop">
        {/* Studio Header Bar */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3 bg-[#111827] border-b border-slate-800 shrink-0">
          <div className="min-w-0">
            <h2 className="font-pixel text-xl sm:text-2xl leading-none text-amber-300 truncate">
              {title}
            </h2>
            <p className="text-[11px] text-slate-400 mt-0.5 truncate">
              Karakterkészítő · Forgasd a modellt és válogass a kategóriák között
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              soundFx.playSelect();
              onClose();
            }}
            aria-label="Bezárás"
            className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Main 2-Column CAS Workspace */}
        <div className="flex-1 min-h-0 flex flex-col md:flex-row overflow-hidden">
          {/* LEFT: Live Mirror Studio Stage */}
          <div className="md:w-[42%] shrink-0 flex flex-col items-center justify-between gap-3 p-4 sm:p-5 bg-gradient-to-b from-[#172031] via-[#101725] to-[#0a0f18] border-b md:border-b-0 md:border-r border-slate-800">
            {/* Warm Vanity Light Fixture */}
            <div className="w-full flex flex-col items-center gap-1">
              <div className="w-36 h-2 rounded-full bg-amber-100/95 border border-amber-300 shadow-[0_0_28px_rgba(255,214,135,0.85)]" />
              <div className="text-[11px] text-slate-400">
                {DIR_LABELS[previewMode === 'bust' ? 'south' : fullDir]}
              </div>
            </div>

            {/* Framed Bathroom Mirror Stage */}
            <div className="relative w-full max-w-[290px] aspect-[4/5] p-2.5 rounded-xl bg-gradient-to-br from-slate-500 via-slate-700 to-slate-900 border-2 border-slate-400/60 shadow-[inset_0_2px_6px_rgba(255,255,255,0.3),0_14px_32px_rgba(0,0,0,0.65)]">
              <div
                className="relative w-full h-full rounded-lg overflow-hidden border border-amber-100/30 flex items-end justify-center"
                style={{
                  background:
                    'radial-gradient(ellipse at 50% 24%, rgba(255,214,135,0.28) 0%, rgba(30,41,59,0.8) 58%, rgba(9,13,22,0.96) 100%)'
                }}
              >
                {/* Faint bathroom tile grid reflection */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 opacity-15 pointer-events-none"
                  style={{
                    backgroundImage:
                      'linear-gradient(to right, rgba(226,232,240,0.4) 1px, transparent 1px), linear-gradient(to bottom, rgba(226,232,240,0.4) 1px, transparent 1px)',
                    backgroundSize: '28px 28px'
                  }}
                />

                {/* Subtle turntable floor ring for full-body mode */}
                {previewMode === 'full' && (
                  <div
                    aria-hidden="true"
                    className="absolute bottom-3 left-1/2 -translate-x-1/2 w-[56%] h-5 rounded-full border border-amber-300/30 bg-amber-300/10 pointer-events-none"
                  />
                )}

                {/* Animated Hero Preview */}
                {previewMode === 'bust' ? (
                  <div className="relative z-10 w-[108%] shrink-0 aspect-square translate-y-[4%] flex items-end justify-center [&_canvas]:!w-full [&_canvas]:!h-full">
                    <HeroMirrorPortrait appearance={previewAppearance} size={270} />
                  </div>
                ) : (
                  <div className="relative z-10 h-[92%] shrink-0 flex items-end justify-center pb-2">
                    <HeroCustomSprite
                      appearance={previewAppearance}
                      dir8={fullDir}
                      isMoving={false}
                      fullHeight
                      disableDropShadow
                    />
                  </div>
                )}

                {/* Glass Sheen */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 z-20 pointer-events-none"
                  style={{
                    background:
                      'linear-gradient(125deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0.05) 22%, transparent 38%, transparent 66%, rgba(255,255,255,0.1) 82%, transparent 100%)'
                  }}
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 z-20 pointer-events-none shadow-[inset_0_0_26px_rgba(0,0,0,0.52)]"
                />
              </div>

              {/* Ceramic shelf ledge */}
              <div
                aria-hidden="true"
                className="absolute -bottom-2 -left-1.5 -right-1.5 h-2.5 rounded-sm bg-gradient-to-b from-slate-200 to-slate-400 border border-slate-700 shadow-md"
              />
            </div>

            {/* Camera View & Rotation Controls */}
            <div className="w-full max-w-[300px] space-y-2.5 pt-1">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => rotateDir(-1)}
                  aria-label="Elforgatás balra"
                  className="w-9 h-9 rounded-lg border bg-slate-900 border-slate-700 text-amber-200 hover:bg-slate-800 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <div className="flex-1 grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-950 border border-slate-800">
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playSelect();
                      setPreviewMode('bust');
                    }}
                    className={`py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      previewMode === 'bust'
                        ? 'bg-amber-400 text-slate-950 font-semibold'
                        : 'text-slate-300 hover:text-white'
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
                    className={`py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      previewMode === 'full'
                        ? 'bg-amber-400 text-slate-950 font-semibold'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    Teljes alak
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => rotateDir(1)}
                  aria-label="Elforgatás jobbra"
                  className="w-9 h-9 rounded-lg border bg-slate-900 border-slate-700 text-amber-200 hover:bg-slate-800 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Live Name Bar */}
              <div className="flex items-center gap-2">
                <input
                  id="cas-hero-name-input"
                  type="text"
                  maxLength={18}
                  value={previewAppearance.name}
                  onChange={(e) => onChange(normalizeForGender({ ...previewAppearance, name: e.target.value }, effectiveGender))}
                  placeholder={isFemale ? 'Hősnőnk neve…' : 'Hősünk neve…'}
                  aria-label={isFemale ? 'Hősnő neve' : 'Hős neve'}
                  className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 text-sm focus:outline-none focus:border-amber-400"
                />
                <button
                  type="button"
                  onClick={handleRandomize}
                  aria-label="Véletlen külső"
                  title="Véletlen külső"
                  className="w-10 h-10 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-amber-300 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                >
                  <Shuffle className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT: Tabbed Inspector */}
          <div className="flex-1 flex flex-col min-h-0 overflow-hidden bg-[#0e1523]">
            <div className="flex-1 overflow-y-auto p-4 sm:p-6">
              <AppearanceCustomizerPanel
                appearance={previewAppearance}
                gender={effectiveGender}
                onChange={onChange}
                stacked
                activeTab={activeTab}
                onTabChange={(nextTab) => {
                  setActiveTab(nextTab);
                  if (nextTab === 'face' || nextTab === 'hair') {
                    setPreviewMode('bust');
                  } else if (nextTab === 'body' || nextTab === 'outfit') {
                    setPreviewMode('full');
                  }
                }}
                hideNameInput
              />
            </div>
          </div>
        </div>

        {/* Sticky Studio Footer Action Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-4 sm:px-6 py-3 bg-[#111827] border-t border-slate-800 shrink-0">
          <div className="flex items-center gap-3 text-xs text-slate-300 min-w-0">
            <span className="font-semibold text-white truncate">{displayName}</span>
            <span className="text-slate-600">·</span>
            <span className="text-slate-400 shrink-0">{isFemale ? 'Lány' : 'Fiú'}</span>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer ml-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Visszaállítás
            </button>
          </div>
          <div className="flex items-center justify-end gap-2 shrink-0">
            <button
              type="button"
              onClick={handleRandomize}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
            >
              <Shuffle className="w-3.5 h-3.5" />
              Véletlen
            </button>
            <button
              type="button"
              onClick={() => {
                soundFx.playSelect();
                onClose();
              }}
              className="px-5 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-pixel text-base font-bold border border-amber-100 shadow-[0_6px_18px_rgba(251,191,36,0.28)] transition-colors cursor-pointer whitespace-nowrap"
            >
              {confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
