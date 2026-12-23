// «Tu paso 0» · Día 1, lección 1 (Seguridad), microlearning 5 y entregable.
// Lo que dices y enseñas a cámara antes de cada taller, y cómo se graba el vídeo.
// Reutiliza los objetos de «¿Verde, ámbar o roja?» (../etiquetas/objetos.js).
import { crearHUD, sonidos, esperar } from "../../../comun/juego.js?v=f393f37-2612232033";
import { THREE, crearMundo, crearBanco, sombras, suave } from "../../../comun/banco.js?v=f393f37-2612232033";
import { V, mat, cil, grupo, PROPS, modelo, movilEnTripode } from "../etiquetas/objetos.js?v=f393f37-2612232033";
import { FBXLoader } from "three/addons/loaders/FBXLoader.js";

const hud = crearHUD({ id: "d01l1-paso0", nombre: "Tu paso 0" });
try { await Promise.race([document.fonts.load("800 40px Manrope"), esperar(2500)]); } catch { /* fuente del sistema */ }
const m = crearMundo(hud, { luz: [-20, 50, 30] });
const { escena } = m;
crearBanco(escena, { tapete: [60, 34], centro: [0, 6] });

// El plato donde aparece cada cosa y, al lado, el móvil en su soporte, grabando.
const plato = grupo(cil(10.5, 10.5, 0.5, mat(0x0a224d), 0, 0.25, 0), cil(10.6, 10.6, 0.2, mat(0xedcd45), 0, 0.12, 0));
plato.position.set(2, 0, 8); escena.add(sombras(plato));
// El móvil, al fondo del banco y de cara a ti, como cuando te grabas con la cámara frontal.
const camara = movilEnTripode(); camara.g.position.set(-18, 0, 1); camara.g.rotation.y = 0.38; camara.g.scale.setScalar(1.25); escena.add(sombras(camara.g));
const SITIO = V(2, 0.5, 8);

// Lo que graba el móvil, en su pantalla: una segunda cámara, puesta donde está el móvil, pinta la escena en
// una textura. En ella sale también quien graba: el electricista de «Salidas Kämpe» (avatar de Microsoft
// Rocketbox, licencia MIT: ver assets/personajes/CREDITOS.txt), con sus guantes de trabajo y unas gafas de
// protección puestas. Solo lo ve esa cámara (capa 1), porque en la vista principal esa persona eres tú.
const persona = new THREE.Group(); persona.position.set(3, -100, 33); persona.rotation.y = Math.PI; escena.add(persona); // de pie tras el banco, mirando a la mesa
const gafasPuestas = modelo("gafas", 1.08); escena.add(gafasPuestas); gafasPuestas.visible = false;
gafasPuestas.traverse((o) => {   // en la cara tienen que verse: montura naranja y cristal algo más marcado
  if (o.isMesh) o.material = o.material.transparent ? new THREE.MeshPhysicalMaterial({ color: 0xbfe6ff, roughness: 0.05, transparent: true, opacity: 0.5, clearcoat: 1, side: THREE.DoubleSide }) : mat(0xf08a24, { roughness: 0.5 });
});
let mezclador = null, cabeza = null;
const brazos = []; // [hombro, codo, muñeca, dedo, lado] de cada brazo, para apoyar las manos en la mesa

