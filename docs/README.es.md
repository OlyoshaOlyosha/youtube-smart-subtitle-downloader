# YouTube Smart Subtitle Downloader

[English](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader#readme) | [Español](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/docs/README.es.md) | [Português (BR)](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/docs/README.pt.md) | [हिन्दी](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/docs/README.hi.md) | [Bahasa Indonesia](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/docs/README.id.md) | [Deutsch](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/docs/README.de.md) | [Français](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/docs/README.fr.md) | [Русский](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/docs/README.ru.md)

[![Firefox](https://img.shields.io/badge/Firefox-supported-d9480f.svg?logo=firefox&logoColor=white)](#)
[![Chrome](https://img.shields.io/badge/Chrome-supported-1a73e8.svg?logo=googlechrome&logoColor=white)](#)
[![Tampermonkey](https://img.shields.io/badge/Tampermonkey-2e7d32.svg?logo=tampermonkey&logoColor=white)](https://www.tampermonkey.net/)
[![GreasyFork installs](https://img.shields.io/greasyfork/dt/610376?color=1a7f37&logo=greasyfork&logoColor=white)](https://greasyfork.org/en/scripts/610376-youtube-smart-subtitle-downloader)
[![GreasyFork version](https://img.shields.io/greasyfork/v/610376?logo=greasyfork&logoColor=white)](https://greasyfork.org/en/scripts/610376-youtube-smart-subtitle-downloader)
[![Release](https://img.shields.io/github/v/release/OlyoshaOlyosha/youtube-smart-subtitle-downloader?logo=github&logoColor=white)](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/releases)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/LICENSE)

Un userscript de Tampermonkey que añade un panel de subtítulos a YouTube y te permite descargar cualquier pista de subtítulos disponible como **TXT** o **SRT** - incluidos los subtítulos generados por el script de traducción de voz VOT, que YouTube nunca expone - con un filtro opcional de [SponsorBlock](https://sponsor.ajay.app/).

Funciona en vídeos normales y en Shorts.

![Subtitle panel on a YouTube video](https://raw.githubusercontent.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/main/img/panel.png)

## Características

- Descarga los subtítulos de YouTube con un solo clic
- TXT (texto plano) o SRT (subtítulos con tiempos)
- Se listan todas las pistas: subtítulos manuales (azul), automáticos (gris) y traducción de voz VOT (naranja)
- Captura el PoToken de las propias peticiones del reproductor, así la descarga funciona incluso cuando una URL de subtítulos simple devuelve una respuesta vacía
- Sobrevive a la navegación SPA de YouTube y funciona en Shorts
- Interfaz en inglés, ruso, español, portugués, hindi, indonesio, alemán y francés: se detecta del navegador y se cambia en los ajustes
- Modo copiar opcional: al hacer clic en un idioma se copian los subtítulos al portapapeles en lugar de descargar un archivo
- Filtro opcional de [SponsorBlock](https://sponsor.ajay.app/): omite patrocinios, intro, outro y otros segmentos al descargar subtítulos nativos (desactivado por defecto, categorías seleccionables)
- Selección múltiple opcional: marca varias pistas y descárgalas o cópialas de una vez
- Limpieza opcional del texto en los ajustes: una lista de filtros para anotaciones como [música] o (aplausos) y tus propios filtros regex

## Instalación

[![Install](https://img.shields.io/badge/Install-Tampermonkey-green.svg)](https://raw.githubusercontent.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/main/dist/youtube-smart-subtitle-downloader.user.js)

1. Instala [Tampermonkey](https://www.tampermonkey.net/) o [Violentmonkey](https://violentmonkey.github.io/) en tu navegador - un solo gestor, no ambos.
2. Abre el archivo del script y confirma la instalación:

   https://raw.githubusercontent.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/main/dist/youtube-smart-subtitle-downloader.user.js

> **Después de instalar o actualizar, haz una recarga forzada de la página de YouTube: Ctrl+Shift+R (Cmd+Shift+R en Mac).** Una recarga normal o el botón de recarga del reproductor puede mantener la versión antigua en caché - solo la recarga forzada garantiza el script nuevo.

Tampermonkey comprueba esa misma URL para las actualizaciones.

> **Chrome, Edge, Brave (Tampermonkey 5.2+, MV3):** activa el modo de desarrollador en `chrome://extensions` y, en Chrome 138+, también «Permitir user scripts» en los detalles de la extensión; si no, el script no puede ejecutarse.

## Uso

Abre un vídeo de YouTube (o un Short). Aparece un panel compacto bajo el vídeo: `Subtítulos:` con un selector de formato y un botón por idioma.

- Haz clic en un botón de idioma para descargar esa pista.
- Con el modo copiar activado en los ajustes, el clic copia el texto al portapapeles.
- `TXT` / `SRT` cambia el formato de salida.
- El engranaje abre los ajustes: posición del panel, idioma de la interfaz, filtro de SponsorBlock, leyenda de colores y diagnóstico.

El modo de desarrollador en los ajustes imprime el registro `[Sub]` en la consola del navegador; **Copiar diagnóstico** lo recopila (con los valores de PoToken y de firma enmascarados) sin abrir la consola.

![Subtitle download settings: format, placement, SponsorBlock filter, language and diagnostics](https://raw.githubusercontent.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/main/img/settings.png)

Los archivos se guardan como `<título del vídeo> - <idioma>.<ext>`.

## Formatos

| Formato | Contenido |
|---|---|
| TXT | Texto plano, una línea de subtítulo por fila |
| SRT | Cues numeradas con tiempos `HH:MM:SS,mmm --> HH:MM:SS,mmm` |

## Cómo funciona

1. El script se ejecuta en `document-start` y envuelve tres API del navegador: `XMLHttpRequest.open`, `fetch` y `URL.createObjectURL`.
2. Cuando el reproductor de YouTube pide subtítulos (`/api/timedtext`), el envoltorio recuerda esa URL - lleva el **PoToken**, que YouTube ahora exige; sin él, el endpoint de subtítulos responde `200` con un cuerpo vacío.
3. La lista de pistas viene de la respuesta del reproductor (`ytInitialPlayerResponse` / `getPlayerResponse()`) - cada pista tiene una URL base firmada.
4. Al hacer clic en un idioma, el script reconstruye esa URL (`fmt=json3` + el token capturado), la descarga con `GM_xmlhttpRequest`, analiza XML / VTT / JSON3 y guarda TXT o SRT.
5. En Shorts pasa lo mismo dentro del reproductor de Shorts; una comprobación ignora las pistas que pertenecen al siguiente vídeo precargado.

La segunda interceptación (`URL.createObjectURL`) es lo que hace posible la integración con VOT: el script de traducción de voz crea sus subtítulos como Blobs en memoria, y el script los lee antes de que desaparezcan.

## Integración con VOT

Si el userscript [VOT (voice-over-translation)](https://github.com/ilyhalight/voice-over-translation) está activo, sus subtítulos se capturan automáticamente y aparecen como un botón naranja `VOT`. La integración funciona interceptando las URLs blob que ese script crea en la página - no hace falta ninguna API ni configuración compartida.

## Preguntas frecuentes

### ¿Cómo descargo los subtítulos de un vídeo de YouTube?
Abre el vídeo, busca el panel debajo, elige TXT o SRT y haz clic en el idioma. El navegador guarda el archivo en tu carpeta de descargas.

### ¿Funciona en YouTube Shorts?
Sí. En Shorts el panel está dentro de la descripción del vídeo, así que ábrela primero. Shorts usa el mismo endpoint de subtítulos que los vídeos normales.

### ¿Por qué el archivo descargado está vacío?
YouTube limita las peticiones de subtítulos (`HTTP 429`). El script muestra la espera restante - espera y reintenta; los intentos repetidos alargan el límite. Si el propio reproductor de YouTube no puede mostrar subtítulos del vídeo, no hay nada que descargar.

### ¿Puedo descargar subtítulos automáticos o traducidos?
Sí: los automáticos son una pista gris aparte, y los subtítulos del script de traducción de voz VOT aparecen como una pista naranja VOT.

### ¿Por qué no aparece el panel?
Recarga la página. En navegadores Chromium asegúrate de que el modo de desarrollador y «Permitir user scripts» estén activados (ver Instalación). En Shorts, abre la descripción.

### ¿Se aplica el filtro de SponsorBlock a las descargas?
Opcionalmente: actívalo y elige categorías en los ajustes; solo se filtran los subtítulos nativos con tiempos.

### No se guardó ningún archivo después de hacer clic en un idioma
Comprueba el interruptor del modo copiar en los ajustes (⚙️): cuando está activado, el clic copia los subtítulos al portapapeles en lugar de guardar un archivo.

## Contribuir

Se agradecen los issues y pull requests.

- **Errores** - abre un [issue](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/issues) con el navegador, la versión de Tampermonkey, el enlace del vídeo o Short y el registro de la consola (líneas `[Sub]`). El modo de desarrollador en los ajustes muestra el mismo diagnóstico en la página.
- **Código** - edita solo `src/`, `dist/` se genera. Ejecuta `npm install`, haz el cambio, luego `npm test` y `npm run lint`, y reconstruye con `npm run build`.
- **Pull requests** - pequeños y enfocados; código, comentarios y mensajes de commit en inglés (Conventional Commits).

Más detalles en [CONTRIBUTING.md](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/CONTRIBUTING.md).

## Desarrollo

```bash
npm install
npm run build   # bundle src/ -> dist/youtube-smart-subtitle-downloader.user.js
npm run watch   # rebuild on change
npm test        # node:test suites for the parsers
npm run lint    # eslint
```

El código fuente vive en `src/` como módulos ES; el archivo empaquetado en `dist/` es el único artefacto que instalan los usuarios. La cabecera de metadatos UserScript es `src/header.txt` y su `@version` viene de `package.json`.

## Licencia

MIT - consulta [LICENSE](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/LICENSE).
