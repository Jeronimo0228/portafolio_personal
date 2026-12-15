import "@fontsource-variable/montserrat/wght.css";
import "./links.css";
import { CLOUDKEEP, EPISODIOS, TEMAS, WHATSAPP } from "../serie.js";

/** Crea un elemento. Todo el texto entra como nodo de texto, nunca como HTML. */
const el = (tag, props = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === "class") n.className = v;
    else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
    else if (v !== false && v != null) n.setAttribute(k, v === true ? "" : v);
  }
  n.append(...kids.flat().filter((x) => x != null && x !== false));
  return n;
};
const episodio = (n) => EPISODIOS.find((e) => e.n === n);

/* ---------- Rompe la cadena ---------- */
const PRUEBAS = {
  yo: {
    nombre: "Para mí",
    pasos: [
      { eslabon: "Entrada", q: "¿Tu correo principal pide verificación en dos pasos?", falta: "Activa la verificación en dos pasos del correo: desde ahí se recuperan todas tus otras cuentas.", ep: 17 },
      { eslabon: "Acceso", q: "¿Usas una contraseña distinta en cada cuenta?", falta: "Usa un gestor de contraseñas. Una clave repetida convierte una filtración ajena en la tuya.", ep: 12 },
      { eslabon: "Avance", q: "¿Tu celular y tu navegador se actualizan solos?", falta: "Deja activas las actualizaciones automáticas: cierran fallas que ya se están usando.", ep: 11 },
      { eslabon: "Daño", q: "Si un familiar te pide dinero por chat o nota de voz, ¿lo llamas antes de enviar?", falta: "Cuelga y llama al número de siempre. Una voz ya se puede imitar con IA.", ep: 15 },
      { eslabon: "Regreso", q: "¿Tienes copia de tus fotos y documentos fuera del celular?", falta: "Guarda una copia en otro lugar y comprueba que puedes abrirla.", ep: 4 },
    ],
  },
  empresa: {
    nombre: "Para mi empresa",
    pasos: [
      { eslabon: "Entrada", q: "¿El correo y la VPN exigen un segundo factor a todas las personas?", falta: "Exige segundo factor en correo y VPN, con llaves o passkeys para gerencia y tesorería.", ep: 8 },
      { eslabon: "Acceso", q: "Cuando alguien se va, ¿sus cuentas se cierran el mismo día?", falta: "Conecta el retiro de personal con el cierre de cuentas y revisa hoy las que siguen activas.", ep: 12 },
      { eslabon: "Avance", q: "¿Alguien recibe una alerta si descargan datos de forma masiva?", falta: "Activa registros y una alerta por descargas o consultas fuera de lo normal.", ep: 9 },
      { eslabon: "Daño", q: "¿Un cambio de cuenta bancaria se confirma con una llamada al número conocido?", falta: "Ningún cambio de cuenta se paga sin una llamada al número que ya tenías y una segunda firma.", ep: 15 },
      { eslabon: "Regreso", q: "¿Probaron restaurar un respaldo en los últimos seis meses?", falta: "Restaura un respaldo este mes y deja una copia que el administrador no pueda borrar.", ep: 4 },
    ],
  },
};

function cadena(pasos, res, actual) {
  const corte = res.indexOf("si");
  const texto = pasos.map((p, i) => `${p.eslabon}: ${res[i] == null ? "sin responder" : res[i] === "si" ? "protegido" : "expuesto"}`).join(", ");
  return el("div", { class: "eslabones", role: "img", "aria-label": texto },
    pasos.map((p, i) => el("div", { class: ["es", res[i] === "si" ? "si" : res[i] ? "no" : "", i === actual ? "ahora" : "", corte >= 0 && i > corte ? "tras" : ""].join(" ") },
      el("i"), el("span", {}, p.eslabon))));
}

