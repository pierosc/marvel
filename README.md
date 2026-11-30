# Marvel Atlas

[Abrir el mapa del MCU](https://pierosc.github.io/marvel/)

El mapa principal explica las seis fases del MCU. Las líneas muestran cómo se encuentran las franquicias. Pulsa una película para abrir sus tres diapositivas con el argumento, los momentos clave y sus consecuencias. Cada resumen tiene un enlace propio, por ejemplo [Iron Man](https://pierosc.github.io/marvel/#movie/iron-man/1). Vuelve al [mapa](https://pierosc.github.io/marvel/#timeline) para elegir otra película.

La selección reúne 96 largometrajes en siete grupos. Incluye 38 películas del MCU y otras 58 de X-Men, Spider-Man, Spider-Verse, Sony, adaptaciones clásicas y animación. Las continuidades alternativas tienen recorridos propios. Las fechas narrativas son orientativas cuando una historia abarca varios años. El alcance editorial son las películas, sin capítulos ni temporadas de Netflix.

## GitHub Pages

GitHub Pages sirve la carpeta `docs/` de la rama `main` en `/marvel/`. Para actualizar el sitio después de modificar el mapa, los textos o las fotografías, ejecuta los siguientes comandos en la carpeta del proyecto con Node.js 20 o posterior.

```sh
npm run build
npm test
```

La compilación actualiza `docs/`, `dist/` y `Marvel-Atlas.html`. Sube los archivos generados junto con los cambios de código para publicar la nueva edición.

## Abrir en una computadora

Abre `Marvel-Atlas.html` directamente para presentar sin instalar dependencias. El mapa, los textos y los controles están integrados en ese archivo. Las fotografías y los fotogramas proceden de fuentes externas y requieren Internet. Cada imagen tiene un pie y una página de origen.

Para usar el servidor de desarrollo, ejecuta `npm run dev` y abre `http://localhost:4173`.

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
- `src/mcu-map.js` y `src/mcu-map.css` contienen el mapa, sus cruces y sus controles.
- `src/app.js` controla la presentación y la selección de películas. Los estilos están en `src/styles.css`.
- `scripts/build.mjs` prepara ambas distribuciones y la versión portable.

La selección original se cerró el 30 de noviembre de 2026. Las imágenes promocionales pertenecen a sus respectivos titulares. Proyecto fan.
