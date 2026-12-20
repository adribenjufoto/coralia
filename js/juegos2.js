/* Cuatro Idiomas — más juegos: la hora, verdadero o falso, plurales, dictado y números al oído. */
"use strict";
(() => {
  const C = Cuatro, h = C.h, J = C.J;
  C.JUEGOS.push(
    { id: "hora", em: "🕒", nombre: "¿Qué hora es?", desc: "Mira el reloj y elige cómo se dice la hora.", metodo: "imagen + frase", c: "#0F766E" },
    { id: "verdadero", em: "✅", nombre: "¿Verdadero o falso?", desc: "¿La traducción es correcta? Decide rápido.", metodo: "recuerdo rápido", c: "#2563EB" },
    { id: "plurales", em: "👥", nombre: "Plurales alemanes", desc: "Elige el plural correcto de cada palabra.", metodo: "patrones", c: "#8B3FD9" },
    { id: "dictado", em: "🎧", nombre: "Dictado", desc: "Escucha una frase y escríbela.", metodo: "oído + escritura", c: "#B45309" },
    { id: "numeros", em: "🔢", nombre: "Números al oído", desc: "Escucha un número y escríbelo en cifras.", metodo: "oído", c: "#64748B" }
  );

  // ================================================================ ¿QUÉ HORA ES?
  const HORAS = {
    de: ["eins", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf"],
    en: ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"],
    fr: ["une", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix", "onze", "douze"],
    es: ["la una", "las dos", "las tres", "las cuatro", "las cinco", "las seis", "las siete", "las ocho", "las nueve", "las diez", "las once", "las doce"]
  };
  const MINUTOS = [0, 5, 10, 15, 20, 30, 40, 45, 50, 55];
  function horaTexto(lang, hh, mm) {
    const H = HORAS[lang], a = H[hh - 1], b = H[hh % 12];
    const hFr = n => n === 1 ? "une heure" : H[n - 1] + " heures";
    if (lang === "de") {
      const de1 = n => n === 1 ? "ein" : H[n - 1];
      return { 0: "Es ist " + de1(hh) + " Uhr", 5: "fünf nach " + a, 10: "zehn nach " + a, 15: "Viertel nach " + a, 20: "zwanzig nach " + a, 30: "halb " + b, 40: "zwanzig vor " + b, 45: "Viertel vor " + b, 50: "zehn vor " + b, 55: "fünf vor " + b }[mm];
    }
    if (lang === "en") return { 0: a + " o'clock", 5: "five past " + a, 10: "ten past " + a, 15: "quarter past " + a, 20: "twenty past " + a, 30: "half past " + a, 40: "twenty to " + b, 45: "quarter to " + b, 50: "ten to " + b, 55: "five to " + b }[mm];
    if (lang === "fr") { const sig = hh % 12 + 1; return { 0: hFr(hh), 5: hFr(hh) + " cinq", 10: hFr(hh) + " dix", 15: hFr(hh) + " et quart", 20: hFr(hh) + " vingt", 30: hFr(hh) + " et demie", 40: hFr(sig) + " moins vingt", 45: hFr(sig) + " moins le quart", 50: hFr(sig) + " moins dix", 55: hFr(sig) + " moins cinq" }[mm]; }
    const s = n => (n === 1 ? "Es " : "Son ") + HORAS.es[n - 1], sig = hh % 12 + 1;
    return { 0: s(hh) + " en punto", 5: s(hh) + " y cinco", 10: s(hh) + " y diez", 15: s(hh) + " y cuarto", 20: s(hh) + " y veinte", 30: s(hh) + " y media", 40: s(sig) + " menos veinte", 45: s(sig) + " menos cuarto", 50: s(sig) + " menos diez", 55: s(sig) + " menos cinco" }[mm];
  }
  C.horaTexto = horaTexto;
  function reloj(hh, mm) {
    const ang = (v, t) => (v / t) * 2 * Math.PI - Math.PI / 2;
    const am = ang(mm, 60), ah = ang((hh % 12) + mm / 60, 12);
    let marcas = "";
    for (let i = 0; i < 12; i++) { const a = ang(i, 12); marcas += `<line x1="${100 + Math.cos(a) * 78}" y1="${100 + Math.sin(a) * 78}" x2="${100 + Math.cos(a) * 88}" y2="${100 + Math.sin(a) * 88}" stroke="var(--fg)" stroke-width="${i % 3 ? 3 : 6}" stroke-linecap="round"/>`; }
    for (let i = 1; i <= 12; i++) { const a = ang(i, 12); marcas += `<text x="${100 + Math.cos(a) * 64}" y="${100 + Math.sin(a) * 64}" text-anchor="middle" dominant-baseline="central" font-size="15" font-weight="700" fill="var(--muted)">${i}</text>`; }
    return h("div", { style: { width: "220px", height: "220px", margin: "0 auto" }, html: `<svg viewBox="0 0 200 200" width="220" height="220" role="img" aria-label="Reloj"><circle cx="100" cy="100" r="95" fill="var(--surface)" stroke="var(--s-gram)" stroke-width="6"/>${marcas}<line x1="100" y1="100" x2="${100 + Math.cos(ah) * 45}" y2="${100 + Math.sin(ah) * 45}" stroke="var(--fg)" stroke-width="8" stroke-linecap="round"/><line x1="100" y1="100" x2="${100 + Math.cos(am) * 72}" y2="${100 + Math.sin(am) * 72}" stroke="var(--swiss)" stroke-width="5" stroke-linecap="round"/><circle cx="100" cy="100" r="7" fill="var(--fg)"/></svg>` });
  }
  C.juegosImpl.hora = async (caja, { rondas = 8, fin }) => {
    const m = J.marcador(caja, rondas);
    const tab = h("div", { class: "tablero" }); caja.append(tab);
    for (let r = 0; r < rondas; r++) {
      const L = C.langJuego(), hh = 1 + Math.floor(Math.random() * 12), mm = C.azar(MINUTOS);
      const correcta = horaTexto(L, hh, mm);
      const ops = new Set([correcta]);
      while (ops.size < 4) ops.add(horaTexto(L, 1 + Math.floor(Math.random() * 12), C.azar(MINUTOS)));
      const lista = C.barajar([...ops]);
      tab.replaceChildren(reloj(hh, mm), h("p", { class: "muted", style: { textAlign: "center" } }, "¿Qué hora es? Elige en ", C.NOMBRE_ES[L], "."));
      const zona = h("div", { class: "opciones" }); tab.append(zona);
      const ok = await new Promise(res => lista.forEach(t => zona.append(h("button", { class: "opcion", onclick: e => {
        [...zona.children].forEach(b => b.disabled = true);
        const bien = t === correcta; e.currentTarget.classList.add(bien ? "bien" : "mal");
        if (!bien) zona.children[lista.indexOf(correcta)].classList.add("bien");
        res(bien);
      } }, C.codigo(L), J.mayus(t)))));
      m.marcar(ok); C.hablar(correcta, L);
      tab.append(h("div", { class: "feedback " + (ok ? "bien" : "mal") }, "🕒 " + horaTexto("es", hh, mm) + " = ", J.mayus(correcta)),
        L === "de" && mm === 30 ? h("div", { class: "nota-orden" }, "💡 «halb " + HORAS.de[hh % 12] + "» = media hacia las " + (hh % 12 + 1) + ": son las " + hh + " y media.") : null);
      await J.botonSiguiente(tab);
    }
    fin(m.ok, rondas);
  };

  // ================================================================ VERDADERO O FALSO
  C.juegosImpl.verdadero = async (caja, { rondas = 20, fin, scope }) => {
    const todas = await J.palabras(scope);
    const ws = J.priorizar(todas, "v:").slice(0, rondas);
    const m = J.marcador(caja, ws.length);
    const tab = h("div", { class: "tablero" }); caja.append(tab);
    for (const w of ws) {
      const L = C.langJuego(), verdad = Math.random() < 0.5;
      const mostrada = verdad ? w : C.azar(todas.filter(x => x.id !== w.id && x[L] !== w[L]));
      const tarjeta = h("div", { class: "grande-centro", style: { padding: "10px" } },
        h("span", { class: "em" }, w.em), h("h2", { style: { fontSize: "28px" } }, w.es),
        h("div", { style: { fontSize: "24px", fontFamily: "var(--font-display)", fontWeight: 700 } }, "= ", C.palabra(mostrada[L], L, mostrada["g" + L[0]])));
      const si = h("button", { class: "btn ok", style: { fontSize: "22px", padding: "16px 34px" } }, "✅ Sí"), no = h("button", { class: "btn bad", style: { fontSize: "22px", padding: "16px 34px" } }, "❌ No");
      tab.replaceChildren(tarjeta, h("div", { class: "fila-btn", style: { justifyContent: "center" } }, no, si), h("p", { class: "kbd muted", style: { textAlign: "center" } }, "Teclado: ← No · → Sí"));
      C.hablar(mostrada[L], L);
      const resp = await new Promise(res => {
        const kb = e => { if (e.key === "ArrowRight") fin2(true); if (e.key === "ArrowLeft") fin2(false); };
        const fin2 = v => { removeEventListener("keydown", kb); res(v); };
        si.onclick = () => fin2(true); no.onclick = () => fin2(false);
        addEventListener("keydown", kb); C.limpiezas.push(() => removeEventListener("keydown", kb));
      });
      const ok = resp === verdad;
      m.marcar(ok); C.srs.juego("v:" + w.id, ok);
      tab.append(h("div", { class: "feedback " + (ok ? "bien" : "mal") }, ok ? "¡Bien! " : "¡Ojo! ", w.es, " = ", C.palabra(w[L], L, w["g" + L[0]])));
      await J.esperar(ok ? 700 : 1800);
    }
    fin(m.ok, ws.length);
  };

  // ================================================================ PLURALES
  const umlaut = t => t.replace(/(au)(?!.*[aou])/, "äu").replace(/([aou])(?!.*[aou])/, c => ({ a: "ä", o: "ö", u: "ü" }[c]));
  C.juegosImpl.plurales = async (caja, { rondas = 10, fin, scope }) => {
    const ws = J.priorizar(await J.palabras(scope, w => w.pl && /^(der|die|das) /.test(w.de)), "v:").slice(0, rondas);
    const m = J.marcador(caja, ws.length);
    const tab = h("div", { class: "tablero" }); caja.append(tab);
    for (const w of ws) {
      const sing = w.de.replace(/^(der|die|das) /, ""), correcta = w.pl.replace(/^die /, "");
      if (/ /.test(sing)) continue;
      const cand = [sing, sing + "e", sing + "en", sing + "n", sing + "er", sing + "s", umlaut(sing) + "e", umlaut(sing) + "er", umlaut(sing)].filter(x => x !== correcta);
      const ops = C.barajar([correcta, ...C.barajar([...new Set(cand)]).slice(0, 3)]);
      tab.replaceChildren(h("div", { class: "grande-centro", style: { padding: "8px" } }, h("span", { class: "em" }, w.em), h("h2", { style: { fontSize: "30px" } }, C.palabra(w.de, "de", w.gd)), h("p", { class: "muted", style: { margin: 0 } }, w.es + " · ¿cuál es el plural?")));
      const zona = h("div", { class: "opciones" }); tab.append(zona);
      const ok = await new Promise(res => ops.forEach(o => zona.append(h("button", { class: "opcion", onclick: e => {
        [...zona.children].forEach(b => b.disabled = true);
        const bien = o === correcta; e.currentTarget.classList.add(bien ? "bien" : "mal");
        if (!bien) zona.children[ops.indexOf(correcta)].classList.add("bien");
        res(bien);
      } }, h("span", { class: "art-pl" }, "die "), o))));
      m.marcar(ok); C.srs.juego("v:" + w.id, ok); C.hablar(w.pl, "de");
      await J.esperar(ok ? 1000 : 2000);
    }
    fin(m.ok, m.n);
  };

  // ================================================================ DICTADO
  C.juegosImpl.dictado = async (caja, { rondas = 6, fin, scope }) => {
    const cats = await C.datos("frases");
    let fs = cats.filter(c => !scope || !scope[0] || c.id === scope[0]).flatMap(c => c.frases);
    fs = J.priorizar(fs.filter(f => !/[…]/.test(C.formaFrase(f.de, "tu"))), "f:").slice(0, rondas);
    const m = J.marcador(caja, fs.length);
    const tab = h("div", { class: "tablero" }); caja.append(tab);
    for (const f of fs) {
      const L = C.langJuego(), sol = C.formaFrase(f[L], "tu");
      const inp = h("input", { type: "text", autocomplete: "off", spellcheck: "false", lang: L, placeholder: "Escribe lo que oyes…", style: { fontSize: "20px", padding: "12px 16px", borderRadius: "14px", border: "2px solid var(--line)", width: "min(620px,100%)", background: "var(--surface)", color: "var(--fg)" } });
      const oir = () => C.hablar(sol, L), lento = () => C.hablar(sol, L, 0.62);
      tab.replaceChildren(h("div", { class: "grande-centro" }, h("span", { class: "em" }, "🎧"),
        h("div", { class: "fila-btn", style: { justifyContent: "center" } }, h("button", { class: "btn-grande", onclick: oir }, "🔊 Escuchar"), h("button", { class: "btn", onclick: lento }, "🐢 Más despacio")),
        h("p", { class: "muted", style: { margin: 0 } }, "Escribe la frase en ", C.NOMBRE_ES[L], ". Las mayúsculas, tildes y signos no cuentan."), inp,
        h("button", { class: "btn prim", id: "ok-dictado" }, "Comprobar")));
      await J.esperar(300); oir(); inp.focus();
      const ok = await new Promise(res => { const go = () => res(C.norm(inp.value) === C.norm(sol)); tab.querySelector("#ok-dictado").onclick = go; inp.onkeydown = e => { if (e.key === "Enter") go(); }; });
      m.marcar(ok); C.srs.juego("f:" + f.id, ok);
      const corr = C.corregir(inp.value, sol);
      tab.querySelector(".grande-centro").append(h("div", { class: "feedback " + (ok ? "bien" : "mal") }, ok ? "¡Perfecto! " : "Era: ", J.mayus(sol), "  ·  ", C.formaFrase(f.es, "tu")), ok ? null : corr.el);
      await J.botonSiguiente(tab.querySelector(".grande-centro"));
    }
    fin(m.ok, fs.length);
  };

  // ================================================================ NÚMEROS AL OÍDO
  C.juegosImpl.numeros = async (caja, { rondas = 10, fin }) => {
    const nivel = await new Promise(res => {
      const box = h("div", { class: "tablero grande-centro" }, h("h3", null, "¿Qué números practicamos?"),
        h("div", { class: "fila-btn", style: { justifyContent: "center" } },
          ...[["0 a 20", [0, 20]], ["20 a 100", [20, 100]], ["100 a 1.000", [100, 1000]], ["Años", [1950, 2030]], ["Precios", "precio"]].map(([t, v]) => h("button", { class: "btn prim", onclick: () => res(v) }, t))));
      caja.append(box);
    });
    caja.replaceChildren();
    const m = J.marcador(caja, rondas);
    const tab = h("div", { class: "tablero" }); caja.append(tab);
    for (let r = 0; r < rondas; r++) {
      const L = C.langJuego();
      let decir, sol;
      if (nivel === "precio") { const fr = Math.floor(Math.random() * 90) + 2, rp = C.azar([0, 50, 20, 80, 95]); sol = fr + (rp ? "." + String(rp).padStart(2, "0") : ""); decir = { de: fr + " Franken" + (rp ? " " + rp : ""), en: fr + " francs" + (rp ? " " + rp : ""), fr: fr + " francs" + (rp ? " " + rp : "") }[L]; }
      else { const n = nivel[0] + Math.floor(Math.random() * (nivel[1] - nivel[0] + 1)); sol = String(n); decir = sol; }
      const inp = h("input", { type: "text", inputmode: "decimal", autocomplete: "off", placeholder: nivel === "precio" ? "Ej.: 12.50" : "Ej.: 47", style: { fontSize: "34px", width: "220px", textAlign: "center", padding: "10px", borderRadius: "14px", border: "2px solid var(--line)", background: "var(--surface)", color: "var(--fg)", fontVariantNumeric: "tabular-nums" } });
      const oir = () => C.hablar(decir, L);
      tab.replaceChildren(h("div", { class: "grande-centro" }, h("span", { class: "em" }, "🔢"), h("button", { class: "btn-grande", onclick: oir }, "🔊 Escuchar el número"),
        h("p", { class: "muted", style: { margin: 0 } }, "Escríbelo en cifras (lo oyes en ", C.NOMBRE_ES[L], ")."), inp, h("button", { class: "btn prim", id: "ok-num" }, "Comprobar")));
      await J.esperar(250); oir(); inp.focus();
      const ok = await new Promise(res => { const go = () => res(inp.value.replace(",", ".").replace(/[^\d.]/g, "").replace(/\.0+$/, "") === sol.replace(/\.0+$/, "")); tab.querySelector("#ok-num").onclick = go; inp.onkeydown = e => { if (e.key === "Enter") go(); }; });
      m.marcar(ok);
      tab.querySelector(".grande-centro").append(h("div", { class: "feedback " + (ok ? "bien" : "mal") }, (ok ? "¡Bien! " : "Era ") + sol + (nivel === "precio" ? " francos" : "")));
      await J.esperar(ok ? 900 : 1800);
    }
    fin(m.ok, rondas);
  };
})();
