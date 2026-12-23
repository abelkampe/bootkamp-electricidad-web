// «El cuadro sin sorpresas» · Día 1, lección 1 (Seguridad).
// Nivel 1: las cinco reglas de oro, en orden, para cambiar el enchufe de la cocina.
// Nivel 2: «probar, medir, probar»: ¿te puedes fiar del comprobador?
// Nivel 3: el camino de vuelta: reponer la tensión deshaciendo al revés.
// Nivel 4: el test de seguridad de la lección, sobre la misma escena.
// Contenido: lección D01-L1 (RD 614/2001, anexo II, A.1 y A.2).
import { crearHUD, sonidos, esperar, barajar } from "../../../comun/juego.js?v=f393f37-2612232033";
import { THREE, RoundedBoxGeometry, crearMundo, crearBanco, rotulo, sombras, lienzo, texturaDe } from "../../../comun/banco.js?v=f393f37-2612232033";

const hud = crearHUD({ id: "d01l1-cuadro-1", nombre: "El cuadro sin sorpresas" });
// Los rótulos se dibujan con Manrope: hay que tenerla cargada antes de construir la escena.
try { await Promise.race([document.fonts.load("800 40px Manrope"), esperar(2500)]); } catch { /* fuente del sistema */ }
const m = crearMundo(hud);
const { escena } = m;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const PARED = -12;

// ---------- Vistas ----------
const VISTAS = {
  todo: (v) => ({ o: [0, 15, 0], d: [0, 0.55, 1], w: v ? 62 : 70, h: 46 }),
  cuadro: () => ({ o: [-13, 22, -6], d: [0, 0.18, 1], w: 37, h: 33 }),
  enchufes: () => ({ o: [17, 19, -6], d: [0.12, 0.16, 1], w: 24, h: 32 }),
};

// ---------- Escenario ----------
crearBanco(escena);
{
  const [c, x] = lienzo(512, 512);
  x.fillStyle = "#56627a"; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 14000; i++) { x.fillStyle = `rgba(${Math.random() < 0.5 ? "255,255,255" : "10,16,40"},${Math.random() * 0.05})`; x.fillRect(Math.random() * 512, Math.random() * 512, 3, 3); }
  const t = texturaDe(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 2);
  const pared = new THREE.Mesh(new THREE.PlaneGeometry(520, 160), new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 }));
  pared.position.set(0, 78, PARED); pared.receiveShadow = true; escena.add(pared);
  const zocalo = new THREE.Mesh(new THREE.BoxGeometry(520, 2.2, 0.8), new THREE.MeshStandardMaterial({ color: 0x8b5a33, roughness: 0.6 }));
  zocalo.position.set(0, 1.1, PARED + 0.4); zocalo.receiveShadow = true; escena.add(zocalo);
}

const blanco = new THREE.MeshPhysicalMaterial({ color: 0xf1f2f3, roughness: 0.4, clearcoat: 0.3, clearcoatRoughness: 0.4 });
const grisModulo = new THREE.MeshPhysicalMaterial({ color: 0xe3e5e7, roughness: 0.45, clearcoat: 0.2 });
const negro = new THREE.MeshStandardMaterial({ color: 0x15171a, roughness: 0.5 });
const metal = new THREE.MeshStandardMaterial({ color: 0xd8dade, roughness: 0.25, metalness: 1 });
const laton = new THREE.MeshStandardMaterial({ color: 0xc9a24a, roughness: 0.3, metalness: 1 });

// ----- Cuadro de la vivienda -----
const MODULOS = [
  { id: "general", nombre: "General", w: 5.6 }, { id: "diferencial", nombre: "Diferencial", w: 5.6 },
  { id: "luces", nombre: "Luces", w: 3.4 }, { id: "salon", nombre: "Salón", w: 3.4 }, { id: "lavadora", nombre: "Lavadora", w: 3.4 },
  { id: "horno", nombre: "Horno", w: 3.4 }, { id: "cocina", nombre: "Cocina", w: 3.4 },
];
const cuadro = new THREE.Group(); cuadro.position.set(-13, 23, PARED); escena.add(cuadro);
const manetas = {};
{
  const caja = new THREE.Mesh(new RoundedBoxGeometry(34, 28, 8, 5, 1.2), blanco); caja.position.z = 4; cuadro.add(caja);
  const fondo = new THREE.Mesh(new RoundedBoxGeometry(30, 11.5, 0.4, 3, 0.3), new THREE.MeshStandardMaterial({ color: 0x9aa0a6, roughness: 0.7 })); fondo.position.set(0, 5, 8.05); cuadro.add(fondo);
  const total = MODULOS.reduce((s, q) => s + q.w, 0); let x0 = -total / 2;
  const azul = new THREE.MeshPhysicalMaterial({ color: 0x1d2c4a, roughness: 0.35, clearcoat: 0.5 });
  for (const mod of MODULOS) {
    const cx = x0 + mod.w / 2; x0 += mod.w; mod.x = cx;
    const cuerpo = new THREE.Mesh(new RoundedBoxGeometry(mod.w - 0.16, 9.6, 3.2, 3, 0.25), grisModulo); cuerpo.position.set(cx, 5, 9.6); cuadro.add(cuerpo);
    const ventana = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(2.4, mod.w - 1), 4), new THREE.MeshStandardMaterial({ color: 0xc9cdd1, roughness: 0.6 })); ventana.position.set(cx, 5, 11.21); cuadro.add(ventana);
    const maneta = new THREE.Mesh(new RoundedBoxGeometry(mod.w > 4 ? 3.2 : 1.5, 1.7, 2.0, 3, 0.3), azul);
    maneta.position.set(cx, 5 + 1.1, 12.0); maneta.rotation.x = -0.35; cuadro.add(maneta);
    manetas[mod.id] = { mesh: maneta, mod, arriba: true };
    if (mod.id === "diferencial") { const t = new THREE.Mesh(new RoundedBoxGeometry(1.2, 0.9, 0.5, 2, 0.15), new THREE.MeshStandardMaterial({ color: 0xf0b323, roughness: 0.4 })); t.position.set(cx - 1.5, 8.3, 11.3); cuadro.add(t); }
    // rótulo vertical bajo cada módulo, como la tira de un cuadro de casa
    const r = rotulo(mod.w - 0.3, 8.2, (c, W, H) => {
      c.fillStyle = "#fbfbf6"; c.fillRect(0, 0, W, H); c.strokeStyle = "#b9bdc2"; c.lineWidth = 3; c.strokeRect(1.5, 1.5, W - 3, H - 3);
      c.save(); c.translate(W / 2, H / 2); c.rotate(-Math.PI / 2); c.fillStyle = "#1c2233"; let f = 190; do { f -= 8; c.font = `800 ${f}px Manrope, sans-serif`; } while (c.measureText(mod.nombre).width > H - 50 || f > W - 60); c.fillText(mod.nombre, 0, f * 0.08); c.restore();
    }, { px: 96, transparente: false, basico: false });
    r.position.set(cx, -5.4, 8.03); cuadro.add(r);
  }
  sombras(cuadro);
}
const posManeta = (id, dz = 0) => cuadro.localToWorld(V(manetas[id].mod.x, 5, 12 + dz));
function ponerManeta(id, arriba, anima = true) {
  const q = manetas[id]; q.arriba = arriba;
  const y1 = 5 + (arriba ? 1.1 : -1.1), r1 = arriba ? -0.35 : 0.35, y0 = q.mesh.position.y, r0 = q.mesh.rotation.x;
  if (!anima) { q.mesh.position.y = y1; q.mesh.rotation.x = r1; return Promise.resolve(); }
  sonidos.clavija();
  return m.animar(0.22, (u) => { q.mesh.position.y = y0 + (y1 - y0) * u; q.mesh.rotation.x = r0 + (r1 - r0) * u; });
}

