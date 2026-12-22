// monturas.js — monturas ganadas jugando: tres en los asaltos (una rienda por cofre de la semana, cuatro riendas = montura) y una en el calendario de entrada.
// Se sube solo al correr fuera de combate y se baja al pelear. Dan velocidad para viajar, no fuerza.
const MONTURA = (() => {
  // mob: criatura de la que sale el cuerpo · h: alto total · y,z: altura de la silla (cadera del jinete) y corrimiento · vel: cuánto más rápido
  const D = {
    grifo: { n: 'Grifo del Consejo', mob: 'serafon', h: 3.5, y: 1.72, z: -.1, c: '#ffd970', asalto: 'trono', d: 'Juró no volver a llevar a un rey. A ti te aceptó.' },
    cangrejo: { n: 'Cangrejo de Proa', mob: 'cangrejo_proa', h: 1.75, y: 1.5, z: -.1, c: '#7fe6e0', asalto: 'catedral', d: 'Avanza de frente sólo si se lo pides con respeto.' },
    lobo: { n: 'Lobo de la Penumbra', mob: 'lobo_penumbra', h: 2.35, y: 1.62, z: -.15, c: '#b48aff', asalto: 'bastion', d: 'Corre entre el último sol y la primera sombra.' },
    zorro: { n: 'Zorro del Viento', mob: 'zorro_viento', h: 2.6, y: 1.55, z: -.1, c: '#9fe0ff', d: 'Llega solo a quien vuelve cada día. Lo da el calendario de entrada.' },
  }, RIENDAS = 4, VEL = 1.35;
  const est = () => S.mont || (S.mont = { own: {}, on: '', r: {} }), tengo = k => !!est().own[k];
  let alza = 0, cad = null, cadP = null, bicho = null, cual = '', carga = 0, sobre = false, corre = 0, sube = 0;
  function baja(suave) { if (!sobre) return; sobre = false; const me = G.me; me.monta = false; if (me.P) me.P.g.position.set(0, 0, 0); if (bicho) bicho.o.visible = false; if (!suave && me.P) fxBurst(me.P.g, D[cual] ? D[cual].c : '#fff', { pos: [0, .4, 0], n: 8, up: 1, sp: 1.6 }) }
  function suelta() { baja(true); if (bicho && bicho.o.parent) bicho.o.parent.remove(bicho.o); bicho = null; cual = ''; carga++ }
  async function trae(k) { const M = D[k], c = ++carga; cual = k; const b = await MOBGLB.make(M.mob); if (c !== carga || !b) return; b.play('idle'); b.update(.05); b.g.updateMatrixWorld(true);
    const bx = new T.Box3().setFromObject(b.g), s = M.h / Math.max(.05, bx.max.y - bx.min.y), o = new T.Group(); b.g.scale.multiplyScalar(s); b.g.position.y = -bx.min.y * s; o.add(b.g); o.visible = false; b.g.traverse(n => { if (n.isMesh) n.frustumCulled = false }); G.me.o.add(o); bicho = { b, o, anda: '' } }
  const prohibe = () => { const m = MAPAS[G.map] || {}; return m.asalto || m.estacion || G.map === 'aguja' };
  function tick(me, dt) {
    const k = S && est().on; if (!k || !tengo(k)) { if (cual) suelta(); return } if (cual !== k) { suelta(); trae(k).catch(() => {}) }
    const t = G.tgt, pelea = me.dead || me.act || me.inCombat > 0 || G.cine || (t && !t.dead && me.attacking && dist(t, me) < 9);
    if (pelea || prohibe()) { corre = 0; return baja() } corre = me.mvNow ? corre + dt : 0;
    if (!sobre && bicho && corre > .7 && !prohibe() && !(t && !t.dead && me.attacking && dist(t, me) < 14)) { sobre = true; me.monta = true; sube = 0; bicho.o.visible = true; if (bicho.o.parent !== me.o) me.o.add(bicho.o); fxBurst(me.P.g, D[k].c, { pos: [0, .3, 0], n: 10, up: 1.1, sp: 2 }) }
    if (!sobre || !bicho) return; const M = D[k], v = me.mv || 0; sube = Math.min(1, sube + dt * 5); const paso = Math.sin(G.t * 11) * .05 * v, a = v > .25 ? 'walk' : 'idle';
    if (bicho.anda !== a) { bicho.anda = a; bicho.b.play(a, { fade: .18, speed: a === 'walk' ? 1.7 : 1 }) } bicho.b.update(dt); bicho.o.position.y = Math.max(0, paso * .6);
    alza = Math.max(0, paso) }
  // la cadera del jinete queda siempre en la silla, sea cual sea la clase
  const vv = new T.Vector3(); function sienta(me) { const M = D[cual], u = 1 - Math.pow(1 - sube, 3), g = me.P.g; if (!cad || !cad.parent || me.P !== cadP) { cad = null; g.traverse(n => { if (!cad && n.isBone && /hips/i.test(n.name)) cad = n }); cadP = me.P } if (!cad) return; cad.getWorldPosition(vv);
    const y = g.position.y + M.y - (vv.y - me.o.position.y); g.position.set(0, y * u + alza, M.z * u) }
  const ct = charTick; charTick = function (e, t, dt) { if (e === G.me && e.P) try { tick(e, dt) } catch (er) { console.warn('montura', er); est().on = '' } const r = ct.apply(this, arguments); if (e === G.me && sobre && e.P) sienta(e); return r };
  const st = stats; stats = function () { const m = st.apply(this, arguments); if (sobre) m.spd *= VEL; return m };
  // una rienda por el cofre de la semana de cada asalto
  function rienda(id) { const k = Object.keys(D).find(k => D[k].asalto === id); if (!k || tengo(k)) return null; const E = est(); E.r[id] = (E.r[id] || 0) + 1; if (E.r[id] >= RIENDAS) { dar(k); return '¡Ganaste la montura ' + D[k].n + '!' } save(); return 'Rienda ' + E.r[id] + ' de ' + RIENDAS + ' de ' + D[k].n }
  function dar(k) { const E = est(); E.own[k] = 1; if (!E.on) E.on = k; log('Montura nueva: ' + D[k].n + '. Se elige en Cumbre · Mascota.', 'ev'); save() }
  const tarjetas = () => `<h3 class="cu-sep">Monturas</h3><p>Te subes solo al correr y te bajas al pelear: viajas ${Math.round((VEL - 1) * 100)}% más rápido.</p><div class="cu-mg">${Object.keys(D).map(k => { const M = D[k], t = tengo(k), r = est().r[M.asalto] || 0; return `<button class="${est().on === k ? 'on' : ''}${t ? '' : ' no'}" data-a="mont" data-v="${k}"><img src="ui/ico/ap/montura_${k}.webp?v=${window.ICV}" alt=""><b>${M.n}</b><small>${t ? est().on === k ? 'Lista para salir' : 'Tocar para usar' : M.asalto ? 'Riendas ' + r + ' de ' + RIENDAS : 'Calendario'}</small></button>` }).join('')}</div>`;
  { const v0 = CUMBRE.V.masc; CUMBRE.V.masc = () => v0().replace(/<\/section>\s*$/, tarjetas() + '</section>') }
  CUMBRE.AC.mont = k => { const M = D[k], E = est(); if (!tengo(k)) return toast(M.asalto ? 'Cada cofre semanal de «' + CUMBRE.ASALTOS.find(a => a.id === M.asalto).n + '» da una rienda.' : 'La da el calendario de entrada.'); E.on = E.on === k ? '' : k; save(); CUMBRE.pintar() };
  return { D, RIENDAS, dar, tengo, rienda, suelta, get sobre() { return sobre }, get bicho() { return bicho } };
})();
