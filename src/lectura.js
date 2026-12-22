/* ══ umh4391 · los dos espacios de trabajo: «Mi lectura crítica» (módulos 2 y 3 de la guía, 60 % de la nota) y «Mis referencias» (módulo 4, 15 %).
   Todo se guarda en este navegador; las comprobaciones son de forma y la nota la pone el profesorado. ══ */

/* ── ensayo ficticio para practicar (cifras comprobadas por código: RR 0,58; IC 95 % 0,35 a 0,94; RAR 13,3 %; NNT 8) ── */
const ECA_FICT = {
  cita: _('HIERRO-PRE: ensayo ficticio creado para esta app (no existe).', 'HIERRO-PRE: a fictional trial created for this app (it does not exist).', 'HIERRO-PRE: ensaio fictício criado para esta app (não existe).'),
  txt: _(`Objetivo: comprobar si el hierro intravenoso antes de la cirugía de cáncer colorrectal reduce las transfusiones frente al hierro oral.
Diseño: ensayo aleatorizado, abierto, en 6 hospitales universitarios. Registro previo y protocolo publicado.
Pacientes: 210 adultos con anemia ferropénica (hemoglobina 8 a 11,9 g/dl) y cirugía programada a 3-6 semanas. Se excluyó a quienes tenían un filtrado glomerular menor de 30 ml/min.
Asignación: secuencia por ordenador en bloques; sobres opacos, numerados y sellados. Los grupos fueron parecidos al inicio.
Intervención: hierro intravenoso en dosis única (105 pacientes) frente a hierro oral diario hasta la cirugía (105).
Resultado principal: transfusión desde la aleatorización hasta 30 días después de la cirugía, valorada por un comité que no conocía el grupo.
Análisis: por intención de tratar. Se perdió el seguimiento de 6 pacientes (3 por grupo).
Resultados: transfusión en 19 de 105 (18,1 %) con hierro intravenoso y en 33 de 105 (31,4 %) con oral; riesgo relativo 0,58 (IC 95 %: 0,35 a 0,94). Estancia: 7,1 frente a 7,6 días (diferencia −0,5; IC 95 %: −1,4 a 0,4). Hipofosfatemia en el 4 % con intravenoso y en ningún paciente con oral.
Financiación: fabricante del hierro intravenoso.`,
  `Objective: to test whether intravenous iron before colorectal cancer surgery reduces transfusions compared with oral iron.
Design: open-label randomised trial in 6 university hospitals. Prospectively registered, with a published protocol.
Patients: 210 adults with iron-deficiency anaemia (haemoglobin 8 to 11.9 g/dl) and surgery scheduled in 3-6 weeks. Patients with a glomerular filtration rate below 30 ml/min were excluded.
Allocation: computer-generated sequence in blocks; opaque, numbered, sealed envelopes. Groups were similar at baseline.
Intervention: single-dose intravenous iron (105 patients) versus daily oral iron until surgery (105).
Primary outcome: transfusion from randomisation to 30 days after surgery, assessed by a committee unaware of the group.
Analysis: intention to treat. 6 patients were lost to follow-up (3 per group).
Results: transfusion in 19 of 105 (18.1%) with intravenous iron and 33 of 105 (31.4%) with oral; relative risk 0.58 (95% CI 0.35 to 0.94). Length of stay: 7.1 versus 7.6 days (difference −0.5; 95% CI −1.4 to 0.4). Hypophosphataemia in 4% with intravenous iron and in no patients with oral.
Funding: manufacturer of the intravenous iron.`,
  `Objetivo: verificar se o ferro intravenoso antes da cirurgia de cancro colorretal reduz as transfusões face ao ferro oral.
Desenho: ensaio aleatorizado, aberto, em 6 hospitais universitários. Registo prévio e protocolo publicado.
Doentes: 210 adultos com anemia ferropénica (hemoglobina 8 a 11,9 g/dl) e cirurgia programada a 3-6 semanas. Excluíram-se os que tinham uma taxa de filtração glomerular inferior a 30 ml/min.
Atribuição: sequência por computador em blocos; envelopes opacos, numerados e selados. Os grupos eram parecidos no início.
Intervenção: ferro intravenoso em dose única (105 doentes) face a ferro oral diário até à cirurgia (105).
Resultado principal: transfusão desde a aleatorização até 30 dias após a cirurgia, avaliada por uma comissão que não conhecia o grupo.
Análise: por intenção de tratar. Perdeu-se o seguimento de 6 doentes (3 por grupo).
Resultados: transfusão em 19 de 105 (18,1 %) com ferro intravenoso e em 33 de 105 (31,4 %) com oral; risco relativo 0,58 (IC 95 %: 0,35 a 0,94). Estadia: 7,1 face a 7,6 dias (diferença −0,5; IC 95 %: −1,4 a 0,4). Hipofosfatemia em 4 % com intravenoso e em nenhum doente com oral.
Financiamento: fabricante do ferro intravenoso.`)
};

