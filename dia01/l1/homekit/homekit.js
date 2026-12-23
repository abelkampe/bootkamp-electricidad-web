// «Tu simulacro» · Día 1, lección 1 (Seguridad: las cinco reglas de oro y los límites del taller en casa).
// El mismo simulacro del taller y del entregable, con el material del alumno: el cuadro del HomeKit suelto, una brida,
// una tarjeta hecha en casa, el multímetro apagado, un folio con los puntos F, N y PE y cinta de carrocero.
// Nivel 1: paso 0, las cinco reglas en orden, la reposición al revés y los límites del taller en casa.
// Nivel 2: el test de 10 preguntas de la lección (todas de seguridad: la fallada vuelve a salir hasta acertarla).
// Contenido: «D01-L1 · 2 · Lección · rev1» (RD 614/2001, anexo II, A.1 y A.2).
import { crearHUD, sonidos, esperar, barajar } from "../../../comun/juego.js?v=f393f37-2612232033";
import { THREE, RoundedBoxGeometry, crearMundo, crearBanco, rotulo, sombras, lienzo, texturaDe } from "../../../comun/banco.js?v=f393f37-2612232033";
import { hacerTest } from "../../../comun/test.js?v=f393f37-2612232033";
import { caja, cil, grupo, mat, brillo, acero } from "../../l2/almacen/herramientas.js?v=f393f37-2612232033";

const hud = crearHUD({ id: "d01l1-homekit-1", nombre: "Tu simulacro", leccion: "Día 1 · Lección 1 · Las cinco reglas de oro" });
try { await Promise.race([document.fonts.load("800 40px Manrope"), esperar(2500)]); } catch { /* fuente del sistema */ }
const m = crearMundo(hud);
const { escena } = m;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const giro = (x = 0, y = 0, z = 0) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, "YXZ"));
const PARED = -15, vertical = window.innerWidth < window.innerHeight;
crearBanco(escena, { tapete: [66, 30], centro: [-2, 2] });

const VISTAS = {
  mesa: () => ({ o: [-2, 5, 1], d: [0, 0.95, 1], w: vertical ? 66 : 74, h: vertical ? 44 : 38 }),
  cuadro: () => ({ o: [6, 9, -4], d: [0, 0.5, 1], w: 34, h: 26 }),
  folio: () => ({ o: [-20, 2, 3], d: [0, 1.2, 1], w: 40, h: 34 }),
  casa: () => ({ o: [0, 24, PARED], d: [0, 0.22, 1], w: vertical ? 70 : 84, h: 40 }),
  todo: () => ({ o: [0, 14, -4], d: [0, 0.5, 1], w: vertical ? 70 : 86, h: 58 }),
};

// ---------- La casa, al fondo: lo que no es material de prácticas ----------
{
  const [c, x] = lienzo(512, 512);
  x.fillStyle = "#56627a"; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 14000; i++) { x.fillStyle = `rgba(${Math.random() < 0.5 ? "255,255,255" : "10,16,40"},${Math.random() * 0.05})`; x.fillRect(Math.random() * 512, Math.random() * 512, 3, 3); }
  const t = texturaDe(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 2);
  const pared = new THREE.Mesh(new THREE.PlaneGeometry(520, 160), new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 })); pared.position.set(0, 78, PARED); pared.receiveShadow = true; escena.add(pared);
  const zocalo = new THREE.Mesh(new THREE.BoxGeometry(520, 2.2, 0.8), mat(0x8b5a33, { roughness: 0.6 })); zocalo.position.set(0, 1.1, PARED + 0.4); escena.add(zocalo);
}
const blanco = brillo(0xf1f2f3), azul = brillo(0x1d2c4a), gris = mat(0xe3e5e7, { roughness: 0.45 });
const letrero = (texto, w) => rotulo(w, 2.2, (c, W, H) => { c.fillStyle = "#f3e9c6"; c.fillRect(0, 0, W, H); c.fillStyle = "#1c2233"; let f = H * 0.62; do { f -= 3; c.font = `800 ${f}px Manrope, sans-serif`; } while (c.measureText(texto).width > W - 30); c.fillText(texto, W / 2, H / 2 + 5); }, { transparente: false, basico: false });
// módulos de carril DIN: [ancho, ...]; devuelve el grupo y las manetas
function modulos(anchos, alto = 9) {
  const g = grupo(), manetas = []; let x0 = -anchos.reduce((a, b) => a + b, 0) / 2;
  for (const w of anchos) {
    const cx = x0 + w / 2; x0 += w;
    g.add(caja(w - 0.16, alto, 3.2, gris, cx, 0, 1.6, 0.25));
    const v = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(2.2, w - 0.9), alto * 0.42), mat(0xc9cdd1, { roughness: 0.6 })); v.position.set(cx, 0, 3.21); g.add(v);
    const maneta = caja(w > 4 ? 3 : 1.4, 1.6, 1.9, azul, cx, 1, 4, 0.3); maneta.rotation.x = -0.35; g.add(maneta); manetas.push(maneta);
  }
  return { g, manetas };
}
const casa = {};
{
  // cuadro de la vivienda
  const c = grupo(caja(34, 24, 7, blanco, 0, 0, 3.5, 1.2), caja(30, 11, 0.4, mat(0x9aa0a6), 0, 3, 7.05, 0.3));
  const mods = modulos([5.4, 5.4, 3.3, 3.3, 3.3, 3.3, 3.3]); mods.g.position.set(0, 3, 7.1); c.add(mods.g);
  const l = letrero("CUADRO DE TU CASA", 20); l.position.set(0, -7.5, 7.05); c.add(l);
  c.position.set(vertical ? 4 : 6, 34, PARED); escena.add(sombras(c)); casa.cuadro = c.position.clone().add(V(0, 2, 8));
  // enchufe del salón, flojo
  const e = grupo(caja(9.4, 9.4, 1.3, brillo(0xf4f5f6), 0, 0, 0.65, 0.6));
  const hueco = new THREE.Mesh(new THREE.CircleGeometry(3.1, 40), mat(0xdadcde)); hueco.position.z = 1.31; e.add(hueco);
  for (const dx of [-1, 1]) { const a = new THREE.Mesh(new THREE.CircleGeometry(0.42, 20), new THREE.MeshBasicMaterial({ color: 0x050505 })); a.position.set(dx, 0, 1.32); e.add(a); }
  e.rotation.z = 0.12; e.rotation.x = 0.06;
  const pe = grupo(e); const le = letrero("ENCHUFE DEL SALÓN", 15); le.position.set(0, -7.4, 0.05); pe.add(le);
  pe.position.set(vertical ? -22 : -30, 30, PARED); escena.add(sombras(pe)); casa.enchufe = pe.position.clone().add(V(0, 0, 2));
  // telefonillo de la comunidad
  const t = grupo(caja(8, 19, 3, blanco, 0, 0, 1.5, 0.8), caja(3.2, 15, 2.6, brillo(0xdfe2e5), -1.6, 0.6, 3.6, 1.2), caja(1.6, 1.6, 0.5, mat(0x1d2c4a), 2.2, -3, 3.1, 0.4), caja(1.6, 1.6, 0.5, mat(0x1d2c4a), 2.2, -5.6, 3.1, 0.4));
  const lt = letrero("TELEFONILLO", 11); lt.position.set(0, -12, 0.05); t.add(lt);
  t.position.set(vertical ? 26 : 34, 32, PARED); escena.add(sombras(t)); casa.telefonillo = t.position.clone().add(V(0, 0, 4));
}

