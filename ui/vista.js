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

  // cada opción se elige mirando un dibujo de cómo queda la pantalla
  const Q = '#ffe3a6', W = '#8ea4ee', dib = h => `<svg viewBox="0 0 120 58" fill="none"><rect x="1" y="1" width="118" height="56" rx="8" fill="#141c56" stroke="#5a6cc0"/>${h}</svg>`, c_ = (x, y, r, f = W) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`, r_ = (x, y, w, h, f = W, q = 2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${f}"/>`;
  const D = { barra: dib([0, 1, 2, 3, 4, 5].map(i => r_(27 + i * 11.4, 42, 9, 9, Q)).join('')), rueda: dib(c_(100, 40, 9, Q) + [150, 120, 90, 180].map(a => c_(100 + Math.cos(a * Math.PI / 180) * 19, 42 - Math.sin(a * Math.PI / 180) * 19, 4.5, Q)).join('')),
    discreta: dib(c_(13, 13, 5, Q) + r_(21, 9, 20, 3) + r_(21, 14, 14, 3) + c_(107, 13, 6, Q)), completa: dib(c_(16, 16, 9, Q) + r_(28, 9, 34, 6) + r_(28, 18, 26, 5) + r_(8, 31, 36, 7) + r_(8, 41, 36, 7) + c_(102, 17, 11, Q)),
    arriba: dib(r_(32, 8, 56, 7, Q) + c_(28, 11.5, 6, Q) + c_(60, 38, 8)), lado: dib(c_(104, 14, 8) + r_(74, 27, 38, 6, Q) + c_(72, 30, 5, Q) + c_(50, 38, 8)), oculta: dib(c_(60, 38, 8) + r_(48, 22, 24, 4, Q)) };
  const op = (clave, act, L, n) => `<div class="haj-o" style="--n:${n || L.length}">${L.map(([v, t, s, d]) => `<button class="haj-c${act === v ? ' on' : ''}${d ? '' : ' li'}" data-a="${clave}" data-v="${v}">${d || ''}<b>${t}</b>${s ? `<small>${s}</small>` : ''}</button>`).join('')}</div>`;
  const VI = {
    img() { const cal = localStorage.getItem('elarion_cal') || GFX.cal, pr = R.getPixelRatio(), pu = APP.puedeLlenar && APP.puedeLlenar();
      return `<h3>Calidad gráfica</h3>${op('cal', cal, [['media', 'Media', 'Más fluida'], ['alta', 'Alta', 'Equilibrada'], ['ultra', 'Ultra', 'Más detalle']])}<p>${cal !== GFX.cal ? 'El cambio se ve al volver a entrar.' : `Ahora dibuja a ${Math.round(innerWidth * pr)}×${Math.round(innerHeight * pr)}.`}</p>${cal !== GFX.cal ? `<div class="haj-o" style="--n:1">${ESCENA.B('recargar', '', 'Aplicar ahora')}</div>` : ''}
        <h3>Interfaz</h3>${op('ui', V.ui, [['discreta', 'Discreta', '', D.discreta], ['completa', 'Completa', '', D.completa]], 3)}<h3>Pantalla</h3>${op('ex', '', [...(pu ? [['llena', APP.llena() ? 'Salir de pantalla completa' : 'Pantalla completa']] : []), ...(APP.instalable() ? [['app', 'Instalar Elarion']] : []), ['z', 'Ocultar interfaz', 'Para mirar y sacar fotos']])}` },
    con: () => `<h3>Habilidades</h3>${op('hab', V.hab, [['barra', 'Barra abajo', '', D.barra], ['rueda', 'Rueda', '', D.rueda]], 3)}<h3>Vida del jefe</h3>${op('jefe', V.jefe, [['arriba', 'Arriba', '', D.arriba], ['lado', 'Al costado', '', D.lado], ['oculta', 'Oculta', '', D.oculta]])}<h3>Más</h3>${op('ex', '', [['ayuda', 'Controles del juego'], ['cara', 'Cambiar rostro']])}`,
    son() { const A = SONIDO, P = A.P, des = (k, n) => `<label class="haj-v"><b>${n}</b><input type="range" min="0" max="100" value="${Math.round(P[k] * 100)}" data-s="${k}" aria-label="Volumen de ${n.toLowerCase()}"><span>${Math.round(P[k] * 100)}</span></label>`;
      return `<h3>Volumen</h3>${des('mus', 'Música')}${des('fx', 'Efectos')}${['ciudad', 'mazmorra', 'jefe'].map(m => `<h3>${A.PISTAS[m].n}</h3>${op('pis_' + m, P.pis[m], ['autor', 'propia'].map(k => [k, A.PISTAS[m][k][1], k === 'autor' ? 'Licencia libre' : 'Hecha para Elarion']))}`).join('')}` },
    cre: () => `<h3>Música y sonido</h3>${SONIDO.CRED.map(c => `<p style="margin:0 0 8px"><a href="${c[3]}" target="_blank" rel="noopener">${c[0]}</a>, ${c[1]}, ${c[2]}.</p>`).join('')}<p style="margin:0 0 12px">Las pistas se convirtieron a otro formato y se igualó su volumen.</p><h3>Versión</h3>${REGISTRO.etiqueta()}`,
  };
  const pan = ESCENA.nueva('ajustes', { viva: 1, tabs: [['img', 'Imagen'], ['con', 'Controles'], ['son', 'Sonido'], ['cre', 'Créditos']], pinta: t => ({ cls: 'haj', html: `<div class="haj-p es-pn" data-rueda>${VI[t]()}</div>` }), cambia: () => SONIDO.prueba(''), fin: () => SONIDO.prueba(''),
    tras(c) { c.querySelectorAll('[data-s]').forEach(i => { i.oninput = () => { i.nextElementSibling.textContent = i.value; SONIDO.volumen(i.dataset.s, i.value / 100) }; i.onchange = () => { if (i.dataset.s === 'fx') SONIDO.toca('exito') } }) },
    clic(a, v) {
      if (a === 'cal') localStorage.setItem('elarion_cal', v); if (a === 'recargar') { try { save() } catch (_) { } return location.reload() }
      if (a === 'hab') { V.hab = v; localStorage.setItem('elarion_hab', v); aplicar() } if (a === 'jefe') { V.jefe = v; localStorage.setItem('elarion_jefe', v); aplicar() } if (a === 'ui') { V.ui = v; localStorage.setItem('elarion_ui', v); aplicar() }
      if (a.startsWith('pis_')) SONIDO.elige(a.slice(4), v);
      if (a === 'ex') { if (v === 'z') { pan.cerrar(); return ocultar(true) } if (v === 'ayuda') { pan.cerrar(); return ayuda() } if (v === 'cara') { pan.cerrar(); return typeof CARA !== 'undefined' && CARA.ventana() } if (v === 'app') return APP.instala(); if (v === 'llena') return APP.completa(!APP.llena()).then(() => setTimeout(() => pan.pinta(), 250)) }
      pan.pinta() } });
  window.ajustes = t => pan.abrir(t);
  // botón pequeño para volver a mostrar la interfaz en pantallas táctiles
  const vz = document.createElement('button'); vz.id = 'vozhud'; vz.textContent = 'Mostrar interfaz'; document.body.appendChild(vz);
})();
