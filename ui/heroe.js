// ui/heroe.js — pantalla del Héroe (como en los MMO modernos): el personaje en 3D sobre un pedestal holográfico en el centro,
// 8 ranuras de equipo + 8 ranuras de apariencia (costume) a los lados, y a la derecha atributos, bolsa, refinado y encantamientos.
// Reglas: lo comprado es sólo apariencia (sin brillo ni poder); lo que brilla (rareza, refinado, auras) se gana jugando.
const HEROE = (() => {
  const F = FORJA;
  const GL = ['cabeza', 'cuerpo', 'manos', 'pies'], GR = ['arma', 'espalda', 'anillo', 'colgante'];
  const CAT = { full: { n: 'Traje', ico: 'tunica' }, arma: { n: 'Arma', ico: 'espada' }, cuerpo: { n: 'Cuerpo', ico: 'armadura' }, manos: { n: 'Manos', ico: 'guantelete' }, pies: { n: 'Pies', ico: 'bota' }, cabeza: { n: 'Cabeza', ico: 'yelmo' }, cara: { n: 'Cara', ico: 'gema' }, boca: { n: 'Boca', ico: 'sello' },
    espalda: { n: 'Espalda', ico: 'alas' }, cola: { n: 'Cola', ico: 'espiritu' }, mascota: { n: 'Mascota', ico: 'garra' }, aura: { n: 'Aura', ico: 'halo' } };
  const AL = ['cabeza', 'cuerpo', 'manos', 'pies'], AR = ['arma', 'espalda', 'full', 'aura'], AX = ['cara', 'boca', 'cola', 'mascota'];
  // a qué altura del cuerpo apunta la línea de luz de cada ranura (fracción del escenario)
  const ANC = { cabeza: .13, cuerpo: .33, manos: .5, pies: .8, arma: .5, espalda: .3, anillo: .55, colgante: .25,
    full: .38, cara: .17, boca: .22, cola: .6, mascota: .82, aura: .45 };
  const SRC = { tienda: 'Tienda', evento: 'Evento', mazmorra: 'Mazmorra', logro: 'Logro', clase: 'Clase', oculta: 'Arma oculta', forja: 'Forja', pronto: 'Próximamente' };
  const CY = '#e6c27a';
  const st = { on: false, modo: 'eq', tab: 'attr', bf: 'eq', flt: null, sel: null, op: null, res: null, enc: null, busy: false, cat: 'cuerpo', prev: null, pw: null };
  let H = null;
  const esc2 = s => typeof esc === 'function' ? esc(s) : String(s);
  const nf = n => Math.round(n).toLocaleString('es');
  const estilo = () => { try { return styleOf(S.cls) } catch (e) { return 'espada' } };

  // ---------------- apariencia (costume) ----------------
  const pri = k => k === 'none' ? 0 : k === 'no' ? .1 : /^x_/.test(k) ? .5 : /^e\d$/.test(k) ? 2 : deClase(k) ? 1 : !AURAS[k] ? 3 : S.own['aura:' + k] ? 1.5 : AURAS[k].src === 'pronto' ? 4 : AURAS[k].src === 'oculta' ? 2 : 3;   // lo de tu clase va primero
  // en las ranuras visibles puedes lucir cualquier etapa que hayas tenido, aunque lleves otra puesta
  const tipoP = () => F.tipoArm(), pz = (c, t) => ({ s: c, t, q: 0, r: 0, a: [], e: [], b: c === 'arma' ? estilo() : tipoP() });
  function delEquipo(c) { const L = { none: { n: 'Lo que llevas', d: 'Se ve tu equipo.' } }; if (c !== 'arma') L.no = { n: 'Ocultar', d: 'Tu equipo sigue dando poder, pero no se ve.' };
    if (c === 'arma') for (const k in OCULTAS) if (S.own['arma:x_' + k]) L['x_' + k] = { n: OCULTAS[k].n, src: 'oculta', d: OCULTAS[k].lema, ic: 'oc/' + k + '_' + estilo(), c: OCULTAS[k].c };
    F.ETAPAS.forEach((E, t) => L['e' + t] = { n: F.nombre(pz(c, t)), src: 'forja', d: GAMA_N[GAMA(t)] + ' · ' + E.n + '. Se suma a tu ropero la primera vez que la consigues.', ic: F.icono(pz(c, t)), c: E.c }); return L }
  const lista = c => c === 'full' ? TRAJE_FULL : c === 'aura' ? AURAS : VISIBLE.includes(c) ? Object.assign(delEquipo(c), TRAJES[c] && Object.fromEntries(Object.entries(TRAJES[c].items).filter(([k]) => k !== 'none'))) : TRAJES[c].items;
  const items = c => Object.fromEntries(Object.entries(lista(c)).filter(([k]) => veRegalo(k)).sort(([a], [b]) => pri(a) - pri(b)));
  const actual = c => { if (VISIBLE.includes(c)) { const a = (S.o.ap || {})[c]; if (a != null) return typeof a === 'number' ? 'e' + a : a } return _act(c) }, _act = c => (c === 'full' ? S.o.traje : c === 'aura' ? S.o.aura : S.o['t_' + c]) || 'none';
  const origen = (c, it) => it.src === 'forja' ? 'forja' : c === 'aura' ? it.src || 'logro' : it.src || 'tienda';
  const tuyo = (c, k) => k === 'none' || k === 'no' || !!S.own[c + ':' + k] || G.prueba;
  function poner(c, k) { ponAp(S.o, c, k); dressMe(); save() }

  // ---------------- piezas: iconos hexagonales y fichas ----------------
  const mejor = it => { const e = S.eq[it.s]; return !e || F.poderPieza(it) > F.poderPieza(e) };
  const corto = it => F.nombre(it);   // cada pieza tiene nombre propio: se muestra entero
  const rfc = r => r >= 10 ? ' r3' : r >= 7 ? ' r2' : '';
  function hexIc(it, cls) { const E = F.ETAPAS[it.t], br = F.brilla(it);
    return `<span class="hx-ic q${it.q}${br ? ' brilla' : ''} ${cls || ''}" style="--rc:${RAR[it.q].c};--tc:${E.c}"><i class="hx-hx"></i>${F.ico(F.icono(it), E.c, br)}<b class="hx-tr">${F.ROM[it.t]}</b>${it.r ? `<b class="hx-rf${rfc(it.r)}">+${it.r}</b>` : ''}</span>` }
  function hexVac(ic, c) { return `<span class="hx-ic vac" style="${c ? '--rc:' + c : ''}"><i class="hx-hx"></i>${F.ico(ic, c || '#fff')}</span>` }
  function tile(it, a, on) { const E = F.ETAPAS[it.t], br = F.brilla(it);
    return `<button class="hx-tile q${it.q}${br ? ' brilla' : ''}${on ? ' on' : ''}" data-a="${a}" data-v="${it.u}" style="--rc:${RAR[it.q].c};--tc:${E.c}">${F.ico(F.icono(it), E.c, br)}<b class="hx-tr">${F.ROM[it.t]}</b>${it.r ? `<b class="hx-rf${rfc(it.r)}">+${it.r}</b>` : ''}${mejor(it) ? '<i class="hx-up">▲</i>' : ''}</button>` }
  const pista = r => `<div class="hx-pista">${Array.from({ length: F.MAXR }, (_, i) => `<i class="${i < r ? 'ok' : ''} ${i >= 9 ? 'r3' : i >= 6 ? 'r2' : ''}"></i>`).join('')}</div>`;
  function ficha(it, cmp) {
    const E = F.ETAPAS[it.t], R0 = RAR[it.q];
    return `<div class="hx-fi" style="--rc:${R0.c};--tc:${E.c}">
      <div class="hx-fhd">${hexIc(it, 'big')}<div><b class="hx-fn">${esc2(F.nombre(it))}${it.r ? ` <em class="${rfc(it.r)}">+${it.r}</em>` : ''}</b>
        <div class="hx-tags"><span class="r">${R0.n}</span><span>${F.SLOT_N[it.s]}</span><span class="t">${F.ROM[it.t]} · ${E.n}</span>${it.x ? '' : `<span>${GAMA_N[GAMA(it.t)]}</span>`}${it.shop ? '<span>Tienda</span>' : ''}</div>${pista(it.r)}</div></div>
      ${it.x ? `<div class="hx-poder" style="--c:${OCULTAS[it.x].c}"><b>${OCULTAS[it.x].ef}</b><p>${OCULTAS[it.x].d}</p><small>Crece contigo y cambia de forma con tu clase.</small></div>` : ''}<div class="hx-h">Atributos</div><div class="hx-fst">${F.filas(it, cmp)}</div>
      ${it.a.length ? `<div class="hx-h">Bonos de rareza</div><div class="hx-af">${it.a.map(([k, v]) => `<span>${F.NOMK(k)} <b>${F.fmtK(k, v)}</b></span>`).join('')}</div>` : ''}
      <div class="hx-h">Encantamientos <small>${F.ranuras(it)} ranura${F.ranuras(it) > 1 ? 's' : ''}</small></div>
      <div class="hx-sock">${Array.from({ length: F.ranuras(it) }, (_, i) => { const e = it.e[i];
        return e ? `<span style="--gc:${F.GRADO[e[2]].c}"><i></i>${F.NOMK(e[0])} <b>${F.fmtK(e[0], e[1])}</b><small>${F.GRADO[e[2]].n}</small></span>` : '<span class="vac"><i></i>Ranura libre</span>' }).join('')}</div>
      ${cmp ? `<p class="hx-cmp">Comparado con lo que llevas: <b>${esc2(F.nombre(cmp))}${cmp.r ? ' +' + cmp.r : ''}</b></p>` : ''}</div>`;
  }
  function slotEq(s, der) {
    const it = S.eq[s], up = S.inv.some(x => x.s === s && mejor(x)), on = it ? st.sel === it.u : st.flt === s, c = it ? RAR[it.q].c : '';
    return `<button class="hx-slot${der ? ' der' : ''}${it ? ' q' + it.q : ' vac'}${on ? ' on' : ''}" data-a="slot" data-v="${s}" data-c="${c || CY}" style="${c ? '--rc:' + c : ''}">
      ${it ? hexIc(it) : hexVac(F.icono({ s, b: s === 'arma' ? estilo() : tipoP(), t: 0 }))}${up ? '<i class="hx-up" title="Tienes algo mejor en la bolsa">▲</i>' : ''}
      <span class="hx-sl"><small>${F.SLOT_N[s]}</small><b>${it ? esc2(corto(it)) : 'Vacío'}</b>${it ? `<em>${RAR[it.q].n}${it.r ? ` · <i class="${rfc(it.r)}">+${it.r}</i>` : ''}</em>` : '<em>Sin equipar</em>'}</span></button>`;
  }
  function slotAp(c, der) {
    const k = actual(c), it = items(c)[k] || { n: '—' }, gan = k !== 'none' && origen(c, it) !== 'tienda', col = c === 'aura' && it.c ? it.c : gan ? '#ffd77a' : k === 'none' ? '' : '#cfe8ff';
    return `<button class="hx-slot ap${der ? ' der' : ''}${k === 'none' ? ' vac' : ''}${st.cat === c ? ' on' : ''}${gan ? ' gan' : ''}" data-a="cat" data-v="${c}" data-c="${col || CY}" style="${col ? '--rc:' + col : ''}">
      ${hexVac(it.ic || (S.eq[c] && k === 'none' && VISIBLE.includes(c) ? F.icono(S.eq[c]) : CAT[c].ico), col)}<span class="hx-sl"><small>${CAT[c].n}</small><b>${k === 'none' ? VISIBLE.includes(c) ? 'Tu equipo' : 'Vacío' : esc2(it.n)}</b><em>${k === 'none' || k === 'no' ? 'Apariencia' : SRC[origen(c, it)]}</em></span></button>`;
  }

  // ---------------- panel lateral ----------------
  function pAtributos() {
    const m = stats(), b = F.bonos(), rs = b.reson, eqN = F.SLOT_K.filter(s => S.eq[s]).length;
    const fil = [['Ataque', nf(m.atk), 'espada'], ['Defensa', nf(m.def), 'escudo'], ['Vida', nf(m.hp), 'cruz'], ['Maná', nf(m.sp), 'estrella'],
      ['Crítico', (m.crit * 100).toFixed(1) + '%', 'estallido'], ['Ataques/s', (1 / m.aspd).toFixed(2), 'rayo'], ['Velocidad', '+' + Math.round((m.spd / SPEED - 1) * 100) + '%', 'bota']];
    const at = ['FUE', 'AGI', 'INT', 'VIT', 'DES'].filter(k => b[k] > 0);
    let h = `<div class="hx-h">Combate</div><div class="hx-stats">${fil.map(([k, v, ic], i) => `<div class="${i < 3 ? 'big' : ''}"><span class="hx-si">${F.ico(ic, i < 3 ? '#ffd77a' : '#9fdcff')}</span><small>${k}</small><b>${v}</b></div>`).join('')}</div>`;
    if (at.length) h += `<div class="hx-h">Atributos del equipo</div><div class="hx-chips">${at.map(k => `<span>${k}<b>+${Math.round(b[k])}</b></span>`).join('')}</div>`;
    const sig = rs.tiers.find(x => x.r > rs.min) || null;
    h += `<div class="hx-h">Resonancia de refinado <small>todo el equipo a +N</small></div><div class="hx-res">${rs.tiers.map((x, i) => `<div class="${i <= rs.t ? 'ok' : sig === x ? 'sig' : ''}"><i>+${x.r}</i><span>ATQ +${Math.round(x.atk * 100)}% · DEF +${Math.round(x.def * 100)}% · Vida +${Math.round(x.hp * 100)}%</span></div>`).join('')}</div>`;
    if (sig) { const n = F.SLOT_K.filter(s => S.eq[s] && S.eq[s].r >= sig.r).length; h += `<div class="hx-prog"><i style="width:${n / 8 * 100}%"></i><span>${n}/8 piezas a +${sig.r}${eqN < 8 ? ' · llena todas las ranuras' : ''}</span></div>` }
    h += `<div class="hx-h">Conjuntos de forja</div>`;
    h += b.sets.length ? b.sets.map(x => `<div class="hx-set" style="--tc:${x.E.c}"><b>${esc2(x.E.set)}</b><span>${x.n}/8</span><div>${[3, 5, 8].map(n => `<i class="${x.n >= n ? 'ok' : ''}">${n}</i>`).join('')}</div></div>`).join('')
      : '<p class="hx-p">Lleva 3 o más piezas de la misma etapa para activar su conjunto.</p>';
    return h;
  }
  function pBolsa() {
    const tabs = [['eq', 'Equipo'], ['obj', 'Objetos'], ['mat', 'Materiales']].map(([k, n]) => `<button class="${st.bf === k ? 'on' : ''}" data-a="bf" data-v="${k}">${n}</button>`).join('');
    let h = `<div class="hx-sub">${tabs}<span><b>${S.inv.length}</b>/${F.BAG}</span></div>`;
    if (st.bf === 'eq') {
      const L = S.inv.filter(it => !st.flt || it.s === st.flt);
      h += `<div class="hx-tools">${st.flt ? `<button class="hx-flt" data-a="flt">${F.SLOT_N[st.flt]} ✕</button>` : '<small>Toca una pieza para verla y compararla.</small>'}<button class="hx-mini" data-a="ord">Ordenar</button></div>`;
      h += `<div class="hx-bag">${L.map(it => tile(it, 'sel', st.sel === it.u)).join('')}${Array.from({ length: Math.max(0, 20 - L.length) }, () => '<i class="hx-tile vac"></i>').join('')}</div>`;
      if (!L.length) h += `<p class="hx-p">${st.flt ? 'No tienes piezas de ' + F.SLOT_N[st.flt].toLowerCase() + ' en la bolsa. Fórjalas con Torvald o cázalas.' : 'Tu bolsa no tiene equipo.'}</p>`;
    } else if (st.bf === 'obj') {
      h += `<div class="hx-list">${[['pocion', 'Poción Roja', S.pots, 'cura 35% · tecla F', 'pot', '#ff6a6a'], ['alas', 'Pluma de Regreso', S.plR, 'vuelve a ' + MAPAS[S.save].n, 'plr', '#9fdcff'], ['alas', 'Pluma Errante', S.plE, 'salto al azar en este mapa', 'ple', '#c9b6ff']]
        .map(([ic, n, c, d, a, col]) => `<div class="hx-li">${hexVac(ic, col)}<span><b>${n} <i>×${c}</i></b><small>${esc2(d)}</small></span><button class="hx-btn sec${c ? '' : ' dis'}" data-a="${a}">Usar</button></div>`).join('')}</div>`;
    } else {
      const L = Object.entries(S.mats).filter(([, n]) => n > 0);
      h += L.length ? `<div class="hx-mats">${L.map(([k, n]) => `<div title="${esc2((MATS[k] && MATS[k].d) || '')}">${F.orb(k)}<span><b>${esc2(F.matN(k))}</b><small>×${n}</small></span></div>`).join('')}</div>` : '<p class="hx-p">Vacía. Caza monstruos: el botín se recoge solo.</p>';
    }
    return h;
  }
  function req(ok, html, n) { return `<div class="hx-req${ok ? ' ok' : ''}"><i>${ok ? '✔' : '✖'}</i><span>${html}</span><small>${n}</small></div>` }
  function pRefinar(it) {
    const c = F.refCosto(it), max = it.r >= F.MAXR, ok = !max && S.z >= c.z && F.has('temple') >= c.p, nx = Object.assign({}, it, { r: Math.min(F.MAXR, it.r + 1) });
    const R0 = st.res && st.res.u === it.u ? st.res : null;
    let h = `<div class="hx-op ref${R0 ? (R0.ok ? ' exito' : ' fallo') : ''}"><div class="hx-h">Refinado <small>Piedra de Temple + zeny</small></div>`;
    if (R0) h += `<div class="hx-flash">${R0.ok ? `Éxito · <b>+${it.r}</b>` : `Falló · +${Math.round(R0.base * 50)}% de Fervor`}</div>`;
    h += `<div class="hx-refrow"><div class="hx-gauge${st.busy ? ' gira' : ''}" style="--b:${Math.round(c.base * 100)}%;--f:${Math.round(c.ch * 100)}%"><div><b>${max ? 'MAX' : Math.round(c.ch * 100) + '%'}</b><small>${max ? 'refinado' : 'éxito'}</small></div></div>
      <div class="hx-refto"><div class="hx-ft"><span>+${it.r}</span><i>➜</i><span class="nx${rfc(nx.r)}">+${nx.r}</span></div>
      ${max ? '' : `<div class="hx-fervor"><span>Fervor</span><i><b style="width:${Math.round((it.pf || 0) / .6 * 100)}%"></b></i><em>+${Math.round((it.pf || 0) * 100)}%</em></div>`}</div></div>`;
    if (!max) h += `<div class="hx-fst">${F.filas(nx, it)}</div>
      ${req(S.z >= c.z, `${F.ico('moneda', '#ffd34a')} ${nf(c.z)} zeny`, nf(S.z))}${req(F.has('temple') >= c.p, `${F.orb('temple')} Piedra de Temple`, F.has('temple') + '/' + c.p)}
      <p class="hx-p">Nunca se rompe ni baja de nivel. Cada fallo suma Fervor al próximo intento. Desde +7 la pieza brilla.</p>
      <button class="hx-btn big${ok && !st.busy ? '' : ' dis'}" data-a="refinar">${F.ico('martillo', '#2a1a04')} Refinar a +${nx.r}</button>`;
    return h + '</div>';
  }
  function pEncantar(it) {
    const c = F.encCosto(it), ok = F.has('polvo') >= c.p && S.z >= c.z, P = st.enc && st.enc.u === it.u ? st.enc : null;
    const linea = e => e ? `<b style="color:${F.GRADO[e[2]].c}">${F.NOMK(e[0])} ${F.fmtK(e[0], e[1])}</b><small>${F.GRADO[e[2]].n}</small>` : '<small>Vacía</small>';
    let h = `<div class="hx-op enc"><div class="hx-h">Grimorio <small>Polvo Arcano + zeny</small></div>`;
    if (P) h += `<div class="hx-elige"><div class="hx-h">¿Qué línea te quedas? <small>ranura ${P.i + 1}</small></div>
      <div class="hx-vs"><div class="old"><em>Anterior</em>${linea(P.old)}<button class="hx-btn sec" data-a="encold">Conservar</button></div><i>⇄</i>
      <div class="new" style="--gc:${F.GRADO[P.nuevo[2]].c}"><em>Nueva</em>${linea(P.nuevo)}<button class="hx-btn" data-a="encnew">Quedármela</button></div></div></div>`;
    h += Array.from({ length: F.ranuras(it) }, (_, i) => { const e = it.e[i];
      return `<div class="hx-enc" style="--gc:${e ? F.GRADO[e[2]].c : 'rgba(255,255,255,.3)'}"><i>${i + 1}</i><span>${linea(e)}</span><button class="hx-btn sec${ok && !P && !st.busy ? '' : ' dis'}" data-a="enc" data-v="${i}">${e ? 'Reescribir' : 'Encantar'}</button></div>` }).join('');
    h += `${req(F.has('polvo') >= c.p, `${F.orb('polvo')} Polvo Arcano`, F.has('polvo') + '/' + c.p)}${req(S.z >= c.z, `${F.ico('moneda', '#ffd34a')} ${nf(c.z)} zeny`, nf(S.z))}
      <div class="hx-odds">${[.6, .28, .1, .02].map((o, i) => `<i style="flex:${o};--rc:${F.GRADO[i].c}"><span>${F.GRADO[i].n} ${Math.round(o * 100)}%</span></i>`).join('')}</div>
      <p class="hx-p">Al reescribir eliges: quedarte la línea nueva o conservar la anterior.</p>`;
    return h + '</div>';
  }
  function pDetalle(x) {
    const it = x.it, cmp = x.eq ? null : S.eq[it.s], pw = F.poderPieza(it), d = cmp ? pw - F.poderPieza(cmp) : pw;
    let h = `<div class="hx-tools"><button class="hx-back" data-a="back">‹ Volver</button><span class="hx-pp"><small>Poder</small> ${nf(pw)}${x.eq ? '' : ` <em class="${d >= 0 ? 'up' : 'dn'}">${d >= 0 ? '▲' : '▼'}${nf(Math.abs(d))}</em>`}</span></div>`;
    h += ficha(it, cmp);
    h += `<div class="hx-acts">${x.eq ? `<button class="hx-btn sec" data-a="quitar" data-v="${it.s}">Quitar</button>` : `<button class="hx-btn" data-a="equip" data-v="${it.u}">Equipar</button>`}
      <button class="hx-btn sec${st.op === 'ref' ? ' act' : ''}" data-a="op" data-v="ref">${F.ico('martillo', '#ffd34a')} Refinar</button>
      <button class="hx-btn sec${st.op === 'enc' ? ' act' : ''}" data-a="op" data-v="enc">${F.ico('pergamino', '#d59bff')} Encantar</button></div>`;
    if (st.op === 'ref') h += pRefinar(it); else if (st.op === 'enc') h += pEncantar(it);
    return h;
  }
  function pApariencia() {
    const c = st.cat, L = items(c), k0 = actual(c), pv = st.prev && st.prev.c === c ? st.prev.k : null;
    let h = `<div class="hx-chipsc">${AX.map(x => `<button class="${c === x ? 'on' : ''}" data-a="cat" data-v="${x}">${CAT[x].n}</button>`).join('')}</div><div class="hx-h">${CAT[c].n} <small>${c === 'aura' ? 'se gana jugando' : 'apariencia'}</small></div>
      <p class="hx-p">${VISIBLE.includes(c) ? 'Luce cualquier pieza que hayas tenido y conserva el poder de la que llevas.' : 'Lo de la tienda es sólo apariencia: no brilla ni da poder.'} Toca algo para probártelo.</p>
      ${detalleAp(c, L, k0, pv)}<div class="hx-aps">${Object.entries(L).map(([k, it]) => { const o = origen(c, it), mio = tuyo(c, k), on = k0 === k, pr = pv === k;
        return `<button class="hx-ap${on ? ' on' : ''}${pr ? ' pr' : ''}${mio ? '' : ' lk'} o-${k === 'none' ? 'none' : o}" data-a="ap" data-v="${k}" style="${it.c ? '--ac:' + it.c : ''}">
          ${it.ic ? F.ico(it.ic, it.c || '#fff') : ''}<b>${esc2(it.n)}</b><small>${on && k === 'none' ? 'Puesto' : k === 'none' ? VISIBLE.includes(c) ? 'Seguir equipo' : 'Quitar' : on ? 'Puesto' : mio ? 'Tuyo' : o === 'tienda' ? '300 ✦' : '🔒 ' + (o === 'clase' ? ADV[deClase(k)].n : SRC[o])}</small></button>` }).join('')}</div>`;
    h += `<label class="hx-chk"><input type="checkbox" data-a="prueba" ${G.prueba ? 'checked' : ''}> Modo prueba (ver todo sin desbloquear)</label>`;
    return h;
  }
  function detalleAp(c, L, k0, pv) {
    let h = ''; const sk = pv || k0, it = L[sk];
    if (it && sk !== 'none' && sk !== 'no') {
      const o = origen(c, it), mio = tuyo(c, sk);
      h += `<div class="hx-apd"><b>${esc2(it.n)}</b><span class="hx-src s-${o}">${SRC[o]}</span><p>${esc2(it.d || '')}</p>`;
      const av = c === 'aura' && !mio && typeof HAZ !== 'undefined' && HAZ.avance(sk); if (av) h += `<div class="hx-av">${av.map(([n, a, b]) => `<div class="${a >= b ? 'ok' : ''}"><span>${n}</span><b>${a}/${b}</b><i style="--p:${a / b * 100}%"></i></div>`).join('')}</div>`;
      if (pv) h += mio ? `<button class="hx-btn big" data-a="aput">Ponérmelo</button>` : o === 'tienda'
        ? `<button class="hx-btn big${S.cris >= 300 ? '' : ' dis'}" data-a="abuy">Comprar por 300 ✦ <small>(tienes ${S.cris})</small></button>` : `<p class="hx-lock">${o === 'pronto' ? 'Todavía no se puede ganar: llegará con una próxima actualización.' : o === 'forja' ? '🔒 Fórjala con Torvald o consíguela de los monstruos.' : '🔒 Se gana jugando.'} Te la estás probando.</p>`;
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
    H.innerHTML = `<i class="hx-scan"></i><i class="hx-frame t"></i><i class="hx-frame b"></i>
      <div class="hx-top">
        <div class="hx-brand"><span class="hx-logo">${F.ico(eq ? 'armadura' : 'tunica', CY)}</span><div><b>${eq ? 'Equipamiento' : 'Apariencia'}</b><small>Héroe · ${esc2(S.name)}</small></div></div>
        <div class="hx-modos"><button class="${eq ? 'on' : ''}" data-a="modo" data-v="eq">Equipo</button><button class="${eq ? '' : 'on'}" data-a="modo" data-v="ap">Apariencia</button></div>
        <div class="hx-cur"><span>${F.ico('moneda', '#ffd34a')}<b>${nf(S.z)}</b></span><span class="cr"><i>✦</i><b>${nf(S.cris)}</b></span><span>${F.orb('temple')}<b>${F.has('temple')}</b></span><span>${F.orb('polvo')}<b>${F.has('polvo')}</b></span></div>
        <button class="hx-x" data-a="x" aria-label="Cerrar"><i>×</i></button></div>
      <div class="hx-main">
        <svg class="hx-lines" id="hxLines"></svg>
        <div class="hx-col">${(eq ? GL : AL).map((s, i) => (eq ? slotEq(s) : slotAp(s)).replace('class="hx-slot', `style="--i:${i}" class="hx-slot`)).join('')}</div>
        <div class="hx-stage" id="hxStage">
          <i class="hx-brk a"></i><i class="hx-brk b"></i><i class="hx-brk c"></i><i class="hx-brk d"></i>
          <div class="hx-id"><span class="hx-lv"><small>Nv</small><b>${S.L}</b></span><div><b>${esc2(S.name)}</b><small>${esc2(cls)}</small></div></div>
          <div class="hx-pow"><small>Poder de combate</small><b id="hxPow">${nf(st.pw == null ? pw : st.pw)}</b><i id="hxDelta"></i></div>
          ${st.prev ? '<div class="hx-prueba">Probándote · no está puesto</div>' : ''}
          <div class="hx-hint"><i></i>Arrastra para girar<i></i></div>
        </div>
        <div class="hx-col der">${(eq ? GR : AR).map((s, i) => (eq ? slotEq(s, 1) : slotAp(s, 1)).replace('class="hx-slot', `style="--i:${i}" class="hx-slot`)).join('')}</div>
        <aside class="hx-side">${eq ? `<div class="hx-tabs"><button class="${st.tab === 'attr' ? 'on' : ''}" data-a="tab" data-v="attr">Atributos</button><button class="${st.tab === 'bag' ? 'on' : ''}" data-a="tab" data-v="bag">Bolsa <small>${S.inv.length}</small></button></div>` : `<div class="hx-tabs"><button class="on">Ropero</button></div>`}
          <div class="hx-body">${side}</div></aside>
      </div>`;
    if (sk === st.sk) { const nb = H.querySelector('.hx-body'); if (nb) nb.scrollTop = sy } st.sk = sk;
    poder(pw); requestAnimationFrame(lineas);
  }
  // líneas de luz: de cada ranura al punto del cuerpo que equipa
  function lineas() {
    if (!H || !st.on) return; const m = H.querySelector('.hx-main'), sv = H.querySelector('#hxLines'), sg = H.querySelector('#hxStage'); if (!m || !sv || !sg) return;
    const R0 = m.getBoundingClientRect(), rs = sg.getBoundingClientRect(); sv.setAttribute('viewBox', `0 0 ${R0.width} ${R0.height}`);
    const cx = rs.left + rs.width / 2 - R0.left; let p = '';
    H.querySelectorAll('.hx-slot').forEach(s => { const r = s.getBoundingClientRect(); if (!r.width) return; const der = s.classList.contains('der'), dir = der ? -1 : 1;
      const y = r.top + r.height / 2 - R0.top, x0 = (der ? r.left : r.right) - R0.left, x1 = x0 + dir * 16, tx = cx - dir * Math.min(70, rs.width * .12), ty = rs.top - R0.top + rs.height * (ANC[s.dataset.v] || .5);
      const c = s.dataset.c || CY, on = s.classList.contains('on'), vac = s.classList.contains('vac');
      p += `<g class="${on ? 'on' : ''}${vac ? ' vac' : ''}" style="--lc:${c}"><path d="M${x0} ${y}H${x1}L${tx} ${ty}"/><path class="fl" d="M${x0} ${y}H${x1}L${tx} ${ty}"/><circle cx="${x0}" cy="${y}" r="2.6"/><circle class="dt" cx="${tx}" cy="${ty}" r="3"/></g>` });
    sv.innerHTML = p;
  }
  // el número de poder sube contando (y muestra cuánto cambió)
  let powA = null;
  function poder(pw) {
    const el = H.querySelector('#hxPow'); if (!el) return; const de = st.pw == null ? 0 : pw - st.pw, from = st.pw == null ? pw : st.pw; st.pw = pw;
    if (!de) return; const dl = H.querySelector('#hxDelta'); dl.textContent = (de > 0 ? '▲ ' : '▼ ') + nf(Math.abs(de)); dl.className = de > 0 ? 'up' : 'dn';
    el.classList.add(de > 0 ? 'sube' : 'baja');
    cancelAnimationFrame(powA); const t0 = performance.now();
    const step = n => { const k = Math.min(1, (n - t0) / 800), e = 1 - Math.pow(1 - k, 3), v = H.querySelector('#hxPow'); if (v) v.textContent = nf(from + de * e); if (k < 1) powA = requestAnimationFrame(step) };
    powA = requestAnimationFrame(step); if (de > 0) destello();
  }
  // texto grande sobre el escenario (+8, FALLO, Divino…)
  function fxTexto(html, cls) { const s = H && H.querySelector('#hxStage'); if (!s) return; const d = document.createElement('div'); d.className = 'hx-fx ' + (cls || ''); d.innerHTML = `<i class="rays"></i><div>${html}</div>`; s.appendChild(d); setTimeout(() => d.remove(), 2000) }

  // ---------------- acciones ----------------
  function clic(ev) {
    const b = ev.target.closest('[data-a]'); if (!b || !H.contains(b)) return; const a = b.dataset.a, v = b.dataset.v;
    if (a === 'prueba') { if (ev.type !== 'change') return; G.prueba = b.checked; return pintar() }
    if (ev.type !== 'click') return;
    let fx = null;
    if (a === 'x') return cerrar();
    if (a === 'modo') { if (st.modo === v) return; st.modo = v; st.prev = null; modelo(); entrada(); escanear() }
    else if (a === 'tab') { st.tab = v; if (v === 'attr') st.sel = null; st.op = null }
    else if (a === 'slot') { const it = S.eq[v]; st.tab = 'bag'; st.bf = 'eq'; st.op = null; st.res = null; if (it) { st.sel = it.u; st.flt = v } else { st.sel = null; st.flt = v } }
    else if (a === 'sel') { st.sel = v; st.op = null; st.res = null }
    else if (a === 'back') { st.sel = null; st.op = null; st.res = null }
    else if (a === 'bf') { st.bf = v; st.sel = null }
    else if (a === 'flt') st.flt = null;
    else if (a === 'ord') S.inv.sort((x, y) => y.t - x.t || y.q - x.q || F.SLOT_K.indexOf(x.s) - F.SLOT_K.indexOf(y.s) || y.r - x.r);
    else if (a === 'equip') { const it = S.inv.find(i => i.u === v); F.equipar(v); if (it) { st.sel = it.u; pose(it.s); escanear(RAR[it.q].c); fx = ['<small>Equipado</small><b>' + esc2(corto(it)) + '</b>', 'eq', RAR[it.q].c] } }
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
      const c = st.cat;
      if (tuyo(c, v)) { st.prev = null; poner(c, v); destello(); escanear() } else { st.prev = { c, k: v }; escanear('#ffd77a') }
      modelo();
    }
    else if (a === 'aput') { const P = st.prev; if (P && tuyo(P.c, P.k)) { poner(P.c, P.k); st.prev = null; destello(); escanear() } }
    else if (a === 'abuy') { const P = st.prev; if (!P) return; const it = items(P.c)[P.k]; if (origen(P.c, it) !== 'tienda' || S.cris < 300) return;
      S.cris -= 300; S.own[P.c + ':' + P.k] = 1; log('Compraste ' + it.n + ' (apariencia).', 'loot'); poner(P.c, P.k); st.prev = null; destello(); escanear() }
    else return;
    updHud(true); save(); pintar();
    if (fx) { const c = fx[2]; fxTexto(fx[0], fx[1]); const d = H.querySelector('.hx-fx:last-child'); if (d) d.style.setProperty('--fc', c) }
  }
  function refinar() {
    const x = F.find(st.sel); if (!x || st.busy) return; const it = x.it, c = F.refCosto(it);
    if (it.r >= F.MAXR || S.z < c.z || F.has('temple') < c.p) return;
    st.busy = true; st.res = null; pintar(); golpe(); carga();
    setTimeout(() => { st.busy = false; const r = F.refinarPieza(it); if (r) { st.res = { u: it.u, ok: r.ok, base: c.base }; if (r.ok) { destello(it.r >= 7 ? '#ffd34a' : null); pose(it.s); escanear(it.r >= 7 ? '#ffd34a' : null) } else fallo() }
      updHud(true); if (!st.on) return; pintar();
      if (r) fxTexto(r.ok ? `<small>Refinado con éxito</small><b>+${it.r}</b>` : `<small>Falló · la pieza no se daña</small><b>+${Math.round(c.base * 50)}% Fervor</b>`, r.ok ? 'ok' + rfc(it.r) : 'mal') }, 950);
  }
  function encantar(i) {
    const x = F.find(st.sel); if (!x || st.busy || st.enc) return; const it = x.it;
    st.busy = true; pintar(); carga('#d59bff');
    setTimeout(() => { st.busy = false; const r = F.encantarPieza(it, i); if (r) { if (r.old) st.enc = { u: it.u, i, old: r.old, nuevo: r.nuevo }; const g = F.GRADO[r.nuevo[2]]; destello(g.c); escanear(g.c) }
      updHud(true); if (!st.on) return; pintar();
      if (r) { const g = F.GRADO[r.nuevo[2]]; fxTexto(`<small>Encantamiento ${g.n}</small><b>${F.NOMK(r.nuevo[0])} ${F.fmtK(r.nuevo[0], r.nuevo[1])}</b>`, 'enc g' + r.nuevo[2]); const d = H.querySelector('.hx-fx:last-child'); if (d) d.style.setProperty('--fc', g.c) } }, 750);
  }
  function entrada() { if (!H) return; H.classList.remove('entra'); void H.offsetWidth; H.classList.add('entra'); clearTimeout(entrada.t); entrada.t = setTimeout(() => { H.classList.remove('entra'); lineas() }, 1300) }

  // ---------------- estudio 3D: pedestal holográfico, anillos, rejilla y luces ----------------
  let E3 = null, M = null, mKey = '', mTok = 0, yaw = .5, vYaw = 0, idle = 9, drag = null, zf = 1, t3 = 0;
  function tex(w, h, f, lin) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); if (!lin) t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t }
  // incrustación de oro en el suelo de piedra: rosa de los vientos con volutas (blanco, se tiñe con el color del material)
  function suelo3() {
    return tex(1024, 1024, (g) => {
      g.translate(512, 512); g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.lineCap = 'round';
      const ring = (r, w) => { g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, 6.2832); g.stroke() };
      ring(492, 5); ring(478, 1.5); ring(330, 3); ring(318, 1);
      for (let i = 0; i < 16; i++) { const a = i / 16 * 6.2832; g.save(); g.rotate(a);  // volutas entre los anillos
        g.lineWidth = 2.2; g.beginPath(); g.moveTo(0, -338); g.bezierCurveTo(28, -370, 60, -380, 70, -420); g.bezierCurveTo(74, -446, 50, -456, 40, -440); g.stroke();
        g.beginPath(); g.moveTo(0, -338); g.bezierCurveTo(-28, -370, -60, -380, -70, -420); g.bezierCurveTo(-74, -446, -50, -456, -40, -440); g.stroke();
        g.beginPath(); g.moveTo(0, -470); g.lineTo(9, -456); g.lineTo(0, -442); g.lineTo(-9, -456); g.closePath(); g.fill(); g.restore() }
      for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832, L = i % 2 ? 230 : 300; g.save(); g.rotate(a);  // puntas de la rosa
        g.beginPath(); g.moveTo(0, -L); g.lineTo(18, -150); g.lineTo(0, -120); g.lineTo(-18, -150); g.closePath(); g.lineWidth = 2; g.stroke(); g.globalAlpha = .35; g.fill(); g.globalAlpha = 1; g.restore() }
    });
  }
  // rosetón de catedral detrás del héroe: pétalos y tracería (sin marcas de interfaz)
  function roseton() {
    return tex(1024, 1024, (g) => {
      g.translate(512, 512); g.strokeStyle = '#fff'; g.lineWidth = 3;
      const ring = (r, w) => { g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, 6.2832); g.stroke() };
      ring(496, 6); ring(470, 2); ring(200, 3); ring(110, 2);
      for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832; g.save(); g.rotate(a);
        g.lineWidth = 3; g.beginPath(); g.moveTo(0, -205); g.bezierCurveTo(90, -260, 90, -420, 0, -465); g.bezierCurveTo(-90, -420, -90, -260, 0, -205); g.stroke();
        g.lineWidth = 1.5; g.beginPath(); g.arc(0, -330, 42, 0, 6.2832); g.stroke();
        g.beginPath(); g.moveTo(0, -110); g.lineTo(0, -200); g.stroke(); g.restore() }
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, 500); gr.addColorStop(0, 'rgba(255,255,255,.18)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 470, 0, 6.2832); g.fill();
    });
  }
  // losas de piedra del suelo del salón, con borde que se pierde en la penumbra
  function losas() {
    return tex(1024, 1024, (g, w) => {
      g.fillStyle = '#4a443e'; g.fillRect(0, 0, w, w); let s = 7; const rn = () => (s = (s * 16807) % 2147483647) / 2147483647;
      g.translate(512, 512);
      for (let k = 0; k < 7; k++) { const r0 = 60 + k * 66, n = 6 + k * 5;
        for (let i = 0; i < n; i++) { const a0 = i / n * 6.2832 + k * .3, a1 = a0 + 6.2832 / n; const v = 58 + rn() * 22 | 0;
          g.fillStyle = `rgb(${v + 6},${v + 2},${v - 4})`; g.beginPath(); g.arc(0, 0, r0 + 64, a0 + .006, a1 - .006); g.arc(0, 0, r0 + 2, a1 - .006, a0 + .006, true); g.closePath(); g.fill() } }
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-in';
      const r = g.createRadialGradient(512, 512, 0, 512, 512, 512); r.addColorStop(0, '#fff'); r.addColorStop(.62, 'rgba(255,255,255,.9)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w);
    });
  }
  function hudTex(seed) {
    return tex(1024, 1024, (g) => {
      let s = seed || 3; const rn = () => (s = (s * 16807) % 2147483647) / 2147483647;
      g.translate(512, 512); g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.shadowColor = '#fff'; g.shadowBlur = 6;
      const ring = (r, w, a0 = 0, a1 = 6.2832) => { g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, a0, a1); g.stroke() };
      ring(500, 3); ring(486, 1.2);
      for (let i = 0; i < 180; i++) { const a = i / 180 * 6.2832, L = i % 15 ? (i % 5 ? 8 : 16) : 28; g.lineWidth = i % 15 ? 1.6 : 3.5; g.beginPath(); g.moveTo(Math.cos(a) * 476, Math.sin(a) * 476); g.lineTo(Math.cos(a) * (476 - L), Math.sin(a) * (476 - L)); g.stroke() }
      for (let i = 0; i < 4; i++) { const a = i * 1.5708 + .2; ring(420, 10, a, a + .9 + rn() * .4) }
      for (let i = 0; i < 36; i++) { const a = i / 36 * 6.2832; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 380, a, a + .11); g.stroke() }
      ring(340, 1.5); ring(250, 4, .3, 2.4); ring(250, 4, 3.4, 5.6); ring(236, 1);
      for (let i = 0; i < 6; i++) { const a = i / 6 * 6.2832; g.save(); g.rotate(a); g.fillRect(-3, -330, 6, 26); g.restore() }
      g.setLineDash([6, 10]); ring(160, 2); g.setLineDash([]);
    });
  }
  // ÉPICO (2026-12-08): el usuario encontró feo el cielo claro y pidió algo épico, como Overgeared.
  // Atardecer dramático pintado: cielo de noche que arde en oro sobre el horizonte, rayos de luz que nacen detrás del héroe,
  // bancos de nubes con el borde encendido, una ciudadela lejana en silueta, estrado de piedra con runas y brasas que suben.
  const EPICO = true, CIELO = !EPICO && true;
  // escenario moderno: foto del mundo desenfocada y oscurecida + losa del color de la clase (o de la etapa, en la forja), como en el inicio
  function fondoMundo(sc) {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 576; const g = c.getContext('2d'), tx = new T.CanvasTexture(c); tx.encoding = T.sRGBEncoding; g.fillStyle = '#2a3040'; g.fillRect(0, 0, 1024, 576); sc.background = tx;
    const im = new Image(); im.onload = () => {   // se achica y agranda por pasos: así se desenfoca también en el iPhone, que no tiene filter en canvas
      let a = document.createElement('canvas'); a.width = 64; a.height = 36; a.getContext('2d').drawImage(im, 0, 0, 64, 36);
      for (const w of [128, 256, 512]) { const b = document.createElement('canvas'); b.width = w; b.height = w * 9 / 16; const q = b.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(a, 0, 0, w, b.height); a = b }
      g.imageSmoothingQuality = 'high'; g.drawImage(a, 0, 0, 1024, 576); g.fillStyle = 'rgba(19,21,27,.46)'; g.fillRect(0, 0, 1024, 576); tx.needsUpdate = true };
    im.src = 'arte/carga6.jpg?v=3';
  }
  function epico() {
    return tex(2048, 1152, (g, w, h) => {
      let sd = 11; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
      const fx = w * .4, fy = h * .66;   // el foco de luz queda detrás del personaje
      const gr = g.createLinearGradient(0, 0, 0, h);
      [[0, '#05060f'], [.22, '#0c1030'], [.42, '#221a44'], [.55, '#4a2a48'], [.62, '#9a5a3c'], [.665, '#f0b060'], [.69, '#a8603a'], [.75, '#3a2230'], [.88, '#140c16'], [1, '#07050a']].forEach(([k, c]) => gr.addColorStop(k, c));
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      // estrellas arriba
      for (let i = 0; i < 420; i++) { const y = rn() * h * .5, a = (1 - y / (h * .5)) * (.25 + rn() * .75), r = rn() < .06 ? 1.8 : .9;
        g.fillStyle = `rgba(${220 + rn() * 35 | 0},${220 + rn() * 35 | 0},255,${a})`; g.beginPath(); g.arc(rn() * w, y, r, 0, 6.283); g.fill() }
      // resplandor grande detrás del héroe
      let q = g.createRadialGradient(fx, fy, 0, fx, fy, w * .55); q.addColorStop(0, 'rgba(255,214,140,.85)'); q.addColorStop(.12, 'rgba(255,170,90,.45)'); q.addColorStop(.4, 'rgba(160,80,110,.18)'); q.addColorStop(1, 'rgba(40,20,60,0)');
      g.globalCompositeOperation = 'lighter'; g.fillStyle = q; g.fillRect(0, 0, w, h);
      // rayos de luz (dios-rayos) que se abren hacia arriba
      for (let i = 0; i < 26; i++) { const a = -Math.PI / 2 + (rn() - .5) * 2.6, sp = .012 + rn() * .05, L = h * (.7 + rn() * .6);
        const rg = g.createRadialGradient(fx, fy, 0, fx, fy, L); rg.addColorStop(0, `rgba(255,220,160,${.1 + rn() * .14})`); rg.addColorStop(1, 'rgba(255,200,140,0)');
        g.fillStyle = rg; g.beginPath(); g.moveTo(fx, fy); g.arc(fx, fy, L, a - sp, a + sp); g.closePath(); g.fill() }
      g.globalCompositeOperation = 'source-over';
      // bancos de nubes: masa oscura violeta con el borde de abajo encendido en oro cerca del horizonte
      const nube = (x, y, s, osc, luz) => { for (let k = 0; k < 14; k++) { const cx = x + (rn() - .5) * s * 3.2, cy = y + (rn() - .5) * s * .35, r = s * (.35 + rn() * .55);
        let c = g.createRadialGradient(cx, cy, 0, cx, cy, r); c.addColorStop(0, `rgba(${osc},.7)`); c.addColorStop(.6, `rgba(${osc},.35)`); c.addColorStop(1, `rgba(${osc},0)`);
        g.fillStyle = c; g.beginPath(); g.ellipse(cx, cy, r * 2.2, r * .42, 0, 0, 6.283); g.fill();
        if (luz > 0) { g.globalCompositeOperation = 'lighter'; c = g.createRadialGradient(cx, cy + r * .35, 0, cx, cy + r * .35, r * .9); c.addColorStop(0, `rgba(255,170,90,${luz})`); c.addColorStop(1, 'rgba(255,150,80,0)');
          g.fillStyle = c; g.beginPath(); g.ellipse(cx, cy + r * .3, r * 1.4, r * .35, 0, 0, 6.283); g.fill(); g.globalCompositeOperation = 'source-over' } } };
      for (let i = 0; i < 7; i++) nube(rn() * w, h * (.12 + rn() * .14), 26 + rn() * 30, '30,26,60', 0);
      for (let i = 0; i < 12; i++) { const x = rn() * w; nube(x, h * (.36 + rn() * .14), 60 + rn() * 70, '48,30,64', .16 * Math.max(0, 1 - Math.abs(x - fx) / w * 1.6)) }
      for (let i = 0; i < 16; i++) { const x = rn() * w; nube(x, h * (.56 + rn() * .07), 50 + rn() * 60, '86,44,60', .35 * Math.max(0, 1 - Math.abs(x - fx) / w * 1.4)) }
      // montañas lejanas y la ciudadela en silueta sobre el horizonte
      const hz = h * .672;
      const sierra = (y0, amp, col, n) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, h); let y = y0; for (let x = 0; x <= w; x += w / n) { y = y0 - amp * (.3 + rn() * .7) * (1 - .55 * Math.exp(-Math.pow((x - fx) / (w * .12), 2))); g.lineTo(x, y) } g.lineTo(w, h); g.closePath(); g.fill() };
      sierra(hz + 6, 46, '#3a2236', 34); sierra(hz + 18, 30, '#22142a', 52);
      const torre = (x, bw, th, col) => { g.fillStyle = col; g.fillRect(x - bw / 2, hz - th, bw, th + 40); g.beginPath(); g.moveTo(x - bw * .65, hz - th); g.lineTo(x, hz - th - bw * 2.2); g.lineTo(x + bw * .65, hz - th); g.fill();
        g.fillStyle = 'rgba(255,190,100,.85)'; for (let k = 0; k < 3; k++) if (rn() < .7) g.fillRect(x - 1.5, hz - th * (.3 + k * .22), 3, 5) };
      [[.08, 18, 120], [.12, 26, 190], [.15, 16, 140], [.185, 30, 240], [.22, 20, 150], [.26, 14, 100]].forEach(([u, bw, th]) => torre(w * u, bw, th, '#1a0f1e'));
      [[.7, 16, 110], [.74, 28, 200], [.78, 18, 150], [.83, 24, 170], [.87, 14, 95]].forEach(([u, bw, th]) => torre(w * u, bw, th, '#1a0f1e'));
      g.fillStyle = '#1a0f1e'; g.fillRect(w * .06, hz - 60, w * .22, 70); g.fillRect(w * .69, hz - 55, w * .2, 65);
      // bruma dorada sobre el horizonte
      q = g.createLinearGradient(0, hz - 40, 0, hz + 60); q.addColorStop(0, 'rgba(255,180,110,0)'); q.addColorStop(.5, 'rgba(255,180,110,.28)'); q.addColorStop(1, 'rgba(255,180,110,0)'); g.fillStyle = q; g.fillRect(0, hz - 40, w, 100);
      // suelo: abismo oscuro con reflejo cálido bajo el foco
      q = g.createLinearGradient(0, hz + 30, 0, h); q.addColorStop(0, 'rgba(10,6,14,.6)'); q.addColorStop(1, 'rgba(4,3,6,1)'); g.fillStyle = q; g.fillRect(0, hz + 30, w, h);
      q = g.createRadialGradient(fx, hz + 40, 0, fx, hz + 40, w * .3); q.addColorStop(0, 'rgba(255,170,90,.22)'); q.addColorStop(1, 'rgba(255,170,90,0)'); g.globalCompositeOperation = 'lighter'; g.fillStyle = q; g.fillRect(0, hz, w, h - hz); g.globalCompositeOperation = 'source-over';
      // viñeta
      q = g.createRadialGradient(fx, h * .55, h * .35, fx, h * .55, w * .75); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(0,0,0,.75)'); g.fillStyle = q; g.fillRect(0, 0, w, h);
    });
  }
  function cielo() {
    return tex(1024, 1024, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5f9fe3'); gr.addColorStop(.45, '#9cc8f2'); gr.addColorStop(.7, '#d6e9fb'); gr.addColorStop(1, '#eef6ff'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      const sol = g.createRadialGradient(w * .7, h * .18, 0, w * .7, h * .18, w * .45); sol.addColorStop(0, 'rgba(255,252,235,.75)'); sol.addColorStop(1, 'rgba(255,252,235,0)'); g.fillStyle = sol; g.fillRect(0, 0, w, h);
      let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
      const nube = (x, y, s, a) => { for (let k = 0; k < 9; k++) { const cx = x + (rnd() - .5) * s * 2.2, cy = y + (rnd() - .5) * s * .5, r = s * (.45 + rnd() * .5);
        const q = g.createRadialGradient(cx, cy - r * .2, 0, cx, cy, r); q.addColorStop(0, `rgba(255,255,255,${a})`); q.addColorStop(.6, `rgba(255,255,255,${a * .6})`); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.beginPath(); g.arc(cx, cy, r, 0, 6.283); g.fill() } };
      for (let i = 0; i < 7; i++) nube(rnd() * w, h * (.2 + rnd() * .25), 40 + rnd() * 50, .5);
      for (let i = 0; i < 14; i++) nube(rnd() * w, h * (.62 + rnd() * .3), 70 + rnd() * 80, .85);
    });
  }
  function estudio() {
    if (E3) return E3;
    const sc = new T.Scene(), add = (m, ...p) => { m.position.set(...p); sc.add(m); return m };
    // fondo oscuro del salón (el usuario lo prefiere al cielo claro); cielo() queda por si se quiere probar de nuevo
    if (EPICO) fondoMundo(sc); else sc.background = CIELO ? cielo() : tex(8, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0b0a14'); gr.addColorStop(.38, '#1c1a2a'); gr.addColorStop(.62, '#2b2430'); gr.addColorStop(.78, '#17131a'); gr.addColorStop(1, '#060508'); g.fillStyle = gr; g.fillRect(0, 0, w, h) });
    try { sc.environment = envMap() } catch (e) {}
    sc.add(EPICO ? new T.HemisphereLight(0x8c90c8, 0x2a1820, .6) : CIELO ? new T.HemisphereLight(0xeaf4ff, 0xb9c9dc, .95) : new T.HemisphereLight(0xfff1dc, 0x2a2026, .55));
    const key = new T.DirectionalLight(0xfff0dc, 1.5); key.position.set(2.6, 4.2, 3.6); sc.add(key);
    const rim = new T.DirectionalLight(0xa9b8ff, 1.5); rim.position.set(-3, 2.6, -3.2); sc.add(rim);
    const rim2 = new T.DirectionalLight(0xffc89a, 1); rim2.position.set(3.4, 1.6, -2.6); sc.add(rim2);
    const fill = new T.DirectionalLight(0xc8d8ff, .4); fill.position.set(-3, 1.2, 2.5); sc.add(fill);
    if (EPICO) { rim2.intensity = 2.4; rim2.color.set(0xffb070); rim2.position.set(1.2, 2.2, -3.6); rim.intensity = 1.2; key.intensity = 1.35; key.color.set(0xffe6c8) }   // contraluz del atardecer
    const add2 = o => Object.assign({ transparent: true, depthWrite: false, blending: T.AdditiveBlending }, o);
    const plano = (w, mat, y, rotX = true) => { const m = add(new T.Mesh(new T.PlaneGeometry(w, w), mat), 0, y, 0); if (rotX) m.rotation.x = -Math.PI / 2; return m };
    const cyan = new T.Color(CY);
    // suelo: rejilla holográfica que se desvanece
    const rej = tex(512, 512, (g, w) => { g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.2; for (let i = 0; i <= w; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, w); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke() }
      g.globalCompositeOperation = 'destination-in'; const r = g.createRadialGradient(256, 256, 0, 256, 256, 256); r.addColorStop(0, '#fff'); r.addColorStop(.55, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w) });
    const piso = plano(7, new T.MeshStandardMaterial({ map: losas(), transparent: true, depthWrite: false, metalness: 0, roughness: .85 }), .002);
    const rejilla = plano(16, new T.MeshBasicMaterial(add2({ map: rej, color: cyan, opacity: .14 })), 0);
    const sombra = plano(5, new T.MeshBasicMaterial({ map: tex(128, 128, g => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(0,0,0,.85)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128) }), transparent: true, depthWrite: false }), .005);
    // anillo HUD grande en el suelo (gira lento) y otro detrás del personaje
    const hudS = plano(4.6, new T.MeshBasicMaterial(add2({ map: suelo3(), color: cyan, opacity: .5 })), .012);
    const hudB = add(new T.Mesh(new T.PlaneGeometry(5.4, 5.4), new T.MeshBasicMaterial(add2({ map: roseton(), color: cyan, opacity: .16 }))), 0, 1.5, -2.4);
    // pedestal: base oscura de metal, canal de luz y placa con runas
    const met = (c, m, r) => new T.MeshStandardMaterial({ color: new T.Color(c).convertSRGBToLinear(), metalness: m, roughness: r });
    // pedestal de piedra tallada con ribetes de oro
    const ped = [add(new T.Mesh(new T.CylinderGeometry(1.12, 1.24, .12, 8), met('#36312c', .05, .8)), 0, .06, 0)]; ped[0].rotation.y = Math.PI / 8;
    ped.push(add(new T.Mesh(new T.CylinderGeometry(1.02, 1.1, .1, 72), met('#433d37', .05, .75)), 0, .17, 0));
    ped.push(add(new T.Mesh(new T.CylinderGeometry(.94, .98, .05, 72), met('#4e4740', .1, .55)), 0, .245, 0));
    for (const [r, y] of [[1.1, .222], [1.24, .002], [.98, .272]]) { const o = add(new T.Mesh(new T.TorusGeometry(r, .016, 8, 96), met('#d8b36a', 1, .3)), 0, y, 0); o.rotation.x = Math.PI / 2; ped.push(o) }
    // nubes bajo los pies, en lugar del pedestal de piedra
    const nubeT = tex(128, 128, g => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,.95)'); r.addColorStop(.55, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128) });
    const nubes = []; for (let i = 0; i < (CIELO ? 16 : 0); i++) { const a = i / 16 * 6.283 + (i % 3) * .3, r = .55 + (i % 4) * .22, sp = new T.Sprite(new T.SpriteMaterial({ map: nubeT, transparent: true, depthWrite: false, opacity: .9 }));
      sp.scale.set(1.1 + (i % 3) * .35, .55 + (i % 2) * .2, 1); add(sp, Math.cos(a) * r, .05 + (i % 3) * .05, Math.sin(a) * r * .7); sp.userData.ph = i; nubes.push(sp) }
    const canal = add(new T.Mesh(new T.CylinderGeometry(1.105, 1.105, .022, 72, 1, true), new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide })), 0, .2, 0);
    const borde = add(new T.Mesh(new T.TorusGeometry(.985, .01, 6, 128), new T.MeshBasicMaterial({ color: 0xffffff })), 0, .27, 0); borde.rotation.x = Math.PI / 2;
    const ocho = add(new T.Mesh(new T.TorusGeometry(1.2, .008, 4, 8), new T.MeshBasicMaterial({ color: 0xffffff })), 0, .121, 0); ocho.rotation.x = Math.PI / 2; ocho.rotation.z = Math.PI / 8;
    const runa = plano(1.86, new T.MeshBasicMaterial(add2({ map: RUNE, opacity: .55 })), .272);
    const luzP = plano(4, new T.MeshBasicMaterial(add2({ map: GLOW, opacity: .3 })), .02);
    // arcos que orbitan el pedestal
    const arcos = []; [[1.34, .018, 1.7, .32, 1], [1.46, .01, 2.6, .36, -1], [1.58, .006, 4.2, .29, 1]].forEach(([r, w, L, y, d], i) => {
      const m = add(new T.Mesh(new T.RingGeometry(r, r + w, 96, 1, 0, L), new T.MeshBasicMaterial(add2({ color: 0xffffff, side: T.DoubleSide, opacity: .7 - i * .15 }))), 0, y, 0); m.rotation.x = -Math.PI / 2; m.userData.d = d * (.35 + i * .15); arcos.push(m) });
    // órbita inclinada alrededor del personaje
    const orb = add(new T.Mesh(new T.TorusGeometry(1.05, .006, 4, 160, 5.2), new T.MeshBasicMaterial(add2({ color: 0xffffff, opacity: .45 }))), 0, 1.1, 0); orb.rotation.set(Math.PI / 2 - .32, .18, 0);
    const orbP = new T.Sprite(new T.SpriteMaterial(add2({ map: GLOW, opacity: .9 }))); orbP.scale.setScalar(.16); sc.add(orbP);
    // haz de luz que sube del pedestal
    const haz = add(new T.Mesh(new T.CylinderGeometry(.9, .98, 2.4, 48, 1, true), new T.MeshBasicMaterial(add2({ side: T.DoubleSide, opacity: .06,
      map: tex(4, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.6, 'rgba(255,255,255,.22)'); gr.addColorStop(1, 'rgba(255,255,255,1)'); g.fillStyle = gr; g.fillRect(0, 0, w, h) }) }))), 0, 1.47, 0);
    // columnas de luz al fondo
    const colT = tex(8, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, 'rgba(255,255,255,.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h) });
    const cols = []; for (let i = 0; i < 9; i++) { const a = -1.1 + i * .28, R = 4.2 + (i % 3) * .5, hh = 3 + (i * 7 % 4);
      const m = add(new T.Mesh(new T.PlaneGeometry(.05 + (i % 2) * .05, hh), new T.MeshBasicMaterial(add2({ map: colT, color: cyan, opacity: .35 }))), Math.sin(a) * R, hh / 2 - .2, -Math.cos(a) * R - .5); m.userData.ph = i * 1.7; cols.push(m) }
    // halo detrás del personaje
    const halo = new T.Sprite(new T.SpriteMaterial(add2({ map: GLOW, opacity: .22 }))); halo.scale.set(6, 6, 1); add(halo, 0, 1.3, -1.8);
    // anillo de escaneo (sube por el cuerpo al equipar o refinar)
    const scan = add(new T.Mesh(new T.TorusGeometry(.62, .012, 6, 96), new T.MeshBasicMaterial(add2({ color: 0xffffff, opacity: 0 }))), 0, 0, 0); scan.rotation.x = Math.PI / 2;
    const scanD = plano(1.6, new T.MeshBasicMaterial(add2({ map: GLOW, opacity: 0 })), 0);
    // motas que suben
    const motas = []; for (let i = 0; i < 40; i++) { const s = new T.Sprite(new T.SpriteMaterial(add2({ map: GLOW, opacity: 0 }))); const a = Math.random() * 6.283, r = .35 + Math.random() * .75;
      s.userData = { a, r, y: Math.random() * 2.8, v: .22 + Math.random() * .45, z: .03 + Math.random() * .07 }; sc.add(s); motas.push(s) }
    const hold = new T.Group(); hold.position.y = .27; sc.add(hold);
    const cam3 = new T.PerspectiveCamera(26, 1, .1, 80);
    // nada de interfaz futurista: sin rejilla, sin órbitas ni columnas de luz; el escaneo es sólo un resplandor
    for (const o of [rejilla, orb, orbP, scan, ...arcos, ...cols]) o.visible = false;
    if (CIELO) { for (const o of [piso, hudS, hudB, runa, luzP, canal, borde, ocho, haz, ...ped]) o.visible = false; sombra.material.opacity = .35 }
    if (EPICO) { for (const o of [hudS, ocho, haz]) o.visible = false; hudB.position.set(0, 1.55, -2.6); hudB.scale.setScalar(1.25);
      // estrado de piedra oscura (no blanca): poco reflejo del entorno, sólo los filetes de oro brillan
      const tonos = ['#2a2630', '#34303c', '#3c3746']; ped.forEach((m, i) => { const mt = m.material; if (mt.metalness < .5) m.material = new T.MeshLambertMaterial({ color: new T.Color(tonos[Math.min(2, i)]).convertSRGBToLinear() }); else mt.envMapIntensity = .9 });   // piedra mate: el contraluz no la vuelve blanca
      const rad = m => { const tp = m.geometry.type; if (/Torus|Plane/.test(tp)) { m.scale.x *= .82; m.scale.y *= .82 } else { m.scale.x *= .82; m.scale.z *= .82 } }; for (const m of [...ped, canal, borde, runa]) rad(m) }
    // losa de dos tonos con corte duro y tarima plana: nada de aros dorados, piedra ni runas
    const losa = [[-.34, 1.36], [.68, .68]].map(([x, w]) => { const m = new T.Mesh(new T.PlaneGeometry(w, 16), new T.MeshBasicMaterial({ toneMapped: false, fog: false })); m.matrixAutoUpdate = false; m.matrix.set(1, .16, 0, x, 0, 1, 0, 1, 0, 0, 1, -2.4, 0, 0, 0, 1); sc.add(m); return m });
    for (const o of [piso, hudB, runa, canal, borde, ...ped.slice(3), ped[0]]) o.visible = false;
    const plana = c => new T.MeshBasicMaterial({ color: new T.Color(c).convertSRGBToLinear(), toneMapped: false }); ped[1].material = [plana('#13151b'), plana('#1b1e26'), plana('#1b1e26')]; ped[2].material = [plana('#e9ebf0'), plana('#2b303b'), plana('#2b303b')];
    E3 = { losa, sc, cam: cam3, piso, hold, canal, borde, ocho, runa, luzP, haz, halo, motas, arcos, orb, orbP, hudS, hudB, rejilla, cols, scan, scanD, sombra,
      col: new T.Color(colorEtapa()), flash: 0, fcol: new T.Color('#ffffff'), box: { h: 1.9 }, intro: 1, sc0: -1, scol: new T.Color(CY), carga: 0, ccol: new T.Color('#ffd34a') };
    return E3;
  }
  // color del pedestal: la etapa más alta que llevas (y oro si hay resonancia)
  function colorEtapa() { if (!st.on && V) return F.ETAPAS[V.t].c; const ac = document.documentElement.style.getPropertyValue('--ac').trim(); if (ac) return ac; let t = -1; for (const s of F.SLOT_K) if (S.eq[s]) t = Math.max(t, S.eq[s].t); const rs = F.resonancia(); return rs.t >= 2 ? '#ffd77a' : t >= 0 ? F.ETAPAS[t].c : '#7fb6ff' }
  function destello(c) { if (!E3) return; E3.flash = 1; E3.fcol.set(c || colorEtapa()) }
  function escanear(c) { if (!E3) return; E3.sc0 = 0; E3.scol.set(c || CY) }
  function carga(c) { if (!E3) return; E3.carga = 1; E3.ccol.set(c || '#ffd34a') }
  function fallo() { if (!E3) return; E3.flash = .6; E3.fcol.set('#5a6070') }
  function golpe() { if (!M || !M.ent.P) return; try { play(M.ent, [[.25, { uaR: [-2.2, 0, -.3], laR: [-.6, 0, 0] }, 'o'], [.18, { uaR: [.4, 0, -.2], laR: [-.2, 0, 0], s: [.2, 0, 0] }, 'i']], '#ffd34a') } catch (e) {} }
  function pose(s) { if (!M || !M.ent.P) return; try { if (s === 'arma') play(M.ent, (COMBO[M.ent.P.style] || COMBO.espada)[0].map(([d, p, z, f]) => [d, p, z, /slash/.test(f) ? f : null]), M.ent.P.wcol); else play(M.ent, [[.3, { s: [-.12, 0, 0], hd: [-.15, 0, 0], uaL: [0, 0, .5], uaR: [0, 0, -.5] }, 'o'], [.35, {}, 'io']], '#fff') } catch (e) {} }
  // las luces del escenario son más fuertes que las del mundo: el equipo pintado usa una copia un poco más oscura
  const TN = new Map(); function tenue(m) { let c = TN.get(m); if (!c) { c = m.clone(); c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; c.color.multiplyScalar(.6); TN.set(m, c) } return c }
  // vitrina: la forja, el refinado, el grimorio y la tienda muestran a tu héroe con la pieza puesta
  let V = null, fy = .5, fz = 1; const FOCO = { cabeza: [.83, 1.75], cuerpo: [.6, 1.3], manos: [.47, 1.35], pies: [.2, 1.6], arma: [.5, 1], espalda: [.55, 1.05], anillo: [.5, 1.05], colgante: [.66, 1.5] };
  const win0 = document.getElementById('win'), enVitrina = () => !st.on && !win0.hidden && win0.classList.contains('tl');
  function vitrina(it) { const n = !V || V.s !== it.s; V = { s: it.s, t: it.t, x: it.x || null }; if (n) { yaw = it.s === 'espalda' ? 2.75 : .3; vYaw = 0; idle = -4 } if (!E3) { estudio(); E3.intro = 0 } else if (!document.body.classList.contains('taller-on')) E3.intro = .4; modelo(); if (n && it.s === 'arma') setTimeout(() => pose('arma'), 250) }
  new MutationObserver(() => { const a = enVitrina(); document.body.classList.toggle('taller-on', a); if (!a && !st.on) drag = null }).observe(win0, { attributes: true, attributeFilter: ['hidden', 'class'] });
  win0.addEventListener('pointerdown', e => { if (e.target.closest('.fj-vit')) { drag = { x: e.clientX, id: e.pointerId, lt: performance.now() }; idle = 0; vYaw = 0 } });
  addEventListener('pointermove', e => { if (st.on || !drag || e.pointerId !== drag.id) return; const dx = e.clientX - drag.x; drag.x = e.clientX; yaw += dx * .011; idle = 0 });
  for (const k of ['pointerup', 'pointercancel']) addEventListener(k, e => { if (!st.on && drag && e.pointerId === drag.id) drag = null });
  async function modelo() {
    const o = Object.assign({}, S.o), pz = !st.on && V; if (st.prev) ponAp(o, st.prev.c, st.prev.k);
    if (pz) { o.ap = Object.assign({}, o.ap); delete o.ap[pz.s]; if (VISIBLE.includes(pz.s)) { o.traje = 'none'; if ('t_' + pz.s in o) o['t_' + pz.s] = 'none' } }
    conAlas(o); if (pz && VISIBLE.includes(pz.s)) { if (pz.x) o.oc = pz.x; else { o.eq[pz.s] = pz.t; if (pz.s === 'arma') o.oc = '' } }
    const key = S.cls + JSON.stringify(o); if (key === mKey && M) return; mKey = key; const tk = ++mTok;
    let r; try { r = await buildChar(S.cls, o) } catch (e) { console.warn('heroe', e); return }
    if (tk !== mTok || !E3) return;
    if (M) E3.hold.remove(M.g);
    r.g.traverse(n => { if (n.isMesh) { if (n.material.isMeshToonMaterial && n.material.userData.done) n.material = tenue(n.material); n.castShadow = false; n.frustumCulled = false; if (/^HEROE/.test(n.material.name || '')) n.material.color.setScalar(.5) } });   // las luces del escenario queman a los héroes de una pieza
    M = { g: r.g, s0: r.g.scale.x, ent: { P: r.P, ticks: r.ticks, x: 0, z: 0, mv: 0, walkPh: 0, blink: 2, face: 0, show: true } }; E3.hold.add(r.g);
    r.g.updateMatrixWorld(true); const au = r.g.children.filter(n => n.userData.aura); au.forEach(n => r.g.remove(n)); const bb = new T.Box3().setFromObject(r.g); au.forEach(n => r.g.add(n)); if (isFinite(bb.max.y)) { E3.box.h = Math.min(3.2, Math.max(1.4, bb.max.y - Math.max(0, bb.min.y))) }
    M.pop = 0;
  }
  const _c = new T.Color(), _c2 = new T.Color(), _c3 = new T.Color(), _cw = new T.Color(1, 1, 1), _cg = new T.Color('#2b303b').convertSRGBToLinear();
  const ez = k => 1 - Math.pow(1 - Math.min(1, Math.max(0, k)), 3);
  function render(dt, t) {
    const E = estudio(), vt = !st.on, st0 = vt ? document.querySelector('#win .fj-vit') : H && H.querySelector('#hxStage'); if (!st0) return R.render(scene, cam);
    const rc = st0.getBoundingClientRect(), W = innerWidth, Hh = innerHeight, cx = rc.left + rc.width / 2, cy = rc.top + rc.height * (vt ? .46 : .5);
    t3 += dt; E.intro = Math.min(1, E.intro + dt * .9); const IN = ez(E.intro);
    if (!drag) { yaw += vYaw * dt; vYaw *= Math.pow(.04, dt); idle += dt; if (idle > 3) yaw += dt * .22 * Math.min(1, (idle - 3) / 2) }
    E.hold.rotation.y = yaw + (1 - IN) * -1.6;
    // encuadre: el personaje ocupa ~78% del alto del escenario; al abrir, la cámara se acerca
    const tn = Math.tan(T.MathUtils.degToRad(E.cam.fov / 2)), hgt = E.box.h + .55;
    let d = Math.max(hgt * Hh / (Math.max(120, rc.height) * (vt ? .8 : rc.height < 320 ? .94 : .88) * 2 * tn), 1.45 * Hh / (Math.max(120, rc.width) * .96 * 2 * tn)) / zf;
    const fo = vt && V ? FOCO[V.s] || [.5, 1] : [.5, 1]; fy += (fo[0] - fy) * Math.min(1, dt * 5); fz += (fo[1] - fz) * Math.min(1, dt * 5); if (vt) d /= fz;
    d *= 1 + (1 - IN) * .45;
    const ty = .27 + E.box.h * (vt ? fy : .5); E.cam.position.set(Math.sin((1 - IN) * .5) * d * .3, ty + d * .12 + (1 - IN) * .8, d); E.cam.lookAt(0, ty, 0);
    E.cam.aspect = W / Hh; E.cam.setViewOffset(W, Hh, W / 2 - cx, Hh / 2 - cy, W, Hh); E.cam.updateProjectionMatrix();
    // colores
    _c.set(colorEtapa()); E.col.lerp(_c, Math.min(1, dt * 7)); E.flash = Math.max(0, E.flash - dt * 1.3); E.carga = Math.max(0, E.carga - dt * 1.05);
    const fl = E.flash, cg = E.carga > 0 ? Math.sin((1 - E.carga) * Math.PI) : 0, cc = _c.copy(E.col).lerp(E.fcol, fl * .8).lerp(E.ccol, cg * .7);
    _c2.set(CY).lerp(E.fcol, fl * .6).lerp(E.ccol, cg * .6);
    _c3.copy(E.col).convertSRGBToLinear(); if (vt) _c3.lerp(_cg, .28); E.losa[0].material.color.copy(_c3).lerp(_cw, fl * .5 + cg * .25); E.losa[1].material.color.copy(_c3).multiplyScalar(.62).lerp(_cw, fl * .35);
    for (const m of [E.canal, E.borde, E.runa, E.luzP, E.haz, E.halo, E.ocho]) m.material.color.copy(cc);
    for (const m of [E.hudS, E.hudB, E.orb, E.orbP, ...E.arcos]) m.material.color.copy(_c2);
    // anillos y hud
    E.runa.rotation.z += dt * (.12 + cg * 3); E.hudS.rotation.z -= dt * (.004 + cg * .3);
    E.hudS.scale.setScalar(.6 + .4 * IN); E.hudS.material.opacity = (.2 + fl * .4 + cg * .4) * IN; E.hudB.material.opacity = (.1 + fl * .12) * IN;
    E.arcos.forEach((m, i) => { m.rotation.z += dt * m.userData.d * (1 + cg * 6); m.scale.setScalar(.7 + .3 * ez(E.intro * 1.4 - i * .15)); m.material.opacity = (.7 - i * .15 + fl * .3) * IN });
    E.orb.rotation.z += dt * (.5 + cg * 4); const oa = E.orb.rotation.z; // punto que viaja por la órbita
    E.orbP.position.set(Math.cos(-oa) * 1.05, 1.1 + Math.sin(-oa) * 1.05 * Math.sin(.32), Math.sin(-oa) * 1.05 * Math.cos(.32)); E.orb.material.opacity = (.35 + fl * .3) * IN; E.orbP.material.opacity = .9 * IN;
    E.runa.material.opacity = .13 + Math.sin(t3 * 1.6) * .04 + fl * .5 + cg * .4; E.haz.material.opacity = (.05 + Math.sin(t3 * .9) * .015 + fl * .3 + cg * .25) * IN;
    E.canal.material.opacity = 1; E.luzP.material.opacity = (EPICO ? .04 : .14) + fl * .5 + cg * .4; E.halo.material.opacity = .18 + fl * .3; E.halo.scale.setScalar(6 + fl * 2.5);
    E.rejilla.material.opacity = .12 * IN + fl * .08;
    for (const m of E.cols) m.material.opacity = (.18 + .17 * Math.sin(t3 * .7 + m.userData.ph)) * IN;
    // escaneo
    if (E.sc0 >= 0) { E.sc0 += dt / .95; const k = E.sc0, y = .27 + ez(k) * (E.box.h + .2), o = k < .15 ? k / .15 : 1 - Math.max(0, (k - .6) / .4);
      E.scan.position.y = y; E.scanD.position.y = y; E.scan.material.opacity = o; E.scanD.material.opacity = o * .45; E.scan.material.color.copy(E.scol); E.scanD.material.color.copy(E.scol);
      E.scan.scale.setScalar(1 + Math.sin(k * Math.PI) * .15); if (k >= 1) { E.sc0 = -1; E.scan.material.opacity = 0; E.scanD.material.opacity = 0 } }
    for (const s of E.motas) { const u = s.userData; u.y += u.v * dt * (1 + fl * 3 + cg * 4); if (u.y > 3) { u.y = 0; u.a = Math.random() * 6.283 } u.a += dt * (.15 + cg * 2);
      s.position.set(Math.cos(u.a) * u.r, .27 + u.y, Math.sin(u.a) * u.r); s.scale.setScalar(u.z * (1 + fl)); s.material.color.copy(cc); s.material.opacity = Math.sin(u.y / 3 * Math.PI) * .85 * IN }
    E.hold.position.y = .27 - (1 - IN) * .25;
    if (M) { if (M.pop < 1) { M.pop = Math.min(1, M.pop + dt * 4); const k = ez(M.pop); M.g.scale.setScalar((.9 + .1 * k) * M.s0) } charTick(M.ent, t, dt) }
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
      else if (k === 'v') { e.stopImmediatePropagation(); st.modo = 'ap'; pintar(); modelo(); entrada() } }, true);
    addEventListener('resize', () => { if (st.on) requestAnimationFrame(lineas) });
  }
  function abrir(modo) {
    if (!S || !G.started) return; if (!S.eq) F.init(); crear(); try { $i('win').hidden = true; closeDlg() } catch (e) {}
    if (modo) st.modo = modo; st.prev = null; st.enc = null; st.busy = false; st.res = null; st.pw = null; idle = 9; zf = 1;
    st.on = true; H.hidden = false; document.body.classList.add('heroe-on'); estudio(); E3.intro = 0; pintar(); entrada(); modelo(); setTimeout(() => escanear(), 450);
  }
  function cerrar() {
    if (!st.on) return; st.on = false; if (H) H.hidden = true; document.body.classList.remove('heroe-on'); st.prev = null; st.enc = null; drag = null;
    try { updHud(true) } catch (e) {}
  }

  // ---------------- enganches ----------------
  F.bolsa = () => { st.tab = 'bag'; abrir('eq') };
  bolsa = () => { st.tab = 'bag'; abrir('eq') };
  vestir = () => abrir('ap');
  vestidor = () => { try { closeDlg() } catch (e) {} abrir('ap') };

  return { abrir, cerrar, render, get abierto() { return st.on || enVitrina() }, vitrina, golpe, carga, destello, escanear, fallo, st, get E3() { return E3 }, fijar(y, z) { yaw = y; vYaw = 0; idle = -1e9; if (z) zf = z } };
})();
