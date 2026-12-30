// ANIMACIÓN: cada pose dice dónde van caderas, pecho, manos y pies; los codos y rodillas se calculan solos
import * as THREE from './lib/three.module.min.js';
const V3 = THREE.Vector3, Q = THREE.Quaternion, M4 = THREE.Matrix4, RAD = Math.PI / 180;
// orden de una pose (43 números)
const CAMPOS = { cad: 3, cadR: 3, lom: 3, pec: 3, cab: 3, mI: 3, cI: 3, gI: 2, mD: 3, cD: 3, gD: 2, pI: 3, rI: 3, pD: 3, rD: 3, kI: 3, kD: 3 };
const OFF = {}; let N = 0; for (const k in CAMPOS) { OFF[k] = N; N += CAMPOS[k]; }
export const LARGO = N;
// cad posición de cadera · cadR/lom/pec giros · cab giro absoluto de la cabeza · mI/mD muñecas · cI/cD hacia dónde apunta el codo · gI/gD [giro de muñeca, puño cerrado]
// pI/pD tobillos · rI/rD [giro del pie, inclinación del pie, rodilla hacia afuera]
const GUARDIA = { cad: [0, .87, -.02], cadR: [4, -44, 0], lom: [6, -6, 0], pec: [8, -2, 0], cab: [3, -14, 0], mI: [.10, 1.33, .40], cI: [.35, -1, -.1], gI: [50, 1], mD: [-.13, 1.30, .20], cD: [-.8, -1, -.25], gD: [50, 1], pI: [.09, .095, .27], rI: [-14, 0, .1], pD: [-.13, .095, -.27], rD: [-72, 0, .25], kI: [0, 0, 0], kD: [0, 0, 0] };
export function P(o, base = GUARDIA) { const v = new Float32Array(N), src = { ...(base.src || base), ...o }; for (const k in CAMPOS) for (let i = 0; i < CAMPOS[k]; i++) v[OFF[k] + i] = src[k][i]; v.src = src; return v; }
const G = P({});
const suave = t => t * t * (3 - 2 * t), sal = t => 1 - (1 - t) ** 3, ent = t => t * t * t, lin = t => t;
const E = { s: suave, o: sal, i: ent, l: lin };

