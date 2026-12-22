// ─────────────────────────────────────────────────────────────────────────────
// Datos del encargo a partir de lo que la IA ha leído del encargo y de la póliza
//
// Capa de dominio pura: sin React ni red. Se prueba en tests/nuevosDocumentos.test.js.
//
// Se usa al crear el informe y al añadir después un encargo o una póliza.
// ─────────────────────────────────────────────────────────────────────────────
import { parseCap, norm } from "./calculo.js";
import { modalidadInicial } from "./informe.js";
import { tipoConstruccion } from "./tiposConstruccion.js";

// ── Lo que la póliza dice del inmueble y del valor de nuevo ──────────────────
export const ESTADOS_INMUEBLE = ["Nuevo", "Buen estado", "Reformado", "Usado", "Deteriorado"];
const limpio = v => { const t = String(v ?? "").trim(); return /^(no consta|vac[ií]o|n\/?a|null|-)$/i.test(t) ? "" : t; };
const bloqueNuevo = v => {
  const c = norm(limpio(v?.contratado)), lim = limpio(v?.limiteDepreciacion), n = parseCap(lim);
  return { contratado: c === "si" ? "si" : c === "no" ? "no" : "", limite: lim && n > 0 && n <= 100 ? String(n) : "", texto: limpio(v?.texto) };
};
export const datosRiesgoPoliza = (pol = {}) => {
  const sup = parseCap(limpio(pol.superficie)), ano = limpio(pol.anoConstruccion).match(/\b(1[5-9]|20)\d{2}\b/)?.[0] || "";
  const estado = ESTADOS_INMUEBLE.find(e => norm(e) === norm(limpio(pol.estado))) || "";
  return {
    construccionPoliza: tipoConstruccion(limpio(pol.claveConstruccion)) ? limpio(pol.claveConstruccion) : "",
    superficiePoliza: sup > 0 ? String(sup) : "", anoPoliza: ano, estadoPoliza: estado,
    ...(pol.valorNuevo ? { valorNuevo: { continente: bloqueNuevo(pol.valorNuevo.continente), contenido: bloqueNuevo(pol.valorNuevo.contenido) } } : {}),
  };
};

// AXA aparece en los documentos con muchos nombres (AXA, AXA Seguros, AXA Seguros Generales SA…);
// el nombre comercial en el informe debe ser siempre "AXA Seguros".
export const normCompania = c => /\bAXA\b/i.test(String(c||"")) ? "AXA Seguros" : (c||"");