// ----- Enchufes: el de la cocina (donde se trabaja) y el del salón (otro circuito, con tensión) -----
// El mecanismo (lo que se atornilla y se cambia) va aparte de lo que queda en la pared: la caja con sus tres cables.
function mecanismo(viejo) {
  const c = new THREE.Group();
  const placa = new THREE.Mesh(new RoundedBoxGeometry(9.4, 9.4, 1.3, 4, 0.6), new THREE.MeshPhysicalMaterial({ color: viejo ? 0xe6dcc0 : 0xf4f5f6, roughness: 0.4, clearcoat: 0.3 })); placa.position.z = 0.65;
  const hueco = new THREE.Mesh(new THREE.CircleGeometry(3.1, 48), new THREE.MeshStandardMaterial({ color: viejo ? 0xcfc5a8 : 0xdadcde, roughness: 0.7 })); hueco.position.z = 1.31;
  const aro = new THREE.Mesh(new THREE.RingGeometry(3.05, 3.4, 48), new THREE.MeshStandardMaterial({ color: 0xa9adb1, roughness: 0.5 })); aro.position.z = 1.315;
  c.add(placa, hueco, aro);
  for (const dx of [-1, 1]) { const a = new THREE.Mesh(new THREE.CircleGeometry(0.42, 20), new THREE.MeshBasicMaterial({ color: 0x050505 })); a.position.set(dx, 0, 1.32); c.add(a); }
  for (const dy of [-2.6, 2.6]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.7, 0.5), laton); p.position.set(0, dy, 1.4); c.add(p); }
  const tornillo = new THREE.Mesh(new THREE.CircleGeometry(0.36, 20), metal); tornillo.position.z = 1.325;
  const ranura = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.1), new THREE.MeshBasicMaterial({ color: 0x33363b })); ranura.position.z = 1.33;
  c.add(tornillo, ranura); c.userData.ranura = ranura;
  escena.add(sombras(c));
  return c;
}
function crearEnchufe(x, y, nombre, viejo) {
  const g = new THREE.Group(); g.position.set(x, y, PARED);
  const caja = new THREE.Mesh(new RoundedBoxGeometry(7.2, 7.2, 0.2, 3, 0.09), new THREE.MeshStandardMaterial({ color: 0x1a1c20, roughness: 0.9 })); caja.position.z = 0.1; g.add(caja);
  [[0x7a4a22, -1.6], [0x2a62d9, 0], [0x9acd32, 1.6]].forEach(([color, dx]) => { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 1.1, 12), new THREE.MeshStandardMaterial({ color, roughness: 0.5 })); h.rotation.x = Math.PI / 2; h.position.set(dx, -0.4, 0.6); g.add(h); const cobre = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.5, 8), laton); cobre.rotation.x = Math.PI / 2; cobre.position.set(dx, -0.4, 1.3); g.add(cobre); });
  const cinta = rotulo(8, 2.1, (c, W, H) => { c.fillStyle = "#f3e9c6"; c.fillRect(0, 0, W, H); c.fillStyle = "#1c2233"; c.font = "800 84px Manrope, sans-serif"; c.fillText(nombre, W / 2, H / 2 + 6); }, { transparente: false, basico: false });
  cinta.position.set(0, -6.4, 0.05); cinta.rotation.z = -0.02; g.add(cinta);
  escena.add(sombras(g));
  const cuerpo = mecanismo(viejo); cuerpo.position.set(x, y, PARED);
  return { g, cuerpo, enPared: V(x, y, PARED), F: V(x - 1, y, PARED + 1.3), N: V(x + 1, y, PARED + 1.3), PE: V(x, y + 2.6, PARED + 1.65), centro: V(x, y, PARED + 1.3) };
}
const cocina = crearEnchufe(17, 28, "COCINA", true);
const salon = crearEnchufe(17, 11, "SALÓN", false);
cocina.nuevo = mecanismo(false);
const BOCA_ARRIBA = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0.1));
const EN_BANCO = V(24, 0.02, -3), EN_CAJA = V(-25, 6.55, 4); // el de repuesto espera en el banco; el retirado acaba sobre la caja

// destornillador aislado: la punta en el origen y el mango hacia +Z
const destornillador = new THREE.Group();
{
  const varilla = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 6, 12), metal); varilla.rotation.x = Math.PI / 2; varilla.position.z = 3;
  const funda = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 3.4, 12), new THREE.MeshStandardMaterial({ color: 0xd3202a, roughness: 0.5 })); funda.rotation.x = Math.PI / 2; funda.position.z = 4.3;
  const mango = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 0.8, 5.2, 8), new THREE.MeshPhysicalMaterial({ color: 0xd3202a, roughness: 0.4, clearcoat: 0.4 })); mango.rotation.x = Math.PI / 2; mango.position.z = 8.6;
  const banda = new THREE.Mesh(new THREE.CylinderGeometry(1.03, 1.03, 1.3, 8), new THREE.MeshPhysicalMaterial({ color: 0xf0b323, roughness: 0.4, clearcoat: 0.4 })); banda.rotation.x = Math.PI / 2; banda.position.z = 8.6;
  const culo = new THREE.Mesh(new THREE.SphereGeometry(1.0, 16, 10), mango.material); culo.scale.z = 0.5; culo.position.z = 11.2;
  destornillador.add(varilla, funda, mango, banda, culo); escena.add(sombras(destornillador));
}

// ----- Herramientas sobre el banco -----
const caja = new THREE.Group();
{
  const rojo = new THREE.MeshPhysicalMaterial({ color: 0xc4261d, roughness: 0.4, clearcoat: 0.5 });
  const c = new THREE.Mesh(new RoundedBoxGeometry(13, 6.5, 9, 4, 0.8), rojo); c.position.y = 3.25;
  const asa = new THREE.Mesh(new RoundedBoxGeometry(6, 1, 1.2, 3, 0.4), negro); asa.position.y = 7.1;
  const cierre = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.4, 0.4), metal); cierre.position.set(0, 4.6, 4.6);
  caja.add(c, asa, cierre); caja.position.set(-25, 0, 4); caja.rotation.y = 0.12; escena.add(sombras(caja));
}

