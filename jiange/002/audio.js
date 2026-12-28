const TAU = Math.PI * 2;

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.noiseBuffer = null;
    this.muted = false;
    this.paused = false;
    this._unlocked = false;
    this._musicClock = 0;
    this._musicStep = 0;
    this._musicLast = { playing: false, act: 1, speedRatio: 1, fever: false };
    this._gestureBound = false;
    this._bindGestureUnlock();
  }

  _bindGestureUnlock() {
    if (this._gestureBound || typeof window === 'undefined') return;
    this._gestureBound = true;
    const unlock = () => { this.unlock(); };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
  }

  _init() {
    if (this.ctx) return this.ctx;
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AC) return null;
    this.ctx = new AC();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.muted || this.paused ? 0 : 1;
    this.masterGain.connect(this.ctx.destination);
    this.noiseBuffer = this.ctx.createBuffer(1, Math.floor(this.ctx.sampleRate), this.ctx.sampleRate);
    const data = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
    return this.ctx;
  }

  unlock() {
    const ctx = this._init();
    if (!ctx) return Promise.resolve();
    this._unlocked = true;
    return ctx.state === 'suspended' ? ctx.resume() : Promise.resolve();
  }

  setMuted(value) {
    this.muted = !!value;
    if (this.masterGain && this.ctx) this.masterGain.gain.setTargetAtTime(this.muted || this.paused ? 0 : 1, this.ctx.currentTime, 0.008);
  }

  setPaused(value) {
    this.paused = !!value;
    if (this.masterGain && this.ctx) this.masterGain.gain.setTargetAtTime(this.muted || this.paused ? 0 : 1, this.ctx.currentTime, 0.008);
  }

  _out() {
    const ctx = this._init();
    if (!ctx || !this.masterGain) return null;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  _gain(ctx, value, start, attack = 0.004, release = 0.12) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0001, value), start + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, start + attack + release);
    g.connect(this.masterGain);
    return g;
  }

  _osc(type, freq, start, duration, gain = 0.12, destination = null) {
    const ctx = this._out();
    if (!ctx) return null;
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, start);
    o.connect(destination || this._gain(ctx, gain, start, 0.003, duration));
    o.start(start);
    o.stop(start + duration + 0.03);
    return o;
  }

  _sweep(type, from, to, duration, gain = 0.12, start = null) {
    const ctx = this._out();
    if (!ctx) return;
    const t = start == null ? ctx.currentTime : start;
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(from, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(1, to), t + duration);
    o.connect(this._gain(ctx, gain, t, 0.004, duration));
    o.start(t);
    o.stop(t + duration + 0.04);
  }

  _noise(duration, gain = 0.08, filterType = 'bandpass', frequency = 1200, q = 2, start = null) {
    const ctx = this._out();
    if (!ctx || !this.noiseBuffer) return;
    const t = start == null ? ctx.currentTime : start;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const f = ctx.createBiquadFilter();
    f.type = filterType;
    f.frequency.setValueAtTime(frequency, t);
    f.Q.setValueAtTime(q, t);
    src.connect(f);
    f.connect(this._gain(ctx, gain, t, 0.002, duration));
    src.start(t);
    src.stop(t + duration);
  }

  playLaneSwitch() {
    const ctx = this._out(); if (!ctx) return;
    const t = ctx.currentTime;
    this._sweep('triangle', 260, 780, 0.11, 0.16, t);
    this._noise(0.075, 0.055, 'highpass', 900, 0.8, t + 0.01);
  }

  playRodJump() {
    const ctx = this._out(); if (!ctx) return;
    const t = ctx.currentTime;
    this._osc('square', 280, t, 0.055, 0.11);
    this._osc('square', 620, t + 0.065, 0.065, 0.1);
  }

  playFastDrop() {
    const ctx = this._out(); if (!ctx) return;
    this._sweep('sine', 700, 95, 0.22, 0.14, ctx.currentTime);
    const t = ctx.currentTime + 0.19;
    this._osc('sine', 72, t, 0.12, 0.18);
    this._noise(0.08, 0.12, 'lowpass', 180, 0.7, t);
  }

  playStompBounce() {
    const ctx = this._out(); if (!ctx) return;
    const t = ctx.currentTime;
    [110, 165, 220, 330].forEach((f, i) => this._osc('square', f, t + i * 0.035, 0.045, 0.11));
  }

  playPickupDot(comboIndex = 0) {
    const ctx = this._out(); if (!ctx) return;
    const pent = [261.63, 293.66, 329.63, 392, 440, 523.25];
    this._osc('triangle', pent[Math.max(0, comboIndex) % pent.length], ctx.currentTime, 0.1, 0.14);
  }

  playStickerRare() {
    const ctx = this._out(); if (!ctx) return;
    const t = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((f, i) => this._osc('triangle', f, t + i * 0.08, 0.15, 0.14));
  }

  playPowerEquip() {
    const ctx = this._out(); if (!ctx) return;
    const t = ctx.currentTime;
    [146.83, 220, 293.66].forEach((f, i) => this._osc('square', f, t + i * 0.035, 0.13, 0.1));
    this._noise(0.11, 0.06, 'highpass', 1900, 1, t + 0.03);
  }

  playFeverStart() {
    const ctx = this._out(); if (!ctx) return;
    const t = ctx.currentTime;
    this._sweep('sawtooth', 180, 1200, 0.44, 0.12, t);
    [220, 277.18, 329.63, 440].forEach((f, i) => this._osc('square', f, t + 0.42 + i * 0.025, 0.25, 0.08));
  }

  playZipperHit(isTrolleyBreak = false) {
    const ctx = this._out(); if (!ctx) return;
    const t = ctx.currentTime;
    if (isTrolleyBreak) {
      this._osc('square', 90, t, 0.18, 0.18);
      this._noise(0.15, 0.13, 'lowpass', 260, 0.7, t);
    } else {
      this._noise(0.28, 0.12, 'bandpass', 2400, 3.5, t);
      this._sweep('triangle', 1600, 500, 0.24, 0.08, t);
    }
  }

  playWormhole() {
    const ctx = this._out(); if (!ctx) return;
    const t = ctx.currentTime;
    [0, 7].forEach((detune) => {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.detune.value = detune;
      o.frequency.setValueAtTime(180, t);
      o.frequency.exponentialRampToValueAtTime(960, t + 0.8);
      o.connect(this._gain(ctx, 0.1, t, 0.01, 0.8));
      o.start(t);
      o.stop(t + 0.85);
    });
  }

  updateMusic(dt, { playing = false, act = 1, speedRatio = 1, fever = false } = {}) {
    const ctx = this._out();
    if (!ctx || !playing || this.paused || this.muted) return;
    const rate = Math.max(0.3, speedRatio) * (fever ? 1.25 : 1);
    const stepDuration = 0.25 / rate;
    this._musicClock -= Math.max(0, dt);
    while (this._musicClock <= 0) {
      this._musicClock += stepDuration;
      const scaleByAct = {
        1: [0, 2, 4, 7, 9],
        2: [0, 2, 4, 7, 9],
        3: [0, 1, 3, 5, 6, 8, 10],
        4: [0, 3, 7, 10, 12],
      };
      const scale = scaleByAct[Math.min(4, Math.max(1, act))] || scaleByAct[1];
      const root = act === 3 ? 110 : act === 4 ? 130.81 : 123.47;
      const degree = scale[this._musicStep % scale.length];
      const octave = act === 4 ? (this._musicStep % 2) * 12 : 0;
      const f = root * Math.pow(2, (degree + octave) / 12);
      const t = ctx.currentTime + 0.012;
      const o = ctx.createOscillator();
      o.type = act === 3 ? 'triangle' : 'square';
      o.frequency.value = f;
      o.connect(this._gain(ctx, 0.035, t, 0.006, Math.min(0.22, stepDuration * 0.8)));
      o.start(t);
      o.stop(t + Math.min(0.25, stepDuration * 0.9));
      this._musicStep = (this._musicStep + 1) % 8;
    }
    this._musicLast = { playing, act, speedRatio, fever };
  }
}

export default SoundEngine;
