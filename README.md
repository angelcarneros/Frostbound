# ❄️ Frostbound

**Frostbound** es un action-RPG navideño en 2.5D que se juega en el navegador, hecho con HTML, CSS y un poco de JavaScript. Tiene pixel art e inspiración en los JRPG clásicos.

Sobre un mar de nubes flotan las **Islas de Escarcha**. Esta Nochebuena, el **Frost King** ha robado la **Estrella de Nochebuena** que las mantiene en el cielo, y las islas empiezan a hundirse. Eres **Noel**, aprendiz del Bastón de Caramelo: habla con la gente de Villa Acebo, prepárate, cruza el Palacio Cristalino y recupera la estrella. Tus decisiones cambian el final.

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

| Tecla | Acción |
|---|---|
| `A` / `D` | Moverse a izquierda y derecha |
| `W` / `S` | Moverse hacia el fondo y hacia delante (profundidad 2.5D) |
| `Espacio` / `K` | Saltar (sirve para esquivar las bolas de nieve y las esquirlas) |
| `J` | Atacar con el bastón |
| `L` / `Shift` | Esquivar (eres invulnerable un instante) |
| `1` | Magia **Estrella fugaz** (gasta 1 carga ATB) |
| `2` | Comer una galleta de jengibre (+40 PV) |
| `E` / `Enter` | Hablar, abrir cofres, entrar en casas y avanzar los diálogos |
| `P` / `Esc` | Pausa |

**Desarrollo de la partida**
1. **Villa Acebo**: un pueblo sobre islas flotantes unidas por puentes. Entra en la panadería de **Mara** y en el taller de **Bram**, habla con **Pip** y abre el cofre de la plaza.
2. **Palacio Cristalino**: tres salas de combate con oleadas de enemigos. Al despejar cada sala se abre la puerta.
3. **El salón del trono**: el combate contra el **Frost King**, que tiene dos fases.

**Reglas**
- La **barra ATB** se llena con el tiempo y al golpear. Cada segmento lleno es una carga de magia.
- En los diálogos puedes **elegir respuestas**. Algunas suman puntos de **Espíritu Navideño ✨** y otras te dan objetos o mejoras.
- Si tus PV llegan a 0, pierdes y puedes reintentar la sala.
- **Dos finales**: con 3 o más ✨ puedes desbloquear el **final verdadero**.

**Enemigos**
- **Gloomling**: sombra rápida que se lanza a por ti con sus garras.
- **Grimsnow**: muñeco de nieve malvado que ataca a distancia con bolas de nieve (¡salta para esquivarlas!).
- **Frost King**: el jefe final. Golpea el suelo (sal de la zona roja), lanza esquirlas de hielo y, en su segunda fase, invoca sombras.

---

## 🎨 CSS como protagonista

- **Animaciones con `@keyframes`** (más de 40):
  - Sprites animados fotograma a fotograma con `steps()`, usando variables CSS (`--n`, `--w`, `--dur`).
  - Cielo nocturno: estrellas que titilan, estrellas fugaces, aurora boreal, luna y nieve en tres capas.
  - Islas flotantes y puentes que se balancean, nubes que avanzan y velas que parpadean.
  - Efectos de combate: tajos, chispazos, números de daño, destello rojo al recibir daño, parpadeo de invulnerabilidad, imágenes fantasma al esquivar, curación, muertes (el Gloomling se disuelve y Grimsnow se derrite), aviso en el suelo y picos de hielo del jefe, temblor de pantalla.
  - Interfaz: logo con brillo, cartel de zona, burbujas de chat, flecha del diálogo, retratos que entran, rayos del cofre.
- **Transiciones**: barras de PV, ATB y jefe (con «vida fantasma» que baja más despacio), menús, opciones de diálogo, indicadores y fundido a negro entre escenas.
- **Maquetación**: **CSS Grid** en el HUD, la caja de diálogo, las pantallas y los controles; **Flexbox** en los menús, las opciones de respuesta, el inventario y el centrado del escenario.
- **2.5D y parallax**: JavaScript solo actualiza una variable `--cam` y cada capa se desplaza a su velocidad con `calc(var(--cam) * -0.22px)`. La profundidad se consigue con escala, sombras, `z-index` y la altura del salto.
- **Pixel art nítido** con `image-rendering: pixelated`, y todo el escenario se escala a la ventana con `transform: scale(var(--escala))`.
- **JavaScript**: solo la lógica (teclado, posiciones, colisiones, vida, diálogos y cambio de escena). Lo visual lo hace el CSS añadiendo y quitando clases.

---

## 📁 Estructura

```
frostbound/
├── index.html
├── css/
│   ├── base.css        # variables, escalado, pantallas, menús y logo
│   ├── cielo.css       # cielo animado y nieve
│   ├── escena.css      # capas con parallax, sprites y 2.5D
│   ├── efectos.css     # efectos de combate y todos los @keyframes
│   └── interfaz.css    # HUD, barras, diálogos y avisos
├── js/
│   ├── datos.js        # sprites, escenas, enemigos y oleadas
│   ├── dialogos.js     # guion con diálogos y decisiones
│   └── juego.js        # motor del juego
├── docs/
│   └── guion.md        # historia completa y finales
└── assets/
    ├── originales/     # hojas de sprites tal como salieron de la IA
    ├── sprites/        # sprites recortados y preparados para el juego
    └── fondos/         # fondos e islas preparados para el juego
```

---

## 🤖 Uso de IA

En este proyecto se ha usado inteligencia artificial como herramienta de apoyo:

- **Claude (Anthropic)**: ayuda para planificar el juego y sus mecánicas, redactar los prompts para generar los sprites, preparar los sprites (quitar el fondo verde, recortarlos y alinearlos), escribir y depurar parte del código HTML, CSS y JavaScript, redactar el guion y este README.
- **Gemini (Google)**: generación de las hojas de sprites en pixel art (Noel, enemigos, jefe, NPCs y retratos) y de los fondos, a partir de esos prompts.

**Trabajo propio:** la idea y el diseño del juego, las decisiones de estilo, historia y personajes, la selección y revisión de las imágenes generadas, las pruebas del juego, la gestión del repositorio y la comprensión del código para poder explicarlo y modificarlo.

Los personajes son **diseños originales**. El juego se inspira en el estilo de los JRPG clásicos, pero no usa personajes, nombres ni recursos de ninguna saga existente.
