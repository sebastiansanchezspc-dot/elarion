/* Progresión visual: novato -> segunda clase -> clase oculta.
   Al cambiar de clase se regalan tres objetos de apariencia (tocado, capa y aura) que no dan atributos, no se venden y se pueden
   poner o quitar en el vestidor. Las auras usan una sola malla animada por capa para que cuesten casi nada. */
const REGALOS = {
  paladin: [['Diadema Alada', 'Oro bendito con alas de plumas blancas.'], ['Capa del Juramento', 'Seda marfil con el sol de los paladines.'], ['Luz del Alba', '#ffd25e', 'Rayos dorados y plumas blancas que caen a tu alrededor.']],
  berserker: [['Cuernos de Guerra', 'Hierro negro y dos cuernos de toro salvaje.'], ['Manto del Carnicero', 'Piel de bestia y una capa roja hecha jirones.'], ['Furia Carmesí', '#ff3b22', 'Llamas rojas y brasas que suben desde tus pies.']],
  runico: [['Corona de los Antiguos', 'Puntas de acero y una gema rúnica siempre encendida.'], ['Capa del Sello Eterno', 'El sello brilla con las runas de la primera era.'], ['Círculo de Runas', '#3ff0dc', 'Seis piedras rúnicas giran en torno a ti sobre un fuego turquesa.']],
  elemental: [['Sombrero del Archimago', 'Punta doblada, cinta de oro y un rubí de fuego.'], ['Capa Ígnea', 'Roja y dorada, con la llama de los elementalistas.'], ['Tres Elementos', '#ff8a3d', 'Fuego, hielo y rayo orbitan a tu alrededor.']],
  brujo: [['Cuernos del Pacto', 'Cuernos retorcidos y una gema que late.'], ['Capa del Abismo', 'Cuello alto y bordes rasgados por las sombras.'], ['Llama Maldita', '#9a4dff', 'Fuego violeta y almas que te rondan.']],
  crono: [['Corona de las Horas', 'Doce agujas de oro, una por cada hora.'], ['Reloj del Destino', 'Un reloj inmenso con engranajes que nunca se detienen.'], ['Tiempo Suspendido', '#42d8ff', 'Un reloj de luz gira bajo tus pies y la arena flota.']],
  franco: [['Sombrero del Halcón', 'Ala ancha y tres plumas de halcón.'], ['Capa y Carcaj del Viento', 'Azul noche, con el carcaj lleno a la espalda.'], ['Ojo del Halcón', '#b9e86a', 'Corrientes de viento, hojas y una mira a tus pies.']],
  sombra: [['Máscara sin Nombre', 'Oculta tu rostro. Solo quedan los ojos.'], ['Bufanda Carmesí', 'Dos puntas largas que vuelan detrás de ti.'], ['Humo de Medianoche', '#b3202c', 'Sombras negras y rojas que se mueven contigo.']],
  bestias: [['Astas del Bosque', 'Puntas de luz que crecieron la noche del pacto.'], ['Manto de la Manada', 'Piel blanca y la huella que brilla.'], ['Lobo Espiritual', '#6cf07c', 'Un lobo de luz camina a tu lado entre hojas y viento verde.']],
  sumo: [['Tiara Sagrada', 'Tres anillos de oro y el sol sobre la frente.'], ['Capa Pontificia', 'Carmesí con bordes de oro.'], ['Gracia Divina', '#ffe08a', 'Columnas de luz y destellos que suben al cielo.']],
  monje: [['Sombrero del Peregrino', 'Paja trenzada tras mil caminos.'], ['Gran Rosario', 'Dieciocho cuentas y una de oro.'], ['Loto Interior', '#ffa23d', 'Un loto de luz se abre a tus pies y el Ki te rodea.']],
  oraculo: [['Diadema del Destino', 'Plata pura con la primera estrella.'], ['Manto de la Noche', 'Un cielo entero, con su luna creciente.'], ['Constelación Viva', '#a9b8ff', 'Siete estrellas unidas por luz giran en torno a ti.']],
  campeon: [['Cinta del Invicto', 'Roja, como la de quien nunca se rinde.'], ['Cinturón y Capa de Campeón', 'Oro macizo y la garra del tigre.'], ['Ki Dorado', '#ffc23a', 'Tu Ki arde en llamas de oro.']],
  danzante: [['Pluma del Céfiro', 'Diadema de oro y plumas color de mar.'], ['Cinta Celestial', 'Flota sola, sin que sople el viento.'], ['Paso del Viento', '#4fe0cc', 'Remolinos de aire y pétalos danzan contigo.']],
  dragon: [['Cuernos del Dragón', 'La marca de quien despertó al dragón celeste.'], ['Estelas Celestes', 'Dos bandas de luz azul.'], ['Dragón Celeste', '#58c8ff', 'El dragón de Ki se enrosca a tu alrededor entre llamas azules.']],
};
for (const k in REGALOS) { const [c, e, a] = REGALOS[k], id = 'c_' + k, n = ADV[k].n, p = 'Regalo por convertirte en ' + n + '. ';
  TRAJES.cabeza.items[id] = { n: c[0], src: 'clase', d: p + c[1] }; TRAJES.espalda.items[id] = { n: e[0], src: 'clase', d: p + e[1] }; AURAS[id] = { n: a[0], src: 'clase', c: a[1], d: p + a[2] } }
