// cristalnegro.js — región 84–94: Desierto de Cristal Negro y su mazmorra, la Tumba del Sol Caído.
// Un pedazo de sol cayó aquí y la arena se hizo vidrio. El rey que lo vio caer perdió los ojos y se encerró con él. Se entra por el este de las Islas de Aeris.
(() => {
  // ---------- materiales ----------
  Object.assign(MATS, {
    arena_fundida: { n: 'Arena Fundida', c: '#e8b87a' },
    vidrio_negro: { n: 'Vidrio Negro', c: '#6a50b0' },
    lino_real: { n: 'Lino Real', c: '#ecdcb4' },
    escarabeo_oro: { n: 'Escarabeo de Oro', c: '#f0b848' },
    lagrima_sol: { n: 'Lágrima del Sol', c: '#ff9a3a' },
  });
  // ---------- monstruos ----------
  const M = {
    escaram_eclipse: { n: 'Escarabajo del Eclipse', tier: 'basico', hab: 'cristalnegro', lv: 84, xp: 4500, g: [78, 122], sp: 80, r: 18, agg: 170, drops: [['arena_fundida', .32], ['escarabeo_oro', .08]], eq: .05, x: ['tierra', 'insecto', 'm'] },
    escorpion_vidrio: { n: 'Escorpión de Vidrio', tier: 'medio', hab: 'cristalnegro', lv: 86, xp: 4900, g: [86, 134], sp: 105, r: 20, agg: 200, drops: [['vidrio_negro', .4], ['arena_fundida', .14]], eq: .05, x: ['veneno', 'insecto', 'm'] },
    centinela_vendado: { n: 'Centinela Vendado', tier: 'elite', hab: 'cristalnegro', lv: 88, xp: 5800, g: [100, 158], sp: 55, r: 24, agg: 200, drops: [['arena_fundida', .5], ['vidrio_negro', .2], ['escarabeo_oro', .1]], eq: .07, x: ['tierra', 'elemental', 'g'] },
    momia_sequito: { n: 'Momia del Séquito', tier: 'medio', hab: 'tumba', lv: 88, xp: 5300, g: [94, 146], sp: 70, r: 16, agg: 200, drops: [['lino_real', .5], ['arena_fundida', .12]], eq: .05, x: ['sombra', 'nomuerto', 'm'] },
    guardian_chacal: { n: 'Guardián Chacal', tier: 'elite', hab: 'tumba', lv: 90, xp: 6500, g: [110, 174], sp: 85, r: 22, agg: 220, drops: [['escarabeo_oro', .4], ['lino_real', .25], ['vidrio_negro', .12]], eq: .07, x: ['sombra', 'demonio', 'g'] },
    nehkara: { n: 'Nehkara, la Sierpe de Vidrio', tier: 'campo', hab: 'cristalnegro', lv: 92, xp: 232000, g: [12400, 16400], sp: 75, r: 46, agg: 300, boss: 1, respawn: 180, drops: [['vidrio_negro', 1, 4], ['arena_fundida', 1, 4], ['escarabeo_oro', 1, 2]], eq: 1, neq: 3, x: ['veneno', 'dragon', 'g'] },
    amenkar: { n: 'Amenkar, el Faraón Ciego', tier: 'mazmorra', hab: 'tumba', lv: 94, xp: 262000, g: [14200, 18800], sp: 60, r: 40, agg: 330, boss: 2, respawn: 300, drops: [['lagrima_sol', 1], ['escarabeo_oro', 1, 3], ['lino_real', 1, 6]], eq: 1, neq: 4, x: ['fuego', 'nomuerto', 'g'] },
  };
  const VARB = { escaram_eclipse: [.95, 1.06], escorpion_vidrio: [1, 1.1], centinela_vendado: [1.3, 1.05], momia_sequito: [1, 1.05], guardian_chacal: [1.2, 1.12], nehkara: [1.05, 1.05], amenkar: [1.05, 1.05] };
  for (const k in M) { const d = M[k], r = BAL.R[d.tier], m = BAL.mob(d.lv, d.tier, VARB[k]); d.hp = m.hp; d.atk = m.atk; d.xp = Math.round(d.xp * r.xp); d.g = d.g.map(x => Math.round(x * r.z)); d.bal = 1; MOBS[k] = d }
  Object.assign(MOBGLB.VAR, {
    escaram_eclipse: { b: 'escaram', d: '#1c1430', l: '#b8a0f0', glow: '#ffb03a' }, escorpion_vidrio: { b: 'escorpion', d: '#15101f', l: '#a48ae0', glow: '#ffb03a' }, centinela_vendado: { b: 'golem', d: '#8a5c44', l: '#f4d8a8', glow: '#ffc860' },
    momia_sequito: { b: 'esque', d: '#8a7250', l: '#f0e2bc', glow: '#ffb03a' }, guardian_chacal: { b: 'esque', d: '#1a1329', l: '#6a5a94', glow: '#ffb03a' }, nehkara: { b: 'serpiente', d: '#1a1329', l: '#a890e8', glow: '#ffb03a' }, amenkar: { b: 'varkh', d: '#182c6a', l: '#f0e2bc', glow: '#ffb03a' },
  });
  for (const k in M) if (!MOBGLB.ids.includes(k)) MOBGLB.ids.push(k);
  Object.assign(MH, { escaram_eclipse: 2.1, escorpion_vidrio: 2.2, centinela_vendado: 3.5, momia_sequito: 2.4, guardian_chacal: 3.2, nehkara: 4.6, amenkar: 4.7 });
  for (const k in M) { MOBX[k] = M[k].x; delete M[k].x; const v = MOBGLB.VAR[k]; if (MATK[v.b]) MATK[k] = Object.assign({}, MATK[v.b], { c: v.glow || v.l }) }
  MATK.amenkar = Object.assign({}, MATK.varkh, { c: '#ffb03a', s: ['pound', 'crystalrain', .55] });
  Object.assign(CARDS, {
    escaram_eclipse: { slot: 'acc', d: '+5 SUE y +3% de crítico.' }, escorpion_vidrio: { slot: 'arma', d: '+6% de daño y probabilidad de envenenar.' }, centinela_vendado: { slot: 'cuerpo', d: '+9% DEF y +4% de vida máxima.' },
    momia_sequito: { slot: 'cuerpo', d: '+6% de vida máxima y regeneras más rápido.' }, guardian_chacal: { slot: 'arma', d: '+5 FUE y +6% de daño a élites.' },
    nehkara: { slot: 'arma', d: '+10% de velocidad de ataque y +6 AGI.' }, amenkar: { slot: 'cuerpo', d: 'Recibes 10% menos de daño y +6 VIT.' },
  });

  // ---------- mapas ----------
  MAPAS.cristalnegro = { n: 'Desierto de Cristal Negro', tipo: 'campo', w: 240, h: 240, seed: 137, kits: ['vidrio'], amp: 3.8, lv: '84–94', dunas: 1,
    cielo: ['#4a6ac0', '#ffd8b4'], niebla: ['#e4b898', 65, 215], sol: 1.02,
    suelo: ['#8e6458', '#ae8674'], sueloTipo: 'arena', camino: '#94664e', via: ['#66606e', '#8a8494', '#3c3440'],
    caminos: [[[-120, 0], [-62, -12], [-8, 4], [14, -56], [0, -120]], [[-8, 4], [40, 34], [76, 74]]], caminoA: 3,
    claro: { x: 76, z: 74, r: 24, pz: ['vidrio', 'obelisco', 2] }, lago: { x: -50, z: 62, r: 16, c: '#2a8a94' }, orilla: '#a8825c', tintes: { roca: '#d8a888' },
    portales: [{ x: -116, z: 0, a: 'aeris', tx: 90, tz: 0, n: 'Islas de Aeris' }, { x: 0, z: -116, a: 'tumba', tx: 0, tz: 64, n: 'Tumba del Sol Caído' }],
    mobs: [['escaram_eclipse', 18], ['escorpion_vidrio', 14], ['centinela_vendado', 10], ['nehkara', 1, { x: 76, z: 74 }]],
    borde: { astilla_grande: 60, duna_roca: 90, acacia: 60 },
    deco: { placa: 90, astilla: 74, acacia: 66, duna_roca: 100, lirio_vidrio: 640, zarza: 420, loto_roto: 20, pasto_duna: 900 },
    spawn: [-108, 0] };
  MAPAS.tumba = { n: 'Tumba del Sol Caído', tipo: 'mazmorra', estilo: 'salas', kits: ['tumba'], w: 100, h: 150, seed: 139, amp: 0, lv: '88–94',
    cielo: ['#1a0e14', '#4a2c20'], niebla: ['#3a2018', 26, 112], sol: .85, luz: '#ffc870', mota: '#ffd890', antorcha: '#ffb050', piedra: '#a8845c', muro: '#f0d8b4', estandarte: '#1f3468', runa: '#ffb84a', bronce: '#a8742c',
    suelo: ['#5a4030', '#6e5038'], camino: '#7a5c40',
    caminos: [[[0, 75], [0, -75]]],
    portales: [{ x: 0, z: 70, a: 'cristalnegro', tx: 0, tz: -108, n: 'Desierto de Cristal Negro' }],
    mobs: [['momia_sequito', 14], ['guardian_chacal', 14], ['amenkar', 1, { x: 0, z: -58 }]],
    piso: { t: 'tumba', c: ['#a98464', '#9a7238', '#22386e', '#74463a'], m: 20, k: .82, r: .72, me: .05 },
    // atrio → galería de la barca y sala de ofrendas → corredor de los sarcófagos → cámara del sol
    sala: { kit: 'tumba', pared: ['pared1', 'pared2', 'pared3', 'pared2'], muros: [[-31, 40, 38, 'x'], [31, 40, 38, 'x'], [-20, 18, 22, 'z'], [20, 18, 22, 'z'], [-20, -20, 18, 'z'], [20, -20, 18, 'z'], [-32, -38, 36, 'x'], [32, -38, 36, 'x']],
      pilares: [[-12, 56], [12, 56], [-10, 30], [10, 30], [-10, 6], [10, 6], [-10, -18], [10, -18], [-17, -50], [17, -50]],
      piezas: [['urnas', -36, 60, .4, 1.3, 1.7], ['tesoro', 34, 58, -.4, 1.2, 2.4], ['barca', -36, 16, .5, 1.25, 3.4], ['urnas', -28, 2, 1.2, 1.2, 1.5], ['tesoro', 38, 22, -1.2, 1.35, 2.7], ['urnas', 30, 8, 2, 1.2, 1.5], ['tesoro', 42, 4, -2, 1, 2], ['sarcofago', -34, -20, 1.57, 1.15, 2.2], ['sarcofago', -34, -29, 1.57, 1.15, 2.2], ['sarcofago', 34, -20, -1.57, 1.15, 2.2], ['sarcofago', 34, -29, -1.57, 1.15, 2.2], ['sarcofago', -34, -55, .9, 1.25, 2.4], ['sarcofago', 34, -55, -.9, 1.25, 2.4], ['urnas', -43, -46, .4, 1.3, 1.6], ['urnas', 43, -46, 2, 1.3, 1.6]] },
    deco: {},
    spawn: [0, 62] };
  Object.assign(DECO, {
    astilla: ['vidrio', ['astilla1', 'astilla2'], .9, [.7, 1.25], null, 0, 1],
    astilla_grande: ['vidrio', ['astilla3', 'astilla1'], 1.3, [.9, 1.5], null, 1, 1],
    acacia: ['vidrio', ['acacia1', 'acacia2'], .45, [.95, 1.45], null, 1, 1],
    duna_roca: ['vidrio', ['roca1', 'roca2'], 1.2, [.7, 1.3], null, 0, 1],
    lirio_vidrio: ['vidrio', ['lirio1', 'lirio2'], 0, [.9, 1.5], null, 0, 0],
    zarza: ['vidrio', ['zarza'], 0, [.7, 1.25], null, 0, 0],
    loto_roto: ['vidrio', ['loto1', 'loto2'], .9, [.85, 1.1], null, 1, 1],
    pasto_duna: ['natura', ['pasto'], 0, [1.3, 2.3], '#e0c890', 0, 0],
    placa: ['vidrio', ['placa1', 'placa2'], 0, [.5, .95], null, 0, 0],
  });
  if (typeof FLORES !== 'undefined') FLORES.cristalnegro = 0;
  const ae = MAPAS.aeris; if (ae && !ae.portales.some(p => p.a === 'cristalnegro')) { ae.portales.push({ x: 100, z: 0, a: 'cristalnegro', tx: -106, tz: 0, n: 'Desierto de Cristal Negro' }); ae.caminos.push([[-6, -8], [30, 6], [64, 3], [102, 0]]) }
})();
