// =====================================================================
//  CRÓNICAS DE ELARION — progresión (nivel 1 a 120), jobs, habilidades,
//  balance de daño, zonas, mazmorras, monstruos y armas de jefe.
//  Todo es diseño propio. Las fórmulas mandan: los números de cada
//  habilidad y de cada monstruo SALEN de ellas, así el juego queda
//  equilibrado aunque agreguemos contenido.
// =====================================================================

// ---------- Niveles ----------
const NIVEL_MAX = 120;
// Experiencia para pasar del nivel L al L+1. Sube suave hasta 50, se empina en el cambio a 2.ª clase y otra vez al despertar.
function expNivel(L) {
  const base = 30 * Math.pow(L, 2.6) + 100 * L;
  return Math.round(base * (L >= 100 ? 1.6 : L >= 50 ? 1.3 : 1));
}
// Puntos de atributo por nivel (FUE, AGI, INT, VIT, DES) y de habilidad.
const PUNTOS = { atributo: L => 3 + Math.floor(L / 10), habilidad: L => 1 };

// ---------- Fórmulas de combate ----------
// ATQ  = arma.atq × (1 + 0,05 × refinado) + FUE × 2 + ⌊DES / 5⌋ + nivel
// MATQ = arma.matq × (1 + 0,05 × refinado) + INT × 2,5 + nivel
// Daño = (ATQ o MATQ) × porcentaje de la habilidad × elemento × (1 − reducción)
// Reducción por defensa = DEF / (DEF + 200 + 10 × nivel del atacante)   → nunca llega a 100 %
// Crítico = 1 % + DES / 4 %   ·   daño crítico ×1,5 (las cartas y legendarios lo suben)
const FORMULAS = [
  ['ATQ', 'ATQ del arma × (1 + 5 % por refinado) + FUE × 2 + DES ÷ 5 + nivel'],
  ['MATQ', 'MATQ del arma × (1 + 5 % por refinado) + INT × 2,5 + nivel'],
  ['Daño', 'ATQ o MATQ × % de la habilidad × elemento × (1 − reducción)'],
  ['Reducción', 'DEF ÷ (DEF + 200 + 10 × nivel del atacante): la defensa ayuda mucho, pero nunca te hace inmortal'],
  ['Crítico', '1 % + DES ÷ 4 %, y el golpe crítico hace ×1,5'],
  ['Vida', 'base de la clase + nivel × vida por nivel + VIT × 12'],
];

// Elementos: el atacante (fila) contra el defensor (columna). 1 = normal.
const ELEM = ['neutro', 'fuego', 'agua', 'viento', 'tierra', 'sagrado', 'sombra', 'fantasma', 'veneno'];
const ELEM_N = { neutro: 'Neutro', fuego: 'Fuego', agua: 'Agua', viento: 'Viento', tierra: 'Tierra', sagrado: 'Sagrado', sombra: 'Sombra', fantasma: 'Fantasma', veneno: 'Veneno' };
const ELEM_C = { neutro: '#c9c4b8', fuego: '#ff7a2f', agua: '#4aa8ff', viento: '#7fe0b0', tierra: '#c9a35a', sagrado: '#fff1a0', sombra: '#a66bff', fantasma: '#9fe7ff', veneno: '#8fd14a' };
const ELEM_MOD = {
  neutro:  { fantasma: .25 },
  fuego:   { agua: .5, tierra: 1.5, fuego: .25, viento: 1 },
  agua:    { fuego: 1.5, agua: .25, viento: .5 },
  viento:  { agua: 1.5, tierra: .5, viento: .25 },
  tierra:  { viento: 1.5, fuego: .5, tierra: .25 },
  sagrado: { sombra: 1.75, sagrado: .25, fantasma: 1.25 },
  sombra:  { sagrado: 1.5, sombra: .25 },
  fantasma:{ fantasma: 1.5, neutro: .5 },
  veneno:  { fantasma: .5, sombra: .5, veneno: .25 },
};
const elemMod = (a, d) => (ELEM_MOD[a] && ELEM_MOD[a][d] != null ? ELEM_MOD[a][d] : 1);

// ---------- Presupuesto de daño (lo que mantiene el juego equilibrado) ----------
// Cada habilidad de daño se calcula desde un presupuesto de "% de ATQ/MATQ por segundo" a nivel máximo.
// Así ninguna habilidad rompe el juego: una con recarga larga pega más fuerte por golpe, pero no más por segundo.
const PRESUPUESTO = { 0: 120, 1: 160, 2: 195, 3: 260 };             // por nivel de clase
const ROLES = {                                                      // identidad: menos daño = más supervivencia o utilidad
  tanque:   { n: 'Tanque',   k: .9,  d: 'Aguanta y protege. Menos daño, mucha defensa, provoca y escuda a la party.' },
  apoyo:    { n: 'Apoyo',    k: 1, d: 'Cura, bendice y resucita. El daño es lo de menos: sin él la party cae.' },
  luchador: { n: 'Luchador', k: 1,   d: 'Daño cuerpo a cuerpo constante con algo de aguante.' },
  mago:     { n: 'Mago',     k: 1.1, d: 'Mucho daño en área, pero con tiempo de lanzamiento y poca vida.' },
  asesino:  { n: 'Asesino',  k: 1, d: 'Daño explosivo a un objetivo; frágil si lo atrapan.' },
  tirador:  { n: 'Tirador',  k: .9,   d: 'Daño constante desde lejos; débil si lo alcanzan.' },
};
const CD_BASE = { golpe: 2, proj: 2.5, area: 6, remate: 12, zona: 10, carga: 5 };
const T_DANO = new Set(Object.keys(CD_BASE));
const TIPO_N = { golpe: 'Golpe', proj: 'Proyectil', area: 'Área', remate: 'Remate', zona: 'Zona', carga: 'Carga', buff: 'Mejora', cura: 'Curación', pasiva: 'Pasiva', control: 'Control', mov: 'Movimiento', invoca: 'Invocación', debuff: 'Debilitar', aura: 'Aura' };

// Calcula los números finales de una habilidad a partir del presupuesto.
function calcHab(s, job) {
  const r = Object.assign({ mx: job.tier === 3 ? 5 : 10, e: 'neutro', h: 1, p: 1 }, s);
  r.m = s.m || job.m;
  if (r.t === 'pasiva') { r.sp = 0; r.cd = 0; return r; }
  if (!T_DANO.has(r.t)) { r.sp = s.sp || Math.round(8 + job.tier * 8); r.cd = s.cd != null ? s.cd : 8; return r; }
  r.cd = s.cd != null ? s.cd : CD_BASE[r.t];
  const ciclo = Math.max(r.cd, (r.cast || 0) + 0.5);                 // un hechizo largo cuenta su tiempo de lanzamiento
  const area = r.t === 'area' || r.t === 'zona';
  const total = PRESUPUESTO[job.tier] * ROLES[job.rol].k * r.p * ciclo * (area ? .55 : 1);
  if (r.t === 'zona') { r.dur = r.dur || 5; r.pct = Math.round(total / r.dur); }
  else r.pct = Math.round(total / r.h);
  r.pct1 = Math.round(r.pct * .4);                                   // a nivel 1 pega el 40 % de su máximo
  r.dps = Math.round(total / ciclo);                                 // índice de daño por segundo (un objetivo)
  r.sp = s.sp || Math.round(4 + job.tier * 4 + total / 30);
  return r;
}
function textoHab(r) {
  const st = r.m === 'matk' ? 'MATQ' : r.m === 'both' ? '(ATQ+MATQ)/2' : 'ATQ';
  let t = '';
  if (r.pct) t = r.t === 'zona' ? `${r.pct}% ${st} por segundo durante ${r.dur} s` : `${r.pct}% ${st}${r.h > 1 ? ' × ' + r.h + ' golpes' : ''}`;
  if (r.t === 'area') t += ` en área (${r.r || 3} m)`;
  if (r.t === 'zona') t += ` (${r.r || 4} m)`;
  if (r.e && r.e !== 'neutro' && r.pct) t += `, ${ELEM_N[r.e].toLowerCase()}`;
  return [t, r.fx].filter(Boolean).join('. ') + (t || r.fx ? '.' : '');
}

