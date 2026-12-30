// ANCESTRAL CLASH: compras con dinero real. Hay dos cajas: la del teléfono (Google Play, si la app viene de esa tienda) y PayPal (página, app y programa).
// El precio y lo que se entrega los decide el servidor; aquí solo se muestra y se recibe. Sin cuenta o sin caja abierta, no se vende nada.
// Google Play: window.KombatPagos con productos(json), comprar(id), consumir(token), confirmar(token), restaurar(). Contesta en window.kombatPago(json)
import { PLAY } from './version.js';
// los 25 que solo salen en el Cofre Premium y qué tan fácil sale cada uno (suma 100). Quién sale lo decide el servidor, con esta misma lista
export const SACA = { seiran: 6, hinote: 6, byakuren: 6, genbu: 6, amatsu: 6, toxin: 6, nyx: 6, drako: 6, luna: 6, orion: 6, sable: 3.75, fenro: 3.75, eternus: 3.75, ikki: 3.75, otoru: 3.75, zahra: 3.75, bjorna: 3.75, marisol: 3.75, yoruko: 1.6, lirio: 1.6, volkan: 1.6, quetzal: 1.6, nebula: 1.6, ryujin: 1, astra: 1 };
export const DINERO = Object.keys(SACA);
export const PROD = { // lo que se enseña si todavía no contesta el servidor
  cofrep: { t: 'cof', c: 300, n: 'Cofre Premium', saca: SACA, repe: 200 },
  inicio: { t: 'uno', mon: 6000, c: 299, n: 'Paquete de inicio' },
  monedas1: { t: 'mon', mon: 2500, c: 199, n: 'Puñado' }, monedas2: { t: 'mon', mon: 7000, c: 499, n: 'Bolsa', mas: 11 }, monedas3: { t: 'mon', mon: 15000, c: 999, n: 'Cofrecito', mas: 19 }, monedas4: { t: 'mon', mon: 32500, c: 1999, n: 'Tesoro', mas: 29 },
  ryujin: { t: 'uno', da: ['ryujin'], c: 500, n: 'Ryujin Kaiser' }, astra: { t: 'uno', da: ['astra'], c: 500, n: 'Astra Valken' },
vip: { t: 'uno', pase: 'vip', da: ['ryujin', 'astra'], c: 1000, n: 'Pase VIP', d: 'Ryujin y Astra, doble de monedas en cada victoria, corona y nombre dorado' }, doble: { t: 'uno', pase: 'doble', c: 399, n: 'Doble de monedas', d: 'Cada victoria te paga el doble, para siempre' },
};
const ordena = p => { p.da = p.da && p.da.length ? p.da : null; return p; }; Object.values(PROD).forEach(ordena);
export class Pagos {
  constructor(conf, guarda, alCambiar) {
    this.conf = conf; this.guarda = guarda; this.avisa = alCambiar; this.activo = false; this.caja = ''; this.precios = {}; this.ocupado = false; const w = window; conf.rec = conf.rec || [];
    w.kombatPago = m => { try { this.recibe(typeof m === 'string' ? JSON.parse(m) : m); } catch (e) { } };
    if (w.KombatPagos && w.KombatPagos.productos) { this.caja = 'play'; this.hay = false; try { w.KombatPagos.productos(JSON.stringify(['cofrep', 'inicio', 'monedas1', 'monedas2', 'monedas3', 'monedas4', 'doble', 'vip'].map(id => ({ id, unico: PROD[id].t === 'uno' })))); } catch (e) { } }
    document.addEventListener('visibilitychange', () => { if (!document.hidden && this.va) this.mira(); });
  }
  precio(id) { return this.precios[id] || 'US$' + (PROD[id].c / 100).toFixed(PROD[id].c % 100 ? 2 : 0); }
  pase(k) { const p = this.conf.pas || []; return p.includes(k) || k === 'doble' && p.includes('vip'); } // el VIP ya trae el doble de monedas
  tiene(id) { const p = PROD[id]; return p.pase ? this.pase(p.pase) : p.da ? p.da.every(k => this.conf.tiene.includes(k)) : p.t === 'uno' && this.conf.rec.some(r => r[0] === id); }
  // ---- PayPal
  async abre(red) { // al entrar a la tienda: ¿está abierta la caja? Trae los precios del día
    this.red = red; if (this.caja === 'play') { this.activo = this.hay && red.dentro; if (red.dentro) { await this.recoge(); window.KombatPagos.restaurar(); } this.avisa('listo'); return; } if (!red.dentro) { this.activo = false; return; } if (PLAY) { this.activo = false; this.recoge(); return; }
    try { const d = await red.fn('pagos', { que: 'estado' }); for (const p of d.productos || []) PROD[p.id] = ordena({ ...PROD[p.id], ...p }); const a = !!d.activo, cambio = a !== this.activo; this.activo = a; this.caja = a ? 'paypal' : ''; this.prueba = a && d.prueba; if (cambio || a) this.avisa('listo'); if (a) this.recoge(); } catch (e) { this.activo = false; }
  }
  compra(id) { if (!this.activo || this.ocupado || this.tiene(id)) return false; if (this.caja === 'paypal') { this.avisa('pide', id); return true; } this.ocupado = true; clearTimeout(this.tm); this.tm = setTimeout(() => this.ocupado = false, 4000); window.KombatPagos.comprar(id, (this.conf.cta && this.conf.cta.id) || ''); return true; }
  // abre PayPal en el navegador. La ventana se abre en el mismo toque para que no la bloquee
  async paga(id) {
    if (this.ocupado) return ''; this.ocupado = true; const w = window, app = w.KombatApp && w.KombatApp.abre ? u => w.KombatApp.abre(u) : w.KombatPC ? u => w.KombatPC('abre ' + u) : null, v = app ? null : w.open('', '_blank'); if (v) try { v.document.write('<title>PayPal</title><body style="background:#1b1230;color:#fff;font:20px sans-serif;display:grid;place-items:center;height:90vh">Abriendo PayPal…'); } catch (e) { }
    let d; try { d = await this.red.fn('pagos', { que: 'crear', producto: id }); } catch (e) { d = { error: 'red' }; } this.ocupado = false; if (!d.url || !/^https:\/\/(www\.)?(sandbox\.)?paypal\.com\//.test(d.url)) { if (v) v.close(); if (d.error === 'ya') this.recoge(); return d.error || 'fallo'; }
    this.va = { id: d.id, p: id, url: d.url, t: Date.now() }; if (app) app(d.url); else if (v) v.location.href = d.url; else this.va.toca = true; clearInterval(this.tv); this.tv = setInterval(() => { if (!this.va || Date.now() - this.va.t > 18e5) return this.deja(); if (!document.hidden) this.mira(); }, 5000); return '';
  }
  deja() { clearInterval(this.tv); this.va = null; }
  async mira() { // ¿ya se pagó?
    const v = this.va; if (!v || this.viendo) return; this.viendo = true; try { const d = await this.red.fn('pagos', { que: 'cobrar', id: v.id }); if (this.va === v) { v.e = d.estado; if (d.estado === 'pagada') { this.deja(); await this.recoge(v.id); } else if (d.estado === 'fallida') { this.deja(); this.avisa('falla'); } else { if (d.estado === 'rechazada' || d.estado === 'pais') this.deja(); this.avisa('espera', d.estado); } } } catch (e) { } this.viendo = false;
  }
  async recoge(id) { // entrega lo pagado que falte. Las monedas, una sola vez: primero se guardan en la cuenta y luego se marcan entregadas
    if (!this.red || !this.red.dentro) return; if (this.reco) { await this.reco; if (!id) return; } const f = async () => {
      let l; try { if (!id) await this.red.fn('pagos', { que: 'revisar' }).catch(() => {}); l = await this.red.rpc('mis_compras'); } catch (e) { return; } const c = this.conf, pon = [], falta = []; c.pas = [...new Set(l.map(x => x.pase).filter(Boolean))]; let cambio = false;
      for (const x of l) { for (const k of x.da || []) if (!c.tiene.includes(k)) { c.tiene.push(k); cambio = true; } if (x.ent && c.rec.some(r => r[1] === x.id)) continue; if (!c.rec.some(r => r[1] === x.id)) { if (!x.ent) { c.mon += x.mon || 0; pon.push(x); } c.rec.push([x.p, x.id]); cambio = true; } if (!x.ent) falta.push(x.id); }
      if (c.rec.length > 120) c.rec = c.rec.slice(-120); this.guarda(); if (falta.length && await this.red.seguro()) try { await this.red.rpc('compras_entregadas', { p_ids: falta }); } catch (e) { } if (pon.length) this.avisa('compra', pon[pon.length - 1].p, pon); else if (cambio) this.avisa('listo');
    }; this.reco = f(); await this.reco; this.reco = null;
  }
  restaura() { if (!this.activo) return false; if (this.caja === 'paypal') this.recoge(); else window.KombatPagos.restaurar(); return true; }
  // ---- Google Play: el recibo firmado va al servidor, que lo comprueba y apunta la compra. Solo después se da por usado
  recibe(m) {
    if (m.t === 'productos') { for (const p of m.l) if (PROD[p.id]) this.precios[p.id] = p.precio; this.hay = m.l.length > 0; this.activo = this.hay && !!(this.red && this.red.dentro); this.avisa('listo'); return; }
    if (m.t === 'cancela') { this.ocupado = false; this.avisa('cancela'); return; } if (m.t === 'falla') { this.ocupado = false; this.avisa('falla'); return; } if (m.t === 'pendiente') { this.ocupado = false; this.avisa('lento'); return; }
    if (m.t === 'compra' && PROD[m.id] && m.token && m.datos) return this.comprueba(m);
  }
  async comprueba(m) {
    this.vis = this.vis || new Set(); if (this.vis.has(m.token) || !this.red || !this.red.dentro) return; this.vis.add(m.token); let d; try { d = await this.red.fn('pagos', { que: 'play', datos: m.datos, firma: m.firma }); } catch (e) { d = { error: 'red' }; } this.ocupado = false;
    if (d.estado === 'pagada') { await this.recoge(d.id); const B = window.KombatPagos; PROD[m.id].t === 'uno' ? B.confirmar(m.token) : B.consumir(m.token); return; }
    this.vis.delete(m.token); if (d.estado === 'pendiente') this.avisa('espera', 'pendiente'); else this.avisa('lento'); // sin red o sin comprobar: se vuelve a intentar al abrir la tienda, sin cobrar otra vez
  }
}
