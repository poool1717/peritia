// ─────────────────────────────────────────────────────────────────────────────
// Cola de guardado: ningún cambio se queda sin guardar por pasar a otra cosa
//
// Capa de dominio pura: sin React ni red (`guardar` se inyecta). Se prueba en
// tests/colaGuardado.test.js.
//
// Antes había un solo temporizador para toda la app: al editar un segundo
// expediente antes de 5 segundos, se cancelaba el guardado del primero. Aquí
// cada expediente tiene su propia espera, y los guardados de un mismo
// expediente van de uno en uno para que uno lento no pise a otro más nuevo.
//
//   guardar(caso) → Promise<boolean>
// ─────────────────────────────────────────────────────────────────────────────
export const crearColaGuardado = ({ guardar, espera = 5000 }) => {
  const casos = new Map();   // id → última versión sin guardar
  const relojes = new Map(); // id → temporizador
  const enCurso = new Map(); // id → guardado en marcha
  const fallidos = new Set();

  const parar = id => { clearTimeout(relojes.get(id)); relojes.delete(id); };

  // Guarda ya la última versión. Devuelve true si no queda nada sin guardar de ese expediente.
  const ya = async id => {
    parar(id);
    if (enCurso.has(id)) await enCurso.get(id);
    // Otra llamada que esperaba lo mismo puede haber empezado antes: se espera a esa.
    if (enCurso.has(id)) return ya(id);
    if (!casos.has(id)) return true;
    const caso = casos.get(id);
    const tarea = Promise.resolve().then(() => guardar(caso)).then(ok => !!ok, () => false).then(ok => {
      enCurso.delete(id);
      if (ok) { fallidos.delete(id); if (casos.get(id) === caso) casos.delete(id); }
      else if (casos.has(id)) fallidos.add(id);
      return ok;
    });
    enCurso.set(id, tarea);
    return tarea;
  };

  const anotar = caso => { casos.set(caso.id, caso); };
  const programar = caso => {
    anotar(caso); parar(caso.id);
    relojes.set(caso.id, setTimeout(() => ya(caso.id), espera));
  };
  const olvidar = id => { parar(id); casos.delete(id); fallidos.delete(id); };

  return {
    anotar, programar, ya, olvidar,
    // Guarda todo lo pendiente. false si algo no se ha podido guardar.
    todo: async () => { await Promise.all([...casos.keys()].map(ya)); return casos.size === 0; },
    pendientes: () => casos.size,
    haFallado: id => fallidos.has(id),
    vaciar: () => { [...casos.keys()].forEach(olvidar); },
  };
};
