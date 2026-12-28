/**
 * NEXUS Web Audio API Sound Engine (v2)
 * - Off by default; remembers choice in localStorage ('nexus_sound')
 * - Stops immediately when tab is hidden
 * - Debounced/cooldown-gated so fast scrolling never stacks audio
 */
class SoundEngine {
  constructor() {
    this.enabled = localStorage.getItem('nexus_sound') === '1';
    this.ctx = null;
    this.lastCueAt = new Map();
    this.droneOsc = null;
    this.droneGain = null;

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.stopAll();
    });
  }

  _ensureCtx() {
    if (!this.enabled || document.hidden) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  _canPlay(key, cooldownMs = 220) {
    if (!this.enabled || document.hidden) return false;
    const now = performance.now();
    const prev = this.lastCueAt.get(key) || 0;
    if (now - prev < cooldownMs) return false;
    this.lastCueAt.set(key, now);
    return true;
  }

  setEnabled(on) {
    this.enabled = Boolean(on);
    localStorage.setItem('nexus_sound', this.enabled ? '1' : '0');
    if (this.enabled) {
      this._ensureCtx();
      this.playFlipTick();
    } else {
      this.stopAll();
    }
  }

  stopAll() {
    this.stopDroneHum();
    if (this.ctx && this.ctx.state === 'running') {
      this.ctx.suspend().catch(() => {});
    }
  }

  // Crisp mechanical click when assembly parts lock
  playClick() {
    if (!this._canPlay('click', 180)) return;
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(920, t);
    osc.frequency.exponentialRampToValueAtTime(220, t + 0.045);
    g.gain.setValueAtTime(0.08, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
    osc.connect(g).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.055);
  }

  // Two short telemetry beeps at BINDING
  playBindBeep() {
    if (!this._canPlay('bind', 900)) return;
    const ctx = this._ensureCtx();
    if (!ctx) return;
    [0, 0.12].forEach((offset) => {
      const t = ctx.currentTime + offset;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1180, t);
      g.gain.setValueAtTime(0.06, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
      osc.connect(g).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.075);
    });
  }

  // Rising harmonic tone at BOUND
  playBoundTone() {
    if (!this._canPlay('bound', 900)) return;
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, t);
    osc.frequency.exponentialRampToValueAtTime(1040, t + 0.22);
    g.gain.setValueAtTime(0.08, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
    osc.connect(g).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.27);
  }

  // Soft brushless motor whine on drive launch
  playMotorWhine() {
    if (!this._canPlay('drive', 900)) return;
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, t);
    osc.frequency.exponentialRampToValueAtTime(640, t + 0.35);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(900, t);
    g.gain.setValueAtTime(0.055, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
    osc.connect(filter).connect(g).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.44);
  }

  // Soft sub-hit at NEXUS reveal
  playNexusHit() {
    if (!this._canPlay('nexus', 1000)) return;
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(135, t);
    osc.frequency.exponentialRampToValueAtTime(42, t + 0.35);
    g.gain.setValueAtTime(0.12, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
    osc.connect(g).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.4);
  }

  // Gentle drone hum during flight, fades on landing
  setDroneHum(level) {
    if (!this.enabled || document.hidden || level <= 0.02) {
      this.stopDroneHum();
      return;
    }
    const ctx = this._ensureCtx();
    if (!ctx) return;
    if (!this.droneOsc) {
      this.droneOsc = ctx.createOscillator();
      this.droneGain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 340;
      this.droneOsc.type = 'triangle';
      this.droneOsc.frequency.value = 128;
      this.droneGain.gain.value = 0.001;
      this.droneOsc.connect(filter).connect(this.droneGain).connect(ctx.destination);
      this.droneOsc.start();
    }
    const targetGain = Math.min(0.045, level * 0.045);
    this.droneGain.gain.setTargetAtTime(targetGain, ctx.currentTime, 0.08);
  }

  stopDroneHum() {
    if (this.droneGain && this.ctx) {
      try {
        this.droneGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.06);
      } catch {}
    }
    if (this.droneOsc) {
      const osc = this.droneOsc;
      this.droneOsc = null;
      this.droneGain = null;
      setTimeout(() => {
        try { osc.stop(); } catch {}
      }, 140);
    }
  }

  // Tiny tactile tick on card flip
  playFlipTick() {
    if (!this._canPlay('tick', 100)) return;
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1400, t);
    osc.frequency.exponentialRampToValueAtTime(600, t + 0.022);
    g.gain.setValueAtTime(0.045, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.025);
    osc.connect(g).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.03);
  }
}

export const soundEngine = new SoundEngine();
