// juego.js — Crónicas de Elarion: mundo abierto en 3D.
// Usa motor.js (personajes, poses, efectos y monstruos del taller) y mundo.js (mapas).
// Lo que trae el género y aquí se juega: clic para caminar, cazar en campos grandes, AUTO para farmear solo,
// caminata automática a la misión (cruza mapas por los portales), NPCs de pueblo, refinado, viajes y vestidor.

const $i = id => document.getElementById(id);
const RATE = 5;                                  // tasas de experiencia (×5, como un servidor amistoso)
const SPEED = 6;                                 // metros por segundo corriendo
const TAU = Math.PI * 2;

// ---------------- render ----------------
R = new T.WebGLRenderer({ canvas: $i('cv'), antialias: GFX.lujo, powerPreference: 'high-performance' });
R.setPixelRatio(GFX.pr);
// Los programas gráficos no se botan al terminar un efecto: antes cada golpe compilaba de nuevo el suyo y se sentía un tirón.
R.debug.checkShaderErrors = /^(localhost|127\.)/.test(location.hostname) && /[?&]sombreadores/.test(location.search);   // pedir los errores obliga a esperar a la tarjeta
{ const L = R.info.programs, mete = L.push; L.push = function (p) { p.usedTimes++; return mete.call(this, p) } }