function prueba(root) {
  let modo = "yo", res = [];
  const pinta = (foco) => {
    const pasos = PRUEBAS[modo].pasos, i = res.length;
    const modos = el("div", { class: "modos", role: "group", "aria-label": "Elige la prueba" },
      Object.entries(PRUEBAS).map(([k, v]) => el("button", { type: "button", "aria-pressed": String(k === modo), onclick: () => { if (k !== modo) { modo = k; res = []; pinta(); } } }, v.nombre)));
    let cuerpo;
    if (i < pasos.length) {
      const di = (r) => () => { res.push(r); pinta(true); };
      cuerpo = el("div", { class: "pregunta" },
        el("p", { class: "cuenta" }, `${i + 1} de ${pasos.length}`),
        el("h3", { tabindex: "-1" }, pasos[i].q),
        el("div", { class: "resp" },
          el("button", { type: "button", onclick: di("si") }, "Sí"),
          el("button", { type: "button", onclick: di("no") }, "No"),
          el("button", { type: "button", onclick: di("ns") }, "No sé")),
        i > 0 && el("button", { type: "button", class: "texto", onclick: () => { res.pop(); pinta(true); } }, "Volver a la anterior"));
    } else {
      const corte = res.indexOf("si"), huecos = pasos.map((p, k) => ({ ...p, k })).filter((p) => res[p.k] !== "si");
      const ok = pasos.length - huecos.length;
      const titulo = corte === 0 ? "Tu cadena se rompe en la entrada" : corte < 0 ? "Hoy nada cortaría la cadena" : `Tu cadena se rompe en el eslabón ${corte + 1}: ${pasos[corte].eslabon.toLowerCase()}`;
      const lectura = !huecos.length ? "Cinco de cinco. Mantén estas defensas y repite la prueba cada seis meses."
        : corte === 0 ? `Buen comienzo, con ${ok} de 5 eslabones cubiertos. Si esa primera defensa falla, esto es lo que queda abierto:`
        : `Tienes ${ok} de 5 eslabones cubiertos. Empieza por el primero de la lista:`;
      const msg = `Hola Jerónimo, vengo de Instagram. Hice la prueba de la cadena: ${ok} de 5 eslabones cubiertos. Quiero un diagnóstico.`;
      cuerpo = el("div", { class: "resultado" },
        el("h3", { tabindex: "-1" }, titulo), el("p", {}, lectura),
        huecos.length > 0 && el("ol", {}, huecos.map((p) => el("li", {}, el("b", {}, p.eslabon), el("p", {}, p.falta),
          el("a", { href: CLOUDKEEP + episodio(p.ep).practica }, `Practica: ${episodio(p.ep).titulo}`)))),
        el("div", { class: "fila" },
          modo === "empresa"
            ? el("a", { class: "btn lleno", href: `${WHATSAPP}?text=${encodeURIComponent(msg)}` }, "Pedir un diagnóstico")
            : el("a", { class: "btn lleno", href: `${CLOUDKEEP}/cadena-de-ataque/` }, "Practicar gratis en CloudKeep"),
          el("button", { type: "button", class: "btn", onclick: () => { res = []; pinta(true); } }, "Repetir la prueba")),
        el("p", { class: "nota" }, "Es una orientación de cinco preguntas, no una auditoría."));
    }
    root.replaceChildren(modos, cadena(pasos, res, i), cuerpo);
    if (foco) root.querySelector("h3").focus({ preventScroll: true });
  };
  pinta();
}

/* ---------- Serie ---------- */
function serie(root) {
  let tema = null;
  const pinta = () => {
    const filtros = el("div", { class: "filtros", role: "group", "aria-label": "Filtrar por tema" },
      [[null, "Todos"], ...Object.entries(TEMAS)].map(([k, v]) => el("button", { type: "button", "aria-pressed": String(k === tema), onclick: () => { tema = k; pinta(); } }, v)));
    const lista = el("ol", { class: "eps" }, EPISODIOS.filter((e) => !tema || e.tema === tema).map((e) =>
      el("li", {}, el("details", { name: "ep" },
        el("summary", {}, el("span", { class: "num" }, String(e.n)), el("span", { class: "tit" }, e.titulo), el("span", { class: e.reel ? "est ya" : "est" }, e.reel ? "Disponible" : "Próximamente")),
        el("div", { class: "cont" }, el("p", {}, e.gancho), el("p", { class: "rompe" }, "Qué rompe la cadena"), el("ul", {}, e.rompe.map((r) => el("li", {}, r))),
          el("div", { class: "fila" }, e.reel && el("a", { class: "btn lleno", href: e.reel }, "Ver episodio"), el("a", { class: "btn", href: CLOUDKEEP + e.practica }, "Practicar este ataque")))))));
    root.replaceChildren(filtros, lista);
  };
  pinta();
}

prueba(document.getElementById("app-cadena"));
serie(document.getElementById("app-serie"));
