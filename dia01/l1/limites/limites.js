// «¿Se toca o no se toca?» · Día 1, lección 1 (Seguridad), microlearning 6.
// Los límites del taller en casa: qué es tu taller, qué necesita el permiso de conexión y qué no se toca.
// Después: los cuatro pasos del permiso de conexión, qué hacer ante una descarga y «ante la duda, parar».
import { crearHUD, sonidos, esperar, barajar } from "../../../comun/juego.js?v=f393f37-2612232033";
import { THREE, RoundedBoxGeometry, crearMundo, rotulo, sombras, lienzo, texturaDe } from "../../../comun/banco.js?v=f393f37-2612232033";

const hud = crearHUD({ id: "d01l1-limites", nombre: "¿Se toca o no se toca?" });
try { await Promise.race([document.fonts.load("800 40px Manrope"), esperar(2500)]); } catch { /* fuente del sistema */ }
const m = crearMundo(hud, { luz: [30, 60, 40] });
const { escena } = m;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, ...extra });
const caja = (w, h, d, material, x, y, z, r = 0.4) => { const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), material); o.position.set(x, y, z); return o; };

// ---------- El piso, como una maqueta ----------
const piso = new THREE.Group(); escena.add(piso);
{
  const [c, x] = lienzo(512, 512);
  for (let i = 0; i < 8; i++) { x.fillStyle = `hsl(28, 38%, ${44 + (i % 3) * 4 + Math.random() * 3}%)`; x.fillRect(0, i * 64, 512, 64); x.fillStyle = "rgba(40,20,8,.5)"; x.fillRect(0, i * 64, 512, 2); x.fillRect(((i * 197) % 400) + 40, i * 64, 2, 64); }
  const madera = texturaDe(c);
  const suelo = new THREE.Mesh(new RoundedBoxGeometry(74, 3, 64, 3, 0.8), [mat(0x5b4028), mat(0x5b4028), new THREE.MeshStandardMaterial({ map: madera, roughness: 0.6 }), mat(0x5b4028), mat(0x5b4028), mat(0x5b4028)]);
  suelo.position.set(0, -1.5, 0); piso.add(suelo);
  const pared = mat(0xe9e4d8, { roughness: 0.95 });
  piso.add(caja(74, 44, 2, pared, 0, 22, -31, 0.3), caja(2, 44, 62, pared, -36, 22, 0, 0.3));
  // ventana
  piso.add(caja(18, 16, 0.6, mat(0xffffff), -20, 27, -29.8), caja(16, 14, 0.7, new THREE.MeshStandardMaterial({ color: 0x9fd3ff, emissive: 0x6fb6f5, emissiveIntensity: 0.6, roughness: 0.2 }), -20, 27, -29.7));
  // puerta
  piso.add(caja(17, 35, 1, mat(0x7a5232, { roughness: 0.5 }), 24, 17.5, -29.6), caja(1.2, 1.2, 1.2, mat(0xd8b24a, { metalness: 1, roughness: 0.3 }), 18, 17, -28.8, 0.6));
  // sofá y alfombra
  const tela = mat(0x2f7f7a, { roughness: 0.9 });
  piso.add(caja(12, 6, 28, tela, -28, 3, 6, 1.5), caja(4, 13, 28, tela, -33, 6.5, 6, 1.5), caja(11, 4, 4, tela, -28, 7.5, -7, 1.5), caja(11, 4, 4, tela, -28, 7.5, 19, 1.5));
  piso.add(caja(9, 3, 9, mat(0xedcd45, { roughness: 0.9 }), -28, 7, 2, 1.4));
  const alfombra = new THREE.Mesh(new THREE.CylinderGeometry(14, 14, 0.3, 48), mat(0x243a66, { roughness: 1 })); alfombra.position.set(-10, 0.15, 6); piso.add(alfombra);
  // banco de trabajo con el HomeKit
  const tablero = mat(0x8a5a33, { roughness: 0.55 });
  piso.add(caja(34, 1.6, 16, tablero, 16, 14, 16, 0.4));
  for (const [dx, dz] of [[-15, -6], [15, -6], [-15, 6], [15, 6]]) piso.add(caja(1.6, 13.5, 1.6, mat(0x2a2e35), 16 + dx, 6.6, 16 + dz, 0.3));
  piso.add(caja(15, 0.3, 11, mat(0x22313a, { roughness: 0.85 }), 9, 14.95, 16, 0.1));
  piso.add(caja(7, 4, 5, new THREE.MeshPhysicalMaterial({ color: 0xc4261d, roughness: 0.4, clearcoat: 0.5 }), 6, 17, 14, 0.6), caja(3.4, 0.7, 0.8, mat(0x15171a), 6, 19.3, 14, 0.3));
  piso.add(caja(5.5, 4.6, 2.6, mat(0xf1f2f3, { roughness: 0.4 }), 12.5, 17.3, 17, 0.4), caja(4, 1.6, 0.4, mat(0x1d2c4a), 12.5, 17.6, 18.4, 0.1));
  // montaje terminado, con su clavija, junto a una regleta
  piso.add(caja(9, 0.6, 8, mat(0xc9a878, { roughness: 0.8 }), 24.5, 15.1, 16, 0.2), caja(4.6, 3.6, 2.4, mat(0xf1f2f3, { roughness: 0.4 }), 23.5, 17.2, 15, 0.4), caja(1.4, 1.4, 1.4, mat(0xf4f5f6), 26.6, 16.1, 17.5, 0.3));
  piso.add(caja(3, 1.6, 9, mat(0xeef0f1, { roughness: 0.35 }), 31, 15.6, 16, 0.5), caja(1.2, 0.5, 1.2, new THREE.MeshStandardMaterial({ color: 0xff3b2f, emissive: 0xff2a1a, emissiveIntensity: 1.4 }), 31, 16.5, 12.6, 0.2));
  const cableM = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(25.6, 16, 15), V(27.4, 15.3, 18), V(29, 15.4, 19.5), V(30.4, 16.3, 18.2)]), 20, 0.22, 8), mat(0x15171a)); piso.add(cableM);
  piso.add(caja(1.8, 1.4, 1.8, mat(0x15171a), 30.6, 16.5, 18, 0.5));
  // cuadro de la vivienda y telefonillo, junto a la puerta
  piso.add(caja(10, 8, 2.4, mat(0xf4f5f6, { roughness: 0.4 }), 4, 29, -29.4, 0.5), caja(7.4, 2.6, 0.5, mat(0x1d2c4a), 4, 29.6, -28.1, 0.1));
  piso.add(caja(4.4, 10, 2, mat(0xf4f5f6, { roughness: 0.4 }), 12.5, 25, -29.6, 0.5), caja(2.2, 8, 1.4, mat(0x2a2e35), 11.8, 25, -28.3, 0.6));
  // enchufe del salón (pared del fondo) y aplique (pared de la izquierda)
  piso.add(caja(4.6, 4.6, 0.8, mat(0xf4f5f6, { roughness: 0.4 }), -6, 7, -29.8, 0.3), caja(2.8, 2.8, 0.3, mat(0xd0d3d6), -6, 7, -29.5, 0.1));
  piso.add(caja(2.4, 2, 2, mat(0x2a2e35), -34.4, 31, -16, 0.4));
  const tulipa = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 3.4, 5, 28, 1, true), new THREE.MeshStandardMaterial({ color: 0xfff1cc, emissive: 0xffc35a, emissiveIntensity: 1.3, side: THREE.DoubleSide, roughness: 0.6 }));
  tulipa.position.set(-31.6, 32, -16); piso.add(tulipa);
  const luz = new THREE.PointLight(0xffc880, 380, 70, 1.8); luz.position.set(-30, 31, -16); escena.add(luz);
  // etiqueta del banco
  const cartel = rotulo(13, 2.6, (c, W, H) => { c.fillStyle = "#edcd45"; c.beginPath(); c.roundRect(0, 0, W, H, 24); c.fill(); c.fillStyle = "#060e28"; c.font = "800 100px Manrope, sans-serif"; c.fillText("MI TALLER", W / 2, H / 2 + 8); }, { basico: false });
  cartel.position.set(16, 12, 24.1); piso.add(cartel);
  piso.add(caja(34, 3.4, 0.5, mat(0x6f4626, { roughness: 0.6 }), 16, 12, 23.8, 0.2));
  sombras(piso); tulipa.castShadow = false;
}

