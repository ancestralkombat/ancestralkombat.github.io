// ANCESTRAL KOMBAT: compras con dinero real. Aquí NO se cobra nada: solo se habla con la tienda del teléfono (Google Play) cuando el juego está instalado desde ahí.
// La app de Android pone window.KombatPagos con: productos(json), comprar(id), consumir(token), confirmar(token), restaurar(). Las respuestas llegan a window.kombatPago(json).
export const PROD = {
  inicio: { t: 'uno', mon: 3000, cof: 3, usd: 1.99, n: 'Paquete de inicio' },
  monedas1: { t: 'mon', mon: 1000, usd: .99, n: 'Puñado' }, monedas2: { t: 'mon', mon: 5500, usd: 4.99, n: 'Bolsa', mas: 10 },
  monedas3: { t: 'mon', mon: 12000, usd: 9.99, n: 'Cofrecito', mas: 20 }, monedas4: { t: 'mon', mon: 26000, usd: 19.99, n: 'Tesoro', mas: 30 },
  ryujin: { t: 'uno', da: ['ryujin'], usd: 4.99, n: 'Ryujin Kaiser' }, astra: { t: 'uno', da: ['astra'], usd: 4.99, n: 'Astra Valken' }, duo: { t: 'uno', da: ['ryujin', 'astra'], usd: 7.99, n: 'Dúo premium' },
};
export class Pagos {
  constructor(conf, guarda, alCambiar) {
    this.conf = conf; this.guarda = guarda; this.avisa = alCambiar; this.activo = false; this.precios = {}; this.ocupado = false; const w = window; conf.rec = conf.rec || [];
    w.kombatPago = m => { try { this.recibe(typeof m === 'string' ? JSON.parse(m) : m); } catch (e) { } };
    if (w.KombatPagos && w.KombatPagos.productos) try { w.KombatPagos.productos(JSON.stringify(Object.entries(PROD).map(([id, p]) => ({ id, unico: p.t === 'uno' })))); } catch (e) { }
  }
  precio(id) { return this.precios[id] || 'US$' + PROD[id].usd.toFixed(2); }
  tiene(id) { const p = PROD[id]; return p.da ? p.da.every(k => this.conf.tiene.includes(k)) : p.t === 'uno' && this.conf.rec.some(r => r[0] === id); }
  compra(id) { if (!this.activo || this.ocupado || this.tiene(id)) return false; this.ocupado = true; clearTimeout(this.tm); this.tm = setTimeout(() => this.ocupado = false, 4000); window.KombatPagos.comprar(id); return true; }
  restaura() { if (!this.activo) return false; window.KombatPagos.restaurar(); return true; }
  recibe(m) {
    if (m.t === 'productos') { for (const p of m.l) if (PROD[p.id]) this.precios[p.id] = p.precio; this.activo = m.l.length > 0; this.avisa('listo'); return; }
    if (m.t === 'cancela') { this.ocupado = false; this.avisa('cancela'); return; } if (m.t === 'falla') { this.ocupado = false; this.avisa('falla'); return; }
    if (m.t === 'compra' && PROD[m.id] && m.token) { this.ocupado = false; const nuevo = this.entrega(m.id, m.token); const B = window.KombatPagos; PROD[m.id].t === 'mon' ? B.consumir(m.token) : B.confirmar(m.token); if (nuevo) this.avisa('compra', m.id); }
  }
  entrega(id, token) { // cada recibo se entrega una sola vez, aunque la tienda lo repita
    const c = this.conf, p = PROD[id]; if (c.rec.some(r => r[1] === token)) return false; c.rec.push([id, token]); if (c.rec.length > 200) c.rec = [...c.rec.filter(r => PROD[r[0]].t === 'uno'), ...c.rec.filter(r => PROD[r[0]].t !== 'uno').slice(-100)];
    if (p.mon) c.mon += p.mon; if (p.cof) c.cofG = (c.cofG || 0) + p.cof; for (const k of p.da || []) if (!c.tiene.includes(k)) c.tiene.push(k); this.guarda(); return true;
  }
}
