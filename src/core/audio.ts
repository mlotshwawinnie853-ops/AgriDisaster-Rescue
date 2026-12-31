import { getSettings } from './state';

type SfxName =
  | 'tap'
  | 'select'
  | 'clue'
  | 'correct'
  | 'wrong'
  | 'complete'
  | 'checkpoint'
  | 'badge'
  | 'unlock';

interface Tone {
  freq: number;
  start: number;
  dur: number;
  wave?: OscillatorType;
  vol?: number;
}

const SFX: Record<SfxName, Tone[]> = {
  tap: [{ freq: 520, start: 0, dur: 0.06 }],
  select: [{ freq: 660, start: 0, dur: 0.05 }],
  clue: [{ freq: 600, start: 0, dur: 0.07 }, { freq: 760, start: 0.06, dur: 0.08 }],
  correct: [{ freq: 660, start: 0, dur: 0.12 }, { freq: 880, start: 0.11, dur: 0.18 }],
  wrong: [{ freq: 300, start: 0, dur: 0.14, wave: 'triangle' }, { freq: 240, start: 0.14, dur: 0.18, wave: 'triangle' }],
  complete: [
    { freq: 523, start: 0, dur: 0.12 },
    { freq: 659, start: 0.11, dur: 0.12 },
    { freq: 784, start: 0.22, dur: 0.14 },
    { freq: 1047, start: 0.34, dur: 0.24 },
  ],
  checkpoint: [{ freq: 440, start: 0, dur: 0.14 }, { freq: 554, start: 0.13, dur: 0.14 }, { freq: 659, start: 0.26, dur: 0.22 }],
  badge: [{ freq: 784, start: 0, dur: 0.1 }, { freq: 988, start: 0.1, dur: 0.1 }, { freq: 1174, start: 0.2, dur: 0.22 }],
  unlock: [{ freq: 587, start: 0, dur: 0.1 }, { freq: 880, start: 0.1, dur: 0.2 }],
};

const MUSIC_NOTES = [262, 294, 330, 392, 440, 392, 330, 294];

class AudioManager {
  private ctx: AudioContext | null = null;
  private musicTimer: number | null = null;
  private step = 0;
  private unlocked = false;

  private ensure(): AudioContext | null {
    try {
      if (!this.ctx) {
        const Ctor: typeof AudioContext | undefined =
          window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Ctor) return null;
        this.ctx = new Ctor();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private tone(freq: number, startOffset: number, dur: number, wave: OscillatorType, volume: number): void {
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = wave;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  unlock(): void {
    this.unlocked = true;
    this.ensure();
    this.startMusic();
  }

  play(name: SfxName): void {
    const settings = getSettings();
    if (settings.muted || settings.sfx <= 0) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const base = (settings.sfx / 100) * 0.22;
    for (const tone of SFX[name]) {
      this.tone(tone.freq, tone.start, tone.dur, tone.wave ?? 'sine', (tone.vol ?? 1) * base);
    }
  }

  startMusic(): void {
    if (this.musicTimer !== null) return;
    this.musicTimer = window.setInterval(() => this.musicTick(), 900);
  }

  private musicTick(): void {
    const settings = getSettings();
    if (settings.muted || settings.music <= 0) return;
    if (!this.unlocked) return;
    const base = (settings.music / 100) * 0.06;
    const freq = MUSIC_NOTES[this.step % MUSIC_NOTES.length];
    this.tone(freq, 0, 0.7, 'sine', base);
    if (this.step % 4 === 0) {
      this.tone(freq / 2, 0, 1.4, 'sine', base * 0.8);
    }
    this.step += 1;
  }
}

export const audio = new AudioManager();
