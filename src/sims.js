/* ══ umh4391 · los ocho simuladores. Dibujos en SVG a mano; los cálculos salen de src/nucleo.js ══ */
const SIM = {};
const CL = {rojo: '#BD2A34', rosa: '#E7A9AD', azul: '#1D6A9C', verde: '#2B7157', ambar: '#A66A00', gris: '#5F5759', tinta: '#1F1B1C', claro: '#E9E2E1', morado: '#6A4C93'};
const r1 = v => Math.round(v * 10) / 10;
const esc1 = (lo, hi, a, b) => v => a + (v - lo) / (hi - lo) * (b - a);
const dec = (v, d = 2) => isFinite(v) ? v.toLocaleString(locale(), {minimumFractionDigits: d, maximumFractionDigits: d}) : '∞';
const por = (v, d = 1) => dec(v * 100, d) + ' %';
const pval = p => p < 0.001 ? '< ' + dec(0.001, 3) : dec(p, 3);
const lectura = pares => `<div class="fa-read">${pares.map(([k, v]) => `<div><small>${esc(k)}</small><b>${v}</b></div>`).join('')}</div>`;
const sl = (id, k, v, min, max, step, lbl, unidad = '') => `<label>${esc(lbl)} <output id="o-${id}-${k}">${fmtN(v)} ${unidad}</output><input type="range" data-k="${k}" min="${min}" max="${max}" step="${step}" value="${v}" aria-label="${esc(lbl)}"></label>`;
const segB = (k, ops, val, et = '') => `<div class="seg" role="group"${et ? ` aria-label="${esc(et)}"` : ''}>${ops.map(([v, txt]) => `<button type="button" data-k="${k}" data-v="${v}" aria-pressed="${String(val) === String(v)}">${esc(txt)}</button>`).join('')}</div>`;
const svgT = (w, h, tit, dentro) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(tit)}"><title>${esc(tit)}</title>${dentro}</svg>`;
/* enlaza controles: los deslizadores repintan solo lo calculado; los botones, todo el simulador */
function enlaza(id, box, recalcula) {
  const Sm = lab(id).sim;
  box.querySelectorAll('input[type=range][data-k]').forEach(i => i.oninput = () => { Sm[i.dataset.k] = +i.value; recalcula(); experimento(id); });
  box.querySelectorAll('button[data-k][data-v]').forEach(b => b.onclick = () => { const {k, v} = b.dataset; Sm[k] = isNaN(+v) ? v : +v; experimento(id); pintaSim(id); const q = $('sim-' + id).querySelector(`[data-k="${k}"][data-v="${v}"]`); if (q) q.focus({preventScroll: true}); });
}
const salida = (id, k, v, u = '') => { const o = $('o-' + id + '-' + k); if (o) o.textContent = (typeof v === 'string' ? v : fmtN(v)) + (u ? ' ' + u : ''); };
const ini = (Sm, o) => { Object.keys(o).forEach(k => { if (Sm[k] === undefined) Sm[k] = o[k]; }); return Sm; };

const barra = (v, c, et) => `<div class="fa-bar" style="--c:${c}" role="img" aria-label="${esc(et + ': ' + por(v, 0))}"><span style="width:${Math.max(0.5, v * 100)}%"></span></div>`;
const SEM = {bajo: CL.verde, algunas: CL.ambar, alto: CL.rojo};

