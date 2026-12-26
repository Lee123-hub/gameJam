// Moon Return Officer v2 — Tactile Web Audio Synthesizer
(function (global) {
  'use strict';

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
    }

    ensure() {
      if (this.muted) return null;
      if (!this.ctx) {
        const AC = global.AudioContext || global.webkitAudioContext;
        if (!AC) return null;
        this.ctx = new AC();
      }
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return this.ctx;
    }

    setMuted(m) { this.muted = !!m; }

    playSwitch() {
      const ctx = this.ensure(); if (!ctx) return;
      const t = ctx.currentTime;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(250, t);
      o.frequency.exponentialRampToValueAtTime(560, t + 0.06);
      g.gain.setValueAtTime(0.15, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
      o.connect(g); g.connect(ctx.destination);
      o.start(t); o.stop(t + 0.12);
    }

    playClick(freq = 440) {
      const ctx = this.ensure(); if (!ctx) return;
      const t = ctx.currentTime;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'square';
      o.frequency.setValueAtTime(freq, t);
      o.frequency.exponentialRampToValueAtTime(freq * 1.2, t + 0.03);
      g.gain.setValueAtTime(0.06, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
      o.connect(g); g.connect(ctx.destination);
      o.start(t); o.stop(t + 0.05);
    }

    playXray() {
      const ctx = this.ensure(); if (!ctx) return;
      const t = ctx.currentTime;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(640, t);
      o.frequency.linearRampToValueAtTime(1180, t + 0.18);
      g.gain.setValueAtTime(0.08, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      o.connect(g); g.connect(ctx.destination);
      o.start(t); o.stop(t + 0.24);
    }

    playEarthTube() {
      const ctx = this.ensure(); if (!ctx) return;
      const t = ctx.currentTime;
      [440, 554.37, 659.25].forEach((f, i) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(f, t + i * 0.045);
        g.gain.setValueAtTime(0.10, t + i * 0.045);
        g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.045 + 0.18);
        o.connect(g); g.connect(ctx.destination);
        o.start(t + i * 0.045); o.stop(t + i * 0.045 + 0.2);
      });
    }

    playCatapult() {
      const ctx = this.ensure(); if (!ctx) return;
      const t = ctx.currentTime;
      const b = ctx.createOscillator(), bg = ctx.createGain();
      b.type = 'sine';
      b.frequency.setValueAtTime(160, t);
      b.frequency.exponentialRampToValueAtTime(42, t + 0.14);
      bg.gain.setValueAtTime(0.28, t);
      bg.gain.exponentialRampToValueAtTime(0.001, t + 0.17);
      b.connect(bg); bg.connect(ctx.destination);
      b.start(t); b.stop(t + 0.18);

      const s = ctx.createOscillator(), sg = ctx.createGain();
      s.type = 'sawtooth';
      s.frequency.setValueAtTime(200, t + 0.04);
      s.frequency.exponentialRampToValueAtTime(720, t + 0.18);
      sg.gain.setValueAtTime(0.09, t + 0.04);
      sg.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      s.connect(sg); sg.connect(ctx.destination);
      s.start(t + 0.04); s.stop(t + 0.23);
    }

    playSolarDrop() {
      const ctx = this.ensure(); if (!ctx) return;
      const t = ctx.currentTime;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(480, t);
      o.frequency.exponentialRampToValueAtTime(52, t + 0.34);
      g.gain.setValueAtTime(0.18, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
      o.connect(g); g.connect(ctx.destination);
      o.start(t); o.stop(t + 0.4);
    }

    playBribe() {
      const ctx = this.ensure(); if (!ctx) return;
      const t = ctx.currentTime;
      [880, 1174.66].forEach((f, i) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(f, t + i * 0.07);
        g.gain.setValueAtTime(0.12, t + i * 0.07);
        g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.07 + 0.16);
        o.connect(g); g.connect(ctx.destination);
        o.start(t + i * 0.07); o.stop(t + i * 0.07 + 0.18);
      });
    }

    playSiren() {
      const ctx = this.ensure(); if (!ctx) return;
      const t = ctx.currentTime;
      for (let i = 0; i < 2; i++) {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sawtooth';
        const st = t + i * 0.22;
        o.frequency.setValueAtTime(320, st);
        o.frequency.linearRampToValueAtTime(660, st + 0.18);
        g.gain.setValueAtTime(0.12, st);
        g.gain.exponentialRampToValueAtTime(0.001, st + 0.21);
        o.connect(g); g.connect(ctx.destination);
        o.start(st); o.stop(st + 0.22);
      }
    }

    playWhack(combo = 1) {
      const ctx = this.ensure(); if (!ctx) return;
      const t = ctx.currentTime;
      const f = Math.min(920, 260 + combo * 36);
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(f, t);
      o.frequency.exponentialRampToValueAtTime(f * 0.4, t + 0.09);
      g.gain.setValueAtTime(0.24, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      o.connect(g); g.connect(ctx.destination);
      o.start(t); o.stop(t + 0.13);
    }

    playBossHit() {
      const ctx = this.ensure(); if (!ctx) return;
      const t = ctx.currentTime;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'square';
      o.frequency.setValueAtTime(190, t);
      o.frequency.exponentialRampToValueAtTime(55, t + 0.16);
      g.gain.setValueAtTime(0.26, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      o.connect(g); g.connect(ctx.destination);
      o.start(t); o.stop(t + 0.2);
    }

    playShockwave() {
      const ctx = this.ensure(); if (!ctx) return;
      const t = ctx.currentTime;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(160, t);
      o.frequency.exponentialRampToValueAtTime(30, t + 0.42);
      g.gain.setValueAtTime(0.30, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      o.connect(g); g.connect(ctx.destination);
      o.start(t); o.stop(t + 0.46);
    }

    playVictory() {
      const ctx = this.ensure(); if (!ctx) return;
      const t = ctx.currentTime;
      [392, 523.25, 659.25, 783.99].forEach((f, i) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(f, t + i * 0.08);
        g.gain.setValueAtTime(0.12, t + i * 0.08);
        g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.08 + 0.28);
        o.connect(g); g.connect(ctx.destination);
        o.start(t + i * 0.08); o.stop(t + i * 0.08 + 0.3);
      });
    }
  }

  global.SoundEngine = SoundEngine;
})(window);
