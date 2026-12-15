/* =========================================================
   FROSTBOUND · interfaz.js
   Pantallas y menús: título, cinemáticas, presentación de
   jefes, mapa, inventario, opciones, logros, guardado,
   créditos y mando.
   ========================================================= */

/* ---------------------------------------------------------
   OPCIONES (se guardan en el navegador)
   --------------------------------------------------------- */
const OPC_DEFECTO = { volumen: 7, texto: 0, ayuda: true, facil: false, retro: false };
let opciones = { ...OPC_DEFECTO };
try { opciones = { ...OPC_DEFECTO, ...JSON.parse(localStorage.getItem('frostbound-opciones') || '{}') }; } catch (e) { /* sin guardado */ }
function guardarOpciones() { try { localStorage.setItem('frostbound-opciones', JSON.stringify(opciones)); } catch (e) {} }

/* ---------------------------------------------------------
   GUARDADO AUTOMÁTICO
   --------------------------------------------------------- */
const CLAVES_GUARDADO = ['pv', 'pvMax', 'atb', 'nivel', 'exp', 'cristales', 'baston', 'galletas', 'espiritu', 'mejora',
  'regalos', 'diario', 'zonas', 'completas', 'flags', 'bajas', 'tiempo', 'escena', 'entrada'];
function guardarPartida() {
  if (estado.modo === 'titulo') return;
  const datos = {};
  CLAVES_GUARDADO.forEach((k) => (datos[k] = estado[k]));
  try { localStorage.setItem('frostbound-partida', JSON.stringify(datos)); } catch (e) {}
}
function leerPartida() {
  try { return JSON.parse(localStorage.getItem('frostbound-partida')); } catch (e) { return null; }
}
function borrarPartida() { try { localStorage.removeItem('frostbound-partida'); } catch (e) {} }

/* ---------------------------------------------------------
   LOGROS Y AVISOS
   --------------------------------------------------------- */
let logros = [];
try { logros = JSON.parse(localStorage.getItem('frostbound-logros') || '[]'); } catch (e) {}

function desbloquearLogro(id) {
  if (logros.includes(id) || !LOGROS[id]) return;
  logros.push(id);
  try { localStorage.setItem('frostbound-logros', JSON.stringify(logros)); } catch (e) {}
  setTimeout(() => { sonido('logro'); aviso('🏆', 'LOGRO DESBLOQUEADO', LOGROS[id].nombre); }, 400);
}

/* Aviso lateral. icono: emoji, 'i:<n>' (iconos.png) u 'o:<n>' (objetos.png) */
function aviso(icono, titulo, texto) {
  const t = document.createElement('div');
  t.className = 'toast';
  const ic = document.createElement('span');
  ic.className = 'toast__icono';
  ponerIcono(ic, icono);
  const caja = document.createElement('div');
  caja.className = 'toast__texto';
  const b = document.createElement('b');
  b.textContent = titulo;
  const sp = document.createElement('span');
  sp.textContent = texto || '';
  caja.append(b, sp);
  t.append(ic, caja);
  const lista = $('avisos');
  if (lista.children.length >= 3) lista.firstChild.remove();
  lista.append(t);
  setTimeout(() => t.remove(), 4300);
}
function ponerIcono(el, icono) {
  if (typeof icono === 'number') icono = 'i:' + icono;
  const m = /^([io]):(\d+)$/.exec(icono);
  if (m) { el.classList.add('pix', m[1] === 'o' ? 'pix--obj' : 'pix--ico'); el.style.setProperty('--i', m[2]); el.textContent = ''; }
  else el.textContent = icono;
}

/* ---------------------------------------------------------
   CINEMÁTICAS
   --------------------------------------------------------- */
let oyenteCine = null;

async function cinematica(diapos) {
  const cine = $('cine'), capas = [$('cine-a'), $('cine-b')], texto = $('cine-texto');
  E.escenario.classList.add('modo-cine');
  cine.classList.add('activa');
  let saltar = false, siguiente = null;
  oyenteCine = (acc) => {
    if (acc === 'pausa') { saltar = true; escritura?.completar(); siguiente?.(); }
    else if (['usar', 'saltar', 'atacar'].includes(acc)) { if (escritura) escritura.completar(); else siguiente?.(); }
  };
  for (let i = 0; i < diapos.length && !saltar; i++) {
    const d = diapos[i], capa = capas[i % 2], otra = capas[(i + 1) % 2];
    capa.style.backgroundImage = `url(${d.img})`;
    capa.className = 'cine__img';
    void capa.offsetWidth;
    capa.className = 'cine__img visible ' + d.efecto;
    otra.classList.remove('visible');
    if (d.efecto === 'temblar') sonido('jefe');
    await esperar(900);
    for (const linea of d.textos) {
      if (saltar) break;
      await new Promise((res) => {
        siguiente = res;
        escribir(texto, linea, () => setTimeout(() => { if (siguiente === res) res(); }, 4500), false);
      });
      siguiente = null;
    }
  }
  oyenteCine = null;
  texto.textContent = '';
  cine.classList.remove('activa');
  capas.forEach((c) => c.classList.remove('visible'));
  E.escenario.classList.remove('modo-cine');
  await esperar(700);
}

