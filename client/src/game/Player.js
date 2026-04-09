// Player.js — local player controller, movement, jump

import * as THREE from 'three';

const SPEED = 8;
const JUMP_VEL = 7;
const GRAVITY = -22;
const PLAYER_H = 0.9;
const PLAYER_R = 0.3;

export class LocalPlayer {
  constructor(scene, color, name) {
    this.alive = true;
    this.name = name;

    // Velocity
    this.vx = 0;
    this.vy = 0;
    this.vz = 0;
    this.onGround = false;
    this.seq = 0;

    // Mesh — capsule approximated with cylinder + 2 spheres
    const group = new THREE.Group();

    const bodyGeo = new THREE.CylinderGeometry(PLAYER_R, PLAYER_R, PLAYER_H * 0.6, 12);
    const mat = new THREE.MeshLambertMaterial({ color });
    const body = new THREE.Mesh(bodyGeo, mat);
    group.add(body);

    const headGeo = new THREE.SphereGeometry(PLAYER_R * 1.1, 12, 8);
    const head = new THREE.Mesh(headGeo, mat);
    head.position.y = PLAYER_H * 0.45;
    group.add(head);

    // Name label
    const canvas = document.createElement('canvas');
    canvas.width = 256; canvas.height = 48;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = color;
    ctx.font = 'bold 28px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(name.slice(0, 12), 128, 34);
    const tex = new THREE.CanvasTexture(canvas);
    const labelGeo = new THREE.PlaneGeometry(2, 0.4);
    const labelMat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false });
    const label = new THREE.Mesh(labelGeo, labelMat);
    label.position.y = PLAYER_H * 0.9 + 0.3;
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
    this.vx = 0;
    this.vz = 0;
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

    // Gravity
    this.vy += GRAVITY * delta;

    // Apply movement
    const p = this.mesh.position;
    p.x += this.vx;
    p.z += this.vz;
    p.y += this.vy * delta;

    // Ground check
    const tileY = floor.getTileY(p.x, p.z);
    const groundY = tileY !== null ? tileY + PLAYER_H * 0.5 : -999;

    if (p.y <= groundY) {
      p.y = groundY;
      this.vy = 0;
      this.onGround = true;
    } else {
      this.onGround = false;
    }

    // Death by lava
    if (p.y <= lavaY + 0.3 && this.alive) {
      this.alive = false;
    }

    // Keep label facing camera (billboard)
    if (camera) this.label.quaternion.copy(camera.quaternion);

    this.seq++;
  }

  setPosition(x, y, z) {
    this.mesh.position.set(x, y, z);
  }

  get position() { return this.mesh.position; }
}
