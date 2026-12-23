// «El taladro» · Día 2, lección 3 (Herramientas eléctricas y uso seguro).
// Nivel 1, la simulación, por partes: las partes del taladro, las cinco reglas de toda máquina, brocas y tacos,
// «en casa, no», mirar detrás, durante el taladro (con las manos) y al terminar. Nivel 2: el test de 10 de la lección.
// Todo es simulado: en el bootcamp el alumno no usa máquinas y las paredes de su casa no se taladran.
// Contenido: lección D02-L3 · 2 · Lección · rev1 y su contenido en bruto. El taladro es el modelo CC0 «Cordless Drill»
// de OpenGameArt (ver assets/modelos/CREDITOS.md), sin marca; el selector de modo, el botón de giro y la empuñadura
// auxiliar con su tope se añaden aquí.
import { crearHUD, sonidos, esperar } from "../../../comun/juego.js?v=f393f37-2612232033";
import { THREE, crearMundo, crearBanco, sombras, rotulo, lienzo, texturaDe } from "../../../comun/banco.js?v=f393f37-2612232033";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { hacerTest } from "../../../comun/test.js?v=f393f37-2612232033";
import { MAT } from "./materiales.js?v=f393f37-2612232033";
import * as H from "../../../dia01/l2/almacen/herramientas.js?v=f393f37-2612232033";
import { PROPS } from "../../../dia01/l1/etiquetas/objetos.js?v=f393f37-2612232033";
import { crearOperario } from "../../../comun/persona.js?v=f393f37-2612232033";

const hud = crearHUD({ id: "d02l3-taladro-1", nombre: "El taladro", leccion: "Día 2 · Lección 3 · Herramientas eléctricas" });
try { await Promise.race([document.fonts.load("800 40px Manrope"), esperar(2500)]); } catch { /* fuente del sistema */ }
const m = crearMundo(hud, { luz: [-26, 58, 34] });
m.orbita = { yaw: 0.35, pitch: 0.18 }; // arrastrando en vacío, la cámara gira unos 20° a los lados y 10° arriba y abajo
const { escena } = m;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const vertical = window.innerWidth < window.innerHeight;
const banco = crearBanco(escena, { tapete: [76, 40], centro: [6, 4] });
const sombra = () => { m.renderer.shadowMap.needsUpdate = true; };
const suave = (u) => u * u * (3 - 2 * u);

// ---------- Modelos ----------
const cargador = new GLTFLoader(), BASE = "../../../assets/modelos/";
const [glbTaladro, ...glbBrocas] = await Promise.all(["taladro", "broca_widia", "broca_madera", "broca_metal", "taco"].map((n) => cargador.loadAsync(BASE + n + ".glb")));
const glbTaco = glbBrocas.pop();
const conMateriales = (g) => { g.traverse((o) => { if (o.isMesh) { if (MAT[o.material.name]) o.material = MAT[o.material.name]; o.castShadow = o.receiveShadow = true; } }); return g; };

// El taladro: de pie sobre la batería, el portabrocas hacia +X; eje del portabrocas en y = 17,1. Todo cuelga de T.
const T = new THREE.Group(); escena.add(T);
const taladro = glbTaladro.scene; taladro.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.material.roughness = Math.max(0.35, o.material.roughness ?? 0.5); } });
T.add(taladro);
const pieza = (n) => taladro.getObjectByName(n);
const porta = pieza("portabrocas"), gatillo = pieza("gatillo"), bateria = pieza("bateria");
const EJE_Y = 17.1, PUNTA_PORTA = 14.0;
const BAT_PUESTA = bateria.position.clone();
// el modelo de la batería está abierto por arriba (por donde encaja en el pie): un relleno oscuro por dentro tapa el hueco
{ const relleno = new THREE.Mesh(new THREE.BoxGeometry(8.4, 4.4, 4.6), new THREE.MeshStandardMaterial({ color: 0x15161a, roughness: 0.8 })); relleno.position.set(-0.4, -0.3, 0); relleno.name = "relleno"; bateria.add(relleno); }
// Una batería hinchada: la carcasa se abre por la junta, la tapa se levanta torcida, se ven las celdas y hay una grieta.
// Se hace con dos copias de la batería recortadas por un plano (la base y la tapa) y las celdas entre las dos.
m.renderer.localClippingEnabled = true;
function bateriaHinchada() {
  const g = new THREE.Group(), CORTE = -0.9; // altura de la junta, en coordenadas de la batería
  const copia = (encima) => { const c = bateria.clone(true); c.position.set(0, 0, 0); c.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.userData.encima = encima; } }); return c; };
  const base = copia(false), tapa = copia(true); g.add(base, tapa);
  base.scale.set(1.0, 1.0, 1.06);
  tapa.position.set(0.3, 1.5, 0); tapa.rotation.set(0.06, 0, 0.12); tapa.scale.set(1.03, 1.06, 1.1);
  for (let i = 0; i < 6; i++) { // celdas cilíndricas, tumbadas, que asoman por la junta
    const celda = new THREE.Group(), cuerpo = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 4.8, 20), new THREE.MeshStandardMaterial({ color: i % 2 ? 0x2c7a5a : 0x2a5f9e, roughness: 0.45 }));
    const polo = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 4.95, 16), MAT.acero); celda.add(cuerpo, polo); celda.rotation.x = Math.PI / 2;
    celda.position.set(-3.6 + (i % 3) * 2.6 + (i > 2 ? 1.3 : 0), CORTE + 0.4 + (i > 2 ? 0.6 : 0), 0); g.add(celda);
  }
  const grieta = rotulo(5, 2.2, (c, W, H) => { c.strokeStyle = "#1a0f0c"; c.lineWidth = 6; c.lineJoin = "round"; c.beginPath(); c.moveTo(W * 0.05, H * 0.55); c.lineTo(W * 0.25, H * 0.35); c.lineTo(W * 0.4, H * 0.62); c.lineTo(W * 0.58, H * 0.3); c.lineTo(W * 0.72, H * 0.55); c.lineTo(W * 0.95, H * 0.42); c.stroke(); }, { px: 80, basico: false });
  grieta.position.set(1.5, 1.6, 3.45); tapa.add(grieta);
  g.userData.recortar = () => { // los planos de corte, en el mundo, una vez colocada
    g.updateMatrixWorld(true);
    const enMundo = (obj, n, d) => new THREE.Plane(n, d).applyMatrix4(obj.matrixWorld);
    const pBase = enMundo(base, new THREE.Vector3(0, -1, 0), CORTE), pTapa = enMundo(tapa, new THREE.Vector3(0, 1, 0), -CORTE);
    base.traverse((o) => { if (o.isMesh && o.name !== "relleno") o.material.clippingPlanes = [pBase]; });
    tapa.traverse((o) => { if (o.isMesh && o.name !== "relleno") o.material.clippingPlanes = [pTapa]; });
    base.traverse((o) => { if (o.name === "relleno") o.scale.y = 0.55, o.position.y = -1.9; });
    tapa.traverse((o) => { if (o.name === "relleno") { o.scale.y = 0.3; o.position.y = 1.6; } });
  };
  return sombras(g);
}
// Lo que el modelo no trae: selector de modo (percusión / taladro / atornillar), botón de giro y empuñadura auxiliar con tope.
const goma = MAT.goma, MODOS = [{ id: "taladro", nombre: "Taladro", a: 0 }, { id: "percusion", nombre: "Percusión", a: 0.62 }, { id: "atornillar", nombre: "Atornillar", a: -0.62 }];
const selector = new THREE.Group(); selector.position.set(7.75, EJE_Y, 0); T.add(selector);
{
  const aro = new THREE.Mesh(new THREE.CylinderGeometry(2.55, 2.55, 0.75, 56), MAT.goma2); aro.rotation.z = Math.PI / 2; selector.add(aro);
  const icono = (id) => rotulo(1.05, 1.05, (c, W) => {
    c.strokeStyle = c.fillStyle = "#f4f4f0"; c.lineWidth = W * 0.09; c.lineCap = "round";
    if (id === "percusion") { c.fillRect(W * 0.2, W * 0.18, W * 0.6, W * 0.2); c.fillRect(W * 0.42, W * 0.18, W * 0.16, W * 0.64); }
    else if (id === "taladro") { c.beginPath(); c.moveTo(W / 2, W * 0.12); c.lineTo(W / 2, W * 0.88); c.stroke(); for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(W * 0.3, W * (0.3 + k * 0.14)); c.lineTo(W * 0.7, W * (0.22 + k * 0.14)); c.stroke(); } }
    else { c.beginPath(); c.moveTo(W * 0.28, W * 0.2); c.lineTo(W * 0.72, W * 0.2); c.stroke(); c.beginPath(); c.moveTo(W / 2, W * 0.2); c.lineTo(W / 2, W * 0.86); c.stroke(); for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(W * 0.36, W * (0.4 + k * 0.14)); c.lineTo(W * 0.64, W * (0.34 + k * 0.14)); c.stroke(); } }
  }, { px: 90 });
  for (const md of MODOS) { const p = icono(md.id), r = 2.57, a = md.a; p.position.set(0, r * Math.cos(a), r * Math.sin(a)); p.rotation.x = a - Math.PI / 2; p.rotation.order = "XYZ"; p.rotateZ(Math.PI / 2); selector.add(p); }
}
const flecha = rotulo(0.7, 0.7, (c, W) => { c.fillStyle = "#f08c1a"; c.beginPath(); c.moveTo(W / 2, W * 0.9); c.lineTo(W * 0.1, W * 0.15); c.lineTo(W * 0.9, W * 0.15); c.fill(); }, { px: 60 });
flecha.rotation.x = -Math.PI / 2; flecha.rotation.z = Math.PI / 2; flecha.position.set(6.95, EJE_Y + 2.62, 0); T.add(flecha);
let modo = 0;
const ponerModo = (k, animar = true) => { modo = k; const fin = -MODOS[k].a; if (!animar) { selector.rotation.x = fin; return Promise.resolve(); } const a0 = selector.rotation.x; sonidos.clavija(); return m.animar(0.3, (u) => { selector.rotation.x = a0 + (fin - a0) * suave(u); }); };
const sentido = H.caja(0.9, 0.8, 6.6, goma, 5.1, 15.55, 0, 0.3); T.add(sombras(sentido));
// empuñadura auxiliar: abrazadera en el cuello, asa hacia quien mira (aquí, hacia +Z) y la varilla del tope por arriba
const auxiliar = new THREE.Group(); auxiliar.position.set(9.0, EJE_Y, 0); T.add(auxiliar);
{
  const aro = new THREE.Mesh(new THREE.TorusGeometry(2.5, 0.42, 14, 40), goma); aro.rotation.y = Math.PI / 2;
  const asa = new THREE.Mesh(new THREE.CapsuleGeometry(1.15, 7.5, 6, 18), goma); asa.position.set(0, -2.6, 6.4); asa.rotation.x = Math.PI / 2 + 0.45;
  const cuello = H.cil(0.7, 0.85, 3.2, goma, 0, -1.4, 2.6, "y"); cuello.rotation.x = 0.9;
  const guia = H.caja(1.4, 1.0, 1.0, goma, 0, 2.9, 0.9, 0.25);
  auxiliar.add(aro, asa, cuello, guia); sombras(auxiliar);
}
const tope = H.cil(0.2, 0.2, 14, MAT.acero, 0, EJE_Y + 2.9, 0.9, "x", 12); tope.userData.largo = 14; T.add(sombras(tope));
const TOPE_X = (frente) => frente - 7; // la varilla mide 14: su centro, 7 por detrás del extremo
const PUNTA_BROCA = 11 + 12.2; // con la broca metida 3 cm en el portabrocas
let frenteTope = 17.2; tope.position.x = TOPE_X(frenteTope);
const profundidad = () => PUNTA_BROCA - frenteTope;
const asaTope = new THREE.Object3D(); escena.add(asaTope);