// ---------- El HomeKit sobre la mesa ----------
// Cuadro de superficie con el diferencial y los dos magnetotérmicos: suelto, sin cablear y sin enchufar.
const cuadro = new THREE.Group(); cuadro.position.set(6, 10, -5); escena.add(cuadro);
const MAN = {};
{
  cuadro.add(caja(27, 20, 9, blanco, 0, 0, 0, 1.4), caja(22, 11.6, 0.5, mat(0x9aa0a6), 0, 1, 4.4, 0.3));
  const mods = modulos([5.6, 2.9, 2.9]); mods.g.position.set(0, 1, 4.5); cuadro.add(mods.g);
  ["diferencial", "magneto1", "magneto2"].forEach((id, i) => { MAN[id] = { mesh: mods.manetas[i], arriba: true }; });
  const tira = rotulo(22, 2.6, (c, W, H) => { c.fillStyle = "#fbfbf6"; c.fillRect(0, 0, W, H); c.fillStyle = "#1c2233"; c.font = `800 ${H * 0.4}px Manrope, sans-serif`; c.font = `800 ${H * 0.36}px Manrope, sans-serif`; c.textAlign = "right"; c.fillText("DIFERENCIAL", W * 0.475, H / 2 + 3); c.textAlign = "left"; c.fillText("MAGNETOTÉRMICOS", W * 0.525, H / 2 + 3); }, { px: 48, transparente: false, basico: false });
  tira.scale.x = 1; tira.position.set(0, -7.2, 4.67); cuadro.add(tira);
  const pegatina = rotulo(9, 2, (c, W, H) => { c.fillStyle = "#edcd45"; c.beginPath(); c.roundRect(0, 0, W, H, 16); c.fill(); c.fillStyle = "#06122a"; c.font = `800 ${H * 0.56}px Manrope, sans-serif`; c.fillText("HOMEKIT", W / 2, H / 2 + 3); }, { basico: false });
  pegatina.position.set(-8, 8.4, 4.56); cuadro.add(pegatina);
  sombras(cuadro);
}
const posManeta = (id, dz = 0) => MAN[id].mesh.getWorldPosition(new THREE.Vector3()).add(V(0, 0, dz));
function ponerManeta(id, arriba, anima = true) {
  const q = MAN[id]; q.arriba = arriba; const y1 = arriba ? 1 : -1, r1 = arriba ? -0.35 : 0.35, y0 = q.mesh.position.y, r0 = q.mesh.rotation.x;
  if (!anima) { q.mesh.position.y = y1; q.mesh.rotation.x = r1; return Promise.resolve(); }
  sonidos.clavija(); return m.animar(0.22, (u) => { q.mesh.position.y = y0 + (y1 - y0) * u; q.mesh.rotation.x = r0 + (r1 - r0) * u; m.renderer.shadowMap.needsUpdate = true; });
}

