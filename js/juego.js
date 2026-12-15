/* =========================================================
   FROSTBOUND · juego.js
   Lógica del juego: entrada, entidades, combate, escenas,
   diálogos y bucle principal. Lo visual lo hace el CSS:
   aquí solo se calculan posiciones y se ponen/quitan clases.
   ========================================================= */
'use strict';

const $ = (id) => document.getElementById(id);
const E = {
  escenario: $('escenario'), mundo: $('mundo'),
  capaFondo: $('capa-fondo'), capaIluminada: $('capa-iluminada'),
  decorado: $('decorado'), entidades: $('entidades'), efectos: $('efectos'), luces: $('luces'),
  hud: $('hud'), ayuda: $('ayuda-teclas'),
  pvRelleno: $('pv-relleno'), pvResto: $('pv-resto'), pvTexto: $('pv-texto'),
  atbSegs: [...document.querySelectorAll('.atb__seg')],
  espiritu: [...document.querySelectorAll('#espiritu i')],
  galletas: $('num-galletas'), llave: $('obj-llave'), cascabel: $('obj-cascabel'),
  hudJefe: $('hud-jefe'), jefeRelleno: $('jefe-relleno'), jefeResto: $('jefe-resto'),
  retratoHud: document.querySelector('.hud__retrato'),
  dialogo: $('dialogo'), dRetrato: $('dialogo-retrato'), dNombre: $('dialogo-nombre'),
  dTexto: $('dialogo-texto'), dOpciones: $('dialogo-opciones'),
  aviso: $('aviso-objeto'), avisoIcono: $('aviso-icono'), avisoTexto: $('aviso-texto'),
  cartel: $('cartel-zona'), cartelTexto: $('cartel-texto'),
  fundido: $('fundido')
};

/* ---------------------------------------------------------
   ESTADO DE LA PARTIDA
   --------------------------------------------------------- */
let estado;
function estadoInicial() {
  return {
    modo: 'titulo',          // titulo | juego | pausa | derrota | final
    ocupado: false,          // true mientras hay un diálogo o una escena
    transicion: false,
    pv: 100, pvMax: 100, atb: 1,
    galletas: 0, espiritu: 0, mejora: null,
    flags: {},
    bajas: 0, tiempo: 0,
    congelar: 0,             // "hit-stop": pausa mínima al golpear
    entrada: 'inicio'
  };
}
estado = estadoInicial();

let escena = null;           // datos de la escena actual
let jug = null;              // Noel
let jefe = null;
let enemigos = [];
let proyectiles = [];
let interactivos = [];
let otros = [];              // NPCs y cofres (solo se dibujan)
let cam = 0;

const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// Ruta absoluta: las url() dentro de variables CSS se resolverían desde la carpeta css/
const ruta = (rel) => new URL(rel, document.baseURI).href;
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------------------------------------------------------
   ESCALADO: el escenario 960×540 se ajusta a la ventana
   --------------------------------------------------------- */
function ajustarEscala() {
  const s = Math.min(innerWidth / 960, innerHeight / 540);
  document.documentElement.style.setProperty('--escala', s.toFixed(3));
}
addEventListener('resize', ajustarEscala);
ajustarEscala();

/* ---------------------------------------------------------
   ENTRADA (teclado)
   --------------------------------------------------------- */
const MAPA = {
  KeyW: 'arriba', ArrowUp: 'arriba', KeyS: 'abajo', ArrowDown: 'abajo',
  KeyA: 'izq', ArrowLeft: 'izq', KeyD: 'der', ArrowRight: 'der',
  Space: 'saltar', KeyK: 'saltar', KeyJ: 'atacar', KeyL: 'esquivar', ShiftLeft: 'esquivar',
  Digit1: 'magia', Numpad1: 'magia', Digit2: 'galleta', Numpad2: 'galleta',
  KeyE: 'usar', Enter: 'usar', KeyP: 'pausa', Escape: 'pausa'
};
const teclas = new Set();
const pulsadas = new Set();
let oyenteDialogo = null;     // función que recibe teclas mientras hay diálogo

addEventListener('keydown', (ev) => {
  const acc = MAPA[ev.code];
  if (!acc) return;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(ev.code)) ev.preventDefault();
  if (ev.repeat) return;

  if (manejarMenus(acc)) return;
  if (oyenteDialogo) { oyenteDialogo(acc); return; }

  teclas.add(acc);
  pulsadas.add(acc);
});
addEventListener('keyup', (ev) => { const acc = MAPA[ev.code]; if (acc) teclas.delete(acc); });
addEventListener('blur', () => teclas.clear());

/* ---------------------------------------------------------
   ENTIDADES: un div con sombra + cuerpo + sprite
   --------------------------------------------------------- */
class Ent {
  constructor(tipo, x, y, opt = {}) {
    this.tipo = tipo;
    this.def = SPRITES[tipo];
    this.x = x; this.y = y; this.z = 0;
    this.vx = 0; this.vy = 0; this.vz = 0;
    this.dir = opt.dir || 1;
    this.esc = opt.esc || escena.escala;
    this.claseIdle = opt.claseIdle || 'respira';

    this.el = document.createElement('div');
    this.el.className = 'ent ent--' + tipo;
    this.sombra = document.createElement('div');
    this.sombra.className = 'ent__sombra';
    this.sombra.style.setProperty('--sw', (opt.sombra || this.def.w * 0.6) + 'px');
    this.cuerpo = document.createElement('div');
    this.cuerpo.className = 'ent__cuerpo';
    this.sprite = document.createElement('div');
    this.sprite.className = 'sprite';
    this.cabeza = document.createElement('div');
    this.cabeza.style.position = 'absolute';
    this.cabeza.style.left = '0';
    this.cuerpo.append(this.sprite);
    this.el.append(this.sombra, this.cuerpo, this.cabeza);
    E.entidades.append(this.el);

    this.anim = null;
    this.ponerAnim('idle');
    this.render();
  }

  /* Cambia la tira de sprites. El CSS se encarga de animarla con steps() */
  ponerAnim(nombre, { una = false, dur, forzar = false } = {}) {
    if (this.anim === nombre && !forzar && !una) return;
    this.anim = nombre;
    const s = this.sprite.style;
    s.setProperty('--src', `url(${ruta(`assets/sprites/${this.tipo}-${nombre}.png`)})`);
    s.setProperty('--n', this.def.anims[nombre]);
    s.setProperty('--w', this.def.w + 'px');
    s.setProperty('--h', this.def.h + 'px');
    s.setProperty('--dur', (dur || DURACIONES[nombre] || 0.8) + 's');
    this.sprite.classList.toggle('una', una);
    this.el.classList.toggle(this.claseIdle, nombre === 'idle' && !una);
    s.animation = 'none';
    void this.sprite.offsetWidth;          // reinicia la animación CSS
    s.animation = '';
  }

