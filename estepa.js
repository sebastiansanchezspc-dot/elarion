// estepa.js — región 58–66: Estepa de los Gigantes y su mazmorra, la Ciudadela de Bronce Vivo.
// Pastizal dorado con piedras paradas por gigantes; dentro de la ciudadela, máquinas de bronce que siguen de guardia.
// Se entra desde el este de las Marismas de Ónix.
(() => {
  // ---------- materiales ----------
  Object.assign(MATS, {
    bronce_vivo: { n: 'Bronce Vivo', c: '#d8944a' },
    hueso_gigante: { n: 'Hueso de Gigante', c: '#e8dcc0' },
    crin_dorada: { n: 'Crin Dorada', c: '#f0c050' },
    nucleo_coloso: { n: 'Núcleo del Coloso', c: '#5ae0e8' },
    corazon_bronce: { n: 'Corazón de Bronce', c: '#ffb050' },
  });
  // ---------- monstruos ----------
  const M = {
    lobo_estepa: { n: 'Lobo de Crin Dorada', tier: 'basico', hab: 'estepa', lv: 58, xp: 1650, g: [36, 60], sp: 110, r: 16, agg: 190, drops: [['crin_dorada', .4], ['colmillo', .3]], eq: .05, x: ['tierra', 'bestia', 'm'] },
    lanudo_estepa: { n: 'Lanudo Ancestral', tier: 'medio', hab: 'estepa', lv: 59, xp: 1800, g: [40, 64], sp: 55, r: 20, agg: 0, drops: [['crin_dorada', .35], ['hueso_gigante', .25]], eq: .05, x: ['tierra', 'bestia', 'g'] },
    gigante: { n: 'Gigante de la Estepa', tier: 'elite', hab: 'estepa', lv: 61, xp: 2200, g: [48, 78], sp: 65, r: 24, agg: 200, drops: [['hueso_gigante', .5], ['crin_dorada', .3], ['nucleo_coloso', .03]], eq: .07, x: ['tierra', 'humanoide', 'g'] },
    escaram_bronce: { n: 'Escarabajo de Bronce', tier: 'medio', hab: 'ciudadela', lv: 61, xp: 2000, g: [44, 70], sp: 65, r: 16, agg: 170, drops: [['bronce_vivo', .45], ['hueso_gigante', .1]], eq: .05, x: ['tierra', 'insecto', 'm'] },
    automata: { n: 'Autómata de Bronce', tier: 'elite', hab: 'ciudadela', lv: 63, xp: 2500, g: [54, 86], sp: 55, r: 20, agg: 200, drops: [['bronce_vivo', .55], ['nucleo_coloso', .05]], eq: .07, x: ['neutro', 'constructo', 'g'] },
    urgan: { n: 'Urgan, Pastor de Gigantes', tier: 'campo', hab: 'estepa', lv: 65, xp: 84000, g: [5400, 7200], sp: 60, r: 40, agg: 280, boss: 1, respawn: 180, drops: [['hueso_gigante', 1, 4], ['crin_dorada', 1, 4], ['nucleo_coloso', 1]], eq: 1, neq: 3, x: ['tierra', 'humanoide', 'g'] },
    karduun: { n: 'Karduun, el Coloso de Bronce', tier: 'mazmorra', hab: 'ciudadela', lv: 66, xp: 95000, g: [6400, 8400], sp: 55, r: 46, agg: 320, boss: 2, respawn: 300, drops: [['corazon_bronce', 1], ['nucleo_coloso', 1, 3], ['bronce_vivo', 1, 6]], eq: 1, neq: 4, x: ['fuego', 'constructo', 'g'] },
  };
  const VARB = { lobo_estepa: [.95, 1.05], lanudo_estepa: [1.3, .85], gigante: [1.25, 1.15], escaram_bronce: [1.05, 1], automata: [1.3, 1.1], urgan: [1, 1], karduun: [1, 1] };
  for (const k in M) { const d = M[k], r = BAL.R[d.tier], m = BAL.mob(d.lv, d.tier, VARB[k]); d.hp = m.hp; d.atk = m.atk; d.xp = Math.round(d.xp * r.xp); d.g = d.g.map(x => Math.round(x * r.z)); d.bal = 1; MOBS[k] = d }
  Object.assign(MOBGLB.VAR, {
    lobo_estepa: { b: 'lobo', d: '#3a2210', l: '#a8743a', glow: '#ffc040' }, lanudo_estepa: { b: 'lanudo', d: '#4a2c18', l: '#c88a50', glow: '#ffd070' },
    gigante: { b: 'yeti', d: '#4a3220', l: '#d0a878', glow: '#ffc060' }, escaram_bronce: { b: 'escaram', d: '#4a2810', l: '#d8944a', glow: '#5ae0e8' },
    automata: { b: 'golem', d: '#3a2010', l: '#c8803a', glow: '#5ae0e8' }, urgan: { b: 'yeti_rey', d: '#3a2418', l: '#d8b080', glow: '#ffb040' },
    karduun: { b: 'zahrek', d: '#3a2010', l: '#e0a050', glow: '#5ae0e8' },
  });
  for (const k in M) if (!MOBGLB.ids.includes(k)) MOBGLB.ids.push(k);
  Object.assign(MH, { lobo_estepa: 1.7, lanudo_estepa: 2.5, gigante: 3.6, escaram_bronce: 1.7, automata: 3.1, urgan: 5.2, karduun: 5.0 });
  for (const k in M) { MOBX[k] = M[k].x; delete M[k].x; const v = MOBGLB.VAR[k]; if (MATK[v.b]) MATK[k] = Object.assign({}, MATK[v.b], { c: v.glow || v.l }) }
  Object.assign(CARDS, {
    lobo_estepa: { slot: 'acc', d: '+4% de velocidad de ataque.' }, lanudo_estepa: { slot: 'cuerpo', d: '+5 VIT y +3% de vida máxima.' },
    gigante: { slot: 'arma', d: '+8% de daño contra enemigos grandes.' }, escaram_bronce: { slot: 'cuerpo', d: '+6% DEF.' },
    automata: { slot: 'cuerpo', d: '+10% DEF, -3% velocidad de movimiento.' }, urgan: { slot: 'arma', d: '+6 FUE y 5% de probabilidad de aturdir.' },
    karduun: { slot: 'cuerpo', d: '+14% DEF y -8% de daño de jefes.' },
  });

  // ---------- mapas ----------
  MAPAS.estepa = { n: 'Estepa de los Gigantes', tipo: 'campo', w: 240, h: 240, seed: 101, kits: ['estepa'], amp: 3.2, lv: '58–66',
    cielo: ['#4a90dc', '#f4e2b8'], niebla: ['#e8d4a4', 70, 215], sol: 1,
    suelo: ['#8e7452', '#ba9672'], sueloTipo: 'pasto', camino: '#a07c4c',
    caminos: [[[-120, 0], [-60, -10], [0, 6], [12, -60], [0, -120]], [[0, 6], [50, 40], [78, 78]]],
    claro: { x: 78, z: 78, r: 24, pz: ['estepa', 'menhir', 2] }, lago: { x: -52, z: 62, r: 17, c: '#3f9aa8' }, orilla: '#b89a5c',
    portales: [{ x: -116, z: 0, a: 'marisma', tx: 108, tz: 30, n: 'Marismas de Ónix' }, { x: 0, z: -116, a: 'ciudadela', tx: 0, tz: 64, n: 'Ciudadela de Bronce Vivo' }],
    mobs: [['lobo_estepa', 18], ['lanudo_estepa', 12], ['gigante', 11], ['urgan', 1, { x: 78, z: 78 }]],
    borde: { roble_oro: 170, menhir: 60, roca_estepa: 60 },
    deco: { roble_oro: 105, menhir: 40, roca_estepa: 90, arbusto_oro: 260, flor_estepa: 620, espiga: 900, tronco_seco: 26, huesos_gig: 16 },
    spawn: [-108, 0] };
  MAPAS.ciudadela = { n: 'Ciudadela de Bronce Vivo', tipo: 'mazmorra', estilo: 'salas', kits: ['bronce'], w: 100, h: 150, seed: 103, amp: 0, lv: '61–66',
    cielo: ['#1c1410', '#4a3220'], niebla: ['#3a281a', 22, 105], sol: .8, luz: '#5ae0e8', antorcha: '#ffa84a', piedra: '#8a6e52', muro: '#e0b888', estandarte: '#1f5a66', runa: '#5ae0e8',
    suelo: ['#5a4634', '#6e5640'], camino: '#7a6048',
    caminos: [[[0, 75], [0, -75]]],
    portales: [{ x: 0, z: 70, a: 'estepa', tx: 0, tz: -108, n: 'Estepa de los Gigantes' }],
    mobs: [['escaram_bronce', 14], ['automata', 14], ['karduun', 1, { x: 0, z: -58 }]],
    piso: { t: 'bronce', c: ['#7a6552', '#a86a34'], m: 20, k: .82 },
    // patio de entrada → taller central con dos alas → sala del horno
    sala: { kit: 'bronce', pared: ['pared1', 'pared2', 'pared3', 'pared2'], muros: [[-30, 34, 40, 'x'], [30, 34, 40, 'x'], [-20, 6, 30, 'z'], [20, 6, 30, 'z'], [-32, -32, 36, 'x'], [32, -32, 36, 'x']],
      pilares: [[-12, 52], [12, 52], [-10, 24], [10, 24], [-10, -4], [10, -4], [-14, -44], [14, -44]],
      piezas: [['coloso', -34, 56, .5, 1.25, 4.2], ['engranaje', 34, 58, -.5, 1.2, 3.2], ['caldera', -44, 10, Math.PI / 2, 1.1, 2.4], ['caldera', -44, -8, Math.PI / 2, 1.1, 2.4], ['caldera', 44, 10, -Math.PI / 2, 1.1, 2.4], ['engranaje', 36, -18, .8, 1, 2.8], ['coloso', 34, -52, -.7, 1.1, 3.8], ['caldera', -40, -58, .6, 1.15, 2.5]] },
    deco: {},
    spawn: [0, 62] };
  Object.assign(DECO, {
    roble_oro: ['estepa', ['roble_oro1', 'roble_oro2'], .55, [.8, 1.25], null, 1, 1],
    menhir: ['estepa', ['menhir1', 'menhir2'], .8, [.9, 1.7], null, 1, 1],
    roca_estepa: ['natura', ['roca1', 'roca2', 'roca3'], .7, [.5, 1.5], '#e0c8a0', 0, 1],
    arbusto_oro: ['estepa', ['arbusto_oro'], 0, [.6, 1.1], null, 0, 1],
    espiga: ['estepa', ['espigas1', 'espigas2'], 0, [.8, 1.35], null, 0, 0],
    flor_estepa: ['estepa', ['amapola', 'espliego'], 0, [.8, 1.3], null, 0, 0],
    tronco_seco: ['estepa', ['tronco_seco'], .5, [.8, 1.3], null, 0, 1],
    huesos_gig: ['cripta', ['huesos'], 1.2, [3, 5], '#e8dcc4', 0, 1],
  });
  PASTO_CFG.estepa = { d: 4.8, h: [.38, .62], c: ['#938058', '#d2a884'] };
  if (typeof FLORES !== 'undefined') FLORES.estepa = .03;
  // portal nuevo al este de las Marismas de Ónix
  const ma = MAPAS.marisma; if (ma && !ma.portales.some(p => p.a === 'estepa')) { ma.portales.push({ x: 116, z: 30, a: 'estepa', tx: -108, tz: 0, n: 'Estepa de los Gigantes' }); ma.caminos.push([[60, 30], [116, 30]]) }
})();