TRAJE_SRC.clase = 'Clase';

// qué regalos se muestran en el vestidor: los tuyos y, si aún eres novato, los de tus dos ramas como meta. Los ocultos son sorpresa.
function veRegalo(k) { const c = deClase(k); if (!c || G.prueba) return true; if (S.own['aura:' + k] || S.own['cabeza:' + k]) return true; return !ADV[S.cls] && ADV[c].base === S.cls && !ADV[c].hidden }
function otorgaClase(c) { const k = 'c_' + c; S.own = S.own || {}; S.o = Object.assign(DEF_O(), S.o); for (const s of ['cabeza', 'espalda', 'aura']) { S.own[s + ':' + k] = 1; const f = s === 'aura' ? 'aura' : 't_' + s; if (!S.o[f] || S.o[f] === 'none' || deClase(S.o[f])) S.o[f] = k } S.regalo = c }
// los demás aventureros y personajes también lucen lo de su clase si no llevan otra cosa
function conRegalo(cls, o, aura) { if (!REGALOS[cls]) return o; const k = 'c_' + cls, no = v => !v || v === 'none'; o = Object.assign({}, o); if (no(o.traje)) { if (no(o.t_cabeza)) o.t_cabeza = k; if (no(o.t_espalda)) o.t_espalda = k } if (aura && no(o.aura)) o.aura = k; return o }

// ---------- auras ----------
const _AM = {};
// Llamas y rayos son UN plano que siempre mira a la cámara, detrás del personaje: bordes suaves y el cuerpo siempre limpio.
// El viento sí es una cinta que da la vuelta completa.
const AURA_GL = {
  v: `uniform float modo;uniform vec2 tam;varying vec2 vU;varying vec3 vN;varying vec3 vV;
void main(){vU=uv;vec4 p;
 if(modo<1.5){vec4 o=modelMatrix*vec4(0.,0.,0.,1.);float s=length(modelMatrix[0].xyz),sy=length(modelMatrix[1].xyz);vec2 c=normalize(cameraPosition.xz-o.xz);o.xyz+=vec3(c.y,0.,-c.x)*(uv.x-.5)*tam.x*s+vec3(0.,uv.y*tam.y*sy,0.)-vec3(c.x,0.,c.y)*(.02+.22*uv.y)*s;p=viewMatrix*o;}
 else p=modelViewMatrix*vec4(position,1.);
 vN=normalMatrix*normal;vV=-p.xyz;gl_Position=projectionMatrix*p;}`,
  f: `uniform vec3 a;uniform vec3 b;uniform float t;uniform float op;uniform float modo;varying vec2 vU;varying vec3 vN;varying vec3 vV;
float H(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1.,0.)),f.x),mix(H(i+vec2(0.,1.)),H(i+vec2(1.,1.)),f.x),f.y);}
void main(){float v=vU.y,x=(vU.x-.5)*2.,k=0.,m=0.;
 if(modo<.5){float n=N(vec2(x*3.2,v*2.6-t*1.5))*.6+N(vec2(x*7.5,v*5.-t*2.5))*.4;float xx=x+(n-.5)*.55*v;float an=mix(.86,.12,pow(v,1.35));float d=abs(xx)/an;
  float e=1.-smoothstep(.18,1.,d);k=e*smoothstep(v*1.02-.28,v*1.02+.22,n+.12)*smoothstep(0.,.2,v-.22*x*x)*(1.-smoothstep(.72,1.,v));m=smoothstep(.25,1.,n*e*1.7);
  // llama dibujada: tres tonos de borde duro y línea clara en el contorno
  float n2=N(vec2(x*8.+7.,v*1.9-t*1.7))*.68+N(vec2(x*17.+3.,v*3.6-t*2.9))*.32,z=k*mix(1.,.15+1.9*n2,smoothstep(0.,.45,v+abs(x)*.5)),w=.025;float c1=smoothstep(.16-w,.16+w,z),c2=smoothstep(.36-w,.36+w,z),c3=smoothstep(.6-w,.6+w,z);float li=c1*(1.-smoothstep(.2-w,.2+w,z));k=c1*.5+c2*.22+c3*.18+li*.12;m=clamp(c2*.3+c3*.5+li*.3,0.,1.);}
 else if(modo<1.5){float y=x/(.55+.45*v);float r=N(vec2(y*7.,t*.35))*.6+N(vec2(y*17.+3.,t*.55))*.4;k=smoothstep(.34,.8,r)*pow(1.-v,1.25)*(1.-smoothstep(.45,1.,abs(y)))*smoothstep(0.,.12,v-.14*y*y);m=smoothstep(.45,.9,r);}
 else{float u=vU.x,s=fract(u*2.+v*1.15-t*.6),q=fract(u*3.+v*.8-t*.42+.4);k=(pow(s,7.)*1.1*smoothstep(1.,.96,s)+pow(q,11.)*.8*smoothstep(1.,.96,q))*sin(3.1416*v);m=s;float f=1.-abs(dot(normalize(vN),normalize(vV)));k*=mix(.45,1.,smoothstep(.1,.75,f));}
 gl_FragColor=vec4(mix(a,b,clamp(m,0.,1.)),clamp(k*op,0.,1.));}` };