const GENERAL = (v) => ({ o: [0, 15, 0], d: [0.72, 0.62, 1], w: v ? 80 : 104, h: 62 });
const CERCA = (p, v) => ({ o: [p.x, p.y, p.z], d: [0.72, 0.55, 1], w: v ? 40 : 56, h: 30 });

// ---------- Puntos calientes ----------
const SITIOS = [
  { id: "homekit", pos: V(9, 19.5, 16), ok: "taller", nombre: "Tu HomeKit, suelto y sin conectar", bien: "Suelto y sin conectar no hay tensión: es tu taller y aquí practicas tú.", mal: "El HomeKit suelto no está conectado a nada: no hay tensión. Es justo tu material de prácticas." },
  { id: "montaje", pos: V(26, 19, 16), ok: "permiso", nombre: "Tu montaje terminado, junto a la regleta", bien: "Se conecta, pero solo con el permiso de conexión de tu maestro.", mal: "Ningún montaje se conecta a la red sin la revisión y la aprobación de tu maestro. Ni «solo un segundo»." },
  { id: "cuadro", pos: V(4, 29, -27), ok: "no", nombre: "El cuadro de tu casa", bien: "La instalación de tu casa no es material de prácticas.", mal: "El cuadro de tu casa no se manipula sin el control y la supervisión de tu maestro." },
  { id: "enchufe", pos: V(-6, 7, -28), ok: "no", nombre: "El enchufe del salón, que está flojo", bien: "Aunque ya sepas cambiar uno: tu taller es tu HomeKit.", mal: "La tentación existe, pero no: los enchufes de casa no se tocan sin tu maestro." },
  { id: "aplique", pos: V(-31, 32, -16), ok: "no", nombre: "El punto de luz del salón", bien: "Los puntos de luz de casa tampoco son material de prácticas.", mal: "Los puntos de luz de tu casa no se manipulan sin el control de tu maestro." },
  { id: "telefonillo", pos: V(12.5, 25, -27), ok: "no", nombre: "El telefonillo del portal", bien: "Es de la comunidad: portero, telefonillo y zonas comunes no se tocan.", mal: "El telefonillo es instalación de la comunidad: no se toca." },
];
const OPCIONES = [{ id: "taller", t: "Puedo usarlo: no hay tensión" }, { id: "permiso", t: "Solo con permiso de conexión" }, { id: "no", t: "No se toca sin el maestro" }];
const capa = document.createElement("div"); document.body.append(capa);
const estilo = document.createElement("style");
estilo.textContent = `.sitio{position:fixed;left:0;top:0;z-index:6;width:32px;height:32px;margin:-52px 0 0 -16px;border-radius:50%;display:grid;place-items:center;pointer-events:none;background:var(--yellow);color:var(--navy-deep);font:800 18px/1 Manrope,sans-serif;box-shadow:0 6px 16px rgba(0,0,0,.45);animation:latido 1.4s ease-out infinite}.sitio::after{content:"";position:absolute;left:50%;top:100%;width:3px;height:16px;margin-left:-1.5px;background:inherit;border-radius:2px}.sitio.hecho{background:var(--teal);animation:none}.sitio.activo{transform-origin:center;outline:4px solid #fff}`;
document.head.append(estilo);
for (const s of SITIOS) { s.el = document.createElement("div"); s.el.className = "sitio"; s.el.textContent = "?"; capa.append(s.el); s.hecho = false; }
m.alFotograma = () => { for (const s of SITIOS) { const p = m.aPantalla(s.pos); s.el.style.transform = `translate(${p.x}px, ${p.y}px)`; } };

