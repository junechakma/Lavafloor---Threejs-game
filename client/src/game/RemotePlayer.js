// RemotePlayer.js — interpolated remote player rendering

import * as THREE from 'three';
import { PositionBuffer } from '../utils/Interpolation.js';
import { buildCharacterModel } from './CharacterModel.js';

const PLAYER_H  = 0.9;
const LERP_SPEED = 12;

export class RemotePlayer {
  constructor(scene, id, name, characterId) {
    this.id    = id;
    this.alive = true;

    // ── Character model ───────────────────────────────────────
    const { group: charGroup, labelY, color, tick } = buildCharacterModel(characterId);
    this._charTick = tick;

    const group = new THREE.Group();
    group.add(charGroup);

    // ── Name label ────────────────────────────────────────────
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
    group.position.set(0, 1.5, 0);
    scene.add(group);

    this._posBuffer  = new PositionBuffer(100, 8);
    this._posBuffer.push(0, 1.5, 0);

    this._sinking  = false;
    this._sinkVy   = 0;
    this._sinkScene = null;
  }

  setTarget(x, y, z) { this._posBuffer.push(x, y, z); }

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

    // Interpolate position
    const pos = this._posBuffer.sample();
    if (pos) {
      const p = this.mesh.position;
      const t = Math.min(1, LERP_SPEED * delta);
      p.x += (pos.x - p.x) * t;
      p.y += (pos.y - p.y) * t;
      p.z += (pos.z - p.z) * t;
    }

    // Animate character model
    this._charTick(Date.now() * 0.001);

    if (camera) this.label.quaternion.copy(camera.quaternion);
  }

  die(scene) {
    this.alive      = false;
    this._sinking   = true;
    this._sinkVy    = 0;
    this._sinkScene = scene;
  }

  remove(scene) { scene.remove(this.mesh); }
}
