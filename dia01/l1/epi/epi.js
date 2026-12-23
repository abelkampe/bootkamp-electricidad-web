// «El marcado de tu EPI» · Día 1, lección 1 (Seguridad), microlearning 5.
// Exploración en 3D: los EPI sobre el banco y, en cada uno, su marcado. Se toca la etiqueta y se ve
// la norma de producto, de qué protege y dónde se usa en el bootcamp.
// Contenido: tabla «El EPI es lo último, no lo primero» de la lección D01-L1.
import { crearHUD, sonidos, esperar } from "../../../comun/juego.js?v=f393f37-2612232033";
import { THREE, RoundedBoxGeometry, crearMundo, crearBanco, rotulo, sombras } from "../../../comun/banco.js?v=f393f37-2612232033";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const hud = crearHUD({ id: "d01l1-epi", nombre: "El marcado de tu EPI" });
try { await Promise.race([document.fonts.load("800 40px Manrope"), esperar(2500)]); } catch { /* fuente del sistema */ }
const m = crearMundo(hud, { luz: [-20, 50, 30] });
const { escena } = m;
crearBanco(escena, { tapete: [70, 36], centro: [0, 4] });

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, ...extra });
const brillo = (color, extra = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.35, clearcoat: 0.5, clearcoatRoughness: 0.3, ...extra });
const caja = (w, h, d, material, x = 0, y = 0, z = 0, r = 0.4) => { const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), material); o.position.set(x, y, z); return o; };

// El marcado, tal como va impreso o grabado en el equipo: CE y la norma.
function marcado(w, h, norma, extra = "", oscuro = false) {
  return rotulo(w, h, (c, W, H) => {
    c.fillStyle = oscuro ? "#1b1d22" : "#fbfbf6"; c.beginPath(); c.roundRect(0, 0, W, H, H * 0.14); c.fill();
    c.strokeStyle = oscuro ? "#6b7078" : "#b9bdc2"; c.lineWidth = 4; c.stroke();
    c.fillStyle = oscuro ? "#e9ebee" : "#15171a"; c.textAlign = "left";
    c.font = `800 ${H * 0.5}px Manrope, sans-serif`; c.fillText("CE", H * 0.14, H * (extra ? 0.36 : 0.52));
    c.textAlign = "right"; c.font = `800 ${H * 0.3}px Manrope, sans-serif`; c.fillText(norma, W - H * 0.14, H * (extra ? 0.34 : 0.54));
    if (extra) { c.textAlign = "center"; c.font = `600 ${H * 0.22}px Manrope, sans-serif`; c.fillText(extra, W / 2, H * 0.78); }
  }, { px: 110, transparente: true, basico: false });
}

// Guantes, bota y gafas están modelados en Blender (scripts/blender/epi_modelos.py) y se cargan como GLB.
// Cada malla trae el nombre de su material («dorso», «yema», «piel»…) y aquí se le pone el del juego.
const cargar = (n) => new Promise((ok, mal) => new GLTFLoader().load(`../../../assets/modelos/${n}.glb`, (g) => ok(g.scene), undefined, mal));
const MODELOS = Object.fromEntries(await Promise.all(["guante_trabajo", "guante_aislante", "bota", "gafas", "casco", "ropa"].map(async (n) => [n, await cargar(n)])));
const MATERIALES = {
  dorso: mat(0x9aa1a9, { roughness: 0.97 }), yema: mat(0xf08a24, { roughness: 0.8 }), puno: mat(0x5d6269, { roughness: 0.97 }), ribete: mat(0xf08a24, { roughness: 0.8 }),
  goma: new THREE.MeshPhysicalMaterial({ color: 0xc9412b, roughness: 0.6, clearcoat: 0.15, sheen: 0.6, sheenColor: 0xff9a7a }),
  piel: mat(0x8a5a2b, { roughness: 0.68 }), puntera: mat(0x3a2412, { roughness: 0.6 }), cuello: mat(0x241a12, { roughness: 0.85 }), suela: mat(0x141416, { roughness: 0.85 }),
  cordon: mat(0xd9b84a, { roughness: 0.9 }), ojal: new THREE.MeshStandardMaterial({ color: 0xc9ccd0, roughness: 0.3, metalness: 1 }),
  casco: brillo(0xf2c21b), ranura: mat(0x17181b), tela: mat(0x1c2f5a, { roughness: 0.95 }), costura: mat(0x16254a, { roughness: 0.95 }), interior: mat(0x0b1226, { roughness: 1, side: THREE.DoubleSide }),
  fluor: mat(0xf2d21b, { roughness: 0.8 }), reflectante: new THREE.MeshStandardMaterial({ color: 0xdfe3e8, roughness: 0.3, metalness: 0.5 }), boton: brillo(0xcfd3d8),
  lente: new THREE.MeshPhysicalMaterial({ color: 0xcfeaff, roughness: 0.05, transparent: true, opacity: 0.36, clearcoat: 1, side: THREE.DoubleSide }), montura: brillo(0x1d2c4a),
};
function modelo(nombre, escala = 1, cambios = {}) {
  const m = MODELOS[nombre].clone(true); m.scale.setScalar(escala);
  m.traverse((o) => { if (o.isMesh) o.material = cambios[o.material.name] || MATERIALES[o.material.name] || o.material; });
  return m;
}
// Un par de guantes: uno sobre el banco y el otro, su simétrico, cruzado encima.
function pareja(nombre, escala) {
  const a = modelo(nombre, escala), b = modelo(nombre, escala), p = new THREE.Group();
  a.position.set(-2.6, 0, 0); b.scale.x = -escala; b.position.set(3.8, 1.15, 1.2); b.rotation.set(0, -0.38, -0.1);
  p.add(a, b); return p;
}