// ---------- El banco: brocas, tacos, EPI, sargentos y la pieza ----------
const BROCAS = [
  { id: "widia", nombre: "Broca de widia", nota: "la plaquita de metal duro en la punta", glb: glbBrocas[0] },
  { id: "madera", nombre: "Broca de madera", nota: "la punta centradora", glb: glbBrocas[1] },
  { id: "metal", nombre: "Broca de metal (HSS)", nota: "punta afilada y sin plaquita", glb: glbBrocas[2] },
];
const estuche = H.grupo(H.caja(16, 0.9, 9, H.mat(0x2b2f36, { roughness: 0.6 }), 0, 0.45, 0, 0.3), H.caja(15, 0.3, 8, H.mat(0x14161a, { roughness: 0.95 }), 0, 0.95, 0, 0.1));
estuche.position.set(vertical ? -6 : -20, 0, vertical ? 16 : 11); escena.add(sombras(estuche));
BROCAS.forEach((b, i) => { b.obj = conMateriales(b.glb.scene.clone(true)); b.casa = V(estuche.position.x - 6.2, 1.1, estuche.position.z - 2.6 + i * 2.6); b.obj.position.copy(b.casa); escena.add(b.obj); });
const tacos = []; for (let i = 0; i < 4; i++) { const t = conMateriales(glbTaco.scene.clone(true)); t.position.set(estuche.position.x + 9.5 + (i % 2) * 1.4, 0, estuche.position.z - 2 + i * 1.3); t.rotation.y = 0.3; t.userData.casa = t.position.clone(); escena.add(t); tacos.push(t); }
const EPI_X = vertical ? 30 : 30;
const epi = { gafas: H.gafas(), tapones: PROPS.tapones(), guantes: H.guantes() };
epi.gafas.position.set(EPI_X - 9, 0.9, 20); epi.tapones.position.set(EPI_X, 0, 21); epi.guantes.position.set(EPI_X + 9, 1.0, 20); // delante del soporte de la pieza
for (const o of Object.values(epi)) escena.add(sombras(o));
// la pieza: vertical, sujeta con dos sargentos; la cara mira al taladro (x = 26)
const CARA = 26;
function lienzoPieza(tipo) {
  const [c, x] = lienzo(512, 512);
  if (tipo === "ladrillo") { x.fillStyle = "#bdb6aa"; x.fillRect(0, 0, 512, 512); for (let f = 0; f < 8; f++) for (let k = -1; k < 4; k++) { const off = f % 2 ? 64 : 0; x.fillStyle = `hsl(${12 + Math.random() * 8},${48 + Math.random() * 10}%,${36 + Math.random() * 8}%)`; x.fillRect(k * 168 + off + 5, f * 64 + 5, 158, 54); } }
  else if (tipo === "madera") { x.fillStyle = "#c79a62"; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 70; i++) { x.strokeStyle = `rgba(110,70,30,${0.08 + Math.random() * 0.15})`; x.lineWidth = 1 + Math.random() * 3; x.beginPath(); const y0 = Math.random() * 512; x.moveTo(0, y0); x.bezierCurveTo(170, y0 + Math.random() * 30 - 15, 340, y0 + Math.random() * 30 - 15, 512, y0); x.stroke(); } }
  else { const g = x.createLinearGradient(0, 0, 512, 512); g.addColorStop(0, "#c9ced4"); g.addColorStop(1, "#9aa1a9"); x.fillStyle = g; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 400; i++) { x.fillStyle = `rgba(255,255,255,${Math.random() * 0.05})`; x.fillRect(0, Math.random() * 512, 512, 1); } }
  return texturaDe(c);
}
const PIEZAS = {
  ladrillo: { nombre: "Ladrillo", grueso: 3.5, mat: new THREE.MeshStandardMaterial({ map: lienzoPieza("ladrillo"), roughness: 0.95 }) },
  madera: { nombre: "Madera", grueso: 2.2, mat: new THREE.MeshStandardMaterial({ map: lienzoPieza("madera"), roughness: 0.7 }) },
  chapa: { nombre: "Chapa", grueso: 0.25, mat: new THREE.MeshStandardMaterial({ map: lienzoPieza("chapa"), roughness: 0.32, metalness: 0.85 }) },
};
const soporte = H.grupo(H.caja(12, 1.5, 26, H.mat(0x5a3e24, { roughness: 0.8 }), CARA + 3, 0.75, 0, 0.2));
escena.add(sombras(soporte));
const piezaG = new THREE.Group(); escena.add(piezaG);
const volverTaco = (t) => { escena.attach(t); t.position.copy(t.userData.casa); t.rotation.set(0, 0.3, 0); t.visible = true; }; // al montón, con los demás
let piezaActual = null, tacoUsado = null; // el taco que se metió en el ladrillo se va con la pieza
function ponerPieza(tipo) {
  piezaG.clear(); piezaActual = tipo; if (tacoUsado) { volverTaco(tacoUsado); tacoUsado = null; }
  const p = PIEZAS[tipo], placa = new THREE.Mesh(new THREE.BoxGeometry(p.grueso, 27, 24), p.mat); placa.position.set(CARA + p.grueso / 2, 15, 0); piezaG.add(placa);
  if (tipo === "chapa") piezaG.add(H.caja(2.2, 27, 24, H.mat(0x8a6a45, { roughness: 0.8 }), CARA + 0.25 + 1.1, 15, 0, 0.1));
  sombras(piezaG); sombra();
}
function sargento(z) {
  const rojo = H.brillo(0xc2241b), g = H.grupo(H.caja(1.0, 34, 1.0, MAT.acero_oscuro, 0, 17, 0, 0.1), H.caja(7, 1.6, 1.6, rojo, 2.8, 33.2, 0, 0.3), H.caja(7, 1.6, 1.6, rojo, 2.8, 1.8, 0, 0.3), H.cil(0.3, 0.3, 4, MAT.acero, 5.2, 6, 0, "y", 10), H.caja(1.6, 2.6, 1.6, H.mat(0x18191c), 5.2, 3.4, 0, 0.4));
  g.position.set(CARA - 3.5, 0, z); return sombras(g);
}
const sargentos = [sargento(-9), sargento(9)]; for (const s of sargentos) escena.add(s);
const agujeros = new THREE.Group(); escena.add(agujeros);
const verPieza = (si) => { piezaG.visible = soporte.visible = agujeros.visible = si; for (const s of sargentos) s.visible = si; sombra(); };


// ---------- Vistas ----------
const GENERAL = (v) => (v ? { o: [6, 10, 8], d: [0, 0.55, 1], w: 52, h: 58 } : { o: [6, 11, 6], d: [0, 0.5, 1], w: 76, h: 40 });
const VMODO = (v) => ({ o: [6, 13.5, 0], d: [0.15, 0.35, 1], w: v ? 26 : 34, h: v ? 30 : 24 }); // el selector, de cerca
const VTOPE = (v) => ({ o: [14, 19, 0], d: [0, 0.3, 1], w: v ? 30 : 40, h: v ? 28 : 20 }); // el tope y la punta de la broca, con la cota
const CON_BATERIA = (v) => ({ o: [2, 11, -1], d: [0, 0.35, 1], w: v ? 44 : 50, h: v ? 40 : 28 }); // el taladro y su batería, fuera
const DE_CERCA = (v) => ({ o: [5.5, 13, 0], d: [0, 0.18, 1], w: v ? 30 : 34, h: v ? 30 : 24 });
const SUJETA = (v) => ({ o: [14, 6, 7], d: [0, 0.75, 0.8], w: v ? 46 : 58, h: v ? 52 : 36 }); // la pieza y el sargento tumbado delante, enteros
const AGUJERO = (v) => ({ o: [CARA - 4, EJE_Y - 1, 0], d: [-0.4, 0.3, 0.87], w: v ? 34 : 46, h: v ? 36 : 26 }); // la cara de la pieza, en diagonal
const PIEZA = (v) => ({ o: [16, 15, 0], d: [0, 0.2, 1], w: v ? 34 : 44, h: v ? 36 : 26 });
const EPIV = (v) => ({ o: [EPI_X, 3, 20], d: [0, 1, 0.9], w: v ? 34 : 40, h: 20 });

// ---------- Puntos «?» (como en «El marcado de tu EPI») ----------
const estilo = document.createElement("style");
estilo.textContent = `.modos{margin:6px 0 4px;padding-left:20px;display:grid;gap:3px}.modos li::marker{color:var(--yellow)}.poi{position:fixed;left:0;top:0;z-index:6;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;display:grid;place-items:center;pointer-events:none;background:var(--yellow);color:var(--navy-deep);font:800 16px/1 Manrope,sans-serif;box-shadow:0 6px 16px rgba(0,0,0,.45);animation:latido 1.4s ease-out infinite;transition:opacity .25s}.poi.visto{background:var(--teal);animation:none}.poi[hidden]{display:none}`;
document.head.append(estilo);
let puntos = [];
function ponerPuntos(lista) { quitarPuntos(); puntos = lista.map((p) => { const el = document.createElement("div"); el.className = "poi"; el.textContent = p.texto || "?"; document.body.append(el); return { ...p, el }; }); return puntos; }
function quitarPuntos() { for (const p of puntos) p.el.remove(); puntos = []; }
const posDe = (p) => { const v = typeof p.pos === "function" ? p.pos() : p.pos; return p.local ? T.localToWorld(v.clone()) : v; };
const EN_T = (v) => T.localToWorld(v.clone()); // punto del taladro, esté donde esté