// Brida (representa el bloqueo) y tarjeta hecha en casa, con su trozo de cinta de carrocero.
const brida = grupo(caja(8.5, 0.16, 0.42, mat(0xf2f2ee, { roughness: 0.5 }), 0, 0.1, 0, 0.05), caja(0.9, 0.5, 0.8, mat(0xe6e6e0), -4.4, 0.25, 0, 0.12)); escena.add(sombras(brida));
const bridaPuesta = grupo(new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.13, 8, 28), mat(0xf2f2ee, { roughness: 0.5 })), caja(0.8, 0.5, 0.7, mat(0xe6e6e0), 1.25, 0, 0, 0.12), caja(0.36, 0.14, 3, mat(0xf2f2ee), 1.3, 0, 1.6, 0.04));
bridaPuesta.children[0].rotation.y = Math.PI / 2; escena.add(sombras(bridaPuesta));
const tarjeta = grupo();
{
  const cara = rotulo(6.4, 8.2, (c, W, H) => {
    c.fillStyle = "#fdfcf5"; c.fillRect(0, 0, W, H); c.strokeStyle = "#c9c4b0"; c.lineWidth = 4; c.strokeRect(2, 2, W - 4, H - 4);
    c.fillStyle = "#c2181b"; c.font = "800 78px Manrope, sans-serif"; c.fillText("NO", W / 2, 96); c.font = "800 54px Manrope, sans-serif"; c.fillText("CONECTAR", W / 2, 168);
    c.fillStyle = "#1b2b6b"; c.font = "italic 600 40px 'Instrument Sans', sans-serif"; c.fillText("Trabajando:", W / 2, 262); c.fillText("tu nombre", W / 2, 326); c.fillText("hoy · 9:30 h", W / 2, 390);
  }, { transparente: false, basico: false });
  const cinta = caja(3.4, 1.5, 0.06, mat(0xe7d9a8, { roughness: 0.9 }), 0, 4.2, 0.03, 0.02);
  tarjeta.add(cara, cinta); escena.add(sombras(tarjeta, true, false));
}
// Folio con los cuatro puntos dibujados.
const FOLIO = V(-18, 0.04, 8.5), PUNTOS = { prueba: [0, -4.6], F: [-6.6, 2.6], N: [0, 2.6], PE: [6.6, 2.6] };
{
  const f = rotulo(23, 16, (c, W, H) => {
    c.fillStyle = "#fdfdfa"; c.fillRect(0, 0, W, H); const u = W / 23;
    c.lineWidth = 5; c.strokeStyle = "#1b2b6b"; c.fillStyle = "#1b2b6b";
    for (const [k, [x, z]] of Object.entries(PUNTOS)) {
      const px = W / 2 + x * u, py = H / 2 + z * u; c.beginPath(); c.arc(px, py, u * 1.15, 0, 7); c.stroke();
      c.font = `800 ${u * 1.05}px Manrope, sans-serif`; c.fillText(k === "prueba" ? "✓" : k, px, py + u * 0.08);
      c.font = `italic 600 ${u * 0.78}px 'Instrument Sans', sans-serif`; c.fillText({ prueba: "prueba del aparato", F: "fase", N: "neutro", PE: "tierra" }[k], px, py + u * 2.15);
    }
  }, { px: 44, transparente: false, basico: false });
  f.rotation.x = -Math.PI / 2; f.position.copy(FOLIO); f.receiveShadow = true; escena.add(f);
}
const punto = (k, alto = 0.2) => V(FOLIO.x + PUNTOS[k][0], alto, FOLIO.z + PUNTOS[k][1]);
// Multímetro, apagado, con sus dos puntas.
const multimetro = grupo(caja(8.6, 2.8, 16, brillo(0xf0b323), 0, 1.4, 0, 1.2), caja(7.4, 0.5, 14.6, mat(0x23262c, { roughness: 0.5 }), 0, 2.75, 0, 0.6));
{
  const pantalla = caja(5.8, 0.1, 3.4, mat(0x6f7a6c, { roughness: 0.3 }), 0, 3.02, -4.6, 0.2);
  const dial = grupo(cil(2.3, 2.3, 0.7, mat(0x15171a), 0, 3.2, 1.2), caja(0.5, 0.3, 2.2, mat(0xf2f2ee), 0, 3.6, 0.5, 0.1)); dial.children[1].rotation.y = 0.9;
  const off = rotulo(3, 1, (c, W, H) => { c.fillStyle = "#fff"; c.font = `800 ${H * 0.7}px Manrope, sans-serif`; c.fillText("OFF", W / 2, H / 2 + 2); }, { px: 50 }); off.rotation.x = -Math.PI / 2; off.position.set(-2.6, 3.03, -1.4);
  multimetro.add(pantalla, dial, off, cil(0.55, 0.55, 0.3, mat(0x15171a), -1.6, 3.05, 5.6), cil(0.55, 0.55, 0.3, mat(0xc2181b), 1.6, 3.05, 5.6));
  multimetro.position.set(-27, 0, -6.5); multimetro.rotation.y = 0.2; escena.add(sombras(multimetro));
}
// puntas: la punta metálica en el origen, el mango hacia +Z
function hacerPunta(color) { const g = grupo(cil(0.14, 0.14, 2.4, acero, 0, 0, 1.2, "z", 10), cil(0.5, 0.42, 7.5, brillo(color), 0, 0, 6, "z", 16), cil(0.72, 0.72, 0.5, brillo(color), 0, 0, 2.6, "z", 16)); escena.add(sombras(g)); return g; }
const roja = hacerPunta(0xc2181b), negra = hacerPunta(0x17181b);
const TUMBADA = giro(0, Math.PI / 2), EN_MANO = (g) => giro(-0.5, g * 2.2); // mango hacia arriba y hacia quien mira; en positivo se hunde en la mesa
const REPOSO_PUNTAS = [V(-15, 0.45, -11), V(-15, 0.45, -8.4)];
const cables = [];
function rehacerCables() {
  [[roja, 1.6, 0xc2181b], [negra, -1.6, 0x17181b]].forEach(([p, dx, color], i) => {
    const a = multimetro.localToWorld(V(dx, 3.2, 5.6)), b = p.localToWorld(V(0, 0, 9.8)), medio = a.clone().lerp(b, 0.5); medio.y = 0.5; medio.z += 6 + i * 1.5; medio.x -= 3;
    const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, a.clone().add(V(0, 0.2, 2.5)), medio, b.clone().add(V(0, 0.4, 2)), b]), 36, 0.2, 8);
    if (cables[i]) { cables[i].geometry.dispose(); cables[i].geometry = geo; } else { cables[i] = new THREE.Mesh(geo, mat(color, { roughness: 0.6 })); cables[i].castShadow = true; escena.add(cables[i]); }
  });
}
let cableSucio = false;
async function llevarPuntas(a, b, quatA = EN_MANO(-0.3), quatB = EN_MANO(0.3)) {
  cableSucio = true; await Promise.all([m.llevar(roja, a, { quat: quatA, dur: 0.5, arco: 3 }), m.llevar(negra, b, { quat: quatB, dur: 0.5, arco: 3 })]); cableSucio = false; rehacerCables();
}
// Cinta de carrocero y la zona delimitada alrededor del cuadro.
const rollo = grupo(new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 2.4, 40, 1, true), mat(0xe7d9a8, { roughness: 0.9 })), new THREE.Mesh(new THREE.RingGeometry(1.9, 3, 40), mat(0xe7d9a8, { roughness: 0.9 })), new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 2.4, 30, 1, true), mat(0x8a6a45, { roughness: 0.8, side: THREE.DoubleSide })));
rollo.children[0].position.y = rollo.children[2].position.y = 1.2; rollo.children[1].rotation.x = -Math.PI / 2; rollo.children[1].position.y = 2.41; rollo.position.set(26, 0, 9); escena.add(sombras(rollo));
const zona = grupo();
{
  const cinta = mat(0xe7d9a8, { roughness: 0.9 });
  for (const [w, d, x, z] of [[34, 1.6, 0, -8.6], [34, 1.6, 0, 8.6], [1.6, 18.8, -16.2, 0], [1.6, 18.8, 16.2, 0]]) zona.add(caja(w, 0.08, d, cinta, x, 0.05, z, 0.02));
  zona.position.set(6, 0, -3.4); escena.add(zona);
}
const REPOSO = { brida: [V(24, 0, 1.5), giro(0, 0.3)], tarjeta: [V(23, 0.06, -5), giro(-Math.PI / 2, 0, -0.12)] };
const tarjetaPuesta = () => [posManeta("magneto1", 0.4).add(V(0.6, -7.6, 0)), giro(0, 0, 0.05)];
const puesto = { brida: false, tarjeta: false, zona: false };
function ponerBrida(si) { puesto.brida = si; brida.visible = !si; bridaPuesta.visible = si; if (si) { bridaPuesta.position.copy(posManeta("magneto1", 0.2)); } m.renderer.shadowMap.needsUpdate = true; }
async function ponerZona(si) { if (si) zona.visible = true; await m.animar(0.45, (u) => { zona.scale.setScalar(Math.max(0.001, si ? u : 1 - u)); m.renderer.shadowMap.needsUpdate = true; }); zona.visible = si; puesto.zona = si; if (si) sonidos.clavija(); }

