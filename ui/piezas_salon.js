// ui/piezas_salon.js — las piezas talladas de los tres salones: yunque, martillo, horno, barriles, pedestal, cristales, libro y mesas.
// Usa FIG (adornos.js): color pintado por vértice, la misma luz por franjas que el personaje y un solo contorno por pieza.
// Las medidas van en unidades del salón; K reduce la pieza y agranda el grupo, para que textura y contorno queden al tamaño de la sala.
const TALLA = (() => {
  const { crea, esf, tubo, petalo, cristal, REDON } = FIG, K = 3.2, PI = Math.PI;
  const azar = s => () => ((s = (s * 16807) % 2147483647) / 2147483647), C = c => c.isColor ? c : lin(c);
  const mix = (a, b, k) => C(a).clone().lerp(C(b), Math.min(1, Math.max(0, k)));
  function taller3(par, pos, rot) {
    const f = crea(par), p0 = f.p; f.raiz.scale.setScalar(K); if (pos) f.raiz.position.set(...pos); if (rot) f.raiz.rotation.set(...rot);
    const d = v => v && v.map(x => x / K);
    const w = { f, g: (g, t, c, pos, rot, s = 1, o = {}) => { const q = g.clone(); q.scale(1 / K, 1 / K, 1 / K); const cc = typeof c === 'function' ? (x, y, z, u) => c(x * K, y * K, z * K, u) : c; p0.call(f, q, t, cc, d(pos), rot, s, o); return w }, fin: () => { f.fin(); f.raiz.traverse(m => { m.castShadow = m.receiveShadow = false }); return f.raiz } };
    return w;
  }
  const malla2 = (V, U, I) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(V, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); let v = 0; for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3; v += V[a] * (V[b + 1] * V[c + 2] - V[b + 2] * V[c + 1]) - V[a + 1] * (V[b] * V[c + 2] - V[b + 2] * V[c]) + V[a + 2] * (V[b] * V[c + 1] - V[b + 1] * V[c]) } if (v < 0) for (let i = 0; i < I.length; i += 3) { const x = I[i]; I[i] = I[i + 1]; I[i + 1] = x } g.setIndex(I); g.computeVertexNormals(); return g };
  // bloque: secciones apiladas [y, medio ancho, medio fondo, corrimiento x, corrimiento z] con esquinas redondeadas; e alto = más cuadrado
  function bloque(S, e = 5, n = 32) { if (GFX.movil && n > 16) n = Math.round(n * .3) * 2;
    const V = [], U = [], I = [], m = S.length, pt = (s, j) => { const a = j / n * TAUC, c = Math.cos(a), q = Math.sin(a), r = Math.pow(Math.pow(Math.abs(c), e) + Math.pow(Math.abs(q), e), -1 / e); return [c * r * s[1] + (s[3] || 0), s[0], q * r * s[2] + (s[4] || 0)] };
    S.forEach((s, i) => { for (let j = 0; j <= n; j++) { V.push(...pt(s, j)); U.push(i / (m - 1), j / n) } });
    for (let i = 0; i < m - 1; i++) for (let j = 0; j < n; j++) { const a = i * (n + 1) + j, b = a + n + 1; I.push(a, b, a + 1, a + 1, b, b + 1) }
    for (const [i, dn] of [[0, 1], [m - 1, 0]]) { const s = S[i], c = V.length / 3; V.push(s[3] || 0, s[0], s[4] || 0); U.push(dn ? 0 : 1, 0); for (let j = 0; j <= n; j++) { V.push(...pt(s, j)); U.push(dn ? 0 : 1, j / n) } for (let j = 0; j < n; j++) dn ? I.push(c, c + 1 + j, c + 2 + j) : I.push(c, c + 2 + j, c + 1 + j) }
    return malla2(V, U, I);
  }
  // torno: perfil [radio, y]; onda(a, y) cambia el radio según el ángulo; caras: lados planos (8 = octágono)
  function torno(S, o = {}) {
    const n = o.caras || (GFX.movil && !o.onda ? Math.round((o.n || 28) * .6) : o.n || 28), plano = !!o.caras, V = [], U = [], I = []; for (const [i, s] of S.entries()) for (let j = 0; j <= n; j++) { const a = j / n * TAUC + (o.giro || 0), k = o.onda ? o.onda(a, s[1]) : 1; V.push(Math.cos(a) * s[0] * k, s[1], Math.sin(a) * s[0] * k); U.push(i / (S.length - 1), j / n) }
    for (let i = 0; i < S.length - 1; i++) for (let j = 0; j < n; j++) { const a = i * (n + 1) + j, b = a + n + 1; I.push(a, b, a + 1, a + 1, b, b + 1) }
    let g = malla2(V, U, I); if (plano) { g = g.toNonIndexed(); g.computeVertexNormals() } return g;
  }
  const aro = (w, r, t, y, tipo, c, s = [1, 1, 1], n = 40) => w.g(new T.TorusGeometry(r, t, 8, n), tipo, c, [0, y, 0], [PI / 2, 0, 0], s);
  const remache = (w, p, r, c = ['#7a4a14', '#ffd878'], t = 'oro') => w.g(esf(r, .5), t, c, p);
  // arabesco: espiral de oro sobre una cara (plano x-y)
  const espiral = (x, y, z, r, s, g = 1, cola = [0, 0]) => { const P = []; for (let i = 0; i <= 16; i++) { const u = i / 16, a = u * 5.4, q = r * (1 - u * .84); P.push(new T.Vector3(x + s * (Math.cos(a) * q - r), y + g * Math.sin(a) * q, z)) } if (cola[0] || cola[1]) P.unshift(new T.Vector3(x + s * cola[0], y + g * cola[1], z)); return tubo(P, u => .021 * (1 - u * .45), { n: 26, s: 6 }) };
  const ORO = ['#6e3c10', '#d8942c', '#ffe08a'], FIERRO = ['#1a1e34', '#4a5678', '#a4b4d8'], PLATA = ['#5a6c96', '#b6c8e6', '#ffffff'], ROBLE = ['#3a1f12', '#7c4a28', '#b87a48'];
  const gema = (w, p, r, c, rot) => { w.g(new T.OctahedronGeometry(r, 0), 'joya', c, p, rot, [.8, 1.25, .5]) };

  // ---------- Gran Forja ----------
  function yunque(par) {
    const w = taller3(par, [0, .87, 0]), z0 = .315;
    const hierro = (x, y, z) => { const b = Math.min(1, Math.max(0, y / .66)), filo = Math.max(0, 1 - Math.abs(y - .655) / .03) + Math.max(0, 1 - Math.abs(y - .12) / .03) * .5; return mix(mix('#141a30', '#4a5a86', b), '#d4e4ff', filo * .7 + (Math.sin(x * 37 + y * 51) * Math.sin(z * 43 + x * 13) > .72 ? .16 : 0)) };
    w.g(bloque([[0, .5, .33], [.015, .52, .35], [.09, .52, .35], [.12, .48, .33], [.15, .37, .27], [.22, .26, .2], [.3, .235, .185], [.37, .29, .21], [.43, .5, .28], [.48, .68, .31], [.5, .7, z0], [.635, .7, z0], [.66, .68, .3]], 7, 44), 'acero', hierro);
    // cara de trabajo: acero pulido con filo claro
    w.g(bloque([[.645, .71, .3], [.655, .725, .318], [.69, .725, .318], [.7, .712, .305]], 12, 44), 'acero', (x, y, z) => mix('#8fa4cc', '#ffffff', (Math.abs(x) > .69 || Math.abs(z) > .29 ? .85 : .35) + Math.sin(x * 60) * .05));
    w.g(bloque([[.701, .045, .045], [.703, .045, .045]], 8, 12), 'liso', '#11131c', [-.52, 0, 0], undefined, 1, { sil: false });
    // cuerno: nace redondo y sube al final
    w.g(bloque([[.62, .16, .27], [.72, .155, .255], [.86, .14, .22, -.01], [1.02, .112, .172, -.03], [1.18, .078, .118, -.062], [1.32, .042, .062, -.1], [1.4, .012, .018, -.128]], 2.4, 24), 'acero', (x, y, z) => mix('#22294a', '#b4c8ee', (y - .55) * .9 + Math.max(0, -x) * 1.6), [0, .53, 0], [0, 0, -PI / 2]);
    // talón escalonado
    w.g(bloque([[.62, .1, .25], [.86, .095, .24], [.94, .08, .21], [.97, .06, .18]], 6, 28), 'acero', (x, y) => mix('#4a5a86', '#22294a', (y - .6) * 2.4), [0, .575, 0], [0, 0, PI / 2]);
    // zuncho de oro con gema de brasa
    w.g(bloque([[.2, .275, .215], [.21, .3, .235], [.33, .28, .228], [.345, .255, .21]], 6, 36), 'oro', ORO); w.g(bloque([[.235, .312, .248], [.25, .318, .254], [.29, .314, .252], [.305, .3, .244]], 6, 36), 'oro', ['#a86a1c', '#ffe9a4']);
    for (const s of [-1, 1]) {
      w.g(torno([[.001, .03], [.07, .026], [.088, 0], [.07, -.02]], { n: 18 }), 'oro', ORO, [0, .275, s * .25], [s * PI / 2, 0, 0]); gema(w, [0, .275, s * .275], .062, ['#ff3a08', '#ffb03a', '#fff2b0']);
      // filigrana: dos volutas y una llama sobre la cara, con runas encendidas
      for (const q of [-1, 1]) { w.g(espiral(q * .5, .57, s * (z0 + .004), .062, q, 1, [-.28, -.03]), 'oro', ORO); w.g(espiral(q * .34, .545, s * (z0 + .004), .036, -q, -1), 'oro', ORO); w.g(petalo(.085, .026, { per: REDON, th: .012 }), 'oro', ORO, [q * .085, .53, s * z0], [0, 0, -q * .7]); for (const [x, y] of [[.44, .045], [.3, .045]]) remache(w, [q * x, y + .01, s * .35], .022) }
      w.g(petalo(.14, .04, { per: REDON, th: .014 }), 'oro', ORO, [0, .5, s * z0]); w.g(petalo(.075, .02, { per: REDON, th: .02 }), 'luz', ['#ff5a14', '#ffe08a'], [0, .515, s * (z0 + .003)], undefined, 1, { sil: false });
      for (let i = 0; i < 7; i++) { const x = (i - 3) * .115, h = i % 2; w.g(petalo(.045, .006, { th: .004, per: () => 1 }), 'luz', ['#ff8a2a', '#ffd27a'], [x, .055, s * .352], [0, 0, h ? .45 : -.45], 1, { sil: false }); w.g(petalo(.034, .005, { th: .004, per: () => 1 }), 'luz', '#ff9c3c', [x + (h ? -.014 : .014), .07, s * .352], [0, 0, h ? -.9 : .9], 1, { sil: false }) }
    }
    return w.fin();
  }
  function tocon(par) {
    const w = taller3(par, [0, .37, 0]), r = azar(17), bul = (a, y) => 1 + .045 * Math.abs(Math.sin(a * 11 + Math.sin(y * 9) * .5)) + .03 * Math.sin(a * 5 + 1) + (y < .12 ? .13 * Math.pow(Math.abs(Math.sin(a * 3.5)), 3) * (1 - y / .12) : 0);
    w.g(torno([[.75, 0], [.73, .05], [.69, .12], [.66, .24], [.65, .38], [.655, .46], [.63, .5]], { n: 88, onda: bul }), 'madera', (x, y, z) => { const a = Math.atan2(z, x), s = Math.abs(Math.sin(a * 11 + Math.sin(y * 9) * .5)); return mix('#2c160c', '#9a5e34', s * .75 + y * .4) });
    w.g(torno([[.63, .5], [.6, .512], [.5, .514], [.4, .51], [.3, .514], [.2, .51], [.1, .514], [.001, .512]], { n: 44, onda: a => 1 + .03 * Math.sin(a * 5 + 1) }), 'madera', (x, y, z) => { const q = Math.hypot(x, z * 1.04) + Math.sin(Math.atan2(z, x) * 3) * .012; return mix('#a8703e', '#f0c88c', .5 + .5 * Math.sin(q * 62)) });
    for (const y of [.14, .37]) { w.g(torno([[.665, -.035], [.695, -.032], [.7, 0], [.695, .032], [.665, .035]], { n: 48 }), 'acero', FIERRO, [0, y + .02, 0]); for (let i = 0; i < 12; i++) { const a = i / 12 * TAUC + .13; remache(w, [Math.cos(a) * .705, y + .02, Math.sin(a) * .705], .02, ['#6a4a2a', '#f0c070']) } }
    // clavos que sujetan el yunque y astillas
    for (const s of [-1, 1]) for (const q of [-1, 1]) w.g(new T.BoxGeometry(.05, .07, .05), 'acero', FIERRO, [s * .5, .545, q * .28], [r() * .3, r(), 0]);
    // martillo de mano y tenaza colgados al frente
    const h = [-.42, .28, .6]; w.g(tubo([[0, .02, 0], [0, -.3, .01]], .017, { n: 4, s: 8 }), 'madera', ROBLE, h, [0, -.55, .12]); w.g(bloque([[-.085, .03, .03], [-.07, .036, .036], [.04, .032, .032], [.085, .014, .034]], 5, 20), 'acero', FIERRO, [h[0], h[1] + .03, h[2]], [PI / 2, 0, PI / 2 - .12]);
    for (const s of [-1, 1]) w.g(tubo([[s * .05, -.34, 0], [s * .022, -.16, 0], [-s * .004, -.05, 0], [-s * .045, .02, 0], [-s * .03, .085, 0], [0, .1, 0]], .0125, { n: 14, s: 6 }), 'acero', FIERRO, [.42, .33, .61], [0, .55, -.1]);
    return w.fin();
  }
  function martillo(par) {
    const w = taller3(par, [0, .46, 0]), az = (x, y, z) => mix('#1a2040', '#96aad6', .35 + z * .5 + Math.abs(x) * .3 + (Math.sin(x * 23 + y * 31) * Math.sin(z * 29) > .7 ? .12 : 0));
    w.g(bloque([[-.98, .4, .42], [-.95, .47, .5], [-.78, .47, .5], [-.7, .37, .4], [-.62, .34, .37], [-.34, .34, .37], [-.28, .42, .45], [.28, .42, .45], [.34, .34, .37], [.62, .34, .37], [.7, .37, .4], [.78, .47, .5], [.95, .47, .5], [.98, .4, .42]], 5.5, 40), 'acero', (x, y, z) => az(y, x, z), [0, 0, 0], [0, 0, PI / 2]);
    for (const s of [-1, 1]) { w.g(bloque([[-.06, .485, .515], [-.045, .51, .54], [.045, .51, .54], [.06, .485, .515]], 5.5, 40), 'oro', ORO, [s * .86, 0, 0], [0, 0, PI / 2]); w.g(bloque([[-.03, .36, .39], [0, .385, .415], [.03, .36, .39]], 5.5, 36), 'oro', ORO, [s * .48, 0, 0], [0, 0, PI / 2]);
      for (const q of [-1, 1]) for (const y of [-.3, 0, .3]) remache(w, [s * .86, y, q * .54], .034);
      // sol de oro con corazón de brasa en cada cara
      w.g(torno([[.001, .05], [.2, .045], [.23, .02], [.25, 0], [.2, -.03]], { n: 30 }), 'oro', ORO, [0, 0, s * .45], [s * PI / 2, 0, 0]); for (let i = 0; i < 12; i++) { const a = i / 12 * TAUC; w.g(petalo(i % 2 ? .11 : .15, .035, { th: .016 }), 'oro', ORO, [Math.cos(a) * .22, Math.sin(a) * .22, s * .465], [0, 0, a - PI / 2]) } gema(w, [0, 0, s * .51], .12, ['#ff3a08', '#ffb03a', '#fff2b0']) }
    // mango: madera con vendas de cuero, cuello y pomo
    w.g(tubo([[0, .3, 0], [0, 2.95, 0]], u => .125 - .02 * Math.sin(u * 3), { n: 10, s: 14 }), 'madera', ROBLE); for (let i = 0; i < 9; i++) aro(w, .13, .035, 1.5 + i * .075, 'cuero', ['#4a1a12', '#a8402c'], [1, 1, 1], 18); w.g(torno([[.2, .4], [.26, .44], [.26, .52], [.18, .6], [.16, .72], [.2, .76], [.14, .82]], { n: 24 }), 'oro', ORO); aro(w, .15, .04, 1.4, 'oro', ORO); aro(w, .15, .04, 2.2, 'oro', ORO);
    return w.fin();
  }
  // cabeza de dragón de bronce: la clave del horno. Boca abierta con fuego dentro
  function dragon(par, pos, s = 1) {
    const w = taller3(par, pos), B = ['#2a1014', '#7c2a1c', '#d8702c'], CU = ['#7a4a20', '#f0d8a0', '#fffaf0']; w.f.raiz.scale.multiplyScalar(s);
    w.g(torno([[.001, .02], [.5, .02], [.6, 0], [.62, -.08], [.5, -.12]], { n: 36 }), 'oro', ORO, [0, .02, -.12], [PI / 2, 0, 0]); for (let i = 0; i < 16; i++) { const a = i / 16 * TAUC; remache(w, [Math.cos(a) * .55, .02 + Math.sin(a) * .55, -.1], .035) }
    w.g(esf(.36), 'oro', (x, y, z) => mix(B[0], B[2], .4 + y * 1.1), [0, .08, .08], undefined, [1, .86, .9]);
    w.g(bloque([[0, .27, .19], [.12, .23, .15], [.3, .145, .1], [.42, .15, .095], [.5, .09, .06]], 3, 28), 'oro', (x, y, z) => mix(B[1], B[2], .35 - z * 4), [0, .0, .22], [PI / 2 + .16, 0, 0]);   // hocico
    w.g(bloque([[0, .24, .07], [.2, .2, .06], [.42, .13, .05], [.48, .07, .03]], 3, 24), 'oro', B, [0, -.3, .16], [PI / 2 + .42, 0, 0]);   // quijada
    w.g(esf(.2), 'luz', (x, y, z) => mix('#d82a04', '#ffa028', .45 + y * 3), [0, -.17, .26], undefined, [.95, .5, .9], { sil: false });
    for (const q of [-1, 1]) {
      w.g(tubo([[q * .03, .08, .5], [q * .12, .2, .42], [q * .27, .31, .28], [q * .44, .36, .04]], u => .045 + .04 * Math.sin(u * 3), { n: 12, s: 8 }), 'oro', ORO);   // ceja
      w.g(petalo(.17, .042, { per: REDON, th: .03 }), 'luz', ['#fff6b0', '#ff9a1a'], [q * .1, .1, .42], [.0, q * .5, -q * 1.02], undefined, 1, { sil: false }); w.g(esf(.034, .5), 'oro', B, [q * .075, -.06, .69]);
      w.g(tubo([[q * .2, .3, .06], [q * .36, .52, -.02], [q * .58, .66, 0], [q * .78, .62, .1], [q * .86, .46, .18]], u => .1 * (1 - u) + .006, { n: 22, s: 10 }), 'cuero', CU); for (const [u, r] of [[0, .105], [.2, .088], [.4, .068]]) w.g(esf(r, .5), 'oro', ORO, [q * (.2 + u * .75), .3 + u * .75 - u * u * .4, .06 - u * .16], undefined, [1, .35, 1]);
      for (let i = 0; i < 4; i++) w.g(petalo(.3 - i * .045, .06, { curva: .5, th: .02 }), 'oro', B, [q * .32, .06 - i * .12, -.02 + i * .03], [.2, 0, -q * (1.15 + i * .3)]);   // barbas
      for (let i = 0; i < 4; i++) { w.g(new T.ConeGeometry(.026, .1 - i * .012, 6), 'cuero', CU, [q * (.1 + i * .035), -.15 + i * .012, .66 - i * .11], [PI, 0, 0]); w.g(new T.ConeGeometry(.022, .075, 6), 'cuero', CU, [q * (.07 + i * .035), -.4 + i * .035, .52 - i * .1]) }
    }
    for (let i = 0; i < 4; i++) w.g(petalo(.16 - i * .02, .04, { th: .02 }), 'oro', ORO, [0, .34 - i * .02, .1 + i * .11], [-.5 + i * .12, 0, 0]);
    return w.fin();
  }
  // piedras talladas de un arco: cada dovela con su tono, en una sola malla
  function dovelas(par, pos, r, n, a0, a1, o = {}) {
    const w = taller3(par, pos), az = azar(o.s || 5), [h, p] = o.m || [.34, .36], ca = (a1 - a0) / n * r * .5 * .9; for (let i = 0; i <= n; i++) { if (o.clave && Math.abs(i - n / 2) < .6) continue; const a = a0 + i / n * (a1 - a0), k = az(), t = mix(o.c[0], o.c[1], k * 1.25 - .12), q = 1 + (az() - .5) * .07; w.g(bloque([[-p, ca * .93, h * .93], [-p + .05, ca, h], [p - .07, ca, h], [p, ca * .88, h * .88]], 7, 28), 'piedra', (x, y) => mix(t, o.c[2], y > p - .06 ? .55 : y * .18), [r, 0, 0], [PI / 2, 0, 0], [q, 1, 1], { gz: a }) }
    return w;
  }
  // barril de duelas con agua de temple o brasas
  function barril(par, pos, brasas, ry) {
    const w = taller3(par, pos, [0, ry || 0, 0]), N = 14, du = a => { const q = ((a / TAUC * N) % 1 + 1) % 1; return 1 - .05 * Math.pow(Math.abs(q * 2 - 1), 10) };
    w.g(torno([[.4, 0], [.42, .02], [.47, .22], [.5, .48], [.48, .74], [.44, .94], [.43, .98], [.38, .98], [.385, .86]], { n: N * 6, onda: du }), 'madera', (x, y, z) => { const a = Math.atan2(z, x) / TAUC * N, i = Math.floor(a), q = ((a % 1) + 1) % 1; return mix('#2c160c', i % 3 ? '#a3663a' : '#8a5230', (1 - Math.pow(Math.abs(q * 2 - 1), 8)) * .85 + y * .15) });
    for (const [y, r] of [[.14, .465], [.34, .5], [.64, .505], [.84, .475]]) { w.g(torno([[r - .02, -.04], [r + .012, -.036], [r + .015, 0], [r + .004, .036], [r - .03, .04]], { n: 40 }), 'acero', FIERRO, [0, y, 0]); for (let i = 0; i < 8; i++) { const a = i / 8 * TAUC; remache(w, [Math.cos(a) * (r + .018), y, Math.sin(a) * (r + .018)], .018, ['#6a4a2a', '#f0c070']) } }
    if (brasas) { const az = azar(7); for (let i = 0; i < 26; i++) { const a = az() * TAUC, q = Math.sqrt(az()) * .34, hot = az(); w.g(new T.DodecahedronGeometry(.07 + az() * .035, 0), hot > .45 ? 'luz' : 'liso', hot > .45 ? ['#c81e04', '#ffb03a'] : '#2a1c20', [Math.cos(a) * q, .9 + (1 - q * 2.4) * .12, Math.sin(a) * q], [az() * 3, az() * 3, 0]) }
      w.g(tubo([[.1, .88, .05], [.2, 1.5, .12]], .02, { n: 3, s: 7 }), 'acero', FIERRO); w.g(bloque([[0, .05, .014], [.5, .045, .012], [.62, .004, .004]], 2.5, 12), 'acero', (x, y) => mix('#ffb04a', '#8b93aa', y * 2.2), [-.08, .92, -.08], [.12, .5, .22]) }
    else { w.g(torno([[.385, .86], [.3, .872], [.2, .86], [.1, .875], [.001, .862]], { n: 28 }), 'joya', (x, y, z) => mix('#1c5a8a', '#b8f0ff', .4 + .6 * Math.sin(Math.hypot(x - .06, z) * 48)), undefined, undefined, 1, { sil: false });
      w.g(tubo([[.08, .85, .02], [.2, 1.24, .06]], .022, { n: 4, s: 8 }), 'cuero', ['#4a1a12', '#b04a30']); w.g(bloque([[-.13, .02, .02], [0, .03, .03], [.13, .02, .02]], 4, 14), 'oro', ORO, [.1, .93, .027], [0, 0, PI / 2 - .3]); w.g(esf(.034), 'oro', ORO, [.205, 1.27, .062]) }
    return w.fin();
  }
  // lingotes apilados: un color por metal
  function lingotes(par, pos, ry, L) { const w = taller3(par, pos, [0, ry, 0]); L.forEach(([x, y, z, g, c]) => w.g(bloque([[0, .23, .1], [.02, .24, .11], [.1, .2, .075], [.12, .185, .06]], 8, 24), 'oro', c, [x, y, z], [0, g, 0])); return w.fin() }

  // ---------- Cámara del Temple ----------
  function racimos(par, L) {
    const w = taller3(par), PAL = { a: ['#0a1c66', '#1c62d8', '#4ab4ff', '#d8f6ff'], v: ['#20106a', '#5a38e0', '#a884ff', '#f0e4ff'], t: ['#083a66', '#1490d0', '#50e4f0', '#e0ffff'] };
    for (const [x, z, s, k, sem] of L) { const r = azar(sem * 97 + 13), n = 6 + Math.floor(r() * 3);
      for (let i = 0; i < 4; i++) { const a = r() * TAUC, q = .28 * s * (.4 + r()); w.g(new T.DodecahedronGeometry(.3 * s * (.7 + r() * .5), 0), 'piedra', ['#141c46', '#3c5496', '#a8c4f0'], [x + Math.cos(a) * q, .02, z + Math.sin(a) * q], [r() * 3, r() * 3, 0], [1.2, .6, 1.1]) }
      for (let i = 0; i < n; i++) { const a = i / n * TAUC + r(), in0 = i ? .22 + r() * .38 : .04, l = (i ? .6 + r() * .75 : 1.75) * s, R = (i ? .085 + r() * .08 : .2) * s; const q = new T.Euler(Math.sin(a) * in0, r() * 3, -Math.cos(a) * in0); w.g(cristal(l, R, 6), 'joya', PAL[k], [x + Math.cos(a) * .2 * s * (i ? 1 : 0), .02, z + Math.sin(a) * .2 * s * (i ? 1 : 0)], [q.x, q.y, q.z]); } }
    return w.fin();
  }
  function pedestal(par) {
    const w = taller3(par), O = PI / 8, PD = ['#24387e', '#6d8fd0', '#c4dcff'], t = (S, c = PD, ti = 'piedra') => w.g(torno(S, { caras: 8, giro: O }), ti, c);
    t([[2.14, 0], [2.14, .12], [2.04, .2], [1.72, .2]]); t([[1.72, .2], [1.72, .34], [1.6, .42], [1.02, .42]], ['#34509c', '#a8c6f2']); t([[1.02, .42], [.98, .5], [.72, .6], [.6, .74], [.62, .86], [.86, 1], [1, 1.05]]); t([[1, 1.05], [1.04, 1.08], [1.04, 1.15], [.98, 1.18]], PLATA, 'acero'); t([[.98, 1.18], [.84, 1.14], [.001, 1.13]], ['#3f66b8', '#9cc4f4']);
    for (const [r, y, g] of [[2.06, .2, .035], [1.63, .42, .04], [1, .455, .035]]) w.g(new T.TorusGeometry(r, g, 6, 8), 'acero', PLATA, [0, y, 0], [PI / 2, 0, O]);
    w.g(torno([[.63, .66], [.66, .68], [.66, .76], [.64, .78]], { caras: 8, giro: O }), 'acero', PLATA);
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAUC + PI / 8 * 0 + PI / 2, c = Math.cos(a), s = Math.sin(a), ry = -a + PI / 2, P = (r, y) => [c * r, y, s * r];
      // lunas de plata en la copa, gemas en el borde y runas de agua en la grada
      w.g(new T.TorusGeometry(.075, .02, 7, 18, 4.2), 'acero', PLATA, P(.80, .94), [-.75, ry, 0, 'YXZ'], [1, 1, 1], { yxz: true }); gema(w, P(1.0, 1.115), .06, ['#1c7ae0', '#8fe8ff', '#ffffff'], [0, ry, 0]);
      w.g(petalo(.1, .012, { th: .008, per: () => 1 }), 'luz', ['#58d0ff', '#e8fbff'], P(1.62, .29), [0, ry, 0], 1, { sil: false, yxz: true }); for (const q of [-1, 1]) w.g(petalo(.07, .01, { th: .008, per: () => 1 }), 'luz', '#8fe4ff', [c * 1.62 - s * q * .05, .31, s * 1.62 + c * q * .05], [0, ry, q * .7], 1, { sil: false, yxz: true });
      const b = a + PI / 8; if (i % 2 === 0) { const C1 = Math.cos(b), S1 = Math.sin(b), A = (r, y) => [C1 * r, y, S1 * r], V = [[1.42, .4], [1.56, .62], [1.5, .92], [1.3, 1.12], [1.2, 1.36]].map(q => A(...q)); w.g(tubo(V, u => .15 * (1 - u * .62), { n: 22, s: 10 }), 'acero', PLATA); w.g(esf(.19), 'acero', PLATA, A(1.44, .44), undefined, [1.15, .5, 1.15]);
        for (const [u, R] of [[.34, .155], [.72, .115]]) { const p = new T.CatmullRomCurve3(V.map(q => new T.Vector3(...q))), q = p.getPointAt(u); w.g(esf(R), 'oro', ORO, [q.x, q.y, q.z], undefined, [1, .42, 1]) }
        w.g(cristal(.5, .085, 6), 'joya', ['#1450d0', '#4ac0ff', '#e0fbff'], A(1.2, 1.33), [-S1 * .22, 0, C1 * .22]); for (const k of [-1, 1]) w.g(petalo(.24, .05, { curva: -.7, th: .016 }), 'acero', PLATA, [C1 * 1.2 - k * S1 * .06, 1.3, S1 * 1.2 + k * C1 * .06], [k * C1 * .3, -b, k * S1 * .3]);
        gema(w, A(1.69, .68), .1, ['#1c7ae0', '#8fe8ff', '#ffffff'], [0, -b + PI / 2, 0]) } }
    return w.fin();
  }
  // clave del arco de la luna: creciente de plata con su piedra
  function lunaClave(par, pos, s = 1) {
    const w = taller3(par, pos); w.f.raiz.scale.multiplyScalar(s); const P = []; for (let i = 0; i <= 20; i++) { const a = -PI * .5 + (i / 20 - .5) * 4.3; P.push(new T.Vector3(Math.cos(a) * .46, Math.sin(a) * .46 + .1, .1)) }
    w.g(tubo(P, u => .13 * Math.sin(u * PI) + .008, { n: 34, s: 10 }), 'acero', PLATA); gema(w, [0, .12, .12], .2, ['#1c5ad0', '#6fdcff', '#ffffff']); w.g(torno([[.001, .03], [.5, .03], [.58, 0], [.5, -.06]], { n: 36 }), 'piedra', ['#24387e', '#5878c0'], [0, .08, -.06], [PI / 2, 0, 0]);
    for (let i = 0; i < 9; i++) { const a = PI / 2 + (i - 4) * .33, l = i % 2 ? .2 : .32; w.g(petalo(l, .04, { th: .02 }), 'acero', PLATA, [Math.cos(a) * .5, Math.sin(a) * .5 + .08, 0], [0, 0, a - PI / 2]) }
    return w.fin();
  }

  // ---------- Archivo de los Grimorios ----------
  function atril(par) {
    const w = taller3(par, [0, .36, 0]);
    w.g(torno([[.5, 0], [.5, .03], [.36, .07], [.2, .11], [.14, .18], [.2, .25], [.22, .3], [.15, .38], [.13, .46], [.22, .54], [.34, .58]], { n: 28, onda: a => 1 + .05 * Math.cos(a * 8) }), 'oro', ORO);
    for (let i = 0; i < 4; i++) { const a = i / 4 * TAUC + PI / 4, c = Math.cos(a), s = Math.sin(a); w.g(tubo([[c * .18, .3, s * .18], [c * .36, .34, s * .36], [c * .5, .2, s * .5], [c * .58, .05, s * .58], [c * .7, .05, s * .7], [c * .68, .13, s * .68]], u => .05 * (1 - u * .55), { n: 24, s: 8 }), 'oro', ORO); gema(w, [c * .23, .3, s * .23], .055, ['#7a2ae0', '#e0a0ff', '#ffffff'], [0, -a + PI / 2, 0]) }
    return w.fin();
  }
  // tapas, cantos y herrajes del gran grimorio; las hojas escritas las pone la sala
  const ALA = x => .075 + .1 * Math.sin(Math.min(1, x * .95 + .05) * PI * .62 + .25) * (1 - x * .42);   // comba de la hoja abierta
  function libro(par) {
    const w = taller3(par), TA = ['#1e0c2c', '#4c1c58', '#8a4a9a'];
    for (const s of [-1, 1]) {
      w.g(bloque([[-.035, .6, .78], [-.02, .62, .8], [.02, .62, .8], [.035, .6, .78]], 12, 40), 'cuero', (x, y, z) => mix(TA[0], TA[1], .6 + (Math.abs(x) > .54 || Math.abs(z) > .72 ? .4 : 0)), [s * .64, -.01, 0], [0, 0, s * .1]);
      // canto de hojas: muchas láminas
      const V = [], U = [], I = [], n = 18, z = .7; for (let i = 0; i <= n; i++) { const x = i / n, y = ALA(x) + s * 0; for (const [yy, zz] of [[.02 + x * .1, -z], [y + x * .105, -z], [y + x * .105, z], [.02 + x * .1, z]]) { V.push(s * x * 1.14, yy, zz); U.push(x, yy) } } for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const a = i * 4 + j, b = i * 4 + (j + 1) % 4; I.push(a, b, a + 4, b, b + 4, a + 4) } { const b = n * 4; I.push(b, b + 1, b + 2, b, b + 2, b + 3) }
      let g = malla2(V, U, I).toNonIndexed(); g.computeVertexNormals(); w.g(g, 'liso', (x, y) => mix('#c89a5a', '#fff0cc', .5 + .5 * Math.sin(y * 260)));
      for (const q of [-1, 1]) { const X = s * 1.2, Z = q * .74, Y = .02 + .118; w.g(bloque([[-.045, .13, .13], [.045, .13, .13]], 4, 20), 'oro', ORO, [X - s * .04, Y - .02, Z - q * .04], [0, 0, s * .1]); gema(w, [X - s * .04, Y + .04, Z - q * .04], .06, ['#7a2ae0', '#e0a0ff', '#ffffff'], [PI / 2, 0, 0]); w.g(tubo([[X - s * .12, Y + .02, Z - q * .02], [X - s * .24, Y + .02, Z - q * .06], [X - s * .26, Y + .015, Z - q * .14], [X - s * .2, Y + .015, Z - q * .15]], u => .02 * (1 - u * .5), { n: 12, s: 6 }), 'oro', ORO) }
      w.g(bloque([[-.05, .05, .13], [.05, .05, .13]], 5, 20), 'oro', ORO, [s * 1.26, .13, 0]);
    }
    w.g(tubo([[0, -.03, -.8], [0, -.03, .8]], .075, { n: 8, s: 12 }), 'cuero', TA); for (const z of [-.6, -.2, .2, .6]) w.g(new T.TorusGeometry(.082, .022, 6, 16), 'oro', ORO, [0, -.03, z]);
    // cinta marcapáginas
    w.g(tubo([[.02, .13, -.5], [.03, .165, 0], [.05, .15, .55], [.08, .06, .8], [.12, -.2, .86], [.1, -.42, .83]], .045, { n: 26, s: 8, plano: .22 }), 'pano', ['#e03a6a', '#ff9ac0'], undefined, undefined, 1, { u: 1 }); return w.fin();
  }
  function mesa(par, pos, ry, otra) {
    const w = taller3(par, pos, [0, ry, 0]), R = ['#3c1a10', '#8e4a26', '#cc8a50'];
    w.g(bloque([[.9, .74, .43], [.92, .8, .49], [.97, .8, .49], [1, .77, .46]], 9, 44), 'madera', (x, y, z) => mix(R[0], R[2], (y > .985 ? .62 + .2 * Math.sin(z * 30 + Math.sin(x * 4) * 2) : .4) + (Math.abs(x) > .74 ? .2 : 0))); w.g(bloque([[.78, .68, .38], [.9, .7, .4]], 9, 40), 'madera', R);
    for (const s of [-1, 1]) { w.g(espiral(s * .08, .84, .41, .05, -s, 1, [.36, .01]), 'oro', ORO); for (const q of [-1, 1]) w.g(torno([[.05, 0], [.085, .03], [.085, .08], [.045, .12], [.06, .2], [.085, .34], [.07, .46], [.04, .54], [.075, .6], [.08, .8]], { n: 18 }), 'madera', R, [s * .62, 0, q * .32]); w.g(tubo([[s * .62, .2, -.3], [s * .62, .24, 0], [s * .62, .2, .3]], .03, { n: 6, s: 7 }), 'madera', R) } w.g(tubo([[-.6, .22, 0], [.6, .22, 0]], .032, { n: 5, s: 7 }), 'madera', R);
    // libros de lomo redondo
    const tomo = (x, y, z, g, l, h, f, c) => { w.g(bloque([[0, l, f], [.012, l, f], [h - .012, l, f], [h, l, f]], 9, 28), 'cuero', (X, Y, Z) => Z > -f + .03 && X < l - .02 && Y > .016 && Y < h - .016 && X > -l + .06 ? mix('#d8b47a', '#fff0cc', .5 + .5 * Math.sin(Y * 300)) : mix(c, '#ffffff', Y > h - .013 ? .14 : 0), [x, y, z], [0, g, 0]); const co = Math.cos(g), se = Math.sin(g); for (const q of [-.5, .5]) w.g(new T.TorusGeometry(h * .52, .012, 6, 12, PI), 'oro', ORO, [x - co * l + se * q * f, y + h / 2, z + se * l + co * q * f], [0, g, PI / 2]); };
    let y = 1; [['#8a2436', .3, .13], ['#24508c', .27, .11], ['#b0741e', .25, .12], ['#2c6a44', .22, .1]].forEach(([c, l, h], i) => { tomo(otra ? .36 : -.36, y, -.02, i * .42 - .3, l, h, l * .72, c); y += h });
    if (otra) { // bola de cristal con garra
      w.g(torno([[.17, 0], [.18, .03], [.1, .06], [.08, .1], [.15, .14]], { n: 20 }), 'oro', ORO, [-.34, 1, .05]); for (let i = 0; i < 4; i++) { const a = i / 4 * TAUC + .4; w.g(tubo([[Math.cos(a) * .12, .12, Math.sin(a) * .12], [Math.cos(a) * .21, .22, Math.sin(a) * .21], [Math.cos(a) * .19, .34, Math.sin(a) * .19]], u => .025 * (1 - u * .8), { n: 10, s: 6 }), 'oro', ORO, [-.34, 1, .05]) }
      w.g(esf(.185, 2), 'joya', (x, y) => mix('#4a1ab0', '#f0c8ff', .45 + y * 2.2), [-.34, 1.31, .05]); w.g(esf(.05), 'luz', '#ffffff', [-.4, 1.39, .2], undefined, [1, .7, .4], { sil: false }) }
    else { // velas con cera derretida y un pergamino
      for (const [x, z, h, r] of [[.36, .08, .34, .06], [.55, -.14, .22, .055], [.2, -.2, .17, .055]]) { w.g(torno([[r * 2, 0], [r * 2.1, .02], [r * 1.3, .03]], { n: 18 }), 'oro', ORO, [x, 1, z]); w.g(torno([[r, .02], [r * 1.02, h * .6], [r * 1.12, h * .9], [r, h], [r * .6, h - .02], [.001, h - .025]], { n: 20, onda: (a, q) => q > h * .4 ? 1 + .12 * Math.max(0, Math.sin(a * 3 + h * 20)) : 1 }), 'liso', ['#e0b878', '#fff6dc'], [x, 1, z]) }
      w.g(tubo([[.1, 1.03, .3], [.62, 1.03, .24]], .035, { n: 5, s: 10 }), 'pano', ['#d8b47a', '#fff0cc']); w.g(new T.TorusGeometry(.04, .012, 6, 14), 'pano', '#c8283c', [.36, 1.03, .27], [0, PI / 2 - .1, 0]) }
    return w.fin();
  }
  return { taller3, bloque, torno, yunque, tocon, martillo, dragon, dovelas, barril, lingotes, racimos, pedestal, lunaClave, atril, libro, ALA, mesa };
})();
