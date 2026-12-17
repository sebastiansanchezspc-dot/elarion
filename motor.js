// motor.js — GENERADO desde taller.html por herramientas/extraer_motor.py. No editar a mano.
// Lo usa juego.html. Espera que la página defina: R, scene, cam, root, ticks, model, parts, st.
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rnd=(a,b)=>a+Math.random()*(b-a);

const T=THREE;

const gmap=new T.DataTexture(new Uint8Array([90,90,90,255,175,175,175,255,255,255,255,255]),3,1,T.RGBAFormat);
gmap.minFilter=gmap.magFilter=T.NearestFilter;gmap.needsUpdate=true;
const MC={};
function M(c,o){const k=c+(o?JSON.stringify(o):'');return MC[k]||(MC[k]=new T.MeshToonMaterial(Object.assign({color:new T.Color(c),gradientMap:gmap},o||{})))}
function Mg(c,i=.6){return M(c,{emissive:c,emissiveIntensity:i})}
function B(c,op=1,add){return new T.MeshBasicMaterial({color:c,transparent:op<1||!!add,opacity:op,blending:add?T.AdditiveBlending:T.NormalBlending,depthWrite:!add,side:T.DoubleSide})}
const OUT=new T.MeshBasicMaterial({color:0x17121f,side:T.BackSide});
const sph=(r,w=20,h=14)=>new T.SphereGeometry(r,w,h),cyl=(a,b,h,s=16)=>new T.CylinderGeometry(a,b,h,s),
 box=(w,h,d)=>new T.BoxGeometry(w,h,d),cone=(r,h,s=12)=>new T.ConeGeometry(r,h,s),tor=(r,t,a=Math.PI*2,rs=8,ts=28)=>new T.TorusGeometry(r,t,rs,ts,a);
function add(p,geo,mat,pos=[0,0,0],rot=[0,0,0],scl=[1,1,1],ol=.03){
  const m=new T.Mesh(geo,mat);m.position.set(...pos);m.rotation.set(...rot);m.scale.set(...scl);m.castShadow=true;p.add(m);
  if(ol){geo.computeBoundingSphere();const f=1+ol/Math.max(.06,geo.boundingSphere.radius);const o=new T.Mesh(geo,OUT);o.scale.setScalar(f);m.add(o)}
  return m}
function grp(p,pos=[0,0,0],rot=[0,0,0]){const g=new T.Group();g.position.set(...pos);g.rotation.set(...rot);p.add(g);return g}

function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);return new T.CanvasTexture(c)}
const GLOW=canvasTex(128,128,(g)=>{const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.22,'rgba(255,255,255,.65)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128)});
const RUNE=canvasTex(512,512,(g)=>{g.strokeStyle='#fff';g.lineWidth=6;g.beginPath();g.arc(256,256,240,0,7);g.stroke();g.lineWidth=3;g.beginPath();g.arc(256,256,196,0,7);g.stroke();
  g.lineWidth=5;for(let i=0;i<18;i++){const a=i/18*Math.PI*2;g.save();g.translate(256+Math.cos(a)*218,256+Math.sin(a)*218);g.rotate(a+Math.PI/2);g.beginPath();
  const k=i%4;if(k===0){g.moveTo(-8,-10);g.lineTo(0,10);g.lineTo(8,-10)}else if(k===1){g.moveTo(-8,0);g.lineTo(8,0);g.moveTo(0,-10);g.lineTo(0,10)}else if(k===2){g.moveTo(-8,-10);g.lineTo(8,10);g.moveTo(8,-10);g.lineTo(-2,0)}else{g.arc(0,0,8,0,5)}g.stroke();g.restore()}
  g.lineWidth=2;for(let i=0;i<6;i++){const a=i/6*Math.PI*2,b=a+Math.PI*2/3;g.beginPath();g.moveTo(256+Math.cos(a)*196,256+Math.sin(a)*196);g.lineTo(256+Math.cos(b)*196,256+Math.sin(b)*196);g.stroke()}});
const PILLAR=canvasTex(8,256,(g,w,h)=>{const r=g.createLinearGradient(0,h,0,0);r.addColorStop(0,'rgba(255,255,255,.9)');r.addColorStop(.5,'rgba(255,255,255,.25)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,w,h)});
const STRIPE=canvasTex(128,128,(g)=>{const c=['#e84a5f','#ffd166','#06d6a0','#118ab2'];for(let i=0;i<8;i++){g.fillStyle=c[i%4];g.fillRect(i*16,0,16,128)}g.fillStyle='rgba(255,255,255,.85)';for(let y=10;y<128;y+=28)for(let x=8;x<128;x+=32){g.beginPath();g.arc(x+(y%56?16:0),y,4,0,7);g.fill()}});

function glow(p,color,size,pos=[0,0,0],op=1){const s=new T.Sprite(new T.SpriteMaterial({map:GLOW,color,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:op}));s.scale.set(size,size,1);s.position.set(...pos);p.add(s);return s}

/* ================= Personajes ================= */
const DES={
  guardian:{body:'heavy',helm:'helm',wpn:'sword',shield:'round',metal:'#a3afbf',cape:'#2f4f8a'},
  arcanista:{body:'robe',helm:'wizard',wpn:'staff',orb:'#8fd0ff'},
  rastreador:{body:'light',helm:'hood',wpn:'bow',quiver:1},
  clerigo:{body:'robe',helm:'none',wpn:'mace',book:1},
  paladin:{cloth:'#f4efe2',body:'heavy',helm:'winged',wpn:'sword',shield:'tower',metal:'#e9dcb0',cape:'#f3d36b',halo:'#fff1a0'},
  berserker:{cloth:'#5a2a2a',body:'heavy',helm:'horned',wpn:'axe',metal:'#6d5656',cape:'#8a1f1f',spikes:1},
  runico:{cloth:'#1f3a44',body:'heavy',helm:'band',wpn:'runesword',metal:'#4f6878',cape:'#1f4a4a',runes:'#5ff0d8'},
  elemental:{cloth:'#b8432a',body:'robe',helm:'wizard',wpn:'staff',orb:'#ff7a2f',orbit:['#ff7a2f','#8fd0ff','#ffe066']},
  brujo:{cloth:'#3a2450',body:'robe',helm:'hoodDeep',wpn:'skull',orb:'#b06bff',smoke:'#9a5bff'},
  crono:{cloth:'#1f3550',body:'robe',helm:'circlet',wpn:'clock',clock:'#7ff7ff'},
  franco:{cloth:'#6b4a2f',body:'coat',helm:'hat',wpn:'longbow',quiver:1},
  sombra:{cloth:'#2b2f3a',body:'light',helm:'mask',wpn:'daggers',scarf:'#c0392b'},
  bestias:{cloth:'#4f6b3a',body:'light',helm:'wolfhood',wpn:'bow',fur:1,pet:'#8ff7a0'},
  sumo:{cloth:'#f4efe2',body:'robe',helm:'mitre',wpn:'scepter',halo:'#fff1a0',cape:'#fff1c2'},
  monje:{cloth:'#d98a1f',body:'gi',helm:'band',wpn:'fists',beads:1},
  oraculo:{cloth:'#2c3a7a',body:'robe',helm:'starcrown',wpn:'eye',orbit:['#c7d6ff','#9fb8ff','#ffffff']},
  luchador:{cloth:'#c0392b',body:'gi',helm:'band',wpn:'fists'},
  campeon:{cloth:'#2b2f3a',body:'gi',helm:'band',wpn:'fists',beads:1,orbit:['#ffd34a','#ffb347','#fff1a0']},
  danzante:{cloth:'#2f8f8b',body:'gi',helm:'band',wpn:'fists',scarf:'#bff3ea'},
  dragon:{cloth:'#1f3550',body:'gi',helm:'band',wpn:'fists',cape:'#1f4a6a',orbit:['#7fe0ff','#bff6ff','#3f9fff']},
};
const BASE_OF=k=>CL[k]?k:ADV[k].base;

function buildHero(id,o){
  const d=DES[id],adv=ADV[id],accent=adv?adv.col:null;
  const g=new T.Group(),P={};
  const skin=M(SKIN[o.skin]),hair=M(HAIR[o.hair]),cloth=M(d.cloth||CLOTH[o.cloth]),dark=M('#2a2230'),pants=M('#3b3036');
  const rc=RAR[o.rar].c,trim=o.rar?Mg(rc,.35+o.rar*.18):M(adv?CLOTH[o.cloth]:'#c89a3a');
  const metal=M(d.metal||'#b7c1cc'),acc=M(CLOTH[o.cloth]);
  const heavy=d.body==='heavy';
  // piernas
  for(const s of[-1,1]){const l=grp(g,[s*.17,.52,0]);P['leg'+s]=l;
    add(l,cyl(.12,.11,.4),heavy?metal:pants,[0,-.2,0]);add(l,box(.26,.18,.36),heavy?M('#5a5f6a'):dark,[0,-.43,.05])}
  const body=grp(g);P.body=body;
  // torso
  if(d.body==='robe'){add(body,cyl(.33,.62,1.02,24),cloth,[0,.56,0]);add(body,cyl(.63,.63,.07,24),trim,[0,.08,0],[0,0,0],[1,1,1],0);
    add(body,box(.16,.9,.04),trim,[0,.55,.47],[-.29,0,0],[1,1,1],0)}
  else{
    add(body,cyl(.31,.35,.56),heavy?metal:(d.body==='gi'?M('#f3ead8'):cloth),[0,.9,0]);
    add(body,cyl(.36,.32,.24),d.body==='gi'?cloth:pants,[0,.6,0]);
    if(d.body==='coat'){add(body,cyl(.36,.56,.6,20,1),cloth,[0,.48,-.02]);add(body,box(.1,.5,.04),trim,[.18,.6,.34],[-.2,0,0],[1,1,1],0)}
    if(d.body==='gi'){add(body,box(.5,.6,.05),cloth,[0,.92,.24],[0,0,0],[1,1,1],0)}
    if(heavy){add(body,sph(.19),metal,[-.4,1.12,0]);add(body,sph(.19),metal,[.4,1.12,0]);add(body,box(.5,.3,.12),metal,[0,.98,.26],[-.1,0,0]);
      add(body,box(.08,.26,.04),trim,[0,.98,.33],[-.1,0,0],[1,1,1],0)}
    add(body,cyl(.37,.37,.08),d.body==='gi'?dark:trim,[0,.68,0],[0,0,0],[1,1,1],.02);
  }
  if(d.spikes)for(const s of[-1,1])for(let i=0;i<3;i++)add(body,cone(.06,.26,8),M('#e8e0cc'),[s*(.38+i*.06),1.3-i*.03,(i-1)*.12],[0,0,-s*(.4+i*.15)]);
  // capa
  if(d.cape||o.shop==='festival'||d.fur){const c=grp(body,[0,1.16,-.3]);P.cape=c;
    const cm=o.shop==='festival'?new T.MeshToonMaterial({map:STRIPE,gradientMap:gmap}):M(d.fur?'#6b4a33':d.cape);
    add(c,box(.82,1.12,.04),cm,[0,-.56,0],[.12,0,0]);if(d.fur)add(body,tor(.36,.11),M('#cbb79a'),[0,1.16,0],[Math.PI/2,0,0])}
  if(d.scarf){const c=grp(body,[0,1.2,-.1]);P.cape=c;add(body,tor(.3,.08),M(d.scarf),[0,1.2,0],[Math.PI/2,0,0]);add(c,box(.16,.9,.03),M(d.scarf),[.12,-.45,-.22],[.3,0,.1])}
  if(d.beads){for(let i=0;i<14;i++){const a=i/14*Math.PI*2;add(body,sph(.045,8,6),M(i%7?'#6b3e22':'#f2c14e'),[Math.cos(a)*.34,1.16-(Math.sin(a)>0?0:.0)+Math.sin(a)*.05,Math.sin(a)*.3],[0,0,0],[1,1,1],0)}}
  if(d.quiver){const q=add(body,cyl(.11,.1,.6),M('#7a4b2a'),[-.2,1,-.34],[.2,0,.35]);for(let i=0;i<4;i++)add(q,box(.04,.12,.01),M(i%2?'#fff':'#d33'),[(i-1.5)*.04,.36,0],[0,0,0],[1,1,1],0)}
  if(d.book)add(body,box(.2,.26,.08),M('#7a2f2f'),[-.42,.72,.12],[0,.3,0]);
  // cabeza
  const head=grp(body,[0,1.6,0]);P.head=head;
  add(head,sph(.5,28,20),skin,[0,0,0]);
  for(const s of[-1,1]){add(head,sph(.085,14,10),M('#2a1d2e'),[s*.18,-.02,.44],[0,0,0],[1,1.45,.5],0);
    add(head,sph(.028,8,6),B('#ffffff'),[s*.18+.03,.05,.485],[0,0,0],[1,1,1],0);
    add(head,sph(.07,10,8),B('#ff8a8a',.35),[s*.3,-.16,.38],[0,0,0],[1,.6,.3],0)}
  add(head,box(.09,.025,.02),M('#7a3b3b'),[0,-.2,.47],[0,0,0],[1,1,1],0);
  buildHair(head,o,hair,d.helm);
  buildHelm(head,d,o,{metal,trim,cloth,acc,hair});
  if(o.shop==='zorro'){for(const s of[-1,1]){add(head,cone(.16,.38,4),M('#e0782f'),[s*.3,.5,-.05],[0,0,-s*.35]);add(head,cone(.08,.22,4),M('#fff3e6'),[s*.3,.47,.03],[0,0,-s*.35],[1,1,1],0)}}
  if(o.shop==='flores'){add(head,tor(.47,.05),M('#4f9a4a'),[0,.28,0],[Math.PI/2+.15,0,0],[1,1,1],0);
    for(let i=0;i<10;i++){const a=i/10*Math.PI*2;add(head,sph(.075,10,8),M(['#ff8fb1','#fff','#ffd166'][i%3]),[Math.cos(a)*.47,.28-Math.sin(a)*.07,Math.sin(a)*.47],[0,0,0],[1,.7,1],.015)}}
  if(d.halo){const h=add(head,tor(.36,.035),B(d.halo),[0,.78,-.05],[Math.PI/2-.2,0,0],[1,1,1],0);glow(head,d.halo,1.2,[0,.78,-.05],.5);ticks.push(t=>{h.position.y=.78+Math.sin(t*2)*.04})}
  // brazos
  const sleeve=heavy?metal:(d.body==='gi'?skin:cloth);
  for(const s of[-1,1]){const a=grp(body,[s*.43,1.1,0],[0,0,s*.12]);P['arm'+s]=a;
    add(a,cyl(.1,.09,.44),sleeve,[0,-.22,0]);add(a,sph(.115),d.wpn==='fists'?metal:skin,[0,-.46,0]);
    if(d.wpn==='fists'){add(a,box(.26,.2,.26),M('#b8823a'),[0,-.48,0]);add(a,box(.27,.05,.27),trim,[0,-.38,0],[0,0,0],[1,1,1],0)}
    const h=grp(a,[0,-.47,0]);P['hand'+s]=h}
  P.arm1.rotation.x=-.35;P.arm1.rotation.z=.18;
  buildWeapon(d,o,P,{metal,trim,rc});
  if(d.shield)buildShield(d,P,{metal,trim,acc});
  // extras orbitales
  if(d.orbit){d.orbit.forEach((c,i)=>{const s=add(g,sph(.09,12,10),B(c),[0,0,0],[0,0,0],[1,1,1],0);const gl=glow(g,c,.6);
    ticks.push(t=>{const a=t*1.3+i*2.09;const x=Math.cos(a)*.95,z=Math.sin(a)*.95,y=1.25+Math.sin(t*2+i)*.15;s.position.set(x,y,z);gl.position.set(x,y,z)})})}
  if(d.clock){for(let i=0;i<2;i++){const r=add(g,tor(1+i*.22,.018,Math.PI*2,6,64),B(d.clock,.85),[0,1.1,0],[0,0,0],[1,1,1],0);
    for(let k=0;k<12;k++){const a=k/12*Math.PI*2;add(r,box(.03,.12,.02),B(d.clock),[Math.cos(a)*(1+i*.22),Math.sin(a)*(1+i*.22),0],[0,0,a],[1,1,1],0)}
    ticks.push((t)=>{r.rotation.x=Math.PI/2+Math.sin(t*.5+i)*.5;r.rotation.y=t*(i?-.6:.4)})}}
  if(d.runes){for(let i=0;i<5;i++){const p=new T.Mesh(new T.PlaneGeometry(.32,.32),new T.MeshBasicMaterial({map:RUNE,color:d.runes,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));g.add(p);
    ticks.push(t=>{const a=t*.8+i*1.256;p.position.set(Math.cos(a)*.9,1.1+Math.sin(t*1.5+i)*.25,Math.sin(a)*.9);p.rotation.y=-a;p.rotation.z=t})}}
  if(d.smoke)emitter(g,{n:16,color:d.smoke,size:.35,area:.6,h:2.2,sp:.5,sway:.1});
  if(d.pet)buildSpiritWolf(g,d.pet);
  // rareza legendaria: chispas en el arma
  if(o.rar===3&&P.tip){emitter(P.tip,{n:10,color:'#ffb347',size:.18,area:.25,h:.6,sp:.5,sway:.05,y0:-.3})}
  // refinado (solo se gana)
  if(o.ref>=7&&P.tip){const c=o.ref>=10?'#ff6a2a':o.ref>=9?'#ffd34a':'#bfe4ff';const gl=glow(P.tip,c,o.ref>=10?1.4:o.ref>=9?1:.75,[0,-.25,0],.8);
    ticks.push(t=>{gl.material.opacity=.55+Math.sin(t*5)*.25});if(o.ref>=9)emitter(P.tip,{n:o.ref>=10?18:8,color:c,size:o.ref>=10?.3:.15,area:.18,h:o.ref>=10?1:.5,sp:o.ref>=10?1.2:.6,sway:.05,y0:-.5})}
  // aura ganada
  if(o.aura!=='none')buildAura(g,o.aura);
  P.body=body;return{g,P}
}

function buildHair(h,o,m,helm){
  const full=['helm','horned','winged','hoodDeep','wolfhood','mask','hood'].includes(helm);
  if(!full){add(h,new T.SphereGeometry(.54,28,16,0,Math.PI*2,0,Math.PI*.56),m,[0,.03,-.03],[-.28,0,0]);
    for(let i=-2;i<=2;i++)add(h,cone(.12,.34,6),m,[i*.13,.3-Math.abs(i)*.03,.36],[Math.PI-.55,0,i*.18],[1,1,.7],.02);
    for(const s of[-1,1])add(h,cone(.1,.42,6),m,[s*.47,-.08,.12],[Math.PI-.1,0,-s*.12],[1,1,.8],.02)}
  if(o.hs===1){add(h,box(.86,.95,.26),m,[0,-.32,-.33],[.1,0,0]);for(const s of[-1,1])add(h,box(.16,.8,.2),m,[s*.44,-.35,.05])}
  if(o.hs===2&&!full){add(h,sph(.13),m,[0,.25,-.52]);add(h,cone(.17,.75,10),m,[0,-.2,-.66],[Math.PI-.35,0,0])}
  if(o.hs===3&&!full){const sp=[[0,.6,-.05,-.3,0],[-.25,.5,-.1,-.3,.5],[.25,.5,-.1,-.3,-.5],[0,.45,-.4,-1.1,0],[-.3,.35,-.35,-1,.6],[.3,.35,-.35,-1,-.6]];
    for(const[x,y,z,rx,rz]of sp)add(h,cone(.14,.5,6),m,[x,y,z],[rx,0,rz])}
}
function buildHelm(h,d,o,c){
  const k=d.helm;
  if(k==='helm'||k==='winged'||k==='horned'){add(h,new T.SphereGeometry(.57,28,16,0,Math.PI*2,0,Math.PI*.52),k==='horned'?M('#3e3838'):c.metal,[0,.02,0],[-.1,0,0]);
    add(h,tor(.56,.05),c.trim,[0,.0,.02],[Math.PI/2-.1,0,0],[1,1,1],0);add(h,box(.08,.4,.1),c.trim,[0,.32,.5],[-.5,0,0],[1,1,1],0);
    if(k==='helm')add(h,cone(.09,.5,8),o.rar?c.trim:M('#c0392b'),[0,.68,-.15],[-.5,0,0]);
    if(k==='winged')for(const s of[-1,1]){const w=grp(h,[s*.52,.18,0],[0,0,-s*.3]);for(let i=0;i<3;i++)add(w,box(.06,.42-i*.08,.16),M('#ffffff'),[s*(.05+i*.09),.12+i*.02,-i*.06],[0,0,-s*(.2+i*.25)])}
    if(k==='horned')for(const s of[-1,1]){add(h,cone(.11,.45,10),M('#e8e0cc'),[s*.55,.35,0],[0,0,-s*1.1]);add(h,cone(.07,.3,10),M('#e8e0cc'),[s*.78,.62,0],[0,0,-s*.2])}}
  if(k==='band')add(h,tor(.52,.05),c.acc,[0,.16,0],[Math.PI/2-.12,0,0],[1,1,1],.015);
  if(k==='wizard'){add(h,cyl(.82,.82,.04,32),c.cloth,[0,.36,0],[-.1,0,0]);add(h,cyl(.46,.46,.12,24),c.trim,[0,.42,0],[-.1,0,0],[1,1,1],0);
    const t=add(h,cone(.44,1.05,24),c.cloth,[0,.95,-.12],[-.25,0,0]);add(t,sph(.07),M('#ffe066'),[0,.52,0],[0,0,0],[1,1,1],0)}
  if(k==='hood'||k==='hoodDeep'||k==='wolfhood'||k==='mask'){
    const hm=k==='wolfhood'?M('#8a8f9a'):k==='hoodDeep'?M('#2b2036'):c.cloth;const R2=k==='hoodDeep'?.64:.58;
    add(h,new T.SphereGeometry(R2,28,16,Math.PI/2+.75,Math.PI*2-1.5,0,Math.PI*.78),hm,[0,.02,-.02],[0,0,0],[1,1,1],.03);
    add(h,cone(.2,.5,10),hm,[0,.25,-.6],[-1.2,0,0]);
    if(k==='wolfhood'){for(const s of[-1,1])add(h,cone(.13,.34,4),hm,[s*.3,.56,-.05],[0,0,-s*.3]);add(h,box(.34,.18,.3),hm,[0,.45,.38],[.3,0,0]);add(h,sph(.05),dark(),[0,.47,.55],[0,0,0],[1,1,1],0)}
    if(k==='mask')add(h,new T.SphereGeometry(.515,24,10,Math.PI/2-.9,1.8,Math.PI*.55,Math.PI*.3),M('#24202c'),[0,0,0],[0,0,0],[1,1,1],.01)}
  if(k==='hat'){add(h,cyl(.85,.85,.05,32),M('#5a3d26'),[0,.34,0],[-.12,0,.08]);add(h,cyl(.4,.46,.42,24),M('#5a3d26'),[0,.56,-.02],[-.12,0,.08]);
    add(h,cyl(.465,.465,.08,24),c.trim,[0,.4,-.01],[-.12,0,.08],[1,1,1],0);add(h,cone(.06,.6,6),M('#c0392b'),[-.38,.75,-.1],[-.3,0,.6],[1,1,.4])}
  if(k==='circlet'){add(h,tor(.52,.03),M('#e9dcb0'),[0,.2,0],[Math.PI/2-.15,0,0],[1,1,1],0);add(h,sph(.06),B('#7ff7ff'),[0,.2,.52],[0,0,0],[1,1,1],0);glow(h,'#7ff7ff',.5,[0,.2,.55])}
  if(k==='mitre'){add(h,cyl(.28,.44,.85,4),M('#fff6e0'),[0,.78,-.02],[-.1,Math.PI/4,0]);add(h,box(.06,.5,.02),c.trim,[0,.8,.3],[-.1,0,0],[1,1,1],0);add(h,box(.3,.06,.02),c.trim,[0,.9,.29],[-.1,0,0],[1,1,1],0)}
  if(k==='starcrown'){add(h,tor(.5,.035),M('#e9dcb0'),[0,.28,0],[Math.PI/2-.12,0,0],[1,1,1],0);
    for(let i=0;i<5;i++){const a=-Math.PI/2+(i-2)*.45;add(h,cone(.05,.3,6),B('#c7d6ff'),[Math.cos(a)*.5,.45,-Math.sin(a)*.5],[0,0,0],[1,1,1],0)}glow(h,'#9fb8ff',.9,[0,.55,.3],.5)}
}
const dark=()=>M('#1a1420');
function buildWeapon(d,o,P,c){
  const h=P.hand1,w=d.wpn,rc=c.rc,lit=o.rar>0;
  const blade=lit?M('#eef3f8',{emissive:rc,emissiveIntensity:.25+o.rar*.15}):M('#dfe6ee');
  if(w==='sword'||w==='runesword'){const s=grp(h,[0,0,.05],[1.05,0,0]);
    add(s,box(w==='runesword'?.16:.1,1.05,.035),blade,[0,.66,0]);add(s,cone(w==='runesword'?.08:.05,.16,4),blade,[0,1.26,0],[0,Math.PI/4,0]);
    add(s,box(.42,.07,.12),c.trim,[0,.12,0]);add(s,cyl(.04,.04,.26),M('#4a2f22'),[0,-.04,0]);add(s,sph(.06),c.trim,[0,-.19,0]);
    if(w==='runesword'){add(s,box(.04,.8,.04),B('#5ff0d8'),[0,.66,.01],[0,0,0],[1,1,1],0);glow(s,'#5ff0d8',.8,[0,.7,0],.6)}
    P.tip=grp(s,[0,1.15,0])}
  if(w==='axe'){const s=grp(h,[0,0,.05],[1.05,0,0]);add(s,cyl(.045,.05,1.4),M('#4a2f22'),[0,.45,0]);
    const sh=new T.Shape();sh.moveTo(0,.2);sh.quadraticCurveTo(.3,.38,.52,.5);sh.quadraticCurveTo(.36,0,.52,-.5);sh.quadraticCurveTo(.3,-.38,0,-.2);sh.lineTo(0,.2);
    const geo=new T.ExtrudeGeometry(sh,{depth:.05,bevelEnabled:true,bevelThickness:.015,bevelSize:.015,bevelSegments:1});geo.translate(0,0,-.025);
    for(const s2 of[-1,1])add(s,geo,blade,[0,.98,0],[0,s2<0?Math.PI:0,0],[1,1,1],.02);P.tip=grp(s,[0,1.1,0])}
  if(w==='staff'||w==='skull'||w==='clock'){const s=grp(h,[0,0,.05],[.35,0,0]);
    add(s,cyl(.04,.045,1.9),M(w==='skull'?'#2b2036':w==='clock'?'#cfd6e0':'#7a4b2a'),[0,.3,0]);
    if(w==='staff'){add(s,tor(.14,.03,Math.PI*1.6),c.trim,[0,1.3,0],[0,0,-.95]);add(s,sph(.11),B(d.orb||rc),[0,1.32,0],[0,0,0],[1,1,1],0);glow(s,d.orb||'#8fd0ff',.9,[0,1.32,0])}
    if(w==='skull'){add(s,sph(.17),M('#ece4cf'),[0,1.34,0]);for(const k of[-1,1])add(s,sph(.045),B(d.orb),[k*.06,1.36,.14],[0,0,0],[1,1,1],0);glow(s,d.orb,.8,[0,1.36,.12],.8)}
    if(w==='clock'){const f=add(s,cyl(.24,.24,.05,32),M('#f4f1e6'),[0,1.38,0],[Math.PI/2,0,0]);add(s,tor(.25,.03),M('#e9dcb0'),[0,1.38,0],[0,0,0],[1,1,1],0);
      const hd=add(s,box(.02,.18,.01),B('#14233a'),[0,1.38,.03],[0,0,0],[1,1,1],0);hd.geometry.translate(0,.08,0);ticks.push(t=>{hd.rotation.z=-t*2});glow(s,'#7ff7ff',.8,[0,1.38,0],.5)}
    P.tip=grp(s,[0,1.4,0])}
  if(w==='scepter'){const s=grp(h,[0,0,.05],[.6,0,0]);add(s,cyl(.04,.04,1.1),M('#e9dcb0'),[0,.4,0]);add(s,cyl(.2,.2,.04,24),B('#fff3a8'),[0,1.02,0],[Math.PI/2,0,0],[1,1,1],0);
    for(let i=0;i<8;i++){const a=i/8*Math.PI*2;add(s,cone(.04,.14,4),B('#ffe066'),[Math.cos(a)*.27,1.02+Math.sin(a)*.27,0],[0,0,a-Math.PI/2],[1,1,1],0)}glow(s,'#fff1a0',1.1,[0,1.02,0],.8);P.tip=grp(s,[0,1.02,0])}
  if(w==='mace'){const s=grp(h,[0,0,.05],[1.05,0,0]);add(s,cyl(.04,.045,.8),M('#4a2f22'),[0,.3,0]);add(s,sph(.16),lit?blade:M('#a9b2bd'),[0,.76,0]);
    for(let i=0;i<6;i++){const v=[[1,0,0],[-1,0,0],[0,1,0],[0,0,1],[0,0,-1],[.7,.7,0]][i];add(s,cone(.05,.14,6),c.trim,[v[0]*.17,.76+v[1]*.17,v[2]*.17],[v[2]*1.57,0,-v[0]*1.57],[1,1,1],0)}P.tip=grp(s,[0,.8,0])}
  if(w==='bow'||w==='longbow'){const r=w==='longbow'?.78:.58;const s=grp(P.hand1,[0,0,.05],[0,0,0]);
    const bow=add(s,tor(r,.035,Math.PI,6,32),M(w==='longbow'?'#3b2a1e':'#8a5a2b'),[0,0,0],[0,-Math.PI/2,-Math.PI/2]);
    add(s,cyl(.006,.006,r*2,4),B('#f5f0e0'),[0,0,-.0],[0,0,0],[1,1,1],0);
    if(lit)add(s,tor(r,.012,Math.PI,4,32),B(rc),[0,0,0],[0,-Math.PI/2,-Math.PI/2],[1.02,1.02,1.02],0);
    if(w==='longbow')add(s,cyl(.05,.05,.12,12),M('#2a2a2a'),[0,.12,r*.55],[Math.PI/2,0,0]);
    P.tip=grp(s,[0,0,r])}
  if(w==='daggers'){for(const k of[-1,1]){const s=grp(P['hand'+k],[0,0,.05],[1.3,0,0]);add(s,box(.07,.42,.03),blade,[0,.28,0]);add(s,cone(.035,.1,4),blade,[0,.54,0],[0,Math.PI/4,0]);add(s,box(.2,.05,.08),c.trim,[0,.06,0]);if(k===1)P.tip=grp(s,[0,.45,0])}}
  if(w==='fists')P.tip=grp(P.hand1,[0,-.1,.1]);
  if(w==='eye'){const e=grp(P.body,[.8,1.3,.4]);add(e,sph(.2,24,16),M('#f4f6ff'),[0,0,0]);add(e,sph(.09,16,12),B('#4a6cff'),[0,0,.14],[0,0,0],[1,1,.5],0);add(e,sph(.04),B('#05081a'),[0,0,.19],[0,0,0],[1,1,1],0);
    const rg=add(e,tor(.32,.015,Math.PI*2,4,48),B('#c7d6ff'),[0,0,0],[0,0,0],[1,1,1],0);glow(e,'#9fb8ff',1,[0,0,0],.6);
    ticks.push(t=>{e.position.y=1.3+Math.sin(t*1.8)*.1;rg.rotation.x=t;rg.rotation.y=t*.7});P.tip=e}
  if(lit&&P.tip&&w!=='eye'){const gl=glow(P.tip,rc,.5+o.rar*.25,[0,-.3,0],.55);ticks.push(t=>{gl.material.opacity=.4+Math.sin(t*3)*.15})}
}
function buildShield(d,P,c){
  const a=P.armm1||P['arm-1'],s=grp(a,[-.14,-.28,.08],[0,-.35,0]);
  if(d.shield==='round'){add(s,cyl(.38,.38,.07,28),c.acc,[0,0,0],[0,0,Math.PI/2]);add(s,tor(.38,.035),c.trim,[0,0,0],[0,Math.PI/2,0],[1,1,1],0);add(s,sph(.09),c.trim,[-.05,0,0])}
  else{add(s,box(.07,.95,.62),c.metal,[0,-.05,0]);add(s,box(.08,.85,.08),c.trim,[-.01,-.05,0],[0,0,0],[1,1,1],0);add(s,box(.08,.08,.5),c.trim,[-.01,.1,0],[0,0,0],[1,1,1],0);glow(s,'#fff1a0',.6,[-.1,.1,0],.4)}
}
function buildSpiritWolf(p,col){const w=buildWolf({c:col,eye:'#ffffff',ghost:true,s:.75});w.position.set(1.35,0,.5);w.rotation.y=-.5;p.add(w);glow(w,col,2.2,[0,.6,0],.35);
  ticks.push(t=>{w.position.y=Math.sin(t*2)*.05+.05})}

function emitter(p,{n,color,size,area,h,sp,sway,y0=0}){
  const arr=[];for(let i=0;i<n;i++){const s=glow(p,color,size*rnd(.6,1.3),[0,0,0],1);s.userData={a:rnd(0,7),r:rnd(area*.2,area),y:rnd(0,h),v:sp*rnd(.6,1.4),ph:rnd(0,7)};arr.push(s)}
  ticks.push((t,dt)=>{for(const s of arr){const u=s.userData;u.y+=u.v*dt;if(u.y>h)u.y=0;const a=u.a+t*.4;s.position.set(Math.cos(a)*u.r+Math.sin(t*2+u.ph)*sway,y0+u.y,Math.sin(a)*u.r);s.material.opacity=Math.sin(Math.PI*u.y/h)}})}

function buildAura(g,k){
  const A=AURAS[k],c=A.c;
  const ring=new T.Mesh(new T.PlaneGeometry(3.2,3.2),new T.MeshBasicMaterial({map:k==='forjador'?RUNE:GLOW,color:c,transparent:true,opacity:k==='forjador'?.9:.6,blending:T.AdditiveBlending,depthWrite:false}));
  ring.rotation.x=-Math.PI/2;ring.position.y=.06;g.add(ring);ticks.push(t=>{ring.rotation.z=t*.4;if(k!=='forjador')ring.material.opacity=.45+Math.sin(t*2)*.15});
  if(k==='cazador'){emitter(g,{n:34,color:'#ff3a2a',size:.22,area:1.1,h:2.6,sp:.7,sway:.12});emitter(g,{n:10,color:'#ff9a5a',size:.12,area:.8,h:2,sp:1.1,sway:.05})}
  if(k==='forjador'){emitter(g,{n:26,color:'#ffb347',size:.16,area:1,h:2.4,sp:1.3,sway:.06});
    const r2=new T.Mesh(new T.PlaneGeometry(2.2,2.2),new T.MeshBasicMaterial({map:RUNE,color:'#ffd34a',transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));r2.position.y=1.05;r2.rotation.x=-Math.PI/2;g.add(r2);ticks.push(t=>{r2.rotation.z=-t*.7;r2.position.y=1.05+Math.sin(t)*.08})}
  // Leyenda: dos círculos de runas dorados que giran en sentidos opuestos, uno a los pies y otro sobre la cabeza como corona.
  if(k==='leyenda'){const r2=runePlane(2.6,'#ffd34a',.85);r2.position.y=.08;g.add(r2);
    const top=runePlane(.9,'#fff1a0',.9);top.position.y=2.35;g.add(top);glow(g,'#ffe08a',1.2,[0,2.35,0],.5);
    const ring=new T.Mesh(new T.TorusGeometry(1.25,.02,6,64),B('#ffe08a',.8,true));ring.rotation.x=-Math.PI/2;ring.position.y=.5;g.add(ring);
    ticks.push(t=>{r2.rotation.z=-t*.6;top.rotation.z=t*1.2;top.position.y=2.35+Math.sin(t*1.6)*.06;ring.position.y=.3+((t*.5)%1)*2;ring.material.opacity=.8*(1-((t*.5)%1));ring.scale.setScalar(1-((t*.5)%1)*.35)});
    emitter(g,{n:22,color:'#fff6d0',size:.14,area:1.1,h:2.6,sp:.7,sway:.06})}
  // Señor del Abismo: runas turquesa bajo el agua, ondas que se abren y burbujas que suben.
  if(k==='abisal'){const r2=runePlane(2.2,'#7fe9e0',.9);r2.position.y=.09;g.add(r2);
    const waves=[0,1,2].map(i=>{const m=new T.Mesh(new T.RingGeometry(.9,.97,48),B('#3fc7c0',.7,true));m.rotation.x=-Math.PI/2;m.position.y=.07;g.add(m);return[m,i]});
    ticks.push(t=>{r2.rotation.z=-t*.5;for(const[m,i]of waves){const p=(t*.45+i/3)%1;m.scale.setScalar(.6+p*1.3);m.material.opacity=.7*(1-p)}});
    emitter(g,{n:20,color:'#bff6ff',size:.16,area:.9,h:2.4,sp:.9,sway:.12});emitter(g,{n:8,color:'#3fc7c0',size:.3,area:.6,h:1.2,sp:.3,sway:.05})}
  auraExtra(g,k,c)}
function runePlane(size,color,op){return new T.Mesh(new T.PlaneGeometry(size,size),new T.MeshBasicMaterial({map:RUNE,color,transparent:true,opacity:op,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide})).rotateX(-Math.PI/2)}

/* ================= Monstruos ================= */
function eyes(p,pos,r,col,glowIt){for(const s of[-1,1]){add(p,sph(r,12,10),glowIt?B(col):M('#1d1624'),[pos[0]+s*pos[3],pos[1],pos[2]],[0,0,0],[1,1.3,.6],0);
  if(!glowIt)add(p,sph(r*.35,8,6),B('#fff'),[pos[0]+s*pos[3]+r*.3,pos[1]+r*.4,pos[2]+r*.5],[0,0,0],[1,1,1],0);else glow(p,col,r*6,[pos[0]+s*pos[3],pos[1],pos[2]+.02],.8)}}
function buildBrotin(gold){const g=new T.Group();const b=grp(g);const col=gold?'#ffd34a':'#6cc24a';const bm=gold?Mg(col,.35):M(col);
  add(b,sph(.6,28,20),bm,[0,.52,0],[0,0,0],[1,.86,1]);add(b,sph(.42,20,14),M(gold?'#fff1a8':'#a6e07a'),[0,.42,.28],[0,0,0],[1,.75,.6],0);
  eyes(b,[0,.62,.5,.2],.09,'#000');add(b,box(.12,.03,.02),M('#5a2a2a'),[0,.46,.57],[0,0,0],[1,1,1],0);
  const st=grp(b,[0,1.0,0]);add(st,cyl(.03,.04,.3),M('#3f8a2e'),[0,.12,0]);for(const s of[-1,1])add(st,sph(.2,14,10),M(gold?'#ffe066':'#4fb33a'),[s*.18,.3,0],[0,0,s*.6],[1,.35,.55]);
  ticks.push(t=>{const k=Math.abs(Math.sin(t*3));b.position.y=k*.25;b.scale.set(1+(1-k)*.08,1-(1-k)*.1,1+(1-k)*.08);st.rotation.z=Math.sin(t*3)*.2});
  if(gold){emitter(g,{n:18,color:'#ffe066',size:.2,area:.8,h:1.8,sp:.6,sway:.08});glow(g,'#ffd34a',2.4,[0,.6,0],.35)}return g}
function buildGrillon(){const g=new T.Group(),b=grp(g,[0,.55,0]);const c=M('#a9cf3f'),c2=M('#6f8f22');
  add(b,sph(.42,20,14),c,[-.1,0,0],[0,0,0],[1.5,.85,1]);add(b,sph(.3,20,14),c,[.6,.15,0]);eyes(b,[.78,.25,0,.17],.1,'#000');
  for(const s of[-1,1]){add(b,cyl(.012,.012,.6,4),c2,[.85,.55,s*.12],[s*.3,0,-.5],[1,1,1],0);
    const wing=add(b,sph(.4,14,10),B('#e9ffd0',.45),[-.15,.25,s*.18],[0,0,0],[1.4,.15,.6],0);
    for(let i=0;i<2;i++)add(b,cyl(.03,.025,.55,6),c2,[.3-i*.4,-.3,s*.3],[s*.5,0,.2]);
    const bl=add(b,cyl(.05,.03,.8,6),c2,[-.55,-.05,s*.35],[s*.4,0,1.1])}
  ticks.push(t=>{b.position.y=.55+Math.max(0,Math.sin(t*4))*.18;b.rotation.z=Math.sin(t*4)*.05});return g}
function buildSeton(){const g=new T.Group(),b=grp(g);add(b,cyl(.3,.38,.7,20),M('#efe3c8'),[0,.38,0]);eyes(b,[0,.48,.32,.12],.07,'#000');
  const cap=add(b,new T.SphereGeometry(.72,28,16,0,Math.PI*2,0,Math.PI*.5),M('#8b4fc7'),[0,.7,0],[0,0,0],[1,.75,1]);
  for(let i=0;i<9;i++){const a=i/9*Math.PI*2,r=i%2?.45:.3;add(b,sph(.08,10,8),M('#ffe066'),[Math.cos(a)*r,.7+Math.sqrt(Math.max(0,.72*.72-r*r))*.75,Math.sin(a)*r],[0,0,0],[1,.5,1],0)}
  for(const s of[-1,1])add(b,cyl(.06,.05,.35,8),M('#efe3c8'),[s*.38,.32,0],[0,0,s*.6]);
  ticks.push(t=>{b.rotation.z=Math.sin(t*2)*.08;b.position.y=Math.abs(Math.sin(t*2))*.05});emitter(g,{n:8,color:'#c38bff',size:.15,area:.6,h:1.4,sp:.3,sway:.1});return g}
function buildWolf(o){const s=o.s||1,g=new T.Group(),b=grp(g);g.scale.setScalar(s);
  const fur=o.ghost?B(o.c,.55):M(o.c),belly=o.ghost?B('#ffffff',.35):M(o.belly||'#d7d9de');
  add(b,sph(.5,24,16),fur,[0,.82,0],[0,0,0],[1.6,.85,.9],o.ghost?0:.03);add(b,sph(.36,20,14),belly,[.45,.75,0],[0,0,0],[1,1,.95],0);
  const hd=grp(b,[.85,1.15,0]);P_=hd;add(hd,sph(.32,20,14),fur,[0,0,0],[0,0,0],[1.1,1,1],o.ghost?0:.03);add(hd,box(.42,.2,.24),fur,[.32,-.08,0],[0,0,-.1],[1,1,1],o.ghost?0:.02);
  add(hd,sph(.06),M('#111'),[.54,-.04,0],[0,0,0],[1,1,1],0);
  for(const k of[-1,1]){add(hd,cone(.12,.3,4),fur,[-.05,.32,k*.15],[k*.2,0,-.15],[1,1,.6],o.ghost?0:.02);
    add(hd,sph(.05,10,8),o.eyeGlow||o.ghost?B(o.eye):M(o.eye),[.22,.08,k*.16],[0,0,0],[1,.7,1],0);if(o.eyeGlow)glow(hd,o.eye,.45,[.25,.08,k*.17],.9)}
  const legs=[];for(const[x,z]of[[.45,.22],[.45,-.22],[-.45,.22],[-.45,-.22]]){const l=grp(b,[x,.6,z]);add(l,cyl(.09,.07,.6,10),fur,[0,-.28,0],[0,0,0],[1,1,1],o.ghost?0:.02);legs.push(l)}
  const tail=grp(b,[-.75,.95,0]);add(tail,cone(.13,.7,10),fur,[-.2,.2,0],[0,0,1],[1,1,1],o.ghost?0:.02);
  if(o.mane)for(let i=0;i<7;i++)add(b,cone(.1,.42,6),M('#2a2c35'),[.5-i*.18,1.22-Math.abs(i-2)*.03,0],[0,0,-.4-i*.08]);
  if(o.scar)add(hd,box(.03,.25,.02),M('#c95a5a'),[.2,.05,.3],[0,0,.5],[1,1,1],0);
  ticks.push(t=>{tail.rotation.y=Math.sin(t*6)*.4;b.position.y=Math.sin(t*2)*.02;hd.rotation.z=Math.sin(t*1.3)*.06});
  b.rotation.y=-Math.PI/2+.5;return g}
let P_=null;
function buildBat(o={}){const bc=o.c||'#4a2f6b',wc=o.w||'#352048',g=new T.Group(),b=grp(g,[0,1.5,0]);add(b,sph(.32,20,14),o.prism?B(bc,.85):M(bc),[0,0,0]);
  eyes(b,[0,.05,.27,.12],.06,o.eye||'#ffe066',true);for(const s of[-1,1]){add(b,cone(.1,.25,4),M(bc),[s*.17,.32,0],[0,0,-s*.3]);add(b,cone(.025,.08,4),M('#fff'),[s*.06,-.15,.27],[Math.PI,0,0],[1,1,1],0)}
  if(o.prism)glow(b,bc,1.4,[0,0,0],.35);
  const sh=new T.Shape();sh.moveTo(0,0);sh.lineTo(1.1,.35);sh.quadraticCurveTo(1,.1,1.05,-.15);sh.quadraticCurveTo(.85,-.05,.75,-.3);sh.quadraticCurveTo(.6,-.1,.45,-.3);sh.quadraticCurveTo(.3,-.1,0,-.15);
  const wings=[];for(const s of[-1,1]){const w=grp(b,[s*.2,0,0]);const m=new T.Mesh(new T.ShapeGeometry(sh),o.prism?B(wc,.6):M(wc,{side:T.DoubleSide}));m.scale.set(s,1,1);w.add(m);wings.push([w,s])}
  ticks.push(t=>{b.position.y=1.5+Math.sin(t*3)*.15;for(const[w,s]of wings)w.rotation.y=s*Math.sin(t*14)*.8});
  const sd=new T.Mesh(new T.CircleGeometry(.4,24),B('#000',.25));sd.rotation.x=-Math.PI/2;sd.position.y=.07;g.add(sd);return g}
function buildSkel(o={}){const s=o.s||1,g=new T.Group(),b=grp(g);g.scale.setScalar(s);const bone=M('#ece4cf');
  for(const k of[-1,1]){const l=grp(b,[k*.15,.75,0]);add(l,cyl(.05,.05,.7,8),bone,[0,-.35,0]);add(l,box(.18,.08,.26),bone,[0,-.7,.05])}
  add(b,cyl(.05,.05,.6,8),bone,[0,1.05,0]);add(b,box(.4,.12,.18),bone,[0,.78,0]);
  for(let i=0;i<4;i++)add(b,tor(.2-i*.02,.025,Math.PI*1.4,6,16),bone,[0,1.05+i*.1,0],[Math.PI/2,0,Math.PI*.8],[1,1,1],.01);
  const hd=grp(b,[0,1.6,0]);add(hd,sph(.33,24,16),bone,[0,0,0]);add(hd,box(.34,.16,.26),bone,[0,-.27,.08]);
  for(const k of[-1,1]){add(hd,sph(.085,12,10),o.eye?B(o.eye):M('#120e18'),[k*.12,.0,.27],[0,0,0],[1,1.2,.6],0);if(o.eye)glow(hd,o.eye,.6,[k*.12,0,.3],.9)}
  const arms=[];for(const k of[-1,1]){const a=grp(b,[k*.28,1.32,0],[0,0,k*.15]);add(a,cyl(.045,.04,.65,8),bone,[0,-.32,0]);arms.push(a)}
  arms[1].rotation.x=-.6;const sw=grp(arms[1],[0,-.65,0],[1.1,0,0]);add(sw,box(.09,.9,.03),M(o.big?'#3b3550':'#8a6a4a'),[0,.55,0]);add(sw,box(.3,.06,.1),M(o.big?'#ffd34a':'#5a4a3a'),[0,.08,0]);
  if(o.big){add(sw,box(.18,1.3,.04),M('#3b3550'),[0,.8,0]);add(sw,box(.04,1.1,.05),B('#b06bff'),[0,.8,0],[0,0,0],[1,1,1],0)}
  if(!o.big){const sh=grp(arms[0],[-.08,-.5,.1],[0,-.3,0]);add(sh,cyl(.3,.3,.05,16,1),M('#6a5a48'),[0,0,0],[0,0,Math.PI/2])}
  if(o.crown){add(hd,tor(.3,.05),M('#ffd34a',{emissive:'#ffb000',emissiveIntensity:.3}),[0,.25,0],[Math.PI/2,0,0],[1,1,1],0);
    for(let i=0;i<6;i++){const a=i/6*Math.PI*2;add(hd,cone(.06,.25,4),M('#ffd34a',{emissive:'#ffb000',emissiveIntensity:.3}),[Math.cos(a)*.3,.38,Math.sin(a)*.3])}
    const c=grp(b,[0,1.48,-.2]);add(c,box(.9,1.35,.04),M('#3a1f55'),[0,-.62,-.05],[.1,0,0]);
    for(const k of[-1,1])add(b,sph(.17),M('#3b3550'),[k*.32,1.42,0]);
    emitter(g,{n:22,color:'#9a5bff',size:.3,area:.9,h:2.2,sp:.5,sway:.1});glow(g,'#7a3bff',3,[0,1,0],.25)}
  ticks.push(t=>{b.position.y=Math.sin(t*2)*.02;hd.rotation.y=Math.sin(t*.9)*.25;hd.children[1]&&(hd.children[1].position.y=-.27-Math.max(0,Math.sin(t*3))*.04)});
  return g}
// Brotín de cuarzo: misma silueta tierna que el Brotín, pero de cristal con púas.
function buildCrystalBrotin(){const g=new T.Group(),b=grp(g);const cm=M('#8fdcff',{emissive:'#3fa8ff',emissiveIntensity:.25});
  add(b,new T.IcosahedronGeometry(.58,1),cm,[0,.52,0],[0,0,0],[1,.86,1]);eyes(b,[0,.62,.48,.2],.09,'#000');
  const sp=[];for(let i=0;i<5;i++){const a=i/5*Math.PI*2;sp.push(add(b,cone(.1,.45,5),M('#c9f3ff',{emissive:'#7fe0ff',emissiveIntensity:.4}),[Math.cos(a)*.3,1.0,Math.sin(a)*.3],[Math.sin(a)*.4,0,-Math.cos(a)*.4],[1,1,1],0))}
  glow(b,'#7fe0ff',1.6,[0,.6,0],.3);
  ticks.push(t=>{const k=Math.abs(Math.sin(t*2.6));b.position.y=k*.2;b.scale.set(1+(1-k)*.07,1-(1-k)*.09,1+(1-k)*.07);b.rotation.y=Math.sin(t)*.2});return g}
// Escarabajo: caparazón brillante y patas cortas.
function buildBeetle(){const g=new T.Group(),b=grp(g,[0,.45,0]);const sh=M('#e8a33a',{emissive:'#ff8a1f',emissiveIntensity:.15}),dk=M('#5a3a1a');
  add(b,sph(.55,24,16),sh,[0,.12,0],[0,0,0],[1.35,.75,1]);add(b,box(.04,.05,1.0),M('#ffd27a'),[0,.52,0],[0,0,0],[1,1,1],0);
  add(b,sph(.3,18,12),dk,[.68,0,0]);eyes(b,[.86,.06,0,.14],.07,'#000');add(b,cone(.06,.4,6),dk,[.95,.3,0],[0,0,-.9]);
  const legs=[];for(const x of[-.35,0,.35])for(const s of[-1,1]){const l=grp(b,[x,-.1,s*.42]);add(l,cyl(.04,.03,.4,6),dk,[0,-.15,s*.1],[s*.5,0,0]);legs.push([l,s,x])}
  const ball=add(g,sph(.35,16,12),M('#d9b48a'),[-1.05,.35,0]);
  ticks.push(t=>{for(const[l,s,x]of legs)l.rotation.x=s*Math.sin(t*8+x*6)*.3;b.position.y=.45+Math.abs(Math.sin(t*8))*.03;ball.rotation.z=t*2});return g}
// Gólem: bloques apilados. crystal: versión de cuarzo (jefa Lyra). sun: núcleo solar (Zahrek).
function buildGolem(o={}){const s=o.s||1,g=new T.Group(),b=grp(g);g.scale.setScalar(s);
  const st=o.crystal?M('#8fdcff',{emissive:'#3fa8ff',emissiveIntensity:.2}):M(o.c||'#d9b48a'),dk=M(o.dk||'#a9805a');
  add(b,box(1.1,.9,.75),st,[0,1.35,0]);add(b,box(.8,.45,.6),dk,[0,.75,0]);
  const hd=grp(b,[0,2.0,.05]);add(hd,box(.5,.42,.45),st,[0,0,0]);for(const k of[-1,1]){add(hd,box(.1,.06,.02),B(o.eye||'#ffcc33'),[k*.12,.02,.23],[0,0,0],[1,1,1],0);glow(hd,o.eye||'#ffcc33',.35,[k*.12,.02,.26],.9)}
  const core=add(b,new T.OctahedronGeometry(.22),Mg(o.core||'#ffcc33',.9),[0,1.4,.4],[0,0,0],[1,1,1],0);glow(b,o.core||'#ffcc33',1.3,[0,1.4,.45],.7);
  const arms=[];for(const k of[-1,1]){const a=grp(b,[k*.75,1.65,0]);add(a,box(.4,.4,.4),dk,[0,0,0]);add(a,box(.42,.85,.42),st,[0,-.6,0]);add(a,box(.5,.4,.5),dk,[0,-1.15,0]);arms.push(a)}
  for(const k of[-1,1]){const l=grp(b,[k*.3,.55,0]);add(l,box(.4,.6,.45),st,[0,-.25,0])}
  if(o.crystal)for(let i=0;i<7;i++){const a=i/7*Math.PI*2;add(b,cone(.14,.6+Math.random()*.4,5),M('#c9f3ff',{emissive:'#7fe0ff',emissiveIntensity:.5}),[Math.cos(a)*.45,1.9,Math.sin(a)*.3-.1],[Math.sin(a)*.5,0,-Math.cos(a)*.5],[1,1,1],0)}
  if(o.crystal){add(hd,tor(.24,.03),Mg('#e9f7ff',.6),[0,.3,0],[Math.PI/2,0,0],[1,1,1],0);emitter(g,{n:16,color:'#bff6ff',size:.18,area:1,h:2.6,sp:.4,sway:.1})}
  if(o.sun){emitter(g,{n:18,color:'#ffb347',size:.22,area:.9,h:2.6,sp:.8,sway:.06});glow(g,'#ff9a1f',3.2,[0,1.4,0],.22)}
  ticks.push(t=>{b.position.y=Math.abs(Math.sin(t*1.2))*.04;arms[0].rotation.x=Math.sin(t*1.2)*.15;arms[1].rotation.x=-Math.sin(t*1.2)*.15;core.rotation.y=t*1.5;hd.rotation.y=Math.sin(t*.7)*.2});return g}
// Medusa farol: campana translúcida que alumbra.
function buildJelly(){const g=new T.Group(),b=grp(g,[0,1.6,0]);
  add(b,new T.SphereGeometry(.5,24,14,0,Math.PI*2,0,Math.PI*.55),B('#c9b8ff',.7),[0,0,0],[0,0,0],[1,.8,1],0);
  add(b,sph(.22,16,12),Mg('#fff3c4',1),[0,-.02,0],[0,0,0],[1,1,1],0);glow(b,'#ffe9a8',1.8,[0,0,0],.6);eyes(b,[0,.12,.42,.14],.05,'#000');
  const ten=[];for(let i=0;i<6;i++){const a=i/6*Math.PI*2,t2=grp(b,[Math.cos(a)*.3,-.05,Math.sin(a)*.3]);add(t2,cyl(.03,.01,.9,5),B('#c9b8ff',.55),[0,-.45,0],[0,0,0],[1,1,1],0);ten.push([t2,i])}
  ticks.push(t=>{b.position.y=1.6+Math.sin(t*1.6)*.18;b.scale.y=1+Math.sin(t*3.2)*.06;for(const[t2,i]of ten)t2.rotation.z=Math.sin(t*2+i)*.25});return g}
// Centinela de marea / Thalass: armadura vacía llena de agua.
function buildTide(o={}){const s=o.s||1,g=new T.Group(),b=grp(g);g.scale.setScalar(s);const ar=M(o.c||'#2d6f78'),tr=M('#c9b26a'),wa=B('#3fc7c0',.55);
  for(const k of[-1,1]){const l=grp(b,[k*.2,.8,0]);add(l,cyl(.12,.1,.8,10),ar,[0,-.4,0]);add(l,box(.26,.12,.36),ar,[0,-.8,.05])}
  add(b,cyl(.42,.32,.9,16),ar,[0,1.3,0]);add(b,tor(.4,.04),tr,[0,1.72,0],[Math.PI/2,0,0],[1,1,1],0);add(b,sph(.3,16,12),wa,[0,1.35,.15],[0,0,0],[1,1.3,.6],0);
  const hd=grp(b,[0,2.0,0]);add(hd,cyl(.24,.26,.38,14),ar,[0,0,0]);add(hd,box(.3,.06,.05),B('#bff6ff'),[0,0,.25],[0,0,0],[1,1,1],0);glow(hd,'#3fc7c0',.8,[0,0,.28],.8);
  for(const k of[-1,1]){const a=grp(b,[k*.55,1.65,0],[0,0,k*.2]);add(a,sph(.2,14,10),ar,[0,0,0]);add(a,cyl(.09,.08,.7,8),ar,[0,-.4,0])}
  const sp=grp(b,[.65,1.3,.15]);add(sp,cyl(.03,.03,2.2,6),tr,[0,.3,0]);for(const k of[-1,0,1])add(sp,cone(.05,.3,4),tr,[k*.1,1.5,0],[0,0,-k*.3]);
  if(o.boss){for(let i=0;i<5;i++)add(hd,cone(.06,.4,4),tr,[Math.cos(i)*.2,.3,Math.sin(i)*.1],[0,0,(i-2)*.25]);emitter(g,{n:24,color:'#7fe9e0',size:.25,area:1.2,h:3,sp:.6,sway:.14});glow(g,'#3fc7c0',3.4,[0,1.4,0],.25)}
  emitter(g,{n:8,color:'#bff6ff',size:.1,area:.4,h:2,sp:.5,sway:.04,y0:.6});
  ticks.push(t=>{b.position.y=Math.sin(t*1.5)*.03;hd.rotation.y=Math.sin(t*.8)*.25;sp.rotation.z=Math.sin(t*1.5)*.05});return g}
// Conejo lunar del evento: pequeño y brillante.
function buildMoonRabbit(){const g=new T.Group(),b=grp(g);const w=M('#f4f1ff'),p=M('#ffc7e0');
  add(b,sph(.42,22,16),w,[0,.45,0],[0,0,0],[1,.9,1]);add(b,sph(.3,20,14),w,[.25,.9,0]);eyes(b,[.48,.95,0,.12],.06,'#000');
  for(const k of[-1,1]){const e=grp(b,[.2,1.15,k*.1],[k*.15,0,-.15]);add(e,sph(.09,12,8),w,[0,.25,0],[0,0,0],[1,3.2,.6]);add(e,sph(.05,10,8),p,[.02,.25,0],[0,0,0],[1,2.6,.4],0)}
  add(b,sph(.12,12,8),w,[-.42,.45,0]);add(b,tor(.2,.025),Mg('#fff6a8',.8),[0,1.25,0],[Math.PI/2,0,0],[1,1,1],0);
  emitter(g,{n:14,color:'#e9e4ff',size:.16,area:.7,h:1.6,sp:.5,sway:.08});glow(g,'#d8d0ff',2,[0,.6,0],.3);
  ticks.push(t=>{const k=Math.abs(Math.sin(t*4));b.position.y=k*.3});return g}
const MOBDES={
  brotin:()=>buildBrotin(false),dorado:()=>buildBrotin(true),grillon:buildGrillon,seton:buildSeton,
  escaram:buildBeetle,golem:()=>buildGolem(),zahrek:()=>buildGolem({s:1.5,c:'#e6c48f',dk:'#b8864a',core:'#ffcc33',eye:'#ff8a3d',sun:1}),
  cristal:buildCrystalBrotin,murcuarzo:()=>buildBat({c:'#7fd6ff',w:'#bff0ff',eye:'#ffffff',prism:1}),lyra:()=>buildGolem({s:1.35,crystal:1,dk:'#4a78a8',core:'#e9f7ff',eye:'#bff6ff'}),
  marea:()=>buildTide(),medusa:buildJelly,thalass:()=>buildTide({s:1.6,c:'#1d4f5a',boss:1}),lunar:buildMoonRabbit,
  lobo:()=>buildWolf({c:'#8d939e',eye:'#ffd34a'}),
  alfa:()=>buildWolf({c:'#4a4e5e',belly:'#8a8f9a',eye:'#ff2a2a',eyeGlow:1,mane:1,scar:1,s:1.6}),
  murci:buildBat,esque:()=>buildSkel(),varkh:()=>buildSkel({s:1.55,crown:1,big:1,eye:'#c38bff'}),
};
const HAB={pradera:['#3f6e48','#16241c'],bosque:['#25503b','#0d1b17'],cripta:['#3b2a5c','#120c1f'],desierto:['#a8743a','#2a1a0c'],gruta:['#1d3550','#0b1424'],templo:['#123a44','#06161c']};

/* ================= Modelo anime (VRoid / VRM) ================= */
/* Cada clase carga su propio personaje VRoid (VRM 0.0) desde modelos/<clase>.vrm.
   Si no existe, usa el de su clase base y, si tampoco, el modelo genérico base-anime.vrm. */
let VR=null,VRCUSTOM=false,gear=[],VB={},VMATS={};const VFILE={},VCLS={},VREADY={};
const BONES=['hips','spine','chest','upperChest','neck','head','rightUpperArm','rightLowerArm','rightHand','leftUpperArm','leftLowerArm','leftHand','rightLowerLeg','leftLowerLeg','rightUpperLeg','leftUpperLeg'];
const BASE_VRM='modelos/base-anime.vrm';
// Los nombres de material de VRoid Studio vienen como "N00_000_00_Body_00_SKIN (Instance)": se reducen a "Body", "Tops", etc.
const MATKEYS=['FaceMouth','EyeWhite','FaceEyeline','FaceEyelash','FaceBrow','EyeIris','EyeHighlight','EyeExtra','HairBack','Hair','Face','Body','Bottoms','Tops','Shoes','Accessory'];
function matKey(n){const s=n.replace(/\s*\(Instance\)/g,'');if(MATKEYS.includes(s))return s;
  for(const k of MATKEYS)if(new RegExp('(^|_)'+k+'(_|\\d|$)').test(s))return k;return /HAIR/i.test(s)?'Hair':s}
function loadVRMFile(url){return VFILE[url]||(VFILE[url]=new Promise((res,rej)=>new T.GLTFLoader().load(url,gl=>{THREE_VRM.VRMUtils.removeUnnecessaryJoints(gl.scene);
    THREE_VRM.VRM.from(gl).then(v=>{const mats={},bones={};
      v.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.frustumCulled=false;(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(!m.name)return;const k=matKey(m.name);(mats[k]=mats[k]||[]).push(m)})}
        if(o.name==='vrmColliderSphere')o.visible=false});
      for(const b of BONES)bones[b]=v.humanoid.getBoneNode(b);res({v,mats,bones,custom:url!==BASE_VRM&&!url.startsWith('/_blob/')})},rej)},undefined,rej)).catch(e=>{delete VFILE[url];throw e}))}
function loadVRM(cls){const sx=(typeof st!=='undefined'&&st.o.sexo)||'h',id=cls+'|'+sx;if(VCLS[id])return VCLS[id];
  const a=ADV[id],own=[cls].concat(a?[a.base]:[]).flatMap(k=>['modelos/'+k+'_'+sx+'.vrm'].concat(sx==='h'?['modelos/'+k+'.vrm']:[])).concat(sx==='h'?['modelos/guardian.vrm']:[]);
  const local=location.protocol==='file:'||/localhost|127\.0\.0\.1/.test(location.hostname);
  const urls=own.concat(local?[]:['/_blob/1591f9f61013ee4799825851882c590d'],[BASE_VRM]);
  return VCLS[id]=new Promise((res,rej)=>{const go=i=>loadVRMFile(urls[i]).then(e=>{VREADY[id]=e;res(e)},e=>i+1<urls.length?go(i+1):(delete VCLS[id],rej(e)));go(0)})}
// Tamaño de cabeza del modelo comparado con el base (los personajes de 5 cabezas la tienen ~1,5 veces más grande):
// todo lo que va en la cabeza se escala con esto para que calce en cualquier VRM.
let VHK=1;
function headK(e){if(e.hk)return e.hk;let top=0;const hb=e.bones.head;e.v.scene.updateMatrixWorld(true);
  const y=e.v.scene.worldToLocal(hb.getWorldPosition(new T.Vector3())).y;
  // Punto más alto de los vértices que mueve la cabeza (pelo incluido); la caja de la malla no sirve porque VRoid comparte buffers entre prendas.
  const VR0=VR;VR=e.v;e.v.scene.traverse(n=>{if(!n.isSkinnedMesh||!n.geometry.index)return;const dom=domBones(n),P=n.geometry.attributes.position.array,idx=n.geometry.index.array;
    for(let i=0;i<idx.length;i++){const v=idx[i];if(dom[v]==='head'&&P[v*3+1]>top)top=P[v*3+1]}});VR=VR0;
  return e.hk=top>y?Math.min(2.4,Math.max(.8,(top-y)/.23)):1}
function useVRM(e){VR=e.v;VB=e.bones;VMATS=e.mats;VRCUSTOM=e.custom;VHK=headK(e)}
function tint(name,hex,k=1){const c=new T.Color(hex);for(const m of VMATS[name]||[]){if(m.color&&m.color.set)m.color.set(Math.min(1.6,c.r*k),Math.min(1.6,c.g*k),Math.min(1.6,c.b*k),1);
  if(m.shadeColor&&m.shadeColor.set)m.shadeColor.set(c.r*k*.62,c.g*k*.62,c.b*k*.66,1)}}
function hairVis(v){for(const n of['Hair','HairBack'])for(const m of VMATS[n]||[])m.visible=v}
function onBone(b,pos=[0,0,0],rot=[0,0,0]){const w=new T.Group();const i=grp(w,pos,rot);VB[b].add(w);gear.push(w);return i}
// Los VRM 0.0 miran hacia -Z: OB gira media vuelta para que todo se escriba con +Z = frente del personaje.
function OB(b,pos=[0,0,0],rot=[0,0,0]){return grp(onBone(b,[-pos[0],pos[1],-pos[2]],[0,Math.PI,0]),[0,0,0],rot)}
function clearGear(){for(const w of gear){w.parent&&w.parent.remove(w);w.traverse(n=>{if(n.isMesh&&n.geometry)n.geometry.dispose()})}gear=[]}
const ol=.008;
function vrmPose(){for(const b of BONES)VB[b]&&VB[b].rotation.set(0,0,0);
  VB.rightUpperArm.rotation.set(0,.35,-1.2);VB.rightLowerArm.rotation.set(0,.75,0);VB.leftUpperArm.rotation.set(0,-.2,1.22);VB.leftLowerArm.rotation.set(0,-.45,0)}

/* ================= Texturas pintadas =================
   El detalle chico (láminas, remaches, costuras, bordados, grabados) va pintado en la textura;
   la geometría solo da la forma grande. Todo se dibuja por código y se cachea por combinación de colores. */
const TEXC={};
function ptex(key,w,h,fn){if(TEXC[key])return TEXC[key];const t=canvasTex(w,h,fn);t.wrapS=T.RepeatWrapping;t.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());return TEXC[key]=t}
const shade=(hex,k)=>{const c=new T.Color(hex);if(k>1)c.lerp(new T.Color('#ffffff'),Math.min(1,k-1));else c.multiplyScalar(k);return'#'+c.getHexString()};
function vgrad(g,x,y,w,h,a,b){const r=g.createLinearGradient(0,y,0,y+h);r.addColorStop(0,a);r.addColorStop(1,b);g.fillStyle=r;g.fillRect(x,y,w,h)}
function rivet(g,x,y,r,col){g.fillStyle='rgba(0,0,0,.45)';g.beginPath();g.arc(x+r*.25,y+r*.35,r,0,7);g.fill();
  const q=g.createRadialGradient(x-r*.3,y-r*.3,r*.1,x,y,r);q.addColorStop(0,shade(col,1.6));q.addColorStop(.6,col);q.addColorStop(1,shade(col,.5));g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
// Ribete horizontal con relieve: luz arriba, sombra abajo y una línea fina (ribete doble desde el escalón 1).
function trim(g,y,h,w,col,tier=0){const r=g.createLinearGradient(0,y,0,y+h);r.addColorStop(0,shade(col,1.45));r.addColorStop(.45,col);r.addColorStop(1,shade(col,.5));g.fillStyle=r;g.fillRect(0,y,w,h);
  g.fillStyle='rgba(20,14,24,.55)';g.fillRect(0,y,w,2);g.fillRect(0,y+h-2,w,2);g.fillStyle='rgba(255,255,255,.55)';g.fillRect(0,y+3,w,1.5);
  if(tier>=1){g.fillStyle=shade(col,.45);g.fillRect(0,y+h*.5-1,w,2)}}
function vtrim(g,x,y,w,h,col){const r=g.createLinearGradient(x,0,x+w,0);r.addColorStop(0,shade(col,.55));r.addColorStop(.35,shade(col,1.45));r.addColorStop(1,shade(col,.5));g.fillStyle=r;g.fillRect(x,y,w,h);g.fillStyle='rgba(20,14,24,.5)';g.fillRect(x,y,2,h);g.fillRect(x+w-2,y,2,h)}
// Costura punteada (cuero y tela).
function stitch(g,x0,y0,x1,y1,col,dash=7){g.save();g.setLineDash([dash,dash*.7]);g.lineWidth=2;g.strokeStyle='rgba(0,0,0,.35)';g.beginPath();g.moveTo(x0+1,y0+1.5);g.lineTo(x1+1,y1+1.5);g.stroke();g.strokeStyle=col;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();g.restore()}
// Junta entre placas: línea oscura y luz justo debajo (así se lee como lámina superpuesta).
function seamH(g,y,x0,x1,col){g.fillStyle=shade(col,.35);g.fillRect(x0,y,x1-x0,3);g.fillStyle=shade(col,1.55);g.fillRect(x0,y+3,x1-x0,2);vgrad(g,x0,y+5,x1-x0,14,'rgba(255,255,255,.18)','rgba(255,255,255,0)')}
function scratches(g,w,h,n,a=.12){g.lineWidth=1;for(let i=0;i<n;i++){const x=Math.random()*w,y=Math.random()*h,l=4+Math.random()*14,t=Math.random()*3;g.strokeStyle=`rgba(255,255,255,${a*Math.random()})`;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(t)*l,y+Math.sin(t)*l);g.stroke()}}
function noise(g,w,h,n,a=.06){for(let i=0;i<n;i++){g.fillStyle=Math.random()<.5?`rgba(0,0,0,${a})`:`rgba(255,255,255,${a*.7})`;g.fillRect(Math.random()*w,Math.random()*h,2+Math.random()*3,2+Math.random()*3)}}
// Filigrana grabada: espiral con hojas (aparece desde el escalón Épico).
function filigree(g,x,y,s,dir,col){g.save();g.translate(x,y);g.scale(dir,1);g.lineCap='round';
  for(const[c,lw,o]of[['rgba(0,0,0,.45)',s*.13,1.5],[col,s*.09,0]]){g.strokeStyle=c;g.lineWidth=lw;g.save();g.translate(o,o);g.beginPath();
    for(let t=0;t<=Math.PI*3.2;t+=.12){const r=s*(1-t/(Math.PI*3.6));const px=Math.cos(t)*r,py=Math.sin(t)*r*.8;t?g.lineTo(px,py):g.moveTo(px,py)}g.stroke();
    g.beginPath();g.moveTo(s,0);g.quadraticCurveTo(s*1.6,-s*.9,s*2.3,-s*.2);g.moveTo(s*1.4,-s*.45);g.quadraticCurveTo(s*1.9,s*.4,s*2.5,s*.5);g.stroke();
    g.beginPath();g.ellipse(s*1.85,-s*.72,s*.25,s*.1,-.6,0,7);g.stroke();g.restore()}g.restore()}
function gem(g,x,y,r,col){g.fillStyle=shade('#d9a93a',.6);g.beginPath();g.arc(x,y,r*1.35,0,7);g.fill();const q=g.createRadialGradient(x-r*.3,y-r*.4,r*.1,x,y,r);q.addColorStop(0,'#ffffff');q.addColorStop(.35,shade(col,1.3));q.addColorStop(1,shade(col,.45));g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
// Motivo de clase bordado o grabado.
function motif(g,k,x,y,s,col){g.save();g.translate(x,y);g.fillStyle=col;g.strokeStyle=col;g.lineWidth=s*.18;g.lineCap='round';g.beginPath();
  if(k==='cross'){g.fillRect(-s*.15,-s,s*.3,s*2);g.fillRect(-s*.7,-s*.45,s*1.4,s*.3)}
  else if(k==='sun'){g.arc(0,0,s*.4,0,7);g.fill();for(let i=0;i<8;i++){const a=i*Math.PI/4;g.moveTo(Math.cos(a)*s*.55,Math.sin(a)*s*.55);g.lineTo(Math.cos(a)*s,Math.sin(a)*s)}g.stroke()}
  else if(k==='star'){for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?s*.4:s;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.fill()}
  else if(k==='flame'){g.moveTo(0,s);g.bezierCurveTo(s,s*.3,s*.2,-s*.2,0,-s);g.bezierCurveTo(-s*.1,-s*.3,-s*.9,s*.1,0,s);g.fill()}
  else if(k==='gear'){g.arc(0,0,s*.55,0,7);g.stroke();for(let i=0;i<8;i++){g.save();g.rotate(i*Math.PI/4);g.fillRect(-s*.13,-s,s*.26,s*.32);g.restore()}}
  else if(k==='rune'){g.moveTo(-s*.4,-s);g.lineTo(-s*.4,s);g.moveTo(-s*.4,-s*.2);g.lineTo(s*.5,-s);g.moveTo(-s*.4,0);g.lineTo(s*.5,s);g.stroke()}
  else if(k==='leaf'){g.ellipse(0,0,s*.4,s,0,0,7);g.fill();g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=s*.08;g.beginPath();g.moveTo(0,-s);g.lineTo(0,s);g.stroke()}
  else if(k==='fang'){g.moveTo(-s*.6,-s);g.lineTo(0,s);g.lineTo(s*.6,-s);g.quadraticCurveTo(0,-s*.4,-s*.6,-s);g.fill()}
  else if(k==='wave'){for(let i=0;i<2;i++){g.moveTo(-s,i*s*.6-s*.2);g.bezierCurveTo(-s*.5,i*s*.6-s*.9,s*.5,i*s*.6+s*.4,s,i*s*.6-s*.3)}g.stroke()}
  else if(k==='eye'){g.ellipse(0,0,s,s*.5,0,0,7);g.stroke();g.beginPath();g.arc(0,0,s*.28,0,7);g.fill()}
  else if(k==='skull'){g.arc(0,-s*.15,s*.65,0,7);g.fill();g.fillRect(-s*.35,s*.25,s*.7,s*.45);g.fillStyle='rgba(0,0,0,.6)';g.beginPath();g.arc(-s*.25,-s*.15,s*.17,0,7);g.arc(s*.25,-s*.15,s*.17,0,7);g.fill()}
  else{g.moveTo(0,-s);g.lineTo(s*.6,0);g.lineTo(0,s);g.lineTo(-s*.6,0);g.fill()}
  g.restore()}
const MOTIF={guardian:'cross',paladin:'sun',berserker:'fang',runico:'rune',arcanista:'star',elemental:'flame',brujo:'skull',crono:'gear',
  rastreador:'leaf',franco:'leaf',sombra:'diamond',bestias:'fang',clerigo:'cross',sumo:'sun',oraculo:'eye',luchador:'diamond',monje:'sun',campeon:'sun',danzante:'wave',dragon:'wave'};
const pk=p=>[p.metal,p.gold,p.cloth,p.leather,p.acc,p.tier,p.motif].join();

// --- placas (pesada) ---
// Torso: el centro del lienzo (x=512) es el frente; los lados (256 y 768) llevan correas; arriba el cuello, abajo la cintura.
function texPlate(p){return ptex('plate'+pk(p),1024,512,(g,w,h)=>{const m=p.metal;
  vgrad(g,0,0,w,h,shade(m,1.15),shade(m,.55));
  // peto delantero con borde y quilla
  g.save();g.beginPath();g.moveTo(296,18);g.lineTo(728,18);g.lineTo(736,250);g.quadraticCurveTo(512,345,288,250);g.closePath();
  const r=g.createLinearGradient(0,18,0,330);r.addColorStop(0,shade(m,1.45));r.addColorStop(.6,shade(m,1.05));r.addColorStop(1,shade(m,.7));g.fillStyle=r;g.fill();
  g.lineWidth=7;g.strokeStyle=shade(m,.38);g.stroke();g.clip();g.lineWidth=3;g.strokeStyle='rgba(255,255,255,.55)';g.beginPath();g.moveTo(300,26);g.lineTo(724,26);g.stroke();
  const q=g.createLinearGradient(490,0,534,0);q.addColorStop(0,shade(m,.62));q.addColorStop(.42,shade(m,1.7));q.addColorStop(.58,shade(m,1.35));q.addColorStop(1,shade(m,.55));g.fillStyle=q;g.fillRect(490,18,44,320);
  // brillo diagonal pintado
  g.fillStyle='rgba(255,255,255,.16)';g.beginPath();g.moveTo(330,30);g.lineTo(400,30);g.lineTo(340,240);g.lineTo(310,230);g.fill();g.beginPath();g.moveTo(600,30);g.lineTo(640,30);g.lineTo(590,200);g.lineTo(572,196);g.fill();
  if(p.tier>=2){filigree(g,420,120,34,-1,shade(p.gold,1.1));filigree(g,604,120,34,1,shade(p.gold,1.1));filigree(g,430,230,22,-1,shade(p.gold,1.1));filigree(g,594,230,22,1,shade(p.gold,1.1))}
  g.restore();
  // remaches del borde del peto
  for(let i=0;i<7;i++){const t=i/6;rivet(g,300+t*424,44,6,shade(m,1.2))}
  for(const x of[312,712])for(let y=80;y<240;y+=40)rivet(g,x,y,5.5,shade(m,1.2));
  // láminas del abdomen, que se superponen hacia abajo
  for(let i=0;i<3;i++){const y=322+i*52;vgrad(g,150,y,724,52,shade(m,1.25),shade(m,.62));seamH(g,y,150,874,m);
    for(let x=180;x<860;x+=p.tier>=1?62:124)rivet(g,x,y+16,5,shade(m,1.25))}
  // espaldar: placa más lisa con su junta vertical
  for(const x0 of[0,874]){vgrad(g,x0,18,150,h-18,shade(m,1.05),shade(m,.5))}seamH(g,250,0,150,m);seamH(g,250,874,w,m);
  // correas laterales de cuero con hebilla
  for(const x of[238,786]){vgrad(g,x-18,40,36,h-60,shade(p.leather,1.2),shade(p.leather,.7));stitch(g,x-13,44,x-13,h-24,shade(p.leather,1.6),6);stitch(g,x+13,44,x+13,h-24,shade(p.leather,1.6),6);
    g.lineWidth=6;g.strokeStyle=shade(p.gold,.55);g.strokeRect(x-24,150,48,40);g.lineWidth=3.5;g.strokeStyle=shade(p.gold,1.35);g.strokeRect(x-24,150,48,40);g.fillStyle=shade(p.gold,1.2);g.fillRect(x-3,146,6,48)}
  if(p.tier>=3)gem(g,512,70,16,p.acc);
  motif(g,p.motif,512,180,26,'rgba(0,0,0,.18)');
  trim(g,0,22,w,p.gold,p.tier);trim(g,h-26,26,w,p.gold,p.tier);
  scratches(g,w,h,140);noise(g,w,h,600,.04)})}
// Malla de anillos para brazos y muslos.
function texMail(p){return ptex('mail'+pk(p),512,256,(g,w,h)=>{const m=shade(p.metal,.8);g.fillStyle=shade(m,.35);g.fillRect(0,0,w,h);
  for(let y=6,r=0;y<h+10;y+=9,r++)for(let x=(r%2)*7;x<w+10;x+=14){g.lineWidth=2.6;g.strokeStyle=shade(m,.75);g.beginPath();g.arc(x,y,6,0,7);g.stroke();g.lineWidth=1.4;g.strokeStyle=shade(m,1.55);g.beginPath();g.arc(x,y,6,Math.PI*1.1,Math.PI*1.75);g.stroke()}
  vgrad(g,0,0,w,h,'rgba(255,255,255,.12)','rgba(0,0,0,.25)');trim(g,0,18,w,p.leather);stitch(g,0,9,w,9,shade(p.leather,1.7),5)})}
// Brazal: arriba (muñeca) ribete y láminas; abajo (codo) cuero acolchado.
function texVambrace(p){return ptex('vamb'+pk(p),512,256,(g,w,h)=>{const m=p.metal;vgrad(g,0,0,w,h,shade(m,1.3),shade(m,.6));
  for(let i=0;i<3;i++)seamH(g,30+i*42,0,w,m);for(let x=20;x<w;x+=64){rivet(g,x,50,5,shade(m,1.2));rivet(g,x+32,92,5,shade(m,1.2))}
  g.fillStyle='rgba(255,255,255,.2)';g.fillRect(0,140,w,6);if(p.tier>=2){for(let x=60;x<w;x+=128)filigree(g,x,180,18,x%256?1:-1,shade(p.gold,1.1))}
  vgrad(g,0,h-44,w,44,shade(p.leather,1.1),shade(p.leather,.6));stitch(g,0,h-40,w,h-40,shade(p.leather,1.7),6);trim(g,0,24,w,p.gold,p.tier);scratches(g,w,h,60)})}
function texGauntlet(p){return ptex('gaunt'+pk(p),256,256,(g,w,h)=>{const m=p.metal;vgrad(g,0,0,w,h,shade(m,1.2),shade(m,.55));
  for(let y=40;y<h;y+=38)seamH(g,y,0,w,m);for(let x=16;x<w;x+=42)rivet(g,x,24,4,shade(m,1.3));trim(g,h-16,16,w,p.leather)})}
// Gambesón acolchado: rombos cosidos y un poco de volumen en cada uno.
function texQuilt(p){return ptex('quilt'+pk(p),512,512,(g,w,h)=>{const c=p.dark;g.fillStyle=c;g.fillRect(0,0,w,h);const s=48;
  for(let y=-s;y<h+s;y+=s)for(let x=-s;x<w+s;x+=s){const q=g.createRadialGradient(x+s/2-8,y+s/2-8,2,x+s/2,y+s/2,s*.7);q.addColorStop(0,shade(c,1.45));q.addColorStop(1,shade(c,.75));g.fillStyle=q;g.beginPath();g.moveTo(x+s/2,y);g.lineTo(x+s,y+s/2);g.lineTo(x+s/2,y+s);g.lineTo(x,y+s/2);g.fill()}
  for(let k=-h;k<w+h;k+=s){stitch(g,k,0,k+h,h,shade(c,1.8),5);stitch(g,k,h,k+h,0,shade(c,1.8),5)}trim(g,h-22,22,w,p.gold,p.tier)})}
// Greba: frente con rodillera grabada, lados con correas, atrás cuero.
function texGreave(p){return ptex('greave'+pk(p),512,512,(g,w,h)=>{const m=p.metal;vgrad(g,0,0,w,h,shade(p.leather,.9),shade(p.leather,.55));
  g.save();g.beginPath();g.moveTo(150,0);g.lineTo(362,0);g.lineTo(376,h);g.lineTo(136,h);g.closePath();const r=g.createLinearGradient(136,0,376,0);r.addColorStop(0,shade(m,.6));r.addColorStop(.45,shade(m,1.5));r.addColorStop(.55,shade(m,1.2));r.addColorStop(1,shade(m,.55));g.fillStyle=r;g.fill();g.lineWidth=6;g.strokeStyle=shade(m,.35);g.stroke();g.restore();
  g.fillStyle=shade(m,1.3);g.beginPath();g.ellipse(256,70,96,70,0,0,7);g.fill();g.lineWidth=5;g.strokeStyle=shade(m,.4);g.stroke();g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.ellipse(236,50,50,22,-.3,0,7);g.fill();
  if(p.tier>=2)filigree(g,256,72,22,1,shade(p.gold,1.1));else rivet(g,256,70,9,shade(p.gold,1.1));
  for(let i=0;i<3;i++)seamH(g,170+i*100,150,362,m);for(const x of[60,452]){vgrad(g,x-16,150,32,30,shade(p.leather,1.3),shade(p.leather,.8));g.lineWidth=4;g.strokeStyle=shade(p.gold,1.2);g.strokeRect(x-20,152,40,26);vgrad(g,x-16,340,32,30,shade(p.leather,1.3),shade(p.leather,.8));g.strokeRect(x-20,342,40,26)}
  trim(g,0,18,w,p.gold,p.tier);trim(g,h-18,18,w,p.gold);scratches(g,w,h,60)})}
function texSabaton(p){return ptex('sab'+pk(p),256,256,(g,w,h)=>{const m=p.metal;vgrad(g,0,0,w,h,shade(m,1.25),shade(m,.5));for(let y=30;y<h;y+=44)seamH(g,y,0,w,m);for(let x=20;x<w;x+=50)rivet(g,x,18,4,shade(m,1.2));trim(g,0,12,w,p.gold)})}

// --- cuero (ligera) ---
// Jubón: placas de cuero cosidas, cordones al frente, correa cruzada con hebillas, cinturón.
function texLeather(p){return ptex('leath'+pk(p),1024,512,(g,w,h)=>{const L=p.leather;vgrad(g,0,0,w,h,shade(L,1.15),shade(L,.6));
  for(const[x0,x1]of[[330,500],[524,694]]){vgrad(g,x0,30,x1-x0,h-100,shade(L,1.3),shade(L,.75));stitch(g,x0+8,36,x0+8,h-74,shade(L,1.9));stitch(g,x1-8,36,x1-8,h-74,shade(L,1.9));stitch(g,x0+8,h-74,x1-8,h-74,shade(L,1.9))}
  g.lineWidth=4;g.strokeStyle=shade(p.cloth,1.2);for(let y=50;y<h-90;y+=34){g.beginPath();g.moveTo(500,y);g.lineTo(524,y+34);g.moveTo(524,y);g.lineTo(500,y+34);g.stroke();rivet(g,500,y,3.5,shade(p.gold,1.1));rivet(g,524,y,3.5,shade(p.gold,1.1))}
  vgrad(g,0,30,w,60,shade(p.cloth,1),shade(p.cloth,.65));stitch(g,0,88,w,88,shade(p.cloth,1.7));
  // correa cruzada (del hombro al costado) con hebillas
  g.save();g.translate(512,h/2);g.rotate(-.62);vgrad(g,-560,-20,1120,40,shade('#4a3222',1.2),shade('#4a3222',.7));stitch(g,-560,-14,560,-14,'#c9a777',6);stitch(g,-560,14,560,14,'#c9a777',6);
  for(const x of[-150,120]){g.lineWidth=5;g.strokeStyle=shade(p.gold,1.3);g.strokeRect(x-18,-24,36,48)}for(const x of[-60,20])rivet(g,x,0,6,shade(p.gold,1.2));g.restore();
  vgrad(g,0,h-64,w,40,shade('#3b2618',1.2),shade('#3b2618',.7));for(const x of[512,250,774]){g.lineWidth=6;g.strokeStyle=shade(p.gold,1.3);g.strokeRect(x-22,h-70,44,52)}
  motif(g,p.motif,415,200,24,shade(L,.6));trim(g,0,24,w,p.acc,p.tier);trim(g,h-22,22,w,p.acc,p.tier);noise(g,w,h,900,.06);scratches(g,w,h,80,.08)})}
function texBracer(p){return ptex('brac'+pk(p),512,256,(g,w,h)=>{const L=p.leather;vgrad(g,0,0,w,h,shade(L,1.2),shade(L,.6));
  for(let x=0;x<w;x+=64){stitch(g,x+4,30,x+4,h-30,shade(L,1.9),5)}g.lineWidth=4;g.strokeStyle=shade(p.cloth,1.2);for(let x=20;x<w;x+=64){g.beginPath();g.moveTo(x,60);g.lineTo(x+40,100);g.moveTo(x+40,60);g.lineTo(x,100);g.stroke()}
  for(let x=32;x<w;x+=64)rivet(g,x,170,5,shade(p.gold,1.1));trim(g,0,22,w,p.acc,p.tier);trim(g,h-22,22,w,p.acc);noise(g,w,h,300,.06)})}
function texBoots(p){return ptex('boot'+pk(p),512,512,(g,w,h)=>{const L=shade(p.leather,.85);vgrad(g,0,0,w,h,shade(L,1.2),shade(L,.55));
  vgrad(g,0,0,w,70,shade(L,1.5),shade(L,.9));stitch(g,0,66,w,66,shade(L,2),6);for(const y of[150,280]){vgrad(g,0,y,w,30,shade('#3b2618',1.2),shade('#3b2618',.7));for(const x of[256,0])rivet(g,x+18,y+15,7,shade(p.gold,1.2))}
  stitch(g,256,80,256,h,shade(L,1.9),6);trim(g,0,16,w,p.acc,p.tier);noise(g,w,h,400,.06)})}
function texPants(p){return ptex('pants'+pk(p),512,512,(g,w,h)=>{const c=p.dark;vgrad(g,0,0,w,h,shade(c,1.25),shade(c,.75));for(const x of[0,256])stitch(g,x+4,0,x+4,h,shade(c,1.8),6);
  for(let i=0;i<12;i++){g.strokeStyle='rgba(0,0,0,.12)';g.lineWidth=6;g.beginPath();const x=Math.random()*w;g.moveTo(x,Math.random()*h);g.quadraticCurveTo(x+20,h/2,x+6,h);g.stroke()}trim(g,h-18,18,w,p.acc);noise(g,w,h,500,.05)})}

// --- túnica (mágica) ---
// Abertura delantera con dos bandas bordadas, cuello, fajín y dobladillo con el motivo de la clase.
function texRobe(p){return ptex('robe'+pk(p),1024,512,(g,w,h)=>{const c=p.cloth;vgrad(g,0,0,w,h,shade(c,1.2),shade(c,.7));
  for(let i=0;i<18;i++){const x=i*57+Math.random()*20;const r=g.createLinearGradient(x-14,0,x+14,0);r.addColorStop(0,'rgba(0,0,0,0)');r.addColorStop(.5,'rgba(0,0,0,.16)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(x-14,60,28,h)}
  for(const x of[452,532]){vtrim(g,x,0,40,h,p.gold);for(let y=60;y<h-40;y+=56)motif(g,p.motif,x+20,y,11,shade(p.acc,.9))}
  g.fillStyle='rgba(0,0,0,.25)';g.fillRect(492,0,40,h);
  vgrad(g,0,0,w,60,shade(p.acc,1.2),shade(p.acc,.7));for(let x=30;x<w;x+=60)motif(g,p.motif,x,30,13,shade(p.gold,1.2));trim(g,56,10,w,p.gold);
  vgrad(g,0,h-120,w,56,shade(p.acc,1.15),shade(p.acc,.65));stitch(g,0,h-116,w,h-116,shade(p.gold,1.3),6);stitch(g,0,h-68,w,h-68,shade(p.gold,1.3),6);
  if(p.tier>=2)for(let x=120;x<w;x+=200){filigree(g,x,200,26,1,shade(p.gold,1.05));filigree(g,x+70,330,20,-1,shade(p.gold,1.05))}
  if(p.tier>=3)gem(g,512,h-92,15,p.acc);trim(g,h-24,24,w,p.gold,p.tier);noise(g,w,h,700,.04)})}
function texSleeve(p,kind){return ptex('slv'+kind+pk(p),512,256,(g,w,h)=>{const c=kind==='gi'?shade(p.cloth,1.05):kind==='under'?p.dark:p.cloth;vgrad(g,0,0,w,h,shade(c,1.2),shade(c,.7));
  for(let i=0;i<8;i++){const y=40+i*26;g.strokeStyle='rgba(0,0,0,.12)';g.lineWidth=5;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(w*.3,y+14,w*.6,y-10,w,y+6);g.stroke()}
  if(kind==='robe'){vgrad(g,0,0,w,46,shade(p.acc,1.2),shade(p.acc,.7));for(let x=24;x<w;x+=56)motif(g,p.motif,x,22,10,shade(p.gold,1.2));trim(g,44,8,w,p.gold)}
  else trim(g,0,18,w,kind==='gi'?shade(p.cloth,.6):p.acc);noise(g,w,h,300,.05)})}

// --- gi (marcial) ---
function texGi(p){return ptex('gi'+pk(p),1024,512,(g,w,h)=>{const c=p.cloth;vgrad(g,0,0,w,h,shade(c,1.2),shade(c,.72));
  g.globalAlpha=.08;g.strokeStyle='#000';g.lineWidth=1;for(let x=0;x<w;x+=6){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}for(let y=0;y<h;y+=6){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}g.globalAlpha=1;
  const lap=(x0,x1,y1,col)=>{g.save();g.beginPath();g.moveTo(x0-34,0);g.lineTo(x0+34,0);g.lineTo(x1+30,y1);g.lineTo(x1-30,y1);g.closePath();const r=g.createLinearGradient(x0-34,0,x0+34,0);r.addColorStop(0,shade(col,.7));r.addColorStop(.5,shade(col,1.3));r.addColorStop(1,shade(col,.7));g.fillStyle=r;g.fill();g.lineWidth=3;g.strokeStyle='rgba(0,0,0,.4)';g.stroke();g.restore();stitch(g,x0-20,4,x1-16,y1-6,shade(col,1.8),6)};
  const L=p.tier>=1?p.gold:shade(c,.45);lap(640,470,h*.72,L);g.fillStyle='rgba(0,0,0,.18)';g.beginPath();g.moveTo(600,0);g.lineTo(470,h*.72);g.lineTo(440,h*.72);g.lineTo(560,0);g.fill();lap(384,560,h*.66,L);
  for(let i=0;i<14;i++){const x=Math.random()*w,y=120+Math.random()*(h-200);g.strokeStyle='rgba(0,0,0,.14)';g.lineWidth=5;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+30,y+40,x+10,y+90);g.stroke()}
  motif(g,p.motif,180,200,40,'rgba(0,0,0,.2)');noise(g,w,h,600,.04)})}
function texBandage(p){return ptex('band'+pk(p),256,256,(g,w,h)=>{g.fillStyle='#eadfc8';g.fillRect(0,0,w,h);for(let y=-w;y<h+w;y+=22){g.fillStyle='rgba(0,0,0,.18)';g.beginPath();g.moveTo(0,y);g.lineTo(w,y+40);g.lineTo(w,y+43);g.lineTo(0,y+3);g.fill();g.fillStyle='rgba(255,255,255,.5)';g.beginPath();g.moveTo(0,y+4);g.lineTo(w,y+44);g.lineTo(w,y+46);g.lineTo(0,y+6);g.fill()}noise(g,w,h,250,.06)})}

/* ================= Cáscaras que calzan =================
   Se toman los triángulos de la ropa del propio modelo en una zona (según el hueso que los mueve),
   se inflan unos milímetros y se pintan con la textura. Calzan en cualquier VRM y se doblan con el cuerpo. */
const HUM=new Set(['hips','spine','chest','upperChest','neck','head','leftShoulder','rightShoulder','leftUpperArm','leftLowerArm','leftHand','rightUpperArm','rightLowerArm','rightHand','leftUpperLeg','leftLowerLeg','leftFoot','leftToes','rightUpperLeg','rightLowerLeg','rightFoot','rightToes']);
function domBones(mesh){const g=mesh.geometry;if(g.userData.dom)return g.userData.dom;const names=new Map();
  for(const k of HUM){const n=VR.humanoid.getBoneNode(k);if(n)names.set(n,k)}
  const bn=mesh.skeleton.bones.map(b=>{let n=b;while(n&&!names.has(n))n=n.parent;return n?names.get(n):'?'});
  const si=g.attributes.skinIndex.array,sw=g.attributes.skinWeight.array,cnt=si.length/4,dom=new Array(cnt);
  for(let i=0;i<cnt;i++){let bi=si[i*4],bw=sw[i*4];for(let c=1;c<4;c++)if(sw[i*4+c]>bw){bw=sw[i*4+c];bi=si[i*4+c]}dom[i]=bn[bi]}return g.userData.dom=dom}
function findMesh(re){let f=null;VR.scene.traverse(n=>{if(!f&&n.isSkinnedMesh&&[].concat(n.material).some(m=>re.test(m.name)&&!/Outline/.test(m.name)))f=n});return f}
const OUTSK=new T.MeshBasicMaterial({color:0x17121f,side:T.BackSide,skinning:true});
function shell(re,bones,{off=.01,map,axis='y',rep=1,any=0}={}){const src=findMesh(re);if(!src)return null;
  const g=src.geometry,dom=domBones(src),set=new Set(bones),gr=g.groups[0]||{start:0,count:g.index.count},idx=g.index.array;
  const P=g.attributes.position.array,N=g.attributes.normal.array,SI=g.attributes.skinIndex.array,SW=g.attributes.skinWeight.array;
  const tris=[];for(let i=gr.start;i<gr.start+gr.count;i+=3){const a=idx[i],b=idx[i+1],c=idx[i+2];if((set.has(dom[a])+set.has(dom[b])+set.has(dom[c]))>=(any?1:2))tris.push(a,b,c)}
  if(!tris.length)return null;
  // eje del cilindro para las UV: vertical (torso, piernas, pies) o a lo largo del brazo (x)
  let cx=0,cy=0,cz=0,lo=1e9,hi=-1e9;const uniq=[...new Set(tris)];for(const v of uniq){cx+=P[v*3];cy+=P[v*3+1];cz+=P[v*3+2]}cx/=uniq.length;cy/=uniq.length;cz/=uniq.length;
  const ax=v=>axis==='x'?Math.abs(P[v*3]):P[v*3+1];for(const v of uniq){const a=ax(v);lo=Math.min(lo,a);hi=Math.max(hi,a)}
  const U=v=>axis==='x'?Math.atan2(P[v*3+2]-cz,P[v*3+1]-cy)/(Math.PI*2)+.5:Math.atan2(P[v*3]-cx,-(P[v*3+2]-cz))/(Math.PI*2)+.5;
  const V=v=>{const t=(ax(v)-lo)/(hi-lo||1);return axis==='x'?t:t};
  // normales suavizadas por posición, para inflar sin abrir grietas en las costuras de la malla
  const key=v=>Math.round(P[v*3]*4000)+'|'+Math.round(P[v*3+1]*4000)+'|'+Math.round(P[v*3+2]*4000),sn=new Map();
  for(const v of uniq){const k=key(v);const s=sn.get(k)||[0,0,0];s[0]+=N[v*3];s[1]+=N[v*3+1];s[2]+=N[v*3+2];sn.set(k,s)}
  const pos=[],pos2=[],nor=[],uv=[],si=[],sw=[],ind=[],remap=new Map();
  for(let t=0;t<tris.length;t+=3){const us=[U(tris[t]),U(tris[t+1]),U(tris[t+2])];const wrap=Math.max(...us)-Math.min(...us)>.5;
    for(let j=0;j<3;j++){const v=tris[t+j],f=wrap&&us[j]<.5?1:0,k2=v*2+f;let n=remap.get(k2);
      if(n===undefined){n=remap.size;remap.set(k2,n);const s=sn.get(key(v)),l=Math.hypot(...s)||1,nx=s[0]/l,ny=s[1]/l,nz=s[2]/l;
        pos.push(P[v*3]+nx*off,P[v*3+1]+ny*off,P[v*3+2]+nz*off);pos2.push(P[v*3]+nx*(off+.004),P[v*3+1]+ny*(off+.004),P[v*3+2]+nz*(off+.004));nor.push(nx,ny,nz);
        uv.push((us[j]+f)*rep,V(v));for(let q=0;q<4;q++){si.push(SI[v*4+q]);sw.push(SW[v*4+q])}}ind.push(n)}}
  const mk=(pp,mat)=>{const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pp,3));geo.setAttribute('normal',new T.Float32BufferAttribute(nor,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setAttribute('skinIndex',new T.BufferAttribute(new SI.constructor(si),4));geo.setAttribute('skinWeight',new T.Float32BufferAttribute(sw,4));geo.setIndex(ind);
    const m=new T.SkinnedMesh(geo,mat);m.position.copy(src.position);m.quaternion.copy(src.quaternion);m.scale.copy(src.scale);m.bind(src.skeleton,src.bindMatrix);m.frustumCulled=false;src.parent.add(m);gear.push(m);return m};
  mk(pos2,OUTSK);const mat=new T.MeshToonMaterial({map,gradientMap:gmap,skinning:true});return mk(pos,mat)}
const TOP=/Tops/,BOT=/Bottoms/,SHO=/Shoes/,BOD=/Body/;
// Cada tipo de cuerpo se viste por zonas; si el modelo no tiene esa prenda se usa la piel como base.
function dressBody(type,p){const S=(re,b,o)=>shell(re,b,o)||(re!==BOD?shell(BOD,b,o):null);
  const torso=['spine','chest','upperChest','leftShoulder','rightShoulder'];
  if(type==='heavy'){S(TOP,torso,{off:.016,map:texPlate(p)});
    for(const s of['left','right']){S(TOP,[s+'UpperArm'],{axis:'x',off:.008,map:texMail(p)});S(TOP,[s+'LowerArm'],{axis:'x',off:.014,map:texVambrace(p)});shell(BOD,[s+'Hand'],{axis:'x',off:.007,map:texGauntlet(p)});
      S(BOT,[s+'UpperLeg'],{off:.009,map:texQuilt(p)});S(BOT,[s+'LowerLeg'],{off:.014,map:texGreave(p)});S(SHO,[s+'Foot',s+'Toes'],{off:.011,map:texSabaton(p)})}
    S(BOT,['hips'],{off:.01,map:texQuilt(p)});S(TOP,['hips'],{off:.02,map:texQuilt(p),any:1})}
  else if(type==='light'){S(TOP,torso,{off:.012,map:texLeather(p)});
    for(const s of['left','right']){S(TOP,[s+'UpperArm'],{axis:'x',off:.006,map:texSleeve(p,'under')});S(TOP,[s+'LowerArm'],{axis:'x',off:.012,map:texBracer(p)});
      S(BOT,[s+'UpperLeg'],{off:.006,map:texPants(p)});S(BOT,[s+'LowerLeg'],{off:.012,map:texBoots(p)});S(SHO,[s+'Foot',s+'Toes'],{off:.01,map:texBoots(p)})}
    S(BOT,['hips'],{off:.007,map:texPants(p)});S(TOP,['hips'],{off:.014,map:texLeather(p),any:1})}
  else if(type==='robe'||type==='coat'){S(TOP,torso.concat(['hips']),{off:.01,map:texRobe(p)});
    for(const s of['left','right']){S(TOP,[s+'UpperArm',s+'LowerArm'],{axis:'x',off:.008,map:texSleeve(p,'robe')});
      S(BOT,[s+'UpperLeg'],{off:.005,map:texPants(p)});S(BOT,[s+'LowerLeg'],{off:.01,map:texBoots(p)});S(SHO,[s+'Foot',s+'Toes'],{off:.008,map:texBoots(p)})}}
  else if(type==='gi'){S(TOP,torso,{off:.01,map:texGi(p)});
    for(const s of['left','right']){S(TOP,[s+'UpperArm'],{axis:'x',off:.008,map:texSleeve(p,'gi')});S(TOP,[s+'LowerArm'],{axis:'x',off:.008,map:texBandage(p)});
      S(BOT,[s+'UpperLeg',s+'LowerLeg'],{off:.007,map:texSleeve(p,'gi')});S(SHO,[s+'Foot',s+'Toes'],{off:.006,map:texBandage(p)})}
    S(BOT,['hips'],{off:.008,map:texSleeve(p,'gi')});S(TOP,['hips'],{off:.012,map:texGi(p),any:1})}}

// ---- piezas de armadura suaves ----
// Perfil de abajo hacia arriba: así las caras miran hacia afuera (si no, se ve el contorno negro por dentro).
function lathe(pts,seg=28,ph=0,len=Math.PI*2){if(pts[0][1]>pts[pts.length-1][1])pts=pts.slice().reverse();return new T.LatheGeometry(pts.map(([r,y])=>new T.Vector2(r,y)),seg,ph,len)}
function shieldShape(w,h){const s=new T.Shape();s.moveTo(-w,h);s.lineTo(w,h);s.lineTo(w,0);s.quadraticCurveTo(w*.95,-h*.6,0,-h);s.quadraticCurveTo(-w*.95,-h*.6,-w,0);s.closePath();return s}
function plate(shape,d=.008,b=.005){const g=new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:10});g.translate(0,0,-d/2);return g}
// Escudo de armas de la clase: borde dorado, campo de color y una cruz.
function crest(p,w,h,field,gold,pos){const c=grp(p,pos);add(c,plate(shieldShape(w,h),.006,.004),gold,[0,0,0],[0,0,0],[1,1,1],0);
  add(c,plate(shieldShape(w*.78,h*.8),.006,.003),field,[0,h*.04,.006],[0,0,0],[1,1,1],0);
  add(c,box(w*.22,h*1.25,.006),gold,[0,-h*.08,.011],[0,0,0],[1,1,1],0);add(c,box(w*1.2,h*.22,.006),gold,[0,h*.28,.011],[0,0,0],[1,1,1],0);return c}
// Capa: borde dorado a los lados, dobladillo con flecos, pliegues y escudo de armas bordado (o pelaje si es de piel).
function texCape(p,col,fur){return ptex('cape'+col+fur+pk(p),512,1024,(g,w,h)=>{vgrad(g,0,0,w,h,shade(col,1.2),shade(col,.6));
  if(fur){for(let i=0;i<2600;i++){const x=Math.random()*w,y=Math.random()*h;g.strokeStyle=Math.random()<.5?'rgba(0,0,0,.18)':'rgba(255,235,200,.14)';g.lineWidth=2;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+4,y+10,x+1,y+22);g.stroke()}return}
  for(let i=0;i<9;i++){const x=i*60+20;const r=g.createLinearGradient(x-24,0,x+24,0);r.addColorStop(0,'rgba(0,0,0,0)');r.addColorStop(.45,'rgba(0,0,0,.2)');r.addColorStop(.65,'rgba(255,255,255,.1)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(x-24,60,48,h)}
  vtrim(g,0,0,34,h,p.gold);vtrim(g,w-34,0,34,h,p.gold);trim(g,0,30,w,p.gold);trim(g,h-90,40,w,p.gold,p.tier);
  for(let x=50;x<w-40;x+=56)motif(g,p.motif,x,h-118,12,shade(p.gold,1.2));
  g.save();g.translate(w/2,h*.3);const s=90;g.beginPath();g.moveTo(-s,-s);g.lineTo(s,-s);g.lineTo(s,0);g.quadraticCurveTo(s*.9,s*.7,0,s*1.15);g.quadraticCurveTo(-s*.9,s*.7,-s,0);g.closePath();
  g.fillStyle=shade(p.gold,.55);g.fill();g.lineWidth=10;g.strokeStyle=p.gold;g.stroke();g.scale(.82,.82);g.fillStyle=shade(col,.75);g.fill();g.restore();motif(g,p.motif,w/2,h*.31,52,shade(p.gold,1.15));
  if(p.tier>=2){filigree(g,w/2-120,h*.55,30,-1,shade(p.gold,1.05));filigree(g,w/2+120,h*.55,30,1,shade(p.gold,1.05))}
  g.strokeStyle=p.gold;g.lineWidth=4;for(let x=6;x<w;x+=11){g.beginPath();g.moveTo(x,h-50);g.lineTo(x,h);g.stroke()}g.clearRect(0,h-50,w,0);noise(g,w,h,800,.04)})}function matT(map,o){const k=map.uuid+(o?JSON.stringify(o):'');return MC[k]||(MC[k]=new T.MeshToonMaterial(Object.assign({map,gradientMap:gmap},o||{})))}
// Hombrera: el domo usa la mitad de arriba del lienzo (anillos = láminas), con ribete en el borde.
function texPauldron(p){return ptex('paul'+pk(p),512,256,(g,w,h)=>{const m=p.metal;vgrad(g,0,0,w,h,shade(m,1.6),shade(m,.6));
  seamH(g,h*.36,0,w,m);seamH(g,h*.62,0,w,m);for(let x=16;x<w;x+=p.tier>=1?42:84)rivet(g,x,h*.8,6,shade(m,1.25));
  if(p.tier>=2)for(let x=64;x<w;x+=128)filigree(g,x,h*.18,16,(x>>7)%2?1:-1,shade(p.gold,1.1));
  g.fillStyle='rgba(255,255,255,.35)';g.fillRect(0,h*.06,w,5);trim(g,h*.9,h*.1,w,p.gold,p.tier);scratches(g,w,h,70)})}// Lámina suelta (hombreras, faldar, gola): degradado, remaches y ribete en los dos bordes.
function texLame(p){return ptex('lame'+pk(p),512,128,(g,w,h)=>{const m=p.metal;vgrad(g,0,0,w,h,shade(m,1.4),shade(m,.6));
  for(let x=20;x<w;x+=p.tier>=1?48:96)rivet(g,x,h*.5,6,shade(m,1.25));if(p.tier>=2)for(let x=44;x<w;x+=96)filigree(g,x,h*.5,10,1,shade(p.gold,1.1));
  trim(g,0,16,w,p.gold);trim(g,h-20,20,w,p.gold,p.tier);scratches(g,w,h,30)})}
// Tabardo: tela de la clase con borde dorado, motivo bordado grande, franjas y flecos (el corte en punta es transparente).
function texTabard(p){return ptex('tab'+pk(p),256,512,(g,w,h)=>{const sh=new Path2D();sh.moveTo(0,0);sh.lineTo(w,0);sh.lineTo(w,h*.8);sh.lineTo(w/2,h*.97);sh.lineTo(0,h*.8);sh.closePath();
  g.save();g.clip(sh);vgrad(g,0,0,w,h,shade(p.cloth,1.25),shade(p.cloth,.6));
  for(let i=0;i<5;i++){const x=24+i*52;const r=g.createLinearGradient(x-10,0,x+10,0);r.addColorStop(0,'rgba(0,0,0,0)');r.addColorStop(.5,'rgba(0,0,0,.15)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(x-10,0,20,h)}
  g.lineWidth=22;g.strokeStyle=shade(p.gold,.5);g.stroke(sh);g.lineWidth=16;g.strokeStyle=p.gold;g.stroke(sh);g.lineWidth=3;g.strokeStyle=shade(p.gold,1.5);g.stroke(sh);
  g.lineWidth=2;g.setLineDash([5,4]);g.strokeStyle=shade(p.gold,1.3);g.beginPath();g.moveTo(22,22);g.lineTo(w-22,22);g.lineTo(w-22,h*.79);g.lineTo(w/2,h*.94);g.lineTo(22,h*.79);g.closePath();g.stroke();g.setLineDash([]);
  vgrad(g,0,24,w,40,shade(p.gold,1.2),shade(p.gold,.6));
  // escudo de armas bordado
  g.save();g.translate(w/2,h*.4);const s=60;g.beginPath();g.moveTo(-s,-s);g.lineTo(s,-s);g.lineTo(s,0);g.quadraticCurveTo(s*.9,s*.7,0,s*1.15);g.quadraticCurveTo(-s*.9,s*.7,-s,0);g.closePath();
  g.fillStyle=shade(p.gold,.55);g.fill();g.lineWidth=8;g.strokeStyle=p.gold;g.stroke();g.fillStyle=shade(p.metal,1.1);g.scale(.8,.8);g.fill();g.restore();
  motif(g,p.motif,w/2,h*.42,34,shade(p.gold,1.15));if(p.tier>=3)gem(g,w/2,h*.17,12,p.acc);
  for(const y of[h*.66,h*.7])stitch(g,26,y,w-26,y,shade(p.gold,1.3),6);noise(g,w,h,300,.05);g.restore();
  g.strokeStyle=p.gold;g.lineWidth=3;for(let t=0;t<=1;t+=.04){for(const[x0,y0,x1,y1]of[[0,h*.8,w/2,h*.97],[w,h*.8,w/2,h*.97]]){const x=x0+(x1-x0)*t,y=y0+(y1-y0)*t;g.beginPath();g.moveTo(x,y-4);g.lineTo(x,y+12);g.stroke()}}})}
function texBelt(p){return ptex('belt'+pk(p),1024,64,(g,w,h)=>{const L=shade(p.leather,.85);vgrad(g,0,0,w,h,shade(L,1.3),shade(L,.6));stitch(g,0,9,w,9,shade(L,2),6);stitch(g,0,h-9,w,h-9,shade(L,2),6);for(let x=40;x<w;x+=80)rivet(g,x,h/2,6,shade(p.gold,1.1))})}
// Faldón de túnica (va en el marco que mira al frente: el frente es el borde del lienzo).
function texSkirt(p,kind){return ptex('skirt'+kind+pk(p),1024,512,(g,w,h)=>{const c=kind==='over'?p.acc:p.cloth;vgrad(g,0,0,w,h,shade(c,1.15),shade(c,.6));
  for(let i=0;i<22;i++){const x=i*48+12;const r=g.createLinearGradient(x-18,0,x+18,0);r.addColorStop(0,'rgba(0,0,0,0)');r.addColorStop(.5,'rgba(0,0,0,.2)');r.addColorStop(.7,'rgba(255,255,255,.08)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(x-18,0,36,h)}
  vgrad(g,0,h-110,w,80,shade(kind==='over'?p.cloth:p.acc,1.15),shade(kind==='over'?p.cloth:p.acc,.6));for(let x=40;x<w;x+=80)motif(g,p.motif,x,h-70,16,shade(p.gold,1.2));
  trim(g,h-118,10,w,p.gold);trim(g,h-30,30,w,p.gold,p.tier);trim(g,0,14,w,p.gold);
  for(const x of[0,w-40])vtrim(g,x,0,40,h,p.gold);if(p.tier>=2)for(let x=150;x<w-100;x+=240)filigree(g,x,h*.45,24,1,shade(p.gold,1.05));noise(g,w,h,600,.04)})}
function texCollar(p){return ptex('collar'+pk(p),512,128,(g,w,h)=>{vgrad(g,0,0,w,h,shade(p.acc,1.25),shade(p.acc,.55));for(let x=32;x<w;x+=64)motif(g,p.motif,x,h*.55,14,shade(p.gold,1.2));trim(g,0,20,w,p.gold,p.tier);trim(g,h-12,12,w,p.gold)})}
function texSash(p,col){return ptex('sash'+col+pk(p),512,128,(g,w,h)=>{vgrad(g,0,0,w,h,shade(col,1.3),shade(col,.55));for(let i=0;i<10;i++){g.strokeStyle='rgba(0,0,0,.15)';g.lineWidth=4;g.beginPath();const y=10+i*12;g.moveTo(0,y);g.bezierCurveTo(w*.3,y+8,w*.7,y-8,w,y);g.stroke()}stitch(g,0,8,w,8,shade(col,1.8),6);stitch(g,0,h-8,w,h-8,shade(col,1.8),6)})}
// Tela que cuelga (colas, puntas del fajín): ribete a los lados y flecos abajo.
function texTail(p,col){return ptex('tail'+col+pk(p),128,512,(g,w,h)=>{vgrad(g,0,0,w,h,shade(col,1.25),shade(col,.55));vtrim(g,0,0,14,h,p.gold);vtrim(g,w-14,0,14,h,p.gold);motif(g,p.motif,w/2,h*.75,22,shade(p.gold,1.1));
  g.strokeStyle=shade(p.gold,1.2);g.lineWidth=3;for(let x=6;x<w;x+=9){g.beginPath();g.moveTo(x,h-30);g.lineTo(x,h);g.stroke()}trim(g,h-36,10,w,p.gold)})}
function texLeatherPlate(p){return ptex('lplate'+pk(p),512,512,(g,w,h)=>{const L=p.leather;vgrad(g,0,0,w,h*.5,shade(L,1.4),shade(L,.65));for(const y of[h*.2,h*.34]){g.fillStyle=shade(L,.45);g.fillRect(0,y,w,4);stitch(g,0,y+10,w,y+10,shade(L,2),6)}
  for(let x=20;x<w;x+=60)rivet(g,x,h*.44,5,shade(p.gold,1.1));trim(g,h*.46,h*.04,w,p.acc,p.tier);noise(g,w,h*.5,300,.07)})}
// Tela colgante animada en cadena de segmentos (se dobla con ondas).
function hangCloth(parent,pos,rot,w,len,n,mat,phase=0,amp=.18){let p=grp(parent,pos,rot);const segs=[];const sl=len/n;
  for(let i=0;i<n;i++){const geo=new T.PlaneGeometry(w,sl);const uv=geo.attributes.uv;for(let k=0;k<uv.count;k++)uv.setY(k,1-(i+(1-uv.getY(k)))/n);geo.translate(0,-sl/2,0);
    add(p,geo,mat,[0,0,0],[0,0,0],[1,1,1],0);const nx=grp(p,[0,-sl,0]);segs.push(p);p=nx}
  ticks.push(t=>segs.forEach((s,i)=>{if(i)s.rotation.x=Math.sin(t*2.2+phase-i*.7)*amp*.5-Math.abs(ATKW)*.06;s.rotation.z=Math.sin(t*1.6+phase-i*.6)*amp*.25}));return segs[0]}
function pouch(p,pos,ry,lm,gold){const q=grp(p,pos,[0,ry,0]);add(q,sph(.04,14,10),lm,[0,0,0],[0,0,0],[1,1.1,.7],.006);
  add(q,new T.SphereGeometry(.042,14,8,0,Math.PI*2,0,Math.PI*.45),lm,[0,.012,0],[0,0,0],[1.02,1,.75],.006);add(q,sph(.009,8,6),gold,[0,.01,.03],[0,0,0],[1,1,.6],0);return q}
function buckle(p,pos,gold){const q=grp(p,pos);add(q,tor(.026,.007,Math.PI*2,6,4),gold,[0,0,0],[0,0,Math.PI/4],[1.15,1,1],.004);add(q,box(.006,.05,.008),gold,[0,0,.004],[0,0,0],[1,1,1],0);return q}

function kitHeavy(d,{metal,trim,cloth,leather,gold,pal}){const o2=.006,pm=matT(texPauldron(pal)),lam=matT(texLame(pal)),lt=M(pal.leather);
  // Gola en dos láminas con ribete y el escudo de armas al pecho.
  const ch=OB('upperChest',[0,-.005,.004]);
  add(ch,lathe([[.09,.125],[.104,.145],[.1,.17]],28),lam,[0,0,0],[0,0,0],[1.06,1,.95],o2);add(ch,lathe([[.098,.165],[.096,.19],[.084,.205]],28),lam,[0,0,0],[0,0,0],[1.06,1,.95],o2);
  crest(ch,.045,.055,cloth,gold,[0,-.01,.128]);
  // Cinturón con hebilla grande y bolsa a un lado (asimetría con intención).
  const hp=OB('hips',[0,.02,0]);add(hp,cyl(.156,.156,.048,28),matT(texBelt(pal)),[0,0,0],[0,0,0],[1.06,1,.86],o2);buckle(hp,[0,0,.137],gold);
  pouch(hp,[-.15,-.035,.05],-1,lt,gold);pouch(hp,[-.16,-.035,-.03],-1.6,lt,gold);
  // Faldar: dos láminas por lado y atrás, con su textura de placa.
  for(const[a,w]of[[.95,.95],[-.95,.95],[Math.PI,1.3]])for(let l=0;l<2;l++)
    add(hp,new T.CylinderGeometry(.163+l*.018,.19+l*.022,.085,12,1,true,a-w/2,w),lam,[0,-.055-l*.062,0],[0,0,0],[1.06,1,.88],o2);
  // Tabardo delante y detrás: tela de la clase, borde dorado, escudo bordado y flecos.
  const tm=matT(texTabard(pal),{side:T.DoubleSide,alphaTest:.5});
  const tb=grp(hp,[0,-.015,.134]);add(tb,new T.PlaneGeometry(.17,.42),tm,[0,-.21,0],[0,0,0],[1,1,1],0);
  const bk=grp(hp,[0,-.015,-.136]);add(bk,new T.PlaneGeometry(.16,.38),tm,[0,-.19,0],[0,Math.PI,0],[1,1,1],0);
  ticks.push(t=>{tb.rotation.x=-.07-Math.sin(t*2.1)*.03-Math.abs(ATKW)*.12;bk.rotation.x=.07+Math.sin(t*2.1+1)*.03+Math.abs(ATKW)*.1});
  // Hombreras: domo + dos láminas + ribete + remache central; el Berserker lleva pinchos y una más grande.
  for(const[b,s]of[['rightUpperArm',1],['leftUpperArm',-1]]){const big=d.spikes&&s<0?1.25:1;const q=grp(onBone(b,[s*.04,.035,0]),[0,0,0],[0,0,-s*.42]);q.scale.setScalar(big);
    add(q,new T.SphereGeometry(.105,32,16,0,Math.PI*2,0,Math.PI*.5),pm,[0,0,0],[0,0,0],[1.18,.85,1.22],ol);
    for(let l=0;l<2;l++)add(q,lathe([[.112+l*.013,-.004-l*.036],[.126+l*.014,-.044-l*.036]],32),lam,[0,0,0],[0,0,0],[1.18,1,1.22],o2);
    add(q,new T.TorusGeometry(.105,.008,6,40),gold,[0,0,0],[Math.PI/2,0,0],[1.18,1.22,1],0);add(q,sph(.02,12,8),gold,[0,.088,0],[0,0,0],[1,.6,1],0);
    if(pal.tier>=3)add(q,sph(.014,10,8),M(pal.acc),[0,.085,.06],[0,0,0],[1,1,.6],0);
    if(d.spikes)for(let i=0;i<3;i++)add(q,cone(.02,.1,6),M('#e8e0cc'),[(i-1)*.045,.085,0],[0,0,(1-i)*.3],[1,1,1],o2)}
  // Coderas y rodilleras con aleta, el detalle que da el "look" de placas.
  for(const[b,s]of[['rightLowerArm',1],['leftLowerArm',-1]]){const q=grp(onBone(b,[0,0,.035]));add(q,sph(.035,16,10),pm,[0,0,0],[0,0,0],[1,1,.7],o2);add(q,cone(.03,.05,4),lam,[0,0,.03],[Math.PI/2,0,0],[1,1,.4],o2)}
  for(const b of['rightLowerLeg','leftLowerLeg']){const q=OB(b,[0,-.005,.045]);add(q,sph(.045,18,12),pm,[0,0,0],[0,0,0],[1,.9,.7],o2);add(q,new T.CircleGeometry(.045,4),lam,[0,-.03,.012],[-.4,0,Math.PI/4],[1,1.3,1],0)}
}
function kitRobe(d,{cloth,gold,pal,coat}){const o2=.006;
  // Faldón largo + sobrefaldón partido en paneles (dos capas de tela, como las túnicas clásicas).
  const hp=OB('hips',[0,-.02,0]);const sk=matT(texSkirt(pal,'base'),{side:T.DoubleSide}),ov=matT(texSkirt(pal,'over'),{side:T.DoubleSide});
  const gap=coat?.7:0;add(hp,new T.CylinderGeometry(.165,coat?.3:.33,coat?.66:.82,32,4,true,gap/2,Math.PI*2-gap),sk,[0,coat?-.33:-.41,0],[0,0,0],[1,1,.88],ol);
  for(const[a,w]of[[1.1,1.3],[-1.1,1.3],[Math.PI,1.2]])add(hp,new T.CylinderGeometry(.172,.25,.4,12,2,true,a-w/2,w),ov,[0,-.2,0],[0,0,0],[1,1,.9],o2);
  // Fajín con nudo y dos puntas que cuelgan.
  add(hp,cyl(.17,.172,.06,32),matT(texSash(pal,pal.acc)),[0,.0,0],[0,0,0],[1,1,.88],o2);const kn=grp(hp,[.07,-.005,.14]);add(kn,sph(.03,12,10),M(pal.acc),[0,0,0],[0,0,0],[1.3,1,.7],o2);
  const tl=matT(texTail(pal,pal.acc),{side:T.DoubleSide});hangCloth(kn,[-.012,-.01,.01],[0,0,.08],.04,.32,4,tl,0,.2);hangCloth(kn,[.015,-.01,.0],[0,0,-.1],.035,.26,4,tl,1.2,.2);
  // Cuello alto abierto adelante, con broche y gema.
  const ch=OB('upperChest',[0,.0,0]);add(ch,lathe([[.09,.11],[.1,.16],[.13,.24]],32,1.0,Math.PI*2-2.0),matT(texCollar(pal),{side:T.DoubleSide}),[0,0,0],[0,0,0],[1.05,1,.95],o2);
  add(ch,sph(.022,14,10),gold,[0,.12,.11],[0,0,0],[1,1,.6],o2);add(ch,sph(.013,10,8),M(pal.acc),[0,.12,.122],[0,0,0],[1,1,.6],0);
  // Mangas anchas con puño bordado.
  for(const[b,s]of[['rightLowerArm',1],['leftLowerArm',-1]]){const p=grp(onBone(b,[s*.15,0,0]),[0,0,0],[0,0,-s*Math.PI/2]);
    add(p,new T.CylinderGeometry(.095,.055,.16,24,1,true),matT(texSleeve(pal,'robe'),{side:T.DoubleSide}),[0,0,0],[0,0,0],[1,1,1],o2)}
}
function kitLight(id,d,{cloth,gold,leather,pal}){const o2=.006,lp=matT(texLeatherPlate(pal)),lt=M(pal.leather);
  // Hombrera de cuero en un solo lado (el del arco), con dos láminas cosidas.
  const q=grp(onBone('leftUpperArm',[-.04,.035,0]),[0,0,0],[0,0,.42]);add(q,new T.SphereGeometry(.095,28,14,0,Math.PI*2,0,Math.PI*.5),lp,[0,0,0],[0,0,0],[1.15,.8,1.2],ol);
  add(q,lathe([[.1,-.004],[.115,-.04]],28),lp,[0,0,0],[0,0,0],[1.15,1,1.2],o2);add(q,new T.TorusGeometry(.095,.007,6,32),gold,[0,0,0],[Math.PI/2,0,0],[1.15,1.2,1],0);
  // Cinturón con bolsas y cuchillo.
  const hp=OB('hips',[0,.025,0]);add(hp,cyl(.154,.154,.042,28),matT(texBelt(pal)),[0,0,0],[0,0,0],[1.06,1,.86],o2);buckle(hp,[0,0,.135],gold);
  pouch(hp,[.15,-.03,.05],1,lt,gold);pouch(hp,[-.16,-.03,.02],-1.3,lt,gold);
  const kf=grp(hp,[.12,-.05,-.11],[0,0,-.3]);add(kf,cyl(.014,.01,.15,8),lt,[0,-.06,0],[0,0,0],[1,1,.6],o2);add(kf,cyl(.008,.008,.05,6),M('#3b2618'),[0,.04,0]);add(kf,box(.04,.008,.012),gold,[0,.015,0]);
  // Sombra: dos colas de tela larguísimas desde la cintura (su firma). Señor de Bestias: collar de colmillos.
  if(id==='sombra'){const tl=matT(texTail(pal,d.scarf||pal.cloth),{side:T.DoubleSide});hangCloth(hp,[.06,-.01,-.13],[.1,0,.05],.06,.75,7,tl,0,.25);hangCloth(hp,[-.06,-.01,-.13],[.1,0,-.05],.06,.68,7,tl,1.3,.25)}
  if(d.fur||id==='bestias'){const n=OB('neck',[0,-.03,0]);for(let i=0;i<7;i++){const a=(i-3)*.32;add(n,cone(.01,.04,5),M('#f1ead6'),[Math.sin(a)*.085,-.035-Math.cos(a*1.5)*.01,Math.cos(a)*.08],[Math.PI,0,0],[1,1,1],.003)}}
}
function kitGi(id,d,{cloth,gold,pal}){const o2=.006;const sc=id==='campeon'?'#d9a93a':id==='luchador'?'#2a2230':shade(pal.cloth,.4);
  // Obi anudado con dos puntas largas que se mueven al golpear.
  const hp=OB('hips',[0,.03,0]);add(hp,cyl(.16,.162,.06,32),matT(texSash(pal,sc)),[0,0,0],[0,0,0],[1.06,1,.88],o2);
  const kn=grp(hp,[-.05,0,.14]);add(kn,box(.05,.04,.03),M(sc),[0,0,0],[0,0,.5],[1,1,1],o2);const tl=matT(texTail(pal,sc),{side:T.DoubleSide});
  hangCloth(kn,[-.01,-.015,.01],[0,0,.15],.035,.3,4,tl,0,.3);hangCloth(kn,[.012,-.015,.005],[0,0,-.12],.035,.26,4,tl,.9,.3);
  // Protectores de nudillos para los de puños.
  if(d.wpn==='fists')for(const[b,s]of[['rightHand',1],['leftHand',-1]]){const q=grp(onBone(b,[s*.06,.0,0]));add(q,box(.03,.035,.07),M(id==='campeon'?'#d9a93a':'#8a5a32'),[0,.015,0],[0,0,0],[1,1,1],o2);for(let i=0;i<3;i++)add(q,sph(.008,6,6),gold,[0,.035,(i-1)*.022],[0,0,0],[1,1,1],0)}
}
function buildVRMHero(id,o){
  const d=DES[id],adv=ADV[id],g=new T.Group(),P={vrm:true};clearGear();g.add(VR.scene);
  const clothC=d.cloth||CLOTH[o.cloth],acC=CLOTH[o.cloth],rc=RAR[o.rar].c;
  const heavy=d.body==='heavy',robe=d.body==='robe'||d.body==='coat';
  // Un personaje propio de VRoid conserva su ropa y pelo de diseño; el genérico se tiñe con los colores de la clase.
  if(!VRCUSTOM){tint('Tops',heavy?'#3b3446':clothC,1.35);tint('Bottoms',heavy||robe?'#2e2a36':clothC,1.2);tint('Shoes','#4a3a30',1.4)}
  if(!VRCUSTOM||o.hair!==1){tint('Hair',HAIR[o.hair],1.2);tint('HairBack',HAIR[o.hair],1.2)}
  const sk=new T.Color(SKIN[o.skin]),s0=new T.Color(SKIN[0]);const skr='#'+new T.Color(Math.min(1,sk.r/s0.r),Math.min(1,sk.g/s0.g),Math.min(1,sk.b/s0.b)).getHexString();
  for(const n of['Face','Body','FaceMouth'])tint(n,skr,1);
  // Un personaje propio de VRoid ya trae su ropa: no se le ponen encima las piezas generadas (se veían como bloques).
  const proto=!VRCUSTOM;
  const fullHelm=proto&&['helm','winged','horned'].includes(d.helm);hairVis(!fullHelm);vrmPose();
  const metal=M(d.metal||'#b7c1cc'),trim=o.rar?Mg(rc,.35+o.rar*.18):M(adv?acC:'#c89a3a'),cloth=M(clothC),leather=M('#6b4a33'),darkM=M('#2a2230'),acc=M(acC);
  const ds=(m)=>{const c=m.clone();c.side=T.DoubleSide;return c};
  // ---- cuerpo ----
  // 1) Cáscaras pintadas que calzan con el modelo (peto, malla, brazales, grebas, jubón, túnica, gi).
  // 2) Encima, solo las piezas que sobresalen: hombreras, gola, faldar, tabardo, cuellos, fajines, bolsas.
  const pal={metal:d.metal||'#b7c1cc',gold:o.rar?rc:'#d9a93a',cloth:clothC,dark:shade(clothC,.42),leather:d.body==='gi'?'#8a5a32':'#6b4a33',acc:adv?adv.col||acC:acC,tier:o.rar,motif:MOTIF[id]||'diamond'};
  dressBody(d.body,pal);
  const gold=M(pal.gold);
  if(heavy)kitHeavy(d,{metal,trim,cloth,leather,gold,pal});
  else if(robe)kitRobe(d,{cloth,gold,pal,coat:d.body==='coat'});
  else if(d.body==='light')kitLight(id,d,{cloth,gold,leather,pal});
  else if(d.body==='gi')kitGi(id,d,{cloth,gold,pal});  // ---- capa, cuello ----
  // Capa curva: tela de la clase por fuera (borde, flecos y escudo bordado), forro oscuro por dentro, broches dorados al pecho.
  if(d.cape||d.fur||o.shop==='festival'){const c=onBone('upperChest',[0,.07,-.07]);P.cape=c;const col=d.fur?'#6b4a33':d.cape;
    const om=o.shop==='festival'?new T.MeshToonMaterial({map:STRIPE,gradientMap:gmap}):matT(texCape(pal,col,!!d.fur)),lm=M(shade(col,.45),{side:T.BackSide});
    const geo=()=>new T.CylinderGeometry(.19,.29,.9,24,6,true,-.85,1.7);add(c,geo(),om,[0,-.45,0],[-.05,0,0],[1.05,1,1],0);add(c,geo(),lm,[0,-.45,0],[-.05,0,0],[1.04,1,.99],0);
    add(c,new T.TorusGeometry(.19,.022,8,24,1.75),M(d.fur?'#cbb79a':shade(col,.8)),[0,0,0],[Math.PI/2,0,Math.PI/2-.875],[1.05,1,1],.006);
    const fr=OB('upperChest',[0,.07,0]);for(const s of[-1,1]){add(fr,cyl(.022,.022,.01,16),gold,[s*.1,0,.105],[Math.PI/2,0,0],[1,1,1],.004);add(fr,sph(.01,8,6),M(pal.acc),[s*.1,0,.112],[0,0,0],[1,1,.6],0)}
    if(d.fur){const n=onBone('neck',[0,-.03,0]);add(n,tor(.1,.045,Math.PI*2,10,24),M('#cbb79a'),[0,0,0],[Math.PI/2,0,0],[1.2,1,1],ol)}}  if(d.scarf){const n=onBone('neck',[0,-.02,0]);add(n,tor(.085,.035,Math.PI*2,10,24),M(d.scarf),[0,0,0],[Math.PI/2,0,0],[1.15,1,1],ol);const c=onBone('upperChest',[.05,.08,.1]);P.cape=c;add(c,box(.07,.6,.006),ds(M(d.scarf)),[0,-.3,.02],[-.1,0,.05],[1,1,1],ol)}
  if(d.beads){const n=onBone('upperChest',[0,.08,0]);for(let i=0;i<16;i++){const a=i/16*Math.PI*2;add(n,sph(.015,8,6),M(i%8?'#6b3e22':'#f2c14e'),[Math.sin(a)*.12,-Math.max(0,Math.cos(a))*.07,Math.cos(a)*.11],[0,0,0],[1,1,1],0)}}
  if(d.quiver){const q=onBone('upperChest',[-.07,-.02,.13],[-.15,0,.45]);add(q,cyl(.04,.035,.34,12),leather,[0,0,0],[0,0,0],[1,1,1],ol);for(let i=0;i<4;i++)add(q,box(.012,.06,.004),M(i%2?'#fff':'#d33'),[(i-1.5)*.014,.2,0],[0,0,0],[1,1,1],0)}
  if(d.book){const b=onBone('hips',[.18,-.03,.03],[0,-.3,0]);add(b,box(.08,.11,.03),M('#7a2f2f'),[0,0,0],[0,0,0],[1,1,1],ol);add(b,box(.084,.02,.032),trim,[0,.02,0],[0,0,0],[1,1,1],0)}
  // ---- cabeza ----
  const H=(pos=[0,0,0],rot=[0,0,0])=>{const h=OB('head',pos.map(v=>v*VHK),rot);h.scale.setScalar(VHK);return h};const k=proto||!['helm','winged','horned'].includes(d.helm)?d.helm:'none';
  if(fullHelm){const h=H([0,.12,0]);add(h,new T.SphereGeometry(.168,28,16,0,Math.PI*2,0,Math.PI*.56),k==='horned'?M('#3e3838'):metal,[0,0,-.005],[-.12,0,0],[1,1,1.05],ol);
    add(h,new T.SphereGeometry(.16,28,12,Math.PI/2+.9,Math.PI*2-1.8,Math.PI*.4,Math.PI*.3),k==='horned'?M('#3e3838'):metal,[0,0,0],[0,0,0],[1,1,1.05],ol);
    add(h,tor(.166,.012),trim,[0,.01,0],[Math.PI/2-.12,0,0],[1,1.05,1],0);add(h,box(.025,.12,.03),trim,[0,.09,.15],[-.6,0,0],[1,1,1],0);
    if(k==='helm')add(h,cone(.03,.2,8),o.rar?trim:M('#c0392b'),[0,.2,-.05],[-.55,0,0],[1,1,1],ol);
    if(k==='winged')for(const s of[-1,1])for(let i=0;i<3;i++)add(h,box(.012,.13-i*.025,.05),M('#ffffff'),[s*(.17+i*.025),.04+i*.01,-.02-i*.02],[0,0,-s*(.3+i*.25)],[1,1,1],ol);
    if(k==='horned')for(const s of[-1,1]){add(h,cone(.035,.16,10),M('#e8e0cc'),[s*.17,.08,0],[0,0,-s*1.1],[1,1,1],ol);add(h,cone(.022,.11,10),M('#e8e0cc'),[s*.255,.17,0],[0,0,-s*.2],[1,1,1],ol)}}
  if(k==='band'){const h=H([0,.085,.005]);add(h,tor(.112,.012,Math.PI*2,8,48),acc,[0,0,0],[Math.PI/2-.28,0,0],[1,1.12,1],ol);for(const sd of[-1,1])add(h,new T.PlaneGeometry(.03,.16),ds(acc),[sd*.025,-.06,-.14],[.3,0,sd*.25],[1,1,1],0);add(h,box(.03,.02,.012),acc,[0,0,-.135],[0,0,0],[1,1,1],ol)}
  if(k==='wizard'){const h=H([0,.24,-.01],[-.12,0,.05]);add(h,cyl(.26,.26,.012,40),ds(cloth),[0,0,0],[0,0,0],[1,1,1],ol);add(h,cyl(.135,.14,.04,28),trim,[0,.02,0],[0,0,0],[1,1,1],0);
    const c=add(h,cone(.13,.34,28),cloth,[0,.18,-.04],[-.35,0,0],[1,1,1],ol);add(c,sph(.02),B('#ffe066'),[0,.17,0],[0,0,0],[1,1,1],0)}
  if(k==='hood'||k==='hoodDeep'||k==='wolfhood'||k==='mask'){const h=H([0,.11,-.012]);const hm=k==='wolfhood'?M('#8a8f9a'):k==='hoodDeep'?M('#2b2036'):cloth;
    add(h,new T.SphereGeometry(k==='hoodDeep'?.19:.178,28,16,Math.PI/2+.8,Math.PI*2-1.6,0,Math.PI*.8),ds(hm),[0,0,0],[0,0,0],[1.05,1.05,1.1],ol);
    add(h,cone(.06,.16,10),hm,[0,.05,-.2],[-1.25,0,0],[1,1,1],ol);
    if(k==='wolfhood'){for(const s of[-1,1])add(h,cone(.04,.11,4),hm,[s*.09,.18,-.02],[0,0,-s*.3],[1,1,1],ol);add(h,box(.1,.05,.09),hm,[0,.15,.12],[.25,0,0],[1,1,1],ol)}
    if(k==='mask')add(h,new T.SphereGeometry(.15,24,10,Math.PI/2-.95,1.9,Math.PI*.58,Math.PI*.24),M('#24202c'),[0,-.1,.0],[0,0,0],[1.02,1,1.15],0)}
  if(k==='hat'){const h=H([0,.22,-.01],[-.12,0,.08]);add(h,cyl(.27,.27,.012,40),M('#5a3d26'),[0,0,0],[0,0,0],[1,1,1],ol);add(h,cyl(.13,.145,.12,28),M('#5a3d26'),[0,.06,0],[0,0,0],[1,1,1],ol);
    add(h,cyl(.147,.147,.025,28),trim,[0,.015,0],[0,0,0],[1,1,1],0);add(h,cone(.018,.2,6),M('#c0392b'),[-.13,.12,-.03],[-.3,0,.6],[1,1,.4],0)}
  if(k==='circlet'){const h=H([0,.1,0]);add(h,tor(.152,.008,Math.PI*2,6,40),M('#e9dcb0'),[0,0,0],[Math.PI/2-.15,0,0],[1,1.12,1],0);add(h,sph(.018),B('#7ff7ff'),[0,-.02,.165],[0,0,0],[1,1,1],0);glow(h,'#7ff7ff',.18,[0,-.02,.17])}
  if(k==='mitre'){const h=H([0,.28,-.01]);add(h,cyl(.08,.13,.26,4),M('#fff6e0'),[0,0,0],[-.1,Math.PI/4,0],[1,1,.8],ol);add(h,box(.02,.16,.005),trim,[0,0,.085],[-.1,0,0],[1,1,1],0);add(h,box(.09,.02,.005),trim,[0,.03,.083],[-.1,0,0],[1,1,1],0)}
  if(k==='starcrown'){const h=H([0,.15,0]);add(h,tor(.15,.01,Math.PI*2,6,40),M('#e9dcb0'),[0,0,0],[Math.PI/2-.12,0,0],[1,1.12,1],0);
    for(let i=0;i<5;i++){const a=(i-2)*.42;add(h,cone(.016,.1,6),B('#c7d6ff'),[Math.sin(a)*.15,.06,Math.cos(a)*.16],[0,0,0],[1,1,1],0)}glow(h,'#9fb8ff',.35,[0,.08,.15],.5)}
  if(o.shop==='zorro')for(const s of[-1,1]){const h=H([s*.1,.26,-.02],[0,0,-s*.35]);add(h,cone(.05,.12,4),M('#e0782f'),[0,0,0],[0,0,0],[1,1,1],ol);add(h,cone(.025,.07,4),M('#fff3e6'),[0,-.01,.02],[0,0,0],[1,1,1],0)}
  if(o.shop==='flores'){const h=H([0,.15,0],[-.15,0,0]);add(h,tor(.155,.014,Math.PI*2,6,40),M('#4f9a4a'),[0,0,0],[Math.PI/2,0,0],[1,1.1,1],0);
    for(let i=0;i<12;i++){const a=i/12*Math.PI*2;add(h,sph(.024,10,8),M(['#ff8fb1','#fff','#ffd166'][i%3]),[Math.sin(a)*.155,0,Math.cos(a)*.17],[0,0,0],[1,.7,1],ol)}}
  if(d.halo){const h=H([0,.33,-.03]);const r=add(h,tor(.11,.01),B(d.halo),[0,0,0],[Math.PI/2-.2,0,0],[1,1,1],0);glow(h,d.halo,.45,[0,0,0],.5);ticks.push(t=>{h.position.y=.33+Math.sin(t*2)*.012})}
  // ---- armas: siguen a las manos ----
  // Los modelos VRM 0.0 miran hacia -Z: el arma se gira media vuelta para apuntar al frente, y la mano derecha acompaña el tajo.
  for(const[s,b]of[[1,'rightHand'],[-1,'leftHand']]){const h=grp(g);h.scale.setScalar(.6);P['hand'+s]=h;const v=new T.Vector3();
    // El arma sigue la posición y el giro de la mano: en reposo apunta adelante y algo arriba, y en el golpe acompaña al brazo.
    const qh=new T.Quaternion(),qg=new T.Quaternion(),off=new T.Quaternion().setFromEuler(new T.Euler(...((WPN_UP.has(d.wpn)?GRIP_UP:GRIP)[s]||[0,0,0])));
    ticks.push(()=>{VB[b].getWorldPosition(v);g.worldToLocal(v);h.position.copy(v);VB[b].getWorldQuaternion(qh);g.getWorldQuaternion(qg);h.quaternion.copy(qg.invert().multiply(qh)).multiply(off)})}
  P.body=grp(g,[0,0,0]);P.body.scale.setScalar(.85);
  buildWeapon(d,o,P,{metal,trim,rc});
  if(d.shield){const s=onBone('leftLowerArm',[-.13,.075,0]);if(d.shield==='round'){add(s,cyl(.17,.17,.025,32),acc,[0,0,0],[0,0,0],[1,1,1],ol);add(s,tor(.17,.014),trim,[0,0,0],[Math.PI/2,0,0],[1,1,1],0);add(s,sph(.04),trim,[0,.02,0],[0,0,0],[1,1,.7],ol)}
    else{add(s,box(.27,.025,.44),metal,[0,0,0],[0,0,0],[1,1,1],ol);add(s,box(.04,.03,.38),trim,[0,.004,0],[0,0,0],[1,1,1],0);add(s,box(.22,.03,.04),trim,[0,.004,.06],[0,0,0],[1,1,1],0);glow(s,'#fff1a0',.3,[0,.05,.06],.4)}}
  // efectos (reutiliza los del prototipo, a escala humana)
  if(d.orbit)d.orbit.forEach((c,i)=>{const sp=add(g,sph(.05,12,10),B(c),[0,0,0],[0,0,0],[1,1,1],0);const gl=glow(g,c,.4);ticks.push(t=>{const a=t*1.3+i*2.09;const x=Math.cos(a)*.6,z=Math.sin(a)*.6,y=1.05+Math.sin(t*2+i)*.12;sp.position.set(x,y,z);gl.position.set(x,y,z)})});
  if(d.clock)for(let i=0;i<2;i++){const r=add(g,tor(.62+i*.14,.01,Math.PI*2,6,64),B(d.clock,.85),[0,.95,0],[0,0,0],[1,1,1],0);
    for(let q=0;q<12;q++){const a=q/12*Math.PI*2;add(r,box(.018,.07,.01),B(d.clock),[Math.cos(a)*(.62+i*.14),Math.sin(a)*(.62+i*.14),0],[0,0,a],[1,1,1],0)}ticks.push(t=>{r.rotation.x=Math.PI/2+Math.sin(t*.5+i)*.5;r.rotation.y=t*(i?-.6:.4)})}
  if(d.runes)for(let i=0;i<5;i++){const p=new T.Mesh(new T.PlaneGeometry(.2,.2),new T.MeshBasicMaterial({map:RUNE,color:d.runes,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));g.add(p);
    ticks.push(t=>{const a=t*.8+i*1.256;p.position.set(Math.cos(a)*.6,1+Math.sin(t*1.5+i)*.18,Math.sin(a)*.6);p.rotation.y=-a;p.rotation.z=t})}
  if(d.smoke)emitter(g,{n:16,color:d.smoke,size:.25,area:.4,h:1.7,sp:.4,sway:.08});
  if(d.pet){const w=buildWolf({c:d.pet,eye:'#ffffff',ghost:true,s:.5});w.position.set(.9,0,.35);w.rotation.y=-.5;g.add(w);glow(w,d.pet,1.5,[0,.5,0],.35)}
  if(o.rar===3&&P.tip)emitter(P.tip,{n:10,color:'#ffb347',size:.18,area:.25,h:.6,sp:.5,sway:.05,y0:-.3});
  if(o.ref>=7&&P.tip){const c=o.ref>=10?'#ff6a2a':o.ref>=9?'#ffd34a':'#bfe4ff';const gl=glow(P.tip,c,o.ref>=10?1.4:o.ref>=9?1:.75,[0,-.25,0],.8);
    ticks.push(t=>{gl.material.opacity=.55+Math.sin(t*5)*.25});if(o.ref>=9)emitter(P.tip,{n:o.ref>=10?18:8,color:c,size:o.ref>=10?.3:.15,area:.18,h:o.ref>=10?1:.5,sp:o.ref>=10?1.2:.6,sway:.05,y0:-.5})}
  if(o.aura!=='none'){const a=grp(g);a.scale.setScalar(.75);buildAura(a,o.aura)}
  buildTrajes(g,o);
  return{g,P}
}

/* ================= Personaje chibi (estilo MMO anime clásico) =================
   Cuerpo de ~3,5 cabezas hecho por código, sin modelos externos.
   Regla de oro del sistema: TODA la ropa sale de las mismas medidas del cuerpo (perfil del torso, radios de
   brazos y piernas) más un margen. Por eso siempre calza, en hombre y en mujer, y nunca se atraviesa.
   Un traje completo reemplaza todas las capas de ropa y el casco; el arma y el escudo se quedan (como en los clásicos). */
const CZ=.8; // profundidad del torso respecto del ancho
// Perfil del torso [altura, radio]. h = hombre (hombros anchos), m = mujer (cintura marcada, cadera más ancha).
const TORSO={h:[[.54,0],[.56,.075],[.6,.135],[.66,.17],[.72,.178],[.8,.165],[.88,.153],[.96,.158],[1.04,.172],[1.11,.18],[1.17,.152],[1.21,.085],[1.25,.048]],
             m:[[.54,0],[.56,.075],[.6,.142],[.66,.186],[.72,.19],[.8,.158],[.88,.135],[.96,.14],[1.04,.156],[1.11,.156],[1.17,.128],[1.21,.076],[1.25,.044]]};
function torsoR(sx,y){const P=TORSO[sx];if(y<=P[0][0])return P[0][1];for(let i=1;i<P.length;i++)if(y<=P[i][0]){const[a,ra]=P[i-1],[b,rb]=P[i];const t=(y-a)/(b-a);return ra+(rb-ra)*(1-Math.cos(Math.PI*t))/2}return P[P.length-1][1]}
function latheC(pts,seg=32,ph=Math.PI,len=Math.PI*2){return new T.LatheGeometry(pts.map(([r,y])=>new T.Vector2(Math.max(.0005,r),y)),seg,ph,len)}
// Une las normales de la costura (la de atrás) para que no se vea una línea.
function fixSeam(g,np,seg){const n=g.attributes.normal;for(let j=0;j<np;j++){const a=j,b=seg*np+j;const x=(n.getX(a)+n.getX(b))/2,y=(n.getY(a)+n.getY(b))/2,z=(n.getZ(a)+n.getZ(b))/2;n.setXYZ(a,x,y,z);n.setXYZ(b,x,y,z)}}
// Aplana el torso y, en mujer, agrega el busto. Se aplica igual al cuerpo y a cada capa de ropa: por eso calzan.
function shapeT(g,sx,np,seg=32){const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);let z=p.getZ(i);const r=Math.hypot(x,z)||1;z*=CZ;
    if(sx==='m'&&z>0&&y>.95&&y<1.13){const f=Math.pow(Math.max(0,p.getZ(i)/r),2);z+=.034*Math.sin(Math.PI*(y-.95)/.18)*f}p.setZ(i,z)}
  g.computeVertexNormals();if(np)fixSeam(g,np,seg);return g}
function torsoGeo(sx,y0,y1,off,n=20,cap=false){const pts=[];if(cap)pts.push([0,y0]);for(let i=0;i<=n;i++){const y=y0+(y1-y0)*i/n;pts.push([torsoR(sx,y)+off,y])}return shapeT(latheC(pts),sx,pts.length)}
// Falda / faldón / abrigo: nace en la cintura y se abre hacia abajo. Nunca es más angosto que el cuerpo ni que las piernas.
function skirtGeo(sx,y0,len,fl,off,zs=.9,n=14){const pts=[],top=torsoR(sx,y0)+off;for(let i=0;i<=n;i++){const t=i/n,y=y0-len*(1-t);
    const body=y>.56?torsoR(sx,y)+off:.185+off;pts.push([Math.max(body,.18+off,top+fl*Math.pow(1-t,1.25)),y])}
  const g=latheC(pts,36);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)*zs);g.computeVertexNormals();fixSeam(g,pts.length,36);return g}
// Tubo para brazos y piernas: arriba en 0, hacia -y. El frente queda al centro de la textura.
function tubeGeo(r0,r1,len,seg=18){const g=new T.CylinderGeometry(r0,r1,len,seg,2,true,Math.PI,Math.PI*2);g.translate(0,-len/2,0);return g}
// Contorno de tinta empujando la malla por sus normales (sirve para piezas grandes que no están centradas).
function hull(m,w=.007,mat){const g=m.geometry.clone();const p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++)p.setXYZ(i,p.getX(i)+n.getX(i)*w,p.getY(i)+n.getY(i)*w,p.getZ(i)+n.getZ(i)*w);
  const o=new T.Mesh(g,mat||OUT);m.add(o);return o}
function addH(p,geo,mat,pos,rot,scl,w=.007,om){const m=add(p,geo,mat,pos,rot,scl,0);if(w)hull(m,w,om);return m}
// Telas recortadas (aberturas, flecos, tabardos): la transparencia de la textura define la silueta.
function matA(map,o){return matT(map,Object.assign({alphaTest:.5,side:T.DoubleSide},o||{}))}
const OUTA={};function outA(map){return OUTA[map.uuid]||(OUTA[map.uuid]=new T.MeshBasicMaterial({color:0x17121f,map,alphaTest:.5,side:T.BackSide}))}

/* ---- Texturas pintadas de ropa (lienzo: x=256 es el frente, los bordes son la espalda; arriba es arriba) ---- */
const ck=o=>JSON.stringify(o);
function hemTrim(g,w,y,h,col,tier){trim(g,y,h,w,col,tier);g.fillStyle=shade(col,.45);g.fillRect(0,y-3,w,2)}
function flower(g,x,y,s,col){g.save();g.translate(x,y);g.fillStyle=col;for(let i=0;i<5;i++){g.rotate(Math.PI*2/5);g.beginPath();g.ellipse(0,-s*.55,s*.32,s*.55,0,0,7);g.fill()}g.fillStyle=shade(col,1.6);g.beginPath();g.arc(0,0,s*.25,0,7);g.fill();g.restore()}
function frog(g,x,y,col){g.strokeStyle=col;g.lineWidth=4;g.beginPath();g.ellipse(x-9,y,8,5,0,0,7);g.ellipse(x+9,y,8,5,0,0,7);g.stroke();g.fillStyle=col;g.beginPath();g.arc(x,y,4,0,7);g.fill()}
function texTopC(s){return ptex('ctop'+ck(s),512,512,(g,w,h)=>{const{c,c2,t,u,m,f}=s,tier=s.tier||0;
  vgrad(g,0,0,w,h,shade(c,1.2),shade(c,.74));noise(g,w,h,900,.04);
  // costuras de los costados (le dan forma al torso)
  for(const x of[128,384])stitch(g,x,0,x,h,shade(c,1.5),6);
  if(f==='plate'){const M0=m||'#b7c1cc';
    // peto: forma de escudo al frente, con arista central, pectorales y remaches
    g.save();g.beginPath();g.moveTo(150,30);g.quadraticCurveTo(256,10,362,30);g.lineTo(372,300);g.quadraticCurveTo(256,350,140,300);g.closePath();
    const q=g.createLinearGradient(140,0,372,0);q.addColorStop(0,shade(M0,.62));q.addColorStop(.42,shade(M0,1.35));q.addColorStop(.5,shade(M0,1.05));q.addColorStop(1,shade(M0,.6));g.fillStyle=q;g.fill();
    g.clip();vgrad(g,0,200,w,150,'rgba(0,0,0,0)','rgba(0,0,0,.3)');scratches(g,w,h,40,.18);g.restore();
    g.strokeStyle=shade(M0,.4);g.lineWidth=3;g.beginPath();g.moveTo(256,30);g.lineTo(256,320);g.stroke();
    g.strokeStyle=shade(M0,1.7);g.lineWidth=2;g.beginPath();g.moveTo(259,30);g.lineTo(259,318);g.stroke();
    g.strokeStyle=shade(M0,.45);g.lineWidth=3;for(const k of[-1,1]){g.beginPath();g.moveTo(256,170);g.quadraticCurveTo(256+k*70,215,256+k*112,150);g.stroke()}
    g.strokeStyle=t;g.lineWidth=7;g.beginPath();g.moveTo(150,30);g.lineTo(140,300);g.quadraticCurveTo(256,350,372,300);g.lineTo(362,30);g.stroke();
    for(let y=60;y<300;y+=40){rivet(g,152,y,5,t);rivet(g,360,y,5,t)}
    motif(g,s.mo,256,110,34,t);if(tier>=2)for(const k of[-1,1])filigree(g,256+k*50,120,16,k,t);if(tier>=3)gem(g,256,110,11,s.gem||'#ff5a7a');
    // faldar de láminas del abdomen
    for(let i=0;i<3;i++){const y=338+i*48;vgrad(g,0,y,w,44,shade(M0,1.25),shade(M0,.6));g.fillStyle=shade(M0,.35);g.fillRect(0,y+42,w,4);for(let x=20;x<w;x+=64)rivet(g,x,y+14,4,t)}
    // espaldar
    for(const[x0,x1]of[[0,90],[422,512]]){vgrad(g,x0,20,x1-x0,300,shade(M0,1.1),shade(M0,.55));for(let y=50;y<300;y+=50)rivet(g,x0?x0+14:x1-14,y,4,t)}}
  else if(f==='robe'||f==='onesie'){
    g.fillStyle=u||'#e8e2d0';g.beginPath();g.moveTo(206,0);g.lineTo(306,0);g.lineTo(256,96);g.fill();
    vtrim(g,226,96,60,h-96,c2);for(let y=150;y<h-40;y+=92)motif(g,s.mo,256,y,18,t);
    g.strokeStyle=t;g.lineWidth=8;g.beginPath();g.moveTo(200,0);g.lineTo(256,100);g.lineTo(312,0);g.stroke();
    if(f==='onesie'){g.fillStyle=shade(c,1.4);g.beginPath();g.ellipse(256,300,90,120,0,0,7);g.fill();for(let y=60;y<h;y+=70){g.fillStyle='#fff7d6';g.beginPath();g.arc(256,y,9,0,7);g.fill()}}
    if(tier>=2)for(const k of[-1,1])filigree(g,256+k*60,170,18,k,t)}
  else if(f==='cross'){
    g.fillStyle=u||'#f3ead8';g.beginPath();g.moveTo(190,0);g.lineTo(322,0);g.lineTo(256,190);g.fill();
    g.fillStyle=c;g.beginPath();g.moveTo(322,0);g.lineTo(240,250);g.lineTo(212,250);g.lineTo(282,0);g.fill();
    g.strokeStyle=c2;g.lineWidth=26;g.beginPath();g.moveTo(190,-10);g.lineTo(256,190);g.lineTo(306,330);g.stroke();
    g.strokeStyle=c2;g.beginPath();g.moveTo(322,-10);g.lineTo(226,262);g.stroke();
    g.strokeStyle=shade(c2,1.5);g.lineWidth=3;g.beginPath();g.moveTo(178,-10);g.lineTo(244,190);g.moveTo(334,-10);g.lineTo(238,262);g.stroke();
    if(s.mo&&s.mo!=='diamond')motif(g,s.mo,150,150,26,shade(c2,1.1))}
  else if(f==='qipao'){
    // cuello mao, cierre en diagonal con botones de nudo y flores bordadas
    vgrad(g,0,0,w,34,shade(c2,1.3),shade(c2,.7));g.fillStyle=shade(c2,.4);g.fillRect(0,32,w,3);
    g.strokeStyle=c2;g.lineWidth=14;g.beginPath();g.moveTo(256,34);g.quadraticCurveTo(300,60,330,130);g.lineTo(336,h);g.stroke();
    g.strokeStyle=shade(c2,1.6);g.lineWidth=3;g.beginPath();g.moveTo(250,40);g.quadraticCurveTo(294,64,322,132);g.lineTo(328,h);g.stroke();
    for(const[x,y]of[[288,62],[318,104],[333,170],[335,240]])frog(g,x,y,shade(c2,1.2));
    for(const[x,y,z]of[[190,150,22],[210,260,16],[300,300,20],[170,360,14],[60,200,18],[450,220,18]])flower(g,x,y,z,shade(c2,1.15))}
  else if(f==='laced'){
    g.fillStyle=u||'#e8e2d0';g.beginPath();g.moveTo(236,0);g.lineTo(276,0);g.lineTo(262,320);g.lineTo(250,320);g.fill();
    g.strokeStyle=t;g.lineWidth=4;for(let y=30;y<300;y+=34){g.beginPath();g.moveTo(240,y);g.lineTo(272,y+26);g.moveTo(272,y);g.lineTo(240,y+26);g.stroke()}
    for(const k of[-1,1])stitch(g,256+k*30,0,256+k*16,330,shade(c,1.8),5);
    g.fillStyle=shade(c,.7);g.fillRect(150,220,60,50);stitch(g,150,222,210,222,shade(c,1.7),4);rivet(g,180,236,5,t)}
  else if(f==='coat'||f==='suit'||f==='vest'){
    if(f!=='suit'){g.fillStyle=u||'#e8e2d0';g.fillRect(230,0,52,h);if(s.tie){g.fillStyle=s.tie;g.beginPath();g.moveTo(246,20);g.lineTo(266,20);g.lineTo(272,150);g.lineTo(256,175);g.lineTo(240,150);g.fill()}}
    for(const k of[-1,1]){vtrim(g,256+k*30-(k>0?0:14),0,14,h,c2);if(f!=='vest')for(let y=50;y<h-60;y+=62){rivet(g,256+k*52,y,6,t)}
      g.fillStyle=shade(c2,.85);g.beginPath();g.moveTo(256+k*26,0);g.lineTo(256+k*90,0);g.lineTo(256+k*40,120);g.fill();g.strokeStyle=t;g.lineWidth=3;g.stroke()}
    if(f==='suit'){g.strokeStyle=shade(c,.5);g.lineWidth=4;for(const k of[-1,1]){g.beginPath();g.moveTo(256+k*110,0);g.quadraticCurveTo(256+k*60,200,256+k*90,h);g.stroke()}
      g.strokeStyle=c2;g.lineWidth=16;g.beginPath();g.moveTo(140,40);g.lineTo(372,330);g.stroke();rivet(g,256,185,8,t)}
    if(tier>=2)filigree(g,180,200,18,-1,t)}
  if(s.glow){g.strokeStyle=s.glow;g.lineWidth=5;for(const k of[-1,1]){g.beginPath();g.moveTo(256+k*40,0);g.lineTo(256+k*60,h);g.stroke()}}
  if(f!=='onesie'){hemTrim(g,w,h-26,26,t,tier);trim(g,0,12,w,t,tier)}})}
// Mapa de brillo (solo trajes ganados jugando): costuras que brillan.
function texGlowC(s){return ptex('cglow'+ck(s),512,512,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);g.strokeStyle='#fff';g.lineWidth=6;g.shadowColor='#fff';g.shadowBlur=10;
  for(const k of[-1,1]){g.beginPath();g.moveTo(256+k*40,0);g.lineTo(256+k*60,h);g.stroke();g.beginPath();g.moveTo(256+k*120,40);g.quadraticCurveTo(256+k*90,220,256+k*140,h);g.stroke()}
  if(s.cracks){for(let i=0;i<14;i++){let x=40+Math.random()*430,y=Math.random()*h;g.beginPath();g.moveTo(x,y);for(let k=0;k<5;k++){x+=Math.random()*30-15;y+=8+Math.random()*16;g.lineTo(x,y)}g.stroke()}}})}
// Falda / faldón. open: front (abertura adelante), sides (tabardo: paño adelante y atrás), back (colas de abrigo), split4 (cuatro paños), tatter (flecos rasgados).
function texSkirtC(s){return ptex('cskirt'+ck(s),512,256,(g,w,h)=>{const{c,c2,t}=s,tier=s.tier||0;
  if(s.panels){s.panels.forEach((pc,i)=>{vgrad(g,i*w/s.panels.length,0,w/s.panels.length,h,shade(pc,1.2),shade(pc,.7))})}else vgrad(g,0,0,w,h,shade(c,1.15),shade(c,.7));
  for(let x=16;x<w;x+=32){g.fillStyle='rgba(0,0,0,.14)';g.fillRect(x,0,3,h);g.fillStyle='rgba(255,255,255,.1)';g.fillRect(x+3,0,2,h)}
  if(s.apron){g.fillStyle='#fbfaf6';g.beginPath();g.moveTo(190,0);g.lineTo(322,0);g.lineTo(340,h-20);g.quadraticCurveTo(256,h,172,h-20);g.fill();g.strokeStyle='#d9d4c8';g.lineWidth=3;g.stroke()}
  if(s.plaid){g.globalAlpha=.25;g.fillStyle=c2;for(let x=0;x<w;x+=48)g.fillRect(x,0,12,h);for(let y=0;y<h;y+=48)g.fillRect(0,y,w,12);g.globalAlpha=1}
  hemTrim(g,w,h-30,30,t,tier);if(c2&&!s.plaid)trim(g,h-46,12,w,c2,0);trim(g,0,10,w,t,0);
  if(s.mo)for(let x=64;x<w;x+=128)motif(g,s.mo,x,h-66,13,t);if(tier>=3)for(let x=0;x<w;x+=128)gem(g,x+64,h-15,6,'#ff5a7a');
  g.globalCompositeOperation='destination-out';g.fillStyle='#000';
  const cut=(x0,x1,top)=>{g.beginPath();g.moveTo(x0+(x1-x0)*.45,top);g.lineTo(x1-(x1-x0)*.45,top);g.lineTo(x1,h+2);g.lineTo(x0,h+2);g.fill()};
  if(s.open==='front')cut(196,316,30);
  if(s.open==='sides'){cut(82,176,20);cut(336,430,20)}
  if(s.open==='back')cut(120,392,8);
  if(s.open==='split4')for(const x of[0,128,256,384])cut(x-26,x+26,40);
  if(s.open==='tatter'||s.tat){for(let x=0;x<w;x+=24){const d=20+Math.random()*50;g.beginPath();g.moveTo(x,h+2);g.lineTo(x+12,h-d);g.lineTo(x+24,h+2);g.fill()}}
  g.globalCompositeOperation='source-over'})}
function texPlainC(c,c2,t,kind){return ptex('cpl'+c+c2+t+kind,256,256,(g,w,h)=>{vgrad(g,0,0,w,h,shade(c,1.18),shade(c,.72));noise(g,w,h,400,.05);
  stitch(g,w/2,0,w/2,h,shade(c,1.6),6);if(kind==='stripe'&&c2){g.fillStyle=c2;g.fillRect(0,0,14,h);g.fillRect(w-14,0,14,h)}
  if(kind==='cuff'&&t){hemTrim(g,w,h-30,30,t,0)}if(kind==='boot'){trim(g,0,24,w,t,0);for(const y of[90,170]){g.fillStyle=shade(c,.5);g.fillRect(0,y,w,16);g.fillStyle=t;g.fillRect(w/2-12,y-3,24,22);g.fillStyle=shade(c,.4);g.fillRect(w/2-6,y+3,12,10)}}
  if(kind==='wrap'){g.fillStyle='#eadfc8';g.fillRect(0,0,w,h);for(let y=-w;y<h+w;y+=22){g.fillStyle='rgba(0,0,0,.18)';g.beginPath();g.moveTo(0,y);g.lineTo(w,y+40);g.lineTo(w,y+43);g.lineTo(0,y+3);g.fill()}}
  if(kind==='metal'){vgrad(g,0,0,w,h,shade(c,1.4),shade(c,.6));for(let y=40;y<h;y+=60){g.fillStyle=shade(c,.4);g.fillRect(0,y,w,4);for(let x=20;x<w;x+=60)rivet(g,x,y+14,4,t)}}})}
function texHairC(col){return ptex('chair'+col,256,256,(g,w,h)=>{vgrad(g,0,0,w,h,shade(col,1.12),shade(col,.78));
  g.strokeStyle=shade(col,.62);g.lineWidth=2;for(let x=0;x<w;x+=9){g.beginPath();g.moveTo(x,0);g.quadraticCurveTo(x+6,h*.5,x-3,h);g.stroke()}
  g.fillStyle=shade(col,1.55);for(let x=0;x<w;x+=32){g.beginPath();g.ellipse(x+16,h*.32,13,5,0,0,7);g.fill()}})}
function texHoodC(c,t){return ptex('chood'+c+t,512,256,(g,w,h)=>{vgrad(g,0,0,w,h,shade(c,1.15),shade(c,.6));noise(g,w,h,500,.05);for(const x of[0,w-22]){vtrim(g,x,0,22,h,t)}hemTrim(g,w,h-20,20,t,0)})}

/* ---- Cara: ojos grandes pintados, boca chica y rubor. Se pinta una versión con ojos cerrados para el parpadeo. ---- */
const EYEC=['#6b3e22','#8a4a2a','#c58a1a','#4a7ac8','#c0392b','#3a6fd8','#8a4bd6','#2f9a6a'];
function paintEye(g,cx,cy,ew,eh,col,sx,s,closed){g.save();g.lineCap='round';g.lineJoin='round';const ink='#22141c';
  // ceja
  g.strokeStyle=shade(col,.4);g.lineWidth=sx==='h'?7:4;g.beginPath();g.moveTo(cx-s*ew*.42,cy-eh*.78+(sx==='h'?6:0));g.quadraticCurveTo(cx,cy-eh*(sx==='h'?.88:.95),cx+s*ew*.5,cy-eh*.74);g.stroke();
  if(closed){g.strokeStyle=ink;g.lineWidth=7;g.beginPath();g.moveTo(cx-ew*.55,cy);g.quadraticCurveTo(cx,cy+eh*.3,cx+ew*.55,cy);g.stroke();
    if(sx==='m'){g.lineWidth=4;g.beginPath();g.moveTo(cx+s*ew*.5,cy);g.lineTo(cx+s*ew*.72,cy-eh*.12);g.stroke()}g.restore();return}
  g.fillStyle='#ffffff';g.beginPath();g.ellipse(cx,cy+eh*.04,ew*.5,eh*.46,0,0,7);g.fill();
  const ig=g.createLinearGradient(0,cy-eh*.42,0,cy+eh*.46);ig.addColorStop(0,shade(col,.3));ig.addColorStop(.5,col);ig.addColorStop(1,shade(col,1.55));
  g.fillStyle=ig;g.beginPath();g.ellipse(cx-s*ew*.04,cy+eh*.08,ew*.4,eh*.4,0,0,7);g.fill();g.strokeStyle=shade(col,.35);g.lineWidth=2.5;g.stroke();
  g.fillStyle=shade(col,.18);g.beginPath();g.ellipse(cx-s*ew*.04,cy+eh*.12,ew*.16,eh*.2,0,0,7);g.fill();
  g.fillStyle='#ffffff';g.beginPath();g.ellipse(cx-ew*.17,cy-eh*.08,ew*.14,eh*.15,-.3,0,7);g.fill();g.beginPath();g.ellipse(cx+ew*.14,cy+eh*.26,ew*.07,eh*.06,0,0,7);g.fill();
  // párpado superior grueso (la línea que más se lee desde lejos)
  g.strokeStyle=ink;g.lineWidth=sx==='h'?9:10;g.beginPath();g.moveTo(cx-ew*.57,cy-eh*.12+(sx==='h'?s*-4:0));g.quadraticCurveTo(cx,cy-eh*.66,cx+ew*.57,cy-eh*.12-(sx==='h'?s*-4:0));g.stroke();
  if(sx==='m'){g.lineWidth=5;for(let k=0;k<2;k++){g.beginPath();g.moveTo(cx+s*ew*(.46-k*.12),cy-eh*(.26+k*.08));g.lineTo(cx+s*ew*(.72-k*.12),cy-eh*(.42+k*.1));g.stroke()}}
  g.lineWidth=3;g.beginPath();g.moveTo(cx-ew*.18,cy+eh*.5);g.quadraticCurveTo(cx,cy+eh*.54,cx+ew*.24,cy+eh*.47);g.stroke();g.restore()}
function texFace(sx,eye,closed,mood){return ptex('face'+sx+eye+(closed?1:0)+(mood||''),512,256,(g,w,h)=>{
  for(const s of[-1,1])paintEye(g,256+s*80,130,sx==='h'?62:66,sx==='h'?72:86,eye,sx,s,closed);
  const bl=(x)=>{const q=g.createRadialGradient(x,184,2,x,184,30);q.addColorStop(0,'rgba(255,120,140,.42)');q.addColorStop(1,'rgba(255,120,140,0)');g.fillStyle=q;g.fillRect(x-32,150,64,70)};bl(256-118);bl(256+118);
  g.strokeStyle='#7a2f3a';g.lineCap='round';g.lineWidth=4;g.beginPath();
  if(mood==='grit'){g.moveTo(244,218);g.lineTo(268,216)}else if(sx==='m'){g.moveTo(246,214);g.quadraticCurveTo(256,224,266,214)}else{g.moveTo(244,216);g.quadraticCurveTo(256,222,268,215)}g.stroke()})}

/* ---- Medidas fijas del cuerpo ---- */
const CHB={sh:[.205,1.135],arm:[.054,.047,.245],fore:[.047,.04,.225],hand:.062,hip:[.088,.66],thigh:[.074,.062,.27],shin:[.06,.05,.255],neck:1.2,head:1.53};
function headR(y){if(y>=0){const t=Math.min(1,y/.31);return .3*Math.sqrt(Math.max(0,1-t*t))}const t=Math.min(1,-y/.27);return .3*Math.sqrt(Math.max(0,1-Math.pow(t,2.4)))*(1-.28*t*t)}
function headGeo(k=1,off=0,y0=-.27,y1=.31,ph=Math.PI,len=Math.PI*2,n=28,seg=36){const pts=[];for(let i=0;i<=n;i++){const y=y0+(y1-y0)*i/n;pts.push([headR(y)*k+off,y])}
  const g=latheC(pts,seg,ph,len);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)*.95);g.computeVertexNormals();if(len>6.28)fixSeam(g,pts.length,seg);return g}
const headPt=(phi,y,k=1.07,off=.012)=>{const r=headR(y)*k+off;return[r*Math.sin(phi),y,r*Math.cos(phi)*.95]};

/* ---- Pelo: casco + mechones gruesos en punta (la marca del estilo) ---- */
function lock(p,mat,phi,y,len,wid,out=.3,tw=0,flat=.45){const q=grp(p,headPt(phi,y));q.rotation.order='YXZ';q.rotation.set(Math.PI-out,phi,tw);
  const geo=cone(wid,len,6);geo.translate(0,len/2,0);add(q,geo,mat,[0,0,0],[0,0,0],[1,1,flat],.006);return q}
function spike(p,mat,phi,y,len,wid,el=.6,tw=0){const q=grp(p,headPt(phi,y,1.02,0));q.rotation.order='YXZ';q.rotation.set(Math.PI/2-el,phi,tw);
  const geo=cone(wid,len,6);geo.translate(0,len/2,0);add(q,geo,mat,[0,0,0],[0,0,0],[1,1,.6],.006);return q}
function tail(p,mat,pos,segs,dir=[0,0,0],phase=0){let q=grp(p,pos,dir);const ch=[];segs.forEach(([r0,r1,l],i)=>{add(q,cyl(r1,r0,l,10),mat,[0,-l/2,0],[0,0,0],[1,1,.85],.006);const n=grp(q,[0,-l,0],[.12,0,0]);ch.push(n);q=n});
  add(q,cone(segs[segs.length-1][1],.08,8),mat,[0,-.04,0],[Math.PI,0,0],[1,1,.85],.006);
  ticks.push(t=>ch.forEach((c,i)=>{c.rotation.z=Math.sin(t*1.8+phase-i*.7)*.06;c.rotation.x=.1+Math.sin(t*1.4+phase-i*.5)*.05}));return ch}
function chibiHair(h,sx,hs,col,cover){const cap=matT(texHairC(col)),m=M(col),dk=M(shade(col,.85));
  const P={cap:[],back:[]};
  if(cover!=='full'){P.cap.push(addH(h,headGeo(1.07,.012,.04,.315),cap,[0,0,0],[0,0,0],[1,1,1],.006));
    P.back.push(addH(h,headGeo(1.07,.012,-.235,.08,1.05,Math.PI*2-2.1),cap,[0,0,0],[0,0,0],[1,1,1],.006))}
  // flequillo: 5–7 mechones en punta que tapan la frente hasta las cejas
  const bangs=sx==='m'?[[-.62,.15,.17,.07,-.15],[-.33,.2,.2,.075,-.05],[-.06,.22,.17,.07,.08],[.2,.21,.2,.075,.05],[.47,.17,.18,.07,.12],[.72,.12,.16,.06,.2]]
    :[[-.6,.17,.15,.07,-.2],[-.3,.22,.19,.08,-.05],[0,.23,.16,.075,.05],[.3,.22,.19,.08,.08],[.6,.17,.15,.07,.2]];
  for(const[ph,y,l,wd,tw]of bangs)lock(h,m,ph,y,l*(hs===3?1.15:1),wd,.42,tw,.5);
  // mechones laterales sobre las mejillas
  for(const s of[-1,1])lock(h,m,s*1.18,.08,sx==='m'?(hs===1?.5:.34):.24,.065,.18,-s*.05,.55);
  if(cover==='full')return P;
  if(hs===0||hs===2||hs===3){for(let i=0;i<7;i++){const ph=Math.PI+(i-3)*.42;lock(h,dk,ph,-.16,sx==='m'?.2:.14,.07,.2,0,.55)}}
  if(sx==='m'&&hs===0)for(let i=0;i<5;i++){const ph=Math.PI+(i-2)*.6;lock(h,m,ph,-.05,.3,.09,.35,0,.6)}
  if(hs===1){// largo: masa detrás de la espalda con puntas
    const pts=[];for(let i=0;i<=14;i++){const y=-.25-(sx==='m'?.62:.32)*(1-i/14);pts.push([.255+(y+.25)*.05,y])}pts.push([headR(-.12)*1.07+.012,-.12]);
    const g=latheC(pts,24,Math.PI-1.45,2.9);const pp=g.attributes.position;for(let i=0;i<pp.count;i++)pp.setZ(i,pp.getZ(i)*.85-.02);g.computeVertexNormals();P.back.push(addH(h,g,cap,[0,0,0],[0,0,0],[1,1,1],.006));
    const yb=-.25-(sx==='m'?.62:.32);for(let i=0;i<7;i++){const a=Math.PI-1.3+i*2.6/6;const r=.25;const q=grp(h,[r*Math.sin(a),yb+.02,r*Math.cos(a)*.85-.02]);add(q,cone(.06,.13,5),m,[0,-.05,0],[Math.PI,0,0],[1,1,.55],.006)}}
  if(hs===2){if(sx==='h')tail(h,m,[0,.12,-.29],[[.06,.05,.16],[.05,.035,.16],[.035,.02,.12]],[.9,0,0]);
    else for(const s of[-1,1]){add(h,sph(.05,12,10),M('#e84a5f'),[s*.25,.15,-.08],[0,0,0],[1,1,1],.005);tail(h,m,[s*.29,.1,-.1],[[.08,.07,.2],[.07,.05,.22],[.05,.03,.2]],[.15,0,s*.35],s)}}
  if(hs===3){if(sx==='h')for(const[ph,y,l,el]of[[0,.29,.2,1.1],[.7,.25,.22,.75],[-.7,.25,.22,.75],[1.5,.18,.2,.45],[-1.5,.18,.2,.45],[2.4,.15,.22,.35],[-2.4,.15,.22,.35],[Math.PI,.12,.24,.25]])spike(h,m,ph,y,l,.075,el);
    else{add(h,sph(.055,12,10),M('#ffd34a'),[0,.28,-.2],[0,0,0],[1,1,1],.005);tail(h,m,[0,.3,-.22],[[.07,.06,.2],[.06,.045,.22],[.045,.025,.22]],[1.6,0,0])}}
  return P}

/* ---- Ropa por capas, toda medida contra el cuerpo ---- */
// Cada clase tiene su conjunto de hombre y de mujer. c: color principal, c2: secundario, t: ribete/metal noble, m: metal.
const ROPA={
 guardian:{pal:{c:'#2f4f8a',c2:'#d9a93a',t:'#d9a93a',m:'#a3afbf',u:'#e8e2d0',l:'#6b4a33'},
  h:{top:{f:'plate'},sk:{len:.21,fl:.05,open:'sides'},sl:{c:'#26365e'},pa:{c:'#3b3446'},bo:{h:.24,metal:1},gl:{ty:'gaunt'},pd:{t:'plate'},co:{t:'gorget'},be:{pouch:2},cape:{len:.78}},
  m:{top:{f:'plate'},sk:{len:.25,fl:.13,open:'front'},sl:{c:'#26365e'},pa:{c:'#26263a'},bo:{h:.3,metal:1},gl:{ty:'gaunt'},pd:{t:'round'},co:{t:'gorget'},be:{pouch:1},cape:{len:.72}}},
 paladin:{pal:{c:'#f4efe2',c2:'#f3d36b',t:'#e2b84a',m:'#e9dcb0',u:'#ffffff',l:'#8a6a3a'},
  h:{top:{f:'plate'},sk:{len:.32,fl:.08,open:'sides'},sl:{c:'#f4efe2'},pa:{c:'#d9d2c0'},bo:{h:.26,metal:1},gl:{ty:'gaunt'},pd:{t:'plate',big:1},co:{t:'high'},be:{},cape:{len:.95,c:'#e2b84a'}},
  m:{top:{f:'plate'},sk:{len:.42,fl:.16,open:'front'},sl:{c:'#f4efe2'},pa:{c:'#e8e2d0'},bo:{h:.3,metal:1},gl:{ty:'gaunt'},pd:{t:'round',big:1},co:{t:'high'},be:{},cape:{len:.95,c:'#e2b84a'}}},
 berserker:{pal:{c:'#5a2a2a',c2:'#3a2626',t:'#b08a5a',m:'#6d5656',u:'#3a2626',l:'#4a3020'},
  h:{top:{f:'plate'},sk:{len:.24,fl:.07,open:'tatter'},sl:{none:1},pa:{c:'#2a2020'},bo:{h:.26,metal:1},gl:{ty:'gaunt'},pd:{t:'spike',side:-1,big:1},co:{t:'fur'},be:{pouch:1,heavy:1}},
  m:{top:{f:'plate'},sk:{len:.27,fl:.1,open:'tatter'},sl:{none:1},pa:{c:'#2a2020'},bo:{h:.32,metal:1},gl:{ty:'gaunt'},pd:{t:'spike',side:-1,big:1},co:{t:'fur'},be:{heavy:1}}},
 runico:{pal:{c:'#1f3a44',c2:'#5ff0d8',t:'#9fe7d8',m:'#4f6878',u:'#16262e',l:'#2a3a40',glow:'#5ff0d8'},
  h:{top:{f:'plate'},coat:{len:.5,fl:.12,open:'front'},sl:{c:'#1f3a44'},pa:{c:'#16262e'},bo:{h:.28,metal:1},gl:{ty:'gaunt'},pd:{t:'blade'},co:{t:'high'},be:{},cape:{len:.8}},
  m:{top:{f:'plate'},sk:{len:.2,fl:.08},coat:{len:.52,fl:.14,open:'front'},sl:{c:'#1f3a44'},pa:{c:'#16262e'},bo:{h:.32,metal:1},gl:{ty:'gaunt'},pd:{t:'blade'},co:{t:'high'},be:{},cape:{len:.8}}},
 arcanista:{pal:{c:'#2a3570',c2:'#3f5ab8',t:'#d9a93a',u:'#e8e2d0',l:'#4a3a2a'},
  h:{top:{f:'robe'},coat:{len:.56,fl:.13,open:'front'},sl:{fl:.07},pa:{c:'#1f2440'},bo:{h:.16},co:{t:'high'},be:{sash:'#d9a93a'},x:['book']},
  m:{top:{f:'robe'},sk:{len:.2,fl:.11},coat:{len:.58,fl:.15,open:'front'},sl:{fl:.07},pa:{c:'#1f2440',tights:1},bo:{h:.34},co:{t:'high'},be:{sash:'#d9a93a'},x:['book']}},
 elemental:{pal:{c:'#b8432a',c2:'#f1e6cf',t:'#e2b84a',u:'#f1e6cf',l:'#5a3a2a'},
  h:{top:{f:'robe'},sk:{len:.5,fl:.14,open:'split4',panels:['#c0392b','#2f6fb0','#e0b43a','#f1e6cf']},sl:{fl:.06},pa:{c:'#3a2a26'},bo:{h:.16},co:{t:'high'},be:{sash:'#e2b84a'}},
  m:{top:{f:'robe'},sk:{len:.34,fl:.14,open:'split4',panels:['#c0392b','#2f6fb0','#e0b43a','#f1e6cf']},sl:{fl:.06},pa:{c:'#3a2a26',tights:1},bo:{h:.3},co:{t:'high'},be:{sash:'#e2b84a'}}},
 brujo:{pal:{c:'#3a2450',c2:'#1a1220',t:'#9a7ac8',u:'#1a1220',l:'#2a1a2a'},
  h:{top:{f:'robe'},coat:{len:.6,fl:.16,open:'front',tat:1},sl:{fl:.09},pa:{c:'#1a1220'},bo:{h:.2},co:{t:'high'},be:{chains:1}},
  m:{top:{f:'robe'},sk:{len:.26,fl:.1,open:'tatter'},coat:{len:.6,fl:.16,open:'front',tat:1},sl:{fl:.09},pa:{c:'#1a1220',tights:1},bo:{h:.34},co:{t:'high'},be:{chains:1}}},
 crono:{pal:{c:'#1f3550',c2:'#2c5a7a',t:'#7ff7ff',u:'#e9f7ff',l:'#2a3a4a'},
  h:{top:{f:'coat'},coat:{len:.5,fl:.08,open:'back'},sl:{c:'#1f3550'},pa:{c:'#16243a'},bo:{h:.26},gl:{},co:{t:'high'},be:{watch:1}},
  m:{top:{f:'coat'},sk:{len:.2,fl:.12},coat:{len:.5,fl:.1,open:'back'},sl:{c:'#1f3550'},pa:{c:'#16243a',tights:1},bo:{h:.32},gl:{},co:{t:'high'},be:{watch:1}}},
 rastreador:{pal:{c:'#6b4a33',c2:'#3f7a3a',t:'#c9a86a',u:'#3f7a3a',l:'#6b4a33'},
  h:{top:{f:'laced'},sk:{len:.13,fl:.06,open:'split4',c:'#3f7a3a'},sl:{c:'#3f7a3a'},pa:{c:'#5a4030'},bo:{h:.27},gl:{ty:'bracer'},pd:{t:'leather',side:1},be:{pouch:2},x:['quiver']},
  m:{top:{f:'laced'},sk:{len:.18,fl:.08,open:'split4',c:'#3f7a3a'},sl:{c:'#3f7a3a'},pa:{c:'#5a4030',shorts:1},bo:{h:.34},gl:{ty:'bracer'},pd:{t:'leather',side:1},be:{pouch:1},x:['quiver']}},
 franco:{pal:{c:'#6b4a2f',c2:'#8a2a2a',t:'#c9a86a',u:'#e8e2d0',l:'#4a3020'},
  h:{top:{f:'vest',c:'#8a2a2a'},coat:{len:.56,fl:.1,open:'front'},sl:{c:'#6b4a2f'},pa:{c:'#3a2a20'},bo:{h:.28},gl:{},be:{pouch:2},x:['bandolier','quiver']},
  m:{top:{f:'vest',c:'#8a2a2a'},sk:{len:.16,fl:.08,c:'#3a2a20'},coat:{len:.56,fl:.12,open:'front'},sl:{c:'#6b4a2f'},pa:{c:'#3a2a20',tights:1},bo:{h:.36},gl:{},be:{pouch:1},x:['bandolier','quiver']}},
 sombra:{pal:{c:'#2b2f3a',c2:'#c0392b',t:'#8a8fa0',u:'#1c1e26',l:'#22252e'},
  h:{top:{f:'suit'},sk:{len:.16,fl:.05,open:'split4'},sl:{c:'#2b2f3a'},pa:{c:'#1c1e26'},bo:{h:.3},gl:{},co:{t:'scarf',c:'#c0392b'},be:{pouch:1,knife:1}},
  m:{top:{f:'suit'},sk:{len:.17,fl:.07,open:'split4'},sl:{c:'#2b2f3a'},pa:{c:'#1c1e26',tights:1},bo:{h:.36},gl:{},co:{t:'scarf',c:'#c0392b'},be:{knife:1}}},
 bestias:{pal:{c:'#7a5a3a',c2:'#4f6b3a',t:'#d8c8a0',u:'#4f6b3a',l:'#7a5a3a'},
  h:{top:{f:'laced'},sk:{len:.15,fl:.06,open:'split4',c:'#4f6b3a'},sl:{c:'#4f6b3a'},pa:{c:'#4a3a2a'},bo:{h:.26},gl:{ty:'bracer'},pd:{t:'fur'},co:{t:'fur'},be:{fangs:1}},
  m:{top:{f:'laced'},sk:{len:.19,fl:.08,open:'split4',c:'#4f6b3a'},sl:{c:'#4f6b3a'},pa:{c:'#4a3a2a',shorts:1},bo:{h:.34},gl:{ty:'bracer'},pd:{t:'fur'},co:{t:'fur'},be:{fangs:1}}},
 clerigo:{pal:{c:'#f4efe2',c2:'#3b5fa8',t:'#d9a93a',u:'#3b5fa8',l:'#6b4a33'},
  h:{top:{f:'robe'},sk:{len:.5,fl:.12},sl:{fl:.05},pa:{c:'#2a3550'},bo:{h:.14},co:{t:'capelet',c:'#3b5fa8'},be:{cord:1},x:['stole','book']},
  m:{top:{f:'robe'},sk:{len:.46,fl:.15,open:'front'},sl:{fl:.06},pa:{c:'#2a3550',tights:1},bo:{h:.28},co:{t:'capelet',c:'#3b5fa8'},be:{cord:1},x:['stole','book']}},
 sumo:{pal:{c:'#f4efe2',c2:'#e2b84a',t:'#e2b84a',u:'#ffffff',l:'#8a6a3a'},
  h:{top:{f:'robe'},sk:{len:.56,fl:.15},sl:{fl:.09},pa:{c:'#e8e2d0'},bo:{h:.14},co:{t:'high'},be:{sash:'#e2b84a'},cape:{len:1,c:'#fff1c2'},x:['stole']},
  m:{top:{f:'robe'},sk:{len:.54,fl:.18,open:'front'},sl:{fl:.09},pa:{c:'#e8e2d0',tights:1},bo:{h:.28},co:{t:'high'},be:{sash:'#e2b84a'},cape:{len:1,c:'#fff1c2'},x:['stole']}},
 oraculo:{pal:{c:'#2c3a7a',c2:'#c7d6ff',t:'#e9dcb0',u:'#c7d6ff',l:'#3a3a5a'},
  h:{top:{f:'robe'},sk:{len:.52,fl:.14,mo:'star'},sl:{fl:.08},pa:{c:'#1f2a55'},bo:{h:.14},co:{t:'capelet',c:'#c7d6ff'},be:{sash:'#e9dcb0'},x:['veil']},
  m:{top:{f:'robe'},sk:{len:.5,fl:.17,open:'front',mo:'star'},sl:{fl:.08},pa:{c:'#1f2a55',tights:1},bo:{h:.3},co:{t:'capelet',c:'#c7d6ff'},be:{sash:'#e9dcb0'},x:['veil']}},
 luchador:{pal:{c:'#f3ead8',c2:'#c0392b',t:'#d9a93a',u:'#2a2230',l:'#8a5a32'},
  h:{top:{f:'cross'},sl:{short:1},pa:{c:'#c0392b',wide:1},bo:{h:.12,wrap:1},gl:{ty:'wrap'},be:{sash:'#2a2230',tails:1}},
  // Luchadora rediseñada: chaqueta marcial de cuello mao con cierre en diagonal, paños largos adelante y atrás con aberturas a los costados,
  // calzas cortas negras, vendas en antebrazos y tobillos, fajín dorado con puntas. Fuerte y elegante, sin parecer copia del hombre.
  m:{top:{f:'qipao',c:'#c0392b',c2:'#d9a93a'},sk:{len:.3,fl:.05,open:'sides',c:'#c0392b',c2:'#2a2230'},sl:{none:1},pa:{c:'#1e1a22',shorts:1},bo:{h:.2,wrap:1},gl:{ty:'wrap',long:1},be:{sash:'#d9a93a',tails:1},hat:'buns'}},
 monje:{pal:{c:'#d98a1f',c2:'#6b3e22',t:'#f2c14e',u:'#f3ead8',l:'#6b3e22'},
  h:{top:{f:'cross'},sl:{short:1},pa:{c:'#6b3e22',wide:1},bo:{h:.1,wrap:1},gl:{ty:'wrap'},be:{sash:'#6b3e22',tails:1},x:['beads']},
  m:{top:{f:'qipao',c:'#d98a1f',c2:'#6b3e22'},sk:{len:.32,fl:.06,open:'sides',c:'#d98a1f',c2:'#6b3e22'},sl:{none:1},pa:{c:'#6b3e22',shorts:1},bo:{h:.18,wrap:1},gl:{ty:'wrap',long:1},be:{sash:'#6b3e22',tails:1},x:['beads']}},
 campeon:{pal:{c:'#2b2f3a',c2:'#d9a93a',t:'#d9a93a',u:'#1c1e26',l:'#4a3020'},
  h:{top:{f:'cross'},sl:{none:1},pa:{c:'#2b2f3a',wide:1},bo:{h:.2,metal:1},gl:{ty:'gaunt',big:1},be:{sash:'#d9a93a',heavy:1}},
  m:{top:{f:'qipao',c:'#2b2f3a',c2:'#d9a93a'},sk:{len:.24,fl:.05,open:'sides',c:'#2b2f3a',c2:'#d9a93a'},sl:{none:1},pa:{c:'#1c1e26',shorts:1},bo:{h:.26,metal:1},gl:{ty:'gaunt',big:1},be:{sash:'#d9a93a',heavy:1}}},
 danzante:{pal:{c:'#2f8f8b',c2:'#f1f6f5',t:'#e2c86a',u:'#f1f6f5',l:'#4a6a6a'},
  h:{top:{f:'vest'},sl:{none:1},pa:{c:'#f1f6f5',wide:1},bo:{h:.12,wrap:1},gl:{ty:'wrap'},co:{t:'scarf',c:'#bff3ea',long:1},be:{sash:'#e2c86a',bells:1}},
  m:{top:{f:'vest'},sk:{len:.3,fl:.18,open:'split4',c:'#2f8f8b'},sl:{none:1},pa:{c:'#f1f6f5',wide:1},bo:{h:.12,wrap:1},gl:{ty:'wrap'},co:{t:'scarf',c:'#bff3ea',long:1},be:{sash:'#e2c86a',bells:1}}},
 dragon:{pal:{c:'#1f3550',c2:'#d9a93a',t:'#d9a93a',u:'#e9f7ff',l:'#2a3a4a'},
  h:{top:{f:'cross',mo:'wave'},sl:{short:1},pa:{c:'#1f3550',wide:1},bo:{h:.22,metal:1},gl:{ty:'gaunt'},pd:{t:'scale',side:-1,big:1},be:{sash:'#d9a93a',tails:1},cape:{len:.8,c:'#1f4a6a'}},
  m:{top:{f:'qipao',c:'#1f3550',c2:'#d9a93a'},sk:{len:.32,fl:.06,open:'sides',c:'#1f3550',c2:'#d9a93a'},sl:{none:1},pa:{c:'#16243a',shorts:1},bo:{h:.3,metal:1},gl:{ty:'gaunt'},pd:{t:'scale',side:-1},be:{sash:'#d9a93a',tails:1},cape:{len:.8,c:'#1f4a6a'}}},
};
// Trajes completos: reemplazan TODA la ropa de clase y el casco. El arma y el escudo se quedan.
// src tienda = sin brillo; evento/mazmorra/logro = pueden tener UN detalle que brilla (costuras, grietas).
const COSTUME={
 soberano:{pal:{c:'#17151f',c2:'#2a2238',t:'#9a8ab8',u:'#0e0c14',l:'#1a1820',m:'#3a3448',glow:'#a66bff'},
  all:{top:{f:'coat',glow:1},coat:{len:.62,fl:.14,open:'front',tat:0},sl:{c:'#17151f'},pa:{c:'#0e0c14'},bo:{h:.36},gl:{},co:{t:'high'},pd:{t:'blade'},be:{}}},
 grimorio:{pal:{c:'#22283a',c2:'#141826',t:'#e2b84a',u:'#f1eee6',l:'#3a2a20'},
  all:{top:{f:'coat'},sl:{c:'#22283a'},pa:{c:'#f1eee6'},bo:{h:.3},gl:{},co:{t:'capelet',c:'#141826',half:1},be:{book:1}},
  m:{top:{f:'coat'},sk:{len:.2,fl:.12,c:'#22283a'},sl:{c:'#22283a'},pa:{c:'#141826',tights:1},bo:{h:.34},gl:{},co:{t:'capelet',c:'#141826',half:1},be:{book:1}}},
 duelista:{pal:{c:'#f2f4f8',c2:'#2a3a6a',t:'#c03a3a',u:'#1c2238',l:'#2a2a3a',glow:'#9fd0ff'},
  all:{top:{f:'coat'},coat:{len:.58,fl:.12,open:'front'},sl:{c:'#f2f4f8'},pa:{c:'#1c2238'},bo:{h:.32},gl:{},co:{t:'high'},be:{}},
  m:{top:{f:'coat'},sk:{len:.18,fl:.1,c:'#1c2238'},coat:{len:.58,fl:.14,open:'front'},sl:{c:'#f2f4f8'},pa:{c:'#1c2238',tights:1},bo:{h:.38},gl:{},co:{t:'high'},be:{}}},
 forja:{pal:{c:'#3a3436',c2:'#5a2a1a',t:'#ff8a2a',u:'#2a2224',l:'#2a1a14',m:'#4a4446',glow:'#ff7a1f',cracks:1},
  all:{top:{f:'plate',glow:1},sk:{len:.24,fl:.08,open:'sides'},sl:{c:'#2a2224'},pa:{c:'#2a2224'},bo:{h:.3,metal:1},gl:{ty:'gaunt',big:1},pd:{t:'plate',big:1},co:{t:'gorget'},be:{heavy:1},cape:{len:.85,c:'#5a2a1a'}}},
 kimono:{pal:{c:'#2c2f6a',c2:'#e9e4ff',t:'#e2c86a',u:'#e9e4ff',l:'#3a2a20'},
  all:{top:{f:'cross',mo:'star'},sk:{len:.52,fl:.06,mo:'star'},sl:{fl:.14,long:1},pa:{c:'#2c2f6a'},bo:{h:.08,wrap:1},be:{sash:'#e9e4ff',bow:1}}},
 pijama:{pal:{c:'#6cc24a',c2:'#b6e88a',t:'#4f9a3a',u:'#b6e88a',l:'#4f9a3a'},
  all:{top:{f:'onesie'},sl:{c:'#6cc24a'},pa:{c:'#6cc24a'},bo:{h:.1,c:'#4f9a3a'},gl:{c:'#6cc24a'},hat:'brotinhood'}},
 servicio:{pal:{c:'#1a1a22',c2:'#2a2a36',t:'#c9c4b8',u:'#ffffff',l:'#1a1a22'},
  h:{top:{f:'coat',tie:'#1a1a22'},coat:{len:.42,fl:.06,open:'back'},sl:{c:'#1a1a22'},pa:{c:'#1a1a22'},bo:{h:.12},gl:{c:'#ffffff'}},
  m:{top:{f:'vest',c:'#1a1a22',u:'#ffffff'},sk:{len:.3,fl:.16,apron:1,c:'#1a1a22'},sl:{c:'#1a1a22',puff:1},pa:{c:'#1a1a22',tights:1},bo:{h:.12},gl:{c:'#ffffff'},hat:'frill'}},
 academia:{pal:{c:'#24305a',c2:'#3a4a7a',t:'#e2c86a',u:'#ffffff',l:'#3a2a20'},
  h:{top:{f:'coat',tie:'#c0392b'},sl:{c:'#24305a'},pa:{c:'#3a3a48'},bo:{h:.12}},
  m:{top:{f:'coat',tie:'#c0392b'},sk:{len:.2,fl:.13,plaid:1,c:'#8a2a3a',c2:'#e2c86a'},sl:{c:'#24305a'},pa:{c:'#1e1a22',tights:1},bo:{h:.12}}},
};

function chibiFit(id,o){const sx=o.sexo==='m'?'m':'h';if(o.traje&&o.traje!=='none'&&COSTUME[o.traje]){const C=COSTUME[o.traje];return{pal:C.pal,fit:C[sx]||C.all,costume:o.traje}}
  const R=ROPA[id];return{pal:R.pal,fit:R[sx]}}

function buildChibi(id,o){
  const d=DES[id],adv=ADV[id],sx=o.sexo==='m'?'m':'h',g=new T.Group(),P={chibi:true,sway:[]};
  const{pal,fit,costume}=chibiFit(id,o);const tier=o.rar,rc=RAR[o.rar].c;
  const T0=o.rar?rc:pal.t;// el ribete toma el color de la rareza: así se ve el progreso sin tapar el diseño
  const S=(spec,extra)=>Object.assign({c:pal.c,c2:pal.c2,t:T0,u:pal.u,m:pal.m,l:pal.l,tier,mo:MOTIF[id]||'diamond'},spec,extra||{});
  const skin=M(SKIN[o.skin]),hairC=HAIR[o.hair];const out=.008;
  const pp={metal:pal.m||'#b7c1cc',gold:T0,cloth:pal.c,leather:pal.l||'#6b4a33',acc:pal.c2,tier,motif:MOTIF[id]||'diamond'};
  // ---- piernas (no se mueven con el balanceo del cuerpo) ----
  const leg={};for(const s of[-1,1]){const hp=grp(g,[s*CHB.hip[0],CHB.hip[1],0]);const kn=grp(hp,[0,-CHB.thigh[2],0]);const an=grp(kn,[0,-CHB.shin[2],0]);leg[s]={hp,kn,an};
    addH(hp,tubeGeo(CHB.thigh[0],CHB.thigh[1],CHB.thigh[2]),skin,[0,0,0],[0,0,0],[1,1,1],.006);add(kn,sph(CHB.thigh[1],12,10),skin,[0,0,0],[0,0,0],[1,1,1],0);
    addH(kn,tubeGeo(CHB.shin[0],CHB.shin[1],CHB.shin[2]),skin,[0,0,0],[0,0,0],[1,1,1],.006);
    const ft=add(an,sph(.07,18,12),skin,[0,-.065,.035],[0,0,0],[1,.9,1.6],.006);P['foot'+s]=ft}
  P.leg=leg;
  // ---- cuerpo ----
  const body=grp(g);P.body=body;
  addH(body,torsoGeo(sx,.545,1.26,0,24,true),skin,[0,0,0],[0,0,0],[1,1,1],.007);
  add(body,cyl(.045,.05,.14,12),skin,[0,1.27,0],[0,0,0],[1,1,1],0);
  const arm={};for(const s of[-1,1]){const sh=grp(body,[s*CHB.sh[0],CHB.sh[1],0],[-.2,0,s*.16]);const el=grp(sh,[0,-CHB.arm[2],0],[-.32,0,0]);const hd=grp(el,[0,-CHB.fore[2],0]);arm[s]={sh,el,hd};
    add(sh,sph(CHB.arm[0]*1.05,14,10),skin,[0,0,0],[0,0,0],[1,1,1],0);addH(sh,tubeGeo(CHB.arm[0],CHB.arm[1],CHB.arm[2]),skin,[0,0,0],[0,0,0],[1,1,1],.006);
    add(el,sph(CHB.arm[1],12,10),skin,[0,0,0],[0,0,0],[1,1,1],0);addH(el,tubeGeo(CHB.fore[0],CHB.fore[1],CHB.fore[2]),skin,[0,0,0],[0,0,0],[1,1,1],.006);
    add(hd,sph(CHB.hand,16,12),skin,[0,-.035,.005],[0,0,0],[.95,1.1,.85],.006);
    // la mano del arma es la derecha del personaje (-x, porque mira hacia +z)
    const k=s<0?1:-1;P['arm'+k]=sh;const up=WPN_UP.has(d.wpn);P['hand'+k]=grp(hd,[0,-.04,0],[up?.15:1.3,0,up?0:s*.2]);P['hand'+k].scale.setScalar(.72)}
  P.arm=arm;
  // ---- cabeza ----
  const nk=grp(body,[0,CHB.neck,0]);const head=grp(nk,[0,CHB.head-CHB.neck,0]);P.head=head;P.neck=nk;
  addH(head,headGeo(),skin,[0,0,0],[0,0,0],[1,1,1],.008);
  for(const s of[-1,1])add(head,sph(.045,10,8),skin,[s*.29,-.03,-.01],[0,0,0],[.5,1,.8],.005);// orejas
  const eye=EYEC[o.hair]||'#4a7ac8',fo=texFace(sx,eye,false),fc=texFace(sx,eye,true);
  const fm=new T.MeshBasicMaterial({map:fo,transparent:true,depthWrite:false});
  const face=new T.Mesh(headGeo(1.004,.001,-.2,.15,-1.2,2.4,14,24),fm);head.add(face);
  let bl=2;ticks.push((t,dt)=>{bl-=dt||.016;fm.map=bl<.13&&bl>0?fc:fo;if(bl<0)bl=2+Math.random()*3});
  // ---- casco o sombrero: un traje completo trae el suyo (o ninguno) ----
  const helm=costume?(fit.hat||'none'):(fit.hat||d.helm);
  const cover=['helm','winged','horned','hood','hoodDeep','wolfhood','brotinhood'].includes(helm)?'full':'';
  chibiHair(head,sx,o.hs,hairC,cover);
  chibiHat(head,body,helm,pal,T0,o,d);
  // ---- ropa ----
  const top=fit.top?S(fit.top):null;
  if(top){const tm=matT(texTopC(top),pal.glow&&fit.top.glow?{emissive:'#ffffff',emissiveMap:texGlowC({cracks:pal.cracks}),emissiveIntensity:1}:undefined);
    if(pal.glow&&fit.top.glow)tm.emissive=new T.Color(pal.glow);
    addH(body,torsoGeo(sx,.6,1.245,.014,24),tm,[0,0,0],[0,0,0],[1,1,1],out)}
  if(fit.sk){const s2=S(fit.sk);const tx=texSkirtC(s2);const y0=fit.sk.y0||.8;addH(body,skirtGeo(sx,y0,fit.sk.len,fit.sk.fl,.024),matA(tx),[0,0,0],[0,0,0],[1,1,1],out,outA(tx))}
  if(fit.coat){const s2=S(Object.assign({},fit.coat,{c:fit.coat.c||pal.c,c2:pal.c2}));const tx=texSkirtC(s2);const y0=.86;const cg=grp(body);
    addH(cg,skirtGeo(sx,y0,fit.coat.len,fit.coat.fl,.036,.95),matA(tx),[0,0,0],[0,0,0],[1,1,1],out,outA(tx));P.sway.push([cg,.03,1.8])}
  // mangas
  const sl=fit.sl||{};for(const s of[-1,1]){const A=arm[s];if(sl.none)continue;const c=sl.c||pal.c;const tx=texPlainC(c,pal.c2,T0,'cuff');
    add(A.sh,sph(CHB.arm[0]+.02,14,10),matT(tx),[0,0,0],[0,0,0],[1,1,1],.006);
    if(sl.puff)add(A.sh,sph(.08,14,10),matT(tx),[0,-.02,0],[0,0,0],[1,.8,1],.006);
    add(A.sh,tubeGeo(CHB.arm[0]+.014,CHB.arm[1]+.014,CHB.arm[2]),matT(tx),[0,0,0],[0,0,0],[1,1,1],.006);
    if(!sl.short){add(A.el,sph(CHB.arm[1]+.014,12,10),matT(tx),[0,0,0],[0,0,0],[1,1,1],0);
      const fl=sl.fl||0;add(A.el,tubeGeo(CHB.fore[0]+.012,CHB.fore[1]+.014+fl,CHB.fore[2]*(fl?.95:.8)),matA(tx),[0,0,0],[0,0,0],[1,1,1],.005,outA(tx))}}
  // guantes / vendas / guanteletes
  const gl=fit.gl;if(gl)for(const s of[-1,1]){const A=arm[s];const ty=gl.ty||'glove';
    const c=ty==='gaunt'?(pal.m||'#8a8f9a'):gl.c||shade(pal.l||'#4a3a2a',1.1);
    const tm=ty==='wrap'?matT(texPlainC('#eadfc8','',T0,'wrap')):ty==='gaunt'?matT(texPlainC(c,'',T0,'metal')):M(c);
    add(A.hd,sph(CHB.hand+.01,16,12),ty==='wrap'?skin:M(c),[0,-.035,.005],[0,0,0],[.95,1.1,.85],.006);
    const L=ty==='wrap'?(gl.long?CHB.fore[2]*.85:.1):ty==='bracer'?.13:.1;add(A.el,tubeGeo(CHB.fore[1]+.016,CHB.fore[1]+.02,L),tm,[0,-CHB.fore[2]+L,0],[0,0,0],[1,1,1],.005);
    if(ty==='gaunt'){add(A.el,tor(CHB.fore[1]+.024,.012,Math.PI*2,6,18),M(T0),[0,-CHB.fore[2]+L,0],[Math.PI/2,0,0],[1,1,1],0);
      if(gl.big){add(A.hd,box(.1,.07,.1),M(T0),[0,-.04,.02],[0,0,0],[1,1,1],.006);for(let i=0;i<3;i++)add(A.hd,cone(.014,.04,5),M('#e8e0cc'),[(i-1)*.03,-.02,.075],[Math.PI/2,0,0],[1,1,1],0)}}}
  // pantalón / calzas / pantalón ancho
  const pa=fit.pa||{c:'#3b3446'};for(const s of[-1,1]){const L=leg[s];const tx=texPlainC(pa.c,pa.c2,T0,pa.wide?'cuff':'stripe');const tm=matT(tx);
    add(L.hp,tubeGeo(CHB.thigh[0]+.012,CHB.thigh[1]+.012+(pa.wide?.025:0),CHB.thigh[2]*(pa.shorts?.45:1)),tm,[0,0,0],[0,0,0],[1,1,1],.005);
    if(!pa.shorts){add(L.kn,sph(CHB.thigh[1]+.012+(pa.wide?.025:0),12,10),tm,[0,0,0],[0,0,0],[1,1,1],0);
      add(L.kn,tubeGeo(CHB.shin[0]+.012+(pa.wide?.03:0),CHB.shin[1]+.012+(pa.wide?.055:0),CHB.shin[2]*(pa.wide?.92:1)),tm,[0,0,0],[0,0,0],[1,1,1],.005)}}
  // botas
  const bo=fit.bo||{h:.18};for(const s of[-1,1]){const L=leg[s];const c=bo.c||(bo.metal?(pal.m||'#8a8f9a'):shade(pal.l||'#4a3a2a',.9));
    const tx=bo.wrap?texPlainC('#eadfc8','',T0,'wrap'):texPlainC(c,'',T0,bo.metal?'metal':'boot');const tm=matT(tx);
    const h=Math.min(bo.h,CHB.shin[2]+.12);const onShin=Math.min(h-.02,CHB.shin[2]);
    add(L.kn,tubeGeo(CHB.shin[1]+.02+(h>.25?.006:0),CHB.shin[1]+.018,onShin),tm,[0,-CHB.shin[2]+onShin,0],[0,0,0],[1,1,1],.006);
    if(!bo.wrap){add(L.kn,tor(CHB.shin[1]+.026,.013,Math.PI*2,6,18),M(T0),[0,-CHB.shin[2]+onShin,0],[Math.PI/2,0,0],[1,1,1],0);
      if(h>.3)add(L.kn,new T.SphereGeometry(.07,14,8,0,Math.PI*2,0,Math.PI/2),bo.metal?M(c):M(shade(c,1.1)),[0,-CHB.shin[2]+onShin-.01,.035],[0,0,0],[.9,.9,.5],.005);// rodillera
      add(L.an,sph(.076,18,12),M(c),[0,-.06,.035],[0,0,0],[1,.92,1.62],.007);add(L.an,cyl(.08,.08,.02,18),M(shade(c,.45)),[0,-.118,.035],[0,0,0],[1,1,1.6],0)}
    else add(L.an,sph(.073,18,12),M('#6b4a33'),[0,-.075,.035],[0,0,0],[1,.6,1.6],.005)}// sandalia
  // ---- piezas rígidas: hombreras, cuello, cinturón, capa, extras ----
  const pd=fit.pd;if(pd)for(const s of[-1,1]){if(pd.side&&pd.side!==s)continue;const A=arm[s];const big=pd.big?1.25:1;const q=grp(A.sh,[s*.02,.03,0],[0,0,s*.25]);
    const mc=pd.t==='leather'?matT(texPlainC(pal.l||'#6b4a33','',T0,'boot')):pd.t==='fur'?matT(texFur('#8a7a62','#d8ccb0')):pd.t==='scale'?matT(texScales(pal.c2==='#d9a93a'?'#2a6f8f':pal.c2)):M(pal.m||'#a3afbf');
    const R=.095*big;
    if(pd.t==='fur'){for(let i=0;i<5;i++)add(q,sph(.06,10,8),mc,[Math.cos(i*1.3)*.04,.01+i*.004,Math.sin(i*1.3)*.05],[0,0,0],[1,.8,1],.005)}
    else{add(q,new T.SphereGeometry(R,24,12,0,Math.PI*2,0,Math.PI*.5),mc,[0,0,0],[0,0,0],[1.1,.85,1.15],.007);
      add(q,tor(R*1.02,.011,Math.PI*2,6,32),M(T0),[0,0,0],[Math.PI/2,0,0],[1.1,1.15,1],0);
      if(pd.t==='plate'||pd.t==='spike'||pd.t==='blade')for(let i=1;i<=(pd.t==='plate'?3:2);i++)add(q,lathe([[R*1.08+i*.006,-.02*i],[R*1.1+i*.008,-.02*i-.028]],28),mc,[0,0,0],[0,0,0],[1.1,1,1.15],.005);
      if(tier>=3)add(q,sph(.018,10,8),B('#ff5a7a'),[s*.02,R*.8,R*.4],[0,0,0],[1,1,1],0);
      if(pd.t==='spike')for(let i=0;i<3;i++)add(q,cone(.022,.12*big,8),M('#e8e0cc'),[Math.cos(i*2.1)*.04,.07,Math.sin(i*2.1)*.04],[Math.sin(i*2.1)*.3,0,-Math.cos(i*2.1)*.3],[1,1,1],.005);
      if(pd.t==='blade')add(q,cone(.03,.16,4),mc,[s*.04,.06,0],[0,0,-s*.9],[1,1,.4],.005)}}
  const co=fit.co;
  if(co){const t=co.t;
    if(t==='high'){add(body,lathe([[.085,1.2],[.1,1.27],[.13,1.34]],32,.7,Math.PI*2-1.4),matA(texPlainC(co.c||pal.c2,'',T0,'cuff')),[0,0,0],[0,0,0],[1,1,1],.005,outA(texPlainC(co.c||pal.c2,'',T0,'cuff')));if(!costume||pal.glow)add(body,sph(.02,10,8),B(pal.glow||T0),[0,1.22,.105])}
    if(t==='gorget')for(let i=0;i<3;i++)add(body,lathe([[.08+i*.012,1.24-i*.025],[.095+i*.012,1.22-i*.025]],28),M(pal.m||'#a3afbf'),[0,0,0],[0,0,0],[1,1,.85],.005);
    if(t==='fur')add(body,tor(.14,.055,Math.PI*2,10,28),matT(texFur('#8a7a62','#d8ccb0')),[0,1.19,0],[Math.PI/2,0,0],[1.1,1,1],.007);
    if(t==='capelet'){const tx=texSkirtC({c:co.c||pal.c2,c2:'',t:T0,mo:MOTIF[id],tier});addH(body,skirtGeo(sx,1.2,co.half?.2:.17,.14,.03,.9),matA(tx),[0,0,0],[0,0,0],[1,1,1],out,outA(tx))}
    if(t==='scarf'){add(body,tor(.1,.04,Math.PI*2,10,24),M(co.c),[0,1.24,0],[Math.PI/2,0,0],[1.1,1,1],.006);const tl=matT(texTail(pp,co.c),{side:T.DoubleSide});
      hangCloth(body,[.06,1.22,-.1],[.15,0,.1],.06,co.long?.9:.55,7,tl,0,.25);hangCloth(body,[-.05,1.22,-.1],[.15,0,-.1],.055,co.long?.8:.45,7,tl,1.3,.25)}}
  const be=fit.be;
  if(be){const y=.8;const bc=be.sash||shade(pal.l||'#4a3020',.9);
    add(body,torsoGeo(sx,y-.03,y+.03,.03,4),be.sash?matT(texSash(pp,bc)):matT(texBelt(Object.assign({},pp,{leather:bc}))),[0,0,0],[0,0,0],[1,1,1],.005);
    if(be.heavy)add(body,torsoGeo(sx,y-.024,y+.024,.042,4),M(T0),[0,0,0],[0,0,0],[1,1,1],.005);
    if(!be.sash)buckle(grp(body,[0,y,torsoR(sx,y)*CZ+.04],[0,0,0]),[0,0,0],M(T0)).scale.setScalar(1.6);
    else{const kn=grp(body,[-.07,y,torsoR(sx,y)*CZ+.04]);add(kn,sph(.03,12,10),M(bc),[0,0,0],[0,0,0],[1.3,1,.7],.005);
      if(be.tails!==false){const tl=matT(texTail(pp,bc),{side:T.DoubleSide});hangCloth(kn,[-.01,-.01,.01],[0,0,.1],.045,.3,5,tl,0,.25);hangCloth(kn,[.015,-.01,0],[0,0,-.1],.04,.26,5,tl,1.2,.25)}}
    if(be.bow){const b=grp(body,[0,y+.01,-torsoR(sx,y)*CZ-.05]);for(const s of[-1,1])add(b,sph(.08,14,10),M(bc),[s*.08,0,0],[0,0,s*.4],[1.2,.7,.4],.006);add(b,sph(.035,10,8),M(bc))}
    for(let i=0;i<(be.pouch||0);i++)pouch(body,[(i?-1:1)*(torsoR(sx,y)*.9),y-.04,(i?.02:.05)],(i?-1.3:1.2),M(shade(pal.l||'#6b4a33',1.1)),M(T0)).scale.setScalar(1.5);
    if(be.knife){const kf=grp(body,[.15,y-.05,-.1],[0,0,-.3]);add(kf,cyl(.02,.014,.2,8),M('#3b2618'),[0,-.08,0],[0,0,0],[1,1,.6],.005);add(kf,box(.06,.012,.016),M(T0),[0,.02,0])}
    if(be.bells)for(let i=0;i<4;i++)add(body,sph(.022,10,8),M('#e2c86a'),[Math.sin(i-1.5)*.2,y-.06,Math.cos(i-1.5)*.17],[0,0,0],[1,1,1],.004);
    if(be.chains)for(let i=0;i<2;i++)add(body,tor(.16,.006,Math.PI,4,20),M('#9a9aaa'),[0,y-.07-i*.03,.0],[Math.PI/2,0,0],[1.1,1,1],0);
    if(be.watch){add(body,cyl(.04,.04,.015,20),M('#e9dcb0'),[.12,y-.07,.14],[Math.PI/2,0,0],[1,1,1],.004);add(body,cyl(.032,.032,.017,20),B('#e9f7ff'),[.12,y-.07,.141],[Math.PI/2,0,0],[1,1,1],0)}
    if(be.fangs)for(let i=0;i<7;i++){const a=(i-3)*.3;add(body,cone(.012,.05,5),M('#f1ead6'),[Math.sin(a)*.12,1.16-Math.cos(a*1.2)*.02,Math.cos(a)*.11],[Math.PI,0,0],[1,1,1],.003)}
    if(be.cord)for(const s of[-1,1])add(body,cyl(.007,.007,.3,5),M(T0),[s*.05,y-.18,torsoR(sx,y)*CZ+.03],[0,0,s*.05],[1,1,1],0);
    if(be.book){const b=grp(body,[.19,y-.06,.03],[0,-.4,0]);add(b,box(.1,.13,.04),M('#5a1f2a'),[0,0,0],[0,0,0],[1,1,1],.005);add(b,box(.104,.025,.042),M(T0),[0,.03,0])}}
  // capa: tela curva desde los hombros, forro oscuro, broches al pecho
  const cp=fit.cape;if(cp){const col=cp.c||pal.c;const c=grp(body,[0,1.2,-.1]);P.sway.push([c,.05,2.2]);
    const len=cp.len||.8;const geo=()=>{const gg=new T.CylinderGeometry(.2,.34,len,24,6,true,Math.PI-.95,1.9);gg.translate(0,-len/2,0);return gg};
    add(c,geo(),matT(texCape(pp,col,false),{side:T.FrontSide}),[0,0,0],[.06,0,0],[1,1,1],0);add(c,geo(),M(shade(col,.45),{side:T.BackSide}),[0,0,0],[.06,0,0],[.99,1,.99],0);
    add(c,tor(.2,.026,1.9,8,24),M(shade(col,.85)),[0,0,0],[Math.PI/2,0,-Math.PI/2-.95],[1,1,1],.006);
    for(const s of[-1,1]){add(body,cyl(.028,.028,.012,16),M(T0),[s*.11,1.18,.12],[Math.PI/2,0,0],[1,1,1],.004);add(body,sph(.012,8,6),M(pal.c2),[s*.11,1.18,.128],[0,0,0],[1,1,.6],0)}}
  const X=new Set((costume?[]:fit.x)||[]);
  if(X.has('quiver')){const q=grp(body,[.08,1.0,-.18],[-.25,0,-.45]);add(q,cyl(.05,.044,.42,12),matT(texPlainC(shade(pal.l||'#6b4a33',1.1),'',T0,'boot')),[0,0,0],[0,0,0],[1,1,1],.006);
    for(let i=0;i<5;i++){add(q,cyl(.004,.004,.12,4),M('#e8e0cc'),[(i-2)*.016,.25,0]);add(q,box(.016,.05,.003),M(i%2?'#ffffff':'#c0392b'),[(i-2)*.016,.3,0],[0,0,0],[1,1,1],0)}}
  if(X.has('book')){const b=grp(body,[-.2,.74,.06],[0,.4,0]);add(b,box(.11,.15,.045),M('#6a2a2a'),[0,0,0],[0,0,0],[1,1,1],.005);add(b,box(.114,.03,.047),M(T0),[0,.035,0]);add(b,sph(.015,8,6),B(pal.c2),[0,0,.025])}
  if(X.has('stole')){const tl=matT(texTail(pp,pal.c2),{side:T.DoubleSide});for(const s of[-1,1])hangCloth(body,[s*.07,1.2,.11],[-.08,0,0],.05,.5,6,tl,s,.08)}
  if(X.has('bandolier')){const r=add(body,tor(.21,.016,Math.PI*2,6,32),M(shade(pal.l||'#4a3020',1)),[0,1.0,0],[Math.PI/2,.0,.75],[1,.82,1],.004);for(let i=0;i<6;i++){const a=-.6+i*.22;add(body,box(.024,.05,.02),M('#c9a86a'),[Math.sin(a)*.12-.02,1.04+Math.cos(a)*.0+i*.03-.06,.15],[0,0,.75],[1,1,1],.003)}}
  if(X.has('beads'))for(let i=0;i<16;i++){const a=i/16*Math.PI*2;add(body,sph(.022,8,6),M(i%8?'#6b3e22':'#f2c14e'),[Math.sin(a)*.15,1.15-Math.max(0,Math.cos(a))*.09,Math.cos(a)*.13],[0,0,0],[1,1,1],.003)}
  if(X.has('veil')){const v=grp(head,[0,.2,-.1]);hangCloth(v,[0,0,0],[.25,0,0],.24,.55,5,new T.MeshToonMaterial({color:'#c7d6ff',gradientMap:gmap,transparent:true,opacity:.55,side:T.DoubleSide}),0,.12)}
  // ---- arma y escudo (se quedan siempre, también con traje completo) ----
  const metal=M(d.metal||pal.m||'#b7c1cc'),trimM=o.rar?Mg(rc,.35+o.rar*.18):M(T0);
  buildWeapon(d,o,P,{metal,trim:trimM,rc});
  if(d.shield){const s=grp(arm[1].el,[.09,-.12,.02],[0,0,0]);if(d.shield==='round'){add(s,cyl(.21,.21,.03,32),M(pal.c),[0,0,0],[0,0,Math.PI/2],[1,1,1],.008);add(s,tor(.21,.018,Math.PI*2,8,40),trimM,[0,0,0],[0,Math.PI/2,0],[1,1,1],0);add(s,sph(.05,14,10),trimM,[.02,0,0],[0,0,0],[.6,1,1],.005);
      const em=new T.Mesh(new T.CircleGeometry(.12,24),matT(ptex('shem'+pal.c+T0+MOTIF[id],128,128,(gg,w,h)=>{gg.fillStyle=pal.c;gg.fillRect(0,0,w,h);motif(gg,MOTIF[id]||'cross',64,64,40,T0)})));em.position.set(.017,0,0);em.rotation.y=Math.PI/2;s.add(em)}
    else{add(s,box(.04,.5,.34),metal,[0,0,0],[0,0,0],[1,1,1],.008);add(s,box(.045,.44,.05),trimM,[.003,0,0],[0,0,0],[1,1,1],0);add(s,box(.045,.05,.28),trimM,[.003,.08,0],[0,0,0],[1,1,1],0);glow(s,'#fff1a0',.35,[.05,.08,0],.4)}}
  // ---- efectos de clase (orbes, relojes, runas, humo, lobo) ----
  if(!costume){
    if(d.orbit)d.orbit.forEach((c,i)=>{const s=add(g,sph(.07,12,10),B(c),[0,0,0],[0,0,0],[1,1,1],0);const gl2=glow(g,c,.5);ticks.push(t=>{const a=t*1.3+i*2.09;const x=Math.cos(a)*.8,z=Math.sin(a)*.8,y=1.1+Math.sin(t*2+i)*.12;s.position.set(x,y,z);gl2.position.set(x,y,z)})});
    if(d.clock)for(let i=0;i<2;i++){const r=add(g,tor(.85+i*.18,.014,Math.PI*2,6,64),B(d.clock,.85),[0,1,0],[0,0,0],[1,1,1],0);for(let q=0;q<12;q++){const a=q/12*Math.PI*2;add(r,box(.025,.09,.012),B(d.clock),[Math.cos(a)*(.85+i*.18),Math.sin(a)*(.85+i*.18),0],[0,0,a],[1,1,1],0)}ticks.push(t=>{r.rotation.x=Math.PI/2+Math.sin(t*.5+i)*.5;r.rotation.y=t*(i?-.6:.4)})}
    if(d.runes)for(let i=0;i<5;i++){const p=new T.Mesh(new T.PlaneGeometry(.26,.26),new T.MeshBasicMaterial({map:RUNE,color:d.runes,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));g.add(p);ticks.push(t=>{const a=t*.8+i*1.256;p.position.set(Math.cos(a)*.8,1+Math.sin(t*1.5+i)*.2,Math.sin(a)*.8);p.rotation.y=-a;p.rotation.z=t})}
    if(d.smoke)emitter(g,{n:16,color:d.smoke,size:.3,area:.5,h:2,sp:.45,sway:.1});
    if(d.pet)buildSpiritWolf(g,d.pet);
    if(d.halo&&helm!=='winged'){const h=grp(head,[0,.46,-.04]);add(h,tor(.17,.016),B(d.halo),[0,0,0],[Math.PI/2-.2,0,0],[1,1,1],0);glow(h,d.halo,.7,[0,0,0],.5);ticks.push(t=>{h.position.y=.46+Math.sin(t*2)*.02})}}
  if(pal.glow&&costume)glow(body,pal.glow,1.6,[0,.95,0],.12);
  if(o.rar===3&&P.tip)emitter(P.tip,{n:10,color:'#ffb347',size:.16,area:.22,h:.55,sp:.5,sway:.05,y0:-.3});
  if(o.ref>=7&&P.tip){const c=o.ref>=10?'#ff6a2a':o.ref>=9?'#ffd34a':'#bfe4ff';const gl2=glow(P.tip,c,o.ref>=10?1.3:o.ref>=9?.9:.7,[0,-.25,0],.8);
    ticks.push(t=>{gl2.material.opacity=.55+Math.sin(t*5)*.25});if(o.ref>=9)emitter(P.tip,{n:o.ref>=10?18:8,color:c,size:o.ref>=10?.28:.14,area:.18,h:o.ref>=10?1:.5,sp:o.ref>=10?1.2:.6,sway:.05,y0:-.5})}
  if(o.aura!=='none')buildAura(g,o.aura);
  // ranuras de traje (gorro, cara, boca, espalda, cola, mascota) sobre anclas que imitan los huesos del VRM
  chibiAnchors(head,body);buildTrajes(g,o);VB={};
  return{g,P}}

// Anclas con la orientación y escala de los huesos VRM, para reutilizar los accesorios de traje por ranura.
function chibiAnchors(head,body){const mk=(p,pos,s)=>{const a=grp(p,pos,[0,Math.PI,0]);a.scale.set(...s);return a};
  VB={head:mk(head,[0,-.24,.0],[2.6,2.45,2.4]),upperChest:mk(body,[0,1.08,0],[1.4,1.4,1.3]),hips:mk(body,[0,.74,0],[1.4,1.4,1.3])};VHK=1}

/* ---- Sombreros y cascos medidos para la cabeza chibi ---- */
function chibiHat(head,body,k,pal,T0,o,d){if(!k||k==='none')return;const ol2=.007;
  const metal=M(d.metal||pal.m||'#b7c1cc'),cloth=M(pal.c),trimM=o.rar?Mg(RAR[o.rar].c,.35+o.rar*.18):M(T0),acc=M(pal.c2);
  if(k==='hood'||k==='hoodDeep'||k==='wolfhood'||k==='mask'||k==='brotinhood'){
    const col=k==='wolfhood'?'#8a8f9a':k==='hoodDeep'?'#2b2036':k==='brotinhood'?'#6cc24a':pal.c2===pal.u?pal.c:pal.c2;
    const tx=k==='wolfhood'?texFur('#8a8f9a','#c9cdd6'):k==='brotinhood'?texFelt('#6cc24a'):texHoodC(col,T0);
    // capucha: misma forma de la cabeza, más grande, abierta para la cara (no es una burbuja)
    if(k!=='mask'){const hg=()=>headGeo(1.09,.024,-.24,.33,1.15,Math.PI*2-2.3,26,32);addH(head,hg(),matT(tx),[0,.01,-.01],[0,0,0],[1,1,1],.007);add(head,hg(),M(shade(col,.35),{side:T.BackSide}),[0,.01,-.01],[0,0,0],[.995,.995,.995],0)}
    const tipL=k==='hoodDeep'?.28:.18;if(k==='hood'||k==='hoodDeep'){const q=grp(head,[0,.22,-.27],[-2.1,0,0]);add(q,cone(.08,tipL,10),matT(tx),[0,tipL/2,0],[0,0,0],[1,1,.6],ol2)}
    // manto sobre los hombros que une la capucha con el cuerpo
    if(k!=='mask'){const mtx=texSkirtC({c:col,c2:'',t:T0,tier:0});addH(body,skirtGeo('h',1.24,.17,.17,.03,.9),matA(mtx),[0,0,0],[0,0,0],[1,1,1],ol2,outA(mtx))}
    // Máscara: paño sobre nariz y boca, y cinta en la frente con dos puntas que flotan atrás.
    if(k==='mask'){const bc=pal.c2;add(head,headGeo(1.06,.01,.12,.19,0,Math.PI*2,6,36),M(bc),[0,0,0],[0,0,0],[1,1,1],.005);const kn=grp(head,[0,.15,-.3]);add(kn,sph(.035,10,8),M(bc),[0,0,0],[0,0,0],[1.2,1,.7],.004);
      const tl=matT(texTail({metal:'#888',gold:T0,cloth:bc,leather:'#333',acc:bc,tier:0,motif:'diamond'},bc),{side:T.DoubleSide});hangCloth(kn,[.02,0,0],[.5,0,.15],.04,.4,5,tl,0,.25);hangCloth(kn,[-.02,0,0],[.5,0,-.15],.035,.34,5,tl,1,.25)}
    if(k==='mask')add(head,headGeo(1.03,.006,-.27,-.07,-1.45,2.9,10,24),M('#24202c',{side:T.DoubleSide}),[0,0,0],[0,0,0],[1,1,1],0);
    if(k==='hoodDeep')add(head,headGeo(1.1,.02,-.05,.3,-1.0,2.0,10,20),new T.MeshBasicMaterial({color:'#000',transparent:true,opacity:.28,side:T.BackSide,depthWrite:false}),[0,.0,0]);
    if(k==='wolfhood'){const fm=matT(tx);for(const s of[-1,1])add(head,cone(.07,.15,4),fm,[s*.17,.32,-.04],[0,0,-s*.35],[1,1,.6],ol2);
      const sn=grp(head,[0,.27,.18],[.35,0,0]);add(sn,sph(.1,16,12),fm,[0,0,.04],[0,0,0],[.9,.7,1.3],ol2);add(sn,sph(.025,8,6),M('#1a1420'),[0,.02,.17]);for(const s of[-1,1])shinyEye(sn,[s*.055,.05,.08],.016);
      for(let i=0;i<5;i++)add(sn,cone(.01,.035,4),M('#f1ead6'),[(i-2)*.025,-.06,.1],[Math.PI,0,0],[1,1,1],0)}
    if(k==='brotinhood'){for(const s of[-1,1]){shinyEye(head,[s*.12,.27,.2],.03);add(head,new T.CircleGeometry(.03,14),matT(texBlush(),{transparent:true,depthWrite:false}),[s*.2,.2,.21],[0,s*.6,0],[1.2,1,1],0)}
      add(head,cyl(.012,.016,.1,8),M('#3f8a2e'),[0,.42,0]);for(const s of[-1,1])add(head,new T.SphereGeometry(.08,16,10),matT(texLeaf('#4fb33a')),[s*.07,.47,0],[0,0,s*.6],[1,.3,.55],ol2)}
    return}
  if(k==='buns'){for(const s of[-1,1]){add(head,sph(.085,16,12),M(HAIR[o.hair]),[s*.2,.24,-.08],[0,0,0],[1,1,1],ol2);add(head,tor(.08,.014,Math.PI*2,6,20),M(pal.c2),[s*.2,.2,-.08],[Math.PI/2-.3,0,s*.4],[1,1,1],0);
      hangCloth(grp(head,[s*.22,.18,-.12]),[0,0,0],[.2,0,s*.2],.025,.22,4,M(pal.c2,{side:T.DoubleSide}),s,.15)}return}
  if(k==='frill'){add(head,tor(.29,.02,Math.PI*1.2,6,32),M('#ffffff'),[0,.12,0],[Math.PI/2-.25,0,Math.PI*.4],[1,1.05,1],ol2);for(let i=0;i<7;i++){const a=-.9+i*.3;add(head,sph(.03,8,6),M('#ffffff'),[Math.sin(a)*.27,.2+Math.cos(a)*.02,Math.cos(a)*.24],[0,0,0],[1,.7,.6],.004)}return}
  // El resto reutiliza los cascos del prototipo (hechos para una cabeza de radio 0,5), escalados a esta cabeza.
  const w=grp(head,[0,-.01,0]);w.scale.setScalar(.6);buildHelm(w,Object.assign({},d,{helm:k}),o,{metal,trim:trimM,cloth,acc,hair:M(HAIR[o.hair])})}

// Animación: respiración, peso entre pies, mirada, parpadeo; el ataque se carga hacia atrás, golpea rápido y vuelve suave.
function animChibi(t,dt){const P=parts;if(!P.chibi)return;const br=Math.sin(t*2.2),sw=Math.sin(t*.9);
  P.body.position.y=br*.008;P.body.rotation.set(0,Math.sin(t*.5)*.05,sw*.015);P.head.rotation.set(Math.sin(t*.9)*.04,Math.sin(t*.55)*.18,Math.sin(t*1.1)*.03);
  for(const s of[-1,1]){P.leg[s].hp.rotation.set(-.04,0,s*.05+sw*.015);P.leg[s].kn.rotation.x=.08;P.leg[s].an.rotation.x=-.04}
  const L=P.arm[1],Rr=P.arm[-1];L.sh.rotation.set(-.15+Math.sin(t*2.2+.6)*.04,0,.16+br*.015);L.el.rotation.x=-.3;
  let w=0;if(atkT>=0){atkT+=dt*1.8;const p=Math.min(1,atkT),e=x=>1-Math.pow(1-x,3);w=p<.32?-e(p/.32):p<.44?-1+2.2*e((p-.32)/.12):1.2*(1-e((p-.44)/.56));if(atkT>=1)atkT=-1}
  Rr.sh.rotation.set(-.3+(w<0?w*2.3:-w*.4),0,-.16+(w<0?-w*.25:w*.1));Rr.el.rotation.x=-.35+(w<0?w*.6:-w*.3);
  P.body.rotation.y+=w*.35;for(const[c,a,f]of P.sway)c.rotation.x=a*Math.sin(t*f)+Math.abs(w)*a*1.5}

/* ================= Trajes por ranura =================
   Regla: lo de tienda usa solo materiales mate (M), sin brillo ni partículas.
   Evento, mazmorra y logro pueden tener un detalle pequeño (B, glow). */
function starShape(r,ri){const s=new T.Shape();for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,k=i%2?ri:r;s[i?'lineTo':'moveTo'](Math.cos(a)*k,Math.sin(a)*k)}return s}
function starGeo(r,ri,d=.012){const g=new T.ExtrudeGeometry(starShape(r,ri),{depth:d,bevelEnabled:true,bevelThickness:.004,bevelSize:.004,bevelSegments:2});g.center();return g}
function wingGeo(pts,d=.008){const s=new T.Shape();pts.forEach(([x,y],i)=>s[i?'lineTo':'moveTo'](x,y));const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});g.translate(0,0,-d/2);return g}
// ---- texturas de trajes: felpa cosida, pelaje, escamas, membrana, hueso, terciopelo ----
function texFelt(col,seam='#ffffff'){return ptex('felt'+col,256,256,(g,w,h)=>{vgrad(g,0,0,w,h,shade(col,1.25),shade(col,.72));noise(g,w,h,1400,.07);
  for(const x of[64,192])stitch(g,x,0,x,h,shade(col,1.7),5)})}
function texCap(){return ptex('cap',512,256,(g,w,h)=>{vgrad(g,0,0,w,h,'#ff6a5c','#9e2222');
  for(let i=0;i<26;i++){const x=Math.random()*w,y=20+Math.random()*(h-60),r=8+Math.random()*18*(1-y/h);g.fillStyle='rgba(0,0,0,.18)';g.beginPath();g.ellipse(x+2,y+3,r,r*.8,0,0,7);g.fill();
    const q=g.createRadialGradient(x-r*.3,y-r*.3,1,x,y,r);q.addColorStop(0,'#ffffff');q.addColorStop(1,'#efe2cc');g.fillStyle=q;g.beginPath();g.ellipse(x,y,r,r*.8,0,0,7);g.fill()}
  vgrad(g,0,h-30,w,30,'rgba(0,0,0,0)','rgba(60,0,0,.5)');noise(g,w,h,600,.05)})}
function texGills(){return ptex('gills',256,256,(g,w,h)=>{g.fillStyle='#f0e2c6';g.fillRect(0,0,w,h);g.strokeStyle='rgba(120,80,50,.45)';g.lineWidth=2;for(let i=0;i<90;i++){const a=i/90*Math.PI*2;g.beginPath();g.moveTo(w/2+Math.cos(a)*30,h/2+Math.sin(a)*30);g.lineTo(w/2+Math.cos(a)*128,h/2+Math.sin(a)*128);g.stroke()}})}
function texFur(col,tip){return ptex('fur'+col+tip,256,512,(g,w,h)=>{const r=g.createLinearGradient(0,0,0,h);r.addColorStop(0,tip);r.addColorStop(.28,tip);r.addColorStop(.42,col);r.addColorStop(1,shade(col,.75));g.fillStyle=r;g.fillRect(0,0,w,h);
  for(let i=0;i<1800;i++){const x=Math.random()*w,y=Math.random()*h;g.strokeStyle=Math.random()<.5?'rgba(0,0,0,.13)':'rgba(255,255,255,.18)';g.lineWidth=1.6;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+3,y-8,x+1,y-18);g.stroke()}})}
function texScales(col){return ptex('scales'+col,256,256,(g,w,h)=>{g.fillStyle=shade(col,.6);g.fillRect(0,0,w,h);for(let y=0,r=0;y<h+20;y+=16,r++)for(let x=(r%2)*14;x<w+20;x+=28){
  const q=g.createLinearGradient(0,y-14,0,y+6);q.addColorStop(0,shade(col,1.35));q.addColorStop(1,shade(col,.7));g.fillStyle=q;g.beginPath();g.arc(x,y-6,14,0,Math.PI);g.fill();g.strokeStyle='rgba(255,240,200,.35)';g.lineWidth=1.5;g.beginPath();g.arc(x,y-6,13,.3,Math.PI-.3);g.stroke()}})}
function texMembrane(col){return ptex('memb'+col,256,256,(g,w,h)=>{const q=g.createRadialGradient(0,h/2,10,0,h/2,w);q.addColorStop(0,shade(col,1.3));q.addColorStop(1,shade(col,.6));g.fillStyle=q;g.fillRect(0,0,w,h);
  g.strokeStyle=shade(col,.35);g.lineWidth=5;for(let i=0;i<4;i++){g.beginPath();g.moveTo(0,h/2);g.quadraticCurveTo(w*.5,h*(.2+i*.2)-20,w,h*(.1+i*.27));g.stroke()}noise(g,w,h,400,.06)})}
function texBone(){return ptex('bone',256,128,(g,w,h)=>{vgrad(g,0,0,w,h,'#fbf4e2','#c9bb98');g.strokeStyle='rgba(90,70,40,.45)';g.lineWidth=1.5;for(let i=0;i<10;i++){let x=Math.random()*w,y=Math.random()*h;g.beginPath();g.moveTo(x,y);for(let k=0;k<4;k++){x+=Math.random()*14-7;y+=Math.random()*12;g.lineTo(x,y)}g.stroke()}noise(g,w,h,300,.06)})}
function texVelvet(col,gd){return ptex('velv'+col,512,128,(g,w,h)=>{vgrad(g,0,0,w,h,shade(col,1.35),shade(col,.6));for(let x=60;x<w;x+=110){filigree(g,x,h*.55,14,x%220>110?1:-1,gd)}trim(g,0,10,w,gd);trim(g,h-10,10,w,gd)})}
function texBlush(){return ptex('blush',128,128,(g,w,h)=>{const q=g.createRadialGradient(64,64,4,64,64,62);q.addColorStop(0,'rgba(255,110,140,.85)');q.addColorStop(1,'rgba(255,110,140,0)');g.fillStyle=q;g.fillRect(0,0,w,h);
  g.strokeStyle='rgba(220,60,90,.9)';g.lineWidth=5;g.lineCap='round';for(let i=0;i<3;i++){g.beginPath();g.moveTo(38+i*22,80);g.lineTo(50+i*22,48);g.stroke()}})}
function texLeaf(col){return ptex('leaf'+col,128,256,(g,w,h)=>{vgrad(g,0,0,w,h,shade(col,1.3),shade(col,.7));g.strokeStyle=shade(col,1.6);g.lineWidth=4;g.beginPath();g.moveTo(w/2,0);g.lineTo(w/2,h);g.stroke();g.lineWidth=2;
  for(let y=30;y<h;y+=32){g.beginPath();g.moveTo(w/2,y);g.lineTo(8,y-22);g.moveTo(w/2,y);g.lineTo(w-8,y-22);g.stroke()}})}
function texFish(){return ptex('fish',256,128,(g,w,h)=>{vgrad(g,0,0,w,h,'#c8dbe8','#5d7890');for(let y=10,r=0;y<h;y+=12,r++)for(let x=(r%2)*8;x<w;x+=16){g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=1.5;g.beginPath();g.arc(x,y,7,.2,Math.PI-.2);g.stroke()}
  g.fillStyle='rgba(255,160,60,.55)';g.fillRect(0,h*.42,w,10)})}
// Ojo de peluche/criatura: negro brillante con dos reflejos (lo que más "vida" da a un traje).
function shinyEye(p,pos,r,sc=[1,1.25,.6]){const e=add(p,sph(r,14,10),M('#141018'),pos,[0,0,0],sc,0);add(e,sph(r*.38,8,6),B('#ffffff'),[-r*.35,r*.4,r*.75],[0,0,0],[1,1,1],0);add(e,sph(r*.18,6,6),B('#ffffff'),[r*.35,-r*.3,r*.8],[0,0,0],[1,1,1],0);return e}
function sleepZ(p,pos){const tex=ptex('zzz',64,64,(g)=>{g.fillStyle='#ffffff';g.strokeStyle='#5a4a8a';g.lineWidth=6;g.font='bold 48px sans-serif';g.strokeText('z',14,48);g.fillText('z',14,48)});
  const zs=[0,1,2].map(i=>{const s=new T.Sprite(new T.SpriteMaterial({map:tex,transparent:true,depthWrite:false}));p.add(s);return s});
  ticks.push(t=>zs.forEach((s,i)=>{const k=(t*.5+i/3)%1;s.position.set(pos[0]+k*.05,pos[1]+k*.12,pos[2]);s.scale.setScalar(.02+k*.03);s.material.opacity=1-k}))}

/* ================= Auras nuevas (sólo se ganan jugando) ================= */
function streak(p,color,len,w){const m=new T.Mesh(new T.PlaneGeometry(w,len),new T.MeshBasicMaterial({map:PILLAR,color,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));p.add(m);return m}
function bolt(p,color){const pts=[];let x=0,z=0;for(let i=0;i<9;i++){pts.push(new T.Vector3(x,2.6-i*.32,z));x+=rnd(-.12,.12);z+=rnd(-.12,.12)}
  const l=new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color,transparent:true,blending:T.AdditiveBlending}));p.add(l);return l}
function butterfly(p,col,s=1){const b=grp(p);const wm=new T.MeshBasicMaterial({color:col,transparent:true,opacity:.85,side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false});
  const W=[];for(const sx of[-1,1]){const w=grp(b);add(w,new T.CircleGeometry(.05*s,10),wm,[sx*.045*s,.02*s,0],[0,0,0],[1,1.3,1],0);add(w,new T.CircleGeometry(.032*s,10),wm,[sx*.035*s,-.035*s,0],[0,0,0],[1,1.2,1],0);W.push([w,sx])}
  b.userData.flap=t=>W.forEach(([w,sx])=>w.rotation.y=sx*(.2+Math.abs(Math.sin(t*14))*1.1));return b}
// Auras de levitación (sólo por logros): el personaje flota un poco sobre el suelo.
const AURA_LIFT={ascension:.3,abismo:.26};
function auraLift(g,k){
  if(k==='ascension'){const r1=runePlane(2.8,'#ffe08a',.85),r2=runePlane(1.7,'#fff6d0',.7);r1.position.y=.05;r2.position.y=.08;g.add(r1,r2);
    const rays=[];for(let i=0;i<10;i++){const s=streak(g,'#ffe9a8',2.4+Math.random(),.12);const a=i/10*Math.PI*2;s.position.set(Math.cos(a)*.55,1.2,Math.sin(a)*.55);s.rotation.y=-a;rays.push([s,i])}
    const fe=[];for(let i=0;i<12;i++){const f=add(g,sph(.05,8,6),new T.MeshBasicMaterial({color:'#ffe9a8',transparent:true,opacity:.9}),[0,0,0],[0,0,0],[.35,1.6,.08],0);fe.push([f,i])}
    emitter(g,{n:22,color:'#ffe08a',size:.11,area:.9,h:2.8,sp:.8,sway:.05});glow(g,'#fff1a0',3.2,[0,.15,0],.35);
    ticks.push(t=>{r1.rotation.z=t*.25;r2.rotation.z=-t*.5;for(const[s,i]of rays)s.material.opacity=.35+.3*Math.sin(t*2+i*1.7);
      for(const[f,i]of fe){const a=t*.5+i*.52,y=((t*.25+i*.083)%1);f.position.set(Math.cos(a)*(.7+.2*Math.sin(i)),y*2.6,Math.sin(a)*(.7+.2*Math.sin(i)));f.rotation.set(Math.sin(t+i),a,Math.sin(t*1.3+i)*.8);f.material.opacity=Math.sin(y*Math.PI)}})}
  if(k==='abismo'){const r1=runePlane(2.9,'#b06bff',.85),r2=runePlane(2.2,'#ffd34a',.45);r1.position.y=.05;r2.position.y=.07;g.add(r1,r2);
    const v=new T.Mesh(new T.CircleGeometry(1.1,48),new T.MeshBasicMaterial({color:'#0a0410',transparent:true,opacity:.75,depthWrite:false}));v.rotation.x=-Math.PI/2;v.position.y=.04;g.add(v);
    const fl=[];for(let i=0;i<14;i++){const s=streak(g,i%3?'#7a3cff':'#ffd34a',1+Math.random()*.8,.16);fl.push([s,i])}
    emitter(g,{n:24,color:'#9a5cff',size:.16,area:.9,h:2.2,sp:.9,sway:.08});emitter(g,{n:10,color:'#ffd34a',size:.08,area:.7,h:2.4,sp:1.1,sway:.04});
    ticks.push(t=>{r1.rotation.z=-t*.3;r2.rotation.z=t*.45;for(const[s,i]of fl){const a=i/14*Math.PI*2+t*.4,y=(t*.6+i*.07)%1;s.position.set(Math.cos(a)*.95,.4+y*1.1,Math.sin(a)*.95);s.rotation.y=-a;s.scale.y=1-y*.6;s.material.opacity=(1-y)*.8}})}}
function auraExtra(g,k,c){auraLift(g,k);
  if(k==='tormenta'){const r2=runePlane(2.4,'#9fd0ff',.7);r2.position.y=.07;g.add(r2);const bs=[];for(let i=0;i<3;i++){const b=grp(g);bs.push(b)}let nt=0;
    emitter(g,{n:18,color:'#cfe8ff',size:.12,area:1,h:2.4,sp:1.6,sway:.02});
    ticks.push((t,dt)=>{r2.rotation.z=t*.9;if(t>nt){nt=t+rnd(.25,.7);const b=bs[(Math.random()*3)|0];b.clear();const a=rnd(0,7),r=rnd(.7,1.1);b.position.set(Math.cos(a)*r,0,Math.sin(a)*r);bolt(b,'#d8ecff');b.userData.t=t}
      for(const b of bs)b.children.forEach(l=>l.material.opacity=Math.max(0,1-(t-b.userData.t)*5))})}
  if(k==='escarcha'){const r2=runePlane(2.4,'#bff4ff',.8);r2.position.y=.07;g.add(r2);const cm=new T.MeshStandardMaterial({color:'#cff6ff',emissive:'#4ab8e8',emissiveIntensity:.4,metalness:0,roughness:.1,transparent:true,opacity:.85});
    const cr=[];for(let i=0;i<10;i++){const a=i/10*Math.PI*2,h=rnd(.25,.6);const m=add(g,new T.OctahedronGeometry(.08,0),cm,[Math.cos(a)*1.05,h*.45,Math.sin(a)*1.05],[rnd(-.3,.3),a,rnd(-.3,.3)],[.6,h/.08*.5,.6],0);cr.push(m)}
    const fl=[];for(let i=0;i<40;i++){const s=glow(g,'#ffffff',rnd(.04,.09),[0,0,0],.9);s.userData={a:rnd(0,7),r:rnd(.2,1.3),y:rnd(0,2.6),v:rnd(.2,.5)};fl.push(s)}
    ticks.push((t,dt)=>{r2.rotation.z=-t*.3;cr.forEach((m,i)=>m.scale.y=(.9+Math.sin(t*2+i)*.1)*m.scale.x*4);for(const s of fl){const u=s.userData;u.y-=u.v*dt;if(u.y<0)u.y=2.6;s.position.set(Math.cos(u.a+t*.3)*u.r+Math.sin(t+u.a)*.1,u.y,Math.sin(u.a+t*.3)*u.r)}})}
  if(k==='sakura'){const pm=new T.MeshBasicMaterial({color:'#ffc4dc',side:T.DoubleSide,transparent:true,opacity:.95});const ps=[];
    for(let i=0;i<46;i++){const m=add(g,new T.CircleGeometry(.035,6),pm,[0,0,0],[0,0,0],[1,.6,1],0);m.userData={a:rnd(0,7),r:rnd(.3,1.3),y:rnd(0,2.8),v:rnd(.25,.5),s:rnd(1,4)};ps.push(m)}
    const r2=runePlane(2.3,'#ff9ac2',.55);r2.position.y=.07;g.add(r2);
    ticks.push((t,dt)=>{r2.rotation.z=t*.25;for(const m of ps){const u=m.userData;u.y-=u.v*dt;if(u.y<0)u.y=2.8;const a=u.a+t*.5;m.position.set(Math.cos(a)*u.r,u.y,Math.sin(a)*u.r);m.rotation.set(t*u.s,t*u.s*.7,t)}})}
  if(k==='sombra'){const r2=runePlane(2.2,'#7a3cff',.75);r2.position.y=.07;g.add(r2);emitter(g,{n:26,color:'#2a0f4a',size:.6,area:.7,h:2.2,sp:.5,sway:.2});emitter(g,{n:14,color:'#a66bff',size:.12,area:.9,h:2.4,sp:.8,sway:.05});
    const ts=[];for(let i=0;i<6;i++){const s=streak(g,'#5a2aa0',1.6,.12);ts.push([s,i])}
    ticks.push(t=>{r2.rotation.z=-t*.5;for(const[s,i]of ts){const a=i/6*Math.PI*2+t*.6;s.position.set(Math.cos(a)*.8,.8+Math.sin(t*2+i)*.1,Math.sin(a)*.8);s.rotation.y=-a;s.material.opacity=.5+Math.sin(t*3+i)*.3}})}
  if(k==='draconica'){const r2=runePlane(2.6,'#ff7a2f',.9);r2.position.y=.07;g.add(r2);emitter(g,{n:30,color:'#ff6a1a',size:.2,area:1.1,h:1.6,sp:1.2,sway:.08});emitter(g,{n:14,color:'#ffd34a',size:.1,area:.9,h:2.6,sp:1.6,sway:.05});
    const fl=[];for(let i=0;i<14;i++){const s=streak(g,i%2?'#ff9a2a':'#ff4a1a',.7,.22);fl.push([s,i])}
    const dg=grp(g,[0,1.2,0]);const sm=new T.MeshBasicMaterial({color:'#ff8a3a',transparent:true,opacity:.5,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
    let p=dg;const seg=[];for(let i=0;i<16;i++){const n=grp(p,[0,0,0]);add(n,sph(.05*(1-i/20),8,6),sm,[1.05,0,0],[0,0,0],[1,1,1],0);seg.push(n);p=n}
    ticks.push(t=>{r2.rotation.z=t*.7;for(const[s,i]of fl){const a=i/14*Math.PI*2;s.position.set(Math.cos(a)*1.1,.3+Math.abs(Math.sin(t*6+i))*.12,Math.sin(a)*1.1);s.rotation.y=-a;s.scale.y=.7+Math.abs(Math.sin(t*7+i*1.7))*.6}
      dg.rotation.y=t*1.2;seg.forEach((n,i)=>{n.rotation.y=-.2;n.position.y=Math.sin(t*3-i*.5)*.03})})}
  if(k==='estelar'){const r2=runePlane(2.6,'#c9d6ff',.6);r2.position.y=.07;g.add(r2);const st=[];
    for(let i=0;i<9;i++){const s=add(g,starGeo(.05,.022,.01),B('#fff6c8'),[0,0,0],[0,0,0],[1,1,1],0);const gw=glow(s,'#bcd0ff',.35,[0,0,0],.7);st.push([s,i])}
    const lines=new T.Line(new T.BufferGeometry().setFromPoints(st.map(()=>new T.Vector3())),new T.LineBasicMaterial({color:'#9fb8ff',transparent:true,opacity:.45,blending:T.AdditiveBlending}));g.add(lines);
    emitter(g,{n:20,color:'#ffffff',size:.07,area:1.2,h:2.8,sp:.3,sway:.02});
    ticks.push(t=>{r2.rotation.z=-t*.2;const P=lines.geometry.attributes.position;for(const[s,i]of st){const a=i/9*Math.PI*2+t*.35,y=.5+((i*.37)%1)*1.9;s.position.set(Math.cos(a)*(1+.15*Math.sin(i)),y,Math.sin(a)*(1+.15*Math.sin(i)));s.rotation.y=t*2+i;s.scale.setScalar(.8+Math.sin(t*3+i)*.25);P.setXYZ(i,s.position.x,s.position.y,s.position.z)}P.needsUpdate=true})}
  if(k==='sangre'){const r2=runePlane(2.5,'#ff2a3a',.85);r2.position.y=.07;g.add(r2);emitter(g,{n:22,color:'#8a0010',size:.4,area:.8,h:1.4,sp:.35,sway:.15});emitter(g,{n:16,color:'#ff3a4a',size:.08,area:1,h:2.6,sp:1.1,sway:.03});
    const rs=[0,1,2].map(i=>{const r=runePlane(.35,'#ff4a5a',.9);g.add(r);return[r,i]});
    ticks.push(t=>{r2.rotation.z=t*.4;for(const[r,i]of rs){const a=i/3*Math.PI*2+t*.9;r.position.set(Math.cos(a)*.75,1.1+Math.sin(t*2+i)*.2,Math.sin(a)*.75);r.rotation.z=t*2}})}
  if(k==='viento'){const lm=new T.MeshBasicMaterial({color:'#d8fff0',transparent:true,opacity:.55,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});const ws=[];
    for(let i=0;i<5;i++){const m=add(g,new T.TorusGeometry(.85+i*.05,.008,4,48,Math.PI*1.2),lm,[0,0,0],[Math.PI/2,0,0],[1,1,1],0);ws.push([m,i])}
    const lv=[];for(let i=0;i<14;i++){const m=add(g,new T.CircleGeometry(.04,5),M('#8fd36b',{side:T.DoubleSide}),[0,0,0],[0,0,0],[1,.5,1],0);m.userData={a:rnd(0,7),y:rnd(0,2.4),r:rnd(.6,1)};lv.push(m)}
    ticks.push((t,dt)=>{for(const[m,i]of ws){m.position.y=.2+((t*.35+i/5)%1)*2.2;m.rotation.z=t*(3+i*.4);m.material.opacity=.5*Math.sin(Math.PI*((t*.35+i/5)%1))}
      for(const m of lv){const u=m.userData;u.y+=dt*.5;if(u.y>2.4)u.y=0;const a=u.a+t*2.5;m.position.set(Math.cos(a)*u.r,u.y,Math.sin(a)*u.r);m.rotation.set(t*3,a,t)}})}
  if(k==='sagrada'){const r2=runePlane(2.6,'#fff1a0',.85);r2.position.y=.07;g.add(r2);const pl=[];
    for(let i=0;i<6;i++){const s=streak(g,'#fff4c8',3,.3);pl.push([s,i])}
    const fe=[];for(let i=0;i<12;i++){const f=add(g,new T.CircleGeometry(.05,8),B('#ffffff',.9),[0,0,0],[0,0,0],[.45,1.4,1],0);f.userData={a:rnd(0,7),r:rnd(.4,1.2),y:rnd(0,2.6),v:rnd(.15,.35)};fe.push(f)}
    glow(g,'#fff6d0',1.6,[0,2.5,0],.35);
    ticks.push((t,dt)=>{r2.rotation.z=t*.3;for(const[s,i]of pl){const a=i/6*Math.PI*2+t*.2;s.position.set(Math.cos(a)*1.05,1.5,Math.sin(a)*1.05);s.rotation.y=-a;s.material.opacity=.35+Math.sin(t*1.5+i)*.2}
      for(const f of fe){const u=f.userData;u.y-=u.v*dt;if(u.y<0)u.y=2.6;f.position.set(Math.cos(u.a)*u.r+Math.sin(t+u.a)*.15,u.y,Math.sin(u.a)*u.r);f.rotation.z=Math.sin(t*2+u.a)*.8}})}
  if(k==='vacio'){const disk=new T.Mesh(new T.CircleGeometry(1.1,48),new T.MeshBasicMaterial({color:'#05010a',transparent:true,opacity:.85,depthWrite:false}));disk.rotation.x=-Math.PI/2;disk.position.y=.05;g.add(disk);
    const ring=new T.Mesh(new T.RingGeometry(1.05,1.25,64),new T.MeshBasicMaterial({map:GLOW,color:'#b06bff',transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.06;g.add(ring);
    const pp=[];for(let i=0;i<34;i++){const s=glow(g,i%3?'#b06bff':'#ffffff',rnd(.05,.12),[0,0,0],.9);s.userData={a:rnd(0,7),r:rnd(.3,1.6),y:rnd(.1,2.4)};pp.push(s)}
    ticks.push((t,dt)=>{ring.rotation.z=t*.8;ring.material.opacity=.7+Math.sin(t*3)*.2;for(const s of pp){const u=s.userData;u.r-=dt*.45;u.a+=dt*(1.2/Math.max(.2,u.r));if(u.r<.15){u.r=1.6;u.y=rnd(.1,2.4)}s.position.set(Math.cos(u.a)*u.r,u.y*(u.r/1.6)+.06,Math.sin(u.a)*u.r)}})}
  if(k==='mariposas'){const bs=[];const cols=['#7fe0ff','#ff9ad8','#ffe08a','#b8a0ff'];for(let i=0;i<10;i++){const b=butterfly(g,cols[i%4],1.2);glow(b,cols[i%4],.25,[0,0,0],.6);bs.push([b,i])}
    const r2=runePlane(2.2,'#c8b8ff',.5);r2.position.y=.07;g.add(r2);
    ticks.push(t=>{r2.rotation.z=t*.2;for(const[b,i]of bs){const a=t*(.6+i*.05)+i*.63,r=.75+.3*Math.sin(t*.7+i);b.position.set(Math.cos(a)*r,.6+((i*.29)%1)*1.6+Math.sin(t*1.3+i)*.15,Math.sin(a)*r);b.rotation.y=-a;b.userData.flap(t+i)}})}
}

/* ================= Trajes por ranura: catálogo ampliado ================= */
function buildTrajes2(g,o,HK){const t=k=>o['t_'+k]||'none';const ol2=.005;
  const tc=t('cabeza'),tf=t('cara'),tb=t('boca'),te=t('espalda'),tl=t('cola'),tm=t('mascota');
  const sway=(obj,ax,amp,sp,ph=0,base=0)=>ticks.push(tt=>{obj.rotation[ax]=base+Math.sin(tt*sp+ph)*amp});
  // ---- cabeza ----
  if(tc==='halo'){const h=HK([0,.36,-.02]);const r=add(h,tor(.12,.012,Math.PI*2,8,48),M('#ffe9a0',{emissive:'#ffd34a',emissiveIntensity:.9}),[0,0,0],[Math.PI/2-.15,0,0],[1,1,1],0);glow(h,'#fff1a0',.5,[0,0,0],.45);
    ticks.push(tt=>{h.position.y=Math.sin(tt*2)*.015;r.rotation.z=tt*.6})}
  if(tc==='cuernos')for(const s of[-1,1]){const h=HK([s*.085,.2,.02],[0,0,-s*.35]);const hm=M('#2a2228');let p=h;for(let i=0;i<5;i++){const n=grp(p,[0,.035,0],[-.32,0,s*.05]);add(n,cyl(.024*(1-i*.17),.028*(1-i*.17),.04,10),hm,[0,.02,0],[0,0,0],[1,1,1],ol2);p=n}add(p,cone(.014,.05,8),M('#c9a06a'),[0,.05,0],[0,0,0],[1,1,1],ol2)}
  const ep=VB&&VB.__epic,fox=ep&&o.shop==='zorro';
  if(ep&&o.shop==='flores'){const h=HK([0,.15,0],[-.15,0,0]);add(h,tor(.155,.014,Math.PI*2,6,40),M('#4f9a4a'),[0,0,0],[Math.PI/2,0,0],[1,1.1,1],0);for(let i=0;i<12;i++){const a=i/12*Math.PI*2;add(h,sph(.024,10,8),M(['#ff8fb1','#fff','#ffd166'][i%3]),[Math.sin(a)*.155,0,Math.cos(a)*.17],[0,0,0],[1,.7,1],ol2)}}
  if(tc==='gato'||tc==='lobo'||fox&&tc==='none'){const wolf=tc==='lobo',c1=fox?'#e0782f':wolf?'#7d8590':'#2b2530',c2=fox?'#fff3e6':wolf?'#e8e2d8':'#ffb3c7';
    for(const s of[-1,1]){const h=HK([s*.1,.2,-.02],[0,0,-s*(wolf?.15:.3)]);const e=grp(h);add(e,cone(.055,wolf?.13:.1,4),matT(texFur(c1,shade(c1,1.3))),[0,.05,0],[0,Math.PI/4,0],[1,1,.5],ol2);add(e,cone(.032,wolf?.09:.07,4),M(c2),[0,.04,.012],[0,Math.PI/4,0],[1,1,.25],0);
      let nx=rnd(1,3);ticks.push(tt=>{const k=tt%nx;e.rotation.z=k<.18?s*Math.sin(k/.18*Math.PI)*.35:0;if(tt>nx&&k>=.18&&Math.random()<.002)nx=rnd(1.5,3.5)})}}
  if(tc==='bruja'){const h=HK([0,.22,-.01],[-.08,0,.08]);const hm=matT(texFelt('#2a1d3a'));add(h,cyl(.3,.3,.012,36),hm,[0,0,0],[0,0,0],[1,1,1],ol2);add(h,cyl(.135,.14,.04,24),M('#7a2a5a'),[0,.022,0],[0,0,0],[1,1,1],0);
    let p=grp(h,[0,.03,0]);const seg=[];for(let i=0;i<5;i++){const r0=.13*(1-i/5),r1=.13*(1-(i+1)/5)+.004;add(p,cyl(r1,r0,.08,20),hm,[0,.04,0],[0,0,0],[1,1,1],ol2);const n=grp(p,[0,.08,0]);seg.push(n);p=n}
    add(p,sph(.016,8,6),M('#ffd34a'),[0,.01,0]);ticks.push(tt=>seg.forEach((n,i)=>{n.rotation.x=-.18-Math.sin(tt*1.6-i*.5)*.06*(i+1)*.5;n.rotation.z=Math.sin(tt*1.2-i*.4)*.04}))}
  if(tc==='laurel'){const h=HK([0,.14,0],[-.12,0,0]);const lm=M('#e0b04a',{emissive:'#7a5a10',emissiveIntensity:.25});for(const s of[-1,1])for(let i=0;i<9;i++){const a=s*(.25+i*.27);add(h,sph(.028,10,6),lm,[Math.sin(a)*.158,.01+Math.cos(a*2)*.004,Math.cos(a)*.168],[0,a,s*.9],[.38,1,.14],0)}}
  if(tc==='diadema'){const h=HK([0,.16,.03],[-.25,0,0]);add(h,tor(.15,.006,Math.PI*1.1,6,40),M('#cfd6e0',{emissive:'#405060',emissiveIntensity:.3}),[0,0,0],[Math.PI/2,0,-Math.PI*.05+Math.PI],[1,1.1,1],0);
    const cm=new T.MeshStandardMaterial({color:'#bff0ff',emissive:'#3aa8d8',emissiveIntensity:.5,metalness:.1,roughness:.05,transparent:true,opacity:.9});
    for(let i=-2;i<=2;i++){const a=i*.32;add(h,new T.OctahedronGeometry(.02,0),cm,[Math.sin(a)*.15,.02+(2-Math.abs(i))*.01,Math.cos(a)*.165],[0,a,0],[.6,1.6+(2-Math.abs(i))*.5,.4],0)}
    const gl=glow(h,'#bff6ff',.12,[0,.06,.17],.8);ticks.push(tt=>{gl.material.opacity=.4+Math.max(0,Math.sin(tt*2.3))**8*.6})}
  if(tc==='paja'){const h=HK([0,.2,-.01],[-.1,0,0]);const sm=matT(texFelt('#e8c878','#c9a04a'));add(h,cyl(.29,.31,.012,40),sm,[0,0,0],[0,0,0],[1,1,1],ol2);add(h,new T.SphereGeometry(.15,28,14,0,Math.PI*2,0,Math.PI/2),sm,[0,.005,0],[0,0,0],[1,.7,1],ol2);
    add(h,cyl(.152,.152,.035,28,1,true),M('#c0392b'),[0,.02,0],[0,0,0],[1,1,1],0);
    for(const s of[-1,1]){const r=grp(h,[s*.04,.02,-.15]);add(r,box(.03,.2,.003),M('#c0392b',{side:T.DoubleSide}),[0,-.1,0],[0,0,0],[1,1,1],0);sway(r,'x',.25,3.1,s,.5)}}
  if(tc==='lazo'){const h=HK([0,.22,-.08],[-.5,0,0]);const rm=matT(texFelt('#e84a7f'));const b=grp(h);for(const s of[-1,1]){add(b,sph(.06,16,10),rm,[s*.065,0,0],[0,0,s*.5],[1.4,.8,.45],ol2);const tl=grp(b,[s*.02,-.02,0]);add(tl,box(.035,.12,.006),rm,[0,-.06,0],[0,0,s*.3],[1,1,1],0);sway(tl,'z',.12,2.4,s)}
    add(b,sph(.025,10,8),rm,[0,0,.01],[0,0,0],[1,1,.8],ol2);ticks.push(tt=>{b.scale.setScalar(1+Math.sin(tt*3)*.04)})}
  if(tc==='tricornio'){const h=HK([0,.21,-.01],[-.08,0,0]);const tm2=matT(texFelt('#1d1a22'));add(h,cyl(.16,.17,.08,24),tm2,[0,.03,0],[0,0,0],[1,1,1],ol2);
    for(let i=0;i<3;i++){const a=i/3*Math.PI*2;add(h,box(.25,.08,.02),tm2,[Math.sin(a)*.17,.05,Math.cos(a)*.17],[-.4,a,0],[1,1,1],ol2);add(h,box(.25,.012,.024),M('#e0b04a'),[Math.sin(a)*.18,.09,Math.cos(a)*.18],[-.4,a,0],[1,1,1],0)}
    const f=grp(h,[.1,.08,-.05],[0,0,-.4]);add(f,sph(.04,10,8),M('#f4f1ea'),[0,.12,0],[0,0,0],[.35,3.2,.1],0);sway(f,'z',.12,2.2,0,-.4)}
  if(tc==='flor'){const h=HK([.12,.13,.04],[0,.6,-.3]);for(let i=0;i<5;i++){const a=i/5*Math.PI*2;add(h,sph(.03,10,8),M('#ff6a8a'),[Math.cos(a)*.03,Math.sin(a)*.03,0],[0,0,a],[1.2,.7,.25],ol2)}add(h,sph(.014,8,6),M('#ffd34a'),[0,0,.008])}
  // ---- cara ----
  if(tf==='kitsune'){const h=HK([.11,.1,.08],[0,.95,.25]);const mm=M('#f7f3ec');add(h,sph(.08,24,16),mm,[0,0,0],[0,0,0],[1,1.1,.45],ol2);add(h,cone(.04,.08,4),mm,[0,-.03,.04],[Math.PI/2,0,0],[1,1,.6],ol2);
    for(const s of[-1,1]){add(h,cone(.03,.07,4),mm,[s*.045,.08,0],[0,0,-s*.3],[1,1,.4],ol2);add(h,box(.03,.006,.004),M('#d0182e'),[s*.03,.02,.035],[0,0,s*.3],[1,1,1],0);add(h,box(.004,.03,.004),M('#d0182e'),[s*.05,-.01,.035],[0,0,0],[1,1,1],0)}
    const tasl=grp(h,[-.07,-.04,0]);add(tasl,cyl(.003,.003,.09,4),M('#d0182e'),[0,-.045,0]);add(tasl,cyl(.01,.014,.035,8),M('#d0182e'),[0,-.1,0]);sway(tasl,'z',.2,2.5)}
  if(tf==='parche'){const h=HK([-.055,.075,.148],[0,-.3,0]);add(h,sph(.035,16,10),M('#1a1418'),[0,0,0],[0,0,0],[1,.9,.3],0);add(h,tor(.165,.004,Math.PI*1.3,4,40),M('#1a1418'),[.06,.02,-.16],[Math.PI/2+.1,0,1.2],[1,1.05,1],0)}
  if(tf==='monoculo'){const h=HK([.055,.075,.155]);add(h,tor(.024,.004,Math.PI*2,6,24),M('#e0b04a'),[0,0,0],[0,0,0],[1,1,1],0);add(h,new T.CircleGeometry(.023,20),B('#cfe8ff',.25),[0,0,0]);
    const ch=grp(h,[.024,-.01,0]);for(let i=0;i<8;i++)add(ch,tor(.006,.0015,Math.PI*2,4,8),M('#e0b04a'),[0,-.012*i,0],[0,i%2*Math.PI/2,0],[1,1,1],0);sway(ch,'z',.18,2,0,.15)}
  if(tf==='aviador'){const h=HK([0,.17,.11],[-.5,0,0]);add(h,tor(.168,.012,Math.PI*1.2,6,40),M('#5a3a22'),[0,0,-.12],[Math.PI/2,0,-Math.PI*.1+Math.PI],[1,1.05,1],0);
    for(const s of[-1,1]){add(h,cyl(.035,.035,.03,20),M('#8a6a3a',{emissive:'#2a1a0a'}),[s*.045,0,.03],[Math.PI/2,0,0],[1,1,1],ol2);add(h,new T.CircleGeometry(.028,20),new T.MeshStandardMaterial({color:'#3a7a8a',metalness:.6,roughness:.05}),[s*.045,0,.046])}}
  if(tf==='ninja'){const h=HK([0,.0,.0]);add(h,new T.SphereGeometry(.158,32,10,Math.PI/2-1.5,3,Math.PI*.5,Math.PI*.2),M('#1d1a24',{side:T.DoubleSide}),[0,0,0],[0,0,0],[1.04,1,1.1],0);
    for(const s of[-1,1]){const tl=grp(h,[s*.03,.02,-.16]);add(tl,box(.035,.22,.004),M('#1d1a24',{side:T.DoubleSide}),[0,-.11,0],[0,0,0],[1,1,1],0);ticks.push(tt=>{tl.rotation.x=.6+Math.sin(tt*4+s)*.25;tl.rotation.z=s*.2+Math.sin(tt*3)*.1})}}
  // ---- boca ----
  if(tb==='pipa'){const h=HK([.03,-.02,.14],[0,.3,0]);add(h,cyl(.005,.006,.09,6),M('#3b2a1e'),[.04,-.01,.02],[0,0,Math.PI/2+.4],[1,1,1],0);add(h,cyl(.018,.014,.04,10),M('#5a3a22'),[.085,.01,.02],[0,0,0],[1,1,1],ol2);
    emitter(grp(h,[.085,.04,.02]),{n:8,color:'#d8d8e0',size:.05,area:.02,h:.25,sp:.12,sway:.03})}
  if(tb==='rosa'){const h=HK([.0,-.01,.15],[0,0,-.15]);add(h,cyl(.003,.003,.14,4),M('#3f8a2e'),[.05,0,0],[0,0,Math.PI/2],[1,1,1],0);add(h,sph(.024,12,10),M('#c0182e'),[.125,.005,0],[0,0,0],[1,.9,1],ol2);add(h,sph(.02,6,4),M('#4fb33a'),[.08,.01,0],[0,0,.6],[1,.3,.5],0)}
  if(tb==='caramelo'){const h=HK([.02,-.015,.145],[0,0,-.4]);add(h,cyl(.003,.003,.08,4),M('#f4f1ea'),[.04,0,0],[0,0,Math.PI/2],[1,1,1],0);const c=add(h,cyl(.035,.035,.01,24),matT(STRIPE),[.09,.0,0],[Math.PI/2,0,0],[1,1,1],ol2);ticks.push(tt=>{c.rotation.y=tt*1.5})}
  if(tb==='pan'){const h=HK([0,-.03,.155],[.2,0,.15]);add(h,box(.1,.09,.012),M('#e8b86a'),[0,-.03,0],[0,0,0],[1,1,1],ol2);add(h,box(.085,.075,.013),M('#f6e3b8'),[0,-.03,0],[0,0,0],[1,1,1],0)}
  // ---- espalda ----
  const wingPair=(b,mk,flap,spd,amp)=>{for(const s of[-1,1]){const w=grp(b,[s*.05,0,0]);mk(w,s);ticks.push(tt=>{w.rotation.y=s*(flap+Math.sin(tt*spd)*amp);w.rotation.z=s*Math.sin(tt*spd)*amp*.25})}};
  if(te==='angel'){const b=OB('upperChest',[0,.05,-.14]);b.scale.setScalar(1.5);const fm=M('#fbf8f2');wingPair(b,(w,s)=>{for(let i=0;i<5;i++)add(w,sph(.05,10,6),M('#efe9f4'),[s*(.03+i*.026),.02+i*.026,-.004],[0,0,s*(-1-i*.06)],[.42,1.5,.14],ol2);for(let r=0;r<3;r++)for(let i=0;i<7;i++){const a=.2+i*.17,L=.2+r*.1-i*.012;add(w,sph(.05,10,6),r?M('#e8e2f0'):fm,[s*(.06+Math.cos(a)*L*(1+r*.25)),.02+Math.sin(a)*L*.9-r*.04,-.01-r*.006],[0,0,s*(a-Math.PI/2)],[.45,1.8-r*.3,.12],r?0:ol2)}},.35,1.1,.2);glow(b,'#fff6d0',.6,[0,0,-.05],.25)}
  if(te==='demonio'||te==='dragon_alas'){const big=te==='dragon_alas',col=big?'#2a8f86':'#3a1830',b=OB('upperChest',[0,.05,-.13]);b.scale.setScalar(1.4);const mm=matT(texMembrane(col),{side:T.DoubleSide});const k=big?1.7:1.1;
    wingPair(b,(w,s)=>{const pts=[[0,0],[.22,.2],[.32,.12],[.27,.0],[.22,-.05],[.16,-.02],[.11,-.09],[.06,-.03]].map(([x,y])=>[s*x*k,y*k]);const geo=wingGeo(pts,.006);const uv=geo.attributes.uv,ps=geo.attributes.position;for(let q=0;q<uv.count;q++)uv.setXY(q,Math.abs(ps.getX(q))/(.32*k),ps.getY(q)/(.32*k)+.5);
      add(w,geo,mm,[0,0,0],[0,0,0],[1,1,1],ol2);for(const[x,y]of[[.32,.12],[.22,-.05],[.11,-.09]]){const l=Math.hypot(x,y)*k;add(w,cyl(.005,.008,l,5),M(shade(col,.6)),[s*x*k/2,y*k/2,.004],[0,0,-Math.atan2(s*x,y)],[1,1,1],0)}add(w,cone(.01,.035,5),M('#e8e0cc'),[s*.22*k,.21*k,0],[0,0,-s*.8],[1,1,1],0)},.3,big?1.4:2.2,big?.35:.28)}
  // Custom dorados de la tienda: metal pulido que sólo refleja la luz (sin brillo propio ni partículas).
  const goldM=(c,r)=>new T.MeshStandardMaterial({color:c,metalness:1,roughness:r,envMap:envMap(),envMapIntensity:1.6});
  if(te==='alas_oro'){const b=OB('upperChest',[0,.05,-.15]);b.scale.setScalar(1.45);const G1=goldM('#e8c25a',.2),G2=goldM('#b8862c',.3),G3=goldM('#f6dd8e',.16);
    wingPair(b,(w,s)=>{const arc=t=>[s*(.04+.52*t),.06+.3*Math.sin(t*2.3)*(1-t*.3)];
      for(let i=0;i<10;i++){const[x0,y0]=arc(i/10),[x1,y1]=arc((i+1)/10),l=Math.hypot(x1-x0,y1-y0);add(w,cyl(.015-.008*i/10,.015-.008*(i+1)/10,l,8),G2,[(x0+x1)/2,(y0+y1)/2,.012],[0,0,-Math.atan2(x1-x0,y1-y0)],[1,1,1],0)}
      for(const t of[0,.33,.66,1]){const[x,y]=arc(t);add(w,sph(t?.018:.028,10,8),G3,[x,y,.02],[0,0,0],[1,1,1],0)}
      const NR=[8,10,12,13],LR=[.07,.12,.2,.3],WR=[.05,.055,.06,.068];
      for(let r=0;r<4;r++)for(let i=0;i<NR[r];i++){const t=(i+.5)/NR[r],[bx,by]=arc(t*.97),th=.1+t*(r>1?1.6:1.25),L=LR[r]*(1+t*(r>1?.9:.35)),dx=s*Math.sin(th),dy=-Math.cos(th);
        const px=bx+dx*(L/2-.012),py=by-r*.022+dy*(L/2-.012),z=.004-r*.007;
        add(w,sph(.05,10,6),r===3?G1:r===2?G3:r===1?G1:G3,[px,py,z],[0,0,s*th],[WR[r]/.1,L/.1,.1],0);
        if(r>=2)add(w,cyl(.0025,.0035,L*.9,4),G2,[px,py,z+.006],[0,0,s*th],[1,1,1],0)}},.32,1,.26)}
  if(te==='alas_oro_dragon'){const b=OB('upperChest',[0,.05,-.14]);b.scale.setScalar(1.4);const mm=matT(texMembrane('#8a1424'),{side:T.DoubleSide}),G=goldM('#d6a83a',.22),k=1.8;
    wingPair(b,(w,s)=>{const pts=[[0,0],[.22,.2],[.32,.12],[.27,.0],[.22,-.05],[.16,-.02],[.11,-.09],[.06,-.03]].map(([x,y])=>[s*x*k,y*k]);const geo=wingGeo(pts,.006);const uv=geo.attributes.uv,ps=geo.attributes.position;for(let q=0;q<uv.count;q++)uv.setXY(q,Math.abs(ps.getX(q))/(.32*k),ps.getY(q)/(.32*k)+.5);
      add(w,geo,mm,[0,0,0],[0,0,0],[1,1,1],ol2);add(w,cyl(.014,.01,Math.hypot(.22,.2)*k,8),G,[s*.11*k,.1*k,.006],[0,0,-Math.atan2(s*.22,.2)],[1,1,1],0);
      for(const[x,y]of[[.32,.12],[.22,-.05],[.11,-.09]]){const l=Math.hypot(x-.22,y-.2)*k;add(w,cyl(.008,.005,l,6),G,[s*(x+.22)/2*k,(y+.2)/2*k,.006],[0,0,-Math.atan2(s*(x-.22),y-.2)],[1,1,1],0)}
      add(w,cone(.014,.05,6),goldM('#f2eee4',.3),[s*.22*k,.22*k,0],[0,0,-s*.8],[1,1,1],0);add(w,sph(.022,10,8),G,[s*.22*k,.2*k,.008],[0,0,0],[1,1,1],0)},.3,1.2,.32)}
  // Alas ganadas con la forja (capa de etapa 6 y 7): mismas formas que su ícono, sin brillo propio.
  if(te==='alas_estelar'){const b=OB('upperChest',[0,.05,-.15]);b.scale.setScalar(1.45);const G2=goldM('#c9a052',.28),G3=goldM('#f2d98c',.18),W1=M('#fbf8f1'),W2=M('#efe8da'),W3=M('#e2d8c4');
    wingPair(b,(w,s)=>{const arc=t=>[s*(.04+.52*t),.06+.3*Math.sin(t*2.3)*(1-t*.3)];
      for(let i=0;i<10;i++){const[x0,y0]=arc(i/10),[x1,y1]=arc((i+1)/10),l=Math.hypot(x1-x0,y1-y0);add(w,cyl(.015-.008*i/10,.015-.008*(i+1)/10,l,8),G2,[(x0+x1)/2,(y0+y1)/2,.012],[0,0,-Math.atan2(x1-x0,y1-y0)],[1,1,1],0)}
      for(const t of[0,1]){const[x,y]=arc(t);add(w,sph(t?.018:.026,10,8),G3,[x,y,.02],[0,0,0],[1,1,1],0)}
      const NR=[8,10,12,13],LR=[.07,.12,.2,.3],WR=[.05,.055,.06,.068];
      for(let r=0;r<4;r++)for(let i=0;i<NR[r];i++){const t=(i+.5)/NR[r],[bx,by]=arc(t*.97),th=.1+t*(r>1?1.6:1.25),L=LR[r]*(1+t*(r>1?.9:.35)),dx=s*Math.sin(th),dy=-Math.cos(th);
        add(w,sph(.05,10,6),r===3?W1:r===2?W2:r===1?W1:W3,[bx+dx*(L/2-.012),by-r*.022+dy*(L/2-.012),.004-r*.007],[0,0,s*th],[WR[r]/.1,L/.1,.1],r>1?ol2:0)}},.32,1,.26)}
  if(te==='alas_soberano'){const b=OB('upperChest',[0,.06,-.15]);b.scale.setScalar(1.45);const mm=matT(texMembrane('#7a1420'),{side:T.DoubleSide}),B=M('#2a2224'),k=2.2;
    wingPair(b,(w,s)=>{const P=[[0,0],[.2,.24],[.34,.3],[.36,.14],[.3,.02],[.25,-.08],[.18,-.03],[.13,-.13],[.07,-.05]].map(([x,y])=>[s*x*k,y*k]);const geo=wingGeo(P,.006);const uv=geo.attributes.uv,ps=geo.attributes.position;for(let q=0;q<uv.count;q++)uv.setXY(q,Math.abs(ps.getX(q))/(.36*k),ps.getY(q)/(.36*k)+.5);
      add(w,geo,mm,[0,0,0],[0,0,0],[1,1,1],ol2);const J=[.2,.24];const seg=(a,c,r0,r1)=>{const l=Math.hypot(c[0]-a[0],c[1]-a[1])*k;add(w,cyl(r0,r1,l,8),B,[s*(a[0]+c[0])/2*k,(a[1]+c[1])/2*k,.007],[0,0,-Math.atan2(s*(c[0]-a[0]),c[1]-a[1])],[1,1,1],0)};
      seg([0,0],J,.018,.014);seg(J,[.34,.3],.012,.006);for(const p of[[.36,.14],[.3,.02],[.25,-.08],[.13,-.13]])seg(J,p,.01,.004);
      add(w,cone(.02,.09,8),B,[s*.2*k,.24*k+.05,0],[0,0,-s*.5],[1,1,1],0)},.28,.9,.3)}
  if(te==='alas_demonio_oro'){const b=OB('upperChest',[0,.06,-.15]);b.scale.setScalar(1.55);const mm=matT(texMembrane('#1c1420'),{side:T.DoubleSide}),G=goldM('#e0b44a',.2),k=2.5;
    wingPair(b,(w,s)=>{const P=[[0,0],[.2,.24],[.34,.3],[.36,.14],[.3,.02],[.25,-.08],[.18,-.03],[.13,-.13],[.07,-.05]].map(([x,y])=>[s*x*k,y*k]);const geo=wingGeo(P,.006);const uv=geo.attributes.uv,ps=geo.attributes.position;for(let q=0;q<uv.count;q++)uv.setXY(q,Math.abs(ps.getX(q))/(.36*k),ps.getY(q)/(.36*k)+.5);
      add(w,geo,mm,[0,0,0],[0,0,0],[1,1,1],ol2);const J=[.2,.24];const seg=(a,b,r0,r1)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1])*k;add(w,cyl(r0,r1,l,8),G,[s*(a[0]+b[0])/2*k,(a[1]+b[1])/2*k,.007],[0,0,-Math.atan2(s*(b[0]-a[0]),b[1]-a[1])],[1,1,1],0)};
      seg([0,0],J,.018,.014);seg(J,[.34,.3],.012,.006);for(const p of[[.36,.14],[.3,.02],[.25,-.08],[.13,-.13]])seg(J,p,.01,.004);
      for(const p of[[.34,.3],[.36,.14],[.3,.02],[.25,-.08],[.13,-.13]])add(w,cone(.012,.07,6),G,[s*p[0]*k,p[1]*k,0],[0,0,-s*Math.atan2(p[0]-.2,p[1]-.24)],[1,1,1],0);
      add(w,cone(.022,.1,8),G,[s*.2*k,.24*k+.05,0],[0,0,-s*.5],[1,1,1],0);add(w,sph(.03,10,8),G,[s*.2*k,.24*k,.01],[0,0,0],[1,1,1],0);
      for(let i=1;i<8;i++){const t=i/8;seg([.36*t*.9,.3*t*.9+.0],[.36*t*.9+.01,.3*t*.9-.012],.004,.004)}},.28,.9,.3)}
  if(te==='alas_arcangel'){const b=OB('upperChest',[0,.05,-.16]);b.scale.setScalar(1.5);const G1=goldM('#e8c25a',.2),G2=goldM('#b8862c',.3),G3=goldM('#f6dd8e',.16),W=goldM('#f4f1ea',.3);
    const fw=(w,s,K,tilt,mats)=>{const arc=t=>[s*(.04+.52*t)*K,(.06+.3*Math.sin(t*2.3)*(1-t*.3))*K];const NR=[8,10,13],LR=[.08,.15,.3];
      for(let i=0;i<8;i++){const[x0,y0]=arc(i/8),[x1,y1]=arc((i+1)/8),l=Math.hypot(x1-x0,y1-y0);add(w,cyl(.013,.008,l,8),G2,[(x0+x1)/2,(y0+y1)/2,.012],[0,0,-Math.atan2(x1-x0,y1-y0)],[1,1,1],0)}
      for(let r=0;r<3;r++)for(let i=0;i<NR[r];i++){const t=(i+.5)/NR[r],[bx,by]=arc(t*.97),th=.1+t*(r?1.6:1.25),L=LR[r]*K*(1+t*(r?.9:.35)),dx=s*Math.sin(th),dy=-Math.cos(th);
        add(w,sph(.05,10,6),mats[r],[bx+dx*(L/2-.01),by-r*.02*K+dy*(L/2-.01),.004-r*.007],[0,0,s*th],[.06*K/.1,L/.1,.1],0)}};
    for(const[K,y,rz,sp,amp,ph]of[[1.25,.06,0,.8,.24,0],[.9,-.02,-.55,.8,.2,.6],[.7,.12,.55,.8,.18,1.2]]){const bb=grp(b,[0,y,-.01*K]);
      for(const s of[-1,1]){const w=grp(bb,[s*.05,0,0]);w.rotation.z=s*rz;fw(w,s,K,rz,[G3,G1,W]);ticks.push(tt=>{w.rotation.y=s*(.3+Math.sin(tt*sp+ph)*amp)})}}}
  if(te==='mariposa'){const b=OB('upperChest',[0,.06,-.13]);b.scale.setScalar(1.5);const cols=['#7fe0ff','#b88aff'];wingPair(b,(w,s)=>{const mm=new T.MeshBasicMaterial({color:cols[0],transparent:true,opacity:.7,side:T.DoubleSide,depthWrite:false});const m2=new T.MeshBasicMaterial({color:cols[1],transparent:true,opacity:.7,side:T.DoubleSide,depthWrite:false});
      add(w,new T.CircleGeometry(.16,20),mm,[s*.15,.1,0],[0,0,s*.5],[1,.7,1],0);add(w,new T.CircleGeometry(.1,16),m2,[s*.11,-.07,0],[0,0,-s*.5],[1,.8,1],0);add(w,tor(.1,.003,Math.PI*2,4,24),M('#2a1d3a'),[s*.15,.1,.002],[0,0,s*.5],[1.6,1.1,1],0);glow(w,cols[0],.22,[s*.17,.12,.01],.5)},.25,3.2,.5)}
  if(te==='hada'){const b=OB('upperChest',[0,.06,-.12]);b.scale.setScalar(1.5);wingPair(b,(w,s)=>{const mm=new T.MeshBasicMaterial({color:'#d8fff4',transparent:true,opacity:.45,side:T.DoubleSide,depthWrite:false});add(w,new T.CircleGeometry(.1,14),mm,[s*.08,.1,0],[0,0,-s*.35],[.55,1.4,1],0);add(w,new T.CircleGeometry(.07,12),mm,[s*.07,-.05,0],[0,0,s*.5],[.55,1.2,1],0)},.4,18,.35)}
  if(te==='estandarte'){const b=OB('upperChest',[.06,.0,-.14],[0,0,-.12]);add(b,cyl(.008,.008,1.1,8),M('#5a3a22'),[0,.25,0],[0,0,0],[1,1,1],ol2);add(b,sph(.018,10,8),M('#e0b04a'),[0,.81,0]);
    const fg=new T.PlaneGeometry(.26,.42,10,6);const fl=add(b,fg,matT(texFelt('#2f4f8a','#e0b04a'),{side:T.DoubleSide}),[-.135,.56,0],[0,0,0],[1,1,1],0);const p0=fg.attributes.position.array.slice();
    ticks.push(tt=>{const P=fg.attributes.position;for(let q=0;q<P.count;q++){const x=p0[q*3],y=p0[q*3+1],k=(.13-x)/.26;P.setZ(q,Math.sin(tt*3+x*14+y*3)*.03*k)}P.needsUpdate=true;fg.computeVertexNormals()})}
  if(te==='espadas'){const b=OB('upperChest',[0,.0,-.15]);for(const s of[-1,1]){const w=grp(b,[0,0,0],[0,0,s*.7]);add(w,box(.03,.6,.006),new T.MeshStandardMaterial({color:'#d7dce4',metalness:1,roughness:.2}),[0,.15,0],[0,0,0],[1,1,1],0);add(w,box(.12,.015,.02),M('#e0b04a'),[0,-.16,0]);add(w,cyl(.012,.012,.12,8),M('#3d2618'),[0,-.23,0])}}
  // ---- cola ----
  const tailChain=(b,n,mk,amp,sp,base=-1.2)=>{let p=grp(b,[0,0,0],[base,0,0]);const seg=[];for(let i=0;i<n;i++){mk(p,i);const q=grp(p,[0,.06,0]);seg.push(q);p=q}ticks.push(tt=>seg.forEach((s,i)=>{s.rotation.z=Math.sin(tt*sp-i*.5)*amp;s.rotation.x=.12+Math.sin(tt*sp*.7-i*.4)*amp*.3}));return p};
  if(tl==='gato'){const b=OB('hips',[0,-.05,-.12]);const fm=matT(texFur('#2b2530','#4a4050'));tailChain(b,9,(p,i)=>add(p,cyl(.018,.02,.065,8),fm,[0,.03,0],[0,0,0],[1,1,1],ol2),.16,2)}
  if(tl==='diablo'){const b=OB('hips',[0,-.05,-.12]);const e=tailChain(b,10,(p,i)=>add(p,cyl(.008,.01,.065,6),M('#3a1020'),[0,.03,0],[0,0,0],[1,1,1],ol2),.2,2.6,-1.6);add(e,cone(.03,.05,4),M('#c0182e'),[0,.03,0],[0,0,0],[1,1,.3],ol2)}
  if(tl==='lobo'){const b=OB('hips',[0,-.06,-.12]);const fm=matT(texFur('#7d8590','#e8e2d8'));const t0=grp(b,[0,0,0],[-1.1,0,0]);add(t0,sph(.06,18,12),fm,[0,.17,0],[0,0,0],[.9,2.9,.9],ol2);ticks.push(tt=>{t0.rotation.z=Math.sin(tt*5)*.3;t0.rotation.x=-1.1+Math.sin(tt*2.5)*.06})}
  if(tl==='kitsune9'){const b=OB('hips',[0,-.04,-.14]);const fm=matT(texFur('#f4f1ea','#ffd9a8'));for(let i=0;i<9;i++){const a=(i-4)*.32;const t0=grp(b,[a*.04,0,0],[-.7,0,a]);add(t0,sph(.06,18,12),fm,[0,.2,0],[0,0,0],[.85,3.1,.85],ol2);glow(t0,'#ffb87a',.12,[0,.38,0],.5);
    ticks.push(tt=>{t0.rotation.z=a+Math.sin(tt*1.8+i*.7)*.12;t0.rotation.x=-.7+Math.sin(tt*1.3+i)*.08})}}
  // ---- mascotas ----
  if(tm==='dragoncito'){const d=grp(g,[.6,1.35,.15]);d.scale.setScalar(.75);const sc=matT(texScales('#3aa0d8'));add(d,sph(.08,20,14),sc,[0,0,0],[0,0,0],[1,.9,1.3],ol2);const hd=grp(d,[0,.07,.1]);add(hd,sph(.06,18,12),sc,[0,0,0],[0,0,0],[1,.9,1.1],ol2);
    for(const s of[-1,1]){shinyEye(hd,[s*.026,.015,.05],.012);add(hd,cone(.012,.05,6),M('#ffe08a'),[s*.03,.06,-.02],[-.5,0,s*.2],[1,1,1],0)}
    const W=[];for(const s of[-1,1]){const w=grp(d,[s*.05,.04,0]);add(w,wingGeo([[0,0],[s*.16,.1],[s*.14,0],[s*.1,-.03]],.005),matT(texMembrane('#3aa0d8'),{side:T.DoubleSide}),[0,0,0],[Math.PI/2,0,0],[1,1,1],0);W.push([w,s])}
    const tl2=grp(d,[0,-.02,-.1],[-1.9,0,0]);add(tl2,cone(.03,.16,8),sc,[0,.08,0],[0,0,0],[1,1,1],ol2);
    ticks.push(tt=>{d.position.set(.6+Math.sin(tt*.8)*.08,1.35+Math.sin(tt*2.2)*.06,.15+Math.cos(tt*.8)*.06);for(const[w,s]of W)w.rotation.z=s*Math.sin(tt*12)*.6;hd.rotation.y=Math.sin(tt*.9)*.4;tl2.rotation.z=Math.sin(tt*2)*.3})}
  if(tm==='buho'){const b=OB('upperChest',[-.16,.1,-.02]);const fm=matT(texFur('#8a6a4a','#e8d8c0'));add(b,sph(.06,18,14),fm,[0,.05,0],[0,0,0],[1,1.15,.9],ol2);const hd=grp(b,[0,.13,0]);add(hd,sph(.05,18,12),fm,[0,0,0],[0,0,0],[1.1,.95,1],ol2);
    for(const s of[-1,1]){add(hd,new T.CircleGeometry(.02,14),M('#f4ecd8'),[s*.022,0,.046]);shinyEye(hd,[s*.022,0,.05],.011);add(hd,cone(.012,.03,4),fm,[s*.03,.05,0],[0,0,-s*.3],[1,1,.5],0)}add(hd,cone(.008,.018,4),M('#e0a040'),[0,-.015,.05],[Math.PI/2+.4,0,0]);
    let bl=2;ticks.push((tt,dt)=>{hd.rotation.y=Math.sin(tt*.6)*.9*(Math.sin(tt*.3)>0?1:.2)})}
  if(tm==='hada'){const f=grp(g,[-.55,1.3,.25]);add(f,sph(.025,10,8),M('#ffe8f4'),[0,0,0]);glow(f,'#ffd0f0',.35,[0,0,0],.8);const W=[];for(const s of[-1,1]){const w=grp(f);add(w,new T.CircleGeometry(.04,10),new T.MeshBasicMaterial({color:'#e8fff8',transparent:true,opacity:.6,side:T.DoubleSide}),[s*.035,.02,0],[0,0,0],[.6,1.3,1],0);W.push([w,s])}
    emitter(f,{n:6,color:'#ffd0f0',size:.04,area:.03,h:.25,sp:-.15,sway:.02});ticks.push(tt=>{const a=tt*.9;f.position.set(Math.cos(a)*.6,1.25+Math.sin(tt*2.5)*.12,Math.sin(a)*.6);for(const[w,s]of W)w.rotation.y=s*Math.abs(Math.sin(tt*20))})}
  if(tm==='slime'){const s=grp(g,[.62,0,.3]);const sm=new T.MeshStandardMaterial({color:'#6ad0ff',transparent:true,opacity:.8,roughness:.1,metalness:0});const bd=add(s,sph(.13,24,16),sm,[0,.11,0],[0,0,0],[1,.8,1],ol2);
    for(const x of[-1,1])shinyEye(bd,[x*.045,.03,.115],.018);ticks.push(tt=>{const k=Math.abs(Math.sin(tt*3));bd.position.y=.1+k*.12;bd.scale.set(1+(1-k)*.12,.8-(1-k)*.12,1+(1-k)*.12)})}
  if(tm==='gatito'){const c=grp(g,[-.55,0,.3],[0,.6,0]);const fm=matT(texFur('#e0782f','#fff3e6'));add(c,sph(.09,18,12),fm,[0,.09,0],[0,0,0],[1,1,1.2],ol2);const hd=grp(c,[0,.2,.06]);add(hd,sph(.07,18,12),fm,[0,0,0],[0,0,0],[1.1,.95,1],ol2);
    for(const s of[-1,1]){shinyEye(hd,[s*.028,.01,.062],.012);add(hd,cone(.025,.05,4),fm,[s*.04,.06,0],[0,Math.PI/4,-s*.2],[1,1,.5],0)}
    const tl2=grp(c,[0,.06,-.1],[-.5,0,0]);add(tl2,cyl(.012,.016,.2,8),fm,[0,.1,0],[0,0,0],[1,1,1],ol2);ticks.push(tt=>{tl2.rotation.z=Math.sin(tt*2)*.4;hd.rotation.z=Math.sin(tt*.7)*.12})}
}
function buildTrajes(g,o){const t=k=>o['t_'+k]||'none';const ol2=.006;
  // Cabeza: medidas del modelo base; el grupo se escala con el tamaño real de la cabeza.
  // en los héroes de una pieza los ojos van más arriba y la cara menos salida que en el cuerpo base
  // tocados en los héroes de una pieza: el pelo abulta más que el cráneo base, así que cada uno crece y sube lo justo [escala, alza, hacia adelante]
  const AJ={corona:[1.55,.085,.01],gato:[1.45,.06,0],lobo:[1.45,.06,0],lazo:[1.5,.085,0],laurel:[1.3,.03,.015],diadema:[1.3,.03,.02],cuernos:[1.5,.04,.01],flor:[1.45,.04,.05],conejo:[1.3,.05,0],pollito:[1.55,.07,.01],brotin:[1.35,.07,.01],tricornio:[1.12,.045,0],paja:[1.08,.05,0],halo:[1.25,.05,0],seton:[1.05,.03,0]};
  const HK=(pos,rot)=>{const q=pos.map(v=>v*VHK),hr=VB&&VB.__heroe,a=hr&&pos[1]>=.13&&AJ[t('cabeza')];let k=1;if(a){k=a[0];q[0]*=1+(k-1)*.7;q[1]+=a[1]*VHK;q[2]=q[2]*(1+(k-1)*.5)+a[2]}else if(hr&&pos[1]<.12){q[1]+=.022;if(pos[2]>.07)q[2]-=t('cara')==='monoculo'||t('cara')==='rubor'?-.012:.02}const h=OB('head',q,rot);h.scale.setScalar(VHK*k);return h};
  const tc=t('cabeza'),tf=t('cara'),tb=t('boca'),te=t('espalda'),tl=t('cola'),tm=t('mascota');
  if(tc==='brotin'){const h=HK([0,.235,-.01],[-.12,0,0]);const fm=matT(texFelt('#6cc24a'));
    add(h,sph(.13,32,20),fm,[0,0,0],[0,0,0],[1.15,.75,1.1],ol2);add(h,sph(.092,24,14),matT(texFelt('#b6e88a')),[0,-.012,.088],[0,0,0],[1,.62,.5],0);
    const eyes=[];for(const s of[-1,1]){eyes.push(shinyEye(h,[s*.047,.022,.136],.019));add(h,new T.CircleGeometry(.018,16),matT(texBlush(),{transparent:true,depthWrite:false}),[s*.078,-.004,.128],[0,s*.5,0],[1.3,1,1],0)}
    add(h,new T.TorusGeometry(.016,.004,6,16,Math.PI),M('#3a1a1a'),[0,-.008,.142],[0,0,Math.PI],[1,1,1],0);
    add(h,cyl(.008,.011,.07,8),M('#3f8a2e'),[0,.1,0]);for(const s of[-1,1])add(h,new T.SphereGeometry(.05,16,10),matT(texLeaf('#4fb33a')),[s*.042,.14,0],[0,0,s*.6],[1,.3,.55],ol2);
    add(h,box(.03,.03,.004),matT(texFelt('#e8d8a8')),[.08,.05,-.09],[0,-.8,.3],[1,1,1],0);
    let bl=2;ticks.push((tt,dt)=>{bl-=dt||.016;const c=bl<.12&&bl>0;for(const e of eyes)e.scale.y=c?.15:1.25;if(bl<0)bl=2+Math.random()*3})}
  if(tc==='seton'){const h=HK([0,.2,-.01],[-.1,0,.06]);add(h,new T.SphereGeometry(.28,40,20,0,Math.PI*2,0,Math.PI/2),matT(texCap()),[0,0,0],[0,0,0],[1,.62,1],ol2);
    add(h,new T.CircleGeometry(.278,48),matT(texGills(),{side:T.DoubleSide}),[0,-.002,0],[Math.PI/2,0,0],[1,1,1],0);
    add(h,new T.TorusGeometry(.2,.018,8,40),M('#f6ecd6'),[0,-.02,0],[Math.PI/2,0,0],[1,1,1],ol2);
    for(const[x,z,r]of[[0,0,.05],[.12,.08,.035],[-.1,-.1,.03]]){const y=Math.sqrt(Math.max(0,.0784-x*x-z*z))*.62;add(h,sph(r,14,10),M('#fff8ee'),[x,y,z],[0,0,0],[1,1,.35],ol2).lookAt(new T.Vector3(x*3,y*3+.2,z*3))}}
  if(tc==='pollito'){const h=HK([0,.27,-.02]);const p=grp(h);const fm=matT(texFelt('#ffd84a'));add(p,sph(.07,24,16),fm,[0,0,0],[0,0,0],[1,.85,1.1],ol2);add(p,sph(.052,20,14),fm,[0,.062,.04],[0,0,0],[1,1,1],ol2);
    add(p,cone(.016,.035,8),M('#f08a2a'),[0,.056,.096],[Math.PI/2,0,0],[1,.7,1],.004);for(const s of[-1,1]){add(p,new T.TorusGeometry(.012,.003,6,12,Math.PI),M('#3a2a1a'),[s*.022,.078,.088],[0,0,0],[1,1,1],0);
      add(p,sph(.032,12,10),matT(texFelt('#f2c43a')),[s*.066,0,0],[0,0,s*.5],[.4,.85,1],ol2);add(p,new T.CircleGeometry(.012,12),matT(texBlush(),{transparent:true,depthWrite:false}),[s*.04,.05,.09],[0,s*.4,0],[1,1,1],0);
      add(p,cone(.008,.03,4),M('#f08a2a'),[s*.025,-.055,.03],[.3,0,0],[1,1,.3],0)}
    for(let i=0;i<3;i++)add(p,cone(.008,.035,5),fm,[(i-1)*.012,.118,.03],[-.3,0,(i-1)*.4],[1,1,1],0);sleepZ(p,[.06,.12,0]);
    ticks.push(tt=>{p.rotation.z=Math.sin(tt*1.6)*.12;p.rotation.x=Math.sin(tt*.8)*.05})}
  if(tc==='conejo'){const fur=matT(texFur('#fbf6f0','#ffffff')),inn=matT(texFur('#ffb3c7','#ffd6e2'));
    for(const s of[-1,1]){const h=HK([s*.07,.215,-.02],[s>0?-.5:-.1,0,-s*.18]);const e=grp(h);add(e,sph(.045,18,14),fur,[0,.12,0],[0,0,0],[.6,2.6,.42],ol2);add(e,sph(.03,14,10),inn,[0,.11,.013],[0,0,0],[.55,2.4,.2],0);
      if(s>0)ticks.push(tt=>{e.rotation.x=-.2+Math.sin(tt*2.2)*.12})}
    const bw=HK([-.07,.22,.02],[0,0,.3]);const rm=M('#ff6f9a');for(const s of[-1,1])add(bw,sph(.025,12,8),rm,[s*.026,0,0],[0,0,s*.6],[1.3,.7,.5],.004);add(bw,sph(.012,8,6),rm,[0,0,.005]);
    for(const s of[-1,1])add(bw,box(.012,.04,.004),rm,[s*.012,-.025,0],[0,0,s*.4],[1,1,1],0)}
  if(tc==='corona'){const h=HK([0,.245,-.01]);const c=grp(h);const bm=matT(texBone());add(c,tor(.09,.014,Math.PI*2,8,40),bm,[0,0,0],[Math.PI/2,0,0],[1,1,1],ol2);
    for(let i=0;i<7;i++){const a=i/7*Math.PI*2;add(c,cone(.017,i%2?.06:.095,6),bm,[Math.cos(a)*.09,.035+(i%2?0:.015),Math.sin(a)*.09],[0,0,0],[1,1,1],.004);if(!(i%2)){add(c,sph(.012,10,8),B('#c07cff'),[Math.cos(a)*.09,.1,Math.sin(a)*.09]);glow(c,'#b070ff',.06,[Math.cos(a)*.09,.1,Math.sin(a)*.09],.7)}}
    const sk=grp(c,[0,.02,.1]);add(sk,sph(.022,14,10),bm,[0,0,0],[0,0,0],[1,1.05,.8],.004);for(const s of[-1,1])add(sk,sph(.006,6,6),B('#d090ff'),[s*.008,.003,.016]);
    const gl=glow(c,'#a66bff',.35,[0,.05,0],.45);ticks.push(tt=>{c.position.y=Math.sin(tt*1.8)*.012;c.rotation.y=tt*.5;gl.material.opacity=.3+Math.sin(tt*3)*.15})}
  if(tf==='estrella'){const h=HK([0,.075,.152]);const fr=M('#ffcf3a'),ln=new T.MeshBasicMaterial({color:'#ff8fc8',transparent:true,opacity:.45,side:T.DoubleSide});
    for(const s of[-1,1]){add(h,starGeo(.05,.022,.008),fr,[s*.058,0,0],[0,0,s*.2],[1,1,1],ol2);add(h,new T.ShapeGeometry(starShape(.038,.017)),ln,[s*.058,0,.008],[0,0,s*.2],[1,1,1],0);
      add(h,new T.CircleGeometry(.007,8),B('#ffffff',.9),[s*.058-.012,.012,.01],[0,0,0],[1,1,1],0);add(h,box(.006,.006,.12),fr,[s*.105,.01,-.06],[0,0,0],[1,1,1],0)}
    add(h,new T.TorusGeometry(.014,.004,6,12,Math.PI),fr,[0,.008,0],[0,0,0],[1,1,1],0)}
  if(tf==='antifaz'){const h=HK([0,.075,.0]);add(h,new T.SphereGeometry(.158,32,8,Math.PI/2-.95,1.9,Math.PI*.42,Math.PI*.14),matT(texVelvet('#3b1d52','#e2b84a')),[0,0,0],[0,0,0],[1.02,1,1.1],0);
    add(h,sph(.014,10,8),M('#c03a6a'),[0,.0,.172],[0,0,0],[1,1,.6],0);for(const s of[-1,1])add(h,sph(.006,6,6),M('#e2b84a'),[s*.03,-.02,.168]);
    const fth=matT(texFur('#e84a7f','#ffd166'));for(let i=0;i<4;i++)add(h,sph(.03,10,8),fth,[.15,.05+i*.028,.03-i*.02],[0,0,-.5-i*.22],[.38,1.8,.12],0)}
  if(tf==='rubor')for(const s of[-1,1]){const h=HK([s*.085,.035,.126],[0,s*.55,0]);add(h,new T.CircleGeometry(.03,20),matT(texBlush(),{transparent:true,depthWrite:false}),[0,0,0],[0,0,0],[1,.7,1],0)}
  if(tb==='hoja'){const h=HK([.035,-.005,.13],[0,.5,-.25]);add(h,new T.SphereGeometry(.05,16,10),matT(texLeaf('#5fae3e'),{side:T.DoubleSide}),[.075,0,0],[0,0,Math.PI/2],[.35,1.7,.12],ol2);add(h,cyl(.003,.003,.04,4),M('#3f8a2e'),[0,0,0],[0,0,Math.PI/2])}
  if(tb==='pez'){const h=HK([0,-.005,.15]);const f=grp(h,[.04,-.012,.02]);f.scale.setScalar(.6);const fm=matT(texFish());add(f,sph(.04,20,12),fm,[0,0,0],[0,0,0],[2,.8,.6],ol2);
    add(f,cone(.035,.05,4),M('#6f879a'),[.11,0,0],[0,0,-Math.PI/2],[1,1,.3],ol2);add(f,cone(.015,.03,4),M('#6f879a'),[0,.035,0],[0,0,.3],[1,1,.2],0);shinyEye(f,[-.055,.01,.02],.008,[1,1,.6]);
    ticks.push(tt=>{f.rotation.y=Math.sin(tt*6)*.12})}
  // Espalda y cola: van al hueso del pecho y de la cadera.
  if(te==='lobito'){const b=OB('upperChest',[0,-.03,-.15]);const c=matT(texFelt('#9aa3ad')),c2=matT(texFelt('#ece6dc'));add(b,sph(.09,24,16),c,[0,0,0],[0,0,0],[1,1.1,.8],ol2);add(b,sph(.06,18,12),c2,[0,-.02,-.05],[0,0,0],[1,1.1,.5],0);
    const hd=grp(b,[0,.13,-.02]);add(hd,sph(.075,24,16),c,[0,0,0],[0,0,0],[1.1,1,1],ol2);add(hd,sph(.036,16,10),c2,[0,-.02,-.065],[0,0,0],[1.2,.8,.8],0);add(hd,sph(.012,8,6),M('#1a1420'),[0,-.004,-.098]);
    add(hd,new T.TorusGeometry(.012,.002,4,10,Math.PI),M('#1a1420'),[0,-.028,-.098],[0,Math.PI,Math.PI],[1,1,1],0);
    for(const s of[-1,1]){add(hd,cone(.032,.065,8),c,[s*.045,.072,0],[0,0,-s*.25],[1,1,.7],ol2);add(hd,cone(.018,.04,6),M('#ffc2cf'),[s*.045,.068,-.012],[0,0,-s*.25],[1,1,.3],0);
      shinyEye(hd,[s*.03,.018,-.072],.011,[1,1.2,.6]).rotation.y=Math.PI;add(b,sph(.03,12,10),c,[s*.1,.07,.06],[0,0,s*.4],[.9,1.8,.9],ol2);
      const st=grp(b,[s*.075,.05,.03]);add(st,new T.TorusGeometry(.1,.008,6,20,Math.PI*.9),M('#6b4a33'),[0,0,.08],[0,Math.PI/2,0],[1,1.1,1],.003)}
    add(hd,new T.TorusGeometry(.06,.012,6,24),M('#c0392b'),[0,-.055,0],[Math.PI/2,0,0],[1,1,1],.004);add(hd,box(.03,.05,.006),M('#c0392b'),[.03,-.08,-.05],[0,0,.3],[1,1,1],0);
    ticks.push(tt=>{hd.rotation.z=Math.sin(tt*1.3)*.1})}
  if(te==='murci'){const b=OB('upperChest',[0,.02,-.13]);const mm=matT(texMembrane('#5b2d7a'),{side:T.DoubleSide});for(const s of[-1,1]){const w=grp(b,[s*.04,0,0]);
      const pts=[[0,0],[.2,.1],[.17,.02],[.14,-.03],[.1,.0],[.07,-.06],[.03,-.02]];const geo=wingGeo(pts.map(([x,y])=>[s*x,y]),.006);const uv=geo.attributes.uv,ps=geo.attributes.position;for(let k=0;k<uv.count;k++)uv.setXY(k,Math.abs(ps.getX(k))/.2,ps.getY(k)/.2+.5);
      add(w,geo,mm,[0,0,0],[0,0,0],[1,1,1],ol2);for(const[x,y]of[[.2,.1],[.14,-.03],[.07,-.06]]){const l=Math.hypot(x,y);add(w,cyl(.004,.006,l,5),M('#3a1a4a'),[s*x/2,y/2,.004],[0,0,-Math.atan2(s*x,y)],[1,1,1],0)}
      add(w,cone(.008,.02,5),M('#e8e0cc'),[s*.2,.11,0],[0,0,-s*.8],[1,1,1],0);ticks.push(tt=>{w.rotation.y=s*(.35+Math.sin(tt*9)*.35)})}}
  if(te==='globo'){const b=OB('hips',[-.16,0,-.06]);const st=grp(b);add(st,cyl(.0025,.0025,.85,4),M('#e8e0cc'),[0,.42,0],[0,0,0],[1,1,1],0);add(st,sph(.008,6,6),M('#e8e0cc'),[0,0,0]);
    const gb=grp(st,[0,.95,0]);add(gb,sph(.13,32,20),M('#6cc24a'),[0,0,0],[0,0,0],[1,1.08,1],ol2);add(gb,sph(.03,10,8),B('#ffffff',.55),[-.05,.06,.1],[0,0,0],[1,1.6,.4],0);
    for(const s of[-1,1]){shinyEye(gb,[s*.045,.02,.122],.017);add(gb,new T.CircleGeometry(.018,14),matT(texBlush(),{transparent:true,depthWrite:false}),[s*.075,-.005,.11],[0,s*.55,0],[1.3,1,1],0)}
    add(gb,new T.TorusGeometry(.016,.004,6,16,Math.PI),M('#3a1a1a'),[0,-.015,.128],[0,0,Math.PI],[1,1,1],0);
    add(gb,cyl(.006,.006,.05,4),M('#3f8a2e'),[0,.15,0]);for(const s of[-1,1])add(gb,new T.SphereGeometry(.04,14,8),matT(texLeaf('#4fb33a')),[s*.03,.18,0],[0,0,s*.6],[1,.3,.55],0);add(gb,cone(.02,.03,6),M('#5aa83a'),[0,-.14,0],[Math.PI,0,0]);
    st.rotation.set(-.25,0,.25);ticks.push(tt=>{st.rotation.x=-.25+Math.sin(tt*1.1)*.08;st.rotation.z=.25+Math.sin(tt*.8)*.06;gb.rotation.y=Math.sin(tt*.6)*.4})}
  if(te==='cuarzo'){const b=OB('upperChest',[0,.04,-.14]);const cm=new T.MeshToonMaterial({color:'#8fe6ff',gradientMap:gmap,transparent:true,opacity:.85,emissive:'#3aa8d8',emissiveIntensity:.35}),cm2=new T.MeshToonMaterial({color:'#d4f6ff',gradientMap:gmap,emissive:'#7fd8ff',emissiveIntensity:.5});
    for(const s of[-1,1]){const w=grp(b,[s*.05,0,0]);[[.16,.1,.42,.5],[.13,-.02,.32,.95],[.08,-.1,.22,1.35],[.2,.02,.2,.75],[.1,.05,.16,.2]].forEach(([x,y,l,a],i)=>add(w,new T.OctahedronGeometry(.05,0),i>2?cm2:cm,[s*x,y,-.02-i*.005],[0,0,-s*a],[.5,l/.1,.22],ol2));
      add(w,cyl(.012,.016,.04,6),M('#c9b27a'),[0,0,0],[0,0,Math.PI/2],[1,1,1],.004);ticks.push(tt=>{w.rotation.y=s*(.25+Math.sin(tt*1.4)*.12)})}
    glow(b,'#8fe6ff',.6,[0,0,-.05],.25);emitter(b,{n:6,color:'#bff3ff',size:.05,area:.3,h:.3,sp:.15,sway:.03,y0:-.1})}
  if(tl==='zorro3'){const b=OB('hips',[0,-.04,-.14]);const fm=matT(texFur('#e0782f','#fff3e6'));for(let i=-1;i<=1;i++){const tl0=grp(b,[i*.03,0,0],[-.5,0,i*.55]);
      add(tl0,sph(.07,24,18),fm,[0,.2,0],[0,0,0],[.95,3,.95],ol2);add(tl0,sph(.03,10,8),M('#c45f20'),[0,.03,0],[0,0,0],[1,1,1],0);
      ticks.push(tt=>{tl0.rotation.z=i*.55+Math.sin(tt*2+i*1.3)*.15;tl0.rotation.x=-.5+Math.sin(tt*1.5+i)*.08})}}
  if(tl==='dragon'){const b=OB('hips',[0,-.06,-.12]);let p=grp(b,[0,0,0],[-1.9,0,0]);const segs=[];const sc=matT(texScales('#2a8f86')),gd=M('#e2b84a');
    for(let i=0;i<7;i++){const r=.05*(1-i/8);add(p,cyl(r*.85,r,.1,14),sc,[0,.05,0],[0,0,0],[1,1,1],ol2);add(p,cone(.016,.04,4),gd,[0,.06,-r*.9],[-.6,0,0],[1,1,1],.003);
      if(i%2)for(const s of[-1,1])add(p,cone(.008,.03,4),gd,[s*r*.9,.05,0],[0,0,-s*1.2],[1,1,1],0);const n=grp(p,[0,.1,0],[.2,0,0]);segs.push(n);p=n}
    add(p,cone(.035,.08,4),gd,[0,.03,0],[0,0,0],[1,1,.4],ol2);add(p,sph(.012,8,6),B('#7ff7ff'),[0,.03,0]);glow(p,'#7ff7ff',.18,[0,.05,0],.5);
    ticks.push(tt=>segs.forEach((s,i)=>{s.rotation.z=Math.sin(tt*2-i*.6)*.18;s.rotation.x=.2+Math.sin(tt*1.3-i*.5)*.06}))}
  // Mascota: camina al lado, fuera del esqueleto.
  if(tm==='brotin'){const m=buildBrotin(false);m.scale.setScalar(.2);m.position.set(.55,0,.35);m.rotation.y=-.6;g.add(m)}
  if(tm==='fantasmin'){const f=grp(g,[-.62,.9,.2]);f.scale.setScalar(.8);const fm=new T.MeshToonMaterial({color:'#f4f1ff',gradientMap:gmap,transparent:true,opacity:.9});
    add(f,sph(.12,24,16),fm,[0,0,0],[0,0,0],[1,1.05,1],ol2);const hem=new T.CylinderGeometry(.118,.13,.16,24,3,true);const ps=hem.attributes.position;for(let k=0;k<ps.count;k++){if(ps.getY(k)<-.07){const a=Math.atan2(ps.getX(k),ps.getZ(k));ps.setY(k,ps.getY(k)+Math.sin(a*6)*.03)}}
    hem.computeVertexNormals();add(f,hem,new T.MeshToonMaterial({color:'#f4f1ff',gradientMap:gmap,transparent:true,opacity:.9,side:T.DoubleSide}),[0,-.08,0],[0,0,0],[1,1,1],0);
    for(const s of[-1,1]){shinyEye(f,[s*.042,.02,.11],.02);add(f,new T.CircleGeometry(.02,14),matT(texBlush(),{transparent:true,depthWrite:false}),[s*.07,-.015,.1],[0,s*.5,0],[1.2,1,1],0)}
    add(f,new T.TorusGeometry(.014,.004,6,12,Math.PI),M('#2a2140'),[0,-.025,.117],[0,0,Math.PI],[1,1,1],0);
    const ln=grp(f,[.13,-.05,.04]);add(ln,cyl(.002,.002,.06,4),M('#6b4a33'),[0,.04,0]);add(ln,cyl(.022,.026,.05,8),M('#ffb347',{emissive:'#ff8a1f',emissiveIntensity:.6}),[0,0,0],[0,0,0],[1,1,1],.004);add(ln,cyl(.026,.026,.008,8),M('#4a3a2a'),[0,.028,0]);glow(ln,'#ffb347',.16,[0,0,0],.7);
    glow(f,'#d8ccff',.6,[0,0,0],.3);ticks.push(tt=>{f.position.y=.9+Math.sin(tt*2)*.07;f.rotation.z=Math.sin(tt*1.3)*.15;f.rotation.y=Math.sin(tt*.7)*.4;ln.rotation.z=Math.sin(tt*2.4)*.2})}
  buildTrajes2(g,o,HK)}
let blinkT=2,ATKW=0;
// Agarre del arma respecto del hueso de la mano (VRM 0.0: la mano apunta por el brazo, el frente es -Z).
const GRIP={1:[0,0,-1.45],[-1]:[0,0,1.45]},GRIP_UP={1:[0,0,1.6],[-1]:[0,0,-1.6]};
// Hojas y hachas cuelgan hacia adelante; bastones, cetros y arcos se llevan hacia arriba.
const WPN_UP=new Set(['staff','scepter','bow','longbow','skull','eye','clock','mace'])
{const q=new URLSearchParams(location.search);if(q.has('grip'))GRIP[1]=q.get('grip').split(',').map(Number)}
function animVRM(t,dt){if(!VR||!VR.scene.parent)return;
  // Reposo vivo: respiración, peso que pasa de un pie al otro, rodillas sueltas y mirada que recorre.
  const br=Math.sin(t*2),sw=Math.sin(t*.9);
  VB.hips.rotation.set(0,Math.sin(t*.45)*.05,sw*.035);VB.spine.rotation.set(br*.012,Math.sin(t*.7)*.04,-sw*.03);
  VB.chest.rotation.set(br*.025,0,0);if(VB.upperChest)VB.upperChest.rotation.x=br*.015;
  VB.head.rotation.set(Math.sin(t*.9)*.04-br*.01,Math.sin(t*.5)*.14,Math.sin(t*1.1)*.03-sw*.02);
  VB.leftUpperLeg.rotation.set(-.05,0,.06+sw*.02);VB.rightUpperLeg.rotation.set(-.05,0,-.06+sw*.02);VB.leftLowerLeg.rotation.x=.1;VB.rightLowerLeg.rotation.x=.1;
  VB.leftUpperArm.rotation.set(Math.sin(t*2+.6)*.035,-.2,1.22-br*.03);VB.leftLowerArm.rotation.set(0,-.45,0);
  // Ataque con anticipación (se echa atrás), golpe rápido y recuperación suave.
  let w=0;if(atkT>=0){atkT+=dt*1.7;const p=Math.min(1,atkT),e=x=>1-Math.pow(1-x,3);
    w=p<.3?-e(p/.3):p<.42?-1+2.25*e((p-.3)/.12):1.25*(1-e((p-.42)/.58));if(atkT>=1)atkT=-1}
  ATKW=w;VB.rightUpperArm.rotation.set(-w*.35,.35+w*.85,-1.2+w*1.25);VB.rightLowerArm.rotation.set(0,.75-Math.max(0,-w)*.5,0);
  VB.spine.rotation.y+=w*.4;VB.hips.rotation.y+=w*.18;VB.chest.rotation.x+=w*.08;
  if(w>0){VB.leftUpperArm.rotation.z-=w*.25;VB.rightUpperLeg.rotation.x-=w*.12}
  if(parts.cape)parts.cape.rotation.x=-.04-Math.sin(t*2.4)*.05-Math.abs(w)*.12;
  blinkT-=dt;const bp=VR.blendShapeProxy;if(bp){const B2=THREE_VRM.VRMSchema.BlendShapePresetName;bp.setValue(B2.Blink,blinkT<.12&&blinkT>0?1:0);if(blinkT<0)blinkT=rnd(2,5)}
  VR.update(dt)}

/* ================= Estado y UI ================= */
const st={view:'clases',id:'guardian',mob:'brotin',o:{modelo:'epico',sexo:'h',traje:'none',skin:0,hs:0,hair:1,cloth:0,rar:0,ref:0,aura:'none',shop:'none',t_cabeza:'none',t_cara:'none',t_boca:'none',t_espalda:'none',t_cola:'none',t_mascota:'none'},spin:true,rotY:.5,zoom:1};
let atkT=-1,frameH=2.2;
// ?rot=3.14&zoom=2 deja la cámara fija (útil para capturas de diseño).
{const q=new URLSearchParams(location.search);if(q.has('rot')){st.spin=false;st.rotY=+q.get('rot')}if(q.has('zoom'))st.zoom=+q.get('zoom');if(q.has('clase')&&DES[q.get('clase')])st.id=q.get('clase')}

/* ================= Modelos épicos (hechos en Blender: elarion/blender/*.py) =================
   Personaje adulto con armadura que calza (pesos copiados del cuerpo) y armas modeladas con detalle.
   Piel, pelo y cara se pintan en toon; el metal es PBR con reflejos de un entorno, como los MMORPG 3D actuales. */
const EFILE={};
// Color de salida: el modo épico usa sRGB y tono fílmico (como los juegos 3D actuales); los demás modos quedan como estaban.
function setPBR(on){const enc=on?T.sRGBEncoding:T.LinearEncoding,tm=on?T.ACESFilmicToneMapping:T.NoToneMapping;if(R.outputEncoding===enc&&R.toneMapping===tm)return;
  R.outputEncoding=enc;R.toneMapping=tm;R.toneMappingExposure=on?1.05:1;scene.traverse(n=>{if(n.material)(Array.isArray(n.material)?n.material:[n.material]).forEach(m=>m.needsUpdate=true)})}
/* HERO_VER: súbelo al reconstruir cuerpo.glb o los conjuntos (cuerpo SD desde 2026-12-15) */
const HERO_VER=2;
/* Héroes de una pieza (modelados en Meshy, CC BY 4.0, montados con ia3d/monta_heroe.py): reemplazan cuerpo y conjunto, salvo con un traje completo. HEROE_VER: súbelo al rehacerlos. */
const HEROES={guardian:'guardian',arcanista:'arcanista',rastreador:'rastreador',clerigo:'clerigo',luchador:'dragon',dragon:'dragon'},HEROE_VER=3;
function heroeOf(id,o){const z=typeof DISFRAZ!=='undefined'&&DISFRAZ[o.traje],k=z?z.b:HEROES[id];return k&&(z||!SET_FULL.includes(o.traje))?'modelos/heroes/'+k+'.glb':null}
// tono de los héroes de una pieza: blancos sin quemar y colores algo apagados, como la pintura a mano de los RO
function heroeTono(m){m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n{float l=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(vec3(l),diffuseColor.rgb,.8);diffuseColor.rgb*=mix(1.,.40,smoothstep(.1,.62,l));}')}}
const heroeHL={value:.0042};// grosor del contorno (unidades del modelo)
let HEROE_OUT=null;
function heroeContorno(b){if(!HEROE_OUT){HEROE_OUT=new T.MeshBasicMaterial({color:0x1d1418,side:T.BackSide,skinning:true});HEROE_OUT.userData.done=1;HEROE_OUT.onBeforeCompile=s=>{s.uniforms.uHL=heroeHL;
    s.vertexShader='uniform float uHL;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position+normalize(normal)*uHL;')}}
  const m=new T.SkinnedMesh(b.geometry,HEROE_OUT);m.name='Contorno_heroe';m.frustumCulled=false;m.castShadow=false;m.userData.contorno=1;m.bind(b.skeleton,b.bindMatrix);m.position.copy(b.position);m.quaternion.copy(b.quaternion);m.scale.copy(b.scale);b.parent.add(m);return m}
function loadGLB(url){return EFILE[url]||(EFILE[url]=new Promise((res,rej)=>new T.GLTFLoader().load(/^modelos\/heroes\//.test(url)?url+'?v='+HEROE_VER:/^modelos\/(cuerpo|sets\/)/.test(url)?url+'?v='+HERO_VER:url,res,undefined,rej)).then(g=>typeof achicaGLB==='function'?achicaGLB(g):g).catch(e=>{delete EFILE[url];throw e}))}
let ENV=null;
function envMap(){if(ENV)return ENV;const es=new T.Scene();
  // cielo degradado y tres paneles de luz: dan el brillo y los reflejos al acero y al oro
  const g=new T.SphereGeometry(10,32,16),c=[],p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/10,k=(y+1)/2;c.push(.1+.5*k,.11+.5*k,.15+.55*k)}
  g.setAttribute('color',new T.Float32BufferAttribute(c,3));es.add(new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide})));
  for(const[x,y,z,s,col]of[[4,6,4,4,0xfff1dc],[-6,3,-3,3,0x9fc4ff],[0,-5,3,5,0x403830]]){const m=new T.Mesh(new T.PlaneGeometry(s,s),new T.MeshBasicMaterial({color:col,side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);es.add(m)}
  const pm=new T.PMREMGenerator(R);ENV=pm.fromScene(es,.02).texture;pm.dispose();return ENV}
// Rayado fino del metal (mapa de normales hecho en canvas): rompe el brillo "de plástico".
let BRUSH=null;
function brushTex(){if(BRUSH)return BRUSH;const cv=document.createElement('canvas');cv.width=cv.height=256;const g=cv.getContext('2d');g.fillStyle='rgb(128,128,255)';g.fillRect(0,0,256,256);
  for(let i=0;i<900;i++){const x=Math.random()*256,y=Math.random()*256,l=8+Math.random()*60,v=128+(Math.random()-.5)*36;g.strokeStyle=`rgba(${v},${128+(Math.random()-.5)*10},255,.5)`;g.lineWidth=Math.random()<.9?1:2;g.beginPath();g.moveTo(x,y);g.lineTo(x+l,y+(Math.random()-.5)*3);g.stroke()}
  BRUSH=new T.CanvasTexture(cv);BRUSH.wrapS=BRUSH.wrapT=T.RepeatWrapping;BRUSH.repeat.set(3,3);return BRUSH}
function toonOf(m,skinned,morph){const t=new T.MeshToonMaterial({map:m.map,color:m.color,gradientMap:gmap,transparent:m.transparent,opacity:m.opacity,alphaTest:m.alphaTest||(m.transparent?0:.5),side:m.side,depthWrite:m.depthWrite,skinning:skinned,morphTargets:morph});t.name=m.name;return t}
// Del T-pose del archivo a una pose de pie natural: brazos abajo, codos algo doblados.
function rotWorld(b,axis,ang){const pq=new T.Quaternion();b.parent.getWorldQuaternion(pq);const q=new T.Quaternion().setFromAxisAngle(axis,ang);b.quaternion.premultiply(pq.clone().invert().multiply(q).multiply(pq));b.updateMatrixWorld(true)}
// Un solo cuerpo para todas las clases; la ropa de cada clase (o el traje completo) es un archivo aparte con el mismo esqueleto.
// Un traje completo es una skin: reemplaza el conjunto de la clase entero, así nada del equipo asoma por debajo.
const EPIC={cuerpo:'modelos/cuerpo.glb',sets:'modelos/sets/'};
const EPIC_MODELS=new Proxy({},{get:(o,k)=>typeof k==='string'&&(CL[k]||ADV[k])?EPIC:undefined});
const SET_FULL=['soberano','forja','duelista','grimorio','kimono','pijama','servicio','academia','serafin','emperador','dragon_oro','demonio_oro','arcangel'];
// Cada rama tiene su propio conjunto hecho en Blender (ya no es un teñido del de su clase base).
const SET_OWN=['guardian','arcanista','rastreador','clerigo','luchador','paladin','berserker','runico','elemental','brujo','crono','franco','sombra','bestias','sumo','monje','oraculo','campeon','danzante','dragon'];
// Color de la ropa base del cuerpo (cuello, mangas y pantalón que quedan bajo cada conjunto).
const SET_COL={guardian:'#262a33',arcanista:'#22163d',rastreador:'#2a3a26',clerigo:'#d9d3c4',luchador:'#1c1a1f',soberano:'#121018',forja:'#2c2b2e',duelista:'#e9e6df',
  grimorio:'#18161d',kimono:'#16204a',pijama:'#5fa04a',servicio:'#141317',academia:'#1b2a52',serafin:'#e9e4d8',emperador:'#1a1820',dragon_oro:'#3a1a10',demonio_oro:'#140f16',arcangel:'#e9e4d8',
  paladin:'#d9d3c4',berserker:'#2a1d18',runico:'#1f3a44',elemental:'#2a1612',brujo:'#140d1c',crono:'#1f3550',franco:'#3a2818',sombra:'#1d1b22',bestias:'#3a3a28',
  sumo:'#e9e4d8',monje:'#6a1a1a',oraculo:'#1a1f4a',campeon:'#1c1a1f',danzante:'#1f4a48',dragon:'#16243a'};
// Armas de cada clase (modelos de Blender). mano: R, L, baculo (vertical en la derecha), arco (vertical en la izquierda), escudo (antebrazo izquierdo).
const EARMS={guardian:[['espada_guardian','R'],['escudo_redondo','escudo']],paladin:[['espada_guardian','R'],['escudo_torre','escudo']],berserker:[['hacha_berserker','R']],
  runico:[['espada_runica','R']],arcanista:[['baculo_arcanista','baculo']],elemental:[['baculo_arcanista','baculo']],brujo:[['baculo_brujo','baculo']],crono:[['baculo_arcanista','baculo']],
  oraculo:[['baculo_brujo','baculo']],clerigo:[['maza_clerigo','R'],['escudo_redondo','escudo']],sumo:[['cetro_sumo','baculo']],rastreador:[['arco_rastreador','arco']],
  franco:[['arco_rastreador','arco']],bestias:[['arco_rastreador','arco']],sombra:[['daga_sombra','R'],['daga_sombra','L']],monje:[],luchador:[],campeon:[],danzante:[],dragon:[]};
function earms(id){return EARMS[id]||(DES[id]&&DES[id].wpn==='fists'?[]:EARMS[BASE_OF(id)])||[]}
function setOf(id,o){return SET_FULL.includes(o.traje)?o.traje:SET_OWN.includes(id)?id:BASE_OF(id)}
const HELM_GLB=k=>k&&k!=='none'&&!YELMO_ORO[k]&&TRAJES.cabeza.items[k]&&TRAJES.cabeza.items[k].glb?'modelos/sets/acc_'+k+'.glb':null;
// Las ramas usan el conjunto de su clase base teñido con sus colores (tela, metal y capa).
function tintSet(meshes,id){const d=DES[id];for(const n of meshes){if(!n.userData.mat0)n.userData.mat0=n.material;n.material=n.userData.mat0}if(!ADV[id])return;
  for(const n of meshes){const arr=Array.isArray(n.material)?n.material:[n.material];
    n.material=arr.map(m=>{let c=null;if(/^metal_(acero|negro|hierro)/.test(m.name)&&d.metal)c=d.metal;else if(/^tela_capa/.test(m.name)&&d.cape)c=d.cape;else if(/^(tela_|cuero_verde)/.test(m.name)&&!/capa|oro|cordon|venda|negro/.test(m.name)&&d.cloth)c=d.cloth;
      if(!c)return m;const k=m.clone();k.onBeforeCompile=m.onBeforeCompile;k.customProgramCacheKey=m.customProgramCacheKey;k.color=new T.Color(c).convertSRGBToLinear();if(m.metalness>.5)k.color.multiplyScalar(1.1);k.userData.done=1;return k});
    if(n.material.length===1)n.material=n.material[0]}}
function prepMats(root,env){root.traverse(n=>{if(!n.isMesh)return;n.castShadow=true;n.frustumCulled=false;
  const arr=Array.isArray(n.material)?n.material:[n.material];
  const out=arr.map(m=>{if(m.userData.done)return m;let r;
    if(/SKIN|HAIR|FACE|EYE|CLOTH/.test(m.name)){r=toonOf(m,!!n.isSkinnedMesh,!!n.morphTargetInfluences);if(/CLOTH/.test(m.name))r.userData.cloth=1;if(/^HEROE/.test(m.name)){heroeTono(r);r.side=T.DoubleSide}}
    else{r=m;r.envMap=env;r.envMapIntensity=m.metalness>.5?1.4:.6;if(r.metalness>.5){r.normalMap=brushTex();r.normalScale=new T.Vector2(.35,.35)}
      if(r.emissive&&r.emissive.getHex()){r.userData.glow=1;r.emissiveIntensity=1.6}if(typeof detalleTraje==='function')detalleTraje(r);r.needsUpdate=true}
    r.userData.done=1;return r});
  n.material=Array.isArray(n.material)?out:out[0]})}
// Lo que se arma en código (accesorios, auras, efectos) usa colores pensados para salida lineal; en modo épico se pasan a sRGB para que no se vean lavados.
const LINC=new WeakMap(),LINT=new WeakMap();
function linearize(root){root.traverse(n=>{if(!n.material||n.isSkinnedMesh&&n.material.userData&&n.material.userData.done)return;const arr=Array.isArray(n.material)?n.material:[n.material];
  const out=arr.map(m=>{if(!m||m.userData.done||m.userData.lin||m===OUT)return m;let c=LINC.get(m);if(!c){c=m.clone();c.userData.lin=1;if(c.color)c.color.convertSRGBToLinear();if(c.emissive)c.emissive.convertSRGBToLinear();
    if(c.map){let tx=LINT.get(c.map);if(!tx){tx=c.map.clone();tx.encoding=T.sRGBEncoding;tx.needsUpdate=true;LINT.set(c.map,tx);LINT.set(tx,tx)}c.map=tx}LINC.set(m,c)}return c});
  n.material=Array.isArray(n.material)?out:out[0]})}let EBODY=null;
function epicBody(gl){if(EBODY&&EBODY.gl===gl)return EBODY;const sc=gl.scene,bones={};let body=null;
  sc.traverse(n=>{if(n.isBone)bones[n.name]=n;if(n.isSkinnedMesh&&/^Body/.test(n.name)&&!body)body=n});
  sc.traverse(n=>{if(n.isBone)n.userData.q0=n.quaternion.clone()});
  prepMats(sc,envMap());const heroe=!!body&&/heroe/.test(body.name);if(heroe)heroeContorno(body);return EBODY={gl,sc,bones,body,heroe,extra:[]}}
// Pasa las mallas del conjunto al esqueleto del cuerpo (mismos nombres de hueso, misma pose de reposo).
function dressSet(E,gl,esc){const out=[];if(!gl.userData.meshes){const ms=[];gl.scene.traverse(n=>{if(n.isSkinnedMesh)ms.push(n)});gl.userData.meshes=ms;prepMats(gl.scene,envMap())}
  for(const m of gl.userData.meshes)for(const b of m.skeleton.bones){if(!/^Tela_/.test(b.name)||E.bones[b.name]===b)continue;
    if(!b.userData.q0){b.userData.q0=b.quaternion.clone();b.userData.pn=b.parent&&b.parent.name}
    if(!/^Tela_/.test(b.userData.pn||'')){const pb=E.bones[b.userData.pn];if(pb){pb.add(b);E.extra.push(b)}}E.bones[b.name]=b}
  for(const m of gl.userData.meshes){const bs=m.skeleton.bones.map(b=>E.bones[b.name]||b);m.bind(new T.Skeleton(bs,esc?m.skeleton.boneInverses.map(q=>new T.Matrix4().makeScale(esc,esc,esc).setPosition(0,-.035,-.04).multiply(q)):m.skeleton.boneInverses),m.bindMatrix);
    m.position.set(0,0,0);m.quaternion.identity();m.scale.set(1,1,1);(E.body?E.body.parent:E.sc).add(m);out.push(m)}return out}
// Ancla sobre un hueso con los ejes del personaje (los huesos de Blender vienen girados): así los accesorios se escriben igual que en VRM.
function anchor(E,bn){const b=E.bones[bn];if(!b)return null;const a=new T.Object3D();b.add(a);E.extra.push(a);
  const qb=b.getWorldQuaternion(new T.Quaternion()),qs=E.sc.getWorldQuaternion(new T.Quaternion());a.quaternion.copy(qb.invert().multiply(qs));
  const s=b.getWorldScale(new T.Vector3()),s0=E.sc.getWorldScale(new T.Vector3());a.scale.setScalar(s0.x/s.x);return a}
// héroes de una pieza: armas a la medida de su cuerpo, y el escudo con los colores de su clase
const HARM={escudo:.7,baculo:.84,arco:.84,R:.9,L:.9},HESC={guardian:'#5c4128',clerigo:'#5c4128'};// el novato lleva escudo de madera y herrajes de hierro
function armaNovata(w){w.traverse(n=>{if(!n.isMesh)return;const f=m=>{if(!(m.metalness>.5)||m.color.r<m.color.b*1.35)return m;const k=m.clone();k.onBeforeCompile=m.onBeforeCompile;k.customProgramCacheKey=m.customProgramCacheKey;k.userData.done=1;k.color=new T.Color('#8b8782').convertSRGBToLinear();k.roughness=.55;return k};n.material=Array.isArray(n.material)?n.material.map(f):f(n.material)})}
function attachWeapon(E,ws,kind,P,id){const env=envMap(),w=ws.scene.clone();w.traverse(n=>{if(n.isMesh){n.castShadow=true;(Array.isArray(n.material)?n.material:[n.material]).forEach(m=>{if(!m.userData.done){m.envMap=env;m.envMapIntensity=1.5;if(m.emissive&&m.emissive.getHex())m.emissiveIntensity=2;if(typeof detalleTraje==='function')detalleTraje(m);m.needsUpdate=true;m.userData.done=1}})}});
  if((kind==='R'||kind==='L')&&typeof centroMango==='function')w.userData.mango=centroMango(w);
  const side=kind==='L'||kind==='arco'||kind==='escudo'?'L':'R',bn=kind==='escudo'?'J_Bip_L_LowerArm':'J_Bip_'+side+'_Hand',hb=E.bones[bn];if(!hb)return;
  const hp=hb.getWorldPosition(new T.Vector3()),mid=E.bones['J_Bip_'+side+'_Middle1'],mp=mid?mid.getWorldPosition(new T.Vector3()):hp.clone();
  const sx=side==='L'?-1:1;let p=hp.clone().lerp(mp,.75),dir,up=null;
  // el personaje mira a -Z dentro del archivo; su izquierda es -X
  if(kind==='R'||kind==='L')dir=new T.Vector3(sx*.12,-.5,-1);
  else if(kind==='baculo'){dir=new T.Vector3(sx*.05,1,-.12);p.y-=.02}
  else if(kind==='arco'){dir=new T.Vector3(0,1,0);up=new T.Vector3(0,0,1)}
  else{const ea=E.bones.J_Bip_L_LowerArm.getWorldPosition(new T.Vector3());p=ea.lerp(hp,.5).add(new T.Vector3(-.075,0,-.02));dir=new T.Vector3(0,1,0);up=new T.Vector3(-1,0,-.35).normalize()}
  dir.normalize();const wq=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir);
  // gira sobre su eje para que el frente (escudo) o la cuerda (arco) quede donde corresponde
  if(up){const f=new T.Vector3(0,0,-1).applyQuaternion(wq);const tw=new T.Quaternion().setFromUnitVectors(f.projectOnPlane(dir).normalize(),up.clone().projectOnPlane(dir).normalize());wq.premultiply(tw)}
  const sq=E.sc.getWorldQuaternion(new T.Quaternion());wq.premultiply(sq);
  const hq=hb.getWorldQuaternion(new T.Quaternion());w.quaternion.copy(hq.invert().multiply(wq));
  w.position.copy(hb.worldToLocal(p));w.scale.setScalar(E.sc.getWorldScale(new T.Vector3()).x/hb.getWorldScale(new T.Vector3()).x*(E.heroe&&HARM[kind]||1));
  if(E.heroe&&kind==='escudo'&&HESC[id]&&!w.userData.oc&&w.userData.et==null)w.traverse(n=>{if(!n.isMesh)return;const f=m=>{if(m.metalness>.5||m.color.b<m.color.r*1.4)return m;const k=m.clone();k.onBeforeCompile=m.onBeforeCompile;k.customProgramCacheKey=m.customProgramCacheKey;k.userData.done=1;k.color=new T.Color(HESC[id]).convertSRGBToLinear();return k};n.material=Array.isArray(n.material)?n.material.map(f):f(n.material)});const propia=w.userData.oc||w.userData.et!=null;if(E.heroe&&CL[id]&&!propia)armaNovata(w);if(E.heroe&&!propia&&typeof pintaArma==='function')pintaArma(w);{const k=w.userData.mango;if(k)w.position.sub(new T.Vector3(0,k,0).applyQuaternion(w.quaternion).multiply(w.scale))}hb.add(w);E.extra.push(w);if(kind==='arco'||kind==='baculo'){w.userData.kind=kind;w.userData.q0=w.quaternion.clone();P.arma=w}
  if(kind==='R'||kind==='baculo')P.weapon=P.weapon||w}
function buildEpic(id,o,gl,setGl,wgl,helmGl){const E=epicBody(gl),g=new T.Group(),P={epic:true},sc=E.sc,rama=E.heroe&&typeof PIEZAS!=='undefined'&&PIEZAS[id],d=rama?Object.assign({},DES[id],{orbit:0,clock:0,runes:0,halo:0,pet:0}):DES[id]||{};if(E.heroe&&typeof ponPiel==='function')ponPiel(E,typeof pielDe==='function'?pielDe(id,o):id);
  for(const x of E.extra)x.parent&&x.parent.remove(x);E.extra=[];if(!E.heroe)for(const k in E.bones)if(k.startsWith('Tela_'))delete E.bones[k];
  sc.rotation.set(0,0,0);sc.position.set(0,0,0);sc.scale.set(1,1,1);if(sc.parent)sc.parent.remove(sc);
  for(const b of Object.values(E.bones))b.quaternion.copy(b.userData.q0);sc.updateMatrixWorld(true);
  // 2026-12-15: proporciones SD como RO New World (el usuario lo eligió): cabeza grande, piernas y brazos más cortos.
  // Se escalan los huesos (el conjunto y las armas van en el mismo esqueleto) y se baja la raíz para que los pies sigan en el suelo.
  {const fb=E.bones.J_Bip_L_Foot||E.bones.J_Bip_L_LowerLeg,y0=fb?fb.getWorldPosition(new T.Vector3()).y:0;
    for(const[k,v]of Object.entries(SD_K)){const b=E.bones[k];if(b)b.scale.setScalar(v)}sc.updateMatrixWorld(true);
    E.sdY=fb?y0-fb.getWorldPosition(new T.Vector3()).y:0}
  const sid=setOf(id,o);
  // tela base del cuerpo con el color del conjunto
  E.sc.traverse(n=>{if(!n.isMesh||!/^Body/.test(n.name))return;(Array.isArray(n.material)?n.material:[n.material]).forEach(m=>{if(m.userData.cloth){if(!m.userData.map0)m.userData.map0=m.map||1;m.map=null;m.color=new T.Color(SET_COL[sid]||'#222').convertSRGBToLinear();m.needsUpdate=true}})});
  const ms=setGl?dressSet(E,setGl):[];for(const m of ms){m.userData.set=1;E.extra.push(m);m.visible=!(o.t_cabeza&&o.t_cabeza!=='none'&&/^(Sombrero|Capucha|Casco|Ala|Cuerno|Mitra|Corona|Diadema|Cinta)/.test(m.name))}
  tintSet(ms,SET_FULL.includes(sid)||sid===id?'':id);
  if(helmGl)for(const m of dressSet(E,helmGl,E.heroe?.82:0)){m.userData.set=1;E.extra.push(m)}
  sc.updateMatrixWorld(true);
  (typeof armasOcultas==='function'&&armasOcultas(id,o)||typeof armasEtapa==='function'&&armasEtapa(id,o)||wgl||[]).forEach(([ws,kind])=>ws&&attachWeapon(E,ws,kind,P,id));
  P.ua={L:E.bones.J_Bip_L_UpperArm,R:E.bones.J_Bip_R_UpperArm};P.la={L:E.bones.J_Bip_L_LowerArm,R:E.bones.J_Bip_R_LowerArm};
  P.chest=E.bones.J_Bip_C_Chest;P.spine=E.bones.J_Bip_C_Spine;P.neck=E.bones.J_Bip_C_Neck;P.head=E.bones.J_Bip_C_Head;P.hips=E.bones.J_Bip_C_Hips;P.ul={L:E.bones.J_Bip_L_UpperLeg,R:E.bones.J_Bip_R_UpperLeg};
  P.body=E.body;P.sc=sc;P.E=E;P.g=g;P.style=styleOf(id);P.lift=AURA_LIFT[o.aura]||0;{const k=(JOBS[id]||{sk:[]}).sk.find(s=>s.e&&s.e!=='neutro');P.wcol=k&&ELEM_C[k.e]||'#cfe4ff'}clothInit(P);P.face=null;sc.traverse(n=>{if(n.isMesh&&n.morphTargetDictionary&&/Face/i.test(n.name))P.face=n});
  sc.rotation.y=Math.PI;g.add(sc);g.scale.setScalar(HERO_S*(!E.heroe?1:CL[id]?.95:ADV[id]&&ADV[id].hidden?1.05:1));/* el porte también crece con la clase */g.userData.keep=1;g.updateMatrixWorld(true);
  // accesorios de la tienda y de los trajes: mismas anclas que en VRM
  VB={head:anchor(E,'J_Bip_C_Head'),neck:anchor(E,'J_Bip_C_Neck'),upperChest:anchor(E,'J_Bip_C_UpperChest'),chest:anchor(E,'J_Bip_C_Chest'),hips:anchor(E,'J_Bip_C_Hips'),
    leftLowerArm:anchor(E,'J_Bip_L_LowerArm'),rightLowerArm:anchor(E,'J_Bip_R_LowerArm'),leftUpperArm:anchor(E,'J_Bip_L_UpperArm'),rightUpperArm:anchor(E,'J_Bip_R_UpperArm'),
    leftHand:anchor(E,'J_Bip_L_Hand'),rightHand:anchor(E,'J_Bip_R_Hand')};VB.__epic=1;VB.__heroe=E.heroe;
  {let top=-1e9;const hy=E.bones.J_Bip_C_Head.getWorldPosition(new T.Vector3()).y;sc.traverse(n=>{if(n.isMesh&&(E.heroe?n===E.body:/Hair/i.test(n.name))){const bb=new T.Box3().setFromObject(n);top=Math.max(top,bb.max.y)}});
    VHK=top>hy?Math.max(.7,Math.min(1.4,(top-hy)/HERO_S/.36)):1}
  // efectos de la rama (orbes, runas, reloj, humo) como en los otros modos
  const fx=grp(g);fx.scale.setScalar(1/1.15*.85*SD_H);
  if(d.orbit)d.orbit.forEach((c,i)=>{const sp=add(fx,sph(.05,12,10),B(c),[0,0,0],[0,0,0],[1,1,1],0);const gw=glow(fx,c,.4);ticks.push(t=>{const a=t*1.3+i*2.09;const x=Math.cos(a)*.65,z=Math.sin(a)*.65,y=1.15+Math.sin(t*2+i)*.12;sp.position.set(x,y,z);gw.position.set(x,y,z)})});
  if(d.clock)for(let i=0;i<2;i++){const r=add(fx,tor(.62+i*.14,.01,Math.PI*2,6,64),B(d.clock,.85),[0,1.05,0],[0,0,0],[1,1,1],0);
    for(let q=0;q<12;q++){const a=q/12*Math.PI*2;add(r,box(.018,.07,.01),B(d.clock),[Math.cos(a)*(.62+i*.14),Math.sin(a)*(.62+i*.14),0],[0,0,a],[1,1,1],0)}ticks.push(t=>{r.rotation.x=Math.PI/2+Math.sin(t*.5+i)*.5;r.rotation.y=t*(i?-.6:.4)})}
  if(d.runes)for(let i=0;i<5;i++){const p=new T.Mesh(new T.PlaneGeometry(.2,.2),new T.MeshBasicMaterial({map:RUNE,color:d.runes,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));fx.add(p);
    ticks.push(t=>{const a=t*.8+i*1.256;p.position.set(Math.cos(a)*.6,1.1+Math.sin(t*1.5+i)*.18,Math.sin(a)*.6);p.rotation.y=-a;p.rotation.z=t})}
  if(d.smoke)emitter(fx,{n:16,color:d.smoke,size:.25,area:.4,h:1.9,sp:.4,sway:.08});
  if(d.halo&&o.t_cabeza==='none'){const h=OB('head',[0,.36*VHK,-.03]);add(h,tor(.11,.01),B(d.halo),[0,0,0],[Math.PI/2-.2,0,0],[1,1,1],0);glow(h,d.halo,.45,[0,0,0],.5);ticks.push(t=>{h.position.y=Math.sin(t*2)*.012})}
  if(d.pet){const w=buildWolf({c:d.pet,eye:'#ffffff',ghost:true,s:.5});w.position.set(.9,0,.35);w.rotation.y=-.5;fx.add(w);glow(w,d.pet,1.5,[0,.5,0],.35)}
  if(typeof vistArma==='function')vistArma(E,P,g,o,id);
  if(o.aura!=='none'&&!/^c_/.test(o.aura)&&!(typeof AURA_HAZ!=='undefined'&&AURA_HAZ[o.aura])){const a=grp(g);a.scale.setScalar(1/1.15*.85*SD_H);buildAura(a,o.aura)}
  if(typeof vistePiezas==='function')vistePiezas(g,P,id,o);if(E.heroe&&typeof visteDisfraz==='function')visteDisfraz(P,g,id,o);if(typeof visteEquipo==='function'){try{visteEquipo(g,P,id,o)}catch(e){console.error('equipo',e)}}buildTrajes(g,o);linearize(g);window.EDBG={E,VB,VHK,g};
  return{g,P}}
// Reposo vivo: respiración, peso de un pie al otro, cabeza que mira; el ataque usa el brazo del arma.
// ================= Animación épica: poses en el marco del personaje (+x izquierda, +y arriba, +z frente) =================
// Cada pose guarda giros [x,y,z] por hueso. Los hijos giran en el marco ya girado de sus padres, así un codo dobla igual con el brazo arriba o abajo.
// Escala SD por hueso (cabeza 1,5×, piernas y brazos más cortos, torso algo más bajo).
const SD_K={},SD_H=.68,HERO_S=1.75;/* HERO_S: tamaño en el mundo; con 1.15 el cuerpo SD se veía enano *//* SD_H: alto del cuerpo SD respecto al adulto (para efectos y auras) *//* 2026-12-15: el cuerpo y los conjuntos ya vienen SD desde build_sets.py, no se escalan huesos aquí */
const BK={h:'J_Bip_C_Hips',s:'J_Bip_C_Spine',c:'J_Bip_C_Chest',u:'J_Bip_C_UpperChest',n:'J_Bip_C_Neck',hd:'J_Bip_C_Head',
  shL:'J_Bip_L_Shoulder',shR:'J_Bip_R_Shoulder',uaL:'J_Bip_L_UpperArm',uaR:'J_Bip_R_UpperArm',laL:'J_Bip_L_LowerArm',laR:'J_Bip_R_LowerArm',hL:'J_Bip_L_Hand',hR:'J_Bip_R_Hand',
  ulL:'J_Bip_L_UpperLeg',ulR:'J_Bip_R_UpperLeg',llL:'J_Bip_L_LowerLeg',llR:'J_Bip_R_LowerLeg',fL:'J_Bip_L_Foot',fR:'J_Bip_R_Foot'};
const BORD=Object.keys(BK);
const BPAR={s:'h',c:'s',u:'c',n:'u',hd:'n',shL:'u',shR:'u',uaL:'shL',uaR:'shR',laL:'uaL',laR:'uaR',hL:'laL',hR:'laR',ulL:'h',ulR:'h',llL:'ulL',llR:'ulR',fL:'llL',fR:'llR'};
const _e3=new T.Euler(),_pq=new T.Quaternion(),_C=new T.Quaternion();
function applyPose(P,pose){const E=P.E;P.g.getWorldQuaternion(_C);const acc={};
  for(const k of BORD){const b=E.bones[BK[k]];if(!b)continue;b.quaternion.copy(b.userData.q0);const A=acc[BPAR[k]]||null,v=pose[k];
    if(v&&(v[0]||v[1]||v[2])){const qc=new T.Quaternion().setFromEuler(_e3.set(v[0],v[1],v[2],'YXZ'));
      const F=A?_C.clone().multiply(A):_C.clone(),Mw=F.clone().multiply(qc).multiply(F.invert());
      b.parent.getWorldQuaternion(_pq);b.quaternion.premultiply(_pq.clone().invert().multiply(Mw).multiply(_pq));acc[k]=A?A.clone().multiply(qc):qc}
    else acc[k]=A}
  const r=pose.root||[0,0,0],L=P.lift?P.lift+Math.sin(performance.now()/650)*.035:0;P.sc.position.set(r[0],r[1]+L+(E.sdY||0),r[2])}
// El bastón siempre con el orbe hacia arriba (se inclina al frente al lanzar) y el arco de pie al apuntar, siga como siga la mano.
const _a1=new T.Vector3(),_a2=new T.Vector3(),_a3=new T.Vector3(),_am=new T.Matrix4(),_aq=new T.Quaternion(),_ah=new T.Quaternion(),_ag=new T.Quaternion();
function armaPose(P){P.g.getWorldQuaternion(_C);const w=P.arma,k=w.userData.kind,s=k==='arco'?'L':'R',E=P.E,h=w.parent;if(!h)return;const gi=_ag.copy(_C).invert();
  const f=h.getWorldPosition(_a1).sub(E.bones['J_Bip_'+s+'_LowerArm'].getWorldPosition(_a2)).applyQuaternion(gi).normalize();let m=1;
  if(k==='arco'){m=T.MathUtils.smoothstep(Math.hypot(f.x,f.z)*(1-Math.max(0,-f.y)),.35,.8);if(m<=0){w.quaternion.copy(w.userData.q0);return}
    _a3.copy(f);_a2.set(.12,1,0).addScaledVector(_a3,-_a2.dot(_a3)).normalize()}
  else{const ad=Math.max(0,f.z);_a2.set(f.x*.25-.1,1,.1+ad*ad*.75).normalize();_a3.set(0,0,1).addScaledVector(_a2,-_a2.z).normalize()}
  _am.makeBasis(f.crossVectors(_a2,_a3),_a2,_a3);_aq.setFromRotationMatrix(_am).premultiply(_C);h.getWorldQuaternion(_ah);_aq.premultiply(_ah.invert());
  w.quaternion.copy(w.userData.q0).slerp(_aq,m)}
const Z3=[0,0,0];
function mixPose(a,b,k){const o={};for(const key of new Set([...Object.keys(a),...Object.keys(b)])){const x=a[key]||Z3,y=b[key]||Z3;o[key]=[x[0]+(y[0]-x[0])*k,x[1]+(y[1]-x[1])*k,x[2]+(y[2]-x[2])*k]}return o}
function addPose(a,b){const o=Object.assign({},a);for(const k in b){const x=o[k]||Z3,y=b[k];o[k]=[x[0]+y[0],x[1]+y[1],x[2]+y[2]]}return o}
const EZ={o:x=>1-Math.pow(1-x,3),i:x=>x*x*x,io:x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,b:x=>{const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)},l:x=>x};

// Postura de cada estilo de pelea (según el arma). Brazo al frente = x negativo; abrir brazo izq = z+, der = z-; tronco hacia adelante = x+; girar a la izquierda = y+.
function styleOf(id){const a=earms(id),k=a.map(x=>x[1]);if(!a.length)return'punos';if(k.includes('arco'))return'arco';if(k.includes('baculo'))return'baculo';
  if(k.includes('escudo'))return'escudo';if(k.includes('L'))return'dagas';return/hacha/.test(a[0][0])?'pesada':'espada'}
const STANCE={
  espada:{h:[0,.25,0],s:[.04,-.12,0],c:[.03,-.08,0],hd:[-.03,-.05,0],uaR:[-.45,.2,-.15],laR:[-.75,0,0],hR:[.2,0,0],uaL:[-.15,0,.12],laL:[-.45,0,0],ulL:[-.3,0,.06],llL:[.35,0,0],ulR:[.18,0,-.08],llR:[.25,0,0],fL:[-.05,0,0],root:[0,-.025,0]},
  escudo:{h:[0,.3,0],s:[.06,-.15,0],c:[.03,-.1,0],hd:[-.04,-.1,0],uaL:[-.85,-.35,-.1],laL:[-1.25,0,0],uaR:[-.3,.15,-.18],laR:[-.6,0,0],hR:[.25,0,0],ulL:[-.32,0,.07],llL:[.4,0,0],ulR:[.2,0,-.08],llR:[.3,0,0],root:[0,-.03,0]},
  pesada:{h:[0,.15,0],s:[.02,-.1,0],u:[0,-.1,0],uaR:[-.9,.1,-.55],laR:[-1.6,.3,0],uaL:[-.25,0,.2],laL:[-.4,0,0],ulL:[-.25,0,.15],llL:[.3,0,0],ulR:[.1,0,-.15],llR:[.15,0,0],root:[0,-.03,0]},
  baculo:{s:[-.02,.05,0],c:[-.02,0,0],uaR:[-.2,0,-.12],laR:[-.55,0,0],uaL:[-.35,.3,.05],laL:[-1.35,.2,0],hL:[0,0,.3],ulL:[-.08,0,.04],ulR:[.06,0,-.04],llL:[.08,0,0]},
  arco:{h:[0,.35,0],s:[0,-.2,0],uaL:[-.3,0,.2],laL:[-.25,0,0],uaR:[-.1,0,-.1],laR:[-.6,0,0],ulL:[-.15,0,.1],ulR:[.1,0,-.1],llL:[.15,0,0],llR:[.1,0,0]},
  dagas:{s:[.22,0,0],c:[.08,0,0],hd:[-.2,0,0],uaL:[-.55,-.2,.2],laL:[-1,0,0],uaR:[-.5,.2,-.25],laR:[-.95,0,0],ulL:[-.5,0,.12],llL:[.8,0,0],ulR:[-.2,0,-.15],llR:[.65,0,0],fL:[-.25,0,0],fR:[-.35,0,0],root:[0,-.09,-.02]},
  punos:{h:[0,.35,0],s:[.06,-.3,0],c:[.04,-.05,0],hd:[.02,-.1,0],uaL:[-.75,-.2,.45],laL:[-2.1,0,0],hL:[.2,0,0],uaR:[-.55,.25,-.5],laR:[-2.2,0,0],hR:[.2,0,0],ulL:[-.35,0,.1],llL:[.45,0,0],ulR:[.2,0,-.12],llR:[.35,0,0],fL:[-.08,0,0],root:[0,-.04,0]}};
// Combos de ataque: cada golpe es una lista de [duración, pose, curva, efecto].
const COMBO={
  espada:[[[.16,{uaR:[-1.9,.1,-.6],laR:[-1,0,0],s:[-.05,.4,0],c:[0,.15,0]},'o'],[.1,{uaR:[-.55,-.4,.35],laR:[-.15,0,0],s:[.15,-.45,0],c:[.05,-.2,0],root:[0,-.05,.12]},'i','slashD']],
          [[.14,{uaR:[-1.3,.6,-1.3],laR:[-.4,0,0],s:[0,.55,0]},'o'],[.11,{uaR:[-1.3,-.9,.4],laR:[-.1,0,0],s:[.05,-.7,0],root:[0,-.04,.1]},'i','slashH']],
          [[.2,{uaR:[-2.8,0,-.2],laR:[-.5,0,0],s:[-.15,0,0],root:[0,.04,0]},'o'],[.12,{uaR:[-.9,0,-.1],laR:[-.2,0,0],s:[.35,0,0],c:[.15,0,0],ulL:[-.6,0,.06],llL:[.7,0,0],root:[0,-.12,.18]},'i','slashV']]],
  escudo:[[[.14,{uaR:[-1.7,.2,-.5],laR:[-.9,0,0],s:[0,.35,0]},'o'],[.1,{uaR:[-.5,-.4,.3],laR:[-.1,0,0],s:[.12,-.4,0],root:[0,-.04,.1]},'i','slashD']],
          [[.14,{uaL:[-1.2,-.6,-.2],laL:[-.8,0,0],s:[0,.4,0]},'o'],[.1,{uaL:[-1.5,-.2,.1],laL:[-.3,0,0],s:[.1,-.3,0],root:[0,-.03,.18]},'i','bash']],
          [[.18,{uaR:[-2.7,0,-.2],laR:[-.5,0,0],s:[-.12,0,0]},'o'],[.12,{uaR:[-.9,0,-.1],laR:[-.2,0,0],s:[.3,0,0],root:[0,-.1,.15]},'i','slashV']]],
  pesada:[[[.26,{uaR:[-3,.2,-.3],laR:[-1.2,0,0],uaL:[-2.6,-.3,.1],laL:[-1.2,0,0],s:[-.25,.3,0],root:[0,.03,0]},'o'],[.13,{uaR:[-.6,0,.1],laR:[-.1,0,0],uaL:[-.7,0,0],laL:[-.4,0,0],s:[.45,-.2,0],c:[.15,0,0],ulL:[-.7,0,.1],llL:[.9,0,0],root:[0,-.16,.2]},'i','slam']],
          [[.2,{uaR:[-1.2,1,-1.4],laR:[-.3,0,0],h:[0,.6,0],s:[0,.6,0]},'o'],[.22,{uaR:[-1.3,-1.1,.5],laR:[-.1,0,0],h:[0,-1.1,0],s:[.1,-.8,0],root:[0,-.05,.1]},'i','spin']]],
  baculo:[[[.2,{uaR:[-1.4,0,-.1],laR:[-.6,0,0],uaL:[-1.4,0,.1],laL:[-.4,0,0],s:[-.1,0,0]},'o'],[.12,{uaR:[-.9,0,-.05],laR:[-.2,0,0],uaL:[-1.5,0,.05],laL:[-.1,0,0],s:[.15,0,0],root:[0,0,.06]},'i','orb']],
          [[.18,{uaR:[-2.6,0,-.3],laR:[-.3,0,0],uaL:[-.4,0,.5],s:[-.15,.2,0]},'o'],[.14,{uaR:[-.7,0,-.1],laR:[-.2,0,0],s:[.2,-.1,0],root:[0,-.05,.05]},'i','zap']]],
  arco:[[[.22,{uaL:[-1.45,-.25,.1],laL:[-.05,0,0],uaR:[-1.5,.6,-.3],laR:[-2.4,0,0],hd:[0,.35,0],s:[0,-.6,0],h:[0,.6,0]},'io'],[.06,{uaL:[-1.45,-.25,.1],laL:[-.05,0,0],uaR:[-1.2,1.1,-.6],laR:[-1.6,0,0],hd:[0,.35,0],s:[0,-.65,0],h:[0,.6,0]},'i','arrow']]],
  dagas:[[[.09,{uaR:[-1.2,.5,-.9],laR:[-1.2,0,0],s:[.25,.35,0]},'o'],[.07,{uaR:[-1.1,-.7,.2],laR:[-.2,0,0],s:[.3,-.4,0],root:[0,-.1,.1]},'i','slashH']],
         [[.08,{uaL:[-1.2,-.5,.9],laL:[-1.2,0,0],s:[.25,-.35,0]},'o'],[.07,{uaL:[-1.1,.7,-.2],laL:[-.2,0,0],s:[.3,.4,0],root:[0,-.1,.12]},'i','slashH2']],
         [[.12,{uaR:[-.4,.3,-.5],laR:[-1.9,0,0],uaL:[-.4,-.3,.5],laL:[-1.9,0,0],s:[.1,0,0]},'o'],[.08,{uaR:[-1.5,0,0],laR:[-.1,0,0],uaL:[-1.5,0,0],laL:[-.1,0,0],s:[.4,0,0],root:[0,-.12,.25]},'i','stab']]],
  punos:[[[.07,{uaL:[-.7,-.2,.3],laL:[-2.2,0,0]},'o'],[.07,{uaL:[-1.55,.15,-.05],laL:[-.1,0,0],s:[.1,.35,0],h:[0,.15,0],root:[0,-.04,.08]},'i','punch']],
         [[.08,{uaR:[-.5,.2,-.4],laR:[-2.3,0,0],s:[0,-.5,0]},'o'],[.08,{uaR:[-1.6,-.2,.1],laR:[-.1,0,0],s:[.15,.5,0],h:[0,-.2,0],root:[0,-.05,.12]},'i','punchR']],
         [[.12,{ulR:[-.4,0,-.2],llR:[1.2,0,0],s:[-.1,0,0],h:[0,.6,0]},'o'],[.12,{ulR:[-1.5,0,-.4],llR:[.05,0,0],s:[-.25,-.4,0],h:[0,.9,0],uaL:[-.4,0,.8],uaR:[-.4,0,-.8],root:[0,0,.05]},'i','kick']]]};
// Animaciones de habilidad por tipo: forma del movimiento + efecto del elemento.
const SKPOSE={
  golpe:s=>{const c=COMBO[s];const last=c[c.length-1];return[[last[0][0]*1.5,addPose(last[0][1],{root:[0,.03,-.06]}),'o','charge'],[last[1][0],last[1][1],'i','big']]},
  remate:s=>[[.22,{uaR:[-2.9,0,-.2],uaL:[-2.4,0,.2],laR:[-.4,0,0],laL:[-.4,0,0],s:[-.2,0,0],ulL:[-.9,0,0],llL:[1.3,0,0],ulR:[-.4,0,0],llR:[.8,0,0],root:[0,.45,.15]},'o','charge'],
    [.13,{uaR:[-.7,0,0],uaL:[-.7,0,0],s:[.5,0,0],c:[.2,0,0],ulL:[-.8,0,.1],llL:[1.1,0,0],ulR:[.1,0,0],llR:[.9,0,0],root:[0,-.22,.35]},'i','slamBig']],
  area:s=>[[.16,{uaR:[-1.3,.8,-1.4],laR:[-.3,0,0],uaL:[-1.1,-.8,1.4],h:[0,.9,0],s:[0,.4,0],root:[0,-.05,0]},'o','charge'],[.42,{uaR:[-1.3,-.6,-1.4],uaL:[-1.1,.6,1.4],h:[0,-5.4,0],s:[0,-.3,0],root:[0,.06,0]},'io','whirl']],
  zona:s=>[[.3,{uaR:[-2.9,0,-.3],uaL:[-2.9,0,.3],laR:[-.2,0,0],laL:[-.2,0,0],s:[-.25,0,0],hd:[-.3,0,0],root:[0,.05,0]},'o','charge'],[.14,{uaR:[-.4,0,-.6],uaL:[-.4,0,.6],s:[.45,0,0],ulL:[-.7,0,.15],llL:[1,0,0],ulR:[-.2,0,-.15],llR:[.8,0,0],root:[0,-.18,0]},'i','zone']],
  carga:s=>[[.18,{s:[.35,0,0],c:[.1,0,0],uaR:[.4,0,-.3],uaL:[.4,0,.3],ulL:[-.6,0,0],llL:[.9,0,0],ulR:[.3,0,0],llR:[.6,0,0],root:[0,-.12,-.1]},'o','charge'],
    [.14,{s:[.5,0,0],uaR:[-1.5,0,0],laR:[-.2,0,0],uaL:[.5,0,.4],ulL:[-1,0,0],llL:[.4,0,0],ulR:[.5,0,0],llR:[.3,0,0],root:[0,-.06,1.5]},'i','dash'],[.1,{s:[.2,0,0],uaR:[-.6,-.4,.3],root:[0,-.08,1.6]},'o','big'],[.3,{root:[0,0,0]},'io']],
  proj:s=>s==='arco'?[[.3,COMBO.arco[0][0][1],'io','charge'],[.08,COMBO.arco[0][1][1],'i','volley']]:
    s==='baculo'?[[.28,{uaR:[-2.6,0,-.2],laR:[-.3,0,0],uaL:[-1.7,0,.3],laL:[-.2,0,0],s:[-.2,.2,0],root:[0,.02,0]},'o','charge'],[.12,{uaR:[-1.2,0,-.05],laR:[-.1,0,0],uaL:[-1.6,0,.05],laL:[-.05,0,0],s:[.2,-.1,0],root:[0,0,.08]},'i','bolt']]:
    [[.2,{uaR:[-1.4,.9,-1.4],laR:[-.6,0,0],s:[0,.6,0]},'o','charge'],[.1,{uaR:[-1.3,-.9,.4],laR:[-.1,0,0],s:[.1,-.7,0],root:[0,-.04,.1]},'i','crescent']],
  buff:s=>[[.3,{uaR:[-.3,0,-1.1],uaL:[-.3,0,1.1],laR:[-1.5,0,0],laL:[-1.5,0,0],s:[.15,0,0],hd:[.2,0,0],ulL:[-.3,0,.2],ulR:[-.3,0,-.2],llL:[.5,0,0],llR:[.5,0,0],root:[0,-.08,0]},'o','charge'],
    [.25,{uaR:[-.4,0,-1.5],uaL:[-.4,0,1.5],laR:[-.2,0,0],laL:[-.2,0,0],s:[-.25,0,0],c:[-.1,0,0],hd:[-.35,0,0],ulL:[0,0,.2],ulR:[0,0,-.2],root:[0,.02,0]},'b','roar'],[.4,{uaR:[-.4,0,-1.5],uaL:[-.4,0,1.5],s:[-.25,0,0],hd:[-.35,0,0]},'l']],
  cura:s=>[[.35,{uaR:[-1.3,-.6,-.1],uaL:[-1.3,.6,.1],laR:[-1,0,0],laL:[-1,0,0],hd:[.25,0,0],s:[.05,0,0]},'io','charge'],[.3,{uaR:[-2.6,0,-.5],uaL:[-2.6,0,.5],laR:[-.1,0,0],laL:[-.1,0,0],hd:[-.3,0,0],s:[-.15,0,0],root:[0,.03,0]},'b','heal'],[.3,{uaR:[-2.6,0,-.5],uaL:[-2.6,0,.5],hd:[-.3,0,0]},'l']],
  control:s=>[[.22,{uaR:[-1.1,.5,-.6],laR:[-1.4,0,0],s:[0,.3,0]},'o','charge'],[.12,{uaR:[-1.6,-.2,0],laR:[0,0,0],hR:[-.5,0,0],s:[.1,-.2,0],root:[0,0,.05]},'i','bind']],
  debuff:s=>[[.22,{uaL:[-1.1,-.5,.6],laL:[-1.4,0,0],s:[0,-.3,0]},'o','charge'],[.12,{uaL:[-1.6,.2,0],laL:[0,0,0],s:[.1,.2,0]},'i','curse']],
  mov:s=>[[.12,{s:[.3,0,0],ulL:[-.6,0,0],llL:[.9,0,0],ulR:[-.3,0,0],llR:[.8,0,0],root:[0,-.14,0]},'o'],[.18,{s:[-.1,0,0],uaR:[.5,0,-.4],uaL:[.5,0,.4],ulL:[-.9,0,0],llL:[1.4,0,0],ulR:[-.5,0,0],llR:[1.2,0,0],root:[-.9,.35,-.4]},'o','blink'],[.2,{root:[-1.1,0,-.5]},'i','dust'],[.35,{root:[0,0,0]},'io']],
  invoca:s=>[[.3,{uaR:[-2.8,0,-.3],laR:[-.2,0,0],s:[-.15,0,0],hd:[-.2,0,0]},'io','charge'],[.15,{uaR:[-1.2,0,-.1],laR:[-.2,0,0],s:[.15,0,0]},'i','summon'],[.4,{uaR:[-1.2,0,-.1]},'l']],
  aura:s=>SKPOSE.buff(s)};
// Huesos de tela: resorte por cadena (inercia de la cadera, giro y viento).
function clothInit(P){const E=P.E;P.chains=[];const by={};
  for(const n in E.bones){const m=/^Tela_(.+)_(\d+)$/.exec(n);if(!m)continue;(by[m[1]]=by[m[1]]||[])[+m[2]]=E.bones[n]}
  for(const k in by)P.chains.push({n:k,b:by[k].filter(Boolean),fa:0,fv:0,ta:0,tv:0,ph:Math.random()*6,dir:null})}
const _v1=new T.Vector3(),_v2=new T.Vector3(),_q1=new T.Quaternion(),_ax=new T.Vector3();
const E_=(P,n)=>P.E.bones[n];
function clothTick(P,t,dt){if(!P.chains||!P.chains.length||dt<=0)return;const gq=P.g.getWorldQuaternion(new T.Quaternion()),gi=gq.clone().invert();
  const hp=P.hips.getWorldPosition(new T.Vector3()).applyQuaternion(gi),hq=P.hips.getWorldQuaternion(new T.Quaternion()).premultiply(gi);
  const yaw=new T.Euler().setFromQuaternion(hq,'YXZ').y;
  if(!P.cl){P.cl={p:hp.clone(),y:yaw,v:new T.Vector3()}}
  let dy=yaw-P.cl.y;if(dy>Math.PI)dy-=2*Math.PI;if(dy<-Math.PI)dy+=2*Math.PI;const w=dy/dt;
  const vel=hp.clone().sub(P.cl.p).divideScalar(dt);P.cl.v.lerp(vel,.35);P.cl.p.copy(hp);P.cl.y=yaw;const V=P.cl.v;
  for(const ch of P.chains){for(const b of ch.b)b.quaternion.copy(b.userData.q0)}
  // héroes de una pieza: el muslo empuja el faldón y el abrigo para que la tela no lo atraviese
  let musL=0,musR=0;if(P.E.heroe){const m=s=>{P.ul[s].getWorldPosition(_v1);E_(P,'J_Bip_'+s+'_LowerLeg').getWorldPosition(_v2);_v2.sub(_v1).applyQuaternion(gi).applyAxisAngle(_ax.set(0,1,0),-yaw);return Math.atan2(-_v2.z,Math.max(.02,-_v2.y))};musL=m('L');musR=m('R')}
  for(const ch of P.chains){const b0=ch.b[0];if(!b0)continue;
    if(!ch.dir){const p0=b0.getWorldPosition(new T.Vector3()).applyQuaternion(gi),pc=(b0.parent.name===BK.h?P.hips:b0.parent).getWorldPosition(new T.Vector3()).applyQuaternion(gi);
      const d=p0.sub(pc);d.y=0;if(d.lengthSq()<1e-6){const tip=ch.b[ch.b.length-1].getWorldPosition(new T.Vector3()).applyQuaternion(gi);d.copy(tip).sub(pc);d.y=0}
      ch.dir=d.lengthSq()>1e-8?d.normalize():new T.Vector3(0,0,-1);ch.dir.applyEuler(new T.Euler(0,-yaw,0))}
    let emp=0;if(P.E.heroe){ch.dir.set(0,0,ch.n==='Frente'?-1:1);emp=ch.n==='Frente'?Math.max(0,Math.max(musL,musR)*.95-.06):Math.max(0,-Math.min(0,ch.n==='AtrasL'?musL+.35*Math.min(0,musR):musR+.35*Math.min(0,musL))*.95-.08);if(ch.n!=='Frente')P.emp=Math.max(emp,(P.emp||0)*.9)}
    const dir=ch.dir.clone().applyEuler(new T.Euler(0,yaw,0));
    const wind=.06*Math.sin(t*1.6+ch.ph)+.035*Math.sin(t*3.3+ch.ph*2);
    const tf=Math.max(-.3,Math.min(.95,-V.dot(dir)*.8+Math.abs(w)*.12-V.y*.4+wind+.02)),tt=Math.max(-.6,Math.min(.6,-w*.12+wind*.6));
    ch.fv+=(70*(tf-ch.fa)-9*ch.fv)*dt;ch.fa+=ch.fv*dt;ch.tv+=(50*(tt-ch.ta)-7*ch.tv)*dt;ch.ta+=ch.tv*dt;
    const flAx=dir.clone().cross(new T.Vector3(0,1,0)).normalize().applyQuaternion(gq),tgAx=dir.clone().applyQuaternion(gq);
    ch.b.forEach((b,i)=>{const n=ch.b.length,f=(i+1)/n,q=new T.Quaternion().setFromAxisAngle(flAx,ch.fa*(.5+.5*f)*(P.E.heroe?.7:1.4)/n+(i?i===2?-emp*.4:0:emp)).multiply(_q1.setFromAxisAngle(tgAx,ch.ta*(.5+.5*f)*1.2/n));
      b.parent.getWorldQuaternion(_pq);b.quaternion.premultiply(_pq.clone().invert().multiply(q).multiply(_pq))})}}

// ---------- efectos (golpes, ondas, proyectiles, pilares) ----------
let FXL=[];
function fxCol(c){const k=new T.Color(c);if(parts&&parts.epic)k.convertSRGBToLinear();return k}
function AM(c,op=1){return new T.MeshBasicMaterial({color:fxCol(c),transparent:true,opacity:op,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide})}
function fx(par,o,d,upd){par.add(o);FXL.push({o,t:0,d,upd});upd(0,o,0);return o}
function fxTick(dt){for(let i=FXL.length-1;i>=0;i--){const f=FXL[i];f.t+=dt;const k=f.t/f.d;if(k>=1||!f.o.parent||!f.o.parent.parent&&f.o.parent!==scene){f.o.parent&&f.o.parent.remove(f.o);f.o.traverse(n=>{n.geometry&&n.geometry.dispose()});FXL.splice(i,1);continue}f.upd(k,f.o,dt)}}
// arco de corte: plano = 'v' vertical, 'h' horizontal, 'd' diagonal
function fxSlash(par,c,{y=1,r=.75,arc=2.4,rot=[0,0,0],d=.28,w=.22,z=.25}={}){const g=new T.Group();g.position.set(0,y,z);g.rotation.set(...rot);
  const m1=new T.Mesh(new T.RingGeometry(r*(1-w),r,40,1,-arc/2,arc),AM(c,.9)),m2=new T.Mesh(new T.RingGeometry(r*(1-w*.35),r*1.01,40,1,-arc/2,arc),AM('#ffffff',.9));g.add(m1,m2);
  return fx(par,g,d,(k,o)=>{o.children[0].rotation.z=o.children[1].rotation.z=-1.2+k*1.4;const s=.85+k*.35;o.scale.set(s,s,s);o.children[0].material.opacity=.9*(1-k);o.children[1].material.opacity=.9*(1-k)*(1-k)})}
function fxRing(par,c,{y=.02,r=1.4,d=.5,w=.12,pos=[0,0,0],op=.85,up=0}={}){const m=new T.Mesh(new T.RingGeometry(1-w,1,64),AM(c,op));m.rotation.x=-Math.PI/2;m.position.set(pos[0],y+pos[1],pos[2]);
  return fx(par,m,d,(k,o)=>{const s=.1+EZ.o(k)*r;o.scale.set(s,s,s);o.position.y=y+pos[1]+up*k;o.material.opacity=op*(1-k)})}
function fxBurst(par,c,{n=14,pos=[0,1,.3],sp=2.2,size=.05,d=.6,g=4,up=.6,shape='s'}={}){const G=new T.Group();G.position.set(...pos);const ps=[];
  for(let i=0;i<n;i++){const m=new T.Mesh(shape==='c'?new T.ConeGeometry(size*.6,size*3,5):new T.SphereGeometry(size,6,5),AM(c,1));const v=new T.Vector3(Math.random()-.5,Math.random()*up+(1-up)*.2,Math.random()-.5).normalize().multiplyScalar(sp*(.5+Math.random()*.6));G.add(m);ps.push(v);
    if(shape==='c')m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize())}
  return fx(par,G,d,(k,o,dt)=>{o.children.forEach((m,i)=>{m.position.addScaledVector(ps[i],dt);ps[i].y-=g*dt;m.material.opacity=1-k;const s=1-k*.6;m.scale.set(s,s,s)})})}
function fxPillar(par,c,{pos=[0,0,0],r=.5,h=2.6,d=.8,op=.6}={}){const G=new T.Group();G.position.set(...pos);
  const a=new T.Mesh(new T.CylinderGeometry(r,r,h,32,1,true),AM(c,op));a.position.y=h/2;const b=new T.Mesh(new T.CylinderGeometry(r*.45,r*.45,h*1.1,24,1,true),AM('#ffffff',op*.7));b.position.y=h*.55;G.add(a,b);
  return fx(par,G,d,(k,o)=>{const e=k<.25?EZ.o(k/.25):1;o.scale.set(1-k*.3,e,1-k*.3);a.material.opacity=op*(1-k);b.material.opacity=op*.7*(1-k)*(1-k);o.rotation.y=k*2})}
function fxRise(par,c,{n=26,r=.7,h=2.2,d=1.1,size=.035,pos=[0,0,0],spin=3}={}){const G=new T.Group();G.position.set(...pos);const st=[];
  for(let i=0;i<n;i++){const m=new T.Mesh(new T.SphereGeometry(size,6,5),AM(c,1));G.add(m);st.push([Math.random()*6.28,Math.random()*.5,r*(.6+Math.random()*.5)])}
  return fx(par,G,d,(k,o)=>{o.children.forEach((m,i)=>{const[a0,dl,rr]=st[i],kk=Math.max(0,Math.min(1,(k-dl*.5)/(1-dl*.5)));const a=a0+kk*spin;m.position.set(Math.cos(a)*rr*(1-kk*.4),kk*h,Math.sin(a)*rr*(1-kk*.4));m.material.opacity=Math.sin(kk*Math.PI)})})}
// proyectil que vuela al frente dejando estela; al llegar estalla
function fxShot(par,c,{from=[0,1.2,.5],dist=4,d=.45,size=.12,kind='orb',onHit}={}){const G=new T.Group();
  let head;if(kind==='arrow'){head=new T.Mesh(new T.CylinderGeometry(.012,.012,.7,6),AM('#ffffff',1));head.rotation.x=Math.PI/2;const tip=new T.Mesh(new T.ConeGeometry(.04,.14,6),AM(c,1));tip.rotation.x=Math.PI/2;tip.position.z=.4;G.add(tip)}
  else if(kind==='crescent'){head=new T.Mesh(new T.RingGeometry(.35,.5,32,1,0,Math.PI),AM(c,.95));head.rotation.z=Math.PI/2}
  else{head=new T.Mesh(new T.SphereGeometry(size,16,12),AM('#ffffff',1));const halo=new T.Mesh(new T.SphereGeometry(size*1.9,16,12),AM(c,.55));G.add(halo)}
  G.add(head);G.position.set(...from);const tr=[];let hit=false;
  return fx(par,G,d,(k,o,dt)=>{o.position.z=from[2]+EZ.l(k)*dist;if(kind==='crescent'){const s=1+k*.6;o.scale.set(s,s,s)}
    if(dt>0&&Math.random()<.9){const p=new T.Mesh(new T.SphereGeometry(size*.55,6,5),AM(c,.7));p.position.copy(o.position);fx(par,p,.3,(kk,q)=>{q.material.opacity=.7*(1-kk);const s=1-kk;q.scale.set(s,s,s)})}
    if(k>.96&&!hit){hit=true;onHit&&onHit(o.position.clone())}})}
function fxBolt(par,c,{from=[0,2.4,1.8],to=[0,0,1.8],d=.35,n=3}={}){for(let j=0;j<n;j++){const pts=[];const A=new T.Vector3(...from),B=new T.Vector3(...to);
    for(let i=0;i<=10;i++){const p=A.clone().lerp(B,i/10);if(i&&i<10)p.add(new T.Vector3((Math.random()-.5)*.35,(Math.random()-.5)*.12,(Math.random()-.5)*.35));pts.push(p)}
    const l=new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:fxCol(j?c:'#ffffff'),transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
    fx(par,l,d,(k,o)=>{o.material.opacity=k<.15||(k>.3&&k<.45)?1:(1-k)*.5})}}
function fxCracks(par,c,{pos=[0,0,.8],n=8,L=1.1,d=1}={}){const G=new T.Group();G.position.set(pos[0],.015,pos[2]);
  for(let i=0;i<n;i++){const a=i/n*6.28+Math.random()*.4,l=L*(.5+Math.random()*.6),m=new T.Mesh(new T.PlaneGeometry(.05,l),AM(c,.9));m.rotation.set(-Math.PI/2,0,a);m.position.set(Math.sin(a)*l/2,0,Math.cos(a)*l/2);m.rotation.z=-a;G.add(m)}
  return fx(par,G,d,(k,o)=>{const s=k<.15?k/.15:1;o.scale.set(s,1,s);o.children.forEach(m=>m.material.opacity=.9*(1-k))})}
function fxSpikes(par,c,{pos=[0,0,0],n=10,r=1.1,h=.6,d=.9,w=.08}={}){const G=new T.Group();G.position.set(...pos);
  for(let i=0;i<n;i++){const a=i/n*6.28,m=new T.Mesh(new T.ConeGeometry(w,h,6),new T.MeshStandardMaterial({color:fxCol(c),roughness:.5,transparent:true}));m.position.set(Math.sin(a)*r,-h/2,Math.cos(a)*r);m.rotation.set(Math.cos(a)*.35,0,-Math.sin(a)*.35);G.add(m)}
  return fx(par,G,d,(k,o)=>{const e=k<.2?EZ.b(k/.2):1;o.children.forEach(m=>{m.position.y=-h/2+e*h*.95-(k>.7?(k-.7)/.3*h:0);m.material.opacity=k>.8?(1-k)/.2:1})})}
function fxRain(par,c,{pos=[0,0,1.8],r=1.1,n=14,d=1.1,shape='c'}={}){for(let i=0;i<n;i++){const dl=Math.random()*.6,x=pos[0]+(Math.random()-.5)*2*r,z=pos[2]+(Math.random()-.5)*2*r;
    const m=new T.Mesh(shape==='c'?new T.ConeGeometry(.05,.3,5):new T.SphereGeometry(.05,6,5),AM(c,1));m.rotation.x=Math.PI;let landed=false;
    fx(par,m,d,(k,o)=>{const kk=(k-dl/d*.6)/(1-dl/d*.6);if(kk<0){o.visible=false;return}o.visible=true;o.position.set(x,Math.max(0,3*(1-kk*1.3)),z);o.material.opacity=kk>.77?Math.max(0,1-(kk-.77)/.23):1;
      if(kk>.77&&!landed){landed=true;fxRing(par,c,{pos:[x,0,z],r:.35,d:.3,w:.3})}})}}
function fxWave(par,c,{h=1.1,w=1.6,dist=3,d=.7,z0=.4}={}){const m=new T.Mesh(new T.CylinderGeometry(w,w,h,32,1,true,-.7,1.4),AM(c,.55));m.position.set(0,h/2,z0);
  return fx(par,m,d,(k,o)=>{o.position.z=z0+k*dist-w;const s=.6+k*.6;o.scale.set(s,1-k*.4,s);o.material.opacity=.55*(1-k)})}
function fxCloud(par,c,{pos=[0,.6,1.2],r=1.1,n=12,d=1.4}={}){const G=new T.Group();G.position.set(...pos);const st=[];
  for(let i=0;i<n;i++){const s=new T.Sprite(new T.SpriteMaterial({map:GLOW,color:fxCol(c),transparent:true,depthWrite:false,opacity:.7}));G.add(s);st.push(new T.Vector3((Math.random()-.5),(Math.random()-.2)*.6,(Math.random()-.5)).multiplyScalar(r))}
  return fx(par,G,d,(k,o)=>{o.children.forEach((s,i)=>{s.position.copy(st[i]).multiplyScalar(.3+EZ.o(k)*.9);const z=.4+k*.9;s.scale.set(z,z,1);s.material.opacity=.65*Math.sin(Math.min(1,k*1.3)*Math.PI)})})}
function fxSonic(par,c,{y=1,z0=.4,n=3,dist=2.6,d=.7,vertical=true}={}){for(let i=0;i<n;i++){const m=new T.Mesh(new T.RingGeometry(.86,1,48),AM(c,.8));if(!vertical)m.rotation.x=-Math.PI/2;
    fx(par,m,d,(k,o)=>{const kk=Math.max(0,k*1.4-i*.18);o.visible=kk>0&&kk<1;o.position.set(0,y,z0+kk*dist);const s=.2+kk*.8;o.scale.set(s,s,s);o.material.opacity=.8*(1-kk)})}}
function fxClaw(par,c,{y=1,z=.6,s=1,d=.3}={}){[-1,0,1].forEach(i=>fxSlash(par,c,{y:y+i*.13*s,z,r:.5*s,arc:1.4,rot:[0,0,-.6+i*.05],d,w:.12}))}
function fxSwirl(par,c,{pos=[0,0,0],r=1.4,d=1.2}={}){const G=new T.Group();G.position.set(...pos);for(let i=0;i<3;i++){const m=new T.Mesh(new T.RingGeometry(.5+i*.25,.62+i*.25,48,1,0,4),AM(c,.6));m.rotation.x=-Math.PI/2;m.position.y=.05+i*.25;G.add(m)}
  return fx(par,G,d,(k,o)=>{o.rotation.y=k*12;const s=r*(k<.2?k/.2:1);o.scale.set(s,1,s);o.children.forEach(m=>m.material.opacity=.6*(1-k))})}

// ---------- disparar habilidades del personaje ----------
let ACT=null,comboI=0;
function heroFxEvent(ev,P,c){const g=P.g,s=P.style;const E=c||'#cfe4ff',W='#ffffff';
  switch(ev){
    case'slashD':fxSlash(g,E,{rot:[0,0,-.8],y:1.05});break;case'slashH':fxSlash(g,E,{rot:[-Math.PI/2+.15,0,Math.PI/2],y:1});break;case'slashH2':fxSlash(g,E,{rot:[-Math.PI/2+.15,0,-Math.PI/2],y:1});break;
    case'slashV':fxSlash(g,E,{rot:[0,Math.PI/2,0],y:1.05,r:.85});fxRing(g,E,{pos:[0,0,.7],r:1,d:.4});break;
    case'bash':fxRing(g,E,{y:1,r:.7,d:.25,pos:[0,0,.6]}).rotation.x=0;fxBurst(g,W,{pos:[0,1,.7],n:8});break;
    case'slam':fxRing(g,E,{pos:[0,0,.8],r:1.6,d:.5});fxCracks(g,E,{pos:[0,0,.8]});fxBurst(g,'#c9b28a',{pos:[0,.1,.8],n:14,up:.9});break;
    case'spin':fxSlash(g,E,{rot:[-Math.PI/2,0,0],y:.95,z:0,r:1,arc:6.2,d:.35});break;
    case'orb':fxShot(g,E,{from:[-.2,1.3,.6],onHit:p=>{fxBurst(g,E,{pos:p.toArray(),n:12});fxRing(g,E,{pos:[p.x,0,p.z],r:.8,d:.35})}});break;
    case'zap':fxBolt(g,E,{from:[0,2.6,2],to:[0,0,2]});fxRing(g,E,{pos:[0,0,2],r:.9,d:.35});break;
    case'arrow':fxShot(g,E,{from:[.1,1.35,.4],kind:'arrow',dist:5,d:.3,onHit:p=>fxBurst(g,E,{pos:p.toArray(),n:8})});break;
    case'stab':fxSlash(g,E,{rot:[0,Math.PI/2,Math.PI/2],y:1,r:.4,arc:.8,z:.6});fxBurst(g,E,{pos:[0,1,.8],n:10,up:.1});break;
    case'punch':case'punchR':fxRing(g,E,{y:1.25,r:.45,d:.2,pos:[ev==='punch'?.1:-.1,0,.75]}).rotation.x=0;fxBurst(g,W,{pos:[0,1.25,.8],n:6,sp:1.5});break;
    case'kick':fxSlash(g,E,{rot:[-Math.PI/2+.4,0,Math.PI/2],y:1.2,r:.8});break;
    case'charge':fxRise(g,E,{n:14,r:.5,h:1.4,d:.45,spin:-4});fxRing(g,E,{r:.8,d:.4,op:.5});break;
    case'big':fxSlash(g,E,{rot:[0,0,-.7],y:1.05,r:1.15,w:.3,d:.35});fxSlash(g,W,{rot:[0,0,-.7],y:1.05,r:.9,w:.08,d:.25});fxBurst(g,E,{pos:[0,1,1],n:16});fxRing(g,E,{pos:[0,0,1],r:1.5,d:.45});break;
    case'slamBig':fxRing(g,E,{pos:[0,0,1],r:2.6,d:.6,w:.18});fxRing(g,W,{pos:[0,0,1],r:1.6,d:.4});fxCracks(g,E,{pos:[0,0,1],n:12,L:1.6});fxPillar(g,E,{pos:[0,0,1],r:.7,h:1.6,d:.5});fxBurst(g,'#c9b28a',{pos:[0,.1,1],n:20,up:.9,sp:3});break;
    case'whirl':fxSlash(g,E,{rot:[-Math.PI/2,0,0],y:.95,z:0,r:1.3,arc:6.2,d:.45,w:.35});fxSwirl(g,E,{r:1.6,d:.7});fxRing(g,E,{r:2.4,d:.6});break;
    case'zone':fxRing(g,E,{r:2.6,d:1.2,w:.05,op:.9});fxRing(g,E,{r:2.2,d:1.2,w:.4,op:.25});for(let i=0;i<6;i++){const a=i/6*6.28;fxPillar(g,E,{pos:[Math.sin(a)*1.6,0,Math.cos(a)*1.6],r:.22,h:2,d:.9})}fxPillar(g,E,{r:.9,h:3,d:.8,op:.35});break;
    case'dash':for(let i=0;i<6;i++){const m=new T.Mesh(new T.PlaneGeometry(.03,1.4),AM(E,.8));m.rotation.x=Math.PI/2;const x=(Math.random()-.5)*.8,y=.3+Math.random()*1.3;fx(g,m,.35,(k,o)=>{o.position.set(x,y,.3+k*1.2);o.material.opacity=.8*(1-k)})}fxBurst(g,'#c9b28a',{pos:[0,.05,0],n:10,up:.5});break;
    case'volley':for(let i=0;i<5;i++)fxShot(g,E,{from:[(i-2)*.12,1.35,.4],kind:'arrow',dist:5,d:.3+i*.03,onHit:p=>{fxBurst(g,E,{pos:p.toArray(),n:6});fxRing(g,E,{pos:[p.x,0,p.z],r:.6,d:.3})}});break;
    case'bolt':fxShot(g,E,{from:[-.2,1.4,.6],size:.22,dist:4.2,d:.5,onHit:p=>{fxBurst(g,E,{pos:p.toArray(),n:22,sp:3});fxRing(g,E,{pos:[p.x,0,p.z],r:1.8,d:.5});fxPillar(g,E,{pos:[p.x,0,p.z],r:.5,h:2,d:.5})}});break;
    case'crescent':fxShot(g,E,{from:[0,1.05,.6],kind:'crescent',dist:4,d:.45});break;
    case'roar':fxRing(g,E,{r:2.2,d:.7,w:.2});fxRing(g,E,{y:1.1,r:1.6,d:.5,w:.1});fxRise(g,E,{n:30,r:.6,h:2.4,d:1.2});fxPillar(g,E,{r:.7,h:2.6,d:.9,op:.3});break;
    case'heal':fxPillar(g,E,{r:.75,h:3.2,d:1.1,op:.45});fxRise(g,E,{n:34,r:.9,h:2.6,d:1.4,spin:2});fxRing(g,E,{r:1.8,d:1,w:.06});break;
    case'bind':fxRing(g,E,{pos:[0,0,2],r:1,d:1,w:.08});for(let i=0;i<4;i++){const a=i/4*6.28;fxPillar(g,E,{pos:[Math.sin(a)*.8,0,2+Math.cos(a)*.8],r:.05,h:1.6,d:1})}fxBolt(g,E,{from:[0,1.2,.6],to:[0,1,2],n:2});break;
    case'curse':fxCloud(g,E,{pos:[0,.7,2],r:1.2});fxRing(g,E,{pos:[0,0,2],r:1.2,d:1.2,w:.1});break;
    case'blink':fxBurst(g,E,{pos:[0,1,0],n:16,up:.5});break;case'dust':fxBurst(g,'#c9b28a',{pos:[-1.1,.05,-.5],n:10,up:.6});break;
    case'summon':fxRing(g,E,{pos:[0,0,1.5],r:1.2,d:1.2,w:.06,op:1});fxSwirl(g,E,{pos:[0,0,1.5],r:1,d:1.2});fxPillar(g,E,{pos:[0,0,1.5],r:.6,h:2.6,d:1});fxBurst(g,E,{pos:[0,.5,1.5],n:18,up:1});break}}
function heroPlay(seq,P,color){const st=STANCE[P.style]||{};const ks=seq.map(([d,p,e,fx])=>({d,p:addPose(st,p||{}),e:EZ[e]||EZ.o,fx}));ks.push({d:.35,p:st,e:EZ.io});ACT={ks,i:0,t:0,from:P.cur||st,color}}
function heroAttack(){const P=parts;if(!P.epic)return;const c=COMBO[P.style];const hit=c[comboI%c.length];comboI++;heroPlay(hit,P,P.wcol)}
function heroSkill(sk){const P=parts;if(!P.epic)return;const f=SKPOSE[sk.t]||SKPOSE.golpe;heroPlay(f(P.style),P,ELEM_C[sk.e]&&sk.e!=='neutro'?ELEM_C[sk.e]:P.wcol)}
function heroTick(P,t,dt){const st=STANCE[P.style]||{};
  const br=Math.sin(t*2.1),sw=Math.sin(t*.8),idle={s:[br*.012,Math.sin(t*.55)*.03,0],c:[br*.018,0,0],hd:[Math.sin(t*.9)*.025,Math.sin(t*.45)*.1,0],h:[0,0,sw*.015],
    uaL:[Math.sin(t*1.7)*.03,0,br*.012],uaR:[Math.sin(t*1.7+1)*.03,0,-br*.012],laL:[Math.sin(t*2.1+.5)*.04,0,0],laR:[Math.sin(t*2.1+1.5)*.04,0,0],root:[sw*.006,br*.004,0]};
  let pose;if(ACT){const k=ACT.ks[ACT.i];ACT.t+=dt;const p=Math.min(1,ACT.t/k.d);pose=mixPose(ACT.from,k.p,k.e(p));
    if(p>=1){if(k.fx)heroFxEvent(k.fx,P,ACT.color);ACT.from=k.p;ACT.t=0;ACT.i++;if(ACT.i>=ACT.ks.length)ACT=null}
    else if(k.fx&&k.fx!=='charge'&&k.fx!=='whirl'&&p>.55&&!k.fired){k.fired=1;heroFxEvent(k.fx,P,ACT.color);k.fx=null}
    else if(k.fx==='charge'&&!k.fired){k.fired=1;heroFxEvent('charge',P,ACT.color);k.fx=null}
    else if(k.fx==='whirl'&&!k.fired){k.fired=1;heroFxEvent('whirl',P,ACT.color);k.fx=null}
    pose=addPose(pose,{s:idle.s,hd:[0,idle.hd[1]*.3,0]})}
  else pose=addPose(st,idle);
  P.cur=pose;applyPose(P,pose);if(P.arma)armaPose(P)}

// ---------- monstruos: cada uno ataca a su manera y sus habilidades dejan rastro ----------
const S01=x=>Math.sin(Math.min(1,Math.max(0,x))*Math.PI);
const MOT={
  hop:p=>{const a=S01((p-.15)/.65);return{y:a*.45,z:p<.8?EZ.io(Math.min(1,(p-.15)/.65))*.35*(p>.15):.35*(1-EZ.o((p-.8)/.2)),sq:p<.15?-.18*S01(p/.15):p>.78&&p<.95?-.28*S01((p-.78)/.17):a*.12}},
  bighop:p=>{const a=S01((p-.2)/.55);return{y:a*1.1,z:p<.75?.5*Math.max(0,(p-.2)/.55):.5*(1-EZ.o((p-.75)/.25)),rx:a*-.2,sq:p<.2?-.25*S01(p/.2):p>.73&&p<.92?-.4*S01((p-.73)/.19):a*.15}},
  lunge:p=>p<.4?{z:-.18*EZ.o(p/.4),rx:-.18*EZ.o(p/.4),sq:-.12*EZ.o(p/.4)}:p<.55?{z:-.18+.9*EZ.o((p-.4)/.15),rx:-.18+.45*EZ.o((p-.4)/.15),sq:.1}:{z:.72*(1-EZ.io((p-.55)/.45)),rx:.27*(1-EZ.io((p-.55)/.45))},
  charge:p=>p<.35?{z:-.35*EZ.o(p/.35),rx:-.15,x:Math.sin(p*80)*.02}:p<.55?{z:-.35+2.1*EZ.i((p-.35)/.2),rx:.12}:{z:1.75*(1-EZ.io((p-.55)/.45)),rx:.12*(1-(p-.55)/.45)},
  pound:p=>p<.45?{y:.35*EZ.o(p/.45),sq:.2*EZ.o(p/.45),rx:-.15*EZ.o(p/.45)}:p<.55?{y:.35*(1-EZ.i((p-.45)/.1)),sq:.2-.55*EZ.i((p-.45)/.1),rx:-.15+.35*EZ.i((p-.45)/.1)}:{sq:-.35*(1-EZ.o((p-.55)/.45)),rx:.2*(1-EZ.o((p-.55)/.45)),x:p<.75?Math.sin(p*90)*.03:0},
  punch:p=>p<.4?{ry:.5*EZ.o(p/.4),rx:-.1}:p<.55?{ry:.5-.9*EZ.i((p-.4)/.15),z:.3*EZ.i((p-.4)/.15),rx:.2}:{ry:-.4*(1-EZ.o((p-.55)/.45)),z:.3*(1-EZ.o((p-.55)/.45)),rx:.2*(1-(p-.55)/.45)},
  spin:p=>({ry:EZ.io(p)*Math.PI*2*(p<.9?1:1),y:S01(p)*.15,sq:S01(p)*.08}),
  sway:p=>p<.5?{rx:-.3*EZ.o(p/.5),sq:.12*EZ.o(p/.5),z:-.1*EZ.o(p/.5)}:{rx:-.3+.55*EZ.i(Math.min(1,(p-.5)/.12))-.25*Math.max(0,(p-.62)/.38),sq:.12-.2*S01((p-.5)/.3),z:-.1+.2*S01((p-.5)/.5)},
  swoop:p=>p<.4?{y:.6*EZ.o(p/.4),z:-.2*EZ.o(p/.4),rx:-.3*EZ.o(p/.4)}:p<.6?{y:.6-.75*EZ.i((p-.4)/.2),z:-.2+1.2*EZ.i((p-.4)/.2),rx:-.3+.9*EZ.i((p-.4)/.2)}:{y:-.15*(1-EZ.o((p-.6)/.4)),z:1*(1-EZ.io((p-.6)/.4)),rx:.6*(1-EZ.o((p-.6)/.4))},
  bob:p=>({y:S01(p/.5)*.3*(p<.5)+(p>=.5?-.08*S01((p-.5)/.5):0),sq:p<.5?-.15*S01(p/.5):.25*S01((p-.5)/.5)}),
  slash:p=>p<.45?{ry:.7*EZ.o(p/.45),rx:-.1}:p<.6?{ry:.7-1.6*EZ.i((p-.45)/.15),z:.25,rx:.15}:{ry:-.9*(1-EZ.o((p-.6)/.4)),z:.25*(1-(p-.6)/.4)},
  howl:p=>({rx:-.45*S01(p/.8),y:.05*S01(p/.8),sq:.1*S01(p/.8),x:p>.3&&p<.75?Math.sin(p*70)*.015:0}),
  flee:p=>({x:Math.sin(p*Math.PI)*1.6,ry:p<.5?-1.2*S01(p*4):1.2*S01((p-.5)*4),y:Math.abs(Math.sin(p*Math.PI*8))*.12}),
  beam:p=>p<.35?{rx:-.25*EZ.o(p/.35),sq:.1*EZ.o(p/.35)}:p<.85?{rx:-.25+.4*EZ.o(Math.min(1,(p-.35)/.1)),x:Math.sin(p*60)*.01,sq:-.05}:{rx:.15*(1-(p-.85)/.15)}};
// [movimiento, efecto, momento del golpe] para el ataque y para la habilidad
const MATK={
  brotin:{c:'#9fd86a',a:['hop','dust',.8],s:['bighop','leafslam',.75]},
  dorado:{c:'#ffd34a',a:['hop','coins',.8],s:['flee','coins',.5]},
  grillon:{c:'#c6e05a',a:['hop','kick',.6],s:['sway','chirp',.55]},
  seton:{c:'#d87ad8',a:['lunge','dust',.5],s:['pound','spores',.55]},
  escaram:{c:'#a0c060',a:['lunge','claw',.5],s:['charge','charge',.55]},
  golem:{c:'#c9a46a',a:['punch','rock',.5],s:['pound','quake',.55]},
  zahrek:{c:'#ffb03a',a:['pound','firewave',.55],s:['beam','sunbeam',.4]},
  cristal:{c:'#7fe8ff',a:['hop','shards',.8],s:['spin','shardring',.5]},
  murcuarzo:{c:'#bff0ff',a:['swoop','claw',.55],s:['swoop','crystalrain',.5]},
  lyra:{c:'#bff6ff',a:['pound','shards',.55],s:['sway','crystalrain',.55]},
  marea:{c:'#4fc3e0',a:['lunge','splash',.5],s:['sway','tidal',.55]},
  medusa:{c:'#c8a0ff',a:['bob','zap',.5],s:['bob','zapring',.5]},
  thalass:{c:'#3fb0c8',a:['pound','splash',.55],s:['spin','whirlpool',.4]},
  lunar:{c:'#d6c8ff',a:['hop','crescent',.7],s:['bighop','moonwave',.75]},
  lobo:{c:'#e0e4ec',a:['lunge','bite',.5],s:['howl','howl',.4]},
  alfa:{c:'#ff5050',a:['lunge','bite',.5],s:['howl','howlred',.4]},
  murci:{c:'#b07ad8',a:['swoop','bite',.55],s:['sway','sonic',.55]},
  esque:{c:'#d8d0c0',a:['slash','slash',.55],s:['spin','slashring',.45]},
  varkh:{c:'#b07aff',a:['slash','darkslash',.55],s:['pound','bonespikes',.55]}};
function mobFx(ev,par,c,H){const s=Math.max(.6,H/1.2),f=[0,0,.7*s];
  switch(ev){
    case'dust':fxBurst(par,'#c9b28a',{pos:[0,.05,.5*s],n:10,up:.7,sp:1.4});fxRing(par,'#e8dcc0',{pos:f,r:.7*s,d:.4});break;
    case'leafslam':fxRing(par,c,{pos:f,r:2*s,d:.6});fxBurst(par,c,{pos:[0,.1,.7*s],n:18,up:.9,sp:2.4});fxBurst(par,'#c9b28a',{pos:[0,.05,.7*s],n:10});fxCracks(par,'#7a6a40',{pos:f,L:.9*s});break;
    case'coins':fxBurst(par,'#ffd34a',{pos:[0,.5*s,.2],n:20,up:1,sp:2});break;
    case'kick':fxSlash(par,c,{y:.4*s,z:.6*s,r:.4*s,rot:[0,0,.4]});fxRing(par,c,{pos:f,r:.6*s,d:.3});break;
    case'chirp':fxSonic(par,c,{y:.4*s,z0:.4*s,n:4,dist:2.8,d:.9});break;
    case'spores':fxCloud(par,c,{pos:[0,.5*s,.3],r:1.6*s,n:16,d:1.6});fxBurst(par,c,{pos:[0,.6*s,0],n:24,up:.8,sp:1.2,g:.4,d:1.3});break;
    case'claw':fxClaw(par,c,{y:.5*s,z:.7*s,s});break;
    case'charge':fxBurst(par,'#c9b28a',{pos:[0,.05,0],n:16,up:.4,sp:1.8});fxRing(par,c,{pos:[0,0,1.8*s],r:1.4*s,d:.5});fxSonic(par,'#ffffff',{y:.4*s,z0:1.2*s,n:2,dist:1,d:.4});break;
    case'rock':fxBurst(par,'#8a7a60',{pos:[0,.5*s,.8*s],n:10,sp:2,shape:'c'});fxRing(par,c,{pos:f,r:.8*s,d:.3});break;
    case'quake':fxRing(par,c,{pos:f,r:3*s,d:.8,w:.15});fxRing(par,'#ffffff',{pos:f,r:1.8*s,d:.5});fxCracks(par,'#5a4a30',{pos:f,n:12,L:2*s,d:1.4});fxBurst(par,'#8a7a60',{pos:[0,.1,.7*s],n:18,sp:3,shape:'c'});break;
    case'firewave':fxRing(par,'#ff7a2f',{pos:f,r:2.2*s,d:.6,w:.25});fxBurst(par,'#ffb03a',{pos:[0,.1,.7*s],n:20,up:.9,sp:2.5});break;
    case'sunbeam':{const m=new T.Mesh(new T.CylinderGeometry(.09*s,.06*s,5,24,1,true),AM('#ffcc33',.75));m.rotation.x=Math.PI/2;fx(par,m,1,(k,o)=>{o.position.set(0,.75*s,.4*s+2.5*(k<.15?k/.15:1));o.scale.set(1+Math.sin(k*40)*.08,k<.15?k/.15:1,1+Math.sin(k*40)*.08);o.material.opacity=.8*(1-k)});
      fxPillar(par,'#ffcc33',{pos:[0,0,3*s],r:.8,h:2.5,d:.8});fxRing(par,'#ff7a2f',{pos:[0,0,3*s],r:1.6,d:.8});break}
    case'shards':fxBurst(par,c,{pos:[0,.5*s,.6*s],n:12,sp:2.2,shape:'c',size:.06});break;
    case'shardring':fxBurst(par,c,{pos:[0,.5*s,0],n:24,sp:3,up:.2,shape:'c',size:.07,g:1});fxRing(par,c,{r:2.2*s,d:.6});break;
    case'crystalrain':fxRain(par,c,{pos:[0,0,1.8*s],r:1.2*s,n:16});break;
    case'splash':fxBurst(par,c,{pos:[0,.3*s,.7*s],n:18,up:.9,sp:2});fxRing(par,c,{pos:f,r:1*s,d:.4});break;
    case'tidal':fxWave(par,c,{h:1.2*s,w:1.4*s,dist:3.2,d:.9});fxBurst(par,'#ffffff',{pos:[0,.6*s,1.2*s],n:16,up:.8});break;
    case'zap':fxBolt(par,c,{from:[0,.6*s,.3],to:[0,.4,1.5*s],n:2});break;
    case'zapring':for(let i=0;i<5;i++){const a=i/5*6.28;fxBolt(par,c,{from:[0,.6*s,0],to:[Math.sin(a)*1.6*s,0,Math.cos(a)*1.6*s],n:2,d:.4})}fxRing(par,c,{r:1.8*s,d:.5});break;
    case'whirlpool':fxSwirl(par,c,{r:2.2*s,d:1.6});fxRise(par,'#bff0ff',{n:30,r:1.6*s,h:1.4,d:1.4,spin:6});break;
    case'crescent':fxShot(par,c,{from:[0,.4*s,.4*s],kind:'crescent',dist:2.4,d:.45});break;
    case'moonwave':fxRing(par,c,{r:2.6*s,d:.7,w:.18});fxShot(par,c,{from:[0,.5*s,.4*s],kind:'crescent',dist:3.4,d:.6});fxBurst(par,'#ffffff',{pos:[0,.3,0],n:14,up:.8});break;
    case'bite':fxSlash(par,'#ffffff',{y:.55*s,z:.75*s,r:.3*s,arc:2,rot:[0,Math.PI/2,0],d:.2});fxSlash(par,'#ffffff',{y:.45*s,z:.75*s,r:.3*s,arc:2,rot:[0,Math.PI/2,Math.PI],d:.2});fxBurst(par,c,{pos:[0,.5*s,.8*s],n:8});break;
    case'howl':fxSonic(par,c,{y:.7*s,z0:.3*s,n:4,dist:2,d:.9});fxRing(par,c,{r:2.4*s,d:.9,w:.08});break;
    case'howlred':fxSonic(par,c,{y:.7*s,z0:.3*s,n:5,dist:2.4,d:1});fxRing(par,c,{r:3*s,d:1,w:.1});fxRise(par,c,{n:20,r:1*s,h:2*s,d:1});break;
    case'sonic':fxSonic(par,c,{y:.6*s,z0:.4*s,n:4,dist:3,d:.8});break;
    case'slash':fxSlash(par,'#ffffff',{y:.7*s,z:.5*s,r:.7*s,rot:[0,0,-.7]});break;
    case'darkslash':fxSlash(par,c,{y:.7*s,z:.5*s,r:.8*s,rot:[0,0,-.7]});fxSlash(par,'#2a1040',{y:.7*s,z:.5*s,r:.6*s,rot:[0,0,-.7]});break;
    case'slashring':fxSlash(par,'#ffffff',{rot:[-Math.PI/2,0,0],y:.6*s,z:0,r:1.2*s,arc:6.2,d:.4});fxRing(par,'#ffffff',{r:1.8*s,d:.4});break;
    case'bonespikes':fxSpikes(par,'#e8e0cc',{r:.9*s,n:10,h:.32*s,w:.06*s});fxSpikes(par,'#e8e0cc',{r:1.4*s,n:14,h:.24*s,w:.05*s,d:1.1});fxRing(par,c,{r:2.4*s,d:.8});fxCloud(par,c,{pos:[0,.3,0],r:1.4*s,d:1.2});break}}
let MACT=null;const MFWD={lobo:Math.PI/2,alfa:Math.PI/2,escaram:Math.PI/2};
function mobAct(kind){if(st.view!=='mob'||!parts.mob)return;const d=MATK[st.mob]||{c:'#ffffff',a:['lunge','claw',.5],s:['pound','quake',.55]};const[mv,ev,hit]=kind==='s'?d.s:d.a;
  MACT={mv,ev,hit,t:0,dur:kind==='s'?(mv==='flee'?1.6:1.25):.75,fired:false,c:d.c}}
function mobTick(dt){const P=parts;if(!P.mob)return;const m=P.mob,s0=m.userData.s0;if(!MACT){m.position.set(0,0,0);m.rotation.set(0,m.userData.th||0,0);m.scale.setScalar(s0);return}
  MACT.t+=dt;const p=Math.min(1,MACT.t/MACT.dur),o=MOT[MACT.mv](p),H=P.H;
  const th=m.userData.th||0,cs=Math.cos(th),sn=Math.sin(th),X=(o.x||0)*H,Z=(o.z||0)*H;
  m.position.set(X*cs+Z*sn,(o.y||0)*H,-X*sn+Z*cs);m.rotation.set(o.rx||0,th+(o.ry||0),0);const q=o.sq||0;m.scale.set(s0*(1-q*.5),s0*(1+q),s0*(1-q*.5));
  if(!MACT.fired&&p>=MACT.hit){MACT.fired=true;const fp=new T.Group();fp.position.copy(m.position);fp.position.y=0;fp.rotation.y=th;model.add(fp);mobFx(MACT.ev,fp,MACT.c,H);fx(model,fp,2.5,()=>{})}
  if(p>=1)MACT=null}

// Reposo vivo y combos: postura de su estilo, respiración, golpes con efecto; la ropa sigue con resortes.
function animEpic(t,dt){const P=parts;if(!P.chest)return;heroTick(P,t,dt);clothTick(P,t,dt);
  if(P.face&&P.face.morphTargetDictionary){blinkT-=dt;const i=P.face.morphTargetDictionary.Fcl_EYE_Close??P.face.morphTargetDictionary.Blink;if(i!==undefined)P.face.morphTargetInfluences[i]=blinkT<.12&&blinkT>0?1:0;if(blinkT<0)blinkT=rnd(2,5)}}

