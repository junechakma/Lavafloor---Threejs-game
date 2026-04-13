// GameRoom.js — authoritative game loop: tiles, lava, death, win

import { v4 as uuid } from 'uuid';
import { ServerPlayer } from './Player.js';
import { MSG } from './Protocol.js';

const GRID = 12;
const TILE_COUNT = GRID * GRID;
const TILE_SIZE = 2;
const TICK_MS = 50;           // 20 ticks/s
const MIN_PLAYERS = 2;        // start game when this many join
const COUNTDOWN_S = 3;
const CRACK_TIMER_MIN = 4;    // seconds
const CRACK_TIMER_MAX = 10;
const ROCK_COUNT = 4;
const LAVA_START_Y = -12;
const LAVA_SLOW_SPEED = 0.3;  // units/s first 60s
const LAVA_FAST_SPEED = 0.8;  // units/s after 60s
const PANIC_TIME = 60;        // seconds into game when lava speeds up

export class GameRoom {
  constructor(id, onEmpty) {
    this.id = id;
    this.onEmpty = onEmpty;

    /** @type {'waiting'|'countdown'|'playing'|'finished'} */
    this.phase = 'waiting';

    /** @type {Map<string, ServerPlayer>} */
    this.players = new Map();
    /** @type {Map<string, WebSocket>} */
    this.sockets = new Map();

    this.tiles = [];
    this.lavaY = LAVA_START_Y;
    this.gameTime = 0;

    this._tickInterval = null;
    this._countdownValue = COUNTDOWN_S;
    this._countdownInterval = null;
    this._waitingInterval = null;

    this._startWaiting();
  }

  get playerCount() { return this.players.size; }
  isEmpty() { return this.players.size === 0; }

  // ── Public API ──────────────────────────────────────────────────────────────

  addPlayer(ws, name, character) {
    const id = uuid();
    const player = new ServerPlayer(id, name, character);
    this.players.set(id, player);
    this.sockets.set(id, ws);

    // Send current room state to new player
    this._send(id, {
      type: MSG.S_JOINED,
      playerId: id,
      roomId: this.id,
      tiles: this.tiles,
      lavaY: this.lavaY,
      phase: this.phase,
    });

    // Broadcast updated waiting status
    if (this.phase === 'waiting') {
      this._broadcastWaiting();
      if (this.playerCount >= MIN_PLAYERS) {
        this._startCountdown();
      }
    }

    console.log(`[room ${this.id}] player joined: ${name} (${id})`);
    return id;
  }

  removePlayer(id) {
    this.players.delete(id);
    this.sockets.delete(id);
    console.log(`[room ${this.id}] player left: ${id}`);

    if (this.phase === 'playing') {
      this._checkWinCondition();
    } else if (this.phase === 'waiting' || this.phase === 'countdown') {
      if (this.playerCount < MIN_PLAYERS) {
        this._cancelCountdown();
        this._broadcastWaiting();
      }
    }

    if (this.isEmpty() && this.onEmpty) this.onEmpty();
  }

  handleMessage(playerId, msg) {
    const player = this.players.get(playerId);
    if (!player) return;

    if (msg.type === MSG.C_INPUT && this.phase === 'playing') {
      player.x = msg.x ?? player.x;
      player.y = msg.y ?? player.y;
      player.z = msg.z ?? player.z;
    }

    if (msg.type === MSG.C_PING) {
      this._send(playerId, { type: MSG.S_PONG, t: msg.t });
    }
  }

  destroy() {
    clearInterval(this._tickInterval);
    clearInterval(this._countdownInterval);
    clearInterval(this._waitingInterval);
  }

  // ── Phases ──────────────────────────────────────────────────────────────────

  _startWaiting() {
    this._buildTiles();
    this._broadcastWaiting();
  }

  _startCountdown() {
    if (this.phase === 'countdown') return;
    this.phase = 'countdown';
    this._countdownValue = COUNTDOWN_S;
    clearInterval(this._countdownInterval);

    this._countdownInterval = setInterval(() => {
      this._broadcastAll({
        type: MSG.S_WAITING,
        count: this.playerCount,
        needed: MIN_PLAYERS,
        countdown: this._countdownValue,
      });

      this._countdownValue--;
      if (this._countdownValue < 0) {
        clearInterval(this._countdownInterval);
        this._startGame();
      }
    }, 1000);
  }

  _cancelCountdown() {
    if (this.phase !== 'countdown') return;
    clearInterval(this._countdownInterval);
    this.phase = 'waiting';
  }

  _startGame() {
    this._buildTiles();
    this.lavaY = LAVA_START_Y;
    this.gameTime = 0;

    // Respawn all players
    const spawns = this._makeSpawnPoints();
    let i = 0;
    for (const player of this.players.values()) {
      player.alive = true;
      const sp = spawns[i++ % spawns.length];
      player.x = sp.x; player.y = 1.5; player.z = sp.z;
    }

    this.phase = 'playing';

    this._broadcastAll({
      type: MSG.S_GAME_START,
      tiles: this.tiles,
    });

    clearInterval(this._tickInterval);
    this._tickInterval = setInterval(() => this._tick(), TICK_MS);
  }

