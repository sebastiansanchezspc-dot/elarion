// anima.js — movimiento de los personajes (se carga después de motor.js y antes de juego.js).
// Cómo funciona:
//  · Pies clavados: cada pose dice DÓNDE va cada pie (pL/pR, metros del modelo desde el pie en reposo) y cómo gira (rL/rR = [punta abajo, girar, ladear]);
//    las rodillas se resuelven solas. El cuerpo puede agacharse, girar o estirarse sin que los pies patinen.
//  · Correr y caminar: apoyo, empuje, vuelo y zancada; el pie en el suelo avanza exactamente lo que avanza el personaje.
//  · Golpes: preparación → impacto → sostén → vuelta. La cadera arranca primero y la mano llega al final (RETRASO).
//  · Nada salta: al cambiar de acción la diferencia con la pose anterior se disuelve.
// Giros: brazo al frente = x negativo; abrir brazo izquierdo = z+, derecho = z-; tronco adelante = x+; girar a la izquierda = y+.
// 'fk' = 1 vuelve a mandar con ulL/llL… (sentado, caído). 'giro' = vuelta de cuerpo entero.
const TAU_ = Math.PI * 2;
const REF_PIERNA = .518;   // pierna del héroe con que se escribieron las poses: los demás cuerpos escalan desde ahí

// ---------------- pose → huesos ----------------
const _ikQ = new T.Quaternion(), _ikQ2 = new T.Quaternion(), _ikQ3 = new T.Quaternion(), _ikM = new T.Matrix4(), _ikInv = new T.Matrix4(), _ikE = new T.Euler(),
  _ikD = new T.Vector3(), _ikN = new T.Vector3(), _ikX = new T.Vector3(), _ikA = new T.Vector3(), _ikH = new T.Vector3(), _ikK = new T.Vector3(), _ikP = new T.Vector3(), _ikZ = new T.Vector3(), _ABAJO = new T.Vector3(0, -1, 0);
const _base = (d, n, q) => { _ikX.crossVectors(d, n).normalize(); _ikZ.crossVectors(_ikX, d).normalize(); return q.setFromRotationMatrix(_ikM.makeBasis(_ikX, d, _ikZ)) };
// Medidas de las piernas en reposo, en el marco del personaje (una vez por cuerpo).
function piernas(P) {
  const E = P.E; for (const k of BORD) { const b = E.bones[BK[k]]; b && b.quaternion.copy(b.userData.q0) }
  P.sc.position.set(0, E.sdY || 0, 0); P.sc.rotation.y = Math.PI; P.g.updateWorldMatrix(true, true);
  const gi = P.g.getWorldQuaternion(new T.Quaternion()).invert(), o = {};
  for (const s of ['L', 'R']) {
    const b = ['ul', 'll', 'f'].map(k => E.bones[BK[k + s]]); if (b.some(x => !x)) return P.pie = { no: 1 };
    const p = b.map(x => P.g.worldToLocal(x.getWorldPosition(new T.Vector3()))), q = b.map(x => x.getWorldQuaternion(new T.Quaternion()).premultiply(gi));
    const B = [0, 1].map(i => { const d = p[i + 1].clone().sub(p[i]).normalize(); return _base(d, new T.Vector3(0, 0, 1), new T.Quaternion()).invert().multiply(q[i]) });
    o[s] = { b, A: p[2], l1: p[0].distanceTo(p[1]), l2: p[1].distanceTo(p[2]), B, qf: q[2], alto: p[2].y };
  }
  o.Lg = o.L.l1 + o.L.l2; o.k = o.Lg / REF_PIERNA; return P.pie = o;
}
applyPose = function (P, pose) {
  const E = P.E, I = P.pie || piernas(P), fk = I.no ? 1 : Math.max(0, Math.min(1, pose.fk ? pose.fk[0] : 0)), kr = I.no ? 1 : I.k + (1 - I.k) * fk;
  const r = pose.root || Z3, giro = pose.giro ? pose.giro[1] : 0, L = P.lift ? P.lift + Math.sin(performance.now() / 650) * .035 : 0;
  P.sc.position.set(r[0] * kr, r[1] * kr + L + (E.sdY || 0), r[2] * kr); P.sc.rotation.y = Math.PI + giro;
  P.g.getWorldQuaternion(_C); if (giro) _C.multiply(_ikQ.setFromAxisAngle(_ikX.set(0, 1, 0), giro)); const acc = {};
  for (const k of BORD) { const b = E.bones[BK[k]]; if (!b) continue; b.quaternion.copy(b.userData.q0); const A = acc[BPAR[k]] || null, v = pose[k];
    if (fk <= 0 && /^(ul|ll|f)[LR]$/.test(k)) continue;
    if (v && (v[0] || v[1] || v[2])) { const qc = new T.Quaternion().setFromEuler(_e3.set(v[0], v[1], v[2], 'YXZ'));
      const F = A ? _C.clone().multiply(A) : _C.clone(), Mw = F.clone().multiply(qc).multiply(F.invert());
      b.parent.getWorldQuaternion(_pq); b.quaternion.premultiply(_pq.clone().invert().multiply(Mw).multiply(_pq)); acc[k] = A ? A.clone().multiply(qc) : qc }
    else acc[k] = A }
  if (fk >= 1) return;
  // piernas: el pie va a su sitio y la rodilla se dobla sola hacia donde mira el pie
  const gs = P.g.getWorldScale(_ikD).x, Cg = _C.clone(), inv = new T.Matrix4().compose(P.g.getWorldPosition(_ikH), Cg, _ikA.setScalar(gs)).invert();   // marco del personaje (con su vuelta)
  const hy = pose.h ? pose.h[1] : 0;
  for (const s of ['L', 'R']) {
    const M = I[s], p = pose['p' + s] || Z3, g = pose['r' + s] || Z3, kn = pose['k' + s] || Z3;
    const H = M.b[0].getWorldPosition(new T.Vector3()).applyMatrix4(inv), Af = fk > 0 ? M.b[2].getWorldPosition(new T.Vector3()).applyMatrix4(inv) : null;
    const Qf = new T.Quaternion().setFromEuler(_ikE.set(g[0], g[1], g[2], 'YXZ'));
    // al despegar el talón el pie rueda sobre los dedos; al apoyar, sobre el talón
    const pv = _ikP.set(0, -M.alto * .8, g[0] > 0 ? .15 * I.k : -.04 * I.k), pv0 = pv.clone().applyAxisAngle(_ikX.set(0, 1, 0), g[1]), pv1 = pv.applyQuaternion(Qf);
    const A = new T.Vector3(M.A.x + p[0] * I.k, M.A.y + p[1] * I.k + L, M.A.z + p[2] * I.k).add(pv0).sub(pv1); if (A.y < M.A.y * .7 + L) A.y = M.A.y * .7 + L;
    if (Af) A.lerp(Af, fk);
    const d = new T.Vector3().copy(A).sub(H), D = Math.max(Math.abs(M.l1 - M.l2) + .02, Math.min((M.l1 + M.l2) * .997, d.length())); d.normalize(); A.copy(H).addScaledVector(d, D);
    const yaw = g[1] * .55 + hy * .3 + kn[1], n = new T.Vector3(Math.sin(yaw), 0, Math.cos(yaw)).applyQuaternion(_ikQ.setFromUnitVectors(_ABAJO, d));
    const ca = Math.max(-1, Math.min(1, (M.l1 * M.l1 + D * D - M.l2 * M.l2) / (2 * M.l1 * D))), sa = Math.sqrt(1 - ca * ca);
    const d1 = d.clone().multiplyScalar(ca).addScaledVector(n, sa), K = H.clone().addScaledVector(d1, M.l1), d2 = A.clone().sub(K).normalize(), dirs = [d1, d2];
    for (let i = 0; i < 2; i++) { const nn = n.clone().addScaledVector(dirs[i], -n.dot(dirs[i])); if (nn.lengthSq() < 1e-5) nn.copy(d).negate(); _base(dirs[i], nn, _ikQ2).multiply(M.B[i]); M.b[i].parent.getWorldQuaternion(_pq); M.b[i].quaternion.copy(_pq.invert().multiply(Cg).multiply(_ikQ2)) }
    M.b[2].parent.getWorldQuaternion(_pq); _ikQ3.copy(_pq.invert().multiply(Cg).multiply(Qf).multiply(M.qf)); if (fk > 0) _ikQ3.slerp(M.b[2].quaternion, fk); M.b[2].quaternion.copy(_ikQ3);
  }
};

