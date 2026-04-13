import * as THREE from 'three';
import { makeCube, mat, shadowCast } from './utils.js';

export class Pig {
    constructor() {
        this.isReacting = false;
        this.threegroup = new THREE.Group();
        this.threegroup.userData.animal = this;

        const pink      = mat(0xffb6c1);
        const midPink   = mat(0xf49bae);
        const deepPink  = mat(0xe0748a);
        const blush     = mat(0xffd0dc, { transparent: true, opacity: 0.75 });
        const black     = mat(0x1c1c1c);
        const white     = mat(0xf8f4f0);
        const cream     = mat(0xfff0e0);

        // ── Body ──────────────────────────────────────────────────────
        this.body   = makeCube(pink,    26, 22, 34, 0, 0, 0, 0, 0, 0);
        this.belly  = makeCube(cream,   18, 16,  5, 0, -4, 17.5, 0, 0, 0);
        this.rump   = makeCube(midPink, 22, 18, 10, 0, -2, -19, 0, 0, 0);

        // ── Head ──────────────────────────────────────────────────────
        this.headGroup = new THREE.Group();
        this.headGroup.position.set(0, 7, 22);

        this.skull  = makeCube(pink, 22, 20, 20, 0, 0, 0, 0, 0, 0);

        // Distinctive round snout
        this.snoutGroup = new THREE.Group();
        this.snoutGroup.position.set(0, -5, 10);
        this.snout       = makeCube(deepPink, 13, 11, 9, 0, 0, 0, 0, 0, 0);
        this.snoutRing   = makeCube(midPink,  15, 13, 4, 0, 0, 4.5, 0, 0, 0);
        this.nostrilL    = makeCube(black, 2.5, 3.5, 3, 3,  0, 5, 0, 0, 0);
        this.nostrilR    = makeCube(black, 2.5, 3.5, 3, -3, 0, 5, 0, 0, 0);
        this.snoutGroup.add(this.snout, this.snoutRing, this.nostrilL, this.nostrilR);

        // Eyes
        this.eyeL   = makeCube(black, 3.5, 4.5, 4.5,  7, 3, 10.5, 0, 0, 0);
        this.eyeR   = makeCube(black, 3.5, 4.5, 4.5, -7, 3, 10.5, 0, 0, 0);
        this.shineL = makeCube(white, 1.4, 1.4, 1.4,  7.5, 4.2, 11.2, 0, 0, 0);
        this.shineR = makeCube(white, 1.4, 1.4, 1.4, -7.5, 4.2, 11.2, 0, 0, 0);

        // Blush cheeks
        this.cheekL = makeCube(blush, 8, 6, 2,  9, -2, 10, 0, 0, 0);
        this.cheekR = makeCube(blush, 8, 6, 2, -9, -2, 10, 0, 0, 0);

        // Floppy ears
        this.earGroupL = new THREE.Group();
        this.earGroupL.position.set(9, 9, -2);
        this.earOuterL = makeCube(pink,    8, 9, 5, 0, -4, 0, 0, 0, 0.15);
        this.earInnerL = makeCube(deepPink, 5, 6, 3, 0, -4, 1.5, 0, 0, 0.15);
        this.earGroupL.add(this.earOuterL, this.earInnerL);

        this.earGroupR = new THREE.Group();
        this.earGroupR.position.set(-9, 9, -2);
        this.earOuterR = makeCube(pink,    8, 9, 5, 0, -4, 0, 0, 0, -0.15);
        this.earInnerR = makeCube(deepPink, 5, 6, 3, 0, -4, 1.5, 0, 0, -0.15);
        this.earGroupR.add(this.earOuterR, this.earInnerR);

        this.headGroup.add(this.skull, this.snoutGroup,
            this.eyeL, this.eyeR, this.shineL, this.shineR,
            this.cheekL, this.cheekR,
            this.earGroupL, this.earGroupR);

        // ── Legs ──────────────────────────────────────────────────────
        this.legFL = makeCube(pink,    7, 12, 7,  9, -11, 12, 0, 0, 0);
        this.legFR = makeCube(pink,    7, 12, 7, -9, -11, 12, 0, 0, 0);
        this.legBL = makeCube(midPink, 7, 12, 7,  9, -11, -12, 0, 0, 0);
        this.legBR = makeCube(midPink, 7, 12, 7, -9, -11, -12, 0, 0, 0);
        this.hoofFL = makeCube(deepPink, 9, 5, 9,  9, -17, 13, 0, 0, 0);
        this.hoofFR = makeCube(deepPink, 9, 5, 9, -9, -17, 13, 0, 0, 0);
        this.hoofBL = makeCube(deepPink, 9, 5, 9,  9, -17, -12, 0, 0, 0);
        this.hoofBR = makeCube(deepPink, 9, 5, 9, -9, -17, -12, 0, 0, 0);

        // ── Curly tail ────────────────────────────────────────────────
        this.tailGroup = new THREE.Group();
        this.tailGroup.position.set(0, 4, -18);
        this.tailSeg1 = makeCube(deepPink, 4, 4, 6, 0,  0, -2, 0.3, 0.5, 0);
        this.tailSeg2 = makeCube(midPink,  4, 4, 5, 3, -3, -5, 0.6, 0.8, 0);
        this.tailSeg3 = makeCube(pink,     3, 3, 4, 5, -6, -3, 0.9, 1.0, 0);
        this.tailTip  = makeCube(deepPink, 2, 2, 3, 4, -8,  0, 1.2, 1.2, 0);
        this.tailGroup.add(this.tailSeg1, this.tailSeg2, this.tailSeg3, this.tailTip);

        this.threegroup.add(this.body, this.belly, this.rump, this.headGroup,
            this.legFL, this.legFR, this.legBL, this.legBR,
            this.hoofFL, this.hoofFR, this.hoofBL, this.hoofBR,
            this.tailGroup);

        shadowCast(this.threegroup);
    }

