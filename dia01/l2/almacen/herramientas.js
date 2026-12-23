// Las herramientas manuales del HomeKit y lo que hay en el puesto, en 3D.
// Cada objeto se construye tumbado sobre el banco (y = 0 es la mesa), con su lado largo en el eje X y centrado.
import { THREE, RoundedBoxGeometry, rotulo, lienzo, texturaDe } from "../../../comun/banco.js?v=f393f37-2612232033";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, ...extra });
export const brillo = (color, extra = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.38, clearcoat: 0.45, clearcoatRoughness: 0.35, ...extra });
export const acero = new THREE.MeshStandardMaterial({ color: 0xcfd3d8, roughness: 0.26, metalness: 1 });
const aceroOscuro = new THREE.MeshStandardMaterial({ color: 0x7d838b, roughness: 0.35, metalness: 1 });
const goma = mat(0x17181b, { roughness: 0.85 });
const ROJO = 0xd3202a, AMARILLO = 0xf2c21b;
export const caja = (w, h, d, material, x = 0, y = 0, z = 0, r = 0.4) => { const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), material); o.position.set(x, y, z); return o; };
export const cil = (r0, r1, h, material, x = 0, y = 0, z = 0, eje = "y", lados = 24) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, lados), material); o.position.set(x, y, z); if (eje === "x") o.rotation.z = Math.PI / 2; if (eje === "z") o.rotation.x = Math.PI / 2; return o; };
export const grupo = (...hijos) => { const g = new THREE.Group(); if (hijos.length) g.add(...hijos); return g; };
// Una pieza plana con el contorno que se le dé (en cm, sobre el plano XZ), con grosor h.
function plancha(puntos, h, material, bisel = 0.12) {
  const s = new THREE.Shape(); puntos.forEach(([x, z], i) => (i ? s.lineTo(x, -z) : s.moveTo(x, -z)));
  const geo = new THREE.ExtrudeGeometry(s, { depth: h - 2 * bisel, bevelEnabled: bisel > 0, bevelThickness: bisel, bevelSize: bisel, bevelSegments: 3, curveSegments: 12 });
  geo.rotateX(-Math.PI / 2); geo.translate(0, bisel, 0);
  return new THREE.Mesh(geo, material);
}
// La marca de herramienta aislada: doble triángulo y «1000 V».
function marca1000(w = 3.4) {
  const r = rotulo(w, w * 0.42, (c, W, H) => {
    c.fillStyle = "#f6cf2e"; c.beginPath(); c.roundRect(0, 0, W, H, H * 0.2); c.fill(); c.fillStyle = "#1a1a1a";
    for (const y of [H * 0.5, H * 0.92]) { c.beginPath(); c.moveTo(H * 0.2, y); c.lineTo(H * 0.75, y); c.lineTo(H * 0.475, y - H * 0.4); c.fill(); }
    c.font = `800 ${H * 0.56}px Manrope, sans-serif`; c.fillText("1000 V", W * 0.62, H * 0.55);
  }, { px: 90, basico: false });
  r.rotation.x = -Math.PI / 2; return r;
}

