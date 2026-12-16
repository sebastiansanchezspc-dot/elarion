// ui/tinta.js — los materiales de la interfaz salen de la ropa de los héroes: papel crema como la túnica del Clérigo y
// tela de tu clase, pintados con el mismo pincel de las armaduras (pintura.js). Los usa ui/tinta.css.
const TINTA = (() => {
  const R0 = document.documentElement.style, pon = (k, v) => R0.setProperty('--' + k, v); let ult = '';
  function lienzo(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return `url(${c.toDataURL('image/jpeg', .9)})` }
  // pinceladas largas y suaves, como los pliegues pintados de las túnicas
  const tela = c => lienzo(640, 96, (g, w, h) => { _ps = 17; g.fillStyle = c; g.fillRect(0, 0, w, h); 
    for (let i = 0; i < 9; i++) { const x = (i + .5) * w / 9 + (azar() - .5) * 30, r = 26 + azar() * 26, q = g.createLinearGradient(x - r, 0, x + r, 0), k = azar() < .5 ? '255,244,224' : '24,10,14'; q.addColorStop(0, `rgba(${k},0)`); q.addColorStop(.6, `rgba(${k},.07)`); q.addColorStop(1, `rgba(${k},0)`); g.fillStyle = q; g.fillRect(x - r, 0, r * 2, h) }
    for (let y = 0; y < h; y += 3) { g.fillStyle = `rgba(255,246,228,${y % 6 ? .018 : .04})`; g.fillRect(0, y, w, 1) } });
  const papel = () => lienzo(900, 640, (g, w, h) => { _ps = 91; g.fillStyle = '#f5ecda'; g.fillRect(0, 0, w, h); manchas(g, w, h, 26, 190, .014); trazos(g, w, h, 70, { a: .35, da: .4, l: 260, op: .013, w: 26 }) });
  function clase(id) {
    const c = TELA_C[id] || TELA_C[(ADV[id] || {}).base] || '#3a6f8c'; if (c === ult) return; ult = c;
    const v = new T.Color(c), h = {}; v.getHSL(h); const t = (s, l) => '#' + v.setHSL(h.h, s, l).getHexString(), s = Math.min(.5, h.s * 1.05), l = Math.max(.33, Math.min(.39, h.l));
    const t1 = t(s, l); pon('tl', t1); pon('tl2', t(s, l * .74)); pon('tl3', t(Math.min(.6, s + .1), .78)); pon('tl4', t(Math.min(.5, s), .88)); pon('tn-tela', tela(t1));
  }
  try { pon('tn-papel', papel()); clase('guardian') } catch (e) { console.error('tinta', e) }
  return { clase, lienzo };
})();
