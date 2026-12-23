// ui/calendario.js — calendario de entrada: cada día que entras marcas un día y canjeas su premio. Faltar un día no pierde nada.
// Cada 15 días hay un premio grande (traje, aura o montura). Todo se gana entrando; nada de aquí se vende.
const CALENDARIO = (() => {
  const mat = (k, n) => { S.mats[k] = (S.mats[k] || 0) + n }, etapa = () => { let t = 0; FORJA.ETAPAS.forEach((e, i) => { if (e.lv <= S.L) t = i }); return t }, nf = n => n.toLocaleString('de-DE');
  const pieza = q => { const it = FORJA.nuevo(FORJA.SLOT_K[Math.floor(Math.random() * FORJA.SLOT_K.length)], etapa(), q); FORJA.guardaEn(it); return FORJA.nombre(it) + ' (' + FORJA.RAR_N(q) + ')' };
  const deEtapa = () => { const L = FORJA.ETAPAS[etapa()].mats; return L[Math.floor(Math.max(0, est().n - 1) / 15) % L.length] }, I = f => `ui/ico/${f}.png?v=${window.ICV}`;
  // [dibujo, texto corto, qué hace]
  const DIAS = [
    () => ['moneda', nf(500 + S.L * 120), () => { S.z += 500 + S.L * 120 }, 'zeny'],
    () => ['pocion', '×6', () => { S.pots += 6 }, 'pociones'],
    () => ['piedra_temple', '×2', () => mat('temple', 2), 'Piedras de Temple'],
    () => ['gema', '×30', () => { S.cris = (S.cris || 0) + 30 }, 'cristales'],
    () => ['estrella', '×8', () => mat('polvo', 8), 'Polvo Arcano'],
    () => ['alas', '×4', () => { S.plE += 3; S.plR += 1 }, 'Plumas de viaje'],
    () => ['cofre', 'Épica', () => pieza(2), 'pieza de equipo Épica'],
    () => ['moneda', nf(1000 + S.L * 200), () => { S.z += 1000 + S.L * 200 }, 'zeny'],
    () => ['piedra_temple', '×3', () => mat('temple', 3), 'Piedras de Temple'],
    () => { const k = deEtapa(); return [MATS[k].ico, '×8', () => mat(k, 8), MATS[k].n] },
    () => ['gema', '×40', () => { S.cris = (S.cris || 0) + 40 }, 'cristales'],
    () => ['pocion', '×12', () => { S.pots += 12 }, 'pociones'],
    () => ['estrella', '×14', () => mat('polvo', 14), 'Polvo Arcano'],
    () => ['cofre', 'Épica+', () => pieza(Math.random() < .3 ? 3 : 2), 'pieza Épica, a veces Legendaria'],
  ];
  // premios grandes, en orden. El que ya tienes se salta; cuando los tienes todos, sale una pieza legendaria.
  const GRAN = [['full', 'vigia'], ['montura', 'zorro'], ['aura', 'mariposas'], ['full', 'cartografo'], ['aura', 'estelar'], ['full', 'medianoche']];
  AURAS.mariposas.src = AURAS.estelar.src = 'calendario';
  const tengo = ([c, k]) => c === 'montura' ? MONTURA.tengo(k) : !!S.own[c + ':' + k];
  const nomG = g => !g ? 'Pieza Legendaria' : g[0] === 'montura' ? MONTURA.D[g[1]].n : g[0] === 'aura' ? AURAS[g[1]].n : TRAJE_FULL[g[1]].n, tipG = g => !g ? 'y 150 cristales' : { full: 'Traje completo', aura: 'Aura', montura: 'Montura' }[g[0]];
  const fotoG = g => !g ? I('cofre') : `ui/ico/ap/${g[0]}_${g[1]}.webp?v=${window.ICV}`, colG = g => !g ? '#ffcf5a' : g[0] === 'montura' ? MONTURA.D[g[1]].c : g[0] === 'aura' ? AURAS[g[1]].c : '#ffc48a';
  // n: días ya canjeados · d: último día canjeado · v: último día en que se abrió solo
  const est = () => S.cal || (S.cal = { n: 0, d: '', v: '' }), pend = () => { const E = est(), h = hoy(); if (E.d > h) E.d = h; return E.d < h }, faltan = () => GRAN.filter(g => !tengo(g));
  const premio = i => { const p = DIAS[i](); return { ico: p[0], t: p[1], da: p[2], n: p[3] } };
  function canjear() {
    const E = est(); if (!pend()) return; const i = E.n % 15, p = i < 14 ? premio(i) : null; if ((i === 6 || i > 12) && (i < 14 || !faltan().length) && S.inv.length >= FORJA.BAG) return toast('Tu bolsa está llena. Haz espacio y vuelve a canjear.'); E.n++; E.d = hoy(); let que;
    if (i === 14) { const g = faltan()[0]; E.g = g || null; if (!g) { que = pieza(3) + ' y 150 cristales'; S.cris = (S.cris || 0) + 150 } else { que = nomG(g); if (g[0] === 'montura') MONTURA.dar(g[1]); else { S.own[g.join(':')] = 1; ponAp(S.o, g[0], g[1]); dressMe() } }
      log('Gran premio del calendario: ' + que + '.', 'ev'); if (typeof SONIDO !== 'undefined') SONIDO.toca('legendario') }
    else { const r = p.da(); que = r && typeof r === 'string' ? r : (p.t[0] === '×' ? p.t.slice(1) + ' ' : p.t + ' ') + p.n; log('Calendario, día ' + E.n + ': ' + que + '.', 'sys'); if (typeof SONIDO !== 'undefined') SONIDO.toca('premio') }
    save(); updHud(true); abrir(que); if (i === 14) fxBurst(G.me.P.g, '#ffd98a', { pos: [0, .9, 0], n: 20, up: 1.4, sp: 2.4 });
  }
  let que = '';
  const pan = ESCENA.nueva('calend', { tabs: [['c', 'Calendario']], pinta() {
    const E = est(), p = pend(), hecho = E.n % 15 || (!p && E.n ? 15 : 0), base = E.n - hecho, g = hecho === 15 && E.g !== undefined && !p ? E.g : faltan()[0], hoyI = p ? hecho : hecho - 1, q = 15 - hecho;
    const c = i => { const x = premio(i), h = i < hecho; return `<div class="di-dia es-e${h ? ' si' : ''}${i === hoyI ? ' hoy' : ''}" style="--i:${i}"><em>${base + i + 1}</em><img src="${I(x.ico)}" alt=""><b>${x.t}</b></div>` };
    pan_g = g; return { fondo: ESCENA.foto('lumen'), cls: 'di', html: `<div class="di-iz"><div class="es-fi" data-g>${g && g[0] === 'full' ? '' : `<img class="di-gr" src="${fotoG(g)}" alt="">`}</div><div class="di-t"><small>Premio del día ${base + 15}, ${tipG(g).toLowerCase()}</small><h2 class="es-h2">${esc(nomG(g))}</h2><p class="es-tx">${que ? 'Recibiste ' + esc(que) + '.' : hoyI === 14 && p ? '¡Hoy toca!' : q ? (q === 1 ? 'Falta 1 día.' : 'Faltan ' + q + ' días.') + ' Si un día no entras, no pierdes nada.' : 'Mañana empieza otra hoja.'}</p></div></div>
      <aside class="di-p es-pn"><div class="di-cal">${DIAS.map((_, i) => c(i)).join('')}<div class="di-dia gran es-e${hecho === 15 ? ' si' : ''}${hoyI === 14 ? ' hoy' : ''}" style="--i:14"><em>${base + 15}</em><img src="${fotoG(g)}" alt=""><b>Grande</b></div></div>${p ? ESCENA.B('can', '', 'Cobrar ' + (hoyI === 14 ? 'el premio grande' : (x => x.t.replace('×', '') + ' ' + esc(x.n))(premio(hoyI)))) : ESCENA.B('ya', '', 'Vuelve mañana por otro', 'no')}</aside>` } },
    tras(c) { if (pan_g && pan_g[0] === 'full') FIGURA.pon(c.querySelector('[data-g]'), FIGURA.heroe({ cls: S.cls, o: Object.assign(conAlas(Object.assign({}, S.o)), { traje: pan_g[1] }) })) }, clic: a => a === 'can' && canjear() }); let pan_g = null;
  function abrir(q) { que = q || ''; pan.abrir('c') }
  const linea = () => { const h = est().n % 15, q = 15 - h; return `Llevas ${est().n} ${est().n === 1 ? 'día' : 'días'}. ${pend() && q === 1 ? '¡Hoy toca el premio grande!' : (q === 1 ? 'Falta 1 día' : 'Faltan ' + q + ' días') + ' para: ' + esc(nomG(faltan()[0]))}` };
  // se abre solo una vez al día, cuando no hay nada más en pantalla ni monstruos encima
  const libre = () => S && S.eq && G.started && !G.prueba && S.L >= 3 && !G.cine && !G.traveling && !G.me.dead && !G.auto && $i('win').hidden && $i('dlg').hidden && !document.body.dataset.prog && !['heroe-on', 'cumbre-on', 'llega', 'salon-on', 'escena-on'].some(c => document.body.classList.contains(c)) && !document.querySelector('#regreso,#asc,#torreFin') && !window.REVISOR && !(G.me.inCombat > 0);
  let listo = 0; setInterval(() => { try { if (!S || !libre()) { listo = 0; return } if (est().v === hoy() || !pend()) return; if (++listo < 3) return; est().v = hoy(); save(); abrir() } catch (e) { console.warn('calendario', e) } }, 900);
  { const mu = CAJON.find(c => c[0] === 'Mundo'), i = mu[1].findIndex(x => x[0] === 'ev'); mu[1].splice(i, 0, ['ev', 'Calendario', 'Menú Calendario', () => abrir()]) }
  return { abrir, pend, linea, canjear, est, GRAN };
})();
