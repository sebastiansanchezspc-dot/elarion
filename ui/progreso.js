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
      const r = Object.assign({}, n.r); const p = nivelPct(n.r, L); r.pct = r.pct1 = p; r.sp = Math.round(spDe(n.r, L) * (1 + S.L * .02));   /* el costo crece con tu nivel: el maná se cuida; pegar lo recupera */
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
    P.querySelectorAll('.pg-tabs button').forEach(b => b.classList.toggle('on', b.dataset.t === st.tab)); P.dataset.t = st.tab; if (st.tab === 'attr') { st.at0 = Object.assign({}, S.st); st.at = null } body().onpointerdown = body().onclick = null; document.body.dataset.prog = st.tab; try { tel = HEROE.telon() || tel } catch (e) { console.warn('telón', e) }
    ({ attr: vAttr, hab: vHab, zona: vZona, mundo: vMundo })[st.tab]();
  }
  function refrescar() {
    if (!S) return; const m = stats(); if (G.me) { G.me.hp = Math.min(G.me.hp, m.hp); G.me.sp = Math.min(G.me.sp, m.sp) }
    if (typeof hotbar === 'function' && G.me) hotbar(); avisos(); save();
  }
  const body = () => P.querySelector('.pg-body');
  const nf = n => Math.round(n).toLocaleString('es');

  // ----- Atributos -----  (2026-12-17, de cero) tu héroe al centro con sus cifras; a la derecha, los seis atributos con − y +
  const EMB = { fue: 'guantelete', agi: 'bota', vit: 'escudo', int: 'libro', des: 'flecha', sue: 'gema' };
  const CIF = [['Ataque', 'atk', nf], ['Defensa', 'def', nf], ['Vida', 'hp', nf], ['Maná', 'sp', nf], ['Crítico', 'crit', v => (v * 100).toFixed(1) + ' %'], ['Golpes por segundo', 'aspd', v => (1 / v).toFixed(2)], ['Esquiva', 'flee', v => ((v || 0) * 100).toFixed(1) + ' %'], ['Regeneración', 'regen', v => '+' + Math.round((v || 0) * 100) + ' %']];
  let rep = 0; const suelta = () => { clearTimeout(rep); clearInterval(rep) }; addEventListener('pointerup', suelta); addEventListener('pointercancel', suelta);
  function vAttr() {
    const L = libres(), m = stats(), sel = st.at && AT.find(a => a.k === st.at), mn = principal();
    let m2 = m; if (sel && val(sel.k) < MAXS) { S.st[sel.k]++; m2 = stats(); S.st[sel.k]-- }
    const pw = typeof FORJA !== 'undefined' && FORJA.poderHeroe ? nf(FORJA.poderHeroe()) : '', ini0 = st.at0 || S.st;
    const fila = a => { const x = val(a.k), c = costo(x), tope = x >= MAXS, ok = !tope && c <= L, men = (S.st[a.k] || 0) > (ini0[a.k] || 0), pc = Math.min(100, x / MAXS * 100);
      return `<div class="av-f${st.at === a.k ? ' on' : ''}" data-at="${a.k}" style="--c:${a.c}"><i class="av-i"><img src="ui/ico/${EMB[a.k]}.png?v=${window.ICV}" alt=""></i>
        <div class="av-n"><b>${a.l}${mn.includes(a.n) ? ' <em>tu fuerte</em>' : ''}</b><small>${a.d}</small><u><s style="width:${pc}%"></s></u></div><strong>${x}</strong>
        <button class="av-b${men ? '' : ' dis'}" data-m="${a.k}" aria-label="Quitar ${a.l}">−</button><button class="av-b mas${ok ? '' : ' dis'}" data-k="${a.k}" aria-label="Subir ${a.l}: cuesta ${c}">+<small>${tope ? 'máx' : c}</small></button></div>` };
    body().innerHTML = `<div class="av"><div class="av-h"><div class="av-t"><small>Nv</small> ${S.L} <b>${esc(S.name || '')}</b></div><div class="av-p">${pw}<small>Poder de combate</small></div>
        <dl>${CIF.map(([n, k, f]) => { const a = f(m[k]), b = f(m2[k]); return `<div class="${a !== b ? 's' : ''}"><dt>${n}</dt><dd>${a}${a !== b ? `<i>${b}</i>` : ''}</dd></div>` }).join('')}</dl></div>
      <section class="av-c"><header><b>Atributos</b><span>${L ? `<b>${L}</b> ${L === 1 ? 'punto' : 'puntos'}` : 'Sin puntos: sube de nivel'}</span></header>
        <div class="av-l">${AT.map(fila).join('')}</div>
        <footer><button data-a="reco" class="${L ? '' : 'dis'}">Repartir por mí</button><button data-a="reset" class="no">Empezar de cero</button></footer></section></div>`;
    const B = body(), da = k => { st.at = k; if (subir(k, 1)) { refrescar(); vAttr(); return true } toast(val(k) >= MAXS ? 'Ya está al máximo' : 'Te faltan puntos: sube de nivel'); vAttr(); return false };
    B.onpointerdown = e => { const t = e.target.closest('[data-k]'); if (!t || e.button) return; const k = t.dataset.k; suelta(); rep = setTimeout(() => { rep = setInterval(() => { if (st.tab !== 'attr' || P.hidden || !da(k)) suelta() }, 90) }, 420) };
    B.onclick = e => { const t = e.target.closest('[data-k],[data-m],[data-a],[data-at]'); if (!t) return; const d = t.dataset;
      if (d.k) da(d.k);
      else if (d.m) { st.at = d.m; if ((S.st[d.m] || 0) > (ini0[d.m] || 0)) { S.st[d.m]--; refrescar() } vAttr() }
      else if (d.a === 'reco') { recomendado(); refrescar(); vAttr() }
      else if (d.a === 'reset') { if (!d.ok) { d.ok = 1; t.textContent = '¿Seguro? Toca otra vez'; return } for (const k in S.st) S.st[k] = 0; st.at0 = Object.assign({}, S.st); refrescar(); vAttr() }
      else if (d.at) { st.at = st.at === d.at ? null : d.at; vAttr() } };
  }
  function principal() { const j = jobOf(S.cls); return j.m === 'matk' ? 'INT' : styleOf(S.cls) === 'arco' ? 'DES' : j.m === 'both' ? 'FUE e INT' : 'FUE' }

  // ----- Habilidades -----  (2026-12-17, de cero) pantalla completa sin el personaje: tres senderos de izquierda a derecha, ficha y tu barra abajo
  const ELC = e => (({ neutro: '#9fb4d8' })[e] || ELEM_C[e] || '#c9c4b8');
  function icono(n) { const c = ELC(n.r.e); return `<i class="hb-ic" style="--ec:${c}">${svgI(n.s.t, 2.1, c, n.s.n)}</i>` }
  function tabsJobs() {
    const ch = cadena(), out = ch.map(j => ({ j, prev: false }));
    if (!ADV[S.cls]) for (const [k, a] of Object.entries(ADV)) if (a.base === baseCls() && JOBS[k]) out.push({ j: k, prev: true });
    return out;
  }
  const CAMD = { of: 'Daño', ta: 'Control, mejoras y curación', ma: 'Siempre activas y movimiento' };
  function vHab() {
    const tabs = tabsJobs(); if (!st.job || !tabs.some(t => t.j === st.job)) st.job = tabs[Math.min(1, tabs.length - 1)].j;
    const J = JOBS[st.job], cc = cols(st.job), pv = !cadena().includes(st.job), sc0 = P.querySelector('.hb-ar'), y0 = sc0 ? sc0.scrollTop : 0;
    if (!st.sel || !nodo(st.sel) || nodo(st.sel).jid !== st.job) st.sel = (cc.of[0] || cc.ta[0] || cc.ma[0]).id;
    const nodoH = n => { const L = lvH(n.id), e = estado(n), lk = !L && (e === 'clase' || e === 'nivel' || e === 'req');
      return `<button class="hb-n${L ? ' on' : ''}${lk ? ' lk' : ''}${e === 'ok' ? ' ok' : ''}${e === 'max' ? ' mx' : ''}${st.sel === n.id ? ' sel' : ''}${n.prev ? ' hp' : ''}${n.prev && lvH(n.prev) >= reqPrev(n) ? ' ab' : ''}" data-id="${n.id}" draggable="${L && activa(n) ? 'true' : 'false'}">
        <span class="hb-m">${icono(n)}<em>${lk && e === 'nivel' ? 'Nv ' + n.req : L + '/' + n.mx}</em>${e === 'ok' ? '<b>+</b>' : ''}</span><span class="hb-nn">${esc(n.s.n)}</span></button>` };
    const fl = Object.keys(CAM).filter(k => cc[k].length), tree = fl.map(k => `<div class="hb-f"><h4>${CAM[k][0]}<small>${CAMD[k]}</small></h4><div class="hb-l">${cc[k].map(nodoH).join('')}</div></div>`).join('');
    const cls = t => { const c = (ADV[t.j.replace(/_d$/, '')] || CL[t.j] || {}).c || '#9fb4ff', n = JOBS[t.j].sk[0].n; return `<button data-j="${t.j}" class="${t.j === st.job ? 'on' : ''}${t.prev ? ' pv' : ''}">${svgI('golpe', 2, c, n)}<span>${esc(JOBS[t.j].n)}${t.prev ? '<small>rama</small>' : ''}</span></button>` };
    body().innerHTML = `<div class="hb"><nav class="hb-cl">${tabs.map(cls).join('')}</nav>
      <section class="hb-ar"><p class="hb-jd">${esc(J.d)}${pv ? ' <em>Vista previa: eliges rama con el Maestro Oren a nivel 10.</em>' : J.tier === 3 && S.L < 35 ? ' <em>Despiertas a nivel 35.</em>' : ''}</p>${tree}</section>
      <aside class="hb-d">${detalle(nodo(st.sel))}</aside>
      <footer class="hb-b"><span class="hb-pt"><b>${ptsHab()}</b> ${ptsHab() === 1 ? 'punto' : 'puntos'}</span><div class="hb-s${st.asig ? ' asig' : ''}">${[0, 1, 2, 3, 4, 5].map(i => { const id = S.barra[i], n = id && nodo(id) && lvH(id) ? nodo(id) : null;
        return `<div class="hb-c${st.qs === i && n ? ' sel' : ''}${n ? '' : ' vac'}" data-s="${i}">${n ? icono(n) : ''}<b>${i + 1}</b>${st.qs === i && n ? `<button data-q="${i}" aria-label="Quitar de la barra">✕</button>` : ''}</div>` }).join('')}</div>
        <button class="hb-re" data-a="hreset">Reiniciar</button></footer></div>`;
    const B = body(); B.querySelector('.hb-ar').scrollTop = y0; B.onpointerdown = null;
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
    const L = lvH(n.id), e = estado(n), r = n.r, cur = Object.assign({}, r, { pct: nivelPct(r, Math.max(1, L)) }), nx = Object.assign({}, r, { pct: nivelPct(r, Math.min(n.mx, L + 1)) }), sp = Math.round(spDe(r, Math.max(1, L)) * (1 + S.L * .02));
    const motivo = { clase: 'Es de otra clase o de un despertar que aún no tienes.', nivel: 'Se aprende a nivel ' + n.req + '.', req: 'Primero sube ' + (n.prev && nodo(n.prev).s.n) + ' a nivel ' + (n.prev && reqPrev(n)) + '.', pts: 'No te quedan puntos: sube de nivel.', max: '' }[e], tx = textoHab(L ? cur : nx) || n.s.fx || '';
    return `<div class="hb-dh">${icono(n)}<div><b>${esc(n.s.n)}</b><small>${esc(TIPO_N[n.s.t] || n.s.t)}${r.e && r.e !== 'neutro' ? ` · <i style="color:${hexMix(ELC(r.e), '#1a2250', .45)}">${esc(ELEM_N[r.e])}</i>` : ''}</small></div></div>
      <div class="hb-pp">${Array.from({ length: n.mx }, (_, i) => `<i class="${i < L ? 'on' : ''}"></i>`).join('')}</div>
      <div class="hb-dt">${n.s.d ? `<p>${esc(n.s.d)}</p>` : ''}<h5>${L ? 'Nivel ' + L + (L >= n.mx ? ' (máximo)' : '') : 'Al aprenderla'}</h5><p class="v">${esc(tx || '—')}</p>
      ${L && L < n.mx ? `<h5>Nivel ${L + 1}</h5><p class="v nx">${esc(textoHab(nx) || n.s.fx || '—')}</p>` : ''}
      ${n.s.t === 'pasiva' ? '<p class="k">Pasiva: siempre activa</p>' : `<p class="k"><span>${sp} de maná</span><span>Recarga ${r.cd || 1} s</span>${r.cast ? `<span>Lanzar ${r.cast} s</span>` : ''}</p>`}
      ${motivo && e !== 'ok' ? `<p class="m">${esc(motivo)}</p>` : ''}</div>
      <div class="hb-db">${e === 'max' ? '' : `<button data-a="learn" class="${e === 'ok' ? '' : 'dis'}">${e !== 'ok' && e !== 'pts' ? 'Bloqueada' : L ? 'Subir a ' + (L + 1) : 'Aprender'}</button>`}${L && activa(n) ? `<button data-a="asig" class="sec${st.asig === n.id ? ' on' : ''}">${st.asig === n.id ? 'Elige casilla ↓' : 'A la barra'}</button>` : ''}</div>`;
  }

  // ----- Mapa de la zona -----  (2026-12-17) una foto real del mundo desde arriba, con rótulos HTML nítidos; se arrastra, se acerca y se toca para caminar
  function foto() {
    const W = G.W; if (W.foto) return W.foto; const N = GFX.movil ? 1024 : 1536, lin = GFX.alta && T.EffectComposer, enc = lin ? T.LinearEncoding : R.outputEncoding, MAX = Math.max(W.W, W.Hh);
    const rt = new T.WebGLRenderTarget(N, N, { type: lin ? T.HalfFloatType : T.UnsignedByteType, stencilBuffer: false }); rt.texture.encoding = enc;
    const c = new T.OrthographicCamera(-W.W / 2, W.W / 2, W.Hh / 2, -W.Hh / 2, 1, 500); c.position.set(0, 260, 0); c.up.set(0, 0, -1); c.lookAt(0, 0, 0); c.updateMatrixWorld();
    const vis = [], pon = (o, v) => { vis.push([o, o.visible]); o.visible = v }; for (const e of G.ents) if (e.o) pon(e.o, false); if (cieloM) pon(cieloM, false); W.g.traverse(n => { if (n.userData.cc) pon(n, true) });
    const fg = scene.fog, f0 = fg && [fg.near, fg.far, fg.density], uR = PASTO_U.uR.value, hw = KIT.HUECO.value.w, sc = sun.shadow.camera, s0 = [sc.left, sc.right, sc.top, sc.bottom, sc.near, sc.far], sp = sun.position.clone(), tp = sun.target.position.clone(), uP = PASTO_U.uP.value.clone();
    if (fg) { if (fg.near != null) { fg.near = 1e5; fg.far = 2e5 } else fg.density = 0 } PASTO_U.uR.value = 999; PASTO_U.uP.value.set(0, -50, 0); KIT.HUECO.value.w = 0;
    const r = MAX * .72; Object.assign(sc, { left: -r, right: r, top: r, bottom: -r, near: 1, far: 700 }); sc.updateProjectionMatrix(); sun.target.position.set(0, 0, 0); sun.position.set(150, 190, 90); sun.target.updateMatrixWorld(); sun.updateMatrixWorld();
    const px = new Uint8Array(N * N * 4);
    try { R.setRenderTarget(rt); R.clear(); R.render(scene, c);
      let src = rt; if (lin) { const q = new T.WebGLRenderTarget(N, N), s2 = new T.Scene(), mt = new T.ShaderMaterial({ uniforms: { t: { value: rt.texture } }, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'uniform sampler2D t; varying vec2 v; void main(){ vec3 c = clamp(texture2D(t, v).rgb, 0., 1.); gl_FragColor = vec4(pow(c, vec3(1. / 2.2)), 1.); }', depthTest: false, depthWrite: false });
        const mh = new T.Mesh(new T.PlaneGeometry(2, 2), mt); mh.frustumCulled = false; s2.add(mh); R.setRenderTarget(q); R.render(s2, c); src = q; mt.dispose(); mh.geometry.dispose() }
      R.readRenderTargetPixels(src, 0, 0, N, N, px); if (src !== rt) src.dispose() }
    finally { R.setRenderTarget(null); rt.dispose(); for (const [o, v] of vis) o.visible = v; if (fg) { if (f0[0] != null) { fg.near = f0[0]; fg.far = f0[1] } else fg.density = f0[2] } PASTO_U.uR.value = uR; PASTO_U.uP.value.copy(uP); KIT.HUECO.value.w = hw;
      [sc.left, sc.right, sc.top, sc.bottom, sc.near, sc.far] = s0; sc.updateProjectionMatrix(); sun.position.copy(sp); sun.target.position.copy(tp); sun.target.updateMatrixWorld(); sun.updateMatrixWorld() }
    const a = document.createElement('canvas'); a.width = a.height = N; const g = a.getContext('2d'), id = g.createImageData(N, N); for (let y = 0; y < N; y++) id.data.set(px.subarray((N - 1 - y) * N * 4, (N - y) * N * 4), y * N * 4); g.putImageData(id, 0, 0);
    const b = document.createElement('canvas'); b.width = b.height = N; const h = b.getContext('2d'); h.filter = W.mp.tipo === 'mazmorra' ? 'brightness(.74) saturate(1.1) contrast(1.08)' : 'brightness(1.06) saturate(1.12) contrast(1.04)'; h.drawImage(a, 0, 0); h.filter = 'none';
    return W.foto = b;
  }
  const FN = { Misiones: ['pergamino', 1], Refinado: ['martillo', 1], Boticario: ['pocion', 1], 'Servicio de Viajes': ['mapa', 1], 'Cambio de clase': ['medalla', 1], Apariencia: ['tunica', 1], 'Tienda de equipo': ['moneda', 1], 'Forja de equipo': ['yunque', 1], Encantamientos: ['libro', 1] };
  const icoDe = s => 'ui/ico/' + ((FN[s] || ['estrella'])[0]) + '.png?v=' + window.ICV;
  function vZona() {
    const W = G.W, mp = W.mp, np = G.ents.filter(e => e.kind === 'npc'), serv = np.filter(e => e.npc.sub), mb = {}; for (const e of G.mobs) mb[e.k] = (mb[e.k] || 0) + 1;
    body().innerHTML = `<div class="mz"><div class="mz-v"><div class="mz-w"><canvas class="mz-m"></canvas>${mp.portales.map((p, i) => `<button class="mz-p por" data-x="${p.x}" data-z="${p.z}"><i></i><span>${esc(p.n)}</span></button>`).join('')}${serv.map(e => `<button class="mz-p npc" data-x="${e.x}" data-z="${e.z}"><i><img src="${icoDe(e.npc.sub)}" alt=""></i><span>${esc(e.npc.sub)}</span></button>`).join('')}<canvas class="mz-d"></canvas><div class="mz-yo"></div></div></div>
      <aside class="mz-l"><h3>${esc(mp.n)}<small>${mp.lv ? 'Nivel ' + esc(mp.lv) : 'Ciudad'}</small></h3><div>
        ${serv.map(e => `<button data-x="${e.x}" data-z="${e.z}" data-n="${esc(e.npc.id)}"><img src="${icoDe(e.npc.sub)}" alt=""><span><b>${esc(e.npc.sub)}</b><small>${esc(e.npc.n)}</small></span></button>`).join('')}
        ${mp.portales.map(p => `<button data-x="${p.x}" data-z="${p.z}" data-a="${p.a}"><i class="por"></i><span><b>${esc(p.n)}</b><small>Salida${MAPAS[p.a] && MAPAS[p.a].lv ? ' · Nivel ' + esc(MAPAS[p.a].lv) : ''}</small></span></button>`).join('')}
        ${Object.keys(mb).sort((a, b) => MOBS[a].lv - MOBS[b].lv).map(k => `<button data-mob="${k}" class="${MOBS[k].boss ? 'jefe' : ''}">${PORT[k] ? `<img class="r" src="${PORT[k]}" alt="">` : '<i class="mob"></i>'}<span><b>${esc(MOBS[k].n)}</b><small>Nivel ${MOBS[k].lv}${MOBS[k].boss ? ' · Jefe' : ''}</small></span></button>`).join('')}</div></aside>
      <div class="mz-z"><button data-zm="1" aria-label="Acercar">+</button><button data-zm="-1" aria-label="Alejar">−</button><button data-zm="0" aria-label="Centrar en ti"><i></i></button></div></div>`;
    const B = body(), v = B.querySelector('.mz-v'), w = B.querySelector('.mz-w'), m = B.querySelector('.mz-m'), d = B.querySelector('.mz-d'), yo = B.querySelector('.mz-yo'); B.onpointerdown = null;
    try { const f = foto(); m.width = m.height = f.width; m.getContext('2d').drawImage(f, 0, 0) } catch (e) { console.warn('foto del mapa', e); m.width = m.height = 356; const g = m.getContext('2d'); g.filter = 'brightness(1.5)'; g.drawImage(W.mm, 0, 0) }
    d.width = d.height = 1024;
    // el lado libre (sin la lista) manda el encuadre; nunca se ve el borde vacío
    const rv = v.getBoundingClientRect(), lw = B.querySelector('.mz-l').getBoundingClientRect(), cxv = (lw.left - rv.left) / 2, zMin = Math.max(rv.width, rv.height); let z = zMin * (W.W > 180 ? 1.15 : 1.02), ox = 0, oy = 0;
    const pos = (x, y) => [(x + W.W / 2) / W.W * 100, (y + W.Hh / 2) / W.Hh * 100];
    const pone = () => { ox = Math.min(0, Math.max(rv.width - z, ox)); oy = Math.min(0, Math.max(rv.height - z, oy)); w.style.width = w.style.height = z + 'px'; w.style.transform = `translate(${ox}px,${oy}px)` };
    const centra = (x, y) => { const [a, b] = pos(x, y); ox = cxv - a / 100 * z; oy = rv.height / 2 - b / 100 * z; pone() };
    for (const q of B.querySelectorAll('.mz-p')) { const [a, b] = pos(+q.dataset.x, +q.dataset.z); q.style.left = a + '%'; q.style.top = b + '%' } centra(G.me.x, G.me.z);
    const vivo = () => { if (P.hidden || st.tab !== 'zona') return clearInterval(mapT); const g = d.getContext('2d'), me = G.me, k = 10.24; g.clearRect(0, 0, 1024, 1024); const u = 1024 / z;
      for (const e of G.mobs) { if (e.dead) continue; const [x, y] = pos(e.x, e.z), j = e.d.boss; g.fillStyle = j ? '#ffb02e' : '#ff4f5e'; g.beginPath(); g.arc(x * k, y * k, (j ? 7 : 3.6) * u, 0, TAU); g.fill(); g.lineWidth = 1.4 * u; g.strokeStyle = '#fff'; g.stroke() }
      const q = me.dest || (G.goal && G.goal.map === G.map ? G.goal : null); if (q) { const [x0, y0] = pos(me.x, me.z), [x, y] = pos(q.x, q.z); g.strokeStyle = '#fff'; g.setLineDash([7 * u, 6 * u]); g.lineWidth = 3 * u; g.beginPath(); g.moveTo(x0 * k, y0 * k); g.lineTo(x * k, y * k); g.stroke(); g.setLineDash([]) }
      const [a, b] = pos(me.x, me.z); yo.style.left = a + '%'; yo.style.top = b + '%'; yo.style.setProperty('--r', (Math.PI - me.face) + 'rad') };
    vivo(); mapT = setInterval(vivo, 250);
    const ir = (x, y) => { goTo({ map: G.map, x, z: y }); log('Caminando…', 'sys'); cerrar() };
    const zoom = (s, x, y) => { const n = Math.max(zMin, Math.min(zMin * 3, z * s)), f = n / z; ox = x - (x - ox) * f; oy = y - (y - oy) * f; z = n; pone(); vivo() };
    let g0 = null, dos = 0; const dd = new Map();
    v.onpointerdown = e => { v.setPointerCapture(e.pointerId); dd.set(e.pointerId, [e.clientX, e.clientY]); g0 = { x: e.clientX, y: e.clientY, ox, oy, mv: 0, t: e.target.closest('.mz-p') }; if (dd.size === 2) { const [a, b] = [...dd.values()]; dos = Math.hypot(a[0] - b[0], a[1] - b[1]) } };
    v.onpointermove = e => { if (!dd.has(e.pointerId)) return; dd.set(e.pointerId, [e.clientX, e.clientY]); if (dd.size === 2) { const [a, b] = [...dd.values()], n = Math.hypot(a[0] - b[0], a[1] - b[1]); zoom(n / dos, (a[0] + b[0]) / 2 - rv.left, (a[1] + b[1]) / 2 - rv.top); dos = n; g0 = null; return }
      if (!g0) return; const dx = e.clientX - g0.x, dy = e.clientY - g0.y; g0.mv = Math.max(g0.mv, Math.hypot(dx, dy)); if (g0.mv > 6) { ox = g0.ox + dx; oy = g0.oy + dy; pone() } };
    v.onpointercancel = e => { dd.delete(e.pointerId); g0 = null };
    v.onpointerup = e => { dd.delete(e.pointerId); if (!g0 || g0.mv > 6) return void (g0 = null); const t = g0.t; g0 = null; if (t) return ir(+t.dataset.x, +t.dataset.z); const r = w.getBoundingClientRect(); ir((e.clientX - r.left) / r.width * W.W - W.W / 2, (e.clientY - r.top) / r.height * W.Hh - W.Hh / 2) };
    v.onwheel = e => { e.preventDefault(); zoom(e.deltaY < 0 ? 1.15 : .87, e.clientX - rv.left, e.clientY - rv.top) };
    B.onclick = e => { const t = e.target.closest('.mz-l button,[data-zm]'); if (!t) return; const q = t.dataset;
      if (q.zm === '0') return centra(G.me.x, G.me.z); if (q.zm) return zoom(q.zm > 0 ? 1.35 : .74, cxv, rv.height / 2);
      if (q.mob) { const c = G.mobs.filter(x => x.k === q.mob && !x.dead).sort((a, b) => dist(a, G.me) - dist(b, G.me))[0]; return c ? ir(c.x, c.z) : toast('No queda ninguno ahora: vuelve a aparecer pronto') }
      if (q.n) { cerrar(); return goTo(npcPos(q.n)) } ir(+q.x, +q.z) };
  }

  // ----- Mapa del mundo: un reino pintado a lo ancho; los nombres son HTML nítido -----
  const SITIO = { fortaleza: [872, 104], forja: [1330, 176], norte: [400, 150], picos: [640, 226], ceniza: [1086, 230], pantano: [372, 408], bosque: [628, 440], cripta: [846, 376],
    lumen: [236, 640], pradera: [512, 640], dunas: [816, 606], gruta: [1112, 504], ambar: [1030, 716], templo: [1392, 520], marisma: [1397, 367], catacumbas: [1386, 690],
    estepa: [1660, 420], ciudadela: [1640, 210], selva: [1905, 500], santuario: [1900, 276], aeris: [1700, 690], observatorio: [1905, 744], cristalnegro: [2110, 610], tumba: [2130, 400], eclipse: [2360, 560], bastion: [2372, 336], marhelado: [2618, 590], catedral: [2636, 372], corona: [2880, 566], trono: [2896, 346] };
  let MW = 1600; const MH2 = 860, ancho = () => { MW = Math.max(1600, ...Object.keys(SITIO).filter(id => MAPAS[id]).map(id => SITIO[id][0] + 215)); MW += MW % 2 };   // el mapa crece hacia el este con cada región nueva
  const BIO = { lumen: '#8fbf5a', pradera: '#86b850', bosque: '#3f7f42', cripta: '#54506a', dunas: '#e2bd80', ambar: '#dcb47a', gruta: '#9490b4', templo: '#2f7f86',
    pantano: '#66763e', norte: '#e2eaf2', picos: '#ecf1f7', fortaleza: '#cbd6e2', ceniza: '#77503f', forja: '#633c30', marisma: '#2e3a3c', catacumbas: '#1e2a2c', estepa: '#c8a850', ciudadela: '#a8703a', selva: '#3f8a5c', santuario: '#6a7a4c', aeris: '#a8c890', observatorio: '#5a6aa0', cristalnegro: '#d0a07c', tumba: '#a8784c', eclipse: '#7a8a90', bastion: '#4a4468', marhelado: '#a4c4cc', catedral: '#3c6470', corona: '#7ca064', trono: '#b8a47c' };
  function vMundo() {
    ancho(); const ids = Object.keys(SITIO).filter(id => MAPAS[id]); st.mu = null;
    body().innerHTML = `<div class="mu"><div class="mu-v"><div class="mu-w"><div class="mu-nub a"></div><div class="mu-nub b"></div>${ids.map(id => { const m = MAPAS[id], [x, y] = SITIO[id];
      return `<button class="mu-p ${m.tipo}${S.seen[id] || G.map === id ? '' : ' no'}" data-id="${id}" style="left:${x / MW * 100}%;top:${y / MH2 * 100}%"><b>${esc(m.n)}</b><small>${m.lv ? 'Nv ' + esc(m.lv) : 'Ciudad'}</small></button>` }).join('')}<div class="mu-yo"></div></div></div><aside class="mu-i"></aside></div>`;
    const B = body(), v = B.querySelector('.mu-v'), w = B.querySelector('.mu-w'), yo = B.querySelector('.mu-yo'), rv = v.getBoundingClientRect(); B.onpointerdown = null;
    const an = Math.max(rv.width, rv.height * MW / MH2, MW * .82); w.style.width = an + 'px'; w.style.height = an * MH2 / MW + 'px'; w.prepend(lienzoMundo()); w.classList.toggle('ch', rv.width < 1100 || rv.height < 520);
    const h = SITIO[G.map] || SITIO.lumen; yo.style.left = h[0] / MW * 100 + '%'; yo.style.top = h[1] / MH2 * 100 + '%'; v.scrollLeft = h[0] / MW * an - rv.width * .4; v.scrollTop = h[1] / MW * an - rv.height / 2;
    const inf = () => { const id = st.mu, m = MAPAS[id]; B.querySelector('.mu-i').classList.toggle('izq', !!id && SITIO[id][0] / MW * an - v.scrollLeft > rv.width * .55); if (!id) { B.querySelector('.mu-i').innerHTML = ''; return B.querySelectorAll('.mu-p.on').forEach(q => q.classList.remove('on')) } const L = [...new Set((m.mobs || []).map(q => q[0]))].filter(k => MOBS[k]), aqui = G.map === id; B.querySelectorAll('.mu-p').forEach(q => q.classList.toggle('on', q.dataset.id === id));
      B.querySelector('.mu-i').innerHTML = `<h3>${esc(m.n)}<small>${m.tipo === 'ciudad' ? 'Ciudad' : (m.tipo === 'mazmorra' ? 'Mazmorra' : 'Campo') + ' · Nivel ' + esc(m.lv)}</small></h3>${L.length ? `<div class="mu-mm">${L.map(k => `<i class="${MOBS[k].boss ? 'jefe' : ''}${S.kills && S.kills[k] ? '' : ' no'}" title="${esc(MOBS[k].n)} · Nv ${MOBS[k].lv}">${PORT[k] ? `<img src="${PORT[k]}" alt="">` : '?'}</i>`).join('')}</div>` : ''}
        ${aqui ? '<p>Estás aquí</p>' : `<button data-go="${id}">Caminar hasta allí</button>`}` }; inf();
    let g0 = null; v.onpointerdown = e => { if (e.pointerType === 'mouse') g0 = { x: e.clientX, y: e.clientY, l: v.scrollLeft, t: v.scrollTop } }; v.onpointermove = e => { if (g0 && e.buttons) { v.scrollLeft = g0.l - e.clientX + g0.x; v.scrollTop = g0.t - e.clientY + g0.y } }; v.onpointerup = () => { g0 = null };
    B.onclick = e => { const t = e.target.closest('.mu-p,[data-go]'); if (!t) { if (!e.target.closest('.mu-i')) { st.mu = null; inf() } return } if (t.dataset.go) { const m = MAPAS[t.dataset.go]; goTo({ map: t.dataset.go, x: m.spawn[0], z: m.spawn[1] }); log('Caminando a ' + m.n + '…', 'sys'); return cerrar() } st.mu = t.dataset.id; inf() };
  }
  // ruido suave con semilla fija (el mapa sale siempre igual)
  const hsh = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s) };
  function vn(x, y) { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = hsh(xi, yi), b = hsh(xi + 1, yi), c = hsh(xi, yi + 1), d = hsh(xi + 1, yi + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v }
  const fbm = (x, y) => vn(x, y) * .5 + vn(x * 2.03, y * 2.03) * .25 + vn(x * 4.1, y * 4.1) * .125 + vn(x * 8.3, y * 8.3) * .0625;
  const hex = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  function lienzoMundo() {
    const llave = 'v2'; if (mundoCv && mundoCv._k === llave) return mundoCv;
    const cv = document.createElement('canvas'); cv.width = MW; cv.height = MH2; const g = cv.getContext('2d');
    const S2 = 2, w = MW / S2, h = MH2 / S2, ids = Object.keys(SITIO).filter(id => MAPAS[id]), tierra = ids.filter(id => id !== 'templo');
    const R = id => MAPAS[id].tipo === 'campo' ? 158 : MAPAS[id].tipo === 'ciudad' ? 118 : 104;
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
    // piedras paradas de la estepa y sus robles dorados
    const menhir = (x, y, s) => { g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(x + 4 * s, y + 1, 8 * s, 3 * s, 0, 0, TAU); g.fill(); g.fillStyle = '#8a7660'; g.beginPath(); g.moveTo(x - 5 * s, y); g.lineTo(x - 4 * s, y - 17 * s); g.lineTo(x + 1 * s, y - 21 * s); g.lineTo(x + 5 * s, y - 15 * s); g.lineTo(x + 6 * s, y); g.closePath(); g.fill(); g.fillStyle = '#c8b494'; g.beginPath(); g.moveTo(x - 5 * s, y); g.lineTo(x - 4 * s, y - 17 * s); g.lineTo(x + 1 * s, y - 21 * s); g.lineTo(x, y); g.closePath(); g.fill() };
    if (MAPAS.estepa) sembrar('estepa', 34, 155, (x, y, s) => rnd2() < .4 ? menhir(x, y, s) : arbol(x, y, s, '#a8742a', '#e0b04a'));
    // ceibas de copa plana, guardianes de piedra y niebla de la selva
    const ceiba = (x, y, s) => { g.fillStyle = 'rgba(0,0,0,.24)'; g.beginPath(); g.ellipse(x + 3 * s, y + 2 * s, 12 * s, 4 * s, 0, 0, TAU); g.fill(); g.fillStyle = '#8a6e52'; g.beginPath(); g.moveTo(x - 5 * s, y + 1 * s); g.quadraticCurveTo(x - 1.4 * s, y - 4 * s, x - 1.6 * s, y - 14 * s); g.lineTo(x + 1.6 * s, y - 14 * s); g.quadraticCurveTo(x + 1.4 * s, y - 4 * s, x + 5 * s, y + 1 * s); g.closePath(); g.fill();
      for (const [dx, dy, r, c] of [[-7, -14, 6, '#1f5c40'], [7, -14, 6, '#1f5c40'], [0, -17, 8, '#2f7a4a'], [-4, -19, 4.6, '#58a860'], [4, -18, 3.6, '#58a860']]) { g.fillStyle = c; g.beginPath(); g.ellipse(x + dx * s, y + dy * s, r * s * 1.25, r * s * .8, 0, 0, TAU); g.fill() } };
    const idolo = (x, y, s) => { g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(x + 3 * s, y + 1, 8 * s, 3 * s, 0, 0, TAU); g.fill(); g.fillStyle = '#6c7664'; g.beginPath(); g.roundRect(x - 6 * s, y - 17 * s, 12 * s, 17 * s, 4 * s); g.fill(); g.fillStyle = '#98a28a'; g.beginPath(); g.roundRect(x - 6 * s, y - 17 * s, 7 * s, 17 * s, 4 * s); g.fill(); g.fillStyle = '#ffc860'; g.fillRect(x - 4 * s, y - 11 * s, 3 * s, 1.6 * s); g.fillRect(x + 1 * s, y - 11 * s, 3 * s, 1.6 * s); g.fillStyle = '#4a7a3a'; g.fillRect(x - 6 * s, y - 18 * s, 12 * s, 3 * s) };
    if (MAPAS.selva) { sembrar('selva', 52, 150, (x, y, s) => rnd2() < .14 ? idolo(x, y, s) : ceiba(x, y, s)); const [sx, sy] = SITIO.selva; for (let k = 0; k < 7; k++) { g.fillStyle = 'rgba(225,245,232,.2)'; g.beginPath(); g.ellipse(sx + (rnd2() - .5) * 230, sy + (rnd2() - .5) * 170, 46 + rnd2() * 30, 8 + rnd2() * 5, 0, 0, TAU); g.fill() } }
    // desierto de cristal negro: dunas con luz de un lado, esquirlas moradas y obeliscos con punta de oro
    if (MAPAS.cristalnegro) { const [dx, dy] = SITIO.cristalnegro; for (let k = 0; k < 15; k++) { const x = dx + (rnd2() - .5) * 240, y = dy + (rnd2() - .5) * 190, w = 22 + rnd2() * 26; g.fillStyle = 'rgba(120,66,44,.32)'; g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x - w * .1, y - w * .52, x + w, y); g.quadraticCurveTo(x, y + w * .1, x - w, y); g.fill(); g.fillStyle = 'rgba(255,226,178,.55)'; g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x - w * .3, y - w * .44, x - w * .04, y - w * .27); g.quadraticCurveTo(x - w * .2, y - w * .02, x - w, y); g.fill() }
      const vidrioM = (x, y, s) => { g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(x + 3 * s, y + 1, 10 * s, 3 * s, 0, 0, TAU); g.fill(); for (const [o, H, w, i] of [[-6, 11, 3, -3], [6, 13, 3.2, 3], [0, 22, 4.4, .6]]) { g.fillStyle = '#1a1230'; g.beginPath(); g.moveTo(x + (o - w) * s, y); g.lineTo(x + (o + i) * s, y - H * s); g.lineTo(x + (o + w) * s, y); g.closePath(); g.fill(); g.fillStyle = '#8468c8'; g.beginPath(); g.moveTo(x + (o - w) * s, y); g.lineTo(x + (o + i) * s, y - H * s); g.lineTo(x + (o - w * .1) * s, y); g.closePath(); g.fill() } };
      const obeM = (x, y, s) => { g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(x + 5 * s, y + 1, 9 * s, 2.6 * s, 0, 0, TAU); g.fill(); g.fillStyle = '#4a3a58'; g.beginPath(); g.moveTo(x - 4 * s, y); g.lineTo(x - 2.6 * s, y - 24 * s); g.lineTo(x + 2.6 * s, y - 24 * s); g.lineTo(x + 4 * s, y); g.closePath(); g.fill(); g.fillStyle = '#7a6490'; g.beginPath(); g.moveTo(x - 4 * s, y); g.lineTo(x - 2.6 * s, y - 24 * s); g.lineTo(x - .2 * s, y - 24 * s); g.lineTo(x - .4 * s, y); g.closePath(); g.fill(); g.fillStyle = '#f0b848'; g.beginPath(); g.moveTo(x - 2.8 * s, y - 24 * s); g.lineTo(x, y - 30 * s); g.lineTo(x + 2.8 * s, y - 24 * s); g.closePath(); g.fill() };
      sembrar('cristalnegro', 34, 140, (x, y, s) => rnd2() < .16 ? obeM(x, y, s) : vidrioM(x, y, s)) }
    // mar de ceniza helada: placas de hielo, témpanos, corales negros y rojos, un galeón escorado y el faro
    if (MAPAS.corona) { const ar = (x, y, s) => { g.fillStyle = 'rgba(40,40,20,.25)'; g.beginPath(); g.ellipse(x + 3 * s, y + 1, 8 * s, 2.6 * s, 0, 0, TAU); g.fill(); g.strokeStyle = '#e8e0d0'; g.lineWidth = 2.2 * s; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 9 * s); g.stroke(); for (const [a, b, r, c] of [[-4, -11, 5, '#b87c20'], [4, -11, 5, '#c88c28'], [0, -15, 6, '#e8b840'], [-1.5, -17, 3, '#fae48c']]) { g.fillStyle = c; g.beginPath(); g.arc(x + a * s, y + b * s, r * s, 0, TAU); g.fill() } };
      const pu = (x, y, s) => { g.fillStyle = 'rgba(40,40,20,.25)'; g.beginPath(); g.ellipse(x + 3 * s, y + 1, 9 * s, 2.8 * s, 0, 0, TAU); g.fill(); g.fillStyle = '#8c7e68'; g.beginPath(); g.moveTo(x - 7 * s, y); g.lineTo(x, y - 30 * s); g.lineTo(x + 7 * s, y); g.fill(); g.fillStyle = '#e4d8c0'; g.beginPath(); g.moveTo(x - 7 * s, y); g.lineTo(x, y - 30 * s); g.lineTo(x - .5 * s, y); g.fill(); g.strokeStyle = '#d8a040'; g.lineWidth = 2 * s; g.beginPath(); g.moveTo(x - 5 * s, y - 9 * s); g.lineTo(x + 5 * s, y - 9 * s); g.stroke() };
      sembrar('corona', 40, 128, (x, y, s) => rnd2() < .74 ? ar(x, y, s) : pu(x, y, s * .9)); const [x, y] = [SITIO.corona[0] - 62, SITIO.corona[1] - 58]; g.fillStyle = 'rgba(40,40,20,.3)'; g.beginPath(); g.ellipse(x, y + 2, 26, 7, 0, 0, TAU); g.fill(); g.fillStyle = '#d8a040'; g.strokeStyle = '#7a5420'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x - 22, y); g.lineTo(x - 27, y - 24); g.lineTo(x - 13, y - 13); g.lineTo(x, y - 33); g.lineTo(x + 13, y - 13); g.lineTo(x + 27, y - 24); g.lineTo(x + 22, y); g.closePath(); g.fill(); g.stroke(); for (const [a, b, c] of [[-27, -26, '#fff0c0'], [0, -35, '#fff0c0'], [27, -26, '#fff0c0'], [-11, -5, '#5a84e0'], [0, -5, '#e07a6a'], [11, -5, '#5a84e0']]) { g.fillStyle = c; g.beginPath(); g.arc(x + a, y + b, 3, 0, TAU); g.fill() } }
    if (MAPAS.marhelado) { const [dx, dy] = SITIO.marhelado; g.strokeStyle = 'rgba(240,252,255,.6)'; g.lineWidth = 1.4; for (let q = 0; q < 26; q++) { let a = rnd2() * TAU, d = rnd2() * 120, x = dx + Math.cos(a) * d, y = dy + Math.sin(a) * d * .8; g.beginPath(); g.moveTo(x, y); a = rnd2() * TAU; for (let k = 0; k < 4; k++) { a += (rnd2() - .5) * 1.1; x += Math.cos(a) * 9; y += Math.sin(a) * 6; g.lineTo(x, y) } g.stroke() }
      const temp = (x, y, s) => { g.fillStyle = 'rgba(20,50,64,.25)'; g.beginPath(); g.ellipse(x + 3 * s, y + 1, 9 * s, 2.8 * s, 0, 0, TAU); g.fill(); g.fillStyle = '#4c92a6'; g.beginPath(); g.moveTo(x - 7 * s, y); g.lineTo(x - 3 * s, y - 13 * s); g.lineTo(x + s, y - 17 * s); g.lineTo(x + 7 * s, y); g.closePath(); g.fill(); g.fillStyle = '#dcf2f4'; g.beginPath(); g.moveTo(x - 7 * s, y); g.lineTo(x - 3 * s, y - 13 * s); g.lineTo(x + s, y - 17 * s); g.lineTo(x - .4 * s, y); g.closePath(); g.fill() };
      const cor = (x, y, s, c) => { g.fillStyle = 'rgba(20,50,64,.25)'; g.beginPath(); g.ellipse(x + 2 * s, y + 1, 6 * s, 2 * s, 0, 0, TAU); g.fill(); g.strokeStyle = c; g.lineCap = 'round'; const r = (x, y, a, L, n) => { const u = x + Math.cos(a) * L, v = y + Math.sin(a) * L; g.lineWidth = (n + 1) * .95 * s; g.beginPath(); g.moveTo(x, y); g.lineTo(u, v); g.stroke(); if (n) for (const d of [-.5, .5]) r(u, v, a + d, L * .74, n - 1) }; r(x, y, -1.57, 6 * s, 3) };
      sembrar('marhelado', 36, 132, (x, y, s) => { const q = rnd2(); q < .5 ? temp(x, y, s) : cor(x, y, s * 1.1, q < .74 ? '#a03848' : q < .88 ? '#3c3648' : '#c08440') });
      const bx = dx - 34, by = dy - 52; g.fillStyle = 'rgba(20,50,64,.3)'; g.beginPath(); g.ellipse(bx, by + 5, 34, 6, 0, 0, TAU); g.fill(); g.save(); g.translate(bx, by); g.rotate(-.12); g.strokeStyle = '#4a362a'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(-3, -4); g.lineTo(-3, -46); g.moveTo(-17, -37); g.lineTo(11, -39); g.moveTo(24, -9); g.lineTo(38, -17); g.stroke(); g.fillStyle = '#34323e'; g.beginPath(); g.moveTo(-16, -37); g.lineTo(10, -39); g.lineTo(8, -21); g.lineTo(3, -27); g.lineTo(-2, -16); g.lineTo(-7, -25); g.lineTo(-13, -19); g.closePath(); g.fill(); g.fillStyle = '#6e5240'; g.beginPath(); g.moveTo(-28, -16); g.lineTo(-24, 5); g.lineTo(18, 5); g.quadraticCurveTo(27, 0, 29, -12); g.lineTo(16, -7); g.lineTo(-14, -7); g.lineTo(-15, -17); g.closePath(); g.fill(); g.fillStyle = '#ffc87a'; g.fillRect(-24, -12, 4, 4); g.restore(); g.fillStyle = '#d8eef2'; for (const q of [-26, -10, 7, 22]) { g.beginPath(); g.moveTo(bx + q - 7, by + 8); g.lineTo(bx + q - 1, by - 1); g.lineTo(bx + q + 8, by + 8); g.fill() }
      const fx = dx + 62, fy = dy - 40, ha = g.createRadialGradient(fx, fy - 37, 2, fx, fy - 37, 24); ha.addColorStop(0, 'rgba(255,214,130,.9)'); ha.addColorStop(1, 'rgba(255,190,110,0)'); g.fillStyle = ha; g.beginPath(); g.arc(fx, fy - 37, 24, 0, TAU); g.fill(); for (let k = 0; k < 5; k++) { g.fillStyle = k % 2 ? '#b04c40' : '#ece6dc'; const w = 7 - k * .7; g.beginPath(); g.moveTo(fx - w, fy - k * 6.4); g.lineTo(fx + w, fy - k * 6.4); g.lineTo(fx + w - .7, fy - k * 6.4 - 6.6); g.lineTo(fx - w + .7, fy - k * 6.4 - 6.6); g.fill() } g.fillStyle = '#ffe0a0'; g.fillRect(fx - 2.6, fy - 39, 5.2, 6); g.fillStyle = '#8a3a34'; g.beginPath(); g.moveTo(fx - 5, fy - 39); g.lineTo(fx, fy - 46); g.lineTo(fx + 5, fy - 39); g.fill() }
    // tierras del eclipse: arces rojos en penumbra, lajas de luna y el sol negro colgado sobre el valle
    if (MAPAS.eclipse) { const [dx, dy] = SITIO.eclipse; const so = g.createRadialGradient(dx, dy, 20, dx, dy, 190); so.addColorStop(0, 'rgba(60,36,96,.36)'); so.addColorStop(1, 'rgba(60,36,96,0)'); g.fillStyle = so; g.beginPath(); g.arc(dx, dy, 190, 0, TAU); g.fill();
      const arceM = (x, y, s, c) => { g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(x + 3 * s, y + 1, 9 * s, 3 * s, 0, 0, TAU); g.fill(); g.strokeStyle = '#2e2438'; g.lineWidth = 2.4 * s; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - 2 * s, y - 5 * s, x + s, y - 11 * s); g.stroke(); for (const [ox, oy, r] of [[-6, -11, 5], [6.5, -12, 5.2], [.5, -16, 6.6]]) { g.fillStyle = c[0]; g.beginPath(); g.ellipse(x + ox * s, y + oy * s, r * s, r * .74 * s, 0, 0, TAU); g.fill() } g.fillStyle = c[1]; for (const [ox, oy, r] of [[-7.4, -12.6, 2.8], [5, -14, 3], [-1.4, -18.4, 3.8]]) { g.beginPath(); g.ellipse(x + ox * s, y + oy * s, r * s, r * .7 * s, 0, 0, TAU); g.fill() } };
      const lajaM = (x, y, s) => { g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(x + 4 * s, y + 1, 7 * s, 2.4 * s, 0, 0, TAU); g.fill(); g.fillStyle = '#5a566e'; g.beginPath(); g.moveTo(x - 4.4 * s, y); g.lineTo(x - 2 * s, y - 19 * s); g.lineTo(x + 4 * s, y - 21 * s); g.lineTo(x + 4.6 * s, y); g.closePath(); g.fill(); g.fillStyle = '#8c88a4'; g.beginPath(); g.moveTo(x - 4.4 * s, y); g.lineTo(x - 2 * s, y - 19 * s); g.lineTo(x + .6 * s, y - 20 * s); g.lineTo(x, y); g.closePath(); g.fill(); g.fillStyle = '#ffdca4'; g.beginPath(); g.arc(x + .6 * s, y - 13 * s, 1.7 * s, 0, TAU); g.fill() };
      sembrar('eclipse', 40, 140, (x, y, s) => { const q = rnd2(); q < .14 ? lajaM(x, y, s) : arceM(x, y, s, q < .5 ? ['#8a2a40', '#d8605a'] : q < .78 ? ['#b0502c', '#eca458'] : ['#5e2044', '#b04a68']) });
      const cx = dx - 4, cy = dy - 74, ha = g.createRadialGradient(cx, cy, 14, cx, cy, 44); ha.addColorStop(0, 'rgba(255,214,150,.85)'); ha.addColorStop(1, 'rgba(255,170,120,0)'); g.fillStyle = ha; g.beginPath(); g.arc(cx, cy, 44, 0, TAU); g.fill(); g.fillStyle = '#e8b45c'; for (let k = 0; k < 18; k++) { const a = k / 18 * TAU, L = k % 2 ? 32 : 26; g.beginPath(); g.moveTo(cx + Math.cos(a - .09) * 19, cy + Math.sin(a - .09) * 19); g.lineTo(cx + Math.cos(a) * L, cy + Math.sin(a) * L); g.lineTo(cx + Math.cos(a + .09) * 19, cy + Math.sin(a + .09) * 19); g.fill() } g.fillStyle = '#ffeccc'; g.beginPath(); g.arc(cx, cy, 19, 0, TAU); g.fill(); g.fillStyle = '#120c1e'; g.beginPath(); g.arc(cx, cy, 16.6, 0, TAU); g.fill() }
    // islas de Aeris: islotes con roca colgando, árboles de nube y un mar de nubes debajo
    if (MAPAS.aeris) { const [ax, ay] = SITIO.aeris; g.fillStyle = 'rgba(244,250,255,.55)'; for (let k = 0; k < 26; k++) { g.beginPath(); g.ellipse(ax + (rnd2() - .5) * 330, ay + 26 + (rnd2() - .5) * 150, 30 + rnd2() * 34, 9 + rnd2() * 8, 0, 0, TAU); g.fill() }
      const nubalM = (x, y, s, c) => { g.fillStyle = '#e8e0e4'; g.fillRect(x - 1.4 * s, y - 9 * s, 2.8 * s, 9 * s); for (const [dx, dy, r] of [[-5, -12, 5], [5, -12, 5], [0, -16, 6.4]]) { g.fillStyle = c; g.beginPath(); g.arc(x + dx * s, y + dy * s, r * s, 0, TAU); g.fill() } g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(x - 1.6 * s, y - 18 * s, 3.4 * s, 0, TAU); g.fill() };
      for (const [dx, dy, w] of [[-104, -34, 34], [96, -46, 30], [-70, 44, 40], [84, 40, 36], [0, 0, 62]]) { const x = ax + dx, y = ay + dy, h = w * .36; g.fillStyle = '#8c88a0'; g.beginPath(); g.moveTo(x - w, y); g.lineTo(x - w * .55, y + h * 1.7); g.lineTo(x - w * .1, y + h * 3); g.lineTo(x + w * .4, y + h * 1.6); g.lineTo(x + w, y); g.closePath(); g.fill(); g.fillStyle = '#c4c0d2'; g.beginPath(); g.moveTo(x - w, y); g.lineTo(x - w * .55, y + h * 1.7); g.lineTo(x - w * .1, y + h * 3); g.lineTo(x - w * .16, y); g.closePath(); g.fill(); g.fillStyle = '#6fa468'; g.beginPath(); g.ellipse(x, y, w, h, 0, 0, TAU); g.fill(); g.fillStyle = '#9cc886'; g.beginPath(); g.ellipse(x, y - h * .14, w * .92, h * .8, 0, 0, TAU); g.fill();
        nubalM(x - w * .5, y, w / 40, '#f0a8c0'); nubalM(x + w * .52, y + 2, w / 44, '#e8c060') }
      g.fillStyle = '#f0ecf4'; g.fillRect(ax - 13, ay - 20, 3, 18); g.fillRect(ax - 3, ay - 20, 3, 18); g.fillRect(ax + 7, ay - 20, 3, 18); g.fillRect(ax - 17, ay - 3, 31, 4); g.fillStyle = '#4a7ad0'; g.beginPath(); g.arc(ax - 1.5, ay - 20, 15, Math.PI, 0); g.fill(); g.fillStyle = '#f0c050'; g.fillRect(ax - 2.6, ay - 41, 2.4, 7);
      g.fillStyle = 'rgba(250,253,255,.6)'; for (let k = 0; k < 12; k++) { g.beginPath(); g.ellipse(ax + (rnd2() - .5) * 270, ay + 58 + rnd2() * 34, 24 + rnd2() * 26, 7 + rnd2() * 6, 0, 0, TAU); g.fill() } }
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
    if (MAPAS.ciudadela) entrada('ciudadela', '#a8703a', '#1c120a', (x, y) => { g.strokeStyle = '#ffd89a'; g.lineWidth = 3; g.beginPath(); g.arc(x, y - 10, 6, 0, TAU); g.stroke(); g.fillStyle = '#5ae0e8'; g.beginPath(); g.arc(x, y - 10, 3, 0, TAU); g.fill() });
    if (MAPAS.santuario) entrada('santuario', '#6c7a5a', '#141a10', (x, y) => { g.strokeStyle = '#6a4a30'; g.lineWidth = 4; g.lineCap = 'round'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x + s * 4, y - 22); g.quadraticCurveTo(x + s * 20, y - 14, x + s * 17, y + 4); g.quadraticCurveTo(x + s * 15, y + 14, x + s * 24, y + 21); g.stroke() } g.fillStyle = '#ffc860'; g.beginPath(); g.ellipse(x, y - 11, 4, 6, 0, 0, TAU); g.fill() });
    if (MAPAS.trono) entrada('trono', '#c8b48c', '#1c2c58', (x, y) => { g.fillStyle = '#d8c8a4'; for (const s of [-1, 1]) { g.fillRect(x + s * 21 - 5, y - 26, 10, 46); g.fillStyle = '#d8a040'; g.fillRect(x + s * 21 - 7, y - 29, 14, 5); g.fillStyle = '#d8c8a4' } g.strokeStyle = '#e8b850'; g.lineWidth = 2; for (let k = 0; k < 9; k++) { const a = Math.PI + k / 8 * Math.PI, L = k % 2 ? 22 : 28; g.beginPath(); g.moveTo(x + Math.cos(a) * 13, y - 22 + Math.sin(a) * 13); g.lineTo(x + Math.cos(a) * L, y - 22 + Math.sin(a) * L); g.stroke() } g.fillStyle = '#ffe0a0'; g.beginPath(); g.arc(x, y - 22, 11, 0, TAU); g.fill(); g.fillStyle = '#d8a040'; g.beginPath(); g.moveTo(x - 7, y - 18); g.lineTo(x - 8, y - 27); g.lineTo(x - 3, y - 23); g.lineTo(x, y - 30); g.lineTo(x + 3, y - 23); g.lineTo(x + 8, y - 27); g.lineTo(x + 7, y - 18); g.closePath(); g.fill() });
    if (MAPAS.catedral) entrada('catedral', '#4a727c', '#08222c', (x, y) => { g.fillStyle = '#38606c'; for (const s of [-1, 1]) { g.fillRect(x + s * 21 - 6, y - 22, 12, 42); g.beginPath(); g.moveTo(x + s * 21 - 8, y - 22); g.lineTo(x + s * 21, y - 48); g.lineTo(x + s * 21 + 8, y - 22); g.fill() } g.fillStyle = '#8aa8ac'; g.beginPath(); g.arc(x, y - 23, 12, 0, TAU); g.fill(); g.fillStyle = '#4ac0b8'; g.beginPath(); g.arc(x, y - 23, 9.6, 0, TAU); g.fill(); g.strokeStyle = '#d8f4f0'; g.lineWidth = 1.2; for (let k = 0; k < 4; k++) { const a = k * Math.PI / 4; g.beginPath(); g.moveTo(x + Math.cos(a) * 9.6, y - 23 + Math.sin(a) * 9.6); g.lineTo(x - Math.cos(a) * 9.6, y - 23 - Math.sin(a) * 9.6); g.stroke() } g.fillStyle = '#f0ecf4'; g.beginPath(); g.arc(x, y - 23, 3, 0, TAU); g.fill() });
    if (MAPAS.bastion) entrada('bastion', '#4e4870', '#0c0818', (x, y) => { g.fillStyle = '#3a3458'; for (const s of [-1, 1]) { g.fillRect(x + s * 22 - 6, y - 26, 12, 46); g.beginPath(); g.moveTo(x + s * 22 - 8, y - 26); g.lineTo(x + s * 22, y - 44); g.lineTo(x + s * 22 + 8, y - 26); g.fill(); g.fillStyle = '#c0a0ff'; g.fillRect(x + s * 22 - 2, y - 14, 4, 9); g.fillStyle = '#3a3458' } g.fillStyle = '#ffdca4'; g.beginPath(); g.arc(x, y - 22, 11, 0, TAU); g.fill(); g.fillStyle = '#0c0818'; g.beginPath(); g.arc(x, y - 22, 9, 0, TAU); g.fill() });
    if (MAPAS.tumba) entrada('tumba', '#b88a5c', '#1a0e14', (x, y) => { g.strokeStyle = '#8a5c3c'; g.lineWidth = 1.6; for (const d of [-8, 2, 11]) { g.beginPath(); g.moveTo(x - 23 + Math.abs(d + 8) * -.1, y + d); g.lineTo(x + 23, y + d); g.stroke() } g.fillStyle = '#1a0e14'; g.fillRect(x - 9, y + 2, 18, 18); g.fillStyle = '#ffc04a'; g.beginPath(); g.arc(x, y - 24, 9, 0, TAU); g.fill(); g.strokeStyle = '#ffd98a'; g.lineWidth = 2.2; for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; g.beginPath(); g.moveTo(x + Math.cos(a) * 11.5, y - 24 + Math.sin(a) * 11.5); g.lineTo(x + Math.cos(a) * 16, y - 24 + Math.sin(a) * 16); g.stroke() } g.strokeStyle = '#4a2410'; g.lineWidth = 2; g.beginPath(); g.arc(x, y - 27, 6, .3, Math.PI - .3); g.stroke() });
    if (MAPAS.observatorio) entrada('observatorio', '#4a5a9c', '#0c1230', (x, y) => { g.fillStyle = '#7a90d8'; g.beginPath(); g.arc(x, y - 14, 17, Math.PI, 0); g.fill(); g.strokeStyle = '#f0c050'; g.lineWidth = 2.4; g.beginPath(); g.arc(x, y - 14, 17, Math.PI, 0); g.lineTo(x - 17, y - 14); g.stroke(); g.lineWidth = 5; g.strokeStyle = '#e8c060'; g.beginPath(); g.moveTo(x + 2, y - 20); g.lineTo(x + 20, y - 38); g.stroke() });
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
    // rosa de los vientos y marco
    { const x = 110, y = 160; g.save(); g.translate(x, y); g.fillStyle = 'rgba(250,236,200,.9)'; for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(0, -42); g.lineTo(7, 0); g.lineTo(-7, 0); g.closePath(); g.fill() }
      g.rotate(Math.PI / 4); g.fillStyle = 'rgba(250,236,200,.55)'; for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(0, -26); g.lineTo(5, 0); g.lineTo(-5, 0); g.closePath(); g.fill() } g.restore();
      g.font = '800 18px Asap,sans-serif'; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = 'rgba(16,10,4,.8)'; g.strokeText('N', x, y - 50); g.fillStyle = '#fff6de'; g.fillText('N', x, y - 50) }
    cv._k = llave; mundoCv = cv; return cv;
  }

  return { foto, ini, bono, barra, subioNivel, avisos, pend, abrir, cerrar, toggle, mapa: () => abrir('zona'), mundo: () => abrir('mundo'), habilidades: () => abrir('hab'), atributos: () => abrir('attr'), _t: { recomendado, MAXS, todas: () => Object.values(idx()), ptsTotal, costo, libres, ptsHab, estado, nodo, cadena, aprender } };
})();
