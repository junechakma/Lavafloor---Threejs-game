// RemotePlayer.js — interpolated remote player rendering

import * as THREE from 'three';

const PLAYER_H = 0.9;
const PLAYER_R = 0.3;
const LERP_SPEED = 12;

export class RemotePlayer {
  constructor(scene, id, name, color) {
    this.id = id;
    this.alive = true;

    const group = new THREE.Group();
    const mat = new THREE.MeshLambertMaterial({ color });

    const bodyGeo = new THREE.CylinderGeometry(PLAYER_R, PLAYER_R, PLAYER_H * 0.6, 12);
    group.add(new THREE.Mesh(bodyGeo, mat));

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
    const labelMat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false });
    const label = new THREE.Mesh(new THREE.PlaneGeometry(2, 0.4), labelMat);
    label.position.y = PLAYER_H * 0.9 + 0.3;
    group.add(label);

    this.mesh = group;
    group.position.set(0, 1.5, 0);
    scene.add(group);

    // Target position for interpolation
    this.targetX = 0;
    this.targetY = 1.5;
    this.targetZ = 0;
  }

  setTarget(x, y, z) {
    this.targetX = x;
    this.targetY = y;
    this.targetZ = z;
  }

  update(delta) {
    if (!this.alive) return;
    const p = this.mesh.position;
    const t = Math.min(1, LERP_SPEED * delta);
    p.x += (this.targetX - p.x) * t;
    p.y += (this.targetY - p.y) * t;
    p.z += (this.targetZ - p.z) * t;
  }

  die(scene) {
    this.alive = false;
    // Sink into lava
    const sink = setInterval(() => {
      this.mesh.position.y -= 0.15;
      this.mesh.scale.y *= 0.97;
      if (this.mesh.position.y < -10) {
        clearInterval(sink);
        scene.remove(this.mesh);
      }
    }, 30);
  }

  remove(scene) {
    scene.remove(this.mesh);
  }
}