// enc y pol: respuestas de la IA, sin el bloque de orígenes.
export const combinarEncargo = ({enc={}, pol={}, hayPoliza=false, garantiaFijada=""}) => {
  // Poliza tiene prioridad sobre encargo
  const CAUSA_COB = {VIENTO:"Atmosféricos",PEDRISCO:"Atmosféricos",LLUVIA:"Atmosféricos",NIEVE:"Atmosféricos",ATMOSFER:"Atmosféricos",TEMPORAL:"Atmosféricos",AGUA:"Daños por agua",FILTRAC:"Daños por agua",INCENDIO:"Incendio",FUEGO:"Incendio",ROBO:"Robo",HURTO:"Robo",ELECTRIC:"Daños eléctricos",RAYO:"Daños eléctricos",RCEXP:"RC Explotación",RCLOC:"RC Locatario"};
  const COD_NOMBRE = {"RGEXT":"Atmosféricos","DAGUA":"Daños por agua","INCEN":"Incendio","ROBO":"Robo","DELEC":"Daños eléctricos","RCEXP":"RC Explotación","RCLOC":"RC Locatario"};
  const toNombreComercial = v => { const r = COD_NOMBRE[v?.toUpperCase?.()?.trim()] || v || ""; return r ? r.charAt(0).toUpperCase()+r.slice(1) : ""; };
  const causaU = (enc.causa||"").toUpperCase();
  const inferidaDeCausa = toNombreComercial(enc.coberturaInferida)||Object.entries(CAUSA_COB).find(([k])=>causaU.includes(k))?.[1]||"";
  // Si hay póliza, buscar la garantía más relevante en las coberturas activas según la causa
  let cobFinal2 = toNombreComercial(enc.garantia)||"";
  if(pol.garantiasActivas && inferidaDeCausa) {
    const garsPoliza = (pol.garantiasActivas||"").split(/[;, ]+/);
    const inferidaU = inferidaDeCausa.toUpperCase();
    const matchPoliza = garsPoliza.find(g=>toNombreComercial(g).toUpperCase()===inferidaU||g.toUpperCase().includes(inferidaU)||inferidaU.includes(g.toUpperCase()));
    if(matchPoliza) cobFinal2 = toNombreComercial(matchPoliza)||matchPoliza;
  }
  if(!cobFinal2) cobFinal2 = inferidaDeCausa;
  const ramoU = (enc.ramo||"").toUpperCase();
  const esHogarEnc = ramoU.includes("HOGAR")||ramoU.includes("VIVIENDA");
  // En pólizas de EMPRESA, estas causas se cubren bajo "Riesgos Extensivos".
  const RGEXT_RE = /humo|choque|veh[ií]cul|aeronave|ondas?\s*s[oó]nic|s[oó]nic|vandal|tumultuar|huelga|derrame|escape|material\s*fundido|lluvia|viento|pedrisco|granizo|nieve|inundaci|impacto|desperfecto/;
  const textoCausa = `${enc.causa||""} ${enc.descripcionSiniestro||""} ${enc.coberturaInferida||""}`.toLowerCase();
  if(!esHogarEnc && RGEXT_RE.test(textoCausa)) cobFinal2 = "Riesgos Extensivos";
  if(garantiaFijada) cobFinal2 = garantiaFijada; // la que ha puesto el perito manda
  // Franquicia específica de la cobertura afectada (si la póliza la detalla)
  const NOMBRE_COD = {"riesgos extensivos":"RGEXT","atmosféricos":"RGEXT","atmosfericos":"RGEXT","daños por agua":"DAGUA","danos por agua":"DAGUA","incendio":"INCEN","robo":"ROBO","daños eléctricos":"DELEC","danos electricos":"DELEC","rc explotación":"RCEXP","rc explotacion":"RCEXP","responsabilidad civil":"RCEXP","rc locatario":"RCLOC"};
  const codGar = NOMBRE_COD[(cobFinal2||"").toLowerCase().trim()] || "";
  const franquiciaFinal = (codGar && pol.franquicias && (codGar in pol.franquicias) && pol.franquicias[codGar]!=="")
    ? parseCap(pol.franquicias[codGar])
    : (parseCap(pol.franquicia||enc.franquicia)||0);
  const normD = r => { const m=(r||"").match(/(\d{1,2})[\/-](\d{1,2})[\/-](\d{2,4})/); return m?m[1].padStart(2,"0")+"/"+m[2].padStart(2,"0")+"/"+m[3]:r||""; };
  const bestCap2 = (a,b) => { const vb=parseCap(b); if(vb>0)return String(vb); const va=parseCap(a); if(va>0)return String(va); return ""; };
  return {...enc,
    compania:                 normCompania(enc.compania),
    capitalContinente:        bestCap2(enc.capitalContinente,pol.capitalContinente),
    capitalContenido:         bestCap2(enc.capitalContenido, pol.capitalContenido),
    franquicia:               String(franquiciaFinal),
    franquicias:              pol.franquicias||{},
    valorNuevoContinente:     pol.valorNuevoContinente||norm(pol.valorNuevo?.continente?.contratado)==="si",
    valorNuevoContenido:      pol.valorNuevoContenido||norm(pol.valorNuevo?.contenido?.contratado)==="si",
    depreciacionPoliza:       String(Math.min(100,Math.max(0,parseCap(pol.depreciacionPoliza)||0))),
    garantia:                 cobFinal2,
    garantiasActivas:         pol.garantiasActivas||enc.garantia||"",
    condicionesEspeciales:    pol.condicionesEspeciales||"",
    productoContratado:       pol.productoContratado||"",
    codigoPostal:             enc.codigoPostal||"",
    primerRiesgo:             !!pol.primerRiesgo,
    tipoContinentePoliza:     pol.tipoContinente||"",
    todosCapitalesContinente: esHogarEnc?"":(pol.todosCapitalesContinente||""),
    tipoEncargo:              enc.tipoEncargo||"PERITACION",
    // C-1: el encargo no dice cómo se va a intervenir; nunca se supone visita.
    modalidadVisita:          modalidadInicial({tipoEncargo:enc.tipoEncargo||"PERITACION"}),
    esHogar:                  esHogarEnc,
    umbralLluvia:             pol.umbralLluvia||"",
    umbralViento:             pol.umbralViento||"",
    fechaEfecto:              normD(pol.fechaEfecto||enc.fechaEfecto||""),
    descripciones:            pol.descripciones||{},
    polizaAdjunta:            !!hayPoliza,
    tipoVivienda:             pol.tipoVivienda||"",
    usoVivienda:              pol.usoVivienda||"",
    ubicacionVivienda:        pol.ubicacionVivienda||"",
    calidadPóliza:            pol.calidadPóliza||"",
    ...datosRiesgoPoliza(pol),
  };
};
