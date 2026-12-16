# Elarion — dirección de arte "Nueva Era"

Referencia de **calidad**, no de contenido: Ragnarok: The New World (capturas públicas de Steam).
No se copia ningún asset, ícono, logo ni nombre. Los personajes siguen siendo maduros (no chibi).
El cristal líquido del HUD se queda: funciona.

## 1. Diagnóstico: por qué hoy se ve "IA / Nintendo / fome"

| Problema | Dónde | Efecto |
|---|---|---|
| Tipografía súper redonda (Baloo 2) en todo | HUD, ventanas, números | Se lee como juego infantil de consola. |
| Íconos 3D brillantes metidos en burbujas | menú, habilidades, botones | Juguetes de plástico: todo igual de brillante, sin jerarquía. |
| Blancos quemados | plaza y calles de Lumen, armaduras claras | La piedra clara (albedo ~0.8) bajo sol 2.5 pasa el umbral del bloom y se vuelve una mancha blanca. |
| Gradación pastel | `GRADE_SHADER` (lift .045 + saturación) | Lava el contraste: sin sombras profundas, todo "lechoso". |
| Pasto verde lima plano | campos y ciudades | Un solo tono saturado, sin variación ni tierra. |
| Materiales sin contraste | piedra, adoquín, tejas | Juntas casi del mismo color que la piedra; no hay suciedad ni oclusión. |

## 2. Lo que hace profesional a la referencia

- **Estructura de valores**: el suelo es medio (beige/gris cálido), las juntas son oscuras, los techos terracota son el acento. Nunca hay blanco puro en el mundo; los blancos se reservan para la UI y los efectos.
- **Materiales legibles**: cada piedra, teja y tabla se ve; las juntas oscuras dibujan la forma.
- **Saturación controlada**: colores ricos en luz cálida, sombras frías algo desaturadas.
- **UI**: paneles claros de cristal, **sans-serif limpia** (semi condensada para números), **íconos planos glifo** blancos sobre fichas oscuras o de color. Los objetos (equipo) sí son ilustraciones con volumen.
- **Números de daño**: gruesos, cursiva, degradado y contorno; muy legibles.

## 3. Sistema tipográfico

| Uso | Fuente | Peso |
|---|---|---|
| Texto, diálogos, descripciones | **Barlow** | 500 / 600 |
| Etiquetas, botones, nombres, números de HUD | **Barlow Semi Condensed** | 600 / 700 |
| Títulos de ventana, banner de zona | **Barlow Semi Condensed**, mayúsculas, espaciado +1px | 700 |
| Números de daño | **Barlow Condensed**, cursiva | 800 |

Reglas: nada de fuentes redondas tipo "burbuja"; contraste por peso y tamaño, no por colores chillones.

## 4. Sistema de íconos (glifos)

- Para **menú, habilidades, botones de HUD y eventos**.
- Lienzo 48×48, trazo blanco 2.6 px con puntas redondas, relleno secundario blanco al 22 % para dar volumen, un solo **acento** del color del elemento.
- Siempre con sombra suave detrás, nunca bisel ni brillo de plástico.
- La ficha (botón) lleva el color: degradado oscuro teñido por el elemento + borde de cristal.
- Los **objetos de equipo** siguen siendo ilustraciones 3D, pero sobre fichas mate de color de etapa.

### 4b. Emblemas "épicos" (botones de combate) — **reemplazado por §4d**

