/* =========================================================
   FROSTBOUND · datos.js
   Datos del juego: sprites, escenas, enemigos, objetos y logros.
   ========================================================= */

/* Hojas de sprites: tamaño de cada fotograma (w × h) y nº de fotogramas.
   Las tiras están en assets/sprites/<personaje>-<animación>.png */
const SPRITES = {
  noel:        { w: 130, h: 159, anims: { idle: 6, correr: 8, ataque: 6, salto: 7, magia: 5, herido: 4, dash: 4, derrota: 5 } },
  gloomling:   { w: 102, h: 75,  anims: { idle: 4, ataque: 4 } },
  grimsnow:    { w: 108, h: 119, anims: { idle: 4, ataque: 4 } },
  lobo:        { w: 150, h: 78,  anims: { idle: 4, ataque: 4 } },
  murcielago:  { w: 68,  h: 52,  anims: { idle: 4, ataque: 4 } },
  cascanueces: { w: 138, h: 212, anims: { idle: 4, ataque: 4, derrota: 4 } },
  frostking:   { w: 190, h: 271, anims: { idle: 4, provocar: 6, ataque: 4, invocar: 4, derrota: 5 } },
  mara:        { w: 76,  h: 100, anims: { idle: 4 } },
  bram:        { w: 84,  h: 118, anims: { idle: 4 } },
  pip:         { w: 70,  h: 80,  anims: { idle: 4 } },
  cofre:       { w: 78,  h: 79,  anims: { idle: 4 } }
};

/* Duración de cada animación (segundos) */
const DURACIONES = {
  idle: 0.9, correr: 0.6, ataque: 0.4, salto: 0.75, magia: 0.55,
  herido: 0.35, dash: 0.28, derrota: 1.4, provocar: 1.6, invocar: 1.1
};

/* Quién habla en los diálogos */
const PERSONAJES = {
  noel:        { nombre: 'Noel',              retrato: 'assets/sprites/retrato-noel.png' },
  mara:        { nombre: 'Mara',              retrato: 'assets/sprites/retrato-mara.png' },
  bram:        { nombre: 'Bram',              retrato: 'assets/sprites/retrato-bram.png' },
  pip:         { nombre: 'Pip',               retrato: 'assets/sprites/retrato-pip.png' },
  elias:       { nombre: 'Elías',             retrato: 'assets/sprites/retrato-elias.png' },
  cascanueces: { nombre: 'General Cascanueces', retrato: 'assets/sprites/retrato-cascanueces.png' },
  frostking:   { nombre: 'Frost King',        retrato: 'assets/sprites/retrato-frostking.png' }
};

/* Enemigos: vida, velocidad, daño, experiencia y cristales que sueltan */
const ENEMIGOS = {
  gloomling:   { pv: 30,  vel: 125, dano: 9,  exp: 10, cristales: 1, muerte: 'muere-humo',  sombra: 50 },
  grimsnow:    { pv: 46,  vel: 70,  dano: 11, exp: 15, cristales: 2, muerte: 'muere-nieve', sombra: 64 },
  lobo:        { pv: 40,  vel: 150, dano: 12, exp: 15, cristales: 2, muerte: 'muere-hielo', sombra: 90 },
  murcielago:  { pv: 22,  vel: 140, dano: 8,  exp: 12, cristales: 1, muerte: 'muere-hielo', sombra: 34 },
  cascanueces: { pv: 320, vel: 70,  dano: 18, exp: 120, cristales: 12, muerte: null,        sombra: 110 },
  frostking:   { pv: 560, vel: 55,  dano: 22, exp: 0,   cristales: 0, muerte: null,         sombra: 150 }
};

/* Progresión */
const EXP_NIVEL = [0, 40, 100, 180, 280, 400, 550, 750];          // EXP para cada nivel
const BASTON = [                                                   // mejoras del taller
  { nombre: 'Bastón de Caramelo',     mult: 1.0, coste: 0,  color: '#ffffff' },
  { nombre: 'Bastón de Caramelo +2',  mult: 1.3, coste: 6,  color: '#ffd45c' },
  { nombre: 'Bastón de Caramelo +3',  mult: 1.6, coste: 12, color: '#6fe6ff' },
  { nombre: 'Bastón Estrella Polar',  mult: 2.0, coste: 20, color: '#ff7ad9' }
];
const ESPIRITU_MAX = 5;
const ESPIRITU_FINAL = 3;          // ✨ necesarios para el final verdadero

/* Objetos (índice = posición en assets/sprites/iconos.png) */
const ICONO = { galleta: 0, llave: 1, cascabel: 2, fuego: 3, reloj: 4, pagina: 5, cristal: 6, cascanueces: 7, estrella: 8, espiritu: 9, corazon: 10, silla: 11 };

