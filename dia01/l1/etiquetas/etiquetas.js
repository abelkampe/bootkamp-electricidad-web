// «¿Verde, ámbar o roja?» · Día 1, lección 1 (Seguridad), microlearning 5.
// En 3D, sobre el banco: cada práctica es un objeto que se manda a su bandeja (verde, ámbar o roja);
// después, verdadero o falso con el EPI del kit delante. (El paso 0 tiene su propio juego: ../paso0/.)
import { crearHUD, sonidos, esperar, barajar } from "../../../comun/juego.js?v=f393f37-2612232033";
import { THREE, RoundedBoxGeometry, crearMundo, crearBanco, rotulo, sombras, suave } from "../../../comun/banco.js?v=f393f37-2612232033";
import { V, mat, caja, cil, grupo, PROPS } from "./objetos.js?v=f393f37-2612232033";

const hud = crearHUD({ id: "d01l1-etiquetas", nombre: "¿Verde, ámbar o roja?" });
try { await Promise.race([document.fonts.load("800 40px Manrope"), esperar(2500)]); } catch { /* fuente del sistema */ }
const m = crearMundo(hud, { luz: [-20, 50, 30] });
const { escena } = m;
crearBanco(escena, { tapete: [72, 38], centro: [0, 3] });

// ---------- Escenario: tres bandejas y un plato giratorio ----------
const COLOR = { verde: 0x58c46a, ambar: 0xf0a23a, roja: 0xe7566d };
const NOMBRE = { verde: "VERDE", ambar: "ÁMBAR", roja: "ROJA" };
const bandejas = {};
for (const [i, k] of ["verde", "ambar", "roja"].entries()) {
  const g = new THREE.Group(); g.position.set(-23 + i * 23, 0, -8.5);
  g.add(caja(20, 1.4, 12.5, mat(0x18222a), 0, 0.7, 0, 0.6), caja(18.6, 0.3, 11.1, mat(COLOR[k], { roughness: 0.85 }), 0, 1.36, 0, 0.3));
  const cartel = rotulo(13, 3.6, (c, W, H) => { c.fillStyle = "#" + COLOR[k].toString(16).padStart(6, "0"); c.beginPath(); c.roundRect(0, 0, W, H, 40); c.fill(); c.fillStyle = "#06122a"; c.font = `800 ${H * 0.62}px Manrope, sans-serif`; c.fillText(NOMBRE[k], W / 2, H / 2 + 8); }, { basico: false });
  cartel.position.set(0, 4.4, -6.6); cartel.rotation.x = -0.25; g.add(cartel, caja(0.6, 3.4, 0.6, mat(0x18222a), -5, 2.4, -6.7, 0.2), caja(0.6, 3.4, 0.6, mat(0x18222a), 5, 2.4, -6.7, 0.2));
  escena.add(sombras(g)); bandejas[k] = { g, n: 0, centro: V(-23 + i * 23, 2, -8.5) };
}
const plato = grupo(cil(10.5, 10.5, 0.5, mat(0x0a224d), 0, 0.25, 0), cil(10.6, 10.6, 0.2, mat(0xedcd45), 0, 0.12, 0));
plato.position.set(0, 0, 10.5); escena.add(sombras(plato));
const SITIO = V(0, 0.5, 10.5);
let actual = null, recogidos = [];
const DE_CARA = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.18, 0)); // los objetos se construyen mirando a +Z

const VISTA = (v) => ({ o: [0, 3, 2.5], d: [0, 0.95, 1], w: v ? 68 : 78, h: v ? 44 : 38 });
const VISTA_PLATO = (v) => ({ o: [0, 4, 9.5], d: [0, 0.7, 1], w: v ? 30 : 40, h: 22 });

async function sacar(tipo) {
  const o = sombras(PROPS[tipo]()); o.position.copy(SITIO); o.scale.multiplyScalar(0.01); escena.add(o); actual = o;
  const fin = o.scale.x * 100; sonidos.carta();
  await m.animar(0.35, (u) => { o.scale.setScalar(fin * (0.01 + suave(u) * 0.99) * (1 + Math.sin(u * Math.PI) * 0.12)); m.renderer.shadowMap.needsUpdate = true; });
  return o;
}
async function temblar(o) { const x = o.position.x; await m.animar(0.35, (u) => { o.position.x = x + Math.sin(u * Math.PI * 6) * 0.7 * (1 - u); m.renderer.shadowMap.needsUpdate = true; }); o.position.x = x; }
async function saltar(o, alto = 4) { const y = o.position.y, r = o.rotation.y; await m.animar(0.55, (u) => { o.position.y = y + Math.sin(u * Math.PI) * alto; o.rotation.y = r + suave(u) * Math.PI * 2; m.renderer.shadowMap.needsUpdate = true; }); o.position.y = y; o.rotation.y = r; }
async function quitar(o) { const s = o.scale.x; await m.animar(0.25, (u) => { o.scale.setScalar(s * (1 - u * 0.99)); m.renderer.shadowMap.needsUpdate = true; }); escena.remove(o); if (actual === o) actual = null; }

