// marismas.js — primera región después del 50: Marismas de Ónix (50–58) y su mazmorra, las Catacumbas del Rey Ahogado.
// Monstruos propios (pieles de ónix con vetas de jade, perlas negras y coral), materiales nuevos, jefe de campo y jefe de mazmorra.
// Se entra desde las Tierras de Ceniza (portal al este).
(() => {
  // ---------- materiales ----------
  Object.assign(MATS, {
    onix_bruto: { n: 'Ónix en Bruto', c: '#2e2a44' },
    perla_negra: { n: 'Perla Negra', c: '#4a4468' },
    vena_jade: { n: 'Vena de Jade', c: '#2affc8' },
    lagrima_rey: { n: 'Lágrima del Rey Ahogado', c: '#4affd8' },
    corona_ahogada: { n: 'Corona Ahogada', c: '#e8c060' },
  });
  // ---------- monstruos ----------
  const M = {
    sapo_onix: { n: 'Sapo de Ónix', tier: 'basico', hab: 'marisma', lv: 50, xp: 1300, g: [30, 52], sp: 70, r: 15, agg: 160, drops: [['onix_bruto', .4], ['perla_negra', .12]], eq: .05, x: ['agua', 'bestia', 'm'] },
    turbero: { n: 'Setón de Turba', tier: 'medio', hab: 'marisma', lv: 51, xp: 1450, g: [32, 56], sp: 60, r: 15, agg: 160, drops: [['vena_jade', .3], ['onix_bruto', .3]], eq: .05, x: ['tierra', 'planta', 'm'] },
    fatuo: { n: 'Fuego Fatuo', tier: 'medio', hab: 'marisma', lv: 53, xp: 1550, g: [34, 58], sp: 80, r: 16, agg: 190, fly: 1, undead: 1, drops: [['vena_jade', .35], ['ectoplasma', .3]], eq: .05, x: ['fantasma', 'nomuerto', 'm'] },
    guardia_ahogado: { n: 'Guardia del Rey Ahogado', tier: 'elite', hab: 'marisma', lv: 54, xp: 1800, g: [40, 66], sp: 75, r: 16, agg: 210, undead: 1, drops: [['perla_negra', .3], ['onix_bruto', .3], ['lagrima_rey', .04]], eq: .07, x: ['agua', 'nomuerto', 'm'] },
    golem_onix: { n: 'Gólem de Ónix', tier: 'elite', hab: 'marisma', lv: 56, xp: 1950, g: [44, 72], sp: 45, r: 20, agg: 150, drops: [['onix_bruto', .6], ['vena_jade', .35], ['lagrima_rey', .05]], eq: .07, x: ['tierra', 'amorfo', 'g'] },
    matriarca_onix: { n: 'Matriarca de Ónix', tier: 'campo', hab: 'marisma', lv: 57, xp: 62000, g: [4200, 5600], sp: 45, r: 36, agg: 260, boss: 1, respawn: 180, drops: [['perla_negra', 1, 4], ['vena_jade', 1, 3], ['lagrima_rey', 1]], eq: 1, neq: 3, x: ['agua', 'bestia', 'g'] },
    rey_ahogado: { n: 'Morvain, el Rey Ahogado', tier: 'mazmorra', hab: 'catacumbas', lv: 58, xp: 70000, g: [5000, 6500], sp: 70, r: 44, agg: 320, boss: 2, undead: 1, respawn: 300, drops: [['corona_ahogada', 1], ['lagrima_rey', 1, 3], ['perla_negra', 1, 5]], eq: 1, neq: 4, x: ['agua', 'nomuerto', 'g'] },
  };
  const VARB = { sapo_onix: [1, 1], turbero: [1.15, .9], fatuo: [.8, 1.1], guardia_ahogado: [1.05, 1.1], golem_onix: [1.5, 1.15], matriarca_onix: [1, 1], rey_ahogado: [1, 1] };
  for (const k in M) { const d = M[k], r = BAL.R[d.tier], m = BAL.mob(d.lv, d.tier, VARB[k]); d.hp = m.hp; d.atk = m.atk; d.xp = Math.round(d.xp * r.xp); d.g = d.g.map(x => Math.round(x * r.z)); d.bal = 1; MOBS[k] = d }
  // modelo base de cada uno y su piel (oscuro, claro y brillo)
  Object.assign(MOBGLB.VAR, {
    sapo_onix: { b: 'sapo', d: '#0e0c16', l: '#6a6490', glow: '#4affd8' }, turbero: { b: 'seton', d: '#1a1410', l: '#7a6a50', glow: '#4affd8' },
    fatuo: { b: 'espectro', d: '#0c1a22', l: '#6ad8c0', glow: '#4affd8' }, guardia_ahogado: { b: 'esque', d: '#0e1a1e', l: '#8aa8a0', glow: '#4affd8' },
    golem_onix: { b: 'golem', d: '#0e0c16', l: '#5a5480', glow: '#6affe0' }, matriarca_onix: { b: 'sapo_madre', d: '#0c0a14', l: '#5a5488', glow: '#4affd8' },
    rey_ahogado: { b: 'varkh', d: '#0a161a', l: '#7ab0a8', glow: '#4affd8' },
  });
  for (const k in M) if (!MOBGLB.ids.includes(k)) MOBGLB.ids.push(k);
  Object.assign(MH, { sapo_onix: 1.2, turbero: 1.5, fatuo: 2.2, guardia_ahogado: 2.0, golem_onix: 3.4, matriarca_onix: 3.9, rey_ahogado: 4.4 });
  for (const k in M) { MOBX[k] = M[k].x; delete M[k].x; const v = MOBGLB.VAR[k]; if (MATK[v.b]) MATK[k] = Object.assign({}, MATK[v.b], { c: v.glow || v.l }) }
  // cartas: se juntan para la colección del 120
  Object.assign(CARDS, {
    sapo_onix: { slot: 'cuerpo', d: '+4 VIT y 5% menos daño de agua.' }, turbero: { slot: 'acc', d: '+3% de vida robada contra plantas.' },
    fatuo: { slot: 'acc', d: '+6% de esquiva contra fantasmas.' }, guardia_ahogado: { slot: 'cuerpo', d: '+8% DEF y -12% de daño de no-muertos.' },
    golem_onix: { slot: 'cuerpo', d: '+12% DEF, -3% velocidad de movimiento.' }, matriarca_onix: { slot: 'acc', d: 'Golpes con 6% de probabilidad de ralentizar.' },
    rey_ahogado: { slot: 'arma', d: '+10% de daño contra no-muertos y 3% de robo de vida.' },
  });

  // ---------- mapas ----------
  MAPAS.marisma = { n: 'Marismas de Ónix', tipo: 'campo', w: 240, h: 240, seed: 89, amp: .6, lv: '50–58',
    cielo: ['#56628a', '#b4c4b8'], niebla: ['#7a8e86', 26, 135], sol: .86,
    suelo: ['#3a5650', '#566e56'], sueloTipo: 'pasto', camino: '#7a7058',
    caminos: [[[-120, 0], [-50, 8], [0, -6], [10, -60], [0, -120]], [[0, -6], [60, 30], [84, 76]]],
    claro: { x: 84, z: 76, r: 22 }, lago: { x: -40, z: 60, r: 22, c: '#2f6468' }, orilla: '#2a2a26',
    portales: [{ x: -116, z: 0, a: 'ceniza', tx: 108, tz: 60, n: 'Tierras de Ceniza' }, { x: 0, z: -116, a: 'catacumbas', tx: 0, tz: 64, n: 'Catacumbas del Rey Ahogado' }],
    mobs: [['sapo_onix', 16], ['turbero', 12], ['fatuo', 10], ['guardia_ahogado', 8], ['golem_onix', 5], ['matriarca_onix', 1, { x: 84, z: 76 }]],
    deco: { roble_cien: 110, arbol_onix: 60, arbusto_osc: 180, junco: 1100, hongo_cien: 260, tronco: 50, roca_ceniza: 70, pasto_osc: 900 },
    spawn: [-108, 0] };
  MAPAS.catacumbas = { n: 'Catacumbas del Rey Ahogado', tipo: 'mazmorra', estilo: 'cripta', w: 90, h: 150, seed: 97, amp: 0, lv: '54–58',
    cielo: ['#08161a', '#12282c'], niebla: ['#0c1e22', 14, 80], sol: .55, luz: '#4affd8', piedra: '#4a5a5c', alfombra: '#0e3236', runa: '#4affd8',
    suelo: ['#1e2a2c', '#28383a'], camino: '#34484a',
    caminos: [[[0, 75], [0, -75]]],
    portales: [{ x: 0, z: 70, a: 'marisma', tx: 0, tz: -108, n: 'Marismas de Ónix' }],
    mobs: [['guardia_ahogado', 14], ['fatuo', 10], ['golem_onix', 5], ['rey_ahogado', 1, { x: 0, z: -58 }]],
    deco: { pilar: 28, vela: 34, hueso: 60, sarcofago: 12, lapida: 16 },
    spawn: [0, 62] };
  // adornos propios: cristales de ónix con vena de jade, rocas negras y juncos azulados
  Object.assign(DECO, {
    cristal_onix: ['gruta', ['cristal1', 'cristal2', 'cristal3'], .5, [.7, 1.8], '#2e2458', 0, 1],
    arbusto_onix: ['natura', ['arbusto1'], 0, [.5, 1], '#36584c', 0, 1],
    roca_onix: ['natura', ['roca1', 'roca2', 'roca3'], .6, [.35, 1.1], '#4a4658', 0, 1],
    hongo_onix: ['natura', ['hongo'], 0, [.8, 2.2], '#3aa890', 0, 0],
    arbol_onix: ['natura', ['pino_oscuro'], .4, [.6, 1.05], '#a2b4aa', 1, 1],
    junco_onix: ['natura', ['pasto_oscuro'], 0, [1.4, 2.6], '#5a7a6a', 0, 0],
  });
  MAPAS.marisma.deco = { roble_cien: 55, arbol_onix: 80, arbusto_onix: 170, junco_onix: 900, junco: 300, hongo_onix: 160, hongo_cien: 50, tronco: 50, roca_onix: 80, cristal_onix: 45, pasto_osc: 900 };
  // pozas: charcos de agua negra donde asoma el pasto por los bordes, con luciérnagas de jade encima
  MAPAS.marisma.pozas = 26; MAPAS.marisma.tintes = { roca: '#4c5254' };
  // la Ciénaga Brumosa también es agua y barro: pozas verdosas, piedras con verdín y totoras
  Object.assign(MAPAS.pantano, { pozas: 34, pozaC: ['#26361a', '#7f9a5c', '#d8ff8a', '#b8e85a'], tintes: { roca: '#8d9676', ruina: '#8a9478' } });
  MAPAS.bosque.tintes = { roca: '#aeb5a2', ruina: '#a2a890' };
  // agua quieta y negra: borde que se funde con el suelo, reflejo frío del cielo y ondas lentas
  const POZA_T = { value: 0 };
  const poza = (r, C, sd) => { const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: true,
    uniforms: Object.assign({ uT: POZA_T, uR: { value: r }, uS: { value: sd }, uA: { value: new T.Color(C[0]).convertSRGBToLinear() }, uB: { value: new T.Color(C[1]).convertSRGBToLinear() } }, T.UniformsLib.fog),
    vertexShader: 'varying vec2 vP; varying vec3 vW;\n#include <fog_pars_vertex>\nvoid main(){ vP = position.xy; vW = (modelMatrix * vec4(position, 1.)).xyz; vec4 mvPosition = viewMatrix * vec4(vW, 1.); gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
    fragmentShader: `uniform float uT, uR, uS; uniform vec3 uA, uB; varying vec2 vP; varying vec3 vW;
#include <fog_pars_fragment>
float ph(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float pn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(ph(i), ph(i + vec2(1, 0)), f.x), mix(ph(i + vec2(0, 1)), ph(i + vec2(1, 1)), f.x), f.y); }
void main(){ float a = atan(vP.y, vP.x), d = length(vP) / (uR * (.88 + .08 * sin(3. * a + uS) + .045 * sin(5. * a + uS * 2.3))); if (d > 1.) discard;
  vec2 q = vW.xz; float n1 = pn(q * 1.6 + vec2(uT * .22, -uT * .16)), n2 = pn(q * 3.1 - vec2(uT * .3, uT * .2)), h = n1 * .6 + n2 * .4;
  vec3 V = normalize(cameraPosition - vW), N = normalize(vec3((n1 - .5) * .5, 1., (n2 - .5) * .5)); float F = pow(1. - max(dot(V, N), 0.), 2.2);
  vec3 c = mix(uA * (1.35 - .55 * smoothstep(1., .35, d)), uB, clamp(F * .85 + (h - .5) * .3, 0., 1.));
  c += uB * smoothstep(.66, .72, h) * .32;                                    /* destellos del cielo en la cresta de cada onda */
  c = mix(c, uB * 1.25, smoothstep(.055, .0, abs(d - .955 + (n1 - .5) * .04)) * .55);     /* filo claro donde el agua toca el barro */
  gl_FragColor = vec4(c, smoothstep(1., .965, d) * .95);
#include <fog_fragment>
}` });
    m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -2; m.userData.done = 1; return m };
  const base = buildMap;
  buildMap = function (id) {
    const mp = MAPAS[id]; if (!mp.pozas) return base(id);
    // primero se eligen los sitios, así el pasto y el camino los dejan libres (si no, el pasto crece encima del agua)
    let sd = mp.seed * 977; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const lejos = (x, z) => distCaminos(mp, x, z) > 6 && lagoD(mp, x, z) > mp.lago.r + 6 && Math.hypot(x - mp.claro.x, z - mp.claro.z) > mp.claro.r + 4 && mp.portales.every(p => Math.hypot(x - p.x, z - p.z) > 10) && Math.hypot(x - mp.spawn[0], z - mp.spawn[1]) > 10;
    const sitios = [];
    for (let i = 0; i < 400 && sitios.length < mp.pozas; i++) {
      const x = (R() - .5) * (mp.w - 30), z = (R() - .5) * (mp.h - 30), r = 2.2 + R() * 3.8;
      if (!lejos(x, z) || sitios.some(q => Math.hypot(x - q.x, z - q.z) < q.r + r + 4)) continue; sitios.push({ x, z, r });
    }
    // barriales: manchas de barro pisado sin agua, para que entre poza y poza no haya pasto parejo
    const secos = []; for (let i = 0; i < 500 && secos.length < (mp.secos ?? mp.pozas * 1.3); i++) { const x = (R() - .5) * (mp.w - 24), z = (R() - .5) * (mp.h - 24), r = 1.3 + R() * 2.4; if (!lejos(x, z) || sitios.some(q => Math.hypot(x - q.x, z - q.z) < q.r + r + 1) || secos.some(q => Math.hypot(x - q.x, z - q.z) < 7)) continue; secos.push({ x, z, r }) }
    mp.huecos = sitios.concat(secos); mp.planas = sitios; const W = base(id); let n = 0;
    // totoras alrededor de cada poza (tallo con hoja y espiga café) + orilla de barro mojado: la marisma no es un prado
    { const tallo = new T.CylinderGeometry(.03, .045, 1, 5); tallo.translate(0, .5, 0); const espiga = new T.CylinderGeometry(.075, .07, .3, 7); espiga.translate(0, 1.02, 0);
      const hoja = new T.PlaneGeometry(.16, 1.1, 1, 3); hoja.translate(0, .55, 0); { const hp = hoja.attributes.position; for (let k = 0; k < hp.count; k++) { const y = hp.getY(k); hp.setX(k, hp.getX(k) * (1 - y / 1.2)); hp.setZ(k, y * y * .18) } hoja.computeVertexNormals() }
      const mT = new T.MeshStandardMaterial({ color: '#2e4a22', roughness: .9 }), mE = new T.MeshStandardMaterial({ color: '#3e2416', roughness: .8 }), mH = new T.MeshStandardMaterial({ color: '#36562a', roughness: .9, side: T.DoubleSide });
      const N = sitios.length * 18, iT = new T.InstancedMesh(tallo, mT, N), iE = new T.InstancedMesh(espiga, mE, N), iH = new T.InstancedMesh(hoja, mH, N * 2); let c = 0, ch = 0; const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), P = new T.Vector3(), Sc = new T.Vector3();
      const ORI = new T.MeshBasicMaterial({ map: canvasTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 30, 64, 64, 63); gr.addColorStop(0, 'rgba(34,40,30,.75)'); gr.addColorStop(.7, 'rgba(40,46,34,.4)'); gr.addColorStop(1, 'rgba(40,46,34,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128) }), transparent: true, depthWrite: false, fog: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }); ORI.userData.done = 1;
      for (const q of sitios) { const og = new T.PlaneGeometry(q.r * 2.9, q.r * 2.9, 14, 14), op = og.attributes.position; for (let k = 0; k < op.count; k++) { const wx = q.x + op.getX(k), wz = q.z - op.getY(k); op.setXYZ(k, wx, W.H(wx, wz) + .03, wz) } og.computeBoundingSphere(); const om = new T.Mesh(og, ORI); om.renderOrder = 1; W.g.add(om);
        for (let k = 0; k < 18; k++) { const a = R() * 6.283, d = q.r * (.85 + R() * .35), x = q.x + Math.cos(a) * d, z = q.z + Math.sin(a) * d, h = .9 + R() * .9; P.set(x, W.H(x, z) - .05, z);
          E.set((R() - .5) * .25, R() * 6.283, (R() - .5) * .25); Q.setFromEuler(E); Sc.set(1, h, 1); M.compose(P, Q, Sc); if (R() < .7) { iT.setMatrixAt(c, M); iE.setMatrixAt(c, M); c++ }
          for (let j = 0; j < 2; j++) { E.set((R() - .5) * .3, R() * 6.283, 0); Q.setFromEuler(E); Sc.set(1, h * (.7 + R() * .4), 1); M.compose(P, Q, Sc); iH.setMatrixAt(ch++, M) } } }
      iT.count = iE.count = c; iH.count = ch; for (const im of [iT, iE, iH]) { im.castShadow = true; im.instanceMatrix.needsUpdate = true; W.g.add(im) } }
    for (const { x, z, r } of sitios) {
      // la poza se pega al terreno (malla que copia su altura): nunca queda flotando ni cortada por una loma
      let y = W.H(x, z), y1 = y; for (let a = 0; a < 10; a++) { const h = W.H(x + Math.cos(a * .63) * r * .8, z + Math.sin(a * .63) * r * .8); y = Math.min(y, h); y1 = Math.max(y1, h) } if (y1 - y > 1.2) continue;
      const gq = new T.PlaneGeometry(r * 2, r * 2, 20, 20), pq = gq.attributes.position; for (let k = 0; k < pq.count; k++) pq.setZ(k, W.H(x + pq.getX(k), z - pq.getY(k)) + .06 - y); pq.needsUpdate = true;
      const PC = mp.pozaC || ['#1c3436', '#8ab0b4', '#7affe0', '#4affd8'], m = poza(r, PC, x + z); const w = new T.Mesh(gq, m); w.rotation.x = -Math.PI / 2; w.position.set(x, y, z); w.renderOrder = 1; W.g.add(w);
      if (n % 3 === 0) { const f = grp(W.g, [x, y + .3, z]); emitter(f, { n: 6, color: PC[2], size: .09, area: r, h: 1.6, sp: .25, sway: .5 }); glow(W.g, new T.Color(PC[3]).convertSRGBToLinear(), r * 1.3, [x, y + .4, z], .14) }
      n++;
    }
    // hojas de nenúfar con su muesca y alguna flor: una sola malla instanciada para todo el mapa
    { const ho = new T.CircleGeometry(.34, 14, .25, 5.8).rotateX(-Math.PI / 2), fl = new T.ConeGeometry(.13, .15, 7, 1, true); fl.rotateX(Math.PI); fl.translate(0, .09, 0); const mh = new T.MeshStandardMaterial({ color: '#ffffff', roughness: .6, side: T.DoubleSide }), mf = new T.MeshStandardMaterial({ color: '#e8b8d0', roughness: .7, side: T.DoubleSide });
      const N = sitios.length * 7, ih = new T.InstancedMesh(ho, mh, N), jf = new T.InstancedMesh(fl, mf, N), M = new T.Matrix4(), Q = new T.Quaternion(), P = new T.Vector3(), Sc = new T.Vector3(), Y = new T.Vector3(0, 1, 0), cc = new T.Color(); let a = 0, b = 0;
      for (const q of sitios) { const gr = R() * 6.283, n2 = 3 + (R() * 4 | 0); for (let i = 0; i < n2; i++) { const an = gr + (R() - .5) * 1.7, d = q.r * (.35 + R() * .32), x = q.x + Math.cos(an) * d, z = q.z + Math.sin(an) * d, s = .7 + R() * .9; P.set(x, W.H(x, z) + .1, z); Q.setFromAxisAngle(Y, R() * 6.283); M.compose(P, Q, Sc.set(s, 1, s)); ih.setMatrixAt(a, M); ih.setColorAt(a++, cc.set(R() < .5 ? '#5c8a3a' : '#46743a').convertSRGBToLinear()); if (R() < .28) { M.compose(P, Q, Sc.setScalar(1 + R() * .5)); jf.setMatrixAt(b++, M) } } }
      ih.count = a; jf.count = b; ih.receiveShadow = true; ih.instanceMatrix.needsUpdate = jf.instanceMatrix.needsUpdate = true; ih.frustumCulled = jf.frustumCulled = false; W.g.add(ih, jf) }
    ticks.push(t => POZA_T.value = t);
    return W;
  };
  // portal nuevo en las Tierras de Ceniza, al final del camino del este
  if (MAPAS.ceniza && !MAPAS.ceniza.portales.some(p => p.a === 'marisma')) MAPAS.ceniza.portales.push({ x: 116, z: 60, a: 'marisma', tx: -108, tz: 0, n: 'Marismas de Ónix' });
})();