// ---------- Jobs ----------
// tier 0 Aprendiz (1–10) · tier 1 clase base (10–50) · tier 2 rama o clase oculta (50–100) · tier 3 despertar (100–120)
const HB = (n, lv, t, o) => Object.assign({ n, lv, t }, o || {});
const JOBS = {
  aprendiz: { n: 'Aprendiz', tier: 0, lv: [1, 10], rol: 'luchador', m: 'atk', d: 'Todos empiezan aquí. A nivel 10 eliges tu clase con el Maestro Oren.',
    sk: [HB('Golpe Firme', 1, 'golpe', { mx: 5, d: 'El primer golpe que aprende todo aventurero.' }), HB('Primeros Auxilios', 2, 'cura', { mx: 5, fx: 'Recupera 5 % de tu vida + 10 por nivel de habilidad' }),
         HB('Carrera Corta', 4, 'mov', { mx: 3, fx: '+30 % de velocidad por 4 s' }), HB('Instinto de Supervivencia', 6, 'pasiva', { mx: 5, fx: '+3 % de vida máxima por nivel' })] },

  // ===== Guardián =====
  guardian: { n: 'Guardián', tier: 1, lv: [10, 50], from: 'aprendiz', rol: 'tanque', m: 'atk', d: 'Muro de acero con espada y escudo.',
    sk: [HB('Tajo Firme', 10, 'golpe', { d: 'Corte diagonal con todo el peso del cuerpo.' }), HB('Muralla', 12, 'buff', { cd: 20, fx: 'Recibes 50 % menos daño por 6 s' }),
         HB('Torbellino', 15, 'area', { r: 3, h: 2, d: 'Giro completo con la espada extendida.' }), HB('Provocar', 18, 'control', { cd: 10, fx: 'Los enemigos a 5 m te atacan solo a ti por 6 s' }),
         HB('Dominio de la Espada', 20, 'pasiva', { fx: '+4 ATQ por nivel con espadas' }), HB('Golpe de Escudo', 24, 'golpe', { cd: 6, p: .8, fx: 'Aturde 1,5 s' }),
         HB('Carga del Guardián', 28, 'carga', { fx: 'Avanzas 6 m y empujas' }), HB('Vitalidad de Acero', 32, 'pasiva', { fx: '+2 % de vida y +1 % de regeneración por nivel' }),
         HB('Grito de Guerra', 38, 'buff', { cd: 40, fx: 'Tu party gana +10 % de ATQ por 30 s' }), HB('Contraataque', 44, 'buff', { cd: 18, fx: 'Por 5 s, 40 % de probabilidad de devolver el golpe (150 % ATQ)' })] },
  paladin: { n: 'Paladín', tier: 2, lv: [50, 100], from: 'guardian', rol: 'tanque', m: 'atk', d: 'Guerrero santo: aguanta, protege a la party y castiga con luz.',
    sk: [HB('Juicio Sagrado', 50, 'area', { e: 'sagrado', r: 4, d: 'Una columna de luz cae del cielo.' }), HB('Aura de Fe', 52, 'aura', { cd: 35, fx: 'Tu party regenera 2 % de vida por segundo y gana +30 % DEF por 15 s' }),
         HB('Martillo del Cielo', 56, 'proj', { e: 'sagrado', cd: 7, fx: 'Aturde 2 s' }), HB('Cruz Brillante', 60, 'area', { e: 'sagrado', h: 2, r: 3, cast: 1 }),
         HB('Devoción', 65, 'buff', { cd: 30, fx: 'Recibes por 10 s el daño que le hacen a un aliado' }), HB('Escudo de la Fe', 70, 'buff', { cd: 45, fx: 'Escudo a toda la party: absorbe 20 % de tu vida máxima' }),
         HB('Bendición del Escudo', 76, 'pasiva', { fx: '+3 % de bloqueo por nivel' }), HB('Lanza de Luz', 82, 'carga', { e: 'sagrado', p: 1.1, fx: 'Cruzas el campo dejando una estela de luz' })] },
  paladin_d: { n: 'Paladín Solar', tier: 3, lv: [100, 120], from: 'paladin', rol: 'tanque', m: 'atk', d: 'Despertar: la armadura se vuelve de oro y luz.',
    sk: [HB('Juicio Final del Sol', 100, 'remate', { e: 'sagrado', p: 1.3, cast: 1.5, d: 'Un sol cae sobre el enemigo.' }), HB('Santuario Solar', 105, 'zona', { e: 'sagrado', r: 5, dur: 8, fx: 'La party dentro recupera 3 % de vida por segundo' }),
         HB('Égida Inquebrantable', 110, 'buff', { cd: 120, fx: 'Tu party no puede bajar de 1 de vida por 4 s' }), HB('Lanza del Alba', 115, 'carga', { e: 'sagrado', p: 1.2 })] },
  berserker: { n: 'Berserker', tier: 2, lv: [50, 100], from: 'guardian', rol: 'luchador', m: 'atk', d: 'Furia pura: cambia defensa por daño brutal.',
    sk: [HB('Furia Sangrienta', 50, 'buff', { cd: 25, fx: '+50 % de daño y +15 % de vel. de ataque, pero −30 % DEF por 12 s' }), HB('Hachazo Sísmico', 52, 'area', { r: 4, d: 'Parte el suelo en una línea.' }),
         HB('Sed de Sangre', 56, 'pasiva', { fx: 'Más regeneración y ATQ por nivel: cada golpe te alimenta (robo de vida)' }), HB('Rugido Aterrador', 60, 'debuff', { cd: 20, fx: 'Los enemigos cercanos hacen −25 % de daño por 8 s' }),
         HB('Salto Demoledor', 65, 'area', { r: 3, cd: 8, p: 1.1, fx: 'Saltas 8 m y caes sobre el grupo' }), HB('Frenesí', 70, 'pasiva', { fx: 'Cada golpe da más ritmo: −2 % de espera entre ataques por nivel' }),
         HB('Golpe Desesperado', 76, 'remate', { p: 1.2, fx: 'Hace hasta el doble con poca vida' }), HB('Inmortal', 85, 'buff', { cd: 120, fx: 'No puedes morir por 4 s' })] },
  berserker_d: { n: 'Señor de la Guerra', tier: 3, lv: [100, 120], from: 'berserker', rol: 'luchador', m: 'atk', d: 'Despertar: la furia toma forma de llamas rojas.',
    sk: [HB('Aniquilación', 100, 'remate', { p: 1.3, h: 3, d: 'Tres hachazos que dejan cráteres.' }), HB('Tormenta de Hachas', 105, 'zona', { r: 4, dur: 4 }),
         HB('Avatar de la Furia', 110, 'buff', { cd: 90, fx: 'Creces, +40 % de daño y no te pueden aturdir por 15 s' }), HB('Último Aliento', 115, 'carga', { p: 1.2, fx: 'Mientras menos vida tengas, más lejos llegas' })] },
  runico: { n: 'Caballero Rúnico', tier: 2, lv: [50, 100], from: 'guardian', hidden: 1, rol: 'luchador', m: 'both', d: 'Clase oculta. Graba runas en su espada: acero y magia juntos.',
    sk: [HB('Runa Explosiva', 50, 'area', { r: 3, e: 'fuego', d: 'La runa estalla al pisarla.' }), HB('Espadas Espectrales', 52, 'proj', { h: 5, e: 'fantasma' }),
         HB('Runa de Hielo', 56, 'area', { e: 'agua', r: 4, p: .8, fx: 'Ralentiza 50 % por 4 s' }), HB('Grabado Rúnico', 60, 'buff', { cd: 30, fx: 'Tu arma toma el elemento que elijas por 30 s' }),
         HB('Muro de Runas', 65, 'buff', { cd: 35, fx: 'Barrera que absorbe 15 % de tu vida a ti y a quien esté detrás' }), HB('Tajo Arcano', 70, 'golpe', { p: 1.1, e: 'fantasma' }),
         HB('Círculo Rúnico', 76, 'zona', { r: 4, dur: 6, e: 'fantasma' }), HB('Absorber Runa', 85, 'pasiva', { fx: 'Cada runa que estalla te devuelve 2 % de maná' })] },
  runico_d: { n: 'Señor de las Runas', tier: 3, lv: [100, 120], from: 'runico', rol: 'luchador', m: 'both', d: 'Despertar: las runas flotan a su alrededor como un escudo.',
    sk: [HB('Runa del Fin', 100, 'remate', { e: 'fantasma', p: 1.3, cast: 1 }), HB('Mil Espadas', 105, 'proj', { h: 10, e: 'fantasma', cd: 6 }),
         HB('Runa Eterna', 110, 'buff', { cd: 90, fx: 'Tus runas no tienen recarga por 8 s' }), HB('Juicio Rúnico', 115, 'area', { r: 6, e: 'fantasma', cd: 9 })] },

  // ===== Arcanista =====
  arcanista: { n: 'Arcanista', tier: 1, lv: [10, 50], from: 'aprendiz', rol: 'mago', m: 'matk', d: 'Magia elemental a distancia. Frágil, pero arrasa grupos.',
    sk: [HB('Saeta Ígnea', 10, 'proj', { e: 'fuego', cast: .6 }), HB('Saeta Gélida', 11, 'proj', { e: 'agua', cast: .6, fx: 'Puede congelar 1 s' }), HB('Saeta Eléctrica', 12, 'proj', { e: 'viento', cast: .6, h: 3 }),
         HB('Nova Gélida', 16, 'area', { e: 'agua', r: 3, p: .7, fx: 'Ralentiza 3 s' }), HB('Lluvia Estelar', 22, 'area', { e: 'fantasma', r: 4, cast: 1.5, cd: 10 }),
         HB('Muro de Fuego', 26, 'zona', { e: 'fuego', r: 3, dur: 6, cd: 12, fx: 'Empuja a los que lo cruzan' }), HB('Escudo de Maná', 30, 'buff', { cd: 25, fx: 'El 40 % del daño que recibes sale del maná por 10 s' }),
         HB('Concentración Arcana', 34, 'pasiva', { fx: '+3 % de MATQ por nivel' }), HB('Parpadeo', 38, 'mov', { cd: 8, fx: 'Te teletransportas 7 m' }), HB('Meditación', 44, 'pasiva', { fx: '+4 % de regeneración de maná por nivel' })] },
  elemental: { n: 'Elementalista', tier: 2, lv: [50, 100], from: 'arcanista', rol: 'mago', m: 'matk', d: 'Domina los cuatro elementos para arrasar grupos.',
    sk: [HB('Tormenta Eléctrica', 50, 'area', { e: 'viento', r: 5, cast: 1.5, cd: 10 }), HB('Anillo de Fuego', 52, 'area', { e: 'fuego', r: 4, cd: 8 }), HB('Meteoro', 56, 'area', { e: 'fuego', r: 4, cast: 2, cd: 14, p: 1.1, fx: 'Aturde 1 s' }),
         HB('Ventisca', 60, 'zona', { e: 'agua', r: 5, dur: 6, fx: 'Congela a quien se quede 3 s dentro' }), HB('Cadena de Rayos', 65, 'proj', { e: 'viento', h: 4, fx: 'Salta entre 4 enemigos' }),
         HB('Lanza Terrestre', 70, 'golpe', { e: 'tierra', p: 1.1 }), HB('Afinidad Elemental', 76, 'pasiva', { fx: '+5 % de daño contra el elemento débil por nivel' }), HB('Tornado', 85, 'zona', { e: 'viento', r: 3, dur: 5, fx: 'Arrastra enemigos al centro' })] },
  elemental_d: { n: 'Archimago', tier: 3, lv: [100, 120], from: 'elemental', rol: 'mago', m: 'matk', d: 'Despertar: cuatro orbes elementales giran a su alrededor.',
    sk: [HB('Cataclismo', 100, 'area', { e: 'fuego', r: 8, cast: 3, cd: 30, p: 1.3 }), HB('Fusión Elemental', 105, 'proj', { h: 4, cd: 5, fx: 'Un golpe de cada elemento' }),
         HB('Singularidad', 110, 'zona', { e: 'fantasma', r: 6, dur: 5, fx: 'Atrae todo al centro' }), HB('Mente Infinita', 115, 'buff', { cd: 120, fx: 'Sin tiempo de lanzamiento por 8 s' })] },
  brujo: { n: 'Brujo', tier: 2, lv: [50, 100], from: 'arcanista', rol: 'mago', m: 'matk', d: 'Magia oscura: maldice, drena y debilita.',
    sk: [HB('Drenar Alma', 50, 'proj', { e: 'sombra', fx: 'Te curas 40 % del daño' }), HB('Maldición', 52, 'debuff', { cd: 14, fx: 'Los enemigos marcados reciben +25 % de daño por 8 s' }),
         HB('Plaga', 56, 'zona', { e: 'veneno', r: 4, dur: 8 }), HB('Mano del Abismo', 60, 'control', { cd: 16, fx: 'Inmoviliza 3 s en área' }), HB('Pacto de Sangre', 65, 'buff', { cd: 20, fx: 'Cambia 10 % de vida por 25 % de maná' }),
         HB('Invocar Diablillo', 70, 'invoca', { cd: 40, fx: 'Un diablillo pelea 30 s (40 % de tu MATQ por golpe)' }), HB('Miedo', 76, 'control', { cd: 25, fx: 'El objetivo huye 3 s' }), HB('Explosión de Almas', 85, 'area', { e: 'sombra', r: 4, p: 1.2, cd: 12 })] },
  brujo_d: { n: 'Nigromante del Vacío', tier: 3, lv: [100, 120], from: 'brujo', rol: 'mago', m: 'matk', d: 'Despertar: su sombra se mueve sola.',
    sk: [HB('Ejército de Almas', 100, 'invoca', { cd: 90, fx: '6 almas pelean contigo 20 s' }), HB('Eclipse', 105, 'area', { e: 'sombra', r: 7, cast: 2.5, cd: 25, p: 1.3 }),
         HB('Contrato Final', 110, 'remate', { e: 'sombra', p: 1.2, fx: 'Si el objetivo muere, recuperas todo el maná' }), HB('Puerta del Abismo', 115, 'zona', { e: 'sombra', r: 5, dur: 6 })] },
  crono: { n: 'Cronomante', tier: 2, lv: [50, 100], from: 'arcanista', hidden: 1, rol: 'mago', m: 'matk', d: 'Clase oculta. Manipula el tiempo: apoyo y control únicos.',
    sk: [HB('Detener el Tiempo', 50, 'control', { cd: 25, fx: 'Congela a los enemigos cercanos 3,5 s' }), HB('Eco Temporal', 52, 'buff', { cd: 60, fx: 'Reinicia la recarga de tus otras habilidades' }),
         HB('Acelerar', 56, 'buff', { cd: 30, fx: 'Ganas +25 % de vel. de ataque y de lanzamiento por 15 s' }), HB('Ralentizar', 60, 'debuff', { cd: 14, fx: 'Enemigos −40 % de velocidad por 6 s' }),
         HB('Retroceso', 65, 'cura', { cd: 40, fx: 'Un aliado vuelve a la vida que tenía hace 5 s' }), HB('Paradoja', 70, 'proj', { e: 'fantasma', h: 2, fx: 'El segundo golpe llega 2 s después' }),
         HB('Grieta Temporal', 76, 'zona', { e: 'fantasma', r: 4, dur: 5 }), HB('Ancla del Tiempo', 85, 'pasiva', { fx: 'Tus control duran 5 % más por nivel' })] },
  crono_d: { n: 'Señor del Tiempo', tier: 3, lv: [100, 120], from: 'crono', rol: 'mago', m: 'matk', d: 'Despertar: dos relojes gigantes giran a su espalda.',
    sk: [HB('Fin de los Tiempos', 100, 'area', { e: 'fantasma', r: 8, cast: 3, cd: 35, p: 1.3 }), HB('Mil Futuros', 105, 'proj', { h: 6, cd: 6 }),
         HB('Bucle Perfecto', 110, 'buff', { cd: 150, fx: 'La party repite sus últimos 4 s de habilidades' }), HB('Reloj Detenido', 115, 'control', { cd: 60, fx: 'Detiene a un jefe 2 s' })] },

  // ===== Rastreador =====
  rastreador: { n: 'Rastreador', tier: 1, lv: [10, 50], from: 'aprendiz', rol: 'tirador', m: 'atk', d: 'Arquero veloz: pega desde lejos y se escapa.',
    sk: [HB('Doble Flecha', 10, 'proj', { h: 2 }), HB('Salto Ágil', 12, 'mov', { cd: 6, fx: 'Saltas 6 m hacia atrás' }), HB('Diluvio de Flechas', 15, 'area', { r: 4, h: 3 }),
         HB('Ojo de Águila', 18, 'pasiva', { fx: '+1 m de alcance y +2 % de precisión por nivel' }), HB('Flecha Cargada', 22, 'proj', { cd: 5, p: 1.1, cast: .8, fx: 'Empuja 4 m' }),
         HB('Trampa de Lazo', 26, 'control', { cd: 12, fx: 'Inmoviliza 3 s al primero que la pisa' }), HB('Trampa Explosiva', 30, 'area', { e: 'fuego', r: 3, cd: 10 }),
         HB('Flecha Venenosa', 34, 'proj', { e: 'veneno', p: .9, fx: 'Envenena 5 s' }), HB('Ritmo del Cazador', 40, 'buff', { cd: 30, fx: '+30 % de vel. de ataque por 12 s' }), HB('Mira Firme', 46, 'pasiva', { fx: '+2 % de crítico por nivel' })] },
  franco: { n: 'Francotirador', tier: 2, lv: [50, 100], from: 'rastreador', rol: 'tirador', m: 'atk', d: 'Un disparo, un problema menos.',
    sk: [HB('Tiro Perforante', 50, 'proj', { cd: 5, p: 1.1, fx: '+30 % de crítico' }), HB('Ojo de Halcón', 52, 'buff', { cd: 30, fx: '+30 % de crítico y +20 % de vel. de ataque por 15 s' }),
         HB('Disparo Fantasma', 56, 'proj', { e: 'fantasma', fx: 'Atraviesa a todos en línea' }), HB('Tiro a la Cabeza', 60, 'remate', { cast: 1.5, p: 1.2, fx: 'Siempre crítico' }),
         HB('Lluvia Perforante', 65, 'area', { r: 5, h: 5, cd: 9 }), HB('Camuflaje', 70, 'buff', { cd: 25, fx: 'Invisible 6 s; el primer disparo hace +50 %' }),
         HB('Flecha Sísmica', 76, 'area', { e: 'tierra', r: 3, fx: 'Derriba 1 s' }), HB('Ritmo Mortal', 85, 'pasiva', { fx: 'Cada crítico reduce la espera: más ritmo y crítico por nivel' })] },
  franco_d: { n: 'Ojo del Cielo', tier: 3, lv: [100, 120], from: 'franco', rol: 'tirador', m: 'atk', d: 'Despertar: un halcón de luz marca a sus presas.',
    sk: [HB('Disparo del Juicio', 100, 'remate', { cast: 2, p: 1.3 }), HB('Flecha Estelar', 105, 'area', { e: 'sagrado', r: 5, cd: 8 }),
         HB('Tirador Fantasma', 110, 'invoca', { cd: 60, fx: 'Una copia tuya dispara 12 s' }), HB('Lluvia Infinita', 115, 'zona', { r: 6, dur: 6 })] },
  sombra: { n: 'Sombra', tier: 2, lv: [50, 100], from: 'rastreador', rol: 'asesino', m: 'atk', d: 'Se mueve entre sombras y apuñala.',
    sk: [HB('Paso Sombrío', 50, 'carga', { e: 'sombra', fx: 'Apareces detrás del objetivo' }), HB('Cuchillas Danzantes', 52, 'area', { r: 3, h: 4 }),
         HB('Ocultarse', 56, 'buff', { cd: 20, fx: 'Invisible hasta que ataques (máx. 10 s)' }), HB('Veneno Mortal', 60, 'buff', { cd: 30, fx: 'Tus golpes envenenan por 20 s (30 % ATQ por segundo)' }),
         HB('Puñalada Trasera', 65, 'golpe', { p: 1.3, cd: 4, fx: 'Solo por la espalda' }), HB('Bomba de Humo', 70, 'control', { cd: 22, fx: 'Los enemigos dentro fallan 50 % por 5 s' }),
         HB('Hoja Gemela', 76, 'golpe', { h: 2 }), HB('Marca de Muerte', 85, 'debuff', { cd: 25, fx: 'El objetivo recibe +30 % de tus críticos por 10 s' })] },
  sombra_d: { n: 'Segador Nocturno', tier: 3, lv: [100, 120], from: 'sombra', rol: 'asesino', m: 'atk', d: 'Despertar: su bufanda se vuelve humo vivo.',
    sk: [HB('Ejecución', 100, 'remate', { e: 'sombra', p: 1.3, fx: 'Triple de daño a enemigos con menos de 25 % de vida' }), HB('Danza de Mil Cortes', 105, 'area', { r: 4, h: 12, cd: 10 }),
         HB('Sombra Viviente', 110, 'invoca', { cd: 60, fx: 'Tu sombra copia tus ataques 10 s' }), HB('Luna Roja', 115, 'buff', { cd: 90, fx: '+50 % de crítico por 10 s' })] },
  bestias: { n: 'Señor de Bestias', tier: 2, lv: [50, 100], from: 'rastreador', hidden: 1, rol: 'tirador', m: 'atk', d: 'Clase oculta. Pelea junto a sus bestias espirituales.',
    sk: [HB('Llamar al Lobo', 50, 'invoca', { cd: 35, fx: 'Un lobo espiritual pelea 30 s' }), HB('Rugido Salvaje', 52, 'buff', { cd: 30, fx: '+25 % de daño y +30 % de vel. de ataque por 15 s' }),
         HB('Mordisco Coordinado', 56, 'golpe', { h: 2, fx: 'Tú y tu lobo atacan juntos' }), HB('Halcón Explorador', 60, 'proj', { e: 'viento', cd: 4 }),
         HB('Vínculo', 65, 'pasiva', { fx: 'Tus bestias reciben 5 % de tus atributos por nivel' }), HB('Estampida', 70, 'area', { e: 'tierra', r: 5, cd: 12, p: 1.1 }),
         HB('Instinto Salvaje', 76, 'pasiva', { fx: '+2 % de esquiva y crítico por nivel' }), HB('Llamar al Oso', 85, 'invoca', { cd: 60, fx: 'Un oso tanque provoca a los enemigos 20 s' })] },
  bestias_d: { n: 'Rey de la Manada', tier: 3, lv: [100, 120], from: 'bestias', rol: 'tirador', m: 'atk', d: 'Despertar: un aura de lobo blanco lo rodea.',
    sk: [HB('Manada Ancestral', 100, 'invoca', { cd: 90, fx: '5 lobos ancestrales por 20 s' }), HB('Furia Primigenia', 105, 'area', { r: 5, p: 1.2, cd: 10 }),
         HB('Espíritu Alfa', 110, 'buff', { cd: 90, fx: 'Tú y tus bestias +40 % de daño por 15 s' }), HB('Tormenta de Garras', 115, 'golpe', { h: 6, cd: 5 })] },

  // ===== Clérigo =====
  clerigo: { n: 'Clérigo', tier: 1, lv: [10, 50], from: 'aprendiz', rol: 'apoyo', m: 'matk', d: 'Cura, bendice y castiga a los no-muertos.',
    sk: [HB('Luz Sagrada', 10, 'proj', { e: 'sagrado' }), HB('Sanación', 11, 'cura', { cd: 3, fx: 'Cura 150 % MATQ + 4 % de vida' }), HB('Bendición', 14, 'buff', { cd: 30, fx: '+10 FUE, INT y DES a un aliado por 5 min' }),
         HB('Agilidad Divina', 18, 'buff', { cd: 30, fx: '+25 % de velocidad por 2 min' }), HB('Purificar', 22, 'cura', { cd: 10, fx: 'Quita venenos, maldiciones y ralentizaciones' }),
         HB('Escudo Sagrado', 26, 'buff', { cd: 20, fx: 'Absorbe 200 % de tu MATQ' }), HB('Rayo Celestial', 30, 'area', { e: 'sagrado', r: 3, cd: 8 }),
         HB('Resurrección', 36, 'cura', { cd: 60, fx: 'Revive a un aliado con 30 % de vida' }), HB('Signo de Protección', 42, 'buff', { cd: 40, fx: '+15 % DEF por 60 s' }), HB('Fe Inquebrantable', 46, 'pasiva', { fx: '+4 % de curación por nivel' })] },
  sumo: { n: 'Sumo Sacerdote', tier: 2, lv: [50, 100], from: 'clerigo', rol: 'apoyo', m: 'matk', d: 'La luz hecha persona: curación enorme.',
    sk: [HB('Exorcismo', 50, 'area', { e: 'sagrado', r: 4, cd: 9 }), HB('Gran Sanación', 52, 'cura', { cd: 6, fx: 'Cura 400 % MATQ a toda la party' }),
         HB('Santuario Mayor', 56, 'zona', { e: 'sagrado', r: 5, dur: 10, p: .5, fx: 'Los aliados dentro recuperan vida cada segundo' }), HB('Himno de Maná', 60, 'buff', { cd: 60, fx: 'La party regenera el doble de maná por 30 s' }),
         HB('Lluvia de Gracia', 65, 'cura', { cd: 20, fx: 'Cura 150 % MATQ cada segundo por 5 s en área' }), HB('Expiación', 70, 'proj', { e: 'sagrado', p: 1.2 }),
         HB('Escudo de Fe Mayor', 76, 'buff', { cd: 30, fx: 'Escudo a la party: 300 % MATQ' }), HB('Luz Purificadora', 85, 'cura', { cd: 25, fx: 'Limpia todo y da inmunidad a estados 4 s' })] },
  sumo_d: { n: 'Santo de la Aurora', tier: 3, lv: [100, 120], from: 'sumo', rol: 'apoyo', m: 'matk', d: 'Despertar: alas de luz a la espalda.',
    sk: [HB('Milagro', 100, 'cura', { cd: 180, fx: 'Revive y cura por completo a toda la party' }), HB('Ascensión', 105, 'buff', { cd: 90, fx: 'Flotas y tus curaciones se duplican por 10 s' }),
         HB('Coro Celestial', 110, 'buff', { cd: 60, fx: '+20 % de todo por 20 s' }), HB('Juicio Solar', 115, 'area', { e: 'sagrado', r: 6, cd: 12, p: 1.2 })] },
  monje: { n: 'Monje', tier: 2, lv: [50, 100], from: 'clerigo', rol: 'luchador', m: 'atk', d: 'Cambia la maza por los puños. Golpes en cadena y Ki.',
    sk: [HB('Puño de Hierro', 50, 'golpe', { h: 3 }), HB('Palma Celestial', 52, 'area', { r: 3, e: 'sagrado' }), HB('Combo Triple', 56, 'golpe', { h: 3, cd: 1.5, p: .9, fx: 'Carga 1 Ki' }),
         HB('Esferas de Espíritu', 60, 'buff', { cd: 10, fx: 'Carga 5 Ki' }), HB('Puño del Último Aliento', 65, 'remate', { p: 1.3, fx: 'Gasta todo el maná y Ki; más daño por cada uno' }),
         HB('Paso Ligero', 70, 'mov', { cd: 5, fx: 'Te deslizas 5 m' }), HB('Cuerpo de Hierro', 76, 'buff', { cd: 40, fx: '−40 % de daño recibido por 8 s, sin moverte' }), HB('Meditación de Ki', 85, 'pasiva', { fx: '+1 Ki máximo por cada 2 niveles' })] },
  monje_d: { n: 'Maestro del Cielo', tier: 3, lv: [100, 120], from: 'monje', rol: 'luchador', m: 'atk', d: 'Despertar: un mandala dorado gira detrás.',
    sk: [HB('Puño de los Mil Cielos', 100, 'remate', { h: 8, p: 1.3 }), HB('Nirvana', 105, 'buff', { cd: 90, fx: 'Ki infinito por 10 s' }),
         HB('Cuerpo Diamante', 110, 'buff', { cd: 90, fx: 'Inmune a control y −50 % de daño por 6 s' }), HB('Palma del Fin', 115, 'area', { r: 5, e: 'sagrado', cd: 8 })] },
  oraculo: { n: 'Oráculo', tier: 2, lv: [50, 100], from: 'clerigo', hidden: 1, rol: 'mago', m: 'matk', d: 'Clase oculta. Ve el destino y lo reescribe.',
    sk: [HB('Juicio Estelar', 50, 'area', { e: 'sagrado', r: 5, cast: 1.5, cd: 10 }), HB('Visión del Destino', 52, 'buff', { cd: 40, fx: '+25 % crítico, +15 % daño y recargas 30 % más rápidas' }),
         HB('Profecía', 56, 'debuff', { cd: 15, fx: 'Marca: el próximo golpe al objetivo es crítico' }), HB('Velo Estelar', 60, 'buff', { cd: 25, fx: 'Escudo a un aliado: 250 % MATQ' }),
         HB('Hilo del Destino', 65, 'debuff', { cd: 20, fx: 'Une a 3 enemigos: comparten el daño' }), HB('Constelación', 70, 'zona', { e: 'fantasma', r: 5, dur: 6 }),
         HB('Presagio', 76, 'proj', { e: 'fantasma', p: 1.1 }), HB('Reescribir', 85, 'cura', { cd: 120, fx: 'Un aliado que iba a morir queda con 50 % de vida' })] },
  oraculo_d: { n: 'Voz de las Estrellas', tier: 3, lv: [100, 120], from: 'oraculo', rol: 'mago', m: 'matk', d: 'Despertar: una corona de constelaciones.',
    sk: [HB('Caída del Firmamento', 100, 'area', { e: 'sagrado', r: 8, cast: 3, cd: 30, p: 1.3 }), HB('Destino Sellado', 105, 'debuff', { cd: 60, fx: 'El jefe recibe +20 % de daño de todos por 10 s' }),
         HB('Era Dorada', 110, 'buff', { cd: 120, fx: 'La party no gasta maná por 8 s' }), HB('Ojo Omnisciente', 115, 'proj', { e: 'fantasma', h: 3, cd: 4 })] },

  // ===== Luchador =====
  luchador: { n: 'Luchador', tier: 1, lv: [10, 50], from: 'aprendiz', rol: 'luchador', m: 'atk', d: 'Artista marcial: carga Ki con golpes y lo descarga en remates.',
    sk: [HB('Ráfaga de Puños', 10, 'golpe', { h: 3, fx: 'Carga 1 Ki' }), HB('Postura del Roble', 12, 'buff', { cd: 18, fx: '−30 % de daño recibido y +10 % de daño por 8 s' }),
         HB('Palma de Ki', 15, 'proj', { fx: '+60 % por cada Ki gastado' }), HB('Patada Giratoria', 18, 'area', { r: 2.5, h: 2 }), HB('Gancho Ascendente', 22, 'golpe', { cd: 6, fx: 'Lanza al aire 1 s' }),
         HB('Respiración de Ki', 26, 'pasiva', { fx: '5 % por nivel de cargar 1 Ki extra' }), HB('Esquiva Felina', 30, 'buff', { cd: 20, fx: '+40 % de esquiva por 5 s' }),
         HB('Rodillazo', 34, 'golpe', { p: 1.1, cd: 4 }), HB('Grito de Ki', 40, 'buff', { cd: 45, fx: 'Llenas tu Ki y la party gana +10 % ATQ por 20 s' }), HB('Puño Ardiente', 46, 'golpe', { e: 'fuego', cd: 5, p: 1.1 })] },
  campeon: { n: 'Campeón', tier: 2, lv: [50, 100], from: 'luchador', rol: 'luchador', m: 'atk', d: 'El puño definitivo: todo el Ki en un solo golpe.',
    sk: [HB('Combo del Tigre', 50, 'golpe', { h: 4, fx: 'Carga 2 Ki' }), HB('Puño del Vacío', 52, 'remate', { p: 1.3, fx: 'Gasta todo el Ki y el maná' }), HB('Guardia de Hierro', 56, 'buff', { cd: 25, fx: 'Bloqueas golpes de frente por 4 s' }),
         HB('Martillo de Puños', 60, 'area', { r: 3 }), HB('Ruptura', 65, 'debuff', { cd: 15, fx: '−30 % DEF al objetivo por 10 s' }), HB('Ki Infinito', 70, 'buff', { cd: 60, fx: 'Tus golpes no gastan Ki por 8 s' }),
         HB('Uppercut Tormenta', 76, 'golpe', { h: 2, p: 1.1 }), HB('Postura del Titán', 85, 'pasiva', { fx: '+3 % de vida y ATQ por nivel' })] },
  campeon_d: { n: 'Puño Soberano', tier: 3, lv: [100, 120], from: 'campeon', rol: 'luchador', m: 'atk', d: 'Despertar: los guanteletes arden en dorado.',
    sk: [HB('Golpe Que Parte el Cielo', 100, 'remate', { p: 1.35 }), HB('Cien Puños', 105, 'golpe', { h: 10, cd: 5 }),
         HB('Cuerpo Inquebrantable', 110, 'buff', { cd: 90, fx: 'No te pueden mover ni aturdir y −30 % de daño por 10 s' }), HB('Ki Absoluto', 115, 'area', { r: 5, cd: 10 })] },
  danzante: { n: 'Danzante del Viento', tier: 2, lv: [50, 100], from: 'luchador', rol: 'asesino', m: 'atk', d: 'Patadas veloces y esquivas imposibles.',
    sk: [HB('Patada Ciclón', 50, 'area', { r: 3, e: 'viento' }), HB('Paso del Viento', 52, 'buff', { cd: 22, fx: '+35 % de esquiva, +30 % de vel. de ataque y +25 % de velocidad por 10 s' }),
         HB('Torbellino Danzante', 56, 'area', { r: 3, h: 4, e: 'viento' }), HB('Patada Media Luna', 60, 'golpe', { p: 1.1 }), HB('Viento Cortante', 65, 'proj', { e: 'viento' }),
         HB('Vals Esquivo', 70, 'pasiva', { fx: 'Cada esquiva te da +5 % de daño (hasta 5 veces)' }), HB('Cascabeles', 76, 'buff', { cd: 40, fx: 'Ganas +15 % de velocidad y esquiva por 20 s' }), HB('Salto del Halcón', 85, 'carga', { e: 'viento', p: 1.1 })] },
  danzante_d: { n: 'Bailarín del Huracán', tier: 3, lv: [100, 120], from: 'danzante', rol: 'asesino', m: 'atk', d: 'Despertar: el viento lo sigue como un manto.',
    sk: [HB('Huracán', 100, 'zona', { e: 'viento', r: 5, dur: 5 }), HB('Danza Eterna', 105, 'buff', { cd: 90, fx: 'Esquivas todo por 3 s' }),
         HB('Paso Fantasma', 110, 'carga', { e: 'viento', h: 5, p: 1.2 }), HB('Ráfaga Celeste', 115, 'remate', { e: 'viento', p: 1.3 })] },
  dragon: { n: 'Puño del Dragón Celeste', tier: 2, lv: [50, 100], from: 'luchador', hidden: 1, rol: 'luchador', m: 'both', d: 'Clase oculta. Su Ki toma forma de dragón azul.',
    sk: [HB('Dragón Ascendente', 50, 'area', { r: 4, e: 'agua' }), HB('Ojos del Dragón', 52, 'buff', { cd: 40, fx: '1 Ki por segundo, +20 % crítico y +20 % daño por 15 s' }),
         HB('Garra del Dragón', 56, 'golpe', { h: 3 }), HB('Escamas de Ki', 60, 'buff', { cd: 30, fx: 'Escudo: 15 % de tu vida' }), HB('Aliento de Ki', 65, 'area', { r: 5, e: 'agua', cd: 8 }),
         HB('Cola del Dragón', 70, 'golpe', { cd: 6, fx: 'Derriba 1,5 s' }), HB('Vuelo del Dragón', 76, 'carga', { p: 1.1 }), HB('Rugido Celeste', 85, 'debuff', { cd: 30, fx: 'Enemigos −20 % ATQ y DEF por 10 s' })] },
  dragon_d: { n: 'Dragón Emperador', tier: 3, lv: [100, 120], from: 'dragon', rol: 'luchador', m: 'both', d: 'Despertar: el dragón de Ki ya no se va.',
    sk: [HB('Dragón de los Nueve Cielos', 100, 'remate', { e: 'agua', h: 9, p: 1.3 }), HB('Forma Dragón', 105, 'buff', { cd: 120, fx: 'Te transformas 15 s: +40 % de todo' }),
         HB('Tormenta Celeste', 110, 'zona', { e: 'viento', r: 6, dur: 5 }), HB('Perla del Dragón', 115, 'cura', { cd: 90, fx: 'Recuperas 50 % de vida y todo el Ki' })] },
};
// Calcula todo una vez.
for (const id in JOBS) { const j = JOBS[id]; j.sk = j.sk.map(s => { const r = calcHab(s, j); r.txt = textoHab(r); return r; }); }
// Índice de daño de una clase: suma de sus 4 mejores habilidades de daño por segundo (para comparar clases del mismo nivel).
// Índice de daño de una clase = daño por segundo de su rotación a un objetivo (% de ATQ/MATQ por segundo).
// Como todas las habilidades salen del mismo presupuesto, dos clases del mismo nivel y rol rinden casi igual:
// lo que cambia es CÓMO pegan (ráfaga, área, a distancia, con mascota), no CUÁNTO.
const top4 = id => JOBS[id].sk.filter(s => s.dps).sort((a, b) => b.p - a.p).slice(0, 4);
function indiceClase(id) { const j = JOBS[id], t = top4(id); return t.length ? Math.round(PRESUPUESTO[j.tier] * ROLES[j.rol].k * t.reduce((a, s) => a + s.p, 0) / t.length) : 0; }
// Índice de área: cuánto rinde contra un grupo de 5 (las de área pegan a todos con 55 %).
function indiceArea(id) { const j = JOBS[id], a = j.sk.filter(s => s.t === 'area' || s.t === 'zona'); if (!a.length) return Math.round(indiceClase(id) * .4); const p = Math.max(...a.map(s => s.p)); return Math.round(PRESUPUESTO[j.tier] * ROLES[j.rol].k * p * .55 * 5 * .6); }

