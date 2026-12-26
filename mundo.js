// mundo.js — mapas del mundo abierto de Elarion: datos de cada mapa y cómo se construye (terreno, ciudades, campos, mazmorras, portales).
// Las casas, murallas, iglesia, árboles, rocas y utilería son piezas modeladas en Blender (blender/build_mundo.py ->
// modelos/mundo/kit_*.glb): piedra por piedra, teja por teja, con su color pintado. Aquí sólo se colocan.
// Escala: 1 unidad = 1 metro. Un personaje mide ~1,9 m. Los campos miden 240 × 240 m (cruzarlos caminando toma ~45 s).
// Ejes: +x este, −z norte.

const MAPAS = {
  lumen: { n: 'Ciudad de Lumen', tipo: 'ciudad', w: 150, h: 150, seed: 7, amp: 0,
    cielo: ['#4f9be6', '#a9d4f5'], niebla: ['#c4def0', 70, 190], sol: 1.0,
    suelo: ['#56703a', '#727f47'], camino: '#9a8668', bgm: 'pueblo',
    caminos: [[[-75, 0], [75, 0]], [[0, -75], [0, 75]]],
    portales: [{ x: 70, z: 0, a: 'pradera', tx: -112, tz: 0, n: 'Praderas de Lumen' }],
    spawn: [0, 6] },
  pradera: { n: 'Praderas de Lumen', tipo: 'campo', w: 240, h: 240, seed: 11, amp: 2.4, lv: '1–6',
    cielo: ['#4d9ce8', '#acd6f6'], niebla: ['#c6dfee', 60, 170], sol: 1.0,
    suelo: ['#4e7834', '#7c9a46'], camino: '#a08a64',
    caminos: [[[-120, 0], [-40, 6], [0, -10], [10, -60], [0, -120]], [[0, -10], [60, 20], [120, 30]]],
    lago: { x: 48, z: 52, r: 16 },
    portales: [{ x: -116, z: 0, a: 'lumen', tx: 64, tz: 0, n: 'Ciudad de Lumen' }, { x: 0, z: -116, a: 'bosque', tx: 0, tz: 110, n: 'Bosque Umbrío' },
      { x: 116, z: 30, a: 'dunas', tx: -108, tz: 0, n: 'Dunas de Sal-Ámbar' }],
    mobs: [['brotin', 24], ['grillon', 12], ['lanudo', 12], ['abejon', 8], ['lunar', 1]],
    deco: { roble: 140, pino: 40, arbusto: 160, roca: 60, flor: 2200, tronco: 10 },
    spawn: [-108, 0] },
  bosque: { n: 'Bosque Umbrío', tipo: 'campo', w: 240, h: 240, seed: 23, amp: 3.2, lv: '5–12',
    cielo: ['#5a98c4', '#bcdad6'], niebla: ['#94b8b0', 22, 120], sol: .8,
    suelo: ['#466038', '#6a7a3e'], camino: '#8a7450',
    caminos: [[[0, 120], [8, 60], [-10, 0], [6, -60], [0, -120]], [[-10, 0], [60, -40], [82, -82]], [[-10, 0], [-60, 6], [-120, 0]]],
    claro: { x: 84, z: -84, r: 20 },
    portales: [{ x: 0, z: 116, a: 'pradera', tx: 0, tz: -108, n: 'Praderas de Lumen' }, { x: 0, z: -116, a: 'cripta', tx: 0, tz: 64, n: 'Cripta de Varkh' },
      { x: -116, z: 0, a: 'pantano', tx: 108, tz: 0, n: 'Ciénaga Brumosa' }],
    mobs: [['seton', 16], ['lobo', 16], ['raiz', 10], ['aranya', 10], ['alfa', 1, { x: 84, z: -84 }]],
    deco: { pino_osc: 380, roble_osc: 120, arbusto_osc: 260, roca: 100, hongo: 240, flor: 260, pasto_osc: 1200, ruina: 16, tronco: 70 },
    spawn: [0, 108] },
  cripta: { n: 'Cripta de Varkh', tipo: 'mazmorra', estilo: 'cripta', w: 90, h: 150, seed: 31, amp: 0, lv: '9–15',
    cielo: ['#140f12', '#2a1f22'], niebla: ['#1a1416', 14, 78], sol: .5, luz: '#ffa04a', piedra: '#7a7068',
    suelo: ['#3a3446', '#4a4358'], camino: '#5a5068',
    caminos: [[[0, 75], [0, -75]]],
    portales: [{ x: 0, z: 70, a: 'bosque', tx: 0, tz: -108, n: 'Bosque Umbrío' }],
    mobs: [['murci', 10], ['esque', 12], ['espectro', 6], ['necro', 6], ['varkh', 1, { x: 0, z: -58 }]],
    deco: { pilar: 26, vela: 30, hueso: 70, sarcofago: 10, lapida: 18 },
    spawn: [0, 62] },
  dunas: { n: 'Dunas de Sal-Ámbar', expo: .82, tipo: 'campo', w: 240, h: 240, seed: 41, amp: 4.2, lv: '14–20',
    cielo: ['#3d8fe0', '#bfe0f2'], niebla: ['#ecd8b4', 70, 210], sol: 1.0,
    suelo: ['#c49a62', '#d4b07a'], camino: '#a8804e',
    caminos: [[[-120, 0], [-50, 10], [0, 0], [-6, -60], [0, -120]], [[0, 0], [10, 60], [0, 120]], [[0, 0], [50, -30], [75, -72]]],
    claro: { x: 78, z: -78, r: 22 },
    portales: [{ x: -116, z: 0, a: 'pradera', tx: 108, tz: 30, n: 'Praderas de Lumen' }, { x: 0, z: 116, a: 'ambar', tx: 0, tz: -62, n: 'Ciudad de Ámbar' },
      { x: 0, z: -116, a: 'gruta', tx: 0, tz: 64, n: 'Gruta Cristalina' }],
    mobs: [['escaram', 18], ['serpiente', 14], ['escorpion', 10], ['golem', 6], ['zahrek', 1, { x: 78, z: -78 }]],
    deco: { palmera: 60, cactus: 90, roca_arena: 120, tronco: 24, arbusto_seco: 220, pasto_seco: 700 },
    spawn: [-108, 0] },
  ambar: { n: 'Ciudad de Ámbar', expo: .82, tipo: 'ciudad', estilo: 'desierto', w: 150, h: 150, seed: 43, amp: 0,
    cielo: ['#3d8fe0', '#bfe0f2'], niebla: ['#ecd8b4', 70, 190], sol: 1.0,
    suelo: ['#c49a62', '#cca472'], camino: '#b89868', bgm: 'pueblo',
    caminos: [[[-75, 0], [75, 0]], [[0, -75], [0, 75]]],
    portales: [{ x: 0, z: -70, a: 'dunas', tx: 0, tz: 108, n: 'Dunas de Sal-Ámbar' }, { x: 70, z: 0, a: 'templo', tx: 0, tz: 64, n: 'Templo Sumergido' }],
    spawn: [0, -58] },
  gruta: { n: 'Gruta Cristalina', tipo: 'mazmorra', estilo: 'gruta', w: 110, h: 150, seed: 47, amp: 0, lv: '18–24',
    cielo: ['#0c1024', '#1a2040'], niebla: ['#141a34', 16, 85], sol: .7,
    suelo: ['#2a2c3e', '#36384e'], camino: '#44465e',
    caminos: [[[0, 75], [0, -75]]],
    portales: [{ x: 0, z: 70, a: 'dunas', tx: 0, tz: -108, n: 'Dunas de Sal-Ámbar' }],
    mobs: [['cristal', 14], ['murcuarzo', 10], ['tejedora', 8], ['lyra', 1, { x: 0, z: -58 }]],
    deco: { cristal: 80, estalagmita: 60, roca_cueva: 40 },
    spawn: [0, 62] },
  templo: { n: 'Templo Sumergido', tipo: 'mazmorra', estilo: 'templo', w: 100, h: 150, seed: 53, amp: 0, lv: '26–32',
    cielo: ['#0a3a46', '#16606e'], niebla: ['#12485a', 18, 95], sol: .8,
    suelo: ['#2a5a5a', '#346a66'], camino: '#4a7a74',
    caminos: [[[0, 75], [0, -75]]],
    portales: [{ x: 0, z: 70, a: 'ambar', tx: 62, tz: 0, n: 'Ciudad de Ámbar' }],
    mobs: [['marea', 8], ['medusa', 12], ['triton', 8], ['cangrejo', 10], ['thalass', 1, { x: 0, z: -58 }]],
    deco: { columna: 24, coral: 90, alga: 140, concha: 40, roca_mar: 30 },
    spawn: [0, 62] },
  pantano: { n: 'Ciénaga Brumosa', tipo: 'campo', w: 240, h: 240, seed: 61, amp: 1.4, lv: '22–28',
    cielo: ['#6a8c98', '#c4d0bc'], niebla: ['#9aaa92', 18, 115], sol: .7,
    suelo: ['#48542e', '#66703a'], camino: '#6e6044',
    caminos: [[[120, 0], [40, 10], [0, -10], [-10, -60], [0, -120]], [[0, -10], [-50, 40], [-78, 78]]],
    claro: { x: -78, z: 78, r: 20 }, lago: { x: 46, z: -52, r: 18, c: '#44543a' },
    portales: [{ x: 116, z: 0, a: 'bosque', tx: -108, tz: 0, n: 'Bosque Umbrío' }, { x: 0, z: -116, a: 'norte', tx: -62, tz: 0, n: 'Bastión del Norte' }],
    mobs: [['sapo', 16], ['seton_lodo', 12], ['abejon_cienaga', 10], ['necro_ahogado', 10], ['sapo_madre', 1, { x: -78, z: 78 }]],
    deco: { roble_cien: 170, arbusto_osc: 220, junco: 1000, hongo_cien: 240, tronco: 50, roca: 40, pasto_osc: 900 },
    spawn: [108, 0] },
  norte: { n: 'Bastión del Norte', tipo: 'ciudad', estilo: 'norte', w: 150, h: 150, seed: 67, amp: 0, nieve: .7,
    cielo: ['#4f86cc', '#cfe0f2'], niebla: ['#b8c8dc', 60, 190], sol: .85,
    suelo: ['#b0bccb', '#c8d1dd'], camino: '#8a8f98', bgm: 'pueblo', puertas: { e: 'abierta', w: 'abierta' },
    techos: ['#3d5c9a', '#2e4a6a', '#5a6a7a', '#4a3a5a', '#7a3a3a'],
    caminos: [[[-75, 0], [75, 0]], [[0, -75], [0, 75]]],
    portales: [{ x: -70, z: 0, a: 'pantano', tx: 0, tz: -108, n: 'Ciénaga Brumosa' }, { x: 70, z: 0, a: 'picos', tx: -108, tz: 0, n: 'Cumbres de Escarcha' }],
    spawn: [0, 6] },
  picos: { n: 'Cumbres de Escarcha', expo: .82, tipo: 'campo', w: 240, h: 240, seed: 71, amp: 5, lv: '30–36', nieve: .75,
    cielo: ['#4f86cc', '#cfe0f2'], niebla: ['#b8c8dc', 45, 175], sol: .82,
    suelo: ['#93a4ba', '#b4c2d4'], camino: '#a2a8b4',
    caminos: [[[-120, 0], [-40, -8], [0, 0], [8, -60], [0, -120]], [[0, 0], [60, 20], [120, 0]], [[0, 0], [-40, 50], [-76, 76]]],
    claro: { x: -76, z: 76, r: 22 }, lago: { x: 52, z: 62, r: 16, c: '#a8d8ee' },
    portales: [{ x: -116, z: 0, a: 'norte', tx: 62, tz: 0, n: 'Bastión del Norte' }, { x: 0, z: -116, a: 'fortaleza', tx: 0, tz: 64, n: 'Fortaleza de Hielo' },
      { x: 116, z: 0, a: 'ceniza', tx: -108, tz: 0, n: 'Tierras de Ceniza' }],
    mobs: [['lobo_hielo', 16], ['yeti', 10], ['espectro_nieve', 10], ['golem_hielo', 6], ['yeti_rey', 1, { x: -76, z: 76 }]],
    deco: { pino_osc: 320, roca: 100, arbusto_osc: 220, cristal_hielo: 80, roca_nieve: 100, tronco: 30 },
    spawn: [-108, 0] },
  fortaleza: { n: 'Fortaleza de Hielo', tipo: 'mazmorra', estilo: 'cripta', w: 90, h: 150, seed: 73, amp: 0, lv: '34–40', nieve: .16,
    cielo: ['#1a2a44', '#3a5478'], niebla: ['#2a3c5a', 14, 85], sol: .6, piedra: '#7a8aa8', luz: '#7fd8ff',
    suelo: ['#6a7a90', '#7a8aa0'], camino: '#8a9ab0',
    caminos: [[[0, 75], [0, -75]]],
    portales: [{ x: 0, z: 70, a: 'picos', tx: 0, tz: -108, n: 'Cumbres de Escarcha' }],
    mobs: [['esque_hielo', 14], ['golem_hielo', 6], ['espectro_nieve', 10], ['lyra_hielo', 1, { x: 0, z: -58 }]],
    deco: { pilar: 26, vela: 30, hueso: 40, sarcofago: 8, lapida: 10 },
    spawn: [0, 62] },
  ceniza: { n: 'Tierras de Ceniza', tipo: 'campo', w: 240, h: 240, seed: 79, amp: 4, lv: '38–44', nieve: .45, nieveC: '#8a807a',
    cielo: ['#4a3030', '#c07848'], niebla: ['#6a4434', 35, 160], sol: .9,
    suelo: ['#3c3634', '#544842'], sueloTipo: 'ceniza', grietas: 90, camino: '#7a6a60',
    caminos: [[[-120, 0], [-40, 10], [0, 0], [0, -120]], [[0, 0], [60, 40], [110, 60]]],
    lago: { x: -52, z: -52, r: 18, c: '#ff5a1a', lava: 1 },
    portales: [{ x: -116, z: 0, a: 'picos', tx: 108, tz: 0, n: 'Cumbres de Escarcha' }, { x: 0, z: -116, a: 'forja', tx: 0, tz: 64, n: 'Forja del Dragón' }],
    mobs: [['salamandra', 16], ['diablillo', 12], ['murci_fuego', 10], ['golem_magma', 6]],
    deco: { roca_ceniza: 120, arbol_quemado: 120, arbusto_ceniza: 160, cristal_lava: 40, tronco_q: 40 },
    spawn: [-108, 0] },
  forja: { n: 'Forja del Dragón', tipo: 'mazmorra', estilo: 'gruta', w: 110, h: 150, seed: 83, amp: 0, lv: '44–50',
    cielo: ['#3a140a', '#7a3016'], niebla: ['#5a2414', 26, 115], sol: 1.05, luces: ['#ff7a2f', '#ffb03a'], roca: '#7a5448',
    suelo: ['#4a3834', '#5a443c'], camino: '#6a4436',
    caminos: [[[0, 75], [0, -75]]],
    portales: [{ x: 0, z: 70, a: 'ceniza', tx: 0, tz: -108, n: 'Tierras de Ceniza' }],
    mobs: [['diablillo', 12], ['golem_magma', 8], ['salamandra', 10], ['dragon', 1, { x: 0, z: -58 }]],
    deco: { cristal_lava: 60, estalag_fuego: 50, roca_ceniza: 50 },
    spawn: [0, 62] },
};
// Por dónde se llega de un mapa a otro (para la caminata automática).
function rutaMapas(de, a) {
  if (de === a) return [de];
  const prev = { [de]: null }, q = [de];
  while (q.length) { const m = q.shift(); for (const p of MAPAS[m].portales) if (!(p.a in prev)) { prev[p.a] = m; q.push(p.a) } }
  if (!(a in prev)) return null;
  const r = [a]; let c = a; while (prev[c]) { c = prev[c]; r.unshift(c) } return r;
}
// Dónde vive cada monstruo (primer mapa que lo tiene).
const MOB_MAPA = {};
for (const [k, m] of Object.entries(MAPAS)) for (const e of m.mobs || []) if (!MOB_MAPA[e[0]]) MOB_MAPA[e[0]] = k;

// ---------- utilidades ----------
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
// ARTE.md: el mundo usa sombreado estándar, sin rampas toon (se leían «animadas»).
const LMC = {};
function LM(hex, o) { const k = hex + JSON.stringify(o || {}); if (LMC[k]) return LMC[k]; const m = new T.MeshStandardMaterial(Object.assign({ roughness: .84, metalness: 0 }, o || {})); m.color = new T.Color(hex).convertSRGBToLinear(); if (o && o.emissive) m.emissive = new T.Color(o.emissive).convertSRGBToLinear(); m.userData.done = 1; m.userData.lin = 1; return LMC[k] = m }
// adoquines con relieve real (graficos.js RELIEVE): rep = cuántas veces se repite la textura de 4 m
function adoquinMt(col, rep) {
  if (typeof RELIEVE === 'undefined') return LMt(texStone(col, 14));
  const t = RELIEVE.adoquin(), map = t.map.clone(), nm = t.normalMap.clone(); const r = Array.isArray(rep) ? rep : [rep, rep];
  map.needsUpdate = nm.needsUpdate = true; map.repeat.set(r[0], r[1]); nm.repeat.set(r[0], r[1]);
  const m = new T.MeshStandardMaterial({ map, normalMap: nm, normalScale: new T.Vector2(1.1, 1.1), roughness: .82, metalness: 0, envMap: envMap(), envMapIntensity: .3 });
  m.color.set(col).multiplyScalar(.93); m.color.lerp(new T.Color('#c08a5a'), .12);; /* la textura es neutra: aquí toma el tono de cada calle */ m.userData.done = 1; m.userData.lin = 1; detail(m, .62, .62); return m;
}
function LMt(map, o) { map = map.clone(); map.needsUpdate = true; const m = new T.MeshStandardMaterial(Object.assign({ roughness: .9, metalness: 0, map }, o || {})); map.encoding = T.sRGBEncoding; if (!(o && o.color)) m.color.setScalar(.7); m.userData.done = 1; m.userData.lin = 1; detail(m, .5, .22); return m }
function distSeg(px, pz, a, b) { const dx = b[0] - a[0], dz = b[1] - a[1], L = dx * dx + dz * dz; let t = L ? ((px - a[0]) * dx + (pz - a[1]) * dz) / L : 0; t = Math.max(0, Math.min(1, t)); const x = a[0] + dx * t - px, z = a[1] + dz * t - pz; return Math.sqrt(x * x + z * z) }
function distCaminos(mp, x, z) { let d = 1e9; for (const c of mp.caminos) for (let i = 0; i < c.length - 1; i++) d = Math.min(d, distSeg(x, z, c[i], c[i + 1])); return d }
const MX = (x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, ry = 0, rx = 0, rz = 0) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(sx, sy, sz));

