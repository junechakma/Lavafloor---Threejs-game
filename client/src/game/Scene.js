// Scene.js — ThreeJS scene, camera, renderer, lighting

import * as THREE from 'three';

export function createScene() {
  // Renderer
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  document.body.appendChild(renderer.domElement);

  // Scene
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1A1614);
  scene.fog = new THREE.FogExp2(0x1A1614, 0.018);

  // Isometric camera
  const aspect = window.innerWidth / window.innerHeight;
  const frustum = 28;
  const camera = new THREE.OrthographicCamera(
    -frustum * aspect, frustum * aspect,
    frustum, -frustum,
    0.1, 500
  );
  camera.position.set(40, 40, 40);
  camera.lookAt(0, 0, 0);

  // Lighting
  const ambient = new THREE.AmbientLight(0x3D2820, 0.5);
  scene.add(ambient);

  const sun = new THREE.DirectionalLight(0xFFF5E0, 1.0);
  sun.position.set(20, 40, 20);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.near = 0.5;
  sun.shadow.camera.far = 200;
  sun.shadow.camera.left = -30;
  sun.shadow.camera.right = 30;
  sun.shadow.camera.top = 30;
  sun.shadow.camera.bottom = -30;
  scene.add(sun);

  const hemi = new THREE.HemisphereLight(0x1A1614, 0xE8593C, 0.4);
  scene.add(hemi);

  // Lava point light (position updated in game loop)
  const lavaLight = new THREE.PointLight(0xFF6B35, 3.0, 60);
  lavaLight.position.set(0, -12, 0);
  scene.add(lavaLight);

  // Resize handler
  window.addEventListener('resize', () => {
    const a = window.innerWidth / window.innerHeight;
    camera.left   = -frustum * a;
    camera.right  =  frustum * a;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  return { scene, camera, renderer, lavaLight };
}
