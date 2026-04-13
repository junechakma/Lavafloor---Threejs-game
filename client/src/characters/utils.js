import * as THREE from 'three';

export function makeCube(mat, w, h, d, posX, posY, posZ, rotX, rotY, rotZ) {
    const geom = new THREE.BoxGeometry(w, h, d);
    const mesh = new THREE.Mesh(geom, mat);
    mesh.position.set(posX, posY, posZ);
    mesh.rotation.set(rotX, rotY, rotZ);
    return mesh;
}

export function mat(color, opts = {}) {
    return new THREE.MeshLambertMaterial({ color, flatShading: true, ...opts });
}

export function shadowCast(group) {
    group.traverse(obj => {
        if (obj.isMesh) { obj.castShadow = true; obj.receiveShadow = true; }
    });
}
