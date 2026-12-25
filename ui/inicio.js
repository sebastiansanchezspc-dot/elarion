// ui/inicio.js — entrada al juego: tus personajes guardados, de pie en la plaza con lo que llevan puesto, y el salón para crear uno nuevo.
const INICIO = (() => {
  const st = document.getElementById('start'), cv = document.createElement('canvas'); cv.id = 'st3';
  let rr = null, sc, cm, E = [], sel = null, L = [], vivo = true, u = performance.now(), tok = 0, W = 0, H = 0, modo = '', cls = 'guardian', toca = null, sombra;
  const MAX = 4, CLS = Object.keys(CL), q = s => st.querySelector(s), es = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
  const ancho = () => Math.min(1000, innerWidth * (L.length > 3 ? .82 : .6));
  function monta() {
    st.prepend(cv); rr = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: true }); rr.outputEncoding = R.outputEncoding; rr.toneMapping = R.toneMapping; rr.toneMappingExposure = R.toneMappingExposure; rr.setPixelRatio(Math.min(2, devicePixelRatio || 1));
    sc = new T.Scene(); cm = new T.PerspectiveCamera(20, 1, .1, 60); sc.add(new T.HemisphereLight(0xd9c4f0, 0x6a4a58, .62));
    const l = new T.DirectionalLight(0xffe2c8, .78); l.position.set(-3, 5, 6); sc.add(l); const b = new T.DirectionalLight(0xff9a4a, 2.6); b.position.set(1.5, 3.4, -6); sc.add(b); chispas();
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), z = g.createRadialGradient(32, 32, 0, 32, 32, 32); z.addColorStop(0, 'rgba(20,22,48,.62)'); z.addColorStop(.5, 'rgba(20,22,48,.34)'); z.addColorStop(1, 'rgba(20,22,48,0)'); g.fillStyle = z; g.fillRect(0, 0, 64, 64); sombra = new T.CanvasTexture(c);
    cv.onpointerdown = e => { const k = Math.floor((e.clientX - (innerWidth - ancho()) / 2) / (ancho() / L.length)); if (L[k] && toca) toca(L[k].id) };
    medir(); addEventListener('resize', medir); requestAnimationFrame(cuadro);
  }
  // brasas que suben con la luz del ocaso
  let br = null; function chispas() { const n = 46, g = new T.BufferGeometry(), p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = (Math.random() - .5) * 11; p[i * 3 + 1] = (Math.random() - .5) * 5.2; p[i * 3 + 2] = Math.random() * 3 - 1.5 } g.setAttribute('position', new T.BufferAttribute(p, 3)); br = new T.Points(g, new T.PointsMaterial({ color: 0xffb45a, size: .035, transparent: true, opacity: .8, depthWrite: false, blending: T.AdditiveBlending })); br.frustumCulled = false; sc.add(br) }
  function medir() { if (!rr) return; W = innerWidth; H = innerHeight; rr.setSize(W, H, false); cm.aspect = W / H; cm.updateProjectionMatrix(); coloca() }
  // cada héroe queda de pie justo sobre su nombre
  function coloca() {
    const n = E.length, bajo = H < 520, piso = bajo ? 112 : 176, alto = Math.min(H * (bajo ? .36 : .34), n > 1 ? ancho() / n * 1.6 : 1e4), D = 14, v = 2 * D * Math.tan(T.MathUtils.degToRad(10)), px = v / H;
    cm.position.set(0, 0, D); cm.lookAt(0, 0, 0); E.forEach((e, i) => { e.x0 = (i - (n - 1) / 2) * ancho() / n * px; e.k = alto * px / 1.85; e.o.position.set(e.x0, -v / 2 + piso * px, 0) });
  }
  async function pon(lista, s) {
    L = lista; sel = s; if (!rr) monta(); const tk = ++tok; for (const e of E) sc.remove(e.o);
    E = L.map((h, i) => { const o = new T.Group(); sc.add(o); const m = new T.Mesh(new T.PlaneGeometry(1.5, .42), new T.MeshBasicMaterial({ map: sombra, transparent: true, depthWrite: false })); m.position.set(0, .0, -.3); o.add(m); return { id: h.id, o, f: 0, mv: 0, walkPh: 0, blink: 1 + i * .7, face: 0, kind: 'x', ticks: [] } }); coloca();
    for (const e of [...E].sort((a, b) => (b.id === s) - (a.id === s))) try {
      const h = L.find(h => h.id === e.id), r = await buildChar(h.cls, conRegalo(h.cls, h.o(), true)); if (tk !== tok || !vivo) return;
      e.P = r.P; e.ticks = r.ticks; e.o.add(r.g); e.n = 0; r.g.traverse(m => { if (m.isMesh) m.frustumCulled = false }); e.g = r.g;
    } catch (x) { console.warn('inicio', x) }
  }
  function elige(s) { if (s === sel) return; sel = s; const e = E.find(e => e.id === s); if (e && e.P) try { play(e, (COMBO[e.P.style] || COMBO.espada)[0].map(([d, p, z, f]) => [d, p, z, /slash/.test(f) ? f : null]), e.P.wcol) } catch (x) {} }
  function cuadro(t) {
    if (!vivo) return; requestAnimationFrame(cuadro); const dt = Math.min(.05, Math.max(0, (t - u) / 1000)); u = t; if (document.hidden || !rr) return;
    for (const e of E) { if (!e.g) continue; e.n = Math.min(1, e.n + dt * 2.2); e.f += ((e.id === sel ? 1 : 0) - e.f) * Math.min(1, dt * 7); e.o.scale.setScalar(e.k * (.84 + e.f * .14) * (.7 + .3 * (1 - Math.pow(1 - e.n, 3)))); e.o.position.z = e.f * .6; e.o.rotation.y = -e.x0 * .12 + Math.sin(t / 2400) * .1 * e.f;
      try { charTick(e, t / 1000, dt) } catch (x) {} for (const f of e.ticks) f(t / 1000, dt) }
    if (br) { const p = br.geometry.attributes.position, a = p.array; for (let i = 0; i < p.count; i++) { a[i * 3 + 1] += dt * (.1 + i % 5 * .05); a[i * 3] += Math.sin(t / 900 + i) * dt * .06; if (a[i * 3 + 1] > 2.7) a[i * 3 + 1] = -2.7 } p.needsUpdate = true }
    if (!PORTADA.tapada || E.some(e => e.g && e.n < 1)) rr.render(sc, cm);   // detrás de la portada sólo se dibuja mientras aparecen
  }

  // ---------- pantallas ----------
  const precarga = m => PORTADA.precarga(MAPAS[m] ? m : 'lumen');
  const lugar = s => (MAPAS[s.map] || MAPAS.lumen).n, nCls = k => (ADV[k] || CL[k] || { n: '' }).n;
  const fila = (id, on, a, b) => `<button data-id="${id}" class="${on ? 'on' : ''}"><b>${es(a)}</b>${b ? `<small>${es(b)}</small>` : ''}</button>`;
  function heroes(id) {
    const G0 = GUARDADOS.lista(); if (!G0.length) return crear(); modo = 'heroes'; st.dataset.modo = modo;
    const s = G0.find(h => h.id === id) || G0[0]; id = s.id;
    const pinta = () => { const h = G0.find(h => h.id === sel) || s;
      q('#clsList').innerHTML = G0.map(h => fila(h.id, h.id === sel, h.name, `${nCls(h.cls)}, nivel ${h.L}`)).join('');
      q('#clsDesc').innerHTML = ''; q('.pie').innerHTML = `<button class="st-l" data-a="borrar">Borrar</button><button class="big" id="go">Entrar</button>${G0.length < MAX ? '<button class="st-l" data-a="nuevo">Crear otro</button>' : '<span class="st-l"></span>'}`; q('#clsList').style.width = ancho() + 'px';
      q('#stLug').textContent = 'En ' + lugar(h); precarga(h.map);
      q('#go').onclick = () => begin(h); const n = q('[data-a=nuevo]'); if (n) n.onclick = crear;
      const b = q('[data-a=borrar]'); b.onclick = () => { if (!b.dataset.ok) { b.dataset.ok = 1; b.textContent = `¿Borrar a ${h.name}?`; b.classList.add('no'); setTimeout(() => { if (b.isConnected) { delete b.dataset.ok; b.textContent = 'Borrar'; b.classList.remove('no') } }, 4000); return } GUARDADOS.borra(h.id); heroes() } };
    toca = i => { elige(i); pinta() };
    pon(G0.map(h => ({ id: h.id, cls: h.cls, o: () => GUARDADOS.ropa(h) })), id); pinta();
  }
  function crear() {
    modo = 'crear'; st.dataset.modo = modo; const hay = GUARDADOS.lista().length;
    q('.pie').innerHTML = `${hay ? '<button class="st-l" data-a="volver">Volver</button>' : ''}<input id="nameIn" maxlength="14" placeholder="Nombre" aria-label="Nombre de tu personaje" autocomplete="off" spellcheck="false"><button class="big" id="go">Crear y entrar</button>`;
    const pinta = () => { q('#clsList').innerHTML = CLS.map(k => fila(k, k === cls, CL[k].n)).join(''); q('#clsList').style.width = ancho() + 'px'; const d = CL[cls]; q('#clsDesc').innerHTML = `<b>${es(d.n)}</b><p>${es(d.d)}</p>`; q('#stLug').textContent = 'Elige tu clase' }; precarga('lumen');
    toca = k => { cls = k; elige(k); pinta() };
    const v = q('[data-a=volver]'); if (v) v.onclick = () => heroes();
    q('#go').onclick = () => { const i = q('#nameIn'), n = i.value.trim(); if (!n) { i.classList.add('falta'); i.placeholder = 'Ponle un nombre'; i.focus(); return } begin(GUARDADOS.nuevo(n.slice(0, 14), cls)) };
    pon(CLS.map(k => ({ id: k, cls: k, o: () => Object.assign(DEF_O(), { eq: { arma: 1 } }) })), cls); pinta();
  }
  q('#clsList').onclick = e => { const b = e.target.closest('[data-id]'); if (b) toca(b.dataset.id) };
  addEventListener('resize', () => { if (vivo) q('#clsList').style.width = ancho() + 'px' });
  function fuera() { vivo = false; tok++; if (rr) { const x = rr; rr = null; setTimeout(() => { cv.remove(); x.forceContextLoss(); x.dispose(); E = []; sc = br = sombra = null }, 300) } }   // dispose() solo no devuelve el contexto WebGL: se suelta a mano
  PORTADA.pon(document.getElementById('stF'), 'inicio');
  return { heroes, crear, fuera, get E() { return E } };
})();