R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
scene = new T.Scene(); root = new T.Group(); scene.add(root);
cam = new T.PerspectiveCamera(46, 1, .7, 900);
setPBR(true);
const hemi = new T.HemisphereLight(0xffffff, 0x445533, .95); scene.add(hemi);
const sun = new T.DirectionalLight(0xfff1dc, 1.9); sun.castShadow = true; sun.shadow.mapSize.set(GFX.sombra, GFX.sombra);
Object.assign(sun.shadow.camera, { left: -38, right: 38, top: 38, bottom: -38, near: 1, far: 160 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
scene.add(sun, sun.target);
function resize() { const w = innerWidth, h = innerHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix() }
addEventListener('resize', resize); resize();

// ---------------- estado ----------------
const G = { map: null, W: null, me: null, ents: [], mobs: [], tgt: null, auto: false, qauto: false, goal: null, yaw: .35, zoom: 1,
  wticks: [], cache: {}, think: 0, mmT: 0, saveT: 0, chatT: 6, wordT: 14, dmg: [], keys: {}, started: false, prueba: /[?&]prueba\b/.test(location.search) };
let S = null;                                     // datos guardados del jugador
const DEF_O = () => ({ modelo: 'epico', sexo: 'h', traje: 'none', skin: 0, hs: 0, hair: 1, cloth: 0, rar: 0, ref: 0, aura: 'none', shop: 'none', t_cabeza: 'none', t_cara: 'none', t_boca: 'none', t_espalda: 'none', t_cola: 'none', t_mascota: 'none' });
const lerpA = (a, b, k) => { const d = b - a; if (!isFinite(d)) { if (!lerpA.av) { lerpA.av = 1; console.warn('ángulo malo', a, b, k, new Error().stack) } return isFinite(a) ? a : isFinite(b) ? b : 0 } return a + (d - TAU * Math.round(d / TAU)) * k };   // sin bucles: con un ángulo infinito el juego se quedaba pegado
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

// ---------------- personajes (jugador, NPCs, otros aventureros) ----------------
// Cada uno es una copia del cuerpo y de su conjunto, así pueden convivir muchos en el mapa.
const DE_ARCHIVO = new WeakSet();   // geometrías de los modelos cargados: se comparten entre todos
// suelta lo que se creó sólo para este personaje (antes cada cambio de equipo quedaba para siempre en la memoria)
function sueltaChar(g) { if (!g) return; const sk = new Set(); g.traverse(n => { if ((n.isMesh || n.isPoints || n.isLine) && n.geometry && !DE_ARCHIVO.has(n.geometry)) n.geometry.dispose(); if (n.skeleton) sk.add(n.skeleton) }); sk.forEach(s => s.dispose()) }
const cloneGl = x => x ? { scene: T.SkeletonUtils.clone(x.scene), userData: {} } : null;
// Sólo da sombra lo que se nota: ni contornos, ni brillos transparentes, ni joyas y remaches de menos de 11 cm. Se calcula una vez por pieza.
function daSombra(n) {
  if (n.userData.somb != null) return n.userData.somb; const m = Array.isArray(n.material) ? n.material[0] : n.material; let si = !n.userData.contorno && !!m && !m.transparent && m.blending === T.NormalBlending;
  if (si && !n.isSkinnedMesh && !n.isInstancedMesh && n.geometry) { if (!n.geometry.boundingSphere) n.geometry.computeBoundingSphere(); si = n.geometry.boundingSphere.radius * n.matrixWorld.getMaxScaleOnAxis() > .11 }
  return n.userData.somb = si;
}
async function buildChar(cls, o) {
  const sid = setOf(cls, o), ar = earms(cls), hu = HELM_GLB(o.t_cabeza);
  const he = heroeOf(cls, o), urls = (he ? [he] : [EPIC.cuerpo, EPIC.sets + sid + '.glb']).concat(ar.map(a => 'modelos/' + a[0] + '.glb'), hu ? [hu] : []);
  const [res] = await Promise.all([Promise.all(urls.map(u => loadGLB(u).catch(() => null))), he && pielHeroe(pielDe(cls, o))]);
  for (const x of res) if (x && x.scene && !x.scene.userData.visto) { x.scene.userData.visto = 1; x.scene.traverse(n => n.geometry && DE_ARCHIVO.add(n.geometry)) }
  if (he) res.splice(1, 0, null);   // héroe de una pieza: no lleva conjunto aparte
  const [gl, sg, ...ws] = res; const hg = hu ? ws.pop() : null;
  const keep = ticks; ticks = []; let r;
  try { r = buildEpic(cls, o, cloneGl(gl), cloneGl(sg), ws.map((w, i) => w && [w, ar[i][1]]).filter(Boolean), cloneGl(hg)) }
  finally { r && (r.ticks = ticks); ticks = keep }
  try { fundirPiel(r.g) } catch (e) { console.warn('fundirPiel', e) }
  r.g.updateMatrixWorld(true); r.g.traverse(n => { if (n.isMesh) n.castShadow = daSombra(n) });
  return r;
}
function newEnt(kind, name, x, z) {
  const o = new T.Group(); const e = { kind, name, o, x, z, face: 0, mv: 0, walkPh: 0, blink: 2, ticks: [], tag: null, h: 2.3 };
  const tg = document.createElement('div'); tg.className = 'tag ' + (kind === 'npc' ? 'npc' : kind === 'mob' ? 'mob' : 'pl'); OV.appendChild(tg); e.tag = tg; return e;
}
async function dressEnt(e, cls, o) {
  if (e !== G.me) o = conRegalo(cls, o, e.kind !== 'npc'); const tok = e.tok = (e.tok || 0) + 1; const r = await buildChar(cls, o); if (tok !== e.tok) return sueltaChar(r.g);
  if (e.P) { e.o.remove(e.P.g); sueltaChar(e.P.g) } e.P = r.P; e.ticks = r.ticks; e.o.add(r.g); e.cls = cls; e.cur = null; e._sh = undefined;
}
const OV = $i('ov');

// Poses propias del juego: caminar/correr, sentarse a vender, caer.
const SIT = { fk: [1, 0, 0], s: [.15, 0, 0], hd: [.15, 0, 0], ulL: [-1.5, -.5, .5], llL: [2.3, 0, 0], ulR: [-1.5, .5, -.5], llR: [2.3, 0, 0], uaL: [-.4, 0, .12], laL: [-1, 0, 0], uaR: [-.4, 0, -.12], laR: [-1, 0, 0], root: [0, -.36, 0] };
const RIDE = { fk: [1, 0, 0], s: [.06, 0, 0], ulL: [-1.05, -.35, .62], llL: [1.25, 0, 0], ulR: [-1.05, .35, -.62], llR: [1.25, 0, 0], uaL: [-.62, 0, .16], laL: [-.75, 0, 0], uaR: [-.5, 0, -.2], laR: [-.7, 0, 0], root: [0, -.02, 0] };   // a caballo
const DEAD = { fk: [1, 0, 0], s: [.6, 0, 0], c: [.3, 0, 0], hd: [.5, 0, 0], ulL: [-1.6, 0, .2], llL: [2.4, 0, 0], ulR: [-1.6, 0, -.2], llR: [2.4, 0, 0], uaL: [-.1, 0, .25], uaR: [-.1, 0, -.25], root: [0, -.36, .05] };
// caminar, correr, golpes y pies clavados: ver anima.js
// Reposo vivo: respira con el pecho y los hombros, carga el peso en una pierna (la otra suelta, cadera ladeada),
// mira alrededor con pausas y, en la pantalla del héroe, cambia de gesto cada tanto. Cada personaje con su propio ritmo.
const _ns = (t, f) => Math.sin(t * f) * .6 + Math.sin(t * f * 2.31 + 1.7) * .28 + Math.sin(t * f * 4.07 + .4) * .12;
// postura de vitrina (pantalla del héroe): erguido, relajado, peso en la pierna derecha y el arma baja
const SHOW = { h: [0, .1, -.06], s: [-.03, -.05, .04], c: [-.04, -.03, .02], u: [-.02, 0, 0], hd: [.03, .08, -.04], shL: [0, 0, -.04], shR: [0, 0, .04],
  uaL: [.06, 0, .2], laL: [-.32, 0, 0], hL: [.1, 0, .1], uaR: [.02, 0, -.17], laR: [-.38, 0, 0], hR: [.15, 0, 0],
  pL: [.05, 0, .09], rL: [0, .35, 0], pR: [-.01, 0, -.03], rR: [0, -.2, 0], root: [-.022, -.018, 0] };
const SHOW_ST = { baculo: { uaR: [-.2, 0, -.14], laR: [-.6, 0, 0], hR: [0, 0, 0] }, arco: { uaL: [-.15, 0, .16], laL: [-.3, 0, 0] },
  pesada: { uaR: [-.25, .1, -.25], laR: [-.9, .2, 0] }, punos: { laL: [-.55, 0, 0], laR: [-.6, 0, 0] } };
const GESTOS = [
  { d: 2.2, p: { hd: [.28, -.4, .05], n: [.1, -.15, 0], uaR: [-.35, .25, 0], laR: [-.55, 0, 0], hR: [-.2, 0, 0], c: [.04, -.12, 0] } },   // mira su arma
  { d: 1.8, p: { shL: [0, 0, .1], shR: [0, 0, -.1], u: [-.05, 0, 0], hd: [-.12, 0, 0], c: [-.05, 0, 0] } },                                 // respira hondo y estira
  { d: 2.4, p: { hd: [-.05, .55, .06], n: [0, .2, 0], c: [0, .15, 0], s: [0, .06, 0] } },                                                  // mira a lo lejos
  { d: 1.6, p: { h: [0, 0, .1], root: [.045, 0, 0], s: [0, 0, -.07] } } // cambia de pierna
];
function charTick(e, t, dt) {
  const P = e.P; if (!P) return; for (const f of e.ticks) f(t, dt);
  const ph = e.ph ?? (e.ph = (e.x || 0) * .37 + (e.z || 0) * .21 + Math.random() * 6);
  const g0 = e.act || (e === G.me ? (e.inCombat > 0 || e.attacking && G.tgt && !G.tgt.dead) : e.fk && e.fk.hunt) ? 1 : 0; e.grd = e.grd == null ? g0 : e.grd + (g0 - e.grd) * Math.min(1, dt * (g0 ? 9 : 3));   // en guardia sólo cuando hay pelea
  const st0 = e.show && !e.act ? addPose(SHOW, SHOW_ST[P.style] || {}) : mixPose(CALMA[P.style] || {}, STANCE[P.style] || {}, e.grd);
  const tb = t + ph, br = Math.sin(tb * 1.65), ins = br * .5 + .5;   // respiración (~3,8 s)
  const pw = _ns(tb, .23), peso = Math.sign(pw) * Math.pow(Math.min(1, Math.abs(pw) * 1.3), .55);   // se queda en un pie y pasa al otro
  const mira = _ns(tb + 9, .19), miraV = _ns(tb + 3, .13);
  const ba = _ns(tb + 5, .9) * .5 + br * .5;   // los brazos siguen el balanceo del tronco con retraso
  const idle = { h: [0, mira * .05, peso * .05], root: [peso * .022, -.006 - Math.abs(peso) * .008 + ins * .003, 0],
    s: [br * .012, mira * .035, -peso * .032], c: [br * .026, mira * .05, -peso * .014], u: [br * .02, 0, 0],
    shL: [0, 0, ins * .03], shR: [0, 0, -ins * .03], n: [miraV * .04, mira * .08, 0],
    hd: [miraV * .07 - br * .012, mira * .24, peso * .035 + _ns(tb + 7, .31) * .03],
    uaL: [ba * .035, 0, ins * .02 - peso * .02], uaR: [-ba * .035, 0, -ins * .02 - peso * .02], laL: [-ins * .03, 0, 0], laR: [-ins * .03, 0, 0],
    hL: [_ns(tb + 2, .5) * .06, 0, 0], hR: [_ns(tb + 4, .5) * .06, 0, 0] };
  // en guardia rebota sobre las piernas, listo para pegar (los pies no se mueven)
  if (e.grd > .01 && !e.show) { const bt = tb * 5.2, y = (Math.cos(bt) * .5 - .5) * .026 * e.grd, q = e.grd; idle.root[1] += y; idle.root[2] = Math.sin(bt * .5) * .012 * q; idle.c[0] += Math.cos(bt - .5) * .02 * q;
    idle.uaL[0] += Math.cos(bt - .9) * .045 * q; idle.uaR[0] += Math.cos(bt - 1.1) * .045 * q; idle.laL[0] += Math.cos(bt - 1.3) * .05 * q; idle.laR[0] += Math.cos(bt - 1.5) * .05 * q; idle.hd[1] *= 1 - .7 * q }
  // gesto ocasional en la vitrina del héroe
  if (e.show && !e.act && !e.mv) {
    if (e.gT == null) e.gT = t + 4 + Math.random() * 3;
    if (!e.gest && t > e.gT) e.gest = { g: GESTOS[(e.gi = ((e.gi ?? -1) + 1 + (Math.random() < .3 ? 1 : 0)) % GESTOS.length)], t0: t };
    if (e.gest) { const G0 = e.gest, k = (t - G0.t0) / G0.g.d; if (k >= 1) { e.gest = null; e.gT = t + 5 + Math.random() * 5 }
      else { const w = Math.sin(Math.min(1, k * 1.6) * Math.PI / 2) * (k > .62 ? .5 + .5 * Math.cos((k - .62) / .38 * Math.PI) : 1); for (const q in G0.g.p) { const v = G0.g.p[q], o = idle[q] || [0, 0, 0]; idle[q] = [o[0] + v[0] * w, o[1] + v[1] * w, o[2] + v[2] * w] } } }
  }
  // se inclina hacia el giro (como al correr de verdad) y retrocede un instante cuando lo golpean
  const giro = e._pf == null ? 0 : Math.atan2(Math.sin(e.face - e._pf), Math.cos(e.face - e._pf)) / Math.max(dt, 1e-3); e._pf = e.face;
  e._lean = (e._lean || 0) + (Math.max(-.22, Math.min(.22, -giro * .045 * (e.mv || 0))) - (e._lean || 0)) * Math.min(1, dt * 8);
  const kh = e.hitT != null ? Math.max(0, 1 - (G.t - e.hitT) / .32) : 0, golpe = kh > 0 ? { s: [-.12 * kh, 0, 0], c: [-.16 * kh, 0, .04 * kh], hd: [-.2 * kh, 0, 0], uaL: [-.15 * kh, 0, .12 * kh], uaR: [-.15 * kh, 0, -.12 * kh] } : null;
  // al arrancar se echa adelante y al frenar se va un poco hacia atrás
  const ac = ((e.mv || 0) - (e._mv0 || 0)) / Math.max(dt, 1e-3); e._mv0 = e.mv || 0; e._inc = (e._inc || 0) + (Math.max(-.16, Math.min(.2, ac * .035)) - (e._inc || 0)) * Math.min(1, dt * 9);
  let pose = null, modo = 'libre';
  if (e.act) { const A = e.act; pose = golpeTick(e, dt); if (pose) { modo = A; if (golpe) pose = addPose(pose, golpe) } }
  if (!pose) {
    if (e.dead) { modo = 'caido'; const k = Math.min(1, (e.deadT = (e.deadT || 0) + dt) * 2.2); pose = mixPose(st0, DEAD, k * k) }
    else if (e.monta) { modo = 'montado'; const q = Math.sin(t * 11) * .05 * (e.mv || 0); pose = addPose(RIDE, { hd: idle.hd, c: [idle.c[0] + q, idle.c[1], idle.c[2]], s: [q + .1 * (e.mv || 0), 0, 0] }); pose.fk = RIDE.fk }
    else if (e.sit) { modo = 'sentado'; pose = addPose(SIT, { hd: idle.hd, c: idle.c }) }
    else { pose = addPose(st0, idle); if (e.mv > .01) pose = mixPose(pose, walkPose(e.walkPh, P.style, e.run !== false), Math.min(1, e.mv)); if (golpe) pose = addPose(pose, golpe); if (Math.abs(e._inc) > .003) pose = addPose(pose, { h: [e._inc * .5, 0, 0], s: [e._inc * .5, 0, 0], hd: [-e._inc * .5, 0, 0] }) }
  }
  // un golpe ya parte desde la pose que se veía; en lo demás se disuelve la diferencia
  if (typeof modo === 'object') { e._modo = modo; e._dif = null } else pose = suaviza(e, modo, pose, dt, e.mvNow ? .16 : .24);
  if (Math.abs(e._lean) > .002 && !e.dead) pose = addPose(pose, { h: [0, 0, e._lean * .6], s: [0, 0, e._lean * .5], hd: [0, 0, -e._lean * .4] });
  if (e.show && e.cur) pose = mixPose(e.cur, pose, Math.min(1, dt * 9));   // en la vitrina nada salta de golpe
  if ((e.mv || 0) < .5 && !pose.fk) pasoLibre(e, pose, dt);
  e.cur = pose; applyPose(P, pose); if (P.arma) armaPose(P); clothTick(P, t, dt); if (P.telas) telasTick(P, t, dt);
  if (P.face && P.face.morphTargetDictionary) { e.blink -= dt; const i = P.face.morphTargetDictionary.Fcl_EYE_Close ?? P.face.morphTargetDictionary.Blink; if (i !== undefined) P.face.morphTargetInfluences[i] = e.blink < .12 && e.blink > 0 || e.dead ? 1 : 0; if (e.blink < 0) e.blink = rnd(2, 5) }
}

// ---------------- colisiones y caminar ----------------
function collide(x, z, r) {
  const W = G.W; for (const o of W.obs) {
    if (o.hw != null) { if (o.gate && Math.abs(z) < 6.5) continue; const dx = x - o.x, dz = z - o.z, px = o.hw + r - Math.abs(dx), pz = o.hd + r - Math.abs(dz);
      if (px > 0 && pz > 0) { if (px < pz) x += Math.sign(dx || 1) * px; else z += Math.sign(dz || 1) * pz } }
    else { const dx = x - o.x, dz = z - o.z, d = Math.hypot(dx, dz), m = o.r + r; if (d < m && d > 1e-4) { x = o.x + dx / d * m; z = o.z + dz / d * m } } }
  if (W.cae) for (let i = 0; i < 4; i++) { const k = W.cae(x, z); if (k < .06) break; const gx = W.cae(x + .6, z) - W.cae(x - .6, z), gz = W.cae(x, z + .6) - W.cae(x, z - .6), l = Math.hypot(gx, gz); if (l < 1e-5) { x *= .97; z *= .97; continue } x -= gx / l * .45; z -= gz / l * .45 }   // el borde de la isla te frena: nadie se cae
  const bx = W.W / 2 - 3, bz = W.Hh / 2 - 3; return [Math.max(-bx, Math.min(bx, x)), Math.max(-bz, Math.min(bz, z))];
}
function blocked(x, z, r) { const [a, b] = collide(x, z, r); return Math.hypot(a - x, b - z) > .05 }
// Da un paso hacia (tx,tz). Si algo lo frena, rodea el obstáculo por un lado.
// Si el lago queda entre medio, el destino inmediato es un punto de la orilla: lo rodea por el lado más corto.
function porLaOrilla(e, tx, tz) {
  const L = G.W.mp.lago; if (!L) return null; const sd = G.W.mp.seed || 1, RA = (x, z) => lagoRA(L, Math.atan2(z, x), sd) + 1.5; let ax = tx - L.x, az = tz - L.z, D1 = Math.hypot(ax, az);
  let R = RA(ax, az); if (D1 < R) { if (D1 < .01) { ax = e.x - L.x || 1; az = e.z - L.z; D1 = Math.hypot(ax, az) } ax *= R / D1; az *= R / D1; tx = L.x + ax; tz = L.z + az }   // tocaste el agua: va a la orilla
  const ex = e.x - L.x, ez = e.z - L.z, D0 = Math.hypot(ex, ez), dx = tx - e.x, dz = tz - e.z, l2 = dx * dx + dz * dz; if (l2 < .05 || D0 < .01) return [tx, tz, 0];
  const k = Math.max(0, Math.min(1, -(ex * dx + ez * dz) / l2)); { let cruza = false; for (let i = 0; i <= 12 && !cruza; i++) { const u = Math.min(1, Math.max(0, k + (i / 6 - 1) * Math.min(1, L.r / Math.sqrt(l2)))), px = ex + dx * u, pz = ez + dz * u; cruza = Math.hypot(px, pz) < RA(px, pz) - .15 } if (!cruza) return [tx, tz, 0] }   // orilla irregular: se revisa el tramo
  R = L.r * 1.2 + 1.5;
  const a0 = Math.atan2(ez, ex); let da = Math.atan2(az, ax) - a0; da = Math.atan2(Math.sin(da), Math.cos(da));
  const a = a0 + Math.sign(da || 1) * Math.min(Math.abs(da), Math.acos(Math.min(1, R / D0)) + .22), q = Math.max(...[0, .25, .5, .75, 1, 1.3].map(u => RA(Math.cos(a0 + (a - a0) * u), Math.sin(a0 + (a - a0) * u)))) + 1.1; return [L.x + Math.cos(a) * q, L.z + Math.sin(a) * q, 1];
}
function stepTo(e, tx, tz, dt, spd) {
  if (e.detour) { e.detour.t -= dt; if (e.detour.t <= 0) e.detour = null; else { tx = e.detour.x; tz = e.detour.z } }
  const or = porLaOrilla(e, tx, tz); if (or) { tx = or[0]; tz = or[1] }
  const dx = tx - e.x, dz = tz - e.z, d = Math.hypot(dx, dz); if (d < .2) { e.detour = null; return !(or && or[2]) }
  const s = Math.min(d, spd * dt); const [nx, nz] = collide(e.x + dx / d * s, e.z + dz / d * s, .45);
  const moved = Math.hypot(nx - e.x, nz - e.z); e.x = nx; e.z = nz; e.face = lerpA(e.face, Math.atan2(dx, dz), Math.min(1, dt * 12));
  e.mvNow = true; e.walkPh += moved * TAU / zancada(e.P, e.run !== false);
  if (moved < s * .3 && !e.detour) { e.stuck = (e.stuck || 0) + dt; if (e.stuck > .35) { e.stuck = 0; const sd = Math.random() < .5 ? 1 : -1; e.detour = { x: e.x + (-dz / d) * 5 * sd + dx / d * 1.5, z: e.z + (dx / d) * 5 * sd + dz / d * 1.5, t: .9 } } } else e.stuck = 0;
  return false;
}
// el cuerpo gira hacia donde mira en unos cuadros (no de golpe): giros suaves al cambiar de objetivo o de rumbo
function placeEnt(e) { e.o.position.set(e.x, G.W.H(e.x, e.z), e.z); const f = e.face || 0; e._ry = e._ry == null || Math.abs(Math.atan2(Math.sin(f - e._ry), Math.cos(f - e._ry))) > 3.0 && e.dead ? f : lerpA(e._ry, f, .28); e.o.rotation.y = e._ry }

// ---------------- jugador ----------------
function jobOf(id) { return JOBS[id] || JOBS[(ADV[id] || {}).base] || JOBS.guardian }
function stats() {
  const L = S.L, j = jobOf(S.cls), ad = ADV[S.cls] || {}, tank = j.rol === 'tanque', mag = j.m === 'matk', st0 = styleOf(S.cls);
  const b = G.me && G.me.buf || {}, now = G.t, P = typeof PROG !== 'undefined' ? PROG.bono() : { atkP: 0, hpP: 0, spP: 0, def: 0, defP: 0, crit: 0, aspd: 1, flee: 0, atk: 0, range: 0, cura: 0, regen: 0, spReg: 0 };
  // atributos (FUE/AGI/VIT/INT/DES/SUE) y pasivas aprendidas: ui/progreso.js
  return { hp: Math.round((260 + L * 48 + L * L * .5) * (tank ? 1.3 : 1) * (ad.hpm || 1) * (1 + P.hpP)), sp: Math.round((62 + L * 8) * (mag ? 1.4 : 1) * (1 + P.spP)),
    atk: Math.round((12 + L * 3.2 + P.atk) * (1 + S.o.ref * .06) * (ad.atkm || 1) * (b.atk > now ? 1.15 : 1) * (1 + P.atkP)),
    def: Math.round((6 + L * 2.2 + P.def) * (tank ? 1.4 : 1) * (b.def > now ? 1.6 : 1) * (1 + P.defP)), crit: .08 + (st0 === 'dagas' ? .07 : 0) + P.crit + (b.crit > now ? .15 : 0),
    range: (st0 === 'arco' || st0 === 'baculo' ? 9 : 2.5) + (st0 === 'arco' || st0 === 'baculo' ? P.range : 0), aspd: Math.max(.3, (st0 === 'dagas' || st0 === 'punos' ? .62 : st0 === 'pesada' ? 1.05 : .82) * P.aspd * (b.asp > now ? .75 : 1)),
    spd: SPEED * (b.spd > now ? 1.35 : 1), flee: P.flee + (b.flee > now ? .3 : 0), regen: P.regen + (b.reg > now ? 3 : 0), spReg: P.spReg, cura: P.cura, ctrl: P.ctrl || 0 };
}
// Habilidades de la barra: las de la clase (y de su clase base si es una rama). Se desbloquean al subir de nivel.
function skillList() {
  if (typeof PROG !== 'undefined') return PROG.barra();   // la barra la armas tú en Habilidades (K)
  const out = [], add1 = (id) => { const j = JOBS[id]; if (!j) return; for (const s of j.sk) { if (s.t === 'pasiva' || out.length >= 6) continue;
    const un = j.tier <= 1 ? 1 + Math.floor((s.lv - j.lv[0]) * .5) : 10 + Math.floor((s.lv - j.lv[0]) * .5); out.push({ s, job: j, r: calcHab(s, j), un }) } };
  add1(S.cls); if (ADV[S.cls]) add1(ADV[S.cls].base); return out;
}
function hotbar() {
  G.sks = skillList(); G.cds = G.sks.map(() => 0);
  // arco alrededor del botón de ataque (abajo a la derecha): 4 en el anillo interior, 2 + poción + AUTO en el exterior
  const W = 250, Hh = 240, cx = W - 46, cy = Hh - 46, at = (r, a, s) => `left:${(cx + r * Math.cos(a * Math.PI / 180) - s / 2).toFixed(1)}px;top:${(cy - r * Math.sin(a * Math.PI / 180) - s / 2).toFixed(1)}px`;
  const POS = [[90, 187], [90, 153], [90, 119], [90, 85], [150, 180], [150, 159]];
  const a = $i('act'); a.innerHTML = G.sks.map((k, i) => { const p = POS[i] || POS[5];
    if (!k) return `<button class="sk vacio" data-i="${i}" style="${at(p[0], p[1], 50)}" title="Casilla vacía: asigna una habilidad (K)"><div class="face">+</div><span class="k">${i + 1}</span></button>`;
    const c = ELEM_C[k.r.e] || '#c9c4b8';
    return `<button class="sk" data-i="${i}" style="${at(p[0], p[1], 50)}" title="${esc(k.s.n)} · ${esc(TIPO_N[k.s.t] || k.s.t)} · ${esc(ELEM_N[k.r.e] || '')} · ${k.r.sp} SP · nivel ${k.un}"><div class="face" style="--ec:${({ neutro: '#5a78b8', sagrado: '#d9a23a', tierra: '#b8873a' })[k.r.e] || c};background:${skBg(c)}">${svgI(k.s.t, 2.1, c, k.s.n)}<i class="cd"></i><b class="cdt"></b></div><span class="k">${i + 1}</span><span class="spc">${k.r.sp}</span></button>` }).join('')
    + `<button class="sk" id="atk" style="${at(0, 0, 80)}" title="Atacar (Espacio)"><i class="runa"></i><div class="face">${svgI('atk', 1.8, null, 'Ataque')}</div></button>`
    + `<button class="sk" id="potB" style="${at(150, 120, 46)}" title="Poción (F)"><div class="face">${svgI('pot', 1.8, null, 'Poción')}</div><span id="potN"></span><span class="k">F</span></button>`
    + `<button id="auto" style="${at(150, 98, 46)}" title="Cazar solo (T)"><div class="face">${svgI('auto')}</div><i class="spin"></i><span class="lbl">Auto</span></button>`;
  a.onclick = ev => { const b = ev.target.closest('button'); if (!b) return; if (b.id === 'auto') return toggleAuto(); if (b.id === 'potB') return drink(); if (b.id === 'atk') return atkBtn(); if (!G.sks[+b.dataset.i] && typeof PROG !== 'undefined') return PROG.habilidades(); useSkill(+b.dataset.i) };
  $i('auto').classList.toggle('on', !!G.auto); updHud(true); typeof PROG !== 'undefined' && PROG.avisos();
}
// Botón de ataque: ataca al objetivo o al monstruo más cercano.
function atkBtn() { const me = G.me; if (me.dead) return; if (!G.tgt || G.tgt.dead) G.tgt = nearestMob(20); if (!G.tgt) return log('No hay ningún monstruo cerca.', 'bad'); me.attacking = true; me.dest = null; G.goal = null; updHud(true) }
function toggleAuto(on) { G.auto = on == null ? !G.auto : on; $i('auto').classList.toggle('on', G.auto); if (!G.auto) { G.me.attacking = false; G.qauto && setQAuto(false) } log(G.auto ? 'AUTO activado: cazas solo, usas habilidades, pociones y recoges el botín.' : 'AUTO desactivado.', 'sys') }

function gainXp(x) {
  S.xp += x; let up = false; const L0 = S.L; while (S.xp >= expNivel(S.L) && S.L < NIVEL_MAX) { S.xp -= expNivel(S.L); S.L++; up = true }
  if (up) { const m = stats(); G.me.hp = m.hp; G.me.sp = m.sp; heroFxEvent('heal', G.me.P, '#ffe08a'); heroFxEvent('roar', G.me.P, '#ffe08a');
    const b = $i('lvup'); b.textContent = '¡Nivel ' + S.L + '!'; b.style.opacity = 1; setTimeout(() => b.style.opacity = 0, 1800); log('¡Subiste a nivel ' + S.L + '!', 'sys');
    if (typeof PROG !== 'undefined') PROG.subioNivel(L0); updHud(true) }
}
function hurtMe(dmg, from) {
  const me = G.me; if (me.dead) return; const m = stats();
  if (m.flee && Math.random() < m.flee) { floatTxt(me.x, 2.1, me.z, 'Esquiva', 'miss'); me.inCombat = 3; return }
  dmg = Math.max(1, Math.round(dmg * (1 - m.def / (m.def + 220 + 10 * ((from && from.d.lv) || 1)))));
  me.hp -= dmg; me.inCombat = 3; me.hitT = G.t; floatTxt(me.x, 2.1, me.z, '-' + dmg, 'hurt');
  if (from && !G.tgt && (G.auto || !me.dest)) { G.tgt = from; me.attacking = G.auto }
  if (me.hp <= 0) { me.hp = 0; me.dead = true; me.deadT = 0; me.act = null; me.attacking = false; G.tgt = null; log('Has caído. Vuelves a tu punto de retorno…', 'bad');
    setTimeout(() => { me.dead = false; me.deadT = 0; const mm = stats(); me.hp = mm.hp; me.sp = mm.sp; const sp = MAPAS[S.save].spawn; travel(S.save, sp[0], sp[1]) }, 3500) }
}
function drink() {
  const me = G.me; if (!S.pots) return log('No te quedan pociones. Tobías, el boticario de Lumen, las vende.', 'bad'); if (me.dead || (me.potCd || 0) > G.t) return;
  const m = stats(), h = Math.round(m.hp * .3); if (me.hp >= m.hp) return log('Tu vida está completa.', 'sys'); me.hp = Math.min(m.hp, me.hp + h); S.pots--; me.potCd = G.t + 2.5; floatTxt(me.x, 2.1, me.z, '+' + h, 'heal'); fxRise(me.P.g, '#ff7a8a', { n: 14, r: .5, h: 1.6, d: .7 }); updHud(true);
}
function dmgMob(m, pct, crit) {
  if (!m || m.dead) return; const s = stats(); const c = Math.random() < s.crit + (crit || 0); let d = Math.round(s.atk * pct / 100 * rnd(.9, 1.1) * (c ? 1.6 : 1));
  const em = elemMul(G.me.elem, m.k); d = Math.max(1, Math.round(d * em));
  m.hp -= d; m.aggro = true; m.hitT = G.t; floatTxt(m.x, m.H + .5, m.z, d, c ? 'crit' : em > 1 ? 'weak' : em < 1 ? 'res' : '');
  if (m.anim && !m.act && m.hp > 0 && !(m.hitA > 0) && Math.random() < .6) { m.hitA = .3; m.anim.play('hit', { once: true, fade: .06 }) }
  if (m.hp <= 0) killMob(m);
}
function basicAttack() {
  const me = G.me, t = G.tgt; if (!t || me.act) return; const s = stats(); me.acd = s.aspd; me.face = lerpA(me.face, Math.atan2(t.x - me.x, t.z - me.z), .6);
  me.elem = 'neutro'; const c = COMBO[me.P.style] || COMBO.espada; const hit = c[(me.combo = (me.combo || 0) + 1) % c.length];
  play(me, hit, me.P.wcol, () => { dmgMob(t, 100); me.sp = Math.min(s.sp, me.sp + s.sp * .012) }, s.aspd * .92);
}
// las mejoras hacen lo que dice su texto: ataque, defensa, velocidad, esquiva, crítico o regeneración, por el tiempo que diga
function mejora(k) { const b = G.me.buf, x = (k.s.fx || '').toLowerCase(), s = (/(\d+) s\b/.exec(x.replace(/recarga.*/, '')) || [])[1], T = G.t + Math.max(5, Math.min(60, +s || 12)), L = [];
  const pone = (c, n) => { b[c] = T; L.push(n) };
  if (/atq|matq|daño(?! recibido)/.test(x)) pone('atk', 'ataque'); if (/def|daño recibido|bloque|escudo|protec|absorb|invulner/.test(x)) pone('def', 'defensa'); if (/vel\. de ataque|velocidad de ataque/.test(x)) pone('asp', 'velocidad de ataque');
  if (/velocidad(?! de ataque)|movimiento/.test(x)) pone('spd', 'velocidad'); if (/esquiva|evita/.test(x)) pone('flee', 'esquiva'); if (/crítico/.test(x)) pone('crit', 'crítico'); if (/regenera|cura|vida/.test(x)) pone('reg', 'regeneración');
  if (!L.length) { pone('atk', 'ataque'); pone('def', 'defensa') } log('Más ' + L.join(', ') + ' por ' + Math.round(T - G.t) + ' s.', 'sys') }
function useSkill(i) {
  const me = G.me, k = G.sks[i]; if (!k || me.dead) return;
  if (S.L < k.un) return log(k.s.n + ' se aprende a nivel ' + k.un + '.', 'bad');
  if (G.cds[i] > G.t) return; if (me.sp < k.r.sp) return log('No tienes SP suficiente.', 'bad'); if (me.act) { me.queued = i; return }
  const t = k.s.t, dmgT = ['golpe', 'remate', 'carga', 'proj', 'control', 'debuff', 'zona'].includes(t);
  let tg = G.tgt && !G.tgt.dead ? G.tgt : null;
  if (dmgT && !tg) { tg = nearestMob(14); if (tg) G.tgt = tg }
  if (dmgT && !tg) return G.auto ? undefined : log('No hay ningún objetivo cerca.', 'bad');
  const rng = t === 'proj' || t === 'zona' || t === 'control' || t === 'debuff' ? 10 : t === 'carga' ? 7 : Math.max(stats().range, 2.6);
  if (dmgT && dist(me, tg) > rng + .3) { me.pend = i; me.attacking = true; return }
  me.pend = null; me.sp -= k.r.sp; G.cds[i] = G.t + Math.max(1, k.r.cd || 1);
  if (tg) me.face = Math.atan2(tg.x - me.x, tg.z - me.z);
  const col = ELEM_C[k.r.e] && k.r.e !== 'neutro' ? ELEM_C[k.r.e] : me.P.wcol; me.elem = k.r.e;
  const lvK = k.lvS ? 1 : Math.min(1, Math.max(0, (S.L - k.un) / 15)), pct = (k.r.pct1 || 100) + ((k.r.pct || 150) - (k.r.pct1 || 100)) * lvK;
  const f = SKPOSE[t] || SKPOSE.golpe; const seq = f(me.P.style); log('» ' + k.s.n, 'wd');
  play(me, seq, col, () => {
    if (t === 'area') { for (const m of G.mobs) if (!m.dead && dist(m, me) < (k.r.r || 3.5) + .5) dmgMob(m, pct) }
    else if (t === 'zona') { for (const m of G.mobs) if (!m.dead && dist(m, tg) < 3.5) dmgMob(m, pct * (k.r.dur || 5) * .35) }
    else if (t === 'cura') { const m = stats(), h = Math.round(m.hp * .3 * (1 + (m.cura || 0))); me.hp = Math.min(m.hp, me.hp + h); floatTxt(me.x, 2.1, me.z, '+' + h, 'heal') }
    else if (t === 'buff' || t === 'aura') mejora(k)
    else if (t === 'mov') { me.buf.spd = G.t + 5 }
    else if (t === 'invoca') { for (const m of G.mobs) if (!m.dead && dist(m, me) < 6) dmgMob(m, pct || 160) }
    else if (tg) { dmgMob(tg, t === 'control' || t === 'debuff' ? 90 : pct); const at = /(?:aturde|congela|derriba|paraliza|petrifica)\D{0,12}(\d+(?:,\d+)?) s/i.exec(k.s.fx || ''), qs = at ? parseFloat(at[1].replace(',', '.')) : t === 'control' ? 2 : 0; if (qs && !tg.dead) tg.stun = G.t + (tg.d.boss ? qs * .4 : qs) * (1 + (stats().ctrl || 0)) }
  });
  if (t === 'carga' && tg) { const d = dist(me, tg), q = Math.max(0, d - 1.5) / (d || 1); me.act.ava = { x: (tg.x - me.x) * q, z: (tg.z - me.z) * q, t0: me.act.T[0], t1: me.act.T[1] + .06 } }
  if (t === 'mov') me.act.ava = { x: -Math.sin(me.face) * 2, z: -Math.cos(me.face) * 2, t0: me.act.T[0], t1: me.act.T[2] };
  updHud();
}
function nearestMob(r, kind) {
  let best = null, bd = r; for (const m of G.mobs) { if (m.dead || (kind && m.k !== kind)) continue; const d = dist(m, G.me) + (m.d.boss && !kind ? 15 : 0); if (d < bd) { bd = d; best = m } } return best;
}

// ---------------- monstruos ----------------
// Alto en el mundo (m). Los jefes de campo ~2,5 veces un jugador, los de mazmorra 3 o más.
const MH = { brotin: .9, dorado: 1, cristal: 1.05, lunar: 1, grillon: 1.1, lanudo: 1.25, abejon: 1.7, seton: 1.35, lobo: 1.3, alfa: 2.5, raiz: 2.1, aranya: 1.2,
  murci: 2.1, esque: 1.9, espectro: 2.1, necro: 1.9, varkh: 3.6, escaram: 1.3, escorpion: 1.7, serpiente: 1.6, golem: 3.2, zahrek: 4.6,
  murcuarzo: 2.2, tejedora: 1.3, lyra: 4.8, marea: 2.2, medusa: 2.4, triton: 2.1, cangrejo: 1.3, thalass: 4.6,
  sapo: 1.15, seton_lodo: 1.45, abejon_cienaga: 1.7, necro_ahogado: 1.95, sapo_madre: 3.6, lobo_hielo: 1.35, yeti: 2.6, espectro_nieve: 2.2, golem_hielo: 3.3,
  yeti_rey: 4.6, esque_hielo: 2.0, lyra_hielo: 5.2, salamandra: .9, diablillo: 1.7, murci_fuego: 2.1, golem_magma: 3.4, dragon: 6.4 };
// Efectos de los monstruos nuevos (color, [movimiento, efecto, golpe] del ataque y de la habilidad)
Object.assign(MATK, {
  lanudo: { c: '#f3eee2', a: ['lunge', 'dust', .5], s: ['charge', 'charge', .55] }, abejon: { c: '#ffcf3a', a: ['swoop', 'claw', .55], s: ['sway', 'spores', .55] },
  raiz: { c: '#8aa040', a: ['punch', 'rock', .5], s: ['pound', 'leafslam', .55] }, aranya: { c: '#a0d040', a: ['lunge', 'bite', .5], s: ['pound', 'spores', .55] },
  espectro: { c: '#7ff6ff', a: ['lunge', 'claw', .5], s: ['spin', 'zapring', .5] }, necro: { c: '#9cff5a', a: ['slash', 'claw', .55], s: ['pound', 'spores', .55] },
  escorpion: { c: '#d8ff5a', a: ['lunge', 'claw', .5], s: ['pound', 'spores', .5] }, serpiente: { c: '#e0c070', a: ['lunge', 'bite', .5], s: ['sway', 'sonic', .55] },
  tejedora: { c: '#bff6ff', a: ['lunge', 'shards', .5], s: ['pound', 'crystalrain', .55] }, triton: { c: '#4fc3e0', a: ['lunge', 'splash', .5], s: ['sway', 'tidal', .55] },
  cangrejo: { c: '#ff8a6a', a: ['punch', 'splash', .5], s: ['pound', 'quake', .55] },
  sapo: { c: '#a8e05a', a: ['lunge', 'splash', .5], s: ['pound', 'spores', .55] }, sapo_madre: { c: '#c8ff6a', a: ['lunge', 'splash', .5], s: ['pound', 'spores', .55] },
  yeti: { c: '#bfeaff', a: ['punch', 'rock', .5], s: ['pound', 'quake', .55] }, yeti_rey: { c: '#7fd8ff', a: ['punch', 'rock', .5], s: ['pound', 'quake', .55] },
  salamandra: { c: '#ff7a2f', a: ['lunge', 'bite', .5], s: ['charge', 'charge', .55] }, diablillo: { c: '#ff6a1a', a: ['lunge', 'claw', .5], s: ['spin', 'zapring', .5] },
  dragon: { c: '#ff5a1a', a: ['lunge', 'bite', .5], s: ['pound', 'quake', .55] } });
// las variantes regionales atacan como su modelo base, con el color de su región
for (const [k, v] of Object.entries(MOBGLB.VAR)) if (MATK[v.b] && !MATK[k]) MATK[k] = Object.assign({}, MATK[v.b], { c: v.glow || v.l });
// Monstruo hecho en Blender: se carga su GLB (una vez) y cada uno lleva su propio mezclador de animaciones.
function attachGLB(e, k) {
  MOBGLB.make(k).then(inst => {
    if (!G.mobs.includes(e)) return;
    inst.ent = e; const g = inst.g, bb = inst.humano ? new T.Box3(new T.Vector3(), new T.Vector3(1, inst.alto, 1)) : new T.Box3().setFromObject(g), h = Math.max(.1, bb.max.y - bb.min.y), sc = (MH[k] || 1.2) * (e.d && e.d.boss ? 1.35 : 1) / h;   // los jefes se imponen
    g.scale.setScalar(sc); g.position.y = -bb.min.y * sc; inst.esc = sc; e.piv.add(g); e.anim = inst; e.s0 = 1; inst.play(e.dead ? 'die' : 'idle', { fade: 0 });
    inst.mixer && inst.mixer.update(Math.random() * 2);
  }).catch(err => console.warn('monstruo', k, err));
}
function mobAnim(m, dt, mv) {
  const A = m.anim; if (!A) return;
  if (m.hitA > 0) m.hitA -= dt;
  if (m.dead) { if (A.cur !== 'die') A.play('die', { once: true, fade: .12 }) }
  else if (m.act) { if (!m.act.anim) { m.act.anim = 1; A.play(m.act.s ? 'skill' : 'attack', { once: true, fade: .1, dur: m.act.dur * 1.05 }) } }
  else if (m.hitA > 0) { }
  else if (mv) A.play('walk', { fade: .25, speed: Math.max(.6, Math.min(2.4, m.spd * mv / Math.max(.8, m.H * .9))) });
  else A.play('idle', { fade: .3, speed: m.vI || (m.vI = .85 + Math.random() * .3) });
  A.update(dt);
}
function makeMob(k, pos) {
  const d = MOBS[k];
  if (MOBGLB.has(k)) {
    const e = newEnt('mob', d.n, pos.x, pos.z); e.tag.className = 'tag ' + (d.boss ? 'boss' : 'mob');
    const inner = new T.Group(), piv = new T.Group(); e.o.add(inner); inner.add(piv);
    Object.assign(e, { k, d, m: piv, piv, inner, ticks: [], H: MH[k] || 1.2, hp: d.hp, mhp: d.hp, hx: pos.x, hz: pos.z, fix: pos.fix, face: Math.random() * TAU, acd: 0, scd: rnd(3, 6), wT: rnd(0, 4), s0: 1,
      spd: Math.max(1.2, d.sp / 30), rng: .9 + (MH[k] || 1.2) * .4 + (d.boss ? .8 : 0), glb: 1 });
    e.h = e.H + .35; root.add(e.o); placeEnt(e); G.mobs.push(e); G.ents.push(e); attachGLB(e, k); return e;
  }
  const keep = ticks; ticks = []; const m = MOBDES[k](); const tk = ticks; ticks = keep; linearize(m);
  m.updateMatrixWorld(true); const bb = new T.Box3(); m.traverse(n => { if (n.isMesh && !n.isSprite && n.material && !n.material.transparent && n.material.side !== T.BackSide) bb.expandByObject(n) }); if (bb.isEmpty()) bb.setFromObject(m); const h = Math.max(.1, bb.max.y - bb.min.y), sc = (MH[k] || 1.2) / h;
  m.scale.multiplyScalar(sc); m.position.y -= bb.min.y * sc; m.traverse(n => { if (n.isMesh) n.castShadow = true });
  const e = newEnt('mob', d.n, pos.x, pos.z); e.tag.className = 'tag ' + (d.boss ? 'boss' : 'mob');
  const inner = new T.Group(), piv = new T.Group(); piv.rotation.y = MFWD[k] || 0; e.o.add(inner); inner.add(piv); piv.add(m);
  Object.assign(e, { k, d, m, inner, ticks: tk, H: MH[k] || 1.2, hp: d.hp, mhp: d.hp, hx: pos.x, hz: pos.z, fix: pos.fix, face: Math.random() * TAU, acd: 0, scd: rnd(3, 6), wT: rnd(0, 4), s0: m.scale.x,
    spd: Math.max(1.2, d.sp / 30), rng: .9 + (MH[k] || 1.2) * .45 + (d.boss ? .6 : 0) });
  e.h = e.H + .35; root.add(e.o); placeEnt(e); G.mobs.push(e); G.ents.push(e); return e;
}
function freeSpot(minD = 16) {
  const W = G.W, mp = W.mp; for (let i = 0; i < 60; i++) {
    const x = rnd(-W.W / 2 + 8, W.W / 2 - 8), z = rnd(-W.Hh / 2 + 8, W.Hh / 2 - 8);
    if (mp.portales.some(p => Math.hypot(p.x - x, p.z - z) < minD) || Math.hypot(mp.spawn[0] - x, mp.spawn[1] - z) < minD) continue;
    if (mp.lago && lagoD(mp, x, z) < mp.lago.r + 2) continue; if (blocked(x, z, .8)) continue; return { x, z } }
  return { x: 0, z: 0 };
}
function killMob(m) {
  m.dead = true; m.deadT = 0; m.act = null; m.hp = 0; if (G.tgt === m) G.tgt = null; const d = m.d;
  const xp = Math.round(d.xp * RATE * (EV.feliz() ? 1.5 : 1)), z = Math.round(rnd(d.g[0], d.g[1])); S.z += z; floatTxt(m.x, m.H + .9, m.z, '+' + xp + ' EXP', 'xp');
  if (d.boss || d.rare) (S.boss = S.boss || {})[m.k] = Date.now();   // su reaparición sigue corriendo aunque cambies de mapa
  for (const [id, p, cu] of d.drops || []) if (Math.random() < p * 1.5 * TEMA('mat')) { S.mats[id] = (S.mats[id] || 0) + (cu || 1); log('Botín: ' + (MATS[id] ? MATS[id].n : id) + (cu > 1 ? ' ×' + cu : '') + ' (auto-recogido)', 'loot');
    const fp = new T.Group(); fp.position.set(m.x, G.W.H(m.x, m.z), m.z); root.add(fp); fxBurst(fp, MATS[id] ? MATS[id].c : '#fff', { pos: [0, .6, 0], n: 10, up: 1.2 }); fx(root, fp, 1.4, () => {}) }
  if (Math.random() < .12) { S.pots++; log('Botín: Poción Roja', 'loot') }
  const q = QUESTS[S.q]; if (q && q.k === 'kill' && q.m === m.k && S.qn < q.n) { S.qn++; if (S.qn >= q.n) log('Misión lista: vuelve con la Capitana Ilsa.', 'sys') }
  if (d.boss) log('[Mundo] ' + S.name + ' derrotó a ' + d.n + '!', 'wd');
  S.kills = S.kills || {}; if (!S.kills[m.k]) { log('Bestiario: nuevo monstruo descubierto — ' + d.n, 'sys'); mobPortrait(m) || 0; keepPortraits() } S.kills[m.k] = (S.kills[m.k] || 0) + 1;
  gainXp(xp); updHud(true); updQuest();
}
function mobFxAt(m, ev) { const fp = new T.Group(); fp.position.set(m.x, G.W.H(m.x, m.z), m.z); fp.rotation.y = m.face; root.add(fp); mobFx(ev, fp, (MATK[m.k] || {}).c || '#fff', m.H); fx(root, fp, 2.6, () => {}) }
// Aviso en el suelo (estilo RPG moderno): antes de un golpe fuerte se llena un círculo rojo; si sales a tiempo, lo esquivas.
const AVISOS = [];
function aviso(m, r, secs) {
  const g = new T.Group(), rojo = m.d.boss ? '#ff3b2f' : '#ff6a3a';
  const borde = new T.Mesh(new T.RingGeometry(r - .14, r, 96, 2), new T.MeshBasicMaterial({ color: rojo, transparent: true, opacity: .9, depthWrite: false, toneMapped: false }));
  const fondo = new T.Mesh(new T.RingGeometry(0, r, 96, 14), new T.MeshBasicMaterial({ color: rojo, transparent: true, opacity: .14, depthWrite: false }));
  const lleno = new T.Mesh(new T.RingGeometry(0, r, 96, 14), new T.MeshBasicMaterial({ color: rojo, transparent: true, opacity: .34, depthWrite: false }));
  for (const o of [fondo, lleno, borde]) { o.rotation.x = -Math.PI / 2; o.renderOrder = 3; g.add(o) }
  g.position.set(m.x, m.o.position.y, m.z); root.add(g); conformar(fondo, .08); conformar(borde, .12);
  AVISOS.push({ g, lleno, borde, fondo, t: 0, d: Math.max(.3, secs) });
}
function avisosTick(dt) {
  for (let i = AVISOS.length - 1; i >= 0; i--) { const a = AVISOS[i]; a.t += dt; const p = Math.min(1, a.t / a.d);
    a.lleno.scale.setScalar(Math.max(.001, p)); conformar(a.lleno, .1); if (p >= 1) { const f = 1 - (a.t - a.d) / .25; a.borde.material.opacity = .9 * f; a.lleno.material.opacity = .5 * f; a.fondo.material.opacity = .14 * f;
      if (f <= 0) { root.remove(a.g); a.g.traverse(n => { n.geometry && n.geometry.dispose(); n.material && n.material.dispose() }); AVISOS.splice(i, 1) } } }
}
function mobTickAI(m, dt, t) {
  if (m.glb) return mobTickGLB(m, dt, t);
  for (const f of m.ticks) f(t);
  const me = G.me;
  if (m.dead) { m.deadT += dt; const k = Math.min(1, m.deadT / .7); m.inner.scale.setScalar(1 - k * .9); m.inner.position.y = -k * .3; m.inner.rotation.z = k * .8;
    if (m.deadT > .7) m.o.visible = false; if (m.deadT > (m.d.respawn || 9)) { const p = m.fix ? { x: m.hx, z: m.hz } : freeSpot(); Object.assign(m, { x: p.x, z: p.z, hx: p.x, hz: p.z, dead: false, hp: m.mhp, aggro: false });
      m.inner.scale.setScalar(1); m.inner.position.set(0, 0, 0); m.inner.rotation.set(0, 0, 0); m.o.visible = true; placeEnt(m) } return }
  m.acd -= dt; m.scd -= dt; const dp = dist(m, me);
  if (!m.aggro && m.d.agg && !me.dead && dp < 5 + m.d.agg / 40) m.aggro = true;
  if (me.dead) m.aggro = false;
  let mv = 0, fly = m.d.fly ? 1.1 + Math.sin(t * 3 + m.hx) * .15 : 0;
  if (m.stun > G.t) { m.inner.rotation.z = Math.sin(t * 20) * .05 }
  else if (m.act) {
    const A = m.act; A.t += dt; const p = Math.min(1, A.t / A.dur), o = MOT[A.mv](p), H = m.H;
    m.inner.position.set((o.x || 0) * H, (o.y || 0) * H + fly, (o.z || 0) * H); m.inner.rotation.set(o.rx || 0, o.ry || 0, 0); const q = o.sq || 0; m.inner.scale.set(1 - q * .5, 1 + q, 1 - q * .5);
    if (!A.fired && p >= A.hit) { A.fired = true; mobFxAt(m, A.ev); const R0 = A.pel ? 0 : A.s ? m.rng + 1.8 + (m.d.boss ? 1.5 : 0) : m.rng + 1; if (dist(m, me) < R0) hurtMe(m.d.atk * rnd(.85, 1.15) * (A.s ? 1.6 : 1), m) }
    if (p >= 1) { m.act = null; m.inner.position.set(0, fly, 0); m.inner.rotation.set(0, 0, 0); m.inner.scale.setScalar(1) }
    return placeEnt(m);
  }
  else if (m.aggro) {
    if (Math.hypot(m.x - m.hx, m.z - m.hz) > (m.d.boss ? 34 : 30) && !(m.d.boss && dp < 16)) { m.aggro = false; m.ret = true; if (!m.d.boss) m.hp = m.mhp }
    else if (dp > m.rng) { stepTo(m, me.x, me.z, dt, m.spd * 1.15); mv = 1 }
    else { m.face = lerpA(m.face, Math.atan2(me.x - m.x, me.z - m.z), Math.min(1, dt * 10));
      if (m.acd <= 0) { const d = MATK[m.k] || { a: ['lunge', 'claw', .5], s: ['pound', 'quake', .55] }; const sk = m.scd <= 0 && Math.random() < (m.d.boss ? .6 : .35); if (sk && m.d.boss && !m.ar) JEFES.ataca(m); else {
        const [mvn, ev, hit] = sk ? d.s : d.a; if (mvn === 'flee' && !sk) { } m.act = { mv: mvn, ev, hit, t: 0, dur: sk ? (m.d.boss ? 1.9 : 1.4) : .75, fired: false, s: sk }; m.acd = m.d.boss ? 1.6 : 1.9; if (sk) { m.scd = rnd(6, 10); aviso(m, m.rng + 1.8 + (m.d.boss ? 1.5 : 0), hit * m.act.dur) } } } }
  }
  else if (m.d.flee && dp < 9 && !me.dead) { stepTo(m, m.x + (m.x - me.x), m.z + (m.z - me.z), dt, m.spd); mv = 1 }
  else if (m.ret) { if (stepTo(m, m.hx, m.hz, dt, m.spd * 1.4)) m.ret = false; mv = 1 }
  else { m.wT -= dt; if (m.wT <= 0) { m.wT = rnd(3, 8); m.wp = m.fix ? null : { x: m.hx + rnd(-7, 7), z: m.hz + rnd(-7, 7) } } if (m.wp) { if (stepTo(m, m.wp.x, m.wp.z, dt, m.spd * .45)) m.wp = null; mv = .5 } }
  // andar: saltito o balanceo suave
  const b = mv ? Math.abs(Math.sin(t * (6 + m.spd))) : 0;
  m.inner.position.set(0, fly + b * .08 * m.H, 0); m.inner.rotation.set(mv ? .05 : 0, 0, mv ? Math.sin(t * 8) * .05 : 0); m.inner.scale.set(1, 1 - b * .06, 1);
  placeEnt(m);
}

// IA de los monstruos de Blender: la misma lógica, pero el cuerpo lo mueven sus animaciones (con fundidos entre ellas).
function mobTickGLB(m, dt, t) {
  const me = G.me;
  if (m.dead) { m.deadT += dt; mobAnim(m, dt, 0); const k = Math.max(0, (m.deadT - 1.6) / .6); m.inner.position.y = -k * .6 * m.H * .3; m.inner.scale.setScalar(1 - k * .3);
    if (m.deadT > 2.2) m.o.visible = false;
    if (m.deadT > (m.d.respawn || 9)) { const p = m.fix ? { x: m.hx, z: m.hz } : freeSpot(); Object.assign(m, { x: p.x, z: p.z, hx: p.x, hz: p.z, dead: false, hp: m.mhp, aggro: false, act: null });
      m.inner.scale.setScalar(1); m.inner.position.set(0, 0, 0); m.o.visible = true; if (m.anim) m.anim.play('idle', { fade: 0 }); placeEnt(m) } return }
  m.acd -= dt; m.scd -= dt; const dp = dist(m, me); let mv = 0;
  if (!m.aggro && m.d.agg && !me.dead && dp < 5 + m.d.agg / 40) m.aggro = true;
  if (me.dead) m.aggro = false;
  if (m.stun > G.t) { m.inner.rotation.z = Math.sin(t * 20) * .04 }
  else if (m.act) {
    const A = m.act; A.t += dt; const p = Math.min(1, A.t / A.dur);
    if (!A.fired && p >= A.hit) { A.fired = true; mobFxAt(m, A.ev); const R0 = A.pel ? 0 : A.s ? m.rng + 1.8 + (m.d.boss ? 1.5 : 0) : m.rng + 1; if (dist(m, me) < R0) hurtMe(m.d.atk * rnd(.85, 1.15) * (A.s ? 1.6 : 1), m) }
    if (p >= 1) m.act = null;
  }
  else if (m.aggro) {
    if (Math.hypot(m.x - m.hx, m.z - m.hz) > (m.d.boss ? 34 : 30) && !(m.d.boss && dp < 16)) { m.aggro = false; m.ret = true; if (!m.d.boss) m.hp = m.mhp }
    else if (dp > m.rng) { stepTo(m, me.x, me.z, dt, m.spd * 1.15); mv = 1.15 }
    else { m.face = lerpA(m.face, Math.atan2(me.x - m.x, me.z - m.z), Math.min(1, dt * 10));
      if (m.acd <= 0) { const d = MATK[m.k] || { a: ['lunge', 'claw', .5], s: ['pound', 'quake', .55] }; const sk = m.scd <= 0 && Math.random() < (m.d.boss ? .6 : .35); if (sk && m.d.boss && !m.ar) JEFES.ataca(m); else {
        const [mvn, ev, hit] = sk ? d.s : d.a; m.act = { mv: mvn, ev, hit, t: 0, dur: sk ? (m.d.boss ? 1.9 : 1.45) : .8, fired: false, s: sk }; m.acd = m.d.boss ? 1.6 : 1.9; if (sk) { m.scd = rnd(6, 10); aviso(m, m.rng + 1.8 + (m.d.boss ? 1.5 : 0), hit * m.act.dur) } } } }
  }
  else if (m.d.flee && dp < 9 && !me.dead) { stepTo(m, m.x + (m.x - me.x), m.z + (m.z - me.z), dt, m.spd); mv = 1 }
  else if (m.ret) { if (stepTo(m, m.hx, m.hz, dt, m.spd * 1.4)) m.ret = false; mv = 1.4 }
  else { m.wT -= dt; if (m.wT <= 0) { m.wT = rnd(3, 8); m.wp = m.fix ? null : { x: m.hx + rnd(-7, 7), z: m.hz + rnd(-7, 7) } } if (m.wp) { if (stepTo(m, m.wp.x, m.wp.z, dt, m.spd * .45)) m.wp = null; mv = .45 } }
  if (!(m.stun > G.t)) m.inner.rotation.z = 0;
  mobVida(m, dt, t, mv); mobAnim(m, dt, mv); placeEnt(m);
}
// Capa de vida encima de las animaciones de Blender: se inclina al correr y al girar, se sobresalta al verte,
// retrocede y se aplasta un instante cuando le pegas. Así ningún monstruo se mueve como una figura rígida.
// Cuerpo blando: ningún monstruo se mete dentro del héroe ni dentro de otro monstruo (antes se veían como recortes de papel encimados).
function radioDe(e) { return e === G.me ? .5 : .35 + (e.H || 1.2) * .26 + (e.d && e.d.boss ? .6 : 0) }
function separar(m, dt) {
  const rm = radioDe(m), me = G.me;
  if (!me.dead) { const dx = m.x - me.x, dz = m.z - me.z, d = Math.hypot(dx, dz), r = rm + radioDe(me); if (d < r) { const k = d > 1e-3 ? (r - d) : r, ux = d > 1e-3 ? dx / d : Math.sin(m.face), uz = d > 1e-3 ? dz / d : Math.cos(m.face); m.x += ux * k * Math.min(1, dt * 14); m.z += uz * k * Math.min(1, dt * 14) } }
  for (const o of G.mobs) { if (o === m || o.dead) continue; const dx = m.x - o.x, dz = m.z - o.z; if (Math.abs(dx) > 4 || Math.abs(dz) > 4) continue; const d = Math.hypot(dx, dz), r = rm + radioDe(o);
    if (d < r && d > 1e-3) { const k = (r - d) * .5 * Math.min(1, dt * 10); m.x += dx / d * k; m.z += dz / d * k } }
  const [cx, cz] = collide(m.x, m.z, .45); m.x = cx; m.z = cz;
}
function mobVida(m, dt, t, mv) {
  const H = m.H, I = m.inner; m.mvS = (m.mvS || 0) + (mv - (m.mvS || 0)) * Math.min(1, dt * 6);
  const giro = m._pf == null ? 0 : Math.atan2(Math.sin(m.face - m._pf), Math.cos(m.face - m._pf)) / Math.max(dt, 1e-3); m._pf = m.face;
  m._lean = (m._lean || 0) + (Math.max(-.2, Math.min(.2, -giro * .05 * Math.min(1, m.mvS))) - (m._lean || 0)) * Math.min(1, dt * 7);
  if (m.aggro && !m._ag) { m._agT = G.t; if (!m.d.boss) floatTxt(m.x, H + .7, m.z, '!', 'alerta') } m._ag = !!m.aggro;
  const ka = m._agT != null ? Math.max(0, 1 - (G.t - m._agT) / .4) : 0, salto = Math.sin(ka * Math.PI) * .22 * Math.min(1.4, H);
  const kh = m.hitT != null ? Math.max(0, 1 - (G.t - m.hitT) / .28) : 0, kq = kh * kh * (m.d.boss ? .4 : 1);
  I.position.set(0, salto, -kq * .2 * Math.min(1.5, H));
  if (!(m.stun > G.t)) I.rotation.z = m._lean;
  I.rotation.x = .1 * Math.min(1.2, m.mvS) * (m.act ? 0 : 1) - kq * .22;
  I.scale.set(1 + kq * .1, 1 - kq * .12 + ka * .06, 1 + kq * .1);
}

// ---------------- NPCs y otros aventureros ----------------
const NPCS = [
  { id: 'ilsa', n: 'Capitana Ilsa', sub: 'Misiones', cls: 'guardian', o: { traje: 've_ilsa' }, x: 6, z: 12 },
  { id: 'mara', n: 'Mara la herrera', sub: 'Refinado', cls: 'berserker', o: { traje: 've_mara' }, x: 20.5, z: 29 },
  { id: 'tobias', n: 'Tobías', sub: 'Boticario', cls: 'clerigo', o: { traje: 've_tobias' }, x: -17, z: 12.5 },
  { id: 'alba', n: 'Alba', sub: 'Servicio de Viajes', cls: 'arcanista', o: { traje: 've_alba' }, x: 9.5, z: -12 },
  { id: 'oren', n: 'Maestro Oren', sub: 'Cambio de clase', cls: 'luchador', o: { traje: 've_oren' }, x: 6, z: -33 },
  { id: 'lia', n: 'Lía la sastre', sub: 'Apariencia', cls: 'luchador', o: { traje: 've_lia' }, x: -26, z: -12 },
  { id: 'g1', n: 'Guardia de Lumen', cls: 'guardian', o: { traje: 've_g_lumen' }, x: 65, z: -6.5, face: -Math.PI / 2 },
  { id: 'g2', n: 'Guardia de Lumen', cls: 'guardian', o: { traje: 've_g_lumen' }, x: 65, z: 6.5, face: -Math.PI / 2 },
  { id: 'nadia', map: 'ambar', n: 'Nadia', sub: 'Servicio de Viajes', cls: 'luchador', o: { traje: 've_nadia' }, x: 9.5, z: -12 },
  { id: 'yusuf', map: 'ambar', n: 'Yusuf', sub: 'Boticario', cls: 'clerigo', o: { traje: 've_yusuf' }, x: -14, z: 12.5 },
  { id: 'g3', map: 'ambar', n: 'Guardia de Ámbar', cls: 'guardian', o: { traje: 've_g_ambar' }, x: -6.5, z: -65, face: 0 },
  { id: 'g4', map: 'ambar', n: 'Guardia de Ámbar', cls: 'guardian', o: { traje: 've_g_ambar' }, x: 6.5, z: -65, face: 0 },
  { id: 'g5', map: 'ambar', n: 'Guardia de Ámbar', cls: 'guardian', o: { traje: 've_g_ambar' }, x: 65, z: -6.5, face: -Math.PI / 2 },
  { id: 'freya', map: 'norte', n: 'Freya', sub: 'Servicio de Viajes', cls: 'luchador', o: { traje: 've_freya' }, x: 9.5, z: -12 },
  { id: 'bjorn', map: 'norte', n: 'Bjorn', sub: 'Boticario', cls: 'berserker', o: { traje: 've_bjorn' }, x: -17, z: 12.5 },
  { id: 'g6', map: 'norte', n: 'Guardia del Norte', cls: 'guardian', o: { traje: 've_g_norte' }, x: 65, z: -6.5, face: -Math.PI / 2 },
  { id: 'g7', map: 'norte', n: 'Guardia del Norte', cls: 'guardian', o: { traje: 've_g_norte' }, x: 65, z: 6.5, face: -Math.PI / 2 },
  { id: 'g8', map: 'norte', n: 'Guardia del Norte', cls: 'guardian', o: { traje: 've_g_norte' }, x: -65, z: -6.5, face: Math.PI / 2 },
  { id: 'g9', map: 'norte', n: 'Guardia del Norte', cls: 'guardian', o: { traje: 've_g_norte' }, x: -65, z: 6.5, face: Math.PI / 2 },
];
const NOMBRES = ['Kaelen', 'Mirwen', 'Toruk', 'Sayu', 'Brann', 'Elowyn', 'Ryo', 'Nimue', 'Varo', 'Isel', 'Darok', 'Yuna', 'Fenn', 'Aric'];
// Otros aventureros (simulados): unos venden sentados, otros pasean o cazan. Algunos lucen los customs dorados y auras de logro.
const FAKES = {
  lumen: [{ cls: 'paladin', o: { aura: 'ascension' }, et: 7, x: -6, z: 22, walk: 1 },
    { cls: 'berserker', o: { aura: 'abismo' }, et: 7, x: 14, z: 4, walk: 1 },
    { cls: 'rastreador', x: -9, z: 21, sit: 'Vendo Colmillos 20z · Hierro 45z' }, { cls: 'clerigo', x: 13, z: -21, sit: 'Pociones Rojas 40z c/u' },
    { cls: 'elemental', et: 7, x: -30, z: 6, walk: 1 },
    { cls: 'sombra', x: 30, z: -4, walk: 1 }],
  pradera: [{ cls: 'guardian', x: -40, z: 30, hunt: 1 }, { cls: 'arcanista', x: 30, z: -40, hunt: 1 }],
  ambar: [{ cls: 'danzante', x: -8, z: 20, walk: 1 }, { cls: 'rastreador', x: 12, z: 18, sit: 'Vendo Caparazón Ámbar 60z' }, { cls: 'sombra', x: -20, z: -4, walk: 1 },
    { cls: 'paladin', o: { aura: 'ascension' }, et: 7, x: 6, z: -24, walk: 1 }],
  dunas: [{ cls: 'berserker', x: -40, z: 20, hunt: 1 }, { cls: 'elemental', x: 30, z: 40, hunt: 1 }],
  norte: [{ cls: 'guardian', o: { aura: 'ascension' }, et: 7, x: -8, z: 20, walk: 1 }, { cls: 'rastreador', x: 12, z: 18, sit: 'Vendo Pelo de Yeti 90z' },
    { cls: 'elemental', x: -20, z: -6, walk: 1 }, { cls: 'berserker', o: { aura: 'abismo' }, et: 7, x: 20, z: -18, walk: 1 }],
  pantano: [{ cls: 'clerigo', x: -40, z: -30, hunt: 1 }, { cls: 'sombra', x: 30, z: 40, hunt: 1 }],
  picos: [{ cls: 'paladin', x: -30, z: 40, hunt: 1 }, { cls: 'arcanista', x: 40, z: -30, hunt: 1 }],
  ceniza: [{ cls: 'dragon', et: 7, x: 20, z: 40, hunt: 1 }, { cls: 'monje', x: -30, z: -40, hunt: 1 }],
  bosque: [{ cls: 'monje', x: 30, z: 30, hunt: 1 }, { cls: 'dragon', et: 7, x: -40, z: -30, hunt: 1 }],
};
const FRASES = ['voy a la Cripta por huesos, me falta la coraza', 'vendo colmillos baratos, susurren', '+7 o nada jaja', 'AFK farmeando brotines un rato', 'gg, por fin cayó el alfa',
  '¿dónde se cambia de clase?', 'el Brotín Dorado salió en la pradera!!', 'me faltan 2 Ancas de Sapo y termino el set', 'qué lindas esas alas doradas', 'a +7 el arma empieza a brillar, vale la pena'];
async function spawnCity(id) {
  const list = []; for (const n of NPCS.filter(n => (n.map || 'lumen') === id)) { const e = newEnt('npc', n.n, n.x, n.z); Object.assign(e, { npc: n, face: n.face ?? Math.atan2(-n.x, -n.z) }); list.push([e, n.cls, Object.assign(DEF_O(), /^Guardia/.test(n.n) ? { eq: equipoDe(id, 0, 1) } : {}, n.o || {})]) }
  (FAKES[id] || []).forEach((f, i) => { const e = newEnt('fake', NOMBRES[(i * 5 + id.length) % NOMBRES.length], f.x, f.z); Object.assign(e, { fk: f, sit: !!f.sit, face: rnd(0, TAU), hx: f.x, hz: f.z, wT: rnd(0, 3), run: !!f.hunt }); list.push([e, f.cls, Object.assign(DEF_O(), { eq: equipoDe(f.et ? 'ceniza' : id, f.et ? 1 : i) }, f.o || {})]) });
  for (const [e] of list) { root.add(e.o); placeEnt(e); G.ents.push(e) }
  for (const [e, cls, o] of list) { if (G.map !== id) return; await dressEnt(e, cls, o) }
}
function fakeTick(e, dt, t) {
  const f = e.fk; e.mvNow = false;
  if (f.walk || f.hunt) { e.wT -= dt; if (e.wT <= 0 && !e.act) { e.wT = rnd(4, 9); e.wp = { x: e.hx + rnd(-14, 14), z: e.hz + rnd(-14, 14) }; if (f.hunt && Math.random() < .5 && e.P) { e.wp = null; play(e, (COMBO[e.P.style] || COMBO.espada)[0], e.P.wcol) } }
    if (e.wp && !e.act && stepTo(e, e.wp.x, e.wp.z, dt, f.hunt ? SPEED * .8 : 1.9)) e.wp = null }
  e.mv += ((e.mvNow ? 1 : 0) - e.mv) * Math.min(1, dt * 8);
}

// ---------------- mapas ----------------
let skyTex = null, cieloM = null, ambM = null;
// Vida en el aire (lo que hace que un mundo se sienta actual y no una maqueta): polen y pétalos en los campos,
// luciérnagas en el bosque, polvo o brasas en mazmorras, nieve en el norte, arena en el desierto.
// Todo se mueve en la GPU alrededor del jugador (caja de 44 m que se repite), sin costo de CPU.
const AMB_U = { uT: { value: 0 }, uP: { value: new T.Vector3() } };
function ambiente(mp, id) {
  const sn = mp.nieve > .5 && !/ceniza/.test(id), ash = /ceniza|forja/.test(id), des = mp.estilo === 'desierto' || id === 'dunas' || mp.dunas,
    dark = mp.tipo === 'mazmorra', bosq = /bosque|pantano/.test(id);
  const cfg = mp.copos ? { n: 560, c: mp.copos, s: 5.5, fall: .5, glow: 0 } : sn ? { n: 900, c: ['#ffffff', '#e4f0ff'], s: 7, fall: 1.1, glow: 0 } : ash ? { n: 380, c: ['#ffb060', '#ff6a2a'], s: 5, fall: -.5, glow: 1 }
    : des ? { n: 420, c: ['#f2dcae', '#e8c890'], s: 3.5, fall: .05, glow: 0 } : dark ? { n: 260, c: [mp.niebla[0] === '#1a1228' ? '#b9a0ff' : '#9fe8ff', '#ffffff'], s: 4, fall: -.12, glow: 1 }
    : bosq ? { n: 240, c: ['#d8ff7a', '#fff2a0'], s: 5.5, fall: -.05, glow: 1 } : { n: 420, c: ['#fff6d8', '#ffd0e4'], s: 4.2, fall: .18, glow: 0 };
  if (ambM) { ambM.parent && ambM.parent.remove(ambM); ambM.geometry.dispose(); ambM.material.dispose() }
  const N = cfg.n, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), rn = new Float32Array(N), c0 = new T.Color(cfg.c[0]), c1 = new T.Color(cfg.c[1]), t = new T.Color();
  for (let i = 0; i < N; i++) { pos.set([Math.random() * 44, Math.random() * (sn ? 16 : 7) + (sn ? 0 : .3), Math.random() * 44], i * 3); t.copy(c0).lerp(c1, Math.random()); col.set([t.r, t.g, t.b], i * 3); rn[i] = Math.random() }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setAttribute('rn', new T.BufferAttribute(rn, 1));
  const m = new T.ShaderMaterial({ uniforms: Object.assign({ uS: { value: cfg.s * Math.min(devicePixelRatio || 1, 1.75) }, uF: { value: cfg.fall }, uH: { value: sn ? 16 : 7 }, uG: { value: cfg.glow } }, AMB_U),
    transparent: true, depthWrite: false, blending: cfg.glow ? T.AdditiveBlending : T.NormalBlending, vertexColors: true,
    vertexShader: `uniform float uT, uS, uF, uH; uniform vec3 uP; attribute float rn; varying vec3 vC; varying float vA;
      void main(){ vec3 p = position; float t = uT * (.6 + rn * .8);
        p.x += sin(t * .7 + rn * 40.) * 1.2 + t * .35; p.z += cos(t * .55 + rn * 23.) * 1.2 + t * .12; p.y -= uF * uT * (.7 + rn * .6);
        p.y += sin(t * 1.3 + rn * 9.) * .25;
        vec3 w = vec3(mod(p.x - uP.x + 22., 44.) - 22. + uP.x, mod(p.y, uH) + uP.y - .5, mod(p.z - uP.z + 22., 44.) - 22. + uP.z);
        vec4 mv = modelViewMatrix * vec4(w, 1.); gl_Position = projectionMatrix * mv;
        float d = length(w.xz - uP.xz); vA = smoothstep(22., 14., d) * smoothstep(.0, 1.5, -mv.z) * (.55 + .45 * sin(uT * (2. + rn * 3.) + rn * 30.));
        vC = color; gl_PointSize = uS * (.6 + rn * .8) * 12. / -mv.z; }`,
    fragmentShader: `uniform float uG; varying vec3 vC; varying float vA;
      void main(){ vec2 q = gl_PointCoord - .5; float r = length(q); float a = smoothstep(.5, .0, r); a = uG > .5 ? a * a * 1.6 : smoothstep(.5, .25, r) * .85;
        gl_FragColor = vec4(vC * (uG > .5 ? 1.4 : 1.), a * vA); }` });
  ambM = new T.Points(g, m); ambM.frustumCulled = false; ambM.renderOrder = 5; scene.add(ambM);
}
// Cielo moderno: domo con degradado y nubes pintadas suaves (se ve porque la cámara ahora mira al horizonte).
function cieloDomo(mp, abierto) {
  const W = 2048, H = 1024, qt = GFX.movil ? .5 : 1, c = document.createElement('canvas'); c.width = W * qt; c.height = H * qt; const g = c.getContext('2d'); g.scale(qt, qt);
  const r = g.createLinearGradient(0, 0, 0, H * .5); r.addColorStop(0, mp.cielo[0]); r.addColorStop(.62, mp.cielo[0]); r.addColorStop(.94, mp.cielo[1]); r.addColorStop(1, mp.niebla[0]);
  g.fillStyle = r; g.fillRect(0, 0, W, H * .5); g.fillStyle = mp.niebla[0]; g.fillRect(0, H * .5, W, H * .5);
  if (abierto) { let sd = (mp.seed || 1) * 9301; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 26; i++) { const x = rnd() * W, y = H * (.36 + rnd() * .11), s = 26 + rnd() * 60, n = 4 + (rnd() * 5 | 0);
      for (let k = 0; k < n; k++) { const px0 = x + (rnd() - .5) * s * 2.6, py = y + (rnd() - .6) * s * .35, pr = s * (.35 + rnd() * .5);
        for (const px of [px0 - W, px0, px0 + W]) { if (px < -pr || px > W + pr) continue;   // las nubes cruzan la costura del domo sin cortarse
        for (const [dy, col] of [[pr * .18, 'rgba(150,170,200,'], [0, 'rgba(255,255,255,']]) { const gr = g.createRadialGradient(px, py - dy, 0, px, py - dy, pr);
          const a = (y / H < .4 ? .7 : .55) * (dy ? .6 : 1); gr.addColorStop(0, col + a + ')'); gr.addColorStop(.55, col + a * .55 + ')'); gr.addColorStop(1, col + '0)');
          g.fillStyle = gr; g.save(); g.translate(px, py - dy); g.scale(1, .42); g.translate(-px, -(py - dy)); g.beginPath(); g.arc(px, py - dy, pr, 0, 7); g.fill(); g.restore() } } } }
    const s = g.createRadialGradient(W * .3, H * .36, 0, W * .3, H * .36, 260); s.addColorStop(0, 'rgba(255,246,220,.85)'); s.addColorStop(.08, 'rgba(255,240,205,.5)'); s.addColorStop(1, 'rgba(255,240,205,0)'); g.fillStyle = s; g.fillRect(0, 0, W, H * .5) }
  const tx = new T.CanvasTexture(c); tx.encoding = T.sRGBEncoding; tx.anisotropy = 4;
  if (!cieloM) { cieloM = new T.Mesh(new T.SphereGeometry(820, 48, 24), new T.MeshBasicMaterial({ side: T.BackSide, fog: false, depthWrite: false, toneMapped: false })); cieloM.renderOrder = -10; cieloM.frustumCulled = false; scene.add(cieloM) }
  cieloM.material.map && cieloM.material.map.dispose(); cieloM.material.map = tx; cieloM.material.needsUpdate = true; cieloM.visible = true;
}
function changeMap(id, x, z) {
  const mp = MAPAS[id]; if (!Number.isFinite(x) || !Number.isFinite(z)) [x, z] = mp.spawn; G.map = id; S.map = id; closeDlg();
  for (const e of G.ents) { if (e === G.me) continue; e.o.parent && e.o.parent.remove(e.o); e.tag.remove(); e.hd && e.hd.remove();
    // se devuelve la memoria gráfica de la gente y los monstruos que quedaron atrás (antes se acumulaba con cada viaje)
    e.tok = (e.tok || 0) + 1; if (e.P) sueltaChar(e.P.g); else if (e.anim && e.anim.P) sueltaChar(e.anim.P.g); e.o.traverse(n => n.skeleton && n.skeleton.dispose()) }
  G.ents = [G.me]; G.mobs = []; G.tgt = null; G.me.dest = null; G.me.attacking = false; G.me.act = null;
  // las texturas pintadas del mapa viejo se sueltan de la tarjeta gráfica (las que se usen de nuevo se suben solas)
  if (G.W) { const vt = new Set(); G.W.g.traverse(n => { for (const m of [].concat(n.material || [])) for (const k in m) { const t = m[k]; if (t && t.isCanvasTexture) vt.add(t) } }); vt.forEach(t => t.dispose()) } if (skyTex) skyTex.dispose();
  if (G.W) { root.remove(G.W.g); G.W.g.traverse(n => { n.geometry && !n.geometry.userData.kit && n.geometry.dispose(); n.isInstancedMesh && n.dispose && n.dispose() }); KIT.recicla() }
  FXL.forEach(f => f.o.parent && f.o.parent.remove(f.o)); FXL.length = 0; AVISOS.forEach(a => root.remove(a.g)); AVISOS.length = 0;
  ticks = []; G.W = buildMap(id); G.wticks = ticks; ticks = []; root.add(G.W.g);
  G.camCol = []; const _ws = new T.Vector3(); G.W.g.updateMatrixWorld(true);
  const libres = new Set(); G.W.g.children.forEach(c => c.userData.libre && c.traverse(n => libres.add(n)));   // los rincones no empujan la cámara
  G.W.g.traverse(n => { if (!n.isMesh || n.name === 'suelo' || libres.has(n)) return; const ms = Array.isArray(n.material) ? n.material : [n.material];
    if (ms.some(m => !m || m.transparent || /follaje|hoja|agua|luz|tela/.test(m.name || ''))) return;
    // una entrada por pieza con su esfera real: la cámara sólo revisa las que tiene al lado (antes recorría los triángulos de todo el mapa, ~50 ms por cuadro)
    if (n.userData.far === -1 || n.userData.items) return;   // los árboles no empujan la cámara: se abren solos (occlude y hueco)
    const g = n.geometry, at = g.attributes.position; if (!at) return;
    const bs = at._bs || (at._bs = new T.Box3().setFromBufferAttribute(at).getBoundingSphere(new T.Sphere())), k = n.isInstancedMesh ? n.count : 1, M = new T.Matrix4();
    for (let i = 0; i < k; i++) { if (n.isInstancedMesh) { n.getMatrixAt(i, M); M.premultiply(n.matrixWorld) } else M.copy(n.matrixWorld);
      const r = bs.radius * M.getMaxScaleOnAxis(); if (r < 1.1) continue;
      const o = new T.Mesh(g, n.material); o.matrixAutoUpdate = false; o.matrixWorld.copy(M); G.camCol.push({ o, c: bs.center.clone().applyMatrix4(M), r }) } });
  // los choques de cámara usan las piezas originales (ya con su matriz); después se funden para dibujar mucho menos
  try { fundirEstatico(G.W.g) } catch (e) { console.warn('fundirEstatico', e) }
  try { G.fundidas = fundirInstancias(G.W.g) } catch (e) { console.warn('fundirInstancias', e) }
  skyTex = canvasTex(4, 256, (g, w, h) => { const r = g.createLinearGradient(0, 0, 0, h); r.addColorStop(0, mp.cielo[0]); r.addColorStop(.75, mp.cielo[1]); r.addColorStop(1, mp.niebla[0]); g.fillStyle = r; g.fillRect(0, 0, w, h) }); skyTex.encoding = T.sRGBEncoding;
  scene.background = skyTex; const abierto = mp.tipo !== 'mazmorra', nf = abierto ? 1.6 : 1; cieloDomo(mp, abierto); ambiente(mp, id);
  scene.fog = new T.Fog(new T.Color(mp.niebla[0]).convertSRGBToLinear(), mp.niebla[1] * nf + (abierto ? 8 : 16), mp.niebla[2] * nf + (abierto ? 20 : 30));   // la cámara ahora va más lejos: la niebla empieza después del héroe
  hemi.color = new T.Color(mp.cielo[1]).convertSRGBToLinear(); hemi.groundColor = new T.Color(mp.suelo[0]).convertSRGBToLinear().multiplyScalar(.6).lerp(new T.Color('#6a7fae').convertSRGBToLinear(), .35); hemi.intensity = .43 + .38 * mp.sol; sun.intensity = 2.08 * mp.sol;   /* luz alta y sombras claras, como RO NW / RO3 */ if (!abierto) { hemi.intensity = Math.max(hemi.intensity, .72); sun.intensity = Math.max(sun.intensity, 1.5) }   /* mazmorras legibles, como en el video */
  sun.color.set(mp.solC || '#ffe9ca').convertSRGBToLinear(); R.toneMappingExposure = mp.expo || 1; scene.environment = envMap();   // (estaba dentro del comentario: el sol no era cálido y no había luz de cielo)
  G.me.x = x; G.me.z = z; G.me.face = Math.atan2(-x, -z); placeEnt(G.me); G.me.o.parent || root.add(G.me.o);
  for (const [k, n, fix] of mp.mobs || []) for (let i = 0; i < n; i++) { const e = makeMob(k, fix ? Object.assign({ fix: 1 }, fix) : freeSpot()), T0 = (S.boss || {})[k]; if (T0 && (e.d.boss || e.d.rare)) { const s = (Date.now() - T0) / 1000; if (s >= 0 && s < (e.d.respawn || 9)) { e.dead = true; e.hp = 0; e.deadT = Math.max(3, s); e.o.visible = false } } }
  spawnCity(id);
  $i('mapname').textContent = mp.n; $i('mapname').className = mp.n.length > 22 ? 'xl' : mp.n.length > 16 ? 'lg' : ''; const ma = $i('maparea'); ma.innerHTML = '<b>' + esc(mp.n) + '</b>' + (mp.lv ? '<small>Nivel ' + mp.lv + (mp.tipo === 'mazmorra' || /cripta|gruta|templo/.test(id) ? ' · Mazmorra' : ' · Campo') + '</small>' : '<small>Ciudad · zona segura</small>'); ma.style.opacity = 1; document.body.classList.add('llega'); clearTimeout(G.llT); G.llT = setTimeout(() => { ma.style.opacity = 0; document.body.classList.remove('llega') }, 2200);
  if (!GFX.movil) log('Entras a ' + mp.n + '.', 'sys'); S.seen[id] = 1; save(); updQuest();
}

