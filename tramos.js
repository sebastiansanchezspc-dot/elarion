// tramos.js — cada mazmorra con jefe se juega en tres tramos: despejar la entrada, vencer al guardián y derrotar al jefe. Completarla da un cofre al día.
const TRAMOS = (() => {
  const F = FORJA, N = 8; let E = null;
  const jefeDe = id => { const m = MAPAS[id]; if (!m || m.tipo !== 'mazmorra' || m.asalto || m.estacion || id === 'aguja' || id === 'arena') return null; const r = (m.mobs || []).find(q => MOBS[q[0]] && MOBS[q[0]].boss); return r ? r[0] : null };
  const dia = () => { if (!S.tram || S.tram.d !== hoy()) S.tram = { d: hoy(), h: {}, n: (S.tram && S.tram.n) || 0 }; return S.tram };
  const TX = () => E.p === 0 ? `Despeja la entrada <em>${E.n} de ${N}</em>` : E.p === 1 ? 'Vence al guardián' : E.p === 2 ? 'Derrota a ' + esc(MOBS[E.j].n.split(',')[0]) : 'Mazmorra completa';
  function pinta(late) { let d = document.getElementById('tramo'); if (!E || E.p > 3) { if (d) d.remove(); return } if (!d) { d = document.createElement('div'); d.id = 'tramo'; document.body.appendChild(d) } d.innerHTML = `<span>${[0, 1, 2].map(i => `<i class="${i < E.p ? 'ya' : i === E.p ? 'on' : ''}"></i>`).join('')}</span><b>${TX()}</b>`; if (late) { d.classList.remove('late'); void d.offsetWidth; d.classList.add('late') } }
  // el guardián espera a medio camino entre tú y el jefe
  function guardian() {
    const b = G.mobs.find(m => m.k === E.j) || { x: 0, z: -40 }, me = G.me; let p = null; for (let i = 0; i < 60 && !p; i++) { const u = .34 + (i % 6) * .05, a = i * 2.4, r = i * .22, x = me.x + (b.x - me.x) * u + Math.cos(a) * r, z = me.z + (b.z - me.z) * u + Math.sin(a) * r; if (!blocked(x, z, 1.3) && Math.hypot(x - me.x, z - me.z) > 7) p = { x, z } }
    const L = MAPAS[G.map].mobs.map(q => q[0]).filter(k => MOBGLB.has(k) && !MOBS[k].boss && !MOBS[k].fly && !MOBS[k].rare), el = L.filter(k => MOBS[k].tier === 'elite'), k = el[0] || L.sort((a, c) => MOBS[c].hp - MOBS[a].hp)[0]; if (!k) { E.p = 2; return pinta(1) }
    const m = makeMob(k, p || freeSpot(6)); if (!m) { E.p = 2; return pinta(1) } const lv = Math.max(MOBS[k].lv, MOBS[E.j].lv - 2), q = BAL.mob(lv, 'elite', [1.5, 1.1]), r = MOBS[k], e = Math.pow((lv + 4) / (r.lv + 4), 1.8);
    m.d = Object.assign({}, r, { n: 'Guardián: ' + r.n, lv, hp: q.hp, atk: q.atk, xp: Math.round((r.xp || 10) * e * 4), g: (r.g || [1, 2]).map(x => Math.round(x * e * 4)), respawn: 1e9, agg: 120, eq: .5, neq: 1, minR: 1 }); m.hp = m.mhp = q.hp; m.name = m.d.n; m.o.scale.setScalar(1.45); m.H *= 1.45; m.h = m.H + .35; m.rng += .5; m.guar = 1; m.tag._h = null;
    fxBurst(m.o, (MATK[k] || {}).c || '#ffd98a', { pos: [0, .6, 0], n: 22, up: 1.8, sp: 2.4 }); EPICO.nombre('Apareció el guardián', '#ffd98a'); if (typeof SONIDO !== 'undefined') SONIDO.toca('jefe') }
  function cofre() {
    const D = dia(), pri = !D.h[G.map], seg = Math.round(G.t - E.t0), id = G.map, T0 = Math.floor(seg / 60) + ':' + String(seg % 60).padStart(2, '0'); D.h[id] = 1; D.n++; let tx = 'En ' + T0; const pr = [], PI = CUMBRE.premioIt, PM = CUMBRE.premioMat, z = MOBS[E.j].lv * (pri ? 90 : 25); S.z += z;
    if (pri) { S.mats.temple = (S.mats.temple || 0) + 3; S.cris = (S.cris || 0) + 15; let t = 0; F.ETAPAS.forEach((e, i) => { if (e.lv <= Math.min(S.L, MOBS[E.j].lv + 4)) t = i }); const it = F.nuevo(F.SLOT_K[Math.floor(Math.random() * F.SLOT_K.length)], t, 2); if (S.inv.length < F.BAG) { F.guardaEn(it); pr.push(PI(it)) } pr.push(PM('temple', '×3', 'Piedras de Temple'), PM('i:gema', '×15', 'Cristales')) } else tx += '. El cofre grande vuelve mañana'; pr.push(PM('i:moneda', z.toLocaleString('de-DE'), 'Zeny'));
    save(); updHud(true); setTimeout(() => { if (G.map === id) CUMBRE.panelFin(`<b>${esc(MAPAS[id].n)}, completa</b><small>${tx}</small>`, [['Volver a Lumen', () => travel('lumen', 0, 6)], ['Seguir aquí', () => { }]], pr) }, 2600) }
  const cm = changeMap; changeMap = function (id) { const r = cm.apply(this, arguments), j = jefeDe(id); E = j ? { j, p: 0, n: 0, t0: G.t } : null; pinta(); return r };
  const km = killMob; killMob = function (m) { const ya = !m || m.dead, r = km.apply(this, arguments); try { if (ya || !E || E.p > 2) return r;
    if (m.k === E.j && !m.guar) { const todo = E.p === 2; E.p = 3; pinta(1); if (todo) cofre(); setTimeout(() => { E && E.p === 3 && (E = { j: E.j, p: 0, n: 0, t0: G.t }, pinta()) }, 9000) }
    else if (E.p === 0) { if (++E.n >= N) { E.p = 1; pinta(1); setTimeout(() => { if (E && E.p === 1) guardian() }, 900) } else pinta() } else if (E.p === 1 && m.guar) { E.p = 2; pinta(1) } } catch (e) { console.warn('tramos', e) } return r };
  return { get E() { return E }, dia };
})();
