// marhelado.js — región 104–112: Mar de Ceniza Helada y su mazmorra, la Catedral Sumergida.
// El mar se congeló en una sola noche con los barcos adentro, y desde entonces llueve ceniza. Se entra por el este de las Tierras del Eclipse.
(() => {
  // ---------- materiales ----------
  Object.assign(MATS, {
    sal_negra: { n: 'Sal Negra', c: '#7a8aa0' },
    coral_helado: { n: 'Coral Helado', c: '#d8606c' },
    bronce_ahogado: { n: 'Bronce Ahogado', c: '#5aa894' },
    ambar_faro: { n: 'Ámbar de Faro', c: '#ffc060' },
    perla_abisal: { n: 'Perla Abisal', c: '#7ae0e0' },
  });
  // ---------- monstruos ----------
  const M = {
    medusa_ceniza: { n: 'Medusa de Ceniza', tier: 'basico', hab: 'marhelado', lv: 104, xp: 7600, g: [126, 196], sp: 80, r: 18, agg: 170, drops: [['sal_negra', .34], ['ambar_faro', .08]], eq: .05, x: ['agua', 'amorfo', 'm'] },
    cangrejo_proa: { n: 'Cangrejo Carguero', tier: 'medio', hab: 'marhelado', lv: 106, xp: 8200, g: [138, 214], sp: 85, r: 22, agg: 210, drops: [['coral_helado', .4], ['sal_negra', .16]], eq: .05, x: ['agua', 'insecto', 'm'] },
    arponero_ahogado: { n: 'Arponero Ahogado', tier: 'elite', hab: 'marhelado', lv: 107, xp: 9600, g: [158, 248], sp: 95, r: 20, agg: 220, drops: [['bronce_ahogado', .45], ['coral_helado', .2], ['ambar_faro', .12]], eq: .07, x: ['agua', 'nomuerto', 'm'] },
    corista_hundida: { n: 'Corista Hundida', tier: 'medio', hab: 'catedral', lv: 107, xp: 8900, g: [148, 232], sp: 85, r: 16, agg: 210, drops: [['perla_abisal', .12], ['sal_negra', .45]], eq: .05, x: ['fantasma', 'nomuerto', 'm'] },
    campanero: { n: 'Campanero de la Marea', tier: 'elite', hab: 'catedral', lv: 109, xp: 10800, g: [174, 272], sp: 60, r: 26, agg: 210, drops: [['bronce_ahogado', .55], ['ambar_faro', .2], ['coral_helado', .15]], eq: .07, x: ['agua', 'constructo', 'g'] },
    bromgar: { n: 'Bromgar, la Isla que Camina', tier: 'campo', hab: 'marhelado', lv: 110, xp: 388000, g: [20400, 27000], sp: 70, r: 52, agg: 310, boss: 1, respawn: 180, drops: [['coral_helado', 1, 4], ['sal_negra', 1, 4], ['ambar_faro', 1, 2]], eq: 1, neq: 3, x: ['agua', 'insecto', 'g'] },
    osmund: { n: 'Osmund, Abad de la Marea Negra', tier: 'mazmorra', hab: 'catedral', lv: 112, xp: 436000, g: [23200, 30800], sp: 65, r: 40, agg: 330, boss: 2, respawn: 300, drops: [['perla_abisal', 1], ['ambar_faro', 1, 3], ['bronce_ahogado', 1, 6]], eq: 1, neq: 4, x: ['agua', 'demonio', 'g'] },
  };
  const VARB = { medusa_ceniza: [.92, 1.08], cangrejo_proa: [1.14, 1], arponero_ahogado: [1.05, 1.12], corista_hundida: [.96, 1.1], campanero: [1.34, 1.05], bromgar: [1.08, 1.02], osmund: [1.05, 1.05] };
  for (const k in M) { const d = M[k], r = BAL.R[d.tier], m = BAL.mob(d.lv, d.tier, VARB[k]); d.hp = m.hp; d.atk = m.atk; d.xp = Math.round(d.xp * r.xp); d.g = d.g.map(x => Math.round(x * r.z)); d.bal = 1; MOBS[k] = d }
  Object.assign(MOBGLB.VAR, {
    medusa_ceniza: { b: 'abejon', d: '#3c5a78', l: '#d8e8f8', glow: '#ffc87a' }, cangrejo_proa: { b: 'aranya', d: '#3a1c24', l: '#e08a68', glow: '#ffd27a' }, arponero_ahogado: { b: 'esque', d: '#3a2a10', l: '#d8a040', glow: '#7af0e0' },
    corista_hundida: { b: 'espectro', d: '#2a6a74', l: '#d8f0ec', glow: '#7af0e0' }, campanero: { b: 'golem', d: '#1c3c38', l: '#a8dcc8', glow: '#7af0e0' }, bromgar: { b: 'aranya', d: '#1c2c38', l: '#8ac0cc', glow: '#ffb84a' }, osmund: { b: 'varkh', d: '#0a1420', l: '#a8b8e8', glow: '#7af0e0' },
  });
  for (const k in M) if (!MOBGLB.ids.includes(k)) MOBGLB.ids.push(k);
  Object.assign(MH, { medusa_ceniza: 2.3, cangrejo_proa: 2.2, arponero_ahogado: 2.7, corista_hundida: 2.7, campanero: 3.7, bromgar: 5.2, osmund: 4.9 });
  for (const k in M) { MOBX[k] = M[k].x; delete M[k].x; const v = MOBGLB.VAR[k]; if (MATK[v.b]) MATK[k] = Object.assign({}, MATK[v.b], { c: v.glow || v.l }) }
  MATK.osmund = Object.assign({}, MATK.varkh, { c: '#7af0e0', s: ['pound', 'crystalrain', .55] });
  Object.assign(CARDS, {
    medusa_ceniza: { slot: 'acc', d: '+6 INT y +4% de esquiva.' }, cangrejo_proa: { slot: 'cuerpo', d: '+11% DEF y +4 VIT.' }, arponero_ahogado: { slot: 'arma', d: '+7% de daño y +5 DES.' },
    corista_hundida: { slot: 'acc', d: '+8% de maná máximo y +5 INT.' }, campanero: { slot: 'cuerpo', d: '+9% de vida máxima y +5 FUE.' },
    bromgar: { slot: 'cuerpo', d: '+10% de vida máxima y +10% DEF.' }, osmund: { slot: 'arma', d: '+11% de daño y +6% de maná máximo.' },
  });

  // ---------- mapas ----------
  MAPAS.marhelado = { n: 'Mar de Ceniza Helada', tipo: 'campo', w: 240, h: 240, seed: 163, kits: ['helado'], amp: 2.6, lv: '104–112',
    cielo: ['#1c3c50', '#d8b48c'], niebla: ['#6e8a92', 58, 205], sol: .84, solC: '#ffe2c0', yerba: [.9, 1.0, 1.02], luz: '#ffc87a', mota: '#e8f0f0', copos: ['#dcdce2', '#9a98a2'],
    suelo: ['#4f93a6', '#7ab4be'], sueloTipo: 'hielo', camino: '#5e6068', via: ['#5c6068', '#7e828a', '#2c3a44'],
    caminos: [[[-120, 0], [-70, -12], [-14, 4], [12, -50], [0, -120]], [[-14, 4], [36, 32], [74, 72]]], caminoA: 3,
    claro: { x: 74, z: 72, r: 25, pz: ['helado', 'tempano', 1.3] }, lago: { x: -50, z: 66, r: 19, c: '#1c5468' }, orilla: '#b8d4d8', bruma: 16, brumaC: '#c8d8d8', tintes: { roca: '#9cc4cc' },
    portales: [{ x: -116, z: 0, a: 'eclipse', tx: 106, tz: 34, n: 'Tierras del Eclipse' }, { x: 0, z: -116, a: 'catedral', tx: 0, tz: 64, n: 'Catedral Sumergida' }],
    mobs: [['medusa_ceniza', 18], ['cangrejo_proa', 14], ['arponero_ahogado', 10], ['bromgar', 1, { x: 74, z: 72 }]],
    borde: { tempano_g: 90, coral_mar: 70, tempano: 60 },
    deco: { coral_mar: 120, tempano: 90, tempano_g: 20, cresta_hielo: 26, coralin: 260, alga_h: 210, flor_sal: 460, anemona: 300, trozos: 120, pecio: 14, ancla: 6 },
    spawn: [-108, 0] };
  MAPAS.catedral = { n: 'Catedral Sumergida', tipo: 'mazmorra', estilo: 'salas', kits: ['marea'], w: 100, h: 150, seed: 167, amp: 0, lv: '108–112',
    cielo: ['#06202c', '#1c5a68'], niebla: ['#12404e', 28, 116], sol: .92, luz: '#a8fff0', mota: '#c8fff4', antorcha: '#8af0e0', piedra: '#5c7880', muro: '#dcecec', estandarte: '#1c5a68', alfombra: '#123a4c', alfombraA: 6, runa: '#8af0e0', bronce: '#8a7848',
    suelo: ['#2c4450', '#3c5864'], camino: '#4a6874',
    caminos: [[[0, 75], [0, -75]]],
    portales: [{ x: 0, z: 70, a: 'marhelado', tx: 0, tz: -108, n: 'Mar de Ceniza Helada' }],
    mobs: [['corista_hundida', 14], ['campanero', 12], ['osmund', 1, { x: 0, z: -58 }]],
    piso: { t: 'marea', c: ['#6a8890', '#a89058', '#2c5a68', '#8ab4b0'], m: 20, k: .72, r: .62, me: .12 },
    // atrio de las bancas → nave de la pila y la campana → coro del arrecife → el órgano de las mareas
    sala: { kit: 'marea', pared: ['pared1', 'pared2', 'pared1', 'pared3'], muros: [[-31, 40, 38, 'x'], [31, 40, 38, 'x'], [-20, 18, 22, 'z'], [20, 18, 22, 'z'], [-20, -20, 18, 'z'], [20, -20, 18, 'z'], [-32, -38, 36, 'x'], [32, -38, 36, 'x']],
      pilares: [[-12, 56], [12, 56], [-10, 30], [10, 30], [-10, 6], [10, 6], [-10, -18], [10, -18], [-17, -50], [17, -50], [-32, -58], [32, -58]],
      piezas: [['banca', -22, 58, 0, 1.4, 2], ['banca', -22, 53, 0, 1.4, 2], ['banca', -22, 48, .12, 1.4, 2], ['banca', 22, 58, 0, 1.4, 2], ['banca', 22, 53, -.1, 1.4, 2], ['banca', 23, 47.5, .3, 1.4, 2], ['arrecife', -38, 62, .4, 1.3, 1.9], ['arrecife', 40, 46, 2, 1.2, 1.7], ['candelabro', -8, 62, 0, 1.3, .7], ['candelabro', 8, 62, 0, 1.3, .7], ['pila', -34, 18, 0, 1.4, 2], ['candelabro', -27, 26, 0, 1.3, .7], ['candelabro', -27, 10, 0, 1.3, .7], ['arrecife', -42, 4, 1, 1.2, 1.7], ['campana', 34, 17, -.5, 1.4, 3], ['arrecife', 42, 3, 2.4, 1.2, 1.7], ['candelabro', 27, 5, 0, 1.3, .7], ['arrecife', -34, -24, .4, 1.5, 2.2], ['pila', 34, -24, 0, 1.3, 1.9], ['candelabro', 27, -15, 0, 1.3, .7], ['candelabro', -27, -13, 0, 1.3, .7], ['banca', -27, -48, .5, 1.4, 2], ['banca', 27, -48, -.5, 1.4, 2], ['candelabro', -24, -55, 0, 1.5, .8], ['candelabro', 24, -55, 0, 1.5, .8], ['arrecife', -43, -52, 1.2, 1.3, 1.9], ['arrecife', 43, -52, -1.2, 1.3, 1.9]] },
    deco: {},
    spawn: [0, 62] };
  Object.assign(DECO, {
    coral_mar: ['helado', ['coral1', 'coral2', 'coral3'], .5, [1.1, 1.7], null, 1, 0],
    tempano: ['helado', ['tempano1', 'tempano3'], 1, [.7, 1.4], null, 1, 1],
    tempano_g: ['helado', ['tempano2'], 2, [1, 1.7], null, 1, 1],
    cresta_hielo: ['helado', ['cresta'], 2, [.8, 1.25], null, 1, 1],
    coralin: ['helado', ['coralin1', 'coralin2'], 0, [.8, 1.5], null, 0, 0],
    alga_h: ['helado', ['alga1', 'alga2'], 0, [.7, 1.2], null, 0, 0],
    flor_sal: ['helado', ['flor1', 'flor2'], 0, [1, 1.8], null, 0, 0],
    anemona: ['helado', ['anemona1', 'anemona2'], 0, [.8, 1.5], null, 0, 0],
    trozos: ['helado', ['tempano3'], 0, [.28, .5], null, 0, 1],
    pecio: ['helado', ['pecio'], 1.4, [.9, 1.15], null, 1, 1],
    ancla: ['helado', ['ancla'], 1.2, [.9, 1.2], null, 1, 1],
  });
  const ec = MAPAS.eclipse; if (ec && !ec.portales.some(p => p.a === 'marhelado')) { ec.portales.push({ x: 116, z: 34, a: 'marhelado', tx: -106, tz: 0, n: 'Mar de Ceniza Helada' }); ec.caminos.push([[38, 30], [66, 24], [96, 36], [118, 34]]) }
})();
