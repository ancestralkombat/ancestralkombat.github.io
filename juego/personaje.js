// PERSONAJE: carga la malla esculpida, le pone material de dibujo animado, contorno y una cara que se dibuja y habla
import * as THREE from './lib/three.module.min.js';
if (window.CanvasRenderingContext2D && !CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) { r = Math.min(typeof r === 'number' ? r : (r && r[0]) || 0, Math.abs(w) / 2, Math.abs(h) / 2); this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath(); return this; }; // iPhone con iOS 15 o menos

const b64 = s => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a.buffer; };
export const LUZ = { // luz compartida por todos los personajes; cada escenario la cambia
  dir: { value: new THREE.Vector3(-.45, .75, .55).normalize() },
  sol: { value: new THREE.Color(1.12, 1.03, .92) }, sombra: { value: new THREE.Color(.50, .40, .62) },
  borde: { value: new THREE.Color(1.0, .55, .28) }, bordeDir: { value: new THREE.Vector3(.55, .35, -.75).normalize() },
};

const VERT = `
#include <common>
#include <skinning_pars_vertex>
attribute vec4 tinte; attribute float mat;
#ifdef PINTADO
attribute vec2 uvp; varying vec2 vP;
#endif
varying vec4 vT; varying float vM; varying vec3 vN; varying vec3 vV; varying vec2 vU; varying float vY;
void main(){
  vT = tinte; vM = mat; vU = uv; vY = position.y;
  #ifdef PINTADO
  vP = uvp;
  #endif
  #include <beginnormal_vertex>
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <begin_vertex>
  #include <skinning_vertex>
  vec4 w = modelMatrix * vec4(transformed, 1.0);
  vN = normalize(mat3(modelMatrix) * objectNormal);
  vV = normalize(cameraPosition - w.xyz);
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
const FRAG = `
uniform vec3 dir, sol, sombra, borde, bordeDir, aura; uniform float brillo, golpe, auraN, t; uniform sampler2D cara;
varying vec4 vT; varying float vM; varying vec3 vN; varying vec3 vV; varying vec2 vU; varying float vY;
#ifdef PINTADO
uniform sampler2D pintura; varying vec2 vP;
#endif
void main(){
  vec3 N = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0), V = normalize(vV); vec3 c = vT.rgb; float pint = 0.0;
  #ifdef PINTADO
  c = texture2D(pintura, vP).rgb;
  #endif
  if (vU.x > 0.0 && vU.x < 1.0 && vU.y > 0.0 && vU.y < 1.0) { vec4 f = texture2D(cara, vU); c = mix(c, f.rgb / max(f.a, .001), f.a); pint = f.a; }
  c = pow(c, vec3(2.2));
  float ao = vT.a, nl = dot(N, dir) * .5 + .5; nl = nl * mix(.62, 1.0, ao);
  float l1 = smoothstep(.492, .508, nl), l2 = smoothstep(.245, .262, nl);
  bool piel = vM > .5 && vM < 1.5, pelo = vM > 1.5 && vM < 2.5, metal = vM > 2.5 && vM < 3.5, emis = vM > 3.5;
  vec3 s1 = sombra; if (piel) s1 = mix(sombra, vec3(.90,.55,.54), .66);
  #ifdef PINTADO
  s1 = mix(s1, vec3(.92, .84, .96), .42); if (vM > .5 && vM < 1.5) s1 = mix(s1, vec3(1., .82, .78), .35);
  #endif
  vec3 luz = mix(s1 * .72, s1, l2); luz = mix(luz, sol, l1);
  vec3 o = c * luz * mix(.80, 1.0, smoothstep(.2, .6, ao)); if (!piel) o *= mix(.42, 1.0, smoothstep(.235, .285, ao));
  if (pint > .3) o = mix(o, c * mix(vec3(.80,.72,.84), vec3(1.04), l1), .75 * pint);
  vec3 H = normalize(dir + V); float nh = max(dot(N, H), 0.0);
  #ifdef PINTADO
  metal = false; pelo = false;
  #endif
  if (metal) { float r = smoothstep(.0, 1., abs(N.y * .5 + .5)); o = mix(o, o * (.75 + .7 * r), .8); o += (c * 1.6 + vec3(.06,.035,.07)) * smoothstep(.962, .970, nh) * l1; o += c * .35 * smoothstep(.62,.70, N.y * .6 + V.y * .3 + .3 * N.x) ; }
  if (pelo) { float z = N.y - .52 + .030 * sin(atan(N.x, N.z) * 13.0) + .016 * sin(atan(N.x, N.z) * 29.0); float b = smoothstep(.075, .055, abs(z)) * smoothstep(-.1, .25, dot(N, V)); o += (c * 1.5 + vec3(.035,.025,.03)) * b * mix(.25, .8, l1); }
  
  float fr = 1.0 - max(dot(N, V), 0.0);
  float rim = smoothstep(.66, .80, fr) * smoothstep(-.05, .35, dot(N, bordeDir)) * smoothstep(.2,.7,ao);
  
  #ifdef PINTADO
  rim *= .5;
  #endif
  o += borde * rim * (.16 + c * 1.25);
  if (emis) o = c * (1.25 + .35 * sin(t * 3.0 + vY * 8.0)) + vec3(.08);
  o = mix(o, aura * 1.25, min(1., auraN) * smoothstep(.45, 1., fr) * .85); o += aura * auraN * .035;
  o = mix(o, vec3(1.0), golpe * .85);
  gl_FragColor = vec4(o * brillo, 1.0);
  #include <colorspace_fragment>
}`;
const VERT_C = `
#include <common>
#include <skinning_pars_vertex>
attribute vec4 tinte; attribute float mat; uniform float grosor, fondo; varying vec3 vC;
void main(){
  vC = tinte.rgb;
  #include <beginnormal_vertex>
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <begin_vertex>
  #include <skinning_vertex>
  vec4 w = modelMatrix * vec4(transformed, 1.0); vec3 n = normalize(mat3(modelMatrix) * objectNormal);
  float d = clamp(distance(cameraPosition, w.xyz), .8, 14.0);
  w.xyz += n * grosor * (.35 + d * .17) * smoothstep(.0, .5, tinte.a + .2) * (mat > .3 && mat < .5 ? .45 : 1.0) + normalize(w.xyz - cameraPosition) * fondo;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
const FRAG_C = `uniform float brillo; varying vec3 vC; void main(){ gl_FragColor = vec4(pow(vC, vec3(2.2)) * .06 * brillo + vec3(.006,.003,.012), 1.0);
  #include <colorspace_fragment>
}`;

const S0 = 896; // nitidez de la cara
const CARAS = {
  kaito: { iris: ['#f2c468', '#a8691f', '#4a260e'], ceja: '#2e170c', esc: '#fffaf2', inc: .15, alto: .66, ancho: .095, traza: 1, cb: -.030, by: -.042, ny: -.038, pest: '#24100a', labio: '#a9593e', boca: '#7a3422' },
  hana: { iris: ['#f09ae4', '#c44fb4', '#6d1f68'], ceja: '#4d1a3c', esc: '#fdf9fc', inc: .13, alto: .88, ancho: .096, traza: 1, cb: -.018, pest: '#260d22', labio: '#c07a68', fina: 1, by: .024, rubor: '#ff9a94', boca: '#8c3d3a' },
  daigo: { iris: ['#f0b06a', '#9a4f1c', '#3c1a0a'], ceja: '#17121a', esc: '#fffaf4', inc: .16, alto: .76, ancho: .098, traza: 1, cb: -.028, grue: 1.5, pest: '#17100f', labio: '#8f4a30', boca: '#6a2a1c', curita: 1 },
  rin: { iris: ['#f3ff9a', '#6fc53a', '#1f6a34'], ceja: '#4b8a2c', esc: '#fdfdf8', inc: .16, alto: .86, ancho: .097, traza: 1, cb: -.018, pest: '#12301c', labio: '#c07a5c', fina: 1, by: .024, rubor: '#ff9f84', boca: '#8c3d32' },
  jiro: { iris: ['#c9a07a', '#6a4326', '#2a160c'], ceja: '#17131f', esc: '#fffaf4', inc: .13, alto: .70, ancho: .097, traza: 1, cb: -.030, grue: 1.8, pest: '#15101a', labio: '#9a5a42', boca: '#6a2c20' },
  mei: { iris: ['#f08aa0', '#a8324a', '#4a1020'], ceja: '#2a1c2c', esc: '#fffaf6', inc: .11, alto: .80, ancho: .097, traza: 1, cb: -.012, pest: '#1a0f1c', labio: '#c0605a', fina: 1, by: .024, rubor: '#ff9a8a', boca: '#8c2f34' },
  takeo: { iris: ['#ffc45a', '#d0601a', '#4a1a08'], ceja: '#8a3a16', esc: '#fffaf2', inc: .19, alto: .72, ancho: .098, traza: 1, cb: -.030, grue: 1.35, pest: '#22100c', labio: '#a05a40', boca: '#6a2a1c' },
  tsubaki: { iris: ['#ffb8cc', '#d8325c', '#6a0e2c'], ceja: '#b85a7c', esc: '#fffafc', inc: .20, alto: .74, ancho: .099, traza: 1, cb: -.024, pest: '#2c0e1c', labio: '#d02f50', fina: 1, by: .024, rubor: '#f2809a', boca: '#8a1c34' },
  kenzo: { iris: ['#f0ff9a', '#9adf2a', '#3a6a0c'], ceja: '#2c5a1c', esc: '#fbfff0', inc: .24, alto: .56, ancho: .099, traza: 1, cb: -.034, grue: 1.3, pest: '#16240c', labio: '#8a7a5c', boca: '#3a2a1c' },
  ryoma: { iris: ['#ffe68a', '#f28a1c', '#8a2a08'], ceja: '#7a1a10', esc: '#fff9ee', inc: .24, alto: .58, ancho: .097, traza: 1, cb: -.032, grue: 1.6, pest: '#2a0c08', labio: '#a8563a', boca: '#5a1c10' },
  ayame: { iris: ['#eef2ff', '#8a9cf0', '#34408c'], ceja: '#a4aed4', esc: '#fcfdff', inc: .10, alto: .74, ancho: .099, traza: 1, cb: -.022, pest: '#2c3260', labio: '#c06a80', fina: 1, by: .024, rubor: '#f0a8b8', boca: '#7a2c44' },
  hakuro: { iris: ['#d8f4ff', '#58b8ec', '#1a4c86'], ceja: '#8c97ac', esc: '#f6fbff', inc: .24, alto: .56, ancho: .098, traza: 1, cb: -.034, grue: 1.5, pest: '#2a3244', labio: '#b0705a', boca: '#5a2220' },
  gantetsu: { iris: ['#fff6a0', '#f7cf1c', '#a86a08'], ceja: '#e8e2de', esc: '#2a1210', inc: .30, alto: .52, ancho: .096, traza: 1, cb: -.034, grue: 2.0, pest: '#1c0a0a', labio: '#7a2018', boca: '#3a0a0a' },
  shiori: { iris: ['#f4d8ff', '#a86ae8', '#3c1a78'], ceja: '#4a2a78', esc: '#fdf8ff', inc: .04, alto: .60, ancho: .099, traza: 1, cb: -.012, pest: '#22103c', labio: '#c0688a', fina: 1, by: .024, rubor: '#e8a0c8', boca: '#6a2250' },
  izan: { iris: ['#c8fff0', '#2cc0a0', '#0c5a50'], ceja: '#136a5c', esc: '#fbfffd', inc: .12, alto: .74, ancho: .098, traza: 1, cb: -.022, grue: 1.2, pest: '#0c2c28', labio: '#a86044', boca: '#6a2a20' },
  seiran: { iris: ['#c8f8ff', '#28b8f0', '#0a3c8c'], ceja: '#163278', esc: '#f4fcff', inc: .24, alto: .58, ancho: .099, traza: 1, cb: -.034, grue: 1.3, pest: '#0c1a40', labio: '#a8705c', boca: '#5a2220' },
  hinote: { iris: ['#fff0a0', '#ff8a1c', '#9a2408'], ceja: '#8a1c12', esc: '#fffaf0', inc: .18, alto: .80, ancho: .099, traza: 1, cb: -.022, pest: '#300a0a', labio: '#d0482c', fina: 1, by: .024, rubor: '#ff8a5c', boca: '#8c2418' },
  byakuren: { iris: ['#d8fff8', '#3cc8d8', '#0e4c6a'], ceja: '#2c2a34', esc: '#f8ffff', inc: .26, alto: .56, ancho: .098, traza: 1, cb: -.036, grue: 1.7, pest: '#16161e', labio: '#a8684c', boca: '#5a2018' },
  genbu: { iris: ['#e8ffb0', '#8ac048', '#34581c'], ceja: '#d8d8cc', esc: '#fbf8ec', inc: .10, alto: .44, ancho: .092, traza: 1, cb: -.014, grue: .6, pest: '#2c2a20', labio: '#8a5a44', boca: '#4a2018' },
  amatsu: { iris: ['#fff8c8', '#f0c030', '#8a5c0a'], ceja: '#b88a38', esc: '#fffef4', inc: .16, alto: .62, ancho: .099, traza: 1, cb: -.028, grue: 1.1, pest: '#4a3414', labio: '#b87c68', boca: '#6a2c24' },
  ryujin: { iris: ['#ffd0a0', '#f2341c', '#7a0a08'], ceja: '#1a1214', esc: '#fff6ee', inc: .26, alto: .58, ancho: .099, traza: 1, cb: -.036, grue: 1.4, pest: '#160a0c', labio: '#a85c48', boca: '#5a1614' },
  astra: { iris: ['#dcf6ff', '#4a9cf0', '#17408c'], ceja: '#b88a44', esc: '#fcfeff', inc: .16, alto: .78, ancho: .099, traza: 1, cb: -.022, pest: '#3a2c1c', labio: '#cc6a68', fina: 1, by: .024, rubor: '#f2a08a', boca: '#8a3034' },
  toxin: { iris: ['#e8ffb0', '#8af02a', '#2c6a0c'], ceja: '#3a5a1c', esc: '#fbfff0', inc: .16, alto: .60, ancho: .099, traza: 1, cb: -.026, grue: 1.2, pest: '#1c2414', labio: '#a87a5c', boca: '#4a2a1c' },
  nyx: { iris: ['#fff8a8', '#f2cc1c', '#8a6a08'], ceja: '#2c2240', esc: '#fffef2', inc: .28, alto: .76, ancho: .100, traza: 1, cb: -.026, pest: '#140f1e', labio: '#c04a80', fina: 1, by: .024, rubor: '#e87a98', boca: '#7a1c4a' },
  drako: { iris: ['#fff0a0', '#ff9a1c', '#a8380a'], ceja: '#2c1410', esc: '#fff4e2', inc: .26, alto: .54, ancho: .095, traza: 1, cb: -.034, grue: 1.8, pest: '#1c0c0a', labio: '#8a4028', boca: '#4a140c' },
  luna: { iris: ['#eafcff', '#5ac8f4', '#1c5a9c'], ceja: '#8aa8c8', esc: '#ffffff', inc: .10, alto: .62, ancho: .100, traza: 1, cb: -.030, grue: 1.0, pest: '#24406a', labio: '#d88a9a', boca: '#6a2a3a' },
  orion: { iris: ['#ffffff', '#8ac0ff', '#2a4ab8'], ceja: '#a8b8d8', esc: '#ffffff', inc: .22, alto: .56, ancho: .097, traza: 1, cb: -.034, grue: 1.5, pest: '#141a38', labio: '#a86a4c', boca: '#5a201c' },
  sable: { iris: ['#ffb0a0', '#e0142c', '#6a0414'], ceja: '#6a141c', esc: '#fff8f6', inc: .16, alto: .60, ancho: .101, traza: 1, cb: -.030, grue: 1.1, pest: '#20080e', labio: '#c0142c', boca: '#5a0a16' },
  fenro: { iris: ['#fffbd0', '#ffd41e', '#a87404'], ceja: '#16161c', esc: '#fffbea', inc: .30, alto: .50, ancho: .095, traza: 1, cb: -.034, grue: 1.9, pest: '#0e0e14', labio: '#5a5c68', boca: '#3a1418' },
  eternus: { iris: ['#ffe0ff', '#d05af0', '#5a148a'], ceja: '#b0a4d0', esc: '#ffffff', inc: .14, alto: .58, ancho: .099, traza: 1, cb: -.034, grue: 1.2, pest: '#2a1a44', labio: '#b87a72', boca: '#5a2430' },
  ikki: { iris: ['#ffd8a0', '#a8602a', '#4a240c'], ceja: '#6a6c76', esc: '#fff8f0', inc: .24, alto: .50, ancho: .092, traza: 1, cb: -.034, grue: 2.0, pest: '#241812', labio: '#8a4c34', boca: '#4a1c14' },
  otoru: { iris: ['#fff0b0', '#ffb01e', '#a85408'], ceja: '#147a7a', esc: '#ffffff', inc: .18, alto: .62, ancho: .100, traza: 1, cb: -.034, grue: 1.5, pest: '#1c1420', labio: '#a85c48', boca: '#5a1c1c' },
  zahra: { iris: ['#fff0a0', '#e0a01e', '#8a4a08'], ceja: '#1a1216', esc: '#fffaf0', inc: .16, alto: .58, ancho: .103, traza: 1, cb: -.030, grue: 1.5, pest: '#120c14', labio: '#a8483a', boca: '#4a1414' },
  bjorna: { iris: ['#dff4ff', '#4a9ce0', '#1a4a8a'], ceja: '#a85a24', esc: '#ffffff', inc: .14, alto: .62, ancho: .101, traza: 1, cb: -.030, grue: 1.7, pest: '#4a2414', labio: '#d0705c', boca: '#6a201c' },
  marisol: { iris: ['#d8ffc0', '#4aa84a', '#1a5a24'], ceja: '#241a20', esc: '#ffffff', inc: .16, alto: .62, ancho: .102, traza: 1, cb: -.030, grue: 1.3, pest: '#160e14', labio: '#d8223a', boca: '#5a0e18' },
  yoruko: { iris: ['#ffd0e8', '#e03a8a', '#6a0a3a'], ceja: '#3a2260', esc: '#ffffff', inc: .06, alto: .70, ancho: .104, traza: 1, cb: -.030, grue: 1.0, pest: '#1c1024', labio: '#b01a4a', boca: '#4a0a20' },
  lirio: { iris: ['#fff6b0', '#8ac83a', '#3a7a1c'], ceja: '#4a9a60', esc: '#ffffff', inc: .04, alto: .66, ancho: .102, traza: 1, cb: -.030, grue: 1.2, pest: '#2a4a2c', labio: '#d8808a', boca: '#6a2a30' },
  volkan: { iris: ['#fffbc0', '#ffa01e', '#d83a0a'], ceja: '#c8380e', esc: '#ffe9b0', inc: .30, alto: .48, ancho: .092, traza: 1, cb: -.034, grue: 2.4, pest: '#1c1014', labio: '#3a2a2e', boca: '#ff7a1a' },
  quetzal: { iris: ['#e0ffe8', '#28b878', '#0e5a3a'], ceja: '#1c1412', esc: '#fffdf2', inc: .24, alto: .56, ancho: .099, traza: 1, cb: -.036, grue: 1.7, pest: '#120c0a', labio: '#8a4a30', boca: '#4a1a14' },
  nebula: { iris: ['#ffffff', '#c08aff', '#5a2ae0'], ceja: '#4a2a9a', esc: '#f4eaff', inc: .06, alto: .66, ancho: .103, traza: 1, cb: -.030, grue: 1.1, pest: '#1c1040', labio: '#a05ac8', boca: '#4a1a6a' },
  naomi: { iris: ['#aef2ff', '#2aa4d8', '#0e4a7c'], ceja: '#143a62', esc: '#fcfeff', inc: .10, alto: .86, ancho: .098, traza: 1, cb: -.016, pest: '#0c2036', labio: '#a8564a', fina: 1, by: .024, rubor: '#e8765a', boca: '#7a2a28' },
  goro: { iris: ['#d8b48a', '#8a5c34', '#3a2412'], ceja: '#241c18', esc: '#f8f2ea', inc: .20, alto: .52, ancho: .094, traza: 1, cb: -.028, grue: 1.9, pest: '#1a120e', labio: '#8a563c', boca: '#4a1c14' },
  shin: { iris: ['#ffc8ff', '#d83ae0', '#6a1484'], ceja: '#6a5a8a', esc: '#fcf6ff', inc: .20, alto: .60, ancho: .099, traza: 1, cb: -.030, grue: 1.2, pest: '#1c1030', labio: '#a8705c', boca: '#4a1c24' },
  yukio: { iris: ['#e6fbff', '#5cc4ee', '#1c5a94'], ceja: '#8fb4cc', esc: '#fbfeff', inc: .10, alto: .60, ancho: .098, traza: 1, cb: -.026, grue: 1.1, pest: '#2a4a66', labio: '#b08a86', boca: '#5a2a34' },
  raiko: { iris: ['#fff9a8', '#f4cf1c', '#8a6404'], ceja: '#4a2690', esc: '#fdfbff', inc: .18, alto: .82, ancho: .098, traza: 1, cb: -.022, pest: '#1c0f38', labio: '#b0605a', fina: 1, by: .024, rubor: '#ff9a94', boca: '#7a2840' },
  akane: { iris: ['#fff2a0', '#f2a41c', '#a03c08'], ceja: '#7a1c10', esc: '#fffaf2', inc: .16, alto: .84, ancho: .098, traza: 1, cb: -.020, pest: '#2a0a0a', labio: '#c04a34', fina: 1, by: .024, rubor: '#ff8a5c', boca: '#8c2a20' },
  dakan: { tajos: '#b8281c', iris: ['#fff27a', '#f2b20c', '#7a3c04'], ceja: '#34170c', esc: '#fffbe6', inc: .25, alto: .70, ancho: .101, traza: 1, cb: -.033, grue: 1.6, pest: '#1c0c08', labio: '#8f4a30', boca: '#5a1a12' },
  nobu: { iris: ['#bfe4ff', '#3a86d8', '#173a78'], ceja: '#1c2340', esc: '#ffffff', inc: .06, alto: .66, ancho: .098, traza: 1, cb: -.026, grue: 1.25, pest: '#10142a', labio: '#a86a50', boca: '#5a2018' },
  sora: { iris: ['#a8ecff', '#2fa6e0', '#0f4a80'], ceja: '#d5dbe8', esc: '#ffffff', inc: .15, alto: .80, ancho: .098, traza: 1, cb: -.024, grue: 1.3, pest: '#1a0f12', labio: '#5a3020', boca: '#4a1f18' },
  oriha: { iris: ['#ffd98a', '#d98a2a', '#6a2f10'], ceja: '#6a2a1a', esc: '#fffaf4', inc: .12, alto: .88, ancho: .097, traza: 1, cb: -.014, pest: '#3a120c', labio: '#c0705a', fina: 1, by: .024, rubor: '#ff9478', boca: '#8c3328' },
  zafiro: { iris: ['#a8e6ff', '#2f8fe0', '#143a80'], ceja: '#4d6a9c', esc: '#fdfdfd', inc: .17, alto: .70, ancho: .098, traza: 1, cb: -.026, pest: '#1a1c38', labio: '#a06a4c', boca: '#6a3324' },
  zeron: { iris: ['#ffd6f2', '#ff3aa5', '#5c0a4a'], ceja: '#150c22', esc: '#1a0f26', inc: .24, alto: .70, ancho: .100, traza: 1, cb: -.034, boca: '#3a1840', pest: '#0d0716', labio: '#4d3a70', marcas: '#c22a86' },
};
// expresiones: ceja (altura, giro), ojo abierto, comisura de la boca, dientes apretados
export const GESTO = {
  serio: { ca: 0, cg: .20, ojo: .86, com: -.1 }, firme: { ca: -.02, cg: .34, ojo: .78, com: -.25 }, retador: { ca: -.015, cg: .30, ojo: .74, com: .75 },
  furia: { ca: -.03, cg: .52, ojo: .92, com: -.55, dien: 1 }, dolor: { ca: .01, cg: -.12, ojo: .18, com: -.7, dien: 1 }, feliz: { ca: .025, cg: .02, ojo: .8, com: .9 },
  sorpresa: { ca: .05, cg: -.04, ojo: 1.12, com: -.2 }, burla: { ca: .02, cg: .26, ojo: .6, com: 1 }, dormido: { ca: .005, cg: -.05, ojo: .0, com: -.2 },
};
class Cara {
  constructor(id, f, im) {
    this.e = CARAS[id]; this.f = f; this.im = im; this.g = document.createElement('canvas'); this.g.width = this.g.height = S0; this.x = this.g.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.g); this.tex.anisotropy = 4; this.tex.generateMipmaps = true; this.tex.minFilter = THREE.LinearMipmapLinearFilter; this.tex.premultiplyAlpha = true;
    this.clave = ''; this.v = { ...GESTO.serio, dien: 0 }; this.meta = 'serio'; this.boca = 0; this.parp = 2; this.mx = 0; this.my = 0; this.dibuja();
  }
  paso(dt, boca = 0) {
    const m = GESTO[this.meta] || GESTO.serio, k = 1 - Math.exp(-dt * 16); for (const q of ['ca', 'cg', 'ojo', 'com']) this.v[q] += (m[q] - this.v[q]) * k; this.v.dien = m.dien || 0;
    this.boca += (boca - this.boca) * (1 - Math.exp(-dt * (boca > this.boca ? 42 : 24)));
    this.parp -= dt; if (this.parp < -.13) this.parp = 1.6 + Math.random() * 3.4;
    const ci = this.parp < 0 ? 1 - Math.abs(this.parp + .065) / .065 : 0; this.cierra = ci;
    const q = (n, p) => Math.round(n * p); const c = [q(this.v.ca, 200), q(this.v.cg, 40), q(this.v.ojo, 18), q(this.v.com, 10), this.v.dien, q(this.boca, 9), q(ci, 4), q(this.mx, 12), q(this.my, 12)].join();
    if (c !== this.clave) { this.clave = c; this.dibuja(); }
  }
  dibuja() {
    const x = this.x, S = S0, e = this.e, v = this.v, P = (u, w) => [u * S, (1 - w) * S], g0 = S / 640; x.clearRect(0, 0, S, S); x.lineCap = x.lineJoin = 'round';
    const ab = Math.max(0, v.ojo * (1 - (this.cierra || 0)));
    if (this.f) return this.foto(x, S, e, v, ab, g0);
    if (e.arrugas) { x.strokeStyle = e.arrugas; x.lineWidth = 3.4 * g0; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(...P(.5 + s * .105, .372)); x.quadraticCurveTo(...P(.5 + s * .15, .33), ...P(.5 + s * .14, .262)); x.stroke(); } }
    if (e.marcas) { x.fillStyle = e.marcas; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(...P(.5 + s * .165, .432)); x.lineTo(...P(.5 + s * .195, .438)); x.lineTo(...P(.5 + s * .196, .285)); x.closePath(); x.fill(); } x.beginPath(); x.moveTo(...P(.5, .80)); x.lineTo(...P(.517, .735)); x.lineTo(...P(.5, .672)); x.lineTo(...P(.483, .735)); x.closePath(); x.fill(); }
    if (e.tajos) { x.fillStyle = e.tajos; for (const s of [-1, 1]) for (const k of [0, 1]) { const a = .366 - k * .040; x.beginPath(); x.moveTo(...P(.5 + s * .132, a - .012)); x.quadraticCurveTo(...P(.5 + s * .175, a + .012), ...P(.5 + s * .226, a + .014)); x.quadraticCurveTo(...P(.5 + s * .180, a - .012), ...P(.5 + s * .132, a - .012)); x.fill(); } }
    if (e.rubor) for (const s of [-1, 1]) { const [rx, ry] = P(.5 + s * .185, .388), q = x.createRadialGradient(rx, ry, 0, rx, ry, .062 * S); q.addColorStop(0, e.rubor + '66'); q.addColorStop(1, e.rubor + '00'); x.fillStyle = q; x.fillRect(rx - .07 * S, ry - .07 * S, .14 * S, .14 * S); }
    // nariz: solo una sombrita, como en los dibujos
    if (e.traza) { x.fillStyle = e.boca; x.globalAlpha = .75; const ny = e.ny || 0; x.beginPath(); x.moveTo(...P(.503, .408 + ny)); x.quadraticCurveTo(...P(.512, .372 + ny), ...P(.504, .345 + ny)); x.quadraticCurveTo(...P(.507, .374 + ny), ...P(.503, .408 + ny)); x.fill(); x.globalAlpha = 1; } else { x.fillStyle = e.labio; x.globalAlpha = .55; x.beginPath(); x.moveTo(...P(.497, .372)); x.quadraticCurveTo(...P(.515, .352), ...P(.523, .358)); x.quadraticCurveTo(...P(.512, .366), ...P(.497, .372)); x.fill(); x.globalAlpha = 1; }
    if (e.curita) { x.save(); x.translate(...P(.5, .452)); x.rotate(-.10); x.fillStyle = '#f3dcb8'; x.strokeStyle = '#7a4a30'; x.lineWidth = 3 * g0; x.beginPath(); x.roundRect(-.074 * S, -.024 * S, .148 * S, .048 * S, .022 * S); x.fill(); x.stroke(); x.fillStyle = '#fff3dc'; x.fillRect(-.030 * S, -.022 * S, .060 * S, .044 * S); x.fillStyle = '#b98a62'; for (const u of [-.056, -.046, .046, .056]) for (const w of [-.008, .008]) { x.beginPath(); x.arc(u * S, w * S, 1.9 * g0, 0, 7); x.fill(); } x.restore(); }
    for (const s of [-1, 1]) {
      const cx = .5 + s * .163, cy = .502, W = e.ancho || .106, h = .100 * e.alto, i = e.inc, X = (a, b) => P(cx + s * a * W, cy + b * h + a * W * i);
      if (ab > .06) {
        x.save(); x.beginPath(); x.moveTo(...X(-.92, -.30)); x.bezierCurveTo(...X(-.80, .78 * ab), ...X(-.05, 1.22 * ab), ...X(.55, .98 * ab)); x.quadraticCurveTo(...X(.92, .78 * ab), ...X(1.0, .22 * ab)); x.bezierCurveTo(...X(.86, -.62 * ab), ...X(.2, -1.0 * ab), ...X(-.28, -.92 * ab)); x.quadraticCurveTo(...X(-.72, -.82 * ab), ...X(-.92, -.30)); x.closePath(); x.fillStyle = e.esc; x.fill(); x.clip();
        const ox = cx - s * .010 + this.mx * .03, oy = cy + .002 + this.my * .02, [ix, iy] = P(ox, oy), rx = .054 * S, ry = .078 * e.alto ** .5 * S;
        const g = x.createLinearGradient(0, iy - ry, 0, iy + ry); g.addColorStop(0, e.iris[2] || e.pest); g.addColorStop(.42, e.iris[1]); g.addColorStop(1, e.iris[0]); x.fillStyle = g; x.beginPath(); x.ellipse(ix, iy, rx, ry, 0, 0, 7); x.fill(); x.lineWidth = 5 * g0; x.strokeStyle = e.pest; x.stroke();
        x.fillStyle = e.pest; x.beginPath(); x.ellipse(ix, iy - ry * .06, rx * .40, ry * .46, 0, 0, 7); x.fill(); x.strokeStyle = e.iris[0]; x.globalAlpha = .8; x.lineWidth = 4 * g0; x.beginPath(); x.ellipse(ix, iy, rx * .70, ry * .74, 0, .5, 2.64); x.stroke(); x.globalAlpha = 1;
        x.fillStyle = 'rgba(50,20,60,.30)'; x.beginPath(); x.moveTo(...X(-1.2, 1.5)); x.lineTo(...X(1.3, 1.5)); x.lineTo(...X(1.3, .34 * ab)); x.quadraticCurveTo(...X(.1, .86 * ab), ...X(-1.2, .02)); x.fill();
        x.fillStyle = '#fff'; x.beginPath(); x.ellipse(ix - rx * .36, iy - ry * .42, rx * .30, ry * .24, -.3, 0, 7); x.fill(); x.beginPath(); x.ellipse(ix + rx * .40, iy + ry * .46, rx * .15, ry * .11, 0, 0, 7); x.fill(); x.restore();
      }
      const a1 = ab > .06 ? ab : 0; x.fillStyle = e.pest; x.beginPath(); // párpado de arriba: trazo de pincel con punta hacia afuera
      if (a1) { x.moveTo(...X(-1.0, -.30)); x.bezierCurveTo(...X(-.82, .82 * a1), ...X(-.05, 1.26 * a1), ...X(.55, 1.02 * a1)); x.quadraticCurveTo(...X(.92, .82 * a1), ...X(1.02, .16 * a1)); x.quadraticCurveTo(...X(1.12, .5 * a1), ...X(1.30, .74 * a1)); x.bezierCurveTo(...X(1.0, 1.34 * a1 + .06), ...X(.1, 1.62 * a1 + .08), ...X(-.55, 1.02 * a1 + .08)); x.quadraticCurveTo(...X(-.90, .56 * a1), ...X(-1.0, -.30)); }
      else { x.moveTo(...X(-1.0, -.12)); x.quadraticCurveTo(...X(.1, -.62), ...X(1.2, .10)); x.quadraticCurveTo(...X(.1, -.26), ...X(-1.0, -.12)); } x.fill();
      if (e.fina) { x.fillStyle = e.pest; const k = a1 || .1; for (const [u, w, du, dw] of [[.98, .52, .46, .50], [.74, .96, .40, .56], [1.06, .22, .42, .26]]) { x.beginPath(); x.moveTo(...X(u - .10, w * k + .02)); x.quadraticCurveTo(...X(u + du * .7, w * k + dw * .35), ...X(u + du, w * k + dw)); x.quadraticCurveTo(...X(u + du * .4, w * k + dw * .7), ...X(u - .14, w * k + .20)); x.fill(); } }
      if (a1) { x.strokeStyle = e.pest; x.lineWidth = 3.4 * g0; x.beginPath(); x.moveTo(...X(.96, -.02)); x.bezierCurveTo(...X(.80, -.66 * a1), ...X(.3, -1.02 * a1), ...X(-.12, -1.0 * a1)); x.stroke(); x.globalAlpha = .55; x.lineWidth = 3 * g0; x.beginPath(); x.moveTo(...X(-.62, 1.32 * a1)); x.quadraticCurveTo(...X(.15, 1.86 * a1), ...X(.98, 1.48 * a1)); x.stroke(); x.globalAlpha = 1; }
      const by = .638 + (e.cb || 0) + v.ca, B = (a, b) => P(cx + s * a * W * 1.12, by + b * .026 * (e.grue || 1) + a * W * v.cg); x.fillStyle = e.ceja; x.beginPath(); if (e.fina) { x.moveTo(...B(-.90, -.22)); x.quadraticCurveTo(...B(.12, .62), ...B(1.14, .02)); x.quadraticCurveTo(...B(.28, 1.32), ...B(-.94, .50)); } else { x.moveTo(...B(-1.0, -.55)); x.quadraticCurveTo(...B(.15, .50), ...B(1.22, .10)); x.quadraticCurveTo(...B(.35, 1.30), ...B(-1.02, .62)); } x.closePath(); x.fill();
      if (v.cg > .4) { x.strokeStyle = e.labio; x.lineWidth = 3.4 * g0; x.beginPath(); x.moveTo(...P(.5 + s * .018, .612)); x.lineTo(...P(.5 + s * .027, .574)); x.stroke(); }
    }
    this.labios(x, S, e, v, g0, P);
  }
  foto(x, S, e, v, ab, g0) { // la cara del dibujo: lo fijo, los ojos que cierran y la boca que habla
    const f = this.f, im = this.im, G = im.height, b = this.boca; x.drawImage(im, 0, 0, G, G, 0, 0, S, S);
    for (const o of f.ojos) if (o) { const [x0, y0, x1, y1] = o, k = Math.min(1.06, Math.max(0, ab / .78)), p = y0 + (y1 - y0) * .80, w = x1 - x0;
      if (k > .16) x.drawImage(im, G + x0 * G, y0 * G, w * G, (y1 - y0) * G, x0 * S, (p - (p - y0) * k) * S, w * S, (y1 - y0) * k * S);
      else { const s = (x0 + x1) / 2 < .5 ? -1 : 1, a = s < 0 ? x1 : x0, c = s < 0 ? x0 : x1; x.strokeStyle = f.pest; x.lineWidth = 9 * g0; x.beginPath(); x.moveTo(a * S, (p - .012) * S); x.quadraticCurveTo((a + c) / 2 * S, (p + .030) * S, c * S, (p - .020) * S); x.stroke(); } }
    if (!f.muda) { if (b > .07 || v.dien || v.com > .6) this.labios(x, S, { ...e, by: f.boca[0] - .252, boca: f.tinta, traza: 1 }, v, g0, (u, w) => [u * S, (1 - w) * S]); else x.drawImage(im, 2 * G, 0, G, G, 0, 0, S, S); }
    this.tex.needsUpdate = true;
  }
  labios(x, S, e, v, g0, P) {
    const b = this.boca, my = .252 + (e.by || 0), w = .064 + .014 * Math.abs(v.com) - .010 * b, c = v.com * .019; x.lineWidth = 4.6 * g0; x.strokeStyle = e.boca || '#3a1420';
    if (b > .07 || v.dien) {
      const d = v.dien && b < .2 ? .034 : .02 + b * .098; const path = () => { x.beginPath(); x.moveTo(...P(.5 - w, my + c)); x.quadraticCurveTo(...P(.5, my + .022 + b * .012), ...P(.5 + w, my + c)); x.bezierCurveTo(...P(.5 + w * .92, my - d), ...P(.5 - w * .92, my - d), ...P(.5 - w, my + c)); x.closePath(); };
      path(); x.save(); x.fillStyle = '#4b0d1c'; x.fill(); x.clip();
      if (v.dien && b < .2) { x.fillStyle = '#fff8ee'; x.fillRect(0, 0, S, S); x.strokeStyle = 'rgba(60,20,40,.5)'; x.lineWidth = 2.6 * g0; x.beginPath(); x.moveTo(...P(.35, my + .002)); x.lineTo(...P(.65, my + .002)); for (let i = -3; i <= 3; i++) { x.moveTo(...P(.5 + i * .022, my + .05)); x.lineTo(...P(.5 + i * .022, my - .05)); } x.stroke(); }
      else { x.fillStyle = '#d9576a'; x.beginPath(); x.ellipse(...P(.5, my - d * .82), w * S * .72, d * S * .42, 0, 0, 7); x.fill(); x.fillStyle = '#fff8ee'; x.beginPath(); x.ellipse(...P(.5, my + .022), w * S * .78, S * (.014 + b * .012), 0, 0, 7); x.fill(); }
      x.restore(); path(); x.strokeStyle = '#3a1420'; x.lineWidth = 4.4 * g0; x.stroke();
    } else { x.beginPath(); x.moveTo(...P(.5 - w * .95, my + c * (v.com > .6 ? .2 : 1))); x.quadraticCurveTo(...P(.5, my - c * .55), ...P(.5 + w * .95, my + c * 1.25)); x.stroke(); }
    if (!e.traza) { x.strokeStyle = e.labio; x.lineWidth = 3 * g0; x.beginPath(); x.moveTo(...P(.480, my - .052 - b * .075)); x.lineTo(...P(.520, my - .052 - b * .075)); x.stroke(); }
    this.tex.needsUpdate = true;
  }
}