    update(t) {
        if (this.isReacting) return;
        this.threegroup.position.y  = -20 + Math.sin(t * 3.5) * 1.5;
        this.headGroup.rotation.x   =  Math.sin(t * 2.5) * 0.06;
        this.tailGroup.rotation.y   =  Math.sin(t * 7)   * 0.5;
        this.earGroupL.rotation.z   = -0.15 + Math.sin(t * 2) * 0.12;
        this.earGroupR.rotation.z   =  0.15 - Math.sin(t * 2) * 0.12;
        this.snoutGroup.position.z  =  10 + Math.sin(t * 9) * 0.4; // sniff
    }

    react() {
        if (this.isReacting) return;
        this.isReacting = true;
        const _this = this;
        const baseY = this.threegroup.position.y;
        const baseSnout = 10;

        // OINK! Jump up
        TweenMax.to(this.threegroup.position, 0.25, {
            y: baseY + 50, ease: Back.easeOut,
            onComplete() {
                TweenMax.to(_this.threegroup.position, 0.5, { y: baseY, ease: Bounce.easeOut });
            }
        });
        // Head tilts back + snout wiggles rapidly
        TweenMax.to(this.headGroup.rotation, 0.2, { x: -0.3, ease: Back.easeOut });
        TweenMax.to(this.snoutGroup.position, 0.07, { z: baseSnout + 2, repeat: 10, yoyo: true, ease: Power1.easeInOut });
        // Ears flap
        TweenMax.to(this.earGroupL.rotation, 0.12, { z: -0.5, repeat: 6, yoyo: true, ease: Power1.easeInOut });
        TweenMax.to(this.earGroupR.rotation, 0.12, { z:  0.5, repeat: 6, yoyo: true, ease: Power1.easeInOut });
        // Eyes widen
        TweenMax.to(this.eyeL.scale, 0.12, { y: 1.5, z: 1.5, ease: Back.easeOut });
        TweenMax.to(this.eyeR.scale, 0.12, { y: 1.5, z: 1.5, ease: Back.easeOut });
        // Tail uncurls and re-curls
        TweenMax.to(this.tailGroup.rotation, 0.25, { y: 1.8, ease: Back.easeOut,
            onComplete() {
                TweenMax.to(_this.tailGroup.rotation, 0.4, { y: 0, ease: Elastic.easeOut });
            }
        });

        setTimeout(() => {
            TweenMax.to(_this.headGroup.rotation, 0.4, { x: 0, ease: Back.easeOut });
            TweenMax.to(_this.eyeL.scale, 0.3, { y: 1, z: 1, ease: Back.easeOut });
            TweenMax.to(_this.eyeR.scale, 0.3, { y: 1, z: 1, ease: Back.easeOut });
            _this.isReacting = false;
        }, 1400);
    }
}
