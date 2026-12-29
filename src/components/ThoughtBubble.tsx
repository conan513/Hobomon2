import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

export interface TypewriterOptions {
  /** Base delay per character in milliseconds (default: 22ms). */
  speedMs?: number;
  /** Delay before the first letter appears, synced to bubble pop (default: 180ms). */
  startDelayMs?: number;
  /** Skip animation and show full text immediately. */
  instant?: boolean;
  /** Called once all characters finish rendering. */
  onComplete?: () => void;
}

export interface TypewriterState {
  visibleText: string;
  isComplete: boolean;
  completeNow: () => void;
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function getPunctuationPause(ch: string, nextCh: string | undefined): number {
  if (ch === '…') return 170;
  if (ch === '.' || ch === '!' || ch === '?') {
    // Don't pause inside repeated punctuation like "!!" or "?!"
    if (nextCh === '.' || nextCh === '!' || nextCh === '?' || nextCh === '”' || nextCh === '"') {
      return 0;
    }
    return 145;
  }
  if (ch === ',' || ch === ';' || ch === ':' || ch === '—') return 65;
  return 0;
}

/**
 * Character-by-character typewriter hook safe for Hungarian accented characters & typographic quotes.
 */
export function useTypewriterText(
  text: string,
  options: TypewriterOptions = {}
): TypewriterState {
  const { speedMs = 22, startDelayMs = 180, instant = false, onComplete } = options;
  const chars = useMemo(() => Array.from(text), [text]);
  const shouldSkip = instant || chars.length === 0 || prefersReducedMotion();

  const [count, setCount] = useState<number>(() => (shouldSkip ? chars.length : 0));
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const completedForTextRef = useRef<string | null>(null);

  useEffect(() => {
    completedForTextRef.current = null;
    if (shouldSkip) {
      setCount(chars.length);
      return;
    }
    setCount(0);
  }, [text, shouldSkip, chars.length]);

  useEffect(() => {
    if (shouldSkip) {
      if (completedForTextRef.current !== text) {
        completedForTextRef.current = text;
        onCompleteRef.current?.();
      }
      return;
    }
    if (count >= chars.length) {
      if (completedForTextRef.current !== text) {
        completedForTextRef.current = text;
        onCompleteRef.current?.();
      }
      return;
    }

    const delay =
      count === 0
        ? startDelayMs
        : speedMs + getPunctuationPause(chars[count - 1], chars[count]);

    const timer = window.setTimeout(() => {
      setCount((c) => Math.min(chars.length, c + 1));
    }, delay);

    return () => window.clearTimeout(timer);
  }, [count, chars, speedMs, startDelayMs, shouldSkip, text]);

  const completeNow = useCallback(() => {
    setCount(chars.length);
  }, [chars.length]);

  const visibleText = useMemo(
    () => (count >= chars.length ? text : chars.slice(0, count).join('')),
    [count, chars, text]
  );

  return {
    visibleText,
    isComplete: count >= chars.length,
    completeNow
  };
}

export interface TypewriterTextProps {
  text: string;
  speedMs?: number;
  startDelayMs?: number;
  instant?: boolean;
  cursorClassName?: string;
  className?: string;
  onComplete?: () => void;
  /** Expose imperative skip handler via ref if parent handles click/Enter. */
  skipRef?: React.MutableRefObject<(() => boolean) | null>;
}

/**
 * Reserves exact final text height/width with an invisible mirror so the container never jitters while typing.
 */
export const TypewriterText: React.FC<TypewriterTextProps> = ({
  text,
  speedMs = 20,
  startDelayMs = 60,
  instant = false,
  cursorClassName = 'bg-slate-800',
  className = '',
  onComplete,
  skipRef
}) => {
  const { visibleText, isComplete, completeNow } = useTypewriterText(text, {
    speedMs,
    startDelayMs,
    instant,
    onComplete
  });

  useEffect(() => {
    if (!skipRef) return;
    skipRef.current = () => {
      if (!isComplete) {
        completeNow();
        return true;
      }
      return false;
    };
    return () => {
      skipRef.current = null;
    };
  }, [skipRef, isComplete, completeNow]);

  return (
    <span className={`relative inline-block w-full ${className}`}>
      <span aria-hidden="true" className="invisible select-none block whitespace-pre-wrap">
        {text}
      </span>
      <span className="absolute inset-0 block whitespace-pre-wrap">
        <span>{visibleText}</span>
        {!isComplete && (
          <span
            aria-hidden="true"
            className={`inline-block w-[0.42em] h-[0.95em] ml-[2px] align-[-0.1em] rounded-[1px] animate-thought-cursor ${cursorClassName}`}
          />
        )}
      </span>
      <span className="sr-only">{text}</span>
    </span>
  );
};

export type BubbleVariant = 'thought' | 'speech';
export type BubbleTailDirection =
  | 'bottom'
  | 'bottom-left'
  | 'bottom-right'
  | 'left'
  | 'right'
  | 'none';
export type BubbleSize = 'compact' | 'narration';

export interface ThoughtBubbleProps {
  text: string;
  variant?: BubbleVariant;
  tailDirection?: BubbleTailDirection;
  size?: BubbleSize;
  speakerLabel?: string;
  contextLabel?: string;
  accentColor?: 'ink' | 'amber' | 'rose' | 'emerald';
  speedMs?: number;
  startDelayMs?: number;
  instant?: boolean;
  interactive?: boolean;
  /** Keep optional children visible even before typing finishes (otherwise they animate in smoothly on finish). */
  alwaysShowChildren?: boolean;
  /** Show subtle float bob after popping open. */
  floatIdle?: boolean;
  className?: string;
  tailRef?: React.RefObject<HTMLDivElement | null>;
  onComplete?: () => void;
  onClick?: () => void;
  /** Returns true if typing was skipped, false if text was already complete. */
  skipRef?: React.MutableRefObject<(() => boolean) | null>;
  ariaLabel?: string;
  children?: React.ReactNode;
}

const ACCENT_STYLES: Record<
  NonNullable<ThoughtBubbleProps['accentColor']>,
  { border: string; shadow: string; speaker: string; cursor: string; tailBorder: string }
> = {
  ink: {
    border: 'border-slate-950',
    shadow: '4px 4px 0 #0f172a',
    speaker: 'text-red-800',
    cursor: 'bg-slate-900',
    tailBorder: 'border-slate-950'
  },
  amber: {
    border: 'border-amber-600',
    shadow: '4px 4px 0 #0f172a',
    speaker: 'text-amber-800',
    cursor: 'bg-amber-700',
    tailBorder: 'border-amber-600'
  },
  rose: {
    border: 'border-rose-700',
    shadow: '4px 4px 0 #0f172a',
    speaker: 'text-rose-800',
    cursor: 'bg-rose-700',
    tailBorder: 'border-rose-700'
  },
  emerald: {
    border: 'border-emerald-700',
    shadow: '4px 4px 0 #0f172a',
    speaker: 'text-emerald-800',
    cursor: 'bg-emerald-700',
    tailBorder: 'border-emerald-700'
  }
};

function getTransformOrigin(dir: BubbleTailDirection): string {
  switch (dir) {
    case 'bottom-left':
      return '16% 100%';
    case 'bottom-right':
      return '84% 100%';
    case 'left':
      return '0% 72%';
    case 'right':
      return '100% 72%';
    case 'bottom':
    default:
      return '50% 100%';
  }
}

/**
 * Dynamic comic-book thought/speech bubble popping from the character's head with staggered tail dots
 * and smooth letter-by-letter animation.
 */
export const ThoughtBubble: React.FC<ThoughtBubbleProps> = ({
  text,
  variant = 'thought',
  tailDirection = 'bottom',
  size = 'compact',
  speakerLabel,
  contextLabel,
  accentColor = 'ink',
  speedMs,
  startDelayMs,
  instant = false,
  interactive = false,
  alwaysShowChildren = false,
  floatIdle = true,
  className = '',
  tailRef,
  onComplete,
  onClick,
  skipRef,
  ariaLabel,
  children
}) => {
  const effectiveSpeed = speedMs ?? (size === 'narration' ? 18 : 24);
  const effectiveDelay = startDelayMs ?? (variant === 'thought' ? 210 : 120);
  const accent = ACCENT_STYLES[accentColor];

  const { visibleText, isComplete, completeNow } = useTypewriterText(text, {
    speedMs: effectiveSpeed,
    startDelayMs: effectiveDelay,
    instant,
    onComplete
  });

  useEffect(() => {
    if (!skipRef) return;
    skipRef.current = () => {
      if (!isComplete) {
        completeNow();
        return true;
      }
      return false;
    };
    return () => {
      skipRef.current = null;
    };
  }, [skipRef, isComplete, completeNow]);

  const handleSurfaceClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement | null;
    if (
      target &&
      target.closest('input, textarea, select, label, a, form, button')
    ) {
      return;
    }
    if (!isComplete) {
      e.stopPropagation();
      completeNow();
      return;
    }
    onClick?.();
  };

