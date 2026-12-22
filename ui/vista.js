// ui/vista.js — Ajustes de vista: calidad gráfica, barra de habilidades (rueda o barra abajo),
// interfaz discreta para disfrutar el paisaje, y la tecla Z que esconde toda la interfaz.
(function () {
  const tactil = matchMedia('(pointer:coarse)').matches;
  const V = { hab: localStorage.getItem('elarion_hab') || (tactil ? 'rueda' : 'barra'), ui: localStorage.getItem('elarion_ui') || 'discreta', jefe: localStorage.getItem('elarion_jefe') || (tactil || Math.min(innerWidth, innerHeight) < 520 ? 'lado' : 'arriba') };
  function aplicar() {
    document.body.classList.toggle('barra', V.hab === 'barra');
    document.body.classList.toggle('discreta', V.ui === 'discreta');
    document.body.classList.toggle('jb-lado', V.jefe === 'lado'); document.body.classList.toggle('jb-no', V.jefe === 'oculta');
  }
  aplicar();
  function ocultar(on) {
    const b = document.body; on = on == null ? !b.classList.contains('sinhud') : on; b.classList.toggle('sinhud', on);
    if (on) { const t = $i('toast'); if (t && typeof toast === 'function') toast('Interfaz oculta · Z para mostrarla') }
  }
  addEventListener('keydown', e => {
    if (typeof G === 'undefined' || !G.started || /INPUT|TEXTAREA/.test(e.target.tagName || '')) return;
    if (e.key.toLowerCase() === 'z' && !e.ctrlKey && !e.metaKey) ocultar();
  });
  // un toque en cualquier botón vuelve a mostrar la interfaz si estaba oculta (celular)
  addEventListener('pointerdown', e => { if (document.body.classList.contains('sinhud') && e.target.closest && e.target.closest('#vozhud')) ocultar(false) });

  const fila = (titulo, nota, clave, ops, act) => `<div class="vj-f"><div><b>${titulo}</b><small>${nota}</small></div><div class="vj-seg">${ops.map(([v, n]) => `<button data-k="${clave}" data-v="${v}" class="${act === v ? 'on' : ''}">${n}</button>`).join('')}</div></div>`;
  window.ajustes = function () {
    const cal = GFX.cal, pr = R.getPixelRatio();
    win('Ajustes', `<div class="vj">
      ${fila('Calidad gráfica', `${GFX.movil ? 'Ultra suma brillo y bordes más finos, pero gasta más memoria.' : 'Ultra dibuja con más detalle que tu pantalla (bordes limpios).'} Ahora: ${Math.round(innerWidth * pr)}×${Math.round(innerHeight * pr)}`, 'cal', [['media', 'Media'], ['alta', 'Alta'], ['ultra', 'Ultra']], cal)}
      <p class="vj-n" id="vjCal" hidden>Se aplica al volver a entrar. <button data-k="recargar">Aplicar ahora</button></p>
      ${fila('Habilidades', 'Barra abajo al centro con teclas 1–6, o rueda junto al botón de ataque', 'hab', [['barra', 'Barra abajo'], ['rueda', 'Rueda']], V.hab)}
      ${fila('Interfaz', 'Discreta: paneles más pequeños y transparentes para ver el mundo', 'ui', [['discreta', 'Discreta'], ['completa', 'Completa']], V.ui)}
      ${fila('Barra de jefes', 'Dónde sale la vida del jefe o MVP que peleas: arriba al centro, al costado bajo el mapa, o sólo sobre el monstruo', 'jefe', [['arriba', 'Arriba'], ['lado', 'Al costado'], ['oculta', 'Oculta']], V.jefe)}
      ${fila('Sonido', 'Volumen de la música y de los efectos, y qué pistas suenan', 'son', [['ver', 'Abrir sonido']], '')}
      ${APP.filas(fila)}
      ${fila('Rostro', 'Forma y color de ojos de tu personaje', 'cara', [['ver', 'Cambiar rostro']], '')}
      ${fila('Ocultar interfaz', 'Esconde todo para mirar el paisaje o sacar fotos. Tecla Z', 'z', [['si', 'Ocultar']], '')}
      <button class="vj-ay" data-k="ayuda">Controles del juego</button>${REGISTRO.etiqueta()}</div>`, e => {
      const b = e.target.closest('button[data-k]'); if (!b || e.type !== 'click') return; const k = b.dataset.k, v = b.dataset.v;
      if (k === 'ayuda') return ayuda();
      if (k === 'recargar') { try { save() } catch (_) {} return location.reload() }
      if (k === 'z') { $i('win').hidden = true; return ocultar(true) }
      if (k === 'cal') { localStorage.setItem('elarion_cal', v); $i('vjCal').hidden = v === GFX.cal }
      if (k === 'hab') { V.hab = v; localStorage.setItem('elarion_hab', v); aplicar() }
      if (APP.toca(k, v)) return;
      if (k === 'son') return SONIDO.ventana();
      if (k === 'cara') { return typeof CARA !== 'undefined' && CARA.ventana() }
      if (k === 'jefe') { V.jefe = v; localStorage.setItem('elarion_jefe', v); aplicar() }
      if (k === 'ui') { V.ui = v; localStorage.setItem('elarion_ui', v); aplicar() }
      b.parentNode.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
    });
  };
  // botón pequeño para volver a mostrar la interfaz en pantallas táctiles
  const vz = document.createElement('button'); vz.id = 'vozhud'; vz.textContent = 'Mostrar interfaz'; document.body.appendChild(vz);
})();
