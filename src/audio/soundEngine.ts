// Web Audio API + pre-synthesized WAV HTMLAudioElement hybrid
// Ensures loud alarm playback on both iPhone (iOS Safari, including silent-switch media channel)
// and Android Chrome after initial user gesture unlock.

type AudioContextCtor = typeof AudioContext;

function getAudioContextCtor(): AudioContextCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    AudioContext?: AudioContextCtor;
    webkitAudioContext?: AudioContextCtor;
  };
  return w.AudioContext ?? w.webkitAudioContext ?? null;
}

function encodeWavFromSamples(samples: Float32Array, sampleRate: number): Blob {
  const numSamples = samples.length;
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + numSamples * 2, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); // byte rate
  view.setUint16(32, 2, true); // block align
  view.setUint16(34, 16, true); // bits per sample
  writeString(36, 'data');
  view.setUint32(40, numSamples * 2, true);

  let offset = 44;
  for (let i = 0; i < numSamples; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
    offset += 2;
  }

  return new Blob([buffer], { type: 'audio/wav' });
}

function buildWordTimeoutAlarmUrl(): string {
  const sampleRate = 22050;
  const duration = 0.78;
  const total = Math.floor(sampleRate * duration);
  const samples = new Float32Array(total);

  // 3 punchy loud alarm pulses (buzzer horn with rich harmonics for mobile speakers)
  const pulses: Array<[number, number, number]> = [
    [0.0, 0.2, 880],
    [0.24, 0.44, 1046.5],
    [0.48, 0.76, 880]
  ];

  for (let i = 0; i < total; i++) {
    const t = i / sampleRate;
    let val = 0;
    for (const [start, end, baseFreq] of pulses) {
      if (t >= start && t <= end) {
        const local = t - start;
        const len = end - start;
        const env = Math.min(1, local / 0.008) * Math.min(1, (len - local) / 0.02);
        const s1 = Math.sign(Math.sin(2 * Math.PI * baseFreq * t));
        const s2 = Math.sign(Math.sin(2 * Math.PI * (baseFreq * 1.498) * t));
        const s3 = Math.sin(2 * Math.PI * (baseFreq * 2) * t);
        // Hard-compressed loud horn wave
        val = Math.tanh((s1 * 0.65 + s2 * 0.45 + s3 * 0.35) * 1.8) * 0.96 * env;
        break;
      }
    }
    samples[i] = val;
  }

  return URL.createObjectURL(encodeWavFromSamples(samples, sampleRate));
}

function buildRoundEndFanfareUrl(): string {
  const sampleRate = 22050;
  const duration = 2.05;
  const total = Math.floor(sampleRate * duration);
  const samples = new Float32Array(total);

  // Triumphant brass-like fanfare: C5 - E5 - G5 - C6 (chord swell)
  const notes: Array<{ start: number; end: number; freqs: number[]; gain: number }> = [
    { start: 0.0, end: 0.17, freqs: [523.25, 261.63], gain: 0.85 },
    { start: 0.19, end: 0.36, freqs: [659.25, 329.63], gain: 0.88 },
    { start: 0.38, end: 0.55, freqs: [783.99, 392.0], gain: 0.92 },
    { start: 0.58, end: 0.78, freqs: [659.25, 523.25], gain: 0.85 },
    { start: 0.82, end: 1.98, freqs: [1046.5, 783.99, 659.25, 523.25], gain: 1.0 }
  ];

  for (let i = 0; i < total; i++) {
    const t = i / sampleRate;
    let mixed = 0;
    for (const n of notes) {
      if (t >= n.start && t <= n.end) {
        const local = t - n.start;
        const len = n.end - n.start;
        const attack = Math.min(1, local / 0.015);
        const release = Math.min(1, (len - local) / Math.min(0.18, len * 0.35));
        const env = attack * release;

        let chord = 0;
        for (const f of n.freqs) {
          // Brass-style bright harmonic blend
          const fund = Math.sin(2 * Math.PI * f * t);
          const h2 = 0.52 * Math.sin(2 * Math.PI * f * 2 * t);
          const h3 = 0.28 * Math.sin(2 * Math.PI * f * 3 * t);
          const h4 = 0.14 * Math.sin(2 * Math.PI * f * 4 * t);
          chord += (fund + h2 + h3 + h4) / n.freqs.length;
        }
        mixed += chord * env * n.gain;
      }
    }
    samples[i] = Math.tanh(mixed * 1.65) * 0.96;
  }

  return URL.createObjectURL(encodeWavFromSamples(samples, sampleRate));
}

const VOLUME_KEY = 'charademaster_volume_v1';

