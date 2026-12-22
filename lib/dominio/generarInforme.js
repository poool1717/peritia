// ─────────────────────────────────────────────────────────────────────────────
// Generar el informe: encadena lo que antes se lanzaba sección a sección
//
// Capa de dominio pura: sin React ni red. Se prueba en tests/generarInforme.test.js.
//
// Dos partes:
//   1. Las peticiones a la IA y los rellenos automáticos de cada sección. Los
//      usan tanto las pantallas del paso a paso como el generador, para que las
//      dos vías escriban lo mismo.
//   2. `generarInforme`, que los ejecuta en orden. Solo rellena lo que está
//      vacío y nunca calcula importes: eso es de calculo.js.
//
// Lo generado se apunta en `encargo.generado`, dentro de los datos del informe
// que ya existían: no hace falta migración.
// ─────────────────────────────────────────────────────────────────────────────
import { BAREMO, fmt, norm, parseCap, matchBaremo, calcReglas, calcIndemnizacion } from "./calculo.js";
import { datosParaRedactar } from "./meteo.js";
import { tipoConstruccion } from "./tiposConstruccion.js";
import { esInstantPayment } from "./bloquesSeccion1.js";
import { hayDocumentosAportados } from "./anexosInforme.js";
import { paraValorar } from "./panelDocumentos.js";
import { registroExtraccionPartidas } from "./trazabilidadIA.js";
import { huellaTabla, aplicarTablaIA } from "./tablaIA.js";
import { textoSeccion2, textoSeccion3 } from "./revisionInforme.js";
import {
  mensajeErrorIA, reglasRedaccionIA, textoInstantPorDefecto, introEsAutomatica, sec4IntroAuto, sec4IndemnAuto, mismoTextoAutomatico,
} from "./textosInforme.js";

// ── Peticiones a la IA ───────────────────────────────────────────────────────
// Cada una: { system, contenido, maxTok, seccion }. `seccion` es la etiqueta con
// la que el panel de administración reparte el coste.

export const peticionMeteo = (d, enc) => ({
  seccion: "sec2_meteo", maxTok: 1500,
  system: "Perito de seguros. Redacta en tercera persona, estilo pericial, conciso, un único párrafo. Sin título de apartado.",
  contenido: `Redacta un párrafo pericial sobre las condiciones meteorológicas registradas el día del siniestro, citando la estación automática oficial y comparando con los umbrales de la póliza cuando existan.
${datosParaRedactar(d, enc)}
Menciona la fuente al final sin usar siglas ni acrónimos técnicos.

${reglasRedaccionIA(enc)}`,
});

// Para repartir los oficios en sus dos tablas.
const CONTINENTE_O_CONTENIDO = `"garantia" es "continente" si se repara el edificio o lo que está fijo en él (paredes, suelos, techos, instalaciones, carpintería, sanitarios) y "contenido" si son muebles, electrodomésticos, ropa, mercancías u otros bienes que se pueden mover.`;

export const peticionBaremo = (desc, enc = {}) => ({
  // 4000 tokens: con menos, una tabla larga se cortaba a medias, el JSON
  // quedaba inválido y no aparecía ninguna partida.
  seccion: "sec3_baremo", maxTok: 4000,
  system: "Perito de seguros. SOLO JSON válido, sin markdown.",
  contenido: `Selecciona del baremo SOLO las partidas necesarias para reparar los daños descritos. Usa las columnas "daño" (tipo de daño cubierto) y "cond" (condición de activación) para decidir qué partidas aplican. Estima cantidades (uds) razonables.
${CONTINENTE_O_CONTENIDO}
DAÑOS: ${desc}
CAUSA: ${enc.causa || ""} | RIESGO: ${enc.lugarIntervencion || ""}

BAREMO (oficio|partida|unidad|precio|daño|condición):
${BAREMO.map(b => `${b.oficio}|${b.desc}|${b.u}|${b.indirecto ? "8% del total" : fmt(b.p) + "€"}|daño:${b.dano}|cond:${b.cond}`).join("\n")}

Devuelve SOLO, copiando EXACTAMENTE el texto de "partida" en el campo "desc" y su oficio:
{"partidas":[{"oficio":"","desc":"","uds":1,"garantia":"continente","cobertura":true}]}`,
});

