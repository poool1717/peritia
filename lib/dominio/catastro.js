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
  const unidades = todas(xml, "sfc").length;
  const sfc = etiqueta(xml, "sfc");
  const ant = etiqueta(xml, "ant");
  const luso = etiqueta(xml, "luso");
  const dir = etiqueta(xml, "ldt");
  if (!sfc && !ant && !luso) return { ok: false, error: etiqueta(xml, "des") };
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
