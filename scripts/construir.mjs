// Genera todo el repo a partir de una copia de FMHY (github.com/fmhy/edit):
//   contenido/*.md  → todo FMHY traducido al castellano
//   ESPANOL.md      → solo el contenido en español (+ tus extras)
//   README.md       → portada en castellano (desde plantillas/README.md)
//   site/index.html → la web de GitHub Pages (solo enlaces en español)
//
// Uso: node scripts/construir.mjs [--upstream carpeta] [--sin-automatica]

import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { Traductor } from './traductor.mjs';
import { Procesador, slugGithub, claveTitulo } from './markdown.mjs';
import { generarWeb } from './web.mjs';

const RAIZ = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '..');
const args = process.argv.slice(2);
const opcion = (n, def) => (args.includes(n) ? args[args.indexOf(n) + 1] : def);
const UPSTREAM = path.resolve(RAIZ, opcion('--upstream', 'upstream'));
const DOCS = path.join(UPSTREAM, 'docs');

export const REPO = 'https://github.com/NUXX-G/fmhy-es';
export const WEB = 'https://nuxx-g.github.io/fmhy-es/';

// Categorías en el orden del índice de FMHY.
const CATEGORIAS = [
  { src: 'beginners-guide', dst: 'guia-para-principiantes', titulo: '📚 Guía para principiantes', desc: 'Guía básica y preguntas frecuentes' },
  { src: 'privacy', dst: 'privacidad', titulo: '📛 Bloqueo de anuncios / Privacidad', desc: 'Bloqueadores de anuncios, privacidad, VPN, proxies, antivirus' },
  { src: 'ai', dst: 'inteligencia-artificial', titulo: '🤖 Inteligencia artificial', desc: 'Chatbots, generadores de texto e imágenes, herramientas de IA' },
  { src: 'video', dst: 'peliculas-series-anime', titulo: '📺 Películas / Series / Anime', desc: 'Ver online, descargar y torrents de vídeo' },
  { src: 'audio', dst: 'musica-podcasts-radio', titulo: '🎵 Música / Podcasts / Radio', desc: 'Escuchar online, descargar y torrents de audio' },
  { src: 'gaming', dst: 'videojuegos', titulo: '🎮 Videojuegos / Emulación', desc: 'Descargar juegos, ROMs y emuladores' },
  { src: 'reading', dst: 'lectura', titulo: '📗 Libros / Cómics / Manga', desc: 'Libros, cómics, revistas y periódicos' },
  { src: 'downloading', dst: 'descargas', titulo: '💾 Descargas', desc: 'Webs de descargas, software y directorios abiertos' },
  { src: 'torrenting', dst: 'torrents', titulo: '🌀 Torrents', desc: 'Clientes de torrents, webs de torrents y trackers' },
  { src: 'educational', dst: 'educacion', titulo: '🧠 Educación', desc: 'Cursos, documentales y recursos para aprender' },
  { src: 'internet-tools', dst: 'herramientas-internet', titulo: '🌐 Herramientas de internet', desc: 'Navegadores, extensiones, buscadores, correo…', grupo: 'herramientas' },
  { src: 'system-tools', dst: 'herramientas-sistema', titulo: '💻 Herramientas del sistema', desc: 'Windows, personalización, mantenimiento…', grupo: 'herramientas' },
  { src: 'file-tools', dst: 'herramientas-archivos', titulo: '🗃️ Herramientas de archivos', desc: 'Gestores de descargas, alojamiento y conversión de archivos', grupo: 'herramientas' },
  { src: 'video-tools', dst: 'herramientas-video', titulo: '🎞️ Herramientas de vídeo', desc: 'Reproductores, edición, subtítulos…', grupo: 'herramientas' },
  { src: 'image-tools', dst: 'herramientas-imagen', titulo: '📷 Herramientas de imagen', desc: 'Edición, generación y descarga de imágenes', grupo: 'herramientas' },
  { src: 'text-tools', dst: 'herramientas-texto', titulo: '📝 Herramientas de texto', desc: 'Editores, notas, PDF, fuentes…', grupo: 'herramientas' },
  { src: 'gaming-tools', dst: 'herramientas-videojuegos', titulo: '👾 Herramientas para videojuegos', desc: 'Lanzadores, mods, multijugador…', grupo: 'herramientas' },
  { src: 'social-media-tools', dst: 'herramientas-redes-sociales', titulo: '💬 Herramientas para redes sociales', desc: 'YouTube, Reddit, Discord, Twitter/X…', grupo: 'herramientas' },
  { src: 'developer-tools', dst: 'herramientas-desarrollo', titulo: '🖥️ Herramientas para desarrolladores', desc: 'Programación, IDEs, hosting…', grupo: 'herramientas' },
  { src: 'mobile', dst: 'android-ios', titulo: '📱 Android / iOS', desc: 'Apps, jailbreak y emuladores de Android' },
  { src: 'linux-macos', dst: 'linux-macos', titulo: '🐧 Linux / macOS', desc: 'Apps, webs de software y juegos' },
  { src: 'non-english', dst: 'otros-idiomas', titulo: '🌏 Otros idiomas', desc: 'Webs en otros idiomas (la de español está destacada arriba)' },
  { src: 'misc', dst: 'miscelanea', titulo: '📂 Miscelánea', desc: 'Extensiones, índices, noticias, salud, comida, ocio' },
  { src: 'storage', dst: 'almacen', titulo: '🗄️ Almacén', desc: 'Secciones extra que no caben en el resto' },
  { src: 'unsafe', dst: 'sitios-no-seguros', titulo: '⚠️ Sitios no seguros', desc: 'Webs y programas que conviene evitar' }
];
const POR_SRC = Object.fromEntries(CATEGORIAS.map((c) => [c.src, c]));

