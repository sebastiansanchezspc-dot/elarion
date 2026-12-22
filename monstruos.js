// monstruos.js — carga los monstruos hechos en Blender (modelos/monstruos/<id>.glb, blender/build_monstruos.py)
// y les da animación fluida: cada uno trae idle, walk, attack, skill, hit y die, y se mezclan con fundidos cortos.
const MOB_VER = 26;  // súbelo al reconstruir monstruos en Blender para que el navegador no use la copia vieja
const MOBGLB = (() => {
  const T = THREE;
  const ids = ['brotin', 'dorado', 'grillon', 'lanudo', 'abejon', 'lunar',
    'seton', 'lobo', 'alfa', 'raiz', 'aranya',
    'murci', 'esque', 'espectro', 'necro', 'varkh',
    'escaram', 'escorpion', 'serpiente', 'golem', 'zahrek',
    'cristal', 'murcuarzo', 'tejedora', 'lyra',
    'marea', 'medusa', 'triton', 'cangrejo', 'thalass',
    'sapo', 'seton_lodo', 'abejon_cienaga', 'necro_ahogado', 'sapo_madre',
    'lobo_hielo', 'yeti', 'espectro_nieve', 'golem_hielo', 'yeti_rey', 'esque_hielo', 'lyra_hielo',
    'salamandra', 'diablillo', 'murci_fuego', 'golem_magma', 'dragon'];
  // Variantes regionales: el mismo modelo de Blender con otro pelaje/piel (dos tonos: oscuro y claro) y otro brillo.
  const VAR = {
    lobo_hielo: { b: 'lobo', d: '#2e4a78', l: '#f4f9ff', glow: '#8fe0ff' }, seton_lodo: { b: 'seton', d: '#241e14', l: '#a89462', glow: '#c8ff6a' },
    abejon_cienaga: { b: 'abejon', d: '#141c0c', l: '#c8d850' }, necro_ahogado: { b: 'necro', d: '#0e1c24', l: '#86a8a4', glow: '#5affd0' },
    espectro_nieve: { b: 'espectro', d: '#4a6a9a', l: '#f4faff', glow: '#bfeaff' }, golem_hielo: { b: 'golem', d: '#34557e', l: '#e6f4ff', glow: '#7fd8ff' },
    golem_magma: { b: 'golem', d: '#100a0a', l: '#5e3a30', glow: '#ff5a1a' }, esque_hielo: { b: 'esque', d: '#26385a', l: '#e2f2ff', glow: '#7fd8ff' },
    murci_fuego: { b: 'murci', d: '#1a0806', l: '#d0461c', glow: '#ff8a2a' }, lyra_hielo: { b: 'lyra', d: '#2a4a7a', l: '#f6fbff', glow: '#9fe7ff' },
  };
  const lin = h => new T.Color(h).convertSRGBToLinear();
  function duo(g, v) {
    const D = lin(v.d), Lc = lin(v.l), G = v.glow ? lin(v.glow) : null, c = new T.Color();
    const lum = (r, gg, b) => .2126 * r + .7152 * gg + .0722 * b;
    const map = (r, gg, b) => { const l = Math.min(1, Math.pow(lum(r, gg, b), .55) * 1.25); return c.copy(D).lerp(Lc, l) };
    const done = new Set();
    g.scene.traverse(n => {
      if (!n.isMesh) return; const mats = Array.isArray(n.material) ? n.material : [n.material], m0 = mats[0];
      // ¿el color vive en la pintura de vértices (material blanco) o en el material? se tiñe donde está
      const enVert = m0 && m0.vertexColors && lum(m0.color.r, m0.color.g, m0.color.b) > .55;
      let ca = n.geometry.attributes.color;
      if (ca && !done.has(ca)) { done.add(ca);
        // los colores del GLB pueden venir como enteros normalizados (0..255 / 0..65535): se pasan a flotantes
        const k = ca.normalized ? 1 / ({ 1: 255, 2: 65535, 4: 4294967295 }[ca.array.BYTES_PER_ELEMENT] || 1) : 1, src = ca, sz = src.itemSize;
        const out = new Float32Array(src.count * sz);
        for (let i = 0; i < src.count; i++) { const r = src.getX(i) * k, gg = src.getY(i) * k, b = src.getZ(i) * k;
          if (enVert) map(r, gg, b); else c.setScalar(lum(r, gg, b));
          out[i * sz] = c.r; out[i * sz + 1] = c.g; out[i * sz + 2] = c.b; if (sz === 4) out[i * 4 + 3] = src.getW(i) * k }
        ca = new T.BufferAttribute(out, sz); n.geometry.setAttribute('color', ca); done.add(ca) }
      for (const m of mats) {
        if (!m || done.has(m)) continue; done.add(m);
        if (m.emissive && m.emissive.getHex() && G) { m.emissive.copy(G); m.color.copy(G) }
        else if (!(m.vertexColors && ca && enVert)) { map(m.color.r, m.color.g, m.color.b); m.color.copy(c) }
      }
    });
  }
  // acabado estilizado: borde de luz (rim) que separa al monstruo del fondo, relleno suave para que las sombras no se ensucien
  // y un leve degradado de arriba (más claro) a abajo. Es lo que da el look limpio de los juegos actuales.
  function estiloMob(m) {
    const prev = m.onBeforeCompile, pk = m.customProgramCacheKey;
    m.onBeforeCompile = (sh, r) => { prev && prev.call(m, sh, r);
      sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
{ float mL = dot(diffuseColor.rgb, vec3(.2126, .7152, .0722)); diffuseColor.rgb = max(mix(vec3(mL), diffuseColor.rgb, 1.16), 0.); }`).replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
{ vec3 mV = normalize(vViewPosition); float mR = pow(clamp(1. - dot(normal, mV), 0., 1.), 2.6);
  float mU = dot(normal, normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz)) * .5 + .5;
  reflectedLight.indirectDiffuse += diffuseColor.rgb * (.07 + .08 * mU) + diffuseColor.rgb * vec3(.05, .06, .09) * (1. - mU);
  reflectedLight.directDiffuse *= .9 + .2 * mU;
  reflectedLight.indirectSpecular += mix(vec3(.75, .85, 1.), vec3(1., .92, .78), mU) * mR * (.22 + .15 * mU); }`) };
    m.customProgramCacheKey = () => (pk ? pk.call(m) : '') + '|estmob';
  }
  // mismo acabado que los personajes: sombra dibujada de dos tonos y contorno fino (los de pelaje no llevan contorno, sus mechones ya lo hacen)
  const PELO = ['lobo', 'alfa', 'yeti', 'yeti_rey', 'lanudo'];
  function dibujado(m) { const t = new T.MeshToonMaterial({ name: m.name, color: m.color, map: m.map, vertexColors: m.vertexColors, gradientMap: gmap, side: m.side, skinning: m.skinning, morphTargets: m.morphTargets }); t.userData.prep = 1;
    if (m.emissive) { t.emissive = m.emissive; t.emissiveIntensity = m.emissiveIntensity }
    t.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
{ float l = dot(diffuseColor.rgb, vec3(.3, .59, .11)); diffuseColor.rgb = mix(vec3(l), diffuseColor.rgb, .94); diffuseColor.rgb *= mix(1., .56, smoothstep(.12, .75, l)); }`) }; t.customProgramCacheKey = () => 'mobdib'; return t }
  function contorno(n, uHL) { const m = new T.MeshBasicMaterial({ color: 0x1d1418, side: T.BackSide, skinning: !!n.isSkinnedMesh }); m.userData.prep = 1;
    m.onBeforeCompile = s => { s.uniforms.uHL = { value: uHL }; s.vertexShader = 'uniform float uHL;\n' + s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed=position+normalize(normal)*uHL;') };
    let x; if (n.isSkinnedMesh) { x = new T.SkinnedMesh(n.geometry, m); x.bind(n.skeleton, n.bindMatrix) } else x = new T.Mesh(n.geometry, m); x.position.copy(n.position); x.quaternion.copy(n.quaternion); x.scale.copy(n.scale); x.frustumCulled = false; x.castShadow = false; x.userData.contorno = 1; return x }
  const cache = {}, loader = new T.GLTFLoader();
  function load(k) {
    const v = VAR[k];
    if (!cache[k]) cache[k] = new Promise((res, rej) => loader.load('modelos/monstruos/' + (v ? v.b : k) + '.glb?v=' + MOB_VER, g => {
      let tris = 0; if (v) duo(g, v);
      g.scene.traverse(n => {
        if (!n.isMesh) return;
        n.frustumCulled = false; tris += (n.geometry.index ? n.geometry.index.count : n.geometry.attributes.position.count) / 3;
        n.castShadow = true;
        for (const m of Array.isArray(n.material) ? n.material : [n.material]) {
          if (!m || m.userData.prep) continue; m.userData.prep = 1;
          if (m.transparent) m.depthWrite = false;
          if (API.env) { m.envMap = API.env; m.envMapIntensity = m.metalness > .5 ? 1.6 : .7 }
          if (m.emissive && m.emissive.getHex()) m.emissiveIntensity = Math.min(m.emissiveIntensity, 2.5);
          else if (typeof DETALLE === 'function' && !m.transparent) {  // piel, escamas, hueso y roca con relieve fino: nada de plástico
            if (m.metalness < .5) m.roughness = Math.max(m.roughness, .62);
            DETALLE(m, { bump: m.metalness > .5 ? .03 : .045, freq: m.metalness > .5 ? 12 : 5, rough: .25, col: .04, rim: '#000000' });
          }
          m.needsUpdate = true;
        }
      });
      const base = v ? v.b : k, bb = new T.Box3().setFromObject(g.scene), hL = .0085 * Math.max(.1, bb.max.y - bb.min.y) / ((typeof MH !== 'undefined' && MH[k]) || 1.2), sale = [];
      g.scene.traverse(n => { if (!n.isMesh) return; const dib = m => { if (!m || m.transparent || m.metalness > .6 || (m.emissive && m.emissive.getHex() && m.emissiveIntensity > 1.2)) return m; return m.userData.dib || (m.userData.dib = dibujado(m)) };
        n.material = Array.isArray(n.material) ? n.material.map(dib) : dib(n.material); const m0 = Array.isArray(n.material) ? n.material[0] : n.material; if (!PELO.includes(base) && !m0.transparent) sale.push(n) });
      if (typeof BESTIAS === 'undefined' || !BESTIAS.D[k]) for (const n of sale) { const e = n.matrixWorld.getMaxScaleOnAxis() || 1; n.parent.add(contorno(n, hL / e)) }
      if (typeof BESTIAS !== 'undefined') BESTIAS.viste(g.scene, k);
      g.tris = Math.round(tris); res(g);
    }, null, rej));
    return cache[k];
  }
  async function make(k) {
    const g = await load(k), s = T.SkeletonUtils.clone(g.scene), mixer = new T.AnimationMixer(s), acts = {};
    for (const c of g.animations) acts[c.name] = mixer.clipAction(c);
    let cur = null, curName = '';
    function play(name, o = {}) {
      const a = acts[name]; if (!a) return 0;
      const once = !!o.once, fade = o.fade == null ? .2 : o.fade;
      const ts = o.dur ? a.getClip().duration / o.dur : (o.speed || 1);
      if (cur === a && !once) { a.timeScale = ts; return a.getClip().duration / ts }
      a.reset(); a.enabled = true; a.setLoop(once ? T.LoopOnce : T.LoopRepeat, Infinity); a.clampWhenFinished = once;
      a.timeScale = ts; a.setEffectiveWeight(1);
      if (cur && cur !== a) a.crossFadeFrom(cur, fade, false);
      a.play(); cur = a; curName = name; return a.getClip().duration / ts;
    }
    return { g: s, mixer, play, update: dt => { mixer.update(dt); if (typeof BESTIAS !== 'undefined') BESTIAS.parpadea(performance.now() / 1000) }, clips: Object.keys(acts), tris: g.tris, has: n => !!acts[n], get cur() { return curName } };
  }
  const API = { ids, load, make, has: k => ids.includes(k), env: null, VAR };
  return API;
})();
