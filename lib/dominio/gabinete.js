// ─────────────────────────────────────────────────────────────────────────────
// Gabinete que sale en el informe: cabecera, pie y visto bueno
//
// Capa de dominio pura: sin React ni red. Se prueba en tests/gabinete.test.js.
//
// Antes el informe llevaba fijo un gabinete, fuera quien fuera el perito. Ahora
// sale de su perfil (columnas `gabinete` y `gabinete_direccion`).
//   - Perfil sin rellenar: el informe no nombra a ningún gabinete.
//   - Base de datos sin esas columnas (null): el informe sale como siempre.
// ─────────────────────────────────────────────────────────────────────────────

const DE_SIEMPRE = {
  nombre: "GABINETE DE VALORACIONES PERICIALES",
  direccion: "Avda. Josep Tarradellas, 38 · 08029 Barcelona · Tel: 93.118.51.38",
  vistoBueno: "VºBº técnico GVP",
};

const limpio = (v, max) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);
export const MAX_NOMBRE = 90;
export const MAX_DIRECCION = 140;

export const gabineteDesdeFila = filas =>
  Array.isArray(filas) ? { nombre: limpio(filas[0]?.gabinete, MAX_NOMBRE), direccion: limpio(filas[0]?.gabinete_direccion, MAX_DIRECCION) } : null;

// Textos del informe, sin escapar.
export const textosGabinete = g => {
  if (!g) return DE_SIEMPRE;
  const nombre = limpio(g.nombre, MAX_NOMBRE);
  return { nombre, direccion: limpio(g.direccion, MAX_DIRECCION), vistoBueno: nombre ? `VºBº técnico ${nombre}` : "VºBº técnico" };
};

// Texto para una cadena CSS (cabecera y pie del PDF). En CSS no valen las
// entidades HTML: "<" y ">" van como \3C y \3E, y no pueden cerrar <style>.
export const paraCSS = v => String(v ?? "").replace(/[\\"\n\r]/g, " ").replace(/</g, "\\3C ").replace(/>/g, "\\3E ");

// Columnas que hay que guardar.
export const cambiosGabinete = (antes, ahora) => {
  const patch = {};
  if (!antes || !ahora) return patch;
  const n = limpio(ahora.nombre, MAX_NOMBRE), d = limpio(ahora.direccion, MAX_DIRECCION);
  if (n !== antes.nombre) patch.gabinete = n || null;
  if (d !== antes.direccion) patch.gabinete_direccion = d || null;
  return patch;
};
