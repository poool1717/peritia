// ─────────────────────────────────────────────────────────────────────────────
// Informe editable: qué líneas tiene, en qué estado está cada una y de dónde sale
//
// Capa de dominio pura: sin React ni red. Se prueba en tests/informeEditable.test.js.
//
// Estados: "falta" (rojo) · "revisar" (ámbar) · "ok" · "editado" (lo ha cambiado
// el perito) · "opcional" (vacío, pero no hace falta).
//
// Qué ha escrito la app se sabe por dos registros que viajan con el expediente:
// `encargo.trazaIA` (lo leído de los PDF, I-10) y `encargo.generado` (textos y
// Catastro). Si el valor de ahora es otro, lo ha cambiado el perito, se haya
// hecho aquí o en el paso a paso: por eso no hace falta apuntar cada edición.
// `encargo.confirmados` guarda lo que ha dado por bueno, con su valor: si el
// dato cambia después, vuelve a pedir revisión.
// ─────────────────────────────────────────────────────────────────────────────
import { conValorNuevo, calcReglas, calcPartida, calcIndemnizacion, parseCap, sumIVA, getPartidas, norm, fmt } from "./calculo.js";
import { origenDato } from "./origenDatos.js";
import { ESTADOS_INMUEBLE } from "./datosEncargo.js";
import { tipoRiesgoDesdePoliza } from "./generarInforme.js";
import { normalizarModalidad } from "./informe.js";
import { avisoVisita } from "./panelDocumentos.js";
import { avisosDelRiesgo } from "./alertas.js";
import { esInstantPayment } from "./bloquesSeccion1.js";
import { CAMPOS_PARTIDA } from "./trazabilidadIA.js";
import { textoIndemnVigente } from "./textosInforme.js";
import { textoSeccion2, textoSeccion3 } from "./revisionInforme.js";

export const SECCIONES_INFORME = ["Datos del encargo", "Riesgo y póliza", "Causas y circunstancias", "Daños y valoración", "Cobertura e indemnización"];

// Cada apartado se reparte en cajas. Lo que no está en la lista va a la última.
export const BLOQUES = {
  0: [["Compañía y siniestro", ["encargo.compania", "encargo.numReferencia", "encargo.numPoliza", "encargo.ramo", "encargo.garantia", "encargo.causa", "encargo.fechaEncargo", "encargo.fechaSiniestro", "encargo.numExpInterno"]],
    ["Asegurado y lugar", ["encargo.asegurado", "encargo.lugarIntervencion", "encargo.municipio", "encargo.provincia"]], ["Intervención", ["encargo.modalidadVisita", "encargo.fechaVisita"]]],
  1: [["El inmueble", ["s1."]], ["Capitales y franquicia", ["encargo.capital", "encargo.franquicia", "calculo."]], ["Valor de nuevo", ["encargo.valorNuevo."]]],
  2: [["Qué ocurrió", ["s2.textoAI"]], ["El tiempo de ese día", ["s2.meteo"]]],
  3: [["Los daños", ["s3.textoAI"]], ["Valoración", ["s3.", "calculo."]]],
  4: [["Garantía de la póliza", ["s4.descripcionCobertura"]], ["Indemnización", ["s4.textoIndemn"]]],
};
export const enBloques = (lineas, sec) => {
  const quedan = new Set(lineas.filter(l => l.sec === sec && l.tipo !== "fotos" && !l.extra));
  return (BLOQUES[sec] || []).map(([titulo, ids]) => {
    const suyas = [...quedan].filter(l => ids.some(i => l.id.startsWith(i)));
    suyas.forEach(l => quedan.delete(l));
    return { titulo, lineas: suyas };
  }).map((b, i, todos) => i === todos.length - 1 ? { ...b, lineas: [...b.lineas, ...quedan] } : b).filter(b => b.lineas.length);
};

const texto = v => String(v ?? "").trim();
const firma = v => typeof v === "string" ? v.trim() : JSON.stringify(v ?? null);