/* 1 · del escenario a las dos preguntas */
SIM.pregunta = {pinta(box) {
  const B = LABS.pregunta, K = Object.keys(B.partes), Sm = ini(lab('pregunta').sim, {...Object.fromEntries(K.map(k => [k, B.partes[k].op.findIndex(o => o.q === 0)])), apli: -1}), op = k => B.partes[k].op[Sm[k]], tot = suma(K.map(k => op(k).q)), max = 2 * K.length;
  const ap = Sm.apli >= 0 ? B.apli[Sm.apli] : null;
  box.innerHTML = `<h3>${ico('help')} ${esc(t('Taller de preguntas'))}</h3><p class="fa-sub">${esc(t('Escenario'))}</p><p class="fa-esc">${esc(L(B.escenario))}</p>
    <p class="fa-sub">${esc(t('Pregunta de efectividad'))}</p><p class="fa-frase" aria-live="polite">${esc(fillT(L(B.frase), K.map(k => op(k).txt)))}</p>
    ${barra(tot / max, tot === max ? CL.verde : CL.rojo, t('Precisión'))}<p class="help">${esc(t('Precisión: {0} de {1}', tot, max))}</p>
    ${K.map(k => `<div class="fa-parte q${op(k).q}"><label for="pq${k}">${esc(L(B.partes[k].n))}</label><select id="pq${k}" data-p="${k}">${B.partes[k].op.map((o, i) => `<option value="${i}" ${i === Sm[k] ? 'selected' : ''}>${esc(L(o.txt))}</option>`).join('')}</select><p>${esc(L(op(k).por))}</p></div>`).join('')}
    ${tot === max ? `<p class="fa-sub">${esc(t('Pregunta de aplicabilidad'))}</p>${segB('apli', B.apli.map((a, i) => [i, L(a.txt)]), Sm.apli, t('Pregunta de aplicabilidad'))}
      ${ap ? `<div class="fa-fb ${ap.ok ? "ok" : "no"}" aria-live="polite"><b>${esc(ap.ok ? t('Bien elegida') : t('No es esta'))}</b> ${esc(L(ap.por))}</div>` : ''}` : `<p class="help">${esc(t('Cuando las cuatro partes sean precisas, podrás elegir la pregunta de aplicabilidad.'))}</p>`}`;
  box.querySelectorAll('[data-p]').forEach(s => s.onchange = () => { Sm[s.dataset.p] = +s.value; experimento('pregunta'); pintaSim('pregunta'); $('pq' + s.dataset.p).focus(); });
  enlaza('pregunta', box, () => {});
}};

/* 2 · la pirámide 6S */
const NIV6 = ['sis', 'sum', 'sins', 'sint', 'sine', 'est'];
SIM.fuentes = {pinta(box) {
  const B = LABS.fuentes, Sm = ini(lab('fuentes').sim, {nec: 0, niv: ''}), x = B.necesidades[Sm.nec], sel = Sm.niv || x.k;
  const W = 420, H = 250, h = H / 6, piso = (i) => { const y = i * h, a = (i / 6) * W / 2, b = ((i + 1) / 6) * W / 2, c = W / 2; return `${c - a},${y} ${c + a},${y} ${c + b},${y + h} ${c - b},${y + h}`; };
  const dib = NIV6.map((k, i) => `<polygon points="${piso(i)}" fill="${k === x.k ? CL.rojo : k === sel ? CL.rosa : CL.claro}" stroke="#fff" stroke-width="2"/><text x="${W / 2}" y="${i * h + h / 2 + 5}" text-anchor="middle" font-size="${i < 2 ? 11 : 13}" fill="${k === x.k ? '#fff' : CL.tinta}">${esc(L(B.nivel[k]))}</text>`).join('');
  box.innerHTML = `<h3>${ico('layers')} ${esc(t('¿Por dónde empiezas?'))}</h3><p class="fa-sub">${esc(t('Lo que necesitas'))}</p>${segB('nec', B.necesidades.map((n, i) => [i, L(n.txt)]), Sm.nec, t('Lo que necesitas'))}
    <div class="fa-fig">${svgT(W, H, t('Pirámide 6S'), dib)}</div>
    <div class="fa-fb ok" aria-live="polite"><b>${esc(t('Empieza por: {0}', L(B.nivel[x.k])))}</b> ${esc(L(B.nivelDef[x.k]))}</div>
    <p class="fa-sub">${esc(t('Mira cada nivel'))}</p>${segB('niv', NIV6.map(k => [k, L(B.nivel[k])]), sel, t('Niveles'))}<p class="help">${esc(L(B.nivelDef[sel]))}</p>
    <p class="help">${esc(t('Cuanto más arriba, más trabajo de valoración y síntesis está ya hecho, pero más tarda en incorporar lo último. Comprueba siempre la fecha de actualización.'))}</p>`;
  enlaza('fuentes', box, () => {});
}};