const bloqueo = new THREE.Group();
{
  const rojo = new THREE.MeshPhysicalMaterial({ color: 0xe0281c, roughness: 0.35, clearcoat: 0.6 });
  const pinza = new THREE.Mesh(new RoundedBoxGeometry(3.6, 3.4, 2.4, 3, 0.4), rojo);
  const cuerpo = new THREE.Mesh(new RoundedBoxGeometry(2.6, 2.2, 1.2, 3, 0.3), new THREE.MeshPhysicalMaterial({ color: 0xf0b323, roughness: 0.35, clearcoat: 0.5 })); cuerpo.position.set(0, -3.6, 0.3);
  const arco = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.2, 10, 24, Math.PI), metal); arco.position.set(0, -2.5, 0.3);
  bloqueo.add(pinza, cuerpo, arco); escena.add(sombras(bloqueo));
}
const tarjeta = new THREE.Group();
{
  const cara = (frente) => rotulo(5.4, 8, (c, W, H) => {
    c.fillStyle = "#f6cf2e"; c.beginPath(); c.roundRect(0, 0, W, H, 36); c.fill();
    c.fillStyle = "#1a1a1a"; c.beginPath(); c.arc(W / 2, 44, 16, 0, 7); c.fill();
    if (!frente) return;
    c.fillStyle = "#c2181b"; c.fillRect(0, 84, W, 150);
    c.fillStyle = "#fff"; c.font = "800 66px Manrope, sans-serif"; c.fillText("NO", W / 2, 128); c.fillText("CONECTAR", W / 2, 196);
    c.fillStyle = "#1a1a1a"; c.font = "800 44px Manrope, sans-serif"; c.fillText("Trabajando:", W / 2, 300);
    c.font = "600 40px Manrope, sans-serif"; c.fillText("TÚ · hoy", W / 2, 360); c.fillText("9:30 h", W / 2, 420);
  }, { basico: false });
  const a = cara(true), b = cara(false); b.rotation.y = Math.PI; b.position.z = -0.02; a.position.y = b.position.y = -4;
  tarjeta.add(a, b); escena.add(sombras(tarjeta, true, false));
}
const pantalla = new THREE.Mesh(new RoundedBoxGeometry(25.4, 12, 0.35, 3, 0.15), new THREE.MeshPhysicalMaterial({ color: 0xff8a1f, roughness: 0.25, transparent: true, opacity: 0.55, clearcoat: 0.6 }));
pantalla.castShadow = true; escena.add(pantalla);
const rollo = new THREE.Group();
{
  const [c, x] = lienzo(256, 32); for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? "#f6cf2e" : "#141414"; x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32 + 32, 0); x.lineTo(i * 32 + 48, 32); x.lineTo(i * 32 + 16, 32); x.fill(); }
  const franjas = texturaDe(c); franjas.wrapS = THREE.RepeatWrapping; franjas.repeat.set(3, 1);
  const cinta = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 2, 40, 1, true), new THREE.MeshStandardMaterial({ map: franjas, roughness: 0.5 })); cinta.position.y = 1;
  const tapa = new THREE.Mesh(new THREE.RingGeometry(1.5, 2.6, 40), new THREE.MeshStandardMaterial({ color: 0xf6cf2e, roughness: 0.5 })); tapa.rotation.x = -Math.PI / 2; tapa.position.y = 2.01;
  const canuto = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 2, 30, 1, true), new THREE.MeshStandardMaterial({ color: 0x8a6a45, roughness: 0.8, side: THREE.DoubleSide })); canuto.position.y = 1;
  rollo.add(cinta, tapa, canuto); rollo.position.set(5, 0, 3); escena.add(sombras(rollo));
  rollo.userData.franjas = franjas;
}
// zona de trabajo delimitada alrededor del enchufe de la cocina
const zona = new THREE.Group();
{
  const mat = new THREE.MeshStandardMaterial({ map: rollo.userData.franjas, roughness: 0.5 });
  for (const [w, h, x, y] of [[17, 1.3, 0, 8.2], [17, 1.3, 0, -9.6], [1.3, 19, -8.5, -0.7], [1.3, 19, 8.5, -0.7]]) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.12), mat); b.position.set(x, y, 0.1); if (h > w) b.material = mat.clone(), b.material.map = mat.map.clone(), b.material.map.rotation = Math.PI / 2;
    zona.add(b);
  }
  const cartel = rotulo(11, 2.6, (c, W, H) => { c.fillStyle = "#f6cf2e"; c.beginPath(); c.roundRect(0, 0, W, H, 20); c.fill(); c.fillStyle = "#141414"; c.font = "800 78px Manrope, sans-serif"; c.fillText("ZONA DE TRABAJO", W / 2, H / 2 + 6); }, { basico: false });
  cartel.position.set(0, 10.6, 0.1); zona.add(cartel);
  zona.position.set(17, 28, PARED); escena.add(zona);
}

// ----- Comprobador de ausencia de tensión (bipolar) -----
const sondaA = new THREE.Group(), sondaB = new THREE.Group();
const leds = [];
{
  const amarillo = new THREE.MeshPhysicalMaterial({ color: 0xf0b323, roughness: 0.4, clearcoat: 0.4 });
  const gris = new THREE.MeshStandardMaterial({ color: 0x2a2e35, roughness: 0.5 });
  const punta = () => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 2.2, 12), metal); p.rotation.x = Math.PI / 2; p.position.z = 1.1; return p; };
  const cuerpoA = new THREE.Mesh(new RoundedBoxGeometry(2.8, 2.2, 10, 3, 0.6), gris); cuerpoA.position.z = 7.2;
  const bandaA = new THREE.Mesh(new RoundedBoxGeometry(2.9, 2.3, 2.2, 3, 0.6), amarillo); bandaA.position.z = 3.3;
  sondaA.add(punta(), cuerpoA, bandaA);
  for (let i = 0; i < 4; i++) {
    const l = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.2, 0.8), new THREE.MeshStandardMaterial({ color: 0x3a1414, emissive: 0xff2a1a, emissiveIntensity: 0 }));
    l.position.set(0, 1.15, 5.4 + i * 1.3); sondaA.add(l); leds.push(l);
  }
  const mango = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 0.8, 8.5, 20), gris); mango.rotation.x = Math.PI / 2; mango.position.z = 6.4;
  const bandaB = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 1.6, 20), amarillo); bandaB.rotation.x = Math.PI / 2; bandaB.position.z = 3;
  sondaB.add(punta(), mango, bandaB);
  escena.add(sombras(sondaA), sombras(sondaB));
}
let cable = null;
function rehacerCable() {
  const a = sondaA.localToWorld(V(0, 0, 12.3)), b = sondaB.localToWorld(V(0, 0, 10.8));
  const medio = a.clone().lerp(b, 0.5); medio.y = Math.max(0.4, Math.min(a.y, b.y) - 5); medio.z += 5;
  const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, a.clone().lerp(medio, 0.5).add(V(0, -1, 2)), medio, b.clone().lerp(medio, 0.5).add(V(0, -1, 2)), b]), 40, 0.22, 8);
  if (cable) { cable.geometry.dispose(); cable.geometry = geo; } else { cable = new THREE.Mesh(geo, negro); cable.castShadow = true; escena.add(cable); }
}
const TUMBADA = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI / 2, 0));
const enMano = (giro) => new THREE.Quaternion().setFromEuler(new THREE.Euler(0.5, giro, 0, "YXZ"));
function encenderLeds(n) { leds.forEach((l, i) => { l.material.emissiveIntensity = i < n ? 2.4 : 0; }); }

// ---------- Estado de la escena ----------
const REPOSO = {
  bloqueo: [V(-13, 1.8, 3), new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0.2))],
  tarjeta: [V(-3, 0.12, -4), new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, -0.15))],
  pantalla: [V(17, 0.25, 11), new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0.06))],
  sondaA: [V(-14, 1.2, 10.5), TUMBADA], sondaB: [V(-14, 1.0, 14), TUMBADA],
};
const PUESTO = {
  bloqueo: () => [posManeta("cocina", 1.1).add(V(0, -1.1, 0)), new THREE.Quaternion()],
  tarjeta: () => [posManeta("cocina", 1.6).add(V(0, -6.2, 0)), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0.07))],
  pantalla: () => [cuadro.localToWorld(V((MODULOS[0].x - MODULOS[0].w / 2 + MODULOS[5].x + MODULOS[5].w / 2) / 2, 5, 13.6)), new THREE.Quaternion()],
};
const OBJ = { bloqueo, tarjeta, pantalla, sondaA, sondaB };
const puesto = { bloqueo: false, tarjeta: false, pantalla: false, zona: false };

