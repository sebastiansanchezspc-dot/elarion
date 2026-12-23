// forja.js — equipo por etapas y los grandes herreros de Elarion (se carga después de juego.js y jugo.js).
//  · 8 etapas de material: Bronce → Hierro → Acero → Mithril → Adamantio → Rúnico → Abisal → Astral → Ónix (desde el 50, la primera de las tierras nuevas).
//  · 8 ranuras: arma, cabeza, cuerpo, manos, pies, espalda, anillo y colgante. Cada pieza de una etapa se forja
//    con la pieza de la etapa anterior + materiales de esa región + zeny (salvo el Bronce, que nace de materiales).
//  · Gran Maestro Torvald (forja), Mara (refinado hasta +15), Selene de los Grimorios (encantamientos) y el Mercader Pim.
//  · Lo que brilla (refinado alto, rarezas, etapas altas) sólo se gana jugando: lo de la tienda es Bronce común, sin brillo.
const FORJA = (() => {
  const ETAPAS = [
    { id: 'bronce',    n: 'Bronce',    suf: 'de Bronce',    lv: 1,  c: '#d68c4c', p: 1,   z: 40,   rar: 0, mats: ['hoja', 'ala', 'lana', 'miel'],                  key: null,             set: 'del Aprendiz',          d: 'Metal blando de las praderas. Todo gran herrero empezó martillando bronce.' },
    { id: 'hierro',    n: 'Hierro',    suf: 'de Hierro',    lv: 7,  c: '#a9b8c8', p: 1.9, z: 150,  rar: 0, mats: ['colmillo', 'hierro', 'espora', 'savia', 'seda'], key: null,             set: 'del Centinela',         d: 'Hierro del Bosque Umbrío, templado con savia antigua.' },
    { id: 'acero',     n: 'Acero',     suf: 'de Acero',     lv: 12, c: '#e3ebf6', p: 3,   z: 400,  rar: 1, mats: ['hueso', 'hierro', 'esencia', 'ectoplasma'],      key: 'corazon',        set: 'del Caballero Óseo',    d: 'Acero forjado con huesos de la cripta y el corazón del alfa.' },
    { id: 'mithril',   n: 'Mithril',   suf: 'de Mithril',   lv: 17, c: '#7fe6ff', p: 4.4, z: 900,  rar: 1, mats: ['ambar', 'arenisca', 'cuarzo', 'muda'],           key: 'sol',            set: 'del Sol Errante',       d: 'Plata élfica de las dunas: liviana como la seda, dura como el cuarzo cantor.' },
    { id: 'adamantio', n: 'Adamantio', suf: 'de Adamantio', lv: 24, c: '#b993ff', p: 6.2, z: 1800, rar: 2, mats: ['lodo', 'escama', 'ancas', 'coral', 'veneno'],    key: 'corazon_cienaga',          set: 'de la Marea Profunda',  d: 'Metal del templo sumergido. Sólo se dobla bajo presión abisal.' },
    { id: 'runico',    n: 'Rúnico',    suf: 'de Runas',     lv: 32, c: '#5fd2ff', p: 8.4, z: 3200, rar: 2, mats: ['colmillo_hielo', 'pelo_yeti', 'escarcha'],       key: 'corazon_hielo',  set: 'del Herrero Legendario', d: 'Hierro de las cumbres grabado con runas vivas. Un herrero legendario forjó así su primera obra.' },
    { id: 'abisal',    n: 'Abisal',    suf: 'del Abismo',   lv: 40, c: '#ff5b82', p: 11,  z: 5500, rar: 3, mats: ['ascua', 'cuerno_diablo', 'esencia'],            key: 'corazon_hielo',  set: 'del Soberano Umbrío',   d: 'Templado en ascuas que no se apagan. Dicen que las sombras obedecen a quien lo viste.' },
    { id: 'astral',    n: 'Astral',    suf: 'Astral',       lv: 48, c: '#ffe27a', p: 14,  z: 9000, rar: 3, mats: ['escama_dragon', 'ascua', 'estrella', 'cuerno_diablo'],   key: 'corazon_dragon', set: 'del Espadachín Estelar', d: 'Polvo de estrella fundido en el corazón de un dragón. La cima de la forja antigua.' },
    { id: 'onix',      n: 'Ónix',      suf: 'de Ónix',      lv: 52, c: '#5ae0c0', p: 18,  z: 14000, rar: 3, mats: ['onix_bruto', 'perla_negra', 'vena_jade', 'ectoplasma'], key: 'lagrima_rey', set: 'del Rey Ahogado', d: 'Ónix sacado del fondo de las marismas, con vetas de jade y perlas negras. Lo templan las lágrimas de un rey que nunca dejó de reinar bajo el agua.' },
  ];
  const ROM = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI'];
  const EX = (window.ETAPAS_X || []).filter(x => MAPAS[x.cap.m[0]]); for (const x of EX) ETAPAS.push(x.E);   // etapas X a XVI (etapas.js), a medida que existe su región
  const SLOT_K = ['arma', 'cabeza', 'cuerpo', 'manos', 'pies', 'espalda', 'anillo', 'colgante'];
  const SLOT_N = { arma: 'Arma', cabeza: 'Cabeza', cuerpo: 'Cuerpo', manos: 'Manos', pies: 'Pies', espalda: 'Espalda', anillo: 'Anillo', colgante: 'Colgante' };
  const PIEZA = {
    placas: { cabeza: 'Yelmo', cuerpo: 'Coraza', manos: 'Guanteletes', pies: 'Grebas', espalda: 'Capa' },
    cuero:  { cabeza: 'Capucha', cuerpo: 'Jubón', manos: 'Brazales', pies: 'Botas', espalda: 'Capa' },
    tela:   { cabeza: 'Diadema', cuerpo: 'Túnica', manos: 'Guantes', pies: 'Sandalias', espalda: 'Manto' },
    gi:     { cabeza: 'Cinta', cuerpo: 'Gi', manos: 'Vendas', pies: 'Tabi', espalda: 'Fajín' },
  };
  const ARMA = { espada: 'Espada', pesada: 'Hacha de Guerra', dagas: 'Dagas', arco: 'Arco', baculo: 'Báculo', escudo: 'Maza y Escudo', punos: 'Nudillos' };
  const ARMA_I = { espada: 'espada', pesada: 'hacha', dagas: 'daga', arco: 'arco', baculo: 'baculo', escudo: 'martillo', punos: 'nudillos' };
  const RAR_M = [1, 1.15, 1.32, 1.55, 1.95];
  const RAR_ODDS = [.70, .22, .07, .01];
  const GRADO = [{ n: 'Menor', c: '#bfe4ff', m: 1 }, { n: 'Mayor', c: '#7fd0ff', m: 1.5 }, { n: 'Superior', c: '#c58bff', m: 2.2 }, { n: 'Divino', c: '#ffcf5a', m: 3.2 }];
  const AFX2 = AFX.filter(a => a[0] !== 'robo');
  // refinado moderno (como RO: The New World): hasta +15, nunca se rompe ni baja; cada fallo deja «Fervor» que suma al próximo intento
  const REF_CH = [1, 1, 1, 1, .9, .78, .64, .5, .4, .32, .25, .19, .14, .1, .07];
  const MAXR = 15, BAG = 60;
  // resonancia de refinado: todas las piezas puestas a +N o más
  const RESON = [{ r: 4, atk: .02, def: .02, hp: .02 }, { r: 7, atk: .05, def: .05, hp: .04 }, { r: 10, atk: .09, def: .08, hp: .07 }, { r: 12, atk: .13, def: .11, hp: .1 }, { r: 15, atk: .2, def: .16, hp: .15 }];

  // materiales nuevos de forja
  MATS.temple = { n: 'Piedra de Temple', c: '#9fd8ff', ico: 'piedra_temple', d: 'Se usa para refinar. La sueltan los monstruos y la vende el Mercader Pim.' };
  MATS.polvo = { n: 'Polvo Arcano', c: '#d59bff', ico: 'estrella', d: 'Tinta de los grimorios: Selene la usa para encantar.' };

  // cada material de los monstruos tiene su dibujo (ui/ico/mat, hechos con ia3d/materiales.js)
  for (const k in MATS) if (!MATS[k].ico) MATS[k].ico = 'mat/' + k;

  const ui = { t: 0, s: 'arma', sel: null, tab: 'eq', prot: false, busy: false, shop: 'eq', res: null };
  let ver = 1, cache = null, cacheV = 0;

  // ---------------- utilidades ----------------
  // los íconos de equipo se rehacen a veces: la versión obliga al navegador a bajar los nuevos
  const EQV = window.ICV || '1';
  const U = f => new URL('ui/ico/' + f, document.baseURI).href;
  const V = () => '?v=' + EQV;
  function ico(f, c, glow) { const L = window.ICO3 || {}, oc = /^oc\//.test(f), x = oc || /^ep\//.test(f) ? '.webp' : '.png'; return `<span class="i3" style="--c:${c}"><i class="i3e"></i><img class="i3b" src="${U(f)}${x}${V(f)}" alt="" draggable="false">${oc || glow && L[f] ? `<i class="i3f" style="--m:url(${U(f)}_fx${x}${V(f)})"></i>` : ''}</span>` }
  function baseCls() { return CL[S.cls] ? S.cls : (ADV[S.cls] && ADV[S.cls].base) || 'guardian' }
  function tipoArm() { const c = CL[baseCls()] || {}; return c.robe ? 'tela' : c.wpn === 'nudillos' ? 'gi' : c.dexMain ? 'cuero' : 'placas' }
  function estilo() { try { return styleOf(S.cls) } catch (e) { return 'espada' } }
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const fmtK = (k, v) => k === 'crit' || k === 'robo' ? '+' + (v * 100).toFixed(1) + '%' : k === 'vel' ? '+' + v + '%' : k === 'aspd' ? '+' + Math.round(v * 100) + '%' : '+' + v;
  const NOMK = k => k === 'vel' ? 'Velocidad' : STAT_N[k] || k;
  const has = k => S.mats[k] || 0;
  const matN = k => MATS[k] ? MATS[k].n : k;
  function orb(k) { const m = MATS[k] || { c: '#fff' }; return m.ico ? `<span class="fj-orb ic">${ico(m.ico, m.c)}</span>` : `<span class="fj-orb" style="--c:${m.c}"></span>` }

  // ---------------- objetos ----------------
  function nuevo(s, t, q, o) {
    const it = { u: uid(), s, t, q: q || 0, r: 0, a: [], e: [], b: s === 'arma' ? estilo() : /^(anillo|colgante)$/.test(s) ? s : tipoArm() };
    for (let i = 0; i < RAR[it.q].af; i++) it.a.push(afijo(t));
    return Object.assign(it, o || {});
  }
  function afijo(t, g) { const a = AFX2[Math.floor(Math.random() * AFX2.length)], k = a[0], m = (1 + t * .6) * (g != null ? GRADO[g].m : 1); let v = rnd(a[1], a[2]) * m;
    v = a[1] < 1 ? Math.round(v * 1000) / 1000 : Math.max(1, Math.round(v)); return [k, v] }
  // cada arma tiene nombre propio en cada etapa; la armadura toma el nombre del juego de su etapa
  const ARMA_NOM = {
    espada: ['Espada Corta', 'Espada Larga', 'Mordida del Osario', 'Sol Errante', 'Cortamareas', 'Escarcha Rúnica', 'Colmillo del Abismo', 'Ala del Dragón Estelar', 'Hoja de la Marea Negra'],
    pesada: ['Hacha de Leñador', 'Hacha de Guerra', 'Segadora de Huesos', 'Medialuna Solar', 'Hacha del Kraken', 'Mordisco Glacial', 'Cuerno del Soberano', 'Ira del Dragón Astral', 'Hacha del Rey Ahogado'],
    dagas: ['Dagas Cortas', 'Dagas Gemelas', 'Aguijones de la Cripta', 'Destellos de la Duna', 'Aletas de Coral', 'Agujas de Escarcha', 'Garras Umbrías', 'Colmillos del Dragón Estelar', 'Colmillos de Coral Negro'],
    arco: ['Arco Corto', 'Arco Largo', 'Arco de Costillas', 'Arco del Sol Errante', 'Arco de la Marea', 'Arco Rúnico del Norte', 'Arco del Abismo', 'Arco Ala de Dragón', 'Arco de la Marisma Ónix'],
    baculo: ['Vara de Fresno', 'Báculo de Vigía', 'Cetro del Osario', 'Báculo Solar', 'Tridente de las Mareas', 'Báculo de Escarcha Eterna', 'Báculo del Ojo Abisal', 'Báculo de la Estrella Dragón', 'Tridente del Rey Ahogado'],
    escudo: ['Maza y Rodela', 'Martillo y Escudo', 'Lucero del Osario', 'Maza del Sol', 'Maza Coralina', 'Martillo de Runas', 'Maza del Soberano Umbrío', 'Juicio del Dragón Astral', 'Maza y Pavés de Ónix'],
    punos: ['Nudillos de Bronce', 'Puños de Hierro', 'Nudillos de Hueso', 'Garras del Sol', 'Puños de la Marea', 'Puños de Escarcha', 'Garras del Abismo', 'Zarpas del Dragón Estelar', 'Puños de Coral Negro'],
  };
  // Armaduras y accesorios con nombre propio: cada etapa sigue el tema de sus armas
  // (Osario: calaveras · Sol Errante: soles · Marea: conchas · Escarcha: cristales · Soberano: cuernos · Dragón Estelar: alas).
  const EQ_NOM = {
    cabeza:   ['Casco de Bronce', 'Yelmo de Centinela', 'Yelmo de la Calavera', 'Corona del Sol Errante', 'Yelmo del Leviatán', 'Corona de Escarcha', 'Cuernos del Soberano', 'Yelmo del Dragón Alado', 'Corona del Rey Ahogado'],
    cuerpo:   ['Peto de Bronce', 'Coraza de Centinela', 'Coraza de Costillas', 'Coraza del Sol Errante', 'Coraza del Leviatán', 'Coraza de la Ventisca', 'Coraza del Soberano Umbrío', 'Coraza del Dragón Alado', 'Coraza de Ónix Ahogado'],
    tunica:   ['Túnica de Lino', 'Túnica de Vigía', 'Sudario del Osario', 'Túnica del Sol Errante', 'Túnica de la Marea', 'Túnica de Escarcha Eterna', 'Túnica del Eclipse', 'Túnica de las Constelaciones', 'Túnica de la Marea Negra'],
    manos:    ['Guantes de Bronce', 'Guanteletes de Centinela', 'Garras del Osario', 'Manos del Sol Errante', 'Guanteletes de Coral', 'Guanteletes de la Ventisca', 'Zarpas del Soberano', 'Guanteletes del Dragón Alado', 'Guanteletes de Coral Negro'],
    pies:     ['Botas de Bronce', 'Grebas de Centinela', 'Grebas del Osario', 'Botas Aladas del Sol', 'Grebas de la Marea', 'Botas de la Ventisca', 'Grebas del Abismo', 'Botas Aladas del Dragón', 'Grebas de la Marisma'],
    espalda:  ['Capa de Viaje', 'Capa de Centinela', 'Mortaja del Osario', 'Manto del Sol Errante', 'Capa de la Marea Profunda', 'Manto de la Ventisca', 'Alas del Soberano Umbrío', 'Alas del Dragón Estelar', 'Manto del Rey Ahogado'],
    anillo:   ['Anillo de Cobre', 'Sello del Centinela', 'Anillo de la Calavera', 'Anillo del Sol', 'Anillo de la Marea', 'Anillo de Escarcha', 'Anillo del Eclipse', 'Anillo del Ala Estelar', 'Anillo de Perla Negra'],
    colgante: ['Medalla del Aprendiz', 'Medalla del Centinela', 'Relicario del Osario', 'Amuleto del Sol Errante', 'Caracola de la Marea', 'Lágrima de Escarcha', 'Corazón del Abismo', 'Relicario del Dragón Alado', 'Relicario de Perla Negra'],
  };
  for (const x of EX) { for (const k in ARMA_NOM) ARMA_NOM[k].push(x.arma[k]); for (const k in EQ_NOM) EQ_NOM[k].push(x.eq[k]) }
  const ARMA_EQ = { espada: 'espada', pesada: 'hacha', dagas: 'dagas', arco: 'arco', baculo: 'baculo', escudo: 'maza', punos: 'nudillos' };
  function nombre(it) { if (it.est) return ESTACION.arma(it.est, it.b).n; if (it.nm) return it.nm; const E = ETAPAS[it.t];   // nm: pieza con nombre propio (Aguja del Alba, temporadas)
    if (it.x) { const D = OCULTAS[it.x]; return D.n + ', ' + OC_FORMA[estilo()] + ' ' + D.t }
    if (it.s === 'arma') { const L = ARMA_NOM[it.b]; return L ? L[it.t] : (ARMA[it.b] || 'Arma') + ' ' + E.suf }
    const n = it.s === 'anillo' ? 'Anillo' : it.s === 'colgante' ? 'Colgante' : (PIEZA[it.b] || PIEZA.placas)[it.s];
    const tela = it.s === 'cuerpo' && (it.b === 'tela' || it.b === 'gi'), L = EQ_NOM[tela ? 'tunica' : it.s];
    if (!L || !L[it.t]) return n + ' ' + E.set;
    const full = L[it.t]; if (it.s === 'anillo' || it.s === 'colgante' || (it.b || 'placas') === 'placas' || (tela && it.b === 'tela')) return full;
    // cuero, tela o gi: su propia prenda con el apellido del tema («Capucha de la Calavera», «Gi del Eclipse»)
    const m = full.match(/ (de|del) .+$/); return m ? n + m[0] : n + ' ' + E.set }
  function icono(it) { if (it.est) return 'ep/' + ESTACION.arma(it.est, it.b).ic; if (it.ic) return 'ep/' + it.ic;   // pieza de estación: su propio dibujo
    if (it.x) return 'oc/' + it.x + '_' + estilo(); if (it.s === 'arma' && ARMA_EQ[it.b]) return 'ep/' + ARMA_EQ[it.b] + '_' + (it.t || 0); if (it.s === 'anillo' || it.s === 'colgante') return 'ep/' + it.s + '_' + (it.t || 0); if (VISIBLE.includes(it.s)) return 'ep/' + (PIEZA[it.b] ? it.b : 'placas') + '_' + it.s + '_' + (it.t || 0);
    const L = window.ICO3 || {}, q = 'eq/' + (it.s === 'arma' ? ARMA_EQ[it.b] : { cabeza: 'yelmo', cuerpo: it.b === 'tela' || it.b === 'gi' ? 'tunica' : 'coraza', manos: 'guantelete', pies: 'bota', espalda: 'capa', anillo: 'anillo', colgante: 'colgante' }[it.s]) + '_' + it.t;
    if (L[q] != null) return q;
    if (it.s === 'arma') return ARMA_I[it.b] || 'espada';
    return { cabeza: 'yelmo', cuerpo: it.b === 'tela' || it.b === 'gi' ? 'tunica' : 'armadura', manos: 'guantelete', pies: 'bota', espalda: 'capa', anillo: 'anillo', colgante: 'colgante' }[it.s];
  }
  function base(it) {
    const E = ETAPAS[it.t], p = E.p * RAR_M[it.q], t = it.t, o = {};
    switch (it.s) {
      case 'arma': o.atk = Math.round(4 + 9 * p); break;
      case 'cabeza': o.def = Math.round(1 + 1.6 * p); o.hp = Math.round(24 * p); break;
      case 'cuerpo': o.def = Math.round(2 + 4.2 * p); o.hp = Math.round(48 * p); break;
      case 'manos': o.def = Math.round(1 + 1.2 * p); o.crit = Math.round((.01 + .006 * t) * 1000) / 1000; break;
      case 'pies': o.def = Math.round(1 + 1.2 * p); o.vel = 2 + t; break;
      case 'espalda': o.def = Math.round(1 + 1.5 * p); o.sp = Math.round(12 * p); break;
      case 'anillo': o.atk = Math.round(1 + 3 * p); o.crit = Math.round((.01 + .004 * t) * 1000) / 1000; break;
      case 'colgante': o.hp = Math.round(30 * p); o.sp = Math.round(8 * p); break;
    }
    if (it.b === 'tela') { if (o.def) o.def = Math.max(1, Math.round(o.def * .7)); o.sp = Math.round((o.sp || 0) + 10 * p) }
    if (it.b === 'placas' && o.def) o.def = Math.round(o.def * 1.15);
    if (it.b === 'cuero' && it.s !== 'arma') o.crit = Math.round(((o.crit || 0) + .004) * 1000) / 1000;
    // refinado: +8% (arma: ATQ · armaduras: DEF · accesorios: su valor principal) y un punto plano por nivel
    if (it.r) { const k = o.atk != null && it.s !== 'anillo' ? 'atk' : o.def != null ? 'def' : o.atk != null ? 'atk' : 'hp'; o[k] = Math.round(o[k] * (1 + .08 * it.r) + it.r * (1 + t)) }
    return o;
  }
  function total(it) { const o = Object.assign({}, base(it)); const add = (k, v) => o[k] = Math.round(((o[k] || 0) + v) * 1000) / 1000;
    for (const [k, v] of it.a) add(k, v); for (const e of it.e) if (e) add(e[0], e[1]); return o }
  const ranuras = it => [1, 1, 2, 2, 2, 3, 3, 3, 3][it.t] || 3;
  const precio = it => Math.round(ETAPAS[it.t].z * .3 * (1 + it.q * .7) * (1 + it.r * .2)) + 5;
  const brilla = it => it.r >= 7 || it.q >= 3;

  // ---------------- estado ----------------
  function init() {
    if (!S || S.eq) return;
    S.inv = S.inv || []; S.eq = {}; S.fxp = S.fxp || 0;
    S.eq.arma = nuevo('arma', 0, 0, { r: Math.min(MAXR, S.o.ref || 0) });
    S.mats.temple = (S.mats.temple || 0) + 3; S.mats.polvo = (S.mats.polvo || 0) + 1;
    ver++;
  }
  // cómo se ve un arma puesta: refinado, rareza y si es oculta
  const aspecto = w => ({ ref: w ? w.r : 0, rar: w ? Math.max(ETAPAS[w.t].rar, w.q >= 3 ? 3 : w.q >= 2 ? 2 : 0) : 0, oc: w && w.x || '' });
  function sync(dress) {
    const w = S.eq.arma, { ref, rar } = aspecto(w);
    const ala = VISIBLE.map(s => S.eq[s] ? S.eq[s].vis || S.eq[s].t : '-').join();   // todo lo que te equipas se ve puesto
    S.own = S.own || {}; S.cam = S.cam || {}; for (const it of [...S.inv, ...Object.values(S.eq)]) if (it) { const c = S.cam[it.t] = S.cam[it.t] || {}; c[it.s] = Math.max(c[it.s] || 0, it.r + 1) }   // piezas que has tenido: las cuenta el Camino
    for (const it of [...S.inv, ...Object.values(S.eq)]) if (it && VISIBLE.includes(it.s)) S.own[it.s + ':' + (it.x ? 'x_' + it.x : 'e' + (it.vis || it.t))] = 1;   // y queda en tu ropero
    const oc = w && w.x || ''; const ch = (S.o.oc || '') !== oc || S.o.ref !== ref || S.o.rar !== rar || sync.ala !== ala; sync.ala = ala; S.o.ref = ref; S.o.rar = rar; S.o.oc = oc; ver++;
    if (ch && dress !== false && G.me && G.me.P) dressMe(); if (typeof updHud === 'function' && G.me) updHud(true); save();
  }
  function bonos() {
    if (cache && cacheV === ver) return cache;
    const b = { atk: 0, def: 0, hp: 0, sp: 0, crit: 0, vel: 0, aspd: 0, atkP: 0, defP: 0, hpP: 0, FUE: 0, AGI: 0, INT: 0, VIT: 0, DES: 0 }, cnt = {};
    for (const s of SLOT_K) { const it = S.eq[s]; if (!it) continue; cnt[it.t] = (cnt[it.t] || 0) + 1; for (const [k, v] of Object.entries(total(it))) b[k] = (b[k] || 0) + v }
    b.atk += b.FUE * 2 + b.DES + b.INT; b.hp += b.VIT * 20; b.def += Math.round(b.VIT * .5); b.sp += b.INT * 6; b.crit += b.DES * .003 + b.AGI * .002; b.aspd += Math.min(.25, b.AGI * .004);
    // bonos de conjunto: cuentan las piezas de una etapa o superior
    b.sets = setInfo(cnt);
    for (const st of b.sets) { if (st.n >= 3) b.hpP += .04 + st.t * .01; if (st.n >= 5) { b.atkP += .05 + st.t * .01; b.defP += .05 + st.t * .01 } if (st.n >= 8) { b.atkP += .08; b.defP += .08; b.hpP += .08 } }
    const rs = resonancia(); b.reson = rs; if (rs.t >= 0) { const x = RESON[rs.t]; b.atkP += x.atk; b.defP += x.def; b.hpP += x.hp }
    cacheV = ver; return cache = b;
  }
  // Poder: un solo número para comparar piezas y personajes (como el «poder de combate» de los MMO modernos)
  const PW = { atk: 6, def: 7, hp: .55, sp: .3, crit: 2600, vel: 9, aspd: 900, FUE: 14, AGI: 12, INT: 13, VIT: 12, DES: 12, atkP: 900, defP: 800, hpP: 700, robo: 1800 };
  function poderPieza(it) { let p = 0; for (const [k, v] of Object.entries(total(it))) p += (PW[k] || 0) * v; return Math.round(p * (1 + it.r * .02)) }
  function poderHeroe() { const m = stats(); return Math.round(m.atk * 6 + m.def * 7 + m.hp * .55 + m.sp * .3 + m.crit * 2600 + S.L * 40) }
  function setInfo(cnt) { return Object.keys(cnt).map(t => ({ t: +t, n: cnt[t], E: ETAPAS[t] })).filter(x => x.n >= 2).sort((a, b) => b.n - a.n) }

  // ---------------- enganches al juego ----------------
  const _stats = stats; stats = function () {
    const m = _stats(); if (!S) return m; if (!S.eq) init(); const b = bonos();
    m.atk = Math.round((m.atk + b.atk) * (1 + b.atkP)); m.def = Math.round((m.def + b.def) * (1 + b.defP)); m.hp = Math.round((m.hp + b.hp) * (1 + b.hpP)); m.sp = Math.round(m.sp + b.sp);
    m.crit += b.crit; m.spd *= 1 + Math.min(.3, b.vel / 100); m.aspd *= 1 - Math.min(.3, b.aspd); return m;
  };
  const _win = win; win = function () { $i('win').classList.remove('fw'); return _win.apply(this, arguments) };
  const _kill = killMob; killMob = function (m) {
    const r = _kill.apply(this, arguments); try { botin(m) } catch (e) { console.warn(e) } return r;
  };
  function botin(m) {
    const d = m.d, boss = !!d.boss, lv = d.lv || 1;
    const add = (k, n) => { S.mats[k] = (S.mats[k] || 0) + n; log('Botín: ' + matN(k) + (n > 1 ? ' ×' + n : '') + ' (auto-recogido)', 'loot') };
    if (boss || Math.random() < .05) add('temple', boss ? 2 + (d.boss > 1 ? 2 : 0) : 1);
    if (boss || Math.random() < .025 + lv * .0005) add('polvo', boss ? 1 + (d.boss > 1 ? 1 : 0) : 1);
    // equipo suelto: la etapa sale del nivel del monstruo
    const n = boss ? (d.neq || 1) : Math.random() < (d.eq || .03) * (d.minR ? 1 : .7) ? 1 : 0;
    let t = 0; for (let i = 0; i < ETAPAS.length; i++) if (ETAPAS[i].lv <= lv + 1) t = i;
    for (let i = 0; i < n; i++) { let q = rollQ([.6, .29, .09, .02], 0); q = Math.max(q, d.minR || 0, boss ? 1 : 0);
      const it = nuevo(SLOT_K[Math.floor(Math.random() * SLOT_K.length)], t, q); guardar(it, true);
      const fp = new T.Group(); fp.position.set(m.x, G.W.H(m.x, m.z), m.z); root.add(fp); fxBurst(fp, RAR[q].c, { pos: [0, .8, 0], n: 18, up: 2, sp: 2.4 }); fx(root, fp, 1.4, () => {});
      if (q >= 2) toast(RAR[q].n + ': ' + nombre(it)); if (q >= 3) log('[Mundo] ' + S.name + ' encontró ' + nombre(it) + ' (Legendario)!', 'wd') }
    save();
  }
  function rollQ(odds, bonus) { const o = odds.slice(); o[3] += bonus * .4; o[2] += bonus; o[1] += bonus * 2; o[0] = Math.max(.05, 1 - o[1] - o[2] - o[3]);
    let r = Math.random() * (o[0] + o[1] + o[2] + o[3]); for (let i = 0; i < 4; i++) { r -= o[i]; if (r <= 0) return i } return 0 }
  function guardar(it, loot) {
    if (S.inv.length >= BAG) { // bolsa llena: se vende lo menos valioso, nunca lo bueno que acaba de salir
      const peor = S.inv.filter(x => !x.x && !x.est && !x.ic && !x.r && !x.e.some(Boolean) && (x.q < it.q || x.q === it.q && x.t < it.t)).sort((a, b) => a.q - b.q || a.t - b.t)[0];
      if (peor) { const z = precio(peor); S.z += z; S.inv.splice(S.inv.indexOf(peor), 1); log('Bolsa llena: se vendió ' + nombre(peor) + ' por ' + z + 'z para hacer espacio.', 'bad') } }
    else if (S.inv.length === BAG - 5) toast('Te quedan 5 espacios en la bolsa.');
    if (S.inv.length >= BAG) { const z = precio(it); S.z += z; log('Bolsa llena: ' + nombre(it) + ' se vendió sola por ' + z + 'z.', 'bad'); return false }
    S.inv.push(it); ver++; if (loot) log('Botín: ' + nombre(it) + ' · ' + RAR[it.q].n, 'loot'); return true;
  }

  // ---------------- tarjetas y fichas (HTML) ----------------
  function card(it, cls, extra) {
    const E = ETAPAS[it.t];
    return `<div class="fj-card q${it.q}${brilla(it) ? ' brilla' : ''} ${cls || ''}" style="--tc:${E.c};--rc:${RAR[it.q].c}" ${extra || ''}><i class="fj-plate"></i>${ico(icono(it), E.c, brilla(it))}<i class="fj-tier">${ROM[it.t]}</i>${it.r ? `<b class="fj-ref">+${it.r}</b>` : ''}</div>`;
  }
  function filas(it, cmp) {
    const a = base(it), A = total(it), B = cmp ? total(cmp) : null, keys = Object.keys(a);
    let h = keys.map(k => { const d = B ? Math.round(((A[k] || 0) - (B[k] || 0)) * 1000) / 1000 : 0;
      return `<div><span>${NOMK(k)}</span><b>${fmtK(k, a[k]).slice(1)}${B && d ? `<em class="${d > 0 ? 'up' : 'dn'}">${d > 0 ? '▲' : '▼'}${fmtK(k, Math.abs(d)).slice(1)}</em>` : ''}</b></div>` }).join('');
    if (B) for (const k of Object.keys(B)) if (!(k in A)) h += `<div><span>${NOMK(k)}</span><b>—<em class="dn">▼${fmtK(k, B[k]).slice(1)}</em></b></div>`;
    return h;
  }
  function ficha(it, cmp, cab) {
    const E = ETAPAS[it.t];
    return `<div class="fj-ficha" style="--tc:${E.c};--rc:${RAR[it.q].c}">
      <div class="fj-hd">${card(it, 'xl')}<div><b class="fj-nm">${esc(nombre(it))}${it.r ? ' +' + it.r : ''}</b>
        <small><span class="fj-rar">${RAR[it.q].n}</span> · ${SLOT_N[it.s]} · Etapa ${ROM[it.t]} <span style="color:${E.c}">${E.n}</span>${it.shop ? ' · de tienda' : ''}</small>${cab || ''}</div></div>
      ${it.x ? `<div class="hx-poder" style="--c:${OCULTAS[it.x].c}"><b>${OCULTAS[it.x].ef}</b><p>${OCULTAS[it.x].d}</p></div>` : ''}<div class="fj-st">${filas(it, cmp)}</div>
      ${it.a.length ? `<div class="fj-af">${it.a.map(([k, v]) => `<span>${NOMK(k)} ${fmtK(k, v)}</span>`).join('')}</div>` : ''}
      <div class="fj-en">${Array.from({ length: ranuras(it) }, (_, i) => { const e = it.e[i]; return e ? `<span style="--gc:${GRADO[e[2]].c}">✦ ${NOMK(e[0])} ${fmtK(e[0], e[1])} <small>${GRADO[e[2]].n}</small></span>` : '<span class="vac">◇ Ranura de encantamiento libre</span>' }).join('')}</div>
      ${cmp ? `<p class="fj-cmp">Comparado con: ${esc(nombre(cmp))}${cmp.r ? ' +' + cmp.r : ''}</p>` : ''}
    </div>`;
  }
  function todos() { const L = []; for (const s of SLOT_K) if (S.eq[s]) L.push({ it: S.eq[s], eq: 1 }); for (const it of S.inv) L.push({ it, eq: 0 }); return L }
  function find(u) { for (const s of SLOT_K) if (S.eq[s] && S.eq[s].u === u) return { it: S.eq[s], eq: 1 }; const it = S.inv.find(i => i.u === u); return it ? { it, eq: 0 } : null }
  function lista(sel, filtro) {
    const L = todos().filter(x => !filtro || filtro(x.it));
    if (!L.length) return '<p class="fj-vacio">No tienes equipo todavía.</p>';
    return `<div class="fj-lista">${L.map(x => `<button class="fj-li${sel === x.it.u ? ' on' : ''}" data-a="sel" data-v="${x.it.u}">${card(x.it)}<span><b>${esc(nombre(x.it))}${x.it.r ? ' +' + x.it.r : ''}</b><small style="color:${RAR[x.it.q].c}">${RAR[x.it.q].n}${x.eq ? ' · <i class="fj-eqd">Equipado</i>' : ''}</small></span></button>`).join('')}</div>`;
  }
  function abrir(title, html, fn) { win(title, html, fn); $i('win').classList.add('fw') }
  function req(ok, html) { return `<div class="fj-req${ok ? ' ok' : ''}"><i>${ok ? '✔' : '✖'}</i>${html}</div>` }

  // ---------------- forja (Gran Maestro Torvald) ----------------
  function receta(s, t) {
    const E = ETAPAS[t], si = SLOT_K.indexOf(s), M = E.mats, big = s === 'arma' || s === 'cuerpo', m = {};
    const a = M[si % M.length], b = M[(si + 1 + (t & 1)) % M.length];
    m[a] = (m[a] || 0) + 3 + t + (big ? 2 : 0); m[b] = (m[b] || 0) + 2 + (t >> 1);
    if (E.key && big) m[E.key] = (m[E.key] || 0) + 1;
    if (t >= 4) m.temple = (m.temple || 0) + (t - 3);
    return { s, t, m, z: Math.round(E.z * (big ? 1.5 : 1)), prev: t > 0 ? t - 1 : null };
  }
  // una pieza de estación sigue siéndolo al subir de etapa: conserva nombre, dibujo y forma
  function hereda(a, b) { for (const k of ['est', 'nm', 'ic', 'vis']) if (a[k] != null && (a.est || a.ic)) b[k] = a[k]; return b }
  function previo(s, t) { let best = null; for (const x of todos()) if (!x.it.x && x.it.s === s && x.it.t === t && (!best || x.it.r > best.it.r || x.eq && x.it.r === best.it.r)) best = x; return best }
  function puede(R) {
    const E = ETAPAS[R.t]; if (S.L < E.lv) return false; if (S.z < R.z) return false;
    for (const [k, n] of Object.entries(R.m)) if (has(k) < n) return false;
    return R.prev == null || !!previo(R.s, R.prev);
  }
  const maest = () => Math.min(10, Math.floor(Math.sqrt((S.fxp || 0) / 3)));
  const oddsForja = () => { const ml = maest(), o = RAR_ODDS.slice(); o[1] += ml * .02; o[2] += ml * .01; o[3] += ml * .004; o[0] = 1 - o[1] - o[2] - o[3]; return o };
  // Las tres artes pasan en su salón (ui/salones.js). Aquí sólo está lo que hacen.
  const forja = () => SALON.abrir('forja'), refina = u => SALON.abrir('refino', u), encanta = u => SALON.abrir('grimorio', u);
  // forja una pieza y la devuelve; { oc: true } si despertó un arma oculta
  function forjarPieza(R) {
    if (!puede(R)) return null; const E = ETAPAS[R.t]; if (R.prev == null && S.inv.length >= BAG) { toast('Tu bolsa está llena.'); return null }
    S.z -= R.z; for (const [k, n] of Object.entries(R.m)) S.mats[k] -= n;
    const pr = R.prev != null ? previo(R.s, R.prev) : null, ml = maest();
    const oc = HAZ.tira(R.s, R.t); let q = oc ? 4 : rollQ(RAR_ODDS, ml * .01), it = nuevo(R.s, oc ? Math.max(R.t, HAZ.etapaDe(S.L)) : R.t, q, oc ? { x: oc } : null); if (pr) { it.r = Math.max(Math.floor(pr.it.r / 2), pr.it.r - 3); if (!oc) it.q = q = Math.max(q, Math.min(3, pr.it.q) - 1); pr.it.e.forEach((e, i) => { if (e && i < ranuras(it)) it.e[i] = e }); if (!oc) hereda(pr.it, it) }   // la pieza hereda lo que ya habías logrado
    if (pr) { if (pr.eq) S.eq[R.s] = it; else { S.inv.splice(S.inv.indexOf(pr.it), 1); S.inv.push(it) } } else S.inv.push(it);
    if (oc && S.eq.arma !== it) { S.inv.splice(S.inv.indexOf(it), 1); if (S.eq.arma) S.inv.push(S.eq.arma); S.eq.arma = it }
    if (q === 3) HAZ.datos().leg++;
    S.fxp = (S.fxp || 0) + 1 + R.t; ver++;
    log('Forjaste ' + nombre(it) + ' · ' + RAR[q].n + (it.r ? ' (+' + it.r + ')' : ''), 'sys');
    if (!oc && q >= 3) log('[Mundo] ' + S.name + ' forjó una obra maestra: ' + nombre(it) + '!', 'wd');
    if (R.t >= 5) log('[Mundo] ' + S.name + ' forjó equipo ' + E.n + '.', 'wd');
    const qf = QUESTS[S.q]; if (qf && qf.k === 'craft') { S.qn = qf.n; updQuest() }
    sync(); return { it, oc: !!oc };
  }

  // ---------------- refinado (Mara) ----------------
  function refCosto(it) { const r = it.r, b = REF_CH[r] || 0; return { z: Math.round(TEMA('refino') * (60 + it.t * 90) * (r + 1) * (1 + r * .35)), p: r >= 12 ? 4 : r >= 9 ? 3 : r >= 6 ? 2 : 1, base: b, ch: Math.min(1, b + (it.pf || 0)) } }
  // un intento de refinado (sin interfaz): lo usan Mara, Sabah, Ulfr y la pantalla del héroe
  function refinarPieza(it) {
    const c = refCosto(it); if (it.r >= MAXR || S.z < c.z || has('temple') < c.p) return null;
    S.z -= c.z; S.mats.temple -= c.p; const ok = Math.random() < c.ch;
    if (ok) { it.r++; it.pf = 0; log('¡Refinado con éxito! ' + nombre(it) + ' +' + it.r, 'sys'); if (it.r >= 7) log('[Mundo] ' + S.name + ' refinó ' + nombre(it) + ' a +' + it.r + '!', 'wd') }
    else { it.pf = Math.round(Math.min(.6, (it.pf || 0) + c.base * .5) * 1000) / 1000; log('El refinado falló: +' + Math.round(c.base * 50) + '% de Fervor para el próximo intento.', 'bad') }
    const q2 = QUESTS[S.q]; if (q2 && q2.k === 'craft' && ok) { S.qn = q2.n; updQuest() }
    ver++; sync(); return { ok, ch: c.ch };
  }
  function resonancia() { let m = 99; for (const k of SLOT_K) m = Math.min(m, S.eq[k] ? S.eq[k].r : 0); let t = -1; RESON.forEach((x, i) => { if (m >= x.r) t = i }); return { min: m, t, tiers: RESON } }
  // ---------------- encantamientos (Selene de los Grimorios) ----------------
  const encCosto = it => ({ p: 1 + (it.t >> 1), z: 120 * (it.t + 1) });
  // encantar una ranura sin interfaz: devuelve el anterior para poder conservarlo (como en los MMO modernos)
  function encantarPieza(it, i) {
    const c = encCosto(it); if (has('polvo') < c.p || S.z < c.z) return null; S.mats.polvo -= c.p; S.z -= c.z;
    const g = rollQ([.6, .28, .1, .02], 0), [k, v] = afijo(it.t, g), old = it.e[i] || null; it.e[i] = [k, v, g];
    HAZ.datos().enc = (HAZ.datos().enc || 0) + 1; if (g >= 3) S.divino = 1; log('Encantamiento ' + GRADO[g].n + ': ' + NOMK(k) + ' ' + fmtK(k, v) + ' en ' + nombre(it), g >= 2 ? 'sys' : 'loot'); if (g >= 3) log('[Mundo] ' + S.name + ' despertó un encantamiento Divino!', 'wd');
    ver++; sync(); return { i, old, nuevo: it.e[i] };
  }
  function revertirEnc(it, i, old) { it.e[i] = old; ver++; sync() }
  // ---------------- tienda (Mercader Pim) ----------------
  const CONS = [['pot', 'Poción Roja', 'Cura el 35% de tu vida.', 40, 'pocion', () => S.pots++], ['pot10', '10 Pociones Rojas', 'Paquete con descuento.', 380, 'pocion', () => S.pots += 10],
    ['plr', 'Pluma de Regreso', 'Vuelve a tu punto de retorno.', 80, 'alas', () => S.plR++], ['ple', 'Pluma Errante', 'Salto al azar dentro del mapa.', 30, 'alas', () => S.plE++],
    ['temple', 'Piedra de Temple', 'Para refinar con Mara.', 320, 'piedra_temple', () => S.mats.temple = has('temple') + 1], ['temple5', '5 Piedras de Temple', 'Paquete de herrero.', 1500, 'piedra_temple', () => S.mats.temple = has('temple') + 5],
    ['polvo', 'Polvo Arcano', 'Para los grimorios de Selene.', 480, 'estrella', () => S.mats.polvo = has('polvo') + 1]];
  // Bazar de Pim: vitrina con lo elegido en grande y casillas al lado (ESCENA)
  let vit = null, panT = null; const gz = n => n.toLocaleString('de-DE'), comun = () => S.inv.filter(i => !i.x && i.q === 0 && !i.r && !i.e.some(Boolean)), precioEq = () => ETAPAS[0].z * 3;
  const dibG = it => { const f = icono(it); return /^(ep|oc)\//.test(f) ? 'ui/ico/gr/' + f.slice(3) + '.webp?v=' + window.ICV : (ico(f, '#fff').match(/src="([^"]+)"/) || [])[1] };
  function vitrina(tab) {
    const E = ESCENA, L = tab === 'eq' ? SLOT_K.map(s => { const it = nuevo(s, 0, 0, { shop: 1 }); return { v: s, it, n: nombre(it), d: Object.entries(base(it)).map(([k, x]) => NOMK(k) + ' ' + fmtK(k, x)).join(', ') + '.', z: precioEq(), a: 'buyeq', b: 'Comprar por ' } })
      : tab === 'mat' ? CONS.map(c => ({ v: c[0], n: c[1], d: c[2], z: c[3], ic: c[4], a: 'buy', b: 'Comprar por ', q: (c[1].match(/^\d+/) || [])[0] }))
      : S.inv.filter(i => !i.x).map(it => ({ v: it.u, it, n: nombre(it) + (it.r ? ' +' + it.r : ''), d: RAR[it.q].n + ', etapa ' + ETAPAS[it.t].n + '.', z: precio(it), a: 'sell', b: 'Vender por ' }));
    const x = L.find(q => q.v === vit) || L[0], com = comun(); if (x) vit = x.v; const cara = q => q.it ? `<img src="${(ico(icono(q.it), '#fff').match(/src="([^"]+)"/) || [])[1]}" alt="">` : ico(q.ic, '#ffd34a');
    return { fondo: E.foto('lumen'), cls: 'di ti', html: `<div class="di-iz">${x ? `<div class="es-fi ti-g">${x.it ? `<img src="${dibG(x.it)}" alt="">` : ico(x.ic, '#ffd34a').replace('class="i3', 'class="i3 gr')}</div><div class="di-t"><h2 class="es-h2">${esc(x.n)}</h2><p class="es-tx">${esc(x.d)}</p>${E.B(x.a, x.v, x.b + gz(x.z) + ' zeny', x.a === 'sell' || S.z >= x.z ? '' : 'no')}</div>` : '<div class="di-t"><h2 class="es-h2">Nada que vender</h2><p class="es-tx">Tu bolsa no tiene equipo suelto. El que llevas puesto y las armas ocultas no se venden.</p></div>'}</div>
      <aside class="di-p es-pn"><div class="di-g ti-c" data-rueda>${L.map(q => `<button class="ti-i${q === x ? ' on' : ''}" ${q.it && tab === 'sell' ? `style="--rc:${q.it.q ? RAR[q.it.q].c : '#6d7aa8'}"` : ''} data-a="ver" data-v="${q.v}" aria-label="${esc(q.n)}"><i>${cara(q)}</i>${q.q ? `<em>×${q.q}</em>` : ''}<b>${gz(q.z)}</b></button>`).join('')}</div>${tab === 'sell' && com.length ? E.B('sellcom', '', `Vender lo común (${com.length}) por ${gz(com.reduce((t, i) => t + precio(i), 0))} zeny`, 'sec') : ''}</aside>` } }
  function tienda() {
    closeDlg(); panT = panT || ESCENA.nueva('bazar', { tabs: [['eq', 'Equipo'], ['mat', 'Objetos'], ['sell', 'Vender'], ['look', 'Apariencia']], pinta: vitrina, cambia(v) { vit = null; if (v === 'look') setTimeout(() => { panT.cerrar(); HEROE.st.cat = 'full'; HEROE.abrir('ap') }, 0) },
      clic(a, v) {
        if (a === 'ver') { vit = v; return panT.pinta() }
        if (a === 'buyeq') { const z = precioEq(); if (S.z < z) return; if (S.inv.length >= BAG) return toast('Tu bolsa está llena: vende algo primero.'); const it = nuevo(v, 0, 0, { shop: 1 }); if (guardar(it)) { S.z -= z; toast('Compraste ' + nombre(it)) } }
        else if (a === 'buy') { const c = CONS.find(c => c[0] === v); if (!c || S.z < c[3]) return; S.z -= c[3]; c[5](); toast('Compraste ' + c[1]) }
        else if (a === 'sell') { const i = S.inv.findIndex(x => x.u === v); if (i < 0) return; const it = S.inv[i]; S.z += precio(it); S.inv.splice(i, 1); vit = null; log('Vendiste ' + nombre(it) + ' por ' + precio(it) + 'z.', 'loot') }
        else if (a === 'sellcom') { const C = new Set(comun()); let z = 0; C.forEach(it => z += precio(it)); S.inv = S.inv.filter(it => !C.has(it)); S.z += z; vit = null; toast('Vendiste el equipo común por ' + gz(z) + ' zeny') }
        ver++; updHud(true); save(); panT.pinta() } });
    panT.abrir(['eq', 'mat', 'sell'].includes(ui.shop) ? ui.shop : 'eq'); ui.shop = 'eq' }

  // ---------------- bolsa nueva (equipo · objetos · materiales) ----------------
  function equipar(u) {
    const i = S.inv.findIndex(x => x.u === u); if (i < 0) return; const it = S.inv[i], old = S.eq[it.s];
    S.inv.splice(i, 1); if (old) S.inv.push(old); S.eq[it.s] = it; log('Equipaste ' + nombre(it) + '.', 'sys'); ver++; sync();
  }
  function quitar(s) { const it = S.eq[s]; if (!it) return; if (S.inv.length >= BAG) return toast('Tu bolsa está llena.'); S.inv.push(it); delete S.eq[s]; ver++; sync() }
  function bolsa() {
    if (!S.eq) init(); const tab = ui.tab, m = stats(); let body = '';
    if (tab === 'eq') {
      const sel = ui.sel && find(ui.sel), slot = s => { const it = S.eq[s]; return `<button class="fj-ps${it && ui.sel === it.u ? ' on' : ''}" data-a="${it ? 'sel' : 'none'}" data-v="${it ? it.u : ''}" title="${SLOT_N[s]}">${it ? card(it) : `<div class="fj-card vacia">${ico(icono({ s, b: s === 'arma' ? estilo() : tipoArm() }), '#fff')}</div>`}<small>${SLOT_N[s]}</small></button>` };
      const b = bonos(), sets = b.sets.map(x => `<span style="--tc:${x.E.c}">${esc(x.E.set)} <b>${x.n}/8</b></span>`).join('');
      body = `<div class="fj-doll"><div class="fj-col">${SLOT_K.slice(0, 4).map(slot).join('')}</div>
        <div class="fj-me"><b>${esc(S.name)}</b><small>Nivel ${S.L} · ${esc((ADV[S.cls] || CL[S.cls]).n)}</small>
          <div class="fj-st">${[['ATQ', m.atk], ['DEF', m.def], ['Vida', m.hp], ['Maná', m.sp], ['Crítico', (m.crit * 100).toFixed(1) + '%'], ['Velocidad', '+' + Math.round((m.spd / SPEED - 1) * 100) + '%']].map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('')}</div>
          ${sets ? `<div class="fj-sets">${sets}</div>` : ''}</div>
        <div class="fj-col">${SLOT_K.slice(4).map(slot).join('')}</div></div>
        <div class="fj-cols2"><div><div class="fj-h">Bolsa <small>${S.inv.length}/${BAG}</small><button class="fj-mini" data-a="ord">Ordenar</button></div>
          <div class="fj-bag">${S.inv.map(it => `<button class="fj-bi${ui.sel === it.u ? ' on' : ''}" data-a="sel" data-v="${it.u}">${card(it)}</button>`).join('') + Array.from({ length: Math.max(0, 18 - S.inv.length) }, () => '<i class="fj-bi vac"></i>').join('')}</div></div>
        <div class="fj-side">${sel ? ficha(sel.it, sel.eq ? null : S.eq[sel.it.s]) + `<div class="fj-row">${sel.eq ? `<button class="fj-btn sec" data-a="quitar" data-v="${sel.it.s}">Quitar</button>` : `<button class="fj-btn" data-a="equip" data-v="${sel.it.u}">Equipar</button>`}</div>` : '<p class="fj-vacio">Toca una pieza para ver sus atributos y compararla con lo que llevas.</p>'}</div></div>`;
    } else if (tab === 'obj') {
      body = `<div class="fj-shop">${[['pocion', 'Poción Roja', S.pots, 'cura 35% · tecla F', 'pot'], ['alas', 'Pluma de Regreso', S.plR, 'vuelve a ' + MAPAS[S.save].n, 'plr'], ['alas', 'Pluma Errante', S.plE, 'salto al azar en este mapa', 'ple']]
        .map(([ic, n, c, d, a]) => `<div class="fj-it"><div class="fj-card q0" style="--tc:#9fb6d8;--rc:#d9d9d9"><i class="fj-plate"></i>${ico(ic, '#ffd34a')}<b class="fj-ref">${c}</b></div><span><b>${n}</b><small>${esc(d)}</small></span><button class="fj-btn${c ? '' : ' dis'}" data-a="${a}">Usar</button></div>`).join('')}</div>`;
    } else {
      const L = Object.entries(S.mats).filter(([, n]) => n > 0);
      body = L.length ? `<div class="fj-mats">${L.map(([k, n]) => `<div title="${esc((MATS[k] && MATS[k].d) || '')}">${orb(k)}<span><b>${esc(matN(k))}</b><small>×${n}</small></span></div>`).join('')}</div>` : '<p class="fj-vacio">Vacía. Caza monstruos: el botín se recoge solo.</p>';
    }
    win('Bolsa', `<div class="fj"><div class="fj-tabs">${[['eq', 'Equipo'], ['obj', 'Objetos'], ['mat', 'Materiales']].map(([k, n]) => `<button class="${tab === k ? 'on' : ''}" data-a="tab" data-v="${k}">${n}</button>`).join('')}<span class="fj-z">${ico('moneda', '#ffd34a')} ${S.z.toLocaleString('es')}z · ${S.cris}✦</span></div>${body}</div>`,
      ev => { const b = ev.target.closest('[data-a]'); if (!b || ev.type !== 'click') return; const a = b.dataset.a, v = b.dataset.v;
        if (a === 'tab') ui.tab = v; else if (a === 'sel') ui.sel = v; else if (a === 'equip') equipar(v); else if (a === 'quitar') quitar(v);
        else if (a === 'ord') { S.inv.sort((x, y) => y.t - x.t || y.q - x.q || SLOT_K.indexOf(x.s) - SLOT_K.indexOf(y.s) || y.r - x.r); ver++ }
        else if (a === 'pot') drink(); else if (a === 'plr' && S.plR) { S.plR--; const p = MAPAS[S.save].spawn; travel(S.save, p[0], p[1]); $i('win').hidden = true; return }
        else if (a === 'ple' && S.plE) { S.plE--; const p = freeSpot(5); G.me.x = p.x; G.me.z = p.z; G.me.dest = null; G.tgt = null; heroFxEvent('blink', G.me.P, '#bfe4ff'); $i('win').hidden = true; return }
        else return; updHud(true); save(); bolsa() });
    $i('win').classList.add('fw');
  }

  // ---------------- NPCs ----------------
  NPCS.push(
    { id: 'torvald', n: 'Gran Maestro Torvald', sub: 'Forja de equipo', cls: 'berserker', x: 15.2, z: 38.4, sc: 1.22 },
    { id: 'selene', n: 'Selene de los Grimorios', sub: 'Encantamientos', cls: 'arcanista', o: { traje: 'kimono' }, x: -10.6, z: 36 },
    { id: 'pim', n: 'Mercader Pim', sub: 'Tienda de equipo', cls: 'rastreador', x: -17, z: 20 },
    { id: 'sabah', map: 'ambar', n: 'Sabah la herrera', sub: 'Forja · Refinado · Grimorios', cls: 'berserker', x: 17, z: 12.5 },
    { id: 'ulfr', map: 'norte', n: 'Ulfr Martillo Rúnico', sub: 'Forja · Refinado · Grimorios', cls: 'guardian', x: 17, z: 12.5, sc: 1.15 },
  );
  const LINEAS = {
    torvald: ['Cuarenta inviernos golpeando este yunque. El metal no miente: si lo tratas con paciencia, te devuelve gloria.', 'Bronce, hierro, acero… hasta el polvo de estrella. Cada etapa se gana con la anterior en la mano.', 'Un buen herrero no copia: escucha al metal y lo deja ser lo que quiere ser.'],
    selene: ['Cada pieza guarda un atributo dormido. Mi grimorio sólo lo despierta.', 'Las hojas del grimorio responden a quien tiene voluntad. Y Polvo Arcano, claro.'],
    pim: ['¡Pasa, pasa! Equipo de bronce, piedras de temple, pociones… y compro lo que no uses.', 'Todo a precio justo. Bueno… casi todo.'],
  };
  const frase = id => { const L = LINEAS[id] || ['']; return L[Math.floor(Math.random() * L.length)] };
  const _talk = talk; talk = function (id) {
    if (!S.eq) init(); const n = NPCS.find(n => n.id === id); ui.res = null;
    if (id === 'torvald') return dlg(n.n, frase(id), [{ t: 'Abrir la forja', s: ETAPAS.length + ' etapas · 8 piezas', f: () => forja() }, { t: '¿Cómo funcionan las etapas?', s: 'la ruta del herrero', f: () => dlg(n.n, ETAPAS.map((e, i) => `<span style="color:${e.c}">${ROM[i]} ${e.n}</span> (Nv ${e.lv})`).join(' ➜ ') + '<br><small>Cada pieza se forja con la de la etapa anterior: conserva la mitad del refinado. Los conjuntos de 3, 5 y 8 piezas dan bonos.</small>', [{ t: 'Abrir la forja', f: () => forja() }]) }]);
    if (id === 'mara') return dlg(n.n, 'Desde +7 empieza a brillar, y a +9 echa chispas: eso no se compra, se gana en la forja. Ahora refino cualquier pieza, no sólo el arma.', [{ t: 'Refinar equipo', s: 'Piedra de Temple + zeny', f: () => refina() }]);
    if (id === 'selene') return dlg(n.n, frase(id), [{ t: 'Abrir el grimorio', s: 'Polvo Arcano + zeny', f: () => encanta() }]);
    if (id === 'pim') return dlg(n.n, frase(id), [{ t: 'Ver la tienda', s: 'comprar y vender', f: () => tienda() }]);
    if (id === 'sabah' || id === 'ulfr') return dlg(n.n, 'Aprendí del Gran Maestro Torvald en Lumen. Aquí también puedo ayudarte.', [{ t: 'Forjar equipo', f: () => forja() }, { t: 'Refinar equipo', f: () => refina() }, { t: 'Encantar (grimorio)', f: () => encanta() }, { t: 'Comprar y vender', f: () => tienda() }]);
    return _talk(id);
  };

  // ---------------- la herrería de Lumen: yunque, horno, brasas y chispas ----------------
  const Mt = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: new T.Color(c).convertSRGBToLinear(), roughness: .6, metalness: 0 }, o || {}));
  let anvilP = null;
  function chispas() { if (!anvilP || G.map !== 'lumen') return; const fp = new T.Group(); fp.position.copy(anvilP); root.add(fp); fxBurst(fp, '#ffb347', { pos: [0, .95, 0], n: 22, sp: 3.2, up: 2.4, size: .05 }); fx(root, fp, 1.2, () => {}) }
  function herreria() {
    const g = new T.Group(), X = 12, Z = 42.5; g.position.set(X, G.W.H(X, Z), Z);
    const metal = Mt('#2b2e34', { metalness: .85, roughness: .38 }), piedra = Mt('#4b4038', { roughness: .95 }), piedra2 = Mt('#3a302a', { roughness: .9 }), mad = Mt('#6b4426', { roughness: .85 });
    // yunque
    const an = new T.Group(); an.position.set(1.4, 0, -1.2);
    const tronco = new T.Mesh(new T.CylinderGeometry(.42, .5, .62, 12), mad); tronco.position.y = .31; an.add(tronco);
    const cuerpo = new T.Mesh(new T.BoxGeometry(.38, .22, .34), metal); cuerpo.position.y = .73; an.add(cuerpo);
    const cara = new T.Mesh(new T.BoxGeometry(.95, .16, .4), metal); cara.position.y = .9; an.add(cara);
    const pico = new T.Mesh(new T.ConeGeometry(.17, .5, 10), metal); pico.rotation.z = Math.PI / 2; pico.position.set(.7, .9, 0); an.add(pico);
    const rojo = new T.Mesh(new T.BoxGeometry(.5, .05, .08), Mt('#ff7a2a', { emissive: new T.Color('#ff5a10'), emissiveIntensity: 2.2 })); rojo.position.set(-.05, 1, 0); an.add(rojo);
    g.add(an);
    // horno de piedra con boca de fuego
    const ho = new T.Group(); ho.position.set(-1.8, 0, -2.4);
    const base0 = new T.Mesh(new T.CylinderGeometry(1.05, 1.2, 1.4, 14), piedra); base0.position.y = .7; ho.add(base0);
    for (let i = 0; i < 3; i++) { const an2 = new T.Mesh(new T.TorusGeometry(1.08 + i * .02, .06, 6, 20), piedra2); an2.rotation.x = Math.PI / 2; an2.position.y = .25 + i * .5; ho.add(an2) }
    const cup = new T.Mesh(new T.SphereGeometry(1.05, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), piedra); cup.position.y = 1.4; ho.add(cup);
    const chim = new T.Mesh(new T.CylinderGeometry(.3, .36, 1.6, 10), piedra); chim.position.set(.25, 2.7, .25); ho.add(chim);
    const boca = new T.Mesh(new T.CircleGeometry(.48, 16, 0, Math.PI), Mt('#ffb050', { emissive: new T.Color('#ff6a1a'), emissiveIntensity: 3, side: T.DoubleSide })); boca.position.set(0, .5, -1.1); boca.rotation.y = Math.PI; ho.add(boca);
    const arco = new T.Mesh(new T.TorusGeometry(.55, .1, 8, 16, Math.PI), piedra2); arco.position.set(0, .5, -1.12); ho.add(arco);
    const fuego = new T.Sprite(new T.SpriteMaterial({ map: GLOW, color: new T.Color('#ff7a22'), transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: .9 })); fuego.position.set(0, .75, -1.45); fuego.scale.setScalar(2.2); ho.add(fuego);
    g.add(ho);
    // estante con armas
    const rk = new T.Group(); rk.position.set(-3.2, 0, .4); rk.rotation.y = .9;
    for (const x of [-.7, .7]) { const p = new T.Mesh(new T.BoxGeometry(.1, 1.5, .1), mad); p.position.set(x, .75, 0); rk.add(p) }
    const bar = new T.Mesh(new T.BoxGeometry(1.6, .08, .1), mad); bar.position.y = 1.3; rk.add(bar);
    for (let i = 0; i < 4; i++) { const h = new T.Mesh(new T.BoxGeometry(.07, 1.1, .02), Mt('#cfd8e2', { metalness: .9, roughness: .25 })); h.position.set(-.5 + i * .33, .75, .07); h.rotation.z = (i - 1.5) * .05; rk.add(h) }
    g.add(rk);
    // barril de agua de temple
    const bl = new T.Mesh(new T.CylinderGeometry(.42, .38, .8, 14), mad); bl.position.set(2.9, .4, .2); g.add(bl);
    const ag = new T.Mesh(new T.CircleGeometry(.38, 14), Mt('#3a6a8a', { roughness: .1, metalness: .2 })); ag.rotation.x = -Math.PI / 2; ag.position.set(2.9, .79, .2); g.add(ag);
    g.traverse(n => { if (n.isMesh) { n.castShadow = true; n.receiveShadow = true } });
    G.W.g.add(g); anvilP = new T.Vector3(X + 1.4, g.position.y, Z - 1.2);
    G.W.obs.push({ x: X - 1.8, z: Z - 2.4, r: 1.3 }, { x: X + 1.4, z: Z - 1.2, r: .6 }, { x: X + 2.9, z: Z + .2, r: .45 }, { x: X - 3.2, z: Z + .4, r: .8 });
    // brasas que suben de la chimenea y del horno
    const sv = ticks; ticks = G.W.ticks || G.wticks; try { emitter(ho, { n: 14, color: new T.Color('#ff8a3a'), size: .12, area: .4, h: 3.5, sp: .9, sway: .25, y0: 3.4 }) } finally { ticks = sv }
    let tn = 0, sw = 4, t0 = null;
    (G.wticks || []).push(t => {
      const dt = t0 == null ? 0 : Math.min(.1, Math.max(0, t - t0)); t0 = t;
      fuego.material.opacity = .75 + Math.sin(t * 9) * .1 + Math.sin(t * 23) * .06; boca.material.emissiveIntensity = 2.6 + Math.sin(t * 7) * .5;
      rojo.material.emissiveIntensity = 1.6 + Math.sin(t * 3) * .5;
      const tv = G.ents.find(e => e.npc && e.npc.id === 'torvald'); if (!tv || !tv.P) return;
      if (tv.npc.sc && !tv._sc) { tv.o.scale.setScalar(tv.npc.sc); tv.h = (tv.h || 2.4) * tv.npc.sc; tv._sc = 1 }
      tn += dt; if (tn > sw && !tv.act && G.dlgNpc !== tv.name) { tn = 0; sw = rnd(2.6, 4.2); tv.face = Math.atan2(anvilP.x - tv.x, anvilP.z - tv.z); placeEnt(tv);
        try { play(tv, (COMBO[tv.P.style] || COMBO.espada)[0], tv.P.wcol) } catch (e) {} setTimeout(chispas, 380) }
    });
  }
  function escalaNpcs() { for (const e of G.ents) if (e.npc && e.npc.sc && e.P && !e._sc) { e.o.scale.setScalar(e.npc.sc); e.h = (e.h || 2.4) * e.npc.sc; e._sc = 1 } }
  const _cm = changeMap; changeMap = function (id) {
    const r = _cm.apply(this, arguments); anvilP = null;
    try { if (id === 'lumen') herreria(); (G.wticks || []).push(escalaNpcs) } catch (e) { console.warn('herrería', e) }
    return r;
  };

  return { toca: () => { ver++ }, ETAPAS, SLOT_K, SLOT_N, ROM, RAR_M, GRADO, MAXR, BAG, RESON, nuevo, tipoArm, nombre, total, base, bonos, init, sync, forja, refina, encanta, tienda, bolsa, equipar, quitar, receta, guardaEn: it => guardar(it), RAR_N: q => RAR[q].n, ui,
    card, ficha, filas, icono, ico, find, todos, refCosto, refinarPieza, encCosto, encantarPieza, revertirEnc, ranuras, precio, brilla, resonancia, puede, previo, hereda, maest, oddsForja, forjarPieza, aspecto, poderPieza, poderHeroe, NOMK, fmtK, orb, matN, has, toca() { ver++; sync(false) }, get ver() { return ver } };
})();
