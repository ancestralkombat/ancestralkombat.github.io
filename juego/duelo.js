// ANCESTRAL KOMBAT: pelea en línea. Los dos teléfonos corren la misma pelea y solo se mandan botones.
// Si un botón del rival llega tarde, se vuelve atrás unos cuadros y se repite con el botón correcto: por eso responde rápido aunque la conexión sea regular
import * as R from './reglas.js';
const FLUJO = /^(ronda|pelea|ko|tiempo|fin)$/, ATRAS = 12, GUARDA = 40; // cuántos cuadros se puede adelantar sin noticias del rival
const copia = v => { if (v === null || typeof v !== 'object') return v; if (Array.isArray(v)) { const n = v.length, a = new Array(n); for (let i = 0; i < n; i++) a[i] = copia(v[i]); return a; } const o = {}; for (const k in v) o[k] = k === 'L' || k === 'ev' ? null : copia(v[k]); return o; };
export const foto = S => copia(S);
export function revela(S, F) { const c = copia(F), f = S.f; for (const k in S) if (!(k in c)) delete S[k]; for (const k in c) if (k !== 'f' && k !== 'ev') S[k] = c[k]; c.f.forEach((g, i) => { const h = f[i], L = h.L; for (const k in h) if (!(k in g)) delete h[k]; Object.assign(h, g); h.L = L; }); S.f = f; }
export const huella = S => { let h = 7; const m = x => { h = Math.imul(h ^ (Math.round(x * 1000) | 0), 16777619) >>> 0; }; for (const f of S.f) { m(f.x); m(f.y); m(f.vida); m(f.sup); m(f.t); m(f.gan); for (const c of f.e) m(c.charCodeAt(0)); } m(S.reloj); m(S.pr.length); return h; };

export class Sincro {
  constructor(S, lado, retraso = 2) { this.S = S; this.lado = lado; this.D = retraso; this.n = 0; this.mios = []; this.suyos = []; this.uso = []; this.conf = retraso - 1; this.fotos = new Map(); this.flujo = new Map(); this.dichos = []; this.malo = null; this.hs = new Map(); this.suN = 0; this.ade = 0; this.suAde = 0; this.frena = 0; this.visto = retraso - 1; this.soltado = -1; this.atras = 0; this.separo = 0; for (let i = 0; i < retraso; i++) { this.mios[i] = 0; this.suyos[i] = 0; } }
  suyo(k) { return k <= this.conf ? this.suyos[k] : this.suyos[this.conf] || 0; } // sin noticias: se supone que sigue apretando lo mismo
  corre(k, ev) {
    const m = this.mios[k] || 0, s = this.suyo(k); this.uso[k] = s; R.paso(this.S, this.lado ? s : m, this.lado ? m : s); const fl = [];
    for (const e of this.S.ev) { if (FLUJO.test(e.k)) { fl.push({ ...e }); continue; } const c = e.k + '|' + (e.de ?? '') + '|' + (e.a ?? '') + '|' + (e.m ?? e.mov ?? '') + '|' + (e.com ?? e.n ?? ''); if (this.dichos.some(d => d[0] === c && Math.abs(d[1] - k) < 10 && d[1] !== k + .5 && (d[1] !== k || d[2] !== ev))) continue; this.dichos.push([c, k, ev]); ev.push({ ...e }); }
    if (fl.length) this.flujo.set(k, fl); else this.flujo.delete(k); if ((k + 1) % 60 === 0) this.hs.set(k + 1, huella(this.S));
  }
  // un cuadro nuevo. Devuelve los sucesos para dibujar, o null si hay que esperar al rival
  paso(bits) {
    const ev = []; if (this.malo !== null) { const r = this.malo; this.malo = null; const F = this.fotos.get(r); if (F) { this.atras = Math.max(this.atras, this.n - r); revela(this.S, F); for (let k = r; k < this.n; k++) { if (k > r) this.fotos.set(k, foto(this.S)); this.corre(k, ev); } } }
    this.suelta(ev); if (this.n - this.conf > ATRAS) return ev.length ? ev : null; if (this.frena > 0) { this.frena--; return ev; }
    const k = this.n; this.mios[k + this.D] = bits; this.fotos.set(k, foto(this.S)); this.corre(k, ev); this.n++; this.fotos.delete(k - GUARDA); if (this.dichos.length > 160) this.dichos.splice(0, 80); this.suelta(ev);
    if (this.n % 40 === 0) { const d = (this.ade - this.suAde) / 2; if (d >= 1.2) this.frena = Math.min(6, Math.round(d)); } return ev;
  }
  suelta(ev) { const h = Math.min(this.conf, this.n - 1); while (this.soltado < h) { this.soltado++; const f = this.flujo.get(this.soltado); if (f) { ev.push(...f); this.flujo.delete(this.soltado); } } } // nocaut, rounds y final: solo cuando ya es seguro
  // lo que se manda: mis botones desde el último que el rival confirmó
  carta() { const d = Math.max(0, this.visto + 1), h = this.n + this.D, m = { n: this.n, c: this.conf, d, b: this.mios.slice(d, h), v: Math.round(this.ade * 10) / 10 }; const q = Math.floor(Math.min(this.conf + 1, this.n) / 60) * 60; if (q && this.hs.has(q)) m.h = [q, this.hs.get(q)]; return m; }
  recibe(m, viaje = 0) { // viaje: cuadros que tarda en llegar
    if (m.c > this.visto) this.visto = m.c; for (let i = 0; i < m.b.length; i++) { const k = m.d + i; if (k !== this.conf + 1) continue; this.suyos[k] = m.b[i]; const antes = k < this.n ? this.uso[k] : null; this.conf = k; if (antes !== null && antes !== m.b[i] && (this.malo === null || k < this.malo)) this.malo = k; }
    if (m.n > this.suN) this.suN = m.n; this.ade += (this.n - (m.n + viaje) - this.ade) * .1; this.suAde = m.v || 0;
    if (m.h && m.h[0] <= this.conf + 1 && m.h[0] <= this.n && this.malo === null && this.hs.has(m.h[0]) && this.hs.get(m.h[0]) !== m.h[1]) { this.separo++; return m.h[0]; } return 0;
  }
  estado() { const k = Math.min(this.conf + 1, this.n - 1); return { k, S: this.fotos.get(k) }; } // para volver a juntar las dos peleas si se separaran
  pon(e) { if (!e.S || e.k > this.n || !this.fotos.has(e.k)) return false; this.fotos.set(e.k, e.S); this.malo = this.malo === null ? e.k : Math.min(this.malo, e.k); this.hs.clear(); return true; }
}