  escalaActual() {
    const [a, b] = escena.suelo;
    const prof = b > a ? (this.y - a) / (b - a) : 0.5;
    return this.esc * (0.92 + prof * 0.12);      // más cerca = más grande
  }

  render() {
    const esc = this.escalaActual();
    this.el.style.transform = `translate(${this.x.toFixed(1)}px, ${this.y.toFixed(1)}px)`;
    this.el.style.zIndex = Math.round(this.y);
    const c = this.cuerpo.style;
    c.setProperty('--z', this.z.toFixed(1));
    c.setProperty('--esc', esc.toFixed(3));
    c.setProperty('--dir', this.dir);
    this.sombra.style.setProperty('--ss', (esc * Math.max(0.45, 1 - this.z / 180)).toFixed(3));
    this.cabeza.style.bottom = (this.def.h * esc * 0.9 + this.z) + 'px';
  }

  clase(nombre, ms) {          // añade una clase un momento (reinicia su animación)
    this.el.classList.remove(nombre);
    void this.el.offsetWidth;
    this.el.classList.add(nombre);
    if (ms) setTimeout(() => this.el.classList.remove(nombre), ms);
  }

  destruir() { this.el.remove(); }
}

/* ---------------------------------------------------------
   EFECTOS: crean un elemento con una animación CSS y lo borran
   --------------------------------------------------------- */
function fx(clase, x, y, ms = 800, estilo = {}) {
  const el = document.createElement('div');
  el.className = clase;
  el.style.left = x + 'px';
  el.style.top = y + 'px';
  el.style.zIndex = Math.round(y) + 5;
  Object.entries(estilo).forEach(([k, v]) => (k.startsWith('--') ? el.style.setProperty(k, v) : (el.style[k] = v)));
  E.efectos.append(el);
  setTimeout(() => el.remove(), ms);
  return el;
}
function numero(texto, x, y, clase = '') {
  const el = fx('num ' + clase, x + rand(-8, 8), y, 900);
  el.textContent = texto;
}
function temblor(fuerte = false) {
  const c = fuerte ? 'temblor-fuerte' : 'temblor';
  E.mundo.classList.remove('temblor', 'temblor-fuerte');
  void E.mundo.offsetWidth;
  E.mundo.classList.add(c);
}
function alturaCabeza(ent) { return ent.y - ent.z - ent.def.h * ent.escalaActual() * 0.75; }

/* ---------------------------------------------------------
   ESCENAS
   --------------------------------------------------------- */
function limpiarEscena() {
  [E.decorado, E.entidades, E.efectos, E.luces].forEach((c) => (c.innerHTML = ''));
  enemigos = []; proyectiles = []; interactivos = []; otros = [];
  jug = null; jefe = null;
  E.hudJefe.hidden = true;
}

function construirEscena(nombre) {
  limpiarEscena();
  escena = { ...ESCENAS[nombre], id: nombre, oleada: 0, limpia: false };
  E.mundo.className = 'mundo ' + escena.clase;
  E.capaFondo.style.backgroundImage = escena.fondo ? `url(${escena.fondo})` : 'none';
  E.decorado.style.width = escena.ancho + 'px';

  (escena.islas || []).forEach((isla) => {
    const img = document.createElement('img');
    img.className = 'isla';
    img.src = isla.src;
    img.alt = '';
    img.style.left = isla.x + 'px';
    img.style.top = isla.y + 'px';
    E.decorado.append(img);
  });
  (escena.puentes || []).forEach((p) => {
    const d = document.createElement('div');
    d.className = 'puente';
    Object.assign(d.style, { left: p.x + 'px', top: p.y + 'px', width: p.ancho + 'px' });
    E.decorado.prepend(d);
  });
  (escena.luces || []).forEach(([x, y, t, fria]) => {
    const l = document.createElement('i');
    l.className = 'luz' + (fria ? ' luz--fria' : '');
    Object.assign(l.style, { left: x + 'px', top: y + 'px' });
    l.style.setProperty('--t', t + 'px');
    E.luces.append(l);
  });
  MONTAJE[nombre]?.();
}

function crearJugador(entrada) {
  const [x, y] = escena.entradas[entrada] || Object.values(escena.entradas)[0];
  jug = new Ent('noel', x, y, { sombra: 70 });
  jug.accion = null; jug.inv = 0; jug.dashCd = 0; jug.fantasmaT = 0;
}

/* Puntos con los que se puede interactuar (NPCs, puertas, cofres) */
function interactivo({ x, y, texto, accion, ent = null, burbuja = null, radio = 70, visible = () => true, altura = 90 }) {
  let cabeza = ent?.cabeza;
  if (!ent) {                                   // marcador invisible (puertas)
    const m = document.createElement('div');
    m.className = 'ent';
    m.style.transform = `translate(${x}px, ${y}px)`;
    m.style.zIndex = 2000;
    cabeza = document.createElement('div');
    Object.assign(cabeza.style, { position: 'absolute', left: '0', bottom: altura + 'px' });
    m.append(cabeza);
    E.entidades.append(m);
  }
  const ind = document.createElement('div');
  ind.className = 'indicador';
  ind.innerHTML = `<kbd>E</kbd>${texto}`;
  cabeza.append(ind);
  let bur = null;
  if (burbuja) {
    bur = document.createElement('div');
    bur.className = 'burbuja';
    bur.textContent = burbuja;
    bur.style.marginBottom = '34px';
    cabeza.append(bur);
  }
  const obj = { x, y, ent, accion, radio, visible, ind, bur, cerca: false };
  interactivos.push(obj);
  return obj;
}

function puertaSalida(destino, entrada) {
  interactivo({ x: 110, y: 450, texto: 'Salir', altura: 150, accion: () => cambiarEscena(destino, entrada) });
}