// ---------- Herramientas (modeladas en Blender: scripts/blender/herramientas_modelos.py) ----------
const cargar = (n) => new Promise((ok, mal) => new GLTFLoader().load(`../../../assets/modelos/${n}.glb`, (g) => ok(g.scene), undefined, mal));
const MODELOS = Object.fromEntries(await Promise.all(["alicate", "pelacables", "destornillador_estrella", "destornillador_plano", "cuter", "flexometro", "nivel", "guante_trabajo", "gafas"].map(async (n) => [n, await cargar(n)])));
const [cintaLienzo, cintaCtx] = lienzo(256, 32); cintaCtx.fillStyle = "#f6dd55"; cintaCtx.fillRect(0, 0, 256, 32); cintaCtx.fillStyle = "#1a1a1a"; for (let i = 0; i < 26; i++) cintaCtx.fillRect(i * 10, 0, i % 5 ? 1.5 : 3, i % 5 ? 12 : 20);
const MATERIALES = {
  mango: brillo(ROJO, { roughness: 0.42 }), mango2: brillo(AMARILLO, { roughness: 0.5 }), azul: brillo(0x1c5fc4, { roughness: 0.42 }), rojo: brillo(ROJO), amarillo: brillo(AMARILLO, { roughness: 0.45 }),
  acero, acero_oscuro: aceroOscuro, goma, hoja: new THREE.MeshStandardMaterial({ color: 0xe3e6ea, roughness: 0.2, metalness: 1 }),
  vial: new THREE.MeshPhysicalMaterial({ color: 0xb8f060, roughness: 0.08, transparent: true, opacity: 0.85, clearcoat: 1, emissive: 0x6a9a10, emissiveIntensity: 0.35 }),
  burbuja: new THREE.MeshBasicMaterial({ color: 0xffffff }), cinta: mat(0xf6dd55, { map: texturaDe(cintaLienzo) }),
  dorso: mat(0x9aa1a9, { roughness: 0.97 }), yema: mat(0xf08a24, { roughness: 0.8 }), puno: mat(0x5d6269, { roughness: 0.97 }), ribete: mat(0xf08a24),
  lente: new THREE.MeshPhysicalMaterial({ color: 0xcfeaff, roughness: 0.05, transparent: true, opacity: 0.36, clearcoat: 1, side: THREE.DoubleSide }), montura: brillo(0x1d2c4a),
};
const modelo = (nombre, escala = 1) => { const o = MODELOS[nombre].clone(true); o.scale.setScalar(escala); o.traverse((q) => { if (q.isMesh) q.material = MATERIALES[q.material.name] || q.material; }); return o; };

