// ui/tinta.js — la interfaz se pinta con el mismo pincel de las armaduras (pintura.js): paneles de cuero entintado, cintas de tela
// con el color de tu clase, botones de latón pintado y contorno de tinta. Deja las imágenes en variables que usa ui/tinta.css.
const TINTA = (() => {
  const R0 = document.documentElement.style, INK = '#140d10', LAT = '#c79a4e';
  function lienzo(w, h, f, jpg) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return `url(${jpg ? c.toDataURL('image/jpeg', .86) : c.toDataURL('image/png')})` }
  // rectángulo con las esquinas cortadas hacia adentro
  function forma(g, x, y, w, h, c) { const k = c * .8; g.beginPath(); g.moveTo(x + c, y); g.lineTo(x + w - c, y); g.quadraticCurveTo(x + w - k, y + k, x + w, y + c); g.lineTo(x + w, y + h - c); g.quadraticCurveTo(x + w - k, y + h - k, x + w - c, y + h); g.lineTo(x + c, y + h); g.quadraticCurveTo(x + k, y + h - k, x, y + h - c); g.lineTo(x, y + c); g.quadraticCurveTo(x + k, y + k, x + c, y); g.closePath() }
  function pieza(w, h, o) {
    return lienzo(w, h, g => {
      _ps = 31 + w + h + (o.s || 0); const m = o.m || 6, c = o.c || 14;
      g.save(); forma(g, m, m, w - m * 2, h - m * 2, c); g.clip(); g.fillStyle = o.fondo; g.fillRect(0, 0, w, h); trazos(g, w, h, o.n || 70, { a: .12, da: .5, l: w * .5, op: o.op || .1, w: 9 });
      if (o.luz !== 0) { g.fillStyle = `rgba(255,246,222,${o.luz || .2})`; g.fillRect(0, 0, w, h * .36); g.fillStyle = 'rgba(20,8,12,.2)'; g.fillRect(0, h * .78, w, h) } g.restore();
      g.lineJoin = 'round'; if (o.filo) { g.strokeStyle = o.filo; g.lineWidth = o.lw || 3; forma(g, m + 8, m + 8, w - m * 2 - 16, h - m * 2 - 16, Math.max(4, c - 4)); g.stroke() }
      g.strokeStyle = INK; g.lineWidth = o.ink || 6; forma(g, m, m, w - m * 2, h - m * 2, c); g.stroke();
    });
  }
  function marco() {
    return lienzo(240, 240, g => { const d = 18, L = 240 - d * 2; g.strokeStyle = INK; g.lineWidth = 13; forma(g, d, d, L, L, 30); g.stroke();
      grabado(g, q => { forma(q, d, d, L, L, 30); q.stroke() }, LAT, 5); grabado(g, q => { forma(q, d + 13, d + 13, L - 26, L - 26, 26); q.stroke() }, '#7d5f31', 2);
      for (const [x, y, a, b] of [[d, d, 1, 1], [240 - d, d, -1, 1], [d, 240 - d, 1, -1], [240 - d, 240 - d, -1, -1]]) { g.save(); g.translate(x, y); g.scale(a, b); grabado(g, q => { q.beginPath(); q.moveTo(8, -3); q.lineTo(19, 8); q.lineTo(8, 19); q.lineTo(-3, 8); q.closePath(); q.fill() }, LAT, 2); g.restore() } });
  }
  function cuero(w, h, c, o = {}) {
    return lienzo(w, h, g => { _ps = 91 + w; g.fillStyle = c; g.fillRect(0, 0, w, h); manchas(g, w, h, 60, w * .2, o.m || .05); trazos(g, w, h, o.n || 300, { a: .5, da: .7, l: w * .17, op: o.op || .028, w: 15 }); trazos(g, w, h, 60, { a: .35, da: 1.2, l: w * .06, op: .07, w: 2, luz: .6 });
      const q = g.createRadialGradient(w * .5, h * .3, h * .2, w * .5, h * .5, w * .8); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(8,3,6,.5)'); g.fillStyle = q; g.fillRect(0, 0, w, h) }, true);
  }
  // cinta de tela cosida con las puntas cortadas: lleva el título de cada ventana
  function cinta(c) {
    return lienzo(520, 104, (g, w, h) => { _ps = 5; const f = () => { g.beginPath(); g.moveTo(8, 10); g.lineTo(w - 8, 10); g.lineTo(w - 40, h / 2); g.lineTo(w - 8, h - 12); g.lineTo(8, h - 12); g.lineTo(40, h / 2); g.closePath() };
      g.save(); f(); g.clip(); g.fillStyle = c; g.fillRect(0, 0, w, h); trazos(g, w, h, 90, { a: 0, da: .25, l: 190, op: .12, w: 8 }); g.fillStyle = 'rgba(255,244,220,.13)'; g.fillRect(0, 0, w, h * .34); g.fillStyle = 'rgba(16,6,10,.26)'; g.fillRect(0, h * .74, w, h);
      for (const x of [58, w - 58]) { const q = g.createLinearGradient(x - 18, 0, x + 18, 0); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(.5, 'rgba(10,4,8,.42)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - 18, 0, 36, h) } g.restore();
      g.setLineDash([13, 9]); g.strokeStyle = 'rgba(246,226,184,.8)'; g.lineWidth = 3; g.beginPath(); g.moveTo(44, 21); g.lineTo(w - 44, 21); g.moveTo(44, h - 23); g.lineTo(w - 44, h - 23); g.stroke(); g.setLineDash([]); g.strokeStyle = INK; g.lineWidth = 6; g.lineJoin = 'round'; f(); g.stroke() });
  }
  const pon = (k, v) => R0.setProperty('--tn-' + k, v); let ult = '';
  function clase(id) {
    const c = TELA_C[id] || TELA_C[(ADV[id] || {}).base] || '#2f5560'; if (c === ult) return; ult = c;
    const v = new T.Color(c), h = {}; v.getHSL(h); const t = '#' + v.setHSL(h.h, Math.min(.62, h.s), Math.max(.3, Math.min(.4, h.l))).getHexString(), cl = '#' + v.setHSL(h.h, Math.min(.7, h.s + .1), .74).getHexString();
    pon('tela', t); pon('tela2', cl); pon('cinta', cinta(t)); pon('on', pieza(150, 110, { fondo: t, filo: 'rgba(246,226,184,.65)', lw: 2.5, ink: 5, luz: .12, s: 3 }));
  }
  function arranca() {
    pon('panel', cuero(900, 640, '#2b2322')); pon('marco', marco());
    pon('bt', pieza(170, 110, { fondo: '#d39a3d', filo: 'rgba(255,240,200,.5)', lw: 2.5, luz: .26, op: .16 }));
    pon('bt2', pieza(170, 110, { fondo: '#4a3a33', filo: 'rgba(199,154,78,.75)', lw: 2.5, luz: .08, op: .09 }));
    pon('ok', pieza(170, 110, { fondo: '#5d8c4a', filo: 'rgba(240,250,210,.5)', lw: 2.5, luz: .2, op: .14 }));
    pon('cel', pieza(150, 110, { fondo: '#3a302c', luz: .045, op: .05, ink: 4, s: 1, c: 10 }));
    pon('hueco', pieza(120, 120, { fondo: '#1a1414', filo: 'rgba(199,154,78,.55)', lw: 3, luz: 0, op: .05, c: 16 })); clase('guardian');
  }
  try { arranca() } catch (e) { console.error('tinta', e) }
  return { clase, lienzo, cinta, pieza, cuero };
})();