// ---------- Parte 1 · Las partes del taladro ----------
const PARTES = [
  { id: "gatillo", nombre: "Gatillo", pos: V(5.1, 12.9, 0.9), local: true, txt: "Regula la velocidad: <b>cuanto más aprietas, más rápido gira</b>. Se empieza despacio.", anim: () => m.animar(0.9, (u) => { gatillo.position.x = 5.93 - Math.sin(u * Math.PI) * 0.7; }) },
  { id: "selector", nombre: "Selector de modo", pos: V(7.75, EJE_Y + 2.2, 1.6), local: true, txt: "<ul class=\"modos\"><li><b>Taladro</b>: rotación sola. Madera, metal y azulejo.</li><li><b>Percusión</b>: la broca golpea mientras gira. <b>Solo ladrillo y hormigón</b>.</li><li><b>Atornillar</b>: con embrague, para tornillos.</li></ul>En azulejo la percusión lo raja; en metal, rompe la broca.", anim: async () => { await ponerModo(1); await esperar(500); await ponerModo(2); await esperar(500); await ponerModo(0); } },
  { id: "sentido", nombre: "Sentido de giro", pos: V(3.65, 16.55, 3.4), local: true, txt: "<b>A la derecha</b> para taladrar y apretar; <b>a la izquierda</b> para sacar una broca atascada o un tornillo.", anim: () => m.animar(1.0, (u) => { sentido.position.z = Math.sin(u * Math.PI * 2) * 0.9; }) },
  { id: "portabrocas", nombre: "Portabrocas", pos: V(12.2, EJE_Y, 2.0), local: true, txt: "Donde va la broca. Se aprieta a mano y <b>siempre con la batería fuera</b>.", anim: () => m.animar(1.2, (u) => { porta.rotation.x = u * Math.PI * 6; }) },
  { id: "auxiliar", nombre: "Empuñadura auxiliar", pos: () => auxiliar.localToWorld(V(0, -2.6, 8.4)), local: false, txt: "Para la <b>segunda mano</b>: el taladro se sujeta con las dos. Si la broca se bloquea, la máquina intenta girar y te retuerce la muñeca.", anim: () => m.animar(0.9, (u) => { auxiliar.rotation.x = Math.sin(u * Math.PI * 2) * 0.12; }) },
  { id: "tope", nombre: "Tope de profundidad", pos: () => V(frenteTope - 1.5, EJE_Y + 2.9, 1.2), local: true, txt: "Una varilla que <b>para la máquina a la profundidad que marcas</b>: la que pide el taco, y un poco más.", anim: async () => { const f0 = frenteTope; await m.animar(1.0, (u) => { frenteTope = f0 + Math.sin(u * Math.PI) * 2.5; tope.position.x = TOPE_X(frenteTope); }); } },
  { id: "bateria", nombre: "Batería", pos: V(1.3, 3.4, 3.4), local: true, txt: "Se quita para cambiar la broca o limpiar. <b>Con la batería puesta, la máquina parece apagada, pero no lo está</b>: un gatillo se aprieta sin querer y la broca gira de golpe: te puede herir la mano o dañar la pieza.", anim: async () => { await m.llevar(bateria, BAT_PUESTA.clone().add(V(9, 0, 0)), { dur: 0.5, arco: 0 }); await esperar(400); await m.llevar(bateria, BAT_PUESTA, { dur: 0.5, arco: 0 }); } },
];
async function partes() {
  hud.progreso(7, 0); m.mirar(DE_CERCA);
  ponerPuntos(PARTES);
  // sin botón de «siguiente»: la explicación se queda en pantalla y los demás «?» vuelven a salir para tocar el siguiente
  hud.paso(`Parte 1 de 7 · 0 de ${PARTES.length} piezas`, "Las partes del taladro", "Esto es una <b>simulación</b>: en el bootcamp no usas máquinas. Toca cada <b>?</b> para conocer la pieza.");
  for (;;) {
    const vistos = puntos.filter((p) => p.visto).length;
    if (vistos === PARTES.length) { await esperar(1600); break; }
    const t = await m.tocar(puntos.map((p) => ({ id: p.id, pos: () => posDe(p), r: 2.2, min: 40, p })));
    const p = t.p; sonidos.carta();
    for (const q of puntos) q.el.hidden = true; // mientras se explica, ningún punto tapa la pieza
    const antes = p.visto; if (!p.visto) { p.visto = true; p.el.className = "poi visto"; p.el.textContent = "✓"; }
    const n = puntos.filter((q) => q.visto).length;
    hud.paso(`Parte 1 de 7 · ${n} de ${PARTES.length} piezas`, p.nombre, p.txt + (n < PARTES.length ? " <br><small>Toca otro <b>?</b> cuando quieras.</small>" : ""));
    await p.anim();
    if (!antes) sonidos.bravo();
    for (const q of puntos) q.el.hidden = false;
  }
  // ¿Dónde está…? Los puntos vuelven a ser «?»
  const RETOS = [["selector", "¿Dónde eliges la percusión?"], ["bateria", "¿Qué quitas antes de cambiar la broca?"], ["tope", "¿Qué para la broca a la profundidad del taco?"], ["auxiliar", "¿Dónde va tu segunda mano?"], ["sentido", "¿Qué tocas para sacar una broca atascada?"]];
  for (const q of puntos) { q.visto = false; q.el.className = "poi"; q.el.textContent = "?"; }
  for (const [i, [id, pregunta]] of RETOS.entries()) {
    hud.paso(`Parte 1 de 7 · ¿Dónde está? ${i + 1} de ${RETOS.length}`, pregunta, "Toca su <b>?</b>.");
    for (;;) {
      const t = await m.tocar(puntos.map((p) => ({ id: p.id, pos: posDe(p), r: 2.2, min: 40, p })));
      if (t.id === id) { t.p.el.className = "poi visto"; t.p.el.textContent = "✓"; sonidos.bravo(); break; }
      hud.pista(`Eso es el ${PARTES.find((p) => p.id === t.id).nombre.toLowerCase()}.`);
    }
  }
  quitarPuntos();
  await hud.bravo("¡Lo conoces!", "Las partes del taladro");
}

// ---------- Parte 2 · Las cinco reglas de toda máquina ----------
const volarACamara = async (o) => { const p0 = o.position.clone(), p1 = p0.clone().lerp(m.camara.position, 0.85); o.traverse((q) => { q.castShadow = false; }); await m.animar(0.7, (u) => { o.position.lerpVectors(p0, p1, suave(u)); o.position.y += Math.sin(suave(u) * Math.PI) * 4; sombra(); }); o.visible = false; };
let bateriaFuera = false;
const BAJO = -6.0; // sin batería, el taladro se apoya en el pie
async function sacarBateria() { bateriaFuera = true; sonidos.clavija(); await m.llevar(bateria, BAT_PUESTA.clone().add(V(10, 0, 0)), { dur: 0.4, arco: 0 }); escena.attach(bateria); await Promise.all([m.llevar(bateria, V(-12, 3.2, -6) /* detrás del taladro, a la izquierda: lejos del estuche y los tacos y siempre a la vista */, { dur: 0.6, arco: 5 }), m.animar(0.6, (u) => { T.position.y = BAJO * suave(u); })]); sombra(); }
async function meterBateria() { await m.animar(0.4, (u) => { T.position.y = BAJO * (1 - suave(u)); }); T.position.y = 0; await m.llevar(bateria, BAT_PUESTA.clone().add(V(10, 0, 0)), { dur: 0.6, arco: 5 }); taladro.attach(bateria); await m.llevar(bateria, BAT_PUESTA, { dur: 0.35, arco: 0 }); sonidos.clavija(); bateriaFuera = false; sombra(); }
const sustoGatillo = async () => { sonidos.error(); await Promise.all([m.animar(0.5, (u) => { gatillo.position.x = 5.93 - Math.sin(u * Math.PI) * 0.6; }), m.animar(0.6, (u) => { porta.rotation.x += 0.5; })]); };
async function reglas() {
  hud.progreso(7, 1);
  // 1 · Revísala
  m.mirar(DE_CERCA);
  const REVISA = [{ id: "carcasa", pos: V(-1.5, 18.6, 2.6), local: true, ok: "Carcasa sana, sin grietas." }, { id: "accesorio", pos: V(12.2, EJE_Y, 2.0), local: true, ok: "Portabrocas y accesorio sanos." }, { id: "bateria", pos: V(1.3, 3.4, 3.4), local: true, ok: "Batería sana: ni golpeada, ni mojada, ni hinchada." }];
  ponerPuntos(REVISA);
  hud.paso("Parte 2 de 7 · Regla 1 de 5", "Revísala", "Antes de empezar, toca los tres <b>?</b>: carcasa, accesorio y batería. <b>Si algo falla, no se usa.</b>");
  while (puntos.some((p) => !p.visto)) {
    const t = await m.tocar(puntos.filter((p) => !p.visto).map((p) => ({ id: p.id, pos: () => posDe(p), r: 2.5, min: 40, p })));
    t.p.visto = true; t.p.el.className = "poi visto"; t.p.el.textContent = "✓"; sonidos.bravo(); hud.pista(t.p.ok, false, 2600);
  }
  quitarPuntos();
  // 2 · Batería fuera
  hud.paso("Parte 2 de 7 · Regla 2 de 5", "Batería fuera", "Vas a poner una broca. Toca lo que haces <b>primero</b>.");
  ponerPuntos([{ id: "portabrocas", pos: V(12.2, EJE_Y, 2.0), local: true }, { id: "bateria", pos: V(1.3, 3.4, 3.4), local: true }]);
  for (;;) {
    const t = await m.tocar(puntos.map((p) => ({ id: p.id, pos: () => posDe(p), r: 2.5, min: 40 })));
    if (t.id === "bateria") break;
    hud.pista("Con la batería puesta, la máquina parece apagada, pero no lo está: un gatillo se aprieta sin querer al cogerla y la broca gira de golpe: te puede herir la mano o dañar la pieza. Primero, la batería fuera."); await sustoGatillo();
  }
  quitarPuntos(); await sacarBateria();
  await hud.leer("Batería fuera (o clavija desenchufada) para cambiar la broca, el disco, la hoja o la punta, y para limpiarla. La máquina se prepara siempre desconectada.");
  // 3 · Protégete
  m.mirar(EPIV);
  hud.paso("Parte 2 de 7 · Regla 3 de 5", "Protégete", "Vas a taladrar ladrillo con <b>percusión</b>. Toca el EPI que te pones.");
  const quedan = new Set(["gafas", "tapones"]);
  while (quedan.size) {
    const t = await m.tocar(Object.entries(epi).filter(([k, o]) => o.visible).map(([k, o]) => ({ id: k, pos: o.position.clone().add(V(0, 1.5, 0)), r: 5, min: 44 })));
    if (t.id === "guantes") { hud.pista("Con el taladro, guantes no: si un guante se engancha en una broca que gira, la broca no suelta el guante, se lleva la mano. Guantes solo si nada de lo que gira puede engancharlos."); continue; }
    quedan.delete(t.id); sonidos.clavija(); await volarACamara(epi[t.id]);
    hud.pildora(quedan.size ? (t.id === "gafas" ? "Gafas puestas" : "Tapones puestos") : "Gafas y tapones puestos");
  }
  await hud.leer("Gafas siempre que algo gira o salta. Tapones con lo que hace ruido, puestos antes de empezar y todo el rato. Mangas ajustadas, nada colgando y fuera pulseras y cordones cerca de lo que gira.");
  // 4 · Pieza sujeta
  hud.pildora(null); m.mirar(SUJETA); ponerPieza("madera");
  for (const s of sargentos) s.position.y = 0, s.visible = false;
  // el sargento, tumbado en la mesa delante de la pieza y entero a la vista: la barra a lo largo de X y las bocas hacia quien mira
  const sargentoSuelto = sargento(0); sargentoSuelto.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0, 0, 1), V(1, 0, 0), V(0, 1, 0))); sargentoSuelto.position.set(-4, 0.8, 15.5); escena.add(sargentoSuelto);
  hud.paso("Parte 2 de 7 · Regla 4 de 5", "Pieza sujeta", "La pieza va <b>sujeta</b>, nunca en la otra mano. Toca lo que usas para sujetarla.");
  ponerPuntos([{ id: "mano", pos: V(CARA + 1, 22, 9), texto: "✋" }, { id: "sargento", pos: V(12, 2.2, 15.5) }]);
  for (;;) {
    const t = await m.tocar(puntos.map((p) => ({ id: p.id, pos: () => posDe(p), r: 3, min: 44 })));
    if (t.id === "sargento") break;
    hud.pista("Con la otra mano, no: si la broca se engancha, la pieza gira y te la llevas por delante. Sargento o tornillo de banco.");
  }
  quitarPuntos(); escena.remove(sargentoSuelto);
  for (const s of sargentos) { s.visible = true; const y = 18; s.position.y = y; await m.animar(0.35, (u) => { s.position.y = y * (1 - suave(u)); sombra(); }); sonidos.clavija(); }
  // 5 · Mira detrás
  hud.paso("Parte 2 de 7 · Regla 5 de 5", "Mira detrás", "Antes de taladrar o cortar una pared, piensa qué hay detrás: cables y tuberías. <b>Y nunca se trabaja en algo con tensión.</b> Lo practicas en la parte 5.");
  await hud.opciones([{ t: "Entendido" }]); hud.sinOpciones();
  await hud.bravo("¡Cinco reglas!", "Revísala · batería fuera · protégete · pieza sujeta · mira detrás");
}