function colocar(nombre, donde) { const [p, q] = donde; OBJ[nombre].position.copy(p); OBJ[nombre].quaternion.copy(q); }
function preparar({ aplicado = false, enchufeNuevo = false, sondas = "banco" }) {
  for (const id in manetas) ponerManeta(id, true, false);
  if (aplicado) ponerManeta("cocina", false, false);
  cuadro.updateMatrixWorld(true);
  for (const k of ["bloqueo", "tarjeta", "pantalla"]) { puesto[k] = aplicado; colocar(k, aplicado ? PUESTO[k]() : REPOSO[k]); }
  puesto.zona = aplicado; zona.scale.setScalar(aplicado ? 1 : 0.001); zona.visible = aplicado;
  const [enPared, fuera] = enchufeNuevo ? [cocina.nuevo, cocina.cuerpo] : [cocina.cuerpo, cocina.nuevo];
  enPared.position.copy(cocina.enPared); enPared.quaternion.identity();
  fuera.position.copy(enchufeNuevo ? EN_CAJA : EN_BANCO); fuera.quaternion.copy(BOCA_ARRIBA);
  destornillador.position.set(19, 0.95, 3.4); destornillador.quaternion.copy(TUMBADA);
  if (sondas === "banco") { colocar("sondaA", REPOSO.sondaA); colocar("sondaB", REPOSO.sondaB); }
  else { colocar("sondaA", [V(3, 1.2, -7), TUMBADA]); colocar("sondaB", [V(3, 1, -3.6), TUMBADA]); }
  encenderLeds(0); hud.globo(null); hud.pildora(null); hud.sinOpciones(); m.sinToque(); dianaDe = null; bornes.enchufe = null;
  escena.updateMatrixWorld(true); rehacerCable(); m.renderer.shadowMap.needsUpdate = true;
}

async function poner(nombre) { const [p, q] = PUESTO[nombre](); await m.llevar(OBJ[nombre], p, { quat: q, arco: 6 }); puesto[nombre] = true; sonidos.clavija(); }
async function quitar(nombre) { const [p, q] = REPOSO[nombre]; await m.llevar(OBJ[nombre], p, { quat: q, arco: 6 }); puesto[nombre] = false; }
async function ponerZona(si) {
  if (si) zona.visible = true;
  await m.animar(0.45, (u) => { zona.scale.setScalar(Math.max(0.001, si ? u : 1 - u)); m.renderer.shadowMap.needsUpdate = true; });
  zona.visible = si; puesto.zona = si; if (si) sonidos.clavija();
}

// ---------- Comprobador: probar y medir ----------
// escenario: { vivo: el comprobador funciona, tension: hay tensión en la cocina, muereTrasMedir }
let globoDe = null, dianaDe = null, cableSucio = false;
async function sondear(enchufe, a, b) {
  cableSucio = true;
  await Promise.all([m.llevar(sondaA, enchufe[a], { quat: enMano(-0.32), dur: 0.5, arco: 2 }), m.llevar(sondaB, enchufe[b], { quat: enMano(0.32), dur: 0.5, arco: 2 })]);
  cableSucio = false; rehacerCable();
}
function lectura(esc, voltios, rotuloTxt) {
  const muerto = !esc.vivo;
  encenderLeds(muerto ? 0 : voltios > 50 ? 4 : 0);
  if (!muerto) (voltios > 50 ? sonidos.tecla : sonidos.teclaMuda)();
  const pos = () => m.aPantalla(sondaA.localToWorld(V(0, 0, 12)).lerp(sondaB.localToWorld(V(0, 0, 11)), 0.5));
  globoDe = () => ({ ...pos(), debajo: true, rotulo: rotuloTxt, texto: muerto ? "— no se enciende" : voltios + " V", clase: muerto ? "muerto" : voltios > 50 && rotuloTxt.startsWith("Cocina") ? "tension" : "" });
}
// Rótulos de los tres conductores del enchufe mientras se mide: los dos que tocan las puntas, en amarillo.
const bornes = { enchufe: null, activos: [] };
{
  const estilo = document.createElement("style");
  estilo.textContent = `.borne{position:fixed;left:0;top:0;z-index:6;pointer-events:none;padding:5px 9px;border-radius:999px;background:rgba(10,34,77,.92);border:2px solid rgba(255,255,255,.3);color:#cfd8ea;font:800 12px/1 Manrope,sans-serif;white-space:nowrap;transition:background .2s,color .2s,border-color .2s}.borne.activo{background:#fff;border-color:var(--yellow);color:var(--navy-deep);box-shadow:0 0 0 3px rgba(237,205,69,.55)}.borne i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:6px;vertical-align:-1px;border:1.5px solid #0a224d}`;
  document.head.append(estilo);
  // mismos colores que la figura de la lección: fase marrón, neutro azul, tierra amarillo
  for (const [k, texto, dx, dy, ancla, color] of [["F", "Fase (F)", -5.4, 0, "-100%, -50%", "#8b5a2b"], ["N", "Neutro (N)", 5.4, 0, "0, -50%", "#5aa9ea"], ["PE", "Tierra (PE)", 0, 5.6, "-50%, -100%", "#edcd45"]]) {
    const el = document.createElement("div"); el.className = "borne"; el.innerHTML = `<i style="background:${color}"></i>${texto}`; el.hidden = true; document.body.append(el);
    bornes[k] = { el, dx, dy, ancla };
  }
}
function pintarBornes() {
  for (const k of ["F", "N", "PE"]) {
    const b = bornes[k]; b.el.hidden = !bornes.enchufe; if (!bornes.enchufe) continue;
    const p = m.aPantalla(bornes.enchufe.enPared.clone().add(V(b.dx, b.dy, 1.3)));
    b.el.style.transform = `translate(${p.x}px, ${p.y}px) translate(${b.ancla})`; b.el.classList.toggle("activo", bornes.activos.includes(k));
  }
}
const PARES = {
  "F-N": ["Entre fase y neutro", "Una punta en la <b>fase</b> y otra en el <b>neutro</b>: los dos agujeros del enchufe."],
  "F-PE": ["Entre fase y tierra", "Una punta en la <b>fase</b> y otra en la <b>tierra</b>: la pletina metálica del borde."],
  "N-PE": ["Entre neutro y tierra", "Una punta en el <b>neutro</b> y otra en la <b>tierra</b>."],
};
const loQueMarca = (esc, v) => !esc.vivo ? "El comprobador <b>no se enciende</b>." : v > 50 ? "Marca <b>230 V</b>: hay tensión." : "Marca <b>0 V</b>: no hay tensión entre estos dos.";

