// «El almacén» · Día 1, lección 2 (Puesto, orden y herramientas manuales).
// Nivel 1, el juego, en dos rondas: cada cosa a su zona (arrastrando) y la herramienta de cada tarea; termina con el cierre de jornada.
// Nivel 2: el test de 8 preguntas de la lección (aprobado con 6; las de seguridad vuelven a salir hasta acertarlas).
// Contenido: lección D01-L2 · 2 · Lección · rev1. Solo herramientas del HomeKit; ninguna pantalla enseña a pelar con el cúter.
import { crearHUD, sonidos, esperar } from "../../../comun/juego.js?v=f393f37-2612232033";
import { THREE, crearMundo, crearBanco, sombras } from "../../../comun/banco.js?v=f393f37-2612232033";
import { hacerTest } from "../../../comun/test.js?v=f393f37-2612232033";
import * as H from "./herramientas.js?v=f393f37-2612232033";
import { crearPersona } from "../../../comun/persona.js?v=f393f37-2612232033";

const hud = crearHUD({ id: "d01l2-almacen-1", nombre: "El almacén", leccion: "Día 1 · Lección 2 · Puesto y herramientas" });
try { await Promise.race([document.fonts.load("800 40px Manrope"), esperar(2500)]); } catch { /* fuente del sistema */ }
const m = crearMundo(hud, { luz: [-22, 54, 30] });
const { escena } = m;
const V = H.V, giro = (y, x = 0) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, 0, "YXZ"));

// La mesa se ordena de dos maneras: apaisada (las tres zonas en fila) o, en el móvil en vertical, más estrecha y más honda.
const vertical = window.innerWidth < window.innerHeight;
const L = vertical
  ? { almacenaje: [-15, 13], trabajo: [14.5, 3], residuos: [14.5, 31], fuera: [-17, -40], soporte: [19, -40], monton: [0, -24], dRes: [28, 18], cajaRes: [-5.5, 0], bote: [9, 2] }
  : { almacenaje: [-28.5, 9], trabajo: [0, 9], residuos: [27, 9], fuera: [-27, -19], soporte: [27, -19], monton: [0, -19], dRes: [22, 26], cajaRes: [-2.5, -2.5], bote: [7, 9] };
const en = (zona, dx = 0, dz = 0) => [L[zona][0] + dx, L[zona][1] + dz];
crearBanco(escena, { tapete: [28, 26], centro: L.trabajo });

const VISTA = vertical ? () => ({ o: [0, 2, -2], d: [0, 1.25, 1], w: 66, h: 88 }) : () => ({ o: [-1.5, 2, -1], d: [0, 1.25, 1], w: 92, h: 52 });
// para trabajar: solo las tres zonas, sin la fila del fondo
const VISTA_FRENTE = vertical ? () => ({ o: [0, 1, 14], d: [0, 1.25, 1], w: 66, h: 56 }) : () => ({ o: [-1.5, 1, 9], d: [0, 1.25, 1], w: 90, h: 34 });
const VISTA_TRABAJO = () => ({ o: [L.trabajo[0], 2, L.trabajo[1]], d: [0, 1.15, 1], w: vertical ? 40 : 60, h: 30 });
const cerca = (x, z, w = 26) => () => ({ o: [x, 2, z], d: [0, 1.05, 1], w, h: w * 0.6 });

// ---------- Las zonas del puesto ----------
// c: centro; w × d: lo que ocupa en la mesa (cm). `bote` y `soporte` son puntos, no rectángulos.
const ZONAS = {
  almacenaje: { c: L.almacenaje, w: 26, d: 32, nombre: "ALMACENAJE", color: 0x2a6fdb },
  trabajo: { c: L.trabajo, w: 28, d: 26, nombre: "ZONA DE TRABAJO", color: 0x5cc7ac },
  residuos: { c: L.residuos, w: L.dRes[0], d: L.dRes[1], nombre: "RESIDUOS", color: 0xe7566d },
  fuera: { c: L.fuera, w: 20, d: 13, nombre: "FUERA DEL PUESTO", color: 0x8a94a8 },
  bote: { c: en("residuos", ...L.bote), radio: 6 },
  soporte: { c: L.soporte, radio: 8.5 },
};
const CAJA_RES = en("residuos", ...L.cajaRes);
const luces = {}; let soporteMovil = null;
{
  const a = H.bandeja(26, 32, 0x2a6fdb); a.position.set(L.almacenaje[0], 0, L.almacenaje[1]); escena.add(sombras(a));
  const f = H.bandeja(20, 13, 0x8a94a8, 1.1); f.position.set(L.fuera[0], 0, L.fuera[1]); escena.add(sombras(f));
  const r = H.caja(L.dRes[0], 0.24, L.dRes[1], H.mat(0x3a2530, { roughness: 0.9 }), L.residuos[0], 0.12, L.residuos[1], 0.1); r.receiveShadow = true; escena.add(r);
  const cajaRes = H.cajaResiduos(); cajaRes.position.set(CAJA_RES[0], 0.24, CAJA_RES[1]); escena.add(sombras(cajaRes));
  const sop = H.soporte(); sop.scale.y = 0.55; sop.position.set(L.soporte[0], 0, L.soporte[1]); escena.add(sombras(sop)); soporteMovil = sop;
  for (const [k, z] of Object.entries(ZONAS)) {
    if (z.nombre) { const c = H.cartel(z.nombre, Math.min(z.w - 3, 17), "#" + z.color.toString(16).padStart(6, "0"), k === "almacenaje" ? "#ffffff" : "#06122a"); c.position.set(z.c[0], 5.2, z.c[1] - z.d / 2 - 0.6); escena.add(sombras(c, true, false)); }
    // el brillo que avisa de que se va a soltar aquí
    const w = z.w || z.radio * 1.7, d = z.d || z.radio * 1.7;
    const luz = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ color: 0xedcd45, transparent: true, opacity: 0, depthWrite: false }));
    luz.rotation.x = -Math.PI / 2; luz.position.set(z.c[0], k === "almacenaje" || k === "fuera" ? 0.6 : 0.32, z.c[1]); escena.add(luz); luces[k] = luz;
  }
}
const bote = H.bote(); bote.position.set(ZONAS.bote.c[0], 0.24, ZONAS.bote.c[1]); escena.add(sombras(bote));
function zonaDe(p) {
  for (const k of ["bote", "soporte"]) if (Math.hypot(p.x - ZONAS[k].c[0], p.z - ZONAS[k].c[1]) < ZONAS[k].radio) return k;
  for (const k of ["almacenaje", "trabajo", "residuos", "fuera"]) { const z = ZONAS[k]; if (Math.abs(p.x - z.c[0]) < z.w / 2 + 1.5 && Math.abs(p.z - z.c[1]) < z.d / 2 + 1.5) return k; }
  return null;
}
let zonaViva = null;
const resaltar = (k) => { zonaViva = k; };