// ---------------- misiones y caminata automática ----------------
function npcPos(id) { const n = NPCS.find(n => n.id === id); return { map: n.map || 'lumen', x: n.x, z: n.z + (n.z > 0 ? -2.2 : 2.2), npc: id } }
function goTo(g) { G.goal = g; G.me.attacking = false; G.tgt = null }
function setQAuto(on) { G.caza = null; G.qauto = on; if (!on) { G.goal = null; G.hunt = null } updQuest(); if (on) log('Caminata automática a la misión activada.', 'sys') }
// salir a buscar un material: camina al mapa y caza al monstruo que lo da hasta juntar lo que falta (lo pide el Camino o la forja)
function irPor(mob, mat, n) { const mapa = MOB_MAPA[mob]; if (!mapa) return; G.qauto = true; G.caza = { mob, mat, n }; G.goal = null; G.hunt = null; updQuest(); log('Caminando a ' + MAPAS[mapa].n + ' por ' + (mat ? MATS[mat].n : MOBS[mob].n) + '…', 'sys') }
function cazaPlan() { const c = G.caza, mapa = MOB_MAPA[c.mob]; G.hunt = null;
  if (c.mat && (S.mats[c.mat] || 0) >= c.n && c.mis) { G.caza = null; G.goal = null; G.tgt = null; toast('¡Juntaste ' + MATS[c.mat].n + '!'); updQuest(); return questPlan() }   // lo pidió la misión: sigue con lo que falte
  if (c.mat && (S.mats[c.mat] || 0) >= c.n) { G.caza = null; G.qauto = false; G.goal = null; toast('¡Juntaste ' + MATS[c.mat].n + '!'); if (typeof CAMINO === 'undefined' || !CAMINO.sigue(c.mat)) updQuest(); return }
  if (G.map !== mapa) { const b = MAPAS[mapa].mobs.find(e => e[0] === c.mob && e[2]); G.goal = { map: mapa, x: b ? b[2].x : MAPAS[mapa].spawn[0], z: b ? b[2].z : MAPAS[mapa].spawn[1] }; return }
  G.goal = null; G.hunt = c.mob }
