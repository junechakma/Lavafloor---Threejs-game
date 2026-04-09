// Particles.js — death burst, lava sparks

import * as THREE from 'three';

export class Particles {
  constructor(scene) {
    this.scene = scene;
    this.systems = [];
  }

  deathBurst(x, y, z) {
    const count = 60;
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const velocities = [];

    for (let i = 0; i < count; i++) {
      positions[i * 3]     = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;
      velocities.push({
        x: (Math.random() - 0.5) * 8,
        y: Math.random() * 6 + 2,
        z: (Math.random() - 0.5) * 8,
      });
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      size: 0.25,
      color: 0xE8593C,
      transparent: true,
      opacity: 1.0,
    });
    const system = new THREE.Points(geo, mat);
    this.scene.add(system);

    this.systems.push({ geo, mat, velocities, life: 1.5, system });
  }

  update(delta) {
    for (let i = this.systems.length - 1; i >= 0; i--) {
      const s = this.systems[i];
      s.life -= delta;
      s.mat.opacity = Math.max(0, s.life / 1.5);

      const pos = s.geo.attributes.position.array;
      for (let j = 0; j < s.velocities.length; j++) {
        s.velocities[j].y -= 15 * delta;
        pos[j * 3]     += s.velocities[j].x * delta;
        pos[j * 3 + 1] += s.velocities[j].y * delta;
        pos[j * 3 + 2] += s.velocities[j].z * delta;
      }
      s.geo.attributes.position.needsUpdate = true;

      if (s.life <= 0) {
        this.scene.remove(s.system);
        this.systems.splice(i, 1);
      }
    }
  }
}
