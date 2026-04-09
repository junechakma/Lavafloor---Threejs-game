// RemotePlayer.js — interpolated remote player rendering

import * as THREE from 'three';
import { PositionBuffer } from '../utils/Interpolation.js';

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
    this.label = label;

    this.mesh = group;
    group.position.set(0, 1.5, 0);
    scene.add(group);

    // Buffer-based position interpolation with jitter compensation
    this._posBuffer = new PositionBuffer(100, 8);
    this._posBuffer.push(0, 1.5, 0);

    // Sinking death animation state (driven by render loop, not setInterval)
    this._sinking = false;
    this._sinkVy = 0;
    this._sinkScene = null;
  }

  setTarget(x, y, z) {
    this._posBuffer.push(x, y, z);
  }

  update(delta, camera) {
    if (this._sinking) {
      this._sinkVy += 8 * delta;
      this.mesh.position.y -= this._sinkVy * delta;
      this.mesh.scale.y = Math.max(0.01, this.mesh.scale.y - 0.5 * delta);
      if (this.mesh.position.y < -10 && this._sinkScene) {
        this._sinkScene.remove(this.mesh);
        this._sinkScene = null;
        this._sinking = false;
      }
      return;
    }

    if (!this.alive) return;

    const pos = this._posBuffer.sample();
    if (pos) {
      const p = this.mesh.position;
      const t = Math.min(1, LERP_SPEED * delta);
      p.x += (pos.x - p.x) * t;
      p.y += (pos.y - p.y) * t;
      p.z += (pos.z - p.z) * t;
    }

    if (camera) this.label.quaternion.copy(camera.quaternion);
  }

  die(scene) {
    this.alive = false;
    this._sinking = true;
    this._sinkVy = 0;
    this._sinkScene = scene;
  }

  remove(scene) {
    scene.remove(this.mesh);
  }
}
