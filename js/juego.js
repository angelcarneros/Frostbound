/* =========================================================
   FROSTBOUND · juego.js
   Motor del juego: entidades, combate, enemigos, jefes,
   escenas, objetos y progresión. Lo visual lo hace el CSS:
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
  galletas: $('num-galletas'), cristales: $('num-cristales'), regalos: $('num-regalos'),
  nivel: $('nivel'), exp: $('exp-relleno'),
  hudJefe: $('hud-jefe'), jefeNombre: document.querySelector('.hud__jefe-nombre'),
  jefeRelleno: $('jefe-relleno'), jefeResto: $('jefe-resto'),
  retratoHud: document.querySelector('.hud__retrato'),
  dialogo: $('dialogo'), dRetrato: $('dialogo-retrato'), dNombre: $('dialogo-nombre'),
  dTexto: $('dialogo-texto'), dOpciones: $('dialogo-opciones'),
  aviso: $('aviso-objeto'), avisoIcono: $('aviso-icono'), avisoTitulo: $('aviso-titulo'), avisoTexto: $('aviso-texto'),
  cartel: $('cartel-zona'), cartelTexto: $('cartel-texto'), cartelGrande: $('cartel-grande'),
  fundido: $('fundido'), combo: $('combo'), comboNum: $('combo-num')
};

/* ---------------------------------------------------------
   ESTADO DE LA PARTIDA
   --------------------------------------------------------- */
function estadoInicial() {
  return {
    modo: 'titulo',          // titulo | juego | pausa | menu | derrota | final
    ocupado: false,          // true mientras hay un diálogo o una escena
    transicion: false,
    pv: 100, pvMax: 100, atb: 1,
    nivel: 1, exp: 0, cristales: 0, baston: 0,
    galletas: 0, espiritu: 0, mejora: null,
    regalos: [], diario: [],
    zonas: { pueblo: true }, completas: {},
    flags: {},
    bajas: 0, tiempo: 0,
    congelar: 0, tiempoBala: 0,
    escena: 'pueblo', entrada: 'inicio'
  };
}
let estado = estadoInicial();

let escena = null;           // datos de la escena actual
let jug = null;              // Noel
let jefe = null;
let enemigos = [];
let proyectiles = [];
let interactivos = [];
let recogibles = [];
let otros = [];              // NPCs y decorado animado
let cam = 0;
let camForzada = null;       // cámara controlada por una cinemática

const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
// Ruta absoluta: las url() dentro de variables CSS se resolverían desde la carpeta css/
const ruta = (rel) => new URL(rel, document.baseURI).href;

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
   ENTRADA: teclado (el mando se traduce a lo mismo en interfaz.js)
   --------------------------------------------------------- */
const MAPA = {
  KeyW: 'arriba', ArrowUp: 'arriba', KeyS: 'abajo', ArrowDown: 'abajo',
  KeyA: 'izq', ArrowLeft: 'izq', KeyD: 'der', ArrowRight: 'der',
  Space: 'saltar', KeyK: 'saltar', KeyJ: 'atacar', KeyL: 'esquivar', ShiftLeft: 'esquivar',
  Digit1: 'magia', Numpad1: 'magia', Digit2: 'galleta', Numpad2: 'galleta', Digit3: 'ventisca', Numpad3: 'ventisca',
  KeyE: 'usar', Enter: 'usar', KeyP: 'pausa', Escape: 'pausa', KeyI: 'inventario', Tab: 'inventario'
};
const teclas = new Set();
const pulsadas = new Set();
let oyenteDialogo = null;     // recibe las teclas mientras hay un diálogo abierto

/* Punto único de entrada para teclado y mando */
function pulsar(acc) {
  if (manejarMenus(acc)) return;
  if (oyenteDialogo) { oyenteDialogo(acc); return; }
  teclas.add(acc);
  pulsadas.add(acc);
}
function soltar(acc) { teclas.delete(acc); }

addEventListener('keydown', (ev) => {
  const acc = MAPA[ev.code];
  if (!acc) return;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(ev.code)) ev.preventDefault();
  if (ev.repeat) return;
  pulsar(acc);
});
addEventListener('keyup', (ev) => { const acc = MAPA[ev.code]; if (acc) soltar(acc); });
addEventListener('blur', () => teclas.clear());

/* ---------------------------------------------------------
   ENTIDADES: un div con sombra + cuerpo (aura + sprite)
   --------------------------------------------------------- */
