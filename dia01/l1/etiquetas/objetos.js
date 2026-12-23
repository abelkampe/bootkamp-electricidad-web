// Objetos 3D de las prácticas y del EPI del kit, compartidos por «¿Verde, ámbar o roja?» y «Tu paso 0».
// Cada entrada de PROPS construye un objeto de unos 10-20 cm, apoyado en y = 0 y mirando a +Z.
import { THREE, RoundedBoxGeometry } from "../../../comun/banco.js?v=f393f37-2612232033";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, ...extra });
export const brillo = (color, extra = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.35, clearcoat: 0.5, clearcoatRoughness: 0.3, ...extra });
export const metal = new THREE.MeshStandardMaterial({ color: 0xd0d3d8, roughness: 0.28, metalness: 1 });
export const negro = mat(0x17181b), blanco = brillo(0xf1f2f3);
export const caja = (w, h, d, material, x = 0, y = 0, z = 0, r = 0.4) => { const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), material); o.position.set(x, y, z); return o; };
export const cil = (r0, r1, h, material, x = 0, y = 0, z = 0, eje = "y") => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, 24), material); o.position.set(x, y, z); if (eje === "x") o.rotation.z = Math.PI / 2; if (eje === "z") o.rotation.x = Math.PI / 2; return o; };
export const cable = (puntos, color = 0x15171a, r = 0.2) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(puntos.map((p) => V(...p))), 32, r, 8), mat(color));
export const grupo = (...hijos) => { const g = new THREE.Group(); if (hijos.length) g.add(...hijos); return g; };

const cargar = (n) => new Promise((ok, mal) => new GLTFLoader().load(`../../../assets/modelos/${n}.glb`, (g) => ok(g.scene), undefined, mal));
const MODELOS = Object.fromEntries(await Promise.all(["guante_trabajo", "gafas"].map(async (n) => [n, await cargar(n)])));
const MATERIALES = { dorso: mat(0x9aa1a9, { roughness: 0.97 }), yema: mat(0xf08a24, { roughness: 0.8 }), puno: mat(0x5d6269, { roughness: 0.97 }), ribete: mat(0xf08a24),
  lente: new THREE.MeshPhysicalMaterial({ color: 0xcfeaff, roughness: 0.05, transparent: true, opacity: 0.36, clearcoat: 1, side: THREE.DoubleSide }), montura: brillo(0x1d2c4a) };
export function modelo(nombre, escala = 1) { const o = MODELOS[nombre].clone(true); o.scale.setScalar(escala); o.traverse((q) => { if (q.isMesh) q.material = MATERIALES[q.material.name] || q.material; }); return o; }