// ---------------- posturas ----------------
// La cabeza mira al frente aunque el tronco gire, salvo que la pose diga otra cosa.
const MIRA = p => { if (p.hd) return p; let x = 0, y = 0; for (const k of ['h', 's', 'c', 'u']) if (p[k]) { x += p[k][0]; y += p[k][1] } return Object.assign(p, { n: [-x * .2, -y * .3, 0], hd: [-x * .45, -y * .6, 0] }) };
const PIES_GUARDIA = { pL: [.04, 0, .18], rL: [0, .05, 0], pR: [-.06, 0, -.18], rR: [.2, -.55, 0] };
const G_ = p => MIRA(Object.assign({}, PIES_GUARDIA, p));
Object.assign(STANCE, {
  punos: G_({ h: [.04, -.35, 0], s: [.1, -.04, 0], c: [.08, -.06, 0], u: [.04, 0, 0], uaL: [-.85, .25, -.12], laL: [-1.55, 0, 0], hL: [.1, 0, 0], uaR: [-.45, .1, .16], laR: [-2.0, 0, 0], hR: [.1, 0, 0], root: [0, -.08, 0] }),
  espada: G_({ h: [.02, -.28, 0], s: [.07, -.05, 0], c: [.05, -.06, 0], uaR: [-.4, -.05, -.12], laR: [-.95, 0, 0], hR: [.15, 0, 0], uaL: [-.3, .1, .05], laL: [-.75, 0, 0], root: [0, -.045, 0] }),
  escudo: G_({ h: [.03, -.3, 0], s: [.08, -.05, 0], c: [.05, -.05, 0], uaL: [-.85, -.1, -.05], laL: [-1.25, 0, 0], uaR: [-.2, -.1, -.14], laR: [-.85, 0, 0], hR: [.2, 0, 0], root: [0, -.055, 0] }),
  pesada: G_({ h: [.02, -.2, 0], s: [.05, -.05, 0], c: [.03, 0, 0], uaR: [-.9, .1, -.4], laR: [-1.6, .3, 0], uaL: [-.3, 0, .1], laL: [-.6, 0, 0], pL: [.05, 0, .12], pR: [-.07, 0, -.1], root: [0, -.05, 0] }),
  baculo: G_({ h: [0, -.12, 0], s: [.02, 0, 0], c: [.02, 0, 0], uaR: [-.3, 0, -.12], laR: [-.7, 0, 0], uaL: [-.35, .2, .02], laL: [-1.2, .2, 0], hL: [0, 0, .3], pL: [.01, 0, .08], pR: [-.02, 0, -.07], rR: [.05, -.35, 0], root: [0, -.02, 0] }),
  arco: G_({ h: [.02, -.5, 0], s: [.03, -.12, 0], c: [.03, -.05, 0], uaL: [-.55, .4, .05], laL: [-.45, 0, 0], uaR: [-.35, 0, -.05], laR: [-1.15, 0, 0], root: [0, -.035, 0] }),
  dagas: G_({ h: [.1, -.25, 0], s: [.2, -.05, 0], c: [.12, 0, 0], uaL: [-.65, 0, .1], laL: [-1.15, 0, 0], uaR: [-.4, .1, -.14], laR: [-1.25, 0, 0], pL: [.04, 0, .16], pR: [-.06, 0, -.17], rR: [.3, -.45, 0], root: [0, -.1, 0] }) });
// De pie tranquilo (sin enemigos cerca): peso en una pierna, brazos sueltos.
const _CALMA = { h: [0, .05, -.03], s: [-.02, -.03, .02], c: [-.02, -.02, .01], hd: [.02, 0, 0], uaL: [.05, 0, -.07], laL: [-.32, 0, 0], hL: [.05, 0, 0], uaR: [.05, 0, .07], laR: [-.32, 0, 0], hR: [.05, 0, 0],
  pL: [.015, 0, .035], rL: [0, .25, 0], pR: [-.005, 0, -.02], rR: [0, -.22, 0], root: [-.008, -.012, 0] };
const CALMA_ST = { punos: {}, espada: { uaR: [.05, 0, -.06], laR: [-.45, 0, 0] }, escudo: { uaL: [-.25, 0, .02], laL: [-.9, 0, 0], uaR: [.05, 0, -.06], laR: [-.45, 0, 0] }, pesada: { uaR: [-.9, .1, -.35], laR: [-1.6, .3, 0] },
  baculo: { uaR: [-.2, 0, -.1], laR: [-.6, 0, 0], uaL: [.03, 0, 0] }, arco: { uaL: [-.1, 0, .04], laL: [-.4, 0, 0] }, dagas: { uaL: [-.1, 0, .05], laL: [-.6, 0, 0], uaR: [-.1, 0, -.05], laR: [-.6, 0, 0] } };
const CALMA = {}; for (const k in CALMA_ST) CALMA[k] = Object.assign({}, _CALMA, CALMA_ST[k]);

// ---------------- caminar y correr ----------------
// Cada tabla: [momento del ciclo, adelante (en piernas), altura (en piernas), punta abajo]. 0 = el pie toca el suelo.
const PASO = {
  corre: { ap: .24, t: [[0, .46, 0, -.12], [.24, -.6, 0, .75], [.36, -.86, .24, 1.25], [.47, -.72, .5, 1.35], [.6, -.02, .52, .85], [.72, .56, .36, .25], [.84, .82, .17, -.2], [.93, .7, .06, -.25]] },
  anda: { ap: .58, t: [[0, .48, 0, -.32], [.58, -.52, 0, .6], [.68, -.5, .13, .8], [.78, -.12, .16, .45], [.89, .36, .08, -.1], [.95, .5, .04, -.3]] } };
for (const k in PASO) { const M = PASO[k], a = M.t; M.ciclo = (a[0][1] - a[1][1]) / M.ap }   // largo de un ciclo entero, en piernas
// metros del mundo que cubre un ciclo completo (dos pasos) de este cuerpo
const zancada = (P, corre) => (P && P.E ? (P.pie || piernas(P)).Lg || .4 : .4) * HERO_S * PASO[corre ? 'corre' : 'anda'].ciclo;
function pisada(M, u) {
  u -= Math.floor(u); const a = M.t, n = a.length, vs = (a[1][1] - a[0][1]) / M.ap;
  if (u < M.ap) { const k = u / M.ap, q = Math.max(0, (k - .45) / .55), f = Math.min(1, k / .18); return [a[0][1] + (a[1][1] - a[0][1]) * k, 0, a[0][3] * (1 - f) + a[1][3] * q * q] }
  let i = 1; while (i < n - 1 && a[i + 1][0] <= u) i++;
  const g = j => j >= n ? [a[j - n][0] + 1, a[j - n][1], a[j - n][2], a[j - n][3]] : a[j], p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2), h = p2[0] - p1[0], t = (u - p1[0]) / h, o = [];
  for (let c = 1; c < 4; c++) { let m1 = (p2[c] - p0[c]) / (p2[0] - p0[0]) * h, m2 = (p3[c] - p1[c]) / (p3[0] - p1[0]) * h;
    if (i === 1 && c === 1) m1 = vs * h * .8; if (i === 1 && c === 2) m1 = (p2[2] - p1[2]) * .9; if (i === n - 1) { if (c === 1) m2 = vs * h * .5; if (c === 2) m2 = -p1[2] * .6; if (c === 3) m2 = 0 }
    const t2 = t * t, t3 = t2 * t; o.push((2 * t3 - 3 * t2 + 1) * p1[c] + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * p2[c] + (t3 - t2) * m2) }
  o[1] = Math.max(0, o[1]); return o;
}
// Brazos al correr según el arma: [base brazo, base antebrazo, cuánto se mecen]
const SUELTO = [[.12, 0, 0], [-1.35, 0, 0], 1];
const CORRE_ST = {
  punos: { L: SUELTO, R: SUELTO }, espada: { L: SUELTO, R: [[.1, 0, -.12], [-1.0, 0, 0], .6] }, escudo: { L: [[-.45, -.1, 0], [-1.35, 0, 0], .3], R: [[.1, 0, -.12], [-1.0, 0, 0], .6] },
  pesada: { L: SUELTO, R: [[-.9, .1, -.35], [-1.6, .3, 0], .12] }, baculo: { L: SUELTO, R: [[-.1, 0, -.12], [-.9, 0, 0], .45] }, arco: { L: [[-.05, 0, .08], [-.85, 0, 0], .5], R: SUELTO },
  dagas: { L: [[.62, 0, .2], [-.45, 0, 0], .22], R: [[.62, 0, -.2], [-.45, 0, 0], .22] } };