// ---------- texturas pintadas (suelos de piedra) ----------
const WTX = {};
function wtex(key, w, h, fn, rep) { if (WTX[key]) return WTX[key]; const t = canvasTex(w, h, fn); t.wrapS = t.wrapT = T.RepeatWrapping; if (rep) t.repeat.set(rep[0], rep[1]); t.encoding = T.sRGBEncoding; t.anisotropy = 8; return WTX[key] = t }
function speck(g, w, h, n, cols) { for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 1 + Math.random() * 3) } }
// adoquines irregulares con juntas y desgaste
const texStone = (col, k) => wtex('st' + col + k, 512, 512, (g, w, h) => { g.fillStyle = '#' + new T.Color(col).multiplyScalar(.58).getHexString(); g.fillRect(0, 0, w, h); const s = (k || 32) * 2;
  for (let y = 0; y < h; y += s * .6) { let x = -Math.random() * s; const row = Math.round(y / (s * .6)); while (x < w) { const bw = s * (.7 + Math.random() * .6), c = new T.Color(col); c.offsetHSL((Math.random() - .5) * .02, (Math.random() - .5) * .05, (Math.random() - .5) * .1);
    g.fillStyle = '#' + c.getHexString(); const r = 6; g.beginPath(); g.roundRect ? g.roundRect(x + 3, y + 3, bw - 6, s * .6 - 6, r) : g.rect(x + 3, y + 3, bw - 6, s * .6 - 6); g.fill();
    g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(x + 5, y + 4, bw - 10, 3); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(x + 5, y + s * .6 - 8, bw - 10, 3); x += bw } }
  speck(g, w, h, 2500, ['rgba(0,0,0,.08)', 'rgba(255,255,255,.06)']) });
const texTiles = (col, col2) => wtex('tl' + col + col2, 512, 512, (g, w, h) => { const s = 64; for (let y = 0; y < h; y += s) for (let x = 0; x < w; x += s) { const c = new T.Color((x / s + y / s) % 2 ? col : col2); c.offsetHSL(0, 0, (Math.random() - .5) * .06); g.fillStyle = '#' + c.getHexString(); g.fillRect(x, y, s, s); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 3; g.strokeRect(x + 1.5, y + 1.5, s - 3, s - 3);
  g.strokeStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.moveTo(x + 8, y + s / 2); g.lineTo(x + s / 2, y + 8); g.lineTo(x + s - 8, y + s / 2); g.lineTo(x + s / 2, y + s - 8); g.closePath(); g.stroke() } speck(g, w, h, 1800, ['rgba(0,0,0,.1)', 'rgba(255,255,255,.05)']) });
// Detalle del suelo: ruido en coordenadas de mundo que mancha el color (pasto con matices, arena con vetas). Sin texturas extra.
function detail(m, sc, amt) {
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => { prev && prev.call(m, s, r);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <project_vertex>', '#include <project_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vWP;
float hnz(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnz(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hnz(i), hnz(i + vec2(1, 0)), f.x), mix(hnz(i + vec2(0, 1)), hnz(i + vec2(1, 1)), f.x), f.y); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
{ vec2 q = vWP.xz * ${sc.toFixed(3)}; float n = vnz(q * .18) * .45 + vnz(q) * .3 + vnz(q * 3.7) * .25; diffuseColor.rgb *= 1.0 + (n - .5) * ${amt.toFixed(3)}; diffuseColor.rgb *= mix(vec3(1.), vec3(1.05, .95, .84), smoothstep(.42, .20, n) * ${(amt > .5 ? .9 : 0).toFixed(2)}); }`) };
  m.customProgramCacheKey = () => 'det' + sc + '_' + amt; return m;
}

// Atlas de hojas (2×2): racimo de roble, racimo de roble 2, rama de agujas de pino, hojitas de arbusto.
// Hojas en gris claro con nervadura y borde oscuro: el color de vértice de la pieza las tiñe de verde/otoño/nieve.
let _hojas = null;
function hojasTex() {
  if (_hojas) return _hojas;
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d');
  let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const hoja = (x, y, a, L, W, v) => { g.save(); g.translate(x, y); g.rotate(a);
    const gr = g.createLinearGradient(0, 0, L, 0); gr.addColorStop(0, `rgb(${v * .62 | 0},${v * .62 | 0},${v * .6 | 0})`); gr.addColorStop(.6, `rgb(${v | 0},${v | 0},${v * .96 | 0})`); gr.addColorStop(1, `rgb(${v * .85 | 0},${v * .85 | 0},${v * .82 | 0})`);
    g.fillStyle = gr; g.strokeStyle = 'rgba(30,34,24,.55)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, 0);
    g.bezierCurveTo(L * .25, -W * .7, L * .7, -W * .55, L, 0); g.bezierCurveTo(L * .7, W * .55, L * .25, W * .7, 0, 0); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(40,44,30,.5)'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(2, 0); g.lineTo(L * .92, 0); for (let k = 1; k < 4; k++) { const t = k / 4 * L; g.moveTo(t, 0); g.lineTo(t + L * .14, -W * .3); g.moveTo(t, 0); g.lineTo(t + L * .14, W * .3) } g.stroke();
    g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.ellipse(L * .45, -W * .18, L * .25, W * .12, 0, 0, 7); g.fill(); g.restore() };
  const celda = (ix, iy, fn) => { g.save(); g.beginPath(); g.rect(ix * 256 + 2, iy * 256 + 2, 252, 252); g.clip(); g.translate(ix * 256 + 128, iy * 256 + 128); fn(); g.restore() };
  const racimo = (n, L0, W0) => { g.strokeStyle = 'rgb(70,60,50)'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 110); g.quadraticCurveTo(-10, 40, 0, -40); g.stroke();
    for (let i = 0; i < n; i++) { const r = Math.sqrt(rnd()) * 78, a = rnd() * 6.283, x = Math.cos(a) * r, y = Math.sin(a) * r * .9; const ang = Math.atan2(y, x) + (rnd() - .5) * 1.1;
      hoja(x - Math.cos(ang) * 10, y - Math.sin(ang) * 10, ang, L0 * (.8 + rnd() * .4), W0 * (.8 + rnd() * .4), 150 + rnd() * 105) } };
  celda(0, 1, () => racimo(46, 50, 21)); celda(1, 1, () => racimo(40, 44, 24));  // (flipY=false: la fila de abajo del canvas = celdas 0 y 1 de Blender)
  celda(0, 0, () => { // agujas: rama que cuelga con manojos a ambos lados
    for (let b = 0; b < 3; b++) { const ox = (b - 1) * 60, oy = (b - 1) * 20; g.strokeStyle = 'rgb(80,64,52)'; g.lineWidth = 4; g.beginPath(); g.moveTo(-110 + ox * .3, -90 + oy); g.quadraticCurveTo(0 + ox * .2, -30 + oy, 100 + ox * .2, 80 + oy); g.stroke();
      for (let i = 0; i < 70; i++) { const t = rnd(), x = -110 + 210 * t + ox * .25, y = -90 + 170 * t * t + oy, s = rnd() < .5 ? -1 : 1, a = .9 + .6 * t + s * (.8 + rnd() * .5), L = 22 + rnd() * 22, v = 140 + rnd() * 110;
        g.strokeStyle = `rgb(${v | 0},${v | 0},${v * .95 | 0})`; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke() } } });
  celda(1, 0, () => { for (let i = 0; i < 90; i++) { const r = Math.sqrt(rnd()) * 96, a = rnd() * 6.283; hoja(Math.cos(a) * r, Math.sin(a) * r, rnd() * 6.283, 20 + rnd() * 10, 13 + rnd() * 5, 150 + rnd() * 105) } });
  _hojas = new T.CanvasTexture(c); _hojas.encoding = T.sRGBEncoding; _hojas.anisotropy = 4; _hojas.flipY = false; return _hojas;
}

// ---------- piezas de Blender ----------
const KIT_VER = 53;  // súbelo al reconstruir los kits para que el navegador no use la copia vieja
const KIT = (() => {
  const kits = {}, parts = {}, boxes = {}, tints = {}, WIND = { value: 0 };
  const loader = new T.GLTFLoader(), draco = new T.DRACOLoader(); draco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.4.1/'); loader.setDRACOLoader(draco);
  const NAMES = ['ciudad', 'natura', 'desierto', 'cripta', 'gruta', 'templo'];
  const mats = n => Array.isArray(n.material) ? n.material : [n.material];
  // viento: las copas, el pasto y las telas se mecen (con fase según su lugar en el mundo)
  const SNOW = { value: 0 }, SNOWC = { value: new T.Color(.82, .87, .94) };
  function windify(m, amp, h0) {
    m.onBeforeCompile = s => { s.uniforms.uWind = WIND; s.vertexShader = 'uniform float uWind;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
{ vec3 o = modelMatrix[3].xyz;
#ifdef USE_INSTANCING
  o += instanceMatrix[3].xyz;
#endif
  float hh = clamp(transformed.y - ${h0.toFixed(2)}, 0.0, 3.0); float ph = uWind * 1.6 + o.x * .21 + o.z * .17;
  transformed.x += (sin(ph) + .4 * sin(ph * 2.3 + 1.0)) * hh * ${amp.toFixed(3)}; transformed.z += cos(ph * .8 + 1.3) * hh * ${(amp * .6).toFixed(3)}; }`) };
    m.customProgramCacheKey = () => 'wind' + amp + h0;
  }
  const HUECO = { value: new T.Vector4(0, 0, -20, 0) };   // centro del héroe en coordenadas de cámara y radio (0 = apagado)
  function prepMat(m) {
    if (m.userData.done) return; m.userData.done = 1; m.userData.lin = 1;
    const env = envMap(); m.envMap = env; m.envMapIntensity = m.metalness > .5 ? 1.3 : .35;
    // ARTE.md §5: en el mundo no hay blanco puro; la piedra y el yeso claros se quedan en tonos medios para no quemarse con el sol
    // (antes se aplicaba al multiplicador blanco de los materiales con color por vértice y dejaba TODO al 36 %: rocas negras, troncos apagados)
    const capVC = m.vertexColors && m.color && m.color.r > .9 && m.color.g > .9 && m.color.b > .9 && !/luz|agua|cristal|follaje|hoja/.test(m.name);
    if (!capVC && m.color && !/luz|agua|cristal|follaje|hoja/.test(m.name)) { const l = m.color.r * .2126 + m.color.g * .7152 + m.color.b * .0722; if (l > .36) m.color.multiplyScalar(.36 / l) }
    if (/agua/.test(m.name)) { m.transparent = true; m.depthWrite = false; m.opacity = .78; m.envMapIntensity = 1.2 }
    if (/luz/.test(m.name)) { m.toneMapped = false }
    if (/cristal/.test(m.name)) { // cada cristal brilla con su propio color (emisión × color de vértice/instancia)
      m.emissive = new T.Color(1, 1, 1); m.emissiveIntensity = .75; m.envMapIntensity = 1.4; m.roughness = .15;
      m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('vec3 totalEmissiveRadiance = emissive;', 'vec3 totalEmissiveRadiance = emissive * vColor.rgb;') }; m.customProgramCacheKey = () => 'cristalvc' }
    if (/hoja|copa/.test(m.name)) windify(m, .02, 1.2);
    if (/follaje/.test(m.name)) { m.map = hojasTex(); m.alphaTest = .42; m.alphaToCoverage = true; m.side = T.DoubleSide; m.transparent = false; m.roughness = .78; m.envMapIntensity = .25;
      m.userData.depth = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: m.map, alphaTest: .42 }); windify(m, .035, .9) }
    if (/tela/.test(m.name)) windify(m, .045, .05);
    if (!/luz|agua|cristal/.test(m.name)) { const prev = m.onBeforeCompile, pk = m.customProgramCacheKey;
      m.onBeforeCompile = (sh, r) => { prev && prev.call(m, sh, r); sh.uniforms.uSnow = SNOW; sh.uniforms.uSnowC = SNOWC;
        sh.fragmentShader = 'uniform float uSnow; uniform vec3 uSnowC;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>' + (capVC ? '\n{ float lw = dot(diffuseColor.rgb, vec3(.2126, .7152, .0722)); diffuseColor.rgb *= min(1., .4 / max(lw, 1e-3)); }' : '')).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ float sk = ${/follaje|hoja/.test(m.name) ? 'uSnow * (.52 + .34 * smoothstep(-.2, .9, dot(normal, normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz))))' : 'uSnow * smoothstep(.22, .62, dot(normal, normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz)))'}; diffuseColor.rgb = mix(diffuseColor.rgb, uSnowC, sk); }`) };
      const fo = /follaje|hoja/.test(m.name) ? 'f' : ''; m.customProgramCacheKey = () => (pk ? pk.call(m) : '') + '|nieve' + fo + (capVC ? 'c' : '') }
    if (typeof DETALLE === 'function' && !/luz|agua|copa|follaje/.test(m.name)) {
      // follaje sin microrrelieve: tarjetas con transparencia, lo que más píxeles pinta (el color ya varía por vértice e instancia)
      if (/hoja/.test(m.name)) DETALLE(m, { bump: .45, freq: 4.5, col: .2, rough: .2 });
      else if (/cristal/.test(m.name)) DETALLE(m, { bump: .15, freq: 3, col: .05, rough: .1 });
      else if (/tela/.test(m.name)) DETALLE(m, { bump: .07, freq: 4.5, col: .1, rough: .12, grime: 1 });
      else if (/k_vc/.test(m.name) && typeof PIEDRA === 'function') PIEDRA(m);   // piedra y madera: grano real con relieve (antes manchas de medio metro, «camuflaje»)
      else DETALLE(m, { bump: .22, freq: 7, col: .14, rough: .28 });  // tejas, metal: grano fino, sin manchones
    }
    if (/copa/.test(m.name) && typeof COPA === 'function' && !/copavieja/.test(location.search)) COPA(m);
    else if (/copa/.test(m.name)) { const pv = m.onBeforeCompile, pc = m.customProgramCacheKey;
      m.onBeforeCompile = (sh, r) => { pv && pv.call(m, sh, r);
        sh.vertexShader = 'varying vec3 vCo;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvCo = position;');
        sh.fragmentShader = `varying vec3 vCo;
