// Portal.js — Vibe Jam start and exit portals
// Based on the official sample code from levelsio

import * as THREE from 'three';

const GRID_HALF = 12; // half of 12-tile grid in world units

export class PortalSystem {
  constructor(scene, playerName, playerColor) {
    this.scene = scene;
    this.playerName = playerName;
    this.playerColor = playerColor.replace('#', '');

    this.startPortalGroup = null;
    this.startPortalBox = null;
    this.exitPortalGroup = null;
    this.exitPortalBox = null;

    this._buildExitPortal();

    const params = new URLSearchParams(window.location.search);
    if (params.get('portal')) {
      this._buildStartPortal();
    }
  }

  _buildExitPortal() {
    const group = new THREE.Group();
    // Place exit portal at corner of map, elevated
    group.position.set(GRID_HALF + 4, 3, -GRID_HALF - 4);
    group.rotation.y = Math.PI / 4;

    // Torus ring
    const torusGeo = new THREE.TorusGeometry(3, 0.4, 16, 60);
    const torusMat = new THREE.MeshPhongMaterial({
      color: 0x00ff88,
      emissive: 0x00cc66,
      transparent: true,
      opacity: 0.9,
    });
    group.add(new THREE.Mesh(torusGeo, torusMat));

    // Inner surface
    const innerGeo = new THREE.CircleGeometry(2.6, 32);
    const innerMat = new THREE.MeshBasicMaterial({
      color: 0x00ff88,
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide,
    });
    group.add(new THREE.Mesh(innerGeo, innerMat));

    // Label
    const canvas = document.createElement('canvas');
    canvas.width = 512; canvas.height = 64;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#00ff88';
    ctx.font = 'bold 30px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('VIBE JAM PORTAL', 256, 42);
    const tex = new THREE.CanvasTexture(canvas);
    const labelMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(6, 0.8),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide })
    );
    labelMesh.position.y = 4.2;
    group.add(labelMesh);

    // Particles
    const pCount = 400;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(pCount * 3);
    const pCol = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount * 3; i += 3) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 3 + (Math.random() - 0.5) * 1.5;
      pPos[i]     = Math.cos(angle) * radius;
      pPos[i + 1] = Math.sin(angle) * radius;
      pPos[i + 2] = (Math.random() - 0.5) * 1.5;
      pCol[i]     = 0;
      pCol[i + 1] = 0.7 + Math.random() * 0.3;
      pCol[i + 2] = 0.4 + Math.random() * 0.3;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
    const pSystem = new THREE.Points(pGeo, new THREE.PointsMaterial({
      size: 0.12, vertexColors: true, transparent: true, opacity: 0.7,
    }));
    group.add(pSystem);
    this._exitParticleGeo = pGeo;

    this.scene.add(group);
    this.exitPortalGroup = group;
    this.exitPortalBox = new THREE.Box3().setFromObject(group);
  }

  _buildStartPortal() {
    const group = new THREE.Group();
    // Place start portal symmetrically on opposite corner
    group.position.set(-GRID_HALF - 4, 3, GRID_HALF + 4);
    group.rotation.y = -Math.PI / 4;

    const torusGeo = new THREE.TorusGeometry(3, 0.4, 16, 60);
    const torusMat = new THREE.MeshPhongMaterial({
      color: 0xff4444,
      emissive: 0xcc2222,
      transparent: true,
      opacity: 0.9,
    });
    group.add(new THREE.Mesh(torusGeo, torusMat));

    const innerGeo = new THREE.CircleGeometry(2.6, 32);
    const innerMat = new THREE.MeshBasicMaterial({
      color: 0xff4444,
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide,
    });
    group.add(new THREE.Mesh(innerGeo, innerMat));

    // Particles
    const pCount = 400;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(pCount * 3);
    const pCol = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount * 3; i += 3) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 3 + (Math.random() - 0.5) * 1.5;
      pPos[i]     = Math.cos(angle) * radius;
      pPos[i + 1] = Math.sin(angle) * radius;
      pPos[i + 2] = (Math.random() - 0.5) * 1.5;
      pCol[i]     = 0.8 + Math.random() * 0.2;
      pCol[i + 1] = 0;
      pCol[i + 2] = 0;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
    const pSystem = new THREE.Points(pGeo, new THREE.PointsMaterial({
      size: 0.12, vertexColors: true, transparent: true, opacity: 0.7,
    }));
    group.add(pSystem);
    this._startParticleGeo = pGeo;

    this.scene.add(group);
    this.startPortalGroup = group;
    this.startPortalBox = new THREE.Box3().setFromObject(group);
  }

  update(time, playerPosition) {
    // Animate exit portal particles
    if (this._exitParticleGeo) {
      const pos = this._exitParticleGeo.attributes.position.array;
      for (let i = 0; i < pos.length; i += 3) {
        pos[i + 1] += 0.04 * Math.sin(time + i);
      }
      this._exitParticleGeo.attributes.position.needsUpdate = true;
    }

    // Animate start portal particles
    if (this._startParticleGeo) {
      const pos = this._startParticleGeo.attributes.position.array;
      for (let i = 0; i < pos.length; i += 3) {
        pos[i + 1] += 0.04 * Math.sin(time + i);
      }
      this._startParticleGeo.attributes.position.needsUpdate = true;
    }

    if (!playerPosition) return;

    const pVec = new THREE.Vector3(playerPosition.x, playerPosition.y, playerPosition.z);

    // Check exit portal collision
    if (this.exitPortalBox) {
      const center = new THREE.Vector3();
      this.exitPortalBox.getCenter(center);
      if (pVec.distanceTo(center) < 5) {
        this._triggerExit();
      }
    }

    // Check start portal collision (return to previous game)
    if (this.startPortalBox) {
      const center = new THREE.Vector3();
      this.startPortalBox.getCenter(center);
      if (pVec.distanceTo(center) < 5) {
        this._triggerReturn();
      }
    }
  }

  _triggerExit() {
    if (this._exited) return;
    this._exited = true;

    const params = new URLSearchParams();
    params.set('portal', 'true');
    params.set('username', this.playerName);
    params.set('color', this.playerColor);
    params.set('speed', '5');
    params.set('ref', window.location.hostname);

    // Preload next page in hidden iframe
    const nextPage = `https://jam.pieter.com/portal/2026?${params.toString()}`;
    if (!document.getElementById('preloadFrame')) {
      const iframe = document.createElement('iframe');
      iframe.id = 'preloadFrame';
      iframe.style.display = 'none';
      iframe.src = nextPage;
      document.body.appendChild(iframe);
    }

    setTimeout(() => { window.location.href = nextPage; }, 400);
  }

  _triggerReturn() {
    if (this._returned) return;
    this._returned = true;

    const urlParams = new URLSearchParams(window.location.search);
    const refUrl = urlParams.get('ref');
    if (!refUrl) return;

    let url = refUrl;
    if (!url.startsWith('http')) url = 'https://' + url;

    const newParams = new URLSearchParams();
    newParams.set('portal', 'true');
    newParams.set('username', this.playerName);
    newParams.set('color', this.playerColor);
    newParams.set('speed', '5');
    newParams.set('ref', window.location.hostname);

    window.location.href = url + '?' + newParams.toString();
  }
}
