// CONTROLES: teclado, mando y táctil terminan en los mismos botones
import { B } from './reglas.js';
export const ACC = [['IZQ', 'Izquierda'], ['DER', 'Derecha'], ['ARR', 'Saltar'], ['ABA', 'Agacharse'], ['PUN', 'Puño'], ['PAT', 'Patada'], ['BLO', 'Bloquear'], ['DAS', 'Impulso'], ['P1', 'Poder 1'], ['P2', 'Poder 2'], ['SUP', 'Súper']];
export const TECLAS = { IZQ: 'KeyA', DER: 'KeyD', ARR: 'KeyW', ABA: 'KeyS', PUN: 'KeyJ', PAT: 'KeyK', BLO: 'KeyL', DAS: 'Space', P1: 'KeyU', P2: 'KeyI', SUP: 'KeyO' };
const FIJAS = { ArrowLeft: 'IZQ', ArrowRight: 'DER', ArrowUp: 'ARR', ArrowDown: 'ABA' };
export const nomTecla = c => ({ Space: 'Espacio', ShiftLeft: 'Shift', ShiftRight: 'Shift D', ControlLeft: 'Ctrl', Enter: 'Enter', Semicolon: 'Ñ', Comma: ',', Period: '.', Slash: '-', Tab: 'Tab' }[c] || c.replace(/^Key|^Digit/, '').replace('Numpad', 'Num ').replace('Arrow', '')).trim();
// MANDOS: cada botón tiene un código. b0 = botón 0 · a2+ = eje 2 hacia arriba · h9u = cruceta que llega por el eje 9
export const PADS = { IZQ: 'b14', DER: 'b15', ARR: 'b12', ABA: 'b13', PUN: 'b2', PAT: 'b0', BLO: 'b4', DAS: 'b1', P1: 'b3', P2: 'b5', SUP: 'b7', PAU: 'b9' };
const EXTRA = { b6: 'BLO' }; // el otro gatillo también bloquea, si no se usa para otra cosa
const NB = { // cómo se llama cada botón en cada marca
  xbox: ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'Vista', 'Menú', 'L3', 'R3', 'Cruceta ↑', 'Cruceta ↓', 'Cruceta ←', 'Cruceta →', 'Guía'],
  play: ['✕', '○', '□', '△', 'L1', 'R1', 'L2', 'R2', 'Create', 'Options', 'L3', 'R3', 'Cruceta ↑', 'Cruceta ↓', 'Cruceta ←', 'Cruceta →', 'PS', 'Panel'],
  nin: ['B', 'A', 'Y', 'X', 'L', 'R', 'ZL', 'ZR', '−', '+', 'L3', 'R3', 'Cruceta ↑', 'Cruceta ↓', 'Cruceta ←', 'Cruceta →', 'Inicio', 'Captura'] };
