// graficos.js — calidad visual de Elarion (se carga después de motor.js):
//  · DETALLE(m, o): microrrelieve procedural (roca, corteza, piel, escamas), variación de rugosidad y luz de borde,
//    para que nada se vea de plástico ni de papel aunque el modelo sea liviano.
//  · POST: brillo real (bloom) sobre auras, runas, cristales, lava y golpes, con antialias.
//  · Texturas de efectos: círculo mágico grande con runas, destello de cuatro puntas y halo suave.
//  · emitter() con destellos que titilan (reemplaza al de motor.js).
const GFX = { alta: !/[?&]gfx=baja/.test(location.search) && localStorage.getItem('elarion_gfx') !== 'baja' };
// Celulares: menos píxeles, sombras más chicas y sin MSAA en el post (el antialias se lo da la escala). GFX.nivel sube solo si el juego va lento.
GFX.movil = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) < 900);
// Calidad elegida en Ajustes (ui/vista.js): 'media' · 'alta' · 'ultra'. Ultra dibuja con más píxeles que la pantalla (supermuestreo) para bordes limpios.
GFX.cal = localStorage.getItem('elarion_cal') || 'alta';   // también en celular: en «media» se veía pixelado
GFX.pr = (() => { const d = devicePixelRatio || 1;
  // celular: 2 (a 1,5 el personaje, que mide poco en pantalla, se veía borroso en un iPhone de densidad 3); si el teléfono no da, autoCalidad baja a 1,56
  if (GFX.movil) return Math.min(d, GFX.cal === 'ultra' ? 2.5 : GFX.cal === 'alta' ? 2 : 1.5);
  return GFX.cal === 'ultra' ? Math.min(2, Math.max(1.5, d)) : GFX.cal === 'alta' ? Math.min(2, Math.max(1, d)) : Math.min(1.25, Math.max(1, d)) })();
GFX.lujo = !GFX.movil || GFX.cal === 'ultra';   // brillo (bloom) y bordes suaves por hardware: apagados en celular salvo en Ultra
GFX.sombra = GFX.movil ? (GFX.lujo ? 2048 : 1024) : GFX.cal === 'ultra' ? 4096 : 2048; GFX.nivel = 0;
// Celular: ninguna textura de más de 1024 px. Los archivos de 2048 se achican al cargar, antes de subir a la tarjeta gráfica.
async function achica(L, max = 1024) {
  if (!GFX.movil) return; const por = new Map();
  for (const t of L) { const i = t && t.image, w = i && i.width, h = i && i.height; if (!w || Math.max(w, h) <= max || i.data) continue;
    if (!por.has(i)) { const k = max / Math.max(w, h), c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, c.width, c.height);
      let n = c; try { n = await createImageBitmap(c); c.width = c.height = 0 } catch (_) {} por.set(i, n) }   // como imagen suelta: los lienzos de iPhone tienen un tope de memoria aparte
    t.image = por.get(i); t.needsUpdate = true }
  for (const i of por.keys()) if (i.close) i.close();
}
function achicaGLB(g) { if (!GFX.movil) return g; const L = new Set(); g.scene.traverse(n => { for (const m of [].concat(n.material || [])) for (const k in m) if (m[k] && m[k].isTexture) L.add(m[k]) }); return achica(L).then(() => g, () => g) }