// primer material que falta para el arma de la primera etapa (misión de la forja)
function faltaForja() { const R = FORJA.receta('arma', 0); for (const [mat, n] of Object.entries(R.m)) { const f = FORJA.has(mat) < n && CAMINO.fuente(mat, 0); if (f) return { mat, n, mob: f[0] } } return null }
function questPlan() {
  if (G.caza) return cazaPlan(); const q = QUESTS[S.q]; G.hunt = null; if (!q) { setQAuto(false); return }
  if (q.k === 'kill') { if (S.qn >= q.n) { G.goal = npcPos('ilsa'); return }
    const mapa = MOB_MAPA[q.m]; if (G.map !== mapa) { const b = MAPAS[mapa].mobs.find(e => e[0] === q.m && e[2]); G.goal = { map: mapa, x: b ? b[2].x : MAPAS[mapa].spawn[0], z: b ? b[2].z : MAPAS[mapa].spawn[1] }; return }
    G.goal = null; G.hunt = q.m; return }
  if (q.k === 'craft') { const x = S.qn < q.n && faltaForja(); if (x) { irPor(x.mob, x.mat, x.n); G.caza.mis = 1; return cazaPlan() } G.goal = S.qn >= q.n ? npcPos('ilsa') : npcPos('torvald'); return }
  if (q.k === 'adv') { if (ADV[S.cls]) { S.qn = 1; G.goal = npcPos('ilsa'); return }
    if (S.L >= 10) { G.goal = npcPos('oren'); return }
    const mapa = S.L < 5 ? 'pradera' : 'bosque', kind = S.L < 3 ? 'brotin' : S.L < 5 ? 'grillon' : 'seton'; if (G.map !== mapa) { G.goal = { map: mapa, x: 0, z: 0 }; return } G.goal = null; G.hunt = kind }
}
function goalTick(dt) {
  const me = G.me, g = G.goal; if (!g || me.dead) return false;
  if (g.map !== G.map) { const r = rutaMapas(G.map, g.map); if (!r) { G.goal = null; return false } const p = G.W.mp.portales.find(p => p.a === r[1]); me.dest = { x: p.x, z: p.z, auto: 1 }; return true }
  if (dist(me, g) < 1.2 || Math.hypot(me.x - g.x, me.z - g.z) < 3 && g.npc) { G.goal = null; me.dest = null; if (g.npc) { if (G.qauto) setQAuto(false); talk(g.npc) } return false }
  me.dest = { x: g.x, z: g.z, auto: 1 }; return true;
}
function turnIn() {
  const q = QUESTS[S.q]; S.z += q.g; S.pots += q.pot || 0; log('Misión cumplida: ' + q.t + ' (+' + q.xp * RATE + ' EXP, +' + q.g + 'z, +' + (q.pot || 0) + ' pociones)', 'sys');
  gainXp(q.xp * RATE); S.q++; S.qn = 0; heroFxEvent('heal', G.me.P, '#ffe08a'); updQuest(); save();
}
function updQuest() {
  const q = QUESTS[S.q], el = $i('quest'); if (q && q.k === 'adv' && ADV[S.cls]) S.qn = 1;   // si ya elegiste clase, la misión está hecha
  if (!q) { el.innerHTML = typeof CAMINO !== 'undefined' ? CAMINO.fila() : ''; el.onclick = e => CAMINO.toca(e); return }
  const done = S.qn >= q.n, prog = q.k === 'kill' ? `${MOBS[q.m].n} <em>${Math.min(S.qn, q.n)}/${q.n}</em>` : q.k === 'adv' ? (ADV[S.cls] ? 'Clase elegida <em>✔</em>' : 'Nivel <em>' + S.L + '/10</em> · Maestro Oren') : done ? '<em>Hecho ✔</em>' : (x => x ? `${MATS[x.mat].n} <em>${Math.min(FORJA.has(x.mat), x.n)}/${x.n}</em> · ${MOBS[x.mob].n}` : 'Forja una pieza con Torvald')(typeof CAMINO !== 'undefined' && faltaForja());
  el.innerHTML = `<button class="qr${G.qauto && !G.caza ? ' on' : ''}${done ? ' ok' : ''}" data-q="auto" title="Tocar: caminar solo hasta el objetivo"><span><b>${esc(q.t)}</b><small>${done ? '<em>Hecho</em> · vuelve con Ilsa' : prog}</small></span>${linea(G.qauto && !G.caza ? 'alto' : 'ir')}</button>` + (typeof CAMINO !== 'undefined' ? CAMINO.fila() : '');
  el.onclick = e => { const b = e.target.closest('[data-q]'); if (b) b.dataset.q === 'cam' ? CAMINO.toca(e) : b.dataset.q === 'auto' ? setQAuto(G.caza ? true : !G.qauto) : misiones() };
}

