// ui/salones3d.js — los tres salones del oficio en 3D: Gran Forja, Cámara del Temple y Archivo de los Grimorios.
// Aquí sólo se construyen (texturas pintadas en lienzo, piedra, fuego, cristal, libros). Los usa ui/salones.js.
const SALAS = (() => {
  const TAU2 = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a);
  const azarN = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const mezcla = (c, k) => { const v = new T.Color(c); if (k > 0) v.lerp(new T.Color('#ffffff'), k); else v.multiplyScalar(1 + k); return '#' + v.getHexString() };
  function tex(w, h, f, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...rep) } return t }
  // sillares pintados: luz arriba, sombra abajo, pinceladas y bordes gastados
  function sillares(c, junta, filas, n, rep) {
    return tex(1024, 1024, (g, w, h) => {
      const r = azarN(filas * 31 + n), fh = h / filas; g.fillStyle = junta; g.fillRect(0, 0, w, h);
      for (let y = 0; y < filas; y++) { let x = -(y % 2) * w / n / 2;
        while (x < w) { const bw = w / n * (.7 + r() * .6), k = (r() - .5) * .28, X = x + 3, Y = y * fh + 3, W = bw - 6, A = fh - 6, q = g.createLinearGradient(0, Y, 0, Y + A);
          q.addColorStop(0, mezcla(c, k > 0 ? k + .12 : k * .3 + .1)); q.addColorStop(.5, mezcla(c, k > 0 ? k * .4 : k)); q.addColorStop(1, mezcla(c, -.32 + k * .4)); g.fillStyle = q;
          g.beginPath(); g.moveTo(X + 9, Y); g.arcTo(X + W, Y, X + W, Y + A, 9); g.arcTo(X + W, Y + A, X, Y + A, 9); g.arcTo(X, Y + A, X, Y, 9); g.arcTo(X, Y, X + W, Y, 9); g.fill();
          for (let i = 0; i < 5; i++) { g.strokeStyle = r() < .5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.12)'; g.lineWidth = 3 + r() * 10; g.lineCap = 'round'; const a = X + 14 + r() * (W - 28), b = Y + 10 + r() * (A - 20); g.beginPath(); g.moveTo(a, b); g.lineTo(Math.min(X + W - 8, a + 12 + r() * 50), b + (r() - .5) * 12); g.stroke() }
          g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(X + 10, Y + 3); g.lineTo(X + W - 10, Y + 3); g.stroke(); x += bw } }
    }, rep);
  }
  // piso redondo de losas con incrustación de metal
  function rosa(c, oro, dib) {
    return tex(1024, 1024, (g, w) => {
      const r = azarN(77); g.fillStyle = mezcla(c, -.55); g.fillRect(0, 0, w, w); g.translate(512, 512);
      for (let k = 0; k < 8; k++) { const r0 = k * 64, n = 6 + k * 5; for (let i = 0; i < n; i++) { const a0 = i / n * TAU2 + k * .3, a1 = a0 + TAU2 / n; g.fillStyle = mezcla(c, (r() - .5) * .3); g.beginPath(); g.arc(0, 0, r0 + 61, a0 + .008, a1 - .008); g.arc(0, 0, r0 + 3, a1 - .012, a0 + .012, true); g.closePath(); g.fill(); g.strokeStyle = 'rgba(255,255,255,.1)'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, r0 + 58, a0 + .02, a1 - .02); g.stroke() } }
      g.strokeStyle = g.fillStyle = oro; const an = (q, l) => { g.lineWidth = l; g.beginPath(); g.arc(0, 0, q, 0, 7); g.stroke() }; an(250, 7); an(236, 2); an(384, 9); an(400, 2); dib(g);
    });
  }

  // ---------- materiales y piezas ----------
  const M = {}, mat = (k, f) => M[k] || (M[k] = f()), marca = m => { m.userData.done = 1; return m };
  const std = (c, o) => marca(new T.MeshStandardMaterial(Object.assign({ color: lin(c), roughness: .8, metalness: 0, envMap: envMap(), envMapIntensity: .3 }, o)));
  const met = c => mat('m' + c, () => std(c, { metalness: .75, roughness: .34, envMapIntensity: 1.2 }));
  const add = (map, c, op) => marca(new T.MeshBasicMaterial({ map, color: lin(c), transparent: true, opacity: op, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false }));
  const brasa = (c, k) => marca(new T.MeshBasicMaterial({ color: lin(c).multiplyScalar(k || 1), side: T.DoubleSide }));
  function malla(p, g, m, pos, rot, s) { const x = new T.Mesh(g, m); if (pos) x.position.set(...pos); if (rot) x.rotation.set(...rot); if (s) Array.isArray(s) ? x.scale.set(...s) : x.scale.setScalar(s); p.add(x); return x }
  const caja = (a, b, c) => new T.BoxGeometry(a, b, c), cilo = (a, b, h, n = 24, ab) => new T.CylinderGeometry(a, b, h, n, 1, !!ab), tor = (r, t, n = 48, a = TAU2) => new T.TorusGeometry(r, t, 10, n, a), disco = (r, n = 48) => new T.CircleGeometry(r, n), plano = (a, b) => new T.PlaneGeometry(a, b || a), PISO = [-Math.PI / 2, 0, 0], AC = [Math.PI / 2, 0, 0];
  const brillo = (p, c, s, pos, op) => { const g = glow(p, lin(c), s, pos, op); g.material.fog = false; marca(g.material); return g };
  // fuego y lava: ruido que sube, en tres tonos
  const FU = { t: { value: 0 } };
  const fuego = (c1, c2, c3, lava) => marca(new T.ShaderMaterial({ uniforms: { t: FU.t, a: { value: lin(c1) }, b: { value: lin(c2) }, c: { value: lin(c3) }, lava: { value: lava ? 1 : 0 } }, transparent: !lava, depthWrite: !!lava, side: T.DoubleSide,
    vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 u;uniform float t,lava;uniform vec3 a,b,c;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){
  if(lava>.5){ vec2 p=u*vec2(5.,7.);float q=n(p+vec2(0.,t*.25))*.6+n(p*2.3-vec2(t*.12,t*.3))*.4;vec3 k=mix(c*.35,b,smoothstep(.28,.55,q));gl_FragColor=vec4(mix(k,a,smoothstep(.6,.78,q)),1.); }
  else { vec2 p=vec2(u.x*5.,u.y*2.6-t*1.5);float q=n(p)*.6+n(p*2.2+3.)*.4,m=(1.-u.y)*1.15-abs(u.x-.5)*1.1,v=q*.75+m-.42;vec3 k=mix(c,b,smoothstep(.08,.34,v));gl_FragColor=vec4(mix(k,a,smoothstep(.34,.62,v)),smoothstep(.02,.16,v)); }
}` }));
  // partículas baratas: una sola malla de puntos por sistema
  function polvo(p, n, c, tam, d0, f) {
    const g = new T.BufferGeometry(), P = new Float32Array(n * 3), C = new Float32Array(n * 3), D = [], v = [0, 0, 0], col = lin(c); for (let i = 0; i < n; i++) D.push({ u: Math.random(), s: Math.random() });
    g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('color', new T.BufferAttribute(C, 3));
    const o = new T.Points(g, marca(new T.PointsMaterial({ map: GLOW, size: tam, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexColors: true, fog: false }))); o.frustumCulled = false; p.add(o);
    return { o, k: 1, col, tick(dt) { for (let i = 0; i < n; i++) { const d = D[i]; d.u += dt * (.5 + d.s) / d0; if (d.u > 1) { d.u -= 1; d.s = Math.random(); d.x = null } f(d, v); const j = i * 3, b = Math.sin(d.u * Math.PI) * this.k * (.4 + d.s * .6); P[j] = v[0]; P[j + 1] = v[1]; P[j + 2] = v[2]; C[j] = col.r * b; C[j + 1] = col.g * b; C[j + 2] = col.b * b } g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true } };
  }
  const sitio = d => { if (d.x == null) { d.x = rnd(-6, 6); d.z = rnd(-6, 3) } };

  // ---------- adornos que se repiten ----------
  function cadena(p, x, z, y0, y1) { const n = Math.round((y1 - y0) / .17), I = new T.InstancedMesh(new T.TorusGeometry(.085, .024, 6, 12), met('#7c7f8e'), n), m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), s = new T.Vector3(1, 1.35, 1), v = new T.Vector3(); for (let i = 0; i < n; i++) { e.set(0, i % 2 ? Math.PI / 2 : 0, 0); I.setMatrixAt(i, m.compose(v.set(x, y0 + i * .17, z), q.setFromEuler(e), s)) } I.frustumCulled = false; p.add(I) }
  function estandarte(p, pos, ry, c, oro, dib) {
    const t = mat('te' + c, () => tex(256, 512, (g, w, h) => { const q = g.createLinearGradient(0, 0, w, 0); [0, .2, .4, .6, .8, 1].forEach((k, i) => q.addColorStop(k, mezcla(c, i % 2 ? .12 : -.22))); g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w, h * .82); g.lineTo(w / 2, h); g.lineTo(0, h * .82); g.closePath(); g.fillStyle = q; g.fill();
      g.strokeStyle = oro; g.lineWidth = 12; g.beginPath(); g.moveTo(16, 0); g.lineTo(16, h * .8); g.lineTo(w / 2, h * .955); g.lineTo(w - 16, h * .8); g.lineTo(w - 16, 0); g.stroke(); g.translate(w / 2, h * .4); g.fillStyle = g.strokeStyle = oro; dib(g) }));
    const o = grp(p, pos, [0, ry, 0]), pl = malla(o, new T.PlaneGeometry(1.5, 3, 6, 10), mat('es' + c, () => std('#ffffff', { map: t, transparent: true, alphaTest: .4, side: T.DoubleSide, roughness: .9 })), [0, -1.5, 0]), P = pl.geometry.attributes.position;
    for (let i = 0; i < P.count; i++) P.setZ(i, Math.sin(P.getX(i) * 4) * .07); pl.geometry.computeVertexNormals(); malla(o, cilo(.045, .045, 1.8, 8), met('#c99a45'), [0, .02, 0], [0, 0, Math.PI / 2]); for (const x of [-.9, .9]) malla(o, new T.SphereGeometry(.08, 10, 8), met('#c99a45'), [x, .02, 0]);
  }
  function farol(p, pos, c, s) { const g = grp(p, pos), m = met('#8a6a3a'); g.scale.setScalar(s); malla(g, cilo(.05, .16, .16, 8), m, [0, .3, 0]); malla(g, cilo(.12, .09, .3, 8), brasa(c, 1.2), [0, .08, 0]); malla(g, cilo(.14, .1, .06, 8), m, [0, -.1, 0]); brillo(g, c, 1.5, [0, .08, 0], .55) }
  function vela(p, x, y, z, h) { malla(p, cilo(.05, .06, h, 10), mat('cera', () => std('#f3e6c8', { emissive: lin('#f2c27a'), emissiveIntensity: .25 })), [x, y + h / 2, z]); malla(p, new T.ConeGeometry(.028, .11, 8), brasa('#ffd98a', 1.6), [x, y + h + .06, z]); brillo(p, '#ffb45a', .7, [x, y + h + .07, z], .7) }
  const kit = (p, k, n, x, z, ry, o) => { const r = KIT.put(p, k, n, x, z, ry, o); if (r) r.traverse(q => { q.castShadow = q.receiveShadow = false }); return r };
  // arco de dovelas con clave de metal
  const arco = (p, r, n, a0, a1, y, z, m, oro) => { for (let i = 0; i <= n; i++) { const a = a0 + i / n * (a1 - a0), c = i === n / 2; malla(p, caja(.52, .66, .7), c ? oro : m, [Math.cos(a) * r, y + Math.sin(a) * r, z], [0, 0, a - Math.PI / 2], c ? [.8, 1.25, 1.15] : 1) } };
  const roble = () => mat('roble', () => std('#6d4428')), runaMat = (c, op) => add(RUNE, c, op);

  // ---------- 1 · Gran Forja: horno con boca de piedra, canal de lava hasta el yunque y un martillo colosal ----------
  function forja(g, L) {
    Object.assign(L, { hemi: ['#ffb98a', '#3b1c1c', .55], key: ['#ffdcb4', 1.15], rim: ['#ff6a2a', 2.2], p1: ['#ff7a2a', 2.4, [0, 2.4, -4.6], 13], p2: ['#ff9c4a', 1, [2.6, 1.4, 1.6], 7], fondo: '#2a1216', luz: '#ff8a3a', alto: 2.35, exp: .72 });
    const pd = std('#ffffff', { map: sillares('#8d6757', '#2c1813', 4, 4) }), pd2 = std('#ffffff', { map: sillares('#a4765c', '#341c14', 3, 3) }), oro = met('#d9a04a'), hie = met('#4a4c5c');
    malla(g, cilo(9, 9, 9, 48, 1), std('#ffffff', { map: sillares('#7a5448', '#24130f', 9, 9, [3, 1]), side: T.BackSide }), [0, 4.5, 0]);
    malla(g, disco(9), std('#ffffff', { map: rosa('#6a4a44', '#e09a3e', q => { for (let i = 0; i < 12; i++) { q.save(); q.rotate(i / 12 * TAU2); q.beginPath(); q.moveTo(0, -378); q.lineTo(16, -318); q.lineTo(0, -256); q.lineTo(-16, -318); q.fill(); q.restore() } }) }), null, PISO);
    const ho = grp(g, [0, 0, -6.6]); malla(ho, caja(7.6, 5.4, 2.4), pd, [0, 2.7, -.6]); malla(ho, caja(6.2, 1.5, 2.2), pd2, [0, 6, -.6]); malla(ho, caja(4.4, 2.6, 2), pd, [0, 7.8, -.6]); malla(ho, caja(8, .42, 2.8), pd2, [0, 5.35, -.6]); malla(ho, caja(8, .14, 2.86), oro, [0, 5.62, -.6]);
    { const CP = { c: ['#7a4a38', '#b9805e', '#f0c49a'], clave: 1, s: 5 }, w = TALLA.dovelas(ho, [0, 1.75, .82], 1.98, 14, 0, Math.PI, CP); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) w.g(TALLA.bloque([[-.35, .31, .25], [-.3, .33, .27], [.3, .33, .27], [.35, .29, .23]], 7, 28), 'piedra', ['#7a4a38', '#b9805e'], [s * 1.98, -1.45 + i * .57, 0], [Math.PI / 2, 0, 0]); w.fin(); TALLA.dragon(ho, [0, 3.78, 1.2], 1.12) }
    const sh = new T.Shape(); sh.moveTo(-1.7, 0); sh.lineTo(1.7, 0); sh.lineTo(1.7, 1.75); sh.absarc(0, 1.75, 1.7, 0, Math.PI); const bo = new T.ShapeGeometry(sh, 24), uv = bo.attributes.uv, pp = bo.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, pp.getX(i) / 3.4 + .5, pp.getY(i) / 3.6);
    malla(ho, bo, brasa('#7a1c08'), [0, 0, .64]); malla(ho, bo, fuego('#fff0b0', '#ff9a2a', '#e03a08'), [0, 0, .7]); malla(ho, bo, fuego('#ffd070', '#ff7a1a', '#b8260a'), [0, 0, .74], null, [.8, .72, 1]); brillo(ho, '#ff7a2a', 7, [0, 1.8, 1.2], .45);
    for (const x of [-1.15, -.58, 0, .58, 1.15]) malla(ho, cilo(.045, .045, 1, 8), hie, [x, .5, 1.12]); malla(ho, caja(3.1, .1, .1), hie, [0, 1, 1.12]);
    const lava = fuego('#fff2b8', '#ff8a1e', '#b02a08', 1); malla(g, caja(1.5, .16, 4), pd2, [0, .06, -3.6]); malla(g, plano(.96, 4), lava, [0, .16, -3.6], PISO); malla(g, cilo(2.1, 2.2, .15, 64), pd2, [0, .075, 0]); malla(g, new T.RingGeometry(1.62, 1.98, 64), lava, [0, .17, 0], PISO);
    malla(g, cilo(1.5, 1.6, .34, 48), pd, [0, .2, 0]); malla(g, tor(1.5, .04, 64), oro, [0, .37, 0], AC); TALLA.tocon(g); TALLA.yunque(g);
    const ma = L.martillo = grp(g, [0, 5.2, 0]); TALLA.martillo(ma);
    const runaM = malla(ma, plano(.5), runaMat('#ffb347', .9), [0, .46, .64]); cadena(ma, 0, 0, 3.4, 7.2); for (const x of [-.7, .7]) cadena(ma, x, 0, 1.05, 7);
    for (const [x, z, y] of [[-3.1, -3.4, 4.4], [3.2, -3, 4.9], [-4.6, -1.2, 5.4], [4.8, -1.4, 5]]) { cadena(g, x, z, y, 9); malla(g, tor(.2, .05, 20, 4.4), hie, [x, y - .16, z]) }
    const gM = q => { q.save(); q.lineJoin = q.lineCap = 'round'; const tz = f => { q.beginPath(); f(); q.fill(); q.save(); q.strokeStyle = '#5a1410'; q.lineWidth = 5; q.stroke(); q.restore() };
      tz(() => { q.moveTo(0, -118); q.bezierCurveTo(46, -78, 34, -44, 62, -22); q.bezierCurveTo(70, 34, 30, 56, 0, 58); q.bezierCurveTo(-30, 56, -70, 34, -58, -30); q.bezierCurveTo(-40, -14, -30, -24, -30, -44); q.bezierCurveTo(-28, -74, -6, -84, 0, -118) }); q.fillStyle = '#8e2a24'; q.beginPath(); q.moveTo(0, -60); q.bezierCurveTo(30, -26, 34, 30, 0, 40); q.bezierCurveTo(-34, 30, -24, -18, 0, -60); q.fill(); q.fillStyle = '#ffe3a0';
      for (const k of [-1, 1]) { q.save(); q.scale(k, 1); q.rotate(.72); tz(() => q.rect(-7, -60, 14, 170)); tz(() => { q.moveTo(-40, -92); q.lineTo(34, -92); q.lineTo(42, -84); q.lineTo(42, -56); q.lineTo(34, -48); q.lineTo(-40, -48); q.lineTo(-50, -70); q.closePath() }); q.restore() }
      for (const k of [-1, 1]) for (let i = 0; i < 6; i++) { q.save(); q.scale(k, 1); q.rotate(-.5 - i * .3); q.translate(0, 128); q.rotate(1.1); q.beginPath(); q.ellipse(0, 0, 9, 24, 0, 0, 7); q.fill(); q.restore() } q.restore() };
    for (const s of [-1, 1]) {
      for (const [a, r] of [[.62, 6.9], [1.2, 7.4]]) { const x = Math.sin(a) * r * s, z = -Math.cos(a) * r; malla(g, cilo(.5, .56, 6.4, 8), pd2, [x, 3.2, z]); malla(g, cilo(.78, .6, .5, 8), pd, [x, 6.3, z]); malla(g, cilo(.64, .78, .5, 8), pd, [x, .25, z]); for (const y of [1.1, 5.4]) malla(g, tor(.56, .06, 8), oro, [x, y, z], [Math.PI / 2, 0, Math.PI / 8]); farol(g, [x * .92, 3.3, z * .92], '#ffb04a', 1.5) }
      estandarte(g, [s * 5.2, 5.9, -5.2], -s * .75, '#8e2a24', '#f0b858', gM); estandarte(g, [s * 7.2, 5.7, -3], -s * 1.18, '#8e2a24', '#f0b858', gM);
      TALLA.barril(g, [s * 2.75, 0, -1.5], s > 0, s * .4);
    }
    TALLA.lingotes(g, [1.9, .02, -.35], .5, [[-.26, 0, 0, 0, ['#7a4a14', '#ffd878']], [.26, 0, .02, .1, ['#7a4a14', '#ffd878']], [0, .125, 0, -.06, ['#7a4a14', '#ffe9a4']], [0, 0, .3, .5, ['#4a5a80', '#dcecff']]]);
    // muro de armas: son las del juego
    for (const [x, z, f, t] of [[-5, -4.1, 'espada', 7], [-5.7, -3.3, 'hacha', 3], [5, -4.1, 'hacha', 5], [5.7, -3.3, 'espada', 6]]) try { const q = grp(g, [x, 1.9, z], [0, -Math.sign(x) * .9, 0]), w = FORMA_ET[f](t); w.scale.setScalar(1.7); q.add(w); malla(q, caja(1.1, .1, .12), roble(), [0, .1, -.12]) } catch (e) { console.warn('muro de armas', e) }
    L.lingote = malla(g, caja(.95, .11, .2), brasa('#ffb45a', 1.7), [0, 1.63, 0]); L.lingote.visible = false;
    L.polvo = polvo(g, GFX.movil ? 70 : 150, '#ff9a3c', .09, 4.5, (d, v) => { sitio(d); v[0] = d.x + Math.sin(d.u * 6 + d.s * 20) * .35; v[1] = d.u * 6.5; v[2] = d.z });
    L.anda = (t, dt) => { runaM.rotation.z = t * .4; L.lingote.visible = L.carga > 0; if (!L.golpea) ma.position.y += (5.2 + Math.sin(t * .8) * .06 - ma.position.y) * Math.min(1, dt * 6) };
  }

  // ---------- 2 · Cámara del Temple: luna tras un arco, agua que cae, cristales y ocho piedras en órbita ----------
  function refino(g, L) {
    Object.assign(L, { hemi: ['#b8e6ff', '#24347a', .95], key: ['#eaf6ff', 1.05], rim: ['#7ad8ff', 2], p1: ['#58c8ff', 1.6, [0, 3.4, -4.4], 13], p2: ['#8f9cff', .9, [-2.6, 1.4, 1.8], 8], fondo: '#16265c', luz: '#8fe0ff', alto: 2.3, exp: .6, giro: 0 });
    const pl = met('#c9d8ee'), pd = std('#ffffff', { map: sillares('#86a6d8', '#2c417e', 3, 4) }), pd2 = std('#b9cdf0', { roughness: .55 });
    malla(g, cilo(9, 9, 9, 40, 1), std('#ffffff', { map: sillares('#4f6fae', '#1b2a5e', 8, 7, [3, 1]), side: T.BackSide }), [0, 4.5, 0]);
    malla(g, disco(9), std('#ffffff', { map: rosa('#5f80bd', '#c8f0ff', q => { for (let i = 0; i < 8; i++) { q.save(); q.rotate(i / 8 * TAU2); q.beginPath(); q.moveTo(0, -368); q.quadraticCurveTo(34, -318, 0, -262); q.quadraticCurveTo(-34, -318, 0, -368); q.fill(); q.restore() } }), roughness: .28, envMapIntensity: .9 }), null, PISO);
    const luna = tex(512, 512, c => { const q = c.createRadialGradient(256, 256, 20, 256, 256, 256); q.addColorStop(0, '#ffffff'); q.addColorStop(.68, '#dff4ff'); q.addColorStop(.97, '#a8dcff'); q.addColorStop(1, 'rgba(168,220,255,0)'); c.fillStyle = q; c.beginPath(); c.arc(256, 256, 254, 0, 7); c.fill(); const r = azarN(9); for (let i = 0; i < 16; i++) { c.fillStyle = `rgba(120,170,225,${.1 + r() * .14})`; c.beginPath(); c.arc(60 + r() * 390, 60 + r() * 390, 12 + r() * 46, 0, 7); c.fill() } });
    const at = grp(g, [0, 0, -6.4]); malla(at, disco(2.1), marca(new T.MeshBasicMaterial({ map: luna, transparent: true, fog: false })), [0, 3.7, -.5]); brillo(at, '#8fdcff', 9, [0, 3.7, -.6], .5); TALLA.dovelas(at, [0, 3.7, 0], 2.55, 18, -.35, Math.PI + .35, { c: ['#3a58a6', '#86a8e4', '#e4f2ff'], clave: 1, s: 9, m: [.3, .36] }).fin(); TALLA.lunaClave(at, [0, 6.2, .42], 1.15); malla(at, tor(2.24, .05, 72), pl, [0, 3.7, .2]); malla(at, tor(2.95, .05, 72), pl, [0, 3.7, .2]);
    for (const s of [-1, 1]) { malla(at, caja(.95, 2.4, .95), pd, [s * 2.5, 1.2, 0]); malla(at, caja(1.2, .2, 1.2), pd2, [s * 2.5, 2.42, 0]) }
    const ag = tex(128, 512, (c, w, h) => { const r = azarN(5); for (let i = 0; i < 60; i++) { c.strokeStyle = `rgba(255,255,255,${.05 + r() * .3})`; c.lineWidth = 1 + r() * 5; const x = r() * w; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke() } for (let i = 0; i < 70; i++) { c.fillStyle = `rgba(255,255,255,${r() * .5})`; c.fillRect(r() * w, r() * h, 2 + r() * 4, 14 + r() * 60) } }, [1, 1]);
    const gR = c => { c.save(); c.lineJoin = 'round'; c.strokeStyle = '#12235e'; const tz = f => { c.beginPath(); f(); c.fill(); c.lineWidth = 5; c.stroke() }; c.fillStyle = '#d4efff'; tz(() => { c.arc(0, 4, 88, -.5, Math.PI + .5); c.quadraticCurveTo(-60, 66, 0, 66); c.quadraticCurveTo(60, 66, Math.cos(-.5) * 88, 4 + Math.sin(-.5) * 88) });
      for (const [x, y, h, w, g0] of [[-34, 34, 74, 15, -.3], [34, 34, 74, 15, .3], [0, 42, 132, 22, 0]]) { c.save(); c.translate(x, y); c.rotate(g0); const P = [[-w, 0], [-w, -h * .7], [0, -h], [w, -h * .7], [w, 0], [0, 14]]; c.fillStyle = '#f4fcff'; tz(() => { P.forEach(p => c.lineTo(...p)); c.closePath() }); c.fillStyle = '#7cc0ee'; c.beginPath(); c.moveTo(w * .25, 8); c.lineTo(w * .25, -h * .68); c.lineTo(0, -h * .96); c.lineTo(w * .9, -h * .68); c.lineTo(w * .9, 0); c.fill(); c.restore() }
      c.fillStyle = '#d4efff'; for (const [x, y, q] of [[-74, -66, 13], [74, -66, 13], [0, -120, 10]]) { c.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU2, R = i % 2 ? q * .3 : q; c.lineTo(x + Math.sin(a) * R, y - Math.cos(a) * R) } c.fill() } c.restore() };
    for (const s of [-1, 1]) { malla(g, plano(1.7, 7), add(ag, '#9fe2ff', .5), [s * 5, 3.5, -5.4], [0, -s * .7, 0]); malla(g, disco(1.2, 24), add(GLOW, '#9fe2ff', .5), [s * 4.8, .05, -5], PISO); malla(g, cilo(.46, .56, 5.8, 8), pd, [s * 6.6, 2.9, -3]); malla(g, cilo(.76, .5, .5, 8), pd2, [s * 6.6, 5.9, -3]); farol(g, [s * 6, 3.2, -2.7], '#9fe8ff', 1.5); estandarte(g, [s * 3.75, 5.9, -5.9], -s * .5, '#2b4aa8', '#d4efff', gR) }
    const r = azarN(21), RC = []; for (let i = 0; i < 18; i++) { const a = (i / 18 - .5) * 4.2 + (r() - .5) * .16, Q = 5 + r() * 2.2, s = .8 + r() * 1.05; if (Math.abs(a) > .34) RC.push([Math.sin(a) * Q, -Math.cos(a) * Q, s, 'aavat'[i % 5], i + 1]) } TALLA.racimos(g, RC);
    TALLA.pedestal(g);
    const r1 = malla(g, plano(4.9), runaMat('#8fe6ff', .75), [0, .23, 0], PISO), r2 = malla(g, plano(2.6), runaMat('#bff2ff', .4), [0, 2.3, -.9]), gp = (() => { const a = new T.CylinderGeometry(.001, .15, .24, 6, 1, true), b = new T.CylinderGeometry(.15, .13, .1, 6, 1, true), c = new T.CylinderGeometry(.13, .001, .34, 6, 1, true); a.translate(0, .17, 0); c.translate(0, -.22, 0); const q = junta([a, b, c]).toNonIndexed(); q.computeVertexNormals(); return q })(), ga = new T.TorusGeometry(.142, .016, 6, 6);
    L.piedras = Array.from({ length: 8 }, () => { const m = std('#58c8ff', { emissive: lin('#2f9be8'), emissiveIntensity: .8, roughness: .12, flatShading: true, envMapIntensity: 1.4 }), p = grp(g); malla(p, gp, m); malla(p, ga, pl, [0, 0, 0], [Math.PI / 2, 0, 0]); p.userData = { m, b: brillo(p, '#7fdcff', .75, [0, 0, 0], .6), r: 1, cae: 0 }; return p });
    L.polvo = polvo(g, GFX.movil ? 60 : 120, '#a8ecff', .08, 7, (d, v) => { sitio(d); v[0] = d.x + Math.sin(d.u * 4 + d.s * 20) * .5; v[1] = .3 + d.s * 5 + Math.sin(d.u * 3) * .5; v[2] = d.z });
    L.anda = (t, dt) => { ag.offset.y += dt * .6; L.giro += dt * (.45 + L.carga * 7); r1.rotation.z += dt * (.12 + L.carga * 3); r2.rotation.z -= dt * (.15 + L.carga * 3); r1.material.opacity = .6 + L.carga * .4 + Math.sin(t * 1.4) * .1;
      L.piedras.forEach((p, i) => { const u = p.userData, a = L.giro + i / 8 * TAU2; p.position.set(Math.cos(a) * 1.35 * u.r, 2.2 + Math.sin(t * 1.3 + i) * .12 - u.cae, Math.sin(a) * 1.35 * u.r); p.rotation.y = t * 1.5 + i }) };
  }

  // ---------- 3 · Archivo de los Grimorios: biblioteca redonda, vitral, libro gigante y páginas que vuelan ----------
  function grimorio(g, L) {
    Object.assign(L, { hemi: ['#e6c8ff', '#33204e', .75], key: ['#ffe9c8', 1.15], rim: ['#c07aff', 2], p1: ['#b56bff', 1.7, [0, 3.4, -4.6], 13], p2: ['#ffb45a', 1.1, [2.8, 1.8, 1.6], 8], fondo: '#221238', luz: '#d59bff', alto: 2.55, exp: .68 });
    const oro = met('#dcae58'), ro = std('#8a5530'), pd = std('#ffffff', { map: sillares('#7d5f96', '#2c1a3e', 4, 4) });
    const libros = tex(1024, 1024, (c, w, h) => { const r = azarN(41), fh = h / 6, col = ['#8a2f3a', '#2f5a8a', '#3a6b48', '#b07a30', '#6a3f8a', '#a04a28', '#33415f', '#c9a86a', '#1f6a6a']; c.fillStyle = '#1c0f1c'; c.fillRect(0, 0, w, h);
      for (let y = 0; y < 6; y++) { const B = (y + 1) * fh; let x = 0; while (x < w) { const bw = 16 + r() * 26, bh = fh * (.58 + r() * .26), k = col[Math.floor(r() * col.length)], Y = B - 16 - bh, q = c.createLinearGradient(x, 0, x + bw, 0); q.addColorStop(0, mezcla(k, -.4)); q.addColorStop(.35, mezcla(k, .22)); q.addColorStop(1, mezcla(k, -.45)); c.fillStyle = q; c.fillRect(x, Y, bw - 2, bh); c.fillStyle = 'rgba(255,214,130,.8)'; c.fillRect(x + 2, Y + bh * .14, bw - 6, 4); c.fillRect(x + 2, Y + bh * .8, bw - 6, 4); if (r() < .4) { c.beginPath(); c.arc(x + bw / 2 - 1, Y + bh * .45, 5, 0, 7); c.fill() } x += bw }
        const q = c.createLinearGradient(0, B - 18, 0, B); q.addColorStop(0, '#a8703c'); q.addColorStop(1, '#4a2a18'); c.fillStyle = q; c.fillRect(0, B - 18, w, 18) }
      for (let x = 0; x <= w; x += 512) { const q = c.createLinearGradient(x - 24, 0, x + 24, 0); q.addColorStop(0, '#4a2a18'); q.addColorStop(.4, '#b87c44'); q.addColorStop(1, '#4a2a18'); c.fillStyle = q; c.fillRect(x - 24, 0, 48, h) } }, [4, 1]);
    malla(g, cilo(9, 9, 7, 48, 1), std('#ffffff', { map: libros, side: T.BackSide }), [0, 3.5, 0]); malla(g, cilo(9, 9, 3, 48, 1), std('#ffffff', { map: sillares('#5a3f70', '#22122f', 3, 8, [3, 1]), side: T.BackSide }), [0, 8.5, 0]); malla(g, tor(8.9, .16, 72), ro, [0, 7, 0], AC);
    malla(g, disco(9), std('#ffffff', { map: rosa('#584468', '#f0c468', q => { for (let i = 0; i < 24; i++) { q.save(); q.rotate(i / 24 * TAU2); q.lineWidth = 5; q.beginPath(); const k = i % 4; if (k === 0) q.arc(0, -318, 22, 0, 7); else if (k === 1) { q.moveTo(-18, -300); q.lineTo(0, -340); q.lineTo(18, -300); q.closePath() } else if (k === 2) { q.moveTo(0, -345); q.lineTo(0, -292); q.moveTo(-18, -325); q.lineTo(18, -325) } else { q.moveTo(-14, -340); q.quadraticCurveTo(24, -318, -14, -294) } q.stroke(); q.restore() } }), roughness: .5 }), null, PISO);
    const vi = tex(1024, 1024, c => { c.translate(512, 512); const K = ['#b06bff', '#ff7ac0', '#6a8cff', '#ffc95a', '#5ad8e8']; for (let k = 3; k >= 0; k--) { const n = [1, 8, 12, 16][k], a1 = [90, 230, 370, 500][k], a0 = [0, 98, 238, 378][k]; for (let i = 0; i < n; i++) { const a = i / n * TAU2, q = c.createRadialGradient(0, 0, a0, 0, 0, a1); q.addColorStop(0, mezcla(K[(i + k) % 5], .5)); q.addColorStop(1, K[(i + k) % 5]); c.fillStyle = q; c.beginPath(); c.arc(0, 0, a1, a, a + TAU2 / n); c.arc(0, 0, a0, a + TAU2 / n, a, true); c.closePath(); c.fill(); c.strokeStyle = '#1a0c26'; c.lineWidth = 11; c.stroke() } } c.fillStyle = '#fff6d8'; c.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU2, r = i % 2 ? 34 : 84; c.lineTo(Math.cos(a) * r, Math.sin(a) * r) } c.fill() });
    const at = grp(g, [0, 4, -7.6]), vitral = malla(at, disco(2.2, 64), marca(new T.MeshBasicMaterial({ map: vi, fog: false }))); malla(at, tor(2.3, .2, 64), pd); malla(at, tor(2.08, .05, 64), oro, [0, 0, .12]); malla(at, tor(2.52, .05, 64), oro, [0, 0, .1]); brillo(at, '#c88aff', 9, [0, 0, .2], .32);
    const hz = tex(64, 128, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(255,255,255,.9)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'destination-in'; const p = c.createLinearGradient(0, 0, w, 0); p.addColorStop(0, 'rgba(0,0,0,0)'); p.addColorStop(.5, '#000'); p.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = p; c.fillRect(0, 0, w, h) });
    [-.5, 0, .5].forEach((a, i) => malla(g, plano(2, 9), add(hz, ['#ff9ad8', '#e8c8ff', '#8fb0ff'][i], .2), [a * 3, 3, -4], [.75, 0, a * .5]));
    const gO = c => { c.save(); c.lineJoin = c.lineCap = 'round'; const tz = f => { c.beginPath(); f(); c.fill(); c.save(); c.strokeStyle = '#2c1046'; c.lineWidth = 5; c.stroke(); c.restore() }; for (let i = 0; i < 12; i++) { c.save(); c.rotate(i / 12 * TAU2); tz(() => { c.moveTo(-9, -62); c.lineTo(0, i % 2 ? -96 : -118); c.lineTo(9, -62); c.closePath() }); c.restore() } tz(() => c.arc(0, 0, 66, 0, 7)); c.fillStyle = '#5a2a86'; c.beginPath(); c.arc(0, 0, 54, 0, 7); c.fill(); c.fillStyle = '#ffd67a'; for (const k of [-1, 1]) tz(() => { c.moveTo(0, 30); c.quadraticCurveTo(k * 24, 14, k * 46, 22); c.lineTo(k * 46, -24); c.quadraticCurveTo(k * 24, -34, 0, -16); c.closePath() }); c.fillStyle = '#fff6da'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU2, R = i % 2 ? 5 : 20; c.lineTo(Math.sin(a) * R, -34 - Math.cos(a) * R) } c.fill(); c.restore() };
    for (const s of [-1, 1]) { for (const a of [.52, 1.15]) { const x = Math.sin(a) * 7.6 * s, z = -Math.cos(a) * 7.6; malla(g, cilo(.4, .46, 7, 10), pd, [x, 3.5, z]); malla(g, cilo(.7, .45, .5, 10), oro, [x, 6.9, z]); malla(g, cilo(.5, .62, .35, 10), oro, [x, .18, z]); farol(g, [x * .9, 3.4, z * .9], '#ffd07a', 1.4) } estandarte(g, [s * 5.3, 6.2, -5.6], -s * .75, '#5a2a86', '#ffd67a', gO);
      const b = grp(g, [s * 2.9, 0, -1.7], [0, s * .3, 0]); TALLA.mesa(b, [0, 0, 0], 0, s > 0); if (s < 0) { vela(b, .36, 1.2, .08, .14); vela(b, .55, 1.1, -.14, .12); vela(b, .2, 1.06, -.2, .11) } else brillo(b, '#c07aff', 1.5, [-.34, 1.31, .05], .5) }
    malla(g, cilo(2, 2.1, .18, 48), pd, [0, .09, 0]); malla(g, cilo(1.5, 1.6, .18, 48), ro, [0, .27, 0]); malla(g, tor(1.5, .04, 64), oro, [0, .37, 0], AC); TALLA.atril(g);
    const pag = std('#fff3d8', { side: T.DoubleSide, emissive: lin('#8a6a9a'), emissiveIntensity: .25, map: tex(512, 640, (c, w, h) => { c.fillStyle = '#fff3d8'; c.fillRect(0, 0, w, h); const r = azarN(8); c.strokeStyle = '#7a4a8a'; c.lineWidth = 4; for (let y = 70; y < h - 60; y += 30) { if (y > 190 && y < 380) continue; let x = 50; while (x < w - 60) { const l = 14 + r() * 44; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y + (r() - .5) * 14, x + l, y); c.stroke(); x += l + 12 } } c.strokeStyle = '#b8862e'; c.lineWidth = 6; c.beginPath(); c.arc(w / 2, 285, 78, 0, 7); c.stroke(); c.beginPath(); for (let i = 0; i <= 5; i++) { const a = i * 2 / 5 * TAU2 - Math.PI / 2; c.lineTo(w / 2 + Math.cos(a) * 76, 285 + Math.sin(a) * 76) } c.stroke() }) });
    const bk = grp(g, [0, 1.06, .12], [.3, 0, 0]), comba = (s, w = 1.1) => { const q = new T.PlaneGeometry(w, 1.36, 16, 1); q.rotateX(-Math.PI / 2); const P = q.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i) / w + .5, X = s > 0 ? x : 1 - x; P.setXYZ(i, s * X * w, TALLA.ALA(X) + X * .105 + .004, P.getZ(i)) } q.computeVertexNormals(); return q }; TALLA.libro(bk); for (const s of [-1, 1]) malla(bk, comba(s), pag);
    const vuela = malla(bk, comba(1, 1.06), pag), vb = vuela.geometry.attributes.position.array.slice(), dobla = a => { const P = vuela.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const x = vb[i * 3] / 1.06, q = a + Math.sin(a) * (x - .5) * .9, l = vb[i * 3]; P.setXYZ(i, Math.cos(q) * l, vb[i * 3 + 1] * (1 - Math.sin(a) * .6) + Math.sin(q) * l + .006, vb[i * 3 + 2]) } P.needsUpdate = true; vuela.geometry.computeVertexNormals() };
    const hg = plano(.34, .46), hojas = Array.from({ length: GFX.movil ? 12 : 22 }, () => { const h = malla(g, hg, pag); h.userData = { a: rnd(0, TAU2), r: rnd(1.9, 4.4), y: rnd(1, 5.4), v: rnd(.12, .3), f: rnd(0, 9) }; return h });
    const r1 = malla(g, plano(3.7), runaMat('#d59bff', .7), [0, .4, 0], PISO), r2 = malla(g, plano(2.8), runaMat('#e8c4ff', .3), [0, 2.55, -.9]);
    L.polvo = polvo(g, GFX.movil ? 60 : 130, '#ffd9a0', .07, 7, (d, v) => { sitio(d); v[0] = d.x + Math.sin(d.u * 4 + d.s * 20) * .5; v[1] = .9 + d.s * 5 - d.u * .8; v[2] = d.z });
    L.anda = (t, dt) => { r1.rotation.z += dt * (.12 + L.carga * 3.2); r2.rotation.z -= dt * (.14 + L.carga * 3.2); r2.material.opacity = .26 + L.carga * .5; vitral.rotation.z = t * .02; { const u = L.carga > .05 ? (t * 1.6) % 1 : Math.min(1, ((t / 7) % 1) * 6); vuela.visible = u < 1; if (u < 1) dobla(Math.PI * u * u * (3 - 2 * u)) }
      hojas.forEach(h => { const d = h.userData, r = d.r * (1 - L.carga * .42); d.a += dt * d.v * (1 + L.carga * 14); h.position.set(Math.cos(d.a) * r, d.y + Math.sin(t * .9 + d.f) * .22, Math.sin(d.a) * r - .6); h.rotation.set(Math.sin(t + d.f) * .5, -d.a, Math.cos(t * .8 + d.f) * .6) }) };
  }
  const olvida = () => { for (const k in M) delete M[k] };   // al soltar un salón: sus materiales y lienzos no quedan guardados
  return { forja, refino, grimorio, olvida, tex, azarN, add, malla, cilo, plano, polvo, kit, marca, runaMat, FU, TAU2, rnd };
})();