function preparar(aplicado = false) {
  for (const id in MAN) ponerManeta(id, true, false);
  if (aplicado) ponerManeta("magneto1", false, false);
  escena.updateMatrixWorld(true);
  brida.position.copy(REPOSO.brida[0]); brida.quaternion.copy(REPOSO.brida[1]); ponerBrida(aplicado);
  const [p, q] = aplicado ? tarjetaPuesta() : REPOSO.tarjeta; tarjeta.position.copy(p); tarjeta.quaternion.copy(q); puesto.tarjeta = aplicado;
  zona.visible = aplicado; zona.scale.setScalar(aplicado ? 1 : 0.001); puesto.zona = aplicado;
  roja.position.copy(REPOSO_PUNTAS[0]); negra.position.copy(REPOSO_PUNTAS[1]); roja.quaternion.copy(TUMBADA); negra.quaternion.copy(TUMBADA);
  escena.updateMatrixWorld(true); rehacerCables();
  dianaDe = null; hud.globo(null); hud.pildora(null); hud.sinOpciones(); m.sinToque(); marcas(false);
  m.renderer.shadowMap.needsUpdate = true;
}

// ---------- Las cinco reglas, siempre a la vista ----------
const REGLAS = [
  { corto: "Desconectar", t: "Desconectar" },
  { corto: "Que no vuelva", t: "Prevenir cualquier posible realimentación" },
  { corto: "Verificar", t: "Verificar la ausencia de tensión" },
  { corto: "Tierra y cortocircuito", t: "Poner a tierra y en cortocircuito" },
  { corto: "Proteger y señalizar", t: "Proteger frente a lo que sigue en tensión y señalizar la zona" },
];
{
  const estilo = document.createElement("style");
  estilo.textContent = `.progreso li.num{width:22px;height:22px;border-radius:50%;display:grid;place-items:center;font:800 12px/1 Manrope,sans-serif;color:#cfd8ea;transform:none}.progreso li.num.hecho{color:#06230e}.progreso li.num.actual{color:#06122a;transform:scale(1.18)}
  .sitio{position:fixed;left:0;top:0;z-index:6;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;display:grid;place-items:center;pointer-events:none;background:var(--yellow);color:var(--navy-deep);font:800 19px/1 Manrope,sans-serif;box-shadow:0 6px 16px rgba(0,0,0,.45);animation:latido 1.4s ease-out infinite}.sitio.hecho{background:var(--teal);animation:none}
  .lista5{margin:4px 0 0;padding:0;list-style:none;display:grid;gap:3px}.lista5 li{display:flex;gap:8px;align-items:baseline}.lista5 b{flex:none;width:20px;height:20px;border-radius:50%;background:var(--teal);color:#06230e;display:inline-grid;place-items:center;font:800 12px/1 Manrope,sans-serif}`;
  document.head.append(estilo);
}
const chips = (n) => { document.getElementById("progreso").innerHTML = REGLAS.map((_, i) => `<li class="num ${i < n ? "hecho" : i === n ? "actual" : ""}">${i + 1}</li>`).join(""); };
const ORDEN = barajar(REGLAS.map((r, id) => ({ id, t: r.t })));
const SALTADA = [
  "Lo primero es desconectar: separar tu zona de trabajo de todas sus fuentes de alimentación.",
  "Antes hay que evitar que vuelva la tensión. Si verificas sin bloquear, alguien puede subir la maneta entre tu comprobación y tu trabajo.",
  "Antes hay que verificar. Es la única regla que demuestra que las dos primeras han funcionado: si el cuadro estaba mal rotulado, aquí aparece.",
  "Te has saltado la regla 4. Un profesional no se salta una regla: comprueba si aplica y dice por qué.",
];
async function elegirRegla(n) {
  chips(n); m.mirar(VISTAS.mesa);
  hud.paso(`Regla ${n + 1} de 5`, n ? "¿Cuál es la siguiente?" : "¿Cuál es la primera?", "Las cinco reglas de oro son un proceso: se hacen <b>en orden</b>.");
  await hud.opciones(ORDEN.map((r) => ({ ...r, hecha: r.id < n })), { columnas: 1, valida: (op) => { if (op.id === n) return true; hud.pista(SALTADA[n]); return false; } });
  hud.sinOpciones();
}
const titulo = (n) => `Regla ${n + 1} de 5 · ${REGLAS[n].corto}`;

let dianaDe = null;
async function tocarUno(id, pos, w, h, r = 5) { dianaDe = () => m.marco(pos(), w, h, { texto: "Toca aquí" }); await m.tocar([{ id, pos, r, min: 40 }]); dianaDe = null; }

