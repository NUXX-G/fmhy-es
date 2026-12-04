// Genera la web de GitHub Pages: una sola página con los enlaces en español.

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function enLinea(md) {
  return esc(md)
    .replace(/\[((?:[^[\]]|\[[^\]]*\])*)\]\(([^()\s]*(?:\([^()\s]*\)[^()\s]*)*)\)/g,
      (m, l, u) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${l}</a>`)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
}

function cuerpo(md) {
  const html = [];
  let enLista = false, enSeccion = false;
  const cerrarLista = () => { if (enLista) { html.push('</ul>'); enLista = false; } };
  for (const l of md.split('\n')) {
    let m;
    if (!l.trim() || /^\*{3,}$/.test(l.trim())) { cerrarLista(); continue; }
    if ((m = l.match(/^(#{1,3})\s+(.*)$/))) {
      cerrarLista();
      const nivel = m[1].length;
      const texto = m[2].replace(/^[►▷]\s*/, '');
      if (nivel <= 2) {
        if (enSeccion) html.push('</section>');
        html.push(`<section><h2>${enLinea(texto)}</h2>`);
        enSeccion = true;
      } else html.push(`<h3>${enLinea(texto)}</h3>`);
      continue;
    }
    if ((m = l.match(/^(\s*)[*-]\s+(.*)$/))) {
      if (!enLista) { html.push('<ul>'); enLista = true; }
      const t = m[2];
      const clases = [m[1].length ? 'sub' : '', /^(⭐|🌟)/.test(t) ? 'top' : '', /\*\*(Nota|Aviso)\*\*/.test(t) ? 'nota' : ''].filter(Boolean).join(' ');
      html.push(`<li${clases ? ` class="${clases}"` : ''}>${enLinea(t)}</li>`);
      continue;
    }
    cerrarLista();
    const q = l.match(/^>\s*(.*)$/);
    html.push(q ? `<blockquote>${enLinea(q[1])}</blockquote>` : `<p>${enLinea(l)}</p>`);
  }
  cerrarLista();
  if (!enSeccion) return html.join('\n');
  // Lo que va antes de la primera sección es la lista general.
  const primera = html.findIndex((h) => h.startsWith('<section>'));
  const antes = html.slice(0, primera);
  const resto = html.slice(primera);
  return (antes.length ? `<section><h2>General</h2>${antes.join('\n')}</section>\n` : '') + resto.join('\n') + '\n</section>';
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
  section { background:var(--card); border:1px solid var(--line); border-radius:12px; padding:6px 18px 12px; margin:14px 0; }
  h2 { font-size:18px; margin:12px 0 6px; }
  h3 { font-size:15px; margin:14px 0 4px; color:var(--muted); }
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
