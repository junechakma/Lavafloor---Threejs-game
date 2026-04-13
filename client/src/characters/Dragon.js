import * as THREE from 'three';
import { makeCube, shadowCast } from './utils.js';

export class Dragon {
    constructor() {
        this.tailAmplitude = 3;
        this.tailAngle = 0;
        this.tailSpeed = 0.07;
        this.wingAmplitude = Math.PI / 8;
        this.wingAngle = 0;
        this.isSneezing = false;
        this.isReacting = false;

        this.threegroup = new THREE.Group();
        this.threegroup.userData.animal = this;

        const greenMat   = new THREE.MeshLambertMaterial({ color: 0x5da683, flatShading: true });
        const lightGreen = new THREE.MeshLambertMaterial({ color: 0x95c088, flatShading: true });
        const yellowMat  = new THREE.MeshLambertMaterial({ color: 0xfdde8c, flatShading: true });
        const redMat     = new THREE.MeshLambertMaterial({ color: 0xcb3e4c, flatShading: true });
        const whiteMat   = new THREE.MeshLambertMaterial({ color: 0xfaf3d7, flatShading: true });
        const brownMat   = new THREE.MeshLambertMaterial({ color: 0x874a5c, flatShading: true });
        const blackMat   = new THREE.MeshLambertMaterial({ color: 0x403133, flatShading: true });

        // ── Body ──────────────────────────────────────────────────────
        this.body = new THREE.Group();
        this.belly = makeCube(greenMat, 30, 30, 40, 0, 0, 0, 0, 0, Math.PI / 4);

        this.wingL = makeCube(yellowMat, 5, 30, 20, 15, 15, 0, -Math.PI / 4, 0, -Math.PI / 4);
        this.wingL.geometry.applyMatrix4(new THREE.Matrix4().makeTranslation(0, 15, 10));
        this.wingR = this.wingL.clone();
        this.wingR.position.x = this.wingL.position.x * -1;
        this.wingR.rotation.z = -this.wingL.rotation.z;

        const pikeBodyGeom = new THREE.CylinderGeometry(0, 10, 10, 4, 1);
        this.pikeBody1 = new THREE.Mesh(pikeBodyGeom, greenMat);
        this.pikeBody1.scale.set(0.2, 1, 1);
        this.pikeBody1.position.set(0, 26, 10);
        this.pikeBody2 = this.pikeBody1.clone();
        this.pikeBody2.position.z = 0;
        this.pikeBody3 = this.pikeBody1.clone();
        this.pikeBody3.position.z = -10;

        this.tail = new THREE.Group();
        this.tail.position.set(0, 10, -20);

        const tailMat    = new THREE.LineBasicMaterial({ color: 0x5da683, linewidth: 5 });
        const tailPoints = [
            new THREE.Vector3(0, 0, 0),
            new THREE.Vector3(0, 5, -10),
            new THREE.Vector3(0, -5, -20),
            new THREE.Vector3(0, 0, -30)
        ];
        const tailGeom = new THREE.BufferGeometry().setFromPoints(tailPoints);
        this.tailLine = new THREE.Line(tailGeom, tailMat);

        const pikeGeom = new THREE.CylinderGeometry(0, 10, 10, 4, 1);
        pikeGeom.applyMatrix4(new THREE.Matrix4().makeRotationX(-Math.PI / 2));
        this.tailPike = new THREE.Mesh(pikeGeom, yellowMat);
        this.tailPike.scale.set(0.2, 1, 1);
        this.tailPike.position.set(0, 0, -35);

        this.tail.add(this.tailLine, this.tailPike);
        this.body.add(this.belly, this.wingL, this.wingR, this.tail, this.pikeBody1, this.pikeBody2, this.pikeBody3);

        // ── Head ──────────────────────────────────────────────────────
        this.head = new THREE.Group();
        this.face = makeCube(greenMat, 60, 50, 80, 0, 25, 40, 0, 0, 0);

        const hornGeom = new THREE.CylinderGeometry(0, 6, 10, 4, 1);
        this.hornL = new THREE.Mesh(hornGeom, yellowMat);
        this.hornL.position.set(10, 55, 10);
        this.hornR = this.hornL.clone();
        this.hornR.position.x = -10;

        this.earL = makeCube(greenMat, 5, 10, 20, 32, 42, 2, 0, 0, 0);
        this.earL.geometry.applyMatrix4(new THREE.Matrix4().makeTranslation(0, 5, -10));
        this.earL.geometry.applyMatrix4(new THREE.Matrix4().makeRotationX(Math.PI / 4));
        this.earL.geometry.applyMatrix4(new THREE.Matrix4().makeRotationY(-Math.PI / 4));
        this.earR = makeCube(greenMat, 5, 10, 20, -32, 42, 2, 0, 0, 0);
        this.earR.geometry.applyMatrix4(new THREE.Matrix4().makeTranslation(0, 5, -10));
        this.earR.geometry.applyMatrix4(new THREE.Matrix4().makeRotationX(Math.PI / 4));
        this.earR.geometry.applyMatrix4(new THREE.Matrix4().makeRotationY(Math.PI / 4));

        this.mouth = new THREE.Group();
        this.mouth.position.set(0, 3, 50);
        this.jaw  = makeCube(greenMat, 30, 10, 30, 0, -5, 15, 0, 0, 0);
        this.tongue = makeCube(redMat, 20, 10, 20, 0, -3, 15, 0, 0, 0);
        this.mouth.add(this.jaw, this.tongue);

        const smileGeom = new THREE.TorusGeometry(6, 2, 2, 10, Math.PI);
        this.smile = new THREE.Mesh(smileGeom, blackMat);
        this.smile.position.set(0, 5, 82);
        this.smile.rotation.z = -Math.PI;

        this.cheekL = makeCube(lightGreen, 4, 20, 20, 30, 18, 55, 0, 0, 0);
        this.cheekR = this.cheekL.clone();
        this.cheekR.position.x = -this.cheekL.position.x;

        this.eyeL  = makeCube(whiteMat, 10, 22, 22, 27, 34, 18, 0, 0, 0);
        this.eyeR  = this.eyeL.clone(); this.eyeR.position.x = -27;
        this.irisL = makeCube(brownMat, 10, 12, 12, 28, 30, 24, 0, 0, 0);
        this.irisR = this.irisL.clone(); this.irisR.position.x = -this.irisL.position.x;
        this.noseL = makeCube(blackMat, 5, 5, 8, 5, 40, 77, 0, 0, 0);
        this.noseR = this.noseL.clone(); this.noseR.position.x = -this.noseL.position.x;

        this.head.position.z = 30;
        this.head.add(this.face, this.hornL, this.hornR, this.earL, this.earR, this.mouth,
            this.eyeL, this.eyeR, this.irisL, this.irisR, this.noseL, this.noseR,
            this.cheekL, this.cheekR, this.smile);

        // ── Legs ──────────────────────────────────────────────────────
        this.legFL = makeCube(greenMat, 20, 10, 20, 20, -30, 15, 0, 0, 0);
        this.legFR = this.legFL.clone(); this.legFR.position.x = -30;
        this.legBL = this.legFL.clone(); this.legBL.position.z = -15;
        this.legBR = this.legBL.clone(); this.legBR.position.x = -30;

        this.threegroup.add(this.body, this.head, this.legFL, this.legFR, this.legBL, this.legBR);
        shadowCast(this.threegroup);
    }

