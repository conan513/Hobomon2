import React, { useImperativeHandle, useRef } from 'react';
import { SeasonId } from '../utils/timeOfDay';

interface CourtyardSouthFenceProps {
  season: SeasonId;
}

export interface CourtyardSouthFenceHandle {
  /**
   * Updates GPU-accelerated horizontal foreground parallax transforms in real time.
   * @param txDeltaPct Camera X offset relative to gate-centered position (in stage % units, negative = camera moved right)
   */
  setParallax: (txDeltaPct: number) => void;
}

// Exact weathered ash-grey metal palette sampled from the real playground fence
const IRON_BASE = '#79838a';
const IRON_LIGHT = '#8e969b';
const IRON_MID = '#717b83';
const IRON_DARK = '#596168';
const IRON_BACK = '#444b52';
const IRON_BACK_DEEP = '#363c42';
const INK = '#2a3036';

// Matches 27-col panel_courtyard grid (2307px wide): central gate open at cols 12-13 (x = 1025..1196)
const GATE_LEFT_X = 1014;
const GATE_RIGHT_X = 1208;
export const COURTYARD_GATE_CENTER_X = (GATE_LEFT_X + GATE_RIGHT_X) / 2; // 1111
export const COURTYARD_WORLD_W = 2307;

const SVG_H = 112;
const SIDE_BLEED = 220; // Extra horizontal fence run beyond viewport edges so parallax never exposes a gap
const BOTTOM_BLEED = 18; // Extra bottom bleed so subtle vertical parallax never floats above bottom edge
const VIEW_X = -SIDE_BLEED;
const VIEW_W = COURTYARD_WORLD_W + SIDE_BLEED * 2; // 2747
const VIEW_H = SVG_H + BOTTOM_BLEED; // 130
const GATE_CENTER_PCT = (COURTYARD_GATE_CENTER_X / COURTYARD_WORLD_W) * 100;

function buildPickets(xStart: number, xEnd: number, step = 34): number[] {
  const xs: number[] = [];
  for (let x = xStart + 26; x < xEnd - 18; x += step) {
    xs.push(x);
  }
  return xs;
}

const LEFT_POSTS = [-204, 16, 344, 676, GATE_LEFT_X];
const RIGHT_POSTS = [GATE_RIGHT_X, 1572, 1936, 2291, 2511];
const LEFT_PICKETS = buildPickets(-SIDE_BLEED, GATE_LEFT_X, 34);
const RIGHT_PICKETS = buildPickets(GATE_RIGHT_X, COURTYARD_WORLD_W + SIDE_BLEED, 34);

/**
 * Soft cast shadow layer sitting on the concrete slab just behind the fence.
 * Drifts at a much slower parallax rate than the iron bars so the fence visibly rises above the pavement.
 */
const ShadowSpan: React.FC<{
  x0: number;
  x1: number;
  pickets: number[];
  posts: number[];
}> = ({ x0, x1, pickets, posts }) => (
  <g>
    {/* Soft horizontal shadow cast by the top steel rail */}
    <rect x={x0} y={58} width={x1 - x0} height={11} rx={3} fill="url(#csf-rail-shadow)" />
    {/* Soft vertical picket shadows angled subtly onto the concrete */}
    {pickets.map((px) => {
      if (posts.some((postX) => Math.abs(postX - px) < 18)) return null;
      return (
        <path
          key={`sh-pk-${px}`}
          d={`M ${px - 4.5} 34 L ${px + 4.5} 34 L ${px + 7.5} ${VIEW_H} L ${px - 1.5} ${VIEW_H} Z`}
          fill="#0f172a"
          opacity="0.16"
        />
      );
    })}
    {/* Deeper shadows beneath thick gate & span posts */}
    {posts.map((postX) => (
      <path
        key={`sh-post-${postX}`}
        d={`M ${postX - 8} 20 L ${postX + 8} 20 L ${postX + 13} ${VIEW_H} L ${postX - 4} ${VIEW_H} Z`}
        fill="#0f172a"
        opacity="0.24"
      />
    ))}
  </g>
);

/**
 * 3D extruded rear iron face for the horizontal rail & square posts.
 * Shifts opposite to camera pan so players literally see each post's side wall as they walk past it.
 */
