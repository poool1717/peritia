// ─────────────────────────────────────────────────────────────────────────────
// Fotos hechas con el móvil durante la visita
//
// Capa de dominio pura: sin React ni red. Se prueba en tests/fotosVisita.test.js.
//
// En una visita la cobertura falla. Una foto hecha desde la app puede no estar
// en el carrete del teléfono, así que no se puede perder si la subida falla:
// se queda en la cola, a la vista, hasta que esté dentro del informe. La cola
// vive en memoria: si se cierra la página, se pierde (la app avisa antes).
// ─────────────────────────────────────────────────────────────────────────────

export const PIES_FOTO = ["Vista general", "Origen del daño", "Detalle del daño", "Reparación"];

// Lado mayor de la foto que se sube: de sobra para imprimir a página completa.
export const LADO_MAX_FOTO = 2400;
export const medidasFoto = (ancho, alto, max = LADO_MAX_FOTO) => {
  const f = Math.min(1, max / Math.max(ancho, alto));
  return { ancho: Math.round(ancho * f), alto: Math.round(alto * f) };
};

const dos = n => String(n).padStart(2, "0");
export const nombreFoto = fecha =>
  `foto-${fecha.getFullYear()}${dos(fecha.getMonth() + 1)}${dos(fecha.getDate())}-${dos(fecha.getHours())}${dos(fecha.getMinutes())}${dos(fecha.getSeconds())}.jpg`;

// Cola por expediente. Cada foto: { id, archivo, estado: "subiendo" | "error", error, item, destino }.
//   subir(foto)     → promesa con el anexo ya guardado en Storage
//   adjuntar(anexo, foto) → true si ha entrado en el expediente; false si el editor
//                     ya no estaba abierto (se reintenta sin volver a subirla)
export const crearColaFotos = () => {
  const colas = new Map(), oyentes = new Set();
  const lista = caso => colas.get(caso) || [];
  const poner = (caso, fotos) => {
    if (fotos.length) colas.set(caso, fotos); else colas.delete(caso);
    oyentes.forEach(f => f());
  };
  const cambiar = (caso, id, cambios) => poner(caso, lista(caso).map(f => f.id === id ? { ...f, ...cambios } : f));
  const quitar = (caso, id) => poner(caso, lista(caso).filter(f => f.id !== id));

  const procesar = async (caso, id, { subir, adjuntar }) => {
    const foto = lista(caso).find(f => f.id === id);
    if (!foto) return false;
    cambiar(caso, id, { estado: "subiendo", error: "" });
    let item = foto.item;
    try {
      if (!item) item = await subir(foto);
    } catch (e) {
      cambiar(caso, id, { estado: "error", error: e?.message || "No se ha podido subir." });
      return false;
    }
    if (!lista(caso).some(f => f.id === id)) return false; // descartada mientras subía
    if (!adjuntar(item, foto)) {
      cambiar(caso, id, { estado: "error", error: "Falta añadirla al informe.", item });
      return false;
    }
    quitar(caso, id);
    return true;
  };

  return {
    lista, quitar,
    // `destino` y `orden`: pestaña de Anexos y puesto, si no es una foto de la cámara.
    anadir(caso, archivo, ops, { destino, orden } = {}) {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      poner(caso, [...lista(caso), { id, archivo, estado: "subiendo", error: "", item: null, destino, orden }]);
      return procesar(caso, id, ops);
    },
    // Archivo ya subido (galería, PDF) que no ha llegado a entrar en el informe.
    // `destino` es la pestaña de Anexos en la que iba.
    aparcar(caso, item, destino) {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      poner(caso, [...lista(caso), { id, archivo: null, estado: "error", error: "Falta añadirla al informe.", item, destino }]);
    },
    reintentar: (caso, id, ops) => lista(caso).find(f => f.id === id)?.estado === "error" ? procesar(caso, id, ops) : Promise.resolve(false),
    total: () => [...colas.values()].reduce((n, l) => n + l.length, 0),
    vaciar() { colas.clear(); oyentes.forEach(f => f()); },
    escuchar(f) { oyentes.add(f); return () => oyentes.delete(f); },
  };
};
