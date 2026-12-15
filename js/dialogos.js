/* =========================================================
   FROSTBOUND · dialogos.js
   Guion del juego. Cada conversación es una función async:
     await di(quien, expresión, texto)  → muestra una línea
     await elegir([...])                → devuelve la opción elegida
   Expresiones: 0 = normal, 1 = contento, 2 = sorprendido/triste/enfadado
   ========================================================= */

const GUION = {

  async intro() {
    await di('noel', 2, '¡La estrella…! ¡Ha desaparecido del árbol de la plaza!');
    await di('noel', 0, 'Y las islas… están bajando. Tengo que hablar con la abuela. Su panadería está aquí mismo.');
  },

  /* ---------- MARA (dentro de la panadería) ---------- */
  async mara() {
    const f = estado.flags;
    if (f.maraHablado) {
      await di('mara', 0, 'Cuidado con los puentes, cielo, que crujen con el frío.');
      if (estado.galletas < 2) {
        await di('mara', 1, '¿Ya te has comido las galletas? Anda, toma otra. ¡Pero no se lo digas a Pip!');
        darGalletas(1);
      }
      return;
    }
    await di('mara', 2, 'Ay, Noel… El viento helado se ha llevado la estrella. Si no vuelve antes del amanecer, las islas caerán al mar de nubes.');
    await di('mara', 0, 'Dicen que la ventisca vino del Palacio Cristalino, más allá del último puente.');
    const o = await elegir([
      { texto: 'Yo la traeré de vuelta, abuela. Te lo prometo.', espiritu: true },
      { texto: '¿Y por qué tengo que ir yo?' }
    ]);
    if (o === 0) {
      ganarEspiritu();
      await di('mara', 1, 'Eres igual que tu abuelo… Toma, llévate estas galletas de jengibre. Recién hechas.');
    } else {
      await di('mara', 0, 'Porque el bastón te eligió a ti, cariño. Y porque yo ya no tengo edad de saltar puentes.');
      await di('mara', 1, 'Toma, llévate unas galletas. Con la tripa llena se piensa mejor.');
    }
    await darObjeto('🍪', '¡Has conseguido 3 Galletas de jengibre! Pulsa 2 para comer una y recuperar 40 PV.');
    darGalletas(3);
    f.maraHablado = true;
  },

  /* ---------- BRAM (dentro del taller) ---------- */
  async bram() {
    const f = estado.flags;
    if (f.bramMejora) {
      await di('bram', 1, '¡Ese bastón está más afinado que un villancico! Ve y dale una lección a ese témpano.');
      return;
    }
    await di('bram', 1, '¡Ja! ¿Ese es el bastón de tu abuelo? Yo lo tallé hace cuarenta inviernos.');
    await di('bram', 2, 'Si vas al palacio, no vayas a ciegas. Puedo afinarlo para ti. Elige:');
    let o;
    do {
      o = await elegir([
        { texto: 'Que pegue más fuerte.', marca: '+25% daño' },
        { texto: 'Que cargue la magia más rápido.', marca: 'ATB +40%' },
        { texto: '¿Qué sabes del Frost King?' }
      ]);
      if (o === 2) {
        await di('bram', 2, 'Hace mucho, el rey era nuestro amigo. Traía la primera nevada de cada Navidad.');
        await di('bram', 0, 'Un año dejó de venir… y nadie fue a buscarle. Bueno, ¿qué hago con tu bastón?');
        f.sabeHistoria = true;
      }
    } while (o === 2);
    if (o === 0) { estado.mejora = 'dano'; await darObjeto('🔥', '¡Bastón afinado! Tus ataques hacen un 25 % más de daño.'); }
    else         { estado.mejora = 'atb';  await darObjeto('⏱️', '¡Bastón afinado! Tu barra ATB se carga un 40 % más rápido.'); }
    await di('bram', 1, '¡Listo! Ahora dale una lección a ese témpano.');
    f.bramMejora = true;
  },

  /* ---------- PIP (fuera, en la isla del taller) ---------- */
  async pip() {
    const f = estado.flags;
    if (f.pipHablado) {
      if (f.pipTriste) await di('pip', 2, '…Hmpf. No te hablo.');
      else await di('pip', 1, '¡Suerte, Noel! ¡Yo vigilo el pueblo!');
      return;
    }
    await di('pip', 1, '¡Noel! ¡NOEL! ¡Vas al palacio, ¿verdad?! ¡Llévame contigo! ¡Sé tirar bolas de nieve superrápido!');
    const o = await elegir([
      { texto: 'Quédate y cuida de mi abuela. Ese es un trabajo de héroe.', espiritu: true },
      { texto: 'Ni hablar, eres un crío.' },
      { texto: 'Vale… pero solo hasta el puente.' }
    ]);
    if (o === 0) {
      ganarEspiritu();
      await di('pip', 1, '¡Un trabajo de héroe! ¡Vale! Toma, encontré esto en la nieve.');
      await darObjeto('🗝️', '¡Has conseguido la Llave estrella! Seguro que abre algo en la plaza.');
      estado.flags.llave = true;
    } else if (o === 1) {
      await di('pip', 2, 'Jo… Vale. Ya me voy.');
      f.pipTriste = true;
    } else {
      await di('pip', 1, '¡SÍÍÍ! …Aunque bien pensado, el puente da un poco de miedo. Toma, para que tengas suerte.');
      await darObjeto('🗝️', '¡Has conseguido la Llave estrella! Seguro que abre algo en la plaza.');
      estado.flags.llave = true;
    }
    f.pipHablado = true;
  },

  /* ---------- COFRE (bajo el árbol) ---------- */
  async cofre(ent) {
    const f = estado.flags;
    if (f.cofreAbierto) { await narrar('El cofre está vacío.'); return; }
    f.cofreAbierto = true;
    ent.ponerAnim('idle', { una: true, dur: 0.8 });
    await esperar(800);
    if (f.llave) {
      await darObjeto('🔔', '¡La Llave estrella encaja! Dentro hay un Cascabel de Plata: tu esquiva se recarga más rápido. ¡Y 2 galletas!');
      estado.flags.cascabel = true;
      darGalletas(2);
    } else {
      await darObjeto('🍪', 'El cofre estaba atascado por el hielo… Lo fuerzas y solo encuentras 1 galleta.');
      darGalletas(1);
    }
  },

  /* ---------- PUERTA DEL PALACIO ---------- */
  async puertaPalacio() {
    await di('noel', 0, 'El Palacio Cristalino está al otro lado. Después no habrá vuelta atrás.');
    const o = await elegir([{ texto: 'Adelante.' }, { texto: 'Todavía no.' }]);
    return o === 0;
  },

  async sala1() { await di('noel', 2, '¡Sombras! Así que esto es lo que deja el frío…'); },
  async sala2() { await di('noel', 0, 'Muñecos de nieve con mala uva. Esto es cosa del rey, seguro.'); },
  async sala3() { await di('noel', 0, 'Se nota el frío del trono desde aquí. Último esfuerzo.'); },

  /* ---------- FROST KING ---------- */
  async jefeIntro() {
    await di('frostking', 0, 'Así que el pueblo envía a un niño con un bastón de caramelo. Qué… navideño.');
    const o = await elegir([
      { texto: '¡Devuelve la estrella!' },
      { texto: '¿Por qué haces esto?', espiritu: true }
    ]);
    if (o === 0) {
      await di('frostking', 1, '¡JA, JA, JA! ¡Ven a buscarla!');
    } else {
      ganarEspiritu();
      await di('frostking', 0, '¿Por qué? Durante siglos traje la primera nevada a vuestro pueblo. Y cada Nochebuena vi desde aquí cómo cantabais… sin mí.');
      await di('frostking', 2, '¡Si yo no tengo Navidad, NADIE la tendrá!');
    }
  },

  async jefeFase2() {
    await di('frostking', 2, '¡Basta de juegos! ¡Que caiga la ventisca!');
  },

  async jefeDerrota() {
    await di('frostking', 0, 'Así que… este es el final. La estrella es tuya, guardián.');
    if (estado.espiritu >= 3) {
      const o = await elegir([
        { texto: 'Ven a cenar con nosotros esta Nochebuena.', marca: '✨' },
        { texto: 'Vuelve a tu palacio y no regreses.' }
      ]);
      if (o === 0) {
        await di('frostking', 2, '¿Cenar… conmigo? Nadie me lo había pedido nunca.');
        await di('noel', 1, 'Pues ya era hora.');
        return 'verdadero';
      }
      await di('frostking', 0, 'Como quieras, guardián…');
    }
    return 'normal';
  },

  async finalVerdadero() {
    await di('mara', 1, '¡Feliz Nochebuena a todos! A TODOS.');
    await di('pip', 1, '¡Eh, Rey! ¡Pilla esta! *¡plof!*');
    await di('frostking', 1, '¡JO, JO, JO! Hacía siglos que no me reía así.');
    await di('bram', 1, 'Esto se merece un brindis. ¡Por la estrella y por los amigos que vuelven!');
  },

  async finalNormal() {
    await di('mara', 1, '¡Lo conseguiste, Noel! Las islas vuelven a subir. ¡Feliz Nochebuena!');
    await di('noel', 0, 'Sí… Aunque no dejo de pensar en el rey, solo allí arriba.');
  }
};
