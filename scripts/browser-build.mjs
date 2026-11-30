import { fileURLToPath } from 'node:url';

export const root = fileURLToPath(new URL('../', import.meta.url));
export const browserScript = 'src/app.js';
export const dataFiles = ['movies.json', 'other-movies.json', 'assets.json', 'stills.json', 'series.json'];
export const styleFiles = ['styles.css', 'mcu-map.css', 'multiverse-map.css'];

export function browserBuildOptions(production) {
  return {
    absWorkingDir: root,
    entryPoints: ['src/client.js'],
    bundle: true,
    write: false,
    format: 'iife',
    minify: production,
    sourcemap: production ? false : 'inline',
    target: 'es2020',
    define: { 'process.env.NODE_ENV': JSON.stringify(production ? 'production' : 'development') }
  };
}
