// epico3d.js — que cada habilidad se sienta: círculo de runas que se abre bajo el héroe, columna de luz,
// onda de choque donde pega y el nombre de la habilidad en grande unos instantes. Todo breve y aditivo (no pesa en el celular).
const EPICO = (() => {
  const vivos = [], mov = typeof GFX !== 'undefined' && GFX.movil;
  const lienzo = (n, f) => { const c = document.createElement('canvas'); c.width = c.height = n; f(c.getContext('2d'), n); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t };
  // círculo de runas: dos aros, marcas, estrella de ocho puntas y signos alrededor (todo blanco; el color lo pone el material)
  const RUNAS = lienzo(512, (g, n) => { const c = n / 2; g.translate(c, c); g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.shadowColor = '#fff'; g.shadowBlur = 10;
    for (const [r, w] of [[240, 7], [222, 3], [150, 4], [138, 2]]) { g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.stroke() }
    for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2, l = i % 6 ? 6 : 14; g.lineWidth = i % 6 ? 2 : 3; g.beginPath(); g.moveTo(Math.cos(a) * (222 - l), Math.sin(a) * (222 - l)); g.lineTo(Math.cos(a) * 222, Math.sin(a) * 222); g.stroke() }
    g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 16; i++) { const a = i / 16 * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 62 : 138; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r) } g.stroke();
    for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * Math.PI / 4); g.strokeRect(-98, -98, 196, 196); g.restore() }
    g.font = 'bold 26px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const sig = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊ';
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; g.save(); g.rotate(a); g.translate(0, -186); g.fillText(sig[i], 0, 0); g.restore() } });
  const ONDA = lienzo(256, (g, n) => { const q = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(.62, 'rgba(255,255,255,0)'); q.addColorStop(.82, 'rgba(255,255,255,1)'); q.addColorStop(.9, 'rgba(255,255,255,.5)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, n, n) });
  const COL = lienzo(128, (g, n) => { const q = g.createLinearGradient(0, 0, n, 0); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(.5, 'rgba(255,255,255,1)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, n, n); const v = g.createLinearGradient(0, 0, 0, n); v.addColorStop(0, 'rgba(0,0,0,1)'); v.addColorStop(.7, 'rgba(0,0,0,0)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = v; g.fillRect(0, 0, n, n) });
  const mat = (map, c) => new T.MeshBasicMaterial({ map, color: new T.Color(c), transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false, fog: false });
  const VELO = lienzo(128, (g, n) => { const q = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); q.addColorStop(0, 'rgba(255,255,255,.9)'); q.addColorStop(.7, 'rgba(255,255,255,.6)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, n, n) });
  function suelo(x, z, c, R, dur, gira) { const vm = new T.MeshBasicMaterial({ map: VELO, color: new T.Color('#0a0c24'), transparent: true, opacity: 0, depthWrite: false, toneMapped: false, fog: false }), v = new T.Mesh(new T.PlaneGeometry(1, 1), vm); v.rotation.x = -Math.PI / 2; v.position.set(x, G.W.H(x, z) + .05, z); v.renderOrder = 2; root.add(v);
    vivos.push({ o: v, t: 0, d: dur, f: (k, o) => { o.scale.setScalar(R * 1.05 * (.4 + .6 * Math.min(1, k / .2))); o.material.opacity = (k < .15 ? k / .15 : k > .7 ? (1 - k) / .3 : 1) * .5 } }); const H = G.W.H(x, z) + .06, m = new T.Mesh(new T.PlaneGeometry(1, 1), mat(RUNAS, c)); m.rotation.x = -Math.PI / 2; m.position.set(x, H, z); m.renderOrder = 3; root.add(m);
    vivos.push({ o: m, t: 0, d: dur, f: (k, o) => { const e = 1 - Math.pow(1 - Math.min(1, k / .25), 3); o.scale.setScalar(R * (.35 + .65 * e)); o.rotation.z += gira; o.material.opacity = (k < .2 ? k / .2 : k > .7 ? (1 - k) / .3 : 1) * 1.6 } }) }
  function onda(x, y, z, c, R) { const m = new T.Mesh(new T.PlaneGeometry(1, 1), mat(ONDA, c)); m.rotation.x = -Math.PI / 2; m.position.set(x, G.W.H(x, z) + y, z); m.renderOrder = 3; root.add(m);
    vivos.push({ o: m, t: 0, d: .45, f: (k, o) => { o.scale.setScalar(R * (.2 + k * 1.1)); o.material.opacity = (1 - k) * 1.1 } }) }
  function columna(x, z, c, h) { const m = new T.Mesh(new T.CylinderGeometry(.55, .75, h, 24, 1, true), mat(COL, c)); m.position.set(x, G.W.H(x, z) + h / 2, z); m.renderOrder = 3; root.add(m);
    vivos.push({ o: m, t: 0, d: .55, f: (k, o) => { o.scale.set(1 - k * .55, .4 + Math.min(1, k * 4) * .6, 1 - k * .55); o.material.opacity = (k < .15 ? k / .15 : (1 - k) / .85) * .85 } }) }
  // nombre de la habilidad en grande, arriba al centro, con el color de su elemento
  let cartel = null, cT = 0;
  function nombre(t, c) { if (!cartel) { cartel = document.createElement('div'); cartel.id = 'skNombre'; document.body.appendChild(cartel) }
    cartel.textContent = t; cartel.style.setProperty('--c', c); cartel.classList.remove('va'); void cartel.offsetWidth; cartel.classList.add('va'); clearTimeout(cT); cT = setTimeout(() => cartel.classList.remove('va'), 1300) }
  let ub = 0; function bucle() { const ah = performance.now(), dt = Math.min(.05, ub && ah - ub < 400 ? (ah - ub) / 1000 : 1 / 60); ub = ah; for (let i = vivos.length - 1; i >= 0; i--) { const v = vivos[i]; v.t += dt; const k = Math.min(1, v.t / v.d); v.f(k, v.o); if (k >= 1) { root.remove(v.o); v.o.geometry.dispose(); v.o.material.dispose(); vivos.splice(i, 1) } } if (vivos.length) requestAnimationFrame(bucle); else corre = false }
  let corre = false; const arranca = () => { if (!corre) { corre = true; requestAnimationFrame(bucle) } };
  // envuelve useSkill: si la habilidad salió de verdad (puso su recarga), florece
  const orig = useSkill; useSkill = function (i) { const antes = G.cds[i]; const r = orig.apply(this, arguments); try { if (G.cds[i] !== antes && G.sks[i]) lanza(G.sks[i]) } catch (e) { } return r };
  function lanza(k) { const me = G.me, t = k.s.t, c = ELEM_C[k.r.e] && k.r.e !== 'neutro' ? ELEM_C[k.r.e] : (me.P && me.P.wcol) || '#ffd77a', fuerte = (k.r.cd || 0) >= 8 || t === 'area' || t === 'zona';
    suelo(me.x, me.z, c, fuerte ? 4.2 : 2.8, fuerte ? .95 : .7, fuerte ? .03 : .045);
    if (fuerte || t === 'buff' || t === 'aura' || t === 'cura') columna(me.x, me.z, c, fuerte ? 5 : 3.6);
    const tg = G.tgt && !G.tgt.dead ? G.tgt : null, golpea = ['golpe', 'remate', 'carga', 'proj', 'control', 'debuff', 'zona', 'area'].includes(t);
    if (golpea) setTimeout(() => { const p = t === 'area' ? me : tg; if (p) { onda(p.x, .12, p.z, c, t === 'area' || t === 'zona' ? 8 : 4.5); if (!mov) onda(p.x, .14, p.z, '#ffffff', t === 'area' ? 5 : 2.6) } }, t === 'proj' ? 420 : 260);
    nombre(k.s.n, c); arranca() }
  return { suelo, onda, columna, nombre };
})();
