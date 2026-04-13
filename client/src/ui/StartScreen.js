// StartScreen.js — name input + character picker

import { CHARACTERS } from '../game/CharacterMeta.js';

export class StartScreen {
  /**
   * @param {(name: string, character: string) => void} onPlay
   */
  constructor(onPlay) {
    this.el               = document.getElementById('start-screen');
    this.nameInput        = document.getElementById('name-input');
    this.charGrid         = document.getElementById('char-grid');
    this.playBtn          = document.getElementById('play-btn');
    this.selectedCharacter = CHARACTERS[0].id; // 'dragon' by default

    this._buildCharacterPicker();

    // Pre-fill name from portal URL param
    const urlParams  = new URLSearchParams(window.location.search);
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

  _buildCharacterPicker() {
    CHARACTERS.forEach((char) => {
      const btn = document.createElement('button');
      btn.className = 'char-btn' + (char.id === this.selectedCharacter ? ' selected' : '');
      btn.dataset.id = char.id;
      btn.style.setProperty('--char-color', char.color);

      const emojiEl = document.createElement('span');
      emojiEl.className = 'char-emoji';
      emojiEl.textContent = char.emoji;

      const nameEl = document.createElement('span');
      nameEl.className = 'char-name';
      nameEl.textContent = char.label;

      btn.append(emojiEl, nameEl);
      btn.onclick = () => {
        document.querySelectorAll('.char-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        this.selectedCharacter = char.id;
      };
      this.charGrid.appendChild(btn);
    });
  }

  _submit(onPlay) {
    const name = this.nameInput.value.trim() || 'Player';
    this.hide();
    onPlay(name, this.selectedCharacter);
  }

  hide() { this.el.style.display = 'none'; }
  show() { this.el.style.display = ''; }
}
