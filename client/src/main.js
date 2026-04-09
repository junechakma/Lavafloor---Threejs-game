// main.js — entry point, wires everything together

import * as THREE from 'three';
import { createScene } from './game/Scene.js';
import { Floor } from './game/Floor.js';
import { Lava } from './game/Lava.js';
import { LocalPlayer } from './game/Player.js';
import { RemotePlayer } from './game/RemotePlayer.js';
import { Particles } from './game/Particles.js';
import { PortalSystem } from './game/Portal.js';
import { SocketClient } from './net/SocketClient.js';
import { MSG } from './net/Protocol.js';

// ── Config ────────────────────────────────────────────────────────────────────
const SERVER_URL = import.meta.env.VITE_SERVER_URL || 'ws://localhost:3001';

const COLORS = [
  '#E24B4A', '#378ADD', '#639922', '#7F77DD',
  '#D4537E', '#1D9E75', '#EF9F27', '#E8E4DC',
];

// ── UI refs ───────────────────────────────────────────────────────────────────
const startScreen   = document.getElementById('start-screen');
const hud           = document.getElementById('hud');
const overlay       = document.getElementById('overlay');
const overlayTitle  = document.getElementById('overlay-title');
const overlaySub    = document.getElementById('overlay-sub');
const deathBanner   = document.getElementById('death-banner');
const hudPlayers    = document.getElementById('hud-players');
const hudPing       = document.getElementById('hud-ping');
const phaseText     = document.getElementById('phase-text');
const countdownText = document.getElementById('countdown-text');
const playBtn       = document.getElementById('play-btn');
const nameInput     = document.getElementById('name-input');
const colorRow      = document.getElementById('color-row');

// ── Color picker ──────────────────────────────────────────────────────────────
let selectedColor = COLORS[0];
COLORS.forEach((c) => {
  const btn = document.createElement('button');
  btn.className = 'color-btn' + (c === selectedColor ? ' selected' : '');
  btn.style.background = c;
  btn.onclick = () => {
    document.querySelectorAll('.color-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    selectedColor = c;
  };
  colorRow.appendChild(btn);
});

// Auto-fill name from portal params
const urlParams = new URLSearchParams(window.location.search);
const portalName = urlParams.get('username');
if (portalName) nameInput.value = portalName;

// ── Game state ────────────────────────────────────────────────────────────────
let scene, camera, renderer, lavaLight;
let floor, lava, localPlayer, particles, portalSystem;
let socket;
let myId = null;
let remotePlayers = new Map();
let gamePhase = 'waiting';
let clock = new THREE.Clock();
let gameStarted = false;

// ── Input ─────────────────────────────────────────────────────────────────────
const keys = {};
const input = { w: false, a: false, s: false, d: false, jump: false };

document.addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (e.code === 'Space') { input.jump = true; e.preventDefault(); }
});
document.addEventListener('keyup', (e) => { keys[e.code] = false; });

function syncInput() {
  input.w = keys['KeyW'] || keys['ArrowUp'];
  input.a = keys['KeyA'] || keys['ArrowLeft'];
  input.s = keys['KeyS'] || keys['ArrowDown'];
  input.d = keys['KeyD'] || keys['ArrowRight'];
}

// ── Mobile joystick ───────────────────────────────────────────────────────────
const joystickZone = document.getElementById('joystick-zone');
const joystickKnob = document.getElementById('joystick-knob');
const jumpBtn      = document.getElementById('jump-btn');
let joystickActive = false;
let joystickOrigin = { x: 0, y: 0 };

joystickZone.addEventListener('touchstart', (e) => {
  const t = e.changedTouches[0];
  joystickOrigin = { x: t.clientX, y: t.clientY };
  joystickActive = true;
  e.preventDefault();
}, { passive: false });

joystickZone.addEventListener('touchmove', (e) => {
  if (!joystickActive) return;
  const t = e.changedTouches[0];
  const dx = t.clientX - joystickOrigin.x;
  const dy = t.clientY - joystickOrigin.y;
  const dist = Math.min(40, Math.hypot(dx, dy));
  const angle = Math.atan2(dy, dx);
  const kx = Math.cos(angle) * dist;
  const ky = Math.sin(angle) * dist;
  joystickKnob.style.transform = `translate(calc(-50% + ${kx}px), calc(-50% + ${ky}px))`;
  // Map joystick to WASD
  const deadzone = 0.3;
  const nx = dx / 40; const ny = dy / 40;
  input.a = nx < -deadzone;
  input.d = nx >  deadzone;
  input.w = ny < -deadzone;
  input.s = ny >  deadzone;
  e.preventDefault();
}, { passive: false });

joystickZone.addEventListener('touchend', () => {
  joystickActive = false;
  joystickKnob.style.transform = 'translate(-50%, -50%)';
  input.w = input.a = input.s = input.d = false;
});

jumpBtn.addEventListener('touchstart', (e) => { input.jump = true; e.preventDefault(); }, { passive: false });

// ── Play button ───────────────────────────────────────────────────────────────
playBtn.addEventListener('click', startGame);
nameInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') startGame(); });

// Auto-join if coming from portal
if (urlParams.get('portal')) {
  setTimeout(startGame, 300);
}

async function startGame() {
  const name = nameInput.value.trim() || 'Player';
  startScreen.style.display = 'none';
  hud.classList.add('visible');

  // Init ThreeJS
  const s = createScene();
  scene = s.scene; camera = s.camera; renderer = s.renderer; lavaLight = s.lavaLight;

  floor = new Floor(scene);
  lava = new Lava(scene);
  particles = new Particles(scene);
  portalSystem = new PortalSystem(scene, name, selectedColor);

  // Connect to server
  socket = new SocketClient(SERVER_URL);
  setupSocketHandlers(name);

  try {
    await socket.connect();
    socket.send({ type: MSG.C_JOIN, name, color: selectedColor });
  } catch (err) {
    phaseText.textContent = 'Connection failed. Is the server running?';
  }

  // Start render loop
  gameStarted = true;
  animate();
}