// ---------- Las cosas ----------
// zona: dónde va en la ronda 1. casa: [dx, y, dz, giro] respecto al centro de su zona. ini: [dx, dz, giro] en el desorden
// del principio, respecto al montón (o a la zona de trabajo, con `sobre`). guardado: dónde acaba en el cierre de jornada.
const sitio = (zona, [dx, y, dz, g]) => [...en(zona, dx, dz).slice(0, 1), y, en(zona, dx, dz)[1], g];
const COSAS = [
  { id: "cuter", nombre: "Cúter", el: "El cúter", hacer: H.cuter, zona: "trabajo", casa: [-6.5, 0, 8.2, 0.06], ini: [-2, 6, 0.5], guardado: [-6, 0.5, 11.6, 0] },
  { id: "flexo", nombre: "Flexómetro", el: "El flexómetro", hacer: H.flexometro, zona: "trabajo", casa: [9.5, 0, 8, -0.3], ini: [-11, 0.5, 0.4], guardado: [7, 0.5, 12.5, -0.2] },
  { id: "lapiz", nombre: "Lápiz de albañil", el: "El lápiz", hacer: H.lapiz, zona: "trabajo", casa: [-2, 0, 11.8, 0.04], ini: [10, -5.5, 0.5], guardado: [-6, 0.5, 14.6, 0] },
  { id: "nivel", nombre: "Nivel torpedo", el: "El nivel", hacer: H.nivel, zona: "almacenaje", casa: [-10.5, 0.5, -3.6, Math.PI / 2], ini: [1.5, -7.5, 0.08] },
  { id: "destornillador", nombre: "Destornillador de estrella", el: "El destornillador", hacer: () => H.destornillador(false), zona: "almacenaje", casa: [-6.5, 0.5, -3.6, Math.PI / 2], ini: [6, 0, -0.6] },
  { id: "plano", nombre: "Destornillador plano", el: "El destornillador", hacer: () => H.destornillador(true), zona: "almacenaje", casa: [2.5, 0.5, 8.4, 0], ini: [3, 3.5, 1.2] },
  { id: "alicate", nombre: "Alicate universal", el: "El alicate", hacer: H.alicate, zona: "almacenaje", casa: [-1.1, 0.5, -4.6, Math.PI / 2], ini: [-12, 5.5, 0.9] },
  { id: "pelacables", nombre: "Pinza pelacables", el: "La pinza pelacables", hacer: H.pelacables, zona: "almacenaje", casa: [7, 0.5, -4.6, Math.PI / 2], ini: [-5, -2.5, -0.3] },
  { id: "recortes", nombre: "Recortes de cable", el: "Los recortes", hacer: H.recortes, zona: "residuos", casa: [L.cajaRes[0] - 1.9, 0.55, L.cajaRes[1] - 0.9, 0.4], ini: [-8, 9.5, 0], sobre: "trabajo" },
  { id: "picos", nombre: "Picos de brida", el: "Los picos de brida", hacer: H.picos, zona: "residuos", casa: [L.cajaRes[0] + 2.5, 0.55, L.cajaRes[1] + 1.9, -0.3], ini: [4.5, 10.6, 0.3], sobre: "trabajo" },
  { id: "cuchillas", nombre: "Cuchillas usadas", el: "Las cuchillas usadas", hacer: H.cuchillas, zona: "bote", casa: [L.bote[0], 0.7, L.bote[1], 0.6], ini: [11, 8.6, 0.2], sobre: "trabajo" },
  { id: "vaso", nombre: "Vaso con bebida", el: "El vaso", hacer: H.vaso, zona: "fuera", casa: [0, 0.5, 0, 0], ini: [vertical ? 11 : 14, 0.8, 0] },
  { id: "movil", nombre: "Móvil", el: "El móvil", hacer: H.movil, zona: "soporte", casa: [0, 11.96, 0.3, 0], ini: [vertical ? 11 : 14, 8.7, 0] },
];
for (const c of COSAS) {
  const z = c.zona === "bote" ? "residuos" : c.zona;
  c.casa = sitio(z, c.casa); if (c.guardado) c.guardado = sitio("almacenaje", c.guardado);
  c.ini = [...en(c.sobre || "monton", c.ini[0], c.ini[1]), c.ini[2]];
}
const cosa = {};
for (const c of COSAS) { c.obj = sombras(c.hacer()); escena.add(c.obj); cosa[c.id] = c; }
// El móvil graba: en su pantalla sales tú, de cintura para arriba, con las manos en la mesa (y con gafas desde que te las pones).
const quien = crearPersona(m, { pos: [L.trabajo[0], vertical ? 52 : 34], movil: () => cosa.movil.obj.position.clone().add(V(0, 8, 0)), gafas: H.gafasCara() });
cosa.movil.obj.userData.pantalla.material = new THREE.MeshBasicMaterial({ map: quien.textura, toneMapped: false });
const INCLINADO = giro(0, -0.3), EN_SOPORTE = giro(0, -0.1);
const quatCasa = (c, sitio = c.casa) => (c.id === "movil" ? EN_SOPORTE : giro(sitio[3]));
function dejar(c, sitio, quat) { c.obj.position.set(sitio[0], sitio[1], sitio[2]); c.obj.quaternion.copy(quat); c.obj.scale.setScalar(sitio === c.casa && (c.id === "cuchillas" || c.zona === "residuos") ? 0.8 : 1); }
const alDesorden = (c) => { c.obj.position.set(c.ini[0], 0, c.ini[1]); c.obj.quaternion.copy(c.id === "movil" ? INCLINADO : giro(c.ini[2])); c.obj.scale.setScalar(1); };