const MONTAJE = {
  pueblo() {
    interactivo({ x: 525, y: 306, texto: 'Entrar', altura: 95, accion: () => cambiarEscena('casa', 'puerta') });
    interactivo({ x: 1540, y: 306, texto: 'Entrar', altura: 95, accion: () => cambiarEscena('taller', 'puerta') });

    const pip = new Ent('pip', 1965, 312, { dir: -1, sombra: 40 });
    otros.push(pip);
    interactivo({ x: 1965, y: 312, ent: pip, texto: 'Hablar', burbuja: '¡Noel! ¡NOEL! ¡Te he visto!', accion: () => GUION.pip() });

    const cofre = new Ent('cofre', 2585, 318, { sombra: 60, claseIdle: 'quieto' });
    if (estado.flags.cofreAbierto) cofre.ponerAnim('idle', { una: true, dur: 0.01 });
    else cofre.sprite.style.animationPlayState = 'paused';      // cerrado: primer fotograma
    otros.push(cofre);
    interactivo({
      x: 2585, y: 318, ent: cofre, texto: 'Abrir', visible: () => !estado.flags.cofreAbierto,
      accion: () => { cofre.sprite.style.animationPlayState = ''; return GUION.cofre(cofre); }
    });

    interactivo({
      x: 3245, y: 312, texto: 'Cruzar', altura: 110,
      accion: async () => { if (await GUION.puertaPalacio()) { cerrarDialogo(); cambiarEscena('palacio1', 'inicio'); } }
    });
  },

  casa() {
    const mara = new Ent('mara', 590, 440, { dir: -1, sombra: 50 });
    otros.push(mara);
    interactivo({ x: 590, y: 440, ent: mara, radio: 90, texto: 'Hablar', burbuja: '¡Noel, cariño! Ven, ven…', accion: () => GUION.mara() });
    puertaSalida('pueblo', 'casa');
  },

  taller() {
    const bram = new Ent('bram', 620, 440, { dir: -1, sombra: 56 });
    otros.push(bram);
    interactivo({ x: 620, y: 440, ent: bram, radio: 90, texto: 'Hablar', burbuja: '¡Eh, chaval! ¿Ese es el bastón de tu abuelo?', accion: () => GUION.bram() });
    puertaSalida('pueblo', 'taller');
  },

  palacio1() { montarSala(); },
  palacio2() { montarSala(); },
  palacio3() { montarSala(); },

  trono() {
    jefe = new Ent('frostking', 760, 455, { dir: -1, sombra: 170, claseIdle: 'respira', esc: 1.35 });
    Object.assign(jefe, { pv: ENEMIGOS.frostking.pv, pvMax: ENEMIGOS.frostking.pv, modo: 'intro', t: 0, fase: 1, ciclo: 0, esJefe: true, radio: 55 });
    jefe.ponerAnim('provocar');
    enemigos.push(jefe);
  },

  final() {
    const verdadero = estado.final === 'verdadero';
    const pos = [['mara', 2640, 316, 1], ['bram', 2880, 314, -1], ['pip', 2960, 320, -1]];
    pos.forEach(([t, x, y, d]) => otros.push(new Ent(t, x, y, { dir: d, sombra: 50 })));
    if (verdadero) {
      const rey = new Ent('frostking', 3080, 318, { dir: -1, esc: 0.42, sombra: 90 });
      otros.push(rey);
    }
  }
};

function montarSala() {
  interactivo({
    x: 880, y: 445, texto: 'Avanzar', altura: 150, radio: 80,
    visible: () => escena.limpia,
    accion: () => cambiarEscena(escena.siguiente, 'inicio')
  });
}

async function cambiarEscena(nombre, entrada) {
  if (estado.transicion) return;
  estado.transicion = true;
  E.fundido.classList.add('activo');
  await esperar(460);
  construirEscena(nombre);
  estado.entrada = entrada;
  crearJugador(entrada);
  actualizarCamara(true);
  renderTodo();
  await esperar(60);
  E.fundido.classList.remove('activo');
  mostrarCartel(escena.nombre);
  await esperar(300);
  estado.transicion = false;
  setTimeout(() => alEntrar[nombre]?.(), 50);   // después de cerrar el diálogo anterior
}

const alEntrar = {
  palacio1: () => empezarSala(GUION.sala1),
  palacio2: () => empezarSala(GUION.sala2),
  palacio3: () => empezarSala(GUION.sala3),
  async trono() {
    if (!estado.flags.jefeVisto) {
      estado.flags.jefeVisto = true;
      await ejecutar(async () => { await esperar(900); await GUION.jefeIntro(); });
    } else {
      await ejecutar(() => esperar(700));
    }
    E.mundo.classList.add('jefe-activo');
    E.hudJefe.hidden = false;
    jefe.modo = 'idle'; jefe.t = 1.2;
    jefe.ponerAnim('idle');
  }
};

async function empezarSala(dialogoSala) {
  if (!estado.flags['vista-' + escena.id]) {
    estado.flags['vista-' + escena.id] = true;
    await ejecutar(dialogoSala);
  }
  lanzarOleada();
}

function lanzarOleada() {
  const lista = escena.oleadas[escena.oleada];
  lista.forEach((tipo, i) => {
    setTimeout(() => {
      if (!jug || estado.modo !== 'juego') return;
      const desdeIzq = i % 3 === 2;
      const x = desdeIzq ? 90 : 820 - i * 35;
      const y = rand(escena.suelo[0] + 10, escena.suelo[1] - 10);
      fx('portal-sombra', x, y, 1000);
      crearEnemigo(tipo, x, y);
    }, i * 350);
  });
}

function crearEnemigo(tipo, x, y) {
  const d = ENEMIGOS[tipo];
  const e = new Ent(tipo, x, y, { dir: -1, sombra: d.sombra, claseIdle: tipo === 'gloomling' ? 'flota' : 'respira' });
  Object.assign(e, { pv: d.pv, pvMax: d.pv, modo: 'mover', t: 0, cd: rand(0.6, 1.4), aturdido: 0, radio: 18 });
  if (tipo === 'gloomling') e.z = 6;
  enemigos.push(e);
  return e;
}

/* ---------------------------------------------------------
   DIÁLOGOS (devuelven promesas para escribir el guion con await)
   --------------------------------------------------------- */
let escritura = null;

function mostrarCaja(quien, expr) {
  E.dialogo.hidden = false;
  E.dialogo.classList.toggle('der', !!quien && quien !== 'noel');
  E.dialogo.classList.toggle('narrador', !quien);
  if (quien) {
    const p = PERSONAJES[quien];
    E.dNombre.textContent = p.nombre;
    E.dRetrato.style.backgroundImage = `url(${p.retrato})`;
    E.dRetrato.style.backgroundPosition = `${-expr * 136}px 0`;
    // reinicia la animación de entrada del retrato si cambia quien habla
    if (E.dRetrato.dataset.quien !== quien) {
      E.dRetrato.dataset.quien = quien;
      E.dRetrato.style.animation = 'none'; void E.dRetrato.offsetWidth; E.dRetrato.style.animation = '';
    }
  }
  E.dOpciones.innerHTML = '';
}

