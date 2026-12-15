# ❄️ Frostbound

**Frostbound** es un action-RPG navideño en 2.5D que se juega en el navegador, hecho con HTML, CSS y un poco de JavaScript. Tiene pixel art e inspiración en los JRPG clásicos.

Hace trescientos años, el Guardián del Invierno y los fundadores de Villa Jengibre forjaron la **Estrella de Nochebuena**, que mantiene las **Islas de Escarcha** flotando sobre un mar de nubes. El pacto solo pedía una silla libre en la mesa cada Nochebuena, y el pueblo lo olvidó. Ahora el Guardián, convertido en el **Frost King**, ha robado la estrella y las islas se hunden. Eres **Noel**, nieto de Elías, el último guardián: cruza el bosque, las minas y el palacio, descubre qué pasó y decide cómo termina esta Nochebuena.

> Práctica de interciclo · Juego navideño con CSS como protagonista.

---

## 🚀 Cómo ejecutarlo

No hace falta instalar nada.

1. Clona o descarga el repositorio:
   ```bash
   git clone https://github.com/angelcarneros/frostbound.git
   ```
2. Abre `index.html` con cualquier navegador moderno (Chrome, Edge o Firefox).

Recomendado: ábrelo con la extensión **Live Server** de VS Code (clic derecho en `index.html` → *Open with Live Server*).

---

## 🎮 Cómo se juega

| Teclado | Mando | Acción |
|---|---|---|
| `A` / `D` | Stick / cruceta | Moverse a izquierda y derecha |
| `W` / `S` | Stick / cruceta | Moverse hacia el fondo y hacia delante (2.5D) |
| `Espacio` / `K` | A | Saltar (esquiva bolas de nieve y esquirlas) |
| `J` ×3 | X | Combo de 3 golpes. En el aire: ataque aéreo |
| `L` / `Shift` | B | Esquivar. Si lo haces justo antes de un golpe: **esquiva perfecta** (cámara lenta y doble daño) |
| `1` | Y | Magia **Estrella fugaz** (1 carga ATB) |
| `3` | RB | Magia **Ventisca** en área (2 cargas ATB, se desbloquea en las minas) |
| `2` | LB | Comer galleta de jengibre (+40 PV) |
| `E` / `Enter` | A | Hablar, abrir, entrar, viajar y avanzar diálogos |
| `I` / `Tab` | Select | Inventario, diario de Elías y logros |
| `P` / `Esc` | Start | Pausa y opciones |

**Recorrido**
1. 🎬 **Cinemática inicial** con la historia del Pacto de la Primera Nevada.
2. 🏘️ **Villa Jengibre**: entra en la panadería de Mara y en el taller de Bram, habla con Pip y abre el cofre.
3. 🗺️ **Mapa del mundo**: viaja entre zonas desde el arco de piedra. Las zonas se desbloquean al avanzar.
4. 🌲 **Bosque Susurrante**: emboscadas con muros de hielo, el Lobo de Escarcha y la primera página del diario.
5. 💎 **Minas de Cristal**: murciélagos de cristal y el minijefe **General Cascanueces**, que te enseña la Ventisca.
6. 🏰 **Palacio Cristalino**: tres salas y el jefe final, el **Frost King**.

**Sistemas**
- **Niveles y EXP**: los enemigos dan experiencia; al subir de nivel ganas PV y ataque.
- **Cristales de aurora**: los sueltan los enemigos. En el taller, **Bram mejora tu bastón** (3 mejoras). Con cada mejora el bastón brilla de un color distinto.
- **Espíritu Navideño ✨**: algunas decisiones en los diálogos suman puntos. Con 3 o más se desbloquea el **final verdadero**.
- **Secundarias**: el trineo perdido de Pip, 10 regalos perdidos para Mara y las 3 páginas del diario de Elías.
- **Logros**, **guardado automático** (botón «Continuar»), **opciones** (volumen, velocidad del texto, ayuda) y **modo fácil** para la exposición.
- **Dos finales**, créditos y escena post-créditos.

**Enemigos**: Gloomling (cuerpo a cuerpo), Grimsnow (bolas de nieve), Lobo de Escarcha (embestida), Murciélago de Cristal (vuelo en picado), General Cascanueces (minijefe) y Frost King (jefe final).

---

## 🗺️ Novedades de esta versión