/* ── guía propia de lectura en 11 pasos (redacción de la app; la evaluación usa la plantilla oficial de CASPe) ── */
const _p = (n, b, lab, es, en, pt, mes, men, mpt) => ({n, b, lab, q: _(es, en, pt), m: _(mes, men, mpt)});
const PASOS = [
  _p(1, 'A', 'pregunta', '¿Está claro qué se preguntaba el ensayo: pacientes, intervención, comparación y resultados?', 'Is it clear what the trial asked: patients, intervention, comparison and outcomes?', 'Está claro o que o ensaio perguntava: doentes, intervenção, comparação e resultados?', 'Resumen, final de la introducción y objetivos.', 'Abstract, end of the introduction and objectives.', 'Resumo, fim da introdução e objetivos.'),
  _p(2, 'A', 'validez', '¿Se repartió a los pacientes al azar y nadie pudo saber de antemano qué le tocaba a cada uno?', 'Were patients allocated at random, with no way of knowing each allocation in advance?', 'Os doentes foram distribuídos ao acaso, sem que ninguém pudesse saber de antemão o que calhava a cada um?', 'Métodos: generación de la secuencia y ocultación.', 'Methods: sequence generation and concealment.', 'Métodos: geração da sequência e ocultação.'),
  _p(3, 'A', 'validez', '¿Se tiene en cuenta a todos los pacientes al final y se analizan en el grupo al que se asignaron?', 'Are all patients accounted for at the end and analysed in the group to which they were allocated?', 'Todos os doentes são contabilizados no fim e analisados no grupo a que foram atribuídos?', 'Diagrama de flujo y análisis estadístico.', 'Flow diagram and statistical analysis.', 'Diagrama de fluxo e análise estatística.'),
  _p(4, 'A', 'validez', '¿Sabían el grupo los pacientes, quienes los trataban o quienes midieron el resultado? ¿Importa para este resultado?', 'Did patients, carers or outcome assessors know the group? Does it matter for this outcome?', 'Os doentes, quem os tratava ou quem mediu o resultado sabiam o grupo? Importa para este resultado?', 'Métodos: enmascaramiento.', 'Methods: blinding.', 'Métodos: ocultação (cegamento).'),
  _p(5, 'A', 'validez', '¿Eran parecidos los grupos al empezar?', 'Were the groups similar at the start?', 'Os grupos eram parecidos no início?', 'Tabla 1.', 'Table 1.', 'Tabela 1.'),
  _p(6, 'A', 'validez', 'Aparte de la intervención, ¿se trató igual a los dos grupos?', 'Apart from the intervention, were both groups treated alike?', 'Além da intervenção, os dois grupos foram tratados da mesma forma?', 'Métodos y resultados: cointervenciones, visitas, cambios de grupo.', 'Methods and results: co-interventions, visits, crossovers.', 'Métodos e resultados: cointervenções, consultas, mudanças de grupo.'),
  _p(7, 'B', 'resultados', '¿Qué tamaño tiene el efecto? Exprésalo con una medida relativa y otra absoluta.', 'How large is the effect? Express it with a relative and an absolute measure.', 'Que tamanho tem o efeito? Exprima-o com uma medida relativa e outra absoluta.', 'Resultados del desenlace principal.', 'Results for the primary outcome.', 'Resultados do desfecho principal.'),
  _p(8, 'B', 'resultados', '¿Con qué precisión se estima? Mira el intervalo de confianza frente a la diferencia mínima importante.', 'How precisely is it estimated? Look at the confidence interval against the minimal important difference.', 'Com que precisão se estima? Veja o intervalo de confiança face à diferença mínima importante.', 'Intervalos de confianza.', 'Confidence intervals.', 'Intervalos de confiança.'),
  _p(9, 'C', 'aplicar', '¿Se parece tu paciente o tu medio a los del ensayo como para aplicarle el resultado?', 'Are your patient or setting similar enough to the trial’s to apply the result?', 'O seu doente ou o seu contexto são parecidos o suficiente com os do ensaio para lhe aplicar o resultado?', 'Criterios de selección, lugar, Tabla 1.', 'Eligibility criteria, setting, Table 1.', 'Critérios de seleção, local, Tabela 1.'),
  _p(10, 'C', 'grade', '¿Se midieron todos los resultados importantes para el paciente, incluidos los daños?', 'Were all patient-important outcomes measured, including harms?', 'Mediram-se todos os resultados importantes para o doente, incluindo os danos?', 'Resultados secundarios y efectos adversos.', 'Secondary outcomes and adverse effects.', 'Resultados secundários e efeitos adversos.'),
  _p(11, 'C', 'aplicar', '¿Compensan los beneficios los daños y los costes para tu paciente?', 'Do the benefits outweigh harms and costs for your patient?', 'Os benefícios compensam os danos e os custos para o seu doente?', 'NNT, NNH y tu escenario.', 'NNT, NNH and your scenario.', 'NNT, NNH e o seu cenário.')
];
const BLOQ = {A: _('A · ¿Son válidos los resultados?', 'A · Are the results valid?', 'A · Os resultados são válidos?'), B: _('B · ¿Cuáles son los resultados?', 'B · What are the results?', 'B · Quais são os resultados?'), C: _('C · ¿Son aplicables a mi paciente?', 'C · Are they applicable to my patient?', 'C · São aplicáveis ao meu doente?')};
/* secciones de CONSORT 2025 (Hopewell et al., 2025); la lista de ítems completa está en el artículo */
const CONSORT = [['titulo', _('Título y resumen', 'Title and abstract', 'Título e resumo')], ['abierta', _('Ciencia abierta', 'Open science', 'Ciência aberta')], ['intro', _('Introducción', 'Introduction', 'Introdução')], ['metodos', _('Métodos', 'Methods', 'Métodos')], ['resultados', _('Resultados', 'Results', 'Resultados')], ['discusion', _('Discusión', 'Discussion', 'Discussão')]];
const RESP = [['si', 'Sí'], ['no', 'No'], ['ns', 'No sé']];
const RESC = [['si', 'Lo cumple'], ['parcial', 'En parte'], ['no', 'No lo cumple']];

