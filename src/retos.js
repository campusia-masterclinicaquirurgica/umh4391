/* ══ Retos de los 8 laboratorios de umh4391: se GENERAN y se CORRIGEN por código (lógica pura, sin DOM; se prueba en Node: tests/retos_test.cjs).
   Un reto guarda DATOS, no frases: el enunciado es una referencia a LABS[lab].retos[plantilla] y sus huecos ({0}, {1}…) son números,
   textos {es,en,pt} o plantillas anidadas {t, a}. La interfaz lo traduce al pintar, en el idioma del momento.
   Misma semilla → mismo reto (el profesorado puede reproducir cualquier variante). ══ */

/* semilla a partir de un texto (FNV-1a de 32 bits) */
function hashStr(s) { let h = 0x811c9dc5; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
const elige = (r, a) => a[Math.floor(r() * a.length)];
function mezcla(a, r) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
/* opción múltiple: la correcta y los distractores, mezclados; devuelve {opc, ok} */
function om(r, buena, malas) { const o = mezcla([buena, ...malas], r); return {opc: o, ok: o.indexOf(buena)}; }
const entre = (r, a, b, paso = 1) => a + Math.floor(r() * (Math.floor((b - a) / paso) + 1)) * paso;

/* formato de números dentro de los retos: cadenas ya con la coma o el punto de cada idioma, para que la interfaz no redondee */
const fx = (x, d = 1) => { const s = Number(x).toFixed(d); return {es: s.replace('.', ','), en: s, pt: s.replace('.', ',')}; };
const nfr = (x, d = 1) => Math.abs(x - Math.round(x)) < 1e-9 ? Math.round(x) : fx(x, d);
const num2 = x => { const s = String(+Number(x).toPrecision(6)); return {es: s.replace('.', ','), en: s, pt: s.replace('.', ',')}; };

/* plantillas de post-test de cada laboratorio (la «pre» es el reto de predicción, siempre el primero) */
const PLANTILLAS = {pregunta: ['tipo', 'pico', 'afirma'], fuentes: ['nivel', 'afirma'], validez: ['dominio', 'perd', 'afirma'], resultados: ['clase', 'ic', 'afirma'],
  aplicar: ['factor', 'peer', 'lhh', 'afirma'], grade: ['nivel', 'dominio', 'afirma'], ia: ['guia', 'problema', 'vpp', 'afirma'], referencias: ['correcta', 'paginas', 'afirma']};
/* tema del programa que trabaja cada plantilla */
const _T = (lab, tema) => Object.fromEntries(['pre', ...PLANTILLAS[lab]].map(p => [p, tema]));
const TEMA_PL = {pregunta: _T('pregunta', '2.1'), fuentes: _T('fuentes', '1.1'), validez: _T('validez', '3.1'), resultados: _T('resultados', '3.2'), aplicar: _T('aplicar', '3.3'), grade: _T('grade', '2.2'), ia: _T('ia', '1.2'), referencias: _T('referencias', '4.1')};

const tpl = (t, ...a) => ({t, a});                        // plantilla anidada: se rellena al pintar
const VF = v => v ? LABS.meta.vf.v : LABS.meta.vf.f;
/* reto de clasificación a partir de un banco [{k, txt, …}] y un diccionario de categorías; n = número de opciones */
function deBanco(r, banco, cats, n = 4, por = null) {
  const x = elige(r, banco), otras = mezcla(Object.keys(cats).filter(k => k !== x.k), r).slice(0, n - 1);
  return {tipo: 'om', ...om(r, cats[x.k], otras.map(k => cats[k])), a: [x.txt], solA: [x.txt, cats[x.k], por ? x[por] : ''], clave: [cats[x.k]], data: {i: banco.indexOf(x), k: x.k}};
}
const deAfirma = (r, lista) => { const x = elige(r, lista); return {tipo: 'vf', ok: x.v, a: [x.txt], solA: [x.txt, VF(x.v), x.por], clave: [], data: {i: lista.indexOf(x)}}; };
const tabla2 = (cab, filas) => ({cab, filas});

/* generadores: cada uno recibe el PRNG de su semilla y devuelve el reto como datos. Las cifras salen de src/nucleo.js.
   «clave» y «numeros» son lo que el tutor no puede decir. */
const preDe = lab => r => { const O = LABS[lab].preOp; return {tipo: 'om', ...om(r, O[0], O.slice(1)), clave: [O[0]]}; };
/* intervalo de cada clase respecto a la diferencia mínima importante m (en las mismas unidades) */
function icDeClase(r, k, m) {
  const u = m / 10, a = (x, y) => entre(r, Math.round(x / u), Math.round(y / u)) * u;
  let lo, hi;
  if (k === 'relevante') { lo = a(m * 1.1, m * 2); hi = lo + a(m * 0.3, m * 1.5); }
  else if (k === 'irrelevante') { lo = a(m * 0.1, m * 0.4); hi = lo + a(m * 0.1, m * 0.4); }
  else if (k === 'dudosa') { lo = a(m * 0.1, m * 0.7); hi = a(m * 1.2, m * 2); }
  else if (k === 'perjuicio') { hi = -a(m * 0.1, m * 0.6); lo = hi - a(m * 0.3, m * 1.2); }
  else if (k === 'equivalente') { lo = -a(m * 0.1, m * 0.6); hi = a(m * 0.1, m * 0.6); }
  else { lo = -a(m * 0.1, m * 0.8); hi = a(m * 1.2, m * 2.2); }
  return [redondea(lo, 1), redondea(hi, 1)];
}
const GEN = {
  pregunta: {
    pre: preDe('pregunta'),
    tipo: r => deBanco(r, LABS.pregunta.tipoCasos, LABS.pregunta.tipo, 4, 'por'),
    pico: r => deBanco(r, LABS.pregunta.picoCasos, LABS.pregunta.partesN, 4),
    afirma: r => deAfirma(r, LABS.pregunta.afirma)
  },
  fuentes: {
    pre: preDe('fuentes'),
    nivel: r => deBanco(r, LABS.fuentes.nivCasos, LABS.fuentes.nivel, 4, 'por'),
    afirma: r => deAfirma(r, LABS.fuentes.afirma)
  },
  validez: {
    pre: preDe('validez'),
    dominio: r => deBanco(r, LABS.validez.domCasos, LABS.validez.dom, 4, 'por'),
    perd: r => { const p = elige(r, [1, 2, 3, 4, 6, 8, 10, 12, 15, 18, 22, 25, 30, 35]), k = riesgoSesgo({perd: p}).D.perd, J = LABS.validez.juicio;
      return {tipo: 'om', ...om(r, J[k], Object.keys(J).filter(x => x !== k).map(x => J[x])), a: [p], solA: [p, J[k]], clave: [J[k]], data: {p}}; },
    afirma: r => deAfirma(r, LABS.validez.afirma)
  },
  resultados: {
    pre: preDe('resultados'),
    clase: r => { const C = LABS.resultados.clase, D = LABS.resultados.claseDef, k = elige(r, Object.keys(C)), m = elige(r, [1, 2, 5, 10]), [lo, hi] = icDeClase(r, k, m), d = redondea((lo + hi) / 2, 1);
      if (clasificaIC(lo, hi, m) !== k) throw new Error('icDeClase ' + k);
      const otras = mezcla(Object.keys(C).filter(x => x !== k), r).slice(0, 3);
      return {tipo: 'om', ...om(r, C[k], otras.map(x => C[x])), a: [m, fx(d, 1), fx(lo, 1), fx(hi, 1)], solA: [m, fx(d, 1), fx(lo, 1), fx(hi, 1), C[k], D[k]], clave: [C[k]], data: {k, m, lo, hi}}; },
    ic: r => { const d = entre(r, 10, 120) / 10, ee = entre(r, 5, 40) / 10, v = redondea(d - 1.96 * ee, 2);
      return {tipo: 'num', ok: v, tolAbs: 0.011, unidad: '', a: [fx(d, 1), fx(ee, 1)], solA: [fx(d, 1), fx(ee, 1), fx(v, 2)], numeros: [v], data: {d, ee}}; },
    afirma: r => deAfirma(r, LABS.resultados.afirma)
  },
  aplicar: {
    pre: preDe('aplicar'),
    factor: r => { const nnt = entre(r, 8, 60), f = elige(r, [0.25, 0.5, 1.5, 2, 2.5, 3, 4]), x = nntPaciente(nnt, f), v = Math.ceil(x - 1e-9);
      return {tipo: 'num', ok: v, tolAbs: 0.01, unidad: '', a: [nnt, num2(f)], solA: [nnt, num2(f), num2(redondea(x, 2)), v], numeros: [v, redondea(x, 2)], data: {nnt, f}}; },
    peer: r => { const p = entre(r, 4, 40), rrr = elige(r, [15, 20, 25, 30, 40, 50]), x = nntDe(p / 100, rrr / 100), v = Math.ceil(x - 1e-9);
      return {tipo: 'num', ok: v, tolAbs: 0.01, unidad: '', a: [p, rrr], solA: [p, rrr, num2(p / 100), num2(rrr / 100), fx(x, 2), v], numeros: [v, redondea(x, 2)], data: {p, rrr}}; },
    lhh: r => { const nnt = entre(r, 5, 60), nnh = entre(r, 5, 120), v = redondea(lhh(nnt, nnh), 2), R = LABS.aplicar;
      return {tipo: 'num', ok: v, tolAbs: 0.011, unidad: '', a: [nnt, nnh], solA: [nnt, nnh, fx(v, 2), v >= 1 ? R.lhhMas : R.lhhMenos], numeros: [v], data: {nnt, nnh}}; },
    afirma: r => deAfirma(r, LABS.aplicar.afirma)
  },
  grade: {
    pre: preDe('grade'),
    nivel: r => { const dis = elige(r, ['eca', 'obs']), baja = dis === 'eca' ? entre(r, 0, 3) : entre(r, 0, 1), sube = dis === 'obs' ? entre(r, 0, 2) : 0,
        c = certeza({diseno: dis, rob: baja, gran: sube}), N = LABS.grade.nivel, k = c.nivel;
      return {tipo: 'om', ...om(r, N[k], Object.keys(N).filter(x => x !== k).map(x => N[x])), a: [LABS.grade.dis[dis], baja, sube], solA: [LABS.grade.dis[dis], baja, sube, N[k]], clave: [N[k]], data: {dis, baja, sube}}; },
    dominio: r => deBanco(r, LABS.grade.domCasos, LABS.grade.dom, 4, 'por'),
    afirma: r => deAfirma(r, LABS.grade.afirma)
  },
  ia: {
    pre: preDe('ia'),
    guia: r => deBanco(r, LABS.ia.guiaCasos, LABS.ia.guia, 4, 'por'),
    problema: r => deBanco(r, LABS.ia.probCasos, LABS.ia.prob, 4, 'por'),
    vpp: r => { const se = entre(r, 70, 98), es = entre(r, 70, 98), p = elige(r, [1, 2, 5, 10, 20, 30, 40]), v = redondea(vpp(se / 100, es / 100, p / 100) * 100, 1);
      return {tipo: 'num', ok: v, tolAbs: 0.6, unidad: '%', a: [se, es, p], solA: [se, es, p, nfr(v)], numeros: [v], data: {se, es, p}}; },
    afirma: r => deAfirma(r, LABS.ia.afirma)
  },
  referencias: {
    pre: preDe('referencias'),
    correcta: r => { const B = LABS.referencias.banco, ref = elige(r, B), ok = vancouver(ref);
      const malas = ['nombre', 'anio', 'etal'].concat(ref.revistaLarga && ref.revistaLarga !== ref.revista ? ['revista'] : []).map(k => vancouverMal(ref, k)).concat([apa(ref)]).filter(s => s !== ok);
      const elegidas = mezcla([...new Set(malas)], r).slice(0, 3);
      return {tipo: 'om', ...om(r, ok, elegidas), solA: [ok], clave: [ok], data: {i: B.indexOf(ref)}}; },
    paginas: r => { let pi, pf, ok; do { pi = entre(r, 100, 1990); pf = pi + entre(r, 2, 18); ok = abrevPag(pi, pf); } while (ok === `${pi}-${pf}`);
      const ops = [...new Set([ok, `${pi}-${pf}`, `${pi}-${String(pf).slice(-1)}`, `pp. ${pi}–${pf}`, `${pi}-${String(pf).slice(-3)}`])].filter(x => x !== ok);
      return {tipo: 'om', ...om(r, ok, mezcla(ops, r).slice(0, 3)), a: [pi, pf], solA: [pi, pf, ok], clave: [ok], data: {pi, pf}}; },
    afirma: r => deAfirma(r, LABS.referencias.afirma)
  }
};

/* reto completo a partir de laboratorio, plantilla y semilla */
function nuevoReto(lab, pl, seed) {
  const s = seed >>> 0, g = GEN[lab][pl](prng(s), s);
  return {id: `${lab}.${pl}#${s}`, lab, pl, seed: s, pre: pl === 'pre', tema: g.tema || TEMA_PL[lab][pl], tipo: g.tipo, a: g.a || [], opc: g.opc, ok: g.ok,
    tolAbs: g.tolAbs, tolRel: g.tolRel, unidad: g.unidad || '', pares: g.pares, orden: g.orden, pistaA: g.pistaA || g.a || [], solA: g.solA || g.a || [],
    clave: g.clave || [], numeros: g.numeros || [], data: g.data || {}};
}
/* corrección: el código decide; devuelve si es correcta y la puntuación con la penalización del programa (para el simulacro) */
function corrige(reto, resp) { const p = puntuaItem(reto, resp); return {ok: p === 1, p}; }

/* siguiente plantilla dentro de un laboratorio: primero las que tocan repaso (Leitner), luego la caja más baja y la más antigua;
   nunca la misma dos veces seguidas (práctica intercalada). Devuelve también el motivo, para enseñarlo. */
function eligePlantilla(lab, cajas, ultima, ahora = Date.now()) {
  const pls = PLANTILLAS[lab], est = pls.map((pl, i) => { const c = cajas[lab + '.' + pl]; return {pl, i, nueva: !c, toca: tocaRepasar(c, ahora), caja: c ? c.caja : 0, ts: c ? c.ts : 0}; });
  const cand = est.filter(e => e.pl !== ultima || pls.length === 1);
  cand.sort((a, b) => (b.toca - a.toca) || (a.caja - b.caja) || (a.ts - b.ts) || (a.i - b.i));
  const e = cand[0]; return {pl: e.pl, motivo: e.nueva ? 'nueva' : e.toca ? 'toca_repaso' : 'menor_caja'};
}
/* repasos pendientes en todos los laboratorios (plantillas ya vistas a las que les toca según su caja) */
const pendientesRepaso = (cajas, ahora = Date.now()) => Object.keys(cajas).filter(k => tocaRepasar(cajas[k], ahora)).sort((a, b) => cajas[a].caja - cajas[b].caja || cajas[a].ts - cajas[b].ts);

/* pre/post por laboratorio: pre = reto de predicción; post = primeros 3 retos de práctica. Solo cuentan los laboratorios con los dos. */
function prePost(labs) {
  const pares = Object.keys(labs || {}).map(k => labs[k]).filter(l => l && l.pre && l.post && l.post.length).map(l => ({pre: l.pre.ok ? 1 : 0, post: media(l.post.slice(0, 3).map(x => x.ok ? 1 : 0))}));
  if (!pares.length) return {n: 0, pre: null, post: null, g: null};
  const pre = media(pares.map(x => x.pre)), post = media(pares.map(x => x.post));
  return {n: pares.length, pre: redondea(pre * 100, 0), post: redondea(post * 100, 0), g: gananciaNorm(pre * 100, post * 100, 100)};
}

/* ── registro exportado y panel del profesorado ── */
const ESQUEMA = 'umh4391-registro';
const DICCIONARIO = [
  ['esquema', 'texto', 'Siempre «umh4391-registro»'], ['version', 'entero', 'Versión del formato'], ['app', 'texto', 'Identificador de la app (umh4391)'],
  ['pid', 'texto', 'Seudónimo aleatorio creado en el navegador; no identifica a la persona'], ['dia', 'fecha', 'Día de la exportación (AAAA-MM-DD), sin hora'], ['idioma', 'texto', 'Idioma de la interfaz (es, en, pt)'],
  ['eventos[].t', 'entero', 'Segundos desde el primer evento registrado'], ['eventos[].v', 'texto', 'Tipo: respuesta, pista, solucion, tutor, explicacion, experimento, lectura (descarga de la lectura crítica), referencias (referencias añadidas)'],
  ['eventos[].lab', 'texto', 'Laboratorio (pregunta, fuentes, validez, resultados, aplicar, grade, ia, referencias)'], ['eventos[].pl', 'texto', 'Plantilla del reto (pre = predicción)'],
  ['eventos[].tema', 'texto', 'Tema del programa (1.1–1.2, 2.1–2.2, 3.1–3.3, 4.1)'], ['eventos[].ok', 'lógico', 'Respuesta correcta (solo en «respuesta»)'], ['eventos[].pre', 'lógico', 'Es el reto de predicción (pre-test)'],
  ['eventos[].ms', 'entero', 'Milisegundos desde que se mostró el reto hasta la respuesta'], ['eventos[].pistas', 'entero', 'Pistas vistas antes de responder'],
  ['eventos[].conf', 'entero', 'Confianza declarada en la predicción (1 = poca, 3 = mucha)'], ['eventos[].conceptos', 'entero', 'Conceptos clave detectados en la explicación (no se exporta el texto salvo que la persona lo marque)'],
  ['eventos[].texto', 'texto', 'Solo si la persona lo autoriza: texto de su explicación'], ['eventos[].n', 'entero', 'En «busqueda», resultados que dio PubMed (no se exporta la ecuación); en «informe», ecuaciones incluidas; en «proyecto» e «importa617», apartados'], ['resumen.pre', 'número', '% de acierto en las predicciones (laboratorios con pre y post)'],
  ['resumen.post', 'número', '% de acierto en los 3 primeros retos de práctica de esos laboratorios'], ['resumen.g', 'número', 'Ganancia normalizada de Hake: (post − pre) / (100 − pre)'],
  ['resumen.dominio', 'objeto', 'Probabilidad de dominio (BKT con olvido) por tema al exportar']
];
function validaRegistro(j) { return !!(j && j.esquema === ESQUEMA && Array.isArray(j.eventos) && typeof j.pid === 'string'); }
const pearson = (x, y) => { const n = x.length; if (n < 3) return null; const mx = media(x), my = media(y); let sxy = 0, sx = 0, sy = 0; for (let i = 0; i < n; i++) { sxy += (x[i] - mx) * (y[i] - my); sx += (x[i] - mx) ** 2; sy += (y[i] - my) ** 2; } return sx && sy ? redondea(sxy / Math.sqrt(sx * sy), 2) : null; };
/* agrega los registros de varios estudiantes: dificultad (p) y discriminación (correlación ítem-resto) por plantilla, dominio por tema y propuestas */
function agrega(regs) {
  const ok = regs.filter(validaRegistro), por = {}, est = [];
  ok.forEach(j => { const resp = j.eventos.filter(e => e.v === 'respuesta'), m = {}; resp.forEach(e => { const k = e.lab + '.' + e.pl; (m[k] = m[k] || []).push(e.ok ? 1 : 0); }); est.push({m, todos: resp.map(e => e.ok ? 1 : 0)}); });
  const claves = [...new Set(est.flatMap(e => Object.keys(e.m)))].sort();
  claves.forEach(k => {
    const con = est.filter(e => e.m[k]), it = con.map(e => media(e.m[k])), resto = con.map(e => { const o = Object.keys(e.m).filter(x => x !== k).flatMap(x => e.m[x]); return o.length ? media(o) : null; });
    const v = it.map((x, i) => [x, resto[i]]).filter(x => x[1] !== null);
    por[k] = {n: con.length, intentos: con.reduce((s, e) => s + e.m[k].length, 0), p: con.length ? redondea(media(it), 2) : null, disc: pearson(v.map(x => x[0]), v.map(x => x[1]))};
  });
  const res = ok.map(j => j.resumen || {}), num = a => a.filter(x => typeof x === 'number');
  const dom = {}; ok.forEach(j => Object.entries((j.resumen || {}).dominio || {}).forEach(([t, p]) => (dom[t] = dom[t] || []).push(p)));
  const domM = {}; Object.keys(dom).sort().forEach(t => domM[t] = redondea(media(dom[t]), 2));
  const propuestas = [];
  Object.entries(por).forEach(([k, x]) => {
    if (x.n >= 3 && x.p !== null && x.p < 0.3) propuestas.push({tipo: 'dificil', k, v: x.p});
    if (x.n >= 5 && x.p !== null && x.p > 0.95) propuestas.push({tipo: 'facil', k, v: x.p});
    if (x.n >= 5 && x.disc !== null && x.disc < 0.1) propuestas.push({tipo: 'discrimina', k, v: x.disc});
  });
  Object.entries(domM).forEach(([t, p]) => { if (dom[t].length >= 3 && p < 0.4) propuestas.push({tipo: 'tema', k: t, v: p}); });
  const pre = num(res.map(x => x.pre)), post = num(res.map(x => x.post)), g = num(res.map(x => x.g));
  return {n: ok.length, descartados: regs.length - ok.length, pre: pre.length ? redondea(media(pre), 1) : null, post: post.length ? redondea(media(post), 1) : null,
    g: g.length ? redondea(media(g), 2) : null, nG: g.length, items: por, dominio: domM, propuestas};
}

/* ¿un labs.json cargado por el profesorado tiene la misma forma que el original? (mismas claves y textos en los tres idiomas) */
function validaLabs(nuevo, base = LABS) {
  const errores = [];
  const recorre = (a, b, ruta) => {
    if (errores.length > 20) return;
    if (b && typeof b === 'object' && !Array.isArray(b) && 'es' in b && typeof b.es === 'string') {
      ['es', 'en', 'pt'].forEach(l => { if (!a || typeof a[l] !== 'string' || !a[l].trim()) errores.push(ruta + '.' + l); });
      const hu = s => [...new Set(String(s).match(/\{\d+\}/g) || [])].sort().join();
      if (a && ['es', 'en', 'pt'].some(l => typeof a[l] === 'string' && a[l].trim() && hu(a[l]) !== hu(b.es))) errores.push(ruta + ' {n}'); return;
    }
    if (Array.isArray(b)) { if (!Array.isArray(a) || a.length !== b.length) { errores.push(ruta + '[]'); return; } b.forEach((x, i) => recorre(a[i], x, ruta + '[' + i + ']')); return; }
    if (b && typeof b === 'object') { if (!a || typeof a !== 'object') { errores.push(ruta); return; } Object.keys(b).forEach(k => recorre(a[k], b[k], ruta ? ruta + '.' + k : k)); return; }
    if (typeof a !== typeof b) errores.push(ruta);
  };
  recorre(nuevo, base, ''); return errores;
}

if (typeof module !== 'undefined') module.exports = {hashStr, mezcla, om, PLANTILLAS, TEMA_PL, GEN, nuevoReto, corrige, eligePlantilla, pendientesRepaso, prePost, ESQUEMA, DICCIONARIO, validaRegistro, agrega, validaLabs, pearson};
