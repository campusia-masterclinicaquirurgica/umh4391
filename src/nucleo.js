/* ══ Núcleo de umh4391: lógica pura, sin DOM. Se prueba en tests/retos_test.cjs.
   Corpus de artículos FICTICIOS con descriptores MeSH reales, analizador de ecuaciones al estilo de PubMed, cienciometría y coherencia del proyecto,
   más el motor de aprendizaje común con umh617 (BKT, Leitner). ══ */

/* PRNG reproducible (mulberry32): misma semilla → mismos datos, mismos retos */
function prng(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
}
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const redondea = (x, d = 2) => { const f = 10 ** d; return Math.round(x * f) / f; };

/* ── 1. Distribuciones: normal, t de Student y ji cuadrado (sin librerías; precisión ≈ 1e-12) ── */
const _LG = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
function lgamma(x) {
  if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - lgamma(1 - x);
  x -= 1; let a = _LG[0]; const t = x + 7.5; for (let i = 1; i < 9; i++) a += _LG[i] / (x + i);
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
}
function gammp(a, x) {                                   // gamma incompleta regularizada inferior P(a, x)
  if (x <= 0) return 0;
  const g = Math.exp(-x + a * Math.log(x) - lgamma(a));
  if (x < a + 1) { let ap = a, sum = 1 / a, del = sum; for (let n = 0; n < 1000; n++) { ap++; del *= x / ap; sum += del; if (Math.abs(del) < Math.abs(sum) * 1e-16) break; } return sum * g; }
  let b = x + 1 - a, c = 1e300, d = 1 / b, h = d;
  for (let i = 1; i < 1000; i++) { const an = -i * (i - a); b += 2; d = an * d + b; if (Math.abs(d) < 1e-300) d = 1e-300; c = b + an / c; if (Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d; const del = d * c; h *= del; if (Math.abs(del - 1) < 1e-16) break; }
  return 1 - g * h;
}
const erf = x => x < 0 ? -gammp(0.5, x * x) : gammp(0.5, x * x);
const normCdf = z => 0.5 * (1 + erf(z / Math.SQRT2));
function normInv(p) {                                    // bisección sobre normCdf
  if (!(p > 0 && p < 1)) return p <= 0 ? -Infinity : Infinity;
  let lo = -12, hi = 12; for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (normCdf(m) < p) lo = m; else hi = m; } return (lo + hi) / 2;
}
function betacf(a, b, x) {
  const FP = 1e-300; let c = 1, d = 1 - (a + b) * x / (a + 1); if (Math.abs(d) < FP) d = FP; d = 1 / d; let h = d;
  for (let m = 1; m <= 500; m++) {
    const m2 = 2 * m; let aa = m * (b - m) * x / ((a - 1 + m2) * (a + m2));
    d = 1 + aa * d; if (Math.abs(d) < FP) d = FP; c = 1 + aa / c; if (Math.abs(c) < FP) c = FP; d = 1 / d; h *= d * c;
    aa = -(a + m) * (a + b + m) * x / ((a + m2) * (a + 1 + m2));
    d = 1 + aa * d; if (Math.abs(d) < FP) d = FP; c = 1 + aa / c; if (Math.abs(c) < FP) c = FP; d = 1 / d; const del = d * c; h *= del; if (Math.abs(del - 1) < 1e-16) break;
  }
  return h;
}
function betai(x, a, b) {                                // beta incompleta regularizada I_x(a, b)
  if (x <= 0) return 0; if (x >= 1) return 1;
  const bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
  return x < (a + 1) / (a + b + 2) ? bt * betacf(a, b, x) / a : 1 - bt * betacf(b, a, 1 - x) / b;
}
const tCdf = (t, df) => { const p = 0.5 * betai(df / (df + t * t), df / 2, 0.5); return t > 0 ? 1 - p : p; };
const pT2 = (t, df) => betai(df / (df + t * t), df / 2, 0.5);        // p-valor bilateral
function tInv(p, df) { let lo = -1e5, hi = 1e5; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (tCdf(m, df) < p) lo = m; else hi = m; } return (lo + hi) / 2; }
const tCrit = (df, nivel = 0.95) => tInv(1 - (1 - nivel) / 2, df);
const chi2Cdf = (x, df) => gammp(df / 2, x / 2);

