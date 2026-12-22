// ─────────────────────────────────────────────────────────────────────────────
// Pantalla de Inicio: en qué estado está cada expediente y qué toca hacer
//
// Capa de dominio pura: sin React ni red. Se prueba en tests/panelInicio.test.js.
// No calcula importes ni decide si un informe se puede exportar (eso es
// revisionInforme.js): solo ordena la lista y dice a qué pantalla ir.
// ─────────────────────────────────────────────────────────────────────────────

const SECCIONES_INFORME = ["s1", "s2", "s3", "s4"];

// Una sección cuenta como hecha con la misma regla que ya usaba el listado.
export const seccionesHechas = caso =>
  SECCIONES_INFORME.map(id => !!caso?.[id] && Object.keys(caso[id]).length > 2);

export const estadoExpediente = caso => {
  if (!caso?._sbId) return "Sin guardar"; // C-3: todavía no existe en la base de datos
  if (caso.estado === "exportado") return "Finalizado";
  return seccionesHechas(caso).every(Boolean) ? "Pendiente revisión" : "En curso";
};

// Pantalla del editor en la que hay que entrar y texto del botón.
export const siguientePaso = caso => {
  const estado = estadoExpediente(caso);
  const generado = !!caso.encargo?.generado; // se hizo con «Generar informe»: se abre entero
  if (estado === "Finalizado") return { seccion: generado ? "revisar" : "encargo", accion: "Abrir" };
  if (generado) return { seccion: "revisar", accion: "Revisar" };
  const hechas = seccionesHechas(caso);
  if (hechas.every(Boolean)) return { seccion: "informe", accion: "Revisar" };
  // Sin nada empezado, se entra por los datos del encargo, que hay que confirmar.
  if (!hechas.some(Boolean)) return { seccion: "encargo", accion: "Empezar" };
  return { seccion: SECCIONES_INFORME[hechas.indexOf(false)], accion: "Continuar" };
};

const sinTildes = t => String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

// Búsqueda única: todas las palabras tienen que aparecer en algún dato visible.
export const coincideBusqueda = (caso, texto) => {
  const e = caso?.encargo || {};
  const donde = sinTildes([e.asegurado, e.compania, e.numReferencia, e.ramo, e.lugarIntervencion, e.provincia].join(" "));
  return sinTildes(texto).split(/\s+/).filter(Boolean).every(p => donde.includes(p));
};

const fechaMs = caso => {
  const t = Date.parse(caso?.updatedAt || "");
  // Un expediente recién creado aún no tiene fecha del servidor: es el más reciente.
  return Number.isFinite(t) ? t : (caso?._sbId ? 0 : Infinity);
};
export const masRecientePrimero = casos =>
  [...casos].sort((a, b) => { const x = fechaMs(a), y = fechaMs(b); return x === y ? 0 : y > x ? 1 : -1; });

// «Continúa donde lo dejaste»: el último expediente tocado que no esté terminado.
export const expedienteParaContinuar = casos =>
  masRecientePrimero(casos).find(c => estadoExpediente(c) !== "Finalizado") || null;

// Tiempo medio de trabajo de los informes terminados que tienen medición.
// No dice cuánto se ha «ahorrado»: para eso falta saber cuánto se tardaba antes.
export const tiempoMedioTerminados = casos => {
  const s = casos
    .filter(c => estadoExpediente(c) === "Finalizado")
    .map(c => c.encargo?.medicion?.segundosActivos || 0)
    .filter(x => x > 0);
  return s.length ? { informes: s.length, segundos: Math.round(s.reduce((a, b) => a + b, 0) / s.length) } : null;
};

export const saludo = (nombre, hora) => {
  const s = hora >= 6 && hora < 13 ? "Buenos días" : hora >= 13 && hora < 21 ? "Buenas tardes" : "Buenas noches";
  const pila = String(nombre || "").trim().split(/\s+/)[0];
  return pila ? `${s}, ${pila}` : s;
};
