// titulos.js — títulos que se ganan jugando y se llevan bajo el nombre. No dan números: son para presumir.
// Se abre desde Menú → Títulos. Se carga después de cumbre.js (necesita cartas, aguja, asaltos y estaciones).
window.TITULOS = (() => {
  const kills = k => (S.kills && S.kills[k]) || 0, vistos = () => BEST().filter(kills).length;
  // el bestiario no exige lo que solo aparece en un evento ni las mazmorras de otra estación
  let _b = null; const BEST = () => _b || (_b = Object.keys(MOBS).filter(k => !MOBS[k].est && !MOBS[k].event && !MOBS[k].rare && Object.values(MAPAS).some(m => !m.asalto && !m.estacion && (m.mobs || []).some(r => r[0] === k))));
  const piso = () => (S.torre && S.torre.max) || 0, jefes = () => { let n = 0; for (const k in S.kills || {}) if (MOBS[k] && MOBS[k].boss) n += S.kills[k]; return n };
  const RE = ['hrodvar', 'ninfea', 'kharos', 'abuelo_farol'];
  // [clave, título, dibujo, color, qué hay que hacer, avance, meta]
  const L = [
    ['nv60', 'Alma Inquieta', 'mat/pluma_nube', '#8fb4ff', 'Llega a nivel 60.', () => S.L, 60],
    ['nv120', 'Leyenda de Elarion', 'mat/sello_rey', '#ffd86a', 'Llega a nivel 120.', () => S.L, 120],
    ['b25', 'Rastreador de Huellas', 'mat/colmillo', '#b8dc8a', 'Descubre 25 monstruos en el bestiario.', vistos, 25],
    ['b60', 'Naturalista', 'mat/hoja', '#7fd48a', 'Descubre 60 monstruos en el bestiario.', vistos, 60],
    ['b100', 'Quien los Vio a Todos', 'libro', '#ffb86a', 'Completa el bestiario de todas las regiones.', vistos, () => BEST().length],
    ['j100', 'Matagigantes', 'mat/hueso_gigante', '#ff9a8a', 'Derrota a 100 jefes.', jefes, 100],
    ['j500', 'Terror de Jefes', 'mat/cuerno_diablo', '#ff7a6a', 'Derrota a 500 jefes.', jefes, 500],
    ['c10', 'Barajador', 'mat/seda', '#c8a8ff', 'Reúne 10 cartas distintas.', () => CARTAS.distintas(), 10],
    ['c50', 'Dueño del Mazo', 'mat/lente_astral', '#b48aff', 'Reúne 50 cartas distintas.', () => CARTAS.distintas(), 50],
    ['c100', 'Coleccionista Eterno', 'mat/estrella', '#ff9ae0', 'Reúne todas las cartas.', () => CARTAS.distintas(), () => CARTAS.lista().length],
    ['a50', 'Escalador del Alba', 'mat/arena_alba', '#ffd2a0', 'Llega al piso 50 de la Aguja del Alba.', piso, 50],
    ['a100', 'Luz de la Aguja', 'mat/hilo_astral', '#fff0a8', 'Llega al piso 100 de la Aguja del Alba.', piso, 100],
    ['a150', 'Más Allá del Cielo', 'mat/lagrima_sol', '#a8e8ff', 'Llega al piso 150 de la Aguja del Alba.', piso, 150],
    ['m10', 'Cazacampeones', 'mat/laurel_campeon', '#8ae0b0', 'Derrota a 10 Campeones del mundo.', () => S.camps || 0, 10],
    ['r10', 'Voz del Último Consejo', 'mat/fragmento_corona', '#ffcf5a', 'Supera 10 asaltos.', () => S.asaltos || 0, 10],
    ['ar1', 'Espada de la Arena', 'mat/laurel_campeon', '#ffc88a', 'Gana 25 combates en la Arena.', () => (S.arena && S.arena.tot) || 0, 25],
    ['ar2', 'Filo de Zafiro', 'mat/lente_astral', '#9fc8ff', 'Llega a la liga Zafiro de la Arena.', () => (S.arena && S.arena.zaf) || 0, 1],
    ['inv', 'Rey del Deshielo', 'mat/lagrima_hielo', '#bfe6ff', 'Vence a Hrodvar en el Palacio de Escarcha Eterna.', () => kills('hrodvar'), 1],
    ['pri', 'Quien Despertó a las Hadas', 'mat/petalo_lunar', '#ffb4d8', 'Vence a Ninfea en el Jardín de las Hadas Dormidas.', () => kills('ninfea'), 1],
    ['ver', 'Sol en la Mano', 'mat/brasa_solar', '#ffa860', 'Vence a Kharos en la Fortaleza del Sol Rojo.', () => kills('kharos'), 1],
    ['oto', 'Guardafaroles', 'mat/cera_farol', '#ffc870', 'Vence al Abuelo Farol en el Bosque de los Faroles.', () => kills('abuelo_farol'), 1],
    ['ano', 'Señor de las Cuatro Estaciones', 'mat/corona', '#ffffff', 'Vence a los cuatro jefes de estación.', () => RE.filter(kills).length, 4],
  ].map(([k, n, ic, c, d, va, m]) => ({ k, n, ic, c, d, va, meta: typeof m === 'function' ? m : () => m }));
  const T_ = {}; L.forEach(t => { T_[t.k] = t; t.c = '#' + new T.Color(t.c).lerp(new T.Color('#fff'), .45).getHexString() });
  const mios = () => S.tit || (S.tit = { g: {}, on: '' }), tiene = k => !!mios().g[k];
  function revisar() { if (!S || !G.started || G.prueba) return; const M = mios(), nue = L.filter(t => !M.g[t.k] && t.va() >= t.meta()); if (!nue.length) return;
    nue.forEach(t => { M.g[t.k] = 1; log('Ganaste el título «' + t.n + '».', 'ev') });
    if (!document.body.classList.contains('heroe-on') && !document.body.classList.contains('cumbre-on') && !G.cine) toast(nue.length > 1 ? nue.length + ' títulos nuevos' : 'Título nuevo: ' + nue[0].n); save() }
  setInterval(() => { try { revisar() } catch (e) { console.warn('titulos', e) } }, 4000);
  const puesto = () => { const M = S && S.tit; return M && M.on && M.g[M.on] ? T_[M.on] : null };
  function abrir() { const M = mios(), O = [...L].sort((a, b) => (M.g[b.k] ? 1 : 0) - (M.g[a.k] ? 1 : 0) || b.va() / b.meta() - a.va() / a.meta());
    win('Títulos', `<p class="bt-p">${L.filter(t => M.g[t.k]).length} de ${L.length} ganados. El que elijas se ve bajo tu nombre.</p><div class="tt-g">${O.map(t => { const g = M.g[t.k], a = Math.min(t.va(), t.meta()), m = t.meta(), on = M.on === t.k;
      return `<button class="tt${g ? '' : ' no'}${on ? ' on' : ''}" data-t="${t.k}" ${g ? `aria-pressed="${on}"` : 'disabled'}><img src="ui/ico/${t.ic}.png?v=${window.ICV}" alt=""><span><b>${esc(t.n)}</b><small>${esc(t.d)}</small>${g ? '' : `<i style="--p:${a / m * 100}%"></i>`}</span><em>${g ? on ? 'Puesto' : 'Usar' : a.toLocaleString('es') + '/' + m.toLocaleString('es')}</em></button>` }).join('')}</div>`,
      ev => { const b = ev.target.closest('[data-t]'); if (!b || !tiene(b.dataset.t)) return; M.on = M.on === b.dataset.t ? '' : b.dataset.t; save(); const y = $i('wb').scrollTop; abrir(); $i('wb').scrollTop = y }) }
  const mu = CAJON.find(c => c[0] === 'Mundo'); mu[1].splice(4, 0, ['best', 'Títulos', 'Menú Títulos', abrir]);
  return { L, abrir, revisar, puesto, bestiario: BEST };
})();