// ---------- Los EPI ----------
// cada uno: nombre, dónde está (kit u obra), la norma, de qué protege, uso en el bootcamp, dónde va el marcado,
// una función que lo construye y devuelve su etiqueta, su sitio en el banco y desde dónde se mira de cerca.
const EPI = [
  { id: "gafas", nombre: "Gafas de protección", donde: "En tu kit", norma: "UNE-EN 166", protege: "Proyecciones mecánicas: esquirlas y recortes.", bootcamp: "Siempre que se corta, se pela o se taladra. No protegen del arco.", sitio: "En la patilla o en la montura.",
    pos: [-25, 0, 9], giro: 0.3, mira: [0.95, 0.55, 0.7], ancho: 17,
    crear(g) {
      g.add(modelo("gafas", 0.95)); // el cristal mira a -Z y las patillas van hacia +Z
      const t = marcado(4.4, 0.9, "EN 166", "", true); t.rotation.y = Math.PI / 2; t.position.set(7.62, 4.25, 8.6); g.add(t); return t;
    } },
  { id: "guantes", nombre: "Guantes de protección mecánica", donde: "En tu kit", norma: "UNE-EN 388", protege: "Riesgos mecánicos, según los niveles que declara el fabricante.", bootcamp: "Son los del kit. <b>No son aislantes</b> ni protegen de cualquier corte o pinchazo.", sitio: "En el dorso o en la etiqueta del puño.",
    pos: [-8, 0, 12], giro: -0.15, mira: [0.15, 1, 0.75], ancho: 20,
    crear(g) {
      g.add(pareja("guante_trabajo", 0.62));
      const t = marcado(3.6, 1.8, "EN 388"); t.rotation.x = -Math.PI / 2; t.position.set(-2.6, 1.2, 0.9); g.add(t); return t;
    } },
  { id: "aislantes", nombre: "Guantes aislantes", donde: "En obra", norma: "UNE-EN 60903", protege: "Contacto eléctrico. Por clases: 00 hasta 500 V y 0 hasta 1000 V en alterna.", bootcamp: "<b>No están en el kit</b>: los usa en obra quien trabaja con riesgo eléctrico autorizado.", sitio: "En el puño, con la clase y el doble triángulo.",
    pos: [9.5, 0, 6.5], giro: 0.12, mira: [0.1, 1, 0.9], ancho: 24,
    crear(g) {
      g.add(pareja("guante_aislante", 0.62));
      const t = rotulo(4.6, 3.2, (c, W, H) => {
        c.fillStyle = "#fbfbf6"; c.beginPath(); c.roundRect(0, 0, W, H, 30); c.fill();
        c.fillStyle = "#15171a"; c.textAlign = "left"; c.font = "800 150px Manrope, sans-serif"; c.fillText("CE", 26, 100);
        c.strokeStyle = "#15171a"; c.lineWidth = 10; c.lineJoin = "round"; // doble triángulo: apto para trabajos en tensión
        for (const d of [0, 46]) { c.beginPath(); c.moveTo(370, 140 - d); c.lineTo(420, 60 - d); c.lineTo(470, 140 - d); c.closePath(); c.stroke(); }
        c.textAlign = "center"; c.font = "800 78px Manrope, sans-serif"; c.fillText("EN 60903", W / 2, 222); c.font = "600 62px Manrope, sans-serif"; c.fillText("Clase 00 · 500 V", W / 2, 302);
      }, { px: 110, basico: false });
      t.rotation.set(-Math.PI / 2, 0, -0.38); t.position.set(1.0, 2.76, 8.2); t.scale.setScalar(0.85); g.add(t); return t; // sobre el puño del guante de arriba
    } },
  { id: "tapones", nombre: "Protección auditiva", donde: "En tu kit", norma: "UNE-EN 352", protege: "El ruido del taladro, la radial o el martillo.", bootcamp: "Los tapones del kit, cuando haya ruido.", sitio: "Son tan pequeños que el marcado va en el estuche o en el envase.",
    pos: [25, 0, 13], giro: -0.3, mira: [0.2, 1, 0.8], ancho: 15,
    crear(g) {
      g.add(caja(7, 2.6, 4.6, new THREE.MeshPhysicalMaterial({ color: 0xf4f6f8, roughness: 0.2, transparent: true, opacity: 0.72, clearcoat: 1 }), 0, 1.3, 0, 0.9));
      const naranja = mat(0xff7a1a, { roughness: 0.9 });
      // dos tapones con cordón: la punta (lo que entra en el oído) mira al estuche y el cordón sale de la base de cada uno
      const cordon = [];
      for (const [x, z, r] of [[-5.9, 2.4, 0.5], [-3.3, 2.9, -0.3]]) {
        const eje = V(Math.sin(r), 0, Math.cos(r)), tp = new THREE.Group(); tp.position.set(x, 0.86, z); tp.rotation.y = r;
        const cuerpo = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.86, 2.3, 20), naranja); cuerpo.rotation.x = -Math.PI / 2;
        const punta = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 10), naranja); punta.position.z = -1.15;
        const base = new THREE.Mesh(new THREE.SphereGeometry(0.86, 20, 10), naranja); base.scale.z = 0.35; base.position.z = 1.15;
        const vastago = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.7, 10), mat(0x2a6fdb)); vastago.rotation.x = Math.PI / 2; vastago.position.z = 1.6;
        tp.add(cuerpo, punta, base, vastago); g.add(tp);
        cordon.push([V(x, 0.86, z).addScaledVector(eje, 1.9), V(x, 0.5, z).addScaledVector(eje, 3.4)]);
      }
      const [a, b] = cordon;
      g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a[0], a[1], V(-8.2, 0.22, 7.4), V(-5.6, 0.22, 9.6), V(-2.4, 0.22, 8.6), b[1], b[0]]), 48, 0.13, 6), mat(0x2a6fdb)));
      const t = marcado(5, 2.2, "EN 352"); t.rotation.x = -Math.PI / 2; t.position.set(0, 2.63, 0); g.add(t); return t;
    } },
  { id: "casco", nombre: "Casco aislante para electricistas", donde: "En obra", norma: "UNE-EN 50365", protege: "Golpes y contacto eléctrico en la cabeza hasta 1000 V.", bootcamp: "No está en el kit: es equipo de obra.", sitio: "Moldeado o grabado en el propio casco, nunca en una pegatina.",
    pos: [-18, 0, -9.5], giro: 0.25, mira: [0.55, 0.4, 1], ancho: 16,
    crear(g) {
      g.add(modelo("casco", 0.92)); // la visera mira a +Z
      const t = marcado(3.6, 1.3, "EN 50365", "1000 V"); t.position.set(0, 2.0, 8.6); t.rotation.x = -0.16; g.add(t); return t;
    } },
  { id: "ropa", nombre: "Ropa de protección contra el arco", donde: "En obra", norma: "UNE-EN IEC 61482-2", protege: "Quemaduras por arco eléctrico.", bootcamp: "No está en el kit: se usa en obra, en cuadros con mucha energía.", sitio: "En la etiqueta interior, junto al cuello.",
    pos: [2, 0, -8.5], giro: -0.06, mira: [0.05, 1, 0.75], ancho: 11, foco: 1,
    crear(g) {
      g.add(modelo("ropa")); // doblada, con el cuello hacia -Z
      const t = marcado(3.2, 1.5, "EN IEC", "61482-2"); t.rotation.x = -Math.PI / 2; t.position.set(0, 4.22, -3.95); g.add(t); return t; // la etiqueta del cuello, delante del arco de atrás
    } },
  { id: "calzado", nombre: "Calzado de seguridad", donde: "En obra", norma: "UNE-EN ISO 20345", protege: "Golpes en la puntera y, si lo declara, perforación.", bootcamp: "No está en el kit: es equipo de obra.", sitio: "En la etiqueta de la lengüeta o en el interior.",
    pos: [24, 0, -6], giro: -0.5, mira: [1, 0.5, 0.35], ancho: 20,
    crear(g) {
      // por la boca se ve el interior: el forro y la piel se pintan por las dos caras, o se vería la mesa a través
      const bota = modelo("bota", 0.6, { ribete: mat(0xc9a35a, { roughness: 0.8 }), interior: mat(0x1a120b, { roughness: 1, side: THREE.DoubleSide }), piel: mat(0x8a5a2b, { roughness: 0.68, side: THREE.DoubleSide }) }); bota.position.y = 0.57; g.add(bota); // la puntera mira a +X
      const t = marcado(2.5, 1.4, "EN ISO", "20345"); t.rotation.order = "YXZ"; t.rotation.set(-0.12, Math.PI / 2, 0); t.position.set(-1.18, 10.3, 0); g.add(t); return t;
    } },
];