// ---------- Piezas de trabajo ----------
const PIEZA = V(L.trabajo[0], 0, L.trabajo[1] - 3.5);
const carton = sombras(H.carton()), cable = sombras(H.cablePieza()), liston = sombras(H.tornilloPieza());
for (const p of [carton, cable, liston]) { p.position.copy(PIEZA); escena.add(p); }
cable.position.y = 0.05; cable.position.x -= 3; // a la izquierda: los mangos del alicate no chocan con lo que hay en la mesa
const residuos2 = [{ id: "recortes2", nombre: "Recortes de cable", zona: "residuos", obj: sombras(H.recortes()), casa: [CAJA_RES[0] + 1, 0.9, CAJA_RES[1] - 1.9, 1.2] }, { id: "picos2", nombre: "Picos de brida", zona: "residuos", obj: sombras(H.picos()), casa: [CAJA_RES[0] - 1.1, 0.9, CAJA_RES[1] + 2.5, 0.9] }];
for (const r of residuos2) escena.add(r.obj);
// El EPI de la lección (etiqueta ámbar): gafas y guantes de trabajo. Se ponen antes de la primera tarea.
const EPI = [{ id: "gafas", nombre: "Gafas de protección", obj: sombras(H.gafas()), dx: -5 }, { id: "guantes", nombre: "Guantes de trabajo", obj: sombras(H.guantes()), dx: 5 }];
for (const e of EPI) escena.add(e.obj);
function soloPieza(p) { for (const q of [carton, cable, liston]) q.visible = q === p; m.renderer.shadowMap.needsUpdate = true; }

function preparar(ordenado) {
  for (const c of COSAS) { if (ordenado) dejar(c, c.casa, quatCasa(c)); else alDesorden(c); }
  cosa.cuter.obj.userData.cuchilla(false);
  carton.userData.estado(0); cable.userData.estado("entero"); liston.userData.tornillo.position.y = 3.2; soloPieza(carton);
  for (const r of residuos2) r.obj.visible = false;
  for (const e of EPI) e.obj.visible = false;
  quien.gafas(ordenado);
  bote.userData.tapa.position.y = 7.5;
  hud.globo(null); hud.pildora(null); hud.sinOpciones(); m.sinArrastre(); m.sinToque(); resaltar(null); cogido = null;
  m.renderer.shadowMap.needsUpdate = true;
}

// ---------- Arrastrar ----------
let cogido = null; // lo que se lleva en la mano: se enseña su nombre
async function coger(lista) {
  const r = await m.arrastrar(lista.map((c) => ({ id: c.id, obj: c.obj, r: c.id === "movil" || c.id === "vaso" ? 6 : 5.5 })), {
    alCoger: (o) => { cogido = lista.find((c) => c.id === o.id); sonidos.carta(); },
    alMover: (p) => resaltar(zonaDe(p)),
  });
  cogido = null; resaltar(null);
  return { ...r, cosa: lista.find((c) => c.id === r.id), zona: zonaDe(r.pos) };
}
const volver = (r) => m.llevar(r.obj, r.desde, { dur: 0.35, arco: 2 });
async function colocar(c, sitio = c.casa) {
  sonidos.clavija();
  if (c.zona === "bote") {
    const tapa = bote.userData.tapa;
    await m.animar(0.25, (u) => { tapa.position.y = 7.5 + u * 5; tapa.position.x = u * 4; });
    await m.llevar(c.obj, V(sitio[0], sitio[1], sitio[2]), { quat: giro(sitio[3]), arco: 9, dur: 0.6, escala: 0.8 });
    await m.animar(0.25, (u) => { tapa.position.y = 12.5 - u * 5; tapa.position.x = 4 - u * 4; });
    sonidos.clavija(); return;
  }
  await m.llevar(c.obj, V(sitio[0], sitio[1], sitio[2]), { quat: quatCasa(c, sitio), arco: c.id === "movil" ? 3 : 5, dur: 0.5, escala: c.zona === "residuos" ? 0.8 : 1 });
}