// ---------- POSES
const ag = P({ cad: [0, .56, -.04], cadR: [14, -44, 0], lom: [14, -4, 0], pec: [12, 0, 0], cab: [2, -14, 0], mI: [.10, 1.02, .38], mD: [-.12, 1.0, .20], pI: [.13, .095, .26], pD: [-.16, .12, -.27], rD: [-60, 25, .35], rI: [-14, 0, .3] });
export const POSES = {
  jab0: P({ cad: [0, .86, 0], cadR: [4, -40, 0], pec: [8, -6, 0], mI: [.13, 1.33, .28], mD: [-.12, 1.36, .16] }),
  jab1: P({ cad: [0, .845, .13], cadR: [6, -58, 0], lom: [8, -14, 0], pec: [8, -16, 0], cab: [4, -10, 0], mI: [.05, 1.42, .80], cI: [.5, -1, 0], gI: [92, 1], mD: [-.15, 1.36, .10], pI: [.09, .095, .38], pD: [-.13, .12, -.24], rD: [-62, 22, .2] }),
  cro0: P({ cad: [0, .85, .04], cadR: [6, -56, 0], pec: [8, -18, 0], mI: [.12, 1.36, .30], mD: [-.24, 1.32, -.02], cD: [-.9, -.4, -.8] }),
  cro1: P({ cad: [.02, .83, .20], cadR: [8, 4, 0], lom: [8, 16, 0], pec: [8, 22, 0], cab: [4, -8, 0], mI: [.20, 1.34, .30], mD: [.02, 1.42, .90], cD: [-.7, -.8, 0], gD: [-92, 1], pI: [.10, .095, .38], pD: [-.12, .17, -.26], rD: [-20, 42, 0] }),
  upp0: P({ cad: [0, .66, .10], cadR: [18, -40, -6], lom: [12, -14, 0], pec: [8, -16, -8], cab: [-4, -10, 0], mI: [.14, 1.18, .36], mD: [-.24, .74, .14], cD: [-.6, -.3, -1], gD: [0, 1], pI: [.10, .095, .38], pD: [-.14, .13, -.18], rD: [-50, 30, .2] }),
  upp1: P({ cad: [0, 1.0, .24], cadR: [-10, 12, 0], lom: [-10, 16, 0], pec: [-14, 16, 6], cab: [-22, -8, 0], mI: [.20, 1.16, .20], mD: [.0, 1.93, .52], cD: [-.3, -1, .5], gD: [170, 1], pI: [.10, .095, .36], pD: [-.10, .24, -.10], rD: [-10, 55, 0] }),
  pat0: P({ cad: [0, .90, .06], cadR: [-4, -34, 4], pec: [6, 0, 0], mI: [.18, 1.30, .30], mD: [-.18, 1.26, .20], pI: [.09, .095, .18], rI: [-30, 0, .2], pD: [-.10, .70, .22], rD: [-20, 20, -.2] }),
  pat1: P({ cad: [.02, .93, .10], cadR: [-14, 30, 10], lom: [-6, -14, 4], pec: [2, -22, 6], cab: [6, -10, 0], mI: [.26, 1.22, .22], cI: [.8, -.8, -.3], mD: [-.34, 1.12, -.06], cD: [-1, -.3, -.5], pI: [.09, .095, .16], rI: [-52, 0, .2], pD: [.0, 1.30, 1.00], rD: [10, -12, -.6] }),
  gir0: P({ cad: [0, .84, .08], cadR: [6, -110, 0], lom: [4, -20, 0], pec: [6, -14, 0], cab: [4, -60, 0], mI: [.05, 1.26, .30], mD: [-.2, 1.2, .12], pI: [.06, .095, .22], rI: [-110, 10, 0], pD: [-.08, .30, -.16], rD: [-140, 30, 0] }),
  gir1: P({ cad: [0, .98, .22], cadR: [-20, -205, -14], lom: [-8, 10, 0], pec: [-4, 26, 0], cab: [4, -30, 0], mI: [-.2, 1.24, .10], mD: [.26, 1.2, -.10], cI: [0, -1, .6], cD: [0, -1, -.6], pI: [.05, .095, .16], rI: [-150, 0, 0], pD: [.0, 1.46, 1.02], rD: [-190, -30, -.3] }),
  bar0: P({ cad: [0, .54, -.02], cadR: [16, -60, 0], pec: [18, -8, 0], mI: [.12, 1.0, .32], mD: [-.2, .94, .12], pI: [.12, .11, .16], rI: [-30, 20, .5], pD: [-.12, .12, -.10], rD: [-60, 20, .2] }, ag),
  bar1: P({ cad: [0, .44, .04], cadR: [16, 40, 8], lom: [10, -14, 0], pec: [14, -20, 0], cab: [2, -14, 0], mI: [.30, .86, .14], mD: [-.36, .62, -.18], cD: [-.8, .4, -.8], pI: [.12, .13, .02], rI: [-40, 40, .6], pD: [.0, .11, .98], rD: [60, -8, 0] }, ag),
  agp1: P({ cad: [0, .54, .08], cadR: [16, -58, 0], pec: [12, -16, 0], mI: [.06, .98, .82], cI: [.5, -1, 0], gI: [92, 1], mD: [-.14, 1.0, .12] }, ag),
  salto: P({ cad: [0, .95, 0], cadR: [8, -40, 0], pec: [10, 0, 0], cab: [6, -12, 0], mI: [.24, 1.30, .30], mD: [-.26, 1.24, .10], pI: [.10, .50, .20], rI: [-14, 26, .2], pD: [-.12, .34, -.18], rD: [-50, 48, .2] }),
  cae: P({ cad: [0, .95, 0], cadR: [2, -40, 0], pec: [4, 0, 0], cab: [12, -12, 0], mI: [.40, 1.46, .20], cI: [.8, -.6, -.4], mD: [-.42, 1.44, .04], cD: [-.8, -.6, -.4], pI: [.10, .20, .16], rI: [-14, 40, .1], pD: [-.12, .12, -.16], rD: [-50, 50, .1] }),
  aeP: P({ cad: [0, .95, .06], cadR: [22, 0, 0], lom: [12, 14, 0], pec: [12, 20, 0], cab: [14, -8, 0], mI: [.26, 1.26, .20], mD: [.0, 1.10, .80], cD: [-.7, -.3, 0], gD: [-92, 1], pI: [.10, .56, .18], rI: [-14, 40, .2], pD: [-.12, .42, -.30], rD: [-40, 60, .2] }),
  aeK: P({ cad: [0, .98, 0], cadR: [-6, 10, 8], lom: [0, -10, 0], pec: [12, -16, 0], cab: [12, -10, 0], mI: [.32, 1.26, .16], mD: [-.34, 1.16, -.10], cD: [-1, -.4, -.4], pI: [.10, .62, .04], rI: [-20, 60, .2], pD: [.0, .66, .88], rD: [0, 38, -.1] }),
  blo: P({ cad: [0, .82, -.06], cadR: [6, -40, 0], lom: [10, 0, 0], pec: [14, 4, 0], cab: [14, -14, 0], mI: [.03, 1.50, .32], cI: [.45, -1, .15], gI: [-10, 1], mD: [-.10, 1.46, .27], cD: [-.6, -1, .15], gD: [-10, 1] }),
  bloA: P({ mI: [.04, 1.16, .34], cI: [.45, -1, .15], gI: [-10, 1], mD: [-.10, 1.12, .28], cD: [-.6, -1, .15], gD: [-10, 1], cab: [16, -14, 0], pec: [18, 0, 0] }, ag),
  bloG: P({ cad: [0, .80, -.16], cadR: [0, -40, 0], lom: [4, 0, 0], pec: [6, 6, 0], cab: [10, -14, 0], mI: [.03, 1.46, .20], cI: [.5, -1, .1], gI: [-10, 1], mD: [-.10, 1.42, .16], cD: [-.7, -1, .1], gD: [-10, 1] }),
  golA: P({ cad: [0, .86, -.10], cadR: [-10, -52, 0], lom: [-10, -10, 0], pec: [-14, -14, 0], cab: [-26, -36, 8], mI: [.24, 1.16, .26], mD: [-.34, 1.10, .06], gI: [30, .6], gD: [30, .6], pD: [-.13, .13, -.32] }),
  golM: P({ cad: [0, .80, -.12], cadR: [22, -40, 0], lom: [22, 0, 0], pec: [22, 4, 0], cab: [30, -10, 0], mI: [.12, .98, .34], mD: [-.10, .96, .26], gI: [0, .5], gD: [0, .5], cI: [.8, -.6, -.3], cD: [-.8, -.6, -.3] }),
  vue: P({ cad: [0, .95, -.05], cadR: [-52, -30, 0], lom: [-12, 0, 0], pec: [-14, 0, 0], cab: [-60, -20, 0], mI: [.46, 1.16, .52], cI: [.4, -.6, -1], gI: [0, .2], mD: [-.46, 1.10, .46], cD: [-.4, -.6, -1], gD: [0, .2], pI: [.14, .66, .82], rI: [0, -40, .1], pD: [-.14, .50, .66], rD: [0, -30, .2] }),
  piso: P({ cad: [0, .13, 0], cadR: [-88, -14, 0], lom: [-2, 0, 0], pec: [2, 0, 0], cab: [-82, -26, 0], mI: [.60, .07, -.42], cI: [.8, .1, .6], gI: [90, .3], mD: [-.56, .07, -.30], cD: [-.8, .1, .6], gD: [90, .3], pI: [.17, .12, .84], rI: [20, -62, .2], pD: [-.16, .13, .70], rD: [-30, -50, .4] }),
  lev1: P({ cad: [0, .34, -.10], cadR: [28, -50, 0], lom: [24, 0, 0], pec: [20, 0, 0], cab: [24, -20, 0], mI: [.24, .16, .36], gI: [0, 0], cI: [.8, .1, -.3], mD: [-.22, .46, .22], gD: [0, .6], pI: [.12, .095, .24], rI: [-10, 0, .5], pD: [-.14, .15, -.24], rD: [-40, 60, .1] }),
  dash: P({ cad: [0, .74, .10], cadR: [34, -34, 0], lom: [14, 0, 0], pec: [8, 0, 0], cab: [6, -10, 0], mI: [.26, 1.02, .04], cI: [.6, 0, -1], mD: [-.28, .98, -.10], cD: [-.6, 0, -1], pI: [.09, .16, .30], rI: [-6, -8, 0], pD: [-.10, .30, -.52], rD: [-20, 70, 0] }),
  dasA: P({ cad: [0, .80, -.10], cadR: [-12, -44, 0], lom: [-4, 0, 0], pec: [6, 0, 0], cab: [6, -14, 0], mI: [.12, 1.30, .36], mD: [-.12, 1.28, .22], pI: [.09, .26, .34], rI: [-14, -20, 0], pD: [-.13, .12, -.32], rD: [-70, 10, .2] }),
  // poderes
  pal0: P({ cad: [0, .76, -.08], cadR: [2, -70, 0], lom: [4, -16, 0], pec: [6, -18, 0], cab: [4, -4, 0], mI: [-.16, 1.06, .16], cI: [.6, -.7, .4], gI: [0, .15], mD: [-.26, 1.04, .02], cD: [-1, -.3, -.6], gD: [0, .15], pI: [.12, .095, .34], pD: [-.17, .095, -.36] }),
  pal1: P({ cad: [0, .78, .18], cadR: [10, -16, 0], lom: [8, 8, 0], pec: [6, 8, 0], cab: [2, -8, 0], mI: [.10, 1.34, .82], cI: [1, -.5, 0], gI: [10, -.1], mD: [-.03, 1.26, .84], cD: [-1, -.5, 0], gD: [10, -.1], pI: [.12, .095, .46], pD: [-.17, .13, -.36], rD: [-50, 20, .1] }),
  asc0: P({ cad: [0, .54, .0], cadR: [22, -60, 0], lom: [16, -16, 0], pec: [10, -14, 0], cab: [-10, -6, 0], mI: [.18, 1.0, .30], mD: [-.32, .56, -.06], cD: [-.8, .2, -1], gD: [0, 1], pI: [.12, .095, .30], pD: [-.15, .13, -.24], rD: [-60, 30, .2] }),
  asc1: P({ cad: [0, 1.0, .06], cadR: [-12, 34, 0], lom: [-12, 16, 0], pec: [-12, 16, 8], cab: [-34, -6, 0], mI: [.26, 1.0, .0], cI: [.8, -.2, -.6], mD: [.04, 2.02, .34], cD: [-.4, -1, .3], gD: [180, 1], pI: [.08, .56, .22], rI: [0, 50, 0], pD: [-.08, .16, -.10], rD: [0, 62, 0] }),
  orb0: P({ cad: [0, .90, -.04], cadR: [-4, -40, 0], lom: [-6, 0, 0], pec: [-6, -10, 0], cab: [-10, -10, 0], mI: [.26, 1.26, .36], cI: [.8, -.8, 0], gI: [0, .2], mD: [-.22, 1.86, .16], cD: [-1, .1, .1], gD: [0, -.1] }),
  orb1: P({ cad: [0, .84, .12], cadR: [8, -10, 0], lom: [8, 12, 0], pec: [8, 18, 0], cab: [4, -8, 0], mI: [.28, 1.16, .10], cI: [.9, -.5, -.4], mD: [-.02, 1.36, .86], cD: [-1, -.3, .1], gD: [20, -.15], pI: [.10, .095, .36], pD: [-.14, .13, -.28], rD: [-50, 24, .1] }),
  taj0: P({ cad: [0, .84, -.02], cadR: [2, 10, 0], lom: [0, 18, 0], pec: [0, 20, 0], cab: [6, -10, 0], mI: [.26, 1.2, .2], mD: [.26, 1.72, .10], cD: [-.4, .4, 1], gD: [40, .15] }),
  taj1: P({ cad: [0, .74, .20], cadR: [18, -64, 0], lom: [14, -18, 0], pec: [12, -18, 0], cab: [6, -6, 0], mI: [.30, 1.12, .10], mD: [-.42, .84, .44], cD: [-1, .5, 0], gD: [40, .15], pI: [.11, .095, .42], pD: [-.15, .14, -.26], rD: [-60, 30, .1] }),
  carga: P({ cad: [0, .74, 0], cadR: [6, -20, 0], lom: [4, 0, 0], pec: [-4, 0, 0], cab: [-6, -8, 0], mI: [.36, .98, .20], cI: [1, .1, -.3], gI: [40, 1], mD: [-.36, .98, .14], cD: [-1, .1, -.3], gD: [40, 1], pI: [.24, .095, .10], rI: [24, 0, .3], pD: [-.24, .095, -.06], rD: [-44, 0, .3] }),
  flota: P({ cad: [0, 1.0, 0], cadR: [-6, -20, 0], lom: [-6, 0, 0], pec: [-8, 0, 0], cab: [-8, -10, 0], mI: [.62, 1.36, .10], cI: [.6, -1, -.2], gI: [-60, .1], mD: [-.62, 1.36, .06], cD: [-.6, -1, -.2], gD: [-60, .1], pI: [.10, .24, .06], rI: [0, 50, .1], pD: [-.10, .18, -.12], rD: [-20, 56, .1] }),
  // escenas
  pie: P({ cad: [0, .935, 0], cadR: [0, -10, 0], lom: [0, -4, 0], pec: [2, -4, 0], cab: [2, -4, 0], mI: [.36, .92, .08], cI: [.7, 0, -1], gI: [30, .55], mD: [-.36, .92, .06], cD: [-.7, 0, -1], gD: [30, .55], pI: [.13, .095, .05], rI: [14, 0, .1], pD: [-.15, .095, -.04], rD: [-26, 0, .1] }),
  braz: P({ cad: [0, .93, 0], cadR: [0, -14, 0], lom: [-2, 0, 0], pec: [-4, 0, 0], cab: [4, -8, 0], mI: [-.12, 1.20, .27], cI: [1, -.5, .2], gI: [90, .5], mD: [.10, 1.25, .25], cD: [-1, -.5, .3], gD: [90, .5], pI: [.16, .095, .05], rI: [20, 0, .1], pD: [-.17, .095, -.05], rD: [-34, 0, .1] }),
  hab1: P({ cad: [0, .925, 0], cadR: [0, -16, 0], pec: [4, 0, 0], cab: [4, -4, 3], mI: [.30, 1.18, .40], cI: [.8, -.8, -.2], gI: [-60, .1], mD: [-.34, .94, .10], cD: [-.8, 0, -1], gD: [30, .7], pI: [.14, .095, .08], rI: [14, 0, .1], pD: [-.15, .095, -.06], rD: [-30, 0, .1] }),
  hab2: P({ cad: [0, .92, .02], cadR: [2, -8, 0], pec: [6, 6, 0], cab: [6, 0, -4], mI: [.34, .96, .12], cI: [.8, 0, -1], gI: [30, .7], mD: [-.10, 1.34, .58], cD: [-.8, -.8, 0], gD: [-70, .8], pI: [.14, .095, .10], rI: [14, 0, .1], pD: [-.15, .095, -.08], rD: [-30, 0, .1] }),
  hab3: P({ cad: [0, .93, 0], cadR: [0, -10, 0], pec: [-4, 0, 0], cab: [-6, -4, 0], mI: [.52, 1.14, .30], cI: [.5, -1, -.4], gI: [-80, .05], mD: [-.52, 1.14, .28], cD: [-.5, -1, -.4], gD: [-80, .05], pI: [.15, .095, .05], rI: [16, 0, .1], pD: [-.16, .095, -.05], rD: [-30, 0, .1] }),
  vic1: P({ cad: [0, .94, 0], cadR: [-4, -20, 0], lom: [-6, 0, 0], pec: [-8, 0, 0], cab: [-10, -16, 0], mI: [.30, .98, .02], cI: [.8, .1, -.8], gI: [60, 1], mD: [-.16, 1.98, .10], cD: [-.9, .1, .3], gD: [160, 1], pI: [.18, .095, .08], rI: [20, 0, .1], pD: [-.18, .095, -.06], rD: [-34, 0, .1] }),
  cruz: P({ cad: [0, .94, 0], cadR: [0, -10, 0], lom: [2, 0, 0], pec: [4, 0, 0], cab: [10, -6, 0], mI: [.36, .94, -.14], cI: [1, .2, -.4], gI: [90, .3], mD: [-.36, .94, -.14], cD: [-1, .2, -.4], gD: [90, .3], pI: [.13, .095, .04], rI: [14, 0, 0], pD: [-.14, .095, -.04], rD: [-24, 0, 0] }),
};
const p = POSES; p.g = G; p.ag = ag;
// andar: 8 cuadros
const andar = (s, A) => { const k = []; for (let i = 0; i <= 8; i++) { const f = i / 8 * 6.2832 * s, z = Math.sin(f) * A, u = Math.max(0, Math.cos(f)) * .10; const z2 = -z, u2 = Math.max(0, -Math.cos(f)) * .10; k.push([i / 8, P({ cad: [0, .865 - .012 * Math.cos(f * 2), 0], cadR: [6, -40 + 6 * Math.sin(f), 0], pec: [8, -2 - 6 * Math.sin(f), 0], mI: [.10, 1.33 + .012 * Math.cos(f * 2), .40 + .02 * Math.sin(f)], pI: [.09, .095 + u, .20 + z], rI: [-14, u * 160, .1], pD: [-.13, .095 + u2, -.20 + z2], rD: [-60, u2 * 200, .2] }), 'l']); } return k; };
// clips: [tiempo en segundos o fracción, pose, curva]. ciclo: se repite
const f = 1 / 60;
export const CLIPS = {
  quieto: { ciclo: 1.7, k: [[0, G, 's'], [.5, P({ cad: [0, .855, -.02], pec: [10, -2, 0], mI: [.10, 1.31, .41], mD: [-.13, 1.285, .21], cab: [4, -14, 0] }), 's'], [1, G, 's']] },
  avanza: { ciclo: .62, k: andar(1, .20) }, retro: { ciclo: .66, k: andar(-1, .18) },
  agacha: { k: [[0, G], [.09, ag, 'o']] }, salto: { k: [[0, P({ cad: [0, .66, 0], cadR: [16, -44, 0] })], [.09, p.salto, 'o'], [.36, p.salto], [.55, p.cae, 's']] },
  jab: { k: [[0, p.jab0], [3 * f, p.jab0, 'o'], [5 * f, p.jab1, 'o'], [10 * f, p.jab1], [18 * f, G, 's']] },
  cruzado: { k: [[0, p.jab1], [4 * f, p.cro0, 'o'], [7 * f, p.cro1, 'o'], [12 * f, p.cro1], [23 * f, G, 's']] },
  gancho: { k: [[0, p.cro1], [7 * f, p.upp0, 'o'], [11 * f, p.upp1, 'o'], [20 * f, p.upp1], [36 * f, G, 's']] },
  patada: { k: [[0, G], [6 * f, p.pat0, 'o'], [10 * f, p.pat1, 'o'], [14 * f, p.pat1], [28 * f, G, 's']] },
  giro: { k: [[0, p.pat1], [7 * f, p.gir0, 's'], [13 * f, p.gir1, 'o'], [18 * f, p.gir1], [37 * f, P({ cadR: [4, -404 + 0, 0] }), 's']] },
  barrida: { k: [[0, ag], [6 * f, p.bar0, 'o'], [10 * f, p.bar1, 'o'], [15 * f, p.bar1], [31 * f, ag, 's']] },
  agpuno: { k: [[0, ag], [4 * f, p.agp1, 'o'], [9 * f, p.agp1], [18 * f, ag, 's']] },
  aepuno: { k: [[0, p.salto], [6 * f, p.aeP, 'o'], [18 * f, p.aeP], [28 * f, p.cae, 's']] }, aepata: { k: [[0, p.salto], [7 * f, p.aeK, 'o'], [20 * f, p.aeK], [30 * f, p.cae, 's']] },
  bloqueo: { k: [[0, G], [.05, p.blo, 'o']] }, bloqueoA: { k: [[0, ag], [.05, p.bloA, 'o']] }, bloqueoG: { k: [[0, p.bloG], [.10, p.bloG], [.28, p.blo, 's']] },
  golpeA: { k: [[0, p.golA], [.10, p.golA], [.40, G, 's']] }, golpeM: { k: [[0, p.golM], [.11, p.golM], [.42, G, 's']] },
  vuela: { k: [[0, p.golA], [.08, p.vue, 'o'], [.6, p.vue]] }, piso: { k: [[0, p.vue], [.12, p.piso, 'o'], [3, p.piso]] },
  levanta: { k: [[0, p.piso], [.24, p.lev1, 's'], [.36, p.lev1], [.62, G, 's']] },
  dash: { k: [[0, G], [.05, p.dash, 'o'], [.20, p.dash], [.32, G, 's']] }, dashA: { k: [[0, G], [.05, p.dasA, 'o'], [.20, p.dasA], [.34, G, 's']] },
  palma: { k: [[0, G], [12 * f, p.pal0, 'o'], [18 * f, p.pal0], [21 * f, p.pal1, 'o'], [38 * f, p.pal1], [52 * f, G, 's']] },
  asciende: { k: [[0, G], [5 * f, p.asc0, 'o'], [9 * f, p.asc1, 'o'], [42 * f, p.asc1], [58 * f, p.cae, 's']] },
  orbe: { k: [[0, G], [16 * f, p.orb0, 'o'], [22 * f, p.orb0], [26 * f, p.orb1, 'o'], [42 * f, p.orb1], [56 * f, G, 's']] },
  tajo: { k: [[0, p.taj0], [14 * f, p.taj0], [18 * f, p.taj1, 'o'], [32 * f, p.taj1], [48 * f, G, 's']] },
  carga: { k: [[0, G], [.16, p.carga, 'o'], [3, p.carga]] }, flota: { k: [[0, G], [.3, p.flota, 's'], [3, p.flota]] },
  rafaga: { ciclo: .34, k: [[0, p.jab1, 'o'], [.25, p.cro1, 'o'], [.5, p.pat1, 'o'], [.75, p.cro0, 'o'], [1, p.jab1, 'o']] },
  de_pie: { ciclo: 3.2, k: [[0, p.pie, 's'], [.5, P({ cad: [0, .928, 0], pec: [4, -4, 0], mI: [.365, .91, .085], mD: [-.365, .91, .065] }, p.pie), 's'], [1, p.pie, 's']] },
  brazos: { ciclo: 3.4, k: [[0, p.braz, 's'], [.5, P({ cad: [0, .922, 0], pec: [-2, 0, 0], mI: [-.12, 1.19, .27], mD: [.10, 1.24, .25] }, p.braz), 's'], [1, p.braz, 's']] },
  habla: { ciclo: 4.2, k: [[0, p.hab1, 's'], [.22, p.hab1, 's'], [.36, p.hab2, 's'], [.6, p.hab2, 's'], [.74, p.hab3, 's'], [.9, p.hab3, 's'], [1, p.hab1, 's']] },
  jefe: { ciclo: 3.6, k: [[0, p.cruz, 's'], [.5, P({ cad: [0, .932, 0], pec: [6, 0, 0] }, p.cruz), 's'], [1, p.cruz, 's']] },
  jefeH: { ciclo: 5, k: [[0, p.cruz, 's'], [.2, p.hab1, 's'], [.45, p.hab1, 's'], [.6, p.hab3, 's'], [.85, p.hab3, 's'], [1, p.cruz, 's']] },
  victoria: { k: [[0, G], [.3, p.pie, 's'], [.55, p.vic1, 'o'], [6, p.vic1]] }, victoriaB: { k: [[0, G], [.4, p.pie, 's'], [.9, p.braz, 's'], [6, p.braz]] },
};
// ---------- PATADAS: se escriben con ángulos (muslo y espinilla) y se convierten en arcos de verdad, cuadro por cuadro
export const L1P = .4212, L2P = .4117, esfe = (y, e) => new V3(Math.sin(y * RAD) * Math.cos(e * RAD), Math.sin(e * RAD), Math.cos(y * RAD) * Math.cos(e * RAD));
function densa(claves, dur, base = GUARDIA) { // clave: { t (cuadro), cad, giro, inc (inclinación del cuerpo: + adelante), lad (hacia el lado), lom, pec, cab, mI/mD relativos al pecho, pierna: 'I'|'D', mu:[giro,altura], es:[giro,altura], pie, apoyo:[x,y,z,giro,talón,rodilla] , e }
  const n = Object.keys(CAMPOS); const L = claves.map(c => ({ cad: [0, .87, -.02], giro: -44, inc: 8, lad: 0, lom: [6, -6, 0], pec: [8, -2, 0], cab: [3, -14, 0], mI: [.10, .15, .40], mD: [-.13, .13, .20], cI: [.35, -1, -.1], cD: [-.8, -1, -.25], gI: [50, 1], gD: [50, 1], pie: 48, k: 1, apoyo: [.09, .095, .27, -14, 0, .1], otra: [-.13, .095, -.27, -72, 0, .25], mu: [-30, -80], es: [-40, -95], e: 's', ...c })); const sal2 = [];
  const mez = (a, b, u) => typeof a === 'number' ? a + (b - a) * u : a.map((x, i) => x + (b[i] - x) * u);
  for (let q = 0; q <= dur; q++) { let i = 0; while (i < L.length - 2 && L[i + 1].t <= q) i++; const A = L[i], B2 = L[i + 1], u = E[B2.e](Math.max(0, Math.min(1, (q - A.t) / (B2.t - A.t)))), c = {}; for (const k in A) if (k !== 't' && k !== 'e' && k !== 'pierna') c[k] = mez(A[k], B2[k], u); const lado = A.pierna || L.find(z => z.pierna).pierna;
    const Rm = new Q().setFromEuler(new THREE.Euler(c.inc * RAD, 0, c.lad * RAD, 'XYZ')).multiply(new Q().setFromEuler(new THREE.Euler(0, c.giro * RAD, 0))), eu0 = new THREE.Euler().setFromQuaternion(Rm, 'YXZ'); let yaw = eu0.y / RAD; while (yaw - c.giro > 180) yaw -= 360; while (yaw - c.giro < -180) yaw += 360;
    const cad = new V3(...c.cad), Rl = Rm.clone().multiply(new Q().setFromEuler(new THREE.Euler(c.lom[0] * RAD, c.lom[1] * RAD, c.lom[2] * RAD, 'YXZ'))), Rp = Rl.clone().multiply(new Q().setFromEuler(new THREE.Euler(c.pec[0] * RAD, c.pec[1] * RAD, c.pec[2] * RAD, 'YXZ')));
    const pecho = cad.clone().add(new V3(0, .11, 0).applyQuaternion(Rm)).add(new V3(0, .14, -.005).applyQuaternion(Rl)); const mano = m => { const v = new V3(m[0], m[1] + .065, m[2] - .03).applyQuaternion(new Q().setFromEuler(new THREE.Euler(c.inc * RAD * .9, 0, c.lad * RAD * .9))); return [pecho.x + v.x, pecho.y + v.y, pecho.z + v.z]; };
    const sg = lado === 'I' ? 1 : -1, hip = cad.clone().add(new V3(sg * .098, -.025, 0).applyQuaternion(Rm)), mu = esfe(...c.mu), es = esfe(...c.es), rod = hip.clone().addScaledVector(mu, L1P), tob = rod.clone().addScaledVector(es, L2P); const po = rod.clone().sub(hip.clone().add(tob).multiplyScalar(.5)); if (po.length() < .02) po.set(0, 1, 0); po.normalize().multiplyScalar(c.k);
    const o = { cad: c.cad, cadR: [eu0.x / RAD, yaw, eu0.z / RAD], lom: c.lom, pec: c.pec, cab: c.cab, mI: mano(c.mI), mD: mano(c.mD), cI: c.cI, cD: c.cD, gI: c.gI, gD: c.gD }; const pt = c.otra, qk = c.k; const pt2 = [tob.x * qk + pt[0] * (1 - qk), Math.max(.07, tob.y * qk + pt[1] * (1 - qk)), tob.z * qk + pt[2] * (1 - qk)]; const pat = { p: pt2, r: [pt[3], pt[4] * (1 - qk) + c.pie * qk, pt[5]], k: [po.x, po.y, po.z] }, ap = { p: c.apoyo.slice(0, 3), r: c.apoyo.slice(3), k: [0, 0, 0] }; const [i1, d1] = lado === 'I' ? [pat, ap] : [ap, pat]; Object.assign(o, { pI: i1.p, rI: i1.r, kI: i1.k, pD: d1.p, rD: d1.r, kD: d1.k }); sal2.push([q * f, P(o, base), 'l']); }
  return { k: sal2 };
}
const agB = { cad: [0, .56, -.04], inc: 16, lom: [14, -4, 0], pec: [12, 0, 0], cab: [2, -14, 0] };
Object.assign(CLIPS, {
  // circular: carga la rodilla, gira la cadera, latigazo, recoge y pisa
  patada: densa([
    { t: 0, pierna: 'D', k: 0 },
    { t: 2, k: .5, cad: [.02, .83, .02], giro: -62, inc: 10, lom: [6, -12, 0], pec: [8, -14, 0], mu: [-38, -52], es: [-60, -120], mD: [-.26, .02, .02], mI: [.10, .16, .40], apoyo: [.09, .095, .25, 4, 0, .15], e: 'o' },
    { t: 5, cad: [.02, .88, .10], giro: -4, inc: -10, lad: 4, lom: [2, 6, 0], pec: [4, 8, 0], cab: [6, -10, 0], mu: [-34, 14], es: [-122, -34], mD: [-.30, -.06, -.02], cD: [-1, -.1, -.6], mI: [.06, .17, .30], apoyo: [.07, .13, .22, 42, 16, .2], e: 's' },
    { t: 8, cad: [.0, .91, .17], giro: 58, inc: -31, lad: 3, lom: [-2, 12, 0], pec: [2, 10, 0], cab: [10, -6, 0], mu: [-5, 26], es: [-3, 25], mD: [-.36, -.20, -.12], cD: [-1, .2, -.8], mI: [.10, .13, .22], cI: [.6, -1, .1], apoyo: [.05, .16, .20, 92, 30, .1], e: 'i' },
    { t: 12, cad: [.0, .905, .19], giro: 74, inc: -35, lad: 2, lom: [-4, 14, 0], pec: [0, 12, 0], cab: [12, -6, 0], mu: [4, 25], es: [10, 21], mD: [-.38, -.24, -.14], cD: [-1, .2, -.8], mI: [.10, .12, .20], cI: [.6, -1, .1], apoyo: [.05, .16, .20, 100, 30, .1], e: 'o' },
    { t: 17, cad: [.0, .89, .17], giro: 66, inc: -22, lom: [0, 8, 0], pec: [4, 6, 0], cab: [8, -8, 0], mu: [16, 14], es: [96, -42], mD: [-.28, -.06, .06], mI: [.10, .13, .30], apoyo: [.05, .13, .20, 84, 16, .15], e: 's' },
    { t: 22, k: .45, cad: [0, .83, .10], giro: 0, inc: 10, mu: [6, -46], es: [-20, -104], mD: [-.16, .08, .20], apoyo: [.08, .095, .24, 24, 0, .2], otra: [-.10, .12, -.02, -40, 10, .2], e: 's' },
    { t: 28, k: 0 }], 28),
  // giro completo con el talón: el cuerpo da la vuelta, mira por encima del hombro y remata a la cabeza
  giro: densa([
    { t: 0, pierna: 'I', k: 0, cad: [0, .88, .12], giro: 60, inc: -18, mD: [-.30, -.12, -.06], cab: [8, -8, 0], apoyo: [-.02, .5, .42, 40, 30, 0], otra: [.05, .13, .20, 92, 20, .1] },
    { t: 3, k: .3, cad: [0, .74, .16], giro: 128, inc: 12, lom: [10, 16, 0], pec: [10, 14, 0], cab: [6, 34, 0], mI: [.02, .04, .24], mD: [.02, .08, .26], cD: [-.5, -1, .3], mu: [150, -70], es: [175, -110], apoyo: [-.04, .10, .30, 150, 8, .1], otra: [.10, .10, .06, 130, 20, .2], e: 'o' },
    { t: 7, cad: [0, .90, .20], giro: 188, inc: 16, lom: [6, 14, 0], pec: [4, 18, 0], cab: [4, 250, 0], mI: [-.16, .06, .16], mD: [.18, .04, .10], cI: [0, -1, .5], cD: [0, -1, -.5], mu: [100, -6], es: [190, -62], pie: 10, apoyo: [-.03, .15, .28, 210, 28, .1], e: 's' },
    { t: 11, cad: [0, 1.02, .24], giro: 236, inc: -46, lad: 6, lom: [-6, 16, 0], pec: [-6, 14, 0], cab: [14, 336, 0], mI: [.32, -.04, .10], mD: [-.30, -.02, -.24], cI: [.8, -.2, .6], cD: [-1, 0, -.6], gI: [50, .4], gD: [50, .4], mu: [16, 30], es: [4, 34], pie: -6, apoyo: [-.02, .24, .24, 236, 42, .05], e: 'i' },
    { t: 16, cad: [0, 1.0, .25], giro: 262, inc: -44, lad: 4, lom: [-8, 18, 0], pec: [-6, 16, 0], cab: [14, 344, 0], mI: [.36, -.08, .06], mD: [-.34, -.04, -.26], cI: [.8, -.2, .6], cD: [-1, 0, -.6], gI: [50, .4], gD: [50, .4], mu: [-14, 26], es: [-26, 24], pie: 0, apoyo: [-.02, .22, .22, 262, 42, .05], e: 'o' },
    { t: 21, cad: [0, .90, .18], giro: 300, inc: -14, lom: [2, 6, 0], pec: [4, 6, 0], cab: [6, 346, 0], mu: [-52, -12], es: [-120, -58], mI: [.24, .02, .26], mD: [-.24, .04, .06], apoyo: [-.10, .14, .04, 282, 18, .15], e: 's' },
    { t: 27, k: .3, cad: [0, .77, .04], giro: 312, inc: 16, cab: [3, 346, 0], mu: [-10, -55], es: [-10, -100], otra: [.08, .095, .24, 340, 0, .2], apoyo: [-.13, .095, -.22, 288, 0, .3], e: 's' },
    { t: 37, k: 0, giro: 316, cab: [3, 346, 0], otra: [.09, .095, .27, 346, 0, .1], apoyo: [-.13, .095, -.27, 288, 0, .25], e: 's' }], 37),
  // barrida: baja, apoya la mano y la pierna corta el piso en círculo
  barrida: densa([
    { t: 0, pierna: 'D', k: 0, ...agB, apoyo: [.13, .095, .26, -14, 0, .3], otra: [-.16, .12, -.27, -60, 25, .35], mI: [.10, -.02, .40], mD: [-.12, -.04, .22] },
    { t: 4, k: .8, cad: [.03, .43, .0], giro: -96, inc: 22, lad: -10, lom: [12, -10, 0], pec: [12, -10, 0], cab: [4, -20, 0], mu: [-120, -20], es: [-150, -26], mI: [.10, -.06, .34], mD: [-.18, -.10, .14], apoyo: [.10, .12, .10, -40, 24, .5], e: 'o' },
    { t: 8, cad: [.05, .37, .06], giro: 6, inc: -6, lad: -24, lom: [8, 14, 0], pec: [8, 14, 0], cab: [0, -14, 0], mu: [-12, -19], es: [-6, -21], pie: 20, mI: [.46, -.36, .02], cI: [1, .2, -.4], gI: [0, 0], mD: [-.22, .02, .20], apoyo: [.10, .13, .02, 30, 36, .6], e: 'i' },
    { t: 13, cad: [.05, .36, .07], giro: 44, inc: -10, lad: -26, lom: [8, 16, 0], pec: [8, 14, 0], cab: [0, -14, 0], mu: [14, -18], es: [24, -20], pie: 20, mI: [.47, -.36, -.02], cI: [1, .2, -.4], gI: [0, 0], mD: [-.24, .04, .16], apoyo: [.10, .13, .0, 54, 38, .6], e: 'o' },
    { t: 20, cad: [.03, .42, .03], giro: 70, inc: 6, lad: -12, lom: [12, 6, 0], pec: [12, 6, 0], mu: [62, -26], es: [96, -46], mI: [.34, -.24, .16], mD: [-.16, -.02, .28], apoyo: [.10, .12, .10, 40, 22, .5], e: 's' },
    { t: 31, k: 0, ...agB, apoyo: [.13, .095, .26, -14, 0, .3], otra: [-.16, .12, -.27, -60, 25, .35], mI: [.10, -.02, .40], mD: [-.12, -.04, .22], e: 's' }], 31),
  // voladora: recoge las dos piernas, cadera de lado y estira
  aepata: densa([
    { t: 0, pierna: 'D', k: .2, cad: [0, .95, 0], apoyo: [.10, .50, .20, -14, 26, .2], otra: [-.12, .34, -.18, -50, 48, .2], mu: [-20, -30], es: [-60, -100] },
    { t: 3, cad: [0, .98, .0], giro: 20, inc: -4, lom: [8, 6, 0], pec: [8, 6, 0], mu: [-20, 26], es: [-60, -66], pie: 10, mD: [-.26, .0, .10], mI: [.12, .12, .30], apoyo: [.06, .52, -.06, 30, 60, .1], e: 'o' },
    { t: 5, cad: [0, 1.0, .04], giro: 76, inc: -40, lad: 0, lom: [-2, 10, 0], pec: [0, 10, 0], cab: [20, -8, 0], mu: [-2, -4], es: [-1, -9], pie: -4, mD: [-.38, -.14, -.16], cD: [-1, .1, -.7], mI: [.14, .10, .20], cI: [.6, -1, 0], apoyo: [.0, .66, .02, 70, 70, -.2], e: 'i' },
    { t: 22, cad: [0, 1.0, .04], giro: 82, inc: -38, lom: [-2, 10, 0], pec: [0, 10, 0], cab: [20, -8, 0], mu: [2, -7], es: [3, -12], pie: -4, mD: [-.38, -.16, -.16], cD: [-1, .1, -.7], mI: [.14, .10, .20], cI: [.6, -1, 0], apoyo: [.0, .64, .0, 70, 70, -.2], e: 'o' },
    { t: 32, k: .2, cad: [0, .95, 0], giro: -30, inc: 4, mu: [-10, -50], es: [-30, -96], apoyo: [.10, .20, .16, -14, 40, .1], otra: [-.12, .14, -.14, -50, 50, .1], e: 's' }], 32),
});
// ---------- HANA: pelea como si bailara, con las piernas
const gu = P({ cad: [0, .885, -.02], cadR: [2, -48, 0], lom: [2, -4, 0], pec: [4, -4, 0], cab: [2, -12, 0], mI: [.06, 1.34, .44], cI: [.35, -1, -.1], gI: [-20, .05], mD: [-.17, 1.18, .22], cD: [-.9, -.8, -.4], gD: [-40, .1], pI: [.06, .11, .25], rI: [-10, 10, .05], pD: [-.09, .095, -.17], rD: [-68, 0, .15] });
export const poseDe = (clip, i, g = 0) => { const s = CLIPS[clip].k[i][1].src, c = { ...s, cadR: s.cadR.slice(), rI: s.rI.slice(), rD: s.rD.slice(), cab: s.cab.slice() }; for (const [k, j] of [['cadR', 1], ['rI', 0], ['rD', 0], ['cab', 1]]) c[k][j] += g; return P(c); };
const vuelta = (t, g, o = {}) => ({ t, cad: [0, .97, .06], giro: g, inc: -12, lad: 5, lom: [0, 6, 0], pec: [-4, 8, 0], cab: [4, g - 50, 0], mu: [g - 60, 9], es: [g - 58, 7], pie: 0, mI: [.17, .52, .12], cI: [1, .1, .2], gI: [120, .05], mD: [-.17, .54, .06], cD: [-1, .1, .2], gD: [120, .05], apoyo: [.02, .20, .06, g + 34, 40, .05], e: 'l', ...o });
Object.assign(CLIPS, {
  quieto_hana: { ciclo: 1.9, k: [[0, gu, 's'], [.5, P({ cad: [0, .870, -.02], pec: [6, -4, 0], mI: [.065, 1.31, .45], mD: [-.18, 1.16, .22] }, gu), 's'], [1, gu, 's']] },
  // tercer golpe del combo: patada vertical
  gancho_hana: densa([
    { t: 0, pierna: 'D', k: 0, cad: [.02, .84, .16], giro: 0, inc: 6 },
    { t: 5, k: .8, cad: [.02, .84, .08], giro: -30, inc: 14, lom: [6, -8, 0], pec: [8, -10, 0], mu: [-20, -40], es: [-30, -118], mD: [-.24, .02, .04], mI: [.16, .16, .36], apoyo: [.09, .095, .24, 0, 0, .15], e: 'o' },
    { t: 8, cad: [.0, .90, .12], giro: 6, inc: -16, lom: [-4, 6, 0], pec: [-4, 6, 0], cab: [-10, -10, 0], mu: [-4, 40], es: [-2, 14], mD: [-.36, -.10, -.10], cD: [-1, .1, -.7], mI: [.30, .10, .24], apoyo: [.05, .13, .18, 30, 18, .1], e: 'i' },
    { t: 11, cad: [.0, .97, .16], giro: 26, inc: -38, lom: [-8, 8, 0], pec: [-8, 8, 0], cab: [-14, -8, 0], mu: [0, 74], es: [0, 82], pie: 30, mD: [-.40, -.18, -.16], cD: [-1, .2, -.8], mI: [.36, .06, .14], cI: [.8, -.6, -.2], gI: [40, .1], gD: [40, .1], apoyo: [.03, .19, .15, 60, 36, .05], e: 'i' },
    { t: 17, cad: [.0, .965, .16], giro: 30, inc: -38, lom: [-8, 8, 0], pec: [-8, 8, 0], cab: [-14, -8, 0], mu: [2, 76], es: [2, 84], pie: 30, mD: [-.41, -.19, -.17], cD: [-1, .2, -.8], mI: [.37, .05, .13], cI: [.8, -.6, -.2], gI: [40, .1], gD: [40, .1], apoyo: [.03, .18, .15, 62, 34, .05], e: 'o' },
    { t: 25, cad: [.0, .90, .12], giro: 14, inc: -10, mu: [10, 10], es: [16, -60], mD: [-.24, .0, .08], mI: [.16, .14, .32], apoyo: [.05, .12, .18, 30, 10, .1], e: 's' },
    { t: 36, k: 0, e: 's' }], 36, gu),
  // tres vueltas en punta de pie con la pierna abierta y los brazos arriba
  remolino: densa([
    { t: 0, pierna: 'D', k: 0 },
    { t: 5, k: .8, cad: [0, .80, .02], giro: -100, inc: 8, lom: [8, -12, 0], pec: [8, -14, 0], cab: [4, -30, 0], mu: [-130, -40], es: [-150, -100], mI: [-.10, .10, .26], mD: [-.26, .04, .0], apoyo: [.05, .11, .10, -40, 10, .1], e: 'o' },
    vuelta(9, 60, { e: 's' }), vuelta(18, 420), vuelta(27, 780), vuelta(31, 900, { mu: [830, 2], es: [826, -14] }),
    { t: 39, k: .5, cad: [0, .86, .02], giro: 1010, inc: 8, cab: [3, 1050, 0], mu: [990, -50], es: [970, -100], mI: [.14, .20, .36], mD: [-.18, .12, .18], apoyo: [.09, .10, .20, 1050, 4, .1], otra: [-.10, .095, -.17, 1012, 0, .15], e: 's' },
    { t: 48, k: 0, giro: 1032, cab: [3, 1068, 0], apoyo: [.09, .095, .27, 1066, 0, .1], otra: [-.10, .095, -.17, 1012, 0, .15], e: 's' }], 48, gu),
  // siembra: toca el piso y levanta las manos para que florezca
  brotes: { k: [[0, gu], [11 * f, P({ cad: [0, .56, .02], cadR: [26, -40, 0], lom: [16, -6, 0], pec: [14, -8, 0], cab: [6, -10, 0], mI: [.24, .82, .16], cI: [.9, .1, -.6], gI: [40, .1], mD: [-.04, .22, .46], cD: [-1, .1, .2], gD: [0, -.1], pI: [.10, .10, .30], rI: [-14, 0, .4], pD: [-.12, .14, -.20], rD: [-60, 34, .3] }), 'o'], [17 * f, P({ cad: [0, .57, .02], cadR: [26, -36, 0], lom: [16, -4, 0], pec: [14, -8, 0], cab: [2, -10, 0], mI: [.24, .82, .16], cI: [.9, .1, -.6], gI: [40, .1], mD: [.0, .16, .50], cD: [-1, .1, .2], gD: [0, -.1], pI: [.10, .10, .30], rI: [-14, 0, .4], pD: [-.12, .14, -.20], rD: [-60, 34, .3] })],
    [23 * f, P({ cad: [0, .97, .04], cadR: [-6, -14, 0], lom: [-6, 6, 0], pec: [-8, 8, 0], cab: [-8, -8, 0], mI: [.34, 1.02, -.06], cI: [.9, 0, -.8], gI: [30, .1], mD: [-.06, 1.74, .50], cD: [-1, -.3, .2], gD: [-160, -.1], pI: [.07, .12, .20], rI: [-10, 20, 0], pD: [-.08, .13, -.12], rD: [-40, 26, .1] }, gu), 'o'], [34 * f, P({ cad: [0, .96, .04], cadR: [-6, -12, 0], lom: [-6, 6, 0], pec: [-8, 8, 0], cab: [-8, -8, 0], mI: [.35, 1.0, -.07], cI: [.9, 0, -.8], gI: [30, .1], mD: [-.08, 1.78, .46], cD: [-1, -.3, .2], gD: [-160, -.1], pI: [.07, .12, .20], rI: [-10, 20, 0], pD: [-.08, .13, -.12], rD: [-40, 26, .1] }, gu)], [46 * f, gu, 's']] },
  elegante: { ciclo: 3.4, k: [[0, p.eleg = P({ cad: [-.03, .925, 0], cadR: [0, -20, 5], lom: [0, 4, -4], pec: [-3, 6, -3], cab: [2, -2, 5], mI: [.225, 1.04, .05], cI: [1, .15, -.5], gI: [70, .45], mD: [-.10, 1.36, .30], cD: [-.9, -1, -.1], gD: [-30, .35], pI: [.13, .095, .14], rI: [24, 0, .15], pD: [-.10, .095, -.02], rD: [-26, 0, 0] }), 's'], [.5, P({ cad: [-.03, .917, 0], pec: [0, 6, -3], mI: [.227, 1.03, .05], mD: [-.10, 1.345, .305], cab: [3, 2, 6] }, p.eleg), 's'], [1, p.eleg, 's']] },
  hablaH: { ciclo: 5, k: [[0, p.eleg, 's'], [.26, p.eleg, 's'], [.42, p.eleg2 = P({ mD: [-.42, 1.18, .30], cD: [-.7, -1, -.4], gD: [-80, .05], cab: [-2, -4, -4], pec: [-4, 0, 0] }, p.eleg), 's'], [.62, p.eleg2, 's'], [.78, P({ mD: [-.02, 1.30, .50], cD: [-.9, -.8, 0], gD: [-60, .7], cab: [6, 0, 3] }, p.eleg), 's'], [1, p.eleg, 's']] },
  victoriaH: { k: [[0, gu], [.25, P({ cad: [0, .95, 0], cadR: [0, 160, 0], cab: [0, 150, 0], mI: [.12, 1.70, .10], mD: [-.12, 1.70, .10], cI: [1, 0, 0], cD: [-1, 0, 0], gI: [120, 0], gD: [120, 0], pI: [.04, .14, .05], rI: [180, 30, 0], pD: [-.05, .14, -.04], rD: [150, 30, 0] }, gu), 'i'], [.52, p.vicH = P({ cad: [-.03, .93, 0], cadR: [-2, 340, 5], lom: [-4, 6, -4], pec: [-6, 8, -3], cab: [-4, 356, 6], mI: [.225, 1.04, .05], cI: [1, .15, -.5], gI: [70, .45], mD: [-.36, 1.86, .12], cD: [-1, -.2, .2], gD: [-150, -.05], pI: [.13, .095, .14], rI: [384, 0, .15], pD: [-.10, .095, -.02], rD: [334, 0, 0] }), 'o'], [6, p.vicH]] },
  cargaH: { k: [[0, gu], [.16, p.carH = P({ cad: [0, .99, 0], cadR: [-4, -20, 0], lom: [-4, 0, 0], pec: [-6, 0, 0], cab: [-4, -8, 0], mI: [.20, 1.78, .12], cI: [1, .1, .1], gI: [140, 0], mD: [-.20, 1.80, .08], cD: [-1, .1, .1], gD: [140, 0], pI: [.05, .17, .06], rI: [0, 36, 0], pD: [-.05, .17, -.05], rD: [-20, 38, 0] }), 'o'], [3, p.carH]] },
});
CLIPS.danza = { ciclo: .62, k: [[0, poseDe('patada', 9), 's'], [.25, poseDe('giro', 12), 's'], [.5, poseDe('gancho_hana', 12, 360), 's'], [.75, poseDe('remolino', 9, 360), 's'], [1, poseDe('patada', 9, 720), 's']] };
const PROPIO = {}; export const clipDe = (id, c) => { const k = c + '_' + id; return PROPIO[k] ?? (PROPIO[k] = CLIPS[k] ? k : c); };
const tmp = new Float32Array(N);
export function muestra(clip, t, out) {
  const c = CLIPS[clip], k = c.k; if (c.ciclo) t = (t / c.ciclo) % 1; let i = 0; while (i < k.length - 1 && k[i + 1][0] <= t) i++;
  if (i >= k.length - 1) { out.set(k[k.length - 1][1]); return out; }
  const a = k[i], b = k[i + 1], u = E[b[2] || 'l'](Math.max(0, Math.min(1, (t - a[0]) / Math.max(1e-5, b[0] - a[0]))));
  for (let j = 0; j < N; j++) out[j] = a[1][j] + (b[1][j] - a[1][j]) * u; return out;
}

