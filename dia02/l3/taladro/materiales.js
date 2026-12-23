// Materiales del taladro y sus accesorios: plástico con algo de brillo, goma de tacto blando con microtextura,
// acero mecanizado y los pilotos. Sin marca: ni logotipos ni nombres comerciales.
import { THREE, lienzo, texturaDe } from "../../../comun/banco.js?v=f393f37-2612232033";

// microtextura de la goma: un ruido fino como mapa de relieve, para que no parezca plástico liso
function ruido(n = 256, fuerza = 60) {
  const [c, x] = lienzo(n, n), img = x.createImageData(n, n);
  for (let i = 0; i < n * n; i++) { const v = 128 + (Math.random() - 0.5) * fuerza; img.data.set([v, v, v, 255], i * 4); }
  x.putImageData(img, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 6); return t;
}
const relieve = ruido();
export const MAT = {
  cuerpo: new THREE.MeshPhysicalMaterial({ color: 0x3a4149, roughness: 0.5, clearcoat: 0.25, clearcoatRoughness: 0.5, bumpMap: relieve, bumpScale: 0.12 }),
  goma: new THREE.MeshStandardMaterial({ color: 0x1b1c1f, roughness: 0.86, bumpMap: relieve, bumpScale: 0.6 }),
  goma2: new THREE.MeshStandardMaterial({ color: 0x4a4e55, roughness: 0.7, bumpMap: relieve, bumpScale: 0.3 }),
  gatillo: new THREE.MeshPhysicalMaterial({ color: 0xf08c1a, roughness: 0.4, clearcoat: 0.3 }),
  acero: new THREE.MeshStandardMaterial({ color: 0xd2d6db, roughness: 0.22, metalness: 1 }),
  acero_oscuro: new THREE.MeshStandardMaterial({ color: 0x6f747b, roughness: 0.35, metalness: 1 }),
  metal_duro: new THREE.MeshStandardMaterial({ color: 0xa9adb3, roughness: 0.3, metalness: 1 }),
  hss: new THREE.MeshStandardMaterial({ color: 0xb48a2e, roughness: 0.3, metalness: 1 }),
  taco: new THREE.MeshStandardMaterial({ color: 0xdcdcd2, roughness: 0.55 }),
  disco: new THREE.MeshStandardMaterial({ color: 0x2e3238, roughness: 0.8 }),
  naranja: new THREE.MeshPhysicalMaterial({ color: 0xe86a14, roughness: 0.45, clearcoat: 0.3 }),
  azul: new THREE.MeshPhysicalMaterial({ color: 0x1a5ac8, roughness: 0.5, clearcoat: 0.2 }),
  hoja: new THREE.MeshStandardMaterial({ color: 0xdfe2e6, roughness: 0.2, metalness: 1 }),
  led: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff6dd, emissiveIntensity: 0.6, roughness: 0.2 }),
  led_bat: new THREE.MeshStandardMaterial({ color: 0x33dd55, emissive: 0x22cc44, emissiveIntensity: 1.2 }),
};
export function materialesTaladro(o) { o.traverse((q) => { if (q.isMesh) { q.material = MAT[q.material.name] || q.material; q.castShadow = q.receiveShadow = true; } }); return o; }
