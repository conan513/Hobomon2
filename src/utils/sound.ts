// Retro 8-bit Web Audio Synthesizer for classic handheld RPG feedback

class ChiptuneAudio {
  private ctx: AudioContext | null = null;
  public muted: boolean = false;

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(
    freq: number,
    duration: number,
    delay: number = 0,
    type: OscillatorType = 'square',
    volume: number = 0.06
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  public playStep() {
    this.tone(170, 0.035, 0, 'triangle', 0.03);
  }

  public playTrashRustle() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const dur = 0.11;
    const sampleCount = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      const env = Math.sin((i / sampleCount) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400 + Math.random() * 900, ctx.currentTime);
    filter.Q.setValueAtTime(1.1, ctx.currentTime);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.055, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();
    src.stop(ctx.currentTime + dur + 0.01);
  }

  public playSelect() {
    this.tone(660, 0.05, 0, 'square', 0.045);
  }

  public playMenuMove() {
    this.tone(420, 0.028, 0, 'triangle', 0.032);
  }

  public playGameStart() {
    const chord = [392, 494, 587, 784];
    chord.forEach((n, idx) => {
      this.tone(n, idx === chord.length - 1 ? 0.28 : 0.09, idx * 0.055, 'triangle', 0.06);
    });
    this.tone(196, 0.34, 0, 'sine', 0.055);
  }

  public playEncounter(isLegendary: boolean = false) {
    if (isLegendary) {
      const notes = [220, 277, 330, 440, 330, 440, 554, 659];
      notes.forEach((n, idx) => this.tone(n, 0.09, idx * 0.07, 'sawtooth', 0.07));
    } else {
      const notes = [330, 392, 494, 587, 494, 659];
      notes.forEach((n, idx) => this.tone(n, 0.07, idx * 0.06, 'square', 0.055));
    }
  }

  public playShinySparkle() {
    const notes = [784, 988, 1175, 1568, 1976];
    notes.forEach((n, idx) => this.tone(n, 0.1, idx * 0.065, 'triangle', 0.08));
  }

  public playHit(effectiveness: number = 1) {
    if (effectiveness > 1) {
      this.tone(240, 0.07, 0, 'sawtooth', 0.08);
      this.tone(140, 0.12, 0.06, 'square', 0.08);
      this.tone(520, 0.09, 0.13, 'square', 0.06);
    } else if (effectiveness < 1) {
      this.tone(150, 0.09, 0, 'triangle', 0.05);
    } else {
      this.tone(190, 0.08, 0, 'square', 0.065);
      this.tone(120, 0.09, 0.05, 'sawtooth', 0.06);
    }
  }

  public playThrow() {
    this.tone(320, 0.06, 0, 'triangle', 0.06);
    this.tone(480, 0.06, 0.05, 'triangle', 0.06);
    this.tone(640, 0.08, 0.1, 'triangle', 0.05);
  }

  public playWobble() {
    this.tone(280, 0.06, 0, 'square', 0.045);
    this.tone(350, 0.06, 0.06, 'square', 0.045);
  }

  public playCaptureSuccess() {
    const fanfare = [523, 659, 784, 1046];
    fanfare.forEach((n, idx) => {
      this.tone(n, idx === 3 ? 0.32 : 0.1, idx * 0.1, 'square', 0.07);
    });
  }

  public playEscape() {
    this.tone(400, 0.07, 0, 'sawtooth', 0.06);
    this.tone(240, 0.11, 0.07, 'sawtooth', 0.06);
  }

  public playHeal() {
    const notes = [440, 554, 659, 880];
    notes.forEach((n, idx) => this.tone(n, 0.12, idx * 0.09, 'triangle', 0.065));
  }

  public playLevelUp() {
    const notes = [440, 494, 554, 659, 740, 880];
    notes.forEach((n, idx) => this.tone(n, 0.09, idx * 0.065, 'square', 0.065));
  }

  public playCoin() {
    this.tone(988, 0.06, 0, 'square', 0.05);
    this.tone(1319, 0.16, 0.06, 'square', 0.055);
  }

