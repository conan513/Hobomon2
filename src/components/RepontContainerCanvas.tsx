import React, { useEffect, useRef } from 'react';
import { RepontOrientation, RepontQueueItem, getShortestAngleDiffDeg } from '../utils/repontLogic';

interface RepontContainerCanvasProps {
  item: RepontQueueItem | null;
  angleDeg: number;
  orientation: RepontOrientation;
  scanProgress: number; // 0..1
  acceptAnim: number; // 0..1 (sliding into chute)
  rejectFlash: number; // 0..1
  isAligned: boolean;
  onDragAngleDelta: (deltaDeg: number) => void;
  highContrast?: boolean;
}

/** Deterministic vertical barcode bars derived from EAN-13 string. */
function drawEanBars(
  ctx: CanvasRenderingContext2D,
  ean: string,
  x: number,
  y: number,
  w: number,
  h: number,
  alpha: number
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x, y, w, h);

  const barAreaX = x + w * 0.08;
  const barAreaW = w * 0.84;
  const barTop = y + h * 0.1;
  const barH = h * 0.64;

  // Generate 36 deterministic crisp stripes from digits
  const totalSlots = 42;
  const slotW = barAreaW / totalSlots;
  ctx.fillStyle = '#111827';
  for (let i = 0; i < totalSlots; i++) {
    const isGuard = i === 0 || i === 2 || i === 20 || i === 22 || i === 39 || i === 41;
    const digit = ean.charCodeAt(i % ean.length) - 48;
    const on = isGuard || ((digit * 7 + i * 3) % 5 < 2);
    if (on) {
      const gh = isGuard ? barH * 1.12 : barH;
      ctx.fillRect(barAreaX + i * slotW, barTop, Math.max(1, slotW * 0.78), gh);
    }
  }

  ctx.fillStyle = '#111827';
  ctx.font = `700 ${Math.max(8, Math.round(h * 0.18))}px "JetBrains Mono", monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(ean.slice(0, 7) + ' ' + ean.slice(7), x + w * 0.5, y + h * 0.88);
  ctx.restore();
}

/** Small authentic circular Hungarian 50 Ft DRS recycling arrow emblem. */
function draw50FtLogo(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  alpha: number
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#007A4D';
  ctx.lineWidth = Math.max(1.5, r * 0.22);
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.85, 0.2, Math.PI * 1.85);
  ctx.stroke();

  ctx.fillStyle = '#007A4D';
  ctx.font = `800 ${Math.max(7, Math.round(r * 0.82))}px "Plus Jakarta Sans", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('50', cx, cy - r * 0.1);
  ctx.font = `700 ${Math.max(5, Math.round(r * 0.44))}px "Plus Jakarta Sans", sans-serif`;
  ctx.fillText('Ft', cx, cy + r * 0.42);
  ctx.restore();
}

