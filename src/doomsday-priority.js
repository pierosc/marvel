export const doomsdayLevels = {
  essential: 'Imprescindible',
  recap: 'Con el resumen basta',
  optional: 'Opcional'
};

// The ratings guide a rewatch before Avengers: Doomsday.
// Film selection draws on the official Countdown to Doomsday and announced cast.
const priorities = new Map([
  ['iron-man', ['recap', 'Presenta a Tony Stark y la iniciativa que dará pie a los Avengers.']],
  ['incredible-hulk', ['recap', 'Presenta el conflicto entre Bruce Banner, el general Ross y Emil Blonsky.']],
  ['iron-man-2', ['recap', 'Presenta a Natasha Romanoff y amplía el papel de S.H.I.E.L.D. en la iniciativa Avengers.']],
  ['thor', ['recap', 'Presenta Asgard y la rivalidad entre Thor y Loki antes de que los Avengers se reúnan.']],
  ['first-avenger', ['essential', 'Presenta a Steve, Peggy y Bucky, y explica cómo empieza el legado del escudo.']],
  ['avengers', ['essential', 'Reúne al equipo original y establece su vínculo con Loki y el Teseracto.']],
  ['iron-man-3', ['optional', 'Explora el efecto de la batalla de Nueva York en la vida de Tony Stark.']],
  ['dark-world', ['recap', 'El Éter y la relación entre Thor y Loki sirven de puente hacia la Saga del Infinito.']],
  ['winter-soldier', ['recap', 'Presenta a Sam Wilson y recupera el vínculo entre Steve Rogers y Bucky Barnes.']],
  ['guardians', ['recap', 'Presenta a los Guardianes, a las hijas de Thanos y el peligro de una Gema del Infinito.']],
  ['age-of-ultron', ['recap', 'Presenta a Wanda y Visión, y explica por qué Sokovia divide al equipo más adelante.']],
  ['ant-man', ['recap', 'Presenta a Scott Lang y las partículas Pym, claves para entender el Reino Cuántico.']],
  ['civil-war', ['essential', 'La disputa entre Steve y Tony cambia el equipo y reúne a Sam, Bucky y T’Challa.']],
  ['doctor-strange', ['recap', 'Presenta a Strange, Wong y las reglas básicas de la magia entre dimensiones.']],
  ['guardians-2', ['optional', 'Profundiza en la familia de Peter Quill y en la relación entre Gamora y Nebula.']],
  ['homecoming', ['optional', 'Desarrolla el vínculo entre Peter Parker y Tony Stark en una aventura de Nueva York.']],
  ['ragnarok', ['recap', 'Explica dónde están Thor, Loki y Hulk antes de que empiece Infinity War.']],
  ['black-panther', ['recap', 'Presenta Wakanda, su vínculo con el vibranio y las figuras que rodean a Shuri.']],
  ['infinity-war', ['essential', 'Thanos reúne las Gemas y pone en marcha el conflicto que continúa en Endgame.']],
  ['ant-man-wasp', ['recap', 'Su escena de créditos explica la relación entre Scott Lang y el Reino Cuántico en Endgame.']],
  ['captain-marvel', ['recap', 'Presenta a Carol Danvers y explica por qué Nick Fury puede pedirle ayuda.']],
  ['endgame', ['essential', 'Cierra la Saga del Infinito y deja al equipo en el punto del que parte Doomsday.']],
  ['far-from-home', ['recap', 'Su desenlace explica por qué Peter Parker necesita recurrir a Doctor Strange.']],
  ['black-widow', ['recap', 'Presenta a Yelena y al Guardián Rojo, y su historia familiar antes de Thunderbolts*.']],
  ['shang-chi', ['recap', 'Presenta a Shang-Chi, el poder de los Diez Anillos y su primer contacto con los Avengers.']],
  ['eternals', ['recap', 'Su conflicto con los Celestiales da contexto al recurso que se disputa en Brave New World.']],
  ['no-way-home', ['essential', 'El encuentro de los tres Spider-Man muestra cómo un hechizo puede conectar universos.']],
  ['multiverse-madness', ['essential', 'Explica qué son las incursiones y por qué viajar entre universos puede ser peligroso.']],
  ['love-thunder', ['recap', 'Sitúa a Thor y a Nueva Asgard después de la Saga del Infinito.']],
  ['wakanda-forever', ['essential', 'Shuri, Namor y Talokan redefinen el papel de Wakanda y sus alianzas.']],
  ['quantumania', ['recap', 'Explora el Reino Cuántico y la relación de Scott con Cassie, ya adulta.']],
  ['guardians-3', ['optional', 'Cierra el recorrido de Rocket y desarrolla el futuro de los Guardianes.']],
  ['the-marvels', ['recap', 'La escena de créditos de Mónica da contexto para entender el cruce entre universos.']],
  ['deadpool-wolverine', ['essential', 'La AVT interviene en la historia de Wade y conecta la continuidad de Fox con el multiverso del MCU.']],
  ['brave-new-world', ['essential', 'Muestra a Sam como Capitán América y el nuevo papel de Joaquín Torres.']],
  ['thunderbolts', ['essential', 'Reúne a Yelena, Bucky y los demás integrantes del equipo anunciado para Doomsday.']],
  ['fantastic-four-first-steps', ['essential', 'Presenta a la familia Richards y a los Cuatro Fantásticos de la Tierra-828.']],
  ['brand-new-day', ['recap', 'Retoma la vida de Peter tras No Way Home y cruza su historia con la de Bruce Banner.']],

  ['x-men', ['essential', 'Presenta al equipo clásico de Fox y el conflicto de fondo entre Xavier y Magneto.']],
  ['x2', ['essential', 'Presenta a Nightcrawler y pone a los X-Men y Magneto ante una amenaza común.']],
  ['x-men-last-stand', ['recap', 'Introduce a Beast en el equipo original y su papel frente a la cura mutante.']],
  ['wolverine-origins', ['optional', 'Explora el pasado de Logan, Victor Creed y el programa Arma X.']],
  ['x-men-first-class', ['recap', 'Cuenta cómo empezaron la amistad y la rivalidad de Charles Xavier y Erik Lehnsherr.']],
  ['the-wolverine', ['optional', 'Sigue a Logan en Japón y explora el costo personal de su capacidad de sanar.']],
  ['days-of-future-past', ['essential', 'Reúne a dos generaciones de mutantes y muestra cómo se puede reescribir una línea temporal.']],
  ['deadpool', ['recap', 'Presenta a Wade Wilson y la versión de los X-Men que conoce antes de su cruce con la AVT.']],
  ['x-men-apocalypse', ['optional', 'Explora cómo se forma el equipo joven en la línea temporal reescrita.']],
  ['logan', ['recap', 'Da contexto al futuro de Logan y a varias referencias en Deadpool & Wolverine.']],
  ['deadpool-2', ['recap', 'Presenta los viajes temporales de Cable, un antecedente en la ruta de Wade.']],
  ['dark-phoenix', ['optional', 'Desarrolla la historia de Jean Grey en la continuidad reescrita de Fox.']],
  ['new-mutants', ['optional', 'Explora un grupo nuevo de mutantes y sus poderes en un hospital aislado.']],
  ['spider-man-2002', ['recap', 'Presenta al Peter de Tobey Maguire y su historia con Norman Osborn antes del cruce.']],
  ['spider-man-2', ['recap', 'Explica la historia entre el Peter de Tobey y Otto Octavius antes de No Way Home.']],
  ['spider-man-3', ['recap', 'Presenta el vínculo de Flint Marko con el Peter de Tobey antes de volver a verlo.']],
  ['amazing-spider-man', ['recap', 'Presenta al Peter de Andrew Garfield y al doctor Connors antes del cruce.']],
  ['amazing-spider-man-2', ['recap', 'Explica el vínculo entre Peter, Gwen y Electro al que vuelve No Way Home.']],
  ['into-spider-verse', ['optional', 'Presenta a Miles Morales y un primer cruce animado de héroes arácnidos.']],
  ['across-spider-verse', ['optional', 'Explora las reglas del Spider-Verso animado a través de Miles y Miguel O’Hara.']],
  ['venom', ['optional', 'Presenta a Eddie Brock y su vínculo con el simbionte en su propio universo.']],
  ['venom-carnage', ['recap', 'La escena de créditos explica el breve cruce de Eddie Brock con la ruta de Peter.']],
  ['venom-last-dance', ['optional', 'Continúa la aventura de Eddie y Venom tras su breve visita a otro universo.']],
  ['blade', ['recap', 'Presenta al Blade de Wesley Snipes, una referencia de las películas de Marvel anteriores al MCU.']],
  ['blade-2', ['optional', 'Amplía el mundo de los vampiros y las alianzas que Blade acepta para combatirlos.']],
  ['blade-trinity', ['optional', 'Presenta a los Nightstalkers y desarrolla la última aventura de esa trilogía.']],
  ['fantastic-four-2005', ['recap', 'Presenta al equipo original de Fox y ayuda a distinguirlo de la familia de la Tierra-828.']],
  ['silver-surfer', ['optional', 'Ofrece la versión de Fox de Silver Surfer y su relación con Galactus.']],
  ['fantastic-four-2015', ['optional', 'Reimagina el origen del equipo con un viaje a otra dimensión.']],
  ['daredevil-2003', ['optional', 'Explora la historia de Matt Murdock y Elektra en la continuidad de Fox.']],
  ['elektra', ['recap', 'Completa la historia de la Elektra de Fox y su relación con la Mano.']]
]);

export function getDoomsdayPriority(id) {
  const entry = priorities.get(id);
  if (!entry) return undefined;
  const [level, reason] = entry;
  return { level, reason };
}
