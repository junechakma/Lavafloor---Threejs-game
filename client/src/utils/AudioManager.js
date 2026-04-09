// AudioManager.js — lightweight sound effect manager
// Expects small .ogg files in /sounds/

const BASE = '/sounds/';

export class AudioManager {
  constructor() {
    this._ctx = null;
    this._buffers = {};
    this._muted = false;
  }

  /** Call once on first user gesture to unlock AudioContext. */
  init() {
    if (this._ctx) return;
    this._ctx = new (window.AudioContext || window.webkitAudioContext)();
  }

  /** Preload a sound by name (without extension). */
  async load(name) {
    if (!this._ctx || this._buffers[name]) return;
    try {
      const res = await fetch(`${BASE}${name}.ogg`);
      const buf = await res.arrayBuffer();
      this._buffers[name] = await this._ctx.decodeAudioData(buf);
    } catch {
      // Missing sound file — fail silently
    }
  }

  /** Play a preloaded sound. */
  play(name, volume = 1) {
    if (this._muted || !this._ctx || !this._buffers[name]) return;
    const src = this._ctx.createBufferSource();
    src.buffer = this._buffers[name];
    const gain = this._ctx.createGain();
    gain.gain.value = volume;
    src.connect(gain).connect(this._ctx.destination);
    src.start(0);
  }

  toggleMute() { this._muted = !this._muted; }
  get muted() { return this._muted; }
}