// ---------- Ronda 1 · Cada cosa a su zona ----------
function motivo(c, z) {
  if (c.id === "vaso") return "Nada de comida ni de bebidas en el puesto: el vaso, fuera.";
  if (c.id === "movil") return "El móvil va en un soporte fijo y estable, que no esté encima de la zona de corte y que enfoque bien la mesa.";
  if (z === "fuera") return `${c.el} es de tu puesto: tiene su zona.`;
  if (z === "soporte") return "En el soporte va el móvil, fijo y enfocando la mesa.";
  if (c.id === "cuchillas") return "Las cuchillas usadas van a un bote rígido con tapa, aparte de los recortes, para que nadie se corte al vaciar la bolsa.";
  if (c.zona === "residuos") return "Los recortes de cable y los trozos de brida van a la zona de residuos: a un lado de la zona de trabajo, nunca encima de ella.";
  if (z === "residuos" || z === "bote") return `${c.el} no es un residuo: se guarda limpio en su sitio.`;
  if (c.zona === "trabajo") return `${c.el} lo vas a usar ahora, para medir, marcar y cortar: va en la zona de trabajo.`;
  return `En la zona de trabajo solo está lo que vas a usar en ese momento. ${c.el}, a almacenaje.`;
}
const AL_ACERTAR = {
  cuchillas: "Al bote rígido con tapa, aparte de los recortes: así nadie se corta al vaciar la bolsa.",
  movil: "En un soporte fijo, estable, fuera de la zona de corte y enfocando la mesa.",
  vaso: "Nada de comida ni de bebidas en el puesto.",
};
async function ronda1() {
  m.mirar(VISTA); hud.progreso(3, 0);
  hud.paso("Ronda 1 de 2 · Cada cosa a su sitio", "Monta tu puesto", "Vas a <b>medir, marcar y cortar una ventana</b> en el cartón. Arrastra cada cosa a su zona. En la de trabajo, solo lo que vas a usar ahora.");
  const quedan = new Set(COSAS);
  while (quedan.size) {
    hud.pildora(quedan.size === 1 ? "Falta 1 cosa" : `Faltan ${quedan.size} cosas`);
    const r = await coger([...quedan]);
    if (!r.zona) { await volver(r); continue; }
    if (r.zona !== r.cosa.zona) { hud.pista(motivo(r.cosa, r.zona)); await volver(r); continue; }
    quedan.delete(r.cosa); await colocar(r.cosa);
    if (AL_ACERTAR[r.id]) hud.pista(AL_ACERTAR[r.id], false, 5200);
  }
  hud.pildora(null);
  await hud.bravo("¡Puesto montado!", "Trabajo, almacenaje y residuos");
}

