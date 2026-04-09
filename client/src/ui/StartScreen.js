// StartScreen.js — name input + color picker

const COLORS = [
  '#E24B4A', '#378ADD', '#639922', '#7F77DD',
  '#D4537E', '#1D9E75', '#EF9F27', '#E8E4DC',
];

export class StartScreen {
  /**
   * @param {(name: string, color: string) => void} onPlay
   */
  constructor(onPlay) {
    this.el         = document.getElementById('start-screen');
    this.nameInput  = document.getElementById('name-input');
    this.colorRow   = document.getElementById('color-row');
    this.playBtn    = document.getElementById('play-btn');
    this.selectedColor = COLORS[0];

    this._buildColorPicker();

    // Pre-fill name from portal URL param
    const urlParams = new URLSearchParams(window.location.search);
    const portalName = urlParams.get('username');
    if (portalName) this.nameInput.value = portalName;

    this.playBtn.addEventListener('click', () => this._submit(onPlay));
    this.nameInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') this._submit(onPlay);
    });

    // Auto-join when arriving from a portal
    if (urlParams.get('portal')) {
      setTimeout(() => this._submit(onPlay), 300);
    }
  }

  _buildColorPicker() {
    COLORS.forEach((c) => {
      const btn = document.createElement('button');
      btn.className = 'color-btn' + (c === this.selectedColor ? ' selected' : '');
      btn.style.background = c;
      btn.onclick = () => {
        document.querySelectorAll('.color-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        this.selectedColor = c;
      };
      this.colorRow.appendChild(btn);
    });
  }

  _submit(onPlay) {
    const name = this.nameInput.value.trim() || 'Player';
    this.hide();
    onPlay(name, this.selectedColor);
  }

  hide() { this.el.style.display = 'none'; }
  show() { this.el.style.display = ''; }
}
