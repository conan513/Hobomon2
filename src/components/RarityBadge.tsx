import React from 'react';
import { getTcgRarityMeta } from '../data/tcgRarity';
import type { TcgRarityId } from '../types/game';

interface RaritySymbolProps {
  rarity?: TcgRarityId;
  isReverseHolo?: boolean;
  size?: 'xs' | 'sm' | 'md';
  className?: string;
}

/**
 * Renders the authentic Scarlet & Violet symbol glyph:
 * ● (Common), ◆ (Uncommon), ★ (Rare), ★★ (Double Rare),
 * ★★ silver (Ultra Rare), ★ gold (IR), ★★ gold (SIR), ★★★ gold (Hyper Rare).
 */
export const RaritySymbol: React.FC<RaritySymbolProps> = ({
  rarity = 'common',
  isReverseHolo = false,
  size = 'sm',
  className = ''
}) => {
  const meta = getTcgRarityMeta(rarity);
  const sizeClass =
    size === 'xs'
      ? 'text-[10px] tracking-[-0.08em]'
      : size === 'md'
      ? 'text-sm tracking-[-0.04em]'
      : 'text-xs tracking-[-0.06em]';

  const colorStyle: React.CSSProperties =
    meta.symbolColor === 'gold'
      ? {
          color: '#fde047',
          WebkitTextStroke: '0.45px rgba(113, 63, 18, 0.85)',
          textShadow: '0 0 6px rgba(250,204,21,0.78), 0 1px 2px rgba(0,0,0,0.95)'
        }
      : meta.symbolColor === 'silver'
      ? {
          color: '#f8fafc',
          WebkitTextStroke: '0.45px rgba(30, 41, 59, 0.85)',
          textShadow: '0 0 6px rgba(226,232,240,0.85), 0 1px 2px rgba(0,0,0,0.92)'
        }
      : {
          color: '#0f172a',
          WebkitTextStroke: '0.35px rgba(255,255,255,0.55)',
          textShadow: '0 1px 1px rgba(255,255,255,0.28)'
        };

  return (
    <span
      className={`inline-flex items-center gap-0.5 font-bold leading-none select-none ${sizeClass} ${className}`}
      title={`${meta.enName} (${meta.huName})${isReverseHolo && meta.canReverseHolo ? ' · Reverse Holo' : ''}`}
    >
      <span style={colorStyle}>{meta.symbol}</span>
      {isReverseHolo && meta.canReverseHolo && (
        <span
          className="font-mono-num text-[8px] font-extrabold px-0.5 rounded-sm bg-gradient-to-r from-cyan-300 via-fuchsia-300 to-amber-200 text-slate-950 leading-tight"
          title="Reverse Holo"
        >
          RH
        </span>
      )}
    </span>
  );
};

interface RarityBadgeProps {
  rarity?: TcgRarityId;
  isReverseHolo?: boolean;
  compact?: boolean;
  className?: string;
}

export const RarityBadge: React.FC<RarityBadgeProps> = ({
  rarity = 'common',
  isReverseHolo = false,
  compact = false,
  className = ''
}) => {
  const meta = getTcgRarityMeta(rarity);
  const rh = Boolean(isReverseHolo && meta.canReverseHolo);

  return (
    <span
      className={`inline-flex items-center gap-1 border font-semibold leading-none whitespace-nowrap select-none ${
        compact ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-0.5 text-[11px]'
      } ${className}`}
      style={{
        background: meta.badgeBg,
        borderColor: rh ? '#67e8f9' : meta.badgeBorder,
        color: meta.badgeText,
        boxShadow:
          meta.rank >= 6
            ? '0 0 10px rgba(250,204,21,0.35)'
            : rh
            ? '0 0 8px rgba(103,232,249,0.28)'
            : undefined
      }}
      title={`${meta.enName} (${meta.huName})${rh ? ' · Reverse Holo' : ''} — ${meta.description}`}
    >
      <RaritySymbol rarity={rarity} isReverseHolo={false} size="xs" />
      <span>{compact ? meta.shortLabel : meta.enName}</span>
      {rh && (
        <span className="font-mono-num text-[9px] font-extrabold text-cyan-200">
          RH
        </span>
      )}
    </span>
  );
};

