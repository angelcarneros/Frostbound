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
  cofre:       { w: 78,  h: 79,  anims: { idle: 4 } },
  ember:       { w: 60,  h: 126, anims: { idle: 4, hablar: 4 } },
  lia:         { w: 54,  h: 76,  anims: { idle: 8 } },
  copo:        { w: 50,  h: 42,  anims: { idle: 3, feliz: 3 } },
  trineo:      { w: 108, h: 57,  anims: { idle: 2, correr: 4 } },
  regalo:      { w: 70,  h: 73,  anims: { abrir: 6 } },
  maniqui:     { w: 82,  h: 122, anims: { idle: 1 } }
};

/* Duración de cada animación (segundos) */
const DURACIONES = {
  idle: 0.9, correr: 0.6, ataque: 0.4, salto: 0.75, magia: 0.55,
  herido: 0.35, dash: 0.28, derrota: 1.4, provocar: 1.6, invocar: 1.1,
  hablar: 0.9, feliz: 0.6, abrir: 0.7
};

/* Quién habla en los diálogos */
const PERSONAJES = {
  noel:        { nombre: 'Noel',              retrato: 'assets/sprites/retrato-noel.png' },
  mara:        { nombre: 'Mara',              retrato: 'assets/sprites/retrato-mara.png' },
  bram:        { nombre: 'Bram',              retrato: 'assets/sprites/retrato-bram.png' },
  pip:         { nombre: 'Pip',               retrato: 'assets/sprites/retrato-pip.png' },
  elias:       { nombre: 'Elías',             retrato: 'assets/sprites/retrato-elias.png' },
  cascanueces: { nombre: 'General Cascanueces', retrato: 'assets/sprites/retrato-cascanueces.png' },
  frostking:   { nombre: 'Frost King',        retrato: 'assets/sprites/retrato-frostking.png' },
  ember:       { nombre: 'Ember',             retrato: 'assets/sprites/retrato-ember.png' },
  lia:         { nombre: 'Lía',               retrato: 'assets/sprites/retrato-lia.png' }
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
/* Segunda tira (assets/sprites/objetos.png): 6 regalos y las 3 piezas del trineo.
   En el código se escriben como 'o:<índice>' para distinguirlas de los iconos normales. */
const OBJ = { regalo: 0, patines: 6, timon: 7, cuerda: 8 };
const REGALOS_META = 10;            // regalos necesarios (hay 12 repartidos por el mundo)

/* Logros */
const LOGROS = {
  perfecta:    { nombre: 'Como el viento',         desc: 'Haz una esquiva perfecta.' },
  combo10:     { nombre: '¡Imparable!',            desc: 'Encadena 10 golpes seguidos.' },
  nivel5:      { nombre: 'Guardián en ciernes',    desc: 'Alcanza el nivel 5.' },
  baston4:     { nombre: 'Obra maestra',           desc: 'Mejora el bastón al máximo.' },
  regalos:     { nombre: 'Papá Noel de reserva',   desc: 'Encuentra los 12 regalos perdidos.' },
  tutorial:    { nombre: 'Primeros pasos',         desc: 'Completa el entrenamiento con el bastón.' },
  faroles:     { nombre: 'Que se haga la luz',     desc: 'Devuelve la llama a los faroles del callejón.' },
  copo:        { nombre: 'Siete vidas',            desc: 'Devuélvele a Lía su gato Copo.' },
  patinador:   { nombre: 'Rey de la pista',        desc: 'Supera el desafío del lago helado.' },
  trineo:      { nombre: '¡Arriba, trineo!',       desc: 'Haz volar el trineo de Elías.' },
  diario:      { nombre: 'La promesa',             desc: 'Lee las 3 páginas del diario de Elías.' },
  pip:         { nombre: 'Buen vecino',            desc: 'Devuélvele el trineo a Pip.' },
  cascanueces: { nombre: 'El regalo olvidado',     desc: 'Libera al General Cascanueces.' },
  sindano:     { nombre: 'Intocable',              desc: 'Derrota a un jefe sin recibir daño.' },
  verdadero:   { nombre: 'Una silla más en la mesa', desc: 'Consigue el final verdadero.' }
};

/* Zonas del mapa del mundo */
const ZONAS = {
  pueblo:  { nombre: 'Villa Jengibre',         escena: 'pueblo',   entrada: 'arco',   x: 170, y: 330, img: 'assets/fondos/isla-1-panaderia.png' },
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
    nombre: 'Villa Jengibre', clase: 'pueblo', zona: 'pueblo',
    ancho: 3360, suelo: [244, 330], escala: 0.72,
    islas: ISLAS_PUEBLO, puentes: PUENTES_PUEBLO,
    /* Zonas pisables [x0, x1, y0, y1]: el camino, la parte de atrás de la plaza y los puentes al fondo y a la cámara */
    pisable: [[40, 3320, 300, 326], [2610, 3090, 244, 300], [2807, 2863, 244, 300], [1872, 1928, 326, 374]],
    obstaculos: [[2700, 2805, 236, 282], [2866, 2944, 284, 305], [2600, 2672, 236, 264], [3000, 3072, 236, 264]],
    /* Trozos de las islas que tapan a Noel cuando pasa por detrás (el pozo) */
    oclusores: [{ isla: 2, x: 452, y: 150, w: 104, h: 134, base: 305 }],
    ramas: [
      { x: 2835, dir: 'arriba', destino: 'callejon',      nombre: 'Callejón de los Faroles', isla: 'assets/fondos/fondo-callejon.jpg' },
      { x: 1900, dir: 'abajo',  destino: 'lago',          nombre: 'Lago helado' }
    ],
    futuro: [[52, 300, 'Calle del Mercado']],
    entradas: { inicio: [380, 314], casa: [525, 312], taller: [1540, 312], arco: [3150, 314],
                callejon: [2835, 262], lago: [1900, 352] },
    regalos: [['p1', 110, 316], ['p2', 2660, 282], ['p3', 1420, 290]],
    luces: [
      [415, 190, 110], [572, 165, 60], [520, 230, 70],
      [1690, 248, 110], [1586, 258, 60], [1925, 250, 70], [1830, 285, 60],
      [2588, 205, 50], [2832, 165, 50], [2972, 165, 50], [3086, 205, 50], [2755, 230, 120]
    ]
  },
  entrenamiento: {
    nombre: 'Campo de entrenamiento', clase: 'exterior entrenamiento', zona: 'pueblo',
    fondo: 'assets/fondos/fondo-entrenamiento.jpg', ancho: 960, suelo: [385, 504], escala: 1.1,
    entradas: { abajo: [480, 488] },
    salidas: [{ rect: [380, 580, 496, 504], dir: 'abajo', destino: 'callejon', entrada: 'fondo', texto: 'Callejón de los Faroles' }],
    futuro: [[868, 388, 'Camino de la muralla']],
    regalos: [['e1', 50, 400]],
    cofres: [{ id: 'cofre-entrena', x: 175, y: 392, cosas: { cristales: 3 } }],
    luces: [[282, 250, 70], [408, 205, 60], [616, 205, 60], [688, 250, 70], [118, 225, 60]]
  },
  callejon: {
    nombre: 'Callejón de los Faroles', clase: 'exterior callejon', zona: 'pueblo',
    fondo: 'assets/fondos/fondo-callejon.jpg', ancho: 960, suelo: [410, 506], escala: 1.1,
    entradas: { abajo: [480, 492], fondo: [480, 430] },
    salidas: [{ rect: [380, 580, 498, 506], dir: 'abajo', destino: 'pueblo', entrada: 'callejon', texto: 'Villa Jengibre' },
              { rect: [430, 530, 410, 420], dir: 'arriba', destino: 'entrenamiento', entrada: 'abajo', texto: 'Campo de entrenamiento' }],
    futuro: [[820, 420, 'Barrio del Reloj']],
    oleadas: [['gloomling', 'gloomling'], ['gloomling', 'gloomling', 'gloomling']],
    regalos: [['c1', 228, 416], ['c2', 900, 428]],
    cofres: [{ id: 'cofre-callejon', x: 62, y: 418, cosas: { galletas: 3 } }],
    luces: [[297, 245, 100], [412, 285, 60], [565, 285, 60], [658, 245, 100], [872, 272, 60], [75, 275, 60],
            [40, 330, 60], [910, 330, 60], [210, 330, 50], [790, 325, 50]]
  },
  lago: {
    nombre: 'Lago helado', clase: 'exterior lago reflejos', zona: 'pueblo',
    fondo: 'assets/fondos/fondo-lago.jpg', ancho: 960, suelo: [334, 506], escala: 1.0,
    pisable: [[30, 700, 412, 506], [690, 880, 468, 506], [380, 690, 334, 414]],
    hielo: [[380, 690, 334, 414]],
    entradas: { escalera: [800, 486] },
    salidas: [{ rect: [850, 880, 468, 506], dir: 'der', destino: 'pueblo', entrada: 'lago', texto: 'Villa Jengibre' }],
    futuro: [[500, 336, 'Muelle de dirigibles']],
    regalos: [['l1', 415, 344]],
    luces: [[680, 380, 50], [815, 430, 50], [455, 240, 40], [527, 240, 40], [52, 172, 50], [185, 178, 50]]
  },
  casa: {
    nombre: 'La panadería de Mara', clase: 'interior casa', zona: 'pueblo',
    fondo: 'assets/fondos/fondo-casa.jpg', ancho: 960, suelo: [400, 500], escala: 1.25,
    entradas: { puerta: [150, 450] },
    luces: [[525, 300, 150], [560, 345, 60], [338, 205, 60], [770, 265, 40]]
  },
  taller: {
    nombre: 'El taller de Bram', clase: 'interior taller', zona: 'pueblo',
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
    regalos: [['b1', 230, 318], ['b3', 1420, 322], ['b4', 2100, 318]],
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
    luces: [[120, 230, 90, 1], [770, 90, 90, 1], [880, 300, 80, 1], [300, 160, 70, 1], [560, 260, 70, 1]]
  },
  palacio1: {
    nombre: 'Palacio Cristalino · El patio', clase: 'palacio sala-1 reflejos', zona: 'palacio',
    fondo: 'assets/fondos/fondo-palacio.jpg', ancho: 960, suelo: [385, 510], escala: 1.15,
    entradas: { inicio: [110, 450] },
    oleadas: [['gloomling', 'gloomling', 'lobo'], ['grimsnow', 'gloomling', 'murcielago']],
    siguiente: 'palacio2',
    luces: [[108, 270, 80, 1], [780, 270, 80, 1], [255, 350, 60], [930, 300, 70]]
  },
  palacio2: {
    nombre: 'Palacio Cristalino · La galería', clase: 'palacio sala-2 reflejos', zona: 'palacio',
    fondo: 'assets/fondos/fondo-palacio.jpg', ancho: 960, suelo: [385, 510], escala: 1.15,
    entradas: { inicio: [110, 450] },
    oleadas: [['gloomling', 'grimsnow', 'lobo'], ['murcielago', 'grimsnow', 'murcielago', 'gloomling']],
    siguiente: 'palacio3',
    luces: [[108, 270, 80, 1], [780, 270, 80, 1], [255, 350, 60], [930, 300, 70]]
  },
  palacio3: {
    nombre: 'Palacio Cristalino · Antesala', clase: 'palacio sala-3 reflejos', zona: 'palacio',
    fondo: 'assets/fondos/fondo-palacio.jpg', ancho: 960, suelo: [385, 510], escala: 1.15,
    entradas: { inicio: [110, 450] },
    oleadas: [['lobo', 'grimsnow', 'gloomling', 'lobo'], ['grimsnow', 'murcielago', 'grimsnow', 'gloomling', 'murcielago']],
    siguiente: 'trono',
    luces: [[108, 270, 80, 1], [780, 270, 80, 1], [255, 350, 60], [930, 300, 70]]
  },
  trono: {
    nombre: 'El salón del trono', clase: 'palacio trono reflejos', zona: 'palacio',
    fondo: 'assets/fondos/fondo-trono.jpg', ancho: 960, suelo: [400, 515], escala: 1.15,
    entradas: { inicio: [140, 460] },
    luces: [[480, 95, 160, 1], [125, 360, 50], [262, 380, 50], [700, 380, 50], [838, 360, 50], [480, 250, 120, 1]]
  },
  final: {
    nombre: 'Nochebuena en Villa Jengibre', clase: 'pueblo', zona: 'pueblo',
    ancho: 3360, suelo: [300, 326], escala: 0.72,
    islas: ISLAS_PUEBLO, puentes: PUENTES_PUEBLO,
    entradas: { inicio: [2760, 322] },
    luces: [[2588, 205, 50], [2832, 165, 50], [2972, 165, 50], [3086, 205, 50], [2755, 230, 140]]
  },
  epilogo: {
    nombre: '', clase: 'palacio trono reflejos', zona: 'palacio',
    fondo: 'assets/fondos/fondo-trono.jpg', ancho: 960, suelo: [400, 515], escala: 1.15,
    entradas: { inicio: [200, 470] },
    luces: [[480, 95, 160, 1], [480, 250, 120, 1]]
  }
};