  _finishGame(winnerId) {
    this.phase = 'finished';
    clearInterval(this._tickInterval);

    const winner = this.players.get(winnerId);
    this._broadcastAll({
      type: MSG.S_GAME_WIN,
      winnerId,
      winnerName: winner ? winner.name : 'Unknown',
    });

    // Auto-restart after 4 seconds
    setTimeout(() => {
      this.phase = 'waiting';
      this._buildTiles();
      this.lavaY = LAVA_START_Y;
      this._broadcastWaiting();
      if (this.playerCount >= MIN_PLAYERS) this._startCountdown();
    }, 4000);
  }

  // ── Game tick ───────────────────────────────────────────────────────────────

  _tick() {
    const dt = TICK_MS / 1000;
    this.gameTime += dt;

    this._updateTiles(dt);
    this._updateLava(dt);
    this._checkDeaths();
    this._broadcastState();
  }

  _updateTiles(dt) {
    for (const tile of this.tiles) {
      if (tile.rock || tile.fallen) continue;
      tile.timer -= dt;
      // Broadcast crack state every ~0.5s (every 10 ticks)
      const prevHealth = tile.health;
      tile.health = Math.max(0, tile.timer / tile.maxTimer);

      if (Math.abs(prevHealth - tile.health) > 0.05) {
        this._broadcastAll({ type: MSG.S_TILE_CRACK, id: tile.id, health: tile.health });
      }

      if (tile.timer <= 0) {
        tile.fallen = true;
        this._broadcastAll({ type: MSG.S_TILE_FALL, id: tile.id });
      }
    }
  }

  _updateLava(dt) {
    const speed = this.gameTime > PANIC_TIME ? LAVA_FAST_SPEED : LAVA_SLOW_SPEED;
    this.lavaY += speed * dt;
  }

  _checkDeaths() {
    for (const player of this.players.values()) {
      if (!player.alive) continue;
      if (player.y <= this.lavaY + 0.3) {
        player.alive = false;
        this._broadcastAll({ type: MSG.S_PLAYER_DIED, playerId: player.id });
      }
    }
    this._checkWinCondition();
  }

  _checkWinCondition() {
    const alive = [...this.players.values()].filter(p => p.alive);
    if (this.phase === 'playing' && alive.length <= 1) {
      const winner = alive[0];
      this._finishGame(winner ? winner.id : null);
    }
  }

  _broadcastState() {
    const players = [...this.players.values()].map(p => ({
      id: p.id, name: p.name, character: p.character,
      x: p.x, y: p.y, z: p.z, alive: p.alive,
    }));
    this._broadcastAll({ type: MSG.S_ROOM_STATE, players, lavaY: this.lavaY });
  }

  _broadcastWaiting() {
    this._broadcastAll({
      type: MSG.S_WAITING,
      count: this.playerCount,
      needed: MIN_PLAYERS,
    });
  }

  // ── Tile setup ──────────────────────────────────────────────────────────────

  _buildTiles() {
    this.tiles = [];

    // Pick rock positions (non-adjacent)
    const rockIds = new Set();
    while (rockIds.size < ROCK_COUNT) {
      const id = Math.floor(Math.random() * TILE_COUNT);
      const col = id % GRID;
      const row = Math.floor(id / GRID);
      // Keep away from edges so they're useful
      if (col > 1 && col < GRID - 2 && row > 1 && row < GRID - 2) {
        rockIds.add(id);
      }
    }

    for (let i = 0; i < TILE_COUNT; i++) {
      const isRock = rockIds.has(i);
      const maxTimer = isRock ? Infinity :
        CRACK_TIMER_MIN + Math.random() * (CRACK_TIMER_MAX - CRACK_TIMER_MIN);
      this.tiles.push({
        id: i,
        rock: isRock,
        fallen: false,
        health: 1,
        timer: maxTimer,
        maxTimer,
      });
    }
  }

  _makeSpawnPoints() {
    const half = (GRID / 2 - 1) * TILE_SIZE;
    return [
      { x: -half, z: -half },
      { x:  half, z: -half },
      { x: -half, z:  half },
      { x:  half, z:  half },
      { x:     0, z: -half },
      { x:     0, z:  half },
      { x: -half, z:     0 },
      { x:  half, z:     0 },
    ];
  }

  // ── Helpers ─────────────────────────────────────────────────────────────────

  _send(playerId, msg) {
    const ws = this.sockets.get(playerId);
    if (ws && ws.readyState === 1 /* OPEN */) {
      ws.send(JSON.stringify(msg));
    }
  }

  _broadcastAll(msg) {
    const raw = JSON.stringify(msg);
    for (const ws of this.sockets.values()) {
      if (ws.readyState === 1) ws.send(raw);
    }
  }
}