float ch3(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float cn3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(mix(ch3(i), ch3(i + vec3(1,0,0)), f.x), mix(ch3(i + vec3(0,1,0)), ch3(i + vec3(1,1,0)), f.x), f.y), mix(mix(ch3(i + vec3(0,0,1)), ch3(i + vec3(1,0,1)), f.x), mix(ch3(i + vec3(0,1,1)), ch3(i + vec3(1,1,1)), f.x), f.y), f.z); }
` + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
{ float a = cn3(vCo * 5.5), b = cn3(vCo * 12.); float h = smoothstep(.25, .75, a * .5 + b * .5);   /* pinceladas suaves: con borde duro parecía camuflaje */
  diffuseColor.rgb *= mix(vec3(.62, .75, .58), vec3(.8, .87, .62), h); }`) };
      m.customProgramCacheKey = () => (pc ? pc.call(m) : '') + '|copa' }
    // follaje estilizado: la luz atraviesa las hojas (contraluz cálido) y la copa nunca cae a negro
    if (/follaje|hoja/.test(m.name)) { const prev = m.onBeforeCompile, pk = m.customProgramCacheKey;
      m.onBeforeCompile = (sh, r) => { prev && prev.call(m, sh, r);
        sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
{ vec3 fVd = normalize(vViewPosition); float fUp = clamp(dot(normal, normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz)) * .5 + .5, 0., 1.);
  reflectedLight.indirectDiffuse += diffuseColor.rgb * (.20 + .28 * fUp) * vec3(1., 1.04, .9);
  #if NUM_DIR_LIGHTS > 0
    float fBl = pow(clamp(dot(fVd, directionalLights[0].direction) * -1. * .5 + .5, 0., 1.), 2.);
    reflectedLight.indirectDiffuse += diffuseColor.rgb * directionalLights[0].color * fBl * .22 * vec3(1.1, 1.05, .7);
  #endif
}`) };
      m.customProgramCacheKey = () => (pk ? pk.call(m) : '') + '|transl' }
    m.needsUpdate = true;
    if (!/agua/.test(m.name)) hueco(m);
  }
  const hueco = m => { const pv = m.onBeforeCompile, pk = m.customProgramCacheKey;   // hueco: lo que queda entre la cámara y el héroe se deshace en puntitos (casas, muros, copas)
      m.onBeforeCompile = (sh, r) => { pv && pv.call(m, sh, r); sh.uniforms.uHueco = HUECO;
        sh.fragmentShader = 'uniform vec4 uHueco;\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
{ vec3 hf = -vViewPosition; float ht = dot(hf, uHueco.xyz) / max(dot(uHueco.xyz, uHueco.xyz), 1e-3);
  if (uHueco.w > 0. && ht < .93) { float hd = length(hf - uHueco.xyz * ht) / max(ht, .02) / uHueco.w;   // y lo que está pegado a la cámara (un techo, una copa) se deshace entero
    if (min(smoothstep(.62, 1., hd), smoothstep(.4, .68, length(hf) / length(uHueco.xyz))) < fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * .98 + .01) discard; } }`) };
      m.customProgramCacheKey = () => (pk ? pk.call(m) : '') + '|hueco'; m.needsUpdate = true };
  // copas: el GLB trae normal y color por cara (se veían facetadas); se promedian por posición (2026-12-16)
  function alisar(geo) {
    const p = geo.attributes.position, n = geo.attributes.normal, c = geo.attributes.color, N = p.count, h = new Map(), id = new Int32Array(N), ac = [];
    for (let i = 0; i < N; i++) { const k = Math.round(p.getX(i) * 500) + '_' + Math.round(p.getY(i) * 500) + '_' + Math.round(p.getZ(i) * 500); let j = h.get(k); if (j == null) { j = ac.length; h.set(k, j); ac.push([0, 0, 0, 0, 0, 0, 0]) }
      id[i] = j; const a = ac[j]; a[0] += n.getX(i); a[1] += n.getY(i); a[2] += n.getZ(i); if (c) { a[3] += c.getX(i); a[4] += c.getY(i); a[5] += c.getZ(i) } a[6]++ }
    for (let i = 0; i < N; i++) { const a = ac[id[i]], l = Math.hypot(a[0], a[1], a[2]) || 1; n.setXYZ(i, a[0] / l, a[1] / l, a[2] / l); if (c) { c.setX(i, a[3] / a[6]); c.setY(i, a[4] / a[6]); c.setZ(i, a[5] / a[6]) } }
    n.needsUpdate = true; if (c) c.needsUpdate = true;
  }
  // los kits de cada región (MAPAS[id].kits) se bajan recién al viajar hacia allá
  const falta = id => ((MAPAS[id] || {}).kits || []).filter(k => !kits[k]);
  async function load(L = NAMES) {
    await Promise.all(L.map(k => kits[k] ? 0 : new Promise(res => loader.load('modelos/mundo/kit_' + k + '.glb?v=' + KIT_VER, g => {
      const o = {}; for (const n of g.scene.children) { n.updateMatrixWorld(true); n.traverse(c => { if (c.isMesh) { c.geometry.userData.kit = 1; mats(c).forEach(prepMat); if (mats(c).some(m => /copa/.test(m.name)) || /palmera/.test(n.name) && mats(c).some(m => /tela/.test(m.name))) alisar(c.geometry) } }); if (n.name === 'jardinera') sinBolas(n); o[n.name] = n }
      kits[k] = o; res() }, null, e => { console.warn('kit', k, e); kits[k] = {}; res() }))));
  }
  // jardinera: las bolas de color que traía encima parecían plástico; se quitan (todo triángulo que asoma sobre la tierra) y el mapa le planta flores de verdad
  function sinBolas(n) { n.traverse(c => { if (!c.isMesh) return; const g = c.geometry, P = g.attributes.position, ix = g.index; if (!ix) return; g.computeBoundingBox(); const e = c.matrixWorld.elements, v = new T.Vector3(), I = [], C = g.attributes.color;
    const alto = i => v.fromBufferAttribute(P, i).applyMatrix4(c.matrixWorld).y - (n.position.y || 0), rad = i => { v.fromBufferAttribute(P, i).applyMatrix4(c.matrixWorld); return Math.hypot(v.x - n.position.x, v.z - n.position.z) };
    for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i), b = ix.getX(i + 1), d = ix.getX(i + 2), r = Math.max(rad(a), rad(b), rad(d)), h = Math.max(alto(a), alto(b), alto(d)); let mx = 0, mn = 1; if (C) for (const q of [C.getX(a), C.getY(a), C.getZ(a)]) { mx = Math.max(mx, q); mn = Math.min(mn, q) }
      if (r < 1.36 && (h > .74 || mx - mn > .12 && h > .5 && mx > .1)) continue; I.push(a, b, d) }
    g.setIndex(I) }) }
  function get(kit, name) { return (kits[kit] || {})[name] }
  // [geometría, material, matriz relativa] de cada malla de la pieza (para instanciar)
  // 2026-12-17: las copas y flores del kit traen esferas de miles de triángulos que, repetidas cientos de veces, hundían los fps.
  // Se juntan los vértices que caen en la misma casilla y se botan los triángulos que quedan sin área.
  function aliviana(geo, c) {
    const A = geo.attributes, P = A.position, ix = geo.index, n = ix ? ix.count : P.count, cel = new Map(), de = new Int32Array(P.count), sum = {}; let k = 0;
    for (let i = 0; i < P.count; i++) { const q = Math.round(P.getX(i) / c) + ',' + Math.round(P.getY(i) / c) + ',' + Math.round(P.getZ(i) / c); let v = cel.get(q); if (v === undefined) cel.set(q, v = k++); de[i] = v }
    const peso = new Float32Array(k); for (let i = 0; i < P.count; i++) peso[de[i]]++;
    const g = new T.BufferGeometry(); for (const a in A) { const t = A[a], d = t.itemSize, src = t.isInterleavedBufferAttribute ? null : t.array, esc = t.normalized ? 1 / ({ Uint8Array: 255, Uint16Array: 65535, Int8Array: 127, Int16Array: 32767 }[(src || t.data.array).constructor.name] || 1) : 1, o = new Float32Array(k * d), L = ['getX', 'getY', 'getZ', 'getW'];
      for (let i = 0; i < P.count; i++) for (let j = 0; j < d; j++) o[de[i] * d + j] += t[L[j]](i) * esc / peso[de[i]]; g.setAttribute(a, new T.BufferAttribute(o, d)) }
    const I = [], ya = new Set(); for (let i = 0; i < n; i += 3) { const a = de[ix ? ix.getX(i) : i], b = de[ix ? ix.getX(i + 1) : i + 1], d = de[ix ? ix.getX(i + 2) : i + 2]; if (a === b || b === d || a === d) continue; const q = [a, b, d].sort((x, y) => x - y).join(); if (ya.has(q)) continue; ya.add(q); I.push(a, b, d) }
    g.setIndex(I); g.normalizeNormals(); g.userData = geo.userData; g.computeBoundingBox(); g.computeBoundingSphere(); return g;
  }
  const livianas = new Map();
  function ligera(kit, name, geo, mat) {
    if (kit !== 'natura' || /^pino/.test(name)) return geo;   // los pinos ya vienen livianos: juntarles vértices les rompía la punta
    const ma = mat.name || '', cop = /copa/.test(ma), flor = /^flor/.test(name); if (!cop && !(flor && /vc/.test(ma)) && !(/^(arbusto|roca)/.test(name) && /vc/.test(ma))) return geo;
    if (livianas.has(geo)) return livianas.get(geo); geo.computeBoundingBox(); const z = geo.boundingBox.getSize(new T.Vector3()), D = Math.max(z.x, z.y, z.z);
    const g = aliviana(geo, flor ? .042 : /^roca/.test(name) ? D * .065 : cop ? Math.max(.2, D * .075) : .1); livianas.set(geo, g); return g;
  }
  function partsOf(kit, name) {
    const key = kit + '/' + name; if (parts[key]) return parts[key]; const t = get(kit, name), out = [];
    if (t) { const inv = new T.Matrix4().copy(t.matrixWorld).invert(); t.traverse(c => { if (c.isMesh) out.push([ligera(kit, name, c.geometry, c.material), c.material, new T.Matrix4().multiplyMatrices(inv, c.matrixWorld)]) }) }
    if (t) parts[key] = out; return out;
  }
  function box(kit, name) { const key = kit + '/' + name; if (boxes[key]) return boxes[key]; const t = get(kit, name); if (!t) return new T.Box3(); const b = new T.Box3(); if (t) { const p = t.position.clone(); t.position.set(0, 0, 0); t.updateMatrixWorld(true); b.setFromObject(t); t.position.copy(p); t.updateMatrixWorld(true) } return boxes[key] = b }
  // copia teñida de un material (tejas, telas o la piedra entera)
  function tint(m, hex) {
    const key = m.uuid + hex; if (tints[key]) return tints[key]; const c = m.clone(), [hx, f] = String(hex).split('*'); c.color = new T.Color(hx).convertSRGBToLinear(); if (f) c.color.multiplyScalar(+f); /* '#rrggbb*1.6' además aclara */ c.userData = Object.assign({}, m.userData);
    if (/cristal/.test(m.name)) { c.vertexColors = false; c.emissive = c.color.clone(); c.emissiveIntensity = Math.max(1, m.emissiveIntensity || 1); c.onBeforeCompile = () => {}; c.customProgramCacheKey = () => 'cristaltint' }
    else { c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey }
    return tints[key] = c;
  }
  const TEJA0 = { iglesia: '#40557e', forja: '#8a5040', pozo: '#7a4e36' };   // tejado de lo que se coloca sin color propio (antes quedaba blanco)
  function sinPintar(g) { if (g.userData.gris != null) return g.userData.gris; const a = g.attributes.color; let d = 0, k = 0; if (a) for (let i = 0; i < a.count; i += Math.max(1, a.count >> 6), k++) d += Math.max(a.getX(i), a.getY(i), a.getZ(i)) - Math.min(a.getX(i), a.getY(i), a.getZ(i)); return g.userData.gris = !a || d / k < .05 }
  const CHICAS = new Set(['barril', 'caja', 'banco', 'estandarte', 'huesos', 'lapida', 'concha']);
  // coloca una pieza. o: { y, s (escala o [x,y,z]), teja, tela, vc (tiñe la piedra/madera), sombra }
  function put(p, kit, name, x, z, ry = 0, o = {}) {
    const t = get(kit, name); if (!t) return null; const c = t.clone(); c.name = name; c.position.set(x, o.y || 0, z); c.rotation.set(0, ry, 0);
    const s = o.s || 1; Array.isArray(s) ? c.scale.set(...s) : c.scale.setScalar(s);
    const sombra = o.sombra ?? !CHICAS.has(name);
    c.traverse(n => { if (!n.isMesh) return; n.castShadow = sombra; n.receiveShadow = true; if (n.material && n.material.userData && n.material.userData.depth) n.customDepthMaterial = n.material.userData.depth;
      if (!o.teja && !Array.isArray(n.material) && /teja/.test(n.material.name) && sinPintar(n.geometry)) { n.material = tint(n.material, TEJA0[name] || '#486284'); return }
      if (o.teja || o.tela || o.vc || o.cristal) { const ms = mats(n).map(m => /teja/.test(m.name) && o.teja ? tint(m, o.teja) : /tela/.test(m.name) && o.tela ? tint(m, o.tela) : /k_vc/.test(m.name) && o.vc ? tint(m, o.vc) : /cristal/.test(m.name) && o.cristal ? tint(m, o.cristal) : m); n.material = Array.isArray(n.material) ? ms : ms[0] } });
    p.add(c); return c;
  }
  // cada grupo de piezas repetidas usa una envoltura liviana de la misma malla, con su propia esfera; al salir del mapa se guardan y se vuelven a usar
  const usadas = [], libres = new Map();
  function envuelve(geo) { const L = libres.get(geo); let g = L && L.pop(); if (!g) { g = new T.BufferGeometry(); for (const a in geo.attributes) g.setAttribute(a, geo.attributes[a]); g.setIndex(geo.index); g.groups = geo.groups; g.userData = geo.userData } if (geo.userData.kit) usadas.push([geo, g]); return g }
  function recicla() { for (const [geo, g] of usadas) (libres.get(geo) || libres.set(geo, []).get(geo)).push(g); usadas.length = 0 }
  return { envuelve, recicla, HUECO, hueco, load, falta, get, parts: partsOf, box, put, tint, WIND, SNOW, SNOWC, ready: () => NAMES.every(k => kits[k]) };
})();

// qué pieza usa cada tipo de decoración: [kit, piezas, radio de choque, escala [min,max], tinte, alto (se oculta si tapa al héroe), sombra]
const DECO = {
  roble: ['natura', ['roble1', 'roble2', 'roble3'], .55, [.7, 1.12], null, 1, 1],
  roble_osc: ['natura', ['roble_oscuro'], .55, [.8, 1.25], null, 1, 1],
  pino: ['natura', ['pino1', 'pino2'], .45, [.6, 1], '#f2e2cc', 1, 1],
  pino_osc: ['natura', ['pino_oscuro', 'pino2', 'pino1'], .45, [.52, 1.02], '#f0dcc4', 1, 1],
  arbusto: ['natura', ['arbusto1', 'arbusto2'], 0, [.7, 1.3], null, 0, 1],
  arbusto_osc: ['natura', ['arbusto_oscuro'], 0, [.7, 1.4], null, 0, 1],
  arbusto_seco: ['natura', ['arbusto1'], 0, [.45, .85], '#c09048', 0, 1],
  roca: ['natura', ['roca1', 'roca2', 'roca3'], .8, [.5, 1.6], null, 0, 1],
  flor: ['natura', ['flor1', 'flor2', 'flor3', 'flor4'], 0, [.8, 1.5], null, 0, 0],
  pasto: ['natura', ['pasto'], 0, [.8, 1.6], null, 0, 0],
  pasto_osc: ['natura', ['pasto_oscuro'], 0, [.8, 1.7], null, 0, 0],
  pasto_seco: ['natura', ['pasto'], 0, [.6, 1.2], '#f0c068', 0, 0],
  hongo: ['natura', ['hongo'], 0, [.7, 1.8], '#7a4ad8', 0, 0],
  tronco: ['natura', ['tronco'], .6, [.8, 1.2], null, 0, 1],
  ruina: ['natura', ['ruina1', 'ruina2'], .9, [.9, 1.3], null, 0, 1],
  palmera: ['desierto', ['palmera1', 'palmera2'], .35, [.8, 1.2], null, 1, 1],
  cactus: ['desierto', ['cactus'], .45, [.7, 1.3], null, 0, 1],
  roca_arena: ['desierto', ['roca_arena1', 'roca_arena2'], .9, [.6, 1.3], null, 0, 1],
  cristal: ['gruta', ['cristal1', 'cristal2', 'cristal3'], .5, [.7, 1.7], null, 0, 1],
  estalagmita: ['gruta', ['estalagmita1', 'estalagmita2'], .6, [.8, 1.6], null, 1, 1],
  roca_cueva: ['gruta', ['roca_cueva'], .9, [1, 2.6], null, 0, 1],
  coral: ['templo', ['coral1', 'coral2', 'coral3'], 0, [.8, 1.9], null, 0, 1],
  alga: ['templo', ['alga'], 0, [.8, 1.6], null, 0, 0],
  concha: ['templo', ['concha'], 0, [.6, 1.3], null, 0, 0],
  columna: ['templo', ['columna_templo', 'columna_rota'], .7, [.9, 1.2], null, 1, 1],
  roca_mar: ['templo', ['roca_mar'], .8, [.8, 2.2], null, 0, 1],
  huesos: ['cripta', ['huesos'], 0, [.8, 1.4], null, 0, 0],
  lapida: ['cripta', ['lapida'], .4, [.9, 1.2], null, 0, 1],
  roble_cien: ['natura', ['roble_oscuro'], .55, [.8, 1.3], '#b8cca0', 1, 1],
  junco: ['natura', ['pasto_oscuro'], 0, [1.5, 2.6], '#9aa858', 0, 0],
  hongo_cien: ['natura', ['hongo'], 0, [.8, 2.4], '#86b82e', 0, 0],
  cristal_hielo: ['gruta', ['cristal1', 'cristal2'], .5, [.6, 1.4], '#bfeaff', 0, 1],
  roca_nieve: ['natura', ['roca1', 'roca2', 'roca3'], .5, [.3, .8], '#c8d4e0', 0, 1],
  roca_ceniza: ['natura', ['roca1', 'roca2', 'roca3'], .8, [.6, 2], '#5a4a46', 0, 1],
  arbol_quemado: ['natura', ['quemado1', 'quemado2'], .32, [.8, 1.35], null, 1, 1],
  arbusto_ceniza: ['natura', ['arbusto1'], 0, [.5, .9], '#5a4030', 0, 1],
  cristal_lava: ['gruta', ['cristal1', 'cristal3'], .5, [.7, 1.6], '#ff4a0a', 0, 1],
  pasto_ceniza: ['natura', ['pasto'], 0, [.5, 1], '#4a3e38', 0, 0],
  estalag_fuego: ['gruta', ['estalagmita1', 'estalagmita2'], .6, [.8, 1.6], '#8a5a4a', 1, 1],
  tronco_q: ['natura', ['tronco'], .6, [.8, 1.2], '#3a2e2a', 0, 1],
};

// ---------- piezas animadas que no vienen del kit ----------
function portalVis(p, x, z, y) { const g = grp(p, [x, y, z]); const r1 = runePlane(4.2, new T.Color('#7fd8ff').convertSRGBToLinear(), .9); r1.position.y = .06; g.add(r1);
  for (let i = 0; i < 8; i++) { const s = streak(g, new T.Color('#9fe7ff').convertSRGBToLinear(), 3 + Math.random() * 2, .25); const a = i / 8 * Math.PI * 2; s.position.set(Math.cos(a) * 1.3, 1.8, Math.sin(a) * 1.3); s.rotation.y = -a }
  glow(g, new T.Color('#7fd8ff').convertSRGBToLinear(), 4.5, [0, 1.2, 0], .45); emitter(g, { n: 18, color: '#bff0ff', size: .14, area: 1.2, h: 3.2, sp: 1.3, sway: .04 });
  ticks.push(t => { r1.rotation.z = t * .6 }); return g }
let _lava = null;
function texLava() {
  // lava: río naranja con placas de costra grandes y redondeadas; las juntas brillan. Sin manchas tipo leopardo.
  if (_lava) return _lava; const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d');
  let sd = 3; const r = (a, b) => a + ((sd = (sd * 16807) % 2147483647) / 2147483647) * (b - a);
  const tod = f => { for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) f(ox, oy) };
  x.fillStyle = '#ff5a10'; x.fillRect(0, 0, N, N);
  for (let i = 0; i < 40; i++) { const px = r(0, N), py = r(0, N), rr = r(15, 40); tod((ox, oy) => { const g = x.createRadialGradient(px + ox, py + oy, 0, px + ox, py + oy, rr); g.addColorStop(0, 'rgba(255,210,90,.85)'); g.addColorStop(1, 'rgba(255,90,10,0)'); x.fillStyle = g; x.fillRect(px + ox - rr, py + oy - rr, rr * 2, rr * 2) }) }
  // placas: celdas de Voronoi gruesas (puntos en rejilla con jitter), cada una un poco más chica que su celda
  const P = []; for (let gy = 0; gy < 6; gy++) for (let gx = 0; gx < 6; gx++) if (r(0, 1) < .8) P.push([(gx + r(0, 1)) * N / 6, (gy + r(0, 1)) * N / 6]);
  const img = x.getImageData(0, 0, N, N), D = img.data;
  for (let yy = 0; yy < N; yy++) for (let xx = 0; xx < N; xx++) { let d1 = 1e9, d2 = 1e9; for (const [px, py] of P) for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) { const d = Math.hypot(xx - px - ox, yy - py - oy); if (d < d1) { d2 = d1; d1 = d } else if (d < d2) d2 = d }
    const e = d2 - d1 + Math.sin(xx * .09 + yy * .05) * 1.2, k = Math.min(1, Math.max(0, (e - 1.6) / 5)), o = (yy * N + xx) * 4, sh = .75 + .25 * Math.min(1, d1 / 30);
    D[o] = D[o] * (1 - k) + 58 * sh * k; D[o + 1] = D[o + 1] * (1 - k) + 26 * sh * k; D[o + 2] = D[o + 2] * (1 - k) + 16 * sh * k }
  x.putImageData(img, 0, 0);
  _lava = new T.CanvasTexture(c); _lava.wrapS = _lava.wrapT = T.RepeatWrapping; _lava.repeat.set(2, 2); _lava.encoding = T.sRGBEncoding; return _lava;
}
function luzAt(p, x, y, z, col, size, op, flick) { const s = glow(p, new T.Color(col).convertSRGBToLinear(), size, [x, y, z], op); if (flick) { const ph = Math.random() * 9; ticks.push(t => s.material.opacity = op * (.8 + Math.sin(t * flick + ph) * .2)) } return s }

