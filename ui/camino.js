// ui/camino.js — el Camino del Herrero: la línea que une todo el juego. Ocho capítulos, uno por etapa de forja.
// Región → materiales (qué monstruo los da) → conjunto de 8 piezas → jefe → trofeo (alas, colas, mascotas) → aura.
// Aquí también viven: el aviso de botín en pantalla, el «ya puedes forjar…» y las apariencias que se ganan jugando.
const CAMINO = (() => {
  const F = FORJA, nf = n => Math.round(n).toLocaleString('es'), kills = k => (S.kills || {})[k] || 0;
  // m: mapas · j: jefe [monstruo, veces, verbo] · t: trofeo [categoría, clave] · x: segundo trofeo · a: aura · l: lema
  const CAP = [
    { n: 'El Aprendiz', m: ['pradera'], arte: 1, j: ['lunar', 1, 'Atrapa al'], t: ['espalda', 'mariposa'], a: 'sakura', l: 'Todo gran herrero empezó con una hoja y un martillo prestado.' },
    { n: 'El Centinela', m: ['bosque'], arte: 2, j: ['alfa', 1, 'Vence a'], t: ['cola', 'kitsune9'], a: 'viento', l: 'En la niebla del bosque, el hierro aprende a no temblar.' },
    { n: 'El Caballero Óseo', m: ['cripta'], arte: 5, j: ['varkh', 1, 'Vence a'], t: ['cabeza', 'corona'], a: 'sangre', l: 'Los reyes caen. Sus huesos, bien templados, no.' },
    { n: 'El Sol Errante', m: ['dunas', 'gruta'], arte: 3, j: ['zahrek', 1, 'Vence a'], t: ['espalda', 'cuarzo'], a: 'sagrada', l: 'La arena guarda la luz de mil mediodías.' },
    { n: 'La Marea Profunda', m: ['pantano', 'templo'], arte: 2, j: ['thalass', 1, 'Vence a'], t: ['mascota', 'hada'], a: 'abisal', l: 'Bajo la presión del abismo, sólo lo verdadero resiste.' },
    { n: 'El Herrero Legendario', m: ['picos', 'fortaleza'], arte: 8, j: ['lyra_hielo', 1, 'Vence a'], t: ['espalda', 'angel'], a: 'escarcha', l: 'Hierro de las cumbres, runas vivas y un nombre que ya se recuerda.' },
    { n: 'El Soberano Umbrío', m: ['ceniza'], arte: 4, j: ['golem_magma', 25, 'Derriba a'], t: ['espalda', 'demonio'], x: ['full', 'soberano'], a: 'sombra', l: 'Las sombras no te siguen: te obedecen.' },
    { n: 'El Dragón Estelar', m: ['forja'], arte: 4, j: ['dragon', 1, 'Vence a'], t: ['espalda', 'dragon_alas'], x: ['mascota', 'dragoncito'], a: 'draconica', l: 'Donde nacen las estrellas hay un yunque que lleva tu nombre.' },
    { n: 'El Rey Ahogado', m: ['marisma', 'catacumbas'], arte: 5, j: ['rey_ahogado', 1, 'Vence a'], t: ['mascota', 'medusa'], a: 'marea', l: 'Bajo el agua negra, una corona sigue esperando a quien la merezca.' },
  ];
  for (const x of window.ETAPAS_X || []) if (MAPAS[x.cap.m[0]]) CAP.push(x.cap);
  const dato = (c, k) => (c === 'full' ? TRAJE_FULL : c === 'aura' ? AURAS : TRAJES[c].items)[k] || { n: k };
  // S.cam[etapa][ranura] = refinado más alto que tuvo esa pieza, más 1 (lo anota forja.js)
  const tuve = (t, s) => ((S.cam || {})[t] || {})[s] || 0, juntas = t => F.SLOT_K.filter(s => tuve(t, s)).length, altas = t => F.SLOT_K.filter(s => tuve(t, s) >= 8).length;
  const pasoJefe = t => { const [k, n] = CAP[t].j; return [Math.min(n, kills(k)), n] };
  const etapaNv = () => { let a = 0; F.ETAPAS.forEach((e, i) => { if (S.L >= e.lv) a = i }); return a };
  const capAct = () => { const c = etapaNv(); for (let i = 0; i < c; i++) if (juntas(i) < 8 && !F.SLOT_K.some(s => S.eq[s] && S.eq[s].t > i)) return i; return c };
  // de dónde sale cada material: primero los monstruos del capítulo, después el más fácil
  const FU = {}; for (const k in MOBS) for (const [m, p] of MOBS[k].drops || []) if (MOB_MAPA[k]) (FU[m] = FU[m] || []).push([k, Math.min(1, p * 1.5)]);
  function fuente(m, t) { const L = FU[m]; if (!L) return null; const ma = t != null ? CAP[t].m : []; return L.slice().sort((a, b) => (ma.includes(MOB_MAPA[b[0]]) - ma.includes(MOB_MAPA[a[0]])) || (!!MOBS[a[0]].boss - !!MOBS[b[0]].boss) || MOBS[a[0]].lv - MOBS[b[0]].lv || b[1] - a[1])[0] }
  const donde = (m, t) => { const f = fuente(m, t); return f ? MOBS[f[0]].n + ', ' + MAPAS[MOB_MAPA[f[0]]].n : m === 'temple' || m === 'polvo' ? 'Cualquier monstruo, o el Mercader Pim' : '' };

  // ---------------- lo que se gana: trofeos y auras de capítulo + apariencias sueltas ----------------
  const META = {}, pon = (c, k, d, f) => { const it = dato(c, k); it.d = d; if (c !== 'aura' && it.src !== 'tienda') it.src = 'logro'; META[c === 'aura' ? k : c + ':' + k] = f };
  CAP.forEach((C, t) => {
    const E = F.ETAPAS[t], [mk, n, v] = C.j, jf = v + ' ' + MOBS[mk].n + (n > 1 ? ' ×' + n : ''), d = 'Camino, capítulo ' + F.ROM[t] + ': junta las 8 piezas ' + E.set + '. ' + jf + '.';
    const f = () => [['Piezas ' + E.set, juntas(t), 8], [jf, ...pasoJefe(t)]]; pon(C.t[0], C.t[1], d, f); if (C.x) pon(C.x[0], C.x[1], d, f);
    pon('aura', C.a, 'Camino, capítulo ' + F.ROM[t] + ': refina a +7 las 8 piezas ' + E.set + '.', () => [['Piezas a +7', altas(t), 8]]); AURAS[C.a].src = 'logro';
  });
  const K = (...L) => L.reduce((s, k) => s + kills(k), 0), MA = Object.keys(MAPAS).filter(m => !MAPAS[m].estacion && !MAPAS[m].asalto && m !== 'aguja');
  [
    ['cabeza', 'conejo', 'Atrapa 5 Conejos Lunares en las Praderas.', () => [['Conejos Lunares', K('lunar'), 5]]],
    ['cara', 'kitsune', 'Atrapa 15 Conejos Lunares en las Praderas. Se lleva de lado, con borla roja.', () => [['Conejos Lunares', K('lunar'), 15]]],
    ['full', 'kimono', 'Atrapa 30 Conejos Lunares. Kimono azul noche con estrellas y lazo a la espalda.', () => [['Conejos Lunares', K('lunar'), 30]]],
    ['cabeza', 'bruja', 'Escribe 10 encantamientos con Selene. La punta se dobla y se mece.', () => [['Encantamientos', HAZ.datos().enc || 0, 10]]],
    ['full', 'grimorio', 'Escribe 50 encantamientos con Selene. Uniforme negro con capa corta y libro al cinto.', () => [['Encantamientos', HAZ.datos().enc || 0, 50]]],
    ['cabeza', 'laurel', 'Derrota 1.000 monstruos.', () => [['Monstruos', Object.values(S.kills || {}).reduce((a, b) => a + b, 0), 1000]]],
    ['cabeza', 'halo', 'Libera 300 no-muertos. Gira despacio sobre tu cabeza.', () => [['No-muertos', K(...Object.keys(MOBS).filter(k => MOBS[k].undead)), 300]]],
    ['cabeza', 'diadema', 'Vence 3 veces a Lyra, Reina de Cristal. El cristal central destella.', () => [['Lyra vencida', K('lyra'), 3]]],
    ['full', 'duelista', 'Vence 3 veces a Ysolde, Reina del Invierno. Abrigo blanco de duelo con ribete rojo.', () => [['Ysolde vencida', K('lyra_hielo'), 3]]],
    ['full', 'forja', 'Forja 10 piezas Legendarias. Placas de hierro negro con grietas de metal fundido que laten.', () => [['Legendarias forjadas', HAZ.datos().leg, 10]]],
    ['cara', 'antifaz', 'Derrota 100 monstruos en las Dunas de Sal-Ámbar.', () => [['Monstruos de las dunas', K('escaram', 'golem', 'escorpion', 'serpiente', 'zahrek'), 100]]],
    ['boca', 'pez', 'Derrota 100 criaturas del Templo Sumergido. El pez se mueve un poco, por orgullo.', () => [['Criaturas del templo', K('marea', 'medusa', 'triton', 'cangrejo', 'thalass'), 100]]],
    ['boca', 'pipa', 'Visita todos los mapas del mundo. Echa humo tranquilo.', () => [['Mapas visitados', MA.filter(m => S.seen && S.seen[m]).length, MA.length]]],
    ['mascota', 'fantasmin', 'Libera 40 espectros. Brilla tenue y flota a tu lado.', () => [['Espectros', K('espectro', 'espectro_nieve'), 40]]],
    ['cola', 'dragon', 'Despierta una clase oculta.', () => [['Clase oculta', ADV[S.cls] && ADV[S.cls].hidden ? 1 : 0, 1]]],
  ].forEach(a => pon(...a));
  const avance = k => META[k] ? META[k]().map(([n, a, b]) => [n, Math.min(a, b), b]) : null, listo = k => avance(k).every(([, a, b]) => a >= b), tengo = k => S.own[k.includes(':') ? k : 'aura:' + k];
  const libre = () => !window.REVISOR && !document.body.matches('.cumbre-on,.escena-on') && !document.querySelector('#regreso,#asc') && !document.body.dataset.prog && S && S.eq && G.started && !G.cine && !F.ui.busy && !G.me.dead && $i('win').hidden && $i('dlg').hidden && !on && !document.body.classList.contains('heroe-on') && !document.body.classList.contains('llega') && !G.mobs.some(m => !m.dead && m.aggro && dist(m, G.me) < 12);
  function revisar() {
    if (!libre()) return; S.own = S.own || {};
    for (let t = 0; t < CAP.length; t++) {
      const C = CAP[t], tk = C.t.join(':');
      if (!tengo(tk) && listo(tk)) {
        S.own[tk] = 1; const D = [C.t]; if (C.x) { S.own[C.x.join(':')] = 1; D.push(C.x) } ponAp(S.o, C.t[0], C.t[1]); dressMe(); save();
        log('[Mundo] ' + S.name + ' completó el capítulo ' + F.ROM[t] + ' del Camino.', 'wd');
        return ASCENSO.escena({ c: F.ETAPAS[t].c, k: 'Capítulo ' + F.ROM[t] + ' completado', h2: C.n, l: C.l.replace(/\.$/, ''), filas: D.map(([c, k]) => ['Trofeo', icoT(c), dato(c, k).n, 'Ganado, no comprado.', apI(c, k)]), nota: 'Ya llevas puesto: ' + dato(...C.t).n + '. Lo cambias en Equipo · Apariencia.', D: 6.2 });
      }
      if (!tengo(C.a) && listo(C.a)) {
        S.own['aura:' + C.a] = 1; S.o.aura = C.a; dressMe(); save(); const A = AURAS[C.a]; log('[Mundo] ' + S.name + ' ganó el aura ' + A.n + '.', 'wd');
        return ASCENSO.escena({ c: A.c, k: 'Aura de capítulo', h2: A.n, l: 'Ocho piezas, un solo latido', filas: [['Aura', 'halo', A.n, 'Conjunto ' + F.ETAPAS[t].set + ' completo a +7.']], nota: 'Ya la llevas puesta. Se cambia en Equipo · Apariencia.', D: 6.2 });
      }
    }
    for (const k in META) if (k.includes(':') && !tengo(k) && listo(k)) { S.own[k] = 1; const n = dato(...k.split(':')).n; toast('Ganaste: ' + n); log('Nueva apariencia ganada: ' + n + '. Pruébatela en Equipo · Apariencia.', 'sys'); save() }
    // al alcanzar el nivel de una etapa se abre su capítulo, con su presentación (el primero, al cobrar la primera misión)
    const a = etapaNv(); if ((S.capV == null ? -1 : S.capV) < a && (S.q > 0 || a > 0)) {
      S.capV = a; save(); updQuest(); const C = CAP[a], E = F.ETAPAS[a];
      ASCENSO.escena({ c: E.c, k: 'Capítulo ' + F.ROM[a], h2: C.n, l: C.l.replace(/\.$/, ''), filas: [['Conjunto', F.icono(F.nuevo('cuerpo', a, 0)), 'Ocho piezas ' + E.set, 'Materiales de ' + C.m.map(m => MAPAS[m].n).join(' y ') + '.'],
        ['Trofeo', icoT(C.t[0]), dato(...C.t).n, C.j[2] + ' ' + MOBS[C.j[0]].n + ' con el conjunto reunido.', apI(...C.t)], ['Aura', 'halo', AURAS[C.a].n, 'Las ocho piezas a +7.']], nota: 'Toca el Camino, bajo tu misión, para ver qué te falta.', D: 5.6 });
    }
  }
  const apI = (c, k) => `ui/ico/ap/${c}_${k}.webp`;
  const icoT = c => ({ espalda: 'alas', cabeza: 'yelmo', cola: 'espiritu', mascota: 'garra', full: 'tunica' })[c] || 'estrella';
  const _av = HAZ.avance; HAZ.avance = k => avance(k) || _av(k); setInterval(() => { try { revisar() } catch (e) { console.warn('camino', e) } }, 3000);

  // ---------------- fila bajo la misión: qué pieza te conviene y cuánto falta ----------------
  let meta = null;
  const falta = R => Object.entries(R.m).map(([k, n]) => [k, Math.max(0, n - F.has(k)), n]);
  // la pieza que persigues: la que elegiste en la pantalla o, si no, la que está más cerca de salir
  function objetivo() {
    if (S.cmeta && !tuve(S.cmeta.t, S.cmeta.s)) return S.cmeta; const t = capAct(); let b = null, bv = 99;
    for (const s of F.SLOT_K) { if (tuve(t, s) || S.eq[s] && S.eq[s].t > t) continue; const v = falta(F.receta(s, t)).reduce((a, [, f, n]) => a + f / n, 0) - (s === 'arma' ? .3 : 0); if (v < bv) { bv = v; b = s } }
    return b ? { s: b, t } : null;
  }
  function fila() {
    if (!S || !S.eq) return ''; meta = objetivo(); const c = capAct();
    if (!meta) return `<button class="qr" data-q="cam" style="--c:${F.ETAPAS[c].c}"><span><b>Camino ${F.ROM[c]}</b><small>Conjunto completo <em>✔</em></small></span>${linea('ver')}</button>`;
    const R = F.receta(meta.s, meta.t), L = falta(R).filter(x => x[1]), ok = F.puede(R), tx = ok ? '<em>¡Lista para forjar!</em>' : S.L < F.ETAPAS[meta.t].lv ? 'Desde nivel ' + F.ETAPAS[meta.t].lv : L.length ? L.slice(0, 2).map(([k, f, n]) => `${F.orb(k)}<em>${n - f}/${n}</em>`).join(' ') : S.z < R.z ? 'Junta ' + nf(R.z) + ' zeny' : 'Falta la pieza anterior';
    return `<button class="qr${G.caza ? ' on' : ''}${ok ? ' ok' : ''}" data-q="cam" style="--c:${F.ETAPAS[meta.t].c}" title="Tu próxima pieza del Camino"><span><b>${esc(F.nombre(F.nuevo(meta.s, meta.t, 0)))}</b><small>${tx}</small></span>${linea(G.caza ? 'alto' : 'ver')}</button>`;
  }
  function toca() { if (G.caza) return setQAuto(false); if (meta && F.puede(F.receta(meta.s, meta.t))) return aForja(meta.s, meta.t); abrir() }
  // al completar un material sigue solo con el próximo de la misma pieza (sin ir a buscar jefes)
  function sigue() { const o = objetivo(); if (!o) return false; const x = falta(F.receta(o.s, o.t)).find(([k, f]) => { const q = f && fuente(k, o.t); return q && !MOBS[q[0]].boss }); if (!x) return false; irPor(fuente(x[0], o.t)[0], x[0], x[2]); return true }
  function aForja(s, t) { cerrar(); SALON.st.ab = 1; SALON.st.s = s; SALON.st.t = t; SALON.abrir('forja') }

  // ---------------- pantalla ----------------
  let H = null, on = false, cap = 0, sel = 'arma';
  function abrir(t) {
    if (!S || !G.started) return; if (!S.eq) F.init(); try { $i('win').hidden = true; closeDlg(); cajon(false) } catch (e) { } crear();
    cap = typeof t === 'number' ? t : capAct(); const o = objetivo(); sel = o && o.t === cap ? o.s : 'arma'; on = true; H.hidden = false; document.body.classList.add('camino-on'); pintar(true);
  }
  function cerrar() { if (!on) return; on = false; H.hidden = true; document.body.classList.remove('camino-on'); updQuest() }
  function crear() {
    if (H) return; H = document.createElement('div'); H.id = 'camino'; H.hidden = true; document.body.appendChild(H); H.addEventListener('click', clic);
    addEventListener('keydown', e => { if (!on) return; e.stopImmediatePropagation(); if (e.key === 'Escape') cerrar() }, true);
  }
  const medalla = (ok, ic, t, d, p, n) => `<div class="cm-me${ok ? ' ok' : ''}"><span class="cm-mi">${ic.includes(':') ? `<img src="ui/ico/ap/${ic.replace(':', '_')}.webp?v=${window.ICV}" alt="">` : F.ico(ic, '#fff')}</span><span><b>${t}</b><small>${d}</small>${ok ? '' : `<i style="--p:${p / n * 100}%"></i>`}</span><em>${ok ? '✔' : p + '/' + n}</em></div>`;
  const req = (ic, nm, d, h, q, bt) => `<div class="cm-rq${h >= q ? ' ok' : ''}"><span class="cm-ri">${ic}</span><span class="cm-rn"><b>${nm}</b>${d ? `<small>${d}</small>` : ''}</span><em>${nf(h)}/${nf(q)}</em>${bt && h < q ? bt : '<i></i>'}</div>`;
  function pintar(entra) {
    const C = CAP[cap], E = F.ETAPAS[cap], n = juntas(cap), [a, b] = pasoJefe(cap), T7 = altas(cap), R = F.receta(sel, cap), it = F.nuevo(sel, cap, 0), pv = R.prev != null ? F.previo(sel, R.prev) : null, lk = S.L < E.lv, ya = tuve(cap, sel), pn = R.prev != null && (pv ? pv.it : F.nuevo(sel, R.prev, 0)), ok = F.puede(R);
    const v0 = H.querySelector('.cm-der'), y = v0 && !entra ? v0.scrollTop : 0, r0 = H.querySelector('.cm-ru'), rx = r0 ? r0.scrollLeft : 0;
    H.innerHTML = `<div class="cm-f" style="background-image:url(arte/mapa_${C.m[C.m.length - 1]}.jpg?v=${CARGA_V})"></div>
      <div class="cm-top"><b class="cm-t">Camino del Herrero</b><span class="cm-z">${F.ico('moneda', '#ffd34a')}${nf(S.z)}</span><button class="cm-x" data-a="x" aria-label="Cerrar">×</button></div>
      <div class="cm-ru">${CAP.map((c, i) => { const e = F.ETAPAS[i], [p, q] = pasoJefe(i), fin = juntas(i) === 8 && p >= q; return `<button class="${i === cap ? 'on' : ''}${S.L < e.lv ? ' lk' : ''}${fin ? ' fin' : ''}" data-a="cap" data-v="${i}" style="--tc:${e.c};--p:${juntas(i) / 8 * 360}deg"><i><u>${F.ROM[i]}</u></i><span>${e.n}</span></button>` }).join('')}</div>
      <div class="cm-cu${entra ? ' entra' : ''}" style="--tc:${E.c}">
        <section class="cm-izq"><small>Capítulo ${F.ROM[cap]}${lk ? ', desde nivel ' + E.lv : ''}</small><h2>${C.n}</h2><p>${C.m.map(m => MAPAS[m].n + (MAPAS[m].lv ? ' (nivel ' + MAPAS[m].lv + ')' : '')).join(' y ')}</p>
          ${medalla(n === 8, 'armadura', 'Ocho piezas', 'Bonos con 3, 5 y 8 puestas', n, 8)}
          ${medalla(n === 8 && a >= b, C.t.join(':'), dato(...C.t).n, C.j[2] + ' ' + MOBS[C.j[0]].n.split(',')[0], a, b)}
          ${medalla(T7 === 8, 'halo', AURAS[C.a].n, 'Aura: las ocho a +7', T7, 8)}</section>
        <section class="cm-cen"><div class="cm-pz">${F.SLOT_K.map(s => { const p = F.nuevo(s, cap, 0), t1 = tuve(cap, s), o1 = !t1 && F.puede(F.receta(s, cap)); return `<button class="${s === sel ? 'on' : ''}${t1 ? ' ya' : ''}${o1 ? ' ok' : ''}" data-a="s" data-v="${s}" aria-label="${esc(F.nombre(p))}">${F.ico(F.icono(p), '#fff')}${t1 ? '<b>✔</b>' : ''}<small>${F.SLOT_N[s]}</small></button>` }).join('')}</div></section>
        <section class="cm-d"><div class="cm-der"><h3>${esc(F.nombre(it))}</h3><p class="cm-st">${Object.entries(F.base(it)).map(([k, v]) => F.NOMK(k) + ' <b>' + F.fmtK(k, v) + '</b>').join(' ')}</p>
          ${pn ? req(F.ico(F.icono(pn), '#fff'), esc(F.nombre(pn)), 'Se funde en la nueva', pv ? 1 : 0, 1, `<button class="cm-ir" data-a="cap1" data-v="${R.prev}">Ver</button>`) : ''}
          ${Object.entries(R.m).map(([k, q]) => req(F.orb(k), F.matN(k), donde(k, cap), F.has(k), q, `<button class="cm-ir" data-a="ir" data-v="${k}" data-n="${q}">Ir</button>`)).join('')}
          ${req(F.ico('moneda', '#ffd34a'), 'Zeny', '', S.z, R.z)}</div>
          <button class="cm-go${ok ? '' : ' no'}" data-a="${ok ? 'forja' : 'sigue'}">${lk ? 'Se abre en nivel ' + E.lv : ok ? (ya ? 'Forjar otra' : 'Forjar ahora') : 'Buscar lo que falta'}</button></section></div>`;
    H.querySelector('.cm-der').scrollTop = y; const ru = H.querySelector('.cm-ru'), b1 = ru.querySelector('.on'); ru.scrollLeft = entra ? b1.offsetLeft - ru.clientWidth / 2 + b1.offsetWidth / 2 : rx;
  }
  function clic(e) {
    const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, v = b.dataset.v;
    if (a === 'x') return cerrar(); if (a === 'cap' || a === 'cap1') { cap = +v; return pintar(true) } if (a === 's') { sel = v; return pintar() } if (a === 'forja') return aForja(sel, cap);
    const ir = (k, n) => { const f = fuente(k, cap); S.cmeta = { s: sel, t: cap }; cerrar(); if (f) irPor(f[0], k, n); else goTo(npcPos('pim')) };
    if (a === 'ir') return ir(v, +b.dataset.n);
    if (a === 'sigue') {
      if (S.L < F.ETAPAS[cap].lv) return toast('Se abre en nivel ' + F.ETAPAS[cap].lv + '.'); const R = F.receta(sel, cap), x = falta(R).filter(q => q[1]).sort((p, q) => !!fuente(q[0], cap) - !!fuente(p[0], cap))[0];
      if (x) return ir(x[0], x[2]); if (R.prev != null && !F.previo(sel, R.prev)) { cap = R.prev; toast('Primero forja la pieza anterior.'); return pintar(true) } toast('Te falta zeny: vende en el Bazar lo que no uses.');
    }
  }

  // ---------------- botín en pantalla ----------------
  let caja = null;
  function chip(ic, n, d, c, it) {   // it: pieza épica o legendaria, su aviso queda más rato y se puede compartir
    if (!caja) { caja = document.createElement('div'); caja.id = 'botin'; document.body.appendChild(caja) }
    if (it) { const v = caja.querySelector('.bt-c'), p = x => (x.x ? 9 : x.q); if (v && p(v.it) > p(it)) it = null; else if (v) v.remove() }   // un solo botón a la vez: el de la mejor pieza
    const e = document.createElement('div'); e.className = 'bt'; if (c) e.style.setProperty('--c', c); e.innerHTML = `${ic}<span><b>${n}</b><small>${d}</small></span>${it ? '<button class="bt-c">Compartir</button>' : ''}`; if (it) e.querySelector('button').it = it, e.querySelector('button').onclick = () => { e.remove(); COMPARTIR.abrir(it) }; caja.appendChild(e);
    while (caja.children.length > (innerHeight < 500 ? 2 : 3)) (caja.querySelector('.bt:not(:has(.bt-c))') || caja.firstChild).remove(); const q = it ? 9000 : 2300; setTimeout(() => e.classList.add('va'), q); setTimeout(() => e.remove(), q + 400);
  }
  const _k = killMob; killMob = function (m) {
    const a = Object.assign({}, S.mats), inv = new Set(S.inv), o = S.eq && objetivo(), R = o && F.receta(o.s, o.t), antes = R && F.puede(R), r = _k.apply(this, arguments);
    try {
      for (const k in S.mats) if (S.mats[k] > (a[k] || 0)) { const q = R && R.m[k]; chip(F.orb(k), F.matN(k), q ? F.has(k) + '/' + q + (F.has(k) >= q ? ' ✔' : '') : 'Tienes ' + nf(F.has(k)), q ? F.ETAPAS[o.t].c : '') }
      for (const it of S.inv || []) if (!inv.has(it)) chip(F.ico(F.icono(it), '#fff'), esc(F.nombre(it)), RAR[it.q].n, RAR[it.q].c, COMPARTIR.vale(it) ? it : null);
      if (R && !antes && F.puede(R)) { const n = F.nombre(F.nuevo(o.s, o.t, 0)); toast('¡Ya puedes forjar ' + n + '!'); log('Tienes todo para forjar ' + n + '. Toca el Camino, bajo tu misión.', 'sys') } updQuest();
    } catch (e) { console.warn('botín', e) } return r;
  };
  return { abrir, cerrar, fila, toca, sigue, donde, fuente, CAP, revisar, avance, META, chip, get abierto() { return on } };
})();
