/* =========================================================
   FROSTBOUND · dialogos.js
   Guion completo del juego. Cada escena es una función async:
     await di(quien, expresión, texto)   → una línea de diálogo
     await elegir([...])                 → devuelve la opción elegida
     await narrar(texto)                 → narrador (sin retrato)
     await cinematica([...])             → viñetas con bandas negras
   Expresiones: 0 = normal, 1 = contento, 2 = sorprendido/triste/enfadado
   ========================================================= */

const GUION = {

  /* =======================================================
     CINEMÁTICA INICIAL
     ======================================================= */
  async intro() {
    await cinematica([
      { img: 'assets/cine/cine-1-fiesta.jpg', efecto: 'acercar', textos: [
        'Hace trescientos años, el Guardián del Invierno y los fundadores de Villa Acebo hicieron un pacto.',
        'Unieron la primera nevada del invierno con la llama de la primera vela del pueblo… y así nació la Estrella de Nochebuena.',
        'Mientras brille, las Islas de Escarcha flotarán sobre el mar de nubes. A cambio, el pacto solo pedía una cosa:',
        'cada Nochebuena, una silla libre en la mesa para el Guardián.'
      ] },
      { img: 'assets/cine/cine-2-ventisca.jpg', efecto: 'temblar', textos: [
        'Pero los años pasan. Y la gente olvida.',
        'Esta Nochebuena nadie dejó la silla libre… y el invierno vino a reclamar lo que era suyo.'
      ] },
      { img: 'assets/cine/cine-3-hundimiento.jpg', efecto: 'bajar', textos: [
        'Sin la estrella, las islas empezaron a hundirse en las nubes.',
        'Y de los rincones donde nadie mira surgieron las sombras: los Gloomlings, hechos de deseos olvidados.'
      ] },
      { img: 'assets/cine/cine-4-noel.jpg', efecto: 'derecha', textos: [
        'Noel, nieto del último guardián, tomó el Bastón de Caramelo.',
        'Antes del amanecer, la Estrella de Nochebuena debe volver a brillar.'
      ] }
    ]);
  },

  async despertar() {
    await di('noel', 2, '¡La estrella…! ¡Ya no está en el árbol de la plaza!');
    await di('noel', 0, 'Y las islas están bajando… Tengo que hablar con la abuela. Su panadería está aquí mismo.');
  },

  /* =======================================================
     VILLA ACEBO
     ======================================================= */
  async mara() {
    const f = estado.flags;
    if (!f.maraHablado) {
      await di('mara', 2, 'Ay, Noel… El viento helado se ha llevado la estrella. Si no vuelve antes del amanecer, las islas caerán al mar de nubes.');
      await di('mara', 0, '¿Sabes? Tu abuelo Elías subía cada Nochebuena al Palacio Cristalino con una cesta de mis galletas. Nunca me dijo para quién eran.');
      await di('mara', 2, 'Desde que él no está… nadie ha vuelto a subir.');
      const o = await elegir([
        { texto: 'Yo traeré la estrella de vuelta, abuela. Te lo prometo.' },
        { texto: '¿Y por qué tengo que ir yo?' }
      ]);
      if (o === 0) {
        ganarEspiritu('Le has prometido a Mara que volverás');
        await di('mara', 1, 'Eres igualito que tu abuelo… Toma, galletas de jengibre recién hechas.');
      } else {
        await di('mara', 0, 'Porque el bastón te eligió a ti, cariño. Y porque yo ya no tengo edad de saltar puentes.');
        await di('mara', 1, 'Toma, llévate unas galletas. Con la tripa llena se piensa mejor.');
      }
      await darObjeto(0, '¡3 Galletas de jengibre!', 'Pulsa 2 para comer una y recuperar 40 PV.');
      darGalletas(3);
      await di('mara', 0, 'La ventisca bajó por el Bosque Susurrante. Usa el arco de piedra de la plaza para viajar hasta allí.');
      f.maraHablado = true;
      desbloquearZona('bosque');
      return;
    }
    // Regalos perdidos
    const n = estado.regalos.length;
    if (n >= 10 && !f.premioRegalos) {
      await di('mara', 1, '¡Has encontrado los diez regalos! Los niños del pueblo van a tener Nochebuena, al final.');
      await di('mara', 1, 'Toma, te he tejido esto con la lana más calentita de las islas.');
      await darObjeto(10, '¡Bufanda de la abuela!', 'Tus PV máximos aumentan en 30.');
      estado.pvMax += 30; estado.pv = estado.pvMax;
      f.premioRegalos = true;
      return;
    }
    if (n > 0 && n < 10) await di('mara', 0, `Has encontrado ${n} de los 10 regalos perdidos. ¡Si los traes todos, tendré algo para ti!`);
    else await di('mara', 0, 'La ventisca esparció los regalos del pueblo por todas partes. Si encuentras alguno, ¡tráemelo!');
    if (estado.galletas < 2) {
      await di('mara', 1, '¿Ya te has comido las galletas? Anda, toma otra. ¡Pero no se lo digas a Pip!');
      darGalletas(1);
    }
  },

  async bram() {
    const f = estado.flags;
    if (f.generalLiberado && !f.bramGeneral) {
      f.bramGeneral = true;
      await di('bram', 2, '¿El General Cascanueces…? ¿Lo encontraste en las minas?');
      await di('bram', 0, 'Lo tallé hace veinte años para el Guardián del Invierno. Elías me dijo que le encantaban los soldaditos.');
      await di('bram', 2, 'Pero nunca me atreví a llevárselo. Lo escondí en las minas… y el frío hizo el resto.');
      await di('bram', 1, 'Gracias por liberarlo, chaval. Quizás este año… se lo pueda dar en persona.');
    }
    if (!f.bramHablado) {
      await di('bram', 1, '¡Ja! ¿Ese es el bastón de tu abuelo? Yo lo tallé hace cuarenta inviernos.');
      await di('bram', 2, 'Si vas a salir ahí fuera, no vayas a ciegas. Te lo afino gratis, por los viejos tiempos. Elige:');
      let o;
      do {
        o = await elegir([
          { texto: 'Que pegue más fuerte.', marca: '+25% daño' },
          { texto: 'Que cargue la magia más rápido.', marca: 'ATB +40%' },
          { texto: '¿Qué sabes del Frost King?' }
        ]);
        if (o === 2) {
          await di('bram', 2, 'Antes no se llamaba así. Era el Guardián del Invierno: traía la primera nevada de cada Navidad.');
          await di('bram', 0, 'Un año dejamos de esperarle. Y él dejó de venir. Bueno… ¿qué hago con tu bastón?');
        }
      } while (o === 2);
      if (o === 0) { estado.mejora = 'dano'; await darObjeto(3, '¡Bastón afinado!', 'Tus ataques hacen un 25 % más de daño.'); }
      else         { estado.mejora = 'atb';  await darObjeto(4, '¡Bastón afinado!', 'Tu barra ATB se carga un 40 % más rápido.'); }
      await di('bram', 1, 'Y si me traes Cristales de aurora, puedo mejorarlo todavía más. Los sueltan los bichos del frío.');
      f.bramHablado = true;
      return;
    }
    await menuMejoras();
  },

  async pip() {
    const f = estado.flags;
    if (f.trineoEncontrado && !f.trineoDevuelto) {
      f.trineoDevuelto = true;
      await di('pip', 1, '¡MI TRINEO! ¡Lo has encontrado! ¡Eres el mejor héroe de todas las islas!');
      ganarEspiritu('Le has devuelto el trineo a Pip');
      await darObjeto(6, '¡8 Cristales de aurora!', 'Pip los guardaba en una caja de galletas.');
      estado.cristales += 8;
      desbloquearLogro('pip');
      return;
    }
    if (f.pipHablado) {
      if (f.pipTriste) await di('pip', 2, '…Hmpf. Sigo sin hablarte. Aunque… si ves mi trineo en el bosque, avísame.');
      else await di('pip', 1, f.trineoDevuelto ? '¡Voy a tirarme por la cuesta más alta de las islas!' : '¡Si ves mi trineo en el Bosque Susurrante, tráemelo, porfa!');
      return;
    }
    await di('pip', 1, '¡Noel! ¡NOEL! ¡Vas a por la estrella, ¿verdad?! ¡Llévame contigo! ¡Sé tirar bolas de nieve superrápido!');
    const o = await elegir([
      { texto: 'Quédate y cuida de mi abuela. Ese es un trabajo de héroe.' },
      { texto: 'Ni hablar, eres un crío.' },
      { texto: 'Vale… pero solo hasta el puente.' }
    ]);
    if (o === 0) {
      ganarEspiritu('Has hecho que Pip se sienta un héroe');
      await di('pip', 1, '¡Un trabajo de héroe! ¡Vale! Toma, encontré esto en la nieve.');
      await darObjeto(1, '¡Llave estrella!', 'Seguro que abre algo en la plaza.');
      f.llave = true;
    } else if (o === 1) {
      await di('pip', 2, 'Jo… Vale. Ya me voy.');
      f.pipTriste = true;
    } else {
      await di('pip', 1, '¡SÍÍÍ! …Aunque bien pensado, el puente da un poco de miedo. Toma, para que tengas suerte.');
      await darObjeto(1, '¡Llave estrella!', 'Seguro que abre algo en la plaza.');
      f.llave = true;
    }
    if (!f.pipTriste) await di('pip', 2, 'Ah, y… la ventisca se llevó mi trineo al Bosque Susurrante. Si lo ves… ¿me lo traes?');
    f.pipHablado = true;
  },

  async cofre(ent) {
    const f = estado.flags;
    f.cofreAbierto = true;
    ent.ponerAnim('idle', { una: true, dur: 0.8, forzar: true });
    sonido('objeto');
    await esperar(800);
    if (f.llave) {
      await darObjeto(2, '¡Cascabel de Plata!', 'La Llave estrella encaja. Tu esquiva se recarga mucho más rápido. ¡Y hay 2 galletas!');
      f.cascabel = true;
      darGalletas(2);
    } else {
      await darObjeto(0, '1 Galleta de jengibre', 'El cofre estaba atascado por el hielo… Lo fuerzas y solo encuentras una galleta.');
      darGalletas(1);
    }
  },

  /* =======================================================
     BOSQUE SUSURRANTE
     ======================================================= */
  async llegadaBosque() {
    await modoCine(async () => {
      await panoramica(1200, 0, 2600);
      await di('noel', 0, 'El Bosque Susurrante… Dicen que los abetos recuerdan todo lo que se les dice.');
      await di('noel', 2, 'Y hoy solo susurran una cosa: «frío… frío…». Vamos allá.');
    });
  },

  async emboscada() { await di('noel', 2, '¡Una emboscada! ¡No puedo seguir hasta acabar con ellos!'); },

  async diario1() {
    await darObjeto(5, 'Diario de Elías · Página 1', '');
    await di('elias', 1, '«Nochebuena, año 1. Hoy he subido al palacio con la cesta de Mara. El Guardián no ha dicho ni una palabra… pero se ha comido todas las galletas.»');
    await di('elias', 0, '«Creo que, por un momento, ha sonreído.»');
    await di('noel', 2, '¿El diario del abuelo…? ¿Qué hace aquí, en el santuario?');
  },

  async trineo() {
    await darObjeto('🛷', '¡El trineo de Pip!', 'Estaba enterrado en la nieve. Devuélveselo en Villa Acebo.');
    estado.flags.trineoEncontrado = true;
  },

  async entradaMina() {
    await di('noel', 0, 'La entrada a las Minas de Cristal. Se nota el frío subiendo desde abajo.');
    const o = await elegir([{ texto: 'Entrar en las minas.' }, { texto: 'Todavía no.' }]);
    return o === 0;
  },

  /* =======================================================
     MINAS DE CRISTAL
     ======================================================= */
  async llegadaMina() {
    await modoCine(async () => {
      await di('noel', 0, 'Las Minas de Cristal… Aquí sacaba el pueblo la luz para sus faroles.');
      await di('noel', 2, '¿Eso son alas? ¡Algo se mueve entre los cristales!');
    });
  },

  async diario2() {
    await darObjeto(5, 'Diario de Elías · Página 2', '');
    await di('elias', 0, '«Nochebuena, año 30. Ya no veo tan bien como antes, pero él sí me reconoce a mí. Me espera en la puerta.»');
    await di('elias', 2, '«Le he prometido que, mientras yo viva, nunca pasará solo la Nochebuena.»');
  },

  async generalIntro() {
    await modoCine(async () => {
      await di('cascanueces', 0, '¡ALTO! ¡NADIE PASA! ESTE REGALO… ES PARA EL GUARDIÁN…');
      await di('cascanueces', 1, '¡VEINTE AÑOS ESPERANDO! ¡NUNCA… ENTREGADO! ¡NADIE ME LLEVÓ!');
      await di('noel', 2, '¡Es un soldadito de juguete gigante! ¡Y está congelado por dentro!');
    });
  },

  async generalDerrota() {
    await modoCine(async () => {
      await di('cascanueces', 2, '¿Dónde… estoy? El frío me hizo olvidar quién soy…');
      await di('cascanueces', 2, 'Me talló Bram, el juguetero, como regalo para el Guardián del Invierno. Pero nunca llegué a su palacio.');
      await di('noel', 1, 'Pues este año llegarás. Te lo prometo.');
      await di('cascanueces', 2, 'Entonces toma esto, guardián. La magia del invierno que me congeló… ahora será tuya.');
      await darObjeto(6, '¡Magia nueva: VENTISCA!', 'Pulsa 3 para crear un torbellino de nieve a tu alrededor. Gasta 2 cargas ATB.');
      estado.flags.ventisca = true;
      await di('cascanueces', 0, 'Y esto estaba conmigo, entre mis engranajes. Creo que es de alguien que conoces.');
      await darObjeto(5, 'Diario de Elías · Página 3', '');
      sumarDiario(3);
      await di('elias', 2, '«Último año. Estoy viejo y el camino al palacio se me hace largo.»');
      await di('elias', 0, '«Noel, si algún día lees esto: no dejes que pase solo la Nochebuena. Prométemelo.»');
      await di('noel', 2, '…Te lo prometo, abuelo.');
    });
  },

  /* =======================================================
     PALACIO CRISTALINO
     ======================================================= */
  async llegadaPalacio() {
    await modoCine(async () => {
      await di('frostking', 0, 'Así que el nieto de Elías ha llegado hasta mi palacio.');
      await di('frostking', 2, 'Da media vuelta, niño. Aquí el invierno es eterno… y la soledad también.');
      await di('noel', 0, 'No me iré sin la estrella.');
    });
  },
  async sala2() { await di('noel', 0, 'Muñecos de nieve con mala uva. Esto es cosa del rey, seguro.'); },
  async sala3() { await di('noel', 0, 'Se nota el frío del trono desde aquí. Último esfuerzo.'); },

  async jefeIntro() {
    await di('frostking', 0, 'Un niño con un bastón de caramelo. Igual que él… Elías también era así de testarudo.');
    const opciones = [
      { texto: '¡Devuelve la estrella!' },
      { texto: '¿Por qué haces esto?' }
    ];
    if (estado.diario.length >= 3) opciones.push({ texto: 'Mi abuelo me pidió que no te dejara solo.', marca: '📜' });
    const o = await elegir(opciones);
    if (o === 0) {
      await di('frostking', 1, '¡JA, JA, JA! ¡Ven a buscarla!');
    } else if (o === 1) {
      ganarEspiritu('Has querido entender al Frost King');
      await di('frostking', 0, '¿Por qué? Durante siglos cumplí el pacto. Y cada Nochebuena vi desde aquí cómo quitabais mi silla de la mesa.');
      await di('frostking', 2, 'Solo Elías subía. Y Elías ya no sube. ¡Si yo no tengo Navidad, NADIE la tendrá!');
    } else {
      ganarEspiritu('Le has hablado de la promesa de Elías', 2);
      await di('frostking', 2, '…¿Elías te dijo eso?');
      await di('frostking', 0, 'No… ¡No! Es demasiado tarde. El hielo ya no me deja sentir otra cosa. ¡Defiéndete, guardián!');
    }
  },

  async jefeFase2() { await di('frostking', 2, '¡Basta de juegos! ¡Que caiga la ventisca!'); },

  async jefeDerrota() {
    await di('frostking', 0, 'Así que… este es el final. La estrella es tuya, guardián.');
    if (estado.espiritu >= ESPIRITU_FINAL) {
      const o = await elegir([
        { texto: 'Ven a cenar con nosotros esta Nochebuena. Hay una silla para ti.', marca: '✨' },
        { texto: 'Vuelve a tu palacio y no regreses.' }
      ]);
      if (o === 0) {
        await di('frostking', 2, '¿Una silla… para mí? Hace tanto tiempo que nadie…');
        await di('noel', 1, 'Se lo prometí a mi abuelo. Y yo cumplo mis promesas.');
        await di('frostking', 1, 'Igual que él. Está bien, pequeño guardián… Vamos a casa.');
        return 'verdadero';
      }
      await di('frostking', 0, 'Como quieras, guardián…');
    }
    return 'normal';
  },

  /* =======================================================
     FINALES
     ======================================================= */
  async finalVerdadero() {
    await di('mara', 1, '¡Feliz Nochebuena a todos! Y esta vez he puesto una silla más en la mesa.');
    await di('frostking', 2, '¿Para mí…? Elías… al final cumpliste tu promesa.');
    await di('bram', 1, 'Majestad, tengo un regalo para usted. Llevo veinte años intentando dárselo.');
    await di('cascanueces', 2, '¡Misión cumplida, señor! ¡Regalo entregado!');
    await di('pip', 1, '¡Eh, Rey! ¡Pilla esta! *¡plof!*');
    await di('frostking', 1, '¡JO, JO, JO! ¡Hacía siglos que no me reía así!');
    await di('noel', 1, 'Feliz Nochebuena, abuelo.');
  },

  async finalNormal() {
    await di('mara', 1, '¡Lo conseguiste, Noel! Las islas vuelven a subir. ¡Feliz Nochebuena!');
    await di('noel', 0, 'Sí… Aunque no dejo de pensar en el rey, solo allí arriba.');
    await di('mara', 2, 'Tu abuelo siempre decía que nadie debería pasar la Nochebuena solo…');
  },

  async postCreditos() {
    await narrar('Mientras tanto, en el Palacio Cristalino…');
    await narrar('Una pequeña sombra con gorro de Papá Noel ha encontrado una galleta de jengibre en el suelo.');
    await narrar('Y por primera vez, un Gloomling ha aprendido a sonreír.');
  }
};