// ---------- murallas con torres y puertas ----------
// gates: { n, s, e, w } = 'abierta' | 'cerrada' | undefined. Las piezas de muro miden 12 m; las puertas 24 m con sus torres.
function murallaK(g, obs, S, gates, o = {}) {
  const sides = [{ k: 'n', ax: 'x', f: -S, ry: Math.PI }, { k: 's', ax: 'x', f: S, ry: 0 }, { k: 'e', ax: 'z', f: S, ry: Math.PI / 2 }, { k: 'w', ax: 'z', f: -S, ry: -Math.PI / 2 }];
  const P = (sd, t) => sd.ax === 'x' ? [t, sd.f] : [sd.f, t];
  for (const sd of sides) {
    const gt = gates[sd.k], ranges = gt ? [[-S, -12], [12, S]] : [[-S, S]];
    for (const [a, b] of ranges) { const n = Math.max(1, Math.round((b - a) / 12)), L = (b - a) / n;
      for (let i = 0; i < n; i++) { const [x, z] = P(sd, a + (i + .5) * L); KIT.put(g, 'ciudad', 'muro', x, z, sd.ry, { s: [L / 12, 1, 1], vc: o.vc }) }
      const [x, z] = P(sd, (a + b) / 2); obs.push(sd.ax === 'x' ? { x, z, hw: (b - a) / 2, hd: 1.5 } : { x, z, hw: 1.5, hd: (b - a) / 2 }) }
    if (gt) { const [x, z] = P(sd, 0); KIT.put(g, 'ciudad', 'puerta', x, z, sd.ry, { vc: o.vc, tela: o.estandarte || '#2f4f9a' });
      for (const t of [-9.5, 9.5]) { const [tx, tz] = P(sd, t); obs.push({ x: tx, z: tz, hw: 2.8, hd: 2.8 }) }
      if (gt === 'cerrada') { obs.push(sd.ax === 'x' ? { x, z, hw: 7, hd: 1.5 } : { x, z, hw: 1.5, hd: 7 }); for (let i = -6; i <= 6; i += .7) { const [bx, bz] = P(sd, i); add(g, cyl(.06, .06, 6, 6), LM('#2a2a32'), [bx, 3, bz], [0, 0, 0], [1, 1, 1], 0) } } }
    for (const t of gt ? [-S / 2 - 6] : [-S / 2, S / 2]) { const [x, z] = P(sd, t); KIT.put(g, 'ciudad', 'torre', x, z, 0, { teja: o.torre || '#3d5c9a', tela: o.estandarte || '#2f4f9a', vc: o.vc }); obs.push({ x, z, r: 3.6 }) }
  }
  for (const [x, z] of [[-S, -S], [S, -S], [-S, S], [S, S]]) { KIT.put(g, 'ciudad', 'torre', x, z, 0, { s: 1.15, teja: o.torre || '#3d5c9a', tela: o.estandarte || '#2f4f9a', vc: o.vc }); obs.push({ x, z, r: 4 }) }
}
// obstáculo rectangular de una pieza girada en múltiplos de 90°
function obsPieza(obs, kit, name, x, z, ry, s = 1, pad = .3) {
  const b = KIT.box(kit, name), cx = (b.min.x + b.max.x) / 2 * s, cz = (b.min.z + b.max.z) / 2 * s, hw = (b.max.x - b.min.x) / 2 * s + pad, hd = (b.max.z - b.min.z) / 2 * s + pad;
  const c = Math.round(Math.cos(ry)), sn = Math.round(Math.sin(ry)); const ox = cx * c + cz * sn, oz = -cx * sn + cz * c;
  obs.push(Math.abs(sn) ? { x: x + ox, z: z + oz, hw: hd, hd: hw } : { x: x + ox, z: z + oz, hw, hd });
}
// hacia dónde mira una casa: hacia la avenida más cercana (las avenidas van por x=0 y z=0)
const caraAvenida = (x, z) => Math.abs(x) < Math.abs(z) ? (x > 0 ? -Math.PI / 2 : Math.PI / 2) : (z > 0 ? Math.PI : 0);

// ARTE.md §5b: rosetón de latón incrustado en la plaza — rosa de 16 puntas, dos anillos de runas propias de Elarion
// y ocho medallones. Diseño original. Metal con un brillo muy leve: el suelo "cuenta" que esta plaza es importante.
function rosetonLumen(g) {
  const S = 1024, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), C = S / 2, k = S / 2 / 15.5;
  x.translate(C, C); x.lineCap = 'round'; x.lineJoin = 'round';
  const ring = (r, w) => { x.lineWidth = w; x.beginPath(); x.arc(0, 0, r * k, 0, 7); x.stroke() };
  x.strokeStyle = x.fillStyle = '#fff';
  ring(6.5, 7); ring(7.1, 3); ring(10.4, 3); ring(11.1, 8); ring(14.6, 8); ring(15.2, 3);
  // rosa de 16 puntas que nace bajo la fuente
  for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, L = (i % 4 === 0 ? 15.2 : i % 2 === 0 ? 13.2 : 10.4) * k, w = (i % 4 === 0 ? .9 : .55) * k;
    x.save(); x.rotate(a); x.globalAlpha = i % 2 ? .55 : 1; x.beginPath(); x.moveTo(6.6 * k, -w); x.lineTo(L, 0); x.lineTo(6.6 * k, w); x.closePath(); x.lineWidth = 4; x.stroke();
    if (i % 4 === 0) { x.globalAlpha = .35; x.fill() } x.restore() }
  // runas: trazos angulares inventados, 40 por anillo, colocadas con semilla fija
  let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const runa = () => { x.beginPath(); const n = 2 + (rnd() * 3 | 0); x.moveTo(0, -.32 * k); x.lineTo(0, .32 * k); for (let j = 0; j < n; j++) { const y0 = (rnd() - .5) * .5 * k, s = rnd() < .5 ? -1 : 1; x.moveTo(0, y0); x.lineTo(s * .24 * k, y0 + (rnd() < .5 ? -.2 : .2) * k) } x.stroke() };
  x.lineWidth = 4.5;
  for (const [r, n] of [[12.85, 48], [8.75, 32]]) for (let i = 0; i < n; i++) { if (r > 12 && i % 6 === 0) continue; x.save(); x.rotate(i / n * Math.PI * 2); x.translate(0, -r * k); runa(); x.restore() }
  // ocho medallones sobre el anillo exterior
  for (let i = 0; i < 8; i++) { x.save(); x.rotate(i * Math.PI / 4); x.translate(0, -12.85 * k); x.lineWidth = 5; x.beginPath(); x.arc(0, 0, .75 * k, 0, 7); x.stroke();
    x.beginPath(); for (let j = 0; j < 8; j++) { const a = j * Math.PI / 4, r = j % 2 ? .22 : .55; x[j ? 'lineTo' : 'moveTo'](Math.cos(a) * r * k, Math.sin(a) * r * k) } x.closePath(); x.fill(); x.restore() }
  // incrustación: el trazo blanco se vuelve bronce con degradado, y debajo una ranura oscura que lo separa de la piedra
  const gold = document.createElement('canvas'); gold.width = gold.height = S; const gx = gold.getContext('2d');
  gx.drawImage(c, 0, 0); gx.globalCompositeOperation = 'source-in';
  const gr = gx.createRadialGradient(C, C, 0, C, C, C); gr.addColorStop(0, '#e9c98a'); gr.addColorStop(.5, '#b8873e'); gr.addColorStop(1, '#8a5f28'); gx.fillStyle = gr; gx.fillRect(0, 0, S, S);
  const f = document.createElement('canvas'); f.width = f.height = S; const fx = f.getContext('2d');
  fx.shadowColor = 'rgba(28,18,6,.95)'; fx.shadowBlur = 7; fx.drawImage(gold, 0, 0); fx.shadowBlur = 0; fx.drawImage(gold, 0, 0);
  fx.globalCompositeOperation = 'source-atop'; fx.globalAlpha = .35; fx.drawImage(gold, -1.5, -1.5);   // filo de luz
  const tex = new T.CanvasTexture(f); tex.anisotropy = 8; tex.encoding = T.sRGBEncoding;
  const m = new T.MeshStandardMaterial({ map: tex, metalness: .7, roughness: .38, transparent: true, depthWrite: false,
    emissive: new T.Color('#ffb84a').convertSRGBToLinear(), emissiveMap: tex, emissiveIntensity: .06, polygonOffset: true, polygonOffsetFactor: -2, envMap: envMap(), envMapIntensity: 1 });
  m.userData.done = 1;
  const d = new T.Mesh(new T.PlaneGeometry(31, 31), m); d.rotation.x = -Math.PI / 2; d.position.y = .06; d.receiveShadow = true; d.renderOrder = 1; g.add(d);
}

// Volumen para Lumen (2026-12-16): bordillos y jardineras de piedra elevadas con arbustos y flores, todo instanciado (pocos dibujos)
function relieveLumen(g, obs, R0) {
  const cajas = [], tierra = [], lote = {}, M = (x, y, z, sx, sy, sz, ry = 0) => MX(x, y, z, sx, sy, sz, ry);
  const planta = (n, x, y, z, s) => (lote[n] = lote[n] || []).push(M(x, y, z, s, s, s, R0() * 6));
  for (const [ax, az] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) for (const sd of [-1, 1]) {
    const P = (t, o) => ax ? [ax * t, sd * o] : [sd * o, az * t];
    for (let t = 20; t < 70; t += 1.5) { if (LUMEN_CALLES.some(c => Math.abs(t - c) < LUMEN_AC + .5)) continue; const [x, z] = P(t, 4.2); cajas.push(M(x, .09, z, ax ? 1.46 : .4, .2, ax ? .4 : 1.46)) }   // bordillo de bloques
    for (const [t0, t1] of [[22.4, 28.6], [34.4, 43.6], [49.4, 60]]) {
      if (az === -1 && t1 > 30) continue;   // iglesia
      const L = t1 - t0, c = (t0 + t1) / 2, [x, z] = P(c, 7.5), w = 2.4, dx = ax ? L : w, dz = ax ? w : L, e = .34;
      for (const k of [-1, 1]) {
        cajas.push(M(x, .24, z + k * (dz / 2 - e / 2), dx, .56, e), M(x + k * (dx / 2 - e / 2), .24, z, e, .56, dz));
        cajas.push(M(x, .56, z + k * (dz / 2 - e / 2), dx + .16, .12, e + .14), M(x + k * (dx / 2 - e / 2), .56, z, e + .14, .12, dz + .16)) }
      for (const i of [-1, 1]) for (const k of [-1, 1]) { const px = x + i * (dx / 2 - e / 2), pz = z + k * (dz / 2 - e / 2); cajas.push(M(px, .4, pz, .6, .86, .6), M(px, .87, pz, .74, .12, .74)) }   // pilares de esquina
      tierra.push(M(x, .22, z, dx - e, .5, dz - e)); obs.push({ x, z, hw: dx / 2, hd: dz / 2 });
      const n = Math.max(2, Math.round(L / 2.3));
      for (let i = 0; i < n; i++) { const q = t0 + (i + .5) * L / n, [bx, bz] = P(q, 7.7); planta(i % 2 ? 'arbusto2' : 'arbusto1', bx, .4, bz, .72);
        for (let f = 0; f < 7; f++) { const [fx, fz] = P(q + (R0() - .5) * L / n, 6.75 + R0() * .5); planta('flor' + (1 + (i + (f >> 2)) % 4), fx, .45, fz, 1.5 + R0() * .5) } } } }
  for (let i = 0; i < 88; i++) { const a = i / 88 * TAU, x = Math.cos(a) * 19.2, z = Math.sin(a) * 19.2; if (Math.abs(x) < 4.4 || Math.abs(z) < 4.4) continue; cajas.push(M(x, .09, z, .42, .22, 1.32, -a)) }
  const inst = (geo, mat, ms, sombra) => { const im = new T.InstancedMesh(geo, mat, ms.length); ms.forEach((m, i) => im.setMatrixAt(i, m)); im.instanceMatrix.needsUpdate = true; im.castShadow = sombra; im.receiveShadow = true; im.frustumCulled = false; g.add(im); return im };
  const pm = new T.MeshStandardMaterial({ color: new T.Color('#b3a07e').convertSRGBToLinear(), roughness: .85, metalness: 0 }); pm.userData.done = 1; pm.userData.lin = 1; detail(pm, 1.4, .6);
  const tm = new T.MeshStandardMaterial({ color: new T.Color('#4d7a34').convertSRGBToLinear(), roughness: .95, metalness: 0 }); tm.userData.done = 1; tm.userData.lin = 1;
  const im = inst(new T.BoxGeometry(1, 1, 1), pm, cajas, true), tc = new T.Color(); cajas.forEach((_, i) => im.setColorAt(i, tc.setScalar(.9 + R0() * .16)));
  inst(new T.BoxGeometry(1, 1, 1), tm, tierra, false);
  for (const n in lote) for (const [geo, mat, rel] of KIT.parts('natura', n)) inst(geo, mat, lote[n].map(m => m.clone().multiply(rel)), /arbusto/.test(n));
}

// 2026-12-16 · Barrio de Lumen: calles entre las manzanas, parque junto a las avenidas, ronda con árboles al pie de la muralla,
// enredaderas y pendones. Todo instanciado; esquiva a los personajes, puestos y casas.
const LUMEN_CALLES = [31.5, 46.5, 63.2], LUMEN_AC = 1.9;   // eje de cada calle y medio ancho
function enCalleLumen(x, z, m = 0) { const a = Math.abs(x), b = Math.abs(z), h = LUMEN_AC + m; if (a < 4 || b < 4 || a > 65.2 || b > 65.2) return false;
  if (z < 0 && Math.hypot(x + 2, z + 50) < 12) return false;
  return LUMEN_CALLES.some(c => (Math.abs(a - c) < h && b < 65.1) || (Math.abs(b - c) < h && a < 65.1)) }
