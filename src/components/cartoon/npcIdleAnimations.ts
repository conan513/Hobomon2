// 3 unique, character-specific idle animations for every bespoke Bob's Burgers cartoon NPC
// (both the 4 classic panel floor residents and all 11 newly added neighborhood caricatures).

export interface CartoonIdleTransform {
  beatIdx: 0 | 1 | 2;
  /** Progress inside current idle beat (0..1). */
  p: number;
  /** Smooth bell envelope (0 -> 1 -> 0) for seamless transitions. */
  env: number;
  /** Normalized body offsets (fraction of W / H). */
  bodyShiftX: number;
  bodyShiftY: number;
  bodyTiltRad: number;
  bodyScaleX: number;
  bodyScaleY: number;
  /** Extra head offsets/rotations stacked cleanly onto the neck pivot. */
  headShiftX: number;
  headShiftY: number;
  headTiltRad: number;
  /** Optional additive blink/squint bias (0 = normal, 1 = closed/sleepy). */
  forceBlink?: boolean;
  /** Optional eye pupil vertical/horizontal nudge for expressive idle glances. */
  eyeNudgeX?: number;
  eyeNudgeY?: number;
  /** Optional ember boost (e.g. Béla's deep cigarette drag). */
  emberBoost?: number;
  /** Optional steam boost (e.g. Laci's coffee sip, Marika's lángos, Karcsi's gyros). */
  steamBoost?: number;
}

const BEAT_DURATION: Record<string, number> = {
  panel_laci: 4.8,
  panel_bela: 5.0,
  panel_jani: 4.4,
  panel_pista: 4.6,
  parking_mechanic_joci: 4.7,
  trafik_shopkeeper: 4.2,
  playground_granny_marika: 5.1,
  prof_tibi: 4.9,
  lottozo_jolika: 4.3,
  courtyard_jogger_attila: 3.9,
  courtyard_dog_gizi: 4.5,
  storage_lomizo_ferko: 4.6,
  parking_taxi_sanyi: 4.8,
  playground_skater_dominik: 4.4,
  courtyard_night_karcsi: 5.2,
  garage4_pawnkeeper: 4.5,
  pub_bartender: 4.6,
  pub_tattoo: 4.9,
  pub_tattoo2: 4.4,
  pub_punk: 4.3,
  pub_punk2: 4.5,
  pub_brawler: 4.7
};

function bell(p: number): number {
  return Math.sin(p * Math.PI);
}

function softBell(p: number): number {
  const s = Math.sin(p * Math.PI);
  return s * s;
}

