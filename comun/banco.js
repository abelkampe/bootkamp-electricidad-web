// El mundo 3D común: render, luces, cámara que encuadra en el hueco libre de la interfaz, toques y animaciones.
// Unidades: 1 = 1 cm. Lo que está sobre el banco se apoya en y = 0 (la cara de arriba del tapete).
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
export { THREE, RoundedBoxGeometry };

export const FONDO = 0x070d1f;
export const movil = matchMedia("(pointer: coarse)").matches;
export const suave = (t) => t * t * (3 - 2 * t);

export function lienzo(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; }
export function texturaDe(c) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }

// Un rótulo plano con texto (etiquetas, notas, serigrafías). `dibujar(ctx, W, H)` pinta sobre un lienzo de px/cm dado.
export function rotulo(w, h, dibujar, { px = 64, transparente = true, basico = true } = {}) {
  const [c, x] = lienzo(Math.round(w * px), Math.round(h * px));
  x.textAlign = "center"; x.textBaseline = "middle";
  dibujar(x, c.width, c.height);
  const mat = basico
    ? new THREE.MeshBasicMaterial({ map: texturaDe(c), transparent: transparente, toneMapped: false })
    : new THREE.MeshStandardMaterial({ map: texturaDe(c), transparent: transparente, roughness: 0.8 });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
}

export function sombras(obj, proyecta = true, recibe = true) { obj.traverse((o) => { if (o.isMesh) { o.castShadow = proyecta; o.receiveShadow = recibe; } }); return obj; }

function texturaMadera() {
  const [c, x] = lienzo(1024, 1024);
  for (let t = 0; t < 4; t++) {
    const tono = 0.9 + Math.random() * 0.2;
    x.fillStyle = `rgb(${Math.round(150 * tono)}, ${Math.round(98 * tono)}, ${Math.round(56 * tono)})`;
    x.fillRect(0, t * 256, 1024, 256);
    for (let i = 0; i < 260; i++) {
      const y = t * 256 + Math.random() * 256;
      x.strokeStyle = Math.random() < 0.45 ? `rgba(214,160,104,${0.05 + Math.random() * 0.12})` : `rgba(60,32,14,${0.05 + Math.random() * 0.16})`;
      x.lineWidth = 0.6 + Math.random() * 2.2;
      const amp = Math.random() * 5, fase = Math.random() * 6.28, frec = 0.004 + Math.random() * 0.008;
      x.beginPath();
      for (let px = 0; px <= 1024; px += 32) { const yy = y + Math.sin(px * frec + fase) * amp; if (px === 0) x.moveTo(px, yy); else x.lineTo(px, yy); }
      x.stroke();
    }
    x.fillStyle = "rgba(30,15,6,.75)"; x.fillRect(0, t * 256, 1024, 3);
    x.fillStyle = "rgba(255,220,170,.12)"; x.fillRect(0, t * 256 + 3, 1024, 2);
  }
  const t = texturaDe(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2.4, 2.4);
  return t;
}