// ---------- Parte 3 · Brocas y tacos ----------
const ENCARGOS = [
  { pieza: "ladrillo", t: "Un taco en ladrillo", broca: "widia", modo: "percusion", tope: true, txt: "Taco de 6 × 30 mm: su ficha pide broca de 6 y un agujero <b>algo más profundo que el taco</b>." },
  { pieza: "madera", t: "Un tornillo en madera", broca: "madera", modo: "taladro", tope: false, txt: "Agujero guía para un tornillo en un listón." },
  { pieza: "chapa", t: "Un agujero en chapa", broca: "metal", modo: "taladro", tope: false, txt: "Agujero en una chapa de acero, para pasar un tornillo." },
];
const MAL_BROCA = {
  ladrillo: { madera: "La broca de madera no corta ladrillo: se quema y no avanza. Ladrillo y hormigón, widia: la de la plaquita en la punta.", metal: "La de metal en ladrillo se quema enseguida. Para obra de fábrica, widia: la de la plaquita de metal duro." },
  madera: { widia: "La widia es para ladrillo y hormigón. En madera, la de punta centradora: no deja que la broca se escape.", metal: "Con la de metal entra, pero se escapa y astilla. En madera, la de punta centradora." },
  chapa: { widia: "La widia es para obra de fábrica: en metal no corta. Para chapa, la de acero rápido (HSS): punta afilada y sin plaquita.", madera: "La de madera en metal se rompe. Para chapa, la de acero rápido (HSS)." },
};
let brocaPuesta = null;
async function ponerBroca(b) {
 
  if (brocaPuesta && brocaPuesta !== b) await quitarBroca();
  brocaPuesta = b; escena.attach(b.obj);
  await m.llevar(b.obj, EN_T(V(17, EJE_Y - 0.4, 0)), { quat: new THREE.Quaternion(), dur: 0.45, arco: 4 });
  await m.llevar(b.obj, EN_T(V(11, EJE_Y - 0.4, 0)), { dur: 0.3, arco: 0 });
  porta.attach(b.obj); sonidos.clavija(); sombra();
}
async function quitarBroca() { const b = brocaPuesta; if (!b) return; brocaPuesta = null; escena.attach(b.obj); await m.llevar(b.obj, b.casa, { quat: new THREE.Quaternion(), dur: 0.45, arco: 4 }); sombra(); }
const polvo = new THREE.Group(); escena.add(polvo);
function soltarPolvo(p, color) { for (let i = 0; i < 3; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.12 + Math.random() * 0.12, 6, 4), new THREE.MeshStandardMaterial({ color, roughness: 1 })); s.position.copy(p); s.userData.v = V(-Math.random() * 6, Math.random() * 4, (Math.random() - 0.5) * 6); s.userData.vida = 0.8; polvo.add(s); } }
async function taladrar(prof, color, conPercusion) {
 
  // el taladro se acerca a la pieza, la broca gira, entra hasta el tope (si lo hay) y sale
  const hasta = CARA - PUNTA_BROCA, x0 = T.position.x;
  await m.animar(0.6, (u) => { T.position.x = x0 + hasta * suave(u); });
  sonidos.arranque?.();
  let t = 0; await m.animar(1.6, (u) => { T.position.x = hasta + prof * u; porta.rotation.x += 0.9; if (conPercusion) T.position.y = Math.sin(u * 160) * 0.06; if (Math.random() < 0.5) soltarPolvo(V(CARA - 0.2, EJE_Y, 0), color); if (++t % 6 === 0) sonidos.teclaMuda(); });
  const ag = new THREE.Mesh(new THREE.CircleGeometry(0.42, 24), new THREE.MeshStandardMaterial({ color: 0x1b1714, roughness: 1 })); ag.position.set(CARA - 0.02, EJE_Y, 0); ag.rotation.y = -Math.PI / 2; agujeros.add(ag);
  T.position.y = 0;
  await m.animar(0.6, (u) => { T.position.x = (hasta + prof) * (1 - suave(u)); porta.rotation.x += 0.4 * (1 - u); });
  T.position.x = 0;
}
// Poner la broca, en tres pasos: elegirla en el estuche (de cerca, para que se vea bien), meterla en el portabrocas
// (la cámara se pone casi de frente a la boca) y apretar el tambor.
const VISTA_ESTUCHE = (v) => ({ o: [estuche.position.x - 0.5, 1, estuche.position.z], d: [0, 1, 0.6], w: v ? 20 : 26, h: 15 });
const VISTA_BOCA = (v) => { const c = EN_T(V(PUNTA_PORTA + 4, EJE_Y, 0)); return { o: c.toArray(), d: [1, 0.3, 0.45], w: v ? 15 : 22, h: v ? 19 : 13 }; };
const centroBroca = (b) => b.obj.position.clone().add(V(6, 0.4, 0));
const anillo = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.12, 10, 40), new THREE.MeshBasicMaterial({ color: 0xedcd45, transparent: true, opacity: 0.9 }));
anillo.rotation.y = Math.PI / 2; anillo.visible = false; escena.add(anillo);
// Brillos amarillos que laten sobre la pieza que hay que tocar (copias por dentro, algo más gruesas). El material late en alFotograma.
const MAT_HALO = new THREE.MeshBasicMaterial({ color: 0xedcd45, side: THREE.BackSide, transparent: true, opacity: 0.8, depthWrite: false });
const halos = {}, MAT_HALO_OK = new THREE.MeshBasicMaterial({ color: 0x33c46a, side: THREE.BackSide, transparent: true, opacity: 0.85, depthWrite: false });
{
  const aro = selector.children[0], hs = new THREE.Mesh(aro.geometry, MAT_HALO); hs.rotation.copy(aro.rotation); hs.scale.set(1.16, 2.6, 1.16); selector.add(hs); halos.selector = hs;
  const ht = new THREE.Mesh(tope.geometry, MAT_HALO); ht.scale.set(2.6, 1.02, 2.6); tope.add(ht); halos.tope = ht;
  const hb = new THREE.Mesh(bateria.geometry, MAT_HALO); hb.scale.setScalar(1.07); bateria.add(hb); halos.bateria = hb;
  for (const h of Object.values(halos)) { h.visible = false; h.castShadow = false; }
}
// la cota del tope: una línea entre el extremo del tope y la punta de la broca, con la distancia en grande encima
const cota = new THREE.Group(); T.add(cota); cota.visible = false;
const lineaCota = new THREE.Mesh(new THREE.BoxGeometry(1, 0.12, 0.12), new THREE.MeshBasicMaterial({ color: 0xedcd45 }));
const marcasCota = [0, 1].map(() => { const t = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.4, 0.12), new THREE.MeshBasicMaterial({ color: 0xedcd45 })); cota.add(t); return t; });
const [lienzoCota, ctxCota] = lienzo(256, 128), texCota = texturaDe(lienzoCota);
const numeroCota = new THREE.Sprite(new THREE.SpriteMaterial({ map: texCota, depthTest: false, transparent: true })); numeroCota.scale.set(6, 3, 1); numeroCota.renderOrder = 5;
cota.add(lineaCota, numeroCota);
function ponerCota() {
  const y = EJE_Y + 4.6, a = frenteTope, b = PUNTA_BROCA, d = profundidad();
  lineaCota.position.set((a + b) / 2, y, 0.9); lineaCota.scale.x = Math.max(0.05, b - a);
  marcasCota[0].position.set(a, y, 0.9); marcasCota[1].position.set(b, y, 0.9); numeroCota.position.set((a + b) / 2, y + 2.2, 0.9);
  const ok = d >= 3.2 && d <= 4.2; ctxCota.clearRect(0, 0, 256, 128);
  // en verde cuando la distancia es buena: la línea, sus marcas y el brillo del tope
  const color = ok ? 0x33c46a : 0xedcd45; lineaCota.material.color.setHex(color); for (const t of marcasCota) t.material.color.setHex(color);
  if (halos.tope) halos.tope.material = ok ? MAT_HALO_OK : MAT_HALO;
  ctxCota.fillStyle = ok ? "#33c46a" : "#edcd45"; ctxCota.beginPath(); ctxCota.roundRect(8, 14, 240, 100, 30); ctxCota.fill();
  ctxCota.fillStyle = "#06122a"; ctxCota.font = "800 70px Manrope, sans-serif"; ctxCota.textAlign = "center"; ctxCota.textBaseline = "middle"; ctxCota.fillText(`${d.toFixed(1).replace(".", ",")} cm`, 128, 66);
  texCota.needsUpdate = true;
}
// contorno amarillo que late alrededor de una broca: una copia por dentro (cara trasera), algo más gruesa
const pulsan = new Set(); // mallas cuya opacidad late (ver alFotograma)
function contorno(b) {
  if (b.halo) return b.halo;
  const h = b.obj.clone(true), matH = new THREE.MeshBasicMaterial({ color: 0xedcd45, side: THREE.BackSide, transparent: true, opacity: 0.8, depthWrite: false });
  h.traverse((o) => { if (o.isMesh) { o.material = matH; o.castShadow = false; } });
  h.position.set(-0.15 * 0, 0.4 - 0.4 * 1.9, 0); h.scale.set(1.03, 1.9, 1.9); // engorda alrededor del eje de la broca (y = 0,4)
  h.visible = false; b.obj.add(h); b.halo = h; h.userData.mat = matH; return h;
}
async function llevarBrocaABoca(b, avisar = () => {}) {
  // la broca sigue al dedo (o al ratón) en un plano vertical justo delante del portabrocas; se suelta en la boca
  const el = m.renderer.domElement, rayo = new THREE.Raycaster(), ndc = new THREE.Vector2(), boca = EN_T(V(PUNTA_PORTA, EJE_Y, 0));
  const X = boca.x + 1.2, plano = new THREE.Plane(V(1, 0, 0), -X), pt = V(0, 0, 0);
  anillo.position.copy(boca).add(V(0.15, 0, 0)); m.sinOrbita = true;
  // dos pasos: primero late la broca (cógela); al cogerla, deja de latir y late la boca del portabrocas (llévala ahí)
  const halo = contorno(b), fase = (cogerla) => { halo.visible = cogerla; anillo.visible = !cogerla; if (cogerla) { pulsan.add(halo.userData.mat); pulsan.delete(anillo.material); } else { pulsan.delete(halo.userData.mat); pulsan.add(anillo.material); } avisar(cogerla); };
  fase(true);
  const colocar = (y, z) => b.obj.position.set(X, y - 0.4, z);
  return new Promise((ok) => {
    let cogida = false;
    const aPlano = (e) => { ndc.set((e.clientX / m.ancho) * 2 - 1, -((e.clientY - (e.pointerType === "touch" ? 40 : 0)) / m.alto) * 2 + 1); rayo.setFromCamera(ndc, m.camara); return rayo.ray.intersectPlane(plano, pt) ? pt : null; };
    const dentro = (p) => Math.hypot(p.y - boca.y, p.z - boca.z) < 2.2;
    // se coge tocando cerca de la broca, en pantalla (es fina: el margen es generoso)
    const cerca = (e) => { const c = m.aPantalla(b.obj.getWorldPosition(V(0, 0, 0)).add(V(6, 0.4, 0))), a0 = m.aPantalla(b.obj.getWorldPosition(V(0, 0, 0)).add(V(0, 0.4, 0))), a1 = m.aPantalla(b.obj.getWorldPosition(V(0, 0, 0)).add(V(12, 0.4, 0)));
      const vx = a1.x - a0.x, vy = a1.y - a0.y, t = THREE.MathUtils.clamp(((e.clientX - a0.x) * vx + (e.clientY - a0.y) * vy) / (vx * vx + vy * vy || 1), 0, 1);
      return Math.hypot(e.clientX - (a0.x + vx * t), e.clientY - (a0.y + vy * t)) < 46 || Math.hypot(e.clientX - c.x, e.clientY - c.y) < 60; };
    const baja = (e) => { if (cerca(e)) { cogida = true; fase(false); } };
    const mueve = (e) => { if (!cogida) return; const p = aPlano(e); if (p) colocar(p.y, p.z); };
    const sube = (e) => { if (!cogida) return; cogida = false; const p = aPlano(e); if (p && dentro(p)) { fin(); ok(); } else fase(true); };
    const fin = () => { el.removeEventListener("pointerdown", baja); el.removeEventListener("pointermove", mueve); window.removeEventListener("pointerup", sube); anillo.visible = false; halo.visible = false; pulsan.clear(); m.sinOrbita = false; };
    el.addEventListener("pointerdown", baja); el.addEventListener("pointermove", mueve); window.addEventListener("pointerup", sube);
  });
}
async function colocarBroca(cabecera, e) {
  m.mirar(VISTA_ESTUCHE); hud.pildora(null);
  hud.paso(cabecera, "Elige la broca", `${e.txt} Toca la <b>broca</b> que corresponde al material: ${PIEZAS[e.pieza].nombre.toLowerCase()}.`);
  let b;
  for (;;) {
    const t = await m.tocar(BROCAS.map((q) => ({ id: q.id, pos: () => centroBroca(q), r: 3.2, min: 52, q })));
    if (t.id === e.broca) { b = t.q; break; }
    hud.pista(MAL_BROCA[e.pieza][t.id]);
  }
  sonidos.carta(); hud.pildora(`${b.nombre}: ${b.nota}`);
  // de cara a la boca del portabrocas, con la broca al lado, lista para llevarla
  m.mirar(VISTA_BOCA); verPieza(false); escena.attach(b.obj); // la pieza taparía la boca del portabrocas
  await m.llevar(b.obj, EN_T(V(PUNTA_PORTA + 1.2, EJE_Y - 0.4 - 3.5, 4.5)), { quat: new THREE.Quaternion(), dur: 0.6, arco: 6 });
  await llevarBrocaABoca(b, (cogerla) => hud.paso(cabecera, "Mete la broca", cogerla ? "<b>Coge la broca</b>: la que brilla en amarillo. Arrástrala con el dedo o el ratón." : "Ahora llévala a la <b>boca del portabrocas</b>, el aro amarillo, y suéltala ahí."));
  await m.llevar(b.obj, EN_T(V(PUNTA_PORTA + 1.2, EJE_Y - 0.4, 0)), { dur: 0.15, arco: 0 });
  await m.llevar(b.obj, EN_T(V(11, EJE_Y - 0.4, 0)), { dur: 0.35, arco: 0 });
  brocaPuesta = b; porta.attach(b.obj); sonidos.clavija();
  hud.paso(cabecera, "Aprieta el portabrocas", "Toca el <b>tambor</b> del portabrocas para apretarlo: si la broca queda floja, se sale o baila.");
  ponerPuntos([{ id: "tambor", pos: V(12.3, EJE_Y + 1.9, 0.9), local: true }]);
  await m.tocar([{ id: "tambor", pos: () => EN_T(V(12.3, EJE_Y + 1.6, 0.9)), r: 3, min: 52 }]); quitarPuntos();
  let tic = 0; await m.animar(1.1, (u) => { porta.rotation.x = u * Math.PI * 3; const n = Math.floor(u * 9); if (n !== tic) { tic = n; sonidos.tecla(); } });
  sonidos.clavija(); hud.pildora("Broca apretada"); await esperar(500); verPieza(true);
}
// Sacar la broca: lo mismo que ponerla, al revés. De frente al portabrocas, se afloja el tambor y se saca la broca.
async function sacarBrocaGuiada(cabecera) {
  const b = brocaPuesta; if (!b) return;
  m.mirar(VISTA_BOCA); verPieza(false); hud.pildora(null);
  hud.paso(cabecera, "Afloja el portabrocas", "Para cambiar la broca, toca el <b>tambor</b> del portabrocas para aflojarlo.");
  ponerPuntos([{ id: "tambor", pos: V(12.3, EJE_Y + 1.9, 0.9), local: true }]);
  await m.tocar([{ id: "tambor", pos: () => EN_T(V(12.3, EJE_Y + 1.6, 0.9)), r: 3, min: 52 }]); quitarPuntos();
  const r0 = porta.rotation.x; let tic = 0; await m.animar(1.0, (u) => { porta.rotation.x = r0 - u * Math.PI * 3; const n = Math.floor(u * 8); if (n !== tic) { tic = n; sonidos.tecla(); } });
  hud.paso(cabecera, "Saca la broca", "Ya está floja: <b>toca la broca</b> (brilla en amarillo) para sacarla y guardarla en su estuche.");
  const halo = contorno(b); halo.visible = true; pulsan.add(halo.userData.mat);
  await m.tocar([{ id: "broca", pos: () => b.obj.getWorldPosition(V(0, 0, 0)).add(V(7, 0.4, 0)), r: 4, min: 56 }]);
  halo.visible = false; pulsan.delete(halo.userData.mat);
  brocaPuesta = null; escena.attach(b.obj);
  await m.llevar(b.obj, b.obj.position.clone().add(V(4, 0, 0)), { dur: 0.35, arco: 0 }); sonidos.carta();
  await m.llevar(b.obj, b.casa, { quat: new THREE.Quaternion(), dur: 0.6, arco: 6 }); verPieza(true);
}
async function brocasYTacos() {
  hud.progreso(7, 2); m.mirar(GENERAL);
  for (const [i, e] of ENCARGOS.entries()) {
    agujeros.clear(); ponerPieza(e.pieza);
    const cabecera = `Parte 3 de 7 · Encargo ${i + 1} de ${ENCARGOS.length}`;
    // del encargo anterior: lo primero, batería fuera, y la broca vuelve a su estuche
    if (!bateriaFuera) {
      hud.paso(cabecera, e.t, "Vas a cambiar la broca. ¿Qué haces primero? Toca lo que corresponde.");
      ponerPuntos([{ id: "bateria", pos: V(1.3, 3.4, 3.4), local: true }, { id: "portabrocas", pos: V(12.2, EJE_Y, 2.0), local: true }]);
      for (;;) { const t = await m.tocar(puntos.map((p) => ({ id: p.id, pos: () => posDe(p), r: 2.5, min: 40 }))); if (t.id === "bateria") break; hud.pista("Primero, la batería fuera: para cambiar cualquier accesorio, la máquina desconectada."); await sustoGatillo(); }
      quitarPuntos(); await sacarBateria(); await sacarBrocaGuiada(cabecera);
    }
    await colocarBroca(cabecera, e);
    m.mirar(VMODO);
    // 1 · el modo: brilla el selector; se toca hasta el modo y se confirma
    hud.paso(cabecera, "Elige el modo", `${e.txt} Toca el <b>selector</b> (brilla en amarillo) hasta el modo que toca y pulsa «Este modo».`);
    halos.selector.visible = true; hud.pildora(`Modo: ${MODOS[modo].nombre}`);
    ponerPuntos([{ id: "selector", pos: V(7.75, EJE_Y + 3.4, 1.2), local: true, texto: "👆" }]); // un punto que late encima del selector
    for (;;) {
      const r = await Promise.race([m.tocar([{ id: "selector", pos: () => EN_T(V(7.75, EJE_Y + 2.4, 0.8)), r: 3.2, min: 46 }]), hud.opciones([{ t: "Este modo", id: "ok" }], { conToque: false })]);
      m.sinToque(); hud.sinOpciones();
      if (r.id === "selector") { await ponerModo((modo + 1) % MODOS.length); hud.pildora(`Modo: ${MODOS[modo].nombre}`); continue; }
      const malo = MODOS[modo].id;
      if (malo === e.modo) break;
      hud.pista(e.modo === "percusion"
        ? `Pon el modo percusión: la broca golpea mientras gira y así entra en el ladrillo. ${malo === "taladro" ? "Si pones el modo taladro, no avanza y quemas la broca." : "Si pones el modo atornillar, el embrague salta y no haces el agujero."}`
        : `Pon el modo taladro, rotación sola. ${malo === "percusion" ? (e.pieza === "madera" ? "Si pones percusión en madera, la astillas y el agujero sale roto." : "Si pones percusión en metal, rompes la broca.") : "Si pones el modo atornillar, el embrague salta y no haces el agujero."}`);
    }
    halos.selector.visible = false; quitarPuntos(); sonidos.bravo();
    // 2 · el tope (solo con taco): brilla la varilla y se ve la distancia, en grande, entre el tope y la punta de la broca
    if (e.tope) {
      hud.paso(cabecera, "Ajusta el tope", "Arrastra el <b>tope</b> (brilla en amarillo). Lo que queda entre el tope y la punta de la broca es lo que entra en la pared: el taco mide <b>3 cm</b>, así que algo más. Pulsa «Listo».");
      m.mirar(VTOPE); halos.tope.visible = true; cota.visible = true; ponerCota(); hud.pildora(null);
      const yTope = tope.position.y, zTope = tope.position.z;
      for (;;) {
        asaTope.position.copy(tope.getWorldPosition(V(0, 0, 0)));
        const r = await Promise.race([
          m.arrastrar([{ id: "tope", obj: asaTope, r: 4 }], { plano: EJE_Y + T.position.y - 3, alto: EJE_Y + T.position.y - 4, alMover: (pp) => { frenteTope = THREE.MathUtils.clamp(pp.x - T.position.x + 7, 15.5, 22.5); tope.position.set(TOPE_X(frenteTope), yTope, zTope); ponerCota(); } }),
          hud.opciones([{ t: "Listo", id: "ok" }], { conToque: false }),
        ]);
        m.sinArrastre(); hud.sinOpciones(); tope.position.set(TOPE_X(frenteTope), yTope, zTope); ponerCota();
        if (r.id === "tope") continue;
        const d = profundidad();
        if (d >= 3.2 && d <= 4.2) break;
        hud.pista(d < 3.2 ? "Algo más profundo que el taco: si el agujero es corto, el polvo del fondo deja el taco asomando. Aleja el tope de la punta." : "Demasiado profundo: algo más que el taco (3 cm), no el doble. Acerca el tope a la punta.");
      }
      halos.tope.visible = false; halos.tope.material = MAT_HALO; cota.visible = false; sonidos.bravo();
    }
    // 3 · la batería, lo último
    hud.paso(cabecera, "Pon la batería", "Todo preparado con la máquina desconectada. Lo último, la <b>batería</b>: tócala (brilla en amarillo).");
    m.mirar(CON_BATERIA); halos.bateria.visible = true;
    await m.tocar([{ id: "bateria", pos: () => bateria.getWorldPosition(V(0, 0, 0)).add(V(0, 1, 2)), r: 5, min: 50 }]);
    halos.bateria.visible = false; await meterBateria();
    hud.pildora(null); m.mirar(AGUJERO); // en diagonal desde que empieza a taladrar
    hud.paso(cabecera, e.t, "Simulado: así lo hace el maestro, en un <b>tablero sujeto con sargentos</b>.");
    await taladrar(e.tope ? profundidad() : 2.2, e.pieza === "ladrillo" ? 0xb5523a : e.pieza === "madera" ? 0xd8b07a : 0xbfc4ca, e.modo === "percusion");
    await esperar(500);
    if (e.pieza === "ladrillo") {
      const t = tacos.find((q) => q.visible && q.parent === escena && q !== tacoUsado); if (t) { tacoUsado = t; escena.attach(t); await m.llevar(t, V(CARA - 4, EJE_Y - 0.46, 0), { quat: new THREE.Quaternion(), dur: 0.6, arco: 6 }); await m.llevar(t, V(CARA - 0.05, EJE_Y - 0.46, 0), { dur: 0.4, arco: 0 }); sonidos.clavija(); }
      await hud.leer("El taco, a ras: el agujero algo más profundo que el taco y limpio de polvo antes de meterlo. Si el taco asoma, el agujero era corto o tenía polvo.");
    } else await hud.leer(e.pieza === "madera" ? "Madera: broca de punta centradora y rotación sola. Sin percusión." : "Chapa: broca de acero rápido (HSS) y rotación sola. La percusión rompe la broca en el metal.");
    m.mirar(GENERAL);
  }
  await hud.bravo("¡Cada material, su broca!", "Y percusión solo en obra de fábrica");
}