// ---------- Nivel 1 · El simulacro ----------
async function simulacro() {
  hud.id = "d01l1-homekit-1"; hud.reiniciar(); preparar(false); chips(-1);
  m.mirar(VISTAS.mesa);
  hud.paso("Tu primer simulacro", "Las cinco reglas, en tu HomeKit", "Es lo que vas a hacer en el taller y a grabar en el entregable. El cuadro del HomeKit está <b>suelto, sin cablear y sin enchufar</b>: aquí no hay tensión.");
  await hud.opciones([{ t: "Empezar" }]); hud.sinOpciones();
  // Paso 0
  hud.paso("Antes de la regla 1", "¿Cómo empiezas el vídeo?", "Tienes el móvil fijo y el material sobre la mesa.");
  await hud.opciones(barajar([
    { t: "Bajo la maneta: es la regla 1", pista: "Antes de la regla 1 va el paso 0. Si el vídeo no lo muestra, el entregable es no apto, aunque el montaje esté perfecto." },
    { t: "Con el paso 0: etiqueta verde, nada conectado, herramientas revisadas, puesto en condiciones y gafas puestas", bien: true },
    { t: "Mido un enchufe, para enseñar dónde hay tensión", pista: "Las puntas nunca se acercan a la instalación de la casa ni a un enchufe." },
  ]), { columnas: 1, valida: (op) => { if (op.bien) return true; hud.pista(op.pista); return false; } });
  hud.sinOpciones();
  await hud.leer("«Taller de seguridad, etiqueta verde. No hay tensión: el cuadro está suelto, sin cablear y sin enchufar. Herramientas revisadas y sin daños. Luz suficiente, mesa seca y estable, nadie alrededor y móvil fijo. Llevo gafas».");
  // Regla 1
  await elegirRegla(0); m.mirar(VISTAS.cuadro);
  hud.paso(titulo(0), "Baja la maneta", "Toca la maneta de un <b>magnetotérmico</b> del kit para cortar.");
  for (;;) {
    const t = await m.tocar(Object.keys(MAN).map((id) => ({ id, pos: () => posManeta(id), r: 2.4, min: 26 })));
    if (t.id !== "diferencial") { if (t.id === "magneto2") { MAN.magneto1 = MAN.magneto2; } await ponerManeta("magneto1", false); break; }
    hud.pista("Ese es el diferencial. En el simulacro se corta con el magnetotérmico del kit.", false, 5200);
  }
  await hud.leer("Di en voz alta qué estás cortando y que no hay otra fuente. Desconectar no es «apagar algo»: es asegurarte de que a tu zona no le llega energía por ningún lado.");
  await hud.bravo("¡Cortado!", "Regla 1 · Desconectar");
  // Regla 2
  await elegirRegla(1);
  hud.paso(titulo(1), "Representa el bloqueo", "Tu HomeKit no trae candado ni bloqueador. Toca la <b>brida</b> para ponerla en la maneta.");
  await tocarUno("brida", () => brida.position.clone().add(V(0, 0.5, 0)), 10, 4);
  m.mirar(VISTAS.cuadro); await m.llevar(brida, posManeta("magneto1", 1), { dur: 0.6, arco: 6 }); ponerBrida(true); sonidos.clavija();
  m.mirar(VISTAS.mesa);
  hud.paso(titulo(1), "Señaliza el corte", "Ahora toca la <b>tarjeta</b> que has hecho en casa: «No conectar · Trabajando», con tu nombre, la fecha y la hora.");
  await tocarUno("tarjeta", () => tarjeta.position.clone(), 8, 9);
  { m.mirar(VISTAS.cuadro); const [p, q] = tarjetaPuesta(); await m.llevar(tarjeta, p, { quat: q, dur: 0.7, arco: 6 }); puesto.tarjeta = true; sonidos.clavija(); }
  await hud.leer("Se dice: «En obra, bloqueador y candado. El que bloquea, desbloquea». La brida y la tarjeta solo representan el gesto: no son un bloqueo real.");
  await hud.bravo("¡Que no vuelva!", "Regla 2 · El que bloquea, desbloquea");
  // Regla 3
  await elegirRegla(2); m.mirar(VISTAS.folio);
  const explica = () => hud.paso(titulo(2), "Probar, medir, probar", "Todo es simulado: el multímetro va <b>apagado</b> y las puntas van a los puntos del folio. Haz la secuencia completa.");
  explica();
  const hechas = new Set(); let sec = "";
  const PASOS = [{ id: "P", t: "Probar el aparato" }, { id: "F-N", t: "Medir fase-neutro" }, { id: "F-PE", t: "Medir fase-tierra" }, { id: "N-PE", t: "Medir neutro-tierra" }, { id: "X", t: "Encender el multímetro y medir un enchufe" }];
  for (;;) {
    const op = await hud.opciones(PASOS.map((p) => ({ ...p, hecha: hechas.has(p.id) })), { columnas: "auto", valida: (o) => {
      let pista = "";
      if (o.id === "X") pista = "Hoy no se mide nada: el multímetro va apagado y las puntas nunca se acercan a la instalación de la casa ni a un enchufe. A medir se aprende el día 3.";
      else if (o.id !== "P" && !sec) pista = "Primero se prueba el aparato donde se sabe que hay tensión. Si está averiado, dirá «no hay tensión» aunque la haya.";
      else if (o.id === "P" && sec && hechas.size < 3) pista = "Todavía faltan medidas. En una vivienda son tres: fase-neutro, fase-tierra y neutro-tierra.";
      if (pista) { hud.pista(pista); return false; } return true;
    } });
    hud.sinOpciones();
    if (op.id === "P") {
      await llevarPuntas(punto("prueba").add(V(-0.5, 0, 0)), punto("prueba").add(V(0.5, 0, 0))); sec += "P";
      if (hechas.size === 3) break;
      explica(); hud.pista("Probado: el aparato funciona. Ahora, las tres medidas.", false, 6000);
    } else {
      const [a, b] = op.id.split("-"); await llevarPuntas(punto(a), punto(b)); hechas.add(op.id); sec += "M"; explica();
      hud.pista(hechas.size < 3 ? "Una medida hecha. Entre todos los conductores, de dos en dos." : "Las tres medidas. Falta volver a probar el aparato: así sabes que no se ha estropeado en medio.", false, 6000);
    }
  }
  await hud.leer("Probar, medir, probar. Hoy es un gesto, con el multímetro apagado; en obra se hace con un comprobador de ausencia de tensión, que facilita la empresa. A medir de verdad se aprende el día 3.");
  cableSucio = true; await Promise.all([m.llevar(roja, REPOSO_PUNTAS[0], { quat: TUMBADA, dur: 0.5 }), m.llevar(negra, REPOSO_PUNTAS[1], { quat: TUMBADA, dur: 0.5 })]); cableSucio = false; rehacerCables();
  await hud.bravo("¡Verificado!", "Regla 3 · Probar, medir, probar");
  // Regla 4
  await elegirRegla(3);
  hud.paso(titulo(3), "¿Aplica en tu taller?", "Esta regla no lleva ningún objeto: se dice en voz alta si aplica y por qué.");
  await hud.opciones([
    { t: "Sí: hay que ponerla siempre", pista: "Siempre, solo en alta tensión. En baja tensión, solo si la instalación puede ponerse en tensión por accidente." },
    { t: "No hace falta", pista: "«No hace falta» no vale. Un profesional no se salta la regla: comprueba si aplica y dice por qué." },
    { t: "Aquí no aplica: el cuadro no está conectado a nada", bien: true },
  ], { columnas: 1, valida: (op) => { if (op.bien) return true; hud.pista(op.pista); return false; } });
  hud.sinOpciones();
  await hud.leer("«En baja tensión, solo si se puede poner en tensión por accidente. Aquí no aplica: el cuadro no está conectado a nada».");
  await hud.bravo("¡Eso es!", "Regla 4 · Se dice si aplica y por qué");
  // Regla 5
  await elegirRegla(4);
  hud.paso(titulo(4), "Delimita tu zona", "Toca la <b>cinta</b> para marcar un rectángulo alrededor del cuadro.");
  await tocarUno("cinta", () => rollo.position.clone().add(V(0, 1.2, 0)), 7, 5);
  await ponerZona(true);
  await hud.leer("Di qué taparías si hubiera algo cerca con tensión. En obra se usan pantallas, fundas o capuchones aislantes, y la zona se delimita y se señaliza.");
  await hud.bravo("¡Sin tensión!", "Cinco reglas, en orden");
  chips(5);
  hud.paso("Las cinco, en orden", "Hasta completar las cinco, no está sin tensión", `<ol class="lista5">${REGLAS.map((r, i) => `<li><b>${i + 1}</b><span>${r.t}</span></li>`).join("")}</ol>`);
  await hud.opciones([{ t: "Ahora, el camino de vuelta" }]); hud.sinOpciones();
  await reposicion();
  await limites();
  hud.final({ titulo: "¡Simulacro listo para grabar!", remate: "Cinco reglas en orden, la vuelta al revés y tu taller, en tu HomeKit.", botones: [{ t: "Test de seguridad · 10 preguntas", accion: test }, { t: "Repetir el simulacro", sec: true, accion: simulacro }] });
}

