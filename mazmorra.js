// =====================================================================================================
// MAZMORRAS VESTIDAS: piso de losas grandes, antorchas en los muros con charcos de luz cálida, alfombra
// procesional, estandartes, cadenas, telarañas, escombros al pie de los muros, braseros y altar del jefe.
// Antes las mazmorras eran un piso plano y morado con pocos objetos sueltos: se veían vacías y "de papel".
// Las luces reales son pocas (un grupo fijo que sigue a las antorchas más cercanas al héroe), así rinde en móvil.
// =====================================================================================================
const MAZ = (() => {
  const TEX = {};
  const lin = c => new T.Color(c).convertSRGBToLinear();
  const ctex = (k, w, h, fn, rep) => { if (TEX[k]) return TEX[k]; const t = canvasTex(w, h, fn); t.wrapS = t.wrapT = T.RepeatWrapping; t.encoding = T.sRGBEncoding; t.anisotropy = 8; if (rep) t.repeat.set(...rep); return TEX[k] = t };

  // losas de piedra gastada: tamaños irregulares, esquinas astilladas, bordes pulidos por el paso, grietas,
  // musgo y tierra en las juntas. Se dibuja también un mapa de alturas y de él sale un normal map: relieve real con las antorchas.
  function texLosas(col) {
    const key = 'losas' + col; if (TEX[key]) return TEX[key];
    const S = 1024; let sd = 7; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const cv = document.createElement('canvas'), hv = document.createElement('canvas'); cv.width = cv.height = hv.width = hv.height = S;
    const g = cv.getContext('2d'), h = hv.getContext('2d'), base = new T.Color(col), hex = c => '#' + c.getHexString();
    // juntas: tierra oscura con manchas de musgo
    g.fillStyle = hex(base.clone().multiplyScalar(.3)); g.fillRect(0, 0, S, S); h.fillStyle = '#1e1e1e'; h.fillRect(0, 0, S, S);
    for (let i = 0; i < 260; i++) { const x = r() * S, y = r() * S, s = 8 + r() * 30, gg = g.createRadialGradient(x, y, 0, x, y, s); gg.addColorStop(0, r() < .55 ? 'rgba(70,92,44,.5)' : 'rgba(30,22,16,.5)'); gg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gg; g.fillRect(x - s, y - s, s * 2, s * 2) }
    const quad = (pts, d) => { const cx = pts.reduce((a, p) => a + p[0], 0) / 4, cy = pts.reduce((a, p) => a + p[1], 0) / 4; return pts.map(([x, y]) => [x + Math.sign(cx - x) * d, y + Math.sign(cy - y) * d]) };
    const path = (c, pts) => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath() };
    const losa = (x0, y0, w, hh) => {
      const j = () => (r() - .5) * 9, P = [[x0 + 5 + j(), y0 + 5 + j()], [x0 + w - 5 + j(), y0 + 5 + j()], [x0 + w - 5 + j(), y0 + hh - 5 + j()], [x0 + 5 + j(), y0 + hh - 5 + j()]];
      // esquina astillada en algunas losas
      const pts = []; P.forEach((p, i) => { if (r() < .22) { const n = P[(i + 1) % 4], q = P[(i + 3) % 4], k = .1 + r() * .12; pts.push([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k], [p[0] + (n[0] - p[0]) * k, p[1] + (n[1] - p[1]) * k]) } else pts.push(p) });
      const c = base.clone(); c.offsetHSL((r() - .5) * .04, (r() - .5) * .1, (r() - .5) * .16); if (r() < .15) c.lerp(new T.Color('#8a7a62'), .3); if (r() < .1) c.lerp(new T.Color('#5a6a72'), .25);
      g.save(); path(g, pts); g.clip();
      g.fillStyle = hex(c); g.fillRect(x0, y0, w, hh);
      for (let i = 0; i < 26; i++) { const px = x0 + r() * w, py = y0 + r() * hh, s = 6 + r() * 34, gg = g.createRadialGradient(px, py, 0, px, py, s), v = r() < .55 ? '0,0,0' : '255,240,220'; gg.addColorStop(0, `rgba(${v},${.04 + r() * .07})`); gg.addColorStop(1, `rgba(${v},0)`); g.fillStyle = gg; g.fillRect(px - s, py - s, s * 2, s * 2) }
      for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(${r() < .5 ? '0,0,0' : '255,250,235'},${r() * .12})`; g.fillRect(x0 + r() * w, y0 + r() * hh, 1 + r() * 2, 1 + r() * 2) }
      // musgo que trepa desde las juntas
      if (r() < .4) for (let i = 0; i < 6; i++) { const e = r() < .5, px = e ? x0 + r() * w : x0 + (r() < .5 ? 4 : w - 4), py = e ? y0 + (r() < .5 ? 4 : hh - 4) : y0 + r() * hh, s = 10 + r() * 22, gg = g.createRadialGradient(px, py, 0, px, py, s); gg.addColorStop(0, 'rgba(84,110,50,.42)'); gg.addColorStop(1, 'rgba(84,110,50,0)'); g.fillStyle = gg; g.fillRect(px - s, py - s, s * 2, s * 2) }
      // borde gastado: más claro arriba-izquierda, sombra abajo-derecha
      g.lineWidth = 6; g.strokeStyle = 'rgba(255,245,225,.13)'; path(g, quad(pts, 2)); g.stroke();
      g.lineWidth = 3; g.strokeStyle = 'rgba(0,0,0,.3)'; path(g, pts); g.stroke();
      g.restore();
      // alturas: bisel en tres escalones + ondulación de la cara
      [[0, 120], [3, 165], [8, 200], [14, 214]].forEach(([d, v]) => { h.fillStyle = `rgb(${v},${v},${v})`; path(h, quad(pts, d)); h.fill() });
      h.save(); path(h, pts); h.clip(); for (let i = 0; i < 14; i++) { const px = x0 + r() * w, py = y0 + r() * hh, s = 10 + r() * 40, gg = h.createRadialGradient(px, py, 0, px, py, s), v = r() < .5 ? '0,0,0' : '255,255,255'; gg.addColorStop(0, `rgba(${v},.12)`); gg.addColorStop(1, `rgba(${v},0)`); h.fillStyle = gg; h.fillRect(px - s, py - s, s * 2, s * 2) }
      for (let i = 0; i < 40; i++) { h.fillStyle = `rgba(0,0,0,${r() * .12})`; h.beginPath(); h.arc(x0 + r() * w, y0 + r() * hh, .6 + r() * 1.4, 0, 7); h.fill() } h.restore();
      // grietas (en color y en relieve)
      if (r() < .2) { let px = x0 + w * (.2 + r() * .6), py = y0 + hh * (.2 + r() * .6), a = r() * 6.28; const L = []; L.push([px, py]); for (let k = 0; k < 7; k++) { a += (r() - .5) * 1.2; px += Math.cos(a) * 14; py += Math.sin(a) * 14; L.push([px, py]) }
        for (const [c2, lw, st] of [[g, 1.2, 'rgba(10,8,6,.32)'], [h, 1.8, 'rgba(60,60,60,.6)']]) { c2.save(); path(c2, pts); c2.clip(); c2.strokeStyle = st; c2.lineWidth = lw; c2.beginPath(); L.forEach(([x, y], i) => i ? c2.lineTo(x, y) : c2.moveTo(x, y)); c2.stroke(); c2.restore() } }
    };
    // hileras de alto variable; en algunas hileras una losa grande ocupa dos alturas
    let y = 0; const rows = []; while (y < S) { const rh = 96 + Math.floor(r() * 3) * 32; rows.push([y, Math.min(rh, S - y)]); y += rh } if (rows.length > 1 && rows[rows.length - 1][1] < 64) { const l = rows.pop(); rows[rows.length - 1][1] += l[1] }
    for (const [y0, rh] of rows) { let x = -Math.floor(r() * 4) * 32; while (x < S) { const bw = 96 + Math.floor(r() * 6) * 32; losa(x, y0, bw, rh); if (x + bw > S) losa(x - S, y0, bw, rh); if (x < 0) losa(x + S, y0, bw, rh); x += bw } }
    h.filter = 'blur(1.2px)'; h.drawImage(hv, 0, 0); h.filter = 'none';
    // normal map (Sobel sobre las alturas, con borde envolvente)
    const hd = h.getImageData(0, 0, S, S).data, nd = h.createImageData(S, S), o = nd.data, H = (x, y) => hd[(((y + S) % S) * S + ((x + S) % S)) * 4] / 255, K = 3.2;
    for (let yy = 0; yy < S; yy++) for (let xx = 0; xx < S; xx++) {
      const dx = (H(xx + 1, yy - 1) + 2 * H(xx + 1, yy) + H(xx + 1, yy + 1)) - (H(xx - 1, yy - 1) + 2 * H(xx - 1, yy) + H(xx - 1, yy + 1)), dy = (H(xx - 1, yy + 1) + 2 * H(xx, yy + 1) + H(xx + 1, yy + 1)) - (H(xx - 1, yy - 1) + 2 * H(xx, yy - 1) + H(xx + 1, yy - 1));
      let nx = -dx * K, ny = dy * K, nz = 1; const l = Math.hypot(nx, ny, nz); const i = (yy * S + xx) * 4; o[i] = (nx / l * .5 + .5) * 255; o[i + 1] = (ny / l * .5 + .5) * 255; o[i + 2] = (nz / l * .5 + .5) * 255; o[i + 3] = 255 }
    const nc = document.createElement('canvas'); nc.width = nc.height = S; nc.getContext('2d').putImageData(nd, 0, 0);
    const mk = (c, srgb) => { const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; if (srgb) t.encoding = T.sRGBEncoding; return t };
    const t = mk(cv, 1); t.userData = { normal: mk(nc, 0) }; return TEX[key] = t;
  }
  // alfombra procesional: roja gastada con borde dorado y motivo central
  const texAlfombra = (fondo = '#4a1014') => ctex('alfombra' + fondo, 128, 512, (g, w, h) => {
    g.fillStyle = fondo; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,200,160'},${Math.random() * .06})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 6 + Math.random() * 10) }
    g.fillStyle = '#b08a3a'; g.fillRect(8, 0, 6, h); g.fillRect(w - 14, 0, 6, h); g.fillStyle = '#2a0a0c'; g.fillRect(16, 0, 3, h); g.fillRect(w - 19, 0, 3, h);
    g.strokeStyle = '#c09a48'; g.lineWidth = 3; for (let y = 64; y < h; y += 128) { g.beginPath(); g.moveTo(w / 2, y - 34); g.lineTo(w / 2 + 26, y); g.lineTo(w / 2, y + 34); g.lineTo(w / 2 - 26, y); g.closePath(); g.stroke(); g.beginPath(); g.arc(w / 2, y, 7, 0, 7); g.stroke() }
  });
  // estandarte rasgado con emblema
  const texEstandarte = col => ctex('est' + col, 128, 320, (g, w, h) => {
    const c = new T.Color(col); g.clearRect(0, 0, w, h);
    g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w, h * .82); g.lineTo(w * .82, h * .9); g.lineTo(w * .66, h * .8); g.lineTo(w * .5, h); g.lineTo(w * .32, h * .82); g.lineTo(w * .16, h * .92); g.lineTo(0, h * .8); g.closePath();
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#' + c.clone().multiplyScalar(.7).getHexString()); gr.addColorStop(.5, '#' + c.getHexString()); gr.addColorStop(1, '#' + c.clone().multiplyScalar(.55).getHexString()); g.fillStyle = gr; g.fill();
    g.save(); g.clip(); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(0,0,0,${Math.random() * .12})`; g.fillRect(Math.random() * w, Math.random() * h, 1.5, 8) } g.restore();
    g.strokeStyle = '#c9a24e'; g.lineWidth = 4; g.strokeRect(10, 6, w - 20, h * .7);
    g.fillStyle = '#d8b25a'; g.beginPath(); const cx = w / 2, cy = h * .36; g.moveTo(cx, cy - 40); g.lineTo(cx + 26, cy - 8); g.lineTo(cx + 14, cy + 36); g.lineTo(cx - 14, cy + 36); g.lineTo(cx - 26, cy - 8); g.closePath(); g.fill();
    g.fillStyle = '#' + c.clone().multiplyScalar(.5).getHexString(); g.beginPath(); g.arc(cx, cy + 4, 11, 0, 7); g.fill();
  });
  const texTela = () => ctex('telarana', 256, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(235,235,240,.55)'; g.lineWidth = 1.2;
    const n = 9; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI / 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * w * 1.1, Math.sin(a) * h * 1.1); g.stroke() }
    for (let r = 26; r < w; r += 22 + Math.random() * 8) { g.beginPath(); for (let i = 0; i <= n; i++) { const a = i / n * Math.PI / 2, rr = r * (.92 + Math.random() * .1); const x = Math.cos(a) * rr, y = Math.sin(a) * rr; i ? g.quadraticCurveTo(Math.cos(a - .08) * rr * .93, Math.sin(a - .08) * rr * .93, x, y) : g.moveTo(x, y) } g.stroke() }
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, w); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.8, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = gr; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over';
  });
  // charco de luz en el piso (suma de luz, se ve como el halo cálido de una antorcha)
  const texCharco = () => ctex('charco', 128, 128, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(.35, 'rgba(255,255,255,.42)'); gr.addColorStop(.7, 'rgba(255,255,255,.1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h) });
  // sombra de contacto al pie de los muros (oclusión ambiental falsa)
  const texAO = () => ctex('ao', 64, 64, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(0,0,0,.75)'); gr.addColorStop(.45, 'rgba(0,0,0,.25)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const l = g.createLinearGradient(0, 0, w, 0); l.addColorStop(0, 'rgba(0,0,0,0)'); l.addColorStop(.1, '#000'); l.addColorStop(.9, '#000'); l.addColorStop(1, 'rgba(0,0,0,0)'); g.globalCompositeOperation = 'destination-in'; g.fillStyle = l; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over' });

  function piso(g, mp, W, Hh, col) {
    const L = texLosas(col || mp.piedra || '#7a7068'), t = L.clone(), nm = L.userData.normal.clone(); t.needsUpdate = nm.needsUpdate = true; t.repeat.set(W / 12, Hh / 12); nm.repeat.copy(t.repeat);
    const m = new T.MeshStandardMaterial({ map: t, normalMap: nm, normalScale: new T.Vector2(1.1, 1.1), roughness: .78, metalness: 0 }); m.color.setScalar(.7); m.userData.done = 1; m.userData.lin = 1;
    // manchas grandes que rompen la repetición: humedad, polvo, zonas más gastadas
    if (typeof detail === 'function') detail(m, .09, .42);
    const fl = new T.Mesh(new T.PlaneGeometry(W, Hh), m); fl.rotation.x = -Math.PI / 2; fl.position.y = .03; fl.receiveShadow = true; fl.name = 'piso_maz'; g.add(fl); return fl;
  }

  // pisos con dibujo propio para las mazmorras de 58 en adelante: cada tipo devuelve [altura, color, brillo] en cada punto (u, v en 0..1, repetible)
  const h2 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s) };
  const ruidoP = (u, v, n) => { const x = u * n, y = v * n, i = Math.floor(x), j = Math.floor(y), f = x - i, k = y - j, a = f * f * (3 - 2 * f), b = k * k * (3 - 2 * k), q = (p, r) => h2(((p % n) + n) % n, ((r % n) + n) % n + n * 7); return q(i, j) * (1 - a) * (1 - b) + q(i + 1, j) * a * (1 - b) + q(i, j + 1) * (1 - a) * b + q(i + 1, j + 1) * a * b };
  const paso = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t) };
  const PISOS = {
    // taller de bronce: cinco losas distintas (engranaje, piedra partida, plancha remachada, rejilla y rosetón) entre listones con remaches
    bronce: (u, v, C) => { const n = 6, x = u * n, y = v * n, i = Math.floor(x), j = Math.floor(y), f = x - i, k = y - j, e = Math.min(f, 1 - f, k, 1 - k), id = h2(i, j), l = ruidoP(u, v, 60) * .55 + ruidoP(u, v, 150) * .45, B = C[1], S = C[0];
      if (e < .06) { const t = e === Math.min(f, 1 - f) ? k : f, r = Math.hypot(e - .03, ((t * 5) % 1 - .5) / 5), rem = r < .016; return [rem ? 1 : e < .008 ? .3 : .74, B, (rem ? 1.2 : .74 + l * .3) * (e < .008 ? .45 : 1)] }
      const cx = f - .5, cy = k - .5, r = Math.hypot(cx, cy), a = Math.atan2(cy, cx), q = (i * 2 + j * 3 + (i * j) % 2) % 6, filo = e < .078 ? .62 : 1, grano = .84 + l * .26, tono = .86 + id * .22;
      if (q === 0) { const R = .3 + .035 * Math.sign(Math.sin(a * 12)); if (r < R && (r > .2 || r < .09 || Math.abs(Math.sin(a * 3)) < .16)) return [.8, B, .68 + l * .4]; if (r < R + .018 || r < .2) return [.28, S, r < .2 && r < .185 ? .34 : .4]; return [.55, S, tono * grano * filo] }
      if (q === 1 || q === 4) { // piedra partida: grietas finas y despostilles
const zig = (t, p) => { const w = t * 5 + p, b = Math.floor(w), z = w - b; return (h2(b, i * 7 + j) * (1 - z) + h2(b + 1, i * 7 + j) * z - .5) * .2 }, X = q === 1 ? cx : cy, Y = q === 1 ? cy : cx;
        const d1 = Math.abs(Y - X * .5 - zig(X, 9)) * (1 + Math.max(0, X * 2)), d2 = X > .02 ? Math.abs(Y + X * .7 - zig(X, 31) - .02) * (1 + X * 5) : 1, m = Math.min(d1, d2), roto = id > .45; return [roto && m < .009 ? .2 : .55 + (l - .5) * .1, S, tono * grano * filo * (roto ? m < .006 ? .45 : m < .015 ? 1.14 : 1 : 1)] }
      if (q === 2) { // plancha de bronce con rombos en relieve
        const p = ((cx + cy) * 7 % 1 + 1) % 1, w = ((cx - cy) * 7 % 1 + 1) % 1, d = Math.min(p, 1 - p, w, 1 - w); return [d < .1 ? .82 : .5, B, (d < .1 ? .7 : .43) * (.85 + l * .3) * filo] }
      if (q === 3) { // losa con marco doble labrado
        const m = Math.max(Math.abs(cx), Math.abs(cy)), b = Math.abs(m - .34) < .012 || Math.abs(m - .29) < .007, d = Math.abs(cx) + Math.abs(cy) < .11; return [b ? .3 : d ? .75 : .55, d ? B : S, (b ? .5 : d ? .72 : tono * (m < .29 ? 1.08 : .94)) * grano * filo] }
      const pet = r < .33 && r < .13 + .2 * Math.abs(Math.cos(a * 4)), c = r < .07, an = Math.abs(r - .37) < .012;   // rosetón
      return [an ? .3 : c ? .85 : pet ? .7 : .5, c ? B : S, (an ? .48 : c ? .8 : pet ? 1.12 : tono * .9) * grano * filo * (Math.abs(r - (.13 + .2 * Math.abs(Math.cos(a * 4)))) < .008 ? .55 : 1)] },
  };
  // santuario: losas de piedra viva con hoja labrada, rosetón de raíces, cuatro losetas, losa partida y raíz que cruza; juntas de musgo
  PISOS.raices = (u, v, C) => { const n = 6, x = u * n, y = v * n, i = Math.floor(x), j = Math.floor(y), f = x - i, k = y - j, id = h2(i, j), l = ruidoP(u, v, 54) * .55 + ruidoP(u, v, 140) * .45, L2 = ruidoP(u, v, 18), [S, O, Mu, Ra] = C, e = Math.min(f, 1 - f, k, 1 - k), cx = f - .5, cy = k - .5, r = Math.hypot(cx, cy), a = Math.atan2(cy, cx), az = h2(i + 3, j * 5 + 11), q = (i + j) % 2 ? (az < .5 ? 1 : 5) : az < .3 ? 0 : az < .55 ? 2 : az < .82 ? 3 : 4, tono = (.84 + id * .24) * (.8 + l * .36);
    const mus = .022 + .05 * Math.max(0, L2 - .4); if (e < mus) return [.42 + l * .3, Mu, .55 + l * .75]; const filo = e < mus + .014 ? .66 : 1;
    if (q === 0) { const X = (cx + cy) * .7071, Y = (cx - cy) * .7071, w = .17 * Math.sqrt(Math.max(0, 1 - (X / .36) ** 2)) * (1 - X * .8), ner = Math.abs(((Math.abs(Y) * 1.2 - X) * 13 % 1 + 1) % 1 - .5) > .42; if (Math.abs(Y) < w) return Math.abs(Y) < .009 ? [.25, S, .42] : [ner ? .5 : .78, S, tono * (ner ? .74 : 1.16)]; return [Math.abs(Y) < w + .016 && Math.abs(X) < .37 ? .22 : .55, S, tono * filo * (Math.abs(Y) < w + .016 && Math.abs(X) < .37 ? .5 : .96)] }   // hoja en relieve
    if (q === 1 || q === 5) { const zig = (t, p) => { const w = t * 5 + p, b = Math.floor(w), z = w - b; return (h2(b, i * 7 + j) * (1 - z) + h2(b + 1, i * 7 + j) * z - .5) * .2 }, X = q === 1 ? cx : cy, Y = q === 1 ? cy : cx, d = Math.abs(Y - X * .4 - zig(X, 9)), roto = id > .35; return [roto && d < .012 ? .25 : .55 + (l - .5) * .14, roto && d < .012 ? Mu : S, roto && d < .012 ? .6 + l * .5 : tono * filo * (roto && d < .02 ? 1.14 : 1)] }   // losa partida con musgo en la grieta
    if (q === 2) { const pet = .15 + .17 * Math.abs(Math.sin(a * 3)), an = Math.abs(r - .39) < .016, bor = Math.abs(r - pet) < .011; return [an ? .8 : bor ? .24 : r < pet ? .72 : .5, an || r < .05 ? O : S, an ? .72 + l * .35 : bor ? .46 : (r < pet ? tono * 1.12 : tono * .92) * filo] }   // rosetón con aro de oro
    if (q === 3) { const m = Math.min(Math.abs(cx), Math.abs(cy)), s = h2(i * 2 + (cx > 0), j * 2 + (cy > 0) + 50), rom = Math.abs(cx) + Math.abs(cy); if (rom < .1) return [.78, O, .66 + l * .4]; if (rom < .118) return [.25, S, .42]; return m < .013 ? [.36, Mu, .5 + l * .6] : [.55 + s * .06, S, (.82 + s * .28) * (.8 + l * .36) * filo] }   // cuatro losetas con rombo de oro
    if (!Ra) return [.5, S, tono * filo]; const c0 = Math.sin(f * 7 + id * 6) * .1, dr = Math.abs(cy - c0), gr = .05 + .02 * Math.sin(f * 11), d2 = Math.abs(cy - c0 - (f - .45) * .9), g2 = f > .45 ? .028 * (1.3 - f) : 0; if (dr < gr || d2 < g2) { const h = dr < gr ? 1 - (dr / gr) ** 2 : 1 - (d2 / g2) ** 2; return [.6 + h * .4, Ra, (.62 + h * .5) * (.78 + .3 * Math.abs(Math.sin((cy - c0) * 90 + f * 20)))] } return [.5, S, tono * filo * (dr < gr + .025 ? .62 : 1)] };   // raíz que cruza la losa
  // observatorio: carta de constelación, rosa de los vientos, luna en fases, losa veteada y damero; junta azul con filo de oro
  PISOS.astral = (u, v, C) => { const n = 6, x = u * n, y = v * n, i = Math.floor(x), j = Math.floor(y), f = x - i, k = y - j, id = h2(i, j), l = ruidoP(u, v, 48) * .5 + ruidoP(u, v, 130) * .5, [S, O, N, G2] = C, e = Math.min(f, 1 - f, k, 1 - k), cx = f - .5, cy = k - .5, r = Math.hypot(cx, cy), a = Math.atan2(cy, cx), az = h2(i + 5, j * 3 + 7), q = i % 2 || j % 2 ? (az < .6 ? 1 : 5) : [0, 2, 3][(i / 2 + j) % 3], tono = (.86 + id * .2) * (.86 + l * .24);
    if (e < .02) return [.3, N, .5 + l * .4]; if (e < .032) return [.62, O, .7 + l * .3]; const filo = e < .046 ? .7 : 1;
    const vena = Math.abs(ruidoP(u, v, 12) + ruidoP(u, v, 30) * .5 - .75), ve = vena < .02 ? .86 : 1;
    if (q === 1 || q === 5) { const m = Math.max(Math.abs(cx), Math.abs(cy)); return [Math.abs(m - .37) < .008 ? .35 : .55, q === 1 ? S : G2, tono * filo * ve * (Math.abs(m - .37) < .008 ? .62 : 1)] }   // mármol veteado con marco fino
    if (q === 0) { if (r > .42) return [.55, S, tono * filo * .94]; if (r > .4) return [.75, O, .8 + l * .3]; let d = 9, es = 9; const P = []; for (let s = 0; s < 6; s++) P.push([(h2(i * 7 + s, j + 3) - .5) * .56, (h2(i + 9, j * 7 + s) - .5) * .56]); P.sort((p, w) => p[0] - w[0]); for (let s = 0; s < 6; s++) { es = Math.min(es, Math.hypot(cx - P[s][0], cy - P[s][1])); if (s) { const [ax, ay] = P[s - 1], bx = P[s][0] - ax, by = P[s][1] - ay, t = Math.max(0, Math.min(1, ((cx - ax) * bx + (cy - ay) * by) / (bx * bx + by * by + 1e-6))); d = Math.min(d, Math.hypot(cx - ax - bx * t, cy - ay - by * t)) } } return es < .022 ? [.8, '#f0f4ff', 1.05] : d < .006 ? [.6, O, .95] : [.42, N, .8 + l * .4] }   // constelación
    if (q === 2) { const p8 = Math.abs(((a / (Math.PI / 4)) % 1 + 1) % 1 - .5) * 2, k4 = Math.round(a / (Math.PI / 4)) % 2 ? .24 : .39, R = .07 + (k4 - .07) * Math.pow(p8, 2.2), an = Math.abs(r - .43) < .01; if (an) return [.75, O, .8 + l * .3]; if (r < R) { const m = Math.sin(a * 8) > 0; return [.75, m ? O : N, (m ? .85 : .95) + l * .3] } return [.5, S, tono * filo * (r < R + .012 ? .6 : .96)] }   // rosa de los vientos
    if (q === 3) { if (r < .3) { const s = id > .5 ? 1 : -1, lu = Math.hypot(cx - s * .12, cy) < .27; return lu ? [.42, N, .8 + l * .4] : [.7, O, .84 + l * .3] } if (Math.abs(r - .36) < .009) return [.72, O, .8 + l * .3]; const t = ((a / 6.2832 * 24) % 1 + 1) % 1; return [.5, S, tono * filo * (r > .37 && r < .41 && Math.abs(t - .5) > .4 ? .55 : .96)] }   // luna con marcas de hora
    const cu = (Math.floor(f * 4) + Math.floor(k * 4)) % 2, bf = Math.min((f * 4) % 1, 1 - (f * 4) % 1, (k * 4) % 1, 1 - (k * 4) % 1); return [bf < .04 ? .35 : .55, cu ? S : N, (cu ? tono : .92 + l * .3) * filo * (bf < .04 ? .6 : 1)] };   // damero
  // tumba: losas grandes de arenisca con cenefa pintada, soles taraceados, vidrio negro y arena que se mete en las juntas
  PISOS.tumba = (u, v, C) => { const n = 5, x = u * n, y = v * n, i = Math.floor(x), j = Math.floor(y), f = x - i, k = y - j, id = h2(i, j), l = ruidoP(u, v, 48) * .5 + ruidoP(u, v, 130) * .5, [S, O, A, R2] = C, e = Math.min(f, 1 - f, k, 1 - k), cx = f - .5, cy = k - .5, r = Math.hypot(cx, cy), a = Math.atan2(cy, cx), az = h2(i * 3 + 5, j * 5 + 7), m = Math.max(Math.abs(cx), Math.abs(cy)), ar = ruidoP(u, v, 9) * .6 + ruidoP(u, v, 26) * .4, tono = (.84 + id * .2) * (.86 + l * .26);
    if (e < .014 + Math.max(0, ar - .52) * .05) return ar > .56 ? [.4, '#b08a62', .78 + l * .34] : [.24, '#4a3226', .7 + l * .5]; const filo = e < .034 ? .74 : 1, gr = id > .72 && e < .1 + az * .16 && Math.abs(cx - cy * (az > .5 ? 1.7 : -.6) + (Math.floor(k * 9) % 2 ? .012 : -.012)) < .005 ? .7 : 1, q = i === 1 && j === 1 ? 1 : i === 3 && j === 3 ? 2 : i === 4 && j === 1 ? 3 : (i === 0 && j % 2) ? 0 : 4;
    if (q === 4) { const [cu, w] = az < .7 ? [k, f] : [f, k], jt = Math.abs(cu - .5) < .012 && id > .35; return [jt ? .3 : .55, S, tono * filo * gr * (jt ? .6 : 1) * (cu > .5 && id > .35 ? 1.07 : .97)] }   // losa lisa, a veces partida en dos
    if (q === 0) { if (m > .36 && m < .425) { const t = Math.abs(cx) > Math.abs(cy) ? k : f, c = Math.floor(t * 18) % 4; return [.56, c === 0 ? A : c === 2 ? R2 : S, (c === 1 || c === 3 ? tono : .92 + l * .3) * gr] } return [.55, S, tono * filo * gr * (Math.abs(m - .355) < .006 || Math.abs(m - .43) < .006 ? .62 : 1)] }   // cenefa
    if (q === 1) { if (r < .15) return [.7, O, (.95 + l * .3) * (r > .128 ? .7 : 1)]; const p = Math.abs(((a / (Math.PI / 6)) % 1 + 1) % 1 - .5) * 2, L = .19 + .19 * Math.pow(p, 1.6) * (Math.round(a / (Math.PI / 6)) % 2 ? .72 : 1); if (r > .178 && r < L) return [.68, O, .84 + l * .3]; if (Math.abs(r - .43) < .012) return [.55, A, .95 + l * .3]; return [.5, S, tono * filo * gr * (r < L + .014 && r > .165 ? .64 : 1)] }   // sol
    if (q === 2) { if (r > .4) return [.52, S, tono * filo * gr]; if (r > .375) return [.7, O, .85 + l * .3]; const yy = cy + .02, pa = Math.abs(yy - .11 * (1 - Math.pow(cx / .24, 2))) < .016 && Math.abs(cx) < .24, ce = Math.abs(yy + .1 + cx * cx * .5) < .013 && Math.abs(cx) < .25, pe = [-.15, -.05, .05, .15].some(w => Math.abs(cx - w - (yy - .1) * w * 1.6) < .011 && yy > .1 * (1 - w * w * 16) && yy < .19 - w * w * 2); return pa || ce || pe ? [.7, O, .95 + l * .3] : [.42, A, .82 + l * .4] }   // ojo cerrado
    { const g = Math.abs(cx) + Math.abs(cy), fa = Math.floor(a / 1.0472 + 6) % 3; if (g > .44) return [.52, S, tono * filo * gr]; if (g > .41) return [.68, O, .8 + l * .3]; return [.5, ['#1c1430', '#2c2048', '#3c2c64'][fa], .9 + l * .4] } };   // vidrio negro engastado
  // vacío: losas de pizarra lisas, soles negros engastados cada tanto y lunas de oro; junta oscura con hilo de oro
  PISOS.vacio = (u, v, C) => { const n = 5, x = u * n, y = v * n, i = Math.floor(x), j = Math.floor(y), f = x - i, k = y - j, id = h2(i, j), l = ruidoP(u, v, 48) * .5 + ruidoP(u, v, 130) * .5, [S, O, N, R2] = C, e = Math.min(f, 1 - f, k, 1 - k), cx = f - .5, cy = k - .5, r = Math.hypot(cx, cy), a = Math.atan2(cy, cx), az = h2(i * 3 + 5, j * 5 + 7), tono = (.84 + id * .2) * (.86 + l * .26), q = i === 1 && j === 1 ? 1 : i === 3 && j === 3 ? 2 : 4;
    if (e < .013) return [.24, N, .62 + l * .4]; const filo = e < .032 ? .76 : 1;
    if (q === 4) { const [cu, w] = az < .6 ? [k, f] : [f, k], pa = id > .4, jt = pa && Math.abs(cu - .5) < .01, m = Math.max(Math.abs(cx), Math.abs(cy)), ma = !pa && Math.abs(m - .36) < .008; return [jt || ma ? .32 : .55, S, tono * filo * (jt || ma ? .62 : 1) * (pa && cu > .5 ? 1.06 : .97)] }   // losa lisa, partida en dos o con marco fino
    if (q === 1) { if (r < .2) return [.44, N, .75 + l * .4]; if (r < .218) return [.7, O, 1.05 + l * .2]; const p = Math.abs(((a / (Math.PI / 8)) % 1 + 1) % 1 - .5) * 2, L = .235 + .16 * Math.pow(p, 2) * (Math.round(a / (Math.PI / 8)) % 2 ? .6 : 1); if (r > .235 && r < L) return [.68, O, .84 + l * .3]; if (Math.abs(r - .44) < .01) return [.6, O, .7 + l * .3]; return [.5, S, tono * filo * (r < L + .014 ? .66 : 1)] }   // sol negro
    if (q === 2) { if (r > .41) return [.52, S, tono * filo]; if (r > .39) return [.7, O, .85 + l * .3]; const lu = r < .27 && Math.hypot(cx - .1, cy) > .22; return lu ? [.68, O, .88 + l * .3] : [.42, N, .85 + l * .4] }   // luna
    { const g = Math.abs(cx) + Math.abs(cy); if (g > .44) return [.52, S, tono * filo]; if (g > .418) return [.68, O, .8 + l * .3]; const g2 = Math.abs(g - .24) < .008; return g2 ? [.66, O, .8 + l * .3] : [.5, g < .24 ? N : R2, .82 + l * .36] } };   // rombo carmesí
  // marea: losas mojadas, y cada tanto un mosaico de escamas o una caracola de bronce; vetas de sal en las juntas
  // trono: losas de marfil grandes con junta de oro; cada tanto un sol de oro sobre lapislázuli o un rombo con corona
  PISOS.trono = (u, v, C) => { const n = 4, x = u * n, y = v * n, i = Math.floor(x), j = Math.floor(y), f = x - i, k = y - j, id = h2(i, j), l = ruidoP(u, v, 48) * .5 + ruidoP(u, v, 130) * .5, [S, O, N, G2] = C, e = Math.min(f, 1 - f, k, 1 - k), cx = f - .5, cy = k - .5, r = Math.hypot(cx, cy), a = Math.atan2(cy, cx), ve = Math.abs(ruidoP(u, v, 5) * .65 + ruidoP(u, v, 13) * .35 - .5), veta = ve < .012 ? .86 : 1, tono = (.9 + id * .12) * (.9 + l * .18) * veta;
    if (e < .012) return [.3, O, .7 + l * .3]; const filo = e < .026 ? .8 : 1, q = i === 0 && j === 1 ? 3 : i === 3 && j === 3 ? 6 : 0;
    if (q === 3) { if (r > .42) return [.55, S, tono * filo]; if (r > .4) return [.68, O, .82 + l * .3]; const w = 16, p = ((a / 6.2832 * w) % 1 + 1) % 1, L = Math.floor((a / 6.2832 * w % w + w) % w) % 2 ? .27 : .36, d = Math.abs(p - .5) * 2; if (r < .12) return [.68, O, (r > .1 || r < .05 ? .72 : .95) * (.86 + l * .3)]; return r < .12 + (L - .12) * (1 - d) ? [.64, O, .8 + l * .3] : [.46, N, .86 + l * .3] }   // sol
    if (q === 6) { const m = Math.abs(cx) + Math.abs(cy); if (m > .4) return [.55, S, tono * filo]; if (m > .375) return [.66, O, .8 + l * .3]; const X = cx * 6, Y = -cy * 6, co = Math.abs(X) < .9 && Y > -.75 && Y < (Math.abs(X) < .45 ? .85 - Math.abs(X) * 2 : .75 - (0.9 - Math.abs(X)) * 1.6) && (Y > -.5 || Y < -.58); return co ? [.62, O, .84 + l * .3] : [.46, N, .86 + l * .3] }   // rombo con corona
    const pa = id > .55, c2 = id > .78 ? k : f, jt = pa && Math.abs(c2 - .5) < .006; return [jt ? .34 : .55, jt ? G2 : S, jt ? .9 : tono * filo * (pa && c2 > .5 ? 1.05 : .98)] };
  PISOS.marea = (u, v, C) => { const n = 5, x = u * n, y = v * n, i = Math.floor(x), j = Math.floor(y), f = x - i, k = y - j, id = h2(i, j), l = ruidoP(u, v, 48) * .5 + ruidoP(u, v, 130) * .5, moj = ruidoP(u, v, 7) * .6 + ruidoP(u, v, 19) * .4, [S, O, N, G2] = C, e = Math.min(f, 1 - f, k, 1 - k), cx = f - .5, cy = k - .5, r = Math.hypot(cx, cy), a = Math.atan2(cy, cx), az = h2(i * 3 + 5, j * 5 + 7), tono = (.84 + id * .2) * (.86 + l * .26) * (moj > .54 ? 1 - Math.min(1, (moj - .54) * 9) * .1 : 1), sal = ruidoP(u, v, 24);
    if (e < .014) return [.26, sal > .55 ? G2 : N, .6 + l * .4]; const filo = e < .034 ? .76 : 1, q = (i * 2 + j) % 5 === 1 && az < .7 ? 1 : i === 3 && j === 2 ? 2 : 4;
    if (q === 4) { const [cu] = az < .6 ? [k] : [f], pa = id > .4, jt = pa && Math.abs(cu - .5) < .01, gr = id > .74 && Math.abs(cx - cy * (az > .5 ? 1.6 : -.7) + (Math.floor(k * 9) % 2 ? .012 : -.012)) < .005; return [jt || gr ? .32 : .55, S, tono * filo * (jt || gr ? .64 : 1) * (pa && cu > .5 ? 1.06 : .97)] }   // losa, partida en dos o con grieta
    if (q === 1) { const m = Math.max(Math.abs(cx), Math.abs(cy)); if (m > .41) return [.55, S, tono * filo * (m < .42 ? .62 : 1)]; const w = 5, X = f * w, Y = k * w * 1.7, b = Math.floor(Y); let d = 9, bi = 0; for (let t = 0; t < 3; t++) { const by = b + t - 1, ox = (by & 1) ? .5 : 0, bx = Math.floor(X - ox) + .5 + ox, dd = Math.hypot(X - bx, (Y - by) * .62); if (dd < .56) { d = dd; bi = by; break } } const an = Math.abs(d - .5) < .05 || Math.abs(d - .3) < .025; return [an ? .62 : .5, an ? G2 : (bi & 1) ? N : S, (an ? .78 : (bi & 1) ? .92 : .8) * (.86 + l * .3)] }   // escamas
    if (r > .4) return [.52, S, tono * filo]; if (r > .375) return [.68, O, .8 + l * .3]; const es = ((a / 6.2832 + Math.log(r + .02) * .9) % 1 + 1) % 1; return Math.abs(es - .5) < .09 ? [.66, O, .78 + l * .3] : [.44, N, .8 + l * .4] };   // caracola
  function texPiso(tipo, C) {
    const key = 'piso' + tipo + C.join(); if (TEX[key]) return TEX[key]; const S = GFX.movil ? 768 : 1024, cv = document.createElement('canvas'), nc = document.createElement('canvas'); cv.width = cv.height = nc.width = nc.height = S;
    const d = new Uint8ClampedArray(S * S * 4), H = new Float32Array(S * S), nd = new Uint8ClampedArray(S * S * 4), cs = C.map(c => c && new T.Color(c)), F = PISOS[tipo], CX = {}, col = c => typeof c === 'string' ? CX[c] || (CX[c] = new T.Color(c)) : c;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const [h, c_, b] = F(x / S, y / S, cs), c = col(c_), i = y * S + x, g = b * (.97 + h2(x, y) * .06) * 255; H[i] = h; d[i * 4] = c.r * g; d[i * 4 + 1] = c.g * g; d[i * 4 + 2] = c.b * g; d[i * 4 + 3] = 255 }
    const q = (x, y) => H[((y + S) % S) * S + (x + S) % S]; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const nx = -(q(x + 1, y) - q(x - 1, y)) * 2.4, ny = (q(x, y + 1) - q(x, y - 1)) * 2.4, l = Math.hypot(nx, ny, 1), i = (y * S + x) * 4; nd[i] = (nx / l * .5 + .5) * 255; nd[i + 1] = (ny / l * .5 + .5) * 255; nd[i + 2] = (1 / l * .5 + .5) * 255; nd[i + 3] = 255 }
    cv.getContext('2d').putImageData(new ImageData(d, S, S), 0, 0); nc.getContext('2d').putImageData(new ImageData(nd, S, S), 0, 0);
    const mk = (c, srgb) => { const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; if (srgb) t.encoding = T.sRGBEncoding; return t }, t = mk(cv, 1); t.userData = { normal: mk(nc, 0) }; return TEX[key] = t;
  }
  function pisoSala(g, mp, W, Hh) { const P = mp.piso, L = texPiso(P.t, P.c), tam = P.m || 14, t = L.clone(), nm = L.userData.normal.clone(); t.needsUpdate = nm.needsUpdate = true; t.repeat.set(W / tam, Hh / tam); nm.repeat.copy(t.repeat);
    const m = new T.MeshStandardMaterial({ map: t, normalMap: nm, normalScale: new T.Vector2(1, 1), roughness: P.r ?? .62, metalness: P.me ?? .15 }); m.color.setScalar(P.k || .85); m.userData.done = 1; m.userData.lin = 1; if (typeof detail === 'function') detail(m, .06, .3);
    const fl = new T.Mesh(new T.PlaneGeometry(W, Hh), m); fl.rotation.x = -Math.PI / 2; fl.position.y = .03; fl.receiveShadow = true; fl.name = 'piso_maz'; g.add(fl); return fl }

  // mampostería en muros y pilares: sillares con juntas hundidas, bisel, color propio por piedra, humedad al pie
  // y musgo en las juntas bajas. Se calcula en coordenadas de mundo (no necesita UV ni texturas).
  const MAMP_GLSL = `
float mh1(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
vec4 sillar(vec2 p, vec2 tam){ float fila = floor(p.y / tam.y); p.x += mod(fila, 2.) * tam.x * .5 + mh1(vec2(fila, 3.)) * tam.x * .3;
  vec2 id = floor(p / tam), f = fract(p / tam) * tam; float d = min(min(f.x, tam.x - f.x), min(f.y, tam.y - f.y)); return vec4(id, d, mh1(id)); }`;
  const mampCache = new Map();
  function mamposteria(m) {
    if (mampCache.has(m)) return mampCache.get(m);
    const c = m.clone(); c.userData = Object.assign({}, m.userData); const prev = m.onBeforeCompile, pk = m.customProgramCacheKey;
    c.onBeforeCompile = (sh, r) => { prev && prev.call(c, sh, r);
      if (!/vDW/.test(sh.vertexShader)) sh.vertexShader = 'varying vec3 vDW;\n' + sh.vertexShader.replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
      { vec4 dw = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          dw = instanceMatrix * dw;
        #endif
        vDW = (modelMatrix * dw).xyz; }`);
      let f = sh.fragmentShader; if (!/varying vec3 vDW/.test(f)) f = 'varying vec3 vDW;\n' + f;
      if (/float mh1/.test(f)) return; f = f.replace('#include <common>', '#include <common>\n' + MAMP_GLSL).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 wn = normalize((vec4(normal, 0.) * viewMatrix).xyz); float vert = 1. - smoothstep(.55, .8, abs(wn.y));
        vec2 p = vert > .5 ? vec2(abs(wn.x) > abs(wn.z) ? vDW.z : vDW.x, vDW.y) : vDW.xz;
        vec4 s = sillar(p, vert > .5 ? vec2(1.15, .52) : vec2(.9, .9));
        float jh = smoothstep(.015, .07, s.z);
        diffuseColor.rgb *= mix(mix(.6, .82, smoothstep(14., 34., length(vViewPosition))), 1., jh) * (.86 + s.w * .24);
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.78, .95, .62), (1. - jh) * smoothstep(1.6, .2, vDW.y) * .8);
        diffuseColor.rgb *= mix(.62, 1., smoothstep(0., 1.7, vDW.y));
        vec3 mqX = dFdx(-vViewPosition), mqY = dFdy(-vViewPosition); float mhX = dFdx(jh), mhY = dFdy(jh);
        vec3 mR1 = cross(mqY, normal), mR2 = cross(normal, mqX); float mDt = dot(mqX, mR1);
        normal = normalize(abs(mDt) * normal - sign(mDt) * (mhX * mR1 + mhY * mR2) * 0.7 * clamp(1.25 - length(vViewPosition) * 0.042, 0.0, 1.0)); }`);
      sh.fragmentShader = f };
    c.customProgramCacheKey = () => (pk ? pk.call(m) : '') + '|mamp'; if (c.extensions) c.extensions.derivatives = true;
    mampCache.set(m, c); return c;
  }
  function amurallar(g) { g.traverse(o => { if (!/muro_cripta|pilar_cripta|columna|arco_templo/.test(o.name || '')) return;
    o.traverse(n => { if (n.isMesh) { const ms = (Array.isArray(n.material) ? n.material : [n.material]).map(mt => /k_vc/.test(mt.name) ? mamposteria(mt) : mt); n.material = Array.isArray(n.material) ? ms : ms[0] } }) }) }

  // piso de cueva: lajas naturales (celdas de Voronoi) con grietas hundidas, musgo en las grietas y en manchas,
  // y su propio normal map. Repetible sin costuras (la rejilla de celdas envuelve).
  function texCueva(col, musgo) {
    const key = 'cueva' + col + musgo; if (TEX[key]) return TEX[key];
    const S = 512, Gd = 5, cs = S / Gd; let sd = 23; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const P = []; for (let j = 0; j < Gd; j++) for (let i = 0; i < Gd; i++) P.push([(i + .15 + r() * .7) * cs, (j + .15 + r() * .7) * cs, r(), r()]);
    const base = new T.Color(col), mus = new T.Color(musgo), pi2 = Math.PI * 2;
    const nz = (x, y) => (Math.sin(x / S * pi2 * 3 + 1.3) * Math.sin(y / S * pi2 * 2 + .4) + Math.sin(x / S * pi2 * 5 + y / S * pi2 * 4 + 2.1) * .6 + Math.sin(x / S * pi2 * 11 - y / S * pi2 * 9) * .25) / 1.85 * .5 + .5;
    const col4 = new Uint8ClampedArray(S * S * 4), hgt = new Float32Array(S * S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const wx = x + Math.sin(y / S * pi2 * 4 + 1.7) * 9 + Math.sin(y / S * pi2 * 9) * 4, wy = y + Math.sin(x / S * pi2 * 5 + .6) * 9 + Math.sin(x / S * pi2 * 11) * 3;
      const gx = Math.floor(((wx % S) + S) % S / cs), gy = Math.floor(((wy % S) + S) % S / cs), xw = ((wx % S) + S) % S, yw = ((wy % S) + S) % S; let d1 = 1e9, d2 = 1e9, id = 0;
      for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) { const cx = (gx + ox + Gd) % Gd, cy = (gy + oy + Gd) % Gd, p = P[cy * Gd + cx], px = p[0] + (gx + ox - cx) * cs, py = p[1] + (gy + oy - cy) * cs, d = Math.hypot(xw - px, yw - py); if (d < d1) { d2 = d1; d1 = d; id = cy * Gd + cx } else if (d < d2) d2 = d }
      const e = d2 - d1, p = P[id], borde = Math.min(1, e / (5 + p[3] * 8)), n = nz(x, y), grano = Math.random();
      const h = borde * (.75 + p[2] * .25) + (n - .5) * .12 + (grano - .5) * .04; hgt[y * S + x] = h;
      let k = .72 + p[2] * .38 + (n - .5) * .25 + (grano - .5) * .08; k *= .55 + borde * .45;
      let cr = base.r * k, cg = base.g * k, cb = base.b * k * (1 + (p[3] - .5) * .2);
      const m = Math.max(0, (1 - borde) * .9 * Math.max(0, n * 2 - .7), (n - .66) * 2.4) * (p[3] < .7 ? 1 : .3); if (m > 0) { const mm = Math.min(1, m); cr += (mus.r * (.7 + grano * .3) - cr) * mm; cg += (mus.g * (.7 + grano * .3) - cg) * mm; cb += (mus.b * (.7 + grano * .3) - cb) * mm }
      const i = (y * S + x) * 4; col4[i] = cr * 255; col4[i + 1] = cg * 255; col4[i + 2] = cb * 255; col4[i + 3] = 255 }
    const cv = document.createElement('canvas'); cv.width = cv.height = S; cv.getContext('2d').putImageData(new ImageData(col4, S, S), 0, 0);
    const nd = new Uint8ClampedArray(S * S * 4), H = (x, y) => hgt[((y + S) % S) * S + ((x + S) % S)], K = 2.2;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const dx = H(x + 1, y) - H(x - 1, y), dy = H(x, y + 1) - H(x, y - 1); let nx = -dx * K, ny = dy * K; const l = Math.hypot(nx, ny, 1), i = (y * S + x) * 4; nd[i] = (nx / l * .5 + .5) * 255; nd[i + 1] = (ny / l * .5 + .5) * 255; nd[i + 2] = (1 / l * .5 + .5) * 255; nd[i + 3] = 255 }
    const nc = document.createElement('canvas'); nc.width = nc.height = S; nc.getContext('2d').putImageData(new ImageData(nd, S, S), 0, 0);
    const mk = (c, srgb) => { const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; if (srgb) t.encoding = T.sRGBEncoding; return t };
    const t = mk(cv, 1); t.userData = { normal: mk(nc, 0) }; return TEX[key] = t;
  }
  function pisoCueva(g, mp, W, Hh) {
    const L = texCueva(mp.roca ? '#6a5650' : '#5a6078', mp.luces ? '#2a1a14' : '#3f6a3a'), t = L.clone(), nm = L.userData.normal.clone(); t.needsUpdate = nm.needsUpdate = true; t.repeat.set(W / 13, Hh / 13); nm.repeat.copy(t.repeat);
    const m = new T.MeshStandardMaterial({ map: t, normalMap: nm, normalScale: new T.Vector2(1.3, 1.3), roughness: .72, metalness: 0 }); m.color.setScalar(.8); m.userData.done = 1; m.userData.lin = 1;
    if (typeof detail === 'function') detail(m, .08, .5);
    const fl = new T.Mesh(new T.PlaneGeometry(W, Hh), m); fl.rotation.x = -Math.PI / 2; fl.position.y = .035; fl.receiveShadow = true; fl.name = 'piso_maz'; g.add(fl); return fl;
  }
  // roca de cueva: estratos horizontales, vetas de color frío, musgo en lo que mira hacia arriba y humedad al pie
  const rocaCache = new Map();
  function rocaCueva(m, musgo, veta) {
    const key = m.uuid + musgo; if (rocaCache.has(key)) return rocaCache.get(key);
    const c = m.clone(); c.userData = Object.assign({}, m.userData); const prev = m.onBeforeCompile, pk = m.customProgramCacheKey, MU = lin(musgo), VE = lin(veta);
    c.onBeforeCompile = (sh, r) => { prev && prev.call(c, sh, r); sh.uniforms.uMus = { value: MU }; sh.uniforms.uVet = { value: VE };
      if (!/vDW/.test(sh.vertexShader)) sh.vertexShader = 'varying vec3 vDW;\n' + sh.vertexShader.replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n vDW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      let f = sh.fragmentShader; if (/uMus/.test(f)) return; if (!/varying vec3 vDW/.test(f)) f = 'varying vec3 vDW;\n' + f;
      f = 'uniform vec3 uMus, uVet;\n' + f.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 wn = normalize((vec4(normal, 0.) * viewMatrix).xyz);
        float est = sin(vDW.y * 5.3 + sin(vDW.x * .7 + vDW.z * .5) * 1.6), lin2 = smoothstep(.82, 1.0, abs(est));
        diffuseColor.rgb *= .84 + est * .16 - lin2 * .38;
        float vv = sin(vDW.x * .37 + vDW.y * .9 + sin(vDW.z * .41) * 2.0) * .5 + .5;
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * uVet * 2.2, smoothstep(.45, .95, vv) * .7);
        float arr = smoothstep(.3, .7, wn.y) * (.75 + .25 * sin(vDW.x * 2.3 + vDW.z * 1.7));
        diffuseColor.rgb = mix(diffuseColor.rgb, uMus, clamp(arr, 0., 1.) * .75);
        diffuseColor.rgb *= mix(.6, 1., smoothstep(0., 1.4, vDW.y)); }`);
      sh.fragmentShader = f };
    c.customProgramCacheKey = () => (pk ? pk.call(m) : '') + '|roca' + musgo; rocaCache.set(key, c); return c;
  }
  const rocaDe = (m, mp) => rocaCueva(m, mp.luces ? '#3a2018' : '#3a5e34', mp.luces ? '#b0502a' : '#4a7ab0');
  function rocosear(g, mp) { const musgo = mp.luces ? '#3a2018' : '#4a7a3e', veta = mp.luces ? '#b0502a' : '#4a7ab0';
    g.traverse(o => { if (!/roca_cueva|estalag/.test(o.name || '')) return;
      o.traverse(n => { if (n.isMesh) { const ms = (Array.isArray(n.material) ? n.material : [n.material]).map(mt => /k_vc/.test(mt.name) ? rocaCueva(mt, musgo, veta) : mt); n.material = Array.isArray(n.material) ? ms : ms[0] } }) }) }
  // lianas que cuelgan de las paredes de roca, con hojitas que brillan tenue (como el musgo luminoso de una gruta)
  const texLiana = () => ctex('liana', 64, 512, (g, w, h) => { g.clearRect(0, 0, w, h);
    for (let s = 0; s < 2; s++) { let x = w / 2 + (s - .5) * 14; g.strokeStyle = 'rgba(60,96,52,1)'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, 0); for (let y = 0; y < h * (.75 + s * .2); y += 8) { x += (Math.random() - .5) * 3; g.lineTo(x, y) } g.stroke();
      for (let y = 6; y < h * (.75 + s * .2); y += 7 + Math.random() * 7) { const sx = Math.random() < .5 ? -1 : 1, L = 9 + Math.random() * 11, v = 150 + Math.random() * 90; g.fillStyle = `rgb(${v * .5 | 0},${v * .85 | 0},${v * .55 | 0})`; g.beginPath(); g.ellipse(x + sx * L * .6, y, L * .6, 4.2, sx * .5, 0, 7); g.fill() } } });
  function lianas(g, C, R0, mp) {
    if (mp.luces) return; const geo = new T.PlaneGeometry(1, 1).translate(0, -.5, 0), tx = texLiana();
    const mat = new T.MeshStandardMaterial({ map: tx, alphaTest: .4, side: T.DoubleSide, roughness: .8, emissive: lin('#5ac8a0'), emissiveMap: tx, emissiveIntensity: .32 }); mat.userData.done = 1;
    const L = []; for (const c of C) { const n = Math.floor(c.L / 3.2); for (let i = 0; i < n; i++) { if (R0() < .35) continue; const p = c.at(-c.L / 2 + (i + R0()) * c.L / n); if (!p) continue; L.push([p[0] + c.nx * (.6 + R0() * .8), p[1] + c.nz * (.6 + R0() * .8), 2.5 + R0() * 4, Math.atan2(c.nx, c.nz) + (R0() - .5) * .8]) } }
    if (!L.length) return; const im = new T.InstancedMesh(geo, mat, L.length), M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), V = new T.Vector3(), S3 = new T.Vector3();
    L.forEach(([x, z, h, ry], i) => { E.set(0, ry, 0); Q.setFromEuler(E); V.set(x, 6.5, z); S3.set(2.2, h, 1); M.compose(V, Q, S3); im.setMatrixAt(i, M) }); g.add(im) }

  // muros = cajas de choque largas del mapa; sus caras interiores reciben antorchas, estandartes, cadenas y escombros
  function caras(obs, W, Hh) {
    const out = [], dentro = (x, z) => Math.abs(x) < W / 2 - 1.2 && Math.abs(z) < Hh / 2 - 1.2;
    const libre = (x, z, self) => !obs.some(o => o !== self && o.hw != null && Math.abs(x - o.x) < o.hw && Math.abs(z - o.z) < o.hd);
    for (const o of obs) { if (o.hw == null) continue; const alongX = o.hw >= o.hd, L = (alongX ? o.hw : o.hd) * 2; if (L < 8) continue;
      for (const s of [-1, 1]) { const off = (alongX ? o.hd : o.hw) + .05; const nx = alongX ? 0 : s, nz = alongX ? s : 0;
        const cx = o.x + nx * off, cz = o.z + nz * off; if (!dentro(cx, cz)) continue;
        out.push({ o, alongX, L, nx, nz, cx, cz, at: t => { const x = alongX ? o.x + t : cx, z = alongX ? cz : o.z + t; return dentro(x, z) && libre(x + nx * 1.2, z + nz * 1.2, o) ? [x, z] : null } }) } }
    return out;
  }

  function vestir(g, obs, mp, R0, W, Hh) {
    const estilo = mp.estilo || 'cripta', fuego = mp.antorcha || (estilo === 'templo' ? '#5ad8c8' : estilo === 'gruta' ? (mp.luces ? mp.luces[0] : '#8fd8ff') : mp.luz && mp.luz !== '#b06bff' ? mp.luz : '#ffa24a');
    const fC = lin(fuego), fuentes = [], porTick = [];
    const metal = new T.MeshStandardMaterial({ color: lin('#2a2624'), roughness: .5, metalness: .8 }); metal.userData.done = 1; metal.userData.lin = 1; const bronce = new T.MeshStandardMaterial({ color: lin(mp.bronce || '#8a6438'), roughness: .5, metalness: .55, side: T.DoubleSide }); bronce.userData.done = 1; bronce.userData.lin = 1; bronce.envMap = metal.envMap = envMap();
    const piedraM = new T.MeshStandardMaterial({ color: lin(mp.piedra || '#6e665e'), roughness: .9, flatShading: true }); piedraM.userData.done = 1; piedraM.userData.lin = 1;
    const charcoM = new T.MeshBasicMaterial({ map: texCharco(), color: fC.clone().multiplyScalar(.26), transparent: true, blending: T.AdditiveBlending, depthWrite: false });
    const aoM = new T.MeshBasicMaterial({ map: texAO(), transparent: true, depthWrite: false, opacity: .85 });
    const planoGeo = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    const charco = (x, z, s, k = 1) => { const m = new T.Mesh(planoGeo, k === 1 ? charcoM : charcoM.clone()); if (k !== 1) m.material.color.multiplyScalar(k); m.scale.set(s, 1, s); m.position.set(x, .06, z); m.renderOrder = 2; g.add(m); return m };
    const llama = (x, y, z, k = 1) => { const a = glow(g, fC, 1.5 * k, [x, y, z], .95), b = glow(g, lin('#fff2c8'), .55 * k, [x, y - .05, z], .9); const ph = R0() * 9;
      porTick.push(t => { const f = .85 + Math.sin(t * 11 + ph) * .08 + Math.sin(t * 23 + ph * 2) * .06; a.scale.setScalar(1.5 * k * f); a.material.opacity = .9 * f; b.scale.setScalar(.55 * k * (2 - f)) });
      fuentes.push({ x, y, z, k }); return a };

    if (estilo === 'salas') pisoSala(g, mp, W, Hh); else if (estilo === 'cripta' || estilo === 'templo') piso(g, mp, W, Hh, estilo === 'templo' ? mp.piedra || '#6a948c' : null);
    if (estilo !== 'gruta') amurallar(g); else { pisoCueva(g, mp, W, Hh); rocosear(g, mp) }
    const C = caras(obs, W, Hh);
    if (estilo === 'gruta') lianas(g, C, R0, mp);

    // sombras de contacto al pie de cada cara de muro
    for (const c of C) { const m = new T.Mesh(planoGeo, aoM); const ln = c.L; if (c.alongX) { m.scale.set(ln, 1, 2.6); m.position.set(c.o.x, .05, c.cz + c.nz * 1.3); m.rotation.y = c.nz > 0 ? 0 : Math.PI } else { m.scale.set(ln, 1, 2.6); m.rotation.y = c.nx > 0 ? Math.PI / 2 : -Math.PI / 2; m.position.set(c.cx + c.nx * 1.3, .05, c.o.z) } m.renderOrder = 1; g.add(m) }

    // antorchas de pared cada ~9 m, con estandarte o cadenas entre antorchas
    const soporteG = new T.CylinderGeometry(.07, .1, .9, 6).rotateX(Math.PI / 2 - .5), copaG = new T.CylinderGeometry(.22, .1, .3, 8), argollaG = new T.TorusGeometry(.12, .035, 6, 10);
    const eslabones = [], escombros = [], antoM = (mp.bronce ? bronce : metal).clone(); antoM.userData.done = 1; KIT.hueco(antoM);
    const estC = mp.estandarte || (estilo === 'templo' ? '#1f5a6a' : mp.nieve ? '#2a4a7a' : '#6a1a1e');
    const estM = new T.MeshStandardMaterial({ map: texEstandarte(estC), transparent: true, alphaTest: .4, side: T.DoubleSide, roughness: .95 }); estM.userData.done = 1; KIT.hueco(estM);
    const telaM = new T.MeshBasicMaterial({ map: texTela(), transparent: true, depthWrite: false, side: T.DoubleSide, opacity: .75 });
    for (const c of C) { const n = Math.max(1, Math.floor(c.L / 9)), paso = c.L / n, ry = Math.atan2(c.nx, c.nz);
      for (let i = 0; i < n; i++) { const t = -c.L / 2 + (i + .5) * paso, p = c.at(t); if (!p) continue; const [x, z] = p;
        if (estilo !== 'gruta') { const s = grp(g, [x + c.nx * .35, 3.1, z + c.nz * .35], [0, ry, 0]);
          const sp = new T.Mesh(soporteG, antoM); sp.position.set(0, -.15, -.1); s.add(sp); const cp = new T.Mesh(copaG, antoM); cp.position.set(0, .12, .25); s.add(cp);
          llama(x + c.nx * .6, 3.55, z + c.nz * .6, 1); charco(x + c.nx * 2.2, z + c.nz * 2.2, 9) }
        // entre antorchas: estandarte, cadenas o escombros
        const pm = c.at(t + paso / 2); if (!pm || i === n - 1) continue; const [mx, mz] = pm, q = R0();
        if (estilo !== 'gruta' && q < .45) { const b = new T.Mesh(new T.PlaneGeometry(1.6, 4), estM); b.position.set(mx + c.nx * .12, 4.2, mz + c.nz * .12); b.rotation.y = ry; b.castShadow = true; g.add(b); const ph = R0() * 6; porTick.push(t => { b.rotation.x = Math.sin(t * .9 + ph) * .03 }) }
        else if (estilo !== 'gruta' && q < .7) { for (const dx of [-.5, .5]) { const L = 5 + Math.floor(R0() * 6); for (let k = 0; k < L; k++) eslabones.push({ x: mx + (c.alongX ? dx : 0) + c.nx * .18, y: 6.2 - k * .2, z: mz + (c.alongX ? 0 : dx) + c.nz * .18, ry: k % 2 ? ry : ry + Math.PI / 2 }) } }
        if (q > .4) for (let k = 0; k < 5 + R0() * 6; k++) escombros.push({ x: mx + (R0() - .5) * 3 + c.nx * (.4 + R0() * 1.4), z: mz + (R0() - .5) * 3 + c.nz * (.4 + R0() * 1.4), s: .12 + R0() * R0() * .55 });
      }
      // telarañas en las esquinas de cada cara
      if (estilo === 'cripta') for (const sgn of [-1, 1]) { const p = c.at(sgn * (c.L / 2 - .6)); if (!p || R0() < .3) continue; const m = new T.Mesh(new T.PlaneGeometry(2.6, 2.6), telaM); m.position.set(p[0] + c.nx * .15, 5.6, p[1] + c.nz * .15); m.rotation.set(0, ry, sgn > 0 ? Math.PI / 2 : Math.PI); g.add(m) }
    }
    if (eslabones.length) { const im = new T.InstancedMesh(argollaG, metal, eslabones.length), M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), V = new T.Vector3(), S1 = new T.Vector3(1, 1, 1);
      eslabones.forEach((e, i) => { E.set(0, e.ry, 0); Q.setFromEuler(E); V.set(e.x, e.y, e.z); M.compose(V, Q, S1); im.setMatrixAt(i, M) }); im.castShadow = true; g.add(im) }
    // escombros: piedras sueltas al pie de los muros y algunas por el piso
    for (let i = 0; i < 70; i++) { const x = (R0() - .5) * (W - 8), z = (R0() - .5) * (Hh - 8); if (Math.abs(x) < 4) continue; escombros.push({ x, z, s: .1 + R0() * R0() * .35 }) }
    if (escombros.length) { const geo = new T.DodecahedronGeometry(1, 0), im = new T.InstancedMesh(geo, piedraM, escombros.length), M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), V = new T.Vector3(), S3 = new T.Vector3(), col = new T.Color();
      escombros.forEach((e, i) => { E.set(R0() * 3, R0() * 3, R0() * 3); Q.setFromEuler(E); V.set(e.x, e.s * .35, e.z); S3.set(e.s * (1 + R0() * .6), e.s * (.5 + R0() * .4), e.s * (1 + R0() * .5)); M.compose(V, Q, S3); im.setMatrixAt(i, M); im.setColorAt(i, col.setScalar(.75 + R0() * .4)) });
      im.castShadow = true; im.receiveShadow = true; g.add(im) }

    // alfombra procesional por el eje central (sólo donde no hay muros)
    if (estilo === 'cripta' || mp.alfombra) { const aM = new T.MeshStandardMaterial({ map: texAlfombra(mp.alfombra), roughness: 1 }); aM.color.setScalar(.75); aM.userData.done = 1; aM.map.repeat.set(1, 1);
      let z0 = null; const tramo = (za, zb) => { const L = za - zb; if (L < 6) return; const t = aM.map.clone(); t.needsUpdate = true; t.repeat.set(1, L / (mp.alfombraA ? mp.alfombraA * 3 : 9)); const m2 = aM.clone(); m2.map = t; const m = new T.Mesh(new T.PlaneGeometry(mp.alfombraA || 3, L), m2); m.rotation.x = -Math.PI / 2; m.position.set(0, .07, (za + zb) / 2); m.receiveShadow = true; g.add(m) };
      for (let z = Hh / 2 - 8; z > -Hh / 2 + 15.4; z -= 1) { const bloq = obs.some(o => o.hw != null && Math.abs(o.x) < o.hw + 1.7 && Math.abs(z - o.z) < o.hd + .5); if (!bloq && z0 == null) z0 = z; if ((bloq || z <= -Hh / 2 + 16.4) && z0 != null) { tramo(z0, z); z0 = null } } }

    // braseros: pares a lo largo del camino central y alrededor del jefe
    const braseroG = new T.LatheGeometry([[.12, -.42], [.4, -.36], [.62, -.12], [.7, .16], [.82, .2], [.84, .28], [.76, .32], [.68, .24], [.66, .1]].map(q => new T.Vector2(q[0], q[1])), 20), pataG = new T.CylinderGeometry(.06, .08, 1.1, 5);
    // carbones: trozos oscuros con la brasa asomando entre medio (no un disco de color plano)
    const brasaM = new T.MeshBasicMaterial({ color: fC.clone().multiplyScalar(1.5), map: canvasTex(128, 128, q => { q.fillStyle = '#fff'; q.fillRect(0, 0, 128, 128); let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 190; i++) { const x = r() * 128, y = r() * 128, w = 4 + r() * 5, v = Math.hypot(x - 64, y - 64) / 64; q.fillStyle = v < .45 ? ['#c8c8c8', '#9a9a9a', '#e8e8e8', '#747474'][i % 4] : ['#4a4644', '#6e6864', '#8c8682', '#34302e'][i % 4]; q.beginPath(); for (let k = 0; k < 6; k++) q.lineTo(x + Math.cos(k * 1.05 + i) * w * (.7 + r() * .4), y + Math.sin(k * 1.05 + i) * w * (.7 + r() * .4)); q.fill() } }) }); brasaM.userData.done = 1;
    const brasero = (x, z, k = 1) => { if (obs.some(o => o.hw != null ? Math.abs(x - o.x) < o.hw + 1 && Math.abs(z - o.z) < o.hd + 1 : Math.hypot(x - o.x, z - o.z) < o.r + 1)) return;
      if (estilo === 'gruta') { // en las cuevas, en vez de braseros: racimos de cristal que alumbran
        const cri = mp.luces ? (R0() < .5 ? '#c83a0a' : '#e0601a') : (R0() < .5 ? '#2a7ad8' : '#7a3ad8');
        for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + R0(), r = i ? .7 + R0() * .6 : 0; KIT.put(g, 'gruta', ['cristal1', 'cristal2', 'cristal3'][i % 3], x + Math.cos(a) * r, z + Math.sin(a) * r, R0() * 6, { s: (i ? .55 + R0() * .4 : 1.05) * k, cristal: cri }) }
        const gl = glow(g, lin(cri), 4 * k, [x, 1.4 * k, z], .35), ph = R0() * 6; porTick.push(t => { gl.material.opacity = .3 + Math.sin(t * 1.3 + ph) * .08 });
        fuentes.push({ x, y: 1.8 * k, z, k: 1.2 * k }); emitter(grp(g, [x, .3, z]), { n: 8, color: fuego, size: .1, area: 1.2, h: 3, sp: .5, sway: .15 }); charco(x, z, 11 * k, 1.3); obs.push({ x, z, r: 1.1 * k }); return }
      const b = grp(g, [x, 0, z]); b.scale.setScalar(k); const cu = new T.Mesh(braseroG, bronce); cu.position.y = 1.25; cu.castShadow = true; b.add(cu);
      const brasa = new T.Mesh(new T.CircleGeometry(.68, 12).rotateX(-Math.PI / 2), brasaM); brasa.position.y = 1.42; b.add(brasa);
      for (let i = 0; i < 3; i++) { const p = new T.Mesh(pataG, bronce); const a = i / 3 * TAU; p.position.set(Math.cos(a) * .4, .5, Math.sin(a) * .4); p.rotation.set(Math.sin(a) * .3, 0, -Math.cos(a) * .3); b.add(p) }
      llama(x, 1.9 * k, z, 1.6 * k); emitter(grp(g, [x, 1.5 * k, z]), { n: 10, color: fuego, size: .12, area: .4, h: 2.4, sp: 1.2, sway: .1 }); charco(x, z, 12 * k, 1.2); obs.push({ x, z, r: .8 * k }) };
    for (let z = Hh / 2 - 16; z > -Hh / 2 + 24; z -= 18) for (const sx of [-1, 1]) brasero(sx * 6.5, z);

    // altar del jefe: tarima escalonada, círculo de runas y dos braseros grandes
    const bz = -Hh / 2 + 17;
    if (estilo !== 'gruta') { const tar = new T.Group(); g.add(tar); const losa = mamposteria(Object.assign(new T.MeshStandardMaterial({ color: lin(estilo === 'templo' ? mp.piedra || '#86b4ac' : mp.piedra || '#7a7068'), roughness: .85 }), { userData: { done: 1, lin: 1 } })), filo = new T.MeshStandardMaterial({ color: lin('#c89a4a'), roughness: .35, metalness: .85 }); filo.userData.done = 1; filo.userData.lin = 1; filo.envMap = envMap();
      for (let i = 0; i < 3; i++) { const r = 7.2 - i * 1.3, m = new T.Mesh(new T.CylinderGeometry(r, r + .12, .32, 48), losa), f = new T.Mesh(new T.TorusGeometry(r - .03, .05, 6, 64), filo); m.position.set(0, .16 + i * .32, -Hh / 2 + 8.4); f.rotation.x = Math.PI / 2; f.position.set(0, .32 + i * .32, -Hh / 2 + 8.4); m.receiveShadow = m.castShadow = true; tar.add(m, f) } obs.push({ x: 0, z: -Hh / 2 + 8.4, r: 6.9 }) }
    const ru = runePlane(13, mp.runa ? lin(mp.runa) : estilo === 'templo' ? lin('#5ad8c8') : lin(mp.luz === '#7fd8ff' ? '#7fd8ff' : '#ff5a3a'), .55); ru.position.set(0, .09, bz + 8); g.add(ru); porTick.push(t => { ru.rotation.z = t * .15; ru.material.opacity = .4 + Math.sin(t * 1.6) * .12 });
    brasero(-10, bz + 2, 1.35); brasero(10, bz + 2, 1.35);

    // luces reales: unas pocas, siguen a los fuegos más cercanos al héroe
    const N = 5, luces = []; for (let i = 0; i < N; i++) { const l = new T.PointLight(fC, 0, 15, 2); g.add(l); luces.push(l) }
    let cada = 0; porTick.push((t, dt) => {
      if ((cada -= dt || .016) <= 0 && G.me) { cada = .25; const px = G.me.x, pz = G.me.z; fuentes.sort((a, b) => Math.hypot(a.x - px, a.z - pz) - Math.hypot(b.x - px, b.z - pz));
        luces.forEach((l, i) => { const f = fuentes[i]; if (f) { l.position.set(f.x, f.y + .2, f.z); l.userData.k = f.k } else l.userData.k = 0 }) }
      luces.forEach((l, i) => { l.intensity = (l.userData.k || 0) * (1.7 + Math.sin(t * 9 + i * 2) * .2 + Math.sin(t * 17 + i) * .15) });
    });
    // pilares, columnas y arcos que se interponen entre la cámara y el héroe se vuelven translúcidos
    const altos = []; g.traverse(o => { if (o.parent === g && /pilar|columna|arco|estalag/.test(o.name || '')) altos.push({ o, x: o.position.x, z: o.position.z, k: 1, mats: null }) });
    porTick.push((t, dt) => { if (!G.me || typeof cam === 'undefined') return; const ax = cam.position.x, az = cam.position.z, bx = G.me.x, bz = G.me.z, dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1;
      for (const a of altos) { const u = ((a.x - ax) * dx + (a.z - az) * dz) / L2, cx = ax + dx * u - a.x, cz = az + dz * u - a.z; const tapa = u > .05 && u < .97 && cx * cx + cz * cz < 3.2;
        const obj = tapa ? .28 : 1; if (Math.abs(a.k - obj) < .01) continue; a.k += (obj - a.k) * Math.min(1, (dt || .016) * 8);
        if (!a.mats) { a.mats = []; a.o.traverse(n => { if (n.isMesh) { const cl = m => { const c = m.clone(); c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; c.userData = Object.assign({}, m.userData); return c }; n.material = Array.isArray(n.material) ? n.material.map(cl) : cl(n.material); (Array.isArray(n.material) ? n.material : [n.material]).forEach(m => a.mats.push(m)) } }) }
        for (const m of a.mats) { m.transparent = a.k < .99; m.opacity = a.k; m.depthWrite = a.k > .9 } } });
    ticks.push((t, dt) => { for (const f of porTick) f(t, dt) });
    return { fuentes };
  }
  return { vestir, texLosas, roca: rocaDe };
})();