const _PL = new T.PlaneGeometry(1, 1);
function velo(g, modo, c1, c2, o = {}) { const h = (o.h || 1.2) * (modo < 2 ? 1.3 : 1), w = o.w || (o.r1 || .56) * 3, k = [modo, c1, c2, o.op, o.add, h, w].join(); const m = _AM[k] || (_AM[k] = Object.assign(new T.ShaderMaterial({ uniforms: { a: { value: lin(c1) }, b: { value: lin(c2) }, t: { value: 0 }, op: { value: o.op || .85 }, modo: { value: modo }, tam: { value: new T.Vector2(w, h) } }, vertexShader: AURA_GL.v, fragmentShader: AURA_GL.f, transparent: true, depthWrite: false, side: T.DoubleSide, blending: o.add ? T.AdditiveBlending : T.NormalBlending }), { userData: { done: 1 } }));
  const x = new T.Mesh(modo < 2 ? _PL : new T.CylinderGeometry(o.r1 || .56, o.r || .46, h, 48, 1, true), m); if (modo > 1) x.position.y = h / 2 + .02; else x.position.y = .02; x.frustumCulled = false; x.renderOrder = modo < 2 ? -1 : 3; g.add(x); ticks.push(t => m.uniforms.t.value = t % 1000); return x }
const LLAMA = 0, RAYO = 1, VIENTO = 2;
function aro(g, c, s, op, v, map) { const r = runePlane(s, c, op); r.material = r.material.clone(); r.material.userData = { done: 1 }; r.material.color = lin(c); r.material.blending = T.NormalBlending; if (map) r.material.map = map; r.position.y = .012 + Math.random() * .004; (g.userData.suelo || g).add(r); ticks.push(t => r.rotation.z = t * v); return r }
function disco(g, c, s, op) { const m = new T.Mesh(new T.PlaneGeometry(s, s), new T.MeshBasicMaterial({ map: GLOW, color: lin(c), transparent: true, opacity: op, depthWrite: false })); m.material.userData.done = 1; m.rotation.x = -Math.PI / 2; m.position.y = .01; (g.userData.suelo || g).add(m); ticks.push(t => m.material.opacity = op * (.8 + .2 * Math.sin(t * 2.2))) }
// partículas con forma (plumas, hojas, pétalos, chispas): una sola llamada de dibujo
function flotan(g, geo, c, n, o = {}) { const m = new T.InstancedMesh(geo, luz(c, 1), n); m.frustumCulled = false; g.add(m); const M = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = new T.Vector3(), s = new T.Vector3(), r = o.r || .5, h = o.h || 1.3, v = o.v || .12, w = o.w || .5;
  ticks.push(t => { for (let i = 0; i < n; i++) { const a = i * 2.39996 + t * w, y = ((t * v + i / n) % 1 + 1) % 1, R_ = r * (.75 + .35 * Math.sin(i * 5.1)); p.set(Math.sin(a) * R_, .05 + y * h, Math.cos(a) * R_); e.set(o.fijo ? 0 : Math.sin(t * 1.3 + i) * .9, a, o.fijo ? 0 : t * .8 + i); s.setScalar(Math.sin(y * Math.PI) * (.7 + .5 * ((i * .618) % 1))); m.setMatrixAt(i, M.compose(p, q.setFromEuler(e), s)) } m.instanceMatrix.needsUpdate = true }); return m }