const cache = {};
export const olvida = id => { const m = cache[id]; if (m) { m.g.dispose(); if (m.d.tex) m.d.tex.dispose(); delete cache[id]; } };
const ruta = x => x.startsWith('data:') ? x : './datos/' + x;
export async function cargaMalla(id, avance, sufijo = '') {
  if (cache[id]) return cache[id];
  const r = await fetch(`./datos/${id}${sufijo}.json`); if (!r.ok) throw new Error('No cargó ' + id);
  let txt; if (r.body && avance) { const l = r.body.getReader(), p = []; for (;;) { const { done, value } = await l.read(); if (done) break; p.push(value); avance(value.length); } txt = await new Blob(p).text(); } else txt = await r.text();
  const d = JSON.parse(txt), g = new THREE.BufferGeometry(); const at = (n, a, s, nm) => g.setAttribute(n, new THREE.BufferAttribute(a, s, nm));
  const q = new Uint16Array(b64(d.pos)), pos = new Float32Array(q.length); for (let i = 0; i < q.length; i++) pos[i] = d.lo[i % 3] + q[i] / 65535 * d.ext[i % 3];
  at('position', pos, 3); const n3 = new Int8Array(b64(d.nor)), n4 = new Int8Array(n3.length / 3 * 4); for (let i = 0; i < n3.length / 3; i++) { n4[i * 4] = n3[i * 3]; n4[i * 4 + 1] = n3[i * 3 + 1]; n4[i * 4 + 2] = n3[i * 3 + 2]; }
  if (d.uvp) { at('uvp', new Uint16Array(b64(d.uvp)), 2, true); d.tex = await new THREE.TextureLoader().loadAsync(ruta(d.pintura)); d.tex.anisotropy = 4; }
  if (d.cara) d.carim = await new Promise((si, no) => { const i = new Image(); i.onload = () => si(i); i.onerror = no; i.src = ruta(d.cara.img); });
  at('normal', n4, 4, true); at('tinte', new Uint8Array(b64(d.col)), 4, true); at('mat', new Float32Array(new Uint8Array(b64(d.mat))).map(x => d.doble ? x / 100 : x), 1);
  const u = new Uint16Array(b64(d.uv)), uv = new Float32Array(u.length); for (let i = 0; i < u.length; i++) uv[i] = u[i] / 65535 * 3 - 1; at('uv', uv, 2);
  at('skinIndex', new Uint8Array(b64(d.si)), 4); at('skinWeight', new Uint8Array(b64(d.sw)), 4, true); g.setIndex(new THREE.BufferAttribute(new Uint16Array(b64(d.idx)), 1));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 2.5); return cache[id] = { d, g };
}