// ---------------- diálogos de NPC ----------------
function closeDlg() { $i('dlg').hidden = true; G.dlgNpc = null }
function dlg(npc, text, opts) {
  const d = $i('dlg'); d.hidden = false; G.dlgNpc = npc; opts = opts.concat([{ t: 'Adiós', f: closeDlg }]);
  d.innerHTML = `<h4>${esc(npc)}</h4><p>${text}</p><div class="opts">` + opts.map((o, i) => `<button class="opt${o.dis ? ' dis' : ''}" data-i="${i}"><span>${o.t}</span><small>${o.s || ''}</small></button>`).join('') + '</div>';
  d.onclick = ev => { const b = ev.target.closest('.opt'); if (b) opts[+b.dataset.i].f() };
}
function talk(id) {
  const n = NPCS.find(n => n.id === id), q = QUESTS[S.q];
  if (id === 'ilsa') { if (q && q.k === 'adv' && ADV[S.cls]) S.qn = 1;
    if (!q) return dlg(n.n, 'Lumen te debe mucho, ' + esc(S.name) + '. Ya no tengo más encargos… por ahora.', []);
    const done = S.qn >= q.n; if (done) return dlg(n.n, '¡Bien hecho! <b>' + esc(q.t) + '</b> está cumplida. Aquí tienes tu recompensa.', [{ t: 'Recibir recompensa', s: '+' + q.xp * RATE + ' EXP · ' + q.g + 'z', f: () => { turnIn(); talk('ilsa') } }]);
    return dlg(n.n, '<b>' + esc(q.t) + '</b><br>' + esc(q.d), [{ t: 'Ir ahora (caminata automática)', s: 'te lleva solo', f: () => { closeDlg(); setQAuto(true) } }]);
  }
  if (id === 'mara') {
    const r = S.o.ref, cost = 150 * (r + 1) * (r + 1), need = r >= 3 ? 1 : 0, ch = [1, 1, 1, 1, .9, .75, .6, .45, .3, .2][r] || 0;
    return dlg(n.n, `Tu arma está a <b>+${r}</b>. Desde +7 empieza a brillar, y a +9 echa chispas: eso no se compra, se gana en la forja. ` + (r >= 4 ? 'Ojo: si falla, baja un nivel.' : ''),
      [{ t: r >= 10 ? 'Ya está al máximo (+10)' : `Refinar a +${r + 1}`, s: `${cost}z${need ? ' · 1 Mineral de Hierro' : ''} · ${Math.round(ch * 100)}%`, dis: r >= 10 || S.z < cost || (S.mats.hierro || 0) < need,
        f: () => { S.z -= cost; if (need) S.mats.hierro--; const ok = Math.random() < ch; const fp = new T.Group(); fp.position.set(G.me.x, 0, G.me.z);
          if (ok) { S.o.ref++; log('¡Refinado con éxito! Arma +' + S.o.ref, 'sys'); if (S.o.ref >= 7) dressMe(); heroFxEvent('roar', G.me.P, '#ffd34a'); if (S.o.ref >= 7) log('[Mundo] ' + S.name + ' refinó su arma a +' + S.o.ref + '!', 'wd') }
          else { if (r >= 4) S.o.ref--; log('El refinado falló…' + (r >= 4 ? ' baja a +' + S.o.ref : ''), 'bad'); heroFxEvent('curse', G.me.P, '#555') }
          const q2 = QUESTS[S.q]; if (q2 && q2.k === 'craft' && ok) { S.qn = q2.n; updQuest() } updHud(true); save(); talk('mara') } }]);
  }
  if (id === 'tobias' || id === 'yusuf' || id === 'bjorn') {
    const buy = (k, c, n2, f) => ({ t: n2, s: c + 'z', dis: S.z < c, f: () => { S.z -= c; f(); updHud(true); talk(id) } });
    return dlg(n.n, `Pociones frescas, aventurero. Tienes ${S.pots} pociones, ${S.plR} Plumas de Regreso y ${S.plE} Plumas Errantes.`,
      [buy('p', 40, 'Poción Roja (cura 30%)', () => S.pots++), buy('p10', 380, '10 Pociones Rojas', () => S.pots += 10), buy('r', 80, 'Pluma de Regreso (vuelve a tu punto de retorno)', () => S.plR++), buy('e', 30, 'Pluma Errante (salto al azar dentro del mapa)', () => S.plE++)]);
  }
  if (id === 'alba' || id === 'nadia' || id === 'freya') {
    const tp = (m, c) => ({ t: 'Viajar a ' + MAPAS[m].n, s: c + 'z' + (S.seen[m] ? '' : ' · aún no visitado'), dis: S.z < c || !S.seen[m], f: () => { S.z -= c; const p = MAPAS[m].spawn; changeMap(m, p[0], p[1]) } });
    const aqui = n.map || 'lumen';
    return dlg(n.n + ' · Servicio de Viajes', 'Bienvenido al Servicio de Viajes de ' + esc(MAPAS[aqui].n.replace('Ciudad de ', '')) + '. Puedo guardar tu punto de retorno o enviarte a donde ya hayas estado.',
      [{ t: 'Guardar punto de retorno aquí', s: 'gratis', f: () => { S.save = aqui; log('Punto de retorno: ' + MAPAS[aqui].n + '.', 'sys'); closeDlg() } },
        ...[['lumen', 400], ['ambar', 400], ['norte', 400], ['pradera', 60], ['bosque', 150], ['cripta', 300], ['dunas', 450], ['gruta', 600], ['templo', 800], ['pantano', 900], ['picos', 1100], ['fortaleza', 1300], ['ceniza', 1500], ['forja', 1800], ['marisma', 2200], ['catacumbas', 2500], ['estepa', 2900], ['ciudadela', 3300], ['selva', 3800], ['santuario', 4300], ['aeris', 4900], ['observatorio', 5500], ['cristalnegro', 6200], ['tumba', 6900], ['eclipse', 7700], ['bastion', 8500], ['marhelado', 9400], ['catedral', 10300], ['corona', 11200], ['trono', 12200]].filter(([m]) => m !== aqui && S.seen[m]).map(([m, c]) => tp(m, c))]);
  }
  if (id === 'oren') {
    if (ADV[S.cls]) return dlg(n.n, 'Ya caminas la senda de <b>' + esc(ADV[S.cls].n) + '</b>. Entrena y vuelve cuando seas más fuerte.', []);
    const opts = Object.entries(ADV).filter(([, a]) => a.base === S.cls && !a.hidden).map(([k, a]) => ({ t: a.n, s: a.d, dis: S.L < 10, f: () => { S.cls = k; hotbar(); const q2 = QUESTS[S.q]; if (q2 && q2.k === 'adv') S.qn = 1; log('[Mundo] ' + S.name + ' ahora es ' + a.n + '!', 'wd'); updQuest(); closeDlg(); ASCENSO.ceremonia(k) } }));
    return dlg(n.n, S.L < 10 ? 'Vuelve a nivel 10 y te mostraré tu camino. (Estás a nivel ' + S.L + '.)' : 'Has crecido. Elige la senda de tu clase:', opts);
  }
  if (id === 'lia') return vestidor();
  return dlg(n.n, 'Bienvenido a Lumen. Fuera de las murallas hay monstruos: no salgas sin pociones.', []);
}

