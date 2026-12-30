// ANCESTRAL CLASH: cuenta, clasificación, salas y conexión entre dos jugadores
import { SITIO } from './version.js';
import { Sincro } from './duelo.js';
const SB = 'https://ojuujfnvxxqivkbzscgc.supabase.co', LLAVE = 'sb_publishable_Elusafh2smQ6NuQuDtUdDQ__ZHnmBmo'; // llave pública: sola no da permiso para nada
const GUARDO = ['mon', 'tiene', 'yo', 'gano', 'pre', 'mis', 'cofG', 'seg', 'tor', 'torM', 'torD', 'torI', 'rec']; // lo que viaja con la cuenta
export const ERR = { apodo: 'El apodo lleva de 3 a 14 letras o números, sin espacios.', clave: 'La contraseña necesita al menos 8 letras o números.', correo: 'Revisa el correo.', apodo_usado: 'Ese apodo ya lo tiene otra persona.', correo_usado: 'Ya hay una cuenta con ese correo.', no: 'El apodo o la contraseña no son correctos.', espera: 'Demasiados intentos. Espera unos minutos.', red: 'No hay conexión. Revisa tu internet.', fallo: 'No se pudo. Prueba otra vez.', quien: 'Escribe tu apodo o tu correo.', codigo: 'Ese código no es correcto o ya venció.', correos: 'Ahora mismo no podemos mandar correos. Prueba más tarde.' };
export class Red {
  constructor(G, conf, guarda) { this.G = G; this.conf = conf; this.guarda = guarda; this.activa = !!(SITIO || window.KombatApp || window.KombatPC || window.KombatPrueba); this.dentro = !!(this.activa && conf.cta); this.sb = null; }
  async listo() { if (this.sb) return this.sb; if (window.KombatPrueba) return this.sb = window.KombatPrueba(); const { createClient } = await import('./lib/supabase.js'); return this.sb = this.sb || createClient(SB, LLAVE, { auth: { storageKey: 'kombat-cuenta', persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } }); }
  get apodo() { return this.conf.cta ? this.conf.cta.apodo : ''; }
  async rpc(n, a) { const sb = await this.listo(), { data, error } = await sb.rpc(n, a); if (error) { if (/sin_sesion|JWT|PGRST30/i.test((error.message || '') + (error.code || ''))) this.caduca(); throw error; } return data; }
  async fn(n, b) { const { data, error } = await (await this.listo()).functions.invoke(n, { body: b }); if (error) throw error; return data; }
  // ---- cuenta
  async cuenta(que, d) {
    try { const sb = await this.listo(), { data, error } = await sb.functions.invoke('cuenta', { body: { que, ...d } }); if (error) return /fetch|relay|network/i.test(error.name + error.message) ? 'red' : 'fallo'; if (data.error) return data.error; if (data.verifica) return { verifica: true, pista: data.pista }; if (data.ok) return { ok: true }; if (data.borrada) return { borrada: true }; if (!data.sesion) return 'fallo'; const r = await sb.auth.setSession(data.sesion); if (r.error) return 'fallo'; await this.trae(true); return null; } catch (e) { return navigator.onLine === false || /fetch/i.test(e.message) ? 'red' : 'fallo'; }
  }
  async trae(nueva) { // junta el progreso del aparato con el de la cuenta
    const p = await this.rpc('mi_perfil'); if (!p) throw new Error('perfil'); const c = this.conf, otra = c.de && c.de !== p.id; c.cta = { id: p.id, apodo: p.apodo, ver: !!p.verificado };
    if (p.partida && (otra || nueva || !c.sucio)) { for (const k of GUARDO) if (k in p.partida) c[k] = p.partida[k]; else delete c[k]; c.sucio = 0; } else if (otra) { for (const k of GUARDO) delete c[k]; c.mon = 1000; c.tiene = ['kaito']; c.yo = 'kaito'; c.sucio = 1; } else if (!p.partida) c.sucio = 1; if (otra) c.pas = []; c.rec = c.rec || [];
    c.de = p.id; this.dentro = true; this.guarda(true); this.G.cambiaCuenta && this.G.cambiaCuenta(); if (c.sucio) this.sube(); this.premia(); if (this.G.pagos) this.G.pagos.abre(this);
  }
  get verificada() { return !!(this.conf.cta && this.conf.cta.ver); }
  get sinVer() { return !!(this.dentro && this.conf.cta && this.conf.cta.ver === false); }
  get porEntrar() { try { return this.activa && !this.dentro && !!localStorage.getItem('kombat-cuenta'); } catch (e) { return false; } } // ya entró en la página: el juego usa esa misma sesión
  async abre() { if (!this.activa || !this.dentro && !this.porEntrar) return; try { await this.trae(!this.dentro); } catch (e) { } } // al abrir el juego; sin internet se juega con lo guardado
  marca() { if (!this.dentro) return; this.conf.sucio = 1; clearTimeout(this.tS); this.tS = setTimeout(() => this.sube(), 2500); }
  async sube() { if (!this.dentro || this.subiendo) return; this.subiendo = true; const c = this.conf, p = {}; for (const k of GUARDO) if (c[k] !== undefined) p[k] = c[k]; c.sucio = 0; try { await this.rpc('guarda_partida', { p_partida: p, p_cara: c.yo }); } catch (e) { c.sucio = 1; if (/partida_vieja/.test(e.message || '')) { this.subiendo = false; c.sucio = 0; try { await this.trae(true); } catch (x) { } return; } } this.subiendo = false; this.guarda(true); }
  async seguro() { clearTimeout(this.tS); for (let i = 0; i < 6; i++) { if (this.subiendo) { await new Promise(r => setTimeout(r, 400)); continue; } this.conf.sucio = 1; await this.sube(); if (!this.conf.sucio) return true; await new Promise(r => setTimeout(r, 900)); } return false; } // true solo si la cuenta ya quedó guardada
  caduca() { if (!this.conf.cta) return; this.conf.cta = null; this.dentro = false; this.guarda(true); }
  async sale() { clearTimeout(this.tS); await this.sube(); try { await (await this.listo()).auth.signOut({ scope: 'local' }); } catch (e) { } this.caduca(); }
  async borra(clave) { const r = await this.cuenta('borrar', { apodo: this.conf.cta.apodo, clave }); if (!r || !r.borrada) return typeof r === 'string' ? r : 'fallo'; clearTimeout(this.tS); try { await (await this.listo()).auth.signOut({ scope: 'local' }); } catch (e) { } for (const k of GUARDO) delete this.conf[k]; Object.assign(this.conf, { mon: 1000, tiene: ['kaito'], yo: 'kaito', rec: [], pas: [], de: null }); this.caduca(); return ''; }
  victoria(t) { if (this.dentro) this.rpc('anota_victoria', { p_tipo: t }).catch(() => {}); }
  async premia() { try { const l = await this.rpc('mis_premios'); if (l && l.length) { this.conf.mon += l.reduce((a, b) => a + b.monedas, 0); this.guarda(); this.G.premioSemana && this.G.premioSemana(l); } } catch (e) { } }
  // ---- salas
  async sala(n, a) { if (this.d) { const v = this.d; this.d = null; v.adios(true); } const s = await this.rpc(n, a); if (!s || s.error) return s || { error: 'fallo' }; this.d = new Duelo(this, s); return s; }
  cierra() { if (this.d) { this.d.adios(); this.d = null; } }
}