// ---------- Ronda 2 · La herramienta de cada tarea ----------
const HERRAMIENTAS = ["cuter", "flexo", "lapiz", "nivel", "destornillador", "plano", "alicate", "pelacables"];
const TAREAS = [
  { t: "Medir 10 cm en el cartón", uso: "medir", ok: "flexo", no: "Para medir, el flexómetro: los números grandes son centímetros y cada rayita, un milímetro.", bien: "Mide dos veces y corta una. Y mide siempre desde el mismo canto, no desde la marca anterior: los errores se suman." },
  { t: "Marcar la medida", uso: "marcar", ok: "lapiz", no: "Se marca con el lápiz de albañil.", hecho: () => carton.userData.estado(1), bien: "Una marca fina: una «V» con la punta justo en la medida. Un borrón gordo te mete un error de varios milímetros." },
  { t: "Comprobar que la línea está horizontal", uso: "nivelar", ok: "nivel", no: "Eso lo dice el nivel torpedo, con su burbuja.", bien: "Cuando la burbuja está centrada entre las dos rayas, está nivelado. Y se comprueba el nivel: se gira 180° sobre el mismo sitio y se vuelve a leer. Si la burbuja no queda igual, el nivel está descalibrado." },
  { t: "Cortar la ventana en el cartón", uso: "cortarCarton", ok: "cuter", no: "El cartón se corta con el cúter, apoyado en la mesa y con un cartón de sacrificio debajo.", gesto: true, hecho: () => carton.userData.estado(2), bien: "En varias pasadas, sin apretar. Y en cuanto terminas, recoges la cuchilla: un cúter abierto en la mesa es un corte esperando." },
  { t: "Cortar tres tramos de cable", uso: "cortarCable", ok: "alicate", pieza: cable, estado: "entero", no: "El cable se corta con el alicate universal, en su zona de corte.", hecho: () => cable.userData.estado("tramos"), bien: "Cerca del eje, en ángulo recto y con un gesto firme. Sujeta el trozo que cae: los recortes salen disparados, y por eso llevas gafas." },
  { t: "Cortar el sobrante de la brida", uso: "brida", ok: "alicate", pieza: cable, estado: "brida", no: "El kit no trae alicate de corte: la brida se corta con el alicate universal.", hecho: () => cable.userData.estado("atado"), bien: "A ras, sin dejar pico: un pico de brida corta como una cuchilla. Pasa el dedo para comprobarlo." },
  { t: "Quitar el aislamiento de la punta de un cable", uso: "pelar", ok: "pelacables", pieza: cable, estado: "atado", no: "Para eso está la pinza pelacables.", mal: { cuter: "Con el cúter, no: marcas el cobre, el cable se debilita y se acaba rompiendo justo por ahí. Para eso está la pinza pelacables." }, hecho: () => cable.userData.estado("pelado"), bien: "La pinza pelacables quita el aislamiento sin dañar el cobre. Hoy solo la conoces: pelar y hacer terminaciones se aprende el día 6." },
  { t: "Apretar un tornillo de estrella", uso: "atornillar", ok: "destornillador", pieza: liston, no: "Un tornillo se aprieta con el destornillador, y con la punta que encaja.", mal: { plano: "Es un tornillo de estrella: la punta plana no encaja entera. Resbala, se come la cabeza del tornillo y se te escapa la mano." }, bien: "La punta tiene que encajar entera en el tornillo. Empujas hacia el tornillo mientras giras, con la otra mano fuera de la trayectoria." },
];
const GESTOS = [
  { t: "Toda la cuchilla fuera, para cortar de una pasada", pista: "Saca solo la cuchilla mínima que necesita el material." },
  { t: "Hacia mí, para controlar mejor el corte", pista: "Siempre hacia fuera del cuerpo: si la cuchilla se escapa, se va al aire y no a tu mano." },
  { t: "Cuchilla corta, corte hacia fuera y la mano que sujeta, detrás de la cuchilla", bien: true },
];
// Cada herramienta hace su gesto de verdad sobre la pieza. Devuelve, si hace falta, cómo deshacerlo antes de guardarla.
const TAPA = 1.12; // la cara de arriba del cartón
const Q = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, "YXZ"));
const EJE_X = V(1, 0, 0), EJE_Y = V(0, 1, 0), EJE_Z = V(0, 0, 1), girado = (eje, a, q) => new THREE.Quaternion().setFromAxisAngle(eje, a).multiply(q);
const P = (dx, y, dz) => PIEZA.clone().add(V(dx, y, dz));
const sombra = () => { m.renderer.shadowMap.needsUpdate = true; };
// coloca el objeto para que su punto `local` (la punta, el filo…) caiga justo en `mundo`
const conPunta = (obj, q, local, mundo) => { obj.quaternion.copy(q); obj.position.copy(mundo).sub(local.clone().applyQuaternion(q)); sombra(); };
const irA = (obj, q, local, mundo, dur = 0.45, arco = 3) => m.llevar(obj, mundo.clone().sub(local.clone().applyQuaternion(q)), { quat: q, dur, arco });
const recta = (obj, q, local, a, b, dur, alAvanzar) => m.animar(dur, (u) => { const p = a.clone().lerp(b, u); conPunta(obj, q, local, p); if (alAvanzar) alAvanzar(p, u); });
// el apretón del alicate: un giro corto sobre su propio eje
const apreton = (obj, q, local, mundo, eje) => { sonidos.clavija(); return m.animar(0.22, (u) => conPunta(obj, girado(eje, Math.sin(u * Math.PI) * 0.16, q), local, mundo)); };
const VENTANA = 4.7, ESQ = [[-VENTANA, -VENTANA], [VENTANA, -VENTANA], [VENTANA, VENTANA], [-VENTANA, VENTANA]];
const USOS = {
  // La uña se engancha y la caja se aleja: la cinta sale hasta los 10 cm.
  async medir(c) {
    const o = c.obj, x0 = PIEZA.x + VENTANA - 7.85;
    await m.llevar(o, V(x0, TAPA, PIEZA.z - 3.2), { quat: giro(0), dur: 0.45, arco: 3 }); sonidos.clavija();
    let tic = 0; await m.animar(1.3, (u) => { const d = 5.9 * (u * u * (3 - 2 * u)); o.position.x = x0 - d; o.userData.sacar(d); const n = Math.floor(d); if (n !== tic) { tic = n; sonidos.teclaMuda(); } sombra(); });
    return async () => { await m.animar(0.25, (u) => { o.userData.sacar(5.9 * (1 - u)); o.position.x = x0 - 5.9 * (1 - u); }); sonidos.clavija(); };
  },
  // La mina recorre los cuatro lados y la línea va apareciendo detrás.
  async marcar(c) {
    const q = Q(0, 2.5, -0.5), punta = V(9.6, 0.1, 0), en = ([x, z]) => P(x, TAPA, z);
    await irA(c.obj, q, punta, en(ESQ[0]));
    for (let i = 0; i < 4; i++) { const a = ESQ[i], b = ESQ[(i + 1) % 4]; let ant = a; sonidos.teclaMuda(); await recta(c.obj, q, punta, en(a), en(b), 0.5, (p) => { const n = [p.x - PIEZA.x, p.z - PIEZA.z]; carton.userData.linea(ant[0], ant[1], n[0], n[1]); ant = n; }); }
  },
  // Apoyado sobre la línea; la cámara se acerca a la burbuja. Después se gira 180° en el mismo sitio y se vuelve a leer.
  async nivelar(c) {
    const o = c.obj, sitio = P(0, TAPA, -VENTANA);
    await m.llevar(o, sitio, { quat: giro(0), dur: 0.5, arco: 3 }); sonidos.clavija();
    m.mirar(cerca(sitio.x, sitio.z + 1, 12));
    await m.animar(0.7, (u) => { o.quaternion.copy(Q(0, 0, Math.sin(u * 9) * 0.035 * (1 - u))); sombra(); });
    await esperar(900);
    // comprobar el nivel: se gira 180° sobre el mismo sitio y se vuelve a leer
    m.mirar(VISTA_TRABAJO); await esperar(350);
    await m.animar(0.9, (u) => { const k = u * u * (3 - 2 * u); o.position.y = sitio.y + Math.sin(k * Math.PI) * 2.2; o.quaternion.copy(giro(k * Math.PI)); sombra(); }); sonidos.clavija();
    m.mirar(cerca(sitio.x, sitio.z + 1, 12)); await esperar(900);
  },
  // Cuchilla corta, hacia fuera del cuerpo y en dos pasadas por lado.
  async cortarCarton(c) {
    const filo = V(10.3, 0.6, 0.9), en = ([x, z]) => P(x, TAPA, z);
    const LADOS = [[ESQ[3], ESQ[0], Q(0, Math.PI / 2, -0.32)], [ESQ[2], ESQ[1], Q(0, Math.PI / 2, -0.32)], [ESQ[0], ESQ[1], Q(0, 0, -0.32)], [ESQ[3], ESQ[2], Q(0, 0, -0.32)]];
    for (const [a, b, q] of LADOS) {
      await irA(c.obj, q, filo, en(a), 0.3, 2);
      for (let pasada = 0; pasada < 2; pasada++) {
        let ant = a; sonidos.teclaMuda();
        await recta(c.obj, q, filo, en(a), en(b), 0.4, (p) => { const n = [p.x - PIEZA.x, p.z - PIEZA.z]; if (pasada) carton.userData.linea(ant[0], ant[1], n[0], n[1], true); else carton.userData.linea(ant[0], ant[1], n[0], n[1]); ant = n; });
        if (!pasada) await irA(c.obj, q, filo, en(a), 0.22, 1.2);
      }
    }
  },
  // En ángulo recto con el cable, con el filo de junto al eje y un gesto firme; el recorte salta.
  async cortarCable(c) {
    const q = girado(EJE_X, -0.5, Q(Math.PI / 2, Math.PI / 2, 0)), filo = V(1.7, 0.57, 0);
    for (const [i, trozo] of cable.userData.sobrantes.entries()) {
      const corte = P(5, 0.45, -1 + i), arriba = corte.clone().add(V(0, 3, 0));
      await irA(c.obj, q, filo, arriba, i ? 0.25 : 0.45, i ? 0 : 3);
      await recta(c.obj, q, filo, arriba, corte, 0.16);
      await apreton(c.obj, q, filo, corte, EJE_Z);
      const x = trozo.position.x, z = trozo.position.z, lado = i - 1;
      m.animar(0.3, (u) => { trozo.position.set(x + u * 3.2, 0.4 + Math.sin(u * Math.PI) * 1.6, z + lado * u * 1.6); trozo.rotation.y = lado * u * 0.5 + u * 0.3; sombra(); });
      await recta(c.obj, q, filo, corte, arriba, 0.18);
    }
  },
  // A ras de la cabeza de la brida, sin dejar pico.
  async brida(c) {
    // de arriba abajo, con la boca hacia la mesa y los mangos en el aire: tumbado, el alicate se hundiría en la mesa
    const q = girado(EJE_X, -1.2, Q(0, Math.PI / 2, 0)), filo = V(6.6, 0.57, 0), corte = P(-3, 1.95, 2.05), arriba = corte.clone().add(V(0, 3.5, 1.2));
    await irA(c.obj, q, filo, arriba); await recta(c.obj, q, filo, arriba, corte, 0.22);
    await apreton(c.obj, q, filo, corte, V(0, -0.93, -0.36));
    const pico = cable.userData.pico;
    await m.animar(0.3, (u) => { pico.position.set(0, 3.2 - u * 3, 3.15 + u * 2.6); pico.rotation.set(-0.8 * (1 - u), u * 0.5, 0); sombra(); });
    await recta(c.obj, q, filo, corte, arriba, 0.25);
  },
  // La muesca abraza el cable y tira hacia la punta: sale la funda y queda el cobre.
  async pelar(c) {
    const q = girado(EJE_X, -0.5, Q(Math.PI / 2, Math.PI / 2, 0)), muesca = V(2.35, 0.57, 0), agarre = P(2.8, 0.45, -1), arriba = agarre.clone().add(V(0, 3, 0));
    await irA(c.obj, q, muesca, arriba); await recta(c.obj, q, muesca, arriba, agarre, 0.2);
    await apreton(c.obj, q, muesca, agarre, EJE_Z); cable.userData.estado("pelado"); sonidos.teclaMuda();
    await recta(c.obj, q, muesca, agarre, agarre.clone().add(V(3.4, 0, 0)), 0.5);
  },
  // De pie sobre el tornillo: empuja y gira a la vez, y el tornillo baja.
  async atornillar(c) {
    const q0 = Q(0, 0, -Math.PI / 2), punta = V(9.7, 1.5, 0), t = liston.userData.tornillo, cabeza = (y) => P(0, y + 0.4, 0);
    await irA(c.obj, q0, punta, cabeza(3.2).add(V(0, 2, 0))); await recta(c.obj, q0, punta, cabeza(3.2).add(V(0, 2, 0)), cabeza(3.2), 0.2); sonidos.clavija();
    let tic = 0; await m.animar(1.1, (u) => { const y = 3.2 - u * 0.75, a = u * 11; t.position.y = y; t.rotation.y = -a; conPunta(c.obj, girado(EJE_Y, -a, q0), punta, cabeza(y)); const n = Math.floor(u * 6); if (n !== tic) { tic = n; sonidos.teclaMuda(); } });
  },
};
const usar = (c, t) => USOS[t.uso](c);
async function ronda2() {
  m.mirar(VISTA_FRENTE); hud.progreso(3, 1);
  const lista = HERRAMIENTAS.map((id) => cosa[id]);
  // Antes de la primera tarea: el EPI de una práctica ámbar.
  for (const e of EPI) { e.obj.visible = true; e.obj.scale.setScalar(1); e.obj.position.set(PIEZA.x + e.dx, 1.15, PIEZA.z + 0.5); }
  m.renderer.shadowMap.needsUpdate = true; m.mirar(VISTA_TRABAJO);
  hud.paso("Ronda 2 de 2 · Antes de empezar", "Ponte el EPI", "Etiqueta <b>ámbar</b>: vas a usar herramientas de corte. Toca las <b>gafas</b> y los <b>guantes de trabajo</b> para ponértelos.");
  const faltan = new Set(EPI);
  while (faltan.size) {
    const e = (await m.tocar([...faltan].map((q) => ({ id: q.id, pos: q.obj.position, r: 5, min: 44, epi: q })))).epi;
    faltan.delete(e); sonidos.clavija(); if (e.id === "gafas") quien.gafas(true);
    // vuela hacia quien mira, como al ponérselo: las gafas a los ojos, los guantes un poco más abajo
    { const p0 = e.obj.position.clone(), p1 = p0.clone().lerp(m.camara.position, 0.86).add(V(0, e.id === "gafas" ? 0 : -5, 0)); e.obj.traverse((o) => { o.castShadow = false; }); await m.animar(0.75, (u) => { const k = u * u * (3 - 2 * u); e.obj.position.lerpVectors(p0, p1, k); e.obj.position.y += Math.sin(k * Math.PI) * 4; m.renderer.shadowMap.needsUpdate = true; }); e.obj.visible = false; e.obj.traverse((o) => { if (o.isMesh) o.castShadow = true; }); }
    hud.pildora(faltan.size ? (e.id === "gafas" ? "Gafas puestas" : "Guantes puestos") : "Gafas y guantes puestos");
  }
  await hud.leer("Gafas puestas, guantes de trabajo para sujetar la pieza y la pieza bien apoyada sobre la mesa, nunca en el aire ni sobre la pierna.");
  m.mirar(VISTA_FRENTE);
  for (const [i, t] of TAREAS.entries()) {
    if (t.pieza) { soloPieza(t.pieza); if (t.estado) t.pieza.userData.estado(t.estado); }
    hud.paso(`Ronda 2 de 2 · Tarea ${i + 1} de ${TAREAS.length}`, t.t, "Arrastra la herramienta adecuada hasta la pieza, en la zona de trabajo.");
    for (;;) {
      const r = await coger(lista), sitio = r.cosa.zona === "trabajo" ? r.cosa.casa : r.cosa.casa;
      const aCasa = () => m.llevar(r.obj, V(sitio[0], sitio[1], sitio[2]), { quat: quatCasa(r.cosa), dur: 0.4, arco: 3 });
      if (r.zona !== "trabajo") { await aCasa(); continue; }
      if (r.id !== t.ok) { hud.pista((t.mal && t.mal[r.id]) || t.no); await aCasa(); continue; }
      if (t.gesto) {
        r.obj.userData.cuchilla(true);
        await m.llevar(r.obj, PIEZA.clone().add(V(-9, 2.6, 5)), { quat: giro(0.12), dur: 0.45, arco: 3 }); m.mirar(VISTA_TRABAJO);
        hud.paso(`Ronda 2 de 2 · Tarea ${i + 1} de ${TAREAS.length}`, "¿Cómo cortas con el cúter?", "Elige el gesto seguro.");
        await hud.opciones(GESTOS, { columnas: 1, valida: (op) => { if (op.bien) return true; hud.pista(op.pista); return false; } });
        hud.sinOpciones();
      }
      m.mirar(VISTA_TRABAJO);
      const deshacer = await usar(r.cosa, t); if (t.hecho) await t.hecho(); sonidos.bravo(); m.renderer.shadowMap.needsUpdate = true;
      await hud.leer(t.bien);
      if (deshacer) await deshacer();
      await aCasa(); m.mirar(VISTA_FRENTE);
      break;
    }
  }
  await hud.bravo("¡Buen oficio!", "Cada tarea, su herramienta");
}

