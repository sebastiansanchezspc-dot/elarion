// bestias3.js — gólems, mar, ciénaga, yetis, lobos, salamandra y dragón (ver bestias.js)
(() => {
  const { esf, petalo, peluda, cristal, faceta, ojo, mejilla, REDON, CINTA } = FIG, { D, h } = BESTIAS, { toro, lados, roca, fiero, risa, colmi, tierno, malo, membrana } = h, PI2 = Math.PI / 2;
  const ORO = ['#b8741c', '#ffd65a', '#fff4c0'], HIELO = ['#2a5ae0', '#7ad0ff', '#ffffff'], ROSA = ['#c81c5a', '#ffb0d0'], HUES = ['#e8d4b0', '#fffaf0'];

  // ================= gólems =================
  function golem(z, p) {
    const K = p.K || 1, q = v => v.map(x => x * K), t = p.t || 'piedra';
    const k = (b, g, t, c, o, r, s, e) => z.P(b, g, t, c, q(o), r, s == null ? K : Array.isArray(s) ? s.map(v => v * K) : s * K, e), l = (b, pts, rad, t, c, o) => z.L(b, pts.map(q), typeof rad === 'number' ? rad * K : u => rad(u) * K, t, c, o);
    k('pecho', roca(.42, 1, 2), t, p.r, [0, 1.48, 0], undefined, [1.2, .92, .86]); k('columna', roca(.3, 2, 2), t, p.r2, [0, 1.14, 0], undefined, [1.1, .7, .85]); k('pelvis', roca(.27, 3, 2), t, p.r, [0, .98, 0], undefined, [1.15, .62, .9]); for (const s of [-1, 1]) k('pecho', roca(.25, 4 + s, 1), t, p.r, [s * .21, 1.55, .2], [.2, s * .3, 0], [1, .85, .62]);
    k('pecho', toro(.135, .03, 24), 'oro', p.oro, [0, 1.45, .36]); k('pecho', faceta(.12, 1.15), 'joya', p.nuc, [0, 1.45, .35]); for (let i = 0; i < 6; i++) { const a = i / 6 * TAUC + .52; l(['pecho'], [[Math.sin(a) * .16, 1.45 + Math.cos(a) * .16, .375], [Math.sin(a + .12) * .23, 1.45 + Math.cos(a + .12) * .23, .36], [Math.sin(a) * .32, 1.45 + Math.cos(a) * .3, .31]], u => .017 * (1 - u * .6), 'luz', p.luz, { n: 5, s: 5 }) }
    k('cabeza', roca(.25, 6, 2), t, p.r, [0, 1.98, .12], undefined, [1.05, .92, 1]); k('cabeza', roca(.2, 7, 1), t, p.r2, [0, 2.14, .06], undefined, [1.25, .42, 1.2]); k('cabeza', roca(.14, 8, 1), t, p.r2, [0, 1.82, .2], undefined, [1.25, .6, 1]); z.cara('cabeza', q([.285, .26, .275]), q([0, 1.97, .125]), [1.8, .9, 2.1], malo(p.luz, { w: 42, h: 26, d: 52, y: 118, fondo: 'rgba(30,14,20,.55)', brillo: 34 }), p.k);
    lados((s, e) => {
      k('brazo' + e, roca(.28, 9 + s, 2), t, p.r, [s * .48, 1.76, .02], [0, 0, -s * .3], [1.05, .92, 1]); k('brazo' + e, toro(.2, .03, 24), 'oro', p.oro, [s * .51, 1.6, .02], [PI2, s * .2, 0]); k('brazo' + e, roca(.17, 11, 1), t, p.r2, [s * .52, 1.42, .02], undefined, [1, 1.25, 1]); k('antebrazo' + e, roca(.2, 12 + s, 2), t, p.r, [s * .56, 1.04, .05], undefined, [1, 1.45, 1]); k('antebrazo' + e, toro(.19, .026, 24), 'oro', p.oro, [s * .575, .86, .08], [1.4, 0, 0]);
      for (let i = 0; i < 3; i++) k('antebrazo' + e, faceta(.04, 1.4), 'joya', p.nuc, [s * (.74 - i * .004), 1.16 - i * .1, .06]); k('mano' + e, roca(.21, 13, 2), t, p.r, [s * .59, .66, .14], undefined, [1, 1, 1.05]); for (let i = 0; i < 4; i++) k('mano' + e, roca(.085, 14 + i, 1), t, p.r2, [s * (.5 + i * .065), .58, .32], undefined, [.85, 1.25, 1]); k('mano' + e, roca(.085, 20, 1), t, p.r2, [s * .42, .66, .26]);
      k('muslo' + e, roca(.19, 15 + s, 1), t, p.r2, [s * .22, .84, .02], undefined, [1, 1.2, 1]); k('pierna' + e, roca(.23, 16 + s, 2), t, p.r, [s * .25, .42, .03], undefined, [1, 1.3, 1]); k('pierna' + e, faceta(.07, 1.2), 'joya', p.nuc, [s * .25, .56, .25]); k('pierna' + e, toro(.2, .026, 24), 'oro', p.oro, [s * .25, .2, .03], [PI2, 0, 0]); k('pie' + e, roca(.23, 17, 2), t, p.r, [s * .26, .09, .08], undefined, [1.05, .55, 1.35]); for (let i = 0; i < 3; i++) k('pie' + e, roca(.07, 18 + i, 1), t, p.r2, [s * (.16 + i * .1), .06, .35]);
      l(['brazo' + e], [[s * .5, 1.7, .29], [s * .56, 1.82, .26], [s * .6, 1.9, .16]], .014, 'luz', p.luz, { n: 6, s: 5 }); p.hombro(k, l, s, e)
    });
    p.mas(k, l, z); z.polvo('pecho', p.luz, q([0, 1.4, 0]), .95 * K, 12, .026 * K)
  }
  D.golem = [z => golem(z, {
    k: 'golem', r: ['#6a3a22', '#b06a3a', '#f0b878'], r2: ['#4a2818', '#80482a'], oro: ['#a0641c', '#ffcf5a'], nuc: ['#1c9a9a', '#8afff0', '#ffffff'], luz: '#6afff0',
    hombro(k, l, s, e) { for (let i = 0; i < 4; i++) k('brazo' + e, petalo(.28 - i * .02, .06, { copa: .7, curva: .4, th: .02 }), 'pano', ['#2c6a3a', '#6ab04a', '#f0c8e0'], [s * (.4 + i * .07), 1.94 - i * .02, -.02 + (i % 2) * .08], [.1, 0, -s * (i - 1) * .4], 1, { u: 1 }); for (let i = 0; i < 5; i++) k('brazo' + e, petalo(.07, .03, { per: REDON, copa: .6 }), 'pano', ['#e04a8a', '#ffc0dc'], [s * .5 + Math.cos(i * 1.256) * .03, 2, .16 + Math.sin(i * 1.256) * .03], [.8 * Math.sin(i * 1.256), 0, -.8 * Math.cos(i * 1.256)], 1, { u: 1 }) },
    mas(k) { for (const s of [-1, 1]) k('cabeza', roca(.1, 21, 1), 'oro', ['#a0641c', '#ffcf5a'], [s * .27, 2.02, .1], undefined, [.5, 1.6, 1]) }
  })];
  D.golem_hielo = [z => golem(z, {
    k: 'golemh', t: 'joya', r: ['#3a78d8', '#8accff', '#f4ffff'], r2: ['#2c54b8', '#6aa8f0'], oro: ['#8aa8d8', '#ffffff'], nuc: ['#7a3af0', '#d8b8ff', '#ffffff'], luz: '#d8f8ff',
    hombro(k, l, s, e) { for (let i = 0; i < 5; i++) k('brazo' + e, cristal(.48 - i * .06, .07, 6), 'joya', HIELO, [s * (.38 + i * .06), 1.9 - i * .05, -.04 + (i % 2) * .1], [(i % 2) * .3 - .15, 0, -s * (i * .28)]) },
    mas(k) { for (let i = 0; i < 5; i++) k('cabeza', cristal(.3 - Math.abs(i - 2) * .06, .05, 6), 'joya', HIELO, [(i - 2) * .1, 2.16 - Math.abs(i - 2) * .03, .06], [-.15, 0, -(i - 2) * .25]) }
  })];
  D.golem_magma = [z => golem(z, {
    k: 'golemm', r: ['#2a1418', '#5a3034', '#9a5a50'], r2: ['#ff5a14', '#ffb03a'], oro: ['#8a2c14', '#ff8a3a'], nuc: ['#ff4a0a', '#ffd04a', '#ffffff'], luz: '#ffd45a',
    hombro(k, l, s, e) { for (let i = 0; i < 4; i++) l(['brazo' + e], [[s * (.36 + i * .09), 1.92 - i * .04, 0], [s * (.4 + i * .12), 2.1 - i * .05, -.03], [s * (.38 + i * .13), 2.3 - i * .1, -.02]], u => .06 * (1 - u * .92), 'joya', ['#3a1418', '#c83a14', '#ffd04a'], { n: 8 }) },
    mas(k, l) { for (const s of [-1, 1]) l(['cabeza'], [[s * .18, 2.08, .08], [s * .36, 2.16, .06], [s * .42, 2.36, .14]], u => .075 * (1 - u * .9), 'joya', ['#3a1418', '#c83a14', '#ffd04a'], { n: 12 }); for (let i = 0; i < 7; i++) k('cabeza', petalo(.3 - Math.abs(i - 3) * .04, .06, { curva: -.4, th: .03 }), 'luz', ['#ff6a14', '#ffe88a'], [(i - 3) * .06, 2.14, 0], [-.2, 0, -(i - 3) * .18], 1, { u: 1 }) }
  })];
  D.zahrek = [z => golem(z, {
    K: 1.274, k: 'zahrek', r: ['#4a1a18', '#8e3c28', '#e08a50'], r2: ['#34121a', '#6a2a24'], oro: ORO, nuc: ['#ff7a14', '#ffe070', '#ffffff'], luz: '#ffe88a',
    hombro(k, l, s, e) { for (let i = 0; i < 3; i++) k('brazo' + e, new T.SphereGeometry(.33 - i * .05, 22, 8, 0, TAUC, 0, 1.3), 'oro', ORO, [s * (.5 + i * .04), 1.82 - i * .1, .02], [0, 0, -s * (.4 + i * .15)], [1, .9, 1.05]); for (let i = 0; i < 4; i++) k('brazo' + e, cristal(.34 - i * .05, .045, 4), 'oro', ORO, [s * (.5 + i * .07), 2.06 - i * .07, .02], [0, 0, -s * (.15 + i * .32)]) },
    mas(k) {
      k('pecho', toro(.72, .04, 56), 'oro', ORO, [0, 2.02, -.34]); k('pecho', toro(.58, .018, 50), 'luz', '#fff0a0', [0, 2.02, -.34]); for (let i = 0; i < 16; i++) { const a = i / 16 * TAUC; k('pecho', cristal(i % 2 ? .24 : .4, .06, 4), 'oro', ORO, [Math.sin(a) * .74, 2.02 + Math.cos(a) * .74, -.34], [0, 0, -a], [1, 1, .5]) }
      k('cabeza', toro(.25, .035, 30), 'oro', ORO, [0, 2.1, .12], [1.45, 0, 0]); for (let i = 0; i < 5; i++) { const a = (i - 2) * .5; k('cabeza', cristal(.36 - Math.abs(i - 2) * .07, .05, 4), 'oro', ORO, [Math.sin(a) * .24, 2.11, .12 + Math.cos(a) * .23], [.15, 0, -a * .5]) } k('cabeza', faceta(.06, 1.3), 'joya', ['#e02a1c', '#ffb080'], [0, 2.13, .39]); k('pelvis', petalo(.55, .15, { per: u => 1 - u * .3, curva: .2, th: .025 }), 'oro', ORO, [0, 1, .26], [Math.PI - .1, 0, 0], 1, { u: 1 })
    }
  })];

  // ================= mar =================
  D.medusa = [z => {
    const R = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * 1.75; R.push(new T.Vector2(Math.max(.001, Math.sin(a) * .44), Math.cos(a) * .42)) } z.P('cuerpo', new T.LatheGeometry(R, 36), 'gel', ['#8a6af8', '#c8a0ff', '#f8e8ff'], [0, 1.58, 0]); z.P('cuerpo', esf(.3, 2), 'pano', ['#ff9ad8', '#ffd8f0', '#e0c8ff'], [0, 1.6, 0], undefined, [1.1, 1, 1.02]);
    for (let i = 0; i < 18; i++) { const a = i / 18 * TAUC; z.P('cuerpo', petalo(.2, .085, { per: REDON, copa: .7, curva: .9, th: .01 }), 'liso', ['#8a5af0', '#ff9ae0', '#fff0fc'], [Math.sin(a) * .39, 1.5, Math.cos(a) * .39], [2.45, a, 0], 1, { u: 1, yxz: 1 }); if (i % 2) z.P('cuerpo', esf(.026, .5), 'luz', '#fff0c0', [Math.sin(a) * .475, 1.36, Math.cos(a) * .475]) }
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAUC; z.L(['cuerpo'], [[Math.sin(a) * .08, 2, Math.cos(a) * .08], [Math.sin(a) * .32, 1.88, Math.cos(a) * .32], [Math.sin(a) * .44, 1.62, Math.cos(a) * .44]], .009, 'luz', ['#ffffff', '#ffb0f0'], { n: 8, s: 5 }) } for (let i = 0; i < 5; i++) { const a = (i - 2) * .55; z.P('cuerpo', cristal(.24 - Math.abs(i - 2) * .04, .035, 6), 'joya', ['#3a8af0', '#a8f0ff', '#ffffff'], [Math.sin(a) * .17, 1.97 - Math.abs(a) * .04, Math.cos(a) * .12], [.2, 0, -a * .6]) } z.P('cuerpo', toro(.15, .02, 26), 'oro', ORO, [0, 1.985, 0], [1.4, 0, 0]);
    for (let i = 0; i < 8; i++) { const n = [0, 1, 2, 3].map(j => 't' + i + j), p = n.map(z.R), q = [[p[1][0] * .8, 1.5, p[1][2] * .8], p[1], p[2], p[3], [p[3][0] * .9, .62, p[3][2] * .9]]; z.L(n, q, u => (i % 2 ? .045 : .075) * (.75 + .35 * Math.sin(u * 26)) * Math.pow(1 - u * .97, .5), 'liso', i % 2 ? ['#6ad8ff', '#b0f0ff', '#ffffff'] : ['#ff7ad0', '#ffb8e8', '#b08aff'], { n: 26, s: 8, plano: i % 2 ? 1 : .45 }) }
    for (let i = 0; i < 4; i++) { const a = i * 1.57 + .4; z.L(['cuerpo'], [[Math.sin(a) * .1, 1.42, Math.cos(a) * .1], [Math.sin(a + .8) * .16, 1.2, Math.cos(a + .8) * .16], [Math.sin(a + 1.6) * .1, .95, Math.cos(a + 1.6) * .1]], u => .085 * (1 - u * .9), 'pano', ['#ffd8f4', '#ff8ad8'], { n: 14, s: 8, plano: .5 }) }
    z.cara('cuerpo', [.46, .43, .455], [0, 1.585, 0], [1.45, 1.15, 1.95], tierno('#4a5af8', { w: 28, h: 42, y: 110, risa: 13 }), 'medusa'); z.polvo('cuerpo', '#ffc8f8', [0, 1.5, 0], .65, 9, .018)
  }];
  D.cangrejo = [z => {
    const C = ['#b82c1c', '#ff7044', '#ffc090'], G = ORO, F = ['#ff7044', '#ffc090', '#fff4dc']; z.P('torax', esf(.36, 2), 'liso', C, [0, .54, 0], undefined, [1.22, .74, .95]); for (let i = 0; i < 11; i++) { const a = i / 10 * Math.PI + Math.PI; z.P('torax', cristal(.13, .045, 5), 'liso', ['#ff8a54', '#fff0d0'], [Math.cos(a) * .42, .56, Math.sin(a) * .31], [Math.sin(a) * 1.2, 0, -Math.cos(a) * 1.2]) }
    for (const [x, q, r] of [[0, -.02, .09], [.22, .04, .06], [-.2, .04, .06], [.14, -.18, .05], [-.14, -.18, .05]]) z.P('torax', esf(r), 'liso', ['#ffd08a', '#fff4d0'], [x, .54 + .266 * Math.sqrt(1 - (x / .44) ** 2 - (q / .342) ** 2), q], undefined, [1, .28, 1], { sil: false });
    const co = (x, y, q, a1, c, a) => { z.L(['torax'], [[x, y, q], [x + a * .05, y + a1 * .5, q], [x + a * .02, y + a1, q]], u => .04 * (1 - u * .45), 'liso', c, { n: 8 }); for (const [u, s] of [[.4, 1], [.55, -1], [.75, 1]]) z.L(['torax'], [[x + a * .04, y + a1 * u, q], [x + s * a1 * .28, y + a1 * (u + .14), q + .02], [x + s * a1 * .3, y + a1 * (u + .36), q + .02]], v => .027 * (1 - v * .3), 'liso', c, { n: 6, s: 6 }); z.P('torax', esf(.03, .5), 'liso', c[1], [x + a * .02, y + a1, q]) };
    co(0, .76, -.14, .46, ['#e03a7a', '#ffa0c8'], 1); co(.2, .72, -.12, .34, ['#8a4ae0', '#d8b0ff'], 1); co(-.21, .72, -.1, .36, ['#f09a1c', '#ffe890'], -1); z.P('torax', esf(.07), 'joya', ['#c8d8ff', '#ffffff'], [.1, .83, .08]); for (let i = 0; i < 5; i++) z.P('torax', petalo(.1, .034, { th: .025 }), 'oro', G, [-.16, .81, .12], [-.45, 0, i * 1.257], 1, { u: 1 });
    lados((s, l) => {
      for (let i = 0; i < 4; i++) z.pata(['p' + i + 'b' + l, 'p' + i + 'c' + l, 'p' + i + 'd' + l], [s * .94, 0, [.2, -.1, -.4, -.66][i]], [.062, .058, .048, .008], 'liso', C, { tn: 'oro', cn: '#f0b440', cp: ['#ffc090', '#4a1420'] });
      const p = z.R('pinza' + l), K = s > 0 ? 1.25 : .95; z.pata(['brazoP' + l], p, [.07, .085], 'liso', C); z.P('pinza' + l, toro(.085, .022, 18), 'oro', G, p, [0, s * .5, 0]); z.P('pinza' + l, esf(.18 * K, 2), 'liso', C, [p[0] + s * .08, p[1] + .06, p[2] + .16], [0, s * .3, 0], [.95, .95, 1.15]);
      z.L(['pinza' + l], [[p[0] + s * .16 * K, p[1] + .05, p[2] + .26 * K], [p[0] + s * .26 * K, p[1] + .12, p[2] + .42 * K], [p[0] + s * .12 * K, p[1] + .2, p[2] + .58 * K]], u => .095 * K * Math.pow(1 - u, .55) + .004, 'liso', F, { n: 12 }); z.L(['dedo' + l], [[p[0] + s * .04, p[1] + .08, p[2] + .3 * K], [p[0] - s * .04, p[1] + .14, p[2] + .44 * K], [p[0] + s * .04, p[1] + .22, p[2] + .57 * K]], u => .072 * K * Math.pow(1 - u, .55) + .004, 'liso', F, { n: 12 });
      z.L(['ojo' + l], [[s * .14, .72, .18], [s * .16, .86, .22], [s * .16, .93, .24]], .03, 'liso', C, { n: 5 }); z.P('ojo' + l, esf(.1), 'liso', C, [s * .16, .98, .24]); z.cara('ojo' + l, [.106, .106, .106], [s * .16, .98, .24], [2.3, .5, 2.6], (g, c) => ojo(g, 128, 132, 62, 80, '#2a9ad8', { cerrado: c }), 'cangrejo')
    });
    z.cara('torax', [.445, .272, .348], [0, .54, 0], [1.5, 1.1, 2.1], g => { mejilla(g, 40, 120, 34); mejilla(g, 216, 120, 34); risa(g, 128, 112, 22, 22) }, 'cangrejob')
  }];

  // ================= sapos =================
  function sapo(z, p) {
    z.P('lomo', esf(.36, 2), 'liso', p.piel, [0, .4, -.14], undefined, [1.14, .9, 1.1]); z.P('pecho', esf(.31, 2), 'liso', p.pan, [0, .32, .08], undefined, [1.12, .84, .95], { sil: false }); z.P('cabeza', esf(.33, 2), 'liso', (x, y) => lin(y > -.02 ? p.piel[1] : p.pan[1]).lerp(lin(y > -.02 ? p.piel[2] : p.pan[0]), Math.min(1, Math.abs(y) * 2.6)), [0, .52, .2], undefined, [1.22, .74, .95]);
    lados((s, l) => {
      z.P('cabeza', esf(.135), 'liso', p.piel, [s * .2, .74, .2]); z.cara('cabeza', [.142, .142, .142], [s * .2, .74, .2], [2.3, .55, 2.5], p.ojo(s), p.k + l); z.L(['brazo' + l, 'antebrazo' + l, 'mano' + l], [[s * .24, .4, .2], [s * .33, .24, .28], [s * .33, .07, .34]], u => .085 - .02 * u, 'liso', p.piel, { n: 10 });
      for (let i = 0; i < 3; i++) z.L(['mano' + l], [[s * .33, .05, .34], [s * (.33 + (i - 1) * .06), .03, .43], [s * (.33 + (i - 1) * .09), .025, .48]], u => .034, 'liso', p.piel, { n: 8, s: 10 }), z.P('mano' + l, esf(.045), 'liso', p.pan, [s * (.33 + (i - 1) * .095), .035, .49], undefined, [1, .75, 1]);
      z.P('muslo' + l, esf(.19), 'liso', p.piel, [s * .31, .3, -.2], [0, 0, s * .2], [.85, 1.05, 1.3]); z.L(['pierna' + l, 'pie' + l], [[s * .36, .2, -.28], [s * .42, .08, -.12], [s * .42, .05, .02]], u => .08 - .02 * u, 'liso', p.piel, { n: 8 }); for (let i = 0; i < 3; i++) z.L(['pie' + l], [[s * .42, .05, 0], [s * (.42 + (i - 1) * .07), .03, .12], [s * (.42 + (i - 1) * .11), .025, .18]], u => .036, 'liso', p.piel, { n: 8, s: 10 }), z.P('pie' + l, esf(.048), 'liso', p.pan, [s * (.42 + (i - 1) * .115), .035, .19], undefined, [1, .75, 1])
    });
    for (const [x, q, r] of p.man) { const n = 1 - (x / .41) ** 2 - ((q + .14) / .396) ** 2; if (n > 0) z.P('lomo', esf(r, .5), 'liso', p.manc, [x, .4 + .324 * Math.sqrt(n), q], undefined, [1, .45, 1], { sil: !!p.rugoso }) }
    z.cara('cabeza', [.41, .25, .322], [0, .52, .2], [1.7, 1.15, 2.4], p.boca, p.k + 'b'); p.mas(z)
  }
  const ojoSolo = (c, f) => s => (g, z) => f ? fiero(g, 128, 130, 70, 52, c, s, { cerrado: z, a: -.22 }) : ojo(g, 128, 130, 56, 72, c, { cerrado: z });
  const NEN = (z, b, p, r, c, rot) => { const S = new T.Shape(); S.absarc(0, 0, r, .25, TAUC - .25, false); S.lineTo(0, 0); z.P(b, new T.ExtrudeGeometry(S, { depth: .018, bevelEnabled: true, bevelSize: .01, bevelThickness: .008, bevelSegments: 1, curveSegments: 22 }), 'pano', c, p, rot || [-PI2, 0, .8]) };
  const LOTO = (z, b, p, k, c) => { for (let j = 0; j < 3; j++) for (let i = 0; i < 7; i++) z.P(b, petalo(k * (1 - j * .14), k * .32, { copa: .9, curva: -.4, th: .008 }), 'pano', c, p, [1.15 - j * .42, (i + j * .5) / 7 * TAUC, 0], 1, { u: 1, yxz: 1 }); z.P(b, esf(k * .2, .5), 'luz', '#ffe88a', [p[0], p[1] + k * .25, p[2]], undefined, [1, .7, 1]) };
  D.sapo = [z => sapo(z, {
    k: 'sapo', piel: ['#2c7a34', '#6ac84a', '#c0f07a'], pan: ['#fff4c8', '#ffe8a0'], manc: ['#a0e05a', '#e8f88a'], man: [[.2, -.2, .07], [-.18, -.28, .08], [.03, -.36, .06], [.3, -.16, .05], [-.32, -.12, .055], [.14, -.42, .05]], ojo: ojoSolo('#f0902a'),
    boca: g => { mejilla(g, 44, 120, 30); mejilla(g, 212, 120, 30); g.strokeStyle = '#2a4a1c'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(52, 108); g.quadraticCurveTo(90, 134, 128, 120); g.quadraticCurveTo(166, 134, 204, 108); g.stroke() },
    mas(z) { NEN(z, 'cabeza', [0, .865, .14], .27, ['#1f6a3a', '#4cb85a'], [-PI2 - .08, 0, .8]); LOTO(z, 'cabeza', [.06, .9, .12], .15, ['#e04a90', '#ff9ac8', '#ffffff']); z.P('cabeza', faceta(.026, 1.4), 'joya', ['#4ac8e8', '#e8ffff'], [-.14, .905, .24]); for (const s of [-1, 1]) { z.P('pecho', petalo(.2, .075, { per: REDON, copa: .5, th: .03 }), 'pano', ['#8e1420', '#f04a3c', '#ff9a7a'], [0, .3, .4], [.15, 0, -s * 1.35], 1, { u: 1 }); z.P('pecho', petalo(.2, .045, { per: CINTA, th: .02 }), 'pano', ['#f04a3c', '#b02030', '#ffd65a'], [0, .29, .4], [Math.PI - .15, 0, s * .45], 1, { u: 1 }) } z.P('pecho', esf(.055), 'oro', ORO, [0, .29, .43]) }
  })];
  // ===== Marismas de Ónix (50–58) =====
  const ONX = ['#0e0c16', '#2e2a44', '#8a80c0'], JADE = ['#0a8a6a', '#4affd8', '#e0fff6'], PERN = ['#14121c', '#4a4468', '#e8e0ff'];
  D.sapo_onix = [z => sapo(z, {
    k: 'sapoo', rugoso: 1, piel: ['#16141f', '#3a3456', '#7a72a8'], pan: ['#b8b0d8', '#e8e4f8'], manc: ['#2affc8', '#c8fff0'], man: [[.2, -.2, .07], [-.18, -.28, .08], [.03, -.36, .06], [.3, -.16, .05], [-.32, -.12, .055], [.14, -.42, .05], [-.06, -.18, .05]], ojo: ojoSolo('#4affd8', 1),
    boca: g => { g.strokeStyle = '#0c0a14'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(48, 112); g.quadraticCurveTo(128, 96, 208, 112); g.stroke(); for (const x of [92, 164]) colmi(g, x, 106, 7, 14) },
    mas(z) { for (let i = 0; i < 5; i++) { const a = (i - 2) * .38; z.P('cabeza', cristal(.17 - Math.abs(i - 2) * .025, .03, 6), 'joya', ONX, [Math.sin(a) * .16, .86, .06 + Math.cos(a) * .1], [.2, 0, -a * .6]) }
      for (let i = 0; i < 6; i++) { const a = i * 1.05; z.P('lomo', esf(.032, .5), 'joya', PERN, [Math.cos(a) * .14, .7, -.28 + Math.sin(a) * .12]) } z.P('cabeza', faceta(.03, 1.4), 'joya', JADE, [0, .9, .24]); z.polvo('lomo', '#4affd8', [0, .6, 0], .6, 8, .014) }
  })];
  D.sapo_madre = [z => {
    const mn = []; for (let i = 0; i < 24; i++) { const a = i * 2.4, r = .08 + .26 * ((i * .618) % 1); mn.push([Math.cos(a) * r * 1.1, -.16 + Math.sin(a) * r * 1.05, .03 + .03 * ((i * .37) % 1)]) }
    sapo(z, {
      k: 'sapom', rugoso: 1, piel: ['#1c3a2c', '#3c6a3a', '#8aa84a'], pan: ['#e8dca0', '#c8b870'], manc: ['#a8e03a', '#f4ffb0'], man: mn, ojo: ojoSolo('#ffc41c', 1),
      boca: g => { g.strokeStyle = '#1c2a14'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(34, 124); g.quadraticCurveTo(128, 88, 222, 124); g.stroke(); for (const x of [66, 100, 156, 190]) colmi(g, x, 108 + Math.abs(x - 128) * .08, 8, 18) },
      mas(z) {
        z.P('cabeza', toro(.15, .026, 30), 'oro', ORO, [0, .79, .08], [1.5, 0, 0]); for (let i = 0; i < 7; i++) { const a = (i - 3) * .42; z.P('cabeza', cristal(.26 - Math.abs(i - 3) * .03, .034, 5), 'oro', ORO, [Math.sin(a) * .15, .8, .08 + Math.cos(a) * .14], [.25, 0, -a * .5]) } z.P('cabeza', faceta(.045, 1.3), 'joya', ROSA, [0, .81, .245]);
        for (let i = 0; i < 12; i++) { const a = i * 1.9, x = Math.cos(a) * .16, q = -.3 + Math.sin(a) * .14; z.L(['lomo'], [[x, .66, q], [x * 1.2, .95, q - .02], [x * 1.5 + .02, 1.12 + .08 * (i % 3), q - .07]], u => .022 * (1 - u * .85), 'pano', ['#24501c', '#a0c84a'], { n: 8, s: 5 }); if (i % 3 === 0) z.P('lomo', esf(.035), 'cuero', ['#6a3a1c', '#b8784a'], [x * 1.32, 1.06, q - .045], undefined, [.8, 2, .8]) }
        LOTO(z, 'lomo', [.24, .64, -.3], .16, ['#8a2ac8', '#d88aff', '#fff0ff']); for (const s of [-1, 1]) { z.P('cabeza', toro(.05, .012, 18), 'oro', ORO, [s * .41, .46, .22], [0, .8, 0]); z.P('cabeza', faceta(.03, 1.5), 'joya', ['#1c9a5a', '#a0ffb8'], [s * .42, .38, .23]) } for (let i = 0; i < 9; i++) { const a = (i - 4) * .27; z.P('pecho', esf(.036, .5), i % 2 ? 'oro' : 'joya', i % 2 ? ORO : ROSA, [Math.sin(a) * .36, .36 - .1 * Math.cos(a * 1.6), .16 + Math.cos(a) * .27]) } z.polvo('lomo', '#d0ff6a', [0, .6, 0], .75, 12, .016)
      }
    })
  }];

  // ================= yetis =================
  function yeti(z, p) {
    const L = p.pelo; z.P('pelvis', peluda(.36, .3, .32, .2, 10), 'pano', L, [0, 1.02, 0]); z.P('columna', peluda(.42, .34, .36, .18, 11), 'pano', L, [0, 1.24, -.01]); z.P('pecho', peluda(.48, .34, .38, .18, 12), 'pano', L, [0, 1.48, 0]); z.P('pecho', esf(.3, 2), 'liso', p.piel, [0, 1.28, .2], undefined, [1.0, 1, .75], { sil: false });
    z.P('cabeza', peluda(.34, .33, .31, .16, 11), 'pano', L, [0, 1.86, .08]); z.P('cabeza', esf(.27, 2), 'liso', p.piel, [0, 1.8, .2], undefined, [1.02, .88, .86], { sil: false }); for (let i = 0; i < 7; i++) z.P('cabeza', petalo(.28 - Math.abs(i - 3) * .03, .07, { copa: .5, curva: .9, th: .02 }), 'pano', L, [(i - 3) * .07, 2.06, .2 - Math.abs(i - 3) * .03], [.1, 0, -(i - 3) * .2], 1, { u: 1 });
    lados((s, l) => {
      z.L(['cabeza'], [[s * .22, 1.98, .08], [s * .42, 2.04, .08], [s * .5, 2.22, .14], [s * .42, 2.38, .2]], u => .085 * Math.pow(1 - u, .65) * (1 + .1 * Math.sin(u * 46)), 'joya', p.cuerno, { n: 26, s: 9 }); z.P('cabeza', petalo(.17, .06, { copa: .8, curva: .4, th: .02 }), 'pano', L, [s * .3, 1.84, .1], [0, 0, -s * 1.5], 1, { u: 1 });
      z.P('brazo' + l, peluda(.23, .25, .23, .2, 9), 'pano', L, [s * .44, 1.58, .04]); z.P('brazo' + l, peluda(.19, .24, .19, .2, 8), 'pano', L, [s * .48, 1.32, .04]); z.P('antebrazo' + l, peluda(.21, .28, .21, .22, 9), 'pano', L, [s * .51, .92, .07]); z.P('mano' + l, esf(.16), 'liso', p.piel, [s * .52, .56, .15], undefined, [1, .95, 1]);
      for (let i = 0; i < 4; i++) { const x = s * (.42 + i * .07); z.L(['mano' + l], [[x, .5, .2], [x, .41, .27], [x, .34, .25]], u => .052 - .012 * u, 'liso', p.piel, { n: 6, s: 7 }); z.L(['mano' + l], [[x, .37, .28], [x, .29, .31], [x, .23, .27]], u => .03 * (1 - u * .9), 'joya', p.garra, { n: 6, s: 6 }) } z.P('antebrazo' + l, toro(.2, .035, 22), 'cuero', ['#5a2c1c', '#b0683c'], [s * .515, .74, .1], [1.4, 0, 0]);
      z.P('muslo' + l, peluda(.22, .27, .22, .2, 9), 'pano', L, [s * .2, .76, .02]); z.P('pierna' + l, peluda(.2, .26, .2, .24, 9), 'pano', L, [s * .22, .4, .03]); z.P('pie' + l, esf(.17), 'liso', p.piel, [s * .23, .08, .1], undefined, [1, .6, 1.4]); z.P('pie' + l, peluda(.17, .1, .18, .3, 8), 'pano', L, [s * .22, .18, .03]); for (let i = 0; i < 3; i++) z.L(['pie' + l], [[s * (.15 + i * .08), .07, .28], [s * (.15 + i * .08), .05, .38], [s * (.15 + i * .08), 0, .42]], u => .035 * (1 - u * .85), 'joya', p.garra, { n: 5, s: 6 })
    });
    z.cara('cabeza', [.285, .246, .24], [0, 1.8, .2], [2.1, .8, 2.25], (g, c) => {
      for (const s of [-1, 1]) { mejilla(g, 128 + s * 82, 156, 26); fiero(g, 128 + s * 50, 108, 37, 29, p.ojo, s, { cerrado: c }) } g.fillStyle = '#24345a'; g.beginPath(); g.ellipse(128, 138, 17, 11, 0, 0, 7); g.fill(); g.fillStyle = '#8ab0e0'; g.beginPath(); g.ellipse(123, 134, 5, 3, 0, 0, 7); g.fill();
      g.fillStyle = '#3a1428'; g.beginPath(); g.moveTo(78, 168); g.quadraticCurveTo(128, 154, 178, 168); g.quadraticCurveTo(168, 204, 128, 204); g.quadraticCurveTo(88, 204, 78, 168); g.fill(); g.fillStyle = '#ff7a8a'; g.beginPath(); g.ellipse(128, 196, 24, 9, 0, 0, 7); g.fill(); for (const s of [-1, 1]) colmi(g, 128 + s * 34, 164, 10, 24); for (const x of [112, 128, 144]) colmi(g, x, 160, 7, 10)
    }, p.k); p.mas(z)
  }
  D.matriarca_onix = [z => {
    const mn = []; for (let i = 0; i < 26; i++) { const a = i * 2.4, r = .08 + .26 * ((i * .618) % 1); mn.push([Math.cos(a) * r * 1.1, -.16 + Math.sin(a) * r * 1.05, .03 + .03 * ((i * .37) % 1)]) }
    sapo(z, {
      k: 'sapomo', rugoso: 1, piel: ['#100e18', '#2c2842', '#6a6298'], pan: ['#a8a0d0', '#dcd8f4'], manc: ['#2affc8', '#d8fff4'], man: mn, ojo: ojoSolo('#4affd8', 1),
      boca: g => { g.strokeStyle = '#0a0810'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(34, 124); g.quadraticCurveTo(128, 88, 222, 124); g.stroke(); for (const x of [66, 100, 156, 190]) colmi(g, x, 108 + Math.abs(x - 128) * .08, 8, 18) },
      mas(z) {
        // corona de perlas negras y ónix, con una gema de jade al frente
        z.P('cabeza', toro(.16, .028, 32), 'oro', ['#3a3458', '#a8a0e0'], [0, .79, .08], [1.5, 0, 0]);
        for (let i = 0; i < 9; i++) { const a = (i - 4) * .34; z.P('cabeza', cristal(.3 - Math.abs(i - 4) * .03, .036, 6), 'joya', ONX, [Math.sin(a) * .16, .8, .08 + Math.cos(a) * .15], [.25, 0, -a * .5]); z.P('cabeza', esf(.03, .5), 'joya', PERN, [Math.sin(a) * .17, .78, .09 + Math.cos(a) * .16]) }
        z.P('cabeza', faceta(.055, 1.3), 'joya', JADE, [0, .83, .25]);
        for (let i = 0; i < 14; i++) { const a = i * 1.9, x = Math.cos(a) * .17, q = -.3 + Math.sin(a) * .15; z.L(['lomo'], [[x, .66, q], [x * 1.2, .98, q - .02], [x * 1.5 + .02, 1.2 + .08 * (i % 3), q - .07]], u => .026 * (1 - u * .85), 'joya', ['#1a1828', '#5a5290', '#c8c0ff'], { n: 8, s: 6 }) }
        for (const s of [-1, 1]) { z.P('cabeza', toro(.05, .012, 18), 'oro', ['#3a3458', '#a8a0e0'], [s * .41, .46, .22], [0, .8, 0]); z.P('cabeza', faceta(.03, 1.5), 'joya', JADE, [s * .42, .38, .23]) }
        for (let i = 0; i < 11; i++) { const a = (i - 5) * .23; z.P('pecho', esf(.038, .5), 'joya', i % 2 ? JADE : PERN, [Math.sin(a) * .36, .36 - .1 * Math.cos(a * 1.6), .16 + Math.cos(a) * .27]) } z.polvo('lomo', '#4affd8', [0, .7, 0], .85, 14, .018)
      }
    })
  }];
  D.golem_onix = [z => golem(z, {
    k: 'golemo', t: 'joya', r: ['#0e0c16', '#2c2840', '#6a6090'], r2: ['#141220', '#3a3456'], oro: ['#2a6a5a', '#6affd8'], nuc: ['#0a8a6a', '#6affe0', '#ffffff'], luz: '#6affe0',
    hombro(k, l, s, e) { for (let i = 0; i < 5; i++) k('brazo' + e, cristal(.5 - i * .06, .075, 6), 'joya', ['#1a1630', '#6a5ac0', '#d8d0ff'], [s * (.38 + i * .06), 1.92 - i * .05, -.04 + (i % 2) * .1], [(i % 2) * .3 - .15, 0, -s * (.35 + i * .12)]);
      for (let i = 0; i < 3; i++) l(['brazo' + e], [[s * .34, 1.7 - i * .12, .2], [s * .46, 1.62 - i * .12, .24], [s * .52, 1.48 - i * .12, .2]], .012, 'luz', '#6affe0', { n: 6, s: 4 }) },
    mas(k) { for (let i = 0; i < 5; i++) k('cabeza', cristal(.32 - Math.abs(i - 2) * .06, .055, 6), 'joya', ['#1a1630', '#6a5ac0', '#d8d0ff'], [(i - 2) * .1, 2.16 - Math.abs(i - 2) * .03, .06], [-.15, 0, -(i - 2) * .25]); for (const s of [-1, 1]) k('cabeza', faceta(.04, 1.3), 'joya', JADE, [s * .1, 2.0, .22]) }
  })];
  D.yeti = [z => yeti(z, {
    k: 'yeti', pelo: ['#7a94d8', '#dcecff', '#ffffff'], piel: ['#5a8ad0', '#a0d0f4'], cuerno: ['#3a6ae0', '#8ad0ff', '#ffffff'], garra: ['#4a6ac8', '#e0f4ff'], ojo: '#4adcff',
    mas(z) { z.P('cuello', toro(.3, .075, 30), 'pano', ['#8e1420', '#f0503c', '#ffa080'], [0, 1.58, .1], [1.25, 0, 0], [1.1, 1, 1]); z.P('pecho', petalo(.5, .1, { per: CINTA, curva: .25, th: .03 }), 'pano', ['#f0503c', '#c82c2c', '#ffd65a'], [.2, 1.54, .38], [2.95, 0, .2], 1, { u: 1 }); z.P('pelvis', toro(.35, .04, 30), 'cuero', ['#5a2c1c', '#b0683c'], [0, 1.02, 0], [1.57, 0, 0], [1.05, .95, 1]); for (const x of [-.12, 0, .12]) z.L(['pelvis'], [[x, 1, .34], [x, .9, .38], [x * 1.1, .8, .36]], u => .035 * (1 - u * .85), 'liso', HUES, { n: 6 }); z.polvo('pecho', '#e8f8ff', [0, 1.4, 0], .9, 10, .022) }
  })];
  D.yeti_rey = [z => yeti(z, {
    k: 'yetir', pelo: ['#3a4ab8', '#a8c8ff', '#ffffff'], piel: ['#34489c', '#7aa8e8'], cuerno: ORO, garra: ['#b8741c', '#ffe890'], ojo: '#ffb03a',
    mas(z) {
      z.P('cabeza', toro(.3, .035, 34), 'oro', ORO, [0, 2.05, .1], [1.45, 0, 0]); for (let i = 0; i < 9; i++) { const a = i / 9 * TAUC; z.P('cabeza', cristal(i ? .3 + Math.abs(i - 4.5) * .015 : .46, .05, 6), 'joya', HIELO, [Math.sin(a) * .29, 2.07, .1 + Math.cos(a) * .285], [.25 * Math.cos(a), 0, -.25 * Math.sin(a)]) } z.P('cabeza', faceta(.06, 1.2), 'joya', ROSA, [0, 2.03, .41]);
      lados((s, l) => { for (let i = 0; i < 5; i++) z.P('brazo' + l, cristal(.48 - i * .06, .065, 6), 'joya', HIELO, [s * (.36 + i * .07), 1.74 - i * .04, -.02 + (i % 2) * .08], [0, 0, -s * (.05 + i * .26)]); z.P('antebrazo' + l, toro(.225, .04, 24), 'oro', ORO, [s * .515, .84, .09], [1.4, 0, 0]); z.P('antebrazo' + l, faceta(.06, 1.2), 'joya', ROSA, [s * .53, .84, .31]) });
      for (let i = 0; i < 9; i++) { const u = (i / 8 - .5) * 2; z.L(['pecho', 'columna', 'pelvis'], [[u * .36, 1.68, -.2], [u * .46, 1.3, -.38], [u * .54, .8, -.44], [u * .62, .26, -.54]], v => .1 * (.9 + .4 * v) * (v > .95 ? .5 : 1), 'pano', ['#5a1c90', '#8a3ad0', '#3a0c68'], { n: 12, s: 8, plano: .35 }) } z.P('pecho', peluda(.5, .11, .36, .4, 14), 'pano', ['#c8b8e8', '#ffffff'], [0, 1.66, 0]); z.P('pecho', toro(.11, .026, 24), 'oro', ORO, [0, 1.5, .42]); z.P('pecho', faceta(.09, 1.1), 'joya', HIELO, [0, 1.5, .42]); z.polvo('pecho', '#c8ecff', [0, 1.5, 0], 1.05, 14, .026)
    }
  })];

  // ================= los que conservan su pelaje o escamas y ganan rasgos =================
  const VIEJO = /^(?!ojo|iris|pupila|luz_ojo)/;
  function lobo(z, p) {
    z.cara('hocico', [.185, .16, .24], [0, 1.1, .56], [2.5, .85, 1.75], (g, c) => { for (const s of [-1, 1]) fiero(g, 128 + s * 62, 138, 36, 27, p.ojo, s, { cerrado: c, a: -.34 }) }, p.k);
    for (let i = 0; i < 7; i++) { const a = (i - 3) * .33; z.P('cabeza', petalo(.3 - Math.abs(i - 3) * .025, .05, { copa: .5, curva: .5, th: .014 }), 'pano', p.crin, [Math.sin(a) * .09, 1.1, .46 - Math.abs(i - 3) * .02], [-1.15, 0, -a], 1, { u: 1 }) }
    for (let k = 0; k < 2; k++) for (let i = 0; i < 18; i++) { const a = (i + k * .5) / 18 * TAUC; z.P('cuello', petalo(.34 - k * .08 + .05 * (i % 2), .05, { copa: .5, curva: .5, th: .016 }), 'pano', p.crin, [Math.sin(a) * .16, .92 + Math.cos(a) * .17, .3 - k * .1], [-1.2 - Math.cos(a) * .6, 0, -a], 1, { u: 1 }) } p.mas(z)
  }
  D.lobo = [z => lobo(z, { k: 'lobo', ojo: '#ffd03a', crin: ['#2c3448', '#5a6a8c', '#c8d8f0'], mas(z) { z.P('cuello', toro(.2, .032, 26), 'cuero', ['#5a2c1c', '#b0683c'], [0, .86, .36], [.5, 0, 0], [1, 1.1, 1]); for (let i = 0; i < 5; i++) { const a = (i - 2) * .4; z.L(['cuello'], [[Math.sin(a) * .21, .86 - Math.cos(a) * .2, .48], [Math.sin(a) * .24, .78 - Math.cos(a) * .22, .52]], u => .022 * (1 - u * .9), 'liso', HUES, { n: 4 }) } } }), VIEJO];
  D.alfa = [z => lobo(z, {
    k: 'alfa', ojo: '#ff3a3a', crin: ['#2a2038', '#5a3a70', '#e0485a'],
    mas(z) {
      z.P('cuello', toro(.21, .04, 28), 'oro', ORO, [0, .86, .36], [.5, 0, 0], [1, 1.1, 1]); z.P('cuello', faceta(.06, 1.3), 'joya', ['#c81c2c', '#ffa090'], [0, .66, .47]);
      lados((s, l) => {
        z.L(['cabeza'], [[s * .06, 1.08, .46], [s * .2, 1.24, .36], [s * .24, 1.46, .34], [s * .14, 1.62, .44]], u => .05 * Math.pow(1 - u, .65) * (1 + .12 * Math.sin(u * 40)), 'liso', ['#3a1c28', '#8a3a4a', '#ffc0a0'], { n: 22 });
        for (let i = 0; i < 3; i++) { z.P('brazo' + l, new T.SphereGeometry(.17 - i * .025, 18, 8, 0, TAUC, 0, 1.4), 'acero', ['#2a2038', '#6a5a90', '#c0b0e8'], [s * (.2 + i * .03), .84 - i * .09, .29], [0, 0, -s * (.9 + i * .1)]); z.P('brazo' + l, toro(.168 - i * .025, .012, 22), 'oro', ORO, [s * (.2 + i * .03), .85 - i * .09, .29], [1.57, s * (.9 + i * .1), 0], 1, { sil: false }); z.L(['brazo' + l], [[s * .26, .95, .22 + i * .07], [s * .36, 1.05, .2 + i * .07], [s * .42, 1.18, .16 + i * .07]], u => .03 * (1 - u * .9), 'oro', ORO, { n: 6 }) } z.P('mano' + l, toro(.07, .016, 18), 'oro', ORO, [s * .12, .24, .28], [1.57, 0, 0])
      }); z.polvo('pecho', '#ff7a6a', [0, .85, 0], .8, 10, .02)
    }
  }), VIEJO];
  D.lobo_hielo = [z => lobo(z, {
    k: 'loboh', ojo: '#5ae0ff', crin: ['#3a6ad0', '#8ac4ff', '#f4ffff'],
    mas(z) { for (let i = 0; i < 8; i++) z.P(i < 3 ? 'cuello' : i < 6 ? 'pecho' : 'lomo', cristal(.34 - Math.abs(i - 3) * .03, .05, 6), 'joya', HIELO, [(i % 2 - .5) * .08, 1.02 - i * .012, .24 - i * .11], [-.55, 0, (i % 2 - .5) * -.4]); lados((s, l) => { for (let i = 0; i < 3; i++) z.P('mano' + l, cristal(.13, .03, 5), 'joya', HIELO, [s * (.14 + i * .02), .22, .28 - i * .05], [0, 0, -s * (.5 + i * .25)]); z.P('cabeza', cristal(.3, .04, 6), 'joya', HIELO, [s * .05, 1.07, .46], [-.4, 0, -s * .5]) }); z.P('cuello', faceta(.055, 1.4), 'joya', ['#6a3af0', '#e0d0ff'], [0, .68, .48]); z.polvo('pecho', '#d8f4ff', [0, .85, 0], .75, 9, .018) }
  }), VIEJO];
  // ===== Estepa de los Gigantes (58–66) =====
  const BRO = ['#4a240e', '#a0622a', '#e8b070'], BRO2 = ['#3a1c0c', '#8a5426'], VIV = ['#0a5a68', '#2ab0bc', '#a8f4f8'], PIE = ['#5a4e44', '#9a8a78', '#d8ccb8'];
  D.lobo_estepa = [z => lobo(z, {
    k: 'loboe', ojo: '#ffb020', crin: ['#6a3a10', '#c8842a', '#f0c868'],
    mas(z) { z.P('cuello', toro(.2, .032, 26), 'cuero', ['#4a2412', '#9a5a30'], [0, .86, .36], [.5, 0, 0], [1, 1.1, 1]); z.P('cuello', roca(.06, 5, 1), 'piedra', PIE, [0, .67, .48]);
      for (let i = 0; i < 9; i++) z.P(i < 4 ? 'cuello' : i < 7 ? 'pecho' : 'lomo', petalo(.34 - i * .015, .07, { copa: .5, curva: .6, th: .018 }), 'pano', ['#8a5418', '#f0b84a', '#fff4c8'], [(i % 2 - .5) * .1, 1.03 - i * .012, .26 - i * .1], [-.75, 0, (i % 2 - .5) * -.5], 1, { u: 1 });
      lados((s, l) => z.L(['cabeza'], [[s * .07, 1.08, .44], [s * .16, 1.22, .36], [s * .15, 1.38, .3]], u => .04 * (1 - u * .85), 'liso', HUES, { n: 10 })) }
  }), VIEJO];
  D.lanudo_estepa = [z => { BESTIAS_LANUDO(z, ['#4a2814', '#9a6034', '#dca870'], ['#4a3028', '#8a6450', '#b88a6c'], 'lanudoe'); // colmillos largos, manto de cuero con runas y piedras colgando
    lados((s, l) => { z.L(['cabeza'], [[s * .09, .78, .7], [s * .17, .6, .88], [s * .2, .6, 1.08], [s * .14, .74, 1.2]], u => .045 * Math.pow(1 - u, .6), 'liso', HUES, { n: 18, s: 8 }); for (let i = 0; i < 3; i++) z.P('lomo', petalo(.34, .13, { per: CINTA, copa: .3, curva: .25, th: .025 }), 'cuero', ['#5a2412', '#b0522c', '#ffc070'], [s * .3, 1.0, .02 - i * .24], [Math.PI, s * PI2, s * -.25], 1, { u: 1 }) });
    for (let i = 0; i < 3; i++) z.P('lomo', roca(.1 - i * .015, 6 + i, 1), 'piedra', PIE, [0, 1.12 + i * .1, -.22], undefined, [1.3, .7, 1.1]); z.P('lomo', faceta(.035, 1.3), 'joya', ['#c8641c', '#ffc04a', '#ffffff'], [0, 1.42, -.22]) }];
  D.gigante = [z => yeti(z, {
    k: 'gigante', pelo: ['#2e180a', '#6e4220', '#b07a44'], piel: ['#8a5836', '#c89068'], cuerno: ['#8a6a48', '#e8d4b0', '#ffffff'], garra: ['#5a4030', '#c8b090'], ojo: '#ffb03a',
    mas(z) { z.P('pelvis', toro(.35, .05, 30), 'cuero', ['#4a2412', '#9a5a30'], [0, 1.02, 0], [1.57, 0, 0], [1.05, .95, 1]); z.P('pelvis', toro(.1, .024, 22), 'oro', BRO, [0, 1.02, .37]);
      for (let i = 0; i < 7; i++) { const a = (i - 3) * .42; z.P('pelvis', petalo(.44, .13, { per: CINTA, copa: .3, curva: .15, th: .025 }), 'cuero', ['#6a2c18', '#b8603a', '#e8a060'], [Math.sin(a) * .34, .98, Math.cos(a) * .33], [Math.PI - .1, a, 0], 1, { u: 1, yxz: 1 }) }
      lados((s, l) => { z.P('brazo' + l, roca(.24, 9 + s, 2), 'piedra', PIE, [s * .46, 1.74, .02], undefined, [1.1, .7, 1]); z.P('antebrazo' + l, toro(.22, .045, 24), 'oro', BRO, [s * .515, .9, .08], [1.4, 0, 0]) });
      for (let i = 0; i < 5; i++) { const a = (i - 2) * .3; z.P('pecho', roca(.055, 3 + i, 1), i % 2 ? 'piedra' : 'liso', i % 2 ? PIE : HUES, [Math.sin(a) * .34, 1.5 - .1 * Math.cos(a * 1.6), .28 + Math.cos(a) * .12]) } z.polvo('pecho', '#ffd890', [0, 1.4, 0], .9, 7, .02) }
  })];
  D.urgan = [z => yeti(z, {
    k: 'urgan', pelo: ['#3a2c24', '#7e6a58', '#c8b49a'], piel: ['#6a3e28', '#b07850'], cuerno: BRO, garra: ['#5a4030', '#d8c0a0'], ojo: '#ff8a20',
    mas(z) {
      z.P('cabeza', toro(.3, .04, 34), 'oro', BRO, [0, 2.05, .1], [1.45, 0, 0]); for (let i = 0; i < 7; i++) { const a = (i - 3) * .42; z.P('cabeza', roca(.09 + (i === 3 ? .04 : 0), 20 + i, 1), 'piedra', PIE, [Math.sin(a) * .29, 2.16 + (i === 3 ? .08 : 0), .1 + Math.cos(a) * .27], undefined, [.7, 1.9, .6]) } z.P('cabeza', faceta(.06, 1.2), 'joya', ['#c84a10', '#ffb040', '#ffffff'], [0, 2.04, .42]);
      lados((s, l) => { for (let i = 0; i < 4; i++) z.P('brazo' + l, roca(.2 - i * .025, 30 + i, 1), 'piedra', PIE, [s * (.38 + i * .08), 1.86 - i * .07, -.02 + (i % 2) * .08], [0, 0, -s * i * .25], [.75, 1.5, .8]); z.P('antebrazo' + l, toro(.225, .05, 24), 'oro', BRO, [s * .515, .86, .09], [1.4, 0, 0]); z.P('antebrazo' + l, toro(.21, .035, 24), 'oro', BRO, [s * .518, .74, .1], [1.4, 0, 0]) });
      for (let i = 0; i < 9; i++) { const u = (i / 8 - .5) * 2; z.L(['pecho', 'columna', 'pelvis'], [[u * .36, 1.68, -.2], [u * .46, 1.3, -.38], [u * .54, .8, -.44], [u * .62, .3, -.52]], v => .1 * (.9 + .4 * v) * (v > .95 ? .5 : 1), 'pano', ['#5a1c14', '#a8402a', '#7a2a1c'], { n: 12, s: 8, plano: .35 }) } z.P('pecho', peluda(.52, .13, .38, .4, 14), 'pano', ['#8a5418', '#f0c060', '#fff0c0'], [0, 1.66, 0]); z.P('pecho', toro(.13, .03, 24), 'oro', BRO, [0, 1.48, .42]); z.P('pecho', roca(.08, 8, 1), 'piedra', PIE, [0, 1.48, .44]);
      for (let i = 0; i < 5; i++) z.L(['pelvis'], [[(i - 2) * .13, 1.0, .35], [(i - 2) * .14, .84, .39], [(i - 2) * .15, .7, .37]], u => .04 * (1 - u * .85), 'liso', HUES, { n: 6 }); z.polvo('pecho', '#ffd080', [0, 1.5, 0], 1.05, 14, .026)
    }
  })];
  D.escaram_bronce = [z => { h.escaram(z, ['#3a1c0c', '#8a5426', '#d8a060'], ['#103a42', '#2a8288', '#90d8d4'], 'escaramb'); // engranajes y remaches sobre la concha, y un núcleo que late
    lados((s, l) => { for (const [y, q, r] of [[.86, -.2, .11], [.8, -.5, .085]]) { z.P('abd2', toro(r, .022, 20), 'oro', BRO, [s * .16, y, q], [1.35, s * .5, 0]); for (let i = 0; i < 8; i++) { const a = i / 8 * TAUC; z.P('abd2', new T.BoxGeometry(.04, .04, .04), 'oro', BRO, [s * (.16 + Math.cos(a) * r * 1.15 * .9), y + .02 - Math.cos(a) * r * .5, q + Math.sin(a) * r * 1.15]) } z.P('abd2', faceta(r * .5, .8), 'joya', VIV, [s * .17, y + .02, q]) } }); z.P('cabeza', faceta(.05, 1.2), 'joya', VIV, [0, .72, .5]); z.polvo('abd2', '#5ae0e8', [0, .8, -.3], .5, 7, .014) }];
  const ENGR = (k, b, p, r, rot) => { k(b, toro(r, r * .2, 26), 'oro', BRO, p, rot); for (let i = 0; i < 10; i++) { const a = i / 10 * TAUC; k(b, new T.BoxGeometry(r * .3, r * .34, r * .26), 'oro', BRO, [p[0] + Math.sin(a) * r * 1.2, p[1] + Math.cos(a) * r * 1.2, p[2]], [0, 0, -a]) } for (let i = 0; i < 4; i++) k(b, new T.BoxGeometry(r * .16, r * 1.8, r * .14), 'oro', BRO2, p, [0, 0, i * Math.PI / 4]) };
  D.automata = [z => golem(z, {
    k: 'automata', t: 'acero', r: ['#3a1c0c', '#83502a', '#c89058'], r2: ['#241208', '#54321a', '#84582e'], oro: ['#2a4a50', '#7ab8b8'], nuc: VIV, luz: '#7af0f8',
    hombro(k, l, s, e) { for (let i = 0; i < 3; i++) k('brazo' + e, new T.SphereGeometry(.34 - i * .05, 20, 8, 0, TAUC, 0, 1.3), 'oro', BRO, [s * (.48 + i * .04), 1.8 - i * .1, .02], [0, 0, -s * (.4 + i * .15)], [1, .9, 1.05]); for (let i = 0; i < 5; i++) { const a = i / 5 * TAUC; k('brazo' + e, esf(.028), 'oro', ['#8a8a70', '#f0f0d0'], [s * .56 + Math.cos(a) * .2, 2.02 - Math.abs(Math.cos(a)) * .06, .02 + Math.sin(a) * .22]) } },
    mas(k, l) { ENGR(k, 'pecho', [0, 1.6, -.42], .3, [0, 0, 0]); l(['cabeza'], [[0, 2.18, .28], [0, 2.36, .16], [0, 2.38, -.04], [0, 2.2, -.2]], u => .06 * (1 - u * .4), 'oro', ['#2a4a50', '#7ab8b8', '#e0ffff'], { n: 14, s: 8 }); for (const s of [-1, 1]) l(['pecho'], [[s * .16, 1.7, -.3], [s * .26, 2.0, -.42], [s * .24, 2.24, -.44]], .055, 'oro', BRO, { n: 8, s: 9 }) }
  })];
  D.karduun = [z => golem(z, {
    K: 1.274, k: 'karduun', t: 'acero', r: ['#36190a', '#865026', '#d8a060'], r2: ['#2a140a', '#6a3e1c', '#a87440'], oro: ['#1c4a52', '#6ac0c4', '#e0ffff'], nuc: VIV, luz: '#8af4fa',
    hombro(k, l, s, e) { for (let i = 0; i < 4; i++) k('brazo' + e, new T.SphereGeometry(.38 - i * .05, 22, 8, 0, TAUC, 0, 1.3), 'oro', i % 2 ? ['#1c4a52', '#5aa8ac', '#d0f8f8'] : BRO, [s * (.5 + i * .04), 1.84 - i * .1, .02], [0, 0, -s * (.4 + i * .15)], [1, .9, 1.05]); for (let i = 0; i < 3; i++) l(['brazo' + e], [[s * (.46 + i * .1), 2.04 - i * .05, -.06], [s * (.5 + i * .13), 2.3 - i * .08, -.1], [s * (.46 + i * .15), 2.5 - i * .12, -.06]], u => .06 * (1 - u * .85), 'oro', BRO, { n: 10, s: 7 }) },
    mas(k, l) {
      ENGR(k, 'pecho', [0, 2.0, -.42], .6); k('pecho', toro(.4, .02, 40), 'luz', '#8af4fa', [0, 2.0, -.4]); ENGR(k, 'pecho', [-.52, 1.4, -.4], .24); ENGR(k, 'pecho', [.52, 1.4, -.4], .24);
      k('cabeza', toro(.25, .04, 30), 'oro', BRO, [0, 2.1, .12], [1.45, 0, 0]); for (let i = 0; i < 7; i++) { const a = (i - 3) * .4; k('cabeza', new T.BoxGeometry(.075, .24 - Math.abs(i - 3) * .03, .05), 'oro', BRO, [Math.sin(a) * .25, 2.22 - Math.abs(i - 3) * .012, .12 + Math.cos(a) * .24], [.1, a, 0]) } k('cabeza', faceta(.065, 1.3), 'joya', VIV, [0, 2.14, .39]);
      for (const s of [-1, 1]) k('pelvis', petalo(.5, .13, { per: CINTA, curva: .2, th: .03 }), 'oro', BRO, [s * .16, 1, .26], [Math.PI - .1, 0, s * .12], 1, { u: 1 }); k('pelvis', faceta(.07, 1.2), 'joya', VIV, [0, 1.0, .32])
    }
  })];
  D.salamandra = [z => {
    const F = ['#ff4a0a', '#ffa82a', '#fff4b0'], F4 = ['#8a1c0c', ...F]; z.cara('hocico', [.185, .125, .24], [0, .42, .62], [2.5, .75, 1.8], (g, c) => { for (const s of [-1, 1]) fiero(g, 128 + s * 60, 132, 36, 28, '#ffe04a', s, { cerrado: c }) }, 'salam');
    ['cuello', 'pecho', 'lomo', 'pelvis', 'cola2', 'cola3', 'cola4', 'cola5'].forEach((n, i) => { const p = z.R(n); for (let k = 0; k < 2; k++) z.P(n, petalo((.36 - Math.abs(i - 2) * .035) * (k ? .65 : 1), .08, { curva: .8, copa: .3, th: .02 }), k ? 'luz' : 'joya', k ? ['#ffd04a', '#fffbe0'] : F4, [0, p[1] + .13 - Math.max(0, i - 3) * .02, p[2] - .05 + k * .06], [-.5, 0, 0], 1, { u: 1 }) });
    lados((s, l) => { for (let i = 0; i < 3; i++) z.P('cabeza', petalo(.3 - i * .05, .055, { curva: .5, copa: .4, th: .016 }), 'joya', F4, [s * .16, .42 - i * .05, .46], [-.5, 0, -s * (.9 + i * .45)], 1, { u: 1 }); z.L(['cabeza'], [[s * .07, .4, .5], [s * .19, .55, .4], [s * .19, .74, .34]], u => .045 * (1 - u * .9), 'oro', ORO, { n: 10 }); for (const a of ['mano', 'pie']) { const p = z.R(a + l); z.P(a + l, toro(.07, .018, 18), 'oro', ORO, [p[0] * .94, p[1] + .06, p[2] - .02], [1.4, 0, 0]) } for (const n of ['pecho', 'lomo']) z.P(n, faceta(.05, 1.3), 'joya', F, [s * .2, .42, z.R(n)[2]]) });
    const t = z.R('cola5'); for (let i = 0; i < 7; i++) { const a = i / 7 * TAUC; z.P('cola5', petalo(.36, .07, { curva: -.5, th: .03 }), i % 2 ? 'luz' : 'joya', F, [Math.sin(a) * .03, t[1] + .04 + Math.cos(a) * .03, t[2] - .3], [-1.5 + Math.cos(a) * .35, 0, Math.sin(a) * .4], 1, { u: 1 }) } z.polvo('lomo', '#ffc04a', [0, .45, -.2], .7, 10, .016)
  }, VIEJO];
  D.dragon = [z => {
    const F = ['#8a0c0c', '#ff4a14', '#ffd04a'], N = ['#2a0c14', '#7a1c2a', '#ff9a6a']; z.cara('hocico', [.33, .25, .44], [0, 2.62, 1.5], [2.5, .8, 1.8], (g, c) => { for (const s of [-1, 1]) fiero(g, 128 + s * 60, 134, 36, 27, '#ffd83a', s, { cerrado: c, a: -.36, p: .1 }) }, 'dragon');
    lados((s, l) => {
      z.L(['cabeza'], [[s * .18, 2.74, 1.3], [s * .42, 2.98, 1.02], [s * .52, 3.3, .78], [s * .36, 3.66, .72]], u => .13 * Math.pow(1 - u, .6) * (1 + .1 * Math.sin(u * 56)), 'oro', ORO, { n: 34, s: 10 }); z.L(['cabeza'], [[s * .26, 2.62, 1.3], [s * .52, 2.66, 1.1], [s * .72, 2.84, .94]], u => .08 * (1 - u * .92), 'oro', ORO, { n: 12 }); for (let i = 0; i < 4; i++) z.P('cabeza', petalo(.5 - i * .07, .1, { curva: .5, copa: .4, th: .02 }), 'joya', F, [s * .24, 2.56 - i * .08, 1.2], [-.8, 0, -s * (1 + i * .3)], 1, { u: 1 });
      for (let i = 0; i < 4; i++) { z.P('brazo' + l, new T.SphereGeometry(.34 - i * .045, 20, 9, 0, TAUC, 0, 1.4), 'acero', N, [s * (.46 + i * .03), 1.36 - i * .16, .46], [0, 0, -s * (.9 + i * .08)]); z.P('brazo' + l, toro(.336 - i * .045, .02, 26), 'oro', ORO, [s * (.46 + i * .03), 1.38 - i * .16, .46], [1.57, s * (.9 + i * .08), 0], 1, { sil: false }) } for (let i = 0; i < 3; i++) z.L(['brazo' + l], [[s * .6, 1.6, .3 + i * .15], [s * .8, 1.78, .26 + i * .15], [s * .9, 2.02, .18 + i * .15]], u => .06 * (1 - u * .9), 'oro', ORO, { n: 8 });
      z.P('mano' + l, toro(.15, .035, 24), 'oro', ORO, [s * .44, .36, .58], [1.5, 0, 0]); z.P('pie' + l, toro(.16, .035, 24), 'oro', ORO, [s * .46, .38, -.78], [1.5, 0, 0]); const m = z.R('alaM' + l); z.P('alaM' + l, cristal(.55, .1, 6), 'oro', ORO, m, [0, 0, -s * .5]); z.P('alaM' + l, faceta(.09, 1.3), 'joya', F, [m[0], m[1] - .02, m[2] + .1]);
      // alas nuevas: brazo, tres dedos curvos con garra y membrana con caída entre cada dedo, colgada de los huesos del ala
      const X = q => [s * q[0], q[1], q[2]], C = X([.3, 1.78, .35]), W = X([1.36, 2.68, .21]), DE = [X([3.38, 1.97, -.27]), X([3.16, 1.3, -.94]), X([2.71, .74, -1.33])], Bp = X([1.14, .72, -1.05]), Hb = X([.36, 1.26, -.3]);
      const bH = z.B('alaH' + l), bC = z.B('alaC' + l), bM = z.B('alaM' + l), MEM = ['#2a040c', '#8a1018', '#ff6a1c'];
      const mem = (c, a, b, cae, cad) => z.f(s > 0 ? membrana(c, b, a, cae) : membrana(c, a, b, cae), 'liso', MEM, cad);
      z.L(['alaC' + l, 'alaM' + l], [C, X([.82, 2.34, .32]), W], u => .095 * (1 - u * .4), 'acero', N, { n: 16, s: 8 });
      DE.forEach((q, i) => { const md = [(W[0] + q[0]) / 2, (W[1] + q[1]) / 2 + .2 - i * .06, (W[2] + q[2]) / 2]; z.L(['alaM' + l], [W, md, q], u => .065 * (1 - u * .8), 'acero', N, { n: 16, s: 8 }); z.P('alaM' + l, petalo(.34, .07, { curva: .5, th: .03 }), 'oro', ORO, q, [0, 0, -s * (1.2 + i * .45)], 1, { u: 1 }) });
      mem(W, DE[0], DE[1], .3, [bM, bM]); mem(W, DE[1], DE[2], .3, [bM, bM]); mem(W, DE[2], Bp, .32, [bM, bC]); mem(C, W, Bp, .04, [bC, bM]); mem(C, Bp, Hb, .26, [bC, bH]);
    });
    [['cuello3', .52, .2], ['cuello2', .56, .25], ['cuello1', .6, .34], ['pecho', .66, .42], ['lomo', .62, .42], ['cola2', .52, .32], ['cola3', .44, .25], ['cola4', .36, .19], ['cola5', .3, .14], ['cola6', .24, .1]].forEach(([n, a, r]) => { const p = z.R(n); z.P(n, petalo(a, a * .26, { curva: .7, copa: .3, th: .035 }), 'joya', F, [0, p[1] + r, p[2] - .04], [-.55, 0, 0], 1, { u: 1 }); z.P(n, petalo(a * .6, a * .14, { curva: .7, th: .03 }), 'oro', ORO, [0, p[1] + r, p[2] + .04], [-.5, 0, 0], 1, { u: 1 }) });
    z.P('pecho', toro(.21, .045, 28), 'oro', ORO, [0, 1.24, .74], [-.35, 0, 0]); z.P('pecho', faceta(.18, 1.15), 'joya', ['#ff3a0a', '#ffc04a', '#ffffff'], [0, 1.24, .73]); for (let i = 0; i < 5; i++) z.P(i < 2 ? 'cuello1' : i < 4 ? 'cuello2' : 'cuello3', petalo(.3, .2 - i * .02, { per: REDON, copa: -.5, th: .025 }), 'oro', ORO, [0, 1.38 + i * .2, .78 + i * .12], [2.75, 0, 0], 1, { u: 1 });
    const t = z.R('cola6'); for (const a of [-.7, 0, .7]) z.P('cola6', petalo(.6, .12, { copa: .3, th: .04 }), 'joya', F, [0, t[1], t[2] - .5], [-1.57, 0, a], 1, { u: 1 }); z.polvo('pecho', '#ffb04a', [0, 1.6, .2], 1.6, 14, .04)
  }, /^(?!ojo|iris|pupila|luz_ojo|membrana|hueso_ala|garra_ala)/];
  Object.assign(h, { golem, yeti, lobo, sapo: typeof sapo === 'function' ? sapo : null, VIEJO });
})();
