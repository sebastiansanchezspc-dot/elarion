// torre.js — la Aguja del Alba: 100 pisos que se suben de a uno. Cada piso es una sala cerrada con monstruos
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
  // qué monstruos suben: los de nivel cercano al del piso (más allá del 50 se repiten los más duros, más fuertes)
  const normales = () => Object.keys(MOBS).filter(k => { const d = MOBS[k]; return !d.boss && !d.rare && !d.ev && d.hp && d.lv && (typeof MOBGLB !== 'undefined' && MOBGLB.has(k) || typeof MOBDES !== 'undefined' && MOBDES[k]) });
  const jefes = () => Object.keys(MOBS).filter(k => { const d = MOBS[k]; return d.boss && d.lv && (typeof MOBGLB !== 'undefined' && MOBGLB.has(k) || typeof MOBDES !== 'undefined' && MOBDES[k]) });
  const cercanos = (L, lista, n) => lista.slice().sort((a, b) => Math.abs(Math.min(L, 50) - MOBS[a].lv) - Math.abs(Math.min(L, 50) - MOBS[b].lv)).slice(0, n);
  let piso = 0, limpio = false, panel = null;
  function mapaPiso(f) {
    const L = nivelDe(f), tono = TONOS[Math.min(3, Math.floor((f - 1) / 25))], jefe = f % 10 === 0, sd = f * 7919 % 9973;
    const pool = cercanos(L, normales(), 4), r = i => pool[(sd + i * 3) % pool.length];
    const mobs = jefe ? [[cercanos(L, jefes(), 1)[0], 1, { x: 0, z: -18 }], [r(0), 3]] : [[r(0), 4 + Math.floor(f / 25)], [r(1), 3 + Math.floor(f / 34)], [r(2), 2]];
    MAPAS.aguja = Object.assign({ n: 'Aguja del Alba · Piso ' + f, tipo: 'mazmorra', estilo: 'gruta', w: 64, h: 64, seed: 500 + f, amp: 0, lv: String(L), sol: 1.05,
      camino: '#8a8aa0', caminos: [[[0, 26], [0, -26]]], portales: [{ x: 0, z: 29, a: 'lumen', tx: 0, tz: 20, n: 'Salir de la Aguja' }],
      mobs, deco: { cristal: 24, estalagmita: 16, roca_cueva: 12 }, spawn: [0, 22], bgm: 'mazmorra' }, tono);
    return { L, jefe };
  }
  // stats a la altura del piso, desde los del propio monstruo
  function escala(m, L, f, jefe) {
    const d0 = m.d, k = (L + 6) / (d0.lv + 6), boss = !!d0.boss;
    const d = Object.assign({}, d0, { lv: L, hp: Math.round(d0.hp * Math.pow(k, 1.75) * (boss ? 1 : 1.1)), atk: Math.round(d0.atk * Math.pow(k, 1.2)), xp: Math.round(d0.xp * Math.pow(k, 2.1) * .8),
      g: [Math.round(d0.g[0] * k), Math.round(d0.g[1] * k)], respawn: 1e9, agg: Math.max(d0.agg || 0, 26), drops: boss ? [['nucleo_guardian', 1, 1 + Math.floor(f / 30)], ['hilo_astral', 1, 2], ['sello_aguja', 1, 5 + Math.floor(f / 10) * 2]] : [['arena_alba', .35], ['sello_aguja', .25]],
      n: boss ? 'Guardián del Piso ' + f + ': ' + d0.n : d0.n });
    m.d = d; m.hp = m.mhp = d.hp; m.name = d.n; if (m.tag) m.tag._h = null;
  }
  function entrar(f) {
    f = Math.max(1, Math.min(PISOS, f | 0)); S.torre = S.torre || { max: 0 }; const { L, jefe } = mapaPiso(f); piso = f; limpio = false; cierra();
    changeMap('aguja'); for (const m of G.mobs) escala(m, L, f, jefe);
    if (typeof EPICO !== 'undefined') EPICO.nombre('Aguja del Alba · Piso ' + f, jefe ? '#ff9a5a' : '#9fd0ff');
    log('Subes al piso ' + f + ' de la Aguja del Alba (nivel ' + L + ').' + (jefe ? ' Un guardián espera.' : ''), 'sys');
  }
  function cierra() { if (panel) { panel.remove(); panel = null } }
  function premio(f) {
    const z = Math.round(120 * f * (1 + f / 40)), s = 2 + Math.floor(f / 5); S.z += z; S.mats.sello_aguja = (S.mats.sello_aguja || 0) + s;
    const nuevo = f > (S.torre.max || 0); if (nuevo) { S.torre.max = f; if (f % 10 === 0) { S.cris = (S.cris || 0) + 20 + f; } }
    save(); return { z, s, nuevo };
  }
  function muestra(f, p) {
    cierra(); panel = document.createElement('div'); panel.id = 'torreFin';
    panel.innerHTML = `<b>Piso ${f} superado</b><small>${p.nuevo ? 'Nuevo récord · ' : ''}+${p.z.toLocaleString('es')} zeny · +${p.s} Sellos de la Aguja${p.nuevo && f % 10 === 0 ? ' · +' + (20 + f) + ' cristales' : ''}</small>
      <div>${f < PISOS ? `<button class="gbtn" data-t="sube">Subir al piso ${f + 1}</button>` : ''}<button class="gbtn sec" data-t="sale">Salir</button></div>`;
    panel.onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; if (b.dataset.t === 'sube') entrar(f + 1); else { cierra(); changeMap('lumen') } };
    document.body.appendChild(panel);
  }
  setInterval(() => { try { if (G.map !== 'aguja') { cierra(); piso = 0; if (MAPAS.aguja && S.map !== 'aguja') delete MAPAS.aguja; return } if (limpio || !piso || !G.mobs.length) return;
    if (G.mobs.every(m => m.dead)) { limpio = true; const p = premio(piso); toast('¡Piso ' + piso + ' superado!'); muestra(piso, p) } } catch (e) { } }, 400);
  // en Eventos: la Aguja arriba de todo
  if (typeof eventos === 'function') { const ev0 = eventos; eventos = function () { const r = ev0.apply(this, arguments); try {
    const b = document.getElementById('wb'), mx = (S.torre && S.torre.max) || 0, sig = Math.min(PISOS, mx + 1); if (!b || b.querySelector('.ev.torre')) return r;
    const d = document.createElement('div'); d.className = 'ev torre live'; d.innerHTML = `<div class="eico">${svgI('skull', 1.8)}</div><div><b>Aguja del Alba</b><small>100 pisos, del nivel 5 al 120. Guardián cada 10 pisos. Récord: piso ${mx}. Sellos: ${(S.mats.sello_aguja || 0).toLocaleString('es')}.</small></div>
      <div class="tm on">Piso ${sig}<br><button class="gbtn" style="margin-top:4px">Subir</button>${mx >= 10 ? `<br><button class="gbtn sec" data-p="${Math.floor(mx / 10) * 10 - 9}" style="margin-top:4px">Desde ${Math.floor(mx / 10) * 10 - 9}</button>` : ''}</div>`;
    d.addEventListener('click', e => { const bt = e.target.closest('button'); if (!bt) return; e.stopPropagation(); closeDlg && closeDlg(); $i('win').hidden = true; entrar(bt.dataset.p ? +bt.dataset.p : sig) });
    b.prepend(d) } catch (e) { } return r } }
  return { entrar, nivelDe, get piso() { return piso } };
})();
