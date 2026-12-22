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
      const W0 = base.naturalWidth, Z = [W0 * .1, W0 * .02, W0 * .8], N = 192, cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d'), col = colorDe(typeof S !== 'undefined' && S.cls);
      // fondo: noche profunda con la luz de la clase detrás de la cabeza
      let q = g.createRadialGradient(N / 2, N * .42, 4, N / 2, N / 2, N * .72); q.addColorStop(0, '#fff6dc'); q.addColorStop(.2, col); q.addColorStop(.52, '#1d2656'); q.addColorStop(1, '#080b1e'); g.fillStyle = q; g.fillRect(0, 0, N, N);
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .16; g.translate(N / 2, N * .42);
      for (let i = 0; i < 14; i++) { g.rotate(Math.PI * 2 / 14); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-5, -N); g.lineTo(5, -N); g.fill() } g.restore();
      // silueta: contorno oscuro grueso y un filo de luz arriba a la izquierda
      const sil = (c, a) => { const t = document.createElement('canvas'); t.width = t.height = N; const h = t.getContext('2d'); h.drawImage(base, Z[0], Z[1], Z[2], Z[2], 0, 0, N, N); h.globalCompositeOperation = 'source-in'; h.fillStyle = c; h.globalAlpha = a; h.fillRect(0, 0, N, N); return t };
      const osc = sil('#0b0e22', 1), luz = sil('#fff6dc', 1);
      for (let a = 0; a < 8; a++) g.drawImage(osc, Math.round(Math.cos(a * Math.PI / 4) * 3), Math.round(Math.sin(a * Math.PI / 4) * 3));
      g.globalAlpha = .85; g.drawImage(luz, -2, -2); g.globalAlpha = 1;
      g.filter = 'saturate(1.18) contrast(1.08)'; g.drawImage(base, Z[0], Z[1], Z[2], Z[2], 0, 0, N, N); g.filter = 'none';
      // sombra pintada abajo para dar volumen y que la cara mande
      g.save(); g.globalCompositeOperation = 'source-atop'; q = g.createLinearGradient(0, N * .55, 0, N); q.addColorStop(0, 'rgba(10,13,34,0)'); q.addColorStop(1, 'rgba(10,13,34,.55)'); g.fillStyle = q; g.fillRect(0, 0, N, N); g.restore();
      // chispas de la clase
      g.globalCompositeOperation = 'lighter'; let s = 7; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
      for (let i = 0; i < 9; i++) { const x = N * (.1 + rnd() * .8), y = N * (.08 + rnd() * .55), r = 1.5 + rnd() * 2.5; q = g.createRadialGradient(x, y, 0, x, y, r * 3); q.addColorStop(0, '#fff'); q.addColorStop(.3, col); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - r * 3, y - r * 3, r * 6, r * 6) }
      g.globalCompositeOperation = 'source-over';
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
// barra épica de jefes y MVP: retrato, nivel, título, elemento, raza y tamaño; con rastro de daño
(() => {
  let el = null, cur = null;
  const arma = () => { el = document.createElement('div'); el.id = 'jefeBar'; el.innerHTML = '<div class="jb-p"><img alt=""></div><div class="jb-c"><div class="jb-t"><b class="jb-lv"></b><b class="jb-n"></b><small></small></div><div class="jb-b"><s></s><i></i><em></em></div><div class="jb-g"></div></div>'; document.body.appendChild(el) };
  function elige() { if (typeof G === 'undefined' || !G.mobs || !G.me) return null; const t = G.tgt; if (t && !t.dead && t.d && (t.d.boss || t.d.rare)) return t;
    let b = null; for (const m of G.mobs) if (!m.dead && m.d && (m.d.boss || m.d.rare) && (m.aggro || m.hitT && G.t - m.hitT < 10) && dist(m, G.me) < 34) b = m; return b }
  setInterval(() => { try {
    const m = elige(); if (!el) arma(); document.body.classList.toggle('jefe', !!m); if (!m) { el.classList.remove('on'); cur = null; return }
    const x = mobX(m.k), ec = ELEM_C[x.e] || '#c9c4b8';
    if (cur !== m) { cur = m; el.style.setProperty('--e', ec); const im = el.querySelector('img'), p = (typeof PORT !== 'undefined' && PORT[m.k]) || mobPortrait(m); im.src = p || ''; im.style.visibility = p ? '' : 'hidden';
      el.querySelector('.jb-lv').textContent = 'Nv ' + m.d.lv; el.querySelector('.jb-n').textContent = m.d.n;
      el.querySelector('.jb-t small').textContent = m.d.rare ? 'MVP' : m.d.boss === 2 ? 'JEFE DE MAZMORRA' : 'JEFE DE CAMPO';
      el.querySelector('.jb-g').innerHTML = `<span><i></i>${ELEM_N[x.e] || ''}</span><span>${RAZA_N[x.r] || ''}</span><span>${TAM_N[x.t] || ''}</span>`;
      el.querySelector('.jb-b s').style.transform = el.querySelector('.jb-b i').style.transform = 'scaleX(1)' }
    const im2 = el.querySelector('img'); if (!im2.getAttribute('src')) { const p2 = (typeof PORT !== 'undefined' && PORT[m.k]) || mobPortrait(m); if (p2) { im2.src = p2; im2.style.visibility = '' } }
    const k = Math.max(0, m.hp / m.mhp); el.querySelector('.jb-b i').style.transform = el.querySelector('.jb-b s').style.transform = `scaleX(${k})`;
    el.querySelector('.jb-g').dataset.hp = Math.ceil(m.hp).toLocaleString('es') + ' / ' + Math.round(m.mhp).toLocaleString('es') + ' · ' + (k * 100).toFixed(k < .1 ? 1 : 0) + '%'; el.querySelector('.jb-b em').textContent = '';
    acomoda(); el.classList.add('on') } catch (e) { } }, 120);
  function acomoda() { const R = q => { const e = document.querySelector(q); if (!e || e.hidden) return null; const r = e.getBoundingClientRect(); return r.width && r.height ? r : null };
    const qu = R('#quest'), mb = R('#mapbox'), mn = R('#menu'), me = R('#me'), W = innerWidth;
    const izq = Math.max(qu ? qu.right : 0, me ? me.right : 0) + 12, der = Math.min(mb ? mb.left : W, W) - 12, arriba = Math.max(mn ? mn.bottom : 0, 8) + 8;
    let w = Math.min(560, der - izq); if (w < 240) { w = Math.min(560, W - 24 - (mb ? W - mb.left : 0)); el.style.left = Math.max(12, (W - w) / 2) + 'px' } else el.style.left = (izq + (der - izq - w) / 2) + 'px';
    el.style.width = w + 'px'; el.style.top = arriba + 'px' }
})();