class Ent {
  constructor(tipo, x, y, opt = {}) {
    this.tipo = tipo;
    this.def = SPRITES[tipo];
    this.x = x; this.y = y; this.z = opt.z || 0; this.zBase = opt.z || 0;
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
    this.aura = document.createElement('div');
    this.aura.className = 'aura';
    this.sprite = document.createElement('div');
    this.sprite.className = 'sprite';
    this.cabeza = document.createElement('div');
    this.cabeza.style.position = 'absolute';
    this.cabeza.style.left = '0';
    this.cuerpo.append(this.aura, this.sprite);
    this.el.append(this.sombra, this.cuerpo, this.cabeza);
    E.entidades.append(this.el);

    this.anim = null;
    this.ponerAnim(opt.anim || 'idle');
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
  if (ms) setTimeout(() => el.remove(), ms);
  return el;
}
function numero(texto, x, y, clase = '') {
  const el = fx('num ' + clase, x + rand(-8, 8), y, 900);
  el.textContent = texto;
}
function temblor(fuerte = false) {
  const c = fuerte === 'leve' ? 'temblor-leve' : fuerte ? 'temblor-fuerte' : 'temblor';
  E.mundo.classList.remove('temblor', 'temblor-fuerte', 'temblor-leve');
  void E.mundo.offsetWidth;
  E.mundo.classList.add(c);
}
function alturaCabeza(ent) { return ent.y - ent.z - ent.def.h * ent.escalaActual() * 0.75; }
function mostrarCartel(texto) {
  E.cartelTexto.textContent = texto;
  E.cartel.classList.remove('visible');
  void E.cartel.offsetWidth;
  E.cartel.classList.add('visible');
}
function cartelGrande(texto, sub, clase) {
  const c = E.cartelGrande;
  c.className = 'cartel-grande ' + clase;
  c.innerHTML = `${texto}<small>${sub || ''}</small>`;
  void c.offsetWidth;
  c.classList.add('visible');
}

/* ---------------------------------------------------------
   ESCENAS
   --------------------------------------------------------- */
function limpiarEscena() {
  [E.decorado, E.entidades, E.efectos, E.luces].forEach((c) => (c.innerHTML = ''));
  enemigos = []; proyectiles = []; interactivos = []; recogibles = []; otros = [];
  jug = null; jefe = null;
  E.hudJefe.hidden = true;
  camForzada = null;
}

function construirEscena(nombre) {
  limpiarEscena();
  escena = { ...ESCENAS[nombre], id: nombre, oleada: 0, limpia: !!estado.flags['limpia-' + nombre], arena: null };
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
  (escena.regalos || []).forEach(([id, x, y], i) => {
    if (!estado.regalos.includes(id)) crearRecogible('regalo', x, y, { id, verde: i % 2 === 1 });
  });
  (escena.cristales || []).forEach(([x, y], i) => {
    const id = `${nombre}-c${i}`;
    if (!estado.flags[id]) crearRecogible('cristal', x, y, { id, valor: 2 });
  });
  MONTAJE[nombre]?.();
}

function crearJugador(entrada) {
  const [x, y] = escena.entradas[entrada] || Object.values(escena.entradas)[0];
  jug = new Ent('noel', x, y, { sombra: 70 });
  Object.assign(jug, { accion: null, inv: 0, dashCd: 0, fantasmaT: 0, bonus: false });
  aplicarBaston();
}

/* Brillo del bastón según su nivel de mejora */
function aplicarBaston() {
  if (!jug) return;
  jug.el.classList.remove('baston-2', 'baston-3', 'baston-4');
  if (estado.baston > 0) jug.el.classList.add('baston-' + (estado.baston + 1));
  E.escenario.style.setProperty('--color-baston', BASTON[estado.baston].color);
}

/* Puntos con los que se puede interactuar (NPCs, puertas, cofres) */
function interactivo({ x, y, texto, accion, ent = null, burbuja = null, radio = 70, dy = 50, visible = () => true, altura = 90 }) {
  let cabeza = ent?.cabeza;
  if (!ent) {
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
    cabeza.append(bur);
  }
  const obj = { x, y, ent, accion, radio, dy, visible, ind, bur };
  interactivos.push(obj);
  return obj;
}

function puertaSalida(destino, entrada) {
  const salir = () => cambiarEscena(destino, entrada);
  interactivo({ x: 85, y: 410, texto: 'Salir', altura: 175, radio: 120, dy: 110, accion: salir });
  escena.salidaAuto = salir;
}

/* Objetos que se recogen al pasar por encima */
function crearRecogible(tipo, x, y, opt = {}) {
  const el = document.createElement('div');
  el.className = 'recogible';
  el.style.transform = `translate(${x}px, ${y}px)`;
  el.style.zIndex = Math.round(y);
  const brillo = document.createElement('i');
  brillo.className = 'brillo-suelo';
  const cosa = document.createElement('div');
  if (tipo === 'regalo') cosa.className = 'regalo' + (opt.verde ? ' verde' : '');
  else if (tipo === 'cristal') cosa.className = 'cristal';
  else { cosa.className = 'icono-suelo'; cosa.style.backgroundPosition = `${-(opt.icono || 0) * 40}px 0`; }
  cosa.style.animationDelay = -rand(0, 1.6) + 's';
  el.append(brillo, cosa);
  E.entidades.append(el);
  const r = { tipo, x, y, el, ...opt };
  recogibles.push(r);
  return r;
}

const MONTAJE = {
  pueblo() {
    interactivo({ x: 525, y: 306, texto: 'Entrar', altura: 95, accion: () => cambiarEscena('casa', 'puerta') });
    interactivo({ x: 1540, y: 306, texto: 'Entrar', altura: 95, accion: () => cambiarEscena('taller', 'puerta') });

    const pip = new Ent('pip', 1965, 312, { dir: -1, sombra: 40 });
    otros.push(pip);
    interactivo({
      x: 1965, y: 312, ent: pip, texto: 'Hablar',
      burbuja: estado.flags.trineoEncontrado && !estado.flags.trineoDevuelto ? '¿¡Eso es mi trineo!?' : '¡Noel! ¡NOEL!',
      accion: () => GUION.pip()
    });

    const cofre = new Ent('cofre', 2585, 318, { sombra: 60, claseIdle: 'quieto' });
    if (estado.flags.cofreAbierto) cofre.ponerAnim('idle', { una: true, dur: 0.01, forzar: true });
    else cofre.sprite.style.animationPlayState = 'paused';
    otros.push(cofre);
    interactivo({
      x: 2585, y: 318, ent: cofre, texto: 'Abrir', visible: () => !estado.flags.cofreAbierto,
      accion: () => { cofre.sprite.style.animationPlayState = ''; return GUION.cofre(cofre); }
    });

    interactivo({
      x: 3245, y: 312, texto: 'Viajar', altura: 110,
      accion: async () => {
        if (!estado.zonas.bosque) { await di('noel', 0, 'Antes de irme debería hablar con la abuela. Su panadería es la primera casa.'); return; }
        abrirMapa();
      }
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
    interactivo({
      x: 620, y: 440, ent: bram, radio: 90, texto: estado.flags.bramHablado ? 'Mejorar' : 'Hablar',
      burbuja: '¡Eh, chaval! ¿Ese es el bastón de tu abuelo?', accion: () => GUION.bram()
    });
    puertaSalida('pueblo', 'taller');
  },

  bosque() {
    interactivo({ x: 70, y: 312, texto: 'Viajar', altura: 100, radio: 60, accion: () => abrirMapa() });
    interactivo({ x: 2065, y: 306, texto: 'Entrar', altura: 110, accion: () => cambiarEscena('mina1', 'inicio') });
    if (!estado.diario.includes(1)) crearRecogible('pagina', 1770, 318, { pagina: 1, icono: ICONO.pagina });
    if (!estado.flags.trineoEncontrado) {
      const t = crearRecogible('trineo', 1530, 322, { icono: ICONO.cascanueces });
      t.el.lastChild.className = 'trineo-suelo';
      t.el.lastChild.textContent = '🛷';
    }
  },

  mina1() {
    interactivo({ x: 60, y: 450, texto: 'Salir', altura: 160, radio: 70, dy: 90, accion: () => cambiarEscena('bosque', 'mina') });
    interactivo({ x: 900, y: 440, texto: 'Avanzar', altura: 160, radio: 80, dy: 90, visible: () => escena.limpia, accion: () => cambiarEscena('mina2', 'inicio') });
    if (!estado.diario.includes(2)) crearRecogible('pagina', 330, 470, { pagina: 2, icono: ICONO.pagina });
  },

  mina2() {
    interactivo({ x: 60, y: 450, texto: 'Volver', altura: 160, radio: 70, dy: 90, accion: () => cambiarEscena('mina1', 'inicio') });
    if (estado.flags.generalLiberado) {
      const g = new Ent('cascanueces', 640, 455, { dir: -1, sombra: 100, claseIdle: 'quieto' });
      g.ponerAnim('derrota', { una: true, dur: 0.01, forzar: true });
      otros.push(g);
      interactivo({ x: 640, y: 455, ent: g, radio: 100, dy: 90, texto: 'Hablar', accion: () => di('cascanueces', 2, '¡Gracias, guardián! Este año, por fin, llegaré al palacio.') });
    } else {
      crearJefe('cascanueces', 740, 455);
    }
  },

  palacio1() { montarSala(); },
  palacio2() { montarSala(); },
  palacio3() { montarSala(); },
  mina1Sala() {},

  trono() { crearJefe('frostking', 760, 455); jefe.ponerAnim('provocar'); },

  final() {
    const verdadero = estado.final === 'verdadero';
    [['mara', 2640, 316, 1], ['bram', 2880, 314, -1], ['pip', 2960, 320, -1]]
      .forEach(([t, x, y, d]) => otros.push(new Ent(t, x, y, { dir: d, sombra: 50 })));
    if (verdadero) {
      otros.push(new Ent('frostking', 3080, 318, { dir: -1, esc: 0.42, sombra: 90 }));
      if (estado.flags.generalLiberado) {
        const g = new Ent('cascanueces', 2560, 318, { dir: 1, esc: 0.5, sombra: 50, claseIdle: 'quieto' });
        g.ponerAnim('derrota', { una: true, dur: 0.01, forzar: true });
        otros.push(g);
      }
    }
  },

  epilogo() {
    const g = new Ent('gloomling', 560, 402, { dir: -1, sombra: 50, claseIdle: 'flota', z: 6 });
    otros.push(g);
    crearRecogible('pagina', 500, 404, { icono: ICONO.galleta });
  }
};

function montarSala() {
  interactivo({
    x: 880, y: 445, texto: 'Avanzar', altura: 150, radio: 80,
    visible: () => escena.limpia,
    accion: () => cambiarEscena(escena.siguiente, 'inicio')
  });
}

function crearJefe(tipo, x, y) {
  const d = ENEMIGOS[tipo];
  jefe = new Ent(tipo, x, y, { dir: -1, sombra: d.sombra, claseIdle: 'respira', esc: tipo === 'frostking' ? 1.35 : 1.15 });
  Object.assign(jefe, { pv: d.pv, pvMax: d.pv, modo: 'intro', t: 0, fase: 1, ciclo: 0, esJefe: true, radio: tipo === 'frostking' ? 55 : 40 });
  enemigos.push(jefe);
}

async function cambiarEscena(nombre, entrada) {
  if (estado.transicion) return;
  estado.transicion = true;
  E.fundido.classList.add('activo');
  await esperar(460);
  construirEscena(nombre);
  estado.escena = nombre;
  estado.entrada = entrada;
  crearJugador(entrada);
  actualizarCamara(true);
  renderTodo();
  if (!['final', 'epilogo'].includes(nombre)) guardarPartida();
  await esperar(60);
  E.fundido.classList.remove('activo');
  if (escena.nombre) mostrarCartel(escena.nombre);
  await esperar(300);
  estado.transicion = false;
  setTimeout(() => alEntrar[nombre]?.(), 50);   // después de cerrar el diálogo anterior
}

const alEntrar = {
  bosque: () => { if (!estado.flags.vistoBosque) { estado.flags.vistoBosque = true; ejecutar(GUION.llegadaBosque); } },
  mina1() {
    estado.zonas.minas = true;
    if (!estado.flags.vistaMina) { estado.flags.vistaMina = true; empezarSala(GUION.llegadaMina); }
    else if (!escena.limpia) empezarSala(null);
  },
  async mina2() {
    if (estado.flags.generalLiberado) return;
    if (!estado.flags.vistoGeneral) { estado.flags.vistoGeneral = true; await ejecutar(GUION.generalIntro); }
    await empezarJefe('GENERAL CASCANUECES', 'El regalo olvidado');
  },
  palacio1: () => empezarSala(estado.flags.vistoPalacio ? null : (estado.flags.vistoPalacio = true, GUION.llegadaPalacio)),
  palacio2: () => empezarSala(GUION.sala2),
  palacio3: () => empezarSala(GUION.sala3),
  async trono() {
    if (!estado.flags.jefeVisto) {
      estado.flags.jefeVisto = true;
      await ejecutar(async () => { await esperar(900); await GUION.jefeIntro(); });
    }
    await empezarJefe('FROST KING', 'Guardián del Invierno');
    E.mundo.classList.add('jefe-activo');
  },
  async final() {
    await esperar(1000);
    await ejecutar(estado.final === 'verdadero' ? GUION.finalVerdadero : GUION.finalNormal);
    if (estado.final === 'verdadero') desbloquearLogro('verdadero');
    mostrarCreditos();
  },
  async epilogo() {
    await esperar(800);
    await ejecutar(() => modoCine(GUION.postCreditos));
    mostrarFinal();
  }
};

async function empezarJefe(nombre, titulo) {
  await tarjetaJefe(nombre, titulo);
  E.jefeNombre.textContent = PERSONAJES[jefe.tipo].nombre;
  E.hudJefe.hidden = false;
  estado.danoEnJefe = false;
  jefe.modo = 'idle'; jefe.t = 1;
  jefe.ponerAnim('idle');
}

async function empezarSala(dialogoSala) {
  if (escena.limpia) return;
  if (dialogoSala && !estado.flags['vista-' + escena.id]) {
    estado.flags['vista-' + escena.id] = true;
    await ejecutar(dialogoSala);
  }
  lanzarOleada();
}

function lanzarOleada(lista = escena.oleadas[escena.oleada], centro = null) {
  lista.forEach((tipo, i) => {
    setTimeout(() => {
      if (!jug || estado.modo !== 'juego') return;
      let x;
      if (centro !== null) x = centro + (i % 2 ? -1 : 1) * rand(240, 340);
      else x = i % 3 === 2 ? 90 : 820 - i * 35;
      const y = rand(escena.suelo[0] + 6, escena.suelo[1] - 6);
      fx('portal-sombra', x, y, 1000);
      crearEnemigo(tipo, x, y);
    }, i * 350);
  });
}

function crearEnemigo(tipo, x, y) {
  const d = ENEMIGOS[tipo];
  const vuela = tipo === 'murcielago';
  const e = new Ent(tipo, x, y, {
    dir: -1, sombra: d.sombra, z: tipo === 'gloomling' ? 6 : vuela ? 70 : 0,
    claseIdle: tipo === 'gloomling' ? 'flota' : vuela ? 'quieto' : 'respira'
  });
  Object.assign(e, { pv: d.pv * (opciones.facil ? 0.8 : 1), pvMax: d.pv * (opciones.facil ? 0.8 : 1), modo: 'mover', t: 0, cd: rand(0.6, 1.4), aturdido: 0, radio: tipo === 'lobo' ? 30 : 18, fase: 0 });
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
    if (E.dRetrato.dataset.quien !== quien) {
      E.dRetrato.dataset.quien = quien;
      E.dRetrato.style.animation = 'none'; void E.dRetrato.offsetWidth; E.dRetrato.style.animation = '';
    }
  }
  E.dOpciones.innerHTML = '';
}

function escribir(destino, texto, alTerminar, conSonido = true) {
  let i = 0;
  const vel = [22, 10, 0][opciones.texto] ?? 22;
  destino.textContent = '';
  destino.classList.add('escribiendo');
  E.dialogo.classList.add('escribiendo');
  let id = null;
  function terminar() {
    clearInterval(id);
    destino.textContent = texto;
    destino.classList.remove('escribiendo');
    E.dialogo.classList.remove('escribiendo');
    escritura = null;
    alTerminar();
  }
  escritura = { completar: terminar };
  if (vel === 0) { terminar(); return; }
  id = setInterval(() => {
    i += 1;
    destino.textContent = texto.slice(0, i);
    if (conSonido && i % 3 === 0 && texto[i] !== ' ') sonido('letra');
    if (i >= texto.length) terminar();
  }, vel);
}

function esperarConfirmar(resolver, extra = () => {}) {
  oyenteDialogo = (acc) => {
    if (acc === 'usar' || acc === 'saltar' || acc === 'atacar') { oyenteDialogo = null; extra(); resolver(); }
  };
}

function di(quien, expr, texto) {
  return new Promise((resolver) => {
    mostrarCaja(quien, expr);
    oyenteDialogo = (acc) => { if ((acc === 'usar' || acc === 'saltar') && escritura) escritura.completar(); };
    escribir(E.dTexto, texto, () => esperarConfirmar(resolver));
  });
}
const narrar = (texto) => di(null, 0, texto);

function elegir(opcionesLista) {
  return new Promise((resolver) => {
    E.dialogo.classList.add('esperando-opcion');
    let sel = 0;
    const lis = opcionesLista.map((op, i) => {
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
    const fin = (i) => { sonido('blip'); oyenteDialogo = null; E.dialogo.classList.remove('esperando-opcion'); E.dOpciones.innerHTML = ''; resolver(i); };
    marcar(0);
    oyenteDialogo = (acc) => {
      if (acc === 'arriba') { marcar((sel - 1 + lis.length) % lis.length); sonido('letra'); }
      if (acc === 'abajo') { marcar((sel + 1) % lis.length); sonido('letra'); }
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

/* Ventana de "¡Objeto conseguido!" con el icono del objeto */
function darObjeto(icono, titulo, texto) {
  return new Promise((resolver) => {
    sonido('objeto');
    if (typeof icono === 'string') { E.avisoIcono.textContent = icono; E.avisoIcono.classList.add('emoji'); }
    else { E.avisoIcono.textContent = ''; E.avisoIcono.classList.remove('emoji'); E.avisoIcono.style.backgroundPosition = `${-icono * 96}px 0`; }
    E.avisoTitulo.textContent = titulo;
    E.avisoTexto.textContent = texto ? ' ' + texto : '';
    E.aviso.hidden = false;
    E.aviso.style.animation = 'none'; void E.aviso.offsetWidth; E.aviso.style.animation = '';
    setTimeout(() => esperarConfirmar(resolver, () => (E.aviso.hidden = true)), 350);
  });
}

function darGalletas(n) { estado.galletas += n; }

function ganarEspiritu(motivo, n = 1) {
  for (let k = 0; k < n; k++) {
    estado.espiritu = Math.min(ESPIRITU_MAX, estado.espiritu + 1);
    const i = E.espiritu[estado.espiritu - 1];
    if (i) { i.classList.remove('nuevo'); void i.offsetWidth; i.classList.add('nuevo'); }
  }
  sonido('espiritu');
  aviso('✨', 'Espíritu Navideño +' + n, motivo);
}

function sumarDiario(n) {
  if (!estado.diario.includes(n)) estado.diario.push(n);
  if (estado.diario.length >= 3) desbloquearLogro('diario');
}

function desbloquearZona(z) {
  if (estado.zonas[z]) return;
  estado.zonas[z] = true;
  estado.zonaNueva = z;
}

/* Ejecuta una escena con diálogo: el juego queda en pausa mientras dura */
async function ejecutar(fn) {
  estado.ocupado = true;
  teclas.clear();
  interactivos.forEach((it) => { it.ind.classList.remove('visible'); it.bur?.classList.remove('visible'); });
  if (jug && (!jug.accion || jug.accion.tipo === 'salto')) { jug.accion = null; jug.z = 0; jug.vz = 0; jug.ponerAnim('idle'); }
  try { return await fn(); }
  finally { cerrarDialogo(); estado.ocupado = false; teclas.clear(); }
}

/* ---------------------------------------------------------
   PROGRESIÓN: experiencia, niveles, cristales y bastón
   --------------------------------------------------------- */
function ganarExp(n) {
  estado.exp += n;
  while (estado.nivel < EXP_NIVEL.length && estado.exp >= EXP_NIVEL[estado.nivel]) subirNivel();
}

function subirNivel() {
  estado.nivel += 1;
  estado.pvMax += 12;
  estado.pv = estado.pvMax;
  cartelGrande('¡LEVEL UP!', `Nivel ${estado.nivel} · PV +12 · Ataque +8%`, 'nivel');
  sonido('nivel');
  if (jug) {
    fx('anillo-cura', jug.x, jug.y, 900, { borderColor: '#ffd45c', boxShadow: '0 0 14px #ffd45c' });
    fx('pilar-luz', jug.x, jug.y - 540, 1800, { '--color-baston': '#ffd45c' });
  }
  if (estado.nivel >= 5) desbloquearLogro('nivel5');
}

function danoBase(mult = 1) {
  return 12 * (1 + 0.08 * (estado.nivel - 1)) * BASTON[estado.baston].mult * (estado.mejora === 'dano' ? 1.25 : 1) * (opciones.facil ? 1.25 : 1) * mult;
}

/* Menú del taller de Bram */
async function menuMejoras() {
  const sig = estado.baston + 1;
  if (sig >= BASTON.length) { await di('bram', 1, 'Ese bastón ya es la mejor pieza que he hecho nunca. ¡Brilla más que la estrella!'); return; }
  const m = BASTON[sig];
  await di('bram', 0, `Puedo convertirlo en «${m.nombre}». Necesito ${m.coste} Cristales de aurora. Tienes ${estado.cristales}.`);
  const o = await elegir([
    { texto: `Mejorar el bastón (${m.coste} cristales)`, marca: `daño ×${m.mult}` },
    { texto: 'Ahora no, gracias.' }
  ]);
  if (o !== 0) { await di('bram', 1, '¡Aquí estaré, chaval!'); return; }
  if (estado.cristales < m.coste) { await di('bram', 2, `Te faltan ${m.coste - estado.cristales} cristales. Los sueltan los bichos del frío y brillan en las minas.`); return; }
  estado.cristales -= m.coste;
  await di('bram', 1, '¡Allá vamos! Sujétalo fuerte…');
  cerrarDialogo();
  await ceremoniaMejora(sig);
  await di('bram', 1, `¡Mira cómo brilla! «${m.nombre}». Tu abuelo estaría orgulloso.`);
}

async function ceremoniaMejora(nivel) {
  estado.baston = nivel;
  E.escenario.style.setProperty('--color-baston', BASTON[nivel].color);
  jug.ponerAnim('magia', { una: true, forzar: true, dur: 0.9 });
  sonido('mejora');
  fx('pilar-luz', jug.x, jug.y - 540, 1800);
  for (let i = 0; i < 16; i++) {
    setTimeout(() => fx('chispa-baston', jug.x + rand(-40, 40), jug.y - rand(20, 140), 1000, { '--x': rand(-30, 30) + 'px' }), i * 60);
  }
  await esperar(700);
  const d = document.createElement('div'); d.className = 'destello-blanco'; E.escenario.append(d); setTimeout(() => d.remove(), 1000);
  aplicarBaston();
  cartelGrande(BASTON[nivel].nombre.toUpperCase(), `Daño ×${BASTON[nivel].mult}`, 'mejora');
  if (nivel === BASTON.length - 1) desbloquearLogro('baston4');
  await esperar(1400);
  jug.ponerAnim('idle');
}

/* ---------------------------------------------------------
   JUGADOR
   --------------------------------------------------------- */
const VEL_X = 210, VEL_Y = 120, SALTO = 440, GRAVEDAD = 1400;
const COMBO = [
  { dur: 0.34, golpe: 0.12, mult: 1,    tajo: '' },
  { dur: 0.34, golpe: 0.12, mult: 1.15, tajo: ' tajo--2' },
  { dur: 0.5,  golpe: 0.2,  mult: 1.8,  tajo: ' tajo--3' }
];

function empezarAtaque(n) {
  const c = COMBO[n];
  jug.accion = { tipo: 'ataque', n, t: 0, dur: c.dur, golpeo: false, cola: false };
  jug.ponerAnim('ataque', { una: true, forzar: true, dur: c.dur });
}

function actualizarJugador(dt) {
  const j = jug;
  if (estado.pv <= 0) return;
  j.inv = Math.max(0, j.inv - dt);
  j.dashCd = Math.max(0, j.dashCd - dt);
  j.el.classList.toggle('invulnerable', j.inv > 0 && j.accion?.tipo !== 'dash');

  estado.atb = Math.min(3, estado.atb + dt * 0.1 * (estado.mejora === 'atb' ? 1.4 : 1) * (opciones.facil ? 1.3 : 1));
  j.el.classList.toggle('atb-lleno', estado.atb >= 3);

  const a = j.accion;
  const libre = !a || a.tipo === 'salto';

  // --- Acciones nuevas ---
  if (pulsadas.has('galleta')) comerGalleta();
  if (pulsadas.has('esquivar') && j.dashCd <= 0 && (!a || ['salto', 'ataque', 'aereo'].includes(a.tipo))) {
    j.accion = { tipo: 'dash', t: 0, dur: 0.26 };
    j.inv = Math.max(j.inv, 0.32);
    j.dashCd = estado.flags.cascabel ? 0.45 : 0.8;
    j.ponerAnim('dash', { una: true, forzar: true });
    sonido('aire');
  } else if (pulsadas.has('atacar')) {
    if (j.z > 0 && (!a || a.tipo === 'salto')) {
      j.accion = { tipo: 'aereo', t: 0, dur: 0.36, golpeo: false };
      j.vz = Math.max(j.vz, 140);
      j.ponerAnim('ataque', { una: true, forzar: true, dur: 0.36 });
    } else if (a?.tipo === 'ataque' && a.n < 2 && a.t > 0.1) {
      a.cola = true;                                  // encadena el siguiente golpe
    } else if (!a) {
      empezarAtaque(0);
    }
  } else if (pulsadas.has('magia') && libre && j.z === 0) {
    if (estado.atb >= 1) {
      estado.atb -= 1;
      j.accion = { tipo: 'magia', t: 0, dur: 0.55, lanzada: false };
      j.ponerAnim('magia', { una: true, forzar: true });
    } else numero('¡Sin ATB!', j.x, alturaCabeza(j));
  } else if (pulsadas.has('ventisca') && libre && j.z === 0) {
    if (!estado.flags.ventisca) numero('Aún no conoces esta magia', j.x, alturaCabeza(j));
    else if (estado.atb >= 2) {
      estado.atb -= 2;
      j.accion = { tipo: 'ventisca', t: 0, dur: 0.6, lanzada: false };
      j.ponerAnim('magia', { una: true, forzar: true, dur: 0.6 });
    } else numero('¡Necesitas 2 ATB!', j.x, alturaCabeza(j));
  } else if (pulsadas.has('saltar') && j.z === 0 && !a) {
    j.vz = SALTO;
    j.accion = { tipo: 'salto', t: 0, dur: 99 };
    j.ponerAnim('salto', { una: true, forzar: true, dur: 0.72 });
  }

  // --- Movimiento ---
  const mx = (teclas.has('der') ? 1 : 0) - (teclas.has('izq') ? 1 : 0);
  const my = (teclas.has('abajo') ? 1 : 0) - (teclas.has('arriba') ? 1 : 0);
  const acc = j.accion;
  const frena = acc && ['ataque', 'magia', 'ventisca', 'herido'].includes(acc.tipo);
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
      if (j.accion && ['salto', 'aereo'].includes(j.accion.tipo)) j.accion = null;
    }
  }

  // --- Avance de la acción en curso ---
  if (acc) {
    acc.t += dt;
    if (acc.tipo === 'ataque' && !acc.golpeo && acc.t >= COMBO[acc.n].golpe) { acc.golpeo = true; golpeJugador(acc.n); }
    if (acc.tipo === 'aereo' && !acc.golpeo && acc.t >= 0.12) { acc.golpeo = true; golpeJugador('aereo'); }
    if (acc.tipo === 'magia' && !acc.lanzada && acc.t >= 0.32) { acc.lanzada = true; lanzarEstrella(); }
    if (acc.tipo === 'ventisca' && !acc.lanzada && acc.t >= 0.3) { acc.lanzada = true; lanzarVentisca(); }
    if (acc.t >= acc.dur && j.accion === acc) {
      if (acc.tipo === 'ataque' && acc.cola) empezarAtaque(acc.n + 1);
      else j.accion = j.z > 0 ? { tipo: 'salto', t: 0, dur: 99 } : null;
    }
  }

  // --- Límites del suelo, del mundo y de la zona de combate ---
  const [x0, x1] = escena.arena ? [escena.arena.x0 + 30, escena.arena.x1 - 30] : [40, escena.ancho - 40];
  j.x = clamp(j.x, x0, x1);
  j.y = clamp(j.y, escena.suelo[0], escena.suelo[1]);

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
  curar(40);
}
function curar(n) {
  const cura = Math.min(n, estado.pvMax - estado.pv);
  estado.pv += cura;
  if (!jug) return;
  jug.clase('curandose', 900);
  fx('anillo-cura', jug.x, jug.y, 900);
  for (let i = 0; i < 8; i++) {
    const p = fx('particula', jug.x + rand(-30, 30), jug.y - rand(10, 60), 1300, { '--d': (i * 0.07) + 's', '--x': rand(-12, 12) + 'px' });
    p.textContent = i % 2 ? '✦' : '+';
  }
  numero('+' + cura, jug.x, alturaCabeza(jug), 'num--cura');
  sonido('cura');
}

function golpeJugador(n) {
  const j = jug;
  const aereo = n === 'aereo';
  const c = aereo ? { mult: 1.3, tajo: ' tajo--aereo' } : COMBO[n];
  const sc = escena.escala;
  const alcance = (n === 2 ? 120 : 100) * sc;
  if (!aereo) j.x += j.dir * 14;                     // pequeño paso hacia delante
  fx('tajo' + c.tajo + (j.dir < 0 ? ' izq' : ''), j.x + j.dir * 45 * sc, j.y - j.z - 55 * sc, 280);
  let acierto = false;
  enemigos.forEach((e) => {
    if (e.pv <= 0) return;
    const dx = (e.x - j.x) * j.dir;
    const dy = Math.abs(e.y - j.y);
    const dz = Math.abs((e.z + 20) - j.z);
    if (dx > -20 && dx < alcance + e.radio && dy < 28 + (e.esJefe ? 18 : 0) && dz < (aereo ? 110 : 95)) {
      let mult = c.mult;
      let critico = Math.random() < 0.15;
      if (j.bonus) { mult *= 2; critico = true; }
      if (critico) mult *= 1.5;
      danarEnemigo(e, Math.round(danoBase(mult)), j.dir, critico, n === 2 || aereo);
      acierto = true;
    }
  });
  if (acierto) {
    j.bonus = false;
    estado.atb = Math.min(3, estado.atb + 0.15);
    estado.congelar = n === 2 ? 0.13 : 0.08;
    temblor(n === 2 ? false : 'leve');
    sumarCombo();
  } else sonido('aire');
}

function lanzarEstrella() {
  const j = jug;
  sonido('magia');
  const p = {
    tipo: 'estrella', de: 'jugador', x: j.x + j.dir * 50, y: j.y, z: 50 * escena.escala,
    vx: j.dir * 560, vida: 1.6, dano: Math.round(danoBase(2.3)), estelaT: 0
  };
  p.el = fx('proyectil estrella-magica', 0, 0, 0);
  proyectiles.push(p);
}

function lanzarVentisca() {
  const j = jug, sc = escena.escala;
  sonido('ventisca');
  temblor();
  fx('ventisca', j.x, j.y - 30 * sc, 900);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    fx('copo-ventisca', j.x, j.y - 40 * sc, 900, { '--x': Math.cos(a) * 170 + 'px', '--y': Math.sin(a) * 60 + 'px' }).textContent = '❄';
  }
  enemigos.forEach((e) => {
    if (e.pv <= 0) return;
    if (Math.abs(e.x - j.x) < 175 * sc + e.radio && Math.abs(e.y - j.y) < 55 + (e.esJefe ? 20 : 0)) {
      danarEnemigo(e, Math.round(danoBase(2.6)), Math.sign(e.x - j.x) || 1, false, true);
    }
  });
  estado.congelar = 0.1;
}

/* Recibir daño (o activar la esquiva perfecta) */
function danarJugador(dano, desdeX) {
  const j = jug;
  if (!j || estado.pv <= 0 || estado.ocupado) return false;
  if (j.accion?.tipo === 'dash' && j.accion.t < 0.22) { esquivaPerfecta(); return 'perfecta'; }
  if (j.inv > 0) return false;
  dano = Math.round(dano * (opciones.facil ? 0.5 : 1));
  estado.pv = Math.max(0, estado.pv - dano);
  estado.danoEnJefe = true;
  numero('-' + dano, j.x, alturaCabeza(j), 'num--jugador');
  j.clase('golpeado', 450);
  j.inv = 1.0;
  j.x += Math.sign(j.x - desdeX || 1) * 28;
  j.z = 0; j.vz = 0;
  j.accion = { tipo: 'herido', t: 0, dur: 0.35 };
  j.ponerAnim('herido', { una: true, forzar: true });
  E.retratoHud.classList.add('herido');
  setTimeout(() => E.retratoHud.classList.remove('herido'), 600);
  temblor();
  sonido('dano');
  romperCombo();
  if (estado.pv <= 0) derrotaJugador();
  return true;
}

function esquivaPerfecta() {
  if (estado.tiempoBala > 0) return;
  estado.tiempoBala = 1.1;
  jug.bonus = true;
  jug.inv = Math.max(jug.inv, 0.6);
  E.mundo.classList.add('tiempo-bala');
  cartelGrande('¡ESQUIVA PERFECTA!', 'Tu próximo golpe hace el doble de daño', 'perfecta');
  sonido('perfecta');
  desbloquearLogro('perfecta');
}

/* Contador de combo */
let combo = 0, comboT = null;
function sumarCombo() {
  combo += 1;
  clearTimeout(comboT);
  comboT = setTimeout(romperCombo, 1600);
  if (combo >= 2) {
    E.comboNum.textContent = combo;
    E.combo.classList.add('visible');
    E.combo.classList.remove('pop'); void E.combo.offsetWidth; E.combo.classList.add('pop');
  }
  if (combo >= 10) desbloquearLogro('combo10');
}
function romperCombo() { combo = 0; E.combo.classList.remove('visible'); }

/* ---------------------------------------------------------
   ENEMIGOS
   --------------------------------------------------------- */
function danarEnemigo(e, dano, dir, critico = false, lanza = false) {
  e.pv -= dano;
  numero(dano + (critico ? '!' : ''), e.x, alturaCabeza(e), critico ? 'num--critico' : 'num--golpe');
  const cy = e.y - e.z - e.def.h * e.escalaActual() * 0.45;
  fx('chispazo' + (critico ? ' chispazo--critico' : ''), e.x - dir * 10, cy, 300);
  fx('impacto-anillo', e.x - dir * 10, cy, 350);
  for (let i = 0; i < (critico ? 9 : 5); i++) {
    fx('esquirla-golpe', e.x - dir * 10, cy, 450, { '--x': (dir * rand(20, 70)) + 'px', '--y': rand(-50, 30) + 'px', '--r': rand(0, 360) + 'deg' });
  }
  e.clase('impacto', 260);
  mostrarVidaEnemigo(e);
  sonido(critico ? 'critico' : lanza ? 'golpe3' : 'golpe');
  if (!e.esJefe) {
    e.vx = dir * (lanza ? 460 : 340);
    if (lanza && e.tipo !== 'murcielago') e.vz = 320;
    e.aturdido = lanza ? 0.7 : 0.32;
    if (e.modo !== 'mover') { e.modo = 'mover'; e.cd = 0.8; e.el.classList.remove('preparando'); e.ponerAnim('idle'); }
  }
  if (e.pv <= 0) {
    if (e.esJefe) jefeDerrotado();
    else morirEnemigo(e);
  } else if (e.esJefe && e.fase === 1 && e.pv <= e.pvMax / 2) {
    e.fase = 2;
    temblor(true);
    if (e.tipo === 'frostking') ejecutar(GUION.jefeFase2);
    else { mostrarCartel('¡El General llama a sus tropas!'); [150, 820].forEach((x) => { const y = rand(escena.suelo[0], escena.suelo[1]); fx('portal-sombra', x, y, 1000); crearEnemigo('murcielago', x, y); }); }
  }
}

function mostrarVidaEnemigo(e) {
  if (e.esJefe) return;
  if (!e.barra) {
    e.barra = document.createElement('div');
    e.barra.className = 'vida-enemigo';
    e.barra.innerHTML = '<i></i>';
    e.cabeza.append(e.barra);
  }
  e.barra.firstChild.style.width = Math.max(0, e.pv / e.pvMax) * 100 + '%';
  e.barra.classList.add('visible');
  clearTimeout(e.barraT);
  e.barraT = setTimeout(() => e.barra?.classList.remove('visible'), 2200);
}

function morirEnemigo(e) {
  e.pv = 0;
  e.modo = 'muerto';
  estado.bajas += 1;
  const d = ENEMIGOS[e.tipo];
  e.clase(d.muerte);
  sonido('muerte');
  estado.atb = Math.min(3, estado.atb + 0.25);
  ganarExp(d.exp);
  numero('+' + d.exp + ' EXP', e.x, alturaCabeza(e) - 20, 'num--exp');
  for (let i = 0; i < d.cristales; i++) {
    const c = crearRecogible('cristal', e.x + rand(-30, 30), clamp(e.y + rand(-10, 10), escena.suelo[0], escena.suelo[1]), { valor: 1, suelto: true });
    c.el.classList.add('salta');
  }
  setTimeout(() => { e.destruir(); enemigos = enemigos.filter((o) => o !== e); }, 900);
}

function actualizarEnemigo(e, dt) {
  if (e.pv <= 0 || e.esJefe) return;
  e.cd -= dt;
  const j = jug;
  const sc = escena.escala;
  const d = ENEMIGOS[e.tipo];
  const vel = d.vel * (opciones.facil ? 0.85 : 1);

  // Física de los golpes: retroceso y vuelo al ser lanzado
  if (e.vz !== 0 || e.z > e.zBase) {
    if (e.tipo !== 'murcielago') {
      e.vz -= GRAVEDAD * dt;
      e.z += e.vz * dt;
      if (e.z <= e.zBase) { e.z = e.zBase; e.vz = 0; fx('onda', e.x, e.y, 500); }
    }
  }
  if (e.aturdido > 0) {
    e.aturdido -= dt;
    e.x += e.vx * dt;
    e.vx *= 0.88;
    e.x = clamp(e.x, 30, escena.ancho - 30);
    return;
  }
  const lado = Math.sign(e.x - j.x) || 1;
  if (e.modo === 'mover') e.dir = -lado;

  if (e.tipo === 'gloomling') {
    if (e.modo === 'mover') {
      const tx = j.x + lado * 62 * sc;
      moverHacia(e, tx, j.y, vel, dt);
      if (Math.abs(e.x - tx) < 18 && Math.abs(e.y - j.y) < 14 && e.cd <= 0) {
        e.modo = 'atacar'; e.t = 0; e.golpeo = false;
        e.ponerAnim('ataque', { una: true, forzar: true, dur: 0.6 });
      }
    } else if (e.modo === 'atacar') {
      e.t += dt;
      if (!e.golpeo && e.t >= 0.32) {
        e.golpeo = true;
        e.x -= lado * 14;
        if (Math.abs(e.x - j.x) < 95 * sc && Math.abs(e.y - j.y) < 24 && j.z < 50) danarJugador(d.dano, e.x);
      }
      if (e.t >= 0.6) { e.modo = 'mover'; e.cd = rand(1.1, 1.8); e.ponerAnim('idle'); }
    }
  }

  if (e.tipo === 'grimsnow') {
    if (e.modo === 'mover') {
      const tx = clamp(j.x + lado * 290 * sc, 60, escena.ancho - 60);
      moverHacia(e, tx, j.y, vel, dt);
      const dist = Math.abs(e.x - j.x);
      if (e.cd <= 0 && Math.abs(e.y - j.y) < 22 && dist > 120 && dist < 520) {
        e.modo = 'atacar'; e.t = 0; e.lanzo = false;
        e.ponerAnim('ataque', { una: true, forzar: true, dur: 0.8 });
      }
    } else if (e.modo === 'atacar') {
      e.t += dt;
      if (!e.lanzo && e.t >= 0.5) {
        e.lanzo = true;
        const p = { tipo: 'bola', de: 'enemigo', x: e.x + e.dir * 30, y: e.y, z: 55 * sc, vx: e.dir * 310, vida: 3, dano: d.dano };
        p.el = fx('proyectil bola-nieve', 0, 0, 0);
        proyectiles.push(p);
      }
      if (e.t >= 0.8) { e.modo = 'mover'; e.cd = rand(2, 3); e.ponerAnim('idle'); }
    }
  }

  if (e.tipo === 'lobo') {
    if (e.modo === 'mover') {
      const tx = clamp(j.x + lado * 210 * sc, 60, escena.ancho - 60);
      moverHacia(e, tx, j.y, vel, dt);
      const dist = Math.abs(e.x - j.x);
      if (e.cd <= 0 && Math.abs(e.y - j.y) < 16 && dist > 100 && dist < 400) {
        e.modo = 'preparar'; e.t = 0;
        e.el.classList.add('preparando');
        e.ponerAnim('ataque', { una: true, forzar: true, dur: 0.9 });
      }
    } else if (e.modo === 'preparar') {
      e.t += dt;
      if (e.t >= 0.35) { e.modo = 'embestir'; e.t = 0; e.golpeo = false; e.el.classList.remove('preparando'); sonido('aire'); }
    } else if (e.modo === 'embestir') {
      e.t += dt;
      e.x += e.dir * 560 * dt;
      if (Math.floor(e.t * 30) % 2 === 0) fantasma(e);
      if (!e.golpeo && Math.abs(e.x - j.x) < 50 * sc && Math.abs(e.y - j.y) < 22 && j.z < 40) { e.golpeo = true; danarJugador(d.dano, e.x); }
      if (e.t >= 0.4 || e.x < 40 || e.x > escena.ancho - 40) { e.modo = 'mover'; e.cd = rand(1.6, 2.4); e.ponerAnim('idle'); }
    }
  }

  if (e.tipo === 'murcielago') {
    e.t += dt;
    if (e.modo === 'mover') {
      const tx = j.x + lado * 120 * sc;
      moverHacia(e, tx, j.y, vel, dt);
      e.z = e.zBase + Math.sin(e.t * 4) * 8;
      if (e.cd <= 0 && Math.abs(e.x - j.x) < 230 * sc && Math.abs(e.y - j.y) < 30) {
        e.modo = 'preparar'; e.t = 0; e.el.classList.add('preparando');
      }
    } else if (e.modo === 'preparar') {
      e.z += 30 * dt;
      if (e.t >= 0.35) {
        e.modo = 'picado'; e.t = 0; e.golpeo = false; e.el.classList.remove('preparando');
        e.desde = [e.x, e.z]; e.hacia = [j.x, 14];
        e.ponerAnim('ataque', { una: true, forzar: true, dur: 0.5 });
      }
    } else if (e.modo === 'picado') {
      const k = Math.min(1, e.t / 0.45);
      e.x = e.desde[0] + (e.hacia[0] - e.desde[0]) * k;
      e.z = e.desde[1] + (e.hacia[1] - e.desde[1]) * k;
      if (!e.golpeo && e.z < 34 && Math.abs(e.x - j.x) < 38 * sc && Math.abs(e.y - j.y) < 22 && j.z < 50) { e.golpeo = true; danarJugador(d.dano, e.x); }
      if (k >= 1) { e.modo = 'subir'; e.t = 0; e.ponerAnim('idle'); }
    } else if (e.modo === 'subir') {
      e.z += (e.zBase - e.z) * Math.min(1, dt * 4);
      if (e.t >= 0.6) { e.modo = 'mover'; e.cd = rand(1.4, 2.4); }
    }
  }

  // Los enemigos no se amontonan unos encima de otros
  enemigos.forEach((o) => {
    if (o === e || o.pv <= 0 || o.esJefe) return;
    const dx = e.x - o.x, dy = e.y - o.y;
    if (Math.abs(dx) < 40 && Math.abs(dy) < 14) e.x += (Math.sign(dx) || 1) * 40 * dt;
  });
  const [x0, x1] = escena.arena ? [escena.arena.x0 + 20, escena.arena.x1 - 20] : [30, escena.ancho - 30];
  e.x = clamp(e.x, x0, x1);
  e.y = clamp(e.y, escena.suelo[0], escena.suelo[1]);
}

function moverHacia(e, tx, ty, vel, dt) {
  const dx = tx - e.x, dy = ty - e.y;
  if (Math.abs(dx) > 4) e.x += Math.sign(dx) * Math.min(Math.abs(dx), vel * dt);
  if (Math.abs(dy) > 2) e.y += Math.sign(dy) * Math.min(Math.abs(dy), vel * 0.6 * dt);
}

/* ---------------------------------------------------------
   JEFES
   --------------------------------------------------------- */
function actualizarJefe(dt) {
  const b = jefe;
  if (!b || b.modo === 'intro' || b.modo === 'muerto') return;
  if (b.tipo === 'cascanueces') actualizarGeneral(b, dt);
  else actualizarRey(b, dt);
  b.x = clamp(b.x, 80, escena.ancho - 80);
  b.y = clamp(b.y, escena.suelo[0], escena.suelo[1]);
}

function avisoSuelo(x0, ancho, y, t, alto = 64) {
  fx('aviso-suelo', x0, y, t * 1000 + 500, { width: ancho + 'px', height: alto + 'px', marginTop: -alto / 2 + 'px', '--t': t + 's' });
}

/* General Cascanueces: sablazo, carga por la sala y tropas en la fase 2 */
function actualizarGeneral(b, dt) {
  const j = jug;
  const lado = Math.sign(j.x - b.x) || -1;
  const rapido = b.fase === 2 ? 1.35 : 1;
  b.t -= dt * rapido;
  if (b.modo === 'idle') {
    b.dir = lado;
    const dist = Math.abs(j.x - b.x);
    if (dist > 150) b.x += lado * ENEMIGOS.cascanueces.vel * rapido * dt;
    if (Math.abs(j.y - b.y) > 6) b.y += Math.sign(j.y - b.y) * 40 * dt;
    if (b.t <= 0) {
      if (dist < 230 && Math.random() < 0.7) {
        b.modo = 'sable'; b.t = 0.95; b.golpeo = false;
        const x0 = b.dir > 0 ? b.x : b.x - 210;
        b.zona = [x0, x0 + 210];
        avisoSuelo(x0, 210, b.y, 0.5);
        b.ponerAnim('ataque', { una: true, forzar: true, dur: 0.95 });
      } else {
        b.modo = 'preparar'; b.t = 0.7;
        b.el.classList.add('preparando');
        const x0 = b.dir > 0 ? b.x : 60;
        avisoSuelo(x0, b.dir > 0 ? escena.ancho - 60 - b.x : b.x - 60, b.y, 0.7, 40);
      }
    }
  } else if (b.modo === 'sable') {
    if (!b.golpeo && b.t <= 0.45) {
      b.golpeo = true;
      temblor();
      fx('onda', (b.zona[0] + b.zona[1]) / 2, b.y, 600);
      if (j.x > b.zona[0] - 10 && j.x < b.zona[1] + 10 && Math.abs(j.y - b.y) < 44 && j.z < 45) danarJugador(ENEMIGOS.cascanueces.dano, b.x);
    }
    if (b.t <= 0) { b.modo = 'idle'; b.t = 1; b.ponerAnim('idle'); }
  } else if (b.modo === 'preparar') {
    if (b.t <= 0) { b.modo = 'carga'; b.t = 1.2; b.golpeo = false; b.el.classList.remove('preparando'); b.ponerAnim('idle', { forzar: true, dur: 0.3 }); sonido('aire'); }
  } else if (b.modo === 'carga') {
    b.x += b.dir * 620 * dt;
    if (Math.floor(b.t * 20) % 2 === 0) fantasma(b);
    if (!b.golpeo && Math.abs(b.x - j.x) < 60 && Math.abs(b.y - j.y) < 34 && j.z < 50) { b.golpeo = true; danarJugador(ENEMIGOS.cascanueces.dano, b.x); }
    if (b.x <= 90 || b.x >= escena.ancho - 90 || b.t <= 0) {
      temblor(true);
      fx('onda', b.x, b.y, 600);
      b.modo = 'aturdido'; b.t = 1.4;             // se choca contra la pared: ¡momento de atacar!
      numero('¡Aturdido!', b.x, alturaCabeza(b), 'num--critico');
    }
  } else if (b.modo === 'aturdido') {
    if (b.t <= 0) { b.modo = 'idle'; b.t = 0.6; b.ponerAnim('idle'); }
  }
}

/* Frost King: golpe al suelo, esquirlas, provocaciones e invocaciones */
function actualizarRey(b, dt) {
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
      if (b.ciclo % 4 === 0) { b.modo = 'provocar'; b.t = 1.6; b.ponerAnim('provocar', { forzar: true }); }
      else if (dist < 260 && Math.random() < 0.75) empezarGolpe();
      else { b.modo = 'invocar'; b.t = 1.1; b.lanzo = false; b.ponerAnim('invocar', { una: true, forzar: true }); }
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
        p.el = fx('proyectil esquirla' + (b.dir < 0 ? ' izq' : ''), 0, 0, 0);
        proyectiles.push(p);
      }
      if (b.fase === 2 && enemigos.filter((e) => !e.esJefe && e.pv > 0).length < 3) {
        [120, 840].forEach((x) => { const y = rand(s0 + 10, s1 - 10); fx('portal-sombra', x, y, 1000); crearEnemigo('gloomling', x, y); });
      }
    }
    if (b.t <= 0) volverIdle(b.fase === 2 ? 0.9 : 1.4);
  }
}

function empezarGolpe() {
  const b = jefe;
  b.modo = 'golpe'; b.t = 1.05; b.golpeo = false;
  const x0 = b.dir > 0 ? b.x + 10 : b.x - 270;
  b.zona = [x0, x0 + 260];
  avisoSuelo(x0, 260, b.y, 0.57);
  b.ponerAnim('ataque', { una: true, forzar: true, dur: 1.05 });
}
function volverIdle(t) { jefe.modo = 'idle'; jefe.t = t; jefe.ponerAnim('idle'); }

function jefeDerrotado() {
  const b = jefe;
  b.pv = 0; b.modo = 'muerto';
  b.el.classList.remove('preparando');
  estado.bajas += 1;
  temblor(true);
  sonido('jefe');
  if (!estado.danoEnJefe) desbloquearLogro('sindano');
  b.ponerAnim('derrota', { una: true, forzar: true, dur: 2.2 });
  enemigos.filter((e) => !e.esJefe && e.pv > 0).forEach(morirEnemigo);
  proyectiles.forEach((p) => p.el.remove()); proyectiles = [];
  E.mundo.classList.remove('jefe-activo');
  const d = ENEMIGOS[b.tipo];
  if (d.exp) ganarExp(d.exp);
  for (let i = 0; i < d.cristales; i++) crearRecogible('cristal', b.x + rand(-80, 80), rand(escena.suelo[0], escena.suelo[1]), { valor: 1, suelto: true });
  setTimeout(async () => {
    E.hudJefe.hidden = true;
    if (b.tipo === 'cascanueces') {
      await ejecutar(GUION.generalDerrota);
      estado.flags.generalLiberado = true;
      estado.completas.minas = true;
      desbloquearLogro('cascanueces');
      desbloquearZona('palacio');
      guardarPartida();
      abrirMapa();
    } else {
      const tipo = await ejecutar(GUION.jefeDerrota);
      terminarJuego(tipo);
    }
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
        const r = danarJugador(p.dano, p.x - p.vx);
        if (r !== false) { fx('chispazo', p.x, p.y - p.z, 260); vivo = false; }
      }
    }
    if (!vivo) p.el.remove();
    return vivo;
  });
}

