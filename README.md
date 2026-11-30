# Marvel Atlas

Frontend cinematográfico en español para recorrer 96 películas de Marvel. Incluye 288 diapositivas, resúmenes, momentos clave, conexiones narrativas, cronología, búsqueda por título o personaje, filtros por universo y fase, y seguimiento de películas vistas.

## Abrir directamente

Abre **Marvel-Atlas.html** con Chrome, Edge o Firefox. El catálogo y el código están incluidos en ese archivo: no necesita Node ni un servidor. Los pósteres y las fuentes tipográficas necesitan Internet; si una imagen no está disponible, aparece una portada tipográfica.

## Ejecutar en Docker

Requisito: Docker con Compose (Docker Desktop con contenedores Linux en Windows).

Desde esta carpeta:

```sh
docker compose up -d --build
```

Abre **http://localhost:8080**. En Windows también puedes hacer doble clic en **Iniciar-Marvel.cmd**.

```sh
docker compose ps
docker compose logs -f web
docker compose down
```

El contenedor sirve el frontend con Nginx, tiene comprobación de salud en `/health` y solo publica el puerto en `127.0.0.1`. Puedes cambiar el puerto con la variable `MARVEL_PORT` (por ejemplo, `8081`). No modifica otros contenedores ni necesita base de datos, cuenta o claves de API.

**Estado de la entrega:** `docker compose config --quiet` validó la configuración. El entorno de creación denegó acceso al motor de Docker y al servidor local, por lo que aquí no se pudo construir ni arrancar el contenedor ni confirmar visualmente la web en navegador. El comando de arriba debe ejecutarse en una sesión con acceso a Docker. No se afirma que el contenedor esté corriendo.

## Desarrollo y comprobaciones

Node.js 20 o posterior. No hay dependencias de npm que instalar.

```sh
npm run dev
```

Servidor de desarrollo: **http://localhost:4173**.

```sh
npm run build
npm test
```

La compilación genera `dist/` y actualiza `Marvel-Atlas.html`. Las pruebas comprueban integridad de las 96 fichas, filtros combinados, búsqueda con acentos, separación de cronologías, escape de texto y arranque/navegación del HTML portable en un entorno DOM simulado. No sustituyen una revisión visual en navegador.

## Cómo usarlo

- **Explorar:** empieza con las 38 películas del MCU. Cambia a Todo Marvel o cualquiera de las otras colecciones. Busca por película o personaje y filtra el MCU por fase.
- **Ficha:** abre un póster para leer la historia. Despliega “Ver momentos clave y conexiones” para mostrar los spoilers.
- **Presentación:** tres diapositivas por película: historia, momentos clave y conexión. Respeta el filtro activo; desde una ficha empieza en esa película.
- **Teclado:** flechas para cambiar de diapositiva, espacio para activar o pausar el avance automático (15 segundos), `F` para pantalla completa y `Esc` para salir. En pantalla completa algunos navegadores usan el primer `Esc` para abandonar esa pantalla.
- **Línea del tiempo:** cambia entre el estreno y el orden narrativo orientativo. Las sagas y realidades alternativas aparecen en recorridos separados.
- **Mi recorrido:** guarda las películas vistas en `localStorage` de este navegador. No se sincronizan entre dispositivos ni entre `file://`, localhost:4173 y localhost:8080.

## Catálogo y alcance

| Grupo editorial | Películas |
| --- | ---: |
| MCU | 38 |
| X-Men | 13 |
| Spider-Man de Raimi y Webb | 5 |
| Spider-Verse | 2 |
| Universo Sony | 6 |
| Otros universos clásicos | 17 |
| Animación | 15 |

Corte editorial: **30 de noviembre de 2026**. Los grupos son una ayuda de navegación; no representan siete continuidades únicas. Incluye los principales largometrajes estrenados en cine y una selección amplia de animación y vídeo. No pretende incluir seriales, series, cortos, Lego, adaptaciones inéditas o todos los telefilmes de los años 70 y 80. *Hulk Vs.* se identifica como una antología de dos mediometrajes.

La cronología sigue la acción principal, no todos los flashbacks. Las ramas de X-Men, las distintas versiones de Spider-Man y otras continuidades no se fusionan artificialmente. Algunas fechas recientes son orientativas. Cuando el año narrativo no está definido, la etiqueta lo indica; el número interno solo permite ordenar. En películas estrenadas el mismo año, el orden de estreno conserva el orden editorial del catálogo, no necesariamente el día exacto de estreno en cada país.

La ficha de *Spider-Man: Brand New Day* se limita a información oficial verificada; señala expresamente que no se ha inventado un desenlace. No se incluyen resúmenes de películas futuras.

## Archivos

- `src/app.js`: interfaz, navegación, presentación y almacenamiento local.
- `src/styles.css`: estilos adaptables a escritorio y móvil.
- `src/catalog.js`: búsquedas, filtros y agrupación narrativa.
- `src/movies.json` y `src/other-movies.json`: contenido editable.
- `src/assets.json`: URLs de imágenes y sus páginas de origen.
- `scripts/build.mjs`: genera el frontend distribuible y el HTML portable.
- `scripts/server.mjs`: servidor local sin dependencias.
- `Dockerfile`, `compose.yaml`, `nginx.conf`: ejecución con Docker.

Para añadir una película, copia una ficha y asigna un `id` único, su grupo, contenido, `wikiTitle` y fuente. El total y la presentación se actualizan automáticamente. Recompila el HTML después de editar los datos.

## Imágenes y fuentes

Las imágenes son pósteres y fotografías promocionales de sus respectivos titulares. Las URLs de origen aparecen en `assets.json`. Las fichas restantes intentan recuperar la miniatura pública de Wikipedia cuando entran en pantalla; no necesitan una API key. La miniatura puede no existir, corresponder a una página recopilatoria o estar limitada por el proveedor. En esos casos se conserva la portada tipográfica. No hay imágenes descargadas ni un compromiso de disponibilidad de terceros.

Las fuentes argumentales están indicadas en cada ficha y en “Fuentes y créditos”. Los textos son resúmenes originales en español. Proyecto fan, sin afiliación con Marvel, Disney, Sony ni sus distribuidores.