// ---------- Parte 4 · En casa, no ----------
const casa = new THREE.Group(); casa.position.set(6, 0, -70); escena.add(casa);
{
  const pared = H.caja(120, 80, 2, H.mat(0xe9e2d4, { roughness: 0.95 }), 0, 30, 0, 0.2);
  const marco = H.caja(26, 20, 1.2, H.mat(0x6b4a2b, { roughness: 0.7 }), -22, 38, 1.4, 0.3), lamina = H.caja(22, 16, 0.3, H.mat(0x7fa6c9, { roughness: 0.8 }), -22, 38, 2.1, 0.1);
  const enchufe = H.caja(8, 8, 1.2, H.brillo(0xf4f4f2), 24, 8, 1.4, 0.6), cartel = rotulo(44, 6, (c, W, Hh) => { c.fillStyle = "#06122a"; c.font = `800 ${Hh * 0.55}px Manrope, sans-serif`; c.fillText("PARED DE TU CASA", W / 2, Hh / 2); }, { px: 30 });
  cartel.position.set(0, 64, 1.6); casa.add(pared, marco, lamina, enchufe, cartel); sombras(casa);
}
const tachado = new THREE.Group(); tachado.position.set(0, 30, 2.5); casa.add(tachado); tachado.visible = false;
for (const s of [1, -1]) { const b = new THREE.Mesh(new THREE.BoxGeometry(90, 6, 0.5), new THREE.MeshBasicMaterial({ color: 0xe7566d })); b.rotation.z = s * 0.6; tachado.add(b); }
const CASA = (v) => ({ o: [6, 30, -70], d: [0, 0.05, 1], w: v ? 90 : 130, h: v ? 120 : 76 });
async function enCasa() {
  hud.progreso(7, 3); casa.visible = true; verPieza(false); m.mirar(CASA);
  hud.paso("Parte 4 de 7 · En casa", "Esto es una simulación", "Tu HomeKit no trae taladro y en el bootcamp <b>no usas máquinas</b>. ¿Qué haces en casa?");
  await hud.opciones([
    { t: "Practico en la pared de mi casa, que tengo taladro", id: "pared" },
    { t: "En casa, solo replanteo: medir, marcar y nivelar. Taladrar de verdad, en un tablero sujeto con sargentos", id: "ok" },
  ], { columnas: 1, valida: (o) => { if (o.id === "ok") return true; tachado.visible = true; tachado.scale.setScalar(0.01); m.animar(0.3, (u) => tachado.scale.setScalar(Math.max(0.01, u))); hud.pista("Aunque tengas taladro, las paredes y los techos de tu casa no se taladran: detrás hay una instalación que no es material de prácticas."); return false; } });
  hud.sinOpciones(); tachado.visible = true; tachado.scale.setScalar(1);
  await hud.leer("Lo que haces en casa es lo que va antes del gatillo, que es justo donde fallan los aprendices: la ficha de la máquina y el replanteo. El taladro de verdad se practica en un tablero de práctica sujeto con sargentos, con tu maestro, nunca en la pared de una vivienda.");
  await hud.bravo("¡Entendido!", "Las paredes de casa no son material de prácticas");
  tachado.visible = false; casa.visible = false; verPieza(true);
}

