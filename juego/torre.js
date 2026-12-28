// TORRE: los 15 pisos del modo historia y el jefe en el 16. Cada tres pisos cambia el ring y espera un guardián con más vida
import * as R from './reglas.js';
// rival y ring de cada piso; si el jugador usa a ese mismo luchador, sale el suplente de la zona
const PISOS = [['daigo', 0], ['nobu', 0], ['jiro', 0], ['rin', 4], ['lirio', 4], ['dakan', 4], ['yukio', 3], ['bjorna', 3], ['luna', 3], ['hinote', 1], ['drako', 1], ['volkan', 1], ['raiko', 5], ['astra', 5], ['ryujin', 5], ['zeron', 2]], SUPLE = { 0: 'takeo', 4: 'izan', 3: 'hakuro', 1: 'akane', 5: 'orion' };
// de dónde a dónde sube el nivel del bot (0 Fácil, 1 Normal, 2 Difícil, 3 Pesadilla), el del jefe y cuánto multiplica los premios
const CURVA = { Facil: [0, .7, .85, 1], Normal: [.2, 1.5, 1.7, 1.5], Dificil: [1, 2.4, 2.6, 2], Pesadilla: [2, 2.9, 3, 3] }, ORD = ['Facil', 'Normal', 'Dificil', 'Pesadilla'];
export const CIMA = 16;
export function nivel(u) { const i = Math.min(2, Math.floor(u)), t = Math.min(1, u - i), a = R.DIF[ORD[i]], b = R.DIF[ORD[i + 1]], o = {}; for (const k in a) o[k] = typeof a[k] === 'number' ? a[k] + (b[k] - a[k]) * t : (t < .5 ? a : b)[k]; return o; }
export class Torre {
  constructor(conf, guarda) { this.c = conf; this.guarda = guarda; }
  get dif() { return CURVA[this.c.torD] ? this.c.torD : 'Facil'; } set dif(d) { this.c.torD = d; this.guarda(); }
  hechos(d = this.dif) { return Math.min(CIMA, (this.c.tor || {})[d] || 0); } // pisos vencidos
  get piso() { return Math.min(CIMA, this.hechos() + 1); }
  get completa() { return this.hechos() >= CIMA; }
  guardian(n) { return n < CIMA && n % 3 === 0; }
  rival(n, yo) { const [k, r] = PISOS[n - 1]; return k === yo && n < CIMA ? SUPLE[r] : k; }
  ring(n) { return PISOS[n - 1][1]; }
  premio(n, d = this.dif) { return Math.round((n === CIMA ? 1000 : (50 + n * 10) * (this.guardian(n) ? 2 : 1)) * CURVA[d][3]); } // solo la primera vez que se vence cada piso en esa dificultad
  cobrado(n, d = this.dif) { return ((this.c.torM || {})[d] || 0) >= n; }
  op(n, yo) { const [a, b, z] = CURVA[this.dif], D = nivel(n === CIMA ? z : a + (b - a) * (n - 1) / (CIMA - 2)); return { yo: yo === 'zeron' && n === CIMA ? 'kaito' : yo, rival: this.rival(n, yo), dif: this.dif, D, ring: this.ring(n), piso: n, vb: n === CIMA ? 125 : this.guardian(n) ? 112 : 100, historia: n === CIMA }; }
  gana(n) { // devuelve lo que se ganó por el piso
    const c = this.c, d = this.dif, nuevo = !this.cobrado(n), r = { mon: 0, cofre: 0, sube: this.hechos() < n }; if (r.sube) c.tor = { ...c.tor, [d]: n }; if (nuevo) { r.mon = this.premio(n); c.mon += r.mon; c.torM = { ...c.torM, [d]: n }; if (n === CIMA) { r.cofre = 1; c.cofG = (c.cofG || 0) + 1; } } this.guarda(); return r;
  }
  reinicia() { this.c.tor = { ...this.c.tor, [this.dif]: 0 }; this.guarda(); }
}
