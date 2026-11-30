# Marvel Atlas

[Abrir el mapa del multiverso](https://pierosc.github.io/marvel/)

Las películas de Tobey Maguire, Andrew Garfield y Tom Holland tienen líneas propias que se unen en *Spider-Man: No Way Home*. Las rutas de los X-Men, los Avengers y los Cuatro Fantásticos aportan contexto para *Avengers: Doomsday*. La leyenda distingue continuidad, cruces en pantalla, anuncios del estudio y contexto narrativo.

Selecciona una portada para abrir las diapositivas de la película. Desliza el mapa para recorrerlo en el móvil o usa los saltos a *No Way Home* y *Doomsday*. Desde el encabezado puedes abrir el índice completo o la cronología del MCU. Cada resumen tiene su propio enlace. [Abrir No Way Home](https://pierosc.github.io/marvel/#movie/no-way-home/1)

- El orden de estreno comienza con *Iron Man* y permite saltar directamente a cualquiera de las seis fases. [Ver los estrenos](https://pierosc.github.io/marvel/#timeline)
- El orden de la historia empieza con Steve Rogers en la Segunda Guerra Mundial. Las portadas muestran en qué época sucede cada aventura. Las historias de Deadpool y de los Cuatro Fantásticos tienen tramos propios. [Ver la cronología narrativa](https://pierosc.github.io/marvel/#timeline/story)

La selección reúne 96 largometrajes en siete grupos. Incluye 38 películas del MCU y otras 58 de X-Men, Spider-Man, Spider-Verse, Sony, adaptaciones clásicas y animación. Las continuidades alternativas tienen recorridos propios. Las fechas narrativas son orientativas cuando una historia abarca varios años. El alcance editorial son las películas, sin capítulos ni temporadas de Netflix.

## GitHub Pages

GitHub Pages sirve la carpeta `docs/` de la rama `main` en `/marvel/`. Para actualizar el sitio después de modificar el mapa, los textos o las fotografías, ejecuta los siguientes comandos en la carpeta del proyecto con Node.js 20 o posterior.

```sh
npm ci
npm run build
npm test
```

La compilación actualiza `docs/`, `dist/` y `Marvel-Atlas.html`. Sube los archivos generados junto con los cambios de código para publicar la nueva edición.

La portada de Pages y la entrada `linea-del-tiempo.html` incluyen el código, los estilos y los datos del mapa en el HTML. Los carteles locales se cargan desde `assets/posters/`. [Abrir la cronología del MCU](https://pierosc.github.io/marvel/linea-del-tiempo.html#timeline)

## Abrir en una computadora

Abre `Marvel-Atlas.html` directamente para presentar sin instalar dependencias. El mapa, las portadas integradas, los textos y los controles funcionan sin conexión. Los fotogramas de las diapositivas se cargan desde sus fuentes y requieren Internet. Cada fotograma tiene un pie y un enlace a la fuente.

Para usar el servidor de desarrollo, ejecuta `npm ci`, luego `npm run dev`, y abre `http://localhost:4173`.

## Docker

Con Docker Desktop en modo Linux, ejecuta el siguiente comando desde la carpeta del proyecto.

```sh
docker compose up -d --build
```

El puerto predeterminado es `8080`. En Windows, si ya está ocupado, puedes iniciar el sitio en el puerto 8088.

```powershell
$env:MARVEL_PORT = "8088"
docker compose up -d --build
```

Abre `http://localhost:8088` si elegiste ese puerto. Usa `docker compose down` para detenerlo.

## Edición

- `src/movies.json` y `src/other-movies.json` contienen las películas, su narración y sus fuentes.
- `src/stills.json` conserva las imágenes de escenas, sus pies y créditos. `src/assets.json` conserva las fuentes de los carteles.
- `src/multiverse-data.js` define las ramas, sus relaciones y las fuentes. `src/multiverse-map.js` y `src/multiverse-map.css` dibujan el mapa.
- `src/mcu-map.js` y `src/mcu-map.css` contienen la cronología del MCU y sus controles.
- `src/app.js` y `src/guide-index.js` contienen los componentes de React para la presentación y el catálogo. Los estilos están en `src/styles.css`.
- `scripts/build.mjs` genera el HTML inicial del mapa, empaqueta el JavaScript con esbuild y prepara ambas distribuciones y la versión portable.

La selección original se cerró el 30 de noviembre de 2026. Las imágenes promocionales pertenecen a sus respectivos titulares. Proyecto fan.
