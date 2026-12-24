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

export function drawDetailed11to20(speciesId: string, d: DetailedDrawContext): boolean {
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
    case 'kobanyai_karesz': {
      // #11 Kőbányai Karesz — denim vest veteran, thick mustache, foaming sloshing beer mug
      const vest = pick(isShiny, '#1e40af', '#7c2d12');
      const vestHi = pick(isShiny, '#60a5fa', '#fb923c');
      const beer = pick(isShiny, '#eab308', '#38bdf8');
      const beerHi = pick(isShiny, '#fef08a', '#bae6fd');

      drawGroundShadow(ctx, 31, 59, 19);
      drawLegsAndBoots(ctx, 18 + hitShift, 49, '#1f2937', '#4b5563', '#27272a', '#71717a', 0, 5);

      outlineRect(ctx, 15 + hitShift, 29 + bob, 26, 21, '#f1f5f9', OUT, '#ffffff', '#cbd5e1');
      outlineRect(ctx, 14 + hitShift, 29 + bob, 9, 21, vest, OUT, vestHi, '#1e3a8a');
      outlineRect(ctx, 33 + hitShift, 29 + bob, 9, 21, vest, OUT, vestHi, '#1e3a8a');
      px(ctx, 14 + hitShift, 30 + bob, 1, 18, rim);

      // Grizzled veteran head + handlebar mustache + flatcap
      outlineRect(ctx, 19 + hitShift, 12 + bob, 19, 16, '#eab292', OUT, '#ffd5bc', '#b87d60');
      drawExpressiveEyes(ctx, 21 + hitShift, 30 + hitShift, 17 + bob, blink, '#3f3f46', '#0f172a', true);
      px(ctx, 18 + hitShift, 23 + bob, 21, 3, '#52525b');
      px(ctx, 21 + hitShift, 22 + bob, 15, 2, '#94a3b8');
      outlineRect(ctx, 16 + hitShift, 6 + bob, 25, 7, '#334155', OUT, '#64748b', '#0f172a');
      outlineRect(ctx, 24 + hitShift, 11 + bob, 17, 2, '#0f172a', OUT);

      // Left sturdy arm
      outlineRect(ctx, 8 + hitShift, 33 + bob, 7, 13, '#eab292', OUT, '#ffd5bc');

      // Hoisted foaming Kőbányai beer mug!
      const toast = Math.round(Math.sin(t * 4.5) * (animState === 'lunge' ? 3 : 1.3));
      outlineRect(ctx, 41 + lunge, 32 + bob + toast, 6, 9, '#eab292', OUT, '#ffd5bc');
      outlineRect(ctx, 43 + lunge, 21 + bob + toast, 14, 18, beer, OUT, beerHi, '#a16207');
      px(ctx, 45 + lunge, 24 + bob + toast, 2, 13, 'rgba(255,255,255,0.45)');
      // Glass handle
      outlineRect(ctx, 56 + lunge, 25 + bob + toast, 4, 10, '#cbd5e1', OUT, '#f8fafc');
      // Frothy foam cap + rising bubbles
      outlineRect(ctx, 42 + lunge, 17 + bob + toast, 16, 5, '#f8fafc', OUT, '#ffffff', '#cbd5e1');
      px(ctx, 44 + lunge, 15 + bob + toast, 5, 3, '#ffffff');
      px(ctx, 51 + lunge, 16 + bob + toast, 4, 2, '#ffffff');
      const bub = (t * 15) % 9;
      px(ctx, 46 + lunge, 14 + bob + toast - bub, 2, 2, '#fef08a');
      px(ctx, 52 + lunge, 13 + bob + toast - ((t * 12 + 3) % 9), 2, 2, '#ffffff');
      return true;
    }

    case 'bevasarlokocsis_bandi': {
      // #12 Bevásárlókocsis Bandi — armored cart-knight pushing a gleaming chrome shopping cart!
      const steel = pick(isShiny, '#94a3b8', '#facc15');
      const steelHi = pick(isShiny, '#f1f5f9', '#fef08a');
      const armor = pick(isShiny, '#334155', '#0f766e');

      drawGroundShadow(ctx, 32, 59, 24);
      // Bandi torso behind shopping cart
      outlineRect(ctx, 13 + hitShift, 26 + bob, 22, 21, armor, OUT, '#64748b', '#0f172a');
      outlineRect(ctx, 15 + hitShift, 11 + bob, 18, 15, '#eab292', OUT, '#ffd5bc', '#b87d60');
      drawExpressiveEyes(ctx, 18 + hitShift, 26 + hitShift, 16 + bob, blink, '#334155', '#0f172a', true);
      // Hard-hat helmet with headlight!
      outlineRect(ctx, 13 + hitShift, 4 + bob, 22, 9, '#f59e0b', OUT, '#fef08a', '#b45309');
      outlineRect(ctx, 28 + hitShift, 6 + bob, 5, 4, '#38bdf8', OUT, '#ffffff');
      px(ctx, 13 + hitShift, 27 + bob, 1, 15, rim);

      // Gleaming chrome shopping cart in front/right!
      const roll = Math.round(Math.sin(t * 7) * (animState === 'lunge' ? 2 : 0.8));
      const cx = 24 + lunge + roll;
      // Cart push handle
      outlineRect(ctx, cx - 3, 28 + bob, 5, 4, '#dc2626', OUT, '#f87171');
      // Wireframe basket frame
      outlineRect(ctx, cx, 30 + bob, 28, 16, 'rgba(148,163,184,0.28)', OUT, steelHi, '#475569');
      for (let gx = cx + 4; gx < cx + 27; gx += 4) px(ctx, gx, 31 + bob, 1, 14, steelHi);
      for (let gy = 34; gy <= 42; gy += 4) px(ctx, cx + 1, gy + bob, 26, 1, steel);
      // Treasures inside cart (bottles & scrap metal)
      outlineRect(ctx, cx + 5, 25 + bob, 6, 8, '#16a34a', OUT, '#86efac');
      outlineRect(ctx, cx + 14, 24 + bob, 7, 9, '#e11d48', OUT, '#fda4af');
      // Lower chassis + spinning caster wheels!
      outlineRect(ctx, cx + 2, 46 + bob, 24, 3, steel, OUT, steelHi);
      const wheelSpin = Math.floor(t * 14) % 2;
      outlineRect(ctx, cx + 4, 50, 6, 6, '#1e293b', OUT, '#64748b');
      outlineRect(ctx, cx + 20, 50, 6, 6, '#1e293b', OUT, '#64748b');
      px(ctx, cx + 6 + wheelSpin, 52, 2, 2, '#f8fafc');
      px(ctx, cx + 22 + wheelSpin, 52, 2, 2, '#f8fafc');
      if (animState === 'lunge') {
        drawSparkle(ctx, cx + 2, 55, 2, '#fde047');
        drawSparkle(ctx, cx + 18, 55, 2, '#fb923c');
      }
      return true;
    }

    case 'bogracsos_bela': {
      // #13 Bográcsos Béla — paprika chef stirring a steaming copper bogrács cauldron over flames!
      const apron = pick(isShiny, '#f8fafc', '#fef08a');
      const shirt = pick(isShiny, '#b91c1c', '#0f766e');

      drawGroundShadow(ctx, 32, 59, 23);
      // Béla left-center behind tripod cauldron
      drawLegsAndBoots(ctx, 11 + hitShift, 49, '#334155', '#64748b', '#451a03', '#a16207', 0, 3);
      outlineRect(ctx, 9 + hitShift, 28 + bob, 24, 22, shirt, OUT, '#ef4444', '#7f1d1d');
      outlineRect(ctx, 12 + hitShift, 31 + bob, 18, 19, apron, OUT, '#ffffff', '#cbd5e1');
      px(ctx, 16 + hitShift, 38 + bob, 8, 5, '#dc2626'); // paprika stain!
      px(ctx, 9 + hitShift, 29 + bob, 1, 16, rim);

      outlineRect(ctx, 12 + hitShift, 12 + bob, 18, 15, '#eab292', OUT, '#ffd5bc', '#b87d60');
      drawExpressiveEyes(ctx, 14 + hitShift, 23 + hitShift, 17 + bob, blink, '#3b2419', '#0f172a');
      px(ctx, 13 + hitShift, 23 + bob, 16, 2, '#451a03'); // chef mustache
      // Red bandana + wooden spoon
      outlineRect(ctx, 11 + hitShift, 6 + bob, 20, 7, '#dc2626', OUT, '#f87171', '#7f1d1d');
      px(ctx, 8 + hitShift, 9 + bob, 4, 4, '#dc2626');

      // Tripod iron stand + crackling campfire flames
      px(ctx, 43, 18, 2, 36, '#334155');
      px(ctx, 34, 52, 20, 2, '#475569');
      const fl = Math.sin(t * 14) > 0 ? 1 : 0;
      outlineRect(ctx, 38, 46 - fl, 12, 8 + fl, '#f97316', OUT, '#fde047', '#dc2626');
      px(ctx, 41, 47, 6, 5, '#fef08a');

      // Bubbling copper bogrács cauldron!
      const stir = Math.round(Math.sin(t * 5.2) * 3);
      outlineRect(ctx, 34 + lunge, 30 + bob, 20, 14, '#7c2d12', OUT, '#ea580c', '#431407');
      outlineRect(ctx, 35 + lunge, 28 + bob, 18, 5, '#dc2626', OUT, '#fb923c'); // spicy stew
      // Wooden stirring spoon
      outlineRect(ctx, 42 + lunge + stir, 16 + bob, 3, 15, '#b45309', OUT, '#fde047');
      // Rising aromatic steam puffs
      for (let s = 0; s < 3; s++) {
        const p = (t * 0.95 + s * 0.34) % 1;
        const sx = 38 + lunge + s * 4 + Math.sin(t * 3 + s) * 2;
        const sy = 26 + bob - p * 19;
        px(ctx, sx, sy, 4, 3, `rgba(255,247,237,${(1 - p) * 0.8})`);
      }
      return true;
    }

    case 'langoslovag_lajos': {
      // #14 Lángoslovag Lajos — golden-brown crusted knight wielding giant cheese/sour-cream Lángos shield!
      const cape = pick(isShiny, '#92400e', '#0369a1');
      const armor = pick(isShiny, '#d97706', '#eab308');
      const armorHi = pick(isShiny, '#fde68a', '#ffffff');

      drawGroundShadow(ctx, 31, 59, 21);
      drawLegsAndBoots(ctx, 18 + hitShift, 49, '#451a03', '#92400e', '#78350f', '#fbbf24', 0, 5);

      // Flowing golden cape & knight tunic
      outlineRect(ctx, 11 + hitShift, 27 + bob, 30, 23, cape, OUT, armorHi, '#451a03');
      outlineRect(ctx, 16 + hitShift, 29 + bob, 20, 20, armor, OUT, armorHi, '#92400e');
      px(ctx, 16 + hitShift, 30 + bob, 1, 16, rim);

      // Knight face inside golden lángos-trimmed helm
      outlineRect(ctx, 17 + hitShift, 11 + bob, 19, 16, '#eab292', OUT, '#ffd5bc', '#b87d60');
      drawExpressiveEyes(ctx, 20 + hitShift, 28 + hitShift, 17 + bob, blink, '#451a03', '#0f172a', true);
      outlineRect(ctx, 15 + hitShift, 4 + bob, 23, 9, armor, OUT, armorHi, '#92400e');
      px(ctx, 23 + hitShift, 1 + bob, 7, 4, '#f8fafc'); // sour cream plume!

      // Giant glistening sour-cream-and-cheese LÁNGOS shield!
      const glow = Math.sin(t * 4) * 1;
      outlineRect(ctx, 37 + lunge, 21 + bob + glow, 21, 25, '#d97706', OUT, '#fde68a', '#78350f');
      // Crispy bubbly crust edge
      px(ctx, 39 + lunge, 23 + bob + glow, 17, 21, '#f59e0b');
      // Sour cream dollop + grated cheese shimmer
      outlineRect(ctx, 41 + lunge, 26 + bob + glow, 13, 14, '#f8fafc', OUT, '#ffffff', '#e2e8f0');
      px(ctx, 43 + lunge, 28 + bob + glow, 4, 2, '#facc15');
      px(ctx, 49 + lunge, 31 + bob + glow, 4, 2, '#fde047');
      px(ctx, 43 + lunge, 35 + bob + glow, 5, 2, '#facc15');
      px(ctx, 49 + lunge, 36 + bob + glow, 3, 2, '#eab308');
      // Garlic aura sparkle
      if (Math.sin(t * 5.2) > 0.2) drawSparkle(ctx, 47 + lunge, 24 + bob, 2, '#fef08a');

      // Garlic mace in left hand
      outlineRect(ctx, 6 + hitShift, 24 + bob, 8, 8, '#f8fafc', OUT, '#ffffff', '#cbd5e1');
      outlineRect(ctx, 9 + hitShift, 32 + bob, 3, 13, '#78350f', OUT, '#d97706');
      return true;
    }

    case 'kurtoskalacsos_kelemen': {
      // #15 Kürtőskalácsos Kelemen — cinnamon cloak rotating a glowing ember-lit spinning kürtőskalács!
      const cloak = pick(isShiny, '#78350f', '#581c87');
      const cloakHi = pick(isShiny, '#d97706', '#c084fc');

      drawGroundShadow(ctx, 31, 59, 19);
      drawAura(ctx, 46, 30, 17, 'rgba(251,146,60,0.34)', 'rgba(234,88,12,0)');
      drawLegsAndBoots(ctx, 18 + hitShift, 49, '#451a03', '#78350f', '#1c1917', '#57534e', 0, 4);

      outlineRect(ctx, 14 + hitShift, 29 + bob, 24, 22, cloak, OUT, cloakHi, '#451a03');
      outlineRect(ctx, 16 + hitShift, 28 + bob, 20, 4, '#fef3c7', OUT, '#ffffff'); // sugar scarf
      px(ctx, 14 + hitShift, 30 + bob, 1, 18, rim);

      outlineRect(ctx, 17 + hitShift, 12 + bob, 18, 15, '#f0b899', OUT, '#ffd8be', '#c7886b');
      drawExpressiveEyes(ctx, 20 + hitShift, 28 + hitShift, 17 + bob, blink, '#451a03', '#0f172a');
      // Tall baker cylinder hat
      outlineRect(ctx, 17 + hitShift, 3 + bob, 18, 9, '#fef3c7', OUT, '#ffffff', '#d6d3d1');
      px(ctx, 16 + hitShift, 10 + bob, 20, 2, '#92400e');

      // Spinning caramelized Kürtőskalács on glowing wooden spit!
      outlineRect(ctx, 41 + lunge, 11 + bob, 3, 42, '#451a03', OUT, '#92400e');
      outlineRect(ctx, 37 + lunge, 20 + bob, 12, 22, '#b45309', OUT, '#fcd34d', '#78350f');
      // Rotating spiral caramel bands
      const shift = Math.floor(t * 9) % 4;
      for (let ry = 21 + shift; ry < 41; ry += 4) {
        px(ctx, 38 + lunge, ry + bob, 10, 2, '#fef08a');
      }
      // Cinnamon embers drifting upward
      for (let i = 0; i < 4; i++) {
        const p = (t * 1.4 + i * 0.25) % 1;
        px(ctx, 43 + lunge + Math.sin(t * 5 + i * 2) * 6, 40 + bob - p * 26, 2, 2, i % 2 === 0 ? '#fde047' : '#fb923c');
      }
      return true;
    }

    case 'matrai_farkasember': {
      // #16 LEGENDARY CRYPTID — Mátrai Farkasember (massive werewolf with mist & glowing amber eyes)
      const fur = pick(isShiny, '#475569', '#e2e8f0');
      const furHi = pick(isShiny, '#94a3b8', '#ffffff');
      const furSh = pick(isShiny, '#1e293b', '#94a3b8');
      const eyeGlow = pick(isShiny, '#f59e0b', '#38bdf8');

      drawAura(ctx, 32, 30, 30, 'rgba(245,158,11,0.22)', 'rgba(30,41,59,0)');
      drawGroundShadow(ctx, 32, 59, 23);
      // Heavy digitigrade wolf legs
      drawLegsAndBoots(ctx, 18 + hitShift, 48, furSh, fur, '#0f172a', furHi, Math.round(Math.sin(t * 3.5)), 8);

      // Broad hunched furry torso + tattered red flannel shreds
      outlineRect(ctx, 12 + hitShift, 22 + bob, 36, 26, fur, OUT, furHi, furSh);
      px(ctx, 18 + hitShift, 28 + bob, 24, 9, '#991b1b'); // flannel shred
      for (let fx = 20; fx < 40; fx += 4) px(ctx, fx + hitShift, 29 + bob, 2, 8, '#0f172a');
      px(ctx, 12 + hitShift, 24 + bob, 1, 20, rim);

      // Sharp wolf ears + snarling jaw + glowing amber eyes
      outlineRect(ctx, 16 + hitShift, 3 + bob, 6, 10, fur, OUT, furHi);
      outlineRect(ctx, 38 + hitShift, 3 + bob, 6, 10, fur, OUT, furHi);
      outlineRect(ctx, 17 + hitShift, 10 + bob, 26, 16, fur, OUT, furHi, furSh);
      drawExpressiveEyes(ctx, 21 + hitShift, 32 + hitShift, 15 + bob, blink, furSh, eyeGlow, true, eyeGlow);
      // Snout & white fangs
      outlineRect(ctx, 23 + hitShift, 20 + bob, 14, 7, furHi, OUT, '#ffffff', furSh);
      px(ctx, 28 + hitShift, 21 + bob, 4, 2, '#0f172a');
      px(ctx, 25 + hitShift, 25 + bob, 2, 3, '#ffffff');
      px(ctx, 33 + hitShift, 25 + bob, 2, 3, '#ffffff');

      // Slashing clawed gauntlets
      const claw = Math.round(Math.sin(t * 4.5) * 1.5);
      outlineRect(ctx, 4 + hitShift, 28 + bob + claw, 9, 17, fur, OUT, furHi);
      outlineRect(ctx, 47 + lunge, 26 + bob - claw, 10, 17, fur, OUT, furHi);
      px(ctx, 55 + lunge, 40 + bob - claw, 4, 2, '#ffffff');
      px(ctx, 54 + lunge, 43 + bob - claw, 4, 2, '#ffffff');
      // Swirling Mátra mountain mist
      const mx = Math.sin(t * 1.4) * 5;
      px(ctx, 10 + mx, 52, 22, 3, 'rgba(203,213,225,0.45)');
      px(ctx, 34 - mx, 50, 20, 3, 'rgba(203,213,225,0.38)');
      return true;
    }

    case 'rezfaszu_bagoly': {
      // #17 LEGENDARY CRYPTID — Rézfaszú Bagoly (towering copper-bronze mechanical owl with flapping wings!)
      const copper = pick(isShiny, '#b45309', '#0d9488');
      const copperHi = pick(isShiny, '#fbbf24', '#5eead4');
      const patina = pick(isShiny, '#14b8a6', '#facc15');
      const wingFlap = Math.round(Math.sin(t * 6.5) * (animState === 'lunge' ? 5 : 3));

      drawAura(ctx, 32, 30, 31, 'rgba(20,184,166,0.28)', 'rgba(180,83,9,0)');
      drawGroundShadow(ctx, 32, 59, 18);

      // Articulated flapping metallic bronze wings!
      outlineRect(ctx, 3 + hitShift, 20 + bob - wingFlap, 14, 24, copper, OUT, copperHi, '#451a03');
      outlineRect(ctx, 47 + lunge, 20 + bob - wingFlap, 14, 24, copper, OUT, copperHi, '#451a03');
      px(ctx, 6 + hitShift, 24 + bob - wingFlap, 8, 2, patina);
      px(ctx, 50 + lunge, 24 + bob - wingFlap, 8, 2, patina);
      px(ctx, 5 + hitShift, 34 + bob - wingFlap, 10, 2, copperHi);
      px(ctx, 49 + lunge, 34 + bob - wingFlap, 10, 2, copperHi);

      // Towering owl body with engraved copper chest plates
      outlineRect(ctx, 17 + hitShift, 23 + bob, 30, 27, copper, OUT, copperHi, '#451a03');
      outlineRect(ctx, 21 + hitShift, 27 + bob, 22, 18, patina, OUT, '#99f6e4', '#0f766e');
      for (let py = 30; py <= 41; py += 4) px(ctx, 24 + hitShift, py + bob, 16, 2, copperHi);
      // Bronze talons
      outlineRect(ctx, 21 + hitShift, 50 + bob, 7, 6, copperHi, OUT);
      outlineRect(ctx, 36 + hitShift, 50 + bob, 7, 6, copperHi, OUT);

      // Horned owl head + blazing teal rune eyes + brass beak
      outlineRect(ctx, 16 + hitShift, 4 + bob, 6, 8, copper, OUT, copperHi);
      outlineRect(ctx, 42 + hitShift, 4 + bob, 6, 8, copper, OUT, copperHi);
      outlineRect(ctx, 17 + hitShift, 9 + bob, 30, 17, copper, OUT, copperHi, '#78350f');
      drawExpressiveEyes(ctx, 21 + hitShift, 37 + hitShift, 14 + bob, blink, patina, '#ffffff', false, '#5eead4');
      outlineRect(ctx, 30 + hitShift, 19 + bob, 5, 5, '#facc15', OUT, '#fef08a');
      // Orbiting crackling brass spark
      drawSparkle(ctx, 32 + Math.cos(t * 4.5) * 20, 24 + Math.sin(t * 4.5) * 14, 2, '#5eead4');
      return true;
    }

    case 'balatoni_harcsaszorny': {
      // #18 LEGENDARY CRYPTID — Balatoni Harcsaszörny (colossal deep-teal catfish rising from animated waves!)
      const scale = pick(isShiny, '#0f766e', '#6d28d9');
      const scaleHi = pick(isShiny, '#2dd4bf', '#c084fc');
      const belly = pick(isShiny, '#fef3c7', '#e0e7ff');

      drawAura(ctx, 32, 34, 31, 'rgba(45,212,191,0.32)', 'rgba(15,118,110,0)');

      // Towering dorsal crest fin
      outlineRect(ctx, 24 + hitShift, 7 + bob, 16, 9, scaleHi, OUT, '#99f6e4', scale);
      px(ctx, 28 + hitShift, 3 + bob, 8, 5, '#5eead4');

      // Massive sleek catfish body & glowing bioluminescent spots
      outlineRect(ctx, 11 + hitShift, 14 + bob, 42, 34, scale, OUT, scaleHi, '#042f2e');
      outlineRect(ctx, 17 + hitShift, 30 + bob, 30, 16, belly, OUT, '#ffffff', '#94a3b8');
      px(ctx, 15 + hitShift, 19 + bob, 3, 3, '#5eead4');
      px(ctx, 46 + hitShift, 20 + bob, 3, 3, '#5eead4');
      px(ctx, 11 + hitShift, 16 + bob, 1, 24, rim);

      // Fierce glowing eyes & wide grinning catfish maw
      drawExpressiveEyes(ctx, 19 + hitShift, 39 + hitShift, 20 + bob, blink, '#042f2e', '#fde047', true, '#fde047');
      outlineRect(ctx, 18 + hitShift, 29 + bob, 28, 7, '#0f172a', OUT);
      px(ctx, 21 + hitShift, 29 + bob, 3, 2, '#f8fafc');
      px(ctx, 29 + hitShift, 29 + bob, 3, 2, '#f8fafc');
      px(ctx, 38 + hitShift, 29 + bob, 3, 2, '#f8fafc');

      // Writhing animated golden catfish whiskers!
      const wWave = Math.round(Math.sin(t * 5.2) * 2.5);
      outlineRect(ctx, 2 + hitShift, 28 + bob + wWave, 16, 3, '#facc15', OUT, '#fef08a');
      outlineRect(ctx, 46 + lunge, 28 + bob - wWave, 16, 3, '#facc15', OUT, '#fef08a');
      outlineRect(ctx, 5 + hitShift, 34 + bob - wWave, 12, 2, '#eab308', OUT);
      outlineRect(ctx, 47 + lunge, 34 + bob + wWave, 12, 2, '#eab308', OUT);

      // Foaming animated Balaton water ripples at base!
      const waveShift = Math.round(Math.sin(t * 3.8) * 3);
      outlineRect(ctx, 4 + waveShift, 48, 56, 8, '#0284c7', OUT, '#7dd3fc', '#0c4a6e');
      for (let wx = 8; wx < 56; wx += 9) {
        px(ctx, wx - waveShift, 49, 5, 2, '#e0f2fe');
      }
      return true;
    }

    case 'kobanyai_szopofantom': {
      // #19 LEGENDARY CRYPTID — Kőbányai Szopófantom (hovering spectral urban-legend shadow phantom)
      const hover = Math.round(Math.sin(t * 2.8) * 3);
      const cloak = pick(isShiny, '#1e1b4b', '#4c0519');
      const cloakHi = pick(isShiny, '#6366f1', '#fb7185');
      const auraCol = pick(isShiny, 'rgba(139,92,246,0.38)', 'rgba(244,63,94,0.38)');
      const eyeGlow = pick(isShiny, '#c084fc', '#fde047');

      drawAura(ctx, 32, 30 + hover, 31, auraCol, 'rgba(0,0,0,0)');
      drawGroundShadow(ctx, 32, 58, 16 - Math.round(hover * 0.4));

      // Billowing torn spectral cloak hovering above ground
      outlineRect(ctx, 16 + hitShift, 11 + hover, 32, 36, cloak, OUT, cloakHi, '#09090b');
      // Jagged ghostly hem wisps
      const w1 = Math.round(Math.sin(t * 5) * 2);
      outlineRect(ctx, 14 + hitShift, 43 + hover + w1, 9, 8, cloak, OUT, cloakHi);
      outlineRect(ctx, 27 + hitShift, 45 + hover - w1, 10, 8, cloak, OUT, cloakHi);
      outlineRect(ctx, 41 + hitShift, 42 + hover + w1, 9, 8, cloak, OUT, cloakHi);
      px(ctx, 16 + hitShift, 13 + hover, 1, 26, '#c084fc');

      // Deep shadowy hood face with glowing phantom eyes & eerie grin
      outlineRect(ctx, 21 + hitShift, 15 + hover, 22, 16, '#09090b', OUT);
      drawExpressiveEyes(ctx, 24 + hitShift, 34 + hitShift, 20 + hover, blink, cloakHi, '#ffffff', true, eyeGlow);
      // Glowing crooked grin
      px(ctx, 25 + hitShift, 27 + hover, 14, 2, eyeGlow);
      px(ctx, 24 + hitShift, 26 + hover, 2, 2, '#ffffff');
      px(ctx, 38 + hitShift, 26 + hover, 2, 2, '#ffffff');

      // Floating spectral arms & orbiting haunted orbs
      const orbX = Math.cos(t * 3.4) * 22;
      const orbY = Math.sin(t * 3.4) * 10;
      outlineRect(ctx, 6 + hitShift, 27 + hover + w1, 9, 10, cloakHi, OUT, '#ffffff');
      outlineRect(ctx, 49 + lunge, 26 + hover - w1, 9, 10, cloakHi, OUT, '#ffffff');
      drawSparkle(ctx, 32 + orbX, 27 + hover + orbY, 3, '#c084fc');
      drawSparkle(ctx, 32 - orbX, 27 + hover - orbY, 2, '#38bdf8');
      return true;
    }

    case 'demizson_denes': {
      // #20 STARTER FINAL — Demizson Dénes (sovereign in royal purple cape, golden crown & colossal 10L Demizson!)
      const cape = pick(isShiny, '#4c1d95', '#0f766e');
      const capeHi = pick(isShiny, '#a855f7', '#5eead4');
      const gold = '#facc15';
      const wine = pick(isShiny, '#9f1239', '#0284c7');
      const wineHi = pick(isShiny, '#fb7185', '#7dd3fc');

      drawAura(ctx, 32, 30, 32, 'rgba(168,85,247,0.34)', 'rgba(159,18,57,0)');
      drawGroundShadow(ctx, 31, 59, 23);
      drawLegsAndBoots(ctx, 17 + hitShift, 49, '#1e1b4b', '#4c1d95', '#451a03', gold, 0, 7);

      // Sweeping royal purple cape
      outlineRect(ctx, 8 + hitShift, 24 + bob, 40, 27, cape, OUT, capeHi, '#1e1b4b');
      // Ermine royal collar & gold trim
      outlineRect(ctx, 12 + hitShift, 22 + bob, 32, 5, '#f8fafc', OUT, '#ffffff', '#cbd5e1');
      px(ctx, 15 + hitShift, 24 + bob, 2, 2, '#0f172a');
      px(ctx, 27 + hitShift, 24 + bob, 2, 2, '#0f172a');
      px(ctx, 39 + hitShift, 24 + bob, 2, 2, '#0f172a');
      // Royal tunic with gold sash
      outlineRect(ctx, 15 + hitShift, 27 + bob, 26, 23, '#2e1065', OUT, '#7c3aed', '#09090b');
      px(ctx, 25 + hitShift, 28 + bob, 6, 21, gold);
      px(ctx, 12 + hitShift, 26 + bob, 1, 20, rim);

      // Sovereign head + flowing beard + golden tilted bottle-cap crown!
      outlineRect(ctx, 18 + hitShift, 10 + bob, 20, 15, '#eab292', OUT, '#ffd5bc', '#b87d60');
      drawExpressiveEyes(ctx, 21 + hitShift, 30 + hitShift, 15 + bob, blink, '#e2e8f0', '#0f172a', true);
      // Majestic beard
      outlineRect(ctx, 19 + hitShift, 21 + bob, 18, 8, '#cbd5e1', OUT, '#ffffff', '#64748b');
      // Bottle-cap royal crown
      outlineRect(ctx, 16 + hitShift, 3 + bob, 24, 7, gold, OUT, '#fef08a', '#b45309');
      px(ctx, 18 + hitShift, 0 + bob, 4, 4, gold);
      px(ctx, 26 + hitShift, 0 + bob, 4, 4, gold);
      px(ctx, 34 + hitShift, 0 + bob, 4, 4, gold);
      px(ctx, 27 + hitShift, 5 + bob, 3, 3, '#e11d48');

      // Colossal glowing woven-wicker 10L DEMIZSON!
      const sway = Math.round(Math.sin(t * 3.4) * (animState === 'lunge' ? 2.5 : 1));
      outlineRect(ctx, 39 + lunge, 24 + bob + sway, 20, 22, '#d97706', OUT, '#fde047', '#78350f');
      // Crosshatch wicker basket texture
      for (let wx = 41; wx < 58; wx += 4) px(ctx, wx + lunge, 26 + bob + sway, 1, 18, '#78350f');
      for (let wy = 28; wy < 44; wy += 4) px(ctx, 40 + lunge, wy + bob + sway, 18, 1, '#92400e');
      // Glowing ruby glass globe top
      outlineRect(ctx, 42 + lunge, 17 + bob + sway, 14, 10, wine, OUT, wineHi, '#4c0519');
      outlineRect(ctx, 46 + lunge, 12 + bob + sway, 6, 5, wineHi, OUT, '#ffffff');
      px(ctx, 44 + lunge, 19 + bob + sway, 2, 6, 'rgba(255,255,255,0.55)');
      // Swirling royal wine aura sparkles
      drawSparkle(ctx, 49 + lunge + Math.cos(t * 5) * 9, 18 + bob + Math.sin(t * 5) * 5, 2, '#fef08a');
      return true;
    }

    default:
      return false;
  }
}
