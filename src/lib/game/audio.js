// Musique d'ambiance du jeu + effets d'interface.
const MUSIC_URL =
  "https://base44.app/api/apps/6b2024d1d86c56577bb80fd2/files/mp/public/6b2024d1d86c56577bb80fd2/25a75a5f604e6351effe8e048eab03fc_musique.mp3";

class AudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.enabled = true;
    this.music = null;
  }

  // Musique fournie par le créateur : boucle pendant les enquêtes.
  startMusic() {
    if (typeof window === "undefined" || !this.enabled) return;
    if (!this.music) {
      this.music = new window.Audio(MUSIC_URL);
      this.music.loop = true;
      this.music.preload = "auto";
      this.music.volume = 0.5;
    }
    const played = this.music.play();
    if (played && played.catch) played.catch(() => {});
  }

  ensure() {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.build();
    }
    if (this.ctx.state === "suspended") this.ctx.resume();
    this.startMusic();
    return this.ctx;
  }

  build() {
    const ctx = this.ctx;
    const master = ctx.createGain();
    master.gain.value = this.enabled ? 0.28 : 0;
    master.connect(ctx.destination);
    this.master = master;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 760;
    filter.Q.value = 0.8;
    filter.connect(master);

    // Nappe d'ambiance : accord mineur tenu, très doux.
    [110, 164.81, 220, 329.63].forEach((freq, index) => {
      const osc = ctx.createOscillator();
      osc.type = index % 2 === 0 ? "sine" : "triangle";
      osc.frequency.value = freq;
      osc.detune.value = index * 4 - 6;
      const gain = ctx.createGain();
      gain.gain.value = 0.028 / (index * 0.7 + 1);
      osc.connect(gain);
      gain.connect(filter);
      osc.start();
    });

    // Respiration lente du filtre.
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.06;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 240;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();
  }

  setEnabled(value) {
    this.enabled = value;
    if (this.music) {
      if (value) this.startMusic();
      else this.music.pause();
    }
    if (!this.ctx || !this.master) return;
    this.master.gain.setTargetAtTime(value ? 0.28 : 0, this.ctx.currentTime, 0.15);
  }

  tone(freq, duration, type = "sine", volume = 0.16, delay = 0) {
    const ctx = this.ensure();
    if (!ctx || !this.enabled) return;
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.05);
  }

  sfx(kind) {
    if (!this.enabled) return;
    switch (kind) {
      case "click":
        this.tone(520, 0.09, "triangle", 0.1);
        break;
      case "clue":
        this.tone(660, 0.14, "sine", 0.13);
        this.tone(880, 0.22, "sine", 0.1, 0.1);
        break;
      case "success":
        this.tone(523.25, 0.18, "sine", 0.12);
        this.tone(659.25, 0.18, "sine", 0.12, 0.12);
        this.tone(783.99, 0.34, "sine", 0.12, 0.24);
        break;
      case "error":
        this.tone(180, 0.26, "sawtooth", 0.07);
        this.tone(140, 0.32, "sawtooth", 0.06, 0.08);
        break;
      case "found":
        this.tone(392, 0.2, "triangle", 0.14);
        this.tone(587.33, 0.26, "triangle", 0.12, 0.14);
        this.tone(784, 0.4, "triangle", 0.1, 0.28);
        break;
      default:
        this.tone(440, 0.08, "sine", 0.08);
    }
  }
}

export const audio = new AudioEngine();