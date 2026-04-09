// Camera.js — isometric camera helpers
// Note: camera creation is handled in Scene.js; this module
// provides utility functions for camera manipulation.

import * as THREE from 'three';

const FRUSTUM = 28;

/**
 * Build an orthographic isometric camera sized to the current viewport.
 * @param {number} aspect  window.innerWidth / window.innerHeight
 */
export function buildCamera(aspect) {
  const camera = new THREE.OrthographicCamera(
    -FRUSTUM * aspect, FRUSTUM * aspect,
    FRUSTUM, -FRUSTUM,
    0.1, 500
  );
  camera.position.set(40, 40, 40);
  camera.lookAt(0, 0, 0);
  return camera;
}

/**
 * Update camera frustum on window resize.
 * @param {THREE.OrthographicCamera} camera
 */
export function handleResize(camera) {
  const aspect = window.innerWidth / window.innerHeight;
  camera.left   = -FRUSTUM * aspect;
  camera.right  =  FRUSTUM * aspect;
  camera.top    =  FRUSTUM;
  camera.bottom = -FRUSTUM;
  camera.updateProjectionMatrix();
}

/**
 * Follow a target position (call each frame).
 * @param {THREE.OrthographicCamera} camera
 * @param {{ x: number, y: number, z: number }} target
 */
export function followTarget(camera, target) {
  camera.position.set(target.x + 40, target.y + 40, target.z + 40);
  camera.lookAt(target.x, target.y, target.z);
}
