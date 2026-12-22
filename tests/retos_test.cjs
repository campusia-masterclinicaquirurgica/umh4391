/* Pruebas de los retos, de los cálculos del núcleo, de las referencias y del panel:  node tests/retos_test.cjs */
const fs = require('fs'), vm = require('vm'), path = require('path');
const src = ['curriculum.js', 'labs.js', 'nucleo.js', 'retos.js'].map(f => fs.readFileSync(path.join(__dirname, '../src', f), 'utf8')).join('\n;\n');
const ctx = vm.createContext({module: {exports: {}}, Math, Number, String, JSON, Object, Array, Set, Date, isFinite, Infinity, NaN, parseFloat, Error, console});
vm.runInContext(src + '\n;globalThis.X = {LABS, MISIONES, TEMAS, RA, CURSO, REFS, PLANTILLAS, TEMA_PL, nuevoReto, corrige, esPregunta, validaLabs, agrega, prePost, ESQUEMA, riesgoSesgo, clasificaIC, icDif, nntDe, nntPaciente, lhh, certeza, aucBinormal, binormal, vpp, abrevPag, vancouver, apa, vancouverMal, parseAutor, parseAutores, parseRIS, faltanRef};', ctx);
const X = ctx.X; let fallos = 0; const ok = (c, m) => { if (!c) fallos++; console.log(c ? '✓' : '✕', m); };
const rt = (x, l) => x === null || x === undefined ? '' : typeof x === 'number' ? String(x) : typeof x === 'string' ? x : Array.isArray(x) ? x.map(y => rt(y, l)).join(' · ') : x.t ? fill(x.t[l], x.a, l) : x[l] !== undefined ? x[l] : JSON.stringify(x);
const fill = (s, a, l) => String(s).replace(/\{(\d+)\}/g, (m, i) => a && a[+i] !== undefined ? rt(a[+i], l) : m);
const labs = Object.keys(X.PLANTILLAS), temas = new Set(X.TEMAS.map(t => t.id)), P = [], N = 300; let total = 0;
ok(labs.length === 8 && labs.every(l => X.MISIONES.some(m => m.id === l)), 'ocho laboratorios, uno por misión');
for (const lab of labs) {
  ok(JSON.stringify(Object.keys(X.LABS[lab].retos).sort()) === JSON.stringify(['pre', ...X.PLANTILLAS[lab]].sort()), lab + ': cada plantilla tiene textos y viceversa');
  for (const pl of ['pre', ...X.PLANTILLAS[lab]]) for (let s = 1; s <= N; s++) {
    total++; const r = X.nuevoReto(lab, pl, s * 7919), T = X.LABS[lab].retos[pl], q = m => P.push(`${lab}.${pl}#${s} ${m}`);
    if (JSON.stringify(r) !== JSON.stringify(X.nuevoReto(lab, pl, s * 7919))) q('no determinista');
    if (!temas.has(r.tema) || !X.MISIONES.find(m => m.id === lab).temas.includes(r.tema)) q('tema ' + r.tema);
    for (const l of ['es', 'en', 'pt']) for (const tx of [fill(T.enun[l], r.a, l), fill(T.sol[l], r.solA, l), ...T.pistas.map(p => fill(p[l], r.pistaA, l)), ...(r.opc || []).map(o => rt(o, l))]) if (!tx || /\{\d\}|undefined|NaN|\[object/.test(tx)) q(l + ' hueco: ' + tx);
    if (r.tipo === 'om') { if (new Set(r.opc.map(o => rt(o, 'es'))).size !== r.opc.length) q('opciones repetidas'); if (r.opc.length < 3) q('pocas opciones'); if (!X.corrige(r, r.ok).ok) q('correcta no pasa'); r.opc.forEach((_o, i) => { if (i !== r.ok && X.corrige(r, i).ok) q('mala pasa'); }); }
    else if (r.tipo === 'vf') { if (!X.corrige(r, r.ok).ok || X.corrige(r, !r.ok).ok) q('vf'); }
    else if (!isFinite(r.ok) || !X.corrige(r, String(r.ok).replace('.', ',')).ok || X.corrige(r, r.ok * 1.2 + 3).ok) q('num ' + r.ok);
  }
}
ok(!P.length, `${total} retos generados: deterministas, sin huecos en 3 idiomas, la correcta pasa y las demás no`); P.slice(0, 12).forEach(x => console.log('   ', x));
/* la posición de la correcta no delata la respuesta */
const pos = [0, 0, 0, 0]; for (let s = 1; s < 800; s++) pos[X.nuevoReto('validez', 'dominio', s * 31).ok]++; ok(Math.min(...pos) > 140, 'la correcta se reparte entre las cuatro posiciones: ' + pos);
/* cálculos del núcleo contra valores hechos a mano */
const RS = o => X.riesgoSesgo(o);
ok(RS({}).global === 'bajo' && RS({sec: 'alterna'}).D.aleat === 'alto' && RS({ocult: 'sobres'}).D.aleat === 'algunas' && RS({perd: 4}).D.perd === 'bajo' && RS({perd: 5}).D.perd === 'algunas' && RS({perd: 21}).D.perd === 'alto', 'riesgo de sesgo: aleatorización y pérdidas (umbrales 5 y 20 %)');
ok(RS({medida: 'subjetiva', evalCiego: false}).D.medida === 'alto' && RS({medida: 'subjetiva', evalCiego: true}).D.medida === 'bajo' && RS({analisis: 'pp', ceg: 'abierto'}).D.desv === 'alto' && RS({registro: false}).global === 'algunas', 'riesgo de sesgo: medida, desviaciones y global por el peor dominio');
const C = (lo, hi) => X.clasificaIC(lo, hi, 5);
ok(C(6, 9) === 'relevante' && C(1, 3) === 'irrelevante' && C(2, 8) === 'dudosa' && C(-6, -1) === 'perjuicio' && C(-3, 4) === 'equivalente' && C(-2, 9) === 'noConcluyente', 'clasificación del intervalo frente a 0 y a la diferencia mínima importante');
const ic = X.icDif({d: 4, sd: 10, n: 100}); ok(Math.abs(ic[0] - (4 - 1.96 * 10 * Math.sqrt(0.02))) < 1e-9 && Math.abs(ic[1] - 6.771859) < 1e-5, 'intervalo de una diferencia de medias');
ok(Math.abs(X.nntDe(0.2, 0.25) - 20) < 1e-9 && X.nntPaciente(20, 0.5) === 40 && Math.abs(X.lhh(10, 50) - 5) < 1e-9, 'NNT por riesgo basal, factor f y probabilidad de ayudar frente a dañar');
const G = o => X.certeza(o).nivel;
ok(G({}) === 'alta' && G({rob: 1}) === 'moderada' && G({rob: 1, imprec: 1}) === 'baja' && G({rob: 2, imprec: 2}) === 'muyBaja' && G({diseno: 'obs'}) === 'baja' && G({diseno: 'obs', gran: 2}) === 'alta' && G({diseno: 'obs', gran: 1, rob: 1}) === 'muyBaja' && G({gran: 2}) === 'alta', 'GRADE: punto de partida, bajadas y subidas solo en observacionales sin motivos para bajar');
ok(Math.abs(X.aucBinormal(0) - 0.5) < 1e-9 && Math.abs(X.aucBinormal(Math.SQRT2 * 1.959964) - 0.975) < 1e-4 && Math.abs(X.vpp(0.9, 0.9, 0.1) - 0.5) < 1e-9, 'área bajo la curva binormal y valor predictivo positivo');
const b = X.binormal({d: 2, c: 1}); ok(Math.abs(b.sens - b.esp) < 1e-9 && Math.abs(b.sens - 0.841345) < 1e-5, 'sensibilidad y especificidad binormales con el punto de corte en el medio');
/* referencias: estilo Vancouver de Citing Medicine y APA 7 */
ok(X.abrevPag(1728, 1733) === '1728-33' && X.abrevPag(452, 454) === '452-4' && X.abrevPag(99, 101) === '99-101' && X.abrevPag(1898, 1902) === '1898-902' && X.abrevPag('e081123') === 'e081123', 'páginas abreviadas como en la NLM');
const B = X.LABS.referencias.banco, G8 = B.find(r => r.anio === 2008), CK = B.find(r => r.anio === 1995);
ok(X.vancouver(G8) === 'Guyatt GH, Oxman AD, Vist GE, Kunz R, Falck-Ytter Y, Alonso-Coello P, et al. GRADE: an emerging consensus on rating quality of evidence and strength of recommendations. BMJ. 2008;336(7650):924-6. doi:10.1136/bmj.39489.470347.AD', 'Vancouver con más de seis autores');
ok(X.apa(CK) === 'Cook, R. J., & Sackett, D. L. (1995). The number needed to treat: a clinically useful measure of treatment effect. BMJ, 310(6977), 452–454. https://doi.org/10.1136/bmj.310.6977.452', 'APA 7 con dos autores');
ok(B.every(r => ['nombre', 'anio', 'etal', 'revista'].every(k => k === 'revista' && r.revistaLarga === r.revista || X.vancouverMal(r, k) !== X.vancouver(r))), 'cada variante con error se distingue de la correcta');
ok(JSON.stringify(X.parseAutores('Guyatt GH\nGuyatt, G. H.\nGordon H. Guyatt\nAlonso-Coello P')) === JSON.stringify([{ap: 'Guyatt', ini: 'GH'}, {ap: 'Guyatt', ini: 'GH'}, {ap: 'Guyatt', ini: 'GH'}, {ap: 'Alonso-Coello', ini: 'P'}]), 'autores escritos de cuatro maneras');
const ris = 'TY  - JOUR\nAU  - Cook, Richard J.\nAU  - Sackett, David L.\nTI  - The number needed to treat: a clinically useful measure of treatment effect\nT2  - BMJ\nPY  - 1995/02/18\nVL  - 310\nIS  - 6977\nSP  - 452\nEP  - 4\nDO  - https://doi.org/10.1136/bmj.310.6977.452\nER  - \nTY  - JOUR\nTI  - Sin autores\nER  - \n', R2 = X.parseRIS(ris);
ok(R2.length === 2 && X.vancouver(R2[0]) === X.vancouver(CK) && JSON.stringify(X.faltanRef(R2[1])) === JSON.stringify(['autores', 'revista', 'anio', 'vol', 'pi']), 'importación RIS (página final abreviada, DOI como URL) y campos que faltan');
/* panel */
ok(X.validaLabs(JSON.parse(JSON.stringify(X.LABS))).length === 0, 'labs.json original válido'); const roto = JSON.parse(JSON.stringify(X.LABS)); roto.validez.retos.dominio.enun.en = 'x'; ok(X.validaLabs(roto).length > 0, 'labs.json sin huecos se rechaza');
const reg = {esquema: X.ESQUEMA, pid: 'a', eventos: [{v: 'respuesta', lab: 'fuentes', pl: 'pre', ok: true}], resumen: {pre: 50, post: 80, g: 0.6, dominio: {'1.1': 0.5}}}; const A = X.agrega([reg, reg, {x: 1}]); ok(A.n === 2 && A.descartados === 1 && A.post === 80, 'agregación de registros');
ok(X.RA.length === 8 && X.RA.every(r => r.literal) && X.TEMAS.every(t => X.MISIONES.some(m => m.temas.includes(t.id))), 'los ocho objetivos literales y todos los temas tienen laboratorio');
console.log(fallos ? fallos + ' FALLOS' : 'Todo correcto'); process.exit(fallos ? 1 : 0);