// ---------- ESQUELETO
const a = new V3(), b = new V3(), c = new V3(), d = new V3(), x = new V3(), y = new V3(), z = new V3(), m1 = new M4(), q1 = new Q(), q2 = new Q(), q3 = new Q(), eu = new THREE.Euler();
const base3 = (X, Z, out) => { z.copy(Z).addScaledVector(X, -Z.dot(X)).normalize(); y.crossVectors(z, X); m1.makeBasis(X, y, z); return out.setFromRotationMatrix(m1); };
// LÍMITES DEL CUERPO: lo que un codo, una rodilla, una mano o un pie de verdad no pueden hacer. Todo se mide desde el pecho o la cadera, así vale en giros y volteretas
const ip = new Q(), u1 = new V3(), u2 = new V3(), u3 = new V3(), blando = (v, m, e) => .5 * (v + m + Math.sqrt((v - m) * (v - m) + e * e));
const acerca = (po, na, eje, max, st, k) => { // deja el codo o la rodilla a no más de max del rumbo natural (alrededor del eje de la extremidad)
  u1.copy(po).addScaledVector(eje, -po.dot(eje)); u2.copy(na).addScaledVector(eje, -na.dot(eje)); if (u2.lengthSq() < 1e-5) return po; u2.normalize(); if (u1.lengthSq() < 1e-5) return po.copy(u2); u1.normalize();
  const an = Math.acos(Math.max(-1, Math.min(1, u1.dot(u2)))); let q = an <= max * .6 ? an : max * .6 + max * .4 * (1 - Math.exp(-(an - max * .6) / (max * .4))); if (an > 2.5) q *= Math.max(0, (3.14159 - an) / .6416); u3.crossVectors(u2, u1); if (u3.dot(eje) < 0) q = -q;
  if (st) { const v = st[k]; q = st[k] = v == null || st.d <= 0 ? q : v + (q - v) * (1 - Math.exp(-st.d * 30)); } u3.crossVectors(eje, u2); return po.copy(u2).multiplyScalar(Math.cos(q)).addScaledVector(u3, Math.sin(q));
};
// el cuello gira hasta donde gira un cuello: la cabeza busca al rival, pero en vueltas y volteretas se va con el pecho y nunca da un tirón
const qr = new Q(), qi = new Q(), CU = 1.16, cuello = (q, pe, st) => {
  qr.copy(pe).invert().multiply(q); if (qr.w < 0) qr.set(-qr.x, -qr.y, -qr.z, -qr.w); const an = 2 * Math.acos(Math.min(1, qr.w)); let k = an <= CU * .7 ? an : CU * .7 + CU * .3 * (1 - Math.exp(-(an - CU * .7) / (CU * .3))); if (an > 2.3) k *= Math.max(0, (3.14159 - an) / .8416); if (an > 1e-4) qr.slerp(qi.identity(), 1 - k / an);
  if (!st.cu) st.cu = new Q().copy(qr); else if (st.d <= 0) st.cu.copy(qr); else { const f = st.cu.angleTo(qr); if (f > 1e-5) st.cu.slerp(qr, Math.min(1 - Math.exp(-st.d * 34), st.d * 15 / f)); } return q.copy(pe).multiply(st.cu);
};
// INERCIA: cada parte del cuerpo sigue a su pose con un resorte propio. La cadera manda, el torso y la cabeza llegan un pelo después, los puños se pasan un poquito y vuelven
const RES = {}; { const g = (ks, f, ze, r) => { for (const k of ks) for (let i = 0; i < CAMPOS[k]; i++) { const w = 2 * Math.PI * f; RES[OFF[k] + i] = [2 * ze / w, 1 / (w * w), r * ze / w]; } };
  g(['cad'], 12, .9, 1.95); g(['cadR'], 13, .9, 2); g(['lom', 'pec'], 9, .74, 1.7); g(['cab'], 8, .8, 1.7); g(['mI', 'mD'], 13, .68, 1.95); g(['gI', 'gD'], 12, .8, 1.6); g(['cI', 'cD'], 8, 1, 1); g(['pI', 'pD'], 16, .9, 2); g(['rI', 'rD'], 16, 1, 1.9); g(['kI', 'kD'], 14, 1, 1.6); }
