import {
  ColorRig,
  drawAura,
  drawCrown,
  drawEyes,
  drawShadow,
  drawSparkle,
  outlineRect,
  px,
  UniqueSpriteDrawer
} from './spritePrimitives';

// =========================================================================
// PART A: Starter Stage 3 Bosses, All Birds, Beasts, Rodents, Bugs,
// Dragons & Mythic Hungarian Folklore Creatures
// =========================================================================

export const UNIQUE_SPRITES_A: Record<string, UniqueSpriteDrawer> = {
  // --- STARTER STAGE 3 BOSSES (#020 - #022) ---
  demizson_denes: (ctx, rig, t, isShiny) => {
    const bob = Math.round(Math.sin(t * 2.8) * 0.6);
    drawAura(ctx, 16, 16, 15, isShiny ? 'rgba(34,211,238,0.34)' : 'rgba(159,18,57,0.35)');
    drawShadow(ctx, 5, 28, 22);
    // Royal velvet cape
    const cw = Math.round(Math.sin(t * 3.2));
    outlineRect(ctx, 4 + cw, 11 + bob, 9, 16, rig.secondary, rig.out, rig.secondaryHi, rig.secondarySh);
    // Massive wicker-wrapped 25L glass demijohn strapped behind/beside
    outlineRect(ctx, 17, 7 + bob, 13, 18, '#b45309', rig.out, '#fbbf24', '#78350f');
    px(ctx, 18, 8 + bob, 11, 7, isShiny ? '#06b6d4' : '#9f1239');
    px(ctx, 20, 9 + bob, 2, 4, '#ffffff');
    // Wicker weave crosshatch
    for (let y = 16; y <= 23; y += 2) px(ctx, 18, y + bob, 11, 1, '#78350f');
    px(ctx, 21, 5 + bob, 5, 3, '#f59e0b');
    // Sloshing wine cork sparkle
    if (Math.sin(t * 6) > 0) px(ctx, 23, 3 + bob, 2, 2, '#fef08a');
    // Armored wine-monarch front
    outlineRect(ctx, 7, 14 + bob, 12, 11, rig.primary, rig.out, rig.rim, rig.primarySh);
    outlineRect(ctx, 8, 25, 4, 4, rig.pants, rig.out);
    outlineRect(ctx, 14, 25, 4, 4, rig.pants, rig.out);
    outlineRect(ctx, 9, 6 + bob, 9, 8, rig.skin, rig.out, rig.skinHi, rig.skinSh);
    // Imperial bushy white-gold beard
    outlineRect(ctx, 8, 11 + bob, 11, 5, isShiny ? '#fef08a' : '#e2e8f0', rig.out, '#ffffff', '#94a3b8');
    drawEyes(ctx, 10, 14, 8 + bob, t);
    drawCrown(ctx, 9, 3 + bob, 9, rig);
  },

  erospista_uralkodo: (ctx, rig, t, isShiny) => {
    const bob = Math.round(Math.sin(t * 3.6) * 0.7);
    drawAura(ctx, 16, 15, 16, isShiny ? 'rgba(250,204,21,0.38)' : 'rgba(239,68,68,0.42)');
    drawShadow(ctx, 6, 28, 20);
    // Flaming reaper cape fanning behind
    const fl = Math.round(Math.sin(t * 9));
    outlineRect(ctx, 3, 10 + bob + fl * 0.5, 24, 14, '#7f1d1d', rig.out, '#ef4444', '#450a0a');
    // Giant green-capped chili shoulder armor
    outlineRect(ctx, 4, 10 + bob, 6, 6, '#16a34a', rig.out, '#4ade80', '#14532d');
    outlineRect(ctx, 20, 10 + bob, 6, 6, '#16a34a', rig.out, '#4ade80', '#14532d');
    // Fiery red warlord torso + sunflower bandolier
    outlineRect(ctx, 8, 13 + bob, 14, 11, rig.primary, rig.out, rig.primaryHi, rig.primarySh);
    for (let i = 0; i < 4; i++) px(ctx, 9 + i * 3, 15 + bob + i * 2, 2, 2, '#fde047');
    outlineRect(ctx, 9, 24, 5, 5, rig.pants, rig.out);
    outlineRect(ctx, 16, 24, 5, 5, rig.pants, rig.out);
    // Chili-helmet head + glowing eyes
    outlineRect(ctx, 10, 5 + bob, 10, 8, '#dc2626', rig.out, '#f87171', '#7f1d1d');
    px(ctx, 13, 1 + bob, 4, 4, '#16a34a');
    px(ctx, 12, 8 + bob, 2, 2, '#fef08a');
    px(ctx, 16, 8 + bob, 2, 2, '#fef08a');
    // Blazing paprika trident
    outlineRect(ctx, 27, 6 + bob, 2, 21, '#f59e0b', rig.out, '#fef08a');
    px(ctx, 25, 4 + bob, 6, 3, fl > 0 ? '#f97316' : '#fef08a');
    px(ctx, 25, 2 + bob, 1, 3, '#ef4444');
    px(ctx, 28, 1 + bob, 1, 4, '#fef08a');
    px(ctx, 30, 2 + bob, 1, 3, '#ef4444');
  },

  nagykorut_nagyura: (ctx, rig, t, isShiny) => {
    const bob = Math.round(Math.sin(t * 2.5) * 0.6);
    drawAura(ctx, 16, 16, 16, isShiny ? 'rgba(34,211,238,0.36)' : 'rgba(250,204,21,0.36)');
    drawShadow(ctx, 4, 28, 24);
    // Overhead electric tram pantograph crown!
    px(ctx, 10, 3 + bob, 12, 1, '#94a3b8');
    px(ctx, 12, 4 + bob, 1, 3, '#cbd5e1');
    px(ctx, 19, 4 + bob, 1, 3, '#cbd5e1');
    if (Math.sin(t * 11) > 0.3) drawSparkle(ctx, 16, 2 + bob, 2, '#38bdf8');
    // Armored yellow 4-6 tram-car chestplate!
    outlineRect(ctx, 5, 11 + bob, 20, 14, isShiny ? '#22d3ee' : '#eab308', rig.out, '#fef08a', '#a16207');
    px(ctx, 6, 13 + bob, 18, 4, '#1e293b'); // dark tram window visor
    px(ctx, 7, 14 + bob, 4, 2, '#38bdf8');
    px(ctx, 13, 14 + bob, 4, 2, '#38bdf8');
    px(ctx, 19, 14 + bob, 4, 2, '#38bdf8');
    // Glowing headlight medallions
    px(ctx, 7, 20 + bob, 3, 2, '#fef08a');
    px(ctx, 20, 20 + bob, 3, 2, '#fef08a');
    // Steel track boots
    outlineRect(ctx, 7, 25, 6, 4, '#334155', rig.out, '#94a3b8');
    outlineRect(ctx, 17, 25, 6, 4, '#334155', rig.out, '#94a3b8');
    // Sovereign purple head
    outlineRect(ctx, 10, 6 + bob, 10, 6, rig.primary, rig.out, rig.rim);
    px(ctx, 11, 8 + bob, 3, 2, '#fde047');
    px(ctx, 16, 8 + bob, 3, 2, '#fde047');
    // Golden tram-handlebar scepter
    outlineRect(ctx, 26, 7 + bob, 2, 20, '#f59e0b', rig.out, '#fef08a');
    outlineRect(ctx, 24, 5 + bob, 6, 3, '#facc15', rig.out, '#ffffff');
  },

  // --- BIRDS (14 distinct bird species silhouettes!) ---
  galamb_geza: (ctx, rig, t) => {
    const peck = Math.sin(t * 4.5) > 0.7 ? 1 : 0;
    drawShadow(ctx, 9, 27, 14);
    // Tiny pink feet
    px(ctx, 12, 25, 2, 3, '#f472b6');
    px(ctx, 18, 25, 2, 3, '#f472b6');
    // Plump teardrop pigeon body
    outlineRect(ctx, 9, 13 + peck, 14, 12, rig.primary, rig.out, rig.primaryHi, rig.primarySh);
    // Wing bars
    outlineRect(ctx, 7, 15 + peck, 6, 8, rig.primarySh, rig.out, '#94a3b8');
    px(ctx, 8, 18 + peck, 4, 1, '#1e293b');
    px(ctx, 8, 20 + peck, 4, 1, '#1e293b');
    // Tail fan
    outlineRect(ctx, 4, 21 + peck, 5, 4, '#334155', rig.out);
    // Iridescent green/purple pigeon neck collar!
    px(ctx, 15, 13 + peck, 6, 2, '#10b981');
    px(ctx, 16, 12 + peck, 5, 1, '#a855f7');
    // Round head + bright orange eye + short beak
    outlineRect(ctx, 16, 8 + peck, 7, 5, rig.primary, rig.out, rig.primaryHi);
    px(ctx, 19, 9 + peck, 2, 2, '#f97316');
    px(ctx, 20, 9 + peck, 1, 1, '#111622');
    outlineRect(ctx, 23, 10 + peck, 3, 2, '#64748b', rig.out, '#cbd5e1');
  },

  postagalamb_pali: (ctx, rig, t) => {
    const flap = Math.round(Math.sin(t * 6.2) * 1.5);
    drawShadow(ctx, 8, 27, 16);
    // Outstretched courier wings
    outlineRect(ctx, 2, 10 + flap, 9, 7, rig.primary, rig.out, rig.rim, rig.primarySh);
    outlineRect(ctx, 21, 10 - flap, 9, 7, rig.primary, rig.out, rig.rim, rig.primarySh);
    // Body + brown postal satchel strap with yellow letter!
    outlineRect(ctx, 10, 12, 12, 13, rig.primary, rig.out, rig.primaryHi, rig.primarySh);
    outlineRect(ctx, 12, 17, 8, 6, '#92400e', rig.out, '#d97706');
    px(ctx, 14, 18, 4, 3, '#fef08a');
    // Head + aviator cap
    outlineRect(ctx, 12, 6, 8, 6, rig.primary, rig.out, rig.primaryHi);
    outlineRect(ctx, 11, 4, 10, 3, '#1d4ed8', rig.out, '#60a5fa');
    px(ctx, 18, 6, 4, 1, '#1e3a8a');
    drawEyes(ctx, 13, 17, 8, t, '#f97316');
    px(ctx, 15, 10, 3, 2, '#cbd5e1');
    px(ctx, 12, 25, 2, 3, '#f472b6');
    px(ctx, 18, 25, 2, 3, '#f472b6');
  },

  galambcsaszar_gusztav: (ctx, rig, t) => {
    const bob = Math.round(Math.sin(t * 3) * 0.7);
    const flap = Math.round(Math.sin(t * 4.5) * 1.6);
    drawAura(ctx, 16, 15, 15, 'rgba(129,140,248,0.34)');
    drawShadow(ctx, 7, 28, 18);
    // Fanned royal tail feathers behind
    outlineRect(ctx, 4, 13 + bob, 24, 10, rig.secondary, rig.out, rig.rim);
    // Regal flapping wings
    outlineRect(ctx, 1, 9 + flap, 9, 11, rig.primary, rig.out, '#facc15', rig.primarySh);
    outlineRect(ctx, 22, 9 + flap, 9, 11, rig.primary, rig.out, '#facc15', rig.primarySh);
    // Proud chest with ermine scarf
    outlineRect(ctx, 10, 10 + bob, 12, 15, rig.primary, rig.out, rig.primaryHi, rig.primarySh);
    outlineRect(ctx, 10, 14 + bob, 12, 3, '#b13e53', rig.out, '#fb7185');
    // Golden emerald breastplate
    px(ctx, 12, 17 + bob, 8, 5, '#10b981');
    px(ctx, 14, 18 + bob, 4, 3, '#a855f7');
    outlineRect(ctx, 12, 5 + bob, 8, 6, rig.primary, rig.out, rig.primaryHi);
    drawEyes(ctx, 13, 17, 7 + bob, t, '#f97316');
    outlineRect(ctx, 15, 9 + bob, 3, 2, '#f59e0b', rig.out);
    drawCrown(ctx, 12, 2 + bob, 8, rig);
    px(ctx, 12, 25, 3, 3, '#f472b6');
    px(ctx, 17, 25, 3, 3, '#f472b6');
  },

  golya_gabi: (ctx, rig, t) => {
    const bob = Math.round(Math.sin(t * 2.8) * 0.6);
    drawShadow(ctx, 10, 28, 12);
    // Long skinny iconic red stork legs
    px(ctx, 13, 19, 2, 9, '#ef4444');
    px(ctx, 17, 19, 2, 9, '#ef4444');
    px(ctx, 12, 27, 4, 1, '#dc2626');
    px(ctx, 17, 27, 4, 1, '#dc2626');
    // Crisp white body + black wingtips
    outlineRect(ctx, 9, 12 + bob, 12, 8, '#f8fafc', rig.out, '#ffffff', '#cbd5e1');
    outlineRect(ctx, 6, 14 + bob, 6, 7, '#1e293b', rig.out, '#475569');
    // Long graceful white neck
    outlineRect(ctx, 16, 4 + bob, 4, 9, '#f8fafc', rig.out, '#ffffff');
    outlineRect(ctx, 16, 2 + bob, 6, 4, '#f8fafc', rig.out);
    px(ctx, 20, 3 + bob, 1, 1, '#111622');
    // Very long pointed red beak!
    outlineRect(ctx, 22, 3 + bob, 8, 2, '#ef4444', rig.out, '#f87171');
  },

  kakas_kálmán: (ctx, rig, t) => {
    const crow = Math.sin(t * 5) > 0.5 ? 1 : 0;
    drawShadow(ctx, 8, 28, 16);
    // Arched multicolor rooster tail plumes!
    outlineRect(ctx, 3, 10 - crow, 7, 5, '#15803d', rig.out, '#4ade80');
    outlineRect(ctx, 2, 14 - crow, 6, 6, '#1d4ed8', rig.out, '#60a5fa');
    outlineRect(ctx, 4, 18, 5, 4, '#dc2626', rig.out);
    // Proud puffy chest
    outlineRect(ctx, 9, 13, 13, 11, rig.primary, rig.out, rig.primaryHi, rig.primarySh);
    outlineRect(ctx, 11, 15, 7, 6, '#f59e0b', rig.out, '#fde047');
    // Head + jagged red rooster comb + wattle!
    outlineRect(ctx, 15, 7 - crow, 8, 7, '#f8fafc', rig.out, '#ffffff');
    outlineRect(ctx, 16, 3 - crow, 6, 4, '#ef4444', rig.out, '#f87171');
    px(ctx, 23, 9 - crow, 3, 2, '#f59e0b');
    px(ctx, 22, 11 - crow, 2, 3, '#dc2626');
    px(ctx, 20, 8 - crow, 2, 2, '#111622');
    px(ctx, 13, 24, 2, 4, '#f59e0b');
    px(ctx, 18, 24, 2, 4, '#f59e0b');
  },

  turul_tamas: (ctx, rig, t) => {
    const flap = Math.round(Math.sin(t * 4.8) * 2.2);
    drawAura(ctx, 16, 14, 16, 'rgba(250,204,21,0.34)');
    drawShadow(ctx, 8, 28, 16);
    // Sweeping Hungarian tricolor hawk wings!
    outlineRect(ctx, 1, 7 + flap, 10, 12, '#dc2626', rig.out, '#f87171');
    px(ctx, 2, 11 + flap, 8, 3, '#f8fafc');
    px(ctx, 2, 14 + flap, 8, 4, '#16a34a');
    outlineRect(ctx, 21, 7 + flap, 10, 12, '#dc2626', rig.out, '#f87171');
    px(ctx, 22, 11 + flap, 8, 3, '#f8fafc');
    px(ctx, 22, 14 + flap, 8, 4, '#16a34a');
    // Golden armored falcon torso
    outlineRect(ctx, 10, 9, 12, 15, rig.primary, rig.out, '#fef08a', rig.primarySh);
    outlineRect(ctx, 12, 13, 8, 8, '#f59e0b', rig.out, '#fef08a');
    // Fierce eagle head + hooked golden beak + crown
    outlineRect(ctx, 11, 4, 10, 6, rig.secondary, rig.out, '#ffffff');
    drawEyes(ctx, 12, 18, 6, t, '#dc2626', '#fef08a');
    outlineRect(ctx, 15, 8, 3, 3, '#facc15', rig.out);
    drawCrown(ctx, 12, 1, 8, rig);
    px(ctx, 11, 24, 3, 4, '#f59e0b');
    px(ctx, 18, 24, 3, 4, '#f59e0b');
  },

  vereb_viki: (ctx, rig, t) => {
    const hop = Math.abs(Math.sin(t * 7.5)) * 3;
    drawShadow(ctx, 10, 27, 12);
    // Tiny cute puffball sparrow
    outlineRect(ctx, 9, 13 - hop, 14, 10, '#92400e', rig.out, '#d97706', '#451a03');
    outlineRect(ctx, 11, 17 - hop, 10, 6, '#e2e8f0', rig.out, '#ffffff');
    px(ctx, 7, 15 - hop, 4, 5, '#78350f');
    px(ctx, 6, 17 - hop, 3, 2, '#1e293b');
    // Cute black sparrow cap & cheek patch
    px(ctx, 14, 13 - hop, 7, 2, '#334155');
    px(ctx, 18, 16 - hop, 2, 2, '#111622');
    px(ctx, 22, 16 - hop, 3, 2, '#f59e0b');
    px(ctx, 13, 23 - hop, 1, 4, '#d97706');
    px(ctx, 18, 23 - hop, 1, 4, '#d97706');
  },

  dron_dénes: (ctx, rig, t) => {
    const hover = Math.round(Math.sin(t * 5) * 1.4);
    const spin = Math.floor(t * 16) % 2;
    drawShadow(ctx, 9, 28, 14, 0.35);
    // Twin spinning drone rotor blades on wingtips!
    px(ctx, 1, 7 + hover, spin ? 8 : 5, 1, '#38bdf8');
    px(ctx, 4, 8 + hover, 2, 4, '#64748b');
    px(ctx, 23 + (spin ? 0 : 2), 7 + hover, spin ? 8 : 5, 1, '#38bdf8');
    px(ctx, 26, 8 + hover, 2, 4, '#64748b');
    // Metallic riveted robo-bird hull
    outlineRect(ctx, 8, 12 + hover, 16, 12, '#64748b', rig.out, '#cbd5e1', '#1e293b');
    px(ctx, 10, 14 + hover, 12, 3, '#0f172a');
    // Glowing cyan scanning visor eye!
    const scanX = 11 + Math.round(((Math.sin(t * 6) + 1) / 2) * 8);
    px(ctx, scanX, 15 + hover, 3, 1, '#ef4444');
    // Blinking roof antenna
    px(ctx, 15, 6 + hover, 2, 6, '#94a3b8');
    px(ctx, 15, 5 + hover, 2, 2, Math.sin(t * 10) > 0 ? '#22d3ee' : '#facc15');
    // Thruster tail glow
    px(ctx, 13, 24 + hover, 6, 3, Math.sin(t * 12) > 0 ? '#38bdf8' : '#0284c7');
  },

  szarka_szilvi: (ctx, rig, t) => {
    const bob = Math.round(Math.sin(t * 4) * 0.8);
    drawShadow(ctx, 9, 28, 14);
    // Long glossy blue-black magpie tail
    outlineRect(ctx, 3, 18 + bob, 9, 3, '#1e3a8a', rig.out, '#60a5fa');
    // Sleek black/white tuxedo magpie
    outlineRect(ctx, 10, 12 + bob, 11, 11, '#0f172a', rig.out, '#475569');
    outlineRect(ctx, 12, 16 + bob, 8, 6, '#f8fafc', rig.out, '#ffffff');
    outlineRect(ctx, 14, 7 + bob, 7, 6, '#0f172a', rig.out, '#334155');
    px(ctx, 18, 9 + bob, 2, 2, '#fde047');
    px(ctx, 21, 10 + bob, 4, 2, '#64748b');
    // Gleaming stolen 100Ft gold coin in beak!
    outlineRect(ctx, 24, 12 + bob, 4, 4, '#f59e0b', rig.out, '#fef08a');
    if (Math.sin(t * 8) > 0.3) drawSparkle(ctx, 27, 11 + bob, 1, '#fef08a');
    px(ctx, 13, 23, 2, 5, '#475569');
    px(ctx, 18, 23, 2, 5, '#475569');
  },

  hollo_hubert: (ctx, rig, t) => {
    const bob = Math.round(Math.sin(t * 2.8) * 0.6);
    drawShadow(ctx, 8, 28, 16);
    // Broad obsidian raven wings
    outlineRect(ctx, 3, 11 + bob, 8, 13, '#1e1b4b', rig.out, '#4338ca');
    outlineRect(ctx, 21, 11 + bob, 8, 13, '#1e1b4b', rig.out, '#4338ca');
    // Tufted chest
    outlineRect(ctx, 10, 9 + bob, 12, 15, '#0f172a', rig.out, '#334155');
    px(ctx, 12, 15 + bob, 8, 5, '#312e81');
    outlineRect(ctx, 11, 5 + bob, 10, 6, '#0f172a', rig.out, '#475569');
    px(ctx, 13, 7 + bob, 2, 2, '#facc15');
    px(ctx, 17, 7 + bob, 2, 2, '#facc15');
    outlineRect(ctx, 15, 9 + bob, 3, 3, '#64748b', rig.out, '#cbd5e1');
    drawCrown(ctx, 12, 2 + bob, 8, rig);
    px(ctx, 12, 24, 3, 4, '#64748b');
    px(ctx, 17, 24, 3, 4, '#64748b');
  },

  siraly_sanyi: (ctx, rig, t) => {
    const flap = Math.round(Math.sin(t * 5.8) * 2.5);
    drawShadow(ctx, 8, 28, 16, 0.35);
    // Wide sweeping white/grey gull wings
    outlineRect(ctx, 1, 9 + flap, 11, 6, '#f8fafc', rig.out, '#ffffff', '#94a3b8');
    outlineRect(ctx, 20, 9 + flap, 11, 6, '#f8fafc', rig.out, '#ffffff', '#94a3b8');
    px(ctx, 1, 11 + flap, 3, 3, '#334155');
    px(ctx, 28, 11 + flap, 3, 3, '#334155');
    // Plump white body
    outlineRect(ctx, 11, 11, 10, 11, '#f8fafc', rig.out, '#ffffff', '#cbd5e1');
    outlineRect(ctx, 12, 6, 8, 6, '#f8fafc', rig.out, '#ffffff');
    drawEyes(ctx, 13, 17, 8, t);
    outlineRect(ctx, 14, 10, 4, 2, '#facc15', rig.out);
    // Stolen golden lángos clutched in feet!
    outlineRect(ctx, 10, 21, 12, 6, '#d97706', rig.out, '#fbbf24', '#92400e');
    px(ctx, 12, 22, 8, 3, '#fef08a');
    px(ctx, 14, 23, 4, 1, '#ffffff');
  },

  hattyu_helen: (ctx, rig, t) => {
    const glide = Math.round(Math.sin(t * 2.5) * 0.8);
    drawAura(ctx, 16, 25, 13, 'rgba(56,189,248,0.28)');
    // Sparkling water ripple
    px(ctx, 4, 26, 24, 2, '#38bdf8');
    px(ctx, 7 + glide, 25, 18, 1, '#bae6fd');
    // Graceful puffed white swan wings & body
    outlineRect(ctx, 7, 15 + glide, 17, 10, '#f8fafc', rig.out, '#ffffff', '#cbd5e1');
    outlineRect(ctx, 9, 13 + glide, 11, 7, '#e2e8f0', rig.out, '#ffffff');
    // Iconic S-curved neck!
    outlineRect(ctx, 20, 9 + glide, 3, 8, '#f8fafc', rig.out, '#ffffff');
    outlineRect(ctx, 18, 5 + glide, 6, 5, '#f8fafc', rig.out, '#ffffff');
    px(ctx, 22, 7 + glide, 1, 1, '#111622');
    outlineRect(ctx, 24, 7 + glide, 4, 2, '#f97316', rig.out, '#fde047');
    drawCrown(ctx, 18, 2 + glide, 6, rig);
  },

  metrog_galamb: (ctx, rig, t) => {
    const bob = Math.round(Math.sin(t * 3.8) * 0.6);
    drawShadow(ctx, 8, 28, 16);
    // BKK blue uniformed fat pigeon!
    outlineRect(ctx, 9, 12 + bob, 14, 13, '#1d4ed8', rig.out, '#60a5fa', '#1e3a8a');
    outlineRect(ctx, 11, 15 + bob, 10, 7, '#3b82f6', rig.out, '#93c5fd');
    // Golden badge + yellow whistle
    px(ctx, 13, 17 + bob, 3, 3, '#facc15');
    px(ctx, 18, 14 + bob, 4, 2, '#fde047');
    outlineRect(ctx, 11, 6 + bob, 10, 6, '#94a3b8', rig.out, '#cbd5e1');
    // Peaked conductor cap
    outlineRect(ctx, 10, 3 + bob, 12, 3, '#1e3a8a', rig.out, '#60a5fa');
    px(ctx, 16, 5 + bob, 6, 1, '#0f172a');
    drawEyes(ctx, 13, 17, 8 + bob, t);
    px(ctx, 12, 25, 3, 3, '#f472b6');
    px(ctx, 17, 25, 3, 3, '#f472b6');
  },

  ho_bagoly: (ctx, rig, t) => {
    const bob = Math.round(Math.sin(t * 3.2) * 0.7);
    const flap = Math.round(Math.sin(t * 5) * 1.5);
    drawShadow(ctx, 9, 28, 14);
    // Wide snowy-white wings
    outlineRect(ctx, 3, 12 + flap, 7, 11, '#e2e8f0', rig.out, '#ffffff', '#94a3b8');
    outlineRect(ctx, 22, 12 + flap, 7, 11, '#e2e8f0', rig.out, '#ffffff', '#94a3b8');
    // Round snowy body with slate feather specks
    outlineRect(ctx, 9, 7 + bob, 14, 18, '#f8fafc', rig.out, '#ffffff', '#cbd5e1');
    px(ctx, 11, 18 + bob, 2, 1, '#64748b');
    px(ctx, 18, 20 + bob, 2, 1, '#64748b');
    px(ctx, 14, 22 + bob, 3, 1, '#64748b');
    // Cyan glowing owl eyes
    outlineRect(ctx, 11, 10 + bob, 4, 4, '#22d3ee', rig.out, '#a5f3fc');
    outlineRect(ctx, 17, 10 + bob, 4, 4, '#22d3ee', rig.out, '#a5f3fc');
    px(ctx, 12, 11 + bob, 2, 2, '#0f172a');
    px(ctx, 18, 11 + bob, 2, 2, '#0f172a');
    px(ctx, 15, 13 + bob, 2, 2, '#f59e0b');
    // Tiny drifting snowflake
    const sfY = (t * 8) % 24;
    px(ctx, 4, sfY, 2, 2, '#bae6fd');
    px(ctx, 27, (sfY + 12) % 26, 2, 2, '#e0f2fe');
  },

  griffmadar: (ctx, rig, t) => {
    const flap = Math.round(Math.sin(t * 5.2) * 2);
    drawAura(ctx, 16, 15, 16, 'rgba(56,189,248,0.36)');
    drawShadow(ctx, 6, 28, 20);
    // Electric eagle wings
    outlineRect(ctx, 1, 6 + flap, 9, 13, '#0284c7', rig.out, '#38bdf8', '#1e3a8a');
    outlineRect(ctx, 22, 6 + flap, 9, 13, '#0284c7', rig.out, '#38bdf8', '#1e3a8a');
    // Lion golden haunches & tail
    outlineRect(ctx, 8, 16, 16, 9, '#eab308', rig.out, '#fef08a', '#a16207');
    outlineRect(ctx, 8, 25, 4, 4, '#d97706', rig.out);
    outlineRect(ctx, 20, 25, 4, 4, '#d97706', rig.out);
    // White eagle chest & head + hooked beak
    outlineRect(ctx, 10, 9, 12, 10, '#f8fafc', rig.out, '#ffffff', '#cbd5e1');
    outlineRect(ctx, 11, 4, 10, 7, '#f8fafc', rig.out, '#ffffff');
    drawEyes(ctx, 12, 18, 6, t, '#38bdf8', '#fef08a');
    outlineRect(ctx, 14, 8, 4, 3, '#facc15', rig.out);
    if (Math.sin(t * 14) > 0.2) {
      px(ctx, 3, 19 + flap, 2, 5, '#fef08a');
      px(ctx, 27, 19 + flap, 2, 5, '#38bdf8');
    }
  },

  // --- RODENTS, INSECTS, BEASTS & DRAGONS ---
  kuka_karcsi: (ctx, rig, t) => {
    const twitch = Math.sin(t * 8) > 0.5 ? 1 : 0;
    drawShadow(ctx, 9, 27, 14);
    // Curly pink rat tail
    px(ctx, 4, 21 + twitch, 5, 2, '#f472b6');
    px(ctx, 3, 19, 2, 3, '#f472b6');
    // Cute hunched trash mouse
    outlineRect(ctx, 9, 15, 14, 10, rig.primary, rig.out, rig.primaryHi, rig.primarySh);
    // Big round ears!
    outlineRect(ctx, 9, 10, 5, 5, rig.primary, rig.out, '#f472b6');
    outlineRect(ctx, 18, 10, 5, 5, rig.primary, rig.out, '#f472b6');
    drawEyes(ctx, 12, 18, 17, t);
    px(ctx, 15, 19, 2, 2, '#f472b6');
    // Tiny whiskers
    px(ctx, 7, 19, 3, 1, '#e2e8f0');
    px(ctx, 22, 19, 3, 1, '#e2e8f0');
    px(ctx, 11, 25, 3, 2, '#f472b6');
    px(ctx, 18, 25, 3, 2, '#f472b6');
  },

  patkany_peti: (ctx, rig, t) => {
    const bob = Math.round(Math.sin(t * 4.5) * 0.6);
    drawShadow(ctx, 7, 28, 18);
    // Long whipping sewer tail
    px(ctx, 2, 22, 7, 2, '#ec4899');
    px(ctx, 1, 20 + Math.round(Math.sin(t * 6)), 2, 3, '#ec4899');
    outlineRect(ctx, 8, 13 + bob, 14, 12, rig.primary, rig.out, rig.primaryHi, rig.primarySh);
    outlineRect(ctx, 9, 6 + bob, 12, 8, rig.primary, rig.out, rig.primaryHi);
    // Round rat ears + glowing metro headlamp!
    outlineRect(ctx, 7, 3 + bob, 4, 4, rig.secondary, rig.out, '#f472b6');
    outlineRect(ctx, 19, 3 + bob, 4, 4, rig.secondary, rig.out, '#f472b6');
    outlineRect(ctx, 12, 4 + bob, 6, 3, '#fef08a', rig.out, '#ffffff');
    drawEyes(ctx, 11, 17, 9 + bob, t, '#ef4444');
    // Blue IKEA loot bag slung at side
    outlineRect(ctx, 21, 15 + bob, 8, 8, '#1d4ed8', rig.out, '#60a5fa');
    px(ctx, 23, 18 + bob, 4, 2, '#facc15');
    px(ctx, 10, 25, 3, 3, '#f472b6');
    px(ctx, 17, 25, 3, 3, '#f472b6');
  },

  szennycsatorna_szabi: (ctx, rig, t) => {
    const bob = Math.round(Math.sin(t * 3.4) * 0.7);
    drawAura(ctx, 16, 15, 16, 'rgba(132,204,22,0.34)');
    drawShadow(ctx, 5, 28, 22);
    // Tattered sewer cape
    outlineRect(ctx, 4, 12 + bob, 24, 13, '#365314', rig.out, '#65a30d');
    outlineRect(ctx, 8, 12 + bob, 16, 13, rig.primary, rig.out, rig.primaryHi, rig.primarySh);
    // Crowned massive rat king head with long whiskers
    outlineRect(ctx, 9, 5 + bob, 14, 9, rig.primary, rig.out, rig.primaryHi);
    drawCrown(ctx, 11, 1 + bob, 10, rig);
    px(ctx, 11, 8 + bob, 3, 2, '#fde047');
    px(ctx, 18, 8 + bob, 3, 2, '#fde047');
    px(ctx, 3, 11 + bob, 7, 1, '#f8fafc');
    px(ctx, 22, 11 + bob, 7, 1, '#f8fafc');
    // Glowing toxic sewer lantern
    outlineRect(ctx, 25, 13 + bob, 5, 7, '#a3e635', rig.out, '#fef08a');
    px(ctx, 26, 15 + bob, 3, 3, '#ffffff');
    px(ctx, 10, 25, 4, 4, '#f472b6');
    px(ctx, 18, 25, 4, 4, '#f472b6');
  },

  csotany_csongor: (ctx, rig, t) => {
    const legTick = Math.floor(t * 10) % 2;
    drawShadow(ctx, 6, 27, 20);
    // 6 animated scuttling cockroach legs!
    for (let i = 0; i < 3; i++) {
      const off = (i + legTick) % 2;
      px(ctx, 6 + i * 7, 22 + off, 2, 5, '#451a03');
      px(ctx, 8 + i * 6, 23 - off, 2, 4, '#451a03');
    }
    // Glossy segmented brown carapace shell
    outlineRect(ctx, 6, 14, 20, 10, '#78350f', rig.out, '#d97706', '#451a03');
    px(ctx, 12, 14, 1, 10, '#451a03');
    px(ctx, 18, 14, 1, 10, '#451a03');
    // Twitching long antennae!
    const tw = Math.round(Math.sin(t * 9) * 1.5);
    px(ctx, 23, 11 + tw, 6, 1, '#92400e');
    px(ctx, 22, 9 - tw, 7, 1, '#92400e');
    px(ctx, 22, 17, 2, 2, '#facc15');
    px(ctx, 22, 20, 2, 2, '#facc15');
  },

  pest_pince: (ctx, rig, t) => {
    const bob = Math.round(Math.sin(t * 3.8) * 0.6);
    drawShadow(ctx, 6, 28, 20);
    // Towering armored underground scarab beetle lord!
    outlineRect(ctx, 7, 11 + bob, 18, 14, rig.primary, rig.out, '#a3e635', rig.primarySh);
    px(ctx, 15, 11 + bob, 2, 14, rig.out); // wing casing split
    outlineRect(ctx, 10, 5 + bob, 12, 7, rig.secondary, rig.out, rig.secondaryHi);
    // Huge beetle pincers/horn!
    outlineRect(ctx, 9, 1 + bob, 3, 5, '#fde047', rig.out);
    outlineRect(ctx, 20, 1 + bob, 3, 5, '#fde047', rig.out);
    px(ctx, 12, 8 + bob, 2, 2, '#ef4444');
    px(ctx, 18, 8 + bob, 2, 2, '#ef4444');
    // 4 heavy spiked insect legs
    px(ctx, 4, 18 + bob, 3, 3, '#1e293b');
    px(ctx, 25, 18 + bob, 3, 3, '#1e293b');
    px(ctx, 6, 24, 3, 4, '#1e293b');
    px(ctx, 23, 24, 3, 4, '#1e293b');
  },

  sasko_samu: (ctx, rig, t) => {
    const jump = Math.abs(Math.sin(t * 5.2)) * 4;
    drawShadow(ctx, 8, 28, 16);
    // Huge spring-loaded back grasshopper legs!
    outlineRect(ctx, 5, 14 - jump, 5, 11, '#4d7c0f', rig.out, '#a3e635');
    px(ctx, 3, 23 - jump, 5, 2, '#365314');
    // Sleek green arched body
    outlineRect(ctx, 9, 15 - jump, 14, 7, '#65a30d', rig.out, '#bef264', '#3f6212');
    outlineRect(ctx, 18, 11 - jump, 7, 7, '#84cc16', rig.out, '#d9f99d');
    px(ctx, 22, 12 - jump, 2, 3, '#111622');
    // Long antennae
    px(ctx, 22, 7 - jump, 6, 1, '#365314');
    px(ctx, 20, 6 - jump, 6, 1, '#365314');
  },

  tucsok_tibor: (ctx, rig, t) => {
    const sway = Math.round(Math.sin(t * 6));
    drawShadow(ctx, 8, 28, 16);
    // Sleek black-gold cricket bard playing a tiny violin!
    outlineRect(ctx, 9, 11, 12, 14, '#1e293b', rig.out, '#475569');
    outlineRect(ctx, 10, 5, 10, 7, '#0f172a', rig.out, '#334155');
    // Fancy tiny fedora
    outlineRect(ctx, 8, 3, 14, 2, '#78350f', rig.out);
    outlineRect(ctx, 11, 1, 8, 3, '#92400e', rig.out);
    px(ctx, 12, 7, 2, 2, '#facc15');
    px(ctx, 17, 7, 2, 2, '#facc15');
    // Golden violin & bow!
    outlineRect(ctx, 18, 14 + sway * 0.5, 8, 6, '#d97706', rig.out, '#fef08a');
    px(ctx, 15 + sway, 16, 12, 1, '#f8fafc');
    // Floating musical note!
    const ny = 6 - Math.round((t * 7) % 5);
    px(ctx, 26, ny, 2, 2, '#facc15');
    px(ctx, 28, ny - 3, 1, 4, '#facc15');
  },

  urge_urfi: (ctx, rig, t) => {
    const peek = Math.round(Math.sin(t * 4) * 1.5);
    // Dirt mound hole!
    outlineRect(ctx, 4, 23, 24, 6, '#78350f', rig.out, '#b45309', '#451a03');
    // Popping cute prairie gopher!
    outlineRect(ctx, 10, 10 + peek, 12, 14, '#a16207', rig.out, '#facc15', '#713f12');
    outlineRect(ctx, 12, 16 + peek, 8, 7, '#fef08a', rig.out);
    px(ctx, 10, 9 + peek, 3, 2, '#713f12');
    px(ctx, 19, 9 + peek, 3, 2, '#713f12');
    drawEyes(ctx, 12, 18, 12 + peek, t);
    // Cute buck tooth!
    px(ctx, 15, 15 + peek, 2, 2, '#ffffff');
  },

  vakond_vince: (ctx, rig, t) => {
    const dig = Math.round(Math.sin(t * 7));
    drawShadow(ctx, 6, 28, 20);
    // Chubby velvety dark mole
    outlineRect(ctx, 8, 12, 16, 14, '#334155', rig.out, '#64748b', '#0f172a');
    // Huge pink digging shovel claws!
    outlineRect(ctx, 2, 16 + dig, 6, 7, '#f472b6', rig.out, '#fbcfe8');
    outlineRect(ctx, 24, 16 - dig, 6, 7, '#f472b6', rig.out, '#fbcfe8');
    // Pink star-snout + tiny miner helmet with beam!
    outlineRect(ctx, 13, 14, 6, 4, '#fb7185', rig.out, '#fecdd3');
    outlineRect(ctx, 10, 6, 12, 5, '#eab308', rig.out, '#fef08a');
    px(ctx, 14, 7, 4, 3, '#ffffff');
    // Tiny cute squinted eyes
    px(ctx, 11, 12, 2, 1, '#0f172a');
    px(ctx, 19, 12, 2, 1, '#0f172a');
  },

  hortobagyi_borz: (ctx, rig, t) => {
    const bob = Math.round(Math.sin(t * 3.6) * 0.6);
    drawShadow(ctx, 4, 28, 24);
    // Fierce striped steppe badger with bandit mask!
    outlineRect(ctx, 5, 14 + bob, 22, 11, '#475569', rig.out, '#94a3b8', '#1e293b');
    // White dorsal stripe down back
    px(ctx, 7, 14 + bob, 18, 3, '#f8fafc');
    // Classic black-and-white badger face
    outlineRect(ctx, 17, 9 + bob, 11, 9, '#f8fafc', rig.out, '#ffffff');
    px(ctx, 19, 10 + bob, 3, 7, '#0f172a');
    px(ctx, 24, 10 + bob, 3, 7, '#0f172a');
    px(ctx, 20, 12 + bob, 2, 2, '#facc15');
    px(ctx, 25, 12 + bob, 2, 2, '#facc15');
    px(ctx, 27, 15 + bob, 2, 2, '#0f172a');
    // Outlaw red scarf
    px(ctx, 15, 17 + bob, 4, 6, '#dc2626');
    outlineRect(ctx, 7, 25, 5, 4, '#0f172a', rig.out);
    outlineRect(ctx, 19, 25, 5, 4, '#0f172a', rig.out);
  },

  szurike_sanyi: (ctx, rig, t) => {
    const look = Math.sin(t * 2.8) > 0 ? 1 : -1;
    drawShadow(ctx, 9, 28, 14);
    // Alert upright tall skinny meerkat!
    outlineRect(ctx, 12, 11, 8, 15, '#d97706', rig.out, '#fde047', '#92400e');
    outlineRect(ctx, 13, 14, 6, 9, '#fef3c7', rig.out);
    // Tail kickstand
    outlineRect(ctx, 8, 22, 5, 3, '#92400e', rig.out);
    // Meerkat head + dark eye mask!
    outlineRect(ctx, 11 + look, 4, 10, 7, '#eab308', rig.out, '#fef08a');
    px(ctx, 12 + look, 6, 8, 3, '#451a03');
    px(ctx, 13 + look, 7, 2, 2, '#ffffff');
    px(ctx, 17 + look, 7, 2, 2, '#ffffff');
    px(ctx, 14 + look, 7, 1, 1, '#0f172a');
    px(ctx, 18 + look, 7, 1, 1, '#0f172a');
    px(ctx, 15 + look, 9, 2, 1, '#0f172a');
    px(ctx, 11, 26, 3, 2, '#78350f');
    px(ctx, 18, 26, 3, 2, '#78350f');
  },

  gyik_gyuri: (ctx, rig, t) => {
    const bob = Math.round(Math.sin(t * 4.8) * 0.8);
    drawShadow(ctx, 9, 28, 14);
    // Cute pocket dragon tail + tiny ember puff!
    outlineRect(ctx, 4, 19 + bob, 6, 4, rig.primary, rig.out, rig.primaryHi);
    px(ctx, 2, 17 + bob, 3, 3, Math.sin(t * 10) > 0 ? '#f97316' : '#facc15');
    // Chubby little green-indigo dragon body
    outlineRect(ctx, 10, 14 + bob, 12, 11, rig.primary, rig.out, rig.primaryHi, rig.primarySh);
    outlineRect(ctx, 13, 17 + bob, 7, 6, '#fde047', rig.out);
    // Tiny cute flapping wings
    outlineRect(ctx, 7, 12 + bob, 4, 5, rig.secondary, rig.out);
    // Big cute dragon head + tiny horns
    outlineRect(ctx, 12, 6 + bob, 11, 9, rig.primary, rig.out, rig.primaryHi);
    px(ctx, 13, 3 + bob, 2, 3, '#fde047');
    px(ctx, 19, 3 + bob, 2, 3, '#fde047');
    drawEyes(ctx, 15, 20, 9 + bob, t);
    // Tiny fire puff from snout!
    if (Math.sin(t * 6) > 0.2) px(ctx, 24, 10 + bob, 4, 2, '#f97316');
  },

  sarkany_saci: (ctx, rig, t) => {
    const flap = Math.round(Math.sin(t * 4.2) * 2);
    drawShadow(ctx, 6, 28, 20);
    // Wide bat-like wyvern wings
    outlineRect(ctx, 1, 7 + flap, 9, 13, rig.secondary, rig.out, rig.secondaryHi);
    outlineRect(ctx, 22, 7 + flap, 9, 13, rig.secondary, rig.out, rig.secondaryHi);
    // Coiled dragon torso + armored belly
    outlineRect(ctx, 9, 12, 14, 13, rig.primary, rig.out, rig.primaryHi, rig.primarySh);
    outlineRect(ctx, 12, 15, 8, 9, '#f59e0b', rig.out, '#fef08a');
    // Fierce horned dragon head
    outlineRect(ctx, 10, 4, 12, 9, rig.primary, rig.out, rig.rim);
    outlineRect(ctx, 9, 1, 3, 4, '#f8fafc', rig.out);
    outlineRect(ctx, 20, 1, 3, 4, '#f8fafc', rig.out);
    px(ctx, 12, 7, 3, 2, '#fef08a');
    px(ctx, 17, 7, 3, 2, '#fef08a');
    px(ctx, 10, 25, 4, 4, rig.primarySh);
    px(ctx, 18, 25, 4, 4, rig.primarySh);
  },

  susu_sarkany: (ctx, rig, t) => {
    const bob = Math.round(Math.sin(t * 2.5) * 0.7);
    drawAura(ctx, 16, 15, 16, 'rgba(99,102,241,0.38)');
    drawShadow(ctx, 5, 28, 22);
    // Friendly towering classic one-headed Hungarian dragon grandpa!
    outlineRect(ctx, 2, 18 + bob, 8, 7, '#16a34a', rig.out, '#4ade80'); // long tail
    // Big round friendly dragon belly
    outlineRect(ctx, 8, 12 + bob, 16, 15, '#16a34a', rig.out, '#4ade80', '#14532d');
    outlineRect(ctx, 11, 15 + bob, 10, 10, '#facc15', rig.out, '#fef08a');
    // Sweet warm horned single head + smile!
    outlineRect(ctx, 9, 3 + bob, 14, 10, '#22c55e', rig.out, '#86efac');
    outlineRect(ctx, 10, 1 + bob, 3, 3, '#f59e0b', rig.out);
    outlineRect(ctx, 19, 1 + bob, 3, 3, '#f59e0b', rig.out);
    drawEyes(ctx, 12, 18, 6 + bob, t);
    px(ctx, 13, 10 + bob, 6, 1, '#14532d'); // friendly grin!
    // Royal cape & scepter
    drawCrown(ctx, 13, 0 + bob, 6, rig);
  },

  // --- 10 LEGENDARY HUNGARIAN FOLKLORE CRYPTIDS (#141 - #150) ---
  hanyistok: (ctx, rig, t) => {
    const bob = Math.round(Math.sin(t * 3.0) * 0.8);
    drawAura(ctx, 16, 16, 16, 'rgba(20,184,166,0.44)');
    drawShadow(ctx, 6, 28, 20);
    // Marsh reed mane behind shoulders
    for (let x = 7; x <= 23; x += 4) px(ctx, x, 4 + bob, 2, 8, '#15803d');
    // Teal web-footed swamp monster body
    outlineRect(ctx, 8, 12 + bob, 16, 13, '#0f766e', rig.out, '#2dd4bf', '#134e4a');
    outlineRect(ctx, 11, 15 + bob, 10, 8, '#65a30d', rig.out, '#bef264');
    // Glowing swamp-creature eyes
    outlineRect(ctx, 10, 6 + bob, 12, 7, '#115e59', rig.out, '#5eead4');
    px(ctx, 12, 8 + bob, 3, 2, '#fde047');
    px(ctx, 18, 8 + bob, 3, 2, '#fde047');
    // Webbed arms + drifting fireflies
    outlineRect(ctx, 3, 14 - bob, 5, 8, '#0f766e', rig.out, '#2dd4bf');
    outlineRect(ctx, 24, 14 + bob, 5, 8, '#0f766e', rig.out, '#2dd4bf');
    px(ctx, 4 + Math.round(Math.sin(t * 3) * 2), 6, 2, 2, '#fde047');
    px(ctx, 26 - Math.round(Math.cos(t * 3) * 2), 9, 2, 2, '#99f6e4');
  },

  markolab: (ctx, rig, t) => {
    const hover = Math.round(Math.sin(t * 3.5) * 1.4);
    drawAura(ctx, 16, 14, 16, 'rgba(139,92,246,0.45)');
    // Huge dark midnight shadow wings
    outlineRect(ctx, 1, 6 + hover, 10, 15, '#1e1b4b', rig.out, '#6d28d9');
    outlineRect(ctx, 21, 6 + hover, 10, 15, '#1e1b4b', rig.out, '#6d28d9');
    // Floating beast body chomping a golden crescent moon!
    outlineRect(ctx, 9, 8 + hover, 14, 15, '#0f172a', rig.out, '#4c1d95');
    // Giant glowing crescent moon held in claws/jaws!
    outlineRect(ctx, 10, 16 + hover, 12, 8, '#facc15', rig.out, '#fef08a');
    px(ctx, 13, 17 + hover, 7, 6, '#0f172a');
    // Fierce horned silhouette + blazing gold eyes
    outlineRect(ctx, 9, 2 + hover, 3, 6, '#c084fc', rig.out);
    outlineRect(ctx, 20, 2 + hover, 3, 6, '#c084fc', rig.out);
    px(ctx, 12, 11 + hover, 3, 2, '#facc15');
    px(ctx, 17, 11 + hover, 3, 2, '#facc15');
  },

  ludverc: (ctx, rig, t) => {
    const f = Math.round(Math.sin(t * 10));
    drawAura(ctx, 16, 15, 16, 'rgba(249,115,22,0.48)');
    // Blazing phoenix-imp flame trail!
    outlineRect(ctx, 11, 20 + f * 0.5, 10, 8, '#b91c1c', rig.out, '#f97316');
    px(ctx, 13, 23 - f * 0.5, 6, 5, '#fde047');
    // Sweeping fiery wings
    outlineRect(ctx, 2, 8 + f, 10, 10, '#ea580c', rig.out, '#fef08a', '#991b1b');
    outlineRect(ctx, 20, 8 - f, 10, 10, '#ea580c', rig.out, '#fef08a', '#991b1b');
    // Radiant flame body & horns
    outlineRect(ctx, 9, 8, 14, 13, '#dc2626', rig.out, '#fde047', '#7f1d1d');
    px(ctx, 11, 3 + f * 0.5, 3, 5, '#f97316');
    px(ctx, 18, 3 - f * 0.5, 3, 5, '#f97316');
    px(ctx, 12, 12, 3, 2, '#ffffff');
    px(ctx, 17, 12, 3, 2, '#ffffff');
  },

  csodaszarvas: (ctx, rig, t) => {
    const bob = Math.round(Math.sin(t * 2.5) * 0.6);
    drawAura(ctx, 16, 13, 16, 'rgba(250,204,21,0.5)');
    drawShadow(ctx, 7, 28, 18);
    // Towering golden starry branching antlers!
    px(ctx, 8, 2 + bob, 2, 8, '#fef08a');
    px(ctx, 5, 4 + bob, 4, 2, '#f59e0b');
    px(ctx, 6, 1 + bob, 2, 2, '#ffffff');
    px(ctx, 22, 2 + bob, 2, 8, '#fef08a');
    px(ctx, 23, 4 + bob, 4, 2, '#f59e0b');
    px(ctx, 24, 1 + bob, 2, 2, '#ffffff');
    if (Math.sin(t * 5) > 0) drawSparkle(ctx, 16, 2 + bob, 2, '#38bdf8');
    // Noble radiant golden-white stag body!
    outlineRect(ctx, 6, 15 + bob, 19, 9, '#f59e0b', rig.out, '#fef08a', '#b45309');
    // Slender legs
    px(ctx, 7, 24, 2, 5, '#b45309');
    px(ctx, 11, 24, 2, 5, '#f59e0b');
    px(ctx, 18, 24, 2, 5, '#f59e0b');
    px(ctx, 22, 24, 2, 5, '#b45309');
    // Graceful upright stag neck & head
    outlineRect(ctx, 18, 9 + bob, 5, 8, '#fbbf24', rig.out, '#ffffff');
    outlineRect(ctx, 17, 6 + bob, 8, 5, '#fef08a', rig.out, '#ffffff');
    px(ctx, 22, 7 + bob, 2, 2, '#38bdf8');
    px(ctx, 25, 8 + bob, 2, 2, '#0f172a');
  },

  fanyuvo: (ctx, rig, t) => {
    const stomp = Math.round(Math.sin(t * 2.4) * 0.6);
    drawAura(ctx, 16, 15, 16, 'rgba(217,119,6,0.38)');
    drawShadow(ctx, 5, 28, 22);
    // Massive gnarled oak-tree-trunk forest giant!
    outlineRect(ctx, 7, 10 + stomp, 16, 15, '#78350f', rig.out, '#b45309', '#451a03');
    // Mossy green leafy beard & shoulder crown!
    outlineRect(ctx, 5, 4 + stomp, 20, 7, '#15803d', rig.out, '#4ade80', '#14532d');
    outlineRect(ctx, 9, 13 + stomp, 12, 5, '#166534', rig.out, '#4ade80');
    px(ctx, 11, 10 + stomp, 3, 2, '#fef08a');
    px(ctx, 17, 10 + stomp, 3, 2, '#fef08a');
    // Uprooted pine log weapon slung over shoulder!
    outlineRect(ctx, 23, 6 + stomp, 5, 19, '#92400e', rig.out, '#d97706');
    px(ctx, 22, 3 + stomp, 7, 4, '#16a34a');
    outlineRect(ctx, 8, 25, 5, 4, '#451a03', rig.out);
    outlineRect(ctx, 17, 25, 5, 4, '#451a03', rig.out);
  },

  gellert_banya: (ctx, rig, t) => {
    const hover = Math.round(Math.sin(t * 3.8) * 1.6);
    drawAura(ctx, 16, 15, 16, 'rgba(236,72,153,0.44)');
    // Flying glowing yellow 4-6 tram seat instead of a broom!
    outlineRect(ctx, 4, 21 + hover, 24, 5, '#eab308', rig.out, '#fef08a', '#a16207');
    px(ctx, 5, 22 + hover, 22, 2, '#1e3a8a');
    // Purple witch cloak & tall pointed witch hat
    outlineRect(ctx, 9, 11 + hover, 14, 11, '#831843', rig.out, '#ec4899', '#500724');
    outlineRect(ctx, 11, 6 + hover, 10, 6, '#a3e635', rig.out, '#d9f99d'); // green witch face!
    outlineRect(ctx, 7, 5 + hover, 18, 2, '#1e1b4b', rig.out);
    outlineRect(ctx, 12, 0 + hover, 8, 5, '#4c1d95', rig.out, '#a855f7');
    px(ctx, 13, 8 + hover, 2, 2, '#fef08a');
    px(ctx, 17, 8 + hover, 2, 2, '#fef08a');
    px(ctx, 2 + Math.round(Math.sin(t * 8) * 2), 18 + hover, 2, 2, '#f472b6');
  },

  bakonyi_vadkan: (ctx, rig, t) => {
    const heave = Math.round(Math.sin(t * 4.5) * 0.7);
    drawAura(ctx, 16, 16, 16, 'rgba(185,28,28,0.34)');
    drawShadow(ctx, 4, 28, 24);
    // Massive bristled wild boar body!
    outlineRect(ctx, 4, 12 + heave, 21, 13, '#44403c', rig.out, '#78716c', '#1c1917');
    // Spiky dorsal bristles
    for (let x = 6; x <= 20; x += 3) px(ctx, x, 9 + heave, 2, 3, '#1c1917');
    // Huge fierce head + giant curved ivory tusks!
    outlineRect(ctx, 19, 11 + heave, 10, 11, '#57534e', rig.out, '#a8a29e');
    outlineRect(ctx, 26, 14 + heave, 4, 6, '#f8fafc', rig.out, '#ffffff');
    px(ctx, 28, 12 + heave, 2, 3, '#fef08a'); // tusk curve tip!
    px(ctx, 22, 13 + heave, 3, 2, '#ef4444'); // blazing red eye
    outlineRect(ctx, 6, 25, 5, 4, '#1c1917', rig.out);
    outlineRect(ctx, 17, 25, 5, 4, '#1c1917', rig.out);
  },

  vasorru_baba: (ctx, rig, t) => {
    const hover = Math.round(Math.sin(t * 3.8) * 1.4);
    drawAura(ctx, 16, 16, 16, 'rgba(34,211,238,0.4)');
    // Flying riveted iron mortar bowl!
    outlineRect(ctx, 5, 19 + hover, 22, 8, '#475569', rig.out, '#94a3b8', '#0f172a');
    px(ctx, 8, 22 + hover, 16, 1, '#22d3ee');
    // Iron-nosed crone rising out of the mortar
    outlineRect(ctx, 10, 10 + hover, 12, 10, '#1e293b', rig.out, '#64748b');
    outlineRect(ctx, 11, 4 + hover, 10, 7, '#cbd5e1', rig.out, '#f8fafc');
    // Long sharp gleaming IRON NOSE!
    outlineRect(ctx, 20, 7 + hover, 7, 2, '#94a3b8', rig.out, '#ffffff');
    px(ctx, 14, 6 + hover, 2, 2, '#22d3ee');
    px(ctx, 18, 6 + hover, 2, 2, '#22d3ee');
    // Kerchief & wooden pestle
    outlineRect(ctx, 9, 2 + hover, 14, 3, '#0891b2', rig.out, '#67e8f9');
    px(ctx, 4, 8 + hover, 2, 15, '#92400e');
  },

  blaha_csaszar: (ctx, rig, t) => {
    const bob = Math.round(Math.sin(t * 2.8) * 0.7);
    drawAura(ctx, 16, 15, 16, 'rgba(250,204,21,0.52)');
    drawShadow(ctx, 3, 28, 26);
    // Glowing M2 subway arch behind coiled golden dragon!
    outlineRect(ctx, 3, 7 + bob, 26, 20, '#0f172a', '#facc15', '#38bdf8');
    px(ctx, 6, 10 + bob, 20, 16, '#1e1b4b');
    // Coiled golden imperial dragon serpentine body!
    outlineRect(ctx, 6, 15 + bob, 20, 10, '#f59e0b', rig.out, '#fef08a', '#92400e');
    outlineRect(ctx, 9, 5 + bob, 14, 11, '#eab308', rig.out, '#ffffff', '#b45309');
    // Crowned dragon horns + cyan neon visor eyes!
    drawCrown(ctx, 11, 1 + bob, 10, rig);
    px(ctx, 11, 9 + bob, 4, 2, '#22d3ee');
    px(ctx, 17, 9 + bob, 4, 2, '#22d3ee');
    if (Math.sin(t * 8) > 0) drawSparkle(ctx, 27, 4 + bob, 2, '#22d3ee');
  },

  foldalatti_mici: (ctx, rig, t) => {
    const hover = Math.round(Math.sin(t * 3.4) * 1.6);
    const tailWag = Math.round(Math.sin(t * 4.2) * 1.2);
    // Soft luminous M1 yellow-gold & psychic pink aura
    drawAura(ctx, 16, 15 + hover, 15, 'rgba(244,114,182,0.48)');
    drawShadow(ctx, 9, 28, 14);
    // Long graceful curling pink tail curving behind and up
    px(ctx, 20, 18 + hover, 4, 2, '#db2777');
    px(ctx, 23, 14 + hover + tailWag, 3, 5, '#f472b6');
    px(ctx, 25, 9 + hover + tailWag, 3, 6, '#f9a8d4');
    outlineRect(ctx, 23, 5 + hover + tailWag, 5, 4, '#fbcfe8', rig.out, '#ffffff', '#db2777');
    // Small floating torso + tucked legs
    outlineRect(ctx, 11, 14 + hover, 10, 9, '#f472b6', rig.out, '#fbcfe8', '#be185d');
    outlineRect(ctx, 9, 20 + hover, 5, 5, '#ec4899', rig.out, '#f9a8d4');
    outlineRect(ctx, 17, 21 + hover, 4, 5, '#ec4899', rig.out, '#f9a8d4');
    // Tiny arms reaching playfully forward
    px(ctx, 8, 16 + hover, 3, 2, '#f9a8d4');
    px(ctx, 19, 15 + hover, 3, 2, '#f9a8d4');
    // Rounded expressive head + pointed ears
    outlineRect(ctx, 10, 5 + hover, 11, 10, '#f9a8d4', rig.out, '#ffffff', '#be185d');
    px(ctx, 9, 3 + hover, 3, 3, '#f472b6');
    px(ctx, 18, 3 + hover, 3, 3, '#f472b6');
    px(ctx, 10, 4 + hover, 1, 2, '#fce7f3');
    px(ctx, 19, 4 + hover, 1, 2, '#fce7f3');
    // Bright curious cyan psychic eyes
    px(ctx, 12, 9 + hover, 2, 3, '#0284c7');
    px(ctx, 12, 9 + hover, 1, 1, '#e0f2fe');
    px(ctx, 17, 9 + hover, 2, 3, '#0284c7');
    px(ctx, 17, 9 + hover, 1, 1, '#e0f2fe');
    // Twinkling mythic sparkles
    if (Math.sin(t * 7) > -0.1) drawSparkle(ctx, 6, 8 + hover, 2, '#fef08a');
    if (Math.cos(t * 6) > 0.1) drawSparkle(ctx, 26, 17 + hover, 2, '#67e8f9');
  }
};
