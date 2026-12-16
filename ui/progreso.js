// ui/progreso.js — Progresión al estilo Ragnarok, hecha para Elarion:
//  · Atributos FUE/AGI/VIT/INT/DES/SUE que subes tú con los puntos que da cada nivel (subir cuesta más mientras más alto).
//  · Árbol de habilidades por clase con puntos de habilidad, 3 caminos (Ofensiva, Táctica, Maestría) y requisitos.
//  · Barra de 6 casillas que armas tú (arrastrar o tocar «Asignar»).
//  · Mapa completo de la zona (al tocar el minimapa o M) y mapa del mundo pintado, sólo con nombres.
const PROG = (() => {
  // ---------------- atributos ----------------
  const AT = [
    { k: 'fue', n: 'FUE', l: 'Fuerza', c: '#ff8a5a', d: 'Daño de las clases cuerpo a cuerpo.' },
    { k: 'agi', n: 'AGI', l: 'Agilidad', c: '#7fe0a0', d: 'Velocidad de ataque y esquiva.' },
    { k: 'vit', n: 'VIT', l: 'Vitalidad', c: '#ff6a7a', d: 'Vida, defensa y regeneración.' },
    { k: 'int', n: 'INT', l: 'Inteligencia', c: '#8ab8ff', d: 'Daño mágico y maná.' },
    { k: 'des', n: 'DES', l: 'Destreza', c: '#ffd77a', d: 'Daño de arqueros y precisión.' },
    { k: 'sue', n: 'SUE', l: 'Suerte', c: '#d89aff', d: 'Golpes críticos y algo de esquiva.' }];
  const MAXS = 99;
  const ptsNivel = lv => Math.floor(lv / 5) + 3;                    // como en Ragnarok: más puntos mientras más alto el nivel
  const costo = x => Math.floor((x - 1) / 10) + 2;                  // y subir un atributo alto cuesta más
  const ptsTotal = L => { let t = 12; for (let lv = 1; lv < L; lv++) t += ptsNivel(lv); return t };
  const RECO = { guardian: { vit: 4, fue: 4, agi: 1.5, des: 1 }, arcanista: { int: 6, des: 3, vit: 1.2 }, rastreador: { des: 5.5, agi: 3.5, sue: 1 },
    clerigo: { int: 5, vit: 3.5, des: 1.5 }, luchador: { fue: 4.5, agi: 3.5, vit: 2 } };
  const baseCls = () => ADV[S.cls] ? ADV[S.cls].base : CL[S.cls] ? S.cls : 'guardian';
  function base0() { const st = (CL[baseCls()] || {}).st || {}; return { fue: st.FUE || 5, agi: st.AGI || 5, vit: st.VIT || 5, int: st.INT || 5, des: st.DES || 5, sue: 3 } }
  function ini() {
    if (!S) return; if (!S.st) S.st = { fue: 0, agi: 0, vit: 0, int: 0, des: 0, sue: 0 };
    if (!S.hab) migrar(); if (!S.barra) S.barra = [];
  }
  const val = k => base0()[k] + (S.st[k] || 0);
  function gastado() { const b = base0(); let g = 0; for (const a of AT) for (let x = b[a.k]; x < b[a.k] + (S.st[a.k] || 0); x++) g += costo(x); return g }
  const libres = () => ptsTotal(S.L) - gastado();
  function subir(k, n) { ini(); let ok = 0; for (let i = 0; i < n; i++) { const x = val(k); if (x >= MAXS || costo(x) > libres()) break; S.st[k]++; ok++ } return ok }
  function recomendado() {
    ini(); const w = RECO[baseCls()] || RECO.guardian; let guard = 999;
    while (guard-- > 0) { let best = null, bv = 1e9; for (const k in w) { const x = val(k); if (x >= MAXS || costo(x) > libres()) continue; const v = x / w[k]; if (v < bv) { bv = v; best = k } } if (!best) break; S.st[best]++ }
  }
  // Bonos de atributos y pasivas aprendidas. stats() los aplica.
  function bono() {
    const b = { atkP: 0, hpP: 0, spP: 0, def: 0, defP: 0, crit: 0, aspd: 1, flee: 0, atk: 0, range: 0, cura: 0, regen: 0, spReg: 0 };
    if (!S || !S.cls) return b; ini();
    const v = {}; for (const a of AT) v[a.k] = val(a.k);
    const j = jobOf(S.cls), sty = styleOf(S.cls), mag = j.m === 'matk', arco = sty === 'arco';
    const main = mag ? v.int : arco ? v.des : j.m === 'both' ? (v.fue + v.int) / 2 : v.fue;
    b.atkP = (main - 1) * .007 + (v.des - 1) * .0015; b.hpP = (v.vit - 1) * .008; b.spP = (v.int - 1) * .01; b.def = (v.vit - 1) * .5 + (v.agi - 1) * .1;
    b.crit = (v.sue - 1) * .003; b.aspd = 1 / (1 + (v.agi - 1) * .006 + (v.des - 1) * .0015); b.flee = (v.agi - 1) * .0025 + (v.sue - 1) * .001;
    b.regen = (v.vit - 1) * .01; b.spReg = (v.int - 1) * .01;
    for (const id in S.hab) { const n = S.hab[id], s = skill(id); if (n && s && s.t === 'pasiva') pasiva(s.fx || '', n, b) }
    b.flee = Math.min(.35, b.flee); return b;
  }
  // Lee el texto de la pasiva («+3 % de vida máxima por nivel», «+2 % de esquiva y crítico por nivel»…) y lo vuelve números.
  function pasiva(fx, n, b) {
    const i = fx.indexOf(' por nivel'), f = fx.toLowerCase(); let num = null;
    // pasivas con regla propia: se traducen a un bono parejo que sí se siente
    if (/robo de vida/.test(f)) { b.regen += .25 * n; b.atkP += .01 * n; return } if (/cada golpe da/.test(f)) { b.aspd *= 1 - .02 * n; return } if (/runa que estalla/.test(f)) { b.spReg += .12 * n; return }
    if (/control duran/.test(f)) { b.ctrl = (b.ctrl || 0) + .05 * n; return } if (/cada crítico reduce/.test(f)) { b.aspd *= 1 - .015 * n; b.crit += .005 * n; return } if (/tus bestias/.test(f)) { b.atkP += .015 * n; return }
    if (/ki/.test(f) && /máximo|extra/.test(f)) { b.spP += .03 * n; b.spReg += .05 * n; return } if (/cada esquiva te da/.test(f)) { b.atkP += .012 * n; b.flee += .004 * n; return }
    if (i < 0) return;
    for (let p of fx.slice(0, i).split(/ y /)) {
      p = p.trim(); const mm = p.match(/^\+(\d+(?:,\d+)?)\s*(%?)/); let pc = true;
      if (mm) { num = parseFloat(mm[1].replace(',', '.')); pc = mm[2] === '%' } else if (/\d/.test(p) || num == null) continue;
      const q = num * n, t = p.toLowerCase();
      if (/maná/.test(t)) b.spReg += q / 100; else if (/regenera/.test(t)) b.regen += q / 100; else if (/matq/.test(t)) b.atkP += q / 100;
      else if (/atq/.test(t)) { if (pc) b.atkP += q / 100; else b.atk += q } else if (/vida/.test(t)) b.hpP += q / 100; else if (/crítico/.test(t)) b.crit += q / 100;
      else if (/esquiva/.test(t)) b.flee += q / 100; else if (/alcance/.test(t)) b.range += q * .25; else if (/bloqueo|def/.test(t)) b.defP += q / 100;
      else if (/curación/.test(t)) b.cura += q / 100; else if (/daño/.test(t)) b.atkP += q / 250; else if (/precisión/.test(t)) b.atkP += q / 400;
    }
  }

  // ---------------- habilidades ----------------
  const CAM = { of: ['Ofensiva', ['golpe', 'proj', 'area', 'remate', 'zona', 'carga']], ta: ['Táctica', ['buff', 'aura', 'control', 'debuff', 'cura', 'invoca']], ma: ['Maestría', ['pasiva', 'mov']] };
  const camino = t => Object.keys(CAM).find(c => CAM[c][1].includes(t)) || 'ta';
  // nivel de personaje para aprender (los niveles de las clases están comprimidos: el mundo llega hoy a nivel 50)
  const reqNivel = (s, j) => j.tier === 0 ? 1 + Math.floor((s.lv - 1) * .5) : j.tier === 1 ? 1 + Math.floor((s.lv - j.lv[0]) * .5) : j.tier === 2 ? 10 + Math.floor((s.lv - 50) * .5) : 35 + Math.floor((s.lv - 100) * .5);
  let IDX = null;
  function cols(jid) {
    const j = JOBS[jid], c = { of: [], ta: [], ma: [] };
    j.sk.forEach((s, i) => { const k = camino(s.t), r = calcHab(s, j); c[k].push({ id: jid + ':' + i, s, i, j, jid, c: k, r, req: reqNivel(s, j), mx: r.mx, prev: c[k].length ? c[k][c[k].length - 1].id : null }) });
    return c;
  }
  function idx() { if (IDX) return IDX; IDX = {}; for (const jid in JOBS) { const c = cols(jid); for (const k in c) for (const n of c[k]) IDX[n.id] = n } return IDX }
  const nodo = id => idx()[id];
  const skill = id => (nodo(id) || {}).s;
  const lvH = id => (S.hab && S.hab[id]) || 0;
  const usados = () => Object.values(S.hab).reduce((a, b) => a + b, 0);
  const ptsHab = () => S.L + 2 - usados();
  const reqPrev = n => Math.min(3, nodo(n.prev).mx);
  function cadena() { const b = baseCls(), a = ADV[S.cls] ? S.cls : null, c = ['aprendiz', b]; if (a) { c.push(a); if (JOBS[a + '_d']) c.push(a + '_d') } return c }
  function estado(n) {
    if (!cadena().includes(n.jid)) return 'clase';
    if (n.j.tier === 3 && S.L < 35) return 'clase';
    if (lvH(n.id) >= n.mx) return 'max';
    if (S.L < n.req) return 'nivel';
    if (n.prev && lvH(n.prev) < reqPrev(n)) return 'req';
    if (ptsHab() <= 0) return 'pts';
    return 'ok';
  }
  // Partidas guardadas antes de este sistema: lo que ya tenían en la barra queda aprendido a nivel 1.
  function migrar() {
    S.hab = {}; S.barra = []; const vistos = [];
    for (const jid of [S.cls, ADV[S.cls] && ADV[S.cls].base]) { const j = JOBS[jid]; if (!j) continue; j.sk.forEach((s, i) => { if (s.t !== 'pasiva' && vistos.length < 6) vistos.push(jid + ':' + i) }) }
    for (const id of vistos) { const n = nodo(id); if (n && S.L >= n.req && ptsHab() > 0) { S.hab[id] = 1; S.barra.push(id) } }
  }
  const activa = n => n && n.s.t !== 'pasiva';
  function aprender(id) {
    const n = nodo(id); if (estado(n) !== 'ok') return false; S.hab[id] = lvH(id) + 1;
    if (S.hab[id] === 1 && activa(n) && !S.barra.includes(id)) { for (let i = 0; i < 6; i++) if (!S.barra[i]) { S.barra[i] = id; break } }
    return true;
  }
  function nivelPct(r, L) { if (!r.pct) return 0; return Math.round(r.pct1 + (r.pct - r.pct1) * (L - 1) / Math.max(1, r.mx - 1)) }
  const spDe = (r, L) => Math.max(1, Math.round(r.sp * (.6 + .4 * L / r.mx)));
  // Lo que usa la barra del juego (juego.js → skillList): 6 casillas, null = vacía.
  function barra() {
    ini(); const ch = cadena(), out = [];
    for (let i = 0; i < 6; i++) {
      const id = S.barra[i], n = id && nodo(id), L = n ? lvH(id) : 0;
      if (!n || !L || !ch.includes(n.jid) || !activa(n)) { out.push(null); continue }
      const r = Object.assign({}, n.r); const p = nivelPct(n.r, L); r.pct = r.pct1 = p; r.sp = spDe(n.r, L);
      out.push({ id, s: n.s, job: n.j, r, un: 0, lvS: L });
    }
    return out;
  }
  function subioNivel(antes) {
    let pa = 0; for (let lv = antes; lv < S.L; lv++) pa += ptsNivel(lv); const ph = S.L - antes;
    log(`+${pa} puntos de atributo y +${ph} de habilidad. Súbelos en Atributos (C) y Habilidades (K).`, 'sys');
    for (const id in idx()) { const n = idx()[id]; if (cadena().includes(n.jid) && n.req > antes && n.req <= S.L) log('Ya puedes aprender: ' + n.s.n, 'sys') }
    avisos();
  }
  const pend = () => { if (!S || !S.cls) return {}; ini(); return { a: libres() > 0, h: ptsHab() > 0 } };
  function avisos() {
    const { a, h } = pend();
    document.querySelectorAll('#menu .dot').forEach(d => { if (d.dataset.d === 'hab') d.hidden = !h; if (d.dataset.d === 'menu') d.hidden = !a });
  }

  // ---------------- panel ----------------
  const st = { tab: 'attr', job: null, sel: null, asig: null };
  let P = null, mapT = 0, mundoCv = null;
  function panel() {
    if (P) return P; P = document.createElement('div'); P.id = 'prog'; P.hidden = true;
    P.innerHTML = `<div class="pg-box"><header class="pg-top"><nav class="pg-tabs">
      <button data-t="attr">Atributos <small>C</small></button><button data-t="hab">Habilidades <small>K</small></button>
      <button data-t="zona">Mapa <small>M</small></button><button data-t="mundo">Mundo</button></nav><button class="pg-x" title="Cerrar (Esc)">✕</button></header><div class="pg-body"></div></div>`;
    document.body.appendChild(P);
    P.addEventListener('pointerdown', e => { if (e.target === P) cerrar() });
    P.querySelector('.pg-x').onclick = cerrar;
    P.querySelector('.pg-tabs').onclick = e => { const b = e.target.closest('[data-t]'); if (b) abrir(b.dataset.t) };
    return P;
  }
  addEventListener('keydown', e => {
    if (typeof G === 'undefined' || !G.started || e.target.tagName === 'INPUT') return; const k = e.key.toLowerCase();
    if (k === 'escape' && P && !P.hidden) { cerrar(); e.stopImmediatePropagation(); return }
    if (k === 'c') toggle('attr'); else if (k === 'k') toggle('hab'); else if (k === 'm') { e.stopImmediatePropagation(); e.shiftKey ? toggle('mundo') : toggle('zona') }
  }, true);
  function toggle(t) { if (P && !P.hidden && st.tab === t) cerrar(); else abrir(t) }
  let tel = false;
  function cerrar() { if (!P) return; P.hidden = true; delete document.body.dataset.prog; if (tel) { tel = false; HEROE.cerrar() } clearInterval(mapT); st.asig = null; refrescar() }
  function abrir(t) {
    if (!S) return; ini(); panel(); st.tab = t || st.tab; P.hidden = false; $i('win').hidden = true; clearInterval(mapT);
    P.querySelectorAll('.pg-tabs button').forEach(b => b.classList.toggle('on', b.dataset.t === st.tab)); P.dataset.t = st.tab; document.body.dataset.prog = st.tab; try { tel = HEROE.telon() || tel } catch (e) { console.warn('telón', e) }
    ({ attr: vAttr, hab: vHab, zona: vZona, mundo: vMundo })[st.tab]();
  }
  function refrescar() {
    if (!S) return; const m = stats(); if (G.me) { G.me.hp = Math.min(G.me.hp, m.hp); G.me.sp = Math.min(G.me.sp, m.sp) }
    if (typeof hotbar === 'function' && G.me) hotbar(); avisos(); save();
  }
  const body = () => P.querySelector('.pg-body');
  const nf = n => Math.round(n).toLocaleString('es');

  // ----- Atributos -----
  const EMB = { fue: 'guantelete', agi: 'bota', vit: 'escudo', int: 'libro', des: 'flecha', sue: 'gema' };
  function vAttr() {
    const L = libres(), K = AT.map(a => a.k); if (!EMB[st.at]) st.at = { INT: 'int', DES: 'des' }[principal()] || 'fue';
    const a = AT.find(q => q.k === st.at), x = val(a.k), c = costo(x), tope = x >= MAXS, puede = !tope && c <= L, m = stats();
    // lo que cambiaría con un punto más: se calcula con el mismo stats() del juego
    S.st[a.k] = (S.st[a.k] || 0) + 1; const m2 = tope ? m : stats(); S.st[a.k]--;
    const cx = 98, cy = 98, R0 = 46, mx = Math.max(12, ...K.map(val)), pt = (i, r) => { const g = -Math.PI / 2 + i * Math.PI / 3; return [cx + Math.cos(g) * r, cy + Math.sin(g) * r] };
    const poli = f => K.map((k, i) => pt(i, f(k, i)).map(n => n.toFixed(1)).join(',')).join(' '), radio = v => 8 + (R0 - 8) * Math.sqrt(v / mx);
    const V = [['Ataque', 'atk', nf], ['Defensa', 'def', nf], ['Vida', 'hp', nf], ['Maná', 'sp', nf], ['Crítico', 'crit', v => (v * 100).toFixed(1) + '%'], ['Golpes/s', 'aspd', v => (1 / v).toFixed(2)], ['Esquiva', 'flee', v => ((v || 0) * 100).toFixed(1) + '%'], ['Regen.', 'regen', v => Math.round((v || 0) * 100) + '%']];
    const pw = typeof FORJA !== 'undefined' && FORJA.poderHeroe ? nf(FORJA.poderHeroe()) : '';
    const sube = V.filter(([, k, f]) => f(m[k]) !== f(m2[k])).slice(0, 3).map(([n, k, f]) => `${n} ${f(m2[k])}`);
    body().innerHTML = `<div class="at"><div class="at-r"><svg viewBox="0 0 196 200"><polygon class="g f" points="${poli(() => R0)}"/><polygon class="g" points="${poli(() => R0 * .55)}"/>${puede ? `<polygon class="p" points="${poli(k => radio(val(k) + (k === a.k ? Math.max(1, mx * .12) : 0)))}"/>` : ''}<polygon class="v" points="${poli(k => radio(val(k)))}"/></svg>
      ${AT.map((q, i) => { const [px, py] = pt(i, 74); return `<button class="at-n${q.k === a.k ? ' on' : ''}" data-at="${q.k}" style="left:${px.toFixed(0)}px;top:${(py + 4).toFixed(0)}px" aria-label="${q.l}: ${val(q.k)}"><img src="ui/ico/${EMB[q.k]}.png" alt=""><b>${val(q.k)}</b></button>` }).join('')}</div>
      <div class="at-d"><h3>${a.l}${principal().includes(a.n) ? '<em>tu principal</em>' : ''}</h3><p>${a.d}</p>
        <div class="at-c">${x}${tope ? '' : `<i>→ ${x + 1}</i>`}<small>${tope ? 'Al máximo' : c + (c > 1 ? ' puntos' : ' punto')}</small></div>
        <p style="margin:4px 0 0;color:#127a4a;font-weight:600">${sube.join(' · ')}</p>
        <div class="at-b"><button data-k="${a.k}" data-n="1" class="${puede ? '' : 'dis'}">+1</button><button data-k="${a.k}" data-n="5" class="${puede ? '' : 'dis'}">+5</button></div></div>
      <div class="at-t">${V.map(([n, k, f]) => `<div class="${f(m[k]) !== f(m2[k]) ? 's' : ''}"><span>${n}</span><b>${f(m[k])}</b></div>`).join('')}<div><span>Poder</span><b>${pw}</b></div></div>
      <div class="at-f"><button data-a="reco" class="${L ? '' : 'dis'}">Repartir por mí (${L} ${L === 1 ? 'punto' : 'puntos'})</button><button data-a="reset" class="no">Empezar de cero</button></div></div>`;
    body().onclick = e => { const t = e.target.closest('button'); if (!t) return;
      if (t.dataset.at) { st.at = t.dataset.at; vAttr() }
      else if (t.dataset.k) { if (subir(t.dataset.k, +t.dataset.n)) { refrescar(); vAttr() } else toast(tope ? 'Ya está al máximo' : 'Te faltan puntos: sube de nivel') }
      else if (t.dataset.a === 'reco') { recomendado(); refrescar(); vAttr() }
      else if (t.dataset.a === 'reset') { if (!t.dataset.ok) { t.dataset.ok = 1; t.textContent = '¿Seguro? Toca otra vez'; return } for (const k in S.st) S.st[k] = 0; refrescar(); vAttr() } };
  }
  function principal() { const j = jobOf(S.cls); return j.m === 'matk' ? 'INT' : styleOf(S.cls) === 'arco' ? 'DES' : j.m === 'both' ? 'FUE e INT' : 'FUE' }

  // ----- Habilidades -----
  const ELC = e => (({ neutro: '#9fb4d8' })[e] || ELEM_C[e] || '#c9c4b8');
  function icono(n, sz) { const c = ELC(n.r.e); return `<i class="pg-ic" style="--ec:${c};width:${sz}px;height:${sz}px;background:${skBg(c)}">${svgI(n.s.t, 2.1, c, n.s.n)}</i>` }
  function tabsJobs() {
    const ch = cadena(), out = ch.map(j => ({ j, prev: false }));
    if (!ADV[S.cls]) for (const [k, a] of Object.entries(ADV)) if (a.base === baseCls() && JOBS[k]) out.push({ j: k, prev: true });
    return out;
  }
  function vHab() {
    const tabs = tabsJobs(); if (!st.job || !tabs.some(t => t.j === st.job)) st.job = tabs[Math.min(1, tabs.length - 1)].j;
    const J = JOBS[st.job], cc = cols(st.job), pv = !cadena().includes(st.job);
    if (!st.sel || !nodo(st.sel) || nodo(st.sel).jid !== st.job) st.sel = (cc.of[0] || cc.ta[0] || cc.ma[0]).id;
    const nodoH = n => { const L = lvH(n.id), e = estado(n), lk = !L && (e === 'clase' || e === 'nivel' || e === 'req');
      const why = e === 'nivel' ? 'Nv ' + n.req : e === 'req' ? 'Req. ' + nodo(n.prev).s.n + ' ' + reqPrev(n) : '';
      return `<button class="pg-n${L ? ' on' : ''}${lk ? ' lk' : ''}${e === 'ok' ? ' ok' : ''}${st.sel === n.id ? ' sel' : ''}${n.prev ? ' hp' : ''}" data-id="${n.id}" draggable="${L && activa(n) ? 'true' : 'false'}">
        ${icono(n, 52)}<span class="pg-nl">${L}/${n.mx}</span>${e === 'ok' ? '<b class="pg-up">+</b>' : ''}<span class="pg-nn">${esc(n.s.n)}</span>${why ? `<small>${esc(why)}</small>` : ''}</button>` };
    const tree = Object.keys(CAM).map(k => `<div class="pg-cam"><h4>${CAM[k][0]}</h4>${cc[k].map(nodoH).join('') || '<p class="pg-vac">—</p>'}</div>`).join('');
    body().innerHTML = `<div class="pg-hab"><div class="pg-jt">${tabs.map(t => `<button data-j="${t.j}" class="${t.j === st.job ? 'on' : ''}${t.prev ? ' pv' : ''}">${esc(JOBS[t.j].n)}${t.prev ? ' <small>rama</small>' : ''}</button>`).join('')}</div>
      <div class="pg-hm"><section class="pg-tree"><p class="pg-jd">${esc(J.d)}${pv ? ' <em>Vista previa: elige esta rama con el Maestro Oren a nivel 10.</em>' : J.tier === 3 && S.L < 35 ? ' <em>Despiertas a nivel 35.</em>' : ''}</p><div class="pg-cams">${tree}</div></section>
      <aside class="pg-det">${detalle(nodo(st.sel))}</aside></div>
      <footer class="pg-bar"><span>Tu barra <small>arrastra una habilidad o toca «Asignar»</small></span>${[0, 1, 2, 3, 4, 5].map(i => { const id = S.barra[i], n = id && nodo(id) && lvH(id) ? nodo(id) : null;
        return `<div class="pg-slot${st.asig ? ' asig' : ''}${st.qs === i && n ? ' sel' : ''}" data-s="${i}"><b>${i + 1}</b>${n ? icono(n, 44) + `<button class="pg-q" data-q="${i}" title="Quitar">✕</button>` : ''}</div>` }).join('')}
        <span class="pg-hp"><b>${ptsHab()}</b></span><button class="pg-reset" data-a="hreset">Reiniciar</button></footer></div>`;
    const B = body();
    B.onclick = e => { const t = e.target.closest('button,[data-s]'); if (!t) return;
      if (t.dataset.j) { st.job = t.dataset.j; st.sel = null; return vHab() }
      if (t.dataset.q != null) { S.barra[+t.dataset.q] = null; st.qs = null; refrescar(); return vHab() }
      if (t.dataset.s != null) { if (st.asig) { const o = S.barra.indexOf(st.asig); if (o >= 0) S.barra[o] = null; S.barra[+t.dataset.s] = st.asig; st.asig = null; refrescar() } else { const i = +t.dataset.s, id = S.barra[i]; st.qs = st.qs === i ? null : i; if (id && nodo(id)) { st.sel = id; st.job = nodo(id).jid } } return vHab() }
      if (t.dataset.id) { if (st.sel === t.dataset.id && estado(nodo(t.dataset.id)) === 'ok') { aprender(t.dataset.id); refrescar() } st.sel = t.dataset.id; return vHab() }
      if (t.dataset.a === 'learn') { aprender(st.sel); refrescar(); return vHab() }
      if (t.dataset.a === 'asig') { st.asig = st.asig === st.sel ? null : st.sel; return vHab() }
      if (t.dataset.a === 'hreset') { if (!t.dataset.ok) { t.dataset.ok = 1; t.textContent = '¿Borrar todo?'; return } S.hab = {}; S.barra = []; refrescar(); return vHab() } };
    B.ondragstart = e => { const t = e.target.closest('[data-id]'); if (t) e.dataTransfer.setData('text/plain', t.dataset.id) };
    B.ondragover = e => { if (e.target.closest('[data-s]')) e.preventDefault() };
    B.ondrop = e => { const s = e.target.closest('[data-s]'), id = e.dataTransfer.getData('text/plain'); if (!s || !nodo(id)) return; e.preventDefault();
      const o = S.barra.indexOf(id); if (o >= 0) S.barra[o] = null; S.barra[+s.dataset.s] = id; refrescar(); vHab() };
  }
  function detalle(n) {
    const L = lvH(n.id), e = estado(n), r = n.r, cur = Object.assign({}, r, { pct: nivelPct(r, Math.max(1, L)) }), nx = Object.assign({}, r, { pct: nivelPct(r, Math.min(n.mx, L + 1)) });
    const pips = Array.from({ length: n.mx }, (_, i) => `<i class="${i < L ? 'on' : ''}"></i>`).join('');
    const motivo = { clase: 'Esta habilidad es de otra clase o de un despertar que aún no tienes.', nivel: 'Se aprende a nivel ' + n.req + '.', req: 'Primero sube ' + (n.prev && nodo(n.prev).s.n) + ' a nivel ' + (n.prev && reqPrev(n)) + '.', pts: 'No te quedan puntos de habilidad: sube de nivel.', max: 'Nivel máximo.' }[e];
    return `<div class="pg-dh">${icono(n, 64)}<div><b>${esc(n.s.n)}</b><small>${esc(TIPO_N[n.s.t] || n.s.t)}${r.e && r.e !== 'neutro' ? ' · ' + esc(ELEM_N[r.e]) : ''} · ${CAM[n.c][0]} · Nivel ${n.req}</small></div></div>
      <div class="pg-pips">${pips}<span>${L}/${n.mx}</span></div>
      ${n.s.d ? `<p class="pg-dd">${esc(n.s.d)}</p>` : ''}
      <div class="pg-ef"><span>${L ? 'Ahora' : 'Nivel 1'}</span><p>${esc(textoHab(L ? cur : nx) || n.s.fx || '—')}</p></div>
      ${L && L < n.mx ? `<div class="pg-ef nx"><span>Nivel ${L + 1}</span><p>${esc(textoHab(nx) || n.s.fx || '—')}</p></div>` : ''}
      <div class="pg-ms">${n.s.t === 'pasiva' ? '<span>Pasiva: siempre activa</span>' : `<span>${spDe(r, Math.max(1, L))} SP</span><span>Recarga ${r.cd || 1} s</span>${r.cast ? `<span>Lanzamiento ${r.cast} s</span>` : ''}`}</div>
      ${motivo && e !== 'ok' ? `<p class="pg-mot">${esc(motivo)}</p>` : ''}
      <div class="pg-db"><button data-a="learn" class="${e === 'ok' ? '' : 'dis'}">${L ? 'Subir nivel' : 'Aprender'} <small>1 punto</small></button>
      ${L && activa(n) ? `<button data-a="asig" class="sec${st.asig === n.id ? ' on' : ''}">${st.asig === n.id ? 'Elige una casilla…' : 'Poner en la barra'}</button>` : ''}</div>`;
  }

  // ----- Mapa de la zona -----
  function vZona() {
    const W = G.W, mp = W.mp;
    body().innerHTML = `<div class="pg-zona"><div class="pg-zh"><b>${esc(mp.n)}</b><small>${mp.lv ? 'Nivel ' + esc(mp.lv) : mp.tipo === 'ciudad' ? 'Ciudad' : ''} · toca el mapa para caminar hasta allí</small>
      <button data-t="mundo" class="pg-lk">Ver el mundo ›</button></div><div class="pg-zc"><canvas width="760" height="760"></canvas></div></div>`;
    const cv = body().querySelector('canvas');
    const pinta = () => { if (P.hidden || st.tab !== 'zona') return clearInterval(mapT); dibZona(cv) }; pinta(); mapT = setInterval(pinta, 250);
    cv.onclick = e => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W.W - W.W / 2, z = (e.clientY - r.top) / r.height * W.Hh - W.Hh / 2;
      goTo({ map: G.map, x, z }); log('Caminando…', 'sys'); cerrar() };
    body().querySelector('.pg-lk').onclick = () => abrir('mundo');
  }
  function dibZona(cv) {
    const W = G.W, mp = W.mp, g = cv.getContext('2d'), N = cv.width, k = N / W.W, kz = N / W.Hh, me = G.me;
    const P2 = (x, z) => [(x + W.W / 2) * k, (z + W.Hh / 2) * kz];
    g.imageSmoothingEnabled = true; g.filter = 'brightness(1.45) saturate(1.2)'; g.drawImage(W.mm, 0, 0, N, N); g.filter = 'none';
    const vg = g.createRadialGradient(N / 2, N / 2, N * .35, N / 2, N / 2, N * .72); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.4)'); g.fillStyle = vg; g.fillRect(0, 0, N, N);
    // la letra crece si el mapa se ve chico (celular) y un nombre que pisaría a otro no se escribe
    const z = Math.max(1, 12 * N / (cv.clientWidth || N) / 14), puestos = [];
    const txt = (t, x, y, c, f) => { f = (f || '700 15px Asap,sans-serif').replace(/(\d+)px/, (_, n) => Math.round(n * z) + 'px'); g.font = f; const m = g.measureText(t).width / 2 + 4, al = parseInt(f.slice(4)) + 2; x = Math.max(m + 4, Math.min(N - m - 4, x)); y = Math.max(al, Math.min(N - 6, y)); if (puestos.some(q => Math.abs(q[0] - x) < q[2] + m && Math.abs(q[1] - y) < (q[3] + al) / 2)) return; puestos.push([x, y, m, al]);
      g.font = f || '700 15px Asap,sans-serif'; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = 'rgba(8,10,16,.85)'; g.strokeText(t, x, y); g.fillStyle = c; g.fillText(t, x, y) };
    for (const p of mp.portales) { const [x, y] = P2(p.x, p.z); g.save(); g.shadowColor = '#7fd8ff'; g.shadowBlur = 16; g.fillStyle = '#7fd8ff'; g.beginPath(); g.arc(x, y, 9, 0, TAU); g.fill(); g.restore();
      g.lineWidth = 2.5; g.strokeStyle = '#fff'; g.stroke(); const lx = Math.max(70, Math.min(N - 70, x)), ly = y < 40 ? y + 28 : y - 16; txt('→ ' + p.n, lx, ly, '#bff0ff', '800 15px Asap,sans-serif') }
    { const [x, y] = P2(me.x, me.z); txt('Tú', x, y + 13 + 15 * z, '#c8ffd8', '800 13px Asap,sans-serif') }
    // monstruos (puntos) y jefes (con nombre)
    for (const e of G.mobs) { if (e.dead) continue; const [x, y] = P2(e.x, e.z), boss = e.d.boss; g.fillStyle = boss ? '#ff9a1f' : '#ff5050'; g.beginPath(); g.arc(x, y, boss ? 7 : 3.2, 0, TAU); g.fill();
      if (boss) { g.lineWidth = 2; g.strokeStyle = '#fff'; g.stroke(); txt(e.d.n, x, y - 12, '#ffcf7a') } }
    for (const e of G.ents) { if (e.kind !== 'npc') continue; const [x, y] = P2(e.x, e.z); g.fillStyle = '#ffd34a'; g.beginPath(); g.arc(x, y, 5.5, 0, TAU); g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#3a2a08'; g.stroke();
      txt(e.npc.n, x, y - 10, '#fff3c8', '700 13px Asap,sans-serif'); if (e.npc.sub && z < 1.3) txt(e.npc.sub, x, y + 18, '#ffd77a', '600 11px Asap,sans-serif') }
    const d = me.dest || (G.goal && G.goal.map === G.map ? G.goal : null); if (d) { const [x0, y0] = P2(me.x, me.z), [x, y] = P2(d.x, d.z); g.strokeStyle = 'rgba(126,224,160,.95)'; g.setLineDash([8, 6]); g.lineWidth = 3; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x, y); g.stroke(); g.setLineDash([]) }
    const [px, py] = P2(me.x, me.z); g.save(); g.translate(px, py); g.rotate(-me.face + Math.PI); g.fillStyle = '#7ee0a0'; g.strokeStyle = '#06210f'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -15); g.lineTo(11, 11); g.lineTo(0, 5); g.lineTo(-11, 11); g.closePath(); g.fill(); g.stroke(); g.restore();
  }

  // ----- Mapa del mundo: un reino pintado, sólo con nombres -----
  const MW = 960, MH2 = 1080;
  const SITIO = { fortaleza: [372, 112], forja: [606, 118], norte: [150, 290], picos: [378, 282], ceniza: [612, 292], pantano: [152, 462], bosque: [380, 452], cripta: [584, 430],
    lumen: [138, 640], pradera: [372, 628], dunas: [604, 618], gruta: [818, 600], ambar: [596, 792], templo: [688, 948] };
  const BIO = { lumen: '#86b455', pradera: '#7fae4e', bosque: '#3f7a3e', cripta: '#4b4a5c', dunas: '#dcb67a', ambar: '#d8b07a', gruta: '#8d8aa6', templo: '#2f7f86',
    pantano: '#5e6c3a', norte: '#dfe7ef', picos: '#e9eef4', fortaleza: '#c9d2dc', ceniza: '#6e4d40', forja: '#5e3a30' };
  function vMundo() {
    body().innerHTML = `<div class="pg-mundo"><div class="pg-mc"><div class="pg-mw"><div class="pg-pin"><i></i><b>Estás aquí</b></div></div></div><div class="pg-mi"><b>Reino de Elarion</b><small>Toca un lugar y tu personaje camina solo hasta allí, cruzando los portales.</small><div class="pg-ms2"></div></div></div>`;
    const wrap = body().querySelector('.pg-mw'); wrap.prepend(lienzoMundo(wrap.clientWidth / MW || 1));
    const here = SITIO[G.map] || SITIO.lumen, pin = body().querySelector('.pg-pin'); pin.style.left = here[0] / MW * 100 + '%'; pin.style.top = here[1] / MH2 * 100 + '%'; const mc = body().querySelector('.pg-mc'); mc.scrollTop = wrap.offsetHeight * here[1] / MH2 - mc.clientHeight / 2;
    const info = body().querySelector('.pg-ms2');
    wrap.onclick = e => { const r = wrap.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * MW, y = (e.clientY - r.top) / r.height * MH2;
      let best = null, bd = 95; for (const id in SITIO) { const d = Math.hypot(SITIO[id][0] - x, SITIO[id][1] - y); if (d < bd) { bd = d; best = id } }
      if (!best) return; const m = MAPAS[best];
      info.innerHTML = `<div class="pg-sel"><b>${esc(m.n)}</b><small>${m.tipo === 'ciudad' ? 'Ciudad' : m.tipo === 'mazmorra' ? 'Mazmorra · Nivel ' + esc(m.lv) : 'Campo · Nivel ' + esc(m.lv)}${G.map === best ? ' · estás aquí' : S.seen[best] ? '' : ' · sin explorar'}</small>
        ${G.map === best ? '' : `<button data-go="${best}">Caminar hasta allí</button>`}</div>`;
      const b = info.querySelector('[data-go]'); if (b) b.onclick = () => { goTo({ map: best, x: m.spawn[0], z: m.spawn[1] }); log('Caminando a ' + m.n + '…', 'sys'); cerrar() } };
  }
  // ruido suave con semilla fija (el mapa sale siempre igual)
  const hsh = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s) };
  function vn(x, y) { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = hsh(xi, yi), b = hsh(xi + 1, yi), c = hsh(xi, yi + 1), d = hsh(xi + 1, yi + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v }
  const fbm = (x, y) => vn(x, y) * .5 + vn(x * 2.03, y * 2.03) * .25 + vn(x * 4.1, y * 4.1) * .125 + vn(x * 8.3, y * 8.3) * .0625;
  const hex = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  function lienzoMundo(esc1 = 1) {
    const llave = Object.keys(S.seen || {}).join() + G.map + esc1.toFixed(2); if (mundoCv && mundoCv._k === llave) return mundoCv;
    const cv = document.createElement('canvas'); cv.width = MW; cv.height = MH2; const g = cv.getContext('2d');
    const S2 = 2, w = MW / S2, h = MH2 / S2, ids = Object.keys(SITIO).filter(id => MAPAS[id]), tierra = ids.filter(id => id !== 'templo');
    const R = id => MAPAS[id].tipo === 'campo' ? 150 : MAPAS[id].tipo === 'ciudad' ? 100 : 92;
    // 1) campo de tierra: unión suave de manchas alrededor de cada lugar, deformada con ruido
    const F = new Float32Array(w * h), CI = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const x = i * S2, y = j * S2, wx = x + (fbm(x * .006, y * .006) - .5) * 120, wy = y + (fbm(x * .006 + 9, y * .006 + 3) - .5) * 120;
      let f = 0, bi = 0, bw = 1e9;
      for (let q = 0; q < tierra.length; q++) { const id = tierra[q], [cx, cy] = SITIO[id], dx = wx - cx, dy = wy - cy, d2 = dx * dx + dy * dy, r = R(id);
        f += Math.exp(-d2 / (r * r)); const dn = d2 / (r * r); if (dn < bw) { bw = dn; bi = q } }
      const [tx, ty] = SITIO.templo; f -= Math.exp(-((x - tx) ** 2 + (y - ty) ** 2) / (90 * 90)) * .9;     // el templo queda bajo el mar
      f += (fbm(x * .02, y * .02) - .5) * .5; F[j * w + i] = f; CI[j * w + i] = bi;
    }
    const TH = .5, img = g.createImageData(w, h), D = img.data, cols = tierra.map(id => hex(BIO[id]));
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const o = j * w + i, f = F[o], x = i * S2, y = j * S2; let r, gg, b;
      if (f < TH) { // mar: más claro junto a la costa, olas suaves
        const k = Math.max(0, Math.min(1, (TH - f) / .5)), n = fbm(x * .03, y * .03);
        r = 64 - 34 * k + n * 14; gg = 150 - 60 * k + n * 18; b = 182 - 40 * k + n * 14;
        if (k < .08) { r += 40; gg += 40; b += 30 }
      } else {
        // color por región, mezclado con las vecinas en el borde
        let sr = 0, sg = 0, sb = 0, sw = 0; const wx = x + (fbm(x * .01, y * .01) - .5) * 60, wy = y + (fbm(x * .01 + 5, y * .01 + 7) - .5) * 60;
        for (let q = 0; q < tierra.length; q++) { const [cx, cy] = SITIO[tierra[q]], d2 = (wx - cx) ** 2 + (wy - cy) ** 2, ww = 1 / (d2 * d2 + 1e3); sr += cols[q][0] * ww; sg += cols[q][1] * ww; sb += cols[q][2] * ww; sw += ww }
        r = sr / sw; gg = sg / sw; b = sb / sw;
        const ix = Math.min(w - 2, i + 1), jy = Math.min(h - 2, j + 1), sh = (F[(Math.max(0, j - 1)) * w + Math.max(0, i - 1)] - F[jy * w + ix]) * 60; // luz desde el noroeste
        const n = fbm(x * .05, y * .05) - .5, t = .94 + n * .14 + sh * .06; r *= t; gg *= t; b *= t;
        if (f < TH + .06) { const k = 1 - (f - TH) / .06; r += (226 - r) * k * .7; gg += (206 - gg) * k * .7; b += (150 - b) * k * .7 }   // playa
        const id = tierra[CI[o]]; if ((id === 'ceniza' || id === 'forja') && fbm(x * .04, y * .04) > .68) { r = 230; gg = 90 + n * 60; b = 30 }   // grietas de lava
      }
      D[o * 4] = r; D[o * 4 + 1] = gg; D[o * 4 + 2] = b; D[o * 4 + 3] = 255;
    }
    const tmp = document.createElement('canvas'); tmp.width = w; tmp.height = h; tmp.getContext('2d').putImageData(img, 0, 0);
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(tmp, 0, 0, MW, MH2);
    // espuma de costa
    g.save(); g.globalAlpha = .55; g.strokeStyle = '#eaf6ff'; g.lineWidth = 1.4;
    for (let j = 1; j < h - 1; j += 1) for (let i = 1; i < w - 1; i += 1) { const o = j * w + i; if (F[o] >= TH && (F[o - 1] < TH || F[o + 1] < TH || F[o - w] < TH || F[o + w] < TH)) { g.fillStyle = 'rgba(240,250,255,.8)'; g.fillRect(i * S2 - .5, j * S2 - .5, 2, 2) } }
    g.restore();
    // olas
    const rnd2 = (() => { let s = 99; return () => (s = (s * 16807) % 2147483647) / 2147483647 })();
    g.strokeStyle = 'rgba(220,240,255,.35)'; g.lineWidth = 1.6;
    for (let n = 0; n < 160; n++) { const x = rnd2() * MW, y = rnd2() * MH2, o = Math.floor(y / S2) * w + Math.floor(x / S2); if (F[o] > TH - .12) continue; g.beginPath(); g.arc(x, y, 7, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); g.beginPath(); g.arc(x + 12, y + 2, 6, Math.PI * 1.15, Math.PI * 1.85); g.stroke() }
    // caminos entre lugares conectados por portales
    const hechos = new Set(); g.lineCap = 'round';
    for (const id of ids) for (const p of MAPAS[id].portales) { const k = [id, p.a].sort().join(); if (hechos.has(k) || !SITIO[p.a]) continue; hechos.add(k);
      const [x1, y1] = SITIO[id], [x2, y2] = SITIO[p.a], mx = (x1 + x2) / 2 + (y2 - y1) * .12, my = (y1 + y2) / 2 - (x2 - x1) * .12;
      g.setLineDash([]); g.strokeStyle = 'rgba(60,40,20,.45)'; g.lineWidth = 6; g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo(mx, my, x2, y2); g.stroke();
      g.setLineDash([10, 8]); g.strokeStyle = 'rgba(250,232,190,.9)'; g.lineWidth = 2.6; g.stroke(); g.setLineDash([]) }
    // dibujos: árboles, montañas, dunas, volcán, ciudades y entradas de mazmorra
    const lejos = (id, x, y) => Math.abs(x - SITIO[id][0]) < 80 && Math.abs(y - SITIO[id][1]) < 34;
    const enTierra = (x, y) => F[Math.floor(y / S2) * w + Math.floor(x / S2)] > TH + .08;
    const regionDe = (x, y) => tierra[CI[Math.floor(y / S2) * w + Math.floor(x / S2)]];
    const sembrar = (id, n, rr, fn) => { const [cx, cy] = SITIO[id]; for (let q = 0, t = 0; q < n && t < n * 8; t++) { const a = rnd2() * TAU, d = Math.sqrt(rnd2()) * rr, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * .85;
      if (!enTierra(x, y) || regionDe(x, y) !== id || lejos(id, x, y)) continue; fn(x, y, .8 + rnd2() * .5); q++ } };
    const arbol = (x, y, s, c, c2) => { g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(x + 3 * s, y + 2 * s, 8 * s, 3.4 * s, 0, 0, TAU); g.fill(); g.fillStyle = '#5a3a1e'; g.fillRect(x - 1.2 * s, y - 4 * s, 2.4 * s, 5 * s);
      g.fillStyle = c; g.beginPath(); g.arc(x, y - 9 * s, 7.5 * s, 0, TAU); g.fill(); g.fillStyle = c2; g.beginPath(); g.arc(x - 2.4 * s, y - 11 * s, 4 * s, 0, TAU); g.fill() };
    const pino = (x, y, s, c, c2) => { g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(x + 3 * s, y + 1 * s, 6 * s, 2.6 * s, 0, 0, TAU); g.fill();
      for (let k = 0; k < 3; k++) { const yy = y - k * 6 * s, ww = (8 - k * 2) * s; g.fillStyle = c; g.beginPath(); g.moveTo(x, yy - 10 * s); g.lineTo(x + ww, yy); g.lineTo(x - ww, yy); g.closePath(); g.fill(); g.fillStyle = c2; g.beginPath(); g.moveTo(x, yy - 10 * s); g.lineTo(x - ww, yy); g.lineTo(x - ww * .2, yy); g.closePath(); g.fill() } };
    const monte = (x, y, s, nieve) => { const H = 26 * s, Wd = 22 * s; g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(x + 6 * s, y + 1, Wd, 4 * s, 0, 0, TAU); g.fill();
      g.fillStyle = nieve ? '#8c9cb2' : '#7a6658'; g.beginPath(); g.moveTo(x, y - H); g.lineTo(x + Wd, y); g.lineTo(x - Wd, y); g.closePath(); g.fill();
      g.fillStyle = nieve ? '#c6d2e2' : '#a08878'; g.beginPath(); g.moveTo(x, y - H); g.lineTo(x - Wd, y); g.lineTo(x - Wd * .15, y); g.closePath(); g.fill();
      g.fillStyle = '#fbfdff'; g.beginPath(); g.moveTo(x, y - H); g.lineTo(x + Wd * .36, y - H * .62); g.lineTo(x + Wd * .1, y - H * .7); g.lineTo(x - Wd * .1, y - H * .58); g.lineTo(x - Wd * .36, y - H * .64); g.closePath(); g.fill() };
    const duna = (x, y, s) => { g.strokeStyle = 'rgba(150,100,50,.55)'; g.lineWidth = 2 * s; g.beginPath(); g.moveTo(x - 16 * s, y); g.quadraticCurveTo(x - 4 * s, y - 9 * s, x + 14 * s, y - 1 * s); g.stroke(); g.strokeStyle = 'rgba(255,240,200,.6)'; g.lineWidth = 1.2 * s; g.beginPath(); g.moveTo(x - 12 * s, y - 2 * s); g.quadraticCurveTo(x - 3 * s, y - 9 * s, x + 6 * s, y - 5 * s); g.stroke() };
    const junco = (x, y, s) => { g.strokeStyle = '#3a4a22'; g.lineWidth = 1.4; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(x + k * 2 * s, y); g.lineTo(x + k * 3.2 * s, y - (8 + Math.abs(k) * -1.5) * s); g.stroke() }
      g.fillStyle = 'rgba(70,90,70,.6)'; g.beginPath(); g.ellipse(x + 9 * s, y + 2 * s, 7 * s, 2.6 * s, 0, 0, TAU); g.fill() };
    sembrar('pradera', 26, 150, (x, y, s) => arbol(x, y, s, '#4f8f34', '#7cc04f')); sembrar('lumen', 8, 95, (x, y, s) => arbol(x, y, s, '#4f8f34', '#7cc04f'));
    sembrar('bosque', 70, 160, (x, y, s) => pino(x, y, s, '#24502c', '#3c7a40'));
    sembrar('pantano', 30, 150, (x, y, s) => rnd2() < .5 ? junco(x, y, s) : arbol(x, y, s * .9, '#46552c', '#5f7038'));
    sembrar('picos', 26, 160, (x, y, s) => monte(x, y, s, true)); sembrar('norte', 8, 100, (x, y, s) => pino(x, y, s, '#2e5a48', '#e8f0f4'));
    sembrar('dunas', 34, 155, (x, y, s) => rnd2() < .85 ? duna(x, y, s) : arbol(x, y, s * .8, '#5f8a3a', '#8ab04a'));
    sembrar('ceniza', 16, 150, (x, y, s) => monte(x, y, s * .9, false));
    // volcán de la Ceniza
    { const [x, y] = [SITIO.ceniza[0] + 70, SITIO.ceniza[1] - 46]; g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(x + 8, y + 2, 44, 8, 0, 0, TAU); g.fill();
      g.fillStyle = '#4a3028'; g.beginPath(); g.moveTo(x - 40, y); g.lineTo(x - 10, y - 46); g.lineTo(x + 10, y - 46); g.lineTo(x + 40, y); g.closePath(); g.fill();
      g.fillStyle = '#6e4a3a'; g.beginPath(); g.moveTo(x - 40, y); g.lineTo(x - 10, y - 46); g.lineTo(x - 2, y - 46); g.lineTo(x - 18, y); g.closePath(); g.fill();
      const lv = g.createRadialGradient(x, y - 46, 2, x, y - 46, 26); lv.addColorStop(0, 'rgba(255,200,80,1)'); lv.addColorStop(1, 'rgba(255,80,20,0)'); g.fillStyle = lv; g.beginPath(); g.arc(x, y - 46, 26, 0, TAU); g.fill();
      g.strokeStyle = '#ff7a2a'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 3, y - 45); g.quadraticCurveTo(x - 8, y - 26, x - 16, y - 6); g.stroke();
      g.fillStyle = 'rgba(90,80,80,.45)'; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + k * 6 - 6, y - 58 - k * 9, 8 + k * 2, 0, TAU); g.fill() } }
    // ciudades: murallas y tejados
    const ciudad = (id, techo) => { const [x, y] = SITIO[id]; const yy = y + 2;
      g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(x + 4, yy + 26, 46, 11, 0, 0, TAU); g.fill();
      g.fillStyle = '#cfc3a6'; g.beginPath(); g.ellipse(x, yy + 18, 42, 14, 0, 0, TAU); g.fill(); g.strokeStyle = '#8a7a5a'; g.lineWidth = 3; g.stroke();
      const casas = [[-24, 10], [-8, 4], [10, 8], [24, 14], [-14, 20], [4, 22], [18, 24]];
      for (const [dx, dy] of casas) { const cx = x + dx, cy = yy + dy; g.fillStyle = '#efe6d0'; g.fillRect(cx - 6, cy - 6, 12, 8); g.fillStyle = techo; g.beginPath(); g.moveTo(cx - 8, cy - 5); g.lineTo(cx, cy - 13); g.lineTo(cx + 8, cy - 5); g.closePath(); g.fill(); g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.moveTo(cx, cy - 13); g.lineTo(cx + 8, cy - 5); g.lineTo(cx, cy - 5); g.closePath(); g.fill() }
      g.fillStyle = '#e9dfc6'; g.fillRect(x - 5, yy - 22, 10, 26); g.fillStyle = techo; g.beginPath(); g.moveTo(x - 8, yy - 21); g.lineTo(x, yy - 36); g.lineTo(x + 8, yy - 21); g.closePath(); g.fill();
      g.strokeStyle = '#ffd34a'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, yy - 36); g.lineTo(x, yy - 44); g.stroke(); g.fillStyle = '#e0303a'; g.beginPath(); g.moveTo(x, yy - 44); g.lineTo(x + 8, yy - 41); g.lineTo(x, yy - 38); g.fill() };
    ciudad('lumen', '#3f6fc0'); ciudad('ambar', '#c0642a'); ciudad('norte', '#5a6f8a');
    const entrada = (id, cuerpo, boca, extra) => { const [x, y] = SITIO[id]; g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(x + 4, y + 22, 30, 8, 0, 0, TAU); g.fill();
      g.fillStyle = cuerpo; g.beginPath(); g.moveTo(x - 26, y + 20); g.quadraticCurveTo(x - 24, y - 16, x, y - 22); g.quadraticCurveTo(x + 24, y - 16, x + 26, y + 20); g.closePath(); g.fill();
      g.fillStyle = boca; g.beginPath(); g.moveTo(x - 11, y + 20); g.lineTo(x - 11, y + 2); g.quadraticCurveTo(x, y - 10, x + 11, y + 2); g.lineTo(x + 11, y + 20); g.closePath(); g.fill(); extra && extra(x, y) };
    entrada('cripta', '#6a6478', '#140e1c', (x, y) => { g.fillStyle = '#d8d0c0'; g.beginPath(); g.arc(x, y - 12, 4.6, 0, TAU); g.fill(); g.fillStyle = '#140e1c'; g.fillRect(x - 2.6, y - 14, 1.8, 1.8); g.fillRect(x + .8, y - 14, 1.8, 1.8) });
    entrada('gruta', '#6a6490', '#10102a', (x, y) => { for (const [dx, hh, c] of [[-20, 18, '#9fe7ff'], [18, 22, '#c8a0ff'], [26, 12, '#9fe7ff']]) { g.fillStyle = c; g.beginPath(); g.moveTo(x + dx - 4, y + 20); g.lineTo(x + dx, y + 20 - hh); g.lineTo(x + dx + 4, y + 20); g.closePath(); g.fill() } });
    entrada('forja', '#5a3a30', '#2a0a04', (x, y) => { const lv = g.createRadialGradient(x, y + 12, 1, x, y + 12, 14); lv.addColorStop(0, 'rgba(255,190,80,.95)'); lv.addColorStop(1, 'rgba(255,60,0,0)'); g.fillStyle = lv; g.beginPath(); g.arc(x, y + 12, 14, 0, TAU); g.fill() });
    { const [x, y] = SITIO.fortaleza; g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(x + 4, y + 22, 30, 7, 0, 0, TAU); g.fill();
      g.fillStyle = '#8a96a8'; g.fillRect(x - 22, y - 6, 44, 26); g.fillRect(x - 9, y - 34, 18, 54); g.fillStyle = '#c8d2e0'; g.fillRect(x - 22, y - 6, 12, 26);
      for (let k = -22; k < 22; k += 8) g.fillRect(x + k, y - 11, 5, 6); g.fillStyle = '#3a4458'; g.beginPath(); g.moveTo(x - 12, y - 33); g.lineTo(x, y - 48); g.lineTo(x + 12, y - 33); g.closePath(); g.fill();
      g.fillStyle = '#1a1e2a'; g.fillRect(x - 5, y + 6, 10, 14) }
    { const [x, y] = SITIO.templo; g.strokeStyle = 'rgba(200,240,255,.55)'; g.lineWidth = 2; for (const r of [30, 42]) { g.beginPath(); g.ellipse(x, y + 10, r, r * .32, 0, 0, TAU); g.stroke() }
      for (const dx of [-18, -6, 6, 18]) { const hh = 22 - Math.abs(dx) * .4; g.fillStyle = '#d8e6e0'; g.fillRect(x + dx - 3.5, y + 10 - hh, 7, hh); g.fillStyle = 'rgba(0,60,70,.35)'; g.fillRect(x + dx, y + 10 - hh, 3.5, hh) }
      g.fillStyle = '#d8e6e0'; g.fillRect(x - 24, y - 16, 48, 5) }
    // nombres: sin recuadros, con trazo oscuro como en los mapas pintados
    for (const id of ids) { const m = MAPAS[id], [x, y] = SITIO[id], vis = S.seen[id] || G.map === id, dy = m.tipo === 'ciudad' ? 56 : m.tipo === 'mazmorra' ? 44 : 0;
      g.textAlign = 'center'; g.lineJoin = 'round'; g.globalAlpha = vis ? 1 : .72;
      // en el celular el mapa mide un tercio: nombre en dos renglones y letra más grande para que se lea
      const ch = esc1 < .62, pal = m.n.split(' '), c = ch && pal.length > 1 ? [pal.slice(0, -1).join(' '), pal[pal.length - 1]] : [m.n], tam = ch ? Math.round(12 / esc1) : m.tipo === 'ciudad' ? 27 : 24; let yy = y + dy + (ch ? 4 : 0);
      for (const t of c) { g.font = `800 ${tam}px Asap,sans-serif`; g.lineWidth = ch ? 8 : 6; g.strokeStyle = 'rgba(16,10,4,.85)'; g.strokeText(t, x, yy); g.fillStyle = m.tipo === 'mazmorra' ? '#ffd2c8' : '#fff6de'; g.fillText(t, x, yy); yy += tam * .94 }
      const sub = m.tipo === 'ciudad' ? 'Ciudad' : (ch ? 'Nv ' : 'Nivel ') + m.lv; if (!ch) yy = y + dy + 19; if (!ch || m.tipo !== 'ciudad') { g.font = `700 ${ch ? Math.round(11 / esc1) : 15}px Asap,sans-serif`; g.lineWidth = ch ? 7 : 4; g.strokeText(sub, x, yy); g.fillStyle = '#ffd77a'; g.fillText(sub, x, yy) } g.globalAlpha = 1 }
    // rosa de los vientos y marco
    { const x = 860, y = 120; g.save(); g.translate(x, y); g.fillStyle = 'rgba(250,236,200,.9)'; for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(0, -42); g.lineTo(7, 0); g.lineTo(-7, 0); g.closePath(); g.fill() }
      g.rotate(Math.PI / 4); g.fillStyle = 'rgba(250,236,200,.55)'; for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(0, -26); g.lineTo(5, 0); g.lineTo(-5, 0); g.closePath(); g.fill() } g.restore();
      g.font = '800 18px Asap,sans-serif'; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = 'rgba(16,10,4,.8)'; g.strokeText('N', x, y - 50); g.fillStyle = '#fff6de'; g.fillText('N', x, y - 50) }
    const vg = g.createRadialGradient(MW / 2, MH2 / 2, MW * .45, MW / 2, MH2 / 2, MW * .85); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(20,10,0,.45)'); g.fillStyle = vg; g.fillRect(0, 0, MW, MH2);
    g.strokeStyle = 'rgba(230,194,122,.85)'; g.lineWidth = 3; g.strokeRect(8, 8, MW - 16, MH2 - 16); g.strokeStyle = 'rgba(230,194,122,.35)'; g.lineWidth = 1; g.strokeRect(16, 16, MW - 32, MH2 - 32);
    cv._k = llave; mundoCv = cv; return cv;
  }

  return { ini, bono, barra, subioNivel, avisos, pend, abrir, cerrar, toggle, mapa: () => abrir('zona'), mundo: () => abrir('mundo'), habilidades: () => abrir('hab'), atributos: () => abrir('attr'), _t: { ptsTotal, costo, libres, ptsHab, estado, nodo, cadena, aprender } };
})();
