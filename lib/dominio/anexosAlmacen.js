// ─────────────────────────────────────────────────────────────────────────────
// Dónde están los archivos de anexos y cómo se leen (DT-11)
//
// Capa pura, sin React. Se prueba en tests/anexosAlmacen.test.js.
//
// Hasta ahora cada anexo guardaba la dirección PÚBLICA completa de su archivo
// en `url`, y toda la app usaba esa dirección tal cual. Eso obliga a que el
// bucket `anexos` sea público. Para poder cerrarlo sin romper nada, la app debe
// trabajar con la RUTA del archivo dentro del bucket y pedir a Supabase un
// enlace temporal (firmado) cada vez que necesita mostrarlo o exportarlo.
//
// Esta capa funciona igual con el bucket público y con el privado:
//   - la ruta sale de `item.path` (anexos nuevos) o, si no existe, de recortar
//     la dirección pública antigua de `item.url` (anexos ya guardados);
//   - si no se puede firmar, se usa `item.url` como hasta ahora. Con el bucket
//     público eso sigue funcionando; con el privado la imagen no se vería, y
//     esa es la señal de que falta algo, no un fallo silencioso de datos.
// ─────────────────────────────────────────────────────────────────────────────

export const prefijoPublico = sbUrl => `${sbUrl}/storage/v1/object/public/anexos/`;

// Ruta del archivo dentro del bucket, o null si no es un archivo del bucket
// (data:, blob:, o una dirección de otro sitio).
export const rutaAnexo = (item, sbUrl) => {
  if (!item) return null;
  if (typeof item === "string") item = { url: item };
  if (typeof item.path === "string" && item.path) return item.path;
  const prefijo = prefijoPublico(sbUrl);
  if (typeof item.url === "string" && item.url.startsWith(prefijo)) {
    return item.url.slice(prefijo.length).split("?")[0] || null;
  }
  return null;
};

// Pide a Supabase enlaces firmados para varias rutas de una vez.
// Devuelve un Map ruta → dirección completa. Nunca lanza: si algo falla
// devuelve lo que haya conseguido (o un Map vacío) y quien llama usa `url`.
export const firmarRutas = async (rutas, { sbUrl, apikey, token, caducaEn = 3600, fetchFn }) => {
  const mapa = new Map();
  const unicas = [...new Set((rutas || []).filter(Boolean))];
  if (!unicas.length || !token) return mapa;
  const f = fetchFn || (typeof fetch !== "undefined" ? fetch : null);
  if (!f) return mapa;
  try {
    const res = await f(`${sbUrl}/storage/v1/object/sign/anexos`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, apikey, "Content-Type": "application/json" },
      body: JSON.stringify({ expiresIn: caducaEn, paths: unicas }),
    });
    if (!res.ok) return mapa;
    const filas = await res.json();
    for (const fila of Array.isArray(filas) ? filas : []) {
      if (!fila || fila.error || !fila.signedURL || !fila.path) continue;
      const rel = fila.signedURL;
      mapa.set(fila.path, rel.startsWith("http") ? rel : rel.startsWith("/storage/v1") ? `${sbUrl}${rel}` : `${sbUrl}/storage/v1${rel}`);
    }
  } catch (e) {
    console.error("No se pudieron firmar los enlaces de los anexos:", e);
  }
  return mapa;
};

// Dirección con la que mostrar un archivo: la firmada si la hay, y si no la de
// siempre.
export const resolverUrl = (item, mapa, sbUrl) => {
  const ruta = rutaAnexo(item, sbUrl);
  return (ruta && mapa?.get(ruta)) || item?.url || null;
};

const LISTAS_ANEXOS = ["fotos", "catastro", "meteosim", "facturas", "presupuestos", "otros"];

// Todas las rutas del bucket que tiene un expediente: anexos y facturas de la
// Sección 3 (DT-13 las guarda en `s3.facturas`, no en `anexos`).
export const rutasDeCaso = (cData, sbUrl) => {
  const items = [
    ...LISTAS_ANEXOS.flatMap(t => cData?.anexos?.[t] || []),
    ...(cData?.s3?.facturas || []),
  ];
  return [...new Set(items.map(i => rutaAnexo(i, sbUrl)).filter(Boolean))];
};

// Copia del expediente con la dirección de cada archivo sustituida por la
// firmada. No toca el original ni lo que se guarda en la base de datos: sirve
// solo para mostrar o exportar.
export const conUrlsResueltas = (cData, mapa, sbUrl) => {
  const cambiar = i => (i && typeof i === "object" ? { ...i, url: resolverUrl(i, mapa, sbUrl) || i.url } : i);
  const anexos = { ...(cData?.anexos || {}) };
  for (const t of LISTAS_ANEXOS) if (Array.isArray(anexos[t])) anexos[t] = anexos[t].map(cambiar);
  const s3 = cData?.s3 ? { ...cData.s3 } : cData?.s3;
  if (s3 && Array.isArray(s3.facturas)) s3.facturas = s3.facturas.map(cambiar);
  return { ...cData, anexos, ...(s3 ? { s3 } : {}) };
};

// Todo en uno: expediente → expediente con enlaces firmados, listo para exportar.
export const firmarCaso = async (cData, opciones) => {
  const mapa = await firmarRutas(rutasDeCaso(cData, opciones.sbUrl), opciones);
  return conUrlsResueltas(cData, mapa, opciones.sbUrl);
};