/* ---------------------------------------------------------
   OBJETOS, INTERACTIVOS Y ZONAS DE COMBATE
   --------------------------------------------------------- */
function actualizarRecogibles(dt) {
  recogibles = recogibles.filter((r) => {
    if (r.suelto) {                                     // los cristales sueltos van hacia Noel
      const dx = jug.x - r.x, dy = jug.y - r.y;
      if (Math.abs(dx) < 140 && Math.abs(dy) < 60) { r.x += dx * Math.min(1, dt * 6); r.y += dy * Math.min(1, dt * 6); }
      r.el.style.transform = `translate(${r.x}px, ${r.y}px)`;
    }
    if (Math.abs(jug.x - r.x) < 30 && Math.abs(jug.y - r.y) < 26 && jug.z < 40) {
      recoger(r);
      return false;
    }
    return true;
  });
}

function recoger(r) {
  r.el.classList.add('recogido');
  setTimeout(() => r.el.remove(), 500);
  if (r.tipo === 'cristal') {
    estado.cristales += r.valor;
    if (r.id) estado.flags[r.id] = true;
    sonido('cristal');
    numero('+' + r.valor, r.x, r.y - 40, 'num--cristal');
  } else if (r.tipo === 'regalo') {
    estado.regalos.push(r.id);
    sonido('regalo');
    aviso('🎁', `Regalo perdido ${estado.regalos.length}/10`, estado.regalos.length >= 10 ? '¡Todos! Llévaselos a Mara.' : 'Mara te lo agradecerá.');
    if (estado.regalos.length >= 10) desbloquearLogro('regalos');
  } else if (r.tipo === 'pagina' && r.pagina) {
    sumarDiario(r.pagina);
    ejecutar(GUION['diario' + r.pagina]);
  } else if (r.tipo === 'trineo') {
    ejecutar(GUION.trineo);
  } else if (r.tipo === 'pagina') {
    sonido('cristal');
  }
}