  public playAlert() {
    this.tone(587, 0.055, 0, 'square', 0.07);
    this.tone(880, 0.12, 0.055, 'square', 0.075);
  }

  public playShout() {
    this.tone(185, 0.08, 0, 'sawtooth', 0.065);
    this.tone(142, 0.11, 0.07, 'sawtooth', 0.06);
    this.tone(220, 0.09, 0.18, 'square', 0.05);
  }

  public playMysteryWhistle() {
    this.tone(740, 0.18, 0, 'sine', 0.05);
    this.tone(698, 0.22, 0.16, 'sine', 0.045);
    this.tone(523, 0.34, 0.36, 'sine', 0.035);
  }

  public playCurtainSlide() {
    const freqs = [220, 260, 310, 360, 410];
    freqs.forEach((f, idx) => this.tone(f, 0.045, idx * 0.045, 'triangle', 0.045));
    this.tone(520, 0.09, 0.23, 'sine', 0.05);
  }

  public playElevatorBeep() {
    this.tone(820, 0.045, 0, 'square', 0.04);
  }

  public playElevatorMove() {
    this.tone(115, 0.14, 0, 'triangle', 0.05);
    this.tone(142, 0.09, 0.06, 'sine', 0.035);
  }

  public playElevatorDoors() {
    const freqs = [180, 155, 135, 120];
    freqs.forEach((f, idx) => this.tone(f, 0.09, idx * 0.06, 'triangle', 0.03));
  }

  public playElevatorDing() {
    this.tone(880, 0.18, 0, 'sine', 0.065);
    this.tone(1174.66, 0.42, 0.13, 'triangle', 0.065);
  }

  public playFleeStart() {
    // Comic startled zip-away sound
    this.tone(520, 0.055, 0, 'square', 0.055);
    this.tone(740, 0.055, 0.05, 'square', 0.055);
    this.tone(980, 0.09, 0.1, 'triangle', 0.05);
    this.tone(620, 0.06, 0.19, 'triangle', 0.04);
    this.tone(840, 0.08, 0.25, 'triangle', 0.04);
  }

  public playBroFist() {
    // Punchy low bump + bright respectful chord chime
    this.tone(135, 0.085, 0, 'triangle', 0.11);
    this.tone(92, 0.11, 0.02, 'sine', 0.12);
    this.tone(523.25, 0.14, 0.04, 'square', 0.055);
    this.tone(659.25, 0.18, 0.09, 'triangle', 0.07);
    this.tone(783.99, 0.22, 0.14, 'triangle', 0.07);
    this.tone(1046.5, 0.28, 0.19, 'sine', 0.065);
  }

