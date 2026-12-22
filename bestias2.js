// bestias2.js — esqueletos, espectros y criaturas del desierto (ver bestias.js)
(() => {
  const { esf, tubo, petalo, peluda, cristal, faceta } = FIG, { D, h } = BESTIAS, { V, toro, lados, tierno, malo } = h;

  // ================= esqueletos: guerrero errante y Rey Óseo =================
  function esqueleto(z, p) {
    const K = p.K, q = (x, y, w) => [x * K, y * K, w * K], H = ['#a89078', '#f0e2c8', '#fffaf0'];
    const k = (b, g, t, c, o, r, s, e) => z.P(b, g, t, c, q(...o), r, s == null ? K : Array.isArray(s) ? s.map(v => v * K) : s * K, e);
    const l = (b, pts, rad, t, c, o) => z.L(b, pts.map(v => q(...v)), typeof rad === 'number' ? rad * K : u => rad(u) * K, t, c, o);
    const hue = u => .034 + .022 * Math.pow(Math.abs(u * 2 - 1), 3);
    l(['pelvis', 'columna', 'pecho', 'cuello'], [[0, .94, 0], [0, 1.1, -.02], [0, 1.3, -.04], [0, 1.5, 0]], u => .04 + .012 * Math.sin(u * 52), 'liso', H, { n: 30, s: 9 });
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const w = [.15, .19, .2, .18, .13][i], y = 1.42 - i * .062; l(['pecho'], [[0, y, -.07], [s * w, y - .01, -.03], [s * w * .95, y - .05, .09], [s * .03, y - .06, .13]], .019, 'liso', H, { n: 12, s: 6 }) }
    l(['pecho'], [[0, 1.42, .12], [0, 1.2, .14]], .026, 'liso', H, { n: 5 }); k('pecho', faceta(.07, 1.5), 'joya', p.alma, [0, 1.3, .03]); k('pelvis', esf(.14), 'liso', H, [0, .95, 0], undefined, [1.15, .55, .8]);
    lados((s, e) => {
      l(['brazo' + e], [[s * .2, 1.43, 0], [s * .27, 1.14, -.02]], hue, 'liso', H, { n: 10 }); l(['antebrazo' + e], [[s * .265, 1.14, -.02], [s * .31, .87, .06]], hue, 'liso', H, { n: 10 }); k('mano' + e, esf(.06), 'liso', H, [s * .31, .84, .07]);
      for (let i = 0; i < 4; i++) l(['mano' + e], [[s * .31, .83, .04 + i * .025], [s * .34, .76, .05 + i * .028], [s * .3, .72, .06 + i * .03]], u => .017 * (1 - u * .5), 'liso', H, { n: 5, s: 5 });
      l(['muslo' + e], [[s * .1, .92, 0], [s * .115, .51, .02]], hue, 'liso', H, { n: 10 }); l(['pierna' + e], [[s * .115, .5, .02], [s * .115, .1, -.02]], hue, 'liso', H, { n: 10 }); k('pie' + e, esf(.09), 'cuero', p.bota, [s * .115, .05, .04], undefined, [1, .6, 1.6]);
      l(['pierna' + e], [[s * .115, .3, 0], [s * .115, .08, -.01]], u => .085 - .02 * u, p.me, p.met, { n: 6, s: 12 }); k('pierna' + e, toro(.087, .016, 18), 'oro', p.oro, [s * .115, .3, 0], [Math.PI / 2, 0, 0]); k('pierna' + e, faceta(.05, 1.1), p.me, p.met, [s * .115, .5, .06]);
      l(['antebrazo' + e], [[s * .275, 1.08, -.005], [s * .305, .9, .05]], u => .068 - .008 * u, p.me, p.met, { n: 6, s: 12 }); k('antebrazo' + e, toro(.07, .014, 16), 'oro', p.oro, [s * .277, 1.07, 0], [1.4, 0, 0]);
      for (let i = 0; i < 3; i++) { k('brazo' + e, new T.SphereGeometry(.15 - i * .022, 18, 8, 0, TAUC, 0, 1.5), p.me, p.met, [s * (.23 + i * .03), 1.42 - i * .075, 0], [0, 0, -s * (.45 + i * .16)], [1, .85, 1.02]); k('brazo' + e, toro(.15 - i * .022, .011, 22), 'oro', p.oro, [s * (.23 + i * .03), 1.425 - i * .075, 0], [Math.PI / 2, s * (.45 + i * .16), 0], [1, 1.02, 1], { sil: false }) }
      for (const [x, a, d] of p.puas) l(['brazo' + e], [[s * x, 1.52, 0], [s * (x + .06), 1.52 + a * .5, -.01], [s * (x + d), 1.52 + a, -.03]], u => .042 * (1 - u * .92), p.tpua, p.pua, { n: 8 })
    });
    k('cabeza', esf(.2, 2), 'liso', ['#c8b090', '#f4e8d0', '#fffaf0'], [0, 1.73, 0], undefined, [1, .98, 1.06]); k('cabeza', esf(.13), 'liso', ['#c8b090', '#f4e8d0'], [0, 1.6, .1], undefined, [1, .62, .85]); k('mandibula', esf(.115), 'liso', ['#a89078', '#f0e2c8'], [0, 1.535, .085], undefined, [1, .42, .9]);
    for (let i = 0; i < 7; i++) { const a = (i - 3) * .24; k('cabeza', esf(.02, .5), 'liso', '#fffaf0', [Math.sin(a) * .115, 1.565, .09 + Math.cos(a) * .112], undefined, [.8, 1.35, .7]) }
    z.cara('cabeza', [.208 * K, .203 * K, .22 * K], q(0, 1.73, 0), [2.1, .8, 2.2], (g, c) => {
      for (const s of [-1, 1]) {
        g.save(); g.translate(128 + s * 50, 128); g.rotate(s * .12); const v = g.createRadialGradient(0, 4, 4, 0, 0, 46); v.addColorStop(0, p.luz); v.addColorStop(.32, shade(p.luz, .45)); v.addColorStop(.7, '#1a0e1c'); v.addColorStop(1, '#1a0e1c'); g.fillStyle = v; g.beginPath(); g.ellipse(0, 0, 40, 44, 0, 0, 7); g.fill();
        if (!c) { g.shadowColor = p.luz; g.shadowBlur = 22; g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(-s * 4, 4, 11, 15, 0, 0, 7); g.fill() } g.restore();
        g.strokeStyle = '#4a3428'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(128 + s * 12, 96); g.quadraticCurveTo(128 + s * 50, 70, 128 + s * 94, 92); g.stroke()
      }
      g.fillStyle = '#2a1820'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(128 + s * 8, 178, 6, 13, -s * .25, 0, 7); g.fill() }
      g.strokeStyle = 'rgba(90,64,44,.7)'; g.lineWidth = 4; g.beginPath(); g.moveTo(168, 40); g.lineTo(158, 60); g.lineTo(172, 74); g.stroke()
    }, p.k);
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAUC, at = Math.cos(a) < -.2; k('pelvis', petalo(at ? .5 : .34 + .05 * (i % 2), .1, { per: u => 1 - .35 * u * u * (i % 2 ? 1 : .4), curva: .25, th: .012, copa: .2 }), 'pano', p.tela, [Math.sin(a) * .13, .97, Math.cos(a) * .1], [Math.PI - .18, a, 0], 1, { u: 1, yxz: 1 }) }
    k('pelvis', toro(.155, .03), 'cuero', ['#4a2c1c', '#9a6a3a'], [0, .985, 0], [Math.PI / 2, 0, 0], [1, .82, 1]); k('pelvis', esf(.052), 'oro', p.oro, [0, .985, .14], undefined, [1, 1, .6]); k('pelvis', faceta(.03, 1.1), 'joya', p.alma, [0, .985, .165]);
    const nc = p.rey ? 7 : 5; for (let i = 0; i < nc; i++) { const u = (i / (nc - 1) - .5) * 2; l(['pecho', 'columna', 'pelvis'], [[u * .17, 1.46, -.1], [u * .24, 1.2, -.2], [u * .32, .85, -.26], [u * .4, p.rey ? .22 : .5 + .08 * (i % 2), -.36]], v => (p.rey ? .085 : .075) * (.8 + .5 * v) * (v > .94 ? .5 : 1), 'pano', p.tela, { n: 12, s: 8, plano: .35 }) }
    k('pecho', toro(.15, .04), 'pano', p.rey ? ['#c8b8d8', '#ffffff'] : p.tela, [0, 1.49, -.01], [1.4, 0, 0], [1.15, 1, 1.2]);
    p.cabeza(k, l); p.armas(k, l, z)
  }
  // espada: o = empuñadura, d = dirección
  const hoja = (k, l, b, o, d, L, w, c, luz, oro, gema) => {
    const Z = V(...d).normalize(), e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), Z)), r = [e.x, e.y, e.z], at = t => [o[0] + Z.x * t, o[1] + Z.y * t, o[2] + Z.z * t], S = new T.Shape();
    S.moveTo(-w * .75, 0); S.lineTo(-w, L * .12); S.lineTo(-w * .78, L * .2); S.lineTo(-w * .95, L * .72); S.lineTo(0, L); S.lineTo(w * .95, L * .72); S.lineTo(w * .78, L * .2); S.lineTo(w, L * .12); S.lineTo(w * .75, 0);
    const g = new T.ExtrudeGeometry(S, { depth: .012, bevelEnabled: true, bevelSize: .02, bevelThickness: .018, bevelSegments: 1 }); g.translate(0, 0, -.006); k(b, g, 'acero', c, at(.1), r);
    k(b, new T.CylinderGeometry(.01, .016, L * .78, 4), 'luz', luz, at(.12 + L * .4), r, [1, 1, 3.4]); l([b], [at(-.16), at(.08)], .026, 'cuero', ['#3a2014', '#8a5a34'], { n: 4 }); k(b, esf(.045), 'oro', oro, at(-.18)); k(b, faceta(.05, 1.1), 'joya', gema, at(.09)); return { at, r }
  };
  const BR = ['#8a5a24', '#d89a48'], OR = ['#b8741c', '#ffd65a'], ORO3 = ['#b8741c', '#ffd65a', '#fff4c0'];
  D.esque = [z => esqueleto(z, {
    k: 'esque', K: 1, alma: ['#1c8ae0', '#a0f4ff'], luz: '#5af0ff', bota: ['#4a3020', '#8a6040'], me: 'acero', met: ['#4a4438', '#8a7c68', '#c8b898'], oro: BR, tela: ['#6a1420', '#c83a38', '#8a1c28'], puas: [[.24, .12, .08]], tpua: 'liso', pua: ['#c8b090', '#fffaf0'],
    cabeza(k, l) {
      k('cabeza', new T.SphereGeometry(.222, 24, 10, 0, TAUC, 0, 1.35), 'acero', ['#5a5040', '#9a8a70', '#d8c8a8'], [0, 1.755, -.015], [-.12, 0, 0], [1, 1.02, 1.06]); k('cabeza', toro(.219, .02, 30), 'oro', BR, [0, 1.8, -.01], [Math.PI / 2 - .12, 0, 0], [1, 1.06, 1]); k('cabeza', petalo(.2, .04, { per: u => 1 - u * .5, th: .02 }), 'oro', BR, [0, 1.83, .215], [Math.PI - .1, 0, 0], .8);
      for (let i = 0; i < 8; i++) k('cabeza', petalo(.24 - Math.abs(i - 3) * .015, .045, { curva: .9, copa: .3, th: .02 }), 'pano', ['#6a1420', '#e84a40', '#ffa080'], [0, 1.98 - Math.max(0, i - 3) * .05, .1 - i * .05], [.5 - i * .28, 0, 0], 1, { u: 1 });
      for (const s of [-1, 1]) l(['cabeza'], [[s * .2, 1.86, 0], [s * .32, 1.93, .03], [s * .34, 2.08, .06]], u => .045 * (1 - u * .9), 'liso', ['#c8b090', '#fffaf0'], { n: 9 })
    },
    armas(k, l, z) {
      hoja(k, l, 'mano_R', [-.32, .8, .1], [-.12, .75, 1], .82, .05, ['#5a6478', '#a8b8d0', '#e8f4ff'], '#7af4ff', BR, ['#1c8ae0', '#a0f4ff']); for (const s of [-1, 1]) l(['mano_R'], [[-.335, .86, .17], [-.335 + s * .09, .85, .19], [-.335 + s * .15, .91, .24]], u => .026 * (1 - u * .6), 'oro', BR, { n: 6 });
      const c = [.4, .93, .16]; k('mano_L', new T.CylinderGeometry(.25, .25, .04, 28), 'madera', ['#4a2818', '#a0683c'], c, [0, 0, -Math.PI / 2], 1); k('mano_L', toro(.25, .028, 34), 'acero', ['#5a5040', '#c8b898'], c, [0, Math.PI / 2, 0]); k('mano_L', toro(.14, .014, 26), 'oro', BR, [.425, .93, .16], [0, Math.PI / 2, 0]); k('mano_L', esf(.085), 'liso', ['#c8b090', '#fffaf0'], [.43, .95, .16], undefined, [.6, 1, 1]);
      for (const s of [-1, 1]) k('mano_L', esf(.022, .5), 'luz', '#7af4ff', [.477, .955, .16 + s * .032]); for (let i = 0; i < 8; i++) { const a = i / 8 * TAUC; k('mano_L', esf(.018, .5), 'acero', '#e8d8b8', [.425, .93 + Math.cos(a) * .2, .16 + Math.sin(a) * .2]) } z.polvo('pecho', '#8af4ff', [0, 1.25, 0], .5, 7, .016)
    }
  })];
  D.varkh = [z => esqueleto(z, {
    k: 'varkh', K: 1.277, rey: 1, alma: ['#7a1ce0', '#e0a0ff', '#ffffff'], luz: '#c86aff', bota: ['#2a1c40', '#6a4a90'], me: 'acero', met: ['#1c1430', '#4a3878', '#9a80d8'], oro: OR, tela: ['#7a34c8', '#4a1c8a', '#240a50'], puas: [[.2, .3, .12], [.3, .22, .2]], tpua: 'oro', pua: ['#b8741c', '#ffe890'],
    cabeza(k, l) {
      k('cabeza', toro(.205, .03, 32), 'oro', OR, [0, 1.85, -.005], [Math.PI / 2 - .1, 0, 0], [1, 1.06, 1.3]);
      for (let i = 0; i < 9; i++) { const a = i / 9 * TAUC, a1 = i === 0 ? .34 : i % 2 ? .22 : .28; k('cabeza', cristal(a1, .034, 5), 'oro', ORO3, [Math.sin(a) * .2, 1.86 - Math.cos(a) * .02, Math.cos(a) * .212 - .005], [.3 * Math.cos(a), 0, -.3 * Math.sin(a)]); k('cabeza', faceta(.026, 1.2), 'joya', i % 2 ? ['#c81c5a', '#ffa0c0'] : ['#7a1ce0', '#e8c0ff'], [Math.sin(a + .35) * .215, 1.865 - Math.cos(a) * .02, Math.cos(a + .35) * .228]) }
      for (const s of [-1, 1]) l(['cabeza'], [[s * .18, 1.84, -.04], [s * .36, 1.9, -.06], [s * .42, 2.1, 0], [s * .33, 2.26, .08]], u => .062 * Math.pow(1 - u, .7) * (1 + .12 * Math.sin(u * 44)), 'liso', ['#2a1440', '#6a3aa0', '#d0a0ff'], { n: 24, s: 8 })
    },
    armas(k, l, z) {
      const w = hoja(k, l, 'mano_R', [-.32, .8, .1], [-.16, 1, .7], 1.08, .085, ['#2a1c50', '#6a4ac0', '#d0b8ff'], '#e88aff', OR, ['#c81c5a', '#ffa0c0']); for (const s of [-1, 1]) l(['mano_R'], [w.at(.08), w.at(.1).map((v, i) => v + (i === 0 ? s * .13 : 0)), w.at(.24).map((v, i) => v + (i === 0 ? s * .2 : 0))], u => .036 * (1 - u * .85), 'oro', ['#b8741c', '#ffe890'], { n: 8 });
      for (let i = 0; i < 9; i++) { const a = i * .7, r = .1 + .02 * Math.sin(a * 3); k('mano_L', petalo(.2 + .05 * (i % 3), .035, { curva: .7 }), 'luz', i % 2 ? '#c86aff' : '#f0c0ff', [.32 + Math.cos(a) * r * .5, .84, .1 + Math.sin(a) * r * .5], [Math.sin(a) * .35, 0, -Math.cos(a) * .35], 1, { u: 1 }) } z.polvo('pecho', '#d89aff', [0, 1.7, 0], .95, 14, .028)
    }
  })];

  // ================= espectros =================
  function espectro(z, p) {
    for (let k = 0; k < 2; k++) for (let i = 0; i < 11; i++) { const a = (i + k * .5) / 11 * TAUC, r = .1 + k * .035, L = (k ? 1.05 : 1.35) - .18 * ((i * .62) % 1), y0 = 1.28 - k * .12; z.L(['pecho', 'falda1', 'falda2', 'falda3'], [[Math.sin(a) * r * 1.5, y0, Math.cos(a) * r * 1.2], [Math.sin(a) * (r + .14), y0 - L * .35, Math.cos(a) * (r + .1) - .02], [Math.sin(a) * (r + .2), y0 - L * .7, Math.cos(a) * (r + .14) - .08], [Math.sin(a + .2) * (r + .25), Math.max(-.02, y0 - L), Math.cos(a + .2) * (r + .2) - .16]], u => .105 * (.8 + .5 * u) * Math.pow(1 - u, .45) + .004, 'pano', k ? p.man2 : p.man, { n: 16, s: 8, plano: .5 }) }
    z.P('pecho', peluda(.23, .25, .19, .2, 9), 'pano', p.man2, [0, 1.2, 0]); z.P('cabeza', peluda(.245, .27, .2, .12, 10), 'pano', p.man2, [0, 1.58, -.05]); z.P('cabeza', esf(.215, 2), 'liso', ['#0c0818', '#1c1234'], [0, 1.555, .03], undefined, [.9, .96, .92], { sil: false });
    const bor = []; for (let i = 0; i <= 30; i++) { const a = i / 30 * TAUC; bor.push([Math.sin(a) * .195, 1.55 + Math.cos(a) * .225 * (Math.cos(a) > 0 ? 1.12 : 1), .15 + .03 * Math.cos(a)]) } z.L(['cabeza'], bor, .05, 'pano', p.man2, { n: 40, s: 8 }); z.L(['cabeza'], bor.map(v => [v[0] * .93, 1.55 + (v[1] - 1.55) * .93, v[2] + .045]), .014, 'oro', p.oro, { n: 40, s: 6 });
    z.P('cabeza', petalo(.3, .13, { per: u => Math.pow(1 - u, .6), copa: .6, curva: 1.5, th: .03 }), 'pano', p.man2, [0, 1.76, -.02], [-.35, 0, 0], 1, { u: 1 });
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAUC; z.P('pecho', petalo(.22, .065, { copa: .5, curva: .5, th: .012 }), 'pano', p.man, [Math.sin(a) * .13, 1.36, Math.cos(a) * .11], [1.95, a, 0], 1, { u: 1, yxz: 1 }) } z.P('pecho', faceta(.055, 1.5), 'joya', p.gema, [0, 1.27, .24]); z.P('pecho', toro(.062, .013, 18), 'oro', p.oro, [0, 1.27, .235]);
    lados((s, l) => {
      const an = z.R('antebrazo' + l), m = z.R('mano' + l); z.L(['brazo' + l, 'antebrazo' + l], [[s * .15, 1.36, 0], an, [m[0], m[1] + .01, m[2]]], u => .07 + .06 * u, 'pano', p.man2, { n: 12, s: 12 });
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAUC; z.P('antebrazo' + l, petalo(.2 + .06 * (i % 2), .05, { curva: .3 }), 'pano', p.man, [m[0] + Math.sin(a) * .07, m[1] + .02, m[2] - .03 + Math.cos(a) * .06], [2.9, a, 0], 1, { u: 1, yxz: 1 }) }
      z.P('mano' + l, esf(.055), 'liso', p.piel, [m[0], m[1] - .02, m[2] + .04]); for (let i = 0; i < 4; i++) z.L(['mano' + l], [[m[0] + (i - 1.5) * .025, m[1] - .01, m[2] + .06], [m[0] + (i - 1.5) * .04, m[1] + .01, m[2] + .14], [m[0] + (i - 1.5) * .05, m[1] - .07, m[2] + .19]], u => .02 * (1 - u * .85), 'liso', p.piel, { n: 7, s: 6 });
      z.P('mano' + l, toro(.055, .016, 16), 'acero', ['#5a6a8a', '#d0e0f8'], [m[0], m[1], m[2] - .01]); for (let i = 0; i < 7; i++) z.P('mano' + l, toro(.03, .009, 12), 'acero', ['#5a6a8a', '#d0e0f8'], [m[0] + Math.sin(i * 1.1) * .012, m[1] - .07 - i * .045, m[2] - .01], [0, i % 2 * Math.PI / 2, 0], [.75, 1.15, 1])
    });
    const m = z.R('mano_R'), x = m[0], y = m[1] - .2, q = m[2] + .13; z.P('mano_R', toro(.04, .009, 14), 'oro', p.oro, [x, y + .11, q]); z.P('mano_R', new T.ConeGeometry(.09, .08, 6), 'oro', p.oro, [x, y + .05, q]); z.P('mano_R', new T.CylinderGeometry(.06, .07, .13, 6), 'gel', p.man, [x, y - .05, q]);
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAUC; z.P('mano_R', new T.CylinderGeometry(.008, .008, .14, 5), 'oro', p.oro, [x + Math.sin(a) * .07, y - .05, q + Math.cos(a) * .07]) } z.P('mano_R', new T.CylinderGeometry(.085, .06, .035, 6), 'oro', p.oro, [x, y - .13, q]); z.P('mano_R', petalo(.12, .034, { th: .03 }), 'luz', ['#ffffff', p.luz], [x, y - .11, q], undefined, 1, { u: 1 });
    z.cara('cabeza', [.205, .212, .208], [0, 1.555, .035], [1.9, .8, 2.2], malo(p.luz, { w: 42, h: 32, d: 52, y: 120, brillo: 40 }), p.k); z.polvo('pecho', p.luz, [0, 1, 0], .62, 12, .02)
  }
  D.espectro = [z => espectro(z, { k: 'espectro', man: ['#2a6ad0', '#4ab8f0', '#c8fcff'], man2: ['#1c2a6a', '#34509c', '#5a9ae0'], oro: ['#9a7a3a', '#f0d080'], gema: ['#1ca0c8', '#c0ffff'], piel: ['#5ab8e0', '#d8ffff'], luz: '#6af4ff' })];
  D.espectro_nieve = [z => { espectro(z, { k: 'espectron', man: ['#8ab8f0', '#d8f0ff', '#ffffff'], man2: ['#4a6ac0', '#a8d0f8', '#f4fcff'], oro: ['#8aa0c8', '#ffffff'], gema: ['#6a5af0', '#e8e0ff'], piel: ['#a8d8f8', '#ffffff'], luz: '#a8d0ff' }); for (let i = 0; i < 7; i++) { const a = (i - 3) * .42; z.P('cabeza', cristal(.26 - Math.abs(i - 3) * .04, .032, 6), 'joya', ['#4a7af0', '#b8e8ff', '#ffffff'], [Math.sin(a) * .2, 1.76 - Math.abs(a) * .06, .06], [.1, 0, -a * .6]) } }];

  D.fatuo = [z => { espectro(z, { k: 'fatuo', man: ['#0a6a5a', '#2affc8', '#e0fff6'], man2: ['#0c1a22', '#1a3a44', '#2a6a6a'], oro: ['#3a5a6a', '#a8fff0'], gema: ['#0a8a6a', '#e0fff6'], piel: ['#4affd8', '#ffffff'], luz: '#4affd8' });
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAUC; z.P('cabeza', petalo(.22 + .06 * (i % 3), .06, { curva: .6, copa: .4 }), 'luz', i % 2 ? '#4affd8' : '#c8fff0', [Math.sin(a) * .14, 1.8, Math.cos(a) * .1], [-.4 + Math.cos(a) * .3, 0, -Math.sin(a) * .4], 1, { u: 1 }) } z.polvo('cabeza', '#7affe0', [0, 1.7, 0], .55, 14, .02) }];
  const CORAL = ['#6a1c3a', '#e8506a', '#ffc0c8'], PERLA = ['#a8a0c8', '#f8f4ff', '#ffffff'], BRON = ['#2a4a44', '#5a8a7a', '#a8d8c0'];
  D.guardia_ahogado = [z => esqueleto(z, {
    k: 'guardiaa', K: 1.06, alma: ['#0a8a6a', '#a0fff0'], luz: '#4affd8', bota: ['#1a2a2a', '#3a5a54'], me: 'acero', met: ['#1a2a2c', '#3e6a64', '#8ac0b0'], oro: BRON, tela: ['#0c2a2e', '#1c5a5a', '#0a1c20'], puas: [[.24, .12, .08]], tpua: 'joya', pua: CORAL,
    cabeza(k, l) {
      k('cabeza', new T.SphereGeometry(.226, 24, 10, 0, TAUC, 0, 1.35), 'acero', ['#1a2a2c', '#3e6a64', '#8ac0b0'], [0, 1.755, -.015], [-.12, 0, 0], [1, 1.02, 1.06]); k('cabeza', toro(.222, .022, 30), 'oro', BRON, [0, 1.8, -.01], [Math.PI / 2 - .12, 0, 0], [1, 1.06, 1]);
      for (let i = 0; i < 6; i++) { const a = (i - 2.5) * .5; l(['cabeza'], [[Math.sin(a) * .2, 1.9, Math.cos(a) * .12 - .02], [Math.sin(a) * .26, 2.02 + .03 * (i % 2), Math.cos(a) * .14 - .06], [Math.sin(a) * .3 + .02, 2.12 + .05 * (i % 3), Math.cos(a) * .12 - .1]], u => .028 * (1 - u * .8), 'joya', CORAL, { n: 8, s: 6 }) }
      for (let i = 0; i < 7; i++) { const a = i * .9; k('cabeza', esf(.02, .5), 'joya', PERLA, [Math.sin(a) * .22, 1.72 + .05 * Math.cos(a * 2), Math.cos(a) * .2]) }
    },
    armas(k, l, z) {
      // tridente de bronce verdoso con puntas de coral
      const b = 'mano_R', o = [-.32, .8, .1], d = V(-.12, .9, .7).normalize(), at = t => [o[0] + d.x * t, o[1] + d.y * t, o[2] + d.z * t];
      l([b], [at(-.5), at(1.05)], .022, 'acero', BRON, { n: 6 }); for (const s of [-1, 0, 1]) l([b], [at(1.0), [at(1.08)[0] + s * .1, at(1.08)[1], at(1.08)[2]], [at(1.3)[0] + s * .12, at(1.3)[1] + (s ? 0 : .05), at(1.3)[2]]], u => .03 * (1 - u * .9), 'joya', CORAL, { n: 8 });
      k(b, faceta(.045, 1.2), 'joya', ['#0a8a6a', '#e0fff6'], at(1)); for (let i = 0; i < 4; i++) k(b, esf(.02, .5), 'joya', PERLA, at(.2 + i * .2));
      const c = [.4, .93, .16]; k('mano_L', new T.CylinderGeometry(.24, .24, .04, 6), 'acero', ['#1a2a2c', '#3e6a64'], c, [0, 0, -Math.PI / 2], 1); k('mano_L', toro(.24, .026, 6), 'oro', BRON, c, [0, Math.PI / 2, 0]); k('mano_L', faceta(.06, 1.2), 'joya', ['#0a8a6a', '#a0fff0'], [.43, .95, .16]);
      z.polvo('pecho', '#4affd8', [0, 1.25, 0], .5, 7, .016)
    }
  })];
  D.rey_ahogado = [z => esqueleto(z, {
    k: 'reyahog', K: 1.3, rey: 1, alma: ['#0a8a6a', '#a0fff0', '#ffffff'], luz: '#4affd8', bota: ['#0c1a1e', '#2a4a4a'], me: 'acero', met: ['#0c1418', '#2a4a50', '#7ab0a8'], oro: ['#7a5a1c', '#e8c060'], tela: ['#0a3a40', '#08262a', '#041416'], puas: [[.2, .3, .12], [.3, .22, .2]], tpua: 'joya', pua: CORAL,
    cabeza(k, l) {
      k('cabeza', toro(.21, .032, 32), 'oro', ['#7a5a1c', '#e8c060'], [0, 1.85, -.005], [Math.PI / 2 - .1, 0, 0], [1, 1.06, 1.3]);
      // corona de coral, perlas y ónix
      for (let i = 0; i < 11; i++) { const a = i / 11 * TAUC; l(['cabeza'], [[Math.sin(a) * .2, 1.86, Math.cos(a) * .22], [Math.sin(a) * .24, 2.0 + .04 * (i % 2), Math.cos(a) * .25], [Math.sin(a) * .22 + .03 * Math.cos(a * 3), 2.14 + .08 * ((i * .6) % 1), Math.cos(a) * .22]], u => .03 * (1 - u * .85), 'joya', CORAL, { n: 8, s: 6 });
        k('cabeza', esf(.028, .5), 'joya', i % 2 ? PERLA : ['#14121c', '#4a4468', '#e8e0ff'], [Math.sin(a + .3) * .218, 1.87, Math.cos(a + .3) * .232]) }
      k('cabeza', faceta(.05, 1.3), 'joya', ['#0a8a6a', '#a0fff0', '#ffffff'], [0, 1.95, .23]);
      for (const s of [-1, 1]) l(['cabeza'], [[s * .18, 1.84, -.04], [s * .34, 1.82, -.1], [s * .46, 1.7, -.12], [s * .5, 1.5, -.08]], u => .05 * Math.pow(1 - u, .7), 'pano', ['#0a3a40', '#1c6a6a', '#4affd8'], { n: 20, s: 8 })
    },
    armas(k, l, z) {
      const w = hoja(k, l, 'mano_R', [-.32, .8, .1], [-.16, 1, .7], 1.12, .09, ['#0c1a1e', '#2a6a64', '#a0fff0'], '#4affd8', ['#7a5a1c', '#e8c060'], ['#0a8a6a', '#a0fff0']);
      for (let i = 0; i < 6; i++) k('mano_R', esf(.022, .5), 'joya', PERLA, w.at(.25 + i * .14));
      for (let i = 0; i < 9; i++) { const a = i * .7, r = .1 + .02 * Math.sin(a * 3); k('mano_L', petalo(.2 + .05 * (i % 3), .035, { curva: .7 }), 'luz', i % 2 ? '#4affd8' : '#c8fff0', [.32 + Math.cos(a) * r * .5, .84, .1 + Math.sin(a) * r * .5], [Math.sin(a) * .35, 0, -Math.cos(a) * .35], 1, { u: 1 }) } z.polvo('pecho', '#7affe0', [0, 1.7, 0], .95, 16, .028)
    }
  })];

  // ================= desierto =================
  const escaram = (z, C, A, k) => {
    const G = ['#b8741c', '#ffe070'], J = ['#e02a4a', '#ffb0a0']; z.P('torax', esf(.26, 2), 'liso', C, [0, .5, .1], undefined, [1.1, .82, .9]);
    lados((s, l) => {
      z.P('abd2', new T.SphereGeometry(.37, 22, 14, s > 0 ? Math.PI * .5 : -Math.PI * .5, Math.PI, 0, 2), 'joya', A, [s * .012, .52, -.28], [-.12, s * .04, -s * .05], [1.02, .95, 1.3]); z.L(['abd2'], [[s * .02, .84, .1], [s * .03, .9, -.28], [s * .03, .66, -.72]], .018, 'oro', G, { n: 16 });
      for (const [x, y, q, r] of [[.17, .82, -.1, .05], [.22, .79, -.35, .06], [.16, .78, -.55, .045]]) { z.P('abd2', toro(r, .012, 18), 'oro', G, [s * x, y, q], [1.3, s * .5, 0], 1, { sil: false }); z.P('abd2', esf(r * .6, .5), 'joya', J, [s * x, y - .005, q], undefined, [1, .5, 1], { sil: false }) }
      for (let i = 0; i < 3; i++) z.pata(['p' + i + 'b' + l, 'p' + i + 'c' + l, 'p' + i + 'd' + l], [s * .56, 0, [.4, -.05, -.5][i]], [.06, .055, .045, .016], 'liso', C, { tn: 'oro', cn: '#f0b440', tp: 'oro', cp: ['#f0b440', '#8a5418'] });
      z.L(['mand' + l], [[s * .07, .4, .42], [s * .13, .36, .55], [s * .05, .34, .64]], u => .04 * (1 - u * .85), 'oro', G, { n: 8 }); z.L(['cabeza'], [[s * .12, .62, .34], [s * .2, .76, .42], [s * .16, .88, .5]], u => .045 * (1 - u * .85), 'oro', G, { n: 8 })
    });
    z.P('cabeza', esf(.21, 2), 'liso', C, [0, .52, .36], undefined, [1.12, .9, .95]); z.L(['cabeza'], [[0, .68, .42], [0, .86, .56], [0, 1.08, .56], [0, 1.22, .42]], u => .075 * Math.pow(1 - u, .65) * (1 + .1 * Math.sin(u * 40)), 'oro', ['#a85c14', '#ffc040', '#fff4c0'], { n: 24 }); z.P('cabeza', toro(.085, .02, 18), 'joya', J, [0, .7, .43], [1.1, 0, 0]);
    const b = z.R('bola'), bz = b[2] - .08; z.P('bola', esf(.33, 2), 'piedra', ['#b8843c', '#f0cc80', '#fff0b8'], [0, .33, bz]); for (let i = 0; i < 8; i++) { const a = i * 2.4, y = -.6 + i * .2, r = Math.sqrt(1 - y * y), n = V(Math.cos(a) * r, y, Math.sin(a) * r), e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), n)); z.P('bola', cristal(.16, .05, 6), 'joya', A, [n.x * .28, .33 + n.y * .28, bz + n.z * .28], [e.x, e.y, e.z]) } z.P('bola', toro(.335, .016, 34), 'oro', G, [0, .33, bz], [1.2, .4, 0]);
    z.cara('cabeza', [.244, .197, .208], [0, .52, .36], [2.2, .85, 2.2], tierno('#ff9a1c', { w: 25, h: 34, d: 56, risa: 11 }), k)
  };
  D.escaram = [z => escaram(z, ['#1c5a6a', '#2aa8a0', '#a0f4d8'], ['#c8641c', '#ffa82a', '#fff0a0'], 'escaram')];
  h.escaram = escaram; h.esqueleto = esqueleto; h.hoja = hoja;
  D.escorpion = [z => {
    const C = ['#6a0c24', '#d02a3c', '#ff8a6a'], N = ['#3a0818', '#8a1830'], G = OR, J = ['#7a1ce0', '#e0a0ff']; z.P('torax', esf(.24, 2), 'liso', C, [0, .4, .1], undefined, [1.05, .7, 1]);
    for (let i = 0; i < 4; i++) { z.P('abdomen', new T.SphereGeometry(.26 - i * .022, 22, 10, 0, TAUC, 0, 1.9), 'liso', C, [0, .38, -.02 - i * .1], [-.35, 0, 0], [1.05, .72, .75]); z.P('abdomen', toro(.262 - i * .022, .012, 30), 'oro', G, [0, .4, .02 - i * .1], [-.1, 0, 0], [1.05, .74, 1], { sil: false }) }
    for (let i = 0; i < 6; i++) { const a = z.R('cola' + i), b = i < 5 ? z.R('cola' + (i + 1)) : z.R('aguijon'), m = a.map((v, j) => (v + b[j]) / 2), r = .125 - i * .011, dy = b[1] - a[1], dz = b[2] - a[2], n = Math.hypot(dy, dz) || 1, fy = -dz / n, fz = dy / n; z.P('cola' + i, esf(r), 'liso', C, m, undefined, [1, 1.05, 1.15]); z.P('cola' + i, toro(r * .8, .016, 18), 'oro', G, a, [Math.atan2(-dy, dz), 0, 0]); z.P('cola' + i, cristal(.13, .035, 5), 'joya', J, [0, m[1] + fy * r * .8, m[2] - fz * r * .8], [Math.atan2(-fz, fy), 0, 0]) }
    const g = z.R('aguijon'); z.P('aguijon', esf(.12, 2), 'joya', ['#5a14b0', '#c86aff', '#f8e0ff'], [0, g[1] + .01, g[2] + .03], undefined, [1, 1, 1.2]); z.L(['aguijon'], [[0, g[1] + .04, g[2] + .12], [0, g[1] + .02, g[2] + .27], [0, g[1] - .14, g[2] + .36]], u => .06 * Math.pow(1 - u, .8) + .003, 'oro', G, { n: 12 }); z.P('aguijon', esf(.028, .5), 'luz', '#d88aff', [0, g[1] - .18, g[2] + .37]);
    lados((s, l) => {
      for (let i = 0; i < 4; i++) z.pata(['p' + i + 'b' + l, 'p' + i + 'c' + l, 'p' + i + 'd' + l], [s * .66, 0, [.3, 0, -.28, -.56][i]], [.05, .045, .036, .008], 'liso', C, { tn: 'oro', cn: '#f0b440', cp: N });
      const p = z.R('pinza' + l); z.pata(['brazoP' + l], p, [.06, .075], 'liso', C); z.P('pinza' + l, toro(.075, .02, 18), 'oro', G, p, [0, s * .4, 0]); z.P('pinza' + l, esf(.19, 2), 'liso', C, [p[0] + s * .09, p[1] + .02, p[2] + .17], [0, s * .45, 0], [.85, .72, 1.3]);
      z.L(['pinza' + l], [[p[0] + s * .17, p[1] + .02, p[2] + .3], [p[0] + s * .27, p[1] + .02, p[2] + .46], [p[0] + s * .16, p[1] + .02, p[2] + .66]], u => .085 * Math.pow(1 - u, .6) + .004, 'liso', [C[1], N[1], N[0]], { n: 12 }); z.L(['dedo' + l], [[p[0] + s * .07, p[1] + .03, p[2] + .34], [p[0] + s * .02, p[1] + .03, p[2] + .48], [p[0] + s * .1, p[1] + .03, p[2] + .64]], u => .062 * Math.pow(1 - u, .6) + .004, 'liso', [C[1], N[1], N[0]], { n: 12 });
      z.P('pinza' + l, faceta(.06, 1.2), 'joya', J, [p[0] + s * .1, p[1] + .15, p[2] + .18], [-1.2, 0, 0]); for (let i = 0; i < 3; i++) z.P('pinza' + l, cristal(.1, .028, 5), 'oro', G, [p[0] + s * (.22 + .02 * i), p[1] + .04, p[2] + .04 + i * .1], [0, 0, -s * 1.3])
    });
    z.P('cabeza', esf(.2, 2), 'liso', C, [0, .44, .3], undefined, [1.15, .85, .95]); for (const k of [-1, 0, 1]) z.P('cabeza', cristal(.19 - Math.abs(k) * .04, .036, 5), 'oro', G, [k * .11, .57 - Math.abs(k) * .02, .28], [-.35, 0, -k * .5]); z.cara('cabeza', [.24, .177, .198], [0, .44, .3], [2.2, .8, 2.2], malo('#ffe04a', { w: 40, h: 28, d: 54, y: 120, boca: 18 }), 'escorpion')
  }];
  function sierpe(z, p) {
    const bs = [], G = p.G; for (let i = 13; i >= 0; i--) bs.push('s' + i); const R = bs.map(b => z.R(b)), pts = [[-.5, .08, -2.75], ...R.map((p, i) => [p[0], p[1] + (i < 10 ? .04 : 0), p[2]]), [0, .98, .3]];
    z.L(bs, pts, u => .035 + .15 * Math.pow(Math.min(1, u * 2.3), .7) * (1 - .88 * Math.max(0, u - .75)), 'cuero', (x, y, q, u) => { const n = Math.sin(u * 78), k = u * 13 % 1; return lin(n > .5 ? p.piel[0] : n < -.7 ? p.piel[1] : p.piel[2]).multiplyScalar(.82 + .3 * Math.abs(k - .5)) }, { n: 90, s: 14 });
    for (let i = 2; i < 14; i++) { const p = R[i], r = .15 * Math.pow(Math.min(1, i / 13 * 2.3), .7), suelo = i < 10; z.P(bs[i], petalo(.14, .045, { copa: .4, curva: .6 }), 'oro', G, [p[0], p[1] + (suelo ? r + .06 : r * .5), p[2] - (suelo ? 0 : r)], [suelo ? -.9 : -1.5, 0, 0], 1, { u: 1 }) }
    for (const s of [-1, 1]) { z.P('s1', petalo(.62, .3, { per: u => Math.pow(Math.sin(Math.PI * Math.min(1, .1 + u * .86)), .7), copa: -.35, th: .022, n: 14 }), 'cuero', p.cap, [s * .04, .5, .05], [.22, s * .12, -s * .42], 1, { u: 1 }); z.P('s1', toro(.085, .02, 22), 'oro', G, [s * .22, .84, .16], [.25, s * .15, 0]); z.P('s1', esf(.06), 'joya', p.gem2, [s * .22, .84, .17], undefined, [1, 1, .5]) }
    // vientre claro en anillos, por fuera del cuello: sin él, el cuello se leía como una caja lisa
    { const V0 = lin(p.vie[0]), V1 = lin(p.vie[1]), N = [3, 2, 1, 0].map(i => z.R('s' + i)), q = [...N.map((o, i) => [o[0], o[1] - .015, o[2] + [.02, .07, .085, .075][i]]), [0, .97, .36]];
      z.L(['s3', 's2', 's1', 's0'], q, u => .118 * (.72 + .34 * Math.sin(Math.PI * Math.min(1, .15 + u * .7))) * (1 + .07 * Math.abs((u * 11) % 1 - .5)), 'liso', (x, y, w, u) => { const k = (u * 11) % 1; return V0.clone().lerp(V1, Math.min(1, k * 1.5)).multiplyScalar(k < .14 ? .62 : 1) }, { n: 66, s: 14 }) }
    z.P('s0', esf(.19, 2), 'liso', p.cab, [0, 1.05, .34], undefined, [1.08, .86, 1.15]); z.P('s0', esf(.12), 'liso', p.hoc, [0, 1, .5], undefined, [1.15, .62, 1]); z.P('mand', esf(.1), 'liso', p.vie, [0, .945, .48], undefined, [1.1, .4, 1.1]);
    for (const s of [-1, 1]) { z.L(['s0'], [[s * .065, .98, .58], [s * .065, .9, .6]], u => .018 * (1 - u * .9), 'liso', '#fffaf0', { n: 4 }); z.L(['s0'], [[s * .12, 1.17, .28], [s * .2, 1.28, .2], [s * .18, 1.4, .1]], u => .04 * (1 - u * .9), 'oro', G, { n: 8 }) }
    z.L(['mand'], [[0, .95, .56], [0, .93, .68], [.03, .95, .76]], .012, 'pano', ['#c81c3c', '#ff6a7a'], { n: 6, s: 5, plano: .5 }); z.L(['mand'], [[0, .93, .67], [-.03, .95, .76]], .01, 'pano', '#ff6a7a', { n: 3, s: 5, plano: .5 }); z.P('s0', cristal(.16, .05, 6), 'joya', p.gema, [0, 1.18, .36], [-.5, 0, 0]); z.P('s0', toro(.055, .014, 16), 'oro', G[1], [0, 1.195, .36], [1.1, 0, 0]);
    for (let i = 0; i < 4; i++) z.P('s13', esf(.06 - i * .01), 'oro', G, [-.5, .09, -2.72 - i * .06], undefined, [1, 1, .7]); z.cara('s0', [.213, .17, .226], [0, 1.05, .34], [2.3, .7, 2.1], malo(p.ojo, { w: 38, h: 28, d: 60, y: 120 }), p.k)
  }
  h.sierpe = sierpe; h.espectro = espectro;
  D.serpiente = [z => sierpe(z, { k: 'serpiente', G: ['#b8741c', '#ffe070'], piel: ['#0e7a78', '#7a2414', '#e0902a'], cap: ['#f0b848', '#e89a34', '#1c9a8a'], gem2: ['#c81c3c', '#ffa090'], gema: ['#1c9a8a', '#a0ffe8', '#ffffff'], cab: ['#e8a838', '#ffd878', '#d88a28'], hoc: ['#ffe8b0', '#f0b848'], vie: ['#e8c890', '#fff4d0'], ojo: '#3affb0' })];
})();