/* ---------------------------------------------------------
   MISIONES: principal y secundarias.
   hecho() y activa() se evalúan con el estado de la partida.
   --------------------------------------------------------- */
const MISIONES = {
  principal: [
    { id: 'm1', titulo: 'Habla con la abuela Mara', desc: 'Su panadería es la primera casa del pueblo.', hecho: (f) => f.maraHablado },
    { id: 'm2', titulo: 'Aprende a usar el bastón', desc: 'Ve al Campo de entrenamiento: se llega por el Callejón de los Faroles, al fondo del puente de detrás del pozo.', hecho: (f) => f.tutorial },
    { id: 'm3', titulo: 'Sigue la ventisca por el bosque', desc: 'Viaja desde el arco de piedra de la plaza, cruza el Bosque Susurrante y encuentra las minas.', hecho: (f) => f.vistaMina },
    { id: 'm4', titulo: 'Libera al General Cascanueces', desc: 'Algo enorme bloquea el corazón de las Minas de Cristal.', hecho: (f) => f.generalLiberado },
    { id: 'm5', titulo: 'Prepara el trineo volador', desc: 'El palacio está en la isla más alta: solo se llega volando. Completa las misiones secundarias y habla con Pip.', hecho: (f) => f.trineoListo },
    { id: 'm6', titulo: 'Derrota al Frost King', desc: 'Recupera la Estrella de Nochebuena antes del amanecer.', hecho: () => !!estado.final }
  ],
  secundarias: [
    { id: 's1', quien: 'pip', titulo: 'El trineo de Pip', desc: 'La ventisca se llevó el trineo de Pip al Bosque Susurrante. Encuéntralo y devuélveselo.',
      activa: (f) => f.pipHablado, hecho: (f) => f.trineoDevuelto,
      pista: 'Pip: era el trineo de tu abuelo Elías. Con él subía cada Nochebuena al palacio.' },
    { id: 's2', quien: 'lia', titulo: '¿Dónde está Copo?', desc: 'Lía, en el Lago helado, ha perdido a su gato blanco. Lo vieron cerca del Callejón de los Faroles.',
      activa: (f) => f.liaHablado || f.copo, hecho: (f) => f.copoDevuelto,
      pista: 'Lía: los lobos de escarcha se ponen rojos justo antes de embestir. ¡Salta o esquiva en ese momento!' },
    { id: 's3', quien: 'ember', titulo: 'La llama perdida', desc: 'Los Gloomlings le han robado a Ember la llama de los faroles. Vence a los que rondan el callejón.',
      activa: (f) => f.emberHablado, hecho: (f) => f.llamaDevuelta,
      pista: 'Ember: los Gloomlings nacen de los deseos olvidados en los rincones oscuros. La luz les duele: tu Estrella fugaz les hace el doble de daño.' },
    { id: 's4', quien: 'mara', titulo: 'Regalos perdidos', desc: `Reúne ${REGALOS_META} de los 12 regalos que esparció la ventisca y llévaselos a Mara. Sin ilusión, el trineo no vuela.`,
      activa: (f) => f.maraHablado, hecho: (f) => f.premioRegalos, progreso: () => `${estado.regalos.length}/${REGALOS_META}`,
      pista: 'Mara: el General Cascanueces carga en línea recta y se aturde al chocar contra la pared. ¡Ese es el momento de atacar!' },
    { id: 's5', quien: 'pip', titulo: 'El timón del lago', desc: 'El timón del trineo se quedó en el hielo del Lago helado. Cuidado: el hielo resbala.',
      activa: (f) => f.trineoDevuelto, hecho: (f) => f.timon,
      pista: 'Pip: el Frost King avisa con una sombra en el suelo antes de golpear. ¡No te quedes encima!' }
  ]
};

