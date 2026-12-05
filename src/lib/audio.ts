import { TRACKS, TrackDef, getTrackById } from '../data/music';

/**
 * Shared Web Audio Engine.
 * - Uses one AudioContext + GainNode per track -> masterGain -> destination
 *   (because HTMLMediaElement.volume is read-only on iOS Safari).
 * - Unlocks and primes tracks synchronously inside the Box Office Gate tap handler.
 * - Plays the configured tracks as a continuous background soundtrack, advancing to the
 *   next track when a song finishes and keeping playback steady across scroll sections.
 */
class CinemaAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private elements = new Map<string, HTMLAudioElement>();
  private gains = new Map<string, GainNode>();
  private currentTrackId: string | null = null;
  private lastPlayedTrackId: string = TRACKS[0]?.id ?? 'chaar-kadam';
  private muted = false;
  private duckFactor = 1;
  private unlocked = false;
  private failedPlayback = false;
  private listeners = new Set<() => void>();

  constructor() {
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          this.pauseAll();
        } else if (this.unlocked && this.currentTrackId) {
          const el = this.elements.get(this.currentTrackId);
          if (el && el.src && el.paused) {
            el.play().catch(() => {});
          }
        }
      });
    }
  }

  subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private emit() {
    this.listeners.forEach((fn) => fn());
  }

  getState() {
    return {
      unlocked: this.unlocked,
      muted: this.muted,
      currentTrackId: this.currentTrackId,
      currentTrack: this.currentTrackId ? getTrackById(this.currentTrackId) ?? null : null,
      failedPlayback: this.failedPlayback,
    };
  }

  private ensureContext() {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AC) {
        this.ctx = new AC();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.muted ? 0 : 1;
        this.masterGain.connect(this.ctx.destination);
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    try {
      const nav = navigator as unknown as { audioSession?: { type: string } };
      if (nav.audioSession) {
        nav.audioSession.type = 'playback';
      }
    } catch {
      // Ignore unsupported browsers
    }
  }

  /**
   * Called inside the Box Office Gate user tap gesture.
   * Primes all track elements so iOS Safari allows later programmatic crossfades.
   */
  unlockAndPrime() {
    this.ensureContext();
    for (const track of TRACKS) {
      if (!track.src || this.elements.has(track.id)) continue;
      const el = new Audio();
      el.crossOrigin = 'anonymous';
      el.preload = 'none';
      el.loop = track.loop ?? false;
      el.src = track.src;

      el.addEventListener('ended', () => {
        if (this.currentTrackId === track.id) {
          this.advancePlaylist();
        }
      });

      if (this.ctx && this.masterGain) {
        try {
          const source = this.ctx.createMediaElementSource(el);
          const gain = this.ctx.createGain();
          gain.gain.value = 0;
          source.connect(gain);
          gain.connect(this.masterGain);
          this.gains.set(track.id, gain);
        } catch {
          // Fallback if element cannot be routed
        }
      }
      this.elements.set(track.id, el);

      // Prime silently inside user gesture
      el.play()
        .then(() => {
          if (this.currentTrackId !== track.id) {
            el.pause();
            el.currentTime = track.start ?? 0;
          }
        })
        .catch(() => {
          // Expected when browser delays preload
        });
    }
    this.unlocked = true;
    this.emit();
  }

  setMuted(mute: boolean) {
    this.muted = mute;
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(mute ? 0 : this.duckFactor, now + 0.15);
    }
    this.emit();
  }

  toggleMute() {
    this.setMuted(!this.muted);
  }

  duck(factor = 0.1) {
    this.duckFactor = factor;
    if (this.ctx && this.masterGain && !this.muted) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(factor, now + 0.35);
    }
  }

  restoreDuck() {
    this.duckFactor = 1;
    if (this.ctx && this.masterGain && !this.muted) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(1, now + 0.45);
    }
  }

  private async startTrack(track: TrackDef, forceRestart = false) {
    this.fadeOutCurrent(1.2);
    this.currentTrackId = track.id;
    this.lastPlayedTrackId = track.id;
    this.failedPlayback = false;
    this.emit();

    if (!track.src || !this.unlocked) return;
    this.ensureContext();

    const el = this.elements.get(track.id);
    const gain = this.gains.get(track.id);
    if (!el) return;

    try {
      el.preload = 'auto';
      if (forceRestart || el.ended) {
        el.currentTime = track.start ?? 0;
      }
      await el.play();
      if (this.ctx && gain) {
        const now = this.ctx.currentTime;
        gain.gain.cancelScheduledValues(now);
        gain.gain.setValueAtTime(gain.gain.value, now);
        gain.gain.linearRampToValueAtTime(track.volume ?? 0.75, now + 1.2);
      }
    } catch {
      this.failedPlayback = true;
      this.emit();
    }
  }

  private advancePlaylist() {
    if (TRACKS.length === 0) return;
    const idx = TRACKS.findIndex((t) => t.id === this.currentTrackId);
    const next = TRACKS[(idx + 1) % TRACKS.length];
    if (next) {
      this.startTrack(next, true);
    }
  }

  nextTrack() {
    if (TRACKS.length === 0) return;
    const activeId = this.currentTrackId ?? this.lastPlayedTrackId;
    const idx = TRACKS.findIndex((t) => t.id === activeId);
    const next = TRACKS[(idx + 1) % TRACKS.length];
    if (next) {
      this.startTrack(next, true);
    }
  }

  async playCue(cue: string | undefined) {
    if (!cue || cue === 'keep') return;
    if (cue === 'silence') {
      this.fadeOutCurrent(1.4);
      if (this.currentTrackId !== null) {
        this.currentTrackId = null;
        this.emit();
      }
      return;
    }

    // If a background track is already playing, keep it going seamlessly without abrupt cuts
    if (this.currentTrackId !== null) {
      const activeEl = this.elements.get(this.currentTrackId);
      if (activeEl && !activeEl.paused) return;
    }

    const track = getTrackById(this.lastPlayedTrackId) ?? getTrackById(cue) ?? TRACKS[0];
    if (!track) return;
    await this.startTrack(track, false);
  }

  retryCurrent() {
    const id = this.currentTrackId ?? this.lastPlayedTrackId;
    this.unlocked = true;
    this.failedPlayback = false;
    const track = getTrackById(id);
    if (track) {
      this.startTrack(track, false);
    }
  }

  private fadeOutCurrent(durationSec: number) {
    if (!this.currentTrackId) return;
    const prevId = this.currentTrackId;
    const el = this.elements.get(prevId);
    const gain = this.gains.get(prevId);

    if (this.ctx && gain) {
      const now = this.ctx.currentTime;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.linearRampToValueAtTime(0, now + durationSec);
    }
    if (el) {
      setTimeout(() => {
        if (this.currentTrackId !== prevId) {
          el.pause();
        }
      }, durationSec * 1000 + 80);
    }
  }

  private pauseAll() {
    this.elements.forEach((el) => {
      if (!el.paused) el.pause();
    });
  }

  /**
   * Subtle synthesized cinema sound effects (respects mute).
   */
  playSfx(kind: 'projector' | 'shutter' | 'chime') {
    if (this.muted) return;
    this.ensureContext();
    if (!this.ctx || !this.masterGain) return;

    const now = this.ctx.currentTime;
    try {
      if (kind === 'projector') {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(175, now);
        osc.frequency.exponentialRampToValueAtTime(65, now + 0.045);
        g.gain.setValueAtTime(0.14, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
        osc.connect(g);
        g.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 0.055);
      } else if (kind === 'shutter') {
        const len = Math.floor(this.ctx.sampleRate * 0.045);
        const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
        }
        const src = this.ctx.createBufferSource();
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 1800;
        const g = this.ctx.createGain();
        g.gain.value = 0.22;
        src.buffer = buf;
        src.connect(filter);
        filter.connect(g);
        g.connect(this.masterGain);
        src.start(now);
      } else if (kind === 'chime') {
        [523.25, 659.25, 783.99].forEach((freq, idx) => {
          if (!this.ctx || !this.masterGain) return;
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + idx * 0.11);
          g.gain.setValueAtTime(0.0001, now + idx * 0.11);
          g.gain.exponentialRampToValueAtTime(0.08, now + idx * 0.11 + 0.03);
          g.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.11 + 1.3);
          osc.connect(g);
          g.connect(this.masterGain);
          osc.start(now + idx * 0.11);
          osc.stop(now + idx * 0.11 + 1.35);
        });
      }
    } catch {
      // Ignore Web Audio errors
    }
  }
}

export const audioEngine = new CinemaAudioEngine();
