import { createElement as h, Fragment, useLayoutEffect, useRef, useState } from 'react';
import { universes } from './catalog.js';
import { doomsdayLevels, getDoomsdayPriority } from './doomsday-priority.js';

export const chapters = ['La historia', 'Momentos clave', 'La conexión'];
const pad = number => String(number).padStart(2, '0');
const paths = {
  index: 'M4 6h4m3 0h9M4 12h4m3 0h9M4 18h4m3 0h9',
  time: 'M4 12h16',
  expand: 'M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4',
  prev: 'm14 6-6 6 6 6',
  next: 'm10 6 6 6-6 6',
  notes: 'M4 5h16v12H9l-5 4zM8 9h8M8 13h5',
  tick: 'm4 12 5 5L20 6'
};

function Glyph({ name }) {
  return h('svg', {
    viewBox: '0 0 24 24', 'aria-hidden': true, fill: 'none', stroke: 'currentColor',
    strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round'
  },
  h('path', { d: paths[name] }),
  name === 'time' && h('circle', { cx: 7, cy: 12, r: 2 }),
  name === 'time' && h('circle', { cx: 17, cy: 12, r: 2 }));
}

const iron = [
  {
    heading: 'El precio de fabricar armas',
    text: 'Durante su cautiverio, Tony Stark descubre que sus propias armas han llegado a manos de quienes lo secuestraron. Con ayuda de Yinsen, construye una armadura para escapar. Al volver a casa, decide cerrar la división de armas de su empresa.'
  },
  { heading: 'Dos armaduras, dos decisiones' },
  { heading: 'Nick Fury cambia la escala de la historia' }
];