// ── Leer y escribir por camino: "encargo.asegurado", "s2.meteo.texto" ────────
// Un elemento de una lista se nombra por su identificador ("s3.partidas.#12.desc"),
// no por su puesto: así «Deshacer» acierta aunque la lista haya cambiado.
const clave = id => `#${String(id).replace(/\./g, "_")}`;
export const enLista = (camino, id, campo) => `${camino}.${clave(id)}.${campo}`;
const deLista = k => x => clave(x?.id) === k;
export const valorEn = (cData, camino) => camino.split(".").reduce((o, k) => k[0] === "#" ? (o || []).find(deLista(k)) : o?.[k], cData);
const ponerEn = (o, [k, ...resto], v) =>
  k[0] === "#" ? (o || []).map(x => deLista(k)(x) ? ponerEn(x, resto, v) : x)
    : { ...o, [k]: resto.length ? ponerEn(o?.[k] ?? (resto[0][0] === "#" ? [] : {}), resto, v) : v };

// cambios: { camino: valor }. Devuelve el expediente nuevo y los cambios que lo
// deshacen. `undefined` quita el campo.
export const aplicarCambios = (cData, cambios) => {
  let nuevo = cData;
  const inversos = {};
  for (const [camino, v] of Object.entries(cambios)) { inversos[camino] = valorEn(nuevo, camino); nuevo = ponerEn(nuevo, camino.split("."), v); }
  return { nuevo, inversos };
};

// Historial de «Deshacer»: una entrada por edición. Lo que se escribe seguido en
// el mismo campo (misma `sesion`) cuenta como una sola.
export const anotarHistorial = (historial, { inversos, sesion, que }, max = 50) => {
  const ultima = historial[historial.length - 1];
  if (sesion && ultima?.sesion === sesion) return [...historial.slice(0, -1), { ...ultima, inversos: { ...inversos, ...ultima.inversos } }];
  return [...historial, { inversos, sesion, que }].slice(-max);
};

// ── Confirmar y saber si algo lo ha tocado el perito ─────────────────────────
export const estaConfirmado = (cData, id, valor) => cData.encargo?.confirmados?.[id] === firma(valor);
export const confirmar = (cData, lineas) =>
  ({ "encargo.confirmados": { ...cData.encargo?.confirmados, ...Object.fromEntries(lineas.map(l => [l.id, firma(l.firma ?? l.valor)])) } });

export const loGenerado = (cData, camino) => cData.encargo?.generado?.textos?.[camino];
// true si el valor es exactamente lo que puso la app y el perito no lo ha dado
// por bueno: se puede actualizar sin pisar su trabajo. Lo vacío también.
export const sinTocar = (cData, camino) => {
  const v = valorEn(cData, camino);
  return !texto(v) || (firma(v) === firma(loGenerado(cData, camino)) && !estaConfirmado(cData, camino, v));
};

// Partidas propuestas por la IA, tal como llegaron, por identificador.
const partidasIA = s3 => new Map((s3?.trazaIA?.extracciones || []).flatMap(e => (e.partidas || []).map(p => [p.id, { ...p, tipo: e.tipo }])));
const mismaPartida = (a, b) => CAMPOS_PARTIDA.every(c => c === "indirecto" || String(a[c] ?? "") === String(b[c] ?? ""));
export const partidaSinTocar = (cData, p) => {
  const ia = partidasIA(cData.s3).get(p.id);
  return !!ia && mismaPartida(ia, p) && !estaConfirmado(cData, `partida.${p.id}`, firmaPartida(p));
};
export const firmaPartida = p => JSON.stringify(CAMPOS_PARTIDA.map(c => p[c] ?? null));
// La tabla entera sigue como la dejó la IA: ni cambiada, ni confirmada, ni con
// partidas quitadas o añadidas a mano.
export const tablaSinTocar = cData => {
  const actuales = cData.s3?.partidas || [];
  if (!actuales.every(p => partidaSinTocar(cData, p))) return false;
  const ultima = (cData.s3?.trazaIA?.extracciones || []).filter(e => e.aplicada !== false).pop();
  return !ultima || ultima.partidas.every(p => actuales.some(a => a.id === p.id));
};

