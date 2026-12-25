import {
  DetailedDrawContext,
  OUT,
  computeBob,
  drawAura,
  drawExpressiveEyes,
  drawGroundShadow,
  drawLegsAndBoots,
  drawSparkle,
  getRimColor,
  isBlinking,
  outlineRect,
  pick,
  px
} from './detailedUtils';
import { GLOVE_DARK, PixelBuffer64, Ramp4, SKIN_WARM } from './pixel16Bit';

export function drawDetailed1to10(speciesId: string, d: DetailedDrawContext): boolean {
  const { ctx, t, isShiny, highlighted, animState } = d;
  const bob = computeBob(d);
  const blink = isBlinking(d);
  const rim = getRimColor(d.rimTheme);
  const lunge = animState === 'lunge' ? 3 : 0;
  const hitShift = animState === 'hit' ? -2 : 0;

  if (highlighted) {
    drawAura(ctx, 32, 30, 31, 'rgba(253,224,71,0.36)', 'rgba(251,191,36,0.14)');
  }

  switch (speciesId) {
    case 'flakonos_feri': {
      // #1 Flakonos Feri — 16-bit sculpted tracksuit trainer with ribbed knit beanie & sloshing 2L Koccintós PET
      const jacket: Ramp4 = isShiny
        ? { deep: '#064e3b', sh: '#0f766e', base: '#14b8a6', hi: '#5eead4', spec: '#ccfbf1' }
        : { deep: '#172554', sh: '#1e3a8a', base: '#2563eb', hi: '#60a5fa', spec: '#bfdbfe' };
      const pants: Ramp4 = isShiny
        ? { deep: '#134e4a', sh: '#115e59', base: '#0f766e', hi: '#2dd4bf' }
        : { deep: '#172038', sh: '#243252', base: '#334670', hi: '#536d9e' };
      const hat: Ramp4 = isShiny
        ? { deep: '#451a03', sh: '#92400e', base: '#d97706', hi: '#fbbf24', spec: '#fef3c7' }
        : { deep: '#2e1042', sh: '#581c87', base: '#7e22ce', hi: '#c084fc', spec: '#f3e8ff' };
      const hair: Ramp4 = isShiny
        ? { deep: '#1e293b', sh: '#475569', base: '#94a3b8', hi: '#e2e8f0' }
        : { deep: '#3b1d12', sh: '#5c2c1c', base: '#854229', hi: '#b86842' };
      const shoeUp: Ramp4 = isShiny
        ? { deep: '#042f2e', sh: '#0f766e', base: '#0d9488', hi: '#5eead4' }
        : { deep: '#172554', sh: '#1d4ed8', base: '#2563eb', hi: '#60a5fa' };
      const wine: Ramp4 = isShiny
        ? { deep: '#0c4a6e', sh: '#0284c7', base: '#0ea5e9', hi: '#7dd3fc', spec: '#e0f2fe' }
        : { deep: '#4c0519', sh: '#881337', base: '#be123c', hi: '#fb7185', spec: '#ffe4e6' };
      const labelGold: Ramp4 = { deep: '#78350f', sh: '#b45309', base: '#eab308', hi: '#fde047', spec: '#fef9c3' };
      const shirt: Ramp4 = { deep: '#94a3b8', sh: '#cbd5e1', base: '#e2e8f0', hi: '#ffffff' };

      drawGroundShadow(ctx, 28, 59.5, 16);
      if (isShiny) drawAura(ctx, 30, 32, 26, 'rgba(94,234,212,0.18)', 'rgba(94,234,212,0)');

      const pb = new PixelBuffer64(ctx);
      const cx = 27 + hitShift;
      const step = Math.round(Math.sin(t * 3.1) * 0.7);
      const bSway = Math.round(Math.sin(t * 4.5) * (animState === 'lunge' ? 2.2 : 0.9));

      // Baggy cuffed tracksuit legs & chunky 16-bit sneakers
      pb.roundRect(cx - 10, 44, 8, 9, 2, pants, '#0b0e17');
      pb.roundRect(cx + 2, 44, 8, 9, 2, pants, '#0b0e17');
      pb.rect(cx - 9, 45, 2, 7, '#f1f5f9');
      pb.rect(cx + 7, 45, 2, 7, '#f1f5f9');
      pb.drawChunkyShoe(cx - 6, 59 - Math.max(0, step), shoeUp, hat, '#f1f5f9', '#facc15');
      pb.drawChunkyShoe(cx + 6, 59 - Math.max(0, -step), shoeUp, hat, '#f1f5f9', '#facc15');

      // Sculpted layered tracksuit torso over white tee + belt/zipper
      pb.roundRect(cx - 11, 29 + bob, 22, 17, 4, jacket, '#0b0e17');
      pb.roundRect(cx - 4, 30 + bob, 8, 15, 1, shirt, '#334155');
      // Adidas-style chest stripes & gold zipper pull
      pb.rect(cx - 9, 31 + bob, 2, 13, '#f8fafc');
      pb.rect(cx + 7, 31 + bob, 2, 13, '#f8fafc');
      pb.rect(cx - 1, 31 + bob, 2, 14, '#94a3b8');
      pb.rect(cx - 10, 42 + bob, 20, 2, jacket.deep);
      pb.rect(cx - 1, 41 + bob, 2, 2, '#facc15');
      // Warm rim lighting along left shoulder
      pb.rect(cx - 10, 30 + bob, 1, 12, rim);

      // Left arm & chunky fingerless glove
      pb.roundRect(cx - 16, 31 + bob, 6, 12, 3, jacket, '#0b0e17');
      pb.rect(cx - 14, 32 + bob, 2, 9, '#f1f5f9');
      pb.drawGlovedHand(cx - 13, 44 + bob, SKIN_WARM, GLOVE_DARK);

      // Right arm reaching out to grip 2L PET bottle
      pb.roundRect(cx + 10, 31 + bob, 7, 10, 3, jacket, '#0b0e17');
      pb.rect(cx + 13, 32 + bob, 2, 7, '#f1f5f9');

      // Raised collar framing neck
      pb.roundRect(cx - 8, 26 + bob, 16, 5, 2, jacket, '#0b0e17');
      pb.rect(cx - 4, 26 + bob, 8, 3, SKIN_WARM.sh);

      // Spiky messy brown hair tufts fanning out wide (exact hero silhouette vibe!)
      pb.tuft(cx - 17, 20 + bob, cx - 9, 15 + bob, cx - 10, 23 + bob, hair.base, hair.hi);
      pb.tuft(cx - 15, 24 + bob, cx - 8, 19 + bob, cx - 7, 26 + bob, hair.sh);
      pb.tuft(cx + 17, 20 + bob, cx + 9, 15 + bob, cx + 10, 23 + bob, hair.base, hair.hi);
      pb.tuft(cx + 15, 24 + bob, cx + 8, 19 + bob, cx + 7, 26 + bob, hair.sh);

      // Sculpted rounded 16-bit head, ears, warm blush & cocky toothy grin
      pb.ellipse(cx - 10, 20 + bob, 2.6, 3.0, SKIN_WARM, '#0b0e17');
      pb.ellipse(cx + 10, 20 + bob, 2.6, 3.0, SKIN_WARM, '#0b0e17');
      pb.ellipse(cx, 19.5 + bob, 9.8, 8.6, SKIN_WARM, '#0b0e17');
      // Subtle warm cheeks, nose shadow & stubble grin
      pb.rect(cx - 7, 22 + bob, 3, 2, '#f08d76', 130);
      pb.rect(cx + 4, 22 + bob, 3, 2, '#f08d76', 130);
      pb.rect(cx - 1, 21 + bob, 2, 2, SKIN_WARM.sh);
      for (let sx = cx - 5; sx <= cx + 5; sx += 2) pb.set(sx, 26 + bob, hair.deep, 170);
      pb.rect(cx - 3, 24 + bob, 6, 2, '#7f1d1d');
      pb.rect(cx - 2, 24 + bob, 4, 1, '#ffffff');
      pb.drawAnimeEyes(
        cx - 7,
        cx + 2,
        16 + bob,
        isShiny ? '#0d9488' : '#b45309',
        isShiny ? '#115e59' : '#451a03',
        hair.deep,
        { blink, angry: animState === 'lunge' }
      );

      // Thick rounded ribbed purple knit beanie with chunky pom-pom
      pb.ellipse(cx, 10.5 + bob, 11.4, 7.2, hat, '#0b0e17');
      pb.roundRect(cx - 12, 11 + bob, 24, 5, 2, hat, '#0b0e17');
      for (let rx = cx - 9; rx <= cx + 9; rx += 3) {
        pb.rect(rx, 12 + bob, 1, 3, hat.deep);
        pb.rect(rx + 1, 12 + bob, 1, 3, hat.hi);
      }
      pb.ellipse(cx, 3.6 + bob, 3.4, 2.8, hat, '#0b0e17');
      pb.set(cx - 1, 2 + bob, hat.spec ?? '#ffffff');
      pb.rect(cx - 9, 6 + bob, 3, 2, rim);

      // Huge glossy 2L Koccintós PET bottle sloshing with animated ruby wine!
      const bx = 48 + lunge;
      const by = 32 + bob + bSway;
      pb.roundRect(bx - 6, by - 12, 12, 25, 4, wine, '#0b0e17');
      pb.ellipse(bx, by - 11, 5.4, 4.2, wine, '#0b0e17');
      pb.roundRect(bx - 3, by - 17, 6, 4, 1, shirt, '#0b0e17');
      // Animated sloshing wine wave & plastic glass highlight
      const slosh = Math.sin(t * 6.2) > 0 ? 1 : 0;
      pb.rect(bx - 5, by - 8 + slosh, 10, 2, wine.hi);
      pb.rect(bx - 4, by - 9, 2, 19, wine.spec ?? '#ffffff', 165);
      pb.set(bx - 3, by - 12, '#ffffff');
      // Iconic curved golden Koccintós label
      pb.roundRect(bx - 6, by - 2, 12, 7, 1, labelGold, '#0b0e17');
      pb.rect(bx - 4, by + 1, 8, 2, '#991b1b');
      pb.set(bx - 2, by + 1, '#fef08a');
      // Chunky fingerless hand wrapped around bottle
      pb.drawGlovedHand(bx - 6, by + 6, SKIN_WARM, GLOVE_DARK);

      if (animState === 'lunge') {
        pb.ellipse(bx + 2, by - 20, 2.2, 2.2, wine);
        pb.set(bx + 6, by - 16, '#fef08a');
      }

      pb.autoOutline('#090b12');
      pb.blitToCanvas();
      return true;
    }

    case 'kannas_kazmer': {
      // #2 Kannás Kázmér — wine knight in weathered burgundy coat, steel cap, huge swaying 5L canister
      const coat = pick(isShiny, '#5b1d36', '#1e3a5f');
      const coatHi = pick(isShiny, '#9f2a56', '#3b82f6');
      const coatSh = pick(isShiny, '#310d1b', '#0f172a');
      const jug = pick(isShiny, '#7c1d3d', '#0284c7');
      const jugHi = pick(isShiny, '#f43f5e', '#7dd3fc');
      const gold = '#f59e0b';

      drawGroundShadow(ctx, 31, 59, 21);
      drawAura(ctx, 46, 36, 16, 'rgba(190,18,60,0.28)', 'rgba(190,18,60,0)');
      drawLegsAndBoots(ctx, 18 + hitShift, 49, '#292524', '#57534e', '#44403c', '#a8a29e', 0, 6);

      // Bulky armor-coat + shoulder pauldrons
      outlineRect(ctx, 12 + hitShift, 28 + bob, 30, 23, coat, OUT, coatHi, coatSh);
      outlineRect(ctx, 10 + hitShift, 27 + bob, 9, 8, '#475569', OUT, '#94a3b8', '#1e293b');
      outlineRect(ctx, 35 + hitShift, 27 + bob, 9, 8, '#475569', OUT, '#94a3b8', '#1e293b');
      // Gold belt & bottle-cap buckle
      outlineRect(ctx, 12 + hitShift, 42 + bob, 30, 4, '#451a03', OUT, '#92400e');
      outlineRect(ctx, 24 + hitShift, 41 + bob, 6, 6, gold, OUT, '#fef08a', '#92400e');
      px(ctx, 12 + hitShift, 29 + bob, 1, 18, rim);

      // Head + knight mustache & stubble
      outlineRect(ctx, 18 + hitShift, 12 + bob, 19, 16, '#eab292', OUT, '#ffd5bc', '#b87d60');
      drawExpressiveEyes(ctx, 21 + hitShift, 29 + hitShift, 17 + bob, blink, '#3b2419', '#0f172a', true);
      px(ctx, 20 + hitShift, 23 + bob, 15, 3, '#451a03');
      px(ctx, 22 + hitShift, 22 + bob, 11, 2, '#78350f');
      // Steel bucket-cap with burgundy feather
      outlineRect(ctx, 15 + hitShift, 5 + bob, 25, 8, '#475569', OUT, '#cbd5e1', '#1e293b');
      outlineRect(ctx, 13 + hitShift, 11 + bob, 29, 3, '#334155', OUT, '#94a3b8');
      outlineRect(ctx, 36 + hitShift, 2 + bob, 4, 7, '#e11d48', OUT, '#fda4af');

      // Huge swaying 5L wine canister (Kannás)
      const sway = Math.round(Math.sin(t * 3.8) * (animState === 'lunge' ? 2.5 : 1));
      outlineRect(ctx, 41 + lunge, 21 + bob + sway, 17, 25, jug, OUT, jugHi, '#4c0519');
      outlineRect(ctx, 45 + lunge, 16 + bob + sway, 9, 5, '#cbd5e1', OUT, '#ffffff', '#64748b'); // handle
      outlineRect(ctx, 47 + lunge, 18 + bob + sway, 5, 3, OUT);
      outlineRect(ctx, 43 + lunge, 30 + bob + sway, 13, 8, '#facc15', OUT, '#fef08a', '#b45309');
      px(ctx, 45 + lunge, 33 + bob + sway, 9, 2, '#7f1d1d');
      px(ctx, 43 + lunge, 23 + bob + sway, 2, 18, 'rgba(255,255,255,0.42)');
      // Bubbles rising out of jug spout
      const b1 = (t * 14) % 10;
      px(ctx, 48 + lunge, 15 - b1, 2, 2, jugHi);
      px(ctx, 51 + lunge, 13 - ((t * 11 + 4) % 10), 2, 2, '#fde047');
      return true;
    }

    case 'szotyis_sanyi': {
      // #3 Szotyis Sanyi — 16-bit sculpted retro windbreaker, amber baseball cap, bulging szotyi bag & flying seeds
      const jacket: Ramp4 = isShiny
        ? { deep: '#2e1065', sh: '#5b21b6', base: '#7c3aed', hi: '#c4b5fd', spec: '#ede9fe' }
        : { deep: '#064e3b', sh: '#0f766e', base: '#10b981', hi: '#6ee7b7', spec: '#d1fae5' };
      const cap: Ramp4 = isShiny
        ? { deep: '#4c0519', sh: '#9f1239', base: '#e11d48', hi: '#fb7185', spec: '#ffe4e6' }
        : { deep: '#78350f', sh: '#c2410c', base: '#ea580c', hi: '#fb923c', spec: '#fed7aa' };
      const brim: Ramp4 = { deep: '#172038', sh: '#2b3c60', base: '#3d5685', hi: '#6c8ec2' };
      const pants: Ramp4 = isShiny
        ? { deep: '#1e1b4b', sh: '#312e81', base: '#4338ca', hi: '#818cf8' }
        : { deep: '#172038', sh: '#263452', base: '#36486e', hi: '#5a73a3' };
      const hair: Ramp4 = isShiny
        ? { deep: '#27272a', sh: '#52525b', base: '#a1a1aa', hi: '#e4e4e7' }
        : { deep: '#3b1d12', sh: '#63301c', base: '#8c4628', hi: '#c27046' };
      const bagGold: Ramp4 = { deep: '#78350f', sh: '#b45309', base: '#f59e0b', hi: '#fde047', spec: '#fef9c3' };
      const shoeUp: Ramp4 = isShiny
        ? { deep: '#4c0519', sh: '#9f1239', base: '#e11d48', hi: '#fb7185' }
        : { deep: '#78350f', sh: '#c2410c', base: '#ea580c', hi: '#fdba74' };

      drawGroundShadow(ctx, 30, 59.5, 16);
      if (isShiny) drawAura(ctx, 31, 32, 26, 'rgba(196,181,253,0.18)', 'rgba(196,181,253,0)');

      const pb = new PixelBuffer64(ctx);
      const cx = 30 + hitShift;
      const step = Math.round(Math.cos(t * 4.0) * 0.8);
      const flick = Math.round(Math.sin(t * 8.5) * (animState === 'lunge' ? 2.6 : 1.3));

      // Cuffed shorts & chunky sneakers
      pb.roundRect(cx - 10, 44, 8, 9, 2, pants, '#0b0e17');
      pb.roundRect(cx + 2, 44, 8, 9, 2, pants, '#0b0e17');
      pb.rect(cx - 9, 50, 7, 2, pants.hi);
      pb.rect(cx + 3, 50, 7, 2, pants.hi);
      pb.drawChunkyShoe(cx - 6, 59 - Math.max(0, step), shoeUp, brim, '#f8fafc', '#facc15');
      pb.drawChunkyShoe(cx + 6, 59 - Math.max(0, -step), shoeUp, brim, '#f8fafc', '#facc15');

      // Sculpted retro windbreaker with bold golden V-chest band & silver belt buckle
      pb.roundRect(cx - 11, 29 + bob, 22, 17, 4, jacket, '#0b0e17');
      pb.rect(cx - 10, 31 + bob, 20, 4, '#eab308');
      pb.rect(cx - 9, 31 + bob, 18, 2, '#fef08a');
      pb.rect(cx - 10, 42 + bob, 20, 2, '#451a03');
      pb.roundRect(cx - 2, 41 + bob, 4, 3, 0, { deep: '#475569', sh: '#94a3b8', base: '#e2e8f0', hi: '#ffffff' });
      pb.rect(cx - 1, 35 + bob, 2, 6, jacket.deep);
      pb.rect(cx - 10, 30 + bob, 1, 11, rim);

      // Right flicking arm & fingerless glove
      pb.roundRect(cx + 10, 30 + bob, 6, 10, 3, jacket, '#0b0e17');
      pb.rect(cx + 10, 36 + bob, 6, 2, '#f8fafc');
      pb.drawGlovedHand(cx + 15 + lunge, 27 + bob + flick, SKIN_WARM, GLOVE_DARK);

      // Bulging rounded bright-yellow Szotyi bag hugged by left arm
      pb.ellipse(cx - 14, 41 + bob, 8.2, 8.8, bagGold, '#0b0e17');
      pb.roundRect(cx - 20, 32 + bob, 12, 4, 1, bagGold, '#0b0e17');
      pb.roundRect(cx - 18, 37 + bob, 8, 6, 1, { deep: '#090b12', sh: '#111827', base: '#1e293b', hi: '#334155' });
      pb.rect(cx - 16, 39 + bob, 4, 2, '#fde047');
      pb.drawGlovedHand(cx - 10, 43 + bob, SKIN_WARM, GLOVE_DARK);

      // Collar
      pb.roundRect(cx - 8, 26 + bob, 16, 5, 2, jacket, '#0b0e17');
      pb.rect(cx - 4, 26 + bob, 8, 3, SKIN_WARM.sh);

      // Spiky flaring 16-bit hair tufts
      pb.tuft(cx - 17, 19 + bob, cx - 8, 14 + bob, cx - 9, 22 + bob, hair.base, hair.hi);
      pb.tuft(cx - 15, 24 + bob, cx - 8, 19 + bob, cx - 8, 25 + bob, hair.sh);
      pb.tuft(cx + 16, 19 + bob, cx + 8, 14 + bob, cx + 9, 22 + bob, hair.base, hair.hi);

      // Rounded expressive face + cocky smirk with sunflower seed shell!
      pb.ellipse(cx - 10, 20 + bob, 2.5, 3.0, SKIN_WARM, '#0b0e17');
      pb.ellipse(cx + 10, 20 + bob, 2.5, 3.0, SKIN_WARM, '#0b0e17');
      pb.ellipse(cx, 19.5 + bob, 9.6, 8.5, SKIN_WARM, '#0b0e17');
      pb.rect(cx - 7, 22 + bob, 3, 2, '#f08d76', 120);
      pb.rect(cx + 4, 22 + bob, 3, 2, '#f08d76', 120);
      pb.rect(cx - 1, 21 + bob, 2, 2, SKIN_WARM.sh);
      pb.rect(cx - 3, 24 + bob, 7, 2, '#7c2d12');
      pb.rect(cx - 2, 24 + bob, 5, 1, '#ffffff');
      // Sunflower seed sticking out corner of mouth
      pb.rect(cx + 4, 24 + bob, 4, 2, '#0f172a');
      pb.rect(cx + 5, 24 + bob, 2, 1, '#fef08a');
      pb.drawAnimeEyes(
        cx - 7,
        cx + 2,
        16 + bob,
        isShiny ? '#9333ea' : '#0284c7',
        isShiny ? '#581c87' : '#0c4a6e',
        hair.deep,
        { blink, angry: animState === 'lunge' }
      );

      // Rounded 16-bit baseball cap with white crest patch & curved forward-right brim
      pb.ellipse(cx, 10.5 + bob, 11.4, 7.6, cap, '#0b0e17');
      pb.roundRect(cx - 11, 10 + bob, 22, 4, 2, brim, '#0b0e17');
      pb.ellipse(cx + 5.2, 12.6 + bob, 9.2, 2.8, brim, '#0b0e17');
      pb.roundRect(cx - 2, 5 + bob, 6, 4, 1, { deep: '#cbd5e1', sh: '#e2e8f0', base: '#f8fafc', hi: '#ffffff' }, '#0b0e17');
      pb.rect(cx, 6 + bob, 2, 2, '#dc2626');
      pb.rect(cx - 9, 6 + bob, 3, 2, rim);

      // Animated spinning striped szotyi shells flying outward!
      const count = animState === 'lunge' ? 4 : 3;
      for (let s = 0; s < count; s++) {
        const prog = (t * (animState === 'lunge' ? 2.6 : 1.5) + s * 0.28) % 1;
        const sx = cx + 8 + lunge + prog * 21;
        const sy = 23 + bob - Math.sin(prog * Math.PI) * 14 + s * 2.4;
        pb.rect(sx, sy, 3, 2, '#0f172a');
        pb.set(sx + 1, sy, '#fef08a');
        pb.set(sx + 1, sy + 1, '#ffffff');
      }

      pb.autoOutline('#090b12');
      pb.blitToCanvas();
      return true;
    }

    case 'pirosarany_pista': {
      // #4 Pirosarany Pista — spicy crimson folk jacket, Hussar cap, blazing Piros Arany tube
      const jacket = pick(isShiny, '#991b1b', '#c2410c');
      const jacketHi = pick(isShiny, '#ef4444', '#fb923c');
      const gold = '#facc15';

      drawGroundShadow(ctx, 31, 59, 19);
      drawAura(ctx, 46, 28, 17, 'rgba(239,68,68,0.34)', 'rgba(234,88,12,0)');
      drawLegsAndBoots(ctx, 18 + hitShift, 49, '#1e293b', '#475569', '#450a0a', '#b91c1c', 0, 5);

      // Folk Hussar jacket with golden frogs/braids
      outlineRect(ctx, 15 + hitShift, 29 + bob, 26, 22, jacket, OUT, jacketHi, '#450a0a');
      for (let ry = 33; ry <= 45; ry += 4) {
        px(ctx, 21 + hitShift, ry + bob, 14, 2, gold);
        px(ctx, 27 + hitShift, ry - 1 + bob, 2, 4, '#fef08a');
      }
      px(ctx, 15 + hitShift, 30 + bob, 1, 19, rim);

      // Head + bold curled Hungarian mustache
      outlineRect(ctx, 19 + hitShift, 12 + bob, 19, 16, '#f0b899', OUT, '#ffd8be', '#c7886b');
      drawExpressiveEyes(ctx, 21 + hitShift, 30 + hitShift, 17 + bob, blink, '#450a0a', '#7f1d1d', true);
      px(ctx, 18 + hitShift, 23 + bob, 21, 2, '#3b1d0f');
      px(ctx, 17 + hitShift, 21 + bob, 2, 2, '#3b1d0f');
      px(ctx, 38 + hitShift, 21 + bob, 2, 2, '#3b1d0f');

      // Tall paprika-red Hussar shako with golden plume
      outlineRect(ctx, 18 + hitShift, 3 + bob, 21, 10, '#7f1d1d', OUT, '#dc2626', '#450a0a');
      px(ctx, 19 + hitShift, 6 + bob, 19, 2, gold);
      outlineRect(ctx, 26 + hitShift, 0 + bob, 5, 4, gold, OUT, '#fef08a');
      outlineRect(ctx, 17 + hitShift, 11 + bob, 23, 2, '#0f172a', OUT);

      // Giant glowing Piros Arany paprika tube spraying animated embers!
      const squeeze = Math.round(Math.sin(t * 7) * 1.2);
      outlineRect(ctx, 39 + lunge, 32 + bob, 6, 10, jacket, OUT, jacketHi);
      outlineRect(ctx, 42 + lunge, 22 + bob + squeeze, 13, 22, '#dc2626', OUT, '#f87171', '#7f1d1d');
      outlineRect(ctx, 42 + lunge, 28 + bob + squeeze, 13, 7, '#f8fafc', OUT, '#ffffff', '#cbd5e1');
      px(ctx, 44 + lunge, 30 + bob + squeeze, 9, 3, '#dc2626');
      outlineRect(ctx, 46 + lunge, 17 + bob + squeeze, 5, 5, '#fef08a', OUT, '#ffffff');
      // Blazing chili embers
      for (let i = 0; i < 4; i++) {
        const p = (t * (animState === 'lunge' ? 3.2 : 1.9) + i * 0.25) % 1;
        const ex = 48 + lunge + Math.sin(t * 5 + i * 2) * 5;
        const ey = 16 + bob - p * 14;
        px(ctx, ex, ey, 3, 3, i % 2 === 0 ? '#fde047' : '#f97316');
      }
      return true;
    }

    case 'aluljaro_arpi': {
      // #5 Aluljáró Árpi — 16-bit sculpted charcoal hoodie, swaying crimson scarf & shaking golden coin cup
      const hood: Ramp4 = isShiny
        ? { deep: '#1e1b4b', sh: '#312e81', base: '#4f46e5', hi: '#818cf8', spec: '#e0e7ff' }
        : { deep: '#0f172a', sh: '#1e293b', base: '#334155', hi: '#64748b', spec: '#cbd5e1' };
      const hoodInner: Ramp4 = { deep: '#060911', sh: '#0f172a', base: '#1e293b', hi: '#334155' };
      const scarf: Ramp4 = isShiny
        ? { deep: '#064e3b', sh: '#047857', base: '#10b981', hi: '#6ee7b7', spec: '#d1fae5' }
        : { deep: '#4c0519', sh: '#881337', base: '#be123c', hi: '#fb7185', spec: '#ffe4e6' };
      const pants: Ramp4 = { deep: '#0f1626', sh: '#1e2a40', base: '#2c3d59', hi: '#4e658a' };
      const goldCup: Ramp4 = { deep: '#78350f', sh: '#b45309', base: '#eab308', hi: '#fde047', spec: '#ffffff' };
      const shoeUp: Ramp4 = isShiny
        ? { deep: '#064e3b', sh: '#047857', base: '#059669', hi: '#6ee7b7' }
        : { deep: '#0f172a', sh: '#1e293b', base: '#334155', hi: '#64748b' };

      drawGroundShadow(ctx, 29, 59.5, 16);
      if (isShiny) drawAura(ctx, 30, 32, 26, 'rgba(110,231,183,0.18)', 'rgba(110,231,183,0)');

      const pb = new PixelBuffer64(ctx);
      const cx = 27 + hitShift;
      const tailWave = Math.round(Math.sin(t * 4.2) * 1.9);
      const shakeX = Math.round(Math.sin(t * 13) * (animState === 'lunge' ? 2.5 : 1.3));
      const shakeY = Math.round(Math.cos(t * 13) * 0.9);

      // Cuffed slate jeans & dark chunky boots
      pb.roundRect(cx - 10, 44, 8, 9, 2, pants, '#0b0e17');
      pb.roundRect(cx + 2, 44, 8, 9, 2, pants, '#0b0e17');
      pb.drawChunkyShoe(cx - 6, 59, shoeUp, scarf, '#cbd5e1', '#facc15');
      pb.drawChunkyShoe(cx + 6, 59, shoeUp, scarf, '#cbd5e1', '#facc15');

      // Bulky layered hoodie torso & rounded kangaroo pocket
      pb.roundRect(cx - 12, 28 + bob, 24, 18, 5, hood, '#0b0e17');
      pb.roundRect(cx - 7, 39 + bob, 14, 6, 2, hoodInner, '#0b0e17');
      pb.rect(cx - 11, 29 + bob, 1, 13, rim);

      // Left arm & chunky fingerless glove
      pb.roundRect(cx - 16, 31 + bob, 6, 12, 3, hood, '#0b0e17');
      pb.drawGlovedHand(cx - 13, 44 + bob, SKIN_WARM, GLOVE_DARK);

      // Right arm reaching out holding the coin cup
      pb.roundRect(cx + 10, 31 + bob, 7, 10, 3, hood, '#0b0e17');

      // Oversized sculpted cozy rounded hood framing face
      pb.ellipse(cx, 18 + bob, 13.5, 13.0, hood, '#0b0e17');
      pb.ellipse(cx, 19.2 + bob, 10.6, 9.6, hoodInner, '#0b0e17');
      // Rim highlight across hood crest
      pb.rect(cx - 8, 7 + bob, 4, 2, hood.spec ?? '#cbd5e1');
      pb.rect(cx - 11, 12 + bob, 2, 6, rim);

      // Warm face inside hood + sleepy-cool expressive anime eyes & subtle stubble
      pb.ellipse(cx, 20.5 + bob, 8.6, 7.6, SKIN_WARM, '#0b0e17');
      // Soft hood cast shadow over forehead
      pb.rect(cx - 7, 14 + bob, 14, 2, SKIN_WARM.sh);
      pb.rect(cx - 1, 22 + bob, 2, 2, SKIN_WARM.sh);
      for (let sx = cx - 5; sx <= cx + 5; sx += 2) pb.set(sx, 26 + bob, '#3f2c24', 185);
      pb.rect(cx - 3, 25 + bob, 6, 1, '#7c3f34');
      pb.drawAnimeEyes(
        cx - 6,
        cx + 2,
        17 + bob,
        isShiny ? '#10b981' : '#64748b',
        isShiny ? '#064e3b' : '#1e293b',
        '#1e293b',
        { blink, sleepy: animState !== 'lunge', angry: animState === 'lunge' }
      );

      // Thick draped crimson wool scarf + striped swaying tail
      pb.roundRect(cx - 11, 26 + bob, 22, 6, 3, scarf, '#0b0e17');
      pb.roundRect(cx - 6 + tailWave, 31 + bob, 6, 13, 2, scarf, '#0b0e17');
      pb.rect(cx - 5 + tailWave, 39 + bob, 4, 2, '#fda4af');
      pb.rect(cx - 5 + tailWave, 42 + bob, 4, 1, '#fef08a');
      pb.rect(cx - 8, 27 + bob, 5, 1, scarf.hi);

      // Gleaming rounded golden coin cup & animated bouncing forint coins!
      const cupX = 48 + lunge + shakeX;
      const cupY = 33 + bob + shakeY;
      pb.roundRect(cupX - 6, cupY - 6, 12, 13, 3, goldCup, '#0b0e17');
      pb.ellipse(cupX, cupY - 5, 5.6, 2.2, { deep: '#451a03', sh: '#78350f', base: '#fde047', hi: '#ffffff' }, '#0b0e17');
      pb.rect(cupX - 4, cupY - 2, 2, 7, '#ffffff', 160);
      pb.drawGlovedHand(cupX - 5, cupY + 5, SKIN_WARM, GLOVE_DARK);

      const jump1 = Math.abs(Math.sin(t * 8.5)) * (animState === 'lunge' ? 12 : 8);
      const jump2 = Math.abs(Math.cos(t * 10)) * 7;
      pb.ellipse(cupX - 2, 22 + bob - jump1, 2.4, 2.4, goldCup, '#0b0e17');
      pb.set(cupX - 3, 21 + bob - jump1, '#ffffff');
      pb.ellipse(
        cupX + 3,
        24 + bob - jump2,
        2.3,
        2.3,
        { deep: '#475569', sh: '#94a3b8', base: '#cbd5e1', hi: '#ffffff' },
        '#0b0e17'
      );
      pb.set(cupX + 2, 23 + bob - jump2, '#ffffff');

      pb.autoOutline('#090b12');
      pb.blitToCanvas();
      return true;
    }

    case 'blaha_baroja': {
      // #6 Blaha Bárója — regal velvet overcoat, skewed neon tram crown, glowing BKV scepter
      const coat = pick(isShiny, '#312e81', '#065f46');
      const coatHi = pick(isShiny, '#6366f1', '#34d399');
      const gold = '#facc15';

      drawGroundShadow(ctx, 31, 59, 20);
      drawAura(ctx, 31, 30, 27, 'rgba(250,204,21,0.22)', 'rgba(99,102,241,0)');
      drawLegsAndBoots(ctx, 18 + hitShift, 49, '#0f172a', '#334155', '#78350f', '#fbbf24', 0, 5);

      // Regal velvet coat with flowing gold trim
      outlineRect(ctx, 13 + hitShift, 28 + bob, 29, 23, coat, OUT, coatHi, '#1e1b4b');
      px(ctx, 25 + hitShift, 29 + bob, 5, 22, gold);
      px(ctx, 13 + hitShift, 48 + bob, 29, 3, gold);
      outlineRect(ctx, 15 + hitShift, 26 + bob, 25, 4, '#f8fafc', OUT, '#ffffff', '#cbd5e1'); // ermine collar
      px(ctx, 13 + hitShift, 29 + bob, 1, 18, rim);

      // Head + aristocratic goatee + monocle
      outlineRect(ctx, 19 + hitShift, 11 + bob, 18, 15, '#eab292', OUT, '#ffd5bc', '#b87d60');
      drawExpressiveEyes(ctx, 21 + hitShift, 29 + hitShift, 16 + bob, blink, '#334155', '#0f172a');
      // Golden monocle over right eye
      px(ctx, 29 + hitShift, 15 + bob, 6, 1, gold);
      px(ctx, 35 + hitShift, 16 + bob, 1, 6, gold);
      px(ctx, 25 + hitShift, 23 + bob, 6, 3, '#475569');

      // Skewed golden tram-rail crown
      outlineRect(ctx, 17 + hitShift, 5 + bob, 22, 7, gold, OUT, '#fef08a', '#b45309');
      px(ctx, 19 + hitShift, 2 + bob, 3, 4, gold);
      px(ctx, 26 + hitShift, 1 + bob, 4, 5, gold);
      px(ctx, 34 + hitShift, 2 + bob, 3, 4, gold);
      px(ctx, 27 + hitShift, 3 + bob, 2, 2, '#ef4444'); // ruby jewel

      // Swinging BKV 4-6 scepter with orbiting neon tram sparks
      const staffTilt = Math.round(Math.sin(t * 3.5) * 1.5);
      outlineRect(ctx, 45 + lunge, 17 + bob + staffTilt, 3, 39, '#b45309', OUT, '#fde047');
      outlineRect(ctx, 41 + lunge, 11 + bob + staffTilt, 11, 8, '#facc15', OUT, '#ffffff', '#b45309');
      px(ctx, 43 + lunge, 13 + bob + staffTilt, 7, 4, '#0f172a');
      px(ctx, 44 + lunge, 14 + bob + staffTilt, 5, 2, '#38bdf8');
      const ox = Math.round(Math.cos(t * 5) * 6);
      const oy = Math.round(Math.sin(t * 5) * 4);
      drawSparkle(ctx, 46 + lunge + ox, 15 + bob + oy, 2, '#fef08a');
      return true;
    }

    case 'repontos_robi': {
      // #7 REpontos Robi — hi-vis neon vest, crushed cans, floating +50 Ft green recycling sparkle
      const vest = pick(isShiny, '#84cc16', '#38bdf8');
      const vestHi = pick(isShiny, '#d9f99d', '#bae6fd');
      const stripe = '#f8fafc';

      drawGroundShadow(ctx, 31, 59, 17);
      drawLegsAndBoots(ctx, 20 + hitShift, 49, '#1e3a8a', '#3b82f6', '#334155', '#94a3b8', Math.round(Math.sin(t * 5)));

      outlineRect(ctx, 16 + hitShift, 31 + bob, 24, 19, vest, OUT, vestHi, '#365314');
      px(ctx, 16 + hitShift, 40 + bob, 24, 3, stripe);
      px(ctx, 16 + hitShift, 45 + bob, 24, 2, stripe);
      px(ctx, 27 + hitShift, 32 + bob, 2, 17, '#365314');
      px(ctx, 16 + hitShift, 32 + bob, 1, 16, rim);

      // Head + excited grin + blue cap
      outlineRect(ctx, 19 + hitShift, 13 + bob, 18, 16, '#f0b899', OUT, '#ffd8be', '#c7886b');
      drawExpressiveEyes(ctx, 21 + hitShift, 29 + hitShift, 18 + bob, blink, '#1e293b', '#0f172a');
      px(ctx, 24 + hitShift, 24 + bob, 8, 2, '#7f1d1d');
      px(ctx, 25 + hitShift, 24 + bob, 6, 1, '#ffffff');
      outlineRect(ctx, 17 + hitShift, 6 + bob, 22, 8, '#1d4ed8', OUT, '#60a5fa', '#1e3a8a');
      outlineRect(ctx, 29 + hitShift, 11 + bob, 14, 3, '#1e3a8a', OUT, '#3b82f6');
      px(ctx, 25 + hitShift, 8 + bob, 6, 3, '#4ade80'); // recycle badge

      // Left trash-bag sack peeking behind
      outlineRect(ctx, 7 + hitShift, 24 + bob, 10, 22, '#0284c7', OUT, '#38bdf8', '#0c4a6e');
      px(ctx, 9 + hitShift, 28 + bob, 3, 12, 'rgba(255,255,255,0.28)');

      // Right arm juggling glowing crushed aluminum cans + rising emerald recycle pulse
      const j = Math.round(Math.sin(t * 7.5) * 2.5);
      outlineRect(ctx, 40 + lunge, 32 + bob, 6, 10, '#1e3a8a', OUT, '#60a5fa');
      outlineRect(ctx, 44 + lunge, 22 + bob + j, 8, 11, '#94a3b8', OUT, '#f8fafc', '#475569');
      px(ctx, 45 + lunge, 26 + bob + j, 6, 3, '#22c55e');
      // Floating +50 emerald coin spark
      const floatY = (t * 14) % 12;
      drawSparkle(ctx, 48 + lunge, 17 + bob - floatY, 2, '#4ade80');
      outlineRect(ctx, 52 + lunge, 30 + bob - j, 6, 8, '#e2e8f0', OUT, '#ffffff', '#64748b');
      return true;
    }

    case 'toltottcigis_toni': {
      // #8 Töltöttcigis Tóni — leather vest, backwards cap, cranking brass roller, rising smoke rings
      const vest = pick(isShiny, '#3f3f46', '#7c2d12');
      const vestHi = pick(isShiny, '#71717a', '#fb923c');

      drawGroundShadow(ctx, 31, 59, 17);
      drawLegsAndBoots(ctx, 19 + hitShift, 49, '#1f2937', '#4b5563', '#09090b', '#52525b', 0, 5);

      outlineRect(ctx, 16 + hitShift, 30 + bob, 24, 20, vest, OUT, vestHi, '#18181b');
      px(ctx, 24 + hitShift, 31 + bob, 8, 18, '#e2e8f0'); // white tee under vest
      px(ctx, 16 + hitShift, 31 + bob, 1, 17, rim);

      // Head + dangling lit cig + cool squinting eyes
      outlineRect(ctx, 19 + hitShift, 12 + bob, 18, 16, '#eab292', OUT, '#ffd5bc', '#b87d60');
      drawExpressiveEyes(ctx, 21 + hitShift, 29 + hitShift, 17 + bob, blink, '#27272a', '#0f172a', true);
      // Cigarette sticking out right corner
      px(ctx, 32 + hitShift, 24 + bob, 9, 2, '#f8fafc');
      px(ctx, 31 + hitShift, 24 + bob, 3, 2, '#d97706');
      px(ctx, 41 + hitShift, 24 + bob, 2, 2, Math.sin(t * 10) > 0 ? '#ef4444' : '#fb923c');

      // Backwards cap
      outlineRect(ctx, 18 + hitShift, 6 + bob, 20, 7, '#0f172a', OUT, '#475569');
      outlineRect(ctx, 11 + hitShift, 10 + bob, 9, 3, '#dc2626', OUT, '#f87171');

      // Animated rising curled smoke rings!
      for (let r = 0; r < 3; r++) {
        const prog = (t * 0.9 + r * 0.33) % 1;
        const rx = 43 + hitShift + Math.sin(t * 3 + r * 2) * 3 + prog * 4;
        const ry = 21 + bob - prog * 18;
        const col = `rgba(226,232,240,${(1 - prog) * 0.8})`;
        px(ctx, rx, ry, 5, 1, col);
        px(ctx, rx, ry + 3, 5, 1, col);
        px(ctx, rx - 1, ry + 1, 1, 2, col);
        px(ctx, rx + 5, ry + 1, 1, 2, col);
      }

      // Cranking brass cigarette-roller prop
      const crank = Math.round(Math.sin(t * 11) * 1.6);
      outlineRect(ctx, 40 + lunge, 32 + bob, 15, 10, '#b45309', OUT, '#fcd34d', '#78350f');
      px(ctx, 42 + lunge, 34 + bob, 11, 2, '#fef08a');
      outlineRect(ctx, 45 + lunge, 28 + bob + crank, 5, 4, '#f8fafc', OUT);
      return true;
    }

    case 'harmonikas_huba': {
      // #9 Harmonikás Huba — plaid folk vest, feathered hat, animated expanding accordion & musical notes
      const vest = pick(isShiny, '#7c2d12', '#1e40af');
      const vestHi = pick(isShiny, '#ea580c', '#60a5fa');
      const acc = pick(isShiny, '#b91c1c', '#9333ea');

      drawGroundShadow(ctx, 31, 59, 18);
      drawLegsAndBoots(ctx, 19 + hitShift, 49, '#334155', '#64748b', '#451a03', '#a16207', Math.round(Math.sin(t * 5.2)));

      // Folk vest & shirt
      outlineRect(ctx, 16 + hitShift, 30 + bob, 26, 20, vest, OUT, vestHi, '#431407');
      px(ctx, 20 + hitShift, 31 + bob, 18, 17, '#fef3c7');
      px(ctx, 24 + hitShift, 31 + bob, 10, 17, vest);
      px(ctx, 16 + hitShift, 31 + bob, 1, 17, rim);

      // Cheerful face + feathered Tyrolean/folk hat
      outlineRect(ctx, 19 + hitShift, 12 + bob, 19, 16, '#f0b899', OUT, '#ffd8be', '#c7886b');
      drawExpressiveEyes(ctx, 21 + hitShift, 30 + hitShift, 17 + bob, blink, '#3b2419', '#0f172a');
      px(ctx, 24 + hitShift, 24 + bob, 9, 2, '#7f1d1d');
      px(ctx, 25 + hitShift, 24 + bob, 7, 1, '#fef9c3');
      outlineRect(ctx, 17 + hitShift, 6 + bob, 23, 7, '#166534', OUT, '#4ade80', '#052e16');
      outlineRect(ctx, 14 + hitShift, 11 + bob, 29, 2, '#14532d', OUT);
      outlineRect(ctx, 34 + hitShift, 2 + bob, 4, 7, '#f8fafc', OUT, '#ffffff');
      px(ctx, 35 + hitShift, 2 + bob, 2, 3, '#ef4444');

      // Expanding & contracting accordion across chest!
      const expand = Math.round((Math.sin(t * 6.5) + 1) * (animState === 'lunge' ? 3 : 2));
      const ax = 15 + hitShift - Math.floor(expand / 2);
      const aw = 26 + expand;
      outlineRect(ctx, ax, 33 + bob, 6, 13, acc, OUT, '#fca5a5', '#7f1d1d');
      outlineRect(ctx, ax + aw - 6, 33 + bob, 6, 13, acc, OUT, '#fca5a5', '#7f1d1d');
      // Pleated white bellows
      outlineRect(ctx, ax + 6, 34 + bob, aw - 12, 11, '#f8fafc', OUT, '#ffffff', '#cbd5e1');
      for (let bx = ax + 8; bx < ax + aw - 7; bx += 3) {
        px(ctx, bx, 35 + bob, 1, 9, '#334155');
      }
      // White piano keys
      px(ctx, ax + aw - 4, 35 + bob, 2, 9, '#ffffff');

      // Floating musical notes
      for (let n = 0; n < 3; n++) {
        const p = (t * 0.95 + n * 0.34) % 1;
        const nx = 44 + n * 4 + Math.sin(t * 4 + n) * 2;
        const ny = 28 + bob - p * 22;
        const c = n % 2 === 0 ? '#fde047' : '#38bdf8';
        px(ctx, nx, ny + 3, 3, 2, c);
        px(ctx, nx + 2, ny - 2, 1, 6, c);
        px(ctx, nx + 2, ny - 2, 3, 1, c);
      }
      return true;
    }

    case 'kockasfulu_kalman': {
      // #10 Kockásfülű Kálmán — grey tweed blazer, tall plaid ear-flaps, glasses, fluttering legal papers
      const blazer = pick(isShiny, '#475569', '#0f766e');
      const blazerHi = pick(isShiny, '#94a3b8', '#5eead4');
      const plaid = pick(isShiny, '#b91c1c', '#eab308');

      drawGroundShadow(ctx, 31, 59, 17);
      drawLegsAndBoots(ctx, 19 + hitShift, 49, '#1e293b', '#475569', '#0f172a', '#64748b', 0, 5);

      // Tall checkered bunny-style ear flaps!
      outlineRect(ctx, 15 + hitShift, 1 + bob, 6, 13, plaid, OUT, '#fca5a5', '#7f1d1d');
      outlineRect(ctx, 36 + hitShift, 1 + bob, 6, 13, plaid, OUT, '#fca5a5', '#7f1d1d');
      px(ctx, 16 + hitShift, 3 + bob, 4, 2, '#f8fafc');
      px(ctx, 16 + hitShift, 7 + bob, 4, 2, '#f8fafc');
      px(ctx, 37 + hitShift, 3 + bob, 4, 2, '#f8fafc');
      px(ctx, 37 + hitShift, 7 + bob, 4, 2, '#f8fafc');

      // Tweed blazer + red tie
      outlineRect(ctx, 16 + hitShift, 30 + bob, 25, 20, blazer, OUT, blazerHi, '#1e293b');
      px(ctx, 26 + hitShift, 31 + bob, 5, 16, '#f8fafc');
      px(ctx, 27 + hitShift, 32 + bob, 3, 13, '#dc2626');
      px(ctx, 16 + hitShift, 31 + bob, 1, 17, rim);

      // Face + thick reading glasses
      outlineRect(ctx, 19 + hitShift, 12 + bob, 19, 17, '#f0b899', OUT, '#ffd8be', '#c7886b');
      drawExpressiveEyes(ctx, 21 + hitShift, 30 + hitShift, 18 + bob, blink, '#334155', '#0f172a');
      // Glasses frame
      px(ctx, 20 + hitShift, 17 + bob, 7, 1, '#0f172a');
      px(ctx, 29 + hitShift, 17 + bob, 7, 1, '#0f172a');
      px(ctx, 27 + hitShift, 18 + bob, 2, 1, '#0f172a');
      px(ctx, 20 + hitShift, 22 + bob, 7, 1, '#0f172a');
      px(ctx, 29 + hitShift, 22 + bob, 7, 1, '#0f172a');
      // Glint on glasses
      if (Math.sin(t * 2.8) > 0.4) px(ctx, 22 + hitShift, 18 + bob, 2, 2, 'rgba(255,255,255,0.7)');

      // Briefcase / fluttering official dossiers & stamp
      outlineRect(ctx, 7 + hitShift, 37 + bob, 11, 11, '#78350f', OUT, '#b45309', '#451a03');
      px(ctx, 11 + hitShift, 41 + bob, 3, 2, '#facc15');

      const docFloat = Math.round(Math.sin(t * 4.6) * 2);
      outlineRect(ctx, 41 + lunge, 23 + bob + docFloat, 13, 16, '#f8fafc', OUT, '#ffffff', '#cbd5e1');
      px(ctx, 43 + lunge, 26 + bob + docFloat, 9, 1, '#475569');
      px(ctx, 43 + lunge, 29 + bob + docFloat, 7, 1, '#475569');
      px(ctx, 43 + lunge, 32 + bob + docFloat, 9, 1, '#475569');
      // Pulsing official red stamp!
      px(ctx, 47 + lunge, 33 + bob + docFloat, 5, 4, '#dc2626');
      px(ctx, 48 + lunge, 34 + bob + docFloat, 3, 2, '#fef08a');
      return true;
    }

    default:
      return false;
  }
}
