<!-- Este README se genera desde plantillas/README.md. Edita la plantilla, no este archivo. -->

<div align="center">

# FMHY en español

**El mayor índice de recursos gratuitos de internet, traducido al español y con el contenido en español primero.**

[Web (solo enlaces en español)]({{WEB}}) · [Contenido en español](ESPANOL.md) · [Todo el contenido](#todo-el-contenido) · [Proponer una web]({{REPO}}/issues/new?template=anadir-web.yml)

<sub>Última actualización: {{FECHA}} (hora de España) · Se actualiza automáticamente cada día</sub>

</div>

***

## ¿Qué es esto?

Es un **fork de [FMHY (FreeMediaHeckYeah)](https://github.com/fmhy/FMHY)**, el wiki colaborativo que recopila las mejores webs y herramientas gratuitas de internet: películas, series, música, juegos, libros, software, privacidad y mucho más.

FMHY está hecho para el público angloparlante. Este fork es la versión para hispanohablantes: **todo el contenido de FMHY traducido al español**, con las webs en español destacadas al principio.

### ¿Por qué este fork?

- **FMHY está en inglés.** Aquí está todo traducido al español: categorías, descripciones, notas y guías.
- **El contenido en español queda escondido.** En FMHY las webs en español son una pequeña sección dentro de "Non-English". Aquí van **primero**, en su propia página y en una [web aparte]({{WEB}}) con buscador.
- **Castellano y latino, por separado.** Un doblaje de España no es lo mismo que uno latino, así que cada web se clasifica en **Castellano**, **Latino** o **Español general**. Si una web tiene las dos versiones, aparece en las dos.
- **Los enlaces se mantienen al día solos.** Estas webs cambian de dominio constantemente. El fork se sincroniza cada día con FMHY, así que cuando una web cae y vuelve con otro dominio, el enlace nuevo llega aquí en cuanto la comunidad de FMHY lo actualiza.

No se quita nada: **está todo el contenido de FMHY**, en todos los idiomas, solo que traducido y con el español por delante.

### Gracias, FMHY

Todo el mérito es del **equipo y la comunidad de FMHY**, que revisan, prueban y actualizan miles de enlaces cada día. Este fork solo traduce y reorganiza su trabajo. Si te resulta útil, apóyales: visita [fmhy.net](https://fmhy.net/), únete a su [Discord](https://rentry.co/fmhy-invite) o a su [subreddit](https://www.reddit.com/r/FREEMEDIAHECKYEAH/).

***

## Contenido en español

Todas las webs con contenido en español: descargas, torrents, streaming, TV en directo, anime, subtítulos, lectura…
**[Ver la lista completa](ESPANOL.md)** o **[abrir la web]({{WEB}})**, con buscador y filtros por idioma.

{{RESUMEN_ESPANOL}}

**Leyenda:** ⭐ recomendado por FMHY · **Castellano** = español de España · **Latino** = español de Latinoamérica · **Subtitulado** = versión original con subtítulos en español

***

## Todo el contenido

Todo FMHY, traducido al español:

{{INDICE}}

***

## Colaborar

Cualquier ayuda es bienvenida, no hace falta saber programar:

| Quiero… | Cómo |
|---|---|
| Proponer una web en español | [Abrir un issue]({{REPO}}/issues/new?template=anadir-web.yml) |
| Avisar de un enlace caído o de un dominio nuevo | [Abrir un issue]({{REPO}}/issues/new?template=enlace-caido.yml) |
| Corregir una etiqueta de idioma (castellano, latino…) | [Abrir un issue]({{REPO}}/issues/new?template=anadir-web.yml) |
| Corregir una traducción | [Abrir un issue]({{REPO}}/issues/new?template=traduccion.yml) |
| Hacerlo yo mismo | Lee la [guía para colaborar](CONTRIBUTING.md) |

Las webs que no son en español, o las que afectan a todo el mundo, es mejor proponerlas directamente a **[FMHY](https://github.com/fmhy/edit)**: así llegan a todos y aquí se reciben solas al día siguiente.

***

## Cómo funciona

- Cada día, una GitHub Action descarga la última versión de [FMHY](https://github.com/fmhy/edit), traduce lo nuevo y regenera este repositorio y la web.
- Los títulos y las etiquetas más comunes están traducidos a mano en [`traducciones/glosario.json`](traducciones/glosario.json). El resto se traduce automáticamente y se guarda en una caché, así que cada día solo se traduce lo que ha cambiado.
- Las webs y etiquetas de idioma propias de este fork están en [`extras.json`](extras.json). Si una web ya está en FMHY, se le añaden las etiquetas de idioma que falten; si no está, se añade a la sección de español.

## Aviso

Este repositorio no aloja ningún archivo: solo enlaza a webs de terceros recopiladas por FMHY y su comunidad. Usa siempre un bloqueador de anuncios (por ejemplo, [uBlock Origin](https://ublockorigin.com/)), desconfía de los botones de descarga falsos y consulta la lista de [sitios no seguros](contenido/sitios-no-seguros.md) antes de descargar nada.
