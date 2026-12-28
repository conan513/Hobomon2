import { ZoneId } from '../types/game';

export type MusicTrackId = 'none' | 'title' | 'intro' | 'room' | 'panel' | 'trafik';

const MUSIC_TRACK_URLS: Record<Exclude<MusicTrackId, 'none'>, string> = {
  title: '/assets/aistudio/title_99d36c46.mp3',
  intro: '/assets/aistudio/intro_bus_004ed54d.mp3',
  room: '/assets/aistudio/room_batchroom_47ab797c.mp3',
  panel: '/assets/aistudio/panel_apaertman_dfec492b.mp3',
  trafik: '/assets/aistudio/trafik_341e991a.mp3'
};

const MUSIC_BASE_VOLUME: Record<Exclude<MusicTrackId, 'none'>, number> = {
  title: 0.42,
  intro: 0.40,
  room: 0.34,
  panel: 0.34,
  trafik: 0.36
};

const DUCK_MULTIPLIER = 0.45;
const DEFAULT_FADE_IN_MS = 900;
const DEFAULT_FADE_OUT_MS = 750;

export function getZoneMusicTrack(zoneId: ZoneId): MusicTrackId {
  switch (zoneId) {
    case 'room':
    case 'bathroom':
      return 'room';
    case 'panel':
    case 'panel_f3':
    case 'panel_lift':
    case 'panel_lobby':
      return 'panel';
    case 'panel_trafik':
    case 'panel_zugkocsma':
      return 'trafik';
    default:
      return 'none';
  }
}

interface ActiveFade {
  audio: HTMLAudioElement;
  trackId: Exclude<MusicTrackId, 'none'>;
  from: number;
  to: number;
  startTime: number;
  durationMs: number;
  stopOnComplete: boolean;
}

class BackgroundMusicManager {
  private elements: Partial<Record<Exclude<MusicTrackId, 'none'>, HTMLAudioElement>> = {};
  private currentTrack: MusicTrackId = 'none';
  private muted: boolean = false;
  private ducked: boolean = false;
  private activeFades: Map<Exclude<MusicTrackId, 'none'>, ActiveFade> = new Map();
  private rafId: number | null = null;
  private unlockBound: boolean = false;
  private awaitingUnlock: boolean = false;

  private readonly handleUserUnlock = () => {
    if (!this.awaitingUnlock) {
      this.unbindUnlock();
      return;
    }
    if (this.muted || this.currentTrack === 'none') {
      this.awaitingUnlock = false;
      this.unbindUnlock();
      return;
    }
    const track = this.currentTrack;
    const audio = this.getOrCreateAudio(track);
    if (!audio) return;
    audio
      .play()
      .then(() => {
        this.awaitingUnlock = false;
        this.unbindUnlock();
        // Ensure fade-in runs smoothly if track is still desired and unmuted
        if (this.currentTrack === track && !this.muted) {
          this.scheduleFade(audio, track, audio.volume, this.getTargetVolume(track), DEFAULT_FADE_IN_MS, false);
        }
      })
      .catch(() => {
        // Browser may still require a direct click/keydown gesture; keep listener attached.
      });
  };

  private bindUnlock() {
    if (this.unlockBound || typeof window === 'undefined') return;
    this.unlockBound = true;
    window.addEventListener('pointerdown', this.handleUserUnlock, { passive: true });
    window.addEventListener('keydown', this.handleUserUnlock, { passive: true });
    window.addEventListener('touchstart', this.handleUserUnlock, { passive: true });
  }

  private unbindUnlock() {
    if (!this.unlockBound || typeof window === 'undefined') return;
    this.unlockBound = false;
    window.removeEventListener('pointerdown', this.handleUserUnlock);
    window.removeEventListener('keydown', this.handleUserUnlock);
    window.removeEventListener('touchstart', this.handleUserUnlock);
  }

  private trackOrder: Exclude<MusicTrackId, 'none'>[] = [];

  private getOrCreateAudio(trackId: Exclude<MusicTrackId, 'none'>): HTMLAudioElement | null {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
    this.trackOrder = this.trackOrder.filter((id) => id !== trackId);
    this.trackOrder.push(trackId);
    const existing = this.elements[trackId];
    if (existing) return existing;

    // Keep at most 2 decoded audio elements cached (active + previous) to lower RAM/buffer usage
    while (this.trackOrder.length > 2) {
      const oldest = this.trackOrder[0];
      if (oldest === this.currentTrack || this.activeFades.has(oldest)) break;
      this.trackOrder.shift();
      const oldEl = this.elements[oldest];
      if (oldEl) {
        oldEl.pause();
        oldEl.removeAttribute('src');
        oldEl.load();
        delete this.elements[oldest];
      }
    }

    const audio = new Audio(MUSIC_TRACK_URLS[trackId]);
    audio.loop = true;
    audio.preload = 'metadata';
    audio.volume = 0;
    this.elements[trackId] = audio;
    return audio;
  }

  private getTargetVolume(trackId: Exclude<MusicTrackId, 'none'>): number {
    if (this.muted) return 0;
    const base = MUSIC_BASE_VOLUME[trackId];
    return this.ducked ? base * DUCK_MULTIPLIER : base;
  }

