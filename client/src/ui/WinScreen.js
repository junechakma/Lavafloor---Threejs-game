// WinScreen.js — win / lose overlay + death banner

export class WinScreen {
  constructor() {
    this.overlay      = document.getElementById('overlay');
    this.overlayTitle = document.getElementById('overlay-title');
    this.overlaySub   = document.getElementById('overlay-sub');
    this.deathBanner  = document.getElementById('death-banner');
  }

  showWin(winnerName, isLocalPlayer) {
    if (isLocalPlayer) {
      this._showOverlay('YOU WIN! 🏆', 'Next round starting soon…', '#F2A623');
    } else {
      this._showOverlay(`${winnerName} wins!`, 'Next round starting soon…', '#9C9890');
    }
  }

  showWaiting(count, needed) {
    this._showOverlay(
      `Waiting for players… ${count}/${Math.max(count, needed)}`,
      'Game starts when 3+ players join.',
      '#9C9890'
    );
  }

  hide() {
    this.overlay.classList.remove('visible');
  }

  showDeathBanner() {
    this.deathBanner.classList.add('show');
    setTimeout(() => this.deathBanner.classList.remove('show'), 3000);
  }

  _showOverlay(title, sub, color) {
    this.overlayTitle.textContent = title;
    this.overlayTitle.style.color = color || '#F5F3EF';
    this.overlaySub.textContent = sub;
    this.overlay.classList.add('visible');
  }
}
