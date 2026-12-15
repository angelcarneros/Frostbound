/* =========================================================
   FROSTBOUND · datos.js
   Datos del juego: sprites, escenas, enemigos y oleadas.
   ========================================================= */

/* Hojas de sprites: tamaño de cada fotograma (w × h) y nº de fotogramas.
   Las tiras están en assets/sprites/<personaje>-<animación>.png */
const SPRITES = {
  noel:      { w: 130, h: 159, anims: { idle: 6, correr: 8, ataque: 6, salto: 7, magia: 5, herido: 4, dash: 4, derrota: 5 } },
  gloomling: { w: 102, h: 75,  anims: { idle: 4, ataque: 4 } },
  grimsnow:  { w: 108, h: 119, anims: { idle: 4, ataque: 4 } },
  frostking: { w: 190, h: 271, anims: { idle: 4, provocar: 6, ataque: 4, invocar: 4, derrota: 5 } },
  mara:      { w: 76,  h: 100, anims: { idle: 4 } },
  bram:      { w: 84,  h: 118, anims: { idle: 4 } },
  pip:       { w: 70,  h: 80,  anims: { idle: 4 } },
  cofre:     { w: 78,  h: 79,  anims: { idle: 4 } }
};

/* Duración de cada animación (segundos) */
const DURACIONES = {
  idle: 0.9, correr: 0.6, ataque: 0.42, salto: 0.75, magia: 0.55,
  herido: 0.35, dash: 0.28, derrota: 1.4, provocar: 1.6, invocar: 1.1
};

/* Nombres y retratos de quien habla en los diálogos */
const PERSONAJES = {
  noel:      { nombre: 'Noel',       retrato: 'assets/sprites/retrato-noel.png' },
  mara:      { nombre: 'Mara',       retrato: 'assets/sprites/retrato-mara.png' },
  bram:      { nombre: 'Bram',       retrato: 'assets/sprites/retrato-bram.png' },
  pip:       { nombre: 'Pip',        retrato: 'assets/sprites/retrato-pip.png' },
  frostking: { nombre: 'Frost King', retrato: 'assets/sprites/retrato-frostking.png' }
};

/* Estadísticas de los enemigos */
const ENEMIGOS = {
  gloomling: { pv: 30,  vel: 125, dano: 9,  muerte: 'muere-humo',  sombra: 50 },
  grimsnow:  { pv: 46,  vel: 70,  dano: 11, muerte: 'muere-nieve', sombra: 64 },
  frostking: { pv: 520, vel: 55,  dano: 22, muerte: null,          sombra: 150 }
};

/* ---------------------------------------------------------
   ESCENAS
   suelo: franja donde se puede caminar (y mínima y máxima)
   escala: tamaño de los personajes en esa escena
   ancho: ancho total del mundo (para la cámara)
   --------------------------------------------------------- */
