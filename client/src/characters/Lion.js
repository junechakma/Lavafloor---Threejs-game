import * as THREE from 'three';
import { makeCube, mat, shadowCast } from './utils.js';

export class Lion {
    constructor() {
        this.isReacting = false;
        this.threegroup = new THREE.Group();
        this.threegroup.userData.animal = this;

        const gold    = mat(0xe0a83c);
        const amber   = mat(0xc98b20);
        const brown   = mat(0x7a3e1e);
        const darkBrn = mat(0x5a2e10);
        const cream   = mat(0xf3e5ab);
        const black   = mat(0x1c1c1c);
        const pink    = mat(0xffb6c1, { transparent: true, opacity: 0.7 });
        const white   = mat(0xf5f0e0);

        // ── Body ──────────────────────────────────────────────────────
        this.body     = makeCube(gold, 28, 28, 48, 0, 0, 0, 0, 0, 0);
        this.chest    = makeCube(amber, 22, 20, 8, 0, 4, 24.5, 0, 0, 0);

        // ── Head ──────────────────────────────────────────────────────
        this.headGroup = new THREE.Group();
        this.headGroup.position.set(0, 12, 28);

        // Outer mane rings (concentric)
        this.maneOuter  = makeCube(darkBrn, 46, 46, 8, 0, 0, -4, 0, 0, 0);
        this.maneMid    = makeCube(brown,   40, 40, 9, 0, 0, -2, 0, 0, 0);
        this.maneInner  = makeCube(amber,   34, 34, 8, 0, 0,  0, 0, 0, 0);

        this.head    = makeCube(gold, 22, 22, 22, 0, 0,  4, 0, 0, 0);
        this.muzzle  = makeCube(cream, 12, 10, 10, 0, -4, 14, 0, 0, 0);
        this.nose    = makeCube(black, 5,  4,  3, 0, -2, 19, 0, 0, 0);

        // Eyes + shines
        this.eyeL     = makeCube(amber, 4, 6, 6, 7,  2, 14, 0, 0, 0);
        this.eyeR     = makeCube(amber, 4, 6, 6, -7, 2, 14, 0, 0, 0);
        this.pupilL   = makeCube(black, 3, 4, 6, 7,  2, 15, 0, 0, 0);
        this.pupilR   = makeCube(black, 3, 4, 6, -7, 2, 15, 0, 0, 0);
        this.shineL   = makeCube(white, 1.5, 1.5, 1.5, 7.5, 3, 15.8, 0, 0, 0);
        this.shineR   = makeCube(white, 1.5, 1.5, 1.5, -7.5, 3, 15.8, 0, 0, 0);

        // Ears
        this.earL     = makeCube(gold,  6, 6, 3, 12,  12, 1, 0, 0, 0.2);
        this.earR     = makeCube(gold,  6, 6, 3, -12, 12, 1, 0, 0, -0.2);
        this.earLInner = makeCube(pink, 3, 3, 2, 12,  12, 2.5, 0, 0, 0.2);
        this.earRInner = makeCube(pink, 3, 3, 2, -12, 12, 2.5, 0, 0, -0.2);

        // Whiskers
        const wMat = mat(0xd8c890);
        this.wLL = makeCube(wMat, 14, 0.7, 0.7, -14, -5, 18.5, 0, 0, 0.06);
        this.wLM = makeCube(wMat, 14, 0.7, 0.7, -14, -6.5, 18.5, 0, 0, 0);
        this.wLB = makeCube(wMat, 12, 0.7, 0.7, -13, -8,   18.5, 0, 0, -0.06);
        this.wRL = makeCube(wMat, 14, 0.7, 0.7,  14, -5,   18.5, 0, 0, -0.06);
        this.wRM = makeCube(wMat, 14, 0.7, 0.7,  14, -6.5, 18.5, 0, 0, 0);
        this.wRB = makeCube(wMat, 12, 0.7, 0.7,  13, -8,   18.5, 0, 0, 0.06);

        // Mouth / jaw group (animated on roar)
        this.jawGroup = new THREE.Group();
        this.jawGroup.position.set(0, -6, 14);
        this.jaw   = makeCube(gold,  10, 8, 10, 0, -3, 0, 0, 0, 0);
        this.teeth = makeCube(white,  8, 3,  2, 0, -1, 5.5, 0, 0, 0);
        this.tongue = makeCube(mat(0xd9526e), 6, 3, 6, 0, -4, 4, 0, 0, 0);
        this.jawGroup.add(this.jaw, this.teeth, this.tongue);

        this.headGroup.add(this.maneOuter, this.maneMid, this.maneInner,
            this.head, this.muzzle, this.nose,
            this.eyeL, this.eyeR, this.pupilL, this.pupilR, this.shineL, this.shineR,
            this.earL, this.earR, this.earLInner, this.earRInner,
            this.wLL, this.wLM, this.wLB, this.wRL, this.wRM, this.wRB,
            this.jawGroup);

        // ── Legs ──────────────────────────────────────────────────────
        this.legFL = makeCube(gold, 9, 24, 9, 11,  -14, 17, 0, 0, 0);
        this.legFR = makeCube(gold, 9, 24, 9, -11, -14, 17, 0, 0, 0);
        this.legBL = makeCube(gold, 9, 24, 9, 11,  -14, -17, 0, 0, 0);
        this.legBR = makeCube(gold, 9, 24, 9, -11, -14, -17, 0, 0, 0);

        this.pawFL = makeCube(amber, 11, 5, 13, 11,  -25, 19, 0, 0, 0);
        this.pawFR = makeCube(amber, 11, 5, 13, -11, -25, 19, 0, 0, 0);
        this.pawBL = makeCube(amber, 11, 5, 13, 11,  -25, -16, 0, 0, 0);
        this.pawBR = makeCube(amber, 11, 5, 13, -11, -25, -16, 0, 0, 0);

        // ── Tail ──────────────────────────────────────────────────────
        this.tailGroup = new THREE.Group();
        this.tailGroup.position.set(0, 2, -25);
        this.tailBase = makeCube(gold,  4,  4, 24, 0, 0,  -10, 0.15, 0, 0);
        this.tailMid  = makeCube(gold,  3,  3, 14, 0, -8, -24, 0.4,  0, 0);
        this.tailTuft = makeCube(brown, 8,  8,  8, 0, -15,-33, 0.4,  0, 0);
        this.tailTip  = makeCube(darkBrn, 4, 4, 4, 0, -18,-36, 0.4, 0, 0);
        this.tailGroup.add(this.tailBase, this.tailMid, this.tailTuft, this.tailTip);

        this.threegroup.add(this.body, this.chest, this.headGroup,
            this.legFL, this.legFR, this.legBL, this.legBR,
            this.pawFL, this.pawFR, this.pawBL, this.pawBR,
            this.tailGroup);

        shadowCast(this.threegroup);
    }

