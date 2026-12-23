// cumbre.js — lo que se juega cuando el mundo ya no te queda grande: Despertar (maestría después del 120), cartas,
// jefe del mundo cada dos horas, asaltos semanales, la Aguja sin fin, mascotas que pelean y el canje de trofeos.
const CUMBRE = (() => {
  const F = FORJA, nf = n => Math.round(n).toLocaleString('es'), TOPE = NIVEL_MAX, sem = TORRE.sem;
  Object.assign(MATS, { laurel_campeon: { n: 'Laurel de Campeón', c: '#8fd06a' }, fragmento_corona: { n: 'Fragmento de la Corona Rota', c: '#f0c860' } });
  for (const k of ['laurel_campeon', 'fragmento_corona']) MATS[k].ico = 'mat/' + k;

  // ================= Despertar =================
  // La experiencia que sobra en el nivel 120 sube tu maestría; cada maestría da un punto. Los puntos se pueden devolver.
  const TAL = [
    ['Filo', '#e0633f', [['acero', 'Pulso de Acero', 'espada', 1, 'de daño'], ['certero', 'Ojo Certero', 'flecha', .5, 'de crítico'], ['veloz', 'Mano Veloz', 'daga', .6, 'de velocidad de ataque'], ['reyes', 'Cazador de Reyes', 'calavera', 1.5, 'de daño a jefes']]],
    ['Muro', '#3f7fd0', [['corazon', 'Corazón Ancho', 'mat/corazon', 1, 'de vida máxima'], ['piedra', 'Piel de Piedra', 'armadura', 1, 'de defensa'], ['aliento', 'Segundo Aliento', 'alma', 5, 'de recuperación fuera de pelea'], ['firme', 'Paso Firme', 'escudo', 1, 'menos de daño de jefes']]],
    ['Fortuna', '#b8862a', [['bolsa', 'Bolsa Honda', 'bolsa', 3, 'de zeny'], ['cartas', 'Buena Mano', 'libro', 5, 'de suerte con las cartas'], ['rastro', 'Buen Rastro', 'bota', 2, 'de sacar un material extra'], ['lazo', 'Lazo de Camada', 'garra', 5, 'de daño de tu mascota']]],
  ], TMAX = 10, talento = {}; TAL.forEach(R => R[2].forEach(t => talento[t[0]] = t));
  const mae = () => { const M = S.mae || (S.mae = { n: 0, xp: 0, t: {} }); if (S.L >= TOPE && !M.ya) { M.ya = 1; M.xp += Math.max(0, S.xp || 0) } return M },   // al llegar a 120 (o en una partida que ya estaba en 120) la EXP que sobraba pasa a la maestría, una sola vez
     pasoXp = n => Math.round(expNivel(TOPE) * (.5 + n * .015)), gast = () => Object.values(mae().t).reduce((a, b) => a + b, 0), ptos = () => mae().n - gast(), T_ = k => S && S.mae ? (S.mae.t[k] || 0) * talento[k][3] : 0;
  const MTOPE = TMAX * 12, barraXp = () => { const M = mae(); S.xp = M.n >= MTOPE ? 0 : Math.floor(M.xp / pasoXp(M.n) * expNivel(TOPE)) };
  const gx = gainXp; gainXp = function (x) {
    if (!S || S.L < TOPE) { const r = gx.apply(this, arguments); if (S && S.L >= TOPE) { mae(); subeMae() } return r } mae().xp += x * (1 + (CARTAS.suma().xp || 0) / 100); subeMae() };
  function subeMae() { const M = mae(), n0 = M.n; while (M.n < MTOPE && M.xp >= pasoXp(M.n)) { M.xp -= pasoXp(M.n); M.n++ } barraXp();
    if (M.n > n0) { heroFxEvent('heal', G.me.P, '#ffe08a'); toast('¡Maestría ' + M.n + '! Tienes ' + ptos() + (ptos() === 1 ? ' punto' : ' puntos') + ' de Despertar.'); log('[Mundo] ' + S.name + ' alcanzó la maestría ' + M.n + '.', 'wd'); save() } }
  const pb = PROG.bono; PROG.bono = function () { const b = pb.apply(this, arguments); if (!S || !S.mae) return b; b.crit += T_('certero') / 100; b.aspd /= 1 + T_('veloz') / 100; b.regen += T_('aliento') / 100; CARTAS.suerte = T_('cartas') / 100; return b };
  const st0 = stats; stats = function () { const m = st0.apply(this, arguments); if (!S || !S.mae) return m; m.atk = Math.round(m.atk * (1 + T_('acero') / 100)); m.hp = Math.round(m.hp * (1 + T_('corazon') / 100)); m.def = Math.round(m.def * (1 + T_('piedra') / 100)); return m };
  const dm = dmgMob; dmgMob = function (m, pct, crit) { return dm.call(this, m, m && m.d && m.d.boss ? pct * (1 + T_('reyes') / 100) : pct, crit) };
  const hm = hurtMe; hurtMe = function (d, from) { return hm.call(this, from && from.d.boss ? d * (1 - T_('firme') / 100) : d, from) };
  const uh = updHud; updHud = function () { const r = uh.apply(this, arguments); if (S && S.L >= TOPE && S.mae) { const M = S.mae, e = document.getElementById('plv'), x = 'Nivel ' + S.L + ' · Maestría ' + M.n + (M.n < MTOPE ? ' · ' + (M.xp / pasoXp(M.n) * 100).toFixed(1) + '%' : ''); if (e && e.textContent !== x) e.textContent = x } return r };

  // ================= jefe del mundo =================
  // Cada dos horas (0, 2, 4…) y durante 40 minutos un jefe despierta como Campeón en su propia guarida.
  const CICLO = 2 * 36e5, DURA = 40 * 6e4, loc = () => Date.now() - new Date().getTimezoneOffset() * 6e4, vent = () => Math.floor(loc() / CICLO), activo = () => loc() % CICLO < DURA, faltaMs = () => activo() ? DURA - loc() % CICLO : CICLO - loc() % CICLO;
  const casa = k => Object.keys(MAPAS).find(id => !MAPAS[id].asalto && !MAPAS[id].estacion && id !== 'aguja' && (MAPAS[id].mobs || []).some(r => r[0] === k));
  const JEFES = () => Object.keys(MOBS).filter(k => MOBS[k].boss && MOBGLB.has(k) && casa(k)).sort((a, b) => MOBS[a].lv - MOBS[b].lv);
  function campeon() { const v = vent() + (activo() ? 0 : 1); if (!S.camp || S.camp.v !== v) { let L = JEFES().filter(k => MOBS[k].lv <= S.L + 2 && MOBS[k].lv >= S.L - 35); if (!L.length) L = JEFES().slice(0, 2); S.camp = { v, k: L[(v * 7919) % L.length], ok: 0 } } return S.camp }
  function corona(m) { // lo vuelve campeón: más vida, más golpe y mejor botín
    if (m.mvp) return; m.mvp = campeon().v; const d0 = m.d0 = m.d, d = m.d = Object.assign({}, d0, { n: d0.n + ' · Campeón', hp: Math.round(d0.hp * 1.4), atk: Math.round(d0.atk * 1.15), xp: Math.round(d0.xp * 2), neq: (d0.neq || 1) + 1, minR: 2 }); m.hp = m.mhp = d.hp; m.name = d.n; if (m.tag) m.tag._h = null; m.dead = false; m.deadT = 0; m.o.visible = true; m.inner && (m.inner.scale.setScalar(1), m.inner.rotation.set(0, 0, 0), m.inner.position.set(0, 0, 0)); delete (S.boss || {})[m.k] }
  let avisado = -1;
  function ronda() { if (!S || !G.started || !G.me) return; const c = campeon();
    if (activo()) { if (avisado !== c.v && !c.ok) { avisado = c.v; log('[Evento] ' + MOBS[c.k].n + ' despertó como Campeón en ' + MAPAS[casa(c.k)].n + '.', 'ev'); if (!on && !document.body.classList.contains('heroe-on')) toast('Campeón: ' + MOBS[c.k].n) }
      if (!c.ok && !c.v0 && G.map === casa(c.k)) { const m = G.mobs.find(m => m.k === c.k); if (m && !m.mvp && !(m.aggro && !m.dead)) corona(m) } } }

  // ================= asaltos =================
  // Tres jefes seguidos en una mazmorra ya conocida, todos a nivel 120. El cofre grande sale una vez por semana en cada uno.
  const ASALTOS = [
    { id: 'trono', n: 'El Último Consejo', j: ['serafon', 'amenkar', 'elarion'], d: 'El Primer Rey llamó a sus dos generales a la sala. Nadie se sentó.' },
    { id: 'catedral', n: 'La Marea que Canta', j: ['rey_ahogado', 'bromgar', 'osmund'], d: 'Tres campanas bajo el agua. Cuando suena la tercera, el coro despierta.' },
    { id: 'bastion', n: 'Eclipse Total', j: ['umbrok', 'nehkara', 'vaelor'], d: 'El sol, la luna y quien se puso entre los dos.' },
  ], VIDA = [1.1, 1.4, 1.9], LUG = [30, -6, -56], NIV = 110;
  const semana = () => { const w = sem(); if (!S.asalto || S.asalto.w !== w) S.asalto = { w, h: {} }; return S.asalto };
  let enA = null, caidos = 0;
  function asaltar(i) {
    const A = ASALTOS[i], base = MAPAS[A.id], id = 'asalto_' + A.id; if (S.L < NIV) return toast('Los asaltos se abren en nivel ' + NIV + '.'); if (G.me.dead) return toast('Primero tienes que levantarte.');
    MAPAS[id] = Object.assign({}, base, { n: A.n, asalto: 1, foto: A.id, lv: '120', mobs: A.j.map((k, q) => [k, 1, { x: 0, z: LUG[q] }]), portales: [{ x: 0, z: 70, a: 'lumen', tx: 0, tz: 20, n: 'Abandonar el asalto' }] });
    cerrar(); $i('win').hidden = true; G.goal = null; G.qauto && setQAuto(false); enA = { i, id, listo: 0 }; caidos = 0; travel(id, base.spawn[0], base.spawn[1]);
  }
  function prepara() { const A = ASALTOS[enA.i]; for (const m of G.mobs) { const q = A.j.indexOf(m.k); if (q < 0 || m.asa) continue; m.asa = 1; m.dead = false; m.deadT = 0; m.o.visible = true; const r = BAL.mob(120, 'mazmorra', [VIDA[q], 1.05 + q * .1]), t = MOBS.elarion;
      m.d = Object.assign({}, m.d, { lv: 120, hp: r.hp, atk: r.atk, xp: Math.round(t.xp * (.35 + q * .25)), g: t.g.map(x => Math.round(x * .5)), respawn: 1e9, agg: 160, drops: [], neq: q === 2 ? 2 : 1 }); m.hp = m.mhp = m.d.hp; if (m.tag) m.tag._h = null } }
  function cofreAsalto() { const A = ASALTOS[enA.i], W = semana(), pri = !W.h[A.id]; W.h[A.id] = (W.h[A.id] || 0) + 1; S.asaltos = (S.asaltos || 0) + 1; const n = pri ? 6 : 1, P = []; S.mats.fragmento_corona = (S.mats.fragmento_corona || 0) + n;
    let rie = ''; if (pri) { rie = MONTURA.rienda(A.id) || ''; S.cris = (S.cris || 0) + 150; const it = F.nuevo(F.SLOT_K[Math.floor(Math.random() * 8)], etapaMia(), 3); S.inv.push(it); P.push(it) } save();
    const mapa = G.map; setTimeout(() => G.map === mapa && panelFin(`<b>${A.n}, superado</b><small>${pri ? 'Cofre de la semana: ' : ''}+${n} ${n > 1 ? 'Fragmentos' : 'Fragmento'} de la Corona Rota${pri ? ' · +150 cristales · ' + esc(F.nombre(P[0])) + ' (' + F.RAR_N(P[0].q) + ')' + (rie ? ' · ' + rie : '') : ' · el cofre grande vuelve el lunes'}</small>`, [['Volver a Lumen', () => travel('lumen')]]), 900) }
  function panelFin(h, bs) { quitaFin(); const d = document.createElement('div'); d.id = 'torreFin'; d.className = 'cumb'; d.innerHTML = h + '<div>' + bs.map((b, i) => `<button class="gbtn" data-i="${i}">${b[0]}</button>`).join('') + '</div>'; d.onclick = e => { const b = e.target.closest('[data-i]'); if (b) { quitaFin(); bs[+b.dataset.i][1]() } }; document.body.appendChild(d) }
  const quitaFin = () => { const d = document.querySelector('#torreFin.cumb'); if (d) d.remove() };
  const etapaMia = () => { let t = 0; F.ETAPAS.forEach((e, i) => { if (e.lv <= S.L) t = i }); return t };
  // el asalto se arma apenas carga el mapa, antes de que se vea
  const cmA = changeMap; changeMap = function (id) { const r = cmA.apply(this, arguments); try { if (enA && id === enA.id) prepara(); else if (enA) { delete MAPAS[enA.id]; enA = null; quitaFin() } } catch (e) { console.warn('asalto', e) } return r };

  // ================= mascotas que pelean =================
  // Sólo pelean las GANADAS jugando; las de la tienda son compañía.
  const MA = TRAJES.mascota.items, gana = k => k && k !== 'none' && MA[k] && MA[k].src === 'logro', masc = k => (S.masc || (S.masc = {}))[k] || (S.masc[k] = { x: 0 }), nvM = k => Math.min(30, 1 + Math.floor(Math.sqrt(masc(k).x / 10))), pctM = k => (35 + nvM(k) * 3) * (1 + T_('lazo') / 100);
  let mT = 0;
  function muerde() { const k = S.o.t_mascota, t = G.tgt, me = G.me; if (!gana(k) || !t || t.dead || me.dead || !(me.inCombat > 0 || t.hp < t.mhp) || dist(t, me) > 12 || G.t < mT) return; mT = G.t + 3.2;
    const p = new T.Group(); p.position.set(t.x, G.W.H(t.x, t.z), t.z); root.add(p); fxBurst(p, MA[k].c || '#ffe08a', { pos: [0, t.H * .5, 0], n: 12, up: 1.4, sp: 2.2 }); fx(root, p, .9, () => {}); const L = stats().atk * pctM(k) / 100 * rnd(.9, 1.1), d = Math.max(1, Math.round(L)); t.hp -= d; t.aggro = true; floatTxt(t.x, t.H + .2, t.z, d, 'res'); if (t.hp <= 0) killMob(t) }

  // ---------------- muertes: campeón, asalto, mascota y fortuna ----------------
  const km = killMob; killMob = function (m) { if (!m || m.dead) return; const z0 = S.z, r = km.apply(this, arguments);
    try { if (T_('bolsa')) S.z += Math.round((S.z - z0) * T_('bolsa') / 100); if (T_('rastro') && Math.random() * 100 < T_('rastro') && (m.d.drops || []).length) { const id = m.d.drops[0][0]; S.mats[id] = (S.mats[id] || 0) + 1 }
      const k = S.o.t_mascota; if (gana(k)) { const n = nvM(k); masc(k).x += m.d.boss ? 15 : 1; if (nvM(k) > n) toast(MA[k].n + ' subió a nivel ' + nvM(k)) }
      if (m.mvp) { const c = campeon(); if (c.v === m.mvp) c.ok = 1; S.camps = (S.camps || 0) + 1; const n = Math.round((2 + Math.floor(m.d.lv / 40)) * TEMA('laurel')); S.mats.laurel_campeon = (S.mats.laurel_campeon || 0) + n; m.mvp = 0; m.d = m.d0; m.mhp = m.d.hp; m.name = m.d.n; toast('¡Campeón vencido! +' + n + ' Laureles'); log('[Mundo] ' + S.name + ' venció al Campeón ' + MOBS[m.k].n + '.', 'wd'); save() }
      if (enA && m.asa && G.map === enA.id && ++caidos >= 3 && !enA.listo) { enA.listo = 1; cofreAsalto() } } catch (e) { console.warn('cumbre', e) } return r };
  setInterval(() => { try { if (!S || !G.started || document.hidden) return; muerde() } catch (e) { console.warn('mascota', e) } }, 400);
  setInterval(() => { try { ronda(); if (on && tab === 'jefes') reloj() } catch (e) { console.warn('ronda', e) } }, 1000);

  // ================= pantalla =================
  let selM = null, selO = 0, H = null, on = false, tab = 'desp', selC = null, selT = 'acero', filtro = 'todas';
  const TABS = [['desp', 'Despertar', 'sol'], ['cartas', 'Cartas', 'libro'], ['jefes', 'Jefes', 'calavera'], ['aguja', 'Aguja', 'circulo'], ['masc', 'Mascota', 'garra'], ['est', 'Estación', 'mat/hoja'], ['canje', 'Canje', 'cofre']], FONDO = { get est() { return ESTACION.ahora().id }, desp: 'corona', cartas: 'aeris', jefes: 'trono', aguja: 'observatorio', masc: 'estepa', canje: 'ciudadela' };
  const I = (k, c) => F.ico(k, c || '#fff'), B = (a, v, t, o) => `<button class="cu-b${o && o.s ? ' sec' : ''}" data-a="${a}" data-v="${v}"${o && o.no ? ' disabled' : ''}>${t}</button>`, barra = p => `<i class="cu-ba" style="--p:${Math.min(100, p * 100)}%"></i>`;
  const cara = k => PORT[k] ? `<img loading="lazy" src="${PORT[k]}" alt="">` : '<u>?</u>', TC = k => CARD_TIER[MOBS[k].tier].c, hora = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return (s >= 3600 ? Math.floor(s / 3600) + ':' : '') + String(Math.floor(s / 60) % 60).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0') };
  const carta = (k, cls = '', at = '') => { const n = CARTAS.cuantas(k); return `<button class="cu-ca ${cls}${n ? '' : ' no'}" style="--tc:${TC(k)}" ${at}><i>${cara(k)}</i><b>${n ? esc(MOBS[k].n.split(',')[0]) : 'Nv ' + MOBS[k].lv}</b>${n ? `<em>${'★'.repeat(CARTAS.est(k)[1])}</em>` : ''}</button>` };
  const foto = id => new URL('arte/mapa_' + id + '.jpg?v=' + CARGA_V, location.href).href;   // en una variable de CSS la dirección tiene que ir completa
  const V = {
    est() { const E = ESTACION, D = E.ahora(), n = S.mats[D.mat] || 0, hoy = E.hoy();
      return `<section class="cu-iz"><small class="cu-ro">${D.est} · ${E.dias() > 1 ? 'quedan ' + E.dias() + ' días' : 'último día'}</small><h2>${esc(D.n)}</h2><small>${hoy ? 'Bono del día cobrado' : 'El primer jefe del día da ' + Math.round(6 * TEMA('est')) + ' más'}</small>${B('estIr', '', S.L < E.NIV ? 'Nivel ' + E.NIV : 'Entrar', { no: S.L < E.NIV })}</section>
      <section class="cu-de"><h3>${D.set}</h3>${nota ? `<p class="cu-no">${nota}</p>` : `<p>${D.setD} Salen Legendarias y de tu etapa más alta.</p>`}<div class="cu-es">${D.piezas().map((p, i) => `<button class="cu-pz" data-a="estH" data-v="${i}"${n < p.c || llena() ? ' disabled' : ''}><img src="ui/ico/ep/${p.ic}.webp?v=${CARGA_V}" alt=""><b>${esc(p.n)}</b><em><i>${F.orb(D.mat)}</i>${p.c}</em></button>`).join('')}${D.e === 'verano' ? `<div class="cu-fo"><small>Las de otras clases</small>${Object.keys(E.ARM).filter(b => b !== styleOf(S.cls)).map(b => `<img src="ui/ico/ep/${E.arma('verano', b).ic}.webp?v=${CARGA_V}" alt="${E.arma('verano', b).n}">`).join('')}</div>` : ''}</div><div class="cu-lu">${E.otras().map(o => `<div style="--im:url(${foto(o.id)})"><b>${esc(o.n)}</b><small>${o.est}, desde el ${o.desde}</small></div>`).join('')}</div></section>` },
    desp() { const M = mae(), p = ptos(), lk = S.L < TOPE, [n, t, ic, v, d] = talento[selT], q = M.t[n] || 0, R = TAL.find(r => r[2].some(x => x[0] === n)), me = d.startsWith('menos'), pc = x => (me ? '' : '+') + CARTASn(v * x) + '%';
      return `<section class="cu-iz"><h2>${lk ? 'Despertar' : 'Maestría ' + M.n}</h2>${lk ? `<p>Se abre en nivel ${TOPE}. Desde ahí, tu experiencia sube tu maestría.</p>` + barra(S.L / TOPE) + `<small>Nivel ${S.L} de ${TOPE}</small>` : barra(M.n >= MTOPE ? 1 : M.xp / pasoXp(M.n)) + `<small>${M.n >= MTOPE ? 'Maestría máxima' : nf(M.xp) + ' de ' + nf(pasoXp(M.n)) + ' EXP'}</small>`}
        <div class="cu-fila"><div class="cu-nu"><b>${p}</b><span>${p === 1 ? 'punto libre' : 'puntos libres'}</span></div>${gast() ? B('dev', '', 'Devolver', { s: 1 }) : ''}</div></section>
      <section class="cu-de cu-ast">${TAL.map(([N, c, L]) => `<div class="cu-con" style="--tc:${c}"><h3>${N}<small>${L.reduce((a, x) => a + (M.t[x[0]] || 0), 0)} de ${L.length * TMAX}</small></h3><div><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="18,12.5 30,37.5 18,62.5 30,87.5"/></svg>${L.map(([k, tt, i2], i) => { const z = M.t[k] || 0; return `<button class="cu-es2${z ? ' si' : ''}${z >= TMAX ? ' max' : ''}${k === selT ? ' on' : ''}" style="--p:${z * 10}%;--i:${i}" data-a="talv" data-v="${k}"><i>${I(i2)}</i><span><b>${tt}</b><em>${z}/${TMAX}</em></span></button>` }).join('')}</div></div>`).join('')}
        <div class="cu-det" style="--tc:${R[1]}"><span class="cu-ic">${I(ic)}</span><span><b>${t}</b><small>${q >= TMAX ? pc(q) + ' ' + d : q ? `${pc(q)} ${d}. Con otro punto, ${pc(q + 1)}` : `${pc(1)} ${d} por punto`}</small></span>${B('tal', n, q >= TMAX ? 'Al máximo' : p > 0 ? 'Subir' : lk ? 'Nivel ' + TOPE : 'Sin puntos', { no: !(p > 0 && q < TMAX) })}</div></section>` },
    cartas() { const eq = S.cartaEq || {}, L = CARTAS.lista(), k = selC, o = CARTAS.suma(), dis = CARTAS.distintas();
      const FL = [['todas', 'Todas'], ['tengo', 'Mías'], ['arma', 'Arma'], ['cabeza', 'Cabeza'], ['cuerpo', 'Cuerpo'], ['acc', 'Joyas']], M = L.filter(x => filtro === 'todas' || (filtro === 'tengo' ? CARTAS.cuantas(x) : CARDS[x].slot === filtro)), puesta = k && Object.values(eq).includes(k), n = k ? CARTAS.cuantas(k) : 0, sig = n < 3 ? 3 : n < 6 ? 6 : 0;
      return `<section class="cu-iz cu-cz"><div class="cu-ra">${CARTAS.RAN.map(([r, t]) => eq[r] ? `<div>${carta(eq[r], 'ch' + (eq[r] === k ? ' on' : ''), `data-a="car" data-v="${eq[r]}"`)}<small>${t}</small></div>` : `<div><span class="cu-ca ch va">+</span><small>${t}</small></div>`).join('')}</div>
        ${k ? `<div class="cu-fi" style="--tc:${TC(k)}"><h3>${n ? esc(MOBS[k].n) : 'Carta sin descubrir'}</h3><p>${n ? CARTAS.texto(k, CARTAS.mul(k)) : (MOBS[k].est ? 'La suelta un monstruo que sale solo en ' + ESTACION.D[MOBS[k].est].est.toLowerCase() + ': ' + ESTACION.de(MOBS[k].est) : 'La suelta un monstruo de nivel ' + MOBS[k].lv) + (MOBS[k].est ? '' : casa(k) ? ' en ' + MAPAS[casa(k)].n : '') + '.'}</p><small>${CARD_TIER[MOBS[k].tier].n} · 1 de cada ${Math.round(1 / (CARTAS.PROB[MOBS[k].tier] * (1 + CARTAS.suerte)))}${n && sig ? ` · ${n}/${sig} copias para la próxima estrella` : ''}</small>${n ? B('poner', k, puesta ? 'Quitar' : 'Equipar en ' + { arma: 'el arma', cabeza: 'la cabeza', cuerpo: 'el cuerpo', acc: 'un accesorio' }[CARDS[k].slot], { s: puesta }) : casa(k) ? B('ir', k, 'Ir a cazarlo', { s: 1 }) : ''}</div>`
          : `<div class="cu-fi"><h3>${dis} de ${L.length} cartas</h3><p>Las sueltan los monstruos al caer. Con 3 y 6 copias la carta sube de estrella y rinde más.</p><small>Colección: cada 10 cartas distintas dan +1% de daño, vida y defensa. ${CARTAS.colec() ? 'Llevas +' + CARTAS.colec() + '%.' : ''}</small></div>`}</section>
      <section class="cu-de cu-al"><div class="cu-fl">${FL.map(([a, t]) => `<button data-a="fil" data-v="${a}" class="${a === filtro ? 'on' : ''}">${t}</button>`).join('')}</div><div class="cu-gr">${M.length ? M.map(x => carta(x, (x === k ? 'on' : '') + (Object.values(eq).includes(x) ? ' eq' : ''), `data-a="car" data-v="${x}"`)).join('') : '<p class="cu-na">Todavía no tienes cartas. Caza y van a ir cayendo.</p>'}</div></section>` },
    jefes() { const c = campeon(), d = MOBS[c.k], a = activo(), W = semana(), id = casa(c.k);
      return `<section class="cu-iz"><small class="cu-ro">${a ? c.ok ? 'Vencido en esta ronda' : 'Campeón despierto' : 'Próximo Campeón'}</small><h2>${esc(d.n)}</h2><div class="cu-nu"><b id="cuRel"></b><span id="cuRt"></span></div><p>${2 + Math.floor(d.lv / 40)} Laureles, pieza Épica y su carta.</p>${B('ir', c.k, 'Ir a ' + esc(MAPAS[id].n))}</section>
      <section class="cu-de cu-as"><h3>Asaltos de la semana<small>Se renuevan el lunes</small></h3>${ASALTOS.map((A, i) => `<div class="cu-ax" style="--im:url(${foto(A.id)})"><div><b>${A.n}</b><small>${A.j.map(k => esc(MOBS[k].n.split(',')[0])).join(', ')}</small><em>${W.h[A.id] ? 'Cofre cobrado. Repetir da 1 fragmento' : '6 fragmentos<q>, 150 cristales</q> y una Legendaria'}</em></div><span class="cu-tr">${A.j.map(k => `<img src="ui/ico/mob/${k}.webp?v=${CARA_VER}" alt="">`).join('')}</span>${B('asa', i, S.L < NIV ? 'Nivel ' + NIV : 'Entrar', { no: S.L < NIV, s: 1 })}</div>`).join('')}</section>` },
    aguja() { const T1 = S.torre || { max: 0 }, w = sem(), sm = T1.sem && T1.sem.w === w ? T1.sem.m : 0, mx = T1.max || 0, HI = (T1.sem && T1.sem.w !== w ? [T1.sem] : []).concat(T1.hist || []).slice(0, 5), ck = mx > 10 ? Math.floor((mx - 1) / 10) * 10 + 1 : 1, mt = premioSem(), pz = Math.max(1, ...HI.map(x => x.m), sm);
      return `<section class="cu-iz"><h2>Aguja del Alba</h2><div class="cu-nu"><b>${mx}</b><span>piso más alto</span></div>${B('sube', mx + 1, 'Subir al piso ' + (mx + 1))}${ck > 1 ? B('sube', ck, 'Desde el piso ' + ck, { s: 1 }) : ''}</section>
      <section class="cu-de"><h3>Esta semana: ${sm ? 'piso ' + sm : 'todavía no subes'}</h3><p>Premio por cada 10 pisos alcanzados en la semana. Cóbralo antes del lunes, cuando parte otra.</p>
        <div class="cu-rq"><span class="cu-ic">${F.orb('sello_aguja')}</span><span><b>${mt.n ? nf(mt.s) + ' Sellos y ' + mt.c + ' cristales' : 'Llega al piso ' + (Math.floor(sm / 10) + 1) * 10}</b><small>${mt.n ? 'Por ' + mt.n * 10 + ' pisos' : 'para tu próximo premio de la semana'}</small></span>${B('cobra', '', 'Cobrar', { no: !mt.n })}</div>
        <div class="cu-hi">${[{ m: sm, h: 'Ahora' }].concat(HI.map((x, i) => ({ m: x.m, h: 'Hace ' + (w - x.w) + ' sem.' }))).map(x => `<div><span>${x.h}</span>${barra(x.m / pz)}<b>${x.m}</b></div>`).join('')}</div></section>` },
    masc() { const L = Object.keys(MA).filter(k => gana(k)), k0 = S.o.t_mascota, tiene = k => S.own && S.own['mascota:' + k], act = gana(k0) ? k0 : null;
      const k = selM && gana(selM) ? selM : act || L.find(tiene) || L[0], t = tiene(k), on = k === k0, n = nvM(k); selM = k;
      return `<section class="cu-iz"><h2>${MA[k].n}</h2>${t ? `${barra(n >= 30 ? 1 : (masc(k).x - 10 * (n - 1) ** 2) / (10 * (n ** 2 - (n - 1) ** 2)))}<small>Nivel ${n} de 30. Muerde cada 3,2 s con ${CARTASn(pctM(k))}% de tu ataque.</small>${B('mascPon', k, on ? 'Guardar' : 'Llevar conmigo', { s: on })}` : `<p>Se gana jugando. ${esc(corta(MA[k].d))}.</p>`}</section>
      <section class="cu-de"><h3>Mascotas<small>${L.filter(tiene).length} de ${L.length}</small></h3><div class="cu-mg">${L.map(q => { const t = tiene(q); return `<button class="${q === k ? 'on' : ''}${t ? '' : ' no'}${q === k0 ? ' lle' : ''}" data-a="masc" data-v="${q}" aria-label="${MA[q].n}"><img src="ui/ico/ap/mascota_${q}.webp?v=${window.ICV}" alt=""><b>${t ? 'Nivel ' + nvM(q) : MA[q].n}</b></button>` }).join('')}</div></section>` },
    canje() { const o = OFERTA[selO], h = S.mats[o.m] || 0;
      return `<section class="cu-iz"><h2>${o.n}</h2><p>${nota || o.d}</p>${B('canje', selO, h < o.c ? `Te faltan ${o.c - h}` : 'Canjear por ' + o.c, { no: h < o.c || o.no && o.no() })}</section>
      <section class="cu-de"><h3>Canje<small>${o.m === 'laurel_campeon' ? 'Los Laureles los dan los Campeones' : 'Los Fragmentos los dan los asaltos'}</small></h3><div class="cu-can2">${OFERTA.map((o, i) => `<button class="${i === selO ? 'on' : ''}${i > 2 ? ' le' : ''}" data-a="oferta" data-v="${i}" aria-label="${o.n}"><i>${I(o.ic)}</i><b>${o.n}</b><em>${F.orb(o.m)}${o.c}</em></button>`).join('')}</div></section>` },
  };
  const CARTASn = x => String(Math.round(x * 10) / 10).replace('.', ','), corta = t => (t || 'Se gana en el Camino').replace(/^Camino, capítulo (\w+):.*/, 'Capítulo $1 del Camino').split('.')[0];
  const premioSem = () => { const w = sem(), t = S.torre && S.torre.sem; if (!t || t.w !== w) return { n: 0 }; const n = Math.floor(t.m / 10), c = t.c || 0, d = n - c; let s = 0; for (let i = c + 1; i <= n; i++) s += 10 + i * 3; return { n: Math.max(0, d), s, c: d * 15 } };
  const AC = {};   // acciones que agregan otros archivos (arena, monturas)
  let nota = '';
  const faltan = j => CARTAS.lista().filter(k => !CARTAS.cuantas(k) && !!MOBS[k].boss === j && MOBS[k].lv <= S.L && !MOBS[k].est);
  const alAzar = L => L[Math.floor(Math.random() * L.length)], llena = () => S.inv.length >= F.BAG;
  const OFERTA = [
    { n: 'Sobre de carta', d: 'Una carta que todavía no tienes, de monstruos hasta tu nivel.', ic: 'libro', m: 'laurel_campeon', c: 6, no: () => !faltan(false).length, f: () => { const k = alAzar(faltan(false)); CARTAS.dar(k); return 'Carta de ' + MOBS[k].n } },
    { n: 'Sobre de jefe', d: 'La carta de un jefe que todavía no tienes.', ic: 'calavera', m: 'laurel_campeon', c: 24, no: () => !faltan(true).length, f: () => { const k = alAzar(faltan(true)); CARTAS.dar(k); return 'Carta de ' + MOBS[k].n } },
    { n: '10 Piedras de Temple', d: 'Para refinar en la forja.', ic: 'piedra_temple', m: 'laurel_campeon', c: 3, f: () => { S.mats.temple = (S.mats.temple || 0) + 10; return '10 Piedras de Temple' } },
    { n: 'Arma Legendaria', d: 'De tu estilo y de tu etapa más alta.', ic: 'espada', m: 'fragmento_corona', c: 18, no: llena, f: () => { const it = F.nuevo('arma', etapaMia(), 3); F.guardaEn(it); return F.nombre(it) } },
    { n: 'Pieza Legendaria', d: 'Una pieza al azar de tu etapa más alta.', ic: 'armadura', m: 'fragmento_corona', c: 9, no: llena, f: () => { const it = F.nuevo(alAzar(F.SLOT_K), etapaMia(), 3); F.guardaEn(it); return F.nombre(it) } },
    { n: '120 cristales', d: 'La moneda de la Gran Forja.', ic: 'gema', m: 'fragmento_corona', c: 4, f: () => { S.cris = (S.cris || 0) + 120; return '120 cristales' } },
  ];
  function reloj() { const a = document.getElementById('cuRel'); if (!a) return; if (a._v !== vent() + '' + activo()) { if (a._v) return pintar(); a._v = vent() + '' + activo() } a.textContent = hora(faltaMs()); document.getElementById('cuRt').textContent = activo() ? 'para que se duerma' : 'para que despierte' }
  function crear() { if (H) return; H = document.createElement('div'); H.id = 'cumbre'; H.hidden = true; document.body.appendChild(H); H.addEventListener('click', clic); addEventListener('keydown', e => { if (!on) return; e.stopImmediatePropagation(); if (e.key === 'Escape') cerrar() }, true) }
  function abrir(t) { if (!S || !G.started) return; try { $i('win').hidden = true; closeDlg(); cajon(false) } catch (e) { } if (S.L >= TOPE && !(S.mae && S.mae.ya)) { mae(); subeMae() } crear(); tab = V[t] ? t : tab; if (t === 'cartas' && !Object.keys(S.cartas || {}).length) filtro = 'todas'; on = true; nota = ''; H.hidden = false; document.body.classList.add('cumbre-on'); pintar(true) }
  function cerrar() { if (!on) return; on = false; H.hidden = true; document.body.classList.remove('cumbre-on'); updHud(true) }
  function pintar(entra) {
    const sc = s => { const e = H.querySelector(s); return e && !entra ? e.scrollTop : 0 }, y1 = sc('.cu-de'), y2 = sc('.cu-gr'), y3 = sc('.cu-iz');
    const FG = { cartas: () => selC || CARTAS.lista().filter(k => CARTAS.cuantas(k)).pop() || 'elarion', desp: () => 'yo', masc: () => 'img:' + (selM || (gana(S.o.t_mascota) ? S.o.t_mascota : Object.keys(MA).filter(k => gana(k)).sort((a, b) => (S.own && S.own['mascota:' + b] ? 1 : 0) - (S.own && S.own['mascota:' + a] ? 1 : 0))[0])), canje: () => 'ic:' + OFERTA[selO].ic, arena: () => 'yo', jefes: () => campeon().k, aguja: () => 'azimar', est: () => ESTACION.ahora().jefe }[tab], fi = FG && FG(), fo = tab === 'jefes' ? casa(fi) : FONDO[tab];
    H.innerHTML = `<div class="cu-f" style="background-image:url(arte/mapa_${fo}.jpg?v=${CARGA_V})"></div><div class="cu-top"><b>Cumbre</b><nav>${TABS.map(([k, n, ic]) => `<button data-a="tab" data-v="${k}" class="${k === tab ? 'on' : ''}">${I(ic)}<span>${n}</span>${k === 'desp' && S.L >= TOPE && ptos() > 0 || k === 'aguja' && premioSem().n || k === 'jefes' && activo() && !campeon().ok ? '<s></s>' : ''}</button>`).join('')}</nav><span class="cu-mo">${(tab === 'est' ? [ESTACION.ahora().mat] : tab === 'jefes' || tab === 'canje' ? ['laurel_campeon', 'fragmento_corona'] : ['', 'c']).map(m => `<span class="es-mo${m ? '' : ' z'}">${m.length > 1 ? F.orb(m) : I(m ? 'gema' : 'moneda')}<b>${nf(m.length > 1 ? S.mats[m] || 0 : m ? S.cris || 0 : S.z)}</b></span>`).join('')}</span><button class="cu-x" data-a="x" aria-label="Cerrar">×</button></div><div class="cu-cu t-${tab}${fi ? ' cu-fg' : ''}${tab === 'cartas' && !CARTAS.cuantas(fi) || tab === 'masc' && !(S.own && S.own['mascota:' + fi.slice(4)]) ? ' tapa' : ''}${entra ? ' entra' : ''}">${fi ? '<div class="es-fi cu-fig"></div>' : ''}${V[tab]()}</div>`;
    if (/^ic:/.test(fi)) H.querySelector('.cu-fig').innerHTML = I(fi.slice(3)); else if (/^img:/.test(fi)) H.querySelector('.cu-fig').innerHTML = `<img src="ui/ico/ap/mascota_${fi.slice(4)}.webp?v=${window.ICV}" alt="">`; else if (fi) FIGURA.pon(H.querySelector('.cu-fig'), fi === 'yo' ? FIGURA.heroe({ cls: S.cls, o: conAlas(Object.assign({}, S.o)) }) : FIGURA.mob(fi));
    const p = (s, y) => { const e = H.querySelector(s); if (e) e.scrollTop = y }; p('.cu-de', y1); p('.cu-gr', y2); p('.cu-iz', y3); if (tab === 'jefes') reloj();
  }
  function clic(e) { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const a = b.dataset.a, v = b.dataset.v;
    if (a === 'x') return cerrar(); if (AC[a]) return AC[a](v); if (a === 'tab') { tab = v; nota = ''; return pintar(true) } if (a === 'car') { selC = selC === v ? null : v; return pintar() } if (a === 'fil') { filtro = v; return pintar() }
    if (a === 'oferta') { selO = +v; nota = ''; return pintar() }
    if (a === 'poner') { CARTAS.equipar(v); return pintar() }
    if (a === 'talv') { selT = v; return pintar() }
    if (a === 'tal') { const M = mae(); if (ptos() > 0 && (M.t[v] || 0) < TMAX) { M.t[v] = (M.t[v] || 0) + 1; save() } return pintar() }
    if (a === 'dev') { mae().t = {}; save(); return pintar() }
    if (a === 'ir') { const id = casa(v), m = MAPAS[id].mobs.find(r => r[0] === v), p = m[2] || { x: MAPAS[id].spawn[0], z: MAPAS[id].spawn[1] }; cerrar(); goTo({ map: id, x: p.x, z: p.z + (m[2] ? 9 : 0) }); return log('Caminando a ' + MAPAS[id].n + '…', 'sys') }
    if (a === 'estIr') { cerrar(); return ESTACION.entrar() } if (a === 'estH') { const it = ESTACION.hacer(+v); if (it) nota = 'Recibiste: ' + esc(F.nombre(it)) + '. Está en tu bolsa.'; return pintar() }
    if (a === 'asa') return asaltar(+v); if (a === 'sube') { cerrar(); return TORRE.entrar(+v) }
    if (a === 'cobra') { const p = premioSem(); if (!p.n) return; S.torre.sem.c = (S.torre.sem.c || 0) + p.n; S.mats.sello_aguja = (S.mats.sello_aguja || 0) + p.s; S.cris = (S.cris || 0) + p.c; toast('+' + p.s + ' Sellos y +' + p.c + ' cristales'); save(); return pintar() }
if (a === 'masc') { selM = v; return pintar() }
    if (a === 'mascPon') { if (!(S.own && S.own['mascota:' + v])) return; ponAp(S.o, 'mascota', S.o.t_mascota === v ? 'none' : v); dressMe(); save(); return pintar() }
    if (a === 'canje') { const o = OFERTA[+v]; if ((S.mats[o.m] || 0) < o.c || o.no && o.no()) return; S.mats[o.m] -= o.c; nota = 'Recibiste: ' + esc(o.f()); save(); return pintar() } }
  // accesos: el cajón del menú y Eventos
  CAJON[1][1].splice(3, 0, ['cum', 'Cumbre', 'Menú Cumbre', () => abrir()]);
  return { V, TABS, FONDO, AC, B, I, barra, pintar, panelFin, abrir, cerrar, asaltar, campeon, activo, faltaMs, casa, mae, ptos, TAL, ASALTOS, corona, premioSem, get asalto() { return enA } };
})();
