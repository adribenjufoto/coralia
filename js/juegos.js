/* Cuatro Idiomas — juegos visuales. Cada juego es una función (caja, opciones) que llama a opciones.fin(aciertos, total). */
"use strict";
(() => {
  const C = Cuatro, h = C.h;
  const mayus = t => t ? t.charAt(0).toUpperCase() + t.slice(1) : t;

  // ---------- idioma que se entrena en los juegos ----------
  C.langJuego = () => {
    const pref = C.prog.prefs.juegoLang || "mix", act = C.activos();
    return pref === "mix" || !act.includes(pref) ? C.azar(act) : pref;
  };
  function selectorLang(alCambiar) {
    const actual = C.prog.prefs.juegoLang || "mix";
    const ops = [...C.activos().map(l => [l, C.codigo(l), " " + C.NOMBRE[l]]), ["mix", "🔀 Mezcla"]];
    return h("div", { class: "seg", "aria-label": "Idioma que entrenas" }, ...ops.map(([k, ...t]) => h("button", { "aria-pressed": String(actual === k), onclick: () => { C.prog.prefs.juegoLang = k; C.guardar(); alCambiar(); } }, ...t)));
  }

  // ---------- catálogo ----------
  C.JUEGOS = [
    { id: "situacion", em: "🎭", nombre: "¿Qué dirías?", desc: "Mira la escena y elige la frase que dirías tú.", metodo: "recuerdo activo", c: "#E0890A" },
    { id: "cajas", em: "📦", nombre: "Cajas der · die · das", desc: "Arrastra cada palabra a la caja de su género.", metodo: "color + personaje", c: "#1D5FE0" },
    { id: "construir", em: "🧱", nombre: "Construye la frase", desc: "Ordena las fichas para formar la frase.", metodo: "frases enteras", c: "#4B4FD8" },
    { id: "parejas", em: "🔗", nombre: "Une las parejas", desc: "Une cada dibujo con su palabra.", metodo: "imagen + palabra", c: "#0D9F9A" },
    { id: "escucha", em: "👂", nombre: "Escucha y toca", desc: "Oyes una palabra y tocas su dibujo.", metodo: "oído + imagen", c: "#C628B8" },
    { id: "memoria", em: "🃏", nombre: "Memoria", desc: "Da la vuelta a las cartas y encuentra las parejas.", metodo: "memoria visual", c: "#6D4AE8" },
    { id: "hueco", em: "🧩", nombre: "Rellena el hueco", desc: "Arrastra el conector que falta en la frase.", metodo: "contexto", c: "#EF5B2A" },
    { id: "conjugar", em: "🏃", nombre: "Conjuga arrastrando", desc: "Lleva cada forma del verbo a su persona.", metodo: "patrones", c: "#7C3AED" },
    { id: "etiqueta", em: "🏷️", nombre: "Etiqueta la escena", desc: "Pon cada palabra en su sitio del dibujo.", metodo: "palacio de la memoria", c: "#16A34A" },
    { id: "contrarios", em: "↔️", nombre: "Contrarios", desc: "Une cada adjetivo con su contrario.", metodo: "pares opuestos", c: "#5BA314" },
    { id: "escribir", em: "✍️", nombre: "Escríbela tú", desc: "Ves el dibujo y escribes la palabra.", metodo: "producción activa", c: "#2B7A8C" },
    { id: "contrarreloj", em: "⏱️", nombre: "Contrarreloj", desc: "60 segundos. ¿Cuántas aciertas?", metodo: "velocidad", c: "#E0262F" }
  ];
  C.juegosImpl = {};

  // ---------- arrastrar y soltar (con ratón, dedo o «tocar y tocar») ----------
  const DnD = { sel: null };
  const quitarSel = () => { if (DnD.sel) DnD.sel.classList.remove("sel"); DnD.sel = null; };
  function arrastrable(el, alSoltar) {
    el._alSoltar = alSoltar; el.tabIndex = 0;
    el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); quitarSel(); DnD.sel = el; el.classList.add("sel"); } });
    el.addEventListener("pointerdown", e => {
      if (e.button !== 0 || el.classList.contains("bloq")) return;
      e.preventDefault();
      const r = el.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
      let fantasma = null, sobre = null, movido = false;
      const mover = ev => {
        if (!movido && Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) > 6) {
          movido = true;
          fantasma = el.cloneNode(true); fantasma.classList.add("arrastrando");
          Object.assign(fantasma.style, { position: "fixed", left: r.left + "px", top: r.top + "px", width: r.width + "px", pointerEvents: "none", zIndex: 90, margin: 0 });
          document.body.append(fantasma); el.style.opacity = ".3";
        }
        if (!movido) return;
        fantasma.style.left = ev.clientX - dx + "px"; fantasma.style.top = ev.clientY - dy + "px";
        const t = document.elementFromPoint(ev.clientX, ev.clientY)?.closest("[data-drop]");
        if (t !== sobre) { sobre?.classList.remove("encima"); sobre = t; sobre?.classList.add("encima"); }
      };
      const soltar = () => {
        removeEventListener("pointermove", mover); removeEventListener("pointerup", soltar);
        if (fantasma) fantasma.remove(); el.style.opacity = "";
        sobre?.classList.remove("encima");
        if (movido && sobre) { quitarSel(); alSoltar(sobre); }
        else if (!movido) { const era = DnD.sel === el; quitarSel(); if (!era) { DnD.sel = el; el.classList.add("sel"); } }
      };
      addEventListener("pointermove", mover); addEventListener("pointerup", soltar);
    });
  }
  function destino(el) {
    el.dataset.drop = "1";
    el.addEventListener("click", () => { if (DnD.sel) { const s = DnD.sel; quitarSel(); s._alSoltar(el); } });
    return el;
  }

  // ---------- material ----------
  // Prioriza lo que toca repasar y lo que fallas (repetición espaciada), luego lo nuevo, y mezcla.
  function priorizar(lista, pref, clave = x => x.id) {
    const now = Date.now();
    const peso = x => { const s = C.srs.ver(pref + clave(x)); if (!s) return 1 + Math.random(); if (s.due <= now) return 3 + Math.random() + (s.fail || 0) * 0.3; return Math.random() * 0.8; };
    return lista.map(x => [peso(x), x]).sort((a, b) => b[0] - a[0]).map(p => p[1]);
  }
  async function palabras(scope, filtro = () => true) {
    const V = await C.vocab();
    let nodo = null;
    for (const p of scope || []) { const l = nodo ? nodo.hijos : V.categorias; const n = l.find(x => x.id === p); if (!n) break; nodo = n; }
    const ids = nodo ? nodo.todas : Object.keys(V.palabras);
    return ids.map(id => V.palabras[id]).filter(w => w.em && !/^[0-9️⃣🔟🔢]/.test(w.em) && filtro(w));
  }
  const sinArticulo = (t, l) => l === "de" ? t.replace(/^(der|die|das) /, "") : l === "fr" ? t.replace(/^(le |la |les |l')/, "") : l === "en" ? t.replace(/^the /, "") : t;
  const esNombre = w => /^(el|la|los|las) /.test(w.es);

  // ---------- marco común de un juego ----------
  function marcador(caja, total) {
    let n = 0, ok = 0;
    const barra = h("div", { class: "barra" }, h("i", { style: { width: "0%" } }));
    const txt = h("span", { class: "pill" }, "⭐ 0");
    const ronda = h("span", { class: "muted", style: { fontWeight: 700, fontVariantNumeric: "tabular-nums" } }, "1 / " + total);
    caja.append(h("div", { class: "marcador" }, ronda, barra, txt));
    return {
      marcar(acierto) { n++; if (acierto) ok++; barra.firstChild.style.width = Math.round(n / total * 100) + "%"; txt.textContent = "⭐ " + ok; ronda.textContent = Math.min(n + 1, total) + " / " + total; C.sonido(acierto ? "bien" : "mal"); },
      get ok() { return ok; }, get n() { return n; }
    };
  }
  const esperar = ms => new Promise(r => setTimeout(r, ms));
  function botonSiguiente(zona) { return new Promise(r => { const b = h("button", { class: "btn prim", style: { marginTop: "14px" }, onclick: () => r() }, "Siguiente →"); zona.append(b); b.focus(); }); }

  // ================================================================ ¿QUÉ DIRÍAS?
  C.juegosImpl.situacion = async (caja, { rondas = 8, fin, scope }) => {
    const [sits, cats] = await Promise.all([C.datos("situaciones"), C.datos("frases")]);
    const frases = {}; cats.forEach(c => c.frases.forEach(f => { frases[f.id] = { ...f, cat: c.id }; }));
    let lista = sits.filter(s => frases[s.frase] && (!scope || !scope[0] || frases[s.frase].cat === scope[0]));
    if (lista.length < 4) lista = sits.filter(s => frases[s.frase]);
    lista = priorizar(lista, "f:", s => s.frase).slice(0, rondas);
    const m = marcador(caja, lista.length);
    const tab = h("div", { class: "tablero" }); caja.append(tab);
    for (const s of lista) {
      const L = C.langJuego(), f = frases[s.frase];
      const texto = fx => mayus(C.formaFrase(fx[L], "tu"));
      const otras = C.barajar(sits.filter(x => x.id !== s.id && frases[x.frase])).slice(0, 3).map(x => frases[x.frase]);
      const ops = C.barajar([f, ...otras]);
      tab.replaceChildren(
        h("div", { class: "escena", "aria-hidden": "true" }, s.escena, h("div", null, h("span", { class: "bocadillo" }, "💭 " + s.texto))),
        h("p", { class: "muted", style: { textAlign: "center", margin: "10px 0 0" } }, "¿Qué dirías en ", h("b", null, C.NOMBRE_ES[L]), "?"));
      const zona = h("div", { class: "opciones" }); tab.append(zona);
      const acierto = await new Promise(res => ops.forEach(o => zona.append(h("button", { class: "opcion", onclick: e => {
        const bien = o.id === f.id;
        [...zona.children].forEach(b => b.disabled = true);
        e.currentTarget.classList.add(bien ? "bien" : "mal");
        if (!bien) [...zona.children][ops.indexOf(f)].classList.add("bien");
        res(bien);
      } }, C.codigo(L), texto(o)))));
      m.marcar(acierto); C.srs.juego("f:" + f.id, acierto);
      C.hablar(texto(f), L);
      tab.append(h("div", { class: "feedback " + (acierto ? "bien" : "mal") }, acierto ? "¡Eso es! " : "Se diría así: ", texto(f)),
        C.bloqueFrase({ es: C.formaFrase(f.es, "tu"), de: C.formaFrase(f.de, "tu"), en: f.en, fr: C.formaFrase(f.fr, "tu") }, f.p ? { de: String(f.p.de).split("||")[0], en: f.p.en, fr: String(f.p.fr).split("||")[0] } : {}, { titulo: "En los cuatro idiomas" }));
      await botonSiguiente(tab);
    }
    fin(m.ok, lista.length);
  };

  // ================================================================ CAJAS DE GÉNERO
  C.juegosImpl.cajas = async (caja, { rondas = 12, fin, scope }) => {
    let L = C.langJuego(); if (L === "en") L = C.activos().includes("de") ? "de" : C.activos().includes("fr") ? "fr" : "de";
    const campo = L === "de" ? "gd" : "gf";
    const ws = priorizar(await palabras(scope, w => ["m", "f", "n"].includes(w[campo]) && esNombre(w)), "v:").slice(0, rondas);
    if (!ws.length) return fin(0, 0);
    const m = marcador(caja, ws.length);
    const generos = L === "de" ? [["m", "der"], ["f", "die"], ["n", "das"]] : [["m", "le"], ["f", "la"]];
    const tab = h("div", { class: "tablero" });
    const cola = h("div", { style: { minHeight: "120px", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: "8px" } });
    const nota = h("p", { class: "muted", style: { textAlign: "center", margin: 0 } }, L === "de" ? "Arrastra la palabra a su caja (o tócala y toca la caja). Imagínala junto al personaje." : "En francés: ¿le o la? Con l' delante no se nota… ¡pruébate!");
    const cajas = h("div", { class: "cajas" });
    const dentro = {};
    generos.forEach(([g, art]) => { dentro[g] = h("div", { class: "dentro" }); cajas.append(destino(h("div", { class: "caja g-" + g, "data-g": g }, h("span", { class: "masc" }, C.MASCOTA[g].em), h("span", { class: "lbl" }, art), dentro[g]))); });
    tab.append(nota, cola, cajas); caja.append(tab);
    for (const w of ws) {
      const palabra = sinArticulo(w[L], L);
      const ficha = h("div", { class: "ficha-mov", style: { fontSize: "26px", padding: "14px 22px" } }, h("span", { style: { fontSize: "40px" } }, w.em), palabra);
      cola.replaceChildren(ficha, h("span", { class: "muted", style: { fontSize: "14px" } }, w.es.replace(/^(el|la|los|las) /, "")));
      const acierto = await new Promise(res => arrastrable(ficha, destinoEl => {
        const g = destinoEl.dataset.g, bien = g === w[campo];
        ficha.classList.add("bloq", bien ? "bien" : "mal");
        if (!bien) { const correcta = cajas.querySelector(`[data-g="${w[campo]}"]`); correcta.animate([{ transform: "scale(1)" }, { transform: "scale(1.08)" }, { transform: "scale(1)" }], { duration: 500, iterations: 2 }); }
        res(bien);
      }));
      m.marcar(acierto); C.srs.juego("v:" + w.id, acierto);
      dentro[w[campo]].prepend(h("span", { style: acierto ? null : { outline: "2px solid var(--bad)" } }, w.em + " " + palabra));
      C.hablar(w[L], L);
      cola.append(h("div", { class: "feedback " + (acierto ? "bien" : "mal") }, acierto ? "¡Bien! " : "Era ", C.palabra(w[L], L, w[campo])));
      await esperar(acierto ? 900 : 1900);
    }
    fin(m.ok, ws.length);
  };

  // ================================================================ CONSTRUYE LA FRASE
  async function fuentesFrases(scope) {
    const out = [];
    if (!scope || !scope.length || scope[0] === "frases") {
      const cats = await C.datos("frases");
      cats.forEach(c => c.frases.forEach(f => { const de = C.formaFrase(f.de, "tu"); if (de.split(" ").length >= 3 && !/[…]/.test(de)) out.push({ id: "f:" + f.id, es: C.formaFrase(f.es, "tu"), de, en: f.en, fr: C.formaFrase(f.fr, "tu") }); }));
    }
    if (!scope || !scope.length || scope[0] === "conectores") {
      const g = await C.datos("conectores");
      g.forEach(gr => gr.items.forEach(c => (c.ej || []).forEach(e => out.push({ id: "c:" + c.id, es: e.es, de: e.de, en: e.en, fr: e.fr }))));
    }
    if (!scope || !scope.length || scope[0] === "gramatica") {
      const g = await C.datos("gramatica");
      g.filter(x => !x.cols).forEach(x => x.r.forEach(r => { if (r[1] && r[1].split(" ").length >= 3) out.push({ id: "g:" + x.id, es: r[0], de: r[1], en: r[2], fr: r[3] }); }));
    }
    return out;
  }
  C.juegosImpl.construir = async (caja, { rondas = 6, fin, scope }) => {
    const lista = C.barajar(await fuentesFrases(scope)).filter(f => f.de && f.de.split(" ").length <= 11).slice(0, rondas);
    const m = marcador(caja, lista.length);
    const tab = h("div", { class: "tablero" }); caja.append(tab);
    for (const f of lista) {
      const L = C.langJuego();
      const sol = f[L].replace(/\s+([?!:;»])/g, " $1").split(" ").filter(Boolean);
      const zonaF = h("div", { class: "zona-frase" }), banco = h("div", { class: "banco" });
      const comprobar = h("button", { class: "btn prim", style: { marginTop: "14px" }, disabled: true }, "Comprobar");
      tab.replaceChildren(h("p", { style: { margin: "0 0 10px", fontSize: "18px" } }, C.codigo("es"), " ", h("b", null, f.es)),
        h("p", { class: "muted", style: { margin: "0 0 12px" } }, "Ordena las fichas en ", C.NOMBRE_ES[L], ". Toca una ficha para ponerla o quitarla."), zonaF, banco, comprobar);
      const fichas = C.barajar(sol.map((t, i) => ({ t, i })));
      const actualiza = () => { comprobar.disabled = banco.children.length > 0; };
      fichas.forEach(x => {
        const el = h("button", { class: "ficha-mov", type: "button" }, x.t);
        el.onclick = () => { (el.parentNode === banco ? zonaF : banco).append(el); C.sonido("clic"); actualiza(); };
        banco.append(el);
      });
      const acierto = await new Promise(res => { comprobar.onclick = () => { const intento = [...zonaF.children].map(e => e.textContent).join(" "); res(C.norm(intento) === C.norm(sol.join(" "))); }; });
      m.marcar(acierto); C.srs.juego(f.id, acierto);
      zonaF.classList.toggle("ok", acierto); comprobar.remove();
      [...zonaF.children].forEach(e => e.disabled = true);
      C.hablar(f[L], L);
      tab.append(h("div", { class: "feedback " + (acierto ? "bien" : "mal") }, acierto ? "¡Perfecta! " : "El orden correcto es: ", mayus(f[L])));
      if (L === "de" && !acierto) tab.append(h("div", { class: "nota-orden" }, "💡 Recuerda: el verbo conjugado va en segundo lugar, y detrás de weil, dass, wenn… se va al final."));
      await botonSiguiente(tab);
    }
    fin(m.ok, lista.length);
  };

  // ================================================================ UNE LAS PAREJAS
  async function paresDe(scope, L, n) {
    if (scope && scope[0] === "pronombres") {
      const t = await C.datos("pronombres"); const col = { de: 1, en: 2, fr: 3 }[L];
      const filas = t.flatMap(x => x.r.map(r => ({ id: "p:" + x.id + ":" + r[0], izq: r[0], dcha: r[col] })));
      const vistos = new Set();
      return C.barajar(filas).filter(p => { const k = p.dcha; if (vistos.has(k)) return false; vistos.add(k); return true; }).slice(0, n);
    }
    const ws = priorizar(await palabras(scope), "v:").slice(0, n * 3);
    const vistos = new Set(); const out = [];
    for (const w of C.barajar(ws)) { if (vistos.has(w.em) || vistos.has(w[L])) continue; vistos.add(w.em); vistos.add(w[L]); out.push({ id: "v:" + w.id, izq: w.em, izqTxt: w.es, dcha: w[L], g: w["g" + L[0]] }); if (out.length >= n) break; }
    return out;
  }
  C.juegosImpl.parejas = async (caja, { rondas = 3, fin, scope }) => {
    let ok = 0, total = 0;
    const m = marcador(caja, rondas * 5);
    const tab = h("div", { class: "tablero" }); caja.append(tab);
    for (let r = 0; r < rondas; r++) {
      const L = C.langJuego(); const pares = await paresDe(scope, L, 5);
      const izq = h("div", { class: "col" }), dcha = h("div", { class: "col" });
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"); svg.setAttribute("class", "lineas");
      const cont = h("div", { class: "parejas" }, izq, dcha); cont.append(svg);
      tab.replaceChildren(h("p", { class: "muted", style: { margin: "0 0 12px" } }, "Toca un elemento de la izquierda y luego su pareja en ", C.NOMBRE_ES[L], "."), cont);
      let activa = null, hechas = 0;
      const linea = (a, b, color) => {
        const R = cont.getBoundingClientRect(), ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
        const l = document.createElementNS("http://www.w3.org/2000/svg", "line");
        l.setAttribute("x1", ra.right - R.left); l.setAttribute("y1", ra.top + ra.height / 2 - R.top); l.setAttribute("x2", rb.left - R.left); l.setAttribute("y2", rb.top + rb.height / 2 - R.top);
        l.setAttribute("stroke", color); l.setAttribute("stroke-width", "4"); l.setAttribute("stroke-linecap", "round"); svg.append(l); return l;
      };
      await new Promise(res => {
        pares.forEach(p => izq.append(h("button", { class: "pareja", "data-id": p.id, onclick: e => { if (e.currentTarget.classList.contains("hecha")) return; izq.querySelectorAll(".activa").forEach(x => x.classList.remove("activa")); activa = e.currentTarget; activa.classList.add("activa"); C.sonido("clic"); } },
          /^\p{Extended_Pictographic}/u.test(p.izq) ? h("span", { class: "em" }, p.izq) : null, /^\p{Extended_Pictographic}/u.test(p.izq) ? h("span", { class: "muted", style: { fontSize: "14px" } }, (p.izqTxt || "").replace(/^(el|la|los|las) /, "")) : p.izq)));
        C.barajar(pares).forEach(p => dcha.append(h("button", { class: "pareja", "data-id": p.id, onclick: e => {
          const b = e.currentTarget; if (!activa || b.classList.contains("hecha")) return;
          const bien = activa.dataset.id === p.id; total++;
          if (bien) {
            ok++; activa.classList.remove("activa"); activa.classList.add("hecha"); b.classList.add("hecha"); linea(activa, b, "var(--ok)"); C.hablar(p.dcha, L); C.srs.juego(p.id, true); hechas++; m.marcar(true);
            activa = null; if (hechas === pares.length) setTimeout(res, 700);
          } else { b.classList.add("mal"); setTimeout(() => b.classList.remove("mal"), 400); C.sonido("mal"); C.srs.juego(activa.dataset.id, false); }
        } }, C.palabra(p.dcha, L, p.g))));
      });
    }
    fin(ok, Math.max(total, ok));
  };

  // ================================================================ ESCUCHA Y TOCA
  C.juegosImpl.escucha = async (caja, { rondas = 10, fin, scope }) => {
    const todas = await palabras(scope);
    const ws = priorizar(todas, "v:").slice(0, rondas);
    const m = marcador(caja, ws.length);
    const tab = h("div", { class: "tablero" }); caja.append(tab);
    for (const w of ws) {
      const L = C.langJuego();
      const otras = C.barajar(todas.filter(x => x.em !== w.em)).slice(0, 3);
      const ops = C.barajar([w, ...otras]);
      const oir = () => C.hablar(w[L], L, 0.85);
      tab.replaceChildren(h("div", { class: "grande-centro" }, h("button", { class: "btn-grande", onclick: oir, style: { background: "linear-gradient(135deg,#D946EF,var(--s-juegos))" } }, "🔊 Escuchar otra vez"), h("p", { class: "muted", style: { margin: 0 } }, "¿Qué has oído en ", C.NOMBRE_ES[L], "? Toca el dibujo.")));
      const zona = h("div", { class: "opciones" }); tab.append(zona);
      await esperar(250); oir();
      const acierto = await new Promise(res => ops.forEach(o => zona.append(h("button", { class: "opcion img", "aria-label": o.es, onclick: e => {
        [...zona.children].forEach(b => b.disabled = true);
        const bien = o.id === w.id; e.currentTarget.classList.add(bien ? "bien" : "mal");
        if (!bien) zona.children[ops.indexOf(w)].classList.add("bien");
        res(bien);
      } }, o.em))));
      m.marcar(acierto); C.srs.juego("v:" + w.id, acierto);
      tab.append(h("div", { class: "feedback " + (acierto ? "bien" : "mal") }, w.em + " ", C.palabra(w[L], L, w["g" + L[0]]), "  ·  ", w.es, w.p && w.p[L] ? h("span", null, "  ", C.pron(w.p[L])) : null));
      await esperar(acierto ? 1300 : 2300);
    }
    fin(m.ok, ws.length);
  };

  // ================================================================ MEMORIA
  C.juegosImpl.memoria = async (caja, { fin, scope }) => {
    const L = C.langJuego();
    const vistos = new Set();
    const ws = priorizar(await palabras(scope), "v:").filter(w => { if (vistos.has(w.em)) return false; vistos.add(w.em); return true; }).slice(0, 6);
    const cartas = C.barajar(ws.flatMap(w => [{ id: w.id, tipo: "img", w }, { id: w.id, tipo: "txt", w }]));
    let intentos = 0, hechas = 0, abiertas = [], bloqueo = false;
    const info = h("p", { class: "muted", style: { margin: "0 0 12px" } }, "Encuentra cada dibujo con su palabra en ", C.NOMBRE_ES[L], ". Intentos: 0");
    const grid = h("div", { class: "memoria" });
    caja.append(h("div", { class: "tablero" }, info, grid));
    await new Promise(res => cartas.forEach(c => {
      const el = h("button", { class: "carta", "aria-label": "Carta" }, h("div", { class: "cara dorso" }, "❓"),
        h("div", { class: "cara frente" }, c.tipo === "img" ? h("span", { class: "em" }, c.w.em) : C.palabra(c.w[L], L, c.w["g" + L[0]])));
      el.onclick = async () => {
        if (bloqueo || el.classList.contains("vuelta")) return;
        el.classList.add("vuelta"); C.sonido("clic"); abiertas.push([el, c]);
        if (c.tipo === "txt") C.hablar(c.w[L], L);
        if (abiertas.length === 2) {
          intentos++; info.lastChild.textContent = "Intentos: " + intentos;
          const [[e1, c1], [e2, c2]] = abiertas; abiertas = [];
          if (c1.id === c2.id && c1.tipo !== c2.tipo) { e1.classList.add("hecha"); e2.classList.add("hecha"); hechas++; C.sonido("bien"); C.srs.juego("v:" + c1.id, true); if (hechas === ws.length) setTimeout(res, 600); }
          else { bloqueo = true; await esperar(900); e1.classList.remove("vuelta"); e2.classList.remove("vuelta"); bloqueo = false; }
        }
      };
      grid.append(el);
    }));
    const puntos = Math.max(0, Math.round(ws.length * (ws.length / Math.max(intentos, ws.length))));
    fin(puntos, ws.length);
  };

  // ================================================================ RELLENA EL HUECO (conectores)
  C.juegosImpl.hueco = async (caja, { rondas = 8, fin }) => {
    const g = await C.datos("conectores");
    const items = g.flatMap(gr => gr.items);
    const casos = [];
    for (const c of items) for (const e of c.ej || []) casos.push({ c, e });
    const lista = priorizar(casos, "c:", x => x.c.id).slice(0, rondas);
    const m = marcador(caja, lista.length);
    const tab = h("div", { class: "tablero" }); caja.append(tab);
    for (const { c, e } of lista) {
      const L = C.langJuego();
      const variantes = c[L].split(/\s*\/\s*/).map(s => s.replace(/[?¿…]/g, "").split(/\s*…\s*/)[0].trim()).filter(Boolean).sort((a, b) => b.length - a.length);
      const frase = e[L];
      const encontrada = variantes.find(vv => new RegExp("(^|[\\s,;:'¿¡–-])(" + vv.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")(?=$|[\\s,;:.!?])", "i").test(frase));
      if (!encontrada) { continue; }
      const re = new RegExp("(^|[\\s,;:'¿¡–-])(" + encontrada.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")(?=$|[\\s,;:.!?])", "i");
      const real = frase.match(re)[2];
      const [antes, despues] = [frase.slice(0, frase.match(re).index + frase.match(re)[1].length), frase.slice(frase.match(re).index + frase.match(re)[0].length)];
      const hueco = destino(h("span", { class: "hueco-txt", style: { display: "inline-block", minWidth: "110px", borderBottom: "3px dashed var(--s-conect)", margin: "0 4px", padding: "0 6px", textAlign: "center", color: "var(--s-conect)", fontWeight: 800 } }, "?"));
      const otras = C.barajar(items.filter(x => x.id !== c.id)).slice(0, 3).map(x => x[L].split(/\s*\/\s*/)[0].replace(/[?¿]/g, "").trim());
      const ops = C.barajar([real, ...otras]);
      const banco = h("div", { class: "banco", style: { justifyContent: "center" } });
      tab.replaceChildren(h("p", { style: { fontSize: "16px", margin: "0 0 6px" } }, C.codigo("es"), " ", e.es),
        h("p", { style: { fontSize: "24px", fontFamily: "var(--font-display)", fontWeight: 700, lineHeight: 1.6, margin: "14px 0" } }, C.codigo(L), " ", antes, hueco, despues), banco,
        h("p", { class: "muted", style: { textAlign: "center" } }, "Arrastra (o toca) el conector que falta."));
      const acierto = await new Promise(res => ops.forEach(o => { const t = h("div", { class: "ficha-mov" }, o); arrastrable(t, () => { hueco.textContent = o; const bien = C.norm(o) === C.norm(real); hueco.style.color = bien ? "var(--ok)" : "var(--bad)"; [...banco.children].forEach(x => x.classList.add("bloq")); t.classList.add(bien ? "bien" : "mal"); res(bien); }); banco.append(t); }));
      m.marcar(acierto); C.srs.juego("c:" + c.id, acierto);
      if (!acierto) hueco.textContent = real + " ✓";
      C.hablar(frase, L);
      tab.append(h("div", { class: "feedback " + (acierto ? "bien" : "mal") }, mayus(frase)), c.nota ? h("div", { class: "nota-orden" }, "💡 ", c.nota) : null);
      await botonSiguiente(tab);
    }
    fin(m.ok, m.n);
  };

  // ================================================================ CONJUGA ARRASTRANDO
  C.juegosImpl.conjugar = async (caja, { rondas = 4, fin, scope }) => {
    const V = await C.verbos();
    let lista = V.lista;
    if (scope && scope[0] === "v") lista = [V.porId[scope[1]]].filter(Boolean);
    else if (scope && scope[0] === "top") lista = V.lista.filter(v => v.top);
    else if (scope && scope[0]) lista = (V.grupos.find(g => g.id === scope[0]) || { items: V.lista }).items;
    lista = priorizar(lista, "vb:");
    let ok = 0, total = 0;
    const tab = h("div", { class: "tablero" }); caja.append(tab);
    for (let r = 0; r < rondas; r++) {
      const v = lista[r % lista.length], L = C.langJuego();
      const c = Conj[L](v[L]);
      const tiempos = Object.values(Conj.TIEMPOS[L]).flat().filter(t => t[2]);
      const [tid, tnombre] = C.azar(tiempos);
      const formas = c.forms[tid].map(s => Conj.texto(s).replace(" … ", " "));
      const pron = Conj.P[L];
      const slots = h("div", { style: { display: "grid", gap: "10px", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))" } });
      const banco = h("div", { class: "banco", style: { justifyContent: "center" } });
      tab.replaceChildren(h("div", { style: { display: "flex", alignItems: "center", gap: "14px", flexWrap: "wrap", marginBottom: "12px" } },
        h("span", { style: { fontSize: "44px" } }, v.em), h("div", null, h("h3", { style: { fontSize: "24px" } }, C.infinitivo(v, L), "  ", h("span", { class: "muted", style: { fontSize: "16px" } }, "(" + v.etq + ")")), h("span", { class: "badge comun" }, tnombre))), slots, banco);
      let pend = 6;
      await new Promise(res => {
        formas.forEach((f, i) => slots.append(destino(h("div", { class: "objeto-slot", "data-i": i, style: { display: "flex", alignItems: "center", gap: "10px", border: "2px dashed var(--line)", borderRadius: "14px", padding: "10px 12px", minHeight: "52px" } }, h("b", { style: { minWidth: "70px", color: "var(--muted)" } }, pron[i]), h("span", { class: "slot-txt" })))));
        C.barajar(formas.map((f, i) => ({ f, i }))).forEach(x => { const t = h("div", { class: "ficha-mov" }, x.f); arrastrable(t, dest => {
          const j = +dest.dataset.i, bien = formas[j] === x.f; total++;
          if (bien && !dest.classList.contains("lleno")) { ok++; dest.classList.add("lleno"); dest.style.borderStyle = "solid"; dest.style.borderColor = "var(--ok)"; dest.style.background = "var(--ok-soft)"; dest.querySelector(".slot-txt").textContent = x.f; t.remove(); C.sonido("bien"); C.hablar(pron[j].split("/")[0] + " " + x.f, L); if (--pend === 0) setTimeout(res, 700); }
          else { t.classList.add("mal"); setTimeout(() => t.classList.remove("mal"), 400); C.sonido("mal"); }
        }); banco.append(t); });
      });
      C.srs.juego("vb:" + v.id, true);
    }
    fin(ok, Math.max(total, ok));
  };

  // ================================================================ ETIQUETA LA ESCENA
  C.juegosImpl.etiqueta = async (caja, { fin, scope }) => {
    const [escenas, V] = await Promise.all([C.datos("escenas"), C.vocab()]);
    let esc = scope && escenas.find(e => e.id === scope[0]);
    if (!esc) esc = await new Promise(res => {
      const nube = h("div", { class: "nube" });
      escenas.forEach((e, i) => nube.append(C.burbuja({ em: e.em, nombre: e.nombre, c: "var(--s-adj)", size: "sm", i, onclick: () => res(e) })));
      nube.prepend(C.burbuja({ em: "🎲", nombre: "Sorpréndeme", c: "var(--s-juegos)", size: "sm", onclick: () => res(C.azar(escenas)) }));
      caja.append(h("div", { class: "tablero" }, h("h3", { style: { fontSize: "22px", marginBottom: "8px" } }, "¿Qué escena quieres etiquetar?"), nube));
    });
    caja.replaceChildren();
    const L = C.langJuego();
    const objs = esc.objetos.filter(o => V.palabras[o.w]);
    let ok = 0, total = 0, pend = objs.length;
    const lienzo = h("div", { class: "escena-etq" }, h("div", { style: { position: "absolute", inset: 0, display: "grid", placeItems: "center", fontSize: "220px", opacity: .08 } }, esc.em));
    const banco = h("div", { class: "banco", style: { justifyContent: "center" } });
    caja.append(h("div", { class: "tablero" }, h("p", { class: "muted", style: { margin: "0 0 12px" } }, esc.em + " " + esc.nombre + ": arrastra cada palabra en " + C.NOMBRE_ES[L] + " a su dibujo. Así la recordarás en su sitio, como en un palacio de la memoria."), lienzo, banco));
    await new Promise(res => {
      objs.forEach(o => { const w = V.palabras[o.w]; lienzo.append(h("div", { class: "objeto", style: { left: o.x + "%", top: o.y + "%" } }, h("span", null, w.em), destino(h("div", { class: "hueco", "data-w": o.w }, "?")))); });
      C.barajar(objs).forEach(o => { const w = V.palabras[o.w]; const t = h("div", { class: "ficha-mov" }, C.palabra(w[L], L, w["g" + L[0]])); arrastrable(t, dest => {
        const bien = dest.dataset.w === o.w; total++;
        if (bien) { ok++; dest.classList.add("bien"); dest.replaceChildren(C.palabra(w[L], L, w["g" + L[0]])); delete dest.dataset.drop; t.remove(); C.sonido("bien"); C.hablar(w[L], L); C.srs.juego("v:" + w.id, true); if (--pend === 0) setTimeout(res, 800); }
        else { t.classList.add("mal"); setTimeout(() => t.classList.remove("mal"), 400); C.sonido("mal"); C.srs.juego("v:" + w.id, false); }
      }); banco.append(t); });
    });
    fin(ok, Math.max(total, ok));
  };

  // ================================================================ CONTRARIOS
  C.juegosImpl.contrarios = async (caja, { rondas = 3, fin, scope }) => {
    const grupos = await C.datos("adjetivos");
    let items = grupos.flatMap(g => g.items.map(a => ({ ...a, g: g.id })));
    const porEs = {}; items.forEach(a => { porEs[a.es] = a; });
    let pares = items.filter(a => a.contrario && porEs[a.contrario] && (!scope || !scope[0] || a.g === scope[0])).map(a => [a, porEs[a.contrario]]);
    if (pares.length < 5) pares = items.filter(a => a.contrario && porEs[a.contrario]).map(a => [a, porEs[a.contrario]]);
    let ok = 0, total = 0;
    const m = marcador(caja, rondas * 5);
    const tab = h("div", { class: "tablero" }); caja.append(tab);
    for (let r = 0; r < rondas; r++) {
      const L = C.langJuego();
      const usados = new Set(); const ronda = [];
      for (const [a, b] of C.barajar(pares)) { if (usados.has(a.es) || usados.has(b.es)) continue; usados.add(a.es); usados.add(b.es); ronda.push([a, b]); if (ronda.length === 5) break; }
      const izq = h("div", { class: "col" }), dcha = h("div", { class: "col" });
      tab.replaceChildren(h("p", { class: "muted", style: { margin: "0 0 12px" } }, "Une cada adjetivo con su contrario (en " + C.NOMBRE_ES[L] + ")."), h("div", { class: "parejas" }, izq, dcha));
      let activa = null, hechas = 0;
      await new Promise(res => {
        ronda.forEach(([a]) => izq.append(h("button", { class: "pareja", "data-k": a.es, onclick: e => { if (e.currentTarget.classList.contains("hecha")) return; izq.querySelectorAll(".activa").forEach(x => x.classList.remove("activa")); activa = e.currentTarget; activa.classList.add("activa"); C.hablar(a[L], L); } }, h("span", { class: "em" }, a.em), a[L])));
        C.barajar(ronda).forEach(([a, b]) => dcha.append(h("button", { class: "pareja", onclick: e => {
          const el = e.currentTarget; if (!activa || el.classList.contains("hecha")) return; total++;
          if (activa.dataset.k === a.es) { ok++; m.marcar(true); activa.classList.replace("activa", "hecha"); el.classList.add("hecha"); C.hablar(b[L], L); C.srs.juego("a:" + a.id, true); activa = null; if (++hechas === ronda.length) setTimeout(res, 600); }
          else { el.classList.add("mal"); setTimeout(() => el.classList.remove("mal"), 400); C.sonido("mal"); }
        } }, h("span", { class: "em" }, b.em), b[L])));
      });
    }
    fin(ok, Math.max(total, ok));
  };

  // ================================================================ ESCRÍBELA TÚ
  C.juegosImpl.escribir = async (caja, { rondas = 8, fin, scope }) => {
    const ws = priorizar(await palabras(scope), "v:").slice(0, rondas);
    const m = marcador(caja, ws.length);
    const tab = h("div", { class: "tablero" }); caja.append(tab);
    for (const w of ws) {
      const L = C.langJuego(), sol = w[L];
      const inp = h("input", { type: "text", autocomplete: "off", spellcheck: "false", lang: L, placeholder: esNombre(w) && L !== "en" ? "Con su artículo (der, die, das / le, la)…" : "Escríbela…", style: { fontSize: "22px", padding: "12px 16px", borderRadius: "14px", border: "2px solid var(--line)", width: "min(520px,100%)", background: "var(--surface)", color: "var(--fg)" } });
      const pista = h("button", { class: "btn", type: "button" }, "💡 Pista");
      tab.replaceChildren(h("div", { class: "grande-centro" }, h("span", { class: "em" }, w.em), h("h3", { style: { fontSize: "24px" } }, w.es), h("p", { class: "muted", style: { margin: 0 } }, "Escríbela en ", C.NOMBRE_ES[L]), inp, h("div", { class: "fila-btn" }, pista, h("button", { class: "btn prim", type: "button", id: "ok-escribir" }, "Comprobar"))));
      inp.focus();
      pista.onclick = () => { inp.placeholder = sol.slice(0, Math.ceil(sol.length / 3)) + "…"; C.hablar(sol, L); };
      const acierto = await new Promise(res => { const go = () => res(C.norm(inp.value) === C.norm(sol)); tab.querySelector("#ok-escribir").onclick = go; inp.onkeydown = e => { if (e.key === "Enter") go(); }; });
      m.marcar(acierto); C.srs.juego("v:" + w.id, acierto);
      C.hablar(sol, L);
      const corr = C.corregir(inp.value, sol);
      tab.querySelector(".grande-centro").append(h("div", { class: "feedback " + (acierto ? "bien" : "mal") }, acierto ? "¡Perfecta! " : "Así: ", C.palabra(sol, L, w["g" + L[0]]), w.p && w.p[L] ? h("span", null, "  ", C.pron(w.p[L])) : null), acierto ? null : corr.el);
      await botonSiguiente(tab.querySelector(".grande-centro"));
    }
    fin(m.ok, ws.length);
  };

  // ================================================================ CONTRARRELOJ
  C.juegosImpl.contrarreloj = async (caja, { fin, scope }) => {
    const todas = await palabras(scope);
    const pool = priorizar(todas, "v:");
    let ok = 0, n = 0, quedan = 60, i = 0, vivo = true;
    const reloj = h("span", { class: "reloj" }, "60"), pts = h("span", { class: "pill" }, "⭐ 0");
    const tab = h("div", { class: "tablero" });
    caja.append(h("div", { class: "marcador" }, reloj, h("span", { class: "muted" }, "segundos"), h("span", { style: { flex: 1 } }), pts), tab);
    const t = setInterval(() => { quedan--; reloj.textContent = quedan; if (quedan <= 10) reloj.style.color = "var(--bad)"; if (quedan <= 0) { vivo = false; clearInterval(t); } }, 1000);
    C.limpiezas.push(() => clearInterval(t));
    while (vivo) {
      const w = pool[i++ % pool.length], L = C.langJuego();
      const otras = C.barajar(todas.filter(x => x.id !== w.id && x[L] !== w[L])).slice(0, 3);
      const ops = C.barajar([w, ...otras]);
      tab.replaceChildren(h("div", { class: "grande-centro", style: { padding: "6px" } }, h("span", { class: "em", style: { fontSize: "80px" } }, w.em), h("b", null, w.es)));
      const zona = h("div", { class: "opciones" }); tab.append(zona);
      const r = await Promise.race([new Promise(res => ops.forEach(o => zona.append(h("button", { class: "opcion", onclick: e => { const bien = o.id === w.id; e.currentTarget.classList.add(bien ? "bien" : "mal"); res(bien); } }, C.codigo(L), C.palabra(o[L], L, o["g" + L[0]]))))), new Promise(res => { const chk = setInterval(() => { if (!vivo) { clearInterval(chk); res(null); } }, 200); })]);
      if (r === null) break;
      n++; if (r) ok++; pts.textContent = "⭐ " + ok; C.sonido(r ? "bien" : "mal"); C.srs.juego("v:" + w.id, r);
      await esperar(r ? 250 : 700);
    }
    clearInterval(t);
    const rec = C.prog.records.contrarreloj || 0;
    if (ok > rec) { C.prog.records.contrarreloj = ok; C.guardar(); C.aviso("🏆 ¡Nuevo récord: " + ok + "!"); }
    fin(ok, Math.max(n, 1), "Récord: " + Math.max(ok, rec) + " aciertos en 60 segundos");
  };

  C.J = { arrastrable, destino, marcador, palabras, priorizar, esperar, botonSiguiente, sinArticulo, esNombre, mayus };

  // ================================================================ PANTALLAS
  C.ruta("juegos", async v => vistaJuegos(v, []));
  C.ruta("juegos/*", async (v, scope) => vistaJuegos(v, scope));
  async function vistaJuegos(v, scope) {
    let titulo = "Juegos";
    if (scope.length) { const V = await C.vocab(); let n = null; for (const p of scope) { const l = n ? n.hijos : V.categorias; n = l.find(x => x.id === p) || n; } if (n) titulo = "Juegos: " + n.nombre; }
    C.migas([["Inicio", ""], ["Juegos", "juegos"]]);
    v.append(h("div", { class: "cab" }, h("div", null, h("h1", null, h("span", { class: "em" }, "🎮"), titulo),
      h("p", null, "Aprende moviendo cosas. Cada juego usa un método de memoria distinto y todo lo que aciertas o fallas alimenta tu repaso: lo que fallas vuelve antes.")),
      h("div", null, h("div", { class: "muted", style: { fontSize: "13px", marginBottom: "6px" } }, "¿Qué idioma entrenas en los juegos?"), selectorLang(() => C.ir(location.hash.slice(2))))));
    const grid = h("div", { class: "juegos" });
    const suf = scope.length ? "/" + scope.join("/") : "";
    C.JUEGOS.forEach(j => grid.append(h("a", { class: "juego-card", href: "#/juego/" + j.id + (["cajas", "parejas", "escucha", "memoria", "escribir", "contrarreloj", "verdadero", "plurales"].includes(j.id) ? suf : ""), style: { "--c": j.c, textDecoration: "none" } },
      h("span", { class: "metodo" }, j.metodo), h("span", { class: "em" }, j.em), h("div", null, h("h3", null, j.nombre), h("p", null, j.desc)))));
    v.append(grid);
  }

  C.ruta("juego/:id", async (v, id) => vistaJuego(v, id, []));
  C.ruta("juego/:id/*", async (v, id, scope) => vistaJuego(v, id, scope));
  function vistaJuego(v, id, scope) {
    const j = C.JUEGOS.find(x => x.id === id); if (!j) return C.ir("juegos");
    C.migas([["Inicio", ""], ["Juegos", "juegos"], [j.em + " " + j.nombre, "juego/" + id]]);
    const caja = h("div");
    const reiniciar = () => vistaRecargar();
    v.append(h("div", { class: "cab" }, h("div", null, h("h1", null, h("span", { class: "em" }, j.em), j.nombre), h("p", null, j.desc, " ", h("span", { class: "badge comun" }, "🧠 " + j.metodo))), selectorLang(reiniciar)), caja);
    C.juegosImpl[id](caja, { scope, fin: (ok, total, extra) => pantallaFin(caja, j, ok, total, extra, scope) });
  }
  function vistaRecargar() { dispatchEvent(new HashChangeEvent("hashchange")); }
  function pantallaFin(caja, j, ok, total, extra, scope) {
    const pct = total ? ok / total : 0;
    const estrellas = pct >= .9 ? "⭐⭐⭐" : pct >= .7 ? "⭐⭐" : pct >= .4 ? "⭐" : "💪";
    if (pct >= .7) { C.confeti(); C.sonido("fin"); }
    caja.replaceChildren(h("div", { class: "tablero" }, h("div", { class: "grande-centro" },
      h("span", { class: "em" }, estrellas), h("h2", { style: { fontSize: "32px" } }, ok + " de " + total),
      h("p", { class: "muted", style: { margin: 0, maxWidth: "50ch" } }, extra || (pct >= .9 ? "¡Impecable! Lo que has acertado volverá dentro de unos días." : pct >= .6 ? "¡Muy bien! Lo que has fallado te lo volveré a preguntar pronto." : "No pasa nada: equivocarse es la mejor forma de que se te quede. Lo fallado vuelve enseguida.")),
      h("div", { class: "fila-btn", style: { justifyContent: "center" } },
        h("button", { class: "btn prim", onclick: vistaRecargar }, "🔁 Otra vez"),
        h("a", { class: "btn", href: "#/juegos", style: { textDecoration: "none" } }, "🎮 Otro juego"),
        h("a", { class: "btn", href: "#/", style: { textDecoration: "none" } }, "🏠 Inicio")))));
  }
  C.selectorLangJuego = selectorLang;
})();
