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

  public playSelect() {
    this.tone(660, 0.05, 0, 'square', 0.045);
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

  public playPigeonCoo() {
    // Soft comic pigeon "brr-ruu-kuu"
    this.tone(360, 0.07, 0, 'sine', 0.055);
    this.tone(392, 0.08, 0.06, 'sine', 0.055);
    this.tone(330, 0.11, 0.13, 'sine', 0.05);
    this.tone(440, 0.14, 0.28, 'sine', 0.06);
    this.tone(392, 0.18, 0.39, 'triangle', 0.05);
  }
}

export const soundFx = new ChiptuneAudio();
