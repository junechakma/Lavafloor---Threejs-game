import * as THREE from 'three';
import { makeCube, mat, shadowCast } from './utils.js';

export class Panda {
    constructor() {
        this.isReacting = false;
        this.threegroup = new THREE.Group();
        this.threegroup.userData.animal = this;

        const white  = mat(0xf8f8f5);
        const black  = mat(0x242020);
        const cream  = mat(0xf0ead2);
        const pink   = mat(0xffb6c1, { transparent: true, opacity: 0.8 });

        // ── Body ──────────────────────────────────────────────────────
        this.body       = makeCube(white, 36, 38, 46, 0, 0, 0, 0, 0, 0);
        this.belly      = makeCube(cream, 22, 26, 6, 0, -4, 23.5, 0, 0, 0);
        this.shoulders  = makeCube(black, 40, 10, 18, 0, 14, 16, 0, 0, 0);

        // ── Head ──────────────────────────────────────────────────────
        this.headGroup = new THREE.Group();
        this.headGroup.position.set(0, 24, 22);

        this.face    = makeCube(white, 28, 28, 26, 0, 0, 0, 0, 0, 0);
        this.muzzle  = makeCube(white, 14, 10, 10, 0, -5, 13.5, 0, 0, 0);
        this.nose    = makeCube(black, 5,  4,  4,  0, -3, 18.5, 0, 0, 0);

        // Eye patches + eyes + shines
        this.eyePatL = makeCube(black, 9, 11, 3, 8.5,  2, 13.5, 0, 0, -0.25);
        this.eyePatR = makeCube(black, 9, 11, 3, -8.5, 2, 13.5, 0, 0,  0.25);
        this.eyeL    = makeCube(white, 3,  3,  3, 8.5,  3, 15,   0, 0, 0);
        this.eyeR    = makeCube(white, 3,  3,  3, -8.5, 3, 15,   0, 0, 0);
        this.eyeShineL = makeCube(white, 1.5, 1.5, 1.5, 9,  4, 15.8, 0, 0, 0);
        this.eyeShineR = makeCube(white, 1.5, 1.5, 1.5, -9, 4, 15.8, 0, 0, 0);

        // Mouth (happy W)
        this.mouthL  = makeCube(black, 4, 1.2, 1.2, 3,  -9, 18.5, 0, 0,  0.3);
        this.mouthR  = makeCube(black, 4, 1.2, 1.2, -3, -9, 18.5, 0, 0, -0.3);

        // Blush
        this.cheekL  = makeCube(pink, 8, 6, 2, 12,  -6, 13, 0, 0, 0);
        this.cheekR  = makeCube(pink, 8, 6, 2, -12, -6, 13, 0, 0, 0);

        // Ears
        this.earL    = makeCube(black, 10, 10, 5, 12,  14, 10, 0, 0,  0.18);
        this.earR    = makeCube(black, 10, 10, 5, -12, 14, 10, 0, 0, -0.18);
        this.earLInner = makeCube(mat(0x3a3030), 6, 6, 3, 12,  14, 12, 0, 0,  0.18);
        this.earRInner = makeCube(mat(0x3a3030), 6, 6, 3, -12, 14, 12, 0, 0, -0.18);

        this.headGroup.add(this.face, this.muzzle, this.nose,
            this.eyePatL, this.eyePatR, this.eyeL, this.eyeR, this.eyeShineL, this.eyeShineR,
            this.mouthL, this.mouthR, this.cheekL, this.cheekR,
            this.earL, this.earR, this.earLInner, this.earRInner);

        // ── Arms ──────────────────────────────────────────────────────
        this.armGroupL = new THREE.Group();
        this.armGroupL.position.set(20, 10, 18);
        this.armL      = makeCube(black, 10, 24, 10, 0, -10, 0, 0, 0, 0.2);
        this.pawL      = makeCube(black, 12, 8,  12, 0, -22, 0, 0, 0, 0);
        this.armGroupL.add(this.armL, this.pawL);

        this.armGroupR = new THREE.Group();
        this.armGroupR.position.set(-20, 10, 18);
        this.armR      = makeCube(black, 10, 24, 10, 0, -10, 0, 0, 0, -0.2);
        this.pawR      = makeCube(black, 12, 8,  12, 0, -22, 0, 0, 0, 0);
        this.armGroupR.add(this.armR, this.pawR);

        // ── Legs ──────────────────────────────────────────────────────
        this.legFL = makeCube(black, 14, 26, 14, 14,  -19, 14, 0, 0, 0);
        this.legFR = makeCube(black, 14, 26, 14, -14, -19, 14, 0, 0, 0);
        this.legBL = makeCube(black, 14, 26, 14, 14,  -19, -14, 0, 0, 0);
        this.legBR = makeCube(black, 14, 26, 14, -14, -19, -14, 0, 0, 0);

        this.threegroup.add(this.body, this.belly, this.shoulders, this.headGroup,
            this.armGroupL, this.armGroupR,
            this.legFL, this.legFR, this.legBL, this.legBR);

        shadowCast(this.threegroup);
    }