function loadSavedVolume(): number {
  try {
    const raw = localStorage.getItem(VOLUME_KEY);
    if (raw === null) return 1;
    const parsed = Number(raw);
    if (Number.isFinite(parsed)) {
      return Math.max(0, Math.min(1, parsed));
    }
  } catch {
    // Ignore storage errors
  }
  return 1;
}

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private wordAlarmEl: HTMLAudioElement | null = null;
  private roundAlarmEl: HTMLAudioElement | null = null;
  private audioElementsInitialized = false;
  private alarmElementsPrimed = false;
  private volume = loadSavedVolume();
  private lastNonZeroVolume = this.volume > 0.01 ? this.volume : 1;

  public getVolume(): number {
    return this.volume;
  }

  public isMuted(): boolean {
    return this.volume <= 0.001;
  }

  public setVolume(next: number): void {
    const clamped = Math.max(0, Math.min(1, Number.isFinite(next) ? next : 1));
    this.volume = clamped;
    if (clamped > 0.01) {
      this.lastNonZeroVolume = clamped;
    }
    try {
      localStorage.setItem(VOLUME_KEY, clamped.toFixed(2));
    } catch {
      // Ignore storage errors
    }
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(clamped, this.ctx.currentTime);
    }
    if (this.wordAlarmEl) {
      this.wordAlarmEl.muted = clamped <= 0.001;
      try {
        this.wordAlarmEl.volume = clamped;
      } catch {
        // Read-only on iOS Safari
      }
    }
    if (this.roundAlarmEl) {
      this.roundAlarmEl.muted = clamped <= 0.001;
      try {
        this.roundAlarmEl.volume = clamped;
      } catch {
        // Read-only on iOS Safari
      }
    }
  }

  public setMuted(muted: boolean): void {
    if (muted) {
      this.setVolume(0);
    } else {
      this.setVolume(this.lastNonZeroVolume > 0.05 ? this.lastNonZeroVolume : 1);
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.isMuted());
    return this.isMuted();
  }

  private ensureContext(): AudioContext | null {
    if (this.ctx) return this.ctx;
    const Ctor = getAudioContextCtor();
    if (!Ctor) return null;

    this.ctx = new Ctor();
    this.compressor = this.ctx.createDynamicsCompressor();
    this.compressor.threshold.setValueAtTime(-10, this.ctx.currentTime);
    this.compressor.knee.setValueAtTime(6, this.ctx.currentTime);
    this.compressor.ratio.setValueAtTime(12, this.ctx.currentTime);
    this.compressor.attack.setValueAtTime(0.002, this.ctx.currentTime);
    this.compressor.release.setValueAtTime(0.12, this.ctx.currentTime);

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);

    this.compressor.connect(this.masterGain);
    this.masterGain.connect(this.ctx.destination);
    return this.ctx;
  }

  private ensureAlarmElements(): void {
    if (this.audioElementsInitialized || typeof Audio === 'undefined') return;
    this.audioElementsInitialized = true;
    try {
      this.wordAlarmEl = new Audio(buildWordTimeoutAlarmUrl());
      this.wordAlarmEl.preload = 'auto';
      this.wordAlarmEl.setAttribute('playsinline', 'true');

      this.roundAlarmEl = new Audio(buildRoundEndFanfareUrl());
      this.roundAlarmEl.preload = 'auto';
      this.roundAlarmEl.setAttribute('playsinline', 'true');
    } catch {
      this.wordAlarmEl = null;
      this.roundAlarmEl = null;
    }
  }

  /**
   * Must be called synchronously inside a user tap/click handler
   * so iOS Safari and Android Chrome unlock scheduled timer audio.
   */
  public unlock(): void {
    const ctx = this.ensureContext();
    if (ctx) {
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      try {
        const silentBuf = ctx.createBuffer(1, 1, 22050);
        const src = ctx.createBufferSource();
        src.buffer = silentBuf;
        src.connect(ctx.destination);
        src.start(0);
      } catch {
        // Ignore
      }
    }

    this.ensureAlarmElements();
    if (this.alarmElementsPrimed) return;
    this.alarmElementsPrimed = true;
    for (const el of [this.wordAlarmEl, this.roundAlarmEl]) {
      if (!el) continue;
      try {
        el.muted = true;
        const p = el.play();
        if (p && typeof p.then === 'function') {
          p.then(() => {
            el.pause();
            el.currentTime = 0;
            el.muted = false;
          }).catch(() => {
            el.muted = false;
          });
        } else {
          el.pause();
          el.currentTime = 0;
          el.muted = false;
        }
      } catch {
        el.muted = false;
      }
    }
  }

  public playTap(): void {
    if (this.isMuted()) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.compressor) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(560, now);
    osc.frequency.exponentialRampToValueAtTime(840, now + 0.045);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.18, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

    osc.connect(gain);
    gain.connect(this.compressor);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  public playCountdownTick(finalGo = false): void {
    if (this.isMuted()) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.compressor) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(finalGo ? 1046.5 : 660, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(finalGo ? 0.55 : 0.35, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (finalGo ? 0.24 : 0.12));

    osc.connect(gain);
    gain.connect(this.compressor);
    osc.start(now);
    osc.stop(now + (finalGo ? 0.26 : 0.14));
  }

  public playUrgentTick(): void {
    if (this.isMuted()) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.compressor) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(920, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.28, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);

    osc.connect(gain);
    gain.connect(this.compressor);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  public playPoint(): void {
    if (this.isMuted()) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.compressor) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});

    const now = ctx.currentTime;
    const notes = [587.33, 880, 1174.66]; // D5 -> A5 -> D6 bright triad
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = now + idx * 0.055;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.5, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.18);

      osc.connect(gain);
      gain.connect(this.compressor!);
      osc.start(start);
      osc.stop(start + 0.2);
    });
  }

  public playSkip(): void {
    if (this.isMuted()) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.compressor) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(380, now);
    osc.frequency.exponentialRampToValueAtTime(210, now + 0.16);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.35, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);

    osc.connect(gain);
    gain.connect(this.compressor);
    osc.start(now);
    osc.stop(now + 0.19);
  }

  private playSynthWordAlarm(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.compressor) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});

    const now = ctx.currentTime;
    const pulses: Array<[number, number, number]> = [
      [0.0, 0.2, 880],
      [0.24, 0.44, 1046.5],
      [0.48, 0.76, 880]
    ];

    for (const [startOff, endOff, freq] of pulses) {
      const s = now + startOff;
      const e = now + endOff;
      for (const mult of [1, 1.498]) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq * mult, s);

        gain.gain.setValueAtTime(0.001, s);
        gain.gain.linearRampToValueAtTime(0.75, s + 0.01);
        gain.gain.setValueAtTime(0.75, e - 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, e);

        osc.connect(gain);
        gain.connect(this.compressor);
        osc.start(s);
        osc.stop(e + 0.02);
      }
    }
  }

  public playScoreCountTick(step: number): void {
    if (this.isMuted()) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.compressor) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const freq = Math.min(1480, 520 + step * 38);
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.28, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);

    osc.connect(gain);
    gain.connect(this.compressor);
    osc.start(now);
    osc.stop(now + 0.095);
  }

  private playSynthRoundEndFanfare(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.compressor) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});

    const now = ctx.currentTime;
    const steps: Array<{ start: number; dur: number; freqs: number[] }> = [
      { start: 0.0, dur: 0.17, freqs: [523.25, 261.63] },
      { start: 0.19, dur: 0.17, freqs: [659.25, 329.63] },
      { start: 0.38, dur: 0.17, freqs: [783.99, 392.0] },
      { start: 0.58, dur: 0.2, freqs: [659.25, 523.25] },
      { start: 0.82, dur: 1.15, freqs: [1046.5, 783.99, 659.25, 523.25] }
    ];

    for (const step of steps) {
      const s = now + step.start;
      const e = s + step.dur;
      for (const freq of step.freqs) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, s);

        const peak = 0.42 / Math.sqrt(step.freqs.length);
        gain.gain.setValueAtTime(0.001, s);
        gain.gain.linearRampToValueAtTime(peak, s + 0.018);
        gain.gain.setValueAtTime(peak * 0.85, Math.max(s + 0.03, e - 0.12));
        gain.gain.exponentialRampToValueAtTime(0.001, e);

        osc.connect(gain);
        gain.connect(this.compressor);
        osc.start(s);
        osc.stop(e + 0.03);
      }
    }
  }

  private tryPlayElementAtVolume(el: HTMLAudioElement | null, synthFallback: () => void): void {
    const vol = this.volume;
    if (vol <= 0.001) return;

    if (el) {
      try {
        el.muted = false;
        el.volume = vol;
        // On iOS Safari, HTMLAudioElement.volume is read-only (stays 1).
        // When user lowered in-app volume below ~95%, route through Web Audio GainNode instead.
        const elementHonorsVolume = vol >= 0.95 || Math.abs(el.volume - vol) < 0.05;
        if (elementHonorsVolume) {
          el.currentTime = 0;
          const p = el.play();
          if (p && typeof p.catch === 'function') {
            p.catch(() => synthFallback());
            return;
          }
          return;
        }
      } catch {
        // Fallback to Web Audio synthesizer
      }
    }
    synthFallback();
  }

  /**
   * Loud unmistakable alarm when the 20-second word timer reaches 0.
   */
  public playWordTimeoutAlarm(): void {
    if (this.isMuted()) return;
    this.ensureAlarmElements();
    this.tryPlayElementAtVolume(this.wordAlarmEl, () => this.playSynthWordAlarm());
  }

  /**
   * Celebratory fanfare when the 2-minute round finishes.
   */
  public playRoundEndAlarm(): void {
    if (this.isMuted()) return;
    this.ensureAlarmElements();
    this.tryPlayElementAtVolume(this.roundAlarmEl, () => this.playSynthRoundEndFanfare());
  }
}

export const soundEngine = new SoundEngine();

export function vibrateDevice(pattern: number | number[]): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  } catch {
    // Unsupported on iOS Safari
  }
}
