// Catastro: lectura de las respuestas XML de la Sede Electrónica (servicios web no protegidos)
// y validación de la referencia catastral. Lógica pura: sin red, sin React.
// Solo datos públicos (superficie, uso, año, dirección). Titular y valor catastral
// son datos protegidos y NO se piden.

// Quita espacios y guiones y pasa a mayúsculas. Devuelve la referencia (14 o 20 caracteres)
// o "" si no tiene el formato del Catastro.
export const normalizarRC = (texto) => {
  const rc = String(texto ?? "").replace(/[\s.\-]/g, "").toUpperCase();
  return /^[0-9A-Z]{14}([0-9A-Z]{4}[A-Z]{2})?$/.test(rc) ? rc : "";
};

const etiqueta = (xml, tag) => {
  const m = String(xml ?? "").match(new RegExp(`<${tag}(?:\\s[^>]*)?>([^<]*)</${tag}>`, "i"));
  return m ? m[1].trim() : "";
};
const todas = (xml, tag) =>
  [...String(xml ?? "").matchAll(new RegExp(`<${tag}(?:\\s[^>]*)?>([^<]*)</${tag}>`, "gi"))].map((m) => m[1].trim());

// Respuesta de Consulta_RCCOOR (coordenadas -> referencia de parcela de 14 caracteres)
export const parsearRCCOOR = (xml) => {
  const pc1 = etiqueta(xml, "pc1"), pc2 = etiqueta(xml, "pc2");
  if (!pc1 || !pc2) return { ok: false, error: etiqueta(xml, "des") };
  return { ok: true, refCatastral: pc1 + pc2 };
};

// Respuesta de Consulta_CPMRC (referencia -> coordenadas del centro de la parcela)
export const parsearCPMRC = (xml) => {
  const x = parseFloat(etiqueta(xml, "xcen")), y = parseFloat(etiqueta(xml, "ycen"));
  return Number.isFinite(x) && Number.isFinite(y) ? { ok: true, lng: x, lat: y } : { ok: false };
};

// Respuesta de Consulta_DNPRC (referencia -> datos del inmueble).
// Con una referencia de 14 caracteres (parcela) el Catastro puede devolver varios inmuebles
// (pisos, locales...). En ese caso NO se elige uno ni se suman: se avisa con `varias`
// para que el perito indique la referencia completa de 20 caracteres.
export const parsearDNPRC = (xml) => {
  // El Catastro da los inmuebles en `cudnp`. Con varios manda una lista que puede no traer superficies.
  const unidades = Math.max(todas(xml, "sfc").length, parseInt(etiqueta(xml, "cudnp"), 10) || 0);
  const sfc = etiqueta(xml, "sfc");
  const ant = etiqueta(xml, "ant");
  const luso = etiqueta(xml, "luso");
  const dir = etiqueta(xml, "ldt");
  if (unidades <= 1 && !sfc && !ant && !luso) return { ok: false, error: etiqueta(xml, "des") };
  const varias = unidades > 1;
  const n = parseInt(sfc, 10);
  const a = parseInt(ant, 10);
  return {
    ok: true,
    varias,
    unidades,
    superficie: !varias && Number.isFinite(n) ? n : null,
    anoConstruccion: !varias && Number.isFinite(a) && a > 1000 ? a : null,
    uso: !varias && luso ? luso : null,
    direccionCatastral: !varias && dir ? dir : null,
  };
};

// Qué decir al perito cuando la consulta no ha traído superficie, año ni uso.
//   datos: { ok, error, sinRespuesta } de Consulta_DNPRC
// null si los datos han llegado.
export const avisoSinDatos = (datos) => {
  if (datos?.ok) return null;
  const aMano = "Abre la Sede del Catastro y escribe la superficie y el año a mano.";
  if (datos?.sinRespuesta) return `El Catastro no responde ahora mismo y no se han podido traer los datos del inmueble. ${aMano}`;
  return `El Catastro no ha devuelto datos de este inmueble${datos?.error ? ` (${datos.error})` : ""}. Comprueba la referencia. ${aMano}`;
};

// ── Consulta completa ───────────────────────────────────────────────────────
// Se hace desde el navegador del perito: el Catastro corta las conexiones de nuestro
// servidor y sí admite las de una página web. La red se inyecta (`leer`, `leerImagen`,
// `geocodificar`), así que aquí se prueba sin red.
const CATASTRO = "https://ovc.catastro.meh.es";
const SERVICIO = `${CATASTRO}/ovcservweb/OVCSWLocalizacionRC`;