// ---------- Objetos ----------
export function regleta(encendida = true) {
  const g = grupo(caja(13, 2.4, 4.4, brillo(0xeef0f1), 0, 1.2, 0, 0.6));
  for (const x of [-3.6, 0.4]) g.add(cil(1.5, 1.5, 0.2, mat(0xcdd1d5), x, 2.42, 0));
  g.add(caja(1.8, 0.6, 1.3, new THREE.MeshStandardMaterial({ color: encendida ? 0xff3b2f : 0x7a1a14, emissive: 0xff2a1a, emissiveIntensity: encendida ? 1.5 : 0 }), 4.6, 2.5, 0, 0.2));
  return g;
}
export const clavija = () => grupo(cil(1.35, 1.4, 1.3, negro, 0, 0.65, 0), cil(1.0, 1.35, 0.6, negro, 0, 1.6, 0));
export function cuadroSuelto() {
  const g = grupo(caja(11, 8, 4, blanco, 0, 4, 0, 0.7), caja(9, 3.6, 0.4, mat(0x9aa0a6), 0, 5, 2.05, 0.15));
  for (let i = 0; i < 4; i++) g.add(caja(1.8, 3.2, 1, mat(0xe3e5e7), -3.1 + i * 2.05, 5, 2.4, 0.2), caja(0.9, 0.9, 0.8, brillo(0x1d2c4a), -3.1 + i * 2.05, 5.4, 3.0, 0.2));
  return g;
}
export const PROPS = {
  cuadro: () => cuadroSuelto(),
  cuter: () => { const g = grupo(caja(15, 0.5, 11, mat(0xb98a58, { roughness: 0.9 }), 0, 0.25, 0, 0.1)); const c = grupo(caja(9, 1, 2, brillo(0xf2c21b), 0, 0, 0, 0.4), caja(3.2, 0.12, 1.1, metal, 5.6, -0.1, 0, 0.05), caja(1.6, 1.15, 1.2, negro, 1.5, 0.1, 0, 0.3)); c.position.set(0, 1.1, 0.5); c.rotation.y = 0.45; g.add(c); return g; },
  pila: () => { const g = grupo(caja(3, 5.2, 1.9, brillo(0x17181b), -4, 2.6, 0, 0.3), caja(3.05, 1.6, 1.95, brillo(0xd9a520), -4, 4.4, 0, 0.3), cil(0.35, 0.35, 0.5, metal, -4.7, 5.4, 0), cil(0.45, 0.45, 0.5, metal, -3.3, 5.4, 0), cil(1.1, 1.3, 1.6, blanco, 4, 0.8, 0)); const b = new THREE.Mesh(new THREE.SphereGeometry(1.5, 24, 16), new THREE.MeshStandardMaterial({ color: 0xfff2b0, emissive: 0xffd24a, emissiveIntensity: 1.4, roughness: 0.3 })); b.position.set(4, 3, 0); g.add(b, cable([[-4.7, 5.6, 0], [-2, 7, 1], [2, 4, 1.5], [3.2, 1.2, 0.8]], 0xd3202a, 0.16), cable([[-3.3, 5.6, 0], [0, 6, -1.5], [4.6, 3.5, -1.8], [4.8, 1.2, -0.8]], 0x15171a, 0.16)); return g; },
  taladro: () => { const cuerpo = brillo(0x1f8a8f), g = grupo(cil(2.1, 2.1, 9, cuerpo, 0, 9, 0, "x"), cil(1.3, 1.9, 2.6, negro, 5.6, 9, 0, "x"), cil(0.28, 0.28, 5, metal, 9, 9, 0, "x"), caja(3, 8, 3.2, cuerpo, -2, 4.4, 0, 1), caja(5.4, 2.6, 4, negro, -1.6, 1.3, 0, 0.6), caja(1, 1.6, 1.2, mat(0xe7566d), 0.2, 6.6, 0, 0.3)); return g; },
  alicate: () => { const rojo = brillo(0xd3202a), g = grupo(); for (const s of [-1, 1]) { const b = grupo(caja(8, 1.1, 1.5, rojo, -4, 0, 0, 0.5), caja(4.5, 0.9, 1.3, metal, 2.2, 0, 0, 0.3)); b.rotation.y = s * 0.2; b.position.z = s * 0.5; g.add(b); } g.add(cil(0.6, 0.6, 1.3, metal, 0, 0, 0)); g.position.set(-1, 0.7, 4); g.rotation.y = 0.3; const t = grupo(g); for (let i = 0; i < 3; i++) t.add(cil(0.3, 0.3, 11, mat([0x7a4a22, 0x2a62d9, 0x9acd32][i]), 0, 0.3, -3 + i * 1.4, "x")); return t; },
  enchufado: () => { const g = grupo(caja(9, 0.6, 8, mat(0xc9a878, { roughness: 0.8 }), -5, 0.3, 0, 0.2)); const c = cuadroSuelto(); c.scale.setScalar(0.62); c.position.set(-5, 0.6, -0.5); const r = regleta(); r.position.set(7.5, 0, 1); r.rotation.y = -0.2; const cl = clavija(); cl.position.set(4.1, 2.4, 1.7); g.add(c, r, cl, cable([[-5, 1.5, 2], [-2, 0.4, 4.5], [2.5, 0.5, 4.4], [4.1, 4.4, 1.8]])); return g; },
  luz: () => { const g = grupo(caja(7, 0.6, 7, mat(0xc9a878, { roughness: 0.8 }), -5, 0.3, 0, 0.2), cil(1.6, 2, 2.2, blanco, -5, 1.7, 0)); const b = new THREE.Mesh(new THREE.SphereGeometry(2.3, 24, 16), new THREE.MeshStandardMaterial({ color: 0xfff2b0, emissive: 0xffc23a, emissiveIntensity: 2.2, roughness: 0.3 })); b.position.set(-5, 4.6, 0); const r = regleta(); r.position.set(7.5, 0, 1); r.rotation.y = -0.2; const cl = clavija(); cl.position.set(4.1, 2.4, 1.7); g.add(b, r, cl, cable([[-5, 1, 2], [-2, 0.4, 4.5], [2.5, 0.5, 4.4], [4.1, 4.4, 1.8]])); return g; },
  guantes: () => { const g = grupo(); const a = modelo("guante_trabajo", 0.62), b = modelo("guante_trabajo", 0.62); a.position.set(-2.6, 0, 0); b.scale.x = -0.62; b.position.set(3.8, 1.15, 1.2); b.rotation.set(0, -0.38, -0.1); g.add(a, b); return g; },
  gafas: () => { const g = grupo(modelo("gafas", 0.95)); g.rotation.y = 2.6; return g; },
  tapones: () => { const n = mat(0xff7a1a, { roughness: 0.9 }), g = grupo(); for (const [x, r] of [[-2, 0.4], [2, -0.4]]) { const t = grupo(cil(0.9, 1.8, 4.6, n, 0, 0, 0, "z")); t.position.set(x, 1.8, 0); t.rotation.y = r; g.add(t); } g.add(cable([[-2.8, 1.6, -2.2], [-5, 0.4, -5], [0, 0.4, -7.5], [5, 0.4, -5], [2.8, 1.6, -2.2]], 0x2a6fdb, 0.22)); return g; },
  epi: () => { const g = grupo(); const a = PROPS.gafas(); a.position.set(-7, 0, -1); a.scale.setScalar(0.7); const b = PROPS.guantes(); b.scale.setScalar(0.75); b.position.set(4, 0, 3); const c = PROPS.tapones(); c.scale.setScalar(0.55); c.position.set(7, 0, -6); g.add(a, b, c); return g; },
};

