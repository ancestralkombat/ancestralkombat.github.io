// CONTROLES: teclado, mando y táctil terminan en los mismos botones
import { B } from './reglas.js';
export const ACC = [['IZQ', 'Izquierda'], ['DER', 'Derecha'], ['ARR', 'Saltar'], ['ABA', 'Agacharse'], ['PUN', 'Puño'], ['PAT', 'Patada'], ['BLO', 'Bloquear'], ['DAS', 'Impulso'], ['P1', 'Poder 1'], ['P2', 'Poder 2'], ['SUP', 'Súper']];
export const TECLAS = { IZQ: 'KeyA', DER: 'KeyD', ARR: 'KeyW', ABA: 'KeyS', PUN: 'KeyJ', PAT: 'KeyK', BLO: 'KeyL', DAS: 'Space', P1: 'KeyU', P2: 'KeyI', SUP: 'KeyO' };
const FIJAS = { ArrowLeft: 'IZQ', ArrowRight: 'DER', ArrowUp: 'ARR', ArrowDown: 'ABA' };
export const nomTecla = c => ({ Space: 'Espacio', ShiftLeft: 'Shift', ShiftRight: 'Shift D', ControlLeft: 'Ctrl', Enter: 'Enter', Semicolon: 'Ñ', Comma: ',', Period: '.', Slash: '-', Tab: 'Tab' }[c] || c.replace(/^Key|^Digit/, '').replace('Numpad', 'Num ').replace('Arrow', '')).trim();
const PAD = { 0: 'PAT', 1: 'DAS', 2: 'PUN', 3: 'P1', 4: 'BLO', 5: 'P2', 6: 'BLO', 7: 'SUP', 12: 'ARR', 13: 'ABA', 14: 'IZQ', 15: 'DER' };
export class Controles {
  constructor() {
    this.t = 0; this.lat = 0; this.k = new Set(); this.teclas = { ...TECLAS }; this.modo = matchMedia('(pointer: coarse)').matches ? 'tactil' : 'pc'; this.pad = 0; this.menu = null; this.palanca = 0; this.pre = {};
    addEventListener('keydown', e => { if (/INPUT|TEXTAREA/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return; if (this.captura) { e.preventDefault(); const f = this.captura; this.captura = null; f(e.code); return; } if (/^(Space|Arrow|Tab)/.test(e.code) && !/INPUT|SELECT/.test(e.target.tagName)) e.preventDefault(); if (e.repeat) return; this.usa('pc'); this.k.add(e.code); for (const a in this.teclas) if (this.teclas[a] === e.code) this.lat |= B[a]; this.menu && this.menu(e.code === 'Escape' ? 'atras' : e.code === 'Enter' ? 'ok' : e.code === 'Space' ? 'ok' : { ArrowLeft: 'izq', ArrowRight: 'der', ArrowUp: 'arr', ArrowDown: 'aba', KeyA: 'izq', KeyD: 'der', KeyW: 'arr', KeyS: 'aba' }[e.code], e.code); });
    addEventListener('keyup', e => this.k.delete(e.code)); addEventListener('blur', () => { this.k.clear(); this.t = 0; this.suelta && this.suelta(); });
  }
  usa(m) { if (this.modo !== m) { this.modo = m; this.alCambiar && this.alCambiar(m); } }
  mando() { // mandos de consola o Bluetooth
    let l; try { l = navigator.getGamepads ? [...navigator.getGamepads()].filter(Boolean) : []; } catch (e) { l = []; } let r = 0; const g = l.find(x => x.connected !== false); if (!g) { this.pad = 0; return; } const now = {}; g.buttons.forEach((b, i) => { if (b.pressed || b.value > .45) { now[i] = 1; if (PAD[i]) r |= B[PAD[i]]; } }); const x = g.axes[0] || 0, y = g.axes[1] || 0; if (x < -.42) { r |= B.IZQ; now.l = 1; } if (x > .42) { r |= B.DER; now.r = 1; } if (y < -.55) { r |= B.ARR; now.u = 1; } if (y > .5) { r |= B.ABA; now.d = 1; }
    if (Object.keys(now).length) this.usa('mando'); const n = k => now[k] && !this.pre[k]; if (this.menu) { const q = n(0) ? 'ok' : n(1) ? 'atras' : n(9) ? 'pausa' : n(12) || n('u') ? 'arr' : n(13) || n('d') ? 'aba' : n(14) || n('l') ? 'izq' : n(15) || n('r') ? 'der' : null; if (q) this.menu(q); } this.pre = now; this.pad = r; this.vibra = g.vibrationActuator;
  }
  bits() { let r = this.t | this.pad | this.lat; this.lat = 0; for (const a in this.teclas) if (this.k.has(this.teclas[a])) r |= B[a]; for (const c in FIJAS) if (this.k.has(c)) r |= B[FIJAS[c]]; if ((r & 3) === 3) r &= ~3; return r; }
  tiembla(f) { if (!this.vib) return; try { if (this.modo === 'tactil' && navigator.vibrate) navigator.vibrate([12, 22, 45][f - 1]); else if (this.vibra && this.vibra.playEffect) this.vibra.playEffect('dual-rumble', { duration: 60 + f * 50, strongMagnitude: .25 * f, weakMagnitude: .3 * f }).catch(() => {}); } catch (e) { } }
}