function walkPose(ph, style, run) {
  const u = ph / TAU_, M = run ? PASO.corre : PASO.anda, K = REF_PIERNA, w = {}, a = run ? 1 : .5, cs = x => Math.cos(x * TAU_), sn = x => Math.sin(x * TAU_);
  const f1 = pisada(M, u), f2 = pisada(M, u + .5), ang = run ? 1 : .7;
  w.pL = [run ? -.055 : -.03, f1[1] * K, f1[0] * K]; w.rL = [f1[2], run ? .02 : .08, 0]; w.pR = [run ? .055 : .03, f2[1] * K, f2[0] * K]; w.rR = [f2[2], run ? -.02 : -.08, 0];
  const md = M.ap / 2, c0 = cs(u - .02), ap = cs(u - md), b2 = cs(2 * (u - md));   // c0: pierna izquierda adelante; ap: peso en la izquierda; b2: dos veces por ciclo
  // correr: abajo al apoyar, arriba en el vuelo. Caminar: al revés (arriba al pasar sobre el pie)
  w.root = run ? [ap * .012, -.072 - .048 * b2, .012 * sn(2 * u)] : [ap * .016, -.034 + .013 * b2, 0];
  w.h = [run ? .12 + .03 * b2 : .02, -.26 * c0 * ang, ap * (run ? .075 : .05)];
  w.s = [run ? .14 + .03 * b2 : .03, .2 * c0 * ang, -ap * .05]; w.c = [run ? .07 : .02, .24 * c0 * ang, -ap * .03]; w.u = [.02, .06 * c0 * ang, 0];
  w.n = [run ? -.1 : -.02, -.1 * c0 * ang, 0]; w.hd = [(run ? -.16 : -.03) - .02 * b2, -.14 * c0 * ang, ap * .015];
  const st = CORRE_ST[style] || CORRE_ST.punos;
  for (const [s, sg] of [['L', 1], ['R', -1]]) { const [b, f, k0] = st[s], k = k0 * a, sw = sg * cs(u - .05), sw2 = sg * cs(u - .11);   // el brazo va contrario a su pierna; el antebrazo llega un poco después
    const at = Math.max(0, sw), ad = Math.max(0, -sw), sue = k0 > .9, caido = run ? 1 : .22;
    w['ua' + s] = [(sue && !run ? .03 : b[0]) + (.78 * at - .72 * ad) * k, b[1] - sg * .38 * ad * k, b[2] + sg * ((sue ? -.12 : 0) + .1 * at * k)];
    w['la' + s] = [(sue ? f[0] * caido : f[0]) - (.42 * Math.max(0, -sw2) - .25 * Math.max(0, sw2)) * k, f[1], f[2]]; w['h' + s] = [.12 * sw2 * k, 0, 0]; w['sh' + s] = [0, sg * .1 * sw * k, 0] }
  return w;
}

// ---------------- golpes ----------------
// Curvas: 'pre' carga con calma, 'pum' acelera hasta el impacto, 'sos' sigue un poco más y frena, 'io' vuelve.
Object.assign(EZ, { pre: x => 1 - Math.pow(1 - x, 2.4), pum: x => x * x, sos: x => 1 - Math.pow(1 - x, 3), salto: x => 1 - (1 - x) * (1 - x), cae: x => x * x });
const RETRASO = { s: .012, c: .022, u: .026, n: .02, hd: .03, shL: .024, shR: .024, uaL: .03, uaR: .03, laL: .046, laR: .046, hL: .06, hR: .06 };
const K_ = (d, p, e, fx) => [d, MIRA(p), e, fx];
const ATRAS = { pR: [-.07, 0, -.2], rR: [.2, -.5, 0] }, EMPUJA = { pR: [-.05, 0, -.18], rR: [.75, -.1, 0] };   // pie trasero: apoyado / empujando con los dedos
const PUNO = {
  jab: [K_(.09, { h: [.05, -.2, 0], s: [.1, .02, 0], c: [.08, .05, 0], uaL: [-.6, .15, -.15], laL: [-2.1, 0, 0], uaR: [-.55, .1, .15], laR: [-2.1, 0, 0], root: [0, -.065, -.035] }, 'pre'),
    K_(.075, { h: [.08, -.55, 0], s: [.12, -.18, 0], c: [.08, -.2, 0], shL: [0, -.2, 0], uaL: [-1.5, 1.0, -.3], laL: [-.06, 0, 0], hL: [0, 0, 0], uaR: [-.5, 0, .2], laR: [-2.2, 0, 0], pL: [.04, 0, .34], pR: [-.06, 0, -.16], rR: [.45, -.4, 0], root: [0, -.11, .12] }, 'pum', 'punch'),
    K_(.07, { h: [.08, -.58, 0], s: [.13, -.2, 0], c: [.08, -.22, 0], shL: [0, -.24, 0], uaL: [-1.52, 1.04, -.3], laL: [-.02, 0, 0], uaR: [-.5, 0, .2], laR: [-2.2, 0, 0], pL: [.04, 0, .34], pR: [-.06, 0, -.16], rR: [.45, -.4, 0], root: [0, -.115, .13] }, 'sos')],
  recto: [K_(.11, { h: [.04, -.55, 0], s: [.1, -.16, 0], c: [.06, -.14, 0], uaR: [-.1, .25, .05], laR: [-2.15, 0, 0], uaL: [-1.0, .35, -.15], laL: [-1.3, 0, 0], pL: [.02, 0, .16], ...ATRAS, root: [0, -.085, -.05] }, 'pre'),
    K_(.085, { h: [.1, .42, 0], s: [.14, .24, 0], c: [.08, .22, 0], shR: [0, .22, 0], uaR: [-1.5, -.95, .3], laR: [-.06, 0, 0], uaL: [-.45, -.1, -.1], laL: [-2.1, 0, 0], pL: [.04, 0, .42], ...EMPUJA, root: [0, -.14, .2] }, 'pum', 'punchR'),
    K_(.09, { h: [.1, .46, 0], s: [.15, .27, 0], c: [.09, .25, 0], shR: [0, .26, 0], uaR: [-1.52, -1.0, .3], laR: [-.02, 0, 0], uaL: [-.4, -.1, -.1], laL: [-2.15, 0, 0], pL: [.04, 0, .42], ...EMPUJA, root: [0, -.15, .215] }, 'sos')],
  gancho: [K_(.14, { h: [.16, -.5, .06], s: [.24, -.22, .05], c: [.12, -.15, 0], uaR: [.45, 0, 0], laR: [-1.25, 0, 0], uaL: [-.8, .2, -.1], laL: [-1.7, 0, 0], pL: [.03, 0, .22], ...ATRAS, root: [0, -.17, .02] }, 'pre'),
    K_(.1, { h: [-.06, .5, 0], s: [-.12, .24, -.05], c: [-.1, .2, 0], uaR: [-2.35, -.7, .22], laR: [-.95, 0, 0], uaL: [-.1, 0, 0], laL: [-1.9, 0, 0], pL: [.03, 0, .24], rL: [.35, .2, 0], ...EMPUJA, root: [0, .035, .15] }, 'pum', 'punchR'),
    K_(.12, { h: [-.08, .58, 0], s: [-.15, .28, -.06], c: [-.12, .24, 0], uaR: [-2.6, -.7, .2], laR: [-.8, 0, 0], uaL: [0, 0, 0], laL: [-1.9, 0, 0], pL: [.03, 0, .24], rL: [.5, .2, 0], ...EMPUJA, root: [0, .055, .16] }, 'sos')],
  patada: [K_(.15, { h: [.0, .35, .1], s: [.06, .1, -.06], c: [.04, .05, 0], uaL: [-.9, .1, .1], laL: [-1.7, 0, 0], uaR: [-.6, 0, -.1], laR: [-1.8, 0, 0], pL: [.0, 0, .1], rL: [.1, .55, 0], pR: [.0, .36, .1], rR: [.8, .3, 0], root: [.02, -.05, .04] }, 'pre'),
    K_(.1, { h: [-.3, 1.0, .12], s: [-.12, -.25, -.1], c: [-.05, -.2, 0], hd: [.15, -.55, 0], uaL: [-.35, .2, .7], laL: [-1.3, 0, 0], uaR: [.35, 0, -.55], laR: [-.5, 0, 0], pL: [-.02, 0, .1], rL: [.3, 1.1, 0], pR: [.14, .8, .58], rR: [-.75, .25, 0], root: [.01, -.015, .1] }, 'pum', 'kick'),
    K_(.1, { h: [-.32, 1.15, .12], s: [-.12, -.25, -.1], c: [-.05, -.2, 0], hd: [.15, -.7, 0], uaL: [-.3, .2, .75], laL: [-1.2, 0, 0], uaR: [.45, 0, -.6], laR: [-.45, 0, 0], pL: [-.02, 0, .1], rL: [.3, 1.2, 0], pR: [.24, .8, .54], rR: [-.75, .4, 0], root: [.01, -.01, .1] }, 'sos'),
    K_(.14, { h: [.02, .4, .05], s: [.06, 0, 0], c: [.04, 0, 0], uaL: [-.8, .2, 0], laL: [-1.6, 0, 0], uaR: [-.4, 0, 0], laR: [-1.8, 0, 0], pL: [0, 0, .1], rL: [.05, .5, 0], pR: [0, .26, .1], rR: [.6, .2, 0], root: [.01, -.05, .05] }, 'io')] };
