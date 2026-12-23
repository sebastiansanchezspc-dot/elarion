// sonido.js — música por pantalla y efectos. Nada suena hasta el primer toque; sólo se descarga la pista que toca.
// Música: dos reproductores que se cruzan con suavidad. Efectos: sintetizados aquí con Web Audio, sumados a una tira corta de golpes reales (CC0).
// Créditos y licencias: CREDITOS.md y la ventana Sonido.
const SONIDO = (() => {
  const VER = 1, CA = document.createElement('audio'), EXT = /^((?!chrome|android).)*safari/i.test(navigator.userAgent) ? 'm4a' : CA.canPlayType('audio/ogg; codecs="vorbis"') ? 'ogg' : 'm4a', url = n => `audio/${n}.${EXT}?v=${VER}`;
  const num = (k, d) => { const v = parseFloat(localStorage.getItem(k)); return isNaN(v) ? d : Math.min(1, Math.max(0, v)) };
  const P = { mus: num('elarion_mus', .5), fx: num('elarion_fx', .7), pis: Object.assign({ ciudad: 'autor', jefe: 'autor', mazmorra: 'autor' }, (() => { try { return JSON.parse(localStorage.getItem('elarion_pistas')) || {} } catch (e) { return {} } })()) };
  const PISTAS = { ciudad: { n: 'Inicio y ciudad', autor: ['trono', 'Throne Room'], propia: ['ciudad', 'Plaza de Lumen'] }, mazmorra: { n: 'Mazmorras', autor: ['mazmorra02', 'Dungeon 02'], propia: ['mazmorra', 'Piedra que respira'] }, jefe: { n: 'Jefes y Arena', autor: ['coloso', 'Colossal Boss Battle Theme'], propia: ['jefe', 'Eclipse'] }, campo: { n: 'Campo', propia: ['campo', 'Camino del este'] } };
  const CRED = [['Throne Room', 'Of Far Different Nature', 'CC BY 4.0', 'https://opengameart.org/content/throne-room'], ['Colossal Boss Battle Theme', 'Matthew Pablo', 'CC BY 3.0', 'https://opengameart.org/content/colossal-boss-battle-theme'], ['Dungeon 02', 'Beau Buckley', 'CC BY-SA 4.0', 'https://opengameart.org/content/dungeon-02'], ['100 CC0 metal and wood SFX', 'rubberduck', 'CC0', 'https://opengameart.org/content/100-cc0-metal-and-wood-sfx'], ['50 RPG sound effects', 'Kenney', 'CC0', 'https://opengameart.org/content/50-rpg-sound-effects'], ['85 short music jingles', 'Kenney', 'CC0', 'https://opengameart.org/content/85-short-music-jingles']];
  let cx = null, gm = null, gf = null, eco = null, tira = null, abierto = false, act = 0, sonando = '', prueba = '', duck = 1, D = [];
  const TIRA = { mart1: [.05, .213], mart2: [.422, .167], mart3: [.748, .164], golpe: [1.07, .359], cae: [1.588, 1.342], rompe: [3.089, .378], moneda1: [3.626, .709], moneda2: [4.494, .226], ropa: [4.879, .635], cuero: [5.673, .134], hebilla: [5.965, .169], libro1: [6.294, .135], libro2: [6.587, .339], puerta: [7.085, .877], filo: [8.12, .202], corte1: [8.481, .342], corte2: [8.981, .422], impacto: [9.562, .222], j_exito: [9.942, .909], j_premio: [11.01, .685], j_leyenda: [11.853, 1.229], j_nivel: [13.241, .918] };

  // ---------- encendido: el primer toque ----------
  function crea() {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false; cx = new AC({ latencyHint: 'interactive' }); const sal = cx.createDynamicsCompressor(); sal.threshold.value = -12; sal.ratio.value = 4; sal.connect(cx.destination);
    gm = cx.createGain(); gm.gain.value = 0; gm.connect(sal); gf = cx.createGain(); gf.gain.value = P.fx; gf.connect(sal);
    const n = Math.floor(cx.sampleRate * 1.7), b = cx.createBuffer(2, n, cx.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2) } eco = cx.createConvolver(); eco.buffer = b; const ge = cx.createGain(); ge.gain.value = .32; eco.connect(ge); ge.connect(gf);
    D = [0, 1].map(() => { const a = new Audio(); a.loop = true; a.preload = 'none'; a.setAttribute('playsinline', ''); const g = cx.createGain(); g.gain.value = 0; cx.createMediaElementSource(a).connect(g); g.connect(gm); return { a, g, n: '', t: 0 } }); return true }
  function toque() {
    if (abierto && cx.state === 'running') return; if (!cx && !crea()) return quita(); cx.resume().then(() => { if (cx.state !== 'running' || abierto) return; abierto = true; quita();
      if (!tira && P.fx > 0) baja(); gm.gain.setTargetAtTime(P.mus, cx.currentTime, .8); mira(true) }).catch(() => {});
    // en iPhone cada reproductor tiene que nacer dentro de un toque para poder cambiar de pista después
    if (!toque.ok) { toque.ok = 1; const m = momento(); D[0].a.src = url(archivo(m)); D[0].n = sonando = archivo(m); D[0].a.play().then(() => { if (P.mus <= 0) D[0].a.pause() }).catch(() => { toque.ok = 0 }); D[0].g.gain.value = 1; D[1].a.src = MUDO; D[1].a.play().then(() => D[1].a.pause()).catch(() => {}) } }
  const MUDO = 'data:audio/wav;base64,UklGRiwAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQgAAACAgICAgICAgA==', EV_ = ['pointerup', 'touchend', 'click', 'keydown'], quita = () => EV_.forEach(e => removeEventListener(e, toque, true)); EV_.forEach(e => addEventListener(e, toque, true));
  for (const e of ['pointerup', 'touchend']) addEventListener(e, () => { if (abierto && cx.state !== 'running') cx.resume().then(() => mira()).catch(() => {}) }, true); // tras una llamada o el bloqueo del teléfono
  const baja = () => { tira = 'ya'; fetch(url('efectos')).then(r => r.arrayBuffer()).then(b => new Promise((r, x) => cx.decodeAudioData(b, r, x))).then(b => tira = b).catch(() => { tira = null }) };
  document.addEventListener('visibilitychange', () => { if (!abierto) return; if (document.hidden) { D.forEach(d => d.a.pause()); cx.suspend() } else cx.resume().then(() => { if (P.mus > 0 && D[act].n) D[act].a.play().catch(() => {}) }) });

  // ---------- qué música toca ----------
  const archivo = m => { const X = PISTAS[m]; return (X[P.pis[m]] || X.propia)[0] };
  let ultJefe = -99, enJefe = false;
  function momento() {
    if (prueba) return prueba; if (typeof G === 'undefined' || !G.started || !G.me) return 'ciudad'; const M = MAPAS[G.map] || {}, cerca = G.map === 'arena' || !G.me.dead && G.mobs.some(m => !m.dead && m.d.boss && m.aggro && Math.hypot(m.x - G.me.x, m.z - G.me.z) < 24), t = performance.now() / 1000;
    if (cerca) { if (!enJefe && t - ultJefe > 12) { enJefe = true; if (G.map !== 'arena') toca('jefe') } enJefe = true; ultJefe = t } else if (t - ultJefe > 5) enJefe = false;
    return enJefe ? 'jefe' : M.tipo === 'mazmorra' || G.map === 'aguja' ? 'mazmorra' : M.tipo === 'ciudad' ? 'ciudad' : 'campo' }
  function mira(ya) {
    if (!abierto) return; const n = archivo(momento()); if (P.mus <= 0) { if (!D[act].a.paused) D[act].a.pause(); return }
    const pant = typeof document !== 'undefined' && (document.body.classList.contains('heroe-on') || document.body.matches('.cumbre-on,.escena-on')) ? .62 : 1; if (pant !== duck) { duck = pant; gm.gain.setTargetAtTime(P.mus * duck, cx.currentTime, .4) }
    if (n === sonando) { if (D[act].a.paused && !document.hidden) D[act].a.play().catch(() => {}); return }
    const v = D[act], q = D[act = 1 - act], t = cx.currentTime, F = enJefe ? 1.1 : 2.4; sonando = n; clearTimeout(v.t); clearTimeout(q.t); q.a.src = url(n); q.n = n; q.g.gain.cancelScheduledValues(t); q.g.gain.setValueAtTime(0, t);
    const entra = () => { const t = cx.currentTime; q.g.gain.setTargetAtTime(1, t, F / 3); v.g.gain.cancelScheduledValues(t); v.g.gain.setTargetAtTime(0, t, F / 3); v.t = setTimeout(() => { if (D[act] === v) return; v.a.pause(); v.a.removeAttribute('src'); v.a.load(); v.n = '' }, F * 1700) }; q.a.play().then(entra).catch(entra) }
  setInterval(() => { try { mira() } catch (e) { console.warn('sonido', e) } }, 500);

  // ---------- efectos ----------
  const O = (f, t0, d, v, o = {}) => { const s = cx.createOscillator(), g = cx.createGain(), t = cx.currentTime + t0; s.type = o.w || 'sine'; s.frequency.setValueAtTime(f, t); if (o.a) s.frequency.exponentialRampToValueAtTime(o.a, t + (o.ad || d)); if (o.det) s.detune.value = o.det; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + (o.at || .004)); if (o.sos) g.gain.setValueAtTime(v, t + o.sos); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(g); if (o.lp) { const f = cx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(o.lp, t); if (o.lpa) f.frequency.exponentialRampToValueAtTime(o.lpa, t + (o.lpd || d * .5)); g.connect(f); f.connect(gf); if (o.eco) f.connect(eco) } else { g.connect(gf); if (o.eco) g.connect(eco) } s.start(t); s.stop(t + d + .05) };
  let ruidoB = null; const N = (t0, d, v, f, o = {}) => { if (!ruidoB) { ruidoB = cx.createBuffer(1, cx.sampleRate * 2, cx.sampleRate); const q = ruidoB.getChannelData(0); for (let i = 0; i < q.length; i++) q[i] = Math.random() * 2 - 1 } const s = cx.createBufferSource(), g = cx.createGain(), b = cx.createBiquadFilter(), t = cx.currentTime + t0; s.buffer = ruidoB; s.loop = true; b.type = o.t || 'bandpass'; b.Q.value = o.q || .8; b.frequency.setValueAtTime(f, t); if (o.a) b.frequency.exponentialRampToValueAtTime(o.a, t + d); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + (o.at || .004)); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(b); b.connect(g); g.connect(gf); if (o.eco) g.connect(eco); s.start(t, Math.random()); s.stop(t + d + .05) };
  const M = (k, v = 1, t0 = 0, r = 1, e) => { if (!tira || tira === 'ya' || !TIRA[k]) return; const s = cx.createBufferSource(), g = cx.createGain(), [a, d] = TIRA[k]; s.buffer = tira; s.playbackRate.value = r; g.gain.value = v; s.connect(g); g.connect(gf); if (e) g.connect(eco); s.start(cx.currentTime + t0, a, d + .05) }, al = (a, b) => a + Math.random() * (b - a), uno = (...L) => L[Math.floor(Math.random() * L.length)];
  const mt = m => 440 * Math.pow(2, (m - 69) / 12), baja_ = (k, s) => { const t = cx.currentTime; gm.gain.cancelScheduledValues(t); gm.gain.setTargetAtTime(P.mus * duck * k, t, .06); gm.gain.setTargetAtTime(P.mus * duck, t + s, .7) };
  const FX = {
    martillo() { const r = al(.94, 1.06); M(uno('mart1', 'mart2', 'mart3'), .9, 0, r, 1); O(120 * r, 0, .2, .5, { a: 46 }); for (const [f, v, d] of [[523, .16, .5], [1337, .12, .7], [2461, .08, .5], [3920, .05, .3]]) O(f * r, 0, d, v, { eco: 1, at: .002 }); N(0, .05, .35, 5200) },
    piedra() { FX.piedra.n = (FX.piedra.n || 0) % 8 + 1; const f = mt(72 + [0, 2, 4, 7, 9, 12, 14, 16][FX.piedra.n - 1]); O(f, 0, .5, .14, { eco: 1 }); O(f * 2.76, 0, .22, .05, { eco: 1 }) },
    exito() { [74, 78, 81, 86].forEach((n, i) => { O(mt(n), i * .075, .7, .15, { eco: 1 }); O(mt(n) * 2, i * .075, .35, .05, { eco: 1 }) }); M('j_exito', .4, .02); O(mt(50), 0, .5, .3, { w: 'triangle' }) },
    epico() { baja_(.45, 1.5); O(95, 0, .7, .6, { a: 38 }); [62, 69, 74, 78, 81].forEach((n, i) => { for (const d of [-7, 7]) O(mt(n), .02 + i * .02, 1.7, .05, { w: 'sawtooth', det: d, lp: 500, lpa: 4200, lpd: .5, at: .06, eco: 1 }) }); [81, 86, 90, 93].forEach((n, i) => O(mt(n), .12 + i * .09, .9, .12, { eco: 1 })); N(0, .9, .12, 3000, { a: 9000, eco: 1, t: 'highpass' }) },
    legendario() { baja_(.25, 3.2); M('golpe', .8, 0, .7, 1); O(80, 0, 1.4, .8, { a: 30 }); N(0, 1.8, .16, 1200, { a: 9000, eco: 1, t: 'highpass', at: .5 });
      [[50, 57, 62, 66, 69], [55, 62, 67, 71, 74], [57, 64, 69, 73, 76], [50, 62, 69, 74, 78]].forEach((A, i) => A.forEach(n => { for (const d of [-8, 8]) O(mt(n), .1 + i * .42, i === 3 ? 2.4 : .55, .045, { w: 'sawtooth', det: d, lp: 700, lpa: 5200, lpd: .25, at: .03, sos: i === 3 ? .5 : 0, eco: 1 }) })); [74, 78, 81, 86, 90, 93, 98].forEach((n, i) => { O(mt(n), 1.36 + i * .07, 1.3, .1, { eco: 1 }); O(mt(n) * 2.01, 1.36 + i * .07, .6, .04, { eco: 1 }) }); M('j_leyenda', .4, 1.36, 1, 1); O(62, 1.36, 1.2, .7, { a: 32 }) },
    fallo() { M('cae', .5); [[57, 0], [53, .16], [50, .34]].forEach(([n, t]) => { for (const d of [-9, 9]) O(mt(n), t, .5, .09, { w: 'sawtooth', det: d, lp: 1400, lpa: 260 }) }); O(70, 0, .35, .35, { a: 34 }) },
    jefe() { baja_(.3, 2.6); [0, .22, .44, 1.1].forEach((t, i) => { O(96, t, .9, i === 3 ? .95 : .6, { a: 34, ad: .3 }); N(t, .12, .3, 260, { t: 'lowpass' }) }); [[38, 1.1], [45, 1.1], [39, 1.95], [46, 1.95]].forEach(([n, t]) => { for (const d of [-10, 0, 10]) O(mt(n), t, t > 1.5 ? 1.6 : 1, .1, { w: 'sawtooth', det: d, lp: 240, lpa: 1500, lpd: .4, at: .09, sos: .5, eco: 1 }) }); N(.4, .75, .14, 400, { a: 5200, at: .6, eco: 1 }) },
    nivel() { M('j_nivel', .55); [67, 71, 74, 79, 83].forEach((n, i) => O(mt(n), i * .08, 1, .13, { eco: 1 })); O(mt(43), 0, .8, .3, { w: 'triangle' }) },
    premio() { M('j_premio', .7); [79, 84, 88].forEach((n, i) => O(mt(n), .05 + i * .09, .7, .11, { eco: 1 })) },
    moneda() { M(uno('moneda1', 'moneda2'), .3, 0, al(.95, 1.1)) }, equipa() { M(uno('ropa', 'hebilla'), .7); M('filo', .3, .1) }, bolsa() { M('cuero', .6) }, libro() { M(uno('libro1', 'libro2'), .8) }, puerta() { M('puerta', .5); N(0, .9, .12, 300, { a: 2400, at: .4, eco: 1 }) },
    pocion() { [0, .07, .15].forEach((t, i) => O(420 + i * 130, t, .14, .16, { a: 760 + i * 180 })); N(0, .25, .05, 2600) },
    corte() { M(uno('corte1', 'corte2'), .22, 0, al(.95, 1.25)) }, critico() { M('impacto', .5, 0, al(.85, 1)); O(150, 0, .16, .32, { a: 55 }) }, dano() { O(130, 0, .15, .24, { a: 60 }); N(0, .07, .12, 700) }, magia() { const b = al(.9, 1.15); N(0, .4, .13, 700 * b, { a: 3400, at: .08, eco: 1 }); O(520 * b, 0, .35, .06, { a: 1150, eco: 1 }) },
    toque() { O(980, 0, .045, .07, { a: 640 }) } };
  const ult = {}, CADA = { corte: .12, critico: .14, dano: .22, moneda: .25, magia: .15, toque: .05, premio: .3, jefe: 6 };
  function toca(k) { if (!abierto || P.fx <= 0 || !FX[k] || cx.state !== 'running') return; const t = cx.currentTime; if (t - (ult[k] || -9) < (CADA[k] || .04)) return; ult[k] = t; if (!tira) baja(); try { FX[k]() } catch (e) { console.warn('efecto', k, e) } }

  // ---------- dónde suenan ----------
  { const km = killMob; killMob = function (m) { const n = S.inv ? S.inv.length : 0, q = m.dead, r = km.apply(this, arguments); if (!q) { toca('moneda'); if (S.inv && S.inv.slice(n).some(i => i.q >= 3)) toca('legendario'); else if (S.inv && S.inv.slice(n).some(i => i.q === 2)) toca('epico') } return r };
    let crit = false; const ft = floatTxt; floatTxt = function (x, y, z, t, k) { if (k === 'crit') crit = true; return ft.apply(this, arguments) };
    const dm = dmgMob; dmgMob = function (m) { crit = false; const h = m.hp, r = dm.apply(this, arguments); if (m.hp < h) toca(crit ? 'critico' : 'corte'); return r };
    const hm = hurtMe; hurtMe = function () { const h = G.me.hp, r = hm.apply(this, arguments); if (G.me.hp < h && G.me.kind !== 'aliado') toca('dano'); return r };
    const us = useSkill; useSkill = function () { const p = G.me && G.me.sp, r = us.apply(this, arguments); if (G.me && G.me.sp < p) toca('magia'); return r };
    const tr = travel; travel = function () { toca('puerta'); return tr.apply(this, arguments) };
    const gx = gainXp; gainXp = function () { const l = S.L, r = gx.apply(this, arguments); if (S.L > l) toca('nivel'); return r };
    let pots = null; setInterval(() => { if (typeof S === 'undefined' || !S || !G.started) return; if (pots != null && S.pots === pots - 1 && G.me.potCd > G.t) toca('pocion'); pots = S.pots }, 150) }
  addEventListener('click', e => { const b = e.target.closest && e.target.closest('button,[data-a],[data-c]'); if (!b || b.closest('#act')) return; const a = b.dataset.a; if (a === 'equip' || a === 'aput' || a === 'quitar') toca('equipa'); else if (b.closest('.hx-tile,.hx-slot')) toca('bolsa'); else toca('toque') });

  // ---------- ventana ----------
  const guarda = () => { localStorage.setItem('elarion_mus', P.mus); localStorage.setItem('elarion_fx', P.fx); localStorage.setItem('elarion_pistas', JSON.stringify(P.pis)) };
  // la pantalla vive en Ajustes (ui/vista.js); aquí queda lo que hace cada control
  const ventana = () => ajustes('son');
  function volumen(k, v) { P[k] = v; guarda(); if (!abierto) return; if (k === 'mus') { gm.gain.cancelScheduledValues(cx.currentTime); gm.gain.setTargetAtTime(v * duck, cx.currentTime, .05); mira() } else gf.gain.setTargetAtTime(v, cx.currentTime, .02) }
  const ponPrueba = m => { if (prueba !== m) { prueba = m; mira() } }, elige = (m, k) => { P.pis[m] = k; prueba = m; guarda(); mira() };   // al elegir una pista, suena mientras Ajustes esté abierto
  return { toca, ventana, volumen, elige, prueba: ponPrueba, mira, P, PISTAS, CRED, get estado() { return { abierto, ctx: cx && cx.state, sonando, ext: EXT, momento: momento(), d: D.map(d => [d.n, d.a.paused, +d.a.currentTime.toFixed(1), +d.g.gain.value.toFixed(2)]), tira: !!tira && tira !== 'ya' } } };
})();