interface RaritySpriteFxProps {
  rarity?: TcgRarityId;
  isReverseHolo?: boolean;
  staticFrame?: boolean;
  layer: 'back' | 'front';
}

/**
 * Lightweight procedural aura / shimmer / sparkle layers around existing sprites
 * so every rarity tier looks progressively more special with ZERO sprite redraws.
 */
export const RaritySpriteFx: React.FC<RaritySpriteFxProps> = ({
  rarity = 'common',
  isReverseHolo = false,
  staticFrame = false,
  layer
}) => {
  const meta = getTcgRarityMeta(rarity);
  const rh = Boolean(isReverseHolo && meta.canReverseHolo);
  const level = meta.fxLevel;

  if (level === 0 && !rh) return null;

  if (layer === 'back') {
    if (level < 2 && !rh) return null;
    const bg =
      rarity === 'hyper_rare'
        ? 'radial-gradient(circle, rgba(254,240,138,0.52) 0%, rgba(245,158,11,0.26) 46%, transparent 74%)'
        : rarity === 'special_illustration_rare'
        ? 'conic-gradient(from 0deg, rgba(254,240,138,0.36), rgba(244,114,182,0.34), rgba(56,189,248,0.34), rgba(52,211,153,0.3), rgba(254,240,138,0.36))'
        : rarity === 'illustration_rare'
        ? 'radial-gradient(circle, rgba(251,191,36,0.42) 0%, rgba(244,114,182,0.22) 48%, transparent 74%)'
        : rarity === 'ultra_rare'
        ? 'radial-gradient(circle, rgba(241,245,249,0.42) 0%, rgba(56,189,248,0.22) 48%, transparent 74%)'
        : rarity === 'double_rare'
        ? 'radial-gradient(circle, rgba(167,139,250,0.4) 0%, rgba(56,189,248,0.18) 50%, transparent 74%)'
        : rh
        ? 'conic-gradient(from 30deg, rgba(56,189,248,0.26), rgba(244,114,182,0.22), rgba(253,224,71,0.24), rgba(56,189,248,0.26))'
        : 'radial-gradient(circle, rgba(125,211,252,0.32) 0%, transparent 72%)';

    return (
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-[-10%] rounded-full z-0 ${
          !staticFrame && (level >= 4 || rh) ? 'rarity-aura-spin' : ''
        }`}
        style={{
          background: bg,
          filter: 'blur(8px)',
          opacity: rarity === 'hyper_rare' ? 0.92 : level >= 4 ? 0.78 : rh ? 0.62 : 0.56
        }}
      />
    );
  }

  // Front subtle holo / sparkle accents
  const showSparkles = level >= 3 || rarity === 'rare' || rh;
  if (!showSparkles) return null;

  const sparkleColor =
    rarity === 'hyper_rare'
      ? '#fef08a'
      : rarity === 'special_illustration_rare'
      ? '#f9a8d4'
      : rarity === 'illustration_rare'
      ? '#fde68a'
      : rarity === 'ultra_rare'
      ? '#f8fafc'
      : rarity === 'double_rare'
      ? '#c4b5fd'
      : '#bae6fd';

  const count = rarity === 'hyper_rare' ? 5 : level >= 4 ? 4 : level === 3 ? 3 : 2;
  const spots = [
    { top: '10%', left: '16%', size: 11, delay: '0s' },
    { top: '18%', right: '14%', size: 9, delay: '0.55s' },
    { bottom: '20%', left: '12%', size: 8, delay: '1.1s' },
    { bottom: '26%', right: '15%', size: 10, delay: '0.35s' },
    { top: '6%', left: '52%', size: 10, delay: '0.85s' }
  ];

  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 overflow-visible">
      {spots.slice(0, count).map((pos, idx) => (
        <span
          key={idx}
          className={`absolute ${staticFrame ? '' : 'rarity-sparkle-twinkle'}`}
          style={{
            top: pos.top,
            left: pos.left,
            right: pos.right,
            bottom: pos.bottom,
            width: pos.size,
            height: pos.size,
            animationDelay: pos.delay,
            color: sparkleColor,
            filter: `drop-shadow(0 0 4px ${sparkleColor})`,
            fontSize: pos.size,
            lineHeight: 1
          }}
        >
          {rarity === 'hyper_rare' ? '✦' : '✧'}
        </span>
      ))}
    </span>
  );
};
