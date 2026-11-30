import { createElement as h } from 'react';

const crossings = [
  {
    year: 2012, film: 'The Avengers', id: 'avengers',
    question: '¿Por qué acaban seis héroes en Nueva York?',
    explanation: 'Loki llega desde Asgard para robar el Teseracto, el cubo que Steve había arrebatado a HYDRA durante la guerra. Para cerrar el portal que abre sobre Manhattan, Nick Fury reúne a Steve, Tony, Thor y Bruce con Natasha y Clint. Nueva York se convierte en la primera batalla de los seis como equipo.',
    leads: [['first-avenger', 'El primer vengador'], ['thor', 'Thor'], ['iron-man-2', 'Iron Man 2']]
  },
  {
    year: 2015, film: 'Era de Ultrón', id: 'age-of-ultron',
    question: '¿Qué tiene que ver el cetro de Loki con Visión?',
    explanation: 'Tony y Bruce estudian la inteligencia que encuentran dentro del cetro y su experimento da vida a Ultrón. Más tarde, JARVIS, el cuerpo sintético de Ultrón y la Gema de la Mente del cetro se combinan para crear a Visión. Wanda acaba luchando a su lado para salvar a los civiles de Sokovia.',
    leads: [['avengers', 'The Avengers']]
  },
  {
    year: 2016, film: 'Civil War', id: 'civil-war',
    question: '¿Cómo entran T’Challa y Peter Parker en la pelea?',
    explanation: 'Tras las muertes de civiles en Sokovia y Lagos, los gobiernos quieren supervisar a los Avengers. Steve rechaza el acuerdo y protege a Bucky, acusado del atentado que mató al padre de T’Challa. T’Challa sale a buscarlo y Tony recluta a Peter Parker. Los nuevos héroes se conocen cuando el equipo ya está dividido.',
    leads: [['winter-soldier', 'El Soldado del Invierno'], ['age-of-ultron', 'Era de Ultrón']]
  },
  {
    year: 2018, film: 'Infinity War', id: 'infinity-war',
    question: '¿Dónde se cruzan los Guardianes con los Avengers?',
    explanation: 'Los Guardianes rescatan a Thor tras el ataque de Thanos a la nave asgardiana. Rocket y Groot acompañan a Thor a buscar un arma. Quill, Drax y Mantis combaten junto a Tony, Peter y Strange en Titán. En Wakanda, T’Challa y los aliados de Steve protegen la gema de Visión. Thanos termina reuniendo las seis gemas.',
    leads: [['ragnarok', 'Thor: Ragnarok'], ['guardians', 'Guardianes de la Galaxia'], ['black-panther', 'Black Panther']]
  },
  {
    year: 2019, film: 'Endgame', id: 'endgame',
    question: '¿Cómo consigue Ant-Man reunir otra vez al equipo?',
    explanation: 'Scott sale del Reino Cuántico cinco años después del chasquido, aunque para él solo han pasado horas. Esa diferencia le da una idea: usar el reino para visitar el pasado y recuperar las gemas. Hulk trae de vuelta a los desaparecidos. Los portales reúnen en la batalla final a héroes que antes luchaban en planetas distintos.',
    leads: [['ant-man-wasp', 'Ant-Man and the Wasp'], ['infinity-war', 'Infinity War']]
  },
  {
    year: 2021, film: 'Spider-Man: sin camino a casa', id: 'no-way-home',
    question: '¿De dónde vienen los otros dos Peter Parker?',
    explanation: 'Peter pide a Strange que el mundo olvide su identidad. Al alterarse el hechizo, cruzan villanos y dos Spider-Man de otras realidades. Uno vivió la trilogía de Sam Raimi y el otro, las películas de Marc Webb. Ambos ayudan al Peter del MCU a curar a los villanos y después vuelven a sus propios universos.',
    leads: [['far-from-home', 'Spider-Man: lejos de casa'], ['doctor-strange', 'Doctor Strange']]
  },
  {
    year: 2023, film: 'The Marvels', id: 'the-marvels',
    question: '¿Por qué Carol, Monica y Kamala tienen que actuar juntas?',
    explanation: 'Monica, a quien Carol conoció de niña, ahora puede percibir y manipular energía. Cuando sus poderes quedan enlazados con los de Carol y Kamala, las tres intercambian posiciones al usarlos a la vez. Aprenden a coordinar los saltos para detener a Dar-Benn. Al cerrar una brecha entre universos, Monica queda al otro lado.',
    leads: [['captain-marvel', 'Capitana Marvel']]
  },
  {
    year: 2025, film: 'Thunderbolts*', id: 'thunderbolts',
    question: '¿Qué une a personajes de Black Widow, Ant-Man y Capitán América?',
    explanation: 'Yelena y Ghost sobreviven a una trampa de Valentina junto a John Walker y Bob. Red Guardian y Bucky terminan uniéndose a ellos. Cuando el Vacío de Bob envuelve Nueva York, Yelena entra para buscarlo y el grupo la sigue. Después del rescate, Valentina los presenta públicamente como los Nuevos Avengers.',
    leads: [['black-widow', 'Black Widow'], ['ant-man-wasp', 'Ant-Man and the Wasp'], ['winter-soldier', 'El Soldado del Invierno']]
  }
];

function FilmButton({ id, label, onOpenMovie }) {
  return h('button', { type: 'button', 'data-map-movie': id, onClick: () => onOpenMovie(id) }, label);
}

export function Crossings({ onOpenMovie }) {
  return h('details', { className: 'mcu-crossings' },
    h('summary', null, 'Ocho cruces explicados ', h('small', null, 'Incluye desenlaces')),
    h('div', { className: 'mcu-crossings-list' }, crossings.map(crossing =>
      h('details', { className: 'mcu-crossing', key: crossing.id },
        h('summary', null,
          h('span', null, crossing.year + ' · ' + crossing.film),
          h('strong', null, crossing.question)
        ),
        h('p', null, crossing.explanation),
        h('div', { className: 'mcu-crossing-films' },
          h('span', null, 'Películas que llevan al cruce'),
          crossing.leads.map(([id, label]) => h(FilmButton, { key: id, id, label, onOpenMovie }))
        ),
        h('div', { className: 'mcu-crossing-films' },
          h('span', null, 'El encuentro'),
          h(FilmButton, { id: crossing.id, label: crossing.film, onOpenMovie })
        )
      )
    ))
  );
}
