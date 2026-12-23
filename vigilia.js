// vigilia.js — dos noches especiales: el Asedio de Lumen (defender la fuente en oleadas) y la Luna Llena (sigue la luna de verdad).
const VIGILIA = (() => {
  const MIN = 6e4, B2 = [-1, 1], foto = 'lumen', NIV = 15, META_E = 20, META_L = 40, TOPE_L = 12;
  const est = () => S.vig || (S.vig = { e: 0, c: '', g: 0, l: 0, ld: '', ln: 0 });
  const premioAura = k => { if (S.own['aura:' + k]) return; S.own['aura:' + k] = 1; toast('Ganaste el aura ' + AURAS[k].n); log('Ganaste el aura ' + AURAS[k].n + '. Se elige en Equipo, pestaña Apariencia.', 'ev'); if (typeof SONIDO !== 'undefined') SONIDO.toca('legendario') };
  Object.assign(AURAS.abismo, { src: 'asedio', d: 'Junta ' + META_E + ' Estandartes defendiendo Lumen en los asedios.' });
  Object.assign(AURAS.vacio, { src: 'luna', d: 'Junta ' + META_L + ' Luces de Luna de los conejos que salen con la luna llena.' });

  // ================= Asedio de Lumen: 13:00 y 21:00, y los fines de semana también 18:00 =================
  const horas = d => [0, 6].includes(d.getDay()) ? [13, 18, 21] : [13, 21], DURA = 30;
  function turno() { const d = new Date(), h = d.getHours(), m = d.getMinutes(); return horas(d).includes(h) && m < DURA ? { k: hoy() + '-' + h, t: (DURA - m) * MIN - d.getSeconds() * 1000 } : null }
  function falta() { const n = new Date(); for (let q = 0; q < 2; q++) { const d = new Date(n.getFullYear(), n.getMonth(), n.getDate() + q); for (const h of horas(d)) { const t = d.getTime() + h * 36e5 - n; if (t > 0) return t } } return 864e5 }
  const OLAS = [{ n: 6, e: 0 }, { n: 8, e: 1 }, { n: 10, e: 2 }, { n: 10, e: 2, j: 1 }], TROPA = ['esque', 'espectro'], ELITE = 'caballero_hueco', JEFE = 'varkh';
  const PUERTAS = [[46, 0], [0, -46], [-46, 0], [0, 46]], cupo = () => GFX.movil ? 7 : 10, RING = 8;
  let A = null;   // asedio en curso
  function entrar() {
    if (G.traveling || A) return; if (S.L < NIV) return toast('El asedio se abre en nivel ' + NIV + '.'); if (G.me.dead) return toast('Primero tienes que levantarte.');
    A = { ola: -1, cola: [], fu: 100, t: 0, sale: 0, fin: 0, k: (turno() || { k: 'libre' }).k, al: [], p: 0 };
    MAPAS.asedio = Object.assign({}, MAPAS.lumen, { n: 'Asedio de Lumen', asalto: 1, foto, lv: String(S.L), bgm: 'jefe', mobs: [], spawn: [0, 11], cielo: ['#2c2350', '#e88a5c'], niebla: ['#7a4c58', 46, 150], sol: .86, solC: '#ffc09a', portales: [{ x: 70, z: 0, a: 'lumen', tx: 0, tz: 6, n: 'Dejar la defensa' }] });
    if (typeof PASTO_CFG !== 'undefined') PASTO_CFG.asedio = PASTO_CFG.lumen;
    ESCENA.cerrar(); $i('win').hidden = true; G.goal = null; if (G.qauto) setQAuto(false); MONTURA.suelta(); travel('asedio', 0, 11);
  }
  const cm = changeMap; changeMap = function (id) {
    if (A && id !== 'asedio') { A.al.forEach(e => { e.tok = (e.tok || 0) + 1; if (e.P) sueltaChar(e.P.g) }); if (A.bar) A.bar.remove(); A = null } const r = cm.apply(this, arguments);
    try { if (A && id === 'asedio') prepara(); else delete MAPAS.asedio; if (lunaEn(id)) lunaT = 0 } catch (e) { console.warn('vigilia', e) } return r };
  function prepara() {
    const N = ['Aric', 'Tessal', 'Isel'], C = ['guardian', 'arquero', 'clerigo'].filter(c => CL[c]).slice(0, GFX.movil ? 2 : 3);
    C.forEach((c, i) => { const a = i / C.length * 6.283 + .8, e = newEnt('aliado', N[i], Math.sin(a) * RING, Math.cos(a) * RING); Object.assign(e, { fk: { cls: c, hunt: 1 }, face: a, px: e.x, pz: e.z, acd: 1 + i * .4, lejos: c === 'arquero', run: true, tick: dt => aliado(e, dt) }); root.add(e.o); placeEnt(e); G.ents.push(e); A.al.push(e); dressEnt(e, c, Object.assign(DEF_O(), { eq: Object.fromEntries(VISIBLE.map(s => [s, Math.max(0, AGENDA.etapa() - 1)])) })).catch(() => {}) });
    A.bar = document.createElement('div'); A.bar.id = 'vigBar'; document.body.appendChild(A.bar); pinta(); A.t = 4;
  }
  function pinta() { if (!A || !A.bar) return; const q = A.cola.length + vivos().length; A.bar.innerHTML = `<b>${A.ola < 0 ? 'Ya vienen' : 'Oleada ' + (A.ola + 1) + ' de ' + OLAS.length}</b><i class="${A.fu < 35 ? 'mal' : ''}"><s style="width:${Math.max(0, A.fu)}%"></s></i><small>Fuente ${Math.max(0, Math.round(A.fu))}%${A.ola >= 0 ? `<em>Quedan ${q}</em>` : ''}</small>` }
  const vivos = () => G.mobs.filter(m => m.as && !m.dead);
  function saca(tipo) {
    const [px, pz] = PUERTAS[A.p++ % 4], j = tipo === 2, k = j ? JEFE : tipo ? ELITE : TROPA[A.p % 2], m = makeMob(k, { x: px + rnd(-2.5, 2.5) * (pz ? 1 : .3), z: pz + rnd(-2.5, 2.5) * (px ? 1 : .3) }); if (!m) return;
    const q = BAL.mob(S.L, j ? 'mazmorra' : tipo ? 'elite' : 'medio', j ? [.55, .95] : tipo ? [.5, .9] : [.42, .8]), r = G.mobs.length && parecido(j ? 'mazmorra' : tipo ? 'elite' : 'medio'), e = Math.pow((S.L + 4) / (r.lv + 4), 1.8);
    m.d = Object.assign({}, m.d, { lv: S.L, hp: q.hp, atk: q.atk, xp: Math.round(r.xp * e * (j ? .5 : .7)), g: j ? [S.L * 60, S.L * 90] : [S.L * 6, S.L * 10], respawn: 1e9, agg: 0, drops: [['temple', j ? 1 : .12, j ? 3 : 1]], eq: j ? 1 : .04, neq: 1, rare: 0 }); if (j) m.d.n = m.name = 'Varkh, a las puertas';
    m.hp = m.mhp = q.hp; m.as = tipo + 1; m.spd = j ? 2.6 : 3.3; if (m.tag) m.tag._h = null; m.face = Math.atan2(-m.x, -m.z); fxBurst(m.o, '#b06bff', { pos: [0, .6, 0], n: j ? 30 : 12, up: 1.6, sp: 2.4 }); if (j) { EPICO.nombre('Varkh cruzó la muralla', '#d0a0ff'); if (typeof SONIDO !== 'undefined') SONIDO.toca('jefe') }
  }
  const parecido = tier => Object.values(MOBS).filter(d => d.tier === tier && !d.ev && !d.est && !d.rare && d.xp && d.g).sort((a, b) => Math.abs(a.lv - S.L) - Math.abs(b.lv - S.L))[0];
  function tick(dt) {
    if (!A || G.map !== 'asedio' || A.fin) return; if (G.me.dead) return acaba(false, 'Caíste defendiendo la plaza'); if (A.fu <= 0) return acaba(false, 'La fuente se apagó');
    A.t -= dt; A.sale -= dt; if (A.cola.length && A.sale <= 0 && vivos().length < cupo()) { saca(A.cola.shift()); A.sale = .9; pinta() }
    if (!A.cola.length && !vivos().length && A.t <= 0) { if (++A.ola >= OLAS.length) { A.ola = OLAS.length - 1; return acaba(true) } const O = OLAS[A.ola]; A.cola = Array.from({ length: O.n }, (_, i) => i < O.e ? 1 : 0).sort(() => Math.random() - .5); if (O.j) A.cola.push(2); A.t = 3; if (A.ola) A.fu = Math.min(100, A.fu + 16); EPICO.nombre('Oleada ' + (A.ola + 1), '#ffd98a'); pinta() }
  }
  // el atacante va a la fuente; si le pegas o te cruzas en su camino, se vuelve contra ti
  const mt = mobTickAI; mobTickAI = function (m, dt, t) {
    if (!m.as) return mt.apply(this, arguments); m.hx = m.x; m.hz = m.z; if (m.dead || m.act || m.stun > G.t || A && A.fin) return mt.apply(this, arguments);
    const me = G.me, d = dist(m, me), c = Math.hypot(m.x, m.z), enc = m.hitT != null && G.t - m.hitT < 4; m.aggro = !me.dead && (enc && d < 14 || d < 3.4 || m.as === 3 && d < 9); if (m.aggro) return mt.apply(this, arguments);
    m.acd -= dt; m.scd -= dt; let mv = 0; if (c > RING - 1 + m.H * .25) { stepTo(m, 0, 0, dt, m.spd); mv = 1.1 }
    else { m.face = lerpA(m.face, Math.atan2(-m.x, -m.z), Math.min(1, dt * 10)); if (m.acd <= 0) { m.acd = 2.4; const k = (MATK[m.k] || { a: ['lunge', 'claw', .5] }).a; m.act = { mv: k[0], ev: k[1], hit: k[2], t: 0, dur: .8, fired: false, s: false }; A.fu -= [0, 1.1, 2.4, 5][m.as]; pinta(); if (A.bar) { A.bar.classList.remove('pega'); void A.bar.offsetWidth; A.bar.classList.add('pega') } } }
    m.inner.rotation.z = 0; mobVida(m, dt, t, mv); mobAnim(m, dt, mv); placeEnt(m) };
  function aliado(e, dt) { e.mvNow = false; e.acd -= dt; const t = !A || A.fin ? null : vivos().filter(m => dist(m, e) < 18).sort((a, b) => dist(a, e) - dist(b, e))[0];
    if (!e.act && e.P) { if (t) { if (dist(t, e) > (e.lejos ? 7 : 1.4 + t.rng * .4)) stepTo(e, t.x, t.z, dt, SPEED * .85); else { e.face = lerpA(e.face, Math.atan2(t.x - e.x, t.z - e.z), Math.min(1, dt * 10)); if (e.acd <= 0) { e.acd = 1.3; const c = COMBO[e.P.style] || COMBO.espada; e.cb = (e.cb || 0) + 1; play(e, c[e.cb % c.length], e.P.wcol, () => { if (t.dead) return; const d = Math.max(1, Math.round(t.mhp * [0, .07, .035, .004][t.as] * rnd(.85, 1.15))); t.hp -= d; floatTxt(t.x, t.H + .3, t.z, d, 'res'); if (t.hp <= 0) killMob(t) }, .9) } } }
      else if (Math.hypot(e.px - e.x, e.pz - e.z) > 1) stepTo(e, e.px, e.pz, dt, SPEED * .7) }
    e.mv += ((e.mvNow ? 1 : 0) - e.mv) * Math.min(1, dt * 8) }
  function acaba(gano, porque) {
    const a = A; a.fin = 1; if (a.bar) a.bar.remove(); vivos().forEach(m => { m.dead = true; m.deadT = 1.6 }); const V = est(), pri = gano && a.k !== 'libre' && V.c !== a.k; let tx = porque, pr = null; const PM = CUMBRE.premioMat;
    if (gano) { V.g++; if (pri) pr = [PM('laurel_campeon', '×6', 'Laureles'), PM('i:gema', '×100', 'Cristales')]; if (pri) { V.c = a.k; V.e++; S.cris = (S.cris || 0) + 100; S.mats.laurel_campeon = (S.mats.laurel_campeon || 0) + 6; tx = `Ganaste un Estandarte: llevas ${Math.min(V.e, META_E)} de ${META_E}`; if (V.e >= META_E) premioAura('abismo') } else { const z = S.L * 120; S.z += z; pr = [PM('i:moneda', z.toLocaleString('de-DE'), 'Zeny')]; tx = 'El premio grande ya lo cobraste en este asedio' } save(); log('[Mundo] ' + S.name + ' defendió Lumen con la fuente al ' + Math.round(a.fu) + '%.', 'wd') }
    if (typeof SONIDO !== 'undefined') SONIDO.toca(gano ? 'exito' : 'fallo'); const mapa = G.map, vuelve = () => { if (!G.me.dead && G.map === 'asedio') travel('lumen', 0, 6) };
    setTimeout(() => { if (G.map === mapa) CUMBRE.panelFin(`<b>${gano ? 'Lumen resistió' : 'Lumen cayó esta vez'}</b><small>${tx}</small>`, [[gano ? 'Volver a la plaza' : 'Volver', vuelve]], pr) }, gano ? 1200 : 300) }

  // ================= Luna Llena: cuatro noches por mes, según la luna de verdad =================
  const SIN = 29.530588, edad = (t = Date.now()) => ((t - Date.UTC(2000, 0, 6, 18, 14)) / 864e5 % SIN + SIN) % SIN, L0 = 12.8, L1 = 16.8;
  const lunaOn = () => { const e = edad(); return e >= L0 && e < L1 }, lunaMs = () => { const e = edad(); return (e < L0 ? L0 - e : e < L1 ? L1 - e : SIN - e + L0) * 864e5 }, CAMPOS = ['pradera', 'bosque'], lunaEn = id => lunaOn() && CAMPOS.includes(id);
  const NOCHE = { pradera: { cielo: ['#0e1a48', '#5470b4'], niebla: ['#3c548c', 60, 170], sol: .56, solC: '#a8c2ff', expo: .84 }, bosque: { cielo: ['#0c1a40', '#46689c'], niebla: ['#2c4c74', 26, 124], sol: .56, solC: '#a8c2ff', expo: .9 } }, DIA = {};
  function cielo() { for (const id of CAMPOS) { const m = MAPAS[id]; if (!DIA[id]) { DIA[id] = {}; for (const k in NOCHE[id]) DIA[id][k] = m[k] } Object.assign(m, lunaOn() ? NOCHE[id] : DIA[id]) } }
  const luz = () => { const V = est(); if (V.ld !== hoy()) { V.ld = hoy(); V.ln = 0 } return V };
  let lunaT = 0; function lunaTick(dt) { if ((lunaT -= dt) > 0) return; lunaT = 6; cielo(); if (!lunaEn(G.map) || G.me.dead || G.cine || luz().ln >= TOPE_L) return; const n = G.mobs.filter(m => m.lu && !m.dead).length; for (let i = n; i < 5; i++) conejo() }
  function conejo() { const a = Math.random() * 6.283; let p = null; for (let i = 0; i < 16 && !p; i++) { const b = a + i, q = 16 + Math.random() * 26, x = G.me.x + Math.cos(b) * q, z = G.me.z + Math.sin(b) * q; if (Math.abs(x) < G.W.W / 2 - 10 && Math.abs(z) < G.W.Hh / 2 - 10 && !blocked(x, z, .9)) p = { x, z } } const m = makeMob('lunar', p || freeSpot(8)); if (!m) return;
    const q = BAL.mob(S.L, 'medio', [.5, 0]), r = parecido('medio'); m.d = Object.assign({}, m.d, { lv: S.L, hp: q.hp, atk: 0, xp: Math.round(r.xp * Math.pow((S.L + 4) / (r.lv + 4), 1.8) * 1.6), g: [S.L * 5, S.L * 9], rare: 0, flee: 1, agg: 0, respawn: 1e9, drops: [], eq: 0 }); m.hp = m.mhp = q.hp; m.lu = 1; m.spd = 3; m.tag._h = null }
  const km = killMob; killMob = function (m) { const ya = !m || m.dead, r = km.apply(this, arguments); try { if (ya) return r; if (m.as && A) pinta(); if (m.lu) { const V = luz(); if (V.ln < TOPE_L) { V.ln++; V.l++; toast('Luz de Luna ' + Math.min(V.l, META_L) + ' de ' + META_L); if (V.l >= META_L) premioAura('vacio'); lunaT = 10; save() } } } catch (e) { console.warn('vigilia', e) } return r };

  // ================= en Eventos =================
  AGENDA.pon({ id: 'asedio', n: 'Asedio de Lumen', foto: () => foto, fi: () => 'varkh', p: 8.5, d: () => `Defiende la fuente de cuatro oleadas. Llevas ${Math.min(est().e, META_E)} de ${META_E} Estandartes para el aura ${AURAS.abismo.n}.`, v() { if (S.L < NIV) return null; const t = turno(); if (!t) return { e: 'tarde', t: falta() }; const ya = est().c === t.k; return { e: ya ? '' : 'ahora', t: ya ? null : t.t, tx: ya ? 'Defendida' : '', b: ya ? 'Otra vez' : 'Defender', f: entrar } } });
  AGENDA.pon({ id: 'luna', n: 'Luna Llena', foto: () => 'pradera', fi: () => 'lunar', p: 6, d: () => `Atrapa Conejos Lunares. Llevas ${Math.min(est().l, META_L)} de ${META_L} Luces.`, v() { if (!lunaOn()) return { e: 'tarde', t: lunaMs() }; const V = luz(); return V.ln >= TOPE_L ? { e: '', tx: 'Listo por hoy' } : { e: 'ahora', tx: V.ln + ' de ' + TOPE_L + ' hoy', b: 'Ir', f: () => { ESCENA.cerrar(); AGENDA.irA(S.L < 8 ? 'pradera' : 'bosque') } } } });
  let av = ''; const et = eventTick; eventTick = function (dt) { const r = et.apply(this, arguments); try { tick(dt); lunaTick(dt); const t = turno(); if (t && av !== t.k) { av = t.k; if (S.L >= NIV && est().c !== t.k && G.map !== 'asedio') { log('[Evento] Lumen está bajo asedio.', 'ev'); AGENDA.cinta('Lumen está bajo asedio', entrar) } } } catch (e) { console.warn('vigilia', e) } return r };
  cielo();
  return { entrar, turno, falta, lunaOn, lunaMs, edad, est, get A() { return A } };
})();