// la conexión con el rival: directa entre los dos aparatos; si la red no lo permite, pasa por el servidor
export class Duelo {
  constructor(red, sala) { this.red = red; this.sala = sala; this.id = sala.id; this.lado = sala.yo; this.est = 'espera'; this.ult = 0; this.viaje = 0; this.ping = 0; this.z = null; this.alCambiar = null; this.listoYo = this.listoEl = 0; this.vuelta = 0; this.arma(); this.lat(); this.tL = setInterval(() => this.lat(), 5000); this.tP = setInterval(() => this.late(), 700); }
  get rival() { return this.lado ? this.sala.d : this.sala.i; }
  get mio() { return this.lado ? this.sala.i : this.sala.d; }
  cambia(e) { if (e) this.est = e; this.alCambiar && this.alCambiar(); }
  async arma() {
    const sb = await this.red.listo(); if (this.fin) return; try { await sb.realtime.setAuth(); } catch (e) { }
    this.ch = sb.channel('sala:' + this.id, { config: { private: true, broadcast: { self: false, ack: false } } }); this.ch.on('broadcast', { event: 'm' }, x => this.llega(x.payload, 1)); this.ch.subscribe(s => { if (s === 'SUBSCRIBED') { this.canal = true; this.manda({ k: 'hola' }, 1); } else if (s === 'CHANNEL_ERROR' || s === 'TIMED_OUT') this.canal = false; });
  }
  async lat() { try { const s = await this.red.rpc('latido_sala', { p_id: this.id }); if (this.fin) return; if (!s) return this.pierde('cerrada'); const antes = this.sala; this.sala = s; if (antes.i && !s.i && this.lado === 0) { this.reinicia(); } if (s.i && this.est === 'espera') { this.cambia('une'); this.tU = Date.now(); } else this.cambia(); } catch (e) { } }
  reinicia() { this.cierraP2P(); this.ult = 0; this.oyo = false; this.listoYo = this.listoEl = 0; if (this.z) this.pierde('fue'); else this.cambia('espera'); }
  // mensajes: por el canal directo si está abierto; si no, por el servidor
  manda(m, sv) { if (!sv && this.dc && this.dc.readyState === 'open') { try { this.dc.send(JSON.stringify(m)); return true; } catch (e) { } } if (this.ch && this.canal) this.ch.send({ type: 'broadcast', event: 'm', payload: m }); return false; }
  late() {
    if (this.fin) return; const t = Date.now(); if (this.est === 'une' || this.est === 'lista' || this.z) this.manda({ k: 'p', t });
    if (this.est === 'une') { if (this.lado === 0 && !this.pc && this.oyo && !this.nop2p) this.p2p(); else if (!this.oyo) this.manda({ k: 'hola' }, 1); if (this.oyo && (this.directo || t - (this.tO || t) > 6500)) this.cambia('lista'); }
    if (this.z && this.ult && t - this.ult > 9000) this.pierde('fue');
  }
  async llega(m, sv) {
    if (this.fin || !m) return; this.ult = Date.now(); if (!this.oyo) { this.oyo = true; this.tO = Date.now(); if (this.est === 'espera') { this.cambia('une'); this.lat(); } if (sv) this.manda({ k: 'hola' }, 1); }
    switch (m.k) {
      case 'p': this.manda({ k: 'q', t: m.t }); break; case 'q': { const r = Date.now() - m.t; this.ping = this.ping ? this.ping * .7 + r * .3 : r; this.viaje = Math.min(12, this.ping / 2 / 16.7); break; }
      case 'sdp': try { if (!this.pc) this.creaPC(); await this.pc.setRemoteDescription(m.d); if (m.d.type === 'offer') { await this.pc.setLocalDescription(await this.pc.createAnswer()); this.manda({ k: 'sdp', d: this.pc.localDescription.toJSON() }, 1); } for (const c of this.pend || []) this.pc.addIceCandidate(c).catch(() => {}); this.pend = null; this.conSdp = true; } catch (e) { this.nop2p = true; } break;
      case 'ice': if (this.conSdp) this.pc.addIceCandidate(m.c).catch(() => {}); else (this.pend = this.pend || []).push(m.c); break;
      case 'listo': if (m.v === this.vuelta) { this.listoEl = 1; if (m.D) this.retraso = m.D; if (this.listoYo && !m.r) this.manda({ k: 'listo', v: this.vuelta, D: this.retraso, r: 1 }); } break;
      case 'j': if (this.z && m.v === this.vuelta) { const s = this.z.recibe(m.c, this.viaje); if (s && this.lado === 0 && Date.now() - (this.tE || 0) > 1500) { this.tE = Date.now(); const e = this.z.estado(); if (e.S) this.manda({ k: 'e', v: this.vuelta, e }); } } break;
      case 'e': if (this.z && m.v === this.vuelta) this.z.pon(m.e); break;
      case 'otra': this.otraEl = m.v; this.alOtra && this.alOtra(); break; case 'adios': if (!this.acabo) this.pierde('fue'); else { this.otraEl = -1; this.seFue = true; this.alOtra && this.alOtra(); } break;
    }
  }
  creaPC() { const pc = this.pc = new RTCPeerConnection({ iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }] }); pc.onicecandidate = e => e.candidate && this.manda({ k: 'ice', c: e.candidate.toJSON() }, 1); pc.ondatachannel = e => this.usa(e.channel); return pc; }
  async p2p() { try { const pc = this.creaPC(); this.usa(pc.createDataChannel('k', { ordered: false, maxRetransmits: 1 })); await pc.setLocalDescription(await pc.createOffer()); this.manda({ k: 'sdp', d: pc.localDescription.toJSON() }, 1); } catch (e) { this.nop2p = true; } }
  usa(dc) { this.dc = dc; dc.onopen = () => { this.directo = true; this.ping = 0; if (this.est === 'une') this.cambia('lista'); }; dc.onclose = () => { this.directo = false; }; dc.onmessage = e => { try { this.llega(JSON.parse(e.data)); } catch (x) { } }; }
  cierraP2P() { try { this.dc && this.dc.close(); this.pc && this.pc.close(); } catch (e) { } this.dc = this.pc = null; this.directo = this.conSdp = false; this.pend = null; }
  // ---- la pelea
  async prepara() { // los dos avisan que ya cargaron y arrancan a la vez
    this.listoYo = 1; this.acabo = false; this.otraYo = false; this.otraEl = 0; if (this.lado === 0) this.retraso = this.directo ? Math.max(2, Math.min(4, Math.round(this.viaje) - 1)) : 4; const t0 = Date.now(); while (!this.fin && !(this.listoEl && this.retraso)) { this.manda({ k: 'listo', v: this.vuelta, D: this.retraso }); await new Promise(o => setTimeout(o, 250)); if (Date.now() - t0 > 40000) { this.pierde('fue'); return false; } } this.manda({ k: 'listo', v: this.vuelta, D: this.retraso, r: 1 }); return !this.fin;
  }
  empieza(S) { this.z = new Sincro(S, this.lado, this.retraso); this.cu = 0; }
  paso(bits) { const ev = this.z.paso(bits); this.cu++; if (this.directo || this.cu % 5 === 0) this.manda({ k: 'j', v: this.vuelta, c: this.z.carta() }); return ev; }
  async acaba(gano) { this.acabo = true; const id = this.id; this.z2 = this.z; const q = setInterval(() => this.z2 && this.manda({ k: 'j', v: this.vuelta, c: this.z2.carta() }), 120); setTimeout(() => clearInterval(q), 2500); for (let i = 0; i < 12; i++) { let r; try { r = await this.red.rpc('cerrar_pelea', { p_id: id, p_gano: gano }); } catch (e) { } if (r === 'contada' || r === 'distinto' || r === 'nada') return r; await new Promise(o => setTimeout(o, 3500)); } }
  otra() { this.otraYo = true; this.manda({ k: 'otra', v: this.vuelta + 1 }); this.tO2 = this.tO2 || setInterval(() => { if (this.fin || !this.otraYo) { clearInterval(this.tO2); this.tO2 = 0; } else this.manda({ k: 'otra', v: this.vuelta + 1 }); }, 900); }
  siguiente() { this.vuelta++; this.z = null; this.listoYo = this.listoEl = 0; if (this.lado) this.retraso = 0; clearInterval(this.tO2); this.tO2 = 0; }
  pierde(por) { if (this.fin || this.caido) return; this.caido = por; this.alCaer && this.alCaer(por); }
  adios(sin) { if (this.fin) return; this.manda({ k: 'adios' }); this.manda({ k: 'adios' }, 1); this.fin = true; clearInterval(this.tL); clearInterval(this.tP); clearInterval(this.tO2); const ch = this.ch; setTimeout(() => { this.cierraP2P(); ch && this.red.sb && this.red.sb.removeChannel(ch); }, 400); const sale = () => { if (!sin && (!this.red.d || this.red.d === this)) this.red.rpc('salir_sala').catch(() => {}); }; if (this.z && !this.acabo) this.red.rpc('cerrar_pelea', { p_id: this.id, p_gano: false }).catch(() => {}).then(() => setTimeout(sale, 9000)); else sale(); } // quien se va en plena pelea la pierde
}