function texturaTapete(w, d) {
  const px = 16, [c, x] = lienzo(w * px, d * px);
  x.fillStyle = "#22313a"; x.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(255,255,255,${Math.random() * 0.035})`; x.fillRect(Math.random() * c.width, Math.random() * c.height, 2, 2); }
  for (let i = 1; i < w; i++) { x.fillStyle = i % 5 === 0 ? "rgba(190,225,220,.26)" : "rgba(190,225,220,.09)"; x.fillRect(i * px - 0.5, px, 1.4, c.height - 2 * px); }
  for (let j = 1; j < d; j++) { x.fillStyle = j % 5 === 0 ? "rgba(190,225,220,.26)" : "rgba(190,225,220,.09)"; x.fillRect(px, j * px - 0.5, c.width - 2 * px, 1.4); }
  x.strokeStyle = "rgba(190,225,220,.5)"; x.lineWidth = 2.5; x.strokeRect(px, px, c.width - 2 * px, c.height - 2 * px);
  return texturaDe(c);
}

// Banco de madera con el tapete de corte encima.
export function crearBanco(escena, { tapete = [64, 30], centro = [0, 4] } = {}) {
  const mesa = new THREE.Mesh(new THREE.BoxGeometry(520, 4, 360), new THREE.MeshPhysicalMaterial({ map: texturaMadera(), roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.35 }));
  mesa.position.y = -2.3; mesa.receiveShadow = true; escena.add(mesa);
  const [w, d] = tapete, oscuro = new THREE.MeshStandardMaterial({ color: 0x1b262d, roughness: 0.9 });
  const t = new THREE.Mesh(new RoundedBoxGeometry(w, 0.3, d, 3, 0.14), [oscuro, oscuro, new THREE.MeshStandardMaterial({ map: texturaTapete(w, d), roughness: 0.82 }), oscuro, oscuro, oscuro]);
  t.position.set(centro[0], -0.15, centro[1]); t.receiveShadow = true; t.castShadow = true; escena.add(t);
  return { mesa, tapete: t };
}

export function crearMundo(hud, { fov = 32, niebla = [320, 760], luz = [-24, 46, 28], exposicion = 1.05 } = {}) {
  const canvas = document.getElementById("lienzo");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = exposicion;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;

  const escena = new THREE.Scene();
  escena.background = new THREE.Color(FONDO);
  escena.fog = new THREE.Fog(FONDO, niebla[0], niebla[1]);
  const pmrem = new THREE.PMREMGenerator(renderer);
  escena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; escena.environmentIntensity = 0.55; pmrem.dispose();
  escena.add(new THREE.HemisphereLight(0xdfe8ff, 0x3a2a1c, 0.35));
  const principal = new THREE.DirectionalLight(0xfff0dc, 2.6);
  principal.position.set(...luz); principal.target.position.set(2, 8, 0); principal.castShadow = true;
  principal.shadow.mapSize.setScalar(movil ? 1024 : 2048);
  Object.assign(principal.shadow.camera, { left: -55, right: 55, top: 50, bottom: -40, near: 5, far: 160 });
  principal.shadow.bias = -0.0005; principal.shadow.normalBias = 0.05; principal.shadow.radius = 5;
  escena.add(principal, principal.target);
  const contra = new THREE.DirectionalLight(0x8fb4ff, 0.9); contra.position.set(30, 22, 30); escena.add(contra);

  const TAN = Math.tan(THREE.MathUtils.degToRad(fov / 2));
  const camara = new THREE.PerspectiveCamera(fov, 1, 1, 1600);
  const cam = { pos: new THREE.Vector3(), obj: new THREE.Vector3(), dy: 0, mPos: new THREE.Vector3(0, 30, 80), mObj: new THREE.Vector3(), mDy: 0, primera: true };
  const m = { renderer, escena, camara, ancho: 1, alto: 1, vista: null, animaciones: new Set() };

  // vista: { o, d, w, h } o una función (vertical) => eso. Cabe w × h cm en el hueco libre de la interfaz.
  m.mirar = (vista, inmediato = false) => { m.vista = vista; m.encuadrar(); if (inmediato) cam.primera = true; if (m.centrarOrbita) m.centrarOrbita(); };
  m.encuadrar = () => {
    if (!m.vista) return;
    const { arriba, abajo } = hud.margenes();
    const libre = Math.max(120, m.alto - arriba - abajo);
    const v = typeof m.vista === "function" ? m.vista(m.ancho / libre < 1) : m.vista;
    const dist = Math.max((v.h * m.alto) / (2 * TAN * libre), (v.w * m.alto) / (2 * TAN * m.ancho));
    cam.mObj.fromArray(v.o);
    cam.mPos.fromArray(v.d).normalize().multiplyScalar(dist).add(cam.mObj);
    cam.mDy = (arriba - abajo) / 2;
  };
  hud.alCambiar = () => m.encuadrar();
  const ajustar = () => { m.ancho = window.innerWidth; m.alto = window.innerHeight; renderer.setSize(m.ancho, m.alto, false); camara.aspect = m.ancho / m.alto; m.encuadrar(); };
  window.addEventListener("resize", ajustar);
  window.addEventListener("orientationchange", () => setTimeout(ajustar, 250));
  ajustar();

  const _eY = new THREE.Vector3(0, 1, 0), raton = { x: 0, y: 0 }, _der = new THREE.Vector3(), _arr = new THREE.Vector3(), _v = new THREE.Vector3();
  // Órbita opcional: m.orbita = { yaw, pitch } (radianes máximos). Arrastrando en una zona vacía (sin coger nada), la cámara
  // gira alrededor de lo que mira, con el ratón o con el dedo. m.sinOrbita = true la congela (en arrastres propios del juego).
  m.orbita = null; m.sinOrbita = false; const orb = { yaw: 0, pitch: 0, vYaw: 0, vPitch: 0, x0: null, y0: null, movido: false };
  canvas.addEventListener("pointerdown", (e) => { if (!m.orbita || m.sinOrbita || (arrastre && arrastre.cogido)) return; orb.x0 = e.clientX; orb.y0 = e.clientY; orb.movido = false; });
  window.addEventListener("pointermove", (e) => {
    if (orb.x0 === null || !m.orbita || m.sinOrbita || (arrastre && arrastre.cogido)) return;
    const dx = e.clientX - orb.x0, dy = e.clientY - orb.y0; if (!orb.movido && Math.hypot(dx, dy) < 14) return;
    orb.movido = true; orb.x0 = e.clientX; orb.y0 = e.clientY;
    orb.vYaw = THREE.MathUtils.clamp(orb.vYaw - dx * 0.006, -m.orbita.yaw, m.orbita.yaw); orb.vPitch = THREE.MathUtils.clamp(orb.vPitch + dy * 0.004, -m.orbita.pitch, m.orbita.pitch);
  });
  window.addEventListener("pointerup", () => { orb.x0 = null; });
  m.centrarOrbita = () => { orb.vYaw = 0; orb.vPitch = 0; };
  window.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") { raton.x = (e.clientX / m.ancho) * 2 - 1; raton.y = (e.clientY / m.alto) * 2 - 1; } });

  m.aPantalla = (mundo) => { _v.copy(mundo).project(camara); return { x: (_v.x * 0.5 + 0.5) * m.ancho, y: (-_v.y * 0.5 + 0.5) * m.alto }; };
  m.pxPorCm = (mundo) => m.alto / (2 * TAN * camara.position.distanceTo(mundo));
  // Rectángulo en pantalla alrededor de un punto del mundo, para la diana.
  m.marco = (mundo, wCm, hCm, extra = {}) => { const p = m.aPantalla(mundo), e = m.pxPorCm(mundo); return { x: p.x, y: p.y, w: wCm * e + 16, h: hCm * e + 16, ...extra }; };

  // Animaciones: m.animar(segundos, (u) => …) devuelve una promesa. u va de 0 a 1.
  m.animar = (dur, fn) => new Promise((ok) => { const a = { t: 0, dur, fn, ok }; fn(0); m.animaciones.add(a); });
  // Lleva un objeto a una posición (y giro) describiendo un arco.
  m.llevar = (obj, pos, { quat = null, dur = 0.8, arco = 5, escala = null } = {}) => {
    const p0 = obj.position.clone(), q0 = obj.quaternion.clone(), s0 = obj.scale.x, p1 = pos.clone ? pos.clone() : new THREE.Vector3(...pos);
    return m.animar(dur, (u) => {
      const k = suave(u);
      obj.position.lerpVectors(p0, p1, k); obj.position.y += Math.sin(k * Math.PI) * arco;
      if (quat) obj.quaternion.slerpQuaternions(q0, quat, k);
      if (escala != null) obj.scale.setScalar(s0 + (escala - s0) * k);
      renderer.shadowMap.needsUpdate = true;
    });
  };

  // Toques: m.tocar(objetivos) espera a que se toque uno de [{ id, pos: Vector3 | () => Vector3, r (cm) }] y lo devuelve.
  let esperaToque = null, abajoEn = null;
  m.tocar = (objetivos) => new Promise((ok) => { esperaToque = { objetivos, ok }; });
  m.sinToque = () => { esperaToque = null; };
  canvas.addEventListener("pointerdown", (e) => { abajoEn = { x: e.clientX, y: e.clientY }; });
  canvas.addEventListener("pointerup", (e) => {
    if (!abajoEn || Math.hypot(e.clientX - abajoEn.x, e.clientY - abajoEn.y) > 14 || !esperaToque) { abajoEn = null; return; }
    abajoEn = null;
    let mejor = null, dMin = Infinity;
    for (const o of esperaToque.objetivos) {
      const w = typeof o.pos === "function" ? o.pos() : o.pos, p = m.aPantalla(w);
      const d = Math.hypot(p.x - e.clientX, p.y - e.clientY), radio = Math.max(o.min || 34, (o.r || 3) * m.pxPorCm(w));
      if (d < radio && d / radio < dMin) { dMin = d / radio; mejor = o; }
    }
    if (mejor) { const { ok } = esperaToque; esperaToque = null; ok(mejor); }
  });
  canvas.addEventListener("contextmenu", (e) => e.preventDefault());

  // Arrastres: m.arrastrar(objetivos, { plano, alMover }) espera a que se coja uno de [{ id, obj, r (cm) }] y se
  // suelte sobre el banco. Devuelve { id, obj, pos (punto del plano donde se suelta), desde (donde estaba) }.
  // Si se toca sin arrastrar, el objeto queda cogido y se suelta donde se toque después: en el móvil es más cómodo.
  let arrastre = null;
  const rayo = new THREE.Raycaster(), _ndc = new THREE.Vector2(), _plano = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), _pt = new THREE.Vector3();
  const sobreElBanco = (e, plano) => {
    const y = e.clientY - (e.pointerType === "touch" ? 34 : 0); // con el dedo, el objeto va un poco por encima para que se vea
    _ndc.set((e.clientX / m.ancho) * 2 - 1, -(y / m.alto) * 2 + 1); rayo.setFromCamera(_ndc, camara);
    _plano.constant = -plano; return rayo.ray.intersectPlane(_plano, _pt) ? _pt.clone() : null;
  };
  m.arrastrar = (objetivos, { plano = 0, alMover = null, alCoger = null, alto = 3.2 } = {}) => new Promise((ok) => { arrastre = { objetivos, ok, plano, alMover, alCoger, alto, cogido: null }; });
  m.sinArrastre = () => { if (arrastre && arrastre.cogido) arrastre.cogido.obj.position.copy(arrastre.desde); arrastre = null; };
  const mover = (e) => {
    const a = arrastre, p = sobreElBanco(e, a.plano); if (!p) return;
    a.cogido.obj.position.set(p.x, a.desde.y + a.alto, p.z); a.ultimo = p;
    if (a.alMover) a.alMover(p, a.cogido); renderer.shadowMap.needsUpdate = true;
  };
  canvas.addEventListener("pointerdown", (e) => {
    const a = arrastre; if (!a) return;
    if (a.cogido) { a.pegado = false; a.abajo = { x: e.clientX, y: e.clientY }; a.movido = true; mover(e); return; } // segundo toque: se suelta ahí
    let mejor = null, dMin = Infinity;
    for (const o of a.objetivos) {
      const w = o.obj.position, p = m.aPantalla(w), d = Math.hypot(p.x - e.clientX, p.y - e.clientY), radio = Math.max(o.min || 36, (o.r || 5) * m.pxPorCm(w));
      if (d < radio && d / radio < dMin) { dMin = d / radio; mejor = o; }
    }
    if (!mejor) return;
    a.cogido = mejor; a.desde = mejor.obj.position.clone(); a.abajo = { x: e.clientX, y: e.clientY }; a.movido = false; a.ultimo = null;
    mejor.obj.position.y += a.alto; renderer.shadowMap.needsUpdate = true;
    if (a.alCoger) a.alCoger(mejor);
    try { canvas.setPointerCapture(e.pointerId); } catch { /* sin captura */ }
  });
  canvas.addEventListener("pointermove", (e) => {
    const a = arrastre; if (!a || !a.cogido || !a.abajo) return;
    if (!a.movido && Math.hypot(e.clientX - a.abajo.x, e.clientY - a.abajo.y) < 12) return;
    a.movido = true; mover(e);
  });
  const soltar = () => {
    const a = arrastre; if (!a || !a.cogido || !a.abajo) return;
    a.abajo = null;
    if (!a.movido || !a.ultimo) { a.pegado = true; return; } // solo lo ha tocado: se queda cogido
    arrastre = null; a.ok({ id: a.cogido.id, obj: a.cogido.obj, pos: a.ultimo, desde: a.desde });
  };
  canvas.addEventListener("pointerup", soltar); canvas.addEventListener("pointercancel", soltar);

  const reloj = new THREE.Clock();
  m.alFotograma = () => {};
  m.empezar = () => {
    renderer.shadowMap.needsUpdate = true;
    renderer.setAnimationLoop(() => {
      const dt = Math.min(0.05, reloj.getDelta()), t = reloj.elapsedTime;
      for (const a of [...m.animaciones]) { a.t += dt; const u = Math.min(1, a.t / a.dur); a.fn(u); if (u >= 1) { m.animaciones.delete(a); a.ok(); } }
      if (cam.primera) { cam.pos.copy(cam.mPos); cam.obj.copy(cam.mObj); cam.dy = cam.mDy; cam.primera = false; }
      const k = 1 - Math.exp(-dt * 3.4);
      cam.pos.lerp(cam.mPos, k); cam.obj.lerp(cam.mObj, k); cam.dy += (cam.mDy - cam.dy) * k;
      orb.yaw += (orb.vYaw - orb.yaw) * 0.18; orb.pitch += (orb.vPitch - orb.pitch) * 0.18;
      camara.position.copy(cam.pos);
      if (orb.yaw || orb.pitch) { // girar la cámara alrededor del punto que mira
        _v.copy(cam.pos).sub(cam.obj).applyAxisAngle(_eY, orb.yaw); _der.crossVectors(_eY, _v).normalize(); _v.applyAxisAngle(_der, -orb.pitch); camara.position.copy(cam.obj).add(_v);
      }
      camara.lookAt(cam.obj);
      const d = cam.pos.distanceTo(cam.obj) * 0.012;
      _der.setFromMatrixColumn(camara.matrix, 0); _arr.setFromMatrixColumn(camara.matrix, 1);
      camara.position.addScaledVector(_der, (Math.sin(t * 0.5) * 0.6 + raton.x * 2.2) * d).addScaledVector(_arr, (Math.sin(t * 0.37) * 0.4 - raton.y * 1.4) * d);
      camara.lookAt(cam.obj);
      camara.setViewOffset(m.ancho, m.alto, 0, -cam.dy, m.ancho, m.alto);
      camara.updateMatrixWorld(); // la diana se proyecta antes de pintar: necesita ya la matriz de este fotograma
      m.alFotograma(dt, t);
      renderer.render(escena, camara);
    });
  };
  return m;
}
