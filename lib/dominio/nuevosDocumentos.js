// ─────────────────────────────────────────────────────────────────────────────
// Añadir documentos a un informe ya generado sin pisar lo que ha hecho el perito
//
// Capa de dominio pura: sin React ni red. Se prueba en tests/nuevosDocumentos.test.js.
//
// La regla es una sola: se actualiza lo que sigue tal como lo dejó la app; lo
// que el perito ha cambiado, escrito o dado por bueno se queda. Si el documento
// nuevo dice otra cosa, se le enseña para que decida.
// ─────────────────────────────────────────────────────────────────────────────
import { parseCap } from "./calculo.js";
import { normCompania } from "./datosEncargo.js";
import { estaConfirmado, sinTocar, tablaSinTocar } from "./informeEditable.js";
import { claveConstruccion, coberturaDePoliza, tipoRiesgoDesdePoliza } from "./generarInforme.js";

// Nunca salen de un documento: los pone el perito o la propia app.
const NO_SE_FUSIONAN = ["medicion", "modalidadVisita", "origenes"];
const IMPORTES = ["capitalContinente", "capitalContenido", "franquicia"];
const vacio = (campo, v) => v == null || v === "" || (typeof v === "object" && !Object.keys(v).length) || (IMPORTES.includes(campo) && !(parseCap(v) > 0));
const igual = (campo, a, b) => {
  if (IMPORTES.includes(campo)) return parseCap(a) === parseCap(b);
  if (typeof a === "object" || typeof b === "object") return JSON.stringify(a ?? {}) === JSON.stringify(b ?? {});
  const t = v => String(campo === "compania" ? normCompania(v) : v ?? "").trim().toLowerCase();
  return t(a) === t(b);
};

// `anterior` y `nueva`: lo que proponía la app antes y ahora (combinarEncargo).
// `trazaIA`: el registro de la lectura nueva.
// Devuelve { encargo, cambiados: [campo], conservados: [campo] }.
export const fusionarEncargo = (cData, { anterior = {}, nueva = {}, trazaIA }) => {
  const enc = cData.encargo || {}, encargo = { ...enc }, cambiados = [], conservados = [], discrepancias = { ...enc.discrepancias };
  for (const [campo, valor] of Object.entries(nueva)) {
    if (NO_SE_FUSIONAN.includes(campo) || igual(campo, enc[campo], valor)) { delete discrepancias[campo]; continue; }
    const eraDeLaApp = igual(campo, enc[campo], anterior[campo]) && !estaConfirmado(cData, `encargo.${campo}`, enc[campo]);
    // Lo que el documento nuevo no dice no borra lo que ya se sabía.
    if (typeof valor !== "boolean" && vacio(campo, valor)) continue;
    if (vacio(campo, enc[campo]) || eraDeLaApp) { encargo[campo] = valor; cambiados.push(campo); delete discrepancias[campo]; }
    else if (typeof valor !== "object" && typeof valor !== "boolean" && !igual(campo, anterior[campo], valor)) { discrepancias[campo] = valor; conservados.push(campo); }
  }
  encargo.discrepancias = discrepancias;
  if (trazaIA) encargo.trazaIA = trazaIA;
  return { encargo, cambiados, conservados };
};

// Lo que otras secciones habían copiado del encargo o la póliza, puesto al día.
export const derivadosDelEncargo = (cData, antes = {}, ahora = {}) => {
  const { s1 = {}, s3 = {}, s4 = {} } = cData, out = { s1: {}, s3: {}, s4: {} };
  const copia = (sec, campo, viejo, nuevo) => {
    const v = cData[sec]?.[campo];
    if (nuevo && nuevo !== viejo && v !== undefined && v === viejo && !estaConfirmado(cData, `${sec}.${campo}`, v)) out[sec][campo] = nuevo;
  };
  copia("s1", "tipoRiesgo", tipoRiesgoDesdePoliza(antes.tipoVivienda), tipoRiesgoDesdePoliza(ahora.tipoVivienda));
  copia("s1", "usoVivienda", antes.usoVivienda, ahora.usoVivienda);
  copia("s1", "ubicacion", antes.ubicacionVivienda, ahora.ubicacionVivienda);
  copia("s1", "calidad", antes["calidadPóliza"], ahora["calidadPóliza"]);
  copia("s1", "superficieConstruida", antes.superficiePoliza, ahora.superficiePoliza);
  copia("s1", "anoConstruccion", antes.anoPoliza, ahora.anoPoliza);
  copia("s1", "estado", antes.estadoPoliza, ahora.estadoPoliza);
  copia("s1", "tipoArqKey", antes.construccionPoliza, ahora.construccionPoliza);
  if (out.s1.tipoArqKey) Object.assign(out.s1, claveConstruccion(out.s1.tipoArqKey));
  copia("s3", "conceptoGarantia", antes.garantia || antes.causa, ahora.garantia || ahora.causa);
  copia("s3", "franquiciaVal", antes.franquicia, ahora.franquicia);
  copia("s4", "descripcionCobertura", coberturaDePoliza(antes), coberturaDePoliza(ahora));
  return out;
};