    update(t) {
        if (this.isReacting) return;
        this.threegroup.position.y = -10 + Math.sin(t * 2.5) * 1.5;
        this.tailGroup.rotation.y  =  Math.sin(t * 4)   * 0.3;
        this.tailMid.position.x    =  Math.sin(t * 4)   * 5;
        this.headGroup.rotation.y  =  Math.sin(t * 1.2) * 0.04;
    }

    react() {
        if (this.isReacting) return;
        this.isReacting = true;
        const _this = this;

        // Head rears back
        TweenMax.to(this.headGroup.rotation, 0.25, { x: -0.45, ease: Back.easeOut });
        TweenMax.to(this.headGroup.position, 0.25, { y: 18, ease: Back.easeOut });
        // Jaw drops – ROAR!
        TweenMax.to(this.jawGroup.rotation, 0.2, { x: 0.55, ease: Back.easeOut });
        // Mane puffs
        TweenMax.to(this.maneOuter.scale, 0.2, { x: 1.15, y: 1.15, ease: Back.easeOut });
        TweenMax.to(this.maneMid.scale,   0.2, { x: 1.12, y: 1.12, ease: Back.easeOut });
        // Ears lay back
        TweenMax.to(this.earL.rotation, 0.2, { z:  0.6, x: 0.3, ease: Strong.easeOut });
        TweenMax.to(this.earR.rotation, 0.2, { z: -0.6, x: 0.3, ease: Strong.easeOut });
        // Body rises + shoulders square up
        TweenMax.to(this.threegroup.position, 0.25, {
            y: this.threegroup.position.y + 10, ease: Back.easeOut
        });
        // Tail lashes
        TweenMax.to(this.tailGroup.rotation, 0.15, { y: 0.8, ease: Strong.easeOut,
            onComplete() {
                TweenMax.to(_this.tailGroup.rotation, 0.15, { y: -0.8, ease: Strong.easeOut,
                    onComplete() {
                        TweenMax.to(_this.tailGroup.rotation, 0.2, { y: 0, ease: Back.easeOut });
                    }
                });
            }
        });

        setTimeout(() => {
            TweenMax.to(_this.headGroup.rotation, 0.5, { x: 0, ease: Back.easeOut });
            TweenMax.to(_this.headGroup.position, 0.5, { y: 0, ease: Back.easeOut });
            TweenMax.to(_this.jawGroup.rotation,  0.4, { x: 0, ease: Back.easeOut });
            TweenMax.to(_this.maneOuter.scale, 0.5, { x: 1, y: 1, ease: Elastic.easeOut });
            TweenMax.to(_this.maneMid.scale,   0.5, { x: 1, y: 1, ease: Elastic.easeOut });
            TweenMax.to(_this.earL.rotation, 0.4, { z:  0.2, x: 0, ease: Back.easeOut });
            TweenMax.to(_this.earR.rotation, 0.4, { z: -0.2, x: 0, ease: Back.easeOut });
            TweenMax.to(_this.threegroup.position, 0.4, {
                y: _this.threegroup.position.y - 10, ease: Bounce.easeOut
            });
            _this.isReacting = false;
        }, 1200);
    }
}
