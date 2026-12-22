// torre.js — la Aguja del Alba: 100 pisos que se suben de a uno, y más arriba una subida sin fin. Cada piso es una sala cerrada con monstruos
// a la altura del piso (del nivel 5 al 120); cada 10 pisos espera un guardián. Los pisos no reaparecen: limpias la sala
// y eliges subir o salir. Premios: Sellos de la Aguja (para canjear) y materiales para fabricar equipo de la Aguja.
const TORRE = (() => {
  const PISOS = 100, nivelDe = f => Math.min(120, Math.round(4 + f * 1.16));
  Object.assign(MATS, {
    sello_aguja: { n: 'Sello de la Aguja', c: '#9fd0ff' },
    arena_alba: { n: 'Arena del Alba', c: '#ffd9a0' },
    hilo_astral: { n: 'Hilo Astral', c: '#c9b0ff' },
    nucleo_guardian: { n: 'Núcleo de Guardián', c: '#ff9a5a' },
  });
  // la sala: piedra clara y luz de amanecer que entra desde arriba; cambia de tono cada 25 pisos
  const TONOS = [
    { cielo: ['#2a3a6a', '#7a9ad0'], niebla: ['#46557e', 24, 95], suelo: ['#5a6078', '#6c7390'], luces: ['#ffd9a0', '#9fd0ff'], roca: '#7a8098' },
    { cielo: ['#3a2a5a', '#a07ac8'], niebla: ['#56427a', 24, 95], suelo: ['#5c5070', '#6e6288'], luces: ['#e0b0ff', '#ffd9a0'], roca: '#8a7aa0' },
    { cielo: ['#4a1e16', '#c86a3a'], niebla: ['#6a3424', 24, 95], suelo: ['#5a4038', '#6e5046'], luces: ['#ffb06a', '#ffd9a0'], roca: '#8a6a5a' },
    { cielo: ['#0e1430', '#3a4a8a'], niebla: ['#1e2650', 22, 90], suelo: ['#3a3e58', '#4a5070'], luces: ['#9fd0ff', '#fff1a0'], roca: '#5a6080' },
  ];
  // qué monstruos suben: los de nivel cercano al del piso (pasado el piso 100 siguen en nivel 120, cada vez más duros)
  const normales = () => Object.keys(MOBS).filter(k => { const d = MOBS[k]; return !d.boss && !d.rare && !d.ev && d.hp && d.lv && (typeof MOBGLB !== 'undefined' && MOBGLB.has(k) || typeof MOBDES !== 'undefined' && MOBDES[k]) });
  const jefes = () => Object.keys(MOBS).filter(k => { const d = MOBS[k]; return d.boss && !d.ev && d.lv && (typeof MOBGLB !== 'undefined' && MOBGLB.has(k) || typeof MOBDES !== 'undefined' && MOBDES[k]) });
  const cercanos = (L, lista, n) => lista.slice().sort((a, b) => Math.abs(L - MOBS[a].lv) - Math.abs(L - MOBS[b].lv)).slice(0, n);
  // semana de juego: cambia los lunes a la medianoche de quien juega
  const sem = () => Math.floor(((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5 + 3) / 7);
  let piso = 0, limpio = false, panel = null;
  function mapaPiso(f) {
    const L = nivelDe(f), tono = TONOS[Math.min(3, Math.floor((f - 1) / 25))], jefe = f % 10 === 0, sd = f * 7919 % 9973;
    const pool = cercanos(L, normales(), f > 100 ? 9 : 4), r = i => pool[(sd + i * 3) % pool.length];
    const mobs = jefe ? [[(l => l[Math.floor(f / 10) % l.length])(cercanos(L, jefes(), f > 100 ? 6 : 1)), 1, { x: 0, z: -18 }], [r(0), 3]] : [[r(0), 4 + Math.floor(f / 25)], [r(1), 3 + Math.floor(f / 34)], [r(2), 2]];
    MAPAS.aguja = Object.assign({ n: 'Aguja del Alba · Piso ' + f, tipo: 'mazmorra', estilo: 'gruta', w: 64, h: 64, seed: 500 + f, amp: 0, lv: String(L), sol: 1.05,
      camino: '#8a8aa0', caminos: [[[0, 26], [0, -26]]], portales: [{ x: 0, z: 29, a: 'lumen', tx: 0, tz: 20, n: 'Salir de la Aguja' }],
      mobs, deco: { cristal: 24, estalagmita: 16, roca_cueva: 12 }, spawn: [0, 22], bgm: 'mazmorra' }, tono);
    return { L, jefe };
  }
  // stats a la altura del piso, desde los del propio monstruo
  function escala(m, L, f, jefe) {
    const d0 = m.d, ov = Math.max(0, f - PISOS), vh = Math.pow(1.05, ov), va = Math.pow(1.025, ov), k = (L + 6) / (d0.lv + 6), boss = !!d0.boss;
    const d = Object.assign({}, d0, { lv: L, hp: Math.round(d0.hp * Math.pow(k, 1.75) * (boss ? 1 : 1.1) * vh), atk: Math.round(d0.atk * Math.pow(k, 1.2) * va), xp: Math.round(d0.xp * Math.pow(k, 2.1) * .8),
      g: [Math.round(d0.g[0] * k), Math.round(d0.g[1] * k)], respawn: 1e9, agg: Math.max(d0.agg || 0, 26), drops: boss ? [['nucleo_guardian', 1, 1 + Math.floor(f / 30)], ['hilo_astral', 1, 2], ['sello_aguja', 1, 5 + Math.floor(f / 10) * 2]] : [['arena_alba', .35], ['sello_aguja', .25]],
      n: boss ? 'Guardián del Piso ' + f + ': ' + d0.n : d0.n });
    m.d = d; m.hp = m.mhp = d.hp; m.name = d.n; if (m.tag) m.tag._h = null;
  }
  function entrar(f) {
    f = Math.max(1, f | 0); S.torre = S.torre || { max: 0 }; const { L, jefe } = mapaPiso(f); piso = f; limpio = false; cierra();
    const B = S.boss; S.boss = {}; try { changeMap('aguja') } finally { S.boss = B } for (const m of G.mobs) escala(m, L, f, jefe);
    if (typeof EPICO !== 'undefined') EPICO.nombre('Aguja del Alba · Piso ' + f, jefe ? '#ff9a5a' : '#9fd0ff');
    log('Subes al piso ' + f + ' de la Aguja del Alba (nivel ' + L + ').' + (jefe ? ' Un guardián espera.' : ''), 'sys');
  }
  function cierra() { if (panel) { panel.remove(); panel = null } }
  function premio(f) {
    const z = Math.round(120 * f * (1 + f / 40)), s = 2 + Math.floor(f / 5); S.z += z; S.mats.sello_aguja = (S.mats.sello_aguja || 0) + s;
    const w = sem(), T_ = S.torre; if (!T_.sem || T_.sem.w !== w) { if (T_.sem && T_.sem.m) T_.hist = [T_.sem].concat(T_.hist || []).slice(0, 6); T_.sem = { w, m: 0, c: 0 } } T_.sem.m = Math.max(T_.sem.m, f);
    const nuevo = f > (S.torre.max || 0); if (nuevo) { S.torre.max = f; if (f % 10 === 0) { S.cris = (S.cris || 0) + 20 + f; } }
    save(); return { z, s, nuevo };
  }
  function muestra(f, p) {
    cierra(); panel = document.createElement('div'); panel.id = 'torreFin';
    panel.innerHTML = `<b>Piso ${f} superado</b><small>${p.nuevo ? 'Nuevo récord · ' : ''}+${p.z.toLocaleString('es')} zeny · +${p.s} Sellos de la Aguja${p.nuevo && f % 10 === 0 ? ' · +' + (20 + f) + ' cristales' : ''}</small>
      <div><button class="gbtn" data-t="sube">Subir al piso ${f + 1}</button><button class="gbtn sec" data-t="sale">Salir</button></div>`;
    panel.onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; if (b.dataset.t === 'sube') entrar(f + 1); else { cierra(); changeMap('lumen') } };
    document.body.appendChild(panel);
  }
  setInterval(() => { try { if (G.map !== 'aguja') { cierra(); piso = 0; if (MAPAS.aguja && S.map !== 'aguja') delete MAPAS.aguja; return } if (limpio || !piso || !G.mobs.length) return;
    if (G.mobs.every(m => m.dead)) { limpio = true; const p = premio(piso); toast('¡Piso ' + piso + ' superado!'); muestra(piso, p) } } catch (e) { } }, 400);
  // en Eventos: la Aguja arriba de todo
  if (typeof eventos === 'function') { const ev0 = eventos; eventos = function () { const r = ev0.apply(this, arguments); try {
    const b = document.getElementById('wb'), mx = (S.torre && S.torre.max) || 0, sig = mx + 1; if (!b || b.querySelector('.ev.torre')) return r;
    const d = document.createElement('div'); d.className = 'ev torre live'; d.innerHTML = `<div class="eico">${svgI('skull', 1.8)}</div><div><b>Aguja del Alba</b><small>100 pisos, del nivel 5 al 120, y después no termina. Guardián cada 10 pisos. Récord: piso ${mx}. Sellos: ${(S.mats.sello_aguja || 0).toLocaleString('es')}.</small></div>
      <div class="tm on">Piso ${sig}<br><button class="gbtn" style="margin-top:4px">Subir</button><br><button class="gbtn sec" data-t="tienda" style="margin-top:4px">Canjear</button>${mx >= 10 ? `<br><button class="gbtn sec" data-p="${Math.floor(mx / 10) * 10 - 9}" style="margin-top:4px">Desde ${Math.floor(mx / 10) * 10 - 9}</button>` : ''}</div>`;
    d.addEventListener('click', e => { const bt = e.target.closest('button'); if (!bt) return; e.stopPropagation(); if (bt.dataset.t === 'tienda') return tienda(); closeDlg && closeDlg(); $i('win').hidden = true; entrar(bt.dataset.p ? +bt.dataset.p : sig) });
    b.prepend(d) } catch (e) { } return r } }
  // ---------- Intendencia de la Aguja: los Sellos se canjean por consumibles, cofres y piezas con nombre propio ----------
  const etapaR = () => { const L = nivelDe((S.torre && S.torre.max) || 1); let t = 1; FORJA.ETAPAS.forEach((e, i) => { if (e.lv <= L) t = Math.max(1, i) }); return t };
  const PIEZAS = [
    { id: 'anillo', s: 'anillo', nm: 'Sello del Primer Amanecer', d: 'Anillo forjado con arena que vio salir el primer sol.', c: { sello_aguja: 160, arena_alba: 20, hilo_astral: 4, nucleo_guardian: 2 } },
    { id: 'colgante', s: 'colgante', nm: 'Lágrima del Guardián', d: 'Lo que queda de un guardián de la Aguja, engarzado en hilo astral.', c: { sello_aguja: 180, hilo_astral: 6, nucleo_guardian: 3 } },
    { id: 'espalda', s: 'espalda', nm: 'Manto del Vigía del Alba', d: 'Tejido con hilo astral por los vigías que nunca bajaron de la Aguja.', c: { sello_aguja: 220, arena_alba: 30, hilo_astral: 8, nucleo_guardian: 3 } },
    { id: 'arma', s: 'arma', nm: null, d: 'Arma de tu estilo templada en la cima: sale con nombre de la Aguja.', c: { sello_aguja: 320, arena_alba: 40, hilo_astral: 10, nucleo_guardian: 5 } },
  ];
  const ARMA_AG = { espada: 'Hoja del Alba Eterna', pesada: 'Hacha del Último Piso', dagas: 'Colmillos del Vigía', arco: 'Arco de la Aguja', baculo: 'Vara del Primer Sol', escudo: 'Maza del Guardián Alba', punos: 'Puños del Amanecer' };
  const TIENDA = [
    { id: 'temple', n: '5 Piedras de Temple', d: 'Para refinar.', p: 25, f: () => { S.mats.temple = (S.mats.temple || 0) + 5 } },
    { id: 'pots', n: '10 Pociones Rojas', d: 'Curan en pelea.', p: 8, f: () => { S.pots += 10 } },
    { id: 'cris', n: '40 Cristales', d: 'La moneda de la Gran Forja.', p: 30, f: () => { S.cris = (S.cris || 0) + 40 } },
    { id: 'cofre', n: 'Cofre de la Aguja', d: 'Una pieza al azar de tu etapa de récord; nunca común, a veces legendaria.', p: 90, f: () => { const sl = FORJA.SLOT_K[Math.floor(Math.random() * 8)], r = Math.random(), q = r < .12 ? 3 : r < .45 ? 2 : 1; const it = FORJA.nuevo(sl, etapaR(), q); S.inv.push(it); return FORJA.nombre(it) } },
  ];
  const tiene = c => Object.entries(c).every(([k, n]) => (S.mats[k] || 0) >= n), cobra = c => Object.entries(c).forEach(([k, n]) => S.mats[k] -= n);
  const costo = c => Object.entries(c).map(([k, n]) => `<span class="${(S.mats[k] || 0) >= n ? '' : 'falta'}">${(MATS[k] || {}).n || k} ${Math.min(S.mats[k] || 0, n)}/${n}</span>`).join('');
  function tienda(msg) {
    const sel = S.mats.sello_aguja || 0, t = etapaR(), lleno = S.inv.length >= (FORJA.BAG || 60);
    win('Aguja del Alba', `<div class="ag-top"><b>${sel.toLocaleString('es')}</b> Sellos de la Aguja · récord piso ${(S.torre && S.torre.max) || 0} · las piezas salen en etapa ${FORJA.ETAPAS[t].n}${msg ? `<div class="ag-msg">${msg}</div>` : ''}</div>
      <div class="lbl">Canjear sellos</div>` + TIENDA.map(o => `<div class="ev"><div class="eico">${svgI(o.id === 'cofre' ? 'gift' : 'coin', 1.8)}</div><div><b>${o.n}</b><small>${o.d}</small></div><div class="tm"><button class="gbtn" data-c="${o.id}" ${sel < o.p || (o.id === 'cofre' && lleno) ? 'disabled' : ''}>${o.p} sellos</button></div></div>`).join('')
      + `<div class="lbl">Piezas de la Aguja (legendarias, con nombre propio)</div>` + PIEZAS.map(o => `<div class="ev"><div class="eico">${svgI('gift', 1.8)}</div><div><b>${o.nm || ARMA_AG[FORJA_estilo()] || 'Arma de la Aguja'}</b><small>${o.d}</small><div class="ag-c">${costo(o.c)}</div></div><div class="tm"><button class="gbtn" data-p="${o.id}" ${tiene(o.c) && !lleno ? '' : 'disabled'}>Fabricar</button></div></div>`).join(''),
      ev => { const b = ev.target.closest('button[data-c],button[data-p]'); if (!b || b.disabled) return;
        if (b.dataset.c) { const o = TIENDA.find(x => x.id === b.dataset.c); if ((S.mats.sello_aguja || 0) < o.p) return; S.mats.sello_aguja -= o.p; const r = o.f(); save(); tienda('Recibes: ' + (r || o.n)) }
        else { const o = PIEZAS.find(x => x.id === b.dataset.p); if (!tiene(o.c)) return; cobra(o.c); const it = FORJA.nuevo(o.s, etapaR(), 3, { nm: o.nm || ARMA_AG[FORJA_estilo()] || 'Arma de la Aguja' }); S.inv.push(it); save(); toast('¡' + it.nm + '!'); tienda('Fabricado: ' + it.nm + ' (Legendario, etapa ' + FORJA.ETAPAS[it.t].n + '). Está en tu bolsa.') } });
  }
  const FORJA_estilo = () => { try { return FORJA.nuevo('arma', 0, 0).b } catch (e) { return 'espada' } };
  return { entrar, nivelDe, tienda, sem, escala, get piso() { return piso } };
})();
