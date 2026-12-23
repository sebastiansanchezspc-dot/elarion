// ui/misiones.js — diario de misiones: capítulos de la historia a la izquierda, detalle con objetivo, progreso y premios a la derecha.
// Se abre tocando el seguidor de misiones, desde el menú o con la tecla J.
const MISIONES = (() => {
  const I = (f, c) => typeof FORJA !== 'undefined' ? FORJA.ico(f, c) : '';
  const nf = n => Math.round(n).toLocaleString('es');
  const QI = { kill: 'espada', craft: 'yunque', adv: 'estrella' };
  function objetivo(q, i) {
    const cur = i === S.q, hecha = i < S.q || cur && S.qn >= q.n;
    if (q.k === 'kill') { const n = hecha ? q.n : cur ? Math.min(S.qn, q.n) : 0; return { t: `Derrota ${q.n > 1 ? q.n + ' ' : 'a '}${MOBS[q.m] ? MOBS[q.m].n : q.m}`, n, of: q.n, hecha } }
    if (q.k === 'craft') return { t: 'Forja o refina una pieza con éxito', n: hecha ? 1 : 0, of: 1, hecha };
    if (q.k === 'adv') return { t: 'Llega a nivel 10 y elige tu rama con el Maestro Oren', n: hecha || ADV[S.cls] ? 10 : Math.min(10, S.L), of: 10, hecha: hecha || !!ADV[S.cls] };
    return { t: q.d, n: hecha ? 1 : 0, of: 1, hecha };
  }
  const abrir = () => DIARIO.abrir('mis');   // la pantalla vive en ui/diario.js
  // el seguidor de misiones abre el diario al tocar su título
  const q0 = $i('quest'); if (q0) q0.addEventListener('click', e => { if (e.target.closest('.qh')) abrir() });
  addEventListener('keydown', e => { if (!G.started || e.target.tagName === 'INPUT' || e.key.toLowerCase() !== 'j') return; abrir() });
  return { abrir, objetivo };
})();
function misiones() { MISIONES.abrir() }
