// ─────────────────────────────────────────────────────────────────────────────
// Lectura de la póliza: qué se le pide a la IA y qué se guarda
//
// Capa de dominio pura: sin React ni red. Se prueba en tests/lecturaPoliza.test.js.
//
// Son dos peticiones a la vez: los datos (JSON) y el texto literal de la
// garantía afectada (texto con marcas). Juntas pedían copiar siete garantías,
// tardaban más de los 60 s del servidor y no llegaba ningún dato. El texto va
// con marcas y no en JSON: unas comillas dentro de la póliza rompían la
// respuesta, y así, si se corta al final, se aprovecha lo leído.
// ─────────────────────────────────────────────────────────────────────────────
import { combinarEncargo, ESTADOS_INMUEBLE } from "./datosEncargo.js";
import { TIPOS_CONSTRUCCION } from "./tiposConstruccion.js";
import { esErrorIA } from "./textosInforme.js";

// Lo que la póliza dice del inmueble, ya en el encargo. Se guarda en la
// trazabilidad para poder enseñar de qué página sale.
export const CAMPOS_RIESGO_POLIZA = ["tipoVivienda", "construccionPoliza", "superficiePoliza", "anoPoliza", "estadoPoliza", "calidadPóliza", "valorNuevo"];

// La garantía afectada, tal como la deducirá la app al combinar los documentos.
export const garantiaPrevista = (enc = {}) => enc.garantia && enc.trazaIA ? enc.garantia : combinarEncargo({ enc }).garantia || enc.causa || "";

export const instruccionesDatosPoliza = ({ garantia = "", ramo = "" } = {}) => `Lee la poliza ENTERA (condiciones particulares, especiales y generales, y sus anexos) y extrae los datos que necesita el perito.

COBERTURA AFECTADA: ${garantia.toUpperCase()}
RAMO SEGUN EL ENCARGO: ${ramo}

CAPITALES:
- La poliza puede tener MULTIPLES valores para el continente (Edificio, Edificio primer riesgo, Obras de reforma...)
- En polizas de hogar o de comunidades usa el capital de Continente, Vivienda o Edificio de las condiciones particulares.
- En las demas, para DAGUA, RGEXT, INCEN: usa EDIFICIO PRIMER RIESGO si existe con valor>0. Si no, usa OBRAS DE REFORMA. Si no, EDIFICIO.
- Para RCEXP, RCLOC: usa el capital de RC, no el de continente.
- NUNCA sumes los valores, elige UNO solo el mas relevante.
- Para contenido: usa el capital principal (Contenido, o Mobiliario y maquinaria), NO sublimites.

DATOS DEL RIESGO: suelen estar en "Descripcion del riesgo", "Datos de la vivienda" o "Caracteristicas del riesgo asegurado". No inventes ni estimes: si no consta, deja el campo vacio.

VALOR DE NUEVO: busca en garantias contratadas, ampliaciones de cobertura, clausulas especiales y en el apartado de valoracion o tasacion de los bienes. Se llama "valor de nuevo", "valor a nuevo", "reposicion a nuevo", "valor de reposicion" o "garantia de reconstruccion". Mira continente y contenido POR SEPARADO. Si es una ampliacion opcional, solo esta contratada si figura como incluida en esta poliza; que las condiciones generales la describan no basta. Fijate en el limite de depreciacion a partir del cual ya no se aplica y en sus exclusiones.

Devuelve SOLO este JSON sin markdown:
{
  "capitalContinente": "numero en euros sin simbolo. Capital del continente mas relevante para la cobertura afectada. Si no existe 0",
  "tipoContinente": "tipo elegido: Continente / Edificio primer riesgo / Obras de reforma / Edificio",
  "primerRiesgo": true si el capital continente elegido es a primer riesgo, false si es a valor total,
  "todosCapitalesContinente": "lista de TODOS los valores de continente: Edificio:0 / Edificio PR:6000 / Obras reforma:1388139",
  "capitalContenido": "numero en euros. Si no existe 0",
  "franquicia": "numero en euros. Franquicia general. Si no hay 0",
  "franquicias": {"INCEN":"franquicia de incendio en euros, solo numero, 0 si no tiene","DAGUA":"idem danos por agua","RGEXT":"idem riesgos extensivos o atmosfericos","ROBO":"idem robo","DELEC":"idem danos electricos","RCEXP":"idem responsabilidad civil explotacion","RCLOC":"idem responsabilidad civil locatario"},
  "tipoVivienda": "tipo de riesgo tal como lo describe la poliza: Piso, Chalet, Unifamiliar aislada, Hotel, Local comercial, Comunidad de propietarios...",
  "claveConstruccion": "UNA clave de la LISTA DE CONSTRUCCION, solo si lo que dice la poliza permite elegirla. Si falta algun dato para distinguir entre varias, vacio",
  "superficie": "superficie construida asegurada en m2, solo numero",
  "anoConstruccion": "ano de construccion, cuatro cifras",
  "estado": "${ESTADOS_INMUEBLE.join(" / ")}, solo si la poliza habla del estado de conservacion o de una reforma",
  "usoVivienda": "Habitual, Segunda residencia, Arrendamiento...",
  "ubicacionVivienda": "direccion exacta del riesgo asegurado",
  "calidadPóliza": "calidad de los acabados: Básica, Media o Alta",
  "valorNuevo": {
    "continente": {"contratado": "si / no / no consta", "limiteDepreciacion": "porcentaje de depreciacion a partir del cual NO se aplica el valor de nuevo, solo numero, vacio si no se fija", "texto": "clausula LITERAL que lo regula, 700 caracteres como maximo"},
    "contenido": {"contratado": "si / no / no consta", "limiteDepreciacion": "idem", "texto": "idem"}
  },
  "garantiasActivas": "coberturas contratadas separadas por coma",
  "condicionesEspeciales": "resumen breve de condiciones relevantes para la peritacion",
  "fechaEfecto": "fecha de efecto en formato dd/mm/aaaa",
  "productoContratado": "nombre comercial del producto o modalidad",
  "umbralLluvia": "litros/m2/hora minimos de lluvia, ej 40",
  "umbralViento": "km/h minimos de viento, ej 80"
}

LISTA DE CONSTRUCCION (clave: descripcion):
${TIPOS_CONSTRUCCION.map(([k, l, uso]) => `${k}: ${uso}, ${l}`).join("\n")}

Dentro de los textos cambia las comillas dobles por comillas simples.`;

