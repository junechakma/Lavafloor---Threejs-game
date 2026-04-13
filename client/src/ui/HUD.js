// HUD.js — in-game heads-up display helpers

export class HUD {
  constructor() {
    this.el          = document.getElementById('hud');
    this.phaseText   = document.getElementById('phase-text');
    this.countdown   = document.getElementById('countdown-text');
    this.scoreEl     = document.getElementById('hud-score');
    this.remainingEl = document.getElementById('hud-remaining');
    this.levelEl     = document.getElementById('hud-level');
    this.timerEl     = document.getElementById('hud-timer');
    this.playersEl   = document.getElementById('hud-players');
    this.livesRow    = document.getElementById('hud-lives-row');

    this._timerInterval = null;
    this._elapsed = 0;
  }

  show() { this.el.classList.add('visible'); }
  hide() { this.el.classList.remove('visible'); }

  /** Number of alive players — updates "Players Remaining" and heart row */
  setPlayers(alive) {
    this.remainingEl.textContent = alive;
    this._updateHearts(alive);
  }

  /** No-op kept for API compatibility */
  setPing(_ms) {}

  setPhase(text) {
    this.phaseText.textContent = text;
  }

  setCountdown(value) {
    this.countdown.textContent = value ?? '';
  }

  clearCenter() {
    this.phaseText.textContent  = '';
    this.countdown.textContent  = '';
  }

  setScore(score) {
    this.scoreEl.textContent = Number(score).toLocaleString();
  }

  setLevel(level) {
    this.levelEl.textContent = level;
  }

  /** Format seconds as MM:SS */
  setTimer(totalSeconds) {
    const s = Math.max(0, Math.floor(totalSeconds));
    const m = Math.floor(s / 60).toString().padStart(2, '0');
    const sec = (s % 60).toString().padStart(2, '0');
    this.timerEl.textContent = `${m}:${sec}`;
  }

  /**
   * Render per-player health bars.
   * @param {Array<{id: string, name: string, color: string, hp: number, maxHp: number}>} list
   */
  updatePlayerBars(list) {
    this.playersEl.innerHTML = '';
    list.forEach((p, i) => {
      const row = document.createElement('div');
      row.className = 'player-row';

      const label = document.createElement('span');
      label.className = 'player-label';
      label.textContent = `P${i + 1}`;

      const barBg = document.createElement('div');
      barBg.className = 'health-bar-bg';

      const fill = document.createElement('div');
      fill.className = 'health-bar-fill';
      const pct = p.maxHp > 0 ? Math.max(0, Math.min(100, (p.hp / p.maxHp) * 100)) : 0;
      fill.style.width = pct + '%';
      fill.style.background = p.color || '#4CAF50';

      barBg.appendChild(fill);
      row.appendChild(label);
      row.appendChild(barBg);
      this.playersEl.appendChild(row);
    });
  }

  // ── private ──────────────────────────────────────────────────

  _updateHearts(alive) {
    const hearts = this.livesRow.querySelectorAll('.heart');
    hearts.forEach((h, i) => {
      h.classList.toggle('alive', i < alive);
      h.classList.toggle('dead',  i >= alive);
    });
  }
}