function chkLectura(X) {
  const P = X.pasos || {}, C = X.consort || {};
  return [[wcnt(X.esc) >= 30, 'El escenario tiene al menos 30 palabras'], [esPregunta(X.qe), 'La pregunta de efectividad está escrita como pregunta'], [esPregunta(X.qa), 'La pregunta de aplicabilidad está escrita como pregunta'],
    [wcnt(X.cita) >= 3, 'Está la referencia del ensayo'], [PASOS.every(p => P[p.n] && P[p.n].r), 'Los 11 pasos tienen respuesta'], [PASOS.every(p => P[p.n] && wcnt(P[p.n].j) >= 10), 'Cada paso tiene una justificación de al menos 10 palabras'],
    [CONSORT.every(([k]) => C[k] && C[k].r), 'Las seis secciones de CONSORT 2025 están valoradas']];
}
function pintaLectura() {
  const X = S.lec || (S.lec = {esc: '', qe: '', qa: '', cita: '', pasos: {}, consort: {}}), box = $('lecBox');
  const radios = (nm, ops, v) => `<div class="seg" role="group">${ops.map(([k, txt]) => `<button type="button" data-rad="${nm}" data-v="${k}" aria-pressed="${v === k}">${esc(t(txt))}</button>`).join('')}</div>`;
  box.innerHTML = `<p>${esc(t('El trabajo de los módulos 2 y 3 de la guía: un escenario con dos preguntas (2 puntos), la lectura crítica del ensayo (7) y su valoración con CONSORT 2025 (1). Se guarda solo en este navegador.'))}</p>
    <details class="fa-det"><summary>${esc(t('¿Aún no tienes ensayo? Practica con uno ficticio'))}</summary><p class="fa-pre-w">${esc(L(ECA_FICT.txt))}</p><button class="btn btn-ghost btn-sm" type="button" id="lecFict">${esc(t('Usar este ensayo para practicar'))}</button></details>
    <h3>${esc(t('1 · Escenario y preguntas'))}</h3>
    <div class="field"><label for="lc-esc">${esc(t('Escenario clínico'))}</label><p class="help">${esc(t('Un paciente concreto: edad, problema, qué decisión hay que tomar y qué lo hace particular.'))}</p><textarea class="fa-ta" id="lc-esc" data-f="esc" rows="4">${esc(X.esc)}</textarea></div>
    <div class="field"><label for="lc-qe">${esc(t('Pregunta de efectividad'))}</label><p class="help">${esc(t('Pacientes, intervención, comparación y resultado. Practícalo en el laboratorio «Del escenario a las dos preguntas».'))}</p><textarea class="fa-ta" id="lc-qe" data-f="qe" rows="2">${esc(X.qe)}</textarea></div>
    <div class="field"><label for="lc-qa">${esc(t('Pregunta de aplicabilidad'))}</label><p class="help">${esc(t('Lo que distingue a tu paciente de los del ensayo.'))}</p><textarea class="fa-ta" id="lc-qa" data-f="qa" rows="2">${esc(X.qa)}</textarea></div>
    <div class="field"><label for="lc-cita">${esc(t('Ensayo que vas a leer (referencia)'))}</label><textarea class="fa-ta" id="lc-cita" data-f="cita" rows="2">${esc(X.cita)}</textarea></div>
    <h3>${esc(t('2 · Lectura crítica en 11 pasos'))}</h3>
    <p class="help">${esc(t('Guía propia de la app, con el orden habitual de la lectura crítica: validez, resultados y aplicabilidad. Para entregar, usa la plantilla oficial de CASPe:'))} <a href="https://redcaspe.org/materiales/" target="_blank" rel="noopener">redcaspe.org/materiales</a></p>
    ${['A', 'B', 'C'].map(b => `<h4>${esc(L(BLOQ[b]))}</h4>${PASOS.filter(p => p.b === b).map(p => { const v = X.pasos[p.n] || {}; return `<div class="fa-paso"><p><b>${p.n}.</b> ${esc(L(p.q))}</p><p class="help">${esc(t('Dónde mirar:'))} ${esc(L(p.m))} <button class="fa-link" type="button" data-lab="${p.lab}">${esc(t('Repasar: {0}', L(mision(p.lab).t)))}</button></p>
      ${radios('p' + p.n, RESP, v.r)}<label class="sr-only" for="lc-j${p.n}">${esc(t('Justificación'))}</label><textarea class="fa-ta" id="lc-j${p.n}" data-j="${p.n}" rows="2" placeholder="${esc(t('Justifica con datos del artículo'))}">${esc(v.j || '')}</textarea></div>`; }).join('')}`).join('')}
    <h3>${esc(t('3 · CONSORT 2025'))}</h3><p class="help">${esc(t('¿Cuenta el artículo lo que pide CONSORT 2025 en cada sección? La lista completa de ítems está en Hopewell et al. (2025).'))}</p>
    ${CONSORT.map(([k, n]) => { const v = X.consort[k] || {}; return `<div class="fa-paso"><p><b>${esc(L(n))}</b></p>${radios('c' + k, RESC, v.r)}<label class="sr-only" for="lc-c${k}">${esc(t('Comentario'))}</label><textarea class="fa-ta" id="lc-c${k}" data-c="${k}" rows="1" placeholder="${esc(t('Qué falta o qué está bien contado'))}">${esc(v.j || '')}</textarea></div>`; }).join('')}
    <div id="lecChk" role="status"></div><div class="actions"><button class="btn btn-primary" type="button" id="lecWord">${ico('download')}${esc(t('Descargar en Word'))}</button></div>
    <p class="help">${esc(t('Las comprobaciones son de forma. La nota la pone el profesorado con los criterios de la guía.'))}</p>`;
  const chk = () => { const C = chkLectura(X); $('lecChk').innerHTML = `<p class="help">${esc(t('{0} de {1} comprobaciones', C.filter(c => c[0]).length, C.length))}</p><ul class="fa-tareas">${C.map(([ok, txt]) => `<li class="${ok ? 'v-bien' : ''}">${ok ? '✓' : '○'} ${esc(t(txt))}</li>`).join('')}</ul>`; }; chk();
  box.querySelectorAll('[data-f]').forEach(i => i.oninput = () => { X[i.dataset.f] = i.value; guarda(); chk(); });
  box.querySelectorAll('[data-j]').forEach(i => i.oninput = () => { (X.pasos[i.dataset.j] = X.pasos[i.dataset.j] || {}).j = i.value; guarda(); chk(); });
  box.querySelectorAll('[data-c]').forEach(i => i.oninput = () => { (X.consort[i.dataset.c] = X.consort[i.dataset.c] || {}).j = i.value; guarda(); chk(); });
  box.querySelectorAll('[data-rad]').forEach(b => b.onclick = () => {
    const nm = b.dataset.rad, o = nm[0] === 'p' ? (X.pasos[nm.slice(1)] = X.pasos[nm.slice(1)] || {}) : (X.consort[nm.slice(1)] = X.consort[nm.slice(1)] || {}); o.r = b.dataset.v; guarda();
    b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); chk();
  });
  $('lecFict').onclick = () => { X.cita = L(ECA_FICT.cita); $('lc-cita').value = X.cita; guarda(); chk(); toast(t('Ensayo ficticio puesto como referencia')); };
  $('lecWord').onclick = async () => {
    const pend = '*' + t('Pendiente') + '*', R = Object.fromEntries(RESP), RC = Object.fromEntries(RESC), cel = s => String(s || '').replace(/\|/g, '/').replace(/\n+/g, ' ');
    const md0 = `## ${t('Escenario clínico')}\n\n${X.esc.trim() || pend}\n\n## ${t('Pregunta de efectividad')}\n\n${X.qe.trim() || pend}\n\n## ${t('Pregunta de aplicabilidad')}\n\n${X.qa.trim() || pend}\n\n## ${t('Ensayo')}\n\n${X.cita.trim() || pend}\n\n## ${t('Lectura crítica')}\n\n`
      + ['A', 'B', 'C'].map(b => `### ${L(BLOQ[b])}\n\n| ${t('Paso')} | ${t('Respuesta')} | ${t('Justificación')} |\n|---|---|---|\n` + PASOS.filter(p => p.b === b).map(p => { const v = X.pasos[p.n] || {}; return `| ${p.n}. ${cel(L(p.q))} | ${v.r ? t(R[v.r]) : '—'} | ${cel(v.j) || '—'} |`; }).join('\n')).join('\n\n')
      + `\n\n## CONSORT 2025\n\n| ${t('Sección')} | ${t('Valoración')} | ${t('Comentario')} |\n|---|---|---|\n` + CONSORT.map(([k, n]) => { const v = X.consort[k] || {}; return `| ${L(n)} | ${v.r ? t(RC[v.r]) : '—'} | ${cel(v.j) || '—'} |`; }).join('\n');
    dl('umh4391_lectura_critica.docx', await wordDeMarkdown(md0, {titulo: t('Lectura crítica de un ensayo clínico'), kicker: 'UMH 4391', pie: 'umh4391 · UMH 4391'}), 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
    registro({v: 'lectura', n: chkLectura(X).filter(c => c[0]).length});
  };
}