  const cloudRadiusClass =
    variant === 'thought'
      ? size === 'narration'
        ? 'rounded-[30px]'
        : 'rounded-[24px]'
      : size === 'narration'
      ? 'rounded-[18px]'
      : 'rounded-[14px]';

  const sizeClass =
    size === 'narration'
      ? 'px-5 sm:px-6 py-4 text-base sm:text-[19.5px] leading-relaxed'
      : 'px-4 py-2.5 text-xs sm:text-sm leading-snug';

  const dotShadow = (px: number) => `${px}px ${px}px 0 #0f172a`;

  const renderTail = () => {
    if (tailDirection === 'none') return null;

    if (variant === 'speech') {
      const alignClass =
        tailDirection === 'bottom-left'
          ? 'left-6'
          : tailDirection === 'bottom-right'
          ? 'right-6'
          : 'left-1/2 -translate-x-1/2';
      return (
        <div
          ref={tailRef}
          aria-hidden="true"
          className={`absolute -bottom-[10px] ${alignClass} w-4 h-4 bg-[#fffdf4] border-r-[2.5px] border-b-[2.5px] ${accent.tailBorder} rotate-45 pointer-events-none`}
          style={{ boxShadow: '2.5px 2.5px 0 #0f172a' }}
        />
      );
    }

    // Thought bubble: 3 staggered comic circles popping from the character's head into the cloud
    if (tailDirection === 'bottom-left') {
      return (
        <div
          ref={tailRef}
          aria-hidden="true"
          className="relative flex flex-col items-start pl-6 -mt-1.5 pointer-events-none"
        >
          <span
            className={`w-4 h-4 rounded-full bg-[#fffdf4] border-[2.5px] ${accent.tailBorder} animate-thought-dot-3`}
            style={{ boxShadow: dotShadow(2) }}
          />
          <span
            className={`w-2.5 h-2.5 rounded-full bg-[#fffdf4] border-[2px] ${accent.tailBorder} -ml-3.5 mt-1 animate-thought-dot-2`}
            style={{ boxShadow: dotShadow(1.5) }}
          />
          <span
            className={`w-1.5 h-1.5 rounded-full bg-[#fffdf4] border-[1.5px] ${accent.tailBorder} -ml-6 mt-1 animate-thought-dot-1`}
            style={{ boxShadow: dotShadow(1) }}
          />
        </div>
      );
    }

    if (tailDirection === 'bottom-right') {
      return (
        <div
          ref={tailRef}
          aria-hidden="true"
          className="relative flex flex-col items-end pr-6 -mt-1.5 pointer-events-none"
        >
          <span
            className={`w-4 h-4 rounded-full bg-[#fffdf4] border-[2.5px] ${accent.tailBorder} animate-thought-dot-3`}
            style={{ boxShadow: dotShadow(2) }}
          />
          <span
            className={`w-2.5 h-2.5 rounded-full bg-[#fffdf4] border-[2px] ${accent.tailBorder} -mr-3.5 mt-1 animate-thought-dot-2`}
            style={{ boxShadow: dotShadow(1.5) }}
          />
          <span
            className={`w-1.5 h-1.5 rounded-full bg-[#fffdf4] border-[1.5px] ${accent.tailBorder} -mr-6 mt-1 animate-thought-dot-1`}
            style={{ boxShadow: dotShadow(1) }}
          />
        </div>
      );
    }

    if (tailDirection === 'left') {
      return (
        <div
          ref={tailRef}
          aria-hidden="true"
          className="absolute -left-11 bottom-6 flex flex-row-reverse items-end gap-1.5 pointer-events-none"
        >
          <span
            className={`w-4 h-4 rounded-full bg-[#fffdf4] border-[2.5px] ${accent.tailBorder} animate-thought-dot-3`}
            style={{ boxShadow: dotShadow(2) }}
          />
          <span
            className={`w-2.5 h-2.5 rounded-full bg-[#fffdf4] border-[2px] ${accent.tailBorder} translate-y-2 animate-thought-dot-2`}
            style={{ boxShadow: dotShadow(1.5) }}
          />
          <span
            className={`w-1.5 h-1.5 rounded-full bg-[#fffdf4] border-[1.5px] ${accent.tailBorder} translate-y-4 animate-thought-dot-1`}
            style={{ boxShadow: dotShadow(1) }}
          />
        </div>
      );
    }

    if (tailDirection === 'right') {
      return (
        <div
          ref={tailRef}
          aria-hidden="true"
          className="absolute -right-11 bottom-6 flex items-end gap-1.5 pointer-events-none"
        >
          <span
            className={`w-4 h-4 rounded-full bg-[#fffdf4] border-[2.5px] ${accent.tailBorder} animate-thought-dot-3`}
            style={{ boxShadow: dotShadow(2) }}
          />
          <span
            className={`w-2.5 h-2.5 rounded-full bg-[#fffdf4] border-[2px] ${accent.tailBorder} translate-y-2 animate-thought-dot-2`}
            style={{ boxShadow: dotShadow(1.5) }}
          />
          <span
            className={`w-1.5 h-1.5 rounded-full bg-[#fffdf4] border-[1.5px] ${accent.tailBorder} translate-y-4 animate-thought-dot-1`}
            style={{ boxShadow: dotShadow(1) }}
          />
        </div>
      );
    }

    // Default: bottom center
    return (
      <div
        ref={tailRef}
        aria-hidden="true"
        className="flex flex-col items-center -mt-1 pointer-events-none"
      >
        <span
          className={`w-3.5 h-3.5 rounded-full bg-[#fffdf4] border-[2.5px] ${accent.tailBorder} -translate-x-0.5 animate-thought-dot-3`}
          style={{ boxShadow: dotShadow(2) }}
        />
        <span
          className={`w-2.5 h-2.5 rounded-full bg-[#fffdf4] border-[2px] ${accent.tailBorder} mt-0.5 -translate-x-2 animate-thought-dot-2`}
          style={{ boxShadow: dotShadow(1.5) }}
        />
        <span
          className={`w-1.5 h-1.5 rounded-full bg-[#fffdf4] border-[1.5px] ${accent.tailBorder} mt-0.5 -translate-x-3 animate-thought-dot-1`}
          style={{ boxShadow: dotShadow(1) }}
        />
      </div>
    );
  };