// espada en la derecha: de arriba-derecha a abajo-izquierda, revés, y mandoble con salto corto
const TAJO = {
  uno: [K_(.15, { h: [0, -.55, 0], s: [-.04, -.25, 0], c: [-.02, -.2, 0], uaR: [-2.3, -.5, -.45], laR: [-1.25, 0, 0], uaL: [-.7, .3, 0], laL: [-.7, 0, 0], ...ATRAS, root: [0, -.03, -.05] }, 'pre'),
    K_(.1, { h: [.1, .35, 0], s: [.18, .25, 0], c: [.12, .22, 0], uaR: [-.95, .3, .35], laR: [-.15, 0, 0], uaL: [.35, 0, .3], laL: [-.8, 0, 0], pL: [.03, 0, .32], ...EMPUJA, root: [0, -.11, .16] }, 'pum', 'slashD'),
    K_(.1, { h: [.1, .45, 0], s: [.2, .32, 0], c: [.14, .28, 0], uaR: [-.7, .55, .4], laR: [-.25, 0, 0], uaL: [.45, 0, .35], laL: [-.8, 0, 0], pL: [.03, 0, .32], ...EMPUJA, root: [0, -.12, .17] }, 'sos')],
  reves: [K_(.13, { h: [.06, .4, 0], s: [.1, .25, 0], c: [.06, .2, 0], uaR: [-1.2, .9, .3], laR: [-1.2, 0, 0], uaL: [-.3, 0, .2], laL: [-1, 0, 0], pL: [.03, 0, .2], ...EMPUJA, root: [0, -.07, .03] }, 'pre'),
    K_(.1, { h: [.06, -.45, 0], s: [.08, -.25, 0], c: [.04, -.2, 0], uaR: [-1.4, -.35, -.6], laR: [-.1, 0, 0], uaL: [.2, 0, .35], laL: [-.9, 0, 0], pL: [.03, 0, .3], ...ATRAS, root: [0, -.085, .14] }, 'pum', 'slashH'),
    K_(.1, { h: [.06, -.55, 0], s: [.08, -.32, 0], c: [.04, -.25, 0], uaR: [-1.35, -.55, -.85], laR: [-.1, 0, 0], uaL: [.3, 0, .4], laL: [-.9, 0, 0], pL: [.03, 0, .3], ...ATRAS, root: [0, -.09, .15] }, 'sos')],
  mandoble: [K_(.19, { h: [-.06, -.2, 0], s: [-.16, -.08, 0], c: [-.1, 0, 0], uaR: [-2.95, 0, -.05], laR: [-.95, 0, 0], uaL: [-2.2, 0, .1], laL: [-1.1, 0, 0], pL: [.02, .1, .16], rL: [.3, 0, 0], ...EMPUJA, root: [0, .05, .02] }, 'pre'),
    K_(.11, { h: [.2, .05, 0], s: [.3, .04, 0], c: [.18, 0, 0], uaR: [-.95, 0, .12], laR: [-.12, 0, 0], uaL: [-.3, 0, .3], laL: [-.9, 0, 0], pL: [.03, 0, .4], ...EMPUJA, root: [0, -.2, .22] }, 'pum', 'slashV'),
    K_(.13, { h: [.22, .08, 0], s: [.34, .04, 0], c: [.2, 0, 0], uaR: [-.8, 0, .14], laR: [-.1, 0, 0], uaL: [-.2, 0, .35], laL: [-.9, 0, 0], pL: [.03, 0, .4], ...EMPUJA, root: [0, -.215, .23] }, 'sos')] };