// ── Socket handlers ───────────────────────────────────────────────────────────
function setupSocketHandlers(name) {
  socket.on(MSG.S_JOINED, (data) => {
    myId = data.playerId;
    floor.build(data.tiles);
    lava.setTargetY(data.lavaY);
    gamePhase = data.phase;
    updatePhaseUI(data.phase);

    // Create local player
    localPlayer = new LocalPlayer(scene, selectedColor, name);
  });

  socket.on(MSG.S_WAITING, (data) => {
    gamePhase = 'waiting';
    if (data.countdown !== undefined) {
      phaseText.textContent = '';
      countdownText.textContent = data.countdown;
    } else {
      countdownText.textContent = '';
      phaseText.textContent = `Waiting for players… ${data.count}/${Math.max(data.count, data.needed)}`;
    }
  });

  socket.on(MSG.S_GAME_START, (data) => {
    gamePhase = 'playing';
    countdownText.textContent = '';
    phaseText.textContent = '';
    floor.build(data.tiles);
    lava.setTargetY(-12);
    hideOverlay();
    // Restore player if they were dead
    if (localPlayer) localPlayer.alive = true;
  });

  socket.on(MSG.S_ROOM_STATE, (data) => {
    if (!myId) return;
    lava.setTargetY(data.lavaY);
    lavaLight.position.y = data.lavaY + 1;

    let aliveCount = 0;
    for (const p of data.players) {
      if (p.alive) aliveCount++;
      if (p.id === myId) continue; // skip self

      if (!remotePlayers.has(p.id)) {
        const rp = new RemotePlayer(scene, p.id, p.name, p.color);
        remotePlayers.set(p.id, rp);
      }
      const rp = remotePlayers.get(p.id);
      if (p.alive) {
        rp.setTarget(p.x, p.y, p.z);
      }
    }
    hudPlayers.textContent = `Players alive: ${aliveCount}`;
    hudPing.textContent = `Ping: ${socket.latency}ms`;
  });

  socket.on(MSG.S_TILE_CRACK, (data) => {
    floor.crackTile(data.id, data.health);
  });

  socket.on(MSG.S_TILE_FALL, (data) => {
    floor.fallTile(data.id);
  });

  socket.on(MSG.S_PLAYER_DIED, (data) => {
    if (data.playerId === myId) {
      if (localPlayer) localPlayer.alive = false;
      showDeathBanner();
    } else {
      const rp = remotePlayers.get(data.playerId);
      if (rp) {
        particles.deathBurst(rp.mesh.position.x, rp.mesh.position.y, rp.mesh.position.z);
        rp.die(scene);
        remotePlayers.delete(data.playerId);
      }
    }
  });

  socket.on(MSG.S_GAME_WIN, (data) => {
    gamePhase = 'finished';
    if (data.winnerId === myId) {
      showOverlay('YOU WIN! 🏆', 'Next round starting soon…', '#F2A623');
    } else {
      showOverlay(`${data.winnerName} wins!`, 'Next round starting soon…', '#9C9890');
    }
  });

  socket.on('_close', () => {
    phaseText.textContent = 'Disconnected. Refresh to reconnect.';
  });
}

// ── Animate loop ──────────────────────────────────────────────────────────────
let sendInputTimer = 0;

function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.05);
  const time = clock.getElapsedTime();

  // Sync keyboard to input
  syncInput();

  // Update local player
  if (localPlayer && gamePhase === 'playing') {
    localPlayer.update(delta, input, floor, lava.y);

    // Send position to server ~20 times/s
    sendInputTimer += delta;
    if (sendInputTimer >= 0.05) {
      sendInputTimer = 0;
      socket.send({
        type: MSG.C_INPUT,
        x: localPlayer.position.x,
        y: localPlayer.position.y,
        z: localPlayer.position.z,
        seq: localPlayer.seq,
      });
    }

    // Check local death (lava contact)
    if (localPlayer.alive === false) {
      // Server will confirm via S_PLAYER_DIED
    }
  }

  // Update remote players
  for (const rp of remotePlayers.values()) {
    rp.update(delta);
  }

  // Update systems
  floor.update(delta);
  lava.update(delta, time);
  particles.update(delta);

  // Update portals
  const playerPos = localPlayer ? localPlayer.position : null;
  portalSystem.update(time, playerPos);

  // Follow local player with camera
  if (localPlayer) {
    const p = localPlayer.position;
    camera.position.set(p.x + 40, p.y + 40, p.z + 40);
    camera.lookAt(p.x, p.y, p.z);
  }

  renderer.render(scene, camera);
}

// ── UI helpers ────────────────────────────────────────────────────────────────
function updatePhaseUI(phase) {
  if (phase === 'waiting') {
    phaseText.textContent = 'Waiting for players…';
  } else if (phase === 'playing') {
    phaseText.textContent = '';
  }
}

function showOverlay(title, sub, color) {
  overlayTitle.textContent = title;
  overlayTitle.style.color = color || '#F5F3EF';
  overlaySub.textContent = sub;
  overlay.classList.add('visible');
}

function hideOverlay() {
  overlay.classList.remove('visible');
}

function showDeathBanner() {
  deathBanner.classList.add('show');
  setTimeout(() => deathBanner.classList.remove('show'), 3000);
}