// ---------- Parte 5 · Mira detrás (la pared de una obra) ----------
// Tamaño real (cm) dentro del grupo, que se encoge a una cuarta parte. Recorridos según la ITC-BT-21 (2.1 y 2.3).
const OBRA = new THREE.Group(), K = 0.25, OBX = 260, OBZ = -30; OBRA.position.set(OBX, 0, OBZ); OBRA.scale.setScalar(K); escena.add(OBRA);
const TUBOS = [[[20, 215], [280, 215]], [[280, 215], [280, 30]], [[150, 215], [150, 110]], [[150, 110], [150, 30]], [[40, 30], [150, 30]]];
const MARCAS = [
  { id: "A", p: [150, 165], mal: "En la vertical de un interruptor: lo normal es que el tubo baje justo por ahí." },
  { id: "B", p: [95, 30], mal: "En la horizontal de los enchufes, cerca del suelo: por ahí suele ir el tubo que los une." },
  { id: "C", p: [215, 215], mal: "A menos de 50 cm del techo y en horizontal: es la franja donde se recomienda llevar los tubos." },
  { id: "D", p: [280, 140], mal: "A 20 cm de la esquina, en vertical: es donde se recomienda bajar los tubos." },
  { id: "E", p: [215, 135], ok: true },
];
const [lienzoPared, ctxPared] = lienzo(900, 750), texPared = texturaDe(lienzoPared);
const revelado = []; // puntos de los tubos, cada 5 cm, que el detector ya ha descubierto
for (const [[x0, y0], [x1, y1]] of TUBOS) { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 5)); for (let i = 0; i <= n; i++) revelado.push({ x: x0 + (x1 - x0) * i / n, y: y0 + (y1 - y0) * i / n, visto: false }); }
function pintarPared(todo = false) {
  const c = ctxPared, s = 3; c.fillStyle = "#d9d3c7"; c.fillRect(0, 0, 900, 750);
  for (let i = 0; i < 2500; i++) { c.fillStyle = `rgba(${Math.random() < 0.5 ? "255,255,255" : "90,80,70"},0.05)`; c.fillRect(Math.random() * 900, Math.random() * 750, 3, 3); }
  c.lineCap = "round";
  for (const p of revelado) if (p.visto || todo) { c.fillStyle = "rgba(231,86,109,0.85)"; c.beginPath(); c.arc(p.x * s, (250 - p.y) * s, 7, 0, 7); c.fill(); }
  texPared.needsUpdate = true;
}
{
  const pared = new THREE.Mesh(new THREE.BoxGeometry(300, 250, 8), [H.mat(0xbdb6aa), H.mat(0xbdb6aa), H.mat(0xbdb6aa), H.mat(0xbdb6aa), new THREE.MeshStandardMaterial({ map: texPared, roughness: 0.95 }), H.mat(0xbdb6aa)]);
  pared.position.set(150, 125, -4);
  const suelo = H.caja(340, 4, 120, H.mat(0x9a8f80, { roughness: 0.9 }), 150, -2, 50, 0.5);
  const ventana = H.grupo(H.caja(80, 75, 3, H.mat(0xf2f2f0), 70, 157, 1.5, 1), H.caja(70, 65, 1, new THREE.MeshPhysicalMaterial({ color: 0x9fc3dd, roughness: 0.1, transmission: 0, metalness: 0.1 }), 70, 157, 3.2, 0.2));
  const mec = (x, y, tipo) => { const g = H.grupo(H.caja(8.5, 8.5, 1.4, H.brillo(0xf4f4f2), x, y, 0.7, 0.8)); if (tipo === "enchufe") g.add(H.cil(2.6, 2.6, 0.4, H.mat(0xe2e2df), x, y, 1.5, "z", 24)); else g.add(H.caja(5, 6, 0.6, H.brillo(0xffffff), x, y, 1.6, 0.4)); return g; };
  OBRA.add(pared, suelo, ventana, mec(40, 30, "enchufe"), mec(150, 30, "enchufe"), mec(280, 30, "enchufe"), mec(150, 110, "interruptor"), H.caja(9, 9, 1.0, H.mat(0xe6e1d6), 150, 215, 0.5, 0.4));
  const cartel = rotulo(120, 14, (c, W, Hh) => { c.fillStyle = "#06122a"; c.font = `800 ${Hh * 0.6}px Manrope, sans-serif`; c.fillText("PARED DE UNA OBRA", W / 2, Hh / 2); }, { px: 8 }); cartel.position.set(150, 238, 0.6); OBRA.add(cartel);
  sombras(OBRA, false, true); pintarPared();
}
const marcasObj = MARCAS.map((mk) => { const g = H.grupo(); for (const s of [1, -1]) { const b = H.caja(9, 1.6, 0.4, H.mat(0x1b1d22), 0, 0, 0, 0.2); b.rotation.z = s * 0.785; g.add(b); } g.position.set(mk.p[0], mk.p[1], 0.4); OBRA.add(g); return g; });
const detector = H.grupo(H.caja(12, 22, 4, H.brillo(0xf2c21b), 0, 0, 2, 1.2), H.caja(8, 6, 0.4, H.mat(0x1f3324, { roughness: 0.3 }), 0, 5, 4.1, 0.4));
const pantallaDet = detector.children[1]; detector.position.set(250, 70, 0); OBRA.add(sombras(detector));
const cotas = new THREE.Group(); OBRA.add(cotas); cotas.visible = false;
{
  const cota = (x, y, w, h, texto, tx, ty) => { const l = H.caja(w, h, 0.4, H.mat(0x2a6fdb), x, y, 1.0, 0.1); const t = rotulo(30, 12, (c, W, Hh) => { c.fillStyle = "#2a6fdb"; c.font = `800 ${Hh * 0.7}px Manrope, sans-serif`; c.fillText(texto, W / 2, Hh / 2); }, { px: 8 }); t.position.set(tx, ty, 1.2); cotas.add(l, t); };
  cota(60, 232.5, 1.2, 35, "≤ 50 cm", 60, 225); cota(290, 120, 20, 1.2, "≤ 20 cm", 290, 128); cota(20, 15, 1.2, 30, "≤ 50 cm", 22, 52);
}
const VOBRA = (v) => ({ o: [OBX + 150 * K, 125 * K, OBZ], d: [0, 0.04, 1], w: v ? 300 * K + 4 : 300 * K + 30, h: v ? 300 * K : 250 * K + 6 });
async function pasarDetector() {
  // el detector sigue al dedo o al ratón sobre la pared; donde pasa, aparecen los tubos que hay detrás
  const lienzoEl = m.renderer.domElement, rayo = new THREE.Raycaster(), ndc = new THREE.Vector2(), plano = new THREE.Plane(V(0, 0, 1), -OBZ - 0.5), pt = V(0, 0, 0);
  let abajo = false, pitido = 0; m.sinOrbita = true;
  return new Promise((ok) => {
    const mover = (e) => {
      if (e.pointerType !== "mouse" && !abajo) return;
      ndc.set((e.clientX / m.ancho) * 2 - 1, -((e.clientY - (e.pointerType === "touch" ? 50 : 0)) / m.alto) * 2 + 1); rayo.setFromCamera(ndc, m.camara);
      if (!rayo.ray.intersectPlane(plano, pt)) return;
      const lx = THREE.MathUtils.clamp((pt.x - OBX) / K, 10, 290), ly = THREE.MathUtils.clamp(pt.y / K, 15, 240);
      detector.position.set(lx, ly, 0);
      let hay = false, nuevos = 0; for (const p of revelado) if (Math.hypot(p.x - lx, p.y - ly) < 13) { hay = true; if (!p.visto) { p.visto = true; nuevos++; } }
      pantallaDet.material.color.set(hay ? 0xe7566d : 0x1f3324); pantallaDet.material.emissive?.set(hay ? 0x551018 : 0x000000);
      if (hay && performance.now() - pitido > 260) { pitido = performance.now(); sonidos.tecla(); }
      if (nuevos) pintarPared();
      const hecho = revelado.filter((p) => p.visto).length / revelado.length;
      hud.pildora(`Pared revisada: ${Math.round(hecho * 100)} %`);
      if (hecho >= 0.4) { fin(); ok(); }
    };
    const baja = (e) => { abajo = true; mover(e); }, sube = () => { abajo = false; };
    const fin = () => { m.sinOrbita = false; lienzoEl.removeEventListener("pointermove", mover); lienzoEl.removeEventListener("pointerdown", baja); window.removeEventListener("pointerup", sube); };
    lienzoEl.addEventListener("pointermove", mover); lienzoEl.addEventListener("pointerdown", baja); window.addEventListener("pointerup", sube);
  });
}
async function miraDetras() {
  hud.progreso(7, 4); OBRA.visible = true; m.mirar(VOBRA);
  for (const p of revelado) p.visto = false; pintarPared(); cotas.visible = false;
  hud.paso("Parte 5 de 7 · Mira detrás", "Pasa el detector", "En obra hay que fijar una canaleta en esta pared. Antes del primer agujero, <b>pasa el detector</b>: arrástralo por la pared. Donde pita, hay un tubo detrás.");
  await pasarDetector();
  hud.pildora(null); pintarPared(true); cotas.visible = true; sonidos.bravo();
  await hud.leer("Así suelen ir los tubos empotrados: en líneas verticales y horizontales. Se recomienda llevar los horizontales a 50 cm como máximo del suelo o del techo y los verticales a no más de 20 cm de las esquinas. Por eso, en la vertical y en la horizontal de un enchufe o un interruptor es fácil que haya un tubo.");
  hud.paso("Parte 5 de 7 · Mira detrás", "¿Dónde taladras?", "Toca la <b>cruz</b> donde harías el agujero.");
  for (;;) {
    const t = await m.tocar(MARCAS.map((mk, i) => ({ id: mk.id, pos: OBRA.localToWorld(V(mk.p[0], mk.p[1], 0)), r: 5, min: 40, mk })));
    if (t.mk.ok) break;
    hud.pista(t.mk.mal);
  }
  sonidos.bravo();
  await hud.leer("Fuera de las líneas de los mecanismos y lejos de las franjas de techo, suelo y esquinas. Ojo: es una recomendación, no una garantía. En una obra antigua los tubos pueden ir por cualquier sitio: el detector se pasa siempre, y además se pregunta y se mira el plano.");
  await hud.bravo("¡Has mirado detrás!", "El agujero se decide antes del gatillo");
  OBRA.visible = false;
}