/* 3 · validez: riesgo de sesgo por dominios */
SIM.validez = {pinta(box) {
  const B = LABS.validez, Sm = ini(lab('validez').sim, {sec: 'ordenador', ocult: 'central', basal: 'similar', ceg: 'doble', analisis: 'itt', perd: 3, medida: 'objetiva', evalCiego: 1, registro: 1});
  const fila = (et, k, ops) => `<div class="fa-ctl"><span>${esc(et)}</span>${segB(k, ops, Sm[k], et)}</div>`;
  box.innerHTML = `<h3>${ico('scale')} ${esc(t('¿Cómo se hizo el ensayo?'))}</h3>
    ${fila(t('Secuencia'), 'sec', [['ordenador', t('por ordenador')], ['alterna', t('por día de ingreso')]])}
    ${fila(t('Ocultación de la asignación'), 'ocult', [['central', t('central')], ['sobres', t('sobres')], ['no', t('ninguna')]])}
    ${fila(t('Grupos al inicio'), 'basal', [['similar', t('parecidos')], ['desequilibrio', t('distintos')]])}
    ${fila(t('Enmascaramiento'), 'ceg', [['doble', t('doble ciego')], ['abierto', t('abierto')]])}
    ${fila(t('Análisis'), 'analisis', [['itt', t('por intención de tratar')], ['pp', t('por protocolo')]])}
    <div class="fa-ctl">${sl('validez', 'perd', Sm.perd, 0, 40, 1, t('Pérdidas de datos del resultado'), '%')}</div>
    ${fila(t('Resultado'), 'medida', [['objetiva', t('objetivo (mortalidad)')], ['subjetiva', t('subjetivo (dolor)')]])}
    ${fila(t('Evaluador del resultado'), 'evalCiego', [[1, t('enmascarado')], [0, t('conoce el grupo')]])}
    ${fila(t('Protocolo registrado y respetado'), 'registro', [[1, t('sí')], [0, t('no')]])}
    <div id="val-out" aria-live="polite"></div>`;
  const pinta = () => { const R = riesgoSesgo({...Sm, evalCiego: !!Sm.evalCiego, registro: !!Sm.registro});
    $('val-out').innerHTML = `<div class="fa-tw"><table><thead><tr><th>${esc(t('Dominio'))}</th><th>${esc(t('Juicio'))}</th></tr></thead><tbody>${Object.keys(R.D).map(k => `<tr><th scope="row">${esc(L(B.dom[k]))}</th><td><span class="fa-sem" style="background:${SEM[R.D[k]]}" aria-hidden="true"></span> ${esc(L(B.juicio[R.D[k]]))}</td></tr>`).join('')}</tbody>
      <tfoot><tr><th scope="row">${esc(t('Global'))}</th><td><span class="fa-sem" style="background:${SEM[R.global]}" aria-hidden="true"></span> <b>${esc(L(B.juicio[R.global]))}</b></td></tr></tfoot></table></div>
      <p class="help">${esc(t('Regla de la app, simplificada: el juicio global es el del peor dominio. La herramienta RoB 2 completa hace más preguntas en cada dominio.'))}</p>`; };
  enlaza('validez', box, () => { salida('validez', 'perd', Sm.perd, '%'); pinta(); }); pinta();
}};