function escribir(texto, alTerminar) {
  let i = 0;
  E.dTexto.textContent = '';
  E.dTexto.classList.add('escribiendo');
  E.dialogo.classList.add('escribiendo');
  const id = setInterval(() => {
    i += 1;
    E.dTexto.textContent = texto.slice(0, i);
    if (i >= texto.length) terminar();
  }, 22);
  function terminar() {
    clearInterval(id);
    E.dTexto.textContent = texto;
    E.dTexto.classList.remove('escribiendo');
    E.dialogo.classList.remove('escribiendo');
    escritura = null;
    alTerminar();
  }
  escritura = { completar: terminar };
}

function di(quien, expr, texto) {
  return new Promise((resolver) => {
    mostrarCaja(quien, expr);
    oyenteDialogo = (acc) => { if (acc === 'usar' && escritura) escritura.completar(); };
    escribir(texto, () => {
      oyenteDialogo = (acc) => {
        if (acc === 'usar' || acc === 'saltar' || acc === 'atacar') { oyenteDialogo = null; resolver(); }
      };
    });
  });
}
const narrar = (texto) => di(null, 0, texto);

function elegir(opciones) {
  return new Promise((resolver) => {
    E.dialogo.classList.add('esperando-opcion');
    let sel = 0;
    const lis = opciones.map((op, i) => {
      const li = document.createElement('li');
      li.className = 'opcion';
      li.textContent = op.texto;
      if (op.marca) { const m = document.createElement('span'); m.className = 'marca'; m.textContent = op.marca; li.append(m); }
      li.addEventListener('mouseenter', () => marcar(i));
      li.addEventListener('click', () => fin(i));
      E.dOpciones.append(li);
      return li;
    });
    const marcar = (i) => { sel = i; lis.forEach((l, j) => l.classList.toggle('sel', j === i)); };
    const fin = (i) => { oyenteDialogo = null; E.dialogo.classList.remove('esperando-opcion'); E.dOpciones.innerHTML = ''; resolver(i); };
    marcar(0);
    oyenteDialogo = (acc) => {
      if (acc === 'arriba') marcar((sel - 1 + lis.length) % lis.length);
      if (acc === 'abajo') marcar((sel + 1) % lis.length);
      if (acc === 'usar') fin(sel);
    };
  });
}

function cerrarDialogo() {
  E.dialogo.hidden = true;
  E.dRetrato.dataset.quien = '';
  oyenteDialogo = null;
}

E.dialogo.addEventListener('click', () => { if (oyenteDialogo && !E.dialogo.classList.contains('esperando-opcion')) oyenteDialogo('usar'); });

function darObjeto(icono, texto) {
  return new Promise((resolver) => {
    E.avisoIcono.textContent = icono;
    E.avisoTexto.textContent = texto;
    E.aviso.hidden = false;
    E.aviso.style.animation = 'none'; void E.aviso.offsetWidth; E.aviso.style.animation = '';
    setTimeout(() => {
      oyenteDialogo = (acc) => {
        if (acc === 'usar' || acc === 'saltar' || acc === 'atacar') { oyenteDialogo = null; E.aviso.hidden = true; resolver(); }
      };
    }, 350);
  });
}

function darGalletas(n) { estado.galletas += n; }

function ganarEspiritu() {
  estado.espiritu = Math.min(4, estado.espiritu + 1);
  const i = E.espiritu[estado.espiritu - 1];
  if (i) { i.classList.remove('nuevo'); void i.offsetWidth; i.classList.add('nuevo'); }
  if (jug) numero('+1 ✨', jug.x, alturaCabeza(jug) - 10, 'num--critico');
}

/* Ejecuta una escena con diálogo: el juego queda en pausa mientras dura */
async function ejecutar(fn) {
  estado.ocupado = true;
  teclas.clear();
  interactivos.forEach((it) => { it.ind.classList.remove('visible'); it.bur?.classList.remove('visible'); });
  if (jug && !jug.accion) jug.ponerAnim('idle');
  try { return await fn(); }
  finally { cerrarDialogo(); estado.ocupado = false; teclas.clear(); }
}

/* ---------------------------------------------------------
   JUGADOR
   --------------------------------------------------------- */
const VEL_X = 210, VEL_Y = 120, SALTO = 440, GRAVEDAD = 1400;

function actualizarJugador(dt) {
  const j = jug;
  if (estado.pv <= 0) return;
  j.inv = Math.max(0, j.inv - dt);
  j.dashCd = Math.max(0, j.dashCd - dt);
  j.el.classList.toggle('invulnerable', j.inv > 0 && j.accion?.tipo !== 'dash');

  // Carga de la barra ATB (más rápida con la mejora de Bram)
  estado.atb = Math.min(3, estado.atb + dt * 0.1 * (estado.mejora === 'atb' ? 1.4 : 1));
  j.el.classList.toggle('atb-lleno', estado.atb >= 3);

  const a = j.accion;
  const libre = !a || a.tipo === 'salto';

  // --- Acciones nuevas ---
  if (pulsadas.has('galleta')) comerGalleta();
  if (pulsadas.has('esquivar') && j.dashCd <= 0 && (!a || a.tipo === 'salto' || a.tipo === 'ataque')) {
    j.accion = { tipo: 'dash', t: 0, dur: 0.26 };
    j.inv = Math.max(j.inv, 0.32);
    j.dashCd = estado.flags.cascabel ? 0.45 : 0.8;
    j.ponerAnim('dash', { una: true, forzar: true });
  } else if (pulsadas.has('atacar') && libre) {
    j.accion = { tipo: 'ataque', t: 0, dur: 0.42, golpeo: false };
    j.ponerAnim('ataque', { una: true, forzar: true });
  } else if (pulsadas.has('magia') && libre && j.z === 0) {
    if (estado.atb >= 1) {
      estado.atb -= 1;
      j.accion = { tipo: 'magia', t: 0, dur: 0.55, lanzada: false };
      j.ponerAnim('magia', { una: true, forzar: true });
    } else {
      numero('¡Sin ATB!', j.x, alturaCabeza(j), '');
    }
  } else if (pulsadas.has('saltar') && j.z === 0 && !a) {
    j.vz = SALTO;
    j.accion = { tipo: 'salto', t: 0, dur: 99 };
    j.ponerAnim('salto', { una: true, forzar: true, dur: 0.72 });
  }

  // --- Movimiento ---
  const mx = (teclas.has('der') ? 1 : 0) - (teclas.has('izq') ? 1 : 0);
  const my = (teclas.has('abajo') ? 1 : 0) - (teclas.has('arriba') ? 1 : 0);
  const acc = j.accion;
  const frena = acc && (acc.tipo === 'ataque' || acc.tipo === 'magia' || acc.tipo === 'herido');
  if (acc?.tipo === 'dash') {
    j.x += j.dir * 580 * dt;
    j.fantasmaT -= dt;
    if (j.fantasmaT <= 0) { j.fantasmaT = 0.045; fantasma(j); }
  } else if (!frena) {
    j.x += mx * VEL_X * dt;
    j.y += my * VEL_Y * dt;
    if (mx) j.dir = mx;
  }

  // --- Salto y gravedad ---
  if (j.z > 0 || j.vz > 0) {
    j.vz -= GRAVEDAD * dt;
    j.z += j.vz * dt;
    if (j.z <= 0) {
      j.z = 0; j.vz = 0;
      fx('onda', j.x, j.y, 600);
      if (j.accion?.tipo === 'salto') j.accion = null;
    }
  }

  // --- Avance de la acción en curso ---
  if (acc) {
    acc.t += dt;
    if (acc.tipo === 'ataque' && !acc.golpeo && acc.t >= 0.15) { acc.golpeo = true; golpeJugador(); }
    if (acc.tipo === 'magia' && !acc.lanzada && acc.t >= 0.32) { acc.lanzada = true; lanzarEstrella(); }
    if (acc.t >= acc.dur) {
      j.accion = j.z > 0 ? { tipo: 'salto', t: 0, dur: 99 } : null;
    }
  }

  // --- Límites del suelo y del mundo ---
  j.x = clamp(j.x, 40, escena.ancho - 40);
  j.y = clamp(j.y, escena.suelo[0], escena.suelo[1]);

  // --- Animación según el estado ---
  if (!j.accion) j.ponerAnim(mx || my ? 'correr' : 'idle');
}