const PostAndRailBackSpan: React.FC<{
  x0: number;
  x1: number;
  posts: number[];
}> = ({ x0, x1, posts }) => (
  <g>
    {/* Rear bevel thickness of the upper horizontal rail */}
    <rect
      x={x0}
      y={45}
      width={x1 - x0}
      height={10.5}
      fill={IRON_BACK}
      stroke={INK}
      strokeWidth="1.6"
    />
    {/* Subtle secondary lower brace bar behind the front pickets for authentic wrought-iron depth */}
    <rect
      x={x0}
      y={82}
      width={x1 - x0}
      height={6.5}
      fill={IRON_BACK_DEEP}
      stroke={INK}
      strokeWidth="1.5"
      opacity="0.88"
    />
    {/* Rear 3D faces of square posts & ball finials */}
    {posts.map((postX) => (
      <g key={`bp-${postX}`}>
        <rect
          x={postX - 6.2}
          y={28}
          width={12.4}
          height={VIEW_H - 28}
          fill={IRON_BACK}
          stroke={INK}
          strokeWidth="1.8"
        />
        <rect
          x={postX - 8.2}
          y={26}
          width={16.4}
          height={4.2}
          rx={1.4}
          fill={IRON_BACK_DEEP}
          stroke={INK}
          strokeWidth="1.5"
        />
        <circle
          cx={postX}
          cy={18}
          r={7.8}
          fill={IRON_BACK}
          stroke={INK}
          strokeWidth="1.7"
        />
      </g>
    ))}
  </g>
);

/**
 * Subtle 3D extruded side depth for the slimmer flat-iron pickets (less deep than square posts).
 */
const PicketBackSpan: React.FC<{
  pickets: number[];
  posts: number[];
}> = ({ pickets, posts }) => (
  <g>
    {pickets.map((px, i) => {
      if (posts.some((postX) => Math.abs(postX - px) < 18)) return null;
      const tipJitter = (i % 3) * 0.4;
      return (
        <g key={`bpk-${px}`}>
          <rect
            x={px - 3.4}
            y={39}
            width={6.8}
            height={VIEW_H - 39}
            fill={IRON_BACK_DEEP}
            stroke={INK}
            strokeWidth="1.4"
          />
          <path
            d={`M ${px - 2.8} 41 L ${px - 2.8} 35 L ${px - 6.1} 31.2 L ${px} ${16.7 + tipJitter} L ${px + 6.1} 31.2 L ${px + 2.8} 35 L ${px + 2.8} 41 Z`}
            fill={IRON_BACK_DEEP}
            stroke={INK}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </g>
      );
    })}
  </g>
);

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
              height={VIEW_H - 39}
              fill={IRON_BASE}
              stroke={INK}
              strokeWidth="1.9"
            />
            {/* Lit left inner edge */}
            <rect x={px - 2.1} y={40} width={1.8} height={VIEW_H - 40} fill={IRON_LIGHT} opacity="0.85" />
            {/* Shaded right inner edge */}
            <rect x={px + 0.9} y={40} width={1.7} height={VIEW_H - 40} fill={IRON_DARK} opacity="0.65" />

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
            height={VIEW_H - 28}
            fill={IRON_BASE}
            stroke={INK}
            strokeWidth="2.0"
          />
          <rect x={postX - 4.4} y={29} width={3.2} height={VIEW_H - 29} fill={IRON_LIGHT} opacity="0.82" />
          <rect x={postX + 2.0} y={29} width={3.1} height={VIEW_H - 29} fill={IRON_DARK} opacity="0.65" />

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
 * Foreground pointed-picket iron fence framing the bottom edge of `panel_courtyard`,
 * with layered 2.5D parallax depth:
 * - Soft ground cast shadow anchored closer to the concrete plane (0.055x parallax)
 * - 3D extruded side depth on square posts, rails & pickets revealing thickness as you pass
 * - Main foreground iron fence moving faster than the plaza (0.19x parallax), anchored pixel-exact at the central gate
 */
export const CourtyardSouthFence = React.forwardRef<
  CourtyardSouthFenceHandle,
  CourtyardSouthFenceProps
