"""Prueba de la interfaz de umh4391 con Chromium e IA simulada:
AXE=/ruta/axe.min.js python3 tests/smoke_test.py [carpeta_capturas]"""
import asyncio, json, os, pathlib, sys, zipfile
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from forja_test import Harness
ROOT = pathlib.Path(__file__).resolve().parent.parent; CAP = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
AXE = pathlib.Path(os.environ.get('AXE', '/tmp/ax/node_modules/axe-core/axe.min.js')); LABS = ['pregunta', 'fuentes', 'validez', 'resultados', 'aplicar', 'grade', 'ia', 'referencias']; ok = True
def check(n, c, x=''):
    global ok; ok &= bool(c); print('✓' if c else '✕', n, x if not c else '')
FUGA = ''
EXPL = {'pregunta': 'La pregunta de efectividad usa PICO: población, intervención, comparación y resultado, y pregunta si funciona. La de aplicabilidad pregunta si mi paciente es parecido a los del ensayo; el escenario debe ser concreto.',
  'fuentes': 'Conviene empezar por arriba, por un sumario como UpToDate, porque la evidencia ya está valorada y ahorra tiempo en la consulta; hay que bajar a los estudios originales si no responde o hay algo muy reciente.',
  'validez': 'Pregunto por la aleatorización y la ocultación de la secuencia, el enmascaramiento del evaluador, las pérdidas y el análisis por intención de tratar; basta un dominio con riesgo alto porque el global es el peor.',
  'resultados': 'Es significativo si el intervalo no incluye el cero, pero relevante solo si supera la diferencia mínima importante para el paciente. El intervalo da la precisión; un resultado no concluyente no significa que no funcione.',
  'aplicar': 'La reducción relativa se mantiene, pero el beneficio absoluto depende del riesgo basal de mi paciente (factor f). Hay que compararlo con el daño, el NNH, y con los valores y preferencias del paciente.',
  'grade': 'Los ensayos parten de certeza alta y los observacionales de baja; se baja por riesgo de sesgo, inconsistencia, evidencia indirecta, imprecisión y sesgo de publicación, y se sube por un efecto grande. La fuerza depende también del balance y los valores.',
  'ia': 'Hace falta validación externa en otro hospital, porque con fuga de datos o sobreajuste el rendimiento es optimista, y la calibración puede fallar si cambia la prevalencia. Las guías TRIPOD+AI y CONSORT-AI dicen qué contar.',
  'referencias': 'En Vancouver la cita es numerada por orden y se ponen seis autores y et al.; APA usa autor-año. La revista va abreviada según la NLM, y conviene que el gestor como Zotero genere el estilo automáticamente.'}
async def reply(prov, system, user, info): return ('t', 'Piensa en el dominio. ' + FUGA + ' ¿Qué mirarías primero?')
async def axe(p, donde):
    await p.wait_for_timeout(500)
    if not AXE.exists(): return print('  (sin axe-core: accesibilidad no comprobada)')
    if not await p.evaluate("typeof axe!=='undefined'"): await p.evaluate(AXE.read_text())
    v = await p.evaluate("axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}).then(r=>r.violations.map(v=>v.id+': '+v.nodes.slice(0,3).map(n=>n.target.join(' ')+' '+(n.any[0]?.message||'')).join(' | ')))")
    check('accesibilidad AA: ' + donde, not v, '\n     ' + '\n     '.join(v))
