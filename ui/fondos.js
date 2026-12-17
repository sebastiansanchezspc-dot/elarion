// ui/fondos.js — los fondos de la pantalla de Equipo. Se ganan jugando (nunca se compran) y se eligen ahí mismo.
// Los comunes son lugares del juego; los épicos están vivos: cielo animado y, detrás de ti, el jefe que venciste.
const FONDOS = (() => {
  const { tex, azarN, polvo, marca } = SALAS, jefes = k => (S.kills && S.kills[k]) || 0, visto = (...L) => L.some(m => S.seen && S.seen[m]) ? 1 : 0;
  const muertos = () => Object.values(S.kills || {}).reduce((a, b) => a + b, 0), ocultas = () => Object.keys(S.own || {}).filter(k => /^aura:oc_/.test(k)).length;
  const boss = (k, n) => () => [['Derrota a ' + n, jefes(k), 1]];
  // luz: [cielo, suelo, fuerza], clave, contraluz · ped: tres tonos de piedra · pol: [tipo, color]
  const CLARO = { hemi: ['#f2f6ff', '#8c98c8', .62], key: ['#fff6e6', 1.25], rim: ['#cfe0ff', 1.3], ped: ['#6f7cae', '#8793c0', '#9aa5cf'], filo: '#e8eefc' };
  const L = {
    plaza: { n: 'Plaza de Lumen', d: 'Donde empieza toda aventura.', img: 6, luz: CLARO, pol: ['sube', '#ffffff'], meta: () => [] },
    pradera: { n: 'Praderas de Lumen', d: 'Colinas suaves y cielo abierto.', img: 1, luz: CLARO, pol: ['sube', '#fff3a8'], meta: () => [['Monstruos derrotados', muertos(), 50]] },
    ambar: { n: 'Ciudad de Ámbar', d: 'Toldos, adobe y oro de la tarde.', img: 9, luz: { hemi: ['#fff0d4', '#b08a6a', .62], key: ['#ffe6bc', 1.3], rim: ['#ffc98a', 1.5], ped: ['#8a7468', '#a08a78', '#b59e88'], filo: '#ffdf9a' }, pol: ['viento', '#ffd98a'], meta: () => [['Llega a la Ciudad de Ámbar', visto('ambar'), 1]] },
    nevado: { n: 'Bosque Nevado', d: 'El silencio de las cumbres.', img: 8, luz: CLARO, pol: ['nieve', '#ffffff'], meta: () => [['Llega a las Cumbres de Escarcha', visto('picos'), 1]] },
    ocaso: { n: 'Ocaso de la Ciudadela', d: 'El cielo arde detrás de las torres.', epico: 1, pinta: () => ocaso(), luz: { hemi: ['#8c90c8', '#2a1820', .6], key: ['#ffe6c8', 1.3], rim: ['#ffb070', 2.4], ped: ['#3a3444', '#473f52', '#544a5e'], filo: '#ffcf87' }, pol: ['sube', '#ffb35a'], meta: () => [['Nivel', S.L, 30]] },
    varkh: { n: 'Trono de Varkh', d: 'El Rey Óseo todavía vigila su cripta.', epico: 1, m: 6, jefe: ['varkh', 4, -1.45, -4.4, .3], bruma: '#1f5a4a', luz: { hemi: ['#9adfc8', '#12241f', .6], key: ['#e6ffee', 1.15], rim: ['#5affb0', 2.4], ped: ['#33463f', '#41574e', '#4e675c'], filo: '#a8f0cc' }, pol: ['sube', '#7dffc0'], meta: boss('varkh', 'Varkh') },
    zahrek: { n: 'Tormenta Solar', d: 'El Coloso despierta bajo la arena.', epico: 1, img: 3, jefe: ['zahrek', 4.2, -1.5, -4.8, .3], bruma: '#e0a860', luz: { hemi: ['#fff0cc', '#a0703c', .62], key: ['#ffe9bc', 1.25], rim: ['#ffb03a', 2.4], ped: ['#8c6c4a', '#a6835a', '#bd996c'], filo: '#ffe08a' }, pol: ['viento', '#ffd070'], meta: boss('zahrek', 'Zahrek') },
    lyra: { n: 'Reino de Cristal', d: 'La Reina canta entre espejos.', epico: 1, img: 5, jefe: ['lyra', 3.9, -1.35, -4.2, .3, .5], bruma: '#4a3fa8', luz: { hemi: ['#cfc8ff', '#241c50', .65], key: ['#f0eaff', 1.15], rim: ['#9f7dff', 2.5], ped: ['#4a4a8c', '#5c5ca6', '#7070bc'], filo: '#d8ccff' }, pol: ['sube', '#b9a4ff'], meta: boss('lyra', 'Lyra') },
    thalass: { n: 'Voz del Abismo', d: 'Bajo la marea, algo antiguo respira.', epico: 1, m: 1, jefe: ['thalass', 4.2, -1.4, -4.6, .3], bruma: '#0e5a7a', luz: { hemi: ['#a8f0ff', '#06202e', .65], key: ['#e0fbff', 1.1], rim: ['#3fe0ff', 2.5], ped: ['#24505f', '#306677', '#3d7b8c'], filo: '#a8f4ff' }, pol: ['sube', '#a8f4ff'], meta: boss('thalass', 'Thalass') },
    ysolde: { n: 'Aurora del Invierno', d: 'La Reina del Norte teje el cielo.', epico: 1, m: 2, jefe: ['lyra_hielo', 3.9, -1.35, -4.2, .3, .5], bruma: '#3a6a9c', luz: { hemi: ['#d8f2ff', '#26406a', .65], key: ['#f2fbff', 1.15], rim: ['#7dffd8', 2.3], ped: ['#52749a', '#6a8db2', '#84a6c8'], filo: '#eafcff' }, pol: ['nieve', '#ffffff'], meta: boss('lyra_hielo', 'Ysolde') },
    ignar: { n: 'Vuelo de Ignar', d: 'La montaña se abrió y salió el dragón.', epico: 1, m: 3, jefe: ['dragon', 4.6, -2.3, -7.4, .75], bruma: '#7a1e10', luz: { hemi: ['#ffb89a', '#2a0c0c', .6], key: ['#ffe0c4', 1.2], rim: ['#ff5a1e', 2.8], ped: ['#40302f', '#53403c', '#664f48'], filo: '#ffb45a' }, pol: ['sube', '#ff8a3a'], meta: boss('dragon', 'Ignar') },
    eclipse: { n: 'Corona del Eclipse', d: 'El sol se cerró como un ojo.', epico: 1, m: 4, luz: { hemi: ['#d8a8c8', '#1a0c1c', .6], key: ['#ffe6da', 1.15], rim: ['#ff8a4a', 2.7], ped: ['#3a2a3c', '#4a374c', '#5a455c'], filo: '#ffc89a' }, pol: ['sube', '#ff9a6a'], meta: () => [['Despierta un arma oculta', ocultas(), 1]] },
    astral: { n: 'Mar de Estrellas', d: 'La forja llega hasta donde nacen los soles.', epico: 1, m: 5, luz: { hemi: ['#cfc4ff', '#14123a', .65], key: ['#f4f0ff', 1.15], rim: ['#7aa8ff', 2.5], ped: ['#3a3a70', '#4b4b88', '#5e5ea0'], filo: '#ffe9a8' }, pol: ['sube', '#cfe0ff'], meta: () => [['Legendarias forjadas', HAZ.datos().leg, 3]] },
  };
  const avance = k => L[k].meta().map(([n, a, b]) => [n, Math.min(a, b), b]), gano = k => k === 'plaza' || !!(S.own && S.own['fondo:' + k]) || (G.prueba && k) || false;
  const actual = () => L[S.o.fondo] && gano(S.o.fondo) ? S.o.fondo : 'plaza';

  // ---------- el ocaso, pintado en lienzo ----------
  function ocaso() {
    const t = tex(...(GFX.movil ? [1024, 576] : [2048, 1152]), (g, w, h) => {
      let sd = 11; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
      const fx = w * .4, fy = h * .66;   // el foco de luz queda detrás del personaje
      const gr = g.createLinearGradient(0, 0, 0, h);
      [[0, '#05060f'], [.22, '#0c1030'], [.42, '#221a44'], [.55, '#4a2a48'], [.62, '#9a5a3c'], [.665, '#f0b060'], [.69, '#a8603a'], [.75, '#3a2230'], [.88, '#140c16'], [1, '#07050a']].forEach(([k, c]) => gr.addColorStop(k, c));
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      // estrellas arriba
      for (let i = 0; i < 420; i++) { const y = rn() * h * .5, a = (1 - y / (h * .5)) * (.25 + rn() * .75), r = rn() < .06 ? 1.8 : .9;
        g.fillStyle = `rgba(${220 + rn() * 35 | 0},${220 + rn() * 35 | 0},255,${a})`; g.beginPath(); g.arc(rn() * w, y, r, 0, 6.283); g.fill() }
      // resplandor grande detrás del héroe
      let q = g.createRadialGradient(fx, fy, 0, fx, fy, w * .55); q.addColorStop(0, 'rgba(255,214,140,.85)'); q.addColorStop(.12, 'rgba(255,170,90,.45)'); q.addColorStop(.4, 'rgba(160,80,110,.18)'); q.addColorStop(1, 'rgba(40,20,60,0)');
      g.globalCompositeOperation = 'lighter'; g.fillStyle = q; g.fillRect(0, 0, w, h);
      // rayos de luz (dios-rayos) que se abren hacia arriba
      for (let i = 0; i < 26; i++) { const a = -Math.PI / 2 + (rn() - .5) * 2.6, sp = .012 + rn() * .05, L = h * (.7 + rn() * .6);
        const rg = g.createRadialGradient(fx, fy, 0, fx, fy, L); rg.addColorStop(0, `rgba(255,220,160,${.1 + rn() * .14})`); rg.addColorStop(1, 'rgba(255,200,140,0)');
        g.fillStyle = rg; g.beginPath(); g.moveTo(fx, fy); g.arc(fx, fy, L, a - sp, a + sp); g.closePath(); g.fill() }
      g.globalCompositeOperation = 'source-over';
      // bancos de nubes: masa oscura violeta con el borde de abajo encendido en oro cerca del horizonte
      const nube = (x, y, s, osc, luz) => { for (let k = 0; k < 14; k++) { const cx = x + (rn() - .5) * s * 3.2, cy = y + (rn() - .5) * s * .35, r = s * (.35 + rn() * .55);
        let c = g.createRadialGradient(cx, cy, 0, cx, cy, r); c.addColorStop(0, `rgba(${osc},.7)`); c.addColorStop(.6, `rgba(${osc},.35)`); c.addColorStop(1, `rgba(${osc},0)`);
        g.fillStyle = c; g.beginPath(); g.ellipse(cx, cy, r * 2.2, r * .42, 0, 0, 6.283); g.fill();
        if (luz > 0) { g.globalCompositeOperation = 'lighter'; c = g.createRadialGradient(cx, cy + r * .35, 0, cx, cy + r * .35, r * .9); c.addColorStop(0, `rgba(255,170,90,${luz})`); c.addColorStop(1, 'rgba(255,150,80,0)');
          g.fillStyle = c; g.beginPath(); g.ellipse(cx, cy + r * .3, r * 1.4, r * .35, 0, 0, 6.283); g.fill(); g.globalCompositeOperation = 'source-over' } } };
      for (let i = 0; i < 7; i++) nube(rn() * w, h * (.12 + rn() * .14), 26 + rn() * 30, '30,26,60', 0);
      for (let i = 0; i < 12; i++) { const x = rn() * w; nube(x, h * (.36 + rn() * .14), 60 + rn() * 70, '48,30,64', .16 * Math.max(0, 1 - Math.abs(x - fx) / w * 1.6)) }
      for (let i = 0; i < 16; i++) { const x = rn() * w; nube(x, h * (.56 + rn() * .07), 50 + rn() * 60, '86,44,60', .35 * Math.max(0, 1 - Math.abs(x - fx) / w * 1.4)) }
      // montañas lejanas y la ciudadela en silueta sobre el horizonte
      const hz = h * .672;
      const sierra = (y0, amp, col, n) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, h); let y = y0; for (let x = 0; x <= w; x += w / n) { y = y0 - amp * (.3 + rn() * .7) * (1 - .55 * Math.exp(-Math.pow((x - fx) / (w * .12), 2))); g.lineTo(x, y) } g.lineTo(w, h); g.closePath(); g.fill() };
      sierra(hz + 6, 46, '#3a2236', 34); sierra(hz + 18, 30, '#22142a', 52);
      const torre = (x, bw, th, col) => { g.fillStyle = col; g.fillRect(x - bw / 2, hz - th, bw, th + 40); g.beginPath(); g.moveTo(x - bw * .65, hz - th); g.lineTo(x, hz - th - bw * 2.2); g.lineTo(x + bw * .65, hz - th); g.fill();
        g.fillStyle = 'rgba(255,190,100,.85)'; for (let k = 0; k < 3; k++) if (rn() < .7) g.fillRect(x - 1.5, hz - th * (.3 + k * .22), 3, 5) };
      [[.08, 18, 120], [.12, 26, 190], [.15, 16, 140], [.185, 30, 240], [.22, 20, 150], [.26, 14, 100]].forEach(([u, bw, th]) => torre(w * u, bw, th, '#1a0f1e'));
      [[.7, 16, 110], [.74, 28, 200], [.78, 18, 150], [.83, 24, 170], [.87, 14, 95]].forEach(([u, bw, th]) => torre(w * u, bw, th, '#1a0f1e'));
      g.fillStyle = '#1a0f1e'; g.fillRect(w * .06, hz - 60, w * .22, 70); g.fillRect(w * .69, hz - 55, w * .2, 65);
      // bruma dorada sobre el horizonte
      q = g.createLinearGradient(0, hz - 40, 0, hz + 60); q.addColorStop(0, 'rgba(255,180,110,0)'); q.addColorStop(.5, 'rgba(255,180,110,.28)'); q.addColorStop(1, 'rgba(255,180,110,0)'); g.fillStyle = q; g.fillRect(0, hz - 40, w, 100);
      // suelo: abismo oscuro con reflejo cálido bajo el foco
      q = g.createLinearGradient(0, hz + 30, 0, h); q.addColorStop(0, 'rgba(10,6,14,.6)'); q.addColorStop(1, 'rgba(4,3,6,1)'); g.fillStyle = q; g.fillRect(0, hz + 30, w, h);
      q = g.createRadialGradient(fx, hz + 40, 0, fx, hz + 40, w * .3); q.addColorStop(0, 'rgba(255,170,90,.22)'); q.addColorStop(1, 'rgba(255,170,90,0)'); g.globalCompositeOperation = 'lighter'; g.fillStyle = q; g.fillRect(0, hz, w, h - hz); g.globalCompositeOperation = 'source-over';
      // viñeta
      q = g.createRadialGradient(fx, h * .55, h * .35, fx, h * .55, w * .75); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(0,0,0,.75)'); g.fillStyle = q; g.fillRect(0, 0, w, h);
    }); t.generateMipmaps = false; t.minFilter = T.LinearFilter; return t }

  // ---------- cielos vivos ----------
  const FR = `varying vec2 u;uniform float t,modo,asp,mezc;uniform vec2 foco;uniform sampler2D img;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<OCT;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
float astros(vec2 p,float d){vec2 g=floor(p*d),f=fract(p*d)-.5;float r=h(g);vec2 o=vec2(h(g+7.),h(g+3.))-.5;float b=step(.86,r)*smoothstep(.1,.0,length(f-o*.7));return b*(.5+.5*sin(t*(1.+r*3.)+r*40.));}
float sierra(float x,float e,float s){return fb(vec2(x*e+s,s*3.))*.5+n(vec2(x*e*4.,s))*.06;}
void main(){ vec2 p=(u-foco)*vec2(asp,1.);vec3 c;float y=u.y;
 if(modo<.5){ vec2 q=u-.5;float ai=16./9.;q*=asp>ai?vec2(1.,ai/asp):vec2(asp/ai,1.);q*=.95;q.x+=sin(t*.07)*.012;c=texture2D(img,q+.5).rgb; }
 else if(modo<1.5){ float g=smoothstep(-.1,1.1,y);c=mix(vec3(.01,.07,.13),vec3(.07,.46,.58),g*g);float a=atan(p.x-.15,1.5-p.y);float r=fb(vec2(a*9.,t*.12))*.7+n(vec2(a*26.,t*.2))*.3;c+=vec3(.35,.85,.9)*smoothstep(.42,.85,r)*smoothstep(-.3,1.,y)*.75;
   float w=fb(p*3.+vec2(t*.05,-t*.08));c+=vec3(.1,.4,.45)*pow(w,3.)*1.4;for(float i=0.;i<3.;i++){float s=sierra(p.x+i*.7,1.6+i,i+2.)-.1-i*.13;c=mix(c,mix(vec3(.02,.2,.28),vec3(.01,.06,.1),i/2.),smoothstep(.0,.015,s-y));} c+=vec3(.2,.9,1.)*exp(-length(p*vec2(1.,1.3))*3.)*.3; }
 else if(modo<2.5){ c=mix(vec3(.08,.22,.36),vec3(.02,.04,.14),smoothstep(.1,.9,y));c+=vec3(.9,.95,1.)*(astros(p,16.)+astros(p+3.,28.)*.6)*smoothstep(.3,.7,y);
   for(float i=0.;i<4.;i++){float x=p.x*1.3+i*.6,b=.46+i*.1+fb(vec2(x*1.2+t*.05,i*4.+t*.03))*.42-.16,d=y-b;float r=.55+.45*n(vec2(x*22.+fb(vec2(x*2.,t*.1))*9.,t*.35+i));float v=smoothstep(-.015,.03,d)*exp(-max(d,0.)*(5.5-i*.5))*r;c+=mix(vec3(.12,1.,.62),vec3(.55,.3,1.),clamp(d*3.2+i*.14,0.,1.))*v*(.72-i*.09);}
   for(float i=0.;i<3.;i++){float s=sierra(p.x+i*1.3,1.8+i*.6,i+5.)+.14-i*.12,k=smoothstep(.0,.006,s-y);float e=sierra(p.x+i*1.3+.02,1.8+i*.6,i+5.)+.14-i*.12,lu=smoothstep(-.02,.02,e-s+(fb(vec2(p.x*7.,y*9.+i))-.5)*.025);vec3 m=mix(vec3(.13,.27,.46),vec3(.5,.74,.9),lu*.75+.12)*(.5+i*.18);m=mix(m,vec3(.2,.6,.62),.18);c=mix(c,m*mix(1.,.55,smoothstep(0.,.4,s-y)),k);} }
 else if(modo<3.5){ float f=fb(p*2.2+vec2(t*.09,-t*.03)),g=fb(p*4.+f*2.-vec2(t*.07,t*.05));c=mix(vec3(.1,.02,.04),vec3(.62,.16,.06),smoothstep(.3,.75,f));c+=vec3(1.,.5,.14)*pow(g,3.)*1.5*smoothstep(1.,.1,y);c+=vec3(1.,.42,.1)*exp(-abs(y-.26)*5.)*.75;
   float ra=step(.972,n(vec2(floor(t*7.),3.)));float rx=p.x-.45+(fb(vec2(y*6.,floor(t*7.)))-.5)*.5;c+=vec3(1.,.75,.6)*ra*(exp(-abs(rx)*90.)*1.6+.16)*smoothstep(.3,.45,y);
   for(float i=0.;i<3.;i++){float s=sierra(p.x+i*.9,2.2+i,i+9.)+.1-i*.13;float k=smoothstep(.0,.008,s-y);vec3 m=mix(vec3(.2,.05,.05),vec3(.06,.02,.03),i/2.);float ve=abs(fb(vec2(p.x*3.+i*4.,y*6.-t*.03))-.5);m+=vec3(1.,.34,.06)*(smoothstep(.02,.0,ve)*.9+smoothstep(.09,.0,ve)*.3)*smoothstep(.0,.06,s-y)*(.4+i*.3);m+=vec3(.9,.28,.06)*smoothstep(.02,.0,s-y)*.5;c=mix(c,m,k);} }
 else if(modo<4.5){ vec2 e=p-vec2(0.,.16);float r=length(e),a=atan(e.y,e.x),R0=.235;c=mix(vec3(.34,.1,.17),vec3(.05,.02,.09),smoothstep(0.,1.,y));c+=vec3(1.,.9,.85)*(astros(p,18.)+astros(p+5.,30.)*.5)*smoothstep(.25,.6,y);
   float co=fb(vec2(a*2.2+10.,r*3.-t*.12))*.6+n(vec2(abs(a)*9.,t*.16))*.4;float d=max(r-R0,0.);c+=vec3(1.,.52,.24)*exp(-d*(9.-co*6.))*(.5+co)*1.1;c+=vec3(1.,.9,.74)*exp(-d*42.)*1.5;c+=vec3(1.,.95,.85)*exp(-length(e-vec2(.17,.165))*20.)*1.6;c=mix(vec3(.025,.008,.03),c,smoothstep(R0-.004,R0+.003,r));
   for(float i=0.;i<4.;i++){float s=.28-i*.09+fb(vec2(p.x*(2.+i)+t*(.03+i*.015),i*7.))*.18-.06;float k=smoothstep(.0,.07,s-y);c=mix(c,mix(vec3(.62,.24,.24),vec3(.12,.04,.11),i/3.)+vec3(1.,.5,.25)*smoothstep(.07,.0,abs(s-y))*.28*exp(-abs(p.x)*1.3),k*.9);} }
 else if(modo<5.5){ vec2 e=p-vec2(0.,.1);e=mat2(.94,-.34,.34,.94)*e;e.y*=1.9;float r=length(e),a=atan(e.y,e.x);float s=sin(a*2.-log(r+.06)*4.6+t*.1);float g=fb(e*5.+vec2(cos(t*.05),sin(t*.05)))*1.1;c=mix(vec3(.09,.05,.24),vec3(.015,.02,.09),smoothstep(.0,1.,length(p)));float n1=fb(p*2.+4.+t*.015);c+=vec3(.3,.12,.55)*pow(n1,2.)*.9+vec3(.05,.32,.55)*pow(fb(p*2.6-3.),3.)*1.4;
   float br=smoothstep(-.1,1.,s+g*.9-.55)*exp(-r*2.1);c+=mix(vec3(1.,.82,.6),vec3(.42,.52,1.),smoothstep(.04,.55,r))*br*1.15;c+=vec3(1.,.93,.8)*exp(-r*9.)*1.3;c+=vec3(1.)*(astros(p,13.)*1.3+astros(p+2.,24.)+astros(p+9.,40.)*.7);
   for(float i=0.;i<3.;i++){float q=fract(t*.07+i*.37),o=floor(t*.07+i*.37);vec2 m=p-vec2(1.1-q*3.2+h(vec2(o,i)),.75-q*1.1-h(vec2(i,o))*.3);m=mat2(.94,-.33,.33,.94)*m;c+=vec3(.8,.9,1.)*smoothstep(.0035,.0,abs(m.y))*smoothstep(.3,.0,m.x)*step(0.,m.x)*smoothstep(0.,.1,q)*smoothstep(.6,.3,q)*1.4;} }
 else { float f=fb(p*2.+vec2(t*.04,-t*.02));c=mix(vec3(.02,.06,.06),vec3(.07,.26,.2),smoothstep(.2,.8,y)*.6+f*.5);c+=vec3(.3,1.,.65)*exp(-length(p*vec2(.9,1.)-vec2(0.,.2))*3.2)*.5;
   for(float i=0.;i<3.;i++){float z=1.5+i*.8,x=(p.x+sin(t*.05)*.01*i)*z*.72+.5,q=abs(fract(x)-.5);float col=smoothstep(.36,.375,q);float arc=step(.94-i*.12,y+.18*sqrt(max(0.,1.-pow(q/.37,2.)))*-1.+.1);float k=max(col,arc)*step(.1+i*.0,1.);vec3 m=mix(vec3(.02,.05,.05),vec3(.07,.2,.17),i/2.);m+=vec3(.2,.7,.48)*smoothstep(.39,.365,q)*col*.25;if(i<.5)c=mix(c,m,k*.0);else c=mix(c,m,k*(.5+.2*i));}
   c+=vec3(.2,.75,.5)*pow(fb(vec2(p.x*2.-t*.06,y*3.)),2.)*smoothstep(.55,.0,y)*.8; }
 float vg=length((u-vec2(foco.x,.5))*vec2(asp*.62,.9));c*=1.-smoothstep(.45,1.25,vg)*(modo<.5?.28:.6);
 gl_FragColor=vec4(c,1.); }`;
  let Q = null, K = '', jefe = null, tk = 0, pol = null, bru = [], luz = null;
  const uni = () => ({ t: { value: 0 }, modo: { value: 0 }, asp: { value: 16 / 9 }, mezc: { value: 0 }, foco: { value: new T.Vector2(.4, .5) }, img: { value: null } });
  const matF = u => marca(new T.ShaderMaterial({ uniforms: u, defines: { OCT: GFX.movil ? 3 : 5 }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,1.,1.);}', fragmentShader: FR, depthTest: false, depthWrite: false }));
  function crea(E) { Q = new T.Mesh(new T.PlaneGeometry(2, 2), matF(uni())); Q.frustumCulled = false; Q.renderOrder = -99; E.sc.add(Q); E.sc.background = null;
    const nt = tex(256, 128, g => { const r = azarN(4); for (let i = 0; i < 26; i++) { const x = 40 + r() * 176, y = 50 + r() * 36, s = 20 + r() * 32, q = g.createRadialGradient(x, y, 0, x, y, s); q.addColorStop(0, 'rgba(255,255,255,.3)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 128) } });
    for (let i = 0; i < 9; i++) { const s = new T.Sprite(marca(new T.SpriteMaterial({ map: nt, transparent: true, depthWrite: false, opacity: .55, fog: false }))); s.position.set(-4 + i * 1, -.1 + (i % 2) * .35, -3.4 + (i % 3) * .5); s.scale.set(4.2, 1.9, 1); s.userData.x = s.position.x; s.visible = false; E.sc.add(s); bru.push(s) } }
  const TX = {}; function imagen(k) { const F0 = L[k]; if (TX[k]) return Promise.resolve(TX[k]); if (F0.pinta) return Promise.resolve(TX[k] = F0.pinta());
    return new Promise(r => { const im = new Image(); im.onload = () => { const t = new T.CanvasTexture((() => { const c = document.createElement('canvas'); c.width = 1600; c.height = 900; const g = c.getContext('2d'); g.filter = 'blur(2.5px) brightness(1.04)'; g.drawImage(im, -12, -8, 1624, 916); return c })()); t.generateMipmaps = false; t.minFilter = T.LinearFilter; r(TX[k] = t) }; im.onerror = () => r(null); im.src = 'arte/carga' + F0.img + '.jpg?v=3' }) }
  const MUEVE = { sube: (d, v) => { if (d.x == null) { d.x = SALAS.rnd(-3.2, 3.2); d.z = SALAS.rnd(-3, 1) } v[0] = d.x + Math.sin(d.u * 5 + d.s * 20) * .25; v[1] = -.2 + d.u * 3.6; v[2] = d.z }, nieve: (d, v) => { if (d.x == null) { d.x = SALAS.rnd(-4, 4); d.z = SALAS.rnd(-3.4, 1.6) } v[0] = d.x + Math.sin(d.u * 5 + d.s * 20) * .4; v[1] = 4 - d.u * 4.6; v[2] = d.z }, viento: (d, v) => { if (d.x == null) { d.x = SALAS.rnd(-.2, 3.4); d.z = SALAS.rnd(-3, 1) } v[0] = -4.5 + d.u * 9; v[1] = d.x + Math.sin(d.u * 7 + d.s * 9) * .25; v[2] = d.z } };
  // pone el fondo k (o el elegido) en el estudio del héroe
  function monta(E, k) {
    k = k || actual(); if (!Q) crea(E); if (k === K) return; K = k; const F0 = L[k], U = Q.material.uniforms, me = ++tk, Z = F0.luz; U.modo.value = F0.m || 0;
    if (!F0.m) imagen(k).then(t => { if (me === tk && t) U.img.value = t });
    E.hemi.color.copy(lin(Z.hemi[0])); E.hemi.groundColor.copy(lin(Z.hemi[1])); E.hemi.intensity = Z.hemi[2]; E.key.color.copy(lin(Z.key[0])); E.key.intensity = Z.key[1]; E.rim.color.copy(lin(Z.rim[0])); E.rim.intensity = Z.rim[1] * .7; E.rim2.color.copy(lin(Z.rim[0])); E.rim2.intensity = Z.rim[1];
    E.ped.slice(0, 3).forEach((m, i) => m.material.color.copy(lin(Z.ped[i]))); E.ped.slice(3).forEach(m => m.material.color.copy(lin(Z.filo)));
    if (pol) E.sc.remove(pol.o); pol = polvo(E.sc, GFX.movil ? 40 : 90, F0.pol[1], F0.pol[0] === 'nieve' ? .075 : .06, F0.pol[0] === 'viento' ? 5 : 8, MUEVE[F0.pol[0]]); pol.k = F0.epico ? 1 : .7;
    bru.forEach(s => { s.visible = !!F0.jefe; if (F0.jefe) s.material.color.copy(lin(F0.bruma)) }); E.sc.fog = F0.jefe ? new T.Fog(0, 7.5, 21) : null; if (F0.jefe) E.sc.fog.color.copy(lin(F0.bruma));
    if (jefe) { E.sc.remove(jefe.g); sueltaChar(jefe.g) } jefe = null;
    if (F0.jefe) MOBGLB.make(F0.jefe[0]).then(m => { if (me !== tk) return; const g = new T.Group(); g.add(m.g); m.play('idle'); m.update(.1); m.g.updateMatrixWorld(true); const b = new T.Box3().setFromObject(m.g), al = b.max.y - b.min.y; m.g.scale.multiplyScalar(F0.jefe[1] / Math.max(.1, al)); g.position.set(F0.jefe[2], -.5, F0.jefe[3]); g.rotation.y = F0.jefe[4]; g.userData = { m, n: 0, a: 4 + Math.random() * 4 }; g.traverse(q => { if (q.isMesh) { q.castShadow = q.receiveShadow = false; const z = F0.jefe[5]; if (z && q.material && q.material.color) { q.material = q.material.clone(); q.material.color.multiplyScalar(z) } } }); E.sc.add(g); jefe = { g, m } }).catch(e => console.warn('fondo', e));
  }
  function anda(dt, t, cx, cy) { if (!Q) return; const U = Q.material.uniforms; U.t.value = t + 40; U.asp.value = innerWidth / innerHeight; U.foco.value.set(cx / innerWidth, 1 - cy / innerHeight); if (pol) pol.tick(dt);
    bru.forEach((s, i) => { if (s.visible) s.position.x = s.userData.x + Math.sin(t * .22 + i) * .5 });
    if (jefe) { const u = jefe.g.userData; jefe.m.update(dt); u.n = Math.min(1, u.n + dt * .8); jefe.g.position.y = -2 + 1.5 * EZ.o(u.n); u.a -= dt; if (u.a < 0) { u.a = 9 + Math.random() * 7; const d = jefe.m.play(jefe.m.has('skill') ? 'skill' : 'attack', { once: true, fade: .35 }); setTimeout(() => { if (jefe) jefe.m.play('idle', { fade: .4 }) }, Math.max(.3, d - .35) * 1000) } } }
  // miniaturas: los cielos vivos se dibujan una vez en chico
  const MI = {}; function mini(k) { const F0 = L[k]; if (F0.img) return `arte/carga${F0.img}.jpg?v=3`; if (MI[k]) return MI[k]; if (F0.pinta) { const i = (TX[k] || (TX[k] = F0.pinta())).image, c = document.createElement('canvas'); c.width = 256; c.height = 144; c.getContext('2d').drawImage(i, 0, 0, 256, 144); return MI[k] = c.toDataURL('image/jpeg', .85) }
    const u = uni(), w = 256, h0 = 144, rt = new T.WebGLRenderTarget(w, h0), sc = new T.Scene(), m = new T.Mesh(new T.PlaneGeometry(2, 2), matF(u)), px = new Uint8Array(w * h0 * 4), v = R.getRenderTarget(); m.frustumCulled = false; sc.add(m); u.modo.value = F0.m; u.t.value = 52; u.foco.value.set(.5, .5); R.setRenderTarget(rt); R.render(sc, new T.Camera()); R.readRenderTargetPixels(rt, 0, 0, w, h0, px); R.setRenderTarget(v); rt.dispose();
    const c = document.createElement('canvas'); c.width = w; c.height = h0; const g = c.getContext('2d'), d = g.createImageData(w, h0); for (let y = 0; y < h0; y++) d.data.set(px.subarray((h0 - 1 - y) * w * 4, (h0 - y) * w * 4), y * w * 4); g.putImageData(d, 0, 0); return MI[k] = c.toDataURL('image/jpeg', .85) }
  // se entregan solos al cumplir la meta; quedan marcados como nuevos hasta que los mires
  function revisa() { if (!S || !G.started) return; S.own = S.own || {}; for (const k in L) if (k !== 'plaza' && !S.own['fondo:' + k] && avance(k).every(([, a, b]) => a >= b)) { S.own['fondo:' + k] = 1; (S.fnv = S.fnv || {})[k] = 1; toast('Ganaste un fondo: ' + L[k].n); log('Nuevo fondo para tu Equipo: ' + L[k].n + '.', 'sys'); save() } }
  setInterval(() => { try { revisa() } catch (e) { console.warn('fondos', e) } }, 3000);
  function elige(k) { if (gano(k)) { S.o.fondo = k; save() } }
  return { lista: L, gano, avance, actual, monta, anda, mini, elige, revisa, get puesto() { return K } };
})();
