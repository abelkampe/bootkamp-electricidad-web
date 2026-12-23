// Quien graba, visto en la pantalla de su móvil. Una segunda cámara, puesta en la línea del móvil, pinta la escena en
// una textura: sale la mesa y, de cintura para arriba, el electricista de «Salidas Kämpe» (avatar de Microsoft
// Rocketbox, licencia MIT: ver assets/personajes/CREDITOS.txt). Solo lo ve esa cámara (capa 1), porque en la vista
// principal esa persona eres tú. Mismo montaje que en «Tu paso 0» (dia01/l1/paso0), aquí para reutilizar.
import { THREE } from "./banco.js?v=f393f37-2612232033";
import { FBXLoader } from "three/addons/loaders/FBXLoader.js";

const RAIZ = new URL("../assets/", import.meta.url).href;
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

// crearPersona(m, { pos: [x, z] donde está de pie, movil: () => Vector3 (dónde está el móvil), gafas: Object3D, manos: [dx, y, dz] })
// Devuelve { textura, alFotograma(dt, ocultar), gafas(si) }. `ocultar` es lo que no debe salir en el visor (el propio móvil).
export function crearPersona(m, { pos, movil, gafas = null, manos = [15, 8.5, -18], ancho = 380, alto = 740 }) {
  const { escena } = m, V = (x, y, z) => new THREE.Vector3(x, y, z);
  const persona = new THREE.Group(); persona.position.set(pos[0], -100, pos[1]); persona.rotation.y = Math.PI; escena.add(persona);
  let mezclador = null, cabeza = null, conGafas = false; const brazos = [];
  if (gafas) {
    escena.add(gafas); gafas.visible = false;
    gafas.traverse((o) => { o.layers.set(1); o.castShadow = false; if (o.isMesh) o.material = o.material.transparent ? new THREE.MeshPhysicalMaterial({ color: 0xbfe6ff, roughness: 0.05, transparent: true, opacity: 0.5, clearcoat: 1, side: THREE.DoubleSide }) : new THREE.MeshStandardMaterial({ color: 0xf08a24, roughness: 0.5 }); });
  }
  (async () => {
    try {
      const gestor = new THREE.LoadingManager();
      const PIXEL = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";
      // El FBX pide texturas .tga: se sirven en JPG con el mismo nombre; los mapas especulares no hacen falta.
      gestor.setURLModifier((url) => (/_specular\.tga$/i.test(url) ? PIXEL : url.replace(/\.tga$/i, ".jpg")));
      gestor.addHandler(/\.tga$/i, new THREE.TextureLoader(gestor));
      const fbx = await new FBXLoader(gestor).loadAsync(RAIZ + "personajes/electricista/electricista.fbx");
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
      const clip = THREE.AnimationClip.parse(await (await fetch(RAIZ + "anim/m_idle_neutral_01.json")).json());
      const nombres = new Set(); fbx.traverse((o) => nombres.add(o.name));
      mezclador = new THREE.AnimationMixer(fbx);
      mezclador.clipAction(new THREE.AnimationClip(clip.name, clip.duration, clip.tracks.filter((t) => nombres.has(t.name.split(".")[0])))).play();
    } catch (e) { console.warn("Sin persona en el visor:", e); }
  })();
  const visor = new THREE.WebGLRenderTarget(ancho, alto);
  // La cámara mira desde el lado del móvil, pero desde más atrás de lo que está: así caben la mesa y la persona de cintura para arriba.
  const cam = new THREE.PerspectiveCamera(50, ancho / alto, 1, 900); cam.layers.enable(1);
  const _cab = new THREE.Vector3(), pecho = V(pos[0], 31, pos[1]);
  return {
    persona, textura: visor.texture,
    gafas: (si) => { conGafas = si; },
    alFotograma(dt, ocultar = []) {
      if (mezclador) mezclador.update(dt);
      for (const b of brazos) {   // las manos, apoyadas en la mesa
        if (!b[4]) { b[0].updateWorldMatrix(true, false); b[4] = _cab.setFromMatrixPosition(b[0].matrixWorld).x > persona.position.x ? 1 : -1; }
        apoyarMano(b, V(persona.position.x + b[4] * manos[0], manos[1], persona.position.z + manos[2]));
      }
      if (gafas) { gafas.visible = conGafas && !!cabeza; if (cabeza) { cabeza.getWorldPosition(_cab); gafas.position.set(_cab.x, _cab.y + 5.6, _cab.z - 12.5); } }
      const p = movil(); cam.position.copy(pecho).add(p.sub(pecho).normalize().multiplyScalar(125)); cam.lookAt(pecho);
      const vistos = ocultar.map((o) => o.visible); ocultar.forEach((o) => { o.visible = false; });
      m.renderer.setRenderTarget(visor); m.renderer.render(escena, cam); m.renderer.setRenderTarget(null);
      ocultar.forEach((o, i) => { o.visible = vistos[i]; });
    },
  };
}

