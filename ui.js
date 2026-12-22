// ui.js — interfaz de Elarion: iconos, retratos de los monstruos y del jugador, ficha del monstruo, bestiario,
// eventos (hora feliz, invasión dorada, caza diaria, jefes), joystick táctil y pantallas de carga ilustradas.
// Se carga antes que juego.js; todo lo que toca del juego (G, S, cam, R...) se usa solo cuando ya existe.

// ---------------- iconos (trazos blancos sobre un círculo de color) ----------------
const GLY = {
  golpe: '<path d="M5 19L17 7M15 4.5h4.5V9M7.5 13.5l3 3M3.8 20.2l2.2-2.2" />',
  remate: '<path d="M4 17L17 4M8 21L21 8M15 4h2v2M19 8h2v2" />',
  carga: '<path d="M3 12h12M11 6l6 6-6 6M3 7.5h5M3 16.5h5M20 5v14" />',
  proj: '<path d="M4 20L17 7M12.5 6.5H17.5V11.5" /><circle cx="18.5" cy="5.5" r="2.2" fill="#fff" stroke="none"/>',
  area: '<circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l2.8 2.8M16.2 16.2L19 19M19 5l-2.8 2.8M7.8 16.2L5 19" />',
  zona: '<circle cx="12" cy="12" r="8.5" stroke-dasharray="3 2.4"/><circle cx="12" cy="12" r="4"/><path d="M12 12v.01"/>',
  control: '<path d="M13.5 2.5L5.5 13h5.5l-1 8.5 8-10.5h-5.5z" fill="#fff" stroke-width="1.2"/>',
  debuff: '<path d="M12 4v13M6.5 12l5.5 5.5 5.5-5.5M5 21h14" />',
  buff: '<path d="M12 20V7M6.5 12L12 6.5l5.5 5.5M5 3h14" />',
  cura: '<path d="M12 4.5v15M4.5 12h15" stroke-width="4"/>',
  aura: '<path d="M12 2.5l2.4 6.8 7.1.2-5.6 4.4 2 6.9L12 16.7l-5.9 4.1 2-6.9L2.5 9.5l7.1-.2z" fill="#fff" stroke-width="1"/>',
  mov: '<path d="M3 17c5 0 9-2.5 11.5-9 1.5 3.5 3.5 6.5 6.5 9M3 12.5c3.5 0 6.5-1.5 8.5-5M3 21h18" />',
  invoca: '<circle cx="12" cy="12" r="8.5"/><path d="M12 5l2 5h5l-4 3 1.5 5L12 15l-4.5 3L9 13 5 10h5z" fill="#fff" stroke-width="1"/>',
  pasiva: '<circle cx="12" cy="12" r="7"/>',
  atk: '<path d="M4 20L16 8M14 4h6v6M7 14l3 3M3 21l2-2M20 20L8 8M10 4H4v6M17 14l-3 3M21 21l-2-2" />',
  pot: '<path d="M9 3h6M10 3v5L5.5 16a4 4 0 0 0 3.5 6h6a4 4 0 0 0 3.5-6L14 8V3" /><path d="M7 15h10" />',
  ev: '<path d="M12 2.5l2.4 6.8 7.1.2-5.6 4.4 2 6.9L12 16.7l-5.9 4.1 2-6.9L2.5 9.5l7.1-.2z" fill="rgba(255,220,120,.35)"/>',
  best: '<path d="M5 4.5h9.5a3 3 0 0 1 3 3V21H8a3 3 0 0 1-3-3z"/><path d="M5 18a3 3 0 0 1 3-3h9.5M9 8.5h5M9 11.5h4"/>',
  inv: '<path d="M5.5 8.5h13l1 12h-15z"/><path d="M9 8.5V6.5a3 3 0 0 1 6 0v2M9 12.5h6"/>',
  map: '<path d="M3 6.5l6-2.5 6 2.5 6-2.5v13.5l-6 2.5-6-2.5-6 2.5z"/><path d="M9 4v13.5M15 6.5V20"/>',
  vest: '<path d="M8.5 3.5L3 6.5l2 4.5 2.2-1V20.5h9.6V10l2.2 1 2-4.5-5.5-3c-.8 1.6-2 2.4-3.5 2.4S9.3 5.1 8.5 3.5z"/>',
  opt: '<circle cx="12" cy="12" r="9"/><path d="M9.3 9.3a2.8 2.8 0 1 1 3.9 2.6c-.8.4-1.2 1-1.2 1.9M12 17v.3"/>',
  skull: '<path d="M12 3a7.5 7.5 0 0 0-5 13v3.5h10V16a7.5 7.5 0 0 0-5-13z"/><circle cx="9" cy="11" r="1.6" fill="#fff"/><circle cx="15" cy="11" r="1.6" fill="#fff"/><path d="M10 19.5v-2M14 19.5v-2"/>',
  sun: '<circle cx="12" cy="12" r="4.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v10M9.5 9.5c0-1.2 1.1-2 2.5-2s2.5.8 2.5 2-1.1 1.8-2.5 2.2-2.5 1-2.5 2.3 1.1 2 2.5 2 2.5-.8 2.5-2"/>',
  gift: '<path d="M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7c-1-3-5-4-5-1.5S12 7 12 7zM12 7c1-3 5-4 5-1.5S12 7 12 7z"/>',
};
const svgI = (k, sw, c, n) => typeof ICON === 'function' ? ICON(k, c, n) : `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="${sw || 2}" stroke-linecap="round" stroke-linejoin="round">${GLY[k] || GLY.golpe}</svg>`;
const hexMix = (a, b, k) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join('') };
const skBg = c => `repeating-conic-gradient(from 4deg,rgba(255,240,200,.07) 0 2deg,transparent 2deg 15deg),radial-gradient(circle,transparent 58%,rgba(255,235,170,.14) 59% 61%,transparent 62%),radial-gradient(circle at 50% 28%,${hexMix(c, '#ffffff', .15)} 0%,${hexMix(c, '#0b0e20', .45)} 48%,#070914 100%)`;