export const peticionFactura = base64 => ({
  seccion: "sec3_facturas", maxTok: 2000,
  system: "Extractor de facturas/presupuestos. SOLO JSON válido.",
  contenido: [{ type: "document", source: { type: "base64", media_type: "application/pdf", data: base64 } },
    { type: "text", text: `Extrae todas las líneas de esta factura o presupuesto. Devuelve SOLO:
{"partidas":[{"oficio":"","desc":"descripción","uds":1,"p":0.00,"iva":21,"garantia":"continente","perceptor":"Asegurado","cobertura":true}]}
${CONTINENTE_O_CONTENIDO}` }],
});

// Al generar no hay un texto del perito que mejorar: se redacta con lo que
// consta. Si no consta nada del apartado, la IA lo dice y el texto queda vacío,
// a la vista del perito, en vez de rellenarse con suposiciones.
const SIN_DATOS = "SIN DATOS";
const loQueConsta = enc => `CAUSA SEGÚN EL ENCARGO: ${enc.causa || "no consta"}
DESCRIPCIÓN DEL ENCARGO: "${enc.descripcionSiniestro || "no consta"}"
NOTAS DE LA VISITA, escritas por el perito: "${enc.notasVisita || "no hay"}"
DIRECCIÓN: ${enc.lugarIntervencion || "no consta"}`;
const cierre = `Si los datos no dicen nada de este apartado, responde únicamente: ${SIN_DATOS}`;

export const peticionCausas = (enc = {}) => ({
  seccion: "sec2_texto", maxTok: 1500,
  system: "Perito de seguros. Redacta en estilo pericial, conciso. Sin título de apartado.",
  contenido: `Redacta el apartado «Causas y circunstancias del siniestro» de un informe pericial usando solo estos datos. Cuenta qué ocurrió, cuándo y por qué. Los daños y su reparación van en otro apartado: no los detalles aquí. Lo que venga del encargo es lo declarado, no lo comprobado: dilo así.
${loQueConsta(enc)}
FECHA DEL SINIESTRO: ${enc.fechaSiniestro || "no consta"}

${cierre}

${reglasRedaccionIA(enc)}`,
});

export const peticionDanos = (enc = {}) => ({
  seccion: "sec3_texto", maxTok: 1500,
  system: "Perito de seguros. Redacta en estilo pericial, conciso. Sin título de apartado.",
  contenido: `Redacta la descripción de los daños para el apartado de valoración de un informe pericial usando solo estos datos. Indica elementos dañados, estancia, material y superficie únicamente si constan. Sin importes y sin explicar la causa, que va en otro apartado.
${loQueConsta(enc)}
GARANTÍA: ${enc.garantia || "no consta"}

${cierre}

${reglasRedaccionIA(enc)}`,
});

// { texto } | { texto: "" } si no había datos | { error } en lenguaje claro.
export const leerRedaccion = respuesta => {
  const error = mensajeErrorIA(respuesta);
  if (error) return { error };
  const t = String(respuesta).trim();
  return { texto: /^["«*\s]*sin datos["»*.\s]*$/i.test(t) ? "" : t };
};

// ── Partidas que propone la IA ───────────────────────────────────────────────
const limitar = (v, min, max) => { const n = +v; return isFinite(n) ? Math.min(max, Math.max(min, n)) : min; };
// Sin negativos en unidades y precio; IVA y depreciación entre 0 y 100.
export const sanearPartida = p => ({ ...p, uds: limitar(p.uds, 0, Infinity), p: limitar(p.p, 0, Infinity), iva: limitar(p.iva ?? 0, 0, 100), pctDepr: limitar(p.pctDepr, 0, 100) });
const nuevoId = () => Date.now() + Math.random();