function barrioLumen(g, obs, R0) {
  const npc = typeof NPCS !== 'undefined' ? NPCS.filter(n => (n.map || 'lumen') === 'lumen') : [], lote = {}, cajas = [], madera = [];
  const libre = (x, z, r) => !enCalleLumen(x, z, r * .6) && Math.abs(x) > 5 + r && Math.abs(z) > 5 + r && Math.hypot(x, z) > 20.5 + r && !npc.some(n => Math.hypot(n.x - x, n.z - z) < 2.6 + r) &&
    !obs.some(o => o.hw ? Math.abs(x - o.x) < o.hw + r && Math.abs(z - o.z) < o.hd + r : Math.hypot(x - o.x, z - o.z) < (o.r || 0) + r);
  const pon = (kit, n, x, y, z, s, ry = R0() * 6.28, rx = 0) => (lote[kit + '/' + n] = lote[kit + '/' + n] || []).push(MX(x, y, z, s, s * (.9 + R0() * .2), s, ry, rx));
  // calles: una malla por sentido, con la textura en coordenadas del mundo para que los cruces calcen
  const P = [], U = [], I = [], cuadro = (x0, z0, x1, z1) => { const b = P.length / 3; P.push(x0, 0, z0, x1, 0, z0, x0, 0, z1, x1, 0, z1); U.push(x0 / 4, -z0 / 4, x1 / 4, -z0 / 4, x0 / 4, -z1 / 4, x1 / 4, -z1 / 4); I.push(b, b + 2, b + 1, b + 1, b + 2, b + 3) };
  const A = LUMEN_AC, cortes = [4, ...LUMEN_CALLES.flatMap(c => [c - A, c + A])];
  for (const qx of [-1, 1]) for (const qz of [-1, 1]) for (const c of LUMEN_CALLES) {
    const r = (a0, b0, a1, b1) => cuadro(Math.min(qx * a0, qx * a1), Math.min(qz * b0, qz * b1), Math.max(qx * a0, qx * a1), Math.max(qz * b0, qz * b1));
    r(c - A, 4, c + A, LUMEN_CALLES[2] + A);                                                        // norte-sur, entera
    for (let i = 0; i < cortes.length - 1; i += 2) { const a0 = qz < 0 && qx < 0 && c > 40 && c < 60 && i === 0 ? 12 : qz < 0 && c > 40 && c < 60 && i === 0 ? 9 : cortes[i]; r(a0, c - A, cortes[i + 1], c + A) } }   // este-oeste, a trozos entre las otras
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); geo.setIndex(I); geo.computeVertexNormals();
  const calle = new T.Mesh(geo, adoquinMt('#c4b496', 1)); calle.position.y = .014; calle.receiveShadow = true; g.add(calle);
  // solera baja a cada lado, cortada en los cruces
  const M = (x, y, z, sx, sy, sz, ry = 0) => MX(x, y, z, sx, sy, sz, ry);
  for (const qx of [-1, 1]) for (const qz of [-1, 1]) for (const c of LUMEN_CALLES) for (const k of [-1, 1]) { const o = c + k * (A + .12); if (o > 65.4) continue;
    for (let t = 5.2; t < 65; t += 1.3) { if (LUMEN_CALLES.some(q => Math.abs(t - q) < A + .75)) continue; if (qz < 0 && Math.hypot(qx * t + 2, qz * o + 50) < 13.5) continue;
      if (R0() < .07) continue; cajas.push(M(qx * o, .05, qz * t, .26, .14, 1.22)); if (!(qz < 0 && Math.hypot(qx * t + 2, qz * o + 50) < 13)) cajas.push(M(qx * t, .05, qz * o, 1.22, .14, .26)) } }
  // parque junto a las avenidas (entre las jardineras y la primera hilera de casas): árboles, macizos y setos
  const arbol = (x, z, s) => { if (!libre(x, z, 1.5)) return; pon('natura', 'roble' + (1 + Math.floor(R0() * 3)), x, -.04, z, s); obs.push({ x, z, r: .55 });
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28; cajas.push(M(x + Math.cos(a) * 1.15, .08, z + Math.sin(a) * 1.15, .3, .24, .78, -a)) } for (let i = 0; i < 8; i++) { const a = R0() * 6.28, q = .4 + R0() * .5; pon('natura', 'flor' + (1 + i % 4), x + Math.cos(a) * q, 0, z + Math.sin(a) * q, 1.2 + R0() * .4) } };
  const macizo = (x, z) => { if (!libre(x, z, 1.8)) return; const f = 1 + Math.floor(R0() * 4); for (let i = 0; i < 30; i++) { const a = R0() * 6.28, q = 1.9 * Math.sqrt(R0()); pon('natura', 'flor' + (R0() < .75 ? f : 1 + Math.floor(R0() * 4)), x + Math.cos(a) * q, 0, z + Math.sin(a) * q * .7, 1.3 + R0() * .6) }
    for (let i = 0; i < 4; i++) { const a = R0() * 6.28; pon('natura', 'roca' + (1 + i % 3), x + Math.cos(a) * 2, -.05, z + Math.sin(a) * 1.5, .22 + R0() * .18) } };
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (let i = 0; i < 5; i++) { const t = 25 + i * 8.6, j = () => (R0() - .5) * 1.6;
    arbol(sx * (t + j()), sz * (12.6 + j()), .62 + R0() * .2); arbol(sx * (12.6 + j()), sz * (t + j()), .62 + R0() * .2);
    macizo(sx * (t + 4.3), sz * (14.6 + j())); macizo(sx * (14.6 + j()), sz * (t + 4.3)) }
  // pie de cada casa: matas y flores pegadas al muro, dejando libre la puerta
  for (const o of obs.filter(o => o.hw && o.hw < 8 && o.hd < 8 && Math.abs(o.x) > 17 && Math.abs(o.z) > 17)) for (let i = 0; i < 26; i++) { const lado = Math.floor(R0() * 4), u = (R0() - .5) * 2, x = o.x + (lado < 2 ? u * o.hw : (lado === 2 ? 1 : -1) * (o.hw + .25)), z = o.z + (lado < 2 ? (lado ? 1 : -1) * (o.hd + .25) : u * o.hd);
    if (Math.abs(u) < .34 || enCalleLumen(x, z, .1) || npc.some(n => Math.hypot(n.x - x, n.z - z) < 1.8)) continue; R0() < .28 ? pon('natura', 'arbusto' + (1 + i % 2), x, -.06, z, .34 + R0() * .26) : pon('natura', 'flor' + (1 + (i + Math.round(o.x)) % 4), x, 0, z, 1.2 + R0() * .6) }
  // pie de la muralla: árboles, matas, enredaderas y pendones
  const borde = [['x', -1], ['x', 1], ['z', -1], ['z', 1]];
  for (const [ax, k] of borde) for (let t = -62; t <= 62; t += 3.1) { if (Math.abs(t) < 14) continue; const u = t + (R0() - .5) * 2, lug = d => ax === 'x' ? [u, k * d] : [k * d, u], [x, z] = lug(67.6), n = Math.round((t + 62) / 3.1);
    if (n % 3 === 0) { pon('natura', R0() < .35 ? 'pino2' : 'roble' + (1 + Math.floor(R0() * 3)), x, -.05, z, .6 + R0() * .28); obs.push({ x, z, r: .5 }) } else pon('natura', 'arbusto' + (1 + n % 2), x, -.08, z, .6 + R0() * .5);
    if (n % 5 < 2) { const alto = 2.5 + R0() * 3; for (let h = .2; h < alto; h += .42) for (let w = 0; w < 2; w++) { const v = u + (R0() - .5) * 2.6 * (1 - h / 8); pon('natura', 'arbusto' + (1 + w), ax === 'x' ? v : k * 70.5, h, ax === 'x' ? k * 70.5 : v, .24 + R0() * .2) } } }
  const inst = (geo, mat, ms, sombra, dep, lejos) => { const CEL = lejos ? 22 : 48, cel = {}; ms.forEach(m => { const k = Math.floor(m.elements[12] / CEL) + ',' + Math.floor(m.elements[14] / CEL); (cel[k] = cel[k] || []).push(m) });
    geo.boundingSphere || geo.computeBoundingSphere();
    for (const l of Object.values(cel)) { const c = new T.Vector3(), v = new T.Vector3(); l.forEach(m => c.add(v.setFromMatrixPosition(m))); c.multiplyScalar(1 / l.length); let r = 0; l.forEach(m => r = Math.max(r, v.setFromMatrixPosition(m).distanceTo(c)));
      const g2 = KIT.envuelve(geo); g2.boundingSphere = new T.Sphere(c, r + geo.boundingSphere.radius * 1.6 + 1);
      const im = new T.InstancedMesh(g2, mat, l.length), tc = new T.Color(); l.forEach((m, i) => { im.setMatrixAt(i, m); im.setColorAt(i, tc.setScalar(.84 + (i * 7 % 11) * .028)) }); im.castShadow = sombra; im.receiveShadow = true; if (dep) im.customDepthMaterial = dep; if (lejos) { im.userData.cc = [c.x, c.z]; im.userData.far = lejos + r } g.add(im) } };
  const pm = new T.MeshStandardMaterial({ color: new T.Color('#a8956f').convertSRGBToLinear(), roughness: .9, metalness: 0 }); pm.userData.done = 1; pm.userData.lin = 1; detail(pm, 1.4, .6); inst(new T.BoxGeometry(1, 1, 1), pm, cajas, false);
  for (const k in lote) { const [kit, n] = k.split('/'); for (const [ge, mat, rel] of KIT.parts(kit, n)) inst(ge, mat, lote[k].map(m => m.clone().multiply(rel)), /roble|pino/.test(n), mat.userData.depth, /^flor/.test(n) ? 34 : /^(arbusto|roca)/.test(n) ? 52 : 0) }
}

function ciudadLumen(g, obs, R0, mp) {
  const plaza = new T.Mesh(new T.CircleGeometry(19, 64), adoquinMt('#e6dcc6', 38 / 4)); plaza.rotation.x = -Math.PI / 2; plaza.position.y = .04; plaza.receiveShadow = true; g.add(plaza);
  for (const [w, d] of [[150, 8], [8, 150]]) { const r = new T.Mesh(new T.PlaneGeometry(w, d), adoquinMt('#d8ccb2', [w / 4, d / 4])); r.rotation.x = -Math.PI / 2; r.position.set(0, w > d ? .026 : .022, 0); r.receiveShadow = true; g.add(r) }
  rosetonLumen(g);
  KIT.put(g, 'ciudad', 'fuente', 0, 0, 0, { vc: '#d6cdb8' }); obs.push({ x: 0, z: 0, r: 5.9 }); const fg = grp(g, [0, 0, 0]);
  emitter(fg, { n: 30, color: '#bfe8ff', size: .16, area: 1.2, h: 1.4, sp: 1.6, sway: .02, y0: 5.6 }); emitter(fg, { n: 20, color: '#d8f2ff', size: .12, area: 2.4, h: .9, sp: 1.2, sway: .03, y0: 3.4 });
  murallaK(g, obs, 72, (mp && mp.puertas) || { e: 'abierta', n: 'cerrada' });
  KIT.put(g, 'ciudad', 'iglesia', -2, -50); obs.push({ x: -2, z: -50, hw: 7.6, hd: 10.6 }, { x: -2, z: -39.5, hw: 3.3, hd: 3.4 });
  KIT.put(g, 'ciudad', 'forja', 26, 24); obs.push({ x: 26, z: 25, hw: 3.8, hd: 2.7 }); const fx = grp(g, [26, 0, 24]);
  luzAt(fx, 0, 1.4, 2.6, '#ff8a2a', 3.4, .5, 7); emitter(fx, { n: 14, color: '#ffb05a', size: .12, area: .6, h: 2.5, sp: 1.5, sway: .05, y0: 1.3 }); emitter(fx, { n: 10, color: '#6a6a74', size: .7, area: .5, h: 6, sp: .8, sway: .2, y0: 10 });
  const TE = (mp && mp.techos) || ['#3f5878', '#486284', '#394f6c', '#557090', '#8a5440', '#426a74'], CASAS   /* tejados de pizarra azul como Prontera en RO New World */ = ['casa1', 'casa2', 'casa3', 'casa4', 'casa5'];
  for (const qx of [-1, 1]) for (const qz of [-1, 1]) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
    const x = qx * (24 + i * 15), z = qz * (24 + j * 15); if (Math.hypot(x + 2, z + 50) < 18 || Math.hypot(x - 26, z - 24) < 10) continue;
    const name = CASAS[Math.floor(R0() * CASAS.length)], ry = caraAvenida(x, z);
    KIT.put(g, 'ciudad', name, x, z, ry, { teja: TE[Math.floor(R0() * TE.length)] }); obsPieza(obs, 'ciudad', name, x, z, ry);
    // utilería junto a la casa
    const side = R0() < .5 ? -1 : 1, c = Math.cos(ry), s = Math.sin(ry), bx = x + (side * 4.6) * c + 3.4 * s, bz = z - (side * 4.6) * s + 3.4 * c;
    if (R0() < .6) { KIT.put(g, 'ciudad', R0() < .5 ? 'barril' : 'caja', bx, bz, R0() * 6); if (R0() < .5) KIT.put(g, 'ciudad', 'barril', bx + .8, bz + .3, R0() * 6) }
  }
  for (const [x, z] of [[-10, 14], [10, 14], [-14, -10], [14, -10], [-30, 4.6], [30, 4.6], [4.6, -30], [4.6, 30], [-50, 4.6], [50, 4.6], [4.6, 50], [-4.6, -62], [-30, -4.6], [30, -4.6], [-4.6, 30], [-4.6, -26]]) { KIT.put(g, 'ciudad', 'farol', x, z); luzAt(g, x, 3.7, z, '#ffcf7a', 2, .5) }
  KIT.put(g, 'ciudad', 'puesto1', -14, 9, .6); KIT.put(g, 'ciudad', 'puesto2', -22, -6, 1.2); KIT.put(g, 'ciudad', 'puesto3', 18, -12, -.8);
  for (const [x, z, r] of [[-14, 9, .6], [-22, -6, 1.2], [18, -12, -.8]]) obs.push({ x, z, r: 1.9 });
  const enM = {}, brote = (n, x, y, z, e) => (enM[n] = enM[n] || []).push(MX(x, y, z, e, e, e, R0() * 6));
  const maceta = (x, z, e) => {   // macetero lleno: matas bajas al centro y tres vueltas de flores que se derraman hacia el borde
    if (e < 1) brote(R0() < .5 ? 'arbusto1' : 'arbusto2', x, .5, z, .42); const c0 = R0() * 4 | 0;
    for (const [n, r, y] of [[13, 1.12, .66], [10, .82, .7], [6, .5, .74]]) for (let k = 0; k < n; k++) { const a = k / n * TAU + R0() * .4, q = (r + (R0() - .5) * .16) * e; brote('flor' + (1 + (c0 + (k % 5 === 0 ? 2 : r > 1 ? 0 : 1)) % 4), x + Math.cos(a) * q, y * e - .02, z + Math.sin(a) * q, (1.25 + R0() * .5) * (r > 1 ? .9 : 1.1)) } };
  for (const [x, z] of [[-17, 17], [17, 17], [-17, -17], [17, -17]]) { KIT.put(g, 'ciudad', 'jardinera', x, z); KIT.put(g, 'natura', 'roble2', x, z, R0() * 6, { y: .7, s: .55 }); maceta(x, z, 1); obs.push({ x, z, r: 1.7 }) }
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + TAU / 16, r = 9.2; KIT.put(g, 'ciudad', 'banco', Math.cos(a) * r, Math.sin(a) * r, a + Math.PI / 2) }
  // borde de la plaza con vida: maceteros con flores y faroles alternados (no en las cuatro avenidas)
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + TAU / 32, r = 18.2, x = Math.cos(a) * r, z = Math.sin(a) * r; if (Math.abs(x) < 5.5 || Math.abs(z) < 5.5) continue;
    if (Math.hypot(x + 14, z - 9) < 4 || Math.hypot(x + 22, z + 6) < 4 || Math.hypot(x - 18, z + 12) < 4 || [[-17, 17], [17, 17], [-17, -17], [17, -17]].some(([px, pz]) => Math.hypot(x - px, z - pz) < 4)) continue;
    if (i % 2) { KIT.put(g, 'ciudad', 'jardinera', x, z, a, { s: .8 }); maceta(x, z, .8); obs.push({ x, z, r: 1.2 }) }
    else { KIT.put(g, 'ciudad', 'farol', x, z); luzAt(g, x, 3.7, z, '#ffcf7a', 2, .5); obs.push({ x, z, r: .4 }) } }
  for (const z of [-30, -42, 30, 42]) for (const s of [-1, 1]) KIT.put(g, 'ciudad', 'estandarte', s * 5.2, z, s > 0 ? 0 : Math.PI, { tela: s > 0 ? '#2f4f9a' : '#9a2f3a' });
  for (const n in enM) for (const [geo, mat, rel] of KIT.parts('natura', n)) { const im = new T.InstancedMesh(geo, mat, enM[n].length); enM[n].forEach((m, i) => im.setMatrixAt(i, m.clone().multiply(rel))); im.castShadow = /arbusto/.test(n); im.receiveShadow = true; im.frustumCulled = false; g.add(im) }
  relieveLumen(g, obs, R0);
  KIT.put(g, 'ciudad', 'pozo', -42, 42); obs.push({ x: -42, z: 42, r: 1.4 });
  KIT.put(g, 'ciudad', 'carreta', 56, 10, .3); obs.push({ x: 56, z: 10, r: 1.6 });
  for (const [x, z] of [[21, 28.5], [22, 30], [31, 28.6], [30.5, 30], [-8.5, 22.2], [9, -22]]) KIT.put(g, 'ciudad', R0() < .5 ? 'barril' : 'caja', x, z, R0() * 6);
  barrioLumen(g, obs, R0);
}

function ciudadAmbar(g, obs, R0) {
  const plaza = new T.Mesh(new T.CircleGeometry(19, 64), LMt(texTiles('#c8a878', '#b08c5c'))); plaza.material.map.repeat.set(5, 5); plaza.rotation.x = -Math.PI / 2; plaza.position.y = .04; plaza.receiveShadow = true; g.add(plaza);
  for (const [w, d] of [[150, 8], [8, 150]]) { const r = new T.Mesh(new T.PlaneGeometry(w, d), LMt(texStone('#dcc08e', 24))); r.material.map.repeat.set(w / 8, d / 8); r.rotation.x = -Math.PI / 2; r.position.y = .02; r.receiveShadow = true; g.add(r) }
  KIT.put(g, 'ciudad', 'fuente', 0, 0, 0, { vc: '#ffe6bc' }); obs.push({ x: 0, z: 0, r: 5.9 }); emitter(grp(g), { n: 30, color: '#bfe8ff', size: .16, area: 1.2, h: 1.4, sp: 1.6, sway: .02, y0: 5.6 });
  murallaK(g, obs, 72, { n: 'abierta', e: 'abierta' }, { vc: '#ffe0b0', torre: '#c8743a', estandarte: '#c8742a' });
  // palacio con cúpulas al sur
  KIT.put(g, 'desierto', 'adobe3', -2, 50, Math.PI, { s: 2.2, teja: '#e8b84a' }); obs.push({ x: -2, z: 50, hw: 7.2, hd: 7.2 });
  for (const sx of [-1, 1]) { KIT.put(g, 'desierto', 'adobe3', -2 + sx * 13, 52, Math.PI, { s: 1.2, teja: '#3a8ab8' }); obs.push({ x: -2 + sx * 13, z: 52, hw: 4, hd: 4 }) }
  const AD = ['adobe1', 'adobe2', 'adobe3'], TE = ['#3a8ab8', '#3a9a7a', '#e8b84a', '#b84a3a'];
  for (const qx of [-1, 1]) for (const qz of [-1, 1]) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
    const x = qx * (24 + i * 15), z = qz * (24 + j * 15); if (Math.hypot(x + 2, z - 50) < 22) continue;
    const name = AD[Math.floor(R0() * AD.length)], ry = caraAvenida(x, z);
    KIT.put(g, 'desierto', name, x, z, ry, { teja: TE[Math.floor(R0() * TE.length)] }); obsPieza(obs, 'desierto', name, x, z, ry);
    if (R0() < .5) { const px = x + (R0() < .5 ? -1 : 1) * 6, pz = z + (R0() - .5) * 6; KIT.put(g, 'desierto', 'palmera' + (1 + Math.floor(R0() * 2)), px, pz, R0() * 6); obs.push({ x: px, z: pz, r: .5 }) }
  }
  for (const [x, z] of [[-12, 12], [12, 12], [-12, -12], [12, -12], [-6, 26], [6, 26], [-6, -26], [6, -26], [26, -6], [26, 6], [-26, -6], [-26, 6]]) { KIT.put(g, 'desierto', 'palmera' + (1 + Math.floor(R0() * 2)), x, z, R0() * 6); obs.push({ x, z, r: .5 }) }
  KIT.put(g, 'desierto', 'toldo1', -15, 8, .5); KIT.put(g, 'desierto', 'toldo2', 15, 9, -.4); KIT.put(g, 'desierto', 'toldo1', -16, -9, 2.6); KIT.put(g, 'desierto', 'toldo2', 17, -8, -2.5);
  for (const [x, z] of [[-15, 8], [15, 9], [-16, -9], [17, -8]]) obs.push({ x, z, r: 1.8 });
  for (const [x, z] of [[-30, 4.6], [30, 4.6], [4.6, -30], [4.6, 30], [-50, 4.6], [50, 4.6], [4.6, -50], [-4.6, 50]]) { KIT.put(g, 'ciudad', 'farol', x, z); luzAt(g, x, 3.7, z, '#ffcf7a', 2, .5) }
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, r = 9.2; KIT.put(g, 'ciudad', 'banco', Math.cos(a) * r, Math.sin(a) * r, a + Math.PI / 2, { vc: '#ffe6bc' }) }
  for (let i = 0; i < 14; i++) { const x = (R0() - .5) * 120, z = (R0() - .5) * 120; if (Math.abs(x) < 8 || Math.abs(z) < 8 || Math.hypot(x, z) < 22) continue; KIT.put(g, 'desierto', 'cactus', x, z, R0() * 6, { s: .6 + R0() * .4 }) }
  KIT.put(g, 'ciudad', 'carreta', 55, 10, .3, { vc: '#ffe6bc' }); obs.push({ x: 55, z: 10, r: 1.6 });
}

