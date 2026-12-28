import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Contrast,
  Droplets,
  Heart,
  History,
  Info,
  Printer,
  QrCode,
  Recycle,
  RotateCcw,
  RotateCw,
  Trash2,
  Volume2,
  VolumeX,
  Wind,
  X
} from 'lucide-react';
import { RepontBag, RepontPayoutMethod, RepontReceipt } from '../types/game';
import {
  REPONT_CHARITIES,
  REPONT_DEPOSIT_FT,
  REPONT_MACHINE_ID,
  REPONT_STORE_LABEL,
  REPONT_TEXT,
  RepontLang,
  RepontOrientation,
  RepontQueueItem,
  createRepontReceipt,
  generateRepontSessionQueue,
  getRepontTotalCount,
  getShortestAngleDiffDeg
} from '../utils/repontLogic';
import { soundFx } from '../utils/sound';
import { RepontContainerCanvas } from './RepontContainerCanvas';

type RepontScreen =
  | 'idle'
  | 'scanning'
  | 'payout'
  | 'qr_transfer'
  | 'charity_pick'
  | 'receipt'
  | 'history'
  | 'help';

interface RepontMachineModalProps {
  bag: RepontBag;
  history: RepontReceipt[];
  gameDay: number;
  clockText: string;
  muted: boolean;
  onToggleMute: () => void;
  onCompleteSession: (params: {
    returnedPet: number;
    returnedAlu: number;
    returnedGlass: number;
    payoutForint: number;
    payoutMethod: RepontPayoutMethod;
    receipt: RepontReceipt;
    charityRewardItemId?: 'langos' | 'apropenz';
    statusText: string;
  }) => void;
  onClose: () => void;
}

const SCAN_HOLD_SECONDS = 0.65;
const BARCODE_TOLERANCE_DEG = 26;