// Cúter: la cuchilla sale por +X. `obj.userData.cuchilla(fuera)` la saca (un segmento) o la recoge.
export function cuter() {
  const g = grupo(modelo("cuter")), hoja = g.getObjectByName("hoja"), boton = g.getObjectByName("boton");
  g.userData.cuchilla = (fuera) => { hoja.visible = fuera; boton.position.x = fuera ? 3.6 : 1.4; };
  g.userData.cuchilla(false); return g;
}
// Alicate universal aislado y pinza pelacables: la boca hacia +X.
export function alicate() { const g = grupo(modelo("alicate")); const m1 = marca1000(2.6); m1.position.set(-4.2, 1.6, 2.5); m1.rotation.z = 0.3; g.add(m1); return g; }
export function pelacables() { return grupo(modelo("pelacables")); }
// Destornillador aislado, de estrella o plano: la punta en +X.
export function destornillador(plano = false) { const g = grupo(modelo(plano ? "destornillador_plano" : "destornillador_estrella")); const m1 = marca1000(2.2); m1.position.set(-5.4, 3.02, 0); g.add(m1); return g; }
// Flexómetro, de pie, con la uña asomando.
export function flexometro() {
  const g = grupo(modelo("flexometro"));
  const cara = rotulo(4.2, 4.2, (c, W) => { c.fillStyle = "#17181b"; c.beginPath(); c.arc(W / 2, W / 2, W / 2, 0, 7); c.fill(); c.fillStyle = "#f2c21b"; c.font = `800 ${W * 0.34}px Manrope, sans-serif`; c.fillText("5 m", W / 2, W * 0.46); c.font = `600 ${W * 0.15}px Manrope, sans-serif`; c.fillText("19 mm", W / 2, W * 0.72); }, { px: 60, basico: false });
  cara.position.set(0.3, 3.4, 1.83); g.add(cara);
  // La cinta sale de verdad: `obj.userData.sacar(cm)` adelanta la uña y enseña la cinta numerada que va saliendo.
  const punta = g.getObjectByName("punta"), x0 = punta.position.x, [c, x] = lienzo(800, 152), tex = texturaDe(c);
  x.fillStyle = "#f2c21b"; x.fillRect(0, 0, 800, 152); x.fillStyle = "#17181b"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = "800 58px Manrope, sans-serif";
  for (let mm = 0; mm <= 100; mm++) { const px = 800 - (mm / 10 + 0.55) * 80; x.fillRect(px - 1.5, 0, 3, mm % 10 === 0 ? 62 : mm % 5 === 0 ? 44 : 26); if (mm % 10 === 0) x.fillText(String(mm / 10 + 5), px, 108); }
  const geo = new THREE.PlaneGeometry(1, 1.9); geo.translate(-0.5, 0, 0);
  const tira = new THREE.Mesh(geo, mat(0xffffff, { map: tex, roughness: 0.5, side: THREE.DoubleSide })); tira.rotation.x = -Math.PI / 2; tira.position.set(3.45, 0.775, 0); punta.add(tira);
  g.userData.sacar = (cm) => { punta.position.x = x0 + cm; tira.visible = cm > 0.02; tira.scale.x = Math.max(cm, 0.01); tex.repeat.x = cm / 10; tex.offset.x = 1 - cm / 10; };
  g.userData.sacar(0); return g;
}
// Nivel torpedo, tumbado: tres viales con su burbuja.
export function nivel() { return grupo(modelo("nivel")); }
// Lápiz de albañil: plano, rojo, con la mina a la vista.
export function lapiz() {
  const g = grupo(caja(14, 0.7, 1.5, brillo(ROJO), -1.4, 0.35, 0, 0.2));
  g.add(plancha([[5.6, -0.75], [8.4, -0.28], [8.4, 0.28], [5.6, 0.75]], 0.7, mat(0xd9b27c, { roughness: 0.85 }), 0), plancha([[8.4, -0.28], [9.6, 0], [8.4, 0.28]], 0.5, mat(0x2a2b2e), 0));
  g.children[2].position.y = 0.1;
  return g;
}
// Bolsa de bridas: consumibles.
export function bridas() {
  const g = grupo();
  for (let i = 0; i < 9; i++) { const b = caja(9.5, 0.14, 0.36, mat(0xf2f2ee, { roughness: 0.5 }), 0, 0.3 + (i % 3) * 0.16, -1.5 + i * 0.36, 0.05); b.rotation.y = (i % 2 ? 1 : -1) * 0.03; g.add(b, caja(0.7, 0.4, 0.6, mat(0xe9e9e4), -4.7, 0.36 + (i % 3) * 0.16, -1.5 + i * 0.36, 0.1)); }
  g.add(caja(11.5, 1, 4.6, new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.15, transparent: true, opacity: 0.28, clearcoat: 1 }), 0, 0.55, 0, 0.4));
  const et = rotulo(4.4, 1.6, (c, W, H) => { c.fillStyle = "#0a224d"; c.beginPath(); c.roundRect(0, 0, W, H, 14); c.fill(); c.fillStyle = "#fff"; c.font = `800 ${H * 0.52}px Manrope, sans-serif`; c.fillText("BRIDAS", W / 2, H / 2 + 3); }, { px: 60, basico: false });
  et.rotation.x = -Math.PI / 2; et.position.set(2.6, 1.08, 1.2); g.add(et);
  return g;
}
// Recortes de cable.
export function recortes() {
  const g = grupo(), colores = [0x7a4a22, 0x2a62d9, 0x9acd32, 0x7a4a22, 0x2a62d9];
  [[-2.4, -1.2, 0.5], [0.5, 0.6, -0.8], [2.6, -0.9, 1.9], [-0.9, 1.7, 2.6], [3, 1.6, 0.2]].forEach(([x, z, r], i) => { const t = grupo(cil(0.33, 0.33, 3.6, mat(colores[i], { roughness: 0.5 }), 0, 0.33, 0, "x", 12), cil(0.16, 0.16, 3.8, mat(0xc98a4a, { metalness: 0.9, roughness: 0.35 }), 0, 0.33, 0, "x", 8)); t.position.set(x, 0, z); t.rotation.y = r; g.add(t); });
  return g;
}
// Picos de brida.
export function picos() {
  const g = grupo();
  [[-1.6, -0.6, 0.4], [0.4, 0.9, -0.9], [1.9, -0.5, 1.3]].forEach(([x, z, r]) => { const p = plancha([[-1.9, -0.2], [1.5, -0.2], [1.9, 0.05], [1.5, 0.2], [-1.9, 0.2]], 0.16, mat(0xf2f2ee, { roughness: 0.5 }), 0); p.position.set(x, 0, z); p.rotation.y = r; g.add(p); });
  return g;
}
// Cuchillas de cúter usadas.
export function cuchillas() {
  const g = grupo(), usado = new THREE.MeshStandardMaterial({ color: 0x9a9388, roughness: 0.45, metalness: 0.9 });
  [[-1.1, -0.3, 0.3], [1.3, 0.5, -0.5]].forEach(([x, z, r]) => { const h = plancha([[-1.8, -0.85], [1.9, -0.85], [0.9, 0.85], [-1.8, 0.85]], 0.1, usado, 0); h.position.set(x, 0.02, z); h.rotation.y = r; g.add(h); });
  return g;
}
// Vaso con bebida.
export function vaso() {
  const cristal = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.3, clearcoat: 1, side: THREE.DoubleSide });
  const g = grupo(new THREE.Mesh(new THREE.CylinderGeometry(3.4, 2.7, 10.5, 32, 1, true), cristal), cil(2.7, 2.7, 0.5, cristal, 0, -5, 0), cil(3.1, 2.75, 7, new THREE.MeshPhysicalMaterial({ color: 0xf08a24, roughness: 0.15, transparent: true, opacity: 0.85 }), 0, -1.4, 0, "y", 32));
  g.children.forEach((o) => { o.position.y += 5.25; });
  return g;
}
// Móvil, de pie y mirando a +Z, con la base en y = 0.
export function movil() {
  const g = grupo(caja(7.6, 15.4, 0.9, goma, 0, 7.7, 0, 0.9));
  const pantalla = new THREE.Mesh(new THREE.PlaneGeometry(6.9, 14.4), mat(0x10203f, { emissive: 0x1b3a7a, emissiveIntensity: 0.55, roughness: 0.2 })); pantalla.position.set(0, 7.7, 0.47); g.add(pantalla); g.userData.pantalla = pantalla;
  const piloto = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 10), new THREE.MeshStandardMaterial({ color: 0xff2a1a, emissive: 0xff2a1a, emissiveIntensity: 2 })); piloto.position.set(-2.6, 13.8, 0.5); g.add(piloto);
  return g;
}
// Soporte fijo para el móvil (trípode con pinza).
export function soporte() {
  const g = grupo(), gris = mat(0x2a2e35, { roughness: 0.5 });
  for (let i = 0; i < 3; i++) { const p = cil(0.4, 0.28, 17, gris, 0, 0, 0); p.rotation.z = 0.36; p.position.set(2.9, 7.9, 0); const q = grupo(p); q.rotation.y = i * 2.094 + 0.5; g.add(q); }
  g.add(cil(0.55, 0.55, 5, gris, 0, 17.4, 0), caja(2.6, 1.3, 2.6, gris, 0, 20.2, 0, 0.4), caja(8.6, 1.1, 1.8, gris, 0, 21.2, 0.3, 0.4), caja(0.7, 2.2, 1.8, gris, -4.2, 22, 0.3, 0.2), caja(0.7, 2.2, 1.8, gris, 4.2, 22, 0.3, 0.2));
  return g;
}

