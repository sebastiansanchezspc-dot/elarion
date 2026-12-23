// emblemas_menu.js — íconos del menú superior con el mismo oficio que las habilidades (ARTE.md §4d).
// Cada uno es un objeto fabricado: metal con reflejos, cuero cosido, gemas talladas, grabados. Diseño original de Elarion.
(() => {
  if (typeof EMBLEMA === 'undefined') return;
  const STAR = (cx, cy, R, r) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r : R; d += (i ? 'L' : 'M') + (cx + Math.cos(a) * k).toFixed(2) + ' ' + (cy + Math.sin(a) * k).toFixed(2) } return d + 'Z' };
  const COSIDO = (d, o) => `<path d="${d}" fill="none" stroke="#f2d9b0" stroke-width=".55" stroke-dasharray="1.6 1.3" opacity="${o || .75}"/>`;
  const M = {
    // Tienda: puesto con toldo a rayas, mostrador de madera y monedas
    'Menú Tienda': H => H.bg('vida') + H.sh('M14 30H50V53H14Z', H.F('hueso', 'v')) + H.sh('M27 53V39Q27 34 32 34Q37 34 37 39V53Z', H.F('cuero', 'v')) +
      H.sh('M11 12H53L58 29H6Z', H.F('sangre', 'v')) + H.sh('M19.500 12H28L26.700 29H16.500ZM36 12H44.500L47.500 29H37.300Z', H.F('hueso', 'v')) +
      [11.200, 21.600, 32, 42.400, 52.800].map((x, i) => `<path d="M${x - 5.200} 28.500H${x + 5.200}V31A5.200 5.200 0 0 1 ${x - 5.200} 31Z" fill="${H.F(i % 2 ? 'hueso' : 'sangre', 'v')}" ${H.K}/>`).join('') +
      H.sh('M10 47H54V53H10Z', H.F('madera', 'v')) + `<circle cx="45" cy="43" r="5.400" fill="${H.F('oro', 'v')}" ${H.K}/><circle cx="19" cy="43.500" r="4.200" fill="${H.F('oro', 'v')}" ${H.K}/>`,
    // Eventos: medalla con cintas, estrella grabada y gema
    'Menú Eventos': H => H.bg('arcano') +
      H.sh('M19 6H29L34 27H24Z', H.F('sangre', 'v')) + H.sh('M45 6H35L30 27H40Z', H.F('hielo', 'v')) + H.ln('M23 6L28.4 27M41 6L35.6 27', '#fff', .6, .35) +
      H.halo('<circle cx="32" cy="39" r="15" fill="#ffd970"/>') + `<circle cx="32" cy="39" r="14.6" fill="${H.F('oro', 'v')}" ${H.K}/><circle cx="32" cy="39" r="11" fill="${H.F('oro', 'd')}" ${H.K}/>` +
      Array.from({ length: 24 }, (_, i) => { const a = i * Math.PI / 12; return `<circle cx="${(32 + Math.cos(a) * 12.8).toFixed(2)}" cy="${(39 + Math.sin(a) * 12.8).toFixed(2)}" r=".55" fill="#6a3e06" opacity=".7"/>` }).join('') +
      H.sh(STAR(32, 39, 8.4, 3.6), H.F('oro', 'h')) + `<path d="${STAR(32, 39, 8.4, 3.6)}" fill="none" stroke="rgba(0,0,0,.45)" stroke-width=".5"/>` + H.gem(32, 39, 2.2, '#d8263a') + H.hl('M21.6 33Q24 27.6 30 26.4', .85, 1.1),
    // Títulos: estandarte de seda con corona bordada, vara de oro y flecos
    'Menú Títulos': H => H.bg('rayo') + H.sh('M16 15H48V48L40 43L32 52L24 43L16 48Z', H.F('sangre', 'v')) + '<path d="M32 15H48V48L40 43L32 52Z" fill="#000" opacity=".18"/>' + COSIDO('M18.600 18V43.600L24.200 40.200L32 48.400L39.800 40.200L45.400 43.600V18') +
      H.sh('M10 11H54V16H10Z', H.F('oro', 'h')) + `<circle cx="10" cy="13.500" r="3.800" fill="${H.F('oro', 'v')}" ${H.K}/><circle cx="54" cy="13.500" r="3.800" fill="${H.F('oro', 'v')}" ${H.K}/>` +
      H.sh('M22.500 36L20.500 24L27 29.500L32 21L37 29.500L43.500 24L41.500 36Z', H.F('oro', 'v')) + H.sh('M22.500 34H41.500V37.600H22.500Z', H.F('oro', 'h')) + H.gem(32, 31.400, 2, '#2f8fe0') + H.gem(26, 32.200, 1.100, '#3ac27a') + H.gem(38, 32.200, 1.100, '#3ac27a') + H.hl('M18.200 19V34', .5, .9),
    // Bestiario: tomo de cuero cosido, esquinas de metal, placa con marcas de garra y broche con gema
    'Menú Bestiario': H => H.bg('vida') +
      H.sh('M17 9H47Q51 9 51 13V51Q51 55 47 55H17Z', H.F('cuero', 'v')) + H.sh('M47 11H50.6V53H47Z', H.F('hueso', 'h')) + H.ln('M47.8 13V51M49.2 13V51', '#8a7a5a', .4, .6) +
      '<path d="M17 9H22.6V55H17Z" fill="#000" opacity=".3"/>' + H.ln('M22.6 9V55', '#000', .6, .5) + COSIDO('M25 12.4H44.6V51.6H25Z') +
      H.sh('M40 9H47Q51 9 51 13V16Z', H.F('oro', 'v')) + H.sh('M40 55H47Q51 55 51 51V48Z', H.F('oro', 'v')) + H.rivet(47, 12.6, .8) + H.rivet(47, 51.4, .8) +
      `<circle cx="34.8" cy="31" r="9.4" fill="${H.F('oro', 'v')}" ${H.K}/><circle cx="34.8" cy="31" r="7.4" fill="${H.F('acero', 'd')}" ${H.K}/>` +
      H.grab('M31 25.6Q30 31 32 36.4M34.8 25Q34 31 36 37M38.6 25.6Q38 31 40 36', .9) +
      H.sh('M43 40H53V46H43Z', H.F('cuero', 'h')) + H.sh('M49.6 39H54V47H49.6Z', H.F('oro', 'h')) + H.gem(51.8, 43, 1.6, '#3ac27a') + H.hl('M19 12V52', .5, .8),
    // Bolsa: bolsa de cuero con costuras, cordón dorado con cuenta y una moneda grabada
    'Menú Bolsa': H => H.bg('espectro') +
      H.sh('M20 15Q32 11 44 15L46.4 24H17.6Z', H.F('cuero', 'v')) + H.ln('M23 15.6L22 23.4M28 13.6L27.6 23.6M36 13.6L36.4 23.6M41 15L42 23.4', '#000', .5, .35) +
      H.sh('M18 26Q11 40 15.4 49Q21 58 32 58Q43 58 48.6 49Q53 40 46 26Z', H.F('cuero', 'v')) + '<path d="M32 26H46Q53 40 48.6 49Q43 58 32 58Z" fill="#000" opacity=".2"/>' +
      COSIDO('M20.4 30Q15 40 18.6 47.6Q23 54.6 32 54.8') + H.hl('M18.6 32Q16 40 18.4 46', .55, 1) +
      H.sh('M17 23.4Q32 27.6 47 23.4V27Q32 31.4 17 27Z', H.F('oro', 'h')) + H.ln('M24 28.6Q22 34 24.6 38M24.6 38', '#c49a4a', .9) + `<circle cx="24.6" cy="39.2" r="1.7" fill="${H.F('oro')}" ${H.K}/>` + H.gem(32, 26.6, 1.7, '#2f8fe0') +
      `<circle cx="42.6" cy="47" r="7.2" fill="${H.F('oro', 'v')}" ${H.K}/><circle cx="42.6" cy="47" r="5" fill="none" stroke="rgba(0,0,0,.45)" stroke-width=".6"/>` + H.grab('M40.6 44.4H44.6M42.6 44.4V49.6M40.4 49.6H44.8', .55),
    // Mapa: pergamino con pliegues, río, montañas, ruta punteada, alfiler con gema y varillas de madera
    'Menú Mapa': H => H.bg('ki') +
      H.sh('M12 15L52 11.4L53.6 49L13.6 52.6Z', H.F('hueso', 'v')) + '<path d="M26 13.8L27.4 51.4L13.6 52.6L12 15Z" fill="#000" opacity=".06"/><path d="M39.4 12.6L40.6 50.2L27.4 51.4L26 13.8Z" fill="#000" opacity=".14"/>' +
      H.ln('M26 13.8L27.4 51.4M39.4 12.6L40.6 50.2', '#6a5a3a', .5, .5) +
      H.ln('M15 40Q22 34 26 38Q31 43 36 36Q41 29 50 31', '#2f8fe0', 1.1, .85) +
      H.ln('M17 26L20.6 20L24 26M21.6 26L25 21.4L28 26', '#5a4a2a', .8, .9) + H.ln('M43 42L45.4 38.6L48 42', '#3a7a3a', .8, .9) +
      '<path d="M18 46Q26 44 30 40T44 24" fill="none" stroke="#b8323a" stroke-width="1.1" stroke-dasharray="1.8 1.6" stroke-linecap="round"/>' +
      H.ln('M44 24L45.6 14.6', '#2a2a2a', .9) + H.gem(45.8, 13.2, 2.6, '#d8263a') + `<ellipse cx="44" cy="24.6" rx="2" ry=".8" fill="#000" opacity=".35"/>` +
      `<rect x="9.6" y="13.6" width="4.4" height="41" rx="2.2" fill="${H.F('madera', 'h')}" ${H.K}/><rect x="51.6" y="9.6" width="4.4" height="41" rx="2.2" fill="${H.F('madera', 'h')}" ${H.K}/>` +
      `<circle cx="11.8" cy="13.2" r="1.6" fill="${H.F('oro')}" ${H.K}/><circle cx="53.8" cy="9.4" r="1.6" fill="${H.F('oro')}" ${H.K}/><circle cx="11.8" cy="55" r="1.6" fill="${H.F('oro')}" ${H.K}/><circle cx="53.8" cy="51" r="1.6" fill="${H.F('oro')}" ${H.K}/>`,
    // Vestidor: coraza de acero con hombreras remachadas, ribete de oro, cinturón con hebilla y gema
    'Menú Vestidor': H => H.bg('sangre') +
      H.sh('M19 15Q32 21 45 15L50.6 22Q49.6 39 44 53H20Q14.4 39 13.4 22Z', H.F('acero', 'h')) + '<path d="M32 18.6Q39 18.4 45 15L50.6 22Q49.6 39 44 53H32Z" fill="#000" opacity=".22"/>' +
      H.ln('M32 21V45', '#000', .7, .4) + H.hl('M31.4 21.4V44', .7, .5) + H.ln('M22 17Q32 24.6 42 17', H.F('oro', 'h'), 2.2) + H.grab('M19 30Q25 33 30 31M45 30Q39 33 34 31', .55) +
      `<ellipse cx="14.6" cy="20.6" rx="7" ry="5.4" fill="${H.F('acero', 'v')}" ${H.K} transform="rotate(-24 14.6 20.6)"/><ellipse cx="49.4" cy="20.6" rx="7" ry="5.4" fill="${H.F('acero', 'v')}" ${H.K} transform="rotate(24 49.4 20.6)"/>` +
      H.ln('M9.6 22.6Q14 19 19.6 18.6M54.4 22.6Q50 19 44.4 18.6', H.F('oro', 'h'), 1.2) + H.rivet(12.6, 19.4, .8) + H.rivet(51.4, 19.4, .8) +
      H.sh('M18.6 44H45.4V49H18.6Z', H.F('cuero', 'v')) + H.sh('M28.6 43.2H35.4V49.8H28.6Z', H.F('oro', 'v')) + '<path d="M30.4 45H33.6V48H30.4Z" fill="#2a1604"/>' + H.gem(32, 31.4, 2.4, '#2f8fe0'),
    // Ayuda: brújula de latón con esfera grabada, aguja bicolor, gema central y argolla
    'Menú Ayuda': H => H.bg('oro') +
      `<circle cx="32" cy="9.6" r="3.2" fill="none" stroke="${H.F('oro', 'h')}" stroke-width="1.6"/>` + H.sh('M29.6 11.6H34.4V15H29.6Z', H.F('oro', 'v')) +
      `<circle cx="32" cy="35" r="20.4" fill="${H.F('oro', 'v')}" ${H.K}/><circle cx="32" cy="35" r="16.4" fill="${H.F('hueso', 'v')}" ${H.K}/>` +
      H.grab('M32 35m-14.4 0a14.4 14.4 0 1 0 28.8 0a14.4 14.4 0 1 0 -28.8 0', .45) +
      Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8, r1 = i % 4 ? 13.4 : 11.6; return `<path d="M${(32 + Math.cos(a) * r1).toFixed(2)} ${(35 + Math.sin(a) * r1).toFixed(2)}L${(32 + Math.cos(a) * 15.6).toFixed(2)} ${(35 + Math.sin(a) * 15.6).toFixed(2)}" stroke="#3a3222" stroke-width="${i % 4 ? .5 : .9}"/>` }).join('') +
      '<path d="M32 22.4L35 35L32 33.2L29 35Z" fill="#c8283a" stroke="rgba(0,0,0,.6)" stroke-width=".4"/><path d="M32 22.4L35 35L32 33.2Z" fill="#000" opacity=".25"/>' +
      `<path d="M32 47.6L35 35L32 36.8L29 35Z" fill="${H.F('acero', 'h')}" stroke="rgba(0,0,0,.6)" stroke-width=".4"/>` + H.gem(32, 35, 2.2, '#2f8fe0') +
      '<ellipse cx="25" cy="27" rx="5" ry="2.4" fill="#fff" opacity=".35" transform="rotate(-35 25 27)"/>' + H.hl('M15.6 30Q18 21 26.6 17.4', .85, 1.1),
    // Ajustes: engranaje de latón con remaches y gema al centro
    'Menú Ajustes': H => { const D = Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4, p = (d, r) => (32 + Math.cos(a + d) * r).toFixed(2) + ' ' + (33 + Math.sin(a + d) * r).toFixed(2); return (i ? 'L' : 'M') + p(-.25, 17) + 'L' + p(-.17, 23.5) + 'L' + p(.17, 23.5) + 'L' + p(.25, 17) }).join('') + 'Z';
      return H.bg('acero') + H.sh(D, H.F('oro', 'v')) + `<circle cx="32" cy="33" r="13" fill="${H.F('acero', 'v')}" ${H.K}/><circle cx="32" cy="33" r="8" fill="${H.F('oro', 'h')}" ${H.K}/>` + [0, 1, 2, 3].map(i => H.rivet(32 + Math.cos(i * Math.PI / 2 + .4) * 10.5, 33 + Math.sin(i * Math.PI / 2 + .4) * 10.5, .9)).join('') + H.gem(32, 33, 4, '#2f8fe0') + H.hl('M18 28Q21 20 28 18', .7, 1.1) },
    // Camino: yunque de herrero con la espada sobre él y una chispa, lo que se va forjando etapa a etapa
    'Menú Camino': H => H.bg('rayo') + H.halo('<circle cx="32" cy="24" r="13" fill="#ffb45a"/>') +
      H.sh('M8 31Q17 30 19 35H52V42Q42 43 40 48V50H47V56H19V50H25V48Q24 43 18 41Q11 39 8 31Z', H.F('acero', 'v')) + H.hl('M21 36.6H50', .8, 1.1) +
      H.sh('M17 33L42 12L47 9L45 14.600L22 35.400Z', H.F('acero', 'h')) + H.sh('M15.600 29.500L24.500 38.500L22.500 40L14 31.500Z', H.F('oro', 'h')) + H.sh(STAR(32, 25, 6.500, 2.700), H.F('oro', 'h')) + H.gem(32, 25, 1.800, '#d8263a'),
    // Cumbre: montaña nevada con la corona rota flotando encima
    // Calendario: tabla de madera con argollas de oro, hoja de pergamino con días marcados y un sol
    'Menú Calendario': H => H.bg('arcano') + H.sh('M11 14H53V54H11Z', H.F('madera', 'v')) + H.sh('M14.5 20H49.5V51H14.5Z', H.F('hueso', 'v')) + H.sh('M14.5 16.5H49.5V25H14.5Z', H.F('sangre', 'v')) + H.hl('M16.5 18.4H47', .5, .8) +
      [0, 1, 2, 3, 4, 5, 6, 7].map(k => { const x = 18 + k % 4 * 8.4, y = 29 + (k > 3 ? 10.6 : 0); return `<rect x="${x}" y="${y}" width="6" height="7.4" rx="1" fill="${k < 5 ? '#c9b48a' : '#a48c60'}" stroke="#5a4526" stroke-width=".6"/>` + (k < 4 ? H.ln(`M${x + 1.2} ${y + 3.8}L${x + 2.6} ${y + 5.6}L${x + 5} ${y + 1.8}`, '#2f7a3c', 1.2) : '') }).join('') +
      `<circle cx="43" cy="44" r="8.4" fill="${H.F('oro', 'v')}" ${H.K}/>` + H.sh(STAR(43, 44, 7, 3.4), H.F('oro', 'h')) + H.gem(43, 44, 2, '#d8263a') +
      [20, 32, 44].map(x => `<rect x="${x - 1.6}" y="9.6" width="3.2" height="10" rx="1.6" fill="${H.F('oro', 'v')}" ${H.K}/>`).join(''),
    // Amigos: dos escudos distintos unidos por una cinta de oro
    'Menú Amigos': H => H.bg('hielo') + H.sh('M8 16Q19 17 27 12Q35 17 40 16V31Q38 45 24 52Q9 45 8 31Z', H.F('sangre', 'v')) + COSIDO('M11.4 19.4Q20 20 27 15.8Q33 19.4 36.8 19.4V31Q35 42.6 24 48.4Q12.4 42.6 11.4 31Z') + H.sh(STAR(21, 30, 7, 3), H.F('oro', 'h')) +
      H.sh('M27 20Q38 21 44 16Q51 21 57 20V35Q55.6 48 42 55Q28.6 48 27 35Z', H.F('acero', 'v')) + '<path d="M42 17.4Q50 21 57 20V35Q55.6 48 42 55Z" fill="#000" opacity=".2"/>' + H.ln('M30 23.4Q38 24 43.6 19.6Q49 23.4 54 23.4V35Q52.6 45.6 42 51.4Q31.4 45.6 30 35Z', H.F('oro', 'h'), 1.5) + H.gem(42, 34, 4, '#2f8fe0') + H.ln('M42 25V28.6M42 39.6V46M33.6 34H36.6M47.6 34H50.6', H.F('oro', 'h'), 1.4) +
      H.sh('M9 45Q32 58 55 46L57 51Q32 63 7 50Z', H.F('oro', 'v')) + H.hl('M12 48Q32 58 52 48.6', .6, .8),
    'Menú Cumbre': H => H.bg('rayo') + H.halo('<circle cx="32" cy="20" r="13" fill="#ffe08a"/>') + H.sh('M6 54L20 34L25 39L34 25L58 54Z', H.F('acero', 'v')) + H.sh('M34 25L43 36L38 35L35 39L31 34L27 36Z', H.F('hueso', 'v')) + H.sh('M20 34L25 41L21 40L18 43L15 41Z', H.F('hueso', 'v')) +
      H.sh('M21 20L19 8L26 13L32 5L38 13L45 8L43 20Z', H.F('oro', 'v')) + H.gem(32, 15.500, 2.200, '#d8263a') + H.hl('M22 18H42', .8, 1.1),
    // Misión: pergamino enrollado con sello de lacre
    'Menú Misión': H => H.bg('sangre') +
      H.sh('M16 14H48V50H16Z', H.F('hueso', 'v')) + H.ln('M21 22H43M21 27.6H43M21 33.2H37', '#6a5a3a', 1, .7) +
      `<rect x="11" y="9" width="42" height="7.4" rx="3.7" fill="${H.F('madera', 'v')}" ${H.K}/><rect x="11" y="47.6" width="42" height="7.4" rx="3.7" fill="${H.F('madera', 'v')}" ${H.K}/>` +
      `<circle cx="11.6" cy="12.7" r="2" fill="${H.F('oro')}" ${H.K}/><circle cx="52.4" cy="12.7" r="2" fill="${H.F('oro')}" ${H.K}/><circle cx="11.6" cy="51.3" r="2" fill="${H.F('oro')}" ${H.K}/><circle cx="52.4" cy="51.3" r="2" fill="${H.F('oro')}" ${H.K}/>` +
      H.ln('M38 40L35 50M42 40L44 50', '#b8323a', 1.6, .9) + `<circle cx="40" cy="40" r="6" fill="${H.F('sangre', 'v')}" ${H.K}/>` + H.grab('M37.6 40H42.4M40 37.6V42.4', .6) + H.hl('M18 16V48', .5, .8),
    // Atributos: escudo de acero con la estrella de los seis atributos grabada en oro y una gema
    'Menú Atributos': H => { const P = r => Array.from({ length: 6 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 3; return (i ? 'L' : 'M') + (32 + Math.cos(a) * r).toFixed(2) + ' ' + (33 + Math.sin(a) * r).toFixed(2) }).join('') + 'Z';
      const V = [12, 8, 11, 6.4, 9.6, 7.2], Q = V.map((r, i) => { const a = -Math.PI / 2 + i * Math.PI / 3; return (i ? 'L' : 'M') + (32 + Math.cos(a) * r).toFixed(2) + ' ' + (33 + Math.sin(a) * r).toFixed(2) }).join('') + 'Z';
      return H.bg('espectro') + H.sh('M32 7L52 14Q53 38 32 57Q11 38 12 14Z', H.F('acero', 'v')) + '<path d="M32 7L52 14Q53 38 32 57Z" fill="#000" opacity=".2"/>' +
        H.ln('M32 9.4L49.6 15.6Q50.4 37 32 54Q13.6 37 14.4 15.6Z', H.F('oro', 'h'), 1.6) + H.grab(P(13.4) + P(8.8) + P(4.4), .5) +
        `<path d="${Q}" fill="#ffd970" opacity=".55" stroke="${H.F('oro', 'h')}" stroke-width="1.1"/>` + H.gem(32, 33, 2.4, '#2f8fe0') + H.hl('M17 17Q18 30 24 40', .6, 1) },
    // Habilidades: tomo abierto con una runa estelar que brilla sobre las páginas
    'Menú Habilidades': H => H.bg('arcano') +
      H.sh('M8 22Q20 17 32 22V52Q20 47 8 52Z', H.F('cuero', 'v')) + H.sh('M56 22Q44 17 32 22V52Q44 47 56 52Z', H.F('cuero', 'v')) +
      H.sh('M10.6 21Q21 17.4 31 21.4V49Q21 45 10.6 48.6Z', H.F('hueso', 'v')) + H.sh('M53.4 21Q43 17.4 33 21.4V49Q43 45 53.4 48.6Z', H.F('hueso', 'v')) +
      '<path d="M33 21.4Q43 17.4 53.4 21V48.6Q43 45 33 49Z" fill="#000" opacity=".1"/>' + H.ln('M14 27Q21 24.6 28 27M14 31.6Q21 29.2 28 31.6M14 36.2Q21 33.8 28 36.2M14 40.8Q21 38.4 26 40.4', '#6a5a3a', .55, .6) +
      H.halo('<circle cx="43" cy="32" r="9" fill="#9fdcff"/>') + H.ln('M43 23.6L45 30L51.4 32L45 34L43 40.4L41 34L34.6 32L41 30Z', '#2f8fe0', .9, .95) +
      '<path d="M43 25.6L44.4 30.6L49.4 32L44.4 33.4L43 38.4L41.6 33.4L36.6 32L41.6 30.6Z" fill="#dff4ff"/>' + H.ln('M32 21V52', '#3a2a14', 1.2, .8) +
      `<rect x="29.6" y="50" width="4.8" height="9" rx="1" fill="${H.F('sangre', 'v')}" ${H.K}/>` + H.hl('M12 23Q20 20 29 22.4', .6, .8),
  };
  for (const n in M) EMBLEMA.add(n, M[n]);
})();
