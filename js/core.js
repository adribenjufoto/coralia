/* Cuatro Idiomas — núcleo: datos, progreso, voz, rutas y piezas visuales comunes. */
"use strict";
const Cuatro = (() => {
  const C = {};

  // ---------- creación de elementos ----------
  function h(tag, props, ...kids) {
    const el = document.createElement(tag);
    if (props) for (const [k, v] of Object.entries(props)) {
      if (v == null || v === false) continue;
      if (k === "class") el.className = v;
      else if (k === "style" && typeof v === "object") for (const [p, val] of Object.entries(v)) { if (p.startsWith("--")) el.style.setProperty(p, val); else el.style[p] = val; }
      else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else if (k === "html") el.innerHTML = v; // solo con texto propio de la app
      else el.setAttribute(k, v === true ? "" : v);
    }
    for (const k of kids.flat(Infinity)) {
      if (k == null || k === false) continue;
      el.append(k instanceof Node ? k : document.createTextNode(String(k)));
    }
    return el;
  }
  C.h = h;
  C.$ = (s, r = document) => r.querySelector(s);
  C.barajar = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  C.azar = a => a[Math.floor(Math.random() * a.length)];
  C.hoy = (d = new Date()) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");

  // ---------- idiomas ----------
  C.LANGS = ["de", "en", "fr"];
  C.NOMBRE = { es: "Español", de: "Deutsch", en: "English", fr: "Français" };
  C.NOMBRE_ES = { es: "español", de: "alemán", en: "inglés", fr: "francés" };
  C.MASCOTA = {
    m: { em: "🐻", nombre: "el oso", txt: "masculino" },
    f: { em: "🌸", nombre: "la flor", txt: "femenino" },
    n: { em: "👶", nombre: "el bebé", txt: "neutro" },
    pl: { em: "👥", nombre: "el grupo", txt: "plural" }
  };

  // ---------- datos ----------
  const cache = {};
  C.datos = async nombre => {
    if (!cache[nombre]) cache[nombre] = fetch("datos/" + nombre + ".json").then(r => { if (!r.ok) throw new Error(nombre); return r.json(); });
    return cache[nombre];
  };

  // ---------- progreso (se guarda en un archivo a través del servidor) ----------
  const VACIO = () => ({ v: 1, items: {}, dias: {}, prefs: { langs: ["de", "en", "fr"], sonido: true, tema: "", tu: "ambos", nuevasDia: 12 }, records: {} });
  C.prog = VACIO();
  let saveTimer = null, guardando = false, otra = false;
  C.NUBE = !!window.CI_NUBE; // versión publicada en Claude (iPhone + Mac): progreso en la nube, voces empaquetadas
  C.PRUEBA = !!window.CI_PRUEBA; // versión de prueba para otras personas: progreso solo en su aparato, voces empaquetadas
  C.guardar = () => { clearTimeout(saveTimer); saveTimer = setTimeout(enviar, C.NUBE ? 2500 : 700); try { localStorage.setItem("cuatro-prog", JSON.stringify(C.prog)); } catch (e) {} };
  async function enviar() {
    if (C.PRUEBA) return; // en la prueba el progreso vive solo en el aparato (localStorage)
    if (guardando) { otra = true; return; }
    guardando = true;
    try {
      if (C.NUBE) await enviarNube();
      else await fetch("/api/progreso", { method: "POST", headers: { "Content-Type": "application/json", "X-Cuatro-Idiomas": "1" }, body: JSON.stringify(C.prog) });
    } catch (e) {}
    guardando = false; if (otra) { otra = false; enviar(); }
  }
  C.guardarYa = () => { clearTimeout(saveTimer); return enviar(); };

  // --- nube: el progreso vive en la base de datos privada de la página (data/users/<tu id>/…),
  // troceado en «meta» + 8 documentos de tarjetas. Al volver a la app se mezcla con lo guardado
  // desde el otro aparato: de cada tarjeta gana la repasada más tarde; de cada día, el máximo.
  let nube = null, nubeLista = false;
  const guardadoNube = {};
  const TROZOS = 8;
  const trozo = id => { let x = 0; for (const c of id) x = (x * 31 + c.charCodeAt(0)) >>> 0; return x % TROZOS; };
  function trocear(p) {
    const docs = { meta: { v: p.v, dias: p.dias, prefs: p.prefs, records: p.records } };
    for (let i = 0; i < TROZOS; i++) docs["items" + i] = { items: {} };
    for (const [k, s] of Object.entries(p.items)) docs["items" + trozo(k)].items[k] = s;
    return docs;
  }
  async function conectarNube() {
    for (let i = 0; i < 30 && !(window.claude && window.claude.use); i++) await new Promise(r => setTimeout(r, 100));
    if (!(window.claude && window.claude.use)) return null;
    const intento = (async () => {
      const [db, user] = await Promise.all([window.claude.use("db"), window.claude.use("user")]);
      if (!db || !user) return null;
      const uid = await user.id();
      return uid ? { db, uid } : null;
    })().catch(() => null);
    return Promise.race([intento, new Promise(r => setTimeout(() => r(null), 15000))]);
  }
  // Devuelve {ok, p}: ok=false si no se pudo leer (entonces no se escribe nada para no pisar datos).
  async function leerNube() {
    if (!nube) return { ok: false };
    try {
      const snap = await Promise.race([nube.db.collection("data/users/" + nube.uid).get(), new Promise((_, no) => setTimeout(() => no(new Error("tiempo")), 15000))]);
      const docs = {}; snap.docs.forEach(d => { if (d.exists) docs[d.id] = d.data(); });
      if (!docs.meta) return { ok: !snap.metadata.fromCache, p: null };
      const p = JSON.parse(JSON.stringify(docs.meta)); p.items = {};
      for (let i = 0; i < TROZOS; i++) Object.assign(p.items, (docs["items" + i] || {}).items || {});
      Object.entries(docs).forEach(([k, v]) => { guardadoNube[k] = JSON.stringify(v); });
      return { ok: true, p };
    } catch (e) { return { ok: false }; }
  }
  function mezclar(local, remoto) {
    if (!remoto) return local; if (!local) return remoto;
    const r = JSON.parse(JSON.stringify(remoto));
    r.items ||= {}; r.dias ||= {}; r.records ||= {};
    for (const [k, s] of Object.entries(local.items || {})) {
      const o = r.items[k];
      if (!o || (s.last || 0) > (o.last || 0) || ((s.last || 0) === (o.last || 0) && (s.ok || 0) + (s.fail || 0) > (o.ok || 0) + (o.fail || 0))) r.items[k] = s;
    }
    for (const [d, x] of Object.entries(local.dias || {})) {
      const o = r.dias[d] ||= {};
      for (const f in x) if (typeof x[f] === "number") o[f] = Math.max(o[f] || 0, x[f]);
    }
    for (const [k, v] of Object.entries(local.records || {})) {
      if (!(k in r.records)) r.records[k] = v;
      else if (typeof v === "number" && typeof r.records[k] === "number") r.records[k] = Math.max(r.records[k], v);
    }
    return r;
  }
  async function enviarNube() {
    if (!nube || !nubeLista) return;
    const docs = trocear(C.prog);
    for (const [k, v] of Object.entries(docs)) {
      const j = JSON.stringify(v);
      if (guardadoNube[k] === j) continue;
      await nube.db.doc("data/users/" + nube.uid + "/" + k).set(v);
      guardadoNube[k] = j;
    }
  }
  C.estadoNube = () => !C.NUBE ? "local" : nubeLista ? "ok" : "sin";
  async function sincronizar() {
    const r = await leerNube();
    if (!r.ok) return false;
    const antes = JSON.stringify(C.prog);
    C.prog = normalizar(mezclar(C.prog, r.p));
    nubeLista = true;
    if (JSON.stringify(C.prog) !== antes) pintarPildoras();
    await enviar();
    return true;
  }
  function normalizar(p) { const base = VACIO(); const q = Object.assign(base, p); q.prefs = Object.assign(base.prefs, p.prefs || {}); return q; }
  async function cargarNube() {
    let local = null;
    try { local = JSON.parse(localStorage.getItem("cuatro-prog") || "null"); } catch (e) {}
    if (local && local.items) C.prog = normalizar(local);
    // La app arranca ya con la copia del aparato; la nube se conecta detrás y, si trae cambios, refresca.
    (async () => {
      nube = await conectarNube();
      if (!nube) return;
      const refrescar = () => { pintarIdiomas(); pintarTema(); pintarPildoras(); const r = location.hash.replace(/^#\/?/, ""); if (r === "" || r === "progreso") enrutar(); };
      const antes = JSON.stringify(C.prog);
      if (await sincronizar()) { if (JSON.stringify(C.prog) !== antes) refrescar(); }
      else setTimeout(() => sincronizar().then(ok => ok && refrescar()), 20000);
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "hidden") C.guardarYa();
        else sincronizar().then(ok => ok && refrescar());
      });
    })();
  }
  async function cargarProgreso() {
    if (C.NUBE) return cargarNube();
    if (C.PRUEBA) { try { const p = JSON.parse(localStorage.getItem("cuatro-prog") || "null"); if (p && p.items) C.prog = normalizar(p); } catch (e) {} return; }
    // El archivo del servidor manda. La copia del navegador solo se usa si el servidor no responde.
    let p = null, servidorOk = false;
    try { const r = await fetch("/api/progreso"); if (r.ok) { p = await r.json(); servidorOk = true; } } catch (e) {}
    if (!servidorOk) { try { p = JSON.parse(localStorage.getItem("cuatro-prog") || "null"); } catch (e) {} }
    if (p && p.items) { const base = VACIO(); C.prog = Object.assign(base, p); C.prog.prefs = Object.assign(base.prefs, p.prefs || {}); }
  }
  C.dia = (d = C.hoy()) => (C.prog.dias[d] ||= { min: 0, ok: 0, fail: 0, nuevas: 0, vistas: 0 });

  // ---------- repetición espaciada (cajas de Leitner) ----------
  // Caja 0 = nueva. Cada acierto sube de caja y espacia el repaso; un fallo vuelve a la caja 1.
  const INTERVALO = [0, 1, 2, 4, 7, 15, 30, 60, 120, 240];
  const manana = n => { const d = new Date(); d.setHours(4, 0, 0, 0); d.setDate(d.getDate() + n); return d.getTime(); };
  C.srs = {
    ver: id => C.prog.items[id],
    nivel(id) { const s = C.prog.items[id]; if (!s) return 0; return s.b >= 5 ? 3 : s.b >= 3 ? 2 : 1; },
    // q: 0 otra vez, 1 difícil, 2 bien, 3 fácil
    nota(id, q) {
      const s = C.prog.items[id] || { b: 0, due: 0, ok: 0, fail: 0 };
      const nueva = !C.prog.items[id];
      if (q === 0) { s.b = 1; s.due = Date.now() + 60 * 1000; s.fail++; C.dia().fail++; }
      else {
        s.b = q === 1 ? Math.max(1, s.b) : Math.min(s.b + (q === 3 ? 2 : 1), INTERVALO.length - 1);
        s.due = manana(q === 1 ? 1 : INTERVALO[s.b]); s.ok++; C.dia().ok++;
      }
      s.last = Date.now();
      C.prog.items[id] = s;
      if (nueva) C.dia().nuevas++;
      C.dia().vistas++;
      C.guardar();
      return s;
    },
    // Solo para juegos: un acierto cuenta como «bien», un fallo como «otra vez», sin estropear repasos lejanos.
    juego(id, acierto) {
      const s = C.prog.items[id];
      if (!acierto) return C.srs.nota(id, 0);
      if (!s || s.due <= Date.now()) return C.srs.nota(id, 2);
      s.ok++; C.dia().ok++; C.guardar(); return s;
    },
    pendientes(prefijo = "") { const now = Date.now(); return Object.entries(C.prog.items).filter(([k, s]) => k.startsWith(prefijo) && s.due <= now).sort((a, b) => a[1].due - b[1].due).map(([k]) => k); },
    proxima(s) { if (!s) return ""; const d = Math.round((s.due - Date.now()) / 86400000); return d <= 0 ? "hoy" : d === 1 ? "mañana" : "en " + d + " días"; },
    texto(b) { const n = INTERVALO[Math.min(b, INTERVALO.length - 1)]; return n <= 1 ? "mañana" : "en " + n + " días"; },
    sig(id, q) { const s = C.prog.items[id] || { b: 0 }; if (q === 0) return "en 1 min"; const b = q === 1 ? Math.max(1, s.b) : Math.min(s.b + (q === 3 ? 2 : 1), INTERVALO.length - 1); return q === 1 ? "mañana" : C.srs.texto(b); }
  };

  // ---------- tiempo de estudio y racha ----------
  let ultimaAccion = Date.now();
  ["pointerdown", "keydown", "wheel"].forEach(ev => addEventListener(ev, () => { ultimaAccion = Date.now(); }, { passive: true }));
  setInterval(() => {
    if (document.visibilityState !== "visible" || Date.now() - ultimaAccion > 120000) return;
    C.dia().min = +(C.dia().min + 0.25).toFixed(2);
    pintarPildoras(); if (Math.round(C.dia().min * 4) % 4 === 0) C.guardar();
  }, 15000);
  C.racha = () => {
    let n = 0; const d = new Date();
    if (!((C.prog.dias[C.hoy(d)] || {}).min >= 5)) d.setDate(d.getDate() - 1);
    while ((C.prog.dias[C.hoy(d)] || {}).min >= 5) { n++; d.setDate(d.getDate() - 1); }
    return n;
  };
  function pintarPildoras() {
    const r = C.$("#racha-n"), m = C.$("#min-hoy");
    if (r) r.textContent = C.racha();
    if (m) m.textContent = Math.floor(C.dia().min);
  }
  C.pintarPildoras = pintarPildoras;

  // ---------- voz ----------
  const VOZ = { es: ["es-ES"], de: ["de-DE", "de-CH", "de-AT"], en: ["en-GB", "en-US"], fr: ["fr-CH", "fr-FR"] };
  const PREFERIDAS = { de: ["Anna", "Petra", "Helena", "Markus", "Google Deutsch"], en: ["Daniel", "Serena", "Kate", "Google UK English"], fr: ["Thomas", "Audrey", "Jacques", "Google français"], es: ["Mónica", "Jorge", "Google español"] };
  let voces = [];
  const cargarVoces = () => { try { voces = speechSynthesis.getVoices(); } catch (e) {} };
  try { cargarVoces(); speechSynthesis.onvoiceschanged = cargarVoces; } catch (e) {}
  function voz(lang) {
    const cand = voces.filter(v => VOZ[lang].some(l => v.lang.replace("_", "-").startsWith(l)) || v.lang.slice(0, 2) === lang);
    for (const n of PREFERIDAS[lang]) { const v = cand.find(v => v.name.includes(n)); if (v) return v; }
    for (const l of VOZ[lang]) { const v = cand.find(v => v.lang.replace("_", "-") === l); if (v) return v; }
    return cand[0];
  }
  C.limpiarHabla = t => String(t).replace(/\((?:CH|f|m|pl|coloquial|formal)[^)]*\)/gi, "").replace(/[…_]+/g, " ").replace(/\s\/\s/g, ". ").replace(/\|/g, "").trim();
  // Primero la voz neuronal guardada por el servidor; si no hay, la voz del Mac.
  let audioActual = null;
  C.callar = () => { try { if (audioActual) { audioActual.pause(); audioActual = null; } speechSynthesis.cancel(); } catch (e) {} };
  C.hablar = (texto, lang, rate = 0.92) => new Promise(res => {
    C.callar();
    const t = C.limpiarHabla(texto);
    if (!t) return res();
    let hecho = false;
    const fin = () => { if (!hecho) { hecho = true; res(); } };
    const a = new Audio("/api/voz?l=" + lang + "&t=" + encodeURIComponent(t) + (rate < 0.8 ? "&lento=1" : ""));
    audioActual = a;
    a.onended = fin;
    const respaldo = () => { if (audioActual !== a || hecho) return; audioActual = null; hablarMac(t, lang, rate).then(fin); };
    a.onerror = respaldo;
    a.play().catch(respaldo);
  });
  // --- nube: voces empaquetadas en voz/pNN.mp3; el índice dice [paquete, inicio, longitud] por huella.
  // Un único reproductor que se «desbloquea» con el primer toque (requisito del iPhone).
  if (C.NUBE || C.PRUEBA) {
    const el = new Audio();
    let indice = null, rango = null, turno = 0;
    const paquetes = {}, urls = new Map();
    const silencio = () => {
      const n = 800, b = new ArrayBuffer(44 + n), v = new DataView(b), w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
      w(0, "RIFF"); v.setUint32(4, 36 + n, true); w(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
      v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, "data"); v.setUint32(40, n, true);
      for (let i = 0; i < n; i++) v.setUint8(44 + i, 128);
      return URL.createObjectURL(new Blob([b], { type: "audio/wav" }));
    };
    let desbloqueado = false;
    addEventListener("pointerdown", () => {
      if (desbloqueado) return; desbloqueado = true;
      try { el.src = silencio(); el.play().catch(() => {}); } catch (e) {}
      indice ||= fetch("voz/indice.json").then(r => r.json()).catch(() => { indice = null; return {}; });
    }, { capture: true, passive: true });
    const huella = async (lang, t) => {
      const clave = lang + "|normal|" + t.replace(/\s+/g, " ").trim().toLowerCase();
      const hb = await crypto.subtle.digest("SHA-1", new TextEncoder().encode(clave));
      return [...new Uint8Array(hb)].map(x => x.toString(16).padStart(2, "0")).join("").slice(0, 12);
    };
    const paquete = n => paquetes[n] ||= fetch("voz/p" + String(n).padStart(2, "0") + ".mp3").then(r => { if (!r.ok) throw 0; return r.blob(); }).catch(e => { delete paquetes[n]; throw e; });
    async function trozoAudio(n, ini, len) {
      if (!paquetes[n] && rango !== false) {
        try {
          const r = await fetch("voz/p" + String(n).padStart(2, "0") + ".mp3", { headers: { Range: "bytes=" + ini + "-" + (ini + len - 1) } });
          if (r.status === 206) { rango = true; return new Blob([await r.arrayBuffer()], { type: "audio/mpeg" }); }
          if (r.ok) { rango = false; paquetes[n] = r.blob(); }
        } catch (e) {}
      }
      return (await paquete(n)).slice(ini, ini + len, "audio/mpeg");
    }
    C.callar = () => { turno++; try { el.pause(); speechSynthesis.cancel(); } catch (e) {} };
    C.hablar = (texto, lang, rate = 0.92) => new Promise(async res => {
      C.callar();
      const mi = turno, t = C.limpiarHabla(texto);
      if (!t) return res();
      let hecho = false;
      const fin = () => { if (!hecho) { hecho = true; res(); } };
      const mac = () => { if (mi === turno) hablarMac(t, lang, rate).then(fin); };
      try {
        indice ||= fetch("voz/indice.json").then(r => r.json()).catch(() => { indice = null; return {}; });
        const k = await huella(lang, t), e = (await indice)[k];
        if (!e) return mac();
        let url = urls.get(k);
        if (!url) { url = URL.createObjectURL(await trozoAudio(...e)); urls.set(k, url); if (urls.size > 400) { const [k0, u0] = urls.entries().next().value; URL.revokeObjectURL(u0); urls.delete(k0); } }
        if (mi !== turno) return;
        el.onended = fin;
        el.onerror = () => { if (mi === turno && !hecho) mac(); };
        el.src = url;
        el.playbackRate = rate < 0.8 ? 0.72 : 1;
        el.preservesPitch = true;
        await el.play();
      } catch (e) { mac(); }
    });
  }
  const hablarMac = (texto, lang, rate) => new Promise(res => {
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(texto);
      const v = voz(lang); if (v) u.voice = v; u.lang = v ? v.lang : VOZ[lang][0]; u.rate = rate;
      u.onend = u.onerror = () => res();
      speechSynthesis.speak(u);
    } catch (e) { res(); }
  });
  const SVG_VOZ = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
  C.btnVoz = (texto, lang, cls = "") => {
    const b = h("button", { class: "spk " + cls, type: "button", "aria-label": "Escuchar en " + C.NOMBRE_ES[lang] + ": " + texto, html: SVG_VOZ });
    b.addEventListener("click", async e => { e.stopPropagation(); b.classList.add("on"); await C.hablar(texto, lang); b.classList.remove("on"); });
    return b;
  };

  // ---------- piezas de texto ----------
  const ART = { de: { der: "m", die: "f", das: "n" }, fr: { le: "m", la: "f", les: "pl" }, es: { el: "m", la: "f", los: "pl", las: "pl" }, en: {} };
  // Pinta el artículo en el color de su género. g: género real (m, f, n, pl) si se conoce.
  C.palabra = (texto, lang, g) => {
    const s = h("span", { class: "w-txt" });
    const m = String(texto).match(/^(der|die|das|le|la|les|el|los|las|the|l')(\s|(?<=l'))/i);
    if (m && lang !== "en") {
      const art = m[1];
      let gg = g || (ART[lang] || {})[art.toLowerCase()];
      if (lang === "de" && art.toLowerCase() === "die" && g) gg = g;
      s.append(h("span", { class: "art-" + (gg || "pl"), title: gg ? C.MASCOTA[gg].txt : "" }, art), String(texto).slice(art.length));
    } else s.textContent = texto;
    return s;
  };
  C.pron = p => p ? h("span", { class: "pron", title: "Pronunciación aproximada leída en español. En MAYÚSCULAS, la sílaba fuerte." }, p) : null;
  C.codigo = lang => h("span", { class: "code " + lang }, lang.toUpperCase());
  C.mascota = g => g && C.MASCOTA[g] ? h("span", { class: "mascota g-" + g }, h("b", null, C.MASCOTA[g].em), C.MASCOTA[g].txt) : null;

  // Comparación tolerante: sin mayúsculas, tildes, ß/ss ni signos.
  C.norm = t => String(t).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ß/g, "ss").replace(/[’']/g, "'").replace(/[¿?¡!.,;:«»"()…\-]/g, " ").replace(/\s+/g, " ").trim();
  // Corrige palabra a palabra: verde bien, rojo sobra o está mal, naranja falta.
  C.corregir = (escrito, solucion) => {
    const a = C.norm(escrito).split(" ").filter(Boolean), sOrig = String(solucion).split(/\s+/).filter(Boolean), b = sOrig.map(C.norm);
    const n = a.length, m = b.length, L = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    const out = h("div", { class: "corr" }); let i = 0, j = 0;
    while (i < n || j < m) {
      if (i < n && j < m && a[i] === b[j]) { out.append(h("span", { class: "bien" }, sOrig[j]), " "); i++; j++; }
      else if (j < m && (i >= n || L[i][j + 1] >= L[i + 1][j])) { out.append(h("span", { class: "falta", title: "Falta" }, sOrig[j]), " "); j++; }
      else { out.append(h("span", { class: "mal", title: "Sobra o está mal" }, escrito.split(/\s+/).filter(Boolean)[i] || a[i]), " "); i++; }
    }
    return { el: out, perfecto: a.join(" ") === b.filter(Boolean).join(" ") };
  };

  // ---------- avisos, sonidos y confeti ----------
  C.aviso = t => { const el = h("div", { class: "toast", role: "status" }, t); document.body.append(el); setTimeout(() => el.remove(), 2200); };
  let ac = null;
  C.sonido = tipo => {
    if (!C.prog.prefs.sonido) return;
    try {
      ac ||= new AudioContext();
      const notas = { bien: [660, 880], mal: [220, 180], fin: [523, 659, 784, 1046], clic: [520] }[tipo] || [440];
      notas.forEach((f, i) => {
        const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * 0.09;
        o.type = tipo === "mal" ? "triangle" : "sine"; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
        o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 0.25);
      });
    } catch (e) {}
  };
  C.confeti = (n = 120) => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cv = h("canvas", { class: "confeti" }); document.body.append(cv);
    const W = cv.width = innerWidth, H = cv.height = innerHeight, x = cv.getContext("2d");
    const cols = ["#D21624", "#1664B0", "#EFE8DE", "#17172B", "#D21624", "#1664B0"];
    const ps = Array.from({ length: n }, () => ({ x: W / 2 + (Math.random() - .5) * 200, y: H * .45, vx: (Math.random() - .5) * 16, vy: -Math.random() * 16 - 6, r: Math.random() * 6 + 4, c: C.azar(cols), a: Math.random() * 6, va: (Math.random() - .5) * .4 }));
    let t = 0;
    (function frame() {
      x.clearRect(0, 0, W, H);
      ps.forEach(p => { p.vy += .45; p.x += p.vx; p.y += p.vy; p.a += p.va; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.c; x.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); x.restore(); });
      if (++t < 140) requestAnimationFrame(frame); else cv.remove();
    })();
  };

  // ---------- modal ----------
  C.modal = contenido => {
    const cerrar = () => { velo.remove(); removeEventListener("keydown", esc); };
    const esc = e => { if (e.key === "Escape") cerrar(); };
    const velo = h("div", { class: "velo", onclick: e => { if (e.target === velo) cerrar(); } },
      h("div", { class: "modal", role: "dialog", "aria-modal": "true" }, h("button", { class: "icon-btn cerrar", "aria-label": "Cerrar", onclick: cerrar }, "✕"), contenido));
    document.body.append(velo); addEventListener("keydown", esc);
    return cerrar;
  };

  // ---------- rutas ----------
  const rutas = [];
  C.ruta = (patron, fn) => rutas.push([patron, fn]);
  C.ir = r => { location.hash = "#/" + r.replace(/^#?\/?/, ""); };
  C.migas = lista => {
    const n = C.$("#migas"); n.replaceChildren();
    lista.forEach(([t, href], i) => { if (i) n.append(h("span", { class: "sep" }, "›")); n.append(h("a", { href: "#/" + href }, t)); });
    n.scrollLeft = n.scrollWidth; // en el móvil, que se vea dónde estás
  };
  async function enrutar() {
    const partes = decodeURIComponent(location.hash.replace(/^#\/?/, "")).split("/").filter(Boolean);
    const main = C.$("#app");
    if (C.PRUEBA) {
      if (!C.prog.prefs.bienvenida && partes[0] !== "bienvenida") return C.ir("bienvenida");
      const u = C.prog.uso ||= {}; const s = partes[0] || "inicio"; u[s] = (u[s] || 0) + 1;
    }
    for (const [patron, fn] of rutas) {
      const p = patron.split("/").filter(Boolean);
      if (p.length !== partes.length && !(p[p.length - 1] === "*" && partes.length >= p.length - 1)) continue;
      const args = []; let ok = true;
      for (let i = 0; i < p.length; i++) {
        if (p[i] === "*") { args.push(partes.slice(i)); break; }
        if (p[i].startsWith(":")) args.push(partes[i]); else if (p[i] !== partes[i]) { ok = false; break; }
      }
      if (!ok) continue;
      C.callar();
      const vista = h("div", { class: "view" });
      main.replaceChildren(vista);
      C.limpiezas.splice(0).forEach(f => f());
      try { await fn(vista, ...args); } catch (e) { console.error(e); vista.append(h("div", { class: "panel" }, "Algo ha fallado al abrir esta parte: " + e.message)); }
      scrollTo({ top: 0 });
      return;
    }
    C.ir("");
  }
  C.limpiezas = [];

  // ---------- barra superior ----------
  function pintarIdiomas() {
    const box = C.$("#idiomas"); box.replaceChildren(h("span", { class: "lbl" }, "Entreno:"));
    const banderas = { de: "linear-gradient(#000 33%,#D00 33% 66%,#FC0 66%)", en: "linear-gradient(135deg,#012169 40%,#fff 40% 46%,#C8102E 46% 54%,#fff 54% 60%,#012169 60%)", fr: "linear-gradient(90deg,#002395 33%,#fff 33% 66%,#ED2939 66%)" };
    C.LANGS.forEach(l => {
      const on = C.prog.prefs.langs.includes(l);
      box.append(h("button", { class: "lang-chip", "aria-pressed": String(on), title: (on ? "Quitar " : "Añadir ") + C.NOMBRE_ES[l],
        onclick: () => {
          const ls = C.prog.prefs.langs;
          if (on && ls.length === 1) return C.aviso("Deja al menos un idioma activado");
          C.prog.prefs.langs = on ? ls.filter(x => x !== l) : C.LANGS.filter(x => x === l || ls.includes(x));
          C.guardar(); pintarIdiomas(); enrutar();
        } }, h("span", { class: "flag", style: { background: banderas[l] } }), l.toUpperCase()));
    });
  }
  C.pintarIdiomas = pintarIdiomas;
  C.activos = () => C.LANGS.filter(l => C.prog.prefs.langs.includes(l));
  function pintarTema() {
    const t = C.prog.prefs.tema;
    if (t) document.documentElement.dataset.theme = t; else delete document.documentElement.dataset.theme;
    const oscuro = t ? t === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    C.$("#btn-tema").innerHTML = oscuro ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>' : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  }

  C.arrancar = async () => {
    await cargarProgreso();
    pintarIdiomas(); pintarTema(); pintarPildoras();
    C.$("#btn-tema").onclick = () => {
      const oscuro = document.documentElement.dataset.theme ? document.documentElement.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
      C.prog.prefs.tema = oscuro ? "light" : "dark"; C.guardar(); pintarTema();
    };
    addEventListener("hashchange", enrutar);
    if (C.PRUEBA) addEventListener("pagehide", () => { try { localStorage.setItem("cuatro-prog", JSON.stringify(C.prog)); } catch (e) {} });
    else if (C.NUBE) addEventListener("pagehide", () => { C.guardarYa(); });
    else addEventListener("beforeunload", () => { try { navigator.sendBeacon && fetch("/api/progreso", { method: "POST", keepalive: true, headers: { "Content-Type": "application/json", "X-Cuatro-Idiomas": "1" }, body: JSON.stringify(C.prog) }); } catch (e) {} });
    enrutar();
  };
  return C;
})();
