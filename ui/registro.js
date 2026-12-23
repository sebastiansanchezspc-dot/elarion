// ui/registro.js — registro de errores y medidor de memoria. Se carga primero que todo el juego.
// Guarda los últimos 20 errores en sessionStorage y, si la página murió de golpe (el navegador la cerró por memoria),
// lo anota al volver con lo último que se estaba haciendo: en ese caso no alcanza a saltar ningún error.
// Se abre con un toque largo sobre la versión (pantalla de inicio y Ajustes).
const REGISTRO = (() => {
  const MAX = 20, K = { e: 'elarion_errores', v: 'elarion_latido', m: 'elarion_lecturas' };
  const lee = (k, d) => { try { return JSON.parse(sessionStorage.getItem(k)) || d } catch (_) { return d } }, pon = (k, v) => { try { sessionStorage.setItem(k, JSON.stringify(v)) } catch (_) {} };
  const es = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';'), num = n => Math.round(n).toLocaleString('es'), hora = t => new Date(t).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  const VER = ((document.currentScript && document.currentScript.src || '').match(/[?&]v=([\w.-]+)/) || [])[1] || '?';
  let E = lee(K.e, []), LEC = lee(K.m, []), toque = '', cierre = '', panel = null, cuadro = { c: 0, t: 0 }, suma = null, vistos = 0;

  // ---------- dónde está el jugador y cuánto hay cargado ----------
  function donde() {
    try {
      if (!document.getElementById('load').hidden) return 'Cargando';
      if (!document.getElementById('start').hidden) return 'Inicio';
      if (typeof SALON !== 'undefined' && SALON.abierto) return { forja: 'Gran Forja', refino: 'Cámara del Temple', grimorio: 'Archivo de los Grimorios' }[SALON.st.k] || 'Salón';
      if (typeof CAMINO !== 'undefined' && CAMINO.abierto) return 'Camino del Herrero';
      if (typeof HEROE !== 'undefined' && HEROE.abierto) return 'Equipo';
      return MAPAS[G.map].n;
    } catch (_) { return 'Abriendo el juego' }
  }
  function memoria() { try { const i = R.info; return { g: i.memory.geometries, x: i.memory.textures, c: cuadro.c, t: cuadro.t } } catch (_) { return null } }
  // una imagen del juego son varias pasadas de dibujo (sombras, mundo, efectos): se suman todas
  (function cuenta() { requestAnimationFrame(cuenta); try { const i = R.info; if (suma === i) { if (i.render.calls) vistos++, cuadro = { c: i.render.calls, t: i.render.triangles } } else { suma = i; i.autoReset = false } i.reset() } catch (_) {} })();

  // ---------- anotar ----------
  function anota(k, m, d, s) {
    m = String(m || 'Sin detalle').slice(0, 300); const u = E[E.length - 1];
    if (u && u.k === k && u.m === m && u.d === d) { u.n = (u.n || 1) + 1; u.t2 = Date.now(); if (u.n > 50 && u.n % 50) return }   // el mismo error en cada cuadro no borra los demás
    else { E.push({ t: Date.now(), k, m, d: d || '', s: String(s || '').slice(0, 700), l: donde(), q: toque, mem: memoria() }); E = E.slice(-MAX) }
    pon(K.e, E); marca(); if (panel) pinta();
  }
  const corto = f => String(f || '').replace(/^https?:\/\/[^/]+\/(elarion\/)?/, '').replace(/\?[^:]*/, '');
  addEventListener('error', e => { if (e.target && e.target.tagName) return; anota('Error', e.message, e.filename ? `${corto(e.filename)}:${e.lineno}:${e.colno}` : '', e.error && e.error.stack) });
  addEventListener('unhandledrejection', e => { const r = e.reason; anota('Promesa', r && r.message ? `${r.name}: ${r.message}` : r, '', r && r.stack) });
  const ce = console.error; console.error = function (...a) { ce.apply(console, a); try { const x = a.find(v => v instanceof Error); anota('Aviso', a.map(v => v instanceof Error ? v.message : typeof v === 'object' ? '' : v).join(' ').trim(), '', x && x.stack) } catch (_) {} };
  document.addEventListener('webglcontextlost', e => anota('Gráficos', 'Se perdió el contexto WebGL' + (e.target.id === 'cv' ? '' : ` (${e.target.id || 'otro lienzo'})`)), true);

  // ---------- latido: permite saber, al volver, que la página murió sin avisar ----------
  const late = vivo => pon(K.v, { t: Date.now(), vivo, l: donde(), q: toque, mem: memoria() });
  { const v = lee(K.v, null); if (v && v.vivo) { cierre = v.l || ''; E.push({ t: v.t, k: 'Cierre', m: 'La página se cerró de golpe y volvió a cargar', d: '', s: '', l: v.l, q: v.q, mem: v.mem }); E = E.slice(-MAX); pon(K.e, E) } }
  late(1);
  addEventListener('pagehide', () => late(0)); addEventListener('pageshow', () => late(1));
  document.addEventListener('visibilitychange', () => late(document.hidden ? 0 : 1));   // en segundo plano es normal que el celular la cierre
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('button,[data-a],.mb'); if (!b || b.closest('#reg')) return; toque = (b.getAttribute('aria-label') || b.textContent || b.title || '').trim().replace(/\s+/g, ' ').slice(0, 40); late(1) }, true);
  let lug = '', desde = 0, puesta = false;
  setInterval(() => { if (document.hidden) return; const d = donde(), t = Date.now(); if (d !== lug) { lug = d; desde = t; puesta = false; vistos = 0; late(1) }
    else if (!puesta && t - desde > 1800 && d !== 'Cargando' && (vistos > 2 || d === 'Inicio')) { puesta = true; const m = memoria(); if (m) { LEC.push(Object.assign({ d, h: t }, m)); LEC = LEC.slice(-8); pon(K.m, LEC) } late(1) }
    else if (t - ultimo > 2000) { ultimo = t; late(1) } if (panel) ahora() }, 400);
  let ultimo = 0;

  // ---------- panel ----------
  const fila = (n, m, o) => `<tr${o ? ' class="hoy"' : ''}><th>${es(n)}</th><td>${num(m.g)}</td><td>${num(m.x)}</td><td>${num(m.c)}</td><td>${m.t >= 1e6 ? (m.t / 1e6).toFixed(1).replace('.', ',') + ' M' : num(m.t / 1e3) + ' mil'}</td></tr>`;
  function ahora() { const b = panel.querySelector('tbody'), m = memoria(); b.innerHTML = (m ? fila('Ahora', m, 1) : '') + [...LEC].reverse().map(l => fila(`${l.d}, ${hora(l.h).slice(0, 5)}`, l)).join('') }
  function pinta() {
    const x = panel.querySelector('.rg-l'), y = x.scrollTop;
    x.innerHTML = E.length ? [...E].reverse().map(e => `<li><p><b>${es(e.k)}</b> ${hora(e.t)}${e.n > 1 ? `, ${e.n} veces` : ''}</p><p class="rg-m">${es(e.m)}</p><p>${[e.d, 'en ' + e.l, e.q && `último toque: «${e.q}»`, e.mem && `${num(e.mem.g)} geometrías, ${num(e.mem.x)} texturas`].filter(Boolean).map(es).join(' · ')}</p></li>`).join('') : '<li class="rg-0">Sin errores en esta sesión.</li>';
    x.scrollTop = y; panel.querySelector('.rg-n').textContent = `Errores (${E.length} de ${MAX})`; ahora();
  }
  const texto = () => [`Elarion ${VER}`, navigator.userAgent, `${innerWidth}×${innerHeight} a ${devicePixelRatio}x`, 'Ahora: ' + JSON.stringify(memoria()), '', 'LECTURAS (g geometrías, x texturas, c dibujos, t triángulos)', ...LEC.map(l => `${hora(l.h)} ${l.d}: g${l.g} x${l.x} c${l.c} t${l.t}`), '', 'ERRORES', ...E.map(e => `[${hora(e.t)}] ${e.k} x${e.n || 1}: ${e.m} | ${e.d} | en ${e.l} | toque: ${e.q} | ${JSON.stringify(e.mem)}${e.s ? '\n' + e.s : ''}`)].join('\n');
  async function copia(b) {
    const s = texto(); let ok = false; try { await navigator.clipboard.writeText(s); ok = true } catch (_) { const a = document.createElement('textarea'); a.value = s; a.style.cssText = 'position:fixed;opacity:0'; panel.appendChild(a); a.select(); try { ok = document.execCommand('copy') } catch (_) {} a.remove() }
    b.textContent = ok ? 'Copiado' : 'No se pudo copiar'; setTimeout(() => { b.textContent = 'Copiar todo' }, 1800);
  }
  function cerrar() { if (panel) { panel.remove(); panel = null } }
  function abrir() {
    if (panel) return; panel = document.createElement('div'); panel.id = 'reg'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Registro del juego');
    panel.innerHTML = `<section><header><h3>Registro <small>${es(VER)}</small></h3><button data-r="x" aria-label="Cerrar">×</button></header><div class="rg-b"><table><thead><tr><th>Memoria</th><td>Geometrías</td><td>Texturas</td><td>Dibujos</td><td>Triángulos</td></tr></thead><tbody></tbody></table><h4 class="rg-n"></h4><ul class="rg-l"></ul></div><footer><button data-r="copia">Copiar todo</button><button data-r="borra" class="sec">Borrar</button></footer></section>`;
    document.body.appendChild(panel); const nace = performance.now();
    panel.addEventListener('click', e => { if (performance.now() - nace < 350) return; const b = e.target.closest('[data-r]'), r = b ? b.dataset.r : e.target === panel ? 'x' : ''; if (r === 'x') cerrar(); else if (r === 'copia') copia(b); else if (r === 'borra') { E = []; LEC = []; pon(K.e, E); pon(K.m, LEC); marca(); pinta() } });
    pinta();
  }
  addEventListener('keydown', e => { if (panel && e.key === 'Escape') { e.stopImmediatePropagation(); cerrar() } }, true);

  // ---------- la versión: toque largo ----------
  const etiqueta = () => `<button class="ver" type="button" aria-label="Versión ${es(VER)}. Mantén apretado para ver el registro">v${es(VER)}${E.length ? `<i>${E.length}</i>` : ''}</button>`;
  function marca() { document.querySelectorAll('button.ver').forEach(b => { b.innerHTML = `v${es(VER)}${E.length ? `<i>${E.length}</i>` : ''}` }) }
  let reloj = 0, px = 0, py = 0; const suelta = () => clearTimeout(reloj);
  document.addEventListener('pointerdown', e => { suelta(); if (!e.target.closest || !e.target.closest('.ver')) return; px = e.clientX; py = e.clientY; reloj = setTimeout(abrir, 600) }, true);
  document.addEventListener('pointermove', e => { if (Math.hypot(e.clientX - px, e.clientY - py) > 14) suelta() }, true);
  for (const n of ['pointerup', 'pointercancel']) document.addEventListener(n, suelta, true);
  document.addEventListener('contextmenu', e => { if (e.target.closest && e.target.closest('.ver')) e.preventDefault() });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.classList && e.target.classList.contains('ver')) abrir() });
  return { abrir, cerrar, anota, memoria, etiqueta, texto, get errores() { return E }, get lecturas() { return LEC }, get cierre() { return cierre }, VER };
})();