>(({ season }, ref) => {
  const isWinter = season === 'winter';
  const shadowRef = useRef<HTMLDivElement | null>(null);
  const fenceFrontRef = useRef<HTMLDivElement | null>(null);
  const postDepthRef = useRef<SVGGElement | null>(null);
  const picketDepthRef = useRef<SVGGElement | null>(null);

  useImperativeHandle(
    ref,
    () => ({
      setParallax(txDeltaPct: number) {
        // Positive when camera is to the right of the gate (reveals right 3D side faces)
        const panNorm = Math.max(-1, Math.min(1, -txDeltaPct / 20));

        // 1. Ground shadow drifts gently near the concrete plane
        const shadowEl = shadowRef.current;
        if (shadowEl) {
          const shadowShiftPct = txDeltaPct * 0.055;
          shadowEl.style.transform = `translate3d(${shadowShiftPct.toFixed(3)}%, 0, 0)`;
        }

        // 2. Main foreground fence glides faster than the ground, creating crisp parallax separation
        const frontEl = fenceFrontRef.current;
        if (frontEl) {
          const frontShiftPct = txDeltaPct * 0.19;
          frontEl.style.transform = `translate3d(${frontShiftPct.toFixed(3)}%, 0, 0)`;
        }

        // 3. True 3D thickness reveal on posts/rails (~2x deeper than flat iron pickets)
        const postExtrudeX = panNorm * 5.6;
        if (postDepthRef.current) {
          postDepthRef.current.setAttribute(
            'transform',
            `translate(${postExtrudeX.toFixed(2)}, 2.0)`
          );
        }

        const picketExtrudeX = panNorm * 2.4;
        if (picketDepthRef.current) {
          picketDepthRef.current.setAttribute(
            'transform',
            `translate(${picketExtrudeX.toFixed(2)}, 1.3)`
          );
        }
      }
    }),
    []
  );

  const outerContainerStyle: React.CSSProperties = {
    height: `${(SVG_H / 768) * 100}%`,
    willChange: 'transform',
    transformOrigin: `${GATE_CENTER_PCT.toFixed(3)}% bottom`
  };

  const overhangStyle: React.CSSProperties = {
    left: `-${((SIDE_BLEED / COURTYARD_WORLD_W) * 100).toFixed(4)}%`,
    width: `${((VIEW_W / COURTYARD_WORLD_W) * 100).toFixed(4)}%`,
    bottom: `-${((BOTTOM_BLEED / SVG_H) * 100).toFixed(4)}%`,
    height: `${((VIEW_H / SVG_H) * 100).toFixed(4)}%`
  };

  return (
    <>
      {/* Layer 0: Soft fence shadow anchored to the concrete plaza (slower parallax) */}
      <div
        ref={shadowRef}
        className="absolute inset-x-0 bottom-0 pointer-events-none select-none"
        style={{
          ...outerContainerStyle,
          zIndex: 705
        }}
        aria-hidden="true"
      >
        <div className="absolute" style={overhangStyle}>
          <svg
            viewBox={`${VIEW_X} 0 ${VIEW_W} ${VIEW_H}`}
            preserveAspectRatio="none"
            className="w-full h-full block"
          >
            <defs>
              <linearGradient id="csf-rail-shadow" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0f172a" stopOpacity="0" />
                <stop offset="45%" stopColor="#0f172a" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
              </linearGradient>
            </defs>
            <ShadowSpan
              x0={VIEW_X}
              x1={GATE_LEFT_X}
              pickets={LEFT_PICKETS}
              posts={LEFT_POSTS}
            />
            <ShadowSpan
              x0={GATE_RIGHT_X}
              x1={COURTYARD_WORLD_W + SIDE_BLEED}
              pickets={RIGHT_PICKETS}
              posts={RIGHT_POSTS}
            />
          </svg>
        </div>
      </div>

      {/* Layer 1 + 2: 3D extruded rear iron faces + main foreground wrought-iron fence */}
      <div
        ref={fenceFrontRef}
        className="absolute inset-x-0 bottom-0 pointer-events-none select-none"
        style={{
          ...outerContainerStyle,
          zIndex: 720,
          filter: 'drop-shadow(0 -2px 3px rgba(15, 23, 42, 0.28))'
        }}
        aria-hidden="true"
      >
        <div className="absolute" style={overhangStyle}>
          <svg
            viewBox={`${VIEW_X} 0 ${VIEW_W} ${VIEW_H}`}
            preserveAspectRatio="none"
            className="w-full h-full block"
          >
            {/* 3D rear depth faces of thin flat-iron pickets */}
            <g ref={picketDepthRef} transform="translate(0, 1.3)">
              <PicketBackSpan pickets={LEFT_PICKETS} posts={LEFT_POSTS} />
              <PicketBackSpan pickets={RIGHT_PICKETS} posts={RIGHT_POSTS} />
            </g>

            {/* 3D rear depth faces of thicker square posts, ball finials & horizontal rails */}
            <g ref={postDepthRef} transform="translate(0, 2.0)">
              <PostAndRailBackSpan
                x0={VIEW_X}
                x1={GATE_LEFT_X}
                posts={LEFT_POSTS}
              />
              <PostAndRailBackSpan
                x0={GATE_RIGHT_X}
                x1={COURTYARD_WORLD_W + SIDE_BLEED}
                posts={RIGHT_POSTS}
              />
            </g>

            {/* Crisp front iron fence plane */}
            <FenceSpan
              x0={VIEW_X}
              x1={GATE_LEFT_X}
              pickets={LEFT_PICKETS}
              posts={LEFT_POSTS}
              isWinter={isWinter}
            />
            <FenceSpan
              x0={GATE_RIGHT_X}
              x1={COURTYARD_WORLD_W + SIDE_BLEED}
              pickets={RIGHT_PICKETS}
              posts={RIGHT_POSTS}
              isWinter={isWinter}
            />
          </svg>
        </div>
      </div>
    </>
  );
});

CourtyardSouthFence.displayName = 'CourtyardSouthFence';