// ── Campos ───────────────────────────────────────────────────────────────────
const MODALIDADES_OPC = [["PRESENCIAL", "Visita presencial"], ["VIDEO", "Vídeo-peritación"], ["DOCUMENTAL", "Gestión documental"]];
const MODOS_OPC = [["baremo", "A modo informativo (baremo)"], ["presupuesto", "Por presupuesto"], ["factura", "Por factura"]];
const PERCEPTORES_OPC = [["asegurado", "Asegurado"], ["perjudicado", "Perjudicado"], ["reparador", "Reparador"]];
const mismos = l => l.map(v => [v, v]);
const ESTADOS_RIESGO = mismos(ESTADOS_INMUEBLE);
const NUEVO_OPC = [["si", "Contratado"], ["no", "No contratado"]];

const ENCARGO = [
  ["compania", "Compañía", 1, "compania"], ["numReferencia", "Nº de referencia", 1], ["numPoliza", "Nº de póliza"], ["ramo", "Ramo"],
  ["garantia", "Garantía afectada", 1], ["causa", "Causa"], ["asegurado", "Asegurado", 1], ["lugarIntervencion", "Lugar de intervención", 1],
  ["municipio", "Municipio"], ["provincia", "Provincia", 1], ["fechaEncargo", "Fecha del encargo"], ["fechaSiniestro", "Fecha del siniestro", 1],
  ["numExpInterno", "Nº de encargo"],
];
const POLIZA = [["capitalContinente", "Capital de continente", 1], ["capitalContenido", "Capital de contenido"], ["franquicia", "Franquicia"]];

const ORIGEN_DOC = { encargo: "Encargo", poliza: "Póliza" };
const origenDe = (enc, campo) => {
  const o = origenDato(enc, campo);
  return o && { texto: `${ORIGEN_DOC[o.documento]}${o.pagina ? `, pág. ${o.pagina}` : ""}`, cita: o.cita, campo, estado: o.estado, propuesto: o.propuesto };
};

// Línea de un campo de datos. `revisar`: motivo para pedir revisión, o "".
const linea = (cData, camino, etiqueta, sec, { obligatorio, revisar = "", falta = "Escribe el dato.", origen = null, propuesto, valor = valorEn(cData, camino), ...resto } = {}) => {
  const hay = resto.tipo === "importe" ? parseCap(valor) > 0 || (!obligatorio && texto(valor) !== "") : !!texto(valor);
  const gen = propuesto !== undefined ? propuesto : loGenerado(cData, camino);
  const deApp = texto(gen) !== "" && firma(String(gen)) === firma(String(valor ?? ""));
  const estado = !hay ? (obligatorio ? "falta" : "opcional")
    : revisar && !estaConfirmado(cData, camino, valor) ? "revisar"
      : texto(gen) !== "" && !deApp ? "editado" : "ok";
  return { id: camino, camino, etiqueta, sec, valor: valor ?? "", estado, motivo: estado === "falta" ? falta : estado === "revisar" ? revisar : "", origen, deApp, tipo: "texto", obligatorio: !!obligatorio, ...resto };
};

const lineaEncargo = (cData, sec) => ([campo, etiqueta, obligatorio, tipo]) => {
  const enc = cData.encargo || {}, prop = enc.trazaIA?.propuesta?.[campo], origen = origenDe(enc, campo);
  const esImporte = POLIZA.some(([c]) => c === campo), nuevo = enc.discrepancias?.[campo];
  const deLaIA = texto(prop) !== "" && firma(String(prop)) === firma(String(enc[campo] ?? ""));
  const revisar = nuevo !== undefined ? `El documento nuevo dice «${esImporte ? `${fmt(parseCap(nuevo))} €` : texto(nuevo)}».`
    : deLaIA && origen?.estado === "comprobar" ? "La frase del PDF no contiene este dato tal cual. Compruébalo."
      : deLaIA && campo === "garantia" && norm(enc.trazaIA?.encargoIA?.garantia || "") !== norm(prop) ? "Deducida por la aplicación a partir de la causa. Comprueba que es la correcta." : "";
  return linea(cData, `encargo.${campo}`, etiqueta, sec, { obligatorio, revisar, origen, propuesto: prop ?? null, tipo: esImporte ? "importe" : tipo || (campo.startsWith("fecha") ? "fecha" : "texto"), nuevo });
};