// ---------- Contenido ----------
const PRACTICAS = [
  { prop: "cuadro", t: "Simulacro de las cinco reglas con el cuadro suelto, sin cablear y sin enchufar", ok: "verde" },
  { prop: "cuter", t: "Cortar una ventana en una caja de cartón con el cúter", ok: "ambar" },
  { prop: "luz", t: "Probar un punto de luz conectado a la red de casa", ok: "roja" },
  { prop: "pila", t: "Montar un circuito que funciona con una pila", ok: "verde" },
  { prop: "taladro", t: "Hacer agujeros con el taladro del kit", ok: "ambar" },
  { prop: "enchufado", t: "Enchufar a la red el cuadro que has montado", ok: "roja" },
  { prop: "alicate", t: "Cortar tres tramos de cable con el alicate", ok: "ambar" },
];
const ETIQUETA = {
  verde: { bien: "Verde: no hay tensión de red. Haces la práctica completa.", mal: "No hay tensión de red (va sin conectar o con pila) ni herramientas de corte o máquinas." },
  ambar: { bien: "Ámbar: herramientas de corte o máquinas. Práctica completa, con EPI y paso 0 obligatorios.", mal: "Aquí hay herramientas de corte o máquinas, pero nada conectado a la red." },
  roja: { bien: "Roja: lleva tensión de red. Montas y compruebas sin tensión, y solo conectas con el permiso de tu maestro.", mal: "Esta práctica lleva tensión de red." },
};
const EPI = [
  { prop: "guantes", t: "Los guantes de trabajo del HomeKit te protegen de la electricidad", ok: false, porque: "No son aislantes. Los guantes aislantes son otros: están certificados para una tensión concreta y se revisan antes de cada uso." },
  { prop: "epi", t: "El EPI es lo primero que te protege", ok: false, porque: "Es lo último. Lo primero es el método: las cinco reglas, el orden y el paso 0." },
  { prop: "gafas", t: "Gafas puestas siempre que cortes, peles o hagas algo que pueda saltar", ok: true, porque: "Una cuchilla que se parte, un trozo de brida, una viruta: por eso las gafas." },
  { prop: "guantes", t: "Con guantes puestos puedes cortar con el cúter hacia la mano", ok: false, porque: "Lo que te protege del corte es el gesto, no el guante." },
  { prop: "tapones", t: "Los tapones son para cuando haya ruido, como con el taladro", ok: true, porque: "El HomeKit trae tres EPI: gafas, guantes de trabajo y tapones." },
];
async function jugar() {
  hud.reiniciar();
  for (const o of recogidos) escena.remove(o); recogidos = []; for (const k in bandejas) { bandejas[k].n = 0; bandejas[k].g.visible = true; }
  if (actual) escena.remove(actual);
  // Parte 1 · Cada práctica, a su bandeja
  m.mirar(VISTA); hud.progreso(2, 0);
  const practicas = barajar(PRACTICAS).slice(0, 6);
  for (const [i, p] of practicas.entries()) {
    hud.paso(`Parte 1 de 2 · ${i + 1} de ${practicas.length}`, "¿A qué bandeja va?", `<b>${p.t}.</b> Toca su bandeja o elige abajo.`);
    const o = await sacar(p.prop);
    for (;;) {
      const r = await Promise.race([
        m.tocar(Object.keys(bandejas).map((k) => ({ id: k, pos: bandejas[k].centro, r: 9, min: 40 }))),
        hud.opciones(["verde", "ambar", "roja"].map((k) => ({ id: k, t: NOMBRE[k][0] + NOMBRE[k].slice(1).toLowerCase(), clase: k })), { columnas: 3 }),
      ]);
      hud.sinOpciones(); m.sinToque();
      if (r.id === p.ok) break;
      hud.pista(ETIQUETA[p.ok].mal, true); await temblar(o);
    }
    const b = bandejas[p.ok], destino = V(b.centro.x - 5.5 + (b.n % 3) * 5.5, 1.6, b.centro.z - 2 + Math.floor(b.n / 3) * 4.5); b.n++;
    sonidos.bravo();
    actual = null; // deja de girar: en la bandeja se queda de cara a la cámara
    await m.llevar(o, destino, { arco: 9, dur: 0.75, escala: o.scale.x * 0.34, quat: DE_CARA }); recogidos.push(o);
    await hud.leer(ETIQUETA[p.ok].bien);
  }
  await hud.bravo("¡Bravo!", "La etiqueta manda");
  // Parte 2 · El EPI del kit, delante
  hud.progreso(2, 1); m.mirar(VISTA_PLATO);
  for (const [i, p] of barajar(EPI).entries()) {
    hud.paso(`Parte 2 de 2 · ${i + 1} de ${EPI.length}`, "¿Verdadero o falso?", `<b>${p.t}.</b>`);
    const o = await sacar(p.prop);
    await hud.opciones([{ id: false, t: "Falso" }, { id: true, t: "Verdadero" }], { columnas: 2, valida: async (op) => { if (op.id === p.ok) return true; hud.pista(p.porque, true); await temblar(o); return false; } });
    hud.sinOpciones(); sonidos.bravo();
    await saltar(o); await hud.leer(p.porque); await quitar(o);
  }
  await hud.bravo("¡Muy bien!", "Guantes de trabajo ≠ guantes aislantes");
  hud.progreso(2, 2); m.mirar(VISTA);
  hud.final({ titulo: "¡Etiquetas dominadas!", remate: "Verde, ámbar o roja: sabes qué riesgo tiene cada práctica.", botones: [{ t: "Siguiente · Tu paso 0", href: "../paso0/" }, { t: "Repetir", sec: true, accion: jugar }] });
}

m.alFotograma = (dt) => { plato.rotation.y += dt * 0.25; if (actual && m.animaciones.size === 0) { actual.rotation.y += dt * 0.5; m.renderer.shadowMap.needsUpdate = true; } };
window.__j = { m, hud, bandeja: (k) => m.aPantalla(bandejas[k].centro) };
m.mirar(VISTA, true); m.empezar(); hud.lista();
jugar();