// ---------- Parte 6 · Durante el taladro: el operario lo sujeta con las dos manos ----------
// El operario (avatar sin guantes y con manga larga) está de pie al final de un banco corto, mirando hacia la pieza (+X).
// La mano derecha en el mango, la izquierda en la empuñadura auxiliar (montada a su izquierda, hacia -Z).
const operario = crearOperario(m, { pos: [-33, -6], giro: 0, suelo: -100, gafas: H.gafasCara() });
operario.persona.visible = false;
const MANGO = { centro: () => EN_T(V(3.05, 10.8, 0)), eje: () => V(0.22, 1, 0).applyQuaternion(T.quaternion), dedos: () => V(1, 0, 0).applyQuaternion(T.quaternion), radio: 1.5, atras: 5.6, bajo: 0.6 };
const AUX = { centro: () => auxiliar.localToWorld(V(0, -2.6, 6.0)), eje: () => V(0, 0.43, -0.9).multiply(V(1, 1, auxiliar.scale.z)).applyQuaternion(T.quaternion).normalize() /* hacia el taladro: el índice, junto a la abrazadera */, dedos: () => V(1, 0, 0).applyQuaternion(T.quaternion), radio: 1.2, atras: 5.6, bajo: 0.6 };
const DURANTE = (v) => ({ o: [2, 17, -2], d: [0.2, 0.7, 0.68], w: v ? 60 : 84, h: v ? 80 : 48 });
function escenaDurante(si) {
  operario.persona.visible = si; banco.tapete.visible = !si;
  banco.mesa.scale.set(si ? 0.22 : 1, 1, si ? 0.3 : 1); banco.mesa.position.x = si ? -14 + 260 * 0.22 : 0;
  auxiliar.scale.z = si ? -1 : 1; estuche.visible = !si; for (const b of BROCAS) if (b !== brocaPuesta) b.obj.visible = !si; for (const t of tacos) t.visible = !si;
  for (const o of Object.values(epi)) if (si) o.visible = false;
  sombra();
}
async function arrastrarAngulo(inicial) {
  // se arrastra a izquierda y derecha (ratón o dedo) para girar el taladro hasta que quede perpendicular a la pieza
  const el = m.renderer.domElement; let x0 = null, a = inicial; m.sinOrbita = true;
  const pinta = () => { T.rotation.y = a; const grados = Math.round(90 - Math.abs(a) * 180 / Math.PI); hud.pildora(`Ángulo con la pieza: ${grados}°`, grados < 88); };
  pinta();
  return new Promise((ok) => {
    const baja = (e) => { x0 = e.clientX; }, sube = () => { x0 = null; if (Math.abs(a) < 0.035) { fin(); a = 0; T.rotation.y = 0; hud.pildora("Perpendicular: 90°"); ok(); } };
    const mueve = (e) => { if (x0 === null) return; a = THREE.MathUtils.clamp(a + (e.clientX - x0) * 0.004, -0.5, 0.5); x0 = e.clientX; pinta(); };
    const fin = () => { m.sinOrbita = false; el.removeEventListener("pointerdown", baja); el.removeEventListener("pointermove", mueve); window.removeEventListener("pointerup", sube); };
    el.addEventListener("pointerdown", baja); el.addEventListener("pointermove", mueve); window.addEventListener("pointerup", sube);
  });
}
async function durante() {
  hud.progreso(7, 5);
  if (bateriaFuera) await meterBateria();
  // en ladrillo, la broca de widia (si quedaba otra del encargo anterior, se cambia sin enseñarlo)
  if (brocaPuesta && brocaPuesta.id !== "widia") { const v = brocaPuesta; brocaPuesta = null; escena.attach(v.obj); v.obj.position.copy(v.casa); v.obj.quaternion.identity(); }
  if (!brocaPuesta) { const w = BROCAS[0]; brocaPuesta = w; escena.attach(w.obj); w.obj.position.copy(EN_T(V(11, EJE_Y - 0.4, 0))); w.obj.quaternion.identity(); porta.attach(w.obj); }
  agujeros.clear(); ponerPieza("ladrillo"); verPieza(true); await ponerModo(1, false);
  escenaDurante(true); m.mirar(DURANTE); T.position.set(0, 1, 0);
  await operario.listo;
  operario.agarrar("R", MANGO); operario.apoyar("L", V(-14, 2, -16));
  const cab = "Parte 6 de 7 · Durante el taladro";
  hud.paso(cab, "Dos manos", "Simulado, en un tablero sujeto con sargentos y <b>sin guantes</b>: con lo que gira, los guantes se enganchan. Toca la <b>empuñadura auxiliar</b>: el taladro se sujeta con las dos manos.");
  await m.tocar([{ id: "aux", pos: () => auxiliar.localToWorld(V(0, -2.6, 6.0)), r: 5, min: 50 }]);
  operario.agarrar("L", AUX); sonidos.clavija(); hud.pildora("Dos manos y cuerpo estable");
  await hud.leer("Dos manos y el cuerpo estable. Si la broca se bloquea, la máquina intenta girar ella y te retuerce la muñeca: con la empuñadura auxiliar la controlas.");
  hud.paso(cab, "Perpendicular", "La broca tiene que entrar <b>perpendicular</b> a la pieza, sin hacer palanca. <b>Arrastra a izquierda o derecha</b> hasta que marque 90°.");
  await arrastrarAngulo(0.32);
  sonidos.bravo(); await hud.leer("Perpendicular y sin hacer palanca: si no, la broca se parte o el agujero sale ovalado y el taco baila.");
  hud.paso(cab, "Empieza despacio", "¿Cómo aprietas el gatillo?");
  await hud.opciones([{ t: "A fondo desde el principio, para que entre antes", id: "fondo" }, { t: "Despacio hasta que la broca muerde, y después subir", id: "ok" }], { columnas: 1, valida: (o) => {
    if (o.id === "ok") return true;
    hud.pista("A fondo desde el principio, la broca patina sobre la superficie y se escapa de la marca. Despacio hasta que muerde, y después subes."); m.animar(0.5, (u) => { T.position.z = Math.sin(u * Math.PI * 4) * 0.8; porta.rotation.x += 1.2; }); return false;
  } });
  hud.sinOpciones(); T.position.z = 0; hud.pildora(null);
  // despacio hasta que muerde y después más rápido, hasta el tope
  const hasta = CARA - PUNTA_BROCA;
  await m.animar(0.5, (u) => { T.position.x = hasta * suave(u); });
  await m.animar(1.2, (u) => { T.position.x = hasta + 0.3 * u; porta.rotation.x += 0.18; gatillo.position.x = 5.93 - 0.2; if (Math.random() < 0.2) soltarPolvo(V(CARA - 0.2, EJE_Y + 1, 0), 0xb5523a); });
  await m.animar(1.4, (u) => { T.position.x = hasta + 0.3 + 2.8 * u; porta.rotation.x += 0.9; gatillo.position.x = 5.93 - 0.6; T.position.y = 1 + Math.sin(u * 160) * 0.05; if (Math.random() < 0.6) soltarPolvo(V(CARA - 0.2, EJE_Y + 1, 0), 0xb5523a); });
  hud.paso(cab, "Se bloquea", "La broca se ha bloqueado en un hierro de la pared: la máquina tira de tu muñeca. ¿Qué haces?");
  await m.animar(0.4, (u) => { T.rotation.x = -Math.sin(u * Math.PI) * 0.12; });
  await hud.opciones([{ t: "Aprieto más fuerte para pasarlo", id: "fuerza" }, { t: "Suelto el gatillo", id: "ok" }], { columnas: 1, valida: (o) => {
    if (o.id === "ok") return true;
    hud.pista("Sin forzar: la presión justa para que avance. Si cuesta mucho, la broca no es la del material o está gastada, y forzando la máquina te retuerce la muñeca."); m.animar(0.5, (u) => { T.rotation.x = -Math.sin(u * Math.PI) * 0.25; }); return false;
  } });
  hud.sinOpciones(); gatillo.position.x = 5.93; T.rotation.x = 0;
  await hud.leer("Al notar el tirón, se suelta el gatillo. Para sacar una broca atascada: desconectas, pones el giro a la izquierda, conectas y la sacas despacio.");
  await m.animar(0.8, (u) => { T.position.x = (hasta + 3.1) * (1 - suave(u)); porta.rotation.x -= 0.3; });
  T.position.set(0, 0, 0); T.rotation.set(0, 0, 0);
  operario.soltar("L"); operario.soltar("R"); escenaDurante(false);
  await hud.bravo("¡Control antes que potencia!", "Perpendicular, despacio, dos manos y sin forzar");
}

