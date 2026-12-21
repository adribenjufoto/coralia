/* Cuatro Idiomas — pantallas: inicio, vocabulario y tarjeta de palabra. */
"use strict";
(() => {
  const C = Cuatro, h = C.h;

  // ---------- secciones de la pantalla de inicio ----------
  C.SECCIONES = [
    { id: "vocab", tag: "Palabras", em: "🗂️", nombre: "Vocabulario", c: "var(--s-vocab)", size: "lg", desc: "Miles de palabras por temas" },
    { id: "frases", tag: "Para hablar", em: "💬", nombre: "Frases del día a día", c: "var(--s-frases)", ink: "#3A2600", size: "lg", desc: "Con tú y con usted" },
    { id: "verbos", tag: "Acciones", em: "🏃", nombre: "Verbos", c: "var(--s-verbos)", size: "lg", desc: "Conjugados en todo" },
    { id: "conectores", tag: "Para unir ideas", em: "🔗", nombre: "Conectores", c: "var(--s-conect)", desc: "pero, sin embargo…" },
    { id: "adjetivos", tag: "Para describir", em: "🎨", nombre: "Adjetivos", c: "var(--s-adj)", desc: "Cómo es todo" },
    { id: "pronombres", tag: "Lo básico", em: "👉", nombre: "Pronombres", c: "var(--s-pron)", desc: "yo, me, mi…" },
    { id: "gramatica", tag: "Cómo funciona", em: "🧩", nombre: "Gramática", c: "var(--s-gram)", desc: "Comparada en 4 idiomas" },
    { id: "dialogos", tag: "Escucha y lee", em: "🗨️", nombre: "Diálogos", c: "#0E7490", desc: "Conversaciones reales" },
    { id: "juegos", tag: "Practica jugando", em: "🎮", nombre: "Juegos", c: "var(--s-juegos)", size: "lg", desc: "Aprende moviendo cosas" },
    { id: "repaso", tag: "Para que no se olvide", em: "🔁", nombre: "Tarjetas de repaso", c: "#0F766E", desc: "Lo que toca hoy" },
    { id: "ciencia", tag: "El método", em: "🧠", nombre: "Cómo aprendes", c: "var(--s-ciencia)", size: "sm", desc: "Los métodos" },
    { id: "progreso", tag: "Tu camino", em: "📈", nombre: "Tu progreso", c: "#64748B", size: "sm", desc: "Racha y temas" }
  ];

  C.burbuja = ({ em, nombre, c, ink, size, href, onclick, ct, meter, i = 0 }) => {
    const b = h(href ? "a" : "button", { class: "burbuja sale " + (size || ""), href: href ? "#/" + href : null, onclick,
      style: `--c:${c};--ink:${ink || "#fff"};--d:${(i * 0.37) % 3}s;--d0:${i * 0.05}s;text-decoration:none` },
      h("span", { class: "em", "aria-hidden": "true" }, em), h("span", { class: "nm" }, nombre), ct ? h("span", { class: "ct" }, ct) : null,
      meter != null ? h("span", { class: "meter", title: Math.round(meter * 100) + "% aprendido" }, h("i", { style: { width: Math.round(meter * 100) + "%" } })) : null);
    return b;
  };

  // ---------- MENÚ DE TARJETAS (inicio) ----------
  // Colores de marca: azul Egeo, arena (letras en rojo) y rojo escarlata
  const PALETA = [["var(--azul)", "#fff", ""], ["var(--arena)", "var(--rojo)", "clara"], ["var(--rojo)", "#fff", ""]];
  function menuTarjetas(pend) {
    const S = C.SECCIONES, n = S.length;
    const guardado = Math.min(n - 1, Math.max(0, Number(sessionStorage.getItem("menu-i")) || 0));
    const cuenta = h("span", { class: "mt-cuenta" }, (guardado + 1) + "/" + n);
    const pista = h("div", { class: "mt-pista" });
    const tarjetas = S.map((sc, i) => {
      const pie = sc.id === "repaso" ? (pend ? pend + " por repasar hoy" : "Nada pendiente hoy") : sc.desc;
      const col = PALETA[i % PALETA.length];
      return h("a", { class: "mt-tarjeta " + col[2], href: "#/" + sc.id, style: `--c:${col[0]};--ink:${col[1]}`,
          onclick: e => { if (i !== actual) { e.preventDefault(); ir(i); } else sessionStorage.setItem("menu-i", i); } },
        h("span", { class: "mt-tag" }, sc.tag || ""),
        h("span", { class: "mt-nombre" }, sc.nombre),
        h("span", { class: "mt-dibujo", "aria-hidden": "true" }, h("span", null, sc.em)),
        h("span", { class: "mt-pie" }, h("span", null, pie), h("span", { class: "mt-entrar", "aria-hidden": "true" }, "→")));
    });
    pista.append(...tarjetas);
    const puntos = h("div", { class: "mt-puntos" }, S.map((sc, i) => h("button", { "aria-label": sc.nombre, style: `--c:${PALETA[i % PALETA.length][0] === "var(--arena)" ? "var(--rojo)" : PALETA[i % PALETA.length][0]}`, onclick: () => ir(i) })));
    let actual = guardado, raf = 0;
    const centroDe = t => t.offsetLeft + t.offsetWidth / 2;
    const ir = (i, suave = true) => { i = Math.max(0, Math.min(n - 1, i)); pista.scrollTo({ left: centroDe(tarjetas[i]) - pista.clientWidth / 2, behavior: suave ? "smooth" : "auto" }); };
    const pintar = () => {
      raf = 0;
      const mitad = pista.scrollLeft + pista.clientWidth / 2;
      let mejor = 0, dmin = 1e9;
      tarjetas.forEach((t, i) => {
        const d = (centroDe(t) - mitad) / t.offsetWidth; // -1 izquierda, 0 centro, 1 derecha
        if (Math.abs(d) < dmin) { dmin = Math.abs(d); mejor = i; }
        const k = Math.max(-1.2, Math.min(1.2, d));
        t.style.transform = `rotate(${k * 7}deg) translateY(${Math.abs(k) * 22}px) scale(${1 - Math.abs(k) * 0.08})`;
        t.style.opacity = String(1 - Math.min(1, Math.abs(k)) * 0.25);
      });
      actual = mejor; sessionStorage.setItem("menu-i", mejor);
      cuenta.textContent = (mejor + 1) + "/" + n;
      [...puntos.children].forEach((p, i) => p.classList.toggle("on", i === mejor));
    };
    pista.addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(pintar); }, { passive: true });
    const teclas = e => { if (e.key === "ArrowRight") ir(actual + 1); if (e.key === "ArrowLeft") ir(actual - 1); };
    document.addEventListener("keydown", teclas);
    C.limpiezas && C.limpiezas.push(() => document.removeEventListener("keydown", teclas));
    requestAnimationFrame(() => { ir(guardado, false); pintar(); });
    return h("section", { class: "mt" },
      h("div", { class: "mt-cabeza" }, h("h2", null, "¿Qué te apetece hoy?"), cuenta),
      h("div", { class: "mt-marco" },
        h("button", { class: "mt-flecha izq", "aria-label": "Anterior", onclick: () => ir(actual - 1) }, "‹"),
        pista,
        h("button", { class: "mt-flecha der", "aria-label": "Siguiente", onclick: () => ir(actual + 1) }, "›")),
      puntos,
      h("p", { class: "mt-ayuda" }, "Desliza para ver más · toca para entrar"));
  }

  // ---------- INICIO ----------
  C.ruta("", async v => {
    C.migas([["Inicio", ""]]);
    const hora = new Date().getHours();
    const saludo = hora < 13 ? "Buenos días" : hora < 20 ? "Buenas tardes" : "Buenas noches";
    const min = Math.floor(C.dia().min), meta = 30, pend = C.srs.pendientes().length;
    const pct = Math.min(1, min / meta), R = 52, L = 2 * Math.PI * R;
    const ring = h("div", { class: "ring", html: `<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="${R}" fill="none" stroke="var(--surface-2)" stroke-width="12"/><circle cx="60" cy="60" r="${R}" fill="none" stroke="url(#gr)" stroke-width="12" stroke-linecap="round" stroke-dasharray="${L}" stroke-dashoffset="${L * (1 - pct)}"/><defs><linearGradient id="gr"><stop offset="0" stop-color="#1664B0"/><stop offset="1" stop-color="#D21624"/></linearGradient></defs></svg>` },
      h("div", { class: "num" }, h("div", null, min, h("small", null, "de " + meta + " min"))));
    const dias = h("div", { class: "racha", "aria-label": "Últimos 14 días" });
    for (let i = 13; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const k = C.hoy(d), m = (C.prog.dias[k] || {}).min || 0;
      dias.append(h("span", { class: (m >= 5 ? "si " : "") + (i === 0 ? "hoy" : ""), title: k + ": " + Math.floor(m) + " min" }, "LMXJVSD"[(d.getDay() + 6) % 7]));
    }
    // Media hora: fija arriba, solo en el inicio
    v.append(h("section", { class: "mh" },
      h("div", { class: "mh-top" },
        ring,
        h("div", null, h("h1", null, saludo),
          h("p", null, min >= meta ? "Media hora hecha. Lo que sumes es extra." : "Tu media hora: repaso, palabras, verbos y un juego."),
          h("span", { class: "mh-racha" }, "🔥 ", C.racha(), C.racha() === 1 ? " día seguido" : " días seguidos"))),
      h("a", { class: "btn-grande mh-boton", href: "#/sesion" }, "▶ ", min >= meta ? "Seguir un rato más" : "Empezar mi media hora"),
      dias));
    if (C.PRUEBA) v.append(h("a", { class: "mh-opinion", href: "#/opinar" }, "💬 Dar mi opinión"));
    v.append(menuTarjetas(pend));
    // Frase y palabra del día (cambian cada día, iguales todo el día)
    try {
      const [cats, V] = await Promise.all([C.datos("frases"), C.vocab()]);
      const semilla = Number(C.hoy().replace(/-/g, ""));
      const frases = cats.flatMap(c => c.frases), f = frases[semilla % frases.length];
      const ws = Object.values(V.palabras).filter(w => /^(el|la) /.test(w.es) && w.gd), w = ws[(semilla * 7) % ws.length];
      v.append(h("div", { style: { display: "grid", gap: "16px", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", marginTop: "6px" } },
        h("div", { class: "panel" }, h("div", { class: "seccion-titulo", style: { margin: "0 0 6px" } }, "💬 Frase del día"),
          C.bloqueFrase({ es: C.formaFrase(f.es, "tu"), de: C.formaFrase(f.de, "tu"), en: f.en, fr: C.formaFrase(f.fr, "tu") }, f.p ? { de: String(f.p.de).split("||")[0], en: f.p.en, fr: String(f.p.fr).split("||")[0] } : {})),
        h("div", { class: "panel", style: { display: "flex", flexDirection: "column", gap: "10px" } }, h("div", { class: "seccion-titulo", style: { margin: 0 } }, "🔤 Palabra del día"),
          h("button", { class: "ficha g-" + w.gd, style: { boxShadow: "none", background: "var(--surface-2)" }, onclick: () => C.abrirPalabra(w) },
            h("span", { class: "em" }, w.em), h("span", { class: "es" }, C.palabra(w.es, "es", w.ge)), ...C.activos().map(l => h("span", { class: "de" }, C.palabra(w[l], l, w["g" + l[0]])))),
          w.mn ? h("div", { class: "mnemo" }, h("span", { class: "em" }, "💡"), h("div", null, w.mn)) : null)));
    } catch (e) {}
  });

  // ---------- VOCABULARIO ----------
  let VOC = null;
  C.vocab = async () => {
    if (VOC) return VOC;
    const d = await C.datos("vocab");
    const padre = {};
    const recorrer = (nodo, ruta) => {
      nodo.ruta = ruta;
      nodo.todas = [...nodo.palabras];
      nodo.palabras.forEach(p => { padre[p] = nodo; });
      nodo.hijos.forEach(hj => { recorrer(hj, ruta.concat(hj)); nodo.todas.push(...hj.todas); });
    };
    d.categorias.forEach(c => recorrer(c, [c]));
    VOC = { ...d, padre };
    return VOC;
  };
  const dominio = ids => ids.length ? ids.reduce((s, id) => s + C.srs.nivel("v:" + id), 0) / (ids.length * 3) : 0;

  C.ruta("vocab/*", async (v, partes) => {
    const V = await C.vocab();
    let nodo = null, ruta = [];
    for (const p of partes) {
      const lista = nodo ? nodo.hijos : V.categorias;
      nodo = lista.find(x => x.id === p);
      if (!nodo) return C.ir("vocab");
      ruta.push(nodo);
    }
    C.migas([["Inicio", ""], ["Vocabulario", "vocab"], ...ruta.map((n, i) => [n.em + " " + n.nombre, "vocab/" + partes.slice(0, i + 1).join("/")])]);
    const color = ruta[0] ? ruta[0].color : "var(--s-vocab)";
    if (!nodo) {
      const total = Object.keys(V.palabras).length;
      v.append(h("div", { class: "cab" }, h("div", null, h("h1", null, h("span", { class: "em" }, "🗂️"), "Vocabulario"),
        h("p", null, total.toLocaleString("es") + " palabras en " + V.categorias.length + " temas. Pincha una burbuja para abrirla: cada una se divide en temas más concretos hasta llegar a las palabras.")),
        buscador(V)));
      v.append(leyendaGenero());
      const nube = h("div", { class: "nube" });
      V.categorias.forEach((c, i) => nube.append(C.burbuja({ em: c.em, nombre: c.nombre, c: c.color, href: "vocab/" + c.id, ct: c.todas.length + " palabras", meter: dominio(c.todas), i, size: c.todas.length > 150 ? "lg" : "" })));
      v.append(nube);
      return;
    }
    v.append(h("div", { class: "cab" },
      h("div", null, h("h1", null, h("span", { class: "em" }, nodo.em), nodo.nombre), h("p", null, nodo.todas.length + " palabras · " + Math.round(dominio(nodo.todas) * 100) + "% aprendido")),
      h("div", { class: "fila-btn" },
        h("a", { class: "btn prim", href: "#/repaso/v/" + partes.join("/"), style: { textDecoration: "none" } }, "🔁 Tarjetas de este tema"),
        h("a", { class: "btn", href: "#/juegos/" + partes.join("/"), style: { textDecoration: "none" } }, "🎮 Jugar con este tema"))));
    if (nodo.hijos.length) {
      const nube = h("div", { class: "nube" });
      nodo.hijos.forEach((hj, i) => nube.append(C.burbuja({ em: hj.em, nombre: hj.nombre, c: color, href: "vocab/" + partes.concat(hj.id).join("/"), ct: hj.todas.length + " palabras", meter: dominio(hj.todas), i, size: "sm" })));
      v.append(nube);
    }
    if (nodo.palabras.length) {
      if (nodo.hijos.length) v.append(h("div", { class: "seccion-titulo" }, "Más palabras de " + nodo.nombre.toLowerCase()));
      else v.append(leyendaGenero());
      v.append(rejilla(nodo.palabras.map(id => V.palabras[id])));
    }
  });

  function leyendaGenero() {
    return h("div", { class: "leyenda", style: { margin: "0 0 14px" } },
      ...["m", "f", "n", "pl"].map(g => h("span", { class: "mascota g-" + g }, h("b", null, C.MASCOTA[g].em), { m: "der · le · el", f: "die · la · la", n: "das (neutro)", pl: "plural" }[g])),
      h("span", null, "Cada género tiene siempre su color y su personaje: imagina la palabra junto a él."));
  }

  function buscador(V) {
    const res = h("div");
    const inp = h("input", { type: "search", placeholder: "Busca en cualquier idioma: «llave», «Schlüssel», «key», «clé»…", "aria-label": "Buscar palabra", id: "buscar-vocab" });
    const box = h("div", { style: { flex: "1 1 320px", maxWidth: "560px", minWidth: 0 } }, h("label", { class: "buscador" }, "🔎", inp), res);
    inp.addEventListener("input", () => {
      const q = C.norm(inp.value);
      res.replaceChildren();
      if (q.length < 2) return;
      const hits = Object.values(V.palabras).filter(w => ["es", "de", "en", "fr"].some(l => C.norm(w[l]).includes(q))).slice(0, 24);
      res.append(h("div", { class: "rejilla", style: { marginTop: "12px" } }, hits.length ? hits.map(ficha) : h("p", { class: "muted" }, "No encuentro esa palabra.")));
    });
    return box;
  }

  function ficha(w) {
    const lv = C.srs.nivel("v:" + w.id);
    const prim = C.activos()[0];
    return h("button", { class: "ficha g-" + (w["g" + prim[0]] || w.gd || ""), onclick: () => C.abrirPalabra(w) },
      h("span", { class: "lvl l" + lv, title: ["sin ver", "empezando", "en camino", "aprendida"][lv] }),
      h("span", { class: "em" }, w.em),
      h("span", { class: "es" }, C.palabra(w.es, "es", w.ge)),
      h("span", { class: "de" }, C.palabra(w[prim], prim, w["g" + prim[0]])));
  }
  C.ficha = ficha;
  function rejilla(ws) { return h("div", { class: "rejilla" }, ws.map(ficha)); }

  // Frase de ejemplo automática y correcta: «¿Dónde está…?»
  C.ejemploPalabra = w => {
    if (w.pt === "ninguna") return null;
    const esArt = /^(el|la|los|las) /i.test(w.es), deArt = /^(der|die|das) /i.test(w.de);
    if (!esArt || !deArt) return null;
    const plEs = w.ge === "pl", plDe = w.gd === "pl", plEn = w.gen === "pl", plFr = w.gf === "pl";
    const en = /^the /i.test(w.en) ? w.en : null;
    return {
      es: (plEs ? "¿Dónde están " : "¿Dónde está ") + w.es + "?",
      de: (plDe ? "Wo sind " : "Wo ist ") + w.de + "?",
      en: en ? (plEn ? "Where are " : "Where is ") + en + "?" : null,
      fr: /^(le|la|les|l')/i.test(w.fr) ? (plFr ? "Où sont " : "Où est ") + w.fr + " ?" : null
    };
  };

  // Reglas de terminación que delatan el género alemán (ver ficha de gramática «Adivinar der/die/das»)
  const REGLAS_DE = [
    [/(ung|heit|keit|schaft|ion|tät)$/, "f", "Las palabras que acaban en -ung, -heit, -keit, -schaft, -ion o -tät son siempre femeninas"],
    [/(chen|lein)$/, "n", "Las que acaban en -chen o -lein son siempre neutras, aunque sean personas (das Mädchen)"],
    [/(ment|um)$/, "n", "Las que acaban en -ment o -um suelen ser neutras"],
    [/(ling|ismus|or)$/, "m", "Las que acaban en -ling, -ismus u -or suelen ser masculinas"],
    [/(ie|ik|ur|enz|anz)$/, "f", "Las que acaban en -ie, -ik, -ur, -enz o -anz suelen ser femeninas"]
  ];
  function pistaGenero(w) {
    if (!C.activos().includes("de") || !w.gd || w.gd === "pl") return null;
    const nombre = w.de.replace(/^(der|die|das) /, "").split(" ").pop();
    for (const [re, g, txt] of REGLAS_DE) {
      const m = nombre.match(re);
      if (m) return h("div", { class: "mnemo", style: { background: "var(--" + g + "-soft)" } }, h("span", { class: "em" }, C.MASCOTA[g].em),
        h("div", null, h("b", { style: { color: "var(--" + g + ")" } }, (w.gd === g ? "Pista de género: " : "¡Excepción! ")), txt + (w.gd === g ? "." : ", pero esta no lo es.")));
    }
    return null;
  }

  C.abrirPalabra = w => {
    const filas = h("div", { class: "trad" });
    for (const l of C.activos()) {
      const g = l === "en" ? null : w["g" + l[0]];
      filas.append(h("div", { class: "trad-fila g-" + (g || "") },
        C.codigo(l),
        h("div", null, h("div", { class: "w" }, C.palabra(w[l], l, g)),
          h("div", { class: "extra" }, C.pron(w.p && w.p[l]),
            l === "de" && w.pl ? h("span", null, " · plural: ", C.palabra(w.pl, "de", "pl")) : null,
            l === "de" && w.ch ? h("span", null, " · ", h("span", { class: "badge ch" }, "CH"), " ", w.ch) : null),
          g && g !== "pl" ? h("div", { style: { marginTop: "4px" } }, C.mascota(g)) : null),
        C.btnVoz(w[l], l)));
    }
    const ej = C.ejemploPalabra(w);
    const ejBox = ej ? h("div", { class: "ejemplo" }, h("h4", null, "Úsala en una frase"),
      ...["es", ...C.activos()].filter(l => ej[l]).map(l => h("div", { class: "ej-fila" }, C.codigo(l), h("div", null, ej[l]), l === "es" ? h("span") : C.btnVoz(ej[l], l, "sm")))) : null;
    const s = C.srs.ver("v:" + w.id);
    const notas = h("div", { class: "fila-btn", style: { marginTop: "18px" } },
      h("span", { class: "muted", style: { alignSelf: "center", fontSize: "14px" } }, s ? "Próximo repaso: " + C.srs.proxima(s) : "Aún no la estás repasando."),
      h("button", { class: "btn", onclick: () => { C.srs.nota("v:" + w.id, 0); C.aviso("La repasarás muy pronto"); cerrar(); } }, "🤔 Aún no me la sé"),
      h("button", { class: "btn ok", onclick: () => { C.srs.nota("v:" + w.id, 2); C.sonido("bien"); C.aviso("¡Apuntada! Te la preguntaré " + C.srs.proxima(C.srs.ver("v:" + w.id))); cerrar(); } }, "✅ Me la sé"));
    const cerrar = C.modal(h("div", null,
      h("div", { class: "palabra-top" }, h("div", { class: "em" }, w.em),
        h("div", null, h("h2", null, C.palabra(w.es, "es", w.ge)), w.nota ? h("p", { class: "muted", style: { margin: "4px 0 0" } }, w.nota) : null)),
      filas,
      w.mn ? h("div", { class: "mnemo" }, h("span", { class: "em" }, "💡"), h("div", null, h("b", null, "Truco para recordarla: "), w.mn)) : null,
      pistaGenero(w),
      ejBox, notas));
    if (C.activos().includes("de")) setTimeout(() => C.hablar(w.de, "de"), 250);
  };
})();
