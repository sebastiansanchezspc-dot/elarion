// ui/familia.js — PROPUESTA de HUD «familia de los retratos» (sólo con ?fam=1 o localStorage elarion_fam=1).
// Organización de los MMORPG móviles de fantasía (sólo patrones, nada de su arte): retrato y vida arriba a la izquierda,
// misiones debajo, minimapa arriba a la derecha con los accesos principales a su lado y un «Menú» que abre una tarjeta
// chica con todo lo demás, ataque y habilidades en arco abajo a la derecha (pulgar derecho), joystick abajo a la izquierda,
// chat de dos líneas sin caja y la experiencia como un hilo en el borde. Todo con íconos pintados sobre discos oscuros
// con aura a contraluz, como los retratos de clase y los ítems.
const FAMILIA = (() => {
  const on = /[?&]fam=1/.test(location.search) || localStorage.getItem('elarion_fam') === '1';
  if (!on) return { on: false };
  document.documentElement.classList.add('fam');
  const IC = n => `ui/ico/${n}.png?v=${window.ICV}`, SK = n => `ui/ico/sk/${n}.png?v=${window.ICV}`;
  // habilidades con ícono pintado nuevo (muestra de la propuesta); el resto usa el de siempre
  const SKI = { 'Tajo Firme': 'tajo_firme', 'Muralla': 'muralla', 'Torbellino': 'torbellino', 'Saeta Ígnea': 'saeta_ignea', 'Nova Gélida': 'nova_gelida', 'Sanación': 'sanacion', 'Diluvio de Flechas': 'diluvio_flechas', 'Drenar Alma': 'drenar_alma', 'Puño de Hierro': 'puno_hierro', 'Detener el Tiempo': 'detener_tiempo', 'Golpe de Escudo': 'golpe_escudo', 'Provocar': 'provocar', 'Carga del Guardián': 'carga_guardian', 'Grito de Guerra': 'grito_guerra', 'Contraataque': 'contraataque' };
  const MENU = [['bolsa', 'Bolsa', () => bolsa()], ['armadura', 'Equipo', () => HEROE.abrir('eq')], ['alas', 'Apariencia', () => HEROE.abrir('ap')], ['libro', 'Habilidades', () => PROG.habilidades()],
    ['estrella', 'Atributos', () => PROG.atributos()], ['mapa', 'Mapa', () => PROG.mapa()], ['pergamino', 'Misiones', () => typeof misiones === 'function' && misiones()], ['medalla', 'Camino', () => typeof CAMINO !== 'undefined' && CAMINO.abrir()],
    ['yunque', 'Forja', () => typeof sala === 'function' ? sala('forja') : SALON.abrir('forja')], ['cofre', 'Tienda', () => FORJA.tienda()], ['reloj', 'Eventos', () => typeof eventos === 'function' && eventos()], ['ayuda', 'Ajustes', () => typeof VISTA !== 'undefined' && VISTA.abrir && VISTA.abrir()]];
  const TOP = [['cofre', 'Tienda', 9], ['armadura', 'Equipo', 1], ['libro', 'Habilidades', 3], ['reloj', 'Eventos', 10]];
  let R0 = null, armado = '';
  function monta() {
    if (R0) return; R0 = document.createElement('div'); R0.id = 'fam'; document.body.appendChild(R0);
    R0.innerHTML = `
      <div class="f-port"><button class="f-cara" data-m="1"><img id="fImg" alt=""><b id="fLv"></b></button>
        <div class="f-info"><div class="f-nom"><b id="fNom"></b><small id="fCls"></small></div>
          <div class="f-bar hp"><i id="fHp"></i><span id="fHpT"></span></div><div class="f-bar sp"><i id="fSp"></i></div><div class="f-buf" id="fBuf"></div></div></div>
      <div class="f-quest" id="fQ"></div>
      <div class="f-der"><div class="f-orbs">${TOP.map(([i, n, k]) => `<button class="f-orb" data-m="${k}"><img src="${IC(i)}" alt=""><span>${n}</span></button>`).join('')}<button class="f-orb f-menu" data-x="menu"><i class="f-ham"><b></b><b></b><b></b></i><span>Menú</span></button></div>
        <button class="f-mapa" data-m="5"><canvas id="fMm" width="200" height="200"></canvas><b id="fZona"></b></button></div>
      <div class="f-cajon" id="fCaj" hidden><header><b>Menú</b><button data-x="cierra" aria-label="Cerrar">×</button></header><div class="f-grid">${MENU.map(([i, n], k) => `<button data-m="${k}"><span><img src="${IC(i)}" alt=""></span><small>${n}</small></button>`).join('')}</div></div>
      <div class="f-chat" id="fChat"></div>
      <div class="f-act" id="fAct"></div>
      <div class="f-xp"><i id="fXp"></i></div>`;
    R0.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.x === 'menu') { $i('fCaj').hidden = !$i('fCaj').hidden; return } if (b.dataset.x === 'cierra') { $i('fCaj').hidden = true; return }
      if (b.dataset.m != null) { $i('fCaj').hidden = true; try { MENU[+b.dataset.m][2]() } catch (er) { console.warn(er) } return }
      if (b.dataset.q != null) { const o = document.querySelectorAll('#quest .qr')[+b.dataset.q]; o && o.click(); return }
      if (b.dataset.s != null) { const s = b.dataset.s; if (s === 'atk') atkBtn(); else if (s === 'pot') drink(); else if (s === 'auto') toggleAuto(); else useSkill(+s) } });
  }
  function arco() {   // ataque grande en la esquina, 5 habilidades en arco, poción y auto en el anillo de afuera
    const key = (G.sks || []).map(k => k ? k.s.n : '-').join('|'); if (key === armado) return; armado = key;
    const W = 300, H = 270, cx = W - 58, cy = H - 58, at = (r, a, s) => `left:${(cx + r * Math.cos(a * Math.PI / 180) - s / 2).toFixed(1)}px;top:${(cy - r * Math.sin(a * Math.PI / 180) - s / 2).toFixed(1)}px;width:${s}px;height:${s}px`;
    const P = [[104, 180], [104, 146], [104, 112], [104, 78], [172, 168]];
    $i('fAct').innerHTML = (G.sks || []).slice(0, 5).map((k, i) => { const p = P[i];
      if (!k) return `<button class="f-sk vacio" data-s="${i}" style="${at(p[0], p[1], 58)}"><b>+</b></button>`;
      const c = ELEM_C[k.r.e] && k.r.e !== 'neutro' ? ELEM_C[k.r.e] : '#7fc4ff', n = SKI[k.s.n];
      return `<button class="f-sk" data-s="${i}" style="${at(p[0], p[1], 58)};--c:${c}" title="${k.s.n}">${n ? `<img src="${SK(n)}" alt="">` : `<span class="f-viejo">${svgI(k.s.t, 2.1, c, k.s.n)}</span>`}<i class="f-cd"></i><em class="f-cdt"></em><small>${i + 1}</small></button>` }).join('')
      + `<button class="f-sk f-atk" data-s="atk" style="${at(0, 0, 96)}"><img src="${IC('espadas')}" alt=""></button>`
      + `<button class="f-sk f-pot" data-s="pot" style="${at(172, 128, 48)}"><img src="${IC('pocion')}" alt=""><em id="fPot"></em></button>`
      + `<button class="f-sk f-auto" data-s="auto" style="${at(172, 98, 48)}"><img src="${IC('auto')}" alt=""><small>Auto</small></button>`;
  }
  let t0 = 0;
  function tick() {
    if (!R0 || !G.me || !G.started) return; const now = performance.now(); if (now - t0 < 120) return; t0 = now;
    const m = stats(), me = G.me, cl = (typeof ADV !== 'undefined' && ADV[S.cls]) || (typeof CL !== 'undefined' && CL[S.cls]) || {};
    R0.style.setProperty('--cc', cl.c || cl.col || '#7fb6ff');
    const im = $i('pimg').getAttribute('src'); if (im && $i('fImg').getAttribute('src') !== im) $i('fImg').src = im;
    $i('fLv').textContent = S.L; $i('fNom').textContent = S.name || ''; $i('fCls').textContent = cl.n || '';
    $i('fHp').style.transform = `scaleX(${Math.max(0, me.hp / m.hp)})`; $i('fHpT').textContent = Math.ceil(me.hp).toLocaleString('es') + ' / ' + m.hp.toLocaleString('es'); $i('fSp').style.transform = `scaleX(${me.sp / m.sp})`;
    $i('fXp').style.transform = `scaleX(${Math.min(1, S.xp / expNivel(S.L))})`; $i('fBuf').innerHTML = $i('bufs').innerHTML;
    const q = [...document.querySelectorAll('#quest .qr')].slice(0, 3).map((b, i) => `<button class="f-q${b.classList.contains('ok') ? ' ok' : ''}" data-q="${i}">${b.querySelector('span').innerHTML}</button>`).join(''); if ($i('fQ').innerHTML !== q) $i('fQ').innerHTML = q;
    const z = $i('mapname').textContent; if ($i('fZona').textContent !== z) $i('fZona').textContent = z;
    const mm = $i('mm'), fm = $i('fMm'); if (mm && fm) { const g = fm.getContext('2d'); g.clearRect(0, 0, 200, 200); g.save(); g.beginPath(); g.arc(100, 100, 100, 0, 7); g.clip(); g.drawImage(mm, 0, 0, 200, 200); g.restore() }
    const lg = [...document.querySelectorAll('#log > *')].slice(-2).map(x => `<p>${x.innerHTML}</p>`).join(''); if ($i('fChat').innerHTML !== lg) $i('fChat').innerHTML = lg;
    arco(); (G.sks || []).slice(0, 5).forEach((k, i) => { const b = $i('fAct').querySelector(`[data-s="${i}"]`); if (!b || !k) return; const left = Math.max(0, G.cds[i] - G.t), r = left / Math.max(1, k.r.cd || 1);
      b.style.setProperty('--cd', (r * 100).toFixed(1) + '%'); b.querySelector('.f-cdt').textContent = left > 0 ? Math.ceil(left) : ''; b.classList.toggle('sin', me.sp < k.r.sp) });
    const pn = $i('potN'); pn && ($i('fPot').textContent = pn.textContent); $i('fAct').querySelector('.f-auto').classList.toggle('on', !!G.auto);
  }
  monta(); (function bucle() { try { tick() } catch (e) {} requestAnimationFrame(bucle) })();
  return { on: true };
})();
