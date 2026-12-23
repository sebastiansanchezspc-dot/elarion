// corona.js — región 112–120: Corona del Mundo y su raid, el Trono de Elarion.
// La cumbre más alta, por encima de las nubes, donde quedaron la espada, el yelmo y la corona de los primeros reyes. Se entra por el este del Mar de Ceniza Helada.
(() => {
  // ---------- materiales ----------
  Object.assign(MATS, {
    hoja_aurio: { n: 'Hoja de Aurio', c: '#f0c860' },
    lapis_real: { n: 'Lapislázuli Real', c: '#5a84e0' },
    pluma_real: { n: 'Pluma Real', c: '#f4ecd8' },
    marfil_rey: { n: 'Marfil de los Reyes', c: '#e0ceaa' },
    sello_rey: { n: 'Sello del Primer Rey', c: '#ffb08a' },
  });
  // ---------- monstruos ----------
  const M = {
    ciervo_alba: { n: 'Ciervo del Alba', tier: 'basico', hab: 'corona', lv: 112, xp: 10800, g: [168, 262], sp: 105, r: 20, agg: 170, drops: [['hoja_aurio', .36], ['marfil_rey', .08]], eq: .05, x: ['sagrado', 'bestia', 'm'] },
    aguila_estandarte: { n: 'Águila del Estandarte', tier: 'medio', hab: 'corona', lv: 114, xp: 11800, g: [186, 290], sp: 100, r: 18, agg: 220, drops: [['pluma_real', .4], ['hoja_aurio', .16]], eq: .05, x: ['viento', 'bestia', 'm'] },
    centinela_cumbre: { n: 'Centinela de la Cumbre', tier: 'elite', hab: 'corona', lv: 115, xp: 13800, g: [212, 330], sp: 90, r: 20, agg: 220, drops: [['lapis_real', .45], ['pluma_real', .2], ['marfil_rey', .12]], eq: .07, x: ['sagrado', 'humanoide', 'm'] },
    cortesana: { n: 'Cortesana sin Rostro', tier: 'medio', hab: 'trono', lv: 115, xp: 12800, g: [200, 312], sp: 85, r: 16, agg: 210, drops: [['sello_rey', .1], ['lapis_real', .35], ['hoja_aurio', .2]], eq: .05, x: ['fantasma', 'nomuerto', 'm'] },
    leon_marmol: { n: 'León de Mármol', tier: 'elite', hab: 'trono', lv: 117, xp: 15600, g: [236, 366], sp: 90, r: 26, agg: 220, drops: [['marfil_rey', .5], ['pluma_real', .2], ['lapis_real', .15]], eq: .07, x: ['tierra', 'constructo', 'g'] },
    serafon: { n: 'Serafón, Grifo de la Corona', tier: 'campo', hab: 'corona', lv: 118, xp: 560000, g: [27000, 36000], sp: 100, r: 48, agg: 310, boss: 1, respawn: 180, drops: [['pluma_real', 1, 4], ['hoja_aurio', 1, 4], ['marfil_rey', 1, 2]], eq: 1, neq: 3, x: ['viento', 'bestia', 'g'] },
    elarion: { n: 'Elarion, el Primer Rey', tier: 'mazmorra', hab: 'trono', lv: 120, xp: 720000, g: [34000, 46000], sp: 70, r: 42, agg: 340, boss: 2, respawn: 300, drops: [['sello_rey', 1], ['marfil_rey', 1, 3], ['lapis_real', 1, 6]], eq: 1, neq: 5, x: ['sagrado', 'dragon', 'g'] },
  };
  const VARB = { ciervo_alba: [.95, 1.05], aguila_estandarte: [.98, 1.1], centinela_cumbre: [1.1, 1.1], cortesana: [.96, 1.12], leon_marmol: [1.35, 1.05], serafon: [1.08, 1.05], elarion: [1, 1.1] };
  for (const k in M) { const d = M[k], r = BAL.R[d.tier], m = BAL.mob(d.lv, d.tier, VARB[k]); d.hp = m.hp; d.atk = m.atk; d.xp = Math.round(d.xp * r.xp); d.g = d.g.map(x => Math.round(x * r.z)); d.bal = 1; MOBS[k] = d }
  Object.assign(MOBGLB.VAR, {
    ciervo_alba: { b: 'lobo', d: '#5a3a1e', l: '#c08a50', glow: '#ffd27a' }, aguila_estandarte: { b: 'abejon', d: '#4a3826', l: '#f4ead4', glow: '#ffd27a' }, centinela_cumbre: { b: 'esque', d: '#4a4438', l: '#f0e4c8', glow: '#8ab8ff' },
    cortesana: { b: 'espectro', d: '#1c2c60', l: '#a8c4f8', glow: '#ffd8a0' }, leon_marmol: { b: 'lobo', d: '#5a5046', l: '#b8ac98', glow: '#ffc86a' }, serafon: { b: 'alfa', d: '#5a3814', l: '#c88e40', glow: '#ffc24a' }, elarion: { b: 'varkh', d: '#1a1c30', l: '#f4e0b0', glow: '#ffd27a' },
  });
  for (const k in M) if (!MOBGLB.ids.includes(k)) MOBGLB.ids.push(k);
  Object.assign(MH, { ciervo_alba: 2.5, aguila_estandarte: 2.4, centinela_cumbre: 2.9, cortesana: 2.7, leon_marmol: 2.9, serafon: 5.2, elarion: 7.4 });
  for (const k in M) { MOBX[k] = M[k].x; delete M[k].x; const v = MOBGLB.VAR[k]; if (MATK[v.b]) MATK[k] = Object.assign({}, MATK[v.b], { c: v.glow || v.l }) }
  MATK.elarion = Object.assign({}, MATK.varkh, { c: '#ffd27a', s: ['pound', 'crystalrain', .5] });
  Object.assign(CARDS, {
    ciervo_alba: { slot: 'acc', d: '+6 AGI y +5% de vida máxima.' }, aguila_estandarte: { slot: 'arma', d: '+6 DES y +5% de crítico.' }, centinela_cumbre: { slot: 'cuerpo', d: '+10% DEF y +5 VIT.' },
    cortesana: { slot: 'acc', d: '+9% de maná máximo y +6 INT.' }, leon_marmol: { slot: 'arma', d: '+8% de daño y +6 FUE.' },
    serafon: { slot: 'acc', d: '+10% de velocidad y +8% de crítico.' }, elarion: { slot: 'arma', d: '+12% de daño y +10% de vida máxima.' },
  });

  // ---------- mapas ----------
  MAPAS.corona = { n: 'Corona del Mundo', tipo: 'campo', w: 240, h: 240, seed: 173, kits: ['corona'], amp: 3.2, lv: '112–120',
    cielo: ['#3a5ea8', '#ffc8a4'], niebla: ['#eec4a8', 62, 215], sol: .94, solC: '#ffe0b0', yerba: [.86, .84, .92], luz: '#ffd890', mota: '#ffe8b0',
    suelo: ['#3e5e4a', '#647c50'], sueloTipo: 'pasto', camino: '#988c7c', via: ['#7c7264', '#9c9280', '#4a443c'], risco: '#8c8478', nubes: ['#c89aa8', '#f4dcd0'], hojarasca: ['#e8b840', '#f8dc80', '#c8842c', '#fff0b0'],
    vacio: 1, simas: [[-70, -58, 19], [62, -46, 20], [-34, 78, 20], [100, 14, 10]], islotes: 14,
    caminos: [[[-102, 0], [-60, 12], [-12, -4], [8, -52], [0, -102]], [[-12, -4], [32, 30], [68, 66]]], caminoA: 3.4,
    claro: { x: 68, z: 66, r: 24, pz: ['corona', 'columna', 2] }, tintes: { roca: '#c8bca4' },
    portales: [{ x: -100, z: 0, a: 'marhelado', tx: 106, tz: -20, n: 'Mar de Ceniza Helada' }, { x: 0, z: -100, a: 'trono', tx: 0, tz: 64, n: 'Trono de Elarion' }],
    mobs: [['ciervo_alba', 18], ['aguila_estandarte', 14], ['centinela_cumbre', 10], ['serafon', 1, { x: 68, z: 66 }]],
    deco: { aurio: 96, aurio_alto: 40, pua: 16, roca_corona: 60, mata_alba: 130, estrella: 760, estela: 10, columna_rey: 12, estandarte_rey: 16 },
    spawn: [-92, 0] };
  MAPAS.trono = { n: 'Trono de Elarion', tipo: 'mazmorra', estilo: 'salas', kits: ['trono'], w: 100, h: 150, seed: 179, amp: 0, lv: '115–120',
    cielo: ['#1c2c58', '#e8a88c'], niebla: ['#4a4a6c', 34, 128], sol: .74, solC: '#fff2e2', luz: '#c4ccf0', expo: .9, mota: '#ffe8b8', antorcha: '#ffc870', piedra: '#75748c', muro: '#f4e8d0', estandarte: '#24408c', alfombra: '#1c3270', alfombraA: 6, runa: '#ffd890', bronce: '#b0843c',
    suelo: ['#4c4c62', '#5a5a74'], camino: '#6a6880',
    caminos: [[[0, 75], [0, -75]]],
    portales: [{ x: 0, z: 70, a: 'corona', tx: 0, tz: -92, n: 'Corona del Mundo' }],
    mobs: [['cortesana', 14], ['leon_marmol', 12], ['elarion', 1, { x: 0, z: -58 }]],
    piso: { t: 'trono', c: ['#7c7262', '#96682c', '#1c3264', '#50483c'], m: 20, k: .8, r: .56, me: .1 },
    // patio de los leones → sala de las coronas y cripta de los caballeros → galería de los reyes → el trono
    sala: { kit: 'trono', pared: ['pared1', 'pared2', 'pared1', 'pared3'], muros: [[-31, 40, 38, 'x'], [31, 40, 38, 'x'], [-20, 18, 22, 'z'], [20, 18, 22, 'z'], [-20, -20, 18, 'z'], [20, -20, 18, 'z'], [-32, -38, 36, 'x'], [32, -38, 36, 'x']],
      pilares: [[-12, 56], [12, 56], [-10, 30], [10, 30], [-10, 6], [10, 6], [-10, -18], [10, -18], [-17, -50], [17, -50], [-32, -58], [32, -58]],
      piezas: [['leon', -20, 60, 1.2, 1.35, 1.7], ['leon', 20, 60, -1.2, 1.35, 1.7], ['pebetero', -8, 62, 0, 1.2, .8], ['pebetero', 8, 62, 0, 1.2, .8], ['relicario', -36, 58, .4, 1.3, 1.5], ['relicario', 37, 56, -.4, 1.3, 1.5], ['relicario', -34, 18, .3, 1.5, 1.7], ['relicario', -42, 5, .8, 1.2, 1.4], ['relicario', -42, 30, .4, 1.2, 1.4], ['pebetero', -27, 26, 0, 1.2, .8], ['pebetero', -27, 8, 0, 1.2, .8], ['sarcofago', 33, 24, 1.57, 1.3, 2.2], ['sarcofago', 33, 12, 1.57, 1.3, 2.2], ['sarcofago', 42, 18, 1.57, 1.3, 2.2], ['pebetero', 27, 5, 0, 1.2, .8], ['leon', -30, -24, 1.4, 1.5, 1.9], ['leon', 30, -24, -1.4, 1.5, 1.9], ['pebetero', 27, -13, 0, 1.2, .8], ['pebetero', -27, -13, 0, 1.2, .8], ['pebetero', -25, -54, 0, 1.35, .9], ['pebetero', 25, -54, 0, 1.35, .9], ['leon', -41, -48, .9, 1.3, 1.7], ['leon', 41, -48, -.9, 1.3, 1.7]] },
    deco: {},
    spawn: [0, 62] };
  Object.assign(DECO, {
    aurio: ['corona', ['aurio1', 'aurio2'], .55, [1.05, 1.55], null, 1, 1],
    aurio_alto: ['corona', ['aurio3'], .55, [1, 1.45], null, 1, 1],
    pua: ['corona', ['pua1', 'pua2'], 1.9, [.75, 1.15], null, 1, 1],
    roca_corona: ['corona', ['roca1', 'roca2'], 1.2, [.6, 1.15], null, 0, 1],
    mata_alba: ['corona', ['mata1', 'mata2'], 0, [.75, 1.3], null, 0, 1],
    estrella: ['corona', ['flor1', 'flor2'], 0, [.9, 1.5], null, 0, 0],
    estela: ['corona', ['estela'], 1, [.85, 1.1], null, 1, 1],
    columna_rey: ['corona', ['columna1', 'columna2'], .9, [.8, 1.05], null, 1, 1],
    estandarte_rey: ['corona', ['estandarte'], .4, [.9, 1.1], null, 1, 1],
  });
  PASTO_CFG.corona = { d: 5, h: [.26, .44], c: ['#2f5a44', '#8ca468'] };
  if (typeof FLORES !== 'undefined') FLORES.corona = .02;
  const mh = MAPAS.marhelado; if (mh && !mh.portales.some(p => p.a === 'corona')) { mh.portales.push({ x: 116, z: -20, a: 'corona', tx: -90, tz: 0, n: 'Corona del Mundo' }); mh.caminos.push([[36, 32], [66, 2], [94, -14], [118, -20]]) }
})();
