// esquiva.js — esquivar a mano: un salto corto que no recibe daño. Si evitas la habilidad de un jefe es una esquiva perfecta
// (+10 % de maná y tu próximo golpe es crítico). El Auto no esquiva: jugar a mano rinde más.
const ESQUIVA = (() => {
  const CD = 4, INMUNE = .34, DIST = 3.5; let listoT = 0, premio = 0, avisada = 0;
  const falta = () => Math.max(0, listoT - G.t);
  function salta() {
    const me = G.me; if (!G.started || !me || me.dead || G.cine || G.traveling || falta() > 0) return false;
    const K = G.keys; let kx = (K.d ? 1 : 0) - (K.a ? 1 : 0), kz = (K.s ? 1 : 0) - (K.w ? 1 : 0), x, z; if (G.joy) { kx = G.joy.x; kz = G.joy.y }
    const l = Math.hypot(kx, kz);
    if (l > .15) { const c = Math.cos(G.yaw), s = Math.sin(G.yaw); x = (kx * c + kz * s) / l; z = (-kx * s + kz * c) / l; me.face = Math.atan2(x, z) }
    else { x = -Math.sin(me.face); z = -Math.cos(me.face) }   // sin dirección: salta hacia atrás, mirando al enemigo
    me.act = null; me.queued = null; me.pend = null; me.dest = null; me.elem = 'neutro';
    play(me, SKPOSE.mov(me.P.style), '#bcd8ff', null); me.act.ava = { x: x * DIST, z: z * DIST, t0: .03, t1: .31 };
    me.inv = G.t + INMUNE; listoT = G.t + CD; avisada = 0; pinta(); return true;
  }
  const hm = hurtMe; hurtMe = function (d, from) {
    const me = G.me; if (!(me.inv > G.t) || me.kind === 'aliado') return hm.apply(this, arguments);
    if (avisada) return; avisada = 1; const perf = from && from.d && from.d.boss && PELIGRO.cae === from; if (perf) JEFES.quiebre(from, 15);
    floatTxt(me.x, 2.1, me.z, perf ? '¡Esquiva perfecta!' : 'Esquiva', perf ? 'heal' : 'miss');
    if (perf) { const m = stats(); me.sp = Math.min(m.sp, me.sp + m.sp * .1); premio = G.t + 6; heroFxEvent('heal', me.P, '#ffe08a'); if (typeof SONIDO !== 'undefined') SONIDO.toca('exito') }
  };
  const dm = dmgMob; dmgMob = function (m, pct, crit) { if (premio > G.t && m && !m.dead) { premio = 0; crit = 1 } return dm.call(this, m, pct, crit) };
  // botón: entre la sexta habilidad y la poción; en la barra de abajo queda junto a la poción
  const hb = hotbar; hotbar = function () { const r = hb.apply(this, arguments), a = $i('act'), p = $i('potB'); if (!a || !p) return r;
    const b = document.createElement('button'), s = 48, an = 139.5 * Math.PI / 180; b.id = 'esq'; b.className = 'sk'; b.title = 'Esquivar (Mayús)'; b.setAttribute('aria-label', 'Esquivar');
    b.style.cssText = `left:${(204 + 150 * Math.cos(an) - s / 2).toFixed(1)}px;top:${(194 - 150 * Math.sin(an) - s / 2).toFixed(1)}px`;
    b.innerHTML = `<div class="face"><img src="ui/ico/sk/paso_ligero.webp?v=${window.ICV}" alt=""><i class="cd"></i><b class="cdt"></b></div>`;
    b.onclick = e => { e.stopPropagation(); salta() }; a.insertBefore(b, p); pinta(); return r };
  let ult = ''; function pinta() { const b = $i('esq'); if (!b) return; const f = falta(), k = f > 0 ? Math.ceil(f) + '|' + Math.round(f / CD * 50) : ''; if (k === ult && b._p) return; ult = k; b._p = 1; b.classList.toggle('cool', f > 0);
    b.querySelector('.cd').style.setProperty('--cd', (f / CD * 100).toFixed(0) + '%'); b.querySelector('.cdt').textContent = f > 0 ? Math.ceil(f) : '' }
  const uh = updHud; updHud = function () { const r = uh.apply(this, arguments); if (G.me) pinta(); return r };
  addEventListener('keydown', e => { if (e.key === 'Shift' && !e.repeat && G.started && e.target.tagName !== 'INPUT') salta() });
  return { salta, falta };
})();