/* ── 2. Estadística descriptiva (cuantiles como el tipo 7 de R, que es el valor por defecto de quantile()) ── */
const suma = a => a.reduce((x, y) => x + y, 0);
const media = a => a.length ? suma(a) / a.length : NaN;
const varianza = a => { const m = media(a); return a.length > 1 ? suma(a.map(x => (x - m) ** 2)) / (a.length - 1) : NaN; };
const dt = a => Math.sqrt(varianza(a));
function cuantil(a, p) { const b = a.slice().sort((x, y) => x - y), h = (b.length - 1) * p, i = Math.floor(h); return b[i] + (h - i) * ((i + 1 < b.length ? b[i + 1] : b[i]) - b[i]); }
const mediana = a => cuantil(a, 0.5);
function normal(r) { let u = 0; while (u === 0) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); }

/* ══ DOMINIO DE LA ASIGNATURA ══ */
const _el = (r, a) => a[Math.floor(r() * a.length)];

/* ── Riesgo de sesgo de un ensayo por dominios, al estilo de RoB 2 (simplificado para enseñar) ──
   Cada dominio: 'bajo' | 'algunas' (algunas dudas) | 'alto'. Global: alto si alguno es alto; algunas si alguno tiene dudas; si no, bajo. */
function riesgoSesgo({sec = 'ordenador', ocult = 'central', basal = 'similar', ceg = 'doble', analisis = 'itt', perd = 3, medida = 'objetiva', evalCiego = true, registro = true}) {
  const D = {};
  D.aleat = sec === 'alterna' || ocult === 'no' ? 'alto' : (ocult === 'sobres' || basal === 'desequilibrio') ? 'algunas' : 'bajo';
  D.desv = analisis === 'pp' && ceg === 'abierto' ? 'alto' : (analisis === 'pp' || ceg === 'abierto') ? 'algunas' : 'bajo';
  D.perd = perd > 20 ? 'alto' : perd >= 5 ? 'algunas' : 'bajo';
  D.medida = medida === 'subjetiva' && !evalCiego ? 'alto' : 'bajo';
  D.notif = registro ? 'bajo' : 'algunas';
  const v = Object.values(D), global = v.includes('alto') ? 'alto' : v.includes('algunas') ? 'algunas' : 'bajo';
  return {D, global};
}

/* ── Interpretar un intervalo frente al cero y la diferencia mínima importante (m > 0; el efecto beneficioso es positivo) ── */
function clasificaIC(lo, hi, m) {
  if (lo > m) return 'relevante';
  if (lo > 0) return hi < m ? 'irrelevante' : 'dudosa';
  if (hi < 0) return 'perjuicio';
  if (lo > -m && hi < m) return 'equivalente';
  return 'noConcluyente';
}
const icDif = ({d, sd, n}) => { const ee = sd * Math.sqrt(2 / n); return [d - 1.96 * ee, d + 1.96 * ee]; };

/* ── Individualizar: NNT a partir del riesgo basal del paciente (PEER) y la RRR del ensayo, factor f y probabilidad de ayudar frente a dañar ── */
const nntDe = (peer, rrr) => 1 / (peer * rrr);
const nntPaciente = (nnt, f) => nnt / f;
const lhh = (nnt, nnh) => (1 / nnt) / (1 / nnh);

/* ── GRADE: certeza de un conjunto de estudios. Los ensayos empiezan en alta (4) y los observacionales en baja (2);
   cada dominio baja 0, 1 o 2 niveles; solo los observacionales sin motivos para bajar pueden subir (efecto grande 1-2, gradiente 1, confusión que reduciría el efecto 1) ── */