const tmp = new THREE.Vector3();
for (const e of EPI) {
  e.g = new THREE.Group(); e.g.position.set(...e.pos); e.g.rotation.y = e.giro;
  e.etiqueta = e.crear(e.g); escena.add(sombras(e.g)); e.etiqueta.castShadow = false;
  // cartelito de cinta: si es del kit o de obra
  const cinta = rotulo(e.donde === "En tu kit" ? 5 : 5.6, 1.7, (c, W, H) => { c.fillStyle = e.donde === "En tu kit" ? "#5cc7ac" : "#f3e9c6"; c.fillRect(0, 0, W, H); c.fillStyle = "#101a36"; c.font = `800 ${H * 0.6}px Manrope, sans-serif`; c.fillText(e.donde === "En tu kit" ? "KIT" : "OBRA", W / 2, H / 2 + 4); }, { transparente: false, basico: false });
  cinta.rotation.x = -Math.PI / 2; cinta.rotation.z = (Math.random() - 0.5) * 0.12; cinta.position.set(e.pos[0], 0.04, e.pos[2] + (e.id === "ropa" ? 8.6 : e.id === "casco" ? 12.5 : e.id === "calzado" ? 6 : e.id === "aislantes" ? 15.5 : e.id === "gafas" ? 12.2 : 6.5)); cinta.receiveShadow = true; escena.add(cinta);
}
escena.updateMatrixWorld(true);
for (const e of EPI) { e.punto = e.etiqueta.getWorldPosition(new THREE.Vector3()); e.centro = e.g.getWorldPosition(new THREE.Vector3()); }

