import React from 'react';
import { StatBlock, StatKey } from '../types/game';

interface StatHexChartProps {
  stats: StatBlock;
  maxStat?: number;
  size?: number;
  boostedStat?: StatKey | null;
  loweredStat?: StatKey | null;
  accentColor?: string;
}

const HEX_AXES: { key: StatKey; label: string; angleDeg: number }[] = [
  { key: 'hp', label: 'HP', angleDeg: -90 },
  { key: 'atk', label: 'Tám', angleDeg: -30 },
  { key: 'def', label: 'Véd', angleDeg: 30 },
  { key: 'spd', label: 'Seb', angleDeg: 90 },
  { key: 'spDef', label: 'Sp.Véd', angleDeg: 150 },
  { key: 'spAtk', label: 'Sp.Tám', angleDeg: -150 }
];

function polar(cx: number, cy: number, radius: number, angleDeg: number): [number, number] {
  const rad = (angleDeg * Math.PI) / 180;
  return [cx + Math.cos(rad) * radius, cy + Math.sin(rad) * radius];
}

export const StatHexChart: React.FC<StatHexChartProps> = ({
  stats,
  maxStat = 80,
  size = 196,
  boostedStat = null,
  loweredStat = null,
  accentColor = '#fbbf24'
}) => {
  const cx = 125;
  const cy = 106;
  const maxR = 62;
  const labelR = 80;

  const ringPoints = (ratio: number) =>
    HEX_AXES.map((axis) => {
      const [x, y] = polar(cx, cy, maxR * ratio, axis.angleDeg);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');

  const effectiveMax = Math.max(
    maxStat,
    stats.hp,
    stats.atk,
    stats.def,
    stats.spAtk,
    stats.spDef,
    stats.spd
  );

  const dataCoords = HEX_AXES.map((axis) => {
    const raw = stats[axis.key];
    const ratio = Math.min(1, Math.max(0.14, raw / effectiveMax));
    const [x, y] = polar(cx, cy, maxR * ratio, axis.angleDeg);
    return { key: axis.key, label: axis.label, value: raw, x, y, angleDeg: axis.angleDeg };
  });

  const dataPoints = dataCoords.map((d) => `${d.x.toFixed(1)},${d.y.toFixed(1)}`).join(' ');

  return (
    <svg
      viewBox="0 0 250 212"
      style={{ width: size, height: Math.round((size * 212) / 250) }}
      className="select-none shrink-0"
      role="img"
      aria-label={`Hat alapérték grafikon: HP ${stats.hp}, Támadás ${stats.atk}, Védekezés ${stats.def}, Sp. Támadás ${stats.spAtk}, Sp. Védekezés ${stats.spDef}, Sebesség ${stats.spd}`}
    >
      {/* Concentric hexagon rings */}
      {[1, 0.66, 0.33].map((r) => (
        <polygon
          key={r}
          points={ringPoints(r)}
          fill={r === 1 ? 'rgba(15, 23, 42, 0.72)' : 'none'}
          stroke={r === 1 ? 'rgba(148, 163, 184, 0.45)' : 'rgba(148, 163, 184, 0.2)'}
          strokeWidth={r === 1 ? 1.2 : 0.9}
        />
      ))}

      {/* Radial spokes */}
      {HEX_AXES.map((axis) => {
        const [x, y] = polar(cx, cy, maxR, axis.angleDeg);
        return (
          <line
            key={axis.key}
            x1={cx}
            y1={cy}
            x2={x.toFixed(1)}
            y2={y.toFixed(1)}
            stroke="rgba(148, 163, 184, 0.22)"
            strokeWidth={0.9}
          />
        );
      })}

      {/* Filled stat polygon */}
      <polygon
        points={dataPoints}
        fill="rgba(251, 191, 36, 0.28)"
        stroke={accentColor}
        strokeWidth={2}
        strokeLinejoin="round"
      />

      {/* Vertex dots */}
      {dataCoords.map((d) => (
        <circle
          key={d.key}
          cx={d.x.toFixed(1)}
          cy={d.y.toFixed(1)}
          r={3}
          fill={
            boostedStat === d.key
              ? '#34d399'
              : loweredStat === d.key
              ? '#fb7185'
              : accentColor
          }
          stroke="#0f172a"
          strokeWidth={1}
        />
      ))}

      {/* Outer labels & numbers */}
      {dataCoords.map((d) => {
        const [lx, ly] = polar(cx, cy, labelR, d.angleDeg);
        const anchor =
          d.angleDeg === -90 || d.angleDeg === 90
            ? 'middle'
            : d.angleDeg === -30 || d.angleDeg === 30
            ? 'start'
            : 'end';
        const dyLabel = d.angleDeg === -90 ? -6 : d.angleDeg === 90 ? 4 : -1;
        const labelColor =
          boostedStat === d.key
            ? '#6ee7b7'
            : loweredStat === d.key
            ? '#fda4af'
            : '#cbd5e1';
        return (
          <g key={`lbl-${d.key}`}>
            <text
              x={lx.toFixed(1)}
              y={(ly + dyLabel).toFixed(1)}
              textAnchor={anchor}
              fill={labelColor}
              fontSize="10.5"
              fontWeight="600"
              fontFamily="system-ui, sans-serif"
            >
              {d.label}
            </text>
            <text
              x={lx.toFixed(1)}
              y={(ly + dyLabel + 11.5).toFixed(1)}
              textAnchor={anchor}
              fill="#f8fafc"
              fontSize="11"
              fontWeight="700"
              fontFamily="ui-monospace, SFMono-Regular, monospace"
            >
              {d.value}
            </text>
          </g>
        );
      })}
    </svg>
  );
};