// ---------------- microrrelieve y luz de borde ----------------
const DETALLE_GLSL = `
uniform float uDB, uDF, uDR, uDC; uniform vec3 uRimC;
varying vec3 vDW;
float dh3(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float dn3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(mix(dh3(i), dh3(i + vec3(1,0,0)), f.x), mix(dh3(i + vec3(0,1,0)), dh3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(dh3(i + vec3(0,0,1)), dh3(i + vec3(1,0,1)), f.x), mix(dh3(i + vec3(0,1,1)), dh3(i + vec3(1,1,1)), f.x), f.y), f.z); }
float dfbm(vec3 p){ float a = .5, s = 0.; for (int i = 0; i < DET_OCT; i++) { s += a * dn3(p); p = p * 2.03 + 11.7; a *= .5; } return s * DET_K; }
`;
function DETALLE(m, o) {
  if (!m || m.userData.det) return m; m.userData.det = 1; o = o || {};
  // estilo limpio (como RO New World): relieve suave y casi sin manchas de color; antes se veía sucio y "en bloques"
  const U = { uDB: { value: (o.bump ?? .5) * .55 }, uDF: { value: o.freq ?? 6 }, uDR: { value: (o.rough ?? .25) * .6 }, uDC: { value: (o.col ?? .12) * .3 },
    uRimC: { value: new T.Color(o.rim || '#000000').convertSRGBToLinear() } };
  const prev = m.onBeforeCompile, pk = m.customProgramCacheKey && m.customProgramCacheKey !== T.Material.prototype.customProgramCacheKey ? m.customProgramCacheKey : null;
  m.onBeforeCompile = (sh, r) => {
    prev && prev.call(m, sh, r); Object.assign(sh.uniforms, U);
    sh.vertexShader = 'varying vec3 vDW;\n' + sh.vertexShader.replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
      { vec4 dw = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          dw = instanceMatrix * dw;
        #endif
        vDW = (modelMatrix * dw).xyz; }`);
    let f = sh.fragmentShader;
    if (!/vViewPosition/.test(f)) return;
    // rendimiento: 3 capas de ruido en PC y 2 en celular (antes 4) y un solo ruido para relieve, color y rugosidad
    const oct = GFX.movil ? 2 : 3; f = '#define DET_OCT ' + oct + '\n#define DET_K ' + (oct === 2 ? '1.333' : '1.143') + '\n' + DETALLE_GLSL + f;
    const conRug = /roughnessFactor/.test(f);
    if (conRug) f = f.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n float dH = dfbm(vDW * uDF);\n roughnessFactor = clamp(roughnessFactor * (1. + (dH - .5) * 2. * uDR), .04, 1.);');
    f = f.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      ${conRug ? '' : 'float dH = dfbm(vDW * uDF);'}
      { vec3 dqX = dFdx(-vViewPosition), dqY = dFdy(-vViewPosition); float dhX = dFdx(dH), dhY = dFdy(dH);
        vec3 dR1 = cross(dqY, normal), dR2 = cross(normal, dqX); float dDet = dot(dqX, dR1);
        vec3 dGr = sign(dDet) * (dhX * dR1 + dhY * dR2); normal = normalize(abs(dDet) * normal - dGr * uDB * clamp(1.5 - length(vViewPosition) * .025, .3, 1.)); }
      diffuseColor.rgb *= 1. + (dH - .5) * 2. * uDC;${o.grime ? `
      { float gN = dfbm(vDW * .23 + 11.); diffuseColor.rgb *= mix(vec3(.9, .89, .86), vec3(1.02), smoothstep(.3, .7, gN)); }` : ''}`);
    f = f.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { float dFr = 1. - abs(dot(normal, normalize(vViewPosition))); totalEmissiveRadiance += uRimC * pow(dFr, 3.2); }`);
    sh.fragmentShader = f;
  };
  m.customProgramCacheKey = () => (pk ? pk.call(m) : '') + (o.grime ? '|detg' : '|det');
  if (m.extensions) m.extensions.derivatives = true;
  m.needsUpdate = true; return m;
}

// ---------------- brillo (bloom) ----------------
const POST = (() => {
  let comp = null, bloom = null, grade = null, ok = true;
  function init() {
    if (!T.EffectComposer || !T.UnrealBloomPass) { ok = false; return }
    const w = innerWidth, h = innerHeight, pr = R.getPixelRatio();
    const rt = R.capabilities.isWebGL2 && T.WebGLMultisampleRenderTarget
      ? new T.WebGLMultisampleRenderTarget(w, h, { format: T.RGBAFormat, type: T.HalfFloatType, stencilBuffer: true }) : undefined;
    if (rt) rt.samples = 0;   // medido 2026-12-21 (GTX 1050): el suavizado por hardware costaba 48 de 69 ms por cuadro; los bordes los suaviza el último paso (GRADO)
    comp = new T.EffectComposer(R, rt); comp.setPixelRatio(pr); comp.setSize(w, h);
    comp.addPass(new T.RenderPass(scene, cam));
    if (GFX.lujo) { bloom = new T.UnrealBloomPass(new T.Vector2(w, h), .42, .45, .93); { const tam = bloom.setSize.bind(bloom); bloom.setSize = (x, y) => tam(x / 2, y / 2); bloom.setSize(w * pr, h * pr) } comp.addPass(bloom) }   // el resplandor es borroso: a media resolución se ve igual y cuesta la cuarta parte
    comp.addPass(new T.ShaderPass(T.GammaCorrectionShader));
    grade = new T.ShaderPass(GRADE_SHADER); grade.uniforms.uRes.value.set(w * pr, h * pr); grade.uniforms.uSh.value = GFX.movil ? .42 : pr > 1.2 ? .22 : .12; grade.uniforms.uAA.value = GFX.movil ? .62 : 1; comp.addPass(grade);
    addEventListener('resize', () => { comp.setPixelRatio(R.getPixelRatio()); comp.setSize(innerWidth, innerHeight); bloom && bloom.setSize(innerWidth, innerHeight); grade.uniforms.uRes.value.set(innerWidth * R.getPixelRatio(), innerHeight * R.getPixelRatio()) });
  }
  return {
    render() {
      if (!GFX.alta || !ok) return R.render(scene, cam);
      if (!comp) init(); if (!ok) return R.render(scene, cam);
      if (grade) grade.uniforms.uT.value = performance.now() / 1000;
      try { comp.render() } catch (e) { console.warn('post', e); ok = false; R.render(scene, cam) }
    },
    get comp() { return comp },
    suelta() { if (comp) { comp.renderTarget1.dispose(); comp.renderTarget2.dispose(); bloom && bloom.dispose() } },
    set(strength, threshold) { if (bloom) { bloom.strength = strength; if (threshold != null) bloom.threshold = threshold } },
  };
})();

// ---------------- texturas de efectos ----------------
(function texturasFx() {
  const C = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')] };
  // Círculo mágico: anillos dobles, escritura rúnica en el borde, hexagrama, sellos y marcas finas. Se dibuja con brillo propio.
  const [c, g] = C(1024, 1024), X = 512; g.translate(X, X); g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.lineCap = 'round'; g.lineJoin = 'round';
  g.shadowColor = '#fff'; g.shadowBlur = 10;
  const ring = (r, w) => { g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke() };
  ring(500, 7); ring(478, 2.5); ring(392, 2.5); ring(372, 6); ring(214, 3); ring(198, 1.5); ring(70, 3);
  for (let i = 0; i < 180; i++) { const a = i / 180 * Math.PI * 2, L = i % 5 ? 8 : 18; g.lineWidth = i % 5 ? 1.5 : 3; g.beginPath(); g.moveTo(Math.cos(a) * 470, Math.sin(a) * 470); g.lineTo(Math.cos(a) * (470 - L), Math.sin(a) * (470 - L)); g.stroke() }
  // runas inventadas en la banda (trazos rectos y curvos combinados)
  const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647 })();
  for (let i = 0; i < 40; i++) {
    const a = i / 40 * Math.PI * 2; g.save(); g.rotate(a); g.translate(0, -432); g.lineWidth = 4; g.beginPath();
    const k = Math.floor(rnd() * 6);
    if (k === 0) { g.moveTo(-12, -16); g.lineTo(0, 16); g.lineTo(12, -16); g.moveTo(-8, 0); g.lineTo(8, 0) }
    else if (k === 1) { g.moveTo(0, -18); g.lineTo(0, 18); g.moveTo(0, -6); g.lineTo(12, -16); g.moveTo(0, 4); g.lineTo(-12, 14) }
    else if (k === 2) { g.arc(0, 0, 12, .4, Math.PI * 1.6); g.moveTo(0, -18); g.lineTo(0, 18) }
    else if (k === 3) { g.moveTo(-12, -16); g.lineTo(12, -16); g.lineTo(-12, 16); g.lineTo(12, 16) }
    else if (k === 4) { g.moveTo(-14, 0); g.lineTo(0, -16); g.lineTo(14, 0); g.lineTo(0, 16); g.closePath(); g.moveTo(0, -6); g.lineTo(0, 6) }
    else { g.moveTo(-10, -18); g.lineTo(-10, 18); g.moveTo(10, -18); g.lineTo(10, 18); g.moveTo(-10, 0); g.quadraticCurveTo(0, -12, 10, 0) }
    g.stroke(); g.restore();
  }
  // hexagrama y heptágono entrelazado
  g.lineWidth = 4; for (const off of [0, Math.PI / 3]) { g.beginPath(); for (let i = 0; i <= 3; i++) { const a = off + i / 3 * Math.PI * 2 - Math.PI / 2; g.lineTo(Math.cos(a) * 372, Math.sin(a) * 372) } g.stroke() }
  g.lineWidth = 2; g.beginPath(); for (let i = 0; i <= 7; i++) { const a = i * 3 / 7 * Math.PI * 2; g.lineTo(Math.cos(a) * 300, Math.sin(a) * 300) } g.stroke();
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 - Math.PI / 2, x = Math.cos(a) * 286, y = Math.sin(a) * 286; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 34, 0, 7); g.stroke(); g.lineWidth = 2; g.beginPath(); g.arc(x, y, 22, 0, 7); g.stroke();
    g.beginPath(); g.moveTo(x - 14, y); g.lineTo(x + 14, y); g.moveTo(x, y - 14); g.lineTo(x, y + 14); g.stroke() }
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.lineWidth = 2; g.beginPath(); g.moveTo(Math.cos(a) * 70, Math.sin(a) * 70); g.lineTo(Math.cos(a) * 198, Math.sin(a) * 198); g.stroke() }
  g.beginPath(); for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI * 2, r = i % 2 ? 26 : 62; g.lineTo(Math.cos(a) * r, Math.sin(a) * r) } g.fill();
  if (typeof RUNE === 'undefined') return;  // visor de monstruos: sin texturas de efectos
  RUNE.image = c; RUNE.anisotropy = 8; RUNE.needsUpdate = true;
  // halo: núcleo intenso y caída larga y suave
  const [c2, g2] = C(256, 256), r2 = g2.createRadialGradient(128, 128, 0, 128, 128, 128);
  [[0, 1], [.08, .85], [.25, .42], [.5, .14], [.75, .04], [1, 0]].forEach(([k, a]) => r2.addColorStop(k, `rgba(255,255,255,${a})`)); g2.fillStyle = r2; g2.fillRect(0, 0, 256, 256);
  GLOW.image = c2; GLOW.needsUpdate = true;
  // destello de cuatro puntas con cruz fina (para chispas, botín y golpes)
  const [c3, g3] = C(256, 256); g3.translate(128, 128); g3.globalCompositeOperation = 'lighter';
  const ray = (len, w, rot) => { g3.save(); g3.rotate(rot); const gr = g3.createLinearGradient(-len, 0, len, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g3.fillStyle = gr; g3.beginPath(); g3.moveTo(-len, 0); g3.quadraticCurveTo(0, -w, len, 0); g3.quadraticCurveTo(0, w, -len, 0); g3.fill(); g3.restore() };
  ray(126, 9, 0); ray(126, 9, Math.PI / 2); ray(70, 5, Math.PI / 4); ray(70, 5, -Math.PI / 4);
  const core = g3.createRadialGradient(0, 0, 0, 0, 0, 40); core.addColorStop(0, 'rgba(255,255,255,1)'); core.addColorStop(1, 'rgba(255,255,255,0)'); g3.fillStyle = core; g3.fillRect(-40, -40, 80, 80);
  window.SPARK = new T.CanvasTexture(c3);
})();

// Partículas con destellos: mitad halos que suben, mitad estrellas que titilan y giran.
// 2026-12-22: cada emisor es UN solo dibujo (puntos con un material compartido); antes cada chispa era un sprite aparte y un campo pasaba de 300 dibujos.
let _chispa = null; const _vp = new T.Vector4(), _ew = new T.Vector3();
function matChispa() {
  if (_chispa) return _chispa;
  _chispa = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uG: { value: GLOW }, uS: { value: SPARK }, uH: { value: 700 } },
    vertexShader: `attribute vec3 aC; attribute vec4 aD; uniform float uH; varying vec3 vC; varying vec3 vD;
void main(){ vC = aC; vD = aD.yzw; vec4 p = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * p; gl_PointSize = aD.x * length(modelMatrix[1].xyz) * projectionMatrix[1][1] * uH * .5 / gl_Position.w; }`,
    fragmentShader: `uniform sampler2D uG, uS; varying vec3 vC; varying vec3 vD;
void main(){ vec2 q = gl_PointCoord; vec4 k; if (vD.z > .5) { vec2 e = q - .5; float c = cos(vD.y), s = sin(vD.y); e = mat2(c, s, -s, c) * e; if (max(abs(e.x), abs(e.y)) > .5) discard; k = texture2D(uS, e + .5); } else k = texture2D(uG, q);
  gl_FragColor = vec4(vC * k.rgb, k.a * vD.x);
#include <tonemapping_fragment>
#include <encodings_fragment>
}` });
  _chispa.userData.done = 1; return _chispa;
}
function emitter(p, { n, color, size, area, h, sp, sway, y0 = 0 }) {
  const c = new T.Color(color), g = new T.BufferGeometry(), P = new Float32Array(n * 3), C = new Float32Array(n * 3), D = new Float32Array(n * 4), arr = [];
  for (let i = 0; i < n; i++) {
    const star = i % 3 === 0, k = size * rnd(.6, 1.3) * (star ? 1.8 : 1); C[i * 3] = c.r; C[i * 3 + 1] = c.g; C[i * 3 + 2] = c.b; D[i * 4] = k; D[i * 4 + 3] = star ? 1 : 0;
    arr.push({ a: rnd(0, 7), r: rnd(area * .2, area), y: rnd(0, h), v: sp * rnd(.6, 1.4), ph: rnd(0, 7), k, star, tw: rnd(3, 8) });
  }
  const aP = new T.BufferAttribute(P, 3), aD = new T.BufferAttribute(D, 4); aP.usage = aD.usage = T.DynamicDrawUsage; g.setAttribute('position', aP); g.setAttribute('aC', new T.BufferAttribute(C, 3)); g.setAttribute('aD', aD);
  g.boundingSphere = new T.Sphere(new T.Vector3(0, y0 + h / 2, 0), area + sway + h / 2 + size); g.boundingBox = new T.Box3(new T.Vector3(0, y0, 0), new T.Vector3(0, y0, 0));
  const o = new T.Points(g, matChispa()); o.renderOrder = 2; o.userData.chispas = 1; o.onBeforeRender = r => { r.getCurrentViewport(_vp); const u = _chispa.uniforms.uH; if (u.value !== _vp.w) { u.value = _vp.w; _chispa.uniformsNeedUpdate = true } }; p.add(o);
  let q = 0;
  ticks.push((t, dt) => {
    // lejos de la cámara no se mueven: nadie las ve
    if (q-- <= 0) { q = 20; const e = o.matrixWorld.elements; let z = o; while (z.parent) z = z.parent; o.userData.lejos = typeof scene !== 'undefined' && z === scene && (q = 20) && _ew.set(e[12], e[13], e[14]).distanceToSquared(cam.position) > 8100; o.visible = !o.userData.lejos } if (o.userData.lejos) return;
    for (let i = 0; i < n; i++) {
      const u = arr[i]; u.y += u.v * dt; if (u.y > h) u.y = 0; const a = u.a + t * .4, j = i * 4;
      P[i * 3] = Math.cos(a) * u.r + Math.sin(t * 2 + u.ph) * sway; P[i * 3 + 1] = y0 + u.y; P[i * 3 + 2] = Math.sin(a) * u.r;
      const life = Math.sin(Math.PI * u.y / h);
      if (u.star) { const tw = Math.max(0, Math.sin(t * u.tw + u.ph)); D[j + 1] = life * tw; D[j + 2] = t * .8 + u.ph; D[j] = u.k * (.6 + tw * .6) } else D[j + 1] = life;
    }
    aP.needsUpdate = aD.needsUpdate = true;
  });
}

// ---------------- círculo de objetivo ----------------
// Doble anillo de runas que giran en sentidos contrarios, cuatro flechas que respiran y un halo de luz en el suelo.
let tRing = null;
// Pega al terreno una pieza plana del suelo (girada −90° en X): cada vértice sigue la altura real del terreno,
// así las lomas no tapan anillos, auras ni avisos.
let _cv = null;
function conformar(m, lift = .06) {
  if (!G.W || !G.W.H) return; _cv = _cv || new THREE.Vector3(); const p = m.geometry.attributes.position; m.updateWorldMatrix(true, false);
  const e = m.matrixWorld.elements, sz = Math.hypot(e[8], e[9], e[10]) || 1; m.frustumCulled = false;
  for (let i = 0; i < p.count; i++) { _cv.set(p.getX(i), p.getY(i), 0).applyMatrix4(m.matrixWorld); p.setZ(i, (G.W.H(_cv.x, _cv.z) + lift - _cv.y) / sz) }
  p.needsUpdate = true;
}
function ringTick(dt) {
  const t = G.tgt && !G.tgt.dead ? G.tgt : null;
  if (!tRing) {
    const g = new T.Group(), col = new T.Color('#ff5a3a');
    const mk = (map, s, op) => { const m = new T.Mesh(new T.PlaneGeometry(s, s, 20, 20), new T.MeshBasicMaterial({ map, color: col, transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); m.material.userData.done = 1; m.rotation.x = -Math.PI / 2; g.add(m); return m };
    const halo = mk(GLOW, 3.2, .35), outer = mk(RUNE, 2.5, .95), inner = mk(RUNE, 1.45, .6);
    const arrows = [];
    for (let i = 0; i < 4; i++) {
      const sh = new T.Shape(); sh.moveTo(0, 0); sh.lineTo(-.16, -.26); sh.lineTo(0, -.2); sh.lineTo(.16, -.26); sh.closePath();
      const m = new T.Mesh(new T.ShapeGeometry(sh), new T.MeshBasicMaterial({ color: '#ffb08a', transparent: true, opacity: .95, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }));
      m.material.userData.done = 1; const piv = new T.Group(); piv.rotation.y = i * Math.PI / 2; m.rotation.x = -Math.PI / 2; piv.add(m); g.add(piv); arrows.push(m);
    }
    tRing = { g, halo, outer, inner, arrows, col };
  }
  if (!t) { tRing.g.parent && tRing.g.parent.remove(tRing.g); return }
  tRing.g.parent || root.add(tRing.g);
  const boss = !!t.d.boss, s = Math.max(.75, (boss ? .55 : .5) * t.H + .3);
  tRing.col.set(boss ? '#ffae2a' : '#ff4a32');
  tRing.g.scale.setScalar(s); tRing.g.position.set(t.x, G.W.H(t.x, t.z) + .07, t.z);
  tRing.outer.rotation.z += dt * .5; tRing.inner.rotation.z -= dt * 1.1;
  tRing.halo.material.opacity = .28 + Math.sin(G.t * 4) * .08;
  const br = 1.18 + Math.sin(G.t * 5) * .06; for (const a of tRing.arrows) a.position.set(0, .03, br);
  conformar(tRing.halo, .05); conformar(tRing.outer, .08); conformar(tRing.inner, .1);
}

// =====================================================================================================
// TERRENO moderno: textura procedural de alta frecuencia (pasto, arena, tierra, nieve) en coordenadas de mundo,
// mezclada a dos escalas para que no se note la repetición, con relieve real (la textura hace de altura) y
// rugosidad variable. Reemplaza al suelo de sombreado "toon" de tres tonos.
// =====================================================================================================
const SUELO_TEX = {};
function sueloTex(kind) {
  if (SUELO_TEX[kind]) return SUELO_TEX[kind];
  const S = kind === 'pasto' ? 1024 : 512, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d');   // pasto a 1024: hojitas finas, no trazos gordos borrosos
  let sd = 9 + kind.length * 31; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const at = (x, y, r, fn) => { for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { if (x + ox < -r || x + ox > S + r || y + oy < -r || y + oy > S + r) continue; g.save(); g.translate(x + ox, y + oy); fn(); g.restore() } };
  const gray = v => `rgb(${v | 0},${v | 0},${v | 0})`;
  g.fillStyle = gray(kind === 'nieve' ? 150 : 118); g.fillRect(0, 0, S, S);
  // manchas suaves de fondo
  for (let i = 0; i < 90; i++) { const x = rnd() * S, y = rnd() * S, r = 20 + rnd() * 70, v = 95 + rnd() * 60;
    at(x, y, r, () => { const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, `rgba(${v | 0},${v | 0},${v | 0},.35)`); gr.addColorStop(1, 'rgba(128,128,128,0)'); g.fillStyle = gr; g.fillRect(-r, -r, r * 2, r * 2) }) }
  if (kind === 'pasto') { // pintado a mano: manchas grandes suaves, trazos cortos de bajo contraste, pocas flores
    for (let i = 0; i < 140; i++) { const x = rnd() * S, y = rnd() * S, r = 30 + rnd() * 90, v = rnd() < .5 ? 92 + rnd() * 20 : 140 + rnd() * 25;
      at(x, y, r, () => { const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, `rgba(${v | 0},${v | 0},${v | 0},.5)`); gr.addColorStop(1, 'rgba(128,128,128,0)'); g.fillStyle = gr; g.fillRect(-r, -r, r * 2, r * 2) }) }
    // 2026-12-14: comparado con RO New World / RO3 el suelo se pinta con pinceladas anchas y suaves, sin grano.
    // Capas: sombras entre matas, cuerpo medio y toques de luz; todo de bajo contraste y desenfocado.
    for (const [cnt, v0, dv, w0, al] of [[1400, 96, 18, 7, .32], [2200, 126, 20, 6, .34], [1100, 156, 22, 5, .3]])
      for (let i = 0; i < cnt; i++) { const x = rnd() * S, y = rnd() * S, a = -1.75 + (rnd() - .5) * .9, L = 18 + rnd() * 26, v = v0 + rnd() * dv;
        at(x, y, L, () => { g.rotate(a); g.strokeStyle = `rgba(${v | 0},${v | 0},${v | 0},${al})`;
          g.lineCap = 'round'; g.lineWidth = w0 + rnd() * w0 * .6; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(L * .5, (rnd() - .5) * 6, L, (rnd() - .5) * 4); g.stroke() }) }
    g.filter = 'blur(2.2px)'; g.drawImage(c, 0, 0); g.filter = 'none';
    for (let i = 0; i < 70; i++) { const x = rnd() * S, y = rnd() * S; at(x, y, 6, () => { g.fillStyle = gray(200 + rnd() * 40); for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(Math.cos(k * 1.57) * 1.6, Math.sin(k * 1.57) * 1.6, 1.4, 0, 7); g.fill() } }) }
  } else if (kind === 'musgo') { // musgo de marisma: manchones grandes muy suaves, mechones cortos de bajo contraste y charquitos; nada de piedritas ni grano
    for (let i = 0; i < 120; i++) { const x = rnd() * S, y = rnd() * S, r = 40 + rnd() * 110, v = rnd() < .5 ? 104 + rnd() * 12 : 132 + rnd() * 14;
      at(x, y, r, () => { const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, `rgba(${v | 0},${v | 0},${v | 0},.4)`); gr.addColorStop(1, 'rgba(128,128,128,0)'); g.fillStyle = gr; g.fillRect(-r, -r, r * 2, r * 2) }) }
    for (const [cnt, v0, dv, al] of [[900, 104, 14, .22], [1300, 128, 14, .22], [600, 150, 16, .2]])
      for (let i = 0; i < cnt; i++) { const x = rnd() * S, y = rnd() * S, r = 3 + rnd() * 6, v = v0 + rnd() * dv;
        at(x, y, r, () => { g.fillStyle = `rgba(${v | 0},${v | 0},${v | 0},${al})`; g.beginPath(); g.ellipse(0, 0, r, r * (.55 + rnd() * .3), rnd() * 3, 0, 7); g.fill() }) }
    g.filter = 'blur(2.6px)'; g.drawImage(c, 0, 0); g.filter = 'none';
  } else if (kind === 'ceniza') { // ceniza volcánica: placas resecas con grietas finas, grava con volumen y ceniza clara acumulada
    for (let i = 0; i < 110; i++) { const x = rnd() * S, y = rnd() * S, r = 24 + rnd() * 70, v = rnd() < .5 ? 88 + rnd() * 16 : 140 + rnd() * 26;
      at(x, y, r, () => { const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, `rgba(${v | 0},${v | 0},${v | 0},.5)`); gr.addColorStop(1, 'rgba(128,128,128,0)'); g.fillStyle = gr; g.fillRect(-r, -r, r * 2, r * 2) }) }
    for (let i = 0; i < 46; i++) { const x = rnd() * S, y = rnd() * S, a0 = rnd() * 6.283, w = 1.6 + rnd() * 2.4, pts = [[0, 0]]; let a = a0, px = 0, py = 0; for (let k = 0; k < 9; k++) { a += (rnd() - .5) * 1.1; px += Math.cos(a) * 11; py += Math.sin(a) * 11; pts.push([px, py]) }
      at(x, y, 110, () => { for (const [dx, col, lw] of [[1.4, 'rgba(210,210,210,.35)', w], [0, 'rgba(38,38,38,.75)', w]]) { g.strokeStyle = col; g.lineWidth = lw; g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach(([u, v], k) => k ? g.lineTo(u + dx, v + dx) : g.moveTo(u + dx, v + dx)); g.stroke() } }) }
    for (let i = 0; i < 260; i++) { const x = rnd() * S, y = rnd() * S, r = 1.6 + rnd() * rnd() * 7, v = 105 + rnd() * 60, ro = rnd() * 3; at(x, y, r + 3, () => { g.rotate(ro); g.fillStyle = 'rgba(20,20,20,.35)'; g.beginPath(); g.ellipse(1.2, 1.6, r * 1.05, r * .75, 0, 0, 7); g.fill(); const gr = g.createRadialGradient(-r * .3, -r * .3, 0, 0, 0, r); gr.addColorStop(0, gray(v + 40)); gr.addColorStop(1, gray(v - 25)); g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, r, r * .7, 0, 0, 7); g.fill() }) }
  } else if (kind === 'hielo') { // mar helado: velos lechosos, burbujas presas y grietas largas con canto claro
    for (let i = 0; i < 120; i++) { const x = rnd() * S, y = rnd() * S, r = 24 + rnd() * 80, v = rnd() < .5 ? 92 + rnd() * 16 : 138 + rnd() * 26;
      at(x, y, r, () => { const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, `rgba(${v | 0},${v | 0},${v | 0},.45)`); gr.addColorStop(1, 'rgba(128,128,128,0)'); g.fillStyle = gr; g.fillRect(-r, -r, r * 2, r * 2) }) }
    for (let i = 0; i < 60; i++) { const x = rnd() * S, y = rnd() * S, r = 2 + rnd() * 6; at(x, y, r + 2, () => { g.fillStyle = 'rgba(210,210,210,.12)'; g.beginPath(); g.ellipse(0, 0, r, r * .8, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(225,225,225,.28)'; g.lineWidth = 1; g.stroke() }) }
    g.filter = 'blur(1.6px)'; g.drawImage(c, 0, 0); g.filter = 'none';
    const gri = (x, y, a, n, w) => { const pts = [[0, 0]]; let px = 0, py = 0; for (let k = 0; k < n; k++) { a += (rnd() - .5) * .7; const L = 14 + rnd() * 18; px += Math.cos(a) * L; py += Math.sin(a) * L; pts.push([px, py]); if (w > 1.4 && rnd() < .28) gri(x + px, y + py, a + (rnd() < .5 ? 1 : -1) * (.6 + rnd() * .6), 3 + (rnd() * 3 | 0), w * .5) }
      at(x, y, 260, () => { g.lineCap = g.lineJoin = 'round'; for (const [d, col, lw] of [[1.6, 'rgba(58,58,58,.3)', w * 1.5], [0, 'rgba(238,238,238,.6)', w]]) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); pts.forEach(([u, v], k) => k ? g.lineTo(u + d, v + d) : g.moveTo(u + d, v + d)); g.stroke() } }) };
    for (let i = 0; i < 5; i++) gri(rnd() * S, rnd() * S, rnd() * 6.283, 6 + (rnd() * 4 | 0), 1.4 + rnd());
    // placas quebradas: celdas de canto recto, cada una de su tono, con el canal oscuro y un labio de escarcha
    const N = 4, C = []; for (let i = 0; i < N * N; i++) C.push([.12 + rnd() * .76, .12 + rnd() * .76, (rnd() - .5) * 30, rnd()]);
    const im = g.getImageData(0, 0, S, S), d = im.data; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const u = x / S * N, v = y / S * N, I = Math.floor(u), J = Math.floor(v); let a = 9, b = 9, ax = 0, ay = 0, bx = 0, by = 0, k = null;
      for (let q = -1; q < 2; q++) for (let w = -1; w < 2; w++) { const c1 = C[((J + q + N) % N) * N + (I + w + N) % N], px = I + w + c1[0] - u, py = J + q + c1[1] - v, m = px * px + py * py; if (m < a) { b = a; bx = ax; by = ay; a = m; ax = px; ay = py; k = c1 } else if (m < b) { b = m; bx = px; by = py } }
      const l = Math.hypot(bx - ax, by - ay) || 1, e = ((ax + bx) * (bx - ax) + (ay + by) * (by - ay)) / (2 * l), an = .008 + .014 * k[3], ca = Math.max(0, 1 - e / an), la = e > an ? Math.max(0, 1 - (e - an) / .045) : 0, z = (y * S + x) * 4; for (let t = 0; t < 3; t++) d[z + t] = (d[z + t] + k[2]) * (1 - .72 * Math.min(1, ca * 2.2)) + 46 * la * la }
    g.putImageData(im, 0, 0);
  } else if (kind === 'arena') {
    for (let y = 0; y < S; y += 2) for (let x = 0; x < S; x += 2) { const w = Math.sin((x * .045 + Math.sin(y * .02) * 2.2) * 6.283 / 2.2 + y * .012); if (w > .55) { g.fillStyle = `rgba(255,255,255,${(w - .55) * .35})`; g.fillRect(x, y, 2, 2) } else if (w < -.6) { g.fillStyle = `rgba(0,0,0,${(-w - .6) * .3})`; g.fillRect(x, y, 2, 2) } }
    for (let i = 0; i < 7000; i++) { g.fillStyle = gray(105 + rnd() * 60); g.fillRect(rnd() * S, rnd() * S, 1, 1) }
    for (let i = 0; i < 220; i++) { const x = rnd() * S, y = rnd() * S, r = 1 + rnd() * 2.5; at(x, y, 4, () => { g.fillStyle = gray(60 + rnd() * 30); g.beginPath(); g.ellipse(0, 0, r, r * .75, rnd() * 3, 0, 7); g.fill(); g.fillStyle = gray(190 + rnd() * 50); g.beginPath(); g.arc(-r * .3, -r * .3, r * .4, 0, 7); g.fill() }) }
  } else if (kind === 'nieve') {
    for (let i = 0; i < 6000; i++) { g.fillStyle = gray(140 + rnd() * 70); g.fillRect(rnd() * S, rnd() * S, 1 + rnd(), 1 + rnd()) }
    for (let i = 0; i < 60; i++) { const x = rnd() * S, y = rnd() * S, r = 6 + rnd() * 18; at(x, y, r, () => { g.strokeStyle = 'rgba(80,80,80,.25)'; g.lineWidth = 2; g.beginPath(); g.ellipse(0, 0, r, r * .5, rnd() * 3, 0, 3.4); g.stroke() }) }
  } else if (kind === 'camino') { // tierra apisonada pintada: vetas suaves de pisadas y piedritas con volumen, sin grano de píxel
    for (let i = 0; i < 160; i++) { const x = rnd() * S, y = rnd() * S, r = 16 + rnd() * 60, v = rnd() < .5 ? 96 + rnd() * 18 : 138 + rnd() * 22;
      at(x, y, r, () => { const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, `rgba(${v | 0},${v | 0},${v | 0},.45)`); gr.addColorStop(1, 'rgba(128,128,128,0)'); g.fillStyle = gr; g.fillRect(-r, -r, r * 2, r * 2) }) }
    for (let i = 0; i < 260; i++) { const x = rnd() * S, y = rnd() * S, L = 14 + rnd() * 40, v = rnd() < .5 ? 104 : 146;
      at(x, y, L, () => { g.rotate((rnd() - .5) * .5); g.strokeStyle = `rgba(${v},${v},${v},.28)`; g.lineCap = 'round'; g.lineWidth = 2 + rnd() * 5; g.beginPath(); g.moveTo(-L / 2, 0); g.quadraticCurveTo(0, (rnd() - .5) * 6, L / 2, (rnd() - .5) * 4); g.stroke() }) }
    g.filter = 'blur(1.6px)'; g.drawImage(c, 0, 0); g.filter = 'none';
    for (let i = 0; i < 70; i++) { const x = rnd() * S, y = rnd() * S, r = 3 + rnd() * rnd() * 7; at(x, y, r + 3, () => { g.rotate(rnd() * 3);
      g.fillStyle = 'rgba(60,50,40,.14)'; g.beginPath(); g.ellipse(.9, 1.3, r * 1.05, r * .75, 0, 0, 7); g.fill();
      const gr = g.createRadialGradient(-r * .3, -r * .3, 0, 0, 0, r); const v = 130 + rnd() * 35; gr.addColorStop(0, gray(v + 22)); gr.addColorStop(1, gray(v - 8));
      g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, r, r * .7, 0, 0, 7); g.fill() }) }
  } else { // tierra / roca suelta / ceniza
    for (let i = 0; i < 5000; i++) { g.fillStyle = gray(95 + rnd() * 70); g.fillRect(rnd() * S, rnd() * S, 1 + rnd() * 1.5, 1 + rnd() * 1.5) }
    for (let i = 0; i < 700; i++) { const x = rnd() * S, y = rnd() * S, r = 1.5 + rnd() * rnd() * 9; at(x, y, r + 2, () => { g.rotate(rnd() * 3);
      g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(1, 1.4, r, r * .7, 0, 0, 7); g.fill();
      g.fillStyle = gray(105 + rnd() * 70); g.beginPath(); g.ellipse(0, 0, r, r * .7, 0, 0, 7); g.fill();
      g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.ellipse(-r * .25, -r * .2, r * .45, r * .3, 0, 0, 7); g.fill() }) }
    for (let i = 0; i < 40; i++) { let x = rnd() * S, y = rnd() * S, a = rnd() * 6.283; g.strokeStyle = 'rgba(30,30,30,.45)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 8; k++) { a += (rnd() - .5) * 1.2; x += Math.cos(a) * 7; y += Math.sin(a) * 7; g.lineTo(x, y) } g.stroke() }
  }
  if (kind === 'tierra' || kind === 'arena' || kind === 'nieve') { g.filter = 'blur(.9px)'; g.drawImage(c, 0, 0); g.filter = 'none' }   // sin grano de píxel
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; t.generateMipmaps = true;
  return SUELO_TEX[kind] = t;
}
function sueloTipo(mp, id) {
  if (mp.sueloTipo) return mp.sueloTipo;
  if (mp.estilo === 'desierto' || id === 'dunas') return 'arena';
  if (mp.nieve > .6) return 'nieve';
  const h = {}; new T.Color(mp.suelo[0]).getHSL(h); return h.h > .16 && h.h < .45 && h.s > .2 ? 'pasto' : 'tierra';
}
// camino empedrado: losas irregulares (celdas de Voronoi que calzan al repetirse) con junta y canto. via = [losa, losa clara, junta]
const _via = {};
function VIA_TEX(via) {
  const k = via.join(); if (_via[k]) return _via[k]; const S = 512, n = 6, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), im = g.createImageData(S, S), D = im.data; let sd = 77; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const P = []; for (let i = 0; i < n * n; i++) P.push([.18 + r() * .64, .18 + r() * .64, r()]); const [A, B, J] = via.map(v => { const q = new T.Color(v); return [q.r * 255, q.g * 255, q.b * 255] }), G = Array.from({ length: 4096 }, r);
  const no = (x, y, f) => { x *= f / S; y *= f / S; const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, h = (a, b) => G[(((a % f) + f) % f) * 61 + (((b % f) + f) % f) * 7 & 4095], s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v); return (h(i, j) * (1 - s) + h(i + 1, j) * s) * (1 - t) + (h(i, j + 1) * (1 - s) + h(i + 1, j + 1) * s) * t };
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const u = x / S * n, v = y / S * n, i = Math.floor(u), j = Math.floor(v); let d1 = 9, d2 = 9, id = 0, ax = 0, ay = 0, bx = 0, by = 0;
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const q = ((i + a + n) % n) + ((j + b + n) % n) * n, p = P[q], px = i + a + p[0] - u, py = j + b + p[1] - v, d = px * px + py * py; if (d < d1) { d2 = d1; bx = ax; by = ay; d1 = d; ax = px; ay = py; id = q } else if (d < d2) { d2 = d; bx = px; by = py } }
    const L = Math.hypot(bx - ax, by - ay) || 1, e = ((ax + bx) / 2 * (bx - ax) + (ay + by) / 2 * (by - ay)) / L + (no(x, y, 32) - .5) * .05, l = no(x, y, 16) * .6 + no(x, y, 64) * .4, t = P[id][2] * .75 + l * .25, luz = (bx - ax + by - ay) / L, o = (y * S + x) * 4;
    const junta = e < .035, canto = e < .085 ? 1 - luz * .1 : 1; for (let q = 0; q < 3; q++) D[o + q] = junta ? J[q] * (.85 + l * .3) : (A[q] + (B[q] - A[q]) * t) * (.9 + l * .18) * canto; D[o + 3] = 255 }
  g.putImageData(im, 0, 0); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return _via[k] = t;
}
function TERRENO(mp, kind) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .93, metalness: 0, map: sueloTex(kind) });
  if (kind === 'pasto') m.color.setRGB(...(mp.yerba || [.68, .74, .46]));   // mp.yerba = otro color de pasto (las Tierras del Eclipse son plateadas)
    // verde de pradera de RO NW (no lima, no oliva sucio)   // ARTE.md §5: oliva, nunca lima
  const sc = { pasto: .11, arena: .13, nieve: .22, tierra: .36, musgo: .09, ceniza: .13, hielo: .085 }[kind] || .36, bump = { pasto: .1, arena: .4, nieve: .35, tierra: .75, musgo: .08, ceniza: .35, hielo: .07 }[kind] || .6;   // relieve suave: desde la cámara alta el suelo debe verse pintado, no granulado
  m.onBeforeCompile = s => {
    s.uniforms.tCam = { value: mp.via ? VIA_TEX(mp.via) : sueloTex('camino') }; s.uniforms.uVia = { value: mp.via ? new T.Vector3(1, 1, 1) : new T.Vector3(1.22, 1.1, .95) }; if (mp.risco) s.uniforms.uRisco = { value: new T.Color(mp.risco).convertSRGBToLinear() };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vTW; attribute float aCam; varying float vCam; varying float vTN;').replace('#include <project_vertex>', '#include <project_vertex>\nvTW = (modelMatrix * vec4(transformed, 1.0)).xyz; vCam = aCam; vTN = normal.y;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vTW; varying float vCam; varying float vTN; uniform sampler2D tCam; uniform vec3 uVia, uRisco; float tH, tAs = 1.;
float th1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float tn1(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(th1(i), th1(i + vec2(1, 0)), f.x), mix(th1(i + vec2(0, 1)), th1(i + vec2(1, 1)), f.x), f.y); }${mp.risco ? `
vec3 rk1(vec2 p){ vec2 i = floor(p), f = fract(p), m = vec2(0); float a = 9., b = 9., id = 0.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)), h = vec2(th1(i + g), th1(i + g + 41.3)), r = g + .15 + h * .7 - f; float d = dot(r, r); if (d < a) { b = a; a = d; id = h.x; m = r; } else if (d < b) b = d; } return vec3(sqrt(b) - sqrt(a), id, -m.y); }   // borde, tono y luz de cada bloque` : ''}`)
      .replace('#include <map_fragment>', `{
  vec2 q = vTW.xz; float tM1 = tn1(q * .045) * .6 + tn1(q * .17) * .4;
  vec3 a = texture2D(map, q * ${sc.toFixed(3)}).rgb, b = texture2D(map, mat2(.8, -.6, .6, .8) * q * ${(sc * .37).toFixed(3)} + .37).rgb;
  vec3 tx = mix(a, b, .3 + .4 * tM1); tH = dot(tx, vec3(.333));
  diffuseColor.rgb *= tx * ${({ pasto: '1.3', nieve: '1.5', arena: '1.8', musgo: '1.95' })[kind] || '2.05'} * (${kind === 'musgo' ? '.92 + .16' : '.86 + .28'} * tM1);${kind === 'pasto' ? `
  { float tV = tn1(q * .05 + 7.3) * .65 + tn1(q * .16 + 3.1) * .35;   // pasto de varios tonos: seco, verde y musgo
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.18, 1.16, .66), smoothstep(.55, .82, tV) * .6);   /* manchas de sol */
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.66, .84, .74), smoothstep(.44, .18, tV) * .6);
    float tL = dot(diffuseColor.rgb, vec3(.2126, .7152, .0722)); diffuseColor.rgb = mix(vec3(tL), diffuseColor.rgb, .95) * vec3(.98, 1.02, .9); }` : kind === 'arena' ? `
  { float tV = tn1(q * .035 + 7.3) * .65 + tn1(q * .12 + 3.1) * .35;   // arena de varios tonos: ámbar tostado y arena clara
    diffuseColor.rgb *= mix(vec3(.8, .7, .58), vec3(.98, .95, .9), smoothstep(.25, .7, tV)); }` : kind === 'ceniza' ? `
  { float tV = tn1(q * .045 + 7.3) * .65 + tn1(q * .15 + 3.1) * .35;   // de basalto oscuro a ceniza gris clara
    diffuseColor.rgb *= mix(vec3(.66, .62, .62), vec3(1.2, 1.2, 1.24), smoothstep(.28, .74, tV)); }` : kind === 'hielo' ? `
  { float n1 = tn1(q * .055 + 3.7) * .62 + tn1(q * .19 + 9.1) * .28 + tn1(q * .9) * .1; tAs = smoothstep(.5, .6, n1);   // bancos de ceniza posada sobre el hielo, con ondas de viento y borde de escarcha
    float bo = smoothstep(.44, .5, n1) * (1. - smoothstep(.5, .57, n1)), on = sin(q.x * 1.5 + q.y * .7 + tn1(q * .3) * 7.);
    vec3 hi = diffuseColor.rgb * mix(vec3(.17, .32, .4), vec3(.44, .56, .6), smoothstep(.12, .46, n1)), as = vec3(.3, .283, .29) * (.9 + .09 * on + .32 * (tn1(q * .4) - .5)) * (.8 + .4 * tH);
    diffuseColor.rgb = mix(hi, as, tAs); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.42, .54, .57), bo * .5); tH = mix(tH, .5 + on * .05, tAs); }` : ''}
  if (vCam > .001) { // camino: su propia textura, borde irregular y suave
    vec3 tc = texture2D(tCam, q * .16).rgb; float tv = vCam + (tn1(q * .35) - .5) * .45 + (tn1(q * 1.3) - .5) * .14, tw = smoothstep(.5, .58, tv);
    float trim = smoothstep(.42, .5, tv) * (1. - smoothstep(.58, .7, tv));   /* borde definido: filo un poco más oscuro, como tierra pisada junto al pasto */
    diffuseColor.rgb = mix(diffuseColor.rgb, tc * uVia, tw) * (1. - trim * .22); tH = mix(tH, .5 + (dot(tc, vec3(.333)) - .5) * .3, tw); }   // relieve muy suave en el camino: sin puntitos negros${mp.risco ? `
  { float rS = smoothstep(.16, .42, 1. - vTN + (tn1(q * 1.7) - .5) * .14);   // acantilado: roca en capas, con grietas y más azul hacia abajo
    if (rS > .001) { vec3 gn = abs(normalize(cross(dFdx(vTW), dFdy(vTW)))); float wz = smoothstep(.35, .65, gn.x / (gn.x + gn.z + 1e-4)), y = vTW.y + (tn1(q * .22) - .5) * 1.4;   // bloques de roca tallada, proyectados por el lado que mira la pared
      vec3 g1 = mix(rk1(vec2(vTW.x * .3, y * .46)), rk1(vec2(vTW.z * .3 + 9., y * .46)), wz), g2 = mix(rk1(vec2(vTW.x * .95 + 3., y * 1.35)), rk1(vec2(vTW.z * .95 + 7., y * 1.35)), wz);
      float c = .5 + (g1.y - .5) * .62 + (g2.y - .5) * .22 + g1.z * .3; vec3 rk = uRisco * (.46 + c * .8) * mix(.5, 1., smoothstep(.0, .13, g1.x)) * mix(.82, 1., smoothstep(.0, .12, g2.x));
      rk = mix(rk, uRisco * vec3(.5, .66, .36), smoothstep(.55, .8, tn1(vec2(vTW.x + vTW.z, y * .7) * .5)) * smoothstep(-9., -1., vTW.y) * .55);   // musgo que cuelga cerca del borde
      rk = mix(rk, uRisco * vec3(.72, .86, 1.12), smoothstep(-6., -21., vTW.y) * .7); rk *= mix(.74, 1., smoothstep(.0, -1.4, vTW.y));
      diffuseColor.rgb = mix(diffuseColor.rgb, rk, rS); tH = mix(tH, c, rS); } }` : ''}
}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + (.5 - tH) * .5, .35, 1.);' + (kind === 'hielo' ? '\nroughnessFactor = mix(.34, .95, max(tAs, smoothstep(.4, .6, vCam)));' : ''))
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ vec3 dqX = dFdx(-vViewPosition), dqY = dFdy(-vViewPosition); float dhX = dFdx(tH), dhY = dFdy(tH);
  vec3 tR1 = cross(dqY, normal), tR2 = cross(normal, dqX); float tDt = dot(dqX, tR1);
  normal = normalize(abs(tDt) * normal - sign(tDt) * (dhX * tR1 + dhY * tR2) * ${bump.toFixed(2)} * clamp(1.6 - length(vViewPosition) * .02, .25, 1.)); }`);
  };
  m.customProgramCacheKey = () => 'terreno_' + kind + (mp.risco ? 'r' : ''); if (m.extensions) m.extensions.derivatives = true; m.userData.done = 1;
  return m;
}

