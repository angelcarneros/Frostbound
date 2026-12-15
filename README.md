# ❄️ Frostbound

**Frostbound** es un action-RPG navideño en 2.5D que se juega en el navegador, hecho con HTML, CSS y un poco de JavaScript. Tiene pixel art e inspiración en los JRPG clásicos.

El Frost King ha robado la Estrella de Nochebuena y ha llenado su palacio helado de criaturas de sombra. Eres **Noel**, guardián del Bastón de Caramelo: atraviesa las salas del palacio, derrota a sus secuaces y recupera la estrella antes de que acabe la Navidad.

> Práctica de interciclo · Juego navideño con CSS como protagonista.

---

## 🚀 Cómo ejecutarlo

No hace falta instalar nada.

1. Clona o descarga el repositorio:
   ```bash
   git clone https://github.com/angelcarneros/frostbound.git
   ```
2. Abre `index.html` con cualquier navegador moderno (Chrome, Edge o Firefox).

También puedes abrirlo con la extensión **Live Server** de VS Code: clic derecho en `index.html` → *Open with Live Server*.

---

## 🎮 Cómo se juega

| Tecla | Acción |
|---|---|
| `A` / `D` | Moverse a izquierda y derecha |
| `W` / `S` | Moverse hacia el fondo y hacia delante (profundidad 2.5D) |
| `K` / `Espacio` | Saltar |
| `J` | Atacar con el bastón |
| `L` | Esquivar (eres invulnerable un instante) |
| `1` | Magia: lanza un proyectil de luz (gasta 1 carga ATB) |
| `P` / `Esc` | Pausa |

**Reglas**
- Derrota a todos los enemigos de una sala para abrir la puerta y pasar a la siguiente.
- La **barra ATB** se llena con el tiempo y al golpear. Cada segmento lleno es una carga de magia.
- Tras cada sala eliges una **bendición** que te hace más fuerte.
- Si tus PV llegan a 0, pierdes. Si derrotas al **Frost King** en la última sala, ¡salvas la Navidad!

**Enemigos**
- **Gloomling**: sombra rápida que se lanza a por ti con sus garras.
- **Grimsnow**: muñeco de nieve malvado que ataca a distancia con bolas de nieve.
- **Frost King**: el jefe final.

---

## 🎨 CSS como protagonista

- **Animaciones con `@keyframes`**: sprites animados fotograma a fotograma con `steps()`, nieve cayendo, aurora boreal, números de daño, golpes, magia, aparición de enemigos, logo del título…
- **Transiciones**: barras de vida y ATB, botones y menús, cartas de bendición.
- **Maquetación**: la interfaz usa **CSS Grid** (HUD y pantallas) y **Flexbox** (menús, controles y cartas).
- **2.5D**: perspectiva y profundidad con `transform`, y pixel art nítido con `image-rendering: pixelated`.
- **JavaScript**: solo la lógica mínima (entrada de teclado, colisiones, vida, puntos y cambio de sala).

---

## 📁 Estructura

```
frostbound/
├── index.html
├── css/          # estilos y animaciones
├── js/           # lógica del juego
└── assets/
    ├── originales/   # hojas de sprites tal como salieron de la IA
    └── sprites/      # sprites recortados y preparados para el juego
```

---

## 🤖 Uso de IA

En este proyecto se ha usado inteligencia artificial como herramienta de apoyo:

- **Claude (Anthropic)**: ayuda para planificar el juego y sus mecánicas, redactar los prompts para generar los sprites, preparar los sprites (quitar el fondo verde, recortarlos y alinearlos), escribir y depurar parte del código HTML, CSS y JavaScript, y redactar este README.
- **[Nombre de la IA de imágenes]**: generación de las hojas de sprites en pixel art (Noel, enemigos y jefe) y de los fondos, a partir de esos prompts.

**Trabajo propio:** la idea y el diseño del juego, las decisiones de estilo y de los personajes, la selección y revisión de las imágenes generadas, las pruebas del juego, la gestión del repositorio y la comprensión del código para poder explicarlo y modificarlo.

Los personajes son **diseños originales**. El juego se inspira en el estilo de los JRPG clásicos, pero no usa personajes, nombres ni recursos de ninguna saga existente.