- **Misiones** (tecla **M**): principal = derrotar al General Cascanueces y al Rey Escarcha; secundarias obligatorias = reunir los regalos perdidos y reconstruir el trineo de Elías (patines, timón y cuerda). Los NPC dan pistas y lore sobre los enemigos.
- **Campo de entrenamiento** con tutorial de la varita y maniquíes.
- **Puentes en profundidad**: nuevas zonas hacia el fondo y hacia la cámara (Campo de entrenamiento, Callejón de los Faroles, Lago helado) con puentes de pixel art. Las señales «FUTURA EXPANSIÓN» marcan caminos aún sin terminar.
- Nuevos NPC: Ember (farolero) y Lía con su gato Copo.
- HUD renovado, aviso «¡Puedes mejorar el bastón!», viñeta roja con poca vida, tipografías pixel-art más legibles incluidas en `assets/fuentes/` (licencia OFL).
- Efectos CSS: luz alrededor de Noel en zonas oscuras, reflejos en hielo, niebla, rayos de luz, distorsión de calor, gradación de color por zona, transición en iris y filtro retro opcional.
- La música se añadirá más adelante.

## 🎨 CSS como protagonista

- **Animaciones con `@keyframes`** (más de 80):
  - Sprites animados fotograma a fotograma con `steps()`, usando variables CSS (`--n`, `--w`, `--dur`).
  - Cielo: estrellas que titilan, estrellas fugaces, aurora boreal, luna y nieve en tres capas; islas que flotan y puentes que se balancean.
  - Cinemáticas con **bandas negras**, zoom lento sobre las ilustraciones y presentación de jefes con una franja en diagonal.
  - Combate: tajos de colores según el bastón, anillos de impacto, números de daño, destello rojo, imágenes fantasma, ventisca giratoria, aviso rojo en el suelo, picos de hielo, cámara lenta azul, «LEVEL UP!» con columna de luz y temblor de pantalla.
  - Mapa con la ruta dibujándose (`stroke-dashoffset`), regalos dibujados solo con CSS, cristales, avisos de logros y créditos.
- **Transiciones**: barras de PV, EXP, ATB y jefe, menús, opciones de diálogo, casillas del inventario, nodos del mapa y fundido entre escenas.
- **Maquetación**: **CSS Grid** en el HUD, el inventario, la caja de diálogo y las pantallas; **Flexbox** en menús, opciones, pestañas y avisos.
- **2.5D y parallax**: JavaScript solo actualiza una variable `--cam`, y cada capa se desplaza a su velocidad con `calc()`.
- **Pixel art nítido** con `image-rendering: pixelated`. Todo el juego se escala a la ventana con `transform: scale(var(--escala))`.
- **JavaScript**: la lógica (teclado y mando, colisiones, vida, diálogos y escenas). Lo visual lo hace el CSS añadiendo y quitando clases.

---

## 📁 Estructura

```
frostbound/
├── index.html
├── css/
│   ├── base.css        # variables, escalado, pantallas, menús y logo
│   ├── cielo.css       # cielo animado y nieve
│   ├── escena.css      # capas con parallax, sprites y 2.5D
│   ├── efectos.css     # efectos de combate y keyframes
│   ├── interfaz.css    # HUD, barras, diálogos y avisos
│   └── pantallas.css   # cinemáticas, jefes, mapa, inventario, opciones y créditos
├── js/
│   ├── datos.js        # sprites, escenas, enemigos, objetos y logros
│   ├── dialogos.js     # guion completo con decisiones
│   ├── sonido.js       # efectos de sonido sintetizados (Web Audio)
│   ├── juego.js        # motor: combate, enemigos, jefes y escenas
│   └── interfaz.js     # menús, mapa, inventario, guardado y mando
├── docs/guion.md       # historia completa
└── assets/
    ├── originales/     # imágenes tal como salieron de la IA
    ├── sprites/        # sprites recortados y preparados
    ├── fondos/         # fondos e islas preparados
    └── cine/           # ilustraciones de la cinemática
```

---

## 🤖 Uso de IA

En este proyecto se ha usado inteligencia artificial como herramienta de apoyo:

- **Claude (Anthropic)**: ayuda para planificar el juego y sus mecánicas, redactar los prompts para generar los sprites, preparar los sprites (quitar el fondo verde, recortarlos y alinearlos), escribir y depurar parte del código HTML, CSS y JavaScript, redactar el guion y este README.
- **Gemini (Google)**: generación de las hojas de sprites en pixel art (personajes, enemigos, jefes, NPCs, retratos e iconos), de los fondos y de las ilustraciones de la cinemática, a partir de esos prompts.

**Trabajo propio:** la idea y el diseño del juego, las decisiones de estilo, historia y personajes, la selección y revisión de las imágenes generadas, las pruebas del juego, la gestión del repositorio y la comprensión del código para poder explicarlo y modificarlo.

Los personajes son **diseños originales**. El juego se inspira en el estilo de los JRPG clásicos, pero no usa personajes, nombres ni recursos de ninguna saga existente.
