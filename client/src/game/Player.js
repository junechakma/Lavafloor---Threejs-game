// Player.js — local player controller, movement, jump

import * as THREE from 'three';
import { buildCharacterModel } from './CharacterModel.js';

const SPEED    = 8;
const JUMP_VEL = 7;
const GRAVITY  = -22;
const PLAYER_H = 0.9;

export class LocalPlayer {
  constructor(scene, characterId, name) {
    this.alive = true;
    this.name  = name;

    // Velocity
    this.vx = 0; this.vy = 0; this.vz = 0;
    this.onGround = false;
    this.seq = 0;

    // ── Character model ───────────────────────────────────────
    const { group: charGroup, labelY, color, tick } = buildCharacterModel(characterId);
    this._charTick = tick;

    const group = new THREE.Group();
    group.add(charGroup);

    // ── Name label (billboard sprite) ────────────────────────
    const canvas  = document.createElement('canvas');
    canvas.width  = 256; canvas.height = 48;
    const ctx     = canvas.getContext('2d');
    ctx.fillStyle = color;
    ctx.font      = 'bold 26px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(name.slice(0, 12), 128, 34);
    const tex      = new THREE.CanvasTexture(canvas);
    const labelMat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false });
    const label    = new THREE.Mesh(new THREE.PlaneGeometry(2, 0.4), labelMat);
    label.position.y = labelY;
    group.add(label);
    this.label = label;

    this.mesh = group;
    this.mesh.position.set(0, 1.5, 0);
    scene.add(this.mesh);
  }

  update(delta, input, floor, lavaY, camera) {
    if (!this.alive) return;

    // Horizontal movement — isometric: WASD maps to diagonal world dirs
    const speed = SPEED * delta;
    this.vx = 0; this.vz = 0;
    if (input.w) { this.vx -= speed; this.vz -= speed; }
    if (input.s) { this.vx += speed; this.vz += speed; }
    if (input.a) { this.vx -= speed; this.vz += speed; }
    if (input.d) { this.vx += speed; this.vz -= speed; }

    // Jump
    if (input.jump && this.onGround) {
      this.vy = JUMP_VEL;
      this.onGround = false;
      input.jump = false;
    }

    // Gravity + position
    this.vy += GRAVITY * delta;
    const p = this.mesh.position;
    p.x += this.vx;
    p.z += this.vz;
    p.y += this.vy * delta;

    // Ground check
    const tileY  = floor.getTileY(p.x, p.z);
    const groundY = tileY !== null ? tileY + PLAYER_H * 0.5 : -999;
    if (p.y <= groundY) {
      p.y = groundY;
      this.vy = 0;
      this.onGround = true;
    } else {
      this.onGround = false;
    }

    // Death by lava
    if (p.y <= lavaY + 0.3 && this.alive) this.alive = false;

    // Animate character model
    this._charTick(Date.now() * 0.001);

    // Keep label facing camera
    if (camera) this.label.quaternion.copy(camera.quaternion);

    this.seq++;
  }

  setPosition(x, y, z) { this.mesh.position.set(x, y, z); }
  get position()        { return this.mesh.position; }
}
