// ─────────────────────────────────────────────────────────────────────────────
// Panel de documentos: lo que el perito reúne antes de empezar el informe
//
// Capa de dominio pura: sin React ni red. Se prueba en tests/panelDocumentos.test.js.
//
// Solo decide qué archivos entran en cada cuadro, qué falta y a qué parte del
// expediente va cada cosa. Leer los PDF y subir los archivos lo hace la app.
// ─────────────────────────────────────────────────────────────────────────────

const MB = 1024 * 1024;

// `max`: 14 MB en lo que lee la IA; 10 MB en lo que solo se adjunta. Las fotos
// se reducen al subirlas, así que no se rechazan aquí por tamaño.
export const CUADROS = [
  { id: "encargo", titulo: "Encargo", ayuda: "El PDF que te ha enviado la compañía", obligatorio: true, tipos: ["pdf"], max: 14 * MB },
  { id: "poliza", titulo: "Póliza", ayuda: "De aquí salen capitales y coberturas", obligatorio: true, tipos: ["pdf"], max: 14 * MB },
  { id: "visita", titulo: "Fecha de visita", ayuda: "Constará en el informe" },
  { id: "fotos", titulo: "Fotos", ayuda: "Las de la visita o las que te hayan enviado", varios: true, tipos: ["imagen"] },
  { id: "notas", titulo: "Notas de la visita", ayuda: "Solo las ves tú, no salen en el informe" },
  { id: "facturas", titulo: "Facturas y presupuestos", ayuda: "En PDF o en foto", varios: true, tipos: ["pdf", "imagen"], max: 10 * MB },
  { id: "otros", titulo: "Otros documentos", ayuda: "Saldrán en los anexos del informe", varios: true, tipos: ["pdf", "imagen"], max: 10 * MB },
];

export const cuadro = id => CUADROS.find(c => c.id === id);
export const PANEL_VACIO = { encargo: [], poliza: [], fotos: [], facturas: [], otros: [], visita: { fecha: "", modo: "" }, notas: "" };

// Algunos ordenadores no dicen el tipo del archivo: entonces manda la extensión.
export const tipoArchivo = f => {
  const tipo = String(f?.type || "").toLowerCase(), nombre = String(f?.name || "");
  if (tipo.includes("pdf") || (!tipo && /\.pdf$/i.test(nombre))) return "pdf";
  if (tipo.startsWith("image/") || (!tipo && /\.(png|jpe?g|gif|webp|bmp|heic|heif)$/i.test(nombre))) return "imagen";
  return "otro";
};

const mismoArchivo = (a, b) => a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;

// Presupuesto o factura según el nombre; el perito lo cambia si no acierta.
export const claseDocumento = nombre => /presup|pressup|oferta|budget/i.test(String(nombre || "")) ? "presupuestos" : "facturas";

// Añade archivos a un cuadro. Devuelve el panel nuevo y un aviso con lo que no
// ha entrado y por qué; lo que ya estaba no se repite.
export const anadirArchivos = (panel, id, archivos) => {
  const c = cuadro(id), entran = [], avisos = [];
  for (const archivo of Array.from(archivos || [])) {
    const { name, size } = archivo;
    if (!c.tipos.includes(tipoArchivo(archivo))) avisos.push(`${name}: aquí solo se puede añadir ${c.tipos.length > 1 ? "un PDF o una imagen" : c.tipos[0] === "pdf" ? "un PDF" : "una imagen"}.`);
    else if (c.max && size > c.max) avisos.push(`${name}: supera el límite de ${c.max / MB} MB.`);
    else if ([...(c.varios ? panel[id] : []), ...entran].some(d => mismoArchivo(d.archivo, archivo))) avisos.push(`${name}: ya estaba añadido.`);
    else entran.push({ archivo, ...(id === "facturas" ? { clase: claseDocumento(name) } : {}) });
  }
  if (!c.varios && entran.length > 1) avisos.push("Aquí va un solo archivo: se ha usado el primero.");
  const lista = c.varios ? [...panel[id], ...entran] : entran.length ? [entran[0]] : panel[id];
  return { panel: { ...panel, [id]: lista }, aviso: avisos.join(" ") };
};

export const quitarArchivo = (panel, id, i) => ({ ...panel, [id]: panel[id].filter((_, k) => k !== i) });

export const tieneAlgo = (panel, id) =>
  id === "visita" ? !!panel.visita.fecha : id === "notas" ? !!panel.notas.trim() : panel[id].length > 0;
// Cuántos de los cuadros obligatorios (encargo y póliza) ya tienen algo: para la barra de avance.
export const progresoObligatorios = panel => {
  const ob = CUADROS.filter(c => c.obligatorio), hechos = ob.filter(c => tieneAlgo(panel, c.id)).length;
  return { hechos, total: ob.length, porcentaje: ob.length ? Math.round(hechos / ob.length * 100) : 100 };
};
export const panelConAlgo = panel => CUADROS.some(c => tieneAlgo(panel, c.id));
export const faltaPara = (panel, obligatorio) => CUADROS.filter(c => !!c.obligatorio === obligatorio && !tieneAlgo(panel, c.id));