// =====================================================================================================
// PASTO de verdad: cientos de miles de matas instanciadas por trozos (se descartan fuera de cámara),
// se mecen con el viento, se apartan al paso del jugador y se encogen suave a lo lejos.
// =====================================================================================================
// runa pintada en el suelo: la malla copia el relieve y la que gira es la textura, así ninguna loma la corta
function runaSuelo(tam, color, op, x, z, H, vel) {
  const n = Math.max(10, Math.round(tam * 1.6)), g = new T.PlaneGeometry(tam, tam, n, n).rotateX(-Math.PI / 2), p = g.attributes.position, y0 = H(x, z); for (let i = 0; i < p.count; i++) p.setY(i, H(x + p.getX(i), z + p.getZ(i)) - y0 + .1);
  const giro = { value: 0 }, m = new T.MeshBasicMaterial({ map: RUNE, color, transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }); m.userData.done = 1;
  m.onBeforeCompile = s => { s.uniforms.uGiro = giro; s.vertexShader = 'uniform float uGiro;\n' + s.vertexShader.replace('#include <uv_vertex>', 'vec2 gq = uv - .5; float gc = cos(uGiro), gs = sin(uGiro); vUv = vec2(gc * gq.x - gs * gq.y, gs * gq.x + gc * gq.y) + .5;');
    s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.a *= step(length(vUv - .5), .499);') }; m.customProgramCacheKey = () => 'runaSuelo';
  const r = new T.Mesh(g, m); r.position.set(x, y0, z); r.renderOrder = 1; ticks.push(t => giro.value = t * vel); return r;
}
const PASTO_U = { uP: { value: new T.Vector3() }, uR: { value: 46 } };
const PASTO_CFG = { pradera: { d: 9, h: [.3, .42] }, lumen: { d: 9, h: [.24, .34] }, bosque: { d: 7, h: [.3, .46] }, pantano: { d: 2.8, h: [.55, .95] }, dunas: { d: .22, h: [.35, .6], c: ['#a08850', '#d4b674'] }, ceniza: { d: .35, h: [.3, .55], c: ['#4a443e', '#6e6458'] }, marisma: { d: 2.6, h: [.5, .9], c: ['#36584e', '#5a7458'] } };
let PASTO_GEO = null, FLORES_GEO = null, FLORES_MAT = null;
const FLORES = { pradera: .05, lumen: .035, bosque: .02 };   // probabilidad de flor por mata
// flor: tallo fino y corola de 5 pétalos (abierta hacia arriba, un poco inclinada); el color sale de la instancia
function floresGeo() {
  if (FLORES_GEO) return FLORES_GEO;
  const P = [], C = [], N = [], I = []; const h = .32, R = .07;
  P.push(-.006, 0, 0, .006, 0, 0, -.004, h, 0, .004, h, 0); for (let i = 0; i < 4; i++) { C.push(.25, .4, .18); N.push(0, 0, 1) } I.push(0, 1, 2, 1, 3, 2);
  const c0 = P.length / 3; P.push(0, h + .01, 0); C.push(1.4, 1.2, .5); N.push(0, 1, 0);   // centro amarillo
  for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283, r = k % 2 ? R * .45 : R; P.push(Math.cos(a) * r, h + (k % 2 ? 0 : .012), Math.sin(a) * r); C.push(1, 1, 1); N.push(0, 1, 0) }
  for (let k = 0; k < 10; k++) I.push(c0, c0 + 1 + k, c0 + 1 + (k + 1) % 10);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setIndex(I);
  return FLORES_GEO = g;
}
function floresMat(pm) {
  if (FLORES_MAT) return FLORES_MAT;
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .8, metalness: 0, side: T.DoubleSide });
  m.onBeforeCompile = s => { s.uniforms.uWind = KIT.WIND; s.uniforms.uP = PASTO_U.uP; s.uniforms.uR = PASTO_U.uR;
    s.vertexShader = 'uniform float uWind; uniform vec3 uP; uniform float uR;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
{ vec3 o = instanceMatrix[3].xyz; float k = 1. - smoothstep(uR * .45, uR * .7, distance(o.xz, uP.xz)); float hy = transformed.y; transformed *= k;
  float ph = uWind * 1.9 + o.x * .23 + o.z * .19; transformed.xz += vec2(sin(ph), cos(ph * .8)) * .05 * hy * hy * 8. * k; }`) };
  m.customProgramCacheKey = () => 'flores'; m.userData.done = 1; return FLORES_MAT = m;
}
function pastoGeo() {
  if (PASTO_GEO) return PASTO_GEO;
  const P = [], C = [], N = [], I = [], B = GFX.movil ? 7 : 11; let sd = 3;   /* 2026-12-16: alfombra pareja de briznas cortas del color del suelo, sin mechones */ const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let b = 0; b < B; b++) {
    const a = rnd() * 6.283, r = .12 + rnd() * .75, x0 = Math.cos(a) * r, z0 = Math.sin(a) * r, h = .6 + rnd() * .55, w = (.085 + rnd() * .05) * (GFX.movil ? 1 : .62), fa = rnd() * 6.283, lean = (.15 + rnd() * .35) * (GFX.movil ? 1 : 1.5);
    const dx = Math.cos(fa), dz = Math.sin(fa), px = -dz, pz = dx, base = P.length / 3, segs = GFX.movil ? 2 : 3;
    for (let k = 0; k <= segs; k++) { const t = k / segs, y = h * t, off = lean * t * t * h, ww = w * (1 - t * .92);
      const cx = x0 + dx * off, cz = z0 + dz * off;
      P.push(cx - px * ww, y, cz - pz * ww, cx + px * ww, y, cz + pz * ww);
      const v = .5 + .72 * t, y2 = v; /* base oscura: la mata nace del suelo */ C.push(v * (.94 + t * .2), y2 * (1 + t * .04), v * (1 - t * .25), v * (.94 + t * .2), y2 * (1 + t * .04), v * (1 - t * .25));   /* punta verde clara, no paja */ N.push(0, 1, 0, 0, 1, 0) }
    for (let k = 0; k < segs; k++) { const i = base + k * 2; I.push(i, i + 1, i + 2, i + 1, i + 3, i + 2) }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setIndex(I);
  return PASTO_GEO = g;
}
// cuántas matas de un trozo se dibujan según lo cerca que esté su punto más próximo (misma curva que el shader)
function PASTO_RALO(d) { const R1 = PASTO_U.uR.value * .85, t = Math.max(0, Math.min(1, (d - 13) / (R1 - 13))); return Math.min(1, 1.1 * (1 - .68 * t * t * (3 - 2 * t))) }
function PASTO(grp, id, mp, H, libre) {
  const cf = PASTO_CFG[id]; if (!cf || !GFX.alta) return;
  const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .95, metalness: 0, side: T.DoubleSide, color: mp.yerba ? new T.Color(...mp.yerba).multiplyScalar(.6) : new T.Color(.47, .52, .27) }); // briznas del mismo verde que el suelo: se funden como en RO NW
  mat.onBeforeCompile = s => { s.uniforms.uWind = KIT.WIND; s.uniforms.uP = PASTO_U.uP; s.uniforms.uR = PASTO_U.uR;
    s.vertexShader = 'uniform float uWind; uniform vec3 uP; uniform float uR; attribute float aF;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
{ vec3 o = instanceMatrix[3].xyz; float d = distance(o.xz, uP.xz); float k = 1. - smoothstep(uR * .62, uR, d);
  k *= smoothstep(aF, aF + .1, 1.1 * mix(1., .32, smoothstep(13., uR * .85, d)));   /* lejos hay menos matas: se encogen de a poco (PASTO_RALO usa la misma curva) */
  float hy = transformed.y; transformed *= k;
  float ph = uWind * 1.9 + o.x * .23 + o.z * .19; float sw = (sin(ph) * .6 + sin(ph * 2.3 + o.x) * .25) * .16 * hy * hy;
  vec2 aw = o.xz - uP.xz; float ad = length(aw); vec2 push = ad < 1.6 ? normalize(aw + 1e-4) * (1.6 - ad) * .55 * hy : vec2(0.);
  transformed.xz += (vec2(sw, sw * .6) + push) * k; transformed.y -= length(push) * .35 * k; }`);
    s.vertexShader = 'varying vec2 vGO;\n' + s.vertexShader.replace('#include <begin_vertex>', 'vGO = (instanceMatrix * vec4(position, 1.)).xz;\n#include <begin_vertex>');
    /* mismos tonos de suelo que TERRENO (sol, musgo) para que las briznas se fundan con él */
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec2 vGO;
float th1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float tn1(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(th1(i), th1(i + vec2(1, 0)), f.x), mix(th1(i + vec2(0, 1)), th1(i + vec2(1, 1)), f.x), f.y); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
{ vec2 q = vGO; float tM1 = tn1(q * .045) * .6 + tn1(q * .17) * .4; diffuseColor.rgb *= .86 + .28 * tM1;
  float tV = tn1(q * .05 + 7.3) * .65 + tn1(q * .16 + 3.1) * .35;
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.18, 1.16, .66), smoothstep(.55, .82, tV) * .6);
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.66, .84, .74), smoothstep(.44, .18, tV) * .6); }`)
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n  normal = normalize(vNormal);');
  };
  mat.customProgramCacheKey = () => 'pasto3'; mat.userData.done = 1;
  const c0 = new T.Color(cf.c ? cf.c[0] : mp.suelo[0]).convertSRGBToLinear(), c1 = new T.Color(cf.c ? cf.c[1] : mp.suelo[1]).convertSRGBToLinear().multiplyScalar(1.05), tc = new T.Color(), M4 = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), V = new T.Vector3(), SC = new T.Vector3();
  let sd = (mp.seed || 1) * 977; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const CH = 16, geo0 = pastoGeo(), W = mp.w, Hh = mp.h, dens = cf.d * (GFX.movil ? .7 : 1.3);   /* celular: igual que antes; PC: el doble */   // PC: pasto más tupido
  const nz = (x, z) => Math.sin(x * .09 + mp.seed) * Math.cos(z * .083 - mp.seed) * .5 + Math.sin(x * .021 - z * .027) * .5;
  const FA = mp.tipo === 'campo' ? CH : 0;   // una celda más por fuera: el pasto sube por la falda y no se corta en línea recta
  for (let cz = -Hh / 2 - FA; cz < Hh / 2 + FA; cz += CH) for (let cx = -W / 2 - FA; cx < W / 2 + FA; cx += CH) {
    const list = [], flo = []; const n = Math.round(CH * CH * dens);
    for (let i = 0; i < n; i++) { const x = cx + rnd() * CH, z = cz + rnd() * CH, p = .94;   /* menos calvas */ if (rnd() > p || !libre(x, z)) continue;
      const alto = rnd() < .035 + .1 * Math.max(0, nz(x * 2.3, z * 2.3) - .25), s = (cf.h[0] + rnd() * (cf.h[1] - cf.h[0])) * (alto ? 1.9 : 1);   /* matas altas sueltas: rompen la alfombra */ const y = H(x, z) - .02;
      Q.setFromEuler(E.set((rnd() - .5) * .25, rnd() * 6.283, (rnd() - .5) * .25)); M4.compose(V.set(x, y, z), Q, SC.set(s * (.8 + rnd() * .5), s, s * (.8 + rnd() * .5)));
      tc.copy(c0).lerp(c1, .35 + rnd() * .5).multiplyScalar(.88 + rnd() * .26); list.push([M4.clone(), tc.clone(), y]);
      if (FLORES[id] && rnd() < FLORES[id] && nz(x * 3.1, z * 3.1) > .1) flo.push([x + rnd() * .3, y, z + rnd() * .3, rnd()]) }
    if (!list.length) continue;
    const geo = new T.BufferGeometry(); for (const k in geo0.attributes) geo.setAttribute(k, geo0.attributes[k]); geo.setIndex(geo0.index);
    const ay = list.reduce((a, l) => a + l[2], 0) / list.length; geo.boundingSphere = new T.Sphere(new T.Vector3(cx + CH / 2, ay, cz + CH / 2), CH * .75 + 2); geo.boundingBox = new T.Box3(new T.Vector3(cx, ay - 4, cz), new T.Vector3(cx + CH, ay + 4, cz + CH));
    const im = new T.InstancedMesh(geo, mat, list.length); list.forEach((l, i) => { im.setMatrixAt(i, l[0]); im.setColorAt(i, l[1]) });
    im.receiveShadow = true; im.castShadow = false; im.userData.cc = [cx + CH / 2, cz + CH / 2]; im.userData.far = -1; im.userData.N = list.length; { const aF = new Float32Array(list.length); for (let i = 0; i < aF.length; i++) aF[i] = i / aF.length; geo.setAttribute('aF', new T.InstancedBufferAttribute(aF, 1)) } im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; grp.add(im);
    if (flo.length) { // flores silvestres en manchones: blancas, amarillas, lilas y alguna roja
      const fg = new T.BufferGeometry(), f0 = floresGeo(); for (const k in f0.attributes) fg.setAttribute(k, f0.attributes[k]); fg.setIndex(f0.index); fg.boundingSphere = geo.boundingSphere; fg.boundingBox = geo.boundingBox;
      const fm = new T.InstancedMesh(fg, floresMat(mat), flo.length), PAL = ['#f4f1e6', '#f4f1e6', '#f2d35a', '#b89ae0', '#e8a0c0', '#d8503c'];
      flo.forEach(([x, y, z, r], i) => { Q.setFromEuler(E.set(0, r * 6.283, 0)); const s = .7 + r * .6; M4.compose(V.set(x, y, z), Q, SC.set(s, s, s)); fm.setMatrixAt(i, M4); fm.setColorAt(i, tc.set(PAL[(r * 997 | 0) % PAL.length]).convertSRGBToLinear()) });
      fm.receiveShadow = true; fm.userData.cc = im.userData.cc; fm.userData.far = -1; grp.add(fm) }
  }
}

// =====================================================================================================
// GRADO de color cinematográfico (último paso): profundidad de campo inclinada (lo lejano se desenfoca),
// nitidez en el centro, saturación y contraste suaves, sombras frías / luces cálidas, viñeta y grano fino.
// =====================================================================================================
const GRADE_SHADER = {
  uniforms: { tDiffuse: { value: null }, uRes: { value: new T.Vector2(1, 1) }, uT: { value: 0 }, uSh: { value: .32 }, uAA: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 uRes; uniform float uT, uSh, uAA; varying vec2 vUv;
vec3 tap(vec2 o){ return texture2D(tDiffuse, vUv + o / uRes).rgb; }
void main(){
  vec3 c = texture2D(tDiffuse, vUv).rgb;
  { vec3 e = tap(vec2(1., 0.)), o = tap(vec2(-1., 0.)), u = tap(vec2(0., 1.)), d = tap(vec2(0., -1.)), K = vec3(.3, .59, .11), n = (e + o + u + d) * .25;
    float k = 0.; if (uAA > .5) { // bordes suaves de celular: se mezcla a lo largo del borde, sólo donde hay un escalón
      float E = dot(e, K), O = dot(o, K), U = dot(u, K), D = dot(d, K), M = dot(c, K), mx = max(M, max(max(E, O), max(U, D))), mn = min(M, min(min(E, O), min(U, D)));
      k = smoothstep(.06, .2, (mx - mn) / (mx + .12)); vec2 t = vec2(U - D, O - E); float l1 = length(t); t = l1 > 1e-4 ? t / l1 : vec2(0.);
      vec3 a = (tap(t * .75) + tap(-t * .75)) * .5, b = (tap(t * 1.9) + tap(-t * 1.9)) * .25 + a * .5; float B = dot(b, K); k *= uAA; c = mix(c, B < mn || B > mx ? a : b, k); }
    c += (c - n) * uSh * (1. - k); }   // nitidez en toda la imagen (sin desenfoque de bordes)
  float l = dot(c, vec3(.2126, .7152, .0722));
  c = mix(vec3(l), c, 1.17);   // color vivo y limpio (actual), no lavado
  c = mix(c, .8 + (c - .8) * .4, step(.8, c));
  c += vec3(-.035, -.006, .04) * (1. - smoothstep(0., .5, l));
  c *= mix(vec3(1.), vec3(1.05, 1.01, .93), smoothstep(.42, 1., l));
  c = mix(c, c * c * (3. - 2. * c), .36);
  vec2 v = vUv - .5; v.x *= uRes.x / uRes.y; c *= 1. - smoothstep(.55, 1.2, length(v)) * .2;
  c += (fract(sin(dot(vUv * uRes + fract(uT) * 91.7, vec2(12.9898, 78.233))) * 43758.5453) - .5) * .006;
  gl_FragColor = vec4(clamp(c, 0., 1.), 1.);
}`
};