/* Pasos del tutorial del Campo de entrenamiento */
const TUTORIAL = [
  { id: 'golpe',    texto: 'Golpea un maniquí',               teclas: ['J'] },
  { id: 'combo',    texto: 'Haz el combo completo de 3 golpes', teclas: ['J', 'J', 'J'] },
  { id: 'aereo',    texto: 'Salta y golpea en el aire',         teclas: ['Espacio', 'J'] },
  { id: 'estrella', texto: 'Lanza una Estrella fugaz (gasta 1 ATB)', teclas: ['1'] },
  { id: 'esquiva',  texto: 'Esquiva rodando',                   teclas: ['L'] },
  { id: 'misiones', texto: 'Mira tus misiones',                 teclas: ['M'] }
];

/* Consejos que se ven al viajar entre zonas */
const CONSEJOS = [
  'Esquiva justo antes de recibir un golpe para activar la esquiva perfecta.',
  'La barra ATB se llena sola y al golpear. Úsala para las magias.',
  'Pulsa M para ver tus misiones en cualquier momento.',
  'Los lobos se ponen rojos antes de embestir. ¡Salta!',
  'Los Gloomlings odian la luz: la Estrella fugaz les hace mucho daño.',
  'Bram mejora tu bastón con Cristales de aurora.',
  'Hay regalos escondidos detrás de las cosas. Explora hacia el fondo.',
  'En el hielo resbalas: suelta la tecla con tiempo para frenar.'
];
