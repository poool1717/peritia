// ─────────────────────────────────────────────────────────────────────────────
// Logo y firma del perito en el informe
//
// Capa de dominio pura: sin React ni red. Se prueba en tests/firmaPerito.test.js.
//
// Son imágenes PNG guardadas como texto en `perfiles` (columnas `firma` y
// `logo`). Si la base de datos aún no tiene esas columnas, la app funciona
// igual que antes: recuadro de firma vacío y sin logo.
// ─────────────────────────────────────────────────────────────────────────────

// Mismo límite que la base de datos (migración 20261222150000_parte_perito).
export const MAX_IMAGEN = 500000;
// Lados mayores que se prueban, de más a menos calidad, hasta que la imagen quepa.
export const LADOS_IMAGEN = [900, 600, 400, 250];

// Tamaño máximo en el informe, en puntos.
export const CAJA_FIRMA = { ancho: 150, alto: 50 };
export const CAJA_LOGO = { ancho: 170, alto: 60 };

// La imagen si es un PNG válido y cabe; si no, "". Lo que devuelve se puede
// poner en el HTML del informe: solo contiene letras, números y + / =.
export const imagenValida = v =>
  typeof v === "string" && v.length <= MAX_IMAGEN && /^data:image\/png;base64,iVBORw0KGgo[A-Za-z0-9+/]+=*$/.test(v) ? v : "";

// Ancho y alto en píxeles, leídos de la cabecera del PNG (bytes 16 a 23).
export const medidasPNG = v => {
  if (!imagenValida(v)) return null;
  const inicio = v.indexOf(",") + 1;
  let bytes;
  try { bytes = atob(v.slice(inicio, inicio + 32)); } catch { return null; }
  if (bytes.length < 24) return null;
  const n = i => ((bytes.charCodeAt(i) << 24) | (bytes.charCodeAt(i + 1) << 16) | (bytes.charCodeAt(i + 2) << 8) | bytes.charCodeAt(i + 3)) >>> 0;
  const ancho = n(16), alto = n(20);
  return ancho && alto ? { ancho, alto } : null;
};

// Etiqueta <img> ajustada a su caja sin deformarse, o "" si no hay imagen. Word
// no respeta max-width: necesita el ancho y el alto escritos, en píxeles.
export const imagenInforme = (v, caja, alt) => {
  const m = medidasPNG(v);
  if (!m) return "";
  const f = Math.min(caja.ancho / m.ancho, caja.alto / m.alto);
  const an = m.ancho * f, al = m.alto * f;
  const px = pt => Math.max(1, Math.round(pt * 96 / 72));
  return `<img src="${v}" alt="${alt}" width="${px(an)}" height="${px(al)}" style="width:${an.toFixed(1)}pt;height:${al.toFixed(1)}pt"/>`;
};

// Fila leída de la base → imágenes. null = no se han podido leer (columnas sin
// crear o fallo de red): la app no ofrece cambiarlas.
export const imagenesDesdeFila = filas =>
  Array.isArray(filas) ? { firma: imagenValida(filas[0]?.firma), logo: imagenValida(filas[0]?.logo) } : null;

// Columnas que hay que guardar. Quitar una imagen la deja en null.
export const cambiosImagenes = (antes, ahora) => {
  const patch = {};
  if (antes && ahora) for (const k of ["firma", "logo"]) if ((ahora[k] || "") !== (antes[k] || "")) patch[k] = imagenValida(ahora[k]) || null;
  return patch;
};
