// Interpolation.js — position smoothing utilities

/**
 * Linear interpolation between two values.
 * @param {number} a  start value
 * @param {number} b  end value
 * @param {number} t  factor 0–1
 */
export function lerp(a, b, t) {
  return a + (b - a) * t;
}

/**
 * Clamp a number between min and max.
 */
export function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

/**
 * Buffer-based position interpolator.
 * Keeps the last N snapshots with timestamps and renders
 * at (now - bufferMs) to smooth network jitter.
 */
export class PositionBuffer {
  /**
   * @param {number} bufferMs  render delay in ms (default 100)
   * @param {number} maxItems  max snapshots to keep (default 6)
   */
  constructor(bufferMs = 100, maxItems = 6) {
    this.bufferMs = bufferMs;
    this.maxItems = maxItems;
    /** @type {{ t: number, x: number, y: number, z: number }[]} */
    this.buffer = [];
  }

  push(x, y, z) {
    this.buffer.push({ t: Date.now(), x, y, z });
    if (this.buffer.length > this.maxItems) this.buffer.shift();
  }

  /** Returns interpolated { x, y, z } at render time, or null if no data. */
  sample() {
    const renderTime = Date.now() - this.bufferMs;
    const buf = this.buffer;

    if (buf.length === 0) return null;
    if (buf.length === 1) return { x: buf[0].x, y: buf[0].y, z: buf[0].z };

    // Find the two snapshots that straddle renderTime
    for (let i = 1; i < buf.length; i++) {
      if (buf[i].t >= renderTime) {
        const a = buf[i - 1];
        const b = buf[i];
        const span = b.t - a.t || 1;
        const t = clamp((renderTime - a.t) / span, 0, 1);
        return {
          x: lerp(a.x, b.x, t),
          y: lerp(a.y, b.y, t),
          z: lerp(a.z, b.z, t),
        };
      }
    }

    // renderTime is ahead of all snapshots — use latest
    const last = buf[buf.length - 1];
    return { x: last.x, y: last.y, z: last.z };
  }
}