// Gira un hueso para que el tramo hueso → hijo apunte en la dirección dada (en el mundo).
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _q = new THREE.Quaternion(), _wq = new THREE.Quaternion(), _pq = new THREE.Quaternion();
function apuntar(hueso, hijo, dir) {
  hueso.updateWorldMatrix(true, false); hijo.updateWorldMatrix(false, false);
  _a.setFromMatrixPosition(hijo.matrixWorld).sub(_b.setFromMatrixPosition(hueso.matrixWorld)).normalize();
  _q.setFromUnitVectors(_a, dir.clone().normalize());
  hueso.getWorldQuaternion(_wq).premultiply(_q); hueso.parent.getWorldQuaternion(_pq).invert();
  hueso.quaternion.copy(_pq.multiply(_wq)); hueso.updateMatrixWorld(true);
}
// Lleva la muñeca a un punto de la mesa doblando el codo (cinemática inversa de dos huesos).
function apoyarMano([hombro, codo, muneca, dedo, lado, indice, menique], destino) {
  hombro.updateWorldMatrix(true, true);
  const S = new THREE.Vector3().setFromMatrixPosition(hombro.matrixWorld), E0 = new THREE.Vector3().setFromMatrixPosition(codo.matrixWorld), H0 = new THREE.Vector3().setFromMatrixPosition(muneca.matrixWorld);
  const l1 = S.distanceTo(E0), l2 = E0.distanceTo(H0), haciaT = destino.clone().sub(S), d = Math.min(haciaT.length(), l1 + l2 - 0.2); haciaT.normalize();
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  // El codo cuelga bajo el hombro, un poco hacia fuera: así el antebrazo llega a la mano casi tumbado y la
  // muñeca no se quiebra.
  const polo = new THREE.Vector3(lado * 0.25, -1, 0.35); polo.addScaledVector(haciaT, -polo.dot(haciaT)).normalize();
  const E = S.clone().addScaledVector(haciaT, a).addScaledVector(polo, h);
  apuntar(hombro, codo, E.clone().sub(S)); apuntar(codo, muneca, S.clone().addScaledVector(haciaT, d).sub(E));
  if (!dedo) return;
  // La mano, plana: los dedos hacia delante, la palma hacia abajo (el índice hacia el centro) y los dedos estirados.
  // La mano sigue la línea del antebrazo (para que la muñeca no se quiebre), solo un poco más tendida.
  const antebrazo = S.clone().addScaledVector(haciaT, d).sub(E).normalize();
  const f = antebrazo.clone().multiplyScalar(0.72).add(new THREE.Vector3(-lado * 0.1, 0, -1).multiplyScalar(0.28)).normalize();
  apuntar(muneca, dedo, f);
  if (indice && menique) {
    indice.updateWorldMatrix(true, false); menique.updateWorldMatrix(true, false);
    const ancho = new THREE.Vector3().setFromMatrixPosition(indice.matrixWorld).sub(_b.setFromMatrixPosition(menique.matrixWorld));
    ancho.addScaledVector(f, -ancho.dot(f)).normalize();
    const quiero = new THREE.Vector3(-lado, 0, 0); quiero.addScaledVector(f, -quiero.dot(f)).normalize();
    _q.setFromUnitVectors(ancho, quiero);
    muneca.getWorldQuaternion(_wq).premultiply(_q); muneca.parent.getWorldQuaternion(_pq).invert();
    muneca.quaternion.copy(_pq.multiply(_wq)); muneca.updateMatrixWorld(true);
  }
  const pulgar = new THREE.Vector3(-lado * 0.75, 0, -0.66).normalize();
  muneca.traverse((h) => {
    if (h === muneca || !h.isBone) return;
    const hijo = h.children.find((c) => c.isBone);
    if (hijo) apuntar(h, hijo, /Finger0\d?$/.test(h.name) ? pulgar : f);
  });
}
(async () => {
  try {
    const gestor = new THREE.LoadingManager();
    const PIXEL = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";
    // El FBX pide texturas .tga: se sirven en JPG con el mismo nombre; los mapas especulares no hacen falta.
    gestor.setURLModifier((url) => (/_specular\.tga$/i.test(url) ? PIXEL : url.replace(/\.tga$/i, ".jpg")));
    gestor.addHandler(/\.tga$/i, new THREE.TextureLoader(gestor));
    const fbx = await new FBXLoader(gestor).loadAsync("../../../assets/personajes/electricista/electricista.fbx");
    fbx.traverse((o) => {
      o.layers.set(1);
      if (!o.isMesh) return;
      const pasar = (v) => { const n = new THREE.MeshStandardMaterial({ name: v.name, map: v.map || null, normalMap: v.normalMap || null, roughness: /head/i.test(v.name) ? 0.6 : 0.85 }); v.dispose(); return n; };
      o.material = Array.isArray(o.material) ? o.material.map(pasar) : pasar(o.material);
      o.frustumCulled = false; o.castShadow = false;
    });
    const caja3 = new THREE.Box3().setFromObject(fbx), k = 180 / (caja3.max.y - caja3.min.y); // 1,80 m, con los pies en el suelo
    fbx.scale.multiplyScalar(k); fbx.position.y -= caja3.min.y * k; persona.add(fbx);
    const hueso = (re) => { let r = null; fbx.traverse((o) => { if (!r && o.isBone && re.test(o.name)) r = o; }); return r; };
    cabeza = hueso(/Head$/);
    for (const L of ["L", "R"]) {
      const h = hueso(new RegExp(`${L}.?UpperArm$`)), c = hueso(new RegExp(`${L}.?Forearm$`)), mu = hueso(new RegExp(`${L}.?Hand$`)), de = hueso(new RegExp(`${L}.?Finger2$`)) || hueso(new RegExp(`${L}.?Finger1$`));
      if (h && c && mu) brazos.push([h, c, mu, de, 0, hueso(new RegExp(`${L}.?Finger1$`)), hueso(new RegExp(`${L}.?Finger4$`))]);
    }
    const clip = THREE.AnimationClip.parse(await (await fetch("../../../assets/anim/m_idle_neutral_01.json")).json());
    const nombres = new Set(); fbx.traverse((o) => nombres.add(o.name));
    mezclador = new THREE.AnimationMixer(fbx);
    mezclador.clipAction(new THREE.AnimationClip(clip.name, clip.duration, clip.tracks.filter((t) => nombres.has(t.name.split(".")[0])))).play();
    gafasPuestas.traverse((o) => o.layers.set(1)); gafasPuestas.visible = true;
  } catch (e) { console.warn("Sin persona en el visor:", e); }
})();
const visor = new THREE.WebGLRenderTarget(380, 740);
// La cámara del visor mira desde el lado del móvil, pero desde más atrás de lo que está: así caben la mesa,
// el objeto y la persona de cintura para arriba.
const camVisor = new THREE.PerspectiveCamera(50, 380 / 740, 1, 900); camVisor.layers.enable(1);
camVisor.position.set(-30, 42, -84); camVisor.lookAt(3, 31, 33);
const _cab = new THREE.Vector3();
camara.pantalla.material = new THREE.MeshBasicMaterial({ map: visor.texture, toneMapped: false });
let actual = null;
const VISTA = (v) => ({ o: [-6, 19, 4], d: [0.1, 0.45, 1], w: v ? 46 : 62, h: v ? 46 : 58 });