const ESCENAS = {
  pueblo: {
    nombre: 'Villa Acebo',
    clase: 'pueblo',
    ancho: 3360,
    suelo: [300, 326],
    escala: 0.72,
    islas: [
      { src: 'assets/fondos/isla-1-panaderia.png', x: 0,    y: 0 },
      { src: 'assets/fondos/isla-2-taller.png',    x: 1200, y: 18 },
      { src: 'assets/fondos/isla-3-plaza.png',     x: 2400, y: 30 }
    ],
    puentes: [ { x: 900, ancho: 360, y: 266 }, { x: 2100, ancho: 360, y: 266 } ],
    entradas: { inicio: [380, 314], casa: [525, 312], taller: [1540, 312], palacio: [3150, 314] },
    luces: [
      [415, 190, 110], [572, 165, 60], [520, 230, 70],
      [1690, 248, 110], [1586, 258, 60], [1925, 250, 70], [1830, 285, 60],
      [2588, 205, 50], [2832, 165, 50], [2972, 165, 50], [3086, 205, 50], [2755, 230, 120]
    ]
  },
  casa: {
    nombre: 'La panadería de Mara',
    clase: 'interior',
    fondo: 'assets/fondos/fondo-casa.jpg',
    ancho: 960,
    suelo: [400, 500],
    escala: 1.25,
    entradas: { puerta: [140, 450] },
    luces: [[525, 300, 150], [560, 345, 60], [338, 205, 60], [770, 265, 40]]
  },
  taller: {
    nombre: 'El taller de Bram',
    clase: 'interior',
    fondo: 'assets/fondos/fondo-taller.jpg',
    ancho: 960,
    suelo: [400, 500],
    escala: 1.25,
    entradas: { puerta: [140, 450] },
    luces: [[805, 275, 140], [645, 170, 60], [470, 260, 70]]
  },
  palacio1: {
    nombre: 'Palacio Cristalino · El patio',
    clase: 'palacio sala-1',
    fondo: 'assets/fondos/fondo-palacio.jpg',
    ancho: 960, suelo: [385, 510], escala: 1.15,
    entradas: { inicio: [110, 450] },
    oleadas: [ ['gloomling', 'gloomling', 'gloomling'] ],
    siguiente: 'palacio2',
    luces: [[108, 270, 80, 1], [780, 270, 80, 1], [255, 350, 60], [930, 300, 70]]
  },
  palacio2: {
    nombre: 'Palacio Cristalino · La galería',
    clase: 'palacio sala-2',
    fondo: 'assets/fondos/fondo-palacio.jpg',
    ancho: 960, suelo: [385, 510], escala: 1.15,
    entradas: { inicio: [110, 450] },
    oleadas: [ ['gloomling', 'grimsnow', 'gloomling'], ['grimsnow', 'gloomling', 'grimsnow'] ],
    siguiente: 'palacio3',
    luces: [[108, 270, 80, 1], [780, 270, 80, 1], [255, 350, 60], [930, 300, 70]]
  },
  palacio3: {
    nombre: 'Palacio Cristalino · Antesala',
    clase: 'palacio sala-3',
    fondo: 'assets/fondos/fondo-palacio.jpg',
    ancho: 960, suelo: [385, 510], escala: 1.15,
    entradas: { inicio: [110, 450] },
    oleadas: [ ['gloomling', 'grimsnow', 'gloomling', 'gloomling'], ['grimsnow', 'gloomling', 'grimsnow', 'gloomling'] ],
    siguiente: 'trono',
    luces: [[108, 270, 80, 1], [780, 270, 80, 1], [255, 350, 60], [930, 300, 70]]
  },
  trono: {
    nombre: 'El salón del trono',
    clase: 'palacio trono',
    fondo: 'assets/fondos/fondo-trono.jpg',
    ancho: 960, suelo: [400, 515], escala: 1.15,
    entradas: { inicio: [140, 460] },
    luces: [[480, 95, 160, 1], [125, 360, 50], [262, 380, 50], [700, 380, 50], [838, 360, 50], [480, 250, 120, 1]]
  },
  final: {
    nombre: 'Nochebuena en Villa Acebo',
    clase: 'pueblo',
    ancho: 3360,
    suelo: [300, 326],
    escala: 0.72,
    islas: [
      { src: 'assets/fondos/isla-1-panaderia.png', x: 0,    y: 0 },
      { src: 'assets/fondos/isla-2-taller.png',    x: 1200, y: 18 },
      { src: 'assets/fondos/isla-3-plaza.png',     x: 2400, y: 30 }
    ],
    puentes: [ { x: 900, ancho: 360, y: 266 }, { x: 2100, ancho: 360, y: 266 } ],
    entradas: { inicio: [2700, 318] },
    luces: [
      [2588, 205, 50], [2832, 165, 50], [2972, 165, 50], [3086, 205, 50], [2755, 230, 140]
    ]
  }
};