// ¿Qué textos se vuelven a redactar cuando llegan notas u otro encargo?
export const textosPorRehacer = cData => ({
  causas: sinTocar(cData, "s2.textoAI") && !cData.s2?.textoRaw,
  danos: sinTocar(cData, "s3.textoAI") && !cData.s3?.textoRaw,
});
// La tabla del baremo sale de la descripción de los daños: solo se rehace si
// nadie la ha tocado y la valoración sigue siendo por baremo.
export const tablaPorRehacer = cData =>
  (cData.s3?.modoValoracion || "baremo") === "baremo" && !cData.s3?.facturas?.length && tablaSinTocar(cData);

// Llega una factura o un presupuesto. Qué hacer con las partidas que trae:
//   "poner"    → la tabla está vacía o es la que propuso la app sin documentos
//   "sumar"    → ya se valoraba con documentos de esa clase: se añaden al final
//   "proponer" → la tabla la ha trabajado el perito: se le pregunta
//   "guardar"  → es un presupuesto y ya se valora con factura: queda en anexos
export const destinoPartidas = (cData, modo) => {
  const { partidas = [], facturas = [], modoValoracion = "baremo" } = cData.s3 || {};
  if (modoValoracion === "factura" && modo === "presupuesto" && facturas.length) return "guardar";
  if (!partidas.length) return "poner";
  if (modoValoracion === modo && facturas.length) return "sumar";
  return tablaSinTocar(cData) ? "poner" : "proponer";
};

// Aplica (o no) una propuesta guardada en `s3.propuestaTabla`.
export const resolverPropuesta = (s3 = {}, que) => {
  const { propuestaTabla: p, ...resto } = s3;
  if (!p || que === "descartar") return resto;
  return { ...resto, modoValoracion: p.modo, partidas: que === "sumar" ? [...(s3.partidas || []), ...p.partidas] : p.partidas };
};

// Al quitar una factura se van las partidas que salieron de ella y siguen como
// llegaron; las que el perito ha tocado se quedan.
export const quitarFactura = (cData, docId, sinTocarPartida) => {
  const s3 = cData.s3 || {}, suyas = (s3.partidas || []).filter(p => p.docId === docId), fuera = suyas.filter(p => sinTocarPartida(cData, p));
  const facturas = (s3.facturas || []).filter(d => d.id !== docId), partidas = (s3.partidas || []).filter(p => !fuera.includes(p));
  const { propuestaTabla: prop, ...resto } = s3;
  return {
    s3: { ...resto, facturas, partidas, ...(prop && prop.docId !== docId ? { propuestaTabla: prop } : {}), ...(!facturas.length && !partidas.length ? { modoValoracion: "baremo" } : {}) },
    quitadas: fuera.length, conservadas: suyas.length - fuera.length,
  };
};

// Documentos que ya tiene el expediente, por cuadro.
export const documentosDelInforme = cData => {
  const t = cData.encargo?.trazaIA?.documentos || {}, a = cData.anexos || {}, enS3 = cData.s3?.modoValoracion === "presupuesto" ? "presupuestos" : "facturas";
  const de = (lista, donde, clase) => (lista || []).map(d => ({ id: d.id, nombre: d.name, donde, clase }));
  return {
    encargo: t.encargo ? [{ nombre: t.encargo.nombre }] : [],
    poliza: t.poliza ? [{ nombre: t.poliza.nombre }] : [],
    facturas: [...de(cData.s3?.facturas, "s3", enS3), ...de(a.facturas, "facturas", "facturas"), ...de(a.presupuestos, "presupuestos", "presupuestos")],
    otros: de(a.otros, "otros"),
    fotos: de(a.fotos, "fotos"),
  };
};