/* 4 · resultados: intervalo, cero y diferencia mínima importante */
SIM.resultados = {pinta(box) {
  const B = LABS.resultados, Sm = ini(lab('resultados').sim, {d: 4, sd: 10, n: 100, m: 5});
  box.innerHTML = `<h3>${ico('chart')} ${esc(t('Lee el intervalo'))}</h3>
    <div class="fa-ctl">${sl('resultados', 'd', Sm.d, -6, 15, 0.5, t('Diferencia observada (puntos)'))}</div><div class="fa-ctl">${sl('resultados', 'sd', Sm.sd, 2, 25, 1, t('Desviación típica'))}</div>
    <div class="fa-ctl">${sl('resultados', 'n', Sm.n, 10, 2000, 10, t('Pacientes por grupo'))}</div><div class="fa-ctl">${sl('resultados', 'm', Sm.m, 1, 10, 0.5, t('Diferencia mínima importante'))}</div>
    <div id="res-out" aria-live="polite"></div>`;
  const pinta = () => { const [lo, hi] = icDif(Sm), ee = Sm.sd * Math.sqrt(2 / Sm.n), p = 2 * (1 - normCdf(Math.abs(Sm.d) / ee)), k = clasificaIC(lo, hi, Sm.m);
    const W = 460, H = 110, x = esc1(-10, 20, 20, W - 20), cx = v => x(clamp(v, -10, 20));
    const dib = `<rect x="${x(Sm.m)}" y="10" width="${x(20) - x(Sm.m)}" height="70" fill="${CL.verde}" opacity=".12"/><line x1="${x(0)}" x2="${x(0)}" y1="8" y2="82" stroke="${CL.tinta}"/><line x1="${x(Sm.m)}" x2="${x(Sm.m)}" y1="8" y2="82" stroke="${CL.verde}" stroke-dasharray="4 3"/>
      <line x1="${cx(lo)}" x2="${cx(hi)}" y1="45" y2="45" stroke="${CL.azul}" stroke-width="4"/><circle cx="${cx(Sm.d)}" cy="45" r="7" fill="${CL.azul}"/>
      ${[-10, -5, 0, 5, 10, 15, 20].map(v => `<text x="${x(v)}" y="100" text-anchor="middle" font-size="11" fill="${CL.gris}">${v}</text>`).join('')}
      <text x="${x(0) + 4}" y="20" font-size="11" fill="${CL.tinta}">0</text><text x="${x(Sm.m) + 4}" y="20" font-size="11" fill="${CL.verde}">${esc(t('mínima importante'))}</text>`;
    $('res-out').innerHTML = `<div class="fa-fig">${svgT(W, H, t('Intervalo de confianza frente al cero y la diferencia mínima importante'), dib)}</div>
      ${lectura([[t('IC 95 %'), dec(lo, 1) + ' – ' + dec(hi, 1)], [t('Valor p'), pval(p)], [t('Significativo'), p < 0.05 ? t('sí') : t('no')]])}
      <div class="fa-fb ${k === "relevante" ? "ok" : k === "perjuicio" ? "no" : ""}"><b>${esc(L(B.clase[k]))}</b> ${esc(L(B.claseDef[k]))}</div>`; };
  enlaza('resultados', box, () => { ['d', 'sd', 'n', 'm'].forEach(k => salida('resultados', k, Sm[k])); pinta(); }); pinta();
}};