function fantasma(ent) {
  const s = getComputedStyle(ent.sprite);
  const esc = ent.escalaActual();
  const g = fx('fantasma', ent.x, ent.y - ent.z, 350, {
    width: ent.def.w + 'px', height: ent.def.h + 'px',
    backgroundImage: s.backgroundImage, backgroundPosition: s.backgroundPosition,
    transform: `translate(-50%, -100%) scale(${esc}) scaleX(${ent.dir})`, transformOrigin: '50% 100%'
  });
  g.style.zIndex = Math.round(ent.y) - 1;
}

function comerGalleta() {
  if (estado.galletas <= 0) { numero('Sin galletas', jug.x, alturaCabeza(jug)); return; }
  if (estado.pv >= estado.pvMax) { numero('PV al máximo', jug.x, alturaCabeza(jug)); return; }
  estado.galletas -= 1;
  const cura = Math.min(40, estado.pvMax - estado.pv);
  estado.pv += cura;
  jug.clase('curandose', 900);
  fx('anillo-cura', jug.x, jug.y, 900);
  for (let i = 0; i < 8; i++) {
    const p = fx('particula', jug.x + rand(-30, 30), jug.y - rand(10, 60), 1300, { '--d': (i * 0.07) + 's', '--x': rand(-12, 12) + 'px' });
    p.textContent = i % 2 ? '✦' : '+';
  }
  numero('+' + cura, jug.x, alturaCabeza(jug), 'num--cura');
}

function golpeJugador() {
  const j = jug;
  const alcance = 100 * escena.escala;
  fx('tajo' + (j.dir < 0 ? ' izq' : ''), j.x + j.dir * 45 * escena.escala, j.y - j.z - 55 * escena.escala, 260);
  let acierto = false;
  enemigos.forEach((e) => {
    if (e.pv <= 0) return;
    const dx = (e.x - j.x) * j.dir;
    if (dx > -20 && dx < alcance + e.radio && Math.abs(e.y - j.y) < 28 + (e.esJefe ? 18 : 0) && j.z < 80) {
      let dano = 12 * (estado.mejora === 'dano' ? 1.25 : 1);
      const critico = Math.random() < 0.15;
      if (critico) dano *= 1.6;
      danarEnemigo(e, Math.round(dano), j.dir, critico);
      acierto = true;
    }
  });
  if (acierto) { estado.atb = Math.min(3, estado.atb + 0.15); estado.congelar = 0.06; }
}

function lanzarEstrella() {
  const j = jug;
  const p = {
    tipo: 'estrella', de: 'jugador', x: j.x + j.dir * 50, y: j.y, z: 50 * escena.escala,
    vx: j.dir * 560, vida: 1.6, dano: Math.round(28 * (estado.mejora === 'dano' ? 1.25 : 1)), estelaT: 0
  };
  p.el = fx('proyectil estrella-magica', 0, 0, 5000);
  proyectiles.push(p);
}

function danarJugador(dano, desdeX) {
  const j = jug;
  if (!j || j.inv > 0 || estado.pv <= 0 || estado.ocupado) return;
  estado.pv = Math.max(0, estado.pv - dano);
  numero('-' + dano, j.x, alturaCabeza(j), 'num--jugador');
  j.clase('golpeado', 450);
  j.inv = 1.0;
  j.x += Math.sign(j.x - desdeX || 1) * 28;
  j.accion = { tipo: 'herido', t: 0, dur: 0.35 };
  j.ponerAnim('herido', { una: true, forzar: true });
  E.retratoHud.classList.add('herido');
  setTimeout(() => E.retratoHud.classList.remove('herido'), 600);
  temblor();
  if (estado.pv <= 0) derrotaJugador();
}

/* ---------------------------------------------------------
   ENEMIGOS
   --------------------------------------------------------- */
function danarEnemigo(e, dano, dir, critico = false) {
  e.pv -= dano;
  numero(dano + (critico ? '!' : ''), e.x, alturaCabeza(e), critico ? 'num--critico' : '');
  fx('chispazo', e.x - dir * 10, e.y - e.z - e.def.h * e.escalaActual() * 0.45, 260);
  e.clase('impacto', 250);
  if (!e.esJefe) {
    e.vx = dir * 260;
    e.aturdido = 0.28;
    if (e.modo === 'atacar') { e.modo = 'mover'; e.cd = 0.8; e.ponerAnim('idle'); }
  }
  if (e.pv <= 0) {
    if (e.esJefe) jefeDerrotado();
    else morirEnemigo(e);
  } else if (e.esJefe && e.fase === 1 && e.pv <= e.pvMax / 2) {
    e.fase = 2;
    temblor(true);
    ejecutar(GUION.jefeFase2);
  }
}

function morirEnemigo(e) {
  e.pv = 0;
  e.modo = 'muerto';
  estado.bajas += 1;
  e.clase(ENEMIGOS[e.tipo].muerte);
  estado.atb = Math.min(3, estado.atb + 0.25);
  setTimeout(() => { e.destruir(); enemigos = enemigos.filter((o) => o !== e); }, 900);
}

