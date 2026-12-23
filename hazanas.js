/* Hazañas: la suerte de las armas ocultas, sus poderes en combate y las auras que se ganan jugando. */
const HAZ = (() => {
  const F = FORJA, EX = { n: 0, cola: [] };
  const datos = () => { if (!S.hz) { S.hz = { leg: 0, jefes: 0, insp: 0 }; for (const k in S.kills || {}) if (MOBS[k] && MOBS[k].boss) S.hz.jefes += S.kills[k] } return S.hz };
  const maest = () => Math.min(10, Math.floor(Math.sqrt((S.fxp || 0) / 3)));

  // ---------- auras nuevas en el vestidor: las de armas ocultas son secretas hasta que salen ----------
  for (const k in OCULTAS) { const D = OCULTAS[k], id = 'oc_' + k, mia = () => G.prueba || (S && S.own && S.own['aura:' + id]);
    AURAS[id] = { c: D.c, src: 'oculta', get n() { return mia() ? D.aura[0] : '¿¿¿ ???' }, get d() { return mia() ? D.aura[1] + ' Despertó al forjar ' + D.n + '.' : 'Duerme dentro de un arma oculta. Solo aparece al forjar, y muy rara vez.' } } }
  AURAS.astral = { n: 'Forja Astral', c: '#ffe27a' };
  Object.assign(AURAS.forjador, { d: 'Forja 3 piezas Legendarias y llega a maestría de forja 10.' });
  Object.assign(AURAS.astral, { d: 'Lleva un arma de etapa Astral, Legendaria, refinada a +10.' });
  Object.assign(AURAS.leyenda, { d: 'Despierta una clase oculta y refina un arma oculta a +10.' });
  Object.assign(AURAS.ascension, { d: 'Llega a nivel 60 con tu segunda clase.' });
  const META = {
    forjador: () => [['Legendarias forjadas', datos().leg, 3], ['Maestría de forja', maest(), 10]],
    astral: () => { const w = S.eq && S.eq.arma, ok = w && w.q !== 4 && w.t === 7; return [['Arma Astral equipada', ok ? 1 : 0, 1], ['Legendaria', ok && w.q === 3 ? 1 : 0, 1], ['Refinado', ok ? w.r : 0, 10]] },
    cazador: () => [['Jefes derrotados', datos().jefes, 100]],
    leyenda: () => { const w = S.eq && S.eq.arma, ok = w && w.q === 4; return [['Clase oculta', ADV[S.cls] && ADV[S.cls].hidden ? 1 : 0, 1], ['Arma oculta equipada', ok ? 1 : 0, 1], ['Refinado', ok ? w.r : 0, 10]] },
    ascension: () => [['Nivel', S.L, 60], ['Segunda clase', ADV[S.cls] ? 1 : 0, 1]],
  };
  // las que piden cosas que el juego aún no tiene quedan anunciadas, sin prometer que ya se pueden ganar
  for (const k in AURAS) if (k !== 'none' && !META[k] && !/^(c|oc)_/.test(k)) AURAS[k].src = 'pronto';
  const avance = k => META[k] ? META[k]().map(([n, a, b]) => [n, Math.min(a, b), b]) : null;
  const lista = k => S.own['aura:' + k];
  // revisa las metas; si se cumplió una, la entrega con su ceremonia (nunca en medio de otra ni de la forja)
  function revisar() { if (document.querySelector("#regreso,#asc") || document.body.dataset.prog || !S || !G.started || G.cine || F.ui.busy || G.me.dead || !$i('win').hidden || document.body.matches('.heroe-on,.escena-on,.salon-on') || document.body.matches('.cumbre-on,.escena-on') || G.mobs.some(m => !m.dead && m.aggro && dist(m, G.me) < 12)) return;
    for (const k in META) if (!lista(k) && avance(k).every(([, a, b]) => a >= b)) { S.own['aura:' + k] = 1; S.o.aura = k; save(); const A = AURAS[k]; log('[Mundo] ' + S.name + ' ganó el aura ' + A.n + '!', 'wd');
      ASCENSO.escena({ c: A.c, k: 'Hazaña cumplida', h2: A.n, l: 'Todo Elarion lo verá', filas: [['Aura de hazaña', 'halo', A.n, A.d]], nota: 'Ya la llevas puesta. Reemplaza al aura de tu clase; puedes volver a ella en Equipo · Apariencia.', D: 6.2 }); return } }

  // ---------- suerte de la forja ----------
  // 0,3 % de base; la maestría suma hasta 0,5 % y cada pieza sin suerte deja 0,02 % de inspiración por etapa (forjar bronce en masa casi no ayuda)
  const suerte = () => Math.min(.25, .003 + maest() * .0005 + datos().insp * .0002);
  function tira(s, t = 0) { const h = datos(); if (s !== 'arma' || Math.random() >= suerte()) { h.insp += 1 + t; return null } h.insp = 0; const ten = new Set(F.todos().map(x => x.it.x).filter(Boolean)), L = Object.keys(OCULTAS), nue = L.filter(k => !ten.has(k)); return (nue.length ? nue : L)[Math.floor(Math.random() * (nue.length || L.length))] }
  const etapaDe = L => { let t = 0; F.ETAPAS.forEach((e, i) => { if (L >= e.lv) t = i }); return t };
  function revela(it) { const D = OCULTAS[it.x], k = 'oc_' + it.x; S.own['aura:' + k] = 1; S.o.aura = k; $i('win').hidden = true; F.ui.res = null; F.sync(false); save();
    log('[Mundo] ¡' + S.name + ' despertó un ARMA OCULTA: ' + F.nombre(it) + '!', 'wd');
    ASCENSO.escena({ c: D.c, k: 'Arma oculta despertada', h2: D.n, l: D.lema, golpes: 3, filas: [['Arma única · crece contigo', F.icono(it), F.nombre(it), 'Nunca queda vieja: sube de etapa con tu nivel.'], ['Poder oculto', 'estrella', D.ef, D.d], ['Aura despierta', 'halo', D.aura[0], D.aura[1]]], nota: 'Ya la llevas puesta. Cambia de forma si cambias de clase.', D: 6.2 }) }
  // las armas ocultas suben de etapa con tu nivel
  let lvV = 0; const _st = stats; stats = function () { if (S && S.eq && lvV !== S.L) { lvV = S.L; const t = etapaDe(S.L); let c = 0; for (const { it } of F.todos()) if (it.q === 4 && it.t < t) { it.t = t; c = 1 } if (c) { F.toca(); log('Tu arma oculta creció contigo: etapa ' + F.ETAPAS[t].n + '.', 'sys') } } return _st.apply(this, arguments) };

  // ---------- poderes en combate ----------
  // piezas de efecto con color propio (sin sumar luz: sobre pasto claro lo aditivo se quema en blanco)
  const normal = (c, op) => { const m = new T.MeshBasicMaterial({ color: lin(c), transparent: true, opacity: op, depthWrite: false, side: T.DoubleSide }); m.userData.done = 1; return m };
  function columna(p, modo, c1, c2, h, r, d) { const g = new T.Group(), keep = ticks; ticks = []; velo(g, modo, c1, c2, { h, r, r1: r, op: 1 }); const tk = ticks; ticks = keep; fx(p, g, d, (u, o) => { const t = performance.now() / 1000; tk.forEach(f => f(t)); const a = u < .2 ? EZ.o(u / .2) : 1 - Math.pow((u - .2) / .8, 2); o.scale.set(.4 + .6 * a, Math.max(.001, a), .4 + .6 * a) }) }
  function onda(p, c, r, d, q = [0, 0, 0]) { const m = new T.Mesh(new T.RingGeometry(.78, 1, 56), normal(c, .9)); m.rotation.x = -Math.PI / 2; m.position.set(q[0], .2, q[2]); fx(p, m, d, (u, o) => { o.scale.setScalar(.15 + EZ.o(u) * r); o.material.opacity = .9 * (1 - u * u) }) }
  function chispazo(p, c, n, v) { const m = new T.InstancedMesh(gema(.07), luz(c), n), V = [], M = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), x = new T.Vector3(), s = new T.Vector3(); m.frustumCulled = false; for (let i = 0; i < n; i++) { const a = i * 2.39996, k = .5 + Math.random() * .6; V.push([Math.sin(a) * v * k, 2 + Math.random() * 4, Math.cos(a) * v * k]) } fx(p, m, .75, (u, o) => { const t = u * .75; V.forEach((w, i) => { x.set(w[0] * t, .9 + w[1] * t - 5 * t * t, w[2] * t); e.set(t * 9 + i, t * 7, i); s.setScalar(Math.max(.01, 1 - u)); o.setMatrixAt(i, M.compose(x, q.setFromEuler(e), s)) }); o.instanceMatrix.needsUpdate = true }) }
  function rayo(p, a, b, c1, c2, r) { const A = new T.Vector3(...a), B = new T.Vector3(...b), L = A.distanceTo(B), n = Math.max(4, Math.round(L / .8)), C = new T.CurvePath(); let u = A.clone(); for (let i = 1; i <= n; i++) { const v = A.clone().lerp(B, i / n); if (i < n) v.add(new T.Vector3(Math.random() - .5, Math.random() - .5, Math.random() - .5).multiplyScalar(1.1)); C.add(new T.LineCurve3(u, v)); u = v } const g = new T.Group(); g.add(new T.Mesh(new T.TubeGeometry(C, n * 4, r, 5), normal(c1, .5)), new T.Mesh(new T.TubeGeometry(C, n * 4, r * .36, 5), luz(c2))); fx(p, g, .5, (k, o) => { o.visible = k < .18 || k > .28 && k < .62 || k > .7 && k < .85 }) }
  function tajo(p, c, rz, dl) { const s = new T.Shape(); for (let i = 0; i <= 30; i++) { const a = -1.25 + i / 30 * 2.5; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * 2, Math.sin(a) * 2) } for (let i = 30; i >= 0; i--) { const a = -1.25 + i / 30 * 2.5, w = 2 - .5 * Math.cos(a / 1.25 * Math.PI / 2); s.lineTo(Math.cos(a) * w, Math.sin(a) * w) } const G_ = new T.Group(), m = new T.Mesh(new T.ShapeGeometry(s), normal(c, .95)); m.position.x = -1.5; G_.add(m); G_.position.y = 1.1; fx(p, G_, .5 + dl, (u, o) => { const k = Math.max(0, (u - dl) / (1 - dl)); o.visible = k > 0; o.quaternion.copy(cam.quaternion); o.rotateZ(rz + Math.PI * (rz < 0)); o.position.set(0, 1.1, 0); o.translateX(-.6 + k * 1.4); o.scale.set(1, .4 + EZ.o(k) * .9, 1); m.material.opacity = .95 * (1 - k * k) }) }
  function poder(m) { const k = S.eq.arma.x, D = OCULTAS[k], me = G.me, p = new T.Group(); p.position.set(m.x, G.W.H(m.x, m.z), m.z); root.add(p);
    const cerca = (r, n) => G.mobs.filter(e => e !== m && !e.dead && Math.hypot(e.x - m.x, e.z - m.z) < r).sort((a, b) => dist(a, m) - dist(b, m)).slice(0, n || 9), m0 = stats(), cura = q => { const h = Math.round(m0.hp * q); me.hp = Math.min(m0.hp, me.hp + h); floatTxt(me.x, 2.1, me.z, '+' + h, 'heal') };
    floatTxt(m.x, m.H + 1.3, m.z, '¡' + D.ef + '!', 'crit'); let L = [];
    if (k === 'eclipse') { L = cerca(4); const g = new T.Group(); g.position.y = 2.3; const b = new T.Mesh(bola(.85), luz('#0a0508')), r = new T.Group(); r.add(new T.Mesh(toro(.92, .06, 48), luz(D.c2))); for (let i = 0; i < 16; i++) { const a = i / 16 * TAUC, h = i % 2 ? .35 : .75, e = new T.Mesh(espina(.09, h), luz(i % 2 ? D.c2 : D.c)); e.position.set(Math.cos(a) * (1 + h / 2), Math.sin(a) * (1 + h / 2), 0); e.rotation.z = a - Math.PI / 2; r.add(e) } g.add(b, r); fx(p, g, 1, (u, o) => { o.scale.setScalar(Math.max(.01, u < .25 ? EZ.b(u / .25) : u < .7 ? 1 : 1 - (u - .7) / .3)); r.quaternion.copy(cam.quaternion); r.rotateZ(u * 2) });
      columna(p, LLAMA, D.c, D.c2, 3.4, 1.5, 1.1); onda(p, D.c, 4, .75); onda(p, D.c2, 2.6, .5); chispazo(p, D.c2, 22, 5); L.forEach(e => dmgMob(e, 120)); dmgMob(m, 120) }
    else if (k === 'voragine') { L = cerca(8, 5); let a = m; rayo(p, [0, 9, 0], [0, .2, 0], D.c, D.c2, .14); for (const e of L) { rayo(p, [a.x - m.x, 1, a.z - m.z], [e.x - m.x, .9, e.z - m.z], D.c, D.c2, .11); onda(p, D.c, 1.1, .5, [e.x - m.x, 0, e.z - m.z]); a = e } columna(p, RAYO, D.c, '#ffffff', 4, .9, .7); onda(p, D.c, 2.8, .55); chispazo(p, D.c2, 18, 5); dmgMob(m, 110); L.forEach(e => dmgMob(e, 90)) }
    else if (k === 'carmesi') { tajo(p, D.c, .75, 0); tajo(p, '#8a0018', -.75, .1); tajo(p, D.c2, .05, .2); columna(p, LLAMA, '#b00018', D.c, 2.4, 1, .8); chispazo(p, D.c, 26, 5); if (me.P) columna(me.P.g, RAYO, D.c, D.c2, 2, .7, .9); dmgMob(m, 170); cura(.07) }
    else if (k === 'nihil') { L = cerca(6); const b = new T.Mesh(bola(.75), luz('#050208')), q = new T.Mesh(new T.RingGeometry(.85, 1.5, 48), normal(D.c, .85)), z = new T.Mesh(toro(.82, .05, 48), luz(D.c2)), g = new T.Group(); q.rotation.x = z.rotation.x = -1.25; g.position.y = 1.5; g.add(b, q, z); fx(p, g, 1.1, (u, o) => { o.scale.setScalar(Math.max(.01, u < .2 ? EZ.b(u / .2) : u < .65 ? 1 : Math.pow(1 - (u - .65) / .35, 2))); o.rotation.y = u * 5 });
      const f = new T.Mesh(new T.RingGeometry(.95, 1, 64), normal(D.c, .8)); f.rotation.x = -Math.PI / 2; f.position.y = .08; fx(p, f, .6, (u, o) => { o.scale.setScalar(5.5 * (1 - EZ.i(u)) + .1) }); columna(p, LLAMA, '#3a0c9c', '#c48aff', 2.6, 1.4, 1.1); chispazo(p, '#b06bff', 18, 3.5);
      for (const e of L) if (!e.d.boss) { e.x += (m.x - e.x) * .65; e.z += (m.z - e.z) * .65 } dmgMob(m, 130); L.forEach(e => dmgMob(e, 110)) }
    else { L = cerca(4); columna(p, RAYO, '#12c8a4', '#ffd0f0', 5, 1.7, 1.2); columna(p, LLAMA, '#0cb894', '#ff9ede', 3, 1.3, 1.1); onda(p, D.c, 4, .8); onda(p, '#ff9ede', 2.8, .6); chispazo(p, '#ffffff', 18, 3.5); if (me.P) columna(me.P.g, RAYO, '#12c8a4', '#ffffff', 2.2, .8, 1); dmgMob(m, 120); L.forEach(e => dmgMob(e, 90)); cura(.05); me.sp = Math.min(m0.sp, me.sp + Math.round(m0.sp * .08)) }
    fx(root, p, 1.8, () => {}) }
  let dentro = false, prox = 0; const _dm = dmgMob; dmgMob = function (m) { const r = _dm.apply(this, arguments); const w = S.eq && S.eq.arma; if (!dentro && w && w.q === 4 && OCULTAS[w.x] && m && !m.dead && G.t > prox && Math.random() < .16) { prox = G.t + 1.2; dentro = true; try { poder(m) } catch (e) { console.warn('poder', e) } dentro = false } return r };
  const _k = killMob; killMob = function (m) { const j = m && m.d && m.d.boss; if (j) datos().jefes++; return _k.apply(this, arguments) };
  setInterval(() => { try { revisar() } catch (e) { console.warn('hazañas', e) } }, 2500);
  return { datos, suerte, tira, revela, avance, revisar, etapaDe, poder };
})();
