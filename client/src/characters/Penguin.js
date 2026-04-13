import * as THREE from 'three';
import { makeCube, mat, shadowCast } from './utils.js';

export class Penguin {
    constructor() {
        this.isReacting = false;
        this.threegroup = new THREE.Group();
        this.threegroup.userData.animal = this;

        const tux    = mat(0x1c1c22);
        const white  = mat(0xf5f5f0);
        const orange = mat(0xff8c00);
        const yellow = mat(0xffd700);
        const black  = mat(0x0a0a0a);
        const pink   = mat(0xffb6c1, { transparent: true, opacity: 0.75 });
        const blue   = mat(0x4488cc); // bowtie
        const red    = mat(0xcc2244); // bowtie alternate

        // ── Body ──────────────────────────────────────────────────────
        this.body   = makeCube(tux,   22, 32, 22, 0, 0, 0, 0, 0, 0);
        this.belly  = makeCube(white, 16, 26,  5, 0, -2, 11.5, 0, 0, 0);
        this.bellyLow = makeCube(white, 12, 8,  4, 0, -13, 11.5, 0, 0, 0);

        // ── Head ──────────────────────────────────────────────────────
        this.headGroup = new THREE.Group();
        this.headGroup.position.set(0, 20, 0);

        this.skull  = makeCube(tux,   20, 18, 20, 0, 0, 0, 0, 0, 0);
        this.face   = makeCube(white, 14, 12,  4, 0, -2, 10.5, 0, 0, 0);

        // Eyes + shine
        this.eyeL   = makeCube(black, 3, 4, 4,  5.5, 1, 12, 0, 0, 0);
        this.eyeR   = makeCube(black, 3, 4, 4, -5.5, 1, 12, 0, 0, 0);
        this.shineL = makeCube(white, 1.4, 1.4, 1.4,  6, 2, 12.8, 0, 0, 0);
        this.shineR = makeCube(white, 1.4, 1.4, 1.4, -6, 2, 12.8, 0, 0, 0);

        // Beak (triangle-ish with two cubes)
        this.beakTop = makeCube(orange, 8,  4, 7, 0, -3, 13, 0.12, 0, 0);
        this.beakBot = makeCube(orange, 7,  3, 5, 0, -6, 13, -0.08, 0, 0);

        // Blush
        this.cheekL = makeCube(pink, 6, 4, 2,  8, -4, 11, 0, 0, 0);
        this.cheekR = makeCube(pink, 6, 4, 2, -8, -4, 11, 0, 0, 0);

        this.headGroup.add(this.skull, this.face,
            this.eyeL, this.eyeR, this.shineL, this.shineR,
            this.beakTop, this.beakBot, this.cheekL, this.cheekR);

        // ── Bow tie (formal!) ─────────────────────────────────────────
        this.bowLeft  = makeCube(red, 6, 4, 3, -5, 13, 12, 0, 0, 0.3);
        this.bowRight = makeCube(red, 6, 4, 3,  5, 13, 12, 0, 0, -0.3);
        this.bowCenter = makeCube(blue, 3, 3, 3,  0, 13, 12.5, 0, 0, 0);

        // ── Wings (flippers) ─────────────────────────────────────────
        this.wingGroupL = new THREE.Group();
        this.wingGroupL.position.set(13, 4, 0);
        this.wingL = makeCube(tux, 5, 22, 11, 0, -9, 0, 0, 0, 0.22);
        this.wingGroupL.add(this.wingL);

        this.wingGroupR = new THREE.Group();
        this.wingGroupR.position.set(-13, 4, 0);
        this.wingR = makeCube(tux, 5, 22, 11, 0, -9, 0, 0, 0, -0.22);
        this.wingGroupR.add(this.wingR);

        // ── Feet ──────────────────────────────────────────────────────
        this.footL  = makeCube(orange,  9, 5, 14,  6, -17,  6, 0, 0, 0);
        this.footR  = makeCube(orange,  9, 5, 14, -6, -17,  6, 0, 0, 0);
        // Toe details
        this.toeLL = makeCube(orange, 3, 2, 5,  4, -20,  9, 0, 0.1, 0);
        this.toeLR = makeCube(orange, 3, 2, 5,  8, -20,  9, 0, -0.1, 0);
        this.toeRL = makeCube(orange, 3, 2, 5, -4, -20,  9, 0, 0.1, 0);
        this.toeRR = makeCube(orange, 3, 2, 5, -8, -20,  9, 0, -0.1, 0);

        this.threegroup.add(this.body, this.belly, this.bellyLow, this.headGroup,
            this.bowLeft, this.bowRight, this.bowCenter,
            this.wingGroupL, this.wingGroupR,
            this.footL, this.footR, this.toeLL, this.toeLR, this.toeRL, this.toeRR);

        shadowCast(this.threegroup);
    }

    update(t) {
        if (this.isReacting) return;
        this.threegroup.position.y = -15 + Math.abs(Math.sin(t * 5.5)) * 4;
        this.threegroup.rotation.z =  Math.sin(t * 5.5) * 0.1;
        this.wingGroupL.rotation.z =  0.22 + Math.abs(Math.sin(t * 5.5)) * 0.22;
        this.wingGroupR.rotation.z = -0.22 - Math.abs(Math.sin(t * 5.5)) * 0.22;
        this.headGroup.rotation.z  =  Math.sin(t * 5.5) * 0.06;
    }

    react() {
        if (this.isReacting) return;
        this.isReacting = true;
        const _this = this;
        const baseY = this.threegroup.position.y;
        let spins = 0;

        function doSpin() {
            if (spins >= 2) {
                // Settle back
                TweenMax.to(_this.threegroup.rotation, 0.4, { z: 0, ease: Back.easeOut });
                TweenMax.to(_this.wingGroupL.rotation, 0.3, { z:  0.22, ease: Back.easeOut });
                TweenMax.to(_this.wingGroupR.rotation, 0.3, { z: -0.22, ease: Back.easeOut });
                _this.isReacting = false;
                return;
            }
            spins++;
            TweenMax.to(_this.threegroup.rotation, 0.3, {
                y: _this.threegroup.rotation.y + Math.PI * 2,
                ease: Power2.easeInOut,
                onComplete: doSpin
            });
        }

        // Hop up
        TweenMax.to(this.threegroup.position, 0.22, {
            y: baseY + 45, ease: Back.easeOut,
            onComplete() {
                TweenMax.to(_this.threegroup.position, 0.4, { y: baseY, ease: Bounce.easeOut });
            }
        });
        // Wings flap fast
        TweenMax.to(this.wingGroupL.rotation, 0.1, { z: 0.9, repeat: 8, yoyo: true, ease: Power1.easeInOut });
        TweenMax.to(this.wingGroupR.rotation, 0.1, { z: -0.9, repeat: 8, yoyo: true, ease: Power1.easeInOut });
        // Spin!
        setTimeout(doSpin, 350);
    }
}
