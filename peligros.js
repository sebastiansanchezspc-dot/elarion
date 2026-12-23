// peligros.js — los jefes pelean con ataques que se leen: cada uno pinta su forma en el suelo y sólo daña donde está pintada.
// Dibujo y daño salen de la misma cuenta (mide), así que nunca pega fuera de lo que se ve. Cada jefe tiene su lista de ataques,
// una segunda fase al 50 %, presión a distancia y una barra de quiebre.
const PELIGRO = (() => {
  const FO = ['circulo', 'anillo', 'cono', 'linea', 'cruz'], MAX = GFX.movil ? 9 : 14, L = []; let mapa = '';
  // positivo adentro, en metros hasta el borde. (f, s): adelante y al costado de la forma
  function mide(P, x, z) {
    const dx = x - P.x, dz = z - P.z, sn = Math.sin(P.ang), cs = Math.cos(P.ang), f = dx * sn + dz * cs, s = dx * cs - dz * sn, d = Math.hypot(dx, dz);
    if (P.forma === 'circulo') return P.r - d; if (P.forma === 'anillo') return Math.min(P.r - d, d - P.r2);
    if (P.forma === 'cono') return Math.min(P.r - d, (P.ab - Math.abs(Math.atan2(s, f))) * d);
    if (P.forma === 'linea') return Math.min(P.w - Math.abs(s), f, P.r - f);
    return Math.max(Math.min(P.w - Math.abs(s), P.r - Math.abs(f)), Math.min(P.w - Math.abs(f), P.r - Math.abs(s)));
  }
  const dentro = (P, x, z) => mide(P, x, z) > 0;
  const VS = 'varying vec2 vP; uniform vec2 uC; void main(){ vP = position.xz - uC; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
  const FS = `varying vec2 vP; uniform float uF, uA, uR, uR2, uW, uH, uQ, uO, uT; uniform vec3 uCol;
    void main(){ float sn = sin(uA), cs = cos(uA), f = vP.x * sn + vP.y * cs, s = vP.x * cs - vP.y * sn, d = length(vP), e, q;
      if (uF < .5) { e = uR - d; q = d / uR; }
      else if (uF < 1.5) { e = min(uR - d, d - uR2); q = (d - uR2) / (uR - uR2); }
      else if (uF < 2.5) { e = min(uR - d, (uH - abs(atan(s, f))) * d); q = d / uR; }
      else if (uF < 3.5) { e = min(uW - abs(s), min(f, uR - f)); q = f / uR; }
      else { e = max(min(uW - abs(s), uR - abs(f)), min(uW - abs(f), uR - abs(s))); q = max(abs(f), abs(s)) / uR; }
      if (e < 0.) discard;
      float borde = 1. - smoothstep(.07, .17, e), halo = exp(-e * 1.6) * .34, lleno = step(q, uQ), frente = exp(-abs(q - uQ) * 26.) * .5 * step(q, uQ);
      float a = max(borde * .95, .13 + halo + lleno * .24 + frente);
      gl_FragColor = vec4(mix(uCol, vec3(1., .9, .72), borde * .45 + frente * .8), a * uO); }`;
  const geo = {}; function suelo(P) {   // malla fija pegada al terreno: se calcula una vez y después sólo cambian los números del dibujo
    const R = P.r + .3, n = Math.min(26, Math.max(10, Math.ceil(R * 1.6))), g = new T.PlaneGeometry(R * 2, R * 2, n, n); g.rotateX(-Math.PI / 2); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) + P.x, z = p.getZ(i) + P.z; p.setXYZ(i, x, G.W.H(x, z) + .1, z) } g.deleteAttribute('normal'); g.deleteAttribute('uv'); return g }
  function pon(o) {
    if (L.length >= MAX) return null; const P = Object.assign({ forma: 'circulo', x: 0, z: 0, ang: 0, r: 3, r2: 0, w: 1.5, ab: .61, t: 1.1, mul: 1, e: 0, gira: 0, vivo: 0, c: '#ff3b2f' }, o);
    P.m = new T.Mesh(suelo(P), new T.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uC: { value: new T.Vector2(P.x, P.z) }, uF: { value: FO.indexOf(P.forma) }, uA: { value: P.ang }, uR: { value: P.r }, uR2: { value: P.r2 }, uW: { value: P.w }, uH: { value: P.ab }, uQ: { value: 0 }, uO: { value: 1 }, uCol: { value: new T.Color(P.c) } } }));
    P.m.renderOrder = 3; P.m.frustumCulled = false; root.add(P.m); mapa = G.map; L.push(P); return P }
  const quita = P => { root.remove(P.m); P.m.geometry.dispose(); P.m.material.dispose() }, limpia = de => { for (let i = L.length - 1; i >= 0; i--) if (!de || L[i].de === de) { quita(L[i]); L.splice(i, 1) } };
  const activos = () => L.filter(P => P.e < P.t + P.vivo);
  let pegaT = 0; function golpea(P) { const me = G.me; if (me.dead || G.t < pegaT || !dentro(P, me.x, me.z)) return; pegaT = G.t + .45; P.dio = 1; API.cae = P.de; try { hurtMe(P.de.d.atk * rnd(.92, 1.08) * P.mul, P.de) } finally { API.cae = null } }
  function tick(dt) {
    if (L.length && mapa !== G.map) limpia();
    for (let i = L.length - 1; i >= 0; i--) { const P = L[i], u = P.m.material.uniforms; P.e += dt; u.uQ.value = Math.min(1.02, P.e / P.t);
      if (P.e >= P.t) { if (!P.f) { P.f = 1; P.vT = 0; estalla(P); golpea(P) }
        if (P.vivo && P.e < P.t + P.vivo) { if (P.gira) { P.ang += P.gira * dt; u.uA.value = P.ang } P.vT += dt; if (P.vT >= (P.gira ? .06 : .5)) { P.vT = 0; if (!P.gira || !P.dio) golpea(P) } u.uO.value = .85 + Math.sin(G.t * 16) * .15 }
        else { const f = 1 - (P.e - P.t - P.vivo) / .22; u.uO.value = f; if (f <= 0) { quita(P); L.splice(i, 1) } } } }
  }
  // el golpe se ve donde cae: chispas repartidas en la forma
  function estalla(P) { const N = GFX.movil ? 3 : 6, g = new T.Group(); root.add(g); for (let i = 0, k = 0; k < N && i < 40; i++) { const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * P.r, x = P.x + Math.sin(a) * d, z = P.z + Math.cos(a) * d; if (!dentro(P, x, z)) continue; k++; fxBurst(g, P.ch || '#ffb27a', { pos: [x, G.W.H(x, z) + .1, z], n: GFX.movil ? 5 : 9, up: 2, sp: 2.2, size: .07 }) } fx(root, g, 1.1, () => { }) }
  // punto seguro más cercano: lo usan el Auto y la duración del aviso
  const segura = (x, z, A, mar = .35) => A.every(P => mide(P, x, z) < -mar && !(P.gira && Math.hypot(x - P.x, z - P.z) < P.r));
  function salida(x, z, A) { if (segura(x, z, A, 0)) return { x, z, d: 0 }; for (let d = .75; d < 13; d += .75) for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, X = x + Math.sin(a) * d, Z = z + Math.cos(a) * d; if (segura(X, Z, A) && !blocked(X, Z, .45)) return { x: X, z: Z, d } } return null }
  const API = { pon, tick, limpia, activos, mide, dentro, salida, segura, L, cae: null }; return API;
})();