  const hasChildren = Boolean(children);
  const showChildren = hasChildren && (alwaysShowChildren || isComplete);
  const bloomAnim =
    variant === 'thought' ? 'animate-thought-cloud-bloom' : 'animate-thought-speech-bloom';
  const origin = getTransformOrigin(tailDirection);

  const innerContent = (
    <div
      className={`relative ${size === 'narration' ? 'w-full' : 'w-max max-w-[270px] sm:max-w-[330px]'} ${bloomAnim}`}
      style={{ transformOrigin: origin }}
    >
      <div
        className={`relative bg-[#fffdf4] text-slate-900 border-[2.5px] ${accent.border} ${cloudRadiusClass} ${sizeClass} ${
          variant === 'thought' ? 'font-semibold italic' : 'font-semibold'
        } ${size === 'compact' ? 'text-center' : 'text-left'}`}
        style={{ boxShadow: accent.shadow }}
      >
        {/* Subtle top paper sheen & comic cloud inner contour */}
        <div
          aria-hidden="true"
          className={`absolute inset-[3px] ${cloudRadiusClass} pointer-events-none border border-amber-200/55`}
        />

        {(speakerLabel || contextLabel) && (
          <div className="relative flex items-baseline justify-between gap-2 mb-2 pb-1.5 border-b border-slate-900/12 not-italic">
            {speakerLabel && (
              <span className={`font-pixel text-base sm:text-lg leading-none tracking-wide ${accent.speaker}`}>
                {speakerLabel}
              </span>
            )}
            {contextLabel && (
              <span className="text-[12.5px] sm:text-[13px] leading-none font-semibold text-slate-500 truncate">
                {contextLabel}
              </span>
            )}
          </div>
        )}

        <div className="relative">
          <span aria-hidden="true" className="invisible select-none block whitespace-pre-wrap">
            {text}
          </span>
          <span className="absolute inset-0 block whitespace-pre-wrap">
            <span>{visibleText}</span>
            {!isComplete && (
              <span
                aria-hidden="true"
                className={`inline-block w-[0.42em] h-[0.95em] ml-[2px] align-[-0.1em] rounded-[1px] animate-thought-cursor ${accent.cursor}`}
              />
            )}
          </span>
          <span className="sr-only">{text}</span>
        </div>

        {hasChildren && (
          <div
            aria-hidden={!showChildren}
            className={`relative z-10 mt-2.5 pt-2 border-t not-italic transition-[opacity,transform,visibility,border-color] duration-500 ease-out motion-reduce:transition-none ${
              showChildren
                ? 'border-slate-900/12 opacity-100 translate-y-0 visible pointer-events-auto delay-75'
                : 'border-transparent opacity-0 translate-y-1 invisible pointer-events-none select-none'
            }`}
          >
            {children}
          </div>
        )}

        {variant === 'speech' && renderTail()}
      </div>

      {variant === 'thought' && renderTail()}
    </div>
  );

  return (
    <div
      onClick={interactive || onClick || !isComplete ? handleSurfaceClick : undefined}
      role={interactive || onClick ? 'button' : undefined}
      tabIndex={interactive || onClick ? 0 : undefined}
      aria-label={ariaLabel}
      onKeyDown={
        interactive || onClick
          ? (e) => {
              const target = e.target as HTMLElement | null;
              if (
                target &&
                (target.tagName === 'INPUT' ||
                  target.tagName === 'TEXTAREA' ||
                  target.tagName === 'SELECT' ||
                  target.tagName === 'BUTTON' ||
                  target.closest('form'))
              ) {
                return;
              }
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                if (!isComplete) {
                  completeNow();
                } else {
                  onClick?.();
                }
              }
            }
          : undefined
      }
      className={`relative flex flex-col ${
        floatIdle ? 'animate-thought-float-idle' : ''
      } ${interactive || onClick || hasChildren ? 'pointer-events-auto' : ''} ${
        interactive || onClick
          ? 'cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400'
          : ''
      } ${className}`}
    >
      {innerContent}
    </div>
  );
};
