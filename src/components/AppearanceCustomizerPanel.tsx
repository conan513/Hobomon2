import React from 'react';
import { Shuffle } from 'lucide-react';
import { PlayerAppearance } from '../types/game';
import { soundFx } from '../utils/sound';

export const SKIN_SWATCHES = ['#f9d5be', '#f1be9e', '#dea079', '#b87650', '#7e4a30'];
export const HAIR_SWATCHES = ['#2a1b14', '#4a2e1d', '#8c5328', '#d6a44e', '#64748b'];
export const JACKET_SWATCHES = ['#2563eb', '#dc2626', '#0f766e', '#7c3aed', '#d97706', '#334155'];
export const PANTS_SWATCHES = ['#1e293b', '#334155', '#1d4ed8', '#3f3f46', '#57534e'];
export const BAG_SWATCHES = ['#3b82f6', '#dc2626', '#16a34a', '#d97706', '#7c3aed', '#334155'];

export const HAIR_STYLES: { id: PlayerAppearance['hairStyle']; label: string }[] = [
  { id: 'messy', label: 'Kócos' },
  { id: 'short', label: 'Rövid' },
  { id: 'long', label: 'Hosszú' },
  { id: 'bun', label: 'Konty' },
  { id: 'bald', label: 'Kopasz' }
];

export const HAT_STYLES: { id: PlayerAppearance['hatStyle']; label: string }[] = [
  { id: 'cap_red', label: 'Piros sildes' },
  { id: 'cap_black', label: 'Fekete sildes' },
  { id: 'beanie', label: 'Sapka' },
  { id: 'hood', label: 'Kapucni' },
  { id: 'none', label: 'Nincs' }
];

export const BAG_STYLES: { id: NonNullable<PlayerAppearance['bagStyle']>; label: string }[] = [
  { id: 'classic', label: 'Hátizsák' },
  { id: 'tactical', label: 'Taktikai' },
  { id: 'satchel', label: 'Oldaltáska' },
  { id: 'sport', label: 'Sportzsák' },
  { id: 'none', label: 'Nincs' }
];

interface AppearanceCustomizerPanelProps {
  appearance: PlayerAppearance;
  onChange: (next: PlayerAppearance) => void;
  onClose?: () => void;
  title?: string;
}

