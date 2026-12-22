// ─────────────────────────────────────────────────────────────────────────────
// Cambiar el orden de una lista (oficios y fotos)
//
// Capa de dominio pura: sin React ni red. Se prueba en tests/orden.test.js.
// ─────────────────────────────────────────────────────────────────────────────

// Lleva el elemento `id` al sitio que ocupa `destino`; los demás se corren.
export const moverA = (lista = [], id, destino) => {
  const de = lista.findIndex(x => x.id === id), a = lista.findIndex(x => x.id === destino);
  if (de < 0 || a < 0 || de === a) return lista;
  const nueva = [...lista], [x] = nueva.splice(de, 1);
  nueva.splice(a, 0, x);
  return nueva;
};

// Fotos: `orden` es el puesto en que se eligieron y coloca las que aún se están
// subiendo. Si el perito las ordena a mano deja de valer: las nuevas, al final.
export const moverFoto = (fotos, id, destino) => {
  const nueva = moverA(fotos, id, destino);
  return nueva === fotos ? fotos : nueva.map(({ orden: _, ...f }) => f);
};