// ---------------- vestidor (apariencia: lo comprado sólo se ve; lo que brilla se gana) ----------------
function vestidor() {
  closeDlg(); const o = S.o, own = S.own;
  const chip = (cat, k, it) => { const shop = it.src === 'tienda' || k === 'none', earned = own[cat + ':' + k] || k === 'none', lk = !shop && !G.prueba && !earned, on = (cat === 'full' ? o.traje : cat === 'aura' ? o.aura : o['t_' + cat]) === k;
    return `<button class="chip${on ? ' on' : ''}${lk ? ' lk' : ''}" data-c="${cat}" data-k="${k}" title="${esc(it.d || '')}">${esc(it.n)}${shop && k !== 'none' && !earned ? ' · 300✦' : lk ? ' 🔒' : ''}</button>` };
  let h = `<p style="margin:0 0 6px;color:var(--mut)">Lo de la tienda es sólo apariencia (no brilla ni da poder). Auras, brillos y objetos de logro se ganan jugando. Cristales: <b>${S.cris}✦</b></p>
    <label style="display:flex;gap:6px;align-items:center;font-size:12px"><input type="checkbox" id="prueba" ${G.prueba ? 'checked' : ''}> Modo prueba (ver todo sin desbloquear)</label>`;
  h += '<div class="lbl">Traje completo</div><div class="chips">' + Object.entries(TRAJE_FULL).map(([k, it]) => chip('full', k, it)).join('') + '</div>';
  for (const [cat, c] of Object.entries(TRAJES)) h += `<div class="lbl">${esc(c.n)}</div><div class="chips">` + Object.entries(c.items).filter(([k]) => veRegalo(k)).map(([k, it]) => chip(cat, k, it)).join('') + '</div>';
  h += '<div class="lbl">Aura (sólo por logros)</div><div class="chips">' + Object.entries(AURAS).filter(([k]) => veRegalo(k)).map(([k, it]) => chip('aura', k, Object.assign({ src: 'logro' }, it))).join('') + '</div>';
  win('Vestidor de Lía', h, ev => {
    if (ev.target.id === 'prueba') { G.prueba = ev.target.checked; return vestidor() }
    const b = ev.target.closest('.chip'); if (!b) return; const cat = b.dataset.c, k = b.dataset.k;
    const it = cat === 'full' ? TRAJE_FULL[k] : cat === 'aura' ? AURAS[k] : TRAJES[cat].items[k]; const shop = cat !== 'aura' && it.src === 'tienda';
    if (k !== 'none' && !own[cat + ':' + k]) { if (shop) { if (S.cris < 300) return log('No tienes cristales suficientes.', 'bad'); if (!G.prueba) { S.cris -= 300; own[cat + ':' + k] = 1; log('Compraste ' + it.n + ' (apariencia).', 'loot') } } else if (!G.prueba) return log('Esto se gana jugando: ' + (it.d || ''), 'bad') }
    if (cat === 'full') o.traje = k; else if (cat === 'aura') o.aura = k; else o['t_' + cat] = k; dressMe(); save(); vestidor();
  });
}
function win(title, html, onclick) { const w = $i('win'), otra = w.hidden || $i('wt').textContent !== title; w.hidden = false; $i('wt').textContent = title; const b = $i('wb'); b.innerHTML = html; if (otra) b.scrollTop = 0; b.onclick = onclick || null; b.onchange = onclick || null }
$i('wx').onclick = () => $i('win').hidden = true;
// Lo que llevas equipado se ve en el personaje. S.o.ap guarda otra apariencia por ranura: una etapa (0-7), 'no' (oculta) o 'x_<arma oculta>'.
const VISIBLE = ['arma', 'cabeza', 'cuerpo', 'manos', 'pies', 'espalda'];
function conAlas(o, sv) { const q = {}, A = o.ap || {}, eq = (sv || S).eq; for (const s of VISIBLE) { const it = eq && eq[s], a = A[s]; if (a === 'no') continue; if (a != null) q[s] = a; else if (it) q[s] = it.vis || it.t }
  if (typeof q.arma === 'string') { o.oc = q.arma.slice(2); delete q.arma } else if (A.arma != null) o.oc = ''; o.eq = q; return o }
// elige la apariencia k de la categoría c sobre unas opciones: 'none' sigue a tu equipo
function ponAp(o, c, k) { if (c === 'full') o.traje = k; else if (c === 'aura') o.aura = k; else if (!VISIBLE.includes(c)) o['t_' + c] = k;
  else { const A = o.ap = Object.assign({}, o.ap); delete A[c]; const e = /^e[0-7]$/.test(k); if (e) A[c] = +k[1]; else if (k === 'no' || /^x_/.test(k)) A[c] = k; if (c === 'cabeza' || c === 'espalda') o['t_' + c] = e || k === 'no' ? 'none' : k } return o }
// aventureros y guardias: equipo acorde a su región
const ETAPA_MAPA = { lumen: 2, pradera: 1, bosque: 4, ambar: 3, dunas: 3, pantano: 4, norte: 5, picos: 5, ceniza: 7 };
function equipoDe(id, i, npc) { const t = Math.max(0, Math.min(7, (ETAPA_MAPA[id] == null ? 2 : ETAPA_MAPA[id]) + (npc ? 0 : [1, 0, -1, 2][i % 4]))), q = {}; for (const s of VISIBLE) q[s] = t; return q }
// El retrato se encuadra por el hueso de la cabeza (cada cuerpo tiene su alto) y sin alas detrás.
function retratoMio() {
  const me = G.me, hb = me.P && me.P.head && me.P.head.isObject3D ? me.P.head : me.o.getObjectByName('J_Bip_C_Head'); if (!hb) return snapPortrait(me, 'me', { H: 1.8, ty: .82, fr: .72, ang: .35 });
  me.o.updateMatrixWorld(true); const c0 = hb.getWorldPosition(new T.Vector3()), h = c0.y - me.o.position.y; let deUna = false; me.o.traverse(n => { if (n.isMesh && /^HEROE/.test((n.material || {}).name || '')) deUna = true });
  const fwd = ((c0.x - me.x) * Math.sin(me.face) + (c0.z - me.z) * Math.cos(me.face));   // el cuello se adelanta en la pose de calma
  const ocultas = []; const lomo = n => { for (const c of n.children) if (!c.isBone && c.visible) { const b = new T.Box3().setFromObject(c), s = b.getSize(new T.Vector3()); if (Math.max(s.x, s.y, s.z) > 1.1) { c.visible = false; ocultas.push(c) } } };
  me.o.traverse(n => { if (n.isBone && /Chest|Spine/.test(n.name)) lomo(n); if (n.userData.aura && n.visible) { n.visible = false; ocultas.push(n) } });
  const p = snapPortrait(me, 'me', { H: 1, ty: h + (deUna ? .1 : .13), fr: h * (deUna ? .5 : .8), ang: .35, fwd }); ocultas.forEach(c => c.visible = true); return p;
}
// con el menú abierto el mundo no se ve: tu personaje de afuera se viste una sola vez, al cerrar
const enMenu = () => (typeof CAMINO !== 'undefined' && CAMINO.abierto) || (typeof HEROE !== 'undefined' && HEROE.abierto) || (typeof SALON !== 'undefined' && SALON.abierto);
function dressMe() { if (enMenu()) { G.vestirLuego = 1; return Promise.resolve() } G.vestirLuego = 0; return dressEnt(G.me, S.cls, conAlas(Object.assign({}, S.o))).then(() => { $i('pcls').textContent = (ADV[S.cls] || CL[S.cls]).n; G.portWait = 20 }) }

function bolsa() {
  if (typeof FORJA !== 'undefined') return FORJA.bolsa();
  const m = stats(); const mats = Object.entries(S.mats).filter(([, n]) => n > 0).map(([k, n]) => `<div><span style="color:${MATS[k] ? MATS[k].c : '#fff'}">◆</span> ${esc(MATS[k] ? MATS[k].n : k)} ×${n}</div>`).join('') || '<div>Vacía. Caza monstruos: el botín se recoge solo.</div>';
  win('Bolsa', `<div class="lbl">Estado</div><p style="margin:2px 0 8px">Nivel ${S.L} · ATQ ${m.atk} · DEF ${m.def} · Vida ${m.hp} · Arma +${S.o.ref} · ${S.z}z · ${S.cris}✦</p>
    <div class="lbl">Consumibles</div><div class="opts"><button class="opt" data-a="pot"><span>Poción Roja ×${S.pots}</span><small>tecla F</small></button>
    <button class="opt${S.plR ? '' : ' dis'}" data-a="plr"><span>Pluma de Regreso ×${S.plR}</span><small>vuelve a ${esc(MAPAS[S.save].n)}</small></button>
    <button class="opt${S.plE ? '' : ' dis'}" data-a="ple"><span>Pluma Errante ×${S.plE}</span><small>salto al azar en este mapa</small></button></div>
    <div class="lbl">Materiales</div><div class="inv">${mats}</div>`, ev => { const b = ev.target.closest('.opt'); if (!b) return; const a = b.dataset.a;
      if (a === 'pot') drink(); if (a === 'plr' && S.plR) { S.plR--; const p = MAPAS[S.save].spawn; travel(S.save, p[0], p[1]); $i('win').hidden = true }
      if (a === 'ple' && S.plE) { S.plE--; const p = freeSpot(5); G.me.x = p.x; G.me.z = p.z; G.me.dest = null; G.tgt = null; heroFxEvent('blink', G.me.P, '#bfe4ff'); $i('win').hidden = true } updHud(true) });
}
const MUNDO_POS = { fortaleza: [1, 0], forja: [2, 0], norte: [0, 1], picos: [1, 1], ceniza: [2, 1], pantano: [0, 2], bosque: [1, 2], cripta: [2, 2],
  lumen: [0, 3], pradera: [1, 3], dunas: [2, 3], gruta: [3, 3], ambar: [2, 4], templo: [2, 5], marisma: [3, 1], catacumbas: [3, 0], estepa: [4, 1], ciudadela: [4, 0], selva: [5, 1], santuario: [5, 0], aeris: [5, 2], observatorio: [4, 2], cristalnegro: [6, 2], tumba: [6, 1], eclipse: [7, 2], bastion: [7, 1], marhelado: [8, 2], catedral: [8, 1], corona: [9, 2], trono: [9, 1] };
function mapaMundo() {
  if (typeof PROG !== 'undefined') return PROG.mundo();
  const cx = c => 2 + c * 24.5, cy = r => 1.5 + r * 16.4, ctr = id => [cx(MUNDO_POS[id][0]) + 11, cy(MUNDO_POS[id][1]) + 6.5];
  const box = id => { const m = MAPAS[id], [c, r] = MUNDO_POS[id], aqui = G.map === id, ico = m.tipo === 'ciudad' ? '🏰' : m.tipo === 'mazmorra' ? '💀' : '⚔';
    return `<button class="wm ${m.tipo}${aqui ? ' aqui' : ''}" data-m="${id}" style="left:${cx(c)}%;top:${cy(r)}%"><b>${ico} ${esc(m.n)}</b><small>${m.lv ? 'Nv ' + m.lv : 'Ciudad'}${aqui ? ' · aquí' : S.seen[id] ? '' : ' · sin explorar'}</small></button>` };
  const seen = new Set(); let lines = '';
  for (const id in MUNDO_POS) for (const p of MAPAS[id].portales) { const k = [id, p.a].sort().join(); if (seen.has(k) || !MUNDO_POS[p.a]) continue; seen.add(k); const [x1, y1] = ctr(id), [x2, y2] = ctr(p.a); lines += `M${x1} ${y1} L${x2} ${y2} ` }
  win('Mapa del mundo', `<p style="margin:0 0 8px;color:var(--mut)">Toca un lugar y tu personaje camina solo hasta allí, cruzando los portales.</p>
    <div class="wmap"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="${lines}" stroke="#f2c14e" stroke-opacity=".75" stroke-width="2.5" stroke-dasharray="7 5" fill="none" vector-effect="non-scaling-stroke"/></svg>${Object.keys(MUNDO_POS).map(box).join('')}</div>`,
    ev => { const b = ev.target.closest('[data-m]'); if (!b) return; const m = MAPAS[b.dataset.m]; goTo({ map: b.dataset.m, x: m.spawn[0], z: m.spawn[1] }); $i('win').hidden = true; log('Caminando a ' + m.n + '…', 'sys') });
}
function ayuda() {
  win('Cómo se juega', `<div class="opts" style="margin:0">
  <div class="opt"><span>Clic en el suelo</span><small>caminar (o WASD)</small></div><div class="opt"><span>Clic en un monstruo</span><small>atacarlo</small></div>
  <div class="opt"><span>Clic en un NPC</span><small>hablar</small></div><div class="opt"><span>1–6</span><small>habilidades</small></div><div class="opt"><span>F</span><small>poción</small></div>
  <div class="opt"><span>T o botón AUTO</span><small>cazar solo: busca monstruos, usa habilidades y pociones, recoge el botín</small></div>
  <div class="opt"><span>Toca la misión</span><small>camina sola a la misión, cruza mapas y caza lo que pide</small></div>
  <div class="opt"><span>Clic derecho + arrastrar · Q/E</span><small>girar cámara · rueda: zoom</small></div>
  <div class="opt"><span>I · M · V</span><small>bolsa · mapa · vestidor</small></div></div>`);
}
function vestir() { G.map === 'lumen' ? talk('lia') : log('El vestidor está en Lumen (Lía la sastre).', 'bad') }

// ---------------- HUD ----------------
function log(t, c) { const d = document.createElement('div'); d.className = c || ''; d.textContent = t; const ch = $i('log'); ch.appendChild(d); while (ch.children.length > 40) ch.firstChild.remove() }
// números de daño: entran de golpe (escala 2,3 → 1 con rebote), suben en arco y cada uno toma su carril para no taparse
let _carril = 0;
// Seis carriles en abanico; el texto va por tiempo real (no por cuadros) y nunca hay más de 7 a la vez: si llegan más, se va el más viejo.
const CARRIL = [[0, 0], [-1, .55], [1, .55], [-.55, 1.15], [.55, 1.15], [0, 1.7]];
function floatTxt(x, y, z, t, c) {
  const mov = GFX.movil, p = new T.Vector3(x, G.W.H(x, z) + y, z), mio = /hurt|heal|cura|xp|combo/.test(c || ''), l = CARRIL[_carril = (_carril + 1) % 6], ax = mov ? 80 : 98, ay = mov ? 40 : 48, big = c === 'crit' || c === 'alerta';
  const dx = l[0] * ax + rnd(-5, 5), dy = mio ? -6 : l[1] * ay, k = big ? 1.1 : .85, el = document.createElement('div'); el.className = 'dmg ' + (c || ''); el.textContent = typeof t === 'number' ? t.toLocaleString('es') : t; OV.appendChild(el);
  while (G.dmg.length >= (mov ? 7 : 10)) { const v = G.dmg.shift(); v.el.remove() } G.dmg.push({ el, p, t: 0, dx, dy, k, big }) }