// ── Fecha de visita ──────────────────────────────────────────────────────────
// Se guarda como el resto de fechas del encargo: dd/mm/aaaa. El calendario del
// navegador trabaja con aaaa-mm-dd.
export const fechaDeCalendario = iso => {
  const m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : "";
};
export const fechaParaCalendario = fecha => {
  const m = String(fecha || "").match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  return m ? `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}` : "";
};
const aDia = fecha => {
  const iso = fechaParaCalendario(fecha);
  if (!iso) return null;
  const d = new Date(`${iso}T00:00:00Z`);
  // Una fecha imposible (31/02) se descarta en vez de pasar al mes siguiente.
  return !isNaN(d) && d.toISOString().slice(0, 10) === iso && iso >= "2000" ? iso : null;
};

// Lo que consta en el informe, o null si no debe constar nada. Un expediente
// documental no tiene visita: aunque quede una fecha escrita, no se imprime (C-1).
export const visitaEnInforme = (enc = {}, modalidad = "") =>
  modalidad === "DOCUMENTAL" || !aDia(enc.fechaVisita) ? null
    : { etiqueta: modalidad === "VIDEO" ? "Fecha Vídeo-peritación" : "Fecha Visita", fecha: enc.fechaVisita };

// Aviso para la revisión, o "" si está bien. `hoy`: aaaa-mm-dd.
export const avisoVisita = (enc = {}, modalidad = "", hoy = new Date().toLocaleDateString("sv-SE")) => {
  const f = String(enc.fechaVisita || "").trim(), dia = aDia(f);
  if (modalidad === "DOCUMENTAL") return f ? `Hay una fecha de visita (${f}), pero la modalidad es documental: no saldrá en el informe.` : "";
  if (!f) return modalidad ? "Falta la fecha de la visita." : "";
  if (!dia) return `La fecha de visita «${f}» no es válida y no saldrá en el informe.`;
  if (dia > hoy) return `La fecha de visita (${f}) todavía no ha llegado.`;
  const siniestro = aDia(enc.fechaSiniestro);
  return siniestro && dia < siniestro ? `La fecha de visita (${f}) es anterior al siniestro (${enc.fechaSiniestro}).` : "";
};

// Lo que el panel añade a los datos del encargo. La modalidad solo cambia si el
// perito ha dicho cómo fue la visita; un Instant Payment sigue siendo documental.
export const datosDelPanel = (panel, encargo = {}) => ({
  ...(panel.visita.fecha ? { fechaVisita: panel.visita.fecha } : {}),
  ...(panel.visita.fecha && panel.visita.modo && encargo.tipoEncargo !== "INSTANT_PAYMENT" ? { modalidadVisita: panel.visita.modo } : {}),
  ...(panel.notas.trim() ? { notasVisita: panel.notas.trim() } : {}),
});

// ── Archivos que van a los anexos ────────────────────────────────────────────
// `destino` es la pestaña de Anexos; `orden`, el puesto en que se añadió.
export const archivosParaAnexos = panel => [
  ...panel.facturas.map(d => ({ ...d, destino: d.clase })),
  ...panel.otros.map(d => ({ ...d, destino: "otros" })),
  ...panel.fotos.map(d => ({ ...d, destino: "fotos" })),
].map(({ archivo, destino }, orden) => ({ archivo, destino, orden }));

// Se suben varios a la vez y acaban en cualquier orden: cada uno se coloca en
// su puesto, para que «Foto 1» sea la primera que añadió el perito.
export const insertarEnOrden = (lista = [], item) => {
  const i = item.orden == null ? -1 : lista.findIndex(x => x.orden > item.orden);
  return i < 0 ? [...lista, item] : [...lista.slice(0, i), item, ...lista.slice(i)];
};

// Como mucho `max` tareas a la vez; el resto espera su turno.
export const crearTurnos = max => {
  let activas = 0;
  const espera = [];
  return async tarea => {
    if (activas >= max) await new Promise(r => espera.push(r)); else activas++;
    try { return await tarea(); }
    finally { const sig = espera.shift(); if (sig) sig(); else activas--; }
  };
};

// Los PDF de facturas o presupuestos que están en Anexos y sirven para sacar de
// ellos la tabla de la Sección 3, y el expediente con ellos ya en su sitio.
// Se mueven, no se copian: si no, saldrían dos veces en el informe.
export const paraValorar = (cData, modo) =>
  (cData?.anexos?.[modo === "presupuesto" ? "presupuestos" : "facturas"] || []).filter(d => tipoArchivo(d) === "pdf");
export const pasarAValoracion = (cData, modo) => {
  const clave = modo === "presupuesto" ? "presupuestos" : "facturas", van = paraValorar(cData, modo);
  return { ...cData,
    anexos: { ...cData.anexos, [clave]: (cData.anexos?.[clave] || []).filter(d => !van.includes(d)) },
    s3: { ...cData.s3, facturas: [...(cData.s3?.facturas || []), ...van] } };
};
