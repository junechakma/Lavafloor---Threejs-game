import * as THREE from 'three';
import { makeCube, mat, shadowCast } from './utils.js';

export class Giraffe {
    constructor() {
        this.isReacting = false;
        this.threegroup = new THREE.Group();
        this.threegroup.userData.animal = this;

        const yellow = mat(0xf5c842);
        const brown  = mat(0x8b4c1a);
        const dark   = mat(0x5c3010);
        const black  = mat(0x181818);
        const cream  = mat(0xfff5d6);
        const white  = mat(0xf0ede0);
        const pink   = mat(0xffb6c1, { transparent: true, opacity: 0.7 });

        // ── Body ──────────────────────────────────────────────────────
        this.body = makeCube(yellow, 26, 32, 46, 0, 20, 0, 0, 0, 0);

        // Spots on body (irregular patches)
        this.s1 = makeCube(brown, 10, 10, 2, 13,  26,  24, 0, 0, 0);
        this.s2 = makeCube(brown,  8,  6, 2, -12, 22, -22, 0, 0, 0);
        this.s3 = makeCube(brown,  6, 12, 2, 10,  16, -12, 0, 0, 0);
        this.s4 = makeCube(brown,  9,  7, 2, -11, 30,  10, 0, 0, 0);
        this.s5 = makeCube(dark,   5,  5, 2, 2,   12,  24, 0, 0, 0);

        // ── Neck ──────────────────────────────────────────────────────
        this.neckGroup = new THREE.Group();
        this.neckGroup.position.set(0, 35, 16);
        this.neck  = makeCube(yellow, 12, 62, 14, 0, 30, 0, -0.12, 0, 0);
        this.neckS1 = makeCube(brown, 5, 7, 2, -7,  35, 8, -0.12, 0, 0);
        this.neckS2 = makeCube(brown, 4, 6, 2,  7,  52, 7, -0.12, 0, 0);
        this.neckS3 = makeCube(dark,  3, 5, 2, -5,  20, 7, -0.12, 0, 0);
        this.neckGroup.add(this.neck, this.neckS1, this.neckS2, this.neckS3);

        // ── Head ──────────────────────────────────────────────────────
        this.headGroup = new THREE.Group();
        this.headGroup.position.set(0, 70, 16);

        this.head   = makeCube(yellow, 16, 16, 24, 0, 0, 0, -0.08, 0, 0);
        this.muzzle = makeCube(cream, 12, 12, 12, 0, -3, 12, -0.08, 0, 0);
        this.nose   = makeCube(brown,  5,  4,  3, 0,  0, 18, 0, 0, 0);

        // Ossicones (knobby horns)
        this.ossiconeL = makeCube(dark, 3, 12, 3, 5,  10, -7, -0.08, 0, 0);
        this.ossiconeR = makeCube(dark, 3, 12, 3, -5, 10, -7, -0.08, 0, 0);
        this.ossiconeTopL = makeCube(brown, 5, 5, 5, 5,  16, -7, 0, 0, 0);
        this.ossiconeTopR = makeCube(brown, 5, 5, 5, -5, 16, -7, 0, 0, 0);

        // Ears
        this.earL = makeCube(yellow, 7, 4, 3,  10, 8, -4, 0, 0,  0.4);
        this.earR = makeCube(yellow, 7, 4, 3, -10, 8, -4, 0, 0, -0.4);
        this.earLInner = makeCube(pink, 4, 2, 2,  10, 8, -3, 0, 0,  0.4);
        this.earRInner = makeCube(pink, 4, 2, 2, -10, 8, -3, 0, 0, -0.4);

        // Eyes + lashes (thin strips above each eye)
        this.eyeL   = makeCube(brown, 3, 5, 5,  7,  2, 12, 0, 0, 0);
        this.eyeR   = makeCube(brown, 3, 5, 5, -7,  2, 12, 0, 0, 0);
        this.pupilL = makeCube(black, 2, 3, 3,  7,  2, 13.5, 0, 0, 0);
        this.pupilR = makeCube(black, 2, 3, 3, -7,  2, 13.5, 0, 0, 0);
        this.shineL = makeCube(white, 1.2, 1.2, 1.2,  7.5, 3, 14, 0, 0, 0);
        this.shineR = makeCube(white, 1.2, 1.2, 1.2, -7.5, 3, 14, 0, 0, 0);
        this.lashL  = makeCube(black, 10, 0.8, 0.8,  7, 5, 12.5, 0, 0, -0.1);
        this.lashR  = makeCube(black, 10, 0.8, 0.8, -7, 5, 12.5, 0, 0,  0.1);

        this.headGroup.add(this.head, this.muzzle, this.nose,
            this.ossiconeL, this.ossiconeR, this.ossiconeTopL, this.ossiconeTopR,
            this.earL, this.earR, this.earLInner, this.earRInner,
            this.eyeL, this.eyeR, this.pupilL, this.pupilR, this.shineL, this.shineR,
            this.lashL, this.lashR);

        // ── Legs (long & elegant) ─────────────────────────────────────
        this.legFL = makeCube(yellow, 7, 55, 7,  9, -12, 16, 0, 0, 0);
        this.legFR = makeCube(yellow, 7, 55, 7, -9, -12, 16, 0, 0, 0);
        this.legBL = makeCube(yellow, 7, 55, 7,  9, -12, -16, 0, 0, 0);
        this.legBR = makeCube(yellow, 7, 55, 7, -9, -12, -16, 0, 0, 0);
        // Hoof bands
        this.hoofFL = makeCube(dark, 9, 6, 9,   9, -38, 16, 0, 0, 0);
        this.hoofFR = makeCube(dark, 9, 6, 9,  -9, -38, 16, 0, 0, 0);
        this.hoofBL = makeCube(dark, 9, 6, 9,   9, -38, -16, 0, 0, 0);
        this.hoofBR = makeCube(dark, 9, 6, 9,  -9, -38, -16, 0, 0, 0);

        this.threegroup.add(this.body, this.s1, this.s2, this.s3, this.s4, this.s5,
            this.neckGroup, this.headGroup,
            this.legFL, this.legFR, this.legBL, this.legBR,
            this.hoofFL, this.hoofFR, this.hoofBL, this.hoofBR);

        shadowCast(this.threegroup);
    }