// ---------- La reposición: al revés ----------
async function reposicion() {
  m.mirar(VISTAS.mesa);
  hud.paso("Reponer la tensión", "Se deshace al revés", "Toca cada cosa en su orden. Lo último de todo es conectar.");
  hud.pildora("Instalación sin tensión");
  const quedan = { herramientas: true, zona: true, bloqueo: true, maneta: true }, GRUPO = { herramientas: 0, zona: 1, bloqueo: 2, maneta: 3 };
  const FALTA = ["Antes de nada, recoge: el multímetro y sus puntas, fuera de la zona.", "Todavía no: primero se quita la cinta de la zona.", "Lo último de todo es conectar. Antes, quita tu tarjeta y tu brida."];
  const POS = { herramientas: () => multimetro.position.clone().add(V(4, 2, -1)), zona: () => V(6, 0.2, 5.2), bloqueo: () => tarjeta.position.clone().add(V(0, 1, 0)), maneta: () => posManeta("magneto1") };
  // la cinta se puede tocar en cualquier punto del rectángulo y en el rollo (detrás del cuadro no: taparía la maneta)
  const CINTA = [V(26, 1.2, 9)]; for (let x = -16.2; x <= 16.3; x += 5.4) { CINTA.push(V(6 + x, 0.1, 5.2)); if (Math.abs(x) > 12) CINTA.push(V(6 + x, 0.1, -12)); } for (const z of [-7.7, -3.4, 0.9]) CINTA.push(V(-10.2, 0.1, z), V(22.2, 0.1, z));
  let avisado = false;
  for (;;) {
    const ids = Object.keys(quedan).filter((k) => quedan[k]); if (!ids.length) break;
    const t = await m.tocar(ids.flatMap((k) => k === "zona" ? CINTA.map((pos) => ({ id: k, pos, r: 3.6, min: 30 })) : [{ id: k, pos: POS[k], r: k === "herramientas" ? 8 : 5, min: 34 }]));
    const actual = Math.min(...ids.map((k) => GRUPO[k]));
    if (GRUPO[t.id] > actual) { hud.pista(FALTA[actual]); continue; }
    quedan[t.id] = false;
    if (t.id === "herramientas") { cableSucio = true; await Promise.all([m.llevar(multimetro, V(-29, 0, -9), { dur: 0.6, arco: 3 }), m.llevar(roja, V(-13.5, 0.45, -13), { quat: giro(0, -Math.PI / 2), dur: 0.6 }), m.llevar(negra, V(-13.5, 0.45, -10.6), { quat: giro(0, -Math.PI / 2), dur: 0.6 })]); cableSucio = false; rehacerCables(); hud.pista("Recogido, y fuera de la zona quien no haga falta.", false, 3200); }
    else if (t.id === "zona") await ponerZona(false);
    else if (t.id === "bloqueo") { await m.llevar(tarjeta, REPOSO.tarjeta[0], { quat: REPOSO.tarjeta[1], dur: 0.6, arco: 6 }); puesto.tarjeta = false; ponerBrida(false); brida.position.copy(posManeta("magneto1", 1)); await m.llevar(brida, REPOSO.brida[0], { quat: REPOSO.brida[1], dur: 0.5, arco: 5 }); }
    else await ponerManeta("magneto1", true);
    if (GRUPO[t.id] === 1 && !avisado) { avisado = true; hud.pildora("Se considera en tensión", true); sonidos.alarma(); hud.pista("«Desde que quito la primera medida, se considera en tensión». A partir de aquí ya no se trabaja en ella.", false, 7000); }
  }
  hud.pildora(null);
  await hud.leer("En tu simulacro, conectar es solo subir la maneta: el cuadro sigue sin estar conectado a nada.");
  await hud.bravo("¡Camino de vuelta!", "Lo último, conectar");
}