// ---------- Monstruos: estadísticas desde la curva ----------
// Daño de referencia de UN jugador en su nivel (después de defensa). Los monstruos se miden en "segundos de ese jugador".
const dpsRef = L => BAL.ref(L, 1);   // curva medida: balance.js
const vidaRef = L => BAL.ref(L, 3);                                  // vida de un jugador sin equipo especial
const RANGO = {   // ttk: segundos-jugador para matarlo · golpe: segundos para matar a un jugador · xp: multiplicador
  basico:     { n: 'Básico',            ttk: 4.5,  golpe: 50, xp: 1,   c: '#9fb0c0' },
  medio:      { n: 'Intermedio',        ttk: 6,    golpe: 38, xp: 1.4, c: '#6fcf7a' },
  elite:      { n: 'Élite',             ttk: 9,    golpe: 30, xp: 2.5, c: '#4aa8ff' },
  intermedio: { n: 'Jefe intermedio',   ttk: 120,  golpe: 6,  xp: 20,  c: '#ff8a5a' },
  campo:      { n: 'Jefe de campo',     ttk: 400,  golpe: 5,  xp: 60,  c: '#b55cff' },
  mazmorra:   { n: 'Jefe de mazmorra',  ttk: 900,  golpe: 4,  xp: 120, c: '#ff9a1f' },
  raid:       { n: 'Jefe de raid',      ttk: 6000, golpe: 3,  xp: 600, c: '#ff4a6a' },
};
function statsMob(lv, rango) {
  const R = RANGO[rango];
  const xpNormal = expNivel(lv) / (4 + lv * 2.4)   // un nivel = ~6 monstruos al comienzo, ~290 al final;
  return { hp: Math.round(dpsRef(lv) * R.ttk), atk: Math.round(vidaRef(lv) / (R.golpe * .8)), def: Math.round(lv * 2.2 * (rango === 'basico' ? .8 : rango === 'medio' ? 1 : 1.4)), xp: Math.round(xpNormal * R.xp) };
}
const RAZA_N = { bestia: 'Bestia', planta: 'Planta', insecto: 'Insecto', noMuerto: 'No-muerto', demonio: 'Demonio', humanoide: 'Humanoide', dragon: 'Dragón', elemental: 'Elemental', constructo: 'Constructo', pez: 'Acuático', amorfo: 'Amorfo', angel: 'Celestial' };

