// Genera la web de GitHub Pages: una sola página con los enlaces en español.

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function enLinea(md) {
  return esc(md)
    .replace(/\[((?:[^[\]]|\[[^\]]*\])*)\]\(([^()\s]*(?:\([^()\s]*\)[^()\s]*)*)\)/g,
      (m, l, u) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${l}</a>`)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
}

// Icono y color de cada subcategoría.
const TIPOS = [
  { re: /descarga/i, tipo: 'descargas', icono: '💾' },
  { re: /torrent/i, tipo: 'torrents', icono: '🌀' },
  { re: /streaming/i, tipo: 'streaming', icono: '📺' },
  { re: /lectura|libro/i, tipo: 'lectura', icono: '📗' },
  { re: /otras secciones/i, tipo: 'otras', icono: '🔗' },
  { re: /.*/, tipo: 'general', icono: '📌' }
];
const plano = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function cuerpo(md) {
  // 1) Estructura: idiomas (##) → subcategorías (###) → entradas.
  const idiomas = [];
  let idioma = null, sub = null;
  for (const l of md.split('\n')) {
    let m;
    if (!l.trim() || /^\*{3,}$/.test(l.trim())) continue;
    if ((m = l.match(/^#{1,2}\s+(.*)$/))) { idioma = { titulo: m[1], intro: [], subs: [] }; idiomas.push(idioma); sub = null; continue; }
    if (!idioma) { idioma = { titulo: 'General', intro: [], subs: [] }; idiomas.push(idioma); }
    if ((m = l.match(/^###\s+(.*)$/))) { sub = { titulo: m[1].replace(/^[►▷]\s*/, ''), items: [] }; idioma.subs.push(sub); continue; }
    if ((m = l.match(/^(\s*)[*-]\s+(.*)$/))) {
      if (!sub) { sub = { titulo: 'General', items: [] }; idioma.subs.push(sub); }
      const t = m[2];
      const clases = [m[1].length ? 'sub' : '', /^(⭐|🌟)/.test(t) ? 'top' : '', /\*\*(Nota|Aviso)\*\*/.test(t) ? 'nota' : ''].filter(Boolean).join(' ');
      sub.items.push(`<li${clases ? ` class="${clases}"` : ''}>${enLinea(t)}</li>`);
      continue;
    }
    const q = l.match(/^>\s*(.*)$/);
    (sub ? sub.items : idioma.intro).push(q ? `<p class="intro-idioma">${enLinea(q[1])}</p>` : `<p>${enLinea(l)}</p>`);
  }

  // 2) HTML: cada idioma es una tarjeta con botones de salto, y cada subcategoría un bloque de color.
  return idiomas.map((idi) => {
    const idId = plano(idi.titulo) || 'general';
    const subs = idi.subs.map((s) => {
      const { tipo, icono } = TIPOS.find((t) => t.re.test(s.titulo));
      const n = s.items.filter((i) => i.startsWith('<li') && !i.includes('class="nota') && !i.includes('class="sub')).length;
      return { ...s, tipo, icono, n, id: `${idId}-${plano(s.titulo)}` };
    });
    const saltos = subs.map((s) =>
      `<a class="salto t-${s.tipo}" href="#${s.id}">${s.icono} ${enLinea(s.titulo)} <span class="n">${s.n}</span></a>`).join('');
    const bloques = subs.map((s) => `
  <div class="subcat t-${s.tipo}" id="${s.id}">
    <h3><span class="ico">${s.icono}</span>${enLinea(s.titulo)}<span class="n">${s.n}</span></h3>
    <ul>${s.items.filter((i) => i.startsWith('<li')).join('\n')}</ul>
    ${s.items.filter((i) => !i.startsWith('<li')).join('\n')}
  </div>`).join('');
    return `<section class="idioma" id="${idId}">
  <h2>${enLinea(idi.titulo)}</h2>
  ${idi.intro.join('\n')}
  <nav class="saltos">${saltos}</nav>${bloques}
</section>`;
  }).join('\n');
}

export function generarWeb(md, { fecha, repo }) {
  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>FMHY en español</title>
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🇪🇸</text></svg>">
<style>
  :root { --bg:#fafaf9; --fg:#1c1917; --muted:#78716c; --card:#fff; --line:#e7e5e4; --accent:#c2410c; --chip:#f5f5f4; }
  @media (prefers-color-scheme: dark) {
    :root { --bg:#0c0a09; --fg:#e7e5e4; --muted:#a8a29e; --card:#1c1917; --line:#292524; --accent:#fb923c; --chip:#292524; }
  }
  * { box-sizing: border-box; }
  body { margin:0; font:16px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif; background:var(--bg); color:var(--fg); }
  header { position:sticky; top:0; z-index:2; background:var(--bg); border-bottom:1px solid var(--line); padding:14px 20px; }
  .barra { max-width:960px; margin:0 auto; display:flex; flex-wrap:wrap; gap:10px; align-items:center; }
  h1 { font-size:20px; margin:0 12px 0 0; white-space:nowrap; }
  input[type=search] { flex:1; min-width:200px; padding:9px 12px; border:1px solid var(--line); border-radius:8px; background:var(--card); color:var(--fg); font:inherit; }
  .filtros { display:flex; gap:6px; flex-wrap:wrap; }
  .filtros button { border:1px solid var(--line); background:var(--chip); color:var(--fg); padding:6px 11px; border-radius:999px; font:inherit; font-size:14px; cursor:pointer; }
  .filtros button[aria-pressed=true] { background:var(--accent); border-color:var(--accent); color:#fff; }
  main { max-width:960px; margin:0 auto; padding:16px 20px 40px; }
  .intro { color:var(--muted); font-size:14px; margin:4px 0 16px; }
  /* Colores por subcategoría: --c = color, --cb = fondo suave */
  .t-descargas { --c:#2563eb; --cb:#eff6ff; }
  .t-torrents  { --c:#16a34a; --cb:#f0fdf4; }
  .t-streaming { --c:#dc2626; --cb:#fef2f2; }
  .t-lectura   { --c:#d97706; --cb:#fffbeb; }
  .t-general   { --c:#7c3aed; --cb:#f5f3ff; }
  .t-otras     { --c:#64748b; --cb:#f8fafc; }
  @media (prefers-color-scheme: dark) {
    .t-descargas { --c:#60a5fa; --cb:#172554; }
    .t-torrents  { --c:#4ade80; --cb:#052e16; }
    .t-streaming { --c:#f87171; --cb:#450a0a; }
    .t-lectura   { --c:#fbbf24; --cb:#451a03; }
    .t-general   { --c:#a78bfa; --cb:#2e1065; }
    .t-otras     { --c:#94a3b8; --cb:#1e293b; }
  }
  section.idioma { background:var(--card); border:1px solid var(--line); border-radius:14px; padding:8px 18px 18px; margin:18px 0 28px; }
  h2 { font-size:22px; margin:12px 0 4px; }
  .intro-idioma { color:var(--muted); font-size:14px; margin:0 0 10px; }
  nav.saltos { display:flex; flex-wrap:wrap; gap:8px; margin:6px 0 16px; }
  a.salto { display:inline-flex; align-items:center; gap:6px; padding:6px 12px; border-radius:999px; background:var(--cb); color:var(--c); border:1px solid var(--c); font-size:14px; }
  a.salto:hover { text-decoration:none; filter:brightness(1.08); }
  .n { font-size:12px; font-weight:700; min-width:22px; padding:1px 7px; border-radius:999px; background:var(--c); color:var(--card); text-align:center; }
  .subcat { border:1px solid var(--line); border-left:5px solid var(--c); border-radius:10px; margin:14px 0 0; overflow:hidden; scroll-margin-top:90px; }
  .subcat h3 { display:flex; align-items:center; gap:10px; margin:0; padding:10px 14px; font-size:17px; background:var(--cb); color:var(--c); }
  .subcat h3 .n { margin-left:auto; }
  .subcat .ico { font-size:20px; }
  .subcat ul { padding:2px 14px 6px; }
  .subcat > p { padding:0 14px; }
  ul { list-style:none; padding:0; margin:0; }
  li { padding:7px 0; border-top:1px solid var(--line); }
  li:first-child { border-top:0; }
  li.sub { padding-left:22px; font-size:15px; }
  li.nota { color:var(--muted); font-size:14px; }
  a { color:var(--accent); text-decoration:none; font-weight:600; }
  a:hover { text-decoration:underline; }
  blockquote { margin:8px 0; color:var(--muted); font-size:14px; }
  .vacio { display:none; text-align:center; color:var(--muted); padding:40px 0; }
  footer { max-width:960px; margin:0 auto; padding:0 20px 40px; color:var(--muted); font-size:13px; }
  footer a { font-weight:500; }
  .oculto { display:none !important; }
</style>
</head>
<body>
<header>
  <div class="barra">
    <h1>🇪🇸 FMHY en español</h1>
    <input type="search" id="buscar" placeholder="Buscar webs, por ejemplo: torrent, anime, 4K…" autocomplete="off">
    <div class="filtros" role="group" aria-label="Filtrar por idioma">
      <button data-f="" aria-pressed="true">Todo</button>
      <button data-f="castellano" aria-pressed="false">🇪🇸 Castellano</button>
      <button data-f="latino" aria-pressed="false">Latino</button>
      <button data-f="subtitulado" aria-pressed="false">Subtitulado</button>
      <button data-f="top" aria-pressed="false">⭐ Recomendados</button>
    </div>
  </div>
</header>
<main>
  <p class="intro">Webs con contenido en español recopiladas por <a href="https://fmhy.net/" target="_blank" rel="noopener">FMHY</a>, traducidas y actualizadas automáticamente cada día. Última actualización: ${esc(fecha)}.</p>
  <div id="lista">
${cuerpo(md)}
  </div>
  <p class="vacio" id="vacio">No hay resultados.</p>
</main>
<footer>
  Fork en castellano de <a href="https://github.com/fmhy/edit" target="_blank" rel="noopener">FMHY</a> · ¡Gracias al equipo de FMHY por su trabajo! ·
  <a href="${repo}" target="_blank" rel="noopener">Repositorio</a> · Esta página solo enlaza a webs de terceros; no aloja ningún archivo.
</footer>
<script>
  const buscar = document.getElementById('buscar');
  const botones = [...document.querySelectorAll('.filtros button')];
  const items = [...document.querySelectorAll('#lista li')];
  items.forEach((li) => (li.dataset.t = li.textContent.toLowerCase()));
  let filtro = '';
  function aplicar() {
    const q = buscar.value.trim().toLowerCase();
    let visibles = 0;
    for (const li of items) {
      const okFiltro = !filtro || (filtro === 'top' ? li.classList.contains('top') : li.dataset.t.includes(filtro));
      const ok = okFiltro && (!q || li.dataset.t.includes(q)) && (!li.classList.contains('nota') || (!filtro && !q));
      li.classList.toggle('oculto', !ok);
      if (ok) visibles++;
    }
    // Cada subcategoría: se oculta si queda vacía y su contador muestra las webs visibles.
    for (const sc of document.querySelectorAll('#lista .subcat')) {
      const n = sc.querySelectorAll('li:not(.oculto):not(.nota):not(.sub)').length;
      sc.classList.toggle('oculto', n === 0);
      sc.querySelector('h3 .n').textContent = n;
      const salto = document.querySelector('a.salto[href="#' + sc.id + '"]');
      if (salto) { salto.classList.toggle('oculto', n === 0); salto.querySelector('.n').textContent = n; }
    }
    for (const s of document.querySelectorAll('#lista section')) {
      s.classList.toggle('oculto', !s.querySelector('li:not(.oculto)'));
    }
    document.getElementById('vacio').style.display = visibles ? 'none' : 'block';
  }
  buscar.addEventListener('input', aplicar);
  botones.forEach((b) => b.addEventListener('click', () => {
    filtro = b.dataset.f;
    botones.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    aplicar();
  }));
</script>
</body>
</html>
`;
}