const GIRA = ['cadR', 'cab', 'rI', 'rD'].map(k => OFF[k] + (k[0] === 'r' ? 0 : 1));
export class Animador {
  constructor(fig) {
    this.f = fig; this.v = new Float32Array(N); this.de = new Float32Array(N); this.m = new Float32Array(N); this.v.set(G); this.clip = 'quieto'; this.t = 0; this.mez = 1; this.dur = .1; this.espejo = 1; this.vel = 1; this.g = {}; this.extra = null;
    const B = fig.bind; this.r = {}; const dirq = (A, C, Z) => { const X = new V3().subVectors(B[C], B[A]); const L = X.length(); X.normalize(); return { L, qi: base3(X, Z, new Q()).invert() }; };
    const fz = new V3(0, 0, 1); for (const s of 'LR') { this.r['b' + s] = dirq('brazo' + s, 'ante' + s, fz); this.r['a' + s] = dirq('ante' + s, 'mano' + s, fz); this.r['m' + s] = dirq('muslo' + s, 'pierna' + s, fz); this.r['p' + s] = dirq('pierna' + s, 'pie' + s, fz); }
    for (const n in fig.h) this.g[n] = { q: new Q(), p: new V3() };
  }
  pon(clip, t = 0, mez = .07) { clip = clipDe(this.f.id, clip); if (this.clip === clip && !CLIPS[clip].k) return; this.de.set(this.v); this.clip = clip; this.t = t; this.dur = mez; this.mez = mez > 0 ? 0 : 1; if (mez <= 0) { muestra(clip, t, this.v); this.y0 = 0; this.nuevo = 1; return; } if (this.y0) this.de.set(this.xp); muestra(clip, t, this.m); for (const o of GIRA) { while (this.de[o] - this.m[o] > 180) this.de[o] -= 360; while (this.de[o] - this.m[o] < -180) this.de[o] += 360; } }
  paso(dt) {
    if (this.fijo != null) this.t = this.fijo + (dt > 0 ? .012 : 0); else this.t += dt * this.vel; muestra(this.clip, this.t, this.m); if (this.mez < 1) { this.mez = Math.min(1, this.mez + dt / this.dur); const k = suave(this.mez); for (let i = 0; i < N; i++) this.v[i] = this.de[i] + (this.m[i] - this.de[i]) * k; } else this.v.set(this.m);
    const dm = this.fijo != null && dt === 0 ? 0 : dt * (this.vel < 1 ? Math.max(.12, this.vel) : 1); this.muelle(dm); (this.st || (this.st = {})).d = this.nuevo ? 0 : dm; this.nuevo = 0; this.aplica();
  }
  muelle(dt) { // resorte de segundo orden, estable a cualquier velocidad de pantalla
    const X = this.v; if (!this.yy) { this.yy = new Float32Array(N); this.yd = new Float32Array(N); this.xp = new Float32Array(N); this.y0 = 0; }
    const Y = this.yy, D = this.yd, L = this.xp; if (!this.y0 || dt > .12) { Y.set(X); L.set(X); D.fill(0); this.y0 = 1; return; } if (dt <= 0) { if (this.fijo != null) { this.y0 = 0; return; } X.set(Y); return; }
    for (const o of GIRA) { let s = 0; while (X[o] - L[o] + s > 200) s -= 360; while (X[o] - L[o] + s < -200) s += 360; if (s) { L[o] -= s; Y[o] -= s; } }
    const n = dt > .02 ? Math.ceil(dt / .0167) : 1, T = dt / n;
    for (let i = 0; i < N; i++) { const q = RES[i], x = X[i]; if (!q) { Y[i] = L[i] = x; continue; } const xd = (x - L[i]) / dt, k2 = Math.max(q[1], T * T / 2 + T * q[0] / 2, T * q[0]); let y = Y[i], v = D[i], x0 = L[i]; for (let j = 0; j < n; j++) { x0 += xd * T; y += T * v; v += T * (x0 + q[2] * xd - y - q[0] * v) / k2; } Y[i] = y; D[i] = v; L[i] = x; X[i] = y; }
  }
  get(k, out, e) { const o = OFF[k]; return out.set(this.v[o] * e, this.v[o + 1], this.v[o + 2]); }
  giro(k, out, e) { const o = OFF[k]; eu.set(this.v[o] * RAD, this.v[o + 1] * RAD * e, this.v[o + 2] * RAD * e, 'YXZ'); return out.setFromEuler(eu); }
  hueso(n, padre, q) { const g = this.g[n], h = this.f.h[n], pg = this.g[padre]; g.q.copy(q); g.p.copy(h.userData.base).applyQuaternion(pg.q).add(pg.p); h.quaternion.copy(q2.copy(pg.q).invert().multiply(q)); return g; }
  aplica() {
    const st = this.st || (this.st = { d: 0 }), e = this.espejo, h = this.f.h, g = this.g, w = this.w || (this.w = { q: new Q(), t: new V3(), po: new V3() }), v = this.v;
    g.cadera.q.copy(this.giro('cadR', q1, e)); this.get('cad', g.cadera.p, e); h.cadera.position.copy(g.cadera.p); h.cadera.quaternion.copy(q1);
    this.hueso('lomo', 'cadera', w.q.copy(g.cadera.q).multiply(this.giro('lom', q3, e))); this.hueso('pecho', 'lomo', w.q.copy(g.lomo.q).multiply(this.giro('pec', q3, e)));
    this.giro('cab', q3, e); if (this.mira) q3.premultiply(this.mira); const qc = this.qc || (this.qc = new Q()); cuello(qc.copy(q3), g.pecho.q, st); this.hueso('cuello', 'pecho', w.q.copy(g.pecho.q).slerp(qc, .5)); this.hueso('cabeza', 'cuello', qc);
    for (const s of 'LR') {
      const src = (s === 'L') === (e > 0) ? 'I' : 'D', sg = s === 'L' ? 1 : -1, M = this.get('m' + src, w.t, e), po = this.get('c' + src, w.po, e);
      // la mano nunca va detrás del cuerpo ni se mete en el torso
      { x.set(0, 0, 1).applyQuaternion(g.pecho.q); y.set(0, 1, 0).applyQuaternion(g.pecho.q); const w = Math.min(1, Math.max(0, (x.z + .80) / .35)) * Math.min(1, Math.max(0, (y.y - .25) / .35)), z0 = M.z - g.pecho.p.z; M.z += (blando(z0, -.02, .10) - z0) * w; } // de perfil tampoco se queda atrás
      ip.copy(g.pecho.q).invert(); u1.subVectors(M, g.pecho.p).applyQuaternion(ip); { const z0 = u1.z; u1.z = blando(z0, .03, .10); const alto = 1 - Math.min(1, Math.max(0, (u1.y - .10) / .14)), X = sg * u1.x, rx = .235, rz = .20, k = Math.hypot(X / rx, u1.z / rz); if (X < 0 && z0 < .02) u1.x = sg * (X + (.10 - X) * Math.min(1, (.02 - z0) / .10)); if (k < 1 && alto > 0) { const n = 1 + (1 / Math.max(.25, k) - 1) * alto; u1.x *= n; u1.z *= n; } } M.copy(u1).applyQuaternion(g.pecho.q).add(g.pecho.p);
      // clavícula acompaña a la mano
      const cl = g['clav' + s]; this.hueso('clav' + s, 'pecho', g.pecho.q); a.copy(h['brazo' + s].userData.base).applyQuaternion(cl.q).add(cl.p); const up = Math.max(-.2, Math.min(.55, (M.y - a.y) * .7)); d.subVectors(M, a); const ade = Math.max(-.25, Math.min(.35, (d.x * -sg) * .5 + .0));
      eu.set(0, -sg * ade, sg * up, 'YXZ'); this.hueso('clav' + s, 'pecho', w.q.copy(g.pecho.q).multiply(q3.setFromEuler(eu)));
      const br = this.g['brazo' + s]; br.p.copy(h['brazo' + s].userData.base).applyQuaternion(cl.q).add(cl.p);
      { // codo: abajo y afuera; con la mano arriba se abre hacia el lado
        u1.subVectors(M, br.p).applyQuaternion(ip); const ar = Math.min(1, Math.max(0, (u1.y + .02) / .34)), ba = Math.min(1, Math.max(0, (-u1.y - .16) / .26)) * Math.min(1, Math.max(0, (.34 - u1.z) / .24)), cr = Math.min(1, Math.max(0, -(u1.x * sg) / .22)); d.copy(u1).normalize(); u3.set(sg * (.50 + .55 * ar + .30 * ba + .35 * cr), -1 + .85 * ar + .55 * ba, -.12 + .22 * ar - .42 * ba + .10 * cr); y.copy(po).applyQuaternion(ip); c.copy(u3); acerca(y, c, d, .84, st, 'b' + src); po.copy(y).applyQuaternion(g.pecho.q); }
      this.dos(s, br.p, M, po, 'b' + s, 'a' + s, 'brazo' + s, 'ante' + s, 'clav' + s, -1, v[OFF['g' + src]] * RAD * sg);
      const an = g['ante' + s], o = OFF['g' + src]; const tw = v[o] * RAD * sg; x.copy(h['mano' + s].userData.base).normalize(); w.q.copy(an.q).multiply(q3.setFromAxisAngle(x, tw * .5)); this.hueso('mano' + s, 'ante' + s, w.q);
      const cu = v[o + 1]; this.curl('ded1' + s, 'mano' + s, -sg * cu * 1.45); this.curl('ded2' + s, 'ded1' + s, -sg * cu * 1.75); const pg = h['pulg' + s]; eu.set(cu * .15, sg * cu * .95, -sg * cu * .75, 'YXZ'); pg.quaternion.setFromEuler(eu);
      const P = this.get('p' + src, w.t, e), r = OFF['r' + src]; const ya = v[r] * RAD * e; const mu = g['muslo' + s]; mu.p.copy(h['muslo' + s].userData.base).applyQuaternion(g.cadera.q).add(g.cadera.p);
      const ko = v[r + 2]; po.set(Math.sin(ya) + sg * ko, .12, Math.cos(ya)); const kk = this.get('k' + src, new V3(), e), kw = Math.min(1, kk.length()); if (kw > .01) po.multiplyScalar(1 - kw).add(kk); 
      let yb = ya; { // rodilla: siempre hacia donde mira la cadera; el pie, hacia donde mira la rodilla
        ip.copy(g.cadera.q).invert(); d.subVectors(P, mu.p).applyQuaternion(ip).normalize(); y.copy(po).applyQuaternion(ip); c.set(sg * .22, .30, 1); acerca(y, c, d, .92, st, 'p' + src); po.copy(y).applyQuaternion(g.cadera.q);
        x.set(0, 0, 1).applyQuaternion(g.cadera.q); const hc = Math.hypot(x.x, x.z); if (hc > .35) { const yc = Math.atan2(x.x, x.z) + sg * .30; let di = (ya - yc) % 6.28319; if (di > 3.14159) di -= 6.28319; if (di < -3.14159) di += 6.28319; const mx = .98, lim = Math.abs(di) <= mx * .6 ? di : Math.sign(di) * (mx * .6 + mx * .4 * (1 - Math.exp(-(Math.abs(di) - mx * .6) / (mx * .4)))); yb = ya + (lim - di) * Math.min(1, (hc - .35) / .3); } }
      this.dos(s, mu.p, P, po, 'm' + s, 'p' + s, 'muslo' + s, 'pierna' + s, 'cadera', 1, 0);
      eu.set(v[r + 1] * RAD, yb, 0, 'YXZ'); w.q.setFromEuler(eu); if (kw > .01) { eu.set(v[r + 1] * RAD, 0, 0, 'YXZ'); w.q.slerp(q3.setFromEuler(eu).premultiply(g['pierna' + s].q), kw); } this.hueso('pie' + s, 'pierna' + s, w.q);
    }
  }
  curl(n, pa, an) { const h = this.f.h[n]; h.quaternion.setFromAxisAngle(z.set(0, 0, 1), an); }
  dos(s, S, T, pole, k1, k2, h1, h2, padre, sg, tw) { // dos huesos: hombro-codo-mano o cadera-rodilla-pie
    const L1 = this.r[k1].L, L2 = this.r[k2].L; d.subVectors(T, S); let D = d.length(); const mx = (L1 + L2) * .9985, mn = Math.abs(L1 - L2) + .04; d.normalize(); D = Math.max(mn, Math.min(mx, D));
    b.copy(pole).addScaledVector(d, -pole.dot(d)); if (b.lengthSq() < 1e-6) b.set(0, 0, 1); b.normalize(); const ca = (L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), sa = Math.sqrt(Math.max(0, 1 - ca * ca));
    a.copy(d).multiplyScalar(ca).addScaledVector(b, sa); c.copy(d).multiplyScalar(D).addScaledVector(a, -L1).normalize(); // a: primer hueso, c: segundo
    const Zd = x.copy(b).multiplyScalar(sg); const Z1 = new V3().copy(Zd).addScaledVector(a, -Zd.dot(a)).normalize(), Y1 = new V3().crossVectors(Z1, a), Z2 = new V3().crossVectors(c, Y1);
    const w = this.w; base3(a, Z1, q1).multiply(this.r[k1].qi); this.hueso(h1, padre, w.q.copy(q1)); base3(c, Z2, q1).multiply(this.r[k2].qi); w.q.copy(q1); if (tw) { x.copy(this.f.h['mano' + s].userData.base).normalize(); w.q.multiply(q3.setFromAxisAngle(x, tw * .5)); } this.hueso(h2, h1, w.q);
  }
}

