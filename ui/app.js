// ui/app.js — Elarion como app en celular y escritorio: instalar, pantalla completa, seguir sin internet y pantalla siempre encendida.
const APP = (() => {
  const enApp = () => matchMedia('(display-mode:fullscreen)').matches && !document.fullscreenElement || matchMedia('(display-mode:standalone)').matches || navigator.standalone === true;
  const iOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1, local = /^(localhost|127\.)/.test(location.hostname); let pide = null;
  if ('serviceWorker' in navigator && (!local || /[?&]app=1/.test(location.search))) addEventListener('load', () => navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(() => navigator.storage && navigator.storage.persist && navigator.storage.persist()).catch(e => console.warn('app', e.message)));
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); pide = e; boton() }); addEventListener('appinstalled', () => { pide = null; boton(); if (typeof toast === 'function') toast('Elarion quedó instalado. Ábrelo desde su ícono.') });

  // ---------- pantalla completa (en horizontal) ----------
  const D = document, puede = () => !!(D.documentElement.requestFullscreen || D.documentElement.webkitRequestFullscreen), llena = () => !!(D.fullscreenElement || D.webkitFullscreenElement);
  async function completa(si) { try { if (si) { await (D.documentElement.requestFullscreen ? D.documentElement.requestFullscreen({ navigationUI: 'hide' }) : D.documentElement.webkitRequestFullscreen()); if (screen.orientation && screen.orientation.lock) await screen.orientation.lock('landscape').catch(() => {}) } else await (D.exitFullscreen || D.webkitExitFullscreen).call(D) } catch (e) { } }
  addEventListener('keydown', e => { if (e.key === 'F11' && puede()) { e.preventDefault(); completa(!llena()) } });

  // ---------- la pantalla no se apaga mientras juegas ----------
  let luz = null; const despierta = async () => { try { if (navigator.wakeLock && !D.hidden && typeof G !== 'undefined' && G.started && (!luz || luz.released)) luz = await navigator.wakeLock.request('screen') } catch (e) { } }; D.addEventListener('visibilitychange', despierta); setInterval(despierta, 15000);

  // ---------- instalar ----------
  const instalable = () => !enApp() && (!!pide || iOS);
  async function instala() { if (pide) { pide.prompt(); const r = await pide.userChoice.catch(() => ({})); if (r.outcome === 'accepted') pide = null; return boton() } guia() }
  function guia() { let g = D.getElementById('appg'); if (g) g.remove(); g = D.createElement('div'); g.id = 'appg'; const f = 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
    g.innerHTML = `<div role="dialog" aria-label="Instalar Elarion"><img src="app/icono192.png" alt="" width="84" height="84"><b>Elarion en tu inicio</b>${iOS ? `<ol><li><svg viewBox="0 0 24 24" ${f}><path d="M12 3v12M8 6.500 12 3l4 3.500M7 10H5v11h14V10h-2"/></svg><span>En Safari, toca Compartir.</span></li><li><svg viewBox="0 0 24 24" ${f}><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/></svg><span>Elige «Agregar a pantalla de inicio».</span></li></ol>` : '<p>Abre el menú del navegador y elige «Instalar» o «Agregar a pantalla de inicio».</p>'}<p>Se abre a pantalla completa, sin la barra del navegador.</p><button>Entendido</button></div>`;
    g.onclick = e => { if (e.target === g || e.target.tagName === 'BUTTON') g.remove() }; D.body.appendChild(g) }
  function boton() { const st = D.getElementById('start'); if (!st || st.hidden) return; let b = D.getElementById('appb'); const q = instalable() ? 'Instalar' : !enApp() && puede() ? 'Pantalla completa' : ''; if (!q) return b && b.remove(); if (!b) { b = D.createElement('button'); b.id = 'appb'; b.onclick = () => instalable() ? instala() : completa(!llena()); st.appendChild(b) } b.textContent = q === 'Pantalla completa' && llena() ? 'Salir de pantalla completa' : q }
  D.addEventListener('fullscreenchange', boton); boton();
  // filas de Ajustes
  const filas = fila => (instalable() ? fila('Instalar Elarion', 'Con su ícono, a pantalla completa y listo para seguir sin internet lo que ya visitaste', 'app', [['ya', 'Instalar']], '') : '') + (!enApp() && puede() ? fila('Pantalla completa', 'Sin la barra del navegador', 'llena', [['no', 'Normal'], ['si', 'Completa']], llena() ? 'si' : 'no') : '');
  const toca = (k, v) => k === 'app' ? (instala(), true) : k === 'llena' ? (completa(v === 'si').then(() => setTimeout(() => typeof ajustes === 'function' && ajustes(), 250)), true) : false;
  return { enApp, instalable, instala, guia, completa, llena, puedeLlenar: () => !enApp() && puede(), filas, toca };
})();
