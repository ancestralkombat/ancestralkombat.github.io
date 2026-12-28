// ANCESTRAL KOMBAT: lo que se gana jugando. Racha de 7 días y tres misiones que cambian cada día
export const RACHA = [100, 150, 200, 250, 300, 400, 'cofre'];
const MIS = { gana: ['Gana 3 peleas', 3, 120], gana1: ['Gana 1 pelea en Difícil o Pesadilla', 1, 120], golpes: ['Conecta 60 golpes', 60, 80], poder: ['Conecta 12 poderes', 12, 90], super: ['Conecta 2 súper', 2, 100], combo: ['Haz un combo de 7 golpes', 7, 100], dano: ['Quita 500 de vida en total', 500, 80], rounds: ['Gana 5 rounds', 5, 100], pelea: ['Juega 4 peleas', 4, 80], bloqueo: ['Bloquea 15 golpes', 15, 80] }, L = Object.keys(MIS), TODO = 150;
export const hoy = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const dias = f => { const [a, m, d] = f.split('-').map(Number); return Math.round(Date.UTC(a, m - 1, d) / 864e5); };
export class Premios {
  constructor(conf, guarda) { this.c = conf; this.guarda = guarda; this.dia(); }
  dia() { // al cambiar de día salen misiones nuevas; si se salta un día, la racha vuelve a empezar
    const c = this.c, h = hoy(); if (!c.pre) c.pre = { n: 0, u: null }; const p = c.pre; if (p.u && dias(h) - dias(p.u) > 1) { p.n = 0; p.u = null; }
    if (!c.mis || c.mis.f !== h) { let s = dias(h) * 7919 % 9973; const q = [...L], l = []; for (let i = 0; i < 3; i++) { s = (s * 131 + 17) % 9973; const k = q.splice(s % q.length, 1)[0]; l.push(k); if (/^gana/.test(k)) for (const g of ['gana', 'gana1']) { const j = q.indexOf(g); if (j >= 0) q.splice(j, 1); } } c.mis = { f: h, l, v: {}, c: [], t: 0 }; this.guarda(); }
  }
  get listo() { this.dia(); return this.c.pre.u !== hoy(); }
  get pend() { this.dia(); return (this.listo ? 1 : 0) + this.misiones().filter(m => m.ok && !m.cob).length + (this.todas && !this.c.mis.t ? 1 : 0); }
  get todas() { return this.c.mis.c.length === 3; }
  cobraDia() { if (!this.listo) return null; const c = this.c, p = c.pre, g = RACHA[p.n % 7]; if (g === 'cofre') c.cofG = (c.cofG || 0) + 1; else c.mon += g; p.n = (p.n + 1) % 7; p.u = hoy(); this.guarda(); return g; }
  misiones() { const m = this.c.mis; return m.l.map(k => { const [n, meta, pago] = MIS[k], v = Math.min(meta, m.v[k] || 0); return { k, n, meta, pago, v, ok: v >= meta, cob: m.c.includes(k) }; }); }
  suma(k, n = 1, max) { this.dia(); const m = this.c.mis; if (!m.l.includes(k)) return; const a = m.v[k] || 0, b = max ? Math.max(a, n) : a + n; m.v[k] = b; const meta = MIS[k][1]; if (a < meta && b >= meta) this.nueva = MIS[k][0]; }
  cobra(k) { const q = this.misiones().find(x => x.k === k); if (!q || !q.ok || q.cob) return 0; this.c.mis.c.push(k); this.c.mon += q.pago; this.guarda(); return q.pago; }
  cobraTodo() { const m = this.c.mis; if (!this.todas || m.t) return 0; m.t = 1; this.c.mon += TODO; this.guarda(); return TODO; }
}
export const BONO = TODO;