// ---------------- elementos, razas y tamaños de los monstruos ----------------
// ELEM_N y RAZA_N vienen de progresion.js
RAZA_N.nomuerto = RAZA_N.nomuerto || 'No-muerto';
const TAM_N = { p: 'Pequeño', m: 'Mediano', g: 'Grande' };
// [elemento, raza, tamaño]
const MOBX = {
  brotin: ['tierra', 'planta', 'p'], grillon: ['viento', 'insecto', 'p'], seton: ['tierra', 'planta', 'm'], lobo: ['tierra', 'bestia', 'm'], murci: ['sombra', 'bestia', 'p'],
  esque: ['sombra', 'nomuerto', 'm'], dorado: ['sagrado', 'planta', 'p'], alfa: ['tierra', 'bestia', 'g'], varkh: ['sombra', 'nomuerto', 'g'], lanudo: ['tierra', 'bestia', 'm'],
  abejon: ['viento', 'insecto', 'p'], raiz: ['tierra', 'planta', 'g'], aranya: ['veneno', 'insecto', 'm'], espectro: ['fantasma', 'nomuerto', 'm'], necro: ['sombra', 'nomuerto', 'm'],
  escaram: ['tierra', 'insecto', 'p'], golem: ['tierra', 'amorfo', 'g'], zahrek: ['fuego', 'amorfo', 'g'], escorpion: ['veneno', 'insecto', 'm'], serpiente: ['tierra', 'bestia', 'm'],
  cristal: ['tierra', 'amorfo', 'p'], murcuarzo: ['viento', 'bestia', 'p'], tejedora: ['tierra', 'insecto', 'm'], lyra: ['agua', 'demonio', 'g'], marea: ['agua', 'amorfo', 'm'],
  medusa: ['agua', 'pez', 'p'], triton: ['agua', 'pez', 'm'], cangrejo: ['agua', 'pez', 'm'], thalass: ['agua', 'dragon', 'g'], lunar: ['sagrado', 'bestia', 'p'],
  sapo: ['agua', 'bestia', 'm'], seton_lodo: ['tierra', 'planta', 'm'], abejon_cienaga: ['veneno', 'insecto', 'p'], necro_ahogado: ['agua', 'nomuerto', 'm'], sapo_madre: ['veneno', 'bestia', 'g'],
  lobo_hielo: ['agua', 'bestia', 'm'], yeti: ['agua', 'bestia', 'g'], espectro_nieve: ['fantasma', 'nomuerto', 'm'], golem_hielo: ['agua', 'amorfo', 'g'], yeti_rey: ['agua', 'bestia', 'g'],
  esque_hielo: ['agua', 'nomuerto', 'm'], lyra_hielo: ['agua', 'demonio', 'g'], salamandra: ['fuego', 'bestia', 'm'], diablillo: ['fuego', 'demonio', 'p'], murci_fuego: ['fuego', 'bestia', 'p'],
  golem_magma: ['fuego', 'amorfo', 'g'], dragon: ['fuego', 'dragon', 'g'],
};
const mobX = k => { const x = MOBX[k] || (MOBS[k] && MOBS[k].x) || ['neutro', 'amorfo', 'm']; return { e: x[0], r: x[1], t: x[2] } };
// Rueda clásica: agua > fuego > tierra > viento > agua. Sagrado y sombra se dañan entre sí. Neutro casi no toca a los fantasmas.
const ELEM_FUERTE = { agua: ['fuego'], fuego: ['tierra', 'veneno'], tierra: ['viento'], viento: ['agua'], sagrado: ['sombra', 'fantasma'], sombra: ['sagrado'], fantasma: ['fantasma'], veneno: ['tierra'] };
function elemMul(atk, k) {
  const x = mobX(k); let m = 1; atk = atk || 'neutro';
  if ((ELEM_FUERTE[atk] || []).includes(x.e)) m = 1.5;
  else if ((ELEM_FUERTE[x.e] || []).includes(atk)) m = .75;
  else if (atk === x.e && atk !== 'neutro') m = .5;
  if (atk === 'neutro' && x.e === 'fantasma') m = .5;
  if (atk === 'sagrado' && (x.r === 'nomuerto' || x.r === 'demonio')) m = Math.max(m, 1.6);
  return m;
}
const debilA = e => Object.keys(ELEM_FUERTE).filter(a => (ELEM_FUERTE[a] || []).includes(e));
const elemDot = e => `<i style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${ELEM_C[e] || '#ccc'};box-shadow:0 0 5px ${ELEM_C[e] || '#ccc'};margin-right:4px;vertical-align:-1px"></i>`;
const mapasDe = k => Object.entries(MAPAS).filter(([, m]) => !m.estacion && !m.asalto && (m.mobs || []).some(r => r[0] === k)).map(([, m]) => m.n);

