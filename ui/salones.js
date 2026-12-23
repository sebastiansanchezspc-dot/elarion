// ui/salones.js — forjar, refinar y encantar en su propio salón (las escenas están en ui/salones3d.js).
// La pieza flota sobre el altar y lo que sale se celebra según su rareza: común = un golpe limpio · raro = haz azul ·
// épico = cristales, cámara lenta y lluvia · legendario = silencio, pilares y alas de luz · oculto = el salón se apaga.
// Los costos, la suerte y el resultado viven en forja.js; el resultado ya está guardado cuando empieza la animación.
const SALON = (() => {
  const F = FORJA, { tex, azarN, add, malla, cilo, plano, polvo, kit, marca, runaMat, FU, TAU2, rnd } = SALAS;
  const nf = n => Math.round(n).toLocaleString('es'), es = s => typeof esc === 'function' ? esc(s) : String(s), quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const COL = ['#e9f1ff', '#4da3ff', '#b06bff', '#ffb02e'], TIT = ['', '', 'Épico', 'Legendario'];
  const SAL = { forja: { n: 'Gran Forja', ico: 'martillo', b: 'Forjar' }, refino: { n: 'Cámara del Temple', ico: 'piedra_temple', b: 'Refinar' }, grimorio: { n: 'Archivo de los Grimorios', ico: 'pergamino', b: 'Encantar' } };
  const st = { on: false, k: 'forja', s: 'arma', t: 0, u: null, i: 0, busy: false, res: null, enc: null, tok: 0, vuelve: false };
  let H = null, E = null, V = 1, reloj = 0, esperas = [], pasos = [];
  const $ = q => H.querySelector(q);

  // ================= escenario =================
  function escenario() {
    if (E) return E; const sc = new T.Scene(); sc.environment = envMap();
    const hemi = new T.HemisphereLight(0xffffff, 0x222222, .7), key = new T.DirectionalLight(0xffffff, 1), rim = new T.DirectionalLight(0xffffff, 1.5), p1 = new T.PointLight(0xffffff, 1, 12, 1.6), p2 = new T.PointLight(0xffffff, 1, 8, 1.6);
    key.position.set(2.5, 5, 5); rim.position.set(-1.5, 3.2, -4); sc.add(hemi, key, rim, p1, p2);
    const item = grp(sc, [0, 2.3, 0]), fxg = grp(sc), halo = new T.Sprite(marca(new T.SpriteMaterial({ map: GLOW, color: 0xffffff, transparent: true, opacity: .4, depthWrite: false, blending: T.AdditiveBlending, fog: false }))); halo.position.z = -.5; item.add(halo);
    // aura a contraluz del color de la pieza y chispas que suben a su alrededor, como en los retratos de clase
    const anilloT = tex(256, 256, g => { const q = g.createRadialGradient(128, 128, 0, 128, 128, 128); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(.42, 'rgba(255,255,255,0)'); q.addColorStop(.6, 'rgba(255,255,255,.85)'); q.addColorStop(.74, 'rgba(255,255,255,.3)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 256) }), aura = new T.Sprite(marca(new T.SpriteMaterial({ map: anilloT, color: 0xffffff, transparent: true, opacity: .5, depthWrite: false, blending: T.AdditiveBlending, fog: false }))); aura.position.z = -1.3; aura.scale.setScalar(5.6); const veloT = tex(256, 256, g => { const q = g.createRadialGradient(128, 128, 0, 128, 128, 128); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.42, 'rgba(255,255,255,.82)'); q.addColorStop(.75, 'rgba(255,255,255,.3)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 256) }), fondoA = new T.Sprite(marca(new T.SpriteMaterial({ map: veloT, color: 0x10162a, transparent: true, opacity: .7, depthWrite: false, fog: false }))); fondoA.position.z = -1.45; fondoA.scale.setScalar(5.2); item.add(fondoA, aura);
    const motas = polvo(item, GFX.movil ? 14 : 28, '#ffffff', .3, 4.2, (d, v) => { if (d.x == null) { d.a = d.s * 6.283; d.r = 1 + Math.random() * .9 } const a = d.a + d.u * .7; v[0] = Math.cos(a) * d.r; v[1] = -1.3 + d.u * 2.8; v[2] = -.55 - Math.abs(Math.sin(a)) * d.r * .4 });   // chispas grandes y pocas, siempre detrás del ítem: nunca grano encima
    // sol de rayos detrás de la pieza
    const rayT = tex(1024, 1024, g => { g.translate(512, 512); const r = azarN(13); for (let i = 0; i < 34; i++) { const a = i / 34 * TAU2 + r() * .1, s = .016 + r() * .05, L = 380 + r() * 130, q = g.createRadialGradient(0, 0, 40, 0, 0, L); q.addColorStop(0, 'rgba(255,255,255,.75)'); q.addColorStop(.5, 'rgba(255,255,255,.28)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, L, a - s, a + s); g.closePath(); g.fill() } });
    const rayos = [0, 1].map(i => malla(item, plano(9), add(rayT, '#ffffff', 0), [0, 0, -1.1 - i * .1]));
    // alas de luz: tres corridas de plumas pintadas
    const alaT = tex(1024, 1024, g => { const pl = (x, y, L, an, a, r) => { g.save(); g.translate(x, y); g.rotate(a); const q = g.createLinearGradient(0, 0, L, 0); q.addColorStop(0, 'rgba(255,255,255,.95)'); q.addColorStop(.65, `rgba(255,${225 - r * 25},${170 - r * 40},.8)`); q.addColorStop(1, `rgba(255,${190 - r * 25},90,0)`); g.fillStyle = q; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(L * .45, -an, L, 0); g.quadraticCurveTo(L * .45, an * .7, 0, 0); g.fill(); g.strokeStyle = 'rgba(255,255,255,.65)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, 0); g.lineTo(L * .86, 0); g.stroke(); g.restore() };
      for (let r = 2; r >= 0; r--) for (let i = 0; i < 13 - r; i++) { const k = i / 12; pl(60 + Math.sin(k * 2.2) * 250, 640 - k * 60 - Math.cos(k * 1.5) * 170, (860 - Math.pow(k, .8) * 470) * (1 - r * .25), 46 - r * 6, -1.12 + k * 1.95, r) } });
    const alas = [-1, 1].map(s => { const p = grp(item, [s * .12, -.15, -.7]); p.userData.m = malla(p, plano(4.4), add(alaT, '#ffcf70', 0), [2.05, .5, 0]); return p });
    return E = { sc, cam: new T.PerspectiveCamera(33, 1, .1, 60), hemi, key, rim, p1, p2, item, fxg, halo, aura, motas, fondoA, auraC: lin('#9fc4ff'), rayos, alas, mod: null, S: {}, sac: 0, flash: 0, flashC: lin('#ffffff'), rayK: 0, rayM: 0, rayC: lin('#ffffff'), zoom: 1, zoomA: 1, ph: 0, alaK: 0, alaV: 0, lenta: 1, oscuro: 0, spin: 1, mx: 0, my: 0, cin: 0, comp: null };
  }
  // resplandor propio (bloom), sólo con gráficos altos y fuera del celular
  function pinta() {
    const simple = () => R.render(E.sc, E.cam), x0 = R.toneMappingExposure; R.toneMappingExposure = E.L.exp; try { pinta2(simple) } finally { R.toneMappingExposure = x0 }
  }
  function pinta2(simple) {
    if (!GFX.alta || GFX.movil || !T.EffectComposer || !T.UnrealBloomPass || E.comp === false) return simple();
    if (!E.comp) try {
      const w = innerWidth, h = innerHeight, rt = R.capabilities.isWebGL2 && T.WebGLMultisampleRenderTarget ? new T.WebGLMultisampleRenderTarget(w, h, { format: T.RGBAFormat, type: T.HalfFloatType }) : undefined; if (rt) rt.samples = 4;
      const c = new T.EffectComposer(R, rt), aj = () => { c.setPixelRatio(R.getPixelRatio()); c.setSize(innerWidth, innerHeight) }; aj(); c.addPass(new T.RenderPass(E.sc, E.cam)); E.bloom = new T.UnrealBloomPass(new T.Vector2(w, h), .4, .5, .82); c.addPass(E.bloom); c.addPass(new T.ShaderPass(T.GammaCorrectionShader)); E.comp = c; E.aj = aj; addEventListener('resize', aj);
    } catch (e) { console.warn('salón', e); E.comp = false; return simple() }
    E.bloom.strength = .3 + Math.min(1, E.flash) * .4; try { E.comp.render() } catch (e) { console.warn('salón', e); E.comp = false; simple() }
  }
  // ---------- soltar memoria: al cerrar no queda nada del salón en la tarjeta gráfica ----------
  function junta(o, s = new Set()) {
    const t = v => { if (v && v.isTexture) s.add(v) };
    if (o) o.traverse(n => { if (n.geometry) s.add(n.geometry); for (const m of [].concat(n.material || [])) if (m) { s.add(m); for (const k in m) t(m[k]); if (m.uniforms) for (const k in m.uniforms) t(m.uniforms[k].value) } });
    return s;
  }
  // lo que también usa el mundo (o lo que sigue en pie del salón) no se toca
  function suelta(o, sigue) {
    const usa = junta(scene); if (sigue) junta(sigue, usa); for (const x of [GLOW, RUNE, envMap()]) usa.add(x);
    o.traverse(n => { if (n.isInstancedMesh && n.dispose) n.dispose() }); for (const x of junta(o)) if (!usa.has(x)) x.dispose(); SALAS.olvida();
  }
  function desmonta() {
    if (!E) return; const X = E; E = null; if (X.mod) sueltaChar(X.mod); suelta(X.sc); X.sc.clear(); for (const k in DIB) { DIB[k].dispose(); delete DIB[k] }
    if (X.comp) { removeEventListener('resize', X.aj); X.comp.renderTarget1.dispose(); X.comp.renderTarget2.dispose(); X.bloom.dispose() }
  }
  function entraA(k) {
    escenario(); if (GFX.movil) for (const q in E.S) if (q !== k) { const g = E.S[q].g; E.sc.remove(g); suelta(g, E.sc); delete E.S[q] }   // en el celular, un salón a la vez
    for (const q in E.S) E.S[q].g.visible = false;
    if (!E.S[k]) { const L = E.S[k] = { g: grp(E.sc), carga: 0 }, keep = ticks; ticks = []; try { SALAS[k](L.g, L) } catch (e) { console.error('salón', k, e) } L.tk = ticks; ticks = keep }
    const L = E.L = E.S[k]; L.g.visible = true; E.sc.background = lin(L.fondo); E.sc.fog = new T.Fog(L.fondo, 8.5, 21); E.sc.fog.color.copy(lin(L.fondo));
    E.hemi.color.copy(lin(L.hemi[0])); E.hemi.groundColor.copy(lin(L.hemi[1])); E.key.color.copy(lin(L.key[0])); E.rim.color.copy(lin(L.rim[0])); for (const p of ['p1', 'p2']) { E[p].color.copy(lin(L[p][0])); E[p].position.set(...L[p][2]); E[p].distance = L[p][3] } E.entra = 0;
  }
  // la pieza: el arma es su modelo de verdad; armadura y joyas, su dibujo grande
  const DIB = {}; const grande = it => { const f = F.icono(it); return /^(ep|oc)\//.test(f) ? 'ui/ico/gr/' + f.slice(3) + '.webp?v=' + window.ICV : null };
  function dibujo(it) { const src = grande(it) || (F.ico(F.icono(it), '#fff').match(/src="([^"]+)"/) || [])[1]; if (!src) return null; if (!DIB[src]) { const ks = Object.keys(DIB); if (ks.length > 10) { DIB[ks[0]].dispose(); delete DIB[ks[0]] } DIB[src] = new T.TextureLoader().load(src); DIB[src].encoding = T.sRGBEncoding; DIB[src].anisotropy = 4 } return DIB[src] }
  function muestra(it) {
    const k = it ? [it.s, it.t, it.x, it.b, it.est, it.ic].join() : ''; if (E.modK === k) return; E.modK = k; if (E.mod) { E.item.remove(E.mod); sueltaChar(E.mod) } E.mod = null; if (!it) return; const g = new T.Group(), w = new T.Group(); g.add(w); g.userData = { nace: 0, tk: [] };
    if (it.s === 'arma' && !grande(it)) { const keep = ticks; ticks = g.userData.tk; try { const P = OC_PARTES[it.b] || OC_PARTES[styleOf(S.cls)]; P.forEach(([f], i) => { const q = grp(w), d = P.length > 1; q.add((it.x ? FORMA_OC : FORMA_ET)[f](it.x || it.t)); if (f === 'escudo') { q.position.set(.3, 0, -.14); q.rotation.y = Math.PI } else if (d) { q.position.x = (i ? .16 : -.16) * (f === 'maza' ? 1.4 : 1); q.rotation.z = (i ? -1 : 1) * (f === 'maza' ? .3 : .42) } }) } catch (e) { console.warn('salón, arma', e); while (w.children.length) w.remove(w.children[0]) } ticks = keep }
    if (w.children.length) { if (w.children.length < 2) w.rotation.z = -.32; w.updateMatrixWorld(true); const b = new T.Box3().setFromObject(w), s = b.getSize(new T.Vector3()), q = 2 / Math.max(s.y, s.x * .9); w.position.copy(b.getCenter(new T.Vector3())).multiplyScalar(-q); w.scale.setScalar(q) }
    else { malla(g, plano(grande(it) ? 2.12 : 1.4), marca(new T.MeshBasicMaterial({ map: dibujo(it), transparent: true, alphaTest: .05, side: T.DoubleSide, toneMapped: false, fog: false }))); g.userData.plano = 1 }
    E.mod = g; E.item.add(g); const ac = it.x && window.OCULTAS && OCULTAS[it.x] ? OCULTAS[it.x].c : it.q >= 2 && typeof RAR !== 'undefined' ? RAR[it.q].c : (F.ETAPAS[it.t] || {}).c || '#9fc4ff'; E.auraC.copy(lin(ac)); E.aura.material.color.copy(E.auraC); E.halo.material.color.copy(E.auraC).lerp(lin('#ffffff'), .45); E.motas.col.copy(E.auraC).lerp(lin('#ffffff'), .35); E.fondoA.material.color.copy(E.auraC).multiplyScalar(.1);
  }

  // ================= reloj y golpes de efecto =================
  const espera = s => new Promise(r => esperas.push({ t: reloj + s, r }));
  const paso = (d, f) => new Promise(r => { const t0 = reloj; pasos.push(() => { const k = Math.min(1, (reloj - t0) / d); f(k); if (k >= 1) { r(); return true } }) });
  const sacude = v => { if (!quieto) E.sac = Math.max(E.sac, v) }, tinte = c => E.halo.material.color.copy(lin(c)), fogonazo = (v, c) => { E.flash = Math.max(E.flash, v); E.flashC = lin(c) };
  const onda = (c, r, d, y = .5) => fxRing(E.fxg, c, { r, d, w: .16, pos: [0, y, 0] }), chispas = (c, n, y, sp) => fxBurst(E.fxg, c, { pos: [0, y, .2], n: GFX.movil ? n >> 1 : n, sp, up: .9, size: .035, d: .8, g: 7 });
  let fade = null; const fadeT = () => fade || (fade = tex(4, 128, (q, w, h) => { const l = q.createLinearGradient(0, 0, 0, h); l.addColorStop(0, 'rgba(255,255,255,0)'); l.addColorStop(1, '#fff'); q.fillStyle = l; q.fillRect(0, 0, w, h) }));
  function pilar(c, a, r, h = 7, d = 2.6) { const g = new T.Group(), A = malla(g, cilo(.15, .2, h, 20, 1), add(fadeT(), c, .8), [0, h / 2, 0]), B = malla(g, cilo(.035, .05, h, 12, 1), add(fadeT(), '#ffffff', 1), [0, h / 2, 0]); g.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); fx(E.fxg, g, d, u => { g.scale.y = Math.max(.01, u < .12 ? EZ.o(u / .12) : 1); A.material.opacity = .8 * (B.material.opacity = 1 - u * u * u) }) }
  function erupcion(c, n, d) { const r = azarN(3 + n); for (let i = 0; i < n; i++) { const g = new T.Group(), a = i / n * TAU2 + r() * .3 + .3, at = Math.max(0, -Math.sin(a)), Q = 2.1 + r() * .8, s = .2 + r() * .12 + at * (.2 + r() * .2), dl = i * .012; if (!kit(g, 'gruta', 'cristal' + (1 + i % 3), 0, 0, r() * 6, { s: 1, cristal: c })) return; g.position.set(Math.cos(a) * Q, 0, Math.sin(a) * Q - .3); fx(E.fxg, g, d, u => { const t = Math.max(0, u - dl); g.scale.setScalar(Math.max(.001, s * (t < .09 ? EZ.b(t / .09) : u > .86 ? 1 - EZ.i((u - .86) / .14) : 1))) }) } }
  function lluvia(c, n, d0) { const p = polvo(E.fxg, n, c, .13, 3.4, (d, v) => { if (d.x == null) { d.x = rnd(-4.5, 4.5); d.z = rnd(-3, 2.6) } v[0] = d.x + Math.sin(d.u * 7 + d.s * 30) * .4; v[1] = 6.2 - d.u * 6; v[2] = d.z }); E.fxg.remove(p.o); fx(E.fxg, p.o, d0, (u, o, dt) => { p.k = u > .75 ? (1 - u) * 4 : 1; p.tick(dt || 0) }) }
  function destello(q, c) { const d = document.createElement('i'); d.className = 'sl-flash f' + q; d.style.setProperty('--c', c); H.appendChild(d); setTimeout(() => d.remove(), 1500) }
  function letrero(q, c, o) { const z = $('.sl-let'); z.style.setProperty('--c', c); z.className = 'sl-let ver q' + q; z.innerHTML = `${o.titulo ? `<h2 aria-label="${es(o.titulo)}">${[...o.titulo].map((l, i) => `<span style="--i:${i}">${l === ' ' ? '&nbsp;' : l}</span>`).join('')}</h2>` : ''}<b>${es(o.sub)}</b>${o.linea ? `<small>${o.linea}</small>` : ''}` }

  // lo que salta: o = { it, titulo, sub, linea }
  async function celebra(q, c, o) {
    const tk = st.tok, y = E.L.alto, sigue = () => tk === st.tok; tinte(c); E.L.carga = 0; if (E.L.lingote) E.L.lingote.visible = false; if (q > 1 && !E.item.visible) { muestra(null); E.item.visible = true }
    if (q === 3) { // silencio antes de lo legendario: se apaga el salón, late una luz y todo estalla
      H.classList.add('cine'); E.rayM = 0; await paso(.45, k => E.oscuro = k * .88); if (!sigue()) return; E.zoomA = .72; await paso(.95, k => { const l = Math.abs(Math.sin(k * 9.42)); E.L.carga = .6 + l * 1.4 * k; E.halo.scale.setScalar(.8 + l * 2.6 * (.4 + k)) }); E.L.carga = 0; if (!sigue()) return }
    else if (q === 2) { H.classList.add('cine'); E.zoomA = .8; await paso(.32, k => E.oscuro = k * .55); if (!sigue()) return }
    SONIDO.toca(['exito', 'exito', 'epico', 'legendario'][q]); muestra(o.it); E.item.visible = true; if (E.mod) E.mod.userData.nace = 0; E.oscuro = 0; fogonazo([.35, .6, 1, 1.5][q], c); sacude([0, .04, .13, .24][q]); destello(q, c);
    onda(c, [2, 2.8, 4, 6][q], [.5, .6, .8, 1][q]); chispas(c, [10, 22, 34, 48][q], y, [3, 4, 5, 6.5][q]); E.spin = [2.5, 4, 6, 8][q];
    if (q) { pilar(c, -Math.PI / 2, .9, 7, 1.5); onda('#ffffff', 2.2, .5, y) }
    if (q > 1) { E.rayM = q === 3 ? .95 : .62; E.rayC.copy(lin(c)); if (q === 2) erupcion('#8a3ff0', 11, 5.5); lluvia(c, GFX.movil ? 50 : 110, 6); const X = E; X.lenta = quieto ? 1 : .35; setTimeout(() => X.lenta = 1, 650); E.zoomA = q === 3 ? 1.04 : .96 }
    letrero(q, c, o);
    if (q === 3) { E.alaV = 1; for (let i = 0; i < 10; i++) { pilar(i % 2 ? '#ffd970' : c, -Math.PI / 2 + (i % 2 ? 1 : -1) * (.28 + (i >> 1) * .33), 3.1, 9, 3.2); sacude(.07); onda('#ffe9a8', 3 + i * .3, .6); await espera(.11); if (!sigue()) return } chispas('#fff0b8', 40, y, 6); await espera(1.5) }
    else if (q === 2) { for (let i = 0; i < 6; i++) { pilar(c, -Math.PI / 2 + (i % 2 ? 1 : -1) * (.35 + (i >> 1) * .5), 2.9, 7, 2.2); await espera(.1); if (!sigue()) return } await espera(1.2) }
    else await espera(q ? .8 : .5);
  }
  function calma() { Object.assign(E, { rayM: 0, alaV: 0, zoomA: 1, oscuro: 0 }); const L = E.L; L.carga = 0; L.golpea = false; E.item.visible = true; if (L.piedras) L.piedras.forEach(p => { const u = p.userData; u.r = 1; u.cae = 0; u.m.color.copy(lin('#58c8ff')); u.m.emissiveIntensity = .8; u.b.material.opacity = .6 }); H.classList.remove('cine'); tinte(L.luz) }
  function empieza() { calma(); st.busy = F.ui.busy = true; st.res = null; V = 1; H.classList.add('oficio'); $('.sl-let').className = 'sl-let'; const a = $('.sl-acc'); if (a) a.remove(); return ++st.tok }
  function acaba(res) { st.busy = F.ui.busy = false; V = 1; H.classList.remove('oficio', 'cine'); E.zoomA = 1; if (E.rayM) E.rayM = .4; E.L.carga = 0; st.res = res; if (res.ok === false) setTimeout(() => { if (!st.busy && st.on) calma() }, 500); else if (E.L.piedras) E.L.piedras.forEach((p, i) => paso(.5 + i * .05, k => p.userData.r = EZ.o(k))); try { updHud(true) } catch (e) { } pintar() }

  // ---------- forjar: cada golpe del martillo sube el color hasta donde llegó la suerte ----------
  async function forjar() {
    if (st.busy) return; const r = F.forjarPieza(F.receta(st.s, st.t)); if (!r) return; st.oc = r.oc ? r.it : null; const it = r.it, q = Math.min(3, it.q), tk = empieza(), L = E.L, m = L.martillo.position, N = 3 + (q > 1) + (q > 2), sigue = () => tk === st.tok;
    E.item.visible = false; L.carga = .01; L.golpea = true; L.lingote.scale.set(1, 1, 1); const hierro = c => L.lingote.material.color.copy(lin(c)).multiplyScalar(1.8); hierro('#ffb45a'); E.zoomA = .86;
    for (let i = 0; i < N; i++) {
      const niv = i < 2 ? 0 : Math.min(q, i - 1), c = niv ? COL[niv] : '#ffb45a', y0 = m.y; await paso(.3, k => m.y = y0 + (5.6 - y0) * EZ.o(k)); if (!sigue()) return; await paso(.12, k => m.y = 5.6 - EZ.i(k) * 3.98); if (!sigue()) return;
      SONIDO.toca('martillo'); hierro(c); L.lingote.scale.set(1 + i * .16, 1 - i * .12, 1 + i * .1); L.carga = (i + 1) / N; fogonazo(.3 + i * .1, c); sacude(.07 + i * .025); chispas(c, 24 + i * 8, 1.65, 4 + i * .7); onda(c, 1.8 + i * .5, .45, 1.6); tinte(c); destello(0, c);
      await paso(.2, k => m.y = 1.62 + EZ.o(k) * 2.2); if (!sigue()) return }
    paso(.6, k => m.y = 3.82 + EZ.io(k) * 1.38).then(() => L.golpea = false); if (r.oc) return oculta(it, tk);
    await celebra(q, COL[q], { it, titulo: TIT[q] || RAR[q].n, sub: F.nombre(it) + (it.r ? ' +' + it.r : ''), linea: it.a.map(([k, v]) => F.NOMK(k) + ' ' + F.fmtK(k, v)).join(' · ') }); if (sigue()) acaba({ t: 'forja', it, q });
  }
  // arma oculta: se apaga la forja y despierta afuera, con su propia ceremonia
  async function oculta(it, tk) {
    const D = OCULTAS[it.x], sale = cerrar; H.classList.add('cine'); E.L.lingote.visible = false; await paso(.5, k => E.oscuro = k * .97); if (tk !== st.tok) return;
    for (let i = 0; i < 3; i++) { SONIDO.toca('martillo'); fogonazo(.5 + i * .3, D.c); sacude(.13 + i * .06); onda(D.c, 3 + i, .5, 1.2); destello(1, D.c); await espera(.42); if (tk !== st.tok) return }
    SONIDO.toca('legendario'); muestra(it); E.item.visible = true; tinte(D.c); E.rayC.copy(lin(D.c)); E.rayM = .9; E.oscuro = .6; letrero(3, D.c, { titulo: '¿¿¿ ???', sub: 'Algo despierta en la forja' }); await espera(2); if (tk === st.tok) sale();
  }
  // ---------- refinar: las piedras entran una a una, un instante de silencio, y se sabe ----------
  async function refinar() {
    const x = F.find(st.u); if (st.busy || !x) return; const it = x.it, c0 = F.refCosto(it), r0 = it.r, r = F.refinarPieza(it); if (!r) return; const tk = empieza(), L = E.L, nv = it.r, q = !r.ok ? 0 : nv >= 10 ? 3 : nv >= 7 ? 2 : nv >= 4 ? 1 : 0, rap = r0 < 4 ? .6 : 1, sigue = () => tk === st.tok;
    E.zoomA = .86; paso(1.5 * rap, k => L.carga = k * .9 + .1); for (let i = 0; i < 8; i++) { const u = L.piedras[i].userData; paso(.3, k => { u.r = 1 - EZ.i(k); if (k === 1) { SONIDO.toca('piedra'); fogonazo(.2, '#a8ecff'); chispas('#a8ecff', 5, 2.3, 2.4); sacude(.02 + i * .005) } }); await espera(.17 * rap); if (!sigue()) return }
    await espera(.25); await paso(.35, k => E.oscuro = k * .55); await espera(r0 >= 6 ? .6 : .12); if (!sigue()) return;
    if (r.ok) await celebra(q, ['#bfeaff', ...COL.slice(1)][q], { it, titulo: '+' + nv, sub: F.nombre(it), linea: nv >= 10 ? 'Todo Elarion verá ese brillo' : nv === 7 ? 'Desde ahora tu pieza brilla' : 'Quedó más fuerte' });
    else { SONIDO.toca('fallo'); E.oscuro = .35; L.carga = 0; tinte('#7f8aa8'); sacude(.05); chispas('#8f9ab8', 12, 2.3, 2); L.piedras.forEach((p, i) => { const u = p.userData; u.m.color.copy(lin('#66708c')); u.m.emissiveIntensity = .05; u.b.material.opacity = .05; u.r = 1; paso(.7 + i * .03, k => u.cae = k * k * 2.05) }); letrero(0, '#aab6d8', { titulo: 'No resultó', sub: 'La pieza sigue igual', linea: `Fervor +${Math.round(c0.base * 50)} % para el próximo intento` }); await espera(1.1) }
    if (sigue()) acaba({ t: 'refino', it, q, ok: r.ok });
  }
  // ---------- encantar: los glifos salen del libro y cada uno aclara el grado ----------
  async function encantar() {
    const x = F.find(st.u), i = st.i; if (st.busy || st.enc || !x) return; const it = x.it, r = F.encantarPieza(it, i); if (!r) return; const tk = empieza(), L = E.L, g = r.nuevo[2], C = ['#cfe6ff', ...COL.slice(1)]; E.zoomA = .86; paso(1.2, k => L.carga = k * .9 + .1);
    for (let n = 0; n <= Math.min(3, g + 1); n++) { const c = C[Math.min(g, n)], gl = new T.Mesh(plano(1), runaMat(c, 1)); fx(E.fxg, gl, .75, u => { gl.position.set(Math.sin(u * 7 + n) * .9 * (1 - u), 1.2 + EZ.io(u) * 1.35, .5 * (1 - u)); gl.rotation.z = u * 6; gl.scale.setScalar(.3 + Math.sin(u * Math.PI) * 1.5); gl.material.opacity = Math.sin(u * Math.PI) }); await espera(.42); if (tk !== st.tok) return; SONIDO.toca('libro'); tinte(c); fogonazo(.25 + n * .12, c); chispas(c, 14, 2.5, 3); sacude(.015 + n * .02) }
    await espera(.2); if (tk !== st.tok) return; await celebra(g, C[g], { it, titulo: F.GRADO[g].n, sub: F.NOMK(r.nuevo[0]) + ' ' + F.fmtK(r.nuevo[0], r.nuevo[1]), linea: es(F.nombre(it)) }); if (tk !== st.tok) return; if (r.old) st.enc = { u: it.u, i, old: r.old, nuevo: r.nuevo }; acaba({ t: 'grimorio', it, q: g });
  }

  // ================= interfaz (mismo estilo de Equipo: ui/equipo.css) =================
  const tile = y => `<button class="hx-tile q${y.it.q}${y.it.u === st.u ? ' on' : ''}" data-a="u" data-v="${y.it.u}" title="${es(F.nombre(y.it))}">${F.ico(F.icono(y.it), '#fff')}<b class="hx-tr">${F.ROM[y.it.t]}</b>${y.it.r ? `<b class="hx-rf">+${y.it.r}</b>` : ''}${y.eq ? '<i class="sl-eq" aria-label="Puesto">✓</i>' : ''}</button>`;
  const fila = (ic, n, a, b, d) => `<div class="hx-req${a >= b ? ' ok' : ''}"><span class="hx-ri">${ic}</span><span>${n}${d && a < b ? `<small class="sl-don">${d}</small>` : ''}</span><b>${nf(a)}<i>/${nf(b)}</i></b></div>`, zeny = z => fila(F.ico('moneda', '#ffd34a'), 'Zeny', S.z, z);
  const pc = v => (v < .0995 && v * 100 % 1 > .05 ? (v * 100).toFixed(1).replace('.', ',') : Math.round(v * 100)) + ' %', barra = L => `<div class="sl-odds">${L.map(([n, p, k]) => `<div style="--c:${k}"><i></i><span>${n}</span><b>${pc(p)}</b></div>`).join('')}</div>`;
  const boton = (ok, t) => `<button class="hx-btn xl${ok ? '' : ' dis'}" data-a="hacer">${ok ? t : 'Faltan materiales'}</button>`, GC = ['#6f8fd0', '#2f86e0', '#9048e0', '#c9780f'];
  const linea = e => e ? `<b style="color:${GC[e[2]]}">${F.NOMK(e[0])} ${F.fmtK(e[0], e[1])}</b><small>${F.GRADO[e[2]].n}</small>` : '<b>Ranura libre</b>';
  function escogida() { let x = st.u && F.find(st.u); if (!x) { x = F.todos()[0]; st.u = x ? x.it.u : null } return x }
  function pForja() {
    const A = F.ETAPAS[st.t], R0 = F.receta(st.s, st.t), it = F.nuevo(st.s, st.t, 0), lk = S.L < A.lv, pr = R0.prev != null ? F.previo(st.s, R0.prev) : null, pn = R0.prev != null && (pr ? pr.it : F.nuevo(st.s, R0.prev, 0)), od = F.oddsForja(); if (pr) F.hereda(pr.it, it);
    return { izq: `<div class="sl-slots">${F.SLOT_K.map(s => `<button class="sl-sl${st.s === s ? ' on' : ''}" data-a="s" data-v="${s}"><span class="hx-ic"><i class="hx-hx"></i>${F.ico(F.icono(F.nuevo(s, st.t, 0)), '#fff')}${F.puede(F.receta(s, st.t)) ? '<i class="hx-up"></i>' : ''}</span><small>${F.SLOT_N[s]}</small></button>`).join('')}</div>`,
      cen: `<div class="sl-et">${F.ETAPAS.map((e, i) => `<button class="${i === st.t ? 'on' : ''}${S.L < e.lv ? ' lk' : ''}" data-a="t" data-v="${i}" style="--tc:${e.c}" title="${e.n}, nivel ${e.lv}"><i><img src="ui/ico/et/etapa_${i}.png?v=${window.ICV || 1}" alt=""></i><span>${e.n}</span></button>`).join('')}</div>`,
      der: `<div class="hx-h">${es(F.nombre(it))}</div><div class="hx-tags"><span>${F.SLOT_N[st.s]}</span><span>Etapa ${F.ROM[st.t]}, ${A.n}</span><span>Nivel ${A.lv}</span></div><div class="hx-fst">${F.filas(it, S.eq[st.s])}</div><div class="hx-h">Materiales</div>${pn ? fila(F.ico(F.icono(pn), '#fff'), es(F.nombre(pn) + (pn.r ? ' +' + pn.r : '')), pr ? 1 : 0, 1) : ''}${Object.entries(R0.m).map(([k, n]) => fila(F.orb(k), es(F.matN(k)), F.has(k), n, typeof CAMINO !== 'undefined' ? CAMINO.donde(k, st.t) : '')).join('')}${zeny(R0.z)}
        ${pr && pr.it.r > 1 ? `<p class="hx-p">Se funde en la nueva y le hereda sus encantamientos y el refinado: saldrá a +${Math.max(Math.floor(pr.it.r / 2), pr.it.r - 3)}.</p>` : ''}<div class="hx-h">Lo que puede salir <small>maestría ${F.maest()}</small></div>${barra(RAR.slice(0, 4).map((r, i) => [r.n, od[i], ['#8b94b4', '#3f8fe0', '#9560e0', '#f09a2c'][i]]).concat(st.s === 'arma' ? [['¿¿¿ ???', HAZ.suerte(), '#e8504e']] : []))}`,
      pie: lk ? `<button class="hx-btn xl dis" data-a="hacer">Se abre en nivel ${A.lv}</button>` : boton(F.puede(R0), 'Forjar') };
  }
  function pRefino(it) {
    const c = F.refCosto(it), max = it.r >= F.MAXR, nx = Object.assign({}, it, { r: Math.min(F.MAXR, it.r + 1) }); if (max) return { der: `<div class="hx-h">${es(F.nombre(it))}</div><div class="sl-sube"><b>+${it.r}</b></div><p class="hx-p">Llegaste al tope: no hay pieza más templada que esta.</p>`, pie: '' };
    return { der: `<div class="hx-h">${es(F.nombre(it))}</div><div class="sl-sube"><b>+${it.r}</b><i></i><b class="nx">+${nx.r}</b></div><div class="sl-prob"><div style="--p:${c.ch * 100}%;--b:${c.base * 100}%"><u></u><i></i></div><span><b>${pc(c.ch)}</b> de éxito${it.pf ? `, con Fervor +${Math.round(it.pf * 100)} %` : ''}</span></div><div class="hx-fst">${F.filas(nx, it)}</div>
      <div class="hx-h">Materiales</div>${fila(F.orb('temple'), 'Piedra de Temple', F.has('temple'), c.p)}${zeny(c.z)}<p class="hx-p">Nunca se rompe ni baja. Cada fallo suma Fervor al próximo intento. Desde +7 la pieza brilla.</p>`, pie: boton(S.z >= c.z && F.has('temple') >= c.p, 'Refinar a +' + nx.r) };
  }
  function pGrimorio(it) {
    const c = F.encCosto(it), P = st.enc && st.enc.u === it.u ? st.enc : null; if (st.i >= F.ranuras(it)) st.i = 0;
    if (P) return { der: `<div class="hx-h">¿Con cuál te quedas?</div><button class="sl-vs nva" data-a="encnew"><em>La nueva</em>${linea(P.nuevo)}</button><button class="sl-vs" data-a="encold"><em>La de antes</em>${linea(P.old)}</button>`, pie: '' };
    return { der: `<div class="hx-h">${es(F.nombre(it))}</div><div class="sl-ran">${Array.from({ length: F.ranuras(it) }, (_, i) => `<button class="${i === st.i ? 'on' : ''}" data-a="i" data-v="${i}"><i style="--c:${it.e[i] ? GC[it.e[i][2]] : 'transparent'}"></i><span>${linea(it.e[i])}</span></button>`).join('')}</div><div class="hx-h">Materiales</div>${fila(F.orb('polvo'), 'Polvo Arcano', F.has('polvo'), c.p)}${zeny(c.z)}
      <div class="hx-h">Lo que puede salir</div>${barra([.6, .28, .1, .02].map((o, i) => [F.GRADO[i].n, o, GC[i]]))}<p class="hx-p">Si la ranura ya tiene algo, después eliges con cuál te quedas.</p>`, pie: boton(F.has('polvo') >= c.p && S.z >= c.z, it.e[st.i] ? 'Reescribir la ranura' : 'Encantar la ranura') };
  }
  function pintar() {
    if (!H || !st.on) return; const Z = SAL[st.k], RS = st.res, x = st.k === 'forja' ? null : escogida(); let P;
    if (st.k === 'forja') P = pForja(); else { P = x ? (st.k === 'refino' ? pRefino : pGrimorio)(x.it) : { der: '<p class="hx-p">No tienes equipo todavía.</p>', pie: '' }; P.izq = `<div class="sl-lista">${F.todos().map(tile).join('')}</div>`; P.cen = '' }
    const acc = RS && !st.enc ? `<div class="sl-acc">${RS.t === 'forja' ? `${S.inv.includes(RS.it) ? `<button class="hx-btn" data-a="equip" data-v="${RS.it.u}">Equipar</button>` : ''}<button class="hx-btn sec" data-a="aref" data-v="${RS.it.u}">Refinarla</button>` : ''}${RS.it && COMPARTIR.vale(RS.it) ? `<button class="hx-btn sec" data-a="comp" data-v="${RS.it.u}">Compartir</button>` : ''}<button class="hx-btn sec" data-a="ya">Listo</button></div>` : '';
    pintaEn($('.hx-top'), `<div class="hx-brand"><span class="hx-logo">${F.ico(Z.ico, '#fff')}</span><div><b>${Z.n}</b></div></div><div class="hx-modos">${Object.entries(SAL).map(([k, v]) => `<button class="${k === st.k ? 'on' : ''}" data-a="ir" data-v="${k}">${v.b}</button>`).join('')}</div>
      <div class="hx-cur"><span>${F.ico('moneda', '#ffd34a')}<b>${nf(S.z)}</b></span><span>${F.orb('temple')}<b>${F.has('temple')}</b></span><span>${F.orb('polvo')}<b>${F.has('polvo')}</b></span></div><button class="hx-x" data-a="x" aria-label="Cerrar"><i>×</i></button>`);
    const li = $('.sl-izq'), bd = $('.hx-body'), s1 = li.scrollTop, s2 = bd.scrollTop, mk = st.k + st.u + st.s + st.t; H.dataset.k = st.k; pintaEn(li, P.izq); pintaEn($('.sl-cen'), P.cen + acc); { const f = $('.sl-et'), b = f && f.querySelector('.on'); if (b && f.scrollWidth > f.clientWidth) f.scrollLeft = b.offsetLeft - f.offsetLeft - f.clientWidth / 2 + 23 } pintaEn(bd, P.der); pintaEn($('.sl-pie'), P.pie); li.scrollTop = pintar.s === st.k ? s1 : 0; bd.scrollTop = mk === pintar.k ? s2 : 0; pintar.k = mk; pintar.s = st.k;
    if (!RS) { $('.sl-let').className = 'sl-let'; calma(); muestra(st.k === 'forja' ? F.nuevo(st.s, st.t, 0) : x && x.it) }
  }
  function clic(ev) {
    const b = ev.target.closest('[data-a]'), a = b && b.dataset.a, v = b && b.dataset.v; if (a === 'x') return cerrar(); if (st.busy) { V = 3.5; return } if (!b) return;
    if (a === 'comp') { const x = F.find(v); return x && COMPARTIR.abrir(x.it) }
    if (a === 'hacer') { if (!b.classList.contains('dis')) ({ forja: forjar, refino: refinar, grimorio: encantar })[st.k](); return }
    if (a === 'encold' || a === 'encnew') { const P = st.enc, x = P && F.find(P.u); if (x && a === 'encold') F.revertirEnc(x.it, P.i, P.old); st.enc = null }
    else if (st.enc) return toast('Primero elige con cuál te quedas.');
    else if (a === 'ir') { if (v === st.k) return; st.k = v; entraA(v) } else if (a === 's') st.s = v; else if (a === 't') st.t = +v; else if (a === 'u') { st.u = v; st.i = 0 } else if (a === 'i') st.i = +v;
    else if (a === 'equip') F.equipar(v); else if (a === 'aref') { st.u = v; st.k = 'refino'; entraA('refino') }
    st.res = null; try { updHud(true); save() } catch (e) { } pintar();
  }
  function render(dt) {
    const L = E.L; dt = Math.min(.05, dt) * V * E.lenta; reloj += dt; FU.t.value = reloj; const go = esperas.filter(x => x.t <= reloj); if (go.length) { esperas = esperas.filter(x => x.t > reloj); go.forEach(x => x.r()) } const ps = pasos; pasos = []; pasos = ps.filter(f => !f()).concat(pasos);
    L.tk.forEach(f => f(reloj)); L.anda && L.anda(reloj, dt); L.polvo && L.polvo.tick(dt); E.entra = Math.min(1, E.entra + dt * .8); const IN = EZ.o(E.entra);
    // luces: laten con el fuego, se apagan en el silencio y estallan con el color de lo que salió
    const lz = 1 - E.oscuro, fl = E.flash = Math.max(0, E.flash - dt * 1.5); E.hemi.intensity = L.hemi[2] * (.1 + .9 * lz) + fl * .3; E.key.intensity = L.key[1] * lz + fl * .4; E.rim.intensity = L.rim[1] * (.3 + .7 * lz); E.p1.intensity = L.p1[1] * lz * (1 + Math.sin(reloj * 8) * .08) * (1 + L.carga * .6) + fl * 3; E.p2.intensity = L.p2[1] * lz; E.p1.color.copy(lin(L.p1[0])).lerp(E.flashC, Math.min(1, fl));
    E.sc.background.copy(lin(L.fondo)).multiplyScalar(lz);
    // la pieza
    E.ph += dt * (.5 + (E.spin - 1) * .8); E.spin += (1 - E.spin) * Math.min(1, dt * 1.4); E.item.position.y = L.alto + Math.sin(reloj * 1.2) * .05 + L.carga * .12;
    if (E.mod) { const u = E.mod.userData; u.nace = Math.min(1, u.nace + dt * 2.2); E.mod.scale.setScalar(Math.max(.001, EZ.b(u.nace))); E.mod.rotation.y = u.plano ? Math.sin(E.ph) * .4 : E.ph; u.tk.forEach(f => f(reloj)) }
    E.halo.material.opacity = .04 + L.carga * .4 + fl * .4; E.motas.tick(dt); E.fondoA.material.opacity = .88 * (1 - E.oscuro * .5); E.aura.material.opacity = (.34 + Math.sin(reloj * 1.3) * .06) * (1 - E.oscuro); E.aura.scale.setScalar(5.6 + Math.sin(reloj * .9) * .25 + L.carga * 1.2); if (!E.oscuro) E.halo.scale.setScalar(3.2 + Math.sin(reloj * 2) * .2 + L.carga * 1.6 + fl * 2);
    E.rayK += (E.rayM - E.rayK) * Math.min(1, dt * 5); const rk = E.rayK, rq = true; E.rayos.forEach((m, i) => { m.visible = rk > .01; m.material.opacity = rk * (i ? .6 : .85); m.material.color.copy(rq ? E.rayC : E.auraC); m.rotation.z += dt * (i ? -.16 : .22) * (rq ? 1 : .35); m.scale.setScalar(.5 + rk * .7) });
    E.alaK += (E.alaV - E.alaK) * Math.min(1, dt * 3.4); E.alas.forEach((p, i) => { const s = i ? 1 : -1, k = E.alaK * (1 + Math.sin(reloj * 1.6) * .03); p.visible = E.alaK > .01; p.userData.m.material.opacity = E.alaK * .9; p.scale.set(s * (.25 + .75 * k), .6 + .4 * k, 1); p.rotation.z = s * (-.5 + .5 * k + Math.sin(reloj * 1.6) * .03) });
    // cámara: entra, respira, sigue al cursor, se acerca al trabajar y tiembla con los golpes
    const c = E.cam, W = innerWidth, A = innerHeight, cine = +H.classList.contains('cine'), zn = $('.sl-cen').getBoundingClientRect(), rs = (a) => (Math.random() * 2 - 1) * E.sac * a; E.zoom += (E.zoomA - E.zoom) * Math.min(1, dt * 3.2); E.cin += (cine - E.cin) * Math.min(1, dt * 5); E.sac *= Math.pow(.02, dt);
    const ch = zn.width ? Math.min(1.5, Math.max(1, .62 * A / zn.width)) : 1, D = 8.6 * E.zoom * (1 + (1 - IN) * .5) * (ch + (1 - ch) * E.cin), az = Math.sin(reloj * .13) * .07 + E.mx * .05 + (1 - IN) * .35 + E.cin * Math.sin(reloj * .5) * .1, ty = L.alto - .12;
    c.position.set(Math.sin(az) * D + rs(1), ty + .55 + (1 - IN) * 1.6 - E.my * .16 - E.cin * .75 + rs(1), Math.cos(az) * D); c.lookAt(rs(.4), ty - E.cin * .3, 0);
    c.aspect = W / A; c.setViewOffset(W, A, (W / 2 - (zn.left + zn.width / 2)) * (1 - E.cin), (A / 2 - (zn.top + zn.height * .5)) * (1 - E.cin), W, A); pinta();
  }
  function crear() {
    if (H) return; H = document.createElement('div'); H.id = 'salon'; H.hidden = true; H.innerHTML = '<i class="sl-vin"></i><div class="hx-top"></div><div class="sl-main"><div class="sl-izq"></div><div class="sl-cen"></div><aside class="sl-der"><div class="hx-body"></div><div class="sl-pie"></div></aside></div><div class="sl-let" role="status"></div><p class="sl-tip">Toca para adelantar</p>'; document.body.appendChild(H);
    H.addEventListener('click', clic); H.addEventListener('pointermove', e => { if (E) { E.mx = e.clientX / innerWidth * 2 - 1; E.my = e.clientY / innerHeight * 2 - 1 } });
    addEventListener('keydown', e => { if (!st.on) return; const k = e.key.toLowerCase(); if (k === 'tab') return; e.stopImmediatePropagation(); if (k === 'escape') { e.preventDefault(); cerrar() } else if ((k === ' ' || k === 'enter') && !e.repeat) { if (document.activeElement && document.activeElement.closest('#salon [data-a]') && !st.busy) return; e.preventDefault(); if (st.busy) V = 3.5; else { const b = $('.sl-pie .hx-btn:not(.dis)'); b && b.click() } } }, true);
  }
  function abrir(k, u) {
    if (!S || !G.started) return; if (!S.eq) F.init(); if (!st.on) save(); crear();   // la partida queda guardada antes de cargar el salón
    try { $i('win').hidden = true; closeDlg() } catch (e) { } if (!st.on) { st.vuelve = HEROE.abierto; HEROE.cerrar() }
    st.k = k; st.tok++; st.busy = F.ui.busy = false; st.res = st.enc = null; if (u && F.find(u)) st.u = u; if (!st.ab) { st.ab = 1; F.ETAPAS.forEach((e, i) => { if (S.L >= e.lv) st.t = i }) }
    POST.suelta();   // la ciudad no se ve: sus lienzos de brillo se sueltan y se rehacen solos al volver
    st.on = true; H.hidden = false; document.body.classList.add('heroe-on'); esperas = []; pasos = []; V = 1; entraA(k); E.lenta = 1; H.classList.remove('oficio', 'cine', 'entra'); pintar(); void H.offsetWidth; H.classList.add('entra');
  }
  function cerrar() {
    if (!st.on) return; const oc = st.oc; st.on = false; st.tok++; st.busy = F.ui.busy = false; st.enc = st.res = st.oc = null; esperas = []; pasos = []; H.hidden = true; H.classList.remove('oficio', 'cine'); document.body.classList.remove('heroe-on'); try { desmonta() } catch (e) { E = null; console.error('salón, soltar', e) }
    try { updHud(true); save() } catch (e) { } if (oc) { st.vuelve = false; HAZ.revela(oc) } else if (st.vuelve) { st.vuelve = false; HEROE.abrir('eq') }
  }
  return { abrir, cerrar, render, get abierto() { return st.on }, st, get E() { return E }, celebra, empieza, acaba };
})();