function actualizarInteractivos() {
  let cercano = null, mejor = Infinity;
  interactivos.forEach((it) => {
    const dx = Math.abs(jug.x - it.x), dy = Math.abs(jug.y - it.y);
    const ok = it.visible() && !estado.ocupado;
    if (ok && dx < it.radio && dy < it.dy && dx < mejor) { cercano = it; mejor = dx; }
    if (it.bur) it.bur.classList.toggle('visible', ok && dx < it.radio * 2.4 && dx >= it.radio);
    if (it.ent && it.ent.tipo !== 'cofre' && it.ent.tipo !== 'cascanueces') it.ent.dir = jug.x < it.ent.x ? -1 : 1;
  });
  interactivos.forEach((it) => it.ind.classList.toggle('visible', it === cercano));
  estado.cercaDeAlgo = !!cercano;
  if (cercano && pulsadas.has('usar')) { sonido('blip'); ejecutar(cercano.accion); return; }
  if (escena.salidaAuto && jug.x <= 46 && teclas.has('izq') && !estado.ocupado) ejecutar(escena.salidaAuto);
}

/* Emboscadas del bosque: muros de hielo cierran la zona hasta vencer */
function comprobarEncuentros() {
  if (!escena.encuentros) return;
  if (escena.arena) {
    const vivos = enemigos.filter((e) => e.pv > 0).length;
    if (vivos === 0 && escena.arena.lanzada) {
      estado.flags['enc-' + escena.arena.id] = true;
      escena.arena.muros.forEach((m) => { m.classList.add('cae'); setTimeout(() => m.remove(), 500); });
      escena.arena = null;
      mostrarCartel('¡Zona despejada!');
      if (escena.encuentros.every((en) => estado.flags['enc-' + en.id])) estado.completas.bosque = true;
    } else if (vivos > 0) escena.arena.lanzada = true;
    return;
  }
  const en = escena.encuentros.find((en) => !estado.flags['enc-' + en.id] && Math.abs(jug.x - en.x) < 160);
  if (!en) return;
  const x0 = Math.max(0, en.x - 440), x1 = Math.min(escena.ancho, en.x + 440);
  escena.arena = { id: en.id, x0, x1, lanzada: false, muros: [x0 + 24, x1 - 24].map((x) => fx('muro-hielo', x, escena.suelo[1] - 60, 0)) };
  temblor();
  (async () => {
    if (!estado.flags.vistaEmboscada) { estado.flags.vistaEmboscada = true; await ejecutar(GUION.emboscada); }
    else mostrarCartel('¡Emboscada!');
    lanzarOleada(en.lista, jug.x);
  })();
}

