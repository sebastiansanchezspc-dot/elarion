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

  // losas irregulares grandes, biseladas, con juntas oscuras, grietas y polvo en las juntas
  function texLosas(col) {
    return ctex('losas' + col, 1024, 1024, (g, w, h) => {
      let sd = 7; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
      const base = new T.Color(col);
      g.fillStyle = '#' + base.clone().multiplyScalar(.42).getHexString(); g.fillRect(0, 0, w, h);
      const rows = []; let y = 0; while (y < h) { const rh = 90 + r() * 80; rows.push([y, Math.min(rh, h - y)]); y += rh } if (rows.length > 1 && rows[rows.length - 1][1] < 60) { const l = rows.pop(); rows[rows.length - 1][1] += l[1] }
      for (const [y0, rh] of rows) { let x = -r() * 120; while (x < w) { const bw = 110 + r() * 150; const c = base.clone(); c.offsetHSL((r() - .5) * .025, (r() - .5) * .06, (r() - .5) * .12);
          const draw = ox => { const x0 = x + ox + 4, yy = y0 + 4, ww = bw - 8, hh = rh - 8, rr = 10;
            g.fillStyle = '#' + c.getHexString(); g.beginPath(); g.roundRect ? g.roundRect(x0, yy, ww, hh, rr) : g.rect(x0, yy, ww, hh); g.fill();
            const gr = g.createLinearGradient(x0, yy, x0 + ww * .3, yy + hh); gr.addColorStop(0, 'rgba(255,255,255,.10)'); gr.addColorStop(.5, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(0,0,0,.16)'); g.fillStyle = gr; g.fill();
            g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x0 + rr, yy + 2); g.lineTo(x0 + ww - rr, yy + 2); g.stroke();
            g.strokeStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.moveTo(x0 + rr, yy + hh - 2); g.lineTo(x0 + ww - rr, yy + hh - 2); g.stroke();
            for (let i = 0; i < 18; i++) { const px = x0 + r() * ww, py = yy + r() * hh, s = 6 + r() * 26; const gg = g.createRadialGradient(px, py, 0, px, py, s); const v = r() < .5 ? '0,0,0' : '255,255,255'; gg.addColorStop(0, `rgba(${v},${.04 + r() * .05})`); gg.addColorStop(1, `rgba(${v},0)`); g.fillStyle = gg; g.fillRect(px - s, py - s, s * 2, s * 2) }
            if (r() < .35) { let px = x0 + r() * ww, py = yy + r() * hh, a = r() * 6.28; g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(px, py); for (let k = 0; k < 6; k++) { a += (r() - .5) * 1.3; px += Math.cos(a) * 12; py += Math.sin(a) * 12; g.lineTo(px, py) } g.stroke() } };
          draw(0); if (x + bw > w) draw(-w); x += bw } }
      g.filter = 'blur(.6px)'; g.drawImage(g.canvas, 0, 0); g.filter = 'none';
    });
  }
  // alfombra procesional: roja gastada con borde dorado y motivo central
  const texAlfombra = () => ctex('alfombra', 128, 512, (g, w, h) => {
    g.fillStyle = '#4a1014'; g.fillRect(0, 0, w, h);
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
  const texAO = () => ctex('ao', 64, 64, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(0,0,0,.75)'); gr.addColorStop(.45, 'rgba(0,0,0,.25)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h) });

  function piso(g, mp, W, Hh) {
    const t = texLosas(mp.piedra || '#7a7068').clone(); t.needsUpdate = true; t.repeat.set(W / 11, Hh / 11);
    const m = new T.MeshStandardMaterial({ map: t, roughness: .82, metalness: 0 }); m.color.setScalar(.62); m.userData.done = 1; m.userData.lin = 1;
    if (typeof detail === 'function') detail(m, .35, .16);
    const fl = new T.Mesh(new T.PlaneGeometry(W, Hh), m); fl.rotation.x = -Math.PI / 2; fl.position.y = .03; fl.receiveShadow = true; fl.name = 'piso_maz'; g.add(fl); return fl;
  }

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
    const metal = new T.MeshStandardMaterial({ color: lin('#2a2624'), roughness: .5, metalness: .8 }); metal.userData.done = 1; metal.userData.lin = 1;
    const piedraM = new T.MeshStandardMaterial({ color: lin(mp.piedra || '#6e665e'), roughness: .9, flatShading: true }); piedraM.userData.done = 1; piedraM.userData.lin = 1;
    const charcoM = new T.MeshBasicMaterial({ map: texCharco(), color: fC.clone().multiplyScalar(.26), transparent: true, blending: T.AdditiveBlending, depthWrite: false });
    const aoM = new T.MeshBasicMaterial({ map: texAO(), transparent: true, depthWrite: false, opacity: .85 });
    const planoGeo = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    const charco = (x, z, s, k = 1) => { const m = new T.Mesh(planoGeo, k === 1 ? charcoM : charcoM.clone()); if (k !== 1) m.material.color.multiplyScalar(k); m.scale.set(s, 1, s); m.position.set(x, .06, z); m.renderOrder = 2; g.add(m); return m };
    const llama = (x, y, z, k = 1) => { const a = glow(g, fC, 1.5 * k, [x, y, z], .95), b = glow(g, lin('#fff2c8'), .55 * k, [x, y - .05, z], .9); const ph = R0() * 9;
      porTick.push(t => { const f = .85 + Math.sin(t * 11 + ph) * .08 + Math.sin(t * 23 + ph * 2) * .06; a.scale.setScalar(1.5 * k * f); a.material.opacity = .9 * f; b.scale.setScalar(.55 * k * (2 - f)) });
      fuentes.push({ x, y, z, k }); return a };

    if (estilo === 'cripta') piso(g, mp, W, Hh);
    const C = caras(obs, W, Hh);

    // sombras de contacto al pie de cada cara de muro
    for (const c of C) { const m = new T.Mesh(planoGeo, aoM); const ln = c.L; if (c.alongX) { m.scale.set(ln, 1, 2.6); m.position.set(c.o.x, .05, c.cz + c.nz * 1.3); m.rotation.y = c.nz > 0 ? 0 : Math.PI } else { m.scale.set(ln, 1, 2.6); m.rotation.y = c.nx > 0 ? -Math.PI / 2 : Math.PI / 2; m.position.set(c.cx + c.nx * 1.3, .05, c.o.z) } m.renderOrder = 1; g.add(m) }

    // antorchas de pared cada ~9 m, con estandarte o cadenas entre antorchas
    const soporteG = new T.CylinderGeometry(.07, .1, .9, 6).rotateX(Math.PI / 2 - .5), copaG = new T.CylinderGeometry(.22, .1, .3, 8), argollaG = new T.TorusGeometry(.12, .035, 6, 10);
    const eslabones = [], escombros = [];
    const estC = mp.estandarte || (estilo === 'templo' ? '#1f5a6a' : mp.nieve ? '#2a4a7a' : '#6a1a1e');
    const estM = new T.MeshStandardMaterial({ map: texEstandarte(estC), transparent: true, alphaTest: .4, side: T.DoubleSide, roughness: .95 }); estM.userData.done = 1;
    const telaM = new T.MeshBasicMaterial({ map: texTela(), transparent: true, depthWrite: false, side: T.DoubleSide, opacity: .75 });
    for (const c of C) { const n = Math.max(1, Math.floor(c.L / 9)), paso = c.L / n, ry = Math.atan2(c.nx, c.nz);
      for (let i = 0; i < n; i++) { const t = -c.L / 2 + (i + .5) * paso, p = c.at(t); if (!p) continue; const [x, z] = p;
        if (estilo !== 'gruta') { const s = grp(g, [x + c.nx * .35, 3.1, z + c.nz * .35], [0, ry, 0]);
          const sp = new T.Mesh(soporteG, metal); sp.position.set(0, -.15, -.1); s.add(sp); const cp = new T.Mesh(copaG, metal); cp.position.set(0, .12, .25); s.add(cp);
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
    if (estilo === 'cripta') { const aM = new T.MeshStandardMaterial({ map: texAlfombra(), roughness: 1 }); aM.color.setScalar(.75); aM.userData.done = 1; aM.map.repeat.set(1, 1);
      let z0 = null; const tramo = (za, zb) => { const L = za - zb; if (L < 6) return; const t = aM.map.clone(); t.needsUpdate = true; t.repeat.set(1, L / 9); const m2 = aM.clone(); m2.map = t; const m = new T.Mesh(new T.PlaneGeometry(3, L), m2); m.rotation.x = -Math.PI / 2; m.position.set(0, .07, (za + zb) / 2); m.receiveShadow = true; g.add(m) };
      for (let z = Hh / 2 - 8; z > -Hh / 2 + 14; z -= 1) { const bloq = obs.some(o => o.hw != null && Math.abs(o.x) < o.hw + 1.7 && Math.abs(z - o.z) < o.hd + .5); if (!bloq && z0 == null) z0 = z; if ((bloq || z <= -Hh / 2 + 15) && z0 != null) { tramo(z0, z); z0 = null } } }

    // braseros: pares a lo largo del camino central y alrededor del jefe
    const braseroG = new T.CylinderGeometry(.75, .45, .55, 10, 1, true), pataG = new T.CylinderGeometry(.06, .08, 1.1, 5);
    const brasero = (x, z, k = 1) => { if (obs.some(o => o.hw != null ? Math.abs(x - o.x) < o.hw + 1 && Math.abs(z - o.z) < o.hd + 1 : Math.hypot(x - o.x, z - o.z) < o.r + 1)) return;
      if (estilo === 'gruta') { // en las cuevas, en vez de braseros: racimos de cristal que alumbran
        const cri = mp.luces ? (R0() < .5 ? '#c83a0a' : '#e0601a') : (R0() < .5 ? '#2a7ad8' : '#7a3ad8');
        for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + R0(), r = i ? .7 + R0() * .6 : 0; KIT.put(g, 'gruta', ['cristal1', 'cristal2', 'cristal3'][i % 3], x + Math.cos(a) * r, z + Math.sin(a) * r, R0() * 6, { s: (i ? .55 + R0() * .4 : 1.05) * k, cristal: cri }) }
        const gl = glow(g, lin(cri), 4 * k, [x, 1.4 * k, z], .35), ph = R0() * 6; porTick.push(t => { gl.material.opacity = .3 + Math.sin(t * 1.3 + ph) * .08 });
        fuentes.push({ x, y: 1.8 * k, z, k: 1.2 * k }); emitter(grp(g, [x, .3, z]), { n: 8, color: fuego, size: .1, area: 1.2, h: 3, sp: .5, sway: .15 }); charco(x, z, 11 * k, 1.3); obs.push({ x, z, r: 1.1 * k }); return }
      const b = grp(g, [x, 0, z]); b.scale.setScalar(k); const cu = new T.Mesh(braseroG, metal); cu.position.y = 1.25; cu.castShadow = true; b.add(cu);
      const brasa = new T.Mesh(new T.CircleGeometry(.68, 12).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: fC.clone().multiplyScalar(1.6) })); brasa.position.y = 1.42; b.add(brasa);
      for (let i = 0; i < 3; i++) { const p = new T.Mesh(pataG, metal); const a = i / 3 * TAU; p.position.set(Math.cos(a) * .4, .5, Math.sin(a) * .4); p.rotation.set(Math.sin(a) * .3, 0, -Math.cos(a) * .3); b.add(p) }
      llama(x, 1.9 * k, z, 1.6 * k); emitter(grp(g, [x, 1.5 * k, z]), { n: 10, color: fuego, size: .12, area: .4, h: 2.4, sp: 1.2, sway: .1 }); charco(x, z, 12 * k, 1.2); obs.push({ x, z, r: .8 * k }) };
    for (let z = Hh / 2 - 16; z > -Hh / 2 + 24; z -= 18) for (const sx of [-1, 1]) brasero(sx * 6.5, z);

    // altar del jefe: tarima escalonada, círculo de runas y dos braseros grandes
    const bz = -Hh / 2 + 17; const tar = new T.Group(); g.add(tar);
    for (let i = 0; i < 3; i++) { const m = new T.Mesh(new T.BoxGeometry(18 - i * 4, .35, 9 - i * 2), piedraM); m.position.set(0, .17 + i * .35, bz - 3 + i * .5); m.receiveShadow = m.castShadow = true; tar.add(m) }
    const ru = runePlane(13, estilo === 'templo' ? lin('#5ad8c8') : lin(mp.luz === '#7fd8ff' ? '#7fd8ff' : '#ff5a3a'), .55); ru.position.set(0, .09, bz + 8); g.add(ru); porTick.push(t => { ru.rotation.z = t * .15; ru.material.opacity = .4 + Math.sin(t * 1.6) * .12 });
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
        if (!a.mats) { a.mats = []; a.o.traverse(n => { if (n.isMesh) { n.material = Array.isArray(n.material) ? n.material.map(m => m.clone()) : n.material.clone(); (Array.isArray(n.material) ? n.material : [n.material]).forEach(m => a.mats.push(m)) } }) }
        for (const m of a.mats) { m.transparent = a.k < .99; m.opacity = a.k; m.depthWrite = a.k > .9 } } });
    ticks.push((t, dt) => { for (const f of porTick) f(t, dt) });
    return { fuentes };
  }
  return { vestir, texLosas };
})();
