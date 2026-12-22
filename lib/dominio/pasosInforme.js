// ─────────────────────────────────────────────────────────────────────────────
// Los pasos del informe: nombre, estado, ayuda y comprobación final
//
// Capa de dominio pura: sin React ni red. Se prueba en tests/pasosInforme.test.js.
//
// Aquí no se decide qué falta en cada sección: eso lo dicen los estados de cada
// bloque (true | false | "error") y la revisión (revisionInforme.js). Esto solo
// lo traduce a palabras y lo agrupa por paso.
// ─────────────────────────────────────────────────────────────────────────────

export const PASOS = [
  { id: "encargo", corto: "Datos", ayuda: [
    "Comprueba que los datos coinciden con el encargo y la póliza.",
    "Bajo cada dato leído por la IA verás de qué página sale.",
    "Los campos con asterisco son obligatorios."] },
  { id: "s1", corto: "Riesgo", ayuda: [
    "Confirma cómo es el inmueble: superficie, tipo y estado.",
    "Revisa los capitales. Si hay infraseguro, la app te avisa.",
    "Puedes traer los datos del Catastro con su botón."] },
  { id: "s2", corto: "Causas", ayuda: [
    "Cuenta con tus palabras qué ha pasado. Puedes escribir o dictar.",
    "La IA redacta el texto: léelo y corrige lo que haga falta."] },
  { id: "s3", corto: "Daños", ayuda: [
    "Describe los daños y elige cómo se valoran.",
    "Mira cada partida y comprueba que el importe es correcto.",
    "La depreciación la decides tú en cada partida."] },
  { id: "s4", corto: "Indemnización", ayuda: [
    "Lee el texto de cobertura y compáralo con la póliza.",
    "Comprueba la propuesta de indemnización."] },
  { id: "anexos", corto: "Fotos", ayuda: [
    "Añade las fotos de la visita y ponles un pie.",
    "Adjunta aquí facturas, presupuestos y otros documentos."] },
  { id: "informe", corto: "Informe", ayuda: [
    "Lee el informe entero, como lo verá la compañía.",
    "Si algo no está bien, vuelve al paso y corrígelo.",
    "Cuando esté todo, pulsa «Revisar y descargar»."] },
];

export const ESTADOS_PASO = { listo: "Listo", medias: "A medias", pendiente: "Pendiente", revisar: "Revisar", opcional: "Opcional" };

// Estado de un paso a partir de los estados de sus bloques.
export const estadoPaso = (bloques, hayError = false) => {
  if (hayError || bloques.includes("error")) return "revisar";
  if (bloques.length > 0 && bloques.every(b => b === true)) return "listo";
  return bloques.some(b => b === true) ? "medias" : "pendiente";
};

// Comprobación final antes de descargar: una fila por paso, con lo que le falta.
//   pendientes y avisos: [{ secId, label, detalle, esError, bloquea, informativo }]
//   textos: { [secId]: texto de la fila }
// Lo que no pertenece a ningún paso va a la fila "informe", para que nunca
// desaparezca de la vista; esa fila solo sale si tiene algo.
export const filasRevision = ({ pendientes = [], avisos = [], textos = {} }) => {
  const ids = PASOS.map(p => p.id);
  const de = (lista, id) => lista.filter(x => (ids.includes(x.secId) ? x.secId : "informe") === id);
  return PASOS.map(({ id, corto }) => {
    const faltan = de(pendientes, id), avisa = de(avisos, id);
    const estado = faltan.some(x => x.esError) ? "revisar" : faltan.length ? "falta"
      : avisa.some(x => !x.informativo) ? "aviso" : "listo";
    return { id, texto: textos[id] || corto, estado, pendientes: faltan, avisos: avisa };
  }).filter(f => f.id !== "informe" || f.pendientes.length || f.avisos.length);
};