// El precio, la unidad y el oficio salen del baremo; si la partida no está en
// él, se queda con lo que diga la IA (normalmente 0 €) y cuenta en `sinPrecio`.
export const partidasDeBaremo = (respuesta = {}) => {
  let sinPrecio = 0;
  const partidas = (respuesta.partidas || []).map(p => {
    const ref = matchBaremo(p.desc);
    if (!ref) sinPrecio++;
    return sanearPartida({
      id: nuevoId(), oficio: ref ? ref.oficio : (p.oficio || ""), desc: ref ? ref.desc : p.desc, uds: p.uds || 1,
      p: ref ? (ref.indirecto ? 0 : ref.p) : (p.p || 0), indirecto: ref ? !!ref.indirecto : false, u: ref ? ref.u : "",
      ivaOn: false, iva: 0, depr: false, pctDepr: 0, perceptor: "Asegurado",
      garantia: p.garantia === "contenido" ? "contenido" : "continente", cobertura: true,
    });
  });
  return { partidas, sinPrecio };
};

// La depreciación nunca se aplica sola: la marca el perito en la tabla.
export const partidasDeFactura = (respuesta = {}) =>
  (respuesta.partidas || []).map(p => ({ ...p, id: nuevoId(), garantia: p.garantia === "contenido" ? "contenido" : "continente", ivaOn: (+p.iva || 0) > 0, depr: false, pctDepr: 0 }));

// ── Rellenos automáticos ─────────────────────────────────────────────────────
// Devuelven solo lo que falta por rellenar; {} si no hay nada.

export const tipoRiesgoDesdePoliza = raw => {
  if (!raw) return "";
  const r = raw.toLowerCase(), tiene = (...p) => p.some(x => r.includes(x));
  if (tiene("hotel", "apart-hotel", "aparthotel")) return "Hotel / Apart-hotel";
  if (tiene("hostal", "pensión", "pension")) return "Hostal / Pensión";
  if (tiene("local comercial", "local")) return "Local comercial";
  if (tiene("oficin")) return "Oficinas";
  if (tiene("comunidad")) return "Comunidad de propietarios";
  if (tiene("industria", "nave", "almac")) return "Industria / Nave";
  if (tiene("restaurante", "bar", "cafet")) return "Restaurante / Bar";
  if (tiene("unifamiliar", "chalet", "casa aislada", "adosado")) return "Vivienda unifamiliar";
  if (tiene("piso", "apartamento", "ático", "atico", "vivienda")) return "Piso / Apartamento";
  return "Otro";
};

export const claveConstruccion = clave => {
  const t = tipoConstruccion(clave);
  return t ? { tipoArqKey: t[0], tipoArqNivel2: t[2], tipoArqNivel1: t[3] } : {};
};

export const rellenoRiesgo = (s1 = {}, enc = {}) => ({
  ...(!s1.tipoArqKey && enc.construccionPoliza ? claveConstruccion(enc.construccionPoliza) : {}),
  ...(!s1.superficieConstruida && enc.superficiePoliza ? { superficieConstruida: enc.superficiePoliza } : {}),
  ...(!s1.anoConstruccion && enc.anoPoliza ? { anoConstruccion: enc.anoPoliza } : {}),
  ...(!s1.estado && enc.estadoPoliza ? { estado: enc.estadoPoliza } : {}),
  ...(!s1.tipoRiesgo && enc.tipoVivienda ? { tipoRiesgo: tipoRiesgoDesdePoliza(enc.tipoVivienda) } : {}),
  ...(!s1.usoVivienda && enc.usoVivienda ? { usoVivienda: enc.usoVivienda } : {}),
  ...(!s1.ubicacion && enc.ubicacionVivienda ? { ubicacion: enc.ubicacionVivienda } : {}),
  ...(!s1.calidad && enc["calidadPóliza"] ? { calidad: enc["calidadPóliza"] } : {}),
});

// El valor de nuevo contratado, tal como lo usa el cálculo (conValorNuevo). Se
// decide en un solo sitio, los datos de la póliza, y la valoración lo copia.
export const rellenoValorNuevo = (s3 = {}, enc = {}) => {
  if (!enc.valorNuevo) return {};
  const de = b => b?.contratado === "si" ? { limite: String(b.limite ?? "").trim() ? parseCap(b.limite) : null } : null;
  const valorNuevo = { continente: de(enc.valorNuevo.continente), contenido: de(enc.valorNuevo.contenido) };
  const hay = valorNuevo.continente || valorNuevo.contenido;
  return (hay || s3.valorNuevo) && JSON.stringify(valorNuevo) !== JSON.stringify(s3.valorNuevo) ? { valorNuevo } : {};
};