/* Cinemática dentro del juego: bandas negras y sin HUD */
async function modoCine(fn) {
  E.escenario.classList.add('modo-cine');
  await esperar(500);
  try { await fn(); }
  finally { E.escenario.classList.remove('modo-cine'); }
}

/* Cinemática del trineo volador: cruza el cielo hacia el palacio */
async function vueloTrineo() {
  const v = $('vuelo');
  E.escenario.classList.add('modo-cine');
  v.hidden = false;
  v.classList.remove('activo'); void v.offsetWidth; v.classList.add('activo');
  sonido('mejora');
  const chispas = setInterval(() => {
    const t = v.querySelector('.vuelo__trineo').getBoundingClientRect(), r = E.escenario.getBoundingClientRect();
    const k = r.width / 960;
    const c = document.createElement('i');
    c.className = 'vuelo__chispa';
    c.style.left = (t.left - r.left) / k + 20 + 'px';
    c.style.top = (t.top - r.top) / k + 40 + 'px';
    v.append(c);
    setTimeout(() => c.remove(), 900);
  }, 60);
  await esperar(1200);
  $('vuelo-texto').textContent = '¡Arriba, trineo! ¡Rumbo al Palacio Cristalino!';
  await esperar(3200);
  clearInterval(chispas);
  $('vuelo-texto').textContent = '';
  v.hidden = true;
  E.escenario.classList.remove('modo-cine');
}

/* Presentación de jefe con franja diagonal */
async function tarjetaJefe(nombre, titulo) {
  const t = $('tarjeta-jefe');
  $('tarjeta-nombre').textContent = nombre;
  $('tarjeta-titulo').textContent = titulo;
  t.hidden = false;
  t.querySelectorAll('*').forEach((el) => { el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; });
  sonido('jefe');
  await esperar(2600);
  t.hidden = true;
}

/* ---------------------------------------------------------
   PANTALLAS Y MENÚS
   --------------------------------------------------------- */
let pantallaPrevia = null;
let bloqueoMenu = 0;

function mostrarPantalla(id) {
  if (id === 'pantalla-final' || id === 'pantalla-derrota') bloqueoMenu = performance.now() + 1500;
  document.querySelectorAll('.pantalla').forEach((p) => p.classList.toggle('activa', p.id === id));
  const botones = id ? [...document.querySelectorAll(`#${id} .menu__boton:not([hidden])`)] : [];
  botones.forEach((b, i) => b.classList.toggle('sel', i === 0));
}
function pantallaActiva() { return document.querySelector('.pantalla.activa'); }

function manejarMenus(acc) {
  if (oyenteCine) { oyenteCine(acc); return true; }
  const p = pantallaActiva();
  if (!p) {
    if (estado.modo !== 'juego' || estado.ocupado || estado.transicion) return false;
    if (acc === 'pausa') { estado.modo = 'pausa'; mostrarPantalla('pantalla-pausa'); return true; }
    if (acc === 'inventario') { abrirInventario(); return true; }
    if (acc === 'misiones') { abrirInventario('misiones'); pasoTutorial('misiones'); return true; }
    return false;
  }
  if (p.id === 'pantalla-mapa') { manejarMapa(acc); return true; }
  if (p.id === 'pantalla-inventario') { manejarInventario(acc); return true; }
  if (p.id === 'pantalla-opciones') { manejarOpciones(acc); return true; }
  if (p.id === 'pantalla-creditos') { if (acc === 'usar' || acc === 'pausa') terminarCreditos(); return true; }
  if (acc === 'pausa' && estado.modo === 'pausa') { reanudar(); return true; }
  if (acc === 'pausa' && p.id === 'pantalla-controles') { mostrarPantalla('pantalla-titulo'); return true; }

  const botones = [...p.querySelectorAll('.menu__boton:not([hidden])')];
  let i = botones.findIndex((b) => b.classList.contains('sel'));
  if (acc === 'arriba' || acc === 'abajo') {
    i = (i + (acc === 'abajo' ? 1 : -1) + botones.length) % botones.length;
    botones.forEach((b, j) => b.classList.toggle('sel', j === i));
    sonido('letra');
  }
  if (acc === 'usar' && botones[i] && performance.now() > bloqueoMenu) { sonido('blip'); botones[i].click(); }
  return true;
}