/* 5 · aplicar a mi paciente: NNT individual, NNH y probabilidad de ayudar frente a dañar */
SIM.aplicar = {pinta(box) {
  const Sm = ini(lab('aplicar').sim, {rrr: 30, peerE: 20, peer: 20, ari: 2});
  box.innerHTML = `<h3>${ico('users')} ${esc(t('¿Y a mi paciente?'))}</h3>
    <div class="fa-ctl">${sl('aplicar', 'rrr', Sm.rrr, 5, 60, 1, t('Reducción relativa del ensayo'), '%')}</div><div class="fa-ctl">${sl('aplicar', 'peerE', Sm.peerE, 2, 60, 1, t('Riesgo del grupo control del ensayo'), '%')}</div>
    <div class="fa-ctl">${sl('aplicar', 'peer', Sm.peer, 1, 60, 1, t('Riesgo de mi paciente sin tratar'), '%')}</div><div class="fa-ctl">${sl('aplicar', 'ari', Sm.ari, 0, 10, 0.5, t('Aumento absoluto del riesgo de un efecto adverso'), '%')}</div>
    <div id="apl-out" aria-live="polite"></div>`;
  const pinta = () => { const rrr = Sm.rrr / 100, nntE = nntDe(Sm.peerE / 100, rrr), f = Sm.peer / Sm.peerE, nntP = nntPaciente(nntE, f), ayud = Sm.peer * rrr, dan = Sm.ari, nnh = dan > 0 ? 100 / dan : Infinity, L2 = dan > 0 ? lhh(nntP, nnh) : Infinity;
    const nA = Math.round(ayud), nD = Math.round(dan), celdas = Array.from({length: 100}, (_, i) => i < nA ? CL.verde : i < nA + nD ? CL.rojo : CL.claro);
    const dib = celdas.map((c, i) => `<circle cx="${12 + (i % 20) * 22}" cy="${12 + Math.floor(i / 20) * 22}" r="8" fill="${c}"/>`).join('');
    $('apl-out').innerHTML = `<div class="fa-fig">${svgT(450, 115, t('De cada 100 pacientes como el mío, tratados'), dib)}</div>
      <p class="help"><span class="fa-sem" style="background:${CL.verde}"></span> ${esc(t('se libran del evento gracias al tratamiento: {0}', dec(ayud, 1)))} · <span class="fa-sem" style="background:${CL.rojo}"></span> ${esc(t('sufren el efecto adverso por el tratamiento: {0}', dec(dan, 1)))}</p>
      ${lectura([[t('NNT del ensayo'), dec(nntE, 1)], [t('Factor f'), dec(f, 2)], [t('NNT de mi paciente'), dec(nntP, 1)], [t('NNH'), dec(nnh, 1)], [t('Ayudar frente a dañar'), dec(L2, 2)]])}
      <div class="fa-fb ${L2 >= 1 ? 'ok' : 'no'}">${esc(L2 >= 1 ? t('Para este paciente, es más probable ayudar que dañar. Falta su opinión: ¿cómo valora cada desenlace?') : t('Para este paciente, es más probable dañar que ayudar.'))}</div>`; };
  enlaza('aplicar', box, () => { salida('aplicar', 'rrr', Sm.rrr, '%'); salida('aplicar', 'peerE', Sm.peerE, '%'); salida('aplicar', 'peer', Sm.peer, '%'); salida('aplicar', 'ari', Sm.ari, '%'); pinta(); }); pinta();
}};

/* 6 · GRADE */
SIM.grade = {pinta(box) {
  const B = LABS.grade, Sm = ini(lab('grade').sim, {diseno: 'eca', rob: 0, incons: 0, indir: 0, imprec: 0, publ: 0, gran: 0, dosis: 0, conf: 0}), c = certeza(Sm);
  const bajaN = [[0, t('no')], [1, t('−1')], [2, t('−2')]], niv = ['muyBaja', 'baja', 'moderada', 'alta'];
  const ignora = Sm.diseno === 'eca' ? (Sm.gran + Sm.dosis + Sm.conf > 0) : (c.baja > 0 && Sm.gran + Sm.dosis + Sm.conf > 0);
  box.innerHTML = `<h3>${ico('target')} ${esc(t('Certeza de la evidencia'))}</h3>
    <div class="fa-ctl"><span>${esc(t('Diseño de partida'))}</span>${segB('diseno', [['eca', L(B.dis.eca)], ['obs', L(B.dis.obs)]], Sm.diseno)}</div>
    <p class="fa-sub">${esc(t('Motivos para bajar'))}</p>${Object.keys(B.dom).map(k => `<div class="fa-ctl"><span>${esc(L(B.dom[k]))}</span>${segB(k, bajaN, Sm[k], L(B.dom[k]))}</div>`).join('')}
    <p class="fa-sub">${esc(t('Motivos para subir'))}</p>
    <div class="fa-ctl"><span>${esc(L(B.sube.gran))}</span>${segB('gran', [[0, t('no')], [1, '+1'], [2, '+2']], Sm.gran)}</div>
    <div class="fa-ctl"><span>${esc(L(B.sube.dosis))}</span>${segB('dosis', [[0, t('no')], [1, '+1']], Sm.dosis)}</div>
    <div class="fa-ctl"><span>${esc(L(B.sube.conf))}</span>${segB('conf', [[0, t('no')], [1, '+1']], Sm.conf)}</div>
    <div class="fa-niv" aria-live="polite">${niv.map(k => `<span class="${k === c.nivel ? 'on' : ''}">${esc(L(B.nivel[k]))}</span>`).join('')}</div>
    <div class="fa-fb ok"><b>${esc(L(B.nivel[c.nivel]))}</b> ${esc(L(B.nivelDef[c.nivel]))}</div>
    ${ignora ? `<p class="help">${esc(t('Los motivos para subir solo se aplican a estudios observacionales sin motivos para bajar; aquí no cuentan.'))}</p>` : ''}
    <p class="help">${esc(L(c.n >= 3 ? B.fuerza.fuerte : B.fuerza.debil))} ${esc(t('La fuerza depende también del balance entre beneficios y daños, los valores y los recursos: no sale solo de la certeza.'))}</p>`;
  enlaza('grade', box, () => {});
}};