// La regla proporcional se activa sola si hay infraseguro; el perito la cambia.
export const rellenoReglas = (s3 = {}, enc = {}, s1 = {}) => {
  const r = calcReglas(enc, s1);
  return {
    ...(s3.reglaContinente === undefined && r.infraCont > 0 ? { reglaContinente: true } : {}),
    ...(s3.reglaContenido === undefined && r.infraContenido > 0 ? { reglaContenido: true } : {}),
  };
};
export const rellenoGarantia = (s3 = {}, enc = {}) => ({
  ...(!s3.conceptoGarantia && (enc.garantia || enc.causa) ? { conceptoGarantia: enc.garantia || enc.causa } : {}),
  ...(!s3.franquiciaVal && enc.franquicia ? { franquiciaVal: enc.franquicia } : {}),
});

// Texto EXACTO de la cobertura afectada, tal como está en la póliza. El nombre
// comercial se traduce al código de la póliza (RGEXT…), sin tildes ni mayúsculas.
const COD_GARANTIA = { "riesgos extensivos": "RGEXT", "atmosfericos": "RGEXT", "danos por agua": "DAGUA", "incendio": "INCEN", "robo": "ROBO", "danos electricos": "DELEC", "rc explotacion": "RCEXP", "responsabilidad civil": "RCEXP", "rc locatario": "RCLOC" };
export const coberturaDePoliza = (enc = {}) => {
  const claves = Object.keys(enc.descripciones || {}), puestas = new Set();
  const garantias = (enc.garantia || enc.causa || "").split(/[;,]+/).map(g => g.trim()).filter(Boolean).map(g => {
    const gn = norm(g), code = COD_GARANTIA[gn];
    // 1) por código de póliza · 2) por nombre literal · 3) por coincidencia parcial
    const k = (code && claves.find(x => norm(x) === norm(code)))
      || claves.find(x => norm(x) === gn)
      || claves.find(x => gn && (norm(x).includes(gn) || gn.includes(norm(x))));
    const v = k && !puestas.has(k) ? enc.descripciones[k] : null;
    if (!v) return "";
    puestas.add(k);
    if (typeof v === "string") return v.trim();
    return [v.texto?.trim(), v.continente?.trim() && `Continente: ${v.continente.trim()}`, v.contenido?.trim() && `Contenido: ${v.contenido.trim()}`].filter(Boolean).join("\n");
  }).filter(Boolean);
  // La ampliación de valor de nuevo contratada va detrás de la garantía.
  const nuevo = ["continente", "contenido"].filter(b => enc.valorNuevo?.[b]?.contratado === "si" && enc.valorNuevo[b].texto)
    .map(b => `Valor de nuevo, ${b}: ${enc.valorNuevo[b].texto.trim()}`);
  return garantias.length ? [...garantias, ...nuevo].join("\n\n") : "";
};

// Los textos automáticos se mantienen al día mientras el perito no los cambie.
// Un expediente antiguo guardó "2470,00 €": no se reescribe solo por el formato
// de los millares.
export const rellenoCobertura = (s4 = {}, { enc = {}, s3 = {}, anexos = {}, indemn }) => {
  const intro = sec4IntroAuto(s3.modoValoracion || "baremo", hayDocumentosAportados(anexos, s3));
  const propuesta = sec4IndemnAuto(s3, indemn);
  const cobertura = s4.descripcionCobertura ? "" : coberturaDePoliza(enc);
  return {
    ...(cobertura ? { descripcionCobertura: cobertura } : {}),
    ...(introEsAutomatica(s4.textoIntro) && intro !== s4.textoIntro ? { textoIntro: intro } : {}),
    ...(!s4.textoIndemnEdited && !mismoTextoAutomatico(propuesta, s4.textoIndemn) ? { textoIndemn: propuesta } : {}),
  };
};