const JEFES = (() => {
  const P = PELIGRO.pon, me = () => G.me, hacia = m => Math.atan2(me().x - m.x, me().z - m.z), radio = m => m.rng + 3.3, col = m => (MATK[m.k] || {}).c || '#ffb27a';
  // cada ataque devuelve sus formas. luego(seg, f) agrega otra tanda
  const A = {
    pisoton: m => [{ x: m.x, z: m.z, r: radio(m) }],
    ondas: (m, luego) => { const r = radio(m), x = m.x, z = m.z; luego(.15, () => [{ forma: 'anillo', x, z, r2: r - .4, r: r + 5 }]); return [{ x, z, r }] },
    anillo: m => [{ forma: 'anillo', x: m.x, z: m.z, r2: m.rng + 1.5, r: 12 }],
    abanico: m => (m.f2 ? [-.9, -.45, 0, .45, .9] : [-.6, 0, .6]).map(a => ({ forma: 'linea', x: m.x, z: m.z, ang: hacia(m) + a, r: 15, w: 1.35 })),
    lluvia: m => Array.from({ length: m.f2 ? 7 : 5 }, (_, i) => { const a = i * 2.4 + Math.random(), d = i ? 2.8 + Math.random() * 4 : 0; return { x: me().x + Math.sin(a) * d, z: me().z + Math.cos(a) * d, r: 2.5, mas: i * .16 } }),
    cono: m => [{ forma: 'cono', x: m.x, z: m.z, ang: hacia(m), r: 11.5, ab: .61 }],
    cruz: (m, luego) => { const x = m.x, z = m.z, a = hacia(m); if (m.f2) luego(.1, () => [{ forma: 'cruz', x, z, ang: a + Math.PI / 4, r: 13, w: 1.5 }]); return [{ forma: 'cruz', x, z, ang: a, r: 13, w: 1.5 }] },
    cuartos: (m, luego) => { const x = m.x, z = m.z, a = hacia(m), q = k => [0, Math.PI].map(b => ({ forma: 'cono', x, z, ang: a + b + k, r: 13, ab: Math.PI / 4 })); luego(.2, () => q(Math.PI / 2)); return q(0) },
    marea: (m, luego) => { const a = hacia(m), libre = 1 + Math.floor(Math.random() * 3), sn = Math.sin(a), cs = Math.cos(a), tanda = l => [0, 1, 2, 3, 4].filter(i => i !== l).map(i => { const s = (i - 2) * 3.4; return { forma: 'linea', x: m.x - sn * 5 + cs * s, z: m.z - cs * 5 - sn * s, ang: a, r: 20, w: 1.62 } }); if (m.f2) luego(.25, () => tanda(libre === 2 ? 1 + 2 * Math.round(Math.random()) : 2)); return tanda(libre) },
    rayo: m => { const s = Math.random() < .5 ? 1 : -1; return [{ forma: 'linea', x: m.x, z: m.z, ang: hacia(m) - s * .9, r: 13, w: .95, vivo: 2.6, gira: s * 1.15, mul: .85 }] },
    brasas: m => [{ forma: 'cono', x: m.x, z: m.z, ang: hacia(m), r: 9.5, ab: .55 }, { x: me().x, z: me().z, r: 2.8, vivo: 4.5, mul: .42 }],
    salto: m => [{ x: me().x, z: me().z, r: 3.1, brinca: 1 }],
    lanza: m => [{ forma: 'linea', x: m.x, z: m.z, ang: hacia(m), r: Math.max(13, dist(m, me()) + 3), w: .95 }],
    marcas: (m, luego) => { const una = () => [{ x: me().x, z: me().z, r: 2.7 }]; luego(-.55, una); luego(-.1, una); if (m.f2) luego(.35, una); return una() },
    escolta: m => { llama(m); return [{ x: m.x, z: m.z, r: m.rng + 2 }] },
  };
  // cada jefe: ataques de la primera fase, de la segunda y la frase con que te recibe
  const J = {
    alfa: ['pisoton salto', 'salto ondas', 'Este bosque ya tiene dueño.'], zahrek: ['cruz pisoton', 'cruz rayo lanza', 'El sol no negocia.'], sapo_madre: ['lluvia salto', 'marcas lluvia escolta', 'Croac. Llegó la cena.'], yeti_rey: ['pisoton lanza', 'ondas lluvia salto', 'La montaña despertó conmigo.'],
    urgan: ['salto anillo', 'ondas salto escolta', 'Mis gigantes tienen hambre.'], matriarca_onix: ['marcas cono', 'abanico marcas salto', 'Nadie toca a mis crías.'], xilantha: ['cono lluvia', 'cuartos cono marcas', 'Mil flores, un solo veneno.'], aeryon: ['abanico cono', 'marea cono abanico', '¿Quién te enseñó a mirar el cielo?'],
    nehkara: ['lanza anillo', 'cruz lanza rayo', 'El vidrio también muerde.'], umbrok: ['anillo marcas', 'cuartos anillo marcas', 'Primero el sol. Después tú.'], bromgar: ['pisoton marea', 'ondas marea lluvia', 'Pisaste una isla. La isla se enojó.'], serafon: ['abanico salto', 'marea salto abanico', 'La corona no recibe visitas.'],
    varkh: ['abanico pisoton', 'abanico cruz escolta', 'Mi trono está hecho de los que entraron antes.'], lyra: ['lluvia cruz', 'escolta cruz lluvia', 'Vas a quedar precioso, quieto y transparente.'], thalass: ['ondas marea', 'marea ondas marcas', 'Escucha. El mar dice tu nombre.'], lyra_hielo: ['cuartos lanza', 'cuartos lluvia anillo', 'Aquí el invierno no termina.'],
    dragon: ['brasas cono', 'brasas marcas salto', 'Todo lo que ves fue ceniza primero.'], rey_ahogado: ['marea marcas', 'marea cuartos escolta', 'Ninguno de mis súbditos salió a flote.'], karduun: ['rayo pisoton', 'rayo ondas lanza', 'Orden recibida: que nadie pase.'], ormadre: ['marcas anillo', 'escolta marcas brasas', 'Todo vuelve a la raíz.'],
    azimar: ['lluvia rayo', 'rayo cruz lluvia', 'Sin ojos te vi venir hace años.'], amenkar: ['cruz lluvia', 'cruz cuartos escolta', 'Arrodíllate ante quien no puede verte.'], vaelor: ['cuartos cruz', 'cuartos rayo lanza', 'El eclipse ya empezó.'], osmund: ['ondas lanza', 'marea lluvia ondas', 'La marea negra también reza.'],
    elarion: ['abanico cuartos', 'marea rayo cruz', 'Este reino lleva mi nombre. ¿Qué lleva el tuyo?'], kharos: ['brasas cruz', 'brasas rayo cruz', 'Mírame de frente, si puedes.'], ninfea: ['lluvia anillo', 'escolta cuartos lluvia', 'Shhh. Están durmiendo.'], abuelo_farol: ['marcas brasas', 'marcas ondas escolta', 'Apaga la luz al salir. Si sales.'],
  };
  const COMUN = ['pisoton lanza', 'ondas lanza cono', '']; const firma = m => J[m.k] || J[(MOBGLB.VAR && MOBGLB.VAR[m.k] || {}).b] || COMUN;
  let T_ = [];   // tandas por venir
  function arma(m, Q, espera) {   // reparte duración: siempre alcanza para salir caminando
    const F = Q.map(q => Object.assign({ mul: 1 }, q)); if (!F.length) return 0; F.forEach(q => { q.ang = q.ang || 0; q.forma = q.forma || 'circulo'; q.r2 = q.r2 || 0; q.w = q.w || 1.5; q.ab = q.ab || .61 }); const s = PELIGRO.salida(me().x, me().z, F.concat(PELIGRO.activos())), min = m.d.lv < 20 ? 1.3 : 1.1, t = Math.max(min, Math.min(1.8, (s ? s.d : 8) / 6 + .5));
    const base = m.d.lv < 20 ? 2.2 : 3; for (const q of F) P(Object.assign(q, { de: m, t: t + (q.mas || 0) + (espera || 0), mul: q.mul * base, ch: col(m) })); return t }
  function ataca(m) {
    const f = firma(m), L = f[m.f2 ? 1 : 0].split(' '); let k = L[Math.floor(Math.random() * L.length)]; if (k === m.ult) k = L[(L.indexOf(k) + 1) % L.length]; if (k === 'escolta' && (m.llamo > G.t || vivosDe(m).length)) k = L.find(x => x !== 'escolta' && x !== m.ult) || L[0]; lanza(m, k); m.scd = m.f2 ? rnd(4, 5) : rnd(5, 7) }
  function lanza(m, k) { m.ult = k; const cola = [], Q = A[k](m, (s, f) => cola.push([s, f])), t = arma(m, Q); cola.forEach(([s, f]) => T_.push({ m, t: G.t + Math.max(.1, t + s), f }));
    const d = MATK[m.k] || { s: ['pound', 'quake', .55] }, gira = Q.some(q => q.gira) ? 2.4 : .3, dur = t + .4 + gira; m.act = { mv: d.s[0], ev: d.s[1], hit: t / dur, t: 0, dur, fired: false, s: 1, pel: 1 }; m.acd = 1.4; if (Q[0].brinca) { m.act.br = { x0: m.x, z0: m.z, x: me().x, z: me().z, t }; m.act.dur = t + .5; m.act.hit = t / m.act.dur } }
  // escoltas: tres guardias de esa misma zona; mientras vivan, el jefe recibe menos daño
  const vivosDe = m => (m.guard || []).filter(g => !g.dead);
  function llama(m) { m.llamo = G.t + 40; const O = ((MAPAS[G.map] || {}).mobs || []).map(q => q[0]).filter(k => MOBS[k] && !MOBS[k].boss && !MOBS[k].rare && MOBS[k].tier !== 'elite'), k = O[O.length - 1] || 'esque'; m.guard = []; for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + m.face, x = m.x + Math.sin(a) * 4.5, z = m.z + Math.cos(a) * 4.5, g = makeMob(k, blocked(x, z, .6) ? { x: m.x + 1, z: m.z + 1 } : { x, z }); if (!g) continue; const q = BAL.mob(m.d.lv, 'basico'); g.d = Object.assign({}, g.d, { hp: q.hp, atk: q.atk, xp: Math.round((g.d.xp || 0) / 3), g: [0, 0], drops: [], respawn: 1e9, eq: 0 }); g.hp = g.mhp = q.hp; g.aggro = true; g.tag._h = null; m.guard.push(g) } m.escT = G.t + 25; cartel('Rompe su escolta', m) }
  const cartel = (t, m) => { if (typeof EPICO !== 'undefined') EPICO.nombre(t, col(m)) };

  // ---------- quiebre ----------
  function quiebre(m, n) { if (!m || !m.d.boss || m.dead || m.roto > G.t || m.qbT > G.t) return; m.qb = Math.min(100, (m.qb || 0) + n); if (m.qb < 100) return;
    m.qb = 0; m.roto = m.stun = G.t + 4; m.qbT = G.t + 24; m.act = null; PELIGRO.limpia(m); T_ = T_.filter(x => x.m !== m); cartel('¡Quebrado! Pega con todo', m); if (typeof SONIDO !== 'undefined') SONIDO.toca('martillo'); if (m.anim) m.anim.play('hit', { once: true, fade: .1, dur: 1 }) }
  const dm = dmgMob; dmgMob = function (m, pct, crit) { if (!m || !m.d || !m.d.boss || m.dead) return dm.apply(this, arguments); const p = pct * (m.roto > G.t ? 1.3 : vivosDe(m).length && m.escT > G.t ? .4 : 1), r = dm.call(this, m, p, crit); quiebre(m, pct === 100 ? .9 : 4); return r };

  // ---------- lo que corre en cada cuadro para cada jefe ----------
  function entra(m) { m.vio = 1; const f = firma(m)[2]; if (typeof SONIDO !== 'undefined') SONIDO.toca('jefe'); cartel(m.d.n.split(',')[0], m); if (f) { m.bub = f; m.bubT = G.t + 5; log(m.d.n.split(',')[0] + ': «' + f + '»', 'ev') } G.mira = { m, fin: G.t + 1.7 }; m.acd = Math.max(m.acd, 1.7); m.scd = 4; if (m.anim) m.anim.play('skill', { once: true, fade: .15, dur: 1.6 }) }
  function tick(m, dt) {
    if (m.dead) { if (m.vio) { m.vio = 0; m.f2 = 0; m.qb = 0; m.ult = ''; PELIGRO.limpia(m); vivosDe(m).forEach(g => { g.dead = true; g.deadT = 9; g.o.visible = false }); T_ = T_.filter(x => x.m !== m) } return }
    if (!m.aggro) { if (m.hp < m.mhp) m.hp = Math.min(m.mhp, m.hp + m.mhp * .1 * dt); if (m.hp >= m.mhp) { m.f2 = 0; m.qb = 0 } m.lejos = 0; return }
    if (!m.vio) entra(m); if (m.stun > (m.stV || 0) + .3 && !(m.roto > G.t)) quiebre(m, 12); m.stV = m.stun || 0;
    const B = m.act && m.act.br; if (B) { const q = Math.max(0, Math.min(1, (m.act.t - B.t + .45) / .45)), e = q * q * (3 - 2 * q); if (q > 0) { m.x = B.x0 + (B.x - B.x0) * e; m.z = B.z0 + (B.z - B.z0) * e; m.inner.position.y = Math.sin(q * Math.PI) * m.H * .5 } if (q >= 1) m.inner.position.y = 0 }
    if (!m.f2 && m.hp < m.mhp * .5) { m.f2 = 1; m.scd = .6; cartel(m.d.n.split(',')[0] + ' se enfurece', m); if (typeof SONIDO !== 'undefined') SONIDO.toca('jefe'); mobFxAt(m, 'quake') }
    // si te quedas lejos, igual te alcanza
    const d = dist(m, me()); if (m.d.lv >= 20 && d > m.rng + .4 && !m.act && !(m.stun > G.t)) { m.lejos = (m.lejos || 0) + dt; if (m.lejos > 2.5 && !(m.presT > G.t)) { m.lejos = 0; m.presT = G.t + 6; lanza(m, d < 13 && Math.random() < .5 ? 'salto' : 'lanza') } } else m.lejos = 0;
  }
  function todo(dt) { for (const m of G.mobs) if (m.d.boss && !m.ar) tick(m, dt); for (let i = T_.length - 1; i >= 0; i--) { const x = T_[i]; if (x.m.dead || !x.m.aggro || !G.mobs.includes(x.m)) T_.splice(i, 1); else if (G.t >= x.t) { T_.splice(i, 1); arma(x.m, x.f()) } } PELIGRO.tick(dt) }
  // ---------- el Auto se aparta, pero reacciona tarde ----------
  function aparta() { const y = me(), V = PELIGRO.activos().filter(p => p.e > .5); if (!V.length) { if (y.huye) { y.huye = 0; y.dest = null } return false } const s = PELIGRO.salida(y.x, y.z, V); if (s && s.d > 0) { y.attacking = false; y.pend = null; y.queued = null; y.dest = { x: s.x, z: s.z }; y.huye = 1; return true }
    if (y.huye) { y.dest = null; const t = G.tgt; if (t && !t.dead && dist(t, y) > stats().range) return true; y.huye = 0 } return false }
  const th = think; think = function () { if ((G.auto || G.qauto && G.hunt) && !me().dead && aparta()) { const m = stats(); if (me().hp < m.hp * .45) drink(); return } return th.apply(this, arguments) };
  setInterval(() => { const b = document.getElementById('jefeBar'); if (!b) return; let q = b.querySelector('.jb-q'); if (!q) { q = document.createElement('div'); q.className = 'jb-q'; q.innerHTML = '<i></i>'; b.querySelector('.jb-b').after(q) } const t = G.tgt && G.tgt.d && G.tgt.d.boss && !G.tgt.dead ? G.tgt : null; q.hidden = !t; if (t) { const r = t.roto > G.t; q.classList.toggle('ro', r); q.firstChild.style.transform = `scaleX(${r ? (t.roto - G.t) / 4 : (t.qb || 0) / 100})` } }, 150);
  return { ataca, lanza, todo, quiebre, A, J };
})();