// =====================================================================================================
// TEXTURAS CON RELIEVE REAL (2026-12-09): el usuario comparó con RO New World y dijo que «sigue pareciendo de hace 20 años».
// Antes: piedra con manchas de relieve de medio metro (se veía como camuflaje sucio) y adoquines dibujados planos.
// Ahora se generan una vez, al cargar: alturas → mapa de normales (con mipmaps, no titila), en coordenadas de mundo.
//  · adoquinTex(col): adoquines de verdad (Voronoi), cada piedra con su domo, tono y desgaste; juntas con tierra y musgo.
//  · granoPiedra(): grano de piedra tallada (poros, golpes de cincel, vetas) para muros, casas y torres (material k_vc).
// =====================================================================================================
const RELIEVE = (() => {
  const cache = {};
  // ruido de valor periódico (se repite sin costura cada P celdas)
  function ruido(P, seed) { const v = new Float32Array(P * P); let sd = seed; for (let i = 0; i < v.length; i++) v[i] = (sd = (sd * 16807) % 2147483647) / 2147483647;
    return (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
      const a = ((xi % P) + P) % P, b = ((yi % P) + P) % P, a1 = (a + 1) % P, b1 = (b + 1) % P;
      return (v[b * P + a] * (1 - ux) + v[b * P + a1] * ux) * (1 - uy) + (v[b1 * P + a] * (1 - ux) + v[b1 * P + a1] * ux) * uy } }
  function fbm(S, oct, base, seed) { const ns = []; for (let o = 0; o < oct; o++) ns.push(ruido(base << o, seed + o * 97));
    return (x, y) => { let s = 0, a = .5, n = 0; for (let o = 0; o < oct; o++) { const f = (base << o) / S; s += a * ns[o](x * f, y * f); n += a; a *= .5 } return s / n } }
  // alturas → normales (RGB) con alto en A; repetible sin costura
  function normales(S, H, k) { const d = new Uint8Array(S * S * 4);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const xl = (x + S - 1) % S, xr = (x + 1) % S, yu = (y + S - 1) % S, yd = (y + 1) % S;
      const dx = (H[y * S + xr] - H[y * S + xl]) * k, dy = (H[yd * S + x] - H[yu * S + x]) * k, il = 1 / Math.sqrt(dx * dx + dy * dy + 1), i = (y * S + x) * 4;
      d[i] = (-dx * il * .5 + .5) * 255; d[i + 1] = (-dy * il * .5 + .5) * 255; /* fila 0 = v 0 (DataTexture sin volteo) */ d[i + 2] = (il * .5 + .5) * 255; d[i + 3] = Math.max(0, Math.min(255, H[y * S + x] * 255)) }
    const t = new T.DataTexture(d, S, S, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter;
    t.anisotropy = 8; t.needsUpdate = true; return t }
  // una sola textura (gris cálido neutro); el color de cada calle lo pone el material
  function adoquin() {
    if (cache.a) return cache.a;
    const S = 1024, N = 9, cel = S / N;   // 9×9 losas por textura (4 m → ~45 cm): suelo limpio estilo RO New World (2026-12-15)
    let sd = 1234; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const NN = N * N, px = new Float32Array(NN), py = new Float32Array(NN), kr = new Float32Array(NN), kg = new Float32Array(NN), kb = new Float32Array(NN);
    const tonos = [[1.04, 1.0, .95], [.95, .93, .9], [1.0, 1.0, 1.0], [1.06, 1.02, .92], [.9, .9, .9]];
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i; px[k] = (i + .18 + rnd() * .64) * cel; py[k] = (j + .18 + rnd() * .64) * cel;
      const t = tonos[(rnd() * 5) | 0], l = .95 + rnd() * .08, mus = 1; kr[k] = t[0] * l * mus; kg[k] = t[1] * l; kb[k] = t[2] * l * mus }
    // ruidos precalculados en rejilla (mucho más rápido que llamar fbm por píxel)
    const gr = fbm(S, 5, 16, 7), fino = fbm(S, 3, 64, 31), G0 = new Float32Array(S * S), F0 = new Float32Array(S * S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { G0[y * S + x] = gr(x, y); F0[y * S + x] = fino(x, y) }
    const H = new Float32Array(S * S), A = new Uint8ClampedArray(S * S * 4);
    for (let y = 0; y < S; y++) { const cj = (y / cel) | 0;
      for (let x = 0; x < S; x++) {
        const ci = (x / cel) | 0; let d1 = 1e9, d2 = 1e9, k1 = 0;
        for (let oj = -1; oj <= 1; oj++) { const jj = (cj + oj + N) % N, sy = (cj + oj - jj) * cel;
          for (let oi = -1; oi <= 1; oi++) { const ii = (ci + oi + N) % N, k = jj * N + ii, dx = x - px[k] - (ci + oi - ii) * cel, dy = y - py[k] - sy, dd = dx * dx + dy * dy;
            if (dd < d1) { d2 = d1; d1 = dd; k1 = k } else if (dd < d2) d2 = dd } }
        const p = y * S + x, g0 = G0[p], f0 = F0[p]; d1 = Math.sqrt(d1); d2 = Math.sqrt(d2);
        const e = (d2 - d1) / cel + (g0 - .5) * .09, piedra = Math.min(1, Math.max(0, (e - .05) / .14));
        const domo = Math.pow(piedra, .55) * (1 - (d1 / cel) * (d1 / cel) * .25);
        H[p] = domo * (.78 + f0 * .22) + (1 - piedra) * g0 * .12;
        let v = .92 + (f0 - .5) * .06 + (domo - .5) * .06; if (piedra > .95 && f0 > .66) v *= 1.08;
        let r = kr[k1] * v * .66, gg = kg[k1] * v * .62, bb = kb[k1] * v * .56;           // piedra arenisca clara
        const jm = Math.min(.5, (1 - piedra) * .9);                                        // juntas claras y suaves (sin tierra oscura)
        r += (.5 - r) * jm; gg += (.47 - gg) * jm; bb += (.42 - bb) * jm;
        const i = p * 4; A[i] = r * 255; A[i + 1] = gg * 255; A[i + 2] = bb * 255; A[i + 3] = 255 } }
    const cv = document.createElement('canvas'); cv.width = cv.height = S; cv.getContext('2d').putImageData(new ImageData(A, S, S), 0, 0);
    const map = new T.CanvasTexture(cv); map.wrapS = map.wrapT = T.RepeatWrapping; map.anisotropy = 8; map.encoding = T.sRGBEncoding; map.flipY = false;   // igual que el mapa de normales
    return cache.a = { map, normalMap: normales(S, H, 9) };
  }
  function grano() {
    if (cache.g) return cache.g;
    const S = 512, H = new Float32Array(S * S), g1 = fbm(S, 6, 8, 3), g2 = fbm(S, 3, 96, 51);
    let sd = 77; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) H[y * S + x] = g1(x, y) * .6 + g2(x, y) * .4;
    // poros y golpes de cincel
    for (let n = 0; n < 900; n++) { const cx = rnd() * S, cy = rnd() * S, r = 1.5 + rnd() * rnd() * 7, p = .25 + rnd() * .3;
      for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = Math.sqrt(x * x + y * y) / r; if (d > 1) continue; const ix = ((cx + x | 0) % S + S) % S, iy = ((cy + y | 0) % S + S) % S; H[iy * S + ix] -= p * (1 - d * d) } }
    for (let n = 0; n < 220; n++) { let x = rnd() * S, y = rnd() * S; const a = (rnd() < .5 ? 0 : Math.PI / 2) + (rnd() - .5) * .5, L = 6 + rnd() * 18;   // trazos de cincel
      for (let t = 0; t < L; t++) { const ix = ((x + Math.cos(a) * t | 0) % S + S) % S, iy = ((y + Math.sin(a) * t | 0) % S + S) % S; H[iy * S + ix] -= .12; H[iy * S + (ix + 1) % S] -= .06 } }
    return cache.g = normales(S, H, 5.5);
  }
  return { adoquin, grano };
})();