let TX_RELOJ = null, TX_MIRA = null;
const txReloj = () => TX_RELOJ || (TX_RELOJ = canvasTex(512, 512, g => { g.translate(256, 256); g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = 7; for (const r of [240, 172]) { g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke() } g.font = '700 44px Georgia'; g.textAlign = 'center'; g.textBaseline = 'middle'; ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((n, i) => { g.save(); g.rotate(i / 12 * TAUC); g.fillText(n, 0, -206); g.restore() }); for (let i = 0; i < 60; i++) { g.save(); g.rotate(i / 60 * TAUC); g.fillRect(-2, -170, 4, i % 5 ? 12 : 26); g.restore() } }));
const txMira = () => TX_MIRA || (TX_MIRA = canvasTex(512, 512, g => { g.translate(256, 256); g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = 7; for (const r of [236, 150]) { g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke() } for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * Math.PI / 2); g.beginPath(); g.moveTo(-20, -248); g.lineTo(20, -248); g.lineTo(0, -120); g.fill(); g.restore() } g.lineWidth = 12; for (let i = 0; i < 8; i++) { g.beginPath(); g.arc(0, 0, 196, i * TAUC / 8 + .12, (i + 1) * TAUC / 8 - .12); g.stroke() } }));
const PLUMA = () => pluma(.13, .032, .003), HOJA = () => pluma(.075, .034, .002), PETALO = () => pluma(.055, .036, .002), CHISPA = () => gema(.016);
const AURA_CLASE = {
  paladin(g) { velo(g, RAYO, '#ffb92e', '#fff0b0', { h: 1.5 }); aro(g, '#ffd25e', 1.25, .8, .3); disco(g, '#ffc94a', 1.7, .5); flotan(g, PLUMA(), '#ffffff', 9, { r: .52, v: -.07, w: .25 }) },
  berserker(g) { velo(g, LLAMA, '#e01408', '#ffb03a', { h: 1.15 }); disco(g, '#ff2a12', 1.8, .7); aro(g, '#ff4a2a', 1.15, .55, -.5); flotan(g, CHISPA(), '#ff9a3a', 16, { r: .5, h: 1.5, v: .3, w: .7 }) },
  elemental(g) { velo(g, LLAMA, '#ff5a12', '#ffd86a', { h: .55, op: .8 }); aro(g, '#ff8a3d', 1.25, .75, .4); disco(g, '#ff7a2f', 1.6, .45); flotan(g, CHISPA(), '#ffd27a', 12, { r: .5, v: .2 }) },
  brujo(g) { velo(g, LLAMA, '#4a12a8', '#c58aff', { h: 1.25 }); aro(g, '#9a4dff', 1.3, .75, -.35); disco(g, '#7a2cff', 1.8, .6);
    const A = [0, 1, 2].map(() => { const o = grp(g); glow(o, '#b57bff', .34, [0, 0, 0], .95); glow(o, '#ffffff', .12, [0, 0, 0], .9); return o }); ticks.push(t => A.forEach((o, i) => { const a = t * 1.3 + i * 2.094; o.position.set(Math.sin(a) * .5, .75 + Math.sin(t * 2 + i * 2) * .3, Math.cos(a) * .5) })) },
  franco(g) { velo(g, VIENTO, '#7fbf3a', '#eaffc0', { h: 1.25, op: 1 }); aro(g, '#b9e86a', 1.2, .8, .25, txMira()); disco(g, '#a8e060', 1.5, .35); flotan(g, HOJA(), '#8fd04a', 11, { r: .55, v: .1, w: .9 }) },
  sombra(g) { velo(g, LLAMA, '#c01020', '#1a0a14', { h: 1.25, op: .9 }); disco(g, '#c01c2a', 1.6, .55); aro(g, '#ff3a48', 1.15, .5, -.6); flotan(g, PLUMA(), '#14101a', 8, { r: .55, v: .09, w: -.5 }) },
  sumo(g) { velo(g, RAYO, '#ffcf52', '#ffffff', { h: 1.8, op: 1 }); aro(g, '#ffe08a', 1.35, .8, .25); aro(g, '#fff3c8', .85, .7, -.5); disco(g, '#ffd870', 1.8, .5); flotan(g, estrella4(.035, .004), '#fff3c0', 12, { r: .5, h: 1.7, v: .16 }) },
  monje(g) { disco(g, '#ffa23d', 1.7, .55); const L = grp(g.userData.suelo || g, [0, .015, 0]); for (const [n, l, w, c, a, y] of [[10, .62, .13, '#ff8a2a', 0, 0], [10, .44, .11, '#ffc36a', .314, .02]]) { const tl = taller(); for (let i = 0; i < n; i++) { const b = i / n * TAUC + a; tl.p(pluma(l, w, .002), luz(c, 1), [Math.sin(b) * .12, y, Math.cos(b) * .12], [Math.PI / 2 - .1, 0, -b + Math.PI * 0], 1, false) } const x = tl.a(L); ticks.push(t => { x.rotation.y = t * (y ? -.25 : .25); x.scale.setScalar(1 + Math.sin(t * 1.6) * .05) }) }
    const K = grp(g); for (let i = 0; i < 6; i++) { const b = i / 6 * TAUC; glow(K, '#ffc04a', .17, [Math.sin(b) * .48, .78, Math.cos(b) * .48], 1) } ticks.push(t => { K.rotation.y = t * .9; K.position.y = Math.sin(t * 1.5) * .05 }); velo(g, RAYO, '#ff9a2e', '#ffe9b0', { h: .9, op: .8 }) },
  campeon(g) { velo(g, LLAMA, '#ff9a08', '#fff2a0', { h: 1.55, op: .9 }); disco(g, '#ffb52a', 2, .7); aro(g, '#ffd34a', 1.2, .5, .6); flotan(g, CHISPA(), '#fff0a0', 18, { r: .5, h: 1.6, v: .38, w: .3 }) },
  danzante(g) { velo(g, VIENTO, '#1fc0ac', '#e6fffa', { h: 1.35, op: 1 }); velo(g, VIENTO, '#7fe8da', '#ffffff', { h: .5, r: .66, r1: .5, op: .9 }); aro(g, '#4fe0cc', 1.15, .6, .7); disco(g, '#4fe0cc', 1.5, .35); flotan(g, PETALO(), '#ffb3d0', 14, { r: .55, v: .11, w: 1.1 }) },
  // ocultas: dos capas de aura y un segundo círculo, además de su criatura o reliquia
  runico(g) { velo(g, LLAMA, '#0a9a90', '#b8fff4', { h: 1.7, r: .54, r1: .7 }); velo(g, RAYO, '#2fe0cf', '#ffffff', { h: 2, r: .6, r1: .74, op: .7 }); aro(g, '#8ffcf0', 1.75, .6, -.18); disco(g, '#3ff0dc', 2.4, .7) },
  crono(g) { velo(g, RAYO, '#2ab8f0', '#f0fdff', { h: 2, r: .58, r1: .72, op: 1 }); aro(g, '#7fe6ff', 1.85, .85, -.12, txReloj()); disco(g, '#42d8ff', 2.4, .6); flotan(g, CHISPA(), '#ffe29a', 18, { r: .58, h: 1.7, v: .1, w: -.5 }) },
  bestias(g) { velo(g, VIENTO, '#2fc84a', '#eaffea', { h: 1.7, r: .58, r1: .7, op: 1 }); velo(g, LLAMA, '#1fa03c', '#c8ffd0', { h: .8, r: .56, r1: .66, op: .75 }); aro(g, '#9dffa6', 1.75, .55, -.15); disco(g, '#6cf07c', 2.4, .6) },
  oraculo(g) { velo(g, RAYO, '#6a78f0', '#ffffff', { h: 2.1, r: .58, r1: .76, op: 1 }); aro(g, '#c7d2ff', 1.85, .6, .14); disco(g, '#8fa2ff', 2.5, .7); flotan(g, estrella4(.04, .004), '#eef2ff', 16, { r: .62, h: 1.8, v: .08, w: .2 }) },
  dragon(g) { velo(g, LLAMA, '#0a66e8', '#b8f0ff', { h: 1.8, r: .54, r1: .7 }); aro(g, '#8fdcff', 1.75, .6, -.3); disco(g, '#3aa8ff', 2.4, .75); flotan(g, CHISPA(), '#c8f4ff', 18, { r: .6, h: 1.7, v: .34 }) },
};
const _auY = new T.Vector3(0, 1, 0), _auN = new T.Vector3(), _auQ = new T.Quaternion();
function auraClase(k, P, g) { const G_ = grp(g), U = G_.userData.suelo = grp(G_, [0, .03, 0]); G_.userData.aura = 1; if (AURA_CLASE[k]) AURA_CLASE[k](G_); const pone = new Set(); G_.traverse(n => pone.add(n)); if (PIEZAS[k] && PIEZAS[k].aur) PIEZAS[k].aur(P, G_);
  for (const n of [...G_.children]) if (n.isMesh && n.geometry.type === 'PlaneGeometry' && Math.abs(n.rotation.x + Math.PI / 2) < .01) U.add(n);
  // la luz no da sombra (el dragón, el lobo y las piedras sí)
  G_.traverse(n => { if (n.isMesh && (pone.has(n) || n.material.transparent)) Object.defineProperty(n, 'castShadow', { get: () => false, set() { } }) });
  // los círculos se acuestan sobre la pendiente del terreno
  let x0 = 1e9, z0 = 0, a0 = 0; ticks.push(() => { if (typeof G === 'undefined' || !G.W || !G.W.H || !U.parent) return; let p = G_; while (p.parent) p = p.parent; if (p !== scene) return; const e = g.parent || g, x = e.position.x, z = e.position.z, a = e.rotation.y; if (Math.abs(x - x0) + Math.abs(z - z0) + Math.abs(a - a0) < .01) return; x0 = x; z0 = z; a0 = a; const H = G.W.H, d = .9;
    _auN.set(H(x - d, z) - H(x + d, z), 2 * d, H(x, z - d) - H(x, z + d)).normalize(); _auN.applyQuaternion(G_.getWorldQuaternion(_auQ).invert()); U.quaternion.setFromUnitVectors(_auY, _auN) }) }