/* Logros */
const LOGROS = {
  perfecta:    { nombre: 'Como el viento',         desc: 'Haz una esquiva perfecta.' },
  combo10:     { nombre: '¡Imparable!',            desc: 'Encadena 10 golpes seguidos.' },
  nivel5:      { nombre: 'Guardián en ciernes',    desc: 'Alcanza el nivel 5.' },
  baston4:     { nombre: 'Obra maestra',           desc: 'Mejora el bastón al máximo.' },
  regalos:     { nombre: 'Papá Noel de reserva',   desc: 'Encuentra los 10 regalos perdidos.' },
  diario:      { nombre: 'La promesa',             desc: 'Lee las 3 páginas del diario de Elías.' },
  pip:         { nombre: 'Buen vecino',            desc: 'Devuélvele el trineo a Pip.' },
  cascanueces: { nombre: 'El regalo olvidado',     desc: 'Libera al General Cascanueces.' },
  sindano:     { nombre: 'Intocable',              desc: 'Derrota a un jefe sin recibir daño.' },
  verdadero:   { nombre: 'Una silla más en la mesa', desc: 'Consigue el final verdadero.' }
};

/* Zonas del mapa del mundo */
const ZONAS = {
  pueblo:  { nombre: 'Villa Acebo',          escena: 'pueblo',   entrada: 'arco',   x: 170, y: 330, img: 'assets/fondos/isla-1-panaderia.png' },
  bosque:  { nombre: 'Bosque Susurrante',    escena: 'bosque',   entrada: 'inicio', x: 390, y: 200, img: 'assets/fondos/isla-bosque-2.png' },
  minas:   { nombre: 'Minas de Cristal',     escena: 'mina1',    entrada: 'inicio', x: 600, y: 340, img: 'assets/fondos/mina-1.jpg' },
  palacio: { nombre: 'Palacio Cristalino',   escena: 'palacio1', entrada: 'inicio', x: 800, y: 170, img: 'assets/fondos/fondo-palacio.jpg' }
};
const ORDEN_ZONAS = ['pueblo', 'bosque', 'minas', 'palacio'];

/* ---------------------------------------------------------
   ESCENAS
   suelo: franja donde se puede caminar (y mínima y máxima)
   escala: tamaño de los personajes · ancho: ancho del mundo
   --------------------------------------------------------- */
const ISLAS_PUEBLO = [
  { src: 'assets/fondos/isla-1-panaderia.png', x: 0,    y: 0 },
  { src: 'assets/fondos/isla-2-taller.png',    x: 1200, y: 18 },
  { src: 'assets/fondos/isla-3-plaza.png',     x: 2400, y: 30 }
];
const PUENTES_PUEBLO = [{ x: 900, ancho: 360, y: 266 }, { x: 2100, ancho: 360, y: 266 }];