const ESC = s => s.map(([d, p, e, f]) => [d, Object.assign({}, p, { uaL: STANCE.escudo.uaL, laL: STANCE.escudo.laL }), e, f]);   // con escudo, el brazo izquierdo no lo suelta
const ARCO_T = { h: [.02, -.75, 0], s: [.02, -.3, 0], c: [0, -.2, 0], n: [0, .3, 0], hd: [0, .9, 0], uaL: [-1.5, 1.25, -.25], laL: [-.04, 0, 0], uaR: [-1.5, .35, -.3], laR: [-2.35, 0, 0], pL: [.03, 0, .2], pR: [-.05, 0, -.17], rR: [.1, -.8, 0], root: [0, -.05, -.02] };
Object.assign(COMBO, {
  punos: [PUNO.jab, PUNO.recto, PUNO.gancho, PUNO.patada], espada: [TAJO.uno, TAJO.reves, TAJO.mandoble],
  escudo: [ESC(TAJO.uno),
    [K_(.14, { h: [.06, .3, 0], s: [.12, .15, 0], c: [.06, .1, 0], uaL: [-.6, -.3, -.1], laL: [-1.6, 0, 0], uaR: [.2, 0, -.2], laR: [-.8, 0, 0], ...ATRAS, root: [0, -.1, -.05] }, 'pre'),
      K_(.09, { h: [.14, -.5, 0], s: [.18, -.15, 0], c: [.08, -.1, 0], uaL: [-1.45, .3, -.05], laL: [-.75, 0, 0], uaR: [.4, 0, -.3], laR: [-.8, 0, 0], pL: [.03, 0, .34], ...EMPUJA, root: [0, -.09, .2] }, 'pum', 'bash'),
      K_(.1, { h: [.14, -.52, 0], s: [.2, -.15, 0], c: [.08, -.1, 0], uaL: [-1.5, .3, -.05], laL: [-.65, 0, 0], uaR: [.4, 0, -.3], laR: [-.8, 0, 0], pL: [.03, 0, .34], ...EMPUJA, root: [0, -.095, .21] }, 'sos')], ESC(TAJO.mandoble)],
  pesada: [[K_(.26, { h: [-.08, -.4, 0], s: [-.2, -.15, 0], c: [-.12, -.1, 0], uaR: [-2.9, 0, -.15], laR: [-1.15, 0, 0], uaL: [-2.6, .1, .05], laL: [-1.2, 0, 0], pL: [.04, .08, .16], rL: [.25, 0, 0], ...EMPUJA, root: [0, .04, -.03] }, 'pre'),
      K_(.13, { h: [.24, .12, 0], s: [.36, .05, 0], c: [.2, 0, 0], uaR: [-.75, .1, .2], laR: [-.1, 0, 0], uaL: [-.85, -.1, -.1], laL: [-.4, 0, 0], pL: [.05, 0, .42], ...EMPUJA, root: [0, -.23, .22] }, 'pum', 'slam'),
      K_(.18, { h: [.26, .12, 0], s: [.4, .05, 0], c: [.22, 0, 0], uaR: [-.65, .1, .2], laR: [-.1, 0, 0], uaL: [-.75, -.1, -.1], laL: [-.4, 0, 0], pL: [.05, 0, .42], ...EMPUJA, root: [0, -.245, .23] }, 'sos')],
    [K_(.22, { h: [.08, -.6, 0], s: [.1, -.3, 0], c: [.05, -.25, 0], uaR: [-1.2, -.5, -.8], laR: [-.4, 0, 0], uaL: [-1.2, .2, -.2], laL: [-1.2, 0, 0], ...ATRAS, root: [0, -.11, -.04] }, 'pre'),
      K_(.16, { h: [.1, .5, 0], s: [.14, .3, 0], c: [.08, .3, 0], uaR: [-1.35, .2, .4], laR: [-.1, 0, 0], uaL: [-.8, -.2, 0], laL: [-1, 0, 0], pL: [.06, 0, .34], ...EMPUJA, root: [0, -.13, .16] }, 'pum', 'spin'),
      K_(.15, { h: [.1, .65, 0], s: [.16, .38, 0], c: [.1, .35, 0], uaR: [-1.2, .5, .5], laR: [-.2, 0, 0], uaL: [-.6, -.2, 0], laL: [-1, 0, 0], pL: [.06, 0, .34], ...EMPUJA, root: [0, -.14, .17] }, 'sos')]],
  baculo: [[K_(.2, { h: [-.03, -.35, 0], s: [-.06, -.15, 0], c: [-.04, -.1, 0], uaR: [-1.9, -.1, -.2], laR: [-1.1, 0, 0], uaL: [-.9, .2, 0], laL: [-1.3, 0, 0], pL: [.01, 0, .1], pR: [-.03, 0, -.12], rR: [.1, -.4, 0], root: [0, -.03, -.05] }, 'pre'),
      K_(.11, { h: [.08, .2, 0], s: [.12, .12, 0], c: [.08, .1, 0], uaR: [-1.35, -.35, .1], laR: [-.15, 0, 0], uaL: [-.2, 0, .25], laL: [-.9, 0, 0], pL: [.02, 0, .24], ...EMPUJA, root: [0, -.07, .12] }, 'pum', 'orb'),
      K_(.14, { h: [.08, .22, 0], s: [.13, .13, 0], c: [.08, .1, 0], uaR: [-1.4, -.35, .1], laR: [-.1, 0, 0], uaL: [-.1, 0, .3], laL: [-.9, 0, 0], pL: [.02, 0, .24], ...EMPUJA, root: [0, -.075, .13] }, 'sos')],
    [K_(.2, { h: [-.05, -.2, 0], s: [-.1, -.05, 0], c: [-.08, 0, 0], uaR: [-2.8, 0, -.15], laR: [-.5, 0, 0], uaL: [-.3, 0, .4], laL: [-.8, 0, 0], pL: [.01, 0, .08], rL: [.3, 0, 0], pR: [-.02, 0, -.06], rR: [.5, -.2, 0], root: [0, .03, -.02] }, 'pre'),
      K_(.13, { h: [.14, .1, 0], s: [.2, .05, 0], c: [.12, 0, 0], uaR: [-.95, 0, .1], laR: [-.35, 0, 0], uaL: [-.1, 0, .45], laL: [-.6, 0, 0], pL: [.02, 0, .2], pR: [-.03, 0, -.12], rR: [.4, -.3, 0], root: [0, -.12, .08] }, 'pum', 'zap'),
      K_(.15, { h: [.15, .1, 0], s: [.22, .05, 0], c: [.12, 0, 0], uaR: [-.9, 0, .1], laR: [-.35, 0, 0], uaL: [0, 0, .5], laL: [-.6, 0, 0], pL: [.02, 0, .2], pR: [-.03, 0, -.12], rR: [.4, -.3, 0], root: [0, -.13, .085] }, 'sos')]],
  arco: [[K_(.24, ARCO_T, 'io'), K_(.07, Object.assign({}, ARCO_T, { c: [-.03, -.28, 0], uaR: [-1.4, -.15, -.75], laR: [-1.7, 0, 0], hR: [0, 0, -.4] }), 'sos', 'arrow'), K_(.14, Object.assign({}, ARCO_T, { c: [-.04, -.3, 0], uaR: [-1.25, -.25, -.95], laR: [-1.4, 0, 0], uaL: [-1.4, 1.25, -.2] }), 'sos')]],
  dagas: [[K_(.09, { h: [.1, -.5, 0], s: [.2, -.2, 0], c: [.1, -.15, 0], uaR: [-1.2, -.5, -.7], laR: [-1.2, 0, 0], uaL: [-.7, .1, .1], laL: [-1.3, 0, 0], ...ATRAS, root: [0, -.11, -.03] }, 'pre'),
      K_(.075, { h: [.14, .35, 0], s: [.24, .2, 0], c: [.12, .2, 0], uaR: [-1.3, .35, .35], laR: [-.2, 0, 0], uaL: [.1, 0, .3], laL: [-1.2, 0, 0], pL: [.04, 0, .34], ...EMPUJA, root: [0, -.14, .17] }, 'pum', 'slashH'),
      K_(.06, { h: [.14, .42, 0], s: [.25, .24, 0], c: [.12, .24, 0], uaR: [-1.15, .55, .4], laR: [-.3, 0, 0], uaL: [.2, 0, .35], laL: [-1.2, 0, 0], pL: [.04, 0, .34], ...EMPUJA, root: [0, -.145, .18] }, 'sos')],
    [K_(.08, { h: [.12, .4, 0], s: [.2, .2, 0], c: [.1, .18, 0], uaL: [-1.2, .5, .7], laL: [-1.2, 0, 0], uaR: [-.6, 0, 0], laR: [-1.4, 0, 0], pL: [.04, 0, .2], ...EMPUJA, root: [0, -.12, .03] }, 'pre'),
      K_(.075, { h: [.14, -.45, 0], s: [.24, -.22, 0], c: [.12, -.2, 0], uaL: [-1.3, -.2, -.35], laL: [-.2, 0, 0], uaR: [.1, 0, -.3], laR: [-1.2, 0, 0], pL: [.04, 0, .32], ...ATRAS, root: [0, -.13, .16] }, 'pum', 'slashH2'),
      K_(.06, { h: [.14, -.52, 0], s: [.25, -.25, 0], c: [.12, -.24, 0], uaL: [-1.15, -.45, -.4], laL: [-.3, 0, 0], uaR: [.2, 0, -.35], laR: [-1.2, 0, 0], pL: [.04, 0, .32], ...ATRAS, root: [0, -.135, .17] }, 'sos')],
    [K_(.13, { h: [.16, -.1, 0], s: [.28, 0, 0], c: [.14, 0, 0], uaR: [.3, .1, -.2], laR: [-1.9, 0, 0], uaL: [.3, -.1, .2], laL: [-1.9, 0, 0], ...ATRAS, root: [0, -.19, -.06] }, 'pre'),
      K_(.085, { h: [.2, 0, 0], s: [.26, 0, 0], c: [.12, 0, 0], uaR: [-1.9, 0, .25], laR: [-.1, 0, 0], uaL: [-1.9, 0, -.25], laL: [-.1, 0, 0], pL: [.04, 0, .42], ...EMPUJA, root: [0, -.16, .28] }, 'pum', 'stab'),
      K_(.11, { h: [.2, 0, 0], s: [.28, 0, 0], c: [.13, 0, 0], uaR: [-1.95, 0, .28], laR: [-.05, 0, 0], uaL: [-1.95, 0, -.28], laL: [-.05, 0, 0], pL: [.04, 0, .42], ...EMPUJA, root: [0, -.165, .3] }, 'sos')]] });

