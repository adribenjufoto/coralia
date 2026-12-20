/* Cuatro Idiomas — motor de conjugación (español, alemán, inglés, francés).
   Cada forma se devuelve como trozos: {t: texto, c: clase}
   c: "r" raíz normal · "x" raíz irregular · "e" terminación · "a" auxiliar · "p" pronombre/prefijo/partícula */
"use strict";
const Conj = (() => {
  const K = {};
  const P = { es: ["yo", "tú", "él/ella", "nosotros", "vosotros", "ellos"], de: ["ich", "du", "er/sie", "wir", "ihr", "sie"], en: ["I", "you", "he/she", "we", "you", "they"], fr: ["je", "tu", "il/elle", "nous", "vous", "ils/elles"] };
  const FORMAL = { es: "usted", de: "Sie", en: "you", fr: "vous" };
  K.P = P; K.FORMAL = FORMAL;
  const seg = (t, c) => ({ t, c });
  // Parte una forma en raíz + terminación esperada; marca la raíz como irregular si no es la normal.
  function partir(forma, fin, raizNormal) {
    if (fin && forma.endsWith(fin) && forma.length > fin.length) {
      const r = forma.slice(0, -fin.length);
      return [seg(r, raizNormal == null || r === raizNormal ? "r" : "x"), seg(fin, "e")];
    }
    if (!fin && raizNormal != null) return [seg(forma, forma === raizNormal ? "r" : "x")];
    return [seg(forma, "x")];
  }
  const texto = segs => segs.map(s => s.t).join("");

  // =============================================================== ESPAÑOL
  const ES_IRR = {
    ser: { pres: ["soy", "eres", "es", "somos", "sois", "son"], indef: ["fui", "fuiste", "fue", "fuimos", "fuisteis", "fueron"], imp: ["era", "eras", "era", "éramos", "erais", "eran"], ger: "siendo" },
    estar: { pres: ["estoy", "estás", "está", "estamos", "estáis", "están"], indef: ["estuve", "estuviste", "estuvo", "estuvimos", "estuvisteis", "estuvieron"] },
    ir: { pres: ["voy", "vas", "va", "vamos", "vais", "van"], indef: ["fui", "fuiste", "fue", "fuimos", "fuisteis", "fueron"], imp: ["iba", "ibas", "iba", "íbamos", "ibais", "iban"], ger: "yendo" },
    tener: { pres: ["tengo", "tienes", "tiene", "tenemos", "tenéis", "tienen"], indef: ["tuve", "tuviste", "tuvo", "tuvimos", "tuvisteis", "tuvieron"], fut: "tendr" },
    mantener: { pres: ["mantengo", "mantienes", "mantiene", "mantenemos", "mantenéis", "mantienen"], indef: ["mantuve", "mantuviste", "mantuvo", "mantuvimos", "mantuvisteis", "mantuvieron"], fut: "mantendr" },
    obtener: { pres: ["obtengo", "obtienes", "obtiene", "obtenemos", "obtenéis", "obtienen"], indef: ["obtuve", "obtuviste", "obtuvo", "obtuvimos", "obtuvisteis", "obtuvieron"], fut: "obtendr" },
    hacer: { pres: ["hago", "haces", "hace", "hacemos", "hacéis", "hacen"], indef: ["hice", "hiciste", "hizo", "hicimos", "hicisteis", "hicieron"], fut: "har", pp: "hecho" },
    deshacer: { pres: ["deshago", "deshaces", "deshace", "deshacemos", "deshacéis", "deshacen"], indef: ["deshice", "deshiciste", "deshizo", "deshicimos", "deshicisteis", "deshicieron"], fut: "deshar", pp: "deshecho" },
    poder: { pres: ["puedo", "puedes", "puede", "podemos", "podéis", "pueden"], indef: ["pude", "pudiste", "pudo", "pudimos", "pudisteis", "pudieron"], fut: "podr", ger: "pudiendo" },
    poner: { pres: ["pongo", "pones", "pone", "ponemos", "ponéis", "ponen"], indef: ["puse", "pusiste", "puso", "pusimos", "pusisteis", "pusieron"], fut: "pondr", pp: "puesto" },
    decir: { pres: ["digo", "dices", "dice", "decimos", "decís", "dicen"], indef: ["dije", "dijiste", "dijo", "dijimos", "dijisteis", "dijeron"], fut: "dir", pp: "dicho", ger: "diciendo" },
    venir: { pres: ["vengo", "vienes", "viene", "venimos", "venís", "vienen"], indef: ["vine", "viniste", "vino", "vinimos", "vinisteis", "vinieron"], fut: "vendr", ger: "viniendo" },
    querer: { pres: ["quiero", "quieres", "quiere", "queremos", "queréis", "quieren"], indef: ["quise", "quisiste", "quiso", "quisimos", "quisisteis", "quisieron"], fut: "querr" },
    saber: { pres: ["sé", "sabes", "sabe", "sabemos", "sabéis", "saben"], indef: ["supe", "supiste", "supo", "supimos", "supisteis", "supieron"], fut: "sabr" },
    salir: { pres: ["salgo", "sales", "sale", "salimos", "salís", "salen"], fut: "saldr" },
    traer: { pres: ["traigo", "traes", "trae", "traemos", "traéis", "traen"], indef: ["traje", "trajiste", "trajo", "trajimos", "trajisteis", "trajeron"], pp: "traído", ger: "trayendo" },
    dar: { pres: ["doy", "das", "da", "damos", "dais", "dan"], indef: ["di", "diste", "dio", "dimos", "disteis", "dieron"] },
    ver: { pres: ["veo", "ves", "ve", "vemos", "veis", "ven"], indef: ["vi", "viste", "vio", "vimos", "visteis", "vieron"], imp: ["veía", "veías", "veía", "veíamos", "veíais", "veían"], pp: "visto" },
    oír: { pres: ["oigo", "oyes", "oye", "oímos", "oís", "oyen"], indef: ["oí", "oíste", "oyó", "oímos", "oísteis", "oyeron"], pp: "oído", ger: "oyendo" },
    caer: { pres: ["caigo", "caes", "cae", "caemos", "caéis", "caen"], indef: ["caí", "caíste", "cayó", "caímos", "caísteis", "cayeron"], pp: "caído", ger: "cayendo" },
    haber: { pres: ["he", "has", "ha", "hemos", "habéis", "han"], indef: ["hube", "hubiste", "hubo", "hubimos", "hubisteis", "hubieron"], fut: "habr" },
    andar: { indef: ["anduve", "anduviste", "anduvo", "anduvimos", "anduvisteis", "anduvieron"] },
    conducir: { pres: ["conduzco", "conduces", "conduce", "conducimos", "conducís", "conducen"], indef: ["conduje", "condujiste", "condujo", "condujimos", "condujisteis", "condujeron"] },
    traducir: { pres: ["traduzco", "traduces", "traduce", "traducimos", "traducís", "traducen"], indef: ["traduje", "tradujiste", "tradujo", "tradujimos", "tradujisteis", "tradujeron"] },
    producir: { pres: ["produzco", "produces", "produce", "producimos", "producís", "producen"], indef: ["produje", "produjiste", "produjo", "produjimos", "produjisteis", "produjeron"] },
    reír: { pres: ["río", "ríes", "ríe", "reímos", "reís", "ríen"], indef: ["reí", "reíste", "rio", "reímos", "reísteis", "rieron"], pp: "reído", ger: "riendo" },
    sonreír: { pres: ["sonrío", "sonríes", "sonríe", "sonreímos", "sonreís", "sonríen"], indef: ["sonreí", "sonreíste", "sonrio", "sonreímos", "sonreísteis", "sonrieron"], pp: "sonreído", ger: "sonriendo" },
    freír: { pres: ["frío", "fríes", "fríe", "freímos", "freís", "fríen"], indef: ["freí", "freíste", "frio", "freímos", "freísteis", "frieron"], pp: "frito", ger: "friendo" },
    oler: { pres: ["huelo", "hueles", "huele", "olemos", "oléis", "huelen"] },
    morir: { pp: "muerto" }, volver: { pp: "vuelto" }, devolver: { pp: "devuelto" }, resolver: { pp: "resuelto" }, envolver: { pp: "envuelto" },
    abrir: { pp: "abierto" }, escribir: { pp: "escrito" }, romper: { pp: "roto" }, cubrir: { pp: "cubierto" }, descubrir: { pp: "descubierto" }, imprimir: { pp: "impreso" }, describir: { pp: "descrito" }
  };
  const ES_FIN = {
    ar: { pres: ["o", "as", "a", "amos", "áis", "an"], indef: ["é", "aste", "ó", "amos", "asteis", "aron"], imp: ["aba", "abas", "aba", "ábamos", "abais", "aban"] },
    er: { pres: ["o", "es", "e", "emos", "éis", "en"], indef: ["í", "iste", "ió", "imos", "isteis", "ieron"], imp: ["ía", "ías", "ía", "íamos", "íais", "ían"] },
    ir: { pres: ["o", "es", "e", "imos", "ís", "en"], indef: ["í", "iste", "ió", "imos", "isteis", "ieron"], imp: ["ía", "ías", "ía", "íamos", "íais", "ían"] }
  };
  const FUT_FIN = ["é", "ás", "á", "emos", "éis", "án"];
  const HABER = ["he", "has", "ha", "hemos", "habéis", "han"], IR_A = ["voy", "vas", "va", "vamos", "vais", "van"], ESTAR = ["estoy", "estás", "está", "estamos", "estáis", "están"];
  const REFL_ES = ["me", "te", "se", "nos", "os", "se"];
  const cambiaUltima = (s, de, a) => { const i = s.lastIndexOf(de); return i < 0 ? s : s.slice(0, i) + a + s.slice(i + de.length); };

  // «fregar los platos (ie)» → verbo fregar, complemento «los platos», cambio ie. Los paréntesis que no son cambios son comentarios.
  function analizaEs(raw) {
    const marcas = [];
    const limpio = raw.replace(/\(([^)]*)\)/g, (m, x) => { x.split(",").map(s => s.trim()).forEach(s => { if (/^(ie|ue|i|u|í|ú)$/.test(s)) marcas.push(s); }); return ""; }).replace(/\s+/g, " ").trim();
    const [inf, ...resto] = limpio.split(" ");
    const refl = /se$/.test(inf) && !/^(ser)$/.test(inf);
    const base = refl ? inf.slice(0, -2) : inf;
    return { inf, base, refl, marcas, comp: resto.join(" "), grupo: base.slice(-2), raiz: base.slice(0, -2) };
  }
  K.etiquetaEs = raw => raw.replace(/\s*\((ie|ue|i|u|í|ú)(,\s*(ie|ue|i|u))?\)/g, "").trim();
  K.es = raw => {
    const v = analizaEs(raw), irr = ES_IRR[v.base] || {}, g = v.grupo === "ír" ? "ir" : v.grupo, F = ES_FIN[g];
    const raiz = v.base === "oír" ? "o" : v.raiz;
    const [c1, c2] = v.marcas.filter(x => /^(ie|ue|i|u|í|ú)$/.test(x));
    const vocalFinal = /[aeo]$/.test(raiz) && g !== "ar";
    const res = {};
    // presente
    res.pres = F.pres.map((fin, i) => {
      if (irr.pres) return partir(irr.pres[i], fin, raiz);
      let r = raiz;
      if (c1 && [0, 1, 2, 5].includes(i)) {
        if (c1 === "ie") r = cambiaUltima(r, "e", "ie");
        else if (c1 === "ue") r = v.base === "jugar" ? cambiaUltima(r, "u", "ue") : cambiaUltima(r, "o", "ue");
        else if (c1 === "i") r = cambiaUltima(r, "e", "i");
        else if (c1 === "í") r = cambiaUltima(r, "i", "í");
        else if (c1 === "ú") r = cambiaUltima(r, "u", "ú");
      }
      if (i === 0) {
        if (/g$/.test(r) && /(ger|gir)$/.test(v.base)) r = r.slice(0, -1) + "j";
        else if (/gu$/.test(r) && /guir$/.test(v.base)) r = r.slice(0, -1);
        else if (/[aeiou]c$/.test(r) && /(cer|cir)$/.test(v.base)) r = r.slice(0, -1) + "zc";
      }
      if (/u$/.test(raiz) && /uir$/.test(v.base) && !/guir$/.test(v.base) && [0, 1, 2, 5].includes(i)) r = raiz + "y";
      return partir(r + fin, fin, raiz);
    });
    // indefinido
    res.indef = F.indef.map((fin, i) => {
      if (irr.indef) {
        const fuerte = ["e", "iste", "o", "imos", "isteis", "ieron"];
        const forma = irr.indef[i];
        const fe = [F.indef[i], fuerte[i], i === 5 ? "eron" : null].find(x => x && forma.endsWith(x) && forma.length > x.length + 1);
        return fe ? partir(forma, fe, raiz) : [seg(forma, "x")];
      }
      let r = raiz, f = fin;
      if (i === 0 && g === "ar") { if (/c$/.test(r)) r = r.slice(0, -1) + "qu"; else if (/g$/.test(r)) r = r.slice(0, -1) + "gu"; else if (/z$/.test(r)) r = r.slice(0, -1) + "c"; }
      if (g === "ir" && [2, 5].includes(i)) {
        if (c2 === "i" || c1 === "i") r = cambiaUltima(r, "e", "i");
        if (c2 === "u") r = cambiaUltima(r, "o", "u");
      }
      if (vocalFinal || (/u$/.test(raiz) && /uir$/.test(v.base) && !/guir$/.test(v.base))) {
        if (i === 2) f = "yó"; if (i === 5) f = "yeron";
        if (vocalFinal && [1, 3, 4].includes(i)) f = f.replace(/^i/, "í");
      }
      return partir(r + f, f, raiz);
    });
    // imperfecto
    res.imp = F.imp.map((fin, i) => irr.imp ? partir(irr.imp[i], ["a", "as", "a", "amos", "ais", "an"][i], raiz) : partir(raiz + fin, fin, raiz));
    // futuro simple
    const fs = irr.fut || v.base;
    res.fut = FUT_FIN.map(fin => [seg(fs, irr.fut ? "x" : "r"), seg(fin, "e")]);
    // participio y gerundio
    const ppNormal = (vocalFinal ? raiz + "ído" : raiz + (g === "ar" ? "ado" : "ido"));
    const pp = irr.pp || ppNormal;
    let ger = irr.ger;
    if (!ger) {
      let r = raiz;
      if (g === "ir" && (c2 === "i" || c1 === "i")) r = cambiaUltima(r, "e", "i");
      if (g === "ir" && c2 === "u") r = cambiaUltima(r, "o", "u");
      ger = g === "ar" ? r + "ando" : (vocalFinal || (/u$/.test(raiz) && /uir$/.test(v.base) && !/guir$/.test(v.base))) ? r + "yendo" : r + "iendo";
    }
    const ppSeg = irr.pp ? [seg(pp, "x")] : partir(pp, pp.slice(-3), raiz);
    const gFin = /ando$/.test(ger) ? "ando" : /yendo$/.test(ger) ? "yendo" : "iendo";
    res.perf = HABER.map(a => [seg(a, "a"), seg(" ", ""), ...ppSeg]);
    res.ira = IR_A.map(a => [seg(a + " a ", "a"), seg(v.base, "r")]);
    res.cont = ESTAR.map(a => [seg(a, "a"), seg(" ", ""), ...partir(ger, gFin, raiz)]);
    // ¿irregular? (los cambios solo ortográficos de -car/-gar/-zar no cuentan)
    const tieneX = t => res[t].some((s, i) => s.some(z => z.c === "x") && !(t === "indef" && i === 0 && g === "ar" && !irr.indef));
    const irregular = tieneX("pres") || tieneX("indef") || !!irr.fut || !!c1;
    if (v.refl) for (const t of Object.keys(res)) res[t] = res[t].map((s, i) => [seg(REFL_ES[i] + " ", "p"), ...s]);
    if (v.comp) for (const t of Object.keys(res)) res[t] = res[t].map(s => [...s, seg(" " + v.comp, "p")]);
    return { forms: res, pp, ger, refl: v.refl, base: v.base, inf: v.inf + (v.comp ? " " + v.comp : ""), irregular, cambio: c1 ? (c1 + (c2 ? "/" + c2 : "")) : null, ppIrr: !!irr.pp };
  };

  // =============================================================== ALEMÁN
  const DE_TABLA = {
    sein: { pres: ["bin", "bist", "ist", "sind", "seid", "sind"], prat: ["war", "warst", "war", "waren", "wart", "waren"], pp: "gewesen", aux: "sein" },
    haben: { pres: ["habe", "hast", "hat", "haben", "habt", "haben"], prat: ["hatte", "hattest", "hatte", "hatten", "hattet", "hatten"], pp: "gehabt" },
    werden: { pres: ["werde", "wirst", "wird", "werden", "werdet", "werden"], prat: ["wurde", "wurdest", "wurde", "wurden", "wurdet", "wurden"], pp: "geworden", aux: "sein" },
    wissen: { pres: ["weiss", "weisst", "weiss", "wissen", "wisst", "wissen"], prat: ["wusste", "wusstest", "wusste", "wussten", "wusstet", "wussten"], pp: "gewusst" },
    tun: { pres: ["tue", "tust", "tut", "tun", "tut", "tun"], prat: ["tat", "tatest", "tat", "taten", "tatet", "taten"], pp: "getan" },
    können: { pres: ["kann", "kannst", "kann", "können", "könnt", "können"], prat: ["konnte", "konntest", "konnte", "konnten", "konntet", "konnten"], pp: "gekonnt", modal: true },
    müssen: { pres: ["muss", "musst", "muss", "müssen", "müsst", "müssen"], prat: ["musste", "musstest", "musste", "mussten", "musstet", "mussten"], pp: "gemusst", modal: true },
    wollen: { pres: ["will", "willst", "will", "wollen", "wollt", "wollen"], prat: ["wollte", "wolltest", "wollte", "wollten", "wolltet", "wollten"], pp: "gewollt", modal: true },
    dürfen: { pres: ["darf", "darfst", "darf", "dürfen", "dürft", "dürfen"], prat: ["durfte", "durftest", "durfte", "durften", "durftet", "durften"], pp: "gedurft", modal: true },
    sollen: { pres: ["soll", "sollst", "soll", "sollen", "sollt", "sollen"], prat: ["sollte", "solltest", "sollte", "sollten", "solltet", "sollten"], pp: "gesollt", modal: true },
    mögen: { pres: ["mag", "magst", "mag", "mögen", "mögt", "mögen"], prat: ["mochte", "mochtest", "mochte", "mochten", "mochtet", "mochten"], pp: "gemocht", modal: true }
  };
  const DE_INSEP = /^(be|ge|er|ver|zer|ent|emp|miss|über|hinter|wider)/;
  const HABEN = DE_TABLA.haben.pres, SEIN = DE_TABLA.sein.pres, WERDEN = DE_TABLA.werden.pres;
  const REFL_DE = ["mich", "dich", "sich", "uns", "euch", "sich"], REFL_DE_D = ["mir", "dir", "sich", "uns", "euch", "sich"];
  // «sich(D) die Zähne putzen [-, …]»: sich(D) = reflexivo en dativo (mir, dir…); lo que va antes del verbo es complemento.
  function analizaDe(raw) {
    let t = raw.trim(), refl = false, dativo = false;
    const br = (t.match(/\[([^\]]*)\]/) || [])[1];
    t = t.replace(/\s*\[[^\]]*\]/, "").trim();
    if (/^sich(\(D\))? /.test(t)) { refl = true; dativo = t.startsWith("sich(D)"); t = t.replace(/^sich(\(D\))? /, ""); }
    const palabras = t.split(" ");
    let inf = palabras.pop(), pref = "";
    const comp = palabras.join(" ");
    if (inf.includes("|")) [pref, inf] = inf.split("|");
    const datos = (br || "").split(",").map(s => s.trim());
    const [vc, prat, ppRaw] = datos;
    let aux = "haben", pp = null;
    if (ppRaw) { if (ppRaw.startsWith("ist ")) { aux = "sein"; pp = ppRaw.slice(4); } else pp = ppRaw === "-" ? null : ppRaw; }
    return { pref, inf, refl, dativo, comp, vc: vc && vc !== "-" ? vc : null, prat: prat && prat !== "-" ? prat : null, pp, aux, infCompleto: pref + inf };
  }
  const E_INS = /([td]|[^lrhmnaeiouäöü][mn]|chn)$/;
  function presDe(stem, i, cambio) {
    const fin = ["e", "st", "t", "en", "t", "en"][i];
    let r = (cambio && (i === 1 || i === 2)) ? cambio : stem;
    const eIns = E_INS.test(r) && !(cambio && (i === 1 || i === 2));
    if (i === 1) {
      if (/(s|ss|ß|z|x)$/.test(r)) return [r, "t"];
      if (cambio && /t$/.test(r)) return [r, "st"];
      return [r, eIns ? "est" : "st"];
    }
    if (i === 2) { if (cambio && /t$/.test(r)) return [r, ""]; return [r, eIns ? "et" : "t"]; }
    if (i === 4) return [r, eIns ? "et" : "t"];
    return [r, fin];
  }
  K.de = raw => {
    const v = analizaDe(raw), tabla = DE_TABLA[v.inf];
    let stem = v.inf.replace(/(en|n)$/, ""), elnErn = /(el|er)n$/.test(v.inf);
    if (elnErn) stem = v.inf.slice(0, -1);
    const REFL = v.dativo ? REFL_DE_D : REFL_DE;
    const res = {};
    // detrás del verbo conjugado: reflexivo, complemento y prefijo separable
    const cola = i => [...(v.refl ? [seg(" " + REFL[i], "p")] : []), ...(v.comp ? [seg(" " + v.comp, "p")] : []), ...(v.pref ? [seg(" " + v.pref, "p")] : [])];
    res.pres = [0, 1, 2, 3, 4, 5].map(i => {
      if (tabla) return partir(tabla.pres[i], ["e", "st", "t", "en", "t", "en"][i], stem);
      if (elnErn) {
        const f = [/eln$/.test(v.inf) ? stem.replace(/el$/, "l") + "e" : stem + "e", stem + "st", stem + "t", v.inf, stem + "t", v.inf][i];
        return partir(f, ["e", "st", "t", "n", "t", "n"][i], i === 0 && /eln$/.test(v.inf) ? stem.replace(/el$/, "l") : stem);
      }
      const [r, f] = presDe(stem, i, v.vc);
      return [seg(r, r === stem ? "r" : "x"), seg(f, "e")];
    });
    res.prat = [0, 1, 2, 3, 4, 5].map(i => {
      if (tabla) { const f = tabla.prat[i]; const fin = ["te", "test", "te", "ten", "tet", "ten"][i]; return f.endsWith(fin) ? [seg(f.slice(0, -fin.length), "x"), seg(fin, "e")] : partir(f, ["", "st", "", "en", "t", "en"][i], null); }
      if (v.prat) {
        if (/te$/.test(v.prat)) { const r = v.prat.slice(0, -2), fin = ["te", "test", "te", "ten", "tet", "ten"][i]; return [seg(r, "x"), seg(fin, "e")]; }
        const r = v.prat;
        let fin = ["", "st", "", "en", "t", "en"][i];
        if (i === 1 && /(s|ss|ß|z)$/.test(r)) fin = "est";
        if ((i === 1 || i === 4) && /[td]$/.test(r)) fin = i === 1 ? "est" : "et";
        return fin ? [seg(r, "x"), seg(fin, "e")] : [seg(r, "x")];
      }
      const fin = (E_INS.test(stem) ? "e" : "") + ["te", "test", "te", "ten", "tet", "ten"][i];
      return [seg(stem, "r"), seg(fin, "e")];
    });
    res.pres = res.pres.map((s, i) => [...s, ...cola(i)]);
    res.prat = res.prat.map((s, i) => [...s, ...cola(i)]);
    // Partizip II
    const sinGe = DE_INSEP.test(v.inf) || /ieren$/.test(v.inf);
    const finPP = (E_INS.test(stem) ? "e" : "") + "t";
    const ppRegular = v.pref + (sinGe ? "" : "ge") + stem + finPP;
    let pp = tabla ? v.pref + tabla.pp : v.pp, ppSegs;
    if (pp && pp !== ppRegular) ppSegs = [seg(pp, "x")];
    else { pp = ppRegular; ppSegs = [seg(v.pref + (sinGe ? "" : "ge"), "p"), seg(stem, "r"), seg(finPP, "e")]; }
    const aux = tabla && tabla.aux ? tabla.aux : v.aux;
    const AUX = aux === "sein" ? SEIN : HABEN;
    const medio = i => [...(v.refl ? [seg(" " + REFL[i], "p")] : []), seg(" … ", ""), ...(v.comp ? [seg(v.comp + " ", "p")] : [])];
    res.perf = AUX.map((a, i) => [seg(a, "a"), ...medio(i), ...ppSegs]);
    res.fut = WERDEN.map((a, i) => [seg(a, "a"), ...medio(i), seg(v.infCompleto, "r")]);
    const irregular = !!tabla || !!v.vc || !!v.prat || pp !== ppRegular;
    return { forms: res, pp, aux, refl: v.refl, reflForma: REFL[0], comp: v.comp, pref: v.pref, inf: (v.refl ? "sich " : "") + (v.comp ? v.comp + " " : "") + v.infCompleto, infSolo: v.infCompleto, irregular, modal: tabla && tabla.modal, tabla: !!tabla, nucleo: i => texto((tabla ? partir(tabla.pres[i], "", null) : res.pres[i]).filter(z => z.c !== "p")) };
  };

  // =============================================================== INGLÉS
  const EN_DOBLE = new Set(["begin", "forget", "prefer", "admit", "occur", "refer", "regret", "permit", "control", "travel", "cancel", "label", "model", "signal", "quarrel", "commit", "upset", "fulfil", "enrol", "unplug", "equip", "refer"]);
  const esCVC = w => /[^aeiou][aeiou][^aeiouwxy]$/.test(w) && (w.match(/[aeiouy]+/g) || []).length === 1;
  const ing = w => {
    if (w === "be") return "being";
    if (/ie$/.test(w)) return w.slice(0, -2) + "ying";
    if (/[^eioy]e$/.test(w) && w !== "be") return w.slice(0, -1) + "ing";
    if (EN_DOBLE.has(w) || esCVC(w)) return w + w.slice(-1) + "ing";
    return w + "ing";
  };
  const ed = w => {
    if (/e$/.test(w)) return w + "d";
    if (/[^aeiou]y$/.test(w)) return w.slice(0, -1) + "ied";
    if (EN_DOBLE.has(w) || esCVC(w)) return w + w.slice(-1) + "ed";
    return w + "ed";
  };
  const s3 = w => w === "have" ? "has" : w === "be" ? "is" : w === "do" ? "does" : w === "go" ? "goes" : /(s|sh|ch|x|z|o)$/.test(w) ? w + "es" : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + "ies" : w + "s";
  K.en = raw => {
    let [inf, pas, part] = raw.split("|").map(s => s && s.trim());
    inf = inf.replace(/^to /, "");
    const [v, ...resto] = inf.split(" "), part2 = resto.length ? " " + resto.join(" ") : "";
    const irregular = !!pas;
    pas = pas ? pas.split(" ")[0] : ed(v); part = part ? part.split(" ")[0] : pas;
    // Raíz común en un color y lo añadido en otro: make → mak|ing, stop → stop|ped, study → stud|ied
    const col = (forma, base) => {
      let i = 0; while (i < forma.length && i < base.length && forma[i] === base[i]) i++;
      if (i < base.length - 1 || i === 0) return [seg(forma, "x")];
      return i === forma.length ? [seg(forma, "r")] : [seg(forma.slice(0, i), "r"), seg(forma.slice(i), "e")];
    };
    const POS = ["my", "your", "his", "our", "your", "their"];
    const pt = i => part2 ? [seg(part2.replace("one's", POS[i == null ? 0 : i]).replace("someone", "someone"), "p")] : [];
    const res = {};
    const ESP = { be: ["am", "are", "is", "are", "are", "are"], have: ["have", "have", "has", "have", "have", "have"] };
    if (ESP[v]) res.pres = ESP[v].map((f, i) => [seg(f, v === "be" || i === 2 ? "x" : "r"), ...pt(i)]);
    else res.pres = [0, 1, 2, 3, 4, 5].map(i => [...(i === 2 ? col(s3(v), v) : [seg(v, "r")]), ...pt(i)]);
    const BE = ["am", "are", "is", "are", "are", "are"];
    res.cont = BE.map((a, i) => [seg(a, "a"), seg(" ", ""), ...col(ing(v), v), ...pt(i)]);
    if (v === "be") res.past = ["was", "were", "was", "were", "were", "were"].map((f, i) => [seg(f, "x"), ...pt(i)]);
    else res.past = [0, 1, 2, 3, 4, 5].map(i => [...(irregular ? [seg(pas, "x")] : col(pas, v)), ...pt(i)]);
    res.perf = ["have", "have", "has", "have", "have", "have"].map((a, i) => [seg(a, "a"), seg(" ", ""), ...(irregular ? [seg(part, "x")] : col(part, v)), ...pt(i)]);
    res.will = [0, 1, 2, 3, 4, 5].map(i => [seg("will ", "a"), seg(v, "r"), ...pt(i)]);
    res.going = BE.map((a, i) => [seg(a + " going to ", "a"), seg(v, "r"), ...pt(i)]);
    return { forms: res, irregular, pas, part, inf: "to " + inf, base: inf, ing: ing(v) + part2 };
  };

  // =============================================================== FRANCÉS
  const FR_ETRE = new Set(["aller", "venir", "revenir", "devenir", "arriver", "partir", "sortir", "entrer", "rentrer", "rester", "tomber", "naître", "mourir", "monter", "descendre", "retourner", "passer_"]);
  const FR_IRR = {
    être: { pres: ["suis", "es", "est", "sommes", "êtes", "sont"], pp: "été", fut: "ser", imp: "ét" },
    avoir: { pres: ["ai", "as", "a", "avons", "avez", "ont"], pp: "eu", fut: "aur" },
    aller: { pres: ["vais", "vas", "va", "allons", "allez", "vont"], pp: "allé", fut: "ir" },
    faire: { pres: ["fais", "fais", "fait", "faisons", "faites", "font"], pp: "fait", fut: "fer" },
    dire: { pres: ["dis", "dis", "dit", "disons", "dites", "disent"], pp: "dit" },
    pouvoir: { pres: ["peux", "peux", "peut", "pouvons", "pouvez", "peuvent"], pp: "pu", fut: "pourr" },
    vouloir: { pres: ["veux", "veux", "veut", "voulons", "voulez", "veulent"], pp: "voulu", fut: "voudr" },
    devoir: { pres: ["dois", "dois", "doit", "devons", "devez", "doivent"], pp: "dû", fut: "devr" },
    savoir: { pres: ["sais", "sais", "sait", "savons", "savez", "savent"], pp: "su", fut: "saur" },
    venir: { pres: ["viens", "viens", "vient", "venons", "venez", "viennent"], pp: "venu", fut: "viendr" },
    revenir: { pres: ["reviens", "reviens", "revient", "revenons", "revenez", "reviennent"], pp: "revenu", fut: "reviendr" },
    devenir: { pres: ["deviens", "deviens", "devient", "devenons", "devenez", "deviennent"], pp: "devenu", fut: "deviendr" },
    tenir: { pres: ["tiens", "tiens", "tient", "tenons", "tenez", "tiennent"], pp: "tenu", fut: "tiendr" },
    obtenir: { pres: ["obtiens", "obtiens", "obtient", "obtenons", "obtenez", "obtiennent"], pp: "obtenu", fut: "obtiendr" },
    prendre: { pres: ["prends", "prends", "prend", "prenons", "prenez", "prennent"], pp: "pris" },
    apprendre: { pres: ["apprends", "apprends", "apprend", "apprenons", "apprenez", "apprennent"], pp: "appris" },
    comprendre: { pres: ["comprends", "comprends", "comprend", "comprenons", "comprenez", "comprennent"], pp: "compris" },
    mettre: { pres: ["mets", "mets", "met", "mettons", "mettez", "mettent"], pp: "mis" },
    promettre: { pres: ["promets", "promets", "promet", "promettons", "promettez", "promettent"], pp: "promis" },
    permettre: { pres: ["permets", "permets", "permet", "permettons", "permettez", "permettent"], pp: "permis" },
    voir: { pres: ["vois", "vois", "voit", "voyons", "voyez", "voient"], pp: "vu", fut: "verr" },
    croire: { pres: ["crois", "crois", "croit", "croyons", "croyez", "croient"], pp: "cru" },
    boire: { pres: ["bois", "bois", "boit", "buvons", "buvez", "boivent"], pp: "bu" },
    lire: { pres: ["lis", "lis", "lit", "lisons", "lisez", "lisent"], pp: "lu" },
    écrire: { pres: ["écris", "écris", "écrit", "écrivons", "écrivez", "écrivent"], pp: "écrit" },
    vivre: { pres: ["vis", "vis", "vit", "vivons", "vivez", "vivent"], pp: "vécu" },
    suivre: { pres: ["suis", "suis", "suit", "suivons", "suivez", "suivent"], pp: "suivi" },
    partir: { pres: ["pars", "pars", "part", "partons", "partez", "partent"], pp: "parti" },
    sortir: { pres: ["sors", "sors", "sort", "sortons", "sortez", "sortent"], pp: "sorti" },
    dormir: { pres: ["dors", "dors", "dort", "dormons", "dormez", "dorment"], pp: "dormi" },
    sentir: { pres: ["sens", "sens", "sent", "sentons", "sentez", "sentent"], pp: "senti" },
    servir: { pres: ["sers", "sers", "sert", "servons", "servez", "servent"], pp: "servi" },
    mentir: { pres: ["mens", "mens", "ment", "mentons", "mentez", "mentent"], pp: "menti" },
    ouvrir: { pres: ["ouvre", "ouvres", "ouvre", "ouvrons", "ouvrez", "ouvrent"], pp: "ouvert" },
    offrir: { pres: ["offre", "offres", "offre", "offrons", "offrez", "offrent"], pp: "offert" },
    découvrir: { pres: ["découvre", "découvres", "découvre", "découvrons", "découvrez", "découvrent"], pp: "découvert" },
    souffrir: { pres: ["souffre", "souffres", "souffre", "souffrons", "souffrez", "souffrent"], pp: "souffert" },
    connaître: { pres: ["connais", "connais", "connaît", "connaissons", "connaissez", "connaissent"], pp: "connu" },
    reconnaître: { pres: ["reconnais", "reconnais", "reconnaît", "reconnaissons", "reconnaissez", "reconnaissent"], pp: "reconnu" },
    conduire: { pres: ["conduis", "conduis", "conduit", "conduisons", "conduisez", "conduisent"], pp: "conduit" },
    construire: { pres: ["construis", "construis", "construit", "construisons", "construisez", "construisent"], pp: "construit" },
    traduire: { pres: ["traduis", "traduis", "traduit", "traduisons", "traduisez", "traduisent"], pp: "traduit" },
    produire: { pres: ["produis", "produis", "produit", "produisons", "produisez", "produisent"], pp: "produit" },
    recevoir: { pres: ["reçois", "reçois", "reçoit", "recevons", "recevez", "reçoivent"], pp: "reçu", fut: "recevr" },
    courir: { pres: ["cours", "cours", "court", "courons", "courez", "courent"], pp: "couru", fut: "courr" },
    mourir: { pres: ["meurs", "meurs", "meurt", "mourons", "mourez", "meurent"], pp: "mort", fut: "mourr" },
    rire: { pres: ["ris", "ris", "rit", "rions", "riez", "rient"], pp: "ri" },
    sourire: { pres: ["souris", "souris", "sourit", "sourions", "souriez", "sourient"], pp: "souri" },
    plaire: { pres: ["plais", "plais", "plaît", "plaisons", "plaisez", "plaisent"], pp: "plu" },
    asseoir: { pres: ["assieds", "assieds", "assied", "asseyons", "asseyez", "asseyent"], pp: "assis", fut: "assiér" },
    éteindre: { pres: ["éteins", "éteins", "éteint", "éteignons", "éteignez", "éteignent"], pp: "éteint" },
    peindre: { pres: ["peins", "peins", "peint", "peignons", "peignez", "peignent"], pp: "peint" },
    craindre: { pres: ["crains", "crains", "craint", "craignons", "craignez", "craignent"], pp: "craint" },
    plaindre: { pres: ["plains", "plains", "plaint", "plaignons", "plaignez", "plaignent"], pp: "plaint" },
    rejoindre: { pres: ["rejoins", "rejoins", "rejoint", "rejoignons", "rejoignez", "rejoignent"], pp: "rejoint" },
    battre: { pres: ["bats", "bats", "bat", "battons", "battez", "battent"], pp: "battu" },
    envoyer: { pres: ["envoie", "envoies", "envoie", "envoyons", "envoyez", "envoient"], pp: "envoyé", fut: "enverr" },
    naître: { pres: ["nais", "nais", "naît", "naissons", "naissez", "naissent"], pp: "né" },
    cueillir: { pres: ["cueille", "cueilles", "cueille", "cueillons", "cueillez", "cueillent"], pp: "cueilli", fut: "cueiller" },
    vaincre: { pres: ["vaincs", "vaincs", "vainc", "vainquons", "vainquez", "vainquent"], pp: "vaincu" },
    souvenir: { pres: ["souviens", "souviens", "souvient", "souvenons", "souvenez", "souviennent"], pp: "souvenu", fut: "souviendr" },
    appartenir: { pres: ["appartiens", "appartiens", "appartient", "appartenons", "appartenez", "appartiennent"], pp: "appartenu", fut: "appartiendr" },
    prévenir: { pres: ["préviens", "préviens", "prévient", "prévenons", "prévenez", "préviennent"], pp: "prévenu", fut: "préviendr" },
    interdire: { pres: ["interdis", "interdis", "interdit", "interdisons", "interdisez", "interdisent"], pp: "interdit" },
    décrire: { pres: ["décris", "décris", "décrit", "décrivons", "décrivez", "décrivent"], pp: "décrit" },
    fuir: { pres: ["fuis", "fuis", "fuit", "fuyons", "fuyez", "fuient"], pp: "fui" },
    endormir: { pres: ["endors", "endors", "endort", "endormons", "endormez", "endorment"], pp: "endormi" },
    cuire: { pres: ["cuis", "cuis", "cuit", "cuisons", "cuisez", "cuisent"], pp: "cuit" },
    atteindre: { pres: ["atteins", "atteins", "atteint", "atteignons", "atteignez", "atteignent"], pp: "atteint" },
    taire: { pres: ["tais", "tais", "tait", "taisons", "taisez", "taisent"], pp: "tu" },
    bouillir: { pres: ["bous", "bous", "bout", "bouillons", "bouillez", "bouillent"], pp: "bouilli" },
    résoudre: { pres: ["résous", "résous", "résout", "résolvons", "résolvez", "résolvent"], pp: "résolu" },
    valoir: { pres: ["vaux", "vaux", "vaut", "valons", "valez", "valent"], pp: "valu", fut: "vaudr" },
    acquérir: { pres: ["acquiers", "acquiers", "acquiert", "acquérons", "acquérez", "acquièrent"], pp: "acquis", fut: "acquerr" }
  };
  const FR_2G = new Set(["finir", "choisir", "réussir", "remplir", "réfléchir", "grossir", "maigrir", "grandir", "rougir", "ralentir", "obéir", "agir", "bâtir", "punir", "nourrir", "guérir", "saisir", "applaudir", "avertir", "garantir", "investir", "fournir", "établir", "définir", "vieillir", "rajeunir", "accomplir", "envahir", "trahir", "ravir", "unir", "réunir", "bénir", "atterrir", "réjouir", "vomir"]);
  const FR_IMP = ["ais", "ais", "ait", "ions", "iez", "aient"], FR_FUT = ["ai", "as", "a", "ons", "ez", "ont"];
  const ALLER = ["vais", "vas", "va", "allons", "allez", "vont"], AVOIR = FR_IRR.avoir.pres, ETRE = FR_IRR.être.pres;
  const REFL_FR = ["me", "te", "se", "nous", "vous", "se"];
  const vocal = w => /^[aeiouéèêâîôûœh]/i.test(w) && !/^(haï|hach|hurl|hais|hont|héro|hibou|hors|hauss|heurt)/.test(w);
  K.fr = raw => {
    let inf = raw.trim(), refl = false, comp = "";
    if (/^(se |s')/.test(inf)) { refl = true; inf = inf.replace(/^(se |s')/, ""); }
    if (inf.includes(" ")) { const [a, ...b] = inf.split(" "); inf = a; comp = b.join(" "); }
    const irr = FR_IRR[inf];
    let tipo = irr ? "irr" : FR_2G.has(inf) ? "ir2" : /er$/.test(inf) ? "er" : /re$/.test(inf) ? "re" : "irr";
    let stem = inf.slice(0, -2), res = {};
    const finPres = tipo === "er" ? ["e", "es", "e", "ons", "ez", "ent"] : tipo === "ir2" ? ["is", "is", "it", "issons", "issez", "issent"] : tipo === "re" ? ["s", "s", "", "ons", "ez", "ent"] : ["s", "s", "t", "ons", "ez", "ent"];
    let cambio = null;
    // cambios ortográficos de los verbos en -er
    const raizPres = i => {
      if (tipo !== "er") return stem;
      const fuerte = [0, 1, 2, 5].includes(i);
      if (fuerte) {
        if (/(el|et)$/.test(stem) && /^(appel|rappel|jet|rejet|épel|renouvel|feuillet)/.test(stem)) { cambio = "doble"; return stem + stem.slice(-1); }
        if (/e[^aeiouyéèêëàâîïôû]$/.test(stem)) { cambio = "è"; return stem.replace(/e([^aeiouyéèêëàâîïôû])$/, "è$1"); }
        if (/é[^aeiouyéèêëàâîïôû]+$/.test(stem)) { cambio = "è"; return stem.replace(/é([^aeiouyéèêëàâîïôû]+)$/, "è$1"); }
        if (/[oua]y$/.test(stem)) { cambio = "y→i"; return stem.slice(0, -1) + "i"; }
      }
      if (i === 3) { if (/c$/.test(stem)) { cambio = "ç"; return stem.slice(0, -1) + "ç"; } if (/g$/.test(stem)) { cambio = "ge"; return stem + "e"; } }
      return stem;
    };
    res.pres = [0, 1, 2, 3, 4, 5].map(i => {
      if (irr) return partir(irr.pres[i], finPres[i] || "", stem);
      if (tipo === "ir2") return [seg(stem, "r"), seg(finPres[i], "e")];
      const r = raizPres(i);
      return [seg(r, r === stem ? "r" : "x"), ...(finPres[i] ? [seg(finPres[i], "e")] : [])];
    });
    // imparfait: raíz de «nous» sin -ons
    const nous = texto(res.pres[3]);
    let impStem = irr && irr.imp ? irr.imp : nous.replace(/ons$/, "");
    res.imp = FR_IMP.map((f, i) => {
      let r = impStem;
      if (tipo === "er" && /ç$/.test(r) && (i === 3 || i === 4)) r = r.slice(0, -1) + "c";
      if (tipo === "er" && /ge$/.test(r) && (i === 3 || i === 4)) r = r.slice(0, -1);
      return [seg(r, r === stem || r === stem + "iss" ? "r" : (irr ? "x" : "r")), seg(f, "e")];
    });
    // futur simple
    let futStem = irr && irr.fut ? irr.fut : tipo === "re" || (irr && /re$/.test(inf)) ? inf.slice(0, -1) : inf;
    if (!irr && tipo === "er") {
      if (cambio === "doble") futStem = stem + stem.slice(-1) + "er";
      else if (cambio === "è" && /e[^aeiouyéèêëàâîïôû]$/.test(stem)) futStem = stem.replace(/e([^aeiouyéèêëàâîïôû])$/, "è$1") + "er";
      else if (/[oua]y$/.test(stem)) futStem = stem.slice(0, -1) + "ier";
    }
    res.fut = FR_FUT.map(f => [seg(futStem, irr && irr.fut ? "x" : "r"), seg(f, "e")]);
    // participio y passé composé
    const pp = irr ? irr.pp : tipo === "er" ? stem + "é" : tipo === "ir2" ? stem + "i" : stem + "u";
    const ppSeg = irr ? [seg(pp, "x")] : [seg(stem, "r"), seg(pp.slice(stem.length), "e")];
    const etre = refl || FR_ETRE.has(inf);
    const AUXI = etre ? ETRE : AVOIR;
    res.pc = AUXI.map((a, i) => [seg(a, "a"), seg(" ", ""), ...ppSeg, ...(etre ? [seg(i >= 3 ? "(e)s" : "(e)", "e")] : [])]);
    res.proche = ALLER.map(a => [seg(a, "a"), seg(" ", ""), seg(inf, "r")]);
    // pronombres reflexivos y elisión
    const pref = (segs, i, pron) => { const t = texto(segs); return [seg(vocal(t) && /e$/.test(pron) ? pron.slice(0, -1) + "'" : pron + " ", "p"), ...segs]; };
    if (refl) {
      ["pres", "imp", "fut"].forEach(t => res[t] = res[t].map((s, i) => pref(s, i, REFL_FR[i])));
      res.pc = res.pc.map((s, i) => pref(s, i, REFL_FR[i]));
      res.proche = res.proche.map((s, i) => [s[0], s[1], seg(vocal(inf) && /e$/.test(REFL_FR[i]) ? REFL_FR[i].slice(0, -1) + "'" : REFL_FR[i] + " ", "p"), s[2]]);
    }
    if (comp) for (const t of Object.keys(res)) res[t] = res[t].map(s => [...s, seg(" " + comp, "p")]);
    const irregular = tipo === "irr";
    return { forms: res, pp, etre, refl, inf: (refl ? (vocal(inf) ? "s'" : "se ") : "") + inf + (comp ? " " + comp : ""), base: inf, irregular, tipo, cambio };
  };
  K.je = forma => vocal(forma) ? "j'" : "je ";

  // =============================================================== TIEMPOS PARA LA PANTALLA
  K.TIEMPOS = {
    es: { presente: [["pres", "Presente", true], ["cont", "Estar + gerundio", false]], pasado: [["indef", "Indefinido (hablé)", true], ["perf", "Perfecto (he hablado)", true], ["imp", "Imperfecto (hablaba)", false]], futuro: [["ira", "Ir a + infinitivo", true], ["fut", "Futuro simple (hablaré)", false]] },
    de: { presente: [["pres", "Präsens", true]], pasado: [["perf", "Perfekt (el hablado)", true], ["prat", "Präteritum (el escrito)", false]], futuro: [["fut", "Futur I (werden + inf.)", false], ["pres", "Präsens + «morgen» (lo más común)", true]] },
    en: { presente: [["pres", "Present simple", true], ["cont", "Present continuous", true]], pasado: [["past", "Past simple", true], ["perf", "Present perfect", false]], futuro: [["going", "Going to", true], ["will", "Will", true]] },
    fr: { presente: [["pres", "Présent", true]], pasado: [["pc", "Passé composé", true], ["imp", "Imparfait", true]], futuro: [["proche", "Futur proche (aller + inf.)", true], ["fut", "Futur simple", false]] }
  };

  // Frase de ejemplo para cada tiempo (misma idea en los cuatro idiomas, 1.ª persona).
  K.ejemplo = (lang, tiempo, c) => {
    const f0 = c.forms[tiempo] ? texto(c.forms[tiempo][0]) : "";
    if (lang === "es") {
      const m = { pres: "Yo " + f0 + " todos los días.", cont: "Ahora mismo " + f0 + ".", indef: "Ayer " + f0 + ".", perf: "Hoy " + f0 + ".", imp: "Antes " + f0 + " a menudo.", ira: "Mañana " + f0 + ".", fut: "Mañana " + f0 + "." };
      return m[tiempo];
    }
    if (lang === "de") {
      const nucleo = t => texto(c.forms[t][0].filter(z => z.c !== "p"));
      const refl = c.refl ? " " + c.reflForma : "", comp = c.comp ? " " + c.comp : "", sep = c.pref ? " " + c.pref : "";
      if (tiempo === "pres") return { a: "Ich " + nucleo("pres") + refl + " jeden Tag" + comp + sep + ".", b: "Morgen " + nucleo("pres") + " ich" + refl + comp + sep + "." };
      if (tiempo === "prat") return "Gestern " + nucleo("prat") + " ich" + refl + comp + sep + ".";
      if (tiempo === "perf") return "Gestern " + (c.aux === "sein" ? "bin" : "habe") + " ich" + refl + comp + " " + c.pp + ".";
      if (tiempo === "fut") return "Morgen werde ich" + refl + comp + " " + c.infSolo + ".";
    }
    if (lang === "en") {
      const m = { pres: "I " + f0 + " every day.", cont: "Right now I " + f0 + ".", past: "Yesterday I " + f0 + ".", perf: "Today I " + f0 + ".", going: "Tomorrow I " + f0 + ".", will: "Tomorrow I " + f0 + "." };
      return m[tiempo];
    }
    if (lang === "fr") {
      const je = t => (/^(me |m'|j')/.test(t) ? "je " : K.je(t)) + t;
      const conJe = t => /^(m'|me )/.test(t) ? "je " + t : K.je(t) + t;
      const m = { pres: conJe(f0) + " tous les jours.", imp: "Avant, " + conJe(f0) + " souvent.", fut: "Demain, " + conJe(f0) + ".", pc: "Hier, " + conJe(f0) + ".", proche: "Demain, " + conJe(f0) + "." };
      return m[tiempo];
    }
  };
  K.texto = texto;
  return K;
})();