// muro de mazmorra hecho de tramos de 10 m (con nichos y calaveras)
function muroCripta(g, obs, x, z, w, d, ry, vc) {
  const alongX = w >= d, L = alongX ? w : d, n = Math.max(1, Math.round(L / 10)), sl = L / n;
  for (let i = 0; i < n; i++) { const t = -L / 2 + (i + .5) * sl; KIT.put(g, 'cripta', i % 3 === 1 ? 'muro_cripta' : 'muro_cripta_liso', alongX ? x + t : x, alongX ? z : z + t, ry ?? (alongX ? 0 : Math.PI / 2), { s: [sl / 10, 1, 1], vc }) }
  obs.push({ x, z, hw: w / 2 + .5, hd: d / 2 + .5 });
}
function mazCripta(g, obs, mp, R0, W, Hh, D) {
  // el piso de losas, antorchas, alfombra y altar los pone MAZ.vestir (mazmorra.js)
  muroCripta(g, obs, 0, -Hh / 2, W, 3, 0); muroCripta(g, obs, 0, Hh / 2, W, 3, Math.PI); muroCripta(g, obs, -W / 2, 0, 3, Hh, Math.PI / 2); muroCripta(g, obs, W / 2, 0, 3, Hh, -Math.PI / 2);
  muroCripta(g, obs, -26, 30, 34, 3, 0); muroCripta(g, obs, 26, 30, 34, 3, 0); muroCripta(g, obs, -20, -20, 46, 3, Math.PI); muroCripta(g, obs, 30, -20, 26, 3, Math.PI);
  for (let i = 0; i < (D.pilar || 0); i++) { const x = (i % 2 ? 1 : -1) * (14 + (i % 4 > 1 ? 14 : 0)), z = 60 - Math.floor(i / 4) * 18; KIT.put(g, 'cripta', 'pilar_cripta', x, z, R0() * 4); obs.push({ x, z, r: 1.4 }) }
  for (let i = 0; i < (D.vela || 0); i++) { const x = (R0() - .5) * (W - 10), z = (R0() - .5) * (Hh - 10); if (Math.abs(x) < 3) continue; KIT.put(g, 'cripta', 'candelabro', x, z, R0() * 6, { sombra: false }); luzAt(g, x, 1.95, z, mp.luz || '#b06bff', 1.6, .8, 9) }
  for (let i = 0; i < (D.sarcofago || 0); i++) { const x = (i % 2 ? 1 : -1) * (30 + R0() * 6), z = 50 - i * 9; if (Math.abs(z - 30) < 4 || Math.abs(z + 20) < 4) continue; const ry = Math.PI / 2 * (R0() < .5 ? 1 : 0); KIT.put(g, 'cripta', 'sarcofago', x, z, ry); obs.push({ x, z, r: 1.3 }) }
  KIT.put(g, 'cripta', 'trono', 0, -67, 0, { y: .9 }); obs.push({ x: 0, z: -66, hw: 3, hd: 2 }); luzAt(g, 0, 5.6, -65.3, mp.luz || '#b06bff', 9, .35, 2);
}
function mazGruta(g, obs, mp, R0, W, Hh) {
  // paredes de roca: bloques grandes en el borde y en las cámaras
  const rocas = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(L / 4.5);
    for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t + (R0() - .5) * 2, z = z0 + (z1 - z0) * t + (R0() - .5) * 2, s = 2.6 + R0() * 1.6; KIT.put(g, 'gruta', 'roca_cueva', x, z, R0() * 6, { s: [s, s * (1.6 + R0()), s], vc: mp.roca }) }
    obs.push({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, hw: Math.abs(x1 - x0) / 2 + 2, hd: Math.abs(z1 - z0) / 2 + 2 }) };
  rocas(-W / 2, -Hh / 2, W / 2, -Hh / 2); rocas(-W / 2, Hh / 2, -6, Hh / 2); rocas(6, Hh / 2, W / 2, Hh / 2); rocas(-W / 2, -Hh / 2, -W / 2, Hh / 2); rocas(W / 2, -Hh / 2, W / 2, Hh / 2);
  rocas(-W / 2, 28, -14, 28); rocas(14, 28, W / 2, 28); rocas(-W / 2, -24, -16, -24); rocas(16, -24, W / 2, -24);
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, x = Math.cos(a) * 13, z = -58 + Math.sin(a) * 10; if (Math.sin(a) > .8) continue; KIT.put(g, 'gruta', i % 2 ? 'cristal2' : 'cristal1', x, z, a, { s: 1.6 + R0() * .6, cristal: mp.luces && mp.luces[i % 2] }); luzAt(g, x, 2.6, z, (mp.luces || ['#8fe8ff', '#c89aff'])[i % 2], 6, .35, 1.3); obs.push({ x, z, r: 1.2 }) }
  for (let i = 0; i < 24; i++) { const x = (R0() - .5) * (W - 14), z = (R0() - .5) * (Hh - 14); luzAt(g, x, 1.5, z, (mp.luces || ['#8fe8ff', '#c89aff'])[R0() < .5 ? 0 : 1], 5 + R0() * 4, .22, 1 + R0()) }
  emitter(grp(g, [0, 0, 0]), { n: 60, color: mp.luces ? '#ffb05a' : '#bfe8ff', size: .1, area: 40, h: 6, sp: .3, sway: .2 });
}
// mazmorra con planta propia y kit propio (58 en adelante). mp.sala = { kit, pared: [nombres], pilar, muros: [[x, z, largo, eje]], pilares: [[x, z]],
// piezas: [[nombre, x, z, giro, escala, choque]] } — el borde se levanta solo y el fondo del jefe va detrás de la tarima
function mazSalas(g, obs, mp, R0, W, Hh) {
  const S_ = mp.sala, K_ = S_.kit, P_ = S_.pared, vc = S_.vc; let n = 0;   // vc: tinte de muros y piezas del kit propio
  const muro = (x, z, L, eje, ry) => { const c = Math.max(1, Math.round(L / 10)), sl = L / c; for (let i = 0; i < c; i++) { const t = -L / 2 + (i + .5) * sl; KIT.put(g, K_, P_[(n++) % P_.length], eje === 'x' ? x + t : x, eje === 'x' ? z : z + t, ry, { s: [sl / 10, 1, 1], vc }) } };
  const caja = (x, z, L, eje) => obs.push(eje === 'x' ? { x, z, hw: L / 2 + .3, hd: 1.7 } : { x, z, hw: 1.7, hd: L / 2 + .3 });
  muro(0, -Hh / 2, W, 'x', 0); muro(0, Hh / 2, W, 'x', Math.PI); muro(-W / 2, 0, Hh, 'z', Math.PI / 2); muro(W / 2, 0, Hh, 'z', -Math.PI / 2);
  for (const [x, z, L, e] of [[0, -Hh / 2, W, 'x'], [0, Hh / 2, W, 'x'], [-W / 2, 0, Hh, 'z'], [W / 2, 0, Hh, 'z']]) caja(x, z, L, e);
  for (const [x, z, L, e] of S_.muros || []) { if (e === 'x') { muro(x, z + .55, L, 'x', 0); muro(x, z - .55, L, 'x', Math.PI) } else { muro(x + .55, z, L, 'z', Math.PI / 2); muro(x - .55, z, L, 'z', -Math.PI / 2) } caja(x, z, L, e);
    // los cantos libres del muro se rematan con un pilar (antes quedaba a la vista el relleno oscuro)
    for (const s of [-1, 1]) { const px = e === 'x' ? x + s * L / 2 : x, pz = e === 'x' ? z : z + s * L / 2; if (Math.abs(px) > W / 2 - 3 || Math.abs(pz) > Hh / 2 - 3) continue; KIT.put(g, K_, S_.pilar || 'pilar', px, pz, 0, { s: [1.22, 1.04, 1.22], vc }); obs.push({ x: px, z: pz, r: 1.6 }) } }
  for (const [x, z] of S_.pilares || []) { KIT.put(g, K_, S_.pilar || 'pilar', x, z, R0() * 6, { vc }); obs.push({ x, z, r: 1.35 }) }
  for (const [nom, x, z, ry, s, r, op] of S_.piezas || []) { const q = nom.split(':');   // «kit:pieza» trae algo de otro kit
    KIT.put(g, q[1] ? q[0] : K_, q[1] || nom, x, z, ry || 0, { s: s || 1, vc: q[1] ? null : vc, ...op }); if (r) obs.push({ x, z, r }) }
  KIT.put(g, K_, 'fondo', 0, -Hh / 2 + 3.2, 0, { vc }); obs.push({ x: 0, z: -Hh / 2 + 3, hw: 5.4, hd: 2 }); luzAt(g, 0, 4.2, -Hh / 2 + 5, mp.luz, 10, .3, 1.6);
  for (let i = 0; i < 5; i++) emitter(grp(g, [(R0() - .5) * (W - 20), 0, (R0() - .5) * (Hh - 20)]), { n: 14, color: mp.mota || mp.luz, size: .1, area: 8, h: 7, sp: .5, sway: .2 });
}
function mazTemplo(g, obs, mp, R0, W, Hh) {
  const fl = new T.Mesh(new T.PlaneGeometry(W, Hh), LMt(mp.piedra ? texTiles(mp.piedra, mp.suelo[0]) : texTiles('#5a8a84', '#4a7a76'))); fl.material.map.repeat.set(W / 12, Hh / 12); fl.rotation.x = -Math.PI / 2; fl.position.y = .02; fl.receiveShadow = true; g.add(fl);
  // columnatas en el borde y arcos en el camino procesional
  for (const sx of [-1, 1]) for (let z = -Hh / 2 + 4; z <= Hh / 2 - 4; z += 7) { const rota = R0() < .35; KIT.put(g, 'templo', rota ? 'columna_rota' : 'columna_templo', sx * (W / 2 - 3), z, R0() * 6, { vc: mp.muro }); obs.push({ x: sx * (W / 2 - 3), z, r: 1.1 }) }
  for (const sz of [-1, 1]) for (let x = -W / 2 + 4; x <= W / 2 - 4; x += 7) { if (sz > 0 && Math.abs(x) < 6) continue; KIT.put(g, 'templo', R0() < .35 ? 'columna_rota' : 'columna_templo', x, sz * (Hh / 2 - 3), R0() * 6, { vc: mp.muro }); obs.push({ x, z: sz * (Hh / 2 - 3), r: 1.1 }) }
  for (const [x, z, w, d, ry] of [[-W / 2, 0, 3, Hh, Math.PI / 2], [W / 2, 0, 3, Hh, -Math.PI / 2], [0, -Hh / 2, W, 3, 0], [-W / 4 - 3, Hh / 2, W / 2 - 6, 3, Math.PI], [W / 4 + 3, Hh / 2, W / 2 - 6, 3, Math.PI]]) muroCripta(g, obs, x, z, w, d, ry, mp.muro || '#d8fff6');
  for (const z of [40, 10, -20, -45]) { KIT.put(g, 'templo', 'arco_templo', 0, z, 0, { s: 1.1, vc: mp.muro }); obs.push({ x: -3.5, z, r: 1.1 }, { x: 3.5, z, r: 1.1 }); luzAt(g, 2.4, 9.2, z - .8, mp.luz || '#5ad8c8', 3, .5, 1.5) }
  for (const sx of [-1, 1]) for (const z of [-30, 0, 30]) { const x = sx * 24; KIT.put(g, 'templo', 'columna_templo', x, z, 0, { s: 1.25, vc: mp.muro }); obs.push({ x, z, r: 1.2 }) }
  KIT.put(g, 'gruta', 'cristal3', 0, -67, 0, { s: 2.5, y: .9, cristal: mp.luz }); luzAt(g, 0, 3, -66, mp.luz || '#5ad8c8', 12, .4, 1.2); obs.push({ x: 0, z: -66, r: 2 });
  for (let i = 0; i < 6; i++) emitter(grp(g, [(R0() - .5) * (W - 20), 0, (R0() - .5) * (Hh - 20)]), { n: 16, color: mp.antorcha || '#c8f4ff', size: .12, area: 6, h: 12, sp: .9, sway: .15 });
  for (let i = 0; i < 18; i++) luzAt(g, (R0() - .5) * (W - 10), 6 + R0() * 4, (R0() - .5) * (Hh - 10), mp.antorcha || '#7ae8ff', 14 + R0() * 8, .08, .6);
}

// lagos con orilla irregular: radio que cambia con el ángulo (nunca un círculo perfecto)
const lagoRA = (L, a, sd) => L.r * (1 + .13 * Math.sin(3 * a + sd) + .07 * Math.sin(5 * a + 2.3 * sd) + .035 * Math.sin(9 * a + .7 * sd));
// distancia "equivalente" al centro del lago: vale L.r justo en la orilla, sea cual sea la forma
function lagoD(mp, x, z) { const L = mp.lago, dx = x - L.x, dz = z - L.z; return Math.hypot(dx, dz) * L.r / lagoRA(L, Math.atan2(dz, dx), mp.seed || 1) }
// qué rodea cada mapa de campo (cantidades extra de esa decoración puestas en la franja del borde)
const BORDE = { pradera: { roble: 190, pino: 110, roca: 40 }, bosque: { pino_osc: 280, roble_osc: 60 }, pantano: { roble_cien: 240, roca: 40 }, marisma: { roble_cien: 160, arbol_onix: 140 },
  picos: { pino_osc: 260, roca_nieve: 70 }, ceniza: { arbol_quemado: 180, roca_ceniza: 110 }, dunas: { roca_arena: 140, palmera: 60, cactus: 40 } };