// ---------------- retratos: una foto del modelo real, sacada con la misma escena ----------------
const PORT = {};
let portRT = null, portCam = null;
function snapPortrait(e, key, opt) {
  if (!e || !e.o || !e.o.parent) return null; opt = opt || {};
  if (!portRT) { portRT = new T.WebGLRenderTarget(512, 512); portRT.texture.encoding = T.sRGBEncoding; portCam = new T.PerspectiveCamera(30, 1, .05, 80); portCam.layers.set(7) }
  const lights = []; scene.traverse(n => { if (n.isLight) { lights.push(n); n.layers.enable(7) } });
  e.o.traverse(n => n.layers.enable(7));
  const H = opt.H || e.H || 1.8, y = e.o.position.y, f = e.face + (opt.ang != null ? opt.ang : .55);
  const ty = y + H * (opt.ty != null ? opt.ty : .5), fr = H * (opt.fr || 1.1), d = fr / 2 / Math.tan(15 * Math.PI / 180);
  const fx = e.x + Math.sin(e.face) * H * (opt.fwd || 0), fz = e.z + Math.cos(e.face) * H * (opt.fwd || 0);
  portCam.position.set(fx + Math.sin(f) * d, ty + d * .18, fz + Math.cos(f) * d); portCam.lookAt(fx, ty, fz);
  const bg = scene.background, cc = new T.Color(); R.getClearColor(cc); const ca = R.getClearAlpha();
  scene.background = null; R.setRenderTarget(portRT); R.setClearColor(0, 0); R.clear(); R.render(scene, portCam); R.setRenderTarget(null);
  scene.background = bg; R.setClearColor(cc, ca);
  e.o.traverse(n => n.layers.disable(7)); lights.forEach(l => l.layers.disable(7));
  const px = new Uint8Array(512 * 512 * 4); R.readRenderTargetPixels(portRT, 0, 0, 512, 512, px);
  let vis = 0; for (let i = 3; i < px.length; i += 16) if (px[i] > 20) vis++; if (vis < 512 * 512 / 4 * .04) return null;
  const c1 = document.createElement('canvas'); c1.width = c1.height = 512; const g1 = c1.getContext('2d'), id = g1.createImageData(512, 512);
  for (let r = 0; r < 512; r++) id.data.set(px.subarray((511 - r) * 2048, (512 - r) * 2048), r * 2048);
  g1.putImageData(id, 0, 0);
  const c2 = document.createElement('canvas'); c2.width = c2.height = 256; const g2 = c2.getContext('2d'); g2.imageSmoothingQuality = 'high'; g2.drawImage(c1, 0, 0, 256, 256);
  return PORT[key] = c2.toDataURL('image/png');
}
function mobPortrait(m) {
  if (PORT[m.k]) return PORT[m.k];
  if (!m.o.visible || m.dead || (m.act && m.act !== 'idle')) return null;
  const big = m.d.boss, quad = /lobo|alfa|lanudo|escorpion|cangrejo|aranya|tejedora|escaram|serpiente|grillon/.test(m.k);
  try { return snapPortrait(m, m.k, { H: m.H, ty: quad ? .55 : .6, fr: big ? .95 : 1.15, ang: .6, fwd: quad ? .15 : 0 }) } catch (err) { return null }
}
const PORT_VER = 2; // súbelo si cambia el cuerpo de las criaturas: las miniaturas guardadas se vuelven a sacar
function savedPortraits() { try { const o = JSON.parse(localStorage.getItem('elarion_ports') || '{}'); if (o._v !== PORT_VER) return; delete o._v; Object.assign(PORT, o) } catch (e) {} }
function keepPortraits() { return; try { const o = { _v: PORT_VER }; for (const k in PORT) if (k !== 'me' && MOBS[k]) o[k] = PORT[k]; const j = JSON.stringify(o); if (j.length < 15e5) localStorage.setItem('elarion_ports', j) /* tope: que nunca le quiten el espacio a la partida */ } catch (e) {} }
// cada monstruo trae su retrato pintado de antemano (ia3d/caras.js): así no se sacan fotos en plena pelea. Los que no lo tengan usan la foto de siempre
const CARA_VER = 1, ponCaras = () => { for (const k in MOBS) if (!MOBS[k].sinCara) PORT[k] = 'ui/ico/mob/' + k + '.webp?v=' + CARA_VER }; ponCaras();   // cartas.js la repite cuando ya cargaron todas las regiones
localStorage.removeItem('elarion_ports');