    update() {
        this.tailAngle += this.tailSpeed;
        this.wingAngle += this.wingSpeed || 0.2;

        const pos   = this.tailLine.geometry.attributes.position;
        const count = pos.count;
        for (let i = 0; i < count; i++) {
            const y = Math.sin(this.tailAngle - (Math.PI / 3) * i) * this.tailAmplitude * i * i;
            const x = Math.cos(this.tailAngle / 2 + (Math.PI / 10) * i) * this.tailAmplitude * i * i;
            pos.setX(i, x); pos.setY(i, y);
            if (i === count - 1) {
                this.tailPike.position.x = x;
                this.tailPike.position.y = y;
                this.tailPike.rotation.x = y / 30;
            }
        }
        pos.needsUpdate = true;
        this.wingL.rotation.z = -Math.PI / 4 + Math.cos(this.wingAngle) * this.wingAmplitude;
        this.wingR.rotation.z =  Math.PI / 4 - Math.cos(this.wingAngle) * this.wingAmplitude;
    }

    prepareToSneeze(s) {
        const speed = 0.7;
        TweenLite.to(this.head.rotation, speed, { x: -s * 0.12, ease: Back.easeOut });
        TweenLite.to(this.head.position, speed, { z: 30 - s * 2.2, y: s * 2.2, ease: Back.easeOut });
        TweenLite.to(this.mouth.rotation, speed, { x: s * 0.18, ease: Back.easeOut });
        TweenLite.to(this.smile.position, speed / 2, { z: 75, y: 10, ease: Back.easeOut });
        TweenLite.to(this.smile.scale, speed / 2, { x: 0, y: 0, ease: Back.easeOut });
        TweenMax.to(this.noseL.scale, speed, { x: 1 + s * 0.1, y: 1 + s * 0.1, ease: Back.easeOut });
        TweenMax.to(this.noseR.scale, speed, { x: 1 + s * 0.1, y: 1 + s * 0.1, ease: Back.easeOut });
        TweenMax.to(this.eyeL.scale, speed, { y: 1 + s * 0.01, ease: Back.easeOut });
        TweenMax.to(this.eyeR.scale, speed, { y: 1 + s * 0.01, ease: Back.easeOut });
        TweenMax.to(this.irisL.scale, speed, { y: 1 + s * 0.05, z: 1 + s * 0.05, ease: Back.easeOut });
        TweenMax.to(this.irisR.scale, speed, { y: 1 + s * 0.05, z: 1 + s * 0.05, ease: Back.easeOut });
        TweenMax.to(this.irisL.position, speed, { y: 30 + s * 0.8, z: 24 - s * 0.4, ease: Back.easeOut });
        TweenMax.to(this.irisR.position, speed, { y: 30 + s * 0.8, z: 24 - s * 0.4, ease: Back.easeOut });
        TweenMax.to(this.earL.rotation, speed, { x: -s * 0.1, y: -s * 0.1, ease: Back.easeOut });
        TweenMax.to(this.earR.rotation, speed, { x: -s * 0.1, y:  s * 0.1, ease: Back.easeOut });
        TweenMax.to(this.wingL.rotation, speed, { z: -Math.PI / 4 - s * 0.1, ease: Back.easeOut });
        TweenMax.to(this.wingR.rotation, speed, { z:  Math.PI / 4 + s * 0.1, ease: Back.easeOut });
        TweenMax.to(this.body.rotation, speed, { x: -s * 0.05, ease: Back.easeOut });
        TweenMax.to(this.body.scale,    speed, { y: 1 + s * 0.01, ease: Back.easeOut });
        TweenMax.to(this.body.position, speed, { z: -s * 2, ease: Back.easeOut });
        TweenMax.to(this.tail.rotation, speed, { x:  s * 0.1, ease: Back.easeOut });
    }

