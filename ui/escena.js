// ui/escena.js — la base de las pantallas grandes: el mundo a pantalla completa, un protagonista en grande y un solo panel.
// FIGURA saca la foto del modelo 3D real (jefe, monstruo o héroe) con luz de estudio, nítida en cualquier teléfono.
const FIGURA = (() => {
  let sc = null, cam_ = null, rt = null, cola = Promise.resolve(); const C = {}, N = () => GFX.movil ? 1280 : 2048; // se dibuja al doble y se achica: bordes lisos
  function estudio() {
    sc = new T.Scene(); const A = new T.HemisphereLight('#cfdcff', '#3e3458', .5), K = new T.DirectionalLight('#ffe9c6', 1.2), B1 = new T.DirectionalLight('#8fb4ff', 1.7), B2 = new T.DirectionalLight('#ffb870', .9);
    K.position.set(-3.6, 3.6, 2.6); B1.position.set(3.4, 2.6, -3); B2.position.set(-3.6, 1.6, -2.6); sc.add(A, K, B1, B2); cam_ = new T.PerspectiveCamera(24, 1, .05, 200);
  }
  function tira(g, ang, alto, cy) {   // cy: retrato, la cámara va a esa altura y sale cuadrado   // encuadra por lo que se ve y recorta los bordes vacíos
    if (!sc) estudio(); const n = N(); if (!rt) { rt = new T.WebGLRenderTarget(n, n); rt.texture.encoding = T.sRGBEncoding } sc.environment = scene.environment; const pv = new T.Group(); pv.add(g); pv.rotation.y = ang; sc.add(pv); pv.updateMatrixWorld(true);
    const H = alto, d = H * 1.42 / 2 / Math.tan(12 * Math.PI / 180); const my = cy || H * .5; cam_.position.set(0, my + d * (cy ? .04 : .1), d); cam_.lookAt(0, my, 0); cam_.near = d * .2; cam_.far = d * 3; cam_.updateProjectionMatrix();
    const cc = new T.Color(); R.getClearColor(cc); const ca = R.getClearAlpha(), px = new Uint8Array(n * n * 4); R.setRenderTarget(rt); R.setClearColor(0, 0); R.clear(); R.render(sc, cam_); R.readRenderTargetPixels(rt, 0, 0, n, n, px); R.setRenderTarget(null); R.setClearColor(cc, ca); sc.remove(pv); pv.remove(g);
    let x0 = n, x1 = 0, y0 = n, y1 = 0; if (cy) { x0 = y0 = 0; x1 = y1 = n } else for (let y = 0; y < n; y += 2) for (let x = 0; x < n; x += 2) if (px[(y * n + x) * 4 + 3] > 60) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y } if (x1 <= x0) return Promise.resolve('');
    x0 = Math.max(0, x0 - 6); x1 = Math.min(n, x1 + 8); y0 = Math.max(0, y0 - 6); y1 = Math.min(n, y1 + 8); x1 -= (x1 - x0) & 1; y1 -= (y1 - y0) & 1; const w = x1 - x0, h = y1 - y0, c = document.createElement('canvas'); c.width = w; c.height = h; const k = c.getContext('2d'), id = k.createImageData(w, h); for (let r = 0; r < h; r++) id.data.set(px.subarray(((y1 - 1 - r) * n + x0) * 4, ((y1 - 1 - r) * n + x1) * 4), r * w * 4); k.putImageData(id, 0, 0); const c2 = document.createElement('canvas'), k2 = c2.getContext('2d'); const kw = cy ? 256 : w / 2, kh = cy ? 256 : h / 2; c2.width = kw; c2.height = kh; k2.imageSmoothingQuality = 'high'; k2.drawImage(c, 0, 0, kw, kh); c.width = 1;
    return new Promise(r => c2.toBlob(b => r(b ? URL.createObjectURL(b) : ''), 'image/webp', .92));
  }
  const pide = (k, f) => C[k] || (C[k] = cola = cola.catch(() => '').then(f).catch(e => { console.warn('figura ' + k, e); delete C[k]; return '' }));
  const mob = k => pide('m:' + k, async () => { const i = await MOBGLB.make(k); if (!i) return ''; i.ent = null; i.play('idle', { fade: 0 }); for (let j = 0; j < 6; j++) i.update(.08); const g = i.g; g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.updateMatrixWorld(true); const b = new T.Box3(), v = new T.Box3(); g.traverse(n => { if ((n.isMesh || n.isSkinnedMesh) && n.visible && n.geometry) { if (!n.geometry.boundingBox) n.geometry.computeBoundingBox(); v.copy(n.geometry.boundingBox).applyMatrix4(n.matrixWorld); b.union(v) } });
    const s = b.getSize(new T.Vector3()), q = 2 / Math.max(s.y, s.x * .8, s.z * .7, .01), p = new T.Group(); g.scale.multiplyScalar(q); g.position.y = -b.min.y * q; p.add(g); const u = await tira(p, .5 + (MFWD[k] || 0), Math.max(1.1, s.y * q)); if (i.P) sueltaChar(i.P.g); return u });
  const heroe = (X, cara) => pide((cara ? 'c:' : 'h:') + JSON.stringify([X.cls, X.o]), async () => { const r = await buildChar(X.cls, Object.assign(DEF_O(), X.o)), e = { P: r.P, ticks: r.ticks, x: 0, z: 0, mv: 0, walkPh: 0, blink: 2, face: 0, show: true };
    r.g.children.filter(n => n.userData.aura).forEach(n => r.g.remove(n)); for (let i = 0; i < 14; i++) charTick(e, 1 + i * .05, .05);
    r.g.traverse(n => { const m = n.material && (n.material[0] || n.material); if (!m) return; if (/^HEROE/.test(m.name || '')) m.color.setScalar(.72); if (n.isPoints || n.isSprite || n.isInstancedMesh && m.type === 'MeshBasicMaterial' || m.transparent && (m.blending === T.AdditiveBlending || n.isInstancedMesh || m.type === 'ShaderMaterial' && !m.depthWrite || m.type === 'MeshBasicMaterial' && n.geometry.attributes.position.count < 100)) n.visible = false });
    let cy = 0; if (cara) { r.g.updateMatrixWorld(true); const hb = r.g.getObjectByName('J_Bip_C_Head'); if (hb) cy = hb.getWorldPosition(new T.Vector3()).y + .1 } const u = await tira(r.g, cara ? .3 : .38, cy ? .56 : 3, cy); sueltaChar(r.g); return u });
  // pone la figura en su caja cuando está lista, si la caja sigue en pantalla
  const pon = (caja, p, alt = '') => { if (!caja) return; const m = caja._m = {}; p.then(u => { if (caja._m !== m || !caja.isConnected || !u) return; caja.innerHTML = `<img src="${u}" alt="${esc(alt)}">` }) };
  return { mob, heroe, pon };
})();