// ---------- Cierre de jornada ----------
async function cierre() {
  hud.progreso(3, 2); soloPieza(null);
  for (const [i, r] of residuos2.entries()) { r.obj.visible = true; r.obj.scale.setScalar(1); r.obj.position.set(PIEZA.x + (i ? 6 : -5), 0, PIEZA.z + (i ? -1.5 : 2.5)); r.obj.quaternion.copy(giro(i ? 0.5 : -0.2)); }
  m.renderer.shadowMap.needsUpdate = true; m.mirar(VISTA_FRENTE);
  const texto = "Has terminado. Deja la <b>mesa vacía</b>: los residuos, a su zona, y la herramienta, limpia y guardada en almacenaje. El cúter sigue abierto: <b>tócalo</b> para recoger la cuchilla.";
  hud.paso("Cierre de jornada", "Recoge tu puesto", texto);
  const quedan = new Set([...residuos2, cosa.cuter, cosa.flexo, cosa.lapiz]); let abierta = true;
  while (quedan.size) {
    // con la cuchilla fuera, el cúter no se arrastra: se toca para recogerla, y después ya se puede guardar
    const e = await Promise.race([coger([...quedan].filter((c) => !(abierta && c === cosa.cuter))), ...(abierta ? [m.tocar([{ id: "cuchilla", pos: () => cosa.cuter.obj.position.clone().add(V(1, 1, 0)), r: 7, min: 40 }])] : [])]);
    m.sinToque(); m.sinArrastre();
    if (e.id === "cuchilla") { abierta = false; cosa.cuter.obj.userData.cuchilla(false); sonidos.clavija(); m.renderer.shadowMap.needsUpdate = true; hud.paso("Cierre de jornada", "Recoge tu puesto", "Deja la <b>mesa vacía</b>: los residuos, a su zona, y la herramienta, limpia y guardada en almacenaje."); hud.pista("Cuchilla recogida. Un cúter abierto encima de la mesa es un corte esperando a que pongas la mano.", false, 5200); continue; }
    const c = e.cosa, destino = c.zona === "residuos" ? "residuos" : "almacenaje";
    if (!e.zona || e.zona === "trabajo") { await volver(e); continue; }
    if (e.zona !== destino) { hud.pista(destino === "residuos" ? "Los recortes y los picos de brida, a la zona de residuos." : "La herramienta se guarda limpia en almacenaje."); await volver(e); continue; }
    if (c.id === "cuter" && abierta) { hud.pista("Antes de guardarlo, recoge la cuchilla: las herramientas que cortan se guardan con la cuchilla recogida."); await volver(e); continue; }
    quedan.delete(c); await colocar(c, c.guardado || c.casa);
  }
  await hud.bravo("¡Mesa vacía!", "Mañana empiezas en dos minutos");
}