function comprobarSala() {
  if (!escena.oleadas || escena.limpia || escena.esperandoOleada) return;
  const vivos = enemigos.filter((e) => e.pv > 0).length;
  if (vivos === 0 && escena.lanzada) {
    if (escena.oleada < escena.oleadas.length - 1) {
      escena.oleada += 1;
      escena.lanzada = false;
      escena.esperandoOleada = true;
      setTimeout(() => { escena.esperandoOleada = false; lanzarOleada(); }, 900);
    } else {
      escena.limpia = true;
      estado.flags['limpia-' + escena.id] = true;
      mostrarCartel('¡Sala despejada!');
      guardarPartida();
    }
  }
  if (vivos > 0) escena.lanzada = true;
}

/* ---------------------------------------------------------
   CÁMARA, HUD Y RENDER
   --------------------------------------------------------- */
function actualizarCamara(instantaneo = false) {
  let objetivo;
  if (camForzada !== null) objetivo = camForzada;
  else {
    let [a, b] = [0, Math.max(0, escena.ancho - 960)];
    if (escena.arena) { a = Math.max(a, escena.arena.x0); b = Math.max(a, Math.min(b, escena.arena.x1 - 960)); }
    objetivo = clamp(jug.x - 480, a, b);
  }
  cam = instantaneo || camForzada !== null ? objetivo : cam + (objetivo - cam) * 0.12;
  E.escenario.style.setProperty('--cam', cam.toFixed(1));
}

