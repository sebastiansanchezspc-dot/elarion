// ui/amigos.js — jugar con amigos sin servidor: tu héroe viaja dentro de un enlace (o un código para copiar y pegar).
// Quien lo abre lo ve, lo guarda, pelea un duelo contra él o lo lleva de compañero. Lo mueve el juego y la pantalla lo dice.
// El enlace lo puede editar cualquiera: por eso nada de aquí da premios y todo lo que llega se revisa antes de usarse.
const AMIGOS = (() => {
  const F = FORJA, LINK = 'https://sebastiansanchezspc-dot.github.io/elarion/', MAX = 30, TC = ['cabeza', 'cara', 'boca', 'espalda', 'cola', 'mascota'], tiene = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k), nf = n => Math.round(n).toLocaleString('de-DE');
  const seg = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0'), clase = c => (ADV[c] || CL[c]).n, lista = () => S.amigos = S.amigos || [];

  // ================= ficha ⇄ código =================
  const mia = () => [1, S.name, S.cls, S.L, S.o.sexo === 'm' ? 1 : 0, S.o.skin | 0, S.o.hs | 0, S.o.hair | 0, VISIBLE.map(s => S.eq[s] ? S.eq[s].t : -1), S.o.ref | 0, S.o.rar | 0, S.o.oc || '', S.o.traje || 'none', TC.map(c => S.o['t_' + c] || 'none'), S.o.aura || 'none', F.poderHeroe()];
  const b64 = u => btoa(String.fromCharCode(...u)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), de64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  async function codigo(reto) {
    const u = new TextEncoder().encode(JSON.stringify(reto ? [mia(), reto] : [mia()])); if (typeof CompressionStream === 'undefined') return '0.' + b64(u);
    try { return '1.' + b64(new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer())) } catch (e) { return '0.' + b64(u) }
  }
  async function infla(u) {   // con tope: un código armado con mala intención no llena la memoria
    const r = new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(), P = []; let n = 0;
    for (;;) { const { done, value } = await r.read(); if (done) break; if ((n += value.length) > 8192) { r.cancel(); throw Error('largo') } P.push(value) } const o = new Uint8Array(n); let i = 0; for (const p of P) { o.set(p, i); i += p.length } return o;
  }
  const ent = (v, a, b, d) => Number.isInteger(v) && v >= a && v <= b ? v : d;
  function limpia(f) {
    if (!Array.isArray(f) || f[0] !== 1 || typeof f[1] !== 'string' || !(tiene(CL, f[2]) || tiene(ADV, f[2]))) return null;
    const n = f[1].replace(/[^\p{L}\p{N} '\-]/gu, '').trim().slice(0, 14); if (!n) return null; const q = {}, o = { sexo: f[4] === 1 ? 'm' : 'h', skin: ent(f[5], 0, 5, 0), hs: ent(f[6], 0, 9, 0), hair: ent(f[7], 0, 9, 1), ref: ent(f[9], 0, 15, 0), rar: ent(f[10], 0, 3, 0) };
    VISIBLE.forEach((s, i) => { const t = ent((f[8] || [])[i], 0, F.ETAPAS.length - 1, -1); if (t >= 0) q[s] = t }); o.eq = q; if (tiene(OCULTAS, f[11])) o.oc = f[11]; o.traje = tiene(TRAJE_FULL, f[12]) ? f[12] : 'none'; TC.forEach((c, i) => { const k = (f[13] || [])[i]; o['t_' + c] = TRAJES[c] && tiene(TRAJES[c].items, k) ? k : 'none' }); o.aura = tiene(AURAS, f[14]) ? f[14] : 'none';
    return { n, cls: f[2], L: ent(f[3], 1, NIVEL_MAX, 1), o, p: ent(f[15], 0, 5e6, 0) };
  }
  // acepta el enlace entero, un mensaje que lo contenga o sólo el código
  async function lee(txt) {
    const m = /(?:#a=|^\s*)([01])\.([A-Za-z0-9_-]{20,2700})/.exec(String(txt).slice(0, 6000)); if (!m) return null;
    try { let u = de64(m[2]); if (m[1] === '1') u = await infla(u); const d = JSON.parse(new TextDecoder().decode(u)), X = limpia(d[0]); if (!X) return null; const r = d[1]; if (r && ent(r.p, 1, 9999, 0) && r.t > 0 && r.t < 7200) X.reto = { p: r.p, t: Math.round(r.t) }; return X } catch (e) { return null }
  }

  // ================= pantalla: tu grupo en escena y las caras de tus amigos al lado =================
  let sel = null, nuevo = null, nota = ''; const B = ESCENA.B, cara = c => `ui/ico/ap/cabeza_c_${tiene(ADV, c) ? c : Object.keys(ADV).find(k => ADV[k].base === c && !ADV[k].hidden) || c}.webp?v=${window.ICV}`;
  const yo = () => ({ n: S.name, cls: S.cls, L: S.L, p: F.poderHeroe(), o: conAlas(Object.assign({}, S.o)) }), elegido = () => nuevo || (sel && (sel[0] === 'a' ? lista()[+sel.slice(1)] : GRUPO.oferta()[+sel.slice(1)])) || null;
  let F_ = [];
  function vista() {
    const X = elegido(), L = lista(), g = S.grupo || [], M = X || yo(), con = X ? [] : g, of = sel && sel[0] === 'o'; F_ = X ? [M] : [M, g[0], g[1]];
    const nm = (q, i) => q ? `<div class="ham-n n${i}"><b>${esc(q.n)}</b><small>${clase(q.cls)}${q.L ? ', nivel ' + q.L : ''}</small></div>` : !X && i <= GRUPO.MAX ? `<button class="ham-m m${i}" data-a="mas" aria-label="Sumar compañero">+</button>` : '';
    const acc = nuevo ? `<p>${nuevo.reto ? `Subió al piso ${nuevo.reto.p} de la Aguja en ${seg(nuevo.reto.t)}.` : 'Te mandó su héroe.'}</p>${B('guarda', '', 'Agregar amigo', nuevo.reto ? '' : 'an')}${nuevo.reto ? B('acepta', '', 'Aceptar reto') : ''}${B('nada', '', 'Ahora no', 'sec an')}`
      : of ? `<p>${nota ? esc(nota) + '.' : 'Pelea a tu lado hasta la medianoche. Lo mueve el juego.'}</p>${GRUPO.va(X) ? B('saca', '', 'Sacar del grupo', 'sec an') : B('contrata', sel.slice(1), 'Contratar por ' + nf(GRUPO.precio()) + ' zeny', S.z >= GRUPO.precio() ? 'an' : 'no an')}`
      : X ? `<p>${nota ? esc(nota) + '.' : 'Lo mueve el juego. El duelo no da puntos ni premios.'}</p>${B('reta', '', 'Retar a duelo')}${GRUPO.va(X) ? B('saca', '', 'Dejar', 'sec') : B('lleva', '', 'Sumar al grupo', 'sec')}${B('quita', '', 'Quitar', 'sec')}`
      : `<p>${nota ? esc(nota) + '.' : 'Manda tu héroe por un enlace. Tu amigo pelea contra él o lo lleva de compañero.'}</p>${B('invita', '', 'Invitar amigo')}${B('copia', '', 'Copiar código', 'sec')}${B('pega', '', 'Pegar código', 'sec')}`;
    const cel = (q, id) => `<button class="ham-c${sel === id ? ' on' : ''}" data-a="ver" data-v="${id}"><i data-cf="${id}"></i><b>${esc(q.n)}</b><small>${esc(clase(q.cls))}${q.L ? ', ' + q.L : ''}</small>${GRUPO.va(q) ? '<em>✓</em>' : ''}</button>`;
    return { fondo: ESCENA.foto('lumen'), cls: 'ham', html: `<div class="ham-e">${F_.map((q, i) => `<div class="es-fi f${i}${q ? '' : ' va'}" data-fi="${q ? i : ''}"></div>`).join('')}${nm(M, 0)}${X ? '' : nm(con[0], 1) + nm(con[1], 2)}</div>
      <aside class="ham-p es-pn"><div class="ham-s" data-rueda><h3>Amigos</h3><div class="ham-g">${L.map((q, i) => cel(q, 'a' + i)).join('')}</div>${L.length ? '' : '<p class="ham-va">Invita a alguien a pelear contra tu héroe.</p>'}<h3>Aventureros de hoy</h3><div class="ham-g gr">${GRUPO.oferta().map((q, i) => cel(q, 'o' + i)).join('')}</div></div><div class="ham-a">${acc}</div></aside>` } }
  const pan = ESCENA.nueva('amigos', { tabs: [['g', 'Amigos']], pinta: vista, clic: (a, v) => clic(a, v), tras(c) { c.querySelectorAll('[data-cf]').forEach(f => { const v = f.dataset.cf, q = v[0] === 'a' ? lista()[+v.slice(1)] : GRUPO.oferta()[+v.slice(1)]; if (q) FIGURA.pon(f, FIGURA.heroe({ cls: q.cls, o: Object.assign({}, q.o, { eq: Object.assign({}, q.o.eq, { cabeza: undefined }), t_cabeza: 'none', t_cara: 'none' }) }, 1), q.n) }); c.querySelectorAll('[data-fi]').forEach(f => { const q = F_[+f.dataset.fi]; if (f.dataset.fi !== '' && q) FIGURA.pon(f, FIGURA.heroe({ cls: q.cls, o: q.o }), q.n) }) } }), pinta = e => pan.pinta(e);
  function abrir(X) { nuevo = X || null; sel = null; nota = ''; pan.abrir() } const cerrar = () => pan.cerrar();
  const comparte = async (t, reto) => { const u = LINK + '#a=' + await codigo(reto); try { if (navigator.share && matchMedia('(pointer:coarse)').matches) { await navigator.share({ text: t + ' ' + u }); return 'Enviado' } await navigator.clipboard.writeText(t + ' ' + u); return 'Enlace copiado: pégalo en el chat de tu amigo' } catch (e) { if (e && e.name === 'AbortError') return ''; muestra(u); return '' } };
  function caja(t, val, ok, f) { const d = document.createElement('div'); d.id = 'amCaja'; d.className = 'esc'; d.innerHTML = `<div role="dialog" class="es-pn"><b>${t}</b><textarea rows="4" spellcheck="false">${esc(val)}</textarea><div>${ok ? `<button data-k="ok" class="es-b">${ok}</button>` : ''}<button data-k="x" class="es-b sec">Cerrar</button></div></div>`; const a = d.querySelector('textarea'); d.onclick = e => { const k = e.target.dataset.k; if (k === 'ok') f(a.value, d); else if (k === 'x' || e.target === d) d.remove() }; document.body.appendChild(d); if (val) a.select(); else a.focus() }
  const muestra = u => caja('Copia este código', u, '', null);
  async function clic(a, v) { const L = lista(), X = elegido();
    if (a === 'ver') { sel = sel === v ? null : v; nuevo = null; nota = ''; return pinta() } if (a === 'mas') { sel = 'o0'; nota = ''; return pinta() }
    if (a === 'invita') { nota = await comparte('Este es mi héroe en Crónicas de Elarion. ¿Me ganas?'); sel = null; return pinta() }
    if (a === 'copia') { const c = await codigo(); try { await navigator.clipboard.writeText(c); nota = 'Código copiado' } catch (er) { muestra(c) } return pinta() }
    if (a === 'pega') return caja('Pega el enlace o el código', '', 'Ver héroe', async (t, d) => { const Y = await lee(t); if (!Y) { d.querySelector('b').textContent = 'Ese código no sirve. Pídele que lo copie de nuevo.'; return } d.remove(); nuevo = Y; sel = null; pinta(true) });
    if (a === 'guarda') { guarda(nuevo); sel = 'a' + L.findIndex(q => q.n === nuevo.n && q.cls === nuevo.cls); nota = nuevo.n + ' ya es tu amigo'; nuevo = null; return pinta() }
    if (a === 'nada') { nuevo = null; return pinta() } if (a === 'acepta') { const Y = nuevo; guarda(Y); return acepta(Y) }
    if (a === 'quita') { GRUPO.saca(X); L.splice(+sel.slice(1), 1); sel = null; save(); return pinta() }
    if (a === 'lleva') { GRUPO.mete(X); sel = null; return pinta() } if (a === 'saca') { GRUPO.saca(X); sel = null; return pinta() } if (a === 'contrata') { nota = GRUPO.contrata(+v); if (GRUPO.va(X)) sel = null; return pinta() }
    if (a === 'reta') { if (S.L < 20) { nota = 'Los duelos se abren en nivel 20'; return pinta() } cerrar(); return ARENA.entrar(false, X) } }
  function guarda(X) { const L = lista(), i = L.findIndex(q => q.n === X.n && q.cls === X.cls), Y = { n: X.n, cls: X.cls, L: X.L, o: X.o, p: X.p }; if (i >= 0) L[i] = Y; else { L.unshift(Y); if (L.length > MAX) L.pop() } save() }

  // ================= reto de la Aguja: el mismo piso, a ver quién lo limpia antes =================
  function acepta(X) { const mx = (S.torre && S.torre.max) || 0; if (X.reto.p > mx + 1) { nuevo = null; nota = 'Primero llega al piso ' + (X.reto.p - 1) + ': tu récord es ' + mx; return pinta() } S.reto = { n: X.n, p: X.reto.p, t: X.reto.t }; save(); cerrar(); TORRE.entrar(X.reto.p) }
  const retaPiso = (p, t) => comparte(`Subí al piso ${p} de la Aguja del Alba en ${seg(t)}. ¿Lo haces más rápido?`, { p, t: Math.round(t) }).then(r => r && toast(r));
  const contraReto = (p, t) => { const r = S.reto; if (!r || r.p !== p) return ''; const g = t < r.t; if (g) { S.reto = null; save() } return `${seg(t)} contra ${seg(r.t)} de ${r.n}: ${g ? '¡ganaste el reto!' : 'todavía gana ' + r.n}` };

  // ================= llega un enlace =================
  const K = 'elarion_invita'; { const m = /#a=([01]\.[\w-]{20,2700})/.exec(location.hash); if (m) { try { localStorage.setItem(K, m[1]) } catch (e) { } history.replaceState(null, '', location.pathname + location.search) } }
  addEventListener('hashchange', () => { const m = /#a=([01]\.[\w-]{20,2700})/.exec(location.hash); if (m) { try { localStorage.setItem(K, m[1]) } catch (e) { } history.replaceState(null, '', location.pathname + location.search) } });
  let mira = 0; setInterval(async () => { try { if (mira || !S || !S.eq || !G.started || pan.on || G.cine || G.me.dead || document.querySelector('#regreso,#asc') || document.body.matches('.heroe-on,.cumbre-on,.salon-on,.escena-on,.llega') || !$i('win').hidden || !$i('dlg').hidden) return; const c = localStorage.getItem(K); if (!c) return; mira = 1; localStorage.removeItem(K); const X = await lee(c); if (X) abrir(X); else toast('El enlace de tu amigo llegó incompleto. Pídele que lo mande de nuevo.'); mira = 0 } catch (e) { mira = 0; console.warn('invitación', e) } }, 1500);
  { const mu = CAJON.find(c => c[0] === 'Mundo'); mu[1].splice(2, 0, ['lin', 'Amigos', 'Menú Amigos', () => abrir()]) }
  return { abrir, cerrar, cara, lee, codigo, lista, retaPiso, contraReto, seg, clase, comparte, get on() { return pan.on } };
})();