export function computeCartoonIdleState(
  npcId: string,
  t: number,
  seed: number
): CartoonIdleTransform {
  const dur = BEAT_DURATION[npcId] ?? 4.6;
  const cyclePos = ((t + seed * 1.37) % (dur * 3) + dur * 3) % (dur * 3);
  const beatIdx = Math.floor(cyclePos / dur) as 0 | 1 | 2;
  const p = (cyclePos % dur) / dur;
  const env = softBell(p);

  const st: CartoonIdleTransform = {
    beatIdx,
    p,
    env,
    bodyShiftX: 0,
    bodyShiftY: 0,
    bodyTiltRad: 0,
    bodyScaleX: 1,
    bodyScaleY: 1,
    headShiftX: 0,
    headShiftY: 0,
    headTiltRad: 0
  };

  switch (npcId) {
    case 'panel_laci':
      if (beatIdx === 0) {
        // 0: Kávészürcsölés
        st.bodyTiltRad = -0.022 * env;
        st.headTiltRad = -0.055 * env;
        st.headShiftY = 0.008 * env;
        st.steamBoost = 1.6 * env;
      } else if (beatIdx === 1) {
        // 1: Fáradt sóhaj
        const inhale = p < 0.42 ? Math.sin((p / 0.42) * Math.PI * 0.5) : Math.cos(((p - 0.42) / 0.58) * Math.PI * 0.5);
        st.bodyScaleY = 1 + 0.026 * inhale - 0.012 * (1 - inhale) * env;
        st.bodyScaleX = 1 + 0.014 * inhale;
        st.headTiltRad = 0.04 * bell(Math.max(0, (p - 0.4) / 0.6));
      } else {
        // 2: Folyosó-lesés
        st.bodyShiftX = -0.012 * env;
        st.headShiftX = -0.016 * env;
        st.headTiltRad = -0.03 * env;
        st.eyeNudgeX = -0.35 * env;
      }
      break;

    case 'panel_bela':
      if (beatIdx === 0) {
        // 0: Mélységes slukk
        st.bodyScaleY = 1 + 0.022 * env;
        st.bodyScaleX = 1 + 0.016 * env;
        st.headTiltRad = -0.045 * env;
        st.emberBoost = env;
        st.steamBoost = 1.8 * env;
      } else if (beatIdx === 1) {
        // 1: Félálmos bólogatás
        const nod = Math.sin(p * Math.PI * 2);
        st.bodyTiltRad = 0.018 * Math.sin(p * Math.PI * 2);
        st.headTiltRad = 0.08 * Math.max(0, nod) * env;
        st.headShiftY = 0.010 * Math.max(0, nod) * env;
        st.forceBlink = p > 0.25 && p < 0.72;
      } else {
        // 2: Hamurázás (two quick wrist jolts)
        const jolt = Math.sin(p * Math.PI * 10) * (p > 0.25 && p < 0.75 ? 1 : 0);
        st.bodyShiftX = jolt * 0.006;
        st.bodyShiftY = -Math.abs(jolt) * 0.006;
        st.headTiltRad = -0.03 * env;
      }
      break;

    case 'panel_jani':
      if (beatIdx === 0) {
        // 0: Jegyzetelés a csíptetőtáblán
        const scrib = Math.sin(p * Math.PI * 12) * env;
        st.bodyShiftY = Math.abs(scrib) * 0.005;
        st.headTiltRad = 0.075 * env;
        st.headShiftY = 0.006 * env;
        st.eyeNudgeY = 0.45 * env;
      } else if (beatIdx === 1) {
        // 1: Szemüvegigazítás & büszke bólintás
        st.bodyScaleY = 1 + 0.02 * env;
        st.headTiltRad = -0.06 * env;
        st.headShiftY = -0.007 * env;
      } else {
        // 2: Kíváncsi előrehajolás
        st.bodyTiltRad = 0.038 * env;
        st.bodyShiftX = 0.014 * env;
        st.headShiftX = 0.012 * env;
        st.eyeNudgeX = 0.35 * env;
      }
      break;

    case 'panel_pista':
      if (beatIdx === 0) {
        // 0: Gumibot-kopogtatás
        const stomp = Math.pow(Math.abs(Math.sin(p * Math.PI * 4)), 3);
        st.bodyShiftY = -stomp * 0.014 * env;
        st.bodyScaleY = 1 - stomp * 0.015 * env;
        st.headTiltRad = -0.025 * stomp;
      } else if (beatIdx === 1) {
        // 1: Hivatalos mellkas-duzzasztás
        st.bodyScaleX = 1 + 0.042 * env;
        st.bodyScaleY = 1 + 0.028 * env;
        st.headShiftY = -0.008 * env;
        st.headTiltRad = -0.04 * env;
      } else {
        // 2: Szigorú végigmérés
        st.bodyTiltRad = 0.026 * env;
        st.headTiltRad = 0.045 * env;
        st.eyeNudgeY = 0.25 * env;
        st.eyeNudgeX = 0.3 * Math.sin(p * Math.PI * 2);
      }
      break;

    case 'parking_mechanic_joci':
      if (beatIdx === 0) {
        // 0: Villáskulcs-himbálás
        const bob = Math.sin(p * Math.PI * 6) * env;
        st.bodyTiltRad = bob * 0.026;
        st.bodyShiftY = -Math.abs(bob) * 0.009;
      } else if (beatIdx === 1) {
        // 1: Motorháztető alá kémlelés (guggolás + vállrándítás)
        st.bodyScaleY = 1 - 0.04 * env;
        st.bodyScaleX = 1 + 0.028 * env;
        st.headTiltRad = -0.055 * env;
      } else {
        // 2: Lada-büszkeség (elégedett dupla bólintás)
        const nod = Math.sin(p * Math.PI * 4) * env;
        st.bodyTiltRad = -0.02 * env;
        st.headTiltRad = nod * 0.065;
      }
      break;

    case 'trafik_shopkeeper':
      if (beatIdx === 0) {
        // 0: Sorsjegy-legyezés
        const rock = Math.sin(p * Math.PI * 6) * env;
        st.bodyTiltRad = rock * 0.032;
        st.bodyShiftX = rock * 0.008;
      } else if (beatIdx === 1) {
        // 1: Szemüveg-csillanás & vagány hátradőlés
        st.bodyTiltRad = 0.028 * env;
        st.headTiltRad = -0.06 * env;
        st.headShiftY = -0.005 * env;
      } else {
        // 2: Kassza- és ajtóless
        const scan = Math.sin(p * Math.PI * 2);
        st.headShiftX = scan * 0.014 * env;
        st.eyeNudgeX = scan * 0.55;
      }
      break;

    case 'playground_granny_marika':
      if (beatIdx === 0) {
        // 0: Meleg lángos-kínálgatás
        const offer = Math.sin(p * Math.PI * 2) * env;
        st.bodyShiftY = -Math.abs(offer) * 0.012;
        st.bodyTiltRad = -0.028 * env;
        st.steamBoost = 1.7 * env;
      } else if (beatIdx === 1) {
        // 1: Kedves nagyi-bólogatás / kuncogás
        const chuck = Math.abs(Math.sin(p * Math.PI * 6)) * env;
        st.bodyShiftY = -chuck * 0.008;
        st.headTiltRad = Math.sin(p * Math.PI * 4) * 0.055 * env;
      } else {
        // 2: Lábujjhegyre állós figyelés
        st.bodyScaleY = 1 + 0.032 * env;
        st.bodyShiftY = -0.01 * env;
        st.headShiftX = -0.01 * env;
        st.headTiltRad = -0.04 * env;
      }
      break;

    case 'prof_tibi':
      if (beatIdx === 0) {
        // 0: Nagyító-fókuszálás
        st.bodyTiltRad = -0.036 * env;
        st.bodyShiftX = -0.012 * env;
        st.headShiftX = -0.008 * env;
        st.eyeNudgeX = -0.4 * env;
      } else if (beatIdx === 1) {
        // 1: Heuréka-ugrás
        const hop = p > 0.25 && p < 0.65 ? Math.sin(((p - 0.25) / 0.4) * Math.PI) : 0;
        st.bodyShiftY = -hop * 0.036;
        st.bodyScaleY = 1 + hop * 0.035;
        st.headTiltRad = -hop * 0.07;
      } else {
        // 2: Bölcs merengő himbálás
        st.bodyTiltRad = Math.sin(p * Math.PI * 2) * 0.028 * env;
        st.headTiltRad = Math.sin(p * Math.PI * 4) * 0.04 * env;
      }
      break;

    case 'lottozo_jolika':
      if (beatIdx === 0) {
        // 0: Kabala-rázás
        const jiggle = Math.sin(p * Math.PI * 10) * env;
        st.bodyShiftY = -Math.abs(jiggle) * 0.014;
        st.bodyTiltRad = jiggle * 0.022;
      } else if (beatIdx === 1) {
        // 1: Vidám dupla lépés-himbálás
        const sway = Math.sin(p * Math.PI * 4) * env;
        st.bodyShiftX = sway * 0.014;
        st.bodyTiltRad = sway * 0.04;
        st.headTiltRad = -sway * 0.04;
      } else {
        // 2: Reménykedő nyújtózkodás
        st.bodyScaleY = 1 + 0.026 * env;
        st.headTiltRad = -0.065 * env;
        st.eyeNudgeY = -0.4 * env;
      }
      break;

    case 'courtyard_jogger_attila':
      if (beatIdx === 0) {
        // 0: Komikus izompumpa-feszítés
        st.bodyScaleX = 1 + 0.065 * env;
        st.bodyScaleY = 1 + 0.025 * env;
        st.bodyTiltRad = -0.028 * env;
        st.headTiltRad = -0.05 * env;
      } else if (beatIdx === 1) {
        // 1: Villámgyors shaker-rázás
        const shake = Math.sin(p * Math.PI * 18) * env;
        st.bodyShiftY = shake * 0.011;
        st.bodyShiftX = shake * 0.005;
        st.headShiftY = -shake * 0.004;
      } else {
        // 2: Kardió-topogás
        const hop = Math.abs(Math.sin(p * Math.PI * 6)) * env;
        st.bodyShiftY = -hop * 0.028;
        st.bodyShiftX = Math.sin(p * Math.PI * 3) * 0.014 * env;
        st.bodyTiltRad = Math.sin(p * Math.PI * 3) * 0.03 * env;
      }
      break;

    case 'courtyard_dog_gizi':
      if (beatIdx === 0) {
        // 0: Csivava-remegés
        const shiv = Math.sin(p * Math.PI * 24) * env;
        st.bodyShiftX = shiv * 0.0045;
        st.bodyShiftY = Math.abs(shiv) * 0.003;
      } else if (beatIdx === 1) {
        // 1: Fényűző pletyka-hátradőlés
        st.bodyTiltRad = 0.038 * env;
        st.headTiltRad = -0.07 * env;
        st.eyeNudgeX = -0.45 * env;
      } else {
        // 2: Csipetke-ringatás
        const sway = Math.sin(p * Math.PI * 4) * env;
        st.bodyTiltRad = sway * 0.032;
        st.bodyShiftY = -Math.abs(sway) * 0.008;
        st.headTiltRad = sway * 0.055;
      }
      break;

    case 'storage_lomizo_ferko':
      if (beatIdx === 0) {
        // 0: Lámpa-rázás & villogás
        const zap = Math.sin(p * Math.PI * 14) * env;
        st.bodyShiftY = -Math.abs(zap) * 0.008;
        st.bodyShiftX = zap * 0.005;
        st.headTiltRad = -0.04 * env;
      } else if (beatIdx === 1) {
        // 1: Hatalmas szatyor-emelgetés
        const lift = Math.sin(p * Math.PI * 2) * env;
        st.bodyTiltRad = -0.045 * Math.max(0, lift);
        st.bodyShiftY = -Math.abs(lift) * 0.014;
        st.bodyScaleX = 1 + 0.025 * env;
      } else {
        // 2: Kincskereső sunyi vigyor
        st.bodyScaleY = 1 - 0.038 * env;
        st.headShiftX = -0.012 * env;
        st.headTiltRad = -0.045 * env;
      }
      break;

    case 'parking_taxi_sanyi':
      if (beatIdx === 0) {
        // 0: Kulcscsörgés / türelmetlen csípőbillentés
        const j = Math.sin(p * Math.PI * 8) * env;
        st.bodyTiltRad = j * 0.025;
        st.bodyShiftY = -Math.abs(j) * 0.007;
      } else if (beatIdx === 1) {
        // 1: Sörhas-sóhaj
        const swell = bell(p);
        st.bodyScaleX = 1 + 0.052 * swell;
        st.bodyScaleY = 1 - 0.016 * swell;
        st.headTiltRad = 0.045 * swell;
      } else {
        // 2: Forgalom-szemlélés
        st.bodyTiltRad = -0.03 * env;
        st.headShiftX = -0.014 * env;
        st.eyeNudgeX = -0.5 * env;
      }
      break;

    case 'playground_skater_dominik':
      if (beatIdx === 0) {
        // 0: Energiaital-korty
        st.headTiltRad = -0.08 * env;
        st.headShiftY = -0.006 * env;
        st.bodyTiltRad = -0.024 * env;
      } else if (beatIdx === 1) {
        // 1: Laza hip-hop bólogatás
        const beat = Math.sin(p * Math.PI * 6);
        st.headTiltRad = beat * 0.08 * env;
        st.bodyShiftY = Math.abs(beat) * 0.012 * env;
        st.bodyTiltRad = Math.sin(p * Math.PI * 3) * 0.025 * env;
      } else {
        // 2: Untató szemforgatás & dőlés
        st.bodyTiltRad = 0.036 * env;
        st.eyeNudgeY = -0.55 * env;
        st.forceBlink = p > 0.42 && p < 0.6;
      }
      break;

    case 'courtyard_night_karcsi':
      if (beatIdx === 0) {
        // 0: Klasszikus kocsmai imbolygás
        const sway = Math.sin(p * Math.PI * 2) * env;
        st.bodyTiltRad = sway * 0.068;
        st.bodyShiftX = sway * 0.022;
        st.headTiltRad = -sway * 0.05;
      } else if (beatIdx === 1) {
        // 1: Csuklás-ugrás!
        const h1 = p > 0.22 && p < 0.36 ? Math.sin(((p - 0.22) / 0.14) * Math.PI) : 0;
        const h2 = p > 0.56 && p < 0.70 ? Math.sin(((p - 0.56) / 0.14) * Math.PI) : 0;
        const hic = Math.max(h1, h2);
        st.bodyShiftY = -hic * 0.034;
        st.bodyScaleY = 1 + hic * 0.04;
        st.headTiltRad = -hic * 0.09;
      } else {
        // 2: Gyros-szagolás
        st.bodyTiltRad = 0.038 * env;
        st.headTiltRad = 0.05 * env;
        st.headShiftX = 0.014 * env;
        st.steamBoost = 1.9 * env;
      }
      break;

    case 'garage4_pawnkeeper':
      if (beatIdx === 0) {
        // 0: Mély láncdohányos slukk + parázs-felizzás
        st.bodyScaleY = 1 + 0.022 * env;
        st.bodyScaleX = 1 + 0.012 * env;
        st.headTiltRad = -0.042 * env;
        st.emberBoost = env;
        st.steamBoost = 2.4 * env;
      } else if (beatIdx === 1) {
        // 1: Rekedt köhögés / fáradt biccentés
        const cough = Math.max(0, Math.sin(p * Math.PI * 5)) * softBell(p);
        st.bodyShiftY = cough * 0.014;
        st.bodyTiltRad = 0.024 * cough;
        st.headTiltRad = 0.065 * cough;
        st.forceBlink = p > 0.25 && p < 0.62;
        st.steamBoost = 1.2 * env;
      } else {
        // 2: Gyanakvó méregetés a szemüveg fölött
        st.bodyShiftX = -0.012 * env;
        st.headTiltRad = -0.03 * env;
        st.eyeNudgeX = -0.35 * env;
        st.steamBoost = 0.9 * env;
      }
      break;

    case 'pub_bartender':
      if (beatIdx === 0) {
        // 0: Krikli törölgetése
        st.bodyTiltRad = Math.sin(p * Math.PI * 4) * 0.018 * env;
        st.headTiltRad = -0.04 * env;
      } else if (beatIdx === 1) {
        // 1: Nyugodt bólogatás csípőre tett kézzel
        st.bodyScaleY = 1 + 0.018 * env;
        st.headTiltRad = 0.05 * Math.sin(p * Math.PI * 2) * env;
        st.forceBlink = p > 0.35 && p < 0.65;
      } else {
        // 2: Bajusz-simítás és vigyor
        st.headShiftX = -0.012 * env;
        st.headTiltRad = -0.03 * env;
        st.eyeNudgeX = -0.25 * env;
      }
      break;

    case 'pub_tattoo':
      if (beatIdx === 0) {
        // 0: Kártyalapok méregetése
        st.headTiltRad = 0.045 * env;
        st.eyeNudgeY = 0.35 * env;
      } else if (beatIdx === 1) {
        // 1: Nagy korty sör
        st.bodyTiltRad = -0.025 * env;
        st.headTiltRad = -0.065 * env;
      } else {
        // 2: Karba tett kézzel szigorú nézés
        st.bodyScaleX = 1 + 0.02 * env;
        st.headShiftX = 0.012 * env;
        st.eyeNudgeX = 0.25 * env;
      }
      break;

    case 'pub_tattoo2':
      if (beatIdx === 0) {
        // 0: Kártyalapokkal kaján mosoly
        st.headTiltRad = -0.04 * env;
        st.eyeNudgeY = 0.3 * env;
      } else if (beatIdx === 1) {
        // 1: Beszélgetős gesztikulálás
        st.bodyTiltRad = 0.025 * env;
        st.headTiltRad = 0.04 * env;
      } else {
        // 2: Korsó emelése
        st.bodyTiltRad = -0.02 * env;
        st.headTiltRad = -0.06 * env;
      }
      break;

    case 'pub_punk':
      if (beatIdx === 0) {
        // 0: Sörösdobozos laza vigyor
        st.bodyTiltRad = Math.sin(p * Math.PI * 2) * 0.024 * env;
        st.headTiltRad = -0.04 * env;
      } else if (beatIdx === 1) {
        // 1: Cigislukk
        st.headTiltRad = -0.055 * env;
        st.steamBoost = 1.9 * env;
      } else {
        // 2: Tarhálós vállvonogatás
        st.bodyShiftY = -0.01 * env;
        st.headTiltRad = 0.05 * env;
      }
      break;

    case 'pub_punk2':
      if (beatIdx === 0) {
        // 0: Zsebre dugott kézzel billegés
        st.bodyTiltRad = Math.sin(p * Math.PI * 2) * 0.026 * env;
        st.headTiltRad = 0.03 * env;
      } else if (beatIdx === 1) {
        // 1: Doboz-emelő koccintás
        st.bodyScaleY = 1 + 0.016 * env;
        st.headTiltRad = -0.05 * env;
      } else {
        // 2: Tarkóvakargatás
        st.headShiftX = 0.012 * env;
        st.eyeNudgeX = -0.35 * env;
      }
      break;

    case 'pub_brawler':
      if (beatIdx === 0) {
        // 0: Feles emelése és röhögés
        const laugh = Math.abs(Math.sin(p * Math.PI * 5)) * env;
        st.bodyShiftY = -0.014 * laugh;
        st.headTiltRad = -0.06 * env;
      } else if (beatIdx === 1) {
        // 1: Hasvakarás
        st.bodyScaleX = 1 + 0.018 * env;
        st.headTiltRad = 0.04 * env;
      } else {
        // 2: Szájtörlés és vigyorgó mutogatás
        st.bodyTiltRad = 0.022 * env;
        st.headShiftX = -0.01 * env;
      }
      break;
  }

  return st;
}