// ---------------- habilidades ----------------
const AIRE = (y, p) => Object.assign({ pL: [.02, y + .12, .12], rL: [.7, 0, 0], pR: [-.02, y + .05, -.16], rR: [1.0, -.1, 0] }, p);
Object.assign(SKPOSE, {
  // golpe cargado: se hunde, junta fuerza y suelta el último golpe del combo con más recorrido
  golpe: s => { const c = s === 'punos' ? PUNO.recto : COMBO[s][COMBO[s].length - 1], a = c[0], z = c[2] || c[1], carga = Object.assign({}, a[1], { root: [0, (a[1].root || Z3)[1] - .06, -.09] });
    return [[a[0] * 1.5, carga, 'pre', 'charge'], [.1, carga, 'l'], [c[1][0], c[1][1], 'pum', 'big'], [.2, z[1], 'sos']] },
  // salto y caída con todo el peso
  remate: s => { const b = s === 'punos', arr = b ? { uaR: [-2.7, 0, .1], laR: [-1.1, 0, 0], uaL: [-1.2, .2, 0], laL: [-.6, 0, 0] } : { uaR: [-2.9, 0, -.05], laR: [-.8, 0, 0], uaL: [-2.5, 0, .1], laL: [-.9, 0, 0] },
      aba = b ? { uaR: [-1.0, -.1, .25], laR: [-.1, 0, 0], uaL: [.5, 0, .5], laL: [-.5, 0, 0] } : { uaR: [-.8, 0, .12], laR: [-.1, 0, 0], uaL: [-.4, 0, .3], laL: [-.7, 0, 0] };
    return [K_(.15, { h: [.2, -.2, 0], s: [.3, 0, 0], c: [.15, 0, 0], uaR: [.6, 0, -.2], laR: [-.6, 0, 0], uaL: [.6, 0, .2], laL: [-.6, 0, 0], root: [0, -.22, -.03] }, 'pre', 'charge'),
      K_(.24, AIRE(.5, Object.assign({ h: [-.1, -.35, 0], s: [-.2, -.15, 0], c: [-.15, -.1, 0], root: [0, .52, .12] }, arr)), 'salto'), K_(.06, AIRE(.5, Object.assign({ h: [-.08, -.35, 0], s: [-.22, -.15, 0], c: [-.16, -.1, 0], root: [0, .53, .15] }, arr)), 'l'),
      K_(.13, Object.assign({ h: [.28, .2, 0], s: [.36, .1, 0], c: [.2, .05, 0], pL: [.06, 0, .5], pR: [-.06, 0, .02], rR: [.9, -.2, 0], root: [0, -.27, .36] }, aba), 'cae', 'slamBig'),
      K_(.24, Object.assign({ h: [.3, .2, 0], s: [.4, .1, 0], c: [.22, .05, 0], pL: [.06, 0, .5], pR: [-.06, 0, .02], rR: [.9, -.2, 0], root: [0, -.285, .37] }, aba), 'sos')] },
  // vuelta completa: patada giratoria a puño limpio, barrido con arma
  area: s => { const b = s === 'punos', br = b ? { uaR: [-.3, 0, -1.1], laR: [-.9, 0, 0], uaL: [-.3, 0, 1.1], laL: [-.9, 0, 0] } : { uaR: [-1.0, 0, -1.2], laR: [-.1, 0, 0], uaL: [-.6, 0, 1.0], laL: [-.6, 0, 0] },
      pie = b ? { pR: [-.36, .52, .18], rR: [-.2, -.9, 0], h: [0, .1, .4], s: [0, 0, -.2] } : { pR: [-.12, .08, -.1], rR: [.5, -.5, 0], h: [.06, 0, 0], s: [.08, 0, 0] };
    const v = (y, r) => Object.assign({ giro: [0, y, 0], c: [.04, .1, 0], n: [0, 0, 0], hd: [0, .2, 0], pL: [.03, .0, .06], rL: [.45, .1, 0], root: [0, r, 0] }, br, pie);
    return [K_(.17, { giro: [0, -.5, 0], h: [.12, -.4, 0], s: [.16, -.3, 0], c: [.08, -.2, 0], uaR: [-.8, -.3, -.5], laR: [-1.2, 0, 0], uaL: [-.9, -.3, 0], laL: [-1.3, 0, 0], root: [0, -.15, 0] }, 'pre', 'charge'), [.16, v(1.9, -.02), 'cae', 'whirl'], [.26, v(5.6, .02), 'l'],
      K_(.16, { giro: [0, TAU_, 0], h: [.12, .1, 0], s: [.16, .1, 0], c: [.08, 0, 0], uaR: [-.5, .2, -.3], laR: [-1, 0, 0], uaL: [-.5, 0, .4], laL: [-1, 0, 0], pL: [.05, 0, .16], pR: [-.06, 0, -.14], root: [0, -.15, .02] }, 'sos')] },
  // junta energía arriba y la clava en el suelo
  zona: s => [K_(.26, { h: [-.06, 0, 0], s: [-.14, 0, 0], c: [-.12, 0, 0], hd: [-.3, 0, 0], uaR: [-2.85, 0, .05], laR: [-.35, 0, 0], uaL: [-2.85, 0, -.05], laL: [-.35, 0, 0], pL: [.04, 0, .04], rL: [.5, .1, 0], pR: [-.04, 0, -.03], rR: [.5, -.1, 0], root: [0, .05, 0] }, 'pre', 'charge'),
    K_(.1, { h: [-.07, 0, 0], s: [-.16, 0, 0], c: [-.13, 0, 0], hd: [-.32, 0, 0], uaR: [-2.95, 0, .05], laR: [-.25, 0, 0], uaL: [-2.95, 0, -.05], laL: [-.25, 0, 0], pL: [.04, 0, .04], rL: [.6, .1, 0], pR: [-.04, 0, -.03], rR: [.6, -.1, 0], root: [0, .065, 0] }, 'l'),
    K_(.12, { h: [.3, 0, 0], s: [.4, 0, 0], c: [.25, 0, 0], uaR: [-.75, 0, -.05], laR: [-.1, 0, 0], uaL: [-.75, 0, .05], laL: [-.1, 0, 0], pL: [.08, 0, .2], rL: [0, .2, 0], pR: [-.08, 0, -.12], rR: [.8, -.3, 0], root: [0, -.27, .04] }, 'pum', 'zone'),
    K_(.28, { h: [.32, 0, 0], s: [.42, 0, 0], c: [.26, 0, 0], uaR: [-.7, 0, -.08], laR: [-.1, 0, 0], uaL: [-.7, 0, .08], laL: [-.1, 0, 0], pL: [.08, 0, .2], rL: [0, .2, 0], pR: [-.08, 0, -.12], rR: [.8, -.3, 0], root: [0, -.28, .04] }, 'sos')],
  // embestida: se agazapa, sale disparado y remata
  carga: s => { const f = s === 'punos' ? PUNO.recto : COMBO[s][0], mov = (p, z) => Object.assign({}, p, { root: [0, (p.root || Z3)[1], z], pL: [.03, 0, z + .16], pR: [-.04, 0, z - .28], rR: [.9, -.1, 0] });
    return [K_(.15, { h: [.2, -.3, 0], s: [.28, 0, 0], c: [.14, 0, 0], uaR: [.5, 0, -.15], laR: [-.9, 0, 0], uaL: [-.4, 0, .05], laL: [-1.4, 0, 0], pL: [.02, 0, .12], pR: [-.04, 0, -.22], rR: [.7, -.2, 0], root: [0, -.19, -.1] }, 'pre', 'charge'),
      K_(.15, { h: [.24, 0, 0], s: [.24, 0, 0], c: [.1, 0, 0], uaR: [.75, 0, -.2], laR: [-.5, 0, 0], uaL: [.6, 0, .2], laL: [-.6, 0, 0], pL: [.02, .12, .36], rL: [-.2, 0, 0], pR: [-.02, .2, -.4], rR: [1.2, 0, 0], root: [0, -.06, .02] }, 'cae', 'dash'),
      [.1, mov(f[1][1], .2), 'pum', 'big'], [.14, mov((f[2] || f[1])[1], .22), 'sos']] },
  proj: s => s === 'arco' ? [[.3, ARCO_T, 'io', 'charge'], [.12, Object.assign({}, ARCO_T, { root: [0, -.06, -.035] }), 'l'], [.07, COMBO.arco[0][1][1], 'sos', 'volley'], [.16, COMBO.arco[0][2][1], 'sos']] :
    s === 'baculo' ? [[.28, COMBO.baculo[0][0][1], 'pre', 'charge'], [.08, COMBO.baculo[0][0][1], 'l'], [.11, COMBO.baculo[0][1][1], 'pum', 'bolt'], [.2, COMBO.baculo[0][2][1], 'sos']] :
    s === 'punos' ? [   // onda: junta las manos en la cadera y las dos palmas salen juntas
      K_(.24, { h: [.1, -.6, 0], s: [.14, -.25, 0], c: [.08, -.2, 0], uaR: [.1, .35, .1], laR: [-1.35, 0, 0], uaL: [.05, -.5, -.3], laL: [-1.35, 0, 0], pL: [.04, 0, .16], pR: [-.08, 0, -.18], rR: [.1, -.7, 0], root: [0, -.15, -.07] }, 'pre', 'charge'),
      K_(.1, { h: [.1, -.64, 0], s: [.14, -.28, 0], c: [.08, -.22, 0], uaR: [.14, .35, .1], laR: [-1.35, 0, 0], uaL: [.08, -.5, -.3], laL: [-1.35, 0, 0], pL: [.04, 0, .16], pR: [-.08, 0, -.18], rR: [.1, -.7, 0], root: [0, -.165, -.08] }, 'l'),
      K_(.1, { h: [.12, 0, 0], s: [.14, 0, 0], c: [.06, 0, 0], uaR: [-1.65, 0, .33], laR: [-.06, 0, 0], hR: [-1.1, 0, 0], uaL: [-1.65, 0, -.33], laL: [-.06, 0, 0], hL: [-1.1, 0, 0], pL: [.04, 0, .36], ...EMPUJA, root: [0, -.14, .18] }, 'pum', 'bolt'),
      K_(.22, { h: [.1, 0, 0], s: [.1, 0, 0], c: [.04, 0, 0], uaR: [-1.62, 0, .33], laR: [-.04, 0, 0], hR: [-1.15, 0, 0], uaL: [-1.62, 0, -.33], laL: [-.04, 0, 0], hL: [-1.15, 0, 0], pL: [.04, 0, .36], ...EMPUJA, root: [0, -.14, .15] }, 'sos')] :
    [[.2, TAJO.reves[0][1], 'pre', 'charge'], [.1, TAJO.reves[1][1], 'pum', 'crescent'], [.18, TAJO.reves[2][1], 'sos']],
  // grito: se encoge y se abre de golpe
  buff: s => { const b = { h: [-.06, 0, 0], s: [-.16, 0, 0], c: [-.14, 0, 0], hd: [-.25, 0, 0], uaR: [.25, 0, -.75], laR: [-1.15, 0, 0], uaL: [.25, 0, .75], laL: [-1.15, 0, 0], pL: [.1, 0, .03], rL: [0, .35, 0], pR: [-.1, 0, -.02], rR: [0, -.35, 0], root: [0, -.07, 0] };
    return [K_(.28, { h: [.16, 0, 0], s: [.28, 0, 0], c: [.18, 0, 0], hd: [.2, 0, 0], uaR: [-.75, .4, .2], laR: [-2, 0, 0], uaL: [-.75, -.4, -.2], laL: [-2, 0, 0], pL: [.08, 0, .03], rL: [0, .3, 0], pR: [-.08, 0, -.02], rR: [0, -.3, 0], root: [0, -.17, 0] }, 'pre', 'charge'),
      [.16, b, 'b', 'roar'], [.4, Object.assign({}, b, { s: [-.18, 0, 0], root: [0, -.075, 0] }), 'sos']] },
  cura: s => [K_(.32, { h: [.02, 0, 0], s: [.06, 0, 0], c: [.05, 0, 0], hd: [.25, 0, 0], uaR: [-.85, .45, .2], laR: [-1.75, 0, 0], uaL: [-.85, -.45, -.2], laL: [-1.75, 0, 0], pL: [0, 0, .03], pR: [0, 0, -.02], root: [0, -.03, 0] }, 'io', 'charge'),
    [.28, { h: [-.03, 0, 0], s: [-.1, 0, 0], c: [-.08, 0, 0], hd: [-.3, 0, 0], uaR: [-2.5, 0, -.35], laR: [-.25, 0, 0], uaL: [-2.5, 0, .35], laL: [-.25, 0, 0], pL: [0, 0, .03], rL: [.35, 0, 0], pR: [0, 0, -.02], rR: [.35, 0, 0], root: [0, .03, 0] }, 'b', 'heal'],
    [.32, { h: [-.03, 0, 0], s: [-.11, 0, 0], c: [-.09, 0, 0], hd: [-.32, 0, 0], uaR: [-2.4, 0, -.5], laR: [-.2, 0, 0], uaL: [-2.4, 0, .5], laL: [-.2, 0, 0], pL: [0, 0, .03], rL: [.3, 0, 0], pR: [0, 0, -.02], rR: [.3, 0, 0], root: [0, .025, 0] }, 'sos']],
  control: s => [K_(.2, { h: [.04, -.45, 0], s: [.06, -.2, 0], c: [.04, -.15, 0], uaR: [-.7, .5, .2], laR: [-2, 0, 0], uaL: [-.6, .1, 0], laL: [-1.2, 0, 0], ...ATRAS, root: [0, -.08, -.04] }, 'pre', 'charge'),
    K_(.1, { h: [.08, .3, 0], s: [.1, .2, 0], c: [.06, .16, 0], uaR: [-1.5, -.65, .25], laR: [-.05, 0, 0], hR: [-1, 0, 0], uaL: [.1, 0, .2], laL: [-1.2, 0, 0], pL: [.02, 0, .26], ...EMPUJA, root: [0, -.09, .13] }, 'pum', 'bind'),
    K_(.25, { h: [.08, .32, 0], s: [.11, .2, 0], c: [.06, .18, 0], uaR: [-1.53, -.68, .25], laR: [-.02, 0, 0], hR: [-1.1, 0, 0], uaL: [.15, 0, .25], laL: [-1.2, 0, 0], pL: [.02, 0, .26], ...EMPUJA, root: [0, -.095, .14] }, 'sos')],
  debuff: s => [K_(.2, { h: [.04, .3, 0], s: [.06, .2, 0], c: [.04, .15, 0], uaL: [-.7, -.5, -.2], laL: [-2, 0, 0], uaR: [-.3, 0, -.1], laR: [-1, 0, 0], ...ATRAS, root: [0, -.08, -.04] }, 'pre', 'charge'),
    K_(.1, { h: [.08, -.5, 0], s: [.1, -.2, 0], c: [.06, -.16, 0], uaL: [-1.5, .86, -.25], laL: [-.05, 0, 0], hL: [-1, 0, 0], uaR: [.1, 0, -.2], laR: [-1, 0, 0], pL: [.02, 0, .26], ...ATRAS, root: [0, -.09, .12] }, 'pum', 'curse'),
    K_(.25, { h: [.08, -.52, 0], s: [.11, -.2, 0], c: [.06, -.18, 0], uaL: [-1.53, .9, -.25], laL: [-.02, 0, 0], hL: [-1.1, 0, 0], uaR: [.15, 0, -.25], laR: [-1, 0, 0], pL: [.02, 0, .26], ...ATRAS, root: [0, -.095, .13] }, 'sos')],
  // paso evasivo: brinca hacia atrás y cae agazapado
  mov: s => [K_(.1, { h: [.14, -.1, 0], s: [.22, 0, 0], c: [.1, 0, 0], uaR: [-.5, 0, -.1], laR: [-1.2, 0, 0], uaL: [-.5, 0, .1], laL: [-1.2, 0, 0], root: [0, -.17, .04] }, 'pre'),
    K_(.17, { h: [.1, -.1, 0], s: [.2, 0, 0], c: [.1, 0, 0], uaR: [-.9, 0, -.4], laR: [-.6, 0, 0], uaL: [-.9, 0, .4], laL: [-.6, 0, 0], pL: [.02, .34, .22], rL: [.6, 0, 0], pR: [-.02, .28, .02], rR: [.8, 0, 0], root: [0, .18, 0] }, 'salto', 'blink'),
    K_(.14, { h: [.2, -.2, 0], s: [.3, 0, 0], c: [.14, 0, 0], uaR: [.2, 0, -.5], laR: [-.6, 0, 0], uaL: [-.6, 0, .2], laL: [-.9, 0, 0], pL: [.04, 0, .24], pR: [-.06, 0, -.2], rR: [.6, -.3, 0], root: [0, -.2, 0] }, 'cae', 'dust'),
    K_(.12, { h: [.2, -.2, 0], s: [.3, 0, 0], c: [.14, 0, 0], uaR: [.2, 0, -.5], laR: [-.6, 0, 0], uaL: [-.6, 0, .2], laL: [-.9, 0, 0], pL: [.04, 0, .24], pR: [-.06, 0, -.2], rR: [.6, -.3, 0], root: [0, -.21, 0] }, 'sos')],
  invoca: s => [K_(.28, { h: [-.04, -.15, 0], s: [-.1, 0, 0], c: [-.08, 0, 0], hd: [-.25, .1, 0], uaR: [-2.8, 0, 0], laR: [-.25, 0, 0], uaL: [-.4, 0, .15], laL: [-1, 0, 0], rR: [.45, -.3, 0], root: [0, .02, -.02] }, 'pre', 'charge'),
    K_(.13, { h: [.12, .1, 0], s: [.16, .08, 0], c: [.1, .08, 0], uaR: [-1.2, -.2, .15], laR: [-.1, 0, 0], uaL: [.2, 0, .25], laL: [-.9, 0, 0], pL: [.02, 0, .24], ...EMPUJA, root: [0, -.12, .1] }, 'pum', 'summon'),
    K_(.3, { h: [.12, .12, 0], s: [.17, .08, 0], c: [.1, .08, 0], uaR: [-1.15, -.2, .15], laR: [-.08, 0, 0], uaL: [.25, 0, .3], laL: [-.9, 0, 0], pL: [.02, 0, .24], ...EMPUJA, root: [0, -.125, .105] }, 'sos')] });

