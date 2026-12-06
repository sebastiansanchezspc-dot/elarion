// ui/heroe.js — pantalla del Héroe (como en los MMO modernos): el personaje en 3D sobre un pedestal en el centro,
// 8 ranuras de equipo + 8 ranuras de apariencia (costume) a los lados, y a la derecha atributos, bolsa, refinado y encantamientos.
// Reglas: lo comprado es sólo apariencia (sin brillo ni poder); lo que brilla (rareza, refinado, auras) se gana jugando.
const HEROE = (() => {
  const F = FORJA;
  const GL = ['cabeza', 'cuerpo', 'manos', 'pies'], GR = ['arma', 'espalda', 'anillo', 'colgante'];
  const CAT = { full: { n: 'Traje', ico: 'tunica' }, cabeza: { n: 'Sombrero', ico: 'yelmo' }, cara: { n: 'Cara', ico: 'gema' }, boca: { n: 'Boca', ico: 'sello' },
    espalda: { n: 'Espalda', ico: 'alas' }, cola: { n: 'Cola', ico: 'espiritu' }, mascota: { n: 'Mascota', ico: 'garra' }, aura: { n: 'Aura', ico: 'halo' } };
  const AL = ['full', 'cabeza', 'cara', 'boca'], AR = ['espalda', 'cola', 'mascota', 'aura'];
  const SRC = { tienda: 'Tienda', evento: 'Evento', mazmorra: 'Mazmorra', logro: 'Logro' };
  const st = { on: false, modo: 'eq', tab: 'attr', bf: 'eq', flt: null, sel: null, op: null, res: null, enc: null, busy: false, cat: 'full', prev: null, pw: null };
  let H = null;
  const esc2 = s => typeof esc === 'function' ? esc(s) : String(s);
  const nf = n => Math.round(n).toLocaleString('es');
  const estilo = () => { try { return styleOf(S.cls) } catch (e) { return 'espada' } };

  // ---------------- apariencia (costume) ----------------
  const items = c => c === 'full' ? TRAJE_FULL : c === 'aura' ? AURAS : TRAJES[c].items;
  const actual = c => (c === 'full' ? S.o.traje : c === 'aura' ? S.o.aura : S.o['t_' + c]) || 'none';
  const origen = (c, it) => c === 'aura' ? 'logro' : it.src || 'tienda';
  const tuyo = (c, k) => k === 'none' || !!S.own[c + ':' + k] || G.prueba;
  function poner(c, k) { if (c === 'full') S.o.traje = k; else if (c === 'aura') S.o.aura = k; else S.o['t_' + c] = k; dressMe(); save() }

  // ---------------- utilidades de equipo ----------------
  const mejor = it => { const e = S.eq[it.s]; return !e || F.poderPieza(it) > F.poderPieza(e) };
  const corto = it => F.nombre(it).replace(/ (de|del) .*$/, '').replace(/ Astral$/, '');
  function slotVacio(s) { return `<div class="fj-card vacia">${F.ico(F.icono({ s, b: s === 'arma' ? estilo() : 'placas' }), '#fff')}</div>` }
  function slotEq(s, der) {
    const it = S.eq[s], up = S.inv.some(x => x.s === s && mejor(x)), on = it ? st.sel === it.u : st.flt === s;
    return `<button class="hx-slot${der ? ' der' : ''}${it ? '' : ' vac'}${on ? ' on' : ''}" data-a="slot" data-v="${s}" style="${it ? `--rc:${RAR[it.q].c}` : ''}">
      ${it ? F.card(it) : slotVacio(s)}${up ? '<i class="hx-up" title="Tienes algo mejor en la bolsa">▲</i>' : ''}
      <span><small>${F.SLOT_N[s]}</small><b>${it ? esc2(corto(it)) + (it.r ? ` <em>+${it.r}</em>` : '') : 'Vacío'}</b></span></button>`;
  }
  function slotAp(c, der) {
    const k = actual(c), it = items(c)[k] || { n: '—' }, gan = k !== 'none' && origen(c, it) !== 'tienda', col = c === 'aura' && it.c ? it.c : gan ? '#ffd77a' : '#dfe8ff';
    return `<button class="hx-slot ap${der ? ' der' : ''}${k === 'none' ? ' vac' : ''}${st.cat === c ? ' on' : ''}${gan ? ' gan' : ''}" data-a="cat" data-v="${c}" style="--rc:${col}">
      <div class="fj-card ${k === 'none' ? 'vacia' : 'q0'}" style="--tc:${col};--rc:${col}"><i class="fj-plate"></i>${F.ico(CAT[c].ico, col)}</div>
      <span><small>${CAT[c].n}</small><b>${k === 'none' ? 'Vacío' : esc2(it.n)}</b></span></button>`;
  }

  // ---------------- panel lateral ----------------
  function pAtributos() {
    const m = stats(), b = F.bonos(), rs = b.reson, eqN = F.SLOT_K.filter(s => S.eq[s]).length;
    const fil = [['ATQ', nf(m.atk), 'espada'], ['DEF', nf(m.def), 'escudo'], ['Vida', nf(m.hp), 'cruz'], ['Maná', nf(m.sp), 'estrella'],
      ['Crítico', (m.crit * 100).toFixed(1) + '%', 'estallido'], ['Ataques/s', (1 / m.aspd).toFixed(2), 'rayo'], ['Velocidad', '+' + Math.round((m.spd / SPEED - 1) * 100) + '%', 'bota']];
    const at = ['FUE', 'AGI', 'INT', 'VIT', 'DES'].filter(k => b[k] > 0);
    let h = `<div class="hx-stats">${fil.map(([k, v, ic]) => `<div><span class="hx-si">${F.ico(ic, '#cfe0ff')}</span><small>${k}</small><b>${v}</b></div>`).join('')}</div>`;
    if (at.length) h += `<div class="hx-h">Atributos del equipo</div><div class="hx-chips">${at.map(k => `<span>${k} <b>+${Math.round(b[k])}</b></span>`).join('')}</div>`;
    // resonancia de refinado
    const sig = rs.tiers.find(x => x.r > rs.min) || null;
    h += `<div class="hx-h">Resonancia de refinado <small>todo el equipo a +N</small></div><div class="hx-res">${rs.tiers.map((x, i) => `<div class="${i <= rs.t ? 'ok' : sig === x ? 'sig' : ''}"><i>+${x.r}</i><span>ATQ +${Math.round(x.atk * 100)}% · DEF +${Math.round(x.def * 100)}% · Vida +${Math.round(x.hp * 100)}%</span></div>`).join('')}</div>`;
    if (sig) { const n = F.SLOT_K.filter(s => S.eq[s] && S.eq[s].r >= sig.r).length; h += `<div class="hx-prog"><i style="width:${n / 8 * 100}%"></i><span>${n}/8 piezas a +${sig.r}${eqN < 8 ? ' · te faltan ranuras por llenar' : ''}</span></div>` }
    // conjuntos
    h += `<div class="hx-h">Conjuntos de forja</div>`;
    h += b.sets.length ? b.sets.map(x => `<div class="hx-set" style="--tc:${x.E.c}"><b>${esc2(x.E.set)}</b><span>${x.n}/8</span><div>${[3, 5, 8].map(n => `<i class="${x.n >= n ? 'ok' : ''}">${n}</i>`).join('')}</div></div>`).join('')
      : '<p class="hx-p">Lleva 3 o más piezas de la misma etapa para activar su conjunto.</p>';
    return h;
  }
  function pBolsa() {
    const tabs = [['eq', 'Equipo'], ['obj', 'Objetos'], ['mat', 'Materiales']].map(([k, n]) => `<button class="${st.bf === k ? 'on' : ''}" data-a="bf" data-v="${k}">${n}</button>`).join('');
    let h = `<div class="hx-sub">${tabs}<span>${S.inv.length}/${F.BAG}</span></div>`;
    if (st.bf === 'eq') {
      const L = S.inv.filter(it => !st.flt || it.s === st.flt);
      h += `<div class="hx-tools">${st.flt ? `<button class="hx-flt" data-a="flt">${F.SLOT_N[st.flt]} ✕</button>` : '<small>Toca una pieza para verla y compararla.</small>'}<button class="fj-mini" data-a="ord">Ordenar</button></div>`;
      h += `<div class="hx-bag">${L.map(it => `<button class="hx-bi${st.sel === it.u ? ' on' : ''}" data-a="sel" data-v="${it.u}">${F.card(it)}${mejor(it) ? '<i class="hx-up">▲</i>' : ''}</button>`).join('')}
        ${Array.from({ length: Math.max(0, 20 - L.length) }, () => '<i class="hx-bi vac"></i>').join('')}</div>`;
      if (!L.length) h += `<p class="hx-p">${st.flt ? 'No tienes piezas de ' + F.SLOT_N[st.flt].toLowerCase() + ' en la bolsa. Fórjalas con Torvald o cázalas.' : 'Tu bolsa no tiene equipo.'}</p>`;
    } else if (st.bf === 'obj') {
      h += `<div class="hx-list">${[['pocion', 'Poción Roja', S.pots, 'cura 35% · tecla F', 'pot'], ['alas', 'Pluma de Regreso', S.plR, 'vuelve a ' + MAPAS[S.save].n, 'plr'], ['alas', 'Pluma Errante', S.plE, 'salto al azar en este mapa', 'ple']]
        .map(([ic, n, c, d, a]) => `<div class="hx-li"><div class="fj-card q0" style="--tc:#9fb6d8;--rc:#d9d9d9"><i class="fj-plate"></i>${F.ico(ic, '#ffd34a')}<b class="fj-ref">${c}</b></div><span><b>${n}</b><small>${esc2(d)}</small></span><button class="fj-btn${c ? '' : ' dis'}" data-a="${a}">Usar</button></div>`).join('')}</div>`;
    } else {
      const L = Object.entries(S.mats).filter(([, n]) => n > 0);
      h += L.length ? `<div class="hx-mats">${L.map(([k, n]) => `<div title="${esc2((MATS[k] && MATS[k].d) || '')}">${F.orb(k)}<span><b>${esc2(F.matN(k))}</b><small>×${n}</small></span></div>`).join('')}</div>` : '<p class="hx-p">Vacía. Caza monstruos: el botín se recoge solo.</p>';
    }
    return h;
  }
  // pista de refinado: 15 marcas, las de brillo (7+) y chispas (10+) se ven distintas
  const pista = r => `<div class="hx-pista">${Array.from({ length: F.MAXR }, (_, i) => `<i class="${i < r ? 'ok' : ''} ${i >= 9 ? 'r3' : i >= 6 ? 'r2' : ''}"></i>`).join('')}</div>`;
  function pRefinar(it) {
    const c = F.refCosto(it), max = it.r >= F.MAXR, ok = !max && S.z >= c.z && F.has('temple') >= c.p, nx = Object.assign({}, it, { r: Math.min(F.MAXR, it.r + 1) });
    const R0 = st.res && st.res.u === it.u ? st.res : null;
    let h = `<div class="hx-op ref${R0 ? (R0.ok ? ' exito' : ' fallo') : ''}">`;
    if (R0) h += `<div class="hx-flash">${R0.ok ? `¡Éxito! <b>+${it.r}</b>` : `Falló · +${Math.round(R0.base * 50)}% de Fervor`}</div>`;
    h += `<div class="hx-refrow"><div class="hx-gauge${st.busy ? ' gira' : ''}" style="--b:${Math.round(c.base * 100)}%;--f:${Math.round(c.ch * 100)}%"><div><b>${max ? 'MAX' : Math.round(c.ch * 100) + '%'}</b><small>${max ? 'refinado' : 'de éxito'}</small></div></div>
      <div class="hx-refto"><span>+${it.r}</span><i>➜</i><span class="nx">+${nx.r}</span>${pista(it.r)}
      ${max ? '' : `<div class="fj-fervor"><span>Fervor</span><i><b style="width:${Math.round((it.pf || 0) / .6 * 100)}%"></b></i><em>+${Math.round((it.pf || 0) * 100)}%</em></div>`}</div></div>`;
    if (!max) h += `<div class="fj-st">${F.filas(nx, it)}</div>
      ${req(S.z >= c.z, `${F.ico('moneda', '#ffd34a')} ${nf(c.z)} zeny`, nf(S.z))}${req(F.has('temple') >= c.p, `${F.orb('temple')} Piedra de Temple`, F.has('temple') + '/' + c.p)}
      <p class="hx-p">Nunca se rompe ni baja de nivel. Cada fallo suma Fervor al próximo intento. Desde +7 la pieza brilla.</p>
      <button class="fj-btn big${ok && !st.busy ? '' : ' dis'}" data-a="refinar">${F.ico('martillo', '#ffd34a')} Refinar a +${nx.r}</button>`;
    return h + '</div>';
  }
  function pEncantar(it) {
    const c = F.encCosto(it), ok = F.has('polvo') >= c.p && S.z >= c.z, P = st.enc && st.enc.u === it.u ? st.enc : null;
    const linea = e => e ? `<b style="color:${F.GRADO[e[2]].c}">${F.NOMK(e[0])} ${F.fmtK(e[0], e[1])}</b><small>${F.GRADO[e[2]].n}</small>` : '<small>Vacía</small>';
    let h = `<div class="hx-op enc">`;
    if (P) h += `<div class="hx-elige"><div class="hx-h">¿Qué línea te quedas? <small>ranura ${P.i + 1}</small></div>
      <div class="hx-vs"><div class="old">${linea(P.old)}<button class="fj-btn sec" data-a="encold">Conservar anterior</button></div><i>⇄</i>
      <div class="new" style="--gc:${F.GRADO[P.nuevo[2]].c}">${linea(P.nuevo)}<button class="fj-btn" data-a="encnew">Quedarme la nueva</button></div></div></div>`;
    h += Array.from({ length: F.ranuras(it) }, (_, i) => { const e = it.e[i];
      return `<div class="fj-slot" style="--gc:${e ? F.GRADO[e[2]].c : 'rgba(255,255,255,.3)'}"><i>${i + 1}</i><span>${linea(e)}</span><button class="fj-btn${ok && !P && !st.busy ? '' : ' dis'}" data-a="enc" data-v="${i}">${e ? 'Reescribir' : 'Encantar'}</button></div>` }).join('');
    h += `${req(F.has('polvo') >= c.p, `${F.orb('polvo')} Polvo Arcano`, F.has('polvo') + '/' + c.p)}${req(S.z >= c.z, `${F.ico('moneda', '#ffd34a')} ${nf(c.z)} zeny`, nf(S.z))}
      <div class="fj-odds">${[.6, .28, .1, .02].map((o, i) => `<i style="flex:${o};--rc:${F.GRADO[i].c}"><span>${F.GRADO[i].n} ${Math.round(o * 100)}%</span></i>`).join('')}</div>
      <p class="hx-p">Al reescribir eliges: quedarte la línea nueva o conservar la anterior.</p>`;
    return h + '</div>';
  }
  function req(ok, html, n) { return `<div class="fj-req${ok ? ' ok' : ''}"><i>${ok ? '✔' : '✖'}</i><span class="hx-rq">${html}</span><small>${n}</small></div>` }
  function pDetalle(x) {
    const it = x.it, cmp = x.eq ? null : S.eq[it.s], pw = F.poderPieza(it), d = cmp ? pw - F.poderPieza(cmp) : pw;
    let h = `<div class="hx-tools"><button class="hx-back" data-a="back">‹ Volver</button><span class="hx-pp">Poder ${nf(pw)}${x.eq ? '' : ` <em class="${d >= 0 ? 'up' : 'dn'}">${d >= 0 ? '▲' : '▼'}${nf(Math.abs(d))}</em>`}</span></div>`;
    h += F.ficha(it, cmp);
    h += `<div class="hx-acts">${x.eq ? `<button class="fj-btn sec" data-a="quitar" data-v="${it.s}">Quitar</button>` : `<button class="fj-btn" data-a="equip" data-v="${it.u}">Equipar</button>`}
      <button class="fj-btn sec${st.op === 'ref' ? ' act' : ''}" data-a="op" data-v="ref">${F.ico('martillo', '#ffd34a')} Refinar</button>
      <button class="fj-btn sec${st.op === 'enc' ? ' act' : ''}" data-a="op" data-v="enc">${F.ico('pergamino', '#d59bff')} Encantar</button></div>`;
    if (st.op === 'ref') h += pRefinar(it); else if (st.op === 'enc') h += pEncantar(it);
    return h;
  }
  function pApariencia() {
    const c = st.cat, L = items(c), k0 = actual(c), pv = st.prev && st.prev.c === c ? st.prev.k : null;
    let h = `<div class="hx-h">${CAT[c].n} <small>${c === 'aura' ? 'sólo por logros' : 'apariencia'}</small></div>
      <p class="hx-p">Lo de la tienda es sólo apariencia: no brilla ni da poder. Auras y piezas con brillo se ganan jugando. Toca algo para probártelo.</p>
      ${detalleAp(c, L, k0, pv)}<div class="hx-aps">${Object.entries(L).map(([k, it]) => { const o = origen(c, it), mio = tuyo(c, k), on = k0 === k, pr = pv === k;
        return `<button class="hx-ap${on ? ' on' : ''}${pr ? ' pr' : ''}${mio ? '' : ' lk'} o-${k === 'none' ? 'none' : o}" data-a="ap" data-v="${k}" style="${it.c ? '--ac:' + it.c : ''}">
          <b>${esc2(it.n)}</b><small>${k === 'none' ? 'Quitar' : on ? 'Puesto' : mio ? 'Tuyo' : o === 'tienda' ? '300 ✦' : '🔒 ' + SRC[o]}</small></button>` }).join('')}</div>`;
    h += `<label class="hx-chk"><input type="checkbox" data-a="prueba" ${G.prueba ? 'checked' : ''}> Modo prueba (ver todo sin desbloquear)</label>`;
    return h;
  }
  function detalleAp(c, L, k0, pv) {
    let h = ''; const sk = pv || k0, it = L[sk];
    if (it && sk !== 'none') {
      const o = origen(c, it), mio = tuyo(c, sk);
      h += `<div class="hx-apd"><b>${esc2(it.n)}</b><span class="hx-src s-${o}">${SRC[o]}</span><p>${esc2(it.d || '')}</p>`;
      if (pv) h += mio ? `<button class="fj-btn big" data-a="aput">Ponérmelo</button>` : o === 'tienda'
        ? `<button class="fj-btn big${S.cris >= 300 ? '' : ' dis'}" data-a="abuy">Comprar por 300 ✦ <small>(tienes ${S.cris})</small></button>` : `<p class="hx-lock">🔒 Se gana jugando. Te lo estás probando.</p>`;
      h += '</div>';
    }
    return h;
  }

  // ---------------- pintar ----------------
  function pintar() {
    if (!H) return; const x = st.sel && F.find(st.sel); if (st.sel && !x) { st.sel = null; st.op = null }
    const eq = st.modo === 'eq', cls = (ADV[S.cls] || CL[S.cls] || { n: '' }).n, pw = F.poderHeroe();
    const side = eq ? (st.tab === 'bag' ? (x ? pDetalle(x) : pBolsa()) : x ? pDetalle(x) : pAtributos()) : pApariencia();
    const ob = H.querySelector('.hx-body'), sy = ob ? ob.scrollTop : 0, sk = st.modo + st.tab + st.cat + st.bf + (st.sel || '');
    H.innerHTML = `<div class="hx-top">
        <div class="hx-modos"><button class="${eq ? 'on' : ''}" data-a="modo" data-v="eq">Equipo</button><button class="${eq ? '' : 'on'}" data-a="modo" data-v="ap">Apariencia</button></div>
        <div class="hx-cur"><span>${F.ico('moneda', '#ffd34a')}<b>${nf(S.z)}</b></span><span class="cr">✦<b>${nf(S.cris)}</b></span><span>${F.orb('temple')}<b>${F.has('temple')}</b></span><span>${F.orb('polvo')}<b>${F.has('polvo')}</b></span></div>
        <button class="hx-x" data-a="x" aria-label="Cerrar">×</button></div>
      <div class="hx-main">
        <div class="hx-col">${(eq ? GL : AL).map(s => eq ? slotEq(s) : slotAp(s)).join('')}</div>
        <div class="hx-stage" id="hxStage">
          <div class="hx-id"><b>${esc2(S.name)}</b><small>Nivel ${S.L} · ${esc2(cls)}</small></div>
          ${st.prev ? '<div class="hx-prueba">Probándote · no está puesto</div>' : ''}
          <div class="hx-pow"><small>PODER</small><b id="hxPow">${nf(st.pw == null ? pw : st.pw)}</b><i id="hxDelta"></i></div>
          <div class="hx-hint">Arrastra para girar</div>
        </div>
        <div class="hx-col der">${(eq ? GR : AR).map(s => eq ? slotEq(s, 1) : slotAp(s, 1)).join('')}</div>
        <aside class="hx-side">${eq ? `<div class="hx-tabs"><button class="${st.tab === 'attr' ? 'on' : ''}" data-a="tab" data-v="attr">Atributos</button><button class="${st.tab === 'bag' ? 'on' : ''}" data-a="tab" data-v="bag">Bolsa</button></div>` : ''}
          <div class="hx-body">${side}</div></aside>
      </div>`;
    if (sk === st.sk) { const nb = H.querySelector('.hx-body'); if (nb) nb.scrollTop = sy } st.sk = sk;
    poder(pw);
  }
  // el número de poder sube contando (y muestra cuánto cambió)
  let powA = null;
  function poder(pw) {
    const el = H.querySelector('#hxPow'); if (!el) return; const de = st.pw == null ? 0 : pw - st.pw, from = st.pw == null ? pw : st.pw; st.pw = pw;
    if (!de) return; const dl = H.querySelector('#hxDelta'); dl.textContent = (de > 0 ? '▲ ' : '▼ ') + nf(Math.abs(de)); dl.className = de > 0 ? 'up' : 'dn';
    cancelAnimationFrame(powA); const t0 = performance.now();
    const step = n => { const k = Math.min(1, (n - t0) / 700), e = 1 - Math.pow(1 - k, 3), v = H.querySelector('#hxPow'); if (v) v.textContent = nf(from + de * e); if (k < 1) powA = requestAnimationFrame(step) };
    powA = requestAnimationFrame(step); if (de > 0) destello();
  }

  // ---------------- acciones ----------------
  function clic(ev) {
    const b = ev.target.closest('[data-a]'); if (!b || !H.contains(b)) return; const a = b.dataset.a, v = b.dataset.v;
    if (a === 'prueba') { if (ev.type !== 'change') return; G.prueba = b.checked; return pintar() }
    if (ev.type !== 'click') return;
    if (a === 'x') return cerrar();
    if (a === 'modo') { st.modo = v; st.prev = null; modelo() }
    else if (a === 'tab') { st.tab = v; if (v === 'attr') st.sel = null; st.op = null }
    else if (a === 'slot') { const it = S.eq[v]; st.tab = 'bag'; st.bf = 'eq'; st.op = null; st.res = null; if (it) { st.sel = it.u; st.flt = v } else { st.sel = null; st.flt = v } }
    else if (a === 'sel') { st.sel = v; st.op = null; st.res = null }
    else if (a === 'back') { st.sel = null; st.op = null; st.res = null }
    else if (a === 'bf') { st.bf = v; st.sel = null }
    else if (a === 'flt') st.flt = null;
    else if (a === 'ord') S.inv.sort((x, y) => y.t - x.t || y.q - x.q || F.SLOT_K.indexOf(x.s) - F.SLOT_K.indexOf(y.s) || y.r - x.r);
    else if (a === 'equip') { const it = S.inv.find(i => i.u === v); F.equipar(v); if (it) { st.sel = it.u; pose(it.s) } }
    else if (a === 'quitar') { F.quitar(v); st.sel = null }
    else if (a === 'op') { st.op = st.op === v ? null : v; st.res = null }
    else if (a === 'refinar') return refinar();
    else if (a === 'enc') return encantar(+v);
    else if (a === 'encnew') { st.enc = null; destello() }
    else if (a === 'encold') { const P = st.enc; if (P) { const x = F.find(P.u); if (x) F.revertirEnc(x.it, P.i, P.old) } st.enc = null }
    else if (a === 'pot') drink();
    else if (a === 'plr' && S.plR) { S.plR--; const p = MAPAS[S.save].spawn; cerrar(); travel(S.save, p[0], p[1]); return }
    else if (a === 'ple' && S.plE) { S.plE--; const p = freeSpot(5); G.me.x = p.x; G.me.z = p.z; G.me.dest = null; G.tgt = null; cerrar(); heroFxEvent('blink', G.me.P, '#bfe4ff'); return }
    else if (a === 'cat') { st.cat = v; st.prev = null; modelo() }
    else if (a === 'ap') {
      const c = st.cat, it = items(c)[v];
      if (tuyo(c, v)) { st.prev = null; poner(c, v); destello() } else { st.prev = { c, k: v } }
      modelo();
    }
    else if (a === 'aput') { const P = st.prev; if (P && tuyo(P.c, P.k)) { poner(P.c, P.k); st.prev = null; destello() } }
    else if (a === 'abuy') { const P = st.prev; if (!P) return; const it = items(P.c)[P.k]; if (origen(P.c, it) !== 'tienda' || S.cris < 300) return;
      S.cris -= 300; S.own[P.c + ':' + P.k] = 1; log('Compraste ' + it.n + ' (apariencia).', 'loot'); poner(P.c, P.k); st.prev = null; destello() }
    else return;
    updHud(true); save(); pintar();
  }
  function refinar() {
    const x = F.find(st.sel); if (!x || st.busy) return; const it = x.it, c = F.refCosto(it);
    if (it.r >= F.MAXR || S.z < c.z || F.has('temple') < c.p) return;
    st.busy = true; st.res = null; pintar(); golpe();
    setTimeout(() => { st.busy = false; const r = F.refinarPieza(it); if (r) { st.res = { u: it.u, ok: r.ok, base: c.base }; if (r.ok) { destello(it.r >= 7 ? '#ffd34a' : null); pose(it.s) } }
      updHud(true); if (st.on) pintar() }, 850);
  }
  function encantar(i) {
    const x = F.find(st.sel); if (!x || st.busy || st.enc) return; const it = x.it;
    st.busy = true; pintar();
    setTimeout(() => { st.busy = false; const r = F.encantarPieza(it, i); if (r) { if (r.old) st.enc = { u: it.u, i, old: r.old, nuevo: r.nuevo }; destello(F.GRADO[r.nuevo[2]].c) }
      updHud(true); if (st.on) pintar() }, 650);
  }

  // ---------------- estudio 3D (pedestal, luces, partículas) ----------------
  let E3 = null, M = null, mKey = '', mTok = 0, yaw = .5, vYaw = 0, idle = 9, drag = null, zf = 1, t3 = 0;
  function tex(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t }
  function estudio() {
    if (E3) return E3;
    const sc = new T.Scene(), add = (m, ...p) => { m.position.set(...p); sc.add(m); return m };
    sc.background = tex(8, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0c1326'); gr.addColorStop(.55, '#151f38'); gr.addColorStop(1, '#06080f'); g.fillStyle = gr; g.fillRect(0, 0, w, h) });
    try { sc.environment = envMap() } catch (e) {}
    sc.add(new T.HemisphereLight(0xdfe8ff, 0x2a2238, .5));
    const key = new T.DirectionalLight(0xfff0dc, 1.55); key.position.set(2.6, 4.2, 3.6); sc.add(key);
    const rim = new T.DirectionalLight(0x8fb8ff, 1.7); rim.position.set(-3, 2.6, -3.2); sc.add(rim);
    const rim2 = new T.DirectionalLight(0xffc89a, .9); rim2.position.set(3.4, 1.6, -2.6); sc.add(rim2);
    const fill = new T.DirectionalLight(0xc8d8ff, .45); fill.position.set(-3, 1.2, 2.5); sc.add(fill);
    const add2 = o => ({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, ...o });
    // suelo oscuro que se desvanece
    const suelo = add(new T.Mesh(new T.CircleGeometry(9, 64), new T.MeshBasicMaterial({ map: tex(256, 256, (g) => { const r = g.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, 'rgba(40,52,84,.9)'); r.addColorStop(.35, 'rgba(22,30,52,.7)'); r.addColorStop(1, 'rgba(6,8,15,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256) }), transparent: true, depthWrite: false })), 0, -.01, 0);
    suelo.rotation.x = -Math.PI / 2;
    // pedestal de piedra oscura con borde de luz
    const piedra = new T.MeshStandardMaterial({ color: new T.Color('#1b2130').convertSRGBToLinear(), metalness: .55, roughness: .38 });
    add(new T.Mesh(new T.CylinderGeometry(1.06, 1.2, .2, 72), piedra), 0, .1, 0);
    add(new T.Mesh(new T.CylinderGeometry(.95, 1.02, .06, 72), new T.MeshStandardMaterial({ color: new T.Color('#2b3448').convertSRGBToLinear(), metalness: .7, roughness: .25 })), 0, .23, 0);
    const borde = add(new T.Mesh(new T.TorusGeometry(1.06, .016, 8, 128), new T.MeshBasicMaterial({ color: 0xffffff })), 0, .2, 0); borde.rotation.x = Math.PI / 2;
    const borde2 = add(new T.Mesh(new T.TorusGeometry(.98, .009, 6, 128), new T.MeshBasicMaterial({ color: 0xffffff })), 0, .262, 0); borde2.rotation.x = Math.PI / 2;
    const runa = add(new T.Mesh(new T.PlaneGeometry(1.9, 1.9), new T.MeshBasicMaterial(add2({ map: RUNE, opacity: .55 }))), 0, .266, 0); runa.rotation.x = -Math.PI / 2;
    const luzP = add(new T.Mesh(new T.PlaneGeometry(3.8, 3.8), new T.MeshBasicMaterial(add2({ map: GLOW, opacity: .35 }))), 0, .02, 0); luzP.rotation.x = -Math.PI / 2;
    // haz de luz que sube del pedestal
    const haz = add(new T.Mesh(new T.CylinderGeometry(.9, .98, 2.2, 48, 1, true), new T.MeshBasicMaterial(add2({ side: T.DoubleSide, opacity: .16,
      map: tex(4, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.6, 'rgba(255,255,255,.25)'); gr.addColorStop(1, 'rgba(255,255,255,1)'); g.fillStyle = gr; g.fillRect(0, 0, w, h) }) }))), 0, 1.36, 0);
    // halo grande detrás del personaje
    const halo = new T.Sprite(new T.SpriteMaterial(add2({ map: GLOW, opacity: .22 }))); halo.scale.set(6, 6, 1); add(halo, 0, 1.3, -1.8);
    // motas que suben
    const motas = []; for (let i = 0; i < 34; i++) { const s = new T.Sprite(new T.SpriteMaterial(add2({ map: GLOW, opacity: 0 }))); const a = Math.random() * 6.283, r = .4 + Math.random() * .62;
      s.userData = { a, r, y: Math.random() * 2.8, v: .25 + Math.random() * .45, z: .04 + Math.random() * .07 }; sc.add(s); motas.push(s) }
    const hold = new T.Group(); hold.position.y = .26; sc.add(hold);
    const cam3 = new T.PerspectiveCamera(26, 1, .1, 80);
    E3 = { sc, cam: cam3, hold, borde, borde2, runa, luzP, haz, halo, motas, col: new T.Color('#7fb6ff'), flash: 0, fcol: new T.Color('#ffffff'), box: { y0: 0, h: 1.9 } };
    return E3;
  }
  // color del pedestal: la etapa más alta que llevas (y oro si hay resonancia)
  function colorEtapa() { let t = -1; for (const s of F.SLOT_K) if (S.eq[s]) t = Math.max(t, S.eq[s].t); const rs = F.resonancia(); return rs.t >= 2 ? '#ffd77a' : t >= 0 ? F.ETAPAS[t].c : '#7fb6ff' }
  function destello(c) { if (!E3) return; E3.flash = 1; E3.fcol.set(c || colorEtapa()) }
  function golpe() { if (!M || !M.ent.P) return; try { play(M.ent, [[.25, { uaR: [-2.2, 0, -.3], laR: [-.6, 0, 0] }, 'o'], [.18, { uaR: [.4, 0, -.2], laR: [-.2, 0, 0], s: [.2, 0, 0] }, 'i']], '#ffd34a') } catch (e) {} }
  function pose(s) { if (!M || !M.ent.P) return; try { if (s === 'arma') play(M.ent, (COMBO[M.ent.P.style] || COMBO.espada)[0], M.ent.P.wcol); else play(M.ent, [[.3, { s: [-.12, 0, 0], hd: [-.15, 0, 0], uaL: [0, 0, .5], uaR: [0, 0, -.5] }, 'o'], [.35, {}, 'io']], '#fff') } catch (e) {} }
  async function modelo() {
    const o = Object.assign({}, S.o); if (st.prev) { const { c, k } = st.prev; if (c === 'full') o.traje = k; else if (c === 'aura') o.aura = k; else o['t_' + c] = k }
    const key = S.cls + JSON.stringify(o); if (key === mKey && M) return; mKey = key; const tk = ++mTok;
    let r; try { r = await buildChar(S.cls, o) } catch (e) { console.warn('heroe', e); return }
    if (tk !== mTok || !E3) return;
    if (M) E3.hold.remove(M.g);
    r.g.traverse(n => { if (n.isMesh) { n.castShadow = false; n.frustumCulled = false } });
    M = { g: r.g, ent: { P: r.P, ticks: r.ticks, x: 0, z: 0, mv: 0, walkPh: 0, blink: 2, face: 0 } }; E3.hold.add(r.g);
    r.g.updateMatrixWorld(true); const bb = new T.Box3().setFromObject(r.g); if (isFinite(bb.max.y)) { E3.box.h = Math.min(3.2, Math.max(1.4, bb.max.y - Math.max(0, bb.min.y))) }
    M.pop = 0;
  }
  const _c = new T.Color();
  function render(dt, t) {
    const E = estudio(), st0 = H && H.querySelector('#hxStage'); if (!st0) return R.render(scene, cam);
    const rc = st0.getBoundingClientRect(), W = innerWidth, Hh = innerHeight, cx = rc.left + rc.width / 2, cy = rc.top + rc.height * .47;
    t3 += dt;
    // giro: arrastre con inercia y vuelta lenta si no tocas nada
    if (!drag) { yaw += vYaw * dt; vYaw *= Math.pow(.04, dt); idle += dt; if (idle > 3) yaw += dt * .22 * Math.min(1, (idle - 3) / 2) }
    E.hold.rotation.y = yaw;
    // encuadre: el personaje ocupa ~80% del alto del escenario y el pedestal cabe a lo ancho
    const tn = Math.tan(T.MathUtils.degToRad(E.cam.fov / 2)), hgt = E.box.h + .55;
    let d = Math.max(hgt * Hh / (Math.max(120, rc.height) * .8 * 2 * tn), 2.15 * Hh / (Math.max(120, rc.width) * .96 * 2 * tn)) / zf;
    const ty = .26 + E.box.h * .5; E.cam.position.set(0, ty + d * .12, d); E.cam.lookAt(0, ty, 0);
    E.cam.aspect = W / Hh; E.cam.setViewOffset(W, Hh, W / 2 - cx, Hh / 2 - cy, W, Hh); E.cam.updateProjectionMatrix();
    // color y vida del pedestal
    _c.set(colorEtapa()); E.col.lerp(_c, Math.min(1, dt * 3)); E.flash = Math.max(0, E.flash - dt * 1.4);
    const fl = E.flash, cc = _c.copy(E.col).lerp(E.fcol, fl * .8);
    E.borde.material.color.copy(cc); E.borde2.material.color.copy(cc); E.runa.material.color.copy(cc); E.luzP.material.color.copy(cc); E.haz.material.color.copy(cc); E.halo.material.color.copy(cc);
    E.runa.rotation.z += dt * .12; E.runa.material.opacity = .45 + Math.sin(t3 * 1.6) * .08 + fl * .5; E.haz.material.opacity = .055 + Math.sin(t3 * .9) * .015 + fl * .3;
    E.luzP.material.opacity = .32 + fl * .5; E.halo.material.opacity = .2 + fl * .3; E.halo.scale.setScalar(6 + fl * 2.5);
    for (const s of E.motas) { const u = s.userData; u.y += u.v * dt * (1 + fl * 3); if (u.y > 3) { u.y = 0; u.a = Math.random() * 6.283 } u.a += dt * .15;
      s.position.set(Math.cos(u.a) * u.r, .26 + u.y, Math.sin(u.a) * u.r); s.scale.setScalar(u.z * (1 + fl)); s.material.color.copy(cc); s.material.opacity = Math.sin(u.y / 3 * Math.PI) * .85 }
    if (M) { if (M.pop < 1) { M.pop = Math.min(1, M.pop + dt * 4); const k = 1 - Math.pow(1 - M.pop, 3); M.g.scale.setScalar(.9 + .1 * k) } charTick(M.ent, t, dt) }
    R.render(E.sc, E.cam);
  }

  // ---------------- abrir / cerrar ----------------
  function crear() {
    if (H) return; H = document.createElement('div'); H.id = 'heroe'; H.hidden = true; document.body.appendChild(H);
    H.addEventListener('click', clic); H.addEventListener('change', clic);
    H.addEventListener('pointerdown', e => { if (!e.target.closest('#hxStage')) return; drag = { x: e.clientX, id: e.pointerId, lt: performance.now() }; idle = 0; vYaw = 0; e.target.setPointerCapture && e.target.setPointerCapture(e.pointerId) });
    H.addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; const dx = e.clientX - drag.x, n = performance.now(), dtm = Math.max(1, n - drag.lt); drag.x = e.clientX; drag.lt = n; yaw += dx * .011; vYaw = dx * .011 / (dtm / 1000) * .6; idle = 0 });
    const fin = e => { if (drag && e.pointerId === drag.id) drag = null };
    H.addEventListener('pointerup', fin); H.addEventListener('pointercancel', fin);
    H.addEventListener('wheel', e => { if (!e.target.closest('#hxStage')) return; e.preventDefault(); zf = Math.max(.8, Math.min(1.8, zf * (e.deltaY > 0 ? .92 : 1.08))) }, { passive: false });
    addEventListener('keydown', e => { if (!st.on || e.target.tagName === 'INPUT') return; const k = e.key.toLowerCase();
      if (k === 'escape' || k === 'i' || k === 'v' && st.modo === 'ap') { e.stopImmediatePropagation(); e.preventDefault(); cerrar() }
      else if (k === 'v') { e.stopImmediatePropagation(); st.modo = 'ap'; pintar() } }, true);
  }
  function abrir(modo) {
    if (!S || !G.started) return; if (!S.eq) F.init(); crear(); try { $i('win').hidden = true; closeDlg() } catch (e) {}
    if (modo) st.modo = modo; st.prev = null; st.enc = null; st.busy = false; st.res = null; st.pw = null; idle = 9; zf = 1;
    st.on = true; H.hidden = false; document.body.classList.add('heroe-on'); estudio(); pintar(); modelo();
  }
  function cerrar() {
    if (!st.on) return; st.on = false; if (H) H.hidden = true; document.body.classList.remove('heroe-on'); st.prev = null; st.enc = null; drag = null;
    try { updHud(true) } catch (e) {}
  }

  // ---------------- enganches ----------------
  F.bolsa = () => abrir('eq');
  bolsa = () => abrir('eq');
  vestir = () => abrir('ap');
  vestidor = () => { try { closeDlg() } catch (e) {} abrir('ap') };

  return { abrir, cerrar, render, get abierto() { return st.on }, st };
})();