function FilmHeader({ mapUrl, onTimeline, onIndex, onFullscreen }) {
  const multiverse = mapUrl === '#multiverse';
  function followTimeline(event) {
    if (event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    onTimeline();
  }

  return h('header', { className: 'bar' },
    h('a', {
      className: 'brand', href: mapUrl, 'aria-label': multiverse ? 'Marvel Atlas, mapa del multiverso' : 'Marvel Atlas, línea del tiempo',
      onClick: followTimeline
    }, h('b', null, 'MARVEL'), h('span', null, 'ATLAS')),
    h('nav', null,
      h('button', { type: 'button', 'data-action': 'index', onClick: () => onIndex() },
        h(Glyph, { name: 'index' }), h('span', null, 'Buscar título')
      ),
      h('button', { type: 'button', 'data-action': 'timeline', onClick: onTimeline },
        h(Glyph, { name: 'time' }), h('span', null, multiverse ? 'Volver al mapa' : 'Volver a la línea')
      ),
      h('button', {
        type: 'button', className: 'square', 'data-action': 'full', 'aria-label': 'Pantalla completa',
        title: 'Pantalla completa (F)', onClick: onFullscreen
      }, h(Glyph, { name: 'expand' }))
    )
  );
}

function SlideCopy({ movie, chapter }) {
  const special = movie.id === 'iron-man' ? iron[chapter] : null;
  if (chapter === 0) return h(Fragment, null,
    h('h2', null, special?.heading || movie.tagline),
    h('p', { className: 'narration' }, special?.text || movie.synopsis)
  );
  if (chapter === 1) return h(Fragment, null,
    h('h2', null, special?.heading || 'Tres momentos para recordar'),
    h('ol', { className: 'beats' }, movie.moments.map((moment, index) => h('li', { key: index }, moment)))
  );
  return h(Fragment, null,
    h('h2', null, special?.heading || (movie.kind === 'series' ? 'Lo que deja esta serie' : 'Lo que deja esta película')),
    h('p', { className: 'narration' }, movie.connection),
    h('div', { className: 'era' }, h('small', null, 'En la cronología'), h('span', null, movie.era))
  );
}

function SpeakerNotes({ movie, chapter }) {
  const questions = [
    '¿Qué problema obliga a actuar al personaje principal?',
    '¿Qué decisión cambia el desenlace?',
    '¿Qué cambia en este universo al terminar la película?'
  ];
  const answers = [movie.characters.join(' · '), movie.moments.at(-1), movie.connection];
  return h('aside', { className: 'speaker' },
    h('strong', null, 'Para explicar en voz alta'),
    h('p', null, questions[chapter]),
    h('p', null, answers[chapter])
  );
}

function FilmFrame({ movie, frames }) {
  const [attempt, setAttempt] = useState(0);
  const image = useRef(null);
  const frame = frames[attempt];
  const failed = frames.length > 0 && !frame;
  const source = frame?.source || frames.at(-1)?.source;
  const archive = frames[0]?.kind === 'poster' ? 'Imagen oficial' : movie.kind === 'series' ? 'Archivo de la serie' : 'Archivo de cine';

  function recover() {
    setAttempt(current => current === attempt ? current + 1 : current);
  }

  useLayoutEffect(() => {
    if (image.current?.complete && !image.current.naturalWidth) {
      setAttempt(current => current === attempt ? current + 1 : current);
    }
  }, [attempt]);

  return h('figure', { className: 'plate' },
    h('div', { className: 'image-box' },
      h('p', { className: 'photo-status' }, frame ? 'Cargando imagen…' :
        failed ? 'La fuente externa no pudo cargar la imagen.' : 'Imagen no disponible.'),
      frame && h('img', {
        key: attempt, ref: image, id: 'frame-img', referrerPolicy: 'no-referrer',
        src: frame.url, alt: frame.caption, onError: recover
      })
    ),
    h('figcaption', null,
      h('b', { id: 'frame-kind' }, archive),
      h('span', { id: 'frame-caption' }, frame?.caption || (failed ? movie.originalTitle : movie.title)),
      source && h('a', {
        id: 'frame-source', href: source, target: '_blank', rel: 'noopener noreferrer',
        'aria-label': 'Fuente de la imagen'
      }, failed ? 'Abrir imagen en su fuente' : 'Fuente de la imagen')
    )
  );
}

export function Film({
  movie, filmIndex, count, chapter, stills = [], poster, nextIsSeries, mapUrl, notes, seen, onTimeline, onIndex,
  onFullscreen, onAdvance, onToggleNotes, onToggleSeen, onChapter
}) {
  const universe = universes.find(entry => entry.id === movie.universe);
  const series = movie.kind === 'series';
  const priority = series ? undefined : getDoomsdayPriority(movie.id);
  const photos = stills.filter(scene => scene.url && scene.source);
  const start = photos.length ? chapter % photos.length : 0;
  const posterSources = series ? [...new Set([poster?.file, poster?.url, poster?.fallbackUrl].filter(Boolean))] : [];
  const frames = photos.length ? photos.slice(start).concat(photos.slice(0, start)) : posterSources.map(url => ({
    url, source: poster.source || movie.source, caption: 'Imagen de ' + movie.title, kind: 'poster'
  }));
  const lastChapter = chapter === chapters.length - 1;

  return h(Fragment, null,
    h(FilmHeader, { mapUrl, onTimeline, onIndex, onFullscreen }),
    h('main', { id: 'content', className: 'sheet', 'data-media-kind': series ? 'series' : 'film' },
      h('div', { className: 'running' },
        h('span', null, h('i'), universe?.short, ' ', h('em', null, '/'), ' ', movie.saga),
        h('span', null, 'Título ', h('b', null, pad(filmIndex + 1)), ' de ', count)
      ),
      h('section', { className: 'spread', 'aria-labelledby': 'film-title' },
        h('div', { className: 'copy' },
          h('div', { className: 'film-meta' },
            series && h('span', null, 'Serie'),
            h('span', null, 'Estreno ', movie.year),
            series && movie.episodes ? h('span', null, movie.episodes, ' episodios') : null,
            movie.phase ? h('span', null, 'Fase ', movie.phase) : null,
            movie.duration ? h('span', null, movie.duration, ' min') : null
          ),
          h('h1', { id: 'film-title', tabIndex: -1, className: movie.title.length > 27 ? 'long' : '' }, movie.title),
          priority && h('div', {
            className: 'film-watch-priority', 'data-doomsday-priority': '', 'data-priority': priority.level
          },
            h('div', { className: 'film-watch-priority-label' },
              h('i', { 'aria-hidden': true }),
              h('strong', null, doomsdayLevels[priority.level]),
              h('small', null, 'Rumbo a Doomsday')
            ),
            h('p', null, priority.reason)
          ),
          h('div', { className: 'part-label' }, pad(chapter + 1), ' ', h('i'), ' ', chapters[chapter]),
          h(SlideCopy, { movie, chapter }),
          movie.note && h('small', { className: 'film-note' }, movie.note)
        ),
        h(FilmFrame, { key: movie.id + '/' + chapter, movie, frames })
      ),
      h('section', { className: 'controls', 'aria-label': 'Controles de presentación' },
        h('div', { className: 'steps' }, chapters.map((label, index) => h('button', {
          key: label, type: 'button', 'data-part': index, 'aria-pressed': chapter === index,
          className: chapter === index ? 'active' : '', onClick: () => onChapter(index)
        }, h('b', null, pad(index + 1)), ' ', label))),
        h('div', { className: 'arrows' },
          h('button', {
            type: 'button', className: 'back', 'data-action': 'prev', 'aria-label': 'Diapositiva anterior',
            disabled: filmIndex === 0 && chapter === 0, onClick: () => onAdvance(-1, 'prev')
          }, h(Glyph, { name: 'prev' })),
          h('button', {
            type: 'button', className: 'forward', 'data-action': 'next',
            disabled: filmIndex === count - 1 && lastChapter, onClick: () => onAdvance(1, 'next')
          }, lastChapter ? (nextIsSeries ? 'Siguiente serie ' : 'Siguiente película ') : 'Siguiente ', h(Glyph, { name: 'next' }))
        )
      ),
      h('div', { className: 'foot' },
        h('button', { type: 'button', 'data-action': 'notes', 'aria-expanded': notes, onClick: onToggleNotes },
          h(Glyph, { name: 'notes' }), 'Notas para exponer'
        ),
        h('button', { type: 'button', 'data-action': 'seen', 'aria-pressed': seen, onClick: onToggleSeen },
          h(Glyph, { name: 'tick' }), seen ? 'Vista' : 'Marcar como vista'
        ),
        h('a', { href: movie.source, target: '_blank', rel: 'noopener noreferrer' }, series ? 'Fuente de la serie' : 'Fuente de la película'),
        h('span', { className: 'key-hint' }, '← → para avanzar o retroceder')
      ),
      notes && h(SpeakerNotes, { movie, chapter })
    )
  );
}
