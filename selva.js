// selva.js — región 66–74: Selva Velada y su mazmorra, el Santuario de las Mil Raíces.
// Selva de niebla con ceibas gigantes, guardianes de piedra dormidos y flores del tamaño de una carreta; adentro del santuario,
// un templo que las raíces tomaron hace siglos y donde la savia todavía alumbra. Se entra desde el este de la Estepa de los Gigantes.
(() => {
  // ---------- materiales ----------
  Object.assign(MATS, {
    seda_velo: { n: 'Seda del Velo', c: '#d8ece4' },
    escama_jade: { n: 'Escama de Jade', c: '#5cc890' },
    resina_viva: { n: 'Resina Viva', c: '#ffb84a' },
    semilla_anciana: { n: 'Semilla Anciana', c: '#c8a060' },
    corazon_raiz: { n: 'Corazón de la Raíz Madre', c: '#ffc860' },
  });
  // ---------- monstruos ----------
  const M = {
    avispon_velo: { n: 'Avispón del Velo', tier: 'basico', hab: 'selva', lv: 66, xp: 2550, g: [44, 72], sp: 105, r: 15, agg: 180, drops: [['resina_viva', .3], ['seda_velo', .15]], eq: .05, x: ['viento', 'insecto', 'p'] },
    sierpe_jade: { n: 'Sierpe de Jade', tier: 'medio', hab: 'selva', lv: 67, xp: 2750, g: [48, 78], sp: 85, r: 18, agg: 190, drops: [['escama_jade', .42], ['resina_viva', .12]], eq: .05, x: ['veneno', 'bestia', 'm'] },
    viuda_velo: { n: 'Viuda del Velo', tier: 'elite', hab: 'selva', lv: 69, xp: 3300, g: [58, 92], sp: 75, r: 22, agg: 210, drops: [['seda_velo', .55], ['escama_jade', .15], ['semilla_anciana', .03]], eq: .07, x: ['veneno', 'insecto', 'g'] },
    savia_errante: { n: 'Savia Errante', tier: 'medio', hab: 'santuario', lv: 69, xp: 3000, g: [52, 84], sp: 70, r: 16, agg: 190, drops: [['resina_viva', .5], ['seda_velo', .12]], eq: .05, x: ['tierra', 'elemental', 'm'] },
    centinela_raiz: { n: 'Centinela de Raíz', tier: 'elite', hab: 'santuario', lv: 71, xp: 3700, g: [64, 102], sp: 55, r: 22, agg: 210, drops: [['resina_viva', .4], ['seda_velo', .3], ['semilla_anciana', .05]], eq: .07, x: ['tierra', 'planta', 'g'] },
    xilantha: { n: 'Xilantha, Sierpe de las Mil Flores', tier: 'campo', hab: 'selva', lv: 73, xp: 124000, g: [7000, 9400], sp: 70, r: 44, agg: 290, boss: 1, respawn: 180, drops: [['escama_jade', 1, 4], ['seda_velo', 1, 4], ['semilla_anciana', 1]], eq: 1, neq: 3, x: ['veneno', 'dragon', 'g'] },
    ormadre: { n: 'Ormadre, la Raíz Madre', tier: 'mazmorra', hab: 'santuario', lv: 74, xp: 140000, g: [8200, 10800], sp: 50, r: 48, agg: 330, boss: 2, respawn: 300, drops: [['corazon_raiz', 1], ['semilla_anciana', 1, 3], ['resina_viva', 1, 6]], eq: 1, neq: 4, x: ['tierra', 'planta', 'g'] },
  };
  const VARB = { avispon_velo: [.92, 1.08], sierpe_jade: [1, 1.05], viuda_velo: [1.15, 1.1], savia_errante: [.95, 1.1], centinela_raiz: [1.3, 1.05], xilantha: [1, 1.05], ormadre: [1.05, 1] };
  for (const k in M) { const d = M[k], r = BAL.R[d.tier], m = BAL.mob(d.lv, d.tier, VARB[k]); d.hp = m.hp; d.atk = m.atk; d.xp = Math.round(d.xp * r.xp); d.g = d.g.map(x => Math.round(x * r.z)); d.bal = 1; MOBS[k] = d }
  Object.assign(MOBGLB.VAR, {
    avispon_velo: { b: 'abejon', d: '#1a3a34', l: '#d8f0c8', glow: '#a8ffd0' }, sierpe_jade: { b: 'serpiente', d: '#0e4a34', l: '#8ae0a8', glow: '#ffc860' },
    viuda_velo: { b: 'aranya', d: '#1a2e38', l: '#d8ece8', glow: '#ff8ac8' }, savia_errante: { b: 'espectro', d: '#6a3c10', l: '#ffd890', glow: '#ffb84a' },
    centinela_raiz: { b: 'raiz', d: '#3a2a1c', l: '#a08058', glow: '#ffb84a' }, xilantha: { b: 'serpiente', d: '#5a1c4a', l: '#f0a0d0', glow: '#ffd070' },
    ormadre: { b: 'raiz', d: '#3a2418', l: '#c8a070', glow: '#ffc860' },
  });
  for (const k in M) if (!MOBGLB.ids.includes(k)) MOBGLB.ids.push(k);
  Object.assign(MH, { avispon_velo: 2.0, sierpe_jade: 2.0, viuda_velo: 2.1, savia_errante: 2.3, centinela_raiz: 3.3, xilantha: 4.3, ormadre: 5.6 });
  for (const k in M) { MOBX[k] = M[k].x; delete M[k].x; const v = MOBGLB.VAR[k]; if (MATK[v.b]) MATK[k] = Object.assign({}, MATK[v.b], { c: v.glow || v.l }) }
  Object.assign(CARDS, {
    avispon_velo: { slot: 'acc', d: '+4% de crítico.' }, sierpe_jade: { slot: 'acc', d: '+5 AGI y +3% de esquiva.' }, viuda_velo: { slot: 'arma', d: '+8% de daño contra enemigos envenenados.' },
    savia_errante: { slot: 'cuerpo', d: 'Regeneras vida 20% más rápido.' }, centinela_raiz: { slot: 'cuerpo', d: '+6% de vida máxima y +4% DEF.' },
    xilantha: { slot: 'arma', d: '+6 DES y 5% de probabilidad de envenenar.' }, ormadre: { slot: 'cuerpo', d: '+12% de vida máxima y +10% a la curación que recibes.' },
  });

  // ---------- mapas ----------
  MAPAS.selva = { n: 'Selva Velada', tipo: 'campo', w: 240, h: 240, seed: 111, kits: ['selva'], amp: 3.6, lv: '66–74',
    cielo: ['#3f8ca4', '#d4e8d0'], niebla: ['#9cc6b4', 30, 150], sol: .95,
    suelo: ['#54744a', '#6c8c56'], sueloTipo: 'pasto', camino: '#5e5440', hojarasca: ['#8a6a34', '#6a7a38', '#a8823c', '#4c5c30', '#7a4a34'],
    caminos: [[[-120, 0], [-70, 12], [-20, -4], [10, -50], [0, -120]], [[-20, -4], [36, 24], [76, 72]]],
    claro: { x: 76, z: 72, r: 24, pz: ['selva', 'guardian', 2] }, lago: { x: -44, z: 66, r: 19, c: '#2a7a70' }, orilla: '#7e7450',
    bruma: 30, pozas: 14, secos: 0, pozaC: ['#1e5a50', '#a8dcc0', '#ffe8a0', '#8affc0'], tintes: { roca: '#a8b89a' },
    portales: [{ x: -116, z: 0, a: 'estepa', tx: 108, tz: 8, n: 'Estepa de los Gigantes' }, { x: 0, z: -116, a: 'santuario', tx: 0, tz: 64, n: 'Santuario de las Mil Raíces' }],
    mobs: [['avispon_velo', 18], ['sierpe_jade', 14], ['viuda_velo', 10], ['xilantha', 1, { x: 76, z: 72 }]],
    borde: { ceiba: 165, hojota: 60, roca_selva: 50 },
    deco: { ceiba: 115, helecho: 460, hojota: 270, orquidea: 260, arbusto_selva: 130, velo_hongo: 60, roca_selva: 80, guardian_solo: 12, flor_reina: 20, tronco: 26 },
    spawn: [-108, 0] };
  MAPAS.santuario = { n: 'Santuario de las Mil Raíces', tipo: 'mazmorra', estilo: 'salas', kits: ['raices'], w: 100, h: 150, seed: 113, amp: 0, lv: '69–74',
    cielo: ['#0e1a14', '#2c3a24'], niebla: ['#26331f', 24, 108], sol: .8, luz: '#ffb84a', antorcha: '#ffc070', piedra: '#6c7660', muro: '#c8d0b4', estandarte: '#3f6a3a', runa: '#ffc860',
    suelo: ['#434a38', '#565e46'], camino: '#5e6650',
    caminos: [[[0, 75], [0, -75]]],
    portales: [{ x: 0, z: 70, a: 'selva', tx: 0, tz: -108, n: 'Selva Velada' }],
    mobs: [['savia_errante', 14], ['centinela_raiz', 14], ['ormadre', 1, { x: 0, z: -58 }]],
    piso: { t: 'raices', c: ['#7c8470', '#b08a48', '#4c5e30', '#54462f'], m: 20, k: .84, r: .8, me: .04 },
    // atrio → nave con dos claustros (las raíces cierran un lado distinto cada vez) → cámara del corazón
    sala: { kit: 'raices', pared: ['pared1', 'pared2', 'pared1', 'pared3'], muros: [[-31, 38, 38, 'x'], [31, 38, 38, 'x'], [-22, 14, 22, 'z'], [22, 14, 22, 'z'], [-22, -20, 20, 'z'], [22, -20, 20, 'z'], [-33, -36, 34, 'x'], [33, -36, 34, 'x']],
      pilares: [[-13, 54], [13, 54], [-11, 28], [11, 28], [-11, 8], [11, 8], [-11, -14], [11, -14], [-16, -50], [16, -50]],
      piezas: [['altar', -34, 57, .4, 1.15, 2.6], ['nudo', 33, 58, 0, 1.15, 2.6], ['capullo', -42, 18, 0, 1.15, 1.9], ['capullo', -36, 5, 1, .9, 1.5], ['nudo', -38, -16, 1.2, 1.2, 2.7], ['altar', 40, 14, -1.2, 1.15, 2.6], ['capullo', 36, -6, 2, 1.1, 1.8], ['capullo', 43, -18, .6, .85, 1.4], ['capullo', -30, -60, .3, 1.35, 2.2], ['capullo', 30, -60, 1.3, 1.35, 2.2], ['nudo', -42, -48, 2, 1, 2.3], ['nudo', 42, -48, .5, 1, 2.3]] },
    deco: {},
    spawn: [0, 62] };
  Object.assign(DECO, {
    ceiba: ['selva', ['ceiba1', 'ceiba2'], 1.2, [1.1, 1.65], null, 1, 1],
    helecho: ['selva', ['helecho1', 'helecho2'], 0, [.9, 1.55], null, 0, 1],
    hojota: ['selva', ['hojota1', 'hojota2'], 0, [.9, 1.55], null, 0, 1],
    orquidea: ['selva', ['orquidea1', 'orquidea2'], 0, [.9, 1.5], null, 0, 0],
    velo_hongo: ['selva', ['velo'], 0, [.8, 1.7], '#ffd890', 0, 0],
    guardian_solo: ['selva', ['guardian1', 'guardian2'], 1.4, [.7, 1.1], null, 1, 1],
    flor_reina: ['selva', ['flor_reina'], .7, [.5, .8], null, 0, 1],
    arbusto_selva: ['natura', ['arbusto1', 'arbusto2'], 0, [.7, 1.3], '#7fb088', 0, 1],
    roca_selva: ['natura', ['roca1', 'roca2', 'roca3'], .7, [.5, 1.5], '#a8b89a', 0, 1],
  });
  PASTO_CFG.selva = { d: 4.6, h: [.34, .6], c: ['#345c54', '#6ea48c'] };
  if (typeof FLORES !== 'undefined') FLORES.selva = .03;
  // portal nuevo al este de la Estepa de los Gigantes
  const es = MAPAS.estepa; if (es && !es.portales.some(p => p.a === 'selva')) { es.portales.push({ x: 116, z: 8, a: 'selva', tx: -108, tz: 0, n: 'Selva Velada' }); es.caminos.push([[0, 6], [58, -8], [116, 8]]) }
  // bruma baja: velos anchos que se arrastran entre los árboles (una sola malla instanciada para todo el mapa). mp.bruma = cuántos · mp.brumaC = color
  let TB = null; const texBruma = () => TB || (TB = canvasTex(256, 128, g => { let sd = 9; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 34; i++) { const q = 18 + r() * 34, x = q + 3 + r() * (250 - 2 * q), y = q + 3 + r() * (122 - 2 * q), gr = g.createRadialGradient(x, y, 0, x, y, q); gr.addColorStop(0, 'rgba(255,255,255,.17)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 128) } }));
  // hojas caídas sobre el camino y el claro: hojitas acostadas, todas en un solo dibujo. mp.hojarasca = colores
  const hojas = (W, mp) => { let sd = mp.seed * 733; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647, P = [], N = GFX.movil ? 500 : 1100;
    const T_ = mp.caminos.flatMap(c => c.slice(1).map((b, i) => [c[i], b, Math.hypot(b[0] - c[i][0], b[1] - c[i][1])])), LT = T_.reduce((a, q) => a + q[2], 0), nc = mp.claro ? Math.round(N * .28) : 0;
    for (const [a, b, l] of T_) for (let i = 0, n = Math.round((N - nc) * l / LT); i < n; i++) { const t = R(), e = (R() + R() - 1) * (mp.hojaA || 4.2), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; P.push([a[0] + (b[0] - a[0]) * t + nx * e, a[1] + (b[1] - a[1]) * t + nz * e]) }
    for (let i = 0; i < nc; i++) { const a = R() * 6.28, r = mp.claro.r * (.35 + .6 * Math.sqrt(R())); P.push([mp.claro.x + Math.cos(a) * r, mp.claro.z + Math.sin(a) * r]) }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([0, 0, -.5, .2, .05, -.08, 0, 0, -.05, -.2, .05, -.08, .13, .04, .28, -.13, .04, .28, 0, .02, .5], 3)); g.setIndex([0, 2, 1, 0, 3, 2, 1, 2, 4, 2, 3, 5, 2, 6, 4, 2, 5, 6]); g.computeVertexNormals();
    const m = new T.MeshStandardMaterial({ roughness: .9, side: T.DoubleSide }), im = new T.InstancedMesh(g, m, P.length), M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), V = new T.Vector3(), S = new T.Vector3(), C = mp.hojarasca.map(c => new T.Color(c).convertSRGBToLinear()), cc = new T.Color(); m.userData.done = 1;
    P.forEach(([x, z], i) => { const e = .3, k = .3 + R() * .34; E.set(Math.atan2(W.H(x, z + e) - W.H(x, z - e), 2 * e) * -1 + (R() - .5) * .3, R() * 6.28, 0, 'YXZ'); V.set(x, W.H(x, z) + .035, z); im.setMatrixAt(i, M.compose(V, Q.setFromEuler(E), S.set(k, k, k))); im.setColorAt(i, cc.copy(C[(R() * C.length) | 0]).multiplyScalar(.75 + R() * .5)) });
    im.receiveShadow = true; im.frustumCulled = false; im.name = 'hojarasca'; W.g.add(im) };
  const base = buildMap;
  buildMap = function (id) {
    const W = base(id), mp = MAPAS[id]; if (mp.hojarasca) hojas(W, mp); if (!mp.bruma) return W; const N = GFX.movil ? Math.round(mp.bruma * .6) : mp.bruma, geo = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), uT = { value: 0 };
    const m = new T.MeshBasicMaterial({ map: texBruma(), color: new T.Color(mp.brumaC || '#d4ece0').convertSRGBToLinear(), transparent: true, opacity: .4, depthWrite: false }); m.userData.done = 1; m.onBeforeCompile = q => { q.vertexShader = 'varying vec2 vB;\n' + q.vertexShader.replace('#include <begin_vertex>', 'vB = uv;\n#include <begin_vertex>'); q.fragmentShader = 'varying vec2 vB;\n' + q.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n{ vec2 e = abs(vB - .5) * 2.; diffuseColor.a *= 1. - smoothstep(.35, .98, length(e)); }') }; m.customProgramCacheKey = () => 'bruma';
    const im = new T.InstancedMesh(geo, m, N), M = new T.Matrix4(), Q = new T.Quaternion(), P = new T.Vector3(), S = new T.Vector3(), Y = new T.Vector3(0, 1, 0), L = []; let sd = mp.seed * 331; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < N; i++) { const x = (R() - .5) * mp.w * .92, z = (R() - .5) * mp.h * .92; L.push({ x, z, a: R() * .6 - .3, w: 30 + R() * 22, h: 13 + R() * 9, v: .25 + R() * .4, f: R() * 6.28, y: 2 + R() * 1.2 }) }
    // cada velo va sobre la loma más alta que toca: si se hunde en el suelo, se ve un corte recto
      for (const q of L) { let m = -9; for (let i = -3; i <= 3; i++) for (let j = -2; j <= 2; j++) { const u = i / 3 * (q.w * .46 + 6), v = j / 2 * (q.h * .46 + 5), c = Math.cos(q.a), s = Math.sin(q.a); m = Math.max(m, W.H(q.x + u * c + v * s, q.z - u * s + v * c)) } q.y = m + .5 + q.y * .3 }
    const pon = t => { L.forEach((q, i) => { const x = q.x + Math.sin(t * q.v * .12 + q.f) * 9, z = q.z + Math.cos(t * q.v * .09 + q.f) * 6; P.set(x, q.y, z); Q.setFromAxisAngle(Y, q.a); M.compose(P, Q, S.set(q.w, 1, q.h)); im.setMatrixAt(i, M) }); im.instanceMatrix.needsUpdate = true }; pon(0);
    im.frustumCulled = false; im.renderOrder = 3; im.name = 'bruma'; W.g.add(im); let u = 0; ticks.push(t => { if (t - u < .05) return; u = t; pon(t) }); return W;
  };
})();
