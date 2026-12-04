<!-- Este README se genera desde plantillas/README.md. Edita la plantilla, no este archivo. -->

<div align="center">

# 🇪🇸 FMHY en español

**El mayor índice de recursos gratuitos de internet, en castellano y con el contenido en español primero.**

[🌐 Web (solo enlaces en español)]({{WEB}}) · [🇪🇸 Contenido en español](ESPANOL.md) · [📚 Todo el contenido](#-todo-el-contenido)

<sub>Última actualización: {{FECHA}} · Se actualiza solo cada día a las 19:00 (hora de España)</sub>

</div>

***

## 🍴 ¿Qué es esto?

Este repositorio es un **fork de [FMHY (FreeMediaHeckYeah)](https://github.com/fmhy/FMHY)**, el wiki colaborativo que recopila las mejores webs y herramientas gratuitas de internet: películas, series, música, juegos, libros, software, privacidad y mucho más.

### ¿Por qué este fork?

FMHY es enorme y está muy bien mantenido, pero está pensado para el público angloparlante:

- **Está todo en inglés.** Aquí todo el contenido está traducido al castellano de España.
- **El contenido en español está escondido.** En FMHY las webs en español son una pequeña sección dentro de "Non-English". Aquí van **lo primero**, en su propia página y en una [web aparte]({{WEB}}).
- **No se sabe qué está en castellano y qué en latino.** Aquí cada web se marca con 🇪🇸 **Castellano**, **Latino** o **Subtitulado**, y se pueden añadir webs y etiquetas propias.
- **Las webs cambian de dominio constantemente.** Como este fork se sincroniza a diario con FMHY, cuando una web se cae y vuelve con otro dominio, el enlace nuevo llega aquí solo en cuanto el equipo de FMHY lo actualiza.

No se quita nada: **está todo el contenido de FMHY**, en todos los idiomas, solo que en castellano y con el español por delante.

### 💛 Gracias, FMHY

Todo el mérito es del **equipo y la comunidad de FMHY**, que revisan, prueban y actualizan miles de enlaces cada día. Este fork solo traduce y reordena su trabajo. Si te resulta útil, apóyales: visita [fmhy.net](https://fmhy.net/), únete a su [Discord](https://rentry.co/fmhy-invite) o a su [subreddit](https://www.reddit.com/r/FREEMEDIAHECKYEAH/), y si encuentras una web nueva o caída, avísales a ellos para que nos beneficiemos todos.

***

## 🇪🇸 Contenido en español

Todas las webs con contenido en español: descargas, torrents, streaming, TV en directo, anime, subtítulos…
👉 **[Ver la lista completa](ESPANOL.md)** o **[abrir la web]({{WEB}})** (con buscador y filtro por castellano / latino).

{{RESUMEN_ESPANOL}}

**Leyenda:** ⭐ recomendado por FMHY · 🇪🇸 **Castellano** = España · **Latino** = Latinoamérica · **Subtitulado** = versión original con subtítulos

***

## 📚 Todo el contenido

Todo FMHY traducido al castellano:

{{INDICE}}

***

## ⚙️ Cómo funciona

- Cada día a las **19:00 (hora de España)**, una GitHub Action descarga la última versión de [FMHY](https://github.com/fmhy/edit), la traduce y regenera este repositorio y la web.
- Los títulos y las etiquetas más comunes están traducidos a mano ([`traducciones/glosario.json`](traducciones/glosario.json)). El resto se traduce automáticamente y se guarda en una caché, así que cada día solo se traduce lo nuevo.
- **¿Quieres añadir una web o marcar su idioma?** Edita [`extras.json`](extras.json). Si la web ya está en FMHY, se le añaden tus etiquetas de idioma; si no está, se añade a la sección de español.
- Para lanzarlo a mano: pestaña **Actions** → **Actualizar desde FMHY** → **Run workflow**.

## ⚠️ Aviso

Este repositorio no aloja ningún archivo: solo enlaza a webs de terceros recopiladas por FMHY. Usa siempre un bloqueador de anuncios (por ejemplo, uBlock Origin) y consulta la lista de [sitios no seguros](contenido/sitios-no-seguros.md).
