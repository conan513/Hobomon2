import React from 'react';
import { TYPE_META } from '../data/types';
import { CreatureType } from '../types/game';

interface TypeBadgeProps {
  type: CreatureType;
  size?: 'xs' | 'sm';
  short?: boolean;
  className?: string;
}

export const TypeBadge: React.FC<TypeBadgeProps> = ({
  type,
  size = 'xs',
  short = false,
  className = ''
}) => {
  const meta = TYPE_META[type];
  return (
    <span
      className={`inline-flex items-center justify-center font-pixel font-bold border leading-none whitespace-nowrap select-none ${
        meta.bg
      } ${meta.border} ${meta.text} ${
        size === 'sm' ? 'px-2 py-1 text-[11px]' : 'px-1.5 py-0.5 text-[10px]'
      } ${className}`}
    >
      {short ? meta.short : meta.label}
    </span>
  );
};

interface DualTypeBadgesProps {
  primary: CreatureType;
  secondary?: CreatureType;
  size?: 'xs' | 'sm';
}

export const DualTypeBadges: React.FC<DualTypeBadgesProps> = ({
  primary,
  secondary,
  size = 'xs'
}) => (
  <span className="inline-flex items-center gap-1 flex-wrap">
    <TypeBadge type={primary} size={size} />
    {secondary && secondary !== primary && <TypeBadge type={secondary} size={size} />}
  </span>
);
