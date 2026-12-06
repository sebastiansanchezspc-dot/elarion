// emblemas2.js — las otras ~190 habilidades (progresión). Diseño original de Elarion.
// Biblioteca de piezas ilustradas + efectos, y una RECETA por habilidad que decide sujeto, pose, material,
// fondo y efecto según lo que la habilidad hace. Ninguna receta se repite.
// Receta: 'fondo | efectos de fondo | piezas | efectos delante'
//   pieza  = nombre:material:giro:escala:dx:dy   (vacío = por defecto)
//   efecto = nombre:param:param…
(() => {
  if (typeof EMBLEMA === 'undefined') return;
  const Pz = EMBLEMA.piezas;
  // ---------- piezas nuevas (coordenadas locales 0..64, centro 32,32) ----------
  const P = {
    sword: (H, m) => Pz.sword(H, m || 'acero', 'oro'), dagger: (H, m) => Pz.dagger(H, m || 'acero', 'oro'), axe: (H, m) => Pz.axe(H, m), arrow: (H, m) => Pz.arrow(H, m || 'sangre'),
    shield: (H, m) => Pz.heater(H, H.F(m || 'acero', 'v')) + H.sh('M32 14L42 17.6V29Q42 38.5 32 45Q22 38.5 22 29V17.6Z', H.F('oro', 'v')) +
      H.grab('M32 17.5V42M25 27H39', .6) + H.grab('M32 16.4L40.4 19.4V29Q40.4 37 32 42.6Q23.6 37 23.6 29V19.4Z', .45) + H.gem(32, 27, 2.6, '#2f8fe0'),
    fist: (H, m) => Pz.fist(H, m || 'cuero'), flame: (H, m) => Pz.flame(H, m || 'fuego'), palm: (H, m) => Pz.palm(H, m || 'cuero'), skull: H => Pz.skull(H),
    eye: (H, m) => Pz.eye(H, m || 'arcano', 1), wing: (H, m) => Pz.wing(H, m || 'luz'), wings: (H, m) => Pz.wing(H, m || 'luz') + Pz.wing(H, m || 'luz', 1), rune: (H, m) => Pz.stone(H, m || 'piedra') + H.ln('M32 18V46M24 24L32 32L40 24M26 40L32 34L38 40', '#f6ecff', 3),
    hammer: (H, m) => H.sh('M30.2 20H33.8V60H30.2Z', H.F('madera', 'h')) + H.wrap(30.2, 33.8, 44, 56, 2.2) + H.sh('M29.6 58.6H34.4L34 62.6H30Z', H.F('acero', 'v')) +
      H.sh('M15 6H49V22H15Z', H.F(m || 'acero', 'v')) + '<path d="M15 6H49V8.6H15Z" fill="#fff" opacity=".35"/><path d="M15 19H49V22H15Z" fill="#000" opacity=".3"/>' +
      H.sh('M10 8.4H15V19.6H10ZM49 8.4H54V19.6H49Z', H.F('oro', 'v')) + H.sh('M27 3.6H37V24.4H27Z', H.F('oro', 'h')) + H.grab('M29 7H35M29 21H35', .5) + H.gem(32, 14, 2.8, '#2f8fe0') +
      H.rivet(19, 10, 1) + H.rivet(19, 18, 1) + H.rivet(45, 10, 1) + H.rivet(45, 18, 1) + H.grab('M21.5 14H24.5M39.5 14H42.5', .6),
    bow: (H, m) => H.ln('M22 4.6V59.4', '#efe6d0', .7, .9) + H.ln('M22 4Q52 32 22 60', '#120a04', 4.6, .8) + H.ln('M22 4Q52 32 22 60', H.F(m || 'madera', 'h'), 3.6) + H.ln('M23.4 7Q48 32 23.4 57', '#fff', .5, .4) +
      `<circle cx="22" cy="4.4" r="2" fill="${H.F('oro')}" ${H.K}/><circle cx="22" cy="59.6" r="2" fill="${H.F('oro')}" ${H.K}/>` +
      H.sh('M34.2 26.4H39.8V37.6H34.2Z', H.F('cuero', 'h')) + H.wrap(34.2, 39.8, 26.6, 37.4, 1.8) + H.sh('M33.4 25H40.6V26.8H33.4ZM33.4 37.2H40.6V39H33.4Z', H.F('oro', 'v')) + H.gem(37, 32, 1.4, '#3ac27a'),
    boot: (H, m) => H.T('translate(32 32) scale(1.05) translate(-21 -24)', H.sh('M8 4H24V26L34 30Q40 32 40 38V42H2V30Q8 28 8 22Z', H.F(m || 'cuero', 'v')) + H.sh('M2 38H40V44H2Z', H.F('madera', 'v')) + H.hl('M11 6V24', .6, 1.2) + H.ln('M8 12H24M8 18H24', '#0a0d1a', .8, .4)),
    crystal: (H, m) => H.halo(`<path d="M32 4L44 18L40 52L32 60L24 52L20 18Z" fill="${EMBLEMA.PAL[m || 'hielo'][1]}"/>`) + H.sh('M32 4L44 18L40 52L32 60L24 52L20 18Z', H.F(m || 'hielo', 'h')) +
      H.sh('M32 4L44 18L32 24L20 18Z', H.F(m || 'hielo', 'v')) + '<path d="M32 24L44 18L40 52L32 60Z" fill="#000" opacity=".2"/>' +
      H.ln('M32 24V60M26 30L32 24L38 30M24 52L32 42L40 52', '#fff', .5, .4) + H.hl('M24 20L26.5 48', .8, 1) + H.spark(26, 12, 4),
    bolt: (H, m) => H.halo('<path d="M37 2L15 34H29L22 62L49 25H34L43 2Z" fill="#fff6a0"/>') + H.sh('M37 2L15 34H29L22 62L49 25H34L43 2Z', H.F(m || 'rayo', 'v')) +
      '<path d="M43 2L34 25H49L22 62L29 34Z" fill="#000" opacity=".18"/>' + H.ln('M37.6 5L20 31.4H31.4L26 54', '#fff', 1, .9) + H.spark(22, 60, 5) + H.spark(40, 4, 4),
    star: (H, m) => H.halo(`<path d="M32 4L39 23L59 24L43 36L49 56L32 44L15 56L21 36L5 24L25 23Z" fill="${EMBLEMA.PAL[m || 'luz'][1]}"/>`) + H.sh('M32 4L39 23L59 24L43 36L49 56L32 44L15 56L21 36L5 24L25 23Z', H.F(m || 'luz')) +
      '<path d="M32 4L32 31L39 23Z M59 24L32 31L43 36Z M49 56L32 31L32 44Z M15 56L32 31L21 36Z M5 24L32 31L25 23Z" fill="#000" opacity=".22"/>' +
      '<path d="M32 4L32 31L25 23Z M5 24L32 31L21 36Z" fill="#fff" opacity=".3"/>' + H.gem(32, 31, 2.6, '#fff3b0'),
    moon: (H, m) => H.sh('M40 5A27 27 0 1 0 40 59A21 21 0 1 1 40 5Z', H.F(m || 'hueso', 'd')) + '<circle cx="20" cy="40" r="3" fill="#000" opacity=".15"/><circle cx="16" cy="26" r="2" fill="#000" opacity=".15"/>',
    sun: (H, m) => H.halo('<circle cx="32" cy="32" r="20" fill="#ffd970"/>') +
      Array.from({ length: 12 }, (_, i) => { const a = i * 30, L = i % 2 ? 23 : 28; return `<g transform="rotate(${a} 32 32)"><path d="M29.6 18L32 ${32 - L}L34.4 18Z" fill="${H.F(m || 'oro', 'h')}" stroke="rgba(4,6,14,.6)" stroke-width=".5"/><path d="M32 ${33 - L}V18.4" stroke="#fff" stroke-width=".5" opacity=".7"/></g>` }).join('') +
      `<circle cx="32" cy="32" r="14" fill="${H.F(m || 'oro', 'v')}" ${H.K}/><circle cx="32" cy="32" r="10.6" fill="${H.F('luz', 'd')}" ${H.K}/>` +
      H.grab('M32 32m-12.4 0a12.4 12.4 0 1 0 24.8 0a12.4 12.4 0 1 0 -24.8 0', .5) + H.gem(32, 32, 3.4, '#ff9a1e') + H.hl('M23 27Q25 21 31 20', .9, 1.2),
    cross: (H, m) => H.sh('M27 5H37L36 23H55V33H36L37 59H27L28 33H9V23H28Z', H.F(m || 'oro', 'v')) + H.hl('M29 8V21M12 25H26', .85, 1.2),
    cloud: (H, m) => H.halo('<path d="M10 38Q6 26 18 24Q20 12 32 14Q42 8 48 18Q60 18 58 30Q62 40 52 42H14Q8 42 10 38Z" fill="#cfd8ea"/>') +
      `<path d="M10 38Q6 26 18 24Q20 12 32 14Q42 8 48 18Q60 18 58 30Q62 40 52 42H14Q8 42 10 38Z" fill="${H.F(m || 'noche', 'v')}" opacity=".92"/>` +
      '<path d="M12 40Q30 34 56 40V42H14Z" fill="#000" opacity=".25"/>' + H.hl('M16 26Q22 18 30 18M34 16Q40 12 46 18', .6, 1),
    tornado: (H, m) => H.halo('<path d="M8 10Q32 2 56 10Q44 30 34 56Q30 58 30 52Q24 30 8 10Z" fill="#d6fff4"/>') +
      `<path d="M8 10Q32 2 56 10Q46 22 40 34Q35 46 34 56Q31 58 30 53Q28 40 22 28Q16 18 8 10Z" fill="${H.F(m || 'viento', 'h')}" opacity=".9"/>` +
      '<path d="M32 6Q56 8 56 10Q46 22 40 34Q35 46 34 56Q31 58 31 53Z" fill="#000" opacity=".18"/>' +
      H.grab('M12 13Q32 19 52 12M17 21Q32 26 47 20M22 30Q32 34 42 29M26 39Q32 42 38 38M29 47Q32 49 35 46', .6) + H.hl('M14 12Q24 22 28 40', .6, 1),
    wolf: (H, m) => H.sh('M14 58L18 36Q16 28 20 22L22 12L27 20Q32 18 36 20L42 14L41 24Q46 28 50 26L52 30Q48 36 40 36L36 42L40 58Z', H.F(m || 'espectro', 'v')) + '<path d="M36 42L40 58H27Q30 48 36 42Z" fill="#000" opacity=".2"/>' +
      '<path d="M22.6 14.4L25.6 19.6L23.2 20.4Z M41 16.4L39.6 22.6L37.6 21Z" fill="#000" opacity=".4"/>' +
      H.ln('M19 40Q23 38 25 42M17.6 46Q21.6 44 23.6 48M19 52Q23 50 25 54M24 30Q28 28 30 32M28 36Q32 34 33 38', '#000', .6, .35) +
      H.ln('M20 38Q24 36 26 40M19 44Q23 42 25 46', '#fff', .4, .35) + H.gem(31, 25.4, 1.4, '#ffd970') + '<path d="M44.6 31.4L46 34.4L47.6 31.6Z M41.6 32.6L42.6 35L43.8 33Z" fill="#fff"/>' +
      '<circle cx="51" cy="28.4" r="1.2" fill="#05070e"/>' + H.hl('M21 24Q24 18 28 20.6M30 19.6Q34 19 37 21', .7, .8),
    bear: (H, m) => `<circle cx="17" cy="17" r="6.4" fill="${H.F(m || 'bestia', 'v')}" ${H.K}/><circle cx="47" cy="17" r="6.4" fill="${H.F(m || 'bestia', 'v')}" ${H.K}/><circle cx="17" cy="17" r="3" fill="#000" opacity=".4"/><circle cx="47" cy="17" r="3" fill="#000" opacity=".4"/>` +
      H.sh('M32 13Q50 13 52 32L50 44Q44 55 32 56Q20 55 14 44L12 32Q14 13 32 13Z', H.F(m || 'bestia', 'v')) + '<path d="M32 13Q50 13 52 32L50 44Q44 55 32 56Z" fill="#000" opacity=".2"/>' +
      H.ln('M14 30L17.6 28.6M13.6 36L17.4 35.4M15.4 42L18.6 40.6M50 30L46.4 28.6M50.4 36L46.6 35.4M48.6 42L45.4 40.6M25 17L26.4 20.4M32 16V19.6M39 17L37.6 20.4', '#000', .7, .45) +
      H.sh('M19 23.4L29 28.4L28 30L18.4 25.6Z M45 23.4L35 28.4L36 30L45.6 25.6Z', '#140a04') + H.gem(24.6, 29.4, 1.4, '#ffb020') + H.gem(39.4, 29.4, 1.4, '#ffb020') +
      H.grab('M20 21.6L27.6 33.4', .7) + H.sh('M24.4 37Q32 32 39.6 37Q40.4 46 32 47.4Q23.6 46 24.4 37Z', H.F('bestia', 'v')) +
      '<ellipse cx="32" cy="36.6" rx="3.4" ry="2.4" fill="#0a0d1a"/><ellipse cx="31" cy="35.8" rx="1.1" ry=".6" fill="#fff" opacity=".8"/>' +
      '<path d="M26.4 42.4Q32 40.6 37.6 42.4Q36.6 47.6 32 48Q27.4 47.6 26.4 42.4Z" fill="#2a0606"/>' + '<path d="M27.6 42.4L28.8 46L30 42Z M34 42L35.2 46L36.4 42.4Z" fill="#f6efe0"/>' + H.hl('M17 27Q21 16.6 31 15', .6, 1),
    paw: (H, m) => H.sh('M22 34Q32 28 42 34Q48 44 40 52Q32 56 24 52Q16 44 22 34Z', H.F(m || 'bestia', 'v')) + '<path d="M32 30.4Q38 30.6 42 34Q48 44 40 52Q36 54 32 54.4Z" fill="#000" opacity=".2"/>' + H.hl('M22.4 38Q26 32.6 31 32', .7, 1) +
      [[14, 26, -20], [24, 16, -8], [40, 16, 8], [50, 26, 20]].map(([x, y, a]) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="6.4" fill="${H.F(m || 'bestia', 'v')}" ${H.K} transform="rotate(${a} ${x} ${y})"/>` +
        `<path d="M${x - 1.4} ${y - 6}L${x} ${y - 10.6}L${x + 1.4} ${y - 6}Z" fill="${H.F('hueso', 'v')}" stroke="rgba(0,0,0,.6)" stroke-width=".4" transform="rotate(${a} ${x} ${y})"/>` + `<ellipse cx="${x - 1.4}" cy="${y - 2}" rx="1.3" ry="1.8" fill="#fff" opacity=".5"/>`).join(''),
    dragon: (H, m) => H.sh('M14 30Q8 42 10 60H30Q26 46 31 37L22 35Z', H.F(m || 'ki', 'h')) + '<path d="M22 35L31 37Q26 46 30 60H22Q20 46 22 35Z" fill="#000" opacity=".25"/>' +
      [[17, 40], [21, 44], [16, 47], [20, 51], [15, 54], [24, 55]].map(([x, y]) => H.ln(`M${x - 2.2} ${y}Q${x} ${y + 2.4} ${x + 2.2} ${y}`, '#000', .55, .45) + H.ln(`M${x - 1.8} ${y - .5}Q${x} ${y + 1.5} ${x + 1.8} ${y - .5}`, '#fff', .35, .4)).join('') +
      H.sh('M14 31L6 34L11.6 37.6L4 43L10.6 45L5 52L11 52.6', H.F('oro', 'v')) +
      H.sh('M24 20Q14 11 5 10.4Q12.6 14.4 19 24Z', H.F('hueso', 'v')) + H.sh('M30 18.4Q25 6 16 2Q21.4 10 25.4 20.6Z', H.F('hueso', 'v')) + H.ln('M20 15L18.4 17.4M24 11L22 13', '#000', .5, .45) +
      '<path d="M43 31.6L58.6 32.8L56.6 40L44 34.4Z" fill="#2a0606"/>' +
      H.sh('M22 37L44 34.2L56.4 40.2L54.4 42.6L40 41.6Q30 44.4 22 42Z', H.F(m || 'ki', 'v')) +
      H.sh('M14 31Q17 18 32 17.6L45 21.6Q55 23.6 60.6 30.4L58.6 33.4L44 32Z', H.F(m || 'ki', 'v')) + '<path d="M14 31Q24 30 44 32L58.6 33.4L60.6 30.4Q46 28 14 31Z" fill="#000" opacity=".22"/>' +
      '<path d="M46 32.2L47.2 35.4L48.4 32.4Z M50 32.6L51.2 35.8L52.4 32.8Z M54 33L55 35.8L56 33.2Z M46 34.6L47.4 31.8L48.6 35Z M50.6 36.4L52 33.6L53.2 37Z" fill="#f6efe0"/>' +
      H.grab('M30 21.6Q38 19.6 45 24', .65) + H.gem(38.4, 25.2, 1.9, '#ffb020') + '<path d="M38.4 23.6Q39 25.2 38.4 26.8Q37.8 25.2 38.4 23.6Z" fill="#05070e"/>' +
      '<ellipse cx="56.6" cy="28.6" rx="1.1" ry=".6" fill="#05070e"/>' + H.hl('M18 26Q23 19.6 32 19.2', .6, .9) + H.ln('M60 36Q63 38 64 42', '#fff6c4', .8, .6),
    serpent: (H, m) => H.halo(H.ln('M22 60Q6 46 20 34Q36 26 28 16Q24 8 34 4', '#8cf5dc', 9)) + H.ln('M22 60Q6 46 20 34Q36 26 28 16Q24 8 34 4', '#0a0d1a', 9) + H.ln('M22 60Q6 46 20 34Q36 26 28 16Q24 8 34 4', H.F(m || 'ki', 'h'), 6.4) +
      H.sh('M34 4L44 2L48 8L42 12L36 10Z', H.F('oro')) + '<circle cx="43" cy="6" r="1.1" fill="#0a0d1a"/>',
    heart: (H, m) => H.halo(`<path d="M32 56Q8 40 8 24Q8 12 20 12Q28 12 32 20Q36 12 44 12Q56 12 56 24Q56 40 32 56Z" fill="${EMBLEMA.PAL[m || 'sangre'][1]}"/>`) + H.sh('M32 56Q8 40 8 24Q8 12 20 12Q28 12 32 20Q36 12 44 12Q56 12 56 24Q56 40 32 56Z', H.F(m || 'sangre', 'v')) +
      '<path d="M32 20Q36 12 44 12Q56 12 56 24Q56 40 32 56Z" fill="#000" opacity=".24"/>' + H.ln('M32 20V55M32 20L19 29.6L32 55L45 29.6L32 20M8.6 24L19 29.6M55.4 24L45 29.6', '#fff', .5, .38) +
      '<path d="M32 20L19 29.6L32 34Z" fill="#fff" opacity=".18"/>' + H.hl('M13 22Q14 15 20.6 14.6', .9, 1.4) + H.spark(19, 19, 5),
    book: (H, m) => H.sh('M6 16Q20 10 32 16V54Q20 48 6 54Z', H.F('hueso', 'h')) + H.sh('M58 16Q44 10 32 16V54Q44 48 58 54Z', H.F('hueso', 'h')) + '<path d="M32 16V54Q44 48 58 54V16Q44 10 32 16Z" fill="#000" opacity=".1"/>' +
      H.ln('M10 22Q20 18 28 22M10 27Q20 23 28 27M10 32Q20 28 28 32M36 22Q44 18 54 22M36 27Q44 23 54 27M36 32Q44 28 54 32', '#6a6252', .8, .6) +
      H.halo('<circle cx="44" cy="40" r="6" fill="#cc9eff"/>') + H.ln('M44 35V45M40 37.6L44 40L48 37.6M41 43L44 41L47 43', '#f6ecff', 1, .95) +
      H.sh('M4 54Q18 50 32 56Q46 50 60 54V58.6H4Z', H.F(m || 'arcano', 'v')) + H.sh('M4 54.4H10V58.6H4ZM54 54.4H60V58.6H54Z', H.F('oro', 'v')) + H.gem(32, 56.6, 1.6, '#d8263a') + H.ln('M32 16V55', '#000', .6, .35),
    feather: (H, m) => H.sh('M32 4Q42 14 40 34Q38 48 32 60Q26 48 24 34Q22 14 32 4Z', H.F(m || 'viento', 'h')) + H.ln('M32 8V58', '#0a0d1a', 1.2, .6) + H.ln('M32 18L38 14M32 26L39 22M32 34L39 30M32 18L26 14M32 26L25 22M32 34L25 30', '#0a0d1a', .8, .4),
    chain: (H, m) => [[14, 46, -40], [26, 34, 50], [38, 22, -40], [50, 10, 50]].map(([x, y, a]) => H.T(`translate(${x} ${y}) rotate(${a})`, `<rect x="-9" y="-5.5" width="18" height="11" rx="5.5" fill="none" stroke="#0a0d1a" stroke-width="6.4"/><rect x="-9" y="-5.5" width="18" height="11" rx="5.5" fill="none" stroke="${H.F(m || 'acero', 'v')}" stroke-width="3.6"/>`)).join(''),
    trap: (H, m) => H.sh('M8 40Q8 18 32 18Q56 18 56 40Z', H.F(m || 'acero', 'v')) + H.sh('M12 40L16 30L20 40L24 30L28 40L32 30L36 40L40 30L44 40L48 30L52 40Z', H.F('hueso', 'v')) + H.sh('M6 40H58V46H6Z', H.F('acero', 'v')) + H.ln('M32 46V58M22 58H42', '#0a0d1a', 2.4, .9),
    bomb: (H, m) => `<circle cx="30" cy="38" r="17" fill="${H.F(m || 'acero', 'd')}" ${H.K}/>` + '<path d="M30 21A17 17 0 0 1 30 55A12 17 0 0 0 30 21Z" fill="#000" opacity=".3"/>' +
      H.ln('M13.4 38Q30 44 46.6 38', '#000', 1.6, .45) + H.ln('M13.4 37Q30 43 46.6 37', H.F('oro', 'h'), 1.4) + [18, 24, 30, 36, 42].map(x => H.rivet(x, 38 + Math.sin((x - 13) / 34 * Math.PI) * 3, .75)).join('') +
      H.sh('M25.6 19.4H34.4V24.4H25.6Z', H.F('acero', 'h')) + H.ln('M30 19.4Q31 12 38 10.4', '#5a3a1c', 1.4) + H.halo('<circle cx="38.6" cy="10" r="3.4" fill="#ffb020"/>') + '<circle cx="38.6" cy="10" r="1.2" fill="#fff"/>' + H.hl('M19 30Q21 24 27 22.6', .8, 1.3),
    portal: (H, m) => [26, 20, 14, 8].map((r, i) => `<ellipse cx="32" cy="34" rx="${r}" ry="${r * .75}" fill="none" stroke="${['#a476ff', '#cc9eff', '#efe2ff', '#a476ff'][i]}" stroke-width="${3 - i * .4}" opacity="${.95 - i * .1}"/>`).join('') + '<ellipse cx="32" cy="34" rx="6" ry="4.5" fill="#000"/>',
    bell: (H, m) => H.sh('M32 6Q18 6 18 26V40L12 47H52L46 40V26Q46 6 32 6Z', H.F(m || 'oro', 'h')) + `<circle cx="32" cy="51" r="4" fill="${H.F('oro')}" ${H.K}/>` + H.hl('M23 14Q22 24 22.5 36', .8, 1.6),
    note: (H, m) => H.sh('M22 46Q22 40 28 40Q32 40 32 44V12L52 6V40Q52 46 46 46Q40 46 40 41Q40 36 46 36Q48 36 50 37V14L34 18V46Q34 52 28 52Q22 52 22 46Z', H.F(m || 'oro', 'v')),
    scroll: (H, m) => H.sh('M14 12H50V52H14Z', H.F('hueso', 'v')) + `<rect x="8" y="8" width="48" height="7" rx="3.5" fill="${H.F(m || 'madera', 'v')}" ${H.K}/><rect x="8" y="49" width="48" height="7" rx="3.5" fill="${H.F(m || 'madera', 'v')}" ${H.K}/>` + H.ln('M20 22H44M20 28H44M20 34H38M20 40H42', '#6a6252', 1.4, .7),
    chalice: (H, m) => H.sh('M14 10H50Q50 32 32 34Q14 32 14 10Z', H.F(m || 'oro', 'h')) + '<ellipse cx="32" cy="11" rx="17.6" ry="3.2" fill="#3a060a"/><ellipse cx="32" cy="11.6" rx="15" ry="2.2" fill="#c81e2a"/>' +
      H.grab('M16.4 18Q32 22 47.6 18', .55) + H.gem(32, 22.6, 2.2, '#2f8fe0') + H.gem(22, 21, 1.3, '#3ac27a') + H.gem(42, 21, 1.3, '#3ac27a') +
      H.sh('M29 34H35V48H29Z', H.F(m || 'oro', 'h')) + H.sh('M27 39H37V42H27Z', H.F(m || 'oro', 'v')) + H.sh('M20 48H44L46 54H18Z', H.F(m || 'oro', 'v')) + H.hl('M18 14Q20 26 26 30', .8, 1.2),
    ghost: (H, m) => H.halo(`<path d="M18 58V28Q18 10 32 10Q46 10 46 28V58L41 53L36 58L32 53L28 58L23 53Z" fill="${EMBLEMA.PAL[m || 'espectro'][1]}"/>`) + H.sh('M18 58V28Q18 10 32 10Q46 10 46 28V58L41 53L36 58L32 53L28 58L23 53Z', H.F(m || 'espectro', 'v'), 'opacity=".93"') +
      '<path d="M32 10Q46 10 46 28V58L41 53L36 58L32 53Z" fill="#000" opacity=".18"/>' + '<path d="M22.5 31Q22 18 32 17Q42 18 41.5 31Q38 37 32 37Q26 37 22.5 31Z" fill="#05070e" opacity=".88"/>' +
      H.gem(27.6, 27.4, 1.7, '#9ef4ff') + H.gem(36.4, 27.4, 1.7, '#9ef4ff') + H.ln('M26 39Q24.6 48 27 55M38 39Q39.4 48 37 55M32 40V52', '#000', .6, .3) +
      H.ln('M18 50Q13 55 9 52M46 50Q51 55 55 52M20 42Q14 44 11 40', '#fff', .6, .4) + H.hl('M21 26Q22 15 31 12.6', .7, 1),
    imp: (H, m) => H.sh('M14 10L22 24Q32 20 42 24L50 10L48 28Q52 34 50 42Q44 54 32 54Q20 54 14 42Q12 34 16 28Z', H.F(m || 'sangre', 'v')) + '<path d="M32 21.6Q38 22 42 24L50 10L48 28Q52 34 50 42Q44 54 32 54Z" fill="#000" opacity=".2"/>' +
      H.sh('M14 10L17.6 19L21 22.6L19.2 16Z M50 10L46.4 19L43 22.6L44.8 16Z', H.F('hueso', 'v')) + H.grab('M24 30Q28 28 30 31M40 30Q36 28 34 31', .55) +
      '<path d="M21 34L28 37L21 39.4Z M43 34L36 37L43 39.4Z" fill="#05070e"/>' + H.gem(24, 36.6, 1.4, '#ffd970') + H.gem(40, 36.6, 1.4, '#ffd970') +
      H.ln('M25 46Q32 51 39 46', '#0a0d1a', 1.4) + '<path d="M27.4 47.2L28.6 50L29.8 47.8Z M34.2 47.8L35.4 50L36.6 47.2Z" fill="#fff"/>' + H.hl('M18 30Q20 25 25 24', .6, 1),
    hawk: (H, m) => H.sh('M32 24Q22 10 2 10Q12 16 14 22Q20 22 24 28Q28 34 32 46Q36 34 40 28Q44 22 50 22Q52 16 62 10Q42 10 32 24Z', H.F(m || 'bestia', 'v')) + H.sh('M28 24Q32 16 36 24L32 30Z', H.F('hueso', 'v')) + H.sh('M30 26L32 30L34 26Z', '#ffc43a'),
    meteor: (H, m) => H.halo(H.ln('M60 4L30 34', '#ff9a2a', 12)) + H.ln('M58 6L32 32', '#ffd36a', 6, .9) + `<circle cx="26" cy="38" r="14" fill="${H.F(m || 'piedra', 'd')}" ${H.K}/>` + H.ln('M18 34Q22 30 26 34M28 44Q32 40 34 44', '#24201a', 1.2, .7) + H.halo('<circle cx="34" cy="30" r="6" fill="#ffc43a"/>'),
    drop: (H, m) => H.halo(`<path d="M32 6Q50 30 50 40Q50 56 32 56Q14 56 14 40Q14 30 32 6Z" fill="${EMBLEMA.PAL[m || 'vida'][1]}"/>`) + H.sh('M32 6Q50 30 50 40Q50 56 32 56Q14 56 14 40Q14 30 32 6Z', H.F(m || 'vida', 'v')) + '<path d="M32 6Q50 30 50 40Q50 56 32 56Z" fill="#000" opacity=".2"/>' +
      '<ellipse cx="32" cy="47" rx="11" ry="5" fill="#fff" opacity=".18"/>' + H.hl('M21.6 38Q21.6 29 27.6 21', .9, 1.6) + '<ellipse cx="24.6" cy="44" rx="2" ry="3" fill="#fff" opacity=".75"/>' + H.spark(41, 18, 4),
    helm: (H, m) => H.sh('M12 42Q12 12 32 10Q52 12 52 42V50H41V38H23V50H12Z', H.F(m || 'acero', 'h')) + '<path d="M32 10Q52 12 52 42V50H41V38H32Z" fill="#000" opacity=".2"/>' +
      H.sh('M32 10Q40 1.6 51 3.6Q43 6 37 12.4Z', H.F('sangre', 'v')) + H.ln('M36 9Q42 5 48 4.6', '#000', .4, .4) +
      H.sh('M30 9.4H34V44H30Z', H.F('oro', 'h')) + H.sh('M15.5 27.6H29V31.4H15.5ZM35 27.6H48.5V31.4H35Z', '#05070e') +
      H.grab('M14 23.5Q22 20 29.6 20.4M34.4 20.4Q42 20 50 23.5', .55) + [15.5, 20.5, 43.5, 48.5].map(x => H.rivet(x, 35, .9)).join('') + H.hl('M15.4 24Q19 14 29 12.6', .8, 1.2),
    horn: (H, m) => H.sh('M8 50Q6 30 20 22Q36 14 56 8Q46 20 44 30Q40 44 26 50Q16 54 8 50Z', H.F(m || 'hueso', 'd')) + H.ln('M18 26L24 44M28 20L34 40', '#a8987a', 2, .8) + H.sh('M4 46H16V56H4Z', H.F('oro', 'v')),
    spear: (H, m) => H.sh('M31 22H33.4V62H31Z', H.F('madera', 'h')) + H.wrap(31, 33.4, 40, 50, 2) +
      H.sh('M32.2 2L38.6 14Q39 19 34.2 23H30.2Q25.4 19 25.8 14Z', H.F(m || 'acero', 'h')) + '<path d="M32.2 2L38.6 14Q39 19 34.2 23H32.2Z" fill="#000" opacity=".26"/>' +
      '<path d="M31.6 7H32.8V19L32.2 20L31.6 19Z" fill="#0a0e1c" opacity=".4"/>' + H.hl('M27.4 14.5L31.4 5', .8, .5) +
      H.sh('M28.8 22.6H35.6V27.4H28.8Z', H.F('oro', 'v')) + H.gem(32.2, 25, 1.5, '#d8263a') + H.ln('M30.2 28Q26.4 34 27.4 41M31.4 28Q29.4 35 30.4 43M29.2 28Q24.8 33 25 38', '#b8323a', 1, .85),
    pearl: (H, m) => H.halo(`<circle cx="32" cy="32" r="18" fill="${EMBLEMA.PAL[m || 'ki'][1]}"/>`) + `<circle cx="32" cy="32" r="16" fill="${H.R(m || 'ki')}" ${H.K}/>` + '<circle cx="26" cy="25" r="4.4" fill="#fff" opacity=".9"/>',
    scales: (H, m) => H.sh('M32 6Q54 10 54 30Q54 50 32 58Q10 50 10 30Q10 10 32 6Z', H.F(m || 'ki', 'v')) + [[22, 22], [32, 20], [42, 22], [18, 32], [27, 32], [37, 32], [46, 32], [22, 42], [32, 42], [42, 42], [32, 51]].map(([x, y]) => H.ln(`M${x - 5} ${y}Q${x} ${y + 6} ${x + 5} ${y}`, '#06322e', 1.4, .7)).join(''),
    gem: (H, m) => H.halo(`<path d="M18 18H46L56 30L32 58L8 30Z" fill="${EMBLEMA.PAL[m || 'hielo'][1]}"/>`) + H.sh('M18 18H46L56 30L32 58L8 30Z', H.F(m || 'hielo', 'h')) +
      '<path d="M18 18L26 30H8Z M32 18L26 30H38Z" fill="#fff" opacity=".3"/><path d="M46 18L56 30H38Z" fill="#000" opacity=".15"/><path d="M8 30H26L32 58Z" fill="#000" opacity=".12"/><path d="M38 30H56L32 58Z" fill="#000" opacity=".3"/>' +
      H.ln('M8 30H56M18 18L26 30L32 58L38 30L46 18M26 30L32 18L38 30', '#fff', .5, .45) + H.spark(20, 21, 5),
    anchor: (H, m) => `<circle cx="32" cy="12" r="5" fill="none" stroke="#0a0d1a" stroke-width="5.6"/><circle cx="32" cy="12" r="5" fill="none" stroke="${H.F(m || 'tiempo', 'v')}" stroke-width="3"/>` +
      H.sh('M30 17H34V52H30ZM20 24H44V28H20Z', H.F(m || 'tiempo', 'v')) + H.ln('M10 38Q14 56 32 56Q50 56 54 38', '#0a0d1a', 6) + H.ln('M10 38Q14 56 32 56Q50 56 54 38', H.F(m || 'tiempo', 'h'), 3.4) + H.sh('M6 40L10 32L16 40ZM58 40L54 32L48 40Z', H.F(m || 'tiempo', 'v')),
    lotus: (H, m) => [-60, -30, 0, 30, 60].map(a => H.T(`rotate(${a} 32 48)`, H.sh('M32 48Q22 32 32 12Q42 32 32 48Z', H.F(m || 'ki', 'v')))).join('') + H.sh('M14 48Q32 58 50 48Q32 52 14 48Z', H.F('vida', 'v')),
    crown: (H, m) => H.sh('M10 46L8 18L20 30L32 10L44 30L56 18L54 46Z', H.F(m || 'oro', 'v')) + '<path d="M32 10L44 30L56 18L54 46H32Z" fill="#000" opacity=".16"/>' +
      `<circle cx="8" cy="17" r="2.2" fill="${H.F('hueso')}" ${H.K}/><circle cx="32" cy="9" r="2.4" fill="${H.F('hueso')}" ${H.K}/><circle cx="56" cy="17" r="2.2" fill="${H.F('hueso')}" ${H.K}/>` +
      H.sh('M9.6 44H54.4V54H9.6Z', H.F(m || 'oro', 'v')) + H.grab('M11 46.4H53M11 51.6H53', .5) + H.gem(32, 49, 2.6, '#d8263a') + H.gem(21, 49, 1.8, '#2f8fe0') + H.gem(43, 49, 1.8, '#2f8fe0') +
      H.gem(32, 30, 2, '#3ac27a') + H.hl('M11.6 22L13 42', .7, .8),
    mask: (H, m) => H.sh('M10 22Q10 12 32 12Q54 12 54 22Q54 46 32 56Q10 46 10 22Z', H.F(m || 'hueso', 'v')) + '<path d="M32 12Q54 12 54 22Q54 46 32 56Z" fill="#000" opacity=".16"/>' +
      H.ln('M11 22Q11 13.4 32 13.4Q53 13.4 53 22', H.F('oro', 'h'), 2) + H.grab('M14 34Q18 40 22 38M50 34Q46 40 42 38M20 18Q26 15 30 17.6M44 18Q38 15 34 17.6', .55) +
      H.sh('M16 26Q22 22 28 28Q22 32 16 26ZM48 26Q42 22 36 28Q42 32 48 26Z', '#05070e') + '<circle cx="22" cy="27" r="1.1" fill="#ff5a46"/><circle cx="42" cy="27" r="1.1" fill="#ff5a46"/>' +
      H.ln('M26 44Q32 40 38 44', '#0a0d1a', 1.4) + H.gem(32, 20, 2.2, '#d8263a') + H.hl('M14 21Q16 14.6 26 14', .8, 1.1),
    hourglass: (H, m) => H.sh('M20 10H44V14Q44 24 36 32Q44 40 44 50V54H20V50Q20 40 28 32Q20 24 20 14Z', H.F(m || 'arcano', 'v')) + H.sh('M16 6H48V11H16ZM16 53H48V58H16Z', H.F('oro', 'v')) + '<path d="M25 48Q32 40 39 48V52H25Z" fill="#fff3b0"/><path d="M26 18H38Q36 24 32 26Q28 24 26 18Z" fill="#fff3b0"/>',
    clock: (H, m) => `<circle cx="32" cy="32" r="24" fill="${H.F('oro', 'v')}" ${H.K}/><circle cx="32" cy="32" r="19" fill="${H.F(m || 'hueso', 'v')}" ${H.K}/>` + H.rays(32, 32, 15, 18, 12, '#2a2616', 1.4, .9) + H.ln('M32 32V18M32 32L42 37', '#0a0d1a', 2.4),
    target: (H, m) => [22, 16, 10, 4].map((r, i) => `<circle cx="32" cy="32" r="${r}" fill="${H.F(i % 2 ? 'hueso' : (m || 'sangre'), 'v')}" ${H.K}/>`).join(''),
    buckler: (H, m) => `<circle cx="32" cy="32" r="24" fill="${H.F(m || 'madera', 'v')}" ${H.K}/><circle cx="32" cy="32" r="19" fill="none" stroke="${H.F('acero', 'h')}" stroke-width="4"/><circle cx="32" cy="32" r="7" fill="${H.F('acero')}" ${H.K}/>` + H.hl('M16 22Q20 14 28 11', .7, 1.4),
    pillar: (H, m) => H.sh('M20 14H44V52H20Z', H.F(m || 'piedra', 'h')) + H.sh('M14 8H50V14H14ZM14 52H50V58H14Z', H.F(m || 'piedra', 'v')) + H.ln('M26 16V50M32 16V50M38 16V50', '#24201a', 1, .5),
    threads: (H, m) => H.ln('M12 46L32 14L52 46Z', '#ff5a46', 1.6, .9) + H.halo(H.ln('M12 46L32 14L52 46Z', '#ff5a46', 2)) + [[12, 46], [32, 14], [52, 46]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="${H.F(m || 'sombra', 'v')}" ${H.K}/>`).join(''),
    smoke: (H, m) => [[24, 38, 14, .85], [40, 36, 13, .75], [32, 25, 12, .65]].map(([x, y, r, o]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${H.R(m || 'piedra')}" opacity="${o}"/>`).join('') +
      H.halo('<circle cx="32" cy="34" r="16" fill="#cfd6e0"/>') + H.hl('M16 34Q18 26 26 24', .5, 1),
    claw: (H, m) => H.glow(H.ln('M14 8Q24 30 20 56M28 6Q38 28 34 56M42 8Q52 30 48 56', m ? EMBLEMA.PAL[m][1] : '#fff6c4', 3.4)),
    knee: (H, m) => H.sh('M14 10H30L40 32L52 50L44 56L32 40L18 30Z', H.F('cuero', 'v')) + H.sh('M26 22Q40 20 42 34Q36 44 28 38Q20 32 26 22Z', H.F(m || 'acero', 'd')) + H.hl('M30 25Q38 24 39 31', .85, 1.3),
    banner: (H, m) => H.sh('M14 4H18V60H14Z', H.F('madera', 'h')) + H.sh('M18 8H52L44 22L52 36H18Z', H.F(m || 'sangre', 'v')) + H.sh('M30 14L33 20L39 21L34.5 25L36 31L30 28L24 31L25.5 25L21 21L27 20Z', H.F('oro')),
    imp2: (H, m) => P.imp(H, m),
    chains: (H, m) => P.chain(H, m),
    orb: (H, m) => H.halo(`<circle cx="32" cy="30" r="18" fill="${EMBLEMA.PAL[m || 'arcano'][1]}"/>`) + `<circle cx="32" cy="30" r="15" fill="${H.F(m || 'arcano', 'v')}" ${H.K}/>` +
      H.ln('M22 33Q28 22 39 27Q35 38 27 36', '#fff', .8, .55) + '<circle cx="32" cy="30" r="4" fill="#fff" opacity=".55"/>' + '<ellipse cx="26" cy="23" rx="3.4" ry="2" fill="#fff" opacity=".85" transform="rotate(-30 26 23)"/>' +
      H.sh('M17 37Q19 50 32 51Q45 50 47 37L43 40Q41 47 32 47.4Q23 47 21 40Z', H.F('oro', 'v')) + H.sh('M26 50H38L40 56H24Z', H.F('oro', 'v')) + H.gem(32, 50, 1.5, '#d8263a')
  };

  // ---------- efectos ----------
  const FX = {
    rays: (H, p, n) => H.rays(32, 32, 10, 34, +n || 14, '#fff', 1.4, .4),
    rays2: (H, p) => H.rays(32, 32, 16, 34, 24, EMBLEMA.PAL[p][0], 1, .45),
    rings: (H, p) => [14, 21, 28].map((r, i) => `<circle cx="32" cy="32" r="${r}" fill="none" stroke="${EMBLEMA.PAL[p][0]}" stroke-width="${1.8 - i * .4}" opacity="${.75 - i * .2}"/>`).join(''),
    runes: (H, p) => `<circle cx="32" cy="32" r="27" fill="none" stroke="${EMBLEMA.PAL[p][0]}" stroke-width="1.2" opacity=".75"/><circle cx="32" cy="32" r="23" fill="none" stroke="${EMBLEMA.PAL[p][0]}" stroke-width="2.4" stroke-dasharray="1.6 3.2" opacity=".7"/>`,
    aura: (H, p) => H.halo(`<circle cx="32" cy="32" r="20" fill="${EMBLEMA.PAL[p][1]}" opacity=".85"/>`),
    speed: H => H.halo(H.ln('M2 22H24M4 32H20M2 42H26', '#fff', 2.4, .9)) + H.ln('M6 22H20M8 32H17M6 42H22', '#fff', .6, .3),
    rain: H => H.ln('M12 4L8 12M26 2L22 10M40 4L36 12M54 2L50 10M18 16L14 24M46 16L42 24', '#fff', .6, .28),
    orbit: (H, p) => `<ellipse cx="32" cy="34" rx="28" ry="12" fill="none" stroke="${EMBLEMA.PAL[p][0]}" stroke-width="1.4" stroke-dasharray="3 3" opacity=".8"/>`,
    cracks: H => Pz.crack(H, 32, 54, 1.6) + Pz.crack(H, 14, 50, .8) + Pz.crack(H, 50, 52, .8),
    vortex: (H, p) => H.ln('M32 32m-4 0a4 4 0 1 1 8 0a9 9 0 1 1 -18 0a14 14 0 1 1 28 0a20 20 0 1 1 -40 0a26 26 0 1 1 52 0', EMBLEMA.PAL[p][0], 1.6, .6),
    stars: (H, p, s) => H.dots(18, '#fff', +s || 5),
    wisps: (H, p) => H.ln('M8 56Q4 40 14 32M56 56Q62 42 50 32M20 60Q18 50 24 44M44 60Q46 50 40 44', EMBLEMA.PAL[p][0], 1.6, .55),
    ground: (H, p) => `<path d="M0 50Q32 44 64 50V64H0Z" fill="#000" opacity=".35"/>` + H.halo(`<ellipse cx="32" cy="52" rx="20" ry="4.5" fill="${EMBLEMA.PAL[p][1]}"/>`),
    beam: (H, p) => H.halo(`<path d="M24 0H40L42 64H22Z" fill="${EMBLEMA.PAL[p][1]}"/>`) + `<path d="M28 0H36L37 64H27Z" fill="#fff" opacity=".7"/>`,
    flames: H => [[10, 52, .26], [22, 56, .3], [42, 56, .3], [54, 52, .26]].map(([x, y, s]) => H.T(`translate(${x} ${y}) scale(${s}) translate(-32 -56)`, Pz.flame(H))).join(''),
    snow: H => [[12, 12], [50, 10], [8, 40], [56, 44], [22, 56], [44, 58]].map(([x, y]) => H.ln(`M${x - 3} ${y}H${x + 3}M${x} ${y - 3}V${y + 3}M${x - 2} ${y - 2}L${x + 2} ${y + 2}M${x + 2} ${y - 2}L${x - 2} ${y + 2}`, '#fff', 1, .8)).join(''),
    leaves: H => [[10, 14, 30], [54, 16, -20], [12, 50, -40], [52, 52, 50]].map(([x, y, a]) => H.T(`translate(${x} ${y}) rotate(${a})`, H.sh('M0 0Q5 -7 10 0Q5 5 0 0Z', H.F('vida')))).join(''),
    ki: (H, p) => [[12, 16], [52, 16], [10, 46], [54, 46]].map(([x, y]) => H.halo(`<circle cx="${x}" cy="${y}" r="3.6" fill="#8cf5dc"/>`) + `<circle cx="${x}" cy="${y}" r="2.6" fill="#f2fffb" ${H.K}/>`).join(''),
    hexa: (H, p) => H.ln('M32 4L56 18V46L32 60L8 46V18Z', EMBLEMA.PAL[p][0], 1.6, .6),
    tri: (H, p) => H.ln('M32 6L58 52H6Z', EMBLEMA.PAL[p][0], 1.4, .6),
    moonbg: H => `<circle cx="48" cy="14" r="8" fill="#efe6d0" opacity=".9"/>`,
    sunbg: H => H.halo('<circle cx="50" cy="12" r="10" fill="#fff3b0"/>'),
    clouds: H => `<path d="M0 0H64V14Q52 20 40 14Q30 22 18 14Q8 20 0 14Z" fill="#000" opacity=".3"/>`,
    sparks: (H, p) => H.dots(14, EMBLEMA.PAL[p][0], 29),
    slashbg: H => H.glow(H.ln('M8 54Q30 10 58 10', '#fff6d6', 3.6, .9)),
    x: H => H.halo(H.ln('M14 14L50 50M50 14L14 50', '#fff', 2, .8)) + H.ln('M14 14L50 50M50 14L14 50', '#fff', .6, .7),
    drops: H => [[14, 46], [50, 50], [24, 56]].map(([x, y]) => H.sh(`M${x} ${y - 4}Q${x + 3} ${y + 1} ${x} ${y + 3}Q${x - 3} ${y + 1} ${x} ${y - 4}Z`, H.F('sangre', 'v'))).join(''),
    poison: H => [[14, 18], [50, 14], [12, 44], [52, 48]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#9ae86a" opacity=".8"/>`).join('') + H.ln('M6 60Q14 50 10 40M58 60Q50 52 56 40', '#9ae86a', 1.6, .6),
    spark: (H, p, x, y, r) => H.spark(+x, +y, +r || 5, EMBLEMA.PAL[p][1]),
    impact: (H, p, x, y) => { const cx = +x || 32, cy = +y || 32; return H.halo(`<circle cx="${cx}" cy="${cy}" r="10" fill="#fff"/>`) + `<circle cx="${cx}" cy="${cy}" r="3.2" fill="#fff" opacity=".9"/>` +
      H.ln(`M${cx - 9} ${cy}H${cx + 9}M${cx} ${cy - 9}V${cy + 9}`, '#fff', .6, .75) + H.ln(`M${cx - 4} ${cy - 4}L${cx + 4} ${cy + 4}M${cx + 4} ${cy - 4}L${cx - 4} ${cy + 4}`, '#fff', .4, .45) },
    motion: H => H.halo(H.ln('M4 36Q14 30 20 22M2 46Q12 42 18 36', '#fff', 3, .8)),
    up: H => `<g transform="translate(18.5 18.5)"><circle r="7.4" fill="#000" opacity=".35"/><circle r="6.6" fill="#0d2a16" stroke="#7dffb4" stroke-width="1.1"/><circle r="6.6" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width=".5" transform="scale(.85)"/><path d="M0 -4L3.7 .5H1.3V4H-1.3V.5H-3.7Z" fill="#7dffb4"/></g>`,
    down: H => `<g transform="translate(18.5 18.5)"><circle r="7.4" fill="#000" opacity=".35"/><circle r="6.6" fill="#2a0d10" stroke="#ff6a6a" stroke-width="1.1"/><circle r="6.6" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width=".5" transform="scale(.85)"/><path d="M0 4L3.7 -.5H1.3V-4H-1.3V-.5H-3.7Z" fill="#ff6a6a"/></g>`,
    pasiva: H => `<circle cx="32" cy="32" r="28.2" fill="none" stroke="#e9c98a" stroke-width="1.1" stroke-dasharray="4 2.4" opacity=".85"/>` + `<g transform="translate(18.5 18.5)"><circle r="7.4" fill="#000" opacity=".35"/><circle r="6.6" fill="#2a1e08" stroke="#e9c98a" stroke-width="1.1"/><circle r="6.6" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width=".5" transform="scale(.85)"/><path d="M-2.4 3.4V-3.4H.8Q3.3 -3.4 3.3 -.9Q3.3 1.6 .8 1.6H-2.4" fill="none" stroke="#e9c98a" stroke-width="1.5" stroke-linecap="round"/></g>`,
    party: H => [20, 32, 44].map((x, i) => `<g transform="translate(${x + (x - 32) * -.1} ${i === 1 ? 51.5 : 53})"><circle cy="-6" r="3.2" fill="#fff" opacity=".9"/><path d="M-5 3Q-5 -3 0 -3Q5 -3 5 3Z" fill="#fff" opacity=".9"/></g>`).join(''),
    ki5: H => [0, 1, 2, 3, 4].map(i => { const a = -Math.PI / 2 + i * Math.PI * 2 / 5, x = 32 + Math.cos(a) * 22, y = 32 + Math.sin(a) * 22; return H.halo(`<circle cx="${x}" cy="${y}" r="4" fill="#8cf5dc"/>`) + `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="#f2fffb" stroke="#0a0d1a" stroke-width="1"/>` }).join(''),
    bubble: (H, p) => `<circle cx="32" cy="32" r="27" fill="${EMBLEMA.PAL[p][1]}" opacity=".18" stroke="${EMBLEMA.PAL[p][0]}" stroke-width="2"/>` + H.hl('M14 20Q20 10 32 7', .8, 2),
    dim: H => '<circle cx="32" cy="32" r="32" fill="#000" opacity=".25"/>',
    eclipse: H => H.halo('<circle cx="32" cy="30" r="20" fill="#ffd970"/>') + '<circle cx="32" cy="30" r="17" fill="#05030c"/>',
    redmoon: H => H.halo('<circle cx="32" cy="28" r="19" fill="#ff5a46"/>') + `<circle cx="32" cy="28" r="16" fill="${H.F('sangre', 'd')}" ${H.K}/>` + '<path d="M32 12A16 16 0 0 1 32 44A11 16 0 0 0 32 12Z" fill="#000" opacity=".3"/>' +
      [[25, 22, 3.2], [38, 33, 4], [36, 19, 2], [27, 35, 2.2]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#000" opacity=".22"/><path d="M${x - r * .7} ${y + r * .7}A${r} ${r} 0 0 0 ${x + r * .7} ${y + r * .7}" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width=".5"/>`).join(''),
    web: H => H.ln('M32 32L4 10M32 32L60 10M32 32L4 54M32 32L60 54M32 32V2M32 32V62', '#fff', .7, .4),
    claw: (H, p, m) => P.claw(H, m),
    numeral: (H, p, t) => `<text x="32" y="56.5" text-anchor="middle" font-family="Barlow Semi Condensed,sans-serif" font-weight="700" font-size="10.5" letter-spacing=".6" fill="#fff" stroke="rgba(0,0,0,.55)" stroke-width="1.6" paint-order="stroke">${t}</text>`,
  };

  const parse = (H, recipe) => {
    const [bg, back, parts, front] = recipe.split('|').map(s => s.trim());
    const fx = (s, pal) => s ? s.split(/\s+/).map(e => { const [n, ...a] = e.split(':'); if (a[0] === 'p') a.shift(); return FX[n] ? FX[n](H, pal, ...a) : '' }).join('') : '';
    const body = (parts || '').split(/\s+/).filter(Boolean).map(e => { const [n, m, r, s, dx, dy, o] = e.split(':'); if (!P[n]) return '';
      const tr = `translate(${32 + (+dx || 0)} ${32 + (+dy || 0)}) rotate(${+r || 0}) scale(${s ? +s : 1}) translate(-32 -32)`;
      const HH = Math.abs(+r || 0) > 90 ? Object.assign({}, H, { F: (pl, d) => H.F(pl, { v: 'u', u: 'v', h: 'hr', d: 'dr', hr: 'h', dr: 'd' }[d || 'd']) }) : H;
      return `<g transform="${tr}"${o ? ` opacity="${o}"` : ''}>${P[n](HH, m || undefined)}</g>` }).join('');
    return H.bg(bg).replace('<!--bg-->', '') + fx(back, bg) + `<g transform="translate(32 31) scale(.86) translate(-32 -32)">${body}</g>` + fx(front, bg);
  };

  // ---------- recetas: una por habilidad, compuestas según lo que hace ----------
  const R = {
    // Aventurero
    'Golpe Firme': 'acero | rays | sword::40:.95 | impact:p:50:14',
    'Primeros Auxilios': 'vida | leaves | drop:vida::.62:-6:4 cross:vida::.36:10:-10 | spark:p:46:16:4',
    'Carrera Corta': 'viento | speed | boot::-10:.82:6:2 | motion up',
    'Instinto de Supervivencia': 'sangre | aura | heart:sangre::.78:0:2 | pasiva',
    // Guardián / Paladín
    'Provocar': 'sangre | rings | helm:acero::.8:0:-2 | impact:p:50:14 down',
    'Dominio de la Espada': 'acero | rays2 | sword::0:.95 sword::0:.6:-14:6:.45 | pasiva',
    'Golpe de Escudo': 'acero | speed | shield::-12:.82:6:0 | impact:p:16:20 spark:p:50:48:4',
    'Carga del Guardián': 'oro | speed | shield::-8:.82:6:0 | impact:p:56:30 motion',
    'Vitalidad de Acero': 'acero | aura | heart:sangre::.5:0:6 shield::0:.95:0:0:.5 | pasiva',
    'Grito de Guerra': 'sangre | rings | horn::0:.78:2:0 | party up',
    'Contraataque': 'acero | x | shield::0:.72 sword::-130:.62:12:-6 | spark:p:20:16:5',
    'Martillo del Cielo': 'luz | beam rays | hammer:oro:20:.86:2:4 | spark:p:14:16:5 spark:p:50:22:4',
    'Cruz Brillante': 'luz | rays2 ground | cross:luz::.86:0:-2 | spark:p:32:6:5',
    'Devoción': 'oro | aura | heart:luz::.7:0:4 shield::0:.4:-14:-12 shield::0:.4:14:-12 | party',
    'Escudo de la Fe': 'oro | bubble | shield:oro::.8:0:-2 | party up',
    'Bendición del Escudo': 'oro | rays | shield::0:.82 wings:luz::.9:0:4:.7 | pasiva',
    'Lanza de Luz': 'luz | speed | spear:oro:60:.95:0:2 | spark:p:54:14:6 motion',
    'Juicio Final del Sol': 'luz | eclipse rays2 | sword:oro:180:.82:0:6 | numeral:p:FIN',
    'Santuario Solar': 'luz | runes ground | sun:luz::.95:0:-3 | party',
    'Égida Inquebrantable': 'oro | bubble rays | shield:oro::.86 crown:oro::.36:0:-4 | party up',
    'Lanza del Alba': 'luz | sunbg speed | spear:luz:70:1:-2:4 | spark:p:56:22:5',
    // Berserker
    'Sed de Sangre': 'sangre | drops | chalice:oro::.8:0:2 | pasiva',
    'Rugido Aterrador': 'sangre | rings | skull::0:.78:0:-2 | down',
    'Salto Demoledor': 'piedra | ground cracks | axe::180:.82:0:-6 | impact:p:32:52',
    'Frenesí': 'sangre | speed | axe::-30:.72:-6:0 axe::-30:.72:8:4:.5 | pasiva',
    'Golpe Desesperado': 'sangre | dim drops | heart:sangre::.6:0:4 axe::-40:.7:6:-6 | impact:p:44:20',
    'Inmortal': 'oro | rays2 aura | skull::0:.7:0:2 crown:oro::.5:0:-16 | up',
    'Aniquilación': 'fuego | ground cracks | axe::-50:.6:-14:-2 axe::-50:.6:0:-6 axe::-50:.6:14:-2 | impact:p:32:52',
    'Tormenta de Hachas': 'acero | vortex | axe::0:.6:0:-12 axe::120:.6:11:7 axe::240:.6:-11:7 | ',
    'Avatar de la Furia': 'sangre | aura rays | helm:sangre::.92:0:2 | spark:p:16:14:5 up',
    'Último Aliento': 'sangre | dim speed | heart:sangre::.48:-12:10:.8 sword::70:.86:6:-2 | motion',
    // Caballero Rúnico
    'Runa de Hielo': 'hielo | snow | rune:hielo::.86 | ',
    'Grabado Rúnico': 'arcano | runes | sword:arcano:0:.9 | spark:p:32:12:5 up',
    'Muro de Runas': 'arcano | runes bubble | rune:piedra::.5:-13:6 rune:piedra::.5:13:6 | spark:p:32:14:5',
    'Tajo Arcano': 'arcano | slashbg | sword:arcano:38:.92 | spark:p:52:12:5',
    'Círculo Rúnico': 'arcano | runes hexa ground | rune:arcano::.72:0:2 | ',
    'Absorber Runa': 'arcano | vortex | rune::0:.6 | pasiva',
    'Runa del Fin': 'sombra | runes rays2 | rune:sombra::.9 | numeral:p:FIN',
    'Mil Espadas': 'espectro | rain | sword:espectro:200:.55:-14:-4:.6 sword:espectro:160:.55:14:-4:.6 sword:espectro:180:.82:0:2 | ',
    'Runa Eterna': 'arcano | runes rays | rune:arcano::.62:0:-4 hourglass::0:.38:16:16 | up',
    'Juicio Rúnico': 'arcano | beam runes | rune:arcano::.62:0:10 | spark:p:32:6:6',
    // Elementalista / Arcanista
    'Saeta Gélida': 'hielo | speed snow | crystal::60:.7:4:-2 | motion',
    'Saeta Eléctrica': 'rayo | speed | bolt::50:.72:4:-2 | spark:p:52:12:6',
    'Muro de Fuego': 'fuego | ground flames | flame::0:.5:-14:6 flame::0:.62:0:2 flame::0:.5:14:6 | ',
    'Escudo de Maná': 'arcano | bubble | orb:arcano::.95 | spark:p:46:18:4',
    'Concentración Arcana': 'arcano | runes | book:arcano::.82:0:4 | spark:p:32:12:5 pasiva',
    'Parpadeo': 'arcano | wisps | portal::0:.5:-11:4 portal::0:.5:11:-4 | spark:p:46:28:5',
    'Meditación': 'ki | rings | lotus:ki::.86:0:-4 | pasiva',
    'Meteoro': 'fuego | ground | meteor::0:.8:2:2 | impact:p:26:52',
    'Ventisca': 'hielo | snow vortex | cloud:hielo::.7:0:-12 crystal::20:.32:-12:16 crystal::-20:.32:12:16 | ',
    'Cadena de Rayos': 'rayo | web | bolt::0:.36:-18:-8 bolt::0:.36:0:6 bolt::0:.36:18:-8 | spark:p:32:10:5',
    'Lanza Terrestre': 'piedra | ground | crystal:piedra:0:.62:-10:6 crystal:piedra:-20:.46:10:12 crystal:piedra:15:.4:20:14 | ',
    'Afinidad Elemental': 'arcano | rings | flame::0:.34:-14:-10 crystal::0:.34:14:-10 bolt::0:.34:-14:12 drop:vida::.36:14:12 | pasiva',
    'Tornado': 'viento | rain | tornado::0:.9 | ',
    'Cataclismo': 'fuego | cracks clouds | meteor::0:.6:-12:-10 meteor::0:.5:14:6 | impact:p:32:54',
    'Fusión Elemental': 'arcano | rays | orb:fuego::.4:-12:-10 orb:hielo::.4:12:-10 orb:rayo::.4:-12:12 orb:vida::.4:12:12 | spark:p:32:32:7',
    'Singularidad': 'sombra | vortex | portal::0:.9 | ',
    'Mente Infinita': 'arcano | rays2 | eye:arcano::1:0:-4 | numeral:p:∞',
    // Brujo
    'Plaga': 'vida | poison | skull::0:.62:0:4 | spark:p:50:14:4',
    'Mano del Abismo': 'sombra | ground | palm:sombra::.86:0:0 | ',
    'Pacto de Sangre': 'sangre | runes | heart:sangre::.5:-10:4 orb:arcano::.36:14:-6 | drops',
    'Invocar Diablillo': 'sangre | runes ground | imp | ',
    'Miedo': 'sombra | dim wisps | mask:hueso::.8 | ',
    'Explosión de Almas': 'sombra | rays2 | ghost::0:.48:-12:4 ghost::0:.48:12:4 ghost::0:.56:0:-6 | impact:p:32:32',
    'Ejército de Almas': 'sombra | wisps ground | ghost::0:.42:-16:6 ghost::0:.42:16:6 ghost::0:.5:-6:-4 ghost::0:.5:8:-6 | ',
    'Eclipse': 'noche | eclipse stars | | spark:p:12:50:4',
    'Contrato Final': 'sombra | runes | scroll:sombra::.78 skull::0:.32:0:4 | numeral:p:FIN',
    'Puerta del Abismo': 'sombra | ground | portal::0:.95:0:-2 | ',
    // Cronomante
    'Acelerar': 'tiempo | speed | clock:tiempo::.78 | party up',
    'Ralentizar': 'tiempo | snow | hourglass:tiempo::.78 | down',
    'Retroceso': 'tiempo | vortex | clock:tiempo::.7 heart:sangre::.3:14:14 | ',
    'Paradoja': 'arcano | | hourglass:arcano:0:.62:-8:0:.45 hourglass:arcano:0:.62:8:0 | spark:p:48:14:4',
    'Grieta Temporal': 'arcano | ground cracks | clock:arcano::.6:0:-4 | ',
    'Ancla del Tiempo': 'tiempo | rings | anchor:tiempo::.86 | pasiva',
    'Fin de los Tiempos': 'noche | eclipse rings | clock:hueso::.5:0:-2 | numeral:p:FIN',
    'Mil Futuros': 'arcano | stars | eye:arcano::.5:-14:-10 eye:arcano::.5:14:-10 eye:arcano::.6:0:10 | ',
    'Bucle Perfecto': 'arcano | vortex | hourglass:arcano::.62 | party',
    'Reloj Detenido': 'hielo | snow | clock:hielo::.86 | x',
    // Rastreador / Francotirador
    'Ojo de Águila': 'rayo | rings | hawk::0:.82:0:-2 | pasiva',
    'Flecha Cargada': 'oro | aura speed | arrow:oro:60:.96 | motion',
    'Trampa de Lazo': 'madera | ground | trap::0:.86:0:-2 | ',
    'Trampa Explosiva': 'fuego | ground | trap::0:.7:0:6 | impact:p:32:20 spark:p:14:12:4',
    'Flecha Venenosa': 'vida | poison | arrow:vida:50:.92 | ',
    'Ritmo del Cazador': 'vida | speed | bow::20:.86:0:0 | up',
    'Mira Firme': 'acero | | target:sangre::.86 | pasiva',
    'Disparo Fantasma': 'espectro | speed | arrow:espectro:90:.95:0:0:.55 arrow:espectro:90:.95:-10:0:.25 | spark:p:58:32:5',
    'Tiro a la Cabeza': 'sangre | | skull::0:.62:-6:6 arrow:oro:120:.7:12:-10 | impact:p:24:24',
    'Lluvia Perforante': 'acero | rain ground | arrow:acero:195:.6:-14:-2:.7 arrow:acero:165:.6:14:-2:.7 arrow:acero:180:.8:0:2 | ',
    'Camuflaje': 'vida | leaves | mask:vida::.86:0:0:.75 | ',
    'Flecha Sísmica': 'piedra | ground cracks | arrow:piedra:180:.76:0:-4 | impact:p:32:52',
    'Disparo del Juicio': 'luz | beam | arrow:oro:180:.9:0:-4 | numeral:p:FIN',
    'Flecha Estelar': 'arcano | stars | arrow:luz:45:.86 star::0:.3:16:-16 | ',
    'Tirador Fantasma': 'espectro | wisps | bow:espectro:0:.86:-4:0:.75 | spark:p:48:20:4',
    'Lluvia Infinita': 'noche | rain clouds | arrow:acero:195:.6:-14:-2:.7 arrow:acero:165:.6:14:-2:.7 arrow:acero:180:.8:0:2 | numeral:p:∞',
    // Sombra
    'Ocultarse': 'sombra | dim | mask:sombra::.86:0:0:.6 | wisps',
    'Veneno Mortal': 'vida | poison | dagger:vida:-30:.92 drop:vida::.32:16:14 | up',
    'Puñalada Trasera': 'sombra | dim | dagger::150:.9:0:-4 | spark:p:30:48:5',
    'Bomba de Humo': 'piedra | | smoke:piedra::.9 bomb::0:.42:14:14 | ',
    'Hoja Gemela': 'sombra | x | dagger::-35:.82:-6:0 dagger::35:.82:6:0 | ',
    'Marca de Muerte': 'sombra | tri | skull::0:.62 | down',
    'Ejecución': 'sangre | dim | axe:acero:-150:.9:4:0 | numeral:p:FIN',
    'Danza de Mil Cortes': 'sombra | vortex x | dagger::0:.5:0:-14 dagger::72:.5:14:-4 dagger::144:.5:8:12 dagger::216:.5:-8:12 dagger::288:.5:-14:-4 | ',
    'Sombra Viviente': 'sombra | ground | ghost:sombra::.92:0:-2 | ',
    'Luna Roja': 'noche | redmoon stars | | spark:p:50:48:4 up',
    'Ritmo Mortal': 'sangre | rings | clock:sangre::.62:-6:-4 dagger::40:.5:14:10 | pasiva',
    // Señor de Bestias
    'Mordisco Coordinado': 'noche | moonbg | wolf:espectro::.86:-4:0 | x',
    'Halcón Explorador': 'viento | rings | hawk::0:.92 | ',
    'Vínculo': 'bestia | | paw::0:.5:-12:-4 heart:sangre::.36:14:10 | pasiva',
    'Estampida': 'piedra | ground speed | paw::-20:.4:-14:8 paw::-20:.4:0:-4 paw::-20:.4:14:8 | ',
    'Instinto Salvaje': 'bestia | | eye:bestia::.78 | claw pasiva',
    'Llamar al Oso': 'bestia | ground | bear | ',
    'Manada Ancestral': 'noche | moonbg | wolf:espectro::.58:-14:6 wolf:espectro::.58:12:6 wolf:espectro::.7:-2:-4 | ',
    'Furia Primigenia': 'sangre | aura cracks | bear:sangre::.82 | claw',
    'Espíritu Alfa': 'noche | moonbg aura | wolf:oro::.9 | up',
    'Tormenta de Garras': 'bestia | vortex | | claw:sangre spark:p:50:50:5',
    // Clérigo / Sumo
    'Agilidad Divina': 'luz | speed | wing:luz::.8:-6:0 boot::0:.5:14:14 | party up',
    'Purificar': 'hielo | rays | drop:hielo::.8 | spark:p:46:18:5',
    'Escudo Sagrado': 'luz | bubble | cross:oro::.7 | up',
    'Rayo Celestial': 'luz | beam ground | | spark:p:32:52:7 spark:p:20:20:4',
    'Resurrección': 'luz | beam rays2 | wings:luz::.7:0:4 heart:luz::.36:0:6 | ',
    'Signo de Protección': 'oro | runes | shield:oro::.7 | party up',
    'Fe Inquebrantable': 'luz | rays | chalice:oro::.82 | pasiva',
    'Santuario Mayor': 'luz | runes hexa ground | cross:luz::.78:0:-4 | party',
    'Himno de Maná': 'arcano | rings | note:oro::.82 | party up',
    'Lluvia de Gracia': 'vida | rain | cloud:luz::.62:0:-14 drop:vida::.3:-12:12 drop:vida::.3:0:18 drop:vida::.3:12:12 | party',
    'Expiación': 'luz | speed | cross:luz:45:.62:6:-2 | motion',
    'Escudo de Fe Mayor': 'oro | bubble rays | shield:oro::.74 wings:luz::.9:0:2:.6 | party',
    'Luz Purificadora': 'luz | beam rays2 | | spark:p:32:32:10 up',
    'Milagro': 'luz | rays2 beam | wings:luz::.92:0:6 crown:oro::.4:0:-14 | party',
    'Ascensión': 'luz | beam | wings:luz::.95:0:-2 | up',
    'Coro Celestial': 'luz | rays | note:oro::.5:-12:-4 note:oro::.4:14:-10 bell:oro::.4:10:12 | party up',
    'Juicio Solar': 'luz | beam ground | sun:luz::1:0:-4 | impact:p:32:52',
    // Monje / Luchador / Campeón
    'Combo Triple': 'fuego | | fist::0:.5:-16:4:.4 fist::0:.56:-4:0:.7 fist::0:.62:10:-4 | numeral:p:x3',
    'Esferas de Espíritu': 'ki | | lotus:ki::.75:0:4 | ki5',
    'Puño del Último Aliento': 'sangre | dim rays2 | fist:sangre::.82 | numeral:p:FIN',
    'Paso Ligero': 'viento | speed | boot:viento:-12:.72:8:4 | motion',
    'Cuerpo de Hierro': 'acero | rings | pillar:acero::.6 fist:acero::.4:0:2 | up',
    'Meditación de Ki': 'ki | rings | lotus:ki::.82 | ki pasiva',
    'Puño de los Mil Cielos': 'ki | rays2 clouds | fist:ki::.3:-18:-10:.6 fist:ki::.3:16:-14:.6 fist:ki::.3:-10:14:.6 fist:ki::.3:18:12:.6 fist:oro::.6 | ',
    'Nirvana': 'ki | rays2 | lotus:oro::.82 | numeral:p:∞',
    'Cuerpo Diamante': 'hielo | rays | gem:hielo::.88 | up',
    'Palma del Fin': 'luz | rays2 | palm:luz::.82:0:4 | numeral:p:FIN',
    'Patada Giratoria': 'viento | vortex | boot:cuero:-60:.72 | motion',
    'Gancho Ascendente': 'fuego | speed | fist::-25:.86:0:0 | spark:p:44:8:6',
    'Respiración de Ki': 'ki | wisps | lotus:ki::.8:0:4 | ki pasiva',
    'Esquiva Felina': 'bestia | speed | eye:oro::1 | up',
    'Rodillazo': 'acero | | knee::0:.86 | impact:p:44:18',
    'Grito de Ki': 'ki | rings | palm:ki::.7 | party up',
    'Puño Ardiente': 'fuego | aura | flame::0:.86:0:-2:.7 fist::0:.6:0:6 | ',
    'Guardia de Hierro': 'acero | | buckler:acero::.86 | up',
    'Martillo de Puños': 'piedra | ground cracks | fist:acero:180:.86:0:0 | impact:p:32:52',
    'Ruptura': 'acero | | shield:acero::.86 | x down',
    'Ki Infinito': 'noche | rings | pearl:ki::.8 | numeral:p:∞',
    'Uppercut Tormenta': 'rayo | clouds | fist::-20:.66:-4:8 bolt::0:.36:16:-14 | ',
    'Postura del Titán': 'piedra | ground | pillar:piedra::.9 | pasiva',
    'Golpe Que Parte el Cielo': 'noche | clouds stars | fist:oro::.86:0:2 | x',
    'Cien Puños': 'fuego | rays2 | fist::0:.5:-16:-10:.55 fist::0:.5:16:-10:.55 fist::0:.82:0:4 | numeral:p:100',
    'Cuerpo Inquebrantable': 'piedra | rays | helm:piedra::.82 | up',
    'Ki Absoluto': 'noche | rays2 rings | pearl:ki::1 | impact:p:32:32',
    // Danzante
    'Torbellino Danzante': 'viento | vortex | tornado::0:.6:0:2 | spark:p:50:14:4',
    'Patada Media Luna': 'noche | moonbg slashbg | boot::-40:.86:-4:0 | ',
    'Viento Cortante': 'viento | speed | feather::70:.7 | x',
    'Vals Esquivo': 'viento | wisps | feather::-30:.62:-10:0 feather::30:.62:10:0 | pasiva',
    'Cascabeles': 'oro | rings | bell::-15:.62:-8:0 bell::15:.62:10:4 | party up',
    'Salto del Halcón': 'viento | speed | hawk::-20:.82:0:-4 | motion',
    'Huracán': 'noche | rain | tornado:viento::.95 | ',
    'Danza Eterna': 'viento | vortex | feather::0:.38:-14:-8 feather::120:.38:14:-4 feather::240:.38:0:14 | numeral:p:∞',
    'Paso Fantasma': 'espectro | speed | boot:espectro:-10:.7:6:0:.6 | motion',
    'Ráfaga Celeste': 'viento | rays2 | feather::-90:.8 | numeral:p:FIN',
    // Dragón Celeste
    'Garra del Dragón': 'ki | | dragon:oro::.86:0:0 | claw:ki',
    'Escamas de Ki': 'ki | bubble | scales:ki::.82 | up',
    'Aliento de Ki': 'ki | | dragon:oro::.86:0:0 | spark:p:52:30:6 wisps',
    'Cola del Dragón': 'ki | ground | serpent::90:.8:0:4 | impact:p:52:48',
    'Vuelo del Dragón': 'ki | speed clouds | serpent::50:.82 | motion',
    'Rugido Celeste': 'noche | rings | dragon:ki::.86 | down',
    'Dragón de los Nueve Cielos': 'noche | clouds stars | serpent:ki::.62:-10:4 serpent:oro::.62:10:4 | numeral:p:IX',
    'Forma Dragón': 'oro | rays2 aura | dragon:oro::.9 | up',
    'Tormenta Celeste': 'noche | rain clouds | serpent:espectro::.72 bolt::0:.3:-16:-14 | ',
    'Perla del Dragón': 'ki | rays | pearl:ki::.9 | spark:p:46:18:5',
    // Oráculo
    'Profecía': 'arcano | stars | eye:arcano::.78 | down',
    'Velo Estelar': 'arcano | bubble stars | star:luz::.86 | up',
    'Hilo del Destino': 'sombra | | threads | down',
    'Constelación': 'noche | stars | star:luz::.3:-16:-12 star:luz::.3:14:-16 star:luz::.3:16:10 star:luz::.3:-12:14 | web',
    'Presagio': 'arcano | speed | eye:arcano::.6:6:0 | motion',
    'Reescribir': 'arcano | runes | book:arcano::.82 | spark:p:32:10:5',
    'Caída del Firmamento': 'noche | stars ground | star:luz::.4:-10:-8 star:luz::.5:8:4 | impact:p:32:52',
    'Destino Sellado': 'sombra | runes | scroll:sombra::.6 chains::0:.6:0:0:.9 | down',
    'Era Dorada': 'oro | rays2 | crown:oro::.86 | party',
    'Ojo Omnisciente': 'arcano | rays2 hexa | eye:arcano::.86 | ',
  };
  for (const n in R) EMBLEMA.add(n, H => parse(H, R[n]));
  // botones del HUD: ataque básico y poción, con el mismo nivel de detalle que las habilidades
  EMBLEMA.add('Ataque', H => H.bg('sangre') + H.halo('<circle cx="32" cy="30" r="14" fill="#ff7a4a"/>') +
    H.T('rotate(-40 32 32) translate(32 33) scale(.84) translate(-32 -32)', Pz.sword(H, 'acero', 'oro', '#2f8fe0')) +
    H.T('rotate(40 32 32) translate(32 33) scale(.84) translate(-32 -32)', Pz.sword(H, 'acero', 'oro', '#d8263a')) + H.spark(32, 14, 6));
  EMBLEMA.add('Poción', H => H.bg('sangre') +
    H.sh('M27 12H37V21Q48 25 48 39Q48 54 32 55Q16 54 16 39Q16 25 27 21Z', 'rgba(220,235,255,.22)') +
    H.halo('<path d="M18 38Q32 34 46 38Q46 53 32 53.6Q18 53 18 38Z" fill="#ff3a4a"/>') + `<path d="M17.8 37.4Q32 33.4 46.2 37.4Q46.4 53 32 53.8Q17.6 53 17.8 37.4Z" fill="${H.F('sangre', 'v')}"/>` +
    '<path d="M17.8 37.4Q32 33.4 46.2 37.4Q32 40.4 17.8 37.4Z" fill="#fff" opacity=".35"/>' + '<circle cx="26" cy="46" r="1.4" fill="#fff" opacity=".6"/><circle cx="36" cy="43" r=".9" fill="#fff" opacity=".6"/><circle cx="31" cy="49" r="1" fill="#fff" opacity=".5"/>' +
    H.sh('M26.4 22H37.6V24.6H26.4Z', H.F('oro', 'v')) + H.gem(32, 23.3, 1.3, '#2f8fe0') + H.sh('M27.6 6H36.4L35.8 13H28.2Z', H.F('madera', 'h')) + H.grab('M28.4 9H35.6', .5) +
    H.hl('M20 34Q19 44 23 50', .85, 1.4) + H.hl('M28.6 14V20', .7, .8) + '<path d="M27 12H37V21Q48 25 48 39Q48 54 32 55Q16 54 16 39Q16 25 27 21Z" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width=".8"/>');
})();