// Copas y arbustos: la bola lisa se rompe en racimos de hojas (claros y huecos oscuros) con la misma textura de grano. Barato: tres lecturas.
function COPA(m) {
  if (!m || m.userData.cp) return m; m.userData.cp = 1; const U = { tGrano: { value: RELIEVE.grano() } }, prev = m.onBeforeCompile, pk = m.customProgramCacheKey;
  m.onBeforeCompile = (sh, r) => { prev && prev.call(m, sh, r); if (!/vViewPosition/.test(sh.fragmentShader)) return; Object.assign(sh.uniforms, U);
    sh.vertexShader = 'varying vec3 vCO; varying vec3 vCN;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvCO = position; vCN = normal;');
    sh.fragmentShader = 'varying vec3 vCO; varying vec3 vCN; uniform sampler2D tGrano; float cpH;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
  { vec3 b = pow(abs(normalize(vCN)), vec3(4.)); b /= b.x + b.y + b.z; vec3 q = vCO * .95;
    float h = texture2D(tGrano, q.zy).a * b.x + texture2D(tGrano, q.xz).a * b.y + texture2D(tGrano, q.xy).a * b.z; cpH = smoothstep(.30, .72, h);
    float cl = dot(diffuseColor.rgb, vec3(.21, .72, .07)); diffuseColor.rgb *= mix(2.5, 1., smoothstep(.03, .2, cl));   /* los verdes muy oscuros no caen a negro */
    diffuseColor.rgb *= mix(vec3(.46, .54, .50), vec3(1.42, 1.30, .92), cpH) * mix(.7, 1.12, smoothstep(-.7, .8, normalize(vCN).y)); }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
  { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float dt = dot(sx, r1); vec2 gh = clamp(vec2(dFdx(cpH), dFdy(cpH)), -.4, .4) * .16 * clamp(1.5 - length(vViewPosition) * .03, 0., 1.); vec3 n2 = abs(dt) * normal - sign(dt) * (gh.x * r1 + gh.y * r2); if (dot(n2, n2) > 0.) normal = normalize(n2); }`) };
  m.customProgramCacheKey = () => (pk ? pk.call(m) : '') + '|cp2'; if (m.extensions) m.extensions.derivatives = true; m.needsUpdate = true; return m;
}

// Grano de piedra en coordenadas de mundo (triplanar) para las piezas de Blender (k_vc). En la madera (color saturado) se suaviza.
function PIEDRA(m) {
  if (!m || m.userData.pd) return m; m.userData.pd = 1;
  const U = { tGrano: { value: RELIEVE.grano() } };
  const prev = m.onBeforeCompile, pk = m.customProgramCacheKey;
  m.onBeforeCompile = (sh, r) => {
    prev && prev.call(m, sh, r); Object.assign(sh.uniforms, U);
    sh.vertexShader = 'varying vec3 vPW;\n' + sh.vertexShader.replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
      { vec4 pw = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          pw = instanceMatrix * pw;
        #endif
        vPW = (modelMatrix * pw).xyz; }`);
    let f = sh.fragmentShader; if (!/vViewPosition/.test(f)) return;
    f = 'varying vec3 vPW; uniform sampler2D tGrano; vec3 pgP; float pgH; float pgK;\n' + f;
    f = f.replace('#include <color_fragment>', `#include <color_fragment>
  {
    #ifdef FLAT_SHADED
      vec3 nV = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition)));
    #else
      vec3 nV = normalize(vNormal);
    #endif
    vec3 nW = normalize((vec4(nV, 0.) * viewMatrix).xyz); vec3 bw = pow(abs(nW), vec3(5.)); bw /= dot(bw, vec3(1.));
    vec4 tX = texture2D(tGrano, vPW.zy * .6), tY = texture2D(tGrano, vPW.xz * .6), tZ = texture2D(tGrano, vPW.xy * .6);
    pgP = (vec3(0., tX.g, tX.r) - vec3(0., .5, .5)) * bw.x + (vec3(tY.r, 0., tY.g) - vec3(.5, 0., .5)) * bw.y + (vec3(tZ.r, tZ.g, 0.) - vec3(.5, .5, 0.)) * bw.z;
    pgH = tX.a * bw.x + tY.a * bw.y + tZ.a * bw.z;
    #ifdef USE_COLOR
      float mx = max(vColor.r, max(vColor.g, vColor.b)); pgK = 1. - smoothstep(.3, .55, (mx - min(vColor.r, min(vColor.g, vColor.b))) / max(mx, 1e-3)) * .6;
    #else
      pgK = 1.;
    #endif
    diffuseColor.rgb *= mix(1., .72 + .5 * pgH, .55 * pgK);
    /* el paso del tiempo: manchas grandes, humedad que chorrea por los muros y piedra clara con cuerpo en vez de blanco */
    float tA = texture2D(tGrano, vPW.xz * .043 + vPW.y * .021).a, tB = texture2D(tGrano, vec2(vPW.x + vPW.z, vPW.y * .16) * .21).a, mu = 1. - abs(nW.y);
    float ma = mix(tA, tA * .45 + tB * .55, mu); diffuseColor.rgb *= mix(vec3(.66, .62, .60), vec3(1.07, 1.05, 1.0), smoothstep(.22, .78, ma));
    diffuseColor.rgb *= mix(1., .80, smoothstep(.1, -.7, nW.y));
    float lu = dot(diffuseColor.rgb, vec3(.3, .59, .11)); diffuseColor.rgb *= mix(vec3(1.), vec3(.80, .76, .68), smoothstep(.34, .80, lu)); diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(.3, .59, .11))), diffuseColor.rgb, 1.10); }`);
    if (/roughnessFactor/.test(f)) f = f.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = clamp(roughnessFactor * (1.06 - (pgH - .5) * .4), .3, 1.);');
    f = f.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
  { vec3 nW = normalize((vec4(normal, 0.) * viewMatrix).xyz); nW = normalize(nW + pgP * 1.6 * pgK * clamp(1.4 - length(vViewPosition) * .012, .35, 1.));
    normal = normalize((viewMatrix * vec4(nW, 0.)).xyz); }`);
    sh.fragmentShader = f;
  };
  m.customProgramCacheKey = () => (pk ? pk.call(m) : '') + '|pd2';
  if (m.extensions) m.extensions.derivatives = true;
  m.needsUpdate = true; return m;
}

// =====================================================================================================
// TRAJES SIN PLASTILINA: los conjuntos de Blender llegan con colores lisos. Aquí cada material recibe su superficie:
// metal martillado con rayas finas y brillo que varía, cota de malla con anillos, tela con trama y pelusa al contraluz,
// cuero con poro y arrugas. Se calcula sobre la posición del modelo en reposo (no se «desliza» al animarse) y los
// detalles finos se apagan solos a lo lejos para no titilar.
// =====================================================================================================
const TJ_GLSL = `
varying vec3 vOP; varying vec3 vON;
float tjH(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float tjN(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(mix(tjH(i), tjH(i + vec3(1., 0., 0.)), f.x), mix(tjH(i + vec3(0., 1., 0.)), tjH(i + vec3(1., 1., 0.)), f.x), f.y),
             mix(mix(tjH(i + vec3(0., 0., 1.)), tjH(i + vec3(1., 0., 1.)), f.x), mix(tjH(i + vec3(0., 1., 1.)), tjH(i + vec3(1., 1., 1.)), f.x), f.y), f.z); }