export class Figura {
  constructor(id, m) {
    this.id = id; this.raiz = new THREE.Group(); this.h = {}; this.bind = {}; const hs = m.d.huesos.map(([n, p, j]) => { const b = new THREE.Bone(); b.name = n; this.h[n] = b; this.bind[n] = new THREE.Vector3(...j); return b; });
    m.d.huesos.forEach(([n, p, j], i) => { if (p < 0) { this.raiz.add(hs[i]); hs[i].position.set(...j); } else { hs[p].add(hs[i]); const q = m.d.huesos[p][2]; hs[i].position.set(j[0] - q[0], j[1] - q[1], j[2] - q[2]); } hs[i].userData.base = hs[i].position.clone(); });
    this.cara = new Cara(id, m.d.cara, m.d.carim); this.raiz.updateMatrixWorld(true); this.esq = new THREE.Skeleton(hs);
    this.u = { ...LUZ, cara: { value: this.cara.tex }, golpe: { value: 0 }, brillo: { value: 1 }, aura: { value: new THREE.Color(1, .6, .2) }, auraN: { value: 0 }, t: { value: 0 } };
    if (m.d.tex) this.u.pintura = { value: m.d.tex };
    this.mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: this.u, defines: m.d.tex ? { PINTADO: 1 } : {}, side: m.d.doble ? THREE.DoubleSide : THREE.FrontSide }); this.matC = new THREE.ShaderMaterial({ vertexShader: VERT_C, fragmentShader: FRAG_C, uniforms: { grosor: { value: .0052 }, fondo: { value: m.d.doble ? .014 : 0 }, brillo: this.u.brillo }, side: THREE.BackSide });
    const cu = new THREE.SkinnedMesh(m.g, this.mat), co = new THREE.SkinnedMesh(m.g, this.matC); cu.castShadow = true; for (const x of [cu, co]) { x.frustumCulled = false; this.raiz.add(x); x.bind(this.esq, new THREE.Matrix4()); }
    this.cuerpo = cu; this.contorno = co; this.alto = m.d.alto; this.esb = m.d.esb; this.telas = m.d.telas; this.cadenas = m.d.cadenas; this.choques = m.d.choques; this.raiz.scale.setScalar(this.alto);
  }
}
