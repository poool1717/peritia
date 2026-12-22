// ─────────────────────────────────────────────────────────────────────────────
// Texto pegado desde un PDF: une las líneas cortadas por el ancho de la página
//
// Capa de dominio pura: sin React ni red. Se prueba en tests/pegado.test.js.
//
// Al copiar de un PDF, cada renglón llega como una línea aparte. Se unen los que
// son una misma frase y se respetan los párrafos, las listas y las líneas cortas
// sueltas (una dirección, unos datos en columna).
// ─────────────────────────────────────────────────────────────────────────────
const ANCHO_MINIMO = 30; // por debajo no es texto corrido: es una lista o una dirección
const esLista = l => /^([•·▪◦‣*–—-]\s|\d{1,2}[.)]\s|\d{1,2}(\.\d{1,2})+\.?\s|[a-zñ]\)\s)/i.test(l);
const esDato = l => /^[A-ZÁÉÍÓÚÑ][^.:;,]{0,30}:\s/.test(l); // «Teléfono: …»
const terminaFrase = l => /[.:;!?…]["»”')]*$/.test(l);
const empiezaEnMinuscula = l => /^["«“'(]*[a-záéíóúüñ]/.test(l);

export const unirLineas = texto => {
  const original = String(texto ?? "");
  const limpio = original.replace(/\r\n?/g, "\n").replace(/[\u00a0\u2007\u202f]/g, " ").replace(/\u00ad\n?/g, "");
  if (!limpio.trim().includes("\n")) return original;
  const lineas = limpio.split("\n").map(l => l.replace(/[ \t]+/g, " ").trim());
  const ancho = Math.max(...lineas.map(l => l.length));
  if (ancho < ANCHO_MINIMO) return original;

  let salida = "", anterior = "", hueco = false;
  for (const l of lineas) {
    if (!l) { hueco = !!anterior; continue; }
    if (!anterior) salida += l;
    else if (/[a-záéíóúüñ]-$/.test(anterior) && empiezaEnMinuscula(l) && !hueco) salida = salida.slice(0, -1) + l; // «repara-» + «ción»
    else if (hueco) salida += (!terminaFrase(anterior) && empiezaEnMinuscula(l) ? " " : "\n\n") + l; // salto de página en mitad de una frase
    else {
      // Un renglón que no llega al borde y termina frase, o al que sigue una
      // mayúscula o un número, es un final de párrafo o un dato suelto.
      const corto = anterior.length < ancho * 0.7;
      const aparte = esLista(l) || esDato(l) || (corto && (terminaFrase(anterior) || !empiezaEnMinuscula(l)));
      salida += (aparte ? "\n" : " ") + l;
    }
    anterior = l; hueco = false;
  }
  return salida;
};
