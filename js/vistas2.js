/* Cuatro Idiomas — verbos, frases, conectores, pronombres, adjetivos, gramática. */
"use strict";
(() => {
  const C = Cuatro, h = C.h;
  const mayus = t => t ? t.charAt(0).toUpperCase() + t.slice(1) : t;

  // ---------- bloque de frase en varios idiomas, con pronunciación, audio y modo escribir ----------
  // f = {es, de, en, fr} (cada uno texto); p = {de, en, fr} pronunciaciones; opts.titulo
  C.bloqueFrase = (f, p = {}, opts = {}) => {
    const box = h("div", { class: "ejemplo" + (opts.clase ? " " + opts.clase : "") });
    if (opts.titulo) box.append(h("h4", null, opts.titulo));
    const langs = ["es", ...C.activos()].filter(l => f[l]);
    langs.forEach(l => {
      const txt = h("div", { class: "txt" }, h("span", { class: "val" }, mayus(f[l])), l !== "es" && p && p[l] ? h("span", { class: "f2" }, C.pron(p[l])) : null);
      const fila = h("div", { class: "linea" }, C.codigo(l), txt, l === "es" ? h("span") : h("div", { style: { display: "flex", gap: "6px" } }, C.btnVoz(f[l], l, "sm"), h("button", { class: "spk sm", type: "button", title: "Oírla despacio para repetirla detrás", "aria-label": "Oírla despacio", onclick: e => { e.stopPropagation(); C.hablar(f[l], l, 0.62); } }, "🐢"), botonEscribir(f[l], l, fila => fila)));
      box.append(fila);
      if (l !== "es") fila.querySelector(".escr-btn").onclick = () => modoEscribir(fila, f[l], l);
    });
    return box;
  };
  function botonEscribir() { return h("button", { class: "spk sm escr-btn", type: "button", title: "Ocultar y escribirla yo", "aria-label": "Escribirla yo" }, "✍️"); }
  function modoEscribir(fila, solucion, lang) {
    if (fila.classList.contains("oculto")) { fila.classList.remove("oculto"); fila.querySelector(".escribir")?.remove(); fila.querySelector(".corr")?.remove(); return; }
    fila.classList.add("oculto");
    const inp = h("input", { type: "text", placeholder: "Escríbela en " + C.NOMBRE_ES[lang] + "…", autocomplete: "off", spellcheck: "false", lang });
    const zona = h("div", { class: "escribir" }, inp, h("button", { class: "btn prim", onclick: comprobar }, "Comprobar"));
    fila.querySelector(".txt").append(zona);
    inp.focus();
    inp.addEventListener("keydown", e => { if (e.key === "Enter") comprobar(); });
    function comprobar() {
      fila.querySelector(".corr")?.remove();
      const r = C.corregir(inp.value, solucion);
      fila.querySelector(".txt").append(r.el);
      C.sonido(r.perfecto ? "bien" : "mal");
      if (r.perfecto) { fila.classList.remove("oculto"); zona.remove(); C.aviso("¡Perfecta!"); }
    }
  }

  // ---------- VERBOS ----------
  let VERBOS = null;
  C.verbos = async () => {
    if (VERBOS) return VERBOS;
    const g = await C.datos("verbos");
    const lista = [];
    g.forEach(gr => gr.items.forEach(v => { v.grupo = gr; v.top = v.es.startsWith("*"); v.esRaw = v.es.replace(/^\*/, ""); v.etq = Conj.etiquetaEs(v.esRaw); lista.push(v); }));
    VERBOS = { grupos: g, lista, porId: Object.fromEntries(lista.map(v => [v.id, v])) };
    return VERBOS;
  };
  const infDe = v => { try { return Conj.de(v.de).inf; } catch (e) { return v.de; } };
  const infFr = v => { try { return Conj.fr(v.fr).inf; } catch (e) { return v.fr; } };
  const infEn = v => v.en.split("|")[0];
  C.infinitivo = (v, l) => l === "es" ? v.etq : l === "de" ? infDe(v) : l === "en" ? infEn(v) : infFr(v);

  C.ruta("verbos", async v => vistaVerbos(v, null));
  C.ruta("verbos/:grupo", async (v, g) => vistaVerbos(v, g));
  async function vistaVerbos(v, gid) {
    const V = await C.verbos();
    const grupo = gid === "top" ? { em: "⭐", nombre: "Los 50 imprescindibles", id: "top" } : V.grupos.find(g => g.id === gid);
    C.migas([["Inicio", ""], ["Verbos", "verbos"], ...(grupo ? [[grupo.em + " " + grupo.nombre, "verbos/" + grupo.id]] : [])]);
    v.append(h("div", { class: "cab" }, h("div", null, h("h1", null, h("span", { class: "em" }, grupo ? grupo.em : "🏃"), grupo ? grupo.nombre : "Verbos"),
      h("p", null, grupo ? "Pincha un verbo para verlo conjugado en presente, pasado y futuro en los cuatro idiomas." : V.lista.length + " verbos del día a día, agrupados por temas. Cada uno con todas sus conjugaciones, la raíz en un color y la terminación en verde.")),
      h("div", { class: "fila-btn" }, h("a", { class: "btn prim", href: "#/juego/conjugar" + (gid ? "/" + gid : ""), style: { textDecoration: "none" } }, "🎮 Jugar a conjugar"))));
    if (!grupo) {
      const nube = h("div", { class: "nube" });
      nube.append(C.burbuja({ em: "⭐", nombre: "Los 50 imprescindibles", c: "var(--swiss)", href: "verbos/top", ct: V.lista.filter(x => x.top).length + " verbos", size: "lg", i: 0 }));
      V.grupos.forEach((g, i) => nube.append(C.burbuja({ em: g.em, nombre: g.nombre, c: "var(--s-verbos)", href: "verbos/" + g.id, ct: g.items.length + " verbos", i: i + 1, meter: g.items.reduce((s, x) => s + C.srs.nivel("vb:" + x.id), 0) / (g.items.length * 3) })));
      v.append(nube);
    }
    const lista = grupo ? (gid === "top" ? V.lista.filter(x => x.top) : grupo.items) : V.lista;
    const res = h("div", { class: "rejilla" });
    const pinta = q => { res.replaceChildren(...lista.filter(x => !q || ["etq", "de", "en", "fr"].some(k => C.norm(x[k]).includes(q))).map(fichaVerbo)); };
    const inp = h("input", { type: "search", placeholder: "Buscar verbo en cualquier idioma…", "aria-label": "Buscar verbo", id: "buscar-verbo", oninput: () => pinta(C.norm(inp.value)) });
    v.append(h("div", { class: "bar", style: { margin: "6px 0 14px", display: "flex" } }, h("label", { class: "buscador" }, "🔎", inp)));
    v.append(res); pinta("");
  }
  function fichaVerbo(x) {
    const prim = C.activos()[0];
    const lv = C.srs.nivel("vb:" + x.id);
    let irr = false; try { irr = Conj[prim](x[prim]).irregular; } catch (e) {}
    return h("a", { class: "ficha", href: "#/verbo/" + x.id, style: { textDecoration: "none", color: "inherit" } },
      h("span", { class: "lvl l" + lv }), h("span", { class: "em" }, x.em),
      h("span", { class: "es" }, x.etq, x.top ? " ⭐" : ""),
      h("span", { class: "de" }, C.infinitivo(x, prim)),
      h("span", null, h("span", { class: "badge " + (irr ? "irr" : "reg") }, irr ? "irregular" : "regular")));
  }

  // ---------- ficha de un verbo ----------
  C.ruta("verbo/:id", async (v, id) => {
    const V = await C.verbos(), x = V.porId[id];
    if (!x) return C.ir("verbos");
    C.migas([["Inicio", ""], ["Verbos", "verbos"], [x.grupo.em + " " + x.grupo.nombre, "verbos/" + x.grupo.id], [x.etq, "verbo/" + id]]);
    const conj = {}; for (const l of ["es", "de", "en", "fr"]) { try { conj[l] = Conj[l](l === "es" ? x.esRaw : x[l]); } catch (e) { conj[l] = null; } }
    const etiquetas = l => {
      const c = conj[l]; if (!c) return [];
      const b = [h("span", { class: "badge " + (c.irregular ? "irr" : "reg") }, c.irregular ? "irregular" : "regular")];
      if (l === "es" && c.cambio) b.push(h("span", { class: "badge irr" }, "cambia la raíz: " + c.cambio));
      if (l === "de" && c.pref) b.push(h("span", { class: "badge comun" }, "separable: " + c.pref + "…"));
      if (l === "de" && c.aux === "sein") b.push(h("span", { class: "badge comun" }, "pasado con sein"));
      if (l === "de" && c.modal) b.push(h("span", { class: "badge comun" }, "verbo modal"));
      if (l === "fr" && c.etre) b.push(h("span", { class: "badge comun" }, "passé composé con être"));
      if (l === "fr" && c.cambio) b.push(h("span", { class: "badge comun" }, "cambio ortográfico: " + c.cambio));
      if (c.refl) b.push(h("span", { class: "badge comun" }, "reflexivo"));
      return b;
    };
    const infs = h("div", { class: "trad" });
    for (const l of ["es", ...C.activos()]) {
      infs.append(h("div", { class: "trad-fila" }, C.codigo(l),
        h("div", null, h("div", { class: "w" }, C.infinitivo(x, l)), h("div", { class: "extra" }, l !== "es" ? C.pron(x["p" + l]) : null), h("div", { style: { display: "flex", gap: "6px", flexWrap: "wrap", marginTop: "4px" } }, etiquetas(l))),
        l === "es" ? h("span") : C.btnVoz(C.infinitivo(x, l), l)));
    }
    const s = C.srs.ver("vb:" + id);
    v.append(h("div", { class: "palabra-top", style: { marginBottom: "4px" } }, h("div", { class: "em" }, x.em),
      h("div", null, h("h1", { style: { fontSize: "40px", fontWeight: 800 } }, x.etq, x.top ? h("span", { class: "badge top", style: { marginLeft: "10px", verticalAlign: "middle" } }, "⭐ imprescindible") : null),
        h("div", { class: "fila-btn", style: { marginTop: "8px" } },
          h("button", { class: "btn ok", onclick: e => { C.srs.nota("vb:" + id, 2); C.sonido("bien"); e.target.textContent = "✅ En tu repaso"; } }, s ? "✅ En tu repaso (" + C.srs.proxima(s) + ")" : "➕ Añadir a mi repaso"),
          h("a", { class: "btn", href: "#/juego/conjugar/v/" + id, style: { textDecoration: "none" } }, "🎮 Practicar este verbo")))), infs);

    // botones de tiempo
    const tiempos = h("div", { style: { marginTop: "22px" } });
    const seg = h("div", { class: "seg", role: "tablist", "aria-label": "Tiempo verbal" });
    const leyenda = h("div", { class: "leyenda", style: { margin: "12px 0" } },
      h("span", null, h("i", { style: { background: "var(--root)" } }), "raíz"), h("span", null, h("i", { style: { background: "var(--end)" } }), "terminación"),
      h("span", null, h("i", { style: { background: "var(--irr)" } }), "lo irregular, lo que cambia"), h("span", null, h("i", { style: { background: "var(--aux)" } }), "verbo auxiliar"),
      h("span", null, h("i", { style: { background: "var(--muted)" } }), "pronombre, prefijo o complemento"));
    const cont = h("div");
    const grupos = [["presente", "Presente", "🟢"], ["pasado", "Pasado", "⏪"], ["futuro", "Futuro", "⏩"]];
    let actual = "presente";
    grupos.forEach(([gid, nombre, em]) => seg.append(h("button", { "aria-pressed": String(gid === actual), onclick: () => { actual = gid; [...seg.children].forEach(b => b.setAttribute("aria-pressed", String(b.dataset.g === gid))); pintar(); }, "data-g": gid }, em + " " + nombre)));
    tiempos.append(seg, leyenda, cont);
    v.append(tiempos);
    function pintar() {
      cont.replaceChildren();
      for (const l of ["es", ...C.activos()]) {
        const c = conj[l]; if (!c) continue;
        cont.append(h("div", { class: "seccion-titulo" }, C.codigo(l), C.NOMBRE[l], nota(l, actual, c)));
        const grid = h("div", { class: "conj-grid" });
        Conj.TIEMPOS[l][actual].forEach(([tid, nombre, comun]) => grid.append(tarjetaTiempo(l, tid, nombre, comun, c)));
        cont.append(grid);
      }
    }
    pintar();
  });
  function nota(l, grupo, c) {
    const n = {
      "de-pasado": "Hablando se usa casi siempre el Perfekt. El Präteritum es de textos escritos, salvo war, hatte y los modales (konnte, musste…). En suizo alemán el Präteritum no existe.",
      "de-futuro": "Para el futuro lo normal es el presente + una palabra de tiempo: «Morgen arbeite ich». Werden suena más formal.",
      "fr-pasado": "Passé composé = una acción terminada (ayer comí). Imparfait = cómo eran las cosas o lo que hacías a menudo (antes comía).",
      "en-pasado": "Past simple cuando dices cuándo (yesterday, last week). Present perfect sin momento concreto o hasta ahora (today, ever, already).",
      "es-pasado": "Para comparar: el perfecto «he comido» se parece al Perfekt alemán y al passé composé francés."
    }[l + "-" + grupo];
    return n ? h("span", { class: "muted", style: { fontSize: "13px", fontWeight: 500, fontFamily: "var(--font-body)" } }, n) : null;
  }
  function tarjetaTiempo(l, tid, nombre, comun, c) {
    const filas = c.forms[tid];
    const pron = Conj.P[l];
    const ol = h("ol");
    filas.forEach((segs, i) => {
      let pr = pron[i];
      const t = Conj.texto(segs);
      if (l === "fr" && i === 0 && !/^(me |m'|j')/.test(t) && /^[aeiouéèêâîôûœh]/i.test(t) && !/^h(a|o)/.test(t.replace(/^h(abit|abill|ésit|eur|ier)/, "x"))) pr = "j'";
      ol.append(h("li", null, h("span", { class: "pr" }, pr), h("span", null, ...segs.map(s => s.c ? h("span", { class: s.c }, s.t) : s.t)), C.btnVoz((pr === "j'" ? "j'" : pr.split("/")[0] + " ") + t.replace(" … ", " "), l, "sm")));
    });
    // fila de cortesía (usted / Sie / vous)
    const fi = { es: 2, de: 5, en: 1, fr: 4 }[l];
    const fsegs = filas[fi];
    ol.append(h("li", { class: "formal" }, h("span", { class: "pr" }, Conj.FORMAL[l]), h("span", null, ...fsegs.map(s => s.c ? h("span", { class: s.c }, s.t) : s.t)), C.btnVoz(Conj.FORMAL[l] + " " + Conj.texto(fsegs).replace(" … ", " "), l, "sm")));
    let ej = Conj.ejemplo(l, tid, c);
    if (ej && typeof ej === "object") ej = l === "de" && tid === "pres" && nombre.includes("morgen") ? ej.b : ej.a;
    return h("section", { class: "conj" },
      h("header", null, h("h3", null, nombre), comun ? h("span", { class: "badge comun" }, "⭐ el más usado") : null),
      ol,
      ej ? h("div", { class: "ej" }, h("div", { style: { display: "flex", alignItems: "center", gap: "8px", justifyContent: "space-between" } }, h("span", null, "💬 ", mayus(ej)), l === "es" ? null : C.btnVoz(ej, l, "sm"))) : null);
  }

  // ---------- FRASES ----------
  C.ruta("frases", async v => vistaFrases(v, null));
  C.ruta("frases/:cat", async (v, c) => vistaFrases(v, c));
  async function vistaFrases(v, cid) {
    const cats = await C.datos("frases");
    const cat = cats.find(c => c.id === cid);
    C.migas([["Inicio", ""], ["Frases", "frases"], ...(cat ? [[cat.em + " " + cat.nombre, "frases/" + cat.id]] : [])]);
    const total = cats.reduce((s, c) => s + c.frases.length, 0);
    const modo = C.prog.prefs.tu || "ambos";
    const selModo = h("div", { class: "seg", "aria-label": "Tú o usted" }, ...[["ambos", "Tú y usted"], ["tu", "Solo tú"], ["usted", "Solo usted"]].map(([k, t]) =>
      h("button", { "aria-pressed": String(modo === k), onclick: () => { C.prog.prefs.tu = k; C.guardar(); vistaRecargar(); } }, t)));
    v.append(h("div", { class: "cab" }, h("div", null, h("h1", null, h("span", { class: "em" }, cat ? cat.em : "💬"), cat ? cat.nombre : "Frases del día a día"),
      h("p", null, cat ? cat.frases.length + " frases. Cuando cambian según hables de tú o de usted, verás las dos formas." : total + " frases que se usan de verdad cada día, en " + cats.length + " temas. Con la forma de tú (du, tu) y la de usted (Sie, vous) cuando cambian.")),
      h("div", { class: "fila-btn" }, selModo, h("a", { class: "btn prim", href: "#/juego/situacion" + (cid ? "/" + cid : ""), style: { textDecoration: "none" } }, "🎭 ¿Qué dirías?"), h("a", { class: "btn", href: "#/juego/dictado" + (cid ? "/" + cid : ""), style: { textDecoration: "none" } }, "🎧 Dictado"))));
    if (!cat) {
      const res = h("div", { class: "lista", style: { marginBottom: "14px" } });
      const inp = h("input", { type: "search", id: "buscar-frase", placeholder: "Busca una frase en cualquier idioma: «razón», «müde», «help»…", "aria-label": "Buscar frase" });
      inp.addEventListener("input", () => {
        const q = C.norm(inp.value); res.replaceChildren();
        if (q.length < 3) return;
        const todas = cats.flatMap(c => c.frases);
        const txt = f => ["es", "de", "en", "fr"].map(l => typeof f[l] === "object" ? f[l].tu + " " + f[l].usted : f[l]).join(" ");
        const hits = todas.filter(f => C.norm(txt(f)).includes(q)).slice(0, 15);
        res.append(...(hits.length ? hits.map(f => itemFrase(f, modo)) : [h("p", { class: "muted" }, "No encuentro esa frase.")]));
      });
      v.append(h("label", { class: "buscador", style: { marginBottom: "12px" } }, "🔎", inp), res);
      const nube = h("div", { class: "nube" });
      cats.forEach((c, i) => nube.append(C.burbuja({ em: c.em, nombre: c.nombre, c: "var(--s-frases)", ink: "#3A2600", href: "frases/" + c.id, ct: c.frases.length + " frases", i, size: "sm", meter: c.frases.reduce((s, f) => s + C.srs.nivel("f:" + f.id), 0) / (c.frases.length * 3) })));
      v.append(nube);
      return;
    }
    const lista = h("div", { class: "lista" });
    cat.frases.forEach(f => lista.append(itemFrase(f, modo)));
    v.append(lista);
  }
  function vistaRecargar() { dispatchEvent(new HashChangeEvent("hashchange")); }
  const forma = (x, k) => typeof x === "object" && x ? x[k] : x;
  const tieneDos = f => ["es", "de", "fr"].some(l => typeof f[l] === "object");
  C.formaFrase = forma; C.tieneDos = tieneDos;
  function itemFrase(f, modo) {
    const s = C.srs.ver("f:" + f.id);
    const cab = h("div", { class: "top-row" }, h("div", { class: "es" }, f.em ? f.em + " " : "", forma(f.es, modo === "usted" ? "usted" : "tu"), tieneDos(f) && modo === "ambos" ? h("span", { class: "muted", style: { fontSize: "15px", fontWeight: 600 } }, "  ·  ", forma(f.es, "usted")) : null),
      h("button", { class: "btn" + (s ? "" : " ok"), onclick: e => { C.srs.nota("f:" + f.id, 2); C.sonido("bien"); e.target.textContent = "✅ En tu repaso"; } }, s ? "✅ En tu repaso" : "➕ Repasar"));
    const item = h("div", { class: "item" }, cab);
    const pr = (l, k) => f.p && f.p[l] ? (String(f.p[l]).includes("||") ? f.p[l].split("||")[k === "usted" ? 1 : 0].trim() : f.p[l]) : null;
    if (tieneDos(f) && modo === "ambos") {
      const par = h("div", { class: "par", style: { marginTop: "8px" } });
      ["tu", "usted"].forEach(k => {
        const fx = { es: forma(f.es, k), de: forma(f.de, k), en: f.en, fr: forma(f.fr, k) };
        par.append(h("div", null, h("div", { class: "forma" }, h("small", null, k === "tu" ? "Tú · du · tu" : "Usted · Sie · vous")), C.bloqueFrase(fx, { de: pr("de", k), en: pr("en", k), fr: pr("fr", k) })));
      });
      item.append(par);
    } else {
      const k = modo === "usted" ? "usted" : "tu";
      item.append(C.bloqueFrase({ es: forma(f.es, k), de: forma(f.de, k), en: f.en, fr: forma(f.fr, k) }, { de: pr("de", k), en: pr("en", k), fr: pr("fr", k) }));
    }
    return item;
  }

  // ---------- CONECTORES ----------
  C.ruta("conectores", async v => {
    const grupos = await C.datos("conectores");
    C.migas([["Inicio", ""], ["Conectores", "conectores"]]);
    const total = grupos.reduce((s, g) => s + g.items.length, 0);
    v.append(h("div", { class: "cab" }, h("div", null, h("h1", null, h("span", { class: "em" }, "🔗"), "Conectores"),
      h("p", null, total + " palabras que unen ideas: pero, sin embargo, porque, aunque… Cada una con frases de ejemplo idénticas en los cuatro idiomas. En alemán, fíjate en la etiqueta de orden: algunos conectores mandan el verbo al final.")),
      h("a", { class: "btn prim", href: "#/juego/hueco/conectores", style: { textDecoration: "none" } }, "🧩 Rellenar huecos")));
    const leyenda = h("div", { class: "leyenda", style: { marginBottom: "14px" } },
      h("span", { class: "badge comun" }, "orden normal"), "el verbo sigue en 2.ª posición ·",
      h("span", { class: "badge irr" }, "verbo al final"), "weil, dass, wenn, obwohl… ·",
      h("span", { class: "badge reg" }, "verbo justo detrás"), "deshalb, trotzdem, dann…");
    v.append(leyenda);
    const indice = h("div", { class: "fila-btn", style: { marginBottom: "16px" } });
    v.append(indice);
    grupos.forEach(g => {
      const sec = h("section", { id: "c-" + g.id });
      indice.append(h("button", { class: "btn", onclick: () => sec.scrollIntoView({ behavior: "smooth" }) }, g.em + " " + g.nombre));
      sec.append(h("div", { class: "seccion-titulo" }, g.em + " " + g.nombre));
      const lista = h("div", { class: "lista" });
      g.items.forEach(c => lista.append(itemConector(c)));
      sec.append(lista); v.append(sec);
    });
  });
  const ORDEN = { v2: ["comun", "orden normal"], final: ["irr", "verbo al final"], inv: ["reg", "verbo justo detrás"] };
  function itemConector(c) {
    const s = C.srs.ver("c:" + c.id);
    const cab = h("div", { class: "top-row" },
      h("div", null, h("div", { class: "es" }, c.es), h("div", { class: "fila-btn", style: { gap: "14px", marginTop: "6px", alignItems: "center" } },
        ...C.activos().map(l => h("span", { style: { display: "inline-flex", alignItems: "center", gap: "6px" } }, C.codigo(l), h("b", null, c[l]), c.p && c.p[l] ? C.pron(c.p[l]) : null, C.btnVoz(c[l].split(/[,/]/)[0], l, "sm"))))),
      h("div", { style: { display: "flex", gap: "8px", alignItems: "center" } }, c.orden && ORDEN[c.orden] ? h("span", { class: "badge " + ORDEN[c.orden][0] }, "DE: " + ORDEN[c.orden][1]) : null,
        h("button", { class: "btn" + (s ? "" : " ok"), onclick: e => { C.srs.nota("c:" + c.id, 2); C.sonido("bien"); e.target.textContent = "✅ En tu repaso"; } }, s ? "✅ En tu repaso" : "➕ Repasar")));
    const item = h("div", { class: "item" }, cab);
    if (c.nota) item.append(h("div", { class: "nota-orden" }, "💡 ", c.nota));
    (c.ej || []).forEach((e, i) => item.append(C.bloqueFrase(e, e.p, { titulo: (c.ej.length > 1 ? "Ejemplo " + (i + 1) : "Ejemplo") + (e.uso ? " · " + e.uso : "") })));
    return item;
  }

  // ---------- PRONOMBRES ----------
  C.ruta("pronombres", async v => {
    const tablas = await C.datos("pronombres");
    C.migas([["Inicio", ""], ["Pronombres", "pronombres"]]);
    v.append(h("div", { class: "cab" }, h("div", null, h("h1", null, h("span", { class: "em" }, "👉"), "Pronombres"),
      h("p", null, "Yo, me, mi, este… lado a lado en los cuatro idiomas. Toca cualquier palabra para oírla.")),
      h("a", { class: "btn prim", href: "#/juego/parejas/pronombres", style: { textDecoration: "none" } }, "🔗 Unir parejas")));
    tablas.forEach(t => v.append(tablaComparada(t)));
  });

  // Tabla comparada genérica (pronombres y gramática)
  function tablaComparada(t) {
    const langs = t.cols || ["es", "de", "en", "fr"];
    const visibles = langs.map((l, i) => [l, i]).filter(([l]) => !["de", "en", "fr"].includes(l) || C.activos().includes(l));
    const tabla = h("table", null, h("thead", null, h("tr", null, ...visibles.map(([l, i]) => h("th", null, t.h ? t.h[i] : C.NOMBRE[l] || l)))),
      h("tbody", null, ...t.r.map(fila => h("tr", null, ...visibles.map(([l, i]) => {
        const val = fila[i] || "";
        const lang = ["de", "en", "fr"].includes(l) ? l : l === "ch" ? "de" : null;
        return h("td", { class: lang && val && val !== "—" ? "say" : "", onclick: lang && val !== "—" ? () => C.hablar(val, lang) : null, style: l === "x" ? { color: "var(--muted)", fontWeight: 700 } : null }, colorear(val, lang));
      })))));
    const card = h("article", { class: "panel", style: { marginBottom: "16px", display: "flex", flexDirection: "column", gap: "12px" }, id: "g-" + t.id },
      h("h3", { style: { fontSize: "21px" } }, (t.em ? t.em + " " : "") + t.t),
      t.p ? h("p", { style: { margin: 0, maxWidth: "70ch" } }, t.p) : null,
      h("div", { class: "tabla-wrap" }, tabla),
      t.tip ? h("div", { class: "mnemo" }, h("span", { class: "em" }, "💡"), h("div", { html: "<b>Truco:</b> " + t.tip })) : null);
    if (t.ej) card.append(...[].concat(t.ej).map(e => C.bloqueFrase(e, e.p, { titulo: "Ejemplo" })));
    return card;
  }
  C.tablaComparada = tablaComparada;
  function colorear(val, lang) {
    if (!lang || lang === "en") return val;
    const m = String(val).match(/^(der|die|das|den|dem|des|le|la|les)\b/);
    return m ? C.palabra(val, lang) : val;
  }

  // ---------- ADJETIVOS ----------
  C.ruta("adjetivos", async v => vistaAdj(v, null));
  C.ruta("adjetivos/:g", async (v, g) => vistaAdj(v, g));
  async function vistaAdj(v, gid) {
    const grupos = await C.datos("adjetivos");
    const g = grupos.find(x => x.id === gid);
    C.migas([["Inicio", ""], ["Adjetivos", "adjetivos"], ...(g ? [[g.em + " " + g.nombre, "adjetivos/" + g.id]] : [])]);
    const total = grupos.reduce((s, x) => s + x.items.length, 0);
    v.append(h("div", { class: "cab" }, h("div", null, h("h1", null, h("span", { class: "em" }, g ? g.em : "🎨"), g ? g.nombre : "Adjetivos"),
      h("p", null, g ? "Con su contrario cuando lo tiene y una frase de ejemplo." : total + " adjetivos agrupados por tipo: personalidad, físico, distancia, tamaño, estados… En alemán el adjetivo no cambia detrás del verbo: «Er ist gross», «Sie ist gross».")),
      h("a", { class: "btn prim", href: "#/juego/contrarios" + (gid ? "/" + gid : ""), style: { textDecoration: "none" } }, "↔️ Juego de contrarios")));
    if (!g) {
      const nube = h("div", { class: "nube" });
      grupos.forEach((x, i) => nube.append(C.burbuja({ em: x.em, nombre: x.nombre, c: "var(--s-adj)", href: "adjetivos/" + x.id, ct: x.items.length + " adjetivos", i, size: "sm", meter: x.items.reduce((s, a) => s + C.srs.nivel("a:" + a.id), 0) / (x.items.length * 3) })));
      v.append(nube); return;
    }
    const lista = h("div", { class: "lista" });
    g.items.forEach(a => {
      const s = C.srs.ver("a:" + a.id);
      lista.append(h("div", { class: "item" },
        h("div", { class: "top-row" },
          h("div", null, h("div", { class: "es" }, a.em + " " + a.es, a.contrario ? h("span", { class: "muted", style: { fontSize: "15px" } }, "   ↔ " + a.contrario) : null),
            h("div", { class: "fila-btn", style: { gap: "14px", marginTop: "6px", alignItems: "center" } }, ...C.activos().map(l => h("span", { style: { display: "inline-flex", alignItems: "center", gap: "6px" } }, C.codigo(l), h("b", null, a[l]), C.pron(a["p" + l]), C.btnVoz(a[l], l, "sm"))))),
          h("button", { class: "btn" + (s ? "" : " ok"), onclick: e => { C.srs.nota("a:" + a.id, 2); C.sonido("bien"); e.target.textContent = "✅ En tu repaso"; } }, s ? "✅ En tu repaso" : "➕ Repasar")),
        a.ej_es ? C.bloqueFrase({ es: a.ej_es, de: a.ej_de, en: a.ej_en, fr: a.ej_fr }, {}, { titulo: "Ejemplo" }) : null));
    });
    v.append(lista);
  }

  // ---------- GRAMÁTICA ----------
  C.ruta("gramatica", async v => {
    const fichas = await C.datos("gramatica");
    C.migas([["Inicio", ""], ["Gramática", "gramatica"]]);
    v.append(h("div", { class: "cab" }, h("div", null, h("h1", null, h("span", { class: "em" }, "🧩"), "Gramática comparada"),
      h("p", null, "La misma idea en los cuatro idiomas, lado a lado. Lo fuerte es el alemán; el inglés y el francés se apoyan en lo que ya sabes de español.")),
      h("a", { class: "btn prim", href: "#/juego/construir", style: { textDecoration: "none" } }, "🧱 Construir frases")));
    const nube = h("div", { class: "nube" });
    fichas.forEach((f, i) => nube.append(C.burbuja({ em: f.em || "🧩", nombre: f.corto || f.t, c: "var(--s-gram)", size: "xs", i, onclick: () => document.getElementById("g-" + f.id).scrollIntoView({ behavior: "smooth" }) })));
    v.append(nube);
    fichas.forEach(f => v.append(tablaComparada(f)));
  });
})();
