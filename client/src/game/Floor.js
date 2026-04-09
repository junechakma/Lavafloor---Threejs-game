// Floor.js — tile grid, crack visuals, fall animation

import * as THREE from 'three';

const GRID = 12;
const TILE_SIZE = 2;
const TILE_H = 0.2;
const GAP = 0.08;

// Tile health → color
function healthColor(health, isRock) {
  if (isRock) return new THREE.Color(0x9C9890);
  if (health > 0.7)  return new THREE.Color(0xE8E4DC);
  if (health > 0.4)  return new THREE.Color(0xF5C842);
  if (health > 0.15) return new THREE.Color(0xD46B2A);
  return new THREE.Color(0xE8593C);
}

export class Floor {
  constructor(scene) {
    this.scene = scene;
    this.meshes = [];   // indexed by tile id
    this.falling = [];  // { mesh, vy, id }
    this._sharedGeo = null;
  }

  build(tiles) {
    // Dispose shared geometry from previous round
    if (this._sharedGeo) { this._sharedGeo.dispose(); this._sharedGeo = null; }
    // Dispose materials and remove active meshes
    for (const m of this.meshes) {
      if (m) { m.material.dispose(); this.scene.remove(m); }
    }
    // Dispose falling tiles (they own cloned geometries)
    for (const f of this.falling) {
      f.mesh.geometry.dispose();
      f.mesh.material.dispose();
      this.scene.remove(f.mesh);
    }
    this.meshes = [];
    this.falling = [];

    const geo = new THREE.BoxGeometry(TILE_SIZE - GAP, TILE_H, TILE_SIZE - GAP);
    this._sharedGeo = geo;

    for (let i = 0; i < GRID * GRID; i++) {
      const tile = tiles[i];
      const col = i % GRID;
      const row = Math.floor(i / GRID);
      const x = (col - GRID / 2 + 0.5) * TILE_SIZE;
      const z = (row - GRID / 2 + 0.5) * TILE_SIZE;

      const mat = new THREE.MeshLambertMaterial({ color: healthColor(tile.health, tile.rock) });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, 0, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData = { id: i, col, row, rock: tile.rock, baseX: x, baseZ: z };
      this.scene.add(mesh);
      this.meshes[i] = mesh;
    }
  }

  crackTile(id, health) {
    const mesh = this.meshes[id];
    if (!mesh || mesh.userData.rock) return;
    mesh.material.color.copy(healthColor(health, false));
    // Subtle shake
    const jitter = (1 - health) * 0.04;
    mesh.position.x = mesh.userData.baseX !== undefined
      ? mesh.userData.baseX + (Math.random() - 0.5) * jitter
      : mesh.position.x;
  }

  fallTile(id) {
    const mesh = this.meshes[id];
    if (!mesh) return;
    // Clone geometry so this tile owns it independently (shared geo stays intact)
    mesh.geometry = mesh.geometry.clone();
    mesh.userData.vy = 0;
    this.falling.push({ mesh, id });
    this.meshes[id] = null; // Remove from active grid
  }

  update(delta) {
    for (let i = this.falling.length - 1; i >= 0; i--) {
      const f = this.falling[i];
      f.mesh.userData.vy = (f.mesh.userData.vy || 0) - 12 * delta;
      f.mesh.position.y += f.mesh.userData.vy * delta;
      f.mesh.rotation.x += 0.8 * delta;
      f.mesh.rotation.z += 0.5 * delta;
      // Remove and dispose when far below lava
      if (f.mesh.position.y < -30) {
        f.mesh.geometry.dispose();
        f.mesh.material.dispose();
        this.scene.remove(f.mesh);
        this.falling.splice(i, 1);
      }
    }
  }

  getTileY(x, z) {
    // Returns 0 (tile top) if a tile exists under x,z, else null
    const col = Math.floor(x / TILE_SIZE + GRID / 2);
    const row = Math.floor(z / TILE_SIZE + GRID / 2);
    if (col < 0 || col >= GRID || row < 0 || row >= GRID) return null;
    const id = row * GRID + col;
    return this.meshes[id] ? TILE_H / 2 : null;
  }
}