// ---------- construir un mapa ----------
// Agua moderna: más oscura al centro (profundidad), olas que se mueven, cielo reflejado en ángulo, destellos del sol y espuma en la orilla.
function aguaMat(mp) {
  const L = mp.lago, deep = new T.Color(L.c || '#164a5c').convertSRGBToLinear(), shal = new T.Color(L.c ? L.c : '#3a8a8a').convertSRGBToLinear();
  if (L.c) { deep.multiplyScalar(.55); shal.multiplyScalar(1.1) }
  return new T.ShaderMaterial({ transparent: true, fog: true, depthWrite: false,
    uniforms: Object.assign({ uT: { value: 0 }, uDeep: { value: deep }, uShal: { value: shal }, uSky: { value: new T.Color(mp.cielo[0]).convertSRGBToLinear() },
      uC: { value: new T.Vector2(L.x, L.z) }, uR: { value: L.r + 1 }, uS: { value: mp.seed || 1 } }, T.UniformsLib.fog),
    vertexShader: `varying vec3 vW; #include <fog_pars_vertex>
      void main(){ vW = (modelMatrix * vec4(position, 1.)).xyz; vec4 mvPosition = viewMatrix * vec4(vW, 1.); gl_Position = projectionMatrix * mvPosition; #include <fog_vertex> }`.replace(/#include <fog_pars_vertex>/, '\n#include <fog_pars_vertex>\n').replace(/#include <fog_vertex>/, '\n#include <fog_vertex>\n'),
    fragmentShader: `uniform float uT, uR, uS; uniform vec3 uDeep, uShal, uSky; uniform vec2 uC; varying vec3 vW;
      #include <fog_pars_fragment>
      float wh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float wn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(wh(i), wh(i + vec2(1, 0)), f.x), mix(wh(i + vec2(0, 1)), wh(i + vec2(1, 1)), f.x), f.y); }
      /* olas de ruido que se cruzan en tres direcciones: sin rayas paralelas */
      float wv(vec2 q){ return (wn(q * .55 + vec2(uT * .22, uT * .13)) - .5) * 1.5 + (wn(mat2(.8, -.6, .6, .8) * q * 1.25 - vec2(uT * .35, -uT * .2)) - .5) * .8 + (wn(q * 2.7 + vec2(-uT * .5, uT * .4)) - .5) * .3; }
      void main(){
        vec2 pc = vW.xz - uC; float aa = atan(pc.y, pc.x); float d = clamp(length(pc) / (uR * (1. + .13 * sin(3. * aa + uS) + .07 * sin(5. * aa + 2.3 * uS) + .035 * sin(9. * aa + .7 * uS))), 0., 1.); vec2 q = vW.xz;
        float e = .06, h = wv(q); vec3 n = normalize(vec3(-(wv(q + vec2(e, 0.)) - h) / e * .16, 1., -(wv(q + vec2(0., e)) - h) / e * .16));
        vec3 V = normalize(cameraPosition - vW), Lg = normalize(vec3(.62, .72, .3));
        float fr = pow(1. - max(dot(n, V), 0.), 3.);
        vec3 c = mix(uDeep, uShal, smoothstep(.35, 1., d));
        c = mix(c, uSky, fr * .32 + .05);
        c += vec3(1., .95, .82) * pow(max(dot(reflect(-Lg, n), V), 0.), 160.) * 2.2;
        float fo = smoothstep(.9, 1., d) * (.5 + .5 * sin(q.x * 2.1 + q.y * 1.7 + uT * 1.4 + h * 2.));   /* espuma suave pegada a la orilla, sin anillos */
        c = mix(c, vec3(.88, .94, .95), fo * .16);
        gl_FragColor = vec4(c, mix(.82, .95, fr) * (1. - smoothstep(.97, 1., d) * .6));
        #include <tonemapping_fragment>
        #include <encodings_fragment>
        #include <fog_fragment>
      }` });
}
// grietas de lava en el suelo (Tierras de Ceniza): parches pegados al terreno con grietas ramificadas que laten.
// Un solo dibujo en canvas (4 variantes en un atlas 2×2); cada parche toma una celda y un giro. Sin grano, bordes suaves.
let GRIETA_TX = null;
function grietaTex() {
  if (GRIETA_TX) return GRIETA_TX;
  GRIETA_TX = canvasTex(1024, 1024, (c) => {
    let sd = 7; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let q = 0; q < 4; q++) { const ox = (q % 2) * 512, oy = (q >> 1) * 512;
      const rama = (x, y, a, L, w, d) => { c.beginPath(); c.moveTo(x, y); let px = x, py = y; const n = 7;
        for (let i = 0; i < n; i++) { a += (r() - .5) * .9; px += Math.cos(a) * L / n; py += Math.sin(a) * L / n; c.lineTo(px, py); if (d < 2 && r() < .3) { const sx = px, sy = py, sa = a + (r() < .5 ? -1 : 1) * (.6 + r() * .6); c.stroke(); rama(sx, sy, sa, L * .5, w * .6, d + 1); c.beginPath(); c.moveTo(px, py) } }
        c.stroke() };
      c.save(); c.beginPath(); c.rect(ox, oy, 512, 512); c.clip(); c.lineCap = c.lineJoin = 'round';
      for (const [col, w, bl] of [['rgba(255,60,8,.45)', 40, 18], ['rgba(240,74,10,.95)', 13, 5], ['rgba(255,150,60,1)', 4.5, 1]]) {
        sd = 7 + q * 101; c.strokeStyle = col; c.lineWidth = w; c.filter = bl ? 'blur(' + bl + 'px)' : 'none';
        for (let k = 0; k < 3; k++) { const a = r() * 6.283; rama(ox + 256 + Math.cos(a) * 30, oy + 256 + Math.sin(a) * 30, a, 150 + r() * 40, w, 0) } }
      c.filter = 'none'; c.globalCompositeOperation = 'destination-in'; const gm = c.createRadialGradient(ox + 256, oy + 256, 120, ox + 256, oy + 256, 250); gm.addColorStop(0, '#000'); gm.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gm; c.fillRect(ox, oy, 512, 512); c.globalCompositeOperation = 'source-over';   // borde redondo y suave: nunca se ve el cuadrado
      c.restore() }
  });
  return GRIETA_TX;
}
function grietas(g, mp, H, R0) {
  const tx = grietaTex(), lejos = (x, z) => distCaminos(mp, x, z) > 5 && !(mp.lago && lagoD(mp, x, z) < mp.lago.r + 4) && mp.portales.every(p => Math.hypot(x - p.x, z - p.z) > 9) && Math.hypot(x - mp.spawn[0], z - mp.spawn[1]) > 9;
  const mats = [0, 1, 2, 3].map(q => { const t = tx.clone(); t.needsUpdate = true; t.repeat.set(.5, .5); t.offset.set((q % 2) * .5, .5 - (q >> 1) * .5); const m = new T.MeshBasicMaterial({ map: t, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); m.userData.done = 1; return m });
  ticks.push(t => mats.forEach((m, i) => m.opacity = .72 + Math.sin(t * 1.3 + i * 1.7) * .2));
  const QUEMA = new T.MeshBasicMaterial({ map: canvasTex(128, 128, (c) => { const gr = c.createRadialGradient(64, 64, 6, 64, 64, 62); gr.addColorStop(0, 'rgba(16,10,8,.9)'); gr.addColorStop(.5, 'rgba(22,14,12,.55)'); gr.addColorStop(1, 'rgba(26,16,14,0)'); c.fillStyle = gr; c.fillRect(0, 0, 128, 128) }), transparent: true, depthWrite: false, fog: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }); QUEMA.userData.done = 1;
  const mancha = (a, b) => canvasTex(128, 128, (c) => { const gr = c.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, a); gr.addColorStop(.6, b); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.fillRect(0, 0, 128, 128) });
  const CALOR = new T.MeshBasicMaterial({ map: mancha('rgba(255,90,20,.55)', 'rgba(200,50,10,.18)'), transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); CALOR.userData.done = 1;
  ticks.push(t => CALOR.opacity = .8 + Math.sin(t * 1.1) * .2);
  // manchas de ceniza clara y de basalto oscuro: rompen el café plano sin grano
  const MAN = [mancha('rgba(120,112,108,.32)', 'rgba(110,102,98,.14)'), mancha('rgba(24,20,20,.42)', 'rgba(30,24,22,.18)')].map(t => { const m = new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, fog: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }); m.userData.done = 1; return m });
  for (let i = 0, k = 0; i < 400 && k < mp.grietas; i++) { const x = (R0() - .5) * (mp.w - 16), z = (R0() - .5) * (mp.h - 16), s = 6 + R0() * 8; if (distCaminos(mp, x, z) < 4 || (mp.lago && lagoD(mp, x, z) < mp.lago.r + 2)) continue;
    const gq = new T.PlaneGeometry(s, s * (.6 + R0() * .4), 10, 10), pq = gq.attributes.position, a = R0() * 6.283, ca = Math.cos(a), sa = Math.sin(a);
    for (let j = 0; j < pq.count; j++) { const u = pq.getX(j), v = pq.getY(j), wx = x + u * ca - v * sa, wz = z - (u * sa + v * ca); pq.setXYZ(j, wx, H(wx, wz) + .03, wz) } gq.computeBoundingSphere();
    const m = new T.Mesh(gq, MAN[k % 2]); m.renderOrder = 1; g.add(m); k++ }
  let n = 0;
  for (let i = 0; i < 600 && n < mp.grietas; i++) {
    const x = (R0() - .5) * (mp.w - 24), z = (R0() - .5) * (mp.h - 24), s = 6 + R0() * 6; if (!lejos(x, z)) continue;
    const gq = new T.PlaneGeometry(s, s, 12, 12), pq = gq.attributes.position, a = R0() * 6.283, ca = Math.cos(a), sa = Math.sin(a);
    for (let k = 0; k < pq.count; k++) { const u = pq.getX(k), v = pq.getY(k); const wx = x + u * ca - v * sa, wz = z - (u * sa + v * ca); pq.setXYZ(k, wx, H(wx, wz) + .05, wz) }
    gq.setIndex(gq.index); pq.needsUpdate = true; gq.computeBoundingSphere();
    const qm = new T.Mesh(gq.clone(), QUEMA); qm.geometry.translate(0, -.01, 0); qm.renderOrder = 1; g.add(qm);
    const hm = new T.Mesh(gq.clone(), CALOR); hm.renderOrder = 2; g.add(hm);   // calor: el suelo alrededor se tiñe de naranja   // mancha quemada debajo: la grieta se lee como suelo roto, no como un rayo
    const m = new T.Mesh(gq, mats[n % 4]); m.renderOrder = 2; m.frustumCulled = true; g.add(m); n++;
  }
}
// mar de nubes bajo las islas: un piso de nubes que se mueve despacio y copos blandos pegados a los bordes, todo en dos dibujos
function MAR_NUBES(g, mp, CAE) {
  const C = v => new T.Color(v).convertSRGBToLinear(), m = new T.MeshBasicMaterial({ color: '#ffffff', fog: true }), uT = { value: 0 }; m.userData.done = 1;
  m.onBeforeCompile = s => { s.uniforms.uT = uT; s.uniforms.cA = { value: C(mp.nubes ? mp.nubes[0] : '#7fa6d8') }; s.uniforms.cB = { value: C(mp.nubes ? mp.nubes[1] : '#f4f8ff') };
    s.vertexShader = 'varying vec2 vN;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvN = position.xz;');
    s.fragmentShader = `varying vec2 vN; uniform float uT; uniform vec3 cA, cB;
float nh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float nn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(nh(i), nh(i + vec2(1, 0)), f.x), mix(nh(i + vec2(0, 1)), nh(i + vec2(1, 1)), f.x), f.y); }
` + s.fragmentShader.replace('#include <color_fragment>', `vec2 q = vN * .034 + vec2(uT * .012, uT * .007); float a = nn(q) * .5 + nn(q * 2.1 + 3.7) * .28 + nn(q * 4.3 - uT * .02) * .15 + nn(q * 9.1) * .07; float b = nn(q + .16) * .5 + nn((q + .16) * 2.1 + 3.7) * .28 + nn((q + .16) * 4.3 - uT * .02) * .15 + .035;
  diffuseColor.rgb = mix(cA, cB, smoothstep(.2, .74, a)) * (.96 + .5 * (a - b));`) }; m.customProgramCacheKey = () => 'marnubes';
  const pl = new T.Mesh(new T.PlaneGeometry(900, 900).rotateX(-Math.PI / 2), m); pl.position.y = -22; pl.name = 'nubes'; g.add(pl);
  const tx = canvasTex(128, 128, c => { let sd = 5; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 26; i++) { const q = 14 + r() * 20, a = r() * 6.28, d = Math.sqrt(r()) * (60 - q), x = 64 + Math.cos(a) * d, y = 64 + Math.sin(a) * d, gr = c.createRadialGradient(x, y, 0, x, y, q); gr.addColorStop(0, 'rgba(255,255,255,.34)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, 128, 128) } });
  let sd = mp.seed * 57; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647, L = []; const N = GFX.movil ? 110 : 190;
  for (let i = 0; i < 6000 && L.length < N; i++) { const x = (R() - .5) * (mp.w + 50), z = (R() - .5) * (mp.h + 50); if (Math.max(Math.abs(x) - mp.w / 2, Math.abs(z) - mp.h / 2) < 0 && CAE(x, z) < .9) continue; const w = 13 + R() * 17; L.push([x, -11 - R() * 8, z, w, w * (.6 + R() * .4), R() * 6.28, .2 + R() * .5]) }
  const pm = new T.MeshBasicMaterial({ map: tx, color: C(mp.nubes ? mp.nubes[1] : '#f8fbff'), transparent: true, opacity: .85, depthWrite: false, fog: true }), im = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), pm, L.length), M = new T.Matrix4(), Q = new T.Quaternion(), P = new T.Vector3(), S = new T.Vector3(), Y = new T.Vector3(0, 1, 0); pm.userData.done = 1;
  const pon = t => { L.forEach((q, i) => { P.set(q[0] + Math.sin(t * .05 * q[6] + q[5]) * 4, q[1], q[2] + Math.cos(t * .04 * q[6] + q[5]) * 4); im.setMatrixAt(i, M.compose(P, Q.setFromAxisAngle(Y, q[5]), S.set(q[3], 1, q[4]))) }); im.instanceMatrix.needsUpdate = true }; pon(0);
  im.frustumCulled = false; im.renderOrder = 1; im.name = 'copos'; g.add(im); let u = 0; ticks.push(t => { uT.value = t; if (t - u > .06) { u = t; pon(t) } });
}
function buildMap(id) {
  const mp = MAPAS[id], R0 = rng(mp.seed), g = new T.Group(), obs = [], tags = [];
  const W = mp.w, Hh = mp.h, amp = mp.amp, desierto = mp.estilo === 'desierto' || id === 'dunas' || mp.dunas;
  const near = (x, z, d) => mp.portales.some(p => Math.hypot(p.x - x, p.z - z) < d) || Math.hypot(mp.spawn[0] - x, mp.spawn[1] - z) < d;
  const noise = (x, z) => Math.sin(x * .045 + mp.seed) * Math.cos(z * .052 - mp.seed * .7) + .55 * Math.sin(x * .11 + z * .083 + mp.seed * 1.3) + .25 * Math.sin(x * .23 - z * .19);
  const dune = (x, z) => desierto ? Math.pow(Math.abs(Math.sin(x * .035 + Math.sin(z * .02) * 2 + mp.seed)), 1.5) * 1.6 - .5 : 0;
  const H0 = (x, z) => { if (!amp) return 0; const dp = distCaminos(mp, x, z); let k = Math.max(.12, Math.min(1, (dp - 3) / 14)); if (mp.lago) { const dl = lagoD(mp, x, z); if (dl < mp.lago.r + 6) k *= Math.max(0, (dl - mp.lago.r) / 6) } for (const p of mp.portales) { const d = Math.hypot(p.x - x, p.z - z); if (d < 12) k *= d / 12 }
    const e = mp.vacio ? 0 : Math.max(Math.abs(x) - W / 2 + 18, Math.abs(z) - Hh / 2 + 18, 0); return (noise(x, z) + dune(x, z)) * amp * k + e * e * .03 };
  // cada poza descansa en un plano: el suelo se aplana a su altura (si no, en las lomas quedaba el hoyo de barro sin agua)
  const PL = (mp.planas || []).map(q => [q.x, q.z, q.r, H0(q.x, q.z)]);
  // islas: el mapa termina en acantilado (mp.vacio) y se abre en simas (mp.simas = [[x, z, r]…]); 0 = suelo firme, 1 = vacío
  const CAE = mp.vacio || mp.simas ? (x, z) => { let k = 0; const u = v => v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v);
    if (mp.vacio) { const d = Math.min(W / 2 - Math.abs(x), Hh / 2 - Math.abs(z)); if (d < 17) k = u((8.6 + 2.4 * Math.sin(x * .16 + z * .11 + mp.seed) + 1.6 * Math.sin(x * .37 - z * .33) - d) / 4) }
    for (const [sx, sz, r] of mp.simas || []) { const dx = x - sx, dz = z - sz, d = Math.hypot(dx, dz); if (d > r * 1.35) continue; const a = Math.atan2(dz, dx); k = Math.max(k, u((r * (1 + .13 * Math.sin(3 * a + sx) + .06 * Math.sin(7 * a + sz)) - d) / 3.4)) } return k } : null;
  const H = (x, z) => { if (CAE) { const k = CAE(x, z); return k > 0 ? H2(x, z) * (1 - k) - 30 * k : H2(x, z) } return H2(x, z) };
  const H2 = (x, z) => { let y = H0(x, z); for (const [px, pz, r, py] of PL) { const d = Math.hypot(x - px, z - pz); if (d < r * 2.2) { const u = Math.max(0, Math.min(1, (d - r * 1.1) / (r * 1.1))), k = 1 - u * u * (3 - 2 * u); y += (py - y) * k } } return y };
  const plan = mp.tipo === 'campo' && typeof PAISAJE !== 'undefined' ? PAISAJE.planear(id, mp) : [];
  // terreno con color por vértice (más fino que antes) y manchas de ruido en el sombreado
  const sx = Math.round(W / 1.5), sz = Math.round(Hh / 1.5), geo = new T.PlaneGeometry(W, Hh, sx, sz); geo.rotateX(-Math.PI / 2);
  const CA = mp.caminoA || 3.2;   // medio ancho del camino: angosto, que no sea un manchón café
  const pos = geo.attributes.position, col = new Float32Array(pos.count * 3), cam = new Float32Array(pos.count); const c0 = new T.Color(mp.suelo[0]), c1 = new T.Color(mp.suelo[1]), cp = new T.Color(mp.camino), cs = new T.Color(mp.orilla || (mp.lago && mp.lago.lava ? '#241a18' : mp.nieve || sueloTipo(mp, id) === 'nieve' ? '#a9bccf' : '#d8c898')), tmp = new T.Color(), cdk = new T.Color(mp.suelo[0]).multiplyScalar(.75), cb = new T.Color(mp.camino).multiplyScalar(.62), cr = new T.Color(mp.risco || '#b4aebc');
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i); pos.setY(i, H(x, z)); const n = (noise(x * 2.3, z * 2.1) + 1.8) / 3.6;
    tmp.copy(c0).lerp(c1, Math.max(0, Math.min(1, n))); if (desierto) tmp.lerp(cdk, Math.max(0, -dune(x, z)) * .5);
    const dp = distCaminos(mp, x, z); cam[i] = mp.tipo === 'ciudad' ? 0 : Math.max(0, Math.min(1, (CA + 1 - dp) / 2)) * (mp.huecos && mp.huecos.some(q => Math.hypot(q.x - x, q.z - z) < q.r + 1) ? 0 : 1); for (const q of plan) if (q.tierra) { const d = Math.hypot(q.x - x, q.z - z); if (d < q.tierra) cam[i] = Math.max(cam[i], Math.min(.8, (q.tierra - d) / 2.2)) }
    if (mp.claro && mp.tipo === 'campo') { const d = Math.hypot(mp.claro.x - x, mp.claro.z - z), r = mp.claro.r * (.64 + noise(x * 5, z * 5) * .05); if (d < r) { const k = Math.min(.88, (r - d) / 3); cam[i] = Math.max(cam[i], k); tmp.lerp(cp, k) } }   // la guarida del jefe: tierra pisoteada
    if (mp.huecos) for (const q of mp.huecos) { const d = Math.hypot(q.x - x, q.z - z), r = q.r * (1.5 + noise(x * 6, z * 6) * .16); if (d < r) { const k = Math.min(.85, (r - d) / 1.6); cam[i] = Math.max(cam[i], k); tmp.lerp(cb, k) } }   // barro alrededor de cada poza
    if (dp < CA + .4) tmp.lerp(cp, Math.min(1, (CA + .4 - dp) / .9) * (mp.tipo === 'ciudad' ? 0 : 1)); else if (dp < 6) tmp.lerp(cp, (6 - dp) / 1.6 * .25 * (mp.tipo === 'ciudad' ? 0 : 1));
    if (mp.lago) { const dl = lagoD(mp, x, z); if (dl < mp.lago.r + 3) tmp.lerp(cs, Math.min(1, (mp.lago.r + 3 - dl) / 3)) }
    if (CAE) { const k = CAE(x, z); if (k > .02) { tmp.lerp(cr, Math.min(1, k * 6)); cam[i] *= Math.max(0, 1 - k * 8) } }
    tmp.convertSRGBToLinear(); col.set([tmp.r, tmp.g, tmp.b], i * 3) }
  geo.setAttribute('color', new T.BufferAttribute(col, 3)); geo.setAttribute('aCam', new T.BufferAttribute(cam, 1)); geo.computeVertexNormals();
  const gm = TERRENO(mp, sueloTipo(mp, id));
  const ground = new T.Mesh(geo, gm); ground.receiveShadow = true; ground.name = 'suelo'; g.add(ground);
  // falda: el terreno sigue más allá del borde y sube en cerros (mismo suelo), así nunca se ve el mundo cortado contra el cielo.
  // La rejilla calza justo con el borde (paso 4 m) para que no quede zanja; por dentro va 3 m bajo el suelo real y no se ve.
  const HF = (x, z) => { const e = Math.max(Math.abs(x) - W / 2, Math.abs(z) - Hh / 2); if (e <= 0) return H(x, z); if (mp.vacio) return -30; const bx = Math.max(-W / 2, Math.min(W / 2, x)), bz = Math.max(-Hh / 2, Math.min(Hh / 2, z)); return H(bx, bz) + 34 * (1 - Math.exp(-Math.pow(e / 48, 1.6))) + (noise(x * .6, z * .6) + 1) * 4 * Math.min(1, e / 45) };   // suave al principio: la cámara (12 m de alto, 16 m atrás) nunca queda bajo el cerro
  if (CAE) MAR_NUBES(g, mp, CAE);
  if (mp.tipo === 'campo' && !mp.vacio) { const EX = 120, P4 = 4, fw = W + EX * 2, fh = Hh + EX * 2, fg = new T.PlaneGeometry(fw, fh, Math.round(fw / P4), Math.round(fh / P4)); fg.rotateX(-Math.PI / 2);
    const fp = fg.attributes.position, fc = new Float32Array(fp.count * 3), fz = new Float32Array(fp.count);
    for (let i = 0; i < fp.count; i++) { const x = fp.getX(i), z = fp.getZ(i), e = Math.max(Math.abs(x) - W / 2, Math.abs(z) - Hh / 2);
      const y = e <= .01 ? H(x, z) - (e < -.01 ? 3 : 0) : HF(x, z);
      fp.setY(i, y); const n = (noise(x * 2.3, z * 2.1) + 1.8) / 3.6; tmp.copy(c0).lerp(c1, Math.max(0, Math.min(1, n)));
      if (e < 12) { const dp = distCaminos(mp, x, z); fz[i] = Math.max(0, Math.min(1, (CA + 1 - dp) / 2)); if (dp < CA + .4) tmp.lerp(cp, Math.min(1, (CA + .4 - dp) / .9)) }   // el camino no se corta en seco en el borde
      tmp.convertSRGBToLinear(); fc.set([tmp.r, tmp.g, tmp.b], i * 3) }
    fg.setAttribute('color', new T.BufferAttribute(fc, 3)); fg.setAttribute('aCam', new T.BufferAttribute(fz, 1)); fg.computeVertexNormals();
    const falda = new T.Mesh(fg, gm); falda.receiveShadow = true; falda.name = 'falda'; g.add(falda) }
  if (mp.lago) { const lg = new T.CircleGeometry(mp.lago.r + 1, 96); { const lp = lg.attributes.position; for (let k = 0; k < lp.count; k++) { const x = lp.getX(k), y = lp.getY(k), a = Math.atan2(-y, x), f = lagoRA(mp.lago, a, mp.seed || 1) / mp.lago.r; lp.setXY(k, x * f, y * f) } }
    const w = new T.Mesh(lg, mp.lago.lava ? new T.MeshStandardMaterial({ color: '#ffffff', map: texLava(), emissive: '#ffffff', emissiveMap: texLava(), emissiveIntensity: 1.5, roughness: .85 }) : aguaMat(mp)); w.material.userData.done = 1;
    if (mp.lago.lava) { w.material.onBeforeCompile = s => {   // la lava se enfría en la orilla: costra oscura en vez de vetas cortadas
      s.vertexShader = 'varying vec2 vLv;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvLv = position.xy;');
      const sd = (mp.seed || 1).toFixed(1); s.fragmentShader = 'varying vec2 vLv;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
{ float a = atan(-vLv.y, vLv.x), d = length(vLv) / (${(mp.lago.r + 1).toFixed(1)} * (1. + .13 * sin(3. * a + ${sd}) + .07 * sin(5. * a + 2.3 * ${sd}) + .035 * sin(9. * a + .7 * ${sd}))); float f = 1. - smoothstep(.86, .985, d + sin(a * 31.) * .012 + sin(a * 17. + 2.) * .015); totalEmissiveRadiance *= f; diffuseColor.rgb = mix(vec3(.03, .02, .018), diffuseColor.rgb, f); }`) }; w.material.customProgramCacheKey = () => 'lava' + mp.seed }
    w.rotation.x = -Math.PI / 2; w.position.set(mp.lago.x, .25, mp.lago.z); g.add(w); obs.push({ x: mp.lago.x, z: mp.lago.z, r: mp.lago.r * .78 }); for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, r = lagoRA(mp.lago, a, mp.seed || 1) - 1.4; obs.push({ x: mp.lago.x + Math.cos(a) * r, z: mp.lago.z + Math.sin(a) * r, r: 2.1 }) }   // choque que sigue la orilla irregular
    ticks.push(mp.lago.lava ? (t => { w.material.emissiveIntensity = 1.35 + Math.sin(t * 1.7) * .3; w.material.map.offset.set(t * .006, t * .004) }) : (t => w.material.uniforms.uT.value = t)); if (mp.lago.lava) { luzAt(g, mp.lago.x, 3, mp.lago.z, mp.lago.c, 14, .5, 1.2); emitter(grp(g, [mp.lago.x, .4, mp.lago.z]), { n: 50, color: '#ffb05a', size: .14, area: mp.lago.r, h: 5, sp: .8, sway: .3 }) }
    for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + R0() * .2, r = lagoRA(mp.lago, a, mp.seed || 1) + .6 + R0() * 1.4; KIT.put(g, 'natura', ['roca1', 'roca2', 'roca3'][i % 3], mp.lago.x + Math.cos(a) * r, mp.lago.z + Math.sin(a) * r, R0() * 6, { s: .35 + R0() * .5, y: -.1, vc: mp.lago.lava ? '#4a3c36' : mp.tintes && mp.tintes.roca }) }
    if (mp.lago.lava) {   // orilla incandescente: anillo de calor pegado al terreno, así la lava no se corta en seco contra el suelo
      const nA = 96, off = [-1.1, -.1, .5, 1.9], al = [0, .6, .3, 0], P = [], C = [], I = []; const hot = new T.Color('#ff6a1c').convertSRGBToLinear();
      for (let i = 0; i <= nA; i++) { const a = i / nA * TAU, r0 = lagoRA(mp.lago, a, mp.seed || 1); off.forEach((o, j) => { const r = r0 + o, x = mp.lago.x + Math.cos(a) * r, z = mp.lago.z + Math.sin(a) * r; P.push(x, Math.max(.3, H(x, z) + .1), z); C.push(hot.r * al[j], hot.g * al[j], hot.b * al[j]) }); if (i < nA) for (let j = 0; j < 3; j++) { const q = i * 4 + j; I.push(q, q + 4, q + 1, q + 1, q + 4, q + 5) } }
      const ag = new T.BufferGeometry(); ag.setAttribute('position', new T.Float32BufferAttribute(P, 3)); ag.setAttribute('color', new T.Float32BufferAttribute(C, 3)); ag.setIndex(I);
      const am = new T.Mesh(ag, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false })); am.material.userData.done = 1; am.renderOrder = 3; g.add(am); ticks.push(t => { am.material.opacity = .75 + Math.sin(t * 1.7) * .2 }) } }
  ticks.push(t => KIT.WIND.value = t);
  if (plan.length) { const pg = new T.Group(); pg.userData.libre = 1; g.add(pg); PAISAJE.armar(id, mp, plan, pg, obs, H) }
  if (mp.grietas) grietas(g, mp, H, R0);

  KIT.SNOW.value = mp.nieve || 0; KIT.SNOWC.value.set(mp.nieveC || '#dfe8f4').convertSRGBToLinear();
  if (mp.tipo === 'ciudad') (mp.estilo === 'desierto' ? ciudadAmbar : ciudadLumen)(g, obs, R0, mp);
  // césped con briznas también en las ciudades verdes (ARTE.md §5): fuera de la plaza, las calles y lo construido
  if (mp.tipo === 'ciudad' && /^(lumen|asedio)$/.test(id)) PASTO(g, id, mp, H, (x, z) => Math.abs(x) < W / 2 - 2 && Math.abs(z) < Hh / 2 - 2 && Math.hypot(x, z) > 20 && Math.abs(x) > 4.6 && Math.abs(z) > 4.6 && !enCalleLumen(x, z, .25) &&
    !obs.some(o => o.hw ? Math.abs(x - o.x) < o.hw + .6 && Math.abs(z - o.z) < o.hd + .6 : Math.hypot(x - o.x, z - o.z) < (o.r || 0) + .5));
  if (mp.tipo === 'mazmorra') ({ cripta: mazCripta, gruta: mazGruta, templo: mazTemplo, salas: mazSalas })[mp.estilo || 'cripta'](g, obs, mp, R0, W, Hh, mp.deco || {});
  if (mp.tipo === 'mazmorra' && typeof MAZ !== 'undefined') MAZ.vestir(g, obs, mp, R0, W, Hh);

  // decoración instanciada con piezas de Blender (árboles, rocas, flores, cristales…)
  const D = mp.deco || {};
  const inObs = (x, z, r) => obs.some(o => o.hw ? Math.abs(x - o.x) < o.hw + r && Math.abs(z - o.z) < o.hd + r : Math.hypot(x - o.x, z - o.z) < (o.r || 0) + r);
  const free = (x, z, r) => { if (Math.abs(x) > W / 2 - 4 || Math.abs(z) > Hh / 2 - 4) return false; if (distCaminos(mp, x, z) < 4.5 + r) return false; if (near(x, z, 9) || CAE && CAE(x, z) + CAE(x + 1.5 + r, z) + CAE(x - 1.5 - r, z) + CAE(x, z + 1.5 + r) + CAE(x, z - 1.5 - r) > 0) return false; if (mp.huecos && mp.huecos.some(q => Math.hypot(x - q.x, z - q.z) < q.r * 1.1 + 1.2 + r)) return false;
    if (mp.lago && lagoD(mp, x, z) < mp.lago.r + 2 + r) return false; if (mp.claro && Math.hypot(x - mp.claro.x, z - mp.claro.z) < mp.claro.r) return false; if (mp.tipo !== 'campo' && inObs(x, z, r + .5)) return false; if (plan.some(q => Math.hypot(x - q.x, z - q.z) < q.r + r)) return false; return true };
  const tmpM = new T.Matrix4(), tc = new T.Color();
  const solid = [], altos = [];   // árboles ya puestos: ninguno nace dentro de otro
  const DB = mp.tipo === 'campo' ? Object.assign(Object.fromEntries(Object.keys(mp.borde || BORDE[id] || {}).map(k => [k, 0])), D) : D;
  for (const [key, n] of Object.entries(DB)) {
    const spec = DECO[key]; if (!spec || !(n || (mp.tipo === 'campo' && (mp.borde || BORDE[id] || {})[key]))) continue; const [kit, names, collide, sr, tint0, tall, shadow] = spec, tint = tint0 || (mp.tintes && mp.tintes[key]); const per = names.map(() => []);
    let k = 0, tries = 0;
    const campo = mp.tipo === 'campo', junta = tall || /arbusto|tronco|coralin|anemona/.test(key), nb = campo ? ((mp.borde || BORDE[id] || {})[key] || 0) : 0;
    while (k < n + nb && tries < (n + nb) * 14) { tries++; let x, z, s = sr[0] + R0() * (sr[1] - sr[0]);
      if (k < nb) {   // borde del mapa: una franja tupida sobre la loma final, así el mundo termina en bosque o roca y no en una loma pelada
        const lado = R0() * 4 | 0, u = (R0() - .5) * (lado % 2 ? Hh + 30 : W + 30), ins = -22 + R0() * 32;   // también sube por la falda (fuera del mapa)
        x = lado === 0 ? u : lado === 1 ? W / 2 - ins : lado === 2 ? u : -W / 2 + ins; z = lado === 0 ? -Hh / 2 + ins : lado === 1 ? u : lado === 2 ? Hh / 2 - ins : u;
        if (near(x, z, 14) || distCaminos(mp, x, z) < 7 || (mp.lago && lagoD(mp, x, z) < mp.lago.r + 3)) continue; s *= 1.15 }
      else { x = (R0() - .5) * W; z = (R0() - .5) * Hh; if (!free(x, z, collide ? s * collide : 0)) continue;
      if (campo && junta && R0() > .08 + Math.pow(PAISAJE.arboleda(mp, x, z), 1.5)) continue; }  // en bosquecillos, con claros entre medio
      if (campo && tall) { const m2 = /palmera|quemado/.test(key) ? 6 : 13; if (altos.some(q => (q[0] - x) * (q[0] - x) + (q[1] - z) * (q[1] - z) < m2)) continue; altos.push([x, z]) }
      if (campo && collide) { const rr = collide * s; if (solid.some(q => { const d = q[2] + rr + (tall !== q[3] ? 1.9 : .5); return (q[0] - x) * (q[0] - x) + (q[1] - z) * (q[1] - z) < d * d })) continue; solid.push([x, z, rr, tall]) }   // ni un árbol sobre una ruina ni una piedra dentro de otra
      const vi = campo && /flor|nubal/.test(key) ? Math.min(names.length - 1, Math.floor((.5 + .5 * Math.sin(x * .13 + z * .09 + mp.seed)) * names.length)) : Math.floor(R0() * names.length), m = MX(x, HF(x, z) - .05, z, s, s * (.88 + R0() * .24), s, R0() * TAU);
      tc.set(tint || '#ffffff').convertSRGBToLinear().multiplyScalar(.86 + R0() * .26); per[vi].push({ x, z, m, c: tc.clone() });
      if (collide) obs.push({ x, z, r: collide * s }); k++ }
    // rendimiento: cada tipo se parte en celdas de CELDA m con su propia esfera; así lo que queda fuera de cámara no se dibuja,
    // y lo chico (flores, pasto, hongos) además se apaga lejos del jugador (cullDeco en juego.js).
    const CELDA = tall ? 96 : 64, lejos = !tall && !shadow ? 52 : !tall && sr[1] < 1.6 && !collide ? 80 : 0, sombra = shadow && (tall || collide && sr[1] >= 1.2);
    names.forEach((nm, vi) => { const cells = {}; for (const p of per[vi]) { const ck = Math.floor(p.x / CELDA) + ',' + Math.floor(p.z / CELDA); (cells[ck] = cells[ck] || []).push(p) }
      for (const list of Object.values(cells)) {
      let cx = 0, cz = 0, cy = 0; for (const p of list) { cx += p.x; cz += p.z; cy += HF(p.x, p.z) } cx /= list.length; cz /= list.length; cy /= list.length;
      let rr = 0; for (const p of list) rr = Math.max(rr, Math.hypot(p.x - cx, p.z - cz));
      for (const [geo, mat0, rel] of KIT.parts(kit, nm)) { const own = tint && /cristal/.test(mat0.name); let mat = own ? KIT.tint(mat0, tint) : mat0;
        if (mp.estilo === 'gruta' && mp.tipo === 'mazmorra' && typeof MAZ !== 'undefined' && MAZ.roca && /k_vc/.test(mat.name) && !/cristal/.test(nm)) mat = MAZ.roca(mat, mp);
        geo.boundingSphere || geo.computeBoundingSphere(); const g2 = KIT.envuelve(geo);
        g2.boundingSphere = new T.Sphere(new T.Vector3(cx, cy, cz), rr + geo.boundingSphere.radius * sr[1] * 1.3 + 2);
        const im = new T.InstancedMesh(g2, mat, list.length); if (tall) im.userData.items = []; im.userData.cc = [cx, cz]; im.userData.far = lejos ? lejos + rr : 0;
        list.forEach((p, i) => { tmpM.multiplyMatrices(p.m, rel); im.setMatrixAt(i, tmpM); im.setColorAt(i, own ? tc.setScalar(.85 + (i % 5) * .06) : p.c); if (tall) im.userData.items.push({ x: p.x, z: p.z, m: tmpM.clone(), hid: false }) });
        im.castShadow = !!sombra && !/follaje/.test(mat0.name); /* la sombra la da la masa de la copa: las hojas sueltas no la cambian y costaban fps */ im.receiveShadow = true; if (mat.userData.depth) im.customDepthMaterial = mat.userData.depth; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; g.add(im) } } });
  }
  // el pasto va al final, cuando ya se sabe dónde hay piedras y troncos: así no crece atravesándolos
  if (mp.tipo === 'campo') { const RJ = {}; for (const o of obs) if (o.r && o.r < 4) { const e = o.r * .92; for (let a = Math.floor((o.x - e) / 4); a <= Math.floor((o.x + e) / 4); a++) for (let b = Math.floor((o.z - e) / 4); b <= Math.floor((o.z + e) / 4); b++) (RJ[a + ',' + b] = RJ[a + ',' + b] || []).push([o.x, o.z, e * e]) }
    const tapa = (x, z) => { const L = RJ[Math.floor(x / 4) + ',' + Math.floor(z / 4)]; return !!L && L.some(q => (q[0] - x) * (q[0] - x) + (q[1] - z) * (q[1] - z) < q[2]) };
  if (mp.tipo === 'campo') PASTO(g, id, mp, HF, (x, z) => !(CAE && CAE(x, z) > .05) && distCaminos(mp, x, z) > (mp.caminoA || 3.2) - .5 && !(mp.huecos && mp.huecos.some(q => Math.hypot(q.x - x, q.z - z) < q.r * 1.02)) && !(mp.lago && lagoD(mp, x, z) < mp.lago.r + 1.5) && !(mp.claro && Math.hypot(x - mp.claro.x, z - mp.claro.z) < mp.claro.r * (.64 + noise(x * 5, z * 5) * .05) - 1.9) && !tapa(x, z) && !plan.some(q => q.tierra && Math.hypot(x - q.x, z - q.z) < q.tierra - 1.4)); }
  // portales
  for (const p of mp.portales) { portalVis(g, p.x, p.z, H(p.x, p.z)); tags.push({ x: p.x, z: p.z, y: 4.2, txt: '→ ' + p.n, cls: 'npc' }) }
  // minimapa pintado una vez
  const mm = document.createElement('canvas'); mm.width = mm.height = 356; const cx = mm.getContext('2d'), kx = 356 / W, kz = 356 / Hh;
  for (let j = 0; j < 89; j++) for (let i = 0; i < 89; i++) { const x = (i / 88 - .5) * W, z = (j / 88 - .5) * Hh; const n = (noise(x * 2.3, z * 2.1) + 1.8) / 3.6; const c = new T.Color(mp.suelo[0]).lerp(new T.Color(mp.suelo[1]), n); if (distCaminos(mp, x, z) < 3.5) c.set(mp.camino); if (CAE && CAE(x, z) > .4) c.set('#dbe9f8'); cx.fillStyle = '#' + c.getHexString(); cx.fillRect(i * 4, j * 4, 4.2, 4.2) }
  if (mp.tipo === 'ciudad') { cx.fillStyle = mp.estilo === 'desierto' ? '#e0c89a' : '#cfc7b4'; cx.fillRect(0, 178 - 8 * kz / 2 * 2, 356, 8 * kz); cx.fillRect(178 - 4 * kx, 0, 8 * kx, 356); cx.beginPath(); cx.arc(178, 178, 19 * kx, 0, 7); cx.fill() }
  if (mp.lago) { cx.fillStyle = mp.lago.c || '#3d9fd6'; cx.beginPath(); for (let i = 0; i <= 48; i++) { const a = i / 48 * TAU, r = lagoRA(mp.lago, a, mp.seed || 1); cx.lineTo((mp.lago.x + Math.cos(a) * r + W / 2) * kx, (mp.lago.z + Math.sin(a) * r + Hh / 2) * kz) } cx.fill() }
  for (const o of obs) { cx.fillStyle = o.hw ? 'rgba(60,50,40,.75)' : 'rgba(20,60,30,.55)'; if (o.hw) cx.fillRect((o.x - o.hw + W / 2) * kx, (o.z - o.hd + Hh / 2) * kz, o.hw * 2 * kx, o.hd * 2 * kz); else if (o.r < 4) { cx.beginPath(); cx.arc((o.x + W / 2) * kx, (o.z + Hh / 2) * kz, Math.max(1.2, o.r * kx), 0, 7); cx.fill() } }
  return { id, mp, g, cae: CAE, H: HF, obs, tags, mm, W, Hh, ground };
}
