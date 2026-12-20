/* Cuatro Idiomas — tarjetas de repaso, la media hora diaria, progreso y métodos. */
"use strict";
(() => {
  const C = Cuatro, h = C.h;
  const mayus = t => t ? t.charAt(0).toUpperCase() + t.slice(1) : t;
  const TIPOS = ["v", "f", "vb", "c", "a"];

  // ---------- material para las tarjetas ----------
  let IDX = null;
  async function indice() {
    if (IDX) return IDX;
    const [V, F, VB, CO, AD] = await Promise.all([C.vocab(), C.datos("frases"), C.verbos(), C.datos("conectores"), C.datos("adjetivos")]);
    const f = {}; F.forEach(c => c.frases.forEach(x => { f[x.id] = x; }));
    const c = {}; CO.forEach(g => g.items.forEach(x => { c[x.id] = x; }));
    const a = {}; AD.forEach(g => g.items.forEach(x => { a[x.id] = x; }));
    IDX = { v: V.palabras, f, vb: VB.porId, c, a, V };
    return IDX;
  }
  const partes = clave => { const i = clave.indexOf(":"); return [clave.slice(0, i), clave.slice(i + 1)]; };

  // Dibuja la tarjeta: devuelve {frente, dorso}
  function tarjeta(clave, X) {
    const [tipo, id] = partes(clave), L = C.langJuego();
    if (tipo === "v") {
      const w = X.v[id]; if (!w) return null;
      const reconocer = C.srs.nivel(clave) >= 2 && Math.random() < 0.35;
      const g = w["g" + L[0]];
      return {
        frente: reconocer ? h("div", { class: "pregunta" }, h("span", { class: "em" }, w.em), C.palabra(w[L], L, g), C.btnVoz(w[L], L)) : h("div", { class: "pregunta" }, h("span", { class: "em" }, w.em), C.palabra(w.es, "es", w.ge)),
        pista: reconocer ? "¿Qué significa? Dilo en voz alta antes de darle la vuelta." : "¿Cómo se dice en " + C.NOMBRE_ES[L] + (/^(el|la|los|las) /.test(w.es) && L !== "en" ? ", con su artículo" : "") + "? Dilo en voz alta.",
        dorso: () => { C.hablar(w[L], L); const t = h("div", { class: "trad" }); for (const l of C.activos()) { const gg = w["g" + l[0]]; t.append(h("div", { class: "trad-fila g-" + (l === "en" ? "" : gg || "") }, C.codigo(l), h("div", null, h("div", { class: "w" }, C.palabra(w[l], l, gg)), h("div", { class: "extra" }, C.pron(w.p && w.p[l]), l === "de" && w.pl ? " · plural: " + w.pl : "")), C.btnVoz(w[l], l))); } return h("div", null, reconocer ? h("h3", { style: { fontSize: "22px", marginBottom: "8px" } }, "= ", w.es) : null, t, w.mn ? h("div", { class: "mnemo" }, h("span", { class: "em" }, "💡"), h("div", null, h("b", null, "Truco: "), w.mn)) : null); }
      };
    }
    if (tipo === "f") {
      const f = X.f[id]; if (!f) return null;
      const k = C.tieneDos(f) && Math.random() < 0.4 ? "usted" : "tu";
      const fx = { es: C.formaFrase(f.es, k), de: C.formaFrase(f.de, k), en: f.en, fr: C.formaFrase(f.fr, k) };
      const pr = l => f.p && f.p[l] ? String(f.p[l]).split("||")[k === "usted" ? 1 : 0]?.trim() || f.p[l] : null;
      return { frente: h("div", { class: "pregunta" }, h("span", { class: "em" }, f.em || "💬"), fx.es, C.tieneDos(f) ? h("span", { class: "badge comun" }, k === "tu" ? "de tú" : "de usted") : null), pista: "Dila en " + C.NOMBRE_ES[L] + " en voz alta.", dorso: () => { C.hablar(fx[L], L); return C.bloqueFrase(fx, { de: pr("de"), en: pr("en"), fr: pr("fr") }); } };
    }
    if (tipo === "vb") {
      const v = X.vb[id]; if (!v) return null;
      const c = Conj[L](v[L]);
      const tiempos = Object.values(Conj.TIEMPOS[L]).flat().filter(t => t[2]);
      const [tid, tn] = C.azar(tiempos); const i = Math.floor(Math.random() * 6);
      const forma = Conj.texto(c.forms[tid][i]).replace(" … ", " ");
      return { frente: h("div", { class: "pregunta" }, h("span", { class: "em" }, v.em), v.etq, h("span", { class: "badge comun" }, tn), h("span", { class: "badge irr" }, Conj.P[L][i])), pista: "Conjúgalo en " + C.NOMBRE_ES[L] + ": " + Conj.P[L][i] + " …",
        dorso: () => { C.hablar(Conj.P[L][i].split("/")[0] + " " + forma, L); return h("div", null, h("div", { class: "trad-fila" }, C.codigo(L), h("div", { class: "w" }, Conj.P[L][i] + " ", ...c.forms[tid][i].map(s => s.c ? h("span", { class: s.c }, s.t) : s.t)), C.btnVoz(Conj.P[L][i].split("/")[0] + " " + forma, L)), h("a", { href: "#/verbo/" + v.id, class: "btn", style: { marginTop: "10px", textDecoration: "none" } }, "Ver todas las formas →")); } };
    }
    if (tipo === "c") {
      const c = X.c[id]; if (!c) return null;
      return { frente: h("div", { class: "pregunta" }, h("span", { class: "em" }, "🔗"), c.es), pista: "¿Cómo se dice en " + C.NOMBRE_ES[L] + "? Intenta decir una frase con él.",
        dorso: () => { C.hablar(c[L], L); return h("div", null, h("div", { class: "fila-btn", style: { gap: "14px" } }, ...C.activos().map(l => h("span", null, C.codigo(l), " ", h("b", null, c[l]), " ", C.pron(c.p && c.p[l])))), c.ej && c.ej[0] ? C.bloqueFrase(c.ej[0], c.ej[0].p) : null, c.nota ? h("div", { class: "nota-orden" }, "💡 ", c.nota) : null); } };
    }
    if (tipo === "a") {
      const a = X.a[id]; if (!a) return null;
      return { frente: h("div", { class: "pregunta" }, h("span", { class: "em" }, a.em), a.es), pista: "¿Y en " + C.NOMBRE_ES[L] + "? ¿Te acuerdas del contrario?",
        dorso: () => { C.hablar(a[L], L); return h("div", null, h("div", { class: "fila-btn", style: { gap: "14px" } }, ...C.activos().map(l => h("span", null, C.codigo(l), " ", h("b", null, a[l]), " ", C.pron(a["p" + l]), " ", C.btnVoz(a[l], l, "sm")))), a.contrario ? h("p", { class: "muted" }, "Contrario: ", a.contrario) : null, a.ej_es ? C.bloqueFrase({ es: a.ej_es, de: a.ej_de, en: a.ej_en, fr: a.ej_fr }) : null); } };
    }
    return null;
  }

  // Sesión de tarjetas (sirve para el repaso y para la media hora)
  async function sesionTarjetas(caja, claves, { fin, titulo } = {}) {
    const X = await indice();
    const cola = claves.filter(k => TIPOS.includes(partes(k)[0]) && tarjeta(k, X));
    if (!cola.length) { caja.append(h("div", { class: "tarjeta-srs grande-centro" }, h("span", { class: "em" }, "🎉"), h("h2", null, "No queda nada por repasar"), h("p", { class: "muted" }, "Vuelve mañana o aprende palabras nuevas de un tema."))); fin && fin(0, 0); return; }
    let hechas = 0, ok = 0; const total = cola.length;
    const barra = h("div", { class: "barra" }, h("i", { style: { width: "0%" } })), cnt = h("span", { class: "muted", style: { fontWeight: 700 } }, "0 / " + total);
    const zona = h("div");
    caja.append(h("div", { class: "marcador" }, titulo ? h("b", null, titulo) : null, cnt, barra), zona);
    while (cola.length) {
      const k = cola.shift(); const t = tarjeta(k, X); if (!t) continue;
      const nueva = !C.srs.ver(k);
      const card = h("div", { class: "tarjeta-srs" }, nueva ? h("span", { class: "badge top", style: { alignSelf: "flex-start" } }, "✨ nueva") : null, t.frente, h("p", { class: "muted", style: { margin: 0 } }, t.pista));
      const ver = h("button", { class: "btn-grande", style: { alignSelf: "center", marginTop: "auto" } }, "👀 Ver respuesta");
      card.append(ver); zona.replaceChildren(card); ver.focus();
      await new Promise(res => { const kb = e => { if ((e.key === " " || e.key === "Enter") && !e.target.matches("input,textarea,select")) { e.preventDefault(); listo(); } }; const listo = () => { removeEventListener("keydown", kb); res(); }; ver.onclick = listo; addEventListener("keydown", kb); C.limpiezas.push(() => removeEventListener("keydown", kb)); });
      ver.remove();
      card.append(t.dorso());
      const notas = h("div", { class: "notas" });
      const q = await new Promise(res => {
        const kb = e => { if (["1", "2", "3", "4"].includes(e.key) && !e.target.matches("input,textarea,select")) elige(+e.key - 1); };
        const elige = n => { removeEventListener("keydown", kb); res(n); };
        [[0, "Otra vez", "n0"], [1, "Difícil", "n1"], [2, "Bien", "n2"], [3, "Fácil", "n3"]].forEach(([n, txt, cls]) => notas.append(h("button", { class: cls, onclick: () => elige(n) }, txt, h("small", null, (n + 1) + " · " + C.srs.sig(k, n)))));
        addEventListener("keydown", kb); C.limpiezas.push(() => removeEventListener("keydown", kb));
        card.append(notas);
      });
      C.srs.nota(k, q); C.sonido(q === 0 ? "mal" : "bien");
      if (q === 0) cola.splice(Math.min(3, cola.length), 0, k); else { hechas++; if (q >= 2) ok++; }
      barra.firstChild.style.width = Math.round(hechas / total * 100) + "%"; cnt.textContent = hechas + " / " + total;
    }
    fin && fin(ok, total);
  }
  C.sesionTarjetas = sesionTarjetas;

  // ---------- REPASO ----------
  C.ruta("repaso", async v => vistaRepaso(v, []));
  C.ruta("repaso/*", async (v, scope) => vistaRepaso(v, scope));
  async function vistaRepaso(v, scope) {
    C.migas([["Inicio", ""], ["Tarjetas de repaso", "repaso"]]);
    let claves = C.srs.pendientes().filter(k => TIPOS.includes(partes(k)[0]));
    let titulo = "Repaso de hoy";
    if (scope[0] === "dificiles") {
      titulo = "Tus palabras difíciles";
      claves = Object.entries(C.prog.items).filter(([k, s]) => TIPOS.includes(partes(k)[0]) && (s.fail || 0) >= 1).sort((a, b) => (b[1].fail || 0) - (a[1].fail || 0)).slice(0, 30).map(([k]) => k);
    }
    if (scope[0] === "v") {
      const V = await C.vocab(); let n = null;
      for (const p of scope.slice(1)) { const l = n ? n.hijos : V.categorias; n = l.find(x => x.id === p) || n; }
      if (n) {
        titulo = n.em + " " + n.nombre;
        const pend = n.todas.filter(id => { const s = C.srs.ver("v:" + id); return s && s.due <= Date.now(); }).map(id => "v:" + id);
        const nuevas = n.todas.filter(id => !C.srs.ver("v:" + id)).slice(0, C.prog.prefs.nuevasDia || 12).map(id => "v:" + id);
        claves = [...pend, ...nuevas];
      }
    }
    v.append(h("div", { class: "cab" }, h("div", null, h("h1", null, h("span", { class: "em" }, "🔁"), titulo),
      h("p", null, "Primero intenta acordarte tú (en voz alta); luego mira la respuesta y di con sinceridad cómo te ha ido. Lo que te cuesta vuelve pronto; lo que sabes, cada vez más tarde.")),
      C.selectorLangJuego(() => dispatchEvent(new HashChangeEvent("hashchange")))));
    v.append(h("p", { class: "kbd muted", style: { fontSize: "13px" } }, "Teclado: espacio para ver la respuesta · 1 Otra vez · 2 Difícil · 3 Bien · 4 Fácil"));
    const caja = h("div"); v.append(caja);
    sesionTarjetas(caja, C.barajar(claves), { fin: (ok, total) => { if (total) { C.confeti(60); caja.append(h("div", { class: "feedback bien" }, "¡Repaso terminado! " + total + " tarjetas. Vuelve mañana: las que sabes aparecerán más tarde.")); } } });
  }

  // ---------- LA MEDIA HORA ----------
  const PASOS = [
    { id: "repaso", em: "🔁", nombre: "Repaso", min: 8 },
    { id: "nuevas", em: "✨", nombre: "Palabras nuevas", min: 7 },
    { id: "verbo", em: "🏃", nombre: "Verbo del día", min: 4 },
    { id: "frases", em: "🎭", nombre: "Frases", min: 4 },
    { id: "conector", em: "🔗", nombre: "Conectores", min: 3 },
    { id: "juego", em: "🎮", nombre: "Juego", min: 4 },
    { id: "fin", em: "🏁", nombre: "Resumen", min: 0 }
  ];
  C.ruta("sesion", async v => {
    C.migas([["Inicio", ""], ["Mi media hora", "sesion"]]);
    const V = await C.vocab();
    const hoy = C.hoy();
    let tema = C.prog.prefs.temaHoy && C.prog.prefs.temaHoy.dia === hoy ? C.prog.prefs.temaHoy.id : null;
    const inicio = Date.now(), okIni = C.dia().ok, nuevasIni = C.dia().nuevas;
    const reloj = h("span", { class: "reloj" }, "0:00");
    const stepper = h("div", { class: "nube", style: { gap: "10px", justifyContent: "flex-start", padding: "6px 0" } });
    const caja = h("div");
    v.append(h("div", { class: "cab" }, h("div", null, h("h1", null, h("span", { class: "em" }, "⏱️"), "Mi media hora"), h("p", null, "Siete pasos cortos que mezclan repaso, palabras nuevas, verbos, frases y un juego. Puedes saltarte cualquier paso.")),
      h("div", { style: { display: "flex", alignItems: "center", gap: "10px" } }, reloj, C.selectorLangJuego(() => {}))), stepper, caja);
    const t = setInterval(() => { const s = Math.floor((Date.now() - inicio) / 1000); reloj.textContent = Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }, 1000);
    C.limpiezas.push(() => clearInterval(t));
    let paso = 0;
    const pintarPasos = () => { stepper.replaceChildren(...PASOS.map((p, i) => h("span", { class: "pill", style: { opacity: i < paso ? .55 : 1, outline: i === paso ? "3px solid var(--swiss)" : "none", background: i < paso ? "var(--ok-soft)" : "var(--surface)" } }, (i < paso ? "✅ " : p.em + " ") + p.nombre))); };
    const saltar = (res) => h("button", { class: "btn", style: { marginTop: "14px" }, onclick: res }, "Saltar este paso ⏭️");
    // elegir tema
    if (!tema) {
      const cats = V.categorias.map(c => ({ c, pct: c.todas.filter(id => C.srs.ver("v:" + id)).length / c.todas.length }));
      const sugeridas = cats.sort((a, b) => a.pct - b.pct);
      await new Promise(res => {
        const nube = h("div", { class: "nube" });
        sugeridas.forEach(({ c }, i) => nube.append(C.burbuja({ em: c.em, nombre: c.nombre, c: c.color, size: "sm", i, ct: c.todas.filter(id => !C.srs.ver("v:" + id)).length + " por aprender", onclick: () => { tema = c.id; C.prog.prefs.temaHoy = { dia: hoy, id: c.id }; C.guardar(); res(); } })));
        caja.replaceChildren(h("div", { class: "tablero" }, h("h2", { style: { fontSize: "26px", marginBottom: "6px" } }, "¿De qué tema aprendemos palabras hoy?"), h("p", { class: "muted" }, "Te sugiero primero los que menos has visto."), nube));
      });
    }
    const nodo = V.categorias.find(c => c.id === tema) || V.categorias[0];
    const corre = async (fn) => { caja.replaceChildren(); pintarPasos(); await fn(); paso++; };
    // 1 repaso
    await corre(() => new Promise(async res => {
      const claves = C.barajar(C.srs.pendientes().filter(k => TIPOS.includes(partes(k)[0]))).slice(0, 25);
      caja.append(h("h2", { style: { fontSize: "24px", margin: "6px 0 10px" } }, "🔁 Repaso: lo que toca hoy"));
      if (!claves.length) { caja.append(h("p", { class: "muted" }, "Hoy no tienes nada pendiente. ¡Pasamos a lo nuevo!")); setTimeout(res, 1200); return; }
      caja.append(saltar(res));
      await sesionTarjetas(caja, claves, {}); res();
    }));
    // 2 nuevas
    await corre(() => new Promise(async res => {
      const nuevas = nodo.todas.filter(id => !C.srs.ver("v:" + id)).slice(0, Math.max(6, (C.prog.prefs.nuevasDia || 12) - (C.dia().nuevas - nuevasIni)));
      caja.append(h("h2", { style: { fontSize: "24px", margin: "6px 0 4px" } }, "✨ Palabras nuevas: " + nodo.em + " " + nodo.nombre), h("p", { class: "muted" }, "Primero míralas con calma (dibujo, color del género y sonido). Luego te las pregunto."));
      const ws = nuevas.map(id => V.palabras[id]);
      caja.append(h("div", { class: "rejilla" }, ws.map(C.ficha)));
      const seguir = h("button", { class: "btn-grande", style: { marginTop: "16px" } }, "Ya las he mirado: ¡pregúntame! →");
      caja.append(seguir, saltar(res));
      await new Promise(r => { seguir.onclick = r; });
      caja.replaceChildren();
      await sesionTarjetas(caja, nuevas.map(id => "v:" + id), {}); res();
    }));
    // 3 verbo del día
    await corre(() => new Promise(async res => {
      const VB = await C.verbos();
      const pend = VB.lista.filter(x => x.top && !C.srs.ver("vb:" + x.id));
      const x = (pend.length ? pend : VB.lista).sort((a, b) => (C.srs.ver("vb:" + a.id)?.due || 0) - (C.srs.ver("vb:" + b.id)?.due || 0))[0];
      caja.append(h("h2", { style: { fontSize: "24px", margin: "6px 0 4px" } }, "🏃 Verbo del día: " + x.etq + " " + x.em), h("p", { class: "muted" }, "Juega a colocar cada forma en su persona. Después tienes el verbo completo en su ficha."));
      const box = h("div"); caja.append(box, saltar(res));
      C.juegosImpl.conjugar(box, { rondas: 2, scope: ["v", x.id], fin: () => { C.srs.nota("vb:" + x.id, 2); box.append(h("a", { href: "#/verbo/" + x.id, class: "btn", target: "_self", style: { textDecoration: "none", marginTop: "10px" } }, "Ver la ficha completa de «" + x.etq + "»")); setTimeout(res, 900); } });
    }));
    // 4 frases
    await corre(() => new Promise(res => {
      const dictado = new Date().getDate() % 2 === 0;
      caja.append(h("h2", { style: { fontSize: "24px", margin: "6px 0 10px" } }, dictado ? "🎧 Dictado de frases" : "🎭 ¿Qué dirías?"));
      const box = h("div"); caja.append(box, saltar(res));
      C.juegosImpl[dictado ? "dictado" : "situacion"](box, { rondas: 4, fin: () => res() });
    }));
    // 5 conectores
    await corre(() => new Promise(res => {
      caja.append(h("h2", { style: { fontSize: "24px", margin: "6px 0 10px" } }, "🔗 Conectores: rellena el hueco"));
      const box = h("div"); caja.append(box, saltar(res));
      C.juegosImpl.hueco(box, { rondas: 3, fin: () => res() });
    }));
    // 6 juego visual del tema
    await corre(() => new Promise(res => {
      const j = C.azar(["cajas", "parejas", "escucha", "memoria", "escribir", "verdadero", "plurales"]);
      const info = C.JUEGOS.find(x => x.id === j);
      caja.append(h("h2", { style: { fontSize: "24px", margin: "6px 0 10px" } }, info.em + " " + info.nombre + " · " + nodo.nombre));
      const box = h("div"); caja.append(box, saltar(res));
      C.juegosImpl[j](box, { scope: [nodo.id], rondas: j === "parejas" ? 2 : j === "verdadero" ? 12 : 8, fin: () => res() });
    }));
    // 7 resumen
    clearInterval(t);
    paso = PASOS.length - 1; pintarPasos();
    const mins = Math.round((Date.now() - inicio) / 60000);
    C.confeti(); C.sonido("fin");
    caja.replaceChildren(h("div", { class: "tablero" }, h("div", { class: "grande-centro" },
      h("span", { class: "em" }, "🏆"), h("h2", { style: { fontSize: "34px" } }, "¡Media hora hecha!"),
      h("div", { class: "fila-btn", style: { justifyContent: "center" } },
        h("span", { class: "pill" }, "⏱️ " + mins + " min"), h("span", { class: "pill" }, "✅ " + (C.dia().ok - okIni) + " aciertos"), h("span", { class: "pill" }, "✨ " + (C.dia().nuevas - nuevasIni) + " cosas nuevas"), h("span", { class: "pill" }, "🔥 " + C.racha() + " días seguidos")),
      h("p", { class: "muted", style: { maxWidth: "52ch" } }, "Lo que has estudiado hoy se fija mientras duermes. Mañana te preguntaré justo lo que estés a punto de olvidar."),
      h("div", { class: "fila-btn", style: { justifyContent: "center" } }, h("a", { class: "btn prim", href: "#/juegos", style: { textDecoration: "none" } }, "🎮 Seguir jugando"), h("a", { class: "btn", href: "#/", style: { textDecoration: "none" } }, "🏠 Inicio")))));
  });

  // ---------- PROGRESO ----------
  C.ruta("progreso", async v => {
    C.migas([["Inicio", ""], ["Tu progreso", "progreso"]]);
    const V = await C.vocab(), VB = await C.verbos();
    const items = C.prog.items;
    const cuenta = pref => { let a = 0, b = 0, c = 0; for (const [k, s] of Object.entries(items)) if (k.startsWith(pref)) { if (s.b >= 5) a++; else if (s.b >= 3) b++; else c++; } return [a, b, c]; };
    const [va, vbb, vc] = cuenta("v:");
    const tile = (em, n, txt) => h("div", { class: "panel", style: { display: "flex", alignItems: "center", gap: "14px" } }, h("span", { style: { fontSize: "40px" } }, em), h("div", null, h("div", { style: { font: "800 30px var(--font-display)" } }, n), h("div", { class: "muted", style: { fontSize: "14px" } }, txt)));
    v.append(h("div", { class: "cab" }, h("div", null, h("h1", null, h("span", { class: "em" }, "📈"), "Tu progreso"), h("p", null, "Una palabra está «aprendida» cuando la has acertado varias veces seguidas con días de separación."))));
    v.append(h("div", { style: { display: "grid", gap: "14px", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))" } },
      tile("🟢", va, "palabras aprendidas"), tile("🟠", vbb + vc, "palabras en camino"), tile("🏃", Object.keys(items).filter(k => k.startsWith("vb:")).length + " / " + VB.lista.length, "verbos practicados"),
      tile("💬", Object.keys(items).filter(k => k.startsWith("f:")).length, "frases practicadas"), tile("🔥", C.racha(), "días seguidos"), tile("🏆", C.prog.records.contrarreloj || 0, "récord en contrarreloj")));
    // calendario de las últimas 12 semanas
    const cal = h("div", { style: { display: "grid", gridTemplateColumns: "repeat(12, 1fr)", gap: "4px", maxWidth: "520px" } });
    const d0 = new Date(); d0.setDate(d0.getDate() - 83);
    for (let sem = 0; sem < 12; sem++) {
      const col = h("div", { style: { display: "grid", gap: "4px" } });
      for (let dia = 0; dia < 7; dia++) { const d = new Date(d0); d.setDate(d0.getDate() + sem * 7 + dia); const m = (C.prog.dias[C.hoy(d)] || {}).min || 0; col.append(h("span", { title: C.hoy(d) + ": " + Math.round(m) + " min", style: { aspectRatio: 1, borderRadius: "4px", background: m >= 30 ? "#E0262F" : m >= 15 ? "#F07B5A" : m >= 5 ? "#F8C3A8" : "var(--surface-2)" } })); }
      cal.append(col);
    }
    // lo que más se te resiste
    const dificiles = Object.entries(items).filter(([k, s]) => k.startsWith("v:") && (s.fail || 0) >= 1).sort((a, b) => (b[1].fail || 0) - (a[1].fail || 0)).slice(0, 12);
    if (dificiles.length) {
      v.append(h("div", { class: "seccion-titulo" }, "🧗 Lo que más se te resiste", h("a", { class: "btn prim", href: "#/repaso/dificiles", style: { textDecoration: "none", marginLeft: "auto", fontSize: "14px" } }, "🔁 Repasarlas ahora")),
        h("div", { class: "rejilla" }, dificiles.map(([k]) => V.palabras[k.slice(2)]).filter(Boolean).map(C.ficha)));
    }
    v.append(h("div", { class: "seccion-titulo" }, "🗓️ Tus últimas 12 semanas"), h("div", { class: "panel" }, cal, h("p", { class: "muted", style: { fontSize: "13px", margin: "10px 0 0" } }, "Más rojo = más minutos ese día. 30 minutos = rojo suizo.")));
    v.append(h("div", { class: "seccion-titulo" }, "🗂️ Cómo vas en cada tema"));
    const lista = h("div", { style: { display: "grid", gap: "10px" } });
    V.categorias.forEach(c => {
      const n = c.todas.length, l3 = c.todas.filter(id => C.srs.nivel("v:" + id) === 3).length, l12 = c.todas.filter(id => [1, 2].includes(C.srs.nivel("v:" + id))).length;
      lista.append(h("a", { href: "#/vocab/" + c.id, class: "panel", style: { display: "grid", gridTemplateColumns: "40px 1fr auto", gap: "12px", alignItems: "center", textDecoration: "none", color: "inherit", padding: "12px 16px" } },
        h("span", { style: { fontSize: "28px" } }, c.em), h("div", null, h("b", null, c.nombre), h("div", { class: "barra", style: { marginTop: "6px", display: "flex" } }, h("i", { style: { width: (l3 / n * 100) + "%", background: "var(--ok)", borderRadius: 0 } }), h("i", { style: { width: (l12 / n * 100) + "%", background: "var(--warn)", borderRadius: 0 } }))),
        h("span", { class: "muted", style: { fontVariantNumeric: "tabular-nums", fontSize: "14px" } }, l3 + " / " + n)));
    });
    v.append(lista);
    v.append(h("div", { class: "seccion-titulo" }, "⚙️ Ajustes"), h("div", { class: "panel", style: { display: "flex", flexWrap: "wrap", gap: "18px", alignItems: "center" } },
      h("label", null, "Palabras nuevas al día: ", h("select", { id: "sel-nuevas", onchange: e => { C.prog.prefs.nuevasDia = +e.target.value; C.guardar(); } }, ...[6, 8, 10, 12, 15, 20, 25].map(n => h("option", { value: n, selected: C.prog.prefs.nuevasDia === n }, n)))),
      h("label", null, h("input", { type: "checkbox", id: "chk-sonido", checked: C.prog.prefs.sonido, onchange: e => { C.prog.prefs.sonido = e.target.checked; C.guardar(); } }), " Sonidos de acierto y fallo")));
  });

  // ---------- CÓMO APRENDES (métodos con base científica) ----------
  const METODOS = [
    { em: "📆", c: "#E0262F", t: "Repetición espaciada", p: "Olvidamos siguiendo una curva (Ebbinghaus, 1885). Repasar justo cuando estás a punto de olvidar fija la palabra con mucho menos esfuerzo. La app usa cajas de Leitner: cada acierto espacia el siguiente repaso (1, 2, 4, 7, 15, 30… días).", d: "Tarjetas de repaso y paso 1 de tu media hora" },
    { em: "🧠", c: "#6D4AE8", t: "Recuerdo activo", p: "Intentar recordar antes de ver la respuesta graba mejor que releer (el «efecto test» de Roediger y Karpicke, 2006). Por eso la app siempre te pregunta primero.", d: "Tarjetas, ¿Qué dirías?, Escríbela tú" },
    { em: "🖼️", c: "#0D9F9A", t: "Imagen + palabra", p: "La teoría de la codificación dual (Paivio) dice que lo que se guarda como palabra y como imagen se recuerda mejor. Cada palabra lleva su dibujo y los juegos usan a veces solo el dibujo.", d: "Toda la app, Escucha y toca, Memoria" },
    { em: "🐻", c: "#1D5FE0", t: "Color y personaje para el género", p: "Asociar cada género a un color y a un personaje fijo (oso der, flor die, bebé das) crea una imagen mental que arrastra el artículo con la palabra.", d: "Tarjetas de palabras y Cajas der · die · das" },
    { em: "🔑", c: "#F0A30A", t: "Palabra clave", p: "Atkinson (1975): unir el sonido de la palabra extranjera a una palabra conocida y a una imagen graciosa. «Schlüssel» suena a «chulo»: un chulo con su llave.", d: "Los trucos 💡 de algunas palabras" },
    { em: "🏠", c: "#16A34A", t: "Palacio de la memoria", p: "El método de los lugares, usado desde la antigua Grecia: colocar cada palabra en un sitio de un espacio que conoces. Recorrer el sitio te devuelve las palabras.", d: "Etiqueta la escena y las burbujas de La casa" },
    { em: "🔀", c: "#C628B8", t: "Mezclar temas", p: "Practicar mezclando temas y tipos de ejercicio (intercalado, Rohrer y Taylor) cuesta un poco más en el momento, pero se recuerda mejor a largo plazo.", d: "Tu media hora y el modo Mezcla de los juegos" },
    { em: "🧱", c: "#4B4FD8", t: "Frases enteras", p: "Los hablantes nativos usan bloques ya hechos («Ich hätte gern…», «Ça me va»). Aprender frases completas da fluidez más rápido que palabras sueltas.", d: "Frases del día a día y Construye la frase" },
    { em: "✍️", c: "#2B7A8C", t: "Producir, no solo reconocer", p: "Escribir o decir la palabra (efecto de generación) la fija más que elegirla entre opciones. Por eso puedes ocultar cualquier frase y escribirla tú.", d: "El botón ✍️ de las frases y Escríbela tú" },
    { em: "🗣️", c: "#EF5B2A", t: "Repetir en voz alta", p: "Decir las frases en voz alta, imitando el audio (shadowing), entrena la boca y el oído a la vez. Hazlo siempre que veas el botón de audio.", d: "Botones 🔊 de toda la app" },
    { em: "😴", c: "#64748B", t: "Estudiar por la tarde y dormir", p: "El sueño consolida lo aprendido durante el día. Estudiar por la tarde y repasar al día siguiente es una combinación excelente.", d: "Tu media hora al llegar a casa" },
    { em: "🔥", c: "#F07B5A", t: "Poco y todos los días", p: "Treinta minutos diarios valen más que tres horas un domingo: el cerebro necesita espacios entre sesiones. La racha te ayuda a no cortar el hábito.", d: "La racha de días seguidos" }
  ];
  C.ruta("ciencia", async v => {
    C.migas([["Inicio", ""], ["Cómo aprendes", "ciencia"]]);
    v.append(h("div", { class: "cab" }, h("div", null, h("h1", null, h("span", { class: "em" }, "🧠"), "Cómo aprendes con esta app"), h("p", null, "Cada parte de la app aplica un método de memoria estudiado. Aquí tienes cuáles y dónde los usas."))));
    v.append(h("div", { class: "metodos" }, METODOS.map(m => h("div", { class: "metodo-card", style: { "--c": m.c } }, h("span", { class: "em" }, m.em), h("h3", null, m.t), h("p", null, m.p), h("span", { class: "donde" }, "📍 " + m.d)))));
    v.append(h("div", { class: "seccion-titulo" }, "🗣️ Cómo leer la pronunciación"), h("div", { class: "panel" }, h("p", { style: { margin: 0, maxWidth: "75ch" } },
      "Debajo de cada palabra verás cómo suena, escrito con letras españolas. En MAYÚSCULAS va la sílaba fuerte. ",
      h("b", null, "Alemán: "), "«j» suave como en «jamón» dicho flojito; «ü» y «ö» son la «i» y la «e» con los labios de «u» y «o»; la «r» final suena casi como «a» (Lehrer ≈ LE-ra). ",
      h("b", null, "Inglés: "), "«z» como la z de España (think ≈ zink); «d» suave entre vocales (the ≈ de). ",
      h("b", null, "Francés: "), "«ü» como en alemán; «ö» es una «e» con labios de «o»; «an/on/en» son vocales nasales (la n casi no se oye); «y» como la «ll» argentina (je ≈ ye). Siempre puedes pulsar 🔊 para oírla de verdad.")));
  });
})();