async function jugar() {
  hud.reiniciar(); capa.hidden = false;
  for (const s of SITIOS) { s.hecho = false; s.el.className = "sitio"; s.el.textContent = "?"; }
  // Parte 1 · El piso
  for (let n = 0; n < SITIOS.length; n++) {
    hud.progreso(4, 0); m.mirar(GENERAL);
    hud.paso(`${n} de ${SITIOS.length}`, "Tu casa es tu taller… ¿o no?", "Toca cada <b>punto amarillo</b> del piso y decide qué puedes hacer ahí.");
    const s = await m.tocar(SITIOS.filter((q) => !q.hecho).map((q) => ({ id: q.id, pos: q.pos, r: 5, min: 46, sitio: q }))).then((t) => t.sitio);
    s.el.classList.add("activo"); sonidos.carta();
    m.mirar((v) => CERCA(s.pos, v));
    hud.paso(`${n + 1} de ${SITIOS.length}`, s.nombre, "¿Qué puedes hacer aquí?");
    await hud.opciones(OPCIONES, { columnas: "auto", valida: (o) => { if (o.id === s.ok) return true; hud.pista(s.mal, true, 5200); return false; } });
    hud.sinOpciones(); s.hecho = true; s.el.className = "sitio hecho"; s.el.textContent = "✓";
    sonidos.bravo(); await hud.leer(s.bien);
  }
  m.mirar(GENERAL);
  await hud.bravo("¡Bravo!", "Tu taller es tu HomeKit");
  capa.hidden = true;
  // Parte 2 · El permiso de conexión
  hud.progreso(4, 1);
  const PASOS = [
    "Termino el montaje y lo compruebo sin tensión", "Subo la foto o el vídeo del montaje y de la comprobación",
    "Mi maestro lo revisa y me da el permiso, o me lo devuelve", "Solo con el permiso, conecto y pruebo",
  ].map((t, n) => ({ t, n }));
  const orden = barajar(PASOS);
  for (let k = 0; k < PASOS.length; k++) {
    hud.paso(`Paso ${k + 1} de 4`, "El permiso de conexión", "Tu montaje está terminado y has leído la lección entera. Toca los cuatro pasos <b>en orden</b>.");
    await hud.opciones(orden.map((p) => ({ ...p, hecha: p.n < k })), { columnas: 1, valida: (o) => { if (o.n === k) return true; hud.pista(o.n === 3 ? "Sin permiso no hay conexión. Ni «solo un segundo para ver si funciona»." : "Ese paso va más tarde. ¿Qué tiene que pasar antes?", true, 4500); return false; } });
  }
  hud.sinOpciones();
  await hud.bravo("¡Eso es!", "Sin permiso no hay conexión");
  // Parte 3 · Una descarga
  hud.progreso(4, 2);
  hud.paso("Ojalá no lo necesites", "Una persona recibe una descarga", "La persona <b>sigue en contacto con el cable</b>. ¿Qué haces?");
  await hud.opciones(barajar([
    { t: "Tiro de la persona para separarla del cable", pista: "No la toques mientras siga en contacto: te llevarías la descarga tú también." },
    { t: "No la toco, corto la corriente solo si puedo sin riesgo y llamo al 112", bien: true },
    { t: "Espero a ver si se suelta solo", pista: "No esperes: corta la corriente si puedes hacerlo sin riesgo y llama al 112, o al número de emergencias de tu país." },
  ]), { columnas: 1, valida: (o) => { if (o.bien) return true; hud.pista(o.pista, true, 5000); return false; } });
  hud.sinOpciones();
  await hud.bravo("¡Bien!", "No tocar, cortar si se puede y 112");
  // Parte 4 · Ante la duda
  hud.progreso(4, 3);
  hud.paso("Última", "Un paso del taller no te cuadra", "No sabes si lo estás haciendo bien. ¿Qué haces?");
  await hud.opciones(barajar([
    { t: "Improviso: ya saldrá", pista: "Ante la duda, parar. No se improvisa." },
    { t: "Paro y pregunto en «estoy atascado»", bien: true },
    { t: "Lo conecto para ver qué pasa", pista: "Nada se conecta sin permiso. Ante la duda, parar y preguntar." },
  ]), { columnas: 1, valida: (o) => { if (o.bien) return true; hud.pista(o.pista, true, 4500); return false; } });
  hud.sinOpciones();
  await hud.bravo("¡Eso es!", "Preguntar es de profesionales");
  hud.progreso(4, 4);
  hud.final({ titulo: "¡Límites claros!", remate: "Tu taller es tu HomeKit. Lo demás, con tu maestro.", botones: [{ t: "Las cinco reglas, en una hoja", href: "../cinco-reglas/" }, { t: "Repetir", sec: true, accion: jugar }] });
}

window.__j = { m, hud, sitio: (id) => m.aPantalla(SITIOS.find((s) => s.id === id).pos) };
m.mirar(GENERAL, true); m.empezar(); hud.lista();
jugar();
