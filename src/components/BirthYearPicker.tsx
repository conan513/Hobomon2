import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Calendar, ChevronDown, ChevronLeft, ChevronRight, X } from 'lucide-react';

export const MIN_BIRTH_YEAR = 1920;
export const MAX_BIRTH_YEAR = 2008;

const MONTH_NAMES = [
  'január',
  'február',
  'március',
  'április',
  'május',
  'június',
  'július',
  'augusztus',
  'szeptember',
  'október',
  'november',
  'december'
] as const;

const MONTH_LABELS = [
  'Január',
  'Február',
  'Március',
  'Április',
  'Május',
  'Június',
  'Július',
  'Augusztus',
  'Szeptember',
  'Október',
  'November',
  'December'
] as const;

const WEEKDAYS = ['H', 'K', 'Sze', 'Cs', 'P', 'Szo', 'V'] as const;

interface ParsedDate {
  year: number;
  month: number; // 0..11
  day: number; // 1..31
}

type CalendarView = 'days' | 'months' | 'years';

interface DecadeGroup {
  start: number;
  end: number;
  label: string;
  years: number[];
}

const DECADE_GROUPS: DecadeGroup[] = (() => {
  const groups: DecadeGroup[] = [];
  for (let start = 2000; start >= MIN_BIRTH_YEAR; start -= 10) {
    const end = Math.min(start + 9, MAX_BIRTH_YEAR);
    const years: number[] = [];
    for (let y = start; y <= end; y += 1) {
      years.push(y);
    }
    groups.push({
      start,
      end,
      label: `${start}–${end}`,
      years
    });
  }
  return groups;
})();

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function formatBirthDate(d: ParsedDate): string {
  return `${d.year}. ${pad2(d.month + 1)}. ${pad2(d.day)}.`;
}

export function formatBirthDateLong(d: ParsedDate): string {
  return `${d.year}. ${MONTH_NAMES[d.month]} ${d.day}.`;
}

function parseBirthDate(raw: string | undefined, fallbackYear = 1998): ParsedDate {
  const trimmed = (raw || '').trim();
  const fullMatch = trimmed.match(/\b(19\d{2}|20\d{2})[.\-\/\s]+(\d{1,2})[.\-\/\s]+(\d{1,2})\b/);
  if (fullMatch) {
    const year = Number(fullMatch[1]);
    const monthNum = Number(fullMatch[2]);
    const dayNum = Number(fullMatch[3]);
    if (
      year >= MIN_BIRTH_YEAR &&
      year <= MAX_BIRTH_YEAR &&
      monthNum >= 1 &&
      monthNum <= 12
    ) {
      const month = monthNum - 1;
      const maxDay = getDaysInMonth(year, month);
      const day = Math.min(Math.max(1, dayNum), maxDay);
      return { year, month, day };
    }
  }

  const yearMatch = trimmed.match(/\b(19\d{2}|20\d{2})\b/);
  if (yearMatch) {
    const year = Number(yearMatch[1]);
    if (year >= MIN_BIRTH_YEAR && year <= MAX_BIRTH_YEAR) {
      return { year, month: 0, day: 1 };
    }
  }

  return { year: fallbackYear, month: 0, day: 1 };
}

export function normalizeBirthYear(raw: string | undefined, fallback = '1998. 01. 01.'): string {
  const fallbackParsed = parseBirthDate(fallback, 1998);
  const parsed = parseBirthDate(raw, fallbackParsed.year);
  return formatBirthDate(parsed);
}

interface BirthYearPickerProps {
  id?: string;
  value: string;
  onChange: (formattedDate: string) => void;
  autoFocus?: boolean;
}

interface CalendarCell {
  year: number;
  month: number;
  day: number;
  inCurrentMonth: boolean;
  disabled: boolean;
}

function useIsMobileViewport(): boolean {
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)');
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  return isMobile;
}

