# Cómo colaborar

¡Gracias por querer ayudar! Hay dos formas de hacerlo.

## 1. Sin tocar código: abre un issue

Es la forma más fácil. Elige la plantilla que corresponda:

- **[Proponer una web en español](../../issues/new?template=anadir-web.yml)**: una web nueva, o corregir si una web es en castellano, latino o subtitulada.
- **[Enlace caído o dominio nuevo](../../issues/new?template=enlace-caido.yml)**: una web ya no funciona o se ha mudado.
- **[Corregir una traducción](../../issues/new?template=traduccion.yml)**: un texto mal traducido o que sigue en inglés.

## 2. Con un pull request

Casi todo el repositorio **se genera automáticamente** cada día a partir de FMHY, así que no edites estos archivos a mano, porque se sobrescriben:

- `README.md` (se genera desde `plantillas/README.md`)
- `ESPANOL.md`
- todo lo que hay en `contenido/`

Lo que sí se edita a mano:

| Archivo | Para qué |
|---|---|
| [`extras.json`](extras.json) | Añadir webs en español o etiquetas de idioma |
| [`traducciones/glosario.json`](traducciones/glosario.json) | Traducciones hechas a mano (tienen prioridad sobre la automática) |
| [`plantillas/README.md`](plantillas/README.md) | Texto del README |
| `scripts/` | El código que traduce y genera todo |

### Añadir una web o etiquetas de idioma (`extras.json`)

```json
{ "url": "https://ejemplo.com/", "nombre": "Ejemplo", "seccion": "Streaming", "etiquetas": ["Películas", "Series"], "idiomas": ["Castellano", "Latino"] }
```

- `idiomas` puede llevar `Castellano`, `Latino`, `Subtitulado` y `Doblado`.
- Si la web **ya está en FMHY**, solo se le añaden los idiomas que falten.
- Si **no está**, se añade al final de la `seccion` indicada (`Descargas`, `Torrents`, `Streaming`, `Lectura`…) dentro de la parte de español.

### Corregir una traducción (`traducciones/glosario.json`)

- `etiquetas`: textos cortos de las descripciones (`"Dual Audio": "Audio dual"`).
- `titulos`: títulos de secciones (`"Streaming Sites": "Webs de streaming"`).
- `mantener`: textos que no se traducen (nombres propios, siglas…).

Para frases largas mal traducidas, puedes editar su traducción directamente en `traducciones/cache.json`, buscando el texto original en inglés.

### Probarlo en tu ordenador

Necesitas [Node.js](https://nodejs.org/) 22 o superior. No hay dependencias que instalar.

```bash
git clone --depth 1 https://github.com/fmhy/edit upstream
node scripts/construir.mjs --sin-automatica   # sin traductor automático, solo glosario y caché
```

Esto regenera el README, `ESPANOL.md`, `contenido/` y la web en `site/index.html`.

## Webs que no son en español

Proponlas directamente a **[FMHY](https://github.com/fmhy/edit)**. Así llegan a todo el mundo, y aquí se reciben solas en la siguiente actualización diaria.
