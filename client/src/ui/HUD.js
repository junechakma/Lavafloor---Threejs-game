// HUD.js — in-game heads-up display helpers

export class HUD {
  constructor() {
    this.el         = document.getElementById('hud');
    this.players    = document.getElementById('hud-players');
    this.ping       = document.getElementById('hud-ping');
    this.phaseText  = document.getElementById('phase-text');
    this.countdown  = document.getElementById('countdown-text');
  }

  show() { this.el.classList.add('visible'); }
  hide() { this.el.classList.remove('visible'); }

  setPlayers(alive) {
    this.players.textContent = `Players alive: ${alive}`;
  }

  setPing(ms) {
    this.ping.textContent = `Ping: ${ms}ms`;
  }

  setPhase(text) {
    this.phaseText.textContent = text;
  }

  setCountdown(value) {
    this.countdown.textContent = value ?? '';
  }

  clearCenter() {
    this.phaseText.textContent = '';
    this.countdown.textContent = '';
  }
}
