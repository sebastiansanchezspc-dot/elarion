// ui/agenda.js — «Hoy en Elarion»: qué está pasando ahora, qué viene después y qué puedes cobrar, en una sola pantalla.
// También viven aquí los encargos del día, la Fiebre de Oro y la Vela Dorada. El tema de cada día está en ui.js (TEMA).
const AGENDA = (() => {
  const F = FORJA, MIN = 6e4, loc = () => Date.now() - new Date().getTimezoneOffset() * MIN, nf = n => Math.round(n).toLocaleString('de-DE'), I = k => F.ico(k, '#fff');
  const semilla = s => () => (s = s * 16807 % 2147483647) / 2147483647, foto = id => `arte/mapa_${id}.jpg?v=${CARGA_V}`, da = (k, n) => { S.mats[k] = (S.mats[k] || 0) + n };
  const reloj = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return s >= 3600 ? Math.floor(s / 3600) + ' h ' + String(Math.floor(s / 60) % 60).padStart(2, '0') + ' min' : Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') };
  const irA = id => { const m = MAPAS[id]; goTo({ map: id, x: m.spawn[0], z: m.spawn[1] }); log('Caminando a ' + m.n + '…', 'sys') };
  const etapa = () => { let t = 0; F.ETAPAS.forEach((e, i) => { if (e.lv <= S.L) t = i }); return t };

  // ================= Vela Dorada: tú eliges tu media hora de EXP ×1,5 =================
  const vela = () => { const v = S.vela = S.vela || { n: 0, fin: 0, d: '' }; if (v.d !== hoy()) { v.d = hoy(); v.n = Math.min(2, v.n + 1) } return v };
  function enciende() { const v = vela(); if (!v.n || EV.feliz()) return; v.n--; v.fin = Date.now() + 30 * MIN; save(); log('Encendiste la Vela Dorada: EXP ×1,5 por 30 minutos.', 'ev'); if (typeof SONIDO !== 'undefined') SONIDO.toca('exito') }

  // ================= encargos del día =================
  // Cinco de nueve, distintos cada día y sólo de lo que ya tienes abierto. 20 puntos cada uno.
  const ENC = {
    caza: { t: 'Caza 30 monstruos cerca de tu nivel', n: 30, ic: 'espada', ok: () => 1, ir: () => irA(oroMapa(0)) },
    mats: { t: 'Junta 10 materiales', n: 10, ic: 'mat/hoja', ok: () => 1, ir: () => irA(oroMapa(1)) },
    forja: { t: 'Forja o refina una pieza', n: 1, ic: 'yunque', ok: () => S.q > 0, ir: () => SALON.abrir('forja') },
    enc: { t: 'Encanta una pieza', n: 1, ic: 'libro', ok: () => S.L >= 10, ir: () => SALON.abrir('grimorio') },
    aguja: { t: 'Supera un piso de la Aguja', n: 1, ic: 'circulo', ok: () => S.L >= 5, ir: () => CUMBRE.abrir('aguja') },
    jefes: { t: 'Vence a 2 jefes', n: 2, ic: 'calavera', ok: () => S.L >= 12, ir: () => PROG.mundo() },
    camp: { t: 'Vence al Campeón del momento', n: 1, ic: 'mat/laurel_campeon', ok: () => S.L >= 15, ir: () => CUMBRE.abrir('jefes') },
    est: { t: 'Vence al jefe de la estación', n: 1, ic: 'mat/hoja', ok: () => S.L >= ESTACION.NIV, ir: () => CUMBRE.abrir('est') },
    duelo: { t: 'Pelea un duelo en la Arena', n: 1, ic: 'espada', ok: () => S.L >= 20, ir: () => CUMBRE.abrir('arena') },
  };
  const PREMIOS = [[40, () => S.L * 100, 'moneda', z => nf(z) + ' zeny', z => { S.z += z }], [80, () => 3, 'piedra_temple', () => '3 Piedras de Temple', () => da('temple', 3)], [100, () => 40, 'gema', () => '40 cristales y 1 Laurel', () => { S.cris = (S.cris || 0) + 40; da('laurel_campeon', 1) }]];
  function enc() {
    const h = hoy(); if (S.enc && S.enc.d === h) return S.enc;
    const r = semilla([...h].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7) % 1e6 + 1e6 + S.L), L = Object.keys(ENC).filter(k => ENC[k].ok()), fijo = 'caza', otros = L.filter(k => k !== fijo).map(k => [r(), k]).sort((a, b) => a[0] - b[0]).map(x => x[1]).slice(0, 4);
    return S.enc = { d: h, L: [fijo, ...otros], p: {}, c: {} };
  }
  const listo = k => (enc().p[k] || 0) >= ENC[k].n, puntos = () => Math.round(enc().L.filter(listo).length * 100 / enc().L.length);
  const sem = () => { const w = TORRE.sem(); if (!S.encS || S.encS.w !== w) S.encS = { w, d: [], c: 0 }; return S.encS };
  function suma(k, n = 1) {
    const E = enc(); if (!E.L.includes(k) || listo(k)) return; E.p[k] = Math.min(ENC[k].n, (E.p[k] || 0) + n); if (!listo(k)) return;
    log('[Encargo] ' + ENC[k].t + ': listo.', 'ev'); const p = puntos(); if (p >= 100) { const W = sem(); if (!W.d.includes(E.d)) W.d.push(E.d); toast('¡Encargos del día completos!') } else toast('Encargo listo · ' + p + ' de 100'); save();
  }
  const cobrables = () => { const E = enc(), p = puntos(); return PREMIOS.filter(([q]) => p >= q && !E.c[q]) }, semPend = () => sem().d.length >= 4 && !sem().c;
  function cobraEnc(q) { const P = PREMIOS.find(x => x[0] === q); if (!P || !cobrables().includes(P)) return; const v = P[1](); enc().c[q] = 1; P[4](v); save(); updHud(true); aviso_('+' + P[3](v)) }
  function cobraSem() { if (!semPend()) return; if (S.inv.length >= F.BAG) return toast('Tu bolsa está llena. Haz espacio y vuelve.'); sem().c = 1; const it = F.nuevo(F.SLOT_K[Math.floor(Math.random() * F.SLOT_K.length)], etapa(), 3); F.guardaEn(it); save(); aviso_('Recibiste ' + F.nombre(it)); if (typeof SONIDO !== 'undefined') SONIDO.toca('legendario') }
  const aviso_ = t => { nota = t; if (typeof SONIDO !== 'undefined') SONIDO.toca('premio') };

  // ================= Fiebre de Oro: minutos 30 a 36 de cada hora, en un campo que ya conoces =================
  const oroOn = () => { const m = new Date().getMinutes(); return m >= 30 && m < 36 }, horaN = () => Math.floor(loc() / 36e5);
  function oroMapa(sd) { const lv = id => { const m = /\d+/.exec(MAPAS[id].lv || ''); return m ? +m[0] : 99 }, L = Object.keys(MAPAS).filter(id => MAPAS[id].tipo === 'campo' && (S.seen[id] || id === 'pradera') && /\d/.test(MAPAS[id].lv || '')).sort((a, b) => Math.abs(lv(a) + 4 - S.L) - Math.abs(lv(b) + 4 - S.L)), C = L.filter(id => Math.abs(lv(id) + 4 - S.L) <= 12); const P = C.length ? C : L.slice(0, 2); return P[(sd * 7919) % P.length] }
  function oro() { const h = horaN(); if (!S.oro || S.oro.h !== h) S.oro = { h, m: oroMapa(h), ola: 0, rey: 0 }; return S.oro }
  const vivos = () => G.mobs.filter(m => m.oro && !m.dead);
  function parecido(tier) { return Object.values(MOBS).filter(d => d.tier === tier && !d.ev && !d.est && d.xp && d.g).sort((a, b) => Math.abs(a.lv - S.L) - Math.abs(b.lv - S.L))[0] }
  function dorado(rey) {
    const a = Math.random() * Math.PI * 2; let p = null; for (let i = 0; i < 14 && !p; i++) { const b = a + i * .9, q = 8 + Math.random() * 6, x = G.me.x + Math.cos(b) * q, z = G.me.z + Math.sin(b) * q; if (!blocked(x, z, .9) && Math.abs(x) < G.W.W / 2 - 8 && Math.abs(z) < G.W.Hh / 2 - 8) p = { x, z } } p = p || freeSpot(8);
    const m = makeMob('dorado', p); if (!m) return; const tier = rey ? 'campo' : 'medio', q = BAL.mob(S.L, tier), r = parecido(tier), e = (S.L + 4) / (r.lv + 4);
    m.d = Object.assign({}, m.d, { lv: S.L, hp: Math.round(q.hp * (rey ? .8 : 1.1)), atk: q.atk, xp: Math.round(r.xp * Math.pow(e, 1.8)), g: rey ? [S.L * 60, S.L * 90] : [S.L * 7, S.L * 12], rare: 0, flee: rey ? 0 : 1, agg: rey ? 260 : 0, respawn: 1e9, drops: rey ? [['temple', 1, 4], ['polvo', 1, 3]] : [['temple', .35], ['polvo', .3]], eq: rey ? 1 : .15, minR: rey ? 2 : 0 });
    if (rey) { m.d.n = m.name = 'Rey Dorado'; m.d.boss = 1; m.o.scale.setScalar(2.1); m.H *= 2.1; m.h = m.H + .35; m.rng += 1; m.fix = 1; m.tag.className = 'tag boss' }
    m.hp = m.mhp = m.d.hp; m.oro = rey ? 2 : 1; m.tag._h = null; fxBurst(m.o, '#ffd34a', { pos: [0, .6, 0], n: rey ? 26 : 12, up: 1.6, sp: 2.4 }); return m;
  }
  const retira = () => { for (const m of vivos()) { m.dead = true; m.deadT = 9; m.o.visible = false; if (G.tgt === m) G.tgt = null } };
  function oroTick() {
    if (!oroOn()) return vivos().length && retira(); const O = oro(); if (O.rey || G.map !== O.m || G.me.dead || G.cine || vivos().length) return;
    if (O.ola < 3) { const n = [4, 5, 6][O.ola++]; for (let i = 0; i < n; i++) dorado(false); toast('Fiebre de Oro · oleada ' + O.ola + ' de 3') }
    else { dorado(true); toast('¡El Rey Dorado salió a pelear!'); if (typeof SONIDO !== 'undefined') SONIDO.toca('jefe') } save();
  }

  // ================= lo que pasa hoy =================
  // cada uno devuelve { e: 'ahora' | 'tarde' | '', tx, t (ms), b (botón), f, cobra }
  const E = [];
  const pon = o => { E.push(o); return o };
  const cierraY = f => () => { cerrar(); f() };
  pon({ id: 'oro', n: 'Fiebre de Oro', foto: () => oro().m, p: 9, d: () => `Tres oleadas de Brotines Dorados y su rey en ${MAPAS[oro().m].n}. El rey suelta una pieza Épica.`, v() { const m = new Date(), min = m.getMinutes() + m.getSeconds() / 60; if (oroOn() && !oro().rey) return { e: 'ahora', t: (36 - min) * MIN, b: 'Ir', f: cierraY(() => irA(oro().m)) }; return { e: 'tarde', t: ((30 - min + 60) % 60 || 60) * MIN } } });
  pon({ id: 'camp', n: () => 'Campeón: ' + MOBS[CUMBRE.campeon().k].n.split(',')[0], foto: () => CUMBRE.casa(CUMBRE.campeon().k), p: 8, d: () => 'Más vida, más golpe. Da Laureles y su carta sale con más suerte.', v() { const c = CUMBRE.campeon(); return CUMBRE.activo() && !c.ok ? { e: 'ahora', t: CUMBRE.faltaMs(), b: 'Ver', f: () => CUMBRE.abrir('jefes') } : { e: 'tarde', t: CUMBRE.activo() ? CUMBRE.faltaMs() + 80 * MIN : CUMBRE.faltaMs() } } });
  pon({ id: 'est', n: () => ESTACION.ahora().n, foto: () => ESTACION.ahora().id, p: 5, d: () => `El primer jefe del día da ${Math.round(6 * TEMA('est'))} de ${MATS[ESTACION.ahora().mat].n} más.`, v: () => S.L < ESTACION.NIV ? null : ESTACION.hoy() ? { e: '', tx: 'Bono de hoy cobrado', b: 'Volver', f: () => CUMBRE.abrir('est') } : { e: 'ahora', tx: 'Bono de hoy', b: 'Entrar', f: () => CUMBRE.abrir('est') } });
  pon({ id: 'asalto', n: 'Asaltos de la semana', foto: () => 'trono', p: 4, d: () => 'Tres jefes de nivel 120 en la misma sala. Cofre grande una vez por semana.', v() { if (S.L < 110) return null; const w = S.asalto && S.asalto.w === TORRE.sem() ? S.asalto.h : {}, q = 3 - Object.keys(w).length; return q ? { e: 'ahora', tx: q === 1 ? 'Queda 1 cofre' : 'Quedan ' + q + ' cofres', b: 'Ver', f: () => CUMBRE.abrir('jefes') } : null } });
  pon({ id: 'aguja', n: 'Aguja del Alba', foto: () => 'observatorio', p: 3, d: () => 'Un piso más arriba, un guardián cada diez.', v() { const p = CUMBRE.premioSem(), mx = (S.torre && S.torre.max) || 0; return S.L < 5 ? null : { e: 'ahora', tx: 'Récord: piso ' + mx, b: 'Subir', f: () => CUMBRE.abrir('aguja'), cobra: p.n ? { t: 'Premio de la Aguja', b: 'Ver', f: () => CUMBRE.abrir('aguja') } : null } } });
  pon({ id: 'cal', n: 'Calendario de entrada', foto: () => 'lumen', p: 0, v: () => ({ e: '', cobra: CALENDARIO.pend() ? { t: 'Calendario de entrada', b: 'Cobrar', f: cierraY(() => CALENDARIO.abrir()) } : null }) });
  const estado = () => E.map(o => { const v = o.v(); return v && Object.assign({ o, n: typeof o.n === 'function' ? o.n() : o.n }, v) }).filter(Boolean);
  const pendiente = () => CALENDARIO.pend() || CUMBRE.premioSem().n > 0 || cobrables().length > 0 || semPend();

  // ================= pantalla =================
  let nota = '', sel = null; const B = ESCENA.B, ic = k => I(k), mo = k => `<img class="mo" src="ui/ico/mob/${k}.webp?v=${CARA_VER}" alt="">`;
  const FI = { oro: () => 'dorado', camp: () => CUMBRE.campeon().k, est: () => ESTACION.ahora().jefe, asalto: () => 'elarion', aguja: () => 'azimar' };
  function carteles() {   // todo lo de hoy como carteles: lo que está pasando primero
    const v = vela(), fe = EV.feliz(), L = estado().filter(x => x.o.id !== 'cal').map(x => ({ id: x.o.id, n: x.n, d: x.o.d ? x.o.d() : '', foto: x.o.foto(), fi: FI[x.o.id] && FI[x.o.id](), ya: x.e === 'ahora', p: x.o.p, t: x.t, q: x.e === 'tarde' ? 'En ' : 'Quedan ', tx: x.tx, b: x.b, f: x.f, s: !!x.cobra }));
    L.push({ id: 'vela', n: 'Vela Dorada', d: 'Media hora con EXP ×1,5, cuando tú quieras. Recibes una al día y puedes juntar dos.', foto: 'ciudadela', ic: 'sol', ya: fe || v.n > 0, p: 2, t: fe ? v.fin - Date.now() : null, q: 'Quedan ', tx: v.n ? 'Tienes ' + v.n : 'Mañana otra', b: !fe && v.n ? 'Encender' : '', f: () => { enciende(); pan.pinta() } });
    L.push({ id: 'cal', n: 'Premio de entrada', d: 'Un premio cada día que entras. Cada 15 días, uno grande: trajes y apariencias.', foto: 'lumen', ic: 'cofre', ya: !!CALENDARIO.pend(), p: CALENDARIO.pend() ? 7 : 1, tx: CALENDARIO.pend() ? 'Listo para cobrar' : 'Canjeado hoy', b: CALENDARIO.pend() ? 'Cobrar' : 'Ver calendario', f: cierraY(() => CALENDARIO.abrir()), s: !!CALENDARIO.pend() });
    if (S.L >= 20) L.push({ id: 'arena', n: 'Arena de Campeones', d: 'Duelos de uno contra uno y de tres contra tres. Todos pelean con la misma fuerza.', foto: 'bastion', ic: 'espadas', fi: 0, ya: true, p: 2.5, tx: TEMA('arena') > 1 ? 'Hoy +25% de puntos' : 'Temporada abierta', b: 'Pelear', f: cierraY(() => CUMBRE.abrir('arena')) });
    return L.sort((a, b) => b.ya - a.ya || (a.ya ? b.p - a.p : (a.t || 9e9) - (b.t || 9e9))) }
  let C_ = [];
  function vHoy() { C_ = carteles(); const g = C_.find(x => x.id === sel) || C_[0], T = TEMA();
    return { fondo: foto(g.foto), cls: 'hev', top: `<span class="hev-te">${T.n}: ${T.d}</span>`, html: `<div class="hev-iz"><div class="es-fi" data-fi="${g.fi || ''}">${g.fi ? '' : ic(g.ic).replace('class="i3', 'class="i3 gr')}</div><div class="hev-t"><h2 class="es-h2">${esc(g.n)}</h2><p class="es-tx">${esc(g.d)}</p><span class="es-cl"${g.t != null ? ` data-t="${Date.now() + g.t}" data-q="${g.q}"` : ''}>${g.t != null ? '' : g.tx || ''}</span>${g.b ? B('hace', g.id, g.b) : ''}</div></div>
      <div class="hev-g" data-rueda>${C_.map((x, i) => `<button class="hev-p es-e${x === g ? ' on' : ''}${x.ya ? ' ya' : ''}" style="--i:${i};--im:url(../${foto(x.foto)})" data-a="mira" data-v="${x.id}">${x.fi ? mo(x.fi) : ic(x.ic)}<b>${esc(x.n.replace('Campeón: ', ''))}</b><small${x.t != null ? ` data-t="${Date.now() + x.t}" data-q="${x.q}"` : ''}>${x.t != null ? '' : x.tx || ''}</small>${x.s ? '<s></s>' : ''}</button>`).join('')}</div>` } }
  const mobNv = () => { const L = Object.keys(MOBS).filter(k => !MOBS[k].boss && !MOBS[k].est && MOBS[k].lv <= S.L); return L.sort((a, b) => MOBS[b].lv - MOBS[a].lv)[0] || Object.keys(MOBS)[0] };
  const FE = { caza: () => oroMapa(0), mats: () => oroMapa(1), forja: () => 'forja', enc: () => 'aeris', aguja: () => 'observatorio', jefes: () => 'trono', camp: () => CUMBRE.casa(CUMBRE.campeon().k), est: () => ESTACION.ahora().id, duelo: () => 'bastion' }, FM = { caza: mobNv, camp: FI.camp, est: FI.est, jefes: () => 'elarion' };
  function vEnc() { const E = enc(), p = puntos(), W = sem(), d = Math.min(4, W.d.length), ps = semPend();
    return { fondo: foto('ciudadela'), cls: 'hen', top: `<span class="hev-te">${nota ? esc(nota) : 'Cambian a medianoche'}</span>`, html: `<div class="hen-c">${E.L.map((k, i) => { const x = ENC[k], n = E.p[k] || 0, ok = listo(k); return `<div class="hen-t es-e${ok ? ' ok' : ''}" style="--i:${i};--im:url(../${foto(FE[k]())});--p:${n / x.n * 100}%">${k === 'duelo' ? `<img src="${AMIGOS.cara(S.cls)}" alt="">` : FM[k] ? mo(FM[k]()) : ic(x.ic)}<b>${x.t}</b><i></i><small>${ok ? 'Listo' : n + ' de ' + x.n}</small>${ok ? '' : B('ir', k, 'Ir', 'sec')}</div>` }).join('')}</div>
      <div class="hen-r"><div class="hen-l"><i style="width:${p}%"></i>${PREMIOS.map(([q, v, k, t]) => { const si = p >= q && !E.c[q]; return `<button class="hen-k${E.c[q] ? ' ya' : si ? ' si' : ''}${si ? '' : ' no'}" style="--x:${q}%" data-a="cobra" data-v="${q}" aria-label="${t(v())}, ${q} puntos">${ic(k)}<small>${si ? 'Cobrar' : E.c[q] ? 'Cobrado' : t(v()).replace('Piedras de Temple', 'Piedras').replace(' y 1 Laurel', ' cristales').replace('cristales cristales', 'cristales')}</small></button>` }).join('')}</div>
      <button class="hen-se es-pn${W.c ? ' ya' : ps ? ' si' : ''}${ps ? '' : ' no'}" data-a="cobraSem">${ic('cofre')}<span><b>Pieza Legendaria</b><small>${W.c ? 'Vuelve el lunes' : ps ? 'Cobrar' : d + ' de 4 días completos'}</small></span></button></div>` } }
  const pan = ESCENA.nueva('agenda', { tabs: [['hoy', 'Eventos'], ['enc', 'Encargos', () => cobrables().length || semPend()]], pinta: t => t === 'enc' ? vEnc() : vHoy(), cambia: () => { nota = '' },
    clic(a, v) { if (a === 'mira') { sel = v; return pan.pinta() } if (a === 'ir') return cierraY(ENC[v].ir)(); if (a === 'cobra') { cobraEnc(+v); return pan.pinta() } if (a === 'cobraSem') { cobraSem(); return pan.pinta() }
      const x = C_.find(q => q.id === v); if (!x || !x.f) return; if (/CUMBRE/.test(String(x.f))) pan.cerrar(); x.f() },
    tras(c) { const f = c.querySelector('[data-fi]'); if (f && f.dataset.fi) FIGURA.pon(f, FIGURA.mob(f.dataset.fi)); pulso() } });
  const abrir = t => { nota = ''; sel = null; pan.abrir(t === 'enc' ? 'enc' : 'hoy') }, cerrar = () => pan.cerrar();
  // tres líneas para la bienvenida: qué hay ahora, qué viene y el premio de hoy
  function resumen() { const L = estado(), a = L.filter(x => x.e === 'ahora').sort((p, q) => q.o.p - p.o.p)[0], t = L.filter(x => x.e === 'tarde').sort((p, q) => p.t - q.t)[0]; return `<p class="rg-ag">${a ? `<span><i>Ahora</i>${esc(a.n)}</span>` : ''}${t ? `<span><i>En ${reloj(t.t)}</i>${esc(t.n)}</span>` : ''}${CALENDARIO.pend() ? '<span><i>Por cobrar</i>Premio de entrada</span>' : ''}</p>` }
  function pulso() { if (!pan.on) return; let fin = false; pan.caja.querySelectorAll('[data-t]').forEach(e => { const q = +e.dataset.t - Date.now(); if (q <= 0) fin = true; e.textContent = (e.dataset.q || '') + reloj(q) }); if (fin) setTimeout(() => pan.pinta(), 60) }

  // ================= cinta de aviso con botón «Ir» =================
  function cinta(t, f) { const v = document.getElementById('agCin'); if (v) v.remove(); if (S.avisa === 0 || G.mobs.some(m => m.d.boss && m.aggro && !m.dead) || document.body.matches('.heroe-on,.cumbre-on,.salon-on,.escena-on') || G.cine) return; const d = document.createElement('div'); d.id = 'agCin'; d.innerHTML = `<b>${esc(t)}</b><button data-a="i">Ir</button><button data-a="x" aria-label="Cerrar">×</button>`; d.onclick = e => { const b = e.target.closest('button'); if (!b) return; d.remove(); if (b.dataset.a === 'i') f() }; document.body.appendChild(d); setTimeout(() => d.remove(), 12000) }

  // ================= enganches =================
  const km = killMob; killMob = function (m) {
    if (!m || m.dead) return km.apply(this, arguments); const a = Object.values(S.mats).reduce((x, y) => x + y, 0), mvp = m.mvp, d = m.d, r = km.apply(this, arguments);
    try { if (d.lv >= S.L - 12) suma('caza'); const g = Object.values(S.mats).reduce((x, y) => x + y, 0) - a; if (g > 0) suma('mats', g); if (d.boss) suma('jefes'); if (mvp) suma('camp'); if (d.est && d.boss) suma('est');
      if (m.oro === 2) { oro().rey = 1; save(); log('[Evento] Venciste al Rey Dorado. La fiebre vuelve en la próxima hora.', 'ev') } } catch (e) { console.warn('agenda', e) } return r };
  for (const [f, k] of [['forjarPieza', 'forja'], ['refinarPieza', 'forja'], ['encantarPieza', 'enc']]) { const v = F[f]; F[f] = function () { const r = v.apply(this, arguments); if (r) suma(k); return r } }
  eventos = () => abrir(); eventosPend = pendiente;
  let tE = 0, orA = null, veA = null; eventTick = function (dt) {
    if ((tE -= dt) > 0) return; tE = 1; vela(); const f = EV.feliz(), g = oroOn();
    if (S.daily) { const d = S.daily; if (d.n >= d.need && !d.done) { S.z += S.L * 150; S.pots += 5; S.cris += 30; log('Caza diaria de ayer cobrada: +' + nf(S.L * 150) + ' zeny, 5 pociones y 30 cristales.', 'sys') } delete S.daily; save(); updQuest() }
    if (veA && !f) log('La Vela Dorada se apagó.', 'sys'); veA = f; if (orA !== null && g && !orA && S.L >= 5) { const id = oro().m; log('[Evento] Fiebre de Oro en ' + MAPAS[id].n + '.', 'ev'); if (G.map !== id) cinta('Fiebre de Oro en ' + MAPAS[id].n, () => irA(id)) } orA = g; try { oroTick() } catch (e) { console.warn('fiebre', e) }
    const p = $i('evDot'); if (p) p.hidden = !pendiente(); $i('clock').textContent = new Date().toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' }) + (f ? ' · EXP ×1,5' : ''); pulso() };
  return { abrir, cerrar, resumen, pon, suma, enc, puntos, vela, enciende, oro, oroOn, oroMapa, estado, pendiente, cinta, irA, etapa, get on() { return pan.on } };
})();