function actualizarEnemigo(e, dt) {
  if (e.pv <= 0 || e.esJefe) return;
  e.cd -= dt;
  // retroceso al recibir un golpe
  if (e.aturdido > 0) {
    e.aturdido -= dt;
    e.x += e.vx * dt;
    e.vx *= 0.85;
    return;
  }
  const j = jug;
  const lado = Math.sign(e.x - j.x) || 1;
  e.dir = -lado;
  const sc = escena.escala;

  if (e.tipo === 'gloomling') {
    if (e.modo === 'mover') {
      const tx = j.x + lado * 62 * sc;
      moverHacia(e, tx, j.y, ENEMIGOS.gloomling.vel, dt);
      if (Math.abs(e.x - tx) < 18 && Math.abs(e.y - j.y) < 14 && e.cd <= 0) {
        e.modo = 'atacar'; e.t = 0; e.golpeo = false;
        e.ponerAnim('ataque', { una: true, forzar: true, dur: 0.6 });
      }
    } else if (e.modo === 'atacar') {
      e.t += dt;
      if (!e.golpeo && e.t >= 0.32) {
        e.golpeo = true;
        e.x -= lado * 14;
        if (Math.abs(e.x - j.x) < 95 * sc && Math.abs(e.y - j.y) < 24 && j.z < 50) danarJugador(ENEMIGOS.gloomling.dano, e.x);
      }
      if (e.t >= 0.6) { e.modo = 'mover'; e.cd = rand(1.1, 1.8); e.ponerAnim('idle'); }
    }
  }

  if (e.tipo === 'grimsnow') {
    if (e.modo === 'mover') {
      const tx = clamp(j.x + lado * 290 * sc, 60, escena.ancho - 60);
      moverHacia(e, tx, j.y, ENEMIGOS.grimsnow.vel, dt);
      const dist = Math.abs(e.x - j.x);
      if (e.cd <= 0 && Math.abs(e.y - j.y) < 22 && dist > 120 && dist < 520) {
        e.modo = 'atacar'; e.t = 0; e.lanzo = false;
        e.ponerAnim('ataque', { una: true, forzar: true, dur: 0.8 });
      }
    } else if (e.modo === 'atacar') {
      e.t += dt;
      if (!e.lanzo && e.t >= 0.5) {
        e.lanzo = true;
        const p = { tipo: 'bola', de: 'enemigo', x: e.x + e.dir * 30, y: e.y, z: 55 * sc, vx: e.dir * 310, vida: 3, dano: ENEMIGOS.grimsnow.dano };
        p.el = fx('proyectil bola-nieve', 0, 0, 6000);
        proyectiles.push(p);
      }
      if (e.t >= 0.8) { e.modo = 'mover'; e.cd = rand(2, 3); e.ponerAnim('idle'); }
    }
  }

  // Los enemigos no se amontonan unos encima de otros
  enemigos.forEach((o) => {
    if (o === e || o.pv <= 0 || o.esJefe) return;
    const dx = e.x - o.x, dy = e.y - o.y;
    if (Math.abs(dx) < 40 && Math.abs(dy) < 14) e.x += (Math.sign(dx) || 1) * 40 * dt;
  });
  e.x = clamp(e.x, 30, escena.ancho - 30);
  e.y = clamp(e.y, escena.suelo[0], escena.suelo[1]);
}

function moverHacia(e, tx, ty, vel, dt) {
  const dx = tx - e.x, dy = ty - e.y;
  if (Math.abs(dx) > 4) e.x += Math.sign(dx) * Math.min(Math.abs(dx), vel * dt);
  if (Math.abs(dy) > 2) e.y += Math.sign(dy) * Math.min(Math.abs(dy), vel * 0.6 * dt);
}

/* ---------------------------------------------------------
   FROST KING
   --------------------------------------------------------- */
function actualizarJefe(dt) {
  const b = jefe;
  if (!b || b.modo === 'intro' || b.modo === 'muerto') return;
  const j = jug;
  const lado = Math.sign(j.x - b.x) || -1;
  b.t -= dt;

  if (b.modo === 'idle') {
    b.dir = lado;
    const dist = Math.abs(j.x - b.x);
    if (dist > 170) b.x += lado * ENEMIGOS.frostking.vel * (b.fase === 2 ? 1.5 : 1) * dt;
    if (Math.abs(j.y - b.y) > 6) b.y += Math.sign(j.y - b.y) * 35 * dt;
    if (b.t <= 0) {
      b.ciclo += 1;
      if (b.ciclo % 4 === 0) {
        b.modo = 'provocar'; b.t = 1.6; b.ponerAnim('provocar', { forzar: true });
      } else if (dist < 260 && Math.random() < 0.75) {
        empezarGolpe();
      } else {
        b.modo = 'invocar'; b.t = 1.1; b.lanzo = false;
        b.ponerAnim('invocar', { una: true, forzar: true });
      }
    }
  } else if (b.modo === 'provocar') {
    if (b.t <= 0) volverIdle(0.6);
  } else if (b.modo === 'golpe') {
    if (!b.golpeo && b.t <= 0.48) {
      b.golpeo = true;
      temblor(true);
      const [x0, x1] = b.zona;
      for (let x = x0 + 20; x < x1; x += 34) fx('pico-hielo', x + rand(-6, 6), b.y + rand(-8, 8), 700);
      fx('onda', (x0 + x1) / 2, b.y, 600);
      if (j.x > x0 - 10 && j.x < x1 + 10 && Math.abs(j.y - b.y) < 46 && j.z < 40) danarJugador(ENEMIGOS.frostking.dano, b.x);
    }
    if (b.t <= 0) volverIdle(b.fase === 2 ? 0.7 : 1.1);
  } else if (b.modo === 'invocar') {
    if (!b.lanzo && b.t <= 0.35) {
      b.lanzo = true;
      const n = b.fase === 2 ? 5 : 3;
      const [s0, s1] = escena.suelo;
      for (let i = 0; i < n; i++) {
        const y = s0 + ((s1 - s0) * (i + 0.5)) / n;
        const p = { tipo: 'esquirla', de: 'enemigo', x: b.x + b.dir * 60, y, z: 30, vx: b.dir * rand(280, 360), vida: 4, dano: 12 };
        p.el = fx('proyectil esquirla' + (b.dir < 0 ? ' izq' : ''), 0, 0, 6000);
        proyectiles.push(p);
      }
      if (b.fase === 2 && enemigos.filter((e) => !e.esJefe && e.pv > 0).length < 3) {
        [120, 840].forEach((x) => { const y = rand(s0 + 10, s1 - 10); fx('portal-sombra', x, y, 1000); crearEnemigo('gloomling', x, y); });
      }
    }
    if (b.t <= 0) volverIdle(b.fase === 2 ? 0.9 : 1.4);
  }
  b.x = clamp(b.x, 80, escena.ancho - 80);
  b.y = clamp(b.y, escena.suelo[0], escena.suelo[1]);
}

