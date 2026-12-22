// ui/epico.js — el retrato del héroe arriba a la izquierda pasa a ser un ícono pintado, como los de los ítems:
// fondo de la clase a contraluz, rayos suaves, contorno oscuro, luz de borde y chispas. Se aplica sola cada vez que el juego cambia #pimg.
(() => {
  const COL = { aprendiz: '#9fd0ff', guardian: '#7fb3ff', arcanista: '#b58cff', rastreador: '#8fe07a', clerigo: '#ffe08a', luchador: '#ff9a5a' };
  const colorDe = c => { const J = typeof JOBS !== 'undefined' ? JOBS : {}; let k = String(c || '').replace(/_d$/, ''); for (let i = 0; i < 3 && !COL[k] && J[k] && J[k].from; i++) k = J[k].from; return COL[k] || '#9fd0ff' };
  const hecho = new Set();
  function pinta(img) {
    const src = img.getAttribute('src'); if (!src || hecho.has(src)) return;
    const base = new Image(); base.onload = () => {
      if (img.getAttribute('src') !== src) return;
      const W0 = base.naturalWidth, Z = [W0 * .07, W0 * .01, W0 * .86], N = 256, cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d'), col = colorDe(typeof S !== 'undefined' && S.cls);
      const mez = (a, b, t) => { const h = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)); const A = h(a), B = h(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('') };
      // fondo limpio: luz suave de la clase detrás de la cabeza, que se apaga hacia abajo
      let q = g.createLinearGradient(0, 0, 0, N); q.addColorStop(0, mez(col, '#ffffff', .45)); q.addColorStop(.55, col); q.addColorStop(1, mez(col, '#141a33', .7)); g.fillStyle = q; g.fillRect(0, 0, N, N);
      q = g.createRadialGradient(N / 2, N * .36, 0, N / 2, N * .36, N * .5); q.addColorStop(0, 'rgba(255,255,255,.55)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, N, N);
      // silueta: contorno fino y un filo de luz arriba
      const sil = c => { const t = document.createElement('canvas'); t.width = t.height = N; const h = t.getContext('2d'); h.drawImage(base, Z[0], Z[1], Z[2], Z[2], 0, 0, N, N); h.globalCompositeOperation = 'source-in'; h.fillStyle = c; h.fillRect(0, 0, N, N); return t };
      const osc = sil('#10152c'), luz = sil('#ffffff');
      g.save(); g.globalAlpha = .35; g.filter = 'blur(6px)'; g.drawImage(osc, 0, 6); g.restore();
      for (let a = 0; a < 12; a++) g.drawImage(osc, Math.cos(a * Math.PI / 6) * 2.2, Math.sin(a * Math.PI / 6) * 2.2);
      g.globalAlpha = .55; g.drawImage(luz, -1.5, -2); g.globalAlpha = 1;
      g.filter = 'saturate(1.12) contrast(1.06) brightness(1.04)'; g.drawImage(base, Z[0], Z[1], Z[2], Z[2], 0, 0, N, N); g.filter = 'none';
      // volumen: abajo se apaga, para que mande la cara
      g.save(); g.globalCompositeOperation = 'source-atop'; q = g.createLinearGradient(0, N * .62, 0, N); q.addColorStop(0, 'rgba(16,21,44,0)'); q.addColorStop(1, 'rgba(16,21,44,.45)'); g.fillStyle = q; g.fillRect(0, 0, N, N); g.restore();
      const out = cv.toDataURL('image/png'); hecho.add(out); img.src = out;
    };
    base.src = src;
  }
  function vigila() {
    const img = document.getElementById('pimg'); if (!img) return setTimeout(vigila, 800);
    new MutationObserver(() => pinta(img)).observe(img, { attributes: true, attributeFilter: ['src'] }); pinta(img);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', vigila); else vigila();
})();
// barra de cristal del objetivo: jefes y MVP en grande; cualquier otro monstruo marcado, en su versión compacta (reemplaza al cuadro viejo #tgt)
(() => {
  let el = null, cur = null;
  // recorta el retrato al contorno del monstruo y lo centra, para que llene el círculo entero
  const RC = {};
  function encuadra(src, img) { if (!src) return; if (RC[src]) { img.src = RC[src]; return } const b = new Image(); b.onload = () => { try {
      const W = b.naturalWidth, H = b.naturalHeight, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.drawImage(b, 0, 0); const d = g.getImageData(0, 0, W, H).data;
      let x0 = W, y0 = H, x1 = 0, y1 = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y }
      if (x1 <= x0) { img.src = src; return } const lado = Math.max(x1 - x0, y1 - y0) * 1.05, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, o = document.createElement('canvas'); o.width = o.height = 200;
      const h = o.getContext('2d'); h.imageSmoothingQuality = 'high'; h.drawImage(b, cx - lado / 2, cy - lado / 2, lado, lado, 0, 0, 200, 200); RC[src] = o.toDataURL('image/png'); if (img._src === src) img.src = RC[src] } catch (e) { img.src = src } }; img._src = src; b.src = src }
  const arma = () => { el = document.createElement('div'); el.id = 'jefeBar'; el.innerHTML = '<div class="jb-p"><img alt=""></div><div class="jb-c"><div class="jb-t"><b class="jb-lv"></b><b class="jb-n"></b><small></small></div><div class="jb-b"><s></s><i></i><em></em></div><div class="jb-g"></div></div>'; document.body.appendChild(el); el.querySelector('.jb-c').onclick = el.querySelector('.jb-p').onclick = () => cur && typeof fichaMob === 'function' && fichaMob(cur.k) };
  function elige() { if (typeof G === 'undefined' || !G.mobs || !G.me) return null; const t = G.tgt; if (t && !t.dead && t.d) return t;
    let b = null; for (const m of G.mobs) if (!m.dead && m.d && (m.d.boss || m.d.rare) && (m.aggro || m.hitT && G.t - m.hitT < 10) && dist(m, G.me) < 34) b = m; return b }
  setInterval(() => { try {
    const m = document.body.classList.contains('jb-no') ? null : elige(); if (!el) arma(); document.body.classList.toggle('jefe', !!m); if (!m) { el.classList.remove('on'); cur = null; return }
    const x = mobX(m.k), ec = ELEM_C[x.e] || '#c9c4b8';
    if (cur !== m) { cur = m; el.style.setProperty('--e', ec); const im = el.querySelector('img'), p = (typeof PORT !== 'undefined' && PORT[m.k]) || mobPortrait(m); im.removeAttribute('src'); encuadra(p, im); el.classList.toggle('mvp', !!m.d.rare); const jf = !!(m.d.boss || m.d.rare); el.classList.toggle('nor', !jf); el.classList.toggle('eli', !jf && m.d.tier === 'elite'); im.style.visibility = p ? '' : 'hidden';
      el.querySelector('.jb-lv').textContent = 'Nv ' + m.d.lv; el.querySelector('.jb-n').textContent = m.d.n;
      el.querySelector('.jb-t small').textContent = m.d.rare ? 'MVP' : m.d.boss === 2 ? 'JEFE DE MAZMORRA' : m.d.boss ? 'JEFE DE CAMPO' : m.d.tier === 'elite' ? 'ÉLITE' : '';
      el.querySelector('.jb-g').innerHTML = `<span><i></i>${ELEM_N[x.e] || ''}</span><span>${RAZA_N[x.r] || ''}</span><span>${TAM_N[x.t] || ''}</span>`;
      el.querySelector('.jb-b s').style.transform = el.querySelector('.jb-b i').style.transform = 'scaleX(1)' }
    const im2 = el.querySelector('img'); if (!im2.getAttribute('src')) { const p2 = (typeof PORT !== 'undefined' && PORT[m.k]) || mobPortrait(m); if (p2 && im2._src !== p2) { encuadra(p2, im2); im2.style.visibility = '' } }
    const k = Math.max(0, m.hp / m.mhp); el.querySelector('.jb-b i').style.transform = el.querySelector('.jb-b s').style.transform = `scaleX(${k})`;
    el.querySelector('.jb-g').dataset.pc = (k * 100).toFixed(k < .1 ? 1 : 0) + '%'; el.querySelector('.jb-g').dataset.hp = Math.ceil(m.hp).toLocaleString('es') + ' / ' + Math.round(m.mhp).toLocaleString('es') + ' · ' + (k * 100).toFixed(k < .1 ? 1 : 0) + '%'; el.querySelector('.jb-b em').textContent = '';
    acomoda(); el.classList.add('on') } catch (e) { } }, 120);
  function acomoda() { const R = q => { const e = document.querySelector(q); if (!e || e.hidden) return null; const r = e.getBoundingClientRect(); return r.width && r.height ? r : null };
    const lado = document.body.classList.contains('jb-lado'); el.classList.toggle('lado', lado);
    if (lado) { const mb = R('#mapbox'), W = innerWidth, sr = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sr')) || 0, w = 240;
      el.style.width = w + 'px'; el.style.left = ((mb ? Math.min(W - 8, mb.right + 4) : W - sr - 10) - w) + 'px'; el.style.top = ((mb ? mb.bottom : 150) + 8) + 'px';
      // si choca con la rueda de habilidades, se va a la izquierda bajo las misiones
      const j = el.getBoundingClientRect(), qu = R('#quest'), choca = [...document.querySelectorAll('#act > *, #act .sk')].some(n => { if (!n.offsetWidth) return false; const r = n.getBoundingClientRect(); return r.left < j.right && r.right > j.left && r.top < j.bottom && r.bottom > j.top });
      if (choca && qu) { el.style.left = qu.left + 'px'; el.style.top = (qu.bottom + 8) + 'px' } return }
    const qu = R('#quest'), mb = R('#mapbox'), mn = R('#menu'), me = R('#me'), W = innerWidth;
    const izq = Math.max(qu ? qu.right : 0, me ? me.right : 0) + 12, der = Math.min(mb ? mb.left : W, W) - 12, arriba = Math.max(mn ? mn.bottom : 0, 8) + 8;
    const tope = el.classList.contains('nor') ? 400 : 560; let w = Math.min(tope, der - izq); if (w < 240) { w = Math.min(tope, W - 24 - (mb ? W - mb.left : 0)); el.style.left = Math.max(12, (W - w) / 2) + 'px' } else el.style.left = (izq + (der - izq - w) / 2) + 'px';
    el.style.width = w + 'px'; el.style.top = arriba + 'px' }
})();