// ---------- El operario que sujeta una herramienta ----------
// crearOperario(m, { modelo, pos: [x, z], giro, suelo }) carga un avatar (por defecto, «climatizacion»: manga larga y sin
// guantes) de pie en pos, mirando hacia giro (radianes; 0 = hacia +X). Devuelve { persona, listo, agarrar, apoyar, soltar,
// alFotograma }. Cada fotograma, después de la animación de reposo, coloca las manos donde se les ha pedido:
//   agarrar(lado, { centro, eje, dedos }): la mano rodea un mango. centro: el centro del mango; eje: su dirección (el índice
//     queda del lado al que apunta eje); dedos: hacia dónde salen los dedos antes de cerrarse. Todo en el mundo; puede ser
//     una función, para que la mano siga a la herramienta.
//   apoyar(lado, destino): la mano, plana sobre la mesa.
const _ax = new THREE.Vector3(), _rq = new THREE.Quaternion();
function girarEnMundo(hueso, eje, angulo) {
  _rq.setFromAxisAngle(eje, angulo); hueso.getWorldQuaternion(_wq).premultiply(_rq); hueso.parent.getWorldQuaternion(_pq).invert();
  hueso.quaternion.copy(_pq.multiply(_wq)); hueso.updateMatrixWorld(true);
}
const posMundo = (h) => new THREE.Vector3().setFromMatrixPosition(h.matrixWorld);
function brazoA(b, destino, lado, polo0) {
  const [hombro, codo, muneca] = b; hombro.updateWorldMatrix(true, true);
  const S = posMundo(hombro), E0 = posMundo(codo), H0 = posMundo(muneca);
  const l1 = S.distanceTo(E0), l2 = E0.distanceTo(H0), hacia = destino.clone().sub(S), d = Math.min(hacia.length(), l1 + l2 - 0.3); hacia.normalize();
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const polo = polo0.clone(); polo.addScaledVector(hacia, -polo.dot(hacia)).normalize();
  const E = S.clone().addScaledVector(hacia, a).addScaledVector(polo, h);
  apuntar(hombro, codo, E.clone().sub(S)); apuntar(codo, muneca, S.clone().addScaledVector(hacia, d).sub(E));
}
function cerrarMano(m, palma, eje, dedos, cierre) {
  // palma: de la palma hacia el centro del mango; dedos: hacia dónde salen los dedos antes de cerrarse.
  // La palma de verdad se mide en la propia pose (en reposo, los dedos ya están un poco doblados hacia la palma): así vale
  // para las dos manos sin depender de cómo esté orientado cada hueso.
  const { muneca, base, cadenas, pulgar } = m;
  apuntar(muneca, base[2], dedos);
  muneca.updateWorldMatrix(true, true);
  const medio = cadenas[1], p0 = posMundo(medio[0]), p1 = posMundo(medio[1]), p2 = posMundo(medio[2]);
  const d1 = p1.clone().sub(p0), d2 = p2.clone().sub(p1); const pn = d2.clone().addScaledVector(d1, -d2.dot(d1) / d1.lengthSq());
  if (pn.lengthSq() > 1e-6) {
    pn.addScaledVector(dedos, -pn.dot(dedos)).normalize();
    const quiero = palma.clone().addScaledVector(dedos, -palma.dot(dedos)).normalize();
    _rq.setFromUnitVectors(pn, quiero); muneca.getWorldQuaternion(_wq).premultiply(_rq); muneca.parent.getWorldQuaternion(_pq).invert(); muneca.quaternion.copy(_pq.multiply(_wq)); muneca.updateMatrixWorld(true);
  }
  // cerrar: girar alrededor de dedos × palma lleva las puntas hacia la palma. Nudillo 60°, segunda falange 75°, la punta 40°
  const lat = new THREE.Vector3().crossVectors(dedos, palma).normalize();
  const ANG = [1.05 * cierre, 1.3 * cierre, 0.7 * cierre];
  for (const c of cadenas) c.forEach((h, k) => girarEnMundo(h, lat, ANG[k]));
  // el pulgar rodea el mango por el otro lado de los dedos: hacia delante, hacia la palma y un poco hacia el meñique
  if (pulgar.length) {
    const indice = posMundo(base[1]).sub(posMundo(base[4])).normalize();
    apuntar(pulgar[0], pulgar[1], dedos.clone().multiplyScalar(0.75).addScaledVector(palma, 0.5).addScaledVector(indice, 0.15).normalize());
    apuntar(pulgar[1], pulgar[2], dedos.clone().multiplyScalar(0.55).addScaledVector(palma, 0.9).addScaledVector(indice, -0.2).normalize());
  }
}
export function crearOperario(m, { modelo = "climatizacion", pos = [0, 0], giro = 0, suelo = -92, gafas = null } = {}) {
  const persona = new THREE.Group(); persona.position.set(pos[0], suelo, pos[1]); persona.rotation.y = Math.PI / 2 - giro; m.escena.add(persona);
  const manos = { R: null, L: null }, pedidos = { R: null, L: null };
  let mezclador = null, cabeza = null;
  if (gafas) { m.escena.add(gafas); gafas.visible = false; gafas.traverse((o) => { o.castShadow = false; if (o.isMesh) o.material = o.material.transparent ? new THREE.MeshPhysicalMaterial({ color: 0xbfe6ff, roughness: 0.05, transparent: true, opacity: 0.45, clearcoat: 1, side: THREE.DoubleSide }) : new THREE.MeshStandardMaterial({ color: 0xf08a24, roughness: 0.5 }); }); }
  const listo = (async () => {
    const gestor = new THREE.LoadingManager();
    const PIXEL = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";
    gestor.setURLModifier((url) => (/_specular\.tga$/i.test(url) ? PIXEL : url.replace(/\.tga$/i, ".jpg")));
    gestor.addHandler(/\.tga$/i, new THREE.TextureLoader(gestor));
    const fbx = await new FBXLoader(gestor).loadAsync(RAIZ + `personajes/${modelo}/${modelo}.fbx`);
    fbx.traverse((o) => {
      if (!o.isMesh) return;
      const pasar = (v) => { const n = new THREE.MeshStandardMaterial({ name: v.name, map: v.map || null, normalMap: v.normalMap || null, roughness: /head/i.test(v.name) ? 0.6 : 0.85 }); v.dispose(); return n; };
      o.material = Array.isArray(o.material) ? o.material.map(pasar) : pasar(o.material);
      o.frustumCulled = false; o.castShadow = true;
    });
    const caja3 = new THREE.Box3().setFromObject(fbx), k = 178 / (caja3.max.y - caja3.min.y);
    fbx.scale.multiplyScalar(k); fbx.position.y -= caja3.min.y * k; persona.add(fbx);
    const hueso = (re) => { let r = null; fbx.traverse((o) => { if (!r && o.isBone && re.test(o.name)) r = o; }); return r; };
    cabeza = hueso(/Head$/); if (gafas) gafas.visible = persona.visible;
    for (const L of ["L", "R"]) {
      const f = (n) => hueso(new RegExp(`${L}.?${n}$`)); // el FBX trae «Bip01 R Hand» o «Bip01_R_Hand»
      manos[L] = { brazo: [f("UpperArm"), f("Forearm"), f("Hand")], muneca: f("Hand"), base: [0, 1, 2, 3, 4].map((d) => f(`Finger${d}`)),
        cadenas: [1, 2, 3, 4].map((d) => [f(`Finger${d}`), f(`Finger${d}1`), f(`Finger${d}2`)]), pulgar: [f("Finger0"), f("Finger01"), f("Finger02")], lado: L === "R" ? 1 : -1 };
    }
    const clip = THREE.AnimationClip.parse(await (await fetch(RAIZ + "anim/m_idle_neutral_01.json")).json());
    const nombres = new Set(); fbx.traverse((o) => nombres.add(o.name));
    mezclador = new THREE.AnimationMixer(fbx);
    mezclador.clipAction(new THREE.AnimationClip(clip.name, clip.duration, clip.tracks.filter((t) => nombres.has(t.name.split(".")[0])))).play();
    return true;
  })().catch((e) => { console.warn("Sin operario:", e); return false; });
  const valor = (v) => (typeof v === "function" ? v() : v);
  // el codo cae hacia abajo y hacia fuera del cuerpo (lado: +1 derecha)
  const poloDe = (L) => new THREE.Vector3(0, -1, 0).add(new THREE.Vector3(0, 0, 1).applyQuaternion(persona.quaternion).multiplyScalar(L === "R" ? 0.45 : -0.45));
  return {
    persona, listo, manos, pedidos,
    agarrar: (L, p) => { pedidos[L] = { tipo: "agarrar", ...p }; },
    apoyar: (L, destino) => { pedidos[L] = { tipo: "apoyar", destino }; },
    soltar: (L) => { pedidos[L] = null; },
    alFotograma(dt) {
      if (!mezclador) return;
      mezclador.update(dt);
      if (gafas && cabeza) { // las gafas, a la altura de los ojos y mirando hacia donde mira la persona
        const c = posMundo(cabeza.updateWorldMatrix(true, false) || cabeza), adelante = new THREE.Vector3(0, 0, 1).applyQuaternion(persona.quaternion);
        gafas.position.copy(c).add(new THREE.Vector3(0, 5.6, 0)).addScaledVector(adelante, 12.5); gafas.rotation.y = persona.rotation.y - Math.PI; gafas.visible = persona.visible;
      }
      for (const L of ["R", "L"]) {
        const p = pedidos[L], h = manos[L]; if (!p || !h) continue;
        if (p.tipo === "agarrar") {
          const centro = valor(p.centro), eje = valor(p.eje).clone().normalize(), dedos = valor(p.dedos).clone().normalize();
          dedos.addScaledVector(eje, -dedos.dot(eje)).normalize();
          // la palma mira al mango: en la mano derecha, con el índice hacia «eje» y los dedos hacia «dedos», la palma
          // queda a un lado; en la izquierda, al otro
          const palma = new THREE.Vector3().crossVectors(dedos, eje).normalize().multiplyScalar(L === "R" ? -1 : 1);
          const radio = p.radio ?? 1.7;
          // la muñeca: apoyada al lado del mango (la palma contra él) y por detrás, para que los nudillos queden delante
          const muneca = centro.clone().addScaledVector(palma, -(radio + 1.3)).addScaledVector(dedos, -(p.atras ?? 5.8)).addScaledVector(eje, -(p.bajo ?? 0.4));
          brazoA(h.brazo, muneca, L, poloDe(L));
          cerrarMano(h, palma, eje, dedos, p.cierre ?? 1);
        } else {
          brazoA(h.brazo, valor(p.destino), L, poloDe(L));
        }
      }
    },
  };
}