let hudT = 0;
function updHud(force) {
  if (!force && (hudT += 1) % 6) return; const m = stats(), me = G.me;
  const hk = Math.max(0, me.hp / m.hp); $i('hpb').style.transform = `scaleX(${hk})`; $i('hpl').style.transform = `scaleX(${hk})`; $i('hpt').textContent = Math.ceil(me.hp).toLocaleString('es') + ' / ' + m.hp.toLocaleString('es');
  $i('spb').style.transform = `scaleX(${me.sp / m.sp})`; $i('spt').textContent = Math.floor(me.sp) + ' / ' + m.sp;
  const xk = Math.min(1, S.xp / expNivel(S.L)); $i('xpb').style.transform = `scaleX(${xk})`; $i('plv').textContent = 'Nivel ' + S.L + ' · EXP ' + (xk * 100).toFixed(2) + '%' + (EV.feliz() ? ' · EXP ×1,5' : '');
  $i('plvb').textContent = S.L; $i('pname').parentNode.dataset.lv = S.L; $i('pzen').textContent = S.z.toLocaleString('es'); $i('pcris').textContent = S.cris.toLocaleString('es');
  const now = G.t, b = me.buf || {}, bf = [['atk', 'ATQ', '#ff9a4a'], ['def', 'DEF', '#6fb0ff'], ['asp', 'V.ATQ', '#ffd977'], ['crit', 'CRÍ', '#ff8f8f'], ['flee', 'ESQ', '#c9b6ff'], ['spd', 'VEL', '#7fe0b0'], ['reg', 'REG', '#9be88f']].filter(([k]) => b[k] > now).map(([k, i, c]) => `<b style="border-color:${c}">${i}<small>${Math.ceil(b[k] - now)}</small></b>`).join('');
  if ($i('bufs')._h !== bf) { $i('bufs').innerHTML = bf; $i('bufs')._h = bf }
  if ($i('potN')) $i('potN').textContent = S.pots;
  document.querySelectorAll('#act .sk[data-i]').forEach(bt => { const i = +bt.dataset.i, k = G.sks[i]; if (!k) return; bt.classList.toggle('lock', S.L < k.un); bt.classList.toggle('nosp', me.sp < k.r.sp);
    const left = Math.max(0, G.cds[i] - G.t), r = left / Math.max(1, k.r.cd || 1); bt.querySelector('.cd').style.setProperty('--cd', (r * 100).toFixed(1) + '%'); bt.querySelector('.cdt').textContent = left > .05 ? (left >= 1 ? Math.ceil(left) : left.toFixed(1)) : '';
    if (bt._cd > 0 && left <= 0) { bt.classList.remove('ready'); void bt.offsetWidth; bt.classList.add('ready') } bt._cd = left });
  const t = G.tgt && !G.tgt.dead ? G.tgt : null; $i('tgt').hidden = !t;
  if (t) { if (G.tFrame !== t || !$i('timg').getAttribute('src')) tgtFrame(t); const k = Math.max(0, t.hp / t.mhp); $i('thp').style.transform = `scaleX(${k})`; $i('thl').style.transform = `scaleX(${k})`; $i('thpt').textContent = (k * 100).toFixed(k < .1 ? 1 : 0) + '%' }
  else G.tFrame = null;
}
const _v = new T.Vector3();
// Nombres bajo los pies (como en los MMORPG de Ragnarok): nivel + nombre; barra de vida si es tu objetivo o lo golpeaste.
// Arriba de la cabeza solo van los avisos: misión (! ?), globos de chat y carteles de venta.
function updTags() {
  // zonas de la pantalla con paneles: ningún nombre, globo ni signo se monta encima
  const w = innerWidth, h = innerHeight, q = QUESTS[S.q], vis = []; if (!updTags.z || (updTags.n = (updTags.n || 0) + 1) % 30 === 0) updTags.z = [...document.querySelectorAll('#menu,#quest,#me,#mapbox,#act>*,#chat,#jefeBar.on,#tramo,#vigBar')].map(n => n.getBoundingClientRect()).filter(r => r.width).map(r => [r.left, r.top, r.right, r.bottom]);
  for (const e of G.ents) {
    const tg = e.tag; if (!e.o.visible || !e.o.parent || dist(e, G.me) > 48 || e.dead || e === G.me && (e.inCombat > 0 || G.tgt && !G.tgt.dead && dist(G.tgt, e) < 6) || e.d && e.d.boss && e === G.tgt && $i('jefeBar') && $i('jefeBar').classList.contains('on')) { tg.style.display = 'none'; e.hd && (e.hd.style.display = 'none'); continue }
    const gy = e.o.position.y; _v.set(e.x, gy - .05, e.z).project(cam); if (_v.z > 1 || Math.abs(_v.x) > 1.1 || Math.abs(_v.y) > 1.1) { tg.style.display = 'none'; e.hd && (e.hd.style.display = 'none'); continue }
    tg.style.display = ''; tg.style.left = ((_v.x + 1) / 2 * w) + 'px'; tg.style.top = ((1 - _v.y) / 2 * h) + 'px';
    let html, head = '', cls;
    if (e.kind === 'mob') { const sel = G.tgt === e, show = sel || e.hitT && G.t - e.hitT < 6 || e.d.boss, dl = e.d.lv - S.L;
      cls = 'tag ' + (e.d.boss ? 'boss' : 'mob' + (dl >= 8 ? ' vh' : dl >= 4 ? ' hi' : dl <= -10 ? ' gr' : '')) + (sel ? ' sel' : '');
      if (e.d.rare) cls += ' rare';
      html = `<div class="mp" style="--e:${(ELEM_C[mobX(e.k).e] || '#c9c4b8')}"><i class="me"></i><b class="ml"><small>Nv</small>${e.d.lv}</b><span class="mn">${esc(e.name)}</span></div>` + (show ? `<div class="mb"><s></s><i></i></div>` : '') }
    else if (e.kind === 'npc') { cls = 'tag npc'; const mk = e.npc.id === 'ilsa' && q ? (S.qn >= q.n ? 'done' : 'new') : e.npc.id === 'oren' && S.L >= 10 && !ADV[S.cls] ? 'new' : '';
      head = mk ? `<span class="qm${mk === 'done' ? ' done' : ''}">${mk === 'done' ? '?' : '!'}</span>` : '';
      html = esc(e.name) + (e.npc.sub ? `<small>${esc(e.npc.sub)}</small>` : '') }
    else if (e === G.me) { cls = 'tag pl'; const ti = window.TITULOS && TITULOS.puesto(); html = esc(e.name) + `<small${ti ? ` style="color:${ti.c}!important"` : ''}>${esc(ti ? ti.n : (ADV[S.cls] || CL[S.cls]).n)}</small>` }
    else { cls = 'tag fk'; head = (e.bub && e.bubT > G.t ? `<span class="bub">${esc(e.bub)}</span>` : '') + (e.fk && e.fk.sit ? `<br><span class="vend">${esc(e.fk.sit)}</span>` : '');
      html = esc(e.name) + (e.fk && e.fk.cls && (CL[e.fk.cls] || ADV[e.fk.cls]) ? `<small>${esc((CL[e.fk.cls] || ADV[e.fk.cls]).n)}</small>` : '') }
    if (tg.className !== cls) tg.className = cls;
    if (tg._h !== html) { tg.innerHTML = html; tg._h = html; tg._w = 0 }
    if (e.kind === 'mob') { const bi = tg._h && tg.lastChild && tg.lastChild.className === 'mb' ? tg.lastChild : null; if (bi) { const k = Math.max(0, Math.min(1, e.hp / e.mhp)), n = performance.now(), dt = Math.min(.1, (n - (e._lt || n)) / 1000); e._lt = n;
        e._lag = e._lag == null || k > e._lag ? k : Math.max(k, e._lag - dt * (e._lag - k > .25 ? .9 : .45)); bi.lastChild.style.transform = `scaleX(${k})`; bi.firstChild.style.transform = `scaleX(${e._lag})` } }
    const dE = dist(e, G.me), pri = e === G.me ? 0 : e === G.tgt ? 1 : e.kind === 'mob' && e.d.boss ? 2 : e.kind === 'npc' ? 3 : e.kind === 'mob' && e.hitT && G.t - e.hitT < 6 ? 4 : 5 + dE / 100;
    if (pri >= 5 && e.kind === 'mob' && dE > (innerHeight < 500 ? 12 : 30)) { tg.style.visibility = 'hidden'; continue }
    vis.push({ tg, x: (_v.x + 1) / 2 * w, y: (1 - _v.y) / 2 * h, pri });
    if (head) { if (!e.hd) { e.hd = document.createElement('div'); e.hd.className = 'hd'; OV.appendChild(e.hd) }
      if (e.hd._h !== head) { e.hd.innerHTML = head; e.hd._h = head; e.hd._w = 0 }
      _v.set(e.x, gy + e.h + .1, e.z).project(cam); const hx = (_v.x + 1) / 2 * w, hy = (1 - _v.y) / 2 * h; e.hd.style.display = ''; e.hd.style.left = hx + 'px'; e.hd.style.top = hy + 'px'; vis.push({ tg: e.hd, x: hx, y: hy, pri: Math.max(2, pri + .5), sube: 1 }) }
    else if (e.hd) e.hd.style.display = 'none';
  }
  // Sin choques: si dos nombres se pisan, queda el más importante (tú, tu objetivo, el jefe, NPCs, el que golpeas, el más cercano).
  vis.sort((a, b) => a.pri - b.pri); const usados = [...updTags.z];
  for (const v of vis) { const tg = v.tg; if (!tg._w) { tg._w = tg.offsetWidth; tg._hh = tg.offsetHeight }
    const y0 = v.sube ? v.y - tg._hh : v.y, r = [v.x - tg._w / 2 - 3, y0 - 2, v.x + tg._w / 2 + 3, y0 + tg._hh + 2];
    const choca = v.pri > 1 && usados.some(u => r[0] < u[2] && r[2] > u[0] && r[1] < u[3] && r[3] > u[1]);
    tg.style.visibility = choca ? 'hidden' : ''; if (!choca) usados.push(r) }
  const aD = performance.now(), dD = Math.min(.12, (aD - (updTags.t || aD)) / 1000), topD = document.getElementById('vigBar') ? 124 : innerHeight < 500 ? 84 : 110; updTags.t = aD;
  for (let i = G.dmg.length - 1; i >= 0; i--) { const d = G.dmg[i]; d.t += dD; _v.copy(d.p).project(cam); const T_ = d.t / d.k, u = Math.min(1, T_ / .14);
    // golpe: entra a 2,3× y cae a 1 con un rebote corto; el crítico tiembla al entrar
    const pop = T_ < .14 ? 1.75 - .9 * (1 - Math.pow(1 - u, 3)) : T_ < .24 ? .85 + .15 * Math.sin((T_ - .14) / .1 * Math.PI / 2) : 1, sh = d.big && T_ < .22 ? (Math.random() - .5) * 7 : 0;
    const sube = 62 * (1 - Math.pow(1 - Math.min(1, T_ / .9), 2)) + d.dy;
    d.el.style.left = ((_v.x + 1) / 2 * w + d.dx * Math.min(1, T_ * 1.6) + sh) + 'px'; d.el.style.top = (Math.max(topD + d.dy * .45, (1 - _v.y) / 2 * h - sube) + sh * .6) + 'px'; d.el.style.opacity = T_ < .7 ? 1 : Math.max(0, 1 - (T_ - .7) / .3); d.el.style.transform = `translate(-50%,-50%) scale(${pop})`;
    if (T_ > 1) { d.el.remove(); G.dmg.splice(i, 1) } }
}
// Minimapa redondo centrado en el jugador (norte arriba). Los portales fuera de la vista quedan pegados al borde.
function drawMini() {
  const c = $i('mm'), g = c.getContext('2d'), W = G.W, me = G.me, N = 292, Rv = 46, s = N / 2 / Rv, F = W.foto, kx = (F ? F.width : 356) / W.W, kz = (F ? F.height : 356) / W.Hh;
  const P = (x, z) => [N / 2 + (x - me.x) * s, N / 2 + (z - me.z) * s];
  g.fillStyle = '#26364a'; g.fillRect(0, 0, N, N);
  const sx = (me.x - Rv + W.W / 2) * kx, sz = (me.z - Rv + W.Hh / 2) * kz; g.imageSmoothingEnabled = true;
  if (!F) g.filter = 'brightness(1.55) saturate(1.25)'; g.drawImage(F || W.mm, sx, sz, 2 * Rv * kx, 2 * Rv * kz, 0, 0, N, N); g.filter = 'none';
  const vg = g.createRadialGradient(N / 2, N / 2, N * .3, N / 2, N / 2, N / 2); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.22)'); g.fillStyle = vg; g.fillRect(0, 0, N, N);
  // cono de la cámara
  g.save(); g.translate(N / 2, N / 2); g.rotate(-G.yaw + Math.PI); const cg = g.createRadialGradient(0, 0, 0, 0, 0, 70); cg.addColorStop(0, 'rgba(255,255,220,.28)'); cg.addColorStop(1, 'rgba(255,255,220,0)');
  g.fillStyle = cg; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 70, -Math.PI / 2 - .55, -Math.PI / 2 + .55); g.closePath(); g.fill(); g.restore();
  for (const p of W.mp.portales) { let [x, y] = P(p.x, p.z); const dx = x - N / 2, dy = y - N / 2, L = Math.hypot(dx, dy), out = L > N / 2 - 12; if (out) { x = N / 2 + dx / L * (N / 2 - 12); y = N / 2 + dy / L * (N / 2 - 12) }
    g.fillStyle = '#7fd8ff'; g.shadowColor = '#7fd8ff'; g.shadowBlur = 10; g.beginPath(); g.arc(x, y, out ? 6 : 8, 0, TAU); g.fill(); g.shadowBlur = 0; g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke() }
  for (const e of G.ents) { if (e === me || e.dead) continue; const [x, y] = P(e.x, e.z); if (Math.hypot(x - N / 2, y - N / 2) > N / 2 - 4) continue;
    const boss = e.kind === 'mob' && e.d.boss; g.fillStyle = e.kind === 'mob' ? (boss ? '#ff9a1f' : e === G.tgt ? '#ffffff' : '#ff4d4d') : e.kind === 'npc' ? '#ffd34a' : '#9fd0ff';
    const r = e.kind === 'mob' ? (boss ? 8 : 4) : 5; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.lineWidth = 1.5; g.strokeStyle = 'rgba(0,0,0,.7)'; g.stroke() }
  const d = me.dest || G.goal; if (d && (!G.goal || G.goal.map === G.map || me.dest)) { const [x, y] = P(d.x, d.z); g.strokeStyle = 'rgba(126,224,160,.95)'; g.setLineDash([7, 5]); g.lineWidth = 3; g.beginPath(); g.moveTo(N / 2, N / 2); g.lineTo(x, y); g.stroke(); g.setLineDash([]) }
  g.save(); g.translate(N / 2, N / 2); g.rotate(-me.face + Math.PI); g.fillStyle = '#7ee0a0'; g.strokeStyle = '#06210f'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, -14); g.lineTo(10, 10); g.lineTo(0, 5); g.lineTo(-10, 10); g.closePath(); g.fill(); g.stroke(); g.restore();
  $i('coords').textContent = `${Math.round(me.x + W.W / 2)}, ${Math.round(W.Hh / 2 - me.z)}`;
}

// Árboles entre la cámara y el personaje se ocultan (como en los MMORPG de vista aérea), así nunca pierdes de vista a tu héroe.
const _hide = new T.Matrix4().makeScale(0, 0, 0);
// Rendimiento: celdas de pasto y decoración lejos del jugador no se dibujan (las fuera de cámara ya las descarta three).
function cullDeco() {
  const me = G.me, rg = PASTO_U.uR.value + 12;
  for (const im of G.W.g.children) { const u = im.userData; if (!u.cc || u.items) continue; const f = u.far < 0 ? rg : u.far; const d = Math.hypot(u.cc[0] - me.x, u.cc[1] - me.z); im.visible = !f || d < f; if (u.N) im.count = Math.ceil(u.N * PASTO_RALO(Math.max(0, d - 13))) }
}
// Celular: los salones y el héroe son escenas livianas y a pantalla completa; se dibujan a la resolución real de la pantalla
// (hasta 2,5) para que el ítem y los bordes se vean nítidos sin suavizado por hardware. Al cerrar vuelve la del mundo.
function nitidezMenu(on) {
  if (!GFX.movil || !!GFX.prMenu === on) return;
  if (on) { GFX.prMenu = R.getPixelRatio(); R.setPixelRatio(Math.max(GFX.prMenu, Math.min(devicePixelRatio || 1, 2.5))) } else { R.setPixelRatio(GFX.prMenu); GFX.prMenu = 0 }
  dispatchEvent(new Event('resize'));
}
// Calidad automática: si durante 3 s el juego va bajo 40 fps, baja un escalón (resolución → sombras chicas y menos pasto → sin sombras).
const AUTO = { t: 0, n: 0, espera: 4 };
function autoCalidad(rdt) {
  if (document.hidden || AUTO.fija || GFX.nivel >= (GFX.cal === 'ultra' ? 1 : 3)) return;   /* en Ultra sólo puede bajar un paso de resolución: la fluidez manda */ if (enMenu()) { AUTO.t = AUTO.n = 0; return }   // con un menú abierto no se toca: cada cambio congela un momento
  AUTO.t += rdt; AUTO.n++; if (AUTO.t < 3) return;
  const fps = AUTO.n / AUTO.t; AUTO.t = 0; AUTO.n = 0; if (AUTO.espera > 0) { AUTO.espera--; return }
  // si bajar la resolución no ayudó, es el equipo el que va fijo (ahorro de batería a 30 fps): se devuelve la nitidez y no se insiste
  if (GFX.nivel === 1 && fps < 40 && fps < AUTO.antes * 1.08) { GFX.nivel = 0; AUTO.fija = true; R.setPixelRatio(GFX.pr); dispatchEvent(new Event('resize')); return }
  if (fps >= 40) return; AUTO.antes = fps; GFX.nivel++; AUTO.espera = 1;
  const piso = 1;   // nunca por debajo de 1: bajo eso el mundo se ve pixelado
  if (GFX.nivel === 1) { R.setPixelRatio(Math.max(piso, GFX.pr * .78)); dispatchEvent(new Event('resize')) }
  if (GFX.nivel === 2) { sun.shadow.mapSize.set(1024, 1024); sun.shadow.map && (sun.shadow.map.dispose(), sun.shadow.map = null); R.shadowMap.type = T.PCFShadowMap; PASTO_U.uR.value = 30; R.setPixelRatio(Math.max(1, GFX.pr * .66)); dispatchEvent(new Event('resize')) }
  if (GFX.nivel === 3) { sun.castShadow = false; PASTO_U.uR.value = 24 }   // último recurso: sin sombras (la mitad de los dibujos)
  console.info('calidad automática → nivel', GFX.nivel, Math.round(fps) + ' fps');
}
function huecoTick() { const h = KIT.HUECO.value, me = G.me; cam.updateMatrixWorld(); _hv.set(me.x, me.o.position.y + 1.1, me.z).applyMatrix4(cam.matrixWorldInverse); h.set(_hv.x, _hv.y, _hv.z, G.cine ? 0 : 2.5) }
const _hv = new T.Vector3();
function occlude() {
  cam.updateMatrixWorld(); _frus.setFromProjectionMatrix(_frM.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
  const me = G.me, ax = me.x, az = me.z, bx = cam.position.x, bz = cam.position.z, dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1;
  // de cada celda de árboles se dibujan sólo los que la cámara ve (más 12 m, por las sombras que entran al cuadro); a los lejanos, sin hojas sueltas
  const fg = scene.fog ? scene.fog.far + 10 : 1e9, lh = GFX.movil ? 30 : 44;
  for (const im of G.W.g.children) { const u = im.userData, it = u.items; if (!it) continue; const C = im.instanceColor;
    if (!u.idx) { u.idx = Int32Array.from(it, (_, i) => i); u.n = it.length; u.col = C && C.array.slice(); u.hoja = /follaje/.test(im.material.name || ''); u.tmp = new Int32Array(it.length) }
    let n = 0, ch = false; const md = u.hoja ? lh : fg;
    for (let i = 0; i < it.length; i++) { const p = it[i], ex = p.x - ax, ez = p.z - az; if (ex * ex + ez * ez > md * md) continue;
      const t = (ex * dx + ez * dz) / L2; if (t > -.1 && t < 1.2) { const qx = ax + dx * t - p.x, qz = az + dz * t - p.z; if (qx * qx + qz * qz < 14 + t * 16) continue }
      _aS.center.set(p.x, p.m.elements[13] + 3, p.z); if (!_frus.intersectsSphere(_aS)) continue;
      if (u.idx[n] !== i) ch = true; u.tmp[n++] = i }
    if (!ch && n === u.n) continue; const k = u.tmp; u.tmp = u.idx; u.idx = k; u.n = n; im.count = n; im.visible = n > 0;
    for (let i = 0; i < n; i++) { im.setMatrixAt(i, it[k[i]].m); if (C) { const a = k[i] * 3, b = i * 3; C.array[b] = u.col[a]; C.array[b + 1] = u.col[a + 1]; C.array[b + 2] = u.col[a + 2] } }
    im.instanceMatrix.needsUpdate = true; if (C) C.needsUpdate = true }
}
const _aS = new T.Sphere(new T.Vector3(), 12);
// ---------------- entrada ----------------
const ray = new T.Raycaster(), mouse = new T.Vector2();
let drag = null;
function pick(cx, cy) {
  let best = null, bd = 42; for (const e of G.ents) { if (e === G.me || e.dead || !e.o.visible || e.kind === 'fake') continue; _v.set(e.x, e.o.position.y + e.h * .55, e.z).project(cam); if (_v.z > 1) continue;
    const d = Math.hypot((_v.x + 1) / 2 * innerWidth - cx, (1 - _v.y) / 2 * innerHeight - cy); if (d < bd) { bd = d; best = e } } return best;
}
function clickAt(cx, cy) {
  if (!G.started || G.me.dead) return; const e = pick(cx, cy);
  if (e && e.kind === 'mob') { G.tgt = e; G.me.attacking = true; G.me.dest = null; G.goal = null; return updHud(true) }
  if (e && e.kind === 'npc') { G.goal = Object.assign(npcPos(e.npc.id), { x: e.x + Math.sin(e.face) * 2, z: e.z + Math.cos(e.face) * 2 }); G.me.attacking = false; return }
  mouse.set(cx / innerWidth * 2 - 1, -(cy / innerHeight) * 2 + 1); ray.setFromCamera(mouse, cam); const hit = ray.intersectObject(G.W.ground)[0];
  if (hit) { G.me.dest = { x: hit.point.x, z: hit.point.z }; G.me.attacking = false; G.goal = null; G.qauto && setQAuto(false); marker(hit.point) }
}
let mk = null;
function marker(p) { if (!mk) { mk = new T.Mesh(new T.RingGeometry(.35, .5, 24), new T.MeshBasicMaterial({ color: 0x7ee0a0, transparent: true, depthWrite: false })); mk.rotation.x = -Math.PI / 2; root.add(mk) } mk.position.set(p.x, p.y + .05, p.z); mk.userData.t = 1; mk.parent || root.add(mk) }
const CVS = $i('cv');
CVS.addEventListener('contextmenu', e => e.preventDefault());
// Dos dedos sobre el mundo = pellizco: acerca o aleja la CÁMARA del juego (nunca la página). Un dedo: tocar o girar.
const DEDOS = new Map(); let pinza = null;
const zoomA = z => { G.zoom = Math.max(.45, Math.min(1.7, z)) };
CVS.addEventListener('pointerdown', e => { DEDOS.set(e.pointerId, { x: e.clientX, y: e.clientY }); CVS.setPointerCapture(e.pointerId);
  if (DEDOS.size === 2) { const [a, b] = [...DEDOS.values()]; pinza = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, z: G.zoom }; drag = null; return }
  if (DEDOS.size === 1) drag = { x: e.clientX, y: e.clientY, b: e.button, m: 0, id: e.pointerId } });
CVS.addEventListener('pointermove', e => { const p = DEDOS.get(e.pointerId); if (p) { p.x = e.clientX; p.y = e.clientY }
  if (pinza && DEDOS.size >= 2) { const [a, b] = [...DEDOS.values()]; zoomA(pinza.z * pinza.d / (Math.hypot(a.x - b.x, a.y - b.y) || 1)); return }
  if (!drag || drag.id !== e.pointerId) return; const dx = e.clientX - drag.x; drag.m += Math.abs(dx) + Math.abs(e.clientY - drag.y); if (drag.b === 2 || drag.m > 14) G.yaw -= dx * .006; drag.x = e.clientX; drag.y = e.clientY });
const finDedo = e => { DEDOS.delete(e.pointerId); if (pinza) { if (!DEDOS.size) pinza = null; drag = null; return }
  if (e.type === 'pointerup' && drag && drag.id === e.pointerId && drag.b === 0 && drag.m < 14) clickAt(e.clientX, e.clientY); drag = null };