// ---------- Mundo hasta nivel 120 ----------
// Monstruo: [nombre, nivel, rango, elemento, raza, descripción]
const MB = (n, lv, r, e, raza, d) => ({ n, lv, r, e, raza, d });
const ZONAS_120 = [
  { id: 'pradera',  n: 'Praderas de Lumen',      lv: [1, 6],     pal: ['#bfe6ff', '#6cc24a', '#ffd34a'], d: 'Pueblo inicial, huertos y colinas suaves.',
    mobs: [MB('Brotín', 1, 'basico', 'tierra', 'planta', 'Brote saltarín.'), MB('Grillón', 3, 'basico', 'viento', 'insecto', 'Insecto del tamaño de un perro.'), MB('Pollo Bravo', 4, 'medio', 'neutro', 'bestia', 'Picotea a quien se acerque a sus huevos.')],
    jefe: MB('Brotín Rey', 8, 'campo', 'tierra', 'planta', 'Un Brotín del tamaño de una casa. Salta y aplasta; suelta Brotines al caer.') },
  { id: 'bosque',   n: 'Bosque Umbrío',          lv: [5, 12],    pal: ['#9fc7c0', '#25503b', '#c38bff'], d: 'Niebla baja y hongos que brillan.',
    mobs: [MB('Setón', 5, 'basico', 'tierra', 'planta', 'Hongo caminante.'), MB('Lobo Gris', 7, 'medio', 'neutro', 'bestia', 'Caza en manada.'), MB('Duende de Musgo', 9, 'medio', 'tierra', 'humanoide', 'Roba objetos y huye.')],
    jefe: MB('Colmillo Gris', 11, 'campo', 'neutro', 'bestia', 'El alfa de la manada: llama a sus lobos a media vida.') },
  { id: 'desierto', n: 'Dunas de Sal-Ámbar',     lv: [14, 22],   pal: ['#ffe0a8', '#d9b48a', '#ff8a3d'], d: 'Arena dorada y cristales de sal. Ciclo día/noche.',
    mobs: [MB('Escarabajo Ámbar', 14, 'basico', 'tierra', 'insecto', 'Rueda bolas de arena.'), MB('Gólem de Arenisca', 17, 'elite', 'tierra', 'constructo', 'Pisotón cada 3 golpes.'), MB('Escorpión Solar', 19, 'medio', 'fuego', 'insecto', 'De día brilla; de noche se entierra.'), MB('Momia Errante', 21, 'medio', 'sombra', 'noMuerto', 'Solo de noche.')],
    jefe: MB('Zahrek, Coloso Solar', 22, 'campo', 'fuego', 'constructo', 'Rayos de sol en cruz a media vida.') },
  { id: 'costa',    n: 'Costa de las Mareas',    lv: [22, 32],   pal: ['#a8e6ff', '#3fc7c0', '#c9b8ff'], d: 'Acantilados, faros y cuevas de marea.',
    mobs: [MB('Cangrejo Faro', 22, 'basico', 'agua', 'pez', 'Su pinza brilla de noche.'), MB('Sirénido', 25, 'medio', 'agua', 'pez', 'Canta y te duerme 1 s.'), MB('Pirata Ahogado', 28, 'elite', 'agua', 'noMuerto', 'Dispara una pistola mojada (a veces falla).'), MB('Gaviota Tormenta', 30, 'medio', 'viento', 'bestia', 'Roba pociones.')],
    jefe: MB('Capitán Coralhueso', 32, 'campo', 'agua', 'noMuerto', 'Su barco fantasma aparece con niebla. Cañonazos en línea.') },
  { id: 'escarcha', n: 'Picos de Escarcha',      lv: [32, 42],   pal: ['#e9f6ff', '#b8d8f0', '#6fb8ff'], d: 'Montañas nevadas, ventiscas que ocultan el camino y aldeas de cazadores.',
    mobs: [MB('Yeti Bebé', 32, 'basico', 'agua', 'bestia', 'Lanza bolas de nieve; su madre anda cerca.'), MB('Lobo de Hielo', 35, 'medio', 'agua', 'bestia', 'Su mordida congela 1 s.'), MB('Espíritu de Ventisca', 38, 'elite', 'viento', 'elemental', 'Invisible dentro de la ventisca.'), MB('Gólem de Hielo', 40, 'elite', 'agua', 'constructo', 'Se rompe en 3 pedazos que siguen peleando.')],
    jefe: MB('Mamá Yeti', 42, 'campo', 'agua', 'bestia', 'Protege a sus crías: si matas una, se enfurece.') },
  { id: 'pantano',  n: 'Pantano de Mirk',        lv: [40, 50],   pal: ['#9aa88a', '#3f5a3a', '#b0e04a'], d: 'Agua verde, árboles torcidos y luces que engañan.',
    mobs: [MB('Sapo Burbuja', 40, 'basico', 'veneno', 'bestia', 'Escupe burbujas venenosas.'), MB('Fuego Fatuo', 43, 'medio', 'fantasma', 'elemental', 'Te guía hacia el barro.'), MB('Bruja del Lodo', 46, 'elite', 'veneno', 'humanoide', 'Maldice y convoca sanguijuelas.'), MB('Raíz Estranguladora', 48, 'medio', 'tierra', 'planta', 'Inmoviliza al que pisa cerca.')],
    jefe: MB('Gran Sapo Rey', 50, 'campo', 'veneno', 'bestia', 'Se traga a un jugador por 4 s: la party debe golpearle la panza.') },
  { id: 'aethel',   n: 'Ruinas de Aethel',       lv: [48, 60],   pal: ['#e8e0ff', '#8a7ab8', '#ffd34a'], d: 'Ciudad de magos antiguos flotando a medio derrumbar. Libros que vuelan.',
    mobs: [MB('Libro Mordedor', 48, 'basico', 'fantasma', 'amorfo', 'Muerde y lanza páginas cortantes.'), MB('Guardián de Mármol', 52, 'elite', 'tierra', 'constructo', 'Despierta si tocas su pedestal.'), MB('Aprendiz Perdido', 55, 'medio', 'fantasma', 'noMuerto', 'Lanza hechizos sin terminar.'), MB('Gárgola Rúnica', 58, 'elite', 'tierra', 'demonio', 'Se vuelve piedra si no la miras.')],
    jefe: MB('Archimago Hueco', 60, 'campo', 'fantasma', 'noMuerto', 'Lanza tres elementos en orden: el patrón se repite.') },
  { id: 'karzhul',  n: 'Volcán Karzhul',         lv: [56, 68],   pal: ['#ffb08a', '#4a2a22', '#ff5a1f'], d: 'Ríos de lava, forjas de enanos olvidados y ceniza que cae siempre.',
    mobs: [MB('Salamandra', 56, 'basico', 'fuego', 'bestia', 'Deja un rastro de fuego.'), MB('Gólem de Magma', 60, 'elite', 'fuego', 'constructo', 'Explota al morir.'), MB('Herrero Ceniza', 63, 'medio', 'fuego', 'noMuerto', 'Sigue forjando aunque esté muerto.'), MB('Draco de Lava', 66, 'elite', 'fuego', 'dragon', 'Escupe lava en arco.')],
    jefe: MB('Brasa, Ave Fénix Menor', 68, 'campo', 'fuego', 'bestia', 'Renace una vez con 30 % de vida si no apagas sus 4 brasas.') },
  { id: 'esmeralda',n: 'Selva Esmeralda',        lv: [66, 78],   pal: ['#bff0c8', '#1f6a3a', '#ff4a8a'], d: 'Árboles gigantes, flores carnívoras y templos de piedra cubiertos de raíces.',
    mobs: [MB('Flor Devoradora', 66, 'medio', 'tierra', 'planta', 'Te atrae con su perfume.'), MB('Mono Ladrón', 69, 'basico', 'viento', 'bestia', 'Te roba el arma 3 s.'), MB('Serpiente de Jade', 72, 'elite', 'veneno', 'bestia', 'Su veneno baja tu curación.'), MB('Guerrero Hoja', 75, 'elite', 'tierra', 'humanoide', 'Tribu que protege los templos.')],
    jefe: MB('Kaa-Rhun, Serpiente Madre', 78, 'campo', 'veneno', 'dragon', 'Se enrosca en un pilar; hay que romper sus escamas por partes.') },
  { id: 'cielo',    n: 'Archipiélago del Cielo', lv: [74, 88],   pal: ['#d8f0ff', '#7fb8ff', '#ffffff'], d: 'Islas flotantes unidas por puentes de nube. Se viaja en grifo.',
    mobs: [MB('Grifo Joven', 74, 'medio', 'viento', 'bestia', 'Te empuja al vacío.'), MB('Centinela Alado', 78, 'elite', 'sagrado', 'angel', 'Patrulla en parejas.'), MB('Nube Tormenta', 82, 'medio', 'viento', 'elemental', 'Rayos cada 5 s.'), MB('Caballero de Nube', 86, 'elite', 'viento', 'humanoide', 'Lanza en carga desde el aire.')],
    jefe: MB('Valkyra, Reina de los Grifos', 88, 'campo', 'viento', 'angel', 'Pelea en el aire: tumba plataformas.') },
  { id: 'velmorn',  n: 'Tierras Malditas de Vel\'Morn', lv: [84, 98], pal: ['#c8b8d8', '#2a1f3a', '#ff2a5a'], d: 'Reino caído: niebla roja, castillos vacíos y un cielo que no amanece.',
    mobs: [MB('Soldado Maldito', 84, 'basico', 'sombra', 'noMuerto', 'Marcha en filas.'), MB('Gárgola Sangre', 88, 'medio', 'sombra', 'demonio', 'Roba vida.'), MB('Caballero Hueco', 92, 'elite', 'sombra', 'noMuerto', 'Su armadura está vacía.'), MB('Súcubo Niebla', 95, 'elite', 'sombra', 'demonio', 'Encanta: te hace atacar a tu party 2 s.')],
    jefe: MB('Barón Carmesí', 98, 'campo', 'sombra', 'demonio', 'Se divide en murciélagos y se vuelve a juntar donde más vida haya.') },
  { id: 'estelar',  n: 'Abismo Estelar',         lv: [96, 110],  pal: ['#1a1440', '#0a0820', '#9fb8ff'], d: 'Caminos de cristal sobre el espacio. Gravedad baja: se salta más alto.',
    mobs: [MB('Medusa Estelar', 96, 'medio', 'fantasma', 'amorfo', 'Flota y paraliza.'), MB('Vigía Cósmico', 100, 'elite', 'fantasma', 'constructo', 'Un ojo gigante con anillos.'), MB('Devorador de Luz', 104, 'elite', 'sombra', 'demonio', 'Apaga las luces de la party.'), MB('Cometa Vivo', 108, 'medio', 'fuego', 'elemental', 'Choca y explota.')],
    jefe: MB('Gorgath, Planeta Andante', 110, 'campo', 'tierra', 'constructo', 'Tiene su propia gravedad: te atrae hacia él.') },
  { id: 'vacio',    n: 'Frontera del Vacío',     lv: [108, 120], pal: ['#2a0a3a', '#05020a', '#ff2aff'], d: 'El borde del mundo. La tierra se deshace en fragmentos. Contenido final.',
    mobs: [MB('Fragmento Vivo', 108, 'medio', 'fantasma', 'amorfo', 'Se pega a otros y crece.'), MB('Heraldo del Vacío', 112, 'elite', 'sombra', 'demonio', 'Abre portales de diablillos.'), MB('Bestia Sin Rostro', 115, 'elite', 'sombra', 'bestia', 'Copia tu última habilidad.'), MB('Caballero del Fin', 118, 'elite', 'sombra', 'noMuerto', 'Último ejército del Devorador.')],
    jefe: MB('Ojo del Vacío', 120, 'campo', 'sombra', 'demonio', 'Un ojo del tamaño de una montaña. Mirarlo de frente te maldice.') },
];
// Mazmorra: 3–4 salas con jefes intermedios + jefe final con mecánica propia y su arma épica.
// arma: [nombre, tipo, efecto]
const MAZMORRAS_120 = [
  { id: 'cripta', n: 'Cripta de Varkh', lv: 12, zona: 'bosque', jug: [1, 5], pal: ['#3b2a5c', '#120c1f', '#c38bff'], mec: 'Muro agrietado con secreto; velas que hay que encender para abrir el trono.',
    mobs: [MB('Murciélago Sombrío', 9, 'elite', 'sombra', 'bestia', 'Enjambres.'), MB('Esqueleto Errante', 10, 'elite', 'sombra', 'noMuerto', 'Débil a la luz.'), MB('Rata de Tumba', 8, 'basico', 'veneno', 'bestia', 'Muerde y enferma.')],
    inter: [MB('Sepulturero Hask', 11, 'intermedio', 'sombra', 'noMuerto', 'Entierra a un jugador: hay que desenterrarlo.'), MB('Mimic de Cofre', 12, 'intermedio', 'neutro', 'amorfo', 'Parece un cofre de botín.')],
    jefe: MB('Varkh, el Rey Óseo', 15, 'mazmorra', 'sombra', 'noMuerto', 'Golpe Sepulcral en área y levanta esqueletos al 66 % y 33 %.'),
    arma: ['Cetro del Rey Sin Trono', 'maza', 'Cada golpe a no-muertos los asusta 1 s'] },
  { id: 'gruta', n: 'Gruta Cristalina', lv: 20, zona: 'desierto', jug: [3, 5], pal: ['#1d3550', '#0b1424', '#9fe7ff'], mec: 'Puzle de luz: girar prismas para abrir la sala de la reina.',
    mobs: [MB('Brotín de Cuarzo', 18, 'medio', 'tierra', 'planta', 'Estalla en esquirlas.'), MB('Murciélago Prisma', 20, 'elite', 'fantasma', 'bestia', 'Se vuelve invisible.')],
    inter: [MB('Eco de Cristal', 20, 'intermedio', 'fantasma', 'elemental', 'Copia la voz de la party y confunde.'), MB('Topo Joyero', 21, 'intermedio', 'tierra', 'bestia', 'Se entierra y roba un objeto si no lo detienes.')],
    jefe: MB('Lyra, Reina de Cristal', 24, 'mazmorra', 'fantasma', 'elemental', 'Romper 4 pilares quita su escudo; encierra a un jugador en cristal al 30 %.'),
    arma: ['Arco del Canto Prismático', 'arco', 'Las flechas se dividen en 3 al tocar a un enemigo'] },
  { id: 'templo', n: 'Templo Sumergido', lv: 28, zona: 'costa', jug: [5, 5], pal: ['#123a44', '#06161c', '#3fc7c0'], mec: 'El agua sube por fases: subir a plataformas.',
    mobs: [MB('Centinela de Marea', 27, 'elite', 'agua', 'constructo', 'Armadura llena de agua.'), MB('Medusa Farol', 26, 'medio', 'agua', 'pez', 'Si muere, se oscurece el pasillo.')],
    inter: [MB('Guardián del Coral', 28, 'intermedio', 'agua', 'constructo', 'Se repara con el coral de la sala.'), MB('Anguila Doble', 29, 'intermedio', 'viento', 'pez', 'Dos cabezas: una electrifica el agua.')],
    jefe: MB('Thalass, Voz del Abismo', 32, 'mazmorra', 'agua', 'demonio', 'Inunda la sala por fases. Requiere tanque, sanador y daño.'),
    arma: ['Tridente de la Voz Hundida', 'lanza', 'Los críticos invocan una ola que empuja y moja (−15 % DEF)'] },
  { id: 'minas', n: 'Minas de Hierro Hueco', lv: 36, zona: 'escarcha', jug: [3, 5], pal: ['#6a6a72', '#1a1a20', '#ffb347'], mec: 'Carritos de mina: la party viaja entre salas en vías y debe esquivar derrumbes.',
    mobs: [MB('Topo Minero', 34, 'basico', 'tierra', 'bestia', 'Lleva casco con vela.'), MB('Araña de Veta', 36, 'medio', 'veneno', 'insecto', 'Teje entre los rieles.'), MB('Gólem de Carbón', 38, 'elite', 'fuego', 'constructo', 'Se enciende al recibir fuego.')],
    inter: [MB('Capataz Ferrón', 37, 'intermedio', 'tierra', 'humanoide', 'Hace sonar la campana: llegan 6 topos.'), MB('Reina Araña de Veta', 39, 'intermedio', 'veneno', 'insecto', 'Cuelga del techo y deja caer huevos.')],
    jefe: MB('Gorrak el Rompepiedras', 42, 'mazmorra', 'tierra', 'constructo', 'Rompe el suelo en anillos; el último anillo se derrumba a 25 %.'),
    arma: ['Martillo Rompevetas', 'maza', '10 % de probabilidad de aturdir 1 s y +20 % de daño a constructos'] },
  { id: 'fortaleza', n: 'Fortaleza de Escarcha', lv: 44, zona: 'escarcha', jug: [5, 5], pal: ['#e9f6ff', '#3a5a7a', '#7ff7ff'], mec: 'Braseros: la party debe mantenerlos encendidos o se congela.',
    mobs: [MB('Soldado de Hielo', 42, 'medio', 'agua', 'constructo', 'Escudo de hielo frontal.'), MB('Arquera Glacial', 43, 'elite', 'agua', 'humanoide', 'Flechas que congelan.'), MB('Lobo Escarcha Alfa', 45, 'elite', 'agua', 'bestia', 'Aullido que llama lobos.')],
    inter: [MB('Comandante Hielorroto', 45, 'intermedio', 'agua', 'humanoide', 'Carga en línea; deja un camino de hielo resbaloso.'), MB('Dragón de Escarcha Joven', 46, 'intermedio', 'agua', 'dragon', 'Aliento en cono; hay que esconderse tras pilares.')],
    jefe: MB('Hyrrin, Monarca del Hielo', 48, 'mazmorra', 'agua', 'demonio', 'Congela la sala en cuartos; al 50 % invoca su guardia de hielo y su espada gigante cae del techo.'),
    arma: ['Hoja del Invierno Eterno', 'espada', 'Los golpes acumulan escarcha: a las 5 cargas el enemigo se congela 2 s'] },
  { id: 'mirk', n: 'Templo Hundido de Mirk', lv: 52, zona: 'pantano', jug: [5, 5], pal: ['#3f5a3a', '#0f1a10', '#b0e04a'], mec: 'Niebla venenosa que avanza: las luces purifican zonas por turnos.',
    mobs: [MB('Sanguijuela Gigante', 50, 'medio', 'veneno', 'amorfo', 'Se pega y drena.'), MB('Sacerdote Lodoso', 52, 'elite', 'veneno', 'humanoide', 'Cura a los demás.'), MB('Cocodrilo de Piedra', 54, 'elite', 'tierra', 'bestia', 'Duerme hasta que pisas el agua.')],
    inter: [MB('Ermitaño Musgo', 53, 'intermedio', 'tierra', 'planta', 'Planta raíces que hay que cortar.'), MB('Gemelas del Lodo', 55, 'intermedio', 'veneno', 'humanoide', 'Si mueren lejos una de otra, reviven.')],
    jefe: MB('Madre Lodosa', 58, 'mazmorra', 'veneno', 'dragon', 'Hidra de 5 cabezas: cada cabeza cortada crece si no se quema.'),
    arma: ['Daga de las Cinco Bocas', 'daga', 'Cada golpe aplica un veneno distinto (5 en total)'] },
  { id: 'biblioteca', n: 'Biblioteca Prohibida de Aethel', lv: 60, zona: 'aethel', jug: [5, 5], pal: ['#2a1f4a', '#0e0a1a', '#ffd34a'], mec: 'Los pasillos cambian: hay que leer los atriles correctos para encontrar la salida.',
    mobs: [MB('Grimorio Volador', 58, 'medio', 'fantasma', 'amorfo', 'Lanza hechizos de su página abierta.'), MB('Bibliotecario Espectral', 60, 'elite', 'fantasma', 'noMuerto', 'Silencia: no puedes usar habilidades 3 s.'), MB('Tintero Vivo', 61, 'basico', 'sombra', 'amorfo', 'Ciega con tinta.')],
    inter: [MB('El Índice', 61, 'intermedio', 'fantasma', 'constructo', 'Guarda los nombres: si dices el tuyo (usas habilidad) te marca.'), MB('Archivista de Mil Manos', 63, 'intermedio', 'fantasma', 'demonio', 'Cada mano lanza un libro distinto.')],
    jefe: MB('Liber Vorax, el Grimorio Devorador', 66, 'mazmorra', 'sombra', 'demonio', 'Un grimorio negro gigante con dientes en las páginas. Devora la habilidad más fuerte de un jugador y la usa contra la party; al 30 % abre sus cinco capítulos a la vez.'),
    arma: ['Grimorio de las Páginas Negras', 'libro', 'Guarda la última habilidad enemiga que te golpeó y te deja lanzarla una vez'] },
  { id: 'forja', n: 'Forja del Corazón Fundido', lv: 68, zona: 'karzhul', jug: [5, 5], pal: ['#4a2a22', '#140806', '#ff7a1f'], mec: 'Ríos de lava cambian de cauce; los yunques sirven de escudo y se pueden romper.',
    mobs: [MB('Aprendiz de Ceniza', 66, 'medio', 'fuego', 'noMuerto', 'Martilla en área.'), MB('Yunque Andante', 68, 'elite', 'fuego', 'constructo', 'Aplasta y bloquea golpes.'), MB('Espíritu de Fragua', 69, 'elite', 'fuego', 'elemental', 'Sube el calor de la sala.')],
    inter: [MB('Fuelle Colosal', 70, 'intermedio', 'viento', 'constructo', 'Sopla y aviva las llamas.'), MB('Maestra Templadora', 72, 'intermedio', 'agua', 'humanoide', 'Enfría tus armas: −20 % de daño hasta que la venzas.')],
    jefe: MB('Ignarok, Dios de la Forja Fundida', 76, 'mazmorra', 'fuego', 'demonio', 'Forja armas en plena pelea y las lanza. Al 50 % su cuerpo se agrieta y cada grieta es un punto débil.'),
    arma: ['Martillo Que Forjó el Sol', 'maza', 'Cada 10 golpes forja una espada de fuego que pelea a tu lado 8 s'] },
  { id: 'torre', n: 'Torre del Cielo Roto', lv: 80, zona: 'cielo', jug: [1, 5], pal: ['#2a3a6a', '#0a1020', '#9fd0ff'], mec: '100 pisos. Cada 10 pisos un guardián; tu mejor piso queda en un ranking semanal.',
    mobs: [MB('Autómata de Piso', 74, 'medio', 'neutro', 'constructo', 'Más fuerte en cada piso.'), MB('Esgrimista Fantasma', 80, 'elite', 'fantasma', 'noMuerto', 'Para tus golpes si atacas de frente.'), MB('Lancero Celeste', 86, 'elite', 'viento', 'angel', 'Ataca desde arriba.')],
    inter: [MB('Guardián del Piso 25 · Minotauro de Bronce', 78, 'intermedio', 'tierra', 'bestia', 'Carga contra las paredes.'), MB('Guardián del Piso 50 · Dama de los Espejos', 86, 'intermedio', 'fantasma', 'humanoide', 'Solo el reflejo verdadero recibe daño.'), MB('Guardián del Piso 75 · Gólem de Engranajes', 94, 'intermedio', 'neutro', 'constructo', 'Hay que trabar sus engranajes con el escudo.')],
    jefe: MB('El Espadachín del Piso 100', 100, 'mazmorra', 'neutro', 'humanoide', 'Duelista de abrigo blanco con dos espadas. Copia la clase del jugador que más daño le hace y cambia de estilo cada 25 %.'),
    arma: ['Hojas Gemelas del Piso 100', 'espada', 'Puedes llevar dos espadas: cada habilidad golpea una vez más con la segunda'] },
  { id: 'necropolis', n: 'Necrópolis de Vel\'Morn', lv: 90, zona: 'velmorn', jug: [5, 5], pal: ['#2a1f3a', '#08040c', '#ff2a5a'], mec: 'Las almas atrapadas dan fuerza a los jefes: liberarlas (urnas) antes de cada pelea.',
    mobs: [MB('Espectro Llorón', 88, 'medio', 'fantasma', 'noMuerto', 'Grita y baja tu DEF.'), MB('Verdugo Hueco', 90, 'elite', 'sombra', 'noMuerto', 'Ejecuta a los que tienen poca vida.'), MB('Perro del Osario', 91, 'elite', 'sombra', 'bestia', 'Tres cabezas, tres mordidas.')],
    inter: [MB('Condesa Lágrima', 92, 'intermedio', 'agua', 'noMuerto', 'Llora un lago que ahoga.'), MB('Coro de Huesos', 94, 'intermedio', 'sombra', 'noMuerto', '12 esqueletos que cantan: si uno queda vivo, reviven todos.')],
    jefe: MB('Morvain, el Caballero Abisal', 98, 'mazmorra', 'sombra', 'noMuerto', 'Caballero esqueleto en armadura negra con un mandoble enorme. Su escudo absorbe golpes de frente; al 40 % monta su caballo de huesos y carga por la sala.'),
    arma: ['Mandoble del Juramento Roto', 'espada2m', 'Al matar a un enemigo, su alma te da +5 % ATQ por 10 s (hasta 5)'] },
  { id: 'santuario', n: 'Santuario del Dragón del Alba', lv: 100, zona: 'cielo', jug: [5, 5], pal: ['#ffe8b8', '#5a3a1a', '#ffd34a'], mec: 'Pelea en tres plataformas: el dragón cambia de plataforma y quema la que deja.',
    mobs: [MB('Draconiano Dorado', 98, 'elite', 'fuego', 'dragon', 'Guardias del santuario.'), MB('Huevo Inquieto', 96, 'basico', 'fuego', 'dragon', 'Eclosiona si no lo rompes en 10 s.'), MB('Sacerdotisa Escama', 100, 'elite', 'sagrado', 'humanoide', 'Bendice a los dragones.')],
    inter: [MB('Wyvern Gemelo Sol', 100, 'intermedio', 'fuego', 'dragon', 'Vuela en círculos y escupe fuego.'), MB('Wyvern Gemelo Luna', 100, 'intermedio', 'agua', 'dragon', 'Hay que matarlos al mismo tiempo.')],
    jefe: MB('Aurelion, Dragón del Alba', 106, 'mazmorra', 'sagrado', 'dragon', 'Dragón dorado de seis alas. Su aliento de amanecer cruza la plataforma; al 20 % sale el sol y todos sus golpes queman.'),
    arma: ['Lanza del Primer Amanecer', 'lanza', 'Tus golpes sagrados dejan una marca de sol que explota a los 3 s'] },
  { id: 'ciudadela', n: 'Ciudadela de la Noche Eterna', lv: 110, zona: 'velmorn', jug: [5, 10], pal: ['#0e0a1e', '#020104', '#a66bff'], mec: 'La oscuridad avanza; solo las antorchas que lleva la party alumbran. Si se apagan, aparecen soldados de sombra.',
    mobs: [MB('Soldado de Sombra', 106, 'medio', 'sombra', 'demonio', 'Nace de la sombra de un jugador.'), MB('Caballero de Sombra', 109, 'elite', 'sombra', 'demonio', 'Ojos violetas; nunca retrocede.'), MB('Mago de Sombra', 110, 'elite', 'sombra', 'demonio', 'Lanza lanzas de oscuridad.')],
    inter: [MB('Kael de Ceniza, Mariscal de la Noche', 110, 'intermedio', 'sombra', 'demonio', 'Duelista rojo: hay que derrotarlo sin que nadie más intervenga.'), MB('Gorm, Gigante de Sombra', 112, 'intermedio', 'sombra', 'demonio', 'Lanza rocas de oscuridad.'), MB('Vespra, la Reina Polilla Negra', 114, 'intermedio', 'veneno', 'insecto', 'Rapidísima; el polvo de sus alas ciega.')],
    jefe: MB('Nyx, Rey de la Noche Eterna', 118, 'raid', 'sombra', 'demonio', 'Rey de abrigo negro con ojos violetas. Levanta a todo enemigo muerto como su soldado; a 50 % abre el "Reino sin Alba" (la sala se vuelve noche total) y su guadaña corta la sala en cruz.'),
    arma: ['Guadaña de la Noche Eterna', 'guadaña', 'Los enemigos que matas se levantan como sombras que pelean 15 s (máx. 3)'] },
  { id: 'observatorio', n: 'Observatorio Estelar', lv: 114, zona: 'estelar', jug: [5, 5], pal: ['#1a1440', '#05030f', '#9fb8ff'], mec: 'Constelaciones en el suelo: pisarlas en orden abre el telescopio y daña a la jefa.',
    mobs: [MB('Astrólogo Vacío', 112, 'elite', 'fantasma', 'noMuerto', 'Predice tu movimiento.'), MB('Esfera Armilar', 113, 'elite', 'fantasma', 'constructo', 'Gira y lanza rayos.')],
    inter: [MB('Géminis Partido', 114, 'intermedio', 'fantasma', 'angel', 'Dos mitades que se intercambian.'), MB('Escorpión de Estrellas', 115, 'intermedio', 'veneno', 'elemental', 'Su cola deja una lluvia de estrellas.')],
    jefe: MB('Astraea, la Que Lee las Estrellas', 117, 'mazmorra', 'sagrado', 'angel', 'Lee el destino: anuncia qué jugador recibirá su próximo ataque. Al 30 % hace caer las estrellas de la cúpula.'),
    arma: ['Báculo de la Última Constelación', 'baculo', 'Tus hechizos de área dejan una constelación que repite 30 % del daño'] },
  { id: 'trono', n: 'Trono del Vacío', lv: 120, zona: 'vacio', jug: [10, 10], pal: ['#2a0a3a', '#05020a', '#ff2aff'], mec: 'Raid final de 10 jugadores en 3 fases: el suelo se deshace, la gravedad cambia y el jefe devora a un jugador por fase.',
    mobs: [MB('Engendro del Vacío', 118, 'elite', 'sombra', 'demonio', 'Explota en partes.'), MB('Centinela Roto', 119, 'elite', 'fantasma', 'constructo', 'Escudo que hay que romper con habilidades de área.')],
    inter: [MB('Los Tres Heraldos', 119, 'intermedio', 'sombra', 'demonio', 'Fuego, hielo y rayo: matarlos en ese orden.'), MB('Guardián del Umbral', 120, 'intermedio', 'fantasma', 'constructo', 'Abre portales a la sala del trono.')],
    jefe: MB('Vorthak, el Devorador de Mundos', 120, 'raid', 'sombra', 'demonio', 'Demonio de cuatro brazos con una espada gigante que tiene un ojo vivo. Fase 1: corta la sala. Fase 2: el ojo de la espada maldice. Fase 3: abre la boca del vacío y hay que sostener la luz para no ser tragado.'),
    arma: ['Colmillo del Vacío', 'espada2m', 'El ojo de la hoja se abre en cada crítico: 15 % de probabilidad de un tajo del vacío (400 % ATQ en línea)'] },
];
// Armas épicas de jefe: una por jefe, legendaria, con forma única y efecto propio. Solo se ganan jugando.
const ARMAS_JEFE = MAZMORRAS_120.map(m => ({ n: m.arma[0], tipo: m.arma[1], fx: m.arma[2], jefe: m.jefe.n, mazmorra: m.n, lv: m.jefe.lv }));