function empezarGolpe() {
  const b = jefe;
  b.modo = 'golpe'; b.t = 1.05; b.golpeo = false;
  const x0 = b.dir > 0 ? b.x + 10 : b.x - 270;
  b.zona = [x0, x0 + 260];
  fx('aviso-suelo', x0, b.y, 1100, { width: '260px', '--t': '0.57s' });
  b.ponerAnim('ataque', { una: true, forzar: true, dur: 1.05 });
}
function volverIdle(t) { jefe.modo = 'idle'; jefe.t = t; jefe.ponerAnim('idle'); }

function jefeDerrotado() {
  const b = jefe;
  b.pv = 0; b.modo = 'muerto';
  estado.bajas += 1;
  temblor(true);
  b.ponerAnim('derrota', { una: true, forzar: true, dur: 2.2 });
  enemigos.filter((e) => !e.esJefe && e.pv > 0).forEach(morirEnemigo);
  proyectiles.forEach((p) => p.el.remove()); proyectiles = [];
  E.mundo.classList.remove('jefe-activo');
  setTimeout(async () => {
    E.hudJefe.hidden = true;
    const tipo = await ejecutar(GUION.jefeDerrota);
    terminarJuego(tipo);
  }, 2600);
}

/* ---------------------------------------------------------
   PROYECTILES
   --------------------------------------------------------- */
function actualizarProyectiles(dt) {
  proyectiles = proyectiles.filter((p) => {
    p.x += p.vx * dt;
    p.vida -= dt;
    let vivo = p.vida > 0 && p.x > -50 && p.x < escena.ancho + 50;

    if (vivo && p.de === 'jugador') {
      p.estelaT -= dt;
      if (p.estelaT <= 0) { p.estelaT = 0.03; fx('estela', p.x, p.y - p.z, 400); }
      const e = enemigos.find((e) => e.pv > 0 && Math.abs(e.x - p.x) < 30 + e.radio && Math.abs(e.y - p.y) < 30 + (e.esJefe ? 20 : 0));
      if (e) {
        danarEnemigo(e, p.dano, Math.sign(p.vx));
        for (let i = 0; i < 6; i++) fx('particula', p.x + rand(-20, 20), p.y - p.z + rand(-20, 20), 1000, { '--x': rand(-30, 30) + 'px', color: '#ffe9a0' }).textContent = '★';
        vivo = false;
      }
    }
    if (vivo && p.de === 'enemigo' && jug && estado.pv > 0) {
      if (Math.abs(jug.x - p.x) < 26 && Math.abs(jug.y - p.y) < 20 && jug.z < p.z * 0.6) {
        danarJugador(p.dano, p.x - p.vx);
        fx('chispazo', p.x, p.y - p.z, 260);
        vivo = false;
      }
    }
    if (!vivo) p.el.remove();
    return vivo;
  });
}

/* ---------------------------------------------------------
   INTERACTIVOS (NPCs, puertas y cofres)
   --------------------------------------------------------- */
function actualizarInteractivos() {
  let cercano = null, mejor = Infinity;
  interactivos.forEach((it) => {
    const dx = Math.abs(jug.x - it.x), dy = Math.abs(jug.y - it.y);
    const ok = it.visible() && !estado.ocupado;
    if (ok && dx < it.radio && dy < 50 && dx < mejor) { cercano = it; mejor = dx; }
    if (it.bur) it.bur.classList.toggle('visible', ok && dx < it.radio * 2.4 && dx >= it.radio);
    if (it.ent && it.ent.tipo !== 'cofre') it.ent.dir = jug.x < it.ent.x ? -1 : 1;
  });
  interactivos.forEach((it) => it.ind.classList.toggle('visible', it === cercano));
  if (cercano && pulsadas.has('usar')) ejecutar(cercano.accion);
}

/* ---------------------------------------------------------
   SALAS DE COMBATE: oleadas y puerta
   --------------------------------------------------------- */
function comprobarSala() {
  if (!escena.oleadas || escena.limpia || escena.esperandoOleada) return;
  const vivos = enemigos.filter((e) => e.pv > 0).length;
  if (vivos === 0 && estado.flags['vista-' + escena.id] && escena.lanzada) {
    if (escena.oleada < escena.oleadas.length - 1) {
      escena.oleada += 1;
      escena.esperandoOleada = true;
      setTimeout(() => { escena.esperandoOleada = false; lanzarOleada(); }, 900);
    } else {
      escena.limpia = true;
      mostrarCartel('¡Sala despejada!');
    }
  }
  if (vivos > 0) escena.lanzada = true;
}

/* ---------------------------------------------------------
   CÁMARA, HUD Y RENDER
   --------------------------------------------------------- */
function actualizarCamara(instantaneo = false) {
  const objetivo = clamp(jug.x - 480, 0, Math.max(0, escena.ancho - 960));
  cam = instantaneo ? objetivo : cam + (objetivo - cam) * 0.12;
  E.escenario.style.setProperty('--cam', cam.toFixed(1));
}

function actualizarHud() {
  const pct = (estado.pv / estado.pvMax) * 100;
  E.pvRelleno.style.width = pct + '%';
  E.pvResto.style.width = pct + '%';
  E.pvTexto.textContent = `${Math.ceil(estado.pv)}/${estado.pvMax}`;
  E.pvRelleno.parentElement.classList.toggle('baja', pct < 30);
  E.atbSegs.forEach((seg, i) => {
    const v = clamp(estado.atb - i, 0, 1);
    seg.firstElementChild.style.width = v * 100 + '%';
    seg.classList.toggle('lleno', v >= 1);
  });
  E.espiritu.forEach((s, i) => s.classList.toggle('on', i < estado.espiritu));
  E.galletas.textContent = estado.galletas;
  E.llave.hidden = !estado.flags.llave || estado.flags.cofreAbierto;
  E.cascabel.hidden = !estado.flags.cascabel;
  if (jefe && !E.hudJefe.hidden) {
    const pj = (Math.max(0, jefe.pv) / jefe.pvMax) * 100;
    E.jefeRelleno.style.width = pj + '%';
    E.jefeResto.style.width = pj + '%';
  }
}

function renderTodo() {
  jug?.render();
  enemigos.forEach((e) => e.render());
  otros.forEach((o) => o.render());
  proyectiles.forEach((p) => {
    p.el.style.left = p.x + 'px';
    p.el.style.top = (p.y - p.z) + 'px';
    p.el.style.zIndex = Math.round(p.y) + 2;
  });
}

function mostrarCartel(texto) {
  E.cartelTexto.textContent = texto;
  E.cartel.classList.remove('visible');
  void E.cartel.offsetWidth;
  E.cartel.classList.add('visible');
}

