// aeris.js — región 74–84: Islas de Aeris y su mazmorra, el Observatorio Roto.
// Un archipiélago de mármol y pasto que flota sobre un mar de nubes; arriba, el observatorio desde donde alguien miró demasiado el cielo. Se entra por el sur de la Selva Velada.
(() => {
  // ---------- materiales ----------
  Object.assign(MATS, {
    pluma_nube: { n: 'Pluma de Nube', c: '#dcecff' },
    marmol_celeste: { n: 'Mármol Celeste', c: '#c8d4ee' },
    polvo_estelar: { n: 'Polvo Estelar', c: '#ffe08a' },
    lente_astral: { n: 'Lente Astral', c: '#8adcff' },
    ojo_cielo: { n: 'Ojo del Cielo Roto', c: '#5a8aff' },
  });
  // ---------- monstruos ----------
  const M = {
    medusa_nube: { n: 'Medusa de Nube', tier: 'basico', hab: 'aeris', lv: 74, xp: 3300, g: [56, 90], sp: 75, r: 16, agg: 170, drops: [['pluma_nube', .3], ['polvo_estelar', .12]], eq: .05, x: ['viento', 'elemental', 'm'] },
    zorro_viento: { n: 'Zorro del Viento', tier: 'medio', hab: 'aeris', lv: 76, xp: 3600, g: [62, 98], sp: 115, r: 18, agg: 200, drops: [['pluma_nube', .42], ['polvo_estelar', .1]], eq: .05, x: ['viento', 'bestia', 'm'] },
    coloso_marmol: { n: 'Coloso de Mármol', tier: 'elite', hab: 'aeris', lv: 78, xp: 4300, g: [74, 118], sp: 55, r: 24, agg: 200, drops: [['marmol_celeste', .55], ['polvo_estelar', .15], ['lente_astral', .03]], eq: .07, x: ['sagrado', 'elemental', 'g'] },
    astronomo_errante: { n: 'Astrónomo Errante', tier: 'medio', hab: 'observatorio', lv: 78, xp: 3950, g: [68, 108], sp: 70, r: 16, agg: 200, drops: [['polvo_estelar', .5], ['pluma_nube', .12]], eq: .05, x: ['sagrado', 'nomuerto', 'm'] },
    guardian_armilar: { n: 'Guardián Armilar', tier: 'elite', hab: 'observatorio', lv: 80, xp: 4800, g: [82, 130], sp: 55, r: 24, agg: 210, drops: [['marmol_celeste', .4], ['polvo_estelar', .3], ['lente_astral', .05]], eq: .07, x: ['sagrado', 'elemental', 'g'] },
    aeryon: { n: 'Aeryon, Dragón de las Nubes', tier: 'campo', hab: 'aeris', lv: 82, xp: 168000, g: [9200, 12200], sp: 75, r: 46, agg: 300, boss: 1, respawn: 180, drops: [['pluma_nube', 1, 4], ['marmol_celeste', 1, 4], ['lente_astral', 1]], eq: 1, neq: 3, x: ['viento', 'dragon', 'g'] },
    azimar: { n: 'Azimar, el Astrónomo Ciego', tier: 'mazmorra', hab: 'observatorio', lv: 84, xp: 190000, g: [10600, 14000], sp: 60, r: 40, agg: 330, boss: 2, respawn: 300, drops: [['ojo_cielo', 1], ['lente_astral', 1, 3], ['polvo_estelar', 1, 6]], eq: 1, neq: 4, x: ['sagrado', 'nomuerto', 'g'] },
  };
  const VARB = { medusa_nube: [.92, 1.08], zorro_viento: [1, 1.08], coloso_marmol: [1.3, 1.05], astronomo_errante: [.92, 1.12], guardian_armilar: [1.3, 1.05], aeryon: [1.05, 1.05], azimar: [1.02, 1.05] };
  for (const k in M) { const d = M[k], r = BAL.R[d.tier], m = BAL.mob(d.lv, d.tier, VARB[k]); d.hp = m.hp; d.atk = m.atk; d.xp = Math.round(d.xp * r.xp); d.g = d.g.map(x => Math.round(x * r.z)); d.bal = 1; MOBS[k] = d }
  Object.assign(MOBGLB.VAR, {
    medusa_nube: { b: 'medusa', d: '#5a8ad0', l: '#ffffff', glow: '#a8dcff' }, zorro_viento: { b: 'lobo', d: '#7a9ed8', l: '#ffffff', glow: '#3ac0ff' }, coloso_marmol: { b: 'golem', d: '#8a86a0', l: '#ffffff', glow: '#8ae0ff' },
    astronomo_errante: { b: 'espectro', d: '#141c48', l: '#8aa8f0', glow: '#9adcff' }, guardian_armilar: { b: 'golem', d: '#1c2858', l: '#8aa4e0', glow: '#a8f0ff' }, aeryon: { b: 'dragon', d: '#6a86c0', l: '#ffffff', glow: '#8ad8ff' }, azimar: { b: 'varkh', d: '#141c48', l: '#b8ccf8', glow: '#8adcff' },
  });
  for (const k in M) if (!MOBGLB.ids.includes(k)) MOBGLB.ids.push(k);
  Object.assign(MH, { medusa_nube: 2.5, zorro_viento: 1.9, coloso_marmol: 3.5, astronomo_errante: 2.5, guardian_armilar: 3.5, aeryon: 5.2, azimar: 4.6 });
  for (const k in M) { MOBX[k] = M[k].x; delete M[k].x; const v = MOBGLB.VAR[k]; if (MATK[v.b]) MATK[k] = Object.assign({}, MATK[v.b], { c: v.glow || v.l }) }
  MATK.azimar = Object.assign({}, MATK.varkh, { c: '#8adcff', s: ['pound', 'crystalrain', .55] });
  Object.assign(CARDS, {
    medusa_nube: { slot: 'acc', d: '+6% de daño mágico.' }, zorro_viento: { slot: 'acc', d: '+6 AGI y +4% de velocidad de ataque.' }, coloso_marmol: { slot: 'cuerpo', d: '+8% DEF y +4% de vida máxima.' },
    astronomo_errante: { slot: 'arma', d: '+5 INT y +3% de crítico.' }, guardian_armilar: { slot: 'cuerpo', d: 'Recibes 6% menos de daño de jefes.' },
    aeryon: { slot: 'arma', d: '+10% de daño a distancia y +5 DES.' }, azimar: { slot: 'arma', d: '+12% de daño mágico y +6 INT.' },
  });

  // ---------- mapas ----------
  MAPAS.aeris = { n: 'Islas de Aeris', tipo: 'campo', w: 240, h: 240, seed: 127, kits: ['aeris'], amp: 2.4, lv: '74–84',
    cielo: ['#4a90e0', '#e4f0ff'], niebla: ['#b0caec', 60, 220], sol: 1.08,
    suelo: ['#547852', '#6e8e5e'], sueloTipo: 'pasto', camino: '#a8a2b4', via: ['#857f94', '#a8a2b2', '#565c74'], risco: '#a09c98', nubes: ['#86acdc', '#c4d4ea'], hojarasca: ['#f0a8c0', '#f8d8e0', '#f0d080', '#c8d0f4'],
    vacio: 1, simas: [[-58, -50, 21], [64, -32, 20], [-22, 66, 22], [-88, 78, 11], [96, 24, 10]], islotes: 16,
    caminos: [[[0, -102], [10, -56], [-6, -8], [-52, 14], [-102, 22]], [[-6, -8], [28, 30], [70, 66]]], caminoA: 3.4,
    claro: { x: 70, z: 66, r: 24, pz: ['aeris', 'columna', 2] }, tintes: { roca: '#d0ccdc' },
    portales: [{ x: 0, z: -100, a: 'selva', tx: 8, tz: 108, n: 'Selva Velada' }, { x: -100, z: 22, a: 'observatorio', tx: 0, tz: 64, n: 'Observatorio Roto' }],
    mobs: [['medusa_nube', 18], ['zorro_viento', 14], ['coloso_marmol', 10], ['aeryon', 1, { x: 70, z: 66 }]],
    deco: { nubal: 120, campanula: 560, algodon: 70, arbusto_aeris: 90, roca_aeris: 60, cristal_cielo: 34, columna_aeris: 16 },
    spawn: [0, -92] };
  MAPAS.aeris.planas = MAPAS.aeris.simas.map(([x, z, r]) => ({ x, z, r: r + 3 }));
  MAPAS.observatorio = { n: 'Observatorio Roto', tipo: 'mazmorra', estilo: 'salas', kits: ['observatorio'], w: 100, h: 150, seed: 131, amp: 0, lv: '78–84',
    cielo: ['#0c1230', '#2c3c78'], niebla: ['#1c2650', 26, 112], sol: .85, luz: '#ffd890', mota: '#cfe4ff', antorcha: '#ffd890', piedra: '#8a90b0', muro: '#d0d4e8', estandarte: '#2c4a9c', runa: '#8ad8ff',
    suelo: ['#3c4468', '#525c88'], camino: '#5c6690',
    caminos: [[[0, 75], [0, -75]]],
    portales: [{ x: 0, z: 70, a: 'aeris', tx: -90, tz: 20, n: 'Islas de Aeris' }],
    mobs: [['astronomo_errante', 14], ['guardian_armilar', 14], ['azimar', 1, { x: 0, z: -58 }]],
    piso: { t: 'astral', c: ['#969cb8', '#b8924c', '#36426e', '#7a84a4'], m: 20, k: .8, r: .62, me: .08 },
    // vestíbulo → sala de los globos y sala de lectura → gran planetario → cámara del astrolabio
    sala: { kit: 'observatorio', pared: ['pared1', 'pared3', 'pared2', 'pared3'], muros: [[-32, 42, 36, 'x'], [32, 42, 36, 'x'], [-19, 21, 20, 'z'], [19, 21, 20, 'z'], [-34, -2, 32, 'x'], [34, -2, 32, 'x'], [-30, -38, 40, 'x'], [30, -38, 40, 'x']],
      pilares: [[-12, 56], [12, 56], [-12, 34], [12, 34], [-14, 6], [14, 6], [-26, -20], [26, -20], [-14, -30], [14, -30], [-17, -52], [17, -52]],
      piezas: [['telescopio', -34, 58, .7, 1.25, 2.6], ['escritorio', 33, 60, -.3, 1.2, 2.4], ['globo', -38, 22, 0, 1.3, 2.1], ['globo', -29, 10, 1, .9, 1.5], ['escritorio', 33, 24, 1.3, 1.2, 2.4], ['escritorio', 40, 12, -1.6, 1.1, 2.2], ['orrery', -36, -20, 0, 1.25, 1.9], ['orrery', 36, -20, 1, 1.25, 1.9], ['telescopio', -36, -58, .9, 1.3, 2.7], ['telescopio', 36, -58, -.9, 1.3, 2.7], ['globo', -43, -44, .4, .9, 1.5], ['globo', 43, -44, 2, .9, 1.5]] },
    deco: {},
    spawn: [0, 62] };
  Object.assign(DECO, {
    nubal: ['aeris', ['nubal1', 'nubal2', 'nubal3'], .55, [.85, 1.3], null, 1, 1],
    campanula: ['aeris', ['campanula1', 'campanula2'], 0, [.9, 1.6], null, 0, 0],
    algodon: ['aeris', ['algodon'], 0, [.45, .8], null, 0, 0],
    cristal_cielo: ['aeris', ['cristal_cielo'], .5, [.6, 1.2], null, 0, 1],
    columna_aeris: ['aeris', ['columna1', 'columna2'], .9, [.75, 1], null, 1, 1],
    arbusto_aeris: ['natura', ['arbusto1', 'arbusto2'], 0, [.6, 1.1], '#d8f0c8', 0, 1],
    roca_aeris: ['natura', ['roca1', 'roca2', 'roca3'], .7, [.5, 1.3], '#d0ccdc', 0, 1],
  });
  PASTO_CFG.aeris = { d: 5.4, h: [.28, .46], c: ['#38685a', '#7aa87c'] };
  if (typeof FLORES !== 'undefined') FLORES.aeris = .05;
  const se = MAPAS.selva; if (se && !se.portales.some(p => p.a === 'aeris')) { se.portales.push({ x: 8, z: 116, a: 'aeris', tx: 0, tz: -90, n: 'Islas de Aeris' }); se.caminos.push([[-20, -4], [6, 52], [8, 116]]) }

  // islotes que flotan: uno sobre cada sima y el resto alrededor del archipiélago; suben y bajan muy despacio
  // piedras al filo de cada acantilado (un solo dibujo): el borde deja de verse como un recorte
  const orilla = (W, mp, R) => { const P = [], C = W.cae, filo = (x0, z0, dx, dz, n) => { for (let i = 0; i < n; i++) if (C(x0 + dx * i * .5, z0 + dz * i * .5) > .015) return [x0 + dx * (i - .6) * .5, z0 + dz * (i - .6) * .5]; return null };
    for (const [x, z, r] of mp.simas || []) { const n = Math.round(r * 2.6); for (let i = 0; i < n; i++) if (R() < .72) { const a = (i + R() * .7) / n * 6.283, q = filo(x + Math.cos(a) * r * 1.4, z + Math.sin(a) * r * 1.4, -Math.cos(a), -Math.sin(a), 60); if (q) P.push(q) } }
    if (mp.vacio) for (let i = 0, n = GFX.movil ? 150 : 230; i < n; i++) { const t = (i + R() * .7) / n * 4, k = Math.floor(t), u = (t - k - .5) * (mp.w - 14), e = mp.w / 2 - 17, q = k === 0 ? filo(u, -e, 0, -1, 32) : k === 1 ? filo(e, u, 1, 0, 32) : k === 2 ? filo(-u, e, 0, 1, 32) : filo(-e, -u, -1, 0, 32); if (q) P.push(q) }
    const g = new T.IcosahedronGeometry(1, 2), p = g.attributes.position, col = new Float32Array(p.count * 3), c1 = new T.Color(mp.risco).multiplyScalar(.8).convertSRGBToLinear(), c2 = new T.Color(mp.musgo || '#4f7a3c').convertSRGBToLinear(), t = new T.Color();
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), f = Math.max(Math.abs(x * .8 + z * .5), Math.abs(y), Math.abs(z * .85 - x * .5)), s = .78 / f * .6 + .4 + .1 * Math.sin(x * 5 + y * 3) * Math.cos(z * 4); p.setXYZ(i, x * s, y * s * .72, z * s); t.copy(c1).multiplyScalar(.75 + .3 * y).lerp(c2, Math.max(0, Math.min(.85, (y - .45) * 2.4))); col.set([t.r, t.g, t.b], i * 3) }
    g.setAttribute('color', new T.BufferAttribute(col, 3)); g.computeVertexNormals(); const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .95 }); m.userData.done = 1; const im = new T.InstancedMesh(g, m, P.length), M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler();
    P.forEach(([x, z], i) => { const s = .55 + R() * R() * 1.5; im.setMatrixAt(i, M.compose(new T.Vector3(x, W.H(x, z) - s * .22, z), Q.setFromEuler(E.set((R() - .5) * .5, R() * 6.28, (R() - .5) * .5)), new T.Vector3(s * (1 + R() * .7), s, s * (1 + R() * .5)))) }); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; im.name = 'orilla'; W.g.add(im) };
  const base = buildMap;
  buildMap = function (id) {
    const W = base(id), mp = MAPAS[id]; if (!mp.islotes) return W; let sd = mp.seed * 91; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647, L = [];
    const pon = (x, y, z, s) => { const m = KIT.put(W.g, 'aeris', R() < .5 ? 'islote1' : 'islote2', x, z, R() * 6.28, { y, s, sombra: false }); if (m) L.push([m, y, R() * 6.28, .25 + R() * .25]) };
    for (const [x, z, r] of mp.simas) if (r > 14) pon(x + (R() - .5) * 5, -9 - R() * 3, z + (R() - .5) * 5, r * .055);
    for (let i = 0; i < mp.islotes; i++) { const a = (i + R() * .6) / mp.islotes * 6.283, q = 1 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))); const d = mp.w / 2 * q + 16 + R() * 22; pon(Math.cos(a) * d, -8 + R() * 8, Math.sin(a) * d, 1.4 + R() * 1.4) }
    orilla(W, mp, R);
    let u = 0; ticks.push(t => { if (t - u < .03) return; u = t; for (const [m, y, f, v] of L) m.position.y = y + Math.sin(t * v + f) * .5 }); return W;
  };
})();
