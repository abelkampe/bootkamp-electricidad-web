// El test de una lección, igual en todas: una pregunta por pantalla; la fallada enseña su explicación;
// las obligatorias (las de seguridad) vuelven a salir hasta acertarlas. Cuenta la nota a la primera.
import { sonidos, barajar } from "./juego.js?v=f393f37-2612232033";

// preguntas: [{ p, r: [respuestas], ok: índice, porque, obligatoria, antes: async () => {} }]
// alMostrar(pregunta) deja preparar la escena (mover la cámara, enseñar un objeto) antes de cada pregunta.
export async function hacerTest(hud, { preguntas, alMostrar = null }) {
  const total = preguntas.length, cola = preguntas.map((t, i) => ({ ...t, i, intentos: 0 }));
  let primeras = 0, hechas = 0;
  while (cola.length) {
    const t = cola.shift();
    hud.progreso(total, hechas);
    if (alMostrar) await alMostrar(t);
    const cabecera = `Pregunta ${t.i + 1} de ${total}${t.obligatoria ? " · seguridad" : ""}`;
    hud.paso(cabecera + (t.intentos ? " · otra vez" : ""), t.p, "Elige una respuesta.");
    const elegida = await hud.opciones(barajar(t.r.map((texto, k) => ({ t: texto, k }))), { columnas: 1, conToque: false });
    hud.sinOpciones(); t.intentos++;
    if (elegida.k === t.ok) {
      if (t.intentos === 1) primeras++; hechas++; sonidos.bravo();
      hud.paso(cabecera, "¡Correcto!", t.porque);
    } else {
      hud.fallos++; sonidos.error();
      if (t.obligatoria) { cola.push(t); hud.paso(cabecera, "No es esa", `${t.porque} <b>Es de seguridad: volverá a salir.</b>`); }
      else { hechas++; hud.paso(cabecera, "No es esa", `La correcta: <b>${t.r[t.ok]}</b>. ${t.porque}`); }
    }
    await hud.opciones([{ t: "Continuar" }]); hud.sinOpciones();
  }
  hud.progreso(total, total);
  return { primeras, total };
}