// El móvil en su soporte fijo, grabando. Devuelve también el piloto rojo (para hacerlo parpadear) y la
// pantalla (para pintar en ella lo que está grabando).
export function movilEnTripode() {
  const g = grupo(), gris = mat(0x2a2e35);
  for (let i = 0; i < 3; i++) { const p = cil(0.35, 0.25, 15, gris, 0, 7, 0); p.rotation.z = 0.33; const q = grupo(p); q.rotation.y = i * 2.094; q.children[0].position.set(2.3, 7, 0); g.add(q); }
  g.add(cil(0.5, 0.5, 4, gris, 0, 15.5, 0), caja(2.4, 1.2, 2.4, gris, 0, 17.6, 0, 0.4));
  const pantalla = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 14.8), mat(0x10203f, { emissive: 0x1b3a7a, emissiveIntensity: 0.5 })); pantalla.position.z = 0.47;
  const tel = grupo(caja(8.4, 16, 0.9, negro, 0, 0, 0, 0.9), pantalla);
  const piloto = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 12), new THREE.MeshStandardMaterial({ color: 0xff2a1a, emissive: 0xff2a1a, emissiveIntensity: 2 }));
  piloto.position.set(-2.9, 6.6, 0.55); piloto.scale.setScalar(0.7); tel.add(piloto); tel.position.set(0, 26, 0.4); tel.rotation.x = -0.12; g.add(tel);
  return { g, piloto, pantalla };
}
