// iconos.js — iconos propios de Elarion, dibujados a mano en SVG (nada copiado de otro juego).
// Cada icono es una pieza "forjada": metal con bisel (plata, oro, hierro), cuero, madera o vidrio, con contorno oscuro
// y la energía del elemento de la habilidad brillando encima. ICON(clave, color, nombre) elige el motivo por el nombre
// de la habilidad (flecha, puño, escudo, runa, rayo…) y si no, por su tipo (golpe, área, zona, cura…).
const ICON = (() => {
  // ---- materiales compartidos (un solo <svg> oculto con los degradados y filtros) ----
  const DEFS = `
  <linearGradient id="iS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".32" stop-color="#d9dee8"/><stop offset=".5" stop-color="#7c8697"/><stop offset=".56" stop-color="#b9c1cf"/><stop offset="1" stop-color="#3e4656"/></linearGradient>
  <linearGradient id="iSx" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5b6474"/><stop offset=".45" stop-color="#f4f7fb"/><stop offset=".55" stop-color="#9aa4b5"/><stop offset="1" stop-color="#454d5c"/></linearGradient>
  <linearGradient id="iG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6c8"/><stop offset=".3" stop-color="#f2c14e"/><stop offset=".5" stop-color="#8a5a14"/><stop offset=".58" stop-color="#e3aa3c"/><stop offset="1" stop-color="#5a3a0a"/></linearGradient>
  <linearGradient id="iGx" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7a4e10"/><stop offset=".45" stop-color="#ffe9a0"/><stop offset=".55" stop-color="#c98f2a"/><stop offset="1" stop-color="#5a3a0a"/></linearGradient>
  <linearGradient id="iI" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b8c0cc"/><stop offset=".45" stop-color="#5a6372"/><stop offset=".55" stop-color="#3a414e"/><stop offset="1" stop-color="#1c2028"/></linearGradient>
  <linearGradient id="iL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b07a44"/><stop offset=".5" stop-color="#7a4a22"/><stop offset="1" stop-color="#3a200c"/></linearGradient>
  <linearGradient id="iW" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4a2a10"/><stop offset=".4" stop-color="#a8703a"/><stop offset=".6" stop-color="#7a4a20"/><stop offset="1" stop-color="#3a200a"/></linearGradient>
  <linearGradient id="iP" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbeec8"/><stop offset="1" stop-color="#c9a56a"/></linearGradient>
  <linearGradient id="iB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffbe8"/><stop offset=".6" stop-color="#ddd2b0"/><stop offset="1" stop-color="#8a7a58"/></linearGradient>
  <linearGradient id="iSt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a8a49a"/><stop offset=".5" stop-color="#6a675f"/><stop offset="1" stop-color="#34322e"/></linearGradient>
  <radialGradient id="iGl" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff" stop-opacity=".9"/><stop offset=".25" stop-color="#cfe6ff" stop-opacity=".35"/><stop offset="1" stop-color="#9ab" stop-opacity=".15"/></radialGradient>
  <filter id="iBlur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.4"/></filter>
  <filter id="iBlur2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.1"/></filter>`;
  function defs() {
    if (document.getElementById('iconDefs')) return;
    const d = document.createElement('div');
    d.innerHTML = `<svg id="iconDefs" aria-hidden="true" style="position:absolute;width:0;height:0;overflow:hidden"><defs>${DEFS}</defs></svg>`;
    document.body.prepend(d.firstChild);
  }
  const O = 'stroke="#100a04" stroke-width="1.6" stroke-linejoin="round"';
  const hi = (d, w) => `<path d="${d}" fill="none" stroke="rgba(255,255,255,.75)" stroke-width="${w || .9}" stroke-linecap="round"/>`;
  // energía: copia borrosa + copia nítida + núcleo claro
  const glow = (shape, c, core) => `<g fill="${c}" opacity=".9" filter="url(#iBlur)">${shape}</g><g fill="${c}">${shape}</g>${core ? `<g fill="#fffbe6" opacity=".85">${core}</g>` : ''}`;
  const glowS = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w * 2.2}" stroke-linecap="round" opacity=".7" filter="url(#iBlur)"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#fffbe6" stroke-width="${w * .35}" stroke-linecap="round" opacity=".9"/>`;
  const rot = (a, s, sc) => `<g transform="rotate(${a} 32 32)${sc ? ` translate(32 32) scale(${sc}) translate(-32 -32)` : ''}">${s}</g>`;
  const spark = (x, y, r, c) => `<path d="M${x} ${y - r}L${x + r * .22} ${y - r * .22}L${x + r} ${y}L${x + r * .22} ${y + r * .22}L${x} ${y + r}L${x - r * .22} ${y + r * .22}L${x - r} ${y}L${x - r * .22} ${y - r * .22}Z" fill="${c || '#fffbe6'}"/>`;

  // ---- piezas ----
  const P = {
    sword: c => `<path d="M32 2L38 10V41H26V10Z" fill="url(#iSx)" ${O}/><path d="M32 9.5V39" stroke="#3c4556" stroke-width="2"/>${hi('M28.6 11V39.5', 1)}
      <path d="M16.5 41.2Q18.5 37.6 23 39.6H41Q45.5 37.6 47.5 41.2Q45.5 45.2 41 43.8H23Q18.5 45.2 16.5 41.2Z" fill="url(#iG)" ${O}/><circle cx="32" cy="41.8" r="2.6" fill="${c}" stroke="#100a04" stroke-width="1"/><circle cx="31.2" cy="41" r=".8" fill="#fff"/>
      <rect x="29.4" y="44" width="5.2" height="11" rx="1.2" fill="url(#iL)" ${O}/><path d="M29.6 47.2l4.8-1.4M29.6 50.4l4.8-1.4M29.6 53.6l4.8-1.4" stroke="#2a1606" stroke-width="1"/>
      <circle cx="32" cy="57.6" r="3.6" fill="url(#iG)" ${O}/>`,
    dagger: c => `<path d="M32 9L35.6 15Q36.4 30 34.4 40H29.6Q27.6 30 28.4 15Z" fill="url(#iSx)" ${O}/>${hi('M30.4 16Q30 28 31 38', .8)}
      <path d="M21 40.5Q24 38.4 27 40H37Q40 38.4 43 40.5Q40 44 37 42.8H27Q24 44 21 40.5Z" fill="url(#iI)" ${O}/><circle cx="32" cy="41.4" r="1.9" fill="${c}"/>
      <rect x="29.8" y="43" width="4.4" height="10" rx="1" fill="url(#iL)" ${O}/><path d="M32 53.5l3 3-3 3-3-3z" fill="url(#iG)" ${O}/>`,
    axe: c => `<rect x="29.8" y="6" width="4.4" height="54" rx="1.6" fill="url(#iW)" ${O}/><path d="M29.8 40h4.4M29.8 44h4.4M29.8 48h4.4" stroke="#2a1606" stroke-width="1"/>
      <path d="M34 9Q46 6 54.5 13Q58 24 53.5 33.5Q45 38 34 31Z" fill="url(#iS)" ${O}/>${hi('M37 11Q47 9 53 15', 1)}<path d="M53.5 14Q56.5 24 52.5 32.5" stroke="${c}" stroke-width="1.6" fill="none" opacity=".9"/>
      <path d="M29.8 13L19 16.5L22 20L19 24L29.8 26Z" fill="url(#iI)" ${O}/><rect x="28.6" y="10" width="6.8" height="18" rx="1.4" fill="url(#iG)" ${O}/><circle cx="32" cy="19" r="1.8" fill="${c}"/>`,
    hammer: c => `<rect x="29.8" y="18" width="4.4" height="42" rx="1.6" fill="url(#iW)" ${O}/><path d="M29.8 50h4.4M29.8 54h4.4" stroke="#2a1606"/>
      <rect x="13" y="5" width="38" height="16" rx="2.5" fill="url(#iI)" ${O}/>${hi('M15.5 7.5H48.5', 1)}<rect x="20" y="4" width="4" height="18" rx="1" fill="url(#iG)" ${O}/><rect x="40" y="4" width="4" height="18" rx="1" fill="url(#iG)" ${O}/>
      <path d="M32 8l3.6 5-3.6 5-3.6-5z" fill="${c}" stroke="#100a04" stroke-width="1"/>`,
    shield: c => `<path d="M32 4.5L54.5 11Q55 39 32 59.5Q9 39 9.5 11Z" fill="url(#iS)" ${O}/><path d="M32 10L49.5 15Q49.5 37 32 53Q14.5 37 14.5 15Z" fill="${c}" opacity=".88" stroke="#100a04" stroke-width="1.2"/>
      <path d="M32 10L49.5 15Q49.5 37 32 53Q14.5 37 14.5 15Z" fill="url(#iI)" opacity=".45"/><path d="M29.6 13H34.4V49H29.6ZM18 24.6H46V29.4H18Z" fill="url(#iG)" ${O}/>
      <circle cx="32" cy="27" r="4.2" fill="url(#iG)" ${O}/><circle cx="32" cy="27" r="2" fill="${c}"/>${hi('M13 13.5L31 8.6', 1.1)}
      ${[[13, 16], [51, 16], [14.6, 33], [49.4, 33], [32, 56]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.4" fill="url(#iG)" stroke="#100a04" stroke-width=".7"/>`).join('')}`,
    arrow: c => `<rect x="31" y="12" width="2" height="44" fill="url(#iW)" stroke="#100a04" stroke-width=".8"/>
      <path d="M32 1.5L38.5 14.5L32 12L25.5 14.5Z" fill="url(#iSx)" ${O}/>
      <path d="M31 44L23 57V49.5L31 38.5Z M33 44L41 57V49.5L33 38.5Z" fill="${c}" stroke="#100a04" stroke-width="1.1"/><path d="M31 44L25 54M33 44L39 54" stroke="rgba(255,255,255,.55)" stroke-width=".7"/>`,
    fist: c => `<rect x="15" y="44" width="34" height="15" rx="3" fill="url(#iG)" ${O}/><path d="M15.5 49.5H48.5" stroke="#5a3a0a" stroke-width="1.2"/><circle cx="32" cy="52" r="2.4" fill="${c}"/>
      <rect x="13" y="22" width="38" height="24" rx="7" fill="url(#iS)" ${O}/>
      ${[14, 23, 32, 41].map(x => `<rect x="${x}" y="12" width="9" height="16" rx="4.5" fill="url(#iS)" ${O}/>${hi(`M${x + 2.2} 15V22`, .9)}`).join('')}
      <path d="M13 32Q13 27 19 27.5L35 29Q39.5 30 38.5 34.5Q37.5 38 33 37.5L19 36Q13 35.5 13 32Z" fill="url(#iS)" ${O}/>${hi('M19 29.6L34 31', .9)}
      ${glowS('M17 20.5H47', c, 1.6)}`,
    flame: c => glow(`<path d="M32 3C36 13 49 20 49 37C49 49 41 59 32 59C23 59 15 49 15 37C15 29 21 22 23.5 15C25.5 23 29 26 30.5 28C29.5 20 29.5 11 32 3Z"/>`, c,
      `<path d="M32 25C36 33 42.5 38 41 46.5C40 52.5 36 56 32 56C27.5 56 23.5 52 23.5 46.5C23.5 40 30 35.5 32 25Z"/>`) + spark(46, 12, 4.5),
    frost: c => `<g stroke-linecap="round">${[0, 60, 120].map(a => rot(a, `<path d="M32 5V59M32 13l-6-6M32 13l6-6M32 51l-6 6M32 51l6 6M32 22l-8-5M32 22l8-5M32 42l-8 5M32 42l8 5" stroke="#0a1a2a" stroke-width="5.2" fill="none"/>`)).join('')}
      ${[0, 60, 120].map(a => rot(a, `<path d="M32 5V59M32 13l-6-6M32 13l6-6M32 51l-6 6M32 51l6 6M32 22l-8-5M32 22l8-5M32 42l-8 5M32 42l8 5" stroke="${c}" stroke-width="3.2" fill="none"/><path d="M32 6V58" stroke="#fff" stroke-width="1.1"/>`)).join('')}</g>
      <path d="M32 24l7 4v8l-7 4-7-4v-8z" fill="url(#iGl)" stroke="#fff" stroke-width="1.4"/>`,
    bolt: c => glow(`<path d="M39 2L15 35H29.5L23 62L49 25.5H34.5L43 2Z"/>`, c, `<path d="M37 7L21 31.5H32.5L28 52L44 28.5H31.5Z"/>`),
    rune: c => `<path d="M19 6Q32 1.5 45 6L51 52Q32 61 13 52Z" fill="url(#iSt)" ${O}/>${hi('M20.5 8Q32 4.5 43.5 8', 1)}<path d="M16 46Q22 40 18 30M47 18Q43 24 46 34" stroke="#2a2824" stroke-width="1" fill="none"/>
      ${glowS('M32 14V49M32 22L42.5 14.5M32 31L21.5 23M32 41L42.5 33', c, 2.6)}`,
    claw: c => `${[[-14, 0], [0, -2], [14, 0]].map(([dx, dy]) => `<path d="M${22 + dx} ${54 + dy}Q${34 + dx} ${36 + dy} ${30 + dx} ${6 + dy}Q${42 + dx} ${30 + dy} ${30 + dx} ${56 + dy}Z" fill="url(#iB)" ${O}/>`).join('')}
      ${glowS('M10 60L54 8', c, 2.2)}`,
    hourglass: c => `<rect x="14" y="4" width="36" height="6" rx="2" fill="url(#iG)" ${O}/><rect x="14" y="54" width="36" height="6" rx="2" fill="url(#iG)" ${O}/>
      <path d="M19 10H45Q45 24 34.5 32Q45 40 45 54H19Q19 40 29.5 32Q19 24 19 10Z" fill="url(#iGl)" stroke="#e8f2ff" stroke-width="1.6"/>
      <path d="M23 15H41Q39 24 32 29Q25 24 23 15ZM32 36L32 47M22.5 53Q25 45.5 32 44Q39 45.5 41.5 53Z" fill="${c}" stroke="${c}" stroke-width=".8"/>
      <rect x="15.5" y="10" width="3" height="44" fill="url(#iW)" ${O}/><rect x="45.5" y="10" width="3" height="44" fill="url(#iW)" ${O}/>`,
    horn: c => `<path d="M7 45Q9 38 15 39Q28 41 41 27L46 20Q51 15 56 20Q59 25 54 29L47 34Q33 50 14 52Q8 52 7 45Z" fill="url(#iB)" ${O}/>
      <path d="M20 40.5Q23 45 21 51M29 37.5Q32 42 31 49M38 31Q41 35 41 41" stroke="url(#iG)" stroke-width="3" fill="none"/><path d="M7.5 44Q8 40 12 40L13 50Q8.5 50 7.5 44Z" fill="url(#iG)" ${O}/>
      ${glowS('M44 6Q50 10 50 14M50 2Q58 8 58.5 15M38 9Q42 11 43 14', c, 2)}`,
    soul: c => glow(`<path d="M32 4C38 14 50 18 50 34C50 47 42 57 32 59C30 52 24 52 20 56C22 50 14 46 14 36C14 24 24 20 26 10C28 16 31 16 32 4Z"/>`, c,
      `<path d="M32 24C37 30 42 34 41 42C40 48 36 51 32 51C28 51 24 48 23.5 42C23 35 29 31 32 24Z"/>`) + `<ellipse cx="27" cy="38" rx="2.6" ry="3.6" fill="#16091f"/><ellipse cx="37" cy="38" rx="2.6" ry="3.6" fill="#16091f"/><path d="M28 46Q32 48.5 36 46" stroke="#16091f" stroke-width="1.6" fill="none"/>`,
    star: c => glow(`<path d="M32 2L37.5 26.5L62 32L37.5 37.5L32 62L26.5 37.5L2 32L26.5 26.5Z"/>`, c, `<path d="M32 14L35 29L50 32L35 35L32 50L29 35L14 32L29 29Z"/>`)
      + `<path d="M32 18L41 23L46 32L41 41L32 46L23 41L18 32L23 23Z" fill="none" stroke="url(#iG)" stroke-width="2" opacity=".9"/>` + spark(50, 12, 3.5) + spark(13, 50, 2.6),
    chain: c => `${[[-8, -8], [8, 8]].map(([dx, dy]) => rot(45, `<rect x="${24 + dx}" y="${12 + dy}" width="16" height="26" rx="8" fill="none" stroke="#100a04" stroke-width="8.5" transform="rotate(0)"/><rect x="${24 + dx}" y="${12 + dy}" width="16" height="26" rx="8" fill="none" stroke="url(#iI)" stroke-width="5.5"/><path d="M${27 + dx} ${18 + dy}Q${28 + dx} ${14 + dy} ${32 + dx} ${14.5 + dy}" stroke="#fff" stroke-width="1" fill="none"/>`)).join('')}
      ${rot(-45, `<rect x="26" y="22" width="12" height="20" rx="6" fill="none" stroke="#100a04" stroke-width="8"/><rect x="26" y="22" width="12" height="20" rx="6" fill="none" stroke="url(#iS)" stroke-width="5"/>`)}
      ${glowS('M10 10L18 6M54 54L46 58', c, 2)}`,
    boot: c => `<path d="M20 8H36V36L52 44Q56 47 54 54H16Q14 44 18 38Z" fill="url(#iL)" ${O}/><path d="M18 46H54" stroke="#2a1606" stroke-width="1.2"/><rect x="15" y="52" width="40" height="6" rx="2" fill="url(#iI)" ${O}/>
      <rect x="19" y="8" width="18" height="6" rx="1.5" fill="url(#iG)" ${O}/><path d="M22 22h12M22 28h12" stroke="url(#iG)" stroke-width="2"/>
      <path d="M36 16Q48 8 60 10Q54 14 58 16Q50 18 54 21Q46 23 37 24Z" fill="url(#iS)" ${O}/>${glowS('M2 30H14M4 38H15M6 22H14', c, 1.8)}`,
    burst: c => glow(`<path d="${Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2, r = i % 2 ? 13 : (i % 4 ? 25 : 30); return (i ? 'L' : 'M') + (32 + Math.cos(a) * r).toFixed(1) + ' ' + (32 + Math.sin(a) * r).toFixed(1) }).join('')}Z"/>`, c, '<circle cx="32" cy="32" r="9"/>')
      + `<circle cx="32" cy="32" r="28" fill="none" stroke="url(#iG)" stroke-width="2" stroke-dasharray="4 3" opacity=".85"/>` + spark(52, 10, 4),
    circle: c => `<ellipse cx="32" cy="44" rx="28" ry="13" fill="none" stroke="#100a04" stroke-width="5"/>${glowS('M4 44A28 13 0 1 0 60 44A28 13 0 1 0 4 44', c, 2.4)}
      <ellipse cx="32" cy="44" rx="19" ry="8.5" fill="none" stroke="url(#iG)" stroke-width="1.8"/><path d="M15 44L32 36.5L49 44L32 51.5Z" fill="none" stroke="${c}" stroke-width="1.4"/>
      ${[14, 26, 38, 50].map((x, i) => `<rect x="${x - 2}" y="${10 + (i % 2) * 6}" width="4" height="${30 - (i % 2) * 6}" fill="${c}" opacity=".55" filter="url(#iBlur2)"/>`).join('')}${spark(32, 16, 6)}`,
    cross: c => `${glow('<circle cx="32" cy="32" r="22"/>', c)}<path d="M27 6H37V25H56V35H37V58H27V35H8V25H27Z" fill="url(#iG)" ${O}/>${hi('M29 8V27M10 27H29', 1)}
      <circle cx="32" cy="30" r="5" fill="#fffbe6" stroke="url(#iG)" stroke-width="1.6"/>${spark(50, 10, 4)}${spark(13, 50, 3)}`,
    chevron: c => `${glow('<circle cx="32" cy="30" r="18" opacity=".55"/>', c)}<path d="M8 40L32 18L56 40L56 50L32 30L8 50Z" fill="url(#iG)" ${O}/><path d="M14 28L32 11L50 28L50 36L32 21L14 36Z" fill="url(#iG)" ${O}/>
      <path d="M32 2l5 7h-10z" fill="${c}" stroke="#100a04" stroke-width="1"/>${hi('M10 41L32 21L54 41', 1)}${spark(54, 10, 4)}${spark(10, 14, 3)}`,
    halo: c => `${glowS('M32 6A26 26 0 1 1 31.9 6', c, 3)}<circle cx="32" cy="32" r="17" fill="none" stroke="url(#iG)" stroke-width="4"/><circle cx="32" cy="32" r="17" fill="none" stroke="#100a04" stroke-width=".9"/>
      ${Array.from({ length: 8 }, (_, i) => rot(i * 45, '<path d="M32 9L34 15H30Z" fill="url(#iG)" stroke="#100a04" stroke-width=".8"/>')).join('')}
      <path d="M32 24l6 8-6 8-6-8z" fill="${c}" stroke="#100a04" stroke-width="1.2"/><path d="M32 24l6 8H26z" fill="#fff" opacity=".45"/>`,
    gem: c => `<path d="M12 46Q6 30 14 18M52 46Q58 30 50 18" stroke="url(#iG)" stroke-width="3" fill="none"/>${[0, 1, 2, 3].map(i => `<ellipse cx="${10 + i * .6}" cy="${40 - i * 7}" rx="3.2" ry="1.8" transform="rotate(-50 ${10 + i * .6} ${40 - i * 7})" fill="url(#iG)"/><ellipse cx="${54 - i * .6}" cy="${40 - i * 7}" rx="3.2" ry="1.8" transform="rotate(50 ${54 - i * .6} ${40 - i * 7})" fill="url(#iG)"/>`).join('')}
      ${glow('<path d="M32 10L46 22L32 54L18 22Z"/>', c)}<path d="M32 10L46 22L32 54L18 22Z" fill="none" stroke="#100a04" stroke-width="1.4"/><path d="M18 22H46M26 22L32 10L38 22L32 54L26 22" fill="none" stroke="rgba(255,255,255,.6)" stroke-width=".9"/><path d="M32 10L38 22H26Z" fill="#fff" opacity=".55"/>`,
    sigil: c => `${glow('<circle cx="32" cy="32" r="20" opacity=".55"/>', c)}<path d="M8 12H56L32 56Z" fill="none" stroke="#100a04" stroke-width="5.5"/><path d="M8 12H56L32 56Z" fill="none" stroke="url(#iI)" stroke-width="3.2"/>
      <path d="M18 26Q32 14 46 26Q32 38 18 26Z" fill="#14070f" stroke="${c}" stroke-width="1.8"/><circle cx="32" cy="26" r="5" fill="${c}"/><circle cx="32" cy="26" r="2" fill="#000"/>${glowS('M32 38V50M27 45L32 50L37 45', c, 1.8)}`,
    wisp: c => `${P.circle(c)}${glow('<path d="M32 4C37 12 44 16 42 26C41 32 36 36 32 36C27 36 22 32 22 26C22 18 29 16 32 4Z"/>', c, '<circle cx="32" cy="27" r="4.5"/>')}`,
    slash: c => glowS('M8 50Q30 44 54 8', c, 3.2),
    potion: c => `<rect x="25.5" y="2.5" width="13" height="8" rx="2" fill="url(#iW)" ${O}/><path d="M27.5 10.5H36.5V20Q50 24 50 39A18 18 0 1 1 14 39Q14 24 27.5 20Z" fill="#0d1422" ${O}/>
      <path d="M14.8 36H49.2Q50 38 50 39A18 18 0 1 1 14 39Q14 38 14.8 36Z" fill="${c}"/><path d="M15.5 36H48.5" stroke="#fff" stroke-width="1" opacity=".6"/>
      <path d="M27.5 10.5H36.5V20Q50 24 50 39A18 18 0 1 1 14 39Q14 24 27.5 20Z" fill="url(#iGl)" stroke="#e8f2ff" stroke-width=".8" opacity=".8"/>
      <rect x="25" y="9.5" width="14" height="3.4" rx="1.5" fill="url(#iG)" ${O}/><ellipse cx="22.5" cy="34" rx="3" ry="7" fill="#fff" opacity=".55" transform="rotate(25 22.5 34)"/>${spark(44, 46, 3)}`,
    bag: c => `<path d="M21 21Q11 38 15 53Q32 62 49 53Q53 38 43 21Z" fill="url(#iL)" ${O}/><path d="M22 21Q32 26 42 21L40 13Q32 17 24 13Z" fill="url(#iL)" ${O}/>
      <path d="M21 21.5Q32 27 43 21.5" stroke="url(#iG)" stroke-width="2.6" fill="none"/><path d="M43 22Q50 26 49 32" stroke="url(#iG)" stroke-width="1.8" fill="none"/><circle cx="49" cy="33" r="2.2" fill="url(#iG)" ${O}/>
      <path d="M20 36Q32 41 44 36" stroke="#2a1606" stroke-width="1.2" fill="none"/><circle cx="32" cy="45" r="6" fill="url(#iG)" ${O}/><path d="M32 41.5V48.5" stroke="#5a3a0a" stroke-width="1.4"/>${hi('M18 30Q17 40 19 48', 1)}`,
    book: c => `<path d="M12 8H48Q52 8 52 12V56H16Q12 56 12 52Z" fill="#4a1a14" ${O}/><path d="M16 50H52V58H16Q12 58 12 54Q12 50 16 50Z" fill="url(#iP)" ${O}/>
      <path d="M12 8H48Q52 8 52 12V50H16Q12 50 12 52Z" fill="url(#iL)" opacity=".55"/>${['M12 8h8l-8 8z', 'M52 8h-8l8 8z', 'M12 50v-8l8 8z', 'M52 50v-8l-8 8z'].map(d => `<path d="${d}" fill="url(#iG)" stroke="#100a04" stroke-width=".9"/>`).join('')}
      <circle cx="32" cy="29" r="12" fill="url(#iG)" ${O}/><circle cx="32" cy="29" r="9" fill="#1a0c08"/>${[-5, 0, 5].map(d => `<path d="M${29 + d} 35Q${33 + d} 29 ${31 + d} 22" stroke="${c}" stroke-width="2" fill="none" stroke-linecap="round"/>`).join('')}`,
    map: c => `<path d="M12 12Q32 8 52 12V52Q32 48 12 52Z" fill="url(#iP)" ${O}/><path d="M22 10.5V50.5M42 10.5V50.5" stroke="#a88a58" stroke-width="1"/>
      <path d="M17 44Q24 36 30 38T42 24" stroke="#8a2a1a" stroke-width="1.8" stroke-dasharray="3 2.4" fill="none"/><path d="M41 19l6 6M47 19l-6 6" stroke="#c0281c" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M15 22Q19 18 23 22T31 22" stroke="#4a7a4a" stroke-width="1.4" fill="none"/>
      <rect x="7" y="9" width="6" height="46" rx="3" fill="url(#iW)" ${O}/><rect x="51" y="9" width="6" height="46" rx="3" fill="url(#iW)" ${O}/>
      ${[[10, 9], [10, 55], [54, 9], [54, 55]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.4" fill="url(#iG)" stroke="#100a04" stroke-width=".8"/>`).join('')}`,
    armor: c => `<path d="M16 12L26 7Q32 13 38 7L48 12L55 24L48 29V54Q32 61 16 54V29L9 24Z" fill="url(#iS)" ${O}/><path d="M16 29Q32 36 48 29M17 42Q32 48 47 42" stroke="#3c4556" stroke-width="1.4" fill="none"/>
      <path d="M26 7Q32 13 38 7L39 11Q32 18 25 11Z" fill="url(#iG)" ${O}/><path d="M9 24L16 12L19 22Z M55 24L48 12L45 22Z" fill="url(#iG)" stroke="#100a04" stroke-width="1"/>
      <path d="M32 18V54" stroke="url(#iG)" stroke-width="2.5"/><path d="M32 26l5 6-5 6-5-6z" fill="${c}" stroke="#100a04" stroke-width="1.1"/>${hi('M19 31Q21 42 20 51', 1)}`,
    help: c => `<circle cx="32" cy="32" r="27" fill="url(#iG)" ${O}/><circle cx="32" cy="32" r="21" fill="#141a33" stroke="#100a04" stroke-width="1.2"/>
      ${Array.from({ length: 12 }, (_, i) => rot(i * 30, '<circle cx="32" cy="7.6" r="1.3" fill="#5a3a0a"/>')).join('')}
      ${glowS('M25 25Q25 17 32 17Q39 17 39 24Q39 29 32 31V36', c, 3.4)}<circle cx="32" cy="44" r="2.8" fill="#fffbe6"/>`,
    medal: c => `<path d="M22 4L32 24L42 4H52L38 30H26L12 4Z" fill="#9a1a22" ${O}/><path d="M22 4L32 24M42 4L32 24" stroke="#ff8080" stroke-width="1" opacity=".6"/>
      ${glow('<circle cx="32" cy="42" r="17" opacity=".5"/>', c)}<path d="${Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 11 : 18; return (i ? 'L' : 'M') + (32 + Math.cos(a) * r).toFixed(1) + ' ' + (42 + Math.sin(a) * r).toFixed(1) }).join('')}Z" fill="url(#iG)" ${O}/>
      <circle cx="32" cy="42" r="7" fill="${c}" stroke="#100a04" stroke-width="1.2"/><path d="M32 36.5l1.6 3.8 4 .3-3 2.6 1 4L32 45l-3.6 2.2 1-4-3-2.6 4-.3z" fill="#fffbe6"/>`,
    skull: c => `<path d="M32 5C18 5 11 15 11 27C11 35 15 40 19 43V52Q19 56 23 56H41Q45 56 45 52V43C49 40 53 35 53 27C53 15 46 5 32 5Z" fill="url(#iB)" ${O}/>
      <path d="M17 30Q18 24 25 25Q29 27 27 33Q24 37 19 35Q17 33 17 30ZM47 30Q46 24 39 25Q35 27 37 33Q40 37 45 35Q47 33 47 30Z" fill="#1a0e08"/>${glow('<circle cx="22.5" cy="30" r="2.6"/><circle cx="41.5" cy="30" r="2.6"/>', c)}
      <path d="M32 36L35 43H29Z" fill="#1a0e08"/><path d="M25 46V56M29 47V56M35 47V56M39 46V56" stroke="#3a2a18" stroke-width="1.3"/>${hi('M20 13Q26 8 33 8', 1.1)}`,
    sun: c => `${glow('<circle cx="32" cy="32" r="16"/>', c)}${Array.from({ length: 12 }, (_, i) => rot(i * 30, `<path d="M32 2L35.5 ${i % 2 ? 13 : 11}H28.5Z" fill="url(#iG)" stroke="#100a04" stroke-width=".9"/>`)).join('')}
      <circle cx="32" cy="32" r="13" fill="url(#iG)" ${O}/><circle cx="32" cy="32" r="8" fill="#fff2b0"/>`,
    coin: c => `<circle cx="32" cy="34" r="25" fill="#5a3a0a" stroke="#100a04" stroke-width="1.6"/><circle cx="32" cy="31" r="25" fill="url(#iG)" ${O}/><circle cx="32" cy="31" r="19" fill="none" stroke="#8a5a14" stroke-width="1.6"/>
      <path d="M32 18l4 9 10 1-7.5 6.5 2.2 9.5L32 39l-8.7 5 2.2-9.5L18 28l10-1z" fill="url(#iG)" stroke="#5a3a0a" stroke-width="1.2"/>${hi('M14 22Q20 10 32 8', 1.2)}${spark(50, 12, 4)}`,
    chest: c => `<path d="M8 28H56V54Q56 57 53 57H11Q8 57 8 54Z" fill="url(#iW)" ${O}/><path d="M8 28Q8 10 32 10Q56 10 56 28Z" fill="url(#iW)" ${O}/>
      ${glow('<path d="M14 27Q32 18 50 27Z" opacity=".9"/>', c)}<path d="M8 28H56" stroke="url(#iG)" stroke-width="4"/><path d="M8 28H56" stroke="#100a04" stroke-width=".8"/>
      <path d="M17 11.5V57M47 11.5V57" stroke="url(#iI)" stroke-width="4"/><rect x="27" y="24" width="10" height="14" rx="2" fill="url(#iG)" ${O}/><circle cx="32" cy="30" r="1.8" fill="#100a04"/><path d="M32 30v4" stroke="#100a04" stroke-width="1.4"/>`,
    loop: c => `${[0, 180].map(a => rot(a, `<path d="M12 30A20 20 0 0 1 46 16" fill="none" stroke="#100a04" stroke-width="8" stroke-linecap="round"/><path d="M12 30A20 20 0 0 1 46 16" fill="none" stroke="url(#iG)" stroke-width="5" stroke-linecap="round"/><path d="M41 7L55 13L46 25Z" fill="url(#iG)" ${O}/>`)).join('')}
      ${glow('<circle cx="32" cy="32" r="12" opacity=".6"/>', c)}`,
  };
  // espadas cruzadas (botón de ataque)
  P.cross2 = c => rot(-45, P.sword(c), .86) + rot(45, P.sword(c), .86);

  // ---- qué pieza usa cada habilidad: por nombre, si no por tipo ----
  const KW = [
    [/flecha|tiro|disparo|tirador|perforante/i, 'arrow'], [/puñ|palma|gancho|uppercut|rodill|cien pu|combo|ráfaga de pu/i, 'fist'], [/patada/i, 'boot'],
    [/escudo|muralla|égida|guardia|cuerpo de hierro|cuerpo diamante|inquebrantable|postura/i, 'shield'], [/runa|rúnic|grabado/i, 'rune'],
    [/hacha|sísmic/i, 'axe'], [/martillo/i, 'hammer'], [/puñalada|hoja|cuchilla|ejecuci|marca de muerte|paso sombr/i, 'dagger'],
    [/saeta ígnea|fuego|ígne|meteoro|ardiente|anillo de fuego|furia|sangr/i, 'flame'], [/gélid|hielo|ventisca/i, 'frost'], [/rayo|eléctric|tormenta|cadena/i, 'bolt'],
    [/lobo|oso|manada|garra|estampida|mordisco|alfa|salvaje|primigen|dragón|cola del/i, 'claw'], [/tiempo|temporal|reloj|bucle|crono|futuro|paradoja|ancla|eco|retroceso|acelerar|ralentizar/i, 'hourglass'],
    [/grito|rugido|provocar|himno|coro/i, 'horn'], [/alma|abismo|drenar|plaga|maldici|miedo|eclipse|contrato|pacto|diablillo|sombra/i, 'soul'],
    [/estel|estrella|constelaci|firmamento|presagio|destino|profec|omnisciente|cielo/i, 'star'], [/espada|tajo|torbellino|mil espadas/i, 'sword'],
  ];
  const TIPO = { golpe: 'sword', remate: 'sword', carga: 'shield', proj: 'flame', area: 'burst', zona: 'circle', control: 'chain', debuff: 'sigil', buff: 'chevron', cura: 'cross', aura: 'halo', mov: 'boot', invoca: 'wisp', pasiva: 'gem' };
  const SUELTO = { atk: 'cross2', pot: 'potion', ev: 'medal', best: 'book', inv: 'bag', map: 'map', vest: 'armor', opt: 'help', skull: 'skull', sun: 'sun', coin: 'coin', gift: 'chest', auto: 'loop' };
  const COL = { atk: '#ff5a3a', pot: '#e0303c', ev: '#ffcf4a', best: '#9be26a', inv: '#ffd36a', map: '#ff5a3a', vest: '#5ab0ff', opt: '#ffd36a', skull: '#ff4a3a', sun: '#ffcf4a', coin: '#ffd36a', gift: '#ffd36a', auto: '#6af0a8' };

  // ---- iconos 3D (modelados y renderizados en Blender: blender/build_ui.py) ----
  const A3 = { sword: 'espada', dagger: 'daga', axe: 'hacha', hammer: 'martillo', shield: 'escudo', arrow: 'flecha', fist: 'guantelete', flame: 'flama', frost: 'hielo',
    bolt: 'rayo', rune: 'runa', claw: 'garra', hourglass: 'reloj', horn: 'cuerno', soul: 'alma', star: 'estrella', chain: 'cadena', boot: 'bota', burst: 'estallido',
    circle: 'circulo', cross: 'cruz', chevron: 'alas', halo: 'halo', gem: 'gema', sigil: 'sello', wisp: 'espiritu', potion: 'pocion', bag: 'bolsa', book: 'libro',
    map: 'mapa', armor: 'armadura', help: 'ayuda', medal: 'medalla', skull: 'calavera', sun: 'sol', coin: 'moneda', chest: 'cofre', loop: 'auto', cross2: 'espadas' };
  function icon3(p, k, c) {
    const L = window.ICO3; if (!L) return null;
    let f = A3[p]; if (!f) return null;
    if (f === 'espada' && k === 'remate') f = 'espada_remate';
    if (f === 'escudo' && k === 'carga') f = 'escudo_carga';
    if (f === 'flecha' && (k === 'area' || k === 'zona')) f = 'flechas';
    if (!(f in L)) return null;
    const u = new URL('ui/ico/' + f, document.baseURI).href;
    return `<span class="i3" style="--c:${c}"><i class="i3e"></i><img class="i3b" src="${u}.png?v=${window.ICV}" alt="" draggable="false">${L[f] ? `<i class="i3f" style="--m:url(${u}_fx.png?v=${window.ICV})"></i>` : ''}</span>`;
  }

  const normN = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  return function ICON(k, c, n) {
    if (n && window.SKP) { const id = window.SKP[normN(n)]; if (id) return `<span class="i3 skp" style="--c:${c || '#9fd0ff'}"><img class="i3b" src="ui/ico/sk/${id}.webp?v=${window.ICV}" alt="" draggable="false" loading="lazy"></span>` }
    defs();
    let p = SUELTO[k], extra = '';
    if (!p && n) for (const [re, q] of KW) if (re.test(n)) { p = q; break }
    if (!p) p = TIPO[k] || 'sword';
    c = c || COL[k] || '#f2c14e';
    if (typeof EMBLEMA !== 'undefined' && EMBLEMA.has(n)) return EMBLEMA.svg(n);   // ilustración propia de la habilidad
    if (typeof GLIFO !== 'undefined' && GLIFO.has(p)) return GLIFO.svg(p, k, c);
    { const h = icon3(p, k, c); if (h) return h }
    let body = P[p](c);
    // el tipo deja su firma: golpes y remates con estela, áreas con onda, zonas con círculo, cargas con líneas de velocidad
    if (p === 'sword' || p === 'dagger' || p === 'axe' || p === 'hammer') body = rot(k === 'remate' ? 180 : 45, body, p === 'dagger' ? 1.25 : 1.06) + (k === 'remate' ? glow('<circle cx="32" cy="54" r="7"/>', c, '<circle cx="32" cy="54" r="3"/>') + spark(32, 54, 10) : P.slash(c));
    else if (p === 'arrow') body = k === 'area' || k === 'zona' ? [-14, 0, 14].map(dx => `<g transform="translate(${dx} ${Math.abs(dx) * .4}) rotate(180 32 32) translate(32 32) scale(.62) translate(-32 -32)">${P.arrow(c)}</g>`).join('') + glow('<ellipse cx="32" cy="58" rx="22" ry="4"/>', c) : rot(45, P.arrow(c)) + glowS('M6 58L18 46', c, 2);
    else if (p === 'shield' && k === 'carga') body = glowS('M2 20H14M2 32H12M2 44H14', c, 2) + `<g transform="translate(6 0)">${P.shield(c)}</g>`;
    else if (p === 'flame' && (k === 'proj')) body = rot(45, P.flame(c), .9) + glowS('M4 60L16 48', c, 3);
    if (k === 'area' && p !== 'burst' && p !== 'arrow') extra = `<ellipse cx="32" cy="56" rx="26" ry="5" fill="none" stroke="${c}" stroke-width="2" opacity=".8"/>`;
    if (k === 'zona' && p !== 'circle' && p !== 'arrow') extra = `<ellipse cx="32" cy="55" rx="27" ry="6.5" fill="none" stroke="${c}" stroke-width="2" stroke-dasharray="5 3" opacity=".9"/>`;
    return `<svg class="ic ico2" viewBox="0 0 64 64" aria-hidden="true">${extra}${body}</svg>`;
  };
})();