const GENERAL = (v) => ({ o: [0, 2, 4], d: [0, 1.25, 1], w: v ? 70 : 76, h: v ? 46 : 40 });
// De cerca, la cámara se pone de frente al marcado: mira a lo largo de su normal, un poco desde arriba, y
// encuadra unas tres veces el ancho de la etiqueta. (Si la etiqueta está tumbada, se mira casi desde el cenit.)
for (const e of EPI) {
  const n = new THREE.Vector3(0, 0, 1).applyQuaternion(e.etiqueta.getWorldQuaternion(new THREE.Quaternion()));
  e.frente = (n.y > 0.7 ? n.clone().add(V(0, 0, 0.5)) : n.clone().add(V(0, 0.38, 0.12))).normalize().toArray();
  e.encuadre = THREE.MathUtils.clamp(e.etiqueta.geometry.parameters.width * e.etiqueta.scale.x * 3.3, 9.5, 15);
}
const CERCA = (e) => () => ({ o: e.punto.toArray(), d: e.frente, w: e.encuadre, h: e.encuadre * 0.8 });

// ---------- Puntos sobre cada marcado ----------
const estilo = document.createElement("style");
estilo.textContent = `.poi{position:fixed;left:0;top:0;z-index:6;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;display:grid;place-items:center;pointer-events:none;background:var(--yellow);color:var(--navy-deep);font:800 15px/1 Manrope,sans-serif;box-shadow:0 6px 16px rgba(0,0,0,.45);animation:latido 1.4s ease-out infinite;transition:opacity .25s}.poi.visto{background:var(--teal);animation:none}.poi.fuera{opacity:0}`;
document.head.append(estilo);
for (const e of EPI) { e.el = document.createElement("div"); e.el.className = "poi"; e.el.textContent = "CE"; document.body.append(e.el); }
let enfocado = null;
m.alFotograma = () => { for (const e of EPI) { const p = m.aPantalla(e.punto); e.el.style.transform = `translate(${p.x}px, ${p.y}px)`; e.el.classList.toggle("fuera", !!enfocado); } };