// Los mismos rellenos que hace cada sección al abrirse, para el expediente
// entero. La regla proporcional espera a que conste el tipo de construcción:
// antes de eso el infraseguro sale de un tipo supuesto.
export const rellenosDelInforme = (cData = {}) => {
  const { encargo: enc = {}, s1 = {}, s3 = {}, s4 = {}, anexos = {} } = cData;
  const conReglas = !!s1.tipoArqKey || esInstantPayment(enc);
  const c3 = { ...rellenoGarantia(s3, enc), ...rellenoValorNuevo(s3, enc), ...(conReglas ? rellenoReglas(s3, enc, s1) : {}) }, s3b = { ...s3, ...c3 };
  return {
    s1: esInstantPayment(enc) ? (s1.textoInstant ? {} : { textoInstant: textoInstantPorDefecto(enc) }) : rellenoRiesgo(s1, enc),
    s3: c3,
    s4: rellenoCobertura(s4, { enc, s3: s3b, anexos, indemn: calcIndemnizacion(enc, s1, s3b) }),
  };
};

// Lo que se guarda de una respuesta del Catastro y lo que se le dice al perito.
export const datosDeCatastro = r => !r?.ok ? {} : {
  ...(r.refCatastral ? { refCatastral: r.refCatastral } : {}),
  ...(r.superficie ? { superficieConstruida: String(r.superficie) } : {}),
  ...(r.anoConstruccion ? { anoConstruccion: String(r.anoConstruccion) } : {}),
  ...(r.uso ? { usoCatastral: r.uso } : {}),
};
export const avisoDeCatastro = r => !r?.ok ? r?.error || "No se encontraron datos catastrales para esta dirección."
  : r.aviso ? r.aviso
    : r.varias ? `El Catastro devuelve ${r.unidades} inmuebles en esta parcela. No he rellenado superficie ni año: escribe en «Referencia Catastral» la de 20 caracteres del inmueble asegurado y vuelve a consultar.` : "";

// Lo que se mantiene al día mientras el perito revisa: textos automáticos y
// regla proporcional. Lo demás no se vuelve a rellenar si él lo vacía.
export const rellenosVivos = cData => {
  const { s3, s4 } = rellenosDelInforme(cData), solo = (o, ks) => Object.fromEntries(Object.entries(o).filter(([k]) => ks.includes(k)));
  return { s3: solo(s3, ["reglaContinente", "reglaContenido", "valorNuevo"]), s4: solo(s4, ["textoIntro", "textoIndemn"]) };
};

// ── Generar ──────────────────────────────────────────────────────────────────

export const PASOS_GENERAR = [
  { id: "catastro", texto: "Buscar el inmueble en el Catastro" },
  { id: "tiempo", texto: "Consultar el tiempo de ese día" },
  { id: "causas", texto: "Redactar las causas" },
  { id: "danos", texto: "Describir los daños" },
  { id: "valoracion", texto: "Preparar la valoración" },
  { id: "textos", texto: "Montar el informe" },
];

// ¿Qué pasos hacen falta? Los que no tocan en este expediente no se enseñan.
export const pasosNecesarios = (cData = {}, esAtmosferico = false) => {
  const { encargo: enc = {}, s1 = {}, s2 = {}, s3 = {} } = cData;
  const toca = {
    catastro: !esInstantPayment(enc) && !s1.superficieConstruida && !!(enc.lugarIntervencion || s1.refCatastral),
    tiempo: esAtmosferico && !!enc.fechaSiniestro && !s2.meteo,
    causas: !textoSeccion2(s2),
    danos: !textoSeccion3(s3) && !s3.textoRaw,
    valoracion: !s3.partidas?.length,
    textos: true,
  };
  return PASOS_GENERAR.filter(p => toca[p.id]);
};

export const generacionIncompleta = cData => !!cData?.encargo?.generado && !cData.encargo.generado.fin;

const anotar = (enc = {}, cambios) => ({ ...enc, generado: { ...enc.generado, ...cambios(enc.generado || {}) } });
// Lo que ha escrito la app, para saber después si el perito lo ha cambiado.
export const anotarTexto = (enc, camino, valor) => anotar(enc, g => ({ textos: { ...g.textos, [camino]: valor } }));

// Factura si hay alguna; si no, presupuesto; si no hay documentos, baremo.
export const modoSegunDocumentos = cData =>
  paraValorar(cData, "factura").length ? "factura" : paraValorar(cData, "presupuesto").length ? "presupuesto" : "baremo";