    sneeze(s, maxRate, onFireReady) {
        const _this = this;
        const sneezeEffect = 1 - s / maxRate;
        const speed = 0.1;

        TweenLite.to(this.head.rotation, speed, { x: s * 0.05, ease: Back.easeOut });
        TweenLite.to(this.head.position, speed, { z: 30 + s * 2.4, y: -s * 0.4, ease: Back.easeOut });
        TweenLite.to(this.mouth.rotation, speed, { x: 0, ease: Strong.easeOut });
        TweenLite.to(this.smile.position, speed * 2, { z: 82, y: 5, ease: Strong.easeIn });
        TweenLite.to(this.smile.scale, speed * 2, { x: 1, y: 1, ease: Strong.easeIn });

        TweenMax.to(this.noseL.scale, speed, { y: sneezeEffect, ease: Strong.easeOut });
        TweenMax.to(this.noseR.scale, speed, { y: sneezeEffect, ease: Strong.easeOut });
        TweenMax.to(this.noseL.position, speed, { y: 40, ease: Strong.easeOut });
        TweenMax.to(this.noseR.position, speed, { y: 40, ease: Strong.easeOut });
        TweenMax.to(this.irisL.scale, speed, { y: sneezeEffect / 2, z: 1, ease: Strong.easeOut });
        TweenMax.to(this.irisR.scale, speed, { y: sneezeEffect / 2, z: 1, ease: Strong.easeOut });
        TweenMax.to(this.eyeL.scale, speed, { y: sneezeEffect / 2, ease: Back.easeOut });
        TweenMax.to(this.eyeR.scale, speed, { y: sneezeEffect / 2, ease: Back.easeOut });
        TweenMax.to(this.wingL.rotation, speed, { z: -Math.PI / 4 + s * 0.15, ease: Back.easeOut });
        TweenMax.to(this.wingR.rotation, speed, { z:  Math.PI / 4 - s * 0.15, ease: Back.easeOut });
        TweenMax.to(this.body.rotation, speed, { x: s * 0.02, ease: Back.easeOut });
        TweenMax.to(this.body.scale,    speed, { y: 1 - s * 0.03, ease: Back.easeOut });
        TweenMax.to(this.body.position, speed, { z: s * 2, ease: Back.easeOut });
        TweenMax.to(this.irisL.position, speed * 7, { y: 35, ease: Back.easeOut });
        TweenMax.to(this.irisR.position, speed * 7, { y: 35, ease: Back.easeOut });
        TweenMax.to(this.earR.rotation, speed * 3, { x:  s * 0.2, y:  s * 0.2, ease: Back.easeOut });
        TweenMax.to(this.earL.rotation, speed * 3, {
            x: s * 0.2, y: -s * 0.2, ease: Back.easeOut,
            onComplete() { _this.backToNormal(s, onFireReady); }
        });
        TweenMax.to(this.tail.rotation, speed * 3, { x: -s * 0.1, ease: Back.easeOut });
    }

