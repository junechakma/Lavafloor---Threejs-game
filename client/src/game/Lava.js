// Lava.js — rising lava plane with animated surface

import * as THREE from 'three';

const LAVA_VERT = `
varying vec2 vUv;
uniform float uTime;
void main() {
  vUv = uv;
  vec3 pos = position;
  pos.y += sin(pos.x * 0.4 + uTime * 1.2) * 0.3;
  pos.y += cos(pos.z * 0.5 + uTime * 0.9) * 0.25;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}`;

const LAVA_FRAG = `
varying vec2 vUv;
uniform float uTime;
void main() {
  float n = sin(vUv.x * 8.0 + uTime) * cos(vUv.y * 8.0 - uTime * 0.7) * 0.5 + 0.5;
  vec3 lava1 = vec3(0.91, 0.35, 0.24); // #E8593C
  vec3 lava2 = vec3(0.95, 0.65, 0.14); // #F2A623
  vec3 lava3 = vec3(0.64, 0.17, 0.17); // #A32D2D
  vec3 color = mix(lava3, mix(lava1, lava2, n), smoothstep(0.3, 0.7, n));
  gl_FragColor = vec4(color, 1.0);
}`;

export class Lava {
  constructor(scene) {
    this.scene = scene;
    this.targetY = -12;
    this.currentY = -12;

    const geo = new THREE.PlaneGeometry(80, 80, 32, 32);
    geo.rotateX(-Math.PI / 2);

    this.material = new THREE.ShaderMaterial({
      vertexShader: LAVA_VERT,
      fragmentShader: LAVA_FRAG,
      uniforms: {
        uTime: { value: 0 },
      },
    });

    this.mesh = new THREE.Mesh(geo, this.material);
    this.mesh.position.y = this.currentY;
    scene.add(this.mesh);

    // Emissive glow plane slightly above lava
    const glowGeo = new THREE.PlaneGeometry(80, 80);
    glowGeo.rotateX(-Math.PI / 2);
    const glowMat = new THREE.MeshBasicMaterial({
      color: 0xFF6B35,
      transparent: true,
      opacity: 0.15,
    });
    this.glowMesh = new THREE.Mesh(glowGeo, glowMat);
    this.glowMesh.position.y = this.currentY + 0.1;
    scene.add(this.glowMesh);
  }

  setTargetY(y) {
    this.targetY = y;
  }

  update(delta, time) {
    // Smooth to server lava height
    this.currentY += (this.targetY - this.currentY) * Math.min(1, delta * 4);
    this.mesh.position.y = this.currentY;
    this.glowMesh.position.y = this.currentY + 0.15;
    this.material.uniforms.uTime.value = time;
  }

  get y() { return this.currentY; }
}
