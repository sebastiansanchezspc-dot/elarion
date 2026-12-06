// glifos.js — íconos glifo de Elarion (ARTE.md §4), dibujados a mano para este juego.
// Trazo blanco limpio con relleno translúcido para dar volumen y UN acento del color del elemento.
// Reemplazan a los íconos 3D "de juguete" en menú, habilidades y botones del HUD. Los objetos de equipo siguen en 3D.
const GLIFO = (() => {
  const W = 'stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"';
  const F = `fill="rgba(255,255,255,.2)" ${W}`;      // forma principal
  const L = `fill="none" ${W}`;                        // sólo línea
  const t = (w, o) => `fill="none" stroke="#fff" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o || 1}"`;
  const A = c => `fill="${c}" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"`;   // acento relleno
  const AS = (c, w) => `fill="none" stroke="${c}" stroke-width="${w || 2.6}" stroke-linecap="round" stroke-linejoin="round"`;
  const rot = (a, s, sc) => `<g transform="rotate(${a} 24 24)${sc ? ` translate(24 24) scale(${sc}) translate(-24 -24)` : ''}">${s}</g>`;
  const star = (cx, cy, R, r, n) => { let d = ''; for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, k = i % 2 ? r : R; d += (i ? 'L' : 'M') + (cx + Math.cos(a) * k).toFixed(1) + ' ' + (cy + Math.sin(a) * k).toFixed(1) } return d + 'Z' };
  const rays = (cx, cy, r1, r2, n, a0) => Array.from({ length: n }, (_, i) => { const a = (a0 || 0) + i * Math.PI * 2 / n; return `M${(cx + Math.cos(a) * r1).toFixed(1)} ${(cy + Math.sin(a) * r1).toFixed(1)}L${(cx + Math.cos(a) * r2).toFixed(1)} ${(cy + Math.sin(a) * r2).toFixed(1)}` }).join('');

  const espada = c => `<path d="M24 3.5L28 8.5V30H20V8.5Z" ${F}/><path d="M24 10V27.5" ${t(1.2, .55)}/><path d="M13.5 31.5H34.5" ${t(3.4)}/><path d="M24 34V40.5" ${t(3.4)}/><circle cx="24" cy="44" r="2.6" ${A(c)}/>`;
  const daga = c => `<path d="M24 9L27 14V29H21V14Z" ${F}/><path d="M17 30.5H31" ${t(3.2)}/><path d="M24 33V38.5" ${t(3.2)}/><path d="M24 39.5L26.5 42L24 44.5L21.5 42Z" ${A(c)}/>`;
  const G = {
    sword: espada, dagger: daga,
    axe: c => `<path d="M13 42L32 11" ${t(3.4)}/><path d="M27 9.5Q37 3 44 12Q41.5 22 33.5 22.5Z" ${F}/><path d="M44 12Q41.5 22 33.5 22.5" ${AS(c, 3)}/><path d="M27.5 13L21 11L23 17.5" ${t(2.2)}/>`,
    hammer: c => `<path d="M12 41L29 19" ${t(3.4)}/><path d="M24.5 7.5L40.5 19.5L35 26.5L19 14.5Z" ${F}/><path d="M29 11.5L24.5 17.5M35 16L30.5 22" ${t(1.4, .6)}/><circle cx="29.8" cy="17" r="2.4" ${A(c)}/>`,
    shield: c => `<path d="M24 4.5L39.5 10V22Q39.5 35 24 43.5Q8.5 35 8.5 22V10Z" ${F}/><path d="M24 11L33.5 14.5V22Q33.5 30.5 24 36.5Z" fill="${c}" opacity=".95"/><path d="M24 11V36.5" ${t(1.6, .8)}/>`,
    arrow: c => `<path d="M9 39L35 13" ${t(2.8)}/><path d="M39.5 8.5L28.5 12L36 19.5Z" fill="#fff" ${W}/><path d="M15 33L8.5 31.5L11 37ZM15 33L16.5 39.5L11 37Z" ${A(c)}/>`,
    fist: c => `<rect x="11.5" y="13" width="25" height="19" rx="6" ${F}/><path d="M18 13.5V22M24 13.5V22M30 13.5V22" ${t(1.8, .8)}/><path d="M11.5 24Q19 23.5 21.5 28.5" ${t(2.4)}/><rect x="15" y="33" width="18" height="8" rx="2.5" ${A(c)}/>`,
    flame: c => `<path d="M24 4C30.5 12 36.5 16.5 36.5 27C36.5 35.5 30.5 43 24 43C17.5 43 11.5 35.5 11.5 27C11.5 21 15 16.5 17.5 12.5C18.5 17.5 20.5 19.5 22.5 19.5C21.5 13.5 22 9.5 24 4Z" ${F}/><path d="M24 25.5C27.5 29 29.5 31.5 29.5 34.5C29.5 38 27 40 24 40C21 40 18.5 38 18.5 34.5C18.5 31.5 21.5 29.5 24 25.5Z" ${A(c)}/>`,
    frost: c => `<path d="M24 5V43M7.5 14.5L40.5 33.5M7.5 33.5L40.5 14.5" ${t(2.6)}/><path d="M19.5 7.5L24 11.5L28.5 7.5M19.5 40.5L24 36.5L28.5 40.5M8 20.5L13.5 18L12 12.5M40 27.5L34.5 30L36 35.5M8 27.5L13.5 30L12 35.5M40 20.5L34.5 18L36 12.5" ${t(2)}/><path d="${star(24, 24, 5.5, 5.5, 3)}" ${A(c)}/>`,
    bolt: c => `<path d="M28 3.5L11.5 27.5H22L18.5 44.5L37 19.5H26.5L30.5 3.5Z" fill="${c}" ${W}/><path d="M27 8L18 22" ${t(1.4, .7)}/>`,
    rune: c => `<path d="M14 7.5L34.5 5.5L37.5 40.5L11.5 42.5Z" ${F}/><path d="M24 12.5V36M24 18L31 13M24 24L17 19M24 28.5L31 33.5" ${AS(c, 2.8)}/>`,
    claw: c => `<path d="M13 7Q21.5 21 15 41" ${t(3.4)}/><path d="M24 5Q32.5 21 26 43" ${AS(c, 3.6)}/><path d="M35 7Q43.5 21 37 41" ${t(3.4)}/>`,
    hourglass: c => `<path d="M12.5 5.5H35.5M12.5 42.5H35.5" ${t(3.2)}/><path d="M15.5 8Q15.5 18.5 24 24Q15.5 29.5 15.5 40H32.5Q32.5 29.5 24 24Q32.5 18.5 32.5 8Z" ${F}/><path d="M18.5 37.5Q24 30.5 29.5 37.5ZM20.5 12.5H27.5L24 17Z" fill="${c}"/>`,
    horn: c => `<path d="M7 35L11.5 30.5Q19 13.5 41.5 9Q36.5 17.5 35 26Q22.5 26.5 14 39Z" ${F}/><path d="M18 22.5L23 30M26 16L30.5 24" ${AS(c, 2.6)}/><path d="M5.5 41L10 37" ${t(3)}/>`,
    soul: c => `<path d="M24 5.5C33 5.5 38.5 12.5 38.5 21.5C38.5 30.5 33.5 33.5 33.5 40.5L29.5 36.5L26.5 42.5L22.5 36.5L18.5 42.5L15 36C11 32 9.5 27 9.5 21.5C9.5 12.5 15 5.5 24 5.5Z" ${F}/><circle cx="19" cy="21" r="2.7" fill="${c}"/><circle cx="29" cy="21" r="2.7" fill="${c}"/>`,
    star: c => `<path d="${star(24, 25, 19, 8, 5)}" ${F}/><circle cx="24" cy="25" r="3.5" fill="${c}"/>`,
    chain: c => `<rect x="5" y="17.5" width="21" height="12" rx="6" transform="rotate(-35 15.5 23.5)" ${L}/><rect x="22" y="18.5" width="21" height="12" rx="6" transform="rotate(-35 32.5 24.5)" ${AS(c, 3)}/>`,
    boot: c => `<path d="M15.5 5.5H28.5V25.5L39 29Q42.5 30.5 42.5 34V40.5H11.5V33Q13.5 29 15.5 25.5Z" ${F}/><path d="M11.5 36H42.5" ${AS(c, 3)}/><path d="M15.5 12H28.5" ${t(1.6, .6)}/>`,
    burst: c => `<path d="${star(24, 24, 20, 8.5, 8)}" ${F}/><circle cx="24" cy="24" r="5" fill="${c}" stroke="#fff" stroke-width="1.6"/>`,
    circle: c => `<circle cx="24" cy="24" r="18" ${L}/><circle cx="24" cy="24" r="12.5" ${t(1.4, .6)}/><path d="${star(24, 24, 12.5, 12.5, 3)}" ${AS(c, 2)}/><path d="M24 36.5L13.2 17.8H34.8Z" ${AS(c, 2)}/>`,
    cross: c => `<path d="M19.5 7.5H28.5V19.5H40.5V28.5H28.5V40.5H19.5V28.5H7.5V19.5H19.5Z" ${F}/><path d="M39 5.5V11.5M36 8.5H42" ${AS(c, 2.4)}/><circle cx="24" cy="24" r="2.6" fill="${c}"/>`,
    chevron: c => `<path d="M11 41L24 31L37 41M11 31.5L24 21.5L37 31.5" ${t(3.2)}/><path d="M11 22L24 12L37 22" ${AS(c, 3.6)}/>`,
    halo: c => `<ellipse cx="24" cy="11" rx="13" ry="4.5" ${AS(c, 3)}/><circle cx="24" cy="29" r="8" ${F}/><path d="${rays(24, 29, 11.5, 16, 8, Math.PI / 8)}" ${t(2.4)}/>`,
    gem: c => `<path d="M15.5 7.5H32.5L41 18L24 42L7 18Z" ${F}/><path d="M7 18H41M15.5 7.5L20 18L24 42L28 18L32.5 7.5" ${t(1.5, .7)}/><path d="M15.5 7.5L20 18H7Z" fill="${c}"/>`,
    sigil: c => `<circle cx="24" cy="24" r="18" ${L}/><path d="M13 16H35L24 35Z" ${F}/><circle cx="24" cy="22.5" r="3.2" fill="${c}"/><path d="M24 4V9M24 39V44" ${t(2)}/>`,
    wisp: c => `<circle cx="24" cy="20" r="9" fill="${c}" stroke="#fff" stroke-width="2"/><path d="M19.5 26.5Q14 36 22 41Q31 45 36 37" ${L}/><path d="M38 9.5V14.5M35.5 12H40.5M10 26V30M8 28H12" ${t(2)}/><circle cx="21" cy="17" r="2.6" fill="#fff" opacity=".8"/>`,
    slash: c => `<path d="M7.5 39Q17 10 42 6.5Q23.5 18 14 41.5Z" ${F}/><path d="M12 36Q20 17 36 10" ${AS(c, 2.4)}/>`,
    potion: c => `<rect x="18.5" y="3.5" width="11" height="4.5" rx="1.5" ${L}/><path d="M20.5 8.5V16.5Q10 20.5 10 30.5Q10 42.5 24 42.5Q38 42.5 38 30.5Q38 20.5 27.5 16.5V8.5Z" ${F}/><path d="M12.2 29Q24 25 35.8 29Q36 39.5 24 39.5Q12 39.5 12.2 29Z" fill="${c}"/><path d="M15.5 23Q17 20 20 19" ${t(1.6, .8)}/>`,
    bag: c => `<path d="M16 15Q8 22.5 9.5 33.5Q11.5 42.5 24 42.5Q36.5 42.5 38.5 33.5Q40 22.5 32 15Z" ${F}/><path d="M17.5 14.5L15.5 8M24 14.5V6.5M30.5 14.5L32.5 8" ${t(2.2)}/><path d="M15 15.5Q24 19.5 33 15.5" ${L}/><circle cx="24" cy="18" r="2.5" fill="${c}"/>`,
    book: c => `<path d="M7 10Q15.5 7.5 24 12Q32.5 7.5 41 10V38.5Q32.5 36 24 40.5Q15.5 36 7 38.5Z" ${F}/><path d="M24 12V40.5" ${L}/><path d="M31.5 9.5V21L33.75 19L36 21V8.7" fill="${c}"/>`,
    map: c => `<path d="M7 12L17.5 8L30.5 12L41 8V36L30.5 40L17.5 36L7 40Z" ${F}/><path d="M17.5 8V36M30.5 12V40" ${t(1.5, .7)}/><path d="M11 32Q15 23 22 25.5" ${AS(c, 2.2)} stroke-dasharray="2.5 3.5"/><path d="M31 17.5L36 22.5M36 17.5L31 22.5" ${AS(c, 2.8)}/>`,
    armor: c => `<path d="M12.5 9L18.5 6.5Q24 11 29.5 6.5L35.5 9L41 17.5L36 22V40.5H12V22L7 17.5Z" ${F}/><path d="M24 11.5V40.5M12 29H36" ${t(1.5, .7)}/><circle cx="24" cy="22" r="3.2" fill="${c}"/>`,
    help: c => `<circle cx="24" cy="24" r="18" ${L}/><path d="M18.5 19Q18.5 12.5 24 12.5Q30 12.5 30 18.5Q30 22.5 24 25V29" ${t(3)}/><circle cx="24" cy="35" r="2.4" fill="${c}"/>`,
    medal: c => `<path d="M15 4L21.5 18.5M33 4L26.5 18.5" ${AS(c, 3.6)}/><circle cx="24" cy="30" r="11.5" ${F}/><path d="${star(24, 30.5, 6.5, 2.8, 5)}" fill="#fff"/>`,
    skull: c => `<path d="M24 5.5C34 5.5 39.5 12.5 39.5 21C39.5 27 36.5 30.5 33 31.5V38H15V31.5C11.5 30.5 8.5 27 8.5 21C8.5 12.5 14 5.5 24 5.5Z" ${F}/><circle cx="18" cy="21.5" r="3.8" fill="${c}"/><circle cx="30" cy="21.5" r="3.8" fill="${c}"/><path d="M24 25.5L22 29.5H26Z" fill="#fff"/><path d="M20 38V34M24 38V34M28 38V34" ${t(1.6)}/>`,
    sun: c => `<circle cx="24" cy="24" r="8.5" fill="${c}" stroke="#fff" stroke-width="2.2"/><path d="${rays(24, 24, 12.5, 18.5, 8)}" ${t(2.8)}/>`,
    coin: c => `<circle cx="24" cy="24" r="17" ${F}/><circle cx="24" cy="24" r="11.5" ${t(1.4, .6)}/><path d="M24 16L30 24L24 32L18 24Z" fill="${c}"/>`,
    chest: c => `<path d="M8 21Q8 10 24 10Q40 10 40 21Z" ${F}/><rect x="8" y="21" width="32" height="18.5" rx="2" ${F}/><path d="M15 10.8V39.5M33 10.8V39.5" ${t(1.4, .6)}/><rect x="20.5" y="18" width="7" height="9" rx="1.5" fill="${c}" stroke="#fff" stroke-width="1.6"/>`,
    loop: c => `<path d="M37 17.5A14.5 14.5 0 0 0 10.5 19.5" ${L}/><path d="M11 30.5A14.5 14.5 0 0 0 37.5 28.5" ${L}/><path d="M38 9.5V18H29.5" ${AS(c, 3)}/><path d="M10 38.5V30H18.5" ${AS(c, 3)}/>`,
    cross2: c => rot(-45, espada(c), .92) + rot(45, espada(c), .92),
  };
  // la habilidad deja su firma: áreas con onda en el suelo, zonas con círculo punteado, remates con destello
  function svg(p, k, c) {
    c = c || '#ffd36a'; let body = G[p](c), extra = '';
    if (p === 'sword' || p === 'dagger') body = rot(k === 'remate' ? 180 : 45, body, p === 'dagger' ? 1.2 : 1.05);
    if (k === 'remate') extra = `<path d="${star(24, 37, 7, 2.2, 4)}" fill="${c}" stroke="#fff" stroke-width="1.2"/>`;
    if (k === 'area' && p !== 'burst') extra = `<ellipse cx="24" cy="42" rx="19" ry="3.6" ${AS(c, 2)} opacity=".95"/>`;
    if (k === 'zona' && p !== 'circle') extra = `<ellipse cx="24" cy="42" rx="20" ry="4.2" ${AS(c, 2)} stroke-dasharray="4 3"/>`;
    return emblema(body + extra, c);
  }
  // "emblema" (ARTE.md §4b): el glifo se pinta como ilustración — contorno de tinta, relleno luminoso que va del blanco
  // al color del elemento, y detrás un estallido de luz con rayos (visible sólo en fichas grandes, vía CSS .gl-fx).
  let uid = 0;
  function emblema(s, c) {
    const id = 'gl' + (++uid);
    const tinta = s.replace(/stroke="#fff"/g, 'stroke="#0a0f22"').replace(/stroke="(#[0-9a-f]{3,6}|rgba?\([^)]*\))"/gi, m => m.includes('#0a0f22') ? m : 'stroke="#0a0f22"')
      .replace(/stroke-width="([\d.]+)"/g, (_, w) => `stroke-width="${(+w + 3.2).toFixed(1)}"`).replace(/fill="(?!none)[^"]*"/g, 'fill="#0a0f22"').replace(/opacity="[\d.]+"/g, '');
    const luz = s.replace(/fill="rgba\(255,255,255,\.2\)"/g, `fill="url(#${id}f)"`).replace(/fill="#fff"/g, `fill="url(#${id}f)"`);
    const fx = `<g class="gl-fx"><circle cx="24" cy="24" r="23" fill="url(#${id}r)"/><path d="${rays(24, 24, 9, 23, 12, .26)}" stroke="${c}" stroke-width="1.8" stroke-linecap="round" opacity=".85"/><path d="${rays(24, 24, 11, 22, 12, .52)}" stroke="#fff" stroke-width=".9" stroke-linecap="round" opacity=".6"/></g>`;
    return `<svg class="ic gl" viewBox="0 0 48 48" aria-hidden="true"><defs>` +
      `<linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="${c}" stop-opacity=".9"/></linearGradient>` +
      `<radialGradient id="${id}r"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".22" stop-color="${c}" stop-opacity=".85"/><stop offset=".6" stop-color="${c}" stop-opacity=".22"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs>` +
      `${fx}<g class="gl-ink" opacity=".75">${tinta}</g>${luz}</svg>`;
  }
  return { has: p => !!G[p], svg, G };
})();
