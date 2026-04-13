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
import { followTarget } from './game/Camera.js';

import { StartScreen } from './ui/StartScreen.js';
import { charColor } from './game/CharacterMeta.js';
import { HUD } from './ui/HUD.js';
import { WinScreen } from './ui/WinScreen.js';
import { AudioManager } from './utils/AudioManager.js';

// ── Config ────────────────────────────────────────────────────────────────────
const SERVER_URL = import.meta.env.VITE_SERVER_URL || 'ws://localhost:3001';

// ── UI refs ───────────────────────────────────────────────────────────────────
let startScreen, hud, winScreen;

// ── Game state ────────────────────────────────────────────────────────────────
let scene, camera, renderer, lavaLight;
let floor, lava, localPlayer, particles, portalSystem;
let socket;
let myId = null;
let remotePlayers = new Map();
let gamePhase = 'waiting';
let clock = new THREE.Clock();
const audio = new AudioManager();

// ── Init UI ───────────────────────────────────────────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
  hud = new HUD();
  winScreen = new WinScreen();
  startScreen = new StartScreen((name, selectedCharacter) => startGame(name, selectedCharacter));
});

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

async function startGame(name, selectedCharacter) {
  const selectedColor = charColor(selectedCharacter);
  hud.show();

  // Unlock AudioContext on first user gesture and preload sounds
  audio.init();
  ['jump', 'crack', 'tile_fall', 'death', 'win'].forEach(s => audio.load(s));

  // Init ThreeJS
  const s = createScene();
  scene = s.scene; camera = s.camera; renderer = s.renderer; lavaLight = s.lavaLight;

  floor = new Floor(scene);
  lava = new Lava(scene);
  particles = new Particles(scene);
  portalSystem = new PortalSystem(scene, name, selectedColor);

  // Connect to server
  socket = new SocketClient(SERVER_URL);
  setupSocketHandlers(name, selectedCharacter);

  try {
    await socket.connect();
    socket.send({ type: MSG.C_JOIN, name, character: selectedCharacter });
  } catch (err) {
    hud.setPhase('Connection failed. Is the server running?');
    return;
  }

  animate();
}

// ── Socket handlers ───────────────────────────────────────────────────────────
function setupSocketHandlers(name, characterId) {
  socket.on(MSG.S_JOINED, (data) => {
    myId = data.playerId;
    floor.build(data.tiles);
    lava.setTargetY(data.lavaY);
    gamePhase = data.phase;
    updatePhaseUI(data.phase);

    // Create local player with chosen character model
    localPlayer = new LocalPlayer(scene, characterId, name);
  });

  socket.on(MSG.S_WAITING, (data) => {
    gamePhase = 'waiting';
    if (data.countdown !== undefined) {
      winScreen.hide();
      hud.setPhase('');
      hud.setCountdown(data.countdown);
    } else {
      hud.clearCenter();
      winScreen.showWaiting(data.count, data.needed);
    }
  });

  socket.on(MSG.S_GAME_START, (data) => {
    gamePhase = 'playing';
    hud.clearCenter();
    floor.build(data.tiles);
    lava.setTargetY(-12);
    winScreen.hide();
    // Restore player if they were dead
    if (localPlayer) localPlayer.alive = true;
  });

  socket.on(MSG.S_ROOM_STATE, (data) => {
    if (!myId) return;
    lava.setTargetY(data.lavaY);
    lavaLight.position.y = data.lavaY + 1;

    const activeIds = new Set();
    let aliveCount = 0;
    for (const p of data.players) {
      if (p.alive) aliveCount++;
      if (p.id === myId) continue; // skip self
      activeIds.add(p.id);

      if (!remotePlayers.has(p.id)) {
        const rp = new RemotePlayer(scene, p.id, p.name, p.character);
        remotePlayers.set(p.id, rp);
      }
      const rp = remotePlayers.get(p.id);
      if (p.alive) rp.setTarget(p.x, p.y, p.z);
    }

    // Remove players who left the room
    for (const [id, rp] of remotePlayers) {
      if (!activeIds.has(id)) {
        rp.remove(scene);
        remotePlayers.delete(id);
      }
    }

    hud.setPlayers(aliveCount);
    hud.setPing(socket.latency);
  });

  socket.on(MSG.S_TILE_CRACK, (data) => {
    floor.crackTile(data.id, data.health);
    audio.play('crack', 0.4);
  });

  socket.on(MSG.S_TILE_FALL, (data) => {
    floor.fallTile(data.id);
    audio.play('tile_fall', 0.6);
  });

  socket.on(MSG.S_PLAYER_DIED, (data) => {
    audio.play('death', 0.8);
    if (data.playerId === myId) {
      if (localPlayer) localPlayer.alive = false;
      winScreen.showDeathBanner();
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
    audio.play('win', 1);
    winScreen.showWin(data.winnerName, data.winnerId === myId);
  });

  socket.on('_close', () => {
    hud.setPhase('Disconnected. Refresh to reconnect.');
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
    const aboutToJump = input.jump && localPlayer.onGround;
    localPlayer.update(delta, input, floor, lava.y, camera);
    if (aboutToJump) audio.play('jump', 0.5);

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
  }

  // Update remote players
  for (const rp of remotePlayers.values()) {
    rp.update(delta, camera);
  }

  // Update systems
  floor.update(delta);
  lava.update(delta, time);
  particles.update(delta);

  // Update portals
  const playerPos = localPlayer ? localPlayer.position : null;
  portalSystem.update(time, playerPos);

  // Follow local player with camera
  if (localPlayer) followTarget(camera, localPlayer.position);

  renderer.render(scene, camera);
}

// ── UI helpers ────────────────────────────────────────────────────────────────
function updatePhaseUI(phase) {
  if (phase === 'waiting') {
    hud.setPhase('Waiting for players…');
  } else if (phase === 'playing') {
    hud.setPhase('');
  }
}
