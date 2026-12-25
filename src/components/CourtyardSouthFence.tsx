import React from 'react';
import { SeasonId } from '../utils/timeOfDay';

interface CourtyardSouthFenceProps {
  season: SeasonId;
}

// Exact weathered ash-grey metal palette sampled from the real playground fence
const IRON_BASE = '#79838a';
const IRON_LIGHT = '#8e969b';
const IRON_MID = '#717b83';
const IRON_DARK = '#596168';
const INK = '#2a3036';

// Matches 27-col panel_courtyard grid (2307px wide): central gate open at cols 12-13 (x = 1025..1196)
const GATE_LEFT_X = 1014;
const GATE_RIGHT_X = 1208;
const WORLD_W = 2307;
const SVG_H = 112;

function buildPickets(xStart: number, xEnd: number, step = 36): number[] {
  const xs: number[] = [];
  for (let x = xStart + 26; x < xEnd - 18; x += step) {
    xs.push(x);
  }
  return xs;
}

const LEFT_POSTS = [16, 344, 676, GATE_LEFT_X];
const RIGHT_POSTS = [GATE_RIGHT_X, 1572, 1936, 2291];
const LEFT_PICKETS = buildPickets(16, GATE_LEFT_X, 34);
const RIGHT_PICKETS = buildPickets(GATE_RIGHT_X, 2291, 34);

