// ui/compartir.js — imagen 1080×1920 de una pieza épica o legendaria, con el brillo de su rareza y el link del juego, lista para TikTok o WhatsApp.
const COMPARTIR = (() => {
  const W = 1080, H = 1920, LINK = 'https://sebastiansanchezspc-dot.github.io/elarion/', F = FORJA;
  const vale = it => !!it && (it.q >= 2 || !!it.x), carga = s => new Promise((r, x) => { const i = new Image(); i.onload = () => r(i); i.onerror = x; i.src = s });
  const dib = it => { const f = F.icono(it); return /^(ep|oc)\//.test(f) ? 'ui/ico/gr/' + f.slice(3) + '.webp?v=' + window.ICV : (F.ico(f, '#fff').match(/src="([^"]+)"/) || [])[1] };
  const mez = (a, b, k) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join('') };
  const hex = (c, a) => c + Math.round(a * 255).toString(16).padStart(2, '0');
  function texto(c, t, y, tam, fam, col, peso = 800, max = W - 140) { do c.font = `${peso} ${tam}px ${fam}`; while (c.measureText(t).width > max && (tam -= 2) > 20); c.fillStyle = col; c.fillText(t, W / 2, y); return tam }
  function lineas(c, t, tam, fam, max) { c.font = `800 ${tam}px ${fam}`; const L = ['']; for (const w of t.split(' ')) { const q = (L[L.length - 1] + ' ' + w).trim(); if (c.measureText(q).width > max && L[L.length - 1]) L.push(w); else L[L.length - 1] = q } return L }
  async function imagen(it) {
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'), oc = it.x && window.OCULTAS && OCULTAS[it.x], col = /^#[0-9a-f]{6}$/i.test(oc ? oc.c : RAR[it.q].c) ? (oc ? oc.c : RAR[it.q].c) : '#ffb84a', cs = getComputedStyle(document.documentElement), tit = cs.getPropertyValue('--f-tit') || 'sans-serif', ui = cs.getPropertyValue('--f-ui') || 'sans-serif';
    await document.fonts.ready; const [im, fondo] = await Promise.all([carga(dib(it)), carga('arte/carga4.jpg').catch(() => null)]), cx = W / 2, cy = 800;
    let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, mez('#182150', col, .12)); g.addColorStop(.5, mez('#26306e', col, .22)); g.addColorStop(1, '#10163a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (fondo) { const k = Math.max(W / fondo.width, H / fondo.height); c.globalAlpha = .3; c.drawImage(fondo, (W - fondo.width * k) / 2, (H - fondo.height * k) / 2, fondo.width * k, fondo.height * k); c.globalAlpha = 1 }
    // rayos y halo de la rareza
    c.save(); c.translate(cx, cy); c.globalCompositeOperation = 'lighter'; const n = it.q > 2 || oc ? 18 : 12; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + .12, w = (i % 2 ? .05 : .1), R_ = i % 2 ? 760 : 1000; g = c.createRadialGradient(0, 0, 60, 0, 0, R_); g.addColorStop(0, hex(col, .5)); g.addColorStop(1, hex(col, 0)); c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a - w) * R_, Math.sin(a - w) * R_); c.lineTo(Math.cos(a + w) * R_, Math.sin(a + w) * R_); c.fill() }
    g = c.createRadialGradient(0, 0, 0, 0, 0, 520); g.addColorStop(0, hex(mez(col, '#ffffff', .65), .85)); g.addColorStop(.35, hex(col, .5)); g.addColorStop(1, hex(col, 0)); c.fillStyle = g; c.fillRect(-W, -W, W * 2, W * 2);
    let s = 7; const rn = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 70; i++) { const a = rn() * 6.28, r = 260 + rn() * 520, z = 4 + rn() * 14, x = Math.cos(a) * r, y = Math.sin(a) * r * 1.15; if (cy + y > 1150 || cy + y < 230) continue; c.fillStyle = hex(mez(col, '#ffffff', .6), .35 + rn() * .6); c.beginPath(); c.moveTo(x, y - z); c.lineTo(x + z * .22, y - z * .22); c.lineTo(x + z, y); c.lineTo(x + z * .22, y + z * .22); c.lineTo(x, y + z); c.lineTo(x - z * .22, y + z * .22); c.lineTo(x - z, y); c.lineTo(x - z * .22, y - z * .22); c.fill() } c.restore();
    c.imageSmoothingQuality = 'high'; const D = 680; c.save(); c.shadowColor = col; c.shadowBlur = 90; c.drawImage(im, cx - D / 2, cy - D / 2, D, D); c.restore();
    c.textAlign = 'center'; c.textBaseline = 'alphabetic'; texto(c, 'Crónicas de Elarion', 190, 64, tit, '#ffffff');
    // rareza, nombre, atributos
    const rar = oc ? 'Arma oculta' : F.RAR_N(it.q); c.font = `800 46px ${ui}`; const rw = c.measureText(rar).width + 90; c.fillStyle = col; c.beginPath(); if (c.roundRect) c.roundRect(cx - rw / 2, 1196, rw, 78, 39); else c.rect(cx - rw / 2, 1196, rw, 78); c.fill(); texto(c, rar, 1251, 46, ui, '#141a40');
    const nm = F.nombre(it) + (it.r ? ' +' + it.r : ''), L = lineas(c, nm, 84, tit, W - 130); let y = 1372; for (const l of L.slice(0, 3)) { texto(c, l, y, 84, tit, '#ffffff'); y += 92 }
    if (it.a && it.a.length) texto(c, it.a.slice(0, 3).map(([k, v]) => F.NOMK(k) + ' ' + F.fmtK(k, v)).join('   '), y + 4, 40, ui, '#dfe5ff', 600);
    texto(c, 'Hallazgo de ' + S.name + ', nivel ' + S.L, y + 72, 40, ui, '#dfe5ff', 600);
    c.fillStyle = '#ffffff'; c.beginPath(); if (c.roundRect) c.roundRect(90, 1716, W - 180, 116, 58); else c.rect(90, 1716, W - 180, 116); c.fill(); texto(c, 'Juega gratis: ' + LINK.replace('https://', '').replace(/\/$/, ''), 1789, 40, ui, '#26306e', 700, W - 260);
    return new Promise((r, x) => cv.toBlob(b => b ? r(b) : x(new Error('sin imagen')), 'image/jpeg', .92));
  }
  async function abrir(it) {
    if (!vale(it) || document.getElementById('comp')) return; let b; const d = document.createElement('div'); d.id = 'comp'; d.innerHTML = '<p>Armando la imagen…</p>'; document.body.appendChild(d);
    try { b = await imagen(it) } catch (e) { console.warn('compartir', e); d.remove(); return toast('No se pudo armar la imagen.') }
    const u = URL.createObjectURL(b), nm = F.nombre(it), f = new File([b], 'elarion.jpg', { type: 'image/jpeg' }), dato = { files: [f], text: 'Me salió ' + nm + ' en Crónicas de Elarion. ' + LINK }, puede = !!(navigator.canShare && navigator.canShare({ files: [f] }));
    d.innerHTML = `<img src="${u}" alt="Imagen de ${esc(nm)}"><div><h2>Presume tu ${esc(oculta(it) ? 'arma oculta' : 'hallazgo ' + F.RAR_N(it.q).toLowerCase())}</h2><p>${puede ? 'Mándala por WhatsApp o súbela a TikTok.' : 'Guárdala y súbela donde quieras.'}</p>${puede ? '<button data-a="c">Compartir</button>' : ''}<a href="${u}" download="elarion.jpg"${puede ? ' class="s"' : ''}>Guardar imagen</a><button class="s" data-a="l">Copiar link del juego</button><button class="s" data-a="x">Cerrar</button></div>`;
    d.onclick = e => { const a = e.target.closest('[data-a]'), k = a && a.dataset.a; if (k === 'c') navigator.share(dato).catch(() => {}); else if (k === 'l') (navigator.clipboard ? navigator.clipboard.writeText(LINK) : Promise.reject()).then(() => { a.textContent = 'Link copiado' }, () => { a.textContent = LINK }); else if (k === 'x' || e.target === d) { d.remove(); setTimeout(() => URL.revokeObjectURL(u), 1000) } };
  }
  const oculta = it => !!it.x;
  return { abrir, vale, imagen };
})();