export const BirthYearPicker: React.FC<BirthYearPickerProps> = ({
  id = 'intro-birth',
  value,
  onChange,
  autoFocus = false
}) => {
  const selected = useMemo(() => parseBirthDate(value, 1998), [value]);
  const isMobile = useIsMobileViewport();

  const [isOpen, setIsOpen] = useState(false);
  const [view, setView] = useState<CalendarView>('days');
  const [viewYear, setViewYear] = useState<number>(selected.year);
  const [viewMonth, setViewMonth] = useState<number>(selected.month);
  const [activeDecade, setActiveDecade] = useState<number>(Math.floor(selected.year / 10) * 10);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);

  const handleToggleOpen = () => {
    setIsOpen((prev) => {
      const next = !prev;
      if (next) {
        setView('days');
        setViewYear(selected.year);
        setViewMonth(selected.month);
        setActiveDecade(Math.floor(selected.year / 10) * 10);
      }
      return next;
    });
  };

  useEffect(() => {
    if (!isOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        containerRef.current?.contains(target) ||
        dialogRef.current?.contains(target)
      ) {
        return;
      }
      setIsOpen(false);
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const cells = useMemo<CalendarCell[]>(() => {
    const firstDayJs = new Date(viewYear, viewMonth, 1).getDay();
    const startOffset = (firstDayJs + 6) % 7; // Monday-first (H = 0, V = 6)
    const daysInCurr = getDaysInMonth(viewYear, viewMonth);

    const prevMonth = viewMonth === 0 ? 11 : viewMonth - 1;
    const prevYear = viewMonth === 0 ? viewYear - 1 : viewYear;
    const daysInPrev = getDaysInMonth(prevYear, prevMonth);

    const nextMonth = viewMonth === 11 ? 0 : viewMonth + 1;
    const nextYear = viewMonth === 11 ? viewYear + 1 : viewYear;

    const list: CalendarCell[] = [];

    for (let i = startOffset - 1; i >= 0; i -= 1) {
      const day = daysInPrev - i;
      list.push({
        year: prevYear,
        month: prevMonth,
        day,
        inCurrentMonth: false,
        disabled: prevYear < MIN_BIRTH_YEAR || prevYear > MAX_BIRTH_YEAR
      });
    }

    for (let day = 1; day <= daysInCurr; day += 1) {
      list.push({
        year: viewYear,
        month: viewMonth,
        day,
        inCurrentMonth: true,
        disabled: false
      });
    }

    const totalTarget = list.length > 35 ? 42 : 35;
    const trailing = totalTarget - list.length;
    for (let day = 1; day <= trailing; day += 1) {
      list.push({
        year: nextYear,
        month: nextMonth,
        day,
        inCurrentMonth: false,
        disabled: nextYear < MIN_BIRTH_YEAR || nextYear > MAX_BIRTH_YEAR
      });
    }

    return list;
  }, [viewYear, viewMonth]);

  const activeDecadeGroup = useMemo(
    () => DECADE_GROUPS.find((g) => g.start === activeDecade) ?? DECADE_GROUPS[0],
    [activeDecade]
  );

  const canGoPrev =
    view === 'days'
      ? viewYear > MIN_BIRTH_YEAR || viewMonth > 0
      : view === 'months'
      ? viewYear > MIN_BIRTH_YEAR
      : activeDecade > MIN_BIRTH_YEAR;

  const canGoNext =
    view === 'days'
      ? viewYear < MAX_BIRTH_YEAR || viewMonth < 11
      : view === 'months'
      ? viewYear < MAX_BIRTH_YEAR
      : activeDecade < 2000;

  const handlePrev = () => {
    if (!canGoPrev) return;
    if (view === 'days') {
      if (viewMonth === 0) {
        setViewYear((y) => Math.max(MIN_BIRTH_YEAR, y - 1));
        setViewMonth(11);
      } else {
        setViewMonth((m) => m - 1);
      }
    } else if (view === 'months') {
      setViewYear((y) => Math.max(MIN_BIRTH_YEAR, y - 1));
    } else {
      setActiveDecade((d) => Math.max(MIN_BIRTH_YEAR, d - 10));
    }
  };

  const handleNext = () => {
    if (!canGoNext) return;
    if (view === 'days') {
      if (viewMonth === 11) {
        setViewYear((y) => Math.min(MAX_BIRTH_YEAR, y + 1));
        setViewMonth(0);
      } else {
        setViewMonth((m) => m + 1);
      }
    } else if (view === 'months') {
      setViewYear((y) => Math.min(MAX_BIRTH_YEAR, y + 1));
    } else {
      setActiveDecade((d) => Math.min(2000, d + 10));
    }
  };

  const handleSelectDay = (cell: CalendarCell) => {
    if (cell.disabled) return;
    const formatted = formatBirthDate({
      year: cell.year,
      month: cell.month,
      day: cell.day
    });
    onChange(formatted);
    setViewYear(cell.year);
    setViewMonth(cell.month);
    setIsOpen(false);
  };

  const handleSelectMonth = (monthIdx: number) => {
    setViewMonth(monthIdx);
    const maxDay = getDaysInMonth(viewYear, monthIdx);
    onChange(
      formatBirthDate({
        year: viewYear,
        month: monthIdx,
        day: Math.min(selected.day, maxDay)
      })
    );
    setView('days');
  };

  const handleSelectYear = (year: number) => {
    setViewYear(year);
    setActiveDecade(Math.floor(year / 10) * 10);
    const maxDay = getDaysInMonth(year, viewMonth);
    onChange(
      formatBirthDate({
        year,
        month: viewMonth,
        day: Math.min(selected.day, maxDay)
      })
    );
    setView('months');
  };

  const calendarCard = (
    <div
      ref={dialogRef}
      role="dialog"
      aria-label="Születési dátum naptár"
      className={`${
        isMobile
          ? 'w-full max-w-[420px] max-h-[90dvh] overflow-y-auto'
          : 'absolute right-0 top-full mt-2 w-[456px] max-w-[92vw] z-[2100]'
      } bg-[#fffdf4] border-[3px] border-slate-950 rounded-2xl overflow-hidden pointer-events-auto animate-thought-controls-in`}
      style={{ boxShadow: '5px 5px 0 #0f172a' }}
    >
      {/* Classic Calendar Header */}
      <div className="flex items-center justify-between gap-2 px-3 py-2.5 bg-slate-900 text-amber-100 border-b-[2.5px] border-slate-950">
        <button
          type="button"
          data-bubble-action="true"
          onClick={handlePrev}
          disabled={!canGoPrev}
          aria-label="Előző"
          className="w-10 h-10 rounded-lg hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed text-amber-300 cursor-pointer transition-colors flex items-center justify-center shrink-0"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-1.5 min-w-0 justify-center flex-wrap">
          {view === 'years' ? (
            <span className="font-pixel text-lg tracking-wide text-amber-300 px-2 whitespace-nowrap">
              {activeDecadeGroup.label}
            </span>
          ) : (
            <>
              <button
                type="button"
                data-bubble-action="true"
                onClick={() => setView('years')}
                title="Év választása"
                className={`px-2.5 py-1 rounded-lg font-pixel text-lg leading-none transition-colors cursor-pointer whitespace-nowrap ${
                  view === 'months'
                    ? 'bg-amber-400 text-slate-950 font-bold'
                    : 'hover:bg-slate-800 text-amber-300'
                }`}
              >
                {viewYear}.
              </button>
              <button
                type="button"
                data-bubble-action="true"
                onClick={() => setView(view === 'months' ? 'days' : 'months')}
                title="Hónap választása"
                className={`px-2.5 py-1 rounded-lg text-sm sm:text-base font-bold capitalize transition-colors cursor-pointer whitespace-nowrap ${
                  view === 'days'
                    ? 'hover:bg-slate-800 text-white'
                    : 'bg-slate-800 text-amber-200'
                }`}
              >
                {MONTH_NAMES[viewMonth]}
              </button>
            </>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            data-bubble-action="true"
            onClick={handleNext}
            disabled={!canGoNext}
            aria-label="Következő"
            className="w-10 h-10 rounded-lg hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed text-amber-300 cursor-pointer transition-colors flex items-center justify-center"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
          {isMobile && (
            <button
              type="button"
              data-bubble-action="true"
              onClick={() => setIsOpen(false)}
              aria-label="Naptár bezárása"
              className="w-10 h-10 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-white cursor-pointer transition-colors flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Calendar Body */}
      <div className="p-3 sm:p-4">
        {view === 'days' && (
          <>
            <div className="grid grid-cols-7 gap-1 sm:gap-1.5 mb-2 pb-2 border-b border-slate-900/15">
              {WEEKDAYS.map((wd, idx) => (
                <div
                  key={wd}
                  className={`text-center text-xs sm:text-sm leading-none font-bold uppercase tracking-wide whitespace-nowrap ${
                    idx >= 5 ? 'text-rose-700' : 'text-slate-600'
                  }`}
                >
                  {wd}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
              {cells.map((cell, idx) => {
                const isSelected =
                  cell.year === selected.year &&
                  cell.month === selected.month &&
                  cell.day === selected.day;
                const isWeekend = idx % 7 >= 5;
                return (
                  <button
                    key={`${cell.year}-${cell.month}-${cell.day}`}
                    type="button"
                    data-bubble-action="true"
                    disabled={cell.disabled}
                    onClick={() => handleSelectDay(cell)}
                    className={`h-10 sm:h-11 rounded-lg text-sm sm:text-base leading-none font-mono-num font-bold transition-colors flex items-center justify-center border-2 whitespace-nowrap ${
                      isSelected
                        ? 'bg-amber-400 text-slate-950 border-slate-950 shadow-[2px_2px_0_#0f172a] cursor-pointer'
                        : cell.disabled
                        ? 'text-slate-300 border-transparent cursor-not-allowed'
                        : !cell.inCurrentMonth
                        ? 'text-slate-400 hover:bg-amber-50 hover:text-slate-700 border-transparent cursor-pointer'
                        : isWeekend
                        ? 'text-rose-700 bg-rose-50/75 hover:bg-amber-100 border-transparent hover:border-slate-500 cursor-pointer'
                        : 'text-slate-900 bg-white hover:bg-amber-100 border-slate-200/80 hover:border-slate-600 cursor-pointer'
                    }`}
                  >
                    {cell.day}
                  </button>
                );
              })}
            </div>
          </>
        )}

        {view === 'months' && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 py-1">
            {MONTH_LABELS.map((label, monthIdx) => {
              const isCurrent = viewYear === selected.year && monthIdx === selected.month;
              const isActive = monthIdx === viewMonth;
              return (
                <button
                  key={label}
                  type="button"
                  data-bubble-action="true"
                  onClick={() => handleSelectMonth(monthIdx)}
                  className={`h-12 px-2.5 rounded-lg text-sm sm:text-[15px] leading-none font-bold border-2 transition-colors cursor-pointer whitespace-nowrap flex items-center justify-center ${
                    isCurrent
                      ? 'bg-amber-400 text-slate-950 border-slate-950 shadow-[2px_2px_0_#0f172a]'
                      : isActive
                      ? 'bg-amber-100 text-slate-900 border-amber-500 hover:bg-amber-200'
                      : 'bg-white text-slate-900 border-slate-300 hover:bg-amber-50 hover:border-slate-800'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        )}

        {view === 'years' && (
          <>
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs sm:text-sm leading-none font-bold uppercase tracking-wide text-slate-600">
                Évtized
              </span>
              <span className="text-xs sm:text-sm leading-none font-mono-num font-bold text-amber-800">
                {MIN_BIRTH_YEAR}–{MAX_BIRTH_YEAR}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-1.5 sm:gap-2 mb-3.5 pb-3.5 border-b border-slate-900/15">
              {DECADE_GROUPS.map((group) => {
                const isDecadeSelected = group.start === activeDecadeGroup.start;
                const containsSelectedYear =
                  selected.year >= group.start && selected.year <= group.end;
                return (
                  <button
                    key={group.start}
                    type="button"
                    data-bubble-action="true"
                    onClick={() => setActiveDecade(group.start)}
                    className={`h-10 sm:h-11 px-1.5 text-xs sm:text-sm leading-none font-mono-num font-bold rounded-lg border-2 transition-colors cursor-pointer whitespace-nowrap flex items-center justify-center ${
                      isDecadeSelected
                        ? 'bg-slate-900 text-amber-300 border-slate-950 shadow-[2px_2px_0_#f59e0b]'
                        : containsSelectedYear
                        ? 'bg-amber-100 hover:bg-amber-200 text-slate-900 border-amber-500'
                        : 'bg-slate-100 hover:bg-amber-50 text-slate-800 border-slate-300 hover:border-slate-600'
                    }`}
                  >
                    {group.start}–{String(group.end).slice(2)}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 sm:gap-2">
              {activeDecadeGroup.years.map((year) => {
                const isSelectedYear = year === selected.year;
                return (
                  <button
                    key={year}
                    type="button"
                    data-bubble-action="true"
                    onClick={() => handleSelectYear(year)}
                    className={`h-11 sm:h-12 px-2 rounded-lg text-sm sm:text-base leading-none font-mono-num font-bold border-2 transition-colors cursor-pointer whitespace-nowrap flex items-center justify-center ${
                      isSelectedYear
                        ? 'bg-amber-400 text-slate-950 border-slate-950 shadow-[2px_2px_0_#0f172a]'
                        : 'bg-white hover:bg-amber-100 text-slate-900 border-slate-300 hover:border-slate-800'
                    }`}
                  >
                    {year}
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Classic Footer Bar */}
      <div className="flex items-center justify-between gap-3 px-4 py-2.5 bg-amber-50/95 border-t border-slate-900/15">
        <span className="text-sm font-bold text-slate-800 truncate">
          {formatBirthDateLong(selected)}
        </span>
        <button
          type="button"
          data-bubble-action="true"
          onClick={() => setIsOpen(false)}
          className="px-4 py-2 text-sm leading-none font-bold bg-slate-900 hover:bg-slate-800 text-amber-300 rounded-lg cursor-pointer transition-colors shrink-0 whitespace-nowrap"
        >
          Kész
        </button>
      </div>
    </div>
  );

  return (
    <div ref={containerRef} className="relative flex-1 min-w-0">
      <button
        id={id}
        type="button"
        data-bubble-action="true"
        autoFocus={autoFocus}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={handleToggleOpen}
        className={`w-full min-w-[172px] h-10 sm:h-11 flex items-center justify-between gap-2 px-3 bg-white hover:bg-amber-50 border-2 rounded-lg text-slate-900 transition-colors cursor-pointer ${
          isOpen ? 'border-amber-600 ring-2 ring-amber-400/50' : 'border-slate-900'
        }`}
      >
        <span className="flex items-center gap-2 min-w-0">
          <Calendar className="w-4 h-4 sm:w-5 sm:h-5 text-amber-700 shrink-0" />
          <span className="font-mono-num text-sm sm:text-base font-bold tracking-wide truncate">
            {formatBirthDate(selected)}
          </span>
        </span>
        <ChevronDown
          className={`w-4 h-4 sm:w-5 sm:h-5 text-slate-600 transition-transform duration-150 shrink-0 ${
            isOpen ? 'rotate-180 text-amber-700' : ''
          }`}
        />
      </button>

      {isOpen &&
        (isMobile && typeof document !== 'undefined'
          ? createPortal(
              <div
                onClick={(e) => {
                  if (e.target === e.currentTarget) setIsOpen(false);
                }}
                className="fixed inset-0 z-[2600] flex items-center justify-center p-3 bg-slate-950/65 backdrop-blur-[2px] pointer-events-auto"
              >
                {calendarCard}
              </div>,
              document.body
            )
          : calendarCard)}
    </div>
  );
};
