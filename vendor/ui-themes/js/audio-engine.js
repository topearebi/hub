// js/audio-engine.js — ui-themes v1.0.0 Procedural Web Audio Synthesizer
// Zero binary assets; scheduled directly on Web Audio's render quantum.

const CUE_ALIASES = {
  ok: 'success',
  err: 'error',
  done: 'complete',
};

const PROFILES = {
  earthy: {
    tap:      { type: 'marimba', f: 392.0, decay: 0.08, gain: 0.12, clickHz: 1600 },
    success:  { type: 'marimba', notes: [523.25, 659.25], step: 0.07, decay: 0.18, gain: 0.14, clickHz: 1500 },
    error:    { type: 'marimba', f: 246.94, fEnd: 196.0, decay: 0.16, gain: 0.14, clickHz: 900 },
    complete: { type: 'marimba', notes: [392.0, 493.88, 587.33, 783.99], step: 0.09, decay: 0.28, gain: 0.16, clickHz: 1400 },
  },
  monograph: {
    tap:      { type: 'click', noiseHz: 2800, q: 2.2, bodyHz: 190, decay: 0.032, gain: 0.18 },
    success:  { type: 'click', noiseHz: 3400, q: 2.5, bodyHz: 420, decay: 0.045, gain: 0.16, bellHz: 1760 },
    error:    { type: 'click', noiseHz: 950,  q: 1.5, bodyHz: 120, decay: 0.060, gain: 0.18 },
    complete: { type: 'bell',  f: 1975.5, ratios: [1, 2.76], decay: 0.55, gain: 0.14 },
  },
  flowery: {
    tap:      { type: 'bell', f: 880.0, ratios: [1, 2.0], decay: 0.09, gain: 0.09 },
    success:  { type: 'bell', notes: [659.25, 987.77], step: 0.06, ratios: [1, 2.0, 3.0], decay: 0.22, gain: 0.10 },
    error:    { type: 'bell', notes: [440.0, 392.0], step: 0.07, ratios: [1, 1.5], decay: 0.16, gain: 0.10 },
    complete: { type: 'bell', notes: [523.25, 659.25, 783.99, 1046.5], step: 0.08, ratios: [1, 2.0], decay: 0.42, gain: 0.11 },
  },
  magic: {
    tap:      { type: 'bell', f: 528.0, ratios: [1, 2.41], decay: 0.14, gain: 0.10 },
    success:  { type: 'bell', notes: [432.0, 648.0], step: 0.08, ratios: [1, 2.41, 3.98], decay: 0.35, gain: 0.11 },
    error:    { type: 'bell', notes: [288.0, 256.0], step: 0.09, ratios: [1, 1.85], decay: 0.22, gain: 0.11 },
    complete: { type: 'bell', notes: [324.0, 432.0, 648.0, 864.0], step: 0.11, ratios: [1, 2.41, 3.98], decay: 0.75, gain: 0.12 },
  },
};

export class ThemeAudioEngine {
  #ctx = null;
  #noiseBuf = null;
  #muted = false;

  setMuted(muted) {
    this.#muted = Boolean(muted);
  }

  isMuted() {
    return this.#muted;
  }

  unlock(sessionType = 'transient') {
    if (typeof navigator !== 'undefined' && 'audioSession' in navigator) {
      try {
        navigator.audioSession.type = sessionType;
      } catch {
        // Unsupported session value or restricted context
      }
    }

    if (!this.#ctx) {
      const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
      if (!AC) return false;

      this.#ctx = new AC({ latencyHint: 'interactive' });
      this.#noiseBuf = this.#buildNoiseBuffer(this.#ctx);

      this.#ctx.addEventListener('statechange', () => {
        if (this.#ctx?.state === 'interrupted') {
          this.#ctx.resume().catch(() => {});
        }
      });
    }

    if (this.#ctx.state !== 'running') {
      this.#ctx.resume().catch(() => {});
    }
    return true;
  }

  play(profileId, cueName) {
    if (this.#muted || !this.#ctx) return;

    if (this.#ctx.state === 'suspended' || this.#ctx.state === 'interrupted') {
      this.#ctx.resume().then(() => this.play(profileId, cueName)).catch(() => {});
      return;
    }

    const canonicalCue = CUE_ALIASES[cueName] || cueName;
    const spec = PROFILES[profileId]?.[canonicalCue];
    if (!spec) return;

    const t0 = this.#ctx.currentTime + 0.002;
    const jitter = 0.98 + Math.random() * 0.04;
    const notes = spec.notes || [spec.f || spec.bodyHz];

    notes.forEach((freq, i) => {
      const t = t0 + i * (spec.step || 0);
      if (spec.type === 'marimba') this.#voiceMarimba(t, freq * jitter, spec);
      else if (spec.type === 'click') this.#voiceClick(t, freq * jitter, spec);
      else this.#voiceBell(t, freq * jitter, spec);
    });
  }

  #buildNoiseBuffer(ctx) {
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.05), ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buf;
  }

  #voiceMarimba(t, freq, s) {
    const osc = this.#ctx.createOscillator();
    const g = this.#ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);
    if (s.fEnd) osc.frequency.exponentialRampToValueAtTime(s.fEnd, t + s.decay * 0.5);

    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(s.gain, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + s.decay);

    osc.connect(g).connect(this.#ctx.destination);
    osc.start(t);
    osc.stop(t + s.decay + 0.01);

    this.#noiseBurst(t, s.clickHz, 3.0, 0.012, s.gain * 0.35);
  }

  #voiceClick(t, bodyHz, s) {
    this.#noiseBurst(t, s.noiseHz, s.q, s.decay, s.gain);

    const osc = this.#ctx.createOscillator();
    const g = this.#ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(bodyHz, t);
    osc.frequency.exponentialRampToValueAtTime(bodyHz * 0.45, t + s.decay);

    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(s.gain * 0.5, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + s.decay);

    osc.connect(g).connect(this.#ctx.destination);
    osc.start(t);
    osc.stop(t + s.decay + 0.01);

    if (s.bellHz) {
      this.#voiceBell(t + 0.01, s.bellHz, { ratios: [1, 2.7], decay: 0.14, gain: 0.06 });
    }
  }

  #voiceBell(t, freq, s) {
    s.ratios.forEach((ratio, idx) => {
      const osc = this.#ctx.createOscillator();
      const g = this.#ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * ratio, t);

      const partialGain = s.gain / Math.pow(idx + 1, 1.4);
      const partialDecay = s.decay / (idx * 0.7 + 1);

      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(partialGain, t + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, t + partialDecay);

      osc.connect(g).connect(this.#ctx.destination);
      osc.start(t);
      osc.stop(t + partialDecay + 0.01);
    });
  }

  #noiseBurst(t, hz, q, dur, gain) {
    const src = this.#ctx.createBufferSource();
    src.buffer = this.#noiseBuf;

    const filter = this.#ctx.createBiquadFilter();
    const g = this.#ctx.createGain();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(hz, t);
    filter.Q.setValueAtTime(q, t);

    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    src.connect(filter).connect(g).connect(this.#ctx.destination);
    src.start(t);
    src.stop(t + dur + 0.005);
  }
}
