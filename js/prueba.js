/* Cuatro Idiomas — piezas de la versión de prueba (solo con window.CI_PRUEBA):
   bienvenida (idioma nativo + de 1 a 3 idiomas para aprender) y «Dar mi opinión». */
"use strict";
(() => {
  const C = Cuatro, h = C.h;
  const MAX = 3;
  const BANDERA = { es: "linear-gradient(#AA151B 25%,#F1BF00 25% 75%,#AA151B 75%)", de: "linear-gradient(#000 33%,#D00 33% 66%,#FC0 66%)", en: "linear-gradient(135deg,#012169 40%,#fff 40% 46%,#C8102E 46% 54%,#fff 54% 60%,#012169 60%)", fr: "linear-gradient(90deg,#002395 33%,#fff 33% 66%,#ED2939 66%)" };
  const NATIVOS = [["es", "Español", true], ["en", "English", false], ["fr", "Français", false], ["de", "Deutsch", false]];
  const DESC = { de: "Alemania, Austria, Suiza", en: "El idioma de medio mundo", fr: "Francia, Bélgica, Suiza, Canadá…" };
  const bandera = l => h("span", { class: "flag", style: { background: BANDERA[l] } });

  // ---------- BIENVENIDA ----------
  C.ruta("bienvenida", v => {
    C.migas([["Bienvenida", "bienvenida"]]);
    // Mientras eliges, las banderas de arriba no pintan nada (aún no has elegido).
    const barra = C.$("#idiomas"); barra.hidden = true; C.limpiezas.push(() => { barra.hidden = false; });
    const elegidos = new Set(C.prog.prefs.bienvenida ? C.activos() : []);
    const cuenta = h("p", { class: "muted pr-cuenta" });
    const empezar = h("button", { class: "btn-grande", type: "button", onclick: () => {
      if (!elegidos.size) return;
      C.prog.prefs.langs = C.LANGS.filter(l => elegidos.has(l));
      C.prog.prefs.nativo = "es";
      if (!C.prog.prefs.bienvenida) C.prog.prefs.desde = C.hoy();
      C.prog.prefs.bienvenida = true;
      C.guardar(); C.pintarIdiomas(); C.ir("");
    } }, "Empezar ▶");
    const tarjetas = C.LANGS.map(l => {
      const b = h("button", { class: "pr-tarjeta", type: "button", "aria-pressed": String(elegidos.has(l)), onclick: () => {
        if (elegidos.has(l)) elegidos.delete(l);
        else { if (elegidos.size >= MAX) return C.aviso("Como mucho " + MAX + " a la vez"); elegidos.add(l); }
        pintar();
      } }, bandera(l), h("span", { class: "pr-nombre" }, C.NOMBRE_ES[l][0].toUpperCase() + C.NOMBRE_ES[l].slice(1)), h("span", { class: "pr-desc muted" }, DESC[l]), h("span", { class: "pr-check", "aria-hidden": "true" }, "✓"));
      b.dataset.l = l; return b;
    });
    function pintar() {
      tarjetas.forEach(b => b.setAttribute("aria-pressed", String(elegidos.has(b.dataset.l))));
      const n = elegidos.size;
      cuenta.textContent = n === 0 ? "Elige al menos uno." : n === 1 ? "Un idioma: perfecto para empezar." : n === 2 ? "Dos a la vez: verás cada palabra en los dos y podrás compararlos." : "Tres a la vez: el máximo. Mejor si alguno ya lo conoces un poco.";
      empezar.disabled = n === 0;
    }
    pintar();
    v.append(
      h("section", { class: "panel pr-bienvenida" },
        h("h1", null, "Hola, esto es Coralia"),
        h("p", null, "Aquí aprendes idiomas comparándolos: cada palabra y cada frase aparece en tu idioma y en los que elijas, con su pronunciación escrita, voces de verdad y colores para el género."),
        h("p", { class: "muted", style: { fontSize: "14px" } }, "Es una versión de prueba. Tu progreso se guarda solo en este aparato; no hace falta cuenta ni se envía nada.")),
      h("div", { class: "seccion-titulo" }, "1 · Tu idioma"),
      h("div", { class: "pr-nativos" }, NATIVOS.map(([l, n, ok]) => h("div", { class: "pr-nativo" + (ok ? " on" : ""), "aria-disabled": String(!ok) }, bandera(l), h("span", null, n), ok ? h("b", null, "✓") : h("small", { class: "muted" }, "pronto")))),
      h("div", { class: "seccion-titulo" }, "2 · Qué quieres aprender (hasta 3)"),
      h("div", { class: "pr-tarjetas" }, tarjetas),
      cuenta,
      h("div", { style: { display: "flex", gap: "12px", alignItems: "center", flexWrap: "wrap", margin: "8px 0 24px" } }, empezar,
        h("span", { class: "muted", style: { fontSize: "14px" } }, "Puedes cambiarlos cuando quieras con las banderas de arriba.")));
  });

  // ---------- DAR MI OPINIÓN ----------
  const NOMBRES_SECCION = { inicio: "Inicio", vocab: "Vocabulario", frases: "Frases", verbos: "Verbos", sesion: "Media hora", repaso: "Repaso", juegos: "Juegos", dialogos: "Diálogos", dialogo: "Diálogos", conectores: "Conectores", pronombres: "Pronombres", adjetivos: "Adjetivos", gramatica: "Gramática", progreso: "Progreso", palabra: "Vocabulario", juego: "Juegos" };
  function resumen() {
    const dias = Object.entries(C.prog.dias).filter(([, d]) => (d.min || 0) >= 1);
    const min = Math.round(dias.reduce((a, [, d]) => a + (d.min || 0), 0));
    const aprendidas = Object.values(C.prog.items).filter(s => s.b >= 3).length;
    const vistas = Object.keys(C.prog.items).length;
    const uso = {};
    Object.entries(C.prog.uso || {}).forEach(([k, n]) => { const nom = NOMBRES_SECCION[k]; if (nom && nom !== "Inicio") uso[nom] = (uso[nom] || 0) + n; });
    const top = Object.entries(uso).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, n]) => k + " (" + n + ")");
    return { dias: dias.length, min, aprendidas, vistas, racha: C.racha(), desde: C.prog.prefs.desde || "", idiomas: C.activos().map(l => C.NOMBRE_ES[l]).join(", "), top };
  }
  C.ruta("opinar", v => {
    C.migas([["Inicio", ""], ["Dar mi opinión", "opinar"]]);
    const r = resumen();
    const elige = (nombre, opciones) => {
      const box = h("div", { class: "pr-opciones", role: "radiogroup" });
      opciones.forEach(o => box.append(h("button", { type: "button", class: "lang-chip", "aria-pressed": "false", onclick: e => { box.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", "false")); e.currentTarget.setAttribute("aria-pressed", "true"); box.dataset.v = o; } }, o)));
      box.dataset.nombre = nombre; return box;
    };
    const nota = elige("Nota", ["1", "2", "3", "4", "5"]);
    const pagar = elige("¿Pagarías?", ["No", "Algo pequeño, una vez", "Unos 3–5 al mes", "Más"]);
    const gusta = h("textarea", { rows: 3, class: "pr-texto", placeholder: "Lo que más te gusta…" });
    const cambia = h("textarea", { rows: 3, class: "pr-texto", placeholder: "Lo que cambiarías, lo que falta o algún error que hayas visto…" });
    const texto = () => [
      "Opinión sobre Coralia (versión de prueba)",
      "Nota: " + (nota.dataset.v || "—") + "/5",
      "¿Pagaría?: " + (pagar.dataset.v || "—"),
      "Me gusta: " + (gusta.value.trim() || "—"),
      "Cambiaría: " + (cambia.value.trim() || "—"),
      "",
      "Uso (sin datos personales): " + r.dias + " días, " + r.min + " min en total, racha " + r.racha + ", " + r.vistas + " tarjetas vistas, " + r.aprendidas + " bien aprendidas.",
      "Idiomas: " + (r.idiomas || "—") + (r.desde ? " · desde " + r.desde : ""),
      "Lo que más usa: " + (r.top.join(", ") || "—")
    ].join("\n");
    const enviar = async () => {
      const t = texto();
      if (navigator.share) { try { await navigator.share({ text: t }); return; } catch (e) { if (e && e.name === "AbortError") return; } }
      try { await navigator.clipboard.writeText(t); C.aviso("Copiado. Pégalo en un mensaje a quien te pasó la app."); }
      catch (e) { C.modal(h("div", null, h("h3", null, "Copia este texto"), h("textarea", { rows: 12, class: "pr-texto", readonly: true }, t))); }
    };
    v.append(
      h("section", { class: "panel" },
        h("h1", { style: { marginTop: 0 } }, "💬 Dar mi opinión"),
        h("p", null, "Gracias por probarla. Rellena lo que quieras y pulsa «Enviar»: se abrirá WhatsApp, Mensajes o el correo para mandárselo a quien te pasó la app."),
        h("div", { class: "seccion-titulo" }, "¿Qué nota le pones?"), nota,
        h("div", { class: "seccion-titulo" }, "¿Pagarías por una versión completa?"), pagar,
        h("div", { class: "seccion-titulo" }, "Lo que te gusta"), gusta,
        h("div", { class: "seccion-titulo" }, "Lo que cambiarías"), cambia,
        h("div", { class: "pr-resumen muted" }, "Se añade este resumen de uso, sin nada personal: ", r.dias + " días, " + r.min + " min, " + r.vistas + " tarjetas vistas, " + r.aprendidas + " bien aprendidas."),
        h("div", { style: { display: "flex", gap: "12px", flexWrap: "wrap", marginTop: "14px" } },
          h("button", { class: "btn-grande", type: "button", onclick: enviar }, "Enviar ✉️"),
          h("a", { class: "btn", href: "#/bienvenida", style: { textDecoration: "none" } }, "🌍 Cambiar idiomas"))));
  });
})();
