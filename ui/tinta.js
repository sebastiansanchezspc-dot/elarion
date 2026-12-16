// ui/tinta.js — el color de la interfaz sale de la tela de tu clase, con la misma regla de sombra de los héroes:
// un tono plano y un tono de sombra con corte duro (nada de degradados). Deja --ac (luz), --ac2 (sombra) y --ac3 (fondo) para ui/tinta.css.
const TINTA = (() => {
  const R0 = document.documentElement.style; let ult = '';
  const hx = (v, h, s, l) => '#' + v.setHSL(h, s, l).getHexString();
  function clase(id) {
    const c = TELA_C[id] || TELA_C[(ADV[id] || {}).base] || '#3a6f8c'; if (c === ult) return; ult = c;
    const v = new T.Color(c), h = {}; v.getHSL(h); const s = Math.max(.5, Math.min(.78, h.s + .3)), az = h.h > .55 && h.h < .8 ? .06 : 0;   // los azules y morados se ven más oscuros: suben un poco
    R0.setProperty('--ac', hx(v, h.h, s, .62 + az)); R0.setProperty('--ac2', hx(v, h.h, s * .88, .5 + az)); R0.setProperty('--ac3', hx(v, h.h, s * .6, .27));
  }
  try { clase('guardian') } catch (e) { console.error('tinta', e) }
  return { clase };
})();
