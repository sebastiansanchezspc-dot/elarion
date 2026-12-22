// cara.js — rostros elegibles para los héroes de una pieza (Meshy): pinta ojos y cejas nuevos sobre la propia textura de la cara.
// Se proyecta de frente sobre los triángulos de la cara (marco de la cabeza: R = derecha, U = arriba, F = adelante) y se copia a la textura
// triángulo por triángulo, así sigue la piel al animar y no hay calcomanías flotando.
const CARA = (() => {
  // dónde están los ojos de cada cuerpo, medido de frente en pose de calma, en metros desde el hueso de la cabeza
  const CAL = {
    dragon: { n: 16481, ex: [-0.071, 0.061], ey: 0.12, w: 0.036, by: 0.17 },
    guardian: { n: 17862, ex: [-0.068, 0.067], ey: 0.115, w: 0.031, by: 0.155 },
    arcanista: { n: 17557, ex: [-0.06, 0.061], ey: 0.129, w: 0.036, by: 0.168 },
    rastreador: { n: 16747, ex: [-0.068, 0.064], ey: 0.121, w: 0.032, by: 0.168 },
    clerigo: { n: 17916, ex: [-0.053, 0.055], ey: 0.11, w: 0.032, by: 0.148 },
  };
  const OJOS = [
    { id: 'sereno', n: 'Sereno', ab: 1, tilt: 0, lid: .55, iris: .78, ceja: 0 },
    { id: 'decidido', n: 'Decidido', ab: .84, tilt: .1, lid: .25, iris: .72, ceja: .8 },
    { id: 'alegre', n: 'Alegre', ab: 1.18, tilt: -.08, lid: .8, iris: .86, ceja: -.3, brillo: 2 },
    { id: 'felino', n: 'Felino', ab: .74, tilt: .34, lid: .15, iris: .74, ceja: .3, raja: 1 },
    { id: 'tranquilo', n: 'Tranquilo', ab: .62, tilt: -.08, lid: .1, iris: .76, ceja: -.1 },
  ];
  const COLORES = [['ambar', 'Ámbar', '#d98a2b'], ['cafe', 'Café', '#7a4a2a'], ['azul', 'Azul', '#3d86d9'], ['verde', 'Verde', '#3f9e5a'], ['violeta', 'Violeta', '#8a5ad6'], ['rubi', 'Rubí', '#c8364a'], ['gris', 'Gris', '#7d8ea3']];
  const dbg = {};
  const PX = 2400; let X0, X1, Y0, Y1, W, H;
  function zona(cal) { X0 = Math.min(...cal.ex) - cal.w * 2.6; X1 = Math.max(...cal.ex) + cal.w * 2.6; Y0 = cal.ey - cal.w * 2.6; Y1 = cal.by + cal.w * .9; W = Math.round((X1 - X0) * PX); H = Math.round((Y1 - Y0) * PX) }
  const aPx = (x, y) => [(x - X0) * PX, (Y1 - y) * PX];

  function cuerpoDe(e) { let b = null; e.o.traverse(n => { if (!b && n.isSkinnedMesh && n.material && /^HEROE/.test(n.material.name || '')) b = n }); return b }
  function claseCuerpo(cls) { const J = typeof JOBS !== 'undefined' ? JOBS : {}; let k = cls; for (let i = 0; i < 4 && k && !(k in HEROES); i++) k = J[k] && J[k].from; return k && HEROES[k] }

  // ---------- pintura del rostro ----------
  function mezcla(a, b, t) { const h = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)); const A = h(a), B = h(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('') }
  function pinta(cal, piel, op) {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    const est = OJOS.find(o => o.id === op.ojos) || OJOS[0], col = (COLORES.find(x => x[0] === op.color) || COLORES[0])[2], s = cal.w * PX;
    // 1) tapa los ojos y cejas pintados de fábrica con la piel de alrededor, con borde muy suave
    for (const [i, ex] of cal.ex.entries()) {
      const [cx, cy] = aPx(ex, cal.ey), pl = piel[i];
      let q = g.createRadialGradient(cx, cy, s * .4, cx, cy, s * 2.1); q.addColorStop(0, pl.m); q.addColorStop(.5, pl.m); q.addColorStop(.78, pl.m + '99'); q.addColorStop(1, pl.m + '00');
      g.save(); g.translate(cx, cy + s * .25); g.scale(1, 1.05); g.translate(-cx, -cy - s * .25); g.fillStyle = q; g.beginPath(); g.arc(cx, cy, s * 2.1, 0, Math.PI * 2); g.fill(); g.restore();
    }
    // 2) ojos nuevos: grandes, iris alto, pestaña gruesa
    const linea = '#24161a', cej = 'rgba(46,28,26,.95)';
    for (const [i, ex] of cal.ex.entries()) {
      const sg = i === 0 ? -1 : 1; // +x = hacia afuera de la cara
      const [cx, cy] = aPx(ex, cal.ey); g.save(); g.translate(cx, cy); g.scale(sg, 1); g.rotate(-est.tilt * .35);
      const hw = s * 1.0, ht = s * 1.12 * est.ab, top = -ht * (1 + est.lid * .08), oc = -ht * (.1 + est.tilt * .9);
      const arriba = () => { g.moveTo(-hw, ht * .1); g.bezierCurveTo(-hw * .75, top * 1.02, hw * .5, top * 1.08, hw * 1.02, oc) };
      const forma = () => { g.beginPath(); arriba(); g.bezierCurveTo(hw * .85, ht * .6, -hw * .45, ht * (1 - est.lid * .12), -hw, ht * .1); g.closePath() };
      forma(); let q = g.createLinearGradient(0, top, 0, ht); q.addColorStop(0, '#cfc3c8'); q.addColorStop(.4, '#f6f1ef'); q.addColorStop(1, '#ffffff'); g.fillStyle = q; g.fill();
      g.save(); forma(); g.clip();
      const rx = hw * .6 * est.iris / .78, ry = ht * .92, iy = ht * .08, ix = hw * .02;
      q = g.createLinearGradient(0, iy - ry, 0, iy + ry); q.addColorStop(0, mezcla(col, '#000000', .62)); q.addColorStop(.45, mezcla(col, '#000000', .15)); q.addColorStop(.8, col); q.addColorStop(1, mezcla(col, '#ffffff', .5));
      g.fillStyle = q; g.beginPath(); g.ellipse(ix, iy, rx, ry, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = mezcla(col, '#000000', .65); g.lineWidth = s * .08; g.stroke();
      q = g.createRadialGradient(ix, iy + ry * .45, 0, ix, iy + ry * .45, ry * .7); q.addColorStop(0, mezcla(col, '#ffffff', .55) + 'cc'); q.addColorStop(1, col + '00'); g.fillStyle = q; g.fillRect(ix - rx, iy, rx * 2, ry);
      g.fillStyle = mezcla(col, '#000000', .82); g.beginPath(); g.ellipse(ix, iy + ry * .02, rx * (est.raja ? .16 : .42), ry * (est.raja ? .78 : .5), 0, 0, Math.PI * 2); g.fill();
      q = g.createLinearGradient(0, top, 0, top + ht * .9); q.addColorStop(0, 'rgba(20,10,20,.55)'); q.addColorStop(1, 'rgba(20,10,20,0)'); g.fillStyle = q; g.fillRect(-hw * 1.3, top, hw * 2.6, ht * .9);
      g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ix - rx * .35, iy - ry * .42, rx * .32, ry * .24, -.3, 0, Math.PI * 2); g.fill();
      g.globalAlpha = .85; g.beginPath(); g.arc(ix + rx * .38, iy + ry * .48, rx * .14, 0, Math.PI * 2); g.fill(); if (est.brillo) { g.beginPath(); g.arc(ix + rx * .3, iy - ry * .55, rx * .1, 0, Math.PI * 2); g.fill() } g.globalAlpha = 1;
      g.restore();
      // pestaña de arriba: medialuna rellena, gruesa al centro y con ala hacia afuera
      g.fillStyle = linea; g.beginPath(); arriba(); g.quadraticCurveTo(hw * 1.28, oc - ht * .2, hw * 1.36, oc - ht * .5); g.quadraticCurveTo(hw * 1.1, oc - ht * .05, hw * .92, oc + ht * .14);
      g.bezierCurveTo(hw * .45, top * .66, -hw * .7, top * .7, -hw * .98, ht * .22); g.closePath(); g.fill();
      // párpado de abajo: trazo corto hacia la esquina de afuera
      g.strokeStyle = linea; g.lineCap = 'round'; g.globalAlpha = .6; g.lineWidth = s * .07; g.beginPath(); g.moveTo(hw * .35, ht * (.86 - est.lid * .08)); g.quadraticCurveTo(hw * .7, ht * .72, hw * .9, ht * .38); g.stroke(); g.globalAlpha = 1;
      g.restore();
      // ceja
      const [bx, by] = aPx(ex, cal.by); g.save(); g.translate(bx, by); g.scale(sg, 1);
      g.fillStyle = cej; g.beginPath(); g.moveTo(-hw * .85, s * (.16 + est.ceja * .3)); g.quadraticCurveTo(-hw * .1, -s * (.26 - est.ceja * .06), hw * 1.05, -s * (.02 + est.ceja * .14));
      g.quadraticCurveTo(-hw * .1, -s * (.08 - est.ceja * .06), -hw * .85, s * (.3 + est.ceja * .3)); g.closePath(); g.fill(); g.restore();
    }
    return c;
  }

  // ---------- proyección: triángulos de la cara y su copia a la textura ----------
  // marco del hueso de la cabeza (adelante = -Z local, arriba = +Y): no depende de la pose ni hacia dónde mira el héroe
  function marco(e) {
    const hb = e.o.getObjectByName('J_Bip_C_Head') || (e.P && e.P.head); e.o.updateMatrixWorld(true);
    const inv = new T.Matrix4().copy(hb.matrixWorld).invert(), sc = hb.getWorldScale(new T.Vector3()).x;
    return { hb, sc, proj: v => { v.applyMatrix4(inv); return [-v.x * sc, v.y * sc, -v.z * sc] } };
  }
  function aplica(e, op) {
    const body = cuerpoDe(e); if (!body || !body.material.map) return false;
    const nv = body.geometry.attributes.position.count, cal = Object.values(CAL).find(c => c.n === nv); if (!cal) return false; zona(cal);
    const mat = body.material; if (!body.userData.mapOrig) { body.userData.mapOrig = mat.map; body.material = mat.clone(); body.material.onBeforeCompile = mat.onBeforeCompile }
    const base = body.userData.mapOrig, img = base.image, K = typeof GFX !== 'undefined' && GFX.movil && img.width > 1024 ? 1024 / img.width : 1, TW = Math.round(img.width * K), TH = Math.round(img.height * K);
    if (!op || op.ojos === 'fabrica') { body.material.map = base; body.material.needsUpdate = true; return true }
    const M = marco(e), pos = body.geometry.attributes.position, uv = body.geometry.attributes.uv, idx = body.geometry.index;
    const n = pos.count, P = new Float32Array(n * 3), v = new T.Vector3();
    for (let i = 0; i < n; i++) { v.fromBufferAttribute(pos, i); body.boneTransform(i, v); v.applyMatrix4(body.matrixWorld); const q = M.proj(v); P[i * 3] = q[0]; P[i * 3 + 1] = q[1]; P[i * 3 + 2] = q[2] }
    // superficie de más adelante por celda, para no pintar el interior ni la nuca
    const tris = [], cel = new Map(), ck = (x, y) => Math.round(x / .008) + ',' + Math.round(y / .008);
    const ix = idx ? i => idx.getX(i) : i => i, nt = (idx ? idx.count : n) / 3;
    for (let t = 0; t < nt; t++) { const a = ix(t * 3), b = ix(t * 3 + 1), c = ix(t * 3 + 2);
      const xs = [P[a * 3], P[b * 3], P[c * 3]], ys = [P[a * 3 + 1], P[b * 3 + 1], P[c * 3 + 1]], zs = [P[a * 3 + 2], P[b * 3 + 2], P[c * 3 + 2]];
      if (Math.max(...xs) < X0 || Math.min(...xs) > X1 || Math.max(...ys) < Y0 || Math.min(...ys) > Y1) continue;
      const nz = (xs[1] - xs[0]) * (ys[2] - ys[0]) - (ys[1] - ys[0]) * (xs[2] - xs[0]); if (nz <= 0) continue;
      const cx = (xs[0] + xs[1] + xs[2]) / 3, cy = (ys[0] + ys[1] + ys[2]) / 3, cz = (zs[0] + zs[1] + zs[2]) / 3, key = ck(cx, cy);
      tris.push({ a, b, c, xs, ys, cz, key }); if (!(cel.get(key) >= cz)) cel.set(key, cz) }
    const tc = document.createElement('canvas'); tc.width = TW; tc.height = TH; const tg = tc.getContext('2d'); tg.drawImage(img, 0, 0, TW, TH);
    const colorT = t => { const u = (uv.getX(t.a) + uv.getX(t.b) + uv.getX(t.c)) / 3, w = (uv.getY(t.a) + uv.getY(t.b) + uv.getY(t.c)) / 3; return tg.getImageData(Math.floor(u * TW), Math.floor((base.flipY ? 1 - w : w) * TH), 1, 1).data };
    const esPiel = p => p[0] > 150 && p[0] >= p[1] && p[1] >= p[2] * .9 && p[2] > p[0] * .5;
    const frente = tris.filter(t => t.cz >= cel.get(t.key) - .02), banda = cal.ey + cal.w * 1.05;
    frente.forEach(t => { t.cx2 = (t.xs[0] + t.xs[1] + t.xs[2]) / 3; t.cy2 = (t.ys[0] + t.ys[1] + t.ys[2]) / 3; t.piel = t.cy2 < banda || esPiel(colorT(t)) });
    const pieles = frente.filter(t => t.piel && t.cy2 >= banda - cal.w * .5);
    // lo que no es piel arriba de los ojos: si está pegado a la frente es ceja (se pinta); si flota delante es flequillo (se deja)
    const sel = frente.filter(t => t.piel || pieles.some(p => Math.abs(p.cx2 - t.cx2) < .02 && Math.abs(p.cy2 - t.cy2) < .02 && t.cz <= p.cz + .004));
    // color de piel junto a cada ojo (mejilla y frente), tomado de la propia textura
    // color de piel: mira los triángulos cercanos al punto en su centro de textura y se queda con un tono claro (no bordes ni pelo)
    const muestra = (x, y) => { const cer = sel.map(t => ({ t, d: Math.hypot((t.xs[0] + t.xs[1] + t.xs[2]) / 3 - x, (t.ys[0] + t.ys[1] + t.ys[2]) / 3 - y) })).sort((a, b) => a.d - b.d).slice(0, 14);
      const cs = cer.map(({ t }) => { const u = (uv.getX(t.a) + uv.getX(t.b) + uv.getX(t.c)) / 3, w = (uv.getY(t.a) + uv.getY(t.b) + uv.getY(t.c)) / 3, p = tg.getImageData(Math.floor(u * TW), Math.floor((base.flipY ? 1 - w : w) * TH), 1, 1).data; return [p[0], p[1], p[2]] })
        .filter(p => p[0] > 150 && p[0] >= p[2]).sort((a, b) => (a[0] + a[1] + a[2]) - (b[0] + b[1] + b[2]));
      const p = cs.length ? cs[Math.floor(cs.length * .85)] : [242, 210, 188]; return '#' + p.map(z => z.toString(16).padStart(2, '0')).join('') };
    const mid = (cal.ex[0] + cal.ex[1]) / 2, hx = x => x.slice(1).match(/../g).map(z => parseInt(z, 16)), prom = (...cs) => '#' + cs.map(hx).reduce((a, b) => a.map((v, i) => v + b[i])).map(v => Math.round(v / cs.length).toString(16).padStart(2, '0')).join('');
    const piel = cal.ex.map(ex => ({ m: prom(muestra(ex, cal.ey - cal.w * 1.6), muestra(mid, cal.ey), muestra(ex + (ex - mid) * .5, cal.ey - cal.w * .8)) }));
    dbg.piel = piel; dbg.sel = sel.length; dbg.tris = tris.length;
    const D = pinta(cal, piel, op);
    for (const t of sel) {
      const ids = [t.a, t.b, t.c], s = ids.map((i, j) => aPx(t.xs[j], t.ys[j])), d = ids.map(i => [uv.getX(i) * TW, (base.flipY ? 1 - uv.getY(i) : uv.getY(i)) * TH]);
      const [[x0, y0], [x1, y1], [x2, y2]] = s, [[u0, v0], [u1, v1], [u2, v2]] = d, den = x0 * (y1 - y2) + x1 * (y2 - y0) + x2 * (y0 - y1); if (Math.abs(den) < 1e-6) continue;
      const A = (u0 * (y1 - y2) + u1 * (y2 - y0) + u2 * (y0 - y1)) / den, C = (u0 * (x2 - x1) + u1 * (x0 - x2) + u2 * (x1 - x0)) / den, E = (u0 * (x1 * y2 - x2 * y1) + u1 * (x2 * y0 - x0 * y2) + u2 * (x0 * y1 - x1 * y0)) / den;
      const B = (v0 * (y1 - y2) + v1 * (y2 - y0) + v2 * (y0 - y1)) / den, Dd = (v0 * (x2 - x1) + v1 * (x0 - x2) + v2 * (x1 - x0)) / den, Fv = (v0 * (x1 * y2 - x2 * y1) + v1 * (x2 * y0 - x0 * y2) + v2 * (x0 * y1 - x1 * y0)) / den;
      const mx = (u0 + u1 + u2) / 3, my = (v0 + v1 + v2) / 3, ex = (p, q) => [p + (p - mx) * .06 + Math.sign(p - mx) * .8, q + (q - my) * .06 + Math.sign(q - my) * .8];
      tg.save(); tg.beginPath(); tg.moveTo(...ex(u0, v0)); tg.lineTo(...ex(u1, v1)); tg.lineTo(...ex(u2, v2)); tg.closePath(); tg.clip(); tg.setTransform(A, B, C, Dd, E, Fv); tg.drawImage(D, 0, 0); tg.restore() }
    const tx = new T.CanvasTexture(tc); ['flipY', 'encoding', 'wrapS', 'wrapT', 'anisotropy', 'magFilter', 'minFilter'].forEach(p => tx[p] = base[p]);
    const old = body.material.map; body.material.map = tx; body.material.needsUpdate = true; if (old && old !== base) old.dispose();
    return true;
  }
  const guardada = () => (typeof S !== 'undefined' && S.cara) || null;
  const puede = e => { const b = e && e.o && cuerpoDe(e); return !!(b && Object.values(CAL).some(c => c.n === b.geometry.attributes.position.count)) };
  function vestir(e) { if (e === G.me && guardada()) try { aplica(e, guardada()) } catch (x) { console.warn('cara', x) } }
  // cada vez que el juego viste a tu personaje, le vuelve a poner tu rostro
  if (typeof dressEnt === 'function') { const _de = dressEnt; dressEnt = function (...a) { const p = _de.apply(this, a); return p && p.then ? p.then(r => { if (a[0] === G.me) { vestir(G.me); G.portWait = 4 } return r }) : p } }
  // ventana para elegir rostro: forma de ojos y color, con retrato en vivo
  function ventana(msg) {
    const c = S.cara || { ojos: 'fabrica', color: 'ambar' }, ok = puede(G.me), ret = $i('pimg') ? $i('pimg').src : '';
    win('Rostro', `<div class="cr">${ok ? '' : '<p class="cr-n">Tu clase todavía usa el rostro original. Pronto podrás cambiarlo.</p>'}
      <div class="cr-v"><img src="${ret}" alt=""></div>
      <h4>Ojos</h4><div class="cr-o">${[{ id: 'fabrica', n: 'Original' }].concat(OJOS).map(o => `<button data-o="${o.id}" class="${c.ojos === o.id ? 'on' : ''}"${ok ? '' : ' disabled'}>${o.n}</button>`).join('')}</div>
      <h4>Color</h4><div class="cr-c">${COLORES.map(([k, n, h]) => `<button data-c="${k}" class="${c.color === k ? 'on' : ''}" style="--c:${h}"${ok && c.ojos !== 'fabrica' ? '' : ' disabled'}><i></i>${n}</button>`).join('')}</div></div>`, e => {
      const b = e.target.closest('button'); if (!b || e.type !== 'click' || b.disabled) return;
      const n = Object.assign({}, S.cara || { ojos: 'sereno', color: 'ambar' }); if (b.dataset.o) n.ojos = b.dataset.o; if (b.dataset.c) n.color = b.dataset.c;
      S.cara = n; try { save() } catch (_) {} aplica(G.me, n); setTimeout(() => { const p = typeof retratoMio === 'function' && retratoMio(); if (p) $i('pimg').src = p; setTimeout(ventana, 450) }, 60) });
  }
  return { dbg, OJOS, COLORES, CAL, aplica, vestir, pinta, ventana, puede, marco, cuerpoDe, claseCuerpo };
})();