const IA_REDACTA = "Redactado por la IA. Léelo antes de exportar.";
const redactado = (cData, camino, valor) => { const g = loGenerado(cData, camino); return g && firma(g) === firma(valor) ? IA_REDACTA : ""; };

// Todas las líneas del informe menos las partidas. `opciones`: listas que viven
// en la pantalla (compañías, tipos de riesgo y de construcción).
export const lineasInforme = (cData = {}, { esAtmosferico = false, opciones = {}, hoy } = {}) => {
  const enc = cData.encargo || {}, s1 = cData.s1 || {}, s2 = cData.s2 || {}, s3 = cData.s3 || {}, s4 = cData.s4 || {};
  const out = ENCARGO.map(lineaEncargo(cData, 0)).map(l => l.tipo === "compania" ? { ...l, tipo: "opcion", opciones: opciones.companias || [] } : l);
  const modalidad = normalizarModalidad(enc.modalidadVisita), instant = esInstantPayment(enc);

  out.push(linea(cData, "encargo.modalidadVisita", "Cómo se ha intervenido", 0, { obligatorio: true, valor: modalidad, tipo: "opcion", opciones: MODALIDADES_OPC, falta: "Indica si hubo visita, vídeo o solo documentos.", propuesto: null }));
  if (modalidad !== "DOCUMENTAL") {
    const aviso = hoy ? avisoVisita(enc, modalidad, hoy) : avisoVisita(enc, modalidad);
    out.push(linea(cData, "encargo.fechaVisita", modalidad === "VIDEO" ? "Fecha de la vídeo-peritación" : "Fecha de la visita", 0,
      { obligatorio: true, tipo: "fecha", revisar: texto(enc.fechaVisita) ? aviso : "", falta: "Indica cuándo fue la visita.", propuesto: null, origen: { texto: "Indicada por ti" } }));
  }

  if (instant) out.push(linea(cData, "s1.textoInstant", "Texto de la verificación", 1, { obligatorio: true, tipo: "largo" }));
  else {
    const catastro = camino => loGenerado(cData, camino) !== undefined ? { texto: "Catastro" } : null;
    // Lo que se ha copiado de la póliza lleva su página y su frase.
    const conPoliza = (campo, valor, propuesto = enc[campo]) => {
      if (!texto(propuesto) || firma(String(propuesto)) !== firma(String(valor ?? ""))) return null;
      const o = origenDe(enc, campo);
      return { texto: o ? `${o.texto}: «${o.cita}»` : "Póliza", estado: o?.estado };
    };
    const linRiesgo = (campo, dePoliza, etiqueta, { siempre = "", ...resto }) => {
      const p = conPoliza(dePoliza, s1[campo], campo === "tipoRiesgo" ? tipoRiesgoDesdePoliza(enc.tipoVivienda) : undefined);
      return linea(cData, `s1.${campo}`, etiqueta, 1, { origen: p, revisar: p ? siempre || (p.estado === "comprobar" && resto.tipo === "numero" ? "La frase de la póliza no contiene este dato tal cual. Compruébalo." : "") : "",
        ...(p ? { propuesto: null } : {}), ...resto });
    };
    out.push(
      linRiesgo("tipoRiesgo", "tipoVivienda", "Tipo de riesgo", { obligatorio: true, tipo: "opcion", opciones: mismos(opciones.tiposRiesgo || []), propuesto: null }),
      linRiesgo("tipoArqKey", "construccionPoliza", "Tipo de construcción", { siempre: "Elegido por la IA con lo que dice la póliza. De aquí sale el valor del edificio: compruébalo.", obligatorio: true, tipo: "opcion", opciones: opciones.construccion || [], falta: "Elígelo: de aquí sale el valor del edificio.", propuesto: null }),
      linRiesgo("superficieConstruida", "superficiePoliza", "Superficie construida (m²)", { obligatorio: true, tipo: "numero", ...(catastro("s1.superficieConstruida") ? { origen: catastro("s1.superficieConstruida") } : {}) }),
      linRiesgo("anoConstruccion", "anoPoliza", "Año de construcción", { tipo: "numero", ...(catastro("s1.anoConstruccion") ? { origen: catastro("s1.anoConstruccion") } : {}) }),
      linRiesgo("calidad", "calidadPóliza", "Calidad de los acabados", { tipo: "opcion", opciones: opciones.calidades || [], propuesto: null }),
      linRiesgo("estado", "estadoPoliza", "Estado del inmueble", { siempre: "Es lo que dice la póliza. Confírmalo con lo que viste.", obligatorio: true, tipo: "opcion", opciones: ESTADOS_RIESGO, falta: "Indícalo según lo que viste.", propuesto: null }),
      linea(cData, "s1.refCatastral", "Referencia catastral", 1, { origen: catastro("s1.refCatastral") }),
    );
  }
  out.push(...POLIZA.map(lineaEncargo(cData, 1)).map(l => {
    // Capital corregido en el paso a paso (Sección 1): es el que cuenta.
    const manual = { "encargo.capitalContinente": "capContOverride", "encargo.capitalContenido": "capCont2Override" }[l.id];
    if (manual && s1[manual] != null) return { ...l, camino: `s1.${manual}`, valor: s1[manual], estado: parseCap(s1[manual]) > 0 ? "editado" : l.obligatorio ? "falta" : "opcional", motivo: "" };
    if (l.id === "encargo.franquicia" && texto(s3.franquiciaVal) && parseCap(s3.franquiciaVal) !== parseCap(enc.franquicia)) return { ...l, camino: "s3.franquiciaVal", valor: s3.franquiciaVal, estado: "editado", motivo: "" };
    return l;
  }));
  // Ampliación de valor de nuevo: decide si se descuenta la depreciación.
  for (const b of ["continente", "contenido"]) {
    const v = enc.valorNuevo?.[b] || {}, de = `encargo.valorNuevo.${b}`, sale = enc.valorNuevo ? { texto: "Póliza" } : null;
    out.push(linea(cData, `${de}.contratado`, `Valor de nuevo en ${b}`, 1, { tipo: "opcion", opciones: NUEVO_OPC, propuesto: null, origen: sale,
      revisar: v.contratado === "si" ? "Leído por la IA. Con valor de nuevo no se descuenta la depreciación: compara la cláusula con la póliza." : "" }));
    if (v.contratado !== "si") continue;
    out.push(linea(cData, `${de}.limite`, `Límite de depreciación en ${b} (%)`, 1, { tipo: "numero", propuesto: null, origen: { texto: texto(v.limite) ? "Por encima de este porcentaje, la depreciación sí se descuenta." : "Sin límite: la depreciación no se descuenta nunca." } }),
      linea(cData, `${de}.texto`, `Cláusula de valor de nuevo, ${b}`, 1, { tipo: "largo", propuesto: null, origen: sale }));
  }
  if (!instant) {
    const r = calcReglas(enc, s1), malo = avisosDelRiesgo(enc, s1);
    const pct = [["continente", r.infraCont, s3.reglaContinente], ["contenido", r.infraContenido, s3.reglaContenido]].filter(([, x]) => x > 0);
    if (pct.length && (s1.tipoArqKey || malo.length)) {
      const firmaRiesgo = pct.map(([b, x, on]) => `${b}:${fmt(x)}:${!!on}`).join("|");
      const dice = pct.map(([b, x, on]) => `${fmt(x)} % en ${b}${on ? ", se aplica la regla proporcional" : ", sin aplicar la regla proporcional"}`).join("; ");
      out.push({ id: "calculo.infraseguro", etiqueta: "Infraseguro", sec: 1, tipo: "calculo", valor: dice, firma: firmaRiesgo, irA: "s1",
        estado: estaConfirmado(cData, "calculo.infraseguro", firmaRiesgo) ? "ok" : "revisar", motivo: malo.length ? "Es tan alto que casi seguro falta un dato. Mira capital, superficie y tipo." : "Baja la indemnización. Comprueba capital, superficie y tipo." });
    }
  }

  const causas = textoSeccion2(s2);
  out.push(linea(cData, "s2.textoAI", "Causas y circunstancias", 2, { obligatorio: true, tipo: "largo", valor: causas, revisar: redactado(cData, "s2.textoAI", causas), falta: "Escribe qué ocurrió, o añade notas de la visita.", rehacer: "causas" }));
  if (esAtmosferico || s2.meteo) {
    out.push(s2.meteo
      ? linea(cData, "s2.meteo.texto", "Verificación meteorológica", 2, { obligatorio: true, tipo: "largo", revisar: redactado(cData, "s2.meteo.texto", s2.meteo.texto), falta: "Falta el párrafo que explica los datos del tiempo." })
      : { id: "s2.meteo", etiqueta: "Datos del tiempo de ese día", sec: 2, tipo: "accion", valor: "", estado: "falta", motivo: "Aún no se han consultado.", irA: "s2" });
  }

  const danos = textoSeccion3(s3);
  out.push(linea(cData, "s3.textoAI", "Descripción de los daños", 3, { obligatorio: true, tipo: "largo", valor: danos, revisar: redactado(cData, "s3.textoAI", danos), falta: "Describe los daños, o añade notas de la visita.", rehacer: "danos" }));
  const modo = s3.modoValoracion || "baremo";
  out.push(linea(cData, "s3.modoValoracion", "Cómo se valora", 3, { obligatorio: true, valor: modo, tipo: "opcion", opciones: MODOS_OPC, propuesto: null }));
  if (modo !== "baremo") out.push(linea(cData, "s3.perceptorTipo", "Quién cobra", 3, { obligatorio: true, tipo: "opcion", opciones: PERCEPTORES_OPC, falta: "Elige quién recibe la indemnización.", propuesto: null }));
  if (modo === "presupuesto") {
    const iva = sumIVA(getPartidas(s3));
    if (iva > 0) out.push({ id: "calculo.iva", etiqueta: "IVA del presupuesto", sec: 3, tipo: "calculo", valor: `${fmt(iva)} € de IVA incluidos`, firma: fmt(iva), quitarIVA: true,
      estado: estaConfirmado(cData, "calculo.iva", fmt(iva)) ? "ok" : "revisar", motivo: "El texto dice «sin IVA», pero la suma lo incluye." });
  }
  const conDepr = (s3.partidas || []).filter(p => p.depr && p.pctDepr > 0 && p.cobertura !== false), perdonados = conDepr.filter(p => conValorNuevo(p, s3) !== p);
  if (s3.valorNuevo && conDepr.length) {
    const cuantos = (n, uno, varios) => n === 1 ? `1 oficio ${uno}` : `${n} oficios ${varios}`, quedan = conDepr.length - perdonados.length;
    const dice = [perdonados.length && `${cuantos(perdonados.length, "se paga", "se pagan")} a nuevo, sin descontar la depreciación`, quedan && `${cuantos(quedan, "se paga", "se pagan")} con la depreciación descontada`].filter(Boolean).join("; ");
    const f = conDepr.map(p => `${p.id}:${p.pctDepr}:${perdonados.includes(p)}`).join("|");
    out.push({ id: "calculo.valorNuevo", etiqueta: "Valor de nuevo", sec: 3, tipo: "calculo", valor: dice, firma: f, irA: "s3",
      estado: estaConfirmado(cData, "calculo.valorNuevo", f) ? "ok" : "revisar", motivo: "La póliza cubre valor de nuevo y has marcado depreciación. Comprueba que se aplica bien." });
  }
  if (modalidad !== "DOCUMENTAL" && !cData.anexos?.fotos?.length) out.push({ id: "fotos", etiqueta: "Fotos", sec: 3, tipo: "fotos", valor: "", estado: "falta", motivo: "No hay ninguna foto." });

  out.push(linea(cData, "s4.descripcionCobertura", "Garantía de la póliza", 4, { obligatorio: true, tipo: "largo", falta: enc.polizaAdjunta ? "No tengo el texto de esta garantía. Vuelve a añadir la póliza en «Documentos» o cópialo tú." : "Copia aquí el texto de la garantía, o añade la póliza.", propuesto: null,
    origen: Object.keys(enc.descripciones || {}).length ? { texto: "Póliza" } : null, revisar: Object.keys(enc.descripciones || {}).length ? "Copiado de la póliza por la IA. Compáralo con el original." : "" }));
  const indemn = calcIndemnizacion(enc, s1, s3);
  out.push({ id: "s4.textoIndemn", camino: "s4.textoIndemn", etiqueta: "Propuesta de indemnización", sec: 4, tipo: "largo", valor: textoIndemnVigente(s4, s3, indemn), estado: s4.textoIndemnEdited ? "editado" : "ok", motivo: "", origen: { texto: "Calculado por la aplicación" }, automatico: !s4.textoIndemnEdited });

  for (const x of enc.extras || []) {
    const falta = !texto(x.valor) || (x.tipo === "dato" && !texto(x.nombre));
    out.push({ id: `extra.${x.id}`, extra: x.id, etiqueta: x.nombre || (x.tipo === "dato" ? "Dato añadido" : "Información adicional"), sec: x.sec, tipo: x.tipo === "dato" ? "texto" : "largo", nombre: x.nombre, esDato: x.tipo === "dato", valor: x.valor, estado: falta ? "falta" : "editado", motivo: falta ? "Complétalo o quítalo." : "" });
  }
  return out;
};