// ---------- Contenedores ----------
export function cartel(texto, w = 15, color = "#edcd45", tinta = "#06122a") {
  const r = rotulo(w, 3.3, (c, W, H) => { c.fillStyle = color; c.beginPath(); c.roundRect(0, 0, W, H, 36); c.fill(); c.fillStyle = tinta; let f = H * 0.6; do { f -= 4; c.font = `800 ${f}px Manrope, sans-serif`; } while (c.measureText(texto).width > W - 60); c.fillText(texto, W / 2, H / 2 + f * 0.08); }, { basico: false });
  const g = grupo(r, caja(0.6, 3, 0.6, goma, -w * 0.32, -2.6, -0.4, 0.2), caja(0.6, 3, 0.6, goma, w * 0.32, -2.6, -0.4, 0.2));
  r.rotation.x = -0.3; return g;
}
// Bandeja baja con borde (almacenaje, fuera del puesto).
export function bandeja(w, d, color, alto = 1.5) {
  const borde = brillo(color), g = grupo(caja(w, 0.5, d, mat(0x1b2530, { roughness: 0.9 }), 0, 0.25, 0, 0.2));
  g.add(caja(w, alto, 0.8, borde, 0, alto / 2, -d / 2 + 0.4, 0.3), caja(w, alto, 0.8, borde, 0, alto / 2, d / 2 - 0.4, 0.3), caja(0.8, alto, d, borde, -w / 2 + 0.4, alto / 2, 0, 0.3), caja(0.8, alto, d, borde, w / 2 - 0.4, alto / 2, 0, 0.3));
  return g;
}
// Caja de cartón abierta para los recortes.
export function cajaResiduos(w = 14, d = 13, h = 5.5) {
  const carton = mat(0xb98a58, { roughness: 0.92 }), dentro = mat(0x8f6a42, { roughness: 0.95 });
  const g = grupo(caja(w, 0.3, d, dentro, 0, 0.15, 0, 0.05), caja(w, h, 0.35, carton, 0, h / 2, -d / 2, 0.05), caja(w, h, 0.35, carton, 0, h / 2, d / 2, 0.05), caja(0.35, h, d, carton, -w / 2, h / 2, 0, 0.05), caja(0.35, h, d, carton, w / 2, h / 2, 0, 0.05));
  for (const [s, rz] of [[-1, 0.5], [1, -0.5]]) { const solapa = caja(4, 0.25, d, carton, s * (w / 2 + 1.7), h - 0.9, 0, 0.05); solapa.rotation.z = rz; g.add(solapa); }
  return g;
}
// Bote rígido con tapa para las cuchillas usadas.
export function bote() {
  const g = grupo(new THREE.Mesh(new THREE.CylinderGeometry(3.3, 3.1, 7, 32, 1, true), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.1, transparent: true, opacity: 0.32, clearcoat: 1, side: THREE.DoubleSide })), cil(3.1, 3.1, 0.3, mat(0xdfe3e6), 0, -3.4, 0));
  g.children.forEach((o) => { o.position.y += 3.5; });
  const tapa = grupo(cil(3.5, 3.5, 1.1, brillo(ROJO), 0, 0, 0)); tapa.position.set(0, 7.5, 0); g.add(tapa); g.userData.tapa = tapa;
  const et = rotulo(6.2, 2.4, (c, W, H) => { c.fillStyle = "#fff"; c.fillRect(0, 0, W, H); c.strokeStyle = "#d3202a"; c.lineWidth = 10; c.strokeRect(5, 5, W - 10, H - 10); c.fillStyle = "#1a1a1a"; c.font = `800 ${H * 0.34}px Manrope, sans-serif`; c.fillText("CUCHILLAS", W / 2, H * 0.36); c.fillText("USADAS", W / 2, H * 0.72); }, { px: 50, basico: false });
  et.position.set(0, 3.4, 3.32); g.add(et);
  return g;
}

