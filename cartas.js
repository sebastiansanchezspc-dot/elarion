// cartas.js — las cartas de monstruo: caen de verdad al cazar, se equipan y hacen EXACTAMENTE lo que dice su texto
// (el texto se escribe solo a partir del efecto, así nunca promete algo que el juego no hace).
ponCaras();
const CARTAS = (() => {
  // probabilidad por monstruo: un básico pide unas 400 cacerías; un jefe, unas 60
  const PROB = { basico: 1 / 400, medio: 1 / 480, elite: 1 / 560, especial: 1 / 90, campo: 1 / 50, mazmorra: 1 / 60 };
  for (const t in PROB) CARD_TIER[t].p = PROB[t];
  // ranura | efectos (código valor). v: más daño contra… · r: menos daño recibido de…
  const A = 'arma', C = 'cuerpo', H = 'cabeza', X = 'acc';
  const E = {
    brotin: [C, 'vit 2 hp 2'], grillon: [X, 'agi 2 spd 4'], seton: [A, 'ven 5'], lobo: [A, 'crit 4 v:bestia 10'], murci: [A, 'robo 3'], esque: [C, 'def 8 r:nomuerto 12'], dorado: [X, 'oro 20 bot 10'], alfa: [A, 'atk 7 aspd 4'], varkh: [C, 'sobre 1'],
    escaram: [C, 'def 6 atu 3'], golem: [C, 'hp 8'], zahrek: [A, 'rayo 1'], cristal: [X, 'crit 4'], murcuarzo: [X, 'flee 4'], lyra: [X, 'escu 1'], marea: [C, 're:agua 20'], medusa: [H, 'sp 6 spreg 10'], thalass: [A, 'atk 9 crit 3'], lunar: [H, 'xp 5'], lanudo: [C, 'def 4 re:agua 6'],
    abejon: [X, 'reg 12'], raiz: [C, 'hp 5 reg 8'], aranya: [A, 'atu 6'], espectro: [X, 'flee 3 r:nomuerto 5'], necro: [A, 'v:nomuerto 8 robo 2'], escorpion: [A, 'ven 8'], serpiente: [X, 'agi 3 flee 2'], tejedora: [A, 'crit 3 aspd 3'], triton: [A, 'alc 8'], cangrejo: [C, 'def 9'],
    sapo: [C, 'vit 3 r:planta 6'], seton_lodo: [X, 'ven 4 int 2'], abejon_cienaga: [X, 'aspd 3'], necro_ahogado: [A, 'v:humanoide 8 int 3'], sapo_madre: [C, 'hp 8 reg 15'], lobo_hielo: [A, 'crit 4 fue 3'], yeti: [C, 'hp 5 fue 3'], espectro_nieve: [H, 'sp 5 flee 2'], golem_hielo: [C, 'def 9'], yeti_rey: [A, 'fue 5 atu 6'], esque_hielo: [C, 'def 5 r:nomuerto 10'], lyra_hielo: [H, 'int 6 mag 7'],
    salamandra: [A, 'v:planta 10 atk 2'], diablillo: [X, 'sue 4 oro 8'], murci_fuego: [A, 'robo 3 agi 2'], golem_magma: [C, 'def 7 re:fuego 12'], dragon: [A, 'atk 8 v:dragon 12'],
    sapo_onix: [C, 'vit 4 re:agua 5'], turbero: [X, 'v:planta 8 vit 2'], fatuo: [X, 'flee 3 int 3'], guardia_ahogado: [C, 'def 8 r:nomuerto 12'], golem_onix: [C, 'def 11'], matriarca_onix: [X, 'atu 6 hp 4'], rey_ahogado: [A, 'v:nomuerto 12 robo 3'],
    lobo_estepa: [X, 'aspd 4'], lanudo_estepa: [C, 'vit 5 hp 3'], gigante: [A, 'vg 8'], escaram_bronce: [C, 'def 6 des 2'], automata: [C, 'def 10'], urgan: [A, 'fue 6 atu 5'], karduun: [C, 'def 12 rj 8'],
    avispon_velo: [X, 'crit 4'], sierpe_jade: [X, 'agi 5 flee 3'], viuda_velo: [A, 'ven 8 atk 3'], savia_errante: [C, 'reg 20 hp 3'], centinela_raiz: [C, 'hp 6 def 4'], xilantha: [A, 'des 6 ven 5'], ormadre: [C, 'hp 12 reg 10'],
    medusa_nube: [X, 'mag 6'], zorro_viento: [X, 'agi 6 aspd 4'], coloso_marmol: [C, 'def 8 hp 4'], astronomo_errante: [H, 'int 5 crit 3'], guardian_armilar: [C, 'rj 6 vit 3'], aeryon: [A, 'dist 10 des 5'], azimar: [A, 'mag 12 int 6'],
    escaram_eclipse: [X, 'sue 5 crit 3'], escorpion_vidrio: [A, 'atk 5 ven 6'], centinela_vendado: [C, 'def 9 hp 4'], momia_sequito: [C, 'hp 6 reg 15'], guardian_chacal: [A, 'fue 5 ve 8'], nehkara: [A, 'aspd 8 agi 6'], amenkar: [C, 'red 7 vit 6'],
    polilla_corona: [X, 'sue 6 crit 3'], lobo_penumbra: [A, 'vj 7'], arce_errante: [C, 'hp 7 vit 5'], anima_vacio: [H, 'sp 7 int 5'], caballero_hueco: [C, 'def 10 fue 4'], umbrok: [A, 'crit 7 fue 7'], vaelor: [A, 'atk 10 sp 8'],
    medusa_ceniza: [X, 'int 6 flee 3'], cangrejo_proa: [C, 'def 11 vit 4'], arponero_ahogado: [A, 'atk 7 des 5'], corista_hundida: [H, 'sp 8 int 5'], campanero: [C, 'hp 9 fue 5'], bromgar: [C, 'hp 10 def 10'], osmund: [A, 'atk 11 sp 6'],
    ciervo_alba: [X, 'agi 6 hp 5'], aguila_estandarte: [A, 'des 6 crit 5'], centinela_cumbre: [C, 'def 10 vit 5'], cortesana: [H, 'sp 9 int 6'], leon_marmol: [A, 'atk 8 fue 6'], serafon: [X, 'spd 8 crit 6'], elarion: [A, 'atk 12 hp 10'],
    dama_nevada: [H, 'sp 8 mag 4'], leon_escarcha: [C, 'def 9 re:agua 10'], hrodvar: [C, 'def 12 rj 7'], seton_petalo: [X, 'reg 15 vit 4'], polilla_petalo: [X, 'flee 4 sue 4'], ninfea: [H, 'int 7 spreg 20'],
    escorpion_brasa: [A, 'atk 6 ven 6'], guardia_sol: [A, 'fue 5 ve 9'], kharos: [A, 'atk 11 v:planta 15'], arce_farol: [C, 'hp 8 vit 4'], farolero: [X, 'oro 12 bot 8'], abuelo_farol: [C, 'hp 11 red 5'],
  };
  const PL = { bestia: 'bestias', nomuerto: 'no-muertos', planta: 'plantas', humanoide: 'humanoides', dragon: 'dragones', demonio: 'demonios', insecto: 'insectos', elemental: 'elementales', constructo: 'constructos', amorfo: 'amorfos' };
  const nn = x => String(Math.round(x * 10) / 10).replace('.', ',');
  const TX = { atk: n => `+${n}% de daño`, hp: n => `+${n}% de vida máxima`, sp: n => `+${n}% de maná máximo`, def: n => `+${n}% de defensa`, crit: n => `+${n}% de crítico`, aspd: n => `+${n}% de velocidad de ataque`, spd: n => `+${n}% de velocidad al caminar`, flee: n => `+${n}% de esquiva`,
    reg: n => `recuperas vida ${n}% más rápido fuera de pelea`, spreg: n => `recuperas maná ${n}% más rápido`, mag: n => `+${n}% de daño mágico`, dist: n => `+${n}% de daño a distancia`, alc: n => `+${n}% de alcance`, xp: n => `+${n}% de experiencia`, oro: n => `+${n}% de zeny`, bot: n => `${n}% de probabilidad de un material extra`,
    ven: n => `${n}% de probabilidad de envenenar 4 s (35% de tu ataque por segundo)`, atu: n => `${n}% de probabilidad de aturdir 1,5 s`, robo: n => `robas ${n}% del daño como vida (hasta 3% de tu vida por golpe)`, vg: n => `+${n}% de daño a enemigos grandes`, vj: n => `+${n}% de daño a jefes`, ve: n => `+${n}% de daño a élites`, rj: n => `recibes ${n}% menos de daño de jefes`, red: n => `recibes ${n}% menos de daño`,
    sobre: () => 'una vez cada 5 min sobrevives a un golpe mortal con 1 de vida', rayo: () => 'cada 10 golpes cae un rayo de sol (250% de daño)', escu: () => 'cada 30 s un escudo absorbe 10% de tu vida' };
  const AT = { fue: 'FUE', agi: 'AGI', vit: 'VIT', int: 'INT', des: 'DES', sue: 'SUE' }, UNICO = { sobre: 1, rayo: 1, escu: 1 };
  const lee = t => { const p = t.split(' '), o = []; for (let i = 0; i < p.length; i += 2) o.push([p[i], +p[i + 1]]); return o };
  const frase = (k, n) => { const v = nn(n), [a, b] = k.split(':'); return AT[k] ? `+${v} ${AT[k]}` : a === 'v' ? `+${v}% de daño a ${PL[b]}` : a === 'r' && b ? `recibes ${v}% menos de daño de ${PL[b]}` : a === 're' ? `recibes ${v}% menos de daño de ${ELEM_N[b].toLowerCase()}` : TX[a](v) };
  // copias: con 1 la carta es normal; con 3 y 6 sube de estrella y rinde más
  const ESTR = [[6, 3, 1.6], [3, 2, 1.3], [1, 1, 1]], cuantas = k => (S.cartas || {})[k] || 0, est = k => (ESTR.find(e => cuantas(k) >= e[0]) || ESTR[2]), mul = k => est(k)[2];
  const texto = (k, m = 1) => { const L = lee(E[k][1]).map(([c, n]) => frase(c, UNICO[c] ? n : n * m)); const s = L.length > 1 ? L.slice(0, -1).join(', ') + ' y ' + L[L.length - 1] : L[0]; return s[0].toUpperCase() + s.slice(1) + '.' };
  for (const k in E) if (MOBS[k]) CARDS[k] = { slot: E[k][0], d: texto(k) }; else delete E[k];
  const RAN = [['arma', 'Arma', A], ['cabeza', 'Cabeza', H], ['cuerpo', 'Cuerpo', C], ['acc1', 'Anillo', X], ['acc2', 'Colgante', X]];
  const lista = () => Object.keys(E).sort((a, b) => MOBS[a].lv - MOBS[b].lv);
  // colección: cada 10 cartas distintas suman 1% de daño, vida y defensa
  const dist0 = () => Object.keys(S.cartas || {}).filter(k => E[k]).length, colec = () => Math.floor(dist0() / 10);
  let cv = null, c1 = 0, c2 = 0, cd = 0;
  // suma de lo equipado: { código: valor }
  function suma() {
    if (!S) return {}; const eq = S.cartaEq || (S.cartaEq = {}), ct = S.cartas; if (cv && cd && c1 === eq && c2 === ct) return cv; c1 = eq; c2 = ct; cd = 1; const o = {};
    for (const [r] of RAN) { const k = eq[r]; if (!k || !E[k] || !cuantas(k)) continue; const m = mul(k); for (const [c, n] of lee(E[k][1])) o[c] = UNICO[c] ? 1 : (o[c] || 0) + n * m }
    const c = colec(); if (c) for (const q of ['atk', 'hp', 'def']) o[q] = (o[q] || 0) + c; return cv = o;
  }
  function equipar(k, r) { cd = 0; S.cartaEq = S.cartaEq || {}; const ya = RAN.find(([q]) => S.cartaEq[q] === k); if (ya) { delete S.cartaEq[ya[0]]; save(); return } const L = RAN.filter(q => q[2] === E[k][0]).map(q => q[0]); S.cartaEq[r && L.includes(r) ? r : L.find(q => !S.cartaEq[q]) || L[0]] = k; save() }
  function dar(k, n = 1) { cd = 0; S.cartas = S.cartas || {}; const a = cuantas(k), e0 = a ? est(k)[1] : 0; S.cartas[k] = a + n; const e1 = est(k)[1]; toast((a ? e1 > e0 ? '¡Carta mejorada: ' : 'Otra carta: ' : '¡Carta nueva: ') + MOBS[k].n + '!'); log('[Mundo] ' + S.name + ' consiguió la Carta de ' + MOBS[k].n + '.', 'wd'); save() }

  // ---------------- enganches al combate ----------------
  const pb = PROG.bono; PROG.bono = function () {
    const b = pb.apply(this, arguments); if (!S || !S.cls) return b; const o = suma(), j = jobOf(S.cls), arco = styleOf(S.cls) === 'arco', mag = j.m === 'matk', v = k => o[k] || 0;
    const main = mag ? v('int') : arco ? v('des') : j.m === 'both' ? (v('fue') + v('int')) / 2 : v('fue');
    b.atkP += main * .007 + v('des') * .0015;
    b.hpP += v('vit') * .008; b.spP += v('int') * .01; b.def += v('vit') * .5 + v('agi') * .1; b.crit += v('sue') * .003 + v('crit') / 100;
    b.aspd /= 1 + v('agi') * .006 + v('des') * .0015 + v('aspd') / 100; b.flee = Math.min(.4, b.flee + v('agi') * .0025 + v('sue') * .001 + v('flee') / 100); b.regen += v('vit') * .01 + v('reg') / 100; b.spReg += v('int') * .01 + v('spreg') / 100; return b };
  const st0 = stats; stats = function () { const m = st0.apply(this, arguments), o = suma(); const st = styleOf(S.cls); // los % van sobre el total ya con equipo: así «+10%» es de verdad 10%
    const pa = (o.atk || 0) + (jobOf(S.cls).m === 'matk' ? o.mag || 0 : 0) + (st === 'arco' || st === 'baculo' ? o.dist || 0 : 0); if (pa) m.atk = Math.round(m.atk * (1 + pa / 100)); if (o.hp) m.hp = Math.round(m.hp * (1 + o.hp / 100)); if (o.sp) m.sp = Math.round(m.sp * (1 + o.sp / 100)); if (o.def) m.def = Math.round(m.def * (1 + o.def / 100));
    if (o.spd) m.spd *= 1 + o.spd / 100; if (o.alc) m.range *= 1 + o.alc / 100; return m };
  let sub = false, golpes = 0, escN = 0;
  const dm0 = dmgMob; dmgMob = function (m, pct, crit) {
    if (sub || !m || m.dead) return dm0.apply(this, arguments); const o = suma(), x = MOBX[m.k] || []; let q = 1;
    q += (o['v:' + x[1]] || 0) / 100; if (x[2] === 'g') q += (o.vg || 0) / 100; if (m.d.boss) q += (o.vj || 0) / 100; if (m.d.tier === 'elite') q += (o.ve || 0) / 100;
    const h0 = m.hp, r = dm0.call(this, m, pct * q, crit), d = Math.max(0, h0 - Math.max(0, m.hp)), me = G.me;
    if (o.robo && d && !me.dead) { const mx = stats().hp; me.hp = Math.min(mx, me.hp + Math.min(mx * .03, d * o.robo / 100)) }
    if (!m.dead) { if (o.ven && Math.random() * 100 < o.ven) { if (!(m.ven > 0)) floatTxt(m.x, m.H + 1, m.z, 'Veneno', 'weak'); m.ven = 4; m.venD = Math.max(1, Math.round(stats().atk * .35)) }
      if (o.atu && !m.d.boss && Math.random() * 100 < o.atu) { m.stun = Math.max(m.stun || 0, G.t + 1.5); floatTxt(m.x, m.H + 1, m.z, 'Aturdido', 'weak') }
      if (o.rayo && ++golpes >= 10) { golpes = 0; sub = true; try { const p = new T.Group(); p.position.set(m.x, G.W.H(m.x, m.z), m.z); root.add(p); fxBurst(p, '#ffd060', { pos: [0, 1, 0], n: 22, up: 3, sp: 3 }); fx(root, p, 1.2, () => {}); dm0.call(this, m, 250) } finally { sub = false } } }
    return r };
  setInterval(() => { try { if (!S || !G.started || document.hidden) return; for (const m of G.mobs) if (m.dead) m.ven = 0; else if (m.ven > 0) { m.ven--; m.hp -= m.venD; floatTxt(m.x, m.H + .4, m.z, m.venD, 'res'); if (m.hp <= 0) killMob(m) } } catch (e) { console.warn('veneno', e) } }, 1000);
  const hm0 = hurtMe; hurtMe = function (dmg, from) {
    const me = G.me; if (me.dead) return; const o = suma(), x = from && MOBX[from.k] || []; let q = 1 - (o.red || 0) / 100 - (o['r:' + x[1]] || 0) / 100 - (o['re:' + x[0]] || 0) / 100; if (from && from.d.boss) q -= (o.rj || 0) / 100; dmg *= Math.max(.3, q);
    if (o.escu || o.sobre) { const m = stats(), d = Math.max(1, dmg * (1 - m.def / (m.def + 220 + 10 * ((from && from.d.lv) || 1)))); let k = 1;
      if (o.escu && G.t > escN) { escN = G.t + 30; const a = m.hp * .1; floatTxt(me.x, 2.4, me.z, 'Escudo', 'heal'); fxRise(me.P.g, '#bfe6ff', { n: 14, r: .7, h: 1.5, d: .6 }); if (d <= a) return; k = 1 - a / d }
      if (o.sobre && d * k >= me.hp && Date.now() > (S.sobreT || 0)) { S.sobreT = Date.now() + 3e5; me.hp = 1; floatTxt(me.x, 2.4, me.z, 'Sigues en pie', 'heal'); fxRise(me.P.g, '#c9a8ff', { n: 26, r: .7, h: 2, d: 1 }); updHud(true); return }
      dmg *= k }
    return hm0.call(this, dmg, from) };
  const gx0 = gainXp; gainXp = function (x) { return gx0.call(this, Math.round(x * (1 + (suma().xp || 0) / 100))) };
  const km0 = killMob; killMob = function (m) {
    if (!m || m.dead) return; const o = suma(), z0 = S.z, r = km0.apply(this, arguments);
    try { if (o.oro) S.z += Math.round((S.z - z0) * o.oro / 100);
      if (o.bot && Math.random() * 100 < o.bot && (m.d.drops || []).length) { const [id] = m.d.drops[0]; S.mats[id] = (S.mats[id] || 0) + 1; log('Botín extra: ' + MATS[id].n, 'loot') }
      const t = m.d.tier; if (E[m.k] && PROB[t] && !m.sinCarta && Math.random() < PROB[t] * (1 + (CARTAS.suerte || 0)) * (m.mvp ? 5 : 1)) dar(m.k) } catch (e) { console.warn('cartas', e) } return r };
  return { E, RAN, PROB, ESTR, lista, texto, frase, suma, cuantas, est, mul, equipar, dar, distintas: dist0, colec, suerte: 0 };
})();