async function probar(esc) {
  globoDe = null; bornes.enchufe = salon; bornes.activos = ["F", "N"];
  await sondear(salon, "F", "N");
  lectura(esc, 230, "Salón · fase-neutro");
  hud.paso("Probar el comprobador", "Fase y neutro del salón", "Aquí sabes que hay tensión: tiene que encenderse. " + loQueMarca(esc, 230));
  await esperar(2400); bornes.enchufe = null;
  return esc.vivo;
}
// Tres medidas, porque en una vivienda (monofásica) hay tres conductores: fase, neutro y tierra.
// Con `pausa`, cada medida espera a que el jugador pulse «Continuar»; sin ella, avanza sola.
async function medir(esc, pausa = true) {
  let vista = false; const pares = [["F", "N"], ["F", "PE"], ["N", "PE"]];
  bornes.enchufe = cocina;
  if (pausa) {
    // Antes de medir: qué es cada uno de los tres conductores.
    globoDe = null; bornes.activos = ["F", "N", "PE"];
    hud.paso("Antes de medir", "Los tres conductores del enchufe", "<b>Fase (F)</b>: el que trae la tensión. Cable marrón.<br><b>Neutro (N)</b>: por el que vuelve la corriente. Cable azul.<br><b>Tierra (PE)</b>: el de protección; solo lleva corriente si hay un fallo. Cable amarillo y verde.");
    await hud.opciones([{ t: "Entendido, a medir" }]); hud.sinOpciones();
  }
  for (const [i, [a, b]] of pares.entries()) {
    globoDe = null; bornes.activos = [a, b]; await sondear(cocina, a, b);
    const v = esc.tension && a === "F" ? 230 : 0, [titulo, donde] = PARES[`${a}-${b}`];
    lectura(esc, v, `Cocina · ${{ F: "fase", N: "neutro", PE: "tierra" }[a]}-${{ F: "fase", N: "neutro", PE: "tierra" }[b]}`); if (v && esc.vivo) vista = true;
    hud.paso(`Monofásica · medida ${i + 1} de 3`, titulo, (i === 0 ? "Se comprueba que no hay tensión entre los tres, de dos en dos. " : "") + donde + " " + loQueMarca(esc, v));
    if (pausa) { await hud.opciones([{ t: i < 2 ? "Continuar" : "Hecho" }]); hud.sinOpciones(); } else await esperar(2600);
  }
  bornes.enchufe = null;
  if (esc.muereTrasMedir) esc.vivo = false;
  return vista;
}

// ---------- Nivel 1 · Las cinco reglas ----------
const REGLAS = barajar([
  { id: 0, t: "Desconectar" }, { id: 1, t: "Bloquear el corte y poner la tarjeta" }, { id: 2, t: "Verificar la ausencia de tensión" },
  { id: 3, t: "Valorar tierra y cortocircuito" }, { id: 4, t: "Proteger y señalizar la zona" },
]);
async function consecuencia(elegida, esperada) {
  if (esperada === 0) return hud.pista(elegida === 2 ? "El comprobador marcaría 230 V: todavía no has cortado nada. Lo primero es desconectar." : "Todavía no has cortado nada. Lo primero es desconectar.");
  if (esperada === 1) {
    hud.pista("Mientras trabajabas, el cliente ha visto la palanca bajada y la ha subido «porque se había ido la luz». Antes hay que bloquear el corte.", true, 5200);
    m.mirar(VISTAS.cuadro); await esperar(500); await ponerManeta("cocina", true); hud.alarma(); await esperar(1500); await ponerManeta("cocina", false); m.mirar(VISTAS.todo);
    return;
  }
  if (esperada === 2) { hud.alarma(); return hud.pista("¿Y si has bajado el magnetotérmico equivocado o el circuito está mal rotulado? Sin verificar no sabes si hay tensión.", true, 5200); }
  hud.pista("Te has saltado la regla 4. Un profesional no se salta una regla: comprueba si aplica y lo dice.", true, 5200);
}
async function elegirRegla(n) {
  m.mirar(VISTAS.todo);
  hud.progreso(6, n);
  hud.paso(`Regla ${n + 1} de 5`, "¿Qué haces ahora?", n === 0 ? "Trabajo de hoy: <b>cambiar el enchufe de la cocina</b>. Elige el siguiente paso." : "Elige el siguiente paso. El orden importa.");
  await hud.opciones(REGLAS.map((r) => ({ ...r, hecha: r.id < n })), { columnas: "auto", valida: async (op) => { if (op.id === n) return true; await consecuencia(op.id, n); return false; } });
  hud.sinOpciones();
}

async function nivel1() {
  hud.id = "d01l1-cuadro-1"; hud.reiniciar(); preparar({});
  // Regla 1
  await elegirRegla(0);
  m.mirar(VISTAS.cuadro);
  hud.paso("Regla 1 · Desconectar", "Corta el circuito correcto", "Baja el magnetotérmico del <b>enchufe de la cocina</b>.");
  dianaDe = null;
  for (;;) {
    const t = await m.tocar(MODULOS.map((q) => ({ id: q.id, pos: () => posManeta(q.id), r: q.w / 2 + 0.6, min: 18 })));
    if (t.id === "cocina") { await ponerManeta("cocina", false); break; }
    if (t.id === "general" || t.id === "diferencial") hud.pista("Cortaría también la cocina, pero dejarías toda la casa sin luz. Baja solo el de la cocina.", false);
    else hud.pista(`Ese es el de «${manetas[t.id].mod.nombre}». Si bajas ese, la cocina sigue con tensión.`);
  }
  await hud.bravo("¡Bien!", "Cocina desconectada");
  // Regla 2
  await elegirRegla(1);
  // Un objeto cada vez: el texto habla solo del que está marcado.
  hud.paso("Regla 2 · Que no vuelva", "Bloquea el corte", "Toca el <b>bloqueador con candado</b> para ponerlo en la maneta. La llave la llevas tú: el que bloquea es el que desbloquea.");
  dianaDe = () => m.marco(bloqueo.position.clone().add(V(0, -1, 1.6)), 6, 8, { texto: "Toca aquí" });
  await m.tocar([{ id: "bloqueo", pos: () => bloqueo.position.clone().add(V(0, 0, 1.6)), r: 5 }]);
  dianaDe = null; await poner("bloqueo");
  hud.paso("Regla 2 · Que no vuelva", "Señaliza el corte", "Ahora toca la <b>tarjeta «No conectar»</b> para colgarla del candado. Dice quién está trabajando y que nadie conecte.");
  dianaDe = () => m.marco(tarjeta.position.clone().add(V(0, 0, 4)), 6, 8, { texto: "Toca aquí" });
  await m.tocar([{ id: "tarjeta", pos: () => tarjeta.position.clone().add(V(0, 0, 4)), r: 5 }]);
  dianaDe = null; await poner("tarjeta");
  await hud.bravo("¡Bloqueado!", "El que bloquea es el que desbloquea");
  // Regla 3
  await elegirRegla(2);
  await verificarGuiado();
  await hud.bravo("¡Verificado!", "Probar, medir, probar");
  globoDe = null; encenderLeds(0);
  cableSucio = true; await Promise.all([m.llevar(sondaA, REPOSO.sondaA[0], { quat: TUMBADA }), m.llevar(sondaB, REPOSO.sondaB[0], { quat: TUMBADA })]); cableSucio = false; rehacerCable();
  // Regla 4
  await elegirRegla(3);
  hud.paso("Regla 4 · Tierra y cortocircuito", "¿Aplica en este trabajo?", "Es una vivienda en <b>baja tensión</b>, con una sola entrada de corriente.");
  await hud.opciones([
    { t: "Sí: hay que ponerla siempre", pista: "Siempre, solo en alta tensión. En baja tensión, cuando la instalación puede ponerse en tensión por accidente." },
    { t: "No hace falta", pista: "No vale con «no hace falta». Un profesional comprueba si aplica y dice por qué." },
    { t: "Aquí no aplica: es baja tensión y no puede ponerse en tensión por accidente", bien: true },
  ], { columnas: 1, valida: (op) => { if (op.bien) return true; hud.pista(op.pista, true, 5200); return false; } });
  hud.sinOpciones();
  await hud.bravo("¡Eso es!", "Comprobar si aplica y decir por qué");
  // Regla 5
  await elegirRegla(4);
  hud.paso("Regla 5 · Proteger y señalizar", "Tapa lo que sigue con tensión", "En el cuadro, los otros circuitos siguen con tensión. Toca la <b>pantalla aislante</b> para taparlos.");
  dianaDe = () => m.marco(pantalla.position, 25, 8, { texto: "Toca aquí" });
  await m.tocar([{ id: "pantalla", pos: () => pantalla.position, r: 9 }]);
  dianaDe = null; await poner("pantalla");
  hud.paso("Regla 5 · Proteger y señalizar", "Delimita tu zona", "Ahora toca la <b>cinta de señalizar</b> para marcar la zona de trabajo alrededor del enchufe.");
  dianaDe = () => m.marco(rollo.position.clone().add(V(0, 1, 0)), 6, 5, { texto: "Toca aquí" });
  await m.tocar([{ id: "zona", pos: () => rollo.position.clone().add(V(0, 1, 0)), r: 5 }]);
  dianaDe = null; await ponerZona(true);
  await hud.bravo("¡Sin tensión!", "Cinco reglas, en orden");
  // El trabajo
  hud.progreso(6, 5); m.mirar(VISTAS.enchufes);
  hud.paso("Ahora sí", "Cambia el enchufe", "Hasta completar las cinco, la instalación no se considera sin tensión. Ya puedes trabajar: toca el <b>enchufe de la cocina</b> para cambiarlo.");
  dianaDe = () => m.marco(cocina.centro, 9.4, 9.4);
  await m.tocar([{ id: "cocina", pos: cocina.centro, r: 6 }]); dianaDe = null;
  await cambiarEnchufe();
  await hud.bravo("¡Hecho!", "Enchufe nuevo, sin sustos");
  hud.progreso(6, 6); m.mirar(VISTAS.todo);
  hud.final({ titulo: "¡Instalación sin tensión!", remate: "Cinco reglas, en orden, y el enchufe cambiado.", botones: [{ t: "Nivel 2 · Probar, medir, probar", accion: nivel2 }, { t: "Repetir el nivel 1", sec: true, accion: nivel1 }] });
}