async def rango(p, sel, v): await p.evaluate("([s,v])=>{const i=document.querySelector(s);i.value=v;i.dispatchEvent(new Event('input'))}", [sel, v])
RIS = """TY  - JOUR
AU  - Cook, Richard J.
AU  - Sackett, David L.
TI  - The number needed to treat: a clinically useful measure of treatment effect
T2  - BMJ
PY  - 1995
VL  - 310
IS  - 6977
SP  - 452
EP  - 4
DO  - 10.1136/bmj.310.6977.452
ER  - 
TY  - JOUR
AU  - Alonso, Pablo
TI  - Una referencia incompleta
ER  - 
"""
async def main():
    global FUGA
    async with Harness(ROOT/'index.html', reply) as h:
        p = h.page; cap = lambda n: h.shot(str(CAP/(n + '.png'))) if CAP else asyncio.sleep(0)
        if CAP: CAP.mkdir(parents=True, exist_ok=True)
        check('CSP bloquea otros orígenes', await h.csp_bloquea()); check('CSP sin bases externas', 'eutils' not in await p.evaluate("document.querySelector('meta[http-equiv=Content-Security-Policy]').content"))
        check('español por defecto', await p.evaluate('LANG') == 'es'); f = await h.faltan_traducciones(); check('no faltan traducciones', f == [], str(f))
        check('figuran los 31 autores, 17 con ORCID', await p.locator('.fa-autor').count() == 31 and await p.locator('.fa-autor a.fa-orcid').count() == 17 and await p.locator('.fa-orcid-pend').count() == 14); await cap('inicio'); await axe(p, 'inicio')
        await h.ctx.set_offline(True)                                   # toda la app funciona sin red
        for i, l in enumerate(LABS):
            await p.evaluate(f"go(hubDe('{l}'))"); check(f'{l}: simulador bloqueado hasta predecir', await p.locator(f'#sim-{l} .fa-velo').count() == 1)
            await p.locator(f'#reto-{l} [data-r]').first.click(); await p.click(f'#reto-{l} [data-conf="2"]'); await p.click(f'#reto-{l} [data-act=predice]')
            S = f'#sim-{l} '; tx = lambda: p.inner_text(S)
            if l == 'pregunta':
                check('pregunta: la de aplicabilidad no sale hasta que la de efectividad es precisa', await p.locator(S + '[data-k=apli]').count() == 0)
                for k in 'PICO': await p.select_option('#pq' + k, await p.evaluate(f"String(LABS.pregunta.partes.{k}.op.findIndex(o=>o.q===2))"))
                await p.click(S + '[data-k=apli][data-v="0"]'); check('pregunta: precisa y con la aplicabilidad bien elegida', 'Precisión: 8 de 8' in await tx() and 'Bien elegida' in await tx())
            elif l == 'fuentes': await p.click(S + '[data-k=nec][data-v="2"]'); check('fuentes: un ensayo de ayer se busca en los estudios', 'Empieza por: Estudios' in await tx())
            elif l == 'validez':
                check('validez: ensayo bien hecho, riesgo bajo', 'GLOBAL\tRIESGO BAJO' in (await tx()).upper() or 'Riesgo bajo' in (await p.inner_text('#val-out tfoot')))
                await p.click(S + '[data-k=sec][data-v=alterna]'); check('validez: asignar por día de ingreso da riesgo alto global', 'Riesgo alto' in await p.inner_text('#val-out tfoot'))
                await rango(p, S + 'input[data-k=perd]', 12); check('validez: un 12 % de pérdidas da dudas en ese dominio', 'Algunas dudas' in await p.inner_text('#val-out tbody'))
            elif l == 'resultados':
                await rango(p, S + 'input[data-k=n]', 2000); await rango(p, S + 'input[data-k=d]', 1.5); check('resultados: muchos pacientes y efecto pequeño, significativo pero irrelevante', 'Significativo pero irrelevante' in await tx())
                await rango(p, S + 'input[data-k=n]', 20); check('resultados: con 20 por grupo, no concluyente', 'No concluyente' in await tx())
            elif l == 'aplicar':
                await rango(p, S + 'input[data-k=peer]', 40); check('aplicar: el doble de riesgo basal, la mitad de NNT', 'NNT DE MI PACIENTE\n8,3' in (await tx()).upper().replace('\t', '\n'), await tx())
                await rango(p, S + 'input[data-k=peer]', 4); await rango(p, S + 'input[data-k=ari]', 4); check('aplicar: con poco riesgo y efectos adversos, más probable dañar', 'más probable dañar' in await tx())
            elif l == 'grade':
                await p.click(S + '[data-k=diseno][data-v=obs]'); check('grade: los observacionales parten de baja', await p.inner_text(S + '.fa-niv .on') == 'Baja')
                await p.click(S + '[data-k=gran][data-v="2"]'); check('grade: un efecto muy grande sube dos niveles', await p.inner_text(S + '.fa-niv .on') == 'Alta')
                await p.click(S + '[data-k=rob][data-v="1"]'); check('grade: con un motivo para bajar ya no se sube', await p.inner_text(S + '.fa-niv .on') == 'Muy baja' and 'aquí no cuentan' in await tx())
            elif l == 'ia':
                await p.click(S + '[data-k=fuga][data-v="1"]'); check('ia: con fuga de datos la AUC interna es optimista', 'optimista' in await tx())
                await rango(p, S + 'input[data-k=p1]', 5); check('ia: con otra prevalencia, mal calibrado', 'mal calibrado' in await tx())
            elif l == 'referencias':
                i0 = await p.evaluate("LABS.referencias.banco.findIndex(r=>r.autores.length===1)"); await p.select_option('#rf-i', str(i0))
                check('referencias: un autor en Vancouver y en APA', 'Straus SE. Individualizing' in await tx() and '(Straus, 2002)' in await tx())
                i1 = await p.evaluate("LABS.referencias.banco.findIndex(r=>r.autores.length>6)"); await p.select_option('#rf-i', str(i1)); check('referencias: más de seis autores, «et al»', ', et al. GRADE' in await tx())
            await cap(f'lab{i+1}_{l}'); await axe(p, l + ' (simulador)')
            await p.click(f'#reto-{l} [data-act=comprobado]'); await p.fill(f'#expl-{l}', EXPL[l]); await p.click(f'#reto-{l} [data-act=guardaExpl]')
            n = await p.locator(f'#exc-{l} .fa-chip.ok').count(); check(f'{l}: detecta los conceptos de una buena explicación', n >= 3, str(n)); await p.click(f'#reto-{l} [data-act=aPractica]')
            for k in range(6):
                tipo, sol = await p.evaluate(f"[lab('{l}').cur.reto.tipo, lab('{l}').cur.reto.ok]")
                if tipo == 'num': await p.fill(f'#num-{l}', str(sol).replace('.', ','))
                else: await p.click(f'#reto-{l} [data-r="{str(sol).lower()}"]')
                await p.click(f'#reto-{l} [data-act=responde]')
                if not await p.locator(f'#reto-{l} .fa-fb.ok').count(): check(f'{l}: reto {k} aceptado', False)
                if k < 5: await p.click(f'#reto-{l} [data-act=siguiente]')
            await axe(p, l + ' (práctica)')
        check('48 retos acertados y laboratorios completados', await p.evaluate('hechas().length') == 8)
        # mi lectura crítica (sin red)
        await p.evaluate('go(HLEC)'); await p.click('#lecBox summary'); await p.click('#lecFict'); check('lectura: el ensayo ficticio queda como referencia', 'HIERRO-PRE' in await p.input_value('#lc-cita'))
        await p.fill('#lc-esc', 'Hombre de 68 años con anemia ferropénica y hemoglobina de 10,2 g/dl que se operará de un cáncer de colon dentro de cuatro semanas. Tiene insuficiencia renal moderada y su cirujano duda entre hierro oral e intravenoso.')
        await p.fill('#lc-qe', 'En adultos con anemia que se operan de cáncer de colon, ¿el hierro intravenoso frente al oral reduce las transfusiones?'); await p.fill('#lc-qa', '¿Son los pacientes del ensayo parecidos a mi paciente con insuficiencia renal?')
        for n in range(1, 12): await p.click(f'#lecBox [data-rad="p{n}"][data-v="si"]'); await p.fill(f'#lc-j{n}', f'Paso {n}: el artículo lo describe con claridad en los métodos y en la tabla de resultados principales.')
        for k in ('titulo', 'abierta', 'intro', 'metodos', 'resultados', 'discusion'): await p.click(f'#lecBox [data-rad="c{k}"][data-v="parcial"]')
        ch = await p.inner_text('#lecChk'); check('lectura: siete comprobaciones de forma superadas', ch.count('✓') == 7 and '7 de 7' in ch, ch); await axe(p, 'lectura crítica'); await cap('lectura')
        await h.descarga('#lecWord', '/tmp/umh4391_lectura.docx'); x = zipfile.ZipFile('/tmp/umh4391_lectura.docx').read('word/document.xml').decode()
        check('lectura en Word: preguntas, 11 pasos en tablas y CONSORT', 'transfusiones' in x and 'Paso 11' in x and 'Ciencia abierta' in x and 'En parte' in x and x.count('<w:tbl>') == 4, str(x.count('<w:tbl>')))
        await p.evaluate('go(0)'); await p.evaluate('go(HLEC)'); check('lectura: se conserva al volver', 'transfusiones' in await p.input_value('#lc-qe') and await p.locator('#lecBox [data-rad="p5"][aria-pressed=true]').count() == 1)
        # mis referencias (sin red)
        await p.evaluate('go(HREF)'); await p.fill('#refRis', RIS); await p.click('#refImp')
        lis = p.locator('#refBox .fa-mrefs li'); check('referencias: dos importadas del RIS, una marcada como incompleta', await lis.count() == 2 and await p.locator('#refBox .fa-falta').count() == 1 and 'Cook RJ, Sackett DL. The number needed to treat' in await lis.first.inner_text())
        await p.click('#refForm summary'); await p.fill('#rf-autores', 'Hanley JA\nMcNeil BJ'); await p.fill('#rf-titulo', 'The meaning and use of the area under a receiver operating characteristic (ROC) curve'); await p.fill('#rf-revista', 'Radiology'); await p.fill('#rf-anio', '1982'); await p.fill('#rf-vol', '143'); await p.fill('#rf-num', '1'); await p.fill('#rf-pi', '29'); await p.fill('#rf-pf', '36'); await p.click('#refAdd')
        check('referencias: añadida a mano y numerada en Vancouver', await lis.count() == 3 and 'Hanley JA, McNeil BJ. The meaning' in await lis.nth(2).inner_text() and '143(1):29-36' in await lis.nth(2).inner_text())
        await p.click('#refBox [data-k=estilo][data-v=a]'); t0 = await lis.first.inner_text(); check('referencias: en APA, por orden alfabético', t0.startswith('Alonso, P.') and 'Cook, R. J., & Sackett, D. L. (1995)' in await lis.nth(1).inner_text(), t0)
        await axe(p, 'referencias'); await cap('referencias')
        await h.descarga('#refWord', '/tmp/umh4391_refs.docx'); x = zipfile.ZipFile('/tmp/umh4391_refs.docx').read('word/document.xml').decode(); check('referencias en Word', 'Hanley, J. A., &amp; McNeil, B. J. (1982)' in x or 'Hanley, J. A., & McNeil, B. J. (1982)' in x, x[:200])
        for n, i in (('ruta', 1), ('progreso', 2), ('profesorado', 'HPROF')): await p.evaluate(f'go({i})'); await cap(n); await axe(p, n)
        await h.ctx.set_offline(False)
        # tutor: la IA intenta revelar la respuesta
        await p.evaluate("localStorage.setItem('ia_openai_key','sk-test');localStorage.setItem(APP+'_prov','openai');const L0=lab('validez');L0.cur={reto:nuevoReto('validez','dominio',77),motivo:'nueva',shown:Date.now(),pistas:0,resp:null,res:null};go(hubDe('validez'))")
        FUGA = 'La respuesta es ' + await p.evaluate("okTxt(lab('validez').cur.reto)") + '.'
        await p.fill('#tin-validez', 'No sé, mi correo es ana@umh.es'); await p.click('#tutor-validez [data-tut=envia]'); await p.wait_for_selector('#mEnvio.on'); await p.check('#envioOk'); await p.click('#envioSi'); await h.esp("S.tutor.validez&&S.tutor.validez.msgs.length===2")
        await p.wait_for_selector('#tmsgs-validez .fa-msg.a'); tx = await p.inner_text('#tmsgs-validez'); check('el código quita la frase que revela la respuesta', 'La respuesta es' not in tx and 'dominio' in tx, tx); check('el correo sale enmascarado', 'ana@umh.es' not in h.seen[-1]['user']); check('el tutor no escribe la lectura crítica evaluable', 'tareas evaluables' in h.seen[-1]['system'] and 'umh4391' in h.seen[-1]['system'])
        # idiomas: todas las pantallas
        for l in ('en', 'pt', 'es'):
            await h.idioma(l); mal = []; hl, hr = await p.evaluate('[HLEC, HREF]')
            for i in range(await p.evaluate('HPROF') + 1):
                await p.evaluate(f'go({i})'); tx = await p.evaluate("document.querySelector('.screen.on').innerText")
                if 'undefined' in tx or '[object' in tx or 'NaN' in tx: mal.append(i)
                malas = {'en': (' paciente', 'Laboratorio', 'Siguiente', ' los ', ' una ', 'Ensayo', 'ensayo'), 'pt': (' los ', ' una ', 'Siguiente', 'ción ', 'Ensayo ', 'paciente')}.get(l, ())
                w = [x for x in malas if x in tx.replace('Asunción', '')]
                if w and i not in (2, hl, hr): mal.append((i, w))
            check(f'todas las pantallas en {l}', not mal, str(mal)); f = await h.faltan_traducciones(); check(f'sin huecos de traducción ({l})', f == [], str(f))
        await h.idioma('en'); await p.evaluate("go(hubDe('aplicar'))"); await cap('en_aplicar'); await h.idioma('es')
        await p.set_viewport_size({'width': 375, 'height': 800}); mal = []
        for i in range(await p.evaluate('HPROF') + 1):
            await p.evaluate(f'go({i})'); await p.wait_for_timeout(80); w = await p.evaluate('document.documentElement.scrollWidth')
            if w > 376: mal.append((i, w))
            await cap(f'movil_{i}')
        check('sin desborde en móvil (375 px)', not mal, str(mal))
        await p.evaluate("S.labs={};guarda();go(0)"); await p.click('#btnEjemplo'); await p.wait_for_timeout(500); check('ejemplo de demostración', await p.evaluate('MODO_DEMO') and await p.evaluate('hechas().length') >= 1); await cap('movil_demo')
        check('sin errores de página', not h.errors, str(h.errors[:5]))
        cdp = await h.ctx.new_cdp_session(p); await cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4}); await p.reload(); t = await p.evaluate("performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd"); check(f'gama baja (CPU ×4): lista en {t/1000:.1f} s', t < 3000)
    print('TODO CORRECTO' if ok else 'HAY FALLOS'); sys.exit(0 if ok else 1)
asyncio.run(main())
