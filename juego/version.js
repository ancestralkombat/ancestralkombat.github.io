// ANCESTRAL CLASH: versión instalada y la página de donde se baja. Con SITIO vacío (juego dentro de Claude) no se revisa nada: ahí siempre abre la última.
export const VERSION = '0.39', SITIO = 'https://ancestralkombat.github.io/';
export const mayor = (a, b) => { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
// la app de Google Play: la actualiza la tienda y no lleva pagos de fuera
export const PLAY = !!(window.KombatApp && window.KombatApp.tienda && window.KombatApp.tienda() === 'play');
export const enWeb = () => !window.KombatApp && !window.KombatPC;
// pregunta a la página cuál es la última. Sin internet no molesta: se sigue jugando
export async function revisa() {
  if (!SITIO) return null; try { const c = new AbortController(), t = setTimeout(() => c.abort(), 8000), r = await fetch(SITIO + 'version.json?t=' + Date.now(), { cache: 'no-store', signal: c.signal }), d = await r.json(); clearTimeout(t); return mayor(d.v, VERSION) ? { v: d.v, nota: d.nota || '', debe: mayor(d.min || '0', VERSION), apk: d.android ? SITIO + d.android : '' } : null; } catch (e) { return false; } // false: no hubo conexión, hay que volver a preguntar
}
export function abrePagina() { // en la app y en el programa abre la página de descargas; en el navegador trae la versión nueva
  const u = SITIO + '?app=' + VERSION + '#descargar'; if (window.KombatApp && window.KombatApp.abre) return window.KombatApp.abre(u); if (window.KombatPC) return window.KombatPC('abre ' + u);
  const listo = () => location.reload(); // en el navegador
  if (navigator.serviceWorker) navigator.serviceWorker.getRegistration().then(r => r && r.update()).then(() => setTimeout(listo, 600), listo); else listo();
}

// en Android: ¿este es el ícono web y además está la app? Entonces sobra uno
export async function dosJuegos() {
  if (window.KombatApp) return window.KombatApp.vieja && window.KombatApp.vieja() ? 'vieja' : ''; if (!SITIO || !/Android/.test(navigator.userAgent) || !matchMedia('(display-mode: standalone),(display-mode: fullscreen),(display-mode: minimal-ui)').matches || document.fullscreenElement || !navigator.getInstalledRelatedApps) return '';
  try { return (await navigator.getInstalledRelatedApps()).some(a => a.id === 'com.jrjuniorrd.ancestralkombat') ? 'web' : ''; } catch (e) { return ''; }
}
export const ABRE_APP = 'intent://abre#Intent;scheme=ancestralkombat;package=com.jrjuniorrd.ancestralkombat;end';
