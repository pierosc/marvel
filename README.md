# Marvel Atlas

[Abrir el mapa del multiverso](https://pierosc.github.io/marvel/)

El mapa se lee de izquierda a derecha según cuándo ocurren los acontecimientos. Por ejemplo, *Era de Ultrón* precede a *Civil War*, y *WandaVision* comienza después de *Endgame*. La AVT de *Loki* y las realidades de *What If…?* tienen espacios propios. Las fechas orientativas se indican junto a los títulos.

Las rutas se agrupan por Tierra o continuidad en el margen izquierdo y en el menú **Rutas**. Pasa el puntero sobre el nombre de una ruta para resaltarla y ver su Tierra. Pulsa el nombre para fijar o quitar el resaltado. Pulsa el encabezado de una Tierra para plegar o desplegar sus rutas en el mapa. Las películas de Tobey Maguire, Andrew Garfield y Tom Holland se unen en *Spider-Man: No Way Home*. Las rutas de los X-Men, los Avengers y los Cuatro Fantásticos aportan contexto para *Avengers: Doomsday*.

La leyenda **Rumbo a Doomsday** indica la prioridad de cada película. El aro dorado doble señala **Imprescindible**, el celeste liso señala **Con el resumen basta** y el gris punteado señala **Opcional**. Pasa el puntero sobre una categoría para resaltarla, o púlsala para fijar el resaltado. Vuelve a pulsarla para desactivarlo. Pasa el puntero o enfoca una miniatura para leer el motivo de su clasificación, que también aparece en la ficha. La selección se basa en la guía de visionado y las conexiones anunciadas. [Guía de Disney+](https://www.disneyplus.com/explore/articles/countdown-to-avengers-doomsday) · [Conexiones publicadas por Disney](https://thewaltdisneycompany.com/news/russo-brothers-avengers-endgame-doomsday/)

Arrastra el mapa con el botón izquierdo del mouse o con el dedo. Usa la rueda para acercar o alejar el punto bajo el cursor. Los controles **+**, **−** y **Ver mapa completo** también funcionan con el teclado y en pantallas táctiles. El menú **Rutas** te lleva a una línea y cada título abre su ficha. [Abrir No Way Home](https://pierosc.github.io/marvel/#movie/no-way-home/1)

- El orden de estreno comienza con *Iron Man* y permite saltar directamente a cualquiera de las seis fases. [Ver los estrenos](https://pierosc.github.io/marvel/#timeline)
- El orden de la historia empieza con Steve Rogers en la Segunda Guerra Mundial. Las portadas muestran en qué época sucede cada aventura. Las historias de Deadpool y de los Cuatro Fantásticos tienen tramos propios. [Ver la cronología narrativa](https://pierosc.github.io/marvel/#timeline/story)

La selección reúne 60 películas y 13 fichas de series o temporadas relacionadas con sus historias, como *WandaVision*, *Loki*, *Agatha All Along* y *Ms. Marvel*. La animación incluida corresponde a *What If…?*.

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

Abre `Marvel-Atlas.html` directamente para presentar sin instalar dependencias. El mapa, las portadas integradas, los textos y los controles funcionan sin conexión. Las imágenes externas del mapa y los fotogramas de las diapositivas se cargan desde sus fuentes y requieren Internet. Cada fotograma de las diapositivas tiene un pie y un enlace a la fuente.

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
- `src/series.json` contiene las series y temporadas incluidas. `src/narrative-time.js` define su ubicación y la de las películas en la cronología compartida.
- `src/stills.json` conserva las imágenes de escenas, sus pies y créditos. `src/assets.json` conserva las fuentes de los carteles.
- `src/multiverse-data.js` define las ramas, sus relaciones y las fuentes. `src/multiverse-map.js` y `src/multiverse-map.css` dibujan el mapa.
- `src/mcu-map.js` y `src/mcu-map.css` contienen la cronología del MCU y sus controles.
- `src/app.js` y `src/guide-index.js` contienen los componentes de React para la presentación y el catálogo. Los estilos están en `src/styles.css`.
- `scripts/build.mjs` genera el HTML inicial del mapa, empaqueta el JavaScript con esbuild y prepara ambas distribuciones y la versión portable.

La selección original se cerró el 30 de noviembre de 2026. Las imágenes promocionales pertenecen a sus respectivos titulares. Proyecto fan.