export const urlRCCOOR = ({ lat, lng }) =>
  `${SERVICIO}/OVCCoordenadas.asmx/Consulta_RCCOOR?SRS=EPSG:4326&Coordenada_X=${lng}&Coordenada_Y=${lat}`;
export const urlCPMRC = (rc) =>
  `${SERVICIO}/OVCCoordenadas.asmx/Consulta_CPMRC?Provincia=&Municipio=&SRS=EPSG:4326&RC=${encodeURIComponent(rc)}`;
export const urlDNPRC = (rc) =>
  `${SERVICIO}/OVCCallejero.asmx/Consulta_DNPRC?Provincia=&Municipio=&RC=${encodeURIComponent(rc)}`;

// Mapa de unos 200 m de alto centrado en el punto. El servicio admite WMS 1.1.1 como mucho:
// parámetro `srs` y recuadro en orden longitud, latitud.
export const urlMapa = ({ lat, lng }, ancho = 900, alto = 650) => {
  const dLat = 0.0009;
  const dLng = (dLat * ancho) / alto / Math.cos((lat * Math.PI) / 180);
  const bbox = [lng - dLng, lat - dLat, lng + dLng, lat + dLat].map((n) => n.toFixed(6)).join(",");
  return `${CATASTRO}/Cartografia/WMS/ServidorWMS.aspx?service=WMS&version=1.1.1&request=GetMap&layers=Catastro&styles=&srs=EPSG:4326&bbox=${bbox}&width=${ancho}&height=${alto}&format=image/png`;
};

//   encargo: { direccion, municipio, provincia, cp, refCatastral }
//   leer(url) → texto XML · leerImagen(url) → data URI · geocodificar(encargo) → { ok, lat, lng, exacta, error }
// Las tres pueden fallar (rechazar); aquí se convierte en un mensaje para el perito.
export const consultarInmueble = async (encargo, { leer, leerImagen, geocodificar }) => {
  const xml = (url) => leer(url).catch(() => "");
  const mapa = (punto) => (punto ? leerImagen(urlMapa(punto)).catch(() => null) : Promise.resolve(null));
  const { direccion = "", municipio = "", refCatastral = "" } = encargo;

  const rcDada = normalizarRC(refCatastral);
  if (!rcDada && !direccion && !municipio) {
    return { ok: false, error: "Falta la referencia catastral o la dirección del lugar de intervención en los Datos del Encargo." };
  }

  let rc = rcDada, punto = null;
  if (rc) {
    // Con la referencia del encargo no hace falta adivinar la parcela por coordenadas.
    const c = parsearCPMRC(await xml(urlCPMRC(rc.slice(0, 14))));
    if (c.ok) punto = { lat: c.lat, lng: c.lng };
  } else {
    const g = await geocodificar(encargo).catch(() => null);
    if (!g?.ok) return { ok: false, error: g?.error || "No se pudo localizar la dirección. Escribe la referencia catastral y vuelve a consultar." };
    // Sin el número exacto, el punto cae en otra finca: sus datos no son los del asegurado.
    if (!g.exacta) return { ok: false, error: "No se ha encontrado el número exacto de la calle, y los datos podrían ser de otra finca. Escribe la referencia catastral y vuelve a consultar." };
    punto = { lat: g.lat, lng: g.lng };
    const respuesta = await xml(urlRCCOOR(punto));
    if (!respuesta) return { ok: false, error: avisoSinDatos({ sinRespuesta: true }), imagen: await mapa(punto) };
    const p = parsearRCCOOR(respuesta);
    if (!p.ok) return { ok: false, error: p.error || "El Catastro no encontró ninguna parcela en esa dirección.", imagen: await mapa(punto) };
    rc = p.refCatastral;
  }

  const [respuesta, imagen] = await Promise.all([xml(urlDNPRC(rc)), mapa(punto)]);
  const datos = respuesta ? parsearDNPRC(respuesta) : { ok: false, sinRespuesta: true };
  const aviso = avisoSinDatos(datos);
  // Con la referencia del encargo y sin datos no se ha obtenido nada: no es un éxito.
  if (aviso && rcDada) return { ok: false, error: aviso, imagen };

  return {
    ok: true,
    aviso,
    refCatastral: rc,
    varias: !!datos.varias,
    unidades: datos.unidades || 0,
    superficie: datos.superficie ?? null,
    anoConstruccion: datos.anoConstruccion ?? null,
    uso: datos.uso ?? null,
    direccionCatastral: datos.direccionCatastral ?? null,
    imagen,
  };
};