// ---------------- reproducir un golpe ----------------
// e.act = { t, T[] fin de cada tramo, ks[] poses completas, canc: desde cuándo se puede cortar para moverse o encadenar el siguiente }
function play(e, seq, color, onHit, max) {
  const st0 = STANCE[e.P.style] || {}, ks = [], T_ = []; let t = 0, canc = 0;
  const giroFin = seq.reduce((a, k) => k[1] && k[1].giro ? k[1].giro[1] : a, 0);
  for (const [d, p, ez, f] of seq) { t += d; ks.push({ d, p: Object.assign({}, st0, p || {}), e: EZ[ez] || EZ.o, fx: f }); T_.push(t); if (f && f !== 'charge') canc = t }
  ks.push({ d: .3, p: giroFin ? Object.assign({}, st0, { giro: [0, Math.round(giroFin / TAU_) * TAU_, 0] }) : st0, e: EZ.io }); T_.push(t + .3);
  canc = canc ? Math.min(t, canc + .1) : t; const v = max && canc > max ? Math.min(2.2, canc / max) : 1;   // con mucha velocidad de ataque el golpe se acelera para caber
  e.act = { ks, T: T_, t: 0, v, canc, from: Object.assign({}, e.cur || st0), color, onHit, hit: false };
}
function muestra(A, t) {
  const o = {}, ks = A.ks, T_ = A.T, nom = A.nom || (A.nom = [...new Set([A.from, ...ks.map(k => k.p)].flatMap(p => Object.keys(p)))]);
  for (const b of nom) { const tb = Math.max(0, t - (RETRASO[b] || 0)); let i = 0; while (i < ks.length - 1 && tb >= T_[i]) i++;
    const k = ks[i], a = (i ? ks[i - 1].p : A.from)[b] || Z3, z = k.p[b] || Z3, q = k.e(Math.max(0, Math.min(1, (tb - (i ? T_[i - 1] : 0)) / k.d))); o[b] = [a[0] + (z[0] - a[0]) * q, a[1] + (z[1] - a[1]) * q, a[2] + (z[2] - a[2]) * q] }
  return o;
}
// Avanza el golpe y lanza sus efectos; devuelve la pose o null si terminó.
function golpeTick(e, dt) {
  const A = e.act, P = e.P; A.t += dt * A.v; const t = A.t;
  A.ks.forEach((k, i) => { if (!k.fx || k.fired) return; const t0 = i ? A.T[i - 1] : 0, ya = k.fx === 'charge' || k.fx === 'whirl' ? t >= t0 : t >= t0 + k.d * .82; if (!ya) return;
    k.fired = 1; heroFxEvent(k.fx, P, A.color); if (k.fx !== 'charge' && !A.hit) { A.hit = true; A.onHit && A.onHit() } });
  // embestida o salto evasivo: el personaje se traslada de verdad durante un tramo
  if (A.ava) { const v = A.ava, k = Math.max(0, Math.min(1, (t - v.t0) / (v.t1 - v.t0))), d = k - (v.k || 0); v.k = k; if (d > 0) { const [nx, nz] = collide(e.x + v.x * d, e.z + v.z * d, .45); e.x = nx; e.z = nz } }
  if (t >= A.T[A.T.length - 1] + .05) { if (!A.hit && A.onHit) { A.hit = true; A.onHit() } if (e.act === A) e.act = null; return null }
  return muestra(A, t);
}
// ¿Ya se puede cortar el golpe (para caminar o encadenar)?
const golpeCorta = A => A.t >= A.canc && (A.hit || !A.onHit);