function drawSparkle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
  alpha: number
) {
  if (alpha <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x + r * 0.16, y - r * 0.16, x + r, y);
  ctx.quadraticCurveTo(x + r * 0.16, y + r * 0.16, x, y + r);
  ctx.quadraticCurveTo(x - r * 0.16, y + r * 0.16, x - r, y);
  ctx.quadraticCurveTo(x - r * 0.16, y - r * 0.16, x, y - r);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawSighPuff(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  W: number,
  p: number,
  dir: number
) {
  const drift = Math.max(0, (p - 0.35) / 0.65);
  if (drift <= 0 || drift >= 1) return;
  const alpha = Math.sin(drift * Math.PI) * 0.55;
  ctx.save();
  ctx.fillStyle = `rgba(226, 232, 240, ${alpha})`;
  ctx.beginPath();
  ctx.arc(x + dir * drift * W * 0.055, y - drift * W * 0.025, W * (0.012 + drift * 0.018), 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + dir * drift * W * 0.075, y - drift * W * 0.04, W * (0.008 + drift * 0.011), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawCartoonIdleFX(
  ctx: CanvasRenderingContext2D,
  npcId: string,
  idle: CartoonIdleTransform,
  W: number,
  H: number,
  bodyFlip: boolean,
  t: number
) {
  const fx = (nx: number) => (bodyFlip ? 1 - nx : nx) * W;
  const fy = (ny: number) => ny * H;
  const dir = bodyFlip ? 1 : -1;
  const { beatIdx, p, env } = idle;

  switch (npcId) {
    case 'panel_laci':
      if (beatIdx === 1) {
        drawSighPuff(ctx, fx(0.41), fy(0.24), W, p, dir);
      }
      break;

    case 'panel_bela':
      if (beatIdx === 2 && p > 0.25 && p < 0.78) {
        const drop = ((p - 0.25) / 0.53);
        ctx.save();
        ctx.fillStyle = `rgba(255, 132, 46, ${(1 - drop) * 0.8})`;
        ctx.beginPath();
        ctx.arc(fx(0.69), fy(0.47 + drop * 0.14), W * 0.006, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      break;

    case 'panel_jani':
      if (beatIdx === 1) {
        drawSparkle(ctx, fx(0.585), fy(0.165), W * 0.028 * env, '#fffbeb', env * 0.9);
      }
      break;

    case 'panel_pista':
      if (beatIdx === 0) {
        const ringP = (p * 4) % 1;
        ctx.save();
        ctx.strokeStyle = `rgba(214, 211, 209, ${(1 - ringP) * 0.42 * env})`;
        ctx.lineWidth = Math.max(1.5, W * 0.006);
        ctx.beginPath();
        ctx.ellipse(fx(0.52), fy(0.955), W * (0.04 + ringP * 0.09), H * (0.009 + ringP * 0.012), 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      break;

    case 'parking_mechanic_joci':
      if (beatIdx === 0) {
        drawSparkle(ctx, fx(0.625), fy(0.625), W * 0.026 * env, '#fef3c7', env * 0.85);
      }
      break;

    case 'trafik_shopkeeper':
      if (beatIdx === 0) {
        drawSparkle(ctx, fx(0.305), fy(0.34), W * 0.028 * env, '#fde047', env * 0.9);
      } else if (beatIdx === 1) {
        drawSparkle(ctx, fx(0.46), fy(0.168), W * 0.03 * env, '#f8fafc', env * 0.92);
      }
      break;

    case 'playground_granny_marika':
      if (beatIdx === 0) {
        // Warm rising steam wisps from the fresh lángos!
        ctx.save();
        ctx.lineCap = 'round';
        for (let s = 0; s < 2; s++) {
          const ph = t * 1.9 + s * 2.1;
          const bx = fx(0.275 + s * 0.035);
          const by = fy(0.345);
          const rise = H * 0.075;
          ctx.strokeStyle = `rgba(248, 242, 224, ${0.42 * env})`;
          ctx.lineWidth = Math.max(1.8, W * 0.008);
          ctx.beginPath();
          ctx.moveTo(bx, by);
          ctx.bezierCurveTo(
            bx + Math.sin(ph) * W * 0.015, by - rise * 0.4,
            bx - Math.cos(ph) * W * 0.015, by - rise * 0.75,
            bx + Math.sin(ph * 0.8) * W * 0.01, by - rise
          );
          ctx.stroke();
        }
        ctx.restore();
      }
      break;

    case 'prof_tibi':
      if (beatIdx === 0) {
        drawSparkle(ctx, fx(0.285), fy(0.285), W * 0.028 * env, '#fef08a', env * 0.9);
      } else if (beatIdx === 1) {
        // Heuréka lightbulb sparkle burst!
        drawSparkle(ctx, fx(0.40), fy(0.095), W * 0.042 * env, '#fde047', env * 0.96);
        drawSparkle(ctx, fx(0.64), fy(0.085), W * 0.024 * env, '#fef9c3', env * 0.85);
      }
      break;

    case 'lottozo_jolika':
      if (beatIdx === 0) {
        drawSparkle(ctx, fx(0.618), fy(0.688), W * 0.032 * env, '#facc15', env * 0.95);
        drawSparkle(ctx, fx(0.31), fy(0.30), W * 0.022 * env, '#fb7185', env * 0.82);
      } else if (beatIdx === 1) {
        drawSparkle(ctx, fx(0.28), fy(0.29), W * 0.03 * env, '#38bdf8', env * 0.9);
      } else if (beatIdx === 2) {
        ctx.save();
        ctx.fillStyle = `rgba(251, 113, 133, ${0.75 * env})`;
        ctx.beginPath();
        ctx.arc(fx(0.55), fy(0.075 - p * 0.045), W * 0.008, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      break;

    case 'courtyard_jogger_attila':
      if (beatIdx === 0) {
        drawSparkle(ctx, fx(0.275), fy(0.27), W * 0.04 * env, '#fef08a', env * 0.95);
        drawSparkle(ctx, fx(0.71), fy(0.34), W * 0.026 * env, '#f8fafc', env * 0.82);
      } else if (beatIdx === 2) {
        // Sweat droplet flying off forehead
        const drop = (p * 3) % 1;
        ctx.save();
        ctx.fillStyle = `rgba(125, 211, 252, ${(1 - drop) * 0.85 * env})`;
        ctx.beginPath();
        ctx.ellipse(fx(0.58 + drop * 0.04), fy(0.11 + drop * 0.06), W * 0.007, W * 0.011, 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      break;

    case 'courtyard_dog_gizi':
      if (beatIdx === 0) {
        // Comic shiver lines beside trembling chihuahua
        ctx.save();
        ctx.strokeStyle = `rgba(241, 245, 249, ${0.65 * env})`;
        ctx.lineWidth = Math.max(1.5, W * 0.005);
        for (const side of [-1, 1]) {
          const sx = fx(0.56 + side * 0.068);
          ctx.beginPath();
          ctx.moveTo(sx, fy(0.42));
          ctx.lineTo(sx + side * W * 0.008, fy(0.445));
          ctx.lineTo(sx, fy(0.47));
          ctx.stroke();
        }
        ctx.restore();
      } else if (beatIdx === 2) {
        // Tiny pink floating heart above Csipetke!
        const rise = p * 0.06;
        const hx = fx(0.555);
        const hy = fy(0.36 - rise);
        const hr = W * 0.014;
        ctx.save();
        ctx.globalAlpha = 0.85 * env;
        ctx.fillStyle = '#fb7185';
        ctx.beginPath();
        ctx.arc(hx - hr * 0.5, hy, hr * 0.55, 0, Math.PI * 2);
        ctx.arc(hx + hr * 0.5, hy, hr * 0.55, 0, Math.PI * 2);
        ctx.moveTo(hx - hr * 1.02, hy + hr * 0.15);
        ctx.lineTo(hx, hy + hr * 1.25);
        ctx.lineTo(hx + hr * 1.02, hy + hr * 0.15);
        ctx.fill();
        ctx.restore();
      }
      break;

    case 'storage_lomizo_ferko':
      if (beatIdx === 0) {
        // Flickering vintage desk lamp bulb glow!
        const flick = Math.sin(t * 28) > -0.1 ? env : 0.2 * env;
        ctx.save();
        const grad = ctx.createRadialGradient(
          fx(0.295), fy(0.30), W * 0.008,
          fx(0.295), fy(0.30), W * 0.095
        );
        grad.addColorStop(0, `rgba(254, 240, 138, ${0.72 * flick})`);
        grad.addColorStop(1, 'rgba(254, 240, 138, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(fx(0.295), fy(0.30), W * 0.095, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (beatIdx === 2) {
        drawSparkle(ctx, fx(0.275), fy(0.23), W * 0.03 * env, '#fde047', env * 0.9);
      }
      break;

    case 'parking_taxi_sanyi':
      if (beatIdx === 0) {
        drawSparkle(ctx, fx(0.625), fy(0.715), W * 0.026 * env, '#fde047', env * 0.92);
      } else if (beatIdx === 1) {
        drawSighPuff(ctx, fx(0.42), fy(0.245), W, p, dir);
      }
      break;

    case 'playground_skater_dominik':
      if (beatIdx === 0) {
        // Fizzy energy drink bubbles!
        ctx.save();
        for (let b = 0; b < 3; b++) {
          const bp = ((p * 2.2 + b * 0.33) % 1);
          ctx.fillStyle = `rgba(253, 186, 116, ${(1 - bp) * 0.78 * env})`;
          ctx.beginPath();
          ctx.arc(fx(0.685 + (b - 1) * 0.012), fy(0.38 - bp * 0.065), W * 0.006, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else if (beatIdx === 2) {
        drawSighPuff(ctx, fx(0.61), fy(0.235), W, p, -dir);
      }
      break;

    case 'courtyard_night_karcsi':
      if (beatIdx === 0) {
        // Tiny dizzy floating bubble
        ctx.save();
        ctx.strokeStyle = `rgba(254, 243, 199, ${0.65 * env})`;
        ctx.lineWidth = Math.max(1.5, W * 0.005);
        ctx.beginPath();
        ctx.arc(fx(0.56 + Math.sin(t * 4) * 0.025), fy(0.065), W * 0.013, 0, Math.PI * 1.6);
        ctx.stroke();
        ctx.restore();
      } else if (beatIdx === 1) {
        // Hiccup pop bubble!
        const hp = p > 0.22 && p < 0.85 ? (p - 0.22) / 0.63 : 0;
        if (hp > 0) {
          ctx.save();
          ctx.fillStyle = `rgba(241, 245, 249, ${(1 - hp) * 0.72})`;
          ctx.beginPath();
          ctx.arc(fx(0.64 + hp * 0.03), fy(0.26 - hp * 0.09), W * (0.012 + hp * 0.01), 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      } else if (beatIdx === 2) {
        // Warm rising gyros steam!
        ctx.save();
        ctx.lineCap = 'round';
        for (let s = 0; s < 2; s++) {
          const ph = t * 1.8 + s * 1.8;
          const bx = fx(0.725 + s * 0.028);
          const by = fy(0.39);
          const rise = H * 0.085;
          ctx.strokeStyle = `rgba(254, 243, 199, ${0.44 * env})`;
          ctx.lineWidth = Math.max(1.8, W * 0.008);
          ctx.beginPath();
          ctx.moveTo(bx, by);
          ctx.bezierCurveTo(
            bx + Math.sin(ph) * W * 0.016, by - rise * 0.4,
            bx - Math.cos(ph) * W * 0.016, by - rise * 0.75,
            bx + Math.sin(ph * 0.8) * W * 0.01, by - rise
          );
          ctx.stroke();
        }
        ctx.restore();
      }
      break;
  }
}