/* Movimiento de cámara para las cinemáticas dentro del juego */
function panoramica(desde, hasta, ms) {
  return new Promise((resolver) => {
    const t0 = performance.now();
    const paso = (ahora) => {
      const k = Math.min(1, (ahora - t0) / ms);
      const s = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      camForzada = desde + (hasta - desde) * s;
      if (k < 1) requestAnimationFrame(paso);
      else { camForzada = null; resolver(); }
    };
    requestAnimationFrame(paso);
  });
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
  E.cristales.textContent = estado.cristales;
  E.regalos.textContent = estado.regalos.length;
  E.nivel.textContent = estado.nivel;
  const ini = EXP_NIVEL[estado.nivel - 1] || 0, fin = EXP_NIVEL[estado.nivel];
  E.exp.style.width = fin ? clamp((estado.exp - ini) / (fin - ini), 0, 1) * 100 + '%' : '100%';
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

/* ---------------------------------------------------------
   FIN DE PARTIDA
   --------------------------------------------------------- */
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
  estado.flags['vista-' + escena.id] = true;
  await cambiarEscena(escena.id, estado.entrada);
}

async function terminarJuego(tipo) {
  estado.final = tipo;
  estado.modo = 'final';
  E.hud.classList.remove('visible');
  E.ayuda.classList.remove('visible');
  borrarPartida();
  await cambiarEscena('final', 'inicio');
  jug.dir = 1;
  camForzada = 2400;
}

