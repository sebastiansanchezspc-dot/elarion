// emblemas.js — una ilustración propia por habilidad (ARTE.md §4c). Diseño original de Elarion.
// Cada emblema es una escena pequeña: fondo con luz del elemento, sujeto con volumen (degradados de material),
// contorno de tinta, brillos y el efecto que cuenta qué hace la habilidad. Nada se reutiliza tal cual entre dos habilidades.
const EMBLEMA = (() => {
  // paletas de material: [luz, claro, medio, sombra]
  const PAL = {
    acero: ['#ffffff', '#d4dcea', '#7584a0', '#262d40'], oro: ['#fffbe6', '#ffd970', '#c4861e', '#4a2e06'],
    fuego: ['#fffbd0', '#ffc43a', '#ee561c', '#5a0e04'], hielo: ['#ffffff', '#c4f2ff', '#4aa6e6', '#0e2e66'],
    luz: ['#ffffff', '#fff3b0', '#f2b43a', '#6a3e06'], sombra: ['#efe2ff', '#a476ff', '#4a2296', '#12052a'],
    ki: ['#f2fffb', '#8cf5dc', '#1fae98', '#06322e'], sangre: ['#ffd6cc', '#ff5a46', '#a6121c', '#300306'],
    vida: ['#f6ffe2', '#a4ea6c', '#3a9a3a', '#0c3410'], viento: ['#ffffff', '#d6fff4', '#6fd2c4', '#14505e'],
    cuero: ['#ffe6c4', '#c88e4a', '#7a4a1e', '#2a1604'], madera: ['#f2dcac', '#b8864a', '#6a4218', '#261504'],
    piedra: ['#f2eee6', '#b8ae9c', '#6a6252', '#24201a'], arcano: ['#f6ecff', '#cc9eff', '#6a3ad8', '#1a0848'],
    tiempo: ['#fffbea', '#f2da92', '#9a8656', '#2a2616'], rayo: ['#ffffff', '#fff6a0', '#ffcf1e', '#6a4a00'],
    bestia: ['#fff0de', '#e6ae76', '#8a5830', '#2a1808'], noche: ['#e6f0ff', '#8fb0ff', '#2c4a9a', '#070c26'],
    hueso: ['#ffffff', '#efe6d0', '#a8987a', '#3a3222'], espectro: ['#f0ffff', '#9ef4ff', '#3aa8d8', '#0a2a4a'],
  };
  // ARTE.md §4d "cristal": el sujeto es vidrio esmerilado blanco (apenas teñido), sin contorno de tinta ni rayos;
  // el elemento vive en el fondo de vidrio oscuro. Limpio, moderno, legible a 40 px.
  const K = 'stroke="rgba(8,10,26,.85)" stroke-width="1.15" stroke-linejoin="round" stroke-linecap="round"';
  // materiales: metal pulido con bandas de reflejo, orgánicos mates, energía con núcleo brillante
  const MET = { acero: 1, oro: 1, tiempo: 1 }, ORG = { cuero: 1, madera: 1, hueso: 1, bestia: 1, piedra: 1 };
  const hx = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), mix = (a, b, t) => '#' + hx(a).map((v, i) => Math.round(v + (hx(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
  let uid = 0;

  function build(draw, fit) {
    const id = 'em' + (++uid), defs = new Map();
    const F = (pal, dir) => { const key = pal + (dir || 'd'); if (!defs.has(key)) { const p = PAL[pal] || PAL.acero, d = { v: '0 0 0 1', h: '0 0 1 0', d: '0 0 1 1', u: '0 1 0 0', hr: '1 0 0 0', dr: '1 1 0 0' }[dir || 'd'].split(' ');
      const st = MET[pal] ? [[0, p[0]], [.14, p[1]], [.32, p[2]], [.46, p[0]], [.56, p[1]], [.72, p[3]], [.88, p[2]], [1, p[1]]]
        : ORG[pal] ? [[0, p[0]], [.22, p[1]], [.62, p[2]], [1, p[3]]]
        : [[0, p[0]], [.28, p[1]], [.72, p[2]], [1, mix(p[2], p[3], .6)]];
      defs.set(key, `<linearGradient id="${id}${key}" x1="${d[0]}" y1="${d[1]}" x2="${d[2]}" y2="${d[3]}">${st.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`) } return `url(#${id}${key})` };
    const GEM = col => { const key = 'gm' + col.slice(1); if (!defs.has(key)) defs.set(key, `<radialGradient id="${id}${key}" cx=".36" cy=".32" r=".78"><stop offset="0" stop-color="${mix(col, '#ffffff', .8)}"/><stop offset=".3" stop-color="${mix(col, '#ffffff', .2)}"/><stop offset=".7" stop-color="${col}"/><stop offset="1" stop-color="${mix(col, '#000000', .7)}"/></radialGradient>`); return `url(#${id}${key})` };
    const R = pal => { const key = 'r' + pal; if (!defs.has(key)) { const p = PAL[pal];
      defs.set(key, `<radialGradient id="${id}${key}"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="${mix(p[1], '#ffffff', .5)}" stop-opacity=".7"/><stop offset="1" stop-color="${p[1]}" stop-opacity="0"/></radialGradient>`) } return `url(#${id}${key})` };
    const BG = pal => { const key = 'bg' + pal; if (!defs.has(key)) { const p = PAL[pal];
      /* 2026-12-17: fondo vivo del elemento con luz detrás del sujeto (antes vidrio casi negro: todos los íconos se veían iguales) */
      defs.set(key, `<radialGradient id="${id}${key}" cx=".5" cy=".42" r=".78"><stop offset="0" stop-color="${mix(p[1], p[2], .3)}"/><stop offset=".42" stop-color="${mix(p[2], p[1], .08)}"/><stop offset="1" stop-color="${mix(p[3], p[2], .22)}"/></radialGradient>`) } return `url(#${id}${key})` };
    defs.set('blur', `<filter id="${id}b" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="3"/></filter>`);
    defs.set('gloss', `<linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`);
    const INK = /^#0a0d1a$/i;
    const H = {
      F, R, K,
      sh: (d, fill, x) => `<path d="${d}" fill="${fill}" ${K} ${x || ''}/>`,
      hl: (d, o, w) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="${w || 1.3}" stroke-linecap="round" opacity="${(o || .75) * .9}"/>`,
      // gema tallada: degradado radial, facetas, destello y un leve resplandor propio
      gem: (x, y, r, col) => `<circle cx="${x}" cy="${y}" r="${r * 1.9}" fill="${col}" opacity=".3" filter="url(#${id}b)"/><circle cx="${x}" cy="${y}" r="${r}" fill="${GEM(col)}" stroke="rgba(0,0,0,.7)" stroke-width=".6"/>` +
        `<path d="M${x - r * .62} ${y}L${x} ${y - r * .62}L${x + r * .62} ${y}L${x} ${y + r * .62}Z" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="${Math.max(.3, r * .12)}"/><circle cx="${x - r * .36}" cy="${y - r * .38}" r="${r * .26}" fill="#fff"/>`,
      // remache de metal
      rivet: (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r || 1}" fill="${F('acero')}" stroke="rgba(0,0,0,.65)" stroke-width=".4"/><circle cx="${x - (r || 1) * .3}" cy="${y - (r || 1) * .3}" r="${(r || 1) * .35}" fill="#fff" opacity=".85"/>`,
      // grabado: surco oscuro con su filo de luz debajo
      grab: (d, w) => `<path d="${d}" fill="none" stroke="rgba(0,0,0,.6)" stroke-width="${w || .7}" stroke-linecap="round"/><path d="${d}" transform="translate(.35 .45)" fill="none" stroke="#fff" stroke-opacity=".32" stroke-width="${(w || .7) * .7}" stroke-linecap="round"/>`,
      // envoltura de cuero en diagonal (puños, mangos)
      wrap: (x0, x1, y0, y1, step) => { let o = ''; for (let y = y0; y < y1 - .5; y += step || 1.9) o += `<path d="M${x0} ${y + 1}L${x1} ${y}" stroke="#160a02" stroke-width=".9" opacity=".8"/><path d="M${x0} ${y + 1.7}L${x1} ${y + .7}" stroke="#ffe2b8" stroke-width=".45" opacity=".5"/>`; return o },
      // las líneas de tinta gruesas eran contornos de caricatura: se van; las finas quedan como detalle grabado
      ln: (d, col, w, o) => INK.test(col) && (w || 2) > 3 ? '' : `<path d="${d}" fill="none" stroke="${INK.test(col) ? 'rgba(20,28,48,.55)' : col}" stroke-width="${w || 2}" stroke-linecap="round" stroke-linejoin="round" opacity="${(o || 1) * (INK.test(col) ? .8 : .9)}"/>`,
      glow: s => `<g filter="url(#${id}b)" opacity=".45">${s}</g>${s}`,
      halo: s => `<g filter="url(#${id}b)" opacity=".32">${s}</g>`,
      T: (tr, s) => `<g transform="${tr}">${s}</g>`,
      spark: (x, y, r, col) => { r *= .6; const d = `M${x} ${y - r}Q${x + r * .12} ${y - r * .12} ${x + r} ${y}Q${x + r * .12} ${y + r * .12} ${x} ${y + r}Q${x - r * .12} ${y + r * .12} ${x - r} ${y}Q${x - r * .12} ${y - r * .12} ${x} ${y - r}Z`;
        return `<path d="${d}" fill="#fff" opacity=".85"/>` },
      dots: (n, col, seed, area) => { let s = seed || 3, o = ''; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; const a = area || [6, 6, 58, 58];
        for (let i = 0; i < Math.ceil(n / 2); i++) o += `<circle cx="${(a[0] + r() * (a[2] - a[0])).toFixed(1)}" cy="${(a[1] + r() * (a[3] - a[1])).toFixed(1)}" r="${(.4 + r() * .6).toFixed(1)}" fill="#fff" opacity="${(.2 + r() * .25).toFixed(2)}"/>`; return o },
      rays: (cx, cy, r1, r2, n, col, w, o, a0) => { let d = ''; for (let i = 0; i < n; i++) { const a = (a0 || 0) + i * Math.PI * 2 / n; d += `M${(cx + Math.cos(a) * r1).toFixed(1)} ${(cy + Math.sin(a) * r1).toFixed(1)}L${(cx + Math.cos(a) * r2).toFixed(1)} ${(cy + Math.sin(a) * r2).toFixed(1)}` }
        return `<path d="${d}" stroke="#fff" stroke-width=".6" stroke-linecap="round" opacity="${Math.min(.16, (o || .5) * .3)}"/>` },
      bg: (pal, extra) => `<rect width="64" height="64" fill="${BG(pal)}"/><path d="M32 30L8 -6H24ZM32 30L44 -6H58ZM32 30L70 8V26ZM32 30L-6 14V34Z" fill="#fff" opacity=".1"/>${extra || ''}<!--bg-->`,
    };
    let body = draw(H);
    // área segura: el sujeto se escala hacia el centro para que nada toque el canto del círculo
    if (fit && body.includes('<!--bg-->')) { const [b, rest] = body.split('<!--bg-->'); body = b + `<g transform="translate(32 ${32 + (fit[1] || 0)}) scale(${fit[0]}) translate(-32 -32)">${rest}</g>`; }
    // cuadrado y completo: la forma la pone el CSS. Va como imagen suelta para que sus degradados no dependan de otro dibujo de la página
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="128" height="128"><defs>${[...defs.values()].join('')}</defs>${body}<rect width="64" height="26" fill="url(#${id}g)"/></svg>`;
    return `<img class="ic em" alt="" draggable="false" src="data:image/svg+xml,${encodeURIComponent(svg)}">`;
  }

  // ---------- piezas con volumen (coordenadas locales, eje vertical, centro x=32) ----------
  // espada: hoja biselada con canal y runa, guarda de gavilanes curvos con gema, puño de cuero trenzado, pomo con gema
  const sword = (H, metal = 'acero', hilt = 'oro', gem = '#d8263a') =>
    H.sh('M32 3L36.4 9.5V40.5H27.6V9.5Z', H.F(metal, 'h')) + '<path d="M32 3L36.4 9.5V40.5H32Z" fill="#000" opacity=".26"/>' +
    '<path d="M32 3L27.6 9.5V40.5H29V10.3Z" fill="#fff" opacity=".38"/>' + '<path d="M31.1 12H32.9V35.5L32 37L31.1 35.5Z" fill="#0a0e1c" opacity=".45"/>' + H.hl('M31.4 12.5V35', .9, .45) +
    H.grab('M30.2 31L32 29.2L33.8 31L32 32.8Z', .55) + H.hl('M28.4 11V39', .7, .4) +
    H.sh('M16.5 41.2Q19 38.6 24 40.2Q28 39.4 32 39.8Q36 39.4 40 40.2Q45 38.6 47.5 41.2Q46.6 44.6 43.4 43.6Q38 42.8 32 44.6Q26 42.8 20.6 43.6Q17.4 44.6 16.5 41.2Z', H.F(hilt, 'v')) +
    H.grab('M21 42Q25.5 41 29.5 41.6M34.5 41.6Q38.5 41 43 42', .5) + H.hl('M19 40.6Q23 39.6 27 40.6', .8, .6) +
    `<circle cx="16.4" cy="41.9" r="1.8" fill="${H.F(hilt)}" ${H.K}/><circle cx="47.6" cy="41.9" r="1.8" fill="${H.F(hilt)}" ${H.K}/>` + H.gem(32, 42, 2.5, gem) +
    H.sh('M29.7 44.4H34.3V54.2H29.7Z', H.F('cuero', 'h')) + H.wrap(29.7, 34.3, 44.6, 54) +
    H.sh('M28.6 53.8H35.4V56H28.6Z', H.F(hilt, 'v')) + H.sh('M32 55.6Q36.4 56.8 36 59.8Q35.2 62.8 32 62.8Q28.8 62.8 28 59.8Q27.6 56.8 32 55.6Z', H.F(hilt)) + H.gem(32, 59.4, 1.5, gem);
  // daga: hoja con lomo y filo, guarda en ala, puño trenzado, pomo de bola
  const dagger = (H, metal = 'acero', hilt = 'oro') =>
    H.sh('M32 10Q35.8 15 35.4 21V38H28.6V18Q28.8 13.6 32 10Z', H.F(metal, 'h')) + '<path d="M32 10Q35.8 15 35.4 21V38H32Z" fill="#000" opacity=".26"/>' + H.hl('M29.6 17V37', .8, .45) +
    '<path d="M31.4 18H32.6V34L32 35L31.4 34Z" fill="#0a0e1c" opacity=".4"/>' +
    H.sh('M21.5 37.6Q26 39 32 38.4Q38 39 42.5 37.6L40 42Q36 41 32 41.6Q28 41 24 42Z', H.F(hilt, 'v')) + H.gem(32, 39.9, 1.7, '#2f8fe0') +
    H.sh('M30 41.6H34V50H30Z', H.F('cuero', 'h')) + H.wrap(30, 34, 41.8, 49.6, 1.7) +
    `<circle cx="32" cy="52.6" r="2.8" fill="${H.F(hilt)}" ${H.K}/>` + '<circle cx="31.1" cy="51.7" r=".8" fill="#fff" opacity=".9"/>';
  // hacha: cabeza de media luna con filo afilado brillante, grabados y gema; mango veteado con tiras de cuero
  const axe = (H, metal = 'acero') =>
    H.sh('M30.2 8H33.8V59H30.2Z', H.F('madera', 'h')) + H.ln('M31.3 36Q31.7 46 31.1 57M32.8 38Q32.4 48 32.9 56', '#2a1604', .5, .55) + H.wrap(30.2, 33.8, 42, 53, 2.2) +
    H.sh('M29.6 58.4H34.4L33.8 62H30.2Z', H.F(metal, 'v')) +
    H.sh('M30.5 14L22 17.6L17.5 22L22 26.4L30.5 30Z', H.F(metal, 'v')) + H.hl('M28 15.6L21 18.6', .7, .6) +
    H.sh('M33.5 11Q46 5.5 54.5 10Q58.5 22 54.5 34Q46 38.5 33.5 33Z', H.F(metal)) + '<path d="M51.6 8.8Q58.6 22 51.6 35.2L54.5 34Q58.5 22 54.5 10Z" fill="#fff" opacity=".5"/>' +
    '<path d="M33.5 22H56V34Q46 38.5 33.5 33Z" fill="#000" opacity=".2"/>' + H.grab('M37.5 14.6Q44 12.6 48.5 15.6M37.5 29.4Q44 31.4 48.5 28.4', .6) +
    H.grab('M43.5 19.5L46.5 22L43.5 24.5L40.5 22Z', .55) +
    H.sh('M29.2 10.4H34.8V33.6H29.2Z', H.F(metal, 'h')) + H.rivet(32, 14, 1.1) + H.rivet(32, 30, 1.1) + H.gem(32, 22, 1.9, '#2f8fe0');
  // flecha: punta ancha con barbas y bisel, atadura, plumas con barbillas, culatín
  const arrow = (H, fl = 'sangre') =>
    H.sh('M31.1 13H33.3V57H31.1Z', H.F('madera', 'h')) +
    H.sh('M32.2 1.5L39 14.5L35 13.2L32.2 17L29.4 13.2L25.4 14.5Z', H.F('acero', 'h')) + '<path d="M32.2 1.5L39 14.5L35 13.2L32.2 17Z" fill="#000" opacity=".25"/>' + H.hl('M32.2 4V15', .9, .5) +
    H.ln('M30.9 17.6L33.5 16.9M30.9 19.1L33.5 18.4M30.9 20.6L33.5 19.9', '#2a1604', .7, .85) +
    H.sh('M31 41.5L23.4 47.2L22.4 57L31 51.4Z', H.F(fl, 'v')) + H.sh('M33.4 41.5L41 47.2L42 57L33.4 51.4Z', H.F(fl, 'v')) +
    H.ln('M30.6 44L24.2 49M30.6 46.6L23.6 51.8M30.6 49.2L23 54.6M33.8 44L40.2 49M33.8 46.6L40.8 51.8M33.8 49.2L41.4 54.6', '#000', .4, .35) +
    H.sh('M30.6 56.6H33.8V60.5L32.2 59L30.6 60.5Z', H.F('hueso', 'v'));
  // escudo de lágrima: canto de acero remachado, campo, sombra del lado derecho
  const heater = (H, f) => H.sh('M32 4L54 11.5V30Q54 49 32 60Q10 49 10 30V11.5Z', H.F('acero', 'h')) + H.sh('M32 8.4L50 14.6V30Q50 46 32 55.4Q14 46 14 30V14.6Z', f) +
    '<path d="M32 8.4L50 14.6V30Q50 46 32 55.4Z" fill="#000" opacity=".16"/>' + H.hl('M13.4 13.4L31 7.4', .9, 1) +
    [[32, 6.2], [21, 9.6], [43, 9.6], [12, 19], [52, 19], [12.3, 32], [51.7, 32], [18, 46.5], [46, 46.5], [32, 57.8]].map(([x, y]) => H.rivet(x, y, .95)).join('');
  // guantelete: cuero o energía con placas de acero remachadas en los nudillos y manopla con banda y gema
  const fist = (H, m = 'cuero', wr = 'acero') => H.sh('M15 27Q15 20 21 20H43Q49 20 49 27V40Q49 49 40 51H24Q15 49 15 40Z', H.F(m)) +
    H.ln('M23.5 20.5V31M32 20.5V31M40.5 20.5V31', '#0a0d1a', 1.1, .7) +
    [19.3, 27.8, 36.2, 44.7].map(c => `<rect x="${c - 3.6}" y="21" width="7.2" height="6.4" rx="2.2" fill="${H.F(wr, 'v')}" ${H.K}/>` + H.rivet(c, 24.2, .8)).join('') +
    H.sh('M15 34Q25 31.5 30 37Q28 42 17 41.5Z', H.F(m, 'v')) + H.sh('M17.5 35.4Q23 34 26.5 36.6Q25 39 18.5 39Z', H.F(wr, 'v')) +
    H.sh('M18 50H46L47.4 61.5H16.6Z', H.F(wr, 'v')) + H.sh('M17.4 54H46.6V56.6H17.4Z', H.F('oro', 'v')) + H.gem(32, 55.3, 2, '#2f8fe0') +
    H.rivet(21.5, 52, .9) + H.rivet(42.5, 52, .9) + H.rivet(21.5, 59, .9) + H.rivet(42.5, 59, .9);
  // llama en tres capas: exterior, cuerpo y núcleo blanco, con lenguas
  const flame = (H, pal = 'fuego', core) => H.sh('M32 4C40 14 50 22 50 36C50 49 42 58 32 58C22 58 14 49 14 36C14 27 19 21 23 15C24 23 27 27 30 27C28 19 29 11 32 4Z', H.F(pal, 'u')) +
    '<path d="M32 15C38 23 44.5 29 44.5 39C44.5 49.5 39 55.5 32 55.5C25 55.5 19.5 49.5 19.5 39C19.5 33 22.5 28.5 25.5 24C26.5 29 28.5 32 30.8 32C29.8 26 30 20 32 15Z" fill="#fff" opacity=".22"/>' +
    `<path d="M32 30C37 36 41 40 41 45C41 51 37 54 32 54C27 54 23 51 23 45C23 40 28 36 32 30Z" fill="${core || '#fff6c4'}"/>` + '<path d="M32 38C34.5 41 36 43 36 46C36 49 34 51 32 51C30 51 28 49 28 46C28 43 30 41 32 38Z" fill="#fff"/>' +
    H.hl('M20 30Q19 40 24 48', .55, 1.2) + H.ln('M44 22Q47 17 45.5 12M18.5 24Q16 19 18 15', '#ffd36a', 1, .7);
  const palm = (H, m) => H.sh('M20 60V38Q16 33 14 26Q13 22 16.5 22Q19 22 21 27L23 31V12Q23 9 26 9Q29 9 29 12V27V8Q29 5 32 5Q35 5 35 8V27V10Q35 7 38 7Q41 7 41 10V28V15Q41 12 44 12Q47 12 47 15V38Q47 50 42 60Z', H.F(m || 'cuero', 'h')) +
    H.ln('M29 26V13M35 26V11M41 27V16', '#0a0d1a', 1, .45) + H.hl('M25 12V27M31 9V25', .6, 1);
  const eye = (H, iris, pupilSlit) => H.sh('M6 32Q32 8 58 32Q32 56 6 32Z', H.F('hueso', 'v')) + `<circle cx="32" cy="32" r="11" fill="${H.F(iris, 'v')}" ${H.K}/>` +
    (pupilSlit ? '<path d="M32 22Q35.5 32 32 42Q28.5 32 32 22Z" fill="#0a0d1a"/>' : '<circle cx="32" cy="32" r="4.6" fill="#0a0d1a"/>') + '<circle cx="28.5" cy="28" r="2.4" fill="#fff" opacity=".9"/>';
  const wing = (H, pal, flip) => H.T(flip ? 'translate(64 0) scale(-1 1)' : '', H.sh('M30 34Q20 14 4 12Q8 18 7 22Q12 22 14 25Q8 27 7 31Q13 30 16 33Q11 36 11 40Q18 37 22 39Q20 43 21 46Q27 41 30 34Z', H.F(pal || 'luz', 'd')) +
    H.ln('M27 32Q18 22 9 16M25 35Q17 29 11 27M24 37Q19 35 14 36', '#0a0d1a', .9, .45) + H.hl('M8 14Q18 16 26 28', .7, 1.1));
  const skull = H => H.sh('M32 8Q50 8 50 26Q50 34 45 38V45H40V49H24V45H19V38Q14 34 14 26Q14 8 32 8Z', H.F('hueso', 'v')) +
    H.sh('M20 26Q20 22 25 22Q29 22 29 27Q29 31 24.5 31Q20 31 20 26Z', '#120a1c') + H.sh('M35 27Q35 22 39 22Q44 22 44 26Q44 31 39.5 31Q35 31 35 27Z', '#120a1c') +
    H.sh('M32 32L35 38H29Z', '#120a1c') + H.ln('M28 45V49M32 45V49M36 45V49', '#0a0d1a', 1.2, .9) + H.hl('M22 13Q28 10 34 10.5', .8, 1.4) +
    H.grab('M38 9.5L36.6 14.5L39.4 17.5L38.2 21', .6) + '<path d="M14.6 28Q17 36 21 37.5L19 38.2Q15 35 14.6 28ZM49.4 28Q47 36 43 37.5L45 38.2Q49 35 49.4 28Z" fill="#000" opacity=".25"/>' +
    '<circle cx="24.5" cy="26.5" r="1.3" fill="#ff5a46" opacity=".85"/><circle cx="39.5" cy="26.5" r="1.3" fill="#ff5a46" opacity=".85"/>';
  const crack = (H, x, y, s, col) => H.ln(`M${x} ${y}l${-6 * s} ${3 * s}l${-3 * s} ${5 * s}M${x} ${y}l${7 * s} ${2 * s}l${4 * s} ${4 * s}M${x} ${y}l${1 * s} ${6 * s}`, col || '#0a0d1a', 1.4, .85);
  const stone = (H, pal) => H.sh('M14 18L24 10H42L52 20L50 44L38 54H22L12 42Z', H.F(pal || 'piedra'));
  const swoosh = (H, col, w, o) => H.ln('M8 44Q20 52 36 46Q50 40 56 26', col, w || 3, o || .9);

  // ---------- un emblema por habilidad ----------
  const E = {
    // Guardián
    'Tajo Firme': H => H.bg('acero') + H.glow(H.ln('M10 50Q30 8 58 14', '#fff6d6', 4, .95)) + H.ln('M14 50Q31 15 54 17', '#ffd06a', 1.6, .9) +
      H.T('rotate(38 32 32) translate(0 2)', sword(H, 'acero', 'oro')) + H.spark(51, 15, 6, '#ffd06a') + H.dots(8, '#fff3c0', 5, [34, 6, 60, 30]),
    'Muralla': H => H.bg('piedra', H.ln('M0 22H64M0 36H64M0 50H64M14 8V22M38 8V22M26 22V36M50 22V36M14 36V50M38 36V50', '#000', 1.2, .35)) +
      H.T('translate(32 33) scale(.9) translate(-32 -32)', heater(H, H.F('acero', 'v')) + H.sh('M32 15L43 19V30Q43 40 32 47Q21 40 21 30V19Z', H.F('oro', 'v')) +
      `<circle cx="32" cy="30" r="5" fill="${H.F('acero')}" ${H.K}/>`) + H.spark(12, 18, 5, '#fff') + H.spark(53, 44, 4, '#ffe8a0'),
    'Torbellino': H => H.bg('viento', H.halo(`<circle cx="32" cy="32" r="18" fill="none" stroke="#fff" stroke-width="3" opacity=".7"/>`)) +
      H.ln('M32 8A24 24 0 0 1 56 32', '#fff', 3.4, .9) + H.ln('M56 32A24 24 0 0 1 32 56', '#d6fff4', 2.4, .7) + H.ln('M32 56A24 24 0 0 1 8 32', '#fff', 3.4, .9) + H.ln('M8 32A24 24 0 0 1 32 8', '#d6fff4', 2.4, .7) +
      H.ln('M10 20Q32 2 54 20', '#fff', 5, .35) + H.ln('M54 44Q32 62 10 44', '#fff', 5, .35) + H.T('rotate(-35 32 32) translate(32 32) scale(.98) translate(-32 -32)', sword(H, 'acero', 'oro')) + H.dots(14, '#fff', 9),
    // Arcanista
    'Saeta Ígnea': H => H.bg('fuego', H.dots(14, '#ffd36a', 4)) + H.halo('<path d="M6 58L40 24" stroke="#ff9a2a" stroke-width="14" stroke-linecap="round"/>') +
      H.ln('M8 56L36 28', '#ffd36a', 7, .85) + H.ln('M12 52L36 28', '#fff6c4', 3, 1) + H.T('translate(42 22) rotate(45) scale(.46) translate(-32 -32)', flame(H)) + H.spark(46, 18, 7, '#fff3a0'),
    'Nova Gélida': H => H.bg('hielo', H.rays(32, 32, 10, 30, 16, '#fff', 1, .45)) + H.halo('<circle cx="32" cy="32" r="10" fill="#c4f2ff"/>') +
      [0, 45, 90, 135, 180, 225, 270, 315].map((a, i) => H.T(`rotate(${a} 32 32)`, H.sh(i % 2 ? 'M32 32L35 20L32 9L29 20Z' : 'M32 32L36 18L32 3L28 18Z', H.F('hielo', 'h')) + H.hl('M32 8V24', .7, .8))).join('') +
      `<circle cx="32" cy="32" r="5" fill="#fff" ${H.K}/>` + H.ln('M8 48Q32 60 56 48', '#c4f2ff', 1.5, .7),
    'Lluvia Estelar': H => H.bg('arcano', H.dots(22, '#fff', 11)) + H.halo('<ellipse cx="30" cy="54" rx="20" ry="5" fill="#cc9eff"/>') +
      [[46, 12, 1], [30, 22, .8], [18, 34, .65]].map(([x, y, s]) => H.ln(`M${x + 16 * s} ${y - 14 * s}L${x} ${y}`, '#e6d0ff', 5 * s, .55) + H.ln(`M${x + 14 * s} ${y - 12 * s}L${x} ${y}`, '#fff', 2 * s, .95) +
        H.T(`translate(${x} ${y}) scale(${s})`, H.sh('M0 -8L2.4 -2.4L8 0L2.4 2.4L0 8L-2.4 2.4L-8 0L-2.4 -2.4Z', H.F('luz')))).join('') + H.spark(30, 53, 6, '#cc9eff'),
    // Rastreador
    'Doble Flecha': H => H.bg('vida', H.ln('M2 40L20 40M4 48L18 48M8 24L22 24', '#fff', 1.4, .45)) +
      H.T('rotate(62 32 32) translate(-7 0) scale(.86)', arrow(H, 'sangre')) + H.T('rotate(62 32 32) translate(8 6) scale(.86)', arrow(H, 'oro')) + H.spark(55, 22, 4, '#fff'),
    'Salto Ágil': H => H.bg('viento', H.halo('<ellipse cx="22" cy="54" rx="14" ry="3.5" fill="#d6c4a0"/>')) + H.ln('M8 54Q20 20 50 12', '#fff', 2.4, .8) + H.ln('M14 56Q26 30 52 22', '#d6fff4', 1.6, .6) +
      H.T('translate(36 26) rotate(-18) scale(.72) translate(-21 -24)', H.sh('M8 4H24V26L34 30Q40 32 40 38V42H2V30Q8 28 8 22Z', H.F('cuero', 'v')) + H.sh('M2 38H40V44H2Z', H.F('madera', 'v')) + H.hl('M11 6V24', .6, 1.2) +
      H.sh('M24 10Q34 2 44 4Q38 8 36 12Q42 12 46 14Q38 16 26 16Z', H.F('viento', 'd'))) + H.dots(10, '#e8d8b0', 3, [8, 46, 34, 58]),
    'Diluvio de Flechas': H => H.bg('vida', '<path d="M0 0H64V18Q32 26 0 18Z" fill="#0a2a10" opacity=".5"/>') + H.halo('<ellipse cx="32" cy="55" rx="24" ry="5" fill="#ffd06a"/>') +
      [[16, 14], [28, 22], [40, 12], [50, 24], [22, 34], [36, 36]].map(([x, y], i) => H.T(`translate(${x} ${y}) rotate(${195 + (i % 3) * 4}) scale(.42) translate(-32 -32)`, arrow(H, i % 2 ? 'oro' : 'sangre'))).join('') +
      H.ln('M10 55Q32 62 54 55', '#fff', 1.4, .7),
    // Clérigo
    'Luz Sagrada': H => H.bg('luz', H.rays(32, 54, 6, 40, 14, '#fff', 1.4, .35, Math.PI)) + H.halo('<path d="M24 0H40L44 54H20Z" fill="#fff6c4"/>') +
      '<path d="M27 0H37L40 54H24Z" fill="#fff" opacity=".85"/>' + H.halo('<ellipse cx="32" cy="54" rx="18" ry="5" fill="#ffd970"/>') + `<ellipse cx="32" cy="54" rx="12" ry="3" fill="#fff"/>` +
      `<ellipse cx="32" cy="16" rx="11" ry="3.4" fill="none" stroke="${H.F('oro', 'h')}" stroke-width="3.2"/>` + H.spark(14, 40, 4) + H.spark(50, 36, 3.4),
    'Sanación': H => H.bg('vida', H.dots(16, '#e6ffc0', 7, [8, 4, 56, 40])) + H.halo('<circle cx="32" cy="20" r="13" fill="#d6ffb0"/>') +
      H.sh('M28 8H36V16H44V24H36V32H28V24H20V16H28Z', H.F('vida', 'v')) + H.hl('M29.5 10V15M21.5 17.5H27', .9, 1.3) +
      H.T('translate(32 40) scale(.62) translate(-32 -30)', palm(H, 'cuero')) + H.T('translate(10 44) rotate(-30)', H.sh('M0 0Q6 -8 12 0Q6 6 0 0Z', H.F('vida'))) + H.T('translate(46 48) rotate(20)', H.sh('M0 0Q6 -8 12 0Q6 6 0 0Z', H.F('vida'))),
    'Bendición': H => H.bg('luz', H.rays(32, 30, 8, 32, 12, '#fff', 1.2, .4)) + wing(H, 'luz') + wing(H, 'luz', 1) +
      H.halo('<circle cx="32" cy="30" r="8" fill="#fff6c4"/>') + H.sh('M32 20L34.8 27.2L42 30L34.8 32.8L32 40L29.2 32.8L22 30L29.2 27.2Z', H.F('oro')) +
      `<ellipse cx="32" cy="13" rx="8" ry="2.6" fill="none" stroke="${H.F('oro', 'h')}" stroke-width="2.6"/>`,
    // Luchador
    'Ráfaga de Puños': H => H.bg('fuego', H.rays(48, 22, 8, 26, 10, '#fff3c0', 1.6, .55)) +
      `<g opacity=".3">${H.T('translate(-16 10) scale(.8)', fist(H))}</g><g opacity=".55">${H.T('translate(-6 6) scale(.85)', fist(H))}</g>` + H.T('translate(8 0) scale(.85)', fist(H)) + H.spark(50, 16, 7, '#ffc43a'),
    'Postura del Roble': H => H.bg('vida', H.halo('<circle cx="32" cy="24" r="20" fill="#a4ea6c" opacity=".6"/>')) +
      H.sh('M28 34H36L37 50Q44 54 50 54H14Q20 54 27 50Z', H.F('madera', 'h')) + H.ln('M30 38V50M34 40V48', '#261504', 1, .6) +
      H.sh('M32 6Q42 4 46 12Q54 13 53 22Q58 28 52 34Q50 40 42 38Q36 42 30 38Q22 42 17 36Q8 34 11 26Q8 18 16 15Q20 6 32 6Z', H.F('vida', 'v')) +
      H.hl('M18 15Q24 9 32 9', .7, 1.4) + H.ln('M22 24Q26 22 28 26M36 18Q40 16 42 20M40 30Q44 28 46 31', '#0c3410', 1, .5) + H.ln('M6 56H58', '#3a2a14', 2, .8),
    'Palma de Ki': H => H.bg('ki', H.rays(32, 22, 10, 30, 16, '#f2fffb', 1, .35)) + H.T('translate(32 44) scale(.7) translate(-32 -32)', palm(H, 'cuero')) +
      H.halo('<circle cx="32" cy="20" r="12" fill="#8cf5dc"/>') + `<circle cx="32" cy="20" r="8" fill="${H.R('ki')}"/>` + '<circle cx="32" cy="20" r="4.5" fill="#fff"/>' +
      [[14, 14], [50, 14], [32, 4]].map(([x, y]) => H.halo(`<circle cx="${x}" cy="${y}" r="3.4" fill="#8cf5dc"/>`) + `<circle cx="${x}" cy="${y}" r="2.4" fill="#f2fffb" ${H.K}/>`).join(''),
    // Paladín
    'Juicio Sagrado': H => H.bg('luz', '<path d="M0 50Q32 44 64 50V64H0Z" fill="#3a2406" opacity=".6"/>') + H.halo('<path d="M22 0H42L40 48H24Z" fill="#fff3b0"/>') + '<path d="M27 0H37L36 46H28Z" fill="#fff" opacity=".8"/>' +
      H.T('rotate(180 32 30) translate(0 -2)', sword(H, 'acero', 'oro', '#4aa6e6')) + crack(H, 32, 52, 1.3, '#2a1804') + H.spark(16, 22, 4) + H.spark(48, 30, 3.5),
    'Aura de Fe': H => H.bg('oro', H.halo('<circle cx="32" cy="32" r="26" fill="none" stroke="#ffd970" stroke-width="5"/>') + H.dots(14, '#fff6c4', 21)) +
      H.T('translate(32 33) scale(.78) translate(-32 -32)', heater(H, H.F('acero', 'v')) + H.sh('M28.5 14H35.5V25H45V32H35.5V48H28.5V32H19V25H28.5Z', H.F('oro', 'v')) + H.hl('M30 16V24', .9, 1)) +
      `<circle cx="32" cy="32" r="28" fill="none" stroke="#fff3b0" stroke-width="1" stroke-dasharray="2 4" opacity=".8"/>`,
    // Berserker
    'Furia Sangrienta': H => H.bg('sangre', H.halo(flame(H, 'sangre', '#ffb0a0'))) + `<g opacity=".55">${flame(H, 'sangre', '#ffd0c4')}</g>` +
      H.T('rotate(-30 32 34) translate(32 34) scale(.66) translate(-32 -32)', axe(H, 'acero')) +
      [[12, 40], [52, 44], [20, 54]].map(([x, y]) => H.sh(`M${x} ${y - 4}Q${x + 3} ${y + 1} ${x} ${y + 3}Q${x - 3} ${y + 1} ${x} ${y - 4}Z`, H.F('sangre', 'v'))).join(''),
    'Hachazo Sísmico': H => H.bg('piedra', '<path d="M0 46L64 42V64H0Z" fill="#24201a" opacity=".7"/>') + H.halo('<ellipse cx="34" cy="46" rx="16" ry="4" fill="#ffc43a"/>') +
      crack(H, 34, 47, 2, '#ffc43a') + crack(H, 34, 47, 2) + H.T('translate(30 28) rotate(-48) scale(.92) translate(-32 -32)', axe(H)) +
      [[12, 34, 0], [52, 30, 1], [44, 38, 2]].map(([x, y, i]) => H.T(`translate(${x} ${y}) rotate(${i * 40})`, H.sh('M-3 -2L1 -4L4 0L1 3L-3 2Z', H.F('piedra')))).join(''),
    // Caballero Rúnico
    'Runa Explosiva': H => H.bg('arcano', H.rays(32, 32, 14, 31, 20, '#f6ecff', 1.4, .5)) + H.halo('<circle cx="32" cy="32" r="16" fill="#cc9eff"/>') +
      stone(H, 'piedra') + H.ln('M32 18V46M24 24L32 32L40 24M26 40L32 34L38 40', '#f6ecff', 3.2) + H.halo(H.ln('M32 18V46M24 24L32 32L40 24M26 40L32 34L38 40', '#cc9eff', 2)) +
      crack(H, 46, 22, .8, '#f6ecff') + H.spark(12, 14, 5, '#cc9eff') + H.spark(52, 50, 4, '#cc9eff'),
    'Espadas Espectrales': H => H.bg('espectro', H.dots(12, '#9ef4ff', 13)) +
      [-36, -18, 0, 18, 36].map((a, i) => `<g opacity="${i === 2 ? 1 : .62}">${H.T(`translate(32 58) rotate(${a}) translate(0 -27) rotate(180) scale(.6) translate(-32 -32)`, sword(H, 'espectro', 'espectro', '#fff'))}</g>`).join('') +
      H.halo('<ellipse cx="32" cy="58" rx="18" ry="3" fill="#9ef4ff"/>'),
    // Elementalista
    'Tormenta Eléctrica': H => H.bg('noche') + H.sh('M10 22Q8 12 18 12Q20 4 30 6Q38 0 44 8Q56 6 55 16Q62 20 56 26H12Q6 26 10 22Z', H.F('noche', 'v')) +
      H.hl('M16 13Q22 8 28 9', .5, 1.2) + H.glow(H.sh('M28 26L22 40H29L24 58L40 36H32L37 26Z', H.F('rayo', 'v'))) + H.glow(H.ln('M46 26L42 36L47 36L43 46', '#fff6a0', 2.2)) + H.dots(6, '#fff6a0', 17, [10, 30, 54, 58]),
    'Anillo de Fuego': H => H.bg('fuego', H.halo('<ellipse cx="32" cy="42" rx="24" ry="9" fill="#ffc43a"/>')) + '<ellipse cx="32" cy="42" rx="22" ry="7.5" fill="#5a0e04" opacity=".55"/>' +
      [[10, 40, .38], [20, 46, .44], [32, 48, .5], [44, 46, .44], [54, 40, .38], [18, 34, .32], [32, 32, .34], [46, 34, .32]].sort((a, b) => a[1] - b[1]).map(([x, y, s]) => H.T(`translate(${x} ${y}) scale(${s}) translate(-32 -56)`, flame(H))).join(''),
    // Brujo
    'Drenar Alma': H => H.bg('sombra', H.dots(12, '#a476ff', 19)) + H.T('translate(32 34) scale(.72) translate(-32 -28)', skull(H)) +
      H.halo(H.ln('M30 24Q22 14 30 6Q36 0 42 4M36 26Q46 18 44 10', '#a4ffb0', 3)) + H.ln('M30 24Q22 14 30 6Q36 0 42 4M36 26Q46 18 44 10', '#e6ffe8', 1.4) + H.spark(42, 5, 4, '#a4ffb0'),
    'Maldición': H => H.bg('sombra', H.ln('M32 6L58 52H6Z', '#a476ff', 1.6, .7) + H.ln('M32 60L6 14H58Z', '#a476ff', 1, .35)) + H.T('translate(32 32) scale(.7) translate(-32 -32)', eye(H, 'sombra', 1)) +
      [[22, 44], [42, 46], [32, 50]].map(([x, y]) => H.sh(`M${x} ${y - 3}Q${x + 2.4} ${y + 1} ${x} ${y + 4}Q${x - 2.4} ${y + 1} ${x} ${y - 3}Z`, H.F('sombra', 'v'))).join('') + H.halo('<circle cx="32" cy="32" r="3" fill="#cc9eff"/>'),
    // Cronomante
    'Detener el Tiempo': H => H.bg('tiempo', H.dots(10, '#fffbea', 23)) + `<circle cx="32" cy="32" r="22" fill="${H.F('oro', 'v')}" ${H.K}/>` + `<circle cx="32" cy="32" r="18" fill="${H.F('hueso', 'v')}" ${H.K}/>` +
      H.rays(32, 32, 14.5, 17, 12, '#2a2616', 1.4, .9) + H.ln('M32 32V19M32 32L41 36', '#0a0d1a', 2.4) + '<circle cx="32" cy="32" r="2" fill="#0a0d1a"/>' +
      H.ln('M20 22L27 28L24 34M27 28L33 26', '#4aa6e6', 1.2, .9) + H.T('translate(52 12) rotate(20)', H.sh('M0 -6L3 0L0 6L-3 0Z', H.F('hielo'))) + H.T('translate(12 50) rotate(-30)', H.sh('M0 -5L2.6 0L0 5L-2.6 0Z', H.F('hielo'))),
    'Eco Temporal': H => H.bg('arcano', H.ln('M50 14A26 26 0 0 1 54 44', '#f6ecff', 2.4, .8) + H.ln('M14 50A26 26 0 0 1 10 20', '#f6ecff', 2.4, .8) + H.sh('M54 44L48 40L57 37Z', '#f6ecff') + H.sh('M10 20L16 24L7 27Z', '#f6ecff')) +
      [-8, 0, 8].map((dx, i) => `<g opacity="${[.3, .55, 1][i]}">${H.T(`translate(${dx} 0)`, H.sh('M22 10H42V14Q42 24 34 30Q42 36 42 46V50H22V46Q22 36 30 30Q22 24 22 14Z', H.F('arcano', 'v')) + H.sh('M20 8H44V12H20ZM20 50H44V54H20Z', H.F('oro', 'v')) + '<path d="M26 44Q32 38 38 44V48H26Z" fill="#fff3b0"/>')}</g>`).join(''),
    // Francotirador
    'Tiro Perforante': H => H.bg('acero', `<circle cx="22" cy="40" r="16" fill="none" stroke="#fff" stroke-width="1" opacity=".4"/><circle cx="22" cy="40" r="10" fill="none" stroke="#fff" stroke-width="1" opacity=".5"/>`) +
      `<circle cx="24" cy="38" r="15" fill="${H.F('hueso', 'v')}" ${H.K}/><circle cx="24" cy="38" r="10.5" fill="${H.F('sangre', 'v')}" ${H.K}/><circle cx="24" cy="38" r="6" fill="${H.F('hueso', 'v')}" ${H.K}/><circle cx="24" cy="38" r="2.6" fill="#a6121c"/>` + H.T('translate(36 26) rotate(48) scale(.95) translate(-32 -30)', arrow(H, 'oro')) + H.halo('<circle cx="23" cy="38" r="4" fill="#fff"/>') + H.ln('M4 50L14 46M8 58L16 52', '#fff', 1.6, .7) + crack(H, 23, 38, .7, '#2a1604'),
    'Ojo de Halcón': H => H.bg('rayo', H.rays(32, 32, 24, 32, 24, '#fff', 1, .4)) + eye(H, 'oro', 0) +
      H.ln('M32 4V16M32 48V60M4 32H16M48 32H60', '#0a0d1a', 2, .9) + `<circle cx="32" cy="32" r="22" fill="none" stroke="#0a0d1a" stroke-width="1.6" opacity=".8"/>` +
      H.T('translate(50 52) rotate(-40)', H.sh('M0 0Q4 -10 0 -16Q-4 -10 0 0Z', H.F('bestia', 'v'))),
    // Sombra
    'Paso Sombrío': H => H.bg('sombra') + H.halo('<ellipse cx="22" cy="44" rx="16" ry="12" fill="#12052a"/>') +
      `<ellipse cx="22" cy="46" rx="15" ry="5" fill="#000" stroke="#a476ff" stroke-width="1.6"/>` + H.ln('M8 40Q14 30 10 22M18 38Q24 26 20 16M28 40Q32 30 30 24', '#a476ff', 2, .55) +
      H.T('rotate(40 40 28) translate(8 -6) scale(.9)', dagger(H, 'acero', 'sombra')) + H.spark(50, 14, 5, '#a476ff'),
    'Cuchillas Danzantes': H => H.bg('sombra', `<circle cx="32" cy="32" r="20" fill="none" stroke="#a476ff" stroke-width="1.4" stroke-dasharray="3 4" opacity=".8"/>`) +
      [0, 90, 180, 270].map(a => H.T(`rotate(${a} 32 32) translate(32 15) rotate(62) scale(.72) translate(-32 -33)`, dagger(H, 'acero', 'sombra'))).join('') +
      H.ln('M32 12A20 20 0 0 1 52 32M32 52A20 20 0 0 1 12 32', '#efe2ff', 2.4, .7) + H.halo('<circle cx="32" cy="32" r="4" fill="#a476ff"/>'),
    // Señor de Bestias
    'Llamar al Lobo': H => H.bg('noche', `<circle cx="46" cy="16" r="9" fill="${H.F('hueso', 'v')}" opacity=".95"/>` + H.dots(10, '#e6f0ff', 27, [4, 4, 60, 30])) +
      H.halo(H.sh('M14 58L18 36Q16 28 20 22L22 12L27 20Q32 18 36 20L42 14L41 24Q46 28 50 26L52 30Q48 36 40 36L36 42L40 58Z', '#8fb0ff')) +
      H.sh('M14 58L18 36Q16 28 20 22L22 12L27 20Q32 18 36 20L42 14L41 24Q46 28 50 26L52 30Q48 36 40 36L36 42L40 58Z', H.F('espectro', 'v')) + '<circle cx="31" cy="25" r="1.6" fill="#fff"/>' + H.hl('M20 24Q22 18 24 16', .7, 1.2),
    'Rugido Salvaje': H => H.bg('bestia', H.ln('M42 14Q52 22 42 30M46 8Q60 22 46 36M50 4Q66 22 50 42', '#fff0de', 1.6, .6)) +
      H.sh('M24 30Q32 26 38 32Q42 40 36 46Q30 50 22 46Q16 40 24 30Z', H.F('bestia', 'v')) +
      [[16, 22], [24, 16], [33, 16], [40, 22]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="4" ry="5" fill="${H.F('bestia', 'v')}" ${H.K}/>`).join('') +
      H.glow(H.ln('M12 58L22 50M20 60L30 51M28 61L37 53', '#ff5a46', 2.4)),
    // Sumo Sacerdote
    'Exorcismo': H => H.bg('luz', H.rays(32, 32, 20, 32, 16, '#fff', 1.6, .4)) + `<circle cx="32" cy="32" r="20" fill="none" stroke="${H.F('oro', 'h')}" stroke-width="2.4"/>` +
      `<circle cx="32" cy="32" r="16" fill="none" stroke="#fff3b0" stroke-width="1" stroke-dasharray="1.5 2.5"/>` + H.ln('M32 14L47 41H17Z', '#fff3b0', 1.2, .8) +
      H.halo('<path d="M29 12H35V26H44V32H35V52H29V32H20V26H29Z" fill="#fff6c4"/>') + H.sh('M29 12H35V26H44V32H35V52H29V32H20V26H29Z', H.F('oro', 'v')) +
      H.ln('M8 54Q10 46 6 40M56 54Q54 46 58 40', '#4a2296', 2, .5),
    'Gran Sanación': H => H.bg('vida', H.rays(32, 30, 12, 32, 20, '#f6ffe2', 1.4, .45)) + H.halo('<circle cx="32" cy="30" r="18" fill="#d6ffb0"/>') +
      H.sh('M27 10H37V24H51V34H37V50H27V34H13V24H27Z', H.F('vida', 'v')) + H.hl('M29 12V22M15 26H25', .9, 1.4) + H.sh('M30 26H34V30H38V34H34V38H30V34H26V30H30Z', '#fff') +
      [[10, 12], [54, 14], [12, 50], [52, 48]].map(([x, y]) => H.sh(`M${x - 1.4} ${y - 4}H${x + 1.4}V${y - 1.4}H${x + 4}V${y + 1.4}H${x + 1.4}V${y + 4}H${x - 1.4}V${y + 1.4}H${x - 4}V${y - 1.4}H${x - 1.4}Z`, H.F('luz'))).join(''),
    // Monje
    'Puño de Hierro': H => H.bg('acero', H.rays(46, 20, 6, 22, 12, '#fff', 1.6, .55)) + H.T('rotate(-20 32 34) translate(-2 2)', fist(H, 'acero', 'oro')) +
      H.ln('M18 26H30M18 30H30', '#fff', .8, .5) + H.spark(48, 18, 8, '#ffd970'),
    'Palma Celestial': H => H.bg('ki', ['18', '25', '31'].map((r, i) => `<circle cx="32" cy="30" r="${r}" fill="none" stroke="#f2fffb" stroke-width="${2.2 - i * .5}" opacity="${.85 - i * .22}"/>`).join('')) +
      H.T('translate(32 34) scale(.78) translate(-32 -34)', palm(H, 'cuero')) + H.halo('<circle cx="32" cy="30" r="6" fill="#8cf5dc"/>') +
      H.sh('M6 56Q10 50 16 52Q20 46 26 50Q30 48 32 54H6Z', H.F('hueso', 'v')) + H.sh('M58 58Q54 52 48 54Q44 50 40 54H58Z', H.F('hueso', 'v')),
    // Oráculo
    'Juicio Estelar': H => H.bg('arcano', H.dots(18, '#fff', 31)) + H.halo('<path d="M27 26H37L40 64H24Z" fill="#f6ecff"/>') +
      H.ln('M14 12L26 8L38 14L50 10M26 8L32 22L38 14', '#cc9eff', 1.2, .9) + [[14, 12], [26, 8], [38, 14], [50, 10]].map(([x, y]) => H.spark(x, y, 2.6, '#cc9eff')).join('') +
      H.sh('M32 14L35.5 22.5L44 24L37.5 30L39.5 38.5L32 34L24.5 38.5L26.5 30L20 24L28.5 22.5Z', H.F('luz')) + H.halo('<ellipse cx="32" cy="58" rx="16" ry="4" fill="#cc9eff"/>'),
    'Visión del Destino': H => H.bg('arcano', H.rays(32, 30, 20, 32, 12, '#f6ecff', 1, .4)) +
      H.sh('M20 50H44L40 58H24Z', H.F('oro', 'v')) + `<circle cx="32" cy="30" r="19" fill="${H.F('arcano', 'v')}" ${H.K} opacity=".95"/>` +
      H.T('translate(32 30) scale(.48) translate(-32 -32)', eye(H, 'arcano', 1)) + H.dots(8, '#fff', 37, [16, 14, 48, 46]) + H.hl('M18 24Q20 16 28 12', .8, 2),
    // Campeón
    'Combo del Tigre': H => H.bg('fuego', H.ln('M4 14Q20 18 26 30M2 30Q14 32 20 40M60 22Q50 26 46 34', '#2a0802', 3.4, .55)) +
      H.T('translate(6 6) scale(.72)', fist(H, 'cuero', 'oro')) + H.glow(H.ln('M36 10L58 34M40 6L62 30M33 16L54 40', '#fff6c4', 2.4)) + H.spark(52, 46, 5, '#ffc43a'),
    'Puño del Vacío': H => H.bg('sombra', `<circle cx="40" cy="26" r="20" fill="none" stroke="#a476ff" stroke-width="1.4" opacity=".7"/><circle cx="40" cy="26" r="15" fill="none" stroke="#efe2ff" stroke-width=".8" opacity=".6"/>`) +
      H.halo('<circle cx="40" cy="26" r="11" fill="#a476ff"/>') + '<circle cx="40" cy="26" r="9" fill="#000"/>' + H.ln('M31 26Q40 20 49 26', '#efe2ff', 1, .8) +
      H.T('translate(2 18) scale(.62)', fist(H, 'sombra', 'acero')) + H.dots(10, '#efe2ff', 41, [24, 8, 60, 46]),
    // Danzante del Viento
    'Patada Ciclón': H => H.bg('viento') + H.ln('M14 12H50M18 22H46M22 32H42M26 42H38M29 50H35', '#fff', 3, .85) + H.halo(H.ln('M16 16Q32 22 48 16M20 26Q32 32 44 26M24 36Q32 40 40 36', '#d6fff4', 2.4)) +
      H.T('translate(42 36) rotate(-35) scale(.6) translate(-21 -24)', H.sh('M8 4H24V26L34 30Q40 32 40 38V42H2V30Q8 28 8 22Z', H.F('cuero', 'v')) + H.sh('M2 38H40V44H2Z', H.F('madera', 'v'))) + H.spark(14, 52, 4),
    'Paso del Viento': H => H.bg('viento', H.ln('M2 24Q22 18 40 26Q52 32 62 26M2 38Q20 34 34 40Q48 46 62 40M6 50Q22 48 32 52', '#fff', 1.8, .7)) +
      H.T('rotate(40 32 32)', H.sh('M32 4Q42 14 40 34Q38 48 32 60Q26 48 24 34Q22 14 32 4Z', H.F('viento', 'h')) + H.ln('M32 8V58', '#14505e', 1.2, .8) +
      H.ln('M32 18L38 14M32 26L39 22M32 34L39 30M32 18L26 14M32 26L25 22M32 34L25 30', '#14505e', .8, .6) + H.hl('M28 14Q26 24 27 34', .8, 1.2)) + H.dots(8, '#fff', 43),
    // Puño del Dragón Celeste
    'Dragón Ascendente': H => H.bg('ki', H.halo('<ellipse cx="32" cy="56" rx="18" ry="4" fill="#8cf5dc"/>') + H.dots(12, '#f2fffb', 47)) +
      H.halo(H.ln('M24 58Q8 44 22 34Q38 26 30 16Q26 8 36 4', '#8cf5dc', 10)) + H.ln('M24 58Q8 44 22 34Q38 26 30 16Q26 8 36 4', '#0a0d1a', 9) + H.ln('M24 58Q8 44 22 34Q38 26 30 16Q26 8 36 4', H.F('ki', 'h'), 6.4) +
      H.ln('M20 50l2 -2M17 42l2.4 -1M22 35l2 1M31 26l2 1M30 17l2.4 0', '#06322e', 1.2, .9) +
      H.sh('M36 4L46 2L50 8L44 12L38 10Z', H.F('oro')) + H.ln('M46 3Q54 0 58 6M48 8Q56 10 58 16', '#fff6c4', 1.2) + '<circle cx="45" cy="6" r="1.1" fill="#0a0d1a"/>' + H.spark(52, 22, 4, '#8cf5dc'),
    'Ojos del Dragón': H => H.bg('oro', [[10, 12], [20, 8], [44, 8], [54, 12], [8, 52], [56, 52], [16, 58], [48, 58]].map(([x, y]) => `<path d="M${x - 5} ${y}Q${x} ${y - 6} ${x + 5} ${y}Q${x} ${y + 3} ${x - 5} ${y}Z" fill="${H.F('fuego', 'v')}" ${H.K} opacity=".8"/>`).join('')) +
      H.halo('<path d="M6 32Q32 12 58 32Q32 52 6 32Z" fill="#ffc43a"/>') + eye(H, 'fuego', 1) + H.ln('M4 32Q32 6 60 32M4 32Q32 58 60 32', '#0a0d1a', 2, .9),
  };
  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  const IDX = {}; for (const k in E) IDX[norm(k)] = E[k];
  // ajustes medidos (píxeles fuera del círculo): [escala, desplazamiento vertical]
  const SAFE = {};
  [['Puño de Hierro', .8, 3], ['Hachazo Sísmico', .84, 1], ['Dragón Ascendente', .82, 1], ['Tajo Firme', .86, 0], ['Juicio Sagrado', .84, 2], ['Palma Celestial', .86, 0],
   ['Gran Sanación', .86, 0], ['Diluvio de Flechas', .88, 0], ['Bendición', .88, 1], ['Saeta Ígnea', .88, 0], ['Lluvia Estelar', .88, 0], ['Ojos del Dragón', .9, 0]].forEach(([n, k, dy]) => SAFE[norm(n)] = [k, dy]);
  const nombres = Object.keys(E);
  const CACHE = {};
  return { has: n => !!(n && IDX[norm(n)]), svg: n => CACHE[norm(n)] || (CACHE[norm(n)] = build(IDX[norm(n)], SAFE[norm(n)])), nombres,
    add: (n, f, fit) => { if (!IDX[norm(n)]) nombres.push(n); IDX[norm(n)] = f; if (fit) SAFE[norm(n)] = fit },
    piezas: { sword, dagger, axe, arrow, heater, fist, flame, palm, eye, wing, skull, crack, stone, swoosh }, PAL };
})();