async function sacar(tipo) {
  const o = sombras(PROPS[tipo]()); o.position.copy(SITIO); const fin = o.scale.x; o.scale.setScalar(fin * 0.01); escena.add(o); actual = o; sonidos.carta();
  await m.animar(0.35, (u) => { o.scale.setScalar(fin * (0.01 + suave(u) * 0.99) * (1 + Math.sin(u * Math.PI) * 0.12)); m.renderer.shadowMap.needsUpdate = true; });
  return o;
}
async function temblar(o) { const x = o.position.x; await m.animar(0.35, (u) => { o.position.x = x + Math.sin(u * Math.PI * 6) * 0.7 * (1 - u); m.renderer.shadowMap.needsUpdate = true; }); o.position.x = x; }
async function saltar(o, alto = 3) { const y = o.position.y, r = o.rotation.y; await m.animar(0.55, (u) => { o.position.y = y + Math.sin(u * Math.PI) * alto; o.rotation.y = r + suave(u) * Math.PI * 2; m.renderer.shadowMap.needsUpdate = true; }); o.position.y = y; o.rotation.y = r; }
async function quitar(o) { const s = o.scale.x; await m.animar(0.25, (u) => { o.scale.setScalar(s * (1 - u * 0.99)); m.renderer.shadowMap.needsUpdate = true; }); escena.remove(o); if (actual === o) actual = null; }

const PASO0 = [
  { prop: "cuadro", t: "«Taller de seguridad, etiqueta verde»", ok: true, porque: "Lo primero: decir la etiqueta de la lección." },
  { prop: "enchufado", t: "«Lo conecto un segundo para ver si funciona»", ok: false, porque: "Nada se conecta a la red sin el permiso de conexión de tu maestro. Ni un segundo." },
  { prop: "cuadro", t: "«No hay tensión: el cuadro está suelto, sin cablear y sin enchufar»", ok: true, porque: "Y se enseña a cámara que nada está conectado." },
  { prop: "alicate", t: "«Herramientas revisadas y sin daños»", ok: true, porque: "Con una herramienta dañada no se empieza." },
  { prop: "alicate", t: "«La revisión me la salto, que ya la hice ayer»", ok: false, porque: "El paso 0 se hace y se graba en cada taller." },
  { prop: "pila", t: "«Luz suficiente, mesa seca y estable, nadie alrededor y móvil fijo»", ok: true, porque: "El puesto, en condiciones, antes de empezar." },
  { prop: "luz", t: "«Mido el enchufe del salón para que quede más real»", ok: false, porque: "La instalación de tu casa no se toca ni se mide." },
  { prop: "gafas", t: "«Llevo gafas»", ok: true, porque: "El EPI de la práctica, puesto y dicho en voz alta." },
];

