// «Las cinco reglas, en una hoja» · infografía interactiva del día 1, lección 1.
// Un cuadro que cambia regla a regla, el camino de vuelta, «probar, medir, probar» y un minitest de tres preguntas.
const REGLAS = [
  { t: "Desconectar", que: "Separa la parte en la que vas a trabajar de <b>todas</b> sus fuentes de alimentación. Desconectar no es «apagar algo»: es asegurarte de que a tu zona no le llega energía por ningún lado.",
    obra: "Ojo con las placas solares, un grupo electrógeno o una batería. Lo que guarda energía, como los condensadores, se descarga.", taller: "Bajas la maneta del magnetotérmico del kit y dices qué cortas y que no hay otra fuente." },
  { t: "Prevenir cualquier posible realimentación", que: "Que nadie ni nada lo vuelva a conectar mientras trabajas. Bloqueo mecánico y señalización.",
    obra: "Bloqueador con candado, cuya llave llevas tú, y tarjeta de «no conectar». <b>El que bloquea es el que desbloquea.</b>", taller: "Lo representas con una brida en la maneta y una tarjeta hecha por ti, con tu nombre, la fecha y la hora." },
  { t: "Verificar la ausencia de tensión", que: "En todos los conductores activos y lo más cerca posible de donde vas a trabajar. No en el cuadro: allí donde vas a meter las manos.",
    obra: "Con un comprobador de ausencia de tensión bipolar, y siempre: probar, medir, probar.", taller: "Con el multímetro apagado, solo el gesto sobre los puntos F, N y PE del folio. A medir de verdad se aprende el día 3." },
  { t: "Poner a tierra y en cortocircuito", que: "Une los conductores entre sí y con la tierra con un equipo preparado para eso. Nunca se improvisa con un trozo de cable.",
    obra: "Siempre en alta tensión. En baja tensión, cuando la instalación puede ponerse en tensión por accidente.", taller: "No aplica: tu material no está conectado a nada. Dilo en voz alta: un profesional no se salta una regla, comprueba si aplica." },
  { t: "Proteger y señalizar", que: "Protege frente a los elementos próximos en tensión y delimita y señaliza la zona de trabajo.",
    obra: "Lo que sigue con tensión cerca se tapa con pantallas, fundas o capuchones aislantes.", taller: "Delimitas con cinta un rectángulo alrededor del cuadro y dices qué taparías." },
];
const VUELTA = [
  "Recoge las herramientas y que salga de la zona quien no haga falta.", "Quita las protecciones y la señalización de la zona.",
  "Quita la puesta a tierra y en cortocircuito, si la había.", "Desbloquea el aparato de corte y quita su tarjeta.", "Lo último de todo: conecta.",
];
const TEST = [
  { p: "Has bajado el magnetotérmico del baño. ¿Ya puedes trabajar?", r: ["Sí, si la luz se ha apagado", "No: falta bloquear, verificar, valorar la tierra y señalizar", "Sí, si avisas al cliente"], ok: 1, porque: "Desconectar es solo la primera de cinco. Que la luz se apague no demuestra que no haya tensión donde vas a trabajar." },
  { p: "¿Sirve el destornillador buscapolos para verificar la ausencia de tensión?", r: ["Sí, si no se enciende", "No: que no se encienda no demuestra que no haya tensión", "Solo en viviendas"], ok: 1, porque: "Para verificar se usa un comprobador de ausencia de tensión bipolar." },
  { p: "Al reponer la tensión, ¿desde cuándo se considera la instalación en tensión?", r: ["Desde que conectas", "Desde que retiras la primera medida de seguridad", "Desde que quitas el candado"], ok: 1, porque: "Aunque todavía no hayas conectado. A partir de ahí ya no se trabaja en ella." },
];

const $ = (id) => document.getElementById(id);
const escena = $("escena");
// módulos del cuadro: el último es el circuito que se corta
$("modulos").innerHTML = [0, 1, 2, 3, 4, 5, 6].map((i) => {
  const w = i < 2 ? 34 : 17, x = 38 + (i < 2 ? i * 36 : 72 + (i - 2) * 18.5);
  return `<rect x="${x}" y="56" width="${w}" height="54" rx="2.5" fill="#e3e5e7"/><rect class="maneta${i === 6 ? " corte" : ""}" x="${x + w / 2 - (i < 2 ? 9 : 5)}" y="70" width="${i < 2 ? 18 : 10}" height="11" rx="2" fill="#1d2c4a"/>`;
}).join("");

