// Traduce el markdown de FMHY línea a línea sin tocar los enlaces (URLs).

const RE_ENLACE = /\[((?:[^[\]]|\[[^\]]*\])*)\]\(([^()\s]*(?:\([^()\s]*\)[^()\s]*)*)\)/g;
const RE_CODIGO = /`[^`]+`/g;

export const slugGithub = (titulo) =>
  titulo.toLowerCase().replace(/[^\p{L}\p{N}\p{M}\s_-]/gu, '').replace(/ /g, '-');

export const claveTitulo = (s) =>
  s.replace(RE_ENLACE, '$1').replace(/[►▷]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');

// Sustituye enlaces y código por {0}, {1}… para que el traductor no los rompa.
function enmascarar(texto) {
  const piezas = [];
  const masked = texto
    .replace(RE_CODIGO, (m) => `{${piezas.push({ codigo: m }) - 1}}`)
    .replace(RE_ENLACE, (m, label, url) => `{${piezas.push({ label, url }) - 1}}`);
  return { masked, piezas };
}

// Traduce un texto con marcadores, renumerándolos desde 0 para que la caché sirva aunque cambie la posición.
function traducirConMarcadores(texto, t, tipo) {
  const orden = [];
  const norm = texto.replace(/\{(\d+)\}/g, (m, n) => {
    let i = orden.indexOf(n);
    if (i < 0) i = orden.push(n) - 1;
    return `{${i}}`;
  });
  return t(norm, tipo).replace(/\{(\d+)\}/g, (m, i) => `{${orden[+i] ?? i}}`);
}

export class Procesador {
  // t: traductor; enlace(url) → url reescrita
  constructor(traductor, enlace) {
    this.tr = traductor;
    this.enlace = enlace;
  }

  // modo del texto de los enlaces: 'traducir' | 'glosario' | 'prosa' (traduce si empieza en minúscula)
  restaurar(texto, piezas, modo) {
    return texto.replace(/\{(\d+)\}/g, (m, i) => {
      const p = piezas[+i];
      if (!p) return m;
      if (p.codigo) return p.codigo;
      let label = p.label;
      if (modo === 'traducir' || (modo === 'prosa' && /^[a-z]/.test(label))) label = this.tr.t(label, 'titulo');
      else label = this.tr.manual(label) ?? label;
      return `[${label}](${this.enlace(p.url)})`;
    });
  }

  texto(texto, modoEnlaces = 'prosa', tipo = 'texto') {
    const { masked, piezas } = enmascarar(texto);
    return this.restaurar(traducirConMarcadores(masked, this.tr.t.bind(this.tr), tipo), piezas, modoEnlaces);
  }

  descripcion(desc) {
    const { masked, piezas } = enmascarar(desc);
    const partes = masked.split(' / ').map((p) => traducirConMarcadores(p, this.tr.t.bind(this.tr), 'etiqueta'));
    return this.restaurar(partes.join(' / '), piezas, 'glosario');
  }

  titulo(texto) {
    return this.texto(texto, 'traducir', 'titulo');
  }

  linea(linea) {
    const l = linea.replace(/\r$/, '');
    let m;
    if (!l.trim() || /^\s*(\*{3,}|-{3,}|<|\||:::)/.test(l)) return l;

    if ((m = l.match(/^(#{1,6}\s+)([►▷]\s*)?(.*)$/))) return m[1] + (m[2] ?? '') + this.titulo(m[3]);

    if ((m = l.match(/^(\s*[*-]\s+)\*\*(Note|Warning|Tip|Important)\*\*(\s+-\s+)(.*)$/))) {
      const nombre = { Note: 'Nota', Warning: 'Aviso', Tip: 'Consejo', Important: 'Importante' }[m[2]];
      return `${m[1]}**${nombre}**${m[3]}${this.texto(m[4])}`;
    }

    if ((m = l.match(/^!!!(\w+)\s+(.*)$/))) {
      const nombre = { note: 'Nota', warning: 'Aviso', tip: 'Consejo', info: 'Info', danger: 'Peligro' }[m[1].toLowerCase()] ?? 'Nota';
      return `> **${nombre}:** ${this.texto(m[2])}`;
    }

    if ((m = l.match(/^(\s*[*-]\s+↪️\s+)(.*)$/))) return m[1] + this.texto(m[2], 'traducir', 'titulo');

    // Entrada típica: * ⭐ **[Nombre](url)**, [2](url) - Etiqueta / Etiqueta / [Discord](url)
    if ((m = l.match(/^(\s*[*-]\s+.*?\]\([^)]*\)\**)(\s+-\s+)(.*)$/))) {
      const { masked, piezas } = enmascarar(m[1]);
      return this.restaurar(masked.replace(/(\}\**) or (\**\{)/g, '$1 o $2'), piezas, 'glosario') + m[2] + this.descripcion(m[3]);
    }

    if ((m = l.match(/^(\s*(?:[*-]|\d+\.|>)\s+)(.*)$/))) return m[1] + this.texto(m[2]);

    return this.texto(l);
  }

  documento(texto) {
    return texto.split('\n').map((l) => this.linea(l)).join('\n');
  }
}