/* 7 · IA diagnóstica: validación interna frente a externa */
SIM.ia = {pinta(box) {
  const Sm = ini(lab('ia').sim, {d: 2, caida: 0.6, p1: 10, fuga: 0});
  box.innerHTML = `<h3>${ico('route')} ${esc(t('Del hospital que lo creó a otro hospital'))}</h3>
    <div class="fa-ctl">${sl('ia', 'd', Sm.d, 0.5, 3, 0.1, t('Separación real entre enfermos y sanos (d)'))}</div><div class="fa-ctl">${sl('ia', 'caida', Sm.caida, 0, 1.5, 0.1, t('Pérdida de separación en el otro hospital'))}</div>
    <div class="fa-ctl">${sl('ia', 'p1', Sm.p1, 1, 50, 1, t('Prevalencia en el otro hospital (el modelo se creó con el 20 %)'), '%')}</div>
    <div class="fa-ctl"><span>${esc(t('Fuga de datos en el desarrollo'))}</span>${segB('fuga', [[0, t('no')], [1, t('sí')]], Sm.fuga)}</div><div id="ia-out" aria-live="polite"></div>`;
  const pinta = () => { const dI = Sm.d + (Sm.fuga ? 1 : 0), dE = Math.max(0, Sm.d - Sm.caida), c = dI / 2, I = binormal({d: dI, c}), E = binormal({d: dE, c}), aI = aucBinormal(dI), aE = aucBinormal(dE), p1 = Sm.p1 / 100, cal = calibracionGlobal(0.2, p1);
    const W = 220, X = esc1(0, 1, 30, W - 10), Y = esc1(0, 1, W - 30, 10), curva = d => Array.from({length: 61}, (_, i) => { const cc = d + 4 - i * (d + 8) / 60, b = binormal({d, c: cc}); return `${X(1 - b.esp)},${Y(b.sens)}`; }).join(' ');
    const dib = `<line x1="${X(0)}" y1="${Y(0)}" x2="${X(1)}" y2="${Y(1)}" stroke="${CL.claro}"/><polyline points="${curva(dI)}" fill="none" stroke="${CL.azul}" stroke-width="3"/><polyline points="${curva(dE)}" fill="none" stroke="${CL.rojo}" stroke-width="3"/>
      <text x="${X(0.5)}" y="${W - 6}" text-anchor="middle" font-size="11" fill="${CL.gris}">1 − ${esc(t('especificidad'))}</text><text x="10" y="${Y(0.5)}" font-size="11" fill="${CL.gris}" transform="rotate(-90 10 ${Y(0.5)})" text-anchor="middle">${esc(t('sensibilidad'))}</text>`;
    $('ia-out').innerHTML = `<div class="fa-fig fa-roc">${svgT(W, W, t('Curvas ROC interna y externa'), dib)}</div>
      <p class="help"><span class="fa-sem" style="background:${CL.azul}"></span> ${esc(t('interna'))} · <span class="fa-sem" style="background:${CL.rojo}"></span> ${esc(t('externa'))}</p>
      ${lectura([[t('AUC interna'), dec(aI, 2)], [t('AUC externa'), dec(aE, 2)], [t('Sensibilidad externa'), por(E.sens)], [t('VPP externo'), por(vpp(E.sens, E.esp, p1))], [t('Riesgo medio predicho'), por(cal.predicho)], [t('Riesgo medio observado'), por(cal.observado)]])}
      <div class="fa-fb ${aI - aE > 0.05 || Math.abs(cal.razon - 1) > 0.25 ? 'no' : 'ok'}">${esc(Sm.fuga ? t('Con fuga de datos, la AUC interna es optimista: el modelo ya había visto a esos pacientes.') : aI - aE > 0.05 ? t('El rendimiento cae fuera: por eso se exige validación externa.') : t('El rendimiento se mantiene fuera.'))} ${esc(Math.abs(cal.razon - 1) > 0.25 ? t('Además está mal calibrado: predice un riesgo medio del {0} y se observa el {1}. Habría que recalibrarlo.', por(cal.predicho, 0), por(cal.observado, 0)) : '')}</div>
      <p class="help">${esc(t('Para un estudio así, TRIPOD+AI dice qué debe contar el artículo; para un ensayo con IA, CONSORT-AI.'))}</p>`; };
  enlaza('ia', box, () => { ['d', 'caida'].forEach(k => salida('ia', k, Sm[k])); salida('ia', 'p1', Sm.p1, '%'); pinta(); }); pinta();
}};