    backToNormal(s, onSmokeReady) {
        const _this = this;
        const speed = 1;

        TweenLite.to(this.head.rotation, speed, { x: 0, ease: Strong.easeInOut });
        TweenLite.to(this.head.position, speed, { z: 30, y: 0, ease: Back.easeOut });
        TweenMax.to(this.noseL.scale, speed, { x: 1, y: 1, ease: Strong.easeInOut });
        TweenMax.to(this.noseR.scale, speed, { x: 1, y: 1, ease: Strong.easeInOut });
        TweenMax.to(this.noseL.position, speed, { y: 40, ease: Strong.easeInOut });
        TweenMax.to(this.noseR.position, speed, { y: 40, ease: Strong.easeInOut });
        TweenMax.to(this.irisL.scale, speed, { y: 1, z: 1, ease: Back.easeOut });
        TweenMax.to(this.irisR.scale, speed, { y: 1, z: 1, ease: Back.easeOut });
        TweenMax.to(this.irisL.position, speed * 0.7, { y: 30, ease: Back.easeOut });
        TweenMax.to(this.irisR.position, speed * 0.7, { y: 30, ease: Back.easeOut });
        TweenMax.to(this.eyeL.scale, speed, { y: 1, ease: Strong.easeOut });
        TweenMax.to(this.eyeR.scale, speed, { y: 1, ease: Strong.easeOut });
        TweenMax.to(this.body.rotation, speed, { x: 0, ease: Back.easeOut });
        TweenMax.to(this.body.scale,    speed, { y: 1, ease: Back.easeOut });
        TweenMax.to(this.body.position, speed, { z: 0, ease: Back.easeOut });
        TweenMax.to(this.wingL.rotation, speed * 1.3, { z: -Math.PI / 4, ease: Back.easeInOut });
        TweenMax.to(this.wingR.rotation, speed * 1.3, { z:  Math.PI / 4, ease: Back.easeInOut });
        TweenMax.to(this.earL.rotation,  speed * 1.3, { x: 0, y: 0, ease: Back.easeInOut });
        TweenMax.to(this.earR.rotation,  speed * 1.3, {
            x: 0, y: 0, ease: Back.easeInOut,
            onComplete() { _this.isSneezing = false; if (onSmokeReady) onSmokeReady(s); }
        });
        TweenMax.to(this.tail.rotation,  speed * 1.3, { x: 0, ease: Back.easeOut });
    }

    // react() is an alias used by the raycaster click system
    react(sneezeFn) {
        if (sneezeFn) sneezeFn();
    }
}