async function juego() {
  hud.id = "d01l2-almacen-1"; hud.reiniciar(); preparar(false);
  await ronda1(); await ronda2(); await cierre();
  hud.progreso(3, 3);
  hud.final({ titulo: "¡Puesto de profesional!", remate: "Cada cosa en su zona, cada tarea con su herramienta y la mesa vacía al terminar.", botones: [{ t: "Test de 8 preguntas", accion: test }, { t: "Repetir el juego", sec: true, accion: juego }] });
}

// ---------- Nivel 2 · Test de la lección ----------
// Aprobado con 6. Las de seguridad (3, 4, 5 y 6) hay que acertarlas: la fallada vuelve a salir hasta acertarla.
const sobre = (id, w) => () => cerca(cosa[id].obj.position.x, cosa[id].obj.position.z, w)();
const TEST = [
  { vista: VISTA, p: "¿Cuáles son las tres zonas del puesto?", r: ["Trabajo, almacenaje y residuos", "Corte, montaje y prueba", "Mesa, suelo y estantería"], ok: 0, porque: "Cada cosa en su zona: lo que está en su sitio no te corta ni te hace tropezar." },
  { vista: VISTA, p: "¿Qué es el cierre de jornada?", r: ["Apagar la luz", "Herramienta limpia y guardada, residuos fuera y mesa vacía", "Subir el entregable"], ok: 1, porque: "Así mañana empiezas en dos minutos y sin riesgos." },
  { vista: sobre("destornillador", 30), obligatoria: true, p: "¿Qué indica el doble triángulo con «1000 V» en el mango?", r: ["Que puedes trabajar con tensión", "Que es herramienta aislada para baja tensión hasta 1000 V", "Que aguanta 1000 golpes"], ok: 1, porque: "El aislamiento es una protección más: se sigue trabajando sin tensión." },
  { vista: sobre("destornillador", 30), obligatoria: true, p: "El mango aislado de tu destornillador tiene una grieta. ¿Qué haces?", r: ["Lo uso con cuidado", "Lo retiro para electricidad: ya no es aislado", "Le pongo cinta aislante"], ok: 1, porque: "El aislamiento solo protege si está entero." },
  { vista: sobre("cuter", 28), obligatoria: true, p: "¿Cómo se corta con el cúter?", r: ["Hacia ti, para controlar mejor", "Hacia fuera, con la mano de sujeción detrás de la cuchilla", "Con toda la cuchilla fuera"], ok: 1, porque: "Si la cuchilla se escapa, se va al aire y no a tu mano." },
  { vista: sobre("pelacables", 30), obligatoria: true, p: "¿Con qué se pela un cable?", r: ["Con el cúter", "Con la pinza pelacables", "Con los dientes"], ok: 1, porque: "El cúter marca el cobre y el cable acaba rompiéndose por ahí. Se aprende el día 6." },
  { vista: sobre("flexo", 24), p: "¿Por qué se mueve la uña del flexómetro?", r: ["Porque está rota", "Para que la medida salga igual por fuera y por dentro", "Para que se enganche mejor"], ok: 1, porque: "Se desplaza el grosor de la propia uña." },
  { vista: sobre("nivel", 32), p: "En el nivel torpedo, ¿cuándo está nivelado?", r: ["Cuando la burbuja toca una raya", "Cuando la burbuja está centrada entre las dos rayas", "Cuando no se ve la burbuja"], ok: 1, porque: "Un vial para horizontal y otro para vertical." },
];
const APROBADO = 6;
async function test() {
  hud.id = "d01l2-almacen-2"; hud.reiniciar(); preparar(true); m.mirar(VISTA);
  const { primeras, total } = await hacerTest(hud, { preguntas: TEST, alMostrar: (t) => m.mirar(t.vista) });
  m.mirar(VISTA);
  const pasa = primeras >= APROBADO;
  await hud.bravo(`${primeras} de ${total}`, "a la primera", pasa ? 70 : 0);
  hud.final({ titulo: pasa ? "¡Test superado!" : "Todavía no", remate: pasa ? `${primeras} de ${total} a la primera. Se aprueba con ${APROBADO}.` : `${primeras} de ${total} a la primera, y se aprueba con ${APROBADO}. Repásalo y vuelve a intentarlo.`, botones: [{ t: "Repetir el test", sec: pasa, accion: test }, { t: "Volver al juego", sec: true, accion: juego }] });
}

