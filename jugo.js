// jugo.js — sensación de combate y fluidez (se carga después de juego.js):
//  · golpe: congelado breve (hit-stop), sacudida de cámara, destello blanco del monstruo, aplastamiento elástico,
//    empuje hacia atrás, estallido de luz del color del elemento y el héroe avanza un paso con cada golpe.
//  · al morir un monstruo: cámara lenta corta y estallido grande.
//  · al recibir daño: borde rojo en pantalla y sacudida.
//  · cámara que sigue con suavidad (amortiguada), se inclina hacia el objetivo y acerca/aleja sin saltos.
const JUGO = (() => {
  const st = { hs: 0, slow: 0, shk: 0, ct: null, la: { x: 0, z: 0 }, zm: 1, flash: [], sq: [], kb: [], fx: [] };
  const WH = new T.Color(1, 1, 1);
  // velo rojo al recibir daño
  const veil = document.createElement('div');
  veil.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:4;opacity:0;transition:opacity .35s;background:radial-gradient(ellipse at center,rgba(255,0,0,0) 55%,rgba(220,20,40,.55) 100%)';
  document.body.appendChild(veil);

  // materiales propios por monstruo (para que el destello no pinte a todos los de su especie)
  function ownMats(m) {
    if (m._fm) return m._fm; const L = [];
    m.o.traverse(n => { if (!n.isMesh || !n.material || n.isSprite) return; const arr = Array.isArray(n.material) ? n.material : [n.material];
      const out = arr.map(mt => { if (!mt.emissive) return mt; const c = mt.clone(); c.onBeforeCompile = mt.onBeforeCompile; c.customProgramCacheKey = mt.customProgramCacheKey;
        L.push({ m: c, e0: mt.emissive.clone(), i0: mt.emissiveIntensity ?? 1 }); return c });
      n.material = Array.isArray(n.material) ? out : out[0] });
    return m._fm = L;
  }
  function spark(x, y, z, col, s, d) {
    if (typeof SPARK === 'undefined') return;
    const sp = new T.Sprite(new T.SpriteMaterial({ map: SPARK, color: new T.Color(col), transparent: true, blending: T.AdditiveBlending, depthWrite: false, depthTest: false, toneMapped: false }));
    sp.position.set(x, y, z); sp.material.rotation = Math.random() * 6.28; sp.scale.setScalar(.01); root.add(sp); st.fx.push({ o: sp, t: 0, d: d || .22, s: s || 2.4 });
    const gl = new T.Sprite(new T.SpriteMaterial({ map: GLOW, color: new T.Color(col), transparent: true, blending: T.AdditiveBlending, depthWrite: false, depthTest: false, toneMapped: false }));
    gl.position.set(x, y, z); gl.scale.setScalar(.01); root.add(gl); st.fx.push({ o: gl, t: 0, d: (d || .22) * 1.6, s: (s || 2.4) * 1.3 });
  }
  function golpe(m, crit, kill) {
    const me = G.me; if (!m) return;
    const boss = m.d && m.d.boss, col = (typeof ELEM_C !== 'undefined' && ELEM_C[me.elem] && me.elem !== 'neutro') ? ELEM_C[me.elem] : (crit ? '#ffcf5a' : '#ffffff');
    st.hs = Math.max(st.hs, kill ? .11 : crit ? .085 : .045);
    st.shk = Math.max(st.shk, kill ? .55 : crit ? .5 : .22);
    if (kill) { const cae = (st.cae = (st.cae || []).filter(t => G.t - t < 1.2)); cae.push(G.t); if (boss || m.d.rare || m.mvp || cae.length === 3) st.slow = .32 }   // cámara lenta sólo cuando cae alguien importante o tres seguidos
    for (const f of ownMats(m)) f.t = 0; if (!st.flash.includes(m)) st.flash.push(m); m._ft = 0;
    m._sq = 0; if (!st.sq.includes(m)) st.sq.push(m);
    const dx = m.x - me.x, dz = m.z - me.z, d = Math.hypot(dx, dz) || 1, p = (crit ? .5 : .24) * (boss ? .25 : 1) * (kill ? 1.6 : 1);
    if (!m.fix) { m._kb = { x: dx / d * p, z: dz / d * p, t: 0 }; if (!st.kb.includes(m)) st.kb.push(m) }
    const H = m.H || 1.2, y = G.W.H(m.x, m.z) + H * .55;
    spark(m.x - dx / d * .35, y, m.z - dz / d * .35, col, (crit ? 3.4 : 2.2) * Math.max(.8, Math.min(1.6, H / 1.3)), crit ? .28 : .2);
    if (typeof fxBurst === 'function') { const fp = new T.Group(); fp.position.set(m.x, G.W.H(m.x, m.z), m.z); root.add(fp);
      fxBurst(fp, col, { pos: [0, H * .55, 0], n: kill ? 26 : crit ? 18 : 9, sp: kill ? 4 : 3, up: 1.4, size: .06 }); if (typeof fx === 'function') fx(root, fp, 1.2, () => {}) }
    if (d > 1.4 && !me.dead) { const s = Math.min(.14, d - 1.3); const [nx, nz] = collide(me.x + dx / d * s, me.z + dz / d * s, .45); me.x = nx; me.z = nz }
  }
  function herido(dmg) {
    st.shk = Math.max(st.shk, .26); veil.style.transition = 'none'; veil.style.opacity = Math.min(1, .45 + dmg / Math.max(1, stats().hp) * 4);
    requestAnimationFrame(() => { veil.style.transition = 'opacity .45s'; veil.style.opacity = 0 });
  }
  // escala del tiempo del juego (hit-stop y cámara lenta)
  function escala(dt) {
    if (st.hs > 0) { st.hs -= dt; return dt * .04 }
    if (st.slow > 0) { st.slow -= dt; return dt * .35 }
    return dt;
  }
  function tick(dt, rdt) {
    for (let i = st.flash.length - 1; i >= 0; i--) { const m = st.flash[i]; m._ft += rdt; const f = Math.max(0, 1 - m._ft / .14);
      for (const o of m._fm) { o.m.emissive.copy(o.e0).lerp(WH, f); o.m.emissiveIntensity = o.i0 + (1.4 - o.i0) * f }
      if (f <= 0) st.flash.splice(i, 1) }
    for (let i = st.sq.length - 1; i >= 0; i--) { const m = st.sq[i], P = m.piv; m._sq += rdt; const k = m._sq / .32;
      if (!P || k >= 1) { if (P) P.scale.setScalar(1); st.sq.splice(i, 1); continue }
      const a = Math.sin(k * Math.PI * 2.2) * (1 - k) * .2; P.scale.set(1 + a * .6, 1 - a, 1 + a * .6) }
    for (let i = st.kb.length - 1; i >= 0; i--) { const m = st.kb[i], K = m._kb; K.t += dt; const step = Math.max(0, 1 - K.t / .16) * dt / .08;
      if (K.t > .16 || m.dead && m.deadT > .3) { st.kb.splice(i, 1); continue } const [nx, nz] = collide(m.x + K.x * step, m.z + K.z * step, .5); m.x = nx; m.z = nz; placeEnt(m) }
    for (let i = st.fx.length - 1; i >= 0; i--) { const f = st.fx[i]; f.t += rdt; const k = f.t / f.d;
      if (k >= 1) { root.remove(f.o); f.o.material.dispose(); st.fx.splice(i, 1); continue }
      f.o.scale.setScalar(f.s * (1 - Math.pow(1 - k, 3))); f.o.material.opacity = 1 - k * k }
  }
  // cámara amortiguada con sacudida
  const _cd = new T.Vector3(), _co = new T.Vector3(), _rc = new T.Raycaster(), _hits = [];
  function camara(me, dt) {
    const tgY = me.o.position.y + 1.35;
    if (!st.ct || Math.hypot(st.ct.x - me.x, st.ct.z - me.z) > 10) { st.ct = new T.Vector3(me.x, tgY, me.z); st.zm = G.zoom }
    const k = 1 - Math.exp(-dt * 10), ky = 1 - Math.exp(-dt * 5);
    st.ct.x += (me.x - st.ct.x) * k; st.ct.z += (me.z - st.ct.z) * k; st.ct.y += (tgY - st.ct.y) * ky;
    let ox = 0, oz = 0; const t = G.tgt; if (t && !t.dead) { const dx = t.x - me.x, dz = t.z - me.z, d = Math.hypot(dx, dz); if (d < 12) { ox = dx * .2; oz = dz * .2 } }
    const M_ = G.mira; if (M_) { if (G.t > M_.fin || M_.m.dead) G.mira = null; else { ox = (M_.m.x - me.x) * .7; oz = (M_.m.z - me.z) * .7 } }   // entrada de un jefe: la cámara lo presenta
    const kl = 1 - Math.exp(-dt * (G.mira ? 5 : 2.5)); st.la.x += (ox - st.la.x) * kl; st.la.z += (oz - st.la.z) * kl;
    st.zm += (G.zoom - st.zm) * (1 - Math.exp(-dt * 8));
    // cámara como Ragnarok: The New World — alta (≈38°) y lejana: el mundo se ve grande y el héroe chico; al acercar baja hacia el horizonte
    const pitch = Math.max(.3, Math.min(1.0, .66 + (st.zm - 1) * .42)), cx = st.ct.x + st.la.x, cz = st.ct.z + st.la.z; let D = 20 * st.zm;
    // choque de cámara: si una roca grande o una casa queda entre la cámara y el personaje, la cámara se acerca (nunca la atraviesa)
    const dir = _cd.set(Math.sin(G.yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(G.yaw) * Math.cos(pitch));
    if (!G.camCol || !G.camCol.length) st.lim = 1e9;
    if (G.camCol && G.camCol.length && (st.cf = (st.cf || 0) - dt) <= 0) { st.cf = .12; _co.set(cx, st.ct.y + .6, cz); _rc.set(_co, dir); _rc.far = D; let lim = D;
      for (const e of G.camCol) { const vx = e.c.x - _co.x, vy = e.c.y - _co.y, vz = e.c.z - _co.z, s = Math.max(0, Math.min(D, vx * dir.x + vy * dir.y + vz * dir.z)), a = vx - dir.x * s, b = vy - dir.y * s, c = vz - dir.z * s;
        if (a * a + b * b + c * c > e.r * e.r) continue; _hits.length = 0; _rc.intersectObject(e.o, false, _hits); if (_hits.length && _hits[0].distance < lim) lim = _hits[0].distance }
      st.lim = lim < D ? Math.max(3.4, lim - .6) : 1e9 }
    st.dl = Math.min(st.dl == null ? D : st.dl + dt * 6, st.lim || 1e9, D); if ((st.lim || 1e9) < st.dl) st.dl = st.lim; D = Math.min(D, st.dl);
    let py = st.ct.y + Math.sin(pitch) * D; const px = cx + dir.x * D, pz = cz + dir.z * D; if (G.W && G.W.H) py = Math.max(py, G.W.H(px, pz) + .7);
    cam.position.set(px, py, pz);
    st.shk = Math.max(0, st.shk - dt * 2.2); const a = st.shk * st.shk * .38, tt = performance.now() / 1000;
    const sx = (Math.sin(tt * 57) + Math.sin(tt * 91) * .5) * a, sy = (Math.sin(tt * 73 + 1) + Math.sin(tt * 113) * .5) * a;
    cam.lookAt(cx, st.ct.y + 1.6 * Math.min(1, D / 12), cz); cam.translateX(sx); cam.translateY(sy); if (typeof LATERAL !== 'undefined') LATERAL.camara(dt);
  }
  return { golpe, herido, escala, tick, camara, st };
})();

// ---- enganches sobre las funciones del juego ----
(() => {
  let lastCls = '';
  const _ft = floatTxt; floatTxt = function (x, y, z, t, c) { lastCls = c || ''; return _ft.apply(this, arguments) };
  const _dm = dmgMob; dmgMob = function (m, pct, crit) {
    if (!m || m.dead) return _dm.apply(this, arguments); lastCls = ''; const r = _dm.apply(this, arguments);
    JUGO.golpe(m, /crit/.test(lastCls), m.dead); return r };
  const _hm = hurtMe; hurtMe = function (dmg, from) { const h0 = G.me.hp; const r = _hm.apply(this, arguments); if (G.me.hp < h0) JUGO.herido(h0 - G.me.hp); return r };
})();
