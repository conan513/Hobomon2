import React, { useState } from 'react';
import { Shuffle } from 'lucide-react';
import { PlayerAppearance } from '../types/game';
import { soundFx } from '../utils/sound';
import { HeroCustomSprite, HeroMirrorPortrait } from './HeroSprites';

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

export const EXPRESSION_STYLES: { id: NonNullable<PlayerAppearance['expression']>; label: string }[] = [
  { id: 'gentle', label: 'Kedves' },
  { id: 'determined', label: 'Eltökélt' },
  { id: 'sleepy', label: 'Álmos' },
  { id: 'happy', label: 'Vidám' },
  { id: 'smug', label: 'Gúnyos' },
  { id: 'surprised', label: 'Meglepett' }
];

interface AppearanceCustomizerPanelProps {
  appearance: PlayerAppearance;
  onChange: (next: PlayerAppearance) => void;
  onClose?: () => void;
  title?: string;
  confirmLabel?: string;
  stacked?: boolean;
}

export const AppearanceCustomizerPanel: React.FC<AppearanceCustomizerPanelProps> = ({
  appearance,
  onChange,
  onClose,
  title,
  confirmLabel = 'Kész',
  stacked = false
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
      hasBeard: Math.random() < 0.4,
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
              Hős neve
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
                  className={`w-6 h-6 border transition-transform cursor-pointer ${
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

        {/* Block 2: Hair Style, Hair Color, Accessories */}
        <div className={stacked ? 'space-y-2.5 pt-2.5 border-t border-slate-800/80' : 'space-y-2.5'}>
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
                  className={`px-2 py-1 border text-[11px] transition-colors cursor-pointer ${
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
                  className={`w-6 h-6 border transition-transform cursor-pointer ${
                    appearance.hairColor === hex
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
                    (appearance.expression || 'gentle') === ex.id
                      ? 'bg-amber-500 text-slate-950 border-amber-300 font-bold'
                      : 'bg-slate-900 border-slate-700 text-slate-200 hover:bg-slate-800'
                  }`}
                >
                  {ex.label}
                </button>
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
              className={`px-2.5 py-1 border text-[11px] transition-colors cursor-pointer ${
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
              className={`px-2.5 py-1 border text-[11px] transition-colors cursor-pointer ${
                appearance.hasBeard
                  ? 'bg-amber-500/25 border-amber-400 text-amber-200 font-semibold'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
              }`}
            >
              Szakáll: {appearance.hasBeard ? 'Van' : 'Nincs'}
            </button>
          </div>
        </div>

        {/* Block 3: Hat, Jacket, Pants, Bag */}
        <div className={stacked ? 'space-y-2.5 pt-2.5 border-t border-slate-800/80' : 'space-y-2.5'}>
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
                  className={`px-2 py-1 border text-[11px] transition-colors cursor-pointer ${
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

          <div className="flex flex-wrap items-start gap-x-5 gap-y-2">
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
                    className={`w-6 h-6 border transition-transform cursor-pointer ${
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
                    className={`w-6 h-6 border transition-transform cursor-pointer ${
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

          <div className="space-y-1.5 pt-2 border-t border-slate-800/80">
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
                  className={`px-2 py-1 border text-[11px] transition-colors cursor-pointer ${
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
                    className={`w-6 h-6 border transition-transform cursor-pointer ${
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

interface MirrorCustomizerModalProps {
  appearance: PlayerAppearance;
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
  onChange,
  onClose,
  title = 'Fürdőszobai Tükör',
  confirmLabel = 'Kész vagyok ▶'
}) => {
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
      className="fixed inset-0 z-[2200] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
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
              {appearance.name.trim() || 'Hősünk'}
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
                  <HeroMirrorPortrait appearance={appearance} size={260} />
                </div>
              ) : (
                <div className="relative z-10 h-[92%] shrink-0 flex items-end justify-center pb-1">
                  <HeroCustomSprite
                    appearance={appearance}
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
              appearance={appearance}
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