const FenceSpan: React.FC<{
  x0: number;
  x1: number;
  pickets: number[];
  posts: number[];
  isWinter: boolean;
}> = ({ x0, x1, pickets, posts, isWinter }) => {
  const spanW = x1 - x0;
  return (
    <g>
      {/* Slim airy vertical bars with flared diamond/spade spearhead finials */}
      {pickets.map((px, i) => {
        const isNearPost = posts.some((postX) => Math.abs(postX - px) < 18);
        if (isNearPost) return null;
        const tipJitter = (i % 3) * 0.4; // tiny organic hand-drawn variation
        return (
          <g key={`pk-${px}`}>
            {/* Slender shaft */}
            <rect
              x={px - 3.4}
              y={39}
              width={6.8}
              height={SVG_H - 39}
              fill={IRON_BASE}
              stroke={INK}
              strokeWidth="1.9"
            />
            {/* Lit left inner edge */}
            <rect x={px - 2.1} y={40} width={1.8} height={SVG_H - 40} fill={IRON_LIGHT} opacity="0.85" />
            {/* Shaded right inner edge */}
            <rect x={px + 0.9} y={40} width={1.7} height={SVG_H - 40} fill={IRON_DARK} opacity="0.65" />

            {/* Flared diamond spearhead finial matching playground fence */}
            <path
              d={`M ${px - 2.8} 41 L ${px - 2.8} 35 L ${px - 6.3} 31.2 L ${px} ${16.5 + tipJitter} L ${px + 6.3} 31.2 L ${px + 2.8} 35 L ${px + 2.8} 41 Z`}
              fill={IRON_BASE}
              stroke={INK}
              strokeWidth="1.9"
              strokeLinejoin="round"
            />
            {/* Subtle highlight facet on left half of spearhead */}
            <path
              d={`M ${px - 4.2} 31 L ${px - 0.5} ${19.5 + tipJitter} L ${px - 0.5} 34 Z`}
              fill={IRON_LIGHT}
              opacity="0.72"
            />
            {/* Soft shadow facet on right half of spearhead */}
            <path
              d={`M ${px + 0.6} ${19.5 + tipJitter} L ${px + 4.2} 31 L ${px + 0.6} 34 Z`}
              fill={IRON_DARK}
              opacity="0.52"
            />
            {/* Collar bump beneath spearhead */}
            <rect
              x={px - 4.6}
              y={36}
              width={9.2}
              height={3}
              rx={1}
              fill={IRON_MID}
              stroke={INK}
              strokeWidth="1.5"
            />
          </g>
        );
      })}

      {/* Sleek upper horizontal steel rail (exact proportion of playground fence) */}
      <g>
        <rect
          x={x0}
          y={45}
          width={spanW}
          height={9.5}
          fill={IRON_BASE}
          stroke={INK}
          strokeWidth="2.0"
        />
        <rect x={x0 + 1} y={46.5} width={spanW - 2} height={2.5} fill={IRON_LIGHT} opacity="0.88" />
        <rect x={x0 + 1} y={51.5} width={spanW - 2} height={2.2} fill={IRON_DARK} opacity="0.62" />
        {/* Subtle painted weathering / rust speckles along the rail */}
        {pickets
          .filter((_, idx) => idx % 4 === 1)
          .map((wx) => (
            <rect
              key={`w-${wx}`}
              x={wx + 8}
              y={47.5}
              width={10}
              height={3.2}
              fill="#625e59"
              opacity="0.28"
            />
          ))}
      </g>

      {/* Slender square posts with molded neck collar + round ball finial */}
      {posts.map((postX) => (
        <g key={`post-${postX}`}>
          {/* Post shaft */}
          <rect
            x={postX - 6.2}
            y={28}
            width={12.4}
            height={SVG_H - 28}
            fill={IRON_BASE}
            stroke={INK}
            strokeWidth="2.0"
          />
          <rect x={postX - 4.4} y={29} width={3.2} height={SVG_H - 29} fill={IRON_LIGHT} opacity="0.82" />
          <rect x={postX + 2.0} y={29} width={3.1} height={SVG_H - 29} fill={IRON_DARK} opacity="0.65" />

          {/* Lower collar ring right below sphere */}
          <rect
            x={postX - 8.2}
            y={26}
            width={16.4}
            height={4.2}
            rx={1.4}
            fill={IRON_MID}
            stroke={INK}
            strokeWidth="1.8"
          />
          <rect x={postX - 6.6} y={27} width={10} height={1.2} fill={IRON_LIGHT} opacity="0.7" />

          {/* Round ball finial on top of post (exact match to playground fence) */}
          <circle
            cx={postX}
            cy={18}
            r={7.8}
            fill={IRON_BASE}
            stroke={INK}
            strokeWidth="2.0"
          />
          {/* Subtle sphere shading crescent & soft specular */}
          <path
            d={`M ${postX + 1.2} 11.4 A 7 7 0 0 1 ${postX + 6.4} 22.2 A 6.6 6.6 0 0 1 ${postX - 5.2} 22.8 A 6.2 6.2 0 0 0 ${postX + 1.2} 11.4 Z`}
            fill={IRON_DARK}
            opacity="0.45"
          />
          <ellipse cx={postX - 2.6} cy={15.2} rx={2.5} ry={1.8} fill={IRON_LIGHT} opacity="0.92" />
        </g>
      ))}

      {/* Subtle winter snow ridge along top horizontal rail & ball finials */}
      {isWinter && (
        <g opacity="0.92">
          <path
            d={`M ${x0 + 6} 45 Q ${x0 + spanW * 0.25} 39 ${x0 + spanW * 0.5} 44 Q ${x0 + spanW * 0.78} 39 ${x1 - 6} 45 Z`}
            fill="#e8f1fb"
            stroke="#5a6b80"
            strokeWidth="1.3"
          />
          {posts.map((postX) => (
            <path
              key={`snow-${postX}`}
              d={`M ${postX - 7.5} 15 Q ${postX} 7 ${postX + 7.5} 15 Z`}
              fill="#f1f6fc"
              stroke="#5a6b80"
              strokeWidth="1.2"
            />
          ))}
        </g>
      )}
    </g>
  );
};

/**
 * Foreground pointed-picket iron fence tops framing the bottom edge of `panel_courtyard`.
 * Visual 1:1 twin of `panel_playground_wide.jpg`'s north gate fence, leaving ONLY the
 * central gap (cols 12-13) open to walk straight down onto the playground.
 */
export const CourtyardSouthFence: React.FC<CourtyardSouthFenceProps> = ({ season }) => {
  const isWinter = season === 'winter';
  return (
    <div
      className="absolute inset-x-0 bottom-0 pointer-events-none select-none"
      style={{
        height: `${(SVG_H / 768) * 100}%`,
        zIndex: 720
      }}
      aria-hidden="true"
    >
      <svg
        viewBox={`0 0 ${WORLD_W} ${SVG_H}`}
        preserveAspectRatio="none"
        className="w-full h-full block"
      >
        <FenceSpan
          x0={0}
          x1={GATE_LEFT_X}
          pickets={LEFT_PICKETS}
          posts={LEFT_POSTS}
          isWinter={isWinter}
        />
        <FenceSpan
          x0={GATE_RIGHT_X}
          x1={WORLD_W}
          pickets={RIGHT_PICKETS}
          posts={RIGHT_POSTS}
          isWinter={isWinter}
        />
      </svg>
    </div>
  );
};
