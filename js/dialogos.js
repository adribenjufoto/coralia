/* Cuatro Idiomas — diálogos de la vida real: escuchar enteros o practicar un papel. */
"use strict";
(() => {
  const C = Cuatro, h = C.h;
  const mayus = t => t ? t.charAt(0).toUpperCase() + t.slice(1) : t;
  C.ruta("dialogos", async v => {
    const ds = await C.datos("dialogos");
    C.migas([["Inicio", ""], ["Diálogos", "dialogos"]]);
    v.append(h("div", { class: "cab" }, h("div", null, h("h1", null, h("span", { class: "em" }, "🗨️"), "Diálogos"),
      h("p", null, (C.PRUEBA ? "Conversaciones del día a día." : "Conversaciones de tu día a día en Suiza.") + " Escúchalas enteras o practica haciendo tú uno de los papeles: ves en español lo que tienes que decir, lo dices en voz alta y luego compruebas."))));
    const nube = h("div", { class: "nube" });
    ds.forEach((d, i) => nube.append(C.burbuja({ em: d.em, nombre: d.titulo, c: "#0E7490", href: "dialogo/" + d.id, ct: d.lineas.length + " frases", i, size: "sm" })));
    v.append(nube);
  });
  C.ruta("dialogo/:id", async (v, id) => {
    const ds = await C.datos("dialogos"), d = ds.find(x => x.id === id);
    if (!d) return C.ir("dialogos");
    C.migas([["Inicio", ""], ["Diálogos", "dialogos"], [d.em + " " + d.titulo, "dialogo/" + id]]);
    const idx = { es: 1, de: 2, en: 3, fr: 4 };
    let L = C.activos().includes(C.prog.prefs.juegoLang) ? C.prog.prefs.juegoLang : C.activos()[0];
    let parar = false;
    const chat = h("div", { style: { display: "flex", flexDirection: "column", gap: "12px", marginTop: "16px" } });
    const selL = h("div", { class: "seg", "aria-label": "Idioma del diálogo" }, ...C.activos().map(l => h("button", { "aria-pressed": String(l === L), onclick: e => { parar = true; L = l; [...selL.children].forEach(b => b.setAttribute("aria-pressed", String(b === e.currentTarget))); pintar(); } }, C.codigo(l), " " + C.NOMBRE[l])));
    const burbuja = (ln, oculta) => {
      const rol = ln[0], yo = rol === 1, txt = ln[idx[L]];
      return h("div", { style: { alignSelf: yo ? "flex-end" : "flex-start", maxWidth: "min(620px,92%)", background: yo ? "color-mix(in srgb,#0E7490 14%,var(--surface))" : "var(--surface)", borderRadius: yo ? "18px 18px 4px 18px" : "18px 18px 18px 4px", padding: "12px 16px", boxShadow: "var(--shadow)" } },
        h("div", { style: { fontSize: "12px", fontWeight: 800, color: "var(--muted)", textTransform: "uppercase", letterSpacing: ".06em" } }, (yo ? "🙋 " : "🧑 ") + d.roles[rol]),
        h("div", { class: "txt-l", style: { fontSize: "19px", fontFamily: "var(--font-display)", fontWeight: 700, filter: oculta ? "blur(8px)" : "none" } }, mayus(txt)),
        h("div", { class: "muted", style: { fontSize: "14px" } }, ln[1]),
        h("div", { style: { display: "flex", gap: "6px", marginTop: "6px" } }, C.btnVoz(txt, L, "sm"), h("button", { class: "spk sm", type: "button", title: "Despacio", "aria-label": "Oír despacio", onclick: () => C.hablar(txt, L, 0.62) }, "🐢")));
    };
    function pintar() { chat.replaceChildren(...d.lineas.map(ln => burbuja(ln, false))); }
    const todo = h("button", { class: "btn-grande", style: { background: "linear-gradient(135deg,#22B8CF,#0E7490)", boxShadow: "none" } }, "▶ Escuchar todo");
    const practicar = h("button", { class: "btn prim" }, "🎭 Practicar: yo soy «" + d.roles[1] + "»");
    todo.onclick = async () => {
      parar = false; pintar();
      for (const [i, ln] of d.lineas.entries()) {
        if (parar) break;
        const b = chat.children[i];
        b.style.outline = "3px solid #0E7490"; b.scrollIntoView({ behavior: "smooth", block: "center" });
        await C.hablar(ln[idx[L]], L);
        b.style.outline = "none";
        await new Promise(r => setTimeout(r, 350));
      }
    };
    practicar.onclick = async () => {
      parar = false; chat.replaceChildren();
      for (const ln of d.lineas) {
        if (parar) break;
        const yo = ln[0] === 1, b = burbuja(ln, yo);
        chat.append(b); b.scrollIntoView({ behavior: "smooth", block: "center" });
        if (!yo) { await C.hablar(ln[idx[L]], L); continue; }
        const ver = h("button", { class: "btn ok", style: { marginTop: "8px" } }, "Lo he dicho: ver cómo era");
        const pista = h("div", { class: "muted", style: { fontSize: "13px", marginTop: "4px" } }, "Dilo en voz alta en " + C.NOMBRE_ES[L] + " y luego compruébalo.");
        b.append(pista, ver);
        await new Promise(r => { ver.onclick = r; });
        ver.remove(); pista.remove(); b.querySelector(".txt-l").style.filter = "none";
        await C.hablar(ln[idx[L]], L);
      }
      if (!parar) { C.sonido("fin"); C.confeti(50); chat.append(h("div", { class: "feedback bien" }, "¡Diálogo completado! Repítelo mañana y verás qué fácil te sale.")); }
    };
    // ¿Qué respondes?: para cada frase tuya, elige la buena entre tres (las otras salen de otros diálogos).
    const responder = h("button", { class: "btn" }, "🧩 ¿Qué respondes?");
    responder.onclick = async () => {
      parar = false; chat.replaceChildren();
      const ajenas = ds.filter(x => x.id !== d.id).flatMap(x => x.lineas.filter(l => l[0] === 1));
      let aciertos = 0, total = 0;
      for (const ln of d.lineas) {
        if (parar) return;
        if (ln[0] !== 1) { const b = burbuja(ln, false); chat.append(b); b.scrollIntoView({ behavior: "smooth", block: "center" }); await C.hablar(ln[idx[L]], L); continue; }
        total++;
        const opciones = C.barajar([ln, ...C.barajar(ajenas).slice(0, 2)]);
        const caja = h("div", { style: { alignSelf: "flex-end", display: "flex", flexDirection: "column", gap: "8px", maxWidth: "min(620px,92%)" } },
          h("div", { class: "muted", style: { fontSize: "13px", textAlign: "right" } }, "¿Qué dices tú?"));
        let primera = true;
        await new Promise(r => opciones.forEach(o => caja.append(h("button", { class: "btn", style: { textAlign: "left", whiteSpace: "normal" }, onclick: e => {
          if (o === ln) { if (primera) aciertos++; C.sonido("bien"); r(); }
          else { primera = false; C.sonido("mal"); e.currentTarget.disabled = true; e.currentTarget.style.opacity = ".4"; }
        } }, mayus(o[idx[L]])))) || chat.append(caja) || caja.scrollIntoView({ behavior: "smooth", block: "center" }));
        caja.replaceWith(burbuja(ln, false));
        await C.hablar(ln[idx[L]], L);
      }
      C.sonido("fin"); if (aciertos === total) C.confeti(60);
      chat.append(h("div", { class: "feedback bien" }, `Has acertado ${aciertos} de ${total} a la primera.`));
    };
    C.limpiezas.push(() => { parar = true; });
    v.append(h("div", { class: "cab" }, h("div", null, h("h1", null, h("span", { class: "em" }, d.em), d.titulo), h("p", null, "Tú eres «" + d.roles[1] + "». Elige el idioma y escucha o practica.")), selL),
      h("div", { class: "fila-btn" }, todo, practicar, responder), chat);
    pintar();
  });
})();