// Desatornilla el enchufe viejo, lo retira, coloca el nuevo y lo atornilla.
async function cambiarEnchufe() {
  const punta = cocina.centro.clone().add(V(0, 0, 0.1)), aparte = punta.clone().add(V(8, -7, 7)), DE_FRENTE = new THREE.Quaternion();
  const EN_MANO = enMano(0.42), _giro = new THREE.Quaternion(); // inclinado hacia la cámara, para que se vea que es un destornillador
  const girar = (mec, vueltas) => {
    let ultimo = 0;
    return m.animar(1.1, (u) => {
      const a = vueltas * 2 * Math.PI * u;
      destornillador.quaternion.copy(EN_MANO).multiply(_giro.setFromAxisAngle(V(0, 0, 1), a)); mec.userData.ranura.rotation.z = a;
      destornillador.position.z = punta.z + (vueltas < 0 ? u : 1 - u) * 0.7; // el tornillo sale o entra
      const tic = Math.floor(u * Math.abs(vueltas) * 3); if (tic !== ultimo) { ultimo = tic; sonidos.teclaMuda(); }
    });
  };
  hud.paso("El trabajo · 1 de 2", "Fuera el enchufe viejo", "Sin tensión y verificado: se afloja el tornillo y se retira el mecanismo. Detrás quedan la fase, el neutro y la tierra.");
  await m.llevar(destornillador, punta, { quat: EN_MANO, arco: 5, dur: 0.8 });
  await girar(cocina.cuerpo, -3);
  await m.llevar(destornillador, aparte, { dur: 0.4, arco: 0 });
  await m.llevar(cocina.cuerpo, cocina.enPared.clone().add(V(0, 0, 5)), { dur: 0.35, arco: 0 }); sonidos.clavija();
  await m.llevar(cocina.cuerpo, EN_CAJA, { quat: BOCA_ARRIBA, arco: 8, dur: 0.9 });
  await esperar(900); // un momento con la caja y sus tres cables a la vista
  hud.paso("El trabajo · 2 de 2", "Dentro el nuevo", "Se coloca el mecanismo nuevo y se aprieta su tornillo.");
  await m.llevar(cocina.nuevo, cocina.enPared.clone().add(V(0, 0, 5)), { quat: DE_FRENTE, arco: 8, dur: 0.9 });
  await m.llevar(cocina.nuevo, cocina.enPared, { dur: 0.3, arco: 0 }); sonidos.clavija();
  await m.llevar(destornillador, punta.clone().add(V(0, 0, 0.7)), { dur: 0.4, arco: 0 });
  await girar(cocina.nuevo, 3);
  await m.llevar(destornillador, V(19, 0.95, 3.4), { quat: TUMBADA, arco: 6, dur: 0.8 });
}

async function verificarGuiado() {
  m.mirar(VISTAS.enchufes);
  const instruccion = () => hud.paso("Regla 3 · Verificar", "Probar, medir, probar", "Se mide en el <b>enchufe de la cocina</b>, donde vas a meter las manos, no en el cuadro. Antes y después, prueba el comprobador en el del <b>salón</b>, que sí tiene tensión.");
  instruccion();
  const esc = { vivo: true, tension: false }; let sec = "";
  for (;;) {
    const e = await Promise.race([
      m.tocar([{ id: "salon", pos: salon.centro, r: 6 }, { id: "cocina", pos: cocina.centro, r: 6 }]),
      hud.opciones([{ t: "Dar por verificado", id: "fin" }], { valida: () => { if (/PM+P+$/.test(sec)) return true; hud.pista(!sec.includes("M") ? "Todavía no has medido en el enchufe de la cocina." : "Después de medir, vuelve a probar el comprobador en el salón: así sabes que no se ha estropeado durante la medida."); return false; } }),
    ]);
    hud.sinOpciones(); m.sinToque();
    if (e.id === "fin") return;
    if (e.id === "salon") { await probar(esc); sec += "P"; instruccion(); hud.pista(sec.includes("M") ? "Sigue funcionando: la medida de la cocina es fiable. Ya puedes darlo por verificado." : "230 V en el salón: el comprobador funciona. Ahora mide en el enchufe de la cocina.", false, 9000); }
    else if (!sec.includes("P")) hud.pista("Primero prueba el comprobador donde sabes que hay tensión. Si está averiado, te dirá «no hay tensión» aunque la haya.");
    else { await medir(esc); sec += "M"; instruccion(); hud.pista("Tres medidas y 0 V en las tres. Ahora vuelve a probar el comprobador en el salón.", false, 9000); }
  }
}