/* ── MIS REFERENCIAS: lista propia en Vancouver o APA, a mano o importada en RIS desde el gestor bibliográfico ── */
const CAMPOS_REF = [['autores', 'Autores (uno por línea: Apellido Iniciales)'], ['titulo', 'Título del artículo'], ['revista', 'Revista, abreviada (NLM)'], ['revistaLarga', 'Revista, nombre completo'], ['anio', 'Año'], ['vol', 'Volumen'], ['num', 'Número'], ['pi', 'Página inicial'], ['pf', 'Página final'], ['doi', 'DOI']];
const FALTA_TXT = {autores: 'autores', titulo: 'título', revista: 'revista', anio: 'año', vol: 'volumen', pi: 'páginas'};
const ordenAPA = refs => refs.map((r, i) => ({r, i})).sort((a, b) => ((a.r.autores[0] || {}).ap || '').localeCompare((b.r.autores[0] || {}).ap || '', 'es') || String(a.r.anio).localeCompare(String(b.r.anio)));
function pintaMisReferencias() {
  const X = S.refs || (S.refs = {lista: [], estilo: 'v', ed: null}), box = $('refBox'), lista = X.lista;
  const fmt = r => X.estilo === 'v' ? vancouver(r) : apa(r), filas = X.estilo === 'v' ? lista.map((r, i) => ({r, i})) : ordenAPA(lista);
  const ed = X.ed !== null && lista[X.ed] ? lista[X.ed] : null, v = k => ed ? (k === 'autores' ? ed.autores.map(a => `${a.ap} ${a.ini}`).join('\n') : (ed[k] || '')) : '';
  box.innerHTML = `<p>${esc(t('El módulo 4 de la guía pide usar un gestor bibliográfico. Exporta tus referencias de Zotero, Mendeley o EndNote en formato RIS y pégalas aquí para comprobar que salen completas, o escríbelas a mano.'))}</p>
    <div class="fa-ctl"><span>${esc(t('Estilo'))}</span>${segB('estilo', [['v', 'Vancouver'], ['a', 'APA 7']], X.estilo, t('Estilo'))}</div>
    ${lista.length ? `<${X.estilo === 'v' ? 'ol' : 'ul'} class="fa-mrefs">${filas.map(({r, i}) => { const f = faltanRef(r); return `<li><span class="fa-ref">${esc(fmt(r))}</span>${f.length ? `<small class="fa-falta">${esc(t('Falta: {0}', f.map(k => t(FALTA_TXT[k])).join(', ')))}</small>` : ''}<span class="fa-row"><button class="btn btn-ghost btn-sm" type="button" data-ed="${i}">${esc(t('Editar'))}</button><button class="btn btn-ghost btn-sm" type="button" data-del="${i}">${ico('trash')}${esc(t('Quitar'))}</button></span></li>`; }).join('')}</${X.estilo === 'v' ? 'ol' : 'ul'}>
      <p class="help">${esc(X.estilo === 'v' ? t('En Vancouver, las referencias se numeran por orden de aparición en el texto: ordénalas así en tu gestor.') : t('En APA, la lista va por orden alfabético del primer autor.'))}</p>
      <div class="actions"><button class="btn btn-primary btn-sm" type="button" id="refWord">${ico('download')}${esc(t('Descargar en Word'))}</button><button class="btn btn-ghost btn-sm" type="button" id="refTxt">${esc(t('Descargar en texto'))}</button></div>` : `<p class="empty">${esc(t('Aún no hay referencias.'))}</p>`}
    <details class="fa-det"${lista.length ? '' : ' open'}><summary>${esc(t('Importar desde el gestor (RIS)'))}</summary><p class="help">${esc(t('En Zotero: botón derecho sobre las referencias, «Exportar elementos…», formato RIS. Abre el fichero .ris con un editor de texto, copia y pega.'))}</p>
      <label class="sr-only" for="refRis">RIS</label><textarea class="fa-ta" id="refRis" rows="5" placeholder="TY  - JOUR&#10;AU  - …&#10;ER  - "></textarea><button class="btn btn-ghost btn-sm" type="button" id="refImp">${esc(t('Importar'))}</button></details>
    <details class="fa-det"${ed ? ' open' : ''} id="refForm"><summary>${esc(ed ? t('Editar la referencia') : t('Añadir a mano'))}</summary>
      <div class="fa-form">${CAMPOS_REF.map(([k, et]) => `<label>${esc(t(et))}${k === 'autores' ? `<textarea id="rf-${k}" rows="3">${esc(v(k))}</textarea>` : `<input id="rf-${k}" value="${esc(v(k))}" autocomplete="off">`}</label>`).join('')}</div>
      <div class="actions"><button class="btn btn-primary btn-sm" type="button" id="refAdd">${esc(ed ? t('Guardar los cambios') : t('Añadir'))}</button>${ed ? `<button class="btn btn-ghost btn-sm" type="button" id="refCancel">${esc(t('Cancelar'))}</button>` : ''}</div></details>
    <p class="help">${esc(t('Aquí solo se comprueba la forma con los datos que tú das: la app no consulta ninguna base de datos. Comprueba el DOI y las páginas en la revista o en PubMed.'))}</p>`;
  box.querySelectorAll('button[data-k="estilo"]').forEach(b => b.onclick = () => { X.estilo = b.dataset.v; guarda(); pintaMisReferencias(); });
  box.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { lista.splice(+b.dataset.del, 1); X.ed = null; guarda(); pintaMisReferencias(); });
  box.querySelectorAll('[data-ed]').forEach(b => b.onclick = () => { X.ed = +b.dataset.ed; pintaMisReferencias(); $('rf-autores').focus(); });
  $('refImp').onclick = () => { const n = parseRIS($('refRis').value); if (!n.length) return toast(t('No se ha encontrado ninguna referencia RIS (cada una empieza con «TY  -» y acaba con «ER  -»).'), 6000); lista.push(...n); guarda(); registro({v: 'referencias', n: n.length}); toast(t('{0} referencia(s) importada(s)', n.length)); pintaMisReferencias(); };
  $('refAdd').onclick = () => {
    const r = Object.fromEntries(CAMPOS_REF.map(([k]) => [k, $('rf-' + k).value.trim()])); r.autores = parseAutores(r.autores); if (!r.revista) r.revista = r.revistaLarga; r.doi = r.doi.replace(/^https?:\/\/(dx\.)?doi\.org\//i, '');
    if (!r.titulo && !r.autores.length) return toast(t('Escribe al menos los autores o el título.'));
    if (ed) lista[X.ed] = r; else lista.push(r); X.ed = null; guarda(); registro({v: 'referencias', n: 1}); pintaMisReferencias();
  };
  if ($('refCancel')) $('refCancel').onclick = () => { X.ed = null; pintaMisReferencias(); };
  const texto = () => filas.map(({r}, k) => (X.estilo === 'v' ? `${k + 1}. ` : '') + fmt(r)).join('\n');
  if ($('refTxt')) $('refTxt').onclick = () => dl('umh4391_referencias.txt', texto(), 'text/plain;charset=utf-8');
  if ($('refWord')) $('refWord').onclick = async () => dl('umh4391_referencias.docx', await wordDeMarkdown(filas.map(({r}, k) => (X.estilo === 'v' ? `${k + 1}. ` : '- ') + fmt(r)).join('\n'), {titulo: t('Referencias'), kicker: X.estilo === 'v' ? 'Vancouver' : 'APA 7', pie: 'umh4391 · UMH 4391'}), 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
}