    update(t) {
        if (this.isReacting) return;
        this.threegroup.position.y = -10 + Math.sin(t * 2.8) * 1.8;
        this.headGroup.rotation.x  =  Math.sin(t * 1.4) * 0.05;
        this.headGroup.rotation.z  =  Math.sin(t * 1.0) * 0.04;
        this.armGroupL.rotation.z  = -0.2 + Math.sin(t * 1.4) * 0.1;
        this.armGroupR.rotation.z  =  0.2 - Math.sin(t * 1.4) * 0.1;
    }

    react() {
        if (this.isReacting) return;
        this.isReacting = true;
        const _this  = this;
        const baseY  = this.threegroup.position.y;
        const baseRZ = this.threegroup.rotation.z;

        // Happy side wobble
        TweenMax.to(this.threegroup.rotation, 0.2, {
            z: baseRZ + 0.35, ease: Back.easeOut,
            onComplete() {
                TweenMax.to(_this.threegroup.rotation, 0.2, {
                    z: baseRZ - 0.35, ease: Back.easeOut,
                    onComplete() {
                        TweenMax.to(_this.threegroup.rotation, 0.2, {
                            z: baseRZ + 0.2, ease: Back.easeOut,
                            onComplete() {
                                TweenMax.to(_this.threegroup.rotation, 0.3, { z: baseRZ, ease: Back.easeOut });
                            }
                        });
                    }
                });
            }
        });
        // Arms raise excitedly
        TweenMax.to(this.armGroupL.rotation, 0.25, { z: -1.0, ease: Back.easeOut });
        TweenMax.to(this.armGroupR.rotation, 0.25, { z:  1.0, ease: Back.easeOut });
        // Little bounce
        TweenMax.to(this.threegroup.position, 0.2, {
            y: baseY + 18, ease: Back.easeOut,
            onComplete() {
                TweenMax.to(_this.threegroup.position, 0.35, { y: baseY, ease: Bounce.easeOut });
            }
        });
        // Eyes squint happily
        TweenMax.to(this.eyeL.scale, 0.2, { y: 0.3, ease: Strong.easeOut });
        TweenMax.to(this.eyeR.scale, 0.2, { y: 0.3, ease: Strong.easeOut });
        TweenMax.to(this.eyePatL.scale, 0.2, { y: 0.6, ease: Strong.easeOut });
        TweenMax.to(this.eyePatR.scale, 0.2, { y: 0.6, ease: Strong.easeOut });

        setTimeout(() => {
            TweenMax.to(_this.armGroupL.rotation, 0.4, { z: -0.2, ease: Back.easeOut });
            TweenMax.to(_this.armGroupR.rotation, 0.4, { z:  0.2, ease: Back.easeOut });
            TweenMax.to(_this.eyeL.scale, 0.35, { y: 1, ease: Back.easeOut });
            TweenMax.to(_this.eyeR.scale, 0.35, { y: 1, ease: Back.easeOut });
            TweenMax.to(_this.eyePatL.scale, 0.35, { y: 1, ease: Back.easeOut });
            TweenMax.to(_this.eyePatR.scale, 0.35, { y: 1, ease: Back.easeOut });
            _this.isReacting = false;
        }, 1200);
    }
}