// ---------- Piezas de trabajo ----------
// Cartón con la ventana de 10 × 10: estado 0 liso, 1 marcado, 2 cortado.
export function carton() {
  const W = 20, D = 13, [c, x] = lienzo(W * 40, D * 40), tex = texturaDe(c);
  const pintar = (estado) => {
    x.fillStyle = "#c39a66"; x.fillRect(0, 0, c.width, c.height);
    for (let i = 0; i < 1400; i++) { x.fillStyle = `rgba(${Math.random() < 0.5 ? "255,240,210" : "70,40,15"},${Math.random() * 0.06})`; x.fillRect(Math.random() * c.width, Math.random() * c.height, 14, 2); }
    const lado = 9.4 * 40, x0 = (c.width - lado) / 2, y0 = (c.height - lado) / 2;
    if (estado === 2) { x.fillStyle = "#1b2a31"; x.fillRect(x0, y0, lado, lado); x.strokeStyle = "#8a6a40"; x.lineWidth = 5; x.strokeRect(x0, y0, lado, lado); }
    else if (estado === 1) { x.strokeStyle = "#2a2b2e"; x.lineWidth = 3; x.strokeRect(x0, y0, lado, lado); x.lineWidth = 6; for (const [px, py, sx, sy] of [[x0, y0, 1, 1], [x0 + lado, y0, -1, 1], [x0, y0 + lado, 1, -1], [x0 + lado, y0 + lado, -1, -1]]) { x.beginPath(); x.moveTo(px - 22 * sx, py - 30 * sy); x.lineTo(px, py); x.lineTo(px + 22 * sx, py - 30 * sy); x.stroke(); } }
    tex.needsUpdate = true;
  };
  const lado = mat(0xa9824f, { roughness: 0.92 });
  const tapa = new THREE.Mesh(new THREE.BoxGeometry(W, 0.6, D), [lado, lado, mat(0xffffff, { map: tex, roughness: 0.9 }), lado, lado, lado]); tapa.position.y = 0.8;
  const g = grupo(caja(W + 5, 0.5, D + 4, mat(0x8a7a66, { roughness: 0.95 }), 0, 0.25, 0, 0.1), tapa);
  // una raya de (x1, z1) a (x2, z2), en cm desde el centro: de lápiz o, con `corte`, de cúter
  g.userData.linea = (x1, z1, x2, z2, corte = false) => { x.strokeStyle = corte ? "#3a2a18" : "#2a2b2e"; x.lineWidth = corte ? 6 : 3; x.lineCap = "round"; x.beginPath(); x.moveTo(c.width / 2 + x1 * 40, c.height / 2 + z1 * 40); x.lineTo(c.width / 2 + x2 * 40, c.height / 2 + z2 * 40); x.stroke(); tex.needsUpdate = true; };
  g.userData.estado = pintar; pintar(0); return g;
}
// Cable del kit: tres hilos largos («entero», con el sobrante que se corta) o ya en tres tramos; con brida y su sobrante; o con la punta pelada.
export function cablePieza() {
  const g = grupo(), colores = [0x7a4a22, 0x2a62d9, 0x9acd32];
  const entero = grupo(); colores.forEach((col, i) => entero.add(cil(0.4, 0.4, 6, mat(col, { roughness: 0.5 }), 11.02, 0.4, -1 + i, "x", 14)));
  const tramos = grupo(); colores.forEach((col, i) => tramos.add(cil(0.4, 0.4, 16, mat(col, { roughness: 0.5 }), 0, 0.4, -1 + i, "x", 14)));
  const brida = grupo(caja(0.55, 1.3, 3.6, mat(0xf2f2ee, { roughness: 0.5 }), 0, 0.55, 0, 0.2), caja(1, 0.7, 1, mat(0xe9e9e4), 0, 1.25, 0.9, 0.15));
  const sobrante = caja(0.5, 0.16, 5.5, mat(0xf2f2ee, { roughness: 0.5 }), 0, 3.2, 3.15, 0.05); sobrante.rotation.x = -0.8; // levantado, para poder cortarlo a ras sin que el alicate toque la mesa
  const cobre = cil(0.2, 0.2, 2.3, mat(0xd08a45, { metalness: 0.95, roughness: 0.3 }), 6.85, 0.4, -1, "x", 10);
  g.add(entero, tramos, brida, sobrante, cobre);
  // estado: "entero" | "tramos" | "brida" | "atado" | "pelado"
  g.userData.estado = (e) => {
    entero.visible = e === "entero"; entero.children.forEach((s, i) => { s.visible = true; s.position.set(11.02, 0.4, -1 + i); s.rotation.set(0, 0, Math.PI / 2); });
    sobrante.position.set(0, 3.2, 3.15); sobrante.rotation.set(-0.8, 0, 0); brida.visible = e === "brida" || e === "atado" || e === "pelado"; sobrante.visible = e === "brida"; cobre.visible = e === "pelado";
    tramos.children[0].scale.y = e === "pelado" ? 0.86 : 1; tramos.children[0].position.x = e === "pelado" ? -1.1 : 0;
  };
  g.userData.sobrantes = entero.children; g.userData.pico = sobrante;
  g.userData.estado("entero"); return g;
}
// Listón con un tornillo de estrella a medio apretar.
export function tornilloPieza() {
  const g = grupo(caja(16, 2.2, 6, mat(0xc9a878, { roughness: 0.85 }), 0, 1.1, 0, 0.2));
  const t = grupo(cil(0.75, 0.75, 0.35, acero, 0, 0.18, 0, "y", 20), cil(0.3, 0.3, 1.4, aceroOscuro, 0, -0.6, 0, "y", 10), caja(0.95, 0.06, 0.18, goma, 0, 0.37, 0, 0), caja(0.18, 0.06, 0.95, goma, 0, 0.37, 0, 0));
  t.position.set(0, 3.2, 0); g.add(t); g.userData.tornillo = t; return g;
}

// ---------- EPI del kit (los modelos del juego «El marcado de tu EPI») ----------
// las mismas gafas, a tamaño de cara: para quien sale en la pantalla del móvil
export const gafasCara = () => modelo("gafas", 1.08);
export function gafas() { const g = grupo(modelo("gafas", 0.62)); g.children[0].rotation.y = 2.6; return g; }
export function guantes() { const a = modelo("guante_trabajo", 0.5), b = modelo("guante_trabajo", 0.5); a.position.set(-2.2, 0, 0); b.scale.x = -0.5; b.position.set(3.2, 0.9, 1); b.rotation.set(0, -0.38, -0.1); return grupo(a, b); }
