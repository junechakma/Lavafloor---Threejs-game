import * as THREE from 'three';
import { makeCube, mat, shadowCast } from './utils.js';

export class Elephant {
    constructor() {
        this.isReacting = false;
        this.threegroup = new THREE.Group();
        this.threegroup.userData.animal = this;

        const grey      = mat(0x888080);
        const darkGrey  = mat(0x605858);
        const lightGrey = mat(0xb0a8a0);
        const white     = mat(0xf0ede0);
        const black     = mat(0x1a1a1a);
        const pink      = mat(0xffb6c1, { transparent: true, opacity: 0.7 });
        const ivory     = mat(0xfff8d6);

        // ── Body ──────────────────────────────────────────────────────
        this.body   = makeCube(grey, 40, 34, 44, 0, 0, 0, 0, 0, 0);
        this.rump   = makeCube(grey, 38, 30, 16, 0, -2, -28, 0, 0, 0);
        this.belly  = makeCube(lightGrey, 28, 20, 8, 0, -6, 22.5, 0, 0, 0);

        // ── Head ──────────────────────────────────────────────────────
        this.headGroup = new THREE.Group();
        this.headGroup.position.set(0, 12, 28);

        this.skull  = makeCube(grey, 28, 28, 26, 0, 0, 0, 0, 0, 0);
        this.forehead = makeCube(lightGrey, 22, 10, 4, 0, 10, 13, 0, 0, 0);

        // Eyes (small & kind)
        this.eyeL   = makeCube(darkGrey, 3, 5, 5,  11, 4, 13.5, 0, 0, 0);
        this.eyeR   = makeCube(darkGrey, 3, 5, 5, -11, 4, 13.5, 0, 0, 0);
        this.pupilL = makeCube(black, 2, 3, 3,  11, 4, 15, 0, 0, 0);
        this.pupilR = makeCube(black, 2, 3, 3, -11, 4, 15, 0, 0, 0);
        this.shineL = makeCube(white, 1.2, 1.2, 1.2,  11.5, 5, 15.5, 0, 0, 0);
        this.shineR = makeCube(white, 1.2, 1.2, 1.2, -11.5, 5, 15.5, 0, 0, 0);
        // Eyelid creases
        this.lidL   = makeCube(darkGrey, 7, 1, 0.5,  11, 7, 13.5, 0, 0, 0);
        this.lidR   = makeCube(darkGrey, 7, 1, 0.5, -11, 7, 13.5, 0, 0, 0);

        // Blush
        this.cheekL = makeCube(pink, 8, 6, 2,  13, -2, 13, 0, 0, 0);
        this.cheekR = makeCube(pink, 8, 6, 2, -13, -2, 13, 0, 0, 0);

        // ── Ears (large flaps) ────────────────────────────────────────
        this.earGroupL = new THREE.Group();
        this.earGroupL.position.set(18, 2, 10);
        this.earL      = makeCube(grey,      5, 30, 24, 0, 0, 0, 0, 0.35, 0);
        this.earLInner = makeCube(lightGrey, 3, 24, 18, 0, 0, 2.5, 0, 0.35, 0);
        this.earGroupL.add(this.earL, this.earLInner);

        this.earGroupR = new THREE.Group();
        this.earGroupR.position.set(-18, 2, 10);
        this.earR      = makeCube(grey,      5, 30, 24, 0, 0, 0, 0, -0.35, 0);
        this.earRInner = makeCube(lightGrey, 3, 24, 18, 0, 0, 2.5, 0, -0.35, 0);
        this.earGroupR.add(this.earR, this.earRInner);

        // ── Trunk (multi-segment for curling) ─────────────────────────
        this.trunkGroup = new THREE.Group();
        this.trunkGroup.position.set(0, -8, 14);

        this.trunkSeg1 = new THREE.Group(); // root segment
        this.trunkSeg1.position.set(0, 0, 0);
        const ts1 = makeCube(grey, 9, 12, 9, 0, -5, 0, 0, 0, 0);
        this.trunkSeg1.add(ts1);

        this.trunkSeg2 = new THREE.Group(); // mid
        this.trunkSeg2.position.set(0, -10, 0);
        const ts2 = makeCube(grey, 8, 12, 8, 0, -5, 0, 0, 0, 0);
        this.trunkSeg2.add(ts2);
        this.trunkSeg1.add(this.trunkSeg2);

        this.trunkSeg3 = new THREE.Group(); // tip
        this.trunkSeg3.position.set(0, -10, 0);
        const ts3 = makeCube(lightGrey, 6, 10, 6, 0, -4, 0, 0, 0, 0);
        this.trunkSeg3.add(ts3);
        this.trunkSeg2.add(this.trunkSeg3);

        this.trunkGroup.add(this.trunkSeg1);

        // Tusks
        this.tuskL = makeCube(ivory, 3, 10, 3,  7, -5, 16, 0.25, 0, 0.25);
        this.tuskR = makeCube(ivory, 3, 10, 3, -7, -5, 16, 0.25, 0, -0.25);

        this.headGroup.add(this.skull, this.forehead,
            this.eyeL, this.eyeR, this.pupilL, this.pupilR, this.shineL, this.shineR,
            this.lidL, this.lidR, this.cheekL, this.cheekR,
            this.earGroupL, this.earGroupR,
            this.trunkGroup, this.tuskL, this.tuskR);

        // ── Legs ──────────────────────────────────────────────────────
        this.legFL = makeCube(grey, 12, 18, 12,  11, -17, 14, 0, 0, 0);
        this.legFR = makeCube(grey, 12, 18, 12, -11, -17, 14, 0, 0, 0);
        this.legBL = makeCube(grey, 12, 18, 12,  11, -17, -14, 0, 0, 0);
        this.legBR = makeCube(grey, 12, 18, 12, -11, -17, -14, 0, 0, 0);
        this.hoofFL = makeCube(darkGrey, 14, 6, 14,  11, -25, 15, 0, 0, 0);
        this.hoofFR = makeCube(darkGrey, 14, 6, 14, -11, -25, 15, 0, 0, 0);
        this.hoofBL = makeCube(darkGrey, 14, 6, 14,  11, -25, -14, 0, 0, 0);
        this.hoofBR = makeCube(darkGrey, 14, 6, 14, -11, -25, -14, 0, 0, 0);

        this.threegroup.add(this.body, this.rump, this.belly, this.headGroup,
            this.legFL, this.legFR, this.legBL, this.legBR,
            this.hoofFL, this.hoofFR, this.hoofBL, this.hoofBR);

        shadowCast(this.threegroup);
    }