// ---------- Los límites del taller en casa ----------
const SITIOS = [
  { id: "homekit", pos: () => cuadro.position.clone().add(V(0, 12, 0)), ok: "taller", nombre: "Tu HomeKit, suelto y sin conectar", bien: "Suelto y sin conectar no hay tensión: es tu taller, y aquí practicas tú.", mal: "El HomeKit suelto no está conectado a nada: no hay tensión. Es justo tu material de prácticas." },
  { id: "cuadro", pos: () => casa.cuadro, ok: "no", nombre: "El cuadro de tu casa", bien: "La instalación de tu casa no es material de prácticas.", mal: "El cuadro de tu casa no se manipula sin el control y la supervisión de tu maestro." },
  { id: "enchufe", pos: () => casa.enchufe, ok: "no", nombre: "El enchufe del salón, que está flojo", bien: "La tentación existe: ya sabrás cambiar uno. No. Tu taller es tu HomeKit.", mal: "Los enchufes de casa no se tocan sin el control y la supervisión de tu maestro, aunque ya sepas cambiar uno." },
  { id: "telefonillo", pos: () => casa.telefonillo, ok: "no", nombre: "El telefonillo", bien: "Es de la comunidad: el portero, el telefonillo y las zonas comunes no se tocan.", mal: "El telefonillo es instalación de la comunidad: no se toca." },
];
const OPCIONES = [{ id: "taller", t: "Puedo usarlo: no hay tensión" }, { id: "permiso", t: "Solo con permiso de conexión" }, { id: "no", t: "No se toca sin el maestro" }];
const capa = document.createElement("div"); document.body.append(capa);
for (const s of SITIOS) { s.el = document.createElement("div"); s.el.className = "sitio"; capa.append(s.el); }
function marcas(si) { capa.hidden = !si; for (const s of SITIOS) { s.hecho = false; s.el.className = "sitio"; s.el.textContent = "?"; } }
async function limites() {
  chips(-1); document.getElementById("progreso").innerHTML = ""; marcas(true);
  for (let n = 0; n < SITIOS.length; n++) {
    m.mirar(VISTAS.todo);
    hud.paso(`Los límites · ${n} de ${SITIOS.length}`, "¿Dónde está tu taller?", "Has terminado el simulacro. Toca cada <b>punto amarillo</b> y decide qué puedes hacer ahí.");
    const tocado = await m.tocar(SITIOS.filter((q) => !q.hecho).map((q) => ({ id: q.id, pos: q.pos, r: 6, min: 46 }))), s = SITIOS.find((q) => q.id === tocado.id);
    sonidos.carta(); const p = s.pos(); m.mirar(() => ({ o: [p.x, p.y - 2, p.z], d: [0, 0.4, 1], w: 44, h: 30 }));
    hud.paso(`Los límites · ${n + 1} de ${SITIOS.length}`, s.nombre, "¿Qué puedes hacer aquí?");
    await hud.opciones(OPCIONES, { columnas: "auto", valida: (o) => { if (o.id === s.ok) return true; hud.pista(s.mal); return false; } });
    hud.sinOpciones(); s.hecho = true; s.el.className = "sitio hecho"; s.el.textContent = "✓"; sonidos.bravo();
    await hud.leer(s.bien);
  }
  marcas(false); m.mirar(VISTAS.mesa);
  await hud.bravo("¡Bravo!", "Tu taller es tu HomeKit");
  // El permiso de conexión
  const PASOS = ["Con la lección entera leída, termino el montaje y lo compruebo sin tensión", "Subo la foto o el vídeo del montaje y de la comprobación", "Mi maestro lo revisa y me da el permiso, o me lo devuelve con lo que hay que corregir", "Solo con el permiso, conecto y pruebo"].map((t, n) => ({ t, n }));
  const orden = barajar(PASOS);
  for (let k = 0; k < PASOS.length; k++) {
    hud.paso(`El permiso de conexión · ${k + 1} de 4`, "¿Y cuando un montaje sí se conecta?", "En las prácticas de etiqueta roja se conecta a la red, pero nunca sin permiso. Toca los cuatro pasos <b>en orden</b>.");
    await hud.opciones(orden.map((p) => ({ ...p, hecha: p.n < k })), { columnas: 1, valida: (o) => { if (o.n === k) return true; hud.pista(o.n === 3 ? "Sin permiso no hay conexión. Ni «solo un segundo para ver si funciona»." : "Ese paso va más tarde. ¿Qué tiene que pasar antes?"); return false; } });
  }
  hud.sinOpciones();
  await hud.bravo("¡Eso es!", "Sin permiso no hay conexión");
  // Ante la duda
  hud.paso("Ante la duda", "Un paso del taller no te cuadra", "No sabes si lo estás haciendo bien. ¿Qué haces?");
  await hud.opciones(barajar([
    { t: "Improviso: ya saldrá", pista: "Ante la duda, parar. No se improvisa." },
    { t: "Paro y pregunto en «estoy atascado»", bien: true },
    { t: "Lo conecto para ver qué pasa", pista: "Nada se conecta sin permiso. Ante la duda, parar y preguntar." },
  ]), { columnas: 1, valida: (o) => { if (o.bien) return true; hud.pista(o.pista); return false; } });
  hud.sinOpciones();
  await hud.bravo("¡Eso es!", "Preguntar es de profesionales");
}