float tjPx;
float tjO(vec3 p, float f){ return mix(.5, tjN(p * f), clamp(1.6 - tjPx * f * 1.2, 0., 1.)); }
vec2 tjPl(vec3 p, vec3 n){ vec3 a = abs(n); return a.x > a.y && a.x > a.z ? p.zy : a.z > a.y ? p.xy : p.xz; }
float tjAlt(vec3 p, vec3 n, out float tjC){
  float h = .5; tjC = .5;
#if TJ == 1
  float tjMh = tjO(p, 26.) * .65 + tjO(p, 70.) * .35;
  float tjRa = mix(.5, tjN(vec3(p.x * 380., p.y * 9., p.z * 380.)), clamp(1.6 - tjPx * 380., 0., 1.));
  h = tjMh * .8 + pow(tjRa, 8.) * .45; tjC = tjMh;
#elif TJ == 2
  vec2 q = tjPl(p, n) * 150.; q.x += .5 * mod(floor(q.y), 2.); float d = length(fract(q) - .5);
  float ring = smoothstep(.16, .26, d) * (1. - smoothstep(.36, .48, d));
  float a = clamp(1.6 - tjPx * 150., 0., 1.); h = mix(.5, ring, a); tjC = mix(.6, ring, a);
#elif TJ == 3
  vec2 q = tjPl(p, n) * 620.; float a = clamp(1.6 - tjPx * 620., 0., 1.);
  float w = mix(.5, .5 + .5 * sin(q.x) * sin(q.y), a); float fz = tjO(p, 55.);
  h = w * .5 + fz * .5; tjC = fz * .7 + w * .3;
#elif TJ == 4
  float g = tjO(p, 170.) * .55 + tjO(p, 420.) * .25 + pow(tjO(p, 22.), 2.) * .4;
  h = g; tjC = g;
#endif
  return h; }
