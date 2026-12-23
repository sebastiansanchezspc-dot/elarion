// grupo.js — compañeros de viaje: amigos (por su enlace) o aventureros contratados por el día. Te siguen y atacan a tu objetivo.
// No entran a la Arena ni a la Aguja, para que esos récords sigan siendo tuyos. Los jefes aguantan más si vas acompañado.
const GRUPO = (() => {
  const MAX = GFX.movil ? 1 : 2, GOLPE = .18, CADA = 1.25, JEFE = .2, LEJOS = ['arco', 'baculo'];
  const L = () => S.grupo = S.grupo || [], id = X => X.n + '|' + X.cls, va = X => L().some(q => id(q) === id(X)), precio = () => 200 + S.L * 60;
  const az = sd => { let s = sd % 2147483646 + 1; return () => (s = s * 16807 % 2147483647) / 2147483647 }, base = c => (CL[c] || CL[ADV[c] && ADV[c].base] || {});
  // tres por día, siempre uno que cura
  let of = null, ofK = ''; function oferta() { const k = hoy() + S.cls; if (ofK === k) return of; ofK = k; const r = az([...hoy()].reduce((a, c) => a * 33 + c.charCodeAt(0) | 0, 5) % 1e6 + 1e6), N = ['Kaelen', 'Mirwen', 'Toruk', 'Elowyn', 'Isel', 'Yuna', 'Fenn', 'Aric', 'Tessal', 'Maelis'].sort(() => r() - .5), C = Object.keys(ADV).filter(c => !ADV[c].hidden && ADV[c].base !== 'clerigo').sort(() => r() - .5), t = Math.max(0, AGENDA.etapa() - 1), q = {}; for (const s of VISIBLE) q[s] = t;
    const cl = Object.keys(ADV).filter(c => !ADV[c].hidden && ADV[c].base === 'clerigo'); return of = [cl[Math.floor(r() * cl.length)] || C[2], C[0], C[1]].map((cls, i) => ({ n: N[i], cls, d: hoy(), o: { eq: Object.assign({}, q), sexo: r() < .5 ? 'h' : 'm', hair: 1 + Math.floor(r() * 4), hs: Math.floor(r() * 4), skin: Math.floor(r() * 3) } })) }
  function mete(X) { if (va(X)) return ''; const G_ = L(); let fuera = ''; if (G_.length >= MAX) fuera = G_.shift().n; G_.push({ n: X.n, cls: X.cls, o: X.o, d: X.d }); save(); rehace(); return X.n + ' va contigo' + (fuera ? ' en lugar de ' + fuera : '') }
  function saca(X) { const i = L().findIndex(q => id(q) === id(X)); if (i < 0) return ''; L().splice(i, 1); save(); rehace(); return X.n + ' dejó el grupo' }
  function contrata(i) { const X = oferta()[i], c = precio(); if (S.z < c) return 'Te falta zeny'; S.z -= c; updHud(true); return mete(X) }

  let en = []; const prohibe = () => /^(arena|aguja)$/.test(G.map);
  function quita(e) { e.tok = (e.tok || 0) + 1; e.fuera = 1; if (e.P) sueltaChar(e.P.g); if (e.o.parent) e.o.parent.remove(e.o); e.tag.remove(); if (e.hd) e.hd.remove(); G.ents = G.ents.filter(x => x !== e) }
  function rehace() { en.forEach(e => !e.fuera && quita(e)); en = []; pone() }
  function pone() {
    if (!G.me || !G.started && !S || prohibe()) return; const h = hoy(); S.grupo = L().filter(q => !q.d || q.d === h).slice(-MAX);
    S.grupo.forEach((X, i) => { const a = G.me.face + Math.PI + (i ? .7 : -.7), e = newEnt('comp', X.n, G.me.x + Math.sin(a) * 2, G.me.z + Math.cos(a) * 2); e.tag.classList.add('comp'); Object.assign(e, { X, lado: i ? 1 : -1, fk: { cls: X.cls, hunt: 1 }, face: G.me.face, acd: 1 + i * .5, cura: base(X.cls) === CL.clerigo, lejos: LEJOS.includes(base(X.cls).wpn), run: true, tick: dt => sigue(e, dt) }); root.add(e.o); placeEnt(e); G.ents.push(e); en.push(e); dressEnt(e, X.cls, Object.assign(DEF_O(), X.o)).catch(er => console.warn('grupo', er)) });
  }
  function sigue(e, dt) {
    e.mvNow = false; e.acd -= dt; e.cd = (e.cd || 0) - dt; const me = G.me, d = dist(e, me); let t = G.tgt && !G.tgt.dead && (me.attacking || me.inCombat > 0) && dist(G.tgt, me) < 14 ? G.tgt : null;
    if (d > 25 || me.dead && d > 6) { e.x = me.x - Math.sin(me.face) * 2 + e.lado; e.z = me.z - Math.cos(me.face) * 2; placeEnt(e) }
    if (!e.act && e.P) {
      if (e.cura && e.cd <= 0 && !me.dead && me.hp < stats().hp * .75) { e.cd = 8; const h = Math.round(stats().hp * .06); play(e, SKPOSE.cura(e.P.style), '#ffe08a', () => { if (me.dead) return; me.hp = Math.min(stats().hp, me.hp + h); floatTxt(me.x, 2.1, me.z, '+' + h, 'heal'); updHud(true) }) }
      else if (t) { if (dist(t, e) > (e.lejos ? 6 : 1.4 + (t.rng || 1) * .4)) stepTo(e, t.x + (e.lejos ? 0 : e.lado * .8), t.z, dt, SPEED * 1.05); else { e.face = lerpA(e.face, Math.atan2(t.x - e.x, t.z - e.z), Math.min(1, dt * 10)); if (e.acd <= 0) { e.acd = CADA; const c = COMBO[e.P.style] || COMBO.espada; e.cb = (e.cb || 0) + 1; play(e, c[e.cb % c.length], e.P.wcol, () => pega(e, t), .95) } } }
      else { const a = me.face + Math.PI + e.lado * .8, x = me.x + Math.sin(a) * 2.2, z = me.z + Math.cos(a) * 2.2, q = Math.hypot(x - e.x, z - e.z); if (q > (e.va ? .5 : 1.8)) { e.va = 1; stepTo(e, x, z, dt, stats().spd * (q > 5 ? 1.35 : 1)) } else e.va = 0 }
    }
    e.mv += ((e.mvNow ? 1 : 0) - e.mv) * Math.min(1, dt * 9);
  }
  // el daño sale de tu ataque; si tienes puesta una mejora de ataque, también la sienten ellos
  function pega(e, t) { if (t.dead || t.ar) return; const d = Math.max(1, Math.round(stats().atk * GOLPE * rnd(.9, 1.1) * (G.me.buf.atk > G.t ? 1.15 : 1))); t.hp -= d; t.aggro = true; t.hitT = G.t; floatTxt(t.x + e.lado * .5, t.H + .2, t.z, d, 'res'); if (t.hp <= 0) killMob(t) }
  const cm = changeMap; changeMap = function () { en = []; const r = cm.apply(this, arguments); try { if (S && L().length) pone() } catch (e) { console.warn('grupo', e) } return r };
  // un jefe acompañado aguanta 20% más por compañero, desde el primer golpe
  const dm = dmgMob; dmgMob = function (m) { if (m && m.d && m.d.boss && !m.dead && en.length && m.gr !== en.length && m.hp >= m.mhp) { const b = m.d.hp, k = 1 + JEFE * en.length; m.gr = en.length; m.mhp = m.hp = Math.round(b * k) } return dm.apply(this, arguments) };
  return { MAX, va, mete, saca, contrata, oferta, precio, rehace, get en() { return en } };
})();