// Partidas con su estado. El precio y el importe los pone calculo.js.
export const lineasPartidas = (cData = {}) => {
  const ia = partidasIA(cData.s3), resueltas = new Map(getPartidas(cData.s3).map(p => [p.id, p]));
  const docs = new Map((cData.s3?.facturas || []).map(d => [d.id, d.name]));
  return (cData.s3?.partidas || []).map(p => {
    const r = resueltas.get(p.id) || p, de = ia.get(p.id), importe = calcPartida(r).vReal;
    const falta = !texto(p.desc) ? "Falta la descripción." : !p.indirecto && p.cobertura !== false && !(importe > 0) ? "Falta el precio." : "";
    const igual = de && mismaPartida(de, p), ok = estaConfirmado(cData, `partida.${p.id}`, firmaPartida(p));
    const estado = falta ? "falta" : igual && !ok ? "revisar" : de && !igual ? "editado" : "ok";
    return { id: `partida.${p.id}`, partida: p, resuelta: r, importe, estado, firma: firmaPartida(p),
      motivo: falta || (estado === "revisar" ? de.tipo === "facturas" ? "Compáralo con el documento." : "Cantidad estimada por la IA." : ""),
      origen: !de ? "Añadido por ti" : de.tipo === "facturas" ? docs.get(p.docId) || "Factura o presupuesto" : "Baremo" };
  });
};