    update(t) {
        if (this.isReacting) return;
        this.threegroup.position.y  = -5 + Math.sin(t * 2) * 2;
        this.neckGroup.rotation.z   = Math.sin(t * 1.8) * 0.025;
        this.headGroup.rotation.z   = Math.sin(t * 1.8) * 0.03;
        this.headGroup.rotation.x   = Math.sin(t * 1.2) * 0.03;
        this.earL.rotation.z        =  0.4 + Math.sin(t * 3) * 0.12;
        this.earR.rotation.z        = -0.4 - Math.sin(t * 3) * 0.12;
    }

    react() {
        if (this.isReacting) return;
        this.isReacting = true;
        const _this = this;

        // Neck shoots straight up — startled!
        TweenMax.to(this.neckGroup.rotation, 0.2, { z: -0.1, x: 0.1, ease: Back.easeOut });
        TweenMax.to(this.neckGroup.position, 0.2, { y: this.neckGroup.position.y + 20, ease: Back.easeOut });
        TweenMax.to(this.headGroup.rotation, 0.15, { x: 0.35, z: 0, ease: Strong.easeOut });
        // Eyes wide
        TweenMax.to(this.eyeL.scale, 0.12, { y: 1.5, z: 1.5, ease: Back.easeOut });
        TweenMax.to(this.eyeR.scale, 0.12, { y: 1.5, z: 1.5, ease: Back.easeOut });
        // Ears spread
        TweenMax.to(this.earL.rotation, 0.15, { z: 0.8, ease: Back.easeOut });
        TweenMax.to(this.earR.rotation, 0.15, { z: -0.8, ease: Back.easeOut });
        // Legs shuffle (body rocks slightly)
        TweenMax.to(this.threegroup.rotation, 0.18, { x: 0.08, ease: Back.easeOut,
            onComplete() {
                TweenMax.to(_this.threegroup.rotation, 0.25, { x: 0, ease: Back.easeOut });
            }
        });

        setTimeout(() => {
            TweenMax.to(_this.neckGroup.rotation, 0.5, { z: 0, x: 0, ease: Elastic.easeOut });
            TweenMax.to(_this.neckGroup.position, 0.5, { y: 35, ease: Back.easeOut });
            TweenMax.to(_this.headGroup.rotation, 0.5, { x: 0, ease: Back.easeOut });
            TweenMax.to(_this.eyeL.scale, 0.4, { y: 1, z: 1, ease: Back.easeOut });
            TweenMax.to(_this.eyeR.scale, 0.4, { y: 1, z: 1, ease: Back.easeOut });
            TweenMax.to(_this.earL.rotation, 0.4, { z:  0.4, ease: Back.easeOut });
            TweenMax.to(_this.earR.rotation, 0.4, { z: -0.4, ease: Back.easeOut });
            _this.isReacting = false;
        }, 1300);
    }
}