export const MARCA = { xbox: 'Mando de Xbox', play: 'Mando de PlayStation', nin: 'Mando de Nintendo', otro: 'Mando' };
const marcaDe = id => { const s = (id || '').toLowerCase(); return /054c|playstation|dualshock|dualsense|sony|^wireless controller/.test(s) ? 'play' : /057e|nintendo|joy-?con|switch|^pro controller/.test(s) ? 'nin' : /045e|xbox|xinput|x-box|microsoft/.test(s) ? 'xbox' : 'otro'; };
export const nomPad = (c, m, std = true) => { if (!c) return '—'; const n = +c.slice(1).match(/\d+/)[0]; if (c[0] === 'b') return std ? NB[m === 'otro' ? 'xbox' : m][n] || 'Botón ' + (n + 1) : 'Botón ' + (n + 1); if (c[0] === 'h') return 'Cruceta ' + { u: '↑', d: '↓', l: '←', r: '→' }[c.at(-1)]; const po = c.at(-1) === '+'; return n < 4 && std ? (n < 2 ? 'Palanca ' : 'Palanca der. ') + (n % 2 ? po ? '↓' : '↑' : po ? '→' : '←') : `Eje ${n + 1}${po ? '+' : '−'}`; };
const HAT = v => { if (!(v >= -1.05 && v <= 1.05)) return ''; const i = Math.round((v + 1) * 3.5); return Math.abs(-1 + i * 2 / 7 - v) < .06 ? ['u', 'ur', 'r', 'rd', 'd', 'dl', 'l', 'lu'][i] : ''; };
export class Controles {
  constructor() {
    this.t = 0; this.lat = 0; this.k = new Set(); this.teclas = { ...TECLAS }; this.modo = matchMedia('(pointer: coarse)').matches ? 'tactil' : 'pc'; this.pad = 0; this.menu = null; this.palanca = 0; this.pre = new Set(); this.mapas = {}; this.zona = .42; this.marca = 'xbox'; this.g = null; window.KMando = (id, b, e) => this.deApp(id, b, e); try { if ('gamepadInputEmulation' in navigator) navigator.gamepadInputEmulation = 'gamepad'; } catch (e) { }
    addEventListener('keydown', e => { if (/INPUT|TEXTAREA/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return; if (this.captura) { e.preventDefault(); const f = this.captura; this.captura = null; f(e.code); return; } if (/^(Space|Arrow|Tab)/.test(e.code) && !/INPUT|SELECT/.test(e.target.tagName)) e.preventDefault(); if (e.repeat) return; this.usa('pc'); this.k.add(e.code); for (const a in this.teclas) if (this.teclas[a] === e.code) this.lat |= B[a]; this.menu && this.menu(e.code === 'Escape' ? 'atras' : e.code === 'Enter' ? 'ok' : e.code === 'Space' ? 'ok' : { ArrowLeft: 'izq', ArrowRight: 'der', ArrowUp: 'arr', ArrowDown: 'aba', KeyA: 'izq', KeyD: 'der', KeyW: 'arr', KeyS: 'aba' }[e.code], e.code); });
    addEventListener('keyup', e => this.k.delete(e.code)); addEventListener('blur', () => { this.k.clear(); this.t = 0; this.suelta && this.suelta(); });
  }
  usa(m) { if (this.modo !== m) { this.modo = m; this.alCambiar && this.alCambiar(m); } }
  // todos los mandos conectados: los del navegador y el que avisa la app de Android
  mandos() { let l; try { l = navigator.getGamepads ? [...navigator.getGamepads()].filter(g => g && g.connected !== false) : []; } catch (e) { l = []; } const n = this.nativo; if (n && n.connected) l = [n, ...l.filter(g => g.id !== n.id)]; return l; }
  lee(g) { // códigos apretados en este momento
    const k = g.index + '|' + g.id, R = this.reposo || (this.reposo = {}), q = R[k] || (R[k] = { a: g.axes.map(v => Math.abs(v) > .85 && g.mapping !== 'standard' ? v : 0), viv: {} }), s = new Set(), std = g.mapping === 'standard';
    g.buttons.forEach((b, i) => { if (b.pressed || b.value > .45) s.add('b' + i); });
    g.axes.forEach((v, i) => { if (!std && i > 3) { if (i === 9 || q.viv[i] === 'h') { const r0 = Math.abs(v) > 1.05; if (r0) q.viv[i] = 'h'; if (q.viv[i] === 'h') { for (const c of HAT(v)) s.add('h' + i + c); return; } } } const base = q.a[i] || 0; if (base && Math.abs(v) < .3) { q.a[i] = 0; } const w = base ? (v - base) / 2 : v, z = i < 4 && !base ? this.zona : .5; if (w > z) s.add('a' + i + '+'); else if (w < -z) s.add('a' + i + '-'); });
    return s;
  }
  mapa(g) { const c = this.mapas[g.id]; return c ? { ...PADS, ...c } : PADS; }
  nomb(a) { const g = this.g; return nomPad(g ? this.mapa(g)[a] : PADS[a], g ? this.marca : 'xbox', !g || g.mapping === 'standard'); }
  nomOk() { const g = this.g; return !g || g.mapping === 'standard' ? nomPad(this.marca === 'nin' && g ? 'b1' : 'b0', g ? this.marca : 'xbox') : this.nomb('PAT'); }
  mando() { // mandos de consola, USB o Bluetooth: manda el último que se tocó
    const l = this.mandos(); let g = null, now = null;
    for (const x of l) { const s = this.lee(x), q = this.reposo[x.index + '|' + x.id], v = q.s || new Set(), toca = [...s].some(c => !v.has(c)); q.s = s; if (toca && (!this.g || this.g.id !== x.id || this.g.index !== x.index)) { g = x; now = s; break; } if (this.g && this.g.id === x.id && this.g.index === x.index) { g = x; now = s; } } if (!g && l.length) { g = l[0]; now = this.lee(g); }
    if (!g) { if (this.g) { const m = this.marca; this.g = null; this.pad = 0; this.pre = new Set(); this.vibra = null; this.alMando && this.alMando(false, m); } return; }
    if (!this.g || this.g.id !== g.id || this.g.index !== g.index) { const nuevo = !this.g; this.marca = marcaDe(g.id); this.g = g; this.pre = nuevo ? now : new Set(); if (nuevo && now.size) this.usa('mando'); this.vibra = g.vibrationActuator; this.alMando && this.alMando(true, this.marca); } this.g = g; this.vivo = now;
    if (this.capturaP) { this.pad = 0; for (const c of now) if (!this.pre.has(c)) { const f = this.capturaP; this.capturaP = null; this.calla = c; f(c); break; } this.pre = now; return; } if (this.calla) { this.pre = now; if (!now.has(this.calla)) this.calla = null; this.pad = 0; return; }
    const M = this.mapa(g), us = new Set(Object.values(M)); let r = 0; for (const a in M) if (now.has(M[a])) r |= B[a] || 0; for (const c in EXTRA) if (now.has(c) && !us.has(c)) r |= B[EXTRA[c]];
    const D = { izq: ['b14', 'a0-', 'IZQ'], der: ['b15', 'a0+', 'DER'], arr: ['b12', 'a1-', 'ARR'], aba: ['b13', 'a1+', 'ABA'] }, dir = {}; for (const d in D) { const [b, e, a] = D[d]; let v = now.has(M[a]) || (now.has(e) && !us.has(e)) || (g.mapping === 'standard' && now.has(b) && !us.has(b)); for (const c of now) if (c[0] === 'h' && c.at(-1) === { izq: 'l', der: 'r', arr: 'u', aba: 'd' }[d] && !us.has(c)) v = true; if (v) { dir[d] = 1; r |= B[a]; } }
    for (const c of now) if (!this.pre.has(c)) { this.usa('mando'); break; }
    if (this.menu) { const n = c => now.has(c) && !this.pre.has(c), nin = this.marca === 'nin', std = g.mapping === 'standard', ok = std ? nin ? 'b1' : 'b0' : M.PAT, no = std ? nin ? 'b0' : 'b1' : M.DAS, pa = M.PAU; let q = n(ok) ? 'ok' : n(no) ? 'atras' : n(pa) ? 'pausa' : null; const T = performance.now();
      if (!q) { const d = Object.keys(dir)[0]; if (d) { if (this.dirA !== d) { this.dirA = d; this.dirT = T + 380; q = d; } else if (T > this.dirT) { this.dirT = T + 110; q = d; } } else this.dirA = null; } if (q) this.menu(q); }
    this.pre = now; this.pad = r;
  }
  // la app de Android manda aquí lo que se aprieta: botones y ejes ya en el orden normal
  deApp(id, bot, ej) { if (id == null) { if (this.nativo) this.nativo.connected = false; return; } this.nativo = { id, index: 90, connected: true, mapping: 'standard', buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: !!(bot >> i & 1), value: bot >> i & 1 })), axes: ej }; }
  bits() { let r = this.t | (this.modo === 'mando' ? this.pad : 0) | this.lat; this.lat = 0; for (const a in this.teclas) if (this.k.has(this.teclas[a])) r |= B[a]; for (const c in FIJAS) if (this.k.has(c)) r |= B[FIJAS[c]]; if ((r & 3) === 3) r &= ~3; return r; }
  tiembla(f) { if (!this.vib) return; try { if (this.modo === 'tactil' && navigator.vibrate) navigator.vibrate([12, 22, 45][f - 1]); else if (this.vibra && this.vibra.playEffect) this.vibra.playEffect('dual-rumble', { duration: 60 + f * 50, strongMagnitude: .25 * f, weakMagnitude: .3 * f }).catch(() => {}); } catch (e) { } }
}
