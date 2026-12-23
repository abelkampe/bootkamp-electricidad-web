// Interfaz común de los minijuegos: barra, tarjeta de instrucciones, opciones, diana, bravo, confeti y final.
// Cada juego llama a crearHUD() y usa lo que devuelve; así todos se ven y se comportan igual.
import { despertar, ponerSonido, sonidos } from "./sonido.js?v=f393f37-2612232033";
export { sonidos, despertar };

export const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
export const barajar = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

const ESTRELLA = '<path d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.2 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8z"/>';
const COLORES = ["#edcd45", "#5cc7ac", "#e7566d", "#2a6fdb", "#ffffff", "#8fd61e"];

// Estrellas guardadas de cada juego (las enseña la portada).
export function estrellasGuardadas(id) { try { return +localStorage.getItem("bke:" + id) || 0; } catch { return 0; } }
function guardarEstrellas(id, n) { try { if (n > estrellasGuardadas(id)) localStorage.setItem("bke:" + id, n); } catch { /* sin almacenamiento */ } }

export function crearHUD({ id, nombre, leccion = "Día 1 · Lección 1 · Seguridad", inicio = "../../../" }) {
  document.body.insertAdjacentHTML("beforeend", `
    <div class="vineta"></div>
    <div class="alarma" id="alarma"></div>
    <header class="barra">
      <a href="${inicio}" aria-label="Volver a los minijuegos"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></a>
      <div class="marca"><b>${nombre}</b><span>${leccion}</span></div>
      <ol class="progreso" id="progreso"></ol>
      <button class="sonido" id="btnSonido" aria-label="Quitar el sonido" aria-pressed="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" stroke="none"/><path class="ondas" d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/><path class="tachado" d="M17 9l5 6M22 9l-5 6"/></svg></button>
    </header>
    <section class="tarjeta oculta" id="tarjeta" aria-live="polite"><p class="paso" id="pasoNum"></p><h1 id="pasoTitulo"></h1><p class="texto" id="pasoTexto"></p><p class="pista" id="pista" role="status"></p></section>
    <div class="diana" id="diana" hidden><span></span></div>
    <div class="globo" id="globo" hidden></div>
    <div class="pildora" id="pildora" hidden></div>
    <div class="toca" id="toca" hidden>Toca para continuar ›</div>
    <div class="opciones" id="opciones" hidden></div>
    <div class="bravo" id="bravo" hidden><strong></strong><em></em></div>
    <section class="final" id="final" hidden><div class="final-caja"><div class="estrellas" id="estrellas"></div><h2></h2><p class="remate"></p><dl class="datos"><div><dt>Tiempo</dt><dd id="datoTiempo"></dd></div><div><dt>Fallos</dt><dd id="datoFallos"></dd></div></dl><div id="finalBotones"></div></div></section>
    <div class="carga" id="carga"><div class="carga-aro"></div><p>Preparando el banco de trabajo…</p></div>
    <canvas class="confeti" id="confeti"></canvas>`);
  const $ = (x) => document.getElementById(x);
  const hud = { id, fallos: 0, inicio: 0, alCambiar: () => {} };
  let relojPista = 0;

  window.addEventListener("pointerdown", () => { despertar(); if (!hud.inicio) hud.inicio = performance.now(); }, true);
  $("btnSonido").addEventListener("click", (e) => {
    const b = e.currentTarget, si = b.getAttribute("aria-pressed") !== "true";
    b.setAttribute("aria-pressed", String(si)); b.setAttribute("aria-label", si ? "Quitar el sonido" : "Poner el sonido");
    ponerSonido(si);
  });

  hud.lista = () => requestAnimationFrame(() => requestAnimationFrame(() => $("carga").classList.add("fuera")));
  hud.reiniciar = () => { hud.fallos = 0; hud.inicio = 0; };

  hud.paso = (etiqueta, titulo, html) => {
    $("pasoNum").textContent = etiqueta || ""; $("pasoTitulo").textContent = titulo; $("pasoTexto").innerHTML = html;
    hud.sinPista(); $("tarjeta").classList.remove("oculta"); hud.alCambiar();
  };
  hud.ocultarTarjeta = () => { $("tarjeta").classList.add("oculta"); hud.alCambiar(); };
  hud.progreso = (total, actual) => { $("progreso").innerHTML = Array.from({ length: total }, (_, n) => `<li class="${n < actual ? "hecho" : n === actual ? "actual" : ""}"></li>`).join(""); };

  // Pista bajo la instrucción. La de fallo se queda hasta que el jugador vuelve a tocar (o cambia el paso):
  // así da tiempo a leerla. La de acierto se va sola.
  let pistaDesde = 0, pistaFija = false;
  hud.pista = (texto, fallo = true, ms = 4200) => {
    const el = $("pista"); el.textContent = texto; el.classList.add("visible"); el.classList.toggle("buena", !fallo);
    clearTimeout(relojPista); pistaFija = fallo; pistaDesde = performance.now();
    relojPista = setTimeout(hud.sinPista, fallo ? 20000 : ms);
    if (fallo) { hud.fallos++; sonidos.error(); }
    requestAnimationFrame(() => hud.alCambiar());
  };
  hud.sinPista = () => { $("pista").classList.remove("visible"); clearTimeout(relojPista); pistaFija = false; };
  window.addEventListener("pointerdown", () => { if (pistaFija && performance.now() - pistaDesde > 1500) hud.sinPista(); }, true);

  // Una explicación para leer con calma: se queda en la tarjeta, con «Toca para continuar» en el centro,
  // hasta que el jugador toca la pantalla.
  hud.leer = (texto) => new Promise((ok) => {
    hud.pista(texto, false, 600000); $("toca").hidden = false;
    const desde = performance.now();
    const toque = () => { if (performance.now() - desde < 500) return; window.removeEventListener("pointerup", toque, true); $("toca").hidden = true; hud.sinPista(); sonidos.carta(); ok(); };
    window.addEventListener("pointerup", toque, true);
  });

  // Opciones abajo. Devuelve una promesa con la opción elegida; si `valida` devuelve false, la marca mal y sigue esperando.
  // Con una sola opción que no decide nada («Continuar», «Entendido»…), el botón va destacado y tocar la
  // escena vale lo mismo que pulsarlo (`conToque`): en pantallas grandes el botón queda lejos de donde se mira.
  let quitarToque = () => {};
  hud.opciones = (lista, { titulo = "", columnas = lista.length > 3 ? 2 : lista.length, valida = null, conToque = lista.length === 1 && !valida } = {}) => new Promise((resolver) => {
    const c = $("opciones"); quitarToque();
    c.innerHTML = titulo ? `<p>${titulo}</p>` : "";
    c.classList.toggle("auto", columnas === "auto");
    c.style.gridTemplateColumns = columnas === "auto" ? "" : `repeat(${columnas}, 1fr)`;
    for (const op of lista) {
      const b = document.createElement("button");
      b.innerHTML = op.t; b.disabled = !!op.hecha; if (op.clase) b.classList.add(op.clase);
      if (lista.length === 1 && !valida) b.classList.add("seguir");
      b.addEventListener("click", async () => {
        if (c.dataset.bloqueo) return;
        if (valida) {
          c.dataset.bloqueo = "1";
          const ok = await valida(op, b);
          delete c.dataset.bloqueo;
          if (!ok) { b.classList.remove("mal"); void b.offsetWidth; b.classList.add("mal"); return; }
        }
        quitarToque(); b.classList.add("bien"); resolver(op);
      });
      c.append(b);
    }
    const lienzo = document.getElementById("lienzo");
    if (conToque && lienzo) {
      const desde = performance.now(); let abajo = null;
      const baja = (e) => { abajo = { x: e.clientX, y: e.clientY }; };
      const sube = (e) => { if (abajo && performance.now() - desde > 450 && Math.hypot(e.clientX - abajo.x, e.clientY - abajo.y) < 14) { sonidos.carta(); c.querySelector("button").click(); } abajo = null; };
      lienzo.addEventListener("pointerdown", baja); lienzo.addEventListener("pointerup", sube);
      quitarToque = () => { lienzo.removeEventListener("pointerdown", baja); lienzo.removeEventListener("pointerup", sube); quitarToque = () => {}; };
    }
    c.hidden = false; hud.alCambiar();
  });
  hud.sinOpciones = () => { quitarToque(); $("opciones").hidden = true; hud.alCambiar(); };

  hud.diana = (r) => {
    const el = $("diana");
    if (!r) { el.hidden = true; return; }
    el.hidden = false; el.classList.toggle("redonda", !!r.redonda);
    el.style.width = r.w + "px"; el.style.height = r.h + "px";
    el.style.transform = `translate(${r.x - r.w / 2}px, ${r.y - r.h / 2}px)`;
    const s = el.firstElementChild; if (s.textContent !== (r.texto || "")) s.textContent = r.texto || "";
  };
  hud.globo = (r) => {
    const el = $("globo");
    if (!r) { el.hidden = true; return; }
    el.hidden = false; el.className = "globo " + (r.clase || "");
    el.innerHTML = `<small>${r.rotulo || ""}</small>${r.texto}`;
    el.style.transform = `translate(${r.x}px, ${r.y}px) translate(-50%, ${r.debajo ? "35%" : "-130%"})`;
  };
  hud.pildora = (texto, roja = false) => {
    const el = $("pildora");
    if (!texto) { el.hidden = true; return; }
    el.hidden = false; el.textContent = texto; el.classList.toggle("roja", roja);
  };
  hud.alarma = () => { const a = $("alarma"); a.classList.remove("suena"); void a.offsetWidth; a.classList.add("suena"); sonidos.alarma(); };

  hud.bravo = async (titulo, texto, confeti = 70) => {
    const b = $("bravo"); hud.diana(null);
    b.children[0].textContent = titulo; b.children[1].textContent = texto;
    b.classList.remove("sale"); b.hidden = false;
    sonidos.bravo(); hud.confeti(confeti);
    await esperar(1350); b.classList.add("sale"); await esperar(300); b.hidden = true;
  };

  // Pantalla final. `botones`: [{ t, accion | href, sec }]
  hud.final = ({ titulo = "¡Superado!", remate = "", botones = [] }) => {
    hud.ocultarTarjeta(); hud.sinOpciones(); hud.diana(null); hud.globo(null); hud.pildora(null);
    const seg = Math.round((performance.now() - (hud.inicio || performance.now())) / 1000);
    const n = hud.fallos === 0 ? 3 : hud.fallos <= 2 ? 2 : 1;
    guardarEstrellas(hud.id, n);
    const f = $("final");
    f.querySelector("h2").textContent = titulo; f.querySelector(".remate").textContent = remate;
    $("datoTiempo").textContent = seg >= 60 ? `${Math.floor(seg / 60)} min ${seg % 60} s` : `${seg} s`;
    $("datoFallos").textContent = String(hud.fallos);
    $("estrellas").innerHTML = [0, 1, 2].map((i) => `<svg viewBox="0 0 24 24" class="${i < n ? "ganada" : ""}">${ESTRELLA}</svg>`).join("");
    const caja = $("finalBotones"); caja.innerHTML = "";
    for (const bt of [...botones, { t: "Volver a los minijuegos", href: inicio, sec: true }]) {
      const el = document.createElement(bt.href ? "a" : "button");
      el.className = "boton" + (bt.sec ? " sec" : ""); el.textContent = bt.t;
      if (bt.href) el.href = bt.href; else el.addEventListener("click", () => { f.hidden = true; bt.accion(); });
      caja.append(el);
    }
    setTimeout(() => { f.hidden = false; sonidos.final(); hud.confeti(160); }, 500);
    return n;
  };

  // Lo que tapan la tarjeta (arriba) y las opciones o la píldora (abajo), para que la cámara encuadre en el hueco.
  hud.margenes = () => {
    const alto = window.innerHeight;
    const arriba = $("tarjeta").classList.contains("oculta") ? 50 : $("tarjeta").getBoundingClientRect().bottom + 6;
    const o = $("opciones"), p = $("pildora");
    const abajo = !o.hidden ? alto - o.getBoundingClientRect().top + 8 : !p.hidden ? alto - p.getBoundingClientRect().top + 8 : 12;
    return { arriba, abajo };
  };

  // Confeti
  const piezas = []; let animando = false;
  hud.confeti = (n) => {
    const cv = $("confeti"), W = window.innerWidth, H = window.innerHeight;
    cv.width = W; cv.height = H;
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2, v = 380 + Math.random() * 520;
      piezas.push({ x: W / 2 + (Math.random() - 0.5) * 80, y: H * 0.5, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: Math.random() * 6.28, vg: (Math.random() - 0.5) * 14, t: 0, vida: 1.5 + Math.random() * 0.8, w: 7 + Math.random() * 7, h: 4 + Math.random() * 5, c: COLORES[i % COLORES.length] });
    }
    if (animando) return;
    animando = true; let antes = performance.now();
    const paso = (ahora) => {
      const dt = Math.min(0.05, (ahora - antes) / 1000); antes = ahora;
      const c = cv.getContext("2d"); c.clearRect(0, 0, cv.width, cv.height);
      for (let i = piezas.length - 1; i >= 0; i--) {
        const p = piezas[i];
        p.t += dt; p.vy += 1100 * dt; p.vx *= 1 - dt * 0.9; p.x += p.vx * dt; p.y += p.vy * dt; p.g += p.vg * dt;
        if (p.t > p.vida || p.y > cv.height + 30) { piezas.splice(i, 1); continue; }
        c.save(); c.translate(p.x, p.y); c.rotate(p.g); c.globalAlpha = Math.min(1, (p.vida - p.t) * 2.5);
        c.fillStyle = p.c; const k = Math.cos(p.t * 9); c.fillRect(-p.w / 2, -p.h / 2 * k, p.w, p.h * k); c.restore();
      }
      if (piezas.length) requestAnimationFrame(paso); else animando = false;
    };
    requestAnimationFrame(paso);
  };

  return hud;
}