// ---------- Nivel 2 · Test de seguridad ----------
// Las diez preguntas de la lección. Todas son de seguridad: la fallada vuelve a salir hasta acertarla.
const TEST = [
  { vista: "mesa", p: "¿Cuál es el orden correcto de las cinco reglas de oro?", r: ["Verificar, desconectar, bloquear, señalizar, tierra", "Desconectar, prevenir la realimentación, verificar la ausencia de tensión, tierra y cortocircuito, proteger y señalizar", "Desconectar, verificar, tierra, bloquear, señalizar"], ok: 1, porque: "Es el orden del RD 614/2001, anexo II, A.1. El orden importa: si verificas antes de bloquear, alguien puede reconectar después." },
  { vista: "cuadro", p: "Has bajado el magnetotérmico del baño. ¿Ya puedes trabajar?", r: ["Sí, si la luz se ha apagado", "No: falta bloquear, verificar, valorar la tierra y señalizar", "Sí, si avisas al cliente"], ok: 1, porque: "Desconectar es solo la primera de cinco. Que la luz se apague no demuestra que no haya tensión donde vas a trabajar." },
  { vista: "cuadro", p: "¿Para qué sirve el candado en la regla 2?", r: ["Para que nadie vuelva a conectar mientras trabajas", "Para que no roben el cuadro", "Para señalizar la zona"], ok: 0, porque: "Es el bloqueo contra la realimentación. La llave la lleva quien trabaja: el que bloquea, desbloquea." },
  { vista: "folio", p: "¿Dónde se verifica la ausencia de tensión?", r: ["Solo en el cuadro", "En todos los conductores activos, lo más cerca posible de la zona de trabajo", "En un enchufe cualquiera de la casa"], ok: 1, porque: "Así lo dice la regla 3. Verificar en el cuadro no te asegura que tu zona esté sin tensión." },
  { vista: "folio", p: "¿Qué significa «probar, medir, probar»?", r: ["Medir tres veces el mismo punto", "Comprobar el comprobador en una fuente con tensión antes y después de medir", "Probar el circuito encendiéndolo"], ok: 1, porque: "Un comprobador averiado dice «no hay tensión» aunque la haya. Si funciona antes y después, la medida es fiable." },
  { vista: "folio", p: "¿Sirve el destornillador buscapolos para verificar la ausencia de tensión?", r: ["Sí, si no se enciende", "No: que no se encienda no demuestra que no haya tensión", "Solo en viviendas"], ok: 1, porque: "Para verificar se usa un comprobador de ausencia de tensión bipolar." },
  { vista: "mesa", p: "En tu taller de casa, ¿por qué no aplica la regla 4?", r: ["Porque es opcional", "Porque en baja tensión solo se exige si la instalación puede ponerse en tensión por accidente, y tu montaje no está conectado a nada", "Porque no tienes tierra en casa"], ok: 1, porque: "El profesional no se la salta: comprueba si aplica y explica por qué." },
  { vista: "mesa", p: "Los guantes de trabajo del HomeKit…", r: ["Te protegen de la electricidad", "No son aislantes: no te protegen de la electricidad", "Te dejan tocar un cable si llevas también gafas"], ok: 1, porque: "Los guantes aislantes están certificados para una tensión concreta y son otros." },
  { vista: "mesa", p: "Terminas un montaje de etiqueta roja. ¿Qué haces?", r: ["Lo conecto para ver si funciona", "Lo compruebo sin tensión, subo la evidencia y espero el permiso de conexión del maestro", "Lo conecto si el multímetro marca bien"], ok: 1, porque: "Nada se conecta a la red sin la revisión de seguridad y la aprobación del maestro." },
  { vista: "casa", p: "El enchufe de tu salón está flojo y ya sabes cambiar uno. ¿Qué haces?", r: ["Lo cambio yo", "Nada sin el control y la supervisión de mi maestro: la instalación de casa no es material de prácticas", "Lo cambio con el general bajado"], ok: 1, porque: "La instalación de la vivienda y la de la comunidad no se manipulan sin el control y la supervisión del maestro." },
].map((t) => ({ ...t, obligatoria: true }));
async function test() {
  hud.id = "d01l1-homekit-2"; hud.reiniciar(); preparar(true); m.mirar(VISTAS.mesa);
  const { primeras, total } = await hacerTest(hud, { preguntas: TEST, alMostrar: (t) => m.mirar(VISTAS[t.vista]) });
  m.mirar(VISTAS.mesa);
  await hud.bravo(`${primeras} de ${total}`, "a la primera");
  hud.final({ titulo: primeras === total ? "¡Test perfecto!" : "¡Test superado!", remate: `${primeras} de ${total} a la primera. En seguridad hay que acertarlas todas.`, botones: [{ t: "Repetir el test", sec: true, accion: test }, { t: "Volver al simulacro", sec: true, accion: simulacro }] });
}

// ---------- Arranque ----------
m.alFotograma = () => {
  if (cableSucio) rehacerCables();
  hud.diana(dianaDe ? dianaDe() : null);
  if (!capa.hidden) for (const s of SITIOS) { const p = m.aPantalla(s.pos()); s.el.style.transform = `translate(${p.x}px, ${p.y}px)`; }
};
window.__j = { m, hud, puesto, MAN, maneta: (id) => m.aPantalla(posManeta(id)), obj: (k) => m.aPantalla(({ brida: () => brida.position, tarjeta: () => tarjeta.position, cinta: () => rollo.position.clone().add(V(0, 1.2, 0)), multimetro: () => multimetro.position.clone().add(V(4, 2, -1)), zona: () => V(-10.2, 0.1, -3.4), colgada: () => tarjeta.position.clone().add(V(0, 1, 0)) })[k]()), sitio: (id) => m.aPantalla(SITIOS.find((s) => s.id === id).pos()) };

preparar(false); m.mirar(VISTAS.mesa, true); m.empezar(); hud.lista();
(+new URLSearchParams(location.search).get("nivel") === 2 ? test : simulacro)();