// ---------- Parte 7 · Al terminar ----------
async function alTerminar() {
  hud.progreso(7, 6); m.mirar(GENERAL); verPieza(false);
  hud.paso("Parte 7 de 7 · Al terminar", "Desconectar primero", "Has terminado. Toca lo que haces <b>primero</b>.");
  ponerPuntos([{ id: "bateria", pos: V(1.3, 3.4, 3.4), local: true }, { id: "limpiar", pos: V(-1.5, 18.6, 2.6), local: true }]);
  for (;;) { const t = await m.tocar(puntos.map((p) => ({ id: p.id, pos: () => posDe(p), r: 2.5, min: 40 }))); if (t.id === "bateria") break; hud.pista("Primero, desconectar: batería fuera. Después se limpia."); }
  quitarPuntos(); await sacarBateria();
  hud.paso("Parte 7 de 7 · Al terminar", "Limpia y revisa", "Toca la máquina para quitarle el polvo de la carcasa y las rejillas.");
  ponerPuntos([{ id: "limpiar", pos: V(-1.5, 18.6, 2.6), local: true }]); await m.tocar([{ id: "limpiar", pos: V(-1.5, 18.6, 2.6), local: true, r: 6, min: 50 }]); quitarPuntos();
  for (let i = 0; i < 30; i++) soltarPolvo(EN_T(V(-2 + Math.random() * 8, 16 + Math.random() * 4, 2.5)), 0xb9b0a4); sonidos.acercar(); await esperar(700);
  await quitarBroca();
  await hud.leer("Carcasa, cable y accesorio revisados: lo dañado se aparta, se marca y se avisa, no se guarda «para mirarlo luego». Un disco golpeado o una broca torcida se retiran. Y una broca recién usada quema: se deja enfriar.");
  for (const o of Object.values(epi)) o.visible = false; sombra();
  hud.paso("Parte 7 de 7 · Al terminar", "Las baterías", "Una de estas dos baterías <b>no se usa</b>. Tócala.");
  const sana = bateria.clone(true), hinchada = bateriaHinchada(); sana.position.set(16, 3.2, 10); sana.quaternion.identity(); hinchada.position.set(30, 3.2, 10); escena.add(hinchada); hinchada.userData.recortar();
  escena.add(sana); m.mirar((v) => ({ o: [23, 4, 10], d: [0, 0.8, 1], w: v ? 34 : 40, h: 20 })); sombra();
  for (;;) { const t = await m.tocar([{ id: "sana", pos: sana.position, r: 6, min: 44 }, { id: "hinchada", pos: hinchada.position, r: 6, min: 44 }]); if (t.id === "hinchada") break; hud.pista("Esa está sana. Fíjate en la otra: está hinchada."); }
  await hud.leer("Golpeada, mojada o hinchada, no se usa, aunque todavía cargue: se aparta y se avisa. Se carga con su cargador y nunca sin supervisión, nada de toda la noche. Y las plataformas no se mezclan: cada batería, con las máquinas y el cargador de su sistema.");
  escena.remove(sana, hinchada);
  await hud.leer("Cierre de jornada con máquinas: herramienta limpia y guardada, residuos fuera, mesa vacía y, además, baterías fuera de las máquinas y cargadores desenchufados. Cada máquina en su maletín.");
  await hud.bravo("¡Lista para mañana!", "Batería fuera, limpia, revisada y guardada");
}

// ---------- Nivel 2 · Test de la lección ----------
const TEST = [
  { vista: DE_CERCA, obligatoria: true, p: "Alguien cambia la broca con la batería puesta y el gatillo suelto. ¿Está bien?", r: ["Sí, el gatillo está suelto", "No: batería fuera para cambiar cualquier accesorio", "Sí, si lo hace rápido"], ok: 1, porque: "Una máquina con batería parece apagada, pero un gatillo se aprieta sin querer y la broca gira de golpe: te puede herir la mano." },
  { vista: EPIV, obligatoria: true, p: "Taladrando con guantes de trabajo holgados. ¿EPI correcto?", r: ["Sí, los guantes protegen la mano", "No: con lo que gira y puede engancharlos, sin guantes", "Sí, si son del kit"], ok: 1, porque: "La guía del INSST de EPI: no se usan guantes con riesgo de atrapamiento por partes móviles." },
  { vista: GENERAL, p: "Una broca con plaquita en la punta. ¿Para qué material es?", r: ["Madera", "Metal", "Ladrillo y hormigón"], ok: 2, porque: "Es de widia, para obra de fábrica, con percusión." },
  { vista: DE_CERCA, obligatoria: true, p: "Un azulejo con el selector en percusión. ¿Bien o mal?", r: ["Bien, así entra antes", "Mal: percusión solo en ladrillo u hormigón, nunca en azulejo", "Bien, si la broca es de widia"], ok: 1, porque: "La percusión raja el azulejo. Se atraviesa sin percusión." },
  { vista: GENERAL, obligatoria: true, p: "Una radial sin protector. ¿Se puede usar?", r: ["Sí, con cuidado", "No: nunca sin protector ni sin empuñadura lateral", "Sí, si llevas gafas"], ok: 1, porque: "Si el disco se rompe o rebota, el protector es lo que hay entre el disco y quien la usa." },
  { vista: GENERAL, p: "Un tubo de cobre. ¿Con qué se corta?", r: ["Con la radial", "Con el cortatubos de rueda", "Con el cúter"], ok: 1, porque: "Corte a escuadra y limpio; después, el escariador quita la rebaba interior." },
  { vista: VOBRA, antes: () => { OBRA.visible = true; }, obligatoria: true, p: "Una pared con un enchufe y una marca justo encima. ¿Taladras?", r: ["Sí, ya está marcado", "No sin comprobar: en la vertical de un mecanismo es fácil que vaya un tubo", "Sí, con percusión"], ok: 1, porque: "El trazado de los tubos empotrados va en vertical y en horizontal (ITC-BT-21); se mira con el detector." },
  { vista: GENERAL, obligatoria: true, p: "Una batería hinchada. ¿Qué haces?", r: ["La uso hasta que deje de cargar", "No se usa: se aparta y se avisa", "La cargo toda la noche para recuperarla"], ok: 1, porque: "Golpeada, mojada o hinchada, no se usa." },
  { vista: DE_CERCA, p: "Atornillador de impacto sobre los bornes de un mecanismo. ¿Bien o mal?", r: ["Bien, aprieta más", "Mal: en bornes, el apriete final es a mano", "Bien, si va en la posición baja"], ok: 1, porque: "El de impacto no controla el apriete y revienta mecanismos de plástico." },
  { vista: PIEZA, p: "Un taco asomando de la pared. ¿Qué ha fallado?", r: ["El agujero era poco profundo o tenía polvo", "La broca era demasiado fina", "Falta percusión"], ok: 0, porque: "El agujero va algo más profundo que el taco y limpio de polvo." },
];
async function test() {
  hud.id = "d02l3-taladro-2"; hud.reiniciar(); preparar(); m.mirar(GENERAL);
  const { primeras, total } = await hacerTest(hud, { preguntas: TEST, alMostrar: (t) => { OBRA.visible = t.vista === VOBRA; m.mirar(t.vista); } });
  OBRA.visible = false; m.mirar(GENERAL);
  const pasa = primeras >= 7;
  await hud.bravo(`${primeras} de ${total}`, "a la primera", pasa ? 70 : 0);
  hud.final({ titulo: pasa ? "¡Test superado!" : "Todavía no", remate: `${primeras} de ${total} a la primera.`, botones: [{ t: "Repetir el test", sec: pasa, accion: test }, { t: "Volver a la simulación", sec: true, accion: juego }] });
}

// ---------- Arranque ----------
function preparar() {
  casa.visible = false; OBRA.visible = false; verPieza(true);
  quitarPuntos(); hud.pildora(null); hud.sinOpciones(); m.sinToque(); m.sinArrastre();
  T.position.set(0, 0, 0); taladro.attach(bateria); bateria.position.copy(BAT_PUESTA); bateria.quaternion.identity(); bateriaFuera = false; ponerModo(0, false); frenteTope = 17.2; tope.position.x = TOPE_X(frenteTope);
  if (brocaPuesta) { escena.attach(brocaPuesta.obj); brocaPuesta = null; } for (const b of BROCAS) { b.obj.position.copy(b.casa); b.obj.quaternion.identity(); }
  for (const o of Object.values(epi)) { o.visible = true; o.traverse((q) => { if (q.isMesh) q.castShadow = true; }); }
  epi.gafas.position.set(EPI_X - 9, 0.9, 20); epi.tapones.position.set(EPI_X, 0, 21); epi.guantes.position.set(EPI_X + 9, 1.0, 20); // delante del soporte de la pieza
  agujeros.clear(); ponerPieza("madera"); for (const s of sargentos) { s.visible = true; s.position.y = 0; }
  tacoUsado = null; tacos.forEach((t, i) => { t.visible = true; escena.attach(t); t.position.set(estuche.position.x + 9.5 + (i % 2) * 1.4, 0, estuche.position.z - 2 + i * 1.3); t.rotation.set(0, 0.3, 0); });
  sombra();
}
async function juego() {
  hud.id = "d02l3-taladro-1"; hud.reiniciar(); preparar();
  // ?parte=N empieza en esa parte (para revisar una sola)
  const desde = +new URLSearchParams(location.search).get("parte") || 1, PARTES_JUEGO = [partes, reglas, brocasYTacos, enCasa, miraDetras, durante, alTerminar];
  if (desde > 2) await sacarBateria();
  for (const [i, f] of PARTES_JUEGO.entries()) if (i + 1 >= desde) await f();
  hud.progreso(7, 7); m.mirar(GENERAL);
  hud.final({ titulo: "¡Control antes que potencia!", remate: "La máquina se prepara desconectada, cada material con su broca, se mira detrás y al terminar, batería fuera.", botones: [{ t: "Test de 10 preguntas", accion: test }, { t: "Repetir la simulación", sec: true, accion: juego }] });
}
m.alFotograma = (dt, t) => {
  for (const mt of pulsan) mt.opacity = 0.45 + 0.45 * (0.5 + 0.5 * Math.sin(t * 6));
  MAT_HALO.opacity = 0.35 + 0.5 * (0.5 + 0.5 * Math.sin(t * 6));
  if (anillo.visible) anillo.scale.setScalar(1 + 0.12 * Math.sin(t * 6));
  operario.alFotograma(dt);
  for (const p of puntos) { const s = m.aPantalla(posDe(p)); p.el.style.transform = `translate(${s.x}px, ${s.y}px)`; }
  for (const s of [...polvo.children]) { s.userData.vida -= dt; s.userData.v.y -= 9.8 * dt; s.position.addScaledVector(s.userData.v, dt); if (s.userData.vida <= 0 || s.position.y < 0.1) polvo.remove(s); }
};
window.__j = { brocaPuesta: () => brocaPuesta && m.aPantalla(brocaPuesta.obj.getWorldPosition(V(0, 0, 0)).add(V(7, 0.4, 0))), brocaPos: (id) => m.aPantalla(centroBroca(BROCAS.find((b) => b.id === id))), brocaObj: (id) => { const b = BROCAS.find((q) => q.id === id); return m.aPantalla(b.obj.getWorldPosition(V(0, 0, 0)).add(V(0, 0.4, 0))); }, boca: () => m.aPantalla(EN_T(V(PUNTA_PORTA, EJE_Y, 0))), tambor: () => m.aPantalla(EN_T(V(12.3, EJE_Y + 1.6, 0.9))), auxPos: () => m.aPantalla(auxiliar.localToWorld(V(0, -2.6, 6.0))), listoOp: () => operario.listo, operario, yEje: () => EJE_Y + T.position.y, enT: (x, y, z) => m.aPantalla(EN_T(V(x, y, z))), m, hud, T, BROCAS, epi, puntos: () => puntos.map((p) => ({ id: p.id, ...m.aPantalla(posDe(p)) })), pant: (v) => m.aPantalla(v), V, porta, bateria, tope, OBRA, MARCAS, K, OBX };
preparar(); m.mirar(GENERAL, true); m.empezar(); hud.lista();
(+new URLSearchParams(location.search).get("nivel") === 2 ? test : juego)();