// ---------- ceremonia ----------
const LEMA = { paladin: 'Tu escudo es la fe de todos', berserker: 'La sangre llama a la batalla', runico: 'Las runas antiguas despiertan', elemental: 'El fuego, el hielo y el rayo te obedecen', brujo: 'El pacto está sellado', crono: 'El tiempo se detiene ante ti', franco: 'Nada escapa a tu mirada', sombra: 'Nadie te verá llegar', bestias: 'La manada ha elegido a su señor', sumo: 'La luz habla por tu voz', monje: 'El camino está dentro de ti', oraculo: 'Las estrellas conocen tu nombre', campeon: 'El mundo entero gritará tu nombre', danzante: 'El viento baila contigo', dragon: 'El dragón celeste ha despertado' };
const ASCENSO = (() => {
  let H = null, cur = null; const esp = ms => new Promise(r => setTimeout(r, ms));
  const css = document.createElement('style'); css.textContent = `
body.asc #me,body.asc #tgt,body.asc #mapbox,body.asc #menu,body.asc #quest,body.asc #act,body.asc #xpbar,body.asc #chat,body.asc #joy,body.asc #dlg,body.asc #win,body.asc #ov,body.asc #toast,body.asc #maparea{visibility:hidden!important}
#asc{position:fixed;inset:0;z-index:90;display:flex;align-items:center;justify-content:flex-end;padding:0 max(5vw,env(safe-area-inset-right)) 0 0;color:#fff;font-family:var(--f-ui);opacity:0;transition:opacity .5s;background:linear-gradient(90deg,rgba(8,6,16,.1) 0,rgba(8,6,16,.12) 42%,rgba(10,7,20,.82) 70%,rgba(10,7,20,.92))}
#asc.on{opacity:1}#asc .fl{position:absolute;inset:0;background:radial-gradient(circle at 30% 55%,#fff,var(--c) 45%,transparent 75%);opacity:0;pointer-events:none}
#asc.boom .fl{animation:ascfl 1.3s ease-out}@keyframes ascfl{0%{opacity:0}18%{opacity:1}100%{opacity:0}}
#asc .tx{position:relative;width:min(430px,46vw);opacity:0;transform:translateX(26px);transition:opacity .6s,transform .7s cubic-bezier(.2,.8,.2,1)}#asc.ver .tx{opacity:1;transform:none}
#asc .k{font:700 12px/1 var(--f-num);color:#f0d08a}
#asc h2{margin:6px 0 2px;font:800 clamp(27px,4.6vw,50px)/1.02 var(--f-tit);background:linear-gradient(#fff8dc,#ffd977 55%,#c88a2c);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 2px 0 rgba(30,14,4,.8)) drop-shadow(0 0 18px color-mix(in srgb,var(--c) 55%,transparent))}
#asc .l{margin:0 0 12px;font-size:14px;color:#e9e2f2}#asc .g{display:flex;flex-direction:column;gap:7px}
#asc .r{display:flex;align-items:center;gap:11px;padding:7px 12px 7px 8px;border-radius:10px;border:1px solid rgba(240,200,120,.45);background:linear-gradient(90deg,color-mix(in srgb,var(--c) 22%,rgba(22,16,32,.92)),rgba(22,16,32,.88));opacity:0;transform:translateY(12px);transition:.45s}
#asc.ver .r{opacity:1;transform:none}#asc.ver .r:nth-child(1){transition-delay:.45s}#asc.ver .r:nth-child(2){transition-delay:.65s}#asc.ver .r:nth-child(3){transition-delay:.85s}
#asc .r .i3{position:relative;flex:0 0 42px;width:42px;height:42px}#asc .r small{display:block;font:700 10px/1.2 var(--f-num);color:#f0d08a}#asc .r b{font:700 16px/1.2 var(--f-num)}#asc .r p{margin:1px 0 0;font-size:12px;line-height:1.25;color:#cfc6dd}
#asc .n{margin:9px 0 0;font-size:11.5px;color:#b9afc9}#asc button{margin-top:11px;min-height:44px;padding:0 34px;border-radius:10px;border:1px solid #ffe7a8;background:linear-gradient(#ffe08a,#d99a2e);color:#2a1604;font:800 16px/1 var(--f-num);cursor:pointer}
#asc.oculta{background:linear-gradient(90deg,rgba(4,2,8,.35) 0,rgba(4,2,8,.1) 35%,rgba(6,3,12,.86) 68%,rgba(6,3,12,.95))}#asc.oculta h2{font-size:clamp(34px,6vw,68px);background:linear-gradient(#fff,var(--c) 85%);-webkit-background-clip:text;background-clip:text}#asc.oculta .k{color:var(--c);filter:brightness(1.5)}#asc.gol .fl{animation:ascgol .4s ease-out}@keyframes ascgol{0%{opacity:.75}100%{opacity:0}}
@media(max-height:430px){#asc .l{margin-bottom:7px;font-size:12.5px}#asc .g{gap:5px}#asc .r{padding:4px 10px 4px 6px}#asc .r .i3{flex-basis:32px;width:32px;height:32px}#asc .r p{font-size:11px}#asc .r b{font-size:14px}#asc .n{display:none}#asc button{margin-top:8px}}
@media(prefers-reduced-motion:reduce){#asc.boom .fl,#asc.gol .fl{animation:none}}`; document.head.appendChild(css);
  function camara(me, dt) { const c = cur; if (!c) return; c.t += dt; const k = Math.min(1, dt * 2.6); c.d += (c.D - c.d) * k; c.h += (c.H - c.h) * k; const a = c.a + Math.sin(c.t * .35) * .1, y = me.o.position.y, lado = innerWidth > innerHeight ? .3 : 0, cx = Math.cos(a), cz = -Math.sin(a);
    cam.position.set(me.x + Math.sin(a) * c.d, y + c.h, me.z + Math.cos(a) * c.d); cam.lookAt(me.x + cx * c.d * lado, y + 1.42, me.z + cz * c.d * lado) }
  // busca un lado despejado (sin fuente, casas ni árboles entre la cámara y el personaje) y lo gira hacia ahí
  const RC = new T.Raycaster(), SP = new T.Sphere();
  function ladoLibre(me, D) { const y = me.o.position.y, o = new T.Vector3(), d = new T.Vector3(), Ls = []; G.W.g.traverse(n => { if (!n.isMesh || !n.visible || n === G.W.ground) return; if (n.isInstancedMesh) { if (n.userData.items && n.userData.items.some(p => Math.hypot(p.x - me.x, p.z - me.z) < D + 5)) Ls.push(n); return } if (!n.geometry.boundingSphere) n.geometry.computeBoundingSphere(); SP.copy(n.geometry.boundingSphere).applyMatrix4(n.matrixWorld); if (Math.hypot(SP.center.x - me.x, SP.center.z - me.z) - SP.radius < D + 1.5) Ls.push(n) }); RC.camera = cam; let best = me.face, bv = -1;
    for (let i = 0; i < 12; i++) { const a = me.face + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI / 6; let v = 9; for (const [q, h, s] of [[0, .35, 0], [-.38, .5, .03], [.38, .5, .03], [0, 1.5, .12], [-.25, 1.6, .16], [.25, 1.6, .16]]) { o.set(me.x, y + h, me.z); d.set(Math.sin(a + q), s, Math.cos(a + q)).normalize(); RC.set(o, d); RC.near = .7; RC.far = D + 1.5; for (const L of Ls) { let c = null; try { c = RC.intersectObject(L, false)[0] } catch (e) { } if (c) v = Math.min(v, c.distance) } } if (v > bv + .01) { bv = v; best = a } if (v === 9) break }
    return best }
  function cierra() { if (!H) return; const h = H; H = null; h.classList.remove('on'); setTimeout(() => h.remove(), 500); document.body.classList.remove('asc'); G.cine = false; cur = null; G.portWait = 20; updHud(true); save() }
  function ceremonia(k) { const a = ADV[k], R_ = REGALOS[k]; otorgaClase(k); save();
    return escena({ c: R_[2][1], k: a.hidden ? 'Clase oculta despertada' : 'Cambio de clase', h2: a.n, l: LEMA[k], D: a.hidden ? 6.4 : 5.4, nota: 'Ya los llevas puestos. Puedes cambiarlos en Equipo · Apariencia.', filas: [['Tocado', 'yelmo', R_[0][0], R_[0][1], `ui/ico/ap/cabeza_c_${k}.webp`], ['Espalda', 'capa', R_[1][0], R_[1][1], `ui/ico/ap/espalda_c_${k}.webp`], ['Aura', 'halo', R_[2][0], R_[2][2]]] }) }
  // escena de premio: o = { c color, k rótulo, h2 título, l lema, filas [[tipo, icono, nombre, texto]], nota, D distancia, golpes de martillo antes de la luz }
  async function escena(o) { const me = G.me, c = o.c, D = o.D || 5.6; if (H) cierra();
    me.dest = null; me.attacking = false; G.tgt = null; G.goal = null; if (G.auto) toggleAuto(false); if (G.qauto) setQAuto(false);
    const lado = ladoLibre(me, D); me.face = lado; cur = { t: 0, a: lado, d: D + 3, h: 3.6, D, H: 1.9 }; G.cine = true; document.body.classList.add('asc');
    const h = H = document.createElement('div'); h.id = 'asc'; h.style.setProperty('--c', c); h.setAttribute('role', 'dialog'); h.setAttribute('aria-label', o.k); if (o.golpes) h.className = 'oculta';
    h.innerHTML = `<div class="fl"></div><div class="tx"><div class="k">${esc(o.k)}</div><h2>${esc(o.h2)}</h2><p class="l">${esc(o.l)}.</p><div class="g">${o.filas.map(r => `<div class="r" data-d="${esc(r[3])}"><span>${FORJA.ico(r[1], c, true)}${r[4] ? `<img class="dg" src="${r[4]}?v=${window.ICV}" alt="" onload="this.parentNode.classList.add('ok')" onerror="this.remove()">` : ''}</span><small>${esc(r[0])}</small><b>${esc(r[2])}</b></div>`).join('')}</div><p class="dt">${esc(o.filas[0] ? o.filas[0][3] : '')}</p><p class="n">${esc(o.nota)}</p><button>¡Adelante!</button></div>`;
    document.body.appendChild(h); h.querySelector('button').onclick = cierra; { const R = [...h.querySelectorAll('.r')], ve = r => { R.forEach(x => x.classList.toggle('sel', x === r)); h.querySelector('.dt').textContent = r.dataset.d }; R.forEach(r => r.onclick = () => ve(r)); if (R[0]) ve(R[0]) } await esp(30); h.classList.add('on');
    for (let i = 0; i < (o.golpes || 0); i++) { await esp(430); if (H !== h) return dressMe(); h.classList.remove('gol'); void h.offsetWidth; h.classList.add('gol'); if (me.P) { fxRing(me.P.g, c, { r: 1.2 + i * .8, d: .5, w: .25 }); fxBurst(me.P.g, i % 2 ? '#ffffff' : c, { pos: [0, .9, .3], n: 14 + i * 8, sp: 3 + i, size: .04 }) } }
    const luzG = new T.Group(); luzG.position.copy(me.o.position); luzG.scale.setScalar(1.75); const keep = ticks; ticks = []; velo(luzG, RAYO, c, '#ffffff', { h: 4.5, r: .5, r1: .95, op: .5 }); velo(luzG, LLAMA, c, '#ffffff', { h: 2.2, r: .6, r1: .8 }); aro(luzG, c, 2.6, 1, .8); const tk = ticks; ticks = keep;
    fx(root, luzG, 3.2, (u, o) => { const t = performance.now() / 1000; tk.forEach(f => f(t)); const s = Math.sin(Math.min(1, u) * Math.PI); o.scale.set(1.75 * (.5 + .5 * s), 1.75 * s + .001, 1.75 * (.5 + .5 * s)) });
    me.P && heroFxEvent('roar', me.P, c); await esp(1250); if (H !== h) return dressMe(); h.classList.add('boom'); await esp(200); await dressMe(); me.P && heroFxEvent('roar', me.P, c); await esp(650); h.classList.add('ver') }
  return { ceremonia, escena, camara, cierra };
})();
