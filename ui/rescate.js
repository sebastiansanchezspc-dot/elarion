// ui/rescate.js — si la tarjeta gráfica se queda sin memoria (contexto WebGL perdido), el juego guarda, avisa y vuelve solo.
//  · perdido: guarda la partida y muestra «Recargando gráficos».
//  · recuperado: rehace lo que se había calculado en la tarjeta (los reflejos), dibuja un cuadro y sigue donde ibas.
//  · si no vuelve en 8 s, recarga la página y entra directo con el mismo personaje.
//  · si el navegador cerró la página de golpe, al abrir entra directo una vez (no más, para no repetir el cierre en círculo).
const RESCATE = (() => {
  const K = 'elarion_volver'; let d = null, plazo = 0, env0 = null, veces = 0;
  const lee = () => { try { return JSON.parse(sessionStorage.getItem(K)) || {} } catch (_) { return {} } }, pon = o => { try { sessionStorage.setItem(K, JSON.stringify(o)) } catch (_) {} };
  const hora = L => (L || []).filter(t => Date.now() - t < 180000);
  function aviso(t, p, boton) {
    if (!d) { d = document.createElement('div'); d.id = 'rescate'; d.setAttribute('role', 'alertdialog'); d.setAttribute('aria-live', 'assertive'); document.body.appendChild(d) }
    d.innerHTML = `<section>${boton ? '' : '<i></i>'}<h3>${t}</h3><p>${p}</p>${boton ? '<button>Volver a entrar</button>' : ''}</section>`; const b = d.querySelector('button'); if (b) b.onclick = () => recarga(1);
  }
  const fuera = () => { if (d) { d.remove(); d = null } };
  function recarga(mano) {
    const L = hora(lee().L); if (!mano && L.length > 1) return aviso('El juego necesita recargarse', 'Tu partida está guardada. Cierra otras pestañas o apps si vuelve a pasar.', 1);
    pon({ id: S && S.id, L: [...L, Date.now()] }); location.reload();
  }
  function perdido() {
    if (plazo) return; veces++; const ok = G.started ? save() : true; env0 = ENV;
    aviso('Recargando gráficos', G.started ? (ok === false ? 'Dame un momento.' : 'Tu partida está guardada. Dame un momento.') : 'Dame un momento.');
    plazo = setTimeout(() => recarga(), 8000);
  }
  function vuelto() {
    clearTimeout(plazo); plazo = 0;
    try { // los reflejos se calculan en la tarjeta: se rehacen y se ponen en el mismo lugar, sin tocar cada material
      if (env0) { ENV = null; const n = envMap(), a = R.properties.get(env0), b = R.properties.get(n); ENV = env0; Object.assign(a, b) }
      sun.shadow.needsUpdate = true; if (G.started && !enMenu()) POST.render();
    } catch (e) { console.error('rescate', e); return recarga() }
    if (veces > 3) return recarga(); setTimeout(() => { if (!R.getContext().isContextLost()) fuera() }, 350);
  }
  R.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); perdido() });
  R.domElement.addEventListener('webglcontextrestored', vuelto);
  // al cambiar de app o cerrar se guarda en el acto (antes se podían perder hasta 10 s)
  document.addEventListener('visibilitychange', () => { if (document.hidden && G.started) save() }); addEventListener('pagehide', () => { if (G.started) save() });
  // volver a entrar directo: por un rescate, o porque el navegador cerró la página mientras jugabas
  { const v = lee(), L = hora(v.L), cierre = REGISTRO.cierre && !/^(Inicio|Cargando|Abriendo)/.test(REGISTRO.cierre); let id = v.id, caida = false;
    if (!id && cierre && !L.length) { const u = load(); id = u && u.cls && (u.id || 'h0'); caida = true } pon({ L: caida && id ? [...L, Date.now()] : L });
    const h = id && GUARDADOS.lista().find(x => x.id === id); if (h) begin(h).then(() => log(caida ? 'El navegador cerró el juego; tu partida estaba guardada.' : 'Gráficos recuperados. Sigues donde estabas.', 'sys')) }
  return { recarga, get perdido() { return !!plazo } };
})();