const ESCENA = (() => {
  const P = {}, I = k => FORJA.ico(k, '#fff'), nf = n => Math.round(n).toLocaleString('de-DE'); let viva = null;
  // o: { tabs: [[k, nombre, avisa]], pinta(tab) → { fondo, html }, clic(a, v, boton), tras(caja) }
  function nueva(id, o) { P[id] = o; o.id = id; return { abrir: t => abrir(id, t), cerrar, pinta: e => viva === id && pinta(e), get on() { return viva === id }, get caja() { return o.H } } }
  function abrir(id, t) { if (!S || !G.started) return; try { $i('win').hidden = true; closeDlg(); cajon(false) } catch (e) { } if (viva && viva !== id) cerrar(); const o = P[id]; if (!o.H) { o.H = document.createElement('div'); o.H.id = id; o.H.className = 'esc'; o.H.innerHTML = '<div class="es-bg"></div><div class="es-ve"></div><div class="es-in"></div>'; document.body.appendChild(o.H); o.H.addEventListener('click', clic) }
    viva = id; if (t) o.tab = t; if (!o.tab || !t && !o.queda) o.tab = o.tabs[0][0]; o.H.hidden = false; o.fo = null; document.body.classList.add('escena-on'); document.body.classList.toggle('escena-viva', !!o.viva); pinta(true) }
  function cerrar() { if (!viva) return; const o = P[viva]; o.H.hidden = true; viva = null; document.body.classList.remove('escena-on', 'escena-viva'); if (o.fin) o.fin(); updHud(true) }
  function pinta(entra) { const o = P[viva], r = o.pinta(o.tab), c = o.H.querySelector('.es-in'), pb = c.querySelector('[data-rueda]'), y = pb && !entra ? pb.scrollTop : 0;
    if (r.fondo !== o.fo) { o.fo = r.fondo; const b = o.H.querySelector('.es-bg'); if (r.fondo) { const n = b.cloneNode(); n.style.backgroundImage = `url(${r.fondo})`; b.replaceWith(n) } }
    c.innerHTML = `<div class="es-top"><nav>${o.tabs.map(([k, n, av]) => `<button data-a="_tab" data-v="${k}" class="${k === o.tab ? 'on' : ''}">${n}${av && av() ? '<s></s>' : ''}</button>`).join('')}</nav>${r.top || ''}<span class="es-mo">${I('moneda')}<b>${nf(S.z)}</b></span><span class="es-mo">${I('gema')}<b>${nf(S.cris || 0)}</b></span><button class="es-x" data-a="_x" aria-label="Cerrar">×</button></div><div class="es-cu ${r.cls || ''}${entra ? ' entra' : ''}">${r.html}</div>`;
    const q = c.querySelector('[data-rueda]'); if (q) q.scrollTop = y; if (o.tras) o.tras(c, o.tab) }
  function clic(e) { const b = e.target.closest('[data-a]'); if (!b || b.classList.contains('no')) return; const o = P[viva], a = b.dataset.a, v = b.dataset.v; if (!o) return; if (a === '_x') return cerrar(); if (a === '_tab') { o.tab = v; if (o.cambia) o.cambia(v); return pinta(true) } o.clic(a, v, b) }
  addEventListener('keydown', e => { if (!viva || /TEXTAREA|INPUT/.test(e.target.tagName)) return; e.stopImmediatePropagation(); if (e.key === 'Escape') cerrar() }, true);
  const B = (a, v, t, c = '') => `<button class="es-b ${c}" data-a="${a}" data-v="${v}">${t}</button>`;
  return { nueva, B, I, nf, cerrar, foto: id => `arte/mapa_${id}.jpg?v=${CARGA_V}`, get viva() { return viva } };
})();