const NIVELES = ['', 'muyBaja', 'baja', 'moderada', 'alta'];
function certeza({diseno = 'eca', rob = 0, incons = 0, indir = 0, imprec = 0, publ = 0, gran = 0, dosis = 0, conf = 0}) {
  const baja = rob + incons + indir + imprec + publ, sube = diseno === 'obs' && baja === 0 ? gran + dosis + conf : 0;
  const n = clamp((diseno === 'eca' ? 4 : 2) - baja + sube, 1, 4);
  return {n, nivel: NIVELES[n], baja, sube};
}

/* ── IA diagnóstica: discriminación binormal, área bajo la curva y calibración global cuando cambia la prevalencia ── */
function binormal({d, c}) { const sens = 1 - normCdf(c - d), esp = normCdf(c); return {sens, esp}; }
const aucBinormal = d => normCdf(d / Math.SQRT2);
/* un modelo calibrado con prevalencia p0 predice de media p0; en un hospital con prevalencia p1 el riesgo observado medio es p1 */
const calibracionGlobal = (p0, p1) => ({predicho: p0, observado: p1, razon: p1 / p0});
const vpp = (sens, esp, prev) => sens * prev / (sens * prev + (1 - esp) * (1 - prev));

/* ── Referencias: estilo Vancouver (ICMJE/NLM: hasta 6 autores y «et al.»; páginas abreviadas) y APA 7 (hasta 20 autores) ──
   ref = {autores: [{ap: 'Guyatt', ini: 'GH'}], titulo, revista (abreviatura NLM), revistaLarga, anio, vol, num, pi, pf, doi} */
function abrevPag(pi, pf) {
  if (!pf || pf === pi) return String(pi); const a = String(pi), b = String(pf);
  if (a.length !== b.length || !/^\d+$/.test(a + b)) return a + '-' + b;
  let i = 0; while (i < a.length - 1 && a[i] === b[i]) i++; return a + '-' + b.slice(i);
}
const _fin = s => /[.?!]$/.test(s) ? s : s + '.';
function vancouver(r) {
  const A = r.autores.map(x => `${x.ap} ${x.ini.replace(/[.\s]/g, '')}`), au = A.length > 6 ? A.slice(0, 6).join(', ') + ', et al' : A.join(', ');
  const pag = r.pi ? ':' + abrevPag(r.pi, r.pf) : '';
  const vn = `${r.vol || ''}${r.num ? `(${r.num})` : ''}${pag}`, fuente = [r.revista ? r.revista + '.' : '', r.anio ? `${r.anio}${vn ? ';' + vn : ''}.` : vn ? vn + '.' : ''].filter(Boolean).join(' ');
  return `${au}. ${_fin(r.titulo || '')}${fuente ? ' ' + fuente : ''}${r.doi ? ` doi:${r.doi}` : ''}`;
}
function apa(r) {
  const ini = s => s.replace(/[.\s]/g, '').split('').map(c => c + '.').join(' ');
  const A = r.autores.map(x => `${x.ap}, ${ini(x.ini)}`);
  const au = A.length === 1 ? A[0] : A.length <= 20 ? A.slice(0, -1).join(', ') + ', & ' + A[A.length - 1] : A.slice(0, 19).join(', ') + ', . . . ' + A[A.length - 1];
  const pag = r.pi ? `, ${r.pi}${r.pf && r.pf !== r.pi ? '–' + r.pf : ''}` : '';
  const rev = r.revistaLarga || r.revista || '', fuente = rev ? ` ${rev}${r.vol ? ', ' + r.vol : ''}${r.num ? `(${r.num})` : ''}${pag}.` : '';
  return `${au} (${r.anio || 's. f.'}). ${_fin(r.titulo || '')}${fuente}${r.doi ? ` https://doi.org/${r.doi}` : ''}`;
}
/* variantes con un error típico, para los retos (cada una tiene un solo fallo) */
function vancouverMal(r, k) {
  const ok = vancouver(r);
  if (k === 'nombre') return ok.replace(`${r.autores[0].ap} ${r.autores[0].ini.replace(/[.\s]/g, '')}`, `${r.autores[0].ap}, ${r.autores[0].ini.replace(/[.\s]/g, '').split('').join('. ')}.`);
  if (k === 'anio') return ok.replace(`${r.revista}. ${r.anio};`, `${r.revista}. `).replace(/^(.*?\. )/, `$1(${r.anio}) `);
  if (k === 'etal') { const A = r.autores; if (A.length > 6) return ok.replace(', et al', ', ' + A.slice(6).map(x => `${x.ap} ${x.ini}`).join(', ')); if (A.length === 1) return ok.replace(`${A[0].ap} ${A[0].ini}. `, `${A[0].ap} ${A[0].ini}, et al. `); return ok.replace(/, ([^,]+)\. /, ' & $1. '); }
  if (k === 'revista') return ok.replace(`${r.revista}.`, `${r.revistaLarga || r.revista + ' Journal'}.`);
  return ok;
}

