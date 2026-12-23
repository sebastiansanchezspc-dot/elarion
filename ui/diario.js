// ui/diario.js — Misiones, Bestiario, Títulos y Calendario sobre ESCENA: el monstruo o tu héroe en grande y un panel de casillas.
const DIARIO = (() => {
  const B = ESCENA.B, I = ESCENA.I, foto = ESCENA.foto, yo = x => FIGURA.heroe({ cls: S.cls, o: Object.assign(conAlas(Object.assign({}, S.o)), x) }), png = k => `<img src="ui/ico/${k}.png?v=${window.ICV}" alt="">`, casa = k => CUMBRE.casa(k), visto = k => S.kills && S.kills[k] || k === frz && k;
  const barra = p => `<i class="di-ba" style="--p:${Math.min(100, p * 100)}%"></i>`; let sq = null, sm = null, frz = null, el = 'todos';
  const corta = t => { const F = String(t).match(/[^.]+\.?/g) || [t]; return esc(F[F.length - 1].trim().length > 12 ? F[F.length - 1].trim() : t) };
  const mapa = k => { const m = casa(k); return m && MAPAS[m] ? m : 'pradera' };
  // ---------- misiones ----------
  function mis() {
    const N = QUESTS.length, cur = S.q; if (sq == null || sq >= N) sq = Math.min(cur, N - 1); const q = QUESTS[sq], tapa = sq > cur, act = sq === cur, o = MISIONES.objetivo(q, sq);
    const cel = QUESTS.map((x, i) => `<button class="di-c es-e${i === sq ? ' on' : ''}${i > cur ? ' nov' : ''}${i < cur ? ' ok' : ''}" style="--i:${i}" data-a="q" data-v="${i}" aria-label="Capítulo ${i + 1}"><i>${x.m ? `<img src="ui/ico/mob/${x.m}.webp?v=${CARA_VER}" alt="">` : I(x.k === 'craft' ? 'yunque' : 'estrella')}</i><b>${i + 1}</b></button>`).join('');
    return { fondo: foto(q.m ? mapa(q.m) : 'lumen'), cls: 'di', html: `<div class="di-iz${tapa ? ' tapa' : ''}"><div class="es-fi" data-fi="${q.m || 'yo'}"></div><div class="di-t"><small>Capítulo ${sq + 1} de ${N}</small><h2 class="es-h2">${tapa ? 'Por descubrir' : esc(q.t)}</h2><p class="es-tx">${tapa ? 'Se abre al terminar el capítulo ' + sq + '.' : corta(q.d)}</p>
        ${tapa ? '' : `<div class="di-ob">${barra(o.n / o.of)}<b>${o.hecha ? 'Listo' : o.n + ' de ' + o.of}</b></div>`}${act ? o.hecha ? B('auto', '', 'Cobrar con Ilsa') : B('auto', '', G.qauto ? 'Detener' : 'Ir ahora') : ''}</div></div>
      <aside class="di-p es-pn"><h3>Historia de Lumen<small>${Math.min(cur, N)} de ${N}</small></h3><div class="di-g" data-rueda>${cel}</div><div class="di-pr"><span>${I('estrella')}<b>${ESCENA.nf(q.xp * RATE)}</b><small>EXP</small></span><span>${I('moneda')}<b>${ESCENA.nf(q.g)}</b><small>Zeny</small></span>${q.pot ? `<span>${I('pocion')}<b>${q.pot}</b><small>Pociones</small></span>` : ''}</div></aside>` } }
  // ---------- bestiario ----------
  const todos = () => Object.keys(MOBS).filter(k => MOBS[k].est !== 'arena').sort((a, b) => MOBS[a].lv - MOBS[b].lv), FL = [['todos', 'Todos'], ['si', 'Vistos'], ['jefe', 'Jefes']];
  function best() {
    const K = todos(), L = K.filter(k => el === 'todos' || (el === 'si' ? visto(k) : MOBS[k].boss)); if (!sm || !MOBS[sm]) sm = K.filter(visto).pop() || K[0]; const d = MOBS[sm], v = visto(sm), x = mobX(sm), deb = debilA(x.e), id = casa(sm), c = CARDS[sm];
    const dr = (d.drops || []).slice(0, 4).map(([m]) => `<span class="di-dr" title="${esc((MATS[m] || { n: m }).n)}">${FORJA.orb(m)}</span>`).join('');
    return { fondo: foto(mapa(sm)), cls: 'di', html: `<div class="di-iz${v ? '' : ' tapa'}"><div class="es-fi" data-fi="${sm}"></div><div class="di-t"><small>Nivel ${d.lv}${d.boss ? ', jefe' : ''}${v ? ', cazados ' + (S.kills && S.kills[sm] || 0) : ''}</small><h2 class="es-h2">${v ? esc(d.n) : 'Sin descubrir'}</h2>
        ${v ? `<p class="es-tx">Vida ${ESCENA.nf(d.hp)}, ataque ${ESCENA.nf(d.atk)}. ${ELEM_N[x.e]}${deb.length ? ', débil a ' + deb.map(e => ELEM_N[e].toLowerCase()).join(' y ') : ''}.</p><div class="di-ds">${dr}${c ? `<em>Carta: ${esc(c.d.split(/[(:]/)[0].replace(/ de probabilidad/, '').trim())}</em>` : ''}</div>` : `<p class="es-tx">${id ? 'Vive en ' + esc(MAPAS[id].n) + '.' : 'Aparece en un evento.'} Véncelo para ver su ficha.</p>`}${id ? B('caza', sm, v ? 'Ir a cazarlo' : 'Ir a buscarlo') : ''}</div></div>
      <aside class="di-p es-pn"><h3>${FL.map(([k, n]) => `<button data-a="fil" data-v="${k}" class="${k === el ? 'on' : ''}">${n}</button>`).join('')}<small>${K.filter(visto).length} de ${K.length}</small></h3><div class="di-g" data-rueda>${L.map(k => `<button class="di-c${k === sm ? ' on' : ''}${visto(k) ? '' : ' nov'}${MOBS[k].boss ? ' je' : ''}" data-a="mob" data-v="${k}" aria-label="${visto(k) ? esc(MOBS[k].n) : 'Sin descubrir'}"><i><img loading="lazy" src="ui/ico/mob/${k}.webp?v=${CARA_VER}" alt=""></i><b>${MOBS[k].lv}</b></button>`).join('') || '<p>Todavía no hay ninguno aquí.</p>'}</div></aside>` } }
  // ---------- títulos ----------
  function tit() {
    const M = S.tit || (S.tit = { g: {}, on: '' }), T0 = TITULOS.L, O = [...T0].sort((a, b) => (M.g[b.k] ? 1 : 0) - (M.g[a.k] ? 1 : 0) || b.va() / b.meta() - a.va() / a.meta()), p = TITULOS.puesto();
    return { fondo: foto('ciudadela'), cls: 'di', html: `<div class="di-iz"><div class="es-fi" data-fi="yo"></div><div class="di-t"><small>${esc(S.name)}</small><h2 class="es-h2"${p ? ` style="color:${p.c}"` : ''}>${p ? esc(p.n) : 'Sin título'}</h2><p class="es-tx">Los títulos se ganan jugando y se ven bajo tu nombre.</p></div></div>
      <aside class="di-p es-pn"><h3>Títulos<small>${T0.filter(t => M.g[t.k]).length} de ${T0.length}</small></h3><div class="di-tt" data-rueda>${O.map(t => { const g = M.g[t.k], m = t.meta(), a = Math.min(t.va(), m), on = M.on === t.k; return `<button class="di-ti${g ? '' : ' no'}${on ? ' on' : ''}" style="--c:${t.c}" data-a="tit" data-v="${t.k}">${png(t.ic)}<b>${esc(t.n)}</b><small>${esc(t.d)}</small>${g ? `<em>${on ? 'Puesto' : 'Usar'}</em>` : barra(a / m) + `<em>${ESCENA.nf(a)} de ${ESCENA.nf(m)}</em>`}</button>` }).join('')}</div></aside>` } }
  const pan = ESCENA.nueva('diario', { tabs: [['mis', 'Misiones'], ['best', 'Bestiario'], ['tit', 'Títulos']], pinta: t => ({ mis, best, tit })[t](),
    tras(c) { const f = c.querySelector('[data-fi]'); if (f) FIGURA.pon(f, f.dataset.fi === 'yo' ? yo() : FIGURA.mob(f.dataset.fi)) },
    clic(a, v) {
      if (a === 'q') { sq = +v; return pan.pinta() } if (a === 'mob') { sm = v; return pan.pinta() } if (a === 'fil') { el = v; return pan.pinta() } if (a === 'auto') { const s = !G.qauto; pan.cerrar(); return setQAuto(s) }
      if (a === 'caza') { const id = casa(v), m = MAPAS[id].mobs.find(r => r[0] === v), p = m[2] || { x: MAPAS[id].spawn[0], z: MAPAS[id].spawn[1] }; pan.cerrar(); goTo({ map: id, x: p.x, z: p.z + (m[2] ? 9 : 0) }); return log('Caminando a ' + MAPAS[id].n + '…', 'sys') }
      if (a === 'tit') { const M = S.tit; if (!M.g[v]) return; M.on = M.on === v ? '' : v; save(); return pan.pinta() } } });
  fichaMob = k => { if (!MOBS[k] || MOBS[k].est === 'arena') return; frz = sm = k; el = 'todos'; pan.abrir('best'); requestAnimationFrame(() => { const q = document.querySelector('.di-c.on'), g = q && q.parentElement; if (g) g.scrollTop = Math.max(0, q.offsetTop - g.offsetTop - g.clientHeight / 2 + q.offsetHeight / 2) }) };
  bestiario = () => { sm = frz = null; el = 'todos'; pan.abrir('best') };
  const abrir = t => { if (t === 'mis' || !t) sq = null; if (t === 'best') sm = null; pan.abrir(t || 'mis') };
  return { abrir, cerrar: pan.cerrar, get on() { return pan.on } };
})();
