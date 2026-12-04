// Traductor inglés → castellano.
// Orden de prioridad: glosario hecho a mano → caché → traducción automática (Google, gratis, sin clave).
// Lo traducido automáticamente se guarda en la caché, así cada día solo se traduce lo nuevo.

import fs from 'node:fs';

const ENDPOINT = 'https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=es&dt=t';
const MAX_CHARS_LOTE = 4000;
const MAX_TEXTOS_LOTE = 80;
const PAUSA_MS = 400;

// Ajustes para que la traducción automática suene a castellano de España.
const ESPANA = [
  ['computadoras', 'ordenadores'], ['computadora', 'ordenador'],
  ['celulares', 'móviles'], ['celular', 'móvil'],
  ['videos', 'vídeos'], ['video', 'vídeo'],
  ['laptops', 'portátiles'], ['laptop', 'portátil'],
  ['computación', 'informática'], ['en vivo', 'en directo'],
  ['rentar', 'alquilar'], ['haga clic', 'haz clic'], ['mouse', 'ratón'],
  ['aplicaciones', 'apps'], ['aplicación', 'app'],
  // De "usted" a "tú"
  ['asegúrese', 'asegúrate'], ['tenga en cuenta', 'ten en cuenta'], ['tenga cuidado', 'ten cuidado'],
  ['úselos', 'úsalos'], ['úselas', 'úsalas'], ['úselo', 'úsalo'], ['úsela', 'úsala'],
  ['utilice', 'utiliza'], ['pruebe', 'prueba'], ['instale', 'instala'], ['evite', 'evita'],
  ['consulte', 'consulta'], ['descargue', 'descarga'], ['visite', 'visita'], ['elija', 'elige'],
  ['si desea', 'si quieres'], ['si quiere', 'si quieres'], ['si necesita', 'si necesitas'],
  ['si tiene', 'si tienes'], ['si usa', 'si usas'], ['puede usar', 'puedes usar'],
  ['puede probar', 'puedes probar'], ['bajo su propio riesgo', 'bajo tu propia responsabilidad'],
  ['agregadores de transmisiones', 'agregadores de streaming']
];

function aEspana(texto) {
  let r = texto;
  for (const [de, a] of ESPANA) {
    r = r.replace(new RegExp(`(?<![\\p{L}\\p{N}])${de}(?![\\p{L}\\p{N}])`, 'giu'), (m) =>
      m[0] === m[0].toUpperCase() ? a[0].toUpperCase() + a.slice(1) : a
    );
  }
  return r;
}

const tieneTexto = (s) => /\p{L}{2}/u.test(s.replace(/\{\d+\}/g, ''));
const marcadores = (s) => (s.match(/\{\d+\}/g) || []).sort().join(',');
const negritas = (s) => (s.match(/\*\*/g) || []).length;
const dormir = (ms) => new Promise((r) => setTimeout(r, ms));

export class Traductor {
  constructor({ glosario, cache, automatica = true }) {
    const g = JSON.parse(fs.readFileSync(glosario, 'utf8'));
    this.mantener = new Set(g.mantener);
    this.etiquetas = g.etiquetas;
    this.titulos = g.titulos;
    this.cachePath = cache;
    this.cache = fs.existsSync(cache) ? JSON.parse(fs.readFileSync(cache, 'utf8')) : {};
    this.automatica = automatica;
    this.pendientes = new Set();
    this.usadas = new Set();
    this.nuevas = 0;
  }

  // Solo el glosario (para nombres de enlaces que no deben traducirse a lo loco).
  manual(texto, tipo = 'etiqueta') {
    const s = texto.trim();
    if (this.mantener.has(s)) return texto;
    const r = tipo === 'titulo' ? (this.titulos[s] ?? this.etiquetas[s]) : (this.etiquetas[s] ?? this.titulos[s]);
    return r === undefined ? null : texto.replace(s, () => r);
  }

  // Traducción completa. Si aún no está traducido, lo apunta como pendiente y devuelve el original.
  t(texto, tipo = 'texto') {
    const s = texto.trim();
    if (!s || !tieneTexto(s)) return texto;
    const m = this.manual(texto, tipo);
    if (m !== null) return m;
    if (s in this.cache) {
      this.usadas.add(s);
      // aEspana se aplica al leer, así los ajustes nuevos valen también para lo ya traducido.
      const r = aEspana(this.cache[s]);
      return texto.replace(s, () => r);
    }
    this.pendientes.add(s);
    return texto;
  }

  async traducirPendientes(log = console.log) {
    const lista = [...this.pendientes].filter((s) => !(s in this.cache));
    this.pendientes.clear();
    if (!lista.length || !this.automatica) return lista.length;
    log(`Traduciendo automáticamente ${lista.length} textos nuevos…`);
    const lotes = [];
    let actual = [], largo = 0;
    for (const s of lista) {
      if (actual.length && (largo + s.length > MAX_CHARS_LOTE || actual.length >= MAX_TEXTOS_LOTE)) {
        lotes.push(actual); actual = []; largo = 0;
      }
      actual.push(s); largo += s.length + 1;
    }
    if (actual.length) lotes.push(actual);

    let hechos = 0;
    for (const [i, lote] of lotes.entries()) {
      let resultado;
      try {
        resultado = await this.#pedir(lote.join('\n'));
      } catch (e) {
        log(`AVISO: Traducción automática detenida (${e.message}). Lo que falta queda en inglés y se reintentará mañana.`);
        break;
      }
      let partes = resultado.split('\n');
      if (partes.length !== lote.length) {
        // El traductor ha juntado o partido líneas: se traducen una a una.
        partes = [];
        for (const s of lote) {
          try { partes.push(await this.#pedir(s)); } catch { partes.push(s); }
          await dormir(PAUSA_MS);
        }
      }
      lote.forEach((original, j) => this.#guardarUna(original, partes[j]));
      hechos += lote.length;
      if ((i + 1) % 10 === 0) { log(`  ${hechos}/${lista.length}`); this.guardar(false); }
      await dormir(PAUSA_MS);
    }
    log(`Traducidos automáticamente: ${hechos}/${lista.length}`);
    return lista.length - hechos;
  }

  #guardarUna(original, traducido) {
    let t = (traducido ?? '').trim();
    // Si el traductor ha roto los marcadores de enlaces o las negritas, se deja en inglés.
    if (!t || marcadores(t) !== marcadores(original) || negritas(t) !== negritas(original)) t = original;
    t = aEspana(t);
    this.cache[original] = t;
    this.usadas.add(original);
    this.nuevas++;
  }

  async #pedir(texto) {
    for (let intento = 1; ; intento++) {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
        body: 'q=' + encodeURIComponent(texto)
      });
      if (res.ok) {
        const data = await res.json();
        return data[0].map((x) => x[0] ?? '').join('');
      }
      if (intento >= 4) throw new Error(`HTTP ${res.status}`);
      await dormir(5000 * intento);
    }
  }

  // Guarda la caché. Al final de una ejecución completa, borra lo que ya no se usa (podar=true).
  guardar(podar = true) {
    const datos = {};
    for (const k of Object.keys(this.cache).sort()) if (!podar || this.usadas.has(k)) datos[k] = this.cache[k];
    fs.writeFileSync(this.cachePath, JSON.stringify(datos, null, 0).replace(/","/g, '",\n"') + '\n');
  }
}
