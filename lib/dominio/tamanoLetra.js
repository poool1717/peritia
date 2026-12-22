// Tamaño de letra elegido por el perito. Se recuerda en este navegador.
// Se amplía toda la pantalla, no solo el texto, para que nada se descuadre.
// Los tests están en tests/pasosInforme.test.js.
export const TAMANOS_LETRA = [
  { id: "normal", nombre: "Letra normal", zoom: 1 },
  { id: "grande", nombre: "Letra grande", zoom: 1.12 },
  { id: "muy-grande", nombre: "Letra muy grande", zoom: 1.25 },
];
const CLAVE = "peritia_letra";
// `almacen` puede no existir o estar vetado por el navegador: se queda en normal.
export const leerTamano = almacen => {
  try { return TAMANOS_LETRA.find(t => t.id === almacen.getItem(CLAVE)) || TAMANOS_LETRA[0]; }
  catch { return TAMANOS_LETRA[0]; }
};
export const guardarTamano = (almacen, id) => { try { almacen.setItem(CLAVE, id); } catch { /* solo vale para esta visita */ } };