// ---------------- que nada salte ----------------
// Cuando cambia el modo (golpe → correr, sentarse, caer…) guarda la diferencia con lo que se veía y la va disolviendo.
function suaviza(e, modo, pose, dt, dur) {
  if (e._modo !== modo) {
    if (e._modo != null && e.cur) { const d = {}; for (const k of new Set([...Object.keys(e.cur), ...Object.keys(pose)])) { const a = e.cur[k] || Z3, b = pose[k] || Z3; d[k] = [a[0] - b[0], a[1] - b[1], a[2] - b[2]] }
      if (d.giro) d.giro[1] = Math.atan2(Math.sin(d.giro[1]), Math.cos(d.giro[1])); e._dif = d; e._difT = 0; e._difD = dur || .22 }
    e._modo = modo }
  if (!e._dif) return pose; e._difT += dt; const x = e._difT / e._difD; if (x >= 1) { e._dif = null; return pose }
  const w = 1 - x * x * (3 - 2 * x), o = Object.assign({}, pose); for (const k in e._dif) { const a = o[k] || Z3, b = e._dif[k]; o[k] = [a[0] + b[0] * w, a[1] + b[1] * w, a[2] + b[2] * w] } return o;
}
// Un pie que cambia de sitio se levanta: da el paso en vez de patinar.
function pasoLibre(e, pose, dt) {
  const m = e._pies || (e._pies = {}); for (const s of ['L', 'R']) { const p = pose['p' + s] || Z3, q = m[s] || (m[s] = { x: p[0], z: p[2], y: 0 }), v = Math.hypot(p[0] - q.x, p[2] - q.z) / Math.max(dt, 1e-3); q.x = p[0]; q.z = p[2];
    q.y += (Math.min(.07, Math.max(0, v - .08) * .055) - q.y) * Math.min(1, dt * 26); if (q.y > .002 && p[1] < q.y) pose['p' + s] = [p[0], q.y, p[2]] }
}
// Los efectos del héroe se diseñaron para un cuerpo más alto: se achican para que el destello salga en el puño y no sobre la cabeza.
const _fxHeroe = heroFxEvent;
heroFxEvent = function (ev, P, c) {
  if (!P.fxg) { P.fxg = new T.Group(); P.fxg.scale.setScalar(.72); P.g.add(P.fxg) }
  P.fxg.position.set(0, 0, 0); return _fxHeroe(ev, { g: P.fxg, style: P.style }, c);
};