export const RepontMachineModal: React.FC<RepontMachineModalProps> = ({
  bag,
  history,
  gameDay,
  clockText,
  muted,
  onToggleMute,
  onCompleteSession,
  onClose
}) => {
  const [lang, setLang] = useState<RepontLang>('hu');
  const [highContrast, setHighContrast] = useState(false);
  const [screen, setScreen] = useState<RepontScreen>('idle');

  const [queue, setQueue] = useState<RepontQueueItem[]>([]);
  const [qIdx, setQIdx] = useState(0);
  const [angleDeg, setAngleDeg] = useState(110);
  const [orientation, setOrientation] = useState<RepontOrientation>('sideways');

  const [returnedPet, setReturnedPet] = useState(0);
  const [returnedAlu, setReturnedAlu] = useState(0);
  const [returnedGlass, setReturnedGlass] = useState(0);
  const [lastScannedLabel, setLastScannedLabel] = useState<string | null>(null);

  const [scanProgress, setScanProgress] = useState(0);
  const [acceptAnim, setAcceptAnim] = useState(0);
  const [rejectFlash, setRejectFlash] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastReceipt, setLastReceipt] = useState<RepontReceipt | null>(null);

  const acceptLockRef = useRef(false);
  const scanProgressRef = useRef(0);
  const acceptRafRef = useRef(0);
  const chuteTimerRef = useRef<number | null>(null);
  const countedUidsRef = useRef<Set<string>>(new Set());
  const payoutLockRef = useRef(false);
  const t = REPONT_TEXT[lang];
  const currentItem = queue[qIdx] ?? null;
  const returnedTotal = returnedPet + returnedAlu + returnedGlass;
  const returnedForint = returnedTotal * REPONT_DEPOSIT_FT;
  const totalBagCount = getRepontTotalCount(bag);

  const isAngleAligned = useMemo(() => {
    return Math.abs(getShortestAngleDiffDeg(angleDeg, 0)) <= BARCODE_TOLERANCE_DEG;
  }, [angleDeg]);

  const isOrientValid = orientation === 'bottom_first' || orientation === 'cap_first';
  const needsDentFix = Boolean(currentItem && currentItem.quirk === 'dented' && !currentItem.fixedDent);
  const needsWipe = Boolean(currentItem && currentItem.quirk === 'foggy' && !currentItem.wipedFog);
  const isNonDrs = Boolean(currentItem && currentItem.quirk === 'non_drs');

  const readyToScan = Boolean(
    currentItem && !isNonDrs && !needsDentFix && !needsWipe && isOrientValid && isAngleAligned
  );

  const cancelPendingAccept = useCallback(() => {
    if (acceptRafRef.current) {
      cancelAnimationFrame(acceptRafRef.current);
      acceptRafRef.current = 0;
    }
    if (chuteTimerRef.current !== null) {
      window.clearTimeout(chuteTimerRef.current);
      chuteTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      cancelPendingAccept();
    };
  }, [cancelPendingAccept]);

  const loadItem = useCallback(
    (item: RepontQueueItem | undefined) => {
      cancelPendingAccept();
      acceptLockRef.current = false;
      scanProgressRef.current = 0;
      setScanProgress(0);
      setAcceptAnim(0);
      setRejectFlash(0);
      setErrorMsg(null);
      if (!item) return;
      setAngleDeg(item.initialAngleDeg);
      setOrientation(item.initialOrientation);
    },
    [cancelPendingAccept]
  );

  const handleStartSession = () => {
    if (totalBagCount <= 0) {
      soundFx.playRepontReject();
      return;
    }
    soundFx.playSelect();
    cancelPendingAccept();
    countedUidsRef.current.clear();
    payoutLockRef.current = false;
    const q = generateRepontSessionQueue(bag);
    setQueue(q);
    setQIdx(0);
    setReturnedPet(0);
    setReturnedAlu(0);
    setReturnedGlass(0);
    setLastScannedLabel(null);
    loadItem(q[0]);
    setScreen('scanning');
  };

  const triggerReject = useCallback((msg: string) => {
    soundFx.playRepontReject();
    setErrorMsg(msg);
    setRejectFlash(1);
    setScanProgress(0);
  }, []);

  const advanceToNext = useCallback(
    (nextIdx: number) => {
      if (nextIdx >= queue.length) {
        setScreen('payout');
        return;
      }
      setQIdx(nextIdx);
      loadItem(queue[nextIdx]);
    },
    [queue, loadItem]
  );

  const acceptCurrentItem = useCallback(() => {
    if (!currentItem || acceptLockRef.current || countedUidsRef.current.has(currentItem.uid)) {
      return;
    }
    acceptLockRef.current = true;
    cancelPendingAccept();
    soundFx.playRepontScan();
    setErrorMsg(null);
    scanProgressRef.current = 1;
    setScanProgress(1);

    const acceptedItem = currentItem;
    const nextIndex = qIdx + 1;

    chuteTimerRef.current = window.setTimeout(() => {
      chuteTimerRef.current = null;
      soundFx.playRepontChute();
    }, 110);

    const startAt = performance.now();
    const animDur = 420;
    const step = (now: number) => {
      const p = Math.min(1, (now - startAt) / animDur);
      setAcceptAnim(p);
      if (p < 1) {
        acceptRafRef.current = requestAnimationFrame(step);
      } else {
        acceptRafRef.current = 0;
        if (countedUidsRef.current.has(acceptedItem.uid)) return;
        countedUidsRef.current.add(acceptedItem.uid);
        if (acceptedItem.product.kind === 'pet') setReturnedPet((v) => v + 1);
        else if (acceptedItem.product.kind === 'alu') setReturnedAlu((v) => v + 1);
        else setReturnedGlass((v) => v + 1);
        setLastScannedLabel(
          `${acceptedItem.product.brand} ${acceptedItem.product.flavor} (${acceptedItem.product.ean13}) · +50 Ft`
        );
        advanceToNext(nextIndex);
      }
    };
    acceptRafRef.current = requestAnimationFrame(step);
  }, [currentItem, qIdx, advanceToNext, cancelPendingAccept]);

  // Smooth optical scanner auto-lock when barcode faces laser cleanly!
  useEffect(() => {
    if (screen !== 'scanning' || !currentItem || acceptLockRef.current) return;

    let rafId = 0;
    let last = performance.now();
    const tick = (now: number) => {
      if (acceptLockRef.current) return;
      const dt = Math.min(0.08, (now - last) / 1000);
      last = now;

      setRejectFlash((prev) => (prev > 0 ? Math.max(0, prev - dt * 2.4) : 0));

      if (readyToScan) {
        const next = Math.min(1, scanProgressRef.current + dt / SCAN_HOLD_SECONDS);
        scanProgressRef.current = next;
        setScanProgress(next);
        if (next >= 1) {
          acceptCurrentItem();
          return;
        }
      } else if (scanProgressRef.current > 0) {
        const next = Math.max(0, scanProgressRef.current - dt * 1.8);
        scanProgressRef.current = next;
        setScanProgress(next);
      }

      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [screen, currentItem, readyToScan, acceptCurrentItem]);

  // Keyboard controls for super-satisfying spinning & flipping
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
        return;
      }
      if (screen !== 'scanning' || acceptLockRef.current) return;
      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') {
        e.preventDefault();
        setAngleDeg((a) => a - 16);
      } else if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') {
        e.preventDefault();
        setAngleDeg((a) => a + 16);
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key.toLowerCase() === 'f') {
        e.preventDefault();
        setOrientation((o) =>
          o === 'sideways' ? 'bottom_first' : o === 'bottom_first' ? 'cap_first' : 'bottom_first'
        );
        soundFx.playMenuMove();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [screen, onClose]);

  const handleManualPush = () => {
    if (!currentItem || acceptLockRef.current) return;
    if (isNonDrs) return triggerReject(t.errNonDrs);
    if (!isOrientValid) return triggerReject(t.errSideways);
    if (needsDentFix) return triggerReject(t.errDented);
    if (needsWipe) return triggerReject(t.errFoggy);
    if (!isAngleAligned) return triggerReject(t.errBarcode);
    acceptCurrentItem();
  };

  const handleFixDent = () => {
    if (!currentItem || !needsDentFix) return;
    soundFx.playRepontFix();
    setQueue((prev) =>
      prev.map((it, idx) => (idx === qIdx ? { ...it, fixedDent: true } : it))
    );
    setErrorMsg(null);
  };

  const handleWipeFog = () => {
    if (!currentItem || !needsWipe) return;
    soundFx.playRepontWipe();
    setQueue((prev) =>
      prev.map((it, idx) => (idx === qIdx ? { ...it, wipedFog: true } : it))
    );
    setErrorMsg(null);
  };

  const handleDiscardNonDrs = () => {
    if (!currentItem) return;
    soundFx.playTrashRustle();
    advanceToNext(qIdx + 1);
  };

  const finalizePayout = (method: RepontPayoutMethod, charityIdx?: number) => {
    if (payoutLockRef.current || returnedTotal <= 0) return;
    payoutLockRef.current = true;
    const charity = typeof charityIdx === 'number' ? REPONT_CHARITIES[charityIdx] : undefined;
    const receipt = createRepontReceipt(
      returnedPet,
      returnedAlu,
      returnedGlass,
      method,
      gameDay,
      clockText,
      charity?.name[lang]
    );
    soundFx.playRepontPrint();
    if (method !== 'charity') soundFx.playCoin();

    const statusText =
      method === 'charity' && charity
        ? `REpont adomány: ${receipt.totalForint} Ft → ${charity.name.hu}. ${charity.bonusText.hu}`
        : method === 'bank_qr'
        ? `REpont QR átutalás kész: +${receipt.totalForint} Ft jóváírva (${receipt.totalCount} db)!`
        : `REpont utalvány beváltva: +${receipt.totalForint} Ft (${receipt.totalCount} db)!`;

    setLastReceipt(receipt);
    setScreen('receipt');
    onCompleteSession({
      returnedPet,
      returnedAlu,
      returnedGlass,
      payoutForint: method === 'charity' ? 0 : receipt.totalForint,
      payoutMethod: method,
      receipt,
      charityRewardItemId: charity?.rewardItemId,
      statusText
    });
  };

  const hc = highContrast;
  const surfaceCls = hc
    ? 'bg-black text-yellow-300 border-yellow-400'
    : 'bg-[#f4f7f5] text-slate-900 border-[#007A4D]';
  const cardCls = hc
    ? 'bg-zinc-950 border-yellow-400/70 text-yellow-200'
    : 'bg-white border-emerald-900/12 text-slate-900';

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center p-2 sm:p-4 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="REpont visszaváltó automata"
    >
      {/* Authentic MOHU REpont Cabinet Frame */}
      <div
        className={`relative w-full max-w-[940px] max-h-[94vh] flex flex-col rounded-2xl border-4 shadow-[0_24px_80px_rgba(0,0,0,0.75)] overflow-hidden ${surfaceCls}`}
      >
        {/* Top Authentic MOHU REpont Header Bar */}
        <header
          className={`flex items-center justify-between gap-4 px-5 py-3 shrink-0 ${
            hc ? 'bg-yellow-400 text-black' : 'bg-[#007A4D] text-white'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 font-extrabold text-xs border-2 ${
                hc
                  ? 'bg-black text-yellow-300 border-black'
                  : 'bg-white text-[#007A4D] border-emerald-200'
              }`}
            >
              50Ft
            </div>
            <div className="min-w-0">
              <div className="text-xl sm:text-2xl font-black tracking-tight leading-none">
                REpont
              </div>
              <div className="text-[11px] opacity-85 truncate">
                {REPONT_STORE_LABEL} · {REPONT_MACHINE_ID}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:flex items-center gap-1 p-0.5 rounded-lg bg-black/20">
              {(['hu', 'en', 'de'] as RepontLang[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => {
                    soundFx.playMenuMove();
                    setLang(code);
                  }}
                  className={`px-2 py-1 text-[11px] font-bold rounded uppercase whitespace-nowrap transition-colors ${
                    lang === code
                      ? hc
                        ? 'bg-black text-yellow-300'
                        : 'bg-white text-[#007A4D]'
                      : 'opacity-80 hover:opacity-100'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setHighContrast((v) => !v)}
              title={t.contrastBtn}
              className="p-2 rounded-lg bg-black/20 hover:bg-black/30 transition-colors"
            >
              <Contrast className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              title="Hang"
              className="p-2 rounded-lg bg-black/20 hover:bg-black/30 transition-colors"
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={onClose}
              title={t.closeBtn}
              className="p-2 rounded-lg bg-black/20 hover:bg-black/35 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Body Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          {/* ---------------- 1. IDLE / WELCOME SCREEN ---------------- */}
          {screen === 'idle' && (
            <div className="grid md:grid-cols-[1.15fr_0.85fr] gap-5 items-stretch">
              <div className={`rounded-xl border p-6 flex flex-col justify-between gap-5 ${cardCls}`}>
                <div className="space-y-3">
                  <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-balance">
                    {t.welcomeTitle}
                  </h2>
                  <p className="text-sm opacity-80 leading-relaxed">{t.welcomeSub}</p>
                </div>

                {/* Live Bag Breakdown */}
                <div className="space-y-2">
                  <div className="text-xs font-semibold opacity-65">
                    {totalBagCount > 0 ? t.bagReady : t.bagEmpty}
                  </div>
                  <div className="grid grid-cols-3 gap-2.5">
                    {[
                      { label: t.petLabel, count: bag.pet },
                      { label: t.aluLabel, count: bag.alu },
                      { label: t.glassLabel, count: bag.glass }
                    ].map((row) => (
                      <div
                        key={row.label}
                        className={`rounded-lg border px-3 py-3 text-center ${
                          hc ? 'border-yellow-400/50 bg-zinc-900' : 'border-emerald-900/12 bg-emerald-50/60'
                        }`}
                      >
                        <div className="text-2xl font-black tabular-nums">{row.count}</div>
                        <div className="text-[11px] opacity-75 truncate">{row.label}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={totalBagCount === 0}
                    onClick={handleStartSession}
                    className={`flex-1 min-w-[200px] py-3.5 px-6 rounded-xl text-base font-extrabold flex items-center justify-center gap-2 transition-colors whitespace-nowrap ${
                      totalBagCount === 0
                        ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                        : hc
                        ? 'bg-yellow-400 text-black hover:bg-yellow-300'
                        : 'bg-[#007A4D] text-white hover:bg-[#00623d] shadow-md'
                    }`}
                  >
                    <Recycle className="w-5 h-5" />
                    {t.startBtn} ({totalBagCount * REPONT_DEPOSIT_FT} Ft)
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-4">
                <div className={`rounded-xl border p-5 flex-1 space-y-3 ${cardCls}`}>
                  <div className="text-sm font-bold">{t.acceptedTitle}</div>
                  <div className="space-y-2.5 text-sm">
                    <div className="flex items-center justify-between border-b border-current/10 pb-2">
                      <span>{t.petLabel} (0,1–3 L)</span>
                      <span className="font-mono font-bold tabular-nums">50 Ft</span>
                    </div>
                    <div className="flex items-center justify-between border-b border-current/10 pb-2">
                      <span>{t.aluLabel} (0,1–0,5 L)</span>
                      <span className="font-mono font-bold tabular-nums">50 Ft</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>{t.glassLabel} (DRS)</span>
                      <span className="font-mono font-bold tabular-nums">50 Ft</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playSelect();
                      setScreen('help');
                    }}
                    className={`rounded-xl border px-4 py-3 text-sm font-bold flex items-center justify-center gap-2 hover:opacity-85 transition-opacity whitespace-nowrap ${cardCls}`}
                  >
                    <Info className="w-4 h-4" />
                    {t.helpBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playSelect();
                      setScreen('history');
                    }}
                    className={`rounded-xl border px-4 py-3 text-sm font-bold flex items-center justify-center gap-2 hover:opacity-85 transition-opacity whitespace-nowrap ${cardCls}`}
                  >
                    <History className="w-4 h-4" />
                    {t.historyBtn} ({history.length})
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ---------------- 2. LIVE BARCODE-ROTATION MINIGAME ---------------- */}
          {screen === 'scanning' && currentItem && (
            <div className="grid lg:grid-cols-[1.25fr_0.75fr] gap-5 items-stretch">
              {/* Left: Chute & Rotatable Bottle Canvas */}
              <div className={`rounded-xl border p-4 flex flex-col gap-3 ${cardCls}`}>
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-lg font-extrabold leading-tight">{t.scanHeader}</div>
                    <div className="text-xs opacity-70">
                      {currentItem.product.brand} {currentItem.product.flavor} · {currentItem.product.volume} ·{' '}
                      {qIdx + 1}/{queue.length}
                    </div>
                  </div>
                  <span
                    className={`text-xs font-bold tabular-nums px-2 py-1 rounded ${
                      isNonDrs
                        ? 'bg-red-100 text-red-800'
                        : readyToScan
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-900'
                    }`}
                  >
                    {orientation === 'bottom_first'
                      ? t.orientBottom
                      : orientation === 'cap_first'
                      ? t.orientCap
                      : t.orientSideways}
                  </span>
                </div>

                <RepontContainerCanvas
                  item={currentItem}
                  angleDeg={angleDeg}
                  orientation={orientation}
                  scanProgress={scanProgress}
                  acceptAnim={acceptAnim}
                  rejectFlash={rejectFlash}
                  isAligned={readyToScan}
                  highContrast={hc}
                  onDragAngleDelta={(delta) => setAngleDeg((a) => a + delta)}
                />

                {/* Real-time Feedback Line */}
                <div
                  className={`rounded-lg px-3 py-2 text-xs sm:text-sm font-semibold text-center border ${
                    errorMsg
                      ? 'bg-red-600 text-white border-red-700'
                      : isNonDrs
                      ? 'bg-red-50 text-red-800 border-red-200'
                      : readyToScan
                      ? 'bg-emerald-50 text-emerald-900 border-emerald-300'
                      : 'bg-slate-100 text-slate-700 border-slate-200'
                  }`}
                >
                  {errorMsg
                    ? errorMsg
                    : isNonDrs
                    ? t.errNonDrs
                    : needsDentFix
                    ? t.errDented
                    : needsWipe
                    ? t.errFoggy
                    : !isOrientValid
                    ? t.errSideways
                    : readyToScan
                    ? `${t.statusReading} (${Math.round(scanProgress * 100)}%)`
                    : t.statusAligning}
                </div>

                {/* Rotation Slider */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setAngleDeg((a) => a - 28)}
                    className={`p-2 rounded-lg border hover:opacity-80 ${cardCls}`}
                    title={t.rotateLeft}
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                  <input
                    type="range"
                    min={-180}
                    max={180}
                    value={Math.round(getShortestAngleDiffDeg(angleDeg, 0))}
                    onChange={(e) => setAngleDeg(Number(e.target.value))}
                    className="flex-1 accent-[#007A4D]"
                    aria-label="Palack forgatási szög"
                  />
                  <button
                    type="button"
                    onClick={() => setAngleDeg((a) => a + 28)}
                    className={`p-2 rounded-lg border hover:opacity-80 ${cardCls}`}
                    title={t.rotateRight}
                  >
                    <RotateCw className="w-4 h-4" />
                  </button>
                </div>

                {/* Tactile Action Controls */}
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playMenuMove();
                      setOrientation((o) =>
                        o === 'sideways'
                          ? 'bottom_first'
                          : o === 'bottom_first'
                          ? 'cap_first'
                          : 'bottom_first'
                      );
                    }}
                    className={`px-3 py-2 rounded-lg border text-xs font-bold flex items-center gap-1.5 whitespace-nowrap ${cardCls}`}
                  >
                    <ArrowLeftRight className="w-4 h-4" />
                    {t.flipBtn}
                  </button>

                  {needsDentFix && (
                    <button
                      type="button"
                      onClick={handleFixDent}
                      className="px-3 py-2 rounded-lg bg-amber-500 text-slate-950 text-xs font-extrabold flex items-center gap-1.5 hover:bg-amber-400 whitespace-nowrap"
                    >
                      <Wind className="w-4 h-4" />
                      {t.fixDentBtn}
                    </button>
                  )}

                  {needsWipe && (
                    <button
                      type="button"
                      onClick={handleWipeFog}
                      className="px-3 py-2 rounded-lg bg-sky-500 text-white text-xs font-extrabold flex items-center gap-1.5 hover:bg-sky-400 whitespace-nowrap"
                    >
                      <Droplets className="w-4 h-4" />
                      {t.wipeBtn}
                    </button>
                  )}

                  {isNonDrs ? (
                    <button
                      type="button"
                      onClick={handleDiscardNonDrs}
                      className="flex-1 px-4 py-2 rounded-lg bg-red-600 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 hover:bg-red-500 whitespace-nowrap"
                    >
                      <Trash2 className="w-4 h-4" />
                      {t.discardBtn}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleManualPush}
                      className={`flex-1 px-4 py-2 rounded-lg text-xs font-extrabold whitespace-nowrap transition-colors ${
                        hc
                          ? 'bg-yellow-400 text-black'
                          : 'bg-[#007A4D] text-white hover:bg-[#00623d]'
                      }`}
                    >
                      {t.pushBtn}
                    </button>
                  )}
                </div>

                <div className="text-[11px] opacity-60 text-center">{t.scanHintDrag}</div>
              </div>

              {/* Right: Live Tally Screen */}
              <div className={`rounded-xl border p-5 flex flex-col justify-between gap-4 ${cardCls}`}>
                <div className="space-y-4">
                  <div className="text-center border-b border-current/10 pb-4">
                    <div className="text-xs font-semibold opacity-65">{t.liveTotal}</div>
                    <div className="text-4xl font-black tabular-nums tracking-tight text-[#007A4D]">
                      {returnedForint} Ft
                    </div>
                    <div className="text-xs opacity-70 tabular-nums mt-1">
                      {t.liveCount}: {returnedTotal} db
                    </div>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>{t.petLabel}</span>
                      <span className="font-mono font-bold tabular-nums">{returnedPet} db</span>
                    </div>
                    <div className="flex justify-between">
                      <span>{t.aluLabel}</span>
                      <span className="font-mono font-bold tabular-nums">{returnedAlu} db</span>
                    </div>
                    <div className="flex justify-between">
                      <span>{t.glassLabel}</span>
                      <span className="font-mono font-bold tabular-nums">{returnedGlass} db</span>
                    </div>
                  </div>

                  {lastScannedLabel && (
                    <div className="pt-3 border-t border-current/10">
                      <div className="text-[11px] opacity-60">{t.lastScanned}</div>
                      <div className="text-xs font-mono leading-snug mt-0.5 break-words">
                        {lastScannedLabel}
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <button
                    type="button"
                    disabled={returnedTotal === 0}
                    onClick={() => {
                      soundFx.playSelect();
                      setScreen('payout');
                    }}
                    className={`w-full py-3 rounded-xl text-sm font-extrabold transition-colors whitespace-nowrap ${
                      returnedTotal === 0
                        ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                        : hc
                        ? 'bg-yellow-400 text-black'
                        : 'bg-[#007A4D] text-white hover:bg-[#00623d]'
                    }`}
                  >
                    {t.finishBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      cancelPendingAccept();
                      acceptLockRef.current = false;
                      setScreen('idle');
                    }}
                    className="w-full py-2 text-xs font-semibold opacity-70 hover:opacity-100"
                  >
                    {t.cancelBtn}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ---------------- 3. REAL 3-WAY PAYOUT SELECTION ---------------- */}
          {screen === 'payout' && (
            <div className="space-y-5 max-w-2xl mx-auto">
              <div className="text-center space-y-1">
                <h2 className="text-2xl sm:text-3xl font-black">{t.payoutTitle}</h2>
                <p className="text-sm opacity-75">
                  {returnedTotal} db ·{' '}
                  <strong className="tabular-nums text-[#007A4D]">{returnedForint} Ft</strong> · {t.payoutSub}
                </p>
              </div>

              {returnedTotal === 0 ? (
                <div className="text-center py-6 space-y-4">
                  <p className="text-sm opacity-75">{t.bagEmpty}</p>
                  <button
                    type="button"
                    onClick={() => setScreen('idle')}
                    className="px-5 py-2.5 rounded-lg bg-[#007A4D] text-white text-sm font-bold"
                  >
                    {t.backBtn}
                  </button>
                </div>
              ) : (
                <div className="grid sm:grid-cols-3 gap-4">
                  <button
                    type="button"
                    onClick={() => finalizePayout('voucher')}
                    className={`rounded-xl border p-5 text-left flex flex-col gap-3 hover:border-[#007A4D] transition-colors ${cardCls}`}
                  >
                    <Printer className="w-7 h-7 text-[#007A4D]" />
                    <div className="font-extrabold text-base leading-tight">{t.voucherTitle}</div>
                    <p className="text-xs opacity-75 leading-relaxed">{t.voucherDesc}</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playSelect();
                      setScreen('qr_transfer');
                    }}
                    className={`rounded-xl border p-5 text-left flex flex-col gap-3 hover:border-[#007A4D] transition-colors ${cardCls}`}
                  >
                    <QrCode className="w-7 h-7 text-sky-600" />
                    <div className="font-extrabold text-base leading-tight">{t.bankTitle}</div>
                    <p className="text-xs opacity-75 leading-relaxed">{t.bankDesc}</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playSelect();
                      setScreen('charity_pick');
                    }}
                    className={`rounded-xl border p-5 text-left flex flex-col gap-3 hover:border-[#007A4D] transition-colors ${cardCls}`}
                  >
                    <Heart className="w-7 h-7 text-rose-500" />
                    <div className="font-extrabold text-base leading-tight">{t.charityTitle}</div>
                    <p className="text-xs opacity-75 leading-relaxed">{t.charityDesc}</p>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ---------------- 3B. BANK QR TRANSFER SCREEN ---------------- */}
          {screen === 'qr_transfer' && (
            <div className={`max-w-md mx-auto rounded-xl border p-6 text-center space-y-4 ${cardCls}`}>
              <h2 className="text-xl font-black">{t.qrTitle}</h2>
              <p className="text-xs opacity-75 leading-relaxed">{t.qrDesc}</p>
              <div className="mx-auto w-36 h-36 rounded-xl bg-white p-3 border-2 border-[#007A4D] grid grid-cols-5 grid-rows-5 gap-1">
                {Array.from({ length: 25 }).map((_, i) => (
                  <div
                    key={i}
                    className={
                      [0, 1, 2, 4, 5, 6, 8, 10, 12, 13, 16, 18, 19, 20, 22, 24].includes(i)
                        ? 'bg-slate-900 rounded-[2px]'
                        : 'bg-transparent'
                    }
                  />
                ))}
              </div>
              <div className="text-2xl font-black tabular-nums text-[#007A4D]">{returnedForint} Ft</div>
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => finalizePayout('bank_qr')}
                  className="w-full py-3 rounded-xl bg-[#007A4D] text-white text-sm font-extrabold hover:bg-[#00623d]"
                >
                  {t.qrConfirmBtn}
                </button>
                <button
                  type="button"
                  onClick={() => setScreen('payout')}
                  className="py-2 text-xs font-semibold opacity-70 hover:opacity-100"
                >
                  {t.backBtn}
                </button>
              </div>
            </div>
          )}

          {/* ---------------- 3C. CHARITY PICKER ---------------- */}
          {screen === 'charity_pick' && (
            <div className="max-w-xl mx-auto space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-black">{t.charityTitle}</h2>
                <button
                  type="button"
                  onClick={() => setScreen('payout')}
                  className="text-xs font-bold underline opacity-75"
                >
                  {t.backBtn}
                </button>
              </div>
              <div className="space-y-3">
                {REPONT_CHARITIES.map((ch, idx) => (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => finalizePayout('charity', idx)}
                    className={`w-full rounded-xl border p-4 text-left hover:border-rose-500 transition-colors ${cardCls}`}
                  >
                    <div className="font-extrabold text-sm">{ch.name[lang]}</div>
                    <div className="text-xs opacity-75 mt-0.5">{ch.desc[lang]}</div>
                    <div className="text-xs font-bold text-[#007A4D] mt-1">{ch.bonusText[lang]}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ---------------- 4. THERMAL RECEIPT PRINTOUT ---------------- */}
          {screen === 'receipt' && lastReceipt && (
            <div className="max-w-sm mx-auto space-y-4">
              <div className="bg-white text-slate-900 rounded-md shadow-xl border border-slate-300 p-5 font-mono text-xs space-y-3">
                <div className="text-center border-b border-dashed border-slate-400 pb-3">
                  <div className="text-lg font-black font-sans tracking-tight text-[#007A4D]">REpont</div>
                  <div className="font-bold">{lastReceipt.locationLabel}</div>
                  <div className="opacity-70">{lastReceipt.machineId}</div>
                  <div className="opacity-70">{lastReceipt.timestamp}</div>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span>PET palack ({lastReceipt.petCount} × 50 Ft)</span>
                    <span className="tabular-nums">{lastReceipt.petCount * 50} Ft</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Fémdoboz ({lastReceipt.aluCount} × 50 Ft)</span>
                    <span className="tabular-nums">{lastReceipt.aluCount * 50} Ft</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Üvegpalack ({lastReceipt.glassCount} × 50 Ft)</span>
                    <span className="tabular-nums">{lastReceipt.glassCount * 50} Ft</span>
                  </div>
                </div>
                <div className="border-t border-dashed border-slate-400 pt-2 flex justify-between text-base font-black">
                  <span>ÖSSZESEN ({lastReceipt.totalCount} db)</span>
                  <span className="tabular-nums">{lastReceipt.totalForint} Ft</span>
                </div>
                <div className="text-center pt-1 text-[11px] opacity-75">
                  {lastReceipt.payoutMethod === 'charity'
                    ? `Adomány: ${lastReceipt.charityName ?? ''}`
                    : lastReceipt.payoutMethod === 'bank_qr'
                    ? 'Kifizetve: Banki QR átutalás'
                    : t.doneExpiry}
                </div>
                {/* Thermal printed barcode */}
                <div className="pt-2 flex flex-col items-center">
                  <div className="h-10 w-full flex items-stretch justify-center gap-[2px]">
                    {lastReceipt.voucherCode.split('').map((ch, idx) => (
                      <div
                        key={idx}
                        className="bg-slate-900"
                        style={{ width: Number(ch) % 2 === 0 ? 2 : 4 }}
                      />
                    ))}
                  </div>
                  <div className="mt-1 tracking-widest text-[10px]">{lastReceipt.voucherCode}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-full py-3 rounded-xl bg-[#007A4D] text-white text-sm font-extrabold hover:bg-[#00623d]"
              >
                {t.newSessionBtn}
              </button>
            </div>
          )}

          {/* ---------------- 5. HISTORY ---------------- */}
          {screen === 'history' && (
            <div className="max-w-xl mx-auto space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-black">{t.historyBtn}</h2>
                <button
                  type="button"
                  onClick={() => setScreen('idle')}
                  className="text-xs font-bold underline opacity-75"
                >
                  {t.backBtn}
                </button>
              </div>
              {history.length === 0 ? (
                <p className="text-sm opacity-70 py-8 text-center">{t.historyEmpty}</p>
              ) : (
                <div className="space-y-2.5">
                  {history.slice(0, 10).map((r) => (
                    <div
                      key={r.id}
                      className={`rounded-xl border px-4 py-3 flex items-center justify-between gap-3 ${cardCls}`}
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-bold truncate">
                          {r.totalCount} db ·{' '}
                          {r.payoutMethod === 'charity'
                            ? 'Adomány'
                            : r.payoutMethod === 'bank_qr'
                            ? 'Banki QR'
                            : 'Utalvány'}
                        </div>
                        <div className="text-[11px] opacity-65">{r.timestamp}</div>
                      </div>
                      <div className="text-base font-black tabular-nums text-[#007A4D] shrink-0">
                        {r.totalForint} Ft
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ---------------- 6. HELP ---------------- */}
          {screen === 'help' && (
            <div className={`max-w-xl mx-auto rounded-xl border p-6 space-y-4 ${cardCls}`}>
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-black">{t.helpTitle}</h2>
                <button
                  type="button"
                  onClick={() => setScreen('idle')}
                  className="text-xs font-bold underline opacity-75"
                >
                  {t.backBtn}
                </button>
              </div>
              <ul className="space-y-2.5 text-sm leading-relaxed list-disc pl-5">
                <li>{t.helpRule1}</li>
                <li>{t.helpRule2}</li>
                <li>{t.helpRule3}</li>
                <li>{t.helpRule4}</li>
              </ul>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
