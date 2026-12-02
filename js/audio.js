(function () {
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.muted = false;
      this.noiseBuffer = null;
      this.musicTimer = 0;
      this.musicStep = 0;
    }

    init() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.muted ? 0 : 0.7;
        this.master.connect(this.ctx.destination);
        this.noiseBuffer = this._createNoiseBuffer();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }

    setMuted(muted) {
      this.muted = muted;
      if (this.master && this.ctx) {
        this.master.gain.setTargetAtTime(muted ? 0 : 0.7, this.ctx.currentTime, 0.02);
      }
    }

    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }

    _createNoiseBuffer() {
      const length = this.ctx.sampleRate * 0.5;
      const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      return buffer;
    }

    _noise(duration, filterType, freq, q, gainPeak, startTime) {
      if (!this.ctx || !this.noiseBuffer || this.muted) return;
      const now = startTime || this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.setValueAtTime(freq, now);
      if (q) filter.Q.setValueAtTime(q, now);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainPeak, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.master);

      src.start(now);
      src.stop(now + duration + 0.02);
    }

    _tone(type, freqStart, freqEnd, duration, gainPeak, startTime) {
      if (!this.ctx || this.muted) return;
      const now = startTime || this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
      }

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainPeak, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.master);

      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    playFootstep(speedRatio) {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const pitch = 680 + Math.random() * 190 + speedRatio * 120;
      this._noise(0.032, 'bandpass', pitch, 2.2, 0.065, now);
      this._tone('triangle', 115 + Math.random() * 25, 52, 0.045, 0.055, now);
    }

    playJump(isDouble) {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const base = isDouble ? 340 : 210;
      this._tone('sine', base, base * 2.15, 0.14, 0.14, now);
      this._noise(0.11, 'bandpass', isDouble ? 1500 : 950, 1.4, 0.075, now);
    }

    playSlide() {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      this._noise(0.22, 'bandpass', 780, 1.1, 0.11, now);
      this._tone('triangle', 140, 68, 0.16, 0.08, now);
    }

    playSlapSwing() {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      this._noise(0.11, 'bandpass', 1800, 1.6, 0.14, now);
      this._tone('sine', 440, 160, 0.09, 0.08, now);
    }

    playSlapHit(combo) {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      // Sharp crisp smack transient
      this._noise(0.085, 'highpass', 1150, 0.8, 0.42, now);
      this._noise(0.11, 'bandpass', 2400, 1.5, 0.34, now);
      // Punchy body thump
      this._tone('triangle', 210, 58, 0.13, 0.32, now);
      // Paper scatter flutter slightly delayed
      this._noise(0.16, 'bandpass', 3200, 2.0, 0.11, now + 0.045);
      // Heroic accent harmonic
      const bonusFreq = 523.25 * Math.pow(1.06, Math.min(combo, 10));
      this._tone('sine', bonusFreq, bonusFreq * 1.12, 0.14, 0.09, now + 0.02);
    }

    playCollect(tier, combo) {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const semitone = Math.min(combo, 12);
      const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66];
      const base = scale[semitone % scale.length] * (semitone >= 7 ? 1.25 : 1);

      if (tier === 'transcript') {
        this._tone('triangle', 587.33, 587.33, 0.16, 0.18, now);
        this._tone('triangle', 880, 880, 0.18, 0.18, now + 0.07);
        this._tone('sine', 1174.66, 1174.66, 0.32, 0.2, now + 0.14);
      } else if (tier === 'midterm') {
        this._tone('triangle', base, base * 1.02, 0.13, 0.16, now);
        this._tone('sine', base * 1.5, base * 1.52, 0.22, 0.14, now + 0.06);
      } else {
        this._tone('sine', base, base * 1.04, 0.14, 0.13, now);
        this._tone('triangle', base * 2, base * 2, 0.09, 0.05, now + 0.025);
      }
    }

    playHit() {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      // Heavy stamp thud + dissonant alert
      this._tone('sawtooth', 150, 48, 0.28, 0.24, now);
      this._tone('triangle', 95, 38, 0.32, 0.3, now);
      this._noise(0.18, 'lowpass', 650, 1.0, 0.26, now);
    }

    playStageUp() {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const notes = [440, 554.37, 659.25, 880];
      notes.forEach((n, idx) => {
        this._tone('triangle', n, n, 0.22, 0.11, now + idx * 0.075);
      });
    }

    playVictory() {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const fanfare = [
        { f: 523.25, t: 0.0, d: 0.18 },
        { f: 659.25, t: 0.13, d: 0.18 },
        { f: 783.99, t: 0.26, d: 0.22 },
        { f: 1046.5, t: 0.44, d: 0.58 },
        { f: 783.99, t: 0.44, d: 0.58 },
        { f: 523.25, t: 0.44, d: 0.58 }
      ];
      fanfare.forEach((n) => {
        this._tone('triangle', n.f, n.f, n.d, 0.15, now + n.t);
        this._tone('sine', n.f * 2, n.f * 2, n.d * 0.7, 0.04, now + n.t);
      });
    }

    playGameOver() {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      // Stamp slam
      this._noise(0.14, 'lowpass', 520, 1.2, 0.32, now);
      this._tone('sawtooth', 130, 52, 0.32, 0.22, now);
      // Dramatic minor descent
      this._tone('triangle', 349.23, 329.63, 0.26, 0.13, now + 0.18);
      this._tone('triangle', 311.13, 293.66, 0.32, 0.13, now + 0.42);
      this._tone('triangle', 261.63, 220, 0.52, 0.15, now + 0.68);
    }

    updateMusic(dt, intensity, active) {
      if (!active || !this.ctx || this.muted) return;
      const bpm = 112 + intensity * 46;
      const stepDuration = 60 / bpm / 2; // eighth notes
      this.musicTimer += dt;
      if (this.musicTimer < stepDuration) return;
      this.musicTimer -= stepDuration;

      const step = this.musicStep % 16;
      this.musicStep++;

      const now = this.ctx.currentTime;
      // Subtle driving bass pulse (D minor cinematic progression)
      const bassPattern = [
        73.42, 0, 73.42, 0, 87.31, 0, 73.42, 0,
        65.41, 0, 65.41, 0, 82.41, 0, 98.0, 0
      ];
      const note = bassPattern[step];
      if (note > 0) {
        this._tone('triangle', note, note * 0.99, stepDuration * 0.85, 0.045 + intensity * 0.025, now);
      }

      // Soft cinematic pulse percussion
      if (step % 4 === 0) {
        this._tone('sine', 96, 42, 0.08, 0.055 + intensity * 0.03, now);
      }
      if (step % 4 === 2 && intensity > 0.2) {
        this._noise(0.035, 'highpass', 4200, 1.2, 0.02 + intensity * 0.022, now);
      }
      // Subtle suspense arpeggio in late game
      if (intensity > 0.45 && step % 2 === 1) {
        const arp = [293.66, 349.23, 440, 523.25, 440, 349.23, 329.63, 440];
        const f = arp[Math.floor(step / 2) % arp.length];
        this._tone('sine', f, f, 0.09, 0.018 + intensity * 0.016, now);
      }
    }
  }

  window.SoundEngine = SoundEngine;
})();
