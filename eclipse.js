// eclipse.js — región 94–104: Tierras del Eclipse y su mazmorra, la Fortaleza del Vacío.
// Aquí la luna alcanzó al sol y no lo soltó más. Un heraldo toca el cuerno cada noche para que siga así. Se entra por el este del Desierto de Cristal Negro.
(() => {
  // ---------- materiales ----------
  Object.assign(MATS, {
    hoja_carmesi: { n: 'Hoja Carmesí', c: '#d8485a' },
    pizarra_lunar: { n: 'Pizarra Lunar', c: '#a8a4c8' },
    placa_hueca: { n: 'Placa Hueca', c: '#8a88b0' },
    corona_solar: { n: 'Hilo de Corona', c: '#ffd08a' },
    fragmento_vacio: { n: 'Fragmento del Vacío', c: '#8a5af0' },
  });
  // ---------- monstruos ----------
  const M = {
    polilla_corona: { n: 'Polilla de la Corona', tier: 'basico', hab: 'eclipse', lv: 94, xp: 6100, g: [104, 162], sp: 95, r: 18, agg: 170, drops: [['hoja_carmesi', .34], ['corona_solar', .08]], eq: .05, x: ['viento', 'insecto', 'm'] },
    lobo_penumbra: { n: 'Lobo de Penumbra', tier: 'medio', hab: 'eclipse', lv: 96, xp: 6600, g: [114, 178], sp: 125, r: 20, agg: 220, drops: [['pizarra_lunar', .4], ['hoja_carmesi', .14]], eq: .05, x: ['sombra', 'bestia', 'm'] },
    arce_errante: { n: 'Arce Errante', tier: 'elite', hab: 'eclipse', lv: 98, xp: 7800, g: [132, 208], sp: 55, r: 24, agg: 200, drops: [['hoja_carmesi', .55], ['pizarra_lunar', .2], ['corona_solar', .1]], eq: .07, x: ['tierra', 'planta', 'g'] },
    anima_vacio: { n: 'Ánima del Vacío', tier: 'medio', hab: 'bastion', lv: 98, xp: 7200, g: [124, 194], sp: 85, r: 16, agg: 210, drops: [['fragmento_vacio', .12], ['pizarra_lunar', .45]], eq: .05, x: ['fantasma', 'nomuerto', 'm'] },
    caballero_hueco: { n: 'Caballero Hueco', tier: 'elite', hab: 'bastion', lv: 100, xp: 8800, g: [146, 230], sp: 80, r: 22, agg: 220, drops: [['placa_hueca', .5], ['corona_solar', .2], ['pizarra_lunar', .15]], eq: .07, x: ['sombra', 'demonio', 'g'] },
    umbrok: { n: 'Umbrok, el Que Muerde el Sol', tier: 'campo', hab: 'eclipse', lv: 102, xp: 316000, g: [16800, 22200], sp: 110, r: 46, agg: 310, boss: 1, respawn: 180, drops: [['pizarra_lunar', 1, 4], ['hoja_carmesi', 1, 4], ['corona_solar', 1, 2]], eq: 1, neq: 3, x: ['sombra', 'bestia', 'g'] },
    vaelor: { n: 'Vaelor, Heraldo del Eclipse', tier: 'mazmorra', hab: 'bastion', lv: 104, xp: 356000, g: [19200, 25400], sp: 65, r: 40, agg: 330, boss: 2, respawn: 300, drops: [['fragmento_vacio', 1], ['corona_solar', 1, 3], ['placa_hueca', 1, 6]], eq: 1, neq: 4, x: ['sombra', 'demonio', 'g'] },
  };
  const VARB = { polilla_corona: [.95, 1.06], lobo_penumbra: [1, 1.1], arce_errante: [1.28, 1.05], anima_vacio: [.98, 1.08], caballero_hueco: [1.2, 1.12], umbrok: [1.05, 1.05], vaelor: [1.05, 1.05] };
  for (const k in M) { const d = M[k], r = BAL.R[d.tier], m = BAL.mob(d.lv, d.tier, VARB[k]); d.hp = m.hp; d.atk = m.atk; d.xp = Math.round(d.xp * r.xp); d.g = d.g.map(x => Math.round(x * r.z)); d.bal = 1; MOBS[k] = d }
  Object.assign(MOBGLB.VAR, {
    polilla_corona: { b: 'abejon', d: '#5c1a30', l: '#e8dce4', glow: '#ffdc9c' }, lobo_penumbra: { b: 'lobo', d: '#120e1e', l: '#5a4a8c', glow: '#ffd27a' }, arce_errante: { b: 'raiz', d: '#241c30', l: '#b83c44', glow: '#ffd27a' },
    anima_vacio: { b: 'espectro', d: '#1c1240', l: '#b8a0ff', glow: '#c0a0ff' }, caballero_hueco: { b: 'esque', d: '#33314a', l: '#a8a4c4', glow: '#c0a0ff' }, umbrok: { b: 'alfa', d: '#0c0916', l: '#4a3c78', glow: '#ffc24a' }, vaelor: { b: 'varkh', d: '#241c40', l: '#a82c40', glow: '#ffd27a' },
  });
  for (const k in M) if (!MOBGLB.ids.includes(k)) MOBGLB.ids.push(k);
  Object.assign(MH, { polilla_corona: 2.2, lobo_penumbra: 2.3, arce_errante: 3.7, anima_vacio: 2.7, caballero_hueco: 3.3, umbrok: 4.8, vaelor: 4.8 });
  for (const k in M) { MOBX[k] = M[k].x; delete M[k].x; const v = MOBGLB.VAR[k]; if (MATK[v.b]) MATK[k] = Object.assign({}, MATK[v.b], { c: v.glow || v.l }) }
  MATK.vaelor = Object.assign({}, MATK.varkh, { c: '#ffd27a', s: ['pound', 'crystalrain', .55] });
  Object.assign(CARDS, {
    polilla_corona: { slot: 'acc', d: '+6 SUE y +3% de crítico.' }, lobo_penumbra: { slot: 'arma', d: '+7% de daño a jefes.' }, arce_errante: { slot: 'cuerpo', d: '+7% de vida máxima y +5 VIT.' },
    anima_vacio: { slot: 'acc', d: '+7% de maná máximo y +5 INT.' }, caballero_hueco: { slot: 'cuerpo', d: '+10% DEF y +4 FUE.' },
    umbrok: { slot: 'arma', d: '+8% de crítico y +7 FUE.' }, vaelor: { slot: 'arma', d: '+10% de daño y las habilidades cuestan 10% menos.' },
  });

  // ---------- mapas ----------
  MAPAS.eclipse = { n: 'Tierras del Eclipse', tipo: 'campo', w: 240, h: 240, seed: 149, kits: ['eclipse'], amp: 3.6, lv: '94–104',
    cielo: ['#2c2a5c', '#e89a8a'], niebla: ['#8a7a9c', 55, 200], sol: .86, solC: '#ffcfa8', yerba: [.6, .78, .86], luz: '#ffd8a0', mota: '#ffe4c0',
    suelo: ['#56687a', '#7c8c9c'], sueloTipo: 'pasto', camino: '#6e6478', via: ['#5e5a70', '#8c869c', '#343044'], hojarasca: ['#a83848', '#c8603c', '#7a2844', '#d89050', '#5a2038'],
    caminos: [[[-120, 0], [-66, 14], [-10, -2], [10, -54], [0, -120]], [[-10, -2], [38, 30], [76, 74]]], caminoA: 3,
    claro: { x: 76, z: 74, r: 24, pz: ['eclipse', 'menhir1', 2] }, lago: { x: -48, z: 64, r: 18, c: '#34487c' }, orilla: '#7a7488', bruma: 14, brumaC: '#c0b0d0', tintes: { roca: '#a8a0b8' },
    portales: [{ x: -116, z: 0, a: 'cristalnegro', tx: 106, tz: -6, n: 'Desierto de Cristal Negro' }, { x: 0, z: -116, a: 'bastion', tx: 0, tz: 64, n: 'Fortaleza del Vacío' }],
    mobs: [['polilla_corona', 18], ['lobo_penumbra', 14], ['arce_errante', 10], ['umbrok', 1, { x: 76, z: 74 }]],
    borde: { arce: 130, sauce_luna: 34, roca_eclipse: 60 },
    deco: { arce: 150, sauce_luna: 24, helecho_plata: 420, flor_corona: 560, arbusto_eclipse: 210, roca_eclipse: 84, laja_fases: 14, columna_eclipse: 16 },
    spawn: [-108, 0] };
  MAPAS.bastion = { n: 'Fortaleza del Vacío', tipo: 'mazmorra', estilo: 'salas', kits: ['vacio'], w: 100, h: 150, seed: 151, amp: 0, lv: '98–104',
    cielo: ['#120e26', '#3a2c5c'], niebla: ['#241c40', 26, 112], sol: .88, luz: '#ffd8a0', mota: '#d8c4ff', antorcha: '#c8a8ff', piedra: '#6c6888', muro: '#d8d0ec', estandarte: '#8a2438', alfombra: '#5a1424', alfombraA: 6, runa: '#ffd08a', bronce: '#8a6a3c',
    suelo: ['#3c3852', '#4c4866'], camino: '#5a5474',
    caminos: [[[0, 75], [0, -75]]],
    portales: [{ x: 0, z: 70, a: 'eclipse', tx: 0, tz: -108, n: 'Tierras del Eclipse' }],
    mobs: [['anima_vacio', 14], ['caballero_hueco', 14], ['vaelor', 1, { x: 0, z: -58 }]],
    piso: { t: 'vacio', c: ['#6a6686', '#a88444', '#28223e', '#7a3048'], m: 20, k: .84, r: .6, me: .1 },
    // patio de armas → sala de mapas y armería → corredor de las prisiones → trono del heraldo
    sala: { kit: 'vacio', pared: ['pared1', 'pared2', 'pared1', 'pared3'], muros: [[-31, 40, 38, 'x'], [31, 40, 38, 'x'], [-20, 18, 22, 'z'], [20, 18, 22, 'z'], [-20, -20, 18, 'z'], [20, -20, 18, 'z'], [-32, -38, 36, 'x'], [32, -38, 36, 'x']],
      pilares: [[-12, 56], [12, 56], [-10, 30], [10, 30], [-10, 6], [10, 6], [-10, -18], [10, -18], [-17, -50], [17, -50], [-32, -58], [32, -58]],
      piezas: [['armero', -36, 62, .4, 1.2, 1.9], ['armero', 36, 62, -.4, 1.2, 1.9], ['brasero', -8, 62, 0, 1.3, .8], ['brasero', 8, 62, 0, 1.3, .8], ['mesa', -34, 18, .5, 1.3, 2.4], ['armero', -42, 4, 1.57, 1.2, 1.9], ['brasero', -27, 5, 0, 1.3, .8], ['prision', 34, 18, 0, 1.35, 2.9], ['armero', 42, 2, -1.57, 1.2, 1.9], ['brasero', 27, 5, 0, 1.3, .8], ['prision', -34, -24, .4, 1.2, 2.6], ['prision', 34, -24, -.4, 1.2, 2.6], ['mesa', -31, -46, .3, 1.3, 2.4], ['armero', 27, -44, -.6, 1.2, 1.9], ['armero', -43, -56, 1.57, 1.2, 1.9], ['prision', 42, -50, -.8, 1.2, 2.6], ['brasero', -26, -52, 0, 1.4, .9], ['brasero', 26, -52, 0, 1.4, .9], ['armero', -42, -48, 1.2, 1.2, 1.9], ['armero', 42, -48, -1.2, 1.2, 1.9]] },
    deco: {},
    spawn: [0, 62] };
  Object.assign(DECO, {
    arce: ['eclipse', ['arce1', 'arce2', 'arce3'], .55, [1, 1.5], null, 1, 1],
    sauce_luna: ['eclipse', ['sauce'], .6, [1, 1.35], null, 1, 1],
    helecho_plata: ['eclipse', ['helecho'], 0, [.8, 1.4], null, 0, 0],
    flor_corona: ['eclipse', ['flor1', 'flor2'], 0, [.9, 1.5], null, 0, 0],
    arbusto_eclipse: ['eclipse', ['mata1', 'mata2'], 0, [.7, 1.3], null, 0, 1],
    roca_eclipse: ['eclipse', ['roca1', 'roca2'], 1.2, [.6, 1.2], null, 0, 1],
    laja_fases: ['eclipse', ['menhir1', 'menhir2'], 1, [.8, 1.15], null, 1, 1],
    columna_eclipse: ['eclipse', ['columna1', 'columna2'], .9, [.8, 1.05], null, 1, 1],
  });
  PASTO_CFG.eclipse = { d: 5, h: [.3, .5], c: ['#48647c', '#9cbccc'] };
  if (typeof FLORES !== 'undefined') FLORES.eclipse = .02;
  const cn = MAPAS.cristalnegro; if (cn && !cn.portales.some(p => p.a === 'eclipse')) { cn.portales.push({ x: 116, z: -6, a: 'eclipse', tx: -106, tz: 0, n: 'Tierras del Eclipse' }); cn.caminos.push([[-8, 4], [30, -8], [70, 2], [118, -6]]) }
})();