/* ---------------------------------------------------------
   PANTALLAS Y MENÚS
   --------------------------------------------------------- */
let bloqueoMenu = 0;
function mostrarPantalla(id) {
  // evita que al machacar la E se salte la pantalla final o la de derrota
  if (id === 'pantalla-final' || id === 'pantalla-derrota') bloqueoMenu = performance.now() + 1500;
  document.querySelectorAll('.pantalla').forEach((p) => p.classList.toggle('activa', p.id === id));
  const botones = id ? [...document.querySelectorAll(`#${id} .menu__boton`)] : [];
  botones.forEach((b, i) => b.classList.toggle('sel', i === 0));
}
function pantallaActiva() { return document.querySelector('.pantalla.activa'); }

function manejarMenus(acc) {
  const p = pantallaActiva();
  if (!p) {
    if (acc === 'pausa' && estado.modo === 'juego' && !estado.ocupado) { estado.modo = 'pausa'; mostrarPantalla('pantalla-pausa'); return true; }
    return false;
  }
  if (acc === 'pausa' && estado.modo === 'pausa') { reanudar(); return true; }
  const botones = [...p.querySelectorAll('.menu__boton')];
  let i = botones.findIndex((b) => b.classList.contains('sel'));
  if (acc === 'arriba' || acc === 'abajo') {
    i = (i + (acc === 'abajo' ? 1 : -1) + botones.length) % botones.length;
    botones.forEach((b, j) => b.classList.toggle('sel', j === i));
  }
  if (acc === 'usar' && botones[i] && performance.now() > bloqueoMenu) botones[i].click();
  return true;
}

document.addEventListener('click', (ev) => {
  const b = ev.target.closest('[data-accion]');
  if (!b) return;
  const acciones = {
    jugar: nuevaPartida,
    controles: () => mostrarPantalla('pantalla-controles'),
    volver: () => mostrarPantalla('pantalla-titulo'),
    continuar: reanudar,
    titulo: irAlTitulo,
    reintentar
  };
  acciones[b.dataset.accion]?.();
});

function reanudar() { estado.modo = 'juego'; mostrarPantalla(null); }

function irAlTitulo() {
  estado = estadoInicial();
  mostrarPantalla('pantalla-titulo');
  E.hud.classList.remove('visible');
  E.ayuda.classList.remove('visible');
  cerrarDialogo();
  construirEscena('pueblo');
  E.entidades.innerHTML = '';
  interactivos = []; otros = [];
}

async function nuevaPartida() {
  estado = estadoInicial();
  estado.modo = 'juego';
  mostrarPantalla(null);
  E.hud.classList.add('visible');
  E.ayuda.classList.add('visible');
  await cambiarEscena('pueblo', 'inicio');
  await ejecutar(GUION.intro);
}

async function derrotaJugador() {
  jug.accion = { tipo: 'muerto', t: 0, dur: 99 };
  jug.ponerAnim('derrota', { una: true, forzar: true });
  estado.modo = 'derrota';
  await esperar(1600);
  mostrarPantalla('pantalla-derrota');
}

async function reintentar() {
  mostrarPantalla(null);
  estado.pv = estado.pvMax;
  estado.atb = 1;
  estado.modo = 'juego';
  estado.flags['vista-' + escena.id] = true;     // no repetir el diálogo de la sala
  await cambiarEscena(escena.id, estado.entrada);
}

async function terminarJuego(tipo) {
  estado.final = tipo;
  estado.modo = 'final';
  E.hud.classList.remove('visible');
  E.ayuda.classList.remove('visible');
  await cambiarEscena('final', 'inicio');
  cam = 2400; E.escenario.style.setProperty('--cam', cam);
  jug.x = 2760; jug.y = 322; jug.dir = 1;
  await esperar(1200);
  await ejecutar(tipo === 'verdadero' ? GUION.finalVerdadero : GUION.finalNormal);
  const min = Math.floor(estado.tiempo / 60), seg = String(Math.floor(estado.tiempo % 60)).padStart(2, '0');
  $('dato-tiempo').textContent = `${min}:${seg}`;
  $('dato-bajas').textContent = estado.bajas;
  $('dato-espiritu').textContent = `${estado.espiritu}/4`;
  if (tipo === 'verdadero') {
    $('final-titulo').textContent = '✨ Una silla más en la mesa ✨';
    $('final-texto').textContent = 'La estrella vuelve a brillar y las islas suben de nuevo. Por primera vez en siglos, el Frost King celebra la Nochebuena con Villa Acebo. Gracias por jugar.';
  } else {
    $('final-titulo').textContent = 'La estrella vuelve a brillar';
    $('final-texto').textContent = 'Villa Acebo celebra la Nochebuena… pero en lo alto del palacio, una pequeña luz azul sigue brillando sola. (Consigue 3 ✨ de Espíritu Navideño para ver el final verdadero.)';
  }
  mostrarPantalla('pantalla-final');
}

/* ---------------------------------------------------------
   BUCLE PRINCIPAL
   --------------------------------------------------------- */
let ultimo = performance.now();
let tTitulo = 0;
function bucle(ahora) {
  const dt = Math.min(0.05, (ahora - ultimo) / 1000);
  ultimo = ahora;

  if (estado.modo === 'titulo') {
    tTitulo += dt;
    cam = 1200 - Math.cos(tTitulo * 0.05) * 1200;  // paseo lento por las islas
    E.escenario.style.setProperty('--cam', cam.toFixed(1));
  } else if (estado.modo === 'juego' && jug && !estado.transicion) {
    if (estado.congelar > 0) {
      estado.congelar -= dt;                     // hit-stop
    } else if (!estado.ocupado) {
      estado.tiempo += dt;
      actualizarJugador(dt);
      enemigos.forEach((e) => actualizarEnemigo(e, dt));
      actualizarJefe(dt);
      actualizarProyectiles(dt);
      actualizarInteractivos();
      comprobarSala();
    }
    actualizarCamara();
  } else if (estado.modo === 'final' && jug) {
    jug.ponerAnim('idle');
  }

  if (jug || otros.length) renderTodo();
  actualizarHud();
  pulsadas.clear();
  requestAnimationFrame(bucle);
}

/* ---------------------------------------------------------
   INICIO
   --------------------------------------------------------- */
// La capa de islas iluminadas es opcional: solo se usa si existe la imagen
const pruebaCapa = new Image();
pruebaCapa.onload = () => { E.capaIluminada.style.backgroundImage = `url(${pruebaCapa.src})`; };
pruebaCapa.src = 'assets/fondos/capa-islas-iluminadas.png';

irAlTitulo();
requestAnimationFrame(bucle);