// ---------------- marco del objetivo y ficha ----------------
function tgtFrame(t) {
  const x = mobX(t.k); $i('tgt').classList.toggle('boss', !!t.d.boss);
  $i('tname').textContent = t.name; $i('tlvb').textContent = t.d.lv; $i('tlv').textContent = t.d.boss ? (t.d.boss === 2 ? 'JEFE DE MAZMORRA' : 'JEFE DE CAMPO') : '';
  const el = $i('tel'); el.style.background = `radial-gradient(circle at 40% 35%,#fff,${ELEM_C[x.e]} 45%,${hexMix(ELEM_C[x.e], '#000000', .5)})`; el.style.color = ELEM_C[x.e]; el.title = ELEM_N[x.e];
  $i('ttags').innerHTML = `<span>${ELEM_N[x.e]}</span><span>${RAZA_N[x.r]}</span><span>${TAM_N[x.t]}</span><span>${t.d.agg ? 'Agresivo' : 'Pasivo'}</span>`;
  const p = mobPortrait(t); $i('timg').src = p || ''; $i('timg').style.visibility = p ? '' : 'hidden'; G.tFrame = t;
}
function fichaMob(k) {
  const d = MOBS[k], x = mobX(k), c = CARDS && CARDS[k], ct = CARD_TIER && CARD_TIER[d.tier], deb = debilA(x.e);
  const kills = (S && S.kills && S.kills[k]) || 0, f = (a, b) => `<div><span>${a}</span><b>${b}</b></div>`, orb = id => { try { return FORJA.orb(id) } catch (e) { return '' } };
  const drops = (d.drops || []).map(([id, p]) => `<div>${orb(id)}<span>${esc((MATS[id] || { n: id }).n)}</span><b>${Math.min(100, Math.round(p * 150))}%</b></div>`).join('') + (d.eq ? `<div><em class="fm-eq"></em><span>Pieza de equipo</span><b>${Math.round(d.eq * 100)}%</b></div>` : '') + (c ? `<div><em style="background:${ct.c}"></em><span>Carta ${esc(d.n)}<small>${esc(c.d)}</small></span><b>1 en ${Math.round(1 / ct.p).toLocaleString('es')}</b></div>` : '');
  win(d.n, `<div class="fm"><div class="fm-a"><i class="${d.boss ? 'jefe' : ''}">${PORT[k] ? `<img src="${PORT[k]}" alt="">` : '<u>?</u>'}</i><p><b>Nivel ${d.lv}${ct ? ` <span>${esc(ct.n)}</span>` : ''}</b>${esc(d.desc || '')}</p></div>
    <div class="fm-d">${f('Vida', d.hp.toLocaleString('es'))}${f('Ataque', d.atk)}${f('Elemento', elemDot(x.e) + ELEM_N[x.e])}${f('Débil a', deb.length ? deb.map(e => elemDot(e) + ELEM_N[e]).join('<br>') : 'Nada')}${f('Raza', RAZA_N[x.r])}${f('Conducta', d.agg ? 'Agresivo' : d.flee ? 'Huye' : 'Pasivo')}${f('EXP', (d.xp * RATE).toLocaleString('es'))}${f('Zeny', d.g[0] + ' a ' + d.g[1])}${f('Tamaño', TAM_N[x.t])}${f('Cazados', kills)}</div>
    <h4>Qué suelta</h4><div class="fm-b">${drops || '<span>Nada</span>'}</div>
    <h4>Dónde vive</h4><p class="fm-p">${mapasDe(k).map(esc).join(', ') || (d.event ? 'Sólo durante su evento' : 'En ningún mapa por ahora')}.${deb.length ? ` Las habilidades de ${deb.map(e => ELEM_N[e]).join(' o ')} le hacen 50% más de daño.` : ''}${x.e === 'fantasma' ? ' Los ataques neutros le hacen la mitad.' : ''}${x.r === 'nomuerto' ? ' Lo sagrado le hace 60% más.' : ''}</p></div>`);
}
function bestiario() {
  const ks = Object.keys(MOBS).sort((a, b) => MOBS[a].lv - MOBS[b].lv);
  win('Bestiario', `<p class="bt-p">${ks.filter(k => S.kills && S.kills[k]).length} de ${ks.length} descubiertos. Toca uno para ver su ficha.</p>
   <div class="bt-g">${ks.map(k => { const d = MOBS[k], seen = S.kills && S.kills[k];
     return `<button data-k="${k}" class="bt${d.boss ? ' jefe' : ''}${seen ? '' : ' no'}"><i>${PORT[k] ? `<img loading="lazy" src="${PORT[k]}" alt="">` : '<u>?</u>'}</i><b>${seen ? esc(d.n) : 'Nv ' + d.lv}</b></button>` }).join('')}</div>`,
   ev => { const b = ev.target.closest('[data-k]'); if (b) fichaMob(b.dataset.k) });
}