// ---------- Nivel 2 · Probar, medir, probar ----------
const RONDAS = [
  { esc: { vivo: true, tension: false }, ok: "puedo", bravo: ["¡Fiable!", "Funciona antes y después: el 0 V vale"] },
  { esc: { vivo: false, tension: false }, ok: "nofio", bravo: ["¡Bien visto!", "Sin pila no hay medida: cambia de comprobador"] },
  { esc: { vivo: true, tension: true }, ok: "tension", bravo: ["¡Quieto ahí!", "Hay tensión: vuelve a la regla 1"] },
  { esc: { vivo: true, tension: false, muereTrasMedir: true }, ok: "nofio", bravo: ["¡Buen ojo!", "Se estropeó al medir: ese 0 V no vale"] },
];
async function nivel2() {
  hud.id = "d01l1-cuadro-2"; hud.reiniciar(); preparar({ aplicado: false, sondas: "pared" });
  ponerManeta("cocina", false, false); for (const k of ["bloqueo", "tarjeta"]) { colocar(k, PUESTO[k]()); puesto[k] = true; }
  m.renderer.shadowMap.needsUpdate = true;
  m.mirar(VISTAS.enchufes);
  for (let i = 0; i < RONDAS.length; i++) {
    const r = RONDAS[i], esc = { ...r.esc }; let sec = "", vioMuerto = false, vioTension = false;
    hud.progreso(RONDAS.length, i); globoDe = null; encenderLeds(0);
    const ronda = () => hud.paso(`Ronda ${i + 1} de ${RONDAS.length}`, "¿Te puedes fiar?", "Toca el enchufe del <b>salón</b> para probar el comprobador y el de la <b>cocina</b> para medir. Cuando lo tengas claro, decide.");
    ronda();
    for (;;) {
      const e = await Promise.race([
        m.tocar([{ id: "salon", pos: salon.centro, r: 6 }, { id: "cocina", pos: cocina.centro, r: 6 }]),
        hud.opciones([{ t: "Puedo trabajar", id: "puedo" }, { t: "Hay tensión", id: "tension" }, { t: "No me fío", id: "nofio" }], { titulo: "Tu decisión", columnas: 3, valida: (op) => {
          let pista = "";
          if (op.id === "tension" && !vioTension) pista = "No has visto tensión en la cocina.";
          else if (op.id === "nofio" && !vioMuerto) pista = "Hasta ahora el comprobador ha funcionado. Completa la secuencia: probar, medir y volver a probar.";
          else if (op.id === "puedo") pista = vioTension ? "Has medido 230 V en la cocina. Con tensión no se trabaja." : vioMuerto ? "El comprobador no se ha encendido en el salón, donde sí hay tensión. No te puedes fiar de su «0 V»." : !/PM+P+$/.test(sec) ? "Te falta completar la secuencia: probar, medir y volver a probar." : "";
          if (pista) { hud.pista(pista, true, 5200); return false; }
          return true;
        } }),
      ]);
      hud.sinOpciones(); m.sinToque();
      if (e.id === "salon") { if (!(await probar(esc))) vioMuerto = true; sec += "P"; ronda(); }
      else if (e.id === "cocina") {
        if (!sec.includes("P")) hud.pista("Primero prueba el comprobador en el salón, donde sabes que hay tensión.");
        else { if (await medir(esc, false)) vioTension = true; sec += "M"; ronda(); }
      } else break;
    }
    globoDe = null; hud.globo(null);
    await hud.bravo(...r.bravo);
    cableSucio = true; await Promise.all([m.llevar(sondaA, V(3, 1.2, -7), { quat: TUMBADA, dur: 0.5 }), m.llevar(sondaB, V(3, 1, -3.6), { quat: TUMBADA, dur: 0.5 })]); cableSucio = false; rehacerCable(); encenderLeds(0);
  }
  hud.progreso(RONDAS.length, RONDAS.length);
  hud.final({ titulo: "¡Comprobador bajo control!", remate: "Si funciona antes y después, te puedes fiar de lo que dice en medio.", botones: [{ t: "Nivel 3 · El camino de vuelta", accion: nivel3 }, { t: "Repetir el nivel 2", sec: true, accion: nivel2 }] });
}

// ---------- Nivel 3 · El camino de vuelta ----------
async function nivel3() {
  hud.id = "d01l1-cuadro-3"; hud.reiniciar(); preparar({ aplicado: true, enchufeNuevo: true, sondas: "pared" });
  m.mirar(VISTAS.todo);
  hud.paso("Reponer la tensión", "El camino de vuelta", "Has terminado el trabajo. Para volver a dar tensión se deshace <b>al revés</b>. Toca cada cosa en su orden.");
  hud.pildora("Instalación sin tensión");
  const quedan = { herramientas: true, pantalla: true, zona: true, bloqueo: true, tarjeta: true, maneta: true };
  const GRUPO = { herramientas: 0, pantalla: 1, zona: 1, bloqueo: 2, tarjeta: 2, maneta: 3 };
  const FALTA = [
    "Antes de nada: recoge las herramientas y que salga de la zona quien no haga falta.",
    "Todavía no: primero se quitan las protecciones y la señalización de la zona.",
    "Lo último de todo es conectar. Antes, quita tu candado y tu tarjeta.",
  ];
  const POS = {
    herramientas: () => sondaA.localToWorld(V(0, 0, 6)), pantalla: () => pantalla.position, zona: () => V(17, 37.5, PARED),
    bloqueo: () => bloqueo.position.clone().add(V(0, -1.5, 0)), tarjeta: () => tarjeta.position.clone().add(V(0, -5, 0)), maneta: () => posManeta("cocina"),
  };
  let avisado = false;
  for (;;) {
    const ids = Object.keys(quedan).filter((k) => quedan[k]);
    if (!ids.length) break;
    hud.progreso(4, GRUPO[ids[0]]);
    const t = await m.tocar(ids.map((k) => ({ id: k, pos: POS[k], r: k === "pantalla" ? 9 : k === "herramientas" ? 7 : 4.5, min: 30 })));
    const actual = Math.min(...ids.map((k) => GRUPO[k]));
    if (GRUPO[t.id] > actual) { hud.pista(FALTA[actual], true, 5000); continue; }
    quedan[t.id] = false;
    if (t.id === "herramientas") {
      cableSucio = true; await Promise.all([m.llevar(sondaA, V(-27, 8.2, 3), { quat: TUMBADA, arco: 8 }), m.llevar(sondaB, V(-27, 8, 6), { quat: TUMBADA, arco: 8 })]); cableSucio = false; rehacerCable();
      hud.pista("Herramientas recogidas y zona despejada.", false, 2600);
    } else if (t.id === "pantalla") await quitar("pantalla");
    else if (t.id === "zona") await ponerZona(false);
    else if (t.id === "bloqueo" || t.id === "tarjeta") await quitar(t.id);
    else { await ponerManeta("cocina", true); }
    if (GRUPO[t.id] === 1 && !avisado) {
      avisado = true; hud.pildora("Se considera en tensión", true); sonidos.alarma();
      hud.pista("Desde que quitas la primera medida de seguridad, la instalación se considera en tensión, aunque aún no hayas conectado. Ya no se trabaja en ella.", false, 6500);
    }
  }
  await hud.bravo("¡Tensión repuesta!", "Lo último de todo, conectar");
  hud.progreso(4, 4);
  hud.final({ titulo: "¡Camino de vuelta completo!", remate: "Se deshace al revés, y lo último es conectar.", botones: [{ t: "Nivel 4 · Test de seguridad", accion: nivel4 }, { t: "Volver al nivel 1", sec: true, accion: nivel1 }] });
}