export const RepontContainerCanvas: React.FC<RepontContainerCanvasProps> = ({
  item,
  angleDeg,
  orientation,
  scanProgress,
  acceptAnim,
  rejectFlash,
  isAligned,
  onDragAngleDelta,
  highContrast = false
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragRef = useRef<{ active: boolean; lastX: number }>({ active: false, lastX: 0 });

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;

    const W = c.width;
    const H = c.height;
    ctx.clearRect(0, 0, W, H);

    const cx = W * 0.5;
    const cy = H * 0.52;
    const chuteR = Math.min(W, H) * 0.41;

    // 1) REpont stainless steel intake tunnel housing
    const outerGrad = ctx.createRadialGradient(cx, cy - chuteR * 0.15, chuteR * 0.72, cx, cy, chuteR * 1.18);
    outerGrad.addColorStop(0, '#0f172a');
    outerGrad.addColorStop(0.75, highContrast ? '#111827' : '#334155');
    outerGrad.addColorStop(0.92, highContrast ? '#facc15' : '#cbd5e1');
    outerGrad.addColorStop(1, highContrast ? '#000000' : '#475569');
    ctx.fillStyle = outerGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, chuteR * 1.12, 0, Math.PI * 2);
    ctx.fill();

    // Glowing optical scanner ring around the chute mouth
    const ringColor =
      rejectFlash > 0.1
        ? '#ef4444'
        : scanProgress > 0.05 || acceptAnim > 0.01
        ? '#10b981'
        : isAligned
        ? '#22c55e'
        : '#f59e0b';
    ctx.save();
    ctx.strokeStyle = ringColor;
    ctx.lineWidth = Math.max(4, W * 0.014);
    ctx.shadowColor = ringColor;
    ctx.shadowBlur = acceptAnim > 0 ? 22 : isAligned ? 16 : 8;
    ctx.beginPath();
    ctx.arc(cx, cy, chuteR * 0.99, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Deep dark rubber chute interior
    const innerGrad = ctx.createRadialGradient(cx, cy, chuteR * 0.1, cx, cy, chuteR * 0.95);
    innerGrad.addColorStop(0, '#05070a');
    innerGrad.addColorStop(0.65, '#111827');
    innerGrad.addColorStop(1, '#1e293b');
    ctx.fillStyle = innerGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, chuteR * 0.95, 0, Math.PI * 2);
    ctx.fill();

    // Rubber conveyor guide ribs inside the tunnel
    ctx.save();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.18)';
    ctx.lineWidth = 2;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + i * 26, cy + chuteR * 0.52);
      ctx.lineTo(cx + i * 22, cy + chuteR * 0.9);
      ctx.stroke();
    }
    ctx.restore();

    // Top optical laser scanner window bezel
    const winW = W * 0.3;
    const winH = H * 0.048;
    ctx.save();
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = ringColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(cx - winW * 0.5, H * 0.045, winW, winH, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = ringColor;
    ctx.font = `700 ${Math.round(H * 0.025)}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      rejectFlash > 0.1 ? 'HIBA' : scanProgress > 0.05 ? 'SZKENNELÉS' : isAligned ? 'OK!' : 'LÉZER',
      cx,
      H * 0.045 + winH * 0.5
    );
    ctx.restore();

    if (!item) return;

    // 2) Shake offset on reject, shrink/slide on accept
    const shakeX = rejectFlash > 0 ? Math.sin(rejectFlash * Math.PI * 10) * 14 * rejectFlash : 0;
    const slideScale = Math.max(0.18, 1 - acceptAnim * 0.82);
    const slideAlpha = Math.max(0, 1 - acceptAnim * 0.9);
    const rotRad =
      orientation === 'sideways'
        ? 0.58
        : orientation === 'cap_first'
        ? Math.PI * 0.02
        : -Math.PI * 0.02;

    const p = item.product;
    const isCan = p.kind === 'alu';
    const isGlass = p.kind === 'glass';
    const isDented = item.quirk === 'dented' && !item.fixedDent;
    const isFoggy = item.quirk === 'foggy' && !item.wipedFog;
    const isNonDrs = item.quirk === 'non_drs';

    ctx.save();
    ctx.globalAlpha = slideAlpha;
    ctx.translate(cx + shakeX, cy + 4);
    ctx.scale(slideScale, slideScale);
    ctx.rotate(rotRad);

    // Bottle horizontal dimensions (sitting in the chute facing viewer)
    const bLen = isCan ? W * 0.44 : isGlass ? W * 0.54 : W * 0.58;
    const bRad = isCan ? H * 0.145 : isGlass ? H * 0.13 : H * 0.145;
    const bodyLeft = -bLen * 0.48;
    const bodyW = isCan ? bLen * 0.96 : bLen * 0.72;
    const capSide = orientation === 'cap_first' ? -1 : 1;

    // Flip horizontally if cap points left (bottom-first vs cap-first visual!)
    if (!isCan && capSide === -1) {
      ctx.scale(-1, 1);
    }

    // Soft drop shadow inside chute
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(0, bRad * 1.15, bLen * 0.46, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Draw bottle/can main cylinder body
    const bodyGrad = ctx.createLinearGradient(0, -bRad, 0, bRad);
    bodyGrad.addColorStop(0, '#f8fafc');
    bodyGrad.addColorStop(0.18, p.bodyColor);
    bodyGrad.addColorStop(0.58, p.bodyTint);
    bodyGrad.addColorStop(0.92, '#0f172a');
    bodyGrad.addColorStop(1, '#1e293b');

    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 3;

    ctx.beginPath();
    if (isCan) {
      ctx.roundRect(bodyLeft, -bRad, bodyW, bRad * 2, 14);
    } else {
      const dentOffset = isDented ? 18 : 0;
      const shoulderX = bodyLeft + bodyW;
      const neckX = shoulderX + bLen * 0.18;
      const neckR = isGlass ? bRad * 0.34 : bRad * 0.30;
      // Bottom corner -> top wall (with optional dent!) -> shoulder -> neck
      ctx.moveTo(bodyLeft + 12, -bRad);
      if (isDented) {
        ctx.lineTo(bodyLeft + bodyW * 0.28, -bRad);
        ctx.lineTo(bodyLeft + bodyW * 0.48, -bRad + dentOffset);
        ctx.lineTo(bodyLeft + bodyW * 0.68, -bRad + 3);
      }
      ctx.lineTo(shoulderX - 18, -bRad);
      ctx.quadraticCurveTo(shoulderX + 8, -bRad * 0.85, shoulderX + 14, -neckR);
      ctx.lineTo(neckX, -neckR);
      ctx.lineTo(neckX, neckR);
      ctx.lineTo(shoulderX + 14, neckR);
      ctx.quadraticCurveTo(shoulderX + 8, bRad * 0.85, shoulderX - 18, bRad);
      if (isDented) {
        ctx.lineTo(bodyLeft + bodyW * 0.64, bRad - 2);
        ctx.lineTo(bodyLeft + bodyW * 0.44, bRad - dentOffset * 0.85);
        ctx.lineTo(bodyLeft + bodyW * 0.26, bRad);
      }
      ctx.lineTo(bodyLeft + 12, bRad);
      ctx.quadraticCurveTo(bodyLeft - 6, bRad * 0.85, bodyLeft - 6, 0);
      ctx.quadraticCurveTo(bodyLeft - 6, -bRad * 0.85, bodyLeft + 12, -bRad);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Aluminum rims or bottle cap
    if (isCan) {
      ctx.fillStyle = '#e2e8f0';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(bodyLeft + 4, 0, 11, bRad * 0.94, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(bodyLeft + bodyW - 4, 0, 11, bRad * 0.94, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      const neckX = bodyLeft + bodyW + bLen * 0.18;
      const capR = isGlass ? bRad * 0.38 : bRad * 0.34;
      ctx.fillStyle = p.capColor;
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(neckX - 6, -capR, 24, capR * 2, 5);
      ctx.fill();
      ctx.stroke();
      // Cap ridges
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 1.5;
      for (let ry = -capR + 6; ry < capR - 4; ry += 6) {
        ctx.beginPath();
        ctx.moveTo(neckX - 2, ry);
        ctx.lineTo(neckX + 14, ry);
        ctx.stroke();
      }
    }

    // Wrap label band around cylinder
    const lblX = isCan ? bodyLeft + 16 : bodyLeft + bodyW * 0.22;
    const lblW = isCan ? bodyW - 32 : bodyW * 0.56;
    const lblGrad = ctx.createLinearGradient(0, -bRad, 0, bRad);
    lblGrad.addColorStop(0, p.labelAccent);
    lblGrad.addColorStop(0.22, p.labelColor);
    lblGrad.addColorStop(0.76, p.labelColor);
    lblGrad.addColorStop(1, '#111827');

    ctx.save();
    ctx.beginPath();
    ctx.rect(lblX, -bRad + 2, lblW, (bRad - 2) * 2);
    ctx.clip();
    ctx.fillStyle = lblGrad;
    ctx.fillRect(lblX, -bRad + 2, lblW, (bRad - 2) * 2);

    // Undo horizontal cap-first mirror so barcode & brand text always read legibly!
    if (!isCan && capSide === -1) {
      ctx.scale(-1, 1);
    }

    const effectiveLblCenter = (!isCan && capSide === -1) ? -(lblX + lblW * 0.5) : lblX + lblW * 0.5;

    // 360° cylindrical projection of:
    // - 0°: EAN-13 barcode + 50 Ft logo (scanner target!)
    // - 180°: Parody Hungarian brand name & flavor
    const barcodeDelta = getShortestAngleDiffDeg(angleDeg, 0);
    const frontDelta = getShortestAngleDiffDeg(angleDeg, 180);

    // Brand face (180°)
    if (Math.abs(frontDelta) < 92) {
      const fr = (frontDelta * Math.PI) / 180;
      const yOffset = Math.sin(fr) * bRad * 0.72;
      const ySquash = Math.max(0.18, Math.cos(fr));
      ctx.save();
      ctx.translate(effectiveLblCenter, yOffset);
      ctx.scale(1, ySquash);
      ctx.fillStyle = p.textColor;
      ctx.font = `900 ${Math.round(bRad * 0.42)}px "Barlow Condensed", "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(p.brand, 0, -6);
      ctx.font = `600 ${Math.round(bRad * 0.2)}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillStyle = p.labelAccent;
      ctx.fillText(`${p.flavor} · ${p.volume}`, 0, 14);
      ctx.restore();
    }

    // Barcode + 50 Ft DRS face (0° — needs to face upward toward scanner laser!)
    if (Math.abs(barcodeDelta) < 88) {
      const br = (barcodeDelta * Math.PI) / 180;
      const yOffset = Math.sin(br) * bRad * 0.76;
      const ySquash = Math.max(0.12, Math.cos(br));
      ctx.save();
      ctx.translate(effectiveLblCenter, yOffset);
      ctx.scale(1, ySquash);
      const bcW = Math.min(118, lblW * 0.78);
      const bcH = Math.min(54, bRad * 0.88);
      drawEanBars(ctx, p.ean13, -bcW * 0.52, -bcH * 0.5, bcW * 0.76, bcH, isFoggy ? 0.52 : 1);
      if (!isNonDrs) {
        draw50FtLogo(ctx, bcW * 0.42, 0, bcH * 0.36, 1);
      } else {
        ctx.fillStyle = '#ef4444';
        ctx.font = '800 10px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('NINCS', bcW * 0.42, -5);
        ctx.fillText('50 Ft', bcW * 0.42, 6);
      }
      ctx.restore();
    }

    // Glossy cylindrical highlight streak
    const shineGrad = ctx.createLinearGradient(0, -bRad, 0, -bRad * 0.2);
    shineGrad.addColorStop(0, 'rgba(255,255,255,0)');
    shineGrad.addColorStop(0.45, 'rgba(255,255,255,0.34)');
    shineGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = shineGrad;
    ctx.fillRect(-lblW, -bRad + 4, lblW * 2, bRad * 0.55);

    // Condensation droplets / foggy smear overlay if quirk === 'foggy'
    if (isFoggy) {
      ctx.fillStyle = 'rgba(226, 232, 240, 0.55)';
      for (let i = 0; i < 16; i++) {
        const dx = effectiveLblCenter + Math.sin(i * 2.7) * lblW * 0.42;
        const dy = Math.cos(i * 3.9) * bRad * 0.62;
        const dr = 4 + (i % 4) * 3;
        ctx.beginPath();
        ctx.ellipse(dx, dy, dr * 1.4, dr, 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();

    // Non-DRS subtle warning stamp
    if (isNonDrs) {
      ctx.save();
      if (!isCan && capSide === -1) ctx.scale(-1, 1);
      ctx.rotate(-0.18);
      ctx.fillStyle = 'rgba(220, 38, 38, 0.92)';
      ctx.fillRect(-52, -13, 104, 26);
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 11px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('NEM VISSZAVÁLTHATÓ', 0, 1);
      ctx.restore();
    }

    // Dented crease marks overlay
    if (isDented) {
      ctx.save();
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-18, -bRad + 16);
      ctx.lineTo(0, -14);
      ctx.lineTo(14, 18);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();

    // 3) Live vertical scanning laser beam sweeping down from the top window
    if (acceptAnim === 0) {
      const laserColor =
        rejectFlash > 0.1
          ? 'rgba(239, 68, 68, 0.85)'
          : isAligned
          ? 'rgba(16, 185, 129, 0.72)'
          : 'rgba(245, 158, 11, 0.35)';
      ctx.save();
      const beamGrad = ctx.createLinearGradient(0, H * 0.09, 0, cy + 40);
      beamGrad.addColorStop(0, laserColor);
      beamGrad.addColorStop(1, 'rgba(16, 185, 129, 0)');
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(cx - 28, H * 0.09);
      ctx.lineTo(cx + 28, H * 0.09);
      ctx.lineTo(cx + 76, cy + 36);
      ctx.lineTo(cx - 76, cy + 36);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // 4) Progress arc right on the intake ring while barcode locks on
    if (scanProgress > 0.01 && acceptAnim === 0) {
      ctx.save();
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(cx, cy, chuteR * 0.99, -Math.PI * 0.5, -Math.PI * 0.5 + scanProgress * Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }, [item, angleDeg, orientation, scanProgress, acceptAnim, rejectFlash, isAligned, highContrast]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    dragRef.current = { active: true, lastX: e.clientX };
    (e.currentTarget as HTMLCanvasElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.lastX;
    dragRef.current.lastX = e.clientX;
    if (Math.abs(dx) > 0.2) {
      onDragAngleDelta(dx * 1.45);
    }
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  return (
    <canvas
      ref={canvasRef}
      width={380}
      height={290}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onWheel={(e) => {
        e.preventDefault();
        onDragAngleDelta(e.deltaY > 0 ? 18 : -18);
      }}
      className="w-full max-w-[380px] aspect-[380/290] mx-auto cursor-grab active:cursor-grabbing select-none touch-none rounded-lg"
      aria-label="Palack forgatása a vonalkód beolvasásához"
    />
  );
};