// ---------- Pantallas: una cosa cada vez, sin tener que bajar por la página ----------
let pantalla = "reglas", n = 0; // n: reglas aplicadas (en «reglas») o pasos de vuelta dados (en «vuelta»)
function ir(p) {
  if (p !== pantalla && (p === "reglas" || p === "vuelta")) n = 0;
  pantalla = p;
  $("p-escena").hidden = !(p === "reglas" || p === "vuelta"); $("p-pmp").hidden = p !== "pmp"; $("p-test").hidden = p !== "test";
  document.querySelectorAll("#pestanas button").forEach((b) => b.classList.toggle("activa", b.dataset.p === p));
  if (p === "reglas" || p === "vuelta") pintar();
  if (p === "test") pintarTest();
  window.scrollTo(0, 0);
}
$("pestanas").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) ir(b.dataset.p); });
document.addEventListener("click", (e) => { const b = e.target.closest("[data-ir]"); if (b) ir(b.dataset.ir); });

function pintar() {
  const quitar = pantalla === "reglas";
  const aplicadas = quitar ? n : [5, 5, 2, 2, 1, 0][n]; // la vuelta: recoger → protecciones → tierra → bloqueo → conectar
  escena.setAttribute("class", "n" + aplicadas);
  $("estado").textContent = quitar ? (n === 5 ? "Sin tensión" : n === 0 ? "Con tensión" : "Aún no es segura") : n <= 1 ? "Sin tensión" : n === 5 ? "Con tensión" : "Se considera en tensión";
  $("estado").classList.toggle("sin", quitar ? n === 5 : n <= 1);
  $("pasos").innerHTML = [1, 2, 3, 4, 5].map((i) => `<li><button class="${i < n ? "hecho" : i === n ? "actual" : ""}" data-n="${i}" aria-label="Paso ${i}">${i}</button></li>`).join("");
  const f = $("ficha");
  const nav = `<div class="nav"><button class="boton sec" id="atras">Atrás</button><button class="boton" id="sig">${n === 5 ? (quitar ? "La vuelta" : "Seguir") : n === 0 ? "Empezar" : "Siguiente"}</button></div>`;
  if (quitar) {
    if (n === 0) f.innerHTML = `<p class="num">Antes de tocar nada</p><h2>Cinco reglas, en orden</h2><p>No son una lista para elegir: son un proceso. Hasta que no completas las cinco, la instalación <b>no se considera sin tensión</b>.</p>${nav}`;
    else { const r = REGLAS[n - 1]; f.innerHTML = `<p class="num">Regla ${n} de 5</p><h2>${r.t}</h2><p>${r.que}</p><dl><div><dt>En obra</dt><dd>${r.obra}</dd></div><div><dt>En tu taller de casa</dt><dd>${r.taller}</dd></div></dl>${nav}`; }
  } else {
    if (n === 0) f.innerHTML = `<p class="num">Has terminado el trabajo</p><h2>Para volver a dar tensión: al revés</h2><p>Reponer la tensión también tiene orden: es el camino de vuelta.</p>${nav}`;
    else f.innerHTML = `<p class="num">Vuelta · paso ${n} de 5</p><h2>${VUELTA[n - 1]}</h2><p>${n === 2 ? "<b>Ojo:</b> desde que quitas la primera medida de seguridad, la instalación se considera en tensión, aunque todavía no hayas conectado. A partir de ahí ya no se trabaja en ella." : n === 5 ? "Y solo ahora, con todo recogido y retirado, se conecta." : n === 3 ? "En el ejemplo no la había: en baja tensión solo se pone si la instalación puede ponerse en tensión por accidente." : n === 4 ? "Tu candado y tu tarjeta solo los quitas tú." : "Antes de retirar ninguna medida de seguridad."}</p>${nav}`;
  }
  $("sig").onclick = () => { if (n < 5) { n++; pintar(); } else ir(quitar ? "vuelta" : "pmp"); };
  $("atras").onclick = () => { if (n > 0) { n--; pintar(); } else if (!quitar) { ir("reglas"); n = 5; pintar(); } else location.href = "../../../"; };
}
$("pasos").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { n = +b.dataset.n; pintar(); } });