// ---------- Nivel 4 · Test de seguridad ----------
// Las diez preguntas del test de la lección. Hay que acertarlas todas: la fallada enseña su explicación y
// vuelve a salir al final hasta acertarla. Cuenta la puntuación a la primera.
const TEST = [
  { vista: "todo", p: "¿Cuál es el orden correcto de las cinco reglas de oro?", r: ["Verificar, desconectar, bloquear, señalizar, tierra", "Desconectar, prevenir la realimentación, verificar la ausencia de tensión, tierra y cortocircuito, proteger y señalizar", "Desconectar, verificar, tierra, bloquear, señalizar"], ok: 1, porque: "Es el orden del RD 614/2001. El orden importa: si verificas antes de bloquear, alguien puede reconectar después." },
  { vista: "cuadro", antes: () => ponerManeta("cocina", false), p: "Has bajado el magnetotérmico. ¿Ya puedes trabajar?", r: ["Sí, si la luz se ha apagado", "No: falta bloquear, verificar, valorar la tierra y señalizar", "Sí, si avisas al cliente"], ok: 1, porque: "Desconectar es solo la primera de cinco. Que la luz se apague no demuestra que no haya tensión donde vas a trabajar." },
  { vista: "cuadro", antes: async () => { await poner("bloqueo"); await poner("tarjeta"); }, p: "¿Para qué sirve el candado en la regla 2?", r: ["Para que nadie vuelva a conectar mientras trabajas", "Para que no roben el cuadro", "Para señalizar la zona"], ok: 0, porque: "Es el bloqueo contra la realimentación. La llave la lleva quien trabaja: el que bloquea, desbloquea." },
  { vista: "enchufes", p: "¿Dónde se verifica la ausencia de tensión?", r: ["Solo en el cuadro", "En todos los conductores activos, lo más cerca posible de la zona de trabajo", "En un enchufe cualquiera de la casa"], ok: 1, porque: "Así lo dice la regla 3. Verificar en el cuadro no te asegura que tu zona esté sin tensión." },
  { vista: "enchufes", antes: () => sondear(cocina, "F", "N"), p: "¿Qué significa «probar, medir, probar»?", r: ["Medir tres veces el mismo punto", "Comprobar el comprobador en una fuente con tensión antes y después de medir", "Probar el circuito encendiéndolo"], ok: 1, porque: "Un comprobador averiado dice «no hay tensión» aunque la haya. Si funciona antes y después, la medida es fiable." },
  { vista: "enchufes", p: "¿Sirve el destornillador buscapolos para verificar la ausencia de tensión?", r: ["Sí, si no se enciende", "No: que no se encienda no demuestra que no haya tensión", "Solo en viviendas"], ok: 1, porque: "Para verificar se usa un comprobador de ausencia de tensión bipolar." },
  { vista: "todo", p: "En tu taller de casa, ¿por qué no aplica la regla 4?", r: ["Porque es opcional", "Porque en baja tensión solo se exige si la instalación puede ponerse en tensión por accidente, y tu montaje no está conectado a nada", "Porque no tienes tierra en casa"], ok: 1, porque: "El profesional no se la salta: comprueba si aplica y explica por qué." },
  { vista: "todo", p: "Los guantes de trabajo del HomeKit…", r: ["Te protegen de la electricidad", "No son aislantes: no te protegen de la electricidad", "Te dejan tocar un cable si llevas también gafas"], ok: 1, porque: "Los guantes aislantes están certificados para una tensión concreta y son otros." },
  { vista: "todo", p: "Terminas un montaje de etiqueta roja. ¿Qué haces?", r: ["Lo conecto para ver si funciona", "Lo compruebo sin tensión, subo la evidencia y espero el permiso de conexión del maestro", "Lo conecto si el multímetro marca bien"], ok: 1, porque: "Nada se conecta a la red sin la revisión de seguridad y la aprobación del maestro." },
  { vista: "enchufes", p: "El enchufe de tu salón está flojo y ya sabes cambiar uno. ¿Qué haces?", r: ["Lo cambio yo", "Nada sin el control y la supervisión de mi maestro: la instalación de casa no es material de prácticas", "Lo cambio con el general bajado"], ok: 1, porque: "La instalación de la vivienda y la de la comunidad no se manipulan sin el control y la supervisión del maestro." },
];
async function nivel4() {
  hud.id = "d01l1-cuadro-4"; hud.reiniciar(); preparar({ sondas: "pared" });
  const cola = TEST.map((t, i) => ({ ...t, i, intentos: 0 })); let primeras = 0, hechas = 0;
  while (cola.length) {
    const t = cola.shift();
    hud.progreso(TEST.length, hechas); m.mirar(VISTAS[t.vista]);
    if (t.antes && !t.intentos) { hud.ocultarTarjeta(); await t.antes(); }
    hud.paso(`Pregunta ${t.i + 1} de ${TEST.length}${t.intentos ? " · otra vez" : ""}`, t.p, "Elige una respuesta.");
    const elegida = await hud.opciones(barajar(t.r.map((texto, k) => ({ t: texto, k }))), { columnas: 1 });
    hud.sinOpciones(); t.intentos++;
    if (elegida.k === t.ok) {
      if (t.intentos === 1) primeras++; hechas++; sonidos.bravo();
      hud.paso(`Pregunta ${t.i + 1} de ${TEST.length}`, "¡Correcto!", t.porque);
    } else {
      hud.fallos++; sonidos.error(); cola.push(t);
      hud.paso(`Pregunta ${t.i + 1} de ${TEST.length}`, "No es esa", t.porque + " <b>Volverá a salir.</b>");
    }
    await hud.opciones([{ t: "Continuar" }]); hud.sinOpciones();
  }
  hud.progreso(TEST.length, TEST.length); m.mirar(VISTAS.todo);
  await hud.bravo(`${primeras} de ${TEST.length}`, "a la primera");
  hud.final({ titulo: primeras === TEST.length ? "¡Test perfecto!" : "¡Test superado!", remate: `${primeras} de ${TEST.length} a la primera. En seguridad hay que acertarlas todas.`, botones: [{ t: "Siguiente juego · ¿Verde, ámbar o roja?", href: "../etiquetas/" }, { t: "Repetir el test", sec: true, accion: nivel4 }] });
}

// ---------- Arranque ----------
m.alFotograma = () => {
  pintarBornes();
  if (cableSucio) rehacerCable();
  hud.diana(dianaDe ? dianaDe() : null);
  hud.globo(globoDe ? globoDe() : null);
};
window.__j = { m, hud, pos: { maneta: (id) => m.aPantalla(posManeta(id)), cocina: () => m.aPantalla(cocina.centro), salon: () => m.aPantalla(salon.centro), obj: (k) => m.aPantalla(k === "zona" ? rollo.position : OBJ[k].position), sondas: () => m.aPantalla(sondaA.localToWorld(V(0, 0, 6))), cartel: () => m.aPantalla(V(17, 37.5, PARED)), colgada: () => m.aPantalla(tarjeta.position.clone().add(V(0, -5, 0))) }, puesto, manetas };

const nivel = +new URLSearchParams(location.search).get("nivel") || 1;
(async () => {
  preparar({});
  m.mirar(VISTAS.todo, true);
  m.empezar(); hud.lista();
  [nivel1, nivel2, nivel3, nivel4][nivel - 1]();
})();