  private scheduleFade(
    audio: HTMLAudioElement,
    trackId: Exclude<MusicTrackId, 'none'>,
    from: number,
    to: number,
    durationMs: number,
    stopOnComplete: boolean
  ) {
    const safeFrom = Math.max(0, Math.min(1, from));
    const safeTo = Math.max(0, Math.min(1, to));
    audio.volume = safeFrom;

    if (durationMs <= 0 || Math.abs(safeTo - safeFrom) < 0.001) {
      audio.volume = safeTo;
      this.activeFades.delete(trackId);
      if (stopOnComplete && safeTo <= 0.001) {
        audio.pause();
        audio.currentTime = 0;
      }
      return;
    }

    this.activeFades.set(trackId, {
      audio,
      trackId,
      from: safeFrom,
      to: safeTo,
      startTime: typeof performance !== 'undefined' ? performance.now() : Date.now(),
      durationMs,
      stopOnComplete
    });
    this.ensureRaf();
  }

  private ensureRaf() {
    if (this.rafId !== null || typeof window === 'undefined') return;
    const step = (now: number) => {
      if (this.activeFades.size === 0) {
        this.rafId = null;
        return;
      }
      const completed: Exclude<MusicTrackId, 'none'>[] = [];
      this.activeFades.forEach((fade, trackId) => {
        const elapsed = Math.max(0, now - fade.startTime);
        const t = Math.min(1, elapsed / fade.durationMs);
        // Smooth ease-out curve for natural volume taper
        const eased = 1 - Math.pow(1 - t, 2);
        const vol = fade.from + (fade.to - fade.from) * eased;
        fade.audio.volume = Math.max(0, Math.min(1, vol));
        if (t >= 1) {
          completed.push(trackId);
          if (fade.stopOnComplete && fade.to <= 0.001) {
            fade.audio.pause();
            fade.audio.currentTime = 0;
          }
        }
      });
      completed.forEach((id) => this.activeFades.delete(id));
      if (this.activeFades.size > 0) {
        this.rafId = window.requestAnimationFrame(step);
      } else {
        this.rafId = null;
      }
    };
    this.rafId = window.requestAnimationFrame(step);
  }

  public setTrack(
    nextTrack: MusicTrackId,
    options?: { fadeInMs?: number; fadeOutMs?: number; restart?: boolean }
  ) {
    const fadeInMs = options?.fadeInMs ?? DEFAULT_FADE_IN_MS;
    const fadeOutMs = options?.fadeOutMs ?? DEFAULT_FADE_OUT_MS;
    const restart = Boolean(options?.restart);

    if (nextTrack === this.currentTrack && !restart) {
      return;
    }

    const prevTrack = this.currentTrack;
    this.currentTrack = nextTrack;

    // Fade out every other loaded track that is currently playing or fading
    (Object.keys(this.elements) as Exclude<MusicTrackId, 'none'>[]).forEach((trackId) => {
      if (trackId === nextTrack) return;
      const el = this.elements[trackId];
      if (!el) return;
      if (!el.paused || this.activeFades.has(trackId)) {
        this.scheduleFade(el, trackId, el.volume, 0, fadeOutMs, true);
      }
    });

    if (nextTrack === 'none') {
      this.awaitingUnlock = false;
      this.unbindUnlock();
      return;
    }

    if (this.muted) {
      return;
    }

    const audio = this.getOrCreateAudio(nextTrack);
    if (!audio) return;

    if (restart || (prevTrack !== nextTrack && audio.paused)) {
      try {
        audio.currentTime = 0;
      } catch {
        // Ignore seek errors before metadata loads
      }
    }

    const targetVol = this.getTargetVolume(nextTrack);
    const startVol = restart ? 0 : audio.paused ? 0 : audio.volume;
    audio.volume = startVol;

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          this.awaitingUnlock = false;
          this.unbindUnlock();
          if (this.currentTrack === nextTrack && !this.muted) {
            this.scheduleFade(audio, nextTrack, startVol, targetVol, fadeInMs, false);
          } else {
            this.scheduleFade(audio, nextTrack, audio.volume, 0, 250, true);
          }
        })
        .catch(() => {
          if (this.currentTrack === nextTrack && !this.muted) {
            this.awaitingUnlock = true;
            this.bindUnlock();
          }
        });
    } else {
      this.scheduleFade(audio, nextTrack, startVol, targetVol, fadeInMs, false);
    }
  }

  public setMuted(muted: boolean) {
    if (this.muted === muted) return;
    this.muted = muted;

    if (muted) {
      this.awaitingUnlock = false;
      this.unbindUnlock();
      (Object.keys(this.elements) as Exclude<MusicTrackId, 'none'>[]).forEach((trackId) => {
        const el = this.elements[trackId];
        if (!el) return;
        this.activeFades.delete(trackId);
        el.volume = 0;
        el.pause();
      });
      return;
    }

    if (this.currentTrack !== 'none') {
      const track = this.currentTrack;
      const audio = this.getOrCreateAudio(track);
      if (!audio) return;
      const targetVol = this.getTargetVolume(track);
      audio
        .play()
        .then(() => {
          this.awaitingUnlock = false;
          this.unbindUnlock();
          if (this.currentTrack === track && !this.muted) {
            this.scheduleFade(audio, track, audio.volume, targetVol, 500, false);
          }
        })
        .catch(() => {
          this.awaitingUnlock = true;
          this.bindUnlock();
        });
    }
  }

  public setDucked(ducked: boolean) {
    if (this.ducked === ducked) return;
    this.ducked = ducked;
    if (this.muted || this.currentTrack === 'none') return;
    const el = this.elements[this.currentTrack];
    if (!el || el.paused) return;
    this.scheduleFade(
      el,
      this.currentTrack,
      el.volume,
      this.getTargetVolume(this.currentTrack),
      450,
      false
    );
  }
}

export const musicPlayer = new BackgroundMusicManager();
