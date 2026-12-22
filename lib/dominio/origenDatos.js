// ─────────────────────────────────────────────────────────────────────────────
// De dónde sale cada dato que ha leído la IA: documento, página y frase
//
// Capa de dominio pura: sin React ni red. Se prueba en tests/origenDatos.test.js.
//
// La IA devuelve, junto a los datos, `origenes: { campo: {pagina, cita} }`. Se
// guarda dentro de lo que ya se conservaba (encargo.trazaIA.encargoIA y
// .polizaIA, I-10): no hace falta migración.
//
// La cita también la escribe la IA, así que no es una prueba: la app comprueba
// que la frase contiene el dato y, si no, pide revisarlo. La comprobación
// definitiva es mirar el PDF.
// ─────────────────────────────────────────────────────────────────────────────

import { parseCap } from "./calculo.js";

export const CAMPOS_ORIGEN_ENCARGO = ["numReferencia", "numPoliza", "ramo", "causa", "fechaEncargo", "fechaSiniestro",
  "numExpInterno", "asegurado", "nifAsegurado", "lugarIntervencion", "capitalContinente", "capitalContenido", "franquicia", "fechaEfecto"];
export const CAMPOS_ORIGEN_POLIZA = ["capitalContinente", "capitalContenido", "franquicia", "fechaEfecto", "tipoVivienda", "claveConstruccion", "superficie", "anoConstruccion", "estado", "calidadPóliza"];
const IMPORTES = ["capitalContinente", "capitalContenido", "franquicia", "superficiePoliza"];
// La IA cita el campo con el nombre que se le pide; el encargo lo guarda con otro.
const CITADO_COMO = { construccionPoliza: "claveConstruccion", superficiePoliza: "superficie", anoPoliza: "anoConstruccion", estadoPoliza: "estado" };
const FECHAS = ["fechaEncargo", "fechaSiniestro", "fechaEfecto"];
const CODIGOS = ["numReferencia", "numPoliza", "numExpInterno", "nifAsegurado"];

// Se añade al final del prompt. `origenes` va el último a propósito: si la
// respuesta se corta o una cita rompe el JSON, se descarta solo ese trozo.
export const instruccionOrigenes = campos =>
  `\n\nAñade como ULTIMA clave del JSON "origenes", con un objeto por cada uno de estos campos que hayas encontrado escrito en el documento: ${campos.join(", ")}. ` +
  `Formato: "origenes": {"campo": {"pagina": numero de pagina del PDF empezando en 1, "cita": "fragmento LITERAL del documento que contiene el dato, de 120 caracteres como maximo"}}. ` +
  `Copia la cita palabra por palabra, con el dato dentro. Cambia las comillas dobles de la cita por comillas simples. Si el dato no esta escrito o lo has deducido, no incluyas ese campo en "origenes".`;

// Respuesta sin el bloque de orígenes, para recuperar los datos si ese bloque
// ha dejado el JSON inservible. Devuelve null si no hay nada que recortar.
export const sinBloqueOrigenes = texto => {
  const t = String(texto || "");
  const m = [...t.matchAll(/,\s*"origenes"\s*:/g)].pop();
  return m ? t.slice(t.indexOf("{"), m.index) + "\n}" : null;
};

const plano = t => String(t ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const soloCodigo = t => plano(t).replace(/[^a-z0-9]/g, "");
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const fechasEn = t => {
  const s = plano(t), out = [];
  const anade = (d, m, a) => out.push(`${+d}/${+m}/${String(a).slice(-2)}`);
  for (const m of s.matchAll(/(\d{1,2})[/.-](\d{1,2})[/.-](\d{4}|\d{2})(?!\d)/g)) anade(m[1], m[2], m[3]);
  for (const m of s.matchAll(/(\d{4})-(\d{2})-(\d{2})/g)) anade(m[3], m[2], m[1]);
  for (const m of s.matchAll(/(\d{1,2})\s+de\s+([a-z]+)\s+(?:de\s+|del\s+)?(\d{4})/g)) {
    const mes = MESES.indexOf(m[2]);
    if (mes >= 0) anade(m[1], mes + 1, m[3]);
  }
  return out;
};

export const citaContiene = (campo, valor, cita) => {
  if (!String(cita || "").trim() || valor == null || valor === "") return false;
  if (IMPORTES.includes(campo)) {
    const v = parseCap(valor);
    return v > 0 && (String(cita).match(/\d[\d.,]*/g) || []).some(n => parseCap(n) === v);
  }
  if (FECHAS.includes(campo)) {
    const [f] = fechasEn(valor);
    return !!f && fechasEn(cita).includes(f);
  }
  if (CODIGOS.includes(campo)) return !!soloCodigo(valor) && soloCodigo(cita).includes(soloCodigo(valor));
  const palabras = plano(valor).split(/[^a-z0-9]+/).filter(Boolean);
  const enCita = new Set(plano(cita).split(/[^a-z0-9]+/));
  return palabras.length > 0 && palabras.every(p => enCita.has(p));
};

const mismoValor = (campo, a, b) =>
  IMPORTES.includes(campo) ? parseCap(a) === parseCap(b) : plano(a).trim() === plano(b).trim();

const leerOrigen = (respuestaIA, campo) => {
  const o = respuestaIA?.origenes?.[campo];
  const cita = typeof o?.cita === "string" ? o.cita.trim() : "";
  if (!cita) return null;
  const pagina = Number(o.pagina);
  return { cita, pagina: Number.isInteger(pagina) && pagina > 0 ? pagina : null };
};

// Origen del dato de un campo del encargo, o null si no hay nada fiable que
// enseñar (expediente anterior, campo escrito a mano o sin cita).
//   estado: "coincide"  → la frase contiene el dato
//           "comprobar" → la frase no lo contiene
//           "cambiado"  → el perito ha puesto otro valor después
export const origenDato = (enc, campo) => {
  const t = enc?.trazaIA;
  const propuesto = t?.propuesta?.[campo];
  if (propuesto == null || propuesto === "" || (IMPORTES.includes(campo) && !(parseCap(propuesto) > 0))) return null;
  const candidatos = [
    ["poliza", CAMPOS_ORIGEN_POLIZA.includes(CITADO_COMO[campo] || campo) ? leerOrigen(t.polizaIA, CITADO_COMO[campo] || campo) : null],
    ["encargo", leerOrigen(t.encargoIA, campo)],
  ].filter(([, o]) => o).map(([documento, o]) => ({ documento, ...o, contiene: citaContiene(campo, propuesto, o.cita) }));
  const elegido = candidatos.find(c => c.contiene) || candidatos[0];
  if (!elegido) return null;
  const { contiene, ...origen } = elegido;
  return {
    ...origen, propuesto,
    archivo: t.documentos?.[elegido.documento] || null, // {nombre, tamano, sha256}
    estado: !mismoValor(campo, propuesto, enc[campo]) ? "cambiado" : contiene ? "coincide" : "comprobar",
  };
};
