import * as THREE from 'three';
import { makeCube, mat, shadowCast } from './utils.js';

export class Rabbit {
    constructor() {
        this.isReacting = false;
        this.threegroup = new THREE.Group();
        this.threegroup.userData.animal = this;

        const white    = mat(0xf5f5f0);
        const pink     = mat(0xffb6c1);
        const deepPink = mat(0xff8fa3);
        const black    = mat(0x1a1a1a);
        const blush    = mat(0xffccd5, { transparent: true, opacity: 0.75 });
        const grey     = mat(0xd0ccc8);

        // ── Body ──────────────────────────────────────────────────────
        this.body   = makeCube(white, 22, 26, 30, 0, 0, 0, 0, 0, 0);
        this.belly  = makeCube(blush, 14, 20, 4, 0, -2, 15.5, 0, 0, 0);

        // ── Head ──────────────────────────────────────────────────────
        this.headGroup = new THREE.Group();
        this.headGroup.position.set(0, 17, 10);

        this.face   = makeCube(white, 18, 18, 18, 0, 0, 0, 0, 0, 0);

        // Eyes with shine dots
        this.eyeL       = makeCube(black, 3.5, 5, 5, 6, 1, 9.5, 0, 0, 0);
        this.eyeR       = makeCube(black, 3.5, 5, 5, -6, 1, 9.5, 0, 0, 0);
        this.eyeShineL  = makeCube(white, 1.5, 1.5, 1.5, 6.5, 2.5, 10.2, 0, 0, 0);
        this.eyeShineR  = makeCube(white, 1.5, 1.5, 1.5, -6.5, 2.5, 10.2, 0, 0, 0);

        // Blush cheeks
        this.cheekL = makeCube(blush, 7, 5, 2, 7.5, -2, 9.2, 0, 0, 0);
        this.cheekR = makeCube(blush, 7, 5, 2, -7.5, -2, 9.2, 0, 0, 0);

        // Nose + mouth
        this.nose   = makeCube(deepPink, 4, 3, 3, 0, -2, 9.8, 0, 0, 0);
        this.mouthL = makeCube(black, 3, 1.2, 1.2, 2.5, -5, 9.8, 0, 0, 0.25);
        this.mouthR = makeCube(black, 3, 1.2, 1.2, -2.5, -5, 9.8, 0, 0, -0.25);

        // Whiskers (3 per side)
        const wMat = mat(0xccccca);
        this.wLL = makeCube(wMat, 14, 0.6, 0.6, -13, -2.5, 9.4, 0, 0, 0.08);
        this.wLM = makeCube(wMat, 14, 0.6, 0.6, -13, -4,   9.4, 0, 0, 0);
        this.wLB = makeCube(wMat, 12, 0.6, 0.6, -12, -5.5, 9.4, 0, 0, -0.08);
        this.wRL = makeCube(wMat, 14, 0.6, 0.6,  13, -2.5, 9.4, 0, 0, -0.08);
        this.wRM = makeCube(wMat, 14, 0.6, 0.6,  13, -4,   9.4, 0, 0, 0);
        this.wRB = makeCube(wMat, 12, 0.6, 0.6,  12, -5.5, 9.4, 0, 0, 0.08);

        this.headGroup.add(this.face, this.eyeL, this.eyeR, this.eyeShineL, this.eyeShineR,
            this.cheekL, this.cheekR, this.nose, this.mouthL, this.mouthR,
            this.wLL, this.wLM, this.wLB, this.wRL, this.wRM, this.wRB);

        // ── Ears ──────────────────────────────────────────────────────
        this.earGroupL = new THREE.Group();
        this.earGroupL.position.set(5.5, 8, -1);
        this.earOuterL  = makeCube(white, 5.5, 22, 7, 0, 11, 0, 0.05, 0, 0);
        this.earInnerL  = makeCube(pink,  3,   17, 4, 0, 11, 1.8, 0.05, 0, 0);
        this.earGroupL.add(this.earOuterL, this.earInnerL);

        this.earGroupR = new THREE.Group();
        this.earGroupR.position.set(-5.5, 8, -1);
        this.earOuterR  = makeCube(white, 5.5, 22, 7, 0, 11, 0, 0.05, 0, 0);
        this.earInnerR  = makeCube(pink,  3,   17, 4, 0, 11, 1.8, 0.05, 0, 0);
        this.earGroupR.add(this.earOuterR, this.earInnerR);

        this.headGroup.add(this.earGroupL, this.earGroupR);

        // ── Legs & paws ───────────────────────────────────────────────
        this.legFL  = makeCube(white, 5.5, 13, 5.5, 7,  -13, 10, 0, 0, 0);
        this.legFR  = makeCube(white, 5.5, 13, 5.5, -7, -13, 10, 0, 0, 0);
        this.legBL  = makeCube(white, 6,   14, 11,  8,  -11, -8, 0, 0, 0);
        this.legBR  = makeCube(white, 6,   14, 11,  -8, -11, -8, 0, 0, 0);
        this.pawFL  = makeCube(white, 8,   4,  10,  7,  -19, 13, 0, 0, 0);
        this.pawFR  = makeCube(white, 8,   4,  10,  -7, -19, 13, 0, 0, 0);
        this.pawBL  = makeCube(white, 9,   4,  15,  8,  -18, -5, 0, 0, 0);
        this.pawBR  = makeCube(white, 9,   4,  15,  -8, -18, -5, 0, 0, 0);

        // Tiny toe notches
        this.toeFL1 = makeCube(grey, 2, 1.5, 3, 5,  -21, 15, 0, 0, 0);
        this.toeFL2 = makeCube(grey, 2, 1.5, 3, 7,  -21, 15, 0, 0, 0);
        this.toeFR1 = makeCube(grey, 2, 1.5, 3, -5, -21, 15, 0, 0, 0);
        this.toeFR2 = makeCube(grey, 2, 1.5, 3, -7, -21, 15, 0, 0, 0);

        // Cotton tail
        this.tail = makeCube(white, 9, 9, 9, 0, -2, -16, 0, 0, 0);

        this.threegroup.add(this.body, this.belly, this.headGroup,
            this.legFL, this.legFR, this.legBL, this.legBR,
            this.pawFL, this.pawFR, this.pawBL, this.pawBR,
            this.toeFL1, this.toeFL2, this.toeFR1, this.toeFR2,
            this.tail);

        shadowCast(this.threegroup);
    }

