// balance.js — vida, ataque y recompensa de cada monstruo salen de UNA curva medida con el juego real (ia3d/mide_balance.js).
// REF: lo que rinde un jugador medio de ese nivel con el equipo normal de ese nivel: [nivel, daño/s en ráfaga, daño/s sostenido, vida, defensa]
// Si cambias fórmulas de jugador, habilidades o equipo: vuelve a medir y copia aquí la tabla.
const BAL = (() => {
  const REF = [[1, 42, 41, 343, 13], [4, 57, 57, 561, 26], [6, 88, 86, 823, 44], [8, 200, 180, 1080, 70], [11, 278, 234, 1348, 85], [14, 391, 336, 1755, 113], [17, 475, 404, 2035, 145], [20, 900, 640, 2600, 185],
    [24, 1500, 1056, 3223, 236], [28, 2033, 1442, 4144, 299], [33, 2766, 2114, 5351, 425], [38, 3153, 2351, 6129, 442], [44, 4274, 3235, 7721, 591], [48, 4481, 3418, 8489, 606], [60, 7550, 5920, 12600, 860],
    [70, 11050, 9200, 17550, 1195], [80, 14650, 12100, 22100, 1415], [88, 16400, 13050, 25000, 1450], [96, 19700, 16350, 30150, 1690], [104, 25400, 21000, 36050, 1950], [112, 29600, 25800, 42800, 2245], [120, 36000, 31700, 50300, 2600]];
  const ref = (L, c) => { let i = 0; while (i < REF.length - 2 && REF[i + 1][0] < L) i++; const a = REF[i], b = REF[i + 1], k = (L - a[0]) / (b[0] - a[0]); return a[c] + (b[c] - a[c]) * Math.max(0, k) };
  // s: segundos para matarlo · g: golpes suyos que aguantas · xp / z: ajuste de recompensa (las peleas duran más)
  const R = { basico: { s: 4.5, g: 26, xp: 1.3, z: 1.4 }, medio: { s: 6, g: 20, xp: 1.6, z: 1.5 }, elite: { s: 9, g: 16, xp: 1.9, z: 1.6 }, especial: { s: 14, g: 18, xp: 1.6, z: 1.5 }, campo: { s: 75, g: 18, xp: 3, z: 2 }, mazmorra: { s: 140, g: 17, xp: 3.5, z: 2.2 } };
  // carácter de cada monstruo: [vida, ataque] sobre su rango
  const VAR = { brotin: [.85, .8], grillon: [.9, 1], lanudo: [1.3, 1], abejon: [.8, 1.1], seton: [1, .9], lobo: [1, 1.1], raiz: [1.4, 1.1], murci: [.65, .95], aranya: [.95, 1.05], esque: [1, 1], espectro: [.85, 1.05], necro: [1.05, 1.1],
    escaram: [1.15, .85], serpiente: [.95, 1.1], escorpion: [1, 1.1], golem: [1.5, 1.15], cristal: [1, .9], murcuarzo: [.7, 1], tejedora: [.95, 1.05], medusa: [.85, .9], marea: [1.15, 1], triton: [1, 1.1], cangrejo: [1.3, .9],
    sapo: [1.1, .9], seton_lodo: [1.1, .9], abejon_cienaga: [.75, 1.05], lobo_hielo: [1, 1.1], yeti: [1.25, 1.1], espectro_nieve: [.8, 1.05], golem_hielo: [1.5, 1.15], salamandra: [.95, 1.05], diablillo: [.85, 1.1], murci_fuego: [.75, 1], golem_magma: [1.6, 1.2], lunar: [.9, 0], dorado: [.9, 0], dragon: [1.15, 1.1] };
  const red = n => n >= 10000 ? Math.round(n / 500) * 500 : n >= 1000 ? Math.round(n / 50) * 50 : n >= 200 ? Math.round(n / 10) * 10 : Math.round(n / 5) * 5;
  function mob(lv, rango, v = [1, 1]) { const r = R[rango] || R.medio, jefe = rango === 'campo' || rango === 'mazmorra', def = ref(lv, 4);
    return { hp: red(ref(lv, jefe ? 2 : 1) * r.s * v[0]), atk: Math.max(1, Math.round(ref(lv, 3) / r.g / (1 - def / (def + 220 + 10 * lv)) * v[1])) } }
  for (const k in MOBS) { const d = MOBS[k], r = R[d.tier]; if (!r || d.bal) continue; const m = mob(d.lv, d.tier, VAR[k]); d.bal = 1; d.hp = m.hp; if (d.atk) d.atk = m.atk; d.xp = Math.round(d.xp * r.xp); d.g = d.g.map(x => Math.round(x * r.z)) }
  return { REF, ref, mob, R };
})();