    update(t) {
        if (this.isReacting) return;
        this.threegroup.position.y      = -10 + Math.sin(t * 1.4) * 1.5;
        this.trunkSeg1.rotation.x       = -0.15 + Math.sin(t * 2) * 0.12;
        this.trunkSeg2.rotation.x       = -0.1  + Math.sin(t * 2 + 0.5) * 0.1;
        this.earGroupL.rotation.y       =  0.35 + Math.sin(t * 2.5) * 0.18;
        this.earGroupR.rotation.y       = -0.35 - Math.sin(t * 2.5) * 0.18;
        this.headGroup.rotation.x       =  Math.sin(t * 0.8) * 0.04;
    }

    react() {
        if (this.isReacting) return;
        this.isReacting = true;
        const _this = this;

        // Trunk raises high — trumpet pose!
        TweenMax.to(this.trunkSeg1.rotation, 0.3, { x: -1.2, ease: Back.easeOut });
        TweenMax.to(this.trunkSeg2.rotation, 0.3, { x: -0.8, ease: Back.easeOut });
        TweenMax.to(this.trunkSeg3.rotation, 0.3, { x: -0.4, ease: Back.easeOut });
        // Head tilts back
        TweenMax.to(this.headGroup.rotation, 0.3, { x: -0.3, ease: Back.easeOut });
        // Ears spread wide
        TweenMax.to(this.earGroupL.rotation, 0.3, { y: 0.9, ease: Back.easeOut });
        TweenMax.to(this.earGroupR.rotation, 0.3, { y: -0.9, ease: Back.easeOut });
        // Body rocks up
        TweenMax.to(this.threegroup.position, 0.3, {
            y: this.threegroup.position.y + 12, ease: Back.easeOut,
            onComplete() {
                TweenMax.to(_this.threegroup.position, 0.5, {
                    y: _this.threegroup.position.y - 12, ease: Bounce.easeOut
                });
            }
        });
        // Eyes wide
        TweenMax.to(this.eyeL.scale, 0.15, { y: 1.6, z: 1.4, ease: Back.easeOut });
        TweenMax.to(this.eyeR.scale, 0.15, { y: 1.6, z: 1.4, ease: Back.easeOut });

        setTimeout(() => {
            TweenMax.to(_this.trunkSeg1.rotation, 0.6, { x: -0.15, ease: Elastic.easeOut });
            TweenMax.to(_this.trunkSeg2.rotation, 0.6, { x: -0.1,  ease: Elastic.easeOut });
            TweenMax.to(_this.trunkSeg3.rotation, 0.6, { x: 0,     ease: Elastic.easeOut });
            TweenMax.to(_this.headGroup.rotation, 0.5, { x: 0, ease: Back.easeOut });
            TweenMax.to(_this.earGroupL.rotation, 0.5, { y:  0.35, ease: Back.easeOut });
            TweenMax.to(_this.earGroupR.rotation, 0.5, { y: -0.35, ease: Back.easeOut });
            TweenMax.to(_this.eyeL.scale, 0.4, { y: 1, z: 1, ease: Back.easeOut });
            TweenMax.to(_this.eyeR.scale, 0.4, { y: 1, z: 1, ease: Back.easeOut });
            _this.isReacting = false;
        }, 1500);
    }
}
