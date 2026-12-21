// ─────────────────────────────────────────────────────────────────────────────
// Medición del tiempo por informe (piloto con peritos)
//
// Capa de dominio pura: sin React ni red. Se prueba en tests/medicion.test.js.
//
// Para demostrar cuánto tiempo ahorra PERIT.IA hay que saber cuánto tarda un
// informe de verdad. Se guarda dentro de `encargo.medicion` (columna JSON que
// ya existe: no hace falta migración):
//
//   { version,
//     inicio,                // ISO: cuando el perito pulsa «Extraer» con el PDF del encargo
//     segundosActivos,       // tiempo con el editor abierto, la pestaña a la vista y
//                            // el perito moviendo ratón o teclado (no cuenta las pausas)
//     exportaciones: [{ fecha, formato: "pdf" | "word" }] }  // las últimas MAX_EXPORTACIONES
//
// Dos cifras para el piloto:
//   - transcurrido: del inicio a la primera exportación (tiempo de calendario;
//     incluye pausas y días de espera);
//   - activo: lo que el perito estuvo trabajando de verdad.
// Además, las correcciones sobre lo que propuso la IA salen de la trazabilidad
// ya existente (I-10), con resumenTrazabilidad.
// ─────────────────────────────────────────────────────────────────────────────

import { resumenTrazabilidad } from "./trazabilidadIA.js";

export const VERSION_MEDICION = 1;
export const MAX_EXPORTACIONES = 20;
// Sin tocar ratón ni teclado durante este tiempo, el reloj activo se detiene.
export const INACTIVIDAD_MS = 2 * 60 * 1000;

export const iniciarMedicion = inicio => ({ version: VERSION_MEDICION, inicio, segundosActivos: 0, exportaciones: [] });

// Suma segundos de trabajo activo. Si el expediente no tenía medición (se creó
// antes de esta función), se empieza una sin `inicio`: solo contará el activo.
export const sumarActivo = (medicion, segundos) => {
  const s = Math.max(0, Math.round(Number(segundos) || 0));
  const m = medicion || { version: VERSION_MEDICION, inicio: null, segundosActivos: 0, exportaciones: [] };
  return s ? { ...m, segundosActivos: (m.segundosActivos || 0) + s } : m;
};

export const registrarExportacion = (medicion, { fecha, formato }) => {
  const m = medicion || { version: VERSION_MEDICION, inicio: null, segundosActivos: 0, exportaciones: [] };
  return { ...m, exportaciones: [...(m.exportaciones || []), { fecha, formato }].slice(-MAX_EXPORTACIONES) };
};

// Aplica un cambio a la medición de un expediente sin tocar nada más.
export const conMedicion = (caso, cambiar) => ({ ...caso, encargo: { ...(caso?.encargo || {}), medicion: cambiar(caso?.encargo?.medicion) } });

// Cuenta el tiempo activo. `ahora()` devuelve ms; `visible()` dice si la
// pestaña está a la vista. Se llama con `tic()` cada pocos segundos y con
// `actividad()` en cada movimiento de ratón o tecla. `retirar()` devuelve los
// segundos acumulados desde la última vez y los pone a cero.
export const crearCronometro = ({ ahora = Date.now, visible = () => true, inactividadMs = INACTIVIDAD_MS } = {}) => {
  let ultimoTic = ahora(), ultimaActividad = ahora(), acumuladoMs = 0;
  return {
    actividad() { ultimaActividad = ahora(); },
    tic() {
      const t = ahora();
      // Solo cuenta el tramo hasta que se cumplió la inactividad.
      const hasta = Math.min(t, ultimaActividad + inactividadMs);
      if (visible() && hasta > ultimoTic) acumuladoMs += hasta - ultimoTic;
      ultimoTic = t;
    },
    retirar() {
      this.tic();
      const s = Math.floor(acumuladoMs / 1000);
      acumuladoMs -= s * 1000;
      return s;
    },
  };
};

const segundosEntre = (a, b) => {
  const ta = Date.parse(a), tb = Date.parse(b);
  return Number.isFinite(ta) && Number.isFinite(tb) && tb >= ta ? Math.round((tb - ta) / 1000) : null;
};

// Resumen de un expediente para el análisis del piloto.
export const resumenMedicion = (caso, camposEncargo) => {
  const m = caso?.encargo?.medicion || null;
  const primera = m?.exportaciones?.[0] || null;
  const traza = resumenTrazabilidad(caso, camposEncargo);
  return {
    medido: !!m,
    transcurridoSegundos: m && primera ? segundosEntre(m.inicio, primera.fecha) : null,
    activoSegundos: m ? (m.segundosActivos || 0) : null,
    exportaciones: m?.exportaciones?.length || 0,
    correcciones: {
      camposEncargo: traza.encargo ? traza.encargo.length : null,
      partidasModificadas: traza.partidas ? traza.partidas.modificadas.length : null,
      partidasEliminadas: traza.partidas ? traza.partidas.eliminadas.length : null,
      partidasAnadidas: traza.partidas ? traza.partidas.anadidas.length : null,
      partidasIA: traza.partidas ? traza.partidas.totalIA : null,
    },
  };
};

// «2 h 05 min», «12 min», «45 s».
export const formatoDuracion = segundos => {
  if (!Number.isFinite(segundos) || segundos < 0) return "—";
  if (segundos < 60) return `${Math.round(segundos)} s`;
  const min = Math.round(segundos / 60);
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60), r = min % 60;
  return h >= 24 ? `${Math.floor(h / 24)} d ${h % 24} h` : `${h} h ${String(r).padStart(2, "0")} min`;
};