Referencia: los botones de habilidad de Ragnarok 3 son ilustraciones pintadas, no glifos planos.
- El glifo lleva **contorno de tinta** oscuro (#0a0f22) bajo el trazo blanco: se lee sobre cualquier fondo.
- Relleno **luminoso** que baja del blanco al color del elemento.
- Detrás, un **estallido de luz** del elemento con 12 rayos que giran muy lento (sólo en fichas de combate, clase `.gl-fx`).
- Aro de **metal pulido** (bronce/oro) en lugar del borde de luz líquido; el ataque básico tiene una corona de marcas rúnicas que gira.

### 4c. Una ilustración por habilidad

- Cada una de las 234 habilidades tiene su propio emblema; nunca se reutiliza un ícono genérico para dos habilidades.
- `ui/emblemas.js`: 45 emblemas dibujados a mano (habilidades de clase y avanzadas) + la biblioteca de piezas con volumen.
- `ui/emblemas2.js`: el resto como **recetas** (`fondo | efectos de fondo | piezas | efectos delante`) sobre ~50 piezas ilustradas.
- Lectura rápida: el **fondo** dice el elemento, el **sujeto** dice qué hace, y una **insignia** abajo a la derecha dice el tipo:
  flecha verde = mejora, flecha roja = debilita, "P" con aro punteado = pasiva, figuras = afecta a la party, "FIN" = remate.
- Habilidad nueva = receta nueva en `emblemas2.js`, pensada para esa habilidad.

### 4d. Cristal limpio (vigente)

Lo pintado/épico se sentía "animado". La regla ahora es **moderno, futurista, cristal limpio tipo iPhone**:
- Sujeto en **blanco esmerilado** (degradado blanco → leve tinte del elemento), líneas finas blancas; nada de contornos de tinta gruesos.
- Fondo de **vidrio oscuro** apenas teñido por el elemento; brillo superior suave y un filo de luz fino en el borde.
- Sin rayos, chispas grandes, estallidos ni rotaciones. Los colores claros y saturados se llevan solos al blanco (`suave()` en `emblemas.js`).
- Botones del HUD: filo de luz blanco de 1–1.5 px, nunca aros de metal ni coronas giratorias. Ataque = cristal rojo limpio.
- La insignia de tipo (mejora / debilita / pasiva / party / FIN) se mantiene, pequeña y discreta.

**Detalle de oficio** (corrección posterior: "no una espada animada y listo"):
- Cada objeto se dibuja como pieza fabricada: hoja biselada con canal y runa, guarda con gavilanes y gema, puño de cuero trenzado, pomo con gema; escudos con canto remachado; hachas con filo afilado brillante.
- Materiales reales (`F` en `emblemas.js`): metal con bandas de reflejo, orgánicos mates, energía con núcleo claro. Herramientas: `H.gem` (gema tallada), `H.rivet`, `H.grab` (grabado), `H.wrap` (cuero).
- Criaturas con anatomía y textura (escamas, pelaje, colmillos, ojos de gema), nunca cara redonda de peluche.

**Encaje en el círculo** (revisión de experto, 64×64 con máscara r=32):
- Canto r 29–32: sólo fondo y borde. Todo el sujeto dentro de r ≤ 28; lo importante (gema, cara, filo) dentro de r ≤ 24.
- Sólo un objeto diagonal (espada, lanza, flecha) puede cruzar r=28, por los dos extremos opuestos, cortando hoja o asta, nunca el puño ni la cabeza.
- Centro de masa a ±3 de (32, 33); pieza trabajada nunca bajo escala .55, la principal ≥ .75; máximo 3 copias.
- Una sola luz, arriba a la izquierda: si una pieza gira más de 90°, su degradado se invierte (`parse()` en `emblemas2.js`).
- Las recetas escalan el sujeto a .86 automáticamente; los dibujados a mano usan `SAFE` en `emblemas.js`.
- Insignia de tipo arriba a la izquierda (abajo a la derecha va el número de tecla del HUD), radio 6.6, dentro del círculo.
- Efectos sin cómic: nada de estrellas "POW" ni rayas duras; destellos suaves y estelas difuminadas.
- Verificación: medir píxeles del sujeto fuera de r=32 en las 234 antes de dar algo por listo.

## 5. Mundo

- Bloom sólo para lo que emite luz (umbral sobre 1.0 en HDR): auras, runas, fuego, golpes.
- Piedra clara de ciudad con albedo máximo ~0.6, juntas oscuras.
- Gradación: sin "lift" pastel; sombras con un toque frío, luces cálidas, viñeta suave, contraste medio-alto.
- Pasto: dos o tres tonos (verde oliva, verde musgo, amarillo seco), no lima.
- **Contraste de temperatura** (lo que hace "épica" la referencia): sol dorado, sombras frías azuladas, viñeta marcada.
- **Lugares importantes se marcan en el suelo**: incrustaciones de bronce con runas propias (rosetón de la plaza de Lumen). Metal con ranura oscura, nunca pintura amarilla plana.
- Props con suciedad y vetas a escala de mundo (`DETALLE` con `grime`), para que nada parezca arcilla recién salida del molde.

## 6. Orden de ejecución

1. Tipografía (todas las hojas de estilo).
2. Glifos para menú, habilidades y HUD.
3. Luz, bloom, gradación y materiales de la ciudad.
4. Fichas mate para los íconos de equipo.
5. Verificar en el juego con capturas y comparar contra este documento.

## 7. Lado moderno (revisión RO: The New World / Ragnarok 3, dic. 2026)

Lo que hacía ver el juego "de hace 20 años" no eran los modelos, era **cómo se mira el mundo**:
- **Cámara 3/4 baja** (`pitch .36`, distancia 15,5, FOV 46, mira 1,6 m sobre la cabeza): se ve horizonte, árboles a lo lejos y cielo. Nunca volver a la cámara cenital que sólo mostraba suelo.
- **Cielo con domo** (`cieloDomo` en `juego.js`): azul saturado arriba, nubes suaves cerca del horizonte, halo de sol; sin tone mapping para que no se lave a blanco. Mazmorras sin nubes.
- **Niebla lejana** (×1,6 en campos y ciudades): profundidad atmosférica, no muro gris.
- Post: viñeta suave (.32) y desenfoque sólo en el borde superior extremo.
- **Agua profunda** (azul oscuro, poco metal) con orilla clara.

Jugabilidad moderna tomada de las referencias:
- **Avisos en el suelo**: todo golpe fuerte de monstruo dibuja un círculo rojo que se llena; salir a tiempo lo esquiva (jefes: ~1 s de aviso).
- **Recompensa de regreso**: EXP y zeny por el tiempo fuera, con tope de 8 h (jugar siempre rinde más).
- Lo que NO se copia: automatización total y ventanas emergentes en exceso (lo más criticado de RO: The New World).

**Orden y encaje en pantalla** (corrección: "cosas encima que tapan a las demás"):
- Nombres y barras de vida sobre el mundo nunca se pisan: si chocan, queda el más importante (tú → objetivo → jefe → NPC → el que golpeas → el más cercano). Mobs comunes a más de 30 m no muestran nombre.
- El cuadro del objetivo va centrado **bajo** la fila del menú, nunca encima de los íconos.
- Todo lo que se dibuja en el suelo (anillo de objetivo, auras, avisos) se **pega al terreno** con `conformar()` en `graficos.js`; un disco plano sobre una loma queda tapado.

**Texturas sin grano de píxel** (corrección: "se ven de hace 30 años"): nada de miles de puntos sueltos al azar (parece tramado de los 90). Manchas suaves, trazos pintados y piedras con luz y sombra. Los caminos tienen su propia textura (`sueloTex('camino')`) con borde irregular y suave, no una mancha del color del pasto.

**Rocas y árboles** (`blender/build_mundo.py`, kit natura, `KIT_VER` 8):
- Roca = grupo de 2–3 bloques angulosos + piedritas al pie, estratos, caras de arriba claras, base en sombra, musgo sólo arriba. Piedra cálida (`#b8ae9c`), nunca gris azulado oscuro.
- Pino = 10 pisos irregulares con faldas en punta que cuelgan y agujas densas; roble = copa con 8 racimos y hojas más finas.
- Brillo máximo del mundo: se limita **por color de vértice** en el shader (`capVC` en `mundo.js`), no multiplicando el material blanco (eso dejaba todo al 36 % y las rocas negras).

**Pantallas de carga** (`arte/carga1–8.jpg`): capturas del mundo actual a 1920×1080 con cámara cinematográfica baja (zoom .6), sin HUD, guardadas con `herramientas/servidor.py`. Al cambiar el aspecto del mundo, se vuelven a sacar; nunca dejar renders viejos.
**Brotín**: tocón vivo de corteza y musgo oscuro, ojos de ámbar en cuencas hundidas, espinas en la espalda. Nada de bola verde lisa con ojos de peluche.

## Pantalla del Héroe y rendimiento (dic. 2026)
- `ui/heroe.js` + `ui/heroe.css`: el personaje en 3D sobre un pedestal (escena propia, se dibuja en lugar del mundo mientras está abierta).
  Izquierda/derecha: 8 ranuras de equipo o 8 de apariencia (Traje, Sombrero, Cara, Boca, Espalda, Cola, Mascota, Aura).
  Panel derecho: Atributos (resonancia de refinado, conjuntos) · Bolsa (▲ verde = mejor que lo puesto) · ficha con Refinar/Encantar.
  Apariencia: tocar algo te lo prueba en el 3D antes de comprar. Lo de tienda no brilla ni da poder.
- Refinado hasta +15, nunca baja ni se rompe; cada fallo suma Fervor. Encantar: al reescribir eliges línea nueva o anterior.
- `ui/misiones.js`: diario de misiones (J, menú o tocar el título del seguidor).
- Estilo de la pantalla: **fantasía moderna, no ciencia ficción**. Paneles oscuros con filete de oro, volutas en las esquinas,
  cresta con gema, medallones redondos; pedestal de piedra con ribetes de oro sobre losas, rosetón detrás. Nada de rejillas,
  anillos de interfaz, líneas de barrido ni columnas de luz (el jugador lo rechazó por «futurista»).
- Equipo con nombre propio: cada estilo de arma tiene un nombre por etapa (`ARMA_NOM` en forja.js: «Hoja del Aprendiz» …
  «Ala del Dragón Estelar»); la armadura toma el nombre del juego de su etapa («Yelmo del Centinela»).
  Iconos en `ui/ico/eq/<pieza>_<etapa>.png` hechos con `blender/build_equipo.py` (15 piezas × 8 etapas, cada etapa con su motivo:
  bronce/hoja · hierro/remaches · hueso/calavera · sol · concha y perlas · hielo y runas · cuernos y ojo · alas y estrella).
  La energía (runas, brasas, estrellas) va en `_fx.png` y sólo aparece en etapas altas ganadas jugando.
- Rendimiento: el cuello de botella son las llamadas de dibujo (CPU). Deco en celdas de 64/96 m con corte por distancia,
  pieles de personaje fundidas (`fundirPiel`), estáticos del mapa fundidos (`fundirEstatico`), calidad automática que baja
  resolución y sombras si va a menos de 40 fps. No apagar el posproceso: en este motor eso fue más lento.

## Objetos realistas (no animados) — 2026-12
- Los iconos de equipo (`blender/build_equipo.py`) buscan **realismo**: proporciones reales, metal gastado con rayas y suciedad, cuero, madera y tela con textura, gemas talladas. Nada de brillos, chispas ni formas de juguete ("onda de IA").
- Se renderizan a 512 y se reducen a 256 con `herramientas/reducir_iconos.py`.

## Vista e interfaz
- `ui/vista.js` y `ui/vista.css` contienen:
  - **Ajustes**, con estas opciones:
    - Calidad: Media, Alta o Ultra (Ultra usa supermuestreo y sombras de 4096).
    - Habilidades: barra abajo al centro, o rueda.
    - Interfaz: discreta o completa.
  - La **tecla Z**, que oculta toda la interfaz.
- El post (`GRADE_SHADER`) no desenfoca los bordes: la imagen debe verse nítida de punta a punta.

## Estilo Ragnarok pintado con temas por etapa — 2026-12
- Los íconos usan un acabado pintado: luz cálida, filtro Kuwahara y saturación en el compositor (`pintado()` en build_equipo.py).
  - El contorno marrón se pone con `herramientas/contorno_iconos.py`, que además reduce a 256.
  - `encuadre()` hace que cada pieza llene su casilla.
- Cada etapa tiene un motivo, igual que sus armas, y nombres propios en `EQ_NOM` (forja.js):

| Etapa | Tema | Motivo |
|---|---|---|
| 2 | Osario | calaveras y huesos |
| 3 | Sol Errante | soles de oro |
| 4 | Marea / Leviatán | conchas, perlas y aleta |
| 5 | Escarcha | cristales, runas y piel |
| 6 | Soberano Umbrío | cuernos, púas y rojo |
| 7 | Dragón Estelar | alas de oro y zafiro |

- Las capas de las etapas 6 y 7 son alas: de murciélago roja y de plumas blanca.
- Al rehacer íconos, sube `EQV` en forja.js.

## Interfaz «Cielo claro», salones y fondos (2026-12-16)
Elegida por el usuario entre tres opciones. Reemplaza al papel y la tela.
- **Un solo panel** perlado, teñido como la escena, con borde blanco de 2,5 px. Nada de cajas dentro de cajas: los datos son filas.
- **Casillas llenas** del color de su rareza (gris, azul, morado, naranja; rojo = oculta) y el dibujo ocupa casi todo.
- Celeste `#2cc3ea` para lo elegido, índigo `#5468d8` para el botón principal, azul noche `#34406e` para el texto. Letra: **Asap**.
- Sobre el mundo: texto blanco con contorno, sin caja. Las posiciones de cada pantalla no se mueven.
- `ui/equipo.css` = Equipo y salones. `ui/tinta.css` = todo lo demás (va casi al final y manda). `ui/misiones.css` = distribución de Misiones.

**Salones** (`ui/salones3d.js` escenas, `ui/salones.js` lógica): Gran Forja, Cámara del Temple (refinar) y Archivo de los Grimorios (encantar).
El resultado se decide y se guarda en `forja.js` antes de la animación; cerrar a la mitad no pierde nada. Tocar adelanta.
Celebración por rareza: común = golpe limpio · raro = haz azul · épico = cristales y cámara lenta · legendario = silencio, pilares y alas de luz · oculto = se apaga el salón y despierta afuera.

**Fondos de Equipo** (`ui/fondos.js`): 13, sólo se ganan jugando. Cada uno trae luz, color de pedestal y partículas; los de jefe muestran al jefe vencido detrás del héroe.
Para agregar uno: una línea en `L` con su meta; cielo animado = un `modo` nuevo en el shader.

Pruebas: `ia3d/prueba.js` (`lista(clase, nivel)`) y `ia3d/forzar.js` (elige qué rareza sale).

## Celular (2026-12-16)
- Todo lo del celular apaisado vive en `ui/celu.css` (se carga al final). Márgenes: `--iz`, `--de`, `--ab`; nada se dibuja fuera de ellos (isla dinámica, barra de inicio).
- Lo que se toca mide 44 px o más (filas de Atributos: 46×34). Letra mínima 12–13 px sobre el panel.
- Con una ventana abierta el resto de la interfaz y los nombres del mundo se esconden. Los nombres del mundo no se escriben encima de paneles ni de otros nombres (`updTags`).
- Equipar: la pieza se prepara al abrir su ficha (`adelanta`), el personaje del mundo se viste al cerrar el menú, y lo reemplazado se libera con `sueltaChar`.
- Para probar: 852×393 simulando la isla (`--sl:59px; --sr:20px; --sb:21px` en `:root`), y 667×375 sin isla.