// ---------------- eventos ----------------
// Hora feliz: los primeros 15 minutos de cada hora, EXP ×1,5. Invasión dorada: minutos 30–35, salen Brotines Dorados en la pradera.
const hoy = () => new Date().toLocaleDateString('sv'); // el día cambia a la medianoche de quien juega
const EV = {
  feliz() { const m = new Date().getMinutes(); return m < 15 },
  dorada() { const m = new Date().getMinutes(); return m >= 30 && m < 35 },
  falta(m0) { const d = new Date(), s = ((m0 - d.getMinutes() + 60) % 60) * 60 - d.getSeconds(); return s <= 0 ? s + 3600 : s },
};
const mmss = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
function diaria() {
  if (!S.daily || S.daily.d !== hoy()) {
    const pool = Object.keys(MOBS).filter(k => !MOBS[k].boss && !MOBS[k].rare && mapasDe(k).length && Math.abs(MOBS[k].lv - S.L) <= 6);
    const k = pool.length ? pool[Math.floor(Math.random() * pool.length)] : 'brotin';
    S.daily = { d: hoy(), m: k, n: 0, need: 30, done: 0, login: 0 };
  } return S.daily;
}
function eventosPend() { const dd = diaria(); return !dd.login || (dd.n >= dd.need && !dd.done) }
function eventos() {
  const dd = diaria(), f = EV.feliz(), g = EV.dorada();
  const bosses = Object.keys(MOBS).filter(k => MOBS[k].boss && mapasDe(k).length);
  const row = (ico, t, d, tm, on, btn) => `<div class="ev${on ? ' live' : ''}"><div class="eico">${svgI(ico, 1.8)}</div><div><b>${t}</b><small>${d}</small></div><div class="tm${on ? ' on' : ''}">${tm}${btn ? '<br>' + btn : ''}</div></div>`;
  win('Eventos', row('gift', 'Recompensa diaria', '500 zeny, 2 Plumas Errantes y 1 Pluma de Regreso.', dd.login ? 'Recogida ✔' : 'Disponible', !dd.login, dd.login ? '' : '<button class="gbtn" data-a="login" style="margin-top:4px">Recoger</button>')
    + row('sun', 'Hora feliz', 'EXP ×1,5 los primeros 15 minutos de cada hora.', f ? 'ACTIVA · ' + mmss(EV.falta(15)) : 'En ' + mmss(EV.falta(0)), f)
    + row('coin', 'Invasión dorada', 'Brotines Dorados en las Praderas: siempre sueltan equipo Épico.', g ? 'ACTIVA · ' + mmss(EV.falta(35)) : 'En ' + mmss(EV.falta(30)), g, '<button class="gbtn" data-a="ir" data-m="pradera" style="margin-top:4px">Ir</button>')
    + row('skull', 'Caza diaria: ' + esc(MOBS[dd.m].n), `Caza ${dd.need} en ${esc(mapasDe(dd.m)[0] || '')}. Premio: ${S.L * 150} zeny, 5 pociones y 30 cristales.`, dd.done ? 'Completada ✔' : Math.min(dd.n, dd.need) + ' / ' + dd.need, dd.n >= dd.need && !dd.done,
      dd.n >= dd.need && !dd.done ? '<button class="gbtn" data-a="caza" style="margin-top:4px">Cobrar</button>' : dd.done ? '' : `<button class="gbtn" data-a="ir" data-m="${Object.keys(MAPAS).find(id => (MAPAS[id].mobs || []).some(r => r[0] === dd.m))}" style="margin-top:4px">Ir</button>`)
    + '<div class="lbl">Jefes del mundo</div>' + bosses.map(k => { const d = MOBS[k], mid = Object.keys(MAPAS).find(id => (MAPAS[id].mobs || []).some(r => r[0] === k)), here = G.map === mid && G.mobs.find(m => m.k === k);
      return row('skull', esc(d.n), `Nivel ${d.lv} · ${esc(MAPAS[mid].n)} · ${d.boss === 2 ? 'jefe de mazmorra' : 'jefe de campo'}. Reaparece cada ${Math.round((d.respawn || 120) / 60 * 10) / 10} min.`,
        here ? (here.dead ? 'Muerto' : 'VIVO') : 'En su guarida', here && !here.dead, `<button class="gbtn" data-a="ir" data-m="${mid}" style="margin-top:4px">Ir</button>`) }).join(''),
    ev => { const b = ev.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
      if (a === 'login') { dd.login = 1; S.z += 500; S.plE += 2; S.plR += 1; log('Recompensa diaria: +500 zeny, +2 Plumas Errantes, +1 Pluma de Regreso.', 'sys'); toast('¡Recompensa diaria recogida!') }
      if (a === 'caza') { dd.done = 1; S.z += S.L * 150; S.pots += 5; S.cris += 30; log('Caza diaria cobrada: +' + S.L * 150 + ' zeny, +5 pociones, +30 cristales.', 'sys'); toast('¡Caza diaria completada!') }
      if (a === 'ir') { const m = MAPAS[b.dataset.m]; $i('win').hidden = true; goTo({ map: b.dataset.m, x: m.spawn[0], z: m.spawn[1] }); log('Caminando a ' + m.n + '…', 'sys'); return }
      save(); updHud(true); eventos() });
}
let evT = 0, wasGold = false, wasHappy = null;
function eventTick(dt) {
  if ((evT -= dt) > 0) return; evT = 1;
  const f = EV.feliz(), g = EV.dorada();
  if (wasHappy !== null && f && !wasHappy) { log('[Evento] ¡Empieza la Hora Feliz! EXP ×1,5 durante 15 minutos.', 'ev'); toast('Hora feliz · EXP ×1,5') } wasHappy = f;
  if (g && !wasGold) { log('[Evento] ¡Invasión dorada en las Praderas de Lumen!', 'ev'); if (!document.body.classList.contains('heroe-on')) toast('¡Invasión dorada en las Praderas!') }
  if (g && G.map === 'pradera' && G.goldDone !== new Date().getHours()) { G.goldDone = new Date().getHours(); for (let i = 0; i < 3; i++) makeMob('dorado', freeSpot(20)) }
  wasGold = g;
  const dot = $i('evDot'); if (dot) dot.hidden = !eventosPend();
  $i('clock').textContent = (f ? '☀ EXP ×1,5 · ' : '') + new Date().toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' });
}
function toast(t) { const el = $i('toast'); el.textContent = t; el.style.opacity = 1; clearTimeout(toast.t); toast.t = setTimeout(() => el.style.opacity = 0, 2600) }