// ---------- Arranque ----------
m.alFotograma = (dt, t) => {
  quien.alFotograma(dt, [cosa.movil.obj, soporteMovil]); // la cámara del móvil no se ve a sí misma ni a su soporte
  for (const k in luces) { const objetivo = k === zonaViva ? 0.3 + Math.sin(t * 6) * 0.08 : 0; luces[k].material.opacity += (objetivo - luces[k].material.opacity) * 0.25; }
  if (cogido) { const p = m.aPantalla(cogido.obj.position.clone().add(V(0, cogido.id === "movil" ? 18 : cogido.id === "vaso" ? 13 : 5, 0))); hud.globo({ x: p.x, y: p.y, texto: cogido.nombre, rotulo: "" }); } else hud.globo(null);
};
window.__j = { m, hud, cosa, epi: (id) => m.aPantalla(EPI.find((e) => e.id === id).obj.position), residuos2, ZONAS, TAREAS, pos: (id) => m.aPantalla((cosa[id] || residuos2.find((r) => r.id === id)).obj.position), zona: (k) => m.aPantalla(V(ZONAS[k].c[0], 0, ZONAS[k].c[1])), pieza: () => m.aPantalla(PIEZA) };

preparar(false); m.mirar(VISTA, true); m.empezar(); hud.lista();
(+new URLSearchParams(location.search).get("nivel") === 2 ? test : juego)();
