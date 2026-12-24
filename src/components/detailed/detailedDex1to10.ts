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
      // #1 Flakonos Feri — blue striped tracksuit, knit purple beanie, sloshing 2L Koccintós PET
      const jacket = pick(isShiny, '#2b4fa8', '#0d9488');
      const jacketHi = pick(isShiny, '#6090f0', '#5eead4');
      const jacketSh = pick(isShiny, '#1b2f69', '#115e59');
      const hat = pick(isShiny, '#6e2366', '#b45309');
      const hatHi = pick(isShiny, '#b84da8', '#fcd34d');
      const hatSh = pick(isShiny, '#3c1138', '#78350f');
      const wine = pick(isShiny, '#8f1d38', '#0ea5e9');
      const wineHi = pick(isShiny, '#e11d48', '#7dd3fc');
      const wineSh = pick(isShiny, '#4c0519', '#0369a1');

      drawGroundShadow(ctx, 30, 59, 17);
      drawLegsAndBoots(ctx, 19 + hitShift, 49, jacketSh, jacket, '#27303f', '#64748b', Math.round(Math.sin(t * 3.1)));

      // Tracksuit torso
      outlineRect(ctx, 16 + hitShift, 31 + bob, 25, 20, jacket, OUT, jacketHi, jacketSh);
      px(ctx, 27 + hitShift, 32 + bob, 4, 18, '#e2e8f0');
      px(ctx, 28 + hitShift, 32 + bob, 2, 18, '#94a3b8');
      px(ctx, 18 + hitShift, 33 + bob, 2, 16, '#f1f5f9');
      px(ctx, 21 + hitShift, 33 + bob, 1, 16, '#cbd5e1');
      px(ctx, 36 + hitShift, 33 + bob, 2, 16, '#f1f5f9');
      px(ctx, 16 + hitShift, 32 + bob, 1, 16, rim);

      // Left arm
      outlineRect(ctx, 10 + hitShift, 34 + bob, 7, 13, jacket, OUT, jacketHi, jacketSh);
      px(ctx, 11 + hitShift, 35 + bob, 2, 10, '#f1f5f9');
      outlineRect(ctx, 11 + hitShift, 46 + bob, 6, 4, '#e8ae8f', OUT, '#ffd2b8');

      // Collars & head
      outlineRect(ctx, 20 + hitShift, 28 + bob, 6, 4, jacketSh, OUT, jacketHi);
      outlineRect(ctx, 31 + hitShift, 28 + bob, 6, 4, jacketSh, OUT, jacketHi);
      outlineRect(ctx, 24 + hitShift, 25 + bob, 9, 4, '#d49878', OUT);
      outlineRect(ctx, 19 + hitShift, 12 + bob, 19, 15, '#f0b899', OUT, '#ffd8be', '#c7886b');
      outlineRect(ctx, 16 + hitShift, 18 + bob, 3, 4, '#e3a585', OUT);
      outlineRect(ctx, 38 + hitShift, 18 + bob, 3, 4, '#e3a585', OUT);
      px(ctx, 27 + hitShift, 20 + bob, 4, 3, '#df8f74');
      px(ctx, 21 + hitShift, 21 + bob, 3, 2, 'rgba(220,100,90,0.4)');
      px(ctx, 33 + hitShift, 21 + bob, 3, 2, 'rgba(220,100,90,0.4)');
      for (let sx = 20; sx < 37; sx += 2) px(ctx, sx + hitShift, 24 + bob, 1, 2, '#5c3c2e');
      px(ctx, 25 + hitShift, 23 + bob, 7, 2, '#6b2727');
      px(ctx, 26 + hitShift, 23 + bob, 5, 1, '#f8fafc');
      drawExpressiveEyes(ctx, 22 + hitShift, 30 + hitShift, 16 + bob, blink, '#3b2419', '#1e293b', animState === 'lunge');

      // Knit beanie
      outlineRect(ctx, 17 + hitShift, 5 + bob, 23, 8, hat, OUT, hatHi, hatSh);
      px(ctx, 16 + hitShift, 10 + bob, 25, 3, hatSh);
      for (let rx = 18; rx < 39; rx += 3) px(ctx, rx + hitShift, 10 + bob, 1, 3, hat);
      outlineRect(ctx, 26 + hitShift, 1 + bob, 5, 4, hat, OUT, hatHi);
      px(ctx, 18 + hitShift, 6 + bob, 3, 2, rim);

      // Sloshing 2L Koccintós PET bottle
      const bSway = Math.round(Math.sin(t * 4.5) * (animState === 'lunge' ? 2.2 : 0.9));
      outlineRect(ctx, 40 + lunge, 33 + bob, 6, 11, jacket, OUT, jacketHi);
      outlineRect(ctx, 43 + lunge, 22 + bob + bSway, 12, 23, wine, OUT, wineHi, wineSh);
      outlineRect(ctx, 46 + lunge, 17 + bob + bSway, 6, 5, wineHi, OUT, '#fda4af');
      outlineRect(ctx, 47 + lunge, 14 + bob + bSway, 4, 3, '#f8fafc', OUT, '#ffffff');
      const slosh = Math.sin(t * 6) > 0 ? 1 : 0;
      px(ctx, 45 + lunge, 27 + bob + bSway + slosh, 8, 2, '#fda4af');
      px(ctx, 45 + lunge, 24 + bob + bSway, 2, 17, 'rgba(255,255,255,0.45)');
      outlineRect(ctx, 43 + lunge, 32 + bob + bSway, 12, 6, '#facc15', OUT, '#fef08a', '#ca8a04');
      px(ctx, 45 + lunge, 34 + bob + bSway, 8, 2, '#7f1d1d');
      outlineRect(ctx, 41 + lunge, 37 + bob + bSway, 6, 4, '#f0b899', OUT, '#ffd8be');
      if (animState === 'lunge') {
        px(ctx, 49 + lunge, 9 + bob, 3, 3, wineHi);
        px(ctx, 54 + lunge, 12 + bob, 2, 2, '#fef08a');
      }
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
      // #3 Szotyis Sanyi — retro windbreaker, baseball cap, seed bag, flying szotyi shells
      const jacket = pick(isShiny, '#1e6e58', '#6d28d9');
      const jacketHi = pick(isShiny, '#34d399', '#c4b5fd');
      const jacketSh = pick(isShiny, '#0f3d30', '#4c1d95');
      const cap = pick(isShiny, '#b45309', '#be123c');
      const capHi = pick(isShiny, '#fbbf24', '#fda4af');

      drawGroundShadow(ctx, 31, 59, 17);
      drawLegsAndBoots(ctx, 20 + hitShift, 49, '#334155', '#64748b', '#1e293b', '#94a3b8', Math.round(Math.cos(t * 4)));

      // Windbreaker torso
      outlineRect(ctx, 16 + hitShift, 31 + bob, 26, 20, jacket, OUT, jacketHi, jacketSh);
      px(ctx, 16 + hitShift, 31 + bob, 26, 5, '#eab308');
      px(ctx, 17 + hitShift, 32 + bob, 24, 2, '#fef08a');
      px(ctx, 29 + hitShift, 36 + bob, 2, 14, jacketSh);
      outlineRect(ctx, 21 + hitShift, 39 + bob, 6, 4, jacketSh, OUT);
      px(ctx, 16 + hitShift, 32 + bob, 1, 17, rim);

      // Left arm cradling bright yellow Szotyi bag
      outlineRect(ctx, 8 + hitShift, 35 + bob, 13, 15, '#f59e0b', OUT, '#fde047', '#b45309');
      px(ctx, 10 + hitShift, 38 + bob, 9, 7, '#1e293b');
      px(ctx, 12 + hitShift, 40 + bob, 5, 3, '#facc15');
      outlineRect(ctx, 17 + hitShift, 44 + bob, 5, 4, '#e8ae8f', OUT);

      // Face + smirk with seed shell
      outlineRect(ctx, 19 + hitShift, 12 + bob, 19, 16, '#eab292', OUT, '#ffd4b8', '#be8164');
      px(ctx, 24 + hitShift, 23 + bob, 8, 2, '#78350f');
      px(ctx, 25 + hitShift, 23 + bob, 6, 1, '#ffffff');
      px(ctx, 32 + hitShift, 23 + bob, 3, 1, '#fef08a');
      drawExpressiveEyes(ctx, 21 + hitShift, 30 + hitShift, 17 + bob, blink, '#3b2419', '#0f172a', animState === 'lunge');

      // Baseball cap
      outlineRect(ctx, 17 + hitShift, 5 + bob, 23, 8, cap, OUT, capHi, '#78350f');
      px(ctx, 23 + hitShift, 6 + bob, 9, 5, '#fef3c7');
      px(ctx, 27 + hitShift, 7 + bob, 2, 3, '#dc2626');
      outlineRect(ctx, 27 + hitShift, 11 + bob, 18, 3, '#78350f', OUT, '#d97706');

      // Flicking hand & flying szotyi shells
      const flick = Math.round(Math.sin(t * 8) * (animState === 'lunge' ? 2.5 : 1.2));
      outlineRect(ctx, 40 + lunge, 32 + bob, 6, 11, jacket, OUT, jacketHi);
      outlineRect(ctx, 42 + lunge, 26 + bob + flick, 6, 5, '#eab292', OUT, '#ffd4b8');
      const count = animState === 'lunge' ? 4 : 3;
      for (let s = 0; s < count; s++) {
        const prog = (t * (animState === 'lunge' ? 2.6 : 1.5) + s * 0.28) % 1;
        const sx = 37 + lunge + prog * 23;
        const sy = 21 + bob - Math.sin(prog * Math.PI) * 12 + s * 2.5;
        px(ctx, sx, sy, 3, 2, '#1e293b');
        px(ctx, sx + 1, sy, 1, 2, '#fef08a');
      }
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
      // #5 Aluljáró Árpi — charcoal hoodie, swaying crimson scarf, shaking golden coin cup
      const hood = pick(isShiny, '#334155', '#312e81');
      const hoodHi = pick(isShiny, '#64748b', '#818cf8');
      const hoodSh = pick(isShiny, '#1e293b', '#1e1b4b');
      const scarf = pick(isShiny, '#9f1239', '#059669');
      const scarfHi = pick(isShiny, '#fb7185', '#6ee7b7');

      drawGroundShadow(ctx, 30, 59, 18);
      drawLegsAndBoots(ctx, 19 + hitShift, 50, '#1e293b', '#475569', '#0f172a', '#64748b', 0, 5);

      outlineRect(ctx, 15 + hitShift, 29 + bob, 27, 22, hood, OUT, hoodHi, hoodSh);
      outlineRect(ctx, 14 + hitShift, 8 + bob, 29, 23, '#475569', OUT, '#94a3b8', hoodSh);
      px(ctx, 14 + hitShift, 9 + bob, 1, 21, rim);

      // Draped wool scarf with swaying tail
      outlineRect(ctx, 18 + hitShift, 27 + bob, 21, 5, scarf, OUT, scarfHi, '#4c0519');
      const tailWave = Math.round(Math.sin(t * 4) * 1.8);
      outlineRect(ctx, 21 + hitShift + tailWave, 32 + bob, 6, 12, scarf, OUT, scarfHi, '#4c0519');
      px(ctx, 21 + hitShift + tailWave, 42 + bob, 6, 2, '#fda4af');
      outlineRect(ctx, 21 + hitShift, 44 + bob, 15, 7, hoodSh, OUT, '#475569');

      // Face inside cozy hood
      outlineRect(ctx, 20 + hitShift, 13 + bob, 17, 14, '#e8b394', OUT, '#ffd5bc', '#b87d60');
      px(ctx, 20 + hitShift, 13 + bob, 17, 2, '#b87d60');
      drawExpressiveEyes(ctx, 22 + hitShift, 30 + hitShift, 17 + bob, blink, '#3b2419', '#0f172a');
      px(ctx, 27 + hitShift, 21 + bob, 4, 2, '#d48870');
      for (let sx = 22; sx < 36; sx += 2) px(ctx, sx + hitShift, 25 + bob, 1, 2, '#5c3c2e');

      // Left arm
      outlineRect(ctx, 9 + hitShift, 34 + bob, 7, 13, hood, OUT, hoodHi);
      outlineRect(ctx, 10 + hitShift, 46 + bob, 5, 4, '#475569', OUT);

      // Shaking golden coin cup & jumping coins
      const shakeX = Math.round(Math.sin(t * 13) * (animState === 'lunge' ? 2.5 : 1.3));
      const shakeY = Math.round(Math.cos(t * 13) * 0.9);
      outlineRect(ctx, 40 + lunge, 33 + bob, 7, 11, hood, OUT, hoodHi);
      outlineRect(ctx, 42 + lunge + shakeX, 25 + bob + shakeY, 13, 13, '#d97706', OUT, '#fde047', '#92400e');
      px(ctx, 43 + lunge + shakeX, 25 + bob + shakeY, 11, 2, '#fef08a');
      const jump1 = Math.abs(Math.sin(t * 8.5)) * (animState === 'lunge' ? 12 : 8);
      const jump2 = Math.abs(Math.cos(t * 10)) * 7;
      outlineRect(ctx, 43 + lunge + shakeX, 19 + bob - jump1, 4, 4, '#facc15', OUT, '#ffffff');
      outlineRect(ctx, 49 + lunge + shakeX, 21 + bob - jump2, 4, 4, '#cbd5e1', OUT, '#ffffff');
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
