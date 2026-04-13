import * as THREE from 'three';
import { makeCube, mat, shadowCast } from './utils.js';

export class Fox {
    constructor() {
        this.isReacting = false;
        this.threegroup = new THREE.Group();
        this.threegroup.userData.animal = this;

        const orange  = mat(0xd05428);
        const rust    = mat(0xa83a18);
        const white   = mat(0xf5f0e8);
        const black   = mat(0x1c1c1c);
        const pink    = mat(0xffb6c1, { transparent: true, opacity: 0.8 });
        const cream   = mat(0xfff0d0);

        // ── Body ──────────────────────────────────────────────────────
        this.body   = makeCube(orange, 20, 18, 30, 0, 0, 0, 0, 0, 0);
        this.chest  = makeCube(white,  14, 14, 10, 0, -2, 15, 0, 0, 0);
        this.belly  = makeCube(cream,  10, 10,  4, 0, -4, 16, 0, 0, 0);

        // ── Head ──────────────────────────────────────────────────────
        this.headGroup = new THREE.Group();
        this.headGroup.position.set(0, 12, 18);

        this.skull  = makeCube(orange, 18, 16, 16, 0, 0, 0, 0, 0, 0);
        // Fox snout tapers forward
        this.snoutBack  = makeCube(white, 11, 8, 10, 0, -3, 8, 0, 0, 0);
        this.snoutFront = makeCube(white,  8, 6,  6, 0, -4, 14, 0, 0, 0);
        this.nose = makeCube(black, 4, 3, 3, 0, -2, 18, 0, 0, 0);

        // Ears (big triangular)
        this.earGroupL = new THREE.Group();
        this.earGroupL.position.set(7, 8, -3);
        this.earOuterL = makeCube(orange, 5, 9, 3, 0, 4, 0, 0, 0, 0.18);
        this.earInnerL = makeCube(mat(0xff6b6b), 3, 6, 2, 0, 4, 1.2, 0, 0, 0.18);
        this.earGroupL.add(this.earOuterL, this.earInnerL);

        this.earGroupR = new THREE.Group();
        this.earGroupR.position.set(-7, 8, -3);
        this.earOuterR = makeCube(orange, 5, 9, 3, 0, 4, 0, 0, 0, -0.18);
        this.earInnerR = makeCube(mat(0xff6b6b), 3, 6, 2, 0, 4, 1.2, 0, 0, -0.18);
        this.earGroupR.add(this.earOuterR, this.earInnerR);

        // Black ear tips
        this.earTipL = makeCube(black, 4, 3, 2.5, 7,  16, -3, 0, 0, 0.18);
        this.earTipR = makeCube(black, 4, 3, 2.5, -7, 16, -3, 0, 0, -0.18);

        // Eyes
        this.eyeL   = makeCube(mat(0xd4a017), 3, 5, 5,  6.5, 1, 8.5, 0, 0, 0);
        this.eyeR   = makeCube(mat(0xd4a017), 3, 5, 5, -6.5, 1, 8.5, 0, 0, 0);
        this.pupilL = makeCube(black, 2, 4, 5,  6.5, 1, 9.5, 0, 0, 0);
        this.pupilR = makeCube(black, 2, 4, 5, -6.5, 1, 9.5, 0, 0, 0);
        this.shineL = makeCube(white, 1.2, 1.2, 1.2,  7, 2, 10, 0, 0, 0);
        this.shineR = makeCube(white, 1.2, 1.2, 1.2, -7, 2, 10, 0, 0, 0);

        // Blush cheeks
        this.cheekL = makeCube(pink, 6, 4, 2,  7.5, -3, 8, 0, 0, 0);
        this.cheekR = makeCube(pink, 6, 4, 2, -7.5, -3, 8, 0, 0, 0);

        // Whiskers
        const wMat = mat(0xf0e0c0);
        this.wLL = makeCube(wMat, 12, 0.6, 0.6, -12, -3, 17, 0, 0, 0.05);
        this.wLM = makeCube(wMat, 12, 0.6, 0.6, -12, -4.5, 17, 0, 0, 0);
        this.wRL = makeCube(wMat, 12, 0.6, 0.6,  12, -3, 17, 0, 0, -0.05);
        this.wRM = makeCube(wMat, 12, 0.6, 0.6,  12, -4.5, 17, 0, 0, 0);

        this.headGroup.add(this.skull, this.snoutBack, this.snoutFront, this.nose,
            this.earGroupL, this.earGroupR, this.earTipL, this.earTipR,
            this.eyeL, this.eyeR, this.pupilL, this.pupilR, this.shineL, this.shineR,
            this.cheekL, this.cheekR, this.wLL, this.wLM, this.wRL, this.wRM);

        // ── Legs (black paws) ─────────────────────────────────────────
        this.legFL  = makeCube(orange, 5, 14, 5,  7, -9, 12, 0, 0, 0);
        this.legFR  = makeCube(orange, 5, 14, 5, -7, -9, 12, 0, 0, 0);
        this.legBL  = makeCube(orange, 5, 14, 5,  7, -9, -12, 0, 0, 0);
        this.legBR  = makeCube(orange, 5, 14, 5, -7, -9, -12, 0, 0, 0);
        this.pawFL  = makeCube(black,  7, 4, 8,   7, -16, 14, 0, 0, 0);
        this.pawFR  = makeCube(black,  7, 4, 8,  -7, -16, 14, 0, 0, 0);
        this.pawBL  = makeCube(black,  7, 4, 8,   7, -16, -11, 0, 0, 0);
        this.pawBR  = makeCube(black,  7, 4, 8,  -7, -16, -11, 0, 0, 0);

        // ── Fluffy tail ───────────────────────────────────────────────
        this.tailGroup = new THREE.Group();
        this.tailGroup.position.set(0, 2, -15);

        this.tailBase = makeCube(orange, 9,  9, 20, 0,  0, -8, -Math.PI / 7, 0, 0);
        this.tailMid  = makeCube(rust,   8,  8, 16, 0, -4, -22, -Math.PI / 5, 0, 0);
        this.tailTip  = makeCube(white, 10, 10, 12, 0, -10, -33, -Math.PI / 5, 0, 0);
        // White tail-tip highlight
        this.tailTipEnd = makeCube(mat(0xfff5e8), 7, 7, 6, 0, -14, -38, -Math.PI / 5, 0, 0);

        this.tailGroup.add(this.tailBase, this.tailMid, this.tailTip, this.tailTipEnd);

        this.threegroup.add(this.body, this.chest, this.belly, this.headGroup,
            this.legFL, this.legFR, this.legBL, this.legBR,
            this.pawFL, this.pawFR, this.pawBL, this.pawBR,
            this.tailGroup);

        shadowCast(this.threegroup);
    }