// Páginas de la wiki de Reddit / fmhy.net → archivo original.
const PAGINAS = {
  android: 'mobile', 'adblock-vpn-privacy': 'privacy', edu: 'educational', linux: 'linux-macos', torrent: 'torrenting',
  'social-media': 'social-media-tools', download: 'downloading', 'game-tools': 'gaming-tools', games: 'gaming',
  'dev-tools': 'developer-tools', 'non-eng': 'non-english', index: null, 'tools-index': null, 'tools': null
};

const tr = new Traductor({
  glosario: path.join(RAIZ, 'traducciones/glosario.json'),
  cache: path.join(RAIZ, 'traducciones/cache.json'),
  automatica: !args.includes('--sin-automatica')
});
const extras = JSON.parse(fs.readFileSync(path.join(RAIZ, 'extras.json'), 'utf8')).enlaces;
const leer = (src) => fs.readFileSync(path.join(DOCS, src + '.md'), 'utf8').replace(/\r/g, '');

// ---------- Enlaces internos ----------

let anclas = {}; // src → { claveTituloInglés → slug del título traducido }

function crearEnlazador(base) {
  const archivo = (c) =>
    base === 'web' ? `${REPO}/blob/main/contenido/${c.dst}.md` : base === 'contenido' ? `${c.dst}.md` : `contenido/${c.dst}.md`;
  const indice = base === 'web' ? REPO : base === 'contenido' ? '../README.md' : 'README.md';
  return (url) => {
    let m = url.match(/^https?:\/\/(?:www\.|old\.)?reddit\.com\/r\/FREEMEDIAHECKYEAH\/wiki\/([\w-]+)\/?(?:#(.*))?$/i);
    let pagina, ancla;
    if (m) {
      pagina = m[1].toLowerCase();
      ancla = (m[2] || '').replace(/^wiki_/, '').replace(/\.25[0-9A-F]{2}/gi, '').replace(/\.[0-9A-F]{2}/g, '');
    } else if ((m = url.match(/^https?:\/\/fmhy\.net\/([\w-]*)\/?(?:#(.*))?$/i))) {
      pagina = m[1].toLowerCase() || 'index';
      ancla = m[2] || '';
    } else return url;
    const src = pagina in PAGINAS ? PAGINAS[pagina] : pagina;
    if (src === null) return indice;
    const c = POR_SRC[src];
    if (!c) return url;
    const slug = ancla && anclas[src]?.[claveTitulo(ancla.replace(/_/g, ' '))];
    return archivo(c) + (slug ? '#' + slug : '');
  };
}

// ---------- Extras (tus enlaces) ----------

const dominio = (u) => { try { return new URL(u).hostname.replace(/^www\d*\./, ''); } catch { return null; } };
const ETIQUETA_IDIOMA = { Castellano: '🇪🇸 Castellano', Latino: 'Latino', Subtitulado: 'Subtitulado', Doblado: 'Doblado' };
const extrasEncontrados = new Set();

function aplicarExtras(linea) {
  const m = linea.match(/^(\s*[*-]\s+.*?\]\([^)]*\)\**)(\s+-\s+)(.*)$/);
  if (!m) return linea;
  const dominios = [...m[1].matchAll(/\]\(([^)]+)\)/g)].map((x) => dominio(x[1]));
  const extra = extras.find((e) => dominios.includes(dominio(e.url)));
  if (!extra) return linea;
  extrasEncontrados.add(extra.url);
  const partes = m[3].split(' / ');
  const faltan = (extra.idiomas || [])
    .filter((i) => !partes.some((p) => p.toLowerCase().includes(i.toLowerCase())))
    .map((i) => ETIQUETA_IDIOMA[i] ?? i);
  if (!faltan.length) return linea;
  let pos = partes.findIndex((p) => p.startsWith('['));
  if (pos < 0) pos = partes.length;
  partes.splice(pos, 0, ...faltan);
  return m[1] + m[2] + partes.join(' / ');
}

function lineaExtra(e) {
  const tags = [...(e.etiquetas || []), ...(e.idiomas || []).map((i) => ETIQUETA_IDIOMA[i] ?? i)];
  return `* [${e.nombre || dominio(e.url)}](${e.url})` + (tags.length ? ' - ' + tags.join(' / ') : '');
}

// ---------- Agrupar por idioma ----------
// Reparte las entradas en Castellano / Latino / Español general, manteniendo las subsecciones de FMHY.
// Una web con las dos versiones aparece en Castellano y en Latino.

const GRUPOS = [
  { id: 'cas', titulo: '🇪🇸 Castellano', intro: 'Webs con contenido en castellano (doblaje o contenido de España).' },
  { id: 'lat', titulo: '🌎 Latino', intro: 'Webs con contenido en español latino (Latinoamérica).' },
  { id: 'gen', titulo: '🌐 Español general', intro: 'Webs en español que no indican variante: herramientas, diccionarios, anime, subtítulos, etc.' }
];

function agruparPorIdioma(lineas) {
  const grupos = Object.fromEntries(GRUPOS.map((g) => [g.id, new Map()]));
  let sub = 'General';
  let destinos = [];
  const meter = (ids, l) => ids.forEach((id) => {
    if (!grupos[id].has(sub)) grupos[id].set(sub, []);
    grupos[id].get(sub).push(l);
  });
  for (const l of lineas) {
    const h = l.match(/^#{2,3}\s+▷?\s*(.*)$/);
    if (h) { sub = h[1].trim(); destinos = []; continue; }
    if (!l.trim() || /^\*{3,}$/.test(l.trim())) continue;
    if (/^\s+[*-]\s/.test(l) && destinos.length) { meter(destinos, l); continue; } // sub-viñeta: va con su entrada
    const texto = l.replace(/\]\([^)]*\)/g, ']');
    destinos = [];
    if (/castellano/i.test(texto)) destinos.push('cas');
    if (/\blatino\b/i.test(texto)) destinos.push('lat');
    if (!destinos.length) destinos.push('gen');
    meter(destinos, l);
  }
  const salida = [];
  for (const g of GRUPOS) {
    if (!grupos[g.id].size) continue;
    salida.push(`## ${g.titulo}`, '', `> ${g.intro}`, '');
    for (const [nombre, ls] of grupos[g.id]) salida.push(`### ▷ ${nombre}`, '', ...ls, '');
  }
  return salida;
}