export const AppearanceCustomizerPanel: React.FC<AppearanceCustomizerPanelProps> = ({
  appearance,
  onChange,
  onClose,
  title
}) => {
  const patch = (partial: Partial<PlayerAppearance>) => {
    onChange({ ...appearance, ...partial });
  };

  const randomizeAppearance = () => {
    soundFx.playSelect();
    const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
    onChange({
      ...appearance,
      skinTone: pick(SKIN_SWATCHES),
      hairStyle: pick(HAIR_STYLES).id,
      hairColor: pick(HAIR_SWATCHES),
      hatStyle: pick(HAT_STYLES).id,
      jacketColor: pick(JACKET_SWATCHES),
      pantsColor: pick(PANTS_SWATCHES),
      bagStyle: pick(BAG_STYLES).id,
      bagColor: pick(BAG_SWATCHES),
      hasGlasses: Math.random() < 0.35,
      hasBeard: Math.random() < 0.4
    });
  };

  return (
    <section className="w-full bg-[#101622] border border-slate-700/90 p-3.5 sm:p-4 shadow-xl text-xs">
      {(title || onClose) && (
        <div className="flex items-center justify-between gap-2 pb-2.5 mb-3 border-b border-slate-800">
          <span className="font-pixel text-sm text-amber-300">
            {title || 'Tükör · Megjelenés'}
          </span>
          {onClose && (
            <button
              type="button"
              onClick={() => {
                soundFx.playSelect();
                onClose();
              }}
              className="px-3 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-pixel text-xs font-bold border border-amber-200 transition-colors"
            >
              Kész
            </button>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Column 1: Name, Skin */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="hero-name-input" className="font-semibold text-amber-300">
              Hős neve
            </label>
            <button
              type="button"
              onClick={randomizeAppearance}
              className="flex items-center gap-1 px-2 py-0.5 text-[11px] bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 transition-colors"
            >
              <Shuffle className="w-3 h-3" />
              Véletlen
            </button>
          </div>
          <input
            id="hero-name-input"
            type="text"
            maxLength={18}
            value={appearance.name}
            onChange={(e) => patch({ name: e.target.value })}
            placeholder="Hősünk"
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
                  className={`w-6 h-6 border transition-transform ${
                    appearance.skinTone === hex
                      ? 'border-amber-300 scale-110 ring-1 ring-amber-300'
                      : 'border-slate-700'
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Column 2: Hair Style, Hair Color, Accessories */}
        <div className="space-y-2.5">
          <div className="space-y-1">
            <span className="text-slate-400">Frizura</span>
            <div className="flex flex-wrap gap-1">
              {HAIR_STYLES.map((hs) => (
                <button
                  key={hs.id}
                  type="button"
                  onClick={() => {
                    soundFx.playSelect();
                    patch({ hairStyle: hs.id });
                  }}
                  className={`px-2 py-1 border text-[11px] transition-colors ${
                    appearance.hairStyle === hs.id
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
            <div className="flex items-center gap-1.5">
              {HAIR_SWATCHES.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  aria-label={`Hajszín ${hex}`}
                  onClick={() => {
                    soundFx.playSelect();
                    patch({ hairColor: hex });
                  }}
                  className={`w-6 h-6 border transition-transform ${
                    appearance.hairColor === hex
                      ? 'border-amber-300 scale-110 ring-1 ring-amber-300'
                      : 'border-slate-700'
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 pt-0.5">
            <button
              type="button"
              onClick={() => {
                soundFx.playSelect();
                patch({ hasGlasses: !appearance.hasGlasses });
              }}
              className={`px-2.5 py-1 border text-[11px] transition-colors ${
                appearance.hasGlasses
                  ? 'bg-sky-500/25 border-sky-400 text-sky-200 font-semibold'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
              }`}
            >
              Szemüveg: {appearance.hasGlasses ? 'Van' : 'Nincs'}
            </button>
            <button
              type="button"
              onClick={() => {
                soundFx.playSelect();
                patch({ hasBeard: !appearance.hasBeard });
              }}
              className={`px-2.5 py-1 border text-[11px] transition-colors ${
                appearance.hasBeard
                  ? 'bg-amber-500/25 border-amber-400 text-amber-200 font-semibold'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
              }`}
            >
              Szakáll: {appearance.hasBeard ? 'Van' : 'Nincs'}
            </button>
          </div>
        </div>

        {/* Column 3: Hat, Jacket, Pants */}
        <div className="space-y-2.5">
          <div className="space-y-1">
            <span className="text-slate-400">Fejfedő</span>
            <div className="flex flex-wrap gap-1">
              {HAT_STYLES.map((ht) => (
                <button
                  key={ht.id}
                  type="button"
                  onClick={() => {
                    soundFx.playSelect();
                    patch({ hatStyle: ht.id });
                  }}
                  className={`px-2 py-1 border text-[11px] transition-colors ${
                    appearance.hatStyle === ht.id
                      ? 'bg-amber-500 text-slate-950 border-amber-300 font-bold'
                      : 'bg-slate-900 border-slate-700 text-slate-200 hover:bg-slate-800'
                  }`}
                >
                  {ht.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <span className="text-slate-400">Kabát</span>
              <div className="flex flex-wrap gap-1.5">
                {JACKET_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    aria-label={`Kabát ${hex}`}
                    onClick={() => {
                      soundFx.playSelect();
                      patch({ jacketColor: hex });
                    }}
                    className={`w-6 h-6 border transition-transform ${
                      appearance.jacketColor === hex
                        ? 'border-amber-300 scale-110 ring-1 ring-amber-300'
                        : 'border-slate-700'
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>
            <div className="space-y-1">
              <span className="text-slate-400">Nadrág</span>
              <div className="flex flex-wrap gap-1.5">
                {PANTS_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    aria-label={`Nadrág ${hex}`}
                    onClick={() => {
                      soundFx.playSelect();
                      patch({ pantsColor: hex });
                    }}
                    className={`w-6 h-6 border transition-transform ${
                      appearance.pantsColor === hex
                        ? 'border-amber-300 scale-110 ring-1 ring-amber-300'
                        : 'border-slate-700'
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-1.5 pt-1 border-t border-slate-800/80">
            <span className="text-slate-400">Táska</span>
            <div className="flex flex-wrap gap-1">
              {BAG_STYLES.map((bg) => (
                <button
                  key={bg.id}
                  type="button"
                  onClick={() => {
                    soundFx.playSelect();
                    patch({ bagStyle: bg.id });
                  }}
                  className={`px-2 py-1 border text-[11px] transition-colors ${
                    (appearance.bagStyle || 'classic') === bg.id
                      ? 'bg-amber-500 text-slate-950 border-amber-300 font-bold'
                      : 'bg-slate-900 border-slate-700 text-slate-200 hover:bg-slate-800'
                  }`}
                >
                  {bg.label}
                </button>
              ))}
            </div>
            {(appearance.bagStyle || 'classic') !== 'none' && (
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {BAG_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    aria-label={`Táska szín ${hex}`}
                    onClick={() => {
                      soundFx.playSelect();
                      patch({ bagColor: hex });
                    }}
                    className={`w-6 h-6 border transition-transform ${
                      (appearance.bagColor || '#3b82f6') === hex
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
