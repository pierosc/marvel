import { createElement as h } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { App } from './app.js';

const container = document.querySelector('#app');
const files = ['movies', 'other-movies', 'assets', 'stills', 'series'];

async function loadDataset() {
  if (globalThis.MARVEL_ATLAS_DATA) return globalThis.MARVEL_ATLAS_DATA;
  return Promise.all(files.map(async name => {
    const response = await fetch('./src/' + name + '.json');
    if (!response.ok) throw new Error('No se pudo cargar ' + name + '.json');
    return response.json();
  }));
}

async function start() {
  try {
    const dataset = await loadDataset();
    if (container.hasAttribute('data-prerendered')) {
      hydrateRoot(container, h(App, { dataset }));
    } else {
      createRoot(container).render(h(App, { dataset, initialHash: location.hash }));
    }
  } catch (error) {
    createRoot(container).render(h('main', { className: 'sheet' },
      h('h1', null, 'No se pudo cargar la presentación'),
      h('p', null, 'Recarga la página para volver a intentarlo.')
    ));
    console.error(error);
  }
}

start();