// ---------- TELAS: tiras que cuelgan y siguen el movimiento
export class Tela {
  constructor(escena, fig, o) { // o: hueso, puntos de amarre [[x,y,z],[x,y,z]], n, largo, ancho punta, color, colorB
    this.f = fig; this.o = o; this.n = o.n || 8; this.w = o.w || 1; const n = this.n, w = this.w; this.p = []; this.a = [];
    for (let j = 0; j <= w; j++) { const u = j / w, A = new V3(...o.a).lerp(new V3(...o.b), u); if (fig.esb && o.hueso !== 'cabeza') { A.x *= fig.esb[0]; A.z *= fig.esb[1]; } if (o.curva) A.z -= Math.sin(u * Math.PI) * o.curva; this.a.push(A.sub(fig.bind[o.hueso])); for (let i = 0; i <= n; i++) this.p.push({ p: new V3(), v: new V3(), l: new V3() }); }
    const g = new THREE.BufferGeometry(), N = (n + 1) * (w + 1); this.pos = new Float32Array(N * 3); this.nor = new Float32Array(N * 3); g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(this.nor, 3).setUsage(THREE.DynamicDrawUsage)); const col = new Float32Array(N * 3), A = new THREE.Color(o.color), B = new THREE.Color(o.colorB || o.color), C = new THREE.Color(); const ix = [];
    for (let j = 0; j <= w; j++) for (let i = 0; i <= n; i++) { C.copy(A).lerp(B, Math.max(0, (i / n - .45) / .55)); if (o.pliega) C.multiplyScalar(j % 2 ? 1 - o.pliega * Math.min(1, i / n * 2.2) : 1 + o.pliega * .4); C.toArray(col, (j * (n + 1) + i) * 3); if (j < w && i < n) { const q = j * (n + 1) + i; if (o.rota && i > n - 3 && ((j * 7 + i * 3) % 5) < 2) continue; ix.push(q, q + 1, q + n + 1, q + 1, q + n + 2, q + n + 1); } }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); const bo = new Float32Array(N * 2); for (let j = 0; j <= w; j++) for (let i = 0; i <= n; i++) { const q = (j * (n + 1) + i) * 2; bo[q] = j / w * 2 - 1; bo[q + 1] = o.rota ? 0 : i / n; } g.setAttribute('bo', new THREE.BufferAttribute(bo, 2)); g.setIndex(ix); this.g = g;
    this.m = new THREE.Mesh(g, matTela(fig)); this.m.frustumCulled = false; this.m.castShadow = true; escena.add(this.m); this.ini = false; this.t = Math.random() * 9;
  }
  paso(dt, viento) {
    dt = Math.min(dt, 1 / 30); this.t += dt; const o = this.o, n = this.n, w = this.w, H = this.f.h[o.hueso], s = o.largo * this.f.alto / n; const P = this.p; H.updateWorldMatrix(true, false); const at = this.at || (this.at = Array.from({ length: w + 1 }, () => new V3()));
    for (let j = 0; j <= w; j++) at[j].copy(this.a[j]).applyMatrix4(H.matrixWorld); const cen = a.setFromMatrixPosition(this.f.h.cadera.matrixWorld).clone(), atr = b.set(0, 0, -1).applyQuaternion(this.f.raiz.quaternion).clone();
    const de = this.de || (this.de = new V3()); if (o.det) { de.set(0, 0, -o.det).applyQuaternion(H.getWorldQuaternion(this.qh || (this.qh = new Q()))); de.y = 0; if (de.lengthSq() < .05) de.set(0, 0, 0); else de.normalize(); }
    const pasos = 2, h = dt / pasos, dam = Math.exp(-h * (o.dam || 2.6)), tope = (o.dam ? 5.5 : 14) * h;
    for (let k = 0; k < pasos; k++) for (let j = 0; j <= w; j++) for (let i = 0; i <= n; i++) {
      const q = P[j * (n + 1) + i]; if (!this.ini) { q.p.copy(at[j]).addScaledVector(atr, i * s * .3 * (o.a[2] > 0 ? -.4 : 1)); q.p.y -= i * s * .9; q.l.copy(q.p); } if (i === 0) { q.l.copy(q.p); q.p.copy(at[j]); continue; }
      let vx = (q.p.x - q.l.x) * dam, vy = (q.p.y - q.l.y) * dam, vz = (q.p.z - q.l.z) * dam; const vv = Math.hypot(vx, vy, vz); if (vv > tope) { const m = tope / vv; vx *= m; vy *= m; vz *= m; } q.l.copy(q.p); const f = Math.sin(this.t * 3.1 + i * .7 + j * .9) * .5 + .5; q.p.x += vx + (viento.x * (.5 + f) + atr.x * (o.atras || 0)) * h * h; q.p.y += vy + (-(o.g || 9) + f * 1.4) * h * h; q.p.z += vz + (viento.z * (.5 + f) + atr.z * (o.atras || 0) + Math.sin(this.t * 2.3 + i * .6) * 1.6) * h * h;
    }
    this.ini = true;
    for (let k = 0; k < (o.dam ? 7 : 4); k++) for (let j = 0; j <= w; j++) for (let i = 1; i <= n; i++) {
      const q = P[j * (n + 1) + i], r = P[j * (n + 1) + i - 1]; d.subVectors(q.p, r.p); let L = d.length() || 1e-5; const ds = (L - s * (o.picos && i === n ? (j % 2 ? 1 - o.picos : 1 + o.picos) : 1)) / L; if (i === 1) q.p.addScaledVector(d, -ds); else { q.p.addScaledVector(d, -ds * .62); r.p.addScaledVector(d, ds * .38); }
      if (j > 0) { const l = P[(j - 1) * (n + 1) + i], an = at[j].distanceTo(at[j - 1]) * (1 + (o.abre || 0) * i / n); d.subVectors(q.p, l.p); L = d.length() || 1e-5; const e2 = (L - an) / L * (L < an && o.abre ? .12 : .5); q.p.addScaledVector(d, -e2); l.p.addScaledVector(d, e2); }
      if (o.r) { const dx = q.p.x - cen.x, dz = q.p.z - cen.z, D = Math.hypot(dx, dz); if (D < o.r && q.p.y < cen.y + .55) { const m = (o.r - D) / (D || 1e-5); q.p.x += dx * m; q.p.z += dz * m; } }
      if (o.det) { const s0 = (q.p.x - cen.x) * de.x + (q.p.z - cen.z) * de.z, li = .07 + .05 * i / n; if (s0 < li) { const m = Math.min(.09, li - s0); q.p.x += de.x * m; q.p.z += de.z * m; q.l.x += de.x * m * .7; q.l.z += de.z * m * .7; } }
      if (q.p.y < .02 + (this.piso || 0)) q.p.y = .02 + (this.piso || 0);
    }
    if (w === 1 && o.cinta) for (let i = 0; i <= n; i++) { const q = P[i], r = P[n + 1 + i]; d.subVectors(r.p, q.p); const L = d.length() || 1e-5, k = (1 - i / n * .1) * o.cinta / L; c.addVectors(q.p, r.p).multiplyScalar(.5); q.p.copy(c).addScaledVector(d, -k * .5); r.p.copy(c).addScaledVector(d, k * .5); }
    for (let i = 0; i < P.length; i++) P[i].p.toArray(this.pos, i * 3); this.g.attributes.position.needsUpdate = true; this.g.computeVertexNormals();
  }
  reinicia() { this.ini = false; }
}
// ---------- CADENAS: huesos con peso para el pelo, las faldas y las telas que son parte del cuerpo
const nada = { dispose() {} }, cA = new V3(), cB = new V3(), cC = new V3(), cD = new V3(), cE = new V3(), cV = new V3(), qA = new Q(), qB = new Q(), qC = new Q(), qD = new Q();
export class Cadena {
  constructor(fig, o) {
    this.f = fig; this.o = o; this.m = { visible: true, geometry: nada, material: nada }; this.b = o.h.map(n => fig.h[n]); const P = o.h.map(n => fig.bind[n]).concat([new V3(...o.p)]), n = this.b.length;
    this.d = []; this.l = []; this.p = []; this.a = []; this.q = []; for (let i = 0; i < n; i++) { const v = new V3().subVectors(P[i + 1], P[i]); this.l.push(v.length()); this.d.push(v.normalize()); this.p.push(new V3()); this.a.push(new V3()); this.q.push(new Q()); }
    this.pad = this.b[0].parent; this.sig = o.s ? fig.h[o.s[0]] : null; this.ini = false; this.t = Math.random() * 9; this.ch = (fig.choques || []).filter(c => (o.c || '').includes(c[0])).map(c => ({ a: fig.h[c[1]], b: fig.h[c[2]], ra: c[3], rb: c[4], pa: new V3(), pb: new V3() })); this.u = new V3();
  }
  paso(dt, viento) {
    dt = Math.min(dt, 1 / 30); if (dt < 1e-5) return; this.t += dt; const o = this.o, n = this.b.length, S = this.f.alto, P = this.p, A = this.a; this.pad.updateWorldMatrix(true, false); const raiz = cA.copy(this.b[0].position).applyMatrix4(this.pad.matrixWorld); this.pad.getWorldQuaternion(qA); qB.copy(qA); if (this.sig) { this.sig.getWorldQuaternion(qC); qB.slerp(qC, o.s[1] * .55); }
    if (this.ini && raiz.distanceToSquared(this.u) > .5) this.ini = false; this.u.copy(raiz);
    if (!this.ini) { const h = cB.copy(raiz); for (let i = 0; i < n; i++) { h.addScaledVector(cC.copy(this.d[i]).applyQuaternion(qB), this.l[i] * S); P[i].copy(h); A[i].copy(h); } this.ini = true; }
    for (const c of this.ch) { c.pa.setFromMatrixPosition(c.a.matrixWorld); c.pb.setFromMatrixPosition(c.b.matrixWorld); }
    const N = 2, h = dt / N, dam = Math.exp(-h * o.a), tope = (o.v || (o.s ? 3 : 4.5)) * h, r1 = Math.sin(this.t * 2.7) * .5 + .5, r2 = Math.sin(this.t * 1.7 + 2);
    for (let s = 0; s < N; s++) { const cab = cB.copy(raiz); qC.copy(qB);
      for (let i = 0; i < n; i++) {
        const dr = cC.copy(this.d[i]).applyQuaternion(qC), L = this.l[i] * S, p = P[i], a = A[i], v = cD.subVectors(p, a).multiplyScalar(dam), vl = v.length(); if (vl > tope) v.multiplyScalar(tope / vl); a.copy(p); p.add(v).addScaledVector(dr, o.k * h * (1 - i / n * .45)); p.y -= o.g * h * h; p.x += viento.x * (.4 + r1 * .9) * h * h; p.z += (viento.z + r2 * .8) * h * h;
        for (const c of this.ch) { const e = cE.subVectors(c.pb, c.pa), t = Math.max(0, Math.min(1, cV.subVectors(p, c.pa).dot(e) / (e.lengthSq() || 1))), R = (c.ra + (c.rb - c.ra) * t) * S; e.multiplyScalar(t).add(c.pa); cV.subVectors(p, e); const D = cV.length(); if (D < R && D > 1e-4) p.addScaledVector(cV, (R - D) / D); }
        v.subVectors(p, cab); const w = v.length() || 1; v.multiplyScalar(1 / w); { const cm = o.m ? o.m[i ? 1 : 0] : o.s ? (i ? .86 : .66) : (i ? .74 : .50), co = v.dot(dr); if (co < cm) { cE.copy(v).addScaledVector(dr, -co); const pl = cE.length(); if (pl > 1e-4) v.copy(dr).multiplyScalar(cm).addScaledVector(cE, Math.sqrt(1 - cm * cm) / pl); else v.copy(dr); p.copy(cab).addScaledVector(v, L); } } if (p.y < .02) { p.y = .02; v.subVectors(p, cab).normalize(); } p.copy(cab).addScaledVector(v, L); qD.setFromUnitVectors(dr, v); this.q[i].copy(qD).multiply(qC); qC.copy(this.q[i]); cab.copy(p);
      } }
    qC.copy(qA).invert(); for (let i = 0; i < n; i++) { this.b[i].quaternion.copy(qC).multiply(this.q[i]); qC.copy(this.q[i]).invert(); } this.b[0].updateWorldMatrix(false, true);
  }
  reinicia() { this.ini = false; }
}
export const cuelgas = (esc, f, id) => [...(f.telas || TELAS[id] || []).map(o => new Tela(esc, f, o)), ...(f.cadenas || []).map(o => new Cadena(f, o))];
import { LUZ } from './personaje.js';
function matTela(fig) {
  return new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...LUZ, golpe: fig.u.golpe, brillo: fig.u.brillo }, vertexShader: `attribute vec3 color; attribute vec2 bo; varying vec3 vC, vN; varying vec2 vB; void main(){ vB=bo; vC=color; vN=normal; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform vec3 dir, sol, sombra; uniform float golpe, brillo; varying vec3 vC, vN; varying vec2 vB; void main(){ vec3 N=normalize(vN)*(gl_FrontFacing?1.:-1.); float nl=dot(N,dir)*.5+.5; vec3 l=mix(sombra*.8,sol,smoothstep(.46,.52,nl)); l=mix(l,sombra*.5,1.-smoothstep(.16,.2,nl)); vec2 bw=max(fwidth(vB)*1.5,vec2(.012,.004)); float tin=max(step(1.-bw.x,abs(vB.x)),step(1.-bw.y,vB.y)); vec3 cc=mix(vC*l,vC*.05+vec3(.006,.003,.012),tin*(1.-smoothstep(.25,.6,bw.x))); gl_FragColor=vec4(mix(cc,vec3(1.),golpe*.85)*brillo,1.);
    #include <colorspace_fragment>
    }` });
}
export const TELAS = {
  izan: [{ hueso: 'pecho', a: [.030, 1.500, -.110], b: [.084, 1.490, -.100], n: 11, w: 2, largo: .92, abre: .06, color: '#2fc4a8', colorB: '#7af0d8', r: .13, atras: 5, g: 7, picos: .12 }, { hueso: 'pecho', a: [-.024, 1.500, -.114], b: [.030, 1.496, -.112], n: 10, w: 2, largo: .70, abre: .06, color: '#26ac94', colorB: '#7af0d8', r: .13, atras: 5, g: 7, picos: .12 }],
  shiori: [{ hueso: 'cadera', a: [-.050, 1.050, -.110], b: [.050, 1.050, -.110], n: 9, w: 3, largo: .70, abre: .3, color: '#c9a6ee', colorB: '#f0a8d8', r: .20, atras: 2, picos: .1 }],
  gantetsu: [{ hueso: 'cadera', a: [-.030, .985, .160], b: [.030, .985, .160], n: 7, largo: .40, cinta: .100, color: '#c0301a', colorB: '#6a1410', r: .20 }],
  hakuro: [{ hueso: 'cadera', a: [-.094, .990, .130], b: [-.058, .990, .142], n: 7, largo: .38, cinta: .048, color: '#3f86d8', colorB: '#cfe4ff', r: .18 }],
  ayame: [{ hueso: 'cadera', a: [-.060, 1.056, -.112], b: [.000, 1.056, -.118], n: 10, largo: .80, cinta: .080, color: '#f1f3ff', colorB: '#8a9cf0', r: .20, atras: 2 }, { hueso: 'cadera', a: [.000, 1.056, -.118], b: [.060, 1.056, -.112], n: 9, largo: .66, cinta: .076, color: '#dfe5ff', colorB: '#6a7af0', r: .20, atras: 2 }],
  ryoma: [{ hueso: 'cadera', a: [-.050, 1.010, -.140], b: [.000, 1.010, -.146], n: 9, largo: .60, cinta: .070, color: '#c22a1c', colorB: '#ffc93a', r: .18, atras: 3 }, { hueso: 'cadera', a: [.000, 1.010, -.146], b: [.050, 1.010, -.140], n: 8, largo: .50, cinta: .066, color: '#ff8a26', colorB: '#ffdc4a', r: .18, atras: 3 }],
  kenzo: [{ hueso: 'cadera', a: [-.092, 1.010, .128], b: [-.056, 1.010, .138], n: 8, largo: .46, cinta: .050, color: '#6a3aa0', colorB: '#9adf2a', r: .17 }, { hueso: 'cadera', a: [-.074, 1.008, .132], b: [-.040, 1.008, .140], n: 6, largo: .32, cinta: .046, color: '#54288a', colorB: '#9adf2a', r: .17 }],
  tsubaki: [{ hueso: 'cabeza', a: [-.104, 1.735, -.020], b: [-.104, 1.730, -.044], n: 7, largo: .28, cinta: .026, color: '#f2c640', colorB: '#fff0b8', g: 9, atras: 2 }, { hueso: 'cadera', a: [.044, 1.050, -.150], b: [.090, 1.046, -.142], n: 8, largo: .44, cinta: .060, color: '#f2c640', colorB: '#fff0b8', r: .17, atras: 2 }],
  shin: [{ hueso: 'pecho', a: [.030, 1.500, -.110], b: [.080, 1.490, -.100], n: 10, w: 2, largo: .72, abre: .05, color: '#7a3fc0', colorB: '#4a1f86', r: .13, atras: 4.5, g: 8, picos: .12 }, { hueso: 'pecho', a: [-.020, 1.500, -.114], b: [.034, 1.496, -.112], n: 9, w: 2, largo: .54, abre: .05, color: '#6a32ae', colorB: '#3c1870', r: .13, atras: 4.5, g: 8, picos: .12 }],
  goro: [{ hueso: 'cadera', a: [-.092, 1.010, .150], b: [-.050, 1.010, .164], n: 7, largo: .40, cinta: .056, color: '#c2402c', colorB: '#7a2018', r: .19 }],
  naomi: [{ hueso: 'cabeza', a: [.010, 1.735, -.130], b: [.010, 1.708, -.130], n: 8, largo: .34, cinta: .032, color: '#ff8a70', colorB: '#ffd0b8', g: 6, atras: 3 }],
  raiko: [{ hueso: 'cadera', a: [-.060, 1.036, .112], b: [-.034, 1.036, .120], n: 6, largo: .30, cinta: .044, color: '#6a3cc0', colorB: '#ffe94a', r: .15 }, { hueso: 'cadera', a: [-.030, 1.040, -.130], b: [.030, 1.040, -.130], n: 8, largo: .46, cinta: .070, color: '#4a2690', colorB: '#ffe94a', r: .16, atras: 2 }],
  yukio: [{ hueso: 'cadera', a: [-.060, 1.020, -.150], b: [-.012, 1.020, -.156], n: 8, largo: .56, cinta: .070, color: '#4a86c8', colorB: '#d5f3ff', r: .19, atras: 2 }, { hueso: 'cadera', a: [.012, 1.020, -.156], b: [.060, 1.020, -.150], n: 8, largo: .56, cinta: .070, color: '#4a86c8', colorB: '#d5f3ff', r: .19, atras: 2 }],
  akane: [{ hueso: 'cadera', a: [-.040, 1.030, -.130], b: [.000, 1.030, -.134], n: 9, largo: .62, cinta: .060, color: '#ff8420', colorB: '#ffd23c', r: .16, atras: 3 }, { hueso: 'cadera', a: [.000, 1.030, -.134], b: [.040, 1.030, -.130], n: 8, largo: .52, cinta: .060, color: '#d8322c', colorB: '#ff8420', r: .16, atras: 3 }],
  dakan: [{ hueso: 'cadera', a: [-.086, .985, .118], b: [-.052, .985, .130], n: 7, largo: .36, cinta: .046, color: '#cc3427', colorB: '#7a1c18', r: .17 }, { hueso: 'cadera', a: [-.070, .983, .122], b: [-.036, .983, .132], n: 6, largo: .27, cinta: .044, color: '#b32a20', colorB: '#7a1c18', r: .17 }],
  nobu: [{ hueso: 'cadera', a: [.012, 1.010, .160], b: [.044, 1.010, .156], n: 7, largo: .30, cinta: .040, color: '#f3f1ea', colorB: '#9fd0f6', r: .17 }, { hueso: 'cadera', a: [.030, 1.008, .158], b: [.060, 1.006, .150], n: 6, largo: .24, cinta: .038, color: '#e6e6ee', colorB: '#9fd0f6', r: .17 }],
  sora: [{ hueso: 'cabeza', a: [.012, 1.722, -.150], b: [.012, 1.690, -.150], n: 8, largo: .50, cinta: .036, color: '#1f9a68', colorB: '#8fe0a8', g: 5, atras: 3 }, { hueso: 'cabeza', a: [-.02, 1.716, -.150], b: [-.02, 1.684, -.150], n: 7, largo: .40, cinta: .034, color: '#188456', colorB: '#8fe0a8', g: 5, atras: 3 }, { hueso: 'cadera', a: [.082, 1.000, .100], b: [.112, 1.000, .070], n: 7, largo: .40, cinta: .050, color: '#1f9a68', colorB: '#f0862a', r: .16 }],
  takeo: [{ hueso: 'cadera', a: [-.050, .975, .118], b: [-.086, .975, .112], n: 7, largo: .44, cinta: .044, color: '#cf3429', colorB: '#8d1f1f', r: .16 }],
  kaito: [{ hueso: 'cadera', a: [-.056, 1.046, .150], b: [-.008, 1.046, .160], n: 7, largo: .33, cinta: .050, color: '#d9602f', colorB: '#d9602f', r: .13 }, { hueso: 'cadera', a: [.008, 1.046, .160], b: [.056, 1.046, .150], n: 7, largo: .33, cinta: .050, color: '#cf5426', colorB: '#d9602f', r: .13 },
    { hueso: 'cabeza', a: [.004, 1.682, -.160], b: [.036, 1.676, -.156], n: 8, largo: .34, cinta: .034, color: '#d9602f', colorB: '#cf5426', g: 6, atras: 3 }, { hueso: 'cabeza', a: [-.036, 1.676, -.156], b: [-.004, 1.682, -.160], n: 8, largo: .30, cinta: .034, color: '#c94e22', colorB: '#d9602f', g: 6, atras: 3 }],
  zeron: [{ hueso: 'pecho', a: [.20, 1.445, -.10], b: [-.20, 1.445, -.10], curva: .06, n: 9, w: 6, largo: 1.22, abre: .9, color: '#2a1d3e', colorB: '#a3246f', r: .20, atras: 3, picos: .2, det: 1, dam: 5, g: 13, pliega: .34 }, { hueso: 'cadera', a: [.055, .97, .160], b: [-.055, .97, .160], n: 6, largo: .60, cinta: .12, color: '#b9246f', colorB: '#4a1550', r: .16 }],
  mei: [{ hueso: 'cadera', a: [-.066, 1.080, .104], b: [-.030, 1.080, .108], n: 8, largo: .52, cinta: .050, color: '#f2c04a', colorB: '#d8402f', r: .15 }, { hueso: 'cadera', a: [-.046, 1.078, .110], b: [-.014, 1.078, .110], n: 7, largo: .40, cinta: .046, color: '#ffd86a', colorB: '#d8402f', r: .15 }],
  jiro: [-.115, .0, .115].map((x, i) => ({ hueso: 'cadera', a: [x - .019, .995, .176 - Math.abs(x) * .28], b: [x + .019, .995, .176 - Math.abs(x) * .28], n: 6, largo: .25 - (i % 2) * .03, cinta: .044, color: '#fffaf0', colorB: '#efe2c8', r: .17 })),
  rin: [{ hueso: 'pecho', a: [-.090, 1.455, -.106], b: [-.006, 1.440, -.114], n: 10, w: 2, largo: .82, abre: .06, color: '#c4f0cf', colorB: '#35b97a', r: .13, atras: 4.5, g: 8, picos: .12 }, { hueso: 'pecho', a: [-.044, 1.440, -.116], b: [.036, 1.440, -.114], n: 9, w: 2, largo: .62, abre: .06, color: '#a9e6bd', colorB: '#2aa86d', r: .13, atras: 4.5, g: 8, picos: .12 },
    { hueso: 'cadera', a: [.090, 1.050, .062], b: [.112, 1.050, .030], n: 7, largo: .40, cinta: .044, color: '#eab63a', colorB: '#c98a22', r: .15 }, { hueso: 'cadera', a: [.082, 1.050, .076], b: [.100, 1.050, .048], n: 6, largo: .28, cinta: .040, color: '#f2c858', colorB: '#c98a22', r: .15 }],
  hana: [{ hueso: 'cadera', a: [-.050, .935, .112], b: [.050, .935, .112], n: 8, w: 2, largo: .45, abre: .12, color: '#f1ebef', colorB: '#f07fb2', r: .108 },
    { hueso: 'cadera', a: [.080, 1.035, -.130], b: [.001, 1.035, -.138], n: 9, w: 2, largo: .60, abre: .30, color: '#f1ebef', colorB: '#f07fb2', r: .156, atras: 1.5, det: 1 }, { hueso: 'cadera', a: [-.001, 1.035, -.138], b: [-.080, 1.035, -.130], n: 9, w: 2, largo: .60, abre: .30, color: '#f1ebef', colorB: '#f07fb2', r: .156, atras: 1.5, det: 1 }],
};