const ESCENAS = {
  pueblo: {
    nombre: 'Villa Acebo', clase: 'pueblo', zona: 'pueblo',
    ancho: 3360, suelo: [300, 326], escala: 0.72,
    islas: ISLAS_PUEBLO, puentes: PUENTES_PUEBLO,
    entradas: { inicio: [380, 314], casa: [525, 312], taller: [1540, 312], arco: [3150, 314] },
    regalos: [['p1', 290, 318], ['p2', 1065, 312], ['p3', 3040, 320]],
    luces: [
      [415, 190, 110], [572, 165, 60], [520, 230, 70],
      [1690, 248, 110], [1586, 258, 60], [1925, 250, 70], [1830, 285, 60],
      [2588, 205, 50], [2832, 165, 50], [2972, 165, 50], [3086, 205, 50], [2755, 230, 120]
    ]
  },
  casa: {
    nombre: 'La panadería de Mara', clase: 'interior', zona: 'pueblo',
    fondo: 'assets/fondos/fondo-casa.jpg', ancho: 960, suelo: [400, 500], escala: 1.25,
    entradas: { puerta: [150, 450] },
    luces: [[525, 300, 150], [560, 345, 60], [338, 205, 60], [770, 265, 40]]
  },
  taller: {
    nombre: 'El taller de Bram', clase: 'interior', zona: 'pueblo',
    fondo: 'assets/fondos/fondo-taller.jpg', ancho: 960, suelo: [400, 500], escala: 1.25,
    entradas: { puerta: [150, 450] },
    luces: [[805, 275, 140], [645, 170, 60], [470, 260, 70]]
  },
  bosque: {
    nombre: 'Bosque Susurrante', clase: 'pueblo bosque', zona: 'bosque',
    ancho: 2160, suelo: [298, 326], escala: 0.72,
    islas: [
      { src: 'assets/fondos/isla-bosque-1.png', x: 0,    y: 0 },
      { src: 'assets/fondos/isla-bosque-2.png', x: 1200, y: 0 }
    ],
    puentes: [{ x: 900, ancho: 360, y: 268 }],
    entradas: { inicio: [110, 314], mina: [1980, 314] },
    encuentros: [
      { id: 'b1', x: 560,  lista: ['gloomling', 'gloomling', 'lobo'] },
      { id: 'b2', x: 1560, lista: ['lobo', 'gloomling', 'lobo', 'gloomling'] }
    ],
    regalos: [['b1', 230, 318], ['b2', 1090, 312], ['b3', 1420, 322], ['b4', 2100, 318]],
    cristales: [[760, 320], [1850, 318]],
    luces: [[205, 260, 60, 1], [320, 180, 70, 1], [605, 180, 70, 1], [700, 255, 60, 1],
            [1435, 205, 60, 1], [1770, 225, 80], [1480, 255, 60, 1], [2030, 250, 90, 1]]
  },
  mina1: {
    nombre: 'Minas de Cristal', clase: 'interior cueva', zona: 'minas',
    fondo: 'assets/fondos/mina-1.jpg', ancho: 960, suelo: [390, 510], escala: 1.15,
    entradas: { inicio: [110, 455] },
    oleadas: [['murcielago', 'murcielago', 'grimsnow'], ['murcielago', 'grimsnow', 'murcielago', 'lobo']],
    siguiente: 'mina2',
    regalos: [['m1', 230, 500], ['m2', 690, 400]],
    cristales: [[470, 470], [560, 500], [820, 430]],
    luces: [[110, 200, 80, 1], [200, 100, 70], [420, 120, 60, 1], [770, 120, 70, 1], [880, 310, 90, 1], [630, 260, 60, 1]]
  },
  mina2: {
    nombre: 'El corazón de la mina', clase: 'interior cueva', zona: 'minas',
    fondo: 'assets/fondos/mina-2.jpg', ancho: 960, suelo: [395, 510], escala: 1.15,
    entradas: { inicio: [120, 455] },
    regalos: [['m3', 860, 410]],
    luces: [[120, 230, 90, 1], [770, 90, 90, 1], [880, 300, 80, 1], [300, 160, 70, 1], [560, 260, 70, 1]]
  },
  palacio1: {
    nombre: 'Palacio Cristalino · El patio', clase: 'palacio sala-1', zona: 'palacio',
    fondo: 'assets/fondos/fondo-palacio.jpg', ancho: 960, suelo: [385, 510], escala: 1.15,
    entradas: { inicio: [110, 450] },
    oleadas: [['gloomling', 'gloomling', 'lobo'], ['grimsnow', 'gloomling', 'murcielago']],
    siguiente: 'palacio2',
    luces: [[108, 270, 80, 1], [780, 270, 80, 1], [255, 350, 60], [930, 300, 70]]
  },
  palacio2: {
    nombre: 'Palacio Cristalino · La galería', clase: 'palacio sala-2', zona: 'palacio',
    fondo: 'assets/fondos/fondo-palacio.jpg', ancho: 960, suelo: [385, 510], escala: 1.15,
    entradas: { inicio: [110, 450] },
    oleadas: [['gloomling', 'grimsnow', 'lobo'], ['murcielago', 'grimsnow', 'murcielago', 'gloomling']],
    siguiente: 'palacio3',
    luces: [[108, 270, 80, 1], [780, 270, 80, 1], [255, 350, 60], [930, 300, 70]]
  },
  palacio3: {
    nombre: 'Palacio Cristalino · Antesala', clase: 'palacio sala-3', zona: 'palacio',
    fondo: 'assets/fondos/fondo-palacio.jpg', ancho: 960, suelo: [385, 510], escala: 1.15,
    entradas: { inicio: [110, 450] },
    oleadas: [['lobo', 'grimsnow', 'gloomling', 'lobo'], ['grimsnow', 'murcielago', 'grimsnow', 'gloomling', 'murcielago']],
    siguiente: 'trono',
    luces: [[108, 270, 80, 1], [780, 270, 80, 1], [255, 350, 60], [930, 300, 70]]
  },
  trono: {
    nombre: 'El salón del trono', clase: 'palacio trono', zona: 'palacio',
    fondo: 'assets/fondos/fondo-trono.jpg', ancho: 960, suelo: [400, 515], escala: 1.15,
    entradas: { inicio: [140, 460] },
    luces: [[480, 95, 160, 1], [125, 360, 50], [262, 380, 50], [700, 380, 50], [838, 360, 50], [480, 250, 120, 1]]
  },
  final: {
    nombre: 'Nochebuena en Villa Acebo', clase: 'pueblo', zona: 'pueblo',
    ancho: 3360, suelo: [300, 326], escala: 0.72,
    islas: ISLAS_PUEBLO, puentes: PUENTES_PUEBLO,
    entradas: { inicio: [2760, 322] },
    luces: [[2588, 205, 50], [2832, 165, 50], [2972, 165, 50], [3086, 205, 50], [2755, 230, 140]]
  },
  epilogo: {
    nombre: '', clase: 'palacio trono', zona: 'palacio',
    fondo: 'assets/fondos/fondo-trono.jpg', ancho: 960, suelo: [400, 515], escala: 1.15,
    entradas: { inicio: [200, 470] },
    luces: [[480, 95, 160, 1], [480, 250, 120, 1]]
  }
};