    update(t) {
        if (this.isReacting) return;
        this.threegroup.position.y  = -18 + Math.sin(t * 3)   * 1.5;
        this.tailGroup.rotation.y   =  Math.sin(t * 5)        * 0.45;
        this.headGroup.rotation.y   =  Math.sin(t * 1.5)      * 0.06;
        this.earGroupL.rotation.z   =  Math.sin(t * 2.5)      * 0.1;
        this.earGroupR.rotation.z   = -Math.sin(t * 2.5)      * 0.1;
    }

    react() {
        if (this.isReacting) return;
        this.isReacting = true;
        const _this = this;
        const baseY = this.threegroup.position.y;

        // Playful crouch
        TweenMax.to(this.threegroup.position, 0.2, {
            y: baseY - 8, ease: Strong.easeOut,
            onComplete() {
                // Then pounce forward + up!
                TweenMax.to(_this.threegroup.position, 0.3, {
                    y: baseY + 40, z: _this.threegroup.position.z + 15,
                    ease: Back.easeOut,
                    onComplete() {
                        TweenMax.to(_this.threegroup.position, 0.45, {
                            y: baseY, z: _this.threegroup.position.z - 15,
                            ease: Bounce.easeOut
                        });
                    }
                });
                // Spin during pounce
                TweenMax.to(_this.threegroup.rotation, 0.5, {
                    y: _this.threegroup.rotation.y + Math.PI,
                    ease: Power2.easeInOut
                });
            }
        });
        // Ears perk forward
        TweenMax.to(this.earGroupL.rotation, 0.15, { z: 0.05, x: 0.3, ease: Back.easeOut });
        TweenMax.to(this.earGroupR.rotation, 0.15, { z: -0.05, x: 0.3, ease: Back.easeOut });
        // Tail whips up high
        TweenMax.to(this.tailGroup.rotation, 0.2, { x: -0.7, ease: Back.easeOut });
        // Eyes wide
        TweenMax.to(this.eyeL.scale, 0.12, { y: 1.4, z: 1.4, ease: Back.easeOut });
        TweenMax.to(this.eyeR.scale, 0.12, { y: 1.4, z: 1.4, ease: Back.easeOut });

        setTimeout(() => {
            TweenMax.to(_this.earGroupL.rotation, 0.4, { z: 0, x: 0, ease: Back.easeOut });
            TweenMax.to(_this.earGroupR.rotation, 0.4, { z: 0, x: 0, ease: Back.easeOut });
            TweenMax.to(_this.tailGroup.rotation, 0.5, { x: 0, ease: Back.easeOut });
            TweenMax.to(_this.eyeL.scale, 0.3, { y: 1, z: 1, ease: Back.easeOut });
            TweenMax.to(_this.eyeR.scale, 0.3, { y: 1, z: 1, ease: Back.easeOut });
            _this.isReacting = false;
        }, 1400);
    }
}