// Cómo se graba el vídeo (enunciado del entregable «Las cinco reglas en mi puesto»).
const VIDEO = [
  { prop: "cuadro", t: "El vídeo se graba en una sola toma y sin editar", ok: true, porque: "Un solo vídeo de 2 a 3 minutos, en una toma y sin editar." },
  { prop: "guantes", t: "El móvil lo sujeto con una mano mientras trabajo con la otra", ok: false, porque: "El móvil va fijo, en un soporte estable que enfoque bien la mesa." },
  { prop: "cuadro", t: "Si el montaje está perfecto, da igual que no se vea el paso 0", ok: false, porque: "Si el vídeo no muestra el paso 0, el entregable es no apto, aunque el montaje esté perfecto." },
];

async function ronda(lista, parte, titulo, intro, si, no) {
  const dichas = [];
  for (const [i, p] of lista.entries()) {
    hud.paso(`Parte ${parte} de 2 · ${i + 1} de ${lista.length}`, titulo, `${intro}<b>${p.t}</b>`);
    const o = await sacar(p.prop);
    await hud.opciones([{ id: false, t: no }, { id: true, t: si }], { columnas: 2, valida: async (op) => {
      if (op.id === p.ok) return true;
      hud.pista(p.porque, true); if (!p.ok) hud.alarma(); await temblar(o); return false;
    } });
    hud.sinOpciones(); sonidos.bravo();
    if (p.ok) { dichas.push(p.t); await saltar(o); } else await temblar(o);
    await hud.leer(p.porque); await quitar(o);
  }
  return dichas;
}

async function jugar() {
  hud.reiniciar(); if (actual) escena.remove(actual);
  m.mirar(VISTA); hud.progreso(2, 0);
  const dichas = await ronda(PASO0, 1, "¿Lo dices en tu paso 0?", "Antes de cada taller, en voz alta y delante de la cámara: ", "Sí, es del paso 0", "No se dice");
  hud.paso("Tu paso 0", "Así suena, entero", dichas.join(" ").replace(/» «/g, ". ").replace(/[«»]/g, "") + ".");
  await hud.opciones([{ t: "Entendido" }]); hud.sinOpciones();
  await hud.bravo("¡Paso 0 listo!", "Dicho y enseñado a cámara");
  hud.progreso(2, 1);
  await ronda(VIDEO, 2, "¿Verdadero o falso?", "Sobre el vídeo que vas a grabar: ", "Verdadero", "Falso");
  await hud.bravo("¡Y acción!", "Una toma, móvil fijo y el paso 0 lo primero");
  hud.progreso(2, 2);
  hud.final({ titulo: "¡Listo para grabar!", remate: "Sabes qué decir y cómo grabarlo en cada taller.", botones: [{ t: "Siguiente · El marcado de tu EPI", href: "../epi/" }, { t: "Repetir", sec: true, accion: jugar }] });
}

m.alFotograma = (dt, t) => {
  plato.rotation.y += dt * 0.25; camara.piloto.material.emissiveIntensity = Math.sin(t * 5) > 0 ? 2.4 : 0.15; // REC
  if (mezclador) mezclador.update(dt);
  for (const b of brazos) {   // las manos, apoyadas en la mesa a cada lado del plato
    if (!b[4]) { b[0].updateWorldMatrix(true, false); b[4] = _cab.setFromMatrixPosition(b[0].matrixWorld).x > persona.position.x ? 1 : -1; }
    apoyarMano(b, V(persona.position.x + b[4] * 17, 8.5, 15)); // la muñeca, casi a ras del tapete, a cada lado del plato
  }
  if (cabeza) { cabeza.getWorldPosition(_cab); gafasPuestas.position.set(_cab.x, _cab.y + 5.6, _cab.z - 12.5); } // las gafas, a la altura de los ojos
  camara.g.visible = false; m.renderer.setRenderTarget(visor); m.renderer.render(escena, camVisor); m.renderer.setRenderTarget(null); camara.g.visible = true; // lo que graba el móvil (sin él mismo)
  if (actual && m.animaciones.size === 0) { actual.rotation.y += dt * 0.5; m.renderer.shadowMap.needsUpdate = true; }
};
window.__j = { m, hud, persona, gafasPuestas, cabeza: () => cabeza };
m.mirar(VISTA, true); m.empezar(); hud.lista();
jugar();
