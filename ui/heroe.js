// ui/heroe.js — pantalla del Héroe (como en los MMO modernos): el personaje en 3D sobre un pedestal en el centro,
// 8 ranuras de equipo + 8 ranuras de apariencia (costume) a los lados, y a la derecha atributos, bolsa, refinado y encantamientos.
// Reglas: lo comprado es sólo apariencia (sin brillo ni poder); lo que brilla (rareza, refinado, auras) se gana jugando.
const HEROE = (() => {
  const F = FORJA;
  const GL = ['cabeza', 'cuerpo', 'manos', 'pies'], GR = ['arma', 'espalda', 'anillo', 'colgante'];
  const CAT = { full: { n: 'Traje', ico: 'tunica' }, arma: { n: 'Arma', ico: 'espada' }, cuerpo: { n: 'Cuerpo', ico: 'armadura' }, manos: { n: 'Manos', ico: 'guantelete' }, pies: { n: 'Pies', ico: 'bota' }, cabeza: { n: 'Cabeza', ico: 'yelmo' }, cara: { n: 'Cara', ico: 'gema' }, boca: { n: 'Boca', ico: 'sello' },
    espalda: { n: 'Espalda', ico: 'alas' }, cola: { n: 'Cola', ico: 'espiritu' }, mascota: { n: 'Mascota', ico: 'garra' }, aura: { n: 'Aura', ico: 'halo' } };
  const AL = ['cabeza', 'cuerpo', 'manos', 'pies'], AR = ['arma', 'espalda', 'full', 'aura'], AX = ['full', 'arma', 'cabeza', 'cuerpo', 'manos', 'pies', 'espalda', 'cola', 'cara', 'boca', 'mascota', 'aura'], ANC = { full: 'Sets', arma: 'Armas', cuerpo: 'Coraza', espalda: 'Alas' };
  const SRC = { tienda: 'Tienda', evento: 'Evento', mazmorra: 'Mazmorra', logro: 'Logro', clase: 'Clase', oculta: 'Arma oculta', forja: 'Forja', pronto: 'Próximamente', calendario: 'Calendario', arena: 'Arena' };
  const CY = '#e6c27a';
  const st = { on: false, modo: 'eq', tab: 'bag', bf: 'eq', flt: null, sel: null, op: null, res: null, enc: null, busy: false, cat: 'cuerpo', prev: null, pw: null };
  let H = null;
  const esc2 = s => typeof esc === 'function' ? esc(s) : String(s);
  const nf = n => Math.round(n).toLocaleString('es');
  const estilo = () => { try { return styleOf(S.cls) } catch (e) { return 'espada' } };

  // ---------------- apariencia (costume) ----------------
  const pri = k => k === 'none' ? 0 : k === 'no' ? .1 : /^x_/.test(k) ? .5 : /^e\d+$/.test(k) ? 2 : deClase(k) ? 1 : !AURAS[k] ? 3 : S.own['aura:' + k] ? 1.5 : AURAS[k].src === 'pronto' ? 4 : AURAS[k].src === 'oculta' ? 2 : 3;   // lo de tu clase va primero
  // en las ranuras visibles puedes lucir cualquier etapa que hayas tenido, aunque lleves otra puesta
  const tipoP = () => F.tipoArm(), pz = (c, t) => ({ s: c, t, q: 0, r: 0, a: [], e: [], b: c === 'arma' ? estilo() : tipoP() });
  function delEquipo(c) { const L = { none: { n: 'Lo que llevas', d: 'Se ve tu equipo.' } }; if (c !== 'arma') L.no = { n: 'Ocultar', d: 'Tu equipo sigue dando poder, pero no se ve.' };
    if (c === 'arma') for (const k in OCULTAS) if (S.own['arma:x_' + k]) L['x_' + k] = { n: OCULTAS[k].n, src: 'oculta', d: OCULTAS[k].lema, ic: 'oc/' + k + '_' + estilo(), c: OCULTAS[k].c };
    F.ETAPAS.forEach((E, t) => L['e' + t] = { n: F.nombre(pz(c, t)), src: 'forja', d: GAMA_N[GAMA(t)] + ' · ' + E.n + '. Se suma a tu ropero la primera vez que la consigues.', ic: F.icono(pz(c, t)), c: E.c }); for (const v of [101, 102, 103, 104]) if (S.own[c + ':e' + v]) { const q = ESTACION.pieza(c, v); if (q) L['e' + v] = { n: q.n, src: 'forja', d: 'Pieza de estación. Solo se fabrica cuando vuelve su mazmorra.', ic: 'ep/' + q.ic, c: q.c } } return L }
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
      <div class="hx-fhd">${hexIc(it, 'gde')}<div><b class="hx-fn">${esc2(F.nombre(it))}${it.r ? ` <em class="${rfc(it.r)}">+${it.r}</em>` : ''}</b>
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
    let h = `<div class="hx-h">Combate</div><div class="hx-stats">${fil.map(([k, v, ic], i) => `<div class="${i < 3 ? 'pri' : ''}"><span class="hx-si">${F.ico(ic, i < 3 ? '#ffd77a' : '#9fdcff')}</span><small>${k}</small><b>${v}</b></div>`).join('')}</div>`;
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
      h += `<div class="hx-bag">${L.map(it => tile(it, 'sel', st.sel === it.u)).join('')}${Array.from({ length: Math.max(0, (st.flt ? 28 : F.BAG) - L.length) }, () => '<i class="hx-tile vac"></i>').join('')}</div>`;
      if (!L.length) h += `<p class="hx-p">${st.flt ? 'No tienes piezas de ' + F.SLOT_N[st.flt].toLowerCase() + ' en la bolsa. Fórjalas con Torvald o cázalas.' : 'Tu bolsa no tiene equipo.'}</p>`;
    } else {   // objetos y materiales: las mismas casillas del equipo; al tocar una, su ficha aparece arriba
      const ob = st.bf === 'obj', L = ob ? [['pot', 'pocion', 'Poción Roja', S.pots, 'Cura el 30% de tu vida. Tecla F.', '#e0455a'], ['plr', 'alas', 'Pluma de Regreso', S.plR, 'Te lleva al instante a ' + MAPAS[S.save].n + '.', '#4a9fe0'], ['ple', 'alas', 'Pluma Errante', S.plE, 'Te salta a un lugar al azar de este mapa.', '#8a6ae0']].map(([k, ic, n, c, d, col]) => ({ k, n, c: c || 0, d, col, ic: F.ico(ic, col), usa: 1 }))
        : Object.entries(S.mats).filter(([, n]) => n > 0).map(([k, n]) => ({ k, n: F.matN(k), c: n, d: (MATS[k] && MATS[k].d) || '', col: (MATS[k] && MATS[k].c) || '#8fa4dc', ic: F.orb(k), deja: Object.values(MOBS).filter(m => (m.drops || m.drop || []).some && (m.drops || m.drop || []).some(q => (Array.isArray(q) ? q[0] : q) === k)).map(m => m.n) }));
      const x = L.find(q => q.k === st.ob) || L[0];
      h += x ? `<div class="hx-ob"><span class="hx-cas" style="--mc:${x.col}">${x.ic}</span><div><b>${esc2(x.n)} <em>×${x.c}</em></b><p>${esc2(x.d)}${x.deja && x.deja.length ? ' Lo sueltan: ' + esc2(x.deja.slice(0, 3).join(', ')) + '.' : x.d ? '' : 'Material de forja.'}</p></div>${x.usa ? `<button class="hx-btn${x.c ? '' : ' dis'}" data-a="${x.k}">Usar</button>` : ''}</div>` : '<p class="hx-p">Vacía. Caza monstruos: el botín se recoge solo.</p>';
      h += `<div class="hx-bag">${L.map(q => `<button class="hx-tile hx-cas${x === q ? ' on' : ''}${q.c ? '' : ' cero'}" data-a="ob" data-v="${q.k}" title="${esc2(q.n)}" style="--mc:${q.col}">${q.ic}<b class="hx-n">${q.c}</b></button>`).join('')}${Array.from({ length: Math.max(0, 42 - L.length) }, () => '<i class="hx-tile vac"></i>').join('')}</div>`;
    }
    return h;
  }
  function pDetalle(x) {
    const it = x.it, cmp = x.eq ? null : S.eq[it.s], pw = F.poderPieza(it), d = cmp ? pw - F.poderPieza(cmp) : pw;
    let h = `<div class="hx-tools"><button class="hx-back" data-a="back">‹ Volver</button><span class="hx-pp"><small>Poder</small> ${nf(pw)}${x.eq ? '' : ` <em class="${d >= 0 ? 'up' : 'dn'}">${d >= 0 ? '▲' : '▼'}${nf(Math.abs(d))}</em>`}</span></div>`;
    h += ficha(it, cmp);
    h += `<div class="hx-acts">${x.eq ? `<button class="hx-btn sec" data-a="quitar" data-v="${it.s}">Quitar</button>` : `<button class="hx-btn" data-a="equip" data-v="${it.u}">Equipar</button>`}
      <button class="hx-btn sec" data-a="salon" data-v="refino">${F.ico('martillo', '#ffd34a')} Refinar</button>
      <button class="hx-btn sec" data-a="salon" data-v="grimorio">${F.ico('pergamino', '#d59bff')} Encantar</button>${COMPARTIR.vale(it) ? `<button class="hx-btn sec" data-a="comp" data-v="${it.u}">Compartir</button>` : ''}</div>`;
    return h;
  }
  function pApariencia() {
    const c = st.cat, nv = Object.keys(S.fnv || {}).length, chips = `<div class="hx-cats">${AX.concat('fondo').map(x => `<button class="${c === x ? 'on' : ''}" data-a="cat" data-v="${x}"><img src="ui/ico/${x === 'fondo' ? 'mapa' : CAT[x].ico}.png?v=${window.ICV}" alt="">${ANC[x] || (x === 'fondo' ? 'Fondo' : CAT[x].n)}${x === 'fondo' && nv ? '<i class="dot"></i>' : ''}</button>`).join('')}</div>`; if (c === 'fondo') return chips + pFondos(); const L = items(c), k0 = actual(c), pv = st.prev && st.prev.c === c ? st.prev.k : null;
    let h = chips + `<div class="hx-h">${CAT[c].n} <small>${c === 'aura' ? 'se gana jugando' : 'apariencia'}</small></div>
      <p class="hx-p">${VISIBLE.includes(c) ? 'Luce cualquier pieza que hayas tenido y conserva el poder de la que llevas.' : 'Lo de la tienda es sólo apariencia: no brilla ni da poder.'} Toca algo para probártelo.</p>
      ${detalleAp(c, L, k0, pv)}<div class="hx-aps">${Object.entries(L).map(([k, it]) => { const o = origen(c, it), mio = tuyo(c, k), on = k0 === k, pr = pv === k;
        return `<button class="hx-ap${on ? ' on' : ''}${pr ? ' pr' : ''}${mio ? '' : ' lk'} o-${k === 'none' ? 'none' : o}" data-a="ap" data-v="${k}" aria-label="${esc2(it.n)}" style="${it.c ? '--ac:' + it.c : ''}">
          <span class="hx-ai">${it.ic ? F.ico(it.ic, it.c || '#fff') : k === 'none' || k === 'no' ? '' : `<img class="hx-af" src="ui/ico/ap/${c}_${k}.webp?v=${window.ICV}" alt="" loading="lazy" draggable="false" onerror="this.outerHTML='<b>'+this.closest('button').getAttribute('aria-label')+'</b>'">`}${mio || o === 'tienda' ? '' : '<i class="hx-lk"></i>'}</span><small>${k === 'none' ? VISIBLE.includes(c) ? 'Tu equipo' : 'Nada' : k === 'no' ? 'Ocultar' : mio || o !== 'tienda' ? esc2(it.n) : '300 ✦'}</small></button>` }).join('')}</div>`;
    if (/[?&]prueba\b/.test(location.search)) h += `<label class="hx-chk"><input type="checkbox" data-a="prueba" ${G.prueba ? 'checked' : ''}> Modo prueba: ver todo</label>`;
    return h;
  }
  function detalleAp(c, L, k0, pv) {
    let h = ''; const sk = pv || k0, it = L[sk];
    if (it && sk !== 'none' && sk !== 'no') {
      const o = origen(c, it), mio = tuyo(c, sk);
      h += `<div class="hx-apd"><b>${esc2(it.n)}</b><span class="hx-src s-${o}">${SRC[o]}</span><p>${esc2(it.d || '')}</p>`;
      const av = !mio && typeof HAZ !== 'undefined' && HAZ.avance(c === 'aura' ? sk : c + ':' + sk); if (av) h += `<div class="hx-av">${av.map(([n, a, b]) => `<div class="${a >= b ? 'ok' : ''}"><span>${n}</span><b>${a}/${b}</b><i style="--p:${a / b * 100}%"></i></div>`).join('')}</div>`;
      if (pv) h += mio ? `<button class="hx-btn xl" data-a="aput">Ponérmelo</button>` : o === 'tienda'
        ? `<button class="hx-btn xl${S.cris >= 300 ? '' : ' dis'}" data-a="abuy">Comprar por 300 ✦ <small>(tienes ${S.cris})</small></button>` : `<p class="hx-lock">${o === 'pronto' ? 'Todavía no se puede ganar: llegará con una próxima actualización.' : o === 'forja' ? '🔒 Fórjala con Torvald o consíguela de los monstruos.' : '🔒 Se gana jugando.'} Te la estás probando.</p>`;
      h += '</div>';
    }
    return h;
  }

  // ---------------- fondos que se ganan ----------------
  function pFondos() {
    const v = st.fpv || FONDOS.actual(), V = FONDOS.lista[v], mio = FONDOS.gano(v), K = Object.keys(FONDOS.lista), n = K.filter(FONDOS.gano).length;
    return `<div class="hx-fcab"><b>${esc2(V.n)}</b><span>${esc2(V.d)}</span>${mio ? '' : FONDOS.avance(v).map(([t, a, b]) => `<div class="hx-fmeta" style="--p:${a / b * 100}%"><span>${esc2(t)}</span><b>${nf(a)}/${nf(b)}</b><i></i></div>`).join('')}</div>
      <div class="hx-fgr">${K.map(k => { const F0 = FONDOS.lista[k], g = FONDOS.gano(k); return `<button class="${k === v ? 'on' : ''}${g ? '' : ' lk'}${F0.epico ? ' ep' : ''}" data-a="fondo" data-v="${k}" style="background-image:url(${FONDOS.mini(k)})"><span>${esc2(F0.n)}</span>${(S.fnv || {})[k] ? '<em>Nuevo</em>' : ''}</button>` }).join('')}</div><p class="hx-p">${n} de ${K.length} ganados. Se consiguen jugando.</p>`;
  }

  // ---------------- pintar ----------------
  function pintar() {
    if (!H) return; const x = st.sel && F.find(st.sel); if (st.sel && !x) { st.sel = null; st.op = null }
    const eq = st.modo === 'eq', cls = (ADV[S.cls] || CL[S.cls] || { n: '' }).n, pw = F.poderHeroe();
    const side = eq ? (st.tab === 'bag' ? (x ? pDetalle(x) : pBolsa()) : x ? pDetalle(x) : pAtributos()) : pApariencia();
    const sk = st.modo + st.tab + st.cat + st.bf + (st.sel || '');
    H.dataset.modo = st.modo; pintaEn(H, `
      <div class="hx-top">
        <div class="hx-brand"></div>
        <div class="hx-modos"><button class="${eq ? 'on' : ''}" data-a="modo" data-v="eq">Equipo</button><button class="${eq ? '' : 'on'}" data-a="modo" data-v="ap">Apariencia</button></div>
        <div class="hx-cur"><span>${F.ico('moneda', '#ffd34a')}<b>${nf(S.z)}</b></span><span class="cr"><i>✦</i><b>${nf(S.cris)}</b></span><span>${F.orb('temple')}<b>${F.has('temple')}</b></span><span>${F.orb('polvo')}<b>${F.has('polvo')}</b></span></div>
        <button class="hx-x" data-a="x" aria-label="Cerrar"><i>×</i></button></div>
      <div class="hx-main">
        <div class="hx-col">${(eq ? GL : AL).map((s, i) => (eq ? slotEq(s) : slotAp(s)).replace('class="hx-slot', `style="--i:${i}" class="hx-slot`)).join('')}</div>
        <div class="hx-stage" id="hxStage">
          <div class="hx-id"><span class="hx-lv"><small>Nv</small><b>${S.L}</b></span><div><b>${esc2(S.name)}</b><small>${esc2(cls)}</small></div></div>
          <div class="hx-pow"><small>Poder de combate</small><b id="hxPow">${nf(st.pw == null ? pw : st.pw)}</b><i id="hxDelta"></i></div>
          ${st.prev ? '<div class="hx-prueba">Probándote · no está puesto</div>' : ''}

          <div class="hx-hint"><i></i>Arrastra para girar<i></i></div>
        </div>
        <div class="hx-col der">${(eq ? GR : AR).map((s, i) => (eq ? slotEq(s, 1) : slotAp(s, 1)).replace('class="hx-slot', `style="--i:${i}" class="hx-slot`)).join('')}</div>
        <aside class="hx-side">${eq ? `<div class="hx-tabs"><button class="${st.tab === 'bag' ? 'on' : ''}" data-a="tab" data-v="bag">Bolsa <small>${S.inv.length}</small></button><button class="${st.tab === 'attr' ? 'on' : ''}" data-a="tab" data-v="attr">Atributos</button></div>` : `<div class="hx-tabs"><button class="on">Ropero</button></div>`}
          <div class="hx-body">${side}</div></aside>
      </div>`);
    if (sk !== st.sk) { const nb = H.querySelector('.hx-body'); if (nb) nb.scrollTop = 0 } st.sk = sk;
    poder(pw);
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
  function fxTexto(html, cls) { const s = H && H.querySelector('#hxStage'); if (!s) return; s.querySelectorAll('.hx-fx').forEach(x => x.remove()); const d = document.createElement('div'); d.className = 'hx-fx ' + (cls || ''); d.innerHTML = `<i class="rays"></i><div>${html}</div>`; s.appendChild(d); setTimeout(() => d.remove(), 2000) }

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
    else if (a === 'sel') { st.sel = v; st.op = null; st.res = null; const x = F.find(v); if (x) setTimeout(() => adelanta(x.it), 60) }
    else if (a === 'back') { st.sel = null; st.op = null; st.res = null }
    else if (a === 'bf') { st.bf = v; st.sel = null }
    else if (a === 'flt') st.flt = null;
    else if (a === 'ord') S.inv.sort((x, y) => y.t - x.t || y.q - x.q || F.SLOT_K.indexOf(x.s) - F.SLOT_K.indexOf(y.s) || y.r - x.r);
    else if (a === 'equip') { const it = S.inv.find(i => i.u === v); F.equipar(v); modelo(); if (it) { st.sel = it.u; pose(it.s); escanear(RAR[it.q].c); fx = ['<small>Equipado</small><b>' + esc2(corto(it)) + '</b>', 'eq', RAR[it.q].c] } }
    else if (a === 'quitar') { F.quitar(v); modelo(); st.sel = null }
    else if (a === 'comp') { const x = F.find(v); return x && COMPARTIR.abrir(x.it) }
    else if (a === 'salon') return SALON.abrir(v, st.sel);
    else if (a === 'ob') st.ob = v;
    else if (a === 'pot') drink();
    else if (a === 'plr' && S.plR) { S.plR--; const p = MAPAS[S.save].spawn; cerrar(); travel(S.save, p[0], p[1]); return }
    else if (a === 'ple' && S.plE) { S.plE--; const p = freeSpot(5); G.me.x = p.x; G.me.z = p.z; G.me.dest = null; G.tgt = null; cerrar(); heroFxEvent('blink', G.me.P, '#bfe4ff'); return }
    else if (a === 'fondo') { if (S.fnv) delete S.fnv[v]; if (FONDOS.gano(v)) FONDOS.elige(v); st.fpv = v; FONDOS.monta(E3, v); destello('#ffffff') }
    else if (a === 'cat') { if (st.cat === 'fondo') { S.fnv = {}; st.fpv = null; FONDOS.monta(E3) } st.cat = v; st.prev = null; modelo() }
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
  function entrada() { if (!H) return; H.classList.remove('entra'); void H.offsetWidth; H.classList.add('entra'); clearTimeout(entrada.t); entrada.t = setTimeout(() => { H.classList.remove('entra') }, 1300) }

  // ---------------- estudio 3D: pedestal holográfico, anillos, rejilla y luces ----------------
  let E3 = null, M = null, mKey = '', mTok = 0, yaw = .5, vYaw = 0, idle = 9, drag = null, zf = 1, t3 = 0;
  function tex(w, h, f, lin) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); if (!lin) t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t }
  function estudio() {
    if (E3) return E3;
    const sc = new T.Scene(), add = (m, ...p) => { m.position.set(...p); sc.add(m); return m }, add2 = o => Object.assign({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false }, o);
    try { sc.environment = envMap() } catch (e) {}
    const hemi = new T.HemisphereLight(0xffffff, 0x888888, .6), key = new T.DirectionalLight(0xffffff, 1.2), rim = new T.DirectionalLight(0xffffff, 1.2), rim2 = new T.DirectionalLight(0xffffff, 2), fill = new T.DirectionalLight(0xc8d8ff, .35);
    key.position.set(2.6, 4.2, 3.6); rim.position.set(-3, 2.6, -3.2); rim2.position.set(1.2, 2.2, -3.6); fill.position.set(-3, 1.2, 2.5); sc.add(hemi, key, rim, rim2, fill);
    const plano = (w, mat, y) => { const m = add(new T.Mesh(new T.PlaneGeometry(w, w), mat), 0, y, 0); m.rotation.x = -Math.PI / 2; return m }, met = (c, m, r) => new T.MeshStandardMaterial({ color: new T.Color(c).convertSRGBToLinear(), metalness: m, roughness: r });
    const sombra = plano(4.2, new T.MeshBasicMaterial({ map: tex(128, 128, g => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(0,0,0,.8)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128) }), transparent: true, depthWrite: false }), .005);
    // pedestal: tres gradas de piedra con filetes; el fondo elegido le da sus tonos
    const pd = () => new T.MeshLambertMaterial(), ped = [add(new T.Mesh(new T.CylinderGeometry(.92, 1.02, .12, 8), pd()), 0, .06, 0)]; ped[0].rotation.y = Math.PI / 8;
    ped.push(add(new T.Mesh(new T.CylinderGeometry(.84, .9, .1, 72), pd()), 0, .17, 0), add(new T.Mesh(new T.CylinderGeometry(.77, .8, .05, 72), pd()), 0, .245, 0));
    for (const [r, y, n] of [[.9, .222, 96], [1, .122, 8], [.8, .272, 96]]) { const o = add(new T.Mesh(new T.TorusGeometry(r, .013, 8, n), met('#ffffff', .9, .3)), 0, y, 0); o.rotation.x = Math.PI / 2; if (n === 8) o.rotation.z = Math.PI / 8; ped.push(o) }
    const canal = add(new T.Mesh(new T.CylinderGeometry(.906, .906, .022, 72, 1, true), new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide, fog: false })), 0, .2, 0);
    const runa = plano(1.52, new T.MeshBasicMaterial(add2({ map: RUNE, opacity: .5 })), .273), luzP = plano(3.6, new T.MeshBasicMaterial(add2({ map: GLOW, opacity: .2 })), .02);
    const halo = new T.Sprite(new T.SpriteMaterial(add2({ map: GLOW, opacity: .12 }))); add(halo, 0, 1.3, -1.6);
    // aura de la clase a contraluz, como en los retratos: un anillo de luz detrás del personaje
    const aro = new T.Sprite(new T.SpriteMaterial(add2({ map: tex(256, 256, g => { const q = g.createRadialGradient(128, 128, 0, 128, 128, 128); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(.36, 'rgba(255,255,255,.08)'); q.addColorStop(.6, 'rgba(255,255,255,.55)'); q.addColorStop(.8, 'rgba(255,255,255,.18)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 256) }), opacity: .4 }))); add(aro, 0, 1.25, -1.1); aro.scale.set(2.7, 3.5, 1);
    const velo = new T.Sprite(new T.SpriteMaterial({ map: tex(256, 256, g => { const q = g.createRadialGradient(128, 128, 0, 128, 128, 128); q.addColorStop(0, 'rgba(255,255,255,.9)'); q.addColorStop(.5, 'rgba(255,255,255,.6)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 256) }), transparent: true, depthWrite: false, opacity: .5, fog: false })); add(velo, 0, 1.25, -1.2); velo.scale.set(2.6, 3.4, 1);
    const scanD = plano(1.6, new T.MeshBasicMaterial(add2({ map: GLOW, opacity: 0 })), 0);
    const motas = []; for (let i = 0; i < (GFX.movil ? 14 : 22); i++) { const s = new T.Sprite(new T.SpriteMaterial(add2({ map: GLOW, opacity: 0 }))); s.userData = { a: Math.random() * 6.283, r: .35 + Math.random() * .6, y: Math.random() * 2.8, v: .22 + Math.random() * .45, z: .03 + Math.random() * .06 }; sc.add(s); motas.push(s) }
    const hold = new T.Group(); hold.position.y = .27; sc.add(hold);
    E3 = { sc, cam: new T.PerspectiveCamera(26, 1, .1, 80), hemi, key, rim, rim2, ped, hold, canal, runa, luzP, halo, aro, velo, motas, scanD, sombra, col: new T.Color('#7fb6ff'), flash: 0, fcol: new T.Color('#ffffff'), box: { h: 1.9 }, intro: 1, sc0: -1, scol: new T.Color(CY), carga: 0, ccol: new T.Color('#ffd34a') };
    FONDOS.monta(E3); return E3;
  }
  // color del pedestal: la etapa más alta que llevas (y oro si hay resonancia)
  function colorEtapa() { let t = -1; for (const s of F.SLOT_K) if (S.eq[s]) t = Math.max(t, S.eq[s].t); const rs = F.resonancia(); return rs.t >= 2 ? '#ffd77a' : t >= 0 ? F.ETAPAS[t].c : '#7fb6ff' }
  function destello(c) { if (!E3) return; E3.flash = 1; E3.fcol.set(c || colorEtapa()) }
  function escanear(c) { if (!E3) return; E3.sc0 = 0; E3.scol.set(c || CY) }
  function carga(c) { if (!E3) return; E3.carga = 1; E3.ccol.set(c || '#ffd34a') }
  function pose(s) { if (!M || !M.ent.P) return; try { if (s === 'arma') play(M.ent, (COMBO[M.ent.P.style] || COMBO.espada)[0], M.ent.P.wcol); else play(M.ent, [[.3, { s: [-.12, 0, 0], hd: [-.15, 0, 0], uaL: [0, 0, .5], uaR: [0, 0, -.5] }, 'o'], [.35, {}, 'io']], '#fff') } catch (e) {} }
  // las luces del escenario son más fuertes que las del mundo: el equipo pintado usa una copia un poco más oscura
  const TN = new WeakMap(); function tenue(m) { let c = TN.get(m); if (!c) { c = m.clone(); c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; c.color.multiplyScalar(.6); TN.set(m, c) } return c }
  const aspectoDe = o => { if (st.prev) ponAp(o, st.prev.c, st.prev.k); conAlas(o); return o }, llave = o => S.cls + JSON.stringify(o);
  // arma un personaje listo para el escenario, con sus materiales ya compilados: ponérselo después es instantáneo
  async function prepara(o) {
    const r = await buildChar(S.cls, o); if (!E3) return r;
    r.g.traverse(n => { if (n.isMesh) { if (n.material.isMeshToonMaterial && n.material.userData.done) n.material = tenue(n.material); n.castShadow = false; n.frustumCulled = false; if (/^HEROE/.test(n.material.name || '')) n.material.color.setScalar(.5) } });   // las luces del escenario queman a los héroes de una pieza
    r.g.visible = false; E3.hold.add(r.g); try { R.compile(E3.sc, E3.cam) } catch (e) {} r.g.traverse(n => { for (const m of n.material ? [].concat(n.material) : []) for (const v of [...Object.values(m), ...Object.values(m.uniforms || {}).map(u => u && u.value)]) if (v && v.isTexture && v.image && v.version) try { R.initTexture(v) } catch (e) {} });   // las texturas también suben antes
    E3.hold.remove(r.g); r.g.visible = true; return r;
  }
  let PRE = null; const tira = p => p && p.p.then(r => r && sueltaChar(r.g)).catch(() => { });
  function adelanta(it) {
    if (!it || !VISIBLE.includes(it.s) || S.eq[it.s] === it) return; const v = S.eq[it.s], o = Object.assign({}, S.o); S.eq[it.s] = it; try { if (it.s === 'arma') Object.assign(o, F.aspecto(it)); aspectoDe(o) } finally { if (v) S.eq[it.s] = v; else delete S.eq[it.s] }
    const key = llave(o); if (key === mKey || PRE && PRE.key === key) return; tira(PRE); PRE = { key, p: prepara(o) }; PRE.p.catch(() => { });
  }
  async function modelo() {
    const o = aspectoDe(Object.assign({}, S.o)), key = llave(o); if (key === mKey && M) return; mKey = key; const tk = ++mTok; let r, p = PRE && PRE.key === key ? PRE : null; if (p) PRE = null;
    try { r = await (p ? p.p : prepara(o)) } catch (e) { console.warn('heroe', e); return }
    if (tk !== mTok || !E3) return sueltaChar(r.g);
    if (M) { E3.hold.remove(M.g); sueltaChar(M.g) }
    M = { g: r.g, s0: r.g.scale.x, ent: { P: r.P, ticks: r.ticks, x: 0, z: 0, mv: 0, walkPh: 0, blink: 2, face: 0, show: true } }; E3.hold.add(r.g);
    r.g.updateMatrixWorld(true); const au = r.g.children.filter(n => n.userData.aura); au.forEach(n => r.g.remove(n)); const bb = new T.Box3().setFromObject(r.g); au.forEach(n => r.g.add(n)); if (isFinite(bb.max.y)) { E3.box.h = Math.min(3.2, Math.max(1.4, bb.max.y - Math.max(0, bb.min.y))) }
    M.pop = 0;
  }
  const _c = new T.Color();
  const ez = k => 1 - Math.pow(1 - Math.min(1, Math.max(0, k)), 3);
  function render(dt, t) {
    const E = estudio(), st0 = H && H.querySelector('#hxStage'); if (!st0) return R.render(scene, cam);
    const rc = st0.getBoundingClientRect(), W = innerWidth, Hh = innerHeight, cx = rc.left + rc.width / 2, cy = rc.top + rc.height * .5;
    t3 += dt; E.intro = Math.min(1, E.intro + dt * .9); const IN = ez(E.intro);
    if (!drag) { yaw += vYaw * dt; vYaw *= Math.pow(.04, dt); idle += dt; if (idle > 3) { yaw = ((yaw + Math.PI) % 6.2832 + 6.2832) % 6.2832 - Math.PI; yaw += (.4 + Math.sin(t3 * .4) * .35 - yaw) * Math.min(1, dt * .9) } }
    E.hold.rotation.y = yaw + (1 - IN) * -1.6;
    // encuadre: el personaje ocupa ~78% del alto del escenario; al abrir, la cámara se acerca
    const tn = Math.tan(T.MathUtils.degToRad(E.cam.fov / 2)), hgt = E.box.h + .55;
    let d = Math.max(hgt * Hh / (Math.max(120, rc.height) * (rc.height < 320 ? .94 : .8) * 2 * tn), 1.45 * Hh / (Math.max(120, rc.width) * .96 * 2 * tn)) / zf;
    d *= 1 + (1 - IN) * .45;
    const ty = .27 + E.box.h * .5; E.cam.position.set(Math.sin((1 - IN) * .5) * d * .3, ty + d * .12 + (1 - IN) * .8, d); E.cam.lookAt(0, ty, 0);
    E.cam.aspect = W / Hh; E.cam.setViewOffset(W, Hh, W / 2 - cx, Hh / 2 - cy, W, Hh); E.cam.updateProjectionMatrix();
    // colores
    _c.set(colorEtapa()); E.col.lerp(_c, Math.min(1, dt * 3)); E.flash = Math.max(0, E.flash - dt * 1.3); E.carga = Math.max(0, E.carga - dt * 1.05);
    const fl = E.flash, cg = E.carga > 0 ? Math.sin((1 - E.carga) * Math.PI) : 0, cc = _c.copy(E.col).lerp(E.fcol, fl * .8).lerp(E.ccol, cg * .7);
    for (const m of [E.canal, E.runa, E.luzP, E.halo, E.aro]) m.material.color.copy(cc); E.velo.material.color.copy(cc).multiplyScalar(.08); E.velo.material.opacity = .55 * IN; E.aro.material.opacity = (.55 + Math.sin(t3 * 1.3) * .05 + fl * .4 + cg * .3) * IN;
    E.runa.rotation.z += dt * (.12 + cg * 3); E.runa.material.opacity = .3 + Math.sin(t3 * 1.6) * .06 + fl * .5 + cg * .4; E.luzP.material.opacity = .12 + fl * .5 + cg * .4; E.halo.material.opacity = .16 + fl * .35; E.halo.scale.setScalar(5 + fl * 2.5);
    if (E.sc0 >= 0) { E.sc0 += dt / .95; const k = E.sc0; E.scanD.position.y = .27 + ez(k) * (E.box.h + .2); E.scanD.material.opacity = k >= 1 ? 0 : (k < .15 ? k / .15 : 1 - Math.max(0, (k - .6) / .4)) * .5; E.scanD.material.color.copy(E.scol); if (k >= 1) E.sc0 = -1 }
    { const solo = /^(hab|zona|mundo)$/.test(document.body.dataset.prog || ''); for (const o of [E.hold, E.canal, E.runa, E.luzP, E.halo, E.aro, E.velo, E.sombra, ...E.ped, ...E.motas]) o.visible = !solo }   // habilidades y mapas: sólo el fondo, sin personaje
    FONDOS.anda(dt, t3, cx, cy);
    for (const s of E.motas) { const u = s.userData; u.y += u.v * dt * (1 + fl * 3 + cg * 4); if (u.y > 3) { u.y = 0; u.a = Math.random() * 6.283 } u.a += dt * (.15 + cg * 2);
      s.position.set(Math.cos(u.a) * (u.r + .25), .27 + u.y, -.35 - Math.abs(Math.sin(u.a)) * u.r * .6); s.scale.setScalar(u.z * 3.2 * (1 + fl)); s.material.color.copy(cc); s.material.opacity = Math.sin(u.y / 3 * Math.PI) * .6 * IN }   // detrás del personaje, grandes y suaves
    E.hold.position.y = .27 - (1 - IN) * .25;
    if (M) { if (M.pop < 1) { M.pop = Math.min(1, M.pop + dt * 4); const k = ez(M.pop); M.g.scale.setScalar((.9 + .1 * k) * M.s0) } charTick(M.ent, t, dt) }
    R.render(E.sc, E.cam);
  }

  // ---------------- abrir / cerrar ----------------
  function crear() {
    if (H) return; H = document.createElement('div'); H.id = 'equipo'; H.hidden = true; document.body.appendChild(H);
    H.addEventListener('click', clic); H.addEventListener('change', clic);
    H.addEventListener('pointerdown', e => { if (!e.target.closest('#hxStage') || e.target.closest('button,.hx-fondos')) return; drag = { x: e.clientX, id: e.pointerId, lt: performance.now() }; idle = 0; vYaw = 0; e.target.setPointerCapture && e.target.setPointerCapture(e.pointerId) });
    H.addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; const dx = e.clientX - drag.x, n = performance.now(), dtm = Math.max(1, n - drag.lt); drag.x = e.clientX; drag.lt = n; yaw += dx * .011; vYaw = dx * .011 / (dtm / 1000) * .6; idle = 0 });
    const fin = e => { if (drag && e.pointerId === drag.id) drag = null };
    H.addEventListener('pointerup', fin); H.addEventListener('pointercancel', fin);
    H.addEventListener('wheel', e => { if (!e.target.closest('#hxStage') || e.target.closest('.hx-fondos')) return; e.preventDefault(); zf = Math.max(.8, Math.min(1.8, zf * (e.deltaY > 0 ? .92 : 1.08))) }, { passive: false });
    addEventListener('keydown', e => { if (!st.on || e.target.tagName === 'INPUT') return; const k = e.key.toLowerCase();
      if (k === 'escape' || k === 'i' || k === 'v' && st.modo === 'ap') { e.stopImmediatePropagation(); e.preventDefault(); cerrar() }
      else if (k === 'v') { e.stopImmediatePropagation(); st.modo = 'ap'; pintar(); modelo(); entrada() } }, true);
  }
  function abrir(modo) {
    if (S && G.started) save();
    if (!S || !G.started) return; if (!S.eq) F.init(); crear(); try { $i('win').hidden = true; closeDlg() } catch (e) {}
    if (modo) st.modo = modo; st.prev = null; st.enc = null; st.busy = false; st.res = null; st.pw = null; idle = 9; yaw = .4; zf = 1;
    st.on = true; H.hidden = false; document.body.classList.add('heroe-on'); st.fpv = null; estudio(); FONDOS.monta(E3); E3.intro = 0; pintar(); entrada(); modelo(); setTimeout(() => escanear(), 450);
  }
  // sólo el héroe y su fondo, de telón para otras pantallas (atributos, habilidades, mapa)
  function telon() { if (st.on) return false; abrir('eq'); return true }
  function cerrar() {
    if (!st.on) return; st.on = false; if (H) H.hidden = true; document.body.classList.remove('heroe-on'); st.prev = null; st.enc = null; drag = null; tira(PRE); PRE = null;
    try { updHud(true) } catch (e) {}
  }

  // ---------------- enganches ----------------
  const listos = []; const espera = setInterval(() => { if (!S || !G.started || !S.eq) return; clearInterval(espera); const K = new Set(Object.values(CAT).map(c => c.ico).concat('moneda', 'espada', 'escudo', 'cruz', 'estrella', 'estallido', 'rayo', 'bota', 'martillo', 'pergamino')); for (const it of F.todos()) K.add(F.icono(it.it)); for (const s of F.SLOT_K) K.add(F.icono({ s, b: s === 'arma' ? estilo() : tipoP(), t: 0 }));
    for (const k of K) { const u = (F.ico(k, '#fff').match(/src="([^"]+)"/) || [])[1]; if (u) { const i = new Image(); i.src = u; listos.push(i) } } }, 2500);
  F.bolsa = () => { st.tab = 'bag'; abrir('eq') };
  bolsa = () => { st.tab = 'bag'; abrir('eq') };
  vestir = () => abrir('ap');
  vestidor = () => { try { closeDlg() } catch (e) {} abrir('ap') };

  return { telon, abrir, cerrar, render, get abierto() { return st.on }, st, get E3() { return E3 }, fijar(y, z) { yaw = y; vYaw = 0; idle = -1e9; if (z) zf = z } };
})();