// ---------------- menú, chat, joystick ----------------
// dibujos de línea para los accesos del mundo (los pintados quedan para el cajón, donde sí se lucen)
const LINEA = {
  shop: '<path fill="#fff6e2" d="M4.2 10.5h15.6V19.5a1.5 1.5 0 0 1-1.5 1.5H5.7a1.5 1.5 0 0 1-1.5-1.5Z"/><path fill="#8a6bea" stroke-width="1.3" d="M9.7 21v-6.2a2.3 2.3 0 0 1 4.6 0V21Z"/><path fill="#ff6f7d" d="M4.8 3h14.4L22 9.4a2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0Z"/><path stroke-width="1.3" d="M9 3 7 9.4M15 3l2 6.4M12 3v6.4"/>',
  eq: '<path fill="#6fb0ff" d="M8 3.5 4 6l-1.5 4 3.5 1.5V20h12v-8.5L21.5 10 20 6l-4-2.5c-1 2-2.4 2.8-4 2.8S9 5.5 8 3.5Z"/><path stroke-width="1.3" d="M6 16.5h12"/><path fill="#ffd45e" stroke-width="1.2" d="m12 9 2.3 2.6L12 14.2l-2.3-2.6Z"/>',
  hab: '<path fill="#ffc93c" d="M11.5 2.8 14.2 9l6.6 2.6-6.6 2.6-2.7 6.6-2.7-6.6L2.2 11.6 8.8 9Z"/><path fill="#fff" stroke-width=".8" d="m19.3 1.8.9 2.2 2.2.9-2.2.9-.9 2.2-.9-2.2-2.2-.9 2.2-.9Z"/>',
  ev: '<rect fill="#fff6e2" x="3.5" y="4.8" width="17" height="16" rx="2.8"/><path fill="#ff6f7d" d="M3.5 9.8V7.6a2.8 2.8 0 0 1 2.8-2.8h11.4a2.8 2.8 0 0 1 2.8 2.8v2.2Z"/><path d="M8 2.6v4M16 2.6v4"/><path fill="#ffb52e" stroke-width=".9" d="m12 11 1.35 2.7 3 .44-2.17 2.11.52 2.98L12 17.82l-2.7 1.41.52-2.98-2.17-2.11 3-.44Z"/>',
  menu: '<rect fill="#6fb0ff" x="3.5" y="3.5" width="7.2" height="7.2" rx="2"/><rect fill="#ffc93c" x="13.3" y="3.5" width="7.2" height="7.2" rx="2"/><rect fill="#63d99a" x="3.5" y="13.3" width="7.2" height="7.2" rx="2"/><rect fill="#ff8a96" x="13.3" y="13.3" width="7.2" height="7.2" rx="2"/>',
  ir: '<path d="M4 12h14M13 6.5 18.8 12 13 17.5"/>', alto: '<path d="M8.5 6v12M15.5 6v12"/>', ver: '<path d="m9 5.5 6.5 6.5L9 18.500"/>',
};
const linea = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${LINEA[k]}</svg>`;
// Todo el juego en un cajón: [clave, nombre, dibujo, acción]
const CAJON = [
  ['Tu héroe', [['inv', 'Equipo', 'Menú Bolsa', () => bolsa()], ['lin', 'Camino', 'Menú Camino', () => typeof CAMINO !== 'undefined' && CAMINO.abrir()], ['atr', 'Atributos', 'Menú Atributos', () => PROG.atributos()], ['hab', 'Habilidades', 'Menú Habilidades', () => PROG.habilidades()]]],
  ['Mundo', [['shop', 'Tienda', 'Menú Tienda', () => FORJA.tienda()], ['map', 'Mapa', 'Menú Mapa', () => PROG.mundo()], ['mis', 'Misiones', 'Menú Misión', () => misiones()], ['best', 'Bestiario', 'Menú Bestiario', () => bestiario()], ['ev', 'Eventos', 'Menú Eventos', () => eventos()], ['opt', 'Ajustes', 'Menú Ajustes', () => ajustes()]]],
];
function cajon(on) {
  let c = $i('cajon'); if (!c) { c = document.createElement('div'); c.id = 'cajon'; document.body.appendChild(c);
    c.addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) { cajon(false); const [x, y] = b.dataset.c.split('.'); return CAJON[x][1][y][3]() } if (e.target.closest('.cj-f,.cj-x')) cajon(false) }) }
  if (on) { const p = typeof PROG !== 'undefined' ? PROG.pend() : {}, d = { atr: p.a, hab: p.h, ev: eventosPend() };
    c.innerHTML = `<div class="cj-f"></div><div class="cj" role="dialog" aria-label="Menú"><div class="cj-h"><div><b>${esc(S.name)}</b><small>Nivel ${S.L} · ${esc((CL[S.cls] || (typeof ADV !== "undefined" && ADV[S.cls]) || (typeof JOBS !== "undefined" && JOBS[S.cls]) || {}).n || "")}</small></div><button class="cj-x" aria-label="Cerrar">×</button></div>
      <div class="cj-m"><span><i style="background:radial-gradient(#ffe99a,#d59a1c)"></i>${S.z.toLocaleString('de-DE')} zeny</span><span><i style="background:radial-gradient(#d9f4ff,#4aa8ff)"></i>${S.cris.toLocaleString('de-DE')} cristales</span></div>` +
      CAJON.map(([t, l], x) => (t ? `<div class="cj-t">${t}</div>` : '') + `<div class="cj-g">` + l.map(([k, n, i], y) => `<button class="cj-b" data-c="${x}.${y}"><span class="ic2">${svgI(k, 1.8, null, i)}</span>${n}${d[k] ? '<b class="dot"></b>' : ''}</button>`).join('') + '</div>').join('') + '</div>'; void c.offsetWidth }
  c.classList.toggle('on', !!on) }
// íconos pintados del menú de arriba: la misma familia que los retratos de clase y el equipo
const MB_ICO = { shop: 'bolsa', eq: 'armadura', hab: 'libro', ev: 'medalla', menu: 'pergamino' };
function buildMenu() {
  const it = [['shop', 'Tienda', () => FORJA.tienda()], ['eq', 'Equipo', () => bolsa()], ['hab', 'Habilidades', () => PROG.habilidades()], ['ev', 'Eventos', eventos], ['menu', 'Menú', () => cajon(true)]];
  const m = $i('menu'); m.innerHTML = it.map(([k, n], i) => `<button class="mb" data-i="${i}" title="${n}" aria-label="${n}">${MB_ICO[k] ? `<img class="mbi" src="ui/ico/${MB_ICO[k]}.png?v=${window.ICV}" alt="" draggable="false">` : linea(k)}<span>${n}</span><b class="dot" data-d="${k}"${k === 'ev' ? ' id="evDot"' : ''} hidden></b></button>`).join('');
  m.onclick = e => { const b = e.target.closest('[data-i]'); if (b) it[+b.dataset.i][2]() };
  $i('mmring').onclick = () => typeof PROG !== 'undefined' ? PROG.mapa() : mapaMundo(); $i('pport').onclick = () => bolsa(); $i('tgt').onclick = () => G.tgt && fichaMob(G.tgt.k);
  $i('chat').addEventListener('click', e => { if (document.body.classList.contains('touch') && !e.target.closest('nav')) $i('chat').classList.toggle('ab') });
  document.querySelector('#chat nav').onclick = e => { const b = e.target.closest('button'); if (!b) return; document.querySelectorAll('#chat nav button').forEach(x => x.classList.toggle('on', x === b)); $i('chat').dataset.f = b.dataset.f };
  if (matchMedia('(pointer:coarse)').matches) { document.body.classList.add('touch'); $i('joy').hidden = false; joystick() }
}
function joystick() {
  const j = $i('joy'), k = j.querySelector('i'); let id = null;
  const mv = e => { const r = j.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; let dx = e.clientX - cx, dy = e.clientY - cy; const L = Math.hypot(dx, dy), M = r.width / 2 - 10;
    if (L > M) { dx *= M / L; dy *= M / L } k.style.transform = `translate(${dx}px,${dy}px)`; G.joy = L > 8 ? { x: dx / M, y: dy / M } : null };
  j.addEventListener('pointerdown', e => { id = e.pointerId; j.setPointerCapture(id); mv(e) });
  j.addEventListener('pointermove', e => { if (e.pointerId === id) mv(e) });
  const end = e => { if (e.pointerId !== id) return; id = null; G.joy = null; k.style.transform = ''; if (G.me) G.me.dest = null };
  j.addEventListener('pointerup', end); j.addEventListener('pointercancel', end);
}

// ---------------- anillo del objetivo (en el suelo, bajo el monstruo) ----------------
// ---------------- pantallas de carga ----------------
const ARTE = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => 'arte/carga' + n + '.jpg?v=3');
const TIPS = [
  'Toca el marco del monstruo arriba para ver su <b>ficha</b>: elemento, debilidad, botín y carta.',
  'Las habilidades del elemento contrario hacen <b>+50% de daño</b>. Fuego vence a Tierra, Agua a Fuego, Viento a Agua, Tierra a Viento.',
  'Lo sagrado hace <b>+60%</b> a los no-muertos de la Cripta de Varkh.',
  'Durante la <b>Hora Feliz</b> (primeros 15 min de cada hora) toda la EXP sube ×1,5.',
  'El botón <b>AUTO</b> caza solo: busca monstruos, usa tus habilidades, toma pociones y recoge el botín.',
  '<b>Toca la misión</b> y tu héroe camina hasta el objetivo, cruza los portales y caza lo que pide la misión.',
  'Los nombres en <b>naranja o rojo</b> son monstruos de nivel más alto que tú. En gris, ya no te dan casi nada.',
  'La <b>Caza diaria</b> cambia cada día y da zeny, pociones y cristales.',
  'Lo que brilla (rareza, refinado, auras) solo se gana jugando. La tienda es solo apariencia.',
  'Tab elige el monstruo más cercano. Espacio ataca.',
];
let ldTipT = null;
// cada viaje muestra una foto del lugar al que vas (ia3d/fondos.js las saca del juego)
const CARGA_V = 1;
function showLoad(title, sub, mapId) {
  const ld = $i('load'); ld.classList.remove('out'); ld.hidden = false;
  const a = ld.querySelector('.ld-a'); a.style.backgroundImage = `url(arte/mapa_${MAPAS[mapId] ? MAPAS[mapId].foto || mapId : 'lumen'}.jpg?v=${CARGA_V})`; a.style.animation = 'none'; void a.offsetWidth; a.style.animation = '';
  $i('ldw').innerHTML = esc(title || '') + (sub ? `<small>${esc(sub)}</small>` : '');
  const tip = () => $i('ldtip').innerHTML = TIPS[Math.floor(Math.random() * TIPS.length)]; tip(); clearInterval(ldTipT); ldTipT = setInterval(tip, 4000);
}
function loadStep(k, txt) { $i('ldb').style.transform = `scaleX(${k})`; if (txt != null) $i('ldt').textContent = txt; $i('ldp').textContent = Math.round(k * 100) + '%' }
function hideLoad() { const ld = $i('load'); loadStep(1); ld.classList.add('out'); clearInterval(ldTipT); setTimeout(() => { if (ld.classList.contains('out')) ld.hidden = true }, 500) }
// Viaje entre mapas con su pantalla de carga (el mundo se levanta detrás).
function travel(id, x, z) {
  if (G.traveling) return; G.traveling = true; const mp = MAPAS[id];
  showLoad(mp.n, mp.lv ? 'Nivel ' + mp.lv : 'Ciudad · zona segura', id); loadStep(.15, 'Abriendo el portal…');
  setTimeout(() => { loadStep(.55, 'Levantando el mundo…'); requestAnimationFrame(() => requestAnimationFrame(() => {
    KIT.load(KIT.falta(id)).then(() => { try { changeMap(id, x, z) } finally { G.traveling = false } loadStep(.9, 'Despertando a los monstruos…'); setTimeout(hideLoad, 450) }) })) }, 120);
}