/* ---------------------------------------------------------
   BUCLE PRINCIPAL
   --------------------------------------------------------- */
let ultimo = performance.now();
let tTitulo = 0;
function bucle(ahora) {
  const dt = Math.min(0.05, (ahora - ultimo) / 1000);
  ultimo = ahora;
  leerMando();

  if (estado.modo === 'titulo') {
    tTitulo += dt;
    cam = 1200 - Math.cos(tTitulo * 0.05) * 1200;   // paseo lento por las islas
    E.escenario.style.setProperty('--cam', cam.toFixed(1));
  } else if ((estado.modo === 'juego' || estado.modo === 'final') && jug && !estado.transicion) {
    if (estado.congelar > 0) {
      estado.congelar -= dt;                     // hit-stop
    } else if (!estado.ocupado && estado.modo === 'juego') {
      // Esquiva perfecta: el mundo va a cámara lenta, Noel no
      if (estado.tiempoBala > 0) {
        estado.tiempoBala -= dt;
        if (estado.tiempoBala <= 0) E.mundo.classList.remove('tiempo-bala');
      }
      const dtMundo = estado.tiempoBala > 0 ? dt * 0.3 : dt;
      estado.tiempo += dt;
      actualizarJugador(dt);
      enemigos.forEach((e) => actualizarEnemigo(e, dtMundo));
      actualizarJefe(dtMundo);
      actualizarProyectiles(dtMundo);
      actualizarRecogibles(dt);
      actualizarInteractivos();
      comprobarEncuentros();
      comprobarSala();
    }
    actualizarCamara();
  }

  if (jug || otros.length) renderTodo();
  actualizarHud();
  pulsadas.clear();
  requestAnimationFrame(bucle);
}