document.addEventListener('click', (ev) => {
  const b = ev.target.closest('[data-accion]');
  if (!b) return;
  const acciones = {
    jugar: nuevaPartida,
    'continuar-partida': continuarPartida,
    controles: () => mostrarPantalla('pantalla-controles'),
    opciones: abrirOpciones,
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
  $('btn-continuar').hidden = !leerPartida();
  mostrarPantalla('pantalla-titulo');
  E.hud.classList.remove('visible');
  E.ayuda.classList.remove('visible');
  cerrarDialogo();
  construirEscena('pueblo');
  E.entidades.innerHTML = '';
  interactivos = []; otros = []; recogibles = [];
}

function mostrarJuego() {
  E.hud.classList.add('visible');
  E.ayuda.classList.toggle('visible', opciones.ayuda);
}

async function nuevaPartida() {
  borrarPartida();
  estado = estadoInicial();
  estado.modo = 'cine';
  mostrarPantalla(null);
  await GUION.intro();
  estado.modo = 'juego';
  mostrarJuego();
  await cambiarEscena('pueblo', 'inicio');
  revisarMisiones(true);
  await esperar(400);
  await ejecutar(GUION.despertar);
  revisarMisiones();
}

async function continuarPartida() {
  const datos = leerPartida();
  if (!datos) return;
  estado = Object.assign(estadoInicial(), datos, { modo: 'juego' });
  mostrarPantalla(null);
  mostrarJuego();
  revisarMisiones(true);
  await cambiarEscena(estado.escena, estado.entrada);
}

/* ---------------------------------------------------------
   MAPA DEL MUNDO
   --------------------------------------------------------- */
let mapaSel = 0, mapaConfirmar = false, mapaListo = false;

function montarMapa() {
  if (mapaListo) return;
  mapaListo = true;
  const mapa = $('mapa'), svg = $('mapa-ruta');
  ORDEN_ZONAS.forEach((id, i) => {
    const z = ZONAS[id];
    const n = document.createElement('button');
    n.className = 'nodo';
    n.dataset.zona = id;
    n.style.left = z.x + 'px';
    n.style.top = z.y + 'px';
    n.innerHTML = `<span class="nodo__img" style="background-image:url(${z.img})"></span><span class="nodo__nombre">${z.nombre}</span>`;
    n.addEventListener('click', () => { mapaSel = i; pintarMapa(); manejarMapa('usar'); });
    mapa.append(n);
    if (i > 0) {
      const a = ZONAS[ORDEN_ZONAS[i - 1]];
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      const cx = (a.x + z.x) / 2, cy = Math.min(a.y, z.y) - 60;
      p.setAttribute('d', `M${a.x} ${a.y} Q${cx} ${cy} ${z.x} ${z.y}`);
      p.dataset.zona = id;
      svg.append(p);
    }
  });
}

function zonaActual() { return escena?.zona || 'pueblo'; }

function abrirMapa() {
  montarMapa();
  estado.modo = 'menu';
  mapaSel = ORDEN_ZONAS.indexOf(zonaActual());
  mapaConfirmar = false;
  pintarMapa(true);
  mostrarPantalla('pantalla-mapa');
  sonido('blip');
}

function pintarMapa(primeraVez = false) {
  document.querySelectorAll('.nodo').forEach((n, i) => {
    const id = n.dataset.zona;
    n.classList.toggle('bloqueado', !estado.zonas[id]);
    n.classList.toggle('completa', !!estado.completas[id]);
    n.classList.toggle('sel', i === mapaSel);
  });
  document.querySelectorAll('#mapa-ruta path').forEach((p) => {
    p.classList.toggle('abierta', !!estado.zonas[p.dataset.zona]);
    if (primeraVez && estado.zonaNueva === p.dataset.zona) {
      p.classList.remove('nueva'); void p.getBoundingClientRect(); p.classList.add('nueva');
      setTimeout(() => p.classList.remove('nueva'), 2100);
    }
  });
  if (primeraVez && estado.zonaNueva) {
    aviso('🗺️', 'NUEVA ZONA', ZONAS[estado.zonaNueva].nombre);
    estado.zonaNueva = null;
  }
  const z = ZONAS[zonaActual()], noel = $('mapa-noel');
  noel.style.left = z.x + 'px';
  noel.style.top = z.y + 'px';
  document.querySelector('.mapa__ayuda').innerHTML = mapaConfirmar
    ? '⚠️ En el palacio no hay vuelta atrás. <kbd>E</kbd> confirmar · <kbd>Esc</kbd> cancelar'
    : '<kbd>A</kbd><kbd>D</kbd> elegir · <kbd>E</kbd> viajar · <kbd>Esc</kbd> cerrar';
}

async function manejarMapa(acc) {
  if (acc === 'pausa') {
    if (mapaConfirmar) { mapaConfirmar = false; pintarMapa(); return; }
    reanudar(); return;
  }
  if (acc === 'izq' || acc === 'arriba' || acc === 'der' || acc === 'abajo') {
    const paso = acc === 'izq' || acc === 'arriba' ? -1 : 1;
    let i = mapaSel;
    do { i = (i + paso + ORDEN_ZONAS.length) % ORDEN_ZONAS.length; } while (!estado.zonas[ORDEN_ZONAS[i]] && i !== mapaSel);
    mapaSel = i; mapaConfirmar = false; pintarMapa(); sonido('letra');
  }
  if (acc === 'usar') {
    const id = ORDEN_ZONAS[mapaSel];
    if (!estado.zonas[id]) return;
    if (id === zonaActual()) { reanudar(); return; }
    if (id === 'palacio' && !mapaConfirmar) { mapaConfirmar = true; pintarMapa(); return; }
    const z = ZONAS[id], noel = $('mapa-noel');
    noel.style.left = z.x + 'px';
    noel.style.top = z.y + 'px';
    sonido('objeto');
    await esperar(700);
    estado.modo = 'juego';
    mostrarPantalla(null);
    cambiarEscena(z.escena, z.entrada, { consejo: true });
  }
}

/* ---------------------------------------------------------
   INVENTARIO
   --------------------------------------------------------- */
const DIARIO = {
  1: { titulo: 'Nochebuena, año 1', texto: 'Hoy he subido al palacio con la cesta de Mara. El Guardián no ha dicho ni una palabra… pero se ha comido todas las galletas. Creo que, por un momento, ha sonreído.' },
  2: { titulo: 'Nochebuena, año 30', texto: 'Ya no veo tan bien como antes, pero él sí me reconoce a mí. Me espera en la puerta. Le he prometido que, mientras yo viva, nunca pasará solo la Nochebuena.' },
  3: { titulo: 'El último año', texto: 'Estoy viejo y el camino al palacio se me hace largo. Noel, si algún día lees esto: no dejes que pase solo la Nochebuena. Prométemelo.' }
};
let invPestana = 'objetos', invSel = 0;

function objetosInventario() {
  const f = estado.flags, lista = [];
  lista.push({ icono: ICONO.galleta, nombre: 'Galleta de jengibre', cant: estado.galletas, desc: 'Recupera 40 PV. Pulsa E para comerla ahora, o 2 durante el combate.', usar: () => { if (estado.galletas > 0 && estado.pv < estado.pvMax) { estado.galletas--; curar(40); return true; } } });
  lista.push({ icono: ICONO.cristal, nombre: 'Cristal de aurora', cant: estado.cristales, desc: 'Bram los usa en su taller para mejorar tu bastón.' });
  lista.push({ icono: estado.mejora === 'atb' ? ICONO.reloj : ICONO.fuego, nombre: BASTON[estado.baston].nombre, desc: `El bastón de Elías. Daño ×${BASTON[estado.baston].mult}.` + (estado.mejora ? (estado.mejora === 'dano' ? ' Afinado por Bram: +25 % de daño.' : ' Afinado por Bram: ATB +40 %.') : '') });
  lista.push({ icono: ICONO.estrella, nombre: 'Magia: Estrella fugaz', desc: 'Tecla 1. Lanza una estrella que atraviesa el aire. Gasta 1 carga ATB.' });
  if (f.ventisca) lista.push({ icono: ICONO.espiritu, nombre: 'Magia: Ventisca', desc: 'Tecla 3. Un torbellino de nieve golpea a todos a tu alrededor. Gasta 2 cargas ATB.' });
  if (f.llave && !f.cofreAbierto) lista.push({ icono: ICONO.llave, nombre: 'Llave estrella', desc: 'Te la dio Pip. Seguro que abre algo en la plaza.' });
  if (f.cascabel) lista.push({ icono: ICONO.cascabel, nombre: 'Cascabel de Plata', desc: 'Tu esquiva se recarga mucho más rápido.' });
  if (f.trineoEncontrado && !f.trineoDevuelto) lista.push({ icono: 'trineo', nombre: 'Trineo de Pip', desc: 'Pip lo perdió en la ventisca. Devuélveselo en Villa Jengibre.' });
  if (f.patines) lista.push({ icono: 'o:6', nombre: 'Patines del trineo', desc: 'Regalo de Lía por encontrar a Copo. Pieza del trineo de Elías.' });
  if (f.timon) lista.push({ icono: 'o:7', nombre: 'Timón del trineo', desc: 'Lo rescataste del hielo del lago. Pieza del trineo de Elías.' });
  if (f.cuerda) lista.push({ icono: 'o:8', nombre: 'Cuerda de aurora', desc: 'Tejida por Ember con la llama de los faroles. Hace volar el trineo.' });
  if (f.copo && !f.copoDevuelto) lista.push({ icono: '🐱', nombre: 'Copo', desc: 'El gato de Lía te sigue a todas partes. Llévalo al Lago helado.' });
  if (estado.regalos.length) lista.push({ icono: 'o:0', nombre: 'Regalos perdidos', cant: estado.regalos.length, desc: `Has encontrado ${estado.regalos.length} de 12. Mara necesita ${REGALOS_META}.` });
  if (f.premioRegalos) lista.push({ icono: ICONO.corazon, nombre: 'Bufanda de la abuela', desc: 'Tejida por Mara. +30 PV máximos.' });
  if (f.generalLiberado) lista.push({ icono: ICONO.cascanueces, nombre: 'Recuerdo del General', desc: 'Un soldadito que por fin sabe a dónde va: al palacio del Guardián.' });
  return lista;
}

function abrirInventario(pestana = 'objetos') {
  estado.modo = 'menu';
  invPestana = pestana;
  invSel = pestana === 'misiones' ? Math.max(1, filasMisiones().findIndex((f) => f.estado === 'actual')) : 0;
  pintarInventario();
  mostrarPantalla('pantalla-inventario');
  sonido('blip');
}

function pintarInventario() {
  document.querySelectorAll('.pestana').forEach((p) => p.classList.toggle('sel', p.dataset.pestana === invPestana));
  const min = Math.floor(estado.tiempo / 60), seg = String(Math.floor(estado.tiempo % 60)).padStart(2, '0');
  $('inv-estado').innerHTML = `
    <div class="inv-estado__retrato"></div>
    <dl>
      <dt>Nivel</dt><dd>${estado.nivel}</dd>
      <dt>EXP</dt><dd>${estado.exp}${EXP_NIVEL[estado.nivel] ? ' / ' + EXP_NIVEL[estado.nivel] : ''}</dd>
      <dt>PV</dt><dd>${Math.ceil(estado.pv)} / ${estado.pvMax}</dd>
      <dt>Ataque</dt><dd>${Math.round(danoBase())}</dd>
      <dt>Espíritu</dt><dd>${'✨'.repeat(estado.espiritu) || '—'}</dd>
      <dt>Regalos</dt><dd>${estado.regalos.length} / 12</dd>
      <dt>Diario</dt><dd>${estado.diario.length} / 3</dd>
      <dt>Tiempo</dt><dd>${min}:${seg}</dd>
    </dl>`;
  const lista = $('inv-lista'), desc = $('inv-desc');
  lista.innerHTML = '';
  if (invPestana === 'objetos') {
    const objs = objetosInventario();
    invSel = clamp(invSel, 0, objs.length - 1);
    lista.className = 'rejilla';
    objs.forEach((o, i) => {
      const c = document.createElement('div');
      c.className = 'casilla' + (i === invSel ? ' sel' : '');
      if (typeof o.icono === 'number') c.innerHTML = `<i class="icono" style="background-position:${-o.icono * 56}px 0"></i>`;
      else if (o.icono.startsWith('o:')) c.innerHTML = `<i class="icono icono--obj" style="background-position:${-o.icono.slice(2) * 56}px 0"></i>`;
      else if (o.icono === 'trineo') c.innerHTML = '<i class="icono icono--trineo"></i>';
      else c.innerHTML = `<span style="font-size:40px">${o.icono}</span>`;
      if (o.cant !== undefined) c.innerHTML += `<span class="cantidad">×${o.cant}</span>`;
      c.addEventListener('click', () => { invSel = i; pintarInventario(); });
      lista.append(c);
    });
    const o = objs[invSel];
    desc.innerHTML = `<b>${o.nombre}</b><br>${o.desc}`;
  } else if (invPestana === 'misiones') {
    lista.className = 'lista lista--misiones';
    const filas = filasMisiones();
    invSel = clamp(invSel, 0, filas.length - 1);
    if (filas[invSel]?.cabecera) invSel += 1;
    filas.forEach((fi, i) => {
      if (fi.cabecera) { const h = document.createElement('h4'); h.className = 'cabecera-lista'; h.textContent = fi.cabecera; lista.append(h); return; }
      const d = document.createElement('div');
      d.className = `fila-lista mision mision--${fi.estado}` + (i === invSel ? ' sel' : '');
      d.innerHTML = `<span class="mision__marca"></span>${fi.titulo}${fi.progreso ? `<em>${fi.progreso}</em>` : ''}`;
      lista.append(d);
    });
    const fi = filas[invSel];
    desc.innerHTML = fi?.desc || '';
    lista.querySelector('.sel')?.scrollIntoView({ block: 'nearest' });
  } else if (invPestana === 'diario') {
    lista.className = 'lista';
    [1, 2, 3].forEach((n, i) => {
      const tiene = estado.diario.includes(n);
      const f = document.createElement('div');
      f.className = 'fila-lista' + (i === invSel ? ' sel' : '') + (tiene ? '' : ' bloqueada');
      f.innerHTML = tiene ? `📜 Página ${n}: ${DIARIO[n].titulo}` : `📜 Página ${n}: ???<small>Sigue explorando…</small>`;
      lista.append(f);
    });
    invSel = clamp(invSel, 0, 2);
    const n = invSel + 1;
    desc.innerHTML = estado.diario.includes(n) ? `<b>Diario de Elías · ${DIARIO[n].titulo}</b><br>«${DIARIO[n].texto}»` : 'Esta página todavía no la has encontrado.';
  } else {
    lista.className = 'lista';
    const ids = Object.keys(LOGROS);
    invSel = clamp(invSel, 0, ids.length - 1);
    ids.forEach((id, i) => {
      const tiene = logros.includes(id);
      const f = document.createElement('div');
      f.className = 'fila-lista' + (i === invSel ? ' sel' : '') + (tiene ? '' : ' bloqueada');
      f.innerHTML = `${tiene ? '🏆' : '🔒'} ${LOGROS[id].nombre}<small>${LOGROS[id].desc}</small>`;
      lista.append(f);
    });
    desc.innerHTML = `<b>Logros: ${logros.length} / ${ids.length}</b><br>Los logros se guardan en este navegador aunque empieces otra partida.`;
    lista.children[invSel]?.scrollIntoView({ block: 'nearest' });
  }
}

/* Filas de la pestaña de misiones (las cabeceras no se pueden seleccionar) */
function filasMisiones() {
  const f = estado.flags, filas = [];
  const fila = (m, sec) => {
    const hecho = m.hecho(f);
    const actual = !sec && misionActual() === m;
    const visible = hecho || actual || (sec && m.activa(f));
    if (!visible) return null;
    let desc = `<b>${m.titulo}</b><br>${m.desc}`;
    if (sec) desc = `<b>${m.titulo}</b> <small>· ${PERSONAJES[m.quien].nombre}</small><br>${m.desc}`;
    if (m.progreso && !hecho) desc += `<br><span class="progreso">Progreso: ${m.progreso()}</span>`;
    if (hecho && m.pista) desc += `<br><span class="pista">💡 ${m.pista}</span>`;
    if (m.id === 'm5' && !hecho) desc += '<br><span class="progreso">' + MISIONES.secundarias.map((x) => (x.hecho(f) ? '✔ ' : '✘ ') + x.titulo).join(' · ') + '</span>';
    return { titulo: m.titulo, estado: hecho ? 'hecha' : actual ? 'actual' : 'activa', desc, progreso: !hecho && m.progreso ? m.progreso() : '' };
  };
  filas.push({ cabecera: 'Misión principal' });
  MISIONES.principal.forEach((m) => { const x = fila(m, false); if (x) filas.push(x); });
  filas.push({ cabecera: 'Misiones secundarias' });
  const sec = MISIONES.secundarias.map((m) => fila(m, true)).filter(Boolean);
  filas.push(...sec);
  if (sec.length < MISIONES.secundarias.length) filas.push({ titulo: '¿? Habla con la gente del pueblo…', estado: 'oculta', desc: 'Todavía quedan misiones por descubrir. Explora y habla con todo el mundo.' });
  return filas;
}

function manejarInventario(acc) {
  const orden = ['objetos', 'misiones', 'diario', 'logros'];
  if (acc === 'pausa' || acc === 'inventario' || acc === 'misiones') { reanudar(); return; }
  if (acc === 'izq' || acc === 'der') {
    if (invPestana === 'objetos' && !(acc === 'der' && invSel % 6 === 5) && !(acc === 'izq' && invSel % 6 === 0)) {
      invSel += acc === 'der' ? 1 : -1;
      const max = objetosInventario().length - 1;
      if (invSel > max || invSel < 0) { invSel = clamp(invSel, 0, max); cambiarPestana(acc === 'der' ? 1 : -1); }
    } else cambiarPestana(acc === 'der' ? 1 : -1);
    pintarInventario(); sonido('letra');
  }
  if (acc === 'arriba' || acc === 'abajo') {
    const salto = invPestana === 'objetos' ? 6 : 1;
    invSel += acc === 'abajo' ? salto : -salto;
    if (invPestana === 'misiones') {
      const filas = filasMisiones();
      invSel = clamp(invSel, 1, filas.length - 1);
      if (filas[invSel]?.cabecera) invSel += acc === 'abajo' ? 1 : -1;
      invSel = clamp(invSel, 1, filas.length - 1);
    }
    pintarInventario(); sonido('letra');
  }
  if (acc === 'usar' && invPestana === 'objetos') {
    const o = objetosInventario()[invSel];
    if (o?.usar?.()) { sonido('cura'); pintarInventario(); }
  }
  function cambiarPestana(d) { invPestana = orden[(orden.indexOf(invPestana) + d + orden.length) % orden.length]; invSel = invPestana === 'misiones' ? 1 : 0; }
}
document.querySelectorAll('.pestana').forEach((p) => p.addEventListener('click', () => { invPestana = p.dataset.pestana; invSel = 0; pintarInventario(); }));

/* ---------------------------------------------------------
   OPCIONES
   --------------------------------------------------------- */
let opcSel = 0;
const OPC_FILAS = [
  { id: 'volumen', nombre: 'Volumen de efectos', valor: () => '█'.repeat(opciones.volumen) + '░'.repeat(10 - opciones.volumen), cambiar: (d) => (opciones.volumen = clamp(opciones.volumen + d, 0, 10)) },
  { id: 'texto', nombre: 'Velocidad del texto', valor: () => ['Normal', 'Rápida', 'Instantánea'][opciones.texto], cambiar: (d) => (opciones.texto = (opciones.texto + d + 3) % 3) },
  { id: 'ayuda', nombre: 'Ayuda de teclas', valor: () => (opciones.ayuda ? 'Sí' : 'No'), cambiar: () => (opciones.ayuda = !opciones.ayuda) },
  { id: 'facil', nombre: 'Modo fácil (exposición)', valor: () => (opciones.facil ? 'Sí' : 'No'), cambiar: () => (opciones.facil = !opciones.facil) },
  { id: 'retro', nombre: 'Filtro retro (tele antigua)', valor: () => (opciones.retro ? 'Sí' : 'No'), cambiar: () => { opciones.retro = !opciones.retro; aplicarRetro(); } },
  { id: 'volver', nombre: 'Volver' }
];

function abrirOpciones() {
  pantallaPrevia = pantallaActiva()?.id || 'pantalla-titulo';
  opcSel = 0;
  pintarOpciones();
  mostrarPantalla('pantalla-opciones');
}
function pintarOpciones() {
  const m = $('menu-opciones');
  m.innerHTML = '';
  OPC_FILAS.forEach((f, i) => {
    const b = document.createElement('button');
    b.className = 'menu__boton' + (f.valor ? ' opcion-fila' : '') + (i === opcSel ? ' sel' : '');
    b.innerHTML = f.valor ? `<span>${f.nombre}</span><span class="valor">${f.valor()}</span>` : f.nombre;
    b.addEventListener('click', () => { opcSel = i; manejarOpciones('usar'); });
    m.append(b);
  });
}
function manejarOpciones(acc) {
  const f = OPC_FILAS[opcSel];
  if (acc === 'arriba' || acc === 'abajo') { opcSel = (opcSel + (acc === 'abajo' ? 1 : -1) + OPC_FILAS.length) % OPC_FILAS.length; sonido('letra'); }
  if ((acc === 'izq' || acc === 'der') && f.cambiar) { f.cambiar(acc === 'der' ? 1 : -1); sonido('blip'); }
  if (acc === 'usar' && f.cambiar && f.id !== 'volumen') { f.cambiar(1); sonido('blip'); }
  if ((acc === 'usar' && f.id === 'volver') || acc === 'pausa') {
    guardarOpciones();
    if (estado.modo !== 'titulo') E.ayuda.classList.toggle('visible', opciones.ayuda);
    mostrarPantalla(pantallaPrevia);
    return;
  }
  guardarOpciones();
  pintarOpciones();
}

/* ---------------------------------------------------------
   CRÉDITOS Y FINAL
   --------------------------------------------------------- */
let creditosT = null;
function mostrarCreditos() {
  estado.modo = 'final';
  const c = $('creditos');
  c.style.animation = 'none'; void c.offsetWidth; c.style.animation = '';
  mostrarPantalla('pantalla-creditos');
  creditosT = setTimeout(terminarCreditos, 32000);
}
async function terminarCreditos() {
  if (!creditosT) return;
  clearTimeout(creditosT); creditosT = null;
  mostrarPantalla(null);
  await cambiarEscena('epilogo', 'inicio');
  jug.el.style.display = 'none';
}
function mostrarFinal() {
  const min = Math.floor(estado.tiempo / 60), seg = String(Math.floor(estado.tiempo % 60)).padStart(2, '0');
  $('dato-tiempo').textContent = `${min}:${seg}`;
  $('dato-bajas').textContent = estado.bajas;
  $('dato-espiritu').textContent = `${estado.espiritu}/${ESPIRITU_MAX}`;
  if (estado.final === 'verdadero') {
    $('final-titulo').textContent = '✨ Una silla más en la mesa ✨';
    $('final-texto').textContent = 'La estrella vuelve a brillar y las islas suben de nuevo. Por primera vez en siglos, el Guardián del Invierno celebra la Nochebuena con Villa Jengibre. Noel ha cumplido la promesa de su abuelo.';
  } else {
    $('final-titulo').textContent = 'La estrella vuelve a brillar';
    $('final-texto').textContent = `Villa Jengibre celebra la Nochebuena… pero en lo alto del palacio, una luz azul sigue brillando sola. (Consigue ${ESPIRITU_FINAL} ✨ de Espíritu Navideño para ver el final verdadero.)`;
  }
  mostrarPantalla('pantalla-final');
}

/* ---------------------------------------------------------
   MANDO (Gamepad API): se traduce a las mismas acciones
   --------------------------------------------------------- */
const mandoPrevio = {};
function leerMando() {
  const pad = navigator.getGamepads?.()[0];
  if (!pad) return;
  const enMenu = !!(oyenteDialogo || oyenteCine || pantallaActiva());
  const b = (i) => pad.buttons[i]?.pressed;
  const ax = pad.axes[0] || 0, ay = pad.axes[1] || 0;
  const estadoBotones = {
    a: b(0), b: b(1), x: b(2), y: b(3), lb: b(4), rb: b(5), select: b(8), start: b(9),
    arriba: b(12) || ay < -0.5, abajo: b(13) || ay > 0.5, izq: b(14) || ax < -0.5, der: b(15) || ax > 0.5
  };
  const accion = {
    a: enMenu || estado.cercaDeAlgo ? 'usar' : 'saltar',
    b: enMenu ? 'pausa' : 'esquivar',
    x: 'atacar', y: 'magia', lb: 'galleta', rb: 'ventisca', select: 'inventario', start: 'pausa',
    arriba: 'arriba', abajo: 'abajo', izq: 'izq', der: 'der'
  };
  Object.entries(estadoBotones).forEach(([k, v]) => {
    if (v && !mandoPrevio[k]) pulsar(accion[k]);
    if (!v && mandoPrevio[k]) soltar(accion[k]);
    mandoPrevio[k] = v;
  });
}

/* ---------------------------------------------------------
   INICIO
   --------------------------------------------------------- */
// La capa de islas iluminadas es opcional: solo se usa si existe la imagen
const pruebaCapa = new Image();
pruebaCapa.onload = () => { E.capaIluminada.style.backgroundImage = `url(${pruebaCapa.src})`; };
pruebaCapa.src = 'assets/fondos/capa-islas-iluminadas.png';

function aplicarRetro() { E.escenario.classList.toggle('retro', !!opciones.retro); }
aplicarRetro();
irAlTitulo();
requestAnimationFrame(bucle);