export const peticionGarantia = ({ garantia = "", causa = "", descripcionSiniestro = "" } = {}) => ({
  seccion: "poliza_garantia", maxTok: 4000,
  system: "Copias texto literal de polizas de seguro. No resumes, no interpretas y no anades nada tuyo.",
  texto: `Busca en la poliza la garantia que corresponde a este siniestro y copia su texto.

GARANTIA SEGUN EL ENCARGO: ${garantia || "no consta"}
CAUSA: ${causa || "no consta"}
SINIESTRO: ${descripcionSiniestro || "no consta"}

- Copia palabra por palabra el articulo o apartado entero de esa garantia: que cubre, limites, franquicia y exclusiones propias. No copies otras garantias ni el indice.
- Si hay texto en las condiciones particulares o especiales y tambien en las generales, copia los dos, primero el particular.
- Si la poliza la regula por separado para continente y contenido, pon cada texto en su marca. Lo comun va en <texto>.
- Une las lineas cortadas por el ancho de la pagina y separa los parrafos con una linea en blanco.
- Si la garantia no aparece escrita en el documento, deja las marcas vacias.

Responde SOLO con esto:
<nombre>nombre de la garantia en la poliza</nombre>
<pagina>numero de pagina del PDF donde empieza</pagina>
<texto>texto comun</texto>
<continente>texto solo de continente</continente>
<contenido>texto solo de contenido</contenido>`,
});

const marca = (t, m) => {
  const i = t.indexOf(`<${m}>`);
  if (i < 0) return "";
  const resto = t.slice(i + m.length + 2), f = resto.search(new RegExp(`</${m}>`));
  return (f < 0 ? resto : resto.slice(0, f)).trim();
};

// { garantia, nombre, pagina, texto, continente, contenido, aviso }
export const leerGarantia = (respuesta, garantia = "") => {
  const vacia = aviso => ({ garantia, aviso });
  if (esErrorIA(respuesta) || !String(respuesta || "").trim())
    return vacia("No se ha podido leer el texto de la garantía. Añade la póliza otra vez en «Documentos» o cópialo tú.");
  const t = String(respuesta), r = { garantia, nombre: marca(t, "nombre"), texto: marca(t, "texto"), continente: marca(t, "continente"), contenido: marca(t, "contenido") };
  if (!r.texto && !r.continente && !r.contenido) return vacia("No he encontrado el texto de la garantía en la póliza. Puede que el PDF solo traiga las condiciones particulares.");
  const cortada = /<texto>/.test(t) && !/<\/contenido>\s*$/.test(t.trim());
  return { ...r, pagina: parseInt(marca(t, "pagina"), 10) || null, aviso: cortada ? "El texto de la garantía es muy largo y puede haberse quedado a medias. Compáralo con la póliza." : "" };
};

// Añade el texto a la lectura de la póliza, donde ya lo busca el resto de la app.
export const conGarantia = (pol, { garantia, aviso: _aviso, ...g } = {}) =>
  g.texto || g.continente || g.contenido ? { ...pol, descripciones: { ...pol?.descripciones, [garantia || g.nombre || "Garantía"]: g } } : pol || {};