/* ── referencias propias: autores escritos a mano, importación RIS (lo que exportan Zotero, Mendeley o EndNote) y datos que faltan ── */
/* «Guyatt GH», «Guyatt, G. H.», «Gordon H. Guyatt» o «Alonso-Coello P» → {ap, ini} */
function parseAutor(s) {
  s = String(s || '').trim().replace(/\s+/g, ' '); if (!s) return null;
  if (s.includes(',')) { const [ap, nom] = s.split(',').map(x => x.trim()); return {ap, ini: (nom || '').split(/[\s.\-]+/).filter(Boolean).map(x => x[0].toUpperCase()).join('')}; }
  const p = s.split(' '), ult = p[p.length - 1];
  if (p.length > 1 && /^[A-ZÁÉÍÓÚÑ]{1,4}$/.test(ult.replace(/\./g, ''))) return {ap: p.slice(0, -1).join(' '), ini: ult.replace(/\./g, '')};
  if (p.length > 1) return {ap: ult, ini: p.slice(0, -1).map(x => x[0].toUpperCase()).join('')};
  return {ap: s, ini: ''};
}
const parseAutores = txt => String(txt || '').split(/\n|;/).map(parseAutor).filter(Boolean);
function parseRIS(txt) {
  const out = []; let r = null;
  String(txt || '').split(/\r?\n/).forEach(l => {
    const m = l.match(/^([A-Z][A-Z0-9])  -\s?(.*)$/); if (!m) return; const [, k, v0] = m, v = v0.trim();
    if (k === 'TY') { r = {autores: [], titulo: '', revista: '', revistaLarga: '', anio: '', vol: '', num: '', pi: '', pf: '', doi: ''}; return; }
    if (!r) return;
    if (k === 'ER') { out.push(r); r = null; return; }
    if (k === 'AU' || k === 'A1') { const a = parseAutor(v); if (a) r.autores.push(a); }
    else if ((k === 'TI' || k === 'T1') && !r.titulo) r.titulo = v;
    else if (k === 'J2' || k === 'JA') r.revista = v;
    else if (k === 'T2' || k === 'JO' || k === 'JF') { if (!r.revistaLarga) r.revistaLarga = v; }
    else if (k === 'PY' || k === 'Y1' || k === 'DA') { if (!r.anio) r.anio = (v.match(/\d{4}/) || [''])[0]; }
    else if (k === 'VL') r.vol = v; else if (k === 'IS') r.num = v;
    else if (k === 'SP') { const q = v.split(/[-–]/); r.pi = q[0].trim(); if (q[1]) r.pf = q[1].trim(); }
    else if (k === 'EP') r.pf = v;
    else if (k === 'DO') r.doi = v.replace(/^https?:\/\/(dx\.)?doi\.org\//i, '');
  });
  out.forEach(x => { if (!x.revista) x.revista = x.revistaLarga; if (x.pf && x.pi && /^\d+$/.test(x.pi) && /^\d+$/.test(x.pf) && x.pf.length < x.pi.length) x.pf = x.pi.slice(0, x.pi.length - x.pf.length) + x.pf; });
  return out;
}
/* campos que faltan para una referencia de artículo completa */
const faltanRef = r => [['autores', r.autores && r.autores.length], ['titulo', r.titulo], ['revista', r.revista], ['anio', /^\d{4}$/.test(String(r.anio || ''))], ['vol', r.vol], ['pi', r.pi]].filter(x => !x[1]).map(x => x[0]);

/* ── páginas estimadas de un texto (Word, 11 pt, una cara ≈ 500 palabras) ── */
const wcnt = s => (String(s || '').trim().match(/\S+/g) || []).length;
const caras = s => wcnt(s) / 500;
/* la pregunta del informe debe estar en forma de pregunta (criterio A del informe de búsqueda) */
const esPregunta = s => { const x = String(s || '').trim(); return /\?$/.test(x) && x.length >= 20; };


/* ── 14. Puntuación de los retos ──
   V/F: +1 acierto, −1 error, 0 sin responder. Opción múltiple con n opciones: +1, −1/(n−1), 0 (como los exámenes de opción múltiple con penalización).
   Emparejar: +1 / 0. «num» (respuesta numérica con tolerancia): +1 / 0. «pos»: +1 / 0. */
const nOpc = item => Array.isArray(item.opc) ? item.opc.length : item.opc && item.opc.es ? item.opc.es.length : 0;
function numOk(item, resp) {
  const v = typeof resp === 'number' ? resp : parseFloat(String(resp).replace(',', '.'));
  if (!isFinite(v)) return false;
  const tol = item.tolAbs !== undefined ? item.tolAbs : Math.abs(item.ok) * (item.tolRel !== undefined ? item.tolRel : 0.05);
  return Math.abs(v - item.ok) <= tol + 1e-9;
}
function puntuaItem(item, resp) {
  if (resp === null || resp === undefined || resp === '') return 0;
  if (item.tipo === 'vf') return resp === item.ok ? 1 : -1;
  if (item.tipo === 'om') return resp === item.ok ? 1 : -1 / (nOpc(item) - 1);
  if (item.tipo === 'emp') { const tot = item.pares.length, bien = item.pares.filter((p, i) => resp[i] === i).length; return bien === tot ? 1 : 0; }
  if (item.tipo === 'comp' || item.tipo === 'pos') return resp === item.ok ? 1 : 0;
  if (item.tipo === 'num') return numOk(item, resp) ? 1 : 0;
  return 0;
}
const esCorrecta = (item, resp) => puntuaItem(item, resp) === 1;

/* ── 15. Modelo de dominio por tema: BKT simplificado con olvido ──
   p = probabilidad de dominio. Acierto/fallo actualizan con deslizamiento (S) y adivinanza (G) del tipo de ítem; luego aprendizaje (T).
   Olvido: con el paso de los días p decae hacia el valor inicial (semivida de 14 días). */
const BKT = {p0: 0.2, T: 0.15, S: 0.1, semivida: 14};
const adivina = item => item.tipo === 'vf' ? 0.5 : item.tipo === 'om' ? 1 / nOpc(item) : item.tipo === 'pos' ? 1 / 8 : item.tipo === 'num' ? 0.02 : 0.1;
function bkt(p, ok, G) {
  const S = BKT.S, post = ok ? p * (1 - S) / (p * (1 - S) + (1 - p) * G) : p * S / (p * S + (1 - p) * (1 - G));
  return clamp(post + (1 - post) * BKT.T, 0.01, 0.99);
}
function conOlvido(p, dias) { if (!(dias > 0)) return p; const f = 0.5 ** (dias / BKT.semivida); return BKT.p0 + (p - BKT.p0) * f; }
/* dominio actual de cada tema a partir del historial de respuestas [{tema, ok, G, ts}] (ordenado por ts) */
function dominios(hist, temas, ahora = Date.now()) {
  const d = {}; temas.forEach(t => d[t] = {p: BKT.p0, n: 0, ultimo: 0});
  for (const h of hist) { const x = d[h.tema]; if (!x) continue; if (x.ultimo) x.p = conOlvido(x.p, (h.ts - x.ultimo) / 864e5); x.p = bkt(x.p, h.ok, h.G); x.n++; x.ultimo = h.ts; }
  for (const k in d) if (d[k].ultimo) d[k].p = conOlvido(d[k].p, (ahora - d[k].ultimo) / 864e5);
  return d;
}
/* siguiente misión: la del tema con menos dominio entre las no completadas; si todas están hechas, la de dominio más bajo (repaso espaciado).
   Devuelve el motivo para enseñárselo al estudiante. */
function siguienteMision(misiones, dom, hechas) {
  const pend = misiones.filter(m => !hechas.includes(m.id)), base = pend.length ? pend : misiones;
  const conP = base.map(m => ({m, p: Math.min(...m.temas.map(t => dom[t] ? dom[t].p : BKT.p0))})).sort((a, b) => a.p - b.p || misiones.indexOf(a.m) - misiones.indexOf(b.m));
  if (!conP.length) return null;
  return {id: conP[0].m.id, p: conP[0].p, motivo: pend.length ? 'pendiente_menor_dominio' : 'repaso_menor_dominio'};
}
/* reparto Leitner para el entrenador: caja 1..5, intervalos en días */
const LEITNER = [0, 1, 2, 4, 8, 16];
function cajaNueva(caja, ok) { return ok ? Math.min(5, (caja || 1) + 1) : 1; }
function tocaRepasar(c, ahora = Date.now()) { return !c || (ahora - c.ts) / 864e5 >= LEITNER[c.caja]; }

/* ── 16. Tutor: filtro de chivatazos. Se eliminan las frases que contengan la respuesta (término o cifra) ── */
const _n = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
function filtraChivatazo(texto, prohibidos = [], numeros = []) {
  const frases = String(texto || '').split(/(?<=[.!?¿¡\n])\s+/);
  let quitadas = 0;
  const ok = frases.filter(f => {
    const nf = _n(f);
    const malT = prohibidos.some(p => p && _n(p).length > 2 && nf.includes(_n(p)));
    const malN = numeros.some(x => { const v = Number(x); if (!isFinite(v) || v === 0) return false; return (f.match(/\d+(?:[.,]\d+)?/g) || []).some(m => Math.abs(parseFloat(m.replace(',', '.')) - v) / Math.abs(v) < 0.02); });
    const malO = /\b(opci[oó]n|option|op[cç][aã]o)\s*[a-e1-5]\b|\b(la|the|a)\s+respuesta\s+(correcta\s+)?es\b|\bthe\s+(correct\s+)?answer\s+is\b|\ba\s+resposta\s+(correta\s+)?[eé]\b/i.test(f);
    if (malT || malN || malO) { quitadas++; return false; } return true;
  });
  return {texto: ok.join(' ').trim(), quitadas};
}

/* ── 17. Ganancia de aprendizaje normalizada (Hake): g = (post − pre) / (máx − pre) ── */
function gananciaNorm(pre, post, max) { if (max - pre <= 0) return null; return redondea((post - pre) / (max - pre), 2); }

if (typeof module !== 'undefined') module.exports = {prng, clamp, redondea, normCdf, normInv, tCdf, tInv, suma, media, varianza, dt, cuantil, mediana, normal, riesgoSesgo, clasificaIC, icDif, nntDe, nntPaciente, lhh, NIVELES, certeza, binormal, aucBinormal, calibracionGlobal, vpp, abrevPag, vancouver, apa, vancouverMal, parseAutor, parseAutores, parseRIS, faltanRef, wcnt, caras, esPregunta, nOpc, numOk, puntuaItem, esCorrecta, BKT, adivina, bkt, conOlvido, dominios, siguienteMision, LEITNER, cajaNueva, tocaRepasar, filtraChivatazo, gananciaNorm};