CVS.addEventListener('pointerup', finDedo); CVS.addEventListener('pointercancel', finDedo);
// La página nunca se agranda con el pellizco ni con doble toque (Safari ignora user-scalable=no)
for (const ev of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(ev, e => e.preventDefault(), { passive: false });
document.addEventListener('touchmove', e => { if (e.touches.length > 1 || e.scale && e.scale !== 1) e.preventDefault() }, { passive: false });
let _ultToque = 0; document.addEventListener('touchend', e => { const t = Date.now(); if (t - _ultToque < 320 && e.target === CVS) e.preventDefault(); _ultToque = t }, { passive: false });
document.addEventListener('dblclick', e => e.preventDefault(), { passive: false });
CVS.addEventListener('wheel', e => { G.zoom = Math.max(.45, Math.min(1.7, G.zoom * (e.deltaY > 0 ? 1.1 : .9))) }, { passive: true });
addEventListener('keydown', e => {
  if (!G.started || e.target.tagName === 'INPUT') return; const k = e.key.toLowerCase(); G.keys[k] = true;
  if (k >= '1' && k <= '6') useSkill(+k - 1); else if (k === 'f') drink(); else if (k === 't') toggleAuto(); else if (k === 'i') bolsa(); else if (k === 'm' && typeof PROG === 'undefined') mapaMundo(); else if (k === 'v') vestir(); else if (k === ' ') { e.preventDefault(); atkBtn() } else if (k === 'b') bestiario(); else if (k === 'o') eventos();
  else if (k === 'escape') { $i('win').hidden = true; closeDlg(); G.tgt = null } else if (k === 'tab') { e.preventDefault(); G.tgt = nearestMob(30); G.me.attacking = !!G.tgt }
});
addEventListener('keyup', e => G.keys[e.key.toLowerCase()] = false);

// ---------------- bucle ----------------
function updMe(dt) {
  const me = G.me, m = stats(); me.mvNow = false;
  me.acd = (me.acd || 0) - dt; me.inCombat = (me.inCombat || 0) - dt;
  if (!me.dead) { me.sp = Math.min(m.sp, me.sp + m.sp * (.012 + (me.inCombat > 0 ? 0 : .02)) * (1 + (m.spReg || 0)) * dt); if (me.inCombat <= 0) me.hp = Math.min(m.hp, me.hp + m.hp * .035 * (1 + (m.regen || 0)) * dt) }
  if (me.dead) return;
  // portales
  for (const p of G.W.mp.portales) if (Math.hypot(me.x - p.x, me.z - p.z) < 2.2) { travel(p.a, p.tx, p.tz); return }
  // teclado (relativo a la cámara)
  const K = G.keys; let kx = (K.d ? 1 : 0) - (K.a ? 1 : 0), kz = (K.s ? 1 : 0) - (K.w ? 1 : 0); if (G.joy) { kx = G.joy.x; kz = G.joy.y } if (K.q) G.yaw += dt * 1.8; if (K.e) G.yaw -= dt * 1.8;
  if (kx || kz) { const c = Math.cos(G.yaw), s = Math.sin(G.yaw), wx = kx * c + kz * s, wz = -kx * s + kz * c; me.dest = { x: me.x + wx * 3, z: me.z + wz * 3 }; me.attacking = false; G.goal = null; if (G.qauto) setQAuto(false) }
  // pasado el impacto, el golpe se puede cortar para caminar, encadenar el siguiente o lanzar una habilidad
  if (me.act && golpeCorta(me.act) && (kx || kz || me.dest || me.queued != null || me.attacking && me.acd <= 0)) me.act = null;
  if (me.act) { me.mv += (0 - me.mv) * Math.min(1, dt * 10); return }
  if (me.queued != null) { const i = me.queued; me.queued = null; useSkill(i) }
  const t = G.tgt && !G.tgt.dead ? G.tgt : null;
  if (me.pend != null && !G.sks[me.pend]) me.pend = null;
  if (me.pend != null && t) { const k = G.sks[me.pend], rng = ['proj', 'zona', 'control', 'debuff'].includes(k.s.t) ? 10 : k.s.t === 'carga' ? 7 : Math.max(m.range, 2.6);
    if (dist(me, t) > rng) stepTo(me, t.x, t.z, dt, m.spd); else useSkill(me.pend) }
  else if (me.attacking && t) { if (dist(me, t) > m.range) stepTo(me, t.x, t.z, dt, m.spd); else { me.face = lerpA(me.face, Math.atan2(t.x - me.x, t.z - me.z), Math.min(1, dt * 14)); if (me.acd <= 0) basicAttack() } }
  else if (me.dest) { if (stepTo(me, me.dest.x, me.dest.z, dt, m.spd)) me.dest = null }
  me.mv += ((me.mvNow ? 1 : 0) - me.mv) * Math.min(1, dt * 10);
}
// Cerebro del AUTO y de la caminata a la misión (piensa 5 veces por segundo).
function think() {
  const me = G.me; if (me.dead) return; const m = stats();
  if (G.qauto) questPlan();
  const walking = goalTick();
  const hunting = G.auto || (G.qauto && G.hunt);
  if (hunting && !walking) {
    if (!G.tgt || G.tgt.dead) { G.tgt = nearestMob(G.hunt ? 999 : 60, G.hunt) || (G.hunt ? null : nearestMob(999)); me.attacking = !!G.tgt; me.dest = null
      if (!G.tgt && !me.dest) { const p = freeSpot(5); me.dest = { x: p.x, z: p.z } } }
    else me.attacking = true;
  }
  if ((G.auto || G.qauto) && me.hp < m.hp * .45) drink();
  if (hunting && G.tgt && me.queued == null && dist(me, G.tgt) < 10) {   // con un golpe en curso la habilidad queda en cola: a velocidad alta casi nunca hay un hueco
    for (let i = 0; i < G.sks.length; i++) { const k = G.sks[i]; if (!k || S.L < k.un || G.cds[i] > G.t || me.sp < k.r.sp + 4) continue; const t = k.s.t;
      if (t === 'cura' && me.hp > m.hp * .6) continue; if (t === 'mov') continue; if ((t === 'area' || t === 'invoca') && dist(me, G.tgt) > 3.2) continue;
      if (['golpe', 'remate', 'carga'].includes(t) && dist(me, G.tgt) > Math.max(m.range, 2.6) + .5) continue; useSkill(i); break }
  }
}
function chatter(dt) {
  G.chatT -= dt; if (G.chatT < 0) { G.chatT = rnd(6, 14); const fk = G.ents.filter(e => e.kind === 'fake' && dist(e, G.me) < 45); if (fk.length) { const e = fk[Math.floor(Math.random() * fk.length)]; e.bub = FRASES[Math.floor(Math.random() * FRASES.length)]; e.bubT = G.t + 4.5; log(e.name + ': ' + e.bub, '') } }
  G.wordT -= dt; if (G.wordT < 0) { G.wordT = rnd(18, 35); const n = NOMBRES[Math.floor(Math.random() * NOMBRES.length)];
    log(['[Mundo] ' + n + ' refinó su Espada Rúnica a +' + (7 + Math.floor(Math.random() * 3)) + '!', '[Mundo] ' + n + ' derrotó a Colmillo Gris en el Bosque Umbrío.', '[Mundo] El Brotín Dorado fue visto en las Praderas de Lumen.'][Math.floor(Math.random() * 3)], 'wd') }
}
let last = performance.now(), tAll = 0, frame = 0;
const _frus = new T.Frustum(), _frM = new T.Matrix4(), _frS = new T.Sphere();
function loop(now) {
  requestAnimationFrame(loop); const rdt = Math.min(.12, (now - last) / 1000); last = now; if (!G.started) return; const dt = typeof JUGO !== 'undefined' ? JUGO.escala(rdt) : rdt; tAll += dt; G.t = tAll; frame++;
  const me = G.me, t = tAll;
  for (const f of G.wticks) f(t); JEFES.todo(dt);
  updMe(dt); placeEnt(me); charTick(me, t, dt);
  G.think -= dt; if (G.think <= 0) { G.think = .2; think() }
  _frus.setFromProjectionMatrix(_frM.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
  for (const e of G.ents) { if (e === me) continue; const de = dist(e, me), near = de < 70; _frS.center.set(e.x, e.o.position.y + 1.2, e.z); _frS.radius = 3.2;
    e.o.visible = near && !(G.cine && e !== G.me) && _frus.intersectsSphere(_frS) && !(e.kind === 'mob' && e.dead && e.deadT > (e.glb ? 2.2 : .7));
    // sombras sólo de quien está cerca (cada sombra es otro dibujo de todo el personaje)
    const sh = de < (GFX.movil ? 18 : 26); if (e._sh !== sh && e.o.visible) { e._sh = sh; e.o.traverse(n => { if (n.isMesh) n.castShadow = sh && daSombra(n) }) }
    // el contorno de los lejanos no se nota y es otro dibujo de cada pieza
    if (e.o.visible) { const cn = de < (GFX.movil ? 13 : 24) || !!(e.d && e.d.boss), kc = (cn ? 1 : 0) + '|' + (e.P ? e.P.g.id : e.o.children.length); if (e._cn !== kc) { e._cn = kc; e.o.traverse(n => { if (n.userData.contorno) n.visible = cn }) } }
    if (e.kind === 'mob') { if (near || e.dead) { mobTickAI(e, dt, t); if (!e.dead && near) { separar(e, dt); placeEnt(e) } } } else { if (e.kind === 'fake') fakeTick(e, dt, t); else if (e.tick) e.tick(dt, t); placeEnt(e); if (near) charTick(e, t, dt) } }
  fxTick(dt); chatter(dt);
  if (mk && mk.userData.t > 0) { mk.userData.t -= dt * 1.4; mk.material.opacity = Math.max(0, mk.userData.t); mk.scale.setScalar(1 + (1 - mk.userData.t) * .6) }
  if (G.dlgNpc && G.dlgNpc !== 'x') { const n = G.ents.find(e => e.kind === 'npc' && e.name === G.dlgNpc.split(' · ')[0]); if (n && dist(n, me) > 7) closeDlg() }
  // cámara
  if (typeof JUGO !== 'undefined') { JUGO.tick(dt, rdt); if (G.cine) ASCENSO.camara(me, rdt); else JUGO.camara(me, rdt) } else {
  const tgY = me.o.position.y + 1.35, D = 20 * G.zoom, pitch = Math.max(.3, Math.min(1.0, .66 + (G.zoom - 1) * .42));
  cam.position.set(me.x + Math.sin(G.yaw) * Math.cos(pitch) * D, tgY + Math.sin(pitch) * D, me.z + Math.cos(G.yaw) * Math.cos(pitch) * D); cam.lookAt(me.x, tgY + 1.6, me.z) }
  avisosTick(dt); AMB_U.uT.value += dt; AMB_U.uP.value.set(me.x, me.o.position.y, me.z); cieloM && (cieloM.position.copy(cam.position), cieloM.rotation.y += dt * .0025); sun.position.set(me.x + 38, me.o.position.y + 31, me.z + 22); /* sol más bajo (≈35°): sombras largas */ PASTO_U.uP.value.set(me.x, me.o.position.y, me.z); sun.target.position.set(me.x, me.o.position.y, me.z);
  ringTick(dt); eventTick(dt);
  nitidezMenu(typeof SALON !== 'undefined' && SALON.abierto || typeof HEROE !== 'undefined' && HEROE.abierto);
  // el mapa de sombras se rehace un cuadro sí y otro no: es un tercio de los dibujos y no se distingue
  { const mn = typeof SALON !== 'undefined' && SALON.abierto || typeof HEROE !== 'undefined' && HEROE.abierto; R.shadowMap.autoUpdate = mn; if (!mn && (frame & 1 || rdt > .1)) R.shadowMap.needsUpdate = true }
  autoCalidad(rdt);   // antes de dibujar: cambiar la resolución borra el lienzo y, si iba después, se veía un pantallazo negro
  if (typeof SALON !== 'undefined' && SALON.abierto) SALON.render(rdt, t); else if (typeof HEROE !== 'undefined' && HEROE.abierto) HEROE.render(rdt, t); else { if (G.calT && !--G.calT && typeof CALIENTA !== 'undefined') CALIENTA(); POST.render(); updTags() } updHud();
  if (G.vestirLuego && !enMenu()) dressMe(); if (G.portWait != null && !enMenu() && --G.portWait <= 0) { G.portWait = null; const p = retratoMio(); if (p) $i('pimg').src = p; else G.portWait = 40 }
  huecoTick(); G.mmT -= dt; if (G.mmT <= 0) { G.mmT = .15; drawMini(); cullDeco() } if (frame % 3 === 0) occlude();
  G.saveT -= dt; if (G.saveT <= 0) { G.saveT = 10; save() }
}
requestAnimationFrame(loop);

// ---------------- guardar / empezar ----------------
// Los personajes viven en 'elarion_heroes' (hasta 4). 'elarion_mmo' guarda además el último que jugaste.
const GUARDADOS = {
  lista() { let L = []; try { L = JSON.parse(localStorage.getItem('elarion_heroes')) || [] } catch (e) {}
    const v = load(); if (v && v.cls) { v.id = v.id || 'h0'; const i = L.findIndex(h => h.id === v.id); if (i < 0) { L.unshift(v); try { this.guarda(L) } catch (e) {} } else if ((v.vis || 0) > (L[i].vis || 0)) L[i] = v }
    return L.sort((a, b) => (b.vis || 0) - (a.vis || 0)) },
  escribe() { localStorage.setItem('elarion_mmo', JSON.stringify(S)); this.pone(S) },
  guarda(L) { localStorage.setItem('elarion_heroes', JSON.stringify(L)) },
  pone(h) { const L = this.lista().filter(x => x.id !== h.id); L.unshift(h); this.guarda(L) },
  borra(id) { const L = this.lista().filter(h => h.id !== id), v = load(); if (v && (v.id || 'h0') === id) localStorage.removeItem('elarion_mmo'); this.guarda(L) },
  ropa(h) { return conAlas(Object.assign(DEF_O(), h.o), h) },
  nuevo(name, cls) { return { id: Date.now().toString(36), name, cls, L: 1, xp: 0, z: 300, cris: 3000, pots: 10, plR: 2, plE: 5, mats: {}, q: 0, qn: 0, o: DEF_O(), own: {}, save: 'lumen', map: 'lumen', seen: { lumen: 1 } } },
};
function save() { if (S) try { S.x = G.me.x; S.z2 = G.me.z; S.vis = Date.now(); S.id = S.id || Date.now().toString(36); GUARDADOS.escribe() } catch (e) {
    // sin espacio: los retratos del bestiario se vuelven a dibujar solos, la partida no. Se sueltan ellos y se intenta de nuevo.
    try { localStorage.removeItem('elarion_ports'); GUARDADOS.escribe() } catch (x) { if (!save.mal) { save.mal = 1; console.error('guardar', x); toast('No se pudo guardar: el navegador no tiene espacio para Elarion.') } return false } }
  save.mal = 0; return !!S }
function load() { try { return JSON.parse(localStorage.getItem('elarion_mmo')) } catch (e) { return null } }
async function begin(data) {
  const vis0 = data.vis; S = data; if (!S.qv) { if (S.q >= 3) S.q += 2; S.qv = 1 }   // dos misiones nuevas antes de «Un nuevo camino»: quien ya iba más allá sigue donde estaba
  S.own = S.own || {}; S.seen = S.seen || { lumen: 1 }; S.kills = S.kills || {}; if (ADV[S.cls] && S.regalo !== S.cls) otorgaClase(S.cls); $i('start').hidden = true; INICIO.fuera(); TINTA.clase(S.cls);
  const mp0 = MAPAS[S.map] || MAPAS.lumen; if (mp0.estacion) mp0.lv = String(Math.max(20, S.L)); showLoad(mp0.n, mp0.lv ? 'Nivel ' + mp0.lv : 'Ciudad · zona segura', MAPAS[S.map] ? S.map : 'lumen'); const step = loadStep;
  step(.1, 'Cargando el cuerpo y los conjuntos…');
  const pre = [EPIC.cuerpo, heroeOf(S.cls, S.o) || EPIC.sets + setOf(S.cls, S.o) + '.glb', 'modelos/sets/paladin.glb', 'modelos/sets/berserker.glb', 'modelos/sets/clerigo.glb', 'modelos/sets/servicio.glb', 'modelos/sets/monje.glb', 'modelos/sets/kimono.glb', 'modelos/sets/guardian.glb'];
  let n = 0; await Promise.all(pre.map(u => loadGLB(u).catch(() => null).then(() => step(.1 + .7 * (++n / pre.length), 'Cargando modelos… ' + n + '/' + pre.length))));
  step(.85, 'Creando tu personaje…'); MOBGLB.env = envMap();
  const me = newEnt('pc', S.name, 0, 0); me.tag.className = 'tag pl'; me.buf = {}; G.me = me; G.ents = [me];
  await dressEnt(me, S.cls, conAlas(Object.assign({}, S.o))); me.h = 2.4;
  const m = stats(); me.hp = m.hp; me.sp = m.sp;
  step(.9, 'Levantando el mundo (casas, murallas, árboles)…'); await KIT.load(); await KIT.load(KIT.falta(S.map));
  step(.97, 'Levantando el mundo…');
  $i('pname').textContent = S.name; $i('pcls').textContent = (ADV[S.cls] || CL[S.cls]).n;
  ['me', 'mapbox', 'quest', 'act', 'menu', 'xpbar'].forEach(i => $i(i).hidden = false); buildMenu();
  hotbar(); const mp = MAPAS[S.map] || MAPAS.lumen; const sx = MAPAS[S.map] && S.x != null ? S.x : mp.spawn[0], sz = MAPAS[S.map] && S.z2 != null ? S.z2 : mp.spawn[1];
  changeMap(MAPAS[S.map] ? S.map : 'lumen', sx, sz); hideLoad(); G.started = true; G.portWait = 30; if (ADV[S.cls]) $i('pimg').src = 'ui/ico/ap/cabeza_c_' + S.cls + '.webp'; setTimeout(() => { if (G.portWait != null && !$i('pimg').getAttribute('src')) { const p = retratoMio(); if (p) { $i('pimg').src = p; G.portWait = null } } }, 1500); document.body.classList.add('enjuego'); if (!$i('gira')) { const gd = document.createElement('div'); gd.id = 'gira'; gd.innerHTML = '<div>↻<br>Gira el teléfono<br><small style="font-weight:500;opacity:.7">Elarion se juega en horizontal</small></div>'; document.body.appendChild(gd) }
  log('Bienvenido a Elarion, ' + S.name + '. Habla con la Capitana Ilsa (!) o toca la misión de la izquierda.', 'sys');
  regreso(vis0);
}
// Recompensa de regreso: lo que tu personaje juntó mientras no estabas. Con tope de 8 h, para que jugar siga valiendo más que estar fuera.
function regreso(vis) {
  const h = vis ? (Date.now() - vis) / 3.6e6 : 0; if (h < .25) return; const hr = Math.min(8, h);
  const xp = Math.round(expNivel(S.L) * .05 * hr), zn = Math.round((25 + S.L * 9) * hr * 4);
  const fmt = n => n.toLocaleString('es'), tt = hr >= 1 ? Math.floor(hr) + ' h ' + Math.round((hr % 1) * 60) + ' min' : Math.round(hr * 60) + ' min';
  const d = document.createElement('div'); d.id = 'regreso';
  d.innerHTML = `<div class="rg"><small>Mientras no estabas · ${tt}${h > 8 ? ' (máx. 8 h)' : ''}</small><h3>De vuelta en Elarion</h3>
    <p>Tu personaje siguió entrenando en ${esc((MAPAS[S.map] || MAPAS.lumen).n)}.</p>
    <div class="rgf"><span><b>+${fmt(xp)}</b><i>EXP</i></span><span><b>+${fmt(zn)}</b><i>Zeny</i></span></div>${AGENDA.resumen()}
    <button class="go">Recibir</button></div>`;
  document.body.appendChild(d); d.querySelector('button').onclick = () => { gainXp(xp); S.z += zn; save(); updHud(true); log('Recompensa de regreso: +' + fmt(xp) + ' EXP, +' + fmt(zn) + ' zeny.', 'sys'); d.remove() };
}
INICIO.heroes(); PORTADA.abre();
window.JUEGO = { G, get S() { return S }, changeMap, talk, toggleAuto, setQAuto, useSkill };