// ---------- Minitest: una pregunta por pantalla ----------
let q = 0, aciertos = 0, falladas = new Set();
function pintarTest() {
  const c = $("test");
  if (q >= TEST.length) {
    c.innerHTML = `<p class="num">Resultado</p><h2>${aciertos} de ${TEST.length} a la primera</h2><p>${aciertos === TEST.length ? "Las tienes. Cinco reglas, en orden, y la vuelta al revés." : "Repasa la parte que te ha costado y vuelve a intentarlo."}</p><div class="nav"><button class="boton sec" id="otraVez">Repetir el test</button><a class="boton" href="../../../">Volver a los minijuegos</a></div><button class="boton sec imprimir" onclick="print()">Imprimir la hoja</button>`;
    $("otraVez").onclick = () => { q = 0; aciertos = 0; falladas = new Set(); pintarTest(); };
    return;
  }
  const t = TEST[q];
  c.innerHTML = `<p class="num">Pregunta ${q + 1} de ${TEST.length}</p><h2>${t.p}</h2><div class="resp">${t.r.map((r, k) => `<button data-k="${k}">${r}</button>`).join("")}</div><p class="porque" id="porque" hidden></p><div class="nav"><button class="boton" id="sigPreg" hidden>${q + 1 < TEST.length ? "Siguiente pregunta" : "Ver el resultado"}</button></div>`;
  c.querySelector(".resp").onclick = (e) => {
    const b = e.target.closest("button"); if (!b || !$("sigPreg").hidden) return;
    if (+b.dataset.k === t.ok) { b.className = "bien"; if (!falladas.has(q)) aciertos++; $("porque").textContent = t.porque; $("porque").hidden = false; $("sigPreg").hidden = false; }
    else { falladas.add(q); b.classList.remove("mal"); void b.offsetWidth; b.className = "mal"; }
  };
  $("sigPreg").onclick = () => { q++; pintarTest(); };
}

// Versión para imprimir: las cinco reglas y la vuelta, todas a la vista
document.querySelector("main").insertAdjacentHTML("beforeend", `<section class="bloque solo-impresion"><h2>Las cinco reglas</h2>${REGLAS.map((r, i) => `<p><b>${i + 1}. ${r.t}.</b> ${r.que}</p>`).join("")}<h2>Para volver a dar tensión: al revés</h2>${VUELTA.map((v, i) => `<p><b>${i + 1}.</b> ${v}</p>`).join("")}<p>Desde que se retira la primera medida de seguridad, la instalación se considera en tensión.</p></section>`);

// Atrás y Siguiente, siempre a la misma altura: la ficha y el test miden lo que ocupa su paso más largo
// y se quedan con ese alto en todos (los botones van pegados abajo).
function igualar() {
  const f = $("ficha"), guardado = [pantalla, n]; let alto = 0;
  f.style.minHeight = "";
  $("p-escena").hidden = false;
  for (const p of ["reglas", "vuelta"]) for (let k = 0; k <= 5; k++) { pantalla = p; n = k; pintar(); alto = Math.max(alto, f.offsetHeight); }
  f.style.minHeight = alto + "px";
  const c = $("test"), q0 = q; alto = 0; c.style.minHeight = ""; $("p-test").hidden = false;
  for (q = 0; q < TEST.length; q++) { pintarTest(); $("porque").textContent = TEST[q].porque; $("porque").hidden = false; $("sigPreg").hidden = false; alto = Math.max(alto, c.offsetHeight); }
  c.style.minHeight = alto + "px"; q = q0;
  [pantalla, n] = guardado; const nn = n; ir(pantalla); n = nn; if (pantalla === "reglas" || pantalla === "vuelta") pintar();
}
ir("reglas");
document.fonts.ready.then(igualar);
let relojTam = 0; window.addEventListener("resize", () => { clearTimeout(relojTam); relojTam = setTimeout(igualar, 150); });