// ── Estado del informe ───────────────────────────────────────────────────────
// Lo que falta y lo que hay que revisar, en ese orden, más el recuento.
//   avisos: [{ id, etiqueta, detalle, falta, irA }], los de la revisión final.
export const estadoInforme = (lineas, partidas, avisos = []) => {
  const lista = [];
  for (const l of lineas) if (l.estado === "falta" || l.estado === "revisar") lista.push({ id: l.id, etiqueta: l.etiqueta, estado: l.estado, sec: l.sec });
  if (!partidas.length) lista.push({ id: "partidas", etiqueta: "Oficios de la valoración", estado: "falta", sec: 3 });
  for (const p of partidas) if (p.estado === "falta") lista.push({ id: p.id, etiqueta: texto(p.partida.desc) || "Oficio sin descripción", estado: "falta", sec: 3 });
  const porRevisar = partidas.filter(p => p.estado === "revisar").length;
  if (porRevisar) lista.push({ id: "partidas", etiqueta: porRevisar === 1 ? "1 oficio" : `${porRevisar} oficios`, estado: "revisar", sec: 3 });
  for (const a of avisos) lista.push({ ...a, estado: a.falta ? "falta" : "revisar" });
  const orden = e => lista.filter(x => x.estado === e).sort((a, b) => (a.sec ?? 9) - (b.sec ?? 9));
  const falta = orden("falta"), revisar = orden("revisar");
  const correctos = lineas.filter(l => l.estado === "ok" || l.estado === "editado").length + partidas.filter(p => p.estado === "ok" || p.estado === "editado").length;
  return { pendientes: [...falta, ...revisar], falta: falta.length, revisar: revisar.length, correctos };
};