`;
const TJ_BUMP = { 1: .0035, 2: .0022, 3: .0009, 4: .0012 };
function detalleTraje(m) {
  if (!m || !m.isMeshStandardMaterial || m.userData.tj) return;
  const n = (m.name || '').toLowerCase();
  const tipo = /malla|cota/.test(n) ? 2 : /tela|capa|seda|lana|tabardo|faja/.test(n) ? 3 : /cuero|piel|correa/.test(n) ? 4 :
    (/metal|oro|plata|acero|hierro|bronce|hoja|filo|mithril/.test(n) || m.metalness > .5) ? 1 : 0;
  if (!tipo) return; m.userData.tj = tipo;
  const prev = m.onBeforeCompile, B = TJ_BUMP[tipo].toFixed(5);
  m.onBeforeCompile = (sh, r) => {
    prev && prev.call(m, sh, r);
    if (/float tjAlt/.test(sh.fragmentShader)) return;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP; varying vec3 vON;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n  vOP = position; vON = normal;');
    sh.fragmentShader = ('#define TJ ' + tipo + '\n') + sh.fragmentShader.replace('#include <common>', '#include <common>\n' + TJ_GLSL)
      .replace('#include <color_fragment>', `#include <color_fragment>
  tjPx = length(fwidth(vOP)); float tjC; float tjh = tjAlt(vOP, vON, tjC);
#if TJ == 1
  diffuseColor.rgb *= mix(.8, 1.08, tjC);
#elif TJ == 2
  diffuseColor.rgb *= mix(.3, 1.15, tjC);
#elif TJ == 3
  diffuseColor.rgb *= mix(.8, 1.07, tjC);
#else
  diffuseColor.rgb *= mix(.74, 1.1, tjC);
#endif`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
#if TJ == 1
  roughnessFactor = clamp(roughnessFactor * mix(.7, 1.45, tjN(vOP * 9.)) + (1. - tjC) * .12, .04, 1.);
#elif TJ == 4
  roughnessFactor = clamp(roughnessFactor * mix(1.15, .8, tjC), .04, 1.);
#endif`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
  { vec3 tjSx = dFdx(-vViewPosition), tjSy = dFdy(-vViewPosition); vec2 tjDh = vec2(dFdx(tjh), dFdy(tjh)) * ${B};
    vec3 tjR1 = cross(tjSy, normal), tjR2 = cross(normal, tjSx); float tjFd = dot(tjSx, tjR1) * faceDirection;
    normal = normalize(abs(tjFd) * normal - sign(tjFd) * (tjDh.x * tjR1 + tjDh.y * tjR2)); }`)
      .replace('#include <tonemapping_fragment>', `
#if TJ == 3
  gl_FragColor.rgb += diffuseColor.rgb * pow(1. - abs(dot(normal, normalize(vViewPosition))), 2.6) * .55;
#endif
#include <tonemapping_fragment>`);
  };
  const pk = m.customProgramCacheKey ? m.customProgramCacheKey.bind(m) : () => '';
  m.customProgramCacheKey = () => pk() + '|tj' + tipo;
  m.needsUpdate = true;
}

