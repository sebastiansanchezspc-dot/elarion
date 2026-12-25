// ui/portada.js — láminas ilustradas por capas (ia3d/portadas.py las compone y ia3d/pinta.py las pinta): portada del juego y pantallas de carga.
// Tres capas en arte/ld: _f fondo, _b monstruos, _h héroes y efectos. Sólo se mueven con transform y opacity, así siguen vivas aunque el juego esté levantando el mundo.
const PORTADA = (() => {
  const V = 1, SIN = { inicio: 'h', lumen: 'b', ambar: 'b', norte: 'b' };
  // láminas con el héroe a la izquierda: el texto se va a la derecha. Color de las brasas de cada una.
  const IZQ = new Set(['pradera', 'bosque', 'cripta', 'fortaleza', 'ceniza', 'marisma', 'estepa', 'ciudadela', 'selva', 'santuario', 'aeris', 'observatorio', 'catedral', 'corona', 'est_verano']);
  const TONO = { gruta: '#a8e0ff', templo: '#90f0ff', cripta: '#9affdc', picos: '#dff4ff', norte: '#dff4ff', fortaleza: '#c8ecff', forja: '#ffb050', ceniza: '#ffa060', marisma: '#a0fff0', catacumbas: '#90f0e0', pantano: '#d8ff90', bosque: '#fff0a0', selva: '#c8ffa0', santuario: '#e0ffa0', cristalnegro: '#f0b0ff', observatorio: '#d0d4ff', eclipse: '#ff9a80', bastion: '#c8a8ff', marhelado: '#e0f0ff', catedral: '#a8e8ff', est_invierno: '#e0f4ff', est_primavera: '#ffd0f0' };
  const HAY = new Set(['titulo', 'inicio', 'lumen', 'pradera', 'bosque', 'pantano', 'dunas', 'ambar', 'gruta', 'templo', 'cripta', 'norte', 'picos', 'fortaleza', 'ceniza', 'forja', 'marisma', 'catacumbas', 'estepa', 'ciudadela', 'selva', 'santuario', 'aeris', 'cristalnegro', 'tumba', 'observatorio', 'eclipse', 'bastion', 'marhelado', 'catedral', 'corona', 'trono', 'est_invierno', 'est_primavera', 'est_verano', 'est_otono']);
  const url = (id, k) => `arte/ld/${id}_${k}.webp?v=${V}`, capas = id => ['f', 'b', 'h'].filter(k => !(SIN[id] || '').includes(k)), de = m => { const id = (typeof MAPAS !== 'undefined' && MAPAS[m] && MAPAS[m].foto) || m; return HAY.has(id) ? id : 'lumen' };
  const brasas = (n, c) => { let h = ''; for (let i = 0; i < n; i++) h += `<i style="left:${(Math.random() * 100).toFixed(1)}%;top:${(35 + Math.random() * 70).toFixed(1)}%;--k:${(.5 + Math.random() * 1.1).toFixed(2)};--x:${Math.round(Math.random() * 90 - 45)}px;animation-duration:${(5 + Math.random() * 6).toFixed(1)}s;animation-delay:-${(Math.random() * 9).toFixed(1)}s"></i>`; return `<div class="pt-br" style="--c:${c}">${h}</div>` };
  // pone la lámina en su caja; cada capa entra cuando ya está decodificada, así nunca se ve a medio bajar
  function pon(caja, id, quieta) {
    id = de(id); if (caja.dataset.id === id && caja.querySelector('.pt-f.va')) return id; caja.dataset.id = id; caja.classList.toggle('pt-izq', IZQ.has(id)); caja.innerHTML = '';
    const L = capas(id).map(k => { const i = new Image(); i.className = 'pt-c pt-' + k; i.alt = ''; i.decoding = 'async'; if (k === 'f') i.fetchPriority = 'high'; i.src = url(id, k); caja.append(i); return i });
    const lista = i => (i.decode ? i.decode().catch(() => new Promise(r => { if (i.complete) r(); else i.onload = i.onerror = r })) : new Promise(r => { i.onload = i.onerror = r }));
    const fondo = lista(L[0]).then(() => L[0].classList.add('va')); L.slice(1).forEach(i => Promise.all([fondo, lista(i)]).then(() => { if (i.naturalWidth) i.classList.add('va') }));
    if (!quieta) { caja.insertAdjacentHTML('beforeend', '<div class="pt-luz"></div>' + brasas(innerWidth < 900 ? 12 : 20, TONO[id] || '#ffe2a0')); Promise.all(L.map(lista)).then(() => caja.classList.add('pt-ya')) } caja.classList.remove('pt-ya'); return id;
  }
  const vistas = new Set(); function precarga(m) { const id = de(m); if (vistas.has(id)) return; vistas.add(id); for (const k of capas(id)) { const i = new Image(); i.fetchPriority = 'low'; i.src = url(id, k) } }
  // al llegar a un mapa se van bajando, sin apuro, las láminas de los lugares a los que se puede ir desde ahí
  function vecinos(m) { const P = (MAPAS[m] && MAPAS[m].portales) || [], c = navigator.connection; if (c && c.saveData) return; [...new Set(P.map(p => p.a).filter(a => MAPAS[a]))].slice(0, 3).forEach((a, i) => setTimeout(() => precarga(a), 6000 + i * 5000)) }
  // ---------- portada del juego ----------
  function abre() { const t = document.getElementById('tapa'); if (!t) return; t.classList.add('lista'); t.querySelector('.tp-e').textContent = matchMedia('(pointer:coarse)').matches ? 'Toca para entrar' : 'Haz clic para entrar';
    const entra = () => { if (t.classList.contains('sale')) return; t.classList.add('sale'); document.body.classList.remove('contapa'); removeEventListener('keydown', tecla); setTimeout(() => t.remove(), 620) }, tecla = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); entra() } }; t.onclick = entra; addEventListener('keydown', tecla) }
  return { pon, precarga, vecinos, abre, de, get tapada() { const t = document.getElementById('tapa'); return !!t && !t.classList.contains('sale') } };
})();
