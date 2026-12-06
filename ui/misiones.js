// ui/misiones.js — diario de misiones: capítulos de la historia a la izquierda, detalle con objetivo, progreso y premios a la derecha.
// Se abre tocando el seguidor de misiones, desde el menú o con la tecla J.
const MISIONES = (() => {
  let sel = null;
  const I = (f, c) => typeof FORJA !== 'undefined' ? FORJA.ico(f, c) : '';
  const nf = n => Math.round(n).toLocaleString('es');
  const QI = { kill: 'espada', craft: 'yunque', adv: 'estrella' };
  function objetivo(q, i) {
    const cur = i === S.q, hecha = i < S.q || cur && S.qn >= q.n;
    if (q.k === 'kill') { const n = hecha ? q.n : cur ? Math.min(S.qn, q.n) : 0; return { t: `Derrota ${q.n > 1 ? q.n + ' ' : 'a '}${MOBS[q.m] ? MOBS[q.m].n : q.m}`, n, of: q.n, hecha } }
    if (q.k === 'craft') return { t: 'Forja o refina una pieza con éxito', n: hecha ? 1 : 0, of: 1, hecha };
    if (q.k === 'adv') return { t: 'Llega a nivel 10 y elige tu rama con el Maestro Oren', n: hecha || ADV[S.cls] ? 10 : Math.min(10, S.L), of: 10, hecha: hecha || !!ADV[S.cls] };
    return { t: q.d, n: hecha ? 1 : 0, of: 1, hecha };
  }
  function abrir() {
    if (!S) return; const cur = S.q, N = QUESTS.length; if (sel == null || sel >= N) sel = Math.min(cur, N - 1);
    const dd = typeof diaria === 'function' ? diaria() : null;
    const lista = QUESTS.map((q, i) => { const e = i < cur ? 'hecha' : i === cur ? 'actual' : 'bloq';
      return `<button class="ms-li ${e}${i === sel ? ' on' : ''}" data-a="q" data-i="${i}"><i>${i < cur ? '✔' : i + 1}</i><span><b>${i > cur ? 'Capítulo oculto' : esc(q.t)}</b><small>${e === 'hecha' ? 'Completada' : e === 'actual' ? 'En curso' : 'Completa la anterior'}</small></span></button>` }).join('');
    const pct = Math.round(Math.min(cur, N) / N * 100);
    let det;
    if (cur >= N && sel >= N) det = '';
    const q = QUESTS[sel];
    if (sel > cur) det = `<div class="ms-oculta">${I('sello', '#8fa3c8')}<b>Capítulo ${sel + 1}</b><p>Termina «${esc(QUESTS[cur] ? QUESTS[cur].t : '')}» para descubrir esta misión.</p></div>`;
    else { const o = objetivo(q, sel), act = sel === cur;
      det = `<div class="ms-cap">Capítulo ${sel + 1} · Historia de Lumen</div><h2 class="ms-tt">${esc(q.t)}</h2>
        <p class="ms-d">${esc(q.d)}</p>
        <div class="ms-h">Objetivo</div>
        <div class="ms-obj${o.hecha ? ' ok' : ''}"><span class="ms-oi">${I(QI[q.k] || 'pergamino', o.hecha ? '#7dff9a' : '#ffd77a')}</span><div><b>${esc(o.t)}</b><i class="ms-bar"><b style="width:${Math.round(o.n / o.of * 100)}%"></b></i></div><em>${o.hecha ? '✔' : o.n + '/' + o.of}</em></div>
        ${act && o.hecha ? '<p class="ms-vuelve">¡Objetivo cumplido! Vuelve con Ilsa en Lumen para cobrar.</p>' : ''}
        <div class="ms-h">Recompensas</div>
        <div class="ms-prem"><div>${I('estrella', '#9fe6ff')}<b>${nf(q.xp * (typeof RATE !== 'undefined' ? RATE : 1))}</b><small>EXP</small></div><div>${I('moneda', '#ffd34a')}<b>${nf(q.g)}</b><small>Zeny</small></div>${q.pot ? `<div>${I('pocion', '#ff6a6a')}<b>×${q.pot}</b><small>Pociones</small></div>` : ''}</div>
        ${act ? `<button class="fj-btn big ms-go${G.qauto ? ' on' : ''}" data-a="auto">${G.qauto ? 'Caminando… (detener)' : 'Auto misión ➜'}</button>` : sel < cur ? '<p class="ms-hecha">Misión completada ✔</p>' : ''}`;
    }
    const diar = dd ? `<div class="ms-dia${dd.done ? ' ok' : dd.n >= dd.need ? ' lista' : ''}"><div class="ms-h">Caza diaria</div><b>${esc(MOBS[dd.m] ? MOBS[dd.m].n : dd.m)}</b>
      <i class="ms-bar"><b style="width:${Math.round(Math.min(1, dd.n / dd.need) * 100)}%"></b></i><small>${dd.done ? 'Cobrada ✔' : Math.min(dd.n, dd.need) + '/' + dd.need + (dd.n >= dd.need ? ' · cóbrala en Eventos' : '')}</small></div>` : '';
    win('Misiones', `<div class="ms"><div class="ms-izq"><div class="ms-prog"><div class="ms-anillo" style="--p:${pct}%"><b>${Math.min(cur, N)}/${N}</b></div><div><b>Historia</b><small>${pct}% completada</small></div></div>
      <div class="ms-lista">${lista}</div>${diar}</div><div class="ms-der">${det}</div></div>`,
      ev => { if (ev.type !== 'click') return; const b = ev.target.closest('[data-a]'); if (!b) return;
        if (b.dataset.a === 'q') { sel = +b.dataset.i; abrir() } else if (b.dataset.a === 'auto') { setQAuto(!G.qauto); $i('win').hidden = true } });
    $i('win').classList.add('fw', 'ms-win');
  }
  // el seguidor de misiones abre el diario al tocar su título
  const q0 = $i('quest'); if (q0) q0.addEventListener('click', e => { if (e.target.closest('.qh')) abrir() });
  addEventListener('keydown', e => { if (!G.started || e.target.tagName === 'INPUT' || e.key.toLowerCase() !== 'j') return; if (!$i('win').hidden && $i('win').classList.contains('ms-win')) $i('win').hidden = true; else abrir() });
  const _win = win; win = function () { $i('win').classList.remove('ms-win'); return _win.apply(this, arguments) };
  return { abrir };
})();
function misiones() { MISIONES.abrir() }