// ---------- Generación ----------

const contarEntradas = (lineas) => lineas.filter((l) => /^\s*[*-]\s+.*\]\(/.test(l) && !l.includes('↪️') && !/\*\*(Nota|Aviso)\*\*/.test(l)).length;

function generar() {
  extrasEncontrados.clear();
  const salida = new Map();

  // 1) Mapa de anclas con los títulos traducidos.
  const procTitulos = new Procesador(tr, (u) => u);
  anclas = {};
  for (const c of CATEGORIAS) {
    anclas[c.src] = {};
    for (const l of leer(c.src).split('\n')) {
      const m = l.match(/^#{1,6}\s+(.*)$/);
      if (!m) continue;
      const traducido = procTitulos.titulo(m[1].replace(/^[►▷]\s*/, ''));
      const prefijo = m[1].match(/^[►▷]\s*/)?.[0] ?? '';
      anclas[c.src][claveTitulo(m[1])] ??= slugGithub((prefijo + traducido).replace(/\[([^\]]*)\]\([^)]*\)/g, '$1'));
    }
  }

  // 2) Todo el contenido traducido.
  const procContenido = new Procesador(tr, crearEnlazador('contenido'));
  for (const c of CATEGORIAS) {
    const cuerpo = procContenido.documento(leer(c.src)).split('\n').map(aplicarExtras).join('\n');
    salida.set(`contenido/${c.dst}.md`,
      `<!-- Generado automáticamente desde FMHY (docs/${c.src}.md). No lo edites a mano: se sobrescribe cada día. -->\n\n` +
      `# ${c.titulo}\n\n> ${c.desc}. Traducido de [FMHY](https://fmhy.net/${c.src}).\n\n` + cuerpo.trim() + '\n');
  }

  // 3) Sección en español.
  const procRaiz = new Procesador(tr, crearEnlazador('raiz'));
  const procWeb = new Procesador(tr, crearEnlazador('web'));
  const lineasNoEng = leer('non-english').split('\n');
  const ini = lineasNoEng.findIndex((l) => /^#\s+►?\s*Spanish/.test(l));
  let fin = lineasNoEng.findIndex((l, i) => i > ini && /^#\s/.test(l));
  if (fin < 0) fin = lineasNoEng.length;
  const espanolOriginal = ini >= 0 ? lineasNoEng.slice(ini + 1, fin) : [];
  while (espanolOriginal.length && /^(\*{3,}|\s*)$/.test(espanolOriginal.at(-1))) espanolOriginal.pop();

  // Entradas con contenido en español que FMHY tiene en otras categorías.
  const otras = [];
  for (const c of CATEGORIAS) {
    if (c.src === 'non-english') continue;
    const encontradas = leer(c.src).split('\n').filter((l) =>
      /^\s*[*-]\s.*\s-\s.*\b(Spanish|Castilian)\b/.test(l) &&
      !/(Learn Spanish|Spanish Learning|Spanish Translation|Spanish Grammar|Spanish via|Spanish-English)/.test(l));
    if (encontradas.length) otras.push({ c, lineas: encontradas });
  }

  const construirEspanol = (proc, enlaceIndice) => {
    let lineas = espanolOriginal.map((l) => aplicarExtras(proc.linea(l)));
    // Extras que FMHY no tiene: se añaden al final de su sección.
    for (const e of extras) {
      if (extrasEncontrados.has(e.url)) continue;
      const nueva = lineaExtra(e);
      let idx = e.seccion ? lineas.findIndex((l) => new RegExp(`^##\\s+▷?\\s*${e.seccion}\\s*$`, 'i').test(l)) : -1;
      if (idx < 0) {
        idx = lineas.findIndex((l) => /^##\s+▷?\s*Añadidos a mano/.test(l));
        if (idx < 0) { lineas.push('', '## ▷ Añadidos a mano', ''); idx = lineas.length - 2; }
      }
      let fin2 = lineas.findIndex((l, i) => i > idx && /^#{1,2}\s/.test(l));
      if (fin2 < 0) fin2 = lineas.length;
      while (fin2 > idx + 1 && !lineas[fin2 - 1].trim()) fin2--;
      lineas.splice(fin2, 0, nueva);
    }
    if (otras.length) {
      lineas.push('', '## ▷ En otras secciones de FMHY', '');
      for (const { lineas: ls } of otras) lineas.push(...ls.map((l) => aplicarExtras(proc.linea(l))));
    }
    return agruparPorIdioma(lineas);
  };

  const fecha = new Date().toLocaleString('es-ES', { timeZone: 'Europe/Madrid', dateStyle: 'long', timeStyle: 'short' });
  const espanol = construirEspanol(procRaiz);
  salida.set('ESPANOL.md',
    `<!-- Generado automáticamente. Para añadir tus enlaces edita extras.json -->\n\n` +
    `# 🇪🇸 Contenido en español\n\n` +
    `> Todas las webs con contenido en español que recoge FMHY, traducidas y ordenadas, más las que añades tú en \`extras.json\`.\n` +
    `> Última actualización: **${fecha}** (hora de España).\n\n` +
    `**Leyenda:** ⭐ recomendado por FMHY · 🇪🇸 **Castellano** = audio o contenido de España · **Latino** = español de Latinoamérica · **Subtitulado** = versión original con subtítulos\n\n` +
    `**[◄◄ Volver al índice](README.md)** · **[🌐 Ver en la web](${WEB})**\n\n***\n\n` +
    espanol.join('\n').trim() + '\n');

  // 4) README desde la plantilla.
  // Resumen: una fila por idioma, con enlaces a sus subsecciones (los slugs repetidos llevan -1, -2… como en GitHub).
  const vistos = {};
  const slugUnico = (t) => { const s = slugGithub(t); const n = vistos[s] = (vistos[s] ?? -1) + 1; return n ? `${s}-${n}` : s; };
  const filas = [];
  let grupo = null, sub = null;
  for (const l of espanol) {
    let m;
    if ((m = l.match(/^##\s+(.*)$/))) { grupo = { titulo: m[1], slug: slugUnico(m[1]), subs: [], total: 0 }; filas.push(grupo); continue; }
    if ((m = l.match(/^###\s+(.*)$/)) && grupo) { sub = { titulo: m[1].replace(/^▷\s*/, ''), slug: slugUnico(m[1]), total: 0 }; grupo.subs.push(sub); continue; }
    if (grupo && contarEntradas([l])) { grupo.total++; if (sub) sub.total++; }
  }
  const resumenMd = '| Idioma | Webs | Secciones |\n|---|---|---|\n' + filas
    .map((g) => `| **[${g.titulo}](ESPANOL.md#${g.slug})** | ${g.total} | ` +
      g.subs.map((s) => `[${s.titulo}](ESPANOL.md#${s.slug}) (${s.total})`).join(' · ') + ' |')
    .join('\n');
  const fila = (c) => `| [${c.titulo}](contenido/${c.dst}.md) | ${c.desc} |`;
  const indice = [
    '| Categoría | Qué hay |', '|---|---|',
    ...CATEGORIAS.filter((c) => !c.grupo).slice(0, 10).map(fila),
    '| **🔧 Herramientas** | |',
    ...CATEGORIAS.filter((c) => c.grupo === 'herramientas').map(fila),
    ...CATEGORIAS.filter((c) => !c.grupo).slice(10).map(fila)
  ].join('\n');
  const plantilla = fs.readFileSync(path.join(RAIZ, 'plantillas/README.md'), 'utf8');
  salida.set('README.md', plantilla
    .replaceAll('{{FECHA}}', fecha)
    .replaceAll('{{WEB}}', WEB)
    .replaceAll('{{REPO}}', REPO)
    .replaceAll('{{RESUMEN_ESPANOL}}', resumenMd)
    .replaceAll('{{INDICE}}', indice));

  // 5) Web (solo español).
  salida.set('site/index.html', generarWeb(construirEspanol(procWeb).join('\n'), { fecha, repo: REPO }));

  return salida;
}

// ---------- Ejecución ----------

if (!fs.existsSync(DOCS)) {
  console.error(`No encuentro FMHY en ${UPSTREAM}. Clónalo con: git clone --depth 1 https://github.com/fmhy/edit upstream`);
  process.exit(1);
}

generar(); // primera pasada: detecta lo que falta por traducir
const sinTraducir = await tr.traducirPendientes();
const salida = generar(); // segunda pasada: ya con las traducciones
for (const [archivo, contenido] of salida) {
  const destino = path.join(RAIZ, archivo);
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  fs.writeFileSync(destino, contenido);
}
tr.guardar();

let commit = '';
try { commit = execSync('git rev-parse --short HEAD', { cwd: UPSTREAM }).toString().trim(); } catch {}
fs.writeFileSync(path.join(RAIZ, 'traducciones/estado.json'), JSON.stringify({
  actualizado: new Date().toISOString(),
  fmhy_commit: commit,
  textos_en_cache: Object.keys(tr.cache).length,
  pendientes_de_traducir: sinTraducir
}, null, 2) + '\n');

console.log(`✅ Generados ${salida.size} archivos. Textos nuevos traducidos: ${tr.nuevas}. Pendientes: ${sinTraducir}.`);