async function jugar() {
  hud.reiniciar(); enfocado = null;
  for (const e of EPI) { e.visto = false; e.el.className = "poi"; e.el.textContent = "CE"; }
  for (;;) {
    const vistos = EPI.filter((e) => e.visto).length;
    hud.progreso(EPI.length, vistos); m.mirar(GENERAL); enfocado = null;
    hud.paso(`${vistos} de ${EPI.length} marcados`, "El marcado de tu EPI", vistos === 0
      ? "El EPI es lo último que te protege, y solo protege de lo que dice su marcado. <b>Toca el marcado</b> de cada equipo para leerlo."
      : vistos < EPI.length ? "Toca otro <b>marcado</b>. Los verdes ya los has leído." : "Ya los has leído todos. Puedes repasar cualquiera o terminar.");
    const eleccion = await Promise.race([
      m.tocar(EPI.map((e) => ({ id: e.id, pos: e.punto, r: 5, min: 44, epi: e }))),
      vistos === EPI.length ? hud.opciones([{ t: "Terminar", id: "fin" }], { conToque: false }) : new Promise(() => {}),
    ]);
    hud.sinOpciones(); m.sinToque();
    if (eleccion.id === "fin") break;
    const e = eleccion.epi; enfocado = e; sonidos.carta();
    m.mirar(CERCA(e));
    hud.paso(e.donde, e.nombre, `Marcado: <b>CE</b> y norma <b>${e.norma}</b>. ${e.sitio}<br><b>Protege de:</b> ${e.protege}<br><b>En el bootcamp:</b> ${e.bootcamp}`);
    if (!e.visto) { e.visto = true; e.el.className = "poi visto"; e.el.textContent = "✓"; sonidos.bravo(); }
    const quedan = EPI.filter((q) => !q.visto).length;
    await hud.opciones([{ t: quedan ? `Buscar otro marcado · quedan ${quedan}` : "Ver todos" }]);
    hud.sinOpciones();
  }
  enfocado = EPI[0]; m.mirar(GENERAL);
  hud.paso("Antes de usar cualquier EPI", "CE, folleto y maestro", "Todos llevan <b>marcado CE</b> y el folleto del fabricante. La norma no lo dice todo: cuentan los niveles que declara ese modelo concreto. Antes de la práctica, tu maestro comprueba el modelo, el marcado y las instrucciones. Y recuerda: <b>nada de tu kit es aislante</b>.");
  await hud.opciones([{ t: "Entendido" }]); hud.sinOpciones();
  await hud.bravo("¡Bravo!", "El EPI protege de lo que dice su marcado");
  hud.progreso(EPI.length, EPI.length);
  hud.final({ titulo: "¡Marcados leídos!", remate: "Sabes dónde mirar y qué protege cada equipo.", botones: [{ t: "Siguiente · ¿Se toca o no se toca?", href: "../limites/" }, { t: "Volver a explorar", sec: true, accion: jugar }] });
}

window.__j = { m, hud, punto: (id) => m.aPantalla(EPI.find((e) => e.id === id).punto), ids: EPI.map((e) => e.id) };
m.mirar(GENERAL, true); m.empezar(); hud.lista();
jugar();