// ---------- preparar los dibujos antes de pelear ----------
// Al entrar a un mapa se compilan de una vez el mapa entero y todos los efectos de pelea. Antes se compilaban con el primer golpe y el juego se congelaba.
const CALIENTA = () => {
  const H = new T.Group(), n0 = FXL.length, x = G.me.x, z = G.me.z; root.add(H);
  try {
    for (const e of ['quake', 'spores', 'claw', 'crystalrain', 'tidal', 'zapring', 'whirlpool', 'moonwave', 'sunbeam']) mobFx(e, H, '#ffffff', 1.2);
    for (const f of [fxPillar, fxRise, fxSpikes, fxSwirl]) f(H, '#ffffff');
    const pl = new T.PlaneGeometry(1, 1), b = { map: GLOW, transparent: true, depthWrite: false, toneMapped: false, fog: false };
    H.add(new T.Mesh(pl, new T.MeshBasicMaterial(Object.assign({ blending: T.AdditiveBlending, side: T.DoubleSide }, b))), new T.Mesh(pl, new T.MeshBasicMaterial(b)), new T.Mesh(pl, new T.MeshBasicMaterial({ map: GLOW, transparent: true, side: T.DoubleSide, toneMapped: false })));
    for (const side of [T.FrontSide, T.DoubleSide, T.BackSide]) for (const fog of [true, false]) H.add(new T.Mesh(pl, new T.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, fog, side })), new T.Mesh(pl, new T.MeshBasicMaterial({ map: GLOW, transparent: true, depthWrite: false, toneMapped: false, fog, side })));
    for (const m of [SPARK, GLOW]) for (const tm of [false, true]) H.add(new T.Sprite(new T.SpriteMaterial({ map: m, transparent: true, depthWrite: false, toneMapped: tm })));
    const P = PELIGRO.pon({ x, z, r: 1 }); if (P) { P.de = CALIENTA; root.remove(P.m); H.add(P.m) }
    const rt = R.getRenderTarget(); if (POST.comp && GFX.alta) R.setRenderTarget(POST.comp.renderTarget1); R.compile(scene, cam); R.setRenderTarget(rt);
    if (P) { H.remove(P.m); root.add(P.m) } PELIGRO.limpia(CALIENTA);
  } catch (e) { console.warn('calienta', e) }
  root.remove(H); for (let i = FXL.length - 1; i >= n0; i--) { FXL[i].o.traverse(n => n.geometry && n.geometry.dispose()); FXL.splice(i, 1) }
};
{ const cm = changeMap; changeMap = function () { const r = cm.apply(this, arguments); G.calT = 2; return r } }