  public playGlassShatter() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    // White-noise crash burst through highpass filter
    const dur = 0.28;
    const bufferSize = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.22));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 1800;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.18, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();

    // Tinkling glass shards bouncing on floor
    const shardFreqs = [3400, 4200, 2900, 4800, 3850, 2600, 5200, 3150];
    shardFreqs.forEach((f, idx) => {
      this.tone(f, 0.09 + (idx % 3) * 0.03, 0.02 + idx * 0.045, 'triangle', 0.045);
    });
    // Thud impact
    this.tone(110, 0.14, 0, 'sawtooth', 0.11);
  }

  public playKeysJingle() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    // Realistic brass key bunch clinks (tiny inharmonic metallic rings + crisp micro-bursts)
    const now = ctx.currentTime;
    const hits = [
      { t: 0.0, freqs: [3420, 4870, 6190], v: 0.032 },
      { t: 0.09, freqs: [3910, 5420, 6810], v: 0.038 },
      { t: 0.16, freqs: [2980, 4410, 5780], v: 0.026 },
      { t: 0.28, freqs: [3640, 5120, 6450], v: 0.042 },
      { t: 0.37, freqs: [4180, 5890, 7120], v: 0.034 },
      { t: 0.51, freqs: [3260, 4690, 5940], v: 0.038 },
      { t: 0.62, freqs: [3790, 5340, 6680], v: 0.022 }
    ];

    hits.forEach((h) => {
      h.freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = idx === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(f, now + h.t);
        const dur = 0.08 + idx * 0.025;
        g.gain.setValueAtTime(0.0001, now + h.t);
        g.gain.linearRampToValueAtTime(h.v / (idx + 1), now + h.t + 0.003);
        g.gain.exponentialRampToValueAtTime(0.0001, now + h.t + dur);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now + h.t);
        osc.stop(now + h.t + dur + 0.01);
      });

      // Tiny metallic scrape transient
      const nDur = 0.028;
      const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * nDur), ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (d.length * 0.3));
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 4200;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(h.v * 1.1, now + h.t);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + h.t + nDur);
      src.connect(hp);
      hp.connect(ng);
      ng.connect(ctx.destination);
      src.start(now + h.t);
    });
  }

  public playDoorOpen() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 1. Key turn / deadbolt metallic click
    const clickBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.045), ctx.sampleRate);
    const cd = clickBuf.getChannelData(0);
    for (let i = 0; i < cd.length; i++) {
      cd[i] = (Math.random() * 2 - 1) * Math.exp(-i / (cd.length * 0.22));
    }
    const click = ctx.createBufferSource();
    click.buffer = clickBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1650;
    bp.Q.value = 1.4;
    const cg = ctx.createGain();
    cg.gain.setValueAtTime(0.16, now);
    cg.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
    click.connect(bp);
    bp.connect(cg);
    cg.connect(ctx.destination);
    click.start(now);

    // 2. Latch body thump
    const latch = ctx.createOscillator();
    const lg = ctx.createGain();
    latch.type = 'sine';
    latch.frequency.setValueAtTime(165, now + 0.08);
    latch.frequency.exponentialRampToValueAtTime(68, now + 0.16);
    lg.gain.setValueAtTime(0.11, now + 0.08);
    lg.gain.exponentialRampToValueAtTime(0.0001, now + 0.17);
    latch.connect(lg);
    lg.connect(ctx.destination);
    latch.start(now + 0.08);
    latch.stop(now + 0.18);

    // 3. Soft old wooden door creak sweeping open
    const creakDur = 0.58;
    const creakBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * creakDur), ctx.sampleRate);
    const crd = creakBuf.getChannelData(0);
    for (let i = 0; i < crd.length; i++) {
      const env = Math.sin((i / crd.length) * Math.PI);
      const pulse = 0.55 + 0.45 * Math.sin(i * 0.032);
      crd[i] = (Math.random() * 2 - 1) * env * pulse;
    }
    const creak = ctx.createBufferSource();
    creak.buffer = creakBuf;
    const cFilter = ctx.createBiquadFilter();
    cFilter.type = 'bandpass';
    cFilter.frequency.setValueAtTime(420, now + 0.22);
    cFilter.frequency.linearRampToValueAtTime(690, now + 0.22 + creakDur * 0.55);
    cFilter.frequency.linearRampToValueAtTime(510, now + 0.22 + creakDur);
    cFilter.Q.value = 6.5;
    const creakG = ctx.createGain();
    creakG.gain.setValueAtTime(0.0001, now + 0.22);
    creakG.gain.linearRampToValueAtTime(0.12, now + 0.34);
    creakG.gain.exponentialRampToValueAtTime(0.0001, now + 0.22 + creakDur);
    creak.connect(cFilter);
    cFilter.connect(creakG);
    creakG.connect(ctx.destination);
    creak.start(now + 0.22);
  }

  public playDoorClose() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 1. Solid heavy wooden door thud
    const thud = ctx.createOscillator();
    const tg = ctx.createGain();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(98, now);
    thud.frequency.exponentialRampToValueAtTime(36, now + 0.19);
    tg.gain.setValueAtTime(0.26, now);
    tg.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    thud.connect(tg);
    tg.connect(ctx.destination);
    thud.start(now);
    thud.stop(now + 0.24);

    // 2. Low-frequency wood impact noise
    const nDur = 0.14;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * nDur), ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (d.length * 0.2));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 460;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.22, now);
    ng.gain.exponentialRampToValueAtTime(0.0001, now + nDur);
    noise.connect(lp);
    lp.connect(ng);
    ng.connect(ctx.destination);
    noise.start(now);

    // 3. Final crisp latch click settling in the frame
    const lBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.032), ctx.sampleRate);
    const ld = lBuf.getChannelData(0);
    for (let i = 0; i < ld.length; i++) {
      ld[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ld.length * 0.25));
    }
    const lClick = ctx.createBufferSource();
    lClick.buffer = lBuf;
    const lbp = ctx.createBiquadFilter();
    lbp.type = 'bandpass';
    lbp.frequency.value = 1950;
    lbp.Q.value = 1.6;
    const lcg = ctx.createGain();
    lcg.gain.setValueAtTime(0.14, now + 0.09);
    lcg.gain.exponentialRampToValueAtTime(0.0001, now + 0.125);
    lClick.connect(lbp);
    lbp.connect(lcg);
    lcg.connect(ctx.destination);
    lClick.start(now + 0.09);
  }

  public playBedCollapse() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 1. Three slow tired muffled footsteps shuffling down the dark hallway
    const stepTimes = [0.0, 0.34, 0.66];
    stepTimes.forEach((st, idx) => {
      const dur = 0.095;
      const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (d.length * 0.28));
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 260 + idx * 20;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.11, now + st);
      g.gain.exponentialRampToValueAtTime(0.0001, now + st + dur);
      src.connect(lp);
      lp.connect(g);
      g.connect(ctx.destination);
      src.start(now + st);
    });

    // 2. Soft low-frequency mattress / pillow collapse thump
    const tBed = now + 0.94;
    const thump = ctx.createOscillator();
    const tg = ctx.createGain();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(84, tBed);
    thump.frequency.exponentialRampToValueAtTime(34, tBed + 0.28);
    tg.gain.setValueAtTime(0.2, tBed);
    tg.gain.exponentialRampToValueAtTime(0.0001, tBed + 0.32);
    thump.connect(tg);
    tg.connect(ctx.destination);
    thump.start(tBed);
    thump.stop(tBed + 0.34);

    // 3. Soft fabric rustle / sighing blanket settle
    const rDur = 0.38;
    const rBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * rDur), ctx.sampleRate);
    const rd = rBuf.getChannelData(0);
    for (let i = 0; i < rd.length; i++) {
      const env = Math.sin((i / rd.length) * Math.PI);
      rd[i] = (Math.random() * 2 - 1) * env;
    }
    const rustle = ctx.createBufferSource();
    rustle.buffer = rBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(420, tBed + 0.04);
    bp.frequency.exponentialRampToValueAtTime(210, tBed + 0.04 + rDur);
    bp.Q.value = 1.2;
    const rg = ctx.createGain();
    rg.gain.setValueAtTime(0.075, tBed + 0.04);
    rg.gain.exponentialRampToValueAtTime(0.0001, tBed + 0.04 + rDur);
    rustle.connect(bp);
    bp.connect(rg);
    rg.connect(ctx.destination);
    rustle.start(tBed + 0.04);
  }

  public playPigeonCoo() {
    // Soft comic pigeon "brr-ruu-kuu"
    this.tone(360, 0.07, 0, 'sine', 0.055);
    this.tone(392, 0.08, 0.06, 'sine', 0.055);
    this.tone(330, 0.11, 0.13, 'sine', 0.05);
    this.tone(440, 0.14, 0.28, 'sine', 0.06);
    this.tone(392, 0.18, 0.39, 'triangle', 0.05);
  }

  public playSmsReceive() {
    // Crisp smartphone double-chime notification
    this.tone(880, 0.09, 0, 'triangle', 0.08);
    this.tone(1174.66, 0.12, 0.085, 'triangle', 0.09);
    this.tone(1567.98, 0.24, 0.18, 'sine', 0.07);
  }

  public playSmsSend() {
    // Snappy outgoing message pop
    this.tone(520, 0.045, 0, 'triangle', 0.06);
    this.tone(780, 0.075, 0.04, 'sine', 0.07);
  }

  public playPhoneRing() {
    // Classic European/Hungarian 425Hz ringback tone pulse
    this.tone(425, 0.38, 0, 'sine', 0.065);
    this.tone(425, 0.38, 0.52, 'sine', 0.065);
  }

  public playPhoneBusy() {
    // Short busy-signal beeps
    this.tone(425, 0.14, 0, 'sine', 0.07);
    this.tone(425, 0.14, 0.26, 'sine', 0.07);
    this.tone(425, 0.14, 0.52, 'sine', 0.07);
  }

  public playRepontScan() {
    // Classic bright laser barcode reader double-beep!
    this.tone(2480, 0.055, 0, 'sine', 0.07);
    this.tone(3120, 0.09, 0.06, 'triangle', 0.06);
  }

  public playRepontReject() {
    // Low harsh REpont reject buzzer
    this.tone(195, 0.14, 0, 'sawtooth', 0.065);
    this.tone(160, 0.2, 0.16, 'sawtooth', 0.065);
  }

  public playRepontChute() {
    // Soft mechanical conveyor whirr + bottle drop thump
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.tone(140, 0.14, 0, 'triangle', 0.05);
    this.tone(110, 0.12, 0.08, 'sine', 0.04);
    const dur = 0.09;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (d.length * 0.28));
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 620;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.08, ctx.currentTime + 0.14);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14 + dur);
    src.connect(lp);
    lp.connect(g);
    g.connect(ctx.destination);
    src.start(ctx.currentTime + 0.14);
  }

  public playRepontPrint() {
    // Quick rhythmic thermal receipt printer clicks
    for (let i = 0; i < 6; i++) {
      this.tone(920 + (i % 2) * 180, 0.025, i * 0.055, 'square', 0.025);
    }
    this.tone(1480, 0.09, 0.36, 'triangle', 0.04);
  }

  public playRepontFix() {
    // Plastic bottle pop-out sound
    this.tone(240, 0.06, 0, 'triangle', 0.06);
    this.tone(540, 0.07, 0.04, 'sine', 0.07);
  }

  public playRepontWipe() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const dur = 0.14;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.sin((i / d.length) * Math.PI);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2200, ctx.currentTime);
    bp.frequency.exponentialRampToValueAtTime(900, ctx.currentTime + dur);
    bp.Q.value = 1.6;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.05, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    src.connect(bp);
    bp.connect(g);
    g.connect(ctx.destination);
    src.start();
  }

  public playBagRustle(intensity = 0.5) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const dur = 0.09 + intensity * 0.07;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) {
      const env = Math.sin((i / d.length) * Math.PI);
      d[i] = (Math.random() * 2 - 1) * env * (Math.random() > 0.35 ? 1 : 0.2);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(2800 + Math.random() * 900, ctx.currentTime);
    hp.Q.value = 1.4;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.03 + intensity * 0.035, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    src.connect(hp);
    hp.connect(g);
    g.connect(ctx.destination);
    src.start();
  }

  public playBagCreak(intensity = 0.7) {
    const freq = 180 + intensity * 260;
    this.tone(freq, 0.055, 0, 'sawtooth', 0.02 + intensity * 0.025);
    this.tone(freq * 1.18, 0.04, 0.045, 'sawtooth', 0.015 + intensity * 0.02);
  }

  public playBagTear() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const dur = 0.36;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) {
      const t = i / d.length;
      const flutter = Math.sin(t * 95) * 0.45 + 0.55;
      d[i] = (Math.random() * 2 - 1) * (1 - t * 0.7) * flutter;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1900, ctx.currentTime);
    bp.frequency.exponentialRampToValueAtTime(420, ctx.currentTime + dur);
    bp.Q.value = 0.9;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.18, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    src.connect(bp);
    bp.connect(g);
    g.connect(ctx.destination);
    src.start();
    this.tone(110, 0.14, 0.06, 'triangle', 0.09);
  }

  public playItemDrop(heavy = false) {
    if (heavy) {
      this.tone(115, 0.08, 0, 'triangle', 0.08);
      this.tone(82, 0.06, 0.03, 'sine', 0.06);
    } else {
      this.tone(360, 0.045, 0, 'triangle', 0.045);
      this.tone(520, 0.035, 0.025, 'sine', 0.03);
    }
  }
}

export const soundFx = new ChiptuneAudio();