// Qué parte de los datos del informe está ya correcta o editada por el perito (0 a 100).
export const porcentajeCorrectos = ({ falta = 0, revisar = 0, correctos = 0 } = {}) => {
  const total = falta + revisar + correctos;
  return total ? Math.round(correctos / total * 100) : 100;
};

// ── Datos y textos añadidos por el perito ────────────────────────────────────
export const extrasDe = (enc, sec) => (enc?.extras || []).filter(x => x.sec === sec && texto(x.valor));
export const anadirExtra = (enc, sec, tipo, id) => ({ "encargo.extras": [...(enc?.extras || []), { id, sec, tipo, nombre: "", valor: "" }] });
export const cambiarExtra = (enc, id, cambio) => ({ "encargo.extras": (enc?.extras || []).map(x => x.id === id ? { ...x, ...cambio } : x) });
export const quitarExtra = (enc, id) => ({ "encargo.extras": (enc?.extras || []).filter(x => x.id !== id) });

export const partidaNueva = id => ({ id, oficio: "", desc: "", uds: 1, p: 0, ivaOn: false, iva: 0, depr: false, pctDepr: 0, perceptor: "Asegurado", garantia: "continente", cobertura: true });

// Qué hay que cambiar cuando se edita una línea. Casi siempre, solo su valor.
export const cambiosDeLinea = (cData, l, valor) => {
  if (l.extra) return cambiarExtra(cData.encargo, l.extra, { valor });
  const c = { [l.camino]: valor }, campo = l.id.replace(/^encargo\./, "");
  // Lo que otras secciones copiaron del dato se cambia con él.
  if (l.id === "encargo.garantia" && [undefined, "", cData.encargo?.garantia].includes(cData.s3?.conceptoGarantia)) c["s3.conceptoGarantia"] = valor;
  if (l.camino === "encargo.franquicia" && cData.s3?.franquiciaVal !== undefined) c["s3.franquiciaVal"] = valor;
  // Si se vacía el texto, tampoco vuelve a salir el dictado del que venía.
  if (l.id === "s2.textoAI" && !texto(valor) && cData.s2?.textoRaw) c["s2.textoRaw"] = "";
  if (l.id === "s4.textoIndemn") c["s4.textoIndemnEdited"] = true;
  if (l.id === "s1.tipoArqKey") { const o = l.opciones.find(([k]) => k === valor); c["s1.tipoArqNivel1"] = o?.[3]; c["s1.tipoArqNivel2"] = o?.[2]; }
  if (l.id.startsWith("encargo.") && cData.encargo?.discrepancias?.[campo] !== undefined) {
    const { [campo]: _, ...resto } = cData.encargo.discrepancias; c["encargo.discrepancias"] = resto;
  }
  return c;
};