// Escribe la tabla de la IA con su registro (I-10). No sustituye la del perito
// si ha cambiado mientras tanto (P-28).
export const escribirTabla = ({ escribir, partidas, tipo, documentos = [], huellaAntes, modelo, otros = {} }) => {
  let aplicada;
  const registro = registroExtraccionPartidas({ tipo, fecha: new Date().toISOString(), modelo, documentos, partidas });
  escribir("s3", s3 => { const r = aplicarTablaIA({ s3, huellaAntes, partidas, registro }); aplicada = r.aplicada; return aplicada ? { ...r.s3, ...otros } : r.s3; });
  return aplicada;
};

const HECHO = { estado: "hecho" }, vacio = mensaje => ({ estado: "vacio", mensaje }), fallo = mensaje => ({ estado: "error", mensaje });

// Lo que hace falta de fuera:
//   leer()                → el expediente más reciente
//   escribir(clave, fn)   → false si el editor ya no está abierto
//   pedir(peticion)       → respuesta de la IA en texto, o null
//   leerJSON(texto)       → { datos } | { error }
//   catastro(enc, s1)     → { datos, mensaje, error }   (guarda el mapa por su cuenta)
//   tiempo(enc)           → { datos, error }            (ídem)
//   leerFactura(doc)      → { partidas } | { error }
//   esperarSubidas()      → se resuelve cuando las facturas del panel están arriba
//   avisar(id, resultado) → progreso para la pantalla
export const generarInforme = async ({ leer, escribir, pedir, leerJSON, catastro, tiempo, leerFactura, esperarSubidas, avisar = () => {}, esAtmosferico = false, modelo }) => {
  const van = pasosNecesarios(leer(), esAtmosferico).map(p => p.id);
  if (!escribir("encargo", e => anotar(e, g => ({ inicio: new Date().toISOString(), fin: null, pasos: g.pasos || {} })))) return false;

  const paso = async (id, hacer) => {
    if (!van.includes(id)) return;
    avisar(id, { estado: "haciendo" });
    let r;
    try { r = await hacer(); } catch (e) { console.error(`Generar informe, ${id}:`, e); r = fallo("No se ha podido completar. Vuelve a intentarlo."); }
    avisar(id, r);
    escribir("encargo", e => anotar(e, g => ({ pasos: { ...g.pasos, [id]: r } })));
  };
  const redactar = (clave, peticion, leerTexto, falta) => async () => {
    const r = leerRedaccion(await pedir(peticion(leer().encargo)).catch(() => null));
    if (r.error) return fallo(r.error);
    if (!r.texto) return vacio(falta);
    let puesto = false;
    // Si el perito ha escrito mientras tanto, manda lo suyo.
    escribir(clave, s => { puesto = !leerTexto(s); return puesto ? { ...s, textoAI: r.texto } : s; });
    if (puesto) escribir("encargo", e => anotarTexto(e, `${clave}.textoAI`, r.texto));
    return HECHO;
  };

  const rellenar = () => {
    const r = rellenosDelInforme(leer());
    for (const clave of ["s1", "s3", "s4"]) if (Object.keys(r[clave]).length) escribir(clave, s => ({ ...s, ...r[clave] }));
  };
  rellenar();

  const pCausas = paso("causas", redactar("s2", peticionCausas, textoSeccion2, "No hay datos de cómo ocurrió. Añade notas o escríbelo tú."));
  const pDanos = paso("danos", redactar("s3", peticionDanos, textoSeccion3, "No hay datos de los daños. Añade notas o escríbelos tú."));
  const pCatastro = paso("catastro", async () => {
    const { encargo, s1 = {} } = leer();
    const r = await catastro(encargo, s1);
    if (r.datos && Object.keys(r.datos).length) {
      // Solo lo que el perito no ha escrito ya.
      const nuevos = Object.fromEntries(Object.entries(r.datos).filter(([k]) => !leer().s1?.[k]));
      escribir("s1", s => ({ ...s, ...nuevos }));
      escribir("encargo", e => Object.entries(nuevos).reduce((x, [k, v]) => anotarTexto(x, `s1.${k}`, v), e));
    }
    return r.error ? { ...fallo(r.error) } : r.mensaje ? vacio(r.mensaje) : HECHO;
  });
  const pTiempo = paso("tiempo", async () => {
    const enc = leer().encargo, r = await tiempo(enc);
    if (r.error) return fallo(r.error);
    const t = leerRedaccion(await pedir(peticionMeteo(r.datos, enc)).catch(() => null));
    escribir("s2", s => ({ ...s, meteo: { ...r.datos, texto: t.texto || "" } }));
    if (t.texto) escribir("encargo", e => anotarTexto(e, "s2.meteo.texto", t.texto));
    return t.error ? fallo("Datos obtenidos, pero falta el párrafo que los explica. " + t.error) : HECHO;
  });

  const pValoracion = paso("valoracion", async () => {
    await esperarSubidas();
    const huellaAntes = huellaTabla(leer().s3?.partidas);
    const modo = leer().s3?.facturas?.length && leer().s3?.modoValoracion ? leer().s3.modoValoracion : modoSegunDocumentos(leer());
    if (modo !== "baremo") {
      const docs = moverAValoracion(leer(), escribir, modo);
      const { partidas, leidos, error } = await leerDocumentos(docs, leerFactura);
      if (!partidas.length) return fallo(error || `No he encontrado oficios en ${docs.length === 1 ? docs[0].name : "los documentos"}. Añádelos a mano.`);
      escribirTabla({ escribir, partidas, tipo: "facturas", documentos: leidos, huellaAntes, modelo });
      const sobra = modo === "factura" && paraValorar(leer(), "presupuesto").length ? "He valorado con la factura; el presupuesto queda como anexo." : "";
      return error ? fallo(error) : sobra ? { ...HECHO, mensaje: sobra } : HECHO;
    }
    await pDanos;
    const danos = textoSeccion3(leer().s3) || leer().s3?.textoRaw;
    if (!danos) return vacio("Sin descripción de los daños no puedo proponer oficios.");
    const { datos, error } = leerJSON(await pedir(peticionBaremo(danos, leer().encargo)).catch(() => ""));
    if (error) return fallo(error);
    const { partidas } = partidasDeBaremo(datos);
    if (!partidas.length) return vacio("No he encontrado oficios del baremo que encajen. Añádelos a mano.");
    escribirTabla({ escribir, partidas, tipo: "baremo", huellaAntes, modelo });
    return HECHO;
  });

  await Promise.all([pCausas, pDanos, pCatastro, pTiempo, pValoracion]);
  await paso("textos", async () => { rellenar(); return HECHO; });
  return escribir("encargo", e => anotar(e, () => ({ fin: new Date().toISOString() })));
};