/* 8 · Vancouver y APA */
SIM.referencias = {pinta(box) {
  const B = LABS.referencias.banco, Sm = ini(lab('referencias').sim, {i: 6, nA: 7, num: 1}), ref0 = B[Sm.i], nA = clamp(Sm.nA, 1, ref0.autores.length);
  const ref = {...ref0, autores: ref0.autores.slice(0, nA), num: Sm.num ? ref0.num : null}, ap1 = ref.autores[0].ap;
  const cita = ref.autores.length === 1 ? `(${ap1}, ${ref.anio})` : ref.autores.length === 2 ? `(${ap1} & ${ref.autores[1].ap}, ${ref.anio})` : `(${ap1} et al., ${ref.anio})`;
  box.innerHTML = `<h3>${ico('form')} ${esc(t('Una referencia, dos estilos'))}</h3>
    <div class="fa-ctl"><label for="rf-i">${esc(t('Artículo'))}</label><select id="rf-i">${B.map((r, i) => `<option value="${i}" ${i === Sm.i ? 'selected' : ''}>${esc(r.autores[0].ap)} ${r.anio}</option>`).join('')}</select></div>
    <div class="fa-ctl">${sl('referencias', 'nA', nA, 1, ref0.autores.length, 1, t('Autores que conserva el ejemplo'))}</div>
    <div class="fa-ctl"><span>${esc(t('Número de la revista'))}</span>${segB('num', [[1, t('con número')], [0, t('sin número')]], Sm.num)}</div>
    <p class="fa-sub">Vancouver (ICMJE/NLM)</p><p class="fa-ref" aria-live="polite">${esc(vancouver(ref))}</p><p class="help">${esc(t('En el texto: un número entre corchetes o superíndice, por orden de aparición: [1].'))}</p>
    <p class="fa-sub">APA 7</p><p class="fa-ref" aria-live="polite">${esc(apa(ref))}</p><p class="help">${esc(t('En el texto: autor y año, {0}.', cita))}</p>
    <p class="help">${esc(t('Los artículos del menú son reales; sus datos se han comprobado en PubMed. Recortar autores sirve solo para ver la regla: al citar, usa la lista completa.'))}</p>`;
  $('rf-i').onchange = e => { Sm.i = +e.target.value; Sm.nA = B[Sm.i].autores.length; experimento('referencias'); pintaSim('referencias'); $('rf-i').focus(); };
  box.querySelectorAll('input[type=range][data-k]').forEach(i => i.onchange = () => { Sm.nA = +i.value; experimento('referencias'); pintaSim('referencias'); });
  box.querySelectorAll('button[data-k][data-v]').forEach(b => b.onclick = () => { Sm.num = +b.dataset.v; experimento('referencias'); pintaSim('referencias'); });
}};
