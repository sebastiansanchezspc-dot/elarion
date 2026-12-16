// ui/inicio.js — pantalla de inicio: los héroes están de pie frente a ti y eliges al que quieras tocándolo.
const INICIO = (() => {
  const st = document.getElementById('start'), cv = document.createElement('canvas'); cv.id = 'st3';
  const losa = document.createElement('i'), piso0 = document.createElement('i'); losa.id = 'stF'; piso0.id = 'stP';   // la losa con el color de la clase va detrás del héroe elegido
  let rr = null, sc, cm, E = [], sel = 'guardian', ids = [], vivo = true, u = performance.now(), tok = 0, W = 0, H = 0;
  const ancho = () => Math.min(1180, innerWidth * .96);
  function monta() {
    st.prepend(losa, piso0, cv); rr = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: true }); rr.outputEncoding = R.outputEncoding; rr.toneMapping = R.toneMapping; rr.toneMappingExposure = R.toneMappingExposure; rr.setPixelRatio(Math.min(2, devicePixelRatio || 1));
    sc = new T.Scene(); cm = new T.PerspectiveCamera(20, 1, .1, 60); sc.add(new T.HemisphereLight(0xfff2dc, 0x6a5a66, .62));
    const l = new T.DirectionalLight(0xfff0d8, 1.05); l.position.set(-3, 5, 6); sc.add(l); const b = new T.DirectionalLight(0xffc890, .5); b.position.set(3, 3, -5); sc.add(b);
    cv.onpointerdown = e => { const k = Math.floor((e.clientX - (innerWidth - ancho()) / 2) / (ancho() / ids.length)), bt = ids[k] && document.querySelector(`#clsList [data-k="${ids[k]}"]`); if (bt && E.length > 1) bt.click() };
    medir(); addEventListener('resize', medir); requestAnimationFrame(cuadro);
  }
  function medir() { if (!rr) return; W = innerWidth; H = innerHeight; rr.setSize(W, H, false); cm.aspect = W / H; cm.updateProjectionMatrix(); coloca() }
  function marca() { const n = E.length, a = ancho() / Math.max(n, 5) * (n > 1 ? 1.02 : 1.7), i = n > 1 ? Math.max(0, ids.indexOf(sel)) : 0, x = innerWidth / 2 + (i - (n - 1) / 2) * ancho() / Math.max(1, n); losa.style.width = a + 'px'; losa.style.left = x - a / 2 + 'px' }
  // cada héroe queda de pie justo sobre su nombre
  function coloca() {
    const n = E.length, bajo = H < 520, piso = bajo ? 110 : 200, alto = Math.min(H * (bajo ? .53 : n > 1 ? .66 : .56), n > 1 ? ancho() / n * 1.75 : 1e4), D = 14, v = 2 * D * Math.tan(T.MathUtils.degToRad(10)), px = v / H;
    cm.position.set(0, 0, D); cm.lookAt(0, 0, 0); marca(); E.forEach((e, i) => { e.x0 = (i - (n - 1) / 2) * ancho() / n * px; e.k = alto * px / 1.85; e.o.position.set(e.x0, -v / 2 + piso * px, 0) });
  }
  async function pon(L, s) {
    ids = L; sel = s; if (!rr) monta(); const tk = ++tok; for (const e of E) sc.remove(e.o);
    E = (L.length > 5 ? [s] : L).map((id, i) => { const o = new T.Group(); sc.add(o); return { id, o, f: 0, mv: 0, walkPh: 0, blink: 1 + i * .7, face: 0, kind: 'x', ticks: [] } }); coloca();
    for (const e of [...E].sort((a, b) => (b.id === s) - (a.id === s))) try {
      const r = await buildChar(e.id, conRegalo(e.id, Object.assign(DEF_O(), { eq: { arma: ADV[e.id] ? 5 : 1 } }), true)); if (tk !== tok || !vivo) return;
      e.P = r.P; e.ticks = r.ticks; e.o.add(r.g); e.n = 0; r.g.traverse(m => { if (m.isMesh) m.frustumCulled = false }); e.g = r.g;
    } catch (x) { console.warn('inicio', x) }
  }
  function elige(s) { if (s === sel) return; sel = s; marca(); if (ids.length > 5) return pon(ids, s); const e = E.find(e => e.id === s); if (e && e.P) try { play(e, (COMBO[e.P.style] || COMBO.espada)[0].map(([d, p, z, f]) => [d, p, z, /slash/.test(f) ? f : null]), e.P.wcol) } catch (x) {} }
  function cuadro(t) {
    if (!vivo) return; requestAnimationFrame(cuadro); const dt = Math.min(.05, Math.max(0, (t - u) / 1000)); u = t; if (document.hidden || !rr) return;
    for (const e of E) { if (!e.g) continue; e.n = Math.min(1, e.n + dt * 2.2); e.f += ((e.id === sel ? 1 : 0) - e.f) * Math.min(1, dt * 7); e.o.scale.setScalar(e.k * (.86 + e.f * .12) * (.7 + .3 * (1 - Math.pow(1 - e.n, 3)))); e.o.position.z = e.f * .6; e.o.rotation.y = -e.x0 * .12 + Math.sin(t / 2400) * .1 * e.f;
      try { charTick(e, t / 1000, dt) } catch (x) {} for (const f of e.ticks) f(t / 1000, dt) }
    rr.render(sc, cm);
  }
  function fuera() { vivo = false; tok++; if (rr) { const x = rr; rr = null; setTimeout(() => { x.dispose(); cv.remove() }, 300) } }
  return { pon, elige, fuera, get E() { return E } };
})();