// Pasa los PDF de Anexos a la valoración: se mueven, no se copian, para que no
// salgan dos veces en el informe. Devuelve los documentos que hay que leer.
export const moverAValoracion = (cData, escribir, modo, soloIds) => {
  const clave = modo === "presupuesto" ? "presupuestos" : "facturas";
  const van = paraValorar(cData, modo).filter(d => !soloIds || soloIds.includes(d.id)), ids = van.map(d => d.id);
  if (van.length) {
    escribir("anexos", a => ({ ...a, [clave]: (a[clave] || []).filter(d => !ids.includes(d.id)) }));
    escribir("s3", s => ({ ...s, modoValoracion: modo, facturas: [...(s.facturas || []), ...van] }));
  }
  return !soloIds && cData.s3?.facturas?.length && !van.length ? cData.s3.facturas : van;
};

// Lee varios documentos, uno detrás de otro. Cada partida recuerda de cuál sale.
export const leerDocumentos = async (docs, leerFactura) => {
  const partidas = [], leidos = [], errores = [];
  for (const doc of docs) {
    const r = await leerFactura(doc).catch(() => ({ error: `${doc.name}: no se ha podido leer.` }));
    if (r.error) { errores.push(r.error); continue; }
    leidos.push(doc);
    partidas.push(...r.partidas.map(p => ({ ...sanearPartida(p), docId: doc.id })));
  }
  return { partidas, leidos, error: errores.join(" ") };
};