    update(t) {
        if (this.isReacting) return;
        this.threegroup.position.y = -22 + Math.abs(Math.sin(t * 4)) * 5;
        this.earGroupL.rotation.z =  Math.sin(t * 2.2) * 0.09;
        this.earGroupR.rotation.z = -Math.sin(t * 2.2) * 0.09;
        this.headGroup.rotation.x = Math.sin(t * 1.4) * 0.05;
        this.tail.rotation.y      = Math.sin(t * 6)   * 0.35;
        this.nose.position.y      = -2 + Math.sin(t * 8) * 0.4;
    }

    react() {
        if (this.isReacting) return;
        this.isReacting = true;
        const _this = this;
        const baseY = this.threegroup.position.y;

        // Big excited hop
        TweenMax.to(this.threegroup.position, 0.28, {
            y: baseY + 70, ease: Back.easeOut,
            onComplete() {
                TweenMax.to(_this.threegroup.position, 0.55, { y: baseY, ease: Bounce.easeOut });
            }
        });
        // Spin mid-air
        TweenMax.to(this.threegroup.rotation, 0.6, {
            y: this.threegroup.rotation.y + Math.PI * 2, ease: Power2.easeInOut
        });
        // Ears shoot straight up
        TweenMax.to(this.earGroupL.rotation, 0.15, { z: -0.02, x: 0, ease: Back.easeOut });
        TweenMax.to(this.earGroupR.rotation, 0.15, { z:  0.02, x: 0, ease: Back.easeOut });
        // Eyes wide
        TweenMax.to(this.eyeL.scale, 0.12, { y: 1.5, z: 1.3, ease: Back.easeOut });
        TweenMax.to(this.eyeR.scale, 0.12, { y: 1.5, z: 1.3, ease: Back.easeOut });
        // Nose twitches rapidly
        TweenMax.to(this.nose.position, 0.08, { y: -1.5, repeat: 6, yoyo: true, ease: Power1.easeInOut });

        setTimeout(() => {
            TweenMax.to(_this.eyeL.scale, 0.3, { y: 1, z: 1, ease: Back.easeOut });
            TweenMax.to(_this.eyeR.scale, 0.3, { y: 1, z: 1, ease: Back.easeOut });
            _this.isReacting = false;
        }, 1400);
    }
}