// =====================================================================================================
// RENDIMIENTO de personajes: el cuerpo + el conjunto llegan como ~75 mallas con su propio esqueleto cada una
// (75 cálculos de huesos y 75 dibujos por personaje). Aquí se funden las que comparten huesos, material y padre
// en una sola malla: el mismo personaje en ~20 dibujos. Las de gestos (morph) y las ocultas quedan aparte.
// =====================================================================================================
function fundirPiel(root) {
  const grupos = new Map(); root.updateMatrixWorld(true);
  root.traverse(n => {
    if (!n.isSkinnedMesh || !n.visible || Array.isArray(n.material) || n.morphTargetInfluences || !n.geometry.index || !n.parent) return;
    const k = n.parent.uuid + '|' + n.material.uuid + '|' + n.skeleton.bones.map(b => b.id).join(',') + '|' + Object.keys(n.geometry.attributes).sort().join(',');
    (grupos.get(k) || grupos.set(k, []).get(k)).push(n);
  });
  let fundidas = 0;
  for (const lista0 of grupos.values()) {
    const a = lista0[0], lista = lista0.filter(n => n.matrix.equals(a.matrix) && n.bindMatrix.equals(a.bindMatrix) && n.skeleton.boneInverses.every((m, i) => m.equals(a.skeleton.boneInverses[i])));
    if (lista.length < 2) continue;
    const nombres = Object.keys(a.geometry.attributes); let nv = 0, ni = 0; for (const n of lista) { nv += n.geometry.attributes.position.count; ni += n.geometry.index.count }
    const geo = new T.BufferGeometry(), idx = new Uint32Array(ni);
    for (const nm of nombres) {
      const src0 = a.geometry.attributes[nm], isz = src0.itemSize, esIdx = nm === 'skinIndex', arr = esIdx ? new Uint16Array(nv * isz) : new Float32Array(nv * isz); let o = 0;
      for (const n of lista) { const at = n.geometry.attributes[nm], c = at.count, arr0 = at.array;
        const div = !esIdx && at.normalized ? (arr0 instanceof Uint8Array ? 255 : arr0 instanceof Uint16Array ? 65535 : arr0 instanceof Int8Array ? 127 : arr0 instanceof Int16Array ? 32767 : 1) : 1;
        for (let i = 0; i < c; i++) for (let j = 0; j < isz; j++) arr[(o + i) * isz + j] = (j === 0 ? at.getX(i) : j === 1 ? at.getY(i) : j === 2 ? at.getZ(i) : at.getW(i)) / div;
        o += c }
      geo.setAttribute(nm, new T.BufferAttribute(arr, isz));
    }
    let vo = 0, io = 0; for (const n of lista) { const ix = n.geometry.index.array; for (let i = 0; i < ix.length; i++) idx[io + i] = ix[i] + vo; io += ix.length; vo += n.geometry.attributes.position.count }
    geo.setIndex(new T.BufferAttribute(idx, 1)); geo.computeBoundingSphere();
    const m = new T.SkinnedMesh(geo, a.material); m.name = a.name; m.position.copy(a.position); m.quaternion.copy(a.quaternion); m.scale.copy(a.scale);
    m.castShadow = a.castShadow; m.receiveShadow = a.receiveShadow; m.frustumCulled = false; m.renderOrder = a.renderOrder; Object.assign(m.userData, a.userData);
    m.bind(a.skeleton, a.bindMatrix); a.parent.add(m); for (const n of lista) n.parent.remove(n); fundidas += lista.length - 1;
  }
  return fundidas;
}

// RENDIMIENTO del mundo: casas, murallas, puestos y props de kit llegan como cientos de mallas sueltas (Lumen: >2000 dibujos).
// Las estáticas que comparten material se funden por celdas de 64 m: pocas mallas, y lo que queda fuera de cámara se sigue descartando.
// Sólo piezas de kit (geometría compartida, sin animación); sprites, agua, portales y luces quedan como están.
function fundirEstatico(root) {
  // también las piezas hechas a mano de los rincones (cercas, estacas, piedras): eran 280 dibujos sueltos en el bosque. Lo animado se marca userData.mueve
  const suelta = n => { if (n.material.type !== 'MeshStandardMaterial' || n.userData.mueve) return false; for (let q = n; q && q !== root; q = q.parent) { if (q.userData.mueve) return false; if (q.userData.libre) return true } return false };
  const CEL = 64, grupos = new Map(), _p = new T.Vector3(); root.updateMatrixWorld(true);
  const inv = new T.Matrix4().copy(root.matrixWorld).invert();
  root.traverse(n => {
    if (!n.isMesh || n.isInstancedMesh || n.isSkinnedMesh || !(n.geometry.userData.kit || suelta(n)) || Array.isArray(n.material) || n.material.transparent || n.morphTargetInfluences) return;
    for (let q = n; q && q !== root; q = q.parent) if (!q.visible) return;
    n.getWorldPosition(_p); const g = n.geometry;
    const k = n.material.uuid + '|' + n.castShadow + '|' + (n.customDepthMaterial ? n.customDepthMaterial.uuid : '') + '|' + Object.keys(g.attributes).sort().join(',') + '|' + !!g.index + '|' + Math.floor(_p.x / CEL) + ',' + Math.floor(_p.z / CEL);
    (grupos.get(k) || grupos.set(k, []).get(k)).push(n);
  });
  const M = new T.Matrix4(), N3 = new T.Matrix3(), v = new T.Vector3(); let quitadas = 0;
  for (const lista of grupos.values()) {
    if (lista.length < 2) continue; const a = lista[0], nombres = Object.keys(a.geometry.attributes); let nv = 0, ni = 0;
    for (const n of lista) { nv += n.geometry.attributes.position.count; ni += n.geometry.index ? n.geometry.index.count : 0 }
    const out = {}; for (const nm of nombres) out[nm] = new Float32Array(nv * a.geometry.attributes[nm].itemSize);
    const idx = a.geometry.index ? (nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni)) : null; let vo = 0, io = 0;
    for (const n of lista) {
      M.multiplyMatrices(inv, n.matrixWorld); N3.getNormalMatrix(M); const g = n.geometry, c = g.attributes.position.count;
      for (const nm of nombres) { const at = g.attributes[nm], isz = at.itemSize, dst = out[nm];
        for (let i = 0; i < c; i++) {
          if (nm === 'position') { v.fromBufferAttribute(at, i).applyMatrix4(M); dst[(vo + i) * 3] = v.x; dst[(vo + i) * 3 + 1] = v.y; dst[(vo + i) * 3 + 2] = v.z }
          else if (nm === 'normal') { v.fromBufferAttribute(at, i).applyMatrix3(N3).normalize(); dst[(vo + i) * 3] = v.x; dst[(vo + i) * 3 + 1] = v.y; dst[(vo + i) * 3 + 2] = v.z }
          else { const A = at.array, dv = at.normalized ? (A instanceof Uint8Array ? 255 : A instanceof Uint16Array ? 65535 : A instanceof Int8Array ? 127 : A instanceof Int16Array ? 32767 : 1) : 1;
            for (let j = 0; j < isz; j++) dst[(vo + i) * isz + j] = (j === 0 ? at.getX(i) : j === 1 ? at.getY(i) : j === 2 ? at.getZ(i) : at.getW(i)) / dv }
        } }
      if (idx) { const ix = g.index.array; for (let i = 0; i < ix.length; i++) idx[io + i] = ix[i] + vo; io += ix.length }
      vo += c;
    }
    const geo = new T.BufferGeometry(); for (const nm of nombres) { const at = a.geometry.attributes[nm]; geo.setAttribute(nm, new T.BufferAttribute(out[nm], at.itemSize)) }
    if (idx) geo.setIndex(new T.BufferAttribute(idx, 1)); geo.computeBoundingSphere();
    const m = new T.Mesh(geo, a.material); m.castShadow = a.castShadow; m.receiveShadow = a.receiveShadow; if (a.customDepthMaterial) m.customDepthMaterial = a.customDepthMaterial;
    m.userData.fundida = 1; root.add(m); for (const n of lista) { n.parent && n.parent.remove(n) } quitadas += lista.length - 1;
  }
  return quitadas;
}

// Los adornos chicos (flores, piedras, cajas, matas) llegan como un InstancedMesh por especie, pieza y celda: en Lumen eran ~200 dibujos de
// unos pocos triángulos. Los de pocos vértices se hornean por material y celda en una sola malla, con el color de cada copia ya multiplicado.
function fundirInstancias(root) {
  const CEL = 64, MAX = 12000, G_ = new Map(), M = new T.Matrix4(), W = new T.Matrix4(), v = new T.Vector3(), q = new T.Color(); root.updateMatrixWorld(true);
  const inv = new T.Matrix4().copy(root.matrixWorld).invert();
  for (const n of [...root.children]) {
    if (!n.isInstancedMesh || !n.visible || Array.isArray(n.material) || n.material.transparent || n.userData.items || n.userData.N || n.userData.mueve || n.userData.libre || n.userData.far < 0) continue;
    const g = n.geometry, a = g.attributes, nv = a.position.count; if (!g.userData.kit || !n.count || nv * n.count > MAX || Object.keys(a).some(k => a[k].isInstancedBufferAttribute || a[k].isInterleavedBufferAttribute)) continue;
    if (n.instanceColor && !(n.material.vertexColors && a.color)) continue;
    const c = n.userData.cc, far = n.userData.far || 0; let x, z; if (c) [x, z] = c; else { n.getMatrixAt(0, M); v.setFromMatrixPosition(M); x = v.x; z = v.z }
    const k = [n.material.uuid, n.castShadow, n.receiveShadow, n.customDepthMaterial ? n.customDepthMaterial.uuid : '', Object.keys(a).sort().join(), !!g.index, far ? Math.ceil(far / 12) : 0, Math.floor(x / CEL), Math.floor(z / CEL)].join('|');
    (G_.get(k) || G_.set(k, []).get(k)).push(n);
  }
  let quita = 0;
  for (const L of G_.values()) {
    if (L.length < 2) continue; const a0 = L[0], nms = Object.keys(a0.geometry.attributes); let nv = 0, ni = 0;
    for (const n of L) { nv += n.geometry.attributes.position.count * n.count; ni += n.geometry.index ? n.geometry.index.count * n.count : 0 }
    const out = {}; for (const nm of nms) out[nm] = new Float32Array(nv * a0.geometry.attributes[nm].itemSize);
    const idx = a0.geometry.index ? (nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni)) : null, N3 = new T.Matrix3(); let vo = 0, io = 0;
    for (const n of L) { const g = n.geometry, c = g.attributes.position.count, get = [(t, i) => t.getX(i), (t, i) => t.getY(i), (t, i) => t.getZ(i), (t, i) => t.getW(i)];
      W.multiplyMatrices(inv, n.matrixWorld);
      for (let j = 0; j < n.count; j++) { n.getMatrixAt(j, M); M.premultiply(W); N3.getNormalMatrix(M); if (n.instanceColor) q.fromArray(n.instanceColor.array, j * 3); else q.setRGB(1, 1, 1);
        for (const nm of nms) { const t = g.attributes[nm], s = t.itemSize, d = out[nm], A = t.array, dv = t.normalized ? (A instanceof Uint8Array ? 255 : A instanceof Uint16Array ? 65535 : A instanceof Int8Array ? 127 : A instanceof Int16Array ? 32767 : 1) : 1;
          for (let i = 0; i < c; i++) { const o = (vo + i) * s;
            if (nm === 'position') { v.fromBufferAttribute(t, i).applyMatrix4(M); d[o] = v.x; d[o + 1] = v.y; d[o + 2] = v.z }
            else if (nm === 'normal') { v.set(t.getX(i), t.getY(i), t.getZ(i)).applyMatrix3(N3).normalize(); d[o] = v.x; d[o + 1] = v.y; d[o + 2] = v.z }
            else for (let y = 0; y < s; y++) d[o + y] = get[y](t, i) / dv * (nm === 'color' && y < 3 ? (y ? y > 1 ? q.b : q.g : q.r) : 1) } }
        if (idx) { const ix = g.index.array; for (let i = 0; i < ix.length; i++) idx[io + i] = ix[i] + vo; io += ix.length } vo += c } }
    const geo = new T.BufferGeometry(); for (const nm of nms) geo.setAttribute(nm, new T.BufferAttribute(out[nm], a0.geometry.attributes[nm].itemSize)); if (idx) geo.setIndex(new T.BufferAttribute(idx, 1)); geo.computeBoundingSphere();
    const m = new T.Mesh(geo, a0.material); m.castShadow = a0.castShadow; m.receiveShadow = a0.receiveShadow; if (a0.customDepthMaterial) m.customDepthMaterial = a0.customDepthMaterial; m.userData.fundida = 1;
    const fr = Math.max(...L.map(n => n.userData.far || 0)); if (fr) { m.userData.cc = [geo.boundingSphere.center.x, geo.boundingSphere.center.z]; m.userData.far = fr + CEL / 3 }
    root.add(m); for (const n of L) { root.remove(n); n.dispose && n.dispose() } quita += L.length - 1;
  }
  return quita;
}
