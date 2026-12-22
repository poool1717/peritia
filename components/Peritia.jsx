import { useState, useRef, useEffect, useLayoutEffect } from "react";
import Router from "next/router";
import {
  FileText, MapPin, AlertTriangle, List, FileCheck, DollarSign,
  Camera, Upload, Mic, MicOff, Loader2, Check, ChevronRight, ChevronLeft, ChevronDown,
  Plus, X, Search, Home, Sparkles, Shield, Building2, Image,
  FileImage, Receipt, Save, Eye, RefreshCw, Edit3, Trash2, GripVertical,
  ExternalLink, Mail, Info, FlaskConical, Clock, User, HelpCircle, MessageSquare,
} from "lucide-react";
import AdminPanel from "./Admin";
import PanelDocumentos, { AvisoSubidas, NotasVisita } from "./PanelDocumentos";
import RevisarInforme from "./RevisarInforme";
import { resolverSupabase } from "../lib/supabase/config.js";
import { guardarSesion, borrarSesionGuardada, restaurarSesion } from "../lib/dominio/sesionGuardada.js";

import {
  PCT_INDIRECTO, TABLAS_ARQ, findProvincia,
  getModuloArq, getFactorArq, calcVPreexCont,
  fmt, parseCap,
  calcPartida, resolvePartidas, getPartidas, sumRepos, sumIVA, sumReal,
  calcReglas, calcRegla, reglaPartida, sumAjustado, calcIndemnizacion, fraseIndemn,
} from "../lib/dominio/calculo.js";
import { avisosDelRiesgo, UMBRAL_INFRASEGURO_SOSPECHOSO } from "../lib/dominio/alertas.js";
import { facturaPerdida, tieneArchivoEnMemoria, facturaSec3ParaExportar, fuentesDeFacturas, adjuntarUrlsSubidas } from "../lib/dominio/facturas.js";
import { rutaAnexo, firmarRutas, firmarCaso, resolverUrl } from "../lib/dominio/anexosAlmacen.js";
import { consultarInmueble } from "../lib/dominio/catastro.js";
import { meteoSupera, columnasMeteo, avisoMeteo, fuenteMeteo } from "../lib/dominio/meteo.js";
import { aplicarEscrituraTardia } from "../lib/dominio/escrituraTardia.js";
import { fraseComparecencia, normalizarModalidad, muestraCapitalesAsegurados } from "../lib/dominio/informe.js";
import { crearGuardador, marcarPersistido } from "../lib/dominio/guardado.js";
import { crearColaGuardado } from "../lib/dominio/colaGuardado.js";
import { PASOS_GUIA, guiaPendiente, marcarGuiaVista, avisosPerfil } from "../lib/dominio/guiaInicio.js";
import { CAJA_FIRMA, CAJA_LOGO, LADOS_IMAGEN, imagenValida, imagenInforme, imagenesDesdeFila, cambiosImagenes } from "../lib/dominio/firmaPerito.js";
import { MAX_NOMBRE, MAX_DIRECCION, gabineteDesdeFila, textosGabinete, paraCSS, cambiosGabinete } from "../lib/dominio/gabinete.js";
import { peritoDesdePerfil, cambiosPerfil, firmarEncargo, sinDatosDePerito } from "../lib/dominio/perito.js";
import { normCompania, combinarEncargo } from "../lib/dominio/datosEncargo.js";
import { huellaDocumento, registroExtraccionEncargo, registroExtraccionPartidas } from "../lib/dominio/trazabilidadIA.js";
import { iniciarMedicion, sumarActivo, registrarExportacion, conMedicion, crearCronometro, resumenMedicion, formatoDuracion } from "../lib/dominio/medicion.js";
import { origenDato, instruccionOrigenes, sinBloqueOrigenes, CAMPOS_ORIGEN_ENCARGO, CAMPOS_ORIGEN_POLIZA } from "../lib/dominio/origenDatos.js";
import { crearColaFotos, medidasFoto, nombreFoto, PIES_FOTO } from "../lib/dominio/fotosVisita.js";
import {
  PANEL_VACIO, panelConAlgo, anadirArchivos, datosDelPanel, archivosParaAnexos, insertarEnOrden, crearTurnos,
  visitaEnInforme, fechaDeCalendario, fechaParaCalendario, paraValorar, pasarAValoracion,
} from "../lib/dominio/panelDocumentos.js";
import { PASOS, ESTADOS_PASO, estadoPaso, filasRevision } from "../lib/dominio/pasosInforme.js";
import { rutaDe, leerRuta, creaPaso, tituloDe } from "../lib/dominio/rutas.js";
import { huellaTabla, aplicarTablaIA, mensajeTrasTablaIA } from "../lib/dominio/tablaIA.js";
import {
  peticionMeteo, peticionBaremo, peticionFactura, partidasDeBaremo, partidasDeFactura, sanearPartida, rellenoRiesgo, rellenoReglas,
  rellenoGarantia, rellenoCobertura, rellenosVivos, datosDeCatastro, avisoDeCatastro, generarInforme, generacionIncompleta, pasosNecesarios,
  peticionCausas, peticionDanos, leerRedaccion, moverAValoracion, leerDocumentos, escribirTabla,
} from "../lib/dominio/generarInforme.js";
import {
  lineasInforme, lineasPartidas, estadoInforme, estaConfirmado, partidaSinTocar, aplicarCambios, anotarHistorial, extrasDe,
} from "../lib/dominio/informeEditable.js";
import {
  fusionarEncargo, derivadosDelEncargo, textosPorRehacer, tablaPorRehacer, destinoPartidas, resolverPropuesta, quitarFactura,
} from "../lib/dominio/nuevosDocumentos.js";
import { seccionesHechas, estadoExpediente, siguientePaso, coincideBusqueda, masRecientePrimero, expedienteParaContinuar, tiempoMedioTerminados, saludo } from "../lib/dominio/panelInicio.js";
import { estadosSeccion1, etiquetasSeccion1 } from "../lib/dominio/bloquesSeccion1.js";
import {
  esErrorIA, mensajeErrorIA, respuestaTextoIA, textoParaInforme, textoLiteralParaInforme, limpiarMarkdown, escaparHTML, textoInstantPorDefecto, fraseEmision,
  fechaInforme, importeInforme, reglasRedaccionIA, SEC4_INTROS, sec4IntroAuto, sec4IndemnAuto, textoIntroVigente, textoIndemnVigente,
} from "../lib/dominio/textosInforme.js";
import { clasificarDocumentos, ESTADO_DOC, notaDocumento, hayDocumentosAportados, pdfsParaEntregar } from "../lib/dominio/anexosInforme.js";
import { revisarInforme, erroresBloqueantes, textoSeccion2, textoSeccion3, discrepanciaIndemnizacion } from "../lib/dominio/revisionInforme.js";

// ─── PALETTE ─────────────────────────────────────────────────────────────────
const C = {
  bg:"#F4F1EA", white:"#FFFFFF", sidebar:"#161B22",
  accent:"#9B2226", accentLight:"#F7E7E7", accentMid:"#C1494E",
  ink:"#1B2430", muted:"#6B7480", border:"#E3DED3",
  plano:"#2C5F6B", planoLight:"#E7F0F1",
  green:"#0F7B4D", greenBg:"#E9F7F0",
  orange:"#B45309", orangeBg:"#FFFBEB",
  red:"#C0392B", redBg:"#FEF2F2",
  blue:"#1D4ED8", blueBg:"#EFF6FF",
  tag:"#F0EDE8",
};

// ─── DATA ─────────────────────────────────────────────────────────────────────
// Jerarquía de tipos arquitectura para la UI
const ARQ_N2 = {
  "Residencial":["Viviendas unifamiliares","Viviendas plurifamiliares"],
  "No residencial":["Uso oficinas","Uso comercial","Uso industrial y agropecuario","Uso garaje y aparcamiento","Sin uso","Uso hostelería","Uso deportivo","Uso espectáculos","Uso docente","Uso sanitario","Uso religioso","Uso funerario","Uso transportes","Uso penitenciario","Urbanización - Obra civil"],
};
const ARQ_N3 = {
  "Viviendas unifamiliares":[{k:"unif_aislada",l:"Unifamiliar aislada"},{k:"unif_hilera_menos10",l:"Unifamiliar en hilera (< 10 viviendas)"},{k:"unif_hilera_10_25",l:"Unifamiliar en hilera (10 a 25 viviendas)"},{k:"unif_hilera_mas25",l:"Unifamiliar en hilera (> 25 viviendas)"},{k:"unif_garaje",l:"Garaje en vivienda unifamiliar"},{k:"unif_almacen",l:"Almacenes y trasteros en vivienda unifamiliar"},{k:"unif_instalaciones",l:"Instalaciones y otros en vivienda unifamiliar"}],
  "Viviendas plurifamiliares":[{k:"pluri_bloque_menos16",l:"Bloque aislado (< 16 viviendas)"},{k:"pluri_bloque_16_40",l:"Bloque aislado (16 a 40 viviendas)"},{k:"pluri_bloque_mas40",l:"Bloque aislado (> 40 viviendas)"},{k:"pluri_manzana_menos16",l:"Manzana cerrada (< 16 viviendas)"},{k:"pluri_manzana_16_40",l:"Manzana cerrada (16 a 40 viviendas)"},{k:"pluri_manzana_mas40",l:"Manzana cerrada (> 40 viviendas)"},{k:"pluri_garaje",l:"Garaje en vivienda plurifamiliar"},{k:"pluri_almacen",l:"Almacenes y trasteros en vivienda plurifamiliar"},{k:"pluri_instalaciones",l:"Instalaciones y otros en vivienda plurifamiliar"},{k:"pluri_oficinas",l:"Oficinas en vivienda plurifamiliar"},{k:"pluri_locales",l:"Locales en edificio plurifamiliar (diáfanos)"}],
  "Uso oficinas":[{k:"ofic_oficinas",l:"Oficinas"},{k:"ofic_diafanas",l:"Oficinas diáfanas (sin distribución)"}],
  "Uso comercial":[{k:"com_locales_resid",l:"Locales comerciales en edificios residenciales"},{k:"com_comercio",l:"Comercio"}],
  "Uso industrial y agropecuario":[{k:"ind_naves",l:"Naves industriales"},{k:"ind_edificios",l:"Edificios industriales diáfanos en altura"},{k:"ind_cobertizos",l:"Cobertizos o naves sin cerramientos"},{k:"ind_almacenes_agric",l:"Almacenes agrícolas / Establos"}],
  "Uso garaje y aparcamiento":[{k:"gar_planta_baja",l:"Garajes en planta baja o en altura"},{k:"gar_semisotano",l:"Garajes en semisótano o 1er sótano"},{k:"gar_2_3_sotano",l:"Garajes en 2º o 3er sótano"},{k:"gar_exterior",l:"Aparcamientos exteriores"}],
  "Sin uso":[{k:"sin_uso_local",l:"Local sin uso"}],
  "Uso hostelería":[{k:"host_hostales",l:"Hostales / Pensiones"},{k:"host_hoteles",l:"Hoteles / Aparthoteles / Moteles"},{k:"host_residencias",l:"Residencias para la tercera edad"},{k:"host_restaurantes",l:"Restaurantes"},{k:"host_cafeterias",l:"Cafeterías"},{k:"host_camping",l:"Edificaciones de servicio / Camping"}],
  "Uso deportivo":[{k:"dep_polideportivo",l:"Polideportivo cubierto"},{k:"dep_piscina_cubierta",l:"Piscina cubierta"},{k:"dep_pistas",l:"Pistas descubiertas / Instalación exterior"},{k:"dep_piscinas_exterior",l:"Piscinas al aire libre"},{k:"dep_vestuarios",l:"Vestuarios / Servicios de apoyo deportivo"},{k:"dep_graderio_desc",l:"Graderío descubierto"},{k:"dep_graderio_cub",l:"Graderío cubierto"}],
  "Uso espectáculos":[{k:"esp_discotecas",l:"Discotecas / Casinos culturales / Cines"},{k:"esp_salas_fiestas",l:"Salas de fiestas / Teatros / Auditorios"},{k:"esp_centros_culturales",l:"Centros culturales"},{k:"esp_stands",l:"Stands de feria"}],
  "Uso docente":[{k:"doc_universidades",l:"Universidades / Centros de investigación / Museos / Bibliotecas"},{k:"doc_colegios",l:"Academias / Guarderías / Colegios / Institutos"}],
  "Uso sanitario":[{k:"san_hospitales",l:"Hospitales / Clínicas / Grandes centros sanitarios"},{k:"san_ambulatorios",l:"Ambulatorios / Centros médicos / Consultorios"},{k:"san_dispensarios",l:"Dispensarios / Botiquines"}],
  "Uso religioso":[{k:"rel_iglesias",l:"Centros de culto / Iglesias / Mezquitas"},{k:"rel_capillas",l:"Capillas / Ermitas"},{k:"rel_seminarios",l:"Seminarios / Conventos / Centros parroquiales"}],
  "Uso funerario":[{k:"fun_nichos_sobre",l:"Nichos sobre rasante"},{k:"fun_nichos_bajo",l:"Nichos bajo rasante"},{k:"fun_panteon",l:"Panteón familiar"},{k:"fun_tanatorio",l:"Tanatorio / Crematorio"}],
  "Uso transportes":[{k:"tra_estacion",l:"Estación de trenes / Buses / Metro / Intercambiador"}],
  "Uso penitenciario":[{k:"pen_carcel",l:"Cárcel / Prisión / Centro de menores"}],
  "Urbanización - Obra civil":[{k:"urb_urbanizacion",l:"Urbanización / Plaza / Parque / Cementerio"}],
};
const COMPANIAS = ["AXA Seguros","Mapfre","Allianz","Generali","Zurich","Helvetia","Mutua Madrileña","Caser","Reale","Santalucía","Pelayo","BBVA Seguros","Catalana Occidente","Línea Directa"];
const TIPOS_USO = ["Hotel / Apart-hotel","Hostal / Pensión","Local comercial","Oficinas","Vivienda unifamiliar","Piso / Apartamento","Comunidad de propietarios","Industria / Nave","Restaurante / Bar","Otro"];
const TIPOS_GARANTIA = ["Continente","Contenido","Terceros implicados"];

const SECCIONES = [
  {id:"encargo", label:"Datos del Encargo",         sub:"Encargo y póliza",   icon:FileCheck},
  {id:"s1",      label:"Verificación del Riesgo",   sub:"Sección 1",          icon:MapPin},
  {id:"s2",      label:"Causas y Circunstancias",   sub:"Sección 2",          icon:AlertTriangle},
  {id:"s3",      label:"Valoración de Daños",       sub:"Sección 3",          icon:List},
  {id:"s4",      label:"Cobertura-Indemnización",   sub:"Sección 4",          icon:FileCheck},
  {id:"anexos",  label:"Anexos",                    sub:"Fotos y documentos", icon:Camera},
  {id:"informe", label:"Informe",                  sub:"Vista previa",       icon:FileText},
];

// ─── UTILS ────────────────────────────────────────────────────────────────────
const fmtE = n => `${fmt(n)} €`;
// Unidades y porcentajes: sin decimales si el valor es entero (p.ej. "3" o "21%"
// en vez de "3,00"/"21,00%"); con 2 decimales solo si de verdad los tiene.
const fmtSmart = n => { const v=+n||0; return Number.isInteger(v) ? new Intl.NumberFormat("es-ES").format(v) : fmt(v); };

// Token de la sesión activa. El proxy /api/claude solo atiende a usuarios con
// sesión iniciada (y no bloqueados), así que cada llamada a la IA lo envía.
// App lo mantiene al día al iniciar sesión y al renovar la sesión.
let AUTH_TOKEN = "";
const setAuthToken = tk => { AUTH_TOKEN = tk || ""; };

// `seccion` identifica qué parte de la app hace la llamada; el proxy lo usa
// para registrar el coste de IA por sección en el panel de administración.
// Modelo de todas las llamadas. También se anota en la trazabilidad de la IA (I-10).
const MODELO_IA = "claude-sonnet-4-6";
// SHA-256 en hexadecimal de un documento, para identificar el original sin guardarlo (I-10).
const sha256Hex = async buf => {
  if(!globalThis.crypto?.subtle) return null;
  const h = await crypto.subtle.digest("SHA-256", buf);
  return [...new Uint8Array(h)].map(b=>b.toString(16).padStart(2,"0")).join("");
};
const callClaude = async (system, userContent, onTokens, maxTok=1500, seccion="otros") => {
  const res = await fetch("/api/claude",{
    method:"POST", headers:{"Content-Type":"application/json","Authorization":`Bearer ${AUTH_TOKEN}`},
    body: JSON.stringify({ model:MODELO_IA, max_tokens:maxTok,
      system, messages:[{role:"user",content:userContent}], _seccion:seccion })
  });
  const d = await res.json();
  if(!res.ok || d.error){
    const msg = d?.error?.message || d?.message || JSON.stringify(d).slice(0,200);
    console.error("Claude API error:", res.status, msg);
    return JSON.stringify({_apiError: true, _status: res.status, _msg: msg});
  }
  if(onTokens) onTokens(d.usage?.input_tokens||0, d.usage?.output_tokens||0);
  return (d.content||[]).map(b=>b.text||"").join("");
};


// Lanza una de las peticiones de lib/dominio/generarInforme.js.
const pedirIA = (p, onTokens) => callClaude(p.system, p.contenido, onTokens, p.maxTok, p.seccion);

// ─── SUPABASE CLIENT ─────────────────────────────────────────────────────────
// La base de datos a la que apunta la app llega por variable de entorno, para
// que el entorno de test (rama `test` y previews de Vercel) escriba en su
// propia base y no en la de producción. Si no hay variables definidas se cae a
// producción, que es el comportamiento que había antes de separarlas.
// Ojo: en Next.js estas variables se resuelven al compilar, no al ejecutar —
// hay que escribir `process.env.NEXT_PUBLIC_X` literal, no por índice.
// La regla vive en lib/supabase/config.js, compartida con el proxy de IA.
// Aquí solo se le pasan las variables escritas literalmente, que es como
// Next.js las sustituye al compilar para el navegador.
const SB = resolverSupabase({
  url:       process.env.NEXT_PUBLIC_SUPABASE_URL,
  key:       process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  vercelEnv: process.env.NEXT_PUBLIC_VERCEL_ENV,
});
const SB_URL  = SB.url;
const SB_KEY  = SB.key;
const SIN_BD  = SB.sinBD;   // preview sin variables: no hay base a la que conectarse
const ES_TEST = SB.esTest;  // la app no apunta a producción

const sbAuth = async (path, body) => {
  const r = await fetch(`${SB_URL}/auth/v1/${path}`, {
    method:'POST', headers:{'Content-Type':'application/json','apikey':SB_KEY},
    body: JSON.stringify(body)
  });
  return r.json();
};

// Almacén de la sesión guardada (DT-03). Puede no existir (SSR) o estar vetado.
const almacenSesion = () => { try { return typeof window!=='undefined' ? window.localStorage : null; } catch { return null; } };

const sbDb = async (path, method='GET', body=null, token='') => {
  // Sin sesión válida no se opera contra la BD: rechazamos en lugar de
  // caer al anon key, que daría una identidad anónima sin user_id.
  if(!token){ console.error("sbDb: sin token de sesión, operación cancelada"); return null; }
  const r = await fetch(`${SB_URL}/rest/v1/${path}`, {
    method, headers:{
      'Content-Type':'application/json', 'apikey':SB_KEY,
      'Authorization':`Bearer ${token}`,
      'Prefer':'return=representation'
    },
    body: body ? JSON.stringify(body) : undefined
  });
  if(!r.ok) return null;
  const txt = await r.text();
  try { return JSON.parse(txt); } catch { return null; }
};


const parseJSON = txt => {
  const patterns = [/```json\s*([\s\S]*?)```/,/```([\s\S]*?)```/,/([\s\S]*)/];
  for(const p of patterns){
    const m=txt.match(p);
    if(m){try{return JSON.parse(m[1]||m[0]);}catch{}}
  }
  // No se pudo interpretar como JSON: lo marcamos en vez de devolver {} en
  // silencio, para que quien llama pueda avisar al usuario.
  return {_parseError:true};
};

// Igual, para respuestas con `origenes`: si ese bloque ha roto el JSON, se
// descarta solo él y se conservan los datos.
const parseConOrigenes = txt => {
  const d = parseJSON(txt);
  const recortado = d?._parseError && sinBloqueOrigenes(txt);
  return recortado ? parseJSON(recortado) : d;
};

// Devuelve un mensaje para el usuario si la respuesta de la IA no es usable,
// o null si es válida. Cubre errores de API y respuestas no interpretables.
const iaError = parsed => {
  if(!parsed || typeof parsed!=="object") return "La IA no devolvió una respuesta válida.";
  if(parsed._apiError) return `Error de la API de IA (${parsed._status||"?"}): ${parsed._msg||"sin detalle"}.`;
  if(parsed._parseError) return "La IA devolvió una respuesta que no se pudo interpretar. Vuelve a intentarlo.";
  return null;
};

// ─── METEO (XEMA y AEMET; cálculo y textos en lib/dominio/meteo.js) ────────────────────────────────────
// Detecta si el siniestro es de tipo atmosférico (viento, lluvia, pedrisco, nieve…)
// Solo se considera atmosférico (y se muestra la verificación meteorológica) cuando la
// GARANTÍA AFECTADA es Atmosféricos o Riesgos Extensivos (criterio del perito).
const esSiniestroAtmosferico = enc => {
  const g = `${enc?.garantia||""} ${enc?.coberturaInferida||""}`.toLowerCase();
  return /atmosf|extensiv|rgext/.test(g);
};
// Llama al proxy /api/meteocat con los datos del encargo
const fetchMeteo = async enc => {
  const res = await fetch("/api/meteocat",{
    method:"POST", headers:{"Content-Type":"application/json"},
    body: JSON.stringify({
      direccion: enc?.lugarIntervencion||"", municipio: enc?.municipio||"",
      provincia: enc?.provincia||"", cp: enc?.codigoPostal||"", fecha: enc?.fechaSiniestro||"",
    })
  });
  return res.json();
};
// Tabla de datos meteo (React) — reutilizada en Sec2 y en el preview del informe
const MeteoTabla = ({m, enc}) => {
  if(!m) return null;
  const sup = meteoSupera(m, enc);
  const alerta = sup.sv||sup.sl;
  const cols = columnasMeteo(m, enc);
  return (
    <table style={{width:"100%",borderCollapse:"collapse",fontSize:14,marginTop:8}}>
      <thead><tr style={{background:C.accentLight}}>
        {cols.map(([h])=><th key={h} style={{padding:"5px 6px",textAlign:"left",color:C.accent,fontWeight:700,fontSize:12}}>{h}</th>)}
      </tr></thead>
      <tbody><tr style={{borderBottom:`1px solid ${C.border}`}}>
        {cols.map(([h,v])=>{
          const hl = h==="¿Supera umbral?"&&alerta;
          return <td key={h} style={{padding:"5px 6px",fontSize:13,fontWeight:hl?700:400,color:hl?C.red:C.ink}}>{v}</td>;
        })}
      </tr></tbody>
    </table>
  );
};
// Bloque meteo en HTML (para Word y PDF). cls = clase de tabla ("" Word · "data" PDF)
const meteoHTML = (m, enc, cls="") => {
  if(!m) return "";
  const cols = columnasMeteo(m, enc);
  return `<h3>2.2. Verificación meteorológica (estación automática):</h3>
${textoParaInforme(m.texto)?`<p>${textoParaInforme(m.texto)}</p>`:''}
<table${cls?` class="${cls}"`:''}><thead><tr>${cols.map(([h])=>`<th>${h}</th>`).join('')}</tr></thead><tbody>
<tr>${cols.map(([,v],i)=>`<td style="text-align:${i===0?'left':i===cols.length-1?'center':'right'}">${escaparHTML(v)}</td>`).join('')}</tr>
</tbody></table>
<p style="font-style:italic;font-size:8pt;color:#666">Fuente: ${fuenteMeteo(m)}${m.consultadoEl?`. Consulta: ${fechaInforme(m.consultadoEl)}`:''}.</p>`;
};

const getRiesgoIA = async (enc, onTokens) => {
  const raw = await callClaude(
    "Eres un perito de seguros español. Responde SOLO con JSON válido, sin markdown.",
    `Estima las características del inmueble asegurado basándote en los datos disponibles.
ASEGURADO: ${enc.asegurado||""}
DIRECCIÓN: ${enc.lugarIntervencion||""}
MUNICIPIO: ${enc.municipio||""}, PROVINCIA: ${enc.provincia||""}
CAUSA: ${enc.causa||""} — RAMO: ${enc.ramo||""}
DESCRIPCIÓN: ${enc.descripcionSiniestro||""}
TIPO VIVIENDA PÓLIZA: ${enc.tipoVivienda||""}
USO VIVIENDA PÓLIZA: ${enc.usoVivienda||""}
UBICACIÓN PÓLIZA: ${enc.ubicacionVivienda||""}
CALIDAD PÓLIZA: ${enc.calidadPóliza||""}

Devuelve SOLO este JSON:
{"tipoRiesgo":"tipo de uso (Hotel, Local, Vivienda...)","tipoVivienda":"tipo de vivienda del apartado descripción de la póliza si disponible, si no estima","usoVivienda":"uso de la vivienda (Habitual, Segunda residencia, Arrendamiento...) si disponible","ubicacion":"ubicación exacta del riesgo asegurado si disponible","anoConstruccion":"año numérico","superficieConstruida":"m2 numérico","refCatastral":"si la conoces","calidad":"Básica|Media|Alta","justificacionCalidad":"una frase técnica"}`,
    onTokens, 1500, "sec1_riesgo"
  );
  return parseJSON(raw);
};


// ─── CSS ──────────────────────────────────────────────────────────────────────
const FONT = "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap";
const css = `
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:'DM Sans',sans-serif;background:${C.bg};color:${C.ink};font-size:16px}
  @keyframes spin{to{transform:rotate(360deg)}}
  @keyframes fadeIn{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:translateY(0)}}
  @keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}
  .fade{animation:fadeIn .2s ease}
  /* El editor ocupa exactamente el alto de la pantalla: así el scroll ocurre
     dentro del panel de contenido y la barra lateral queda siempre fija.
     100dvh cubre el caso de móvil con barra de direcciones retráctil. */
  .editor-shell{height:100vh;height:100dvh;overflow:hidden}
  .pantalla{min-height:100vh;background:${C.bg}}
  .aviso-caja{display:flex;align-items:flex-start;gap:10px;margin-bottom:16px;padding:12px 16px;border-radius:9px;font-size:16px;line-height:1.5}
  .zona-pdf{border:2px dashed ${C.border};border-radius:12px;background:${C.white};padding:28px 20px;min-height:220px;text-align:center;
    display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;cursor:pointer;overflow-wrap:anywhere}
  .zona-pdf:hover,.zona-pdf.encima{border-color:${C.accent};background:${C.accentLight}}
  .zona-pdf.lista{border:2px solid ${C.green};background:${C.greenBg}}
  .pasos{background:${C.white};border-bottom:1px solid ${C.border};flex-shrink:0;padding:12px 16px 10px}
  .pasos ol{list-style:none;display:flex;max-width:1100px;margin:0 auto}
  .pasos li{flex:1 1 0;min-width:0;position:relative}
  .pasos li+li::before{content:"";position:absolute;top:18px;right:calc(50% + 24px);width:calc(100% - 48px);height:3px;background:${C.border}}
  .pasos li.tras-listo::before{background:${C.green}}
  .pasos button{width:100%;background:none;border:none;cursor:pointer;font-family:inherit;color:${C.ink};display:flex;flex-direction:column;align-items:center;gap:3px;padding:0}
  .pasos .circulo{width:38px;height:38px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:16px;
    border:2.5px solid ${C.border};background:${C.white};color:${C.muted};flex-shrink:0}
  .pasos .listo .circulo{background:${C.green};border-color:${C.green};color:#fff}
  .pasos .medias .circulo{border-color:${C.orange};color:${C.orange}}
  .pasos .revisar .circulo{border-color:${C.red};color:${C.red};background:${C.redBg}}
  .pasos .actual .circulo{background:${C.accent};border-color:${C.accent};color:#fff;box-shadow:0 0 0 4px ${C.accentLight}}
  .pasos .nombre{font-size:14.5px;font-weight:600}
  .pasos .estado{font-size:12.5px;color:${C.muted}}
  .pasos .revisar .estado{color:${C.red};font-weight:600}
  .pasos .medias .estado{color:${C.orange};font-weight:600}
  .ayuda{background:${C.planoLight};border:1px solid #C5DADD;border-radius:10px;margin-bottom:22px;color:#1F4650}
  .ayuda summary{cursor:pointer;padding:12px 16px;font-size:16px;font-weight:700;color:${C.plano};min-height:46px}
  .ayuda ul{padding:0 16px 14px 36px;font-size:16px;line-height:1.55}
  .revision-fila{background:${C.white};border:1px solid ${C.border};border-radius:10px;padding:14px 16px;margin-bottom:10px;display:flex;gap:14px;align-items:flex-start}
  .revision-fila .marca{width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;flex-shrink:0;color:#fff;background:${C.green}}
  .revision-fila.falta,.revision-fila.aviso{background:${C.orangeBg};border-color:#FDE68A}
  .revision-fila.falta .marca,.revision-fila.aviso .marca{background:${C.orange}}
  .revision-fila.revisar{background:${C.redBg};border-color:${C.red}}
  .revision-fila.revisar .marca{background:${C.red}}
  .descarga{border:2px solid ${C.border};border-radius:12px;background:${C.white};padding:24px 16px;cursor:pointer;font-family:inherit;color:${C.ink};
    display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center}
  .descarga:hover:not(:disabled){border-color:${C.accent}}
  .descarga:disabled{cursor:not-allowed;opacity:.55}
  .descarga .icono{width:60px;height:60px;border-radius:12px;display:flex;align-items:center;justify-content:center;color:#fff;margin-bottom:6px}
  ::-webkit-scrollbar{width:4px}::-webkit-scrollbar-thumb{background:#ccc;border-radius:2px}
  input,select,textarea{font-family:inherit;color:${C.ink}}
  input[type=number]::-webkit-inner-spin-button{opacity:.6}
  button{touch-action:manipulation}
  :focus-visible{outline:2px solid ${C.accentMid};outline-offset:2px;border-radius:4px}
  @media(max-width:1023px){.tbl-scroll{display:block;overflow-x:auto}}
  @media(max-width:767px){
    input,select,textarea{font-size:16px!important}
    td input,td select{font-size:13px!important}
    ::-webkit-scrollbar{width:8px}
    .editor-topbar{flex-wrap:wrap;height:auto!important;padding:8px 12px!important}
    .editor-topbar button{min-height:40px}
    .editor-actions{width:100%;justify-content:flex-end;flex-wrap:wrap;gap:8px!important}
    .pasos{padding:10px 12px 8px}
    .pasos .circulo{width:32px;height:32px;font-size:14px}
    .pasos li+li::before{top:15px;right:calc(50% + 18px);width:calc(100% - 36px)}
    .pasos li .nombre,.pasos li .estado{display:none}
    .pasos li.actual .nombre{display:block;white-space:nowrap}
    .revision-fila{flex-wrap:wrap}
    .editor-content{padding:20px 16px 72px!important}
    .upload-actions,.upload-actions-main{flex-direction:column-reverse;align-items:stretch!important;gap:10px!important}
    .upload-actions button{width:100%!important;min-height:48px}
    .nav-bottom{padding:10px 0;gap:8px}
    .nav-bottom .btn-g{padding:8px 14px}
    .nav-bottom-main{gap:8px;flex:1}
    .nav-bottom-main .p{flex:1}
    .nav-bottom .largo{display:none}
    .test-badge{padding:5px 10px!important;font-size:11px!important;left:8px!important;bottom:80px!important}
    .grid2,.grid3{grid-template-columns:1fr!important}
    .dash-table-wrap{display:none!important}
    .dash-cards{display:flex!important}
    .dash-solo-ancho{display:none!important}
  }
  /* Pantalla de Inicio: textos y botones grandes, una acción clara por expediente */
  .btn-g{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:10px 22px;border-radius:9px;
    border:2px solid ${C.accent};background:${C.white};color:${C.accent};font:700 16px 'DM Sans',sans-serif;cursor:pointer;text-align:center}
  .btn-g:hover{background:${C.accentLight}}
  .btn-g.p{background:${C.accent};color:#fff}
  .btn-g.p:hover{background:#85191D}
  .btn-g.n{background:${C.tag};border-color:${C.tag};color:${C.ink}}
  .btn-g.n:hover{border-color:${C.muted}}
  .dash-top{background:${C.sidebar};color:#fff;padding:10px 24px;display:flex;align-items:center;gap:10px;flex-wrap:wrap}
  .dash-top button{background:rgba(255,255,255,.12);border:none;border-radius:9px;color:#fff;min-height:44px;padding:8px 16px;
    font:600 15px 'DM Sans',sans-serif;cursor:pointer;display:inline-flex;align-items:center;gap:7px}
  .dash-top button:hover{background:rgba(255,255,255,.22)}
  .dash-top .marca-inicio{background:none;padding:0;min-height:44px;text-align:left}
  .dash-top .marca-inicio:hover{background:none}
  .dash-top nav{display:flex;gap:6px;margin-left:18px}
  .dash-top nav button{background:none}
  .dash-top nav button:hover{background:rgba(255,255,255,.14)}
  .dash-top nav button[aria-current=page]{background:#fff;color:${C.ink}}
  /* Menú de abajo, solo en móvil: siempre a mano del pulgar. */
  .barra-movil{display:none}
  /* Anterior y Siguiente se quedan a la vista al pie, por larga que sea la sección. */
  .nav-bottom{position:sticky;bottom:0;z-index:20;background:${C.bg};padding:12px 0;margin-top:32px;margin-bottom:24px;border-top:1px solid ${C.border};
    display:flex;justify-content:space-between;align-items:center;gap:10px}
  .nav-bottom-main{display:flex;gap:10px}
  .dash-mail{font-size:14px;color:rgba(255,255,255,.75);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
  .dash-main{max-width:1180px;width:100%;margin:0 auto;padding:28px 24px 80px}
  .dash-head{display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap;margin-bottom:22px}
  .dash-hero{display:flex;gap:16px;flex-wrap:wrap;margin-bottom:26px}
  .dash-sigue{flex:3 1 420px;min-width:0;background:${C.white};border:1px solid ${C.border};border-left:6px solid ${C.accent};border-radius:10px;
    padding:20px 24px;display:flex;align-items:center;justify-content:space-between;gap:18px;flex-wrap:wrap}
  .dash-tiempo{flex:1 1 240px;min-width:0;background:${C.greenBg};border:1px solid #BFE5D2;border-radius:10px;padding:20px 24px}
  .solo-movil{display:none!important}
  .partida-card{border:1px solid ${C.border};border-radius:10px;padding:14px;margin-bottom:10px;background:${C.white}}
  .partida-card label{display:block;font-size:14px;color:${C.muted};font-weight:600}
  .partida-card input:not([type=checkbox]),.partida-card select{width:100%;min-height:44px;padding:8px 10px;margin-top:4px;border:1px solid ${C.border};border-radius:7px;background:${C.white};font-size:16px}
  .partida-card label.casilla{display:flex;align-items:center;gap:10px;min-height:44px;color:${C.ink};font-size:16px}
  .partida-card input[type=checkbox]{width:22px;height:22px;flex-shrink:0}
  .pie-chip{min-height:40px;padding:6px 12px;border-radius:20px;border:1px solid ${C.border};background:${C.white};color:${C.ink};font:600 14px 'DM Sans',sans-serif;cursor:pointer}
  .pie-chip[aria-pressed=true]{background:${C.ink};border-color:${C.ink};color:#fff}
  .origen{display:inline-flex;align-items:center;gap:5px;min-height:32px;padding:2px 0;border:none;background:none;color:${C.plano};font:600 13.5px 'DM Sans',sans-serif;text-align:left;cursor:pointer}
  .dash-filtros{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:14px}
  .dash-buscar{flex:1 1 280px;min-width:0;position:relative}
  .dash-buscar input{width:100%;min-height:48px;padding:10px 14px 10px 44px;border:1.5px solid ${C.muted};border-radius:9px;font-size:16px;background:${C.white}}
  .dash-chip{min-height:44px;padding:8px 16px;border-radius:24px;border:1.5px solid ${C.border};background:${C.white};color:${C.ink};
    font:600 15px 'DM Sans',sans-serif;cursor:pointer;display:inline-flex;align-items:center;gap:7px}
  .dash-chip[aria-pressed=true]{background:${C.ink};border-color:${C.ink};color:#fff}
  .dash-case{background:${C.white};border:1px solid ${C.border};border-radius:10px;padding:16px 18px;display:grid;
    grid-template-columns:48px minmax(0,1fr) 190px 150px 44px;gap:16px;align-items:center;cursor:pointer}
  .dash-case:hover{border-color:${C.muted}}
  .dash-case .btn-g{width:100%;padding:10px 12px}
  .dash-borrar{width:44px;height:44px;border-radius:9px;border:1px solid ${C.border};background:none;color:${C.muted};cursor:pointer;
    display:inline-flex;align-items:center;justify-content:center}
  .dash-borrar:hover{color:${C.red};border-color:${C.red}}
  @media(max-width:899px){
    .dash-case{grid-template-columns:48px minmax(0,1fr) 44px}
    .dash-case .d-estado{grid-column:1/-1;grid-row:2}
    .dash-case .d-accion{grid-column:1/-1;grid-row:3}
    .dash-case .d-borrar{grid-column:3;grid-row:1}
  }
  @media(max-width:767px){
    .solo-movil{display:flex!important}
    .solo-ancho{display:none!important}
    .dash-top{padding:10px 12px}
    .dash-top>button{padding:8px 12px}
    .dash-mail,.dash-top nav{display:none}
    .dash-main{padding:20px 16px 110px}
    .barra-movil{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:50;background:${C.white};border-top:1px solid ${C.border};padding:4px 4px calc(4px + env(safe-area-inset-bottom))}
    .barra-movil button{flex:1 1 0;min-width:0;min-height:58px;background:none;border:none;border-radius:9px;cursor:pointer;color:${C.muted};
      font:600 13.5px 'DM Sans',sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px}
    .barra-movil button[aria-current=page]{color:${C.accent};background:${C.accentLight}}
    .dash-head .btn-g,.dash-sigue .btn-g{width:100%}
    .dash-sigue,.dash-tiempo{padding:18px}
  }
`;

// ─── BASE UI ─────────────────────────────────────────────────────────────────
const Spin = () => <Loader2 size={14} style={{animation:"spin 1s linear infinite",color:C.accent}}/>;
const Lbl  = ({c,req}) => <div style={{fontSize:13,fontWeight:700,color:C.muted,marginBottom:5,letterSpacing:"0.05em",textTransform:"uppercase"}}>{c}{req&&<span style={{color:C.accent}}> *</span>}</div>;

const inpStyle = (dis) => ({
  width:"100%",padding:"9px 12px",border:`1px solid ${C.border}`,borderRadius:9,
  fontSize:16,background:dis?C.bg:C.white,outline:"none",fontFamily:"inherit",
  transition:"border-color .15s",
});

// Ajusta la altura del textarea a su contenido: la caja crece al escribir (o
// cuando la IA rellena el texto) y se encoge al borrar, sin scroll interno.
// Se reajusta también al cambiar el ancho de la ventana, porque el texto
// se reparte en más o menos líneas.
const useAutoGrow = (ref,value) => {
  useEffect(()=>{
    const el = ref.current;
    if(!el) return;
    const fit = () => { el.style.height="auto"; el.style.height=el.scrollHeight+"px"; };
    fit();
    window.addEventListener("resize",fit);
    return ()=>window.removeEventListener("resize",fit);
  },[ref,value]);
};

// Textarea que se adapta al volumen de texto. minRows fija el alto mínimo.
const AutoTextarea = ({value,onChange,minRows=3,disabled,style,inputRef,...rest}) => {
  const ownRef = useRef(null);
  const ref = inputRef||ownRef;
  useAutoGrow(ref,value);
  return (
    <textarea ref={ref} value={value||""} disabled={disabled}
      onChange={e=>onChange(e.target.value)}
      style={{...inpStyle(disabled),lineHeight:1.65,resize:"none",overflowY:"hidden",
        minHeight:`calc(${minRows} * 1.65em + 20px)`,...style}}
      {...rest}/>
  );
};

// Campo tal como lo ha rellenado la IA, sin que el perito lo haya tocado.
const ESTILO_IA = {background:C.blueBg,border:"1px solid #BFDBFE"};
const Inp = ({label,value,onChange,placeholder,type="text",disabled,required,hint,mono,origen,ia}) => (
  <div style={{marginBottom:14}}>
    {label&&<Lbl c={label} req={required}/>}
    <input type={type} value={value||""} onChange={e=>onChange(e.target.value)}
      placeholder={placeholder} disabled={disabled}
      style={{...inpStyle(disabled),...(mono?{fontWeight:600,fontVariantNumeric:"tabular-nums"}:{}),...(ia?ESTILO_IA:{})}}/>
    {hint&&<div style={{fontSize:13,color:C.muted,marginTop:3}}>{hint}</div>}
    {origen}
  </div>
);

const EuroInput = ({label,value,onChange,hint,required,disabled,origen,ia}) => {
  const [focused,setFocused] = useState(false);
  // Se enseña el mismo importe que usa el cálculo.
  const importe = parseCap(value);
  const display = focused?(value||""):(importe>0?fmtE(importe):"");
  return (
    <div style={{marginBottom:14}}>
      {label&&<Lbl c={label} req={required}/>}
      <input type={focused?"number":"text"} value={display}
        onFocus={e=>{setFocused(true);setTimeout(()=>e.target.select(),10)}}
        onBlur={()=>setFocused(false)}
        onChange={e=>onChange(e.target.value)}
        placeholder="0,00 €" disabled={disabled}
        style={{...inpStyle(disabled),fontWeight:!focused&&importe>0?600:400,...(ia?ESTILO_IA:{})}}/>
      {hint&&<div style={{fontSize:13,color:C.muted,marginTop:3}}>{hint}</div>}
      {origen}
    </div>
  );
};

const Sel = ({label,value,onChange,options,required,hint}) => (
  <div style={{marginBottom:14}}>
    {label&&<Lbl c={label} req={required}/>}
    <select value={value||""} onChange={e=>onChange(e.target.value)}
      style={{...inpStyle(false),cursor:"pointer"}}>
      <option value="">Seleccionar…</option>
      {options.map(o=><option key={o.v||o} value={o.v||o}>{o.l||o}</option>)}
    </select>
    {hint&&<div style={{fontSize:13,color:C.muted,marginTop:3}}>{hint}</div>}
  </div>
);

const Txt = ({label,value,onChange,placeholder,rows=4,disabled,hint}) => (
  <div style={{marginBottom:14}}>
    {label&&<Lbl c={label}/>}
    <AutoTextarea value={value} onChange={onChange}
      placeholder={placeholder} minRows={rows} disabled={disabled}/>
    {hint&&<div style={{fontSize:13,color:C.muted,marginTop:3}}>{hint}</div>}
  </div>
);

const Btn = ({onClick,children,primary,ghost,danger,disabled,sm,full,outline}) => (
  <button onClick={onClick} disabled={disabled} style={{
    padding:sm?"6px 14px":"9px 20px",borderRadius:9,
    border:outline?`1.5px solid ${C.accent}`:"none",
    background:disabled?"#E5E0D8":primary?C.accent:danger?C.red:ghost||outline?"transparent":C.tag,
    color:disabled?C.muted:primary||danger?C.white:C.ink,
    fontSize:sm?14:15,fontWeight:600,display:"inline-flex",alignItems:"center",gap:6,
    fontFamily:"inherit",width:full?"100%":"auto",justifyContent:"center",
    cursor:disabled?"not-allowed":"pointer",opacity:disabled?.6:1,transition:"opacity .15s",
  }}>{children}</button>
);

const Card = ({children,s}) => (
  <div style={{background:C.white,border:`1px solid ${C.border}`,borderRadius:10,padding:20,transition:"box-shadow .15s",...s}}>{children}</div>
);

const SecTitle = ({n,paso,label,sub}) => (
  <div style={{marginBottom:22,paddingBottom:12,borderBottom:`2px solid ${C.accent}`}}>
    {paso&&<div style={{fontSize:14,fontWeight:700,color:C.accent,marginBottom:4}}>Paso {paso} de {PASOS.length}{n?` · Sección ${n} del informe`:""}</div>}
    <h2 style={{fontFamily:"'DM Sans',sans-serif",fontSize:28,lineHeight:1.25,fontWeight:600,color:C.ink}}>{label}</h2>
    {sub&&<p style={{fontSize:16.5,color:C.muted,marginTop:4,lineHeight:1.5}}>{sub}</p>}
  </div>
);

// display:flex para poder alinear un icono de Lucide junto al texto del título.
const SectionLabel = ({children}) => (
  <div style={{fontSize:13,fontWeight:700,color:C.accent,textTransform:"uppercase",letterSpacing:".06em",marginBottom:10,marginTop:4,
    display:"flex",alignItems:"center",gap:6,flexWrap:"wrap"}}>{children}</div>
);

const InfoRow = ({label,val}) => (
  <div style={{display:"flex",justifyContent:"space-between",padding:"6px 0",borderBottom:`1px solid ${C.border}`,fontSize:15}}>
    <span style={{color:C.muted}}>{label}</span>
    <span style={{fontWeight:600,color:C.ink,textAlign:"right",maxWidth:"60%"}}>{val||"—"}</span>
  </div>
);

// ─── SISTEMA DE 3 ZONAS (Contexto · Tu trabajo · Resultado) ───────────────────
// Divisor de zona: separa visualmente qué se consulta, qué se rellena y qué
// calcula la app dentro de una misma sección. Zona "resultado" con línea más
// gruesa en C.ink, a juego con la cabecera oscura de ResultZone.
const ZONE_COLOR = {contexto:C.muted, trabajo:C.accent, resultado:C.ink};
const ZoneLabel = ({zone,children}) => (
  <div style={{display:"flex",alignItems:"center",gap:9,margin:"18px 0 9px"}}>
    <span style={{fontSize:12,fontWeight:700,color:ZONE_COLOR[zone],textTransform:"uppercase",
      letterSpacing:".07em",whiteSpace:"nowrap"}}>{children}</span>
    <span style={{flex:1,height:zone==="resultado"?2:1,background:ZONE_COLOR[zone],opacity:zone==="resultado"?1:.4}}/>
  </div>
);

// Tira compacta de datos que el perito solo consulta (vienen del encargo, la
// póliza u otra sección). items: [{k,v,warn}]. onEdit (opcional) muestra un
// enlace "Editar" que el padre usa para desplegar el formulario completo
// debajo — no oculta ningún campo, solo pliega la vista de solo-lectura.
const ContextBar = ({items,onEdit,editing,editLabel}) => (
  <div style={{display:"flex",alignItems:"center",flexWrap:"wrap",border:`1px solid ${C.border}`,
    borderRadius:9,background:C.white,padding:"2px 4px",marginBottom:14}}>
    {items.filter(Boolean).map((it,i)=>(
      <div key={it.k+i} style={{display:"flex",flexDirection:"column",gap:1,padding:"7px 13px",
        borderRight:i<items.filter(Boolean).length-1?`1px solid ${C.border}`:"none"}}>
        <span style={{fontSize:11,fontWeight:700,color:C.muted,textTransform:"uppercase",letterSpacing:".05em"}}>{it.k}</span>
        <span style={{fontVariantNumeric:it.mono!==false?"tabular-nums":"normal",fontWeight:600,fontSize:14.5,
          color:it.warn?C.orange:C.ink}}>{it.v}</span>
      </div>
    ))}
    {onEdit&&<button onClick={onEdit} style={{marginLeft:"auto",fontSize:13,fontWeight:600,color:C.accent,
      background:"none",border:"none",cursor:"pointer",padding:"7px 12px",fontFamily:"inherit",whiteSpace:"nowrap"}}>
      {editing?"Ocultar":editLabel||"Editar"}
    </button>}
  </div>
);

// Envoltorio de la zona de resultado: línea superior gruesa + cabecera oscura
// reutilizada de la tabla del dashboard, para que "esto ya es salida" se lea
// igual en cualquier sección.
const ResultZone = ({children}) => <div>{children}</div>;

// Explica cómo se calcula un valor de la zona de resultado: fórmula general +
// un ejemplo resuelto con los números reales. children = el ejemplo (opcional).
const Formula = ({children}) => (
  <div style={{background:C.blueBg,border:"1px solid #BFDBFE",borderRadius:8,padding:"10px 14px",
    fontSize:13.5,color:C.blue,marginBottom:14,lineHeight:1.6}}>
    {children}
  </div>
);

const ResultTable = ({cols,children}) => (
  <div style={{overflowX:"auto",border:`1px solid ${C.border}`,borderRadius:9,background:C.white}}>
    <table style={{width:"100%",borderCollapse:"collapse",fontSize:14}}>
      <thead><tr>
        {cols.map((h,i)=>(
          <th key={h} style={{background:C.ink,color:"rgba(255,255,255,.85)",fontSize:12,fontWeight:700,
            textTransform:"uppercase",letterSpacing:".04em",padding:"7px 10px",
            textAlign:i===0?"left":"right",whiteSpace:"nowrap"}}>{h}</th>
        ))}
      </tr></thead>
      <tbody>{children}</tbody>
    </table>
  </div>
);

// Etiqueta de origen para texto que el perito no escribió: "Automático" o
// "De la póliza". Se coloca dentro de SectionLabel (que ya es flex).
const AutoBadge = ({children}) => (
  <span style={{marginLeft:"auto",fontSize:11,fontWeight:700,letterSpacing:".04em",padding:"2px 7px",
    borderRadius:5,background:C.planoLight,color:C.plano,textTransform:"none"}}>{children}</span>
);

// ─── ACORDEÓN DE BLOQUES ("Datos del perito") ──────────────────────────────
// Sustituye a Card+SectionLabel en los bloques donde el perito introduce datos.
// Empieza abierto si done=false (algo pendiente) y plegado si done=true (ya
// completo), para que se vea primero lo que falta. Al plegarse se estrecha
// (máx. 600px) y lee como una línea de lista; al abrirse vuelve a ancho
// completo para que quepan los campos de varias columnas.
// `done` tiene tres estados, no dos: true (completo), false (pendiente) y
// "error" (relleno, pero con un dato que no cuadra — ver lib/dominio/alertas.js).
// El tercero se pinta en rojo y arranca abierto, para que no se pueda pasar de
// largo sin verlo.
const Block = ({title,badge,done,summary,children}) => {
  const err = done === "error";
  const ok  = done === true;
  const [open,setOpen] = useState(!ok);
  return (
    <div style={{marginBottom:14}}>
      <div style={{background:C.white,border:`1px solid ${err?C.red:open?"#D8CFC0":C.border}`,borderRadius:10,
        overflow:"hidden",maxWidth:open?"100%":600,transition:"border-color .15s,max-width .18s ease"}}>
        <button onClick={()=>setOpen(o=>!o)} style={{display:"flex",alignItems:"center",gap:10,width:"100%",
          padding:open?"13px 16px":"11px 14px",background:"none",border:"none",cursor:"pointer",textAlign:"left",
          fontFamily:"inherit",transition:"padding .18s ease"}}>
          <span style={{fontSize:open?13.5:12.5,fontWeight:700,color:C.accent,textTransform:"uppercase",
            letterSpacing:".05em",transition:"font-size .18s ease"}}>
            {title}
            {badge&&" "}{badge&&<span style={{display:"inline-block",marginLeft:4,fontSize:10.5,fontWeight:700,letterSpacing:".04em",padding:"2px 7px",
              borderRadius:5,background:C.planoLight,color:C.plano,textTransform:"none"}}>{badge}</span>}
          </span>
          <span style={{marginLeft:"auto",display:"inline-flex",alignItems:"center",gap:4,
            fontSize:open?11:10,fontWeight:700,padding:open?"3px 8px":"2px 7px",borderRadius:20,
            flexShrink:0,whiteSpace:"nowrap",background:err?C.redBg:ok?C.greenBg:C.orangeBg,color:err?C.red:ok?C.green:C.orange}}>
            {err?<AlertTriangle size={10}/>:ok?<Check size={10}/>:<span style={{width:6,height:6,borderRadius:"50%",background:C.orange}}/>}
            {err?"Revisar":ok?"Completo":"Pendiente"}
          </span>
          <ChevronDown size={16} style={{color:C.muted,flexShrink:0,transition:"transform .18s ease",
            transform:open?"rotate(180deg)":"none"}}/>
        </button>
        {open
          ? <div style={{padding:"0 16px 16px"}}>{children}</div>
          : <div style={{padding:"12px 16px 15px",borderTop:`1px solid ${C.border}`,fontSize:13.5,color:C.muted,lineHeight:1.6}}>{summary}</div>}
      </div>
    </div>
  );
};

// Estado (completo/pendiente) de cada bloque "Datos del perito" por sección,
// como array de booleanos — una función pura por sección, reutilizada tanto
// por el prop `done` de cada <Block> como por el semáforo de navegación de la
// topbar (que solo tiene cData, no el estado interno de cada componente de
// sección). Mantenerlas en un solo sitio evita que las dos lecturas diverjan.
const encargoBlockStates = enc => [
  !!(enc.compania&&enc.numReferencia),
  !!(enc.asegurado&&enc.lugarIntervencion),
  parseCap(enc.capitalContinente)>0,
];
// Sección 1: depende del tipo de encargo (Instant Payment solo tiene el texto).
// Ver lib/dominio/bloquesSeccion1.js.
const s1BlockStates = (data,enc) => estadosSeccion1(data,enc);
// E1: un texto que es un error técnico de la IA cuenta como vacío.
const s2BlockStates = (data,enc) => {
  const states = [!!textoSeccion2(data)];
  if(esSiniestroAtmosferico(enc)) states.push(!!data.meteo);
  return states;
};
const s3BlockStates = data => {
  const modoVal = data.modoValoracion||"baremo";
  const docMode = modoVal==="presupuesto"||modoVal==="factura";
  return [
    !!(data.textoRaw||textoSeccion3(data)),
    modoVal==="baremo" ? (data.partidas?.length>0) : (docMode&&!!data.perceptorTipo),
  ];
};
const s4BlockStates = data => [
  !!data.textoIntro,
  !!data.descripcionCobertura,
];

// Aviso en pantalla cuando la IA falla (E1): en lenguaje claro, nunca el
// mensaje técnico de la API, y diciendo que el texto del perito no se ha tocado.
const AvisoIA = ({texto}) => (
  <div role="alert" style={{marginTop:8,background:C.redBg,border:"1px solid #FECACA",borderRadius:7,padding:"8px 12px",fontSize:14,color:C.red,display:"flex",gap:7,alignItems:"flex-start"}}>
    <AlertTriangle size={14} style={{flexShrink:0,marginTop:2}}/><span>{texto}</span>
  </div>
);

// ─── AI VOICE INPUT ───────────────────────────────────────────────────────────
const VoiceBox = ({value,onChange,onImprove,improving,onApply,applied,placeholder,rows=5}) => {
  const [rec,setRec]   = useState(false);
  const recRef         = useRef();
  const supported      = !!(window.SpeechRecognition||window.webkitSpeechRecognition);

  const startRec = () => {
    const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!SR)return;
    const r=new SR(); r.lang="es-ES"; r.continuous=true; r.interimResults=true;
    let final="";
    r.onresult=e=>{let int="";for(let i=e.resultIndex;i<e.results.length;i++){if(e.results[i].isFinal)final+=e.results[i][0].transcript+" ";else int+=e.results[i][0].transcript;}onChange((value||"")+(final||int));};
    r.onend=()=>setRec(false);
    recRef.current=r; r.start(); setRec(true);
  };
  const stopRec = ()=>{recRef.current?.stop();setRec(false);};

  return (
    <div>
      <div style={{position:"relative"}}>
        <AutoTextarea value={value} onChange={onChange}
          placeholder={placeholder} minRows={rows}
          style={{paddingRight:46}}/>
        {supported&&(
          <button onClick={rec?stopRec:startRec} style={{
            position:"absolute",top:10,right:10,background:rec?C.red:C.accent,
            border:"none",borderRadius:"50%",width:30,height:30,cursor:"pointer",
            display:"flex",alignItems:"center",justifyContent:"center",
          }}>
            {rec?<MicOff size={13} style={{color:"#fff"}}/>:<Mic size={13} style={{color:"#fff"}}/>}
          </button>
        )}
      </div>
      {rec&&<div style={{fontSize:13,color:C.red,marginTop:4,display:"flex",alignItems:"center",gap:5}}>
        <span style={{width:6,height:6,borderRadius:"50%",background:C.red,display:"inline-block",animation:"pulse 1s infinite"}}/>
        Grabando — habla con claridad
      </div>}
      <div style={{display:"flex",gap:8,marginTop:8,flexWrap:"wrap"}}>
        {value&&onImprove&&<Btn sm onClick={onImprove} disabled={improving} primary>
          {improving?<><Spin/>Mejorando…</>:<><Sparkles size={12}/>Mejorar</>}
        </Btn>}
        {value&&onApply&&<Btn sm onClick={onApply} outline>
          {applied?<><Check size={12}/>Aplicado</>:<><Check size={12}/>Aplicar al informe</>}
        </Btn>}
      </div>
    </div>
  );
};

// ─── NAV BOTTOM ──────────────────────────────────────────────────────────────
// En móvil se acortan los textos para que quepa todo en una fila.
const NavBottom = ({onPrev,onNext,onSave,saving,saved,prevLabel,nextLabel}) => {
  const siguiente = nextLabel||"Siguiente", corto = siguiente.startsWith("Siguiente:");
  return (
    <div className="nav-bottom">
      {onPrev?<button className="btn-g n" title={prevLabel} onClick={onPrev}><ChevronLeft size={20}/>Anterior</button>:<span/>}
      <div className="nav-bottom-main">
        {onSave&&<button className="btn-g n" onClick={onSave} disabled={saving} aria-label={saving?"Guardando…":saved?"Guardado":"Guardar ahora"}>
          {saving?<Spin/>:saved?<Check size={18} style={{color:C.green}}/>:<Save size={18}/>}
          <span className="largo">{saving?"Guardando…":saved?"Guardado":"Guardar ahora"}</span>
        </button>}
        {onNext&&<button className="btn-g p" onClick={onNext}>
          <span>{corto?<>Siguiente<span className="largo">{siguiente.slice(9)}</span></>:siguiente}</span><ChevronRight size={20}/>
        </button>}
      </div>
    </div>
  );
};

const AvisoCaja = ({tipo,onCerrar,children}) => {
  const [bg,borde,color] = tipo==="error"?[C.redBg,"#FECACA",C.red]:[C.orangeBg,"#FDE68A",C.orange];
  return (
    <div className="aviso-caja" role="alert" style={{background:bg,border:`1px solid ${borde}`,color}}>
      <AlertTriangle size={20} style={{flexShrink:0,marginTop:2}}/>
      <div style={{flex:1,minWidth:0}}>{children}</div>
      {onCerrar&&<button onClick={onCerrar} aria-label="Cerrar aviso" style={{background:"none",border:"none",cursor:"pointer",color:"inherit",padding:4,flexShrink:0}}><X size={18}/></button>}
    </div>
  );
};

// ─── LOGO ─────────────────────────────────────────────────────────────────────
const Logo = () => (
  <div style={{display:"flex",alignItems:"center",gap:9}}>
    <div style={{width:32,height:32,background:`linear-gradient(135deg,${C.accent},#C1494E)`,
      borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
      <Sparkles size={14} style={{color:"#fff"}}/>
    </div>
    <div style={{lineHeight:1}}>
      <div style={{fontFamily:"'DM Sans',sans-serif",fontWeight:700,letterSpacing:"-0.02em",fontSize:18}}>
        <span style={{color:"#fff"}}>PERIT</span><span style={{color:"#C1494E"}}>.IA</span>
      </div>
      <div className="solo-ancho" style={{fontSize:11,color:"rgba(255,255,255,0.4)",letterSpacing:".08em",textTransform:"uppercase"}}>Informes Periciales</div>
    </div>
  </div>
);

// ─── LOGIN / REGISTRO ─────────────────────────────────────────────────────────
const LoginScreen = ({onAuth}) => {
  const [mode,setMode]   = useState('login');
  const [email,setEmail] = useState('');
  const [pass,setPass]   = useState('');
  const [err,setErr]     = useState('');
  const [load,setLoad]   = useState(false);

  const [emailSent,setEmailSent] = useState(false);

  const submit = async () => {
    if(!email||!pass){ setErr('Introduce email y contraseña'); return; }
    if(pass.length < 6){ setErr('La contraseña debe tener mínimo 6 caracteres'); return; }
    setLoad(true); setErr('');
    try {
      const res = mode==='login'
        ? await sbAuth('token?grant_type=password', {email, password:pass})
        : await sbAuth('signup', {email, password:pass});

      // Error explícito de Supabase
      if(res.error || res.error_code) {
        const msg = res.error_description || res.message || res.error || 'Error de acceso';
        setErr(msg === 'Invalid login credentials' ? 'Email o contraseña incorrectos' : msg);
        setLoad(false); return;
      }

      // Signup sin session = confirmación de email requerida
      if(mode==='signup' && !res.access_token) {
        setEmailSent(true); setLoad(false); return;
      }

      const token = res.access_token;
      const user  = res.user || res;
      if(!token) { setErr('No se pudo obtener la sesión. Inténtalo de nuevo.'); setLoad(false); return; }
      // onAuth devuelve un mensaje si la cuenta está desactivada desde el admin.
      const aviso = await onAuth(user, token, res);
      if(aviso) setErr(aviso);
    } catch(e) {
      setErr('Error de conexión con el servidor. Verifica tu conexión.');
    } finally {
      setLoad(false);
    }
  };

  return (
    <div style={{minHeight:'100vh',background:C.bg,backgroundImage:'radial-gradient(circle at 1px 1px, rgba(27,36,48,.06) 1px, transparent 0)',backgroundSize:'22px 22px',display:'flex',alignItems:'center',justifyContent:'center'}}>
      <link rel="stylesheet" href={FONT}/>
      <div style={{width:380,maxWidth:'calc(100vw - 32px)',background:C.white,borderRadius:4,borderTop:`3px solid ${C.accent}`,padding:40,boxShadow:'0 12px 32px rgba(27,36,48,.13)'}}>
        <div style={{textAlign:'center',marginBottom:28}}>
          <div style={{fontFamily:"'DM Sans',sans-serif",fontSize:30,fontWeight:700,color:C.ink,letterSpacing:'-0.02em'}}>
            PERIT<span style={{color:C.accent}}>.IA</span>
          </div>
          <div style={{fontSize:14,color:C.muted,marginTop:4}}>
            {mode==='login'?'Accede a tu cuenta':'Crea tu cuenta'}
          </div>
        </div>

        <div style={{marginBottom:14}}>
          <div style={{fontSize:13,fontWeight:600,color:C.muted,marginBottom:5,textTransform:'uppercase',letterSpacing:'.04em'}}>Email</div>
          <input type="email" value={email} onChange={e=>setEmail(e.target.value)}
            onKeyDown={e=>e.key==='Enter'&&submit()}
            placeholder="perito@ejemplo.com"
            style={inpStyle(false)}/>
        </div>
        <div style={{marginBottom:20}}>
          <div style={{fontSize:13,fontWeight:600,color:C.muted,marginBottom:5,textTransform:'uppercase',letterSpacing:'.04em'}}>Contraseña</div>
          <input type="password" value={pass} onChange={e=>setPass(e.target.value)}
            onKeyDown={e=>e.key==='Enter'&&submit()}
            placeholder="••••••••"
            style={inpStyle(false)}/>
        </div>

        {emailSent&&<div style={{background:C.greenBg,border:'1px solid #A7F3D0',borderRadius:7,padding:'10px 14px',fontSize:15,color:C.green,marginBottom:14,lineHeight:1.6}}>
          <b style={{display:"inline-flex",alignItems:"center",gap:6}}><Mail size={13}/>Revisa tu correo</b><br/>
          Te hemos enviado un email de confirmación a <b>{email}</b>.<br/>
          Confirma tu cuenta y luego <button onClick={()=>{setMode('login');setEmailSent(false);}} style={{background:'none',border:'none',color:C.accent,cursor:'pointer',fontWeight:600,fontSize:15,fontFamily:'inherit',padding:0}}>inicia sesión</button>.
        </div>}

        {err&&<div style={{background:C.redBg,border:'1px solid #FECACA',borderRadius:7,padding:'8px 12px',fontSize:14,color:C.red,marginBottom:14}}>{err}</div>}

        {!emailSent&&<Btn primary full disabled={load} onClick={submit}>
          {load?'Conectando…':mode==='login'?'Entrar':'Crear cuenta'}
        </Btn>}

        <div style={{textAlign:'center',marginTop:16,fontSize:15,color:C.muted}}>
          {mode==='login'?'¿No tienes cuenta? ':'¿Ya tienes cuenta? '}
          <button onClick={()=>{setMode(mode==='login'?'signup':'login');setErr('');}}
            style={{background:'none',border:'none',color:C.accent,cursor:'pointer',fontWeight:600,fontSize:15,fontFamily:'inherit',padding:0}}>
            {mode==='login'?'Regístrate':'Inicia sesión'}
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── DASHBOARD ────────────────────────────────────────────────────────────────
const ESTADO_COLOR = {"En curso":[C.plano,C.planoLight],"Pendiente revisión":[C.orange,C.orangeBg],"Finalizado":[C.green,C.greenBg],"Sin guardar":[C.red,C.redBg]};
const TIPO_LABEL = {PERITACION:"Peritación",INSTANT_PAYMENT:"Instant Payment"};
const fmtUpdated = v => {
  if(!v) return "";
  const d = new Date(v);
  if(isNaN(d)) return "";
  return d.toLocaleDateString("es-ES",{day:"2-digit",month:"2-digit",year:"numeric"})+" "+d.toLocaleTimeString("es-ES",{hour:"2-digit",minute:"2-digit"});
};
const DASH_FILTERS_EMPTY = {asegurado:"",compania:"",numReferencia:"",ramo:"",tipo:"",provincia:"",estado:"",progreso:"",updatedAt:""};

// Nombre llano de cada estado (el valor interno no cambia).
const ESTADO_LABEL = {"En curso":"En curso","Pendiente revisión":"Por revisar","Finalizado":"Terminado","Sin guardar":"Sin guardar"};
const ESTADO_ICONO = {"En curso":FileText,"Pendiente revisión":Eye,"Finalizado":Check,"Sin guardar":AlertTriangle};
const NOMBRE_SECCION = Object.fromEntries(SECCIONES.map(s=>[s.id,s.label]));

// ─── GUÍA DE PRIMER USO ───────────────────────────────────────────────────────
// Ventana con los cuatro pasos. Se abre sola la primera vez y desde «Ayuda».
const GuiaInicio = ({onCerrar}) => (
  <div role="dialog" aria-modal="true" aria-label="Cómo funciona PERIT.IA" style={{position:"fixed",inset:0,background:"rgba(0,0,0,.45)",zIndex:200,display:"flex",alignItems:"center",justifyContent:"center",padding:16}}>
    <div style={{background:C.white,borderRadius:16,maxWidth:560,width:"100%",maxHeight:"90vh",overflowY:"auto",padding:"26px 24px"}}>
      <h2 style={{fontSize:26,fontWeight:600,marginBottom:6}}>Cómo funciona PERIT.IA</h2>
      <p style={{fontSize:17,color:C.muted,marginBottom:16}}>Cuatro pasos y el informe está listo.</p>
      {PASOS_GUIA.map(p=><div key={p.titulo} style={{padding:"12px 0",borderTop:`1px solid ${C.border}`}}>
        <div style={{fontSize:18,fontWeight:700}}>{p.titulo}</div>
        <div style={{fontSize:16.5,color:C.ink,marginTop:3}}>{p.texto}</div>
      </div>)}
      <div style={{textAlign:"right",marginTop:18}}><button className="btn-g p" onClick={onCerrar}>Entendido</button></div>
    </div>
  </div>
);

// ─── COMENTARIOS ─────────────────────────────────────────────────────────────
// El perito cuenta qué falla o qué echa en falta. Se guarda con la pantalla en
// la que estaba, sin datos del expediente.
const MAX_COMENTARIO = 2000;
const VentanaComentario = ({onEnviar,onCerrar}) => {
  const [texto,setTexto] = useState("");
  const [estado,setEstado] = useState("idle"); // idle | enviando | ok | error
  const enviar = async () => { setEstado("enviando"); setEstado(await onEnviar(texto.trim())?"ok":"error"); };
  return <div role="dialog" aria-modal="true" aria-label="Enviar un comentario" style={{position:"fixed",inset:0,background:"rgba(0,0,0,.45)",zIndex:200,display:"flex",alignItems:"center",justifyContent:"center",padding:16}}>
    <div style={{background:C.white,borderRadius:16,maxWidth:560,width:"100%",maxHeight:"90vh",overflowY:"auto",padding:"26px 24px"}}>
      {estado==="ok"?<>
        <h2 role="status" style={{fontSize:26,fontWeight:600,marginBottom:6}}>Gracias, lo hemos recibido</h2>
        <p style={{fontSize:17,color:C.muted,marginBottom:18}}>Tu comentario nos ayuda a mejorar PERIT.IA.</p>
        <div style={{textAlign:"right"}}><button className="btn-g p" onClick={onCerrar}>Cerrar</button></div>
      </>:<>
        <h2 style={{fontSize:26,fontWeight:600,marginBottom:6}}>¿Qué mejorarías?</h2>
        <p style={{fontSize:17,color:C.muted,marginBottom:14}}>Cuéntanos qué falla o qué echas en falta. No escribas datos de tus clientes.</p>
        <textarea autoFocus aria-label="Tu comentario" value={texto} onChange={e=>setTexto(e.target.value)} maxLength={MAX_COMENTARIO} rows={6} style={{...inpStyle(false),resize:"vertical",lineHeight:1.5}}/>
        {estado==="error"&&<div role="alert" style={{color:C.red,fontSize:16,marginTop:10}}>No se ha podido enviar. Tu texto sigue aquí: inténtalo de nuevo.</div>}
        <div style={{display:"flex",gap:10,justifyContent:"flex-end",flexWrap:"wrap",marginTop:16}}>
          <button className="btn-g n" onClick={onCerrar}>Cancelar</button>
          <button className="btn-g p" onClick={enviar} disabled={!texto.trim()||estado==="enviando"} style={{opacity:texto.trim()?1:.5}}>{estado==="enviando"?"Enviando…":"Enviar"}</button>
        </div>
      </>}
    </div>
  </div>;
};

// ─── CABECERA Y MENÚ ─────────────────────────────────────────────────────────
// La misma en todas las pantallas menos el editor (que lleva sus pasos) y Admin.
//   nav: { inicio, nuevo, perfil, comentar (o null), admin (o null), salir }
const Cabecera = ({actual,nav,user}) => {
  const [guia,setGuia] = useState(()=>actual==="dashboard"&&typeof window!=="undefined"&&guiaPendiente(window.localStorage,user?.id));
  const cerrarGuia = () => { marcarGuiaVista(window.localStorage,user?.id); setGuia(false); };
  const enlace = (vista,texto,Icono,ir,tam) => <button onClick={ir} aria-current={actual===vista?"page":undefined}><Icono size={tam}/>{texto}</button>;
  return <>
    <header className="dash-top">
      <button className="marca-inicio" onClick={nav.inicio} aria-label="PERIT.IA, ir a Inicio"><Logo/></button>
      <nav aria-label="Menú principal">
        {enlace("dashboard","Inicio",Home,nav.inicio,17)}
        {enlace("perfil","Mi perfil",User,nav.perfil,17)}
        {enlace("ayuda","Ayuda",HelpCircle,()=>setGuia(true),17)}
        {nav.comentar&&enlace("comentar","Comentarios",MessageSquare,nav.comentar,17)}
      </nav>
      <div style={{flex:1}}/>
      <span className="dash-mail">{user?.email}</span>
      {nav.admin&&<button onClick={nav.admin}><Shield size={16}/>Admin</button>}
      <button onClick={nav.salir}>Salir</button>
    </header>
    <nav className="barra-movil" aria-label="Menú principal">
      {enlace("dashboard","Inicio",Home,nav.inicio,22)}
      {enlace("upload","Nuevo",Plus,nav.nuevo,22)}
      {enlace("perfil","Mi perfil",User,nav.perfil,22)}
      {enlace("ayuda","Ayuda",HelpCircle,()=>setGuia(true),22)}
      {nav.comentar&&enlace("comentar","Opinar",MessageSquare,nav.comentar,22)}
    </nav>
    {guia&&<GuiaInicio onCerrar={cerrarGuia}/>}
  </>;
};

// ─── MI PERFIL ────────────────────────────────────────────────────────────────
// Nombre, teléfono y DNI del perito: salen en la firma de cada informe. Son las
// mismas columnas de `perfiles` que ya se usan al exportar. Logo y firma solo se
// ofrecen si la base de datos tiene sus columnas (`imagenes` distinto de null).
// Logo y firma: la foto se reduce y pasa a PNG antes de guardarla.
const prepararImagenPerito = async archivo => {
  const url = URL.createObjectURL(archivo);
  try {
    const img = await new Promise((ok,ko)=>{ const i=new window.Image(); i.onload=()=>ok(i); i.onerror=ko; i.src=url; });
    for(const lado of LADOS_IMAGEN){
      const {ancho,alto} = medidasFoto(img.naturalWidth,img.naturalHeight,lado);
      const lienzo = document.createElement("canvas"); lienzo.width=Math.max(1,ancho); lienzo.height=Math.max(1,alto);
      lienzo.getContext("2d").drawImage(img,0,0,lienzo.width,lienzo.height);
      const png = imagenValida(lienzo.toDataURL("image/png"));
      if(png) return png;
    }
    return "";
  } catch { return ""; }
  finally { URL.revokeObjectURL(url); }
};
const ImagenPerito = ({titulo,ayuda,valor,onCambio}) => {
  const ref = useRef();
  const [err,setErr] = useState("");
  const elegir = async e => {
    const f = e.target.files?.[0]; e.target.value="";
    if(!f) return;
    const png = await prepararImagenPerito(f);
    if(png){ setErr(""); onCambio(png); } else setErr("No se ha podido leer esa imagen. Prueba con una foto o un archivo JPG o PNG.");
  };
  return <div style={{marginBottom:18}}>
    <Lbl c={titulo}/>
    <div style={{fontSize:15,color:C.muted,marginBottom:8}}>{ayuda}</div>
    {valor&&<div style={{border:`1px solid ${C.border}`,borderRadius:9,background:C.white,padding:12,marginBottom:10,textAlign:"center"}}><img src={valor} alt={`${titulo} guardada en el perfil`} style={{maxWidth:"100%",maxHeight:110}}/></div>}
    <input ref={ref} type="file" accept="image/*" aria-label={`Elegir ${titulo.toLowerCase()}`} onChange={elegir} style={{display:"none"}}/>
    <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
      <button type="button" className="btn-g" onClick={()=>ref.current?.click()}><Upload size={18}/>{valor?"Cambiar":"Elegir imagen"}</button>
      {valor&&<button type="button" className="btn-g n" onClick={()=>onCambio("")}><Trash2 size={18}/>Quitar</button>}
    </div>
    {err&&<div role="alert" style={{color:C.red,fontSize:15,marginTop:6}}>{err}</div>}
  </div>;
};

const PerfilPerito = ({perfil,imagenes,gabinete,userId,email,onGuardar,nav,onBloqueo}) => {
  const ini = peritoDesdePerfil(perfil);
  const [nombre,setNombre]     = useState(ini.nombre);
  const [telefono,setTelefono] = useState(ini.telefono);
  const [dni,setDni]           = useState(ini.dni);
  const [gabNombre,setGabNombre] = useState(gabinete?.nombre||"");
  const [gabDir,setGabDir]     = useState(gabinete?.direccion||"");
  const gab = {nombre:gabNombre,direccion:gabDir};
  const [firma,setFirma]       = useState(imagenes?.firma||"");
  const [logo,setLogo]         = useState(imagenes?.logo||"");
  const [estado,setEstado]     = useState("idle"); // idle | guardando | ok | error
  const avisos = avisosPerfil({nombre,telefono,dni});
  const [intentado,setIntentado] = useState(false);
  const sinGuardar = estado!=="ok"&&(nombre!==ini.nombre||telefono!==ini.telefono||dni!==ini.dni||Object.keys(cambiosImagenes(imagenes,{firma,logo})).length>0||Object.keys(cambiosGabinete(gabinete,gab)).length>0);
  useEffect(()=>{ onBloqueo(sinGuardar?"Hay cambios sin guardar en tu perfil. ¿Salir sin guardarlos?":null); return ()=>onBloqueo(null); },[sinGuardar]);
  const guardar = async () => {
    setIntentado(true);
    if(avisos.nombre||avisos.telefono||avisos.dni) return;
    setEstado("guardando");
    setEstado(await onGuardar({nombre,telefono,dni},{firma,logo},gab)?"ok":"error");
  };
  const campo = (k,etq,val,set,ph,max) => <div style={{marginBottom:14}}>
    <Lbl c={etq}/>
    <input aria-label={etq} value={val} onChange={e=>{set(e.target.value);setEstado("idle");}} placeholder={ph} maxLength={max} style={inpStyle(false)}/>
    {intentado&&avisos[k]&&<div style={{color:C.red,fontSize:15,marginTop:4}}>{avisos[k]}</div>}
  </div>;
  return (
    <div className="pantalla">
      <Cabecera actual="perfil" nav={nav} user={{id:userId,email}}/>
      <main className="dash-main" style={{maxWidth:640}}>
        <h1 style={{fontSize:30,fontWeight:600,marginBottom:4}}>Mi perfil</h1>
        <p style={{color:C.muted,fontSize:17,marginBottom:16}}>Estos datos salen en tus informes. Los rellenas una vez.</p>
        <Card>
          {campo("nombre","Nombre completo",nombre,setNombre,"Nombre y apellidos")}
          {campo("telefono","Teléfono",telefono,setTelefono,"Ej: 93 118 51 38")}
          {campo("dni","DNI o NIF",dni,setDni,"Ej: 12345678Z")}
          {gabinete&&<>
            {campo("gabinete","Nombre de tu gabinete",gabNombre,setGabNombre,"Sale en la cabecera de cada página",MAX_NOMBRE)}
            {campo("gabineteDir","Dirección y teléfono del gabinete",gabDir,setGabDir,"Salen al pie de cada página del PDF",MAX_DIRECCION)}
          </>}
          {imagenes&&<>
            <ImagenPerito titulo="Tu firma" ayuda="Firma en un papel blanco, hazle una foto y recórtala para que solo se vea la firma." valor={firma} onCambio={v=>{setFirma(v);setEstado("idle");}}/>
            <ImagenPerito titulo="Tu logo" ayuda="Sale arriba en la primera página del informe. Si no tienes, déjalo vacío." valor={logo} onCambio={v=>{setLogo(v);setEstado("idle");}}/>
          </>}
          <div style={{fontSize:15,color:C.muted,marginBottom:14}}>Correo de acceso: {email||"—"}</div>
          <button className="btn-g p" onClick={guardar} disabled={estado==="guardando"}>{estado==="guardando"?"Guardando…":"Guardar"}</button>
          {estado==="ok"&&<div role="status" style={{color:C.green,fontSize:16,marginTop:10}}>Guardado. Saldrá en tus próximos informes.</div>}
          {estado==="error"&&<div role="alert" style={{color:C.red,fontSize:16,marginTop:10}}>No se ha podido guardar. Inténtalo de nuevo.</div>}
        </Card>
      </main>
    </div>
  );
};

const Dashboard = ({cases,aviso,onCerrarAviso,onNew,onOpen,onDelete,user,perfil,loading,nav,memoria}) => {
  const [,refrescarFotos] = useState(0);
  useEffect(()=>colaFotos.escuchar(()=>refrescarFotos(n=>n+1)),[]);
  const [dashView,setDashView] = useState(memoria.dashView||"tarjetas");
  const [busqueda,setBusqueda] = useState(memoria.busqueda||"");
  const [filters,setFilters] = useState(memoria.filters||DASH_FILTERS_EMPTY);
  const [sortCol,setSortCol] = useState(memoria.sortCol||null);
  const [sortDir,setSortDir] = useState(memoria.sortDir||"asc");
  // Al volver de un informe, la lista sigue como se dejó: búsqueda, filtros y altura.
  Object.assign(memoria,{dashView,busqueda,filters,sortCol,sortDir});
  useLayoutEffect(()=>{
    window.scrollTo(0,memoria.altura||0);
    const h = () => { memoria.altura = window.scrollY; };
    window.addEventListener("scroll",h,{passive:true});
    return ()=>window.removeEventListener("scroll",h);
  },[]);
  const [mobileFiltersOpen,setMobileFiltersOpen] = useState(false);
  const setF = (k,v) => setFilters(p=>({...p,[k]:v}));
  const toggleSort = col => { if(sortCol===col) setSortDir(d=>d==="asc"?"desc":"asc"); else { setSortCol(col); setSortDir("asc"); } };

  const rows = masRecientePrimero(cases).map(cas=>{
    const e=cas.encargo||{};
    const hechas=seccionesHechas(cas);
    const done=hechas.filter(Boolean).length;
    const estado=estadoExpediente(cas);
    return {cas,e,done,hechas,estado};
  });
  const compOptions = [...new Set(rows.map(r=>r.e.compania).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"es"));
  const ramoOptions = [...new Set(rows.map(r=>r.e.ramo).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"es"));
  const tipoOptions = [...new Set(rows.map(r=>r.e.tipoEncargo).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"es"));

  const filtered = rows.filter(r=>{
    const f=filters;
    if(!coincideBusqueda(r.cas,busqueda)) return false;
    if(f.asegurado && !(r.e.asegurado||"").toLowerCase().includes(f.asegurado.toLowerCase())) return false;
    if(f.compania && r.e.compania!==f.compania) return false;
    if(f.numReferencia && !(r.e.numReferencia||"").toLowerCase().includes(f.numReferencia.toLowerCase())) return false;
    if(f.ramo && r.e.ramo!==f.ramo) return false;
    if(f.tipo && r.e.tipoEncargo!==f.tipo) return false;
    if(f.provincia && !(r.e.provincia||"").toLowerCase().includes(f.provincia.toLowerCase())) return false;
    if(f.estado && r.estado!==f.estado) return false;
    if(f.progreso && `${r.done}/4`!==f.progreso) return false;
    if(f.updatedAt && !fmtUpdated(r.cas.updatedAt).toLowerCase().includes(f.updatedAt.toLowerCase())) return false;
    return true;
  });
  const sortGetters = {
    asegurado:r=>r.e.asegurado||"", compania:r=>r.e.compania||"", numReferencia:r=>r.e.numReferencia||"",
    ramo:r=>r.e.ramo||"", tipo:r=>r.e.tipoEncargo||"", provincia:r=>r.e.provincia||"",
    estado:r=>r.estado||"", progreso:r=>r.done, updatedAt:r=>r.cas.updatedAt||"",
  };
  const sorted = sortCol ? [...filtered].sort((a,b)=>{
    const av=sortGetters[sortCol](a), bv=sortGetters[sortCol](b);
    const cmp = typeof av==="number"&&typeof bv==="number" ? av-bv : String(av).localeCompare(String(bv),"es");
    return sortDir==="asc"?cmp:-cmp;
  }) : filtered;
  const filtersActive = Object.values(filters).some(Boolean);
  // El estado se elige con los botones de la vista principal: no cuenta como «más filtros».
  const activeFilterCount = Object.entries(filters).filter(([k,v])=>v&&k!=="estado").length;
  const porEstado = est => rows.filter(r=>r.estado===est).length;
  const enMarcha = expedienteParaContinuar(cases);
  const pasoEnMarcha = enMarcha&&siguientePaso(enMarcha);
  const tiempo = tiempoMedioTerminados(cases);
  const abrir = cas => onOpen(cas, siguientePaso(cas).seccion);
  const borrar = (ev,cas) => { ev.stopPropagation(); if(confirm("¿Eliminar este encargo?")) onDelete(cas.id); };
  const quitarFiltros = () => { setFilters(DASH_FILTERS_EMPTY); setBusqueda(""); };

  const SortTh = ({col,label,align}) => (
    <th onClick={()=>toggleSort(col)} style={{padding:"8px 10px",textAlign:align||"left",color:"rgba(255,255,255,.85)",
      fontWeight:700,fontSize:12.5,textTransform:"uppercase",letterSpacing:".04em",cursor:"pointer",whiteSpace:"nowrap",userSelect:"none"}}>
      {label} <span style={{opacity:sortCol===col?1:.3,fontSize:11}}>{sortCol===col?(sortDir==="asc"?"▲":"▼"):"▲"}</span>
    </th>
  );
  const FilterTd = ({children}) => <td style={{padding:"5px 8px",background:C.white,borderBottom:`2px solid ${C.border}`}}>{children}</td>;
  const filterInpStyle = {width:"100%",padding:"5px 7px",border:`1px solid ${C.border}`,borderRadius:6,fontSize:13.5,fontFamily:"inherit",outline:"none"};

  return (
    <div className="pantalla">
      <Cabecera actual="dashboard" nav={nav} user={user}/>

      <main className="dash-main">
          {aviso&&<AvisoCaja tipo="error" onCerrar={onCerrarAviso}>{aviso}</AvisoCaja>}
          <div className="dash-head">
            <div>
              <h1 style={{fontSize:30,fontWeight:600,color:C.ink,lineHeight:1.2}}>{saludo(perfil?.nombre,new Date().getHours())}</h1>
              <p style={{color:C.muted,fontSize:17,marginTop:4}}>{cases.length} expediente{cases.length!==1?"s":""}{porEstado("Pendiente revisión")>0&&` · ${porEstado("Pendiente revisión")} por revisar`}</p>
            </div>
            {cases.length>0&&<button className="btn-g p" onClick={onNew}><Plus size={20}/>Nuevo encargo</button>}
          </div>
          {loading&&<div style={{textAlign:"center",padding:40,color:C.muted,fontSize:17}}>Cargando encargos…</div>}
          {!loading&&cases.length===0&&
            <Card s={{textAlign:"center",padding:"48px 24px"}}>
              <Building2 size={48} style={{color:C.muted,marginBottom:14}}/>
              <h2 style={{fontSize:24,fontWeight:600,marginBottom:8}}>Sin encargos todavía</h2>
              <p style={{color:C.muted,fontSize:17,marginBottom:20}}>Sube el PDF del encargo para comenzar</p>
              <button className="btn-g p" onClick={onNew}><Plus size={20}/>Crear primer encargo</button>
            </Card>
          }

          {!loading&&(enMarcha||tiempo)&&<div className="dash-hero">
            {enMarcha&&<section className="dash-sigue">
              <div style={{flex:"1 1 260px",minWidth:0}}>
                <div style={{fontSize:14,fontWeight:700,color:C.accent}}>Continúa donde lo dejaste</div>
                <h2 style={{fontSize:22,fontWeight:600,margin:"4px 0",overflowWrap:"anywhere"}}>{enMarcha.encargo?.asegurado||"Sin asegurado"}</h2>
                <p style={{fontSize:16,color:C.muted}}>{pasoEnMarcha.seccion==="informe"?"Ya puedes revisar el informe":<>Sigue por: <b style={{color:C.ink}}>{NOMBRE_SECCION[pasoEnMarcha.seccion]}</b></>}</p>
              </div>
              <button className="btn-g p" onClick={()=>abrir(enMarcha)}>{pasoEnMarcha.accion}<ChevronRight size={20}/></button>
            </section>}
            {tiempo&&<section className="dash-tiempo">
              <div style={{fontSize:14,fontWeight:700,color:C.green,display:"flex",alignItems:"center",gap:7}}><Clock size={16}/>Tiempo medio por informe</div>
              <div style={{fontSize:30,fontWeight:700,color:C.green,fontVariantNumeric:"tabular-nums",margin:"2px 0"}}>{formatoDuracion(tiempo.segundos)}</div>
              <p style={{fontSize:15,color:C.ink}}>de trabajo, en {tiempo.informes} informe{tiempo.informes!==1?"s":""} terminado{tiempo.informes!==1?"s":""}</p>
            </section>}
          </div>}

          {!loading&&cases.length>0&&<div className="dash-filtros">
            <div className="dash-buscar">
              <Search size={20} style={{position:"absolute",left:14,top:"50%",transform:"translateY(-50%)",color:C.muted,pointerEvents:"none"}}/>
              <input type="search" aria-label="Buscar expediente" placeholder="Nombre, referencia o compañía" value={busqueda} onChange={ev=>setBusqueda(ev.target.value)}/>
            </div>
            {["","Pendiente revisión","En curso","Finalizado","Sin guardar"].filter(est=>est!=="Sin guardar"||porEstado(est)>0||filters.estado===est).map(est=>(
              <button key={est} className="dash-chip" aria-pressed={filters.estado===est} onClick={()=>setF("estado",est)}>
                {est?ESTADO_LABEL[est]:"Todos"} <span style={{fontVariantNumeric:"tabular-nums",opacity:.75}}>{est?porEstado(est):cases.length}</span>
              </button>
            ))}
            <button className="dash-chip" onClick={()=>setMobileFiltersOpen(true)}><List size={16}/>Más filtros{activeFilterCount>0&&` (${activeFilterCount})`}</button>
            <button className="dash-chip dash-solo-ancho" onClick={()=>setDashView(v=>v==="tabla"?"tarjetas":"tabla")}>{dashView==="tabla"?"Ver como tarjetas":"Ver como tabla"}</button>
          </div>}

          {/* VISTA TABLA (oculta en móvil vía CSS) */}
          {!loading&&cases.length>0&&<div className="dash-table-wrap" style={{display:dashView==="tabla"?"block":"none"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
              <span style={{fontSize:14,color:C.muted}}>Mostrando <b style={{color:C.ink}}>{sorted.length}</b> de <b style={{color:C.ink}}>{cases.length}</b> expedientes</span>
              {(filtersActive||busqueda)&&<button onClick={quitarFiltros}
                style={{background:"none",border:`1px solid ${C.border}`,borderRadius:7,padding:"4px 11px",cursor:"pointer",
                  color:C.accent,fontSize:13,fontWeight:600,fontFamily:"inherit"}}>Limpiar filtros</button>}
            </div>
            <div style={{overflowX:"auto",border:`1px solid ${C.border}`,borderRadius:10}}>
              <table style={{width:"100%",borderCollapse:"collapse",fontSize:14,minWidth:1100,background:C.white}}>
                <thead>
                  <tr style={{background:C.ink}}>
                    <SortTh col="asegurado" label="Asegurado"/>
                    <SortTh col="compania" label="Compañía"/>
                    <SortTh col="numReferencia" label="Nº Referencia"/>
                    <SortTh col="ramo" label="Ramo"/>
                    <SortTh col="tipo" label="Tipo"/>
                    <SortTh col="provincia" label="Provincia"/>
                    <SortTh col="estado" label="Estado"/>
                    <SortTh col="progreso" label="Progreso" align="center"/>
                    <SortTh col="updatedAt" label="Últ. modificación"/>
                    <th style={{width:70}}/>
                  </tr>
                  <tr>
                    <FilterTd><input style={filterInpStyle} placeholder="Filtrar…" value={filters.asegurado} onChange={e=>setF("asegurado",e.target.value)}/></FilterTd>
                    <FilterTd>
                      <select style={{...filterInpStyle,cursor:"pointer"}} value={filters.compania} onChange={e=>setF("compania",e.target.value)}>
                        <option value="">Todas</option>{compOptions.map(o=><option key={o} value={o}>{o}</option>)}
                      </select>
                    </FilterTd>
                    <FilterTd><input style={filterInpStyle} placeholder="Filtrar…" value={filters.numReferencia} onChange={e=>setF("numReferencia",e.target.value)}/></FilterTd>
                    <FilterTd>
                      <select style={{...filterInpStyle,cursor:"pointer"}} value={filters.ramo} onChange={e=>setF("ramo",e.target.value)}>
                        <option value="">Todos</option>{ramoOptions.map(o=><option key={o} value={o}>{o}</option>)}
                      </select>
                    </FilterTd>
                    <FilterTd>
                      <select style={{...filterInpStyle,cursor:"pointer"}} value={filters.tipo} onChange={e=>setF("tipo",e.target.value)}>
                        <option value="">Todos</option>{tipoOptions.map(o=><option key={o} value={o}>{TIPO_LABEL[o]||o}</option>)}
                      </select>
                    </FilterTd>
                    <FilterTd><input style={filterInpStyle} placeholder="Filtrar…" value={filters.provincia} onChange={e=>setF("provincia",e.target.value)}/></FilterTd>
                    <FilterTd>
                      <select style={{...filterInpStyle,cursor:"pointer"}} value={filters.estado} onChange={e=>setF("estado",e.target.value)}>
                        <option value="">Todos</option>{Object.keys(ESTADO_COLOR).map(o=><option key={o} value={o}>{ESTADO_LABEL[o]}</option>)}
                      </select>
                    </FilterTd>
                    <FilterTd>
                      <select style={{...filterInpStyle,cursor:"pointer"}} value={filters.progreso} onChange={e=>setF("progreso",e.target.value)}>
                        <option value="">Todos</option>{["0/4","1/4","2/4","3/4","4/4"].map(o=><option key={o} value={o}>{o}</option>)}
                      </select>
                    </FilterTd>
                    <FilterTd><input style={filterInpStyle} placeholder="Filtrar…" value={filters.updatedAt} onChange={e=>setF("updatedAt",e.target.value)}/></FilterTd>
                    <FilterTd>{null}</FilterTd>
                  </tr>
                </thead>
                <tbody>
                  {sorted.length===0&&<tr><td colSpan={10} style={{padding:24,textAlign:"center",color:C.muted,fontSize:14}}>Ningún expediente coincide con los filtros.</td></tr>}
                  {sorted.map(({cas,e,done,estado},ri)=>{
                    const [ecolor,ebg] = ESTADO_COLOR[estado];
                    return (
                      <tr key={cas.id} onClick={()=>abrir(cas)} style={{cursor:"pointer",borderBottom:`1px solid ${C.border}`,
                          background:ri%2===0?"transparent":"rgba(44,95,107,.03)"}}
                        onMouseEnter={ev=>ev.currentTarget.style.background=C.accentLight}
                        onMouseLeave={ev=>ev.currentTarget.style.background=ri%2===0?"transparent":"rgba(44,95,107,.03)"}>
                        <td style={{padding:"9px 10px",fontWeight:600,color:C.ink,boxShadow:`inset 4px 0 0 ${ecolor}`}}>{e.asegurado||"Sin asegurado"}</td>
                        <td style={{padding:"9px 10px",color:C.ink}}>{normCompania(e.compania)||"—"}</td>
                        <td style={{padding:"9px 10px",fontWeight:600,fontVariantNumeric:"tabular-nums",color:C.ink}}>{e.numReferencia||"—"}</td>
                        <td style={{padding:"9px 10px",color:C.ink}}>{e.ramo||"—"}</td>
                        <td style={{padding:"9px 10px",color:C.ink}}>{TIPO_LABEL[e.tipoEncargo]||e.tipoEncargo||"—"}</td>
                        <td style={{padding:"9px 10px",color:C.ink}}>{e.provincia||"—"}</td>
                        <td style={{padding:"9px 10px"}}>
                          <span style={{background:ebg,color:ecolor,borderRadius:20,padding:"3px 10px",fontSize:13,fontWeight:700,whiteSpace:"nowrap"}}>{ESTADO_LABEL[estado]}</span>
                        </td>
                        <td style={{padding:"9px 10px",textAlign:"center"}}>
                          <span style={{background:C.greenBg,color:C.green,borderRadius:20,padding:"3px 10px",fontSize:13,fontWeight:700}}>{done}/4</span>
                        </td>
                        <td style={{padding:"9px 10px",color:C.muted,fontSize:13,whiteSpace:"nowrap"}}>{fmtUpdated(cas.updatedAt)||"—"}</td>
                        <td style={{padding:"9px 10px",textAlign:"right"}}>
                          <div style={{display:"flex",gap:6,alignItems:"center",justifyContent:"flex-end"}}>
                            {onDelete&&<button onClick={ev=>borrar(ev,cas)}
                              aria-label="Eliminar encargo"
                              style={{background:"none",border:`1px solid ${C.border}`,borderRadius:6,padding:"4px 7px",
                                cursor:"pointer",color:C.muted,fontFamily:"inherit",fontSize:13}}>
                              <Trash2 size={11}/>
                            </button>}
                            <ChevronRight size={14} style={{color:C.muted}}/>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>}

          {/* VISTA TARJETAS (por defecto, y la única en móvil) — misma lista filtrada que la tabla */}
          {!loading&&cases.length>0&&<div className="dash-cards" style={{display:dashView==="tarjetas"?"flex":"none",flexDirection:"column",gap:10}}>
            {sorted.length===0&&<div style={{textAlign:"center",padding:30,color:C.muted,fontSize:17}}>
              <p style={{marginBottom:14}}>Ningún expediente coincide con la búsqueda.</p>
              <button className="btn-g" onClick={quitarFiltros}>Ver todos</button>
            </div>}
            {sorted.map(({cas,e,done,hechas,estado})=>{
              const [ecolor,ebg] = ESTADO_COLOR[estado];
              const Icono = ESTADO_ICONO[estado];
              return (
                <article key={cas.id} className="dash-case" onClick={()=>abrir(cas)}>
                  <div style={{width:48,height:48,background:ebg,color:ecolor,borderRadius:9,display:"flex",alignItems:"center",justifyContent:"center"}}><Icono size={22}/></div>
                  <div style={{minWidth:0}}>
                    <h3 style={{fontWeight:600,fontSize:18,color:C.ink,overflowWrap:"anywhere",lineHeight:1.3}}>{e.asegurado||"Sin asegurado"}</h3>
                    <p style={{fontSize:15,color:C.muted,marginTop:2,overflowWrap:"anywhere"}}>
                      {[normCompania(e.compania),e.ramo].filter(Boolean).join(" · ")||"—"}<br/>
                      <span style={{fontWeight:600,fontVariantNumeric:"tabular-nums",color:C.ink}}>{e.numReferencia||"Sin referencia"}</span>
                    </p>
                  </div>
                  <div className="d-estado">
                    <span style={{background:ebg,color:ecolor,borderRadius:20,padding:"4px 12px",fontSize:14,fontWeight:700,display:"inline-block"}}>{ESTADO_LABEL[estado]}</span>
                    {estado!=="Finalizado"&&<>
                      <div aria-hidden="true" style={{display:"flex",gap:4,margin:"8px 0 4px"}}>{hechas.map((h,i)=><i key={i} style={{flex:1,height:8,borderRadius:4,background:h?C.green:C.border}}/>)}</div>
                      <div style={{fontSize:14,color:C.muted}}>{done} de 4 secciones</div>
                    </>}
                  </div>
                  <div className="d-accion"><button className={estado==="Finalizado"?"btn-g n":"btn-g"} aria-label={`${siguientePaso(cas).accion}: ${e.asegurado||"sin asegurado"}`} onClick={ev=>{ev.stopPropagation();abrir(cas);}}>{siguientePaso(cas).accion}</button>
                    {estado!=="Finalizado"&&<button className="btn-g n solo-movil" style={{marginTop:8}} aria-label={`Fotos: ${e.asegurado||"sin asegurado"}`} onClick={ev=>{ev.stopPropagation();onOpen(cas,"anexos");}}><Camera size={18}/>{colaFotos.lista(cas.id).length>0?`Fotos (${colaFotos.lista(cas.id).length} sin guardar)`:"Fotos"}</button>}
                  </div>
                  {onDelete&&<button className="dash-borrar d-borrar" onClick={ev=>borrar(ev,cas)} aria-label={`Eliminar encargo de ${e.asegurado||"sin asegurado"}`}><Trash2 size={18}/></button>}
                </article>
              );
            })}
          </div>}

          {/* PANEL DE MÁS FILTROS */}
          {mobileFiltersOpen&&<div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.45)",zIndex:200,
              display:"flex",alignItems:"flex-end",justifyContent:"center"}}
            onClick={ev=>{if(ev.target===ev.currentTarget)setMobileFiltersOpen(false);}}>
            <div style={{background:C.white,width:"100%",maxWidth:640,borderRadius:"16px 16px 0 0",maxHeight:"85vh",
                overflowY:"auto",padding:"18px 18px 22px",boxSizing:"border-box"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
                <span style={{fontFamily:"'DM Sans',sans-serif",fontWeight:600,fontSize:20,color:C.ink}}>Filtros</span>
                <button onClick={()=>setMobileFiltersOpen(false)} aria-label="Cerrar filtros"
                  style={{background:"none",border:"none",cursor:"pointer",color:C.muted,padding:4}}><X size={20}/></button>
              </div>
              <Inp label="Asegurado" value={filters.asegurado} onChange={v=>setF("asegurado",v)} placeholder="Filtrar…"/>
              <Sel label="Compañía" value={filters.compania} onChange={v=>setF("compania",v)} options={compOptions}/>
              <Inp label="Nº Referencia" value={filters.numReferencia} onChange={v=>setF("numReferencia",v)} placeholder="Filtrar…" mono/>
              <Sel label="Ramo" value={filters.ramo} onChange={v=>setF("ramo",v)} options={ramoOptions}/>
              <Sel label="Tipo" value={filters.tipo} onChange={v=>setF("tipo",v)} options={tipoOptions.map(o=>({v:o,l:TIPO_LABEL[o]||o}))}/>
              <Inp label="Provincia" value={filters.provincia} onChange={v=>setF("provincia",v)} placeholder="Filtrar…"/>
              <Sel label="Estado" value={filters.estado} onChange={v=>setF("estado",v)} options={Object.keys(ESTADO_COLOR).map(o=>({v:o,l:ESTADO_LABEL[o]}))}/>
              <Sel label="Progreso" value={filters.progreso} onChange={v=>setF("progreso",v)} options={["0/4","1/4","2/4","3/4","4/4"]}/>
              <Inp label="Últ. modificación" value={filters.updatedAt} onChange={v=>setF("updatedAt",v)} placeholder="Filtrar…"/>
              <div style={{display:"flex",gap:10,marginTop:6}}>
                <Btn ghost full onClick={()=>setFilters(DASH_FILTERS_EMPTY)}>Limpiar</Btn>
                <Btn primary full onClick={()=>setMobileFiltersOpen(false)}>Ver resultados ({sorted.length})</Btn>
              </div>
            </div>
          </div>}
      </main>
    </div>
  );
};
// ─── ORIGEN DE CADA DATO ──────────────────────────────────────────────────────
// Los PDF del encargo y la póliza no se guardan (I-10 solo conserva su huella).
// Se tienen a mano mientras la página está abierta; después, el perito puede
// volver a elegirlos y se comprueba con la huella que son los mismos.
const pdfsAbiertos = new Map(); // sha256 → archivo
const abrirPdf = (archivo, pagina) => {
  const url = URL.createObjectURL(archivo);
  window.open(url+(pagina?`#page=${pagina}`:""), "_blank");
  setTimeout(()=>URL.revokeObjectURL(url), 60*1000);
};
const Origen = ({enc,campo}) => {
  const [abierto,setAbierto] = useState(false);
  const [aviso,setAviso] = useState("");
  const [,refrescar] = useState(0);
  const ref = useRef();
  const o = origenDato(enc,campo);
  if(!o) return null;
  const doc = o.documento==="poliza"?"Póliza":"Encargo";
  const sha = o.archivo?.sha256;
  const pdf = sha&&pdfsAbiertos.get(sha);
  const elegir = async f => {
    if(!f) return;
    if(await sha256Hex(await f.arrayBuffer())!==sha){ setAviso(`Ese archivo no es el que leyó la IA (${o.archivo.nombre}).`); return; }
    pdfsAbiertos.set(sha,f); setAviso(""); refrescar(n=>n+1);
  };
  const comprobar = o.estado==="comprobar";
  return (
    <div style={{marginTop:2}}>
      <button type="button" className="origen" aria-expanded={abierto} onClick={()=>setAbierto(a=>!a)} style={comprobar?{color:C.orange}:undefined}>
        {comprobar?<AlertTriangle size={14}/>:<FileText size={14}/>}
        {doc}{o.pagina?`, página ${o.pagina}`:""}{comprobar?" · Compruébalo":o.estado==="cambiado"?" · Lo has cambiado":""}
        <ChevronDown size={14} style={{transform:abierto?"rotate(180deg)":"none"}}/>
      </button>
      {abierto&&<div style={{background:comprobar?C.orangeBg:C.planoLight,borderRadius:7,padding:"10px 12px",fontSize:14,color:C.ink,lineHeight:1.5,overflowWrap:"anywhere"}}>
        <div>«{o.cita}»</div>
        {comprobar&&<div style={{color:C.orange,fontWeight:600,marginTop:4}}>El dato no aparece tal cual en esta frase. Míralo en el PDF.</div>}
        {o.estado==="cambiado"&&<div style={{marginTop:4}}>La IA leyó: <b>{String(o.propuesto)}</b></div>}
        <div style={{color:C.muted,fontSize:13,marginTop:4}}>Página y frase indicadas por la IA{o.archivo?.nombre?` · ${o.archivo.nombre}`:""}</div>
        {pdf
          ?<button type="button" className="origen" onClick={()=>abrirPdf(pdf,o.pagina)}><ExternalLink size={14}/>Ver en el PDF</button>
          :sha&&<><button type="button" className="origen" onClick={()=>ref.current.click()}><Upload size={14}/>Elegir el PDF para verlo</button>
            <input ref={ref} type="file" accept=".pdf" style={{display:"none"}} onChange={e=>{elegir(e.target.files[0]);e.target.value="";}}/></>}
        {aviso&&<div role="alert" style={{color:C.red,fontSize:13}}>{aviso}</div>}
      </div>}
    </div>
  );
};

// ─── DROPZONE ─────────────────────────────────────────────────────────────────
const DropZone = ({titulo,sublabel,icon:Icon,file,onFile,isLoading}) => {
  const ref=useRef(); const [drag,setDrag]=useState(false);
  return (
    <div className={`zona-pdf${file?" lista":""}${drag?" encima":""}`}
      onDragOver={e=>{e.preventDefault();if(!isLoading)setDrag(true)}}
      onDragLeave={()=>setDrag(false)}
      onDrop={e=>{e.preventDefault();setDrag(false);if(!isLoading){const f=e.dataTransfer.files[0];if(f)onFile(f);}}}
      onClick={()=>{if(!isLoading)ref.current.click()}}>
      <div style={{width:64,height:64,borderRadius:"50%",background:file?C.green:C.accentLight,color:file?"#fff":C.accent,display:"flex",alignItems:"center",justifyContent:"center"}}>
        {isLoading?<Loader2 size={30} style={{animation:"spin 1s linear infinite"}}/>:file?<Check size={32}/>:<Icon size={30}/>}
      </div>
      <div style={{fontSize:19,fontWeight:700,color:C.ink}}>{titulo}</div>
      <div style={{fontSize:16,color:file?C.green:C.muted}}>{file?file.name:sublabel}</div>
      <button type="button" className={file?"btn-g n":"btn-g"} disabled={isLoading} aria-label={`${file?"Cambiar":"Elegir"} archivo: ${titulo}`}
        onClick={e=>{e.stopPropagation();ref.current.click();}}>{file?"Cambiar archivo":"Elegir archivo"}</button>
      <input ref={ref} type="file" accept=".pdf" style={{display:"none"}} onClick={e=>e.stopPropagation()} onChange={e=>{if(e.target.files[0])onFile(e.target.files[0]);e.target.value="";}}/>
    </div>
  );
};

// Cabecera de las pantallas de nuevo encargo.
// Límite de tamaño para un PDF enviado a la IA (encargo, póliza, facturas).
// El proxy /api/claude acepta cuerpos de hasta 20 MB; convertir a base64
// infla el tamaño ~33%, así que 14 MB de PDF deja margen suficiente para no
// superar ese límite tras una espera larga sin ningún aviso (DT-22).
const PDF_IA_MAX_SIZE = 14*1024*1024; // 14 MB

// Fecha de visita: la pone el perito, no sale del PDF.
const FechaVisita = ({enc,onChange}) => {
  const documental = normalizarModalidad(enc.modalidadVisita)==="DOCUMENTAL";
  return (
    <div style={{marginBottom:14}}>
      <Lbl c="Fecha de visita"/>
      <input type="date" aria-label="Fecha de visita" value={fechaParaCalendario(enc.fechaVisita)} onChange={e=>onChange(fechaDeCalendario(e.target.value))} style={inpStyle(false)}/>
      {documental&&enc.fechaVisita&&<div style={{fontSize:13,color:C.orange,marginTop:4}}>La modalidad es documental: esta fecha no saldrá en el informe.</div>}
    </div>
  );
};

// ─── LEER ENCARGO Y PÓLIZA CON LA IA ──────────────────────────────────────────
const aBase64 = f => new Promise(r=>{const fr=new FileReader();fr.onload=e=>r(e.target.result.split(",")[1]);fr.readAsDataURL(f);});
const leerEncargoPDF = async (archivo, onTokens) => {
  const b64 = await aBase64(archivo);
  const encPrompt = `Extrae del documento todos los campos y devuelve SOLO este JSON (sin markdown):
{
  "compania": "nombre de la compania aseguradora",
  "numReferencia": "numero de siniestro o referencia",
  "numPoliza": "numero de poliza",
  "ramo": "ramo del seguro",
  "garantia": "coberturas afectadas separadas por coma. Usa nombres comerciales: Atmosféricos, Daños por agua, Incendio, Robo, Daños eléctricos, RC Explotación, RC Locatario",
  "fechaEncargo": "fecha del encargo dd/mm/aaaa",
  "fechaSiniestro": "fecha de ocurrencia dd/mm/aaaa",
  "numExpInterno": "numero de expediente interno",
  "lugarIntervencion": "direccion completa con numero municipio y codigo postal",
  "provincia": "provincia solo el nombre",
  "municipio": "municipio",
  "asegurado": "nombre completo del asegurado o tomador",
  "nifAsegurado": "NIF o CIF del asegurado",
  "causa": "causa del siniestro",
  "descripcionSiniestro": "descripcion completa del siniestro",
  "codigoPostal": "codigo postal del lugar de intervencion (5 digitos)",
  "capitalContinente": "capital asegurado del CONTINENTE EDIFICIO u OBRAS DE REFORMA en euros solo el numero. Busca en tabla de garantias o capitales asegurados. Si no aparece pon 0",
  "capitalContenido": "capital asegurado del CONTENIDO MOBILIARIO o MERCANCIAS en euros solo el numero. Si no aparece pon 0",
  "franquicia": "franquicia general en euros solo el numero. Si no hay pon 0",
  "fechaEfecto": "fecha de efecto o inicio de la poliza en formato dd/mm/aaaa. En encargos AXA aparece como Fecha de efecto en la seccion Poliza al final del documento. Ejemplo: 30/06/2021",
  "tipoEncargo": "INSTANT_PAYMENT si el tipo contiene Instant Payment, PERITACION para cualquier otro tipo",
  "coberturaInferida": "si cobertura afectada vacia deduce de causa: Viento/Pedrisco/Lluvia/Nieve=Atmosféricos Agua/Filtracion=Daños por agua Incendio=Incendio Robo=Robo Electrico=Daños eléctricos sino vacio"
}` + instruccionOrigenes(CAMPOS_ORIGEN_ENCARGO);
  const raw = await callClaude(
    "Eres un extractor experto de documentos periciales y de seguros espanoles. Responde SOLO con JSON valido sin markdown.",
    [{type:"document",source:{type:"base64",media_type:"application/pdf",data:b64}},
     {type:"text",text:encPrompt}],
    onTokens, 4000, "encargo").catch(()=>"{}");
  return raw;
};
const leerPolizaPDF = async (archivo, garantia, onTokens) => {
  const pb64 = await aBase64(archivo);
  const cobEnc = (garantia||"").toUpperCase();
  const polPrompt = "Eres un perito de seguros experto en polizas AXA y similares. Analiza esta poliza y extrae los capitales correctos para el siniestro.\n\nCOBERTURA AFECTADA: " + cobEnc + "\n\nINSTRUCCIONES CRITICAS:\n- La poliza puede tener MULTIPLES valores para el continente (Edificio, Edificio primer riesgo, Obras de reforma...)\n- Para DAGUA, RGEXT, INCEN: usa EDIFICIO PRIMER RIESGO si existe con valor>0. Si no, usa OBRAS DE REFORMA.\n- Para RCEXP, RCLOC: usa el capital de RC, no el de continente.\n- NUNCA sumes los valores, elige UNO solo el mas relevante.\n- Para contenido: usa el capital principal de Mobiliario y maquinaria, NO sublimites.\n- Para 'descripciones': copia el texto EXACTO y literal tal como aparece en la poliza, palabra por palabra, sin resumir ni parafrasear, separando SIEMPRE continente y contenido. Si esa garantia NO tiene cobertura para el continente o para el contenido, copia el texto EXACTO de la clausula de exclusion o \"no cubre\"/\"queda excluido\" tal cual figura en la poliza (no lo inventes ni lo resumas).\n\nDevuelve SOLO este JSON sin markdown:\n{\n  \"capitalContinente\": \"numero en euros sin simbolo. Capital del continente mas relevante para " + cobEnc + ". Si no existe 0\",\n  \"tipoContinente\": \"tipo elegido: Edificio primer riesgo / Obras de reforma / Edificio\",\n  \"capitalContenido\": \"numero en euros. Capital principal mobiliario o contenido. Si no existe 0\",\n  \"franquicia\": \"numero en euros. Franquicia general. Si no hay 0\",\n  \"franquicias\": {\n    \"INCEN\": \"franquicia de la cobertura incendio en euros, solo numero. Si no tiene 0\",\n    \"DAGUA\": \"franquicia danos por agua en euros\",\n    \"RGEXT\": \"franquicia riesgos extensivos en euros\",\n    \"ROBO\": \"franquicia robo en euros\",\n    \"DELEC\": \"franquicia danos electricos en euros\",\n    \"RCEXP\": \"franquicia responsabilidad civil explotacion en euros\",\n    \"RCLOC\": \"franquicia responsabilidad civil locatario en euros\"\n  },\n  \"valorNuevoContinente\": true si el continente se asegura a valor de reposicion a nuevo false si no,\n  \"valorNuevoContenido\": true si el contenido se asegura a valor de reposicion a nuevo false si no,\n  \"depreciacionPoliza\": \"porcentaje de depreciacion que la poliza aplica a los bienes en la valoracion, solo numero. Si no aparece 0\",\n  \"garantiasActivas\": \"coberturas contratadas separadas por coma\",\n  \"condicionesEspeciales\": \"resumen breve de condiciones relevantes para la peritacion\",\n  \"primerRiesgo\": true si el capital continente elegido es a primer riesgo false si es valor total,\n  \"fechaEfecto\": \"fecha de efecto de la poliza en formato dd/mm/aaaa. Busca en primera pagina o datos del contrato. Ejemplo: 30/06/2021\",\n  \"productoContratado\": \"nombre comercial del producto o modalidad contratada, ej: Multirriesgo Empresa, Hogar Plus, Comercios\",\n  \"todosCapitalesContinente\": \"lista de TODOS los valores de continente: Edificio:0 / Edificio PR:6000 / Obras reforma:1388139\",\n  \"umbralLluvia\": \"litros/m2/hora minimos lluvia segun poliza ej 40\",\n  \"umbralViento\": \"kmh minimos viento segun poliza ej 80\",\n  \"tipoVivienda\": \"tipo de vivienda del apartado descripcion de la vivienda asegurada, ej: Piso, Chalet, Unifamiliar aislada. Vacio si no aparece\",\n  \"usoVivienda\": \"uso de la vivienda del apartado descripcion, ej: Habitual, Segunda residencia, Arrendamiento. Vacio si no aparece\",\n  \"ubicacionVivienda\": \"direccion o ubicacion exacta del riesgo del apartado descripcion de la vivienda asegurada. Vacio si no aparece\",\n  \"calidadPóliza\": \"calidad de los acabados si aparece en la poliza: Básica, Media o Alta. Vacio si no aparece\",\n  \"descripciones\": {\n    \"INCEN\": {\"continente\":\"texto EXACTO y literal de la poliza sobre cobertura de incendio en el CONTINENTE/edificio, o el texto EXACTO de exclusion/no cubre si no la tiene\",\"contenido\":\"texto EXACTO y literal de la poliza sobre cobertura de incendio en el CONTENIDO/mobiliario, o el texto EXACTO de exclusion/no cubre si no la tiene\"},\n    \"DAGUA\": {\"continente\":\"idem para danos por agua, continente\",\"contenido\":\"idem para danos por agua, contenido\"},\n    \"RCEXP\": {\"continente\":\"idem para RC explotacion, continente\",\"contenido\":\"idem para RC explotacion, contenido\"},\n    \"RGEXT\": {\"continente\":\"idem para riesgos extensivos, continente\",\"contenido\":\"idem para riesgos extensivos, contenido\"},\n    \"ROBO\": {\"continente\":\"idem para robo, continente\",\"contenido\":\"idem para robo, contenido\"},\n    \"DELEC\": {\"continente\":\"idem para danos electricos, continente\",\"contenido\":\"idem para danos electricos, contenido\"},\n    \"RCLOC\": {\"continente\":\"idem para RC locatario, continente\",\"contenido\":\"idem para RC locatario, contenido\"}\n  }\n}" + instruccionOrigenes(CAMPOS_ORIGEN_POLIZA);
  // 8500 tokens: el JSON de la poliza incluye el texto literal de cada
  // cobertura ("descripciones"), que es largo. Con un limite mas ajustado la
  // respuesta se cortaba a medias, el JSON quedaba invalido y se descartaban
  // TODOS los datos de la poliza en silencio.
  const praw = await callClaude(
    "Eres un extractor experto de polizas de seguro empresariales espanolas, especialmente AXA Multirriesgo Empresa. Responde SOLO con JSON valido sin markdown.",
    [{type:"document",source:{type:"base64",media_type:"application/pdf",data:pb64}},
     {type:"text",text:polPrompt}],
    onTokens, 8500, "poliza"
  ).catch(()=>"{}");
  return praw;
};

// ─── UPLOAD ENCARGO ───────────────────────────────────────────────────────────
const UploadEncargo = ({onDone,onTokens,nav,user,onBloqueo}) => {
  // Se empieza en el panel de documentos; la pantalla anterior ("upload") sigue
  // disponible mientras se valida. Las dos usan los mismos archivos.
  const [inicio,setInicio] = useState("panel");
  const [step,setStep]     = useState("panel");
  const cambiarInicio = p => { setInicio(p); setStep(p); };
  const [data,setData]     = useState({});
  const [panel,setPanel]   = useState(PANEL_VACIO);
  const encFile = panel.encargo[0]?.archivo||null, polFile = panel.poliza[0]?.archivo||null;
  const setEncFile = archivo => setPanel(p=>({...p,encargo:[{archivo}]}));
  const setPolFile = archivo => setPanel(p=>({...p,poliza:[{archivo}]}));
  const [polLoading,setPolLoading] = useState(false);
  // Antes de salir con algo a medias se pregunta, se salga por donde se salga.
  const aMedias = !!(panelConAlgo(panel)||data.trazaIA||Object.values(data).some(Boolean));
  useEffect(()=>{ onBloqueo(aMedias?"¿Salir sin crear el informe? Se perderá lo que has añadido.":null); return ()=>onBloqueo(null); },[aMedias]);
  useEffect(()=>{
    if(!aMedias) return;
    const h = e => { e.preventDefault(); e.returnValue=""; };
    window.addEventListener("beforeunload",h);
    return ()=>window.removeEventListener("beforeunload",h);
  },[aMedias]);
  const [msg,setMsg]       = useState("");
  // Avisos en pantalla en vez de alert() del navegador: mismo patrón que
  // genMsg en Sec3 (caja con icono, color según tipo, botón de cerrar).
  const [alertMsg,setAlertMsg] = useState(null); // {tipo:"error"|"warning", texto}

  const handlePolFile = async f => { setPolLoading(true); await new Promise(r=>setTimeout(r,300)); setPolFile(f); setPolLoading(false); };

  const processAll = async () => {
    if(!encFile) return;
    if(encFile.size>PDF_IA_MAX_SIZE){
      setAlertMsg({tipo:"error", texto:`El PDF del encargo (${(encFile.size/1024/1024).toFixed(1)} MB) supera el límite de 14 MB. Reduce su tamaño e inténtalo de nuevo.`});
      return;
    }
    const inicioMedicion = new Date().toISOString(); // piloto: el reloj del informe arranca aquí
    setStep("extracting");
    setMsg("encargo");
    const raw = await leerEncargoPDF(encFile, onTokens);
    const rawParsed = parseConOrigenes(raw);
    // Check for API error response
    if(rawParsed?._apiError) {
      setStep(inicio); setMsg("");
      setAlertMsg({tipo:"error", texto:"Error de la API ("+rawParsed._status+"): "+rawParsed._msg+". Revisa la configuración de la API key en Vercel."});
      return;
    }
    // I-2: el perito no es un dato del encargo (en AXA ese campo trae el gabinete).
    // Los orígenes se quedan en la trazabilidad (encargoIA), no son un campo del encargo.
    const {origenes:_origenes, ...enc} = sinDatosDePerito(rawParsed||{});
    if(!enc.numReferencia && !enc.asegurado && !enc.compania) {
      setStep(inicio);
      setMsg("");
      setAlertMsg({tipo:"error", texto:"No se pudieron extraer los datos del PDF. Comprueba que el archivo es un encargo válido e inténtalo de nuevo."});
      return;
    }
    setAlertMsg(null);

    let pol = {};
    if(polFile && polFile.size>PDF_IA_MAX_SIZE){
      setAlertMsg({tipo:"warning", texto:`La póliza (${(polFile.size/1024/1024).toFixed(1)} MB) supera el límite de 14 MB y no se ha podido leer. El encargo sí se ha leído: podrás continuar e introducir a mano los capitales y la descripción de la cobertura.`});
    } else if(polFile){
      setMsg("poliza");
      const praw = await leerPolizaPDF(polFile, enc.garantia, onTokens);
      pol = parseConOrigenes(praw);
      // Si la poliza no se pudo leer, avisamos: antes fallaba sin decir nada y el
      // perito solo notaba que faltaban capitales y la descripcion de cobertura.
      const polErr = iaError(pol);
      if(polErr){
        pol = {};
        setAlertMsg({tipo:"warning", texto:"No se pudieron extraer los datos de la póliza. "+polErr+" El encargo sí se ha leído: podrás continuar e introducir a mano los capitales y la descripción de la cobertura."});
      }
    }

    setMsg("datos");
    const propuesta = {...combinarEncargo({enc, pol, hayPoliza:!!polFile}),
      medicion: iniciarMedicion(inicioMedicion)}; // piloto: no es un campo revisable; no entra en trazaIA.propuesta
    // I-10: se conserva lo que propuso la IA, antes de cualquier corrección,
    // para poder compararlo después con lo que deja el perito.
    const [huellaEnc, huellaPol] = await Promise.all([huellaDocumento(encFile, sha256Hex), huellaDocumento(polFile, sha256Hex)]);
    if(huellaEnc?.sha256) pdfsAbiertos.set(huellaEnc.sha256, encFile);
    if(huellaPol?.sha256) pdfsAbiertos.set(huellaPol.sha256, polFile);
    setData({...propuesta, trazaIA: registroExtraccionEncargo({
      fecha: new Date().toISOString(), modelo: MODELO_IA,
      documentos: {encargo: huellaEnc, poliza: huellaPol},
      encargoIA: rawParsed, polizaIA: pol, propuesta, campos: CAMPOS_ENCARGO,
    }), ...datosDelPanel(panel,propuesta)});
    // Desde el panel se va directo a generar: lo leído se revisa dentro del informe.
    setStep(inicio==="panel"?"generar":"review");
  };
  useEffect(()=>{
    if(step==="generar") onDone({...data,generado:{aviso:alertMsg?.texto||""}}, archivosParaAnexos(panel));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[step]);

  const s = f => v => setData(p=>({...p,[f]:v}));

  const sinDocumentos = () => { setData(datosDelPanel(panel)); setStep("review"); };
  const terminar = () => onDone(data, archivosParaAnexos(panel));

  if(step==="panel") return (
    <div className="pantalla">
      <Cabecera actual="upload" nav={nav} user={user}/>
      <main className="dash-main">
        <PanelDocumentos panel={panel} onPanel={setPanel} onLeer={processAll} onSinPoliza={processAll} onSinDocumentos={sinDocumentos}
          onAnterior={()=>cambiarInicio("upload")} C={C} Notas={VoiceBox}
          avisoLectura={alertMsg&&<AvisoCaja tipo={alertMsg.tipo} onCerrar={()=>setAlertMsg(null)}>{alertMsg.texto}</AvisoCaja>}/>
      </main>
    </div>
  );

  if(step==="upload") return (
    <div className="pantalla">
      <Cabecera actual="upload" nav={nav} user={user}/>
      <main className="dash-main" style={{maxWidth:940}}>
        <h1 style={{fontSize:30,fontWeight:600,lineHeight:1.2}}>Empecemos: sube los documentos</h1>
        <p style={{color:C.muted,fontSize:17,margin:"6px 0 22px",lineHeight:1.5}}>Arrastra los PDF o pulsa el botón. PeritIA lee los datos y tú los confirmas.</p>
        <div className="grid2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,marginBottom:20}}>
          <DropZone titulo="1 · Encargo de la compañía" sublabel="El PDF que te ha enviado la aseguradora" icon={FileText} file={encFile} onFile={setEncFile}/>
          <DropZone titulo="2 · Póliza del asegurado" sublabel="Si la tienes: de aquí salen capitales y coberturas" icon={Shield} file={polFile} onFile={handlePolFile} isLoading={polLoading}/>
        </div>
        {alertMsg&&<AvisoCaja tipo={alertMsg.tipo} onCerrar={()=>setAlertMsg(null)}>{alertMsg.texto}</AvisoCaja>}
        <div className="upload-actions" style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:16,flexWrap:"wrap"}}>
          <button className="btn-g n" onClick={sinDocumentos}>Rellenar sin documentos</button>
          <button className="btn-g p" onClick={processAll} disabled={!encFile||polLoading} style={{minHeight:58,fontSize:18,opacity:!encFile||polLoading?.5:1}}><Sparkles size={22}/>Leer documentos</button>
        </div>
        <p role="status" style={{fontSize:16,color:C.muted,marginTop:14}}>
          {!encFile?"Falta el encargo para poder leer los documentos.":polFile?"Todo listo. Pulsa «Leer documentos».":"Puedes seguir sin póliza: tendrás que escribir los capitales a mano."}</p>
        <button className="origen" onClick={()=>cambiarInicio("panel")}>Volver al panel de documentos</button>
      </main>
    </div>
  );

  if(step==="extracting"||step==="generar") {
    const fases = [["encargo","Leer el encargo"],...(polFile?[["poliza","Leer la póliza"]]:[]),["datos","Preparar los datos"]];
    const en = fases.findIndex(([id])=>id===msg);
    return (
      <div className="pantalla" style={{display:"flex",alignItems:"center",justifyContent:"center",padding:16}}>
        <div role="status" style={{background:C.white,border:`1px solid ${C.border}`,borderRadius:12,padding:"30px 28px",width:460,maxWidth:"100%"}}>
          <h1 style={{fontSize:24,fontWeight:600,marginBottom:4}}>PeritIA está leyendo tus documentos</h1>
          <p style={{fontSize:16,color:C.muted,marginBottom:20}}>No cierres esta página.</p>
          {fases.map(([id,texto],i)=>(
            <div key={id} style={{display:"flex",alignItems:"center",gap:12,padding:"8px 0",fontSize:17,fontWeight:i===en?700:400,color:i>en?C.muted:C.ink}}>
              <span style={{width:30,height:30,borderRadius:"50%",flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center",
                background:i<en?C.green:i===en?C.accentLight:C.tag,color:i<en?"#fff":C.accent}}>
                {i<en?<Check size={18}/>:i===en?<Loader2 size={18} style={{animation:"spin 1s linear infinite"}}/>:null}</span>
              {texto}
            </div>
          ))}
        </div>
      </div>
    );
  }

  const deIA = f => { const p = data.trazaIA?.propuesta?.[f]; return p!=null&&p!==""&&p===data[f]; };
  const faltan = CAMPOS_OBLIGATORIOS.filter(f=>!data[f]);
  const porComprobar = CAMPOS_ORIGEN_ENCARGO.filter(f=>origenDato(data,f)?.estado==="comprobar");
  return (
    <div className="pantalla">
      <Cabecera actual="upload" nav={nav} user={user}/>
      <main className="dash-main" style={{maxWidth:860}}>
        <h1 style={{fontSize:30,fontWeight:600,lineHeight:1.2}}>{data.trazaIA?"Esto es lo que he encontrado. ¿Está bien?":"Datos del encargo"}</h1>
        <p style={{color:C.muted,fontSize:17,margin:"6px 0 18px",lineHeight:1.5}}>{data.trazaIA?"Los campos en azul los ha rellenado la IA. Cambia lo que no sea correcto.":"Rellena lo que sepas. Podrás completarlo después."}</p>
        {alertMsg&&<AvisoCaja tipo={alertMsg.tipo} onCerrar={()=>setAlertMsg(null)}>{alertMsg.texto}</AvisoCaja>}
        {data.trazaIA&&(faltan.length>0||porComprobar.length>0)&&<AvisoCaja tipo="warning">
          {faltan.length>0&&<div><b>Falta por rellenar:</b> {faltan.map(f=>NOMBRE_ORIGEN[f]).join(", ")}.</div>}
          {porComprobar.length>0&&<div><b>Comprueba en el PDF:</b> {porComprobar.map(f=>NOMBRE_ORIGEN[f]).join(", ")}.</div>}
        </AvisoCaja>}

        <Card s={{marginBottom:12}}>
          <SectionLabel><Building2 size={12}/>Compañía y Siniestro</SectionLabel>
          <div style={{marginBottom:14}}>
            <Lbl c="Compañía" req/>
            <select value={COMPANIAS.find(c=>data.compania&&data.compania.toUpperCase().includes(c.toUpperCase()))||data.compania||""}
              onChange={e=>s("compania")(e.target.value)}
              style={{...inpStyle(false),cursor:"pointer",border:`1px solid ${data.compania?C.border:C.accent}`}}>
              <option value="">Seleccionar…</option>
              {COMPANIAS.map(c=><option key={c} value={c}>{c}</option>)}
            </select>
            {data.compania&&!COMPANIAS.find(c=>data.compania&&data.compania.toUpperCase().includes(c.toUpperCase()))&&
              <div style={{fontSize:13,color:C.orange,marginTop:3}}>Valor extraído: "{data.compania}" — selecciona manualmente</div>
            }
          </div>
          <div className="grid2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
            <Inp label="Nº Siniestro / Referencia" value={data.numReferencia} ia={deIA("numReferencia")} onChange={s("numReferencia")} origen={<Origen enc={data} campo="numReferencia"/>} required mono/>
            <Inp label="Nº Póliza" value={data.numPoliza} ia={deIA("numPoliza")} onChange={s("numPoliza")} origen={<Origen enc={data} campo="numPoliza"/>}/>
          </div>
          <div className="grid2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
            <Inp label="Ramo" value={data.ramo} ia={deIA("ramo")} onChange={s("ramo")} origen={<Origen enc={data} campo="ramo"/>}/>
            <Inp label="Garantía afectada" value={data.garantia} ia={deIA("garantia")} onChange={s("garantia")}/>
          </div>
          <Inp label="Producto contratado" value={data.productoContratado} ia={deIA("productoContratado")} onChange={s("productoContratado")} placeholder="Ej: Multirriesgo Empresa" hint={data.polizaAdjunta?"Extraído de la póliza":"Adjunta la póliza para extraer automáticamente"}/>
          <div className="grid2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
            <Inp label="Causa" value={data.causa} ia={deIA("causa")} onChange={s("causa")} origen={<Origen enc={data} campo="causa"/>}/>
            <Inp label="Nº de Encargo" value={data.numExpInterno} ia={deIA("numExpInterno")} onChange={s("numExpInterno")} origen={<Origen enc={data} campo="numExpInterno"/>}/>
          </div>
          <div className="grid2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
            <Inp label="Fecha Encargo" value={data.fechaEncargo} ia={deIA("fechaEncargo")} onChange={s("fechaEncargo")} origen={<Origen enc={data} campo="fechaEncargo"/>} placeholder="dd/mm/aaaa"/>
            <Inp label="Fecha Siniestro" value={data.fechaSiniestro} ia={deIA("fechaSiniestro")} onChange={s("fechaSiniestro")} origen={<Origen enc={data} campo="fechaSiniestro"/>} placeholder="dd/mm/aaaa"/>
          </div>
          <div className="grid2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}><FechaVisita enc={data} onChange={s("fechaVisita")}/></div>
        </Card>

        <Card s={{marginBottom:12}}>
          <SectionLabel><MapPin size={12}/>Asegurado y Localización</SectionLabel>
          <div className="grid2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
            <Inp label="Asegurado / Tomador" value={data.asegurado} ia={deIA("asegurado")} onChange={s("asegurado")} origen={<Origen enc={data} campo="asegurado"/>} required/>
            <Inp label="NIF / CIF" value={data.nifAsegurado} ia={deIA("nifAsegurado")} onChange={s("nifAsegurado")} origen={<Origen enc={data} campo="nifAsegurado"/>}/>
          </div>
          <Inp label="Lugar de intervención" value={data.lugarIntervencion} ia={deIA("lugarIntervencion")} onChange={s("lugarIntervencion")} origen={<Origen enc={data} campo="lugarIntervencion"/>} required/>
          <div className="grid3" style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:12}}>
            <Inp label="Código postal" value={data.codigoPostal} ia={deIA("codigoPostal")} onChange={s("codigoPostal")} placeholder="Ej: 17230"/>
            <Inp label="Municipio" value={data.municipio} ia={deIA("municipio")} onChange={s("municipio")} placeholder="Ej: Palamós"/>
            <Inp label="Provincia" value={data.provincia} ia={deIA("provincia")} onChange={s("provincia")} placeholder="Ej: Girona"/>
          </div>
        </Card>

        <Card s={{marginBottom:12}}>
          <SectionLabel><DollarSign size={12}/>Capitales Asegurados {data.polizaAdjunta&&<span style={{color:C.green,fontWeight:400}}>de la póliza</span>}</SectionLabel>
          <div className="grid2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
            <div>
              <EuroInput label="Capital Continente" value={data.capitalContinente} ia={deIA("capitalContinente")} onChange={s("capitalContinente")} origen={<Origen enc={data} campo="capitalContinente"/>}
                hint={data.tipoContinentePoliza?"Tipo: "+data.tipoContinentePoliza:data.polizaAdjunta?"Extraído de la póliza":"Introduce el valor de la póliza"}/>
              {data.todosCapitalesContinente&&<div style={{background:C.blueBg,border:"1px solid #BFDBFE",borderRadius:5,padding:"5px 9px",fontSize:12,color:C.blue,marginTop:-10,marginBottom:8}}>
                Todos los capitales en póliza: {data.todosCapitalesContinente}
              </div>}
            </div>
            <EuroInput label="Capital Contenido" value={data.capitalContenido} ia={deIA("capitalContenido")} onChange={s("capitalContenido")} origen={<Origen enc={data} campo="capitalContenido"/>}
              hint={data.polizaAdjunta?"Extraído de la póliza":"Introduce el valor de la póliza"}/>
          </div>
          <div className="grid2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
            <EuroInput label="Franquicia" value={data.franquicia} ia={deIA("franquicia")} onChange={s("franquicia")} origen={<Origen enc={data} campo="franquicia"/>} hint="0,00 € si no hay franquicia"/>
            <Inp label="Fecha efecto póliza" value={data.fechaEfecto} ia={deIA("fechaEfecto")} onChange={s("fechaEfecto")} origen={<Origen enc={data} campo="fechaEfecto"/>} placeholder="dd/mm/aaaa"/>
          </div>
        </Card>

        <div className="upload-actions" style={{display:"flex",justifyContent:"flex-end",paddingTop:10}}>
          <button className="btn-g p" style={{minHeight:58,fontSize:18}} onClick={terminar}>{data.trazaIA&&!faltan.length&&!porComprobar.length?"Todo correcto, empezar el informe":"Empezar el informe"}<ChevronRight size={22}/></button>
        </div>
      </main>
    </div>
  );
};

// ─── SEC INFORME (live preview) ───────────────────────────────────────────────
const SecInforme = ({enc,perfil,s1,s2,s3,s4,anexos,onGoTo,token}) => {
  // DT-11: direcciones firmadas de los archivos que enseña la vista previa.
  const urlDe = useUrlsFirmadas([...(anexos?.fotos||[]),...(anexos?.catastro||[])], token);
  // DT-08. La vista previa calculaba capitales e infraseguro por su cuenta, y
  // mal: leía el capital con parseFloat ("6.000,00 euros" → 6), ignoraba la
  // corrección manual del perito y no contemplaba el primer riesgo. En el
  // expediente real 01 enseñaba capital 6,00 €, infraseguro 100 % y contenido
  // 550,53 €, mientras la indemnización de debajo (463,59 €) y el PDF exportado
  // usaban el motor y decían otra cosa. Ahora sale todo de calcReglas, la misma
  // función que usan la Sección 1, la Sección 3 y la exportación.
  const reglas = calcReglas(enc, s1);
  const capCont = reglas.capCont;
  const vReal = reglas.vPreexCont;
  const infraCont = reglas.infraCont;
  const partidas = s3?.partidas||[];
  const totalDano = sumReal(getPartidas(s3));
  const ajustado = sumAjustado(enc,s1,s3);
  const indemn = calcIndemnizacion(enc,s1,s3);
  const showIVAp  = (s3?.modoValoracion||"baremo")!=="presupuesto";
  const showDeprp = !((s3?.modoValoracion==="presupuesto"||s3?.modoValoracion==="factura")&&s3?.perceptorTipo==="reparador");
  const rowsContP  = getPartidas(s3).filter(p=>p.garantia!=="contenido");
  const rowsCont2P = getPartidas(s3).filter(p=>p.garantia==="contenido");
  const totNuevoContP  = sumRepos(rowsContP),  totRealContP  = sumReal(rowsContP);
  const totNuevoCont2P = sumRepos(rowsCont2P), totRealCont2P = sumReal(rowsCont2P);
  // Mismos textos que el informe exportado (E2/E4): un texto automático
  // guardado se recalcula con los datos actuales.
  const visita = visitaEnInforme(enc, normalizarModalidad(enc.modalidadVisita));
  const s3Intro = textoIntroVigente(s4, s3?.modoValoracion||"baremo", hayDocumentosAportados(anexos, s3));

  const Section = ({n,title,children,id,done}) => (
    <div style={{marginBottom:22,paddingBottom:22,borderBottom:`1px solid ${C.border}`}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
        <div style={{fontFamily:"'DM Sans',sans-serif",fontSize:17,fontWeight:600,color:C.ink,borderBottom:`2px solid ${C.accent}`,paddingBottom:5}}>
          {n&&<span style={{fontSize:12,color:C.accent,fontWeight:700,letterSpacing:".08em",textTransform:"uppercase",display:"block",marginBottom:2}}>SECCIÓN {n}</span>}
          {title}
        </div>
        {!done&&<Btn sm ghost onClick={()=>onGoTo(id)}>Completar<ChevronRight size={13}/></Btn>}
        {done&&<span style={{fontSize:13,color:C.green,display:"flex",alignItems:"center",gap:4}}><Check size={11}/>Completado</span>}
      </div>
      {children}
      {Extras({sec:+n})}
    </div>
  );

  const Extras = ({sec}) => extrasDe(enc,sec).map(x=><p key={x.id} style={{fontSize:15,color:C.ink,lineHeight:1.8,whiteSpace:"pre-wrap",marginTop:10}}>{x.nombre&&<b>{x.nombre}: </b>}{limpiarMarkdown(x.valor)}</p>);
  const Empty = ({msg}) => <div style={{fontSize:14,color:C.border,fontStyle:"italic",padding:"12px 0"}}>{msg}</div>;

  return (
    <div className="fade">
      <SecTitle paso={7} label="Informe Pericial" sub="Vista en tiempo real del informe — se actualiza automáticamente"/>

      {/* CABECERA */}
      <Card s={{marginBottom:18,borderLeft:`4px solid ${C.accent}`,padding:24}}>
        <div style={{textAlign:"center",marginBottom:20,paddingBottom:16,borderBottom:`1px solid ${C.border}`}}>
          <div style={{fontFamily:"'DM Sans',sans-serif",fontWeight:600,fontSize:26,fontStyle:"italic",color:C.ink}}>INFORME PERICIAL</div>
        </div>
        <div className="grid3" style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:14,marginBottom:16}}>
          {[["Compañía",normCompania(enc.compania)],["Nº Referencia",enc.numReferencia],["Nº Póliza",enc.numPoliza],
            ["Ramo",enc.ramo],["Garantía",enc.garantia],["Total de daños",totalDano>0?fmtE(totalDano):null],
            ["Fecha Encargo",enc.fechaEncargo],["Fecha Siniestro",enc.fechaSiniestro],["Nº de Encargo",enc.numExpInterno],
            ["Indemnización propuesta",totalDano>0?fmtE(indemn):null],
            ...(visita?[[visita.etiqueta,visita.fecha]]:[]),
          ].map(([k,v])=>(
            <div key={k} style={{borderBottom:`1px solid ${C.border}`,paddingBottom:7}}>
              <div style={{fontSize:11,color:C.muted,textTransform:"uppercase",letterSpacing:".06em",marginBottom:2}}>{k}</div>
              <div style={{fontSize:15,fontWeight:600,color:v?C.ink:C.border,fontVariantNumeric:k==="Nº Referencia"?"tabular-nums":"normal"}}>{v||"—"}</div>
            </div>
          ))}
        </div>
        <InfoRow label="Lugar de intervención" val={enc.lugarIntervencion+(enc.provincia?`, ${enc.provincia}`:"")}/>
        <div className="grid2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14,marginTop:10}}>
          <InfoRow label="Asegurado" val={enc.asegurado}/>
          {(()=>{ const p = peritoDesdePerfil(perfil); return <InfoRow label="Perito" val={p.nombre?(p.nombre+(p.telefono?" · "+p.telefono:"")):"Se indica al exportar"}/>; })()}
        </div>
        {Extras({sec:0})}
        <div style={{marginTop:14,padding:11,background:C.bg,borderRadius:7,fontSize:13,color:C.muted,lineHeight:1.7,fontStyle:"italic"}}>
          Este informe ha sido emitido a tenor del siniestro declarado en el riesgo asegurado. El que suscribe manifiesta bajo promesa de decir verdad que ha actuado con la mayor objetividad posible.
        </div>
      </Card>

      {/* PROGRESO */}
      <div style={{display:"flex",gap:7,marginBottom:18,flexWrap:"wrap"}}>
        {[["Encargo",!!(enc.asegurado&&enc.numReferencia)],["Sec.1",!!(s1?.superficieConstruida)],
          ["Sec.2",!!textoSeccion2(s2)],["Sec.3",partidas.length>0],["Sec.4",!!(s4?.textoIntro||s4?.descripcionCobertura||s4?.textoIndemn)||partidas.length>0]
        ].map(([l,done])=>(
          <div key={l} style={{background:done?C.greenBg:C.tag,border:`1px solid ${done?"#A7F3D0":C.border}`,
            borderRadius:20,padding:"3px 11px",fontSize:13,fontWeight:600,color:done?C.green:C.muted,
            display:"flex",alignItems:"center",gap:4}}>
            {done&&<Check size={10}/>}{l}
          </div>
        ))}
        {indemn>0&&<div style={{background:C.greenBg,border:"1px solid #A7F3D0",borderRadius:20,padding:"3px 14px",fontSize:14,fontWeight:700,color:C.green,marginLeft:"auto"}}>
          Indemnización: {fmtE(indemn)}
        </div>}
      </div>

      {/* SECCIÓN 1 */}
      <Section n="1" title="Verificación del Riesgo y Póliza" id="s1" done={!!(s1?.superficieConstruida||s1?.textoInstant)}>
        {enc.tipoEncargo==="INSTANT_PAYMENT"
          ? <div style={{fontSize:15,color:C.ink,lineHeight:1.8}}>
              {/* Lo mismo que el informe exportado: sin errores de la IA ni Markdown. */}
              {(s1?.textoInstant&&!esErrorIA(s1.textoInstant)) ? limpiarMarkdown(s1.textoInstant) : textoInstantPorDefecto(enc)}
            </div>
          : s1?.superficieConstruida
          ?<>
            <div style={{fontSize:15,color:C.ink,lineHeight:1.8,marginBottom:12}}>
              {[["Tipo de riesgo",s1.tipoRiesgo],["Año de construcción",s1.anoConstruccion],
                ["Superficie construida",s1.superficieConstruida?" m²":null],
                ["Calidad de acabados",s1.calidad],["Estado general",s1.estado||"—"],
                ["Ref. catastral",s1.refCatastral]
              ].filter(([,v])=>v).map(([k,v])=><InfoRow key={k} label={k} val={k==="Superficie construida"?s1.superficieConstruida+" m²":v}/>)}
            </div>
            {(()=>{
              const cat = (anexos?.catastro||[]).find(c=>!(c.type?.includes('pdf')||c.url?.startsWith('data:application/pdf')));
              return cat?<div style={{marginBottom:12}}>
                <div style={{fontSize:11,color:C.muted,textTransform:"uppercase",letterSpacing:".06em",marginBottom:4}}>Cartografía catastral</div>
                <img src={urlDe(cat)} alt="Catastro" style={{maxWidth:"100%",maxHeight:260,objectFit:"contain",border:`1px solid ${C.border}`,borderRadius:6,display:"block"}}/>
                {cat.caption&&<div style={{fontSize:12,color:C.muted,marginTop:3}}>{cat.caption}</div>}
              </div>:null;
            })()}
            <div className="grid2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
              {[["CONTINENTE",capCont,vReal,infraCont],["CONTENIDO",reglas.capCont2,reglas.vPreexContenido,reglas.infraContenido]].map(([t,aseg,prev,infra])=>(
                <div key={t} style={{background:infra>0?C.redBg:C.greenBg,border:`1px solid ${infra>0?"#FECACA":"#A7F3D0"}`,borderRadius:7,padding:12}}>
                  <div style={{fontSize:12,fontWeight:700,color:infra>0?C.red:C.green,marginBottom:7,textTransform:"uppercase"}}>{t}</div>
                  {[["Valor Asegurado",fmtE(aseg)],["Valor Preexistente",fmtE(prev)],["Infraseguro",`${fmt(infra)} %`]].map(([k,v])=>(
                    <div key={k} style={{display:"flex",justifyContent:"space-between",fontSize:14,marginBottom:3}}>
                      <span style={{color:C.muted}}>{k}</span><span style={{fontWeight:600}}>{v}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
            {s1.aiText&&!esErrorIA(s1.aiText)&&<div style={{marginTop:12,fontSize:14,color:C.ink,lineHeight:1.8,background:C.bg,borderRadius:7,padding:12,whiteSpace:"pre-wrap"}}>{limpiarMarkdown(s1.aiText)}</div>}
          </>
          :<Empty msg="Completa la Sección 1 para ver los datos del riesgo"/>
        }
      </Section>

      {/* SECCIÓN 2 */}
      <Section n="2" title="Causas y Circunstancias" id="s2" done={!!(textoSeccion2(s2)||s2?.meteo)}>
        {(textoSeccion2(s2)||s2?.meteo)
          ?<>
            {textoSeccion2(s2)&&<div style={{fontSize:15,color:C.ink,lineHeight:1.8,whiteSpace:"pre-wrap"}}>{limpiarMarkdown(textoSeccion2(s2))}</div>}
            {s2?.meteo&&<div style={{marginTop:textoSeccion2(s2)?14:0}}>
              <div style={{fontFamily:"'DM Sans',sans-serif",fontWeight:600,fontSize:15,color:C.ink,marginBottom:6}}>Verificación meteorológica</div>
              {s2.meteo.texto&&!esErrorIA(s2.meteo.texto)&&<div style={{fontSize:15,color:C.ink,lineHeight:1.8,whiteSpace:"pre-wrap",marginBottom:6}}>{limpiarMarkdown(s2.meteo.texto)}</div>}
              <MeteoTabla m={s2.meteo} enc={enc}/>
            </div>}
          </>
          :<Empty msg="Completa la Sección 2 para ver las causas y circunstancias"/>}
      </Section>

      {/* SECCIÓN 3 */}
      <Section n="3" title="Valoración de Daños" id="s3" done={partidas.length>0}>
        {partidas.length>0
          ?<>
            <div style={{fontSize:15,color:C.ink,lineHeight:1.8,marginBottom:14}}>Evaluada con arreglo a los criterios que se establecen en las condiciones de la póliza, resumimos la tasación de daños.</div>
            {s3Intro&&<div style={{fontSize:15,color:C.ink,lineHeight:1.8,whiteSpace:"pre-wrap",marginBottom:14}}>{limpiarMarkdown(s3Intro)}</div>}
            {textoSeccion3(s3)&&<div style={{fontSize:15,color:C.ink,lineHeight:1.8,whiteSpace:"pre-wrap",marginBottom:14}}>{limpiarMarkdown(textoSeccion3(s3))}</div>}
            {[["Daños en Continente",rowsContP],["Daños en Contenido",rowsCont2P]].filter(([,rows])=>rows.length>0).map(([titulo,rows])=>(
              <div key={titulo} style={{marginBottom:16}}>
                <div style={{fontSize:13,fontWeight:700,color:C.accent,textTransform:"uppercase",letterSpacing:".05em",marginBottom:6}}>{titulo}</div>
                <table className="tbl-scroll" style={{width:"100%",borderCollapse:"collapse",fontSize:14}}>
                  <thead><tr style={{background:C.ink}}>
                    {["Oficio","Descripción-concepto","Uds","V.Unit.€","V.Repos.€",...(showIVAp?["%IVA","IVA €"]:[]),...(showDeprp?["Depr","%Depr"]:[]),"V.Real €","Perceptor","Cob."].map((h,hi)=>(
                      <th key={hi} style={{padding:"6px 6px",textAlign:h==="Descripción-concepto"||h==="Oficio"?"left":"right",color:"rgba(255,255,255,.85)",fontWeight:700,fontSize:12}}>{h}</th>
                    ))}
                  </tr></thead>
                  <tbody>
                    {rows.map((p,i)=>{
                      const {vRepos:vr,ivaAmt,vReal:vreal}=calcPartida(p);
                      return (<tr key={p.id||i} style={{borderBottom:`1px solid ${C.border}`,background:i%2===0?"transparent":"rgba(44,95,107,.04)"}}>
                        <td style={{padding:"5px 6px",fontSize:13,fontWeight:600,fontVariantNumeric:"tabular-nums",textTransform:"uppercase"}}>{p.oficio||""}</td>
                        <td style={{padding:"5px 6px",fontSize:13}}>{p.desc}</td>
                        <td style={{padding:"5px 6px",textAlign:"right",fontWeight:600,fontVariantNumeric:"tabular-nums"}}>{fmtSmart(p.uds||1)}</td>
                        <td style={{padding:"5px 6px",textAlign:"right",fontWeight:600,fontVariantNumeric:"tabular-nums"}}>{fmt(p.p)}</td>
                        <td style={{padding:"5px 6px",textAlign:"right",fontWeight:600,fontVariantNumeric:"tabular-nums"}}>{fmt(vr)}</td>
                        {showIVAp&&<td style={{padding:"5px 6px",textAlign:"right",fontWeight:600,fontVariantNumeric:"tabular-nums"}}>{p.ivaOn?fmtSmart(p.iva||21)+"%":"—"}</td>}
                        {showIVAp&&<td style={{padding:"5px 6px",textAlign:"right",fontWeight:600,fontVariantNumeric:"tabular-nums"}}>{fmt(ivaAmt)}</td>}
                        {showDeprp&&<td style={{padding:"5px 6px",textAlign:"right"}}>{p.depr?"SI":"NO"}</td>}
                        {showDeprp&&<td style={{padding:"5px 6px",textAlign:"right",fontWeight:600,fontVariantNumeric:"tabular-nums"}}>{p.depr?fmtSmart(p.pctDepr||0)+"%":"0"}</td>}
                        <td style={{padding:"5px 6px",textAlign:"right",fontWeight:600,fontVariantNumeric:"tabular-nums"}}>{fmt(vreal)}</td>
                        <td style={{padding:"5px 6px",textAlign:"right"}}>{p.perceptor||"Asegurado"}</td>
                        <td style={{padding:"5px 6px",textAlign:"center"}}>{p.cobertura!==false?"Sí":"No"}</td>
                      </tr>);
                    })}
                    <tr style={{background:C.accentLight,fontWeight:700,borderTop:`2px solid ${C.accent}`}}>
                      <td colSpan={4} style={{padding:"7px 6px",color:C.accent}}>Subtotal</td>
                      <td style={{padding:"7px 6px",textAlign:"right",fontWeight:600,fontVariantNumeric:"tabular-nums"}}>{fmt(sumRepos(rows))} €</td>
                      {showIVAp&&<td/>}
                      {showIVAp&&<td style={{padding:"7px 6px",textAlign:"right",fontWeight:600,fontVariantNumeric:"tabular-nums"}}>{fmt(sumIVA(rows))} €</td>}
                      {showDeprp&&<td colSpan={2}/>}
                      <td style={{padding:"7px 6px",textAlign:"right",color:C.accent,fontWeight:600,fontVariantNumeric:"tabular-nums"}}>{fmtE(sumReal(rows))}</td>
                      <td colSpan={2}/>
                    </tr>
                  </tbody>
                </table>
              </div>
            ))}
            <div style={{fontSize:13,fontWeight:700,color:C.accent,textTransform:"uppercase",letterSpacing:".05em",marginBottom:6}}>Resumen de Daños</div>
            <table className="tbl-scroll" style={{width:"100%",borderCollapse:"collapse",fontSize:14}}>
              <thead><tr style={{background:C.ink}}>
                {["Garantía","Valor a nuevo","Valor real"].map((h,hi)=>(
                  <th key={hi} style={{padding:"6px 8px",textAlign:hi===0?"left":"right",color:"rgba(255,255,255,.85)",fontWeight:700,fontSize:12}}>{h}</th>
                ))}
              </tr></thead>
              <tbody>
                <tr style={{borderBottom:`1px solid ${C.border}`}}>
                  <td style={{padding:"6px 8px",fontWeight:600}}>Total Continente</td>
                  <td style={{padding:"6px 8px",textAlign:"right",fontWeight:600,fontVariantNumeric:"tabular-nums"}}>{fmtE(totNuevoContP)}</td>
                  <td style={{padding:"6px 8px",textAlign:"right",fontWeight:600,fontVariantNumeric:"tabular-nums"}}>{fmtE(totRealContP)}</td>
                </tr>
                <tr style={{borderBottom:`1px solid ${C.border}`}}>
                  <td style={{padding:"6px 8px",fontWeight:600}}>Total Contenido</td>
                  <td style={{padding:"6px 8px",textAlign:"right",fontWeight:600,fontVariantNumeric:"tabular-nums"}}>{fmtE(totNuevoCont2P)}</td>
                  <td style={{padding:"6px 8px",textAlign:"right",fontWeight:600,fontVariantNumeric:"tabular-nums"}}>{fmtE(totRealCont2P)}</td>
                </tr>
                <tr style={{background:C.accentLight,fontWeight:700,borderTop:`2px solid ${C.accent}`}}>
                  <td style={{padding:"7px 8px",color:C.accent}}>Total estimación de daños</td>
                  <td style={{padding:"7px 8px",textAlign:"right",color:C.accent,fontWeight:600,fontVariantNumeric:"tabular-nums"}}>{fmtE(totNuevoContP+totNuevoCont2P)}</td>
                  <td style={{padding:"7px 8px",textAlign:"right",color:C.accent,fontSize:15,fontWeight:600,fontVariantNumeric:"tabular-nums"}}>{fmtE(totalDano)}</td>
                </tr>
              </tbody>
            </table>
          </>
          :<Empty msg="Completa la Sección 3 para ver la valoración de daños"/>}
      </Section>

      {/* SECCIÓN 4 */}
      {(()=>{
        const s4Desc   = s4?.descripcionCobertura||"";
        const s4Indemn = textoIndemnVigente(s4,s3,indemn);
        const s4Done   = !!(s4?.textoIntro||s4?.descripcionCobertura||s4?.textoIndemn)||totalDano>0;
        return (
        <Section n="4" title="Estudio de Cobertura-Indemnización" id="s4" done={s4Done}>
          {s4Done
          ?<>
            {s4Desc&&<>
              <div style={{fontSize:13,fontWeight:700,color:C.accent,textTransform:"uppercase",letterSpacing:".05em",marginBottom:6}}>4.1 Cobertura</div>
              <div style={{fontSize:15,color:C.ink,lineHeight:1.8,whiteSpace:"pre-wrap",marginBottom:14,background:C.bg,borderRadius:7,padding:12}}>{s4Desc}</div>
            </>}
            {totalDano>0&&<>
              <div style={{fontSize:13,fontWeight:700,color:C.accent,textTransform:"uppercase",letterSpacing:".05em",marginBottom:6}}>4.2 Resumen por garantías. Propuesta de indemnización</div>
              <table className="tbl-scroll" style={{width:"100%",borderCollapse:"collapse",fontSize:14,marginBottom:14}}>
                <thead><tr style={{background:C.accentLight}}>
                  {["Garantía Afectada","D.con cobertura","Límite aseg.","Regla proporcional","Valor ajustado","Franquicia","Indemnización"].map(h=>(
                    <th key={h} style={{padding:"6px 8px",textAlign:h==="Garantía Afectada"?"left":"right",color:C.accent,fontWeight:700,fontSize:13}}>{h}</th>
                  ))}
                </tr></thead>
                <tbody>
                  <tr style={{borderBottom:`1px solid ${C.border}`}}>
                    <td style={{padding:"8px",fontWeight:600}}>{enc.garantia||"CONTINENTE"}</td>
                    <td style={{padding:"8px",textAlign:"right"}}>{fmtE(totalDano)}</td>
                    <td style={{padding:"8px",textAlign:"right"}}>{fmtE(capCont)}</td>
                    <td style={{padding:"8px",textAlign:"right"}}>{totalDano>0&&ajustado<totalDano?`${fmtSmart(ajustado/totalDano*100)}%`:"NO"}</td>
                    <td style={{padding:"8px",textAlign:"right",fontWeight:600}}>{fmtE(ajustado)}</td>
                    <td style={{padding:"8px",textAlign:"right"}}>{fmtE(parseCap(s3?.franquiciaVal||enc.franquicia))}</td>
                    <td style={{padding:"8px",textAlign:"right",fontWeight:700,color:C.green}}>{fmtE(indemn)}</td>
                  </tr>
                </tbody>
              </table>
            </>}
            {s4Indemn&&!esErrorIA(s4Indemn)&&<div style={{fontSize:15,color:C.ink,lineHeight:1.8,whiteSpace:"pre-wrap"}}>{limpiarMarkdown(s4Indemn)}</div>}
          </>
          :<Empty msg="Completa la Sección 4 para ver el estudio de cobertura"/>}
        </Section>
        );
      })()}

      {/* ANEXOS */}
      {(()=>{
        const allFotos    = anexos?.fotos||[];
        const allCatastro = anexos?.catastro||[];
        const allMeteosim = anexos?.meteosim||[];
        const allFacturas = [...(anexos?.facturas||[]),...(s3?.facturas||[])];
        const allPresup   = anexos?.presupuestos||[];
        const allOtros    = anexos?.otros||[];
        const anyAnex = allFotos.length||allCatastro.length||allMeteosim.length||allFacturas.length||allPresup.length||allOtros.length;
        if(!anyAnex) return null;
        return (
          <div style={{marginBottom:22,paddingBottom:22,borderBottom:`1px solid ${C.border}`}}>
            <div style={{fontFamily:"'DM Sans',sans-serif",fontSize:17,fontWeight:600,color:C.ink,borderBottom:`2px solid ${C.accent}`,paddingBottom:5,marginBottom:14}}>Anexos</div>
            {[{label:"Reportaje fotográfico",items:allFotos},{label:"Info catastral",items:allCatastro},{label:"Info Meteosim",items:allMeteosim},{label:"Factura",items:allFacturas},{label:"Presupuesto",items:allPresup},{label:"Otros documentos",items:allOtros}]
              .filter(g=>g.items.length>0).map(g=>(
              <div key={g.label} style={{marginBottom:10}}>
                <div style={{fontSize:14,fontWeight:700,color:C.muted,textTransform:"uppercase",letterSpacing:".05em",marginBottom:6}}>- {g.label}.</div>
                {g.label==="Reportaje fotográfico"
                  ?<div style={{display:"flex",flexDirection:"column",gap:14}}>
                    {allFotos.map((f,i)=>{
                      const isp=!!(f.type?.includes('pdf')||f.url?.startsWith('data:application/pdf'));
                      return (
                      <div key={f.id} style={{borderRadius:6,overflow:"hidden",border:`1px solid ${C.border}`,background:"#f5f5f5"}}>
                        {isp
                          ?<iframe src={urlDe(f)} title={f.name} style={{width:"100%",height:400,border:"none",pointerEvents:"none",display:"block"}}/>
                          :<img src={urlDe(f)} alt={f.caption} style={{width:"100%",height:"auto",maxHeight:520,objectFit:"contain",display:"block"}}/>
                        }
                        <div style={{padding:"6px 10px",fontSize:13,fontWeight:700,color:C.ink}}>Foto {i+1}</div>
                        {f.caption&&<div style={{fontSize:12,padding:"0 10px 8px",color:C.muted}}>{f.caption}</div>}
                      </div>
                      );
                    })}
                  </div>
                  :<div style={{fontSize:14,color:C.muted}}>
                    {g.items.map(f=><div key={f.id} style={{display:"flex",alignItems:"center",gap:6,marginBottom:3}}>
                      <Receipt size={11} style={{color:C.muted,flexShrink:0}}/>{f.name}
                    </div>)}
                  </div>
                }
              </div>
            ))}
          </div>
        );
      })()}

      <div style={{textAlign:"center",color:C.muted,fontSize:14,fontStyle:"italic",paddingTop:8}}>
        Por nuestra parte damos por finalizada la intervención en el siniestro, quedando a su disposición ante cualquier aclaración que estimen oportuna.
      </div>
    </div>
  );
};

// Red de la consulta al Catastro: sale del navegador porque el Catastro rechaza a nuestro
// servidor. Solo buscar la dirección en el mapa pasa por /api/catastro.
const redCatastro = {
  leer: async url => {
    const r = await fetch(url,{signal:AbortSignal.timeout(15000)});
    if(!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.text();
  },
  leerImagen: async url => {
    const r = await fetch(url,{signal:AbortSignal.timeout(20000)});
    const blob = await r.blob();
    // Si algo falla, el servicio de mapas contesta con un texto en vez de una imagen.
    if(!r.ok||!blob.type.startsWith("image/")) throw new Error("El Catastro no ha devuelto un mapa");
    return new Promise((ok,mal)=>{ const f=new FileReader(); f.onload=()=>ok(f.result); f.onerror=mal; f.readAsDataURL(blob); });
  },
  geocodificar: encargo => fetch('/api/catastro',{
    method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(encargo)
  }).then(r=>r.json()),
};

// ─── SECCIÓN 1 ────────────────────────────────────────────────────────────────
const Sec1 = ({data,onChange,onPatch,enc,onTokens,onNext,onPrev,onSave,onAutoAnexo,scrollRef}) => {
  const [calSug,setCalSug]     = useState("");
  const [aiLoad,setAiLoad]     = useState(false);
  const [aiErr,setAiErr]       = useState("");
  const [catLoad,setCatLoad]   = useState(false);
  const [catErr,setCatErr]     = useState("");
  const [catOk,setCatOk]       = useState("");
  const s = f => v => onChange({...data,[f]:v});
  const esInstant = enc.tipoEncargo==="INSTANT_PAYMENT";

  // Consulta automática al Catastro: dirección -> referencia, superficie, año + captura de cartografía
  const consultarCatastro = async () => {
    setCatErr(""); setCatOk("");
    if(!enc.lugarIntervencion && !enc.municipio && !data.refCatastral){ setCatErr("Falta la referencia catastral o la dirección del lugar de intervención en los Datos del Encargo."); return; }
    setCatLoad(true);
    const r = await consultarInmueble(
      {direccion:enc.lugarIntervencion||"",municipio:enc.municipio||"",provincia:enc.provincia||"",cp:enc.codigoPostal||"",refCatastral:data.refCatastral||""},
      redCatastro
    ).catch(()=>({ok:false,error:"Error de conexión con el Catastro."}));
    setCatLoad(false);
    if(!r || (!r.ok && !r.imagen)){ setCatErr(r?.error||"No se pudieron obtener datos del Catastro."); return; }
    const finca = r.direccionCatastral?` (${r.direccionCatastral})`:"";
    const patch = datosDeCatastro(r);
    // Al volver de la consulta se escribe sobre lo más reciente, no sobre lo que había al pulsar.
    if(Object.keys(patch).length) onPatch(s1=>({...s1,...patch}));
    setCatErr(avisoDeCatastro(r));
    if(r.imagen && onAutoAnexo){
      try { await onAutoAnexo("catastro", r.imagen, `catastro-${(r.refCatastral||enc.numReferencia||'captura')}.png`, "Documento"); if(r.ok) setCatOk(`Datos y mapa del Catastro añadidos${finca}.`); }
      catch(e){ setCatErr(prev=>[prev,"No se pudo adjuntar la captura a Anexos: "+e.message].filter(Boolean).join(' · ')); }
    } else if(r.ok){ setCatOk(`Datos del Catastro añadidos${finca}. El mapa no se ha podido traer.`); }
  };

  // Auto-fill from póliza extraction on mount
  useEffect(()=>{
    const upd = rellenoRiesgo(data, enc);
    if(Object.keys(upd).length > 0) onChange({...data,...upd});
    // Depende de los campos de origen de la póliza: si la extracción llega
    // después del primer render, el auto-relleno se dispara igualmente. Las
    // guardas !data.X evitan sobrescribir ediciones del perito.
  },[enc.tipoVivienda, enc.usoVivienda, enc.ubicacionVivienda, enc.calidadPóliza]);

  // Auto-init instant text
  useEffect(()=>{
    if(esInstant && !data.textoInstant){
      // E3: solo dice "gestionado documentalmente" si la modalidad es documental.
      onChange({...data, textoInstant: textoInstantPorDefecto(enc)});
    }
    // Incluye la localización de origen: si llega tras el primer render, el
    // texto se inicializa igualmente (la guarda !data.textoInstant evita repetir).
  },[esInstant, enc.lugarIntervencion, enc.municipio]);


  const prov = findProvincia(enc.provincia);
  const arqKey   = data.tipoArqKey||"unif_aislada";
  // DT-08. Capitales, valor preexistente e infraseguro salen del motor
  // (calcReglas), la misma función que usan la vista previa, la Sección 3 y la
  // exportación. Antes esta sección repetía la fórmula a mano: daba lo mismo,
  // pero era la tercera copia de una regla que ya se había desincronizado en la
  // vista previa. Aquí solo se calcula aparte lo que es de presentación: el
  // módulo, el factor y el valor por m² antes del primer riesgo, para enseñar
  // la fórmula al perito.
  const reglas   = calcReglas(enc, data);
  const capCont  = reglas.capCont;
  const capCont2 = reglas.capCont2;
  const primerRiesgoDetectado = !!enc.primerRiesgo;
  const vPreexCalc = calcVPreexCont(data.superficieConstruida, prov?.v||"00", arqKey, data.calidad||"Media");
  const vPreex = reglas.vPreexCont;
  const modulo = getModuloArq(prov?.v||"00", arqKey, data.calidad||"Media");
  const factor = getFactorArq(arqKey);
  const infraCont = reglas.infraCont;

  if(esInstant) return (
    <div className="fade">
      <SecTitle n="1" paso={2} label="Verificación del Riesgo y Póliza" sub="Siniestro gestionado documentalmente — Instant Payment"/>

      <Card s={{marginBottom:14}}>
        <SectionLabel>Texto de la Sección 1</SectionLabel>
        <div style={{background:C.blueBg,border:"1px solid #BFDBFE",borderRadius:7,padding:"8px 12px",fontSize:14,color:C.blue,marginBottom:10}}>
          <b>Instant Payment — gestión documental.</b> El texto se genera automáticamente con la dirección del encargo. Edítalo si necesitas ajustarlo.
        </div>
        <AutoTextarea value={data.textoInstant} onChange={v=>onChange({...data,textoInstant:v})}
          minRows={3} style={{lineHeight:1.7,fontSize:15,marginBottom:8}}/>
        <Btn sm primary onClick={async ()=>{
          setAiLoad(true); setAiErr("");
          const t = await callClaude(
            "Perito de seguros. Redacta en estilo pericial, conciso. Sin título de apartado.",
            `Mejora este texto para la sección de verificación del riesgo de un informe Instant Payment. Debe incluir la localización del riesgo. No añadas hechos que no estén en el texto.
TEXTO: "${data.textoInstant||""}"
DIRECCIÓN: ${enc.lugarIntervencion||""}

${reglasRedaccionIA(enc)}`,
            onTokens, 1500, "sec1_texto"
          ).catch(()=>null);
          // E1: si la IA falla, el texto del perito se queda como estaba.
          const r = respuestaTextoIA(t, data.textoInstant);
          if(r.error) setAiErr(r.error);
          else onPatch(s1=>({...s1,textoInstant:r.texto}));
          setAiLoad(false);
        }} disabled={aiLoad}>
          {aiLoad?<><Spin/>Mejorando…</>:<><Sparkles size={12}/>Mejorar</>}
        </Btn>
        {aiErr&&<AvisoIA texto={aiErr}/>}
        {esErrorIA(data.textoInstant)&&<AvisoIA texto="Este texto es un error técnico de la IA, no una redacción. No se exportará: escribe el texto o vuelve a pulsar «Mejorar»."/>}
      </Card>

      {(enc.umbralViento||enc.umbralLluvia)&&<Card s={{marginBottom:14}}>
        <SectionLabel>Umbrales de Cobertura (Póliza)</SectionLabel>
        {enc.umbralViento&&<InfoRow label="Umbral velocidad viento" val={enc.umbralViento+" km/h"}/>}
        {enc.umbralLluvia&&<InfoRow label="Umbral precipitación lluvia" val={enc.umbralLluvia+" l/m²/h"}/>}
      </Card>}

      <NavBottom onPrev={onPrev} onNext={onNext} prevLabel="Datos del Encargo" nextLabel="Siguiente: Causas y Circunstancias"/>
    </div>
  );

  // Computed for tipo arquitectura selectors
  const n2opciones = ARQ_N2[data.tipoArqNivel1||"Residencial"]||[];
  const n3opciones = ARQ_N3[data.tipoArqNivel2||""]||[];
  const arqLabel = n3opciones.find(x=>x.k===arqKey)?.l||"";
  const vPCont = reglas.vPreexContenido;
  const infraC2 = reglas.infraContenido;
  const s1b = s1BlockStates(data,enc);

  return (
    <div className="fade">
      <SecTitle n="1" paso={2} label="Verificación del Riesgo y Póliza" sub="Datos del inmueble asegurado, capitales y detección de infraseguro"/>

      <ContextBar items={[
        {k:"Cap. continente (póliza)",v:fmtE(parseCap(enc.capitalContinente))},
        {k:"Cap. contenido (póliza)",v:fmtE(parseCap(enc.capitalContenido))},
        {k:"Primer riesgo",v:primerRiesgoDetectado?"Sí":"No",mono:false},
      ]}/>

      <ZoneLabel zone="trabajo">Datos del perito</ZoneLabel>

      <Block title="Datos del Riesgo Asegurado" done={s1b[0]}
        summary={`${data.tipoRiesgo||"tipo sin definir"} · ${data.usoVivienda||"uso sin definir"} · ${data.estado||"estado pendiente de la visita"}`}>
        <Sel label="Tipo de vivienda" value={data.tipoRiesgo} onChange={s("tipoRiesgo")} options={TIPOS_USO}
          hint={data.tipoRiesgo?"Extraído de póliza — editable":""}/>
        <Inp label="Uso de vivienda" value={data.usoVivienda||""} onChange={s("usoVivienda")}
          placeholder="Ej: Habitual, Segunda residencia, Arrendamiento…"
          hint={data.usoVivienda?"Extraído de póliza — editable":"Extraer de la descripción de la vivienda en la póliza"}/>
        <Inp label="Ubicación" value={data.ubicacion||""} onChange={s("ubicacion")}
          placeholder="Dirección o ubicación del riesgo asegurado"
          hint={data.ubicacion?"Extraído de póliza — editable":"Extraer de la descripción de la vivienda en la póliza"}/>

        <div style={{marginBottom:14}}>
          <Lbl c="Calidad de acabados"/>
          {enc.calidadPóliza&&!data.calidad&&<div style={{fontSize:13,color:C.green,marginBottom:4}}>
            Detectado en póliza: <b>{enc.calidadPóliza}</b> — seleccionado automáticamente
          </div>}
          <select value={data.calidad||(enc.calidadPóliza||"")} onChange={e=>s("calidad")(e.target.value)}
            style={{...inpStyle(false),cursor:"pointer",border:`1.5px solid ${(data.calidad||enc.calidadPóliza)?"#A7F3D0":C.border}`}}>
            <option value="">Seleccionar…</option>
            {["Básica","Media","Alta"].map(o=><option key={o}>{o}</option>)}
          </select>
          {calSug&&<div style={{background:C.greenBg,border:"1px solid #A7F3D0",borderRadius:5,padding:"7px 10px",marginTop:5,fontSize:13,color:C.green}}>
            <b>Sugerencia:</b> {data.calidad||enc.calidadPóliza} — {calSug}
          </div>}
        </div>
        <Sel label="Estado general del riesgo (rellenar tras visita)" value={data.estado} onChange={s("estado")}
          options={["Nuevo","Buen estado","Reformado","Usado","Deteriorado"]}/>
        {!data.estado&&<div style={{fontSize:13,color:C.orange,marginTop:-10,marginBottom:10,display:"flex",alignItems:"center",gap:5}}>
          <AlertTriangle size={12}/>Pendiente de rellenar tras la visita presencial</div>}
      </Block>

      {/* SUPERFICIE Y ARQUITECTURA — Catastro + Tipo de Arquitectura fusionados:
          las dos sirven para lo mismo, obtener superficie y módulo de cálculo. */}
      <Block title="Superficie y Arquitectura" done={s1b[1]}
        summary={`${data.superficieConstruida?data.superficieConstruida+" m²":"superficie sin indicar"} · ${arqLabel||"tipo de construcción sin seleccionar"}`}>
        <Btn primary full onClick={consultarCatastro} disabled={catLoad}>
          {catLoad?<><Spin/>Consultando Catastro…</>:<><FileImage size={13}/>Consultar Catastro</>}
        </Btn>
        {catErr&&<div style={{background:C.orangeBg,border:"1px solid #FED7AA",borderRadius:6,padding:"8px 10px",marginTop:8,fontSize:13,color:C.orange}}>{catErr}</div>}
        {catOk&&!catErr&&<div style={{background:C.greenBg,border:"1px solid #A7F3D0",borderRadius:6,padding:"8px 10px",marginTop:8,fontSize:13,color:C.green,display:"flex",alignItems:"center",gap:6}}><Check size={12}/>{catOk} Comprueba que es el inmueble asegurado.</div>}
        <a href={`https://www1.sedecatastro.gob.es/cartografia/mapa.aspx?buscar=S&del=&muni=&cp=${encodeURIComponent(enc.lugarIntervencion||"")}`}
          target="_blank" rel="noreferrer"
          style={{display:"flex",alignItems:"center",gap:8,background:C.white,color:C.blue,border:`1px solid ${C.border}`,borderRadius:7,
            padding:"8px 16px",fontSize:14,fontWeight:600,textDecoration:"none",margin:"12px 0",justifyContent:"center"}}>
          <ExternalLink size={13}/>Abrir Sede del Catastro (consulta manual)
        </a>
        <Inp label="Referencia Catastral" value={data.refCatastral} onChange={s("refCatastral")} placeholder="Ej: 0731107EG1303S0001UG"/>
        <div className="grid2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
          <Inp label="Superficie construida (m²)" value={data.superficieConstruida} onChange={s("superficieConstruida")} type="number"/>
          <Inp label="Año de construcción" value={data.anoConstruccion} onChange={s("anoConstruccion")} type="number"/>
        </div>

        <div style={{height:1,background:C.border,margin:"14px 0"}}/>
        <div style={{fontSize:14,color:C.muted,marginBottom:12}}>Selecciona el tipo para calcular el valor preexistente del continente.</div>

        {/* Nivel 1 */}
        <div style={{marginBottom:12}}>
          <Lbl c="Categoría principal"/>
          <div style={{display:"flex",gap:10,marginTop:4}}>
            {["Residencial","No residencial"].map(n1=>(
              <div key={n1} onClick={()=>onChange({...data,tipoArqNivel1:n1,tipoArqNivel2:"",tipoArqKey:""})}
                style={{flex:1,padding:"10px 12px",borderRadius:7,cursor:"pointer",textAlign:"center",
                  border:`2px solid ${(data.tipoArqNivel1||"Residencial")===n1?C.accent:C.border}`,
                  background:(data.tipoArqNivel1||"Residencial")===n1?C.accentLight:C.white,
                  fontWeight:700,fontSize:15,color:(data.tipoArqNivel1||"Residencial")===n1?C.accent:C.ink}}>
                {n1}
              </div>
            ))}
          </div>
        </div>

        {/* Nivel 2 */}
        <div style={{marginBottom:12}}>
          <Lbl c="Tipo de uso"/>
          <select value={data.tipoArqNivel2||""} onChange={e=>onChange({...data,tipoArqNivel2:e.target.value,tipoArqKey:""})}
            style={{...inpStyle(false),cursor:"pointer"}}>
            <option value="">Seleccionar tipo…</option>
            {n2opciones.map(o=><option key={o} value={o}>{o}</option>)}
          </select>
        </div>

        {/* Nivel 3 */}
        {n3opciones.length>0&&<div style={{marginBottom:12}}>
          <Lbl c="Subtipo específico"/>
          <select value={arqKey||""} onChange={e=>onChange({...data,tipoArqKey:e.target.value})}
            style={{...inpStyle(false),cursor:"pointer",border:`1.5px solid ${arqKey?"#A7F3D0":C.border}`}}>
            <option value="">Seleccionar subtipo…</option>
            {n3opciones.map(o=><option key={o.k} value={o.k}>{o.l}</option>)}
          </select>
        </div>}

        {/* Módulo €/m² resultante */}
        {arqKey&&data.superficieConstruida&&(
          <div style={{background:C.accentLight,border:"1px solid #F0C0C0",borderRadius:7,padding:"10px 13px",fontSize:14}}>
            <div style={{fontWeight:700,color:C.accent,marginBottom:4}}>Módulo de cálculo</div>
            <div style={{color:C.muted}}>
              {fmt(modulo)} €/m² × {fmt(parseFloat(data.superficieConstruida))} m² × {factor.toFixed(3)} (factor completo) = <b style={{color:C.ink,fontSize:15}}>{fmtE(vPreexCalc)}</b>
            </div>
            <div style={{fontSize:12,color:C.muted,marginTop:3}}>
              Factor incluye: gastos generales (13%), SS (1%), BI (6%), IVA, honorarios y tasas — según tablas
            </div>
          </div>
        )}
      </Block>

      {/* CAPITALES ASEGURADOS — los dos capitales editables, agrupados */}
      <Block title="Capitales Asegurados" done={s1b[2]}
        summary={`Continente ${fmtE(capCont)} · Contenido ${fmtE(capCont2)}`}>
        {capCont===0&&<div style={{background:"#FEF3C7",border:"1px solid #FCD34D",borderRadius:7,padding:"10px 13px",marginBottom:12,fontSize:14,color:"#92400E",lineHeight:1.6}}>
          <b style={{display:"inline-flex",alignItems:"center",gap:5}}><AlertTriangle size={12}/>Capital asegurado no detectado.</b> Introduce el valor manualmente desde la póliza.
        </div>}
        <EuroInput label="Capital asegurado continente (de la póliza)" value={data.capContOverride!=null?data.capContOverride:enc.capitalContinente}
          onChange={v=>onChange({...data,capContOverride:v})}
          hint="Introduce el valor que figura en la póliza"/>
        <EuroInput label="Capital asegurado contenido (de la póliza)" value={data.capCont2Override!=null?data.capCont2Override:(enc.capitalContenido||0)}
          onChange={v=>onChange({...data,capCont2Override:v})}
          hint="Si la póliza no asegura contenido, déjalo en 0,00 €"/>
        <div style={{marginBottom:0}}>
          <Lbl c="Valor preexistente del contenido (editable)"/>
          <div style={{fontSize:13,color:C.muted,marginBottom:6}}>Por defecto igual al capital asegurado. Puedes ajustarlo si es necesario.</div>
          <EuroInput label="" value={data.vPreexContenido!=null?data.vPreexContenido:enc.capitalContenido}
            onChange={v=>onChange({...data,vPreexContenido:v})}
            hint=""/>
        </div>
      </Block>

      <ZoneLabel zone="resultado">Resultado</ZoneLabel>

      {primerRiesgoDetectado&&<div style={{background:C.blueBg,border:"1px solid #BFDBFE",borderRadius:7,padding:"9px 12px",fontSize:14,color:C.blue,marginBottom:10}}>
        <b style={{display:"inline-flex",alignItems:"center",gap:5}}><Info size={12}/>Continente a primer riesgo contratado en póliza.</b> El valor preexistente es igual al capital asegurado.
      </div>}

      {!primerRiesgoDetectado&&<Formula>
        <b style={{fontWeight:600,fontVariantNumeric:"tabular-nums"}}>V.Preexistente</b> = Módulo €/m² × Superficie × Factor &nbsp;·&nbsp; <b style={{fontWeight:600,fontVariantNumeric:"tabular-nums"}}>Infraseguro %</b> = (V.Preexistente − V.Asegurado) / V.Preexistente × 100
        {arqKey&&data.superficieConstruida&&<div style={{color:C.muted,marginTop:4}}>
          Continente: {fmt(modulo)} €/m² × {fmt(parseFloat(data.superficieConstruida))} m² × {factor.toFixed(3)} = <b>{fmtE(vPreexCalc)}</b>
          {infraCont>0&&<> &nbsp;→&nbsp; ({fmtE(vPreexCalc)} − {fmtE(capCont)}) / {fmtE(vPreexCalc)} × 100 = <b>{fmt(infraCont)} %</b></>}
        </div>}
      </Formula>}

      <ResultTable cols={["Bloque","Valor asegurado","Valor preexistente","Infraseguro"]}>
        <tr style={{borderBottom:`1px solid ${C.border}`,background:infraCont>0?C.redBg:"transparent"}}>
          <td style={{padding:"8px 10px",fontWeight:600}}>Continente</td>
          <td style={{padding:"8px 10px",textAlign:"right",fontWeight:600,fontVariantNumeric:"tabular-nums"}}>{fmtE(capCont)}</td>
          <td style={{padding:"8px 10px",textAlign:"right",fontWeight:600,fontVariantNumeric:"tabular-nums"}}>{fmtE(vPreex)}</td>
          <td style={{padding:"8px 10px",textAlign:"right",fontWeight:700,fontVariantNumeric:"tabular-nums",color:infraCont>0?C.red:C.green}}>{fmt(infraCont)} %</td>
        </tr>
        <tr style={{background:infraC2>0?C.redBg:"transparent"}}>
          <td style={{padding:"8px 10px",fontWeight:600}}>Contenido</td>
          <td style={{padding:"8px 10px",textAlign:"right",fontWeight:600,fontVariantNumeric:"tabular-nums"}}>{fmtE(capCont2)}</td>
          <td style={{padding:"8px 10px",textAlign:"right",fontWeight:600,fontVariantNumeric:"tabular-nums"}}>{fmtE(vPCont)}</td>
          <td style={{padding:"8px 10px",textAlign:"right",fontWeight:700,fontVariantNumeric:"tabular-nums",color:infraC2>0?C.red:C.green}}>{fmt(infraC2)} %</td>
        </tr>
      </ResultTable>

      {!primerRiesgoDetectado&&arqKey&&data.superficieConstruida&&(
        <div style={{fontSize:13,color:C.muted,marginTop:8}}>
          {fmt(parseFloat(data.superficieConstruida))} m² × {fmt(modulo)} €/m² × {factor.toFixed(3)} = {fmtE(vPreexCalc)} · {arqLabel}
        </div>
      )}
      {/* Avisos de infraseguro absurdo. Un infraseguro por encima del 90 % casi
          siempre significa que falta un dato —lo más habitual, que el capital
          está a primer riesgo y no se ha marcado—, no que el riesgo esté así
          de mal asegurado. Antes esto pasaba en silencio y con el semáforo en
          verde. Es un aviso, no un bloqueo. Ver lib/dominio/alertas.js. */}
      {avisosDelRiesgo(enc, data).map(av => (
        <div key={av.bloque} style={{background:C.redBg,border:`1.5px solid ${C.red}`,borderRadius:8,padding:"12px 14px",marginTop:10}}>
          <div style={{display:"flex",alignItems:"flex-start",gap:8,fontSize:14,fontWeight:700,color:C.red,marginBottom:6}}>
            <AlertTriangle size={15} style={{flexShrink:0,marginTop:1}}/>{av.titulo}
          </div>
          <div style={{fontSize:13.5,color:C.ink,lineHeight:1.6,marginBottom:8}}>{av.detalle}</div>
          <ul style={{margin:0,paddingLeft:18,fontSize:13.5,color:C.ink,lineHeight:1.65}}>
            {av.motivos.map((m,i)=><li key={i} style={{marginBottom:3}}>{m}</li>)}
          </ul>
        </div>
      ))}

      {infraCont>0&&infraCont<UMBRAL_INFRASEGURO_SOSPECHOSO&&<div style={{background:C.orangeBg,border:"1px solid #FED7AA",borderRadius:6,padding:"8px 10px",marginTop:8,fontSize:13,color:C.orange}}>
        <b style={{display:"inline-flex",alignItems:"center",gap:5}}><AlertTriangle size={12}/>Infraseguro continente {fmt(infraCont)}%</b> — Regla proporcional: coeficiente {(capCont/vPreex).toFixed(4)}
      </div>}
      {infraC2>0&&infraC2<UMBRAL_INFRASEGURO_SOSPECHOSO&&<div style={{background:C.orangeBg,border:"1px solid #FED7AA",borderRadius:6,padding:"8px 10px",marginTop:8,fontSize:13,color:C.orange}}>
        <b style={{display:"inline-flex",alignItems:"center",gap:5}}><AlertTriangle size={12}/>Infraseguro contenido {fmt(infraC2)}%</b> — Regla proporcional: coeficiente {(capCont2/vPCont).toFixed(4)}
      </div>}

      <NavBottom onPrev={onPrev} onNext={onNext} prevLabel="Datos del Encargo" nextLabel="Siguiente: Causas y Circunstancias"/>
    </div>
  );
};

// ─── SECCIÓN 2 ────────────────────────────────────────────────────────────────
const Sec2 = ({data,onChange,onPatch,enc,onTokens,onNext,onPrev,onSave,onAutoAnexo,scrollRef}) => {
  const [improving,setImproving] = useState(false);
  const [saved,setSaved]         = useState(false);
  const [meteoLoad,setMeteoLoad] = useState(false);
  const [meteoErr,setMeteoErr]   = useState("");
  const [iaErr,setIaErr]         = useState("");
  const s = f => v => onChange({...data,[f]:v});
  const esAtmosferico = esSiniestroAtmosferico(enc);

  // Consulta automática a la estación oficial más cercana (XEMA en Cataluña, AEMET en el resto)
  const consultarMeteo = async () => {
    setMeteoErr("");
    if(!enc.fechaSiniestro){ setMeteoErr("Falta la fecha del siniestro en los Datos del Encargo. Complétala para poder consultar."); return; }
    setMeteoLoad(true);
    const d = await fetchMeteo(enc).catch(()=>({ok:false,error:"Error de conexión con el servicio meteorológico."}));
    if(!d || !d.ok){ setMeteoErr(d?.error||"No se pudieron obtener datos meteorológicos."); setMeteoLoad(false); return; }
    // Redacción pericial del párrafo a partir de los datos medidos
    const texto = await pedirIA(peticionMeteo(d, enc), onTokens).catch(()=>null);
    // E1: los datos medidos se guardan igualmente; el párrafo, solo si la IA respondió bien.
    const errTexto = mensajeErrorIA(texto);
    onPatch(s2=>({...s2, meteo:{...d, texto:errTexto?"":texto}}));
    if(errTexto) setMeteoErr("Datos meteorológicos obtenidos, pero no se ha podido redactar el párrafo: "+errTexto);
    setMeteoLoad(false);
    if(d.imagen && onAutoAnexo){
      onAutoAnexo("meteosim", d.imagen, `${(d.red||'xema').toLowerCase()}-${d.codiEstacio||'estacio'}-${(enc.fechaSiniestro||'').replace(/\//g,'-')}.png`, "Documento")
        .catch(e=>setMeteoErr(prev=>[prev,"No se pudo adjuntar la captura del mapa a Anexos: "+e.message].filter(Boolean).join(' · ')));
    }
  };

  const improve = async () => {
    if(!data.textoRaw) return;
    setImproving(true); setIaErr("");
    const text = await callClaude(
      "Perito de seguros. Redacta en estilo pericial, conciso. Sin título de apartado.",
      `Mejora este texto para causas y circunstancias del siniestro. Técnico, conciso:
CONTEXTO: ${enc.causa||""} — ${enc.lugarIntervencion||""}
"${data.textoRaw}"

${reglasRedaccionIA(enc)}`,
      onTokens, 1500, "sec2_texto"
    ).catch(()=>null);
    // E1: un error de la IA no sustituye al texto que ya había.
    const r = respuestaTextoIA(text, data.textoAI);
    if(r.error) setIaErr(r.error);
    else onPatch(s2=>({...s2,textoAI:r.texto,aiApplied:false}));
    setImproving(false);
  };

  const handleSave = () => { onSave?.(); setSaved(true); setTimeout(()=>setSaved(false),2500); };

  const hayResultado = !!(data.meteo||data.textoAI);
  const s2b = s2BlockStates(data,enc);
  return (
    <div className="fade">
      <SecTitle n="2" paso={3} label="Causas y Circunstancias" sub="Describe el siniestro — por voz o texto."/>

      <ContextBar items={[
        {k:"Garantía",v:enc.garantia||enc.causa||"—",mono:false},
        (enc.umbralViento||enc.umbralLluvia)&&{k:"Umbral viento",v:enc.umbralViento?enc.umbralViento+" km/h":"—"},
        (enc.umbralViento||enc.umbralLluvia)&&{k:"Umbral lluvia",v:enc.umbralLluvia?enc.umbralLluvia+" l/m²/h":"—"},
      ]}/>

      <ZoneLabel zone="trabajo">Datos del perito</ZoneLabel>

      <Block title="Descripción del Siniestro" done={s2b[0]}
        summary={data.textoRaw||data.textoAI ? (data.textoRaw||data.textoAI).slice(0,140)+((data.textoRaw||data.textoAI).length>140?"…":"") : "Sin describir todavía"}>
        <NotasVisita notas={enc.notasVisita} texto={data.textoRaw} onUsar={s("textoRaw")} C={C}/>
        <VoiceBox value={data.textoRaw||""} onChange={s("textoRaw")}
          onImprove={improve} improving={improving}
          onApply={()=>onChange({...data,aiApplied:true})} applied={data.aiApplied}
          placeholder="Describe el siniestro: cómo ocurrió, qué daños encontraste, qué te dijeron los afectados…" rows={5}/>
        {iaErr&&<AvisoIA texto={iaErr}/>}
      </Block>

      {/* CONSULTA METEOROLÓGICA — solo si el siniestro es atmosférico */}
      {esAtmosferico&&(
        <Block title="Verificación Meteorológica" done={s2b[1]}
          summary={data.meteo?`Estación ${data.meteo.estacio} · ${data.meteo.distanciaKm} km`:"Sin consultar todavía"}>
          <div style={{background:C.blueBg,border:"1px solid #BFDBFE",borderRadius:7,padding:"9px 12px",fontSize:14,color:C.blue,marginBottom:12}}>
            Consulta automática a la estación automática oficial más cercana al lugar del siniestro. Compara el viento y la lluvia registrados el día del siniestro con los umbrales de la póliza.
          </div>
          <div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"}}>
            <Btn outline onClick={consultarMeteo} disabled={meteoLoad}>
              {meteoLoad?<><Loader2 size={12} style={{animation:"spin 1s linear infinite"}}/>Consultando…</>:<><Search size={12}/>{data.meteo?"Volver a consultar":"Consultar datos meteorológicos"}</>}
            </Btn>
            {data.meteo&&<span style={{fontSize:13,color:C.green,display:"flex",alignItems:"center",gap:4}}><Check size={12}/>Estación {data.meteo.estacio} · {data.meteo.distanciaKm} km</span>}
          </div>
          {meteoErr&&<div style={{marginTop:10,background:C.orangeBg,border:"1px solid #FDE68A",borderRadius:7,padding:"8px 12px",fontSize:14,color:C.orange}}>{meteoErr}</div>}
        </Block>
      )}

      {hayResultado&&<ZoneLabel zone="resultado">Resultado</ZoneLabel>}

      {data.meteo&&(
        <Card s={{marginBottom:14}}>
          <MeteoTabla m={data.meteo} enc={enc}/>
          {avisoMeteo(data.meteo,enc)&&<div style={{marginTop:10,background:C.orangeBg,border:"1px solid #FDE68A",borderRadius:7,padding:"8px 12px",fontSize:14,color:C.orange}}>{avisoMeteo(data.meteo,enc)}</div>}
          <div style={{marginTop:12}}>
            <SectionLabel>Texto pericial meteorológico<AutoBadge>Automático</AutoBadge></SectionLabel>
            <AutoTextarea value={data.meteo.texto} onChange={v=>onChange({...data,meteo:{...data.meteo,texto:v}})}
              minRows={4} style={{fontSize:15}}
              placeholder="El texto se genera automáticamente tras la consulta. Puedes editarlo."/>
            <div style={{fontSize:13,color:C.muted,marginTop:4}}>Este bloque (tabla + texto) se incluye en la Sección 2 del informe exportado.</div>
          </div>
        </Card>
      )}

      {data.textoAI&&(
        <Card s={{marginBottom:14}}>
          <SectionLabel>Texto Pericial<AutoBadge>Automático</AutoBadge></SectionLabel>
          <div style={{display:"flex",gap:6,marginBottom:8}}>
            <Btn sm ghost onClick={improve} disabled={improving}><RefreshCw size={10}/>Regenerar</Btn>
            <Btn sm outline onClick={()=>onChange({...data,aiApplied:true})}>{data.aiApplied?<><Check size={10}/>Aplicado</>:<><Check size={10}/>Aplicar al informe</>}</Btn>
          </div>
          {esErrorIA(data.textoAI)&&<AvisoIA texto="Este texto es un error técnico de la IA, no una redacción. No se exportará: el informe usará tu descripción. Pulsa «Regenerar» o bórralo."/>}
          <AutoTextarea value={data.textoAI} onChange={v=>onChange({...data,textoAI:v,aiEdited:true})}
            minRows={6} style={{fontSize:15}}/>
          {data.aiEdited&&<div style={{fontSize:13,color:C.orange,marginTop:3}}>Texto editado manualmente</div>}
        </Card>
      )}


      <NavBottom onPrev={onPrev} onSave={handleSave} onNext={onNext} saved={saved}
        prevLabel="Verificación del Riesgo" nextLabel="Siguiente: Valoración de Daños"/>
    </div>
  );
};

// ─── SECCIÓN 3 ────────────────────────────────────────────────────────────────
// Definido a nivel de módulo (no dentro de Sec3): si se define dentro del componente,
// React lo trata como un tipo nuevo en cada render y desmonta/remonta el <input> en cada
// tecla, perdiendo el foco. A nivel de módulo su identidad es estable entre renders.
const InpCell = ({val,onChange:oc,type="text",w=60,min,max}) => (
  <input type={type} value={val||""} min={min} max={max} onChange={e=>oc(type==="number"?+e.target.value:e.target.value)}
    style={{width:w,padding:"2px 4px",border:`1px solid ${C.border}`,borderRadius:3,fontSize:12,
      fontVariantNumeric:type==="number"?"tabular-nums":"normal",fontWeight:type==="number"?600:400,textAlign:type==="number"?"right":"left"}}/>
);

// Conserva lo que se está escribiendo hasta salir del campo: si no, al teclear
// «0,5» el primer cero se borraría.
const NumMovil = ({val,max,onChange:oc}) => {
  const [texto,setTexto] = useState(null);
  return <input type="number" inputMode="decimal" min={0} max={max} value={texto??(val||"")}
    onChange={e=>{setTexto(e.target.value);oc(+e.target.value);}} onBlur={()=>setTexto(null)}/>;
};

// Partida en tarjeta, para móvil. Edita la misma partida que la fila de la
// tabla y con las mismas funciones; los importes llegan ya calculados.
const PartidaCard = ({p,pr,vRepos,ivaAmt,vReal,showIVA,showDepr,perceptores,onCampo,onIVA,onSubir,onBajar,onBorrar}) => {
  const [abierta,setAbierta] = useState(!p.desc&&!p.oficio&&!p.indirecto);
  const linea = (k,v,destacado) => <div style={{display:"flex",justifyContent:"space-between",gap:10,fontSize:destacado?17:15,padding:"3px 0",color:destacado?C.ink:C.muted,fontWeight:destacado?700:400}}>
    <span>{k}</span><span style={{fontVariantNumeric:"tabular-nums",color:C.ink,whiteSpace:"nowrap"}}>{v}</span></div>;
  const num = (campo,etiqueta,max) => <label>{etiqueta}<NumMovil val={p[campo]} max={max} onChange={v=>onCampo(campo,v)}/></label>;
  return (
    <article className="partida-card" style={p.cobertura===false?{borderLeft:`5px solid ${C.red}`}:undefined}>
      {p.oficio&&<div style={{fontSize:13,fontWeight:700,color:C.muted}}>{p.oficio}</div>}
      <h4 style={{fontSize:17,fontWeight:600,lineHeight:1.35,marginBottom:6,overflowWrap:"anywhere"}}>{p.desc||"Partida sin descripción"}</h4>
      {p.cobertura===false&&<div style={{fontSize:14,fontWeight:700,color:C.red,marginBottom:4}}>Sin cobertura</div>}
      {linea(`${pr.uds||1} × ${fmt(pr.p||0)} €`,`${fmt(vRepos)} €`)}
      {showIVA&&p.ivaOn&&linea(`IVA ${p.iva||21} %`,`${fmt(ivaAmt)} €`)}
      {showDepr&&p.depr&&linea("Depreciación",`${p.pctDepr||0} %`)}
      {linea("Valor real",`${fmt(vReal)} €`,true)}
      {p.perceptor&&p.perceptor!=="Asegurado"&&linea("Perceptor",p.perceptor)}
      {abierta&&<div style={{display:"grid",gap:12,borderTop:`1px solid ${C.border}`,marginTop:10,paddingTop:12}}>
        <label>Descripción<input value={p.desc||""} onChange={e=>onCampo("desc",e.target.value)}/></label>
        <label>Oficio<input value={p.oficio||""} onChange={e=>onCampo("oficio",e.target.value.toUpperCase())}/></label>
        {p.indirecto
          ?<div style={{fontSize:14,color:C.muted}}>El precio se calcula solo: {PCT_INDIRECTO} % del subtotal.</div>
          :<div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>{num("uds","Unidades")}{num("p","Precio unitario €")}</div>}
        {showIVA&&<div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,alignItems:"center"}}>
          <label className="casilla"><input type="checkbox" checked={!!p.ivaOn} onChange={e=>onIVA(e.target.checked)}/>IVA</label>
          {p.ivaOn&&<select aria-label="Porcentaje de IVA" value={p.iva||21} onChange={e=>onCampo("iva",+e.target.value)}><option value={10}>10 %</option><option value={21}>21 %</option></select>}
        </div>}
        {showDepr&&<div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,alignItems:"center"}}>
          <label className="casilla"><input type="checkbox" checked={!!p.depr} onChange={e=>onCampo("depr",e.target.checked)}/>Depreciación</label>
          {p.depr&&num("pctDepr","Porcentaje %",100)}
        </div>}
        <label>Perceptor<select value={p.perceptor||"Asegurado"} onChange={e=>onCampo("perceptor",e.target.value)}>
          {[...new Set([...perceptores,p.perceptor].filter(Boolean))].map(o=><option key={o} value={o}>{o}</option>)}</select></label>
        <label className="casilla"><input type="checkbox" checked={p.cobertura!==false} onChange={e=>onCampo("cobertura",e.target.checked)}/>Tiene cobertura</label>
        <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
          {onSubir&&<button className="pie-chip" onClick={onSubir}>Subir</button>}
          {onBajar&&<button className="pie-chip" onClick={onBajar}>Bajar</button>}
          <button className="pie-chip" style={{color:C.red}} onClick={()=>{if(confirm("¿Eliminar esta partida?"))onBorrar();}}>Eliminar</button>
        </div>
      </div>}
      <button className="btn-g" style={{width:"100%",marginTop:10,padding:"8px 14px"}} aria-expanded={abierta} onClick={()=>setAbierta(a=>!a)}>{abierta?"Hecho":"Editar partida"}</button>
    </article>
  );
};

const Sec3 = ({data,onChange,onPatch,enAnexos,onTraerAnexos,enc,s1,token,userId,informeId,onTokens,onNext,onPrev,onSave,scrollRef}) => {
  // Escrituras que llegan tarde, al volver de la IA o de una subida. Cambian
  // solo sus campos, sobre el estado más reciente de la Sección 3: con
  // onChange({...data,…}) se pisaba todo lo hecho mientras tanto —lo que el
  // perito escribía durante la espera, o la `url` de una factura que
  // terminaba de subirse (DT-13)—.
  const setLate = patch => onPatch ? onPatch(s3=>({...s3,...patch})) : onChange({...data,...patch});
  // I-10: tabla generada por la IA + registro de lo que propuso, en la misma
  // escritura tardía (sobre el estado más reciente de la Sección 3).
  // P-28: solo sustituye la tabla si no ha cambiado desde que se pulsó el
  // botón (`huellaAntes`); si cambió, conserva la del perito y deja la
  // propuesta de la IA en la trazabilidad como no aplicada.
  // Devuelve true (aplicada), false (no sustituida) o undefined (descartada:
  // otro expediente o editor cerrado).
  const setLateTablaIA = (partidas, tipo, documentos=[], huellaAntes) => {
    const registro = registroExtraccionPartidas({tipo, fecha:new Date().toISOString(), modelo:MODELO_IA, documentos, partidas});
    let aplicada;
    const fn = s3 => { const r = aplicarTablaIA({s3, huellaAntes, partidas, registro}); aplicada = r.aplicada; return r.s3; };
    if(onPatch) onPatch(fn); else onChange(fn(data));
    return aplicada;
  };
  const [improving,setImproving] = useState(false);
  const [iaErr,setIaErr]         = useState("");
  const [genLoad,setGenLoad]     = useState(false);
  const [genMsg,setGenMsg]       = useState(null); // {tipo:"error"|"aviso", texto}
  const [editParams,setEditParams] = useState(false); // despliega Parámetros de Garantía bajo el contexto
  const [saved,setSaved]         = useState(false);
  const [dragIdx,setDragIdx]     = useState(null);
  const [overIdx,setOverIdx]     = useState(null);
  const facRef                   = useRef();
  const s = f => v => onChange({...data,[f]:v});

  const partidas  = data.partidas||[];
  const modoVal   = data.modoValoracion||"baremo";   // baremo | presupuesto | factura
  const facturas  = data.facturas||[];
  const esBaremo  = modoVal==="baremo";
  const esPresup  = modoVal==="presupuesto";
  const esFactura = modoVal==="factura";
  const docMode   = esPresup||esFactura;             // requiere adjuntar documento
  const reparador = data.perceptorTipo==="reparador";
  const showIVA   = !esPresup;                        // presupuesto: sin columna IVA
  const showDepr  = !(docMode&&reparador);           // reparador: sin depreciación

  // Usa la fuente única global calcPartida
  const calc = calcPartida;
  const rowsActivas = getPartidas(data);
  // Subtotal de reposición de las partidas con cobertura SIN los costes indirectos
  const baseReposCov = sumRepos((partidas||[]).filter(x=>!x.indirecto&&x.cobertura!==false));
  const totRepos = sumRepos(rowsActivas);
  const totIVA   = sumIVA(rowsActivas);
  const totReal  = sumReal(rowsActivas);
  // Partidas activas por garantía, para las tablas Continente/Contenido y el resumen de daños
  const esContenido = p => p.garantia==="contenido";
  const partidasCont  = partidas.filter(p=>!esContenido(p));
  const partidasCont2 = partidas.filter(esContenido);
  const activasCont   = rowsActivas.filter(p=>!esContenido(p));
  const activasCont2  = rowsActivas.filter(esContenido);
  const totNuevoCont  = sumRepos(activasCont),  totRealCont  = sumReal(activasCont);
  const totNuevoCont2 = sumRepos(activasCont2), totRealCont2 = sumReal(activasCont2);
  const reglas   = calcReglas(enc, s1);
  const totAjustado = sumAjustado(enc, s1, data);
  const indemn   = calcIndemnizacion(enc, s1, data);

  // Validación: sin negativos en uds/precio; IVA y depreciación acotados a 0–100.
  // Evita que valores fuera de rango (tecleados o extraídos por la IA) corrompan la indemnización.
  const clampNum = (v,min,max) => { const n=+v; if(!isFinite(n)) return min; return Math.min(max,Math.max(min,n)); };
  const P_LIMITS = {uds:[0,Infinity], p:[0,Infinity], iva:[0,100], pctDepr:[0,100]};
  const clampField = (f,v) => P_LIMITS[f]?clampNum(v,P_LIMITS[f][0],P_LIMITS[f][1]):v;
  const sanP = sanearPartida;
  const updP = (i,f,v) => onChange({...data,partidas:partidas.map((p,idx)=>idx===i?{...p,[f]:clampField(f,v)}:p)});
  const delP = i => onChange({...data,partidas:partidas.filter((_,idx)=>idx!==i)});
  const addRow = garantia => onChange({...data,partidas:[...partidas,{id:Date.now()+Math.random(),oficio:"",desc:"",uds:1,p:0,ivaOn:false,iva:0,depr:false,pctDepr:0,perceptor:"Asegurado",garantia:garantia||"continente",cobertura:true}]});
  // Checkbox de IVA: al marcar aplica 21% por defecto (editable 10/21); al desmarcar, IVA=0
  const toggleIVA = (i,on) => onChange({...data,partidas:partidas.map((p,idx)=>idx===i?{...p,ivaOn:on,iva:on?(p.iva||21):0}:p)});
  // Reordenar filas manualmente (drag & drop)
  const moveRow = (from,to) => {
    if(from==null||to==null||from===to) return;
    const arr=[...partidas]; const [m]=arr.splice(from,1); arr.splice(to,0,m);
    onChange({...data,partidas:arr});
  };
  const setPerceptorTipo = t => onChange({...data,perceptorTipo:data.perceptorTipo===t?null:t});
  // Perjudicados (opcional): el perito los nombra y se añaden como perceptores
  const perjudicados = data.perjudicados||[];
  const addPerjudicado = () => onChange({...data,perjudicados:[...perjudicados,{id:Date.now()+Math.random(),nombre:""}]});
  const updPerjudicado = (id,v) => onChange({...data,perjudicados:perjudicados.map(p=>p.id===id?{...p,nombre:v}:p)});
  const delPerjudicado = id => onChange({...data,perjudicados:perjudicados.filter(p=>p.id!==id)});
  const setHayPerjudicados = v => onChange({...data,hayPerjudicados:v,perjudicados:v&&perjudicados.length===0?[{id:Date.now()+Math.random(),nombre:""}]:perjudicados});
  // Opciones del campo Perceptor: Asegurado · (perjudicados nombrados) · Reparador
  const perceptorOpciones = ["Asegurado",...(data.hayPerjudicados?perjudicados.map(p=>p.nombre).filter(Boolean):[]),"Reparador"];
  // Auto-activar regla proporcional cuando se detecta infraseguro (editable después)
  useEffect(()=>{
    const patch = rellenoReglas(data, enc, s1);
    if(Object.keys(patch).length) onChange({...data,...patch});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[reglas.infraCont,reglas.infraContenido]);

  // Auto-rellenar concepto de garantía y franquicia desde encargo/póliza (editable después)
  useEffect(()=>{
    const patch = rellenoGarantia(data, enc||{});
    if(Object.keys(patch).length) onChange({...data,...patch});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[enc?.garantia,enc?.causa,enc?.franquicia]);

  const handleSave = () => { onSave?.(); setSaved(true); setTimeout(()=>setSaved(false),2500); };

  // ── AI: mejorar texto descripción ────────────────────────────────────────
  const improveText = async () => {
    if(!data.textoRaw) return;
    setImproving(true); setIaErr("");
    const text = await callClaude(
      "Perito de seguros. Redacta en estilo pericial, conciso. Sin título de apartado.",
      `Mejora este texto para el apartado de valoración de daños. Directo, técnico, sin redundancias:
CAUSA: ${enc.causa||""} | GARANTÍA: ${enc.garantia||""}
TEXTO: "${data.textoRaw}"

${reglasRedaccionIA(enc)}`,
      onTokens, 1500, "sec3_texto"
    ).catch(()=>null);
    // E1: un error de la IA no sustituye al texto que ya había.
    const r = respuestaTextoIA(text, data.textoAI);
    if(r.error) setIaErr(r.error);
    else setLate({textoAI:r.texto});
    setImproving(false);
  };

  // ── AI: generar tabla desde descripción usando Baremo ────────────────────
  const genFromBaremo = async () => {
    const desc = data.textoAI||data.textoRaw;
    if(!desc){ setGenMsg({tipo:"aviso",texto:"Escribe primero la descripción de los daños: la tabla se genera a partir de ese texto."}); return; }
    setGenLoad(true); setGenMsg(null);
    const huellaAntes = huellaTabla(data.partidas); // P-28
    const pet = peticionBaremo(desc, enc);
    const raw = await callClaude(pet.system, pet.contenido, onTokens, pet.maxTok, pet.seccion).catch(()=>'{"partidas":[]}');
    const j = parseJSON(raw);
    const err = iaError(j);
    if(err){ setGenLoad(false); setGenMsg({tipo:"error",texto:err}); return; }
    if(j.partidas?.length>0){
      const {partidas:rows, sinPrecio} = partidasDeBaremo(j);
      const aplicada = setLateTablaIA(rows.map(sanP), "baremo", [], huellaAntes);
      setGenMsg(mensajeTrasTablaIA({aplicada, tipo:"baremo", mensajeNormal: sinPrecio>0
        ? {tipo:"aviso",texto:`Tabla generada. ${sinPrecio} ${sinPrecio===1?"partida no está":"partidas no están"} en el baremo: revisa su precio, se ${sinPrecio===1?"ha añadido":"han añadido"} a 0 €.`}
        : null}));
    } else {
      setGenMsg({tipo:"aviso",texto:"La IA no ha encontrado partidas del baremo que encajen con esta descripción. Detalla más los daños (material, superficie, estancia) y vuelve a intentarlo."});
    }
    setGenLoad(false);
  };

  // ── AI: extraer tabla desde facturas/presupuestos ─────────────────────────
  const extractFromFacturas = async () => {
    if(!facturas.length) return;
    setGenLoad(true); setGenMsg(null);
    let all=[];
    let hadError=false;
    let tooBig=[];
    const leidas=[]; // I-10: facturas que la IA llegó a leer
    const huellaAntes = huellaTabla(data.partidas); // P-28
    // DT-13: cada factura se lee de donde esté (memoria o Storage), y las que
    // se perdieron se dicen por su nombre en vez de saltarse en silencio.
    const {disponibles, perdidas} = fuentesDeFacturas(facturas);
    for(const {factura:fac, fuente} of disponibles){
      let blob = fac.file;
      if(fuente==="url"){
        try{ blob = await (await fetch(await urlFirmadaDe(fac, token))).blob(); }
        catch(e){ console.error('No se pudo descargar la factura:', fac.name, e); hadError=true; continue; }
      }
      if(blob.size>PDF_IA_MAX_SIZE){ tooBig.push(fac.name); continue; }
      const b64 = await aBase64(blob);
      const pet = peticionFactura(b64);
      const raw = await callClaude(pet.system, pet.contenido, onTokens, pet.maxTok, pet.seccion).catch(()=>'{"partidas":[]}');
      const j = parseJSON(raw);
      if(iaError(j)) hadError=true;
      else {
        leidas.push(fac);
        // La depreciación nunca se aplica automáticamente: el perito la marca a mano en la tabla.
        all=[...all,...partidasDeFactura(j)];
      }
    }
    const tooBigMsg = tooBig.length?`${tooBig.join(', ')}: ${tooBig.length===1?'supera':'superan'} el límite de 14 MB por archivo y no se ${tooBig.length===1?'ha':'han'} podido leer.`:'';
    const perdidasMsg = perdidas.length?`${perdidas.map(f=>f.name).join(', ')}: ${perdidas.length===1?'se perdió':'se perdieron'} al guardar el expediente y no se ${perdidas.length===1?'ha':'han'} podido leer. Vuelve a adjuntar${perdidas.length===1?'la':'las'}.`:'';
    const avisos = [tooBigMsg, perdidasMsg].filter(Boolean).join(' ');
    if(all.length>0) {
      const aplicada = setLateTablaIA(all.map(sanP), "facturas", leidas, huellaAntes);
      setGenMsg(mensajeTrasTablaIA({aplicada, tipo:"facturas", extra:avisos,
        mensajeNormal: avisos?{tipo:"aviso",texto:`Tabla generada. ${avisos}`}:null}));
    }
    else if(hadError) setGenMsg({tipo:"error",texto:`No se pudo leer alguna de las facturas. Comprueba que son PDF legibles e inténtalo de nuevo.${avisos?' '+avisos:''}`});
    else if(avisos) setGenMsg({tipo:"error",texto:avisos});
    else setGenMsg({tipo:"aviso",texto:"No se encontraron líneas en las facturas adjuntas."});
    setGenLoad(false);
  };

  // ── Adjuntar facturas ────────────────────────────────────────────────────
  // DT-13: la factura se añade al momento (para poder extraer la tabla sin
  // esperar) y se sube a Storage en paralelo. Al terminar la subida solo se le
  // añade su `url`, sobre el estado más reciente del expediente (onPatch), sin
  // tocar nada más. Si la subida falla se dice: quedaría solo en memoria y se
  // perdería al recargar.
  const [subiendoFac,setSubiendoFac] = useState([]); // ids en curso
  const [errFac,setErrFac] = useState('');
  const addFactura = files => {
    const list = Array.from(files);
    if(!list.length) return;
    setErrFac('');
    const news = list.map(f=>({id:Date.now()+Math.random(),name:f.name,size:f.size,type:f.type||"",file:f}));
    onChange({...data,facturas:[...facturas,...news]});
    if(!token||!userId){
      setErrFac('Adjuntada, pero NO guardada: sesión no disponible. Si recargas la página se perderá. Vuelve a iniciar sesión y adjúntala de nuevo.');
      return;
    }
    // Mismo límite que la IA (14 MB), no el de Anexos (10 MB): toda factura que
    // "Extraer tabla" puede leer tiene que poder guardarse, o quedaría en el
    // estado "se lee ahora pero se pierde al recargar". El límite de 10 MB de
    // Anexos no tiene ninguna razón documentada y el bucket no fija ninguno
    // propio (hereda el general del proyecto Supabase), pero no se toca aquí.
    const grandes = news.filter(n=>n.size>PDF_IA_MAX_SIZE);
    const validas = news.filter(n=>n.size<=PDF_IA_MAX_SIZE);
    if(grandes.length) setErrFac(`${grandes.map(n=>n.name).join(', ')}: supera el límite de 14 MB. La IA no puede leerla y no se guardará: se perderá al recargar.`);
    if(!validas.length) return;
    setSubiendoFac(s=>[...s,...validas.map(n=>n.id)]);
    Promise.allSettled(validas.map(n=>
      subirArchivoAnexo(n.file,{name:n.name,carpeta:'sec3-facturas',token,userId,informeId}).then(r=>({id:n.id,...r}))
    )).then(res=>{
      const ok = res.filter(r=>r.status==='fulfilled').map(r=>r.value);
      const errs = res.filter(r=>r.status==='rejected').map(r=>r.reason?.message||'Error desconocido al subir');
      // Se añade la `url` a cada factura que siga en la lista. Las que el perito
      // borró mientras se subían, y todas si la escritura se descarta (editor
      // cerrado u otro expediente), dejan un archivo en Storage que nadie
      // referencia: se borra para no dejar documentos huérfanos.
      let huerfanas = ok.map(o=>o.url);
      if(ok.length) onPatch?.(s3=>{ const r = adjuntarUrlsSubidas(s3, ok); huerfanas = r.huerfanas; return r.s3; });
      huerfanas.forEach(url=>borrarArchivoAnexo(url, token));
      if(errs.length) setErrFac(prev=>[prev, `No se han guardado (se perderán al recargar): ${errs.join(' · ')}`].filter(Boolean).join(' '));
      setSubiendoFac(s=>s.filter(id=>!validas.some(n=>n.id===id)));
    });
  };
  const delFactura = id => {
    const f = facturas.find(x=>x.id===id);
    onChange({...data,facturas:facturas.filter(x=>x.id!==id)});
    borrarArchivoAnexo(f, token);
  };
  const [facDrag,setFacDrag] = useState(false);
  const s3b = s3BlockStates(data);

  return (
    <div className="fade">
      <SecTitle n="3" paso={4} label="Valoración de Daños" sub="Describe los daños y genera la tabla de valoración."/>

      <ContextBar
        onEdit={()=>setEditParams(v=>!v)} editing={editParams} editLabel="Editar parámetros"
        items={[
          {k:"Cap. continente",v:fmtE(reglas.capCont)},
          {k:"Cap. contenido",v:fmtE(reglas.capCont2)},
          {k:"Franquicia",v:fmtE(parseCap(data.franquiciaVal||enc.franquicia))},
          {k:"Infraseguro",v:`${fmt(Math.max(reglas.infraCont,reglas.infraContenido))} %`,warn:reglas.infraCont>0||reglas.infraContenido>0},
        ]}/>

      {/* PARÁMETROS DE GARANTÍA — dos bloques, plegado tras el contexto */}
      {editParams&&<Card s={{marginBottom:14}}>
        <SectionLabel>Parámetros de Garantía</SectionLabel>
        <div className="grid2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:14}}>
          {[
            {tit:"Continente",cap:reglas.capCont,pre:reglas.vPreexCont,infra:reglas.infraCont,regla:reglas.continente,field:"reglaContinente",on:!!data.reglaContinente},
            {tit:"Contenido", cap:reglas.capCont2,pre:reglas.vPreexContenido,infra:reglas.infraContenido,regla:reglas.contenido,field:"reglaContenido",on:!!data.reglaContenido},
          ].map(b=>(
            <div key={b.tit} style={{border:`1px solid ${b.infra>0?"#FECACA":C.border}`,borderRadius:8,padding:13,background:b.infra>0?C.redBg:C.bg}}>
              <div style={{fontSize:13,fontWeight:700,color:b.infra>0?C.red:C.accent,marginBottom:9,textTransform:"uppercase",letterSpacing:".05em"}}>{b.tit}</div>
              {[["Capital asegurado",fmtE(b.cap)],["Valor preexistente",fmtE(b.pre)],["Infraseguro",`${fmt(b.infra)} %`]].map(([k,v],idx)=>(
                <div key={k} style={{display:"flex",justifyContent:"space-between",padding:"4px 0",borderBottom:idx<2?`1px solid ${C.border}`:"none",fontSize:14}}>
                  <span style={{color:C.muted}}>{k}</span><span style={{fontWeight:600,color:idx===2&&b.infra>0?C.red:C.ink}}>{v}</span>
                </div>
              ))}
              <label style={{display:"flex",alignItems:"center",gap:8,marginTop:10,cursor:"pointer"}}>
                <input type="checkbox" checked={b.on} onChange={e=>onChange({...data,[b.field]:e.target.checked})} style={{width:15,height:15,cursor:"pointer"}}/>
                <span style={{fontSize:14,color:b.on?C.orange:C.muted}}>Aplicar regla proporcional{b.on&&b.regla<1?` (${fmt(b.regla*100)} %)`:""}</span>
              </label>
            </div>
          ))}
        </div>
        <Inp label="Concepto de garantía" value={data.conceptoGarantia} onChange={s("conceptoGarantia")}
          placeholder={enc.causa||"Fenómenos atmosféricos"} hint="Del encargo — editable"/>
        <EuroInput label="Franquicia (€)" value={data.franquiciaVal||enc.franquicia||"0"} onChange={s("franquiciaVal")}
          hint="De la póliza — editable"/>
      </Card>}

      <ZoneLabel zone="trabajo">Datos del perito</ZoneLabel>

      {/* DESCRIPCIÓN DE DAÑOS */}
      <Block title="Descripción de los Daños" done={s3b[0]}
        summary={data.textoRaw||data.textoAI ? (data.textoRaw||data.textoAI).slice(0,140)+((data.textoRaw||data.textoAI).length>140?"…":"") : "Sin describir todavía"}>
        <NotasVisita notas={enc.notasVisita} texto={data.textoRaw} onUsar={s("textoRaw")} C={C}/>
        <VoiceBox value={data.textoRaw||""} onChange={s("textoRaw")}
          onImprove={improveText} improving={improving}
          placeholder="Describe los daños encontrados en la visita pericial…" rows={4}/>
        {iaErr&&<AvisoIA texto={iaErr}/>}
        {esErrorIA(data.textoAI)&&<AvisoIA texto="Este texto es un error técnico de la IA, no una redacción. No se exportará. Pulsa «Regenerar» o bórralo."/>}
        {data.textoAI&&(
          <div style={{marginTop:10}}>
            <div style={{display:"flex",gap:6,marginBottom:6}}>
              <Btn sm ghost onClick={improveText} disabled={improving}><RefreshCw size={10}/>Regenerar</Btn>
              <Btn sm outline onClick={()=>onChange({...data,aiApplied:true})}>{data.aiApplied?<><Check size={10}/>Aplicado al informe</>:<><Check size={10}/>Aplicar al informe</>}</Btn>
            </div>
            <AutoTextarea value={data.textoAI} onChange={v=>onChange({...data,textoAI:v})}
              minRows={4} style={{fontSize:15}}/>
          </div>
        )}
      </Block>

      {/* CÓMO SE VALORA — modo + la acción que ese modo necesita, en la misma tarjeta */}
      <Block title="Cómo se valora" done={s3b[1]}
        summary={`${esBaremo?"A modo informativo":esPresup?"Por presupuesto":"Por factura"}${data.perceptorTipo?" · Perceptor: "+(data.perceptorTipo==="asegurado"?"Asegurado":data.perceptorTipo==="perjudicado"?"Perjudicado":"Reparador"):""}${esBaremo?" · "+partidas.length+" partidas":""}`}>
        <div style={{display:"flex",gap:8,marginBottom:docMode||esBaremo?14:0}}>
          {[{v:"baremo",l:"A modo informativo"},{v:"presupuesto",l:"Por Presupuesto"},{v:"factura",l:"Por Factura"}].map(m=>(
            <button key={m.v} onClick={()=>onChange({...data,modoValoracion:m.v})}
              style={{padding:"7px 16px",borderRadius:7,border:`1.5px solid ${modoVal===m.v?C.accent:C.border}`,
                background:modoVal===m.v?C.accentLight:C.white,cursor:"pointer",fontSize:14,
                fontWeight:modoVal===m.v?700:400,color:modoVal===m.v?C.accent:C.ink,fontFamily:"inherit"}}>{m.l}
            </button>
          ))}
        </div>

        {esBaremo&&<div style={{paddingTop:14,borderTop:`1px dashed ${C.border}`}}>
          <p style={{fontSize:13,color:C.muted,marginBottom:8}}>La tabla se genera a partir del baremo interno de precios y la descripción de daños de arriba.</p>
          <Btn primary onClick={genFromBaremo} disabled={genLoad||(!data.textoRaw&&!data.textoAI)}>
            {genLoad?<><Spin/>Generando…</>:<><Sparkles size={13}/>Generar tabla de valoración</>}
          </Btn>
          {/* Resultado de "Generar tabla" a la vista: antes era un alert() del
              navegador, fácil de pasar por alto o de bloquear. */}
          {!data.textoRaw&&!data.textoAI&&
            <div style={{fontSize:13,color:C.muted,marginTop:8}}>
              Escribe la descripción de los daños para poder generar la tabla.
            </div>}
          {genMsg&&(
            <div style={{display:"flex",alignItems:"flex-start",gap:7,marginTop:10,padding:"8px 12px",borderRadius:7,fontSize:14,
              background:genMsg.tipo==="error"?C.redBg:C.orangeBg,
              border:`1px solid ${genMsg.tipo==="error"?"#FECACA":"#FDE68A"}`,
              color:genMsg.tipo==="error"?C.red:C.orange}}>
              <AlertTriangle size={13} style={{flexShrink:0,marginTop:1}}/>
              <span style={{flex:1}}>{genMsg.texto}</span>
              <button onClick={()=>setGenMsg(null)} aria-label="Cerrar aviso"
                style={{background:"none",border:"none",cursor:"pointer",color:"inherit",padding:0,flexShrink:0}}>
                <X size={13}/>
              </button>
            </div>
          )}
        </div>}

        {/* PERCEPTOR (solo presupuesto / factura) */}
        {docMode&&<div style={{paddingTop:14,borderTop:`1px dashed ${C.border}`}}>
          <div style={{fontSize:13,fontWeight:700,color:C.accent,textTransform:"uppercase",letterSpacing:".06em",marginBottom:10}}>Perceptor de la indemnización</div>
          <div style={{display:"flex",gap:20}}>
            {[{v:"asegurado",l:"Asegurado"},{v:"perjudicado",l:"Perjudicado"},{v:"reparador",l:"Reparador"}].map(o=>(
              <label key={o.v} style={{display:"flex",alignItems:"center",gap:8,cursor:"pointer",fontSize:15,
                fontWeight:data.perceptorTipo===o.v?700:400,color:data.perceptorTipo===o.v?C.accent:C.ink}}>
                <input type="checkbox" checked={data.perceptorTipo===o.v} onChange={()=>setPerceptorTipo(o.v)} style={{width:16,height:16,cursor:"pointer"}}/>
                {o.l}
              </label>
            ))}
          </div>
          {reparador&&<div style={{fontSize:13,color:C.muted,marginTop:8}}>Con perceptor Reparador no se aplica depreciación (columna oculta en la tabla).</div>}

          <div style={{fontSize:13,fontWeight:700,color:C.accent,textTransform:"uppercase",letterSpacing:".06em",margin:"16px 0 10px"}}>{esFactura?"Facturas":"Presupuestos"}</div>
          <div onClick={()=>facRef.current.click()}
            onDragOver={e=>{e.preventDefault();setFacDrag(true)}}
            onDragLeave={()=>setFacDrag(false)}
            onDrop={e=>{e.preventDefault();setFacDrag(false);if(e.dataTransfer.files?.length)addFactura(e.dataTransfer.files);}}
            style={{border:`2px dashed ${facDrag?C.accent:C.border}`,borderRadius:8,padding:"16px",textAlign:"center",
              cursor:"pointer",background:facDrag?C.accentLight:C.bg,marginBottom:10,transition:"all .15s"}}>
            <Upload size={20} style={{color:facDrag?C.accent:C.muted,marginBottom:6}}/>
            <div style={{fontSize:14,fontWeight:600,color:C.ink}}>Adjuntar o arrastrar {esFactura?"facturas":"presupuestos"}</div>
            <div style={{fontSize:13,color:C.muted}}>PDF · Se adjuntarán automáticamente al informe final</div>
            <input ref={facRef} type="file" multiple accept=".pdf" style={{display:"none"}}
              onChange={e=>addFactura(e.target.files)}/>
          </div>
          {facturas.map(f=>(
            <div key={f.id} style={{display:"flex",alignItems:"center",gap:8,padding:"7px 10px",
              background:C.greenBg,border:"1px solid #A7F3D0",borderRadius:6,marginBottom:6,fontSize:14}}>
              <Receipt size={13} style={{color:facturaPerdida(f)?C.red:C.green,flexShrink:0}}/>
              <span style={{flex:1,color:facturaPerdida(f)?C.red:C.green,fontWeight:600}}>
                {f.name}
                {subiendoFac.includes(f.id)&&<span style={{marginLeft:8,fontWeight:400,color:C.muted,fontSize:13}}>guardando…</span>}
                {facturaPerdida(f)&&<span style={{display:"block",fontWeight:400,fontSize:12.5}}>Se perdió al guardar el expediente. Quítala y vuelve a adjuntarla.</span>}
                {!f.url&&tieneArchivoEnMemoria(f)&&!subiendoFac.includes(f.id)&&<span style={{display:"block",fontWeight:400,fontSize:12.5,color:C.orange}}>Sin guardar: se perderá si recargas la página.</span>}
              </span>
              <span style={{color:C.muted,fontSize:13}}>{f.size?(f.size/1024).toFixed(0)+" KB":""}</span>
              <button onClick={()=>delFactura(f.id)} aria-label="Eliminar factura" style={{background:"none",border:"none",cursor:"pointer",color:C.muted}}><X size={12}/></button>
            </div>
          ))}
          {enAnexos.length>0&&<button className="btn-g" style={{width:"100%",marginBottom:10}} onClick={onTraerAnexos}>
            <Receipt size={18}/>Usar {enAnexos.length===1?(esFactura?"la factura que ya añadiste":"el presupuesto que ya añadiste"):`${esFactura?"las":"los"} ${enAnexos.length} ${esFactura?"facturas":"presupuestos"} que ya añadiste`}</button>}
          {errFac&&<div role="alert" style={{background:C.redBg,border:`1px solid ${C.red}`,color:C.red,borderRadius:6,padding:"8px 10px",fontSize:13,marginBottom:8,display:"flex",gap:6,alignItems:"flex-start"}}>
            <AlertTriangle size={13} style={{flexShrink:0,marginTop:2}}/><span>{errFac}</span>
          </div>}
          {facturas.length>0&&<Btn primary full onClick={extractFromFacturas} disabled={genLoad}>
            {genLoad?<><Spin/>Extrayendo partidas…</>:<><Sparkles size={13}/>Extraer tabla desde {facturas.length} {esFactura?"factura":"presupuesto"}{facturas.length>1?"s":""}</>}
          </Btn>}
          {genMsg&&(
            <div style={{display:"flex",alignItems:"flex-start",gap:7,marginTop:10,padding:"8px 12px",borderRadius:7,fontSize:14,
              background:genMsg.tipo==="error"?C.redBg:C.orangeBg,
              border:`1px solid ${genMsg.tipo==="error"?"#FECACA":"#FDE68A"}`,
              color:genMsg.tipo==="error"?C.red:C.orange}}>
              <AlertTriangle size={13} style={{flexShrink:0,marginTop:1}}/>
              <span style={{flex:1}}>{genMsg.texto}</span>
              <button onClick={()=>setGenMsg(null)} aria-label="Cerrar aviso"
                style={{background:"none",border:"none",cursor:"pointer",color:"inherit",padding:0,flexShrink:0}}>
                <X size={13}/>
              </button>
            </div>
          )}
        </div>}
      </Block>

      <div>
      {/* PERJUDICADOS — plegado a una línea cuando la respuesta es "No" (lo habitual) */}
      {!data.hayPerjudicados&&<div style={{display:"flex",alignItems:"center",gap:8,background:C.white,
        border:`1px solid ${C.border}`,borderRadius:9,padding:"10px 14px",marginBottom:14,fontSize:14.5}}>
        <span style={{fontWeight:600}}>Perjudicados</span>
        <span style={{color:C.muted}}>— ninguno</span>
        <button onClick={()=>setHayPerjudicados(true)} style={{marginLeft:"auto",fontSize:13,fontWeight:600,
          color:C.accent,background:"none",border:"none",cursor:"pointer",fontFamily:"inherit"}}>
          <Plus size={11} style={{verticalAlign:"-1px",marginRight:3}}/>Añadir
        </button>
      </div>}
      {data.hayPerjudicados&&<Card s={{marginBottom:14}}>
        <SectionLabel>¿Hay perjudicados?</SectionLabel>
        <div style={{display:"flex",gap:20,marginBottom:12}}>
          {[{v:true,l:"Sí"},{v:false,l:"No"}].map(o=>(
            <label key={String(o.v)} style={{display:"flex",alignItems:"center",gap:8,cursor:"pointer",fontSize:15,
              fontWeight:!!data.hayPerjudicados===o.v?700:400,color:!!data.hayPerjudicados===o.v?C.accent:C.ink}}>
              <input type="checkbox" checked={!!data.hayPerjudicados===o.v} onChange={()=>setHayPerjudicados(o.v)} style={{width:16,height:16,cursor:"pointer"}}/>
              {o.l}
            </label>
          ))}
        </div>
        <div style={{fontSize:13,color:C.muted,marginBottom:8}}>Nombra cada perjudicado para identificarlo. Aparecerán como opción en el campo «Perceptor» de la tabla.</div>
        {perjudicados.map((pj,idx)=>(
          <div key={pj.id} style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}>
            <input value={pj.nombre||""} onChange={e=>updPerjudicado(pj.id,e.target.value)}
              placeholder={`Perjudicado ${idx+1} — nombre`}
              style={{...inpStyle(false),flex:1,marginBottom:0}}/>
            <button onClick={()=>delPerjudicado(pj.id)} style={{background:"none",border:"none",cursor:"pointer",color:C.muted,padding:4}}><X size={14}/></button>
          </div>
        ))}
        <Btn sm onClick={addPerjudicado}><Plus size={11}/>Añadir perjudicado</Btn>
      </Card>}
      </div>

      <ZoneLabel zone="resultado">Resultado</ZoneLabel>

      {/* TABLAS DE VALORACIÓN — Continente / Contenido */}
      <div style={{fontSize:13,fontWeight:700,color:C.accent,textTransform:"uppercase",letterSpacing:".05em",marginBottom:8}}>
        {esBaremo?"Valoración — A modo informativo":esPresup?"Valoración — Presupuesto":"Valoración — Factura"}
      </div>
      <Formula>
        <b style={{fontWeight:600,fontVariantNumeric:"tabular-nums"}}>V.Real</b> = V.Repos × (1 − Depr%) + IVA importes &nbsp;·&nbsp; <b style={{fontWeight:600,fontVariantNumeric:"tabular-nums"}}>V.Repos</b> = Uds × V.Unitario
        <span className="solo-ancho">&nbsp;·&nbsp; Arrastra <GripVertical size={11} style={{verticalAlign:"middle"}}/> para reordenar filas</span>
        {(()=>{
          const ejemplo = rowsActivas.find(p=>p.ivaOn||p.depr);
          if(!ejemplo) return null;
          const {vRepos,ivaAmt,vReal} = calc(ejemplo);
          return <div style={{color:C.muted,marginTop:4}}>
            {ejemplo.desc||"Partida"}: {fmt(vRepos)} €{ejemplo.depr?` × (1 − ${fmt(ejemplo.pctDepr||0)}%)`:""}{ejemplo.ivaOn?` + ${fmt(ivaAmt)} € IVA`:""} = <b>{fmt(vReal)} €</b>
          </div>;
        })()}
      </Formula>

      {[{key:"continente",titulo:"Continente",rows:partidasCont,sub:{repos:sumRepos(activasCont),iva:sumIVA(activasCont),real:totRealCont}},
        {key:"contenido",titulo:"Contenido",rows:partidasCont2,sub:{repos:sumRepos(activasCont2),iva:sumIVA(activasCont2),real:totRealCont2}}].map(tabla=>(
        <Card key={tabla.key} s={{marginBottom:14}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
            <SectionLabel>{tabla.titulo}</SectionLabel>
            <span className="solo-ancho"><Btn sm onClick={()=>addRow(tabla.key)}><Plus size={11}/>Fila</Btn></span>
          </div>
          <div className="solo-movil" style={{flexDirection:"column"}}>
            {tabla.rows.length===0&&<p style={{padding:"12px 0",color:C.muted,fontSize:15}}>Sin partidas de {tabla.titulo.toLowerCase()} todavía</p>}
            {tabla.rows.map((p,k)=>{
              const i = partidas.indexOf(p);
              const pr = p.indirecto?{...p,uds:1,p:+(baseReposCov*PCT_INDIRECTO/100).toFixed(2)}:p;
              const vecina = d => tabla.rows[k+d]&&(()=>moveRow(i,partidas.indexOf(tabla.rows[k+d])));
              return <PartidaCard key={p.id} p={p} pr={pr} {...calc(pr)} showIVA={showIVA} showDepr={showDepr} perceptores={perceptorOpciones}
                onCampo={(f,v)=>updP(i,f,v)} onIVA={on=>toggleIVA(i,on)} onSubir={vecina(-1)} onBajar={vecina(1)} onBorrar={()=>delP(i)}/>;
            })}
            {tabla.rows.length>0&&<div style={{display:"flex",justifyContent:"space-between",gap:10,flexWrap:"wrap",background:C.accentLight,color:C.accent,borderRadius:9,padding:"12px 14px",fontWeight:700,fontSize:17}}>
              <span>Valor real, {tabla.titulo.toLowerCase()}</span><span style={{fontVariantNumeric:"tabular-nums"}}>{fmt(tabla.sub.real)} €</span></div>}
          </div>
          <button className="btn-g solo-movil" style={{width:"100%",marginTop:10}} onClick={()=>addRow(tabla.key)}><Plus size={20}/>Añadir partida</button>
          <div className="solo-ancho" style={{overflowX:"auto"}}>
            <table style={{width:"100%",borderCollapse:"collapse",fontSize:13}}>
              <thead><tr style={{background:C.ink}}>
                {["","Oficio","Descripción","Uds","V.Unit €","V.Repos €",...(showIVA?["IVA"]:[]),...(showDepr?["Depr"]:[]),"V.Real €","Perceptor","Cob.",""].map((h,hi)=>(
                  <th key={hi} style={{padding:"7px 6px",textAlign:h==="Descripción"||h==="Oficio"||h===""?"left":"center",color:"rgba(255,255,255,.85)",fontWeight:700,whiteSpace:"nowrap"}}>{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {tabla.rows.length===0&&<tr><td colSpan={10+(showIVA?1:0)+(showDepr?1:0)} style={{padding:20,textAlign:"center",color:C.muted,fontSize:14}}>
                  Sin partidas de {tabla.titulo.toLowerCase()} todavía
                </td></tr>}
                {tabla.rows.map(p=>{
                  const i = partidas.indexOf(p);
                  const pr = p.indirecto?{...p,uds:1,p:+(baseReposCov*PCT_INDIRECTO/100).toFixed(2)}:p;
                  const {vRepos,ivaAmt,vReal}=calc(pr);
                  return (
                    <tr key={p.id}
                      onDragOver={e=>{if(dragIdx!=null){e.preventDefault();setOverIdx(i);}}}
                      onDrop={e=>{e.preventDefault();moveRow(dragIdx,i);setDragIdx(null);setOverIdx(null);}}
                      style={{borderBottom:`1px solid ${C.border}`,opacity:dragIdx===i?0.4:1,
                        background:overIdx===i&&dragIdx!=null&&dragIdx!==i?C.blueBg:"transparent"}}>
                      <td style={{padding:"4px 3px",textAlign:"center"}}>
                        <div draggable onDragStart={()=>setDragIdx(i)} onDragEnd={()=>{setDragIdx(null);setOverIdx(null);}}
                          style={{cursor:"grab",color:C.muted,display:"inline-flex"}} title="Arrastrar para reordenar"><GripVertical size={13}/></div>
                      </td>
                      <td style={{padding:"4px 5px",minWidth:90}}>
                        <input value={p.oficio||""} onChange={e=>updP(i,"oficio",e.target.value.toUpperCase())}
                          style={{width:"100%",padding:"3px 5px",border:`1px solid ${C.border}`,borderRadius:4,fontSize:13,fontWeight:600,fontVariantNumeric:"tabular-nums",textTransform:"uppercase"}}/>
                      </td>
                      <td style={{padding:"4px 5px",minWidth:170}}>
                        <input value={p.desc||""} onChange={e=>updP(i,"desc",e.target.value)}
                          style={{width:"100%",padding:"3px 5px",border:`1px solid ${C.border}`,borderRadius:4,fontSize:13,fontFamily:"inherit"}}/>
                      </td>
                      <td style={{padding:"4px 4px"}}>{p.indirecto?<span style={{display:"block",textAlign:"right",fontWeight:600,fontVariantNumeric:"tabular-nums"}}>1</span>:<InpCell val={p.uds} onChange={v=>updP(i,"uds",v)} type="number" w={44} min={0}/>}</td>
                      <td style={{padding:"4px 4px",textAlign:"right"}}>{p.indirecto?<span title="8% del subtotal" style={{fontWeight:600,fontVariantNumeric:"tabular-nums"}}>{fmt(pr.p)}</span>:<InpCell val={p.p} onChange={v=>updP(i,"p",v)} type="number" w={70} min={0}/>}</td>
                      <td style={{padding:"4px 5px",textAlign:"right",fontWeight:600,fontVariantNumeric:"tabular-nums"}}>{fmt(vRepos)}</td>
                      {/* IVA: casilla + % (si está activa) + importe, todo en una columna en vez de 3 */}
                      {showIVA&&<td style={{padding:"4px 4px"}}>
                        <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:4}}>
                          <input type="checkbox" checked={!!p.ivaOn} onChange={e=>toggleIVA(i,e.target.checked)} style={{cursor:"pointer"}}/>
                          {p.ivaOn&&<select value={p.iva||21} onChange={e=>updP(i,"iva",+e.target.value)}
                            style={{fontSize:12,border:`1px solid ${C.border}`,borderRadius:3,padding:"2px",fontFamily:"inherit"}}>
                            <option value={10}>10%</option><option value={21}>21%</option>
                          </select>}
                        </div>
                        {p.ivaOn&&<div style={{textAlign:"center",fontSize:11.5,color:C.muted,fontWeight:600,fontVariantNumeric:"tabular-nums",marginTop:2}}>{fmt(ivaAmt)} €</div>}
                      </td>}
                      {/* Depreciación: casilla + % en una sola columna en vez de 2 */}
                      {showDepr&&<td style={{padding:"4px 4px"}}>
                        <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:4}}>
                          <input type="checkbox" checked={!!p.depr} onChange={e=>updP(i,"depr",e.target.checked)} style={{cursor:"pointer"}}/>
                          {p.depr&&<InpCell val={p.pctDepr} onChange={v=>updP(i,"pctDepr",v)} type="number" w={32} min={0} max={100}/>}
                        </div>
                      </td>}
                      <td style={{padding:"4px 5px",textAlign:"right",fontWeight:600,fontVariantNumeric:"tabular-nums"}}>{fmt(vReal)}</td>
                      <td style={{padding:"4px 4px"}}>
                        <select value={p.perceptor||"Asegurado"} onChange={e=>updP(i,"perceptor",e.target.value)}
                          style={{fontSize:12,border:`1px solid ${C.border}`,borderRadius:3,padding:"2px",fontFamily:"inherit"}}>
                          {[...new Set([...perceptorOpciones,p.perceptor].filter(Boolean))].map(o=><option key={o} value={o}>{o}</option>)}
                        </select>
                      </td>
                      {/* Cobertura: punto de color en vez de botón de texto "Sí/No" — libera ancho */}
                      <td style={{padding:"4px 4px",textAlign:"center"}}>
                        <button onClick={()=>updP(i,"cobertura",p.cobertura===false)}
                          title={p.cobertura!==false?"Con cobertura":"Sin cobertura"}
                          style={{background:"none",border:"none",cursor:"pointer",padding:4,display:"inline-flex"}}>
                          <span style={{width:9,height:9,borderRadius:"50%",display:"inline-block",background:p.cobertura!==false?C.green:C.red}}/>
                        </button>
                      </td>
                      <td><button onClick={()=>delP(i)} aria-label="Eliminar partida" style={{background:"none",border:"none",cursor:"pointer",color:C.muted,padding:"2px"}}><X size={11}/></button></td>
                    </tr>
                  );
                })}
                {tabla.rows.length>0&&<tr style={{background:C.accentLight,fontWeight:700,borderTop:`2px solid ${C.accent}`}}>
                  <td/><td/>
                  <td style={{padding:"7px 5px",color:C.accent,fontSize:13}}>Subtotal</td>
                  <td/><td/>
                  <td style={{padding:"7px 5px",textAlign:"right",color:C.accent,fontWeight:600,fontVariantNumeric:"tabular-nums"}}>{fmt(tabla.sub.repos)} €</td>
                  {showIVA&&<td style={{padding:"7px 5px",textAlign:"right",color:C.accent,fontWeight:600,fontVariantNumeric:"tabular-nums",fontSize:13}}>{fmt(tabla.sub.iva)} €</td>}
                  {showDepr&&<td/>}
                  <td style={{padding:"7px 5px",textAlign:"right",color:C.accent,fontSize:14,fontWeight:600,fontVariantNumeric:"tabular-nums"}}>{fmt(tabla.sub.real)} €</td>
                  <td colSpan={3}/>
                </tr>}
              </tbody>
            </table>
          </div>
        </Card>
      ))}

      {/* RESUMEN DE DAÑOS */}
      {partidas.length>0&&<Card s={{marginBottom:14}}>
        <SectionLabel>Resumen de Daños</SectionLabel>
        <div style={{overflowX:"auto"}}>
          <table style={{width:"100%",borderCollapse:"collapse",fontSize:14}}>
            <thead><tr style={{background:C.ink}}>
              {["Garantía","Valor a nuevo","Valor real"].map((h,hi)=>(
                <th key={hi} style={{padding:"7px 8px",textAlign:hi===0?"left":"right",color:"rgba(255,255,255,.85)",fontWeight:700,fontSize:13}}>{h}</th>
              ))}
            </tr></thead>
            <tbody>
              <tr style={{borderBottom:`1px solid ${C.border}`}}>
                <td style={{padding:"8px",fontWeight:600}}>Total Continente</td>
                <td style={{padding:"8px",textAlign:"right",fontWeight:600,fontVariantNumeric:"tabular-nums"}}>{fmt(totNuevoCont)} €</td>
                <td style={{padding:"8px",textAlign:"right",fontWeight:600,fontVariantNumeric:"tabular-nums"}}>{fmt(totRealCont)} €</td>
              </tr>
              <tr style={{borderBottom:`1px solid ${C.border}`}}>
                <td style={{padding:"8px",fontWeight:600}}>Total Contenido</td>
                <td style={{padding:"8px",textAlign:"right",fontWeight:600,fontVariantNumeric:"tabular-nums"}}>{fmt(totNuevoCont2)} €</td>
                <td style={{padding:"8px",textAlign:"right",fontWeight:600,fontVariantNumeric:"tabular-nums"}}>{fmt(totRealCont2)} €</td>
              </tr>
              <tr style={{background:C.accentLight,fontWeight:700,borderTop:`2px solid ${C.accent}`}}>
                <td style={{padding:"9px 8px",color:C.accent}}>Total estimación de daños</td>
                <td style={{padding:"9px 8px",textAlign:"right",color:C.accent,fontWeight:600,fontVariantNumeric:"tabular-nums"}}>{fmt(totRepos)} €</td>
                <td style={{padding:"9px 8px",textAlign:"right",color:C.accent,fontSize:15,fontWeight:600,fontVariantNumeric:"tabular-nums"}}>{fmt(totReal)} €</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* FRASE DE INDEMNIZACIÓN */}
        {docMode&&fraseIndemn(data,indemn)&&(
          <div style={{marginTop:14,background:C.greenBg,border:"1px solid #A7F3D0",borderRadius:8,padding:14,fontSize:15,color:C.ink,whiteSpace:"pre-wrap",lineHeight:1.7}}>
            {fraseIndemn(data,indemn)}
          </div>
        )}
      </Card>}

      <NavBottom onPrev={onPrev} onSave={handleSave} onNext={onNext} saved={saved}
        prevLabel="Causas y Circunstancias" nextLabel="Siguiente: Cobertura e Indemnización"/>
    </div>
  );
};

// ─── SECCIÓN 4 ────────────────────────────────────────────────────────────────
// SEC4_INTROS, sec4IntroAuto y sec4IndemnAuto viven en lib/dominio/textosInforme.js:
// las usan también las exportaciones, que aplican la misma regla al exportar.

const Sec4 = ({data,onChange,enc,s1,s3,anexos,onTokens,onNext,onPrev,onSave,scrollRef}) => {
  const [saved,setSaved] = useState(false);
  const s = f => v => onChange({...data,[f]:v});

  const partidas  = getPartidas(s3);
  const reglas    = calcReglas(enc, s1);
  const dañoCont  = partidas.filter(p=>(p.garantia||"continente")!=="contenido").reduce((a,p)=>a+calcPartida(p).vReal,0);
  const dañoCont2 = partidas.filter(p=>p.garantia==="contenido").reduce((a,p)=>a+calcPartida(p).vReal,0);
  const reglaCEf  = s3?.reglaContinente?reglas.continente:1;
  const reglaC2Ef = s3?.reglaContenido?reglas.contenido:1;
  const ajustCont  = dañoCont*reglaCEf;
  const ajustCont2 = dañoCont2*reglaC2Ef;
  const totalDano  = dañoCont+dañoCont2;
  const ajustado   = ajustCont+ajustCont2;
  const franq      = parseCap(s3?.franquiciaVal||enc.franquicia);
  const indemn     = Math.max(0,ajustado-franq);
  const modoVal    = s3?.modoValoracion||"baremo";
  // E4: el texto de valoración cambia si ya constan presupuestos/facturas.
  const hayDocs    = hayDocumentosAportados(anexos, s3);

  // Los tres auto-rellenos de Sección 4 (cobertura, texto intro, propuesta de
  // indemnización) van en un ÚNICO useEffect que junta todo en un solo patch.
  // Antes eran 3 useEffect separados, cada uno con su propio onChange({...data,X}):
  // al montar el componente los tres disparaban en la misma pasada usando el
  // mismo `data` (todavía vacío) como base, así que cada onChange pisaba por
  // completo el resultado del anterior — solo sobrevivía el último. Era la causa
  // de que "Descripción de la Cobertura" pareciera no autorrellenarse nunca.
  useEffect(()=>{
    const patch = rellenoCobertura(data, {enc, s3, anexos, indemn});
    if(Object.keys(patch).length) onChange({...data,...patch});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[enc?.garantia,enc?.causa,enc?.descripciones,modoVal,indemn,s3?.perceptorTipo,s3?.partidas,hayDocs]);

  const handleSave = () => { onSave?.(); setSaved(true); setTimeout(()=>setSaved(false),2500); };

  const RestoreBtn = ({onClick}) => (
    <button onClick={onClick} style={{fontSize:13,color:C.accent,background:"none",border:"none",cursor:"pointer",padding:"2px 6px",fontFamily:"inherit",
      display:"inline-flex",alignItems:"center",gap:5}}>
      <RefreshCw size={11}/>Restaurar
    </button>
  );
  const s4b = s4BlockStates(data);

  return (
    <div className="fade">
      <SecTitle n="4" paso={5} label="Estudio de Cobertura-Indemnización" sub="Análisis de coberturas aplicables y propuesta de indemnización final"/>

      <ContextBar items={[
        {k:"Garantía",v:enc.garantia||enc.causa||"—",mono:false},
        {k:"Modo",v:modoVal==="baremo"?"Informativo":modoVal==="presupuesto"?"Presupuesto":"Factura",mono:false},
        {k:"Franquicia",v:fmtE(franq)},
      ]}/>

      <ZoneLabel zone="trabajo">Datos del perito</ZoneLabel>

      {/* TEXTO INTRO MODO VALORACIÓN */}
      <Block title="Texto de Valoración" badge="Automático" done={s4b[0]}
        summary={data.textoIntro?data.textoIntro.slice(0,140)+(data.textoIntro.length>140?"…":""):"Sin generar todavía"}>
        <div style={{display:"flex",justifyContent:"flex-end",marginBottom:6}}>
          <RestoreBtn onClick={()=>onChange({...data,textoIntro:sec4IntroAuto(modoVal,hayDocs)})}/>
        </div>
        <div style={{fontSize:13,color:C.muted,marginBottom:8}}>Auto-generado según el modo de valoración (Baremo · Presupuesto · Factura). Editable.</div>
        <Txt value={data.textoIntro||sec4IntroAuto(modoVal,hayDocs)} onChange={s("textoIntro")} rows={2}/>
      </Block>

      {/* DESCRIPCIÓN COBERTURA */}
      <Block title="Descripción de la Cobertura" badge="De la póliza" done={s4b[1]}
        summary={data.descripcionCobertura?data.descripcionCobertura.slice(0,140)+(data.descripcionCobertura.length>140?"…":""):"Sin datos de póliza — pendiente de completar"}>
        <div style={{fontSize:13,color:C.muted,marginBottom:8}}>
          Extraída automáticamente de la póliza para la garantía afectada. Editable.
        </div>
        <Txt value={data.descripcionCobertura} onChange={s("descripcionCobertura")} rows={5}
          placeholder={enc.garantia?"Buscando cobertura para "+enc.garantia+"…":"Adjunta la póliza en el paso inicial para extraer automáticamente la descripción de la cobertura"}/>
        {!data.descripcionCobertura&&<div style={{fontSize:13,color:C.orange,marginTop:6,display:"flex",alignItems:"center",gap:5}}>
          <AlertTriangle size={12}/>Sin datos de póliza — introduce manualmente la descripción de la cobertura</div>}
      </Block>

      <ZoneLabel zone="resultado">Resultado</ZoneLabel>

      <Formula>
        <b style={{fontWeight:600,fontVariantNumeric:"tabular-nums"}}>Indemnización</b> = max(0, Valor ajustado − Franquicia) &nbsp;·&nbsp; <b style={{fontWeight:600,fontVariantNumeric:"tabular-nums"}}>Valor ajustado</b> = Daño con cobertura × Regla proporcional (si aplica)
      </Formula>

      {/* TABLA GARANTÍAS */}
      <Card s={{marginBottom:14}}>
        <SectionLabel>Resumen por Garantías</SectionLabel>
        <div style={{overflowX:"auto"}}>
          <table style={{width:"100%",borderCollapse:"collapse",fontSize:14}}>
            <thead><tr style={{background:C.accentLight}}>
              {["Garantía Afectada","Daño con cobertura","Límite aseg.","Regla proporcional","Valor ajustado","Franquicia","Indemnización"].map(h=>(
                <th key={h} style={{padding:"7px 8px",textAlign:h==="Garantía Afectada"?"left":"right",color:C.accent,fontWeight:700,fontSize:13}}>{h}</th>
              ))}
            </tr></thead>
            <tbody>
              {[
                {tit:"Continente",dano:dañoCont,lim:reglas.capCont,reglaOn:!!s3?.reglaContinente,regla:reglas.continente,ajust:ajustCont},
                {tit:"Contenido", dano:dañoCont2,lim:reglas.capCont2,reglaOn:!!s3?.reglaContenido,regla:reglas.contenido,ajust:ajustCont2},
              ].filter(b=>b.dano>0).map(b=>(
                <tr key={b.tit} style={{borderBottom:`1px solid ${C.border}`}}>
                  <td style={{padding:"8px",fontWeight:600}}>{b.tit} — {enc.garantia||enc.causa||""}</td>
                  <td style={{padding:"8px",textAlign:"right"}}>{fmtE(b.dano)}</td>
                  <td style={{padding:"8px",textAlign:"right"}}>{fmtE(b.lim)}</td>
                  <td style={{padding:"8px",textAlign:"right"}}>{b.reglaOn&&b.regla<1?`${fmt(b.regla*100)}%`:"NO"}</td>
                  <td style={{padding:"8px",textAlign:"right",fontWeight:600}}>{fmtE(b.ajust)}</td>
                  <td style={{padding:"8px",textAlign:"right"}}>—</td>
                  <td style={{padding:"8px",textAlign:"right",fontWeight:700,color:C.green}}>{fmtE(b.ajust)}</td>
                </tr>
              ))}
              <tr style={{background:C.accentLight,fontWeight:700}}>
                <td style={{padding:"8px",color:C.accent}}>Total</td>
                <td style={{padding:"8px",textAlign:"right"}}>{fmtE(totalDano)}</td>
                <td/><td/>
                <td style={{padding:"8px",textAlign:"right"}}>{fmtE(ajustado)}</td>
                <td style={{padding:"8px",textAlign:"right"}}>{fmtE(franq)}</td>
                <td style={{padding:"8px",textAlign:"right",color:C.accent,fontSize:16}}>{fmtE(indemn)}</td>
              </tr>
              <tr><td style={{padding:"6px 8px",fontSize:14,color:C.muted}}>Franquicia</td><td colSpan={5}/><td style={{padding:"6px 8px",textAlign:"right",fontSize:14}}>{fmtE(franq)}</td></tr>
            </tbody>
          </table>
        </div>

        {/* Cadena de cálculo: de dónde sale la indemnización, paso a paso */}
        <div style={{display:"flex",alignItems:"center",flexWrap:"wrap",gap:8,background:C.white,
          border:`1px solid ${C.border}`,borderRadius:9,padding:"14px 16px",marginTop:12,fontSize:13.5}}>
          {[
            {k:"Daño con cobertura",v:fmtE(totalDano)},
            {k:"Regla proporcional",v:(s3?.reglaContinente||s3?.reglaContenido)?"Aplica":"No aplica"},
            {k:"Valor ajustado",v:fmtE(ajustado)},
            {k:"− Franquicia",v:fmtE(franq),bg:C.orangeBg,border:"#FED7AA",color:C.orange},
            {k:"Indemnización",v:fmtE(indemn),bg:C.greenBg,border:"#A7F3D0",color:C.green},
          ].map((step,idx,arr)=>(
            <div key={step.k} style={{display:"contents"}}>
              <div style={{display:"flex",flexDirection:"column",gap:2,padding:"6px 12px",borderRadius:7,
                background:step.bg||C.bg,border:step.border?`1px solid ${step.border}`:"none"}}>
                <span style={{fontSize:10.5,fontWeight:700,color:C.muted,textTransform:"uppercase",letterSpacing:".05em"}}>{step.k}</span>
                <span style={{fontWeight:700,fontVariantNumeric:"tabular-nums",fontSize:15,color:step.color||C.ink}}>{step.v}</span>
              </div>
              {idx<arr.length-1&&<span style={{color:C.border,fontSize:17}}>→</span>}
            </div>
          ))}
        </div>

        <div style={{background:C.greenBg,border:"1px solid #A7F3D0",borderRadius:8,padding:16,marginTop:14,textAlign:"center"}}>
          <div style={{fontSize:12,color:C.muted,textTransform:"uppercase",letterSpacing:".06em",marginBottom:4}}>Total Propuesta de Indemnización</div>
          <div style={{fontFamily:"'DM Sans',sans-serif",fontWeight:700,fontVariantNumeric:"tabular-nums",fontSize:32,color:C.green}}>{fmtE(indemn)}</div>
        </div>
      </Card>

      {/* PROPUESTA DE INDEMNIZACIÓN */}
      <Card s={{marginBottom:14}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:6}}>
          <SectionLabel>Propuesta de Indemnización</SectionLabel>
          <RestoreBtn onClick={()=>onChange({...data,textoIndemn:sec4IndemnAuto(s3,indemn),textoIndemnEdited:false})}/>
        </div>
        <div style={{fontSize:13,color:C.muted,marginBottom:8}}>Auto-generado según modo, perceptor y cobertura. Editable.</div>
        <Txt value={data.textoIndemn||sec4IndemnAuto(s3,indemn)} onChange={v=>onChange({...data,textoIndemn:v,textoIndemnEdited:true})}
          rows={sec4IndemnAuto(s3,indemn)==="NO se propone indemnización."?2:5}
          placeholder="Completar la Sección 3 para generar la propuesta automáticamente…"/>
        {/* E2: si el perito editó la propuesta y su importe ya no cuadra con la tabla, se dice. */}
        {(()=>{
          const d = data.textoIndemnEdited ? discrepanciaIndemnizacion(data.textoIndemn, indemn) : null;
          // "ambiguo": no se puede leer con seguridad qué paga la propuesta → aviso, no error.
          const dudoso = d?.motivo==="ambiguo";
          return d&&<div style={{marginTop:8,background:dudoso?C.orangeBg:C.redBg,border:`1px solid ${dudoso?"#FDE68A":"#FECACA"}`,borderRadius:7,padding:"8px 12px",fontSize:14,color:dudoso?C.orange:C.red,display:"flex",gap:7,alignItems:"flex-start"}}>
            <AlertTriangle size={14} style={{flexShrink:0,marginTop:2}}/>
            <span>{d.motivo==="no_propone"
              ? <>La propuesta dice que no se propone indemnización, pero la tabla de garantías da <b>{importeInforme(d.calculo)} €</b>.</>
              : dudoso
                ? <>No se ha podido identificar con seguridad qué importe paga la propuesta. Comprueba que coincide con la tabla de garantías: <b>{importeInforme(d.calculo)} €</b>.</>
                : <>La propuesta dice <b>{importeInforme(d.texto)} €</b>, pero la tabla de garantías da <b>{importeInforme(d.calculo)} €</b>.</>} Revísala o pulsa «Restaurar».</span>
          </div>;
        })()}
      </Card>

      <NavBottom onPrev={onPrev} onSave={handleSave} onNext={onNext} saved={saved}
        prevLabel="Valoración de Daños" nextLabel="Siguiente: Fotos y anexos"/>
    </div>
  );
};

// ─── ANEXOS ──────────────────────────────────────────────────────────────────
const ANEXOS_MAX_SIZE = 10*1024*1024; // 10 MB
const ANEXOS_PUBLIC_PREFIX = `${SB_URL}/storage/v1/object/public/anexos/`;
const sanitizeAnexoName = n => (n||"archivo").normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-zA-Z0-9._-]/g,'_');
// Sube un archivo al bucket `anexos` y devuelve su dirección. Única
// implementación: la usan los anexos manuales, las capturas automáticas
// (Catastro/XEMA) y las facturas de la Sección 3.
const subirArchivoAnexo = async (blob, {name, carpeta, token, userId, informeId, tipo}) => {
  if(!token||!userId) throw new Error('Sesión no disponible.');
  const path = `${userId}/${informeId||'sin-informe'}/${carpeta}/${Date.now()}-${Math.random().toString(36).slice(2,8)}-${sanitizeAnexoName(name)}`;
  const type = blob.type||tipo||'application/octet-stream';
  const res = await fetch(`${SB_URL}/storage/v1/object/anexos/${path}`, {
    method:'POST',
    headers:{'Authorization':`Bearer ${token}`,'apikey':SB_KEY,'Content-Type':type},
    body:blob
  });
  if(!res.ok) throw new Error(`${name}: fallo al subir (${res.status})`);
  // DT-11: se guarda también la ruta; la app firma a partir de ella y `url` queda como respaldo.
  return {url:`${ANEXOS_PUBLIC_PREFIX}${path}`, path, type};
};
// Borra de Storage un archivo del bucket `anexos`. Un fallo solo se registra:
// el anexo ya se ha quitado del informe y no debe bloquear al perito.
const borrarArchivoAnexo = (urlOItem, token) => {
  const path = rutaAnexo(urlOItem, SB_URL);
  if(!path || !token) return;
  fetch(`${SB_URL}/storage/v1/object/anexos/${path}`, {
    method:'DELETE',
    headers:{'Authorization':`Bearer ${token}`,'apikey':SB_KEY}
  }).then(res=>{
    if(!res.ok) console.error('No se pudo borrar el archivo de Storage:', res.status, path);
  }).catch(err=>console.error('No se pudo borrar el archivo de Storage:', err));
};
// DT-11: enlaces temporales (firmados) para mostrar y exportar los archivos del
// bucket. Funciona igual con el bucket público y con el privado: si no se puede
// firmar, se usa la dirección guardada. Ver lib/dominio/anexosAlmacen.js.
const opcionesFirma = token => ({sbUrl:SB_URL, apikey:SB_KEY, token});
const urlFirmadaDe = async (item, token) => {
  const ruta = rutaAnexo(item, SB_URL);
  if(!ruta) return item?.url||null;
  return resolverUrl(item, await firmarRutas([ruta], opcionesFirma(token)), SB_URL);
};
// Devuelve una función item → dirección a mostrar. Pide los enlaces al montar y
// los renueva cada 45 min (caducan a la hora).
const useUrlsFirmadas = (items, token) => {
  const [mapa,setMapa] = useState(null);
  const clave = (items||[]).map(i=>rutaAnexo(i,SB_URL)).filter(Boolean).join('|');
  useEffect(()=>{
    if(!clave||!token){ setMapa(null); return; }
    let vivo = true;
    const pedir = () => firmarRutas(clave.split('|'), opcionesFirma(token)).then(m=>{ if(vivo) setMapa(m); });
    pedir();
    const t = setInterval(pedir, 45*60*1000);
    return ()=>{ vivo=false; clearInterval(t); };
  },[clave,token]);
  return item => resolverUrl(item, mapa, SB_URL);
};
// Sube una captura automática (Catastro/XEMA, imagen data-URI) al mismo bucket que los anexos manuales.
const uploadAutoAnexo = async (dataUrl, {name, tab, cat, token, userId, informeId}) => {
  const blob = await (await fetch(dataUrl)).blob();
  const {url, path, type} = await subirArchivoAnexo(blob, {name, carpeta:tab, token, userId, informeId, tipo:'image/png'});
  return {id:Date.now()+Math.random(), name, url, path, type, caption:'', cat:cat||'Documento'};
};

// Fotos hechas con la cámara desde la app, hasta que están en el informe.
// Fuera del componente para que no se pierdan al cambiar de pantalla.
const colaFotos = crearColaFotos();
// Reduce la foto de la cámara para subirla con mala cobertura. Si el navegador
// no puede leerla, se sube la original.
const prepararFoto = async archivo => {
  const url = URL.createObjectURL(archivo);
  try {
    const img = await new Promise((ok,ko)=>{ const i=new window.Image(); i.onload=()=>ok(i); i.onerror=ko; i.src=url; });
    const {ancho,alto} = medidasFoto(img.naturalWidth,img.naturalHeight);
    const lienzo = document.createElement("canvas"); lienzo.width=ancho; lienzo.height=alto;
    lienzo.getContext("2d").drawImage(img,0,0,ancho,alto);
    const jpg = await new Promise(ok=>lienzo.toBlob(ok,"image/jpeg",.88));
    return jpg&&jpg.size<archivo.size?jpg:archivo;
  } catch { return archivo; }
  finally { URL.revokeObjectURL(url); }
};

// Sube un archivo de la cola y devuelve el anexo. Sin `destino` es una foto de
// la cámara; con él viene del panel de documentos y conserva su nombre.
const subirDeCola = async ({archivo,destino,orden},{token,userId,informeId}) => {
  const esFoto = !destino||destino==="fotos";
  const blob = esFoto ? await prepararFoto(archivo) : archivo;
  if(blob.size>ANEXOS_MAX_SIZE) throw new Error(`${esFoto?"La foto":archivo.name} supera los 10 MB.`);
  const fecha = new Date(archivo.lastModified||Date.now());
  const name = destino ? archivo.name : nombreFoto(fecha);
  const {url, path, type} = await subirArchivoAnexo(blob, {name, carpeta:destino||"fotos", token, userId, informeId, ...(esFoto?{tipo:"image/jpeg"}:{})})
    .catch(e=>{ throw e instanceof TypeError ? new Error("No hay conexión.") : e; });
  return {id:Date.now()+Math.random(),name,url,path,type,caption:"",cat:"Daño general",
    ...(esFoto?{fecha:fecha.toISOString()}:{size:archivo.size}),...(orden!=null?{orden}:{})};
};

const SecAnexos = ({data,onChange,onPatch,casoId,s3,onPrev,onNext,onSave,token,userId,informeId,scrollRef}) => {
  // "Facturas" y "Presupuestos" van en pestañas separadas (antes compartían una
  // sola con un contador conjunto): son documentos distintos y así se ve de un
  // vistazo cuál de los dos falta sin tener que entrar a mirar.
  const tabs = [
    {id:"fotos",    icon:Camera,     label:"Reportaje Fotográfico"},
    {id:"catastro", icon:FileImage,  label:"Info Catastral"},
    {id:"meteosim", icon:Image,      label:"Info Meteosim"},
    {id:"facturas", icon:Receipt,    label:"Facturas"},
    {id:"presupuestos", icon:FileText, label:"Presupuestos"},
    {id:"otros",    icon:FileText,   label:"Otros"},
  ];
  const [tab,setTab]       = useState("fotos");
  const [saved,setSaved]   = useState(false);
  const [dragging,setDrag] = useState(false);
  const [uploading,setUploading] = useState([]); // nombres de archivo en curso
  const [uploadErr,setUploadErr] = useState('');
  const fRef = useRef(), camRef = useRef();
  const [,refrescar] = useState(0);
  useEffect(()=>colaFotos.escuchar(()=>refrescar(n=>n+1)),[]);
  const enCola = colaFotos.lista(casoId);
  const bucket = data[tab]||[];
  const urlDe = useUrlsFirmadas(bucket, token);

  const isPDF = item => !!(item.type?.includes('pdf') || item.url?.startsWith('data:application/pdf'));

  // Añade sobre los anexos más recientes; false si el editor ya no está abierto.
  const anadirAnexos = (destino,items) => {
    let dentro = false;
    onPatch(a=>{ dentro = true; return {...a,[destino]:items.reduce(insertarEnOrden,a[destino]||[])}; });
    return dentro;
  };
  const addFiles = files => {
    const list = Array.from(files);
    if(!list.length) return;
    setUploadErr('');
    const tooBig = list.filter(f=>f.size>ANEXOS_MAX_SIZE);
    const valid  = list.filter(f=>f.size<=ANEXOS_MAX_SIZE);
    if(tooBig.length){
      setUploadErr(`${tooBig.map(f=>f.name).join(', ')}: supera el límite de 10 MB por archivo. No se ha subido.`);
    }
    if(!valid.length) return;
    if(!token||!userId){
      setUploadErr('No se puede subir: sesión no disponible. Recarga la página e inicia sesión de nuevo.');
      return;
    }
    setUploading(u=>[...u,...valid.map(f=>f.name)]);
    Promise.allSettled(valid.map(async f=>{
      const {url, path} = await subirArchivoAnexo(f, {name:f.name, carpeta:tab, token, userId, informeId});
      return {id:Date.now()+Math.random(),name:f.name,url,path,type:f.type||"",caption:"",cat:"Daño general"};
    })).then(results=>{
      const okItems = results.filter(r=>r.status==='fulfilled').map(r=>r.value);
      const errs = results.filter(r=>r.status==='rejected').map(r=>r.reason?.message||'Error desconocido al subir');
      // Si el perito ya ha salido del expediente, se añaden cuando vuelva.
      if(okItems.length && !anadirAnexos(tab,okItems)) okItems.forEach(i=>colaFotos.aparcar(casoId,i,tab));
      if(errs.length) setUploadErr(prev=>[prev,...errs].filter(Boolean).join(' · '));
      setUploading(u=>u.filter(n=>!valid.some(f=>f.name===n)));
    });
  };
  const opsFoto = {
    subir: foto => subirDeCola(foto,{token,userId,informeId}),
    adjuntar: (item,foto) => anadirAnexos(foto.destino||"fotos",[item]),
  };
  // Lo que terminó de subir con el expediente cerrado entra solo al volver.
  useEffect(()=>{ colaFotos.lista(casoId).filter(f=>f.item).forEach(f=>colaFotos.reintentar(casoId,f.id,opsFoto)); },[casoId]);
  const hacerFoto = e => { const f=e.target.files[0]; e.target.value=""; if(f) colaFotos.anadir(casoId,f,opsFoto); };
  const updI=(id,k,v)=>onChange({...data,[tab]:bucket.map(i=>i.id===id?{...i,[k]:v}:i)});
  const delI = id => {
    const item = bucket.find(i=>i.id===id);
    if(!confirm(tab==="fotos"?"¿Eliminar esta foto? No se puede recuperar.":"¿Eliminar este archivo? No se puede recuperar.")) return;
    onChange({...data,[tab]:bucket.filter(i=>i.id!==id)});
    borrarArchivoAnexo(item, token);
  };
  const handleSave = () => { onSave?.(); setSaved(true); setTimeout(()=>setSaved(false),2500); };
  const total = tabs.reduce((a,t)=>a+(data[t.id]||[]).length,0);

  const handleDrop = e => { e.preventDefault(); setDrag(false); addFiles(e.dataTransfer.files); };

  return (
    <div className="fade">
      <SecTitle paso={6} label="Fotos y anexos" sub="Reportaje fotográfico, datos catastrales, Meteosim, facturas y presupuestos"/>

      {/* Sin tira de contexto aparte: los contadores de cada pestaña ya cumplen esa función. */}
      <ZoneLabel zone="trabajo">Datos del perito</ZoneLabel>

      <div style={{display:"flex",gap:7,marginBottom:16,flexWrap:"wrap"}}>
        {tabs.map(t=>{
          const cnt=(data[t.id]||[]).length;
          return (
            <button key={t.id} onClick={()=>setTab(t.id)} style={{display:"flex",alignItems:"center",gap:7,padding:"8px 16px",
              borderRadius:7,border:`1px solid ${tab===t.id?C.accent:C.border}`,
              background:tab===t.id?C.accentLight:C.white,cursor:"pointer",fontSize:15,
              fontWeight:tab===t.id?700:400,color:tab===t.id?C.accent:C.ink,fontFamily:"inherit"}}>
              <t.icon size={13}/>{t.label}
              {cnt>0&&<span style={{background:C.accent,color:"#fff",borderRadius:"50%",width:18,height:18,fontSize:12,display:"inline-flex",alignItems:"center",justifyContent:"center",fontWeight:700}}>{cnt}</span>}
            </button>
          );
        })}
      </div>

      {tab==="fotos"&&<div className="solo-movil" style={{flexDirection:"column",gap:10,marginBottom:14}}>
        <button className="btn-g p" style={{minHeight:60,fontSize:18}} onClick={()=>camRef.current.click()}><Camera size={24}/>Hacer foto</button>
        <button className="btn-g" onClick={()=>fRef.current.click()}><Image size={20}/>Elegir de la galería</button>
      </div>}
      <input ref={camRef} type="file" accept="image/*" capture="environment" style={{display:"none"}} onChange={hacerFoto}/>
      {enCola.map(f=>(
        <div key={f.id} role="status" style={{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap",border:`1px solid ${f.estado==="error"?C.orange:C.border}`,background:f.estado==="error"?C.orangeBg:C.white,borderRadius:9,padding:"10px 14px",marginBottom:10,fontSize:15}}>
          {f.estado==="subiendo"?<><Spin/>{f.destino?`Subiendo ${f.archivo?.name||"archivo"}…`:"Subiendo foto…"}</>:<>
            <AlertTriangle size={18} style={{color:C.orange,flexShrink:0}}/>
            <span style={{flex:"1 1 180px"}}><b>{f.destino?`${f.archivo?.name||f.item?.name||"Este archivo"} aún no está en el informe.`:"Esta foto aún no está en el informe."}</b> {f.error} No cierres la página.</span>
            <button className="btn-g p" style={{padding:"8px 16px"}} onClick={()=>colaFotos.reintentar(casoId,f.id,opsFoto)}>Reintentar</button>
            <button className="btn-g n" style={{padding:"8px 16px"}} onClick={()=>{if(confirm(`¿Descartar ${f.destino&&f.destino!=="fotos"?"este archivo":"esta foto"}? No se puede recuperar.`)){if(f.item)borrarArchivoAnexo(f.item,token);colaFotos.quitar(casoId,f.id);}}}>Descartar</button>
          </>}
        </div>
      ))}

      <div className={tab==="fotos"?"solo-ancho":undefined}
        onClick={()=>fRef.current.click()}
        onDragOver={e=>{e.preventDefault();setDrag(true);}}
        onDragEnter={e=>{e.preventDefault();setDrag(true);}}
        onDragLeave={()=>setDrag(false)}
        onDrop={handleDrop}
        style={{border:`2px dashed ${dragging?C.accent:C.border}`,borderRadius:10,padding:28,
          textAlign:"center",cursor:"pointer",background:dragging?C.accentLight:C.bg,
          marginBottom:14,transition:"background .12s,border-color .12s"}}>
        <Upload size={24} style={{color:dragging?C.accent:C.muted,marginBottom:7}}/>
        <div style={{fontSize:15,fontWeight:600,color:dragging?C.accent:C.ink}}>
          {dragging?"Suelta aquí para añadir":"Arrastra archivos o haz clic para seleccionar"}
        </div>
        <div style={{fontSize:14,color:C.muted,marginTop:2}}>Imágenes y PDFs</div>
      </div>
      <input ref={fRef} type="file" multiple accept="image/*,.pdf" style={{display:"none"}} onChange={e=>{addFiles(e.target.files);e.target.value="";}}/>

      {uploading.length>0&&<div style={{display:"flex",alignItems:"center",gap:7,fontSize:14,color:C.muted,marginBottom:10}}>
        <Spin/>Subiendo {uploading.length} archivo{uploading.length>1?'s':''}…
      </div>}
      {uploadErr&&<div style={{background:C.redBg,border:'1px solid #FECACA',borderRadius:7,padding:'8px 12px',fontSize:14,color:C.red,marginBottom:14}}>{uploadErr}</div>}

      {bucket.length>0
        ?<div className="grid3" style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:12}}>
          {bucket.map((item,idx)=>(
            <div key={item.id} style={{background:C.white,border:`1px solid ${C.border}`,borderRadius:9,overflow:"hidden"}}>
              <div style={{position:"relative",background:"#f5f5f5"}}>
                {isPDF(item)
                  ?<iframe src={urlDe(item)} title={item.name}
                      style={{width:"100%",height:200,border:"none",pointerEvents:"none",display:"block"}}/>
                  :<img src={urlDe(item)} alt={item.caption}
                      style={{width:"100%",height:"auto",maxHeight:260,objectFit:"contain",display:"block"}}/>
                }
                <button onClick={e=>{e.stopPropagation();delI(item.id);}} aria-label="Eliminar archivo" style={{position:"absolute",top:6,right:6,background:"rgba(0,0,0,.65)",border:"none",borderRadius:"50%",width:40,height:40,cursor:"pointer",color:"#fff",display:"flex",alignItems:"center",justifyContent:"center",zIndex:2}}>
                  <X size={18}/>
                </button>
              </div>
              <div style={{padding:8}}>
                {tab==="fotos"&&<div style={{fontSize:13,fontWeight:700,color:C.accent,marginBottom:5}}>Foto {idx+1}</div>}
                {tab==="fotos"&&<div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:8}}>
                  {PIES_FOTO.map(t=><button key={t} className="pie-chip" aria-pressed={item.caption===t} onClick={()=>updI(item.id,"caption",item.caption===t?"":t)}>{t}</button>)}
                </div>}
                <input value={item.caption} onChange={e=>updI(item.id,"caption",e.target.value)} placeholder="Pie de foto (opcional)…"
                  style={{width:"100%",padding:"8px 10px",border:`1px solid ${C.border}`,borderRadius:7,fontSize:14,fontFamily:"inherit",boxSizing:"border-box"}}/>
              </div>
            </div>
          ))}
        </div>
        :<div style={{textAlign:"center",padding:28,color:C.muted,fontSize:15}}>Sin archivos en este apartado</div>
      }

      <NavBottom onPrev={onPrev} onSave={handleSave} onNext={onNext} saved={saved}
        prevLabel="Cobertura-Indemnización" nextLabel="Siguiente: ver el informe"/>
    </div>
  );
};

// ─── REPORT EDITOR ────────────────────────────────────────────────────────────
// ─── EXPORT HELPERS ──────────────────────────────────────────────────────────
// E10: en el informe los millares se agrupan siempre ("2.470,00", no "2470,00"
// junto a "560.400,00"). Ver importeInforme en lib/dominio/textosInforme.js.
const fmtPDF = importeInforme;
// Si una imagen de los anexos no se puede cargar al imprimir, se sustituye por
// una nota en vez de dejar la página en blanco (E7).
const IMG_ONERROR = `onerror="this.replaceWith(Object.assign(document.createElement('p'),{textContent:'Imagen no disponible: no se ha podido cargar el archivo.'}))"`;
// Todas las facturas/presupuestos del informe: los subidos en Anexos más los
// adjuntados en la Sección 3. Desde la sesión 29 (DT-13) los de la Sección 3
// también tienen URL en Storage; si solo están en memoria se crea una URL de
// objeto, y si se perdieron (guardados antes de la corrección) salen como
// "[Documento adjunto]" en vez de romper la exportación. Ver lib/dominio/facturas.js.
const allFacturasOf = cData => {
  const anexos=cData.anexos||{}, s3=cData.s3||{};
  const tipoS3 = s3.modoValoracion==='presupuesto'?'Presupuesto':'Factura';
  return [
    ...(anexos.facturas||[]).map(f=>({...f,tipo:'Factura'})),
    ...(anexos.presupuestos||[]).map(f=>({...f,tipo:'Presupuesto'})),
    ...(s3.facturas||[]).map(f=>facturaSec3ParaExportar(f, tipoS3, b=>URL.createObjectURL(b))),
    ...(anexos.otros||[]).map(f=>({...f,tipo:'Documento'})),
  ];
};

// Documentos tal como los verá la exportación, para la revisión previa. No
// crea URLs de objeto (se calcula en cada render): un archivo en memoria
// cuenta como disponible.
const documentosParaRevision = cData => {
  const s3=cData.s3||{}, anexos=cData.anexos||{};
  const tipoS3 = s3.modoValoracion==='presupuesto'?'Presupuesto':'Factura';
  return [
    ...(anexos.facturas||[]).map(f=>({...f,tipo:'Factura'})),
    ...(anexos.presupuestos||[]).map(f=>({...f,tipo:'Presupuesto'})),
    ...(s3.facturas||[]).map(f=>facturaSec3ParaExportar(f, tipoS3, ()=>'memoria:')),
    ...(anexos.otros||[]).map(f=>({...f,tipo:'Documento'})),
  ];
};

// E9. Datos sustanciales del informe, los mismos para Word y PDF: quién firma,
// textos, propuesta, fecha y anexos. Antes cada plantilla los sacaba por su
// cuenta y el Word, por ejemplo, no llevaba el DNI del perito.
// Todo texto libre pasa por textoParaInforme (E1 y E6): nunca un error
// técnico de la IA, sin Markdown y escapado.
export const datosInforme = (cData, dniPerito='') => {
  const enc=cData.encargo||{}, s1=cData.s1||{}, s2=cData.s2||{}, s3=cData.s3||{}, s4=cData.s4||{}, anexos=cData.anexos||{};
  const modo=s3.modoValoracion||'baremo';
  const indemn=calcIndemnizacion(enc,s1,s3);
  const esc=v=>escaparHTML(String(v??'').trim());
  const textoInstant=textoParaInforme(s1.textoInstant)||escaparHTML(textoInstantPorDefecto(enc));
  const riesgo=enc.tipoEncargo==='INSTANT_PAYMENT'
    ?[textoInstant]
    :[`El riesgo asegurado se corresponde con: ${esc(s1.tipoRiesgo)||'—'}.`,
      `La fecha de construcción es del año ${esc(s1.anoConstruccion)||'—'}.`,
      `Cuenta con una superficie construida de ${esc(s1.superficieConstruida)||'—'} M2 en total`,
      `Acabados son de calidad: ${esc(s1.calidad)||'—'}`,
      `El estado general del riesgo asegurado se encuentra según nuestro criterio: ${esc(s1.estado)||'—'}`,
      `Localización del riesgo: el riesgo está situado en ${esc(enc.lugarIntervencion)||'—'}`,
      `Referencia catastral del inmueble: ${esc(s1.refCatastral)}`];
  const documentos=clasificarDocumentos(cData._facturasResueltas||allFacturasOf(cData));
  return {
    perito: esc(enc.perito)||'—',
    telPerito: esc(enc.telPerito)||'—',
    dni: esc(enc.dniPerito||dniPerito)||'—',
    gabinete: escaparHTML(textosGabinete(cData._gabinete).nombre),
    vistoBueno: escaparHTML(textosGabinete(cData._gabinete).vistoBueno),
    // Imágenes del perfil, solo mientras se exporta: no se guardan en el expediente.
    firmaImg: imagenInforme(cData._imagenesPerito?.firma, CAJA_FIRMA, 'Firma del perito'),
    logoImg: imagenInforme(cData._imagenesPerito?.logo, CAJA_LOGO, 'Logo'),
    emision: fraseEmision(enc.perito),
    comparecencia: fraseComparecencia(enc.modalidadVisita),
    visita: visitaEnInforme(enc, normalizarModalidad(enc.modalidadVisita)),
    riesgo,
    s1Extra: textoParaInforme(s1.aiText),
    s2Texto: textoParaInforme(textoSeccion2(s2)),
    intro3: textoParaInforme(textoIntroVigente(s4, modo, hayDocumentosAportados(anexos, s3))),
    s3Texto: textoParaInforme(textoSeccion3(s3)),
    // Texto literal de la póliza: solo se escapa, no se limpia (ver textoLiteralParaInforme).
    desc4: textoLiteralParaInforme(s4.descripcionCobertura),
    indemnTexto: textoParaInforme(textoIndemnVigente(s4, s3, indemn)),
    indemn,
    // Datos y textos que ha añadido el perito, al final de su apartado.
    extras: [0,1,2,3,4].map(sec=>extrasDe(enc,sec).map(x=>`<p>${esc(x.nombre)?`<b>${esc(x.nombre)}:</b> `:''}${textoParaInforme(x.valor)}</p>`).join('')),
    lugarFirma: esc(enc.municipio||enc.lugarIntervencion)||'—',
    fechaFirma: new Date().toLocaleDateString('es-ES',{day:'numeric',month:'long',year:'numeric'}),
    // E7: imágenes, que se reproducen; PDF y documentos sin archivo, que se citan.
    docsImagen: documentos.filter(d=>d.estado===ESTADO_DOC.IMAGEN),
    docsCitados: documentos.filter(d=>d.estado!==ESTADO_DOC.IMAGEN),
    documentos,
  };
};

// Lista de documentos que no se pueden reproducir dentro del informe (E7).
const docsCitadosHTML = docs => docs.length ? `<h3>Documentos aportados</h3>
<ul class='docs-citados'>${docs.map(d=>`<li><b>${escaparHTML(d.tipo||'Documento')} ${d.numero}:</b> ${escaparHTML(d.name||'(sin nombre)')} — ${notaDocumento(d)}.</li>`).join('')}</ul>` : '';

export const buildWordHTML = (cData, dniPerito='') => {
  const enc=cData.encargo||{}, s1=cData.s1||{}, s2=cData.s2||{}, s3=cData.s3||{}, anexos=cData.anexos||{};
  const D=datosInforme(cData, dniPerito);
  const catastroImg=(anexos.catastro||[]).find(c=>!(c.type?.includes('pdf')||c.url?.startsWith('data:application/pdf')));
  const catastroHTML=catastroImg?`<p style='font-size:8.5pt;color:#666;margin:6pt 0 2pt'>Cartografía catastral:</p><img src='${catastroImg.url}' style='max-width:60%;max-height:240pt;border:1px solid #ccc'/>`:'';
  const partidas=getPartidas(s3);
  const totalDano=sumReal(partidas);
  const reglas=calcReglas(enc,s1);
  const franq=parseCap(s3.franquiciaVal||enc.franquicia);
  const capCont=reglas.capCont, vRealC=reglas.vPreexCont, capCont2=reglas.capCont2;
  const ajustado=sumAjustado(enc,s1,s3);
  const indemn=calcIndemnizacion(enc,s1,s3);
  const regla=totalDano>0?ajustado/totalDano:1;
  const modo=s3.modoValoracion||'baremo';
  const showIVAw=modo!=='presupuesto';
  const showDeprw=!((modo==='presupuesto'||modo==='factura')&&s3.perceptorTipo==='reparador');
  // Daño y valor ajustado por bloque
  const dCont=partidas.filter(p=>(p.garantia||'continente')!=='contenido').reduce((a,p)=>a+calcPartida(p).vReal,0);
  const dCont2=partidas.filter(p=>p.garantia==='contenido').reduce((a,p)=>a+calcPartida(p).vReal,0);
  const aCont=dCont*(s3.reglaContinente?reglas.continente:1);
  const aCont2=dCont2*(s3.reglaContenido?reglas.contenido:1);
  const riesgoLines=D.riesgo;
  const partidasContW  = partidas.filter(p=>(p.garantia||'continente')!=='contenido');
  const partidasCont2W = partidas.filter(p=>p.garantia==='contenido');
  const totNuevoContW=sumRepos(partidasContW),   totRealContW=sumReal(partidasContW);
  const totNuevoCont2W=sumRepos(partidasCont2W), totRealCont2W=sumReal(partidasCont2W);
  const wTh=['Oficio','Descripción-concepto','Uds','V.Unit.','V.Repos.',...(showIVAw?['%IVA','IVA']:[]),...(showDeprw?['Depr','%Depr']:[]),'V.Real','Perceptor','Cob.'].map(h=>`<th>${h}</th>`).join('');
  const wRows = rows => rows.map(p=>{
    const {vRepos:vr,ivaAmt:iv,vReal:vreal}=calcPartida(p);
    return `<tr><td>${escaparHTML((p.oficio||'').toUpperCase())}</td><td>${escaparHTML(p.desc||'')}</td><td>${fmtSmart(p.uds||1)}</td><td>${fmtPDF(p.p)}</td><td>${fmtPDF(vr)}</td>`
      +(showIVAw?`<td>${p.ivaOn?fmtSmart(p.iva||21):0}%</td><td>${fmtPDF(iv)}</td>`:'')
      +(showDeprw?`<td>${p.depr?'SI':'NO'}</td><td>${p.depr?fmtSmart(p.pctDepr||0)+'%':'0'}</td>`:'')
      +`<td>${fmtPDF(vreal)}</td><td>${escaparHTML(p.perceptor||'Asegurado')}</td><td>${p.cobertura!==false?'Sí':'No'}</td></tr>`;
  }).join('');
  const wSubtotal = rows => `<tr class='subtotal'><td></td><td>Subtotal</td><td></td><td></td><td>${fmtPDF(sumRepos(rows))} €</td>`
    +(showIVAw?`<td></td><td>${fmtPDF(sumIVA(rows))} €</td>`:'')
    +(showDeprw?`<td></td><td></td>`:'')
    +`<td>${fmtPDF(sumReal(rows))} €</td><td></td><td></td></tr>`;
  const rowPartCont=wRows(partidasContW), subCont=wSubtotal(partidasContW);
  const rowPartCont2=wRows(partidasCont2W), subCont2=wSubtotal(partidasCont2W);
  const wGarRows=[
    {tit:'Continente',dano:dCont,lim:capCont,on:s3.reglaContinente,regla:reglas.continente,ajust:aCont},
    {tit:'Contenido', dano:dCont2,lim:capCont2,on:s3.reglaContenido,regla:reglas.contenido,ajust:aCont2},
  ].filter(b=>b.dano>0).map(b=>`<tr><td>${b.tit}.<br/>${escaparHTML(enc.garantia||'')||''}<br/>${escaparHTML(enc.causa||'')||''}</td><td>${fmtPDF(b.dano)} €</td><td>${fmtPDF(b.lim)} €</td><td>${b.on&&b.regla<1?fmtSmart(b.regla*100)+'%':'NO'}</td><td>${fmtPDF(b.ajust)} €</td><td>—</td><td>${fmtPDF(b.ajust)} €</td></tr>`).join('');
  const w3Intro=D.intro3;
  const w4Desc=D.desc4;
  const w4Indemn=D.indemnTexto;
  const facturasW=D.docsImagen;
  // Word (el "filtro HTML" que usa para abrir un .doc que en realidad es
  // HTML) ignora flexbox y calc(), y además no siempre respeta el ancho
  // puesto por CSS en <td>/<img>: hay que usar también el atributo HTML
  // width (herencia de HTML4), que es lo que Word sí interpreta de forma
  // fiable. Se deja también el CSS para que en un navegador/LibreOffice
  // se vea igual de bien.
  const wFotos=anexos.fotos||[];
  const wFotoRow = (f,i) => {
    const est=clasificarDocumentos([f])[0];
    return `<tr><td width="100%" valign="top" class='foto-cell'>${est.estado!==ESTADO_DOC.IMAGEN?`<p style='font-size:8pt;color:#666'>${escaparHTML(f.name||'Documento')} — ${notaDocumento(est)}.</p>`:`<img src='${f.url}' width="520" style='width:100%;max-width:520pt;height:auto;display:block' border="0"/>`}<div style='font-size:9pt;font-weight:bold;color:#333;margin-top:4pt'>Foto ${i+1}</div>${f.caption?`<div style='font-size:8pt;color:#666;margin-top:1pt'>${escaparHTML(f.caption)}</div>`:''}</td></tr>`;
  };
  const wFotosHTML=wFotos.length?`${(facturasW.length||D.docsCitados.length)?`<div class='page-break'></div>
<div class='header-gvp'><b style='color:#555'>${D.gabinete}</b><span style='color:#666'>expediente ${escaparHTML(enc.numReferencia||'')||''}</span></div>`:''}
<h3>Reportaje fotográfico.</h3>
<table class='foto-table' width="100%" cellpadding="4" cellspacing="0">${wFotos.map(wFotoRow).join('')}</table>`:'';
  // E7: los PDF y los documentos sin archivo se citan en una lista; solo las
  // imágenes ocupan página propia.
  const wFacturasHTML=docsCitadosHTML(D.docsCitados)+facturasW.map((f,i)=>{
    return `${(i>0||D.docsCitados.length)?`<div class='page-break'></div>
<div class='header-gvp'><b style='color:#555'>${D.gabinete}</b><span style='color:#666'>expediente ${escaparHTML(enc.numReferencia||'')||''}</span></div>`:''}
<h3>${escaparHTML(f.tipo)} ${f.numero}${f.name?': '+escaparHTML(f.name):''}</h3>
<img src='${f.url}' width="520" style='width:100%;max-width:520pt;height:auto;display:block' border="0"/>`;
  }).join('');
  return `<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
<head><meta charset='utf-8'/><title>Informe Pericial ${escaparHTML(enc.numReferencia||'')||''}</title>
<style>
  @page Section1{size:21cm 29.7cm;margin:1.2cm 1.5cm 1.6cm 1.5cm;mso-header:h1;mso-footer:f1;mso-header-margin:.5cm;mso-footer-margin:.5cm}
  div.Section1{page:Section1}
  body{font-family:Arial,sans-serif;font-size:10pt;color:#000;margin:0}
  h1{font-size:18pt;font-style:italic;text-align:center;border-top:1px solid #888;border-bottom:1px solid #888;padding:6pt 0}
  h2{font-size:11pt;border-bottom:2px solid #888;padding-bottom:3pt;margin-top:38pt;page-break-after:avoid}
  h3{font-size:10pt;margin-top:12pt;page-break-after:avoid}
  .no-split{page-break-inside:avoid}
  table{border-collapse:collapse;width:100%;font-size:8pt;margin:6pt 0}
  thead{display:table-header-group}
  th{background:#555;color:#fff;padding:3pt 4pt;text-align:left;font-size:7.5pt}
  td{border:1px solid #ddd;padding:3pt 4pt;vertical-align:top}
  tr{page-break-inside:avoid}
  tr:nth-child(even) td{background:#fafafa}
  .subtotal td{background:#f2f2f2;font-weight:bold;color:#333;border-color:#999}
  .field-label{font-size:8pt;color:#666;display:block}
  .field-value{font-size:10pt;font-weight:bold;border-bottom:1px solid #ccc;padding-bottom:2pt;margin-bottom:8pt;display:block}
  .intro{font-style:italic;color:#555;font-size:9pt;margin:8pt 0;line-height:1.6}
  .header-gvp{border-bottom:1px solid #888;padding-bottom:4pt;margin-bottom:10pt;display:flex;justify-content:space-between}
  .bullet{margin-left:12pt;list-style:square}
  .bullet li{margin-bottom:4pt}
  .cap-table{width:200pt;margin-left:30pt}
  .cap-table th{background:#555}
  .firma-box{border:1px solid #ccc;width:150pt;height:50pt;display:inline-block}
  .page-break{page-break-before:always}
  .foto-table{table-layout:fixed}
  .foto-table tr{page-break-inside:avoid}
  .foto-table td.foto-cell{width:100%;border:none;background:none;padding:4pt;vertical-align:top}
  .docs-citados{margin:4pt 0 4pt 14pt;padding:0}
  .docs-citados li{margin-bottom:4pt}
</style></head>
<body>
<div style='mso-element:header' id=h1><p style='margin:0;font-size:7.5pt;color:#666'>${D.gabinete?D.gabinete+' · ':''}expediente ${escaparHTML(enc.numReferencia||'')||''}</p></div>
<div style='mso-element:footer' id=f1><p style='margin:0;text-align:center;font-size:7.5pt;color:#666'>Página <span style="mso-field-code:' PAGE '">1</span> de <span style="mso-field-code:' NUMPAGES '">1</span></p></div>
<div class=Section1>
<div class='header-gvp'><b style='color:#555'>${D.gabinete}</b><span style='color:#666'>expediente ${escaparHTML(enc.numReferencia||'')||''}</span></div>
${D.logoImg?`<p style="margin:0 0 8pt">${D.logoImg}</p>`:''}<h1>INFORME PERICIAL</h1>
<table style='margin-top:16pt'><tr>
  <td><span class='field-label'>Compañía</span><span class='field-value'>${escaparHTML(normCompania(enc.compania)||'')||'—'}</span></td>
  <td><span class='field-label'>Nº Referencia</span><span class='field-value'>${escaparHTML(enc.numReferencia||'')||'—'}</span></td>
  <td><span class='field-label'>Nº Póliza</span><span class='field-value'>${escaparHTML(enc.numPoliza||'')||'—'}</span></td>
</tr><tr>
  <td><span class='field-label'>Ramo</span><span class='field-value'>${escaparHTML(enc.ramo||'')||'—'}</span></td>
  <td><span class='field-label'>Garantía</span><span class='field-value'>${escaparHTML(enc.garantia||'')||'—'}</span></td>
  <td><span class='field-label'>Total de daños</span><span class='field-value'>${fmtPDF(totalDano)} €</span></td>
</tr><tr>
  <td><span class='field-label'>Fecha Encargo</span><span class='field-value'>${escaparHTML(enc.fechaEncargo||'')||'—'}</span></td>
  <td><span class='field-label'>Fecha Siniestro</span><span class='field-value'>${escaparHTML(enc.fechaSiniestro||'')||'—'}</span></td>
  <td><span class='field-label'>Nº de Encargo</span><span class='field-value'>${escaparHTML(enc.numExpInterno||'')||'—'}</span></td>
</tr><tr>
  <td><span class='field-label'>Indemnización propuesta</span><span class='field-value'>${fmtPDF(indemn)} €</span></td>
  <td>${D.visita?`<span class='field-label'>${D.visita.etiqueta}</span><span class='field-value'>${escaparHTML(D.visita.fecha)}</span>`:''}</td><td></td>
</tr></table>
<p><span class='field-label'>Lugar intervención (Provincia)</span><span class='field-value'>${escaparHTML(enc.lugarIntervencion||'')||'—'}</span></p>
<p><span class='field-label'>Asegurado</span><span class='field-value'>${escaparHTML(enc.asegurado||'')||'—'}</span></p>
<table><tr><td><span class='field-label'>Perito:</span><span class='field-value'>${D.perito}</span></td><td><span class='field-label'>Teléfono Perito:</span><span class='field-value'>${D.telPerito}</span></td></tr></table>
${D.extras[0]}<p class='intro'>${D.emision}</p>
<p class='intro'>${D.comparecencia}</p>
<p class='intro'>El que suscribe en cumplimiento del artículo 335.2 de la Ley 1/2000 de Enjuiciamiento Civil, manifiesta bajo promesa de decir verdad, que ha actuado y actuará con la mayor objetividad posible, tomando en consideración tanto lo que pueda favorecer como lo que sea susceptible de causar perjuicio a cualquiera de las partes.</p>
<p class='intro'>La valoración económica sugerida, así como cualquier observación relativa a coberturas, exclusiones y/o responsabilidad del presente informe, queda supeditada en todo caso a criterio de la Compañía en base de la póliza suscrita.</p>
<div class='page-break'></div>
<div class='header-gvp'><b style='color:#555'>${D.gabinete}</b><span style='color:#666'>expediente ${escaparHTML(enc.numReferencia||'')||''}</span></div>
<h2>1. VERIFICACIÓN DEL RIESGO Y PÓLIZA.</h2>
<h3>1.1. Descripción del riesgo:</h3>
<ul class='bullet'>${riesgoLines.map(l=>`<li>${l}</li>`).join('')}</ul>
${catastroHTML}
${muestraCapitalesAsegurados(enc)?`<h3>Estudios de los capitales Asegurados:</h3>
<div class="no-split">
<b>CONTINENTE / OBRAS DE REFORMA</b>
<p style='font-style:italic;font-size:9pt'>1. La preexistencia ha sido estudiada en aplicación de los precios por m², teniendo en cuenta calidad de acabados y provincia.</p>
<table class='cap-table'><tr><th colspan='2'>CONTINENTE</th></tr>
<tr><td>VALOR ASEGURADO</td><td>${fmtPDF(capCont)} €</td></tr>
<tr><td>VALOR PREEXISTENTE</td><td>${fmtPDF(vRealC)} €</td></tr>
<tr><td><b>INFRASEGURO</b></td><td><b>${fmtPDF(reglas.infraCont)} %</b></td></tr></table>
</div>
<br/>
<div class="no-split">
<b>CONTENIDO:</b>
<p style='font-style:italic;font-size:9pt'>1. La preexistencia ES ESTIMADA atendiendo a los criterios de objetividad pericial.</p>
<table class='cap-table'><tr><th colspan='2'>CONTENIDO</th></tr>
<tr><td>VALOR ASEGURADO</td><td>${fmtPDF(capCont2)} €</td></tr>
<tr><td>VALOR PREEXISTENTE</td><td>${fmtPDF(reglas.vPreexContenido)} €</td></tr>
<tr><td><b>INFRASEGURO</b></td><td><b>${fmtPDF(reglas.infraContenido)} %</b></td></tr></table>
</div>
`:''}${D.s1Extra?'<p>'+D.s1Extra+'</p>':''}${D.extras[1]}
<h2>2. CAUSAS Y CIRCUNSTANCIAS</h2>
<h3>2.1. Descripción del siniestro:</h3>
${D.s2Texto?`<p>${D.s2Texto}</p>`:''}
${meteoHTML(s2.meteo, enc, '')}${D.extras[2]}
<h2>3. VALORACIÓN DE DAÑOS.</h2>
<p>Evaluada con arreglo a los criterios que se establecen en las condiciones de la póliza, resumimos la tasación de daños:</p>
${w3Intro?`<p>${w3Intro}</p>`:''}
${D.s3Texto?'<p>'+D.s3Texto+'</p>':''}
${partidas.length>0?`
${partidasContW.length>0?`<div class="no-split"><h3 style='text-align:left'>Daños en Continente</h3><table><tr>${wTh}</tr>${rowPartCont}${subCont}</table></div>`:''}
${partidasCont2W.length>0?`<div class="no-split"><h3 style='text-align:left'>Daños en Contenido</h3><table><tr>${wTh}</tr>${rowPartCont2}${subCont2}</table></div>`:''}
<div class="no-split">
<h3 style='text-align:left'>Resumen de Daños</h3>
<table><tr><th>Garantía</th><th>Valor a nuevo</th><th>Valor real</th></tr>
<tr><td>Total Continente</td><td>${fmtPDF(totNuevoContW)} €</td><td>${fmtPDF(totRealContW)} €</td></tr>
<tr><td>Total Contenido</td><td>${fmtPDF(totNuevoCont2W)} €</td><td>${fmtPDF(totRealCont2W)} €</td></tr>
<tr class='subtotal'><td><b>Total estimación de daños</b></td><td><b>${fmtPDF(totNuevoContW+totNuevoCont2W)} €</b></td><td><b>${fmtPDF(totalDano)} €</b></td></tr></table>
</div>`:''}${D.extras[3]}
<h2>4. ESTUDIO DE COBERTURA-INDEMNIZACIÓN.</h2>
${w4Desc?`<h3 style='text-align:left'>4.1 Cobertura</h3><p style='white-space:pre-wrap'>${w4Desc}</p>`:''}
${partidas.length>0?`<div class="no-split">
<h3 style='text-align:left'>4.2 Resumen por garantías. Propuesta de indemnización</h3>
<table><tr><th>Garantía Afectada</th><th>D. con cobertura</th><th>Límite aseg.</th><th>Regla proporcional</th><th>Valor ajustado</th><th>Franquicia</th><th>Indemnización</th></tr>
${wGarRows}
<tr class='subtotal'><td>Total</td><td>${fmtPDF(totalDano)} €</td><td></td><td></td><td>${fmtPDF(ajustado)} €</td><td>${fmtPDF(franq)} €</td><td>${fmtPDF(indemn)} €</td></tr>
<tr><td>Franquicia</td><td></td><td></td><td></td><td></td><td></td><td>${fmtPDF(franq)} €</td></tr></table>
</div>`:''}
${w4Indemn?`<p style='white-space:pre-wrap'>${w4Indemn}</p>`:''}${D.extras[4]}
<br/><br/>
<div class="no-split">
<p>Por nuestra parte damos por finalizada la intervención en el siniestro, quedando a su disposición ante cualquier aclaración que estimen oportuna.</p>
<p style='margin-top:16pt'>En ${D.lugarFirma}, a ${D.fechaFirma}</p>
<table style='margin-top:20pt;width:100%'><tr>
<td style='width:50%;vertical-align:top'><p style='font-style:italic'>${D.vistoBueno}</p><div class='firma-box'>&nbsp;</div></td>
<td style='width:50%;text-align:right;vertical-align:top'>
<p style='font-style:italic'>Perito: ${D.perito}</p>
<p style='font-style:italic'>Telef: ${D.telPerito}</p>
<p style='font-style:italic'>DNI: ${D.dni}</p>
<p style='font-style:italic'>Firma perito:</p>
${D.firmaImg||"<div class='firma-box'>&nbsp;</div>"}</td>
</tr></table>
</div>
${(D.documentos.length||wFotos.length)?`<div class='page-break'></div>
<div class='header-gvp'><b style='color:#555'>${D.gabinete}</b><span style='color:#666'>expediente ${escaparHTML(enc.numReferencia||'')||''}</span></div>
<h2>Anexos.</h2>`:''}
${wFacturasHTML}
${wFotosHTML}
</div>
</body></html>`;
};

// Word (formato HTML disfrazado de .doc) no siempre descarga imágenes
// enlazadas por URL remota al abrir el documento; las incrustamos como
// base64 en el momento de exportar para garantizar que se vean siempre.
const wordImgCache = new Map();
const urlToDataURI = url => {
  if(wordImgCache.has(url)) return wordImgCache.get(url);
  const p = fetch(url).then(r=>r.blob()).then(blob=>new Promise((resolve,reject)=>{
    const fr=new FileReader();
    fr.onload=()=>resolve(fr.result);
    fr.onerror=()=>reject(new Error('No se pudo leer la imagen'));
    fr.readAsDataURL(blob);
  })).catch(err=>{ console.error('No se pudo incrustar imagen en el Word:', url, err); return url; });
  wordImgCache.set(url,p);
  return p;
};
const resolveAnexosImgs = async anexos => {
  const out = {...anexos};
  for(const t of ['fotos','catastro']){
    const items = anexos[t]||[];
    out[t] = await Promise.all(items.map(async it=>
      (!it.url||it.url.startsWith('data:')) ? it : {...it, url: await urlToDataURI(it.url)}
    ));
  }
  return out;
};

const exportWord = async (cData) => {
  const enc=cData.encargo||{};
  const anexosResueltos = await resolveAnexosImgs(cData.anexos||{});
  // Solo las imágenes se incrustan; los PDF se citan (E7) y no hace falta descargarlos.
  const facturasResueltas = await Promise.all(allFacturasOf(cData).map(async f=>
    (f.url && clasificarDocumentos([f])[0].estado===ESTADO_DOC.IMAGEN) ? {...f, url: await urlToDataURI(f.url)} : f
  ));
  const html=buildWordHTML({...cData, anexos:anexosResueltos, _facturasResueltas:facturasResueltas});
  const blob=new Blob(['﻿'+html],{type:'application/msword'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');
  a.href=url; a.download=`Informe_${enc.numExpInterno||enc.numReferencia||'pericial'}.doc`;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(()=>URL.revokeObjectURL(url),1000);
};

// HTML del informe en PDF, separado de la impresión para poder probarlo.
export const buildPDFHTML = (cData, dniPerito='') => {
  const enc=cData.encargo||{}, s1=cData.s1||{}, s2=cData.s2||{}, s3=cData.s3||{}, anexos=cData.anexos||{};
  const D=datosInforme(cData, dniPerito);
  const partidas=getPartidas(s3);
  const totalDano=sumReal(partidas);
  const prov = findProvincia(enc.provincia);
  const reglas=calcReglas(enc,s1);
  const capC=reglas.capCont, capC2=reglas.capCont2, vRC=reglas.vPreexCont;
  const ajustado=sumAjustado(enc,s1,s3);
  const ind=calcIndemnizacion(enc,s1,s3);
  const reg=totalDano>0?ajustado/totalDano:1;
  const inf=reglas.infraCont;
  const fr=parseCap(s3.franquiciaVal||enc.franquicia);
  const modo=s3.modoValoracion||'baremo';
  const showIVAd=modo!=='presupuesto';
  const showDeprd=!((modo==='presupuesto'||modo==='factura')&&s3.perceptorTipo==='reparador');
  const today=D.fechaFirma;
  const allFotos=anexos?.fotos||[];
  const catastroImg=(anexos?.catastro||[]).find(c=>!(c.type?.includes('pdf')||c.url?.startsWith('data:application/pdf')));
  const catastroHTML=catastroImg?`<p style="font-size:8.5pt;color:#666;margin:6pt 0 2pt">Cartografía catastral:</p><img src="${catastroImg.url}" style="max-width:60%;max-height:240pt;border:0.3pt solid #ccc;display:block" onerror="this.style.display='none'"/>`:'';
  // Daño y valor ajustado por bloque
  const dC=partidas.filter(p=>(p.garantia||'continente')!=='contenido').reduce((a,p)=>a+calcPartida(p).vReal,0);
  const dC2=partidas.filter(p=>p.garantia==='contenido').reduce((a,p)=>a+calcPartida(p).vReal,0);
  const aC=dC*(s3.reglaContinente?reglas.continente:1);
  const aC2=dC2*(s3.reglaContenido?reglas.contenido:1);

  const partidasContD  = partidas.filter(p=>(p.garantia||'continente')!=='contenido');
  const partidasCont2D = partidas.filter(p=>p.garantia==='contenido');
  const totNuevoContD=sumRepos(partidasContD),   totRealContD=sumReal(partidasContD);
  const totNuevoCont2D=sumRepos(partidasCont2D), totRealCont2D=sumReal(partidasCont2D);
  const dTh=['Oficio','Descripción-concepto','Uds','V.Unit.','V.Repos.',...(showIVAd?['%IVA','IVA']:[]),...(showDeprd?['Depr','%Depr']:[]),'V.Real','Perceptor','Cob.'].map(h=>`<th>${h}</th>`).join('');
  const dRows = rows => rows.map(p=>{
    const {vRepos:vr,ivaAmt:iv,vReal:vreal}=calcPartida(p);
    return `<tr><td>${escaparHTML((p.oficio||'').toUpperCase())}</td><td>${escaparHTML(p.desc||'')}</td><td style="text-align:right">${fmtSmart(p.uds||1)}</td><td style="text-align:right">${fmtPDF(p.p)}</td><td style="text-align:right">${fmtPDF(vr)}</td>`
      +(showIVAd?`<td style="text-align:right">${p.ivaOn?fmtSmart(p.iva||21):0}%</td><td style="text-align:right">${fmtPDF(iv)}</td>`:'')
      +(showDeprd?`<td style="text-align:center">${p.depr?'SI':'NO'}</td><td style="text-align:right">${p.depr?fmtSmart(p.pctDepr||0)+'%':'0'}</td>`:'')
      +`<td style="text-align:right">${fmtPDF(vreal)}</td><td>${escaparHTML(p.perceptor||'Asegurado')}</td><td style="text-align:center">${p.cobertura!==false?'Sí':'No'}</td></tr>`;
  }).join('');
  const dSubtotal = rows => `<tr class="subtotal"><td></td><td>Subtotal</td><td></td><td></td><td style="text-align:right">${fmtPDF(sumRepos(rows))} €</td>`
    +(showIVAd?`<td></td><td style="text-align:right">${fmtPDF(sumIVA(rows))} €</td>`:'')
    +(showDeprd?`<td></td><td></td>`:'')
    +`<td style="text-align:right">${fmtPDF(sumReal(rows))} €</td><td></td><td></td></tr>`;
  const rowPartContD=dRows(partidasContD), subContD=dSubtotal(partidasContD);
  const rowPartCont2D=dRows(partidasCont2D), subCont2D=dSubtotal(partidasCont2D);
  const dGarRows=[
    {tit:'Continente',dano:dC,lim:capC,on:s3.reglaContinente,regla:reglas.continente,ajust:aC},
    {tit:'Contenido', dano:dC2,lim:capC2,on:s3.reglaContenido,regla:reglas.contenido,ajust:aC2},
  ].filter(b=>b.dano>0).map(b=>`<tr><td>${b.tit}. ${escaparHTML(enc.garantia||'')||''}. ${escaparHTML(enc.causa||'')||''}</td><td style="text-align:right">${fmtPDF(b.dano)} €</td><td style="text-align:right">${fmtPDF(b.lim)} €</td><td style="text-align:right">${b.on&&b.regla<1?fmtSmart(b.regla*100)+'%':'NO'}</td><td style="text-align:right">${fmtPDF(b.ajust)} €</td><td style="text-align:right">—</td><td style="text-align:right">${fmtPDF(b.ajust)} €</td></tr>`).join('');
  const d3Intro=D.intro3;
  const d4Desc=D.desc4;
  const d4Indemn=D.indemnTexto;
  const facturasD=D.docsImagen;
  const rLines=D.riesgo;
  // E8: la cabecera va en el margen superior de cada página (@page), no en un
  // bloque "position:fixed" que tapaba el primer título de las páginas 3 y
  // siguientes. El texto se escapa para la cadena CSS.
  // En CSS no valen las entidades HTML: "<" y ">" se escriben como \3C y \3E
  // (se ven igual y no pueden cerrar la etiqueta <style>).
  const refCSS=paraCSS(enc.numReferencia||'');
  const gab=textosGabinete(cData._gabinete), gabCSS=paraCSS(gab.nombre), dirCSS=paraCSS(gab.direccion);

  const html=`<!DOCTYPE html><html>
<head><meta charset="utf-8"/><title>Informe Pericial ${escaparHTML(enc.numReferencia||'')||''}</title>
<style>
  @page{
    size:A4;margin:24mm 15mm 18mm 15mm;
    @top-left{
      content:"${gabCSS}";
      font-family:Arial,sans-serif;font-size:8pt;font-weight:bold;color:#555;
      vertical-align:bottom;padding-bottom:3pt;border-bottom:0.4pt solid #888;margin-bottom:6mm;
    }
    @top-right{
      content:"expediente ${refCSS}";
      font-family:Arial,sans-serif;font-size:8pt;color:#666;
      vertical-align:bottom;padding-bottom:3pt;border-bottom:0.4pt solid #888;margin-bottom:6mm;
    }
    @bottom-center{
      content:"${dirCSS?dirCSS+' — ':''}Página " counter(page) " de " counter(pages);
      font-family:Arial,sans-serif;font-size:7.5pt;color:#666;
    }
  }
  *{box-sizing:border-box}
  body{font-family:Arial,sans-serif;font-size:9.5pt;color:#000;margin:0;line-height:1.4}
  .hdr{border-bottom:0.4pt solid #888;padding-bottom:3pt;margin-bottom:8pt;display:flex;justify-content:space-between;align-items:baseline}
  .hdr-left{font-weight:bold;color:#555;font-size:8pt}
  .hdr-right{font-size:8pt;color:#666}
  h1{font-size:18pt;font-style:italic;text-align:center;border-top:0.5pt solid #888;border-bottom:0.5pt solid #888;padding:6pt 0;margin:12pt 0 16pt}
  h2{font-size:10.5pt;font-weight:bold;border-bottom:1.5pt solid #888;padding-bottom:2pt;margin-top:38pt;margin-bottom:8pt;page-break-after:avoid;break-after:avoid}
  h3{font-size:9.5pt;font-weight:bold;margin:10pt 0 4pt;page-break-after:avoid;break-after:avoid}
  .no-split{page-break-inside:avoid;break-inside:avoid}
  .grid3{display:table;width:100%;margin-bottom:8pt}
  .grid3-row{display:table-row}
  .grid3-cell{display:table-cell;width:33.3%;padding:0 4pt 6pt 0}
  .fl{font-size:7.5pt;color:#666;display:block;margin-bottom:1pt}
  .fv{font-size:10pt;font-weight:bold;border-bottom:0.3pt solid #ccc;padding-bottom:2pt;display:block}
  p.intro{font-style:italic;color:#555;font-size:8.5pt;margin:6pt 0;line-height:1.6}
  ul.viñetas{margin:4pt 0 4pt 12pt;padding:0}
  ul.viñetas li{margin-bottom:3pt;font-size:9.5pt}
  table.data{border-collapse:collapse;width:100%;margin:6pt 0;font-size:7.5pt}
  table.data thead{display:table-header-group}
  table.data th{background:#555;color:#fff;padding:3pt 3pt;text-align:left;font-weight:bold}
  table.data td{border:0.3pt solid #ddd;padding:2.5pt 3pt;vertical-align:top}
  table.data tr:nth-child(even) td{background:#fafafa}
  table.data tr{page-break-inside:avoid;break-inside:avoid}
  table.cap{border-collapse:collapse;width:180pt;margin-left:20pt;font-size:9pt}
  table.cap th{background:#555;color:#fff;padding:3pt;text-align:center}
  table.cap td{border:0.5pt solid #ccc;padding:3pt 5pt}
  .subtotal td{background:#f2f2f2!important;font-weight:bold;color:#333;border-color:#999!important;white-space:nowrap}
  .page-break{page-break-before:always;margin-top:0}
  .firma-box{border:0.5pt solid #bbb;width:140pt;height:45pt;display:inline-block;margin-top:4pt}
  .firma-table{width:100%;margin-top:20pt}
  .firma-table td{vertical-align:top;font-style:italic;font-size:9pt}
  .anex-foto{display:flex;flex-direction:column;gap:14pt}
  .anex-foto-item{page-break-inside:avoid;break-inside:avoid}
  .anex-foto-item img{width:100%;height:auto;max-height:300pt;object-fit:contain;border:0.3pt solid #ddd;display:block}
  .anex-foto-item iframe{width:100%;height:300pt;border:none;display:block}
  .anex-foto-item .cap{font-size:8pt;color:#666;margin-top:3pt}
  .anex-foto-item .num{font-size:9pt;font-weight:bold;color:#333;margin-top:5pt}
  ul.docs-citados{margin:4pt 0 4pt 14pt;padding:0}
  ul.docs-citados li{margin-bottom:4pt;font-size:9.5pt}
  @media print{
    .hdr{display:none}
    .no-print{display:none}
  }
</style></head>
<body>
<div class="hdr"><span class="hdr-left">${D.gabinete}</span><span class="hdr-right">expediente ${escaparHTML(enc.numReferencia||'')||''}</span></div>
${D.logoImg?`<p style="margin:0 0 8pt">${D.logoImg}</p>`:''}<h1>INFORME PERICIAL</h1>
<div class="grid3"><div class="grid3-row"><div class="grid3-cell"><span class="fl">Compañía</span><span class="fv">${escaparHTML(normCompania(enc.compania)||'')||'—'}</span></div><div class="grid3-cell"><span class="fl">Nº Referencia</span><span class="fv">${escaparHTML(enc.numReferencia||'')||'—'}</span></div><div class="grid3-cell"><span class="fl">Nº Póliza</span><span class="fv">${escaparHTML(enc.numPoliza||'')||'—'}</span></div></div></div>
<div class="grid3"><div class="grid3-row"><div class="grid3-cell"><span class="fl">Ramo</span><span class="fv">${escaparHTML(enc.ramo||'')||'—'}</span></div><div class="grid3-cell"><span class="fl">Garantía</span><span class="fv">${escaparHTML(enc.garantia||'')||'—'}</span></div><div class="grid3-cell"><span class="fl">Total de daños</span><span class="fv">${fmtPDF(totalDano)} €</span></div></div></div>
<div class="grid3"><div class="grid3-row"><div class="grid3-cell"><span class="fl">Fecha Encargo</span><span class="fv">${escaparHTML(enc.fechaEncargo||'')||'—'}</span></div><div class="grid3-cell"><span class="fl">Fecha Siniestro</span><span class="fv">${escaparHTML(enc.fechaSiniestro||'')||'—'}</span></div><div class="grid3-cell"><span class="fl">Nº de Encargo</span><span class="fv">${escaparHTML(enc.numExpInterno||'')||'—'}</span></div></div></div>
<div class="grid3"><div class="grid3-row"><div class="grid3-cell"><span class="fl">Indemnización propuesta</span><span class="fv">${fmtPDF(ind)} €</span></div><div class="grid3-cell">${D.visita?`<span class="fl">${D.visita.etiqueta}</span><span class="fv">${escaparHTML(D.visita.fecha)}</span>`:''}</div><div class="grid3-cell"></div></div></div>
<div style="margin-bottom:6pt"><span class="fl">Lugar intervención (Provincia)</span><span class="fv">${escaparHTML(enc.lugarIntervencion||'')||'—'}</span></div>
<div style="margin-bottom:6pt"><span class="fl">Asegurado</span><span class="fv">${escaparHTML(enc.asegurado||'')||'—'}</span></div>
<div class="grid3"><div class="grid3-row"><div class="grid3-cell"><span class="fl">Perito:</span><span class="fv">${D.perito}</span></div><div class="grid3-cell"><span class="fl">Teléfono Perito:</span><span class="fv">${D.telPerito}</span></div></div></div>
${D.extras[0]}<p class="intro">${D.emision}</p>
<p class="intro">${D.comparecencia}</p>
<p class="intro">El que suscribe en cumplimiento del artículo 335.2 de la Ley 1/2000 de Enjuiciamiento Civil, manifiesta bajo promesa de decir verdad, que ha actuado y actuará con la mayor objetividad posible, tomando en consideración tanto lo que pueda favorecer como lo que sea susceptible de causar perjuicio a cualquiera de las partes.</p>
<p class="intro">La valoración económica sugerida, así como cualquier observación relativa a coberturas, exclusiones y/o responsabilidad del presente informe, queda supeditada en todo caso a criterio de la Compañía en base de la póliza suscrita.</p>
<div class="page-break"></div>
<div class="hdr"><span class="hdr-left">${D.gabinete}</span><span class="hdr-right">expediente ${escaparHTML(enc.numReferencia||'')||''}</span></div>
<h2>1.&nbsp;&nbsp;&nbsp;VERIFICACIÓN DEL RIESGO Y PÓLIZA.</h2>
<h3>1.1. Descripción del riesgo:</h3>
<ul class="viñetas">${rLines.filter(Boolean).map(l=>`<li>${l}</li>`).join('')}</ul>
${catastroHTML}
${muestraCapitalesAsegurados(enc)?`<h3>Estudios de los capitales Asegurados:</h3>
<div class="no-split">
<p style="font-weight:bold">CONTINENTE / OBRAS DE REFORMA</p>
<p style="font-style:italic;font-size:8.5pt">1. La preexistencia ha sido estudiada en aplicación de los precios por m², teniendo en cuenta calidad de acabados y provincia.</p>
<table class="cap"><tr><th colspan="2">CONTINENTE</th></tr><tr><td>VALOR ASEGURADO</td><td><strong>${fmtPDF(capC)} €</strong></td></tr><tr><td>VALOR PREEXISTENTE</td><td><strong>${fmtPDF(vRC)} €</strong></td></tr><tr><td><strong>INFRASEGURO</strong></td><td><strong>${fmtPDF(inf)} %</strong></td></tr></table>
</div>
<br/>
<div class="no-split">
<p style="font-weight:bold">CONTENIDO:</p>
<p style="font-style:italic;font-size:8.5pt">1. La preexistencia ES ESTIMADA atendiendo a los criterios de objetividad pericial.</p>
<table class="cap"><tr><th colspan="2">CONTENIDO</th></tr><tr><td>VALOR ASEGURADO</td><td><strong>${fmtPDF(capC2)} €</strong></td></tr><tr><td>VALOR PREEXISTENTE</td><td><strong>${fmtPDF(reglas.vPreexContenido)} €</strong></td></tr><tr><td><strong>INFRASEGURO</strong></td><td><strong>${fmtPDF(reglas.infraContenido)} %</strong></td></tr></table>
</div>
`:''}${D.s1Extra?`<p style="margin-top:10pt">${D.s1Extra}</p>`:''}${D.extras[1]}
<h2>2.&nbsp;&nbsp;&nbsp;CAUSAS Y CIRCUNSTANCIAS</h2>
<h3>2.1. Descripción del siniestro:</h3>
${D.s2Texto?`<p>${D.s2Texto}</p>`:''}
${meteoHTML(s2.meteo, enc, 'data')}${D.extras[2]}
<h2>3.&nbsp;&nbsp;&nbsp;VALORACIÓN DE DAÑOS.</h2>
<p>Evaluada con arreglo a los criterios que se establecen en las condiciones de la póliza, resumimos la tasación de daños:</p>
${d3Intro?`<p>${d3Intro}</p>`:''}
${D.s3Texto?`<p>${D.s3Texto}</p>`:''}
${partidas.length>0?`
${partidasContD.length>0?`<div class="no-split"><h3 style="text-align:left">Daños en Continente</h3><table class="data"><thead><tr>${dTh}</tr></thead><tbody>${rowPartContD}${subContD}</tbody></table></div>`:''}
${partidasCont2D.length>0?`<div class="no-split"><h3 style="text-align:left">Daños en Contenido</h3><table class="data"><thead><tr>${dTh}</tr></thead><tbody>${rowPartCont2D}${subCont2D}</tbody></table></div>`:''}
<div class="no-split">
<h3 style="text-align:left">Resumen de Daños</h3>
<table class="data"><thead><tr><th>Garantía</th><th>Valor a nuevo</th><th>Valor real</th></tr></thead><tbody>
<tr><td>Total Continente</td><td style="text-align:right">${fmtPDF(totNuevoContD)} €</td><td style="text-align:right">${fmtPDF(totRealContD)} €</td></tr>
<tr><td>Total Contenido</td><td style="text-align:right">${fmtPDF(totNuevoCont2D)} €</td><td style="text-align:right">${fmtPDF(totRealCont2D)} €</td></tr>
<tr class="subtotal"><td>Total estimación de daños</td><td style="text-align:right">${fmtPDF(totNuevoContD+totNuevoCont2D)} €</td><td style="text-align:right">${fmtPDF(totalDano)} €</td></tr>
</tbody></table>
</div>`:''}${D.extras[3]}
<h2>4.&nbsp;&nbsp;&nbsp;ESTUDIO DE COBERTURA-INDEMNIZACIÓN.</h2>
${d4Desc?`<h3 style="text-align:left">4.1 Cobertura</h3><p style="white-space:pre-wrap">${d4Desc}</p>`:''}
${partidas.length>0?`<div class="no-split">
<h3 style="text-align:left">4.2 Resumen por garantías. Propuesta de indemnización</h3>
<table class="data"><thead><tr><th>Garantía Afectada</th><th>D. con cobertura</th><th>Límite aseg.</th><th>Regla proporcional</th><th>Valor ajustado</th><th>Franquicia</th><th>Indemnización</th></tr></thead><tbody>
${dGarRows}
<tr class="subtotal"><td>Total</td><td style="text-align:right">${fmtPDF(totalDano)} €</td><td></td><td></td><td style="text-align:right">${fmtPDF(ajustado)} €</td><td style="text-align:right">${fmtPDF(fr)} €</td><td style="text-align:right">${fmtPDF(ind)} €</td></tr>
<tr><td colspan="6">Franquicia</td><td style="text-align:right">${fmtPDF(fr)} €</td></tr></tbody></table>
</div>`:''}
${d4Indemn?`<p style="white-space:pre-wrap;margin-top:8pt">${d4Indemn}</p>`:''}${D.extras[4]}
<br/><br/>
<div class="no-split">
<p>Por nuestra parte damos por finalizada la intervención en el siniestro, quedando a su disposición ante cualquier aclaración que estimen oportuna.</p>
<p style="margin-top:12pt">En ${D.lugarFirma}, a ${today}</p>
<table class="firma-table"><tr>
<td style="width:50%"><p>${D.vistoBueno}</p><div class="firma-box"></div></td>
<td style="width:50%;text-align:right"><p>Perito: ${D.perito}</p><p>Telef: ${D.telPerito}</p><p>DNI: ${D.dni}</p><p>Firma perito:</p>${D.firmaImg||'<div class="firma-box"></div>'}</td>
</tr></table>
</div>
${(D.documentos.length||allFotos.length)?`
<div class="page-break"></div>
<div class="hdr"><span class="hdr-left">${D.gabinete}</span><span class="hdr-right">expediente ${escaparHTML(enc.numReferencia||'')||''}</span></div>
<h2 style="text-align:left">Anexos.</h2>
${docsCitadosHTML(D.docsCitados)}
${facturasD.map((f,i)=>`${(i>0||D.docsCitados.length)?`<div class="page-break"></div>
<div class="hdr"><span class="hdr-left">${D.gabinete}</span><span class="hdr-right">expediente ${escaparHTML(enc.numReferencia||'')||''}</span></div>`:''}
<h3>${escaparHTML(f.tipo)} ${f.numero}${f.name?': '+escaparHTML(f.name):''}</h3>
<img src="${f.url}" style="width:100%;height:auto" alt="${escaparHTML(f.name||'')}" ${IMG_ONERROR}/>`).join('')}
${allFotos.length?`${(facturasD.length||D.docsCitados.length)?`<div class="page-break"></div>
<div class="hdr"><span class="hdr-left">${D.gabinete}</span><span class="hdr-right">expediente ${escaparHTML(enc.numReferencia||'')||''}</span></div>`:''}
<h3>Reportaje fotográfico.</h3>
<div class="anex-foto">${allFotos.map((f,i)=>{
  const est=clasificarDocumentos([f])[0];
  return `<div class="anex-foto-item">${est.estado!==ESTADO_DOC.IMAGEN?`<p style="font-size:8.5pt;color:#666">${escaparHTML(f.name||'Documento')} — ${notaDocumento(est)}.</p>`:`<img src="${f.url}" alt="Foto ${i+1}" ${IMG_ONERROR}/>`}<div class="num">Foto ${i+1}</div>${f.caption?`<div class="cap">${escaparHTML(f.caption)}</div>`:''}</div>`;
}).join('')}</div>`:''}
`:''}
</body></html>`;

  return html;
};

const exportPDF = (cData, dniPerito='') => {
  const html = buildPDFHTML(cData, dniPerito);
  // Impresión en un iframe oculto en vez de abrir una pestaña nueva con una URL
  // blob: — el diálogo de impresión aparece sobre la propia app (sin pestañas ni
  // ventanas adicionales que el perito tenga que cerrar) y arranca en cuanto las
  // imágenes están listas, sin esperar a que el navegador abra un proceso nuevo.
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);
  const doc = iframe.contentWindow.document;
  doc.open();
  doc.write(html);
  doc.close();

  const waitImg = img => img.complete ? (img.decode?img.decode().catch(()=>{}):Promise.resolve()) : new Promise(res=>{ img.addEventListener('load',res); img.addEventListener('error',res); });
  const withTimeout = (p,ms) => Promise.race([p, new Promise(res=>setTimeout(res,ms))]);
  const imgs = Array.prototype.slice.call(doc.images);
  withTimeout(Promise.all(imgs.map(waitImg)), 8000).then(() => {
    iframe.contentWindow.focus();
    iframe.contentWindow.print();
    setTimeout(() => document.body.removeChild(iframe), 1000);
  });
};


// I-2: los datos del perito se proponen desde su perfil (nunca desde el
// encargo) y, al exportar, se guardan en el perfil y en el expediente.
// Último paso: comprobación por secciones y descarga. Los errores que impiden
// exportar (P-29, `bloqueantes`) desactivan las dos descargas; lo demás avisa
// y deja seguir.
const PantallaExportar = ({cData, perfil, imagenes, gabinete, token, filas, bloqueantes, estadoRevision, onGoTo, onInicio, onExported}) => {
  const inicial = peritoDesdePerfil(perfil);
  const [dni,setDni]         = useState(inicial.dni);
  const [perito,setPerito]   = useState(inicial.nombre);
  const [telPerito,setTel]   = useState(inicial.telefono);
  const [pdfLoad,setPdfLoad] = useState(false);
  const [wrdLoad,setWrdLoad] = useState(false);
  const [pdfOk,setPdfOk]   = useState(false);
  const [wrdOk,setWrdOk]   = useState(false);
  const [err,setErr]       = useState('');
  const [hecho,setHecho]   = useState(false);
  const bloqueado = bloqueantes.length>0;
  const quedan = filas.filter(f=>f.estado!=="listo").length;

  const medido = resumenMedicion(cData);
  // P-30: los PDF de facturas y presupuestos no se incrustan; se entregan aparte.
  // DT-11: los enlaces de descarga van firmados (con el bucket privado la dirección guardada no abre).
  const docsAparte = documentosParaRevision(cData);
  const urlDeDoc = useUrlsFirmadas(docsAparte, token);
  const pdfsAparte = pdfsParaEntregar(docsAparte.map(d=>({...d,url:urlDeDoc(d)})));

  const [conFirma,setConFirma] = useState(true);
  const cDataWithPerito = () => ({...cData, _gabinete:gabinete, _imagenesPerito:{firma:conFirma?imagenes?.firma:"", logo:imagenes?.logo}, encargo:{...cData.encargo, perito, telPerito, dniPerito:dni}});

  // DT-11: antes de exportar, cada archivo del bucket pasa a su enlace firmado.
  const handlePDF = async () => {
    if(bloqueado) return;
    setErr('');
    try{ exportPDF(await firmarCaso(cDataWithPerito(), opcionesFirma(token)), dni); setPdfOk(true); setHecho(true); setTimeout(()=>setPdfOk(false),3000); onExported?.({nombre:perito,telefono:telPerito,dni},'pdf'); }
    catch(e){ setErr('Error al generar PDF. Inténtalo de nuevo.'); console.error(e); }
  };
  const handleWord = async () => {
    if(bloqueado) return;
    setWrdLoad(true); setErr('');
    try{ await exportWord(await firmarCaso(cDataWithPerito(), opcionesFirma(token))); setWrdOk(true); setHecho(true); setTimeout(()=>setWrdOk(false),3000); onExported?.({nombre:perito,telefono:telPerito,dni},'word'); }
    catch(e){ setErr('Error al generar Word.'); console.error(e); }
    setWrdLoad(false);
  };

  return (
    <div className="fade" style={{maxWidth:860,margin:"0 auto"}}>
      <button className="btn-g n" style={{marginBottom:18}} onClick={()=>onGoTo("informe")}><ChevronLeft size={20}/>Volver al informe</button>
      <h2 style={{fontSize:30,fontWeight:600,lineHeight:1.2}}>Último paso: revisa y descarga</h2>
      <p style={{color:C.muted,fontSize:17,margin:"6px 0 20px"}}>{quedan===0&&!estadoRevision?.pendientes.length?"Está todo completo.":"Antes de entregar, mira lo que queda por revisar."}</p>
      {bloqueado&&<AvisoCaja tipo="error"><b>{bloqueantes.length===1?"Hay 1 error que impide exportar":`Hay ${bloqueantes.length} errores que impiden exportar`}:</b> el informe diría algo que no es cierto. Corrígelo y vuelve aquí.</AvisoCaja>}
      {estadoRevision&&estadoRevision.pendientes.length>0&&<div className={`revision-fila ${estadoRevision.falta?"falta":"aviso"}`}>
        <span className="marca"><AlertTriangle size={18}/></span>
        <div style={{flex:"1 1 200px",minWidth:0,fontSize:17,lineHeight:1.45,paddingTop:3}}>
          <b>En el informe {[estadoRevision.falta&&`${estadoRevision.falta===1?"falta 1 cosa":`faltan ${estadoRevision.falta} cosas`}`,estadoRevision.revisar&&`${estadoRevision.revisar===1?"hay 1":`hay ${estadoRevision.revisar}`} por revisar`].filter(Boolean).join(" y ")}.</b>
          <div style={{fontSize:15.5,marginTop:4}}>Conviene mirarlo antes de descargar.</div></div>
        <button className="btn-g" style={{padding:"8px 18px"}} onClick={()=>onGoTo("revisar")}>Ver cuáles</button></div>}
      {filas.map(f=>(
        <div key={f.id} className={`revision-fila ${f.estado}`}>
          <span className="marca" aria-label={{listo:"Listo",falta:"Falta algo",aviso:"Aviso",revisar:"Hay un error"}[f.estado]}>{f.estado==="listo"?<Check size={20}/>:<AlertTriangle size={18}/>}</span>
          <div style={{flex:"1 1 200px",minWidth:0,fontSize:17,lineHeight:1.45,paddingTop:3}}>
            <div style={{fontWeight:600}}>{f.texto}</div>
            {f.pendientes.map((x,i)=><div key={"p"+i} style={{fontSize:15.5,marginTop:4,color:x.esError?C.red:C.ink}}>
              {x.esError?"":"Falta: "}{x.label}{x.esError&&`. ${x.detalle||"Hay un dato que no cuadra."}`}{x.bloquea&&<b> Impide exportar.</b>}</div>)}
            {f.avisos.map((x,i)=><div key={"a"+i} style={{fontSize:15.5,marginTop:4,color:C.muted}}>{x.label}. {x.detalle}</div>)}
          </div>
          {f.estado!=="listo"&&<button className="btn-g" style={{padding:"8px 18px"}} aria-label={`Revisar: ${f.texto}`} onClick={()=>onGoTo(f.id)}>{f.estado==="falta"?"Completar":"Revisar"}</button>}
        </div>
      ))}

      <h3 style={{fontSize:21,fontWeight:600,margin:"26px 0 12px"}}>Tus datos para la firma</h3>
      <Card>
        <div className="grid3" style={{display:"grid",gridTemplateColumns:"1.4fr 1fr 1fr",gap:12}}>
          <div><Lbl c="Nombre"/><input aria-label="Nombre del perito" value={perito} onChange={e=>setPerito(e.target.value)} placeholder="Nombre completo" style={inpStyle(false)}/></div>
          <div><Lbl c="Teléfono"/><input aria-label="Teléfono del perito" value={telPerito} onChange={e=>setTel(e.target.value)} placeholder="Ej: 93 118 51 38" style={inpStyle(false)}/></div>
          <div><Lbl c="DNI"/><input aria-label="DNI del perito" value={dni} onChange={e=>setDni(e.target.value)} placeholder="Ej: B13809660" style={inpStyle(false)}/></div>
        </div>
        <div style={{fontSize:14.5,color:C.muted,marginTop:8}}>Si los cambias, se guardan para los siguientes informes.</div>
        {imagenes?.firma
          ?<label style={{display:"flex",alignItems:"center",gap:12,flexWrap:"wrap",marginTop:14,fontSize:17,cursor:"pointer",minHeight:44}}>
            <input type="checkbox" checked={conFirma} onChange={e=>setConFirma(e.target.checked)} style={{width:22,height:22,flexShrink:0}}/>
            Poner mi firma en el informe
            <img src={imagenes.firma} alt="Tu firma" style={{maxHeight:44,maxWidth:140,opacity:conFirma?1:.35}}/>
          </label>
          :imagenes&&<div style={{fontSize:15.5,color:C.ink,marginTop:10}}>El informe saldrá con el recuadro de firma vacío. Puedes añadir tu firma en «Mi perfil».</div>}
        {gabinete&&!gabinete.nombre&&<div style={{fontSize:15.5,color:C.ink,marginTop:10}}>El informe saldrá sin nombre de gabinete. Puedes ponerlo en «Mi perfil».</div>}
      </Card>

      {pdfsAparte.length>0&&<>
        <h3 style={{fontSize:21,fontWeight:600,margin:"26px 0 6px"}}>PDF para enviar junto al informe</h3>
        <p style={{fontSize:16,color:C.muted,marginBottom:8}}>El informe los cita en Anexos, pero no incluye su contenido. Descárgalos y envíalos con él.</p>
        {pdfsAparte.map(d=>(
          <div key={d.numero} style={{fontSize:16,padding:"6px 0"}}>
            <a href={d.url} download={d.archivo} target="_blank" rel="noopener noreferrer" style={{color:C.blue,textDecoration:"underline",wordBreak:"break-all"}}>{d.archivo}</a>
          </div>
        ))}
      </>}

      <h3 style={{fontSize:21,fontWeight:600,margin:"26px 0 4px"}}>Elige cómo quieres el informe</h3>
      {quedan>0&&!bloqueado&&<p style={{fontSize:16,color:C.muted}}>Puedes descargarlo aunque quede algo por revisar.</p>}
      {err&&<div style={{marginTop:12}}><AvisoCaja tipo="error">{err}</AvisoCaja></div>}
      <div className="grid2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,margin:"12px 0 20px"}}>
        <button className="descarga" onClick={handlePDF} disabled={bloqueado||pdfLoad||wrdLoad}>
          <span className="icono" style={{background:pdfOk?C.green:C.accent}}>{pdfOk?<Check size={30}/>:<FileText size={30}/>}</span>
          <span style={{fontSize:19,fontWeight:700}}>{pdfOk?"Preparando el PDF":"Descargar PDF"}</span>
          <span style={{fontSize:16,color:C.muted}}>Se abre la ventana de imprimir: elige «Guardar como PDF»</span>
        </button>
        <button className="descarga" onClick={handleWord} disabled={bloqueado||pdfLoad||wrdLoad}>
          <span className="icono" style={{background:wrdOk?C.green:C.plano}}>{wrdLoad?<Loader2 size={30} style={{animation:'spin 1s linear infinite'}}/>:wrdOk?<Check size={30}/>:<Edit3 size={30}/>}</span>
          <span style={{fontSize:19,fontWeight:700}}>{wrdLoad?"Generando…":wrdOk?"Word descargado":"Descargar Word"}</span>
          <span style={{fontSize:16,color:C.muted}}>Para editarlo después</span>
        </button>
      </div>
      {hecho&&<div role="status" style={{background:C.greenBg,border:"1px solid #BFE5D2",borderRadius:12,padding:"20px 22px",marginBottom:20}}>
        <div style={{fontSize:21,fontWeight:700,color:C.green}}>¡Informe listo!</div>
        {medido.activoSegundos>0&&<p style={{fontSize:16,margin:"4px 0 14px"}}>Tiempo de trabajo en este informe: <b>{formatoDuracion(medido.activoSegundos)}</b>.</p>}
        <button className="btn-g" onClick={onInicio}><Home size={18}/>Volver a mis encargos</button>
      </div>}
    </div>
  );
};

// Los 22 campos editables de la Sección 0 (para el contador de "extraídos").
const CAMPOS_ENCARGO = ["compania","numReferencia","numPoliza","ramo","garantia","productoContratado",
  "causa","numExpInterno","fechaEncargo","fechaSiniestro","asegurado","nifAsegurado","lugarIntervencion",
  "codigoPostal","municipio","provincia","capitalContinente","capitalContenido","franquicia","fechaEfecto",
  "tipoEncargo","modalidadVisita"];
// Los 4 marcados con asterisco en el formulario (obligatorios "de verdad" para el informe).
const CAMPOS_OBLIGATORIOS = ["compania","numReferencia","asegurado","lugarIntervencion"];

// ─── SECCIÓN DATOS DEL ENCARGO (editable dentro del informe) ────────────────
const NOMBRE_ORIGEN = {compania:"compañía",numReferencia:"referencia",numPoliza:"nº de póliza",ramo:"ramo",causa:"causa",fechaEncargo:"fecha de encargo",
  fechaSiniestro:"fecha del siniestro",numExpInterno:"expediente interno",asegurado:"asegurado",nifAsegurado:"NIF",lugarIntervencion:"lugar",
  capitalContinente:"continente",capitalContenido:"contenido",franquicia:"franquicia",fechaEfecto:"fecha de efecto"};
const SecEncargo = ({enc, onUpdate, onNext, onSave, scrollRef}) => {
  const [saved, setSaved] = useState(false);
  const s = f => v => onUpdate({...enc, [f]:v});
  const handleSave = () => { onSave?.(); setSaved(true); setTimeout(()=>setSaved(false),2500); };

  const extraidos = CAMPOS_ENCARGO.filter(f=>enc[f]!=null&&enc[f]!=="").length;
  const faltanObl = CAMPOS_OBLIGATORIOS.filter(f=>!enc[f]).length;
  const porComprobar = CAMPOS_ORIGEN_ENCARGO.filter(f=>origenDato(enc,f)?.estado==="comprobar");
  const eb = encargoBlockStates(enc);

  return (
    <div className="fade">
      <SecTitle paso={1} label="Datos del Encargo" sub="Revisa y edita los datos extraídos"/>

      <ContextBar items={[
        {k:"Origen",v:enc.polizaAdjunta?"Encargo + póliza":"Solo encargo",mono:false},
        {k:"Extraídos",v:`${extraidos} / ${CAMPOS_ENCARGO.length} campos`},
        faltanObl>0&&{k:"Obligatorios (*) pendientes",v:String(faltanObl),warn:true},
        porComprobar.length>0&&{k:"Comprueba en el PDF",v:porComprobar.map(f=>NOMBRE_ORIGEN[f]).join(", "),warn:true,mono:false},
      ]}/>

      <ZoneLabel zone="trabajo">Datos del perito</ZoneLabel>

      <Block title={<><Building2 size={12} style={{verticalAlign:"-2px",marginRight:5}}/>Compañía y Siniestro</>}
        done={eb[0]} summary={`${normCompania(enc.compania)||"Compañía sin definir"} · ${enc.numReferencia||"sin referencia"}`}>
        <div style={{marginBottom:14}}>
          <Lbl c="Compañía" req/>
          <select value={COMPANIAS.find(c=>enc.compania&&normCompania(enc.compania).toUpperCase().includes(c.toUpperCase()))||normCompania(enc.compania)||""}
            onChange={e=>s("compania")(e.target.value)}
            style={{...inpStyle(false),cursor:"pointer"}}>
            <option value="">Seleccionar…</option>
            {COMPANIAS.map(c=><option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="grid2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
          <Inp label="Nº Referencia / Siniestro" value={enc.numReferencia} onChange={s("numReferencia")} origen={<Origen enc={enc} campo="numReferencia"/>} required mono/>
          <Inp label="Nº Póliza" value={enc.numPoliza} onChange={s("numPoliza")} origen={<Origen enc={enc} campo="numPoliza"/>}/>
        </div>
        <div className="grid2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
          <Inp label="Ramo" value={enc.ramo} onChange={s("ramo")} origen={<Origen enc={enc} campo="ramo"/>}/>
          <Inp label="Garantía afectada" value={enc.garantia} onChange={s("garantia")}/>
        </div>
        <Inp label="Producto contratado" value={enc.productoContratado} onChange={s("productoContratado")} placeholder="Ej: Multirriesgo Empresa"/>
        <div className="grid2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
          <Inp label="Causa" value={enc.causa} onChange={s("causa")} origen={<Origen enc={enc} campo="causa"/>}/>
          <Inp label="Nº de Encargo" value={enc.numExpInterno} onChange={s("numExpInterno")} origen={<Origen enc={enc} campo="numExpInterno"/>}/>
        </div>
        <div className="grid2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
          <Inp label="Fecha Encargo" value={enc.fechaEncargo} onChange={s("fechaEncargo")} origen={<Origen enc={enc} campo="fechaEncargo"/>} placeholder="dd/mm/aaaa"/>
          <Inp label="Fecha Siniestro" value={enc.fechaSiniestro} onChange={s("fechaSiniestro")} origen={<Origen enc={enc} campo="fechaSiniestro"/>} placeholder="dd/mm/aaaa"/>
        </div>
      </Block>

      <Block title={<><MapPin size={12} style={{verticalAlign:"-2px",marginRight:5}}/>Asegurado y Localización</>}
        done={eb[1]} summary={`${enc.asegurado||"Asegurado sin definir"} · ${enc.lugarIntervencion||"ubicación sin definir"}`}>
        <div className="grid2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
          <Inp label="Asegurado / Tomador" value={enc.asegurado} onChange={s("asegurado")} origen={<Origen enc={enc} campo="asegurado"/>} required/>
          <Inp label="NIF / CIF" value={enc.nifAsegurado} onChange={s("nifAsegurado")} origen={<Origen enc={enc} campo="nifAsegurado"/>}/>
        </div>
        <Inp label="Lugar de intervención" value={enc.lugarIntervencion} onChange={s("lugarIntervencion")} origen={<Origen enc={enc} campo="lugarIntervencion"/>} required/>
        <div className="grid3" style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:12}}>
          <Inp label="Código postal" value={enc.codigoPostal} onChange={s("codigoPostal")} placeholder="Ej: 17230"/>
          <Inp label="Municipio" value={enc.municipio} onChange={s("municipio")}/>
          <Inp label="Provincia" value={enc.provincia} onChange={s("provincia")}/>
        </div>
      </Block>

      <Block title={<><DollarSign size={12} style={{verticalAlign:"-2px",marginRight:5}}/>Capitales Asegurados</>}
        badge={enc.polizaAdjunta?"De la póliza":undefined}
        done={eb[2]} summary={`Continente ${fmtE(parseCap(enc.capitalContinente))} · Contenido ${fmtE(parseCap(enc.capitalContenido))}`}>
        <div className="grid2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
          <div>
            <EuroInput label="Capital Continente" value={enc.capitalContinente} onChange={s("capitalContinente")} origen={<Origen enc={enc} campo="capitalContinente"/>}
              hint={enc.tipoContinentePoliza?"Tipo: "+enc.tipoContinentePoliza:enc.polizaAdjunta?"Extraído de la póliza":""}/>
            {enc.todosCapitalesContinente&&<div style={{background:C.blueBg,border:"1px solid #BFDBFE",borderRadius:5,padding:"5px 9px",fontSize:12,color:C.blue,marginTop:-10,marginBottom:8}}>
              Capitales en póliza: {enc.todosCapitalesContinente}
            </div>}
          </div>
          <EuroInput label="Capital Contenido" value={enc.capitalContenido} onChange={s("capitalContenido")} origen={<Origen enc={enc} campo="capitalContenido"/>}
            hint={enc.polizaAdjunta?"Extraído de la póliza":""}/>
        </div>
        <div className="grid2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
          <EuroInput label="Franquicia" value={enc.franquicia} onChange={s("franquicia")} origen={<Origen enc={enc} campo="franquicia"/>} hint="0,00 € si no hay"/>
          <Inp label="Fecha efecto póliza" value={enc.fechaEfecto} onChange={s("fechaEfecto")} origen={<Origen enc={enc} campo="fechaEfecto"/>} placeholder="dd/mm/aaaa"/>
        </div>
        <div className="grid2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
          <div>
            <Lbl c="Tipo de encargo"/>
            <select value={enc.tipoEncargo||"PERITACION"} onChange={e=>s("tipoEncargo")(e.target.value)}
              style={{...inpStyle(false),cursor:"pointer"}}>
              <option value="PERITACION">Peritación</option>
              <option value="INSTANT_PAYMENT">Instant Payment</option>
            </select>
          </div>
          <div>
            <Lbl c="Modalidad de intervención"/>
            <select value={normalizarModalidad(enc.modalidadVisita)} onChange={e=>s("modalidadVisita")(e.target.value)}
              style={{...inpStyle(false),cursor:"pointer"}}>
              <option value="">Sin indicar</option>
              <option value="PRESENCIAL">Presencial (visita al riesgo)</option>
              <option value="VIDEO">Vídeo-peritación (remota)</option>
              <option value="DOCUMENTAL">Documental (sin visita)</option>
            </select>
            {!normalizarModalidad(enc.modalidadVisita)&&<div style={{fontSize:13,color:C.orange,marginTop:4}}>
              Sin indicar: el informe no dirá si hubo visita al riesgo. Elige la modalidad real.</div>}
          </div>
        </div>
        <div className="grid2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginTop:14}}><FechaVisita enc={enc} onChange={s("fechaVisita")}/></div>
      </Block>

      <NavBottom onSave={handleSave} onNext={onNext} saved={saved} nextLabel="Siguiente: Verificación del Riesgo"/>
    </div>
  );
};

// ─── INFORME COMPLETO (generar, revisar y añadir documentos) ──────────────────
// Lee con la IA una factura o presupuesto guardado: { partidas } | { error }.
const leerFacturaIA = async (fac, token, onTokens) => {
  const [disponible] = fuentesDeFacturas([fac]).disponibles;
  if(!disponible) return {error:`${fac.name}: el archivo se perdió. Vuelve a adjuntarlo.`};
  let blob = fac.file;
  if(disponible.fuente==="url"){
    const res = await fetch(await urlFirmadaDe(fac, token)).catch(()=>null);
    if(!res?.ok) return {error:`${fac.name}: no se ha podido abrir.`};
    blob = await res.blob();
  }
  if(blob.size>PDF_IA_MAX_SIZE) return {error:`${fac.name}: supera los 14 MB y la IA no puede leerlo.`};
  const j = parseJSON(await pedirIA(peticionFactura(await aBase64(blob)), onTokens).catch(()=>""));
  return iaError(j) ? {error:`${fac.name}: la IA no ha podido leerlo.`} : {partidas:partidasDeFactura(j)};
};
const OPCIONES_INFORME = {
  companias: COMPANIAS.map(c=>[c,c]), tiposRiesgo: TIPOS_USO, calidades: ["Básica","Media","Alta"].map(c=>[c,c]),
  // [clave, nombre, tipo de uso, categoría]: los tres niveles de la Sección 1 en una sola lista.
  construccion: Object.entries(ARQ_N2).flatMap(([n1,usos])=>usos.flatMap(n2=>(ARQ_N3[n2]||[]).map(o=>[o.k,o.l,n2,n1]))),
};
const SECCION_DE = {encargo:0,s1:1,s2:2,s3:3,anexos:3,s4:4};

const PantallaRevisar = ({cData, leer, escribir, onUpdate, onTokens, onAutoAnexo, revision, etiquetas, onAnadirArchivos, onIr, token}) => {
  const enc = cData.encargo||{};
  const [generando,setGenerando] = useState(null); // [{id, texto, estado}] mientras se genera
  const [trabajo,setTrabajo]     = useState("");
  const [mensaje,setMensaje]     = useState(enc.generado?.aviso&&!enc.generado.inicio?{mal:true,texto:enc.generado.aviso}:null);
  const [historial,setHistorial] = useState([]);
  const enMarcha = useRef(false);
  const urlDe = useUrlsFirmadas(cData.anexos?.fotos||[], token);
  const esAtmosferico = esSiniestroAtmosferico(enc);

  // Toda edición pasa por aquí: se aplica sobre lo más reciente y se puede deshacer.
  const aplicar = (cambios,{sesion,que}={}) => {
    const {nuevo,inversos} = aplicarCambios(leer(),cambios);
    onUpdate(nuevo);
    setHistorial(h=>anotarHistorial(h,{inversos,sesion,que}));
  };
  const deshacer = () => {
    const ultima = historial[historial.length-1]; if(!ultima) return;
    onUpdate(aplicarCambios(leer(),ultima.inversos).nuevo);
    setHistorial(h=>h.slice(0,-1));
  };

  // Textos automáticos y regla proporcional, al día con cada cambio.
  useEffect(()=>{
    const r = rellenosVivos(cData);
    for(const k of ["s3","s4"]) if(Object.keys(r[k]).length) escribir(k,x=>({...x,...r[k]}));
  },[cData.encargo,cData.s1,cData.s3,cData.anexos,cData.s4?.textoIndemnEdited]);

  const generar = async () => {
    if(enMarcha.current) return;
    enMarcha.current = true; setHistorial([]);
    setGenerando(pasosNecesarios(leer(),esAtmosferico));
    const mapa = (tab,imagen,nombre) => imagen&&onAutoAnexo(tab,imagen,nombre,"Documento").catch(e=>console.error("No se pudo guardar el mapa:",e));
    try {
      await generarInforme({
        leer, escribir, esAtmosferico, modelo:MODELO_IA,
        pedir: p=>pedirIA(p,onTokens),
        leerJSON: t=>{ const datos=parseJSON(t), error=iaError(datos); return error?{error}:{datos}; },
        catastro: async (e,s1)=>{
          const r = await consultarInmueble({direccion:e.lugarIntervencion||"",municipio:e.municipio||"",provincia:e.provincia||"",cp:e.codigoPostal||"",refCatastral:s1.refCatastral||""},redCatastro).catch(()=>null);
          if(!r) return {error:"No hay conexión con el Catastro."};
          mapa("catastro",r.imagen,`catastro-${r.refCatastral||e.numReferencia||"captura"}.png`);
          return {datos:datosDeCatastro(r), mensaje:avisoDeCatastro(r)};
        },
        tiempo: async e=>{
          const d = await fetchMeteo(e).catch(()=>null);
          if(!d?.ok) return {error:d?.error||"No hay conexión con el servicio meteorológico."};
          mapa("meteosim",d.imagen,`${(d.red||"xema").toLowerCase()}-${d.codiEstacio||"estacio"}-${(e.fechaSiniestro||"").replace(/\//g,"-")}.png`);
          return {datos:d};
        },
        leerFactura: f=>leerFacturaIA(f,token,onTokens),
        // Como mucho dos minutos: si una subida se atasca, el resto sigue.
        esperarSubidas: ()=>new Promise(ok=>{
          const listo = () => !colaFotos.lista(cData.id).some(f=>["facturas","presupuestos"].includes(f.destino)&&f.estado==="subiendo");
          if(listo()) return ok();
          const fin = () => { parar(); clearTimeout(t); ok(); };
          const parar = colaFotos.escuchar(()=>listo()&&fin()), t = setTimeout(fin,120000);
        }),
        avisar: (id,r)=>setGenerando(g=>g&&g.map(p=>p.id===id?{...p,...r}:p)),
      });
    } finally { enMarcha.current = false; setGenerando(null); }
  };
  // Recién creado desde el panel: se genera solo. Si se quedó a medias, lo pide el perito.
  useEffect(()=>{ if(enc.generado&&!enc.generado.inicio) generar(); },[]);

  // ── Documentos y notas que llegan después ──────────────────────────────────
  const trabajar = async (texto,hacer) => {
    if(enMarcha.current) return;
    enMarcha.current = true; setTrabajo(texto); setMensaje(null);
    try { setMensaje(await hacer()); }
    catch(e){ console.error(e); setMensaje({mal:true,texto:"No se ha podido completar. Lo que ya tenías sigue igual."}); }
    finally { enMarcha.current = false; setTrabajo(""); }
  };
  // Vuelve a redactar textos y, si nadie ha tocado la tabla del baremo, la rehace.
  const redactar = async cuales => {
    const rehacerTabla = cuales.danos&&tablaPorRehacer(leer()), errores = [], vacios = [];
    await Promise.all([["causas","s2",peticionCausas],["danos","s3",peticionDanos]].filter(([k])=>cuales[k]).map(async ([k,sec,peticion])=>{
      const antes = leer()[sec]?.textoAI;
      const r = leerRedaccion(await pedirIA(peticion(leer().encargo),onTokens).catch(()=>null));
      if(r.error) return errores.push(r.error);
      if(!r.texto) return vacios.push(k==="causas"?"las causas":"los daños");
      // Escrito por el perito durante la espera: se queda lo suyo.
      if(leer()[sec]?.textoAI!==antes) return;
      const g = leer().encargo?.generado||{};
      aplicar({[`${sec}.textoAI`]:r.texto,"encargo.generado":{...g,textos:{...g.textos,[`${sec}.textoAI`]:r.texto}}},{que:"volver a redactar"});
    }));
    const danos = leer().s3?.textoAI;
    if(rehacerTabla&&danos&&!errores.length&&!vacios.includes("los daños")){
      const huellaAntes = huellaTabla(leer().s3?.partidas), previa = leer().s3;
      const j = parseJSON(await pedirIA(peticionBaremo(danos,leer().encargo),onTokens).catch(()=>"")), partidas = iaError(j)?[]:partidasDeBaremo(j).partidas;
      if(partidas.length&&escribirTabla({escribir,partidas,tipo:"baremo",huellaAntes,modelo:MODELO_IA}))
        setHistorial(h=>anotarHistorial(h,{inversos:{"s3.partidas":previa?.partidas},que:"nuevas partidas"}));
    }
    return {errores,vacios};
  };
  const resumen = ({errores,vacios},bien) => errores.length?{mal:true,texto:errores[0]}:vacios.length?{mal:true,texto:`Las notas no dicen nada de ${vacios.join(" ni de ")}. Escríbelo tú.`}:{texto:bien};
  const rehacer = cual => trabajar("Redactando…",async()=>resumen(await redactar({[cual]:true}),"Texto redactado de nuevo. Si te gustaba más el anterior, pulsa «Deshacer»."));
  const anadirNotas = nota => trabajar("Guardando la nota y actualizando el informe…",async()=>{
    const e = leer().encargo||{}, cuales = textosPorRehacer(leer());
    aplicar({"encargo.notasVisita":[e.notasVisita,nota].filter(Boolean).join("\n\n")},{que:"añadir nota"});
    const r = cuales.causas||cuales.danos ? await redactar(cuales) : {errores:[],vacios:[]};
    const quedan = [!cuales.causas&&"las causas",!cuales.danos&&"los daños"].filter(Boolean).join(" y ");
    return r.errores.length ? resumen(r) : {texto:`Nota guardada.${cuales.causas||cuales.danos?" Informe actualizado.":""}${quedan?` No he tocado ${quedan}: ya lo habías corregido o dado por bueno.`:""}`};
  });

  const leerEncargoOPoliza = async (cuadro,archivo) => {
    const antes = leer().encargo||{}, t = antes.trazaIA||{}, esPoliza = cuadro==="poliza";
    const sinOrigen = r => { const {origenes:_o,...d} = r||{}; return d; };
    const j = parseConOrigenes(esPoliza ? await leerPolizaPDF(archivo,antes.garantia,onTokens) : await leerEncargoPDF(archivo,onTokens));
    const error = iaError(j); if(error||!Object.keys(j).length) return {mal:true,texto:`No se ha podido leer ${archivo.name}. ${error||""} No ha cambiado nada.`};
    // Sin lectura anterior se parte de lo que hay escrito en el informe.
    const encargoIA = esPoliza?(t.encargoIA||null):j, polizaIA = esPoliza?j:(t.polizaIA||null);
    const base = encargoIA?sinDatosDePerito(sinOrigen(encargoIA)):{...antes,trazaIA:undefined,generado:undefined};
    if(!esPoliza&&!base.numReferencia&&!base.asegurado&&!base.compania) return {mal:true,texto:`${archivo.name} no parece un encargo. No ha cambiado nada.`};
    const garantiaFijada = t.propuesta&&antes.garantia&&antes.garantia!==t.propuesta.garantia?antes.garantia:"";
    const anterior = combinarEncargo({enc:t.encargoIA?sinDatosDePerito(sinOrigen(t.encargoIA)):{},pol:sinOrigen(t.polizaIA),hayPoliza:!!t.documentos?.poliza});
    const nueva = combinarEncargo({enc:base,pol:sinOrigen(polizaIA),hayPoliza:esPoliza||!!t.documentos?.poliza,garantiaFijada});
    for(const k of ["trazaIA","generado","extras","confirmados","discrepancias","notasVisita","fechaVisita"]) delete nueva[k];
    const huella = await huellaDocumento(archivo,sha256Hex);
    if(huella?.sha256) pdfsAbiertos.set(huella.sha256,archivo);
    const trazaIA = registroExtraccionEncargo({fecha:new Date().toISOString(),modelo:MODELO_IA,documentos:{...t.documentos,[cuadro]:huella},encargoIA,polizaIA,propuesta:nueva,campos:CAMPOS_ENCARGO});
    const c = leer(), f = fusionarEncargo(c,{anterior,nueva,trazaIA}), d = derivadosDelEncargo(c,c.encargo,f.encargo);
    const cambios = {};
    for(const k of new Set([...Object.keys(f.encargo),...Object.keys(c.encargo||{})])) if(f.encargo[k]!==c.encargo?.[k]) cambios[`encargo.${k}`] = f.encargo[k];
    for(const sec of ["s1","s3","s4"]) for(const [k,v] of Object.entries(d[sec])) cambios[`${sec}.${k}`] = v;
    // La cobertura vacía se rellena con la póliza recién leída.
    const cobertura = !c.s4?.descripcionCobertura&&rellenoCobertura({},{enc:f.encargo,s3:c.s3,anexos:c.anexos,indemn:0}).descripcionCobertura;
    if(cobertura) cambios["s4.descripcionCobertura"] = cobertura;
    for(const [k,v] of Object.entries(rellenoRiesgo(c.s1||{},f.encargo))) cambios[`s1.${k}`] = v;
    const cuales = !esPoliza&&f.cambiados.some(k=>["causa","descripcionSiniestro","fechaSiniestro"].includes(k))?textosPorRehacer(c):null;
    aplicar(cambios,{que:esPoliza?"leer la póliza":"leer el encargo"});
    const r = cuales&&(cuales.causas||cuales.danos)?await redactar(cuales):null;
    const n = f.cambiados.length, q = f.conservados.length;
    return {mal:q>0||!!r?.errores.length,texto:`${archivo.name} leído. ${n===0?"No había datos nuevos.":n===1?"1 dato actualizado.":`${n} datos actualizados.`}${q?` ${q===1?"1 dato que tenías puesto no coincide":`${q} datos que tenías puestos no coinciden`} con el documento: no lo he cambiado, elige tú en las líneas en ámbar.`:""}${r?.errores.length?" No se han podido actualizar los textos: "+r.errores[0]:""}`};
  };

  // Una factura o presupuesto que ya está guardado en Anexos.
  const valorarCon = async (items,modo) => {
    const pdfs = items.filter(i=>i.type?.includes("pdf")||/\.pdf$/i.test(i.name)), nombres = items.map(i=>i.name).join(", ");
    if(!pdfs.length) return {texto:`${nombres}: guardado en los anexos. Es una imagen, así que las partidas tienes que escribirlas tú.`};
    const que = destinoPartidas(leer(),modo);
    if(que==="guardar") return {texto:`${nombres}: guardado en los anexos. El informe ya se valora con la factura.`};
    const huellaAntes = huellaTabla(leer().s3?.partidas);
    const {partidas,leidos,error} = await leerDocumentos(pdfs,f=>leerFacturaIA(f,token,onTokens));
    if(!partidas.length) return {mal:true,texto:`${nombres}: guardado, pero no he podido sacar las partidas. ${error||"Escríbelas tú."}`};
    // Si el perito ha tocado la tabla mientras se leía, se le pregunta (P-28).
    const ahora = que==="poner"&&huellaTabla(leer().s3?.partidas)!==huellaAntes?"proponer":que, ids = leidos.map(d=>d.id), previa = leer().s3||{};
    const cuantas = partidas.length===1?"1 partida":`${partidas.length} partidas`;
    if(ahora==="proponer"){
      escribirTabla({escribir,partidas,tipo:"facturas",documentos:leidos,huellaAntes:"(solo propuesta)",modelo:MODELO_IA});
      escribir("s3",s3=>({...s3,propuestaTabla:{modo,docId:ids[0],docIds:ids,nombre:leidos.map(d=>d.name).join(", "),partidas}}));
      return {mal:true,texto:`${nombres}: ${cuantas}. No he tocado tu tabla; elige qué hacer en «Daños y valoración».`};
    }
    moverAValoracion(leer(),escribir,modo,ids);
    escribirTabla({escribir,partidas:ahora==="sumar"?[...(leer().s3?.partidas||[]),...partidas]:partidas,tipo:"facturas",documentos:leidos,huellaAntes:huellaTabla(leer().s3?.partidas),modelo:MODELO_IA,otros:{modoValoracion:modo}});
    setHistorial(h=>anotarHistorial(h,{inversos:{"s3.partidas":previa.partidas,"s3.modoValoracion":previa.modoValoracion},que:"partidas del documento"}));
    return {mal:!!error,texto:`${nombres}: ${cuantas} ${ahora==="sumar"?"añadidas a la valoración":"en la valoración"}. ${error||"Compáralas con el documento."}`};
  };

  const anadirDocumentos = (cuadro,archivos) => {
    const {panel,aviso} = anadirArchivos(PANEL_VACIO,cuadro,archivos), lista = panel[cuadro];
    if(!lista.length){ setMensaje({mal:true,texto:aviso}); return; }
    const conAviso = r => aviso?{mal:true,texto:[r?.texto,aviso].filter(Boolean).join(" ")}:r;
    if(cuadro==="encargo"||cuadro==="poliza"){
      trabajar(cuadro==="poliza"?"PeritIA está leyendo la póliza…":"PeritIA está leyendo el encargo…",async()=>conAviso(await leerEncargoOPoliza(cuadro,lista[0].archivo)));
      return;
    }
    if(cuadro!=="facturas"){ setMensaje(aviso?{mal:true,texto:aviso}:null); onAnadirArchivos(lista.map(d=>({archivo:d.archivo,destino:cuadro}))); return; }
    trabajar("PeritIA está leyendo el documento…",async()=>{
      const items = await onAnadirArchivos(lista.map(d=>({archivo:d.archivo,destino:d.clase}))), textos = [];
      let mal = false;
      for(const [clase,modo] of [["facturas","factura"],["presupuestos","presupuesto"]]){
        const suyos = items.filter((it,i)=>it&&lista[i].clase===clase);
        if(suyos.length){ const r = await valorarCon(suyos,modo); textos.push(r.texto); mal = mal||!!r.mal; }
      }
      if(items.some(i=>!i)){ textos.push("Algún documento no se ha podido guardar: mira el aviso de arriba."); mal = true; }
      return conAviso({mal,texto:textos.join(" ")});
    });
  };
  const usarPropuesta = que => {
    const p = leer().s3?.propuestaTabla; if(!p) return;
    const previa = leer().s3;
    if(que!=="descartar") moverAValoracion(leer(),escribir,p.modo,p.docIds);
    escribir("s3",s3=>resolverPropuesta(s3,que));
    setHistorial(h=>anotarHistorial(h,{inversos:{"s3.partidas":previa.partidas,"s3.modoValoracion":previa.modoValoracion,"s3.propuestaTabla":p},que:"usar las partidas nuevas"}));
  };
  const quitarDocumento = d => {
    const enTabla = d.donde==="s3"?quitarFactura(leer(),d.id,partidaSinTocar):null;
    const partidas = enTabla?.quitadas?` También ${enTabla.quitadas===1?"se quitará la partida que salió":`se quitarán las ${enTabla.quitadas} partidas que salieron`} de él.`:"";
    if(!confirm(`¿Quitar ${d.nombre}? No se puede recuperar.${partidas}`)) return;
    const item = (d.donde==="s3"?leer().s3?.facturas:leer().anexos?.[d.donde])?.find(x=>x.id===d.id);
    if(enTabla){ escribir("s3",()=>enTabla.s3); setHistorial([]); }
    else escribir("anexos",a=>({...a,[d.donde]:(a[d.donde]||[]).filter(x=>x.id!==d.id)}));
    if(leer().s3?.propuestaTabla?.docIds?.includes(d.id)) escribir("s3",s3=>resolverPropuesta(s3,"descartar"));
    borrarArchivoAnexo(item,token);
    if(enTabla?.conservadas) setMensaje({texto:`Documento quitado. ${enTabla.conservadas===1?"He dejado 1 partida suya":`He dejado ${enTabla.conservadas} partidas suyas`} porque la habías cambiado.`});
  };

  const lineas = lineasInforme(cData,{esAtmosferico,opciones:OPCIONES_INFORME}), partidas = lineasPartidas(cData);
  const estado = estadoInforme(lineas,partidas,avisosDeRevision(cData,revision,etiquetas));
  const faltaPorGenerar = pasosNecesarios(cData,esAtmosferico).filter(p=>p.id!=="textos");
  const hechos = enc.generado?.pasos||{};
  // Lo que falló y sigue sin estar; lo que la IA no pudo escribir por falta de
  // datos ya sale en rojo en su línea.
  const resultados = faltaPorGenerar.map(p=>({...p,...hechos[p.id]})).filter(p=>p.estado==="error"||(p.id==="catastro"&&p.estado==="vacio"));
  const porGenerar = generacionIncompleta(cData)||resultados.length>0||faltaPorGenerar.some(p=>!hechos[p.id]);

  return <RevisarInforme cData={cData} lineas={lineas} partidas={partidas} estado={estado} aplicar={aplicar} onDeshacer={deshacer} deshacerQue={historial[historial.length-1]?.que}
    onIr={onIr} generando={generando} resultados={resultados} porGenerar={porGenerar} onGenerar={generar} onRehacer={rehacer}
    trabajo={trabajo} mensaje={mensaje} onCerrarMensaje={()=>setMensaje(null)} onAnadirArchivos={anadirDocumentos} onQuitarDocumento={quitarDocumento}
    onAnadirNotas={anadirNotas} onPropuesta={usarPropuesta} urlDe={urlDe} C={C} AutoTextarea={AutoTextarea} Notas={VoiceBox} Origen={Origen}/>;
};
// Los errores y avisos de la revisión final que no tienen ya su propia línea.
const avisosDeRevision = (cData,revision,etiquetas) => revision
  .filter(r=>!r.informativo&&!["fecha_visita","partida_sin_importe"].includes(r.codigo))
  .map(r=>({id:`aviso.${r.codigo}`,etiqueta:etiquetas[r.codigo]||r.codigo,detalle:r.mensaje,falta:r.nivel==="error",aviso:r.nivel!=="error",sec:SECCION_DE[r.secId],irA:r.codigo==="perito"?"exportar":r.secId}))
  .filter(a=>a.falta||!estaConfirmado(cData,a.id,a.detalle));

const ReportEditor = ({cData,onUpdate:onUpdateCaso,onBack,user,token,perfil,imagenes,gabinete,comentar,perfilListo,onFlushSave,saveState,onExported,paso,onPaso,alCerrarRef,parcheRef,onReintentarSubidas,onAnadirArchivos}) => {
  // El paso lo lleva App, que es quien sabe volver con «Atrás».
  const exportOpen = paso==="exportar";
  const sec = exportOpen?"informe":paso;
  const setSec = onPaso;
  const [saving,setSaving]   = useState(false);
  const [ayudaAbierta,setAyudaAbierta] = useState(()=>{ try{ return window.localStorage.getItem("peritia_ayuda")!=="cerrada"; }catch{ return true; } });
  const cambiarAyuda = abierta => { setAyudaAbierta(abierta); try{ window.localStorage.setItem("peritia_ayuda",abierta?"abierta":"cerrada"); }catch{ /* no se recuerda */ } };
  // Piloto: tiempo activo del perito en este informe (editor abierto, pestaña a la
  // vista y ratón/teclado en uso). Se anota en el expediente en cada cambio y al
  // salir o exportar, así que no añade guardados propios.
  const cronoRef = useRef(null);
  if(!cronoRef.current) cronoRef.current = crearCronometro({visible:()=>typeof document==="undefined"||document.visibilityState==="visible"});
  useEffect(()=>{
    const c = cronoRef.current, act = ()=>c.actividad();
    const ev = ["mousemove","keydown","click","scroll","touchstart"];
    ev.forEach(e=>window.addEventListener(e,act,{passive:true}));
    const t = setInterval(()=>c.tic(),5000);
    return ()=>{ ev.forEach(e=>window.removeEventListener(e,act)); clearInterval(t); };
  },[]);
  // El expediente más reciente, también entre un cambio y el siguiente repintado:
  // todo lo que se guarda parte de aquí, para que nada pise un cambio anterior.
  const cDataRef = useRef(cData); cDataRef.current = cData;
  const onUpdate = u => {
    const s=cronoRef.current.retirar();
    const nuevo = s>0?conMedicion(u,m=>sumarActivo(m,s)):u;
    cDataRef.current = nuevo; onUpdateCaso(nuevo);
  };
  // Se salga con Inicio o con «Atrás», App lo llama antes de cerrar.
  alCerrarRef.current = () => { const s=cronoRef.current.retirar(); if(s>0) onUpdateCaso(conMedicion(cDataRef.current,m=>sumarActivo(m,s))); };
  const tokens = cData.tokenStats||{i:0,o:0};
  const costEur = ((tokens.i||0)/1e6*3+(tokens.o||0)/1e6*15)*1.08;
  // Llega cuando la IA responde, que puede ser con el perito ya en otra cosa.
  const addTokens = (i,o) => updLatest("tokenStats", t=>({i:(t.i||0)+i,o:(t.o||0)+o}), cData.id);
  const upd = (key,val) => onUpdate({...cDataRef.current,[key]:val});
  // Para cambios que llegan tarde (al terminar una subida a Storage): se
  // aplican sobre el expediente MÁS RECIENTE, no sobre el del momento en que
  // empezó la subida. Con `upd` se pisarían los cambios hechos mientras tanto
  // (por ejemplo, las partidas extraídas por la IA durante la subida).
  //
  // Solo mientras el editor sigue abierto y solo sobre el MISMO expediente en
  // el que empezó la operación (`idOrigen`, el de la pantalla en el momento de
  // empezar). Si el perito ya ha salido o ha pasado a otro expediente, se
  // descarta: la factura queda sin `url` y, al volver, muestra el aviso
  // "Sin guardar". La regla vive en lib/dominio/escrituraTardia.js.
  const editorAbiertoRef = useRef(true);
  useEffect(()=>{ editorAbiertoRef.current = true; return ()=>{ editorAbiertoRef.current = false; }; },[]);
  const updLatest = (key, fn, idOrigen) => {
    const nuevo = aplicarEscrituraTardia({actual:cDataRef.current, idOrigen, editorAbierto:editorAbiertoRef.current, clave:key, fn});
    if(nuevo) onUpdate(nuevo);
    return !!nuevo;
  };
  // Los archivos del panel los sube App, y entran por aquí si el editor está abierto.
  parcheRef.current = updLatest;
  const [,refrescarCola] = useState(0);
  useEffect(()=>colaFotos.escuchar(()=>refrescarCola(n=>n+1)),[]);
  // Sube una captura automática (Catastro/XEMA) y la añade a Anexos sin pasar por el editor de esa sección.
  const addAutoAnexo = async (tab,dataUrl,name,cat) => {
    const item = await uploadAutoAnexo(dataUrl,{name,tab,cat,token,userId:user?.id,informeId:cData._sbId||cData.id});
    // Sobre lo más reciente: la consulta acaba de rellenar sus datos en la sección.
    // Si el perito ya ha salido, no se añade y el archivo subido se borra.
    if(!updLatest("anexos", a=>({...a,[tab]:[...(a[tab]||[]),item]}), cData.id)) borrarArchivoAnexo(item, token);
    return item;
  };

  const revisando = paso==="revisar";
  const porRevisarInforme = cData.encargo?.generado||revisando;

  const secIds = SECCIONES.map(s=>s.id);
  const curIdx = secIds.indexOf(sec);
  const goNext = () => { if(curIdx<secIds.length-1) setSec(secIds[curIdx+1]); };
  const goPrev = () => { if(curIdx>0) setSec(secIds[curIdx-1]); };

  // Al cambiar de sección (botones Anterior/Siguiente o menú lateral) se vuelve
  // al principio: si no, la nueva sección se abre a la altura de scroll anterior.
  const contentRef = useRef(null);
  useEffect(()=>{ contentRef.current?.scrollTo({top:0,behavior:"auto"}); },[sec,exportOpen]);

  const handleSave = async () => {
    setSaving(true);
    try {
      if(onFlushSave) await onFlushSave();
    } finally {
      setSaving(false);
    }
  };

  const commonProps = {onNext:goNext,onPrev:goPrev,onSave:handleSave,onTokens:addTokens,scrollRef:contentRef};

  const renderSec = () => {
    switch(sec){
      case "revisar": return <PantallaRevisar cData={cData} leer={()=>cDataRef.current} escribir={(k,fn)=>updLatest(k,fn,cData.id)} onUpdate={onUpdate} onTokens={addTokens} onAutoAnexo={addAutoAnexo}
        revision={revision} etiquetas={REV_LABELS} onAnadirArchivos={archivos=>onAnadirArchivos(cData.id,archivos)} onIr={setSec} token={token}/>;
      case "informe": return <SecInforme enc={cData.encargo||{}} perfil={perfil} s1={cData.s1||{}} s2={cData.s2||{}} s3={cData.s3||{}} s4={cData.s4||{}} anexos={cData.anexos||{}} onGoTo={setSec} token={token}/>;
      case "encargo": return <SecEncargo enc={cData.encargo||{}} onUpdate={enc=>upd("encargo",enc)} onNext={()=>setSec("s1")} onSave={handleSave} scrollRef={contentRef}/>;
      case "s1": return <Sec1 data={cData.s1||{}} onChange={v=>upd("s1",v)} onPatch={fn=>updLatest("s1",fn,cData.id)} enc={cData.encargo||{}} onAutoAnexo={addAutoAnexo} {...commonProps}/>;
      case "s2": return <Sec2 data={cData.s2||{}} onChange={v=>upd("s2",v)} onPatch={fn=>updLatest("s2",fn,cData.id)} enc={cData.encargo||{}} onAutoAnexo={addAutoAnexo} {...commonProps}/>;
      case "s3": return <Sec3 enAnexos={paraValorar(cData,cData.s3?.modoValoracion)} onTraerAnexos={()=>onUpdate(pasarAValoracion(cDataRef.current,cDataRef.current.s3?.modoValoracion))} data={cData.s3||{}} onChange={v=>upd("s3",v)} onPatch={fn=>updLatest("s3",fn,cData.id)} enc={cData.encargo||{}} s1={cData.s1||{}} token={token} userId={user?.id} informeId={cData._sbId||cData.id} {...commonProps}/>;
      case "s4": return <Sec4 data={cData.s4||{}} onChange={v=>upd("s4",v)} enc={cData.encargo||{}} s1={cData.s1||{}} s3={cData.s3||{}} anexos={cData.anexos||{}} {...commonProps}/>;
      case "anexos": return <SecAnexos data={cData.anexos||{}} onChange={v=>upd("anexos",v)} onPatch={fn=>updLatest("anexos",fn,cData.id)} casoId={cData.id} s3={cData.s3||{}} onPrev={goPrev} onNext={goNext} onSave={handleSave} token={token} userId={user?.id} informeId={cData._sbId||cData.id} scrollRef={contentRef}/>;
      default: return null;
    }
  };

  // Estado de cada paso. Reutiliza las mismas funciones que alimentan el prop
  // `done` de cada <Block>, para que pasos y bloques nunca cuenten cosas distintas.
  // Revisión del informe (errores confirmados y avisos), ver lib/dominio/revisionInforme.js.
  // El aviso de "falta tu nombre" solo cuando el perfil se ha leído bien.
  const revision = revisarInforme(cData, {documentos:documentosParaRevision(cData), perito:perfilListo?peritoDesdePerfil(perfil):null});
  const revErrores = revision.filter(r=>r.nivel==="error");
  const revAvisos  = revision.filter(r=>r.nivel==="aviso");
  // P-29: solo dos errores impiden exportar (ver lib/dominio/revisionInforme.js).
  const revBloqueantes = erroresBloqueantes(revision);
  const conError = id => revErrores.some(r=>r.secId===id);
  const numFotos = cData.anexos?.fotos?.length||0;
  const estadosPaso = {
    encargo: estadoPaso(encargoBlockStates(cData.encargo||{}),conError("encargo")),
    s1: estadoPaso(s1BlockStates(cData.s1||{},cData.encargo||{}),conError("s1")),
    s2: estadoPaso(s2BlockStates(cData.s2||{},cData.encargo||{}),conError("s2")),
    s3: estadoPaso(s3BlockStates(cData.s3||{}),conError("s3")),
    s4: estadoPaso(s4BlockStates(cData.s4||{}),conError("s4")),
    // Las fotos no son obligatorias: un encargo documental no las tiene.
    anexos: conError("anexos")?"revisar":numFotos>0?"listo":"opcional",
  };

  // Lista de bloques pendientes para la revisión antes de exportar — mismos
  // nombres de bloque que ven las 5 pantallas con formulario (Encargo + Sec1-4);
  // Anexos e Informe se quedan fuera porque no usan el acordeón. Reutiliza otra
  // vez las mismas funciones xBlockStates, así que nunca puede desalinearse de
  // lo que muestra cada <Block> o los pasos de arriba.
  const BLOCK_LABELS = {
    encargo: ["Compañía y Siniestro","Asegurado y Localización","Capitales Asegurados"],
    s3: ["Descripción de los Daños","Cómo se valora"],
    s4: ["Texto de Valoración","Descripción de la Cobertura"],
  };
  const s2Labels = esSiniestroAtmosferico(cData.encargo||{})
    ? ["Descripción del Siniestro","Verificación Meteorológica"]
    : ["Descripción del Siniestro"];
  const SECTION_TITLES = {encargo:"Datos del Encargo",s1:"Verificación del Riesgo",s2:"Causas y Circunstancias",s3:"Valoración de Daños",s4:"Cobertura-Indemnización",anexos:"Anexos",informe:"Informe"};
  const REV_LABELS = {error_ia:"Error técnico de la IA",modalidad:"Texto incompatible con la modalidad",indemnizacion:"La propuesta de indemnización no cuadra",indemnizacion_ambigua:"No se ha podido verificar la propuesta de indemnización",
    anexo_no_disponible:"Anexo no disponible",anexo_pdf:"Anexo en PDF",anexo_duplicado:"Posible anexo duplicado",
    partida_sin_importe:"Partidas sin importe",sin_documento:"Valoración sin documento adjunto",perito:"Datos del perito",fecha_visita:"Fecha de visita"};
  const revItem = r => ({secId:r.secId,secTitle:SECTION_TITLES[r.secId]||"Informe",label:REV_LABELS[r.codigo]||r.codigo,detalle:r.mensaje,esError:r.nivel==="error",bloquea:!!r.bloquea});
  const pendingList = [];
  [
    ["encargo",encargoBlockStates(cData.encargo||{}),BLOCK_LABELS.encargo],
    ["s1",s1BlockStates(cData.s1||{},cData.encargo||{}),etiquetasSeccion1(cData.encargo||{})],
    ["s2",s2BlockStates(cData.s2||{},cData.encargo||{}),s2Labels],
    ["s3",s3BlockStates(cData.s3||{}),BLOCK_LABELS.s3],
    ["s4",s4BlockStates(cData.s4||{}),BLOCK_LABELS.s4],
  ].forEach(([id,states,labels])=>{
    // st puede ser true (hecho), false (falta rellenar) o "error" (relleno pero
    // con un dato que no cuadra). Los dos últimos van a la lista de pendientes,
    // pero se pintan distinto: no es lo mismo que falte un campo que que un
    // número esté mal.
    states.forEach((st,i)=>{ if(st!==true) pendingList.push({secId:id,secTitle:SECTION_TITLES[id],label:labels[i],esError:st==="error"}); });
  });
  // Los errores de la revisión cuentan como pendientes; los avisos se enseñan
  // aparte y no impiden que el informe salga como "Todo listo".
  revErrores.forEach(r=>pendingList.push(revItem(r)));
  estadosPaso.informe = pendingList.length===0?"listo":"pendiente";
  const totalDanos = sumReal(getPartidas(cData.s3));
  const indemnizacion = calcIndemnizacion(cData.encargo||{},cData.s1||{},cData.s3||{});
  const filasExportar = filasRevision({
    pendientes: pendingList,
    avisos: revAvisos.map(r=>({...revItem(r),informativo:!!r.informativo})),
    textos: {
      encargo:"Datos del encargo y póliza", s1:"Verificación del riesgo", s2:"Causas y circunstancias",
      s3: totalDanos>0?`Valoración de daños: ${fmtE(totalDanos)}`:"Valoración de daños",
      s4: totalDanos>0?`Indemnización calculada: ${fmtE(indemnizacion)}`:"Indemnización",
      anexos: numFotos===0?"Fotos y anexos: sin fotos":`Fotos y anexos: ${numFotos} foto${numFotos===1?"":"s"}`,
      informe:"Otros datos del informe",
    },
  });
  const estadoRevision = porRevisarInforme&&estadoInforme(lineasInforme(cData,{esAtmosferico:esSiniestroAtmosferico(cData.encargo||{}),opciones:OPCIONES_INFORME}),lineasPartidas(cData),avisosDeRevision(cData,revision,REV_LABELS));
  const porRevisar = estadoRevision?estadoRevision.pendientes.length:filasExportar.reduce((n,f)=>n+f.pendientes.length,0);
  const pasoActual = PASOS.find(p=>p.id===sec);

  return (
    <div className="editor-shell" style={{display:"flex",flexDirection:"column"}}>
      {/* TOP BAR */}
      <div className="editor-topbar" style={{background:C.sidebar,display:"flex",alignItems:"center",padding:"8px 16px",gap:12,flexShrink:0}}>
        <button onClick={onBack} style={{background:"rgba(255,255,255,.12)",border:"none",borderRadius:9,padding:"8px 16px",minHeight:44,cursor:"pointer",color:"#fff",fontSize:16,fontWeight:600,fontFamily:"inherit",display:"flex",alignItems:"center",gap:7}}>
          <Home size={18}/>Inicio
        </button>
        <div style={{flex:1,minWidth:0,textAlign:"center"}}>
          <div style={{color:"#fff",fontWeight:600,fontSize:17,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{cData.encargo?.asegurado||"Nuevo informe"}</div>
          <div style={{color:"rgba(255,255,255,.65)",fontSize:14,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{[cData.encargo?.numReferencia,normCompania(cData.encargo?.compania)].filter(Boolean).join(" · ")}</div>
        </div>
        <div className="editor-actions" style={{display:"flex",gap:12,alignItems:"center",flexShrink:0}}>
          {saveState==="saving" && <div style={{color:"rgba(255,255,255,.75)",fontSize:15,display:"flex",alignItems:"center",gap:5}}><Spin/>Guardando…</div>}
          {saveState==="saved" && <div style={{color:"#6EE7B7",fontSize:15,display:"flex",alignItems:"center",gap:5}}><Check size={16}/>Guardado</div>}
          {saveState==="error" && <button onClick={()=>onFlushSave?.()} title="No se pudo guardar en la nube. Revisa tu conexión y pulsa para reintentar."
            style={{background:"rgba(192,57,43,.35)",border:"none",borderRadius:7,padding:"6px 10px",cursor:"pointer",color:"#FFD7CF",fontSize:13,fontWeight:700,fontFamily:"inherit",display:"flex",alignItems:"center",gap:5}}>
            <AlertTriangle size={12}/>Sin guardar · Reintentar</button>}
          <button className="solo-movil" onClick={()=>setSec("anexos")} style={{border:"none",borderRadius:7,padding:"6px 12px",cursor:"pointer",fontSize:14,fontWeight:700,fontFamily:"inherit",alignItems:"center",gap:6,background:"rgba(255,255,255,.14)",color:"#fff"}}>
            <Camera size={15}/>Fotos
          </button>
          <button onClick={()=>onPaso("exportar")}
            style={{background:C.accent,border:"none",borderRadius:9,padding:"8px 16px",minHeight:44,cursor:"pointer",color:"#fff",fontSize:16,fontWeight:700,fontFamily:"inherit",display:"flex",alignItems:"center",gap:7}}>
            <FileText size={18}/>Exportar
            {porRevisar>0&&<span title={`${porRevisar} por revisar`} aria-label={`${porRevisar} por revisar`} style={{background:"#fff",color:C.accent,borderRadius:20,padding:"1px 9px",fontSize:14}}>{porRevisar}</span>}
          </button>
        </div>
      </div>

      {/* C-3. Expediente que todavía no existe en la base de datos: aviso fijo
          hasta que se cree. Antes, si la primera creación fallaba, no había
          ninguna señal y nada de lo que se hacía se guardaba. */}
      {!cData._sbId&&<div role="alert" style={{background:C.redBg,borderBottom:`1px solid ${C.red}`,color:C.red,padding:"8px 16px",
        display:"flex",alignItems:"center",gap:10,flexWrap:"wrap",fontSize:14,flexShrink:0}}>
        <AlertTriangle size={14} style={{flexShrink:0}}/>
        <span style={{flex:1,minWidth:200}}>
          {saveState==="saving"
            ? "Guardando el expediente por primera vez…"
            : <><b>Este expediente todavía NO está guardado.</b> Si recargas o cierras la página, se perderá. Tus datos siguen aquí mientras no salgas.</>}
        </span>
        {saveState!=="saving"&&<Btn sm danger onClick={()=>onFlushSave?.()}><RefreshCw size={11}/>Reintentar guardado</Btn>}
      </div>}

      {sec!=="anexos"&&<AvisoSubidas cola={colaFotos.lista(cData.id)} onVer={()=>setSec("anexos")} onReintentar={()=>onReintentarSubidas(cData.id)} C={C}/>}

      {!revisando&&!exportOpen&&<div style={{background:C.white,borderBottom:`1px solid ${C.border}`,padding:"6px 16px",flexShrink:0}}>
        <button className="btn-g n" style={{minHeight:44,padding:"6px 14px"}} onClick={()=>setSec("revisar")}><ChevronLeft size={18}/>Ver el informe completo</button>
      </div>}

      {/* PASOS: dónde estás y qué falta. El estado se ve por color, icono y texto. */}
      {!revisando&&!(exportOpen&&porRevisarInforme)&&<nav className="pasos" aria-label="Pasos del informe">
        <ol>
          {PASOS.map((p,i)=>{
            const estado = estadosPaso[p.id], actual = sec===p.id&&!exportOpen;
            return (
              <li key={p.id} className={`${estado}${actual?" actual":""}${i>0&&estadosPaso[PASOS[i-1].id]==="listo"?" tras-listo":""}`}>
                <button onClick={()=>setSec(p.id)} aria-current={actual?"step":undefined} aria-label={`Paso ${i+1}, ${p.corto}: ${ESTADOS_PASO[estado]}`}>
                  <span className="circulo">{actual?i+1:estado==="listo"?<Check size={20}/>:estado==="revisar"?<AlertTriangle size={17}/>:i+1}</span>
                  <span className="nombre">{p.corto}</span>
                  <span className="estado">{actual?"Estás aquí":ESTADOS_PASO[estado]}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>}

      {/* Único elemento con scroll: la cabecera y los pasos quedan fijos. */}
      <div ref={contentRef} style={{flex:1,minHeight:0,overflowY:"auto",background:C.bg}}>
        <div className="editor-content" style={{width:"100%",maxWidth:1180,margin:"0 auto",padding:"24px 28px 48px"}}>
          {exportOpen
            ? <PantallaExportar cData={cData} perfil={perfil} imagenes={imagenes} gabinete={gabinete} token={token} filas={filasExportar} bloqueantes={revBloqueantes} estadoRevision={estadoRevision}
                onGoTo={id=>setSec(estadoRevision?"revisar":id)} onInicio={onBack} onExported={(d,formato)=>onExported?.(d,formato,cronoRef.current.retirar())}/>
            : <>
                {pasoActual&&<details className="ayuda" open={ayudaAbierta}>
                  <summary onClick={e=>{e.preventDefault();cambiarAyuda(!ayudaAbierta);}}>¿Qué tengo que hacer aquí?</summary>
                  <ul>{pasoActual.ayuda.map(t=><li key={t}>{t}</li>)}</ul>
                </details>}
                {renderSec()}
                {sec==="informe"&&<NavBottom onPrev={goPrev} prevLabel="Fotos y anexos" onNext={()=>onPaso("exportar")} nextLabel="Revisar y descargar"/>}
              </>}
          <div className="editor-pie" style={{display:"flex",alignItems:"center",justifyContent:"flex-end",gap:12,flexWrap:"wrap",fontSize:14,color:C.muted}}>
            {comentar&&<button className="btn-g n" onClick={comentar}><MessageSquare size={18}/>Enviar un comentario</button>}
            <span>Uso de la IA en este informe: {((tokens.i||0)+(tokens.o||0)).toLocaleString("es-ES")} tokens · {costEur.toFixed(4)} €</span>
          </div>
        </div>
      </div>

      <link rel="stylesheet" href={FONT}/>
      <style>{css}</style>
    </div>
  );
};

// ─── ROOT ─────────────────────────────────────────────────────────────────────
// Aviso permanente de que la app NO está sobre la base de datos real. Es lo que
// evita el fallo caro: confundir un informe de pruebas con uno de un cliente.
// No se renderiza nada en producción.
const TestBadge = () => ES_TEST ? (
  <div className="test-badge" style={{
    position:"fixed", left:12, bottom:92, zIndex:10000,
    display:"flex", alignItems:"center", gap:8,
    padding:"8px 14px", borderRadius:999,
    background:C.orangeBg, border:`1.5px solid ${C.orange}`,
    color:C.orange, fontSize:13, fontWeight:700, letterSpacing:.3,
    boxShadow:"0 4px 14px rgba(0,0,0,.14)", pointerEvents:"none"
  }}>
    <FlaskConical size={15}/> ENTORNO DE PRUEBAS
  </div>
) : null;

// Pantalla de bloqueo: preview de Vercel sin las variables de Supabase puestas.
// Antes esta situación pasaba desapercibida y la app escribía en producción.
const SinBDScreen = () => (
  <div style={{minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",padding:24,background:C.bg}}>
    <div style={{maxWidth:520,textAlign:"center",background:C.card,border:`1.5px solid ${C.orange}`,borderRadius:16,padding:32}}>
      <AlertTriangle size={34} style={{color:C.orange,marginBottom:14}}/>
      <h1 style={{fontSize:21,fontWeight:700,color:C.ink,marginBottom:10}}>Falta configurar la base de datos</h1>
      <p style={{fontSize:15,color:C.muted,lineHeight:1.6}}>
        Este despliegue de prueba no tiene definidas <b>NEXT_PUBLIC_SUPABASE_URL</b> y
        {" "}<b>NEXT_PUBLIC_SUPABASE_ANON_KEY</b> en Vercel.
      </p>
      <p style={{fontSize:15,color:C.muted,lineHeight:1.6,marginTop:12}}>
        La app se ha detenido a propósito: sin esas variables acabaría escribiendo
        en la base de datos de producción, con expedientes reales.
      </p>
    </div>
  </div>
);

export default function App(){
  const [user,setUser]   = useState(null);
  const [token,setToken] = useState(null);
  const [view,setView]   = useState("dashboard");
  const [cases,setCases] = useState([]);
  const [active,setActive] = useState(null);
  const [paso,setPaso] = useState("encargo"); // paso del editor, o "exportar"
  const [sbLoading,setSbLoading]   = useState(false);
  const [saveState,setSaveState]   = useState("idle"); // idle | saving | saved | error
  const activeRef = useRef(active); activeRef.current = active;
  // Cambios sin guardar de cada expediente (autoguardado a los 5 s). Ver lib/dominio/colaGuardado.js.
  const guardarRef = useRef(null);
  const colaRef = useRef(null);
  if(!colaRef.current) colaRef.current = crearColaGuardado({guardar:u=>guardarRef.current(u)});
  const [avisoInicio,setAvisoInicio] = useState("");
  // Navegación (ver más abajo)
  const [situado,setSituado] = useState(false); // ya se sabe en qué pantalla se empieza
  const lugarRef = useRef({vista:"dashboard"}), lugarPrevioRef = useRef(null);
  const irARef = useRef(null), atrasRef = useRef(null), alCerrarRef = useRef(null);
  const bloqueoRef = useRef(null); // pregunta que hay que hacer antes de salir de la pantalla
  const ponerBloqueo = texto => { bloqueoRef.current = texto; };
  const memoriaInicioRef = useRef({}); // búsqueda, filtros y altura de la lista de Inicio

  // Aviso del navegador si se cierra la pestaña con cambios sin guardar
  // (espera del autoguardado o guardado fallido).
  useEffect(()=>{
    const h = e => { if(colaRef.current.pendientes()>0||colaFotos.total()>0){ e.preventDefault(); e.returnValue=""; } };
    window.addEventListener("beforeunload",h);
    return ()=>window.removeEventListener("beforeunload",h);
  },[]);

  // Cargar informes del usuario desde Supabase
  const loadCases = async (tk) => {
    setSbLoading(true);
    const rows = await sbDb('informes?select=*&order=created_at.desc', 'GET', null, tk).catch(()=>null);
    const lista = (rows||[]).map(r=>({id:r.id,_sbId:r.id,encargo:r.encargo||{},s1:r.s1||{},s2:r.s2||{},s3:r.s3||{},s4:r.s4||{},anexos:r.anexos||{},tokenStats:{i:0,o:0},estado:r.estado,updatedAt:r.updated_at||null}));
    if(rows) setCases(lista);
    setSbLoading(false);
    // Al recargar se vuelve a donde se estaba, salvo que ya se haya ido a otra pantalla.
    const destino = leerRuta(window.location.hash);
    if(lugarRef.current.vista==="dashboard"&&destino.vista!=="dashboard") irARef.current(destino, lista);
    setSituado(true);
  };

  // ── Sesión: renovación automática y cuenta (admin / bloqueada) ──────────────
  // El token de Supabase caduca a la hora. Antes, pasada esa hora, los
  // guardados fallaban en silencio; ahora que la IA también exige sesión, se
  // renueva solo con el refresh_token antes de que caduque.
  const [isAdmin,setIsAdmin] = useState(false);
  const [perfil,setPerfil]   = useState({}); // I-2: nombre, teléfono y DNI del perito (tabla perfiles)
  const [imagenes,setImagenes] = useState(null); // firma y logo; null = la base de datos no los tiene o no se han leído
  const [gabinete,setGabinete] = useState(null); // nombre y dirección; null = igual que las imágenes
  const [puedeComentar,setPuedeComentar] = useState(false); // la base de datos tiene la tabla de comentarios
  const [comentando,setComentando] = useState(false);
  const [perfilListo,setPerfilListo] = useState(false); // la lectura del perfil terminó bien (aunque esté vacío)
  const refreshRef = useRef({rt:null, exp:0});

  const applySession = (tk, s) => {
    setToken(tk); setAuthToken(tk);
    // La llave de renovación rota en cada canje: se guarda siempre la última.
    if(s?.refresh_token) guardarSesion(almacenSesion(), SB_URL, s.refresh_token);
    refreshRef.current = {
      rt: s?.refresh_token || refreshRef.current.rt,
      exp: s?.expires_at || (s?.expires_in ? Math.floor(Date.now()/1000)+s.expires_in : 0),
    };
  };

  useEffect(()=>{
    if(!user) return;
    const renew = async () => {
      const {rt,exp} = refreshRef.current;
      if(!rt || (exp && exp - Date.now()/1000 > 600)) return; // quedan >10 min
      const r = await sbAuth('token?grant_type=refresh_token',{refresh_token:rt}).catch(()=>null);
      if(r?.access_token) applySession(r.access_token, r);
    };
    const t = setInterval(renew, 60*1000);
    const onVis = () => { if(document.visibilityState==='visible') renew(); };
    document.addEventListener('visibilitychange', onVis);
    return ()=>{ clearInterval(t); document.removeEventListener('visibilitychange', onVis); };
  },[user]);

  const handleAuth = async (u, tk, s) => {
    // Si la migración del admin no está aplicada, la función no existe y
    // sbDb devuelve null: se entra como siempre (sin panel de admin).
    const cuenta = await sbDb('rpc/mi_cuenta','POST',{},tk);
    if(cuenta?.bloqueado) return 'Tu cuenta está desactivada. Contacta con PERIT.IA para reactivarla.';
    setIsAdmin(!!cuenta?.es_admin);
    // I-2: datos del perito para el informe. Si no se pueden leer, se piden al exportar.
    const pf = await sbDb(`perfiles?id=eq.${u.id}&select=nombre,dni,telefono`,'GET',null,tk);
    setPerfil(Array.isArray(pf)&&pf[0]?pf[0]:{});
    setPerfilListo(Array.isArray(pf)); // null = no se pudo leer: no se dice que falta el nombre
    // Consultas aparte: si a la base de datos le falta alguna de estas partes,
    // el resto del perfil se lee igual y esa opción no se ofrece.
    const leer = ruta => sbDb(ruta,'GET',null,tk).catch(()=>null);
    const [img,gab,com] = await Promise.all([
      leer(`perfiles?id=eq.${u.id}&select=firma,logo`),
      leer(`perfiles?id=eq.${u.id}&select=gabinete,gabinete_direccion`),
      leer('comentarios?select=id&limit=1'),
    ]);
    setImagenes(imagenesDesdeFila(img)); setGabinete(gabineteDesdeFila(gab)); setPuedeComentar(Array.isArray(com));
    applySession(tk, s);
    setUser(u); loadCases(tk);
    return null;
  };
  // Al abrir o recargar la página: si hay una sesión guardada, se restaura.
  // Mientras se comprueba no se enseña el login, para que no parpadee.
  const [restaurando,setRestaurando] = useState(!SIN_BD);
  useEffect(()=>{
    if(SIN_BD) return;
    let vivo = true;
    restaurarSesion({
      storage: almacenSesion(), sbUrl: SB_URL,
      refrescar: rt => sbAuth('token?grant_type=refresh_token',{refresh_token:rt}),
      entrar: (u,tk,s) => handleAuth(u,tk,s),
    }).catch(()=>{}).finally(()=>{ if(vivo) setRestaurando(false); });
    return ()=>{ vivo = false; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[]);

  // Salir con fotos sin subir o cambios sin guardar los perdería: se guarda y,
  // si no se puede, se pregunta antes.
  const salir = async () => {
    if(!puedeSalir()) return;
    if(colaFotos.total()>0 && !confirm("Hay fotos o documentos que aún no están en el informe. Si sales, se perderán. ¿Salir igualmente?")) return;
    if(!await colaRef.current.todo() && !confirm("Hay cambios que no se han podido guardar. Si sales, se perderán. ¿Salir igualmente?")) return;
    colaRef.current.vaciar(); colaFotos.vaciar(); pdfsAbiertos.clear();
    handleSignOut();
  };
  const handleSignOut = () => { borrarSesionGuardada(almacenSesion(), SB_URL); setUser(null); setToken(null); setAuthToken(''); refreshRef.current={rt:null,exp:0}; setIsAdmin(false); setPerfil({}); setImagenes(null); setGabinete(null); setPuedeComentar(false); setComentando(false); setPerfilListo(false); setCases([]); setActive(null); setView('dashboard'); setSituado(false); lugarPrevioRef.current=null; memoriaInicioRef.current={}; window.history.replaceState(null,'','#/'); };

  // C-3. Guardado en Supabase: crea el expediente si todavía no existe en la
  // base de datos y, si ya existe, lo actualiza. La regla vive en
  // lib/dominio/guardado.js. Token y usuario se leen en el momento de guardar
  // (refs), no los del render en que se programó el guardado.
  const tokenRef = useRef(token); tokenRef.current = token;
  const userRef  = useRef(user);  userRef.current  = user;
  const guardadorRef = useRef(null);
  if(!guardadorRef.current) guardadorRef.current = crearGuardador({
    crear: async fila => {
      const uid = userRef.current?.id; if(!uid) return null;
      const saved = await sbDb('informes', 'POST', {user_id:uid, ...fila}, tokenRef.current);
      const row = Array.isArray(saved)?saved[0]:saved;
      return row?.id || null;
    },
    // Reintenta una vez ante un fallo transitorio (red/servidor).
    actualizar: async (sbId, fila) => {
      let res = await sbDb(`informes?id=eq.${sbId}`, 'PATCH', fila, tokenRef.current);
      if(!res){
        await new Promise(r=>setTimeout(r,2000));
        res = await sbDb(`informes?id=eq.${sbId}`, 'PATCH', fila, tokenRef.current);
      }
      return !!res;
    },
  });

  // Fotos, facturas y otros documentos del panel: se suben de tres en tres
  // mientras el perito trabaja. Entran en el expediente esté o no abierto.
  const casesRef = useRef(cases); casesRef.current = cases;
  const parcheRef = useRef(null);
  const turnosRef = useRef(null);
  if(!turnosRef.current) turnosRef.current = crearTurnos(3);
  const adjuntarAnexo = (casoId,item,destino) => {
    const fn = a=>({...a,[destino]:insertarEnOrden(a[destino],item)});
    if(parcheRef.current?.("anexos",fn,casoId)) return true;
    const caso = casesRef.current.find(c=>c.id===casoId);
    if(!caso) return false;
    const nuevo = {...caso,anexos:fn(caso.anexos||{})};
    casesRef.current = casesRef.current.map(c=>c.id===casoId?nuevo:c);
    setCases(p=>p.map(c=>c.id===casoId?{...c,anexos:nuevo.anexos}:c));
    colaRef.current.programar(nuevo);
    return true;
  };
  const opsSubida = (casoId,listo) => ({
    subir: foto => turnosRef.current(async ()=>{
      await listo; await new Promise(r=>setTimeout(r)); // ya con el id de la base de datos
      if(!colaFotos.lista(casoId).some(f=>f.id===foto.id)) throw new Error("Descartado.");
      return subirDeCola(foto,{token:tokenRef.current,userId:userRef.current?.id,informeId:casesRef.current.find(c=>c.id===casoId)?._sbId||casoId});
    }),
    adjuntar: (item,foto) => adjuntarAnexo(casoId,item,foto.destino||"fotos"),
  });
  const reintentarSubidas = casoId => colaFotos.lista(casoId).forEach(f=>colaFotos.reintentar(casoId,f.id,opsSubida(casoId)));

  // Desde el informe ya abierto. Devuelve los anexos guardados, en el mismo
  // orden; null en los que no han podido entrar (quedan en la cola, a la vista).
  const anadirArchivosA = (casoId, archivos) => Promise.all(archivos.map(async ({archivo,destino},i)=>{
    let guardado = null;
    const ops = opsSubida(casoId);
    const ok = await colaFotos.anadir(casoId,archivo,{...ops,adjuntar:(item,foto)=>{ guardado=item; return ops.adjuntar(item,foto); }},{destino,orden:Date.now()+i});
    return ok?guardado:null;
  }));

  const handleDone = async (enc, archivos=[]) => {
    // El editor se abre al momento con los datos extraídos. El expediente
    // conserva este id local toda la sesión (las subidas y respuestas de IA en
    // curso se identifican por él) y gana `_sbId` cuando existe en la base de
    // datos. Hasta entonces el editor muestra que NO está guardado.
    const localCase = {id:'local_'+Date.now(),encargo:enc,s1:{},s2:{},s3:{},s4:{},anexos:{},tokenStats:{i:0,o:0},estado:'borrador'};
    setPaso(enc.generado?"revisar":"encargo"); setActive(localCase); activeRef.current = localCase; setView("editor");
    setCases(p=>[localCase,...p]);
    colaRef.current.anotar(localCase);
    const guardado = colaRef.current.ya(localCase.id);
    const ops = opsSubida(localCase.id,guardado);
    archivos.forEach(({archivo,destino,orden})=>colaFotos.anadir(localCase.id,archivo,ops,{destino,orden}));
    await guardado;
  };

  // `seccion`: pantalla por la que se entra (Inicio lleva a la que toca).
  const openCase  = (c,seccion) => { setAvisoInicio(""); setSaveState(colaRef.current.haFallado(c.id)?"error":"idle"); setPaso(seccion||"encargo"); setActive(c); setView("editor"); };

  // Guarda en Supabase y confirma el resultado. Devuelve true si se guardó de
  // verdad. Si el expediente aún no existe en la base de datos, lo crea (o
  // reintenta crearlo) y le añade su `_sbId` sobre el estado más reciente.
  // El indicador de la cabecera solo habla del expediente abierto.
  const saveToSb = async (u) => {
    const estado = e => { if(activeRef.current?.id===u.id) setSaveState(e); };
    if(!tokenRef.current||!userRef.current?.id) { estado("error"); return false; }
    estado("saving");
    const {ok, sbId} = await guardadorRef.current(u);
    if(ok && !u._sbId){
      setActive(a=>marcarPersistido(a,u.id,sbId));
      setCases(p=>p.map(c=>marcarPersistido(c,u.id,sbId)));
    }
    estado(ok?"saved":"error");
    if(ok) setTimeout(()=>setSaveState(s=>s==="saved"?"idle":s),2500);
    return ok;
  };
  guardarRef.current = saveToSb;

  const updateCase = u => {
    // La fecha solo ordena la lista de Inicio; la definitiva la pone la base de datos.
    setActive(u); setCases(p=>p.map(c=>c.id===u.id?{...u,updatedAt:new Date().toISOString()}:c));
    // También sin `_sbId`: el siguiente guardado reintenta crear el expediente.
    colaRef.current.programar(u);
  };

  // Guardado inmediato (botón "Guardar cambios"): cancela el debounce y
  // persiste ya, devolviendo el resultado real para reflejarlo en la UI.
  const flushSave = () => {
    if(!active) return Promise.resolve(true);
    colaRef.current.anotar(active);
    return colaRef.current.ya(active.id);
  };

  // ── Navegación ──────────────────────────────────────────────────────────────
  // Cada pantalla y cada paso tienen su dirección (lib/dominio/rutas.js): así
  // «Atrás» vuelve a la pantalla anterior y al recargar se sigue donde se estaba.
  const cerrarEditor = () => {
    if(view!=="editor"||!active) return;
    alCerrarRef.current?.();
    colaRef.current.ya(active.id); // no se espera al autoguardado
  };
  const irA = (destino, lista=cases) => {
    const caso = destino.vista==="editor"&&lista.find(c=>c._sbId===destino.caso||c.id===destino.caso);
    if(caso&&view==="editor"&&active?.id===caso.id){ setPaso(destino.paso); return; }
    cerrarEditor();
    if(caso){ openCase(caso,destino.paso); return; }
    // Un informe borrado o de otra cuenta, o Admin sin permiso: a Inicio.
    const vista = destino.vista==="editor"||(destino.vista==="admin"&&!isAdmin)?"dashboard":destino.vista;
    if(vista!==destino.vista) window.history.replaceState(null,"",rutaDe({vista}));
    setView(vista);
  };
  irARef.current = irA;
  const puedeSalir = () => !bloqueoRef.current||confirm(bloqueoRef.current);
  const ir = vista => { if(view!==vista&&puedeSalir()) irA({vista}); };
  const nav = {comentar:puedeComentar?()=>setComentando(true):null,inicio:()=>ir("dashboard"),nuevo:()=>ir("upload"),perfil:()=>ir("perfil"),admin:isAdmin?()=>ir("admin"):null,salir};
  const lugar = {vista:view,...(view==="editor"&&active?{local:active.id,caso:active._sbId||active.id,paso}:{})};
  lugarRef.current = lugar;
  const direccion = rutaDe(lugar);
  useEffect(()=>{
    if(!user||!situado) return;
    const previo = lugarPrevioRef.current;
    lugarPrevioRef.current = lugar;
    document.title = tituloDe(lugar);
    if(window.location.hash!==direccion) window.history[creaPaso(previo,lugar)?"pushState":"replaceState"](null,"",direccion);
    if(view!=="dashboard"&&view!==previo?.vista) window.scrollTo(0,0);
  },[user,situado,direccion]);
  atrasRef.current = () => {
    if(!user||!situado) return;
    if(!puedeSalir()){ window.history.pushState(null,"",direccion); return; }
    irA(leerRuta(window.location.hash));
  };
  useEffect(()=>{
    window.history.scrollRestoration = "manual";
    Router.beforePopState(()=>false); // Next no interviene: toda la app es una sola página suya
    const h = () => atrasRef.current();
    window.addEventListener("popstate",h);
    return ()=>window.removeEventListener("popstate",h);
  },[]);

  // Marca el expediente como exportado (PDF o Word, cualquiera de las dos)
  // reutilizando el mismo mecanismo de guardado que el autosave (la cola
  // de guardado). Un fallo de red no interrumpe la exportación:
  // el documento ya se generó en el cliente antes de llamar a esta función;
  // aquí solo queda reflejado en saveState ("error"), igual que el autosave.
  //
  // I-2: `datosPerito` son los que el perito confirmó en la ventana de
  // exportación. Se guardan en el expediente (quién firmó) en la MISMA
  // actualización que el estado, para que una no pise a la otra, y en su
  // perfil si han cambiado.
  // «Mi perfil»: guarda nombre, teléfono, DNI, firma y logo, y dice si salió bien.
  const guardarPerfil = async (datos, nuevas, gabNuevo) => {
    if(!user?.id||!tokenRef.current) return false;
    const d = peritoDesdePerfil(datos);
    const r = await sbDb(`perfiles?id=eq.${user.id}`,'PATCH',{...d,...cambiosImagenes(imagenes,nuevas),...cambiosGabinete(gabinete,gabNuevo)},tokenRef.current).catch(()=>null);
    if(!Array.isArray(r)||r.length===0) return false;
    setPerfil(p=>({...p,...d}));
    if(gabinete) setGabinete(gabineteDesdeFila([{gabinete:gabNuevo?.nombre,gabinete_direccion:gabNuevo?.direccion}]));
    if(imagenes) setImagenes({firma:nuevas?.firma||"", logo:nuevas?.logo||""});
    return true;
  };
  const markExported = async (datosPerito, formato, segundosActivos=0) => {
    if(!active) return;
    // Piloto: se anota la exportación y el tiempo activo pendiente en la misma actualización.
    const conTiempo = conMedicion(active, m=>registrarExportacion(sumarActivo(m,segundosActivos), {fecha:new Date().toISOString(), formato:formato||"pdf"}));
    const updated = {...conTiempo, estado:'exportado', ...(datosPerito?{encargo:firmarEncargo(conTiempo.encargo, datosPerito)}:{})};
    if(datosPerito && user?.id && tokenRef.current){
      const patch = cambiosPerfil(perfil, datosPerito);
      if(Object.keys(patch).length){
        setPerfil(p=>({...p, ...patch}));
        sbDb(`perfiles?id=eq.${user.id}`,'PATCH',patch,tokenRef.current)
          .then(r=>{ if(!r) console.error('No se pudo guardar el perfil del perito.'); });
      }
    }
    setActive(updated);
    setCases(p=>p.map(c=>c.id===updated.id?updated:c));
    colaRef.current.anotar(updated);
    await colaRef.current.ya(updated.id);
  };

  const deleteCase = async id => {
    const cas = cases.find(c=>c.id===id);
    setAvisoInicio("");
    if(cas?._sbId){
      const ok = await sbDb(`informes?id=eq.${cas._sbId}`,'DELETE',null,tokenRef.current).catch(()=>null);
      if(!ok){ setAvisoInicio("No se ha podido eliminar el encargo. Revisa tu conexión y vuelve a intentarlo."); return; }
    }
    colaRef.current.olvidar(id);
    colaFotos.lista(id).forEach(f=>colaFotos.quitar(id,f.id));
    setCases(p=>p.filter(c=>c.id!==id));
    if(active?.id===id){ setActive(null); setView('dashboard'); }
  };

  if(SIN_BD) return <><SinBDScreen/><link rel="stylesheet" href={FONT}/><style>{css}</style></>;
  if(!user && restaurando) return <><div style={{minHeight:'100vh',background:C.bg,display:'flex',alignItems:'center',justifyContent:'center',color:C.muted,fontSize:14}}>Recuperando tu sesión…</div><link rel="stylesheet" href={FONT}/><style>{css}</style></>;
  if(!user) return <><LoginScreen onAuth={handleAuth}/><TestBadge/><link rel="stylesheet" href={FONT}/><style>{css}</style></>;
  if(!situado && view==="dashboard" && leerRuta(window.location.hash).vista!=="dashboard") return <><div style={{minHeight:'100vh',background:C.bg,display:'flex',alignItems:'center',justifyContent:'center',color:C.muted,fontSize:16}}>Abriendo donde lo dejaste…</div><link rel="stylesheet" href={FONT}/><style>{css}</style></>;
  const enviarComentario = async texto => {
    if(!user?.id||!tokenRef.current) return false;
    const pantalla = view==="editor"?`editor: ${paso}`:view;
    const r = await sbDb('comentarios','POST',{texto,pantalla},tokenRef.current).catch(()=>null);
    return Array.isArray(r)&&r.length>0;
  };
  const ventanaComentario = comentando&&puedeComentar&&<VentanaComentario onEnviar={enviarComentario} onCerrar={()=>setComentando(false)}/>;
  if(view==="perfil") return <>{ventanaComentario}<PerfilPerito perfil={perfil} imagenes={imagenes} gabinete={gabinete} userId={user?.id} email={user?.email} onGuardar={guardarPerfil} nav={nav} onBloqueo={ponerBloqueo}/><TestBadge/><link rel="stylesheet" href={FONT}/><style>{css}</style></>;
  if(view==="upload") return <>{ventanaComentario}<UploadEncargo onDone={handleDone} onTokens={()=>{}} nav={nav} user={user} onBloqueo={ponerBloqueo}/><TestBadge/><link rel="stylesheet" href={FONT}/><style>{css}</style></>;
  if(view==="admin"&&isAdmin) return <><AdminPanel token={token} user={user} onExit={nav.inicio} theme={{C,FONT,Logo}} sb={{url:SB_URL,key:SB_KEY}}/><TestBadge/><link rel="stylesheet" href={FONT}/><style>{css}</style></>;
  if(view==="editor"&&active) return <>{ventanaComentario}<ReportEditor key={active.id} paso={paso} onPaso={setPaso} alCerrarRef={alCerrarRef} parcheRef={parcheRef} onReintentarSubidas={reintentarSubidas} onAnadirArchivos={anadirArchivosA} cData={active} onUpdate={updateCase} onBack={nav.inicio} user={user} token={token} perfil={perfil} imagenes={imagenes} gabinete={gabinete} comentar={nav.comentar} perfilListo={perfilListo} onFlushSave={flushSave} saveState={saveState} onExported={markExported}/><TestBadge/></>;
  return <>
    {ventanaComentario}
    <Dashboard cases={cases} aviso={avisoInicio} onCerrarAviso={()=>setAvisoInicio("")} onNew={nav.nuevo} onOpen={openCase} onDelete={deleteCase} user={user} loading={sbLoading} perfil={perfil} nav={nav} memoria={memoriaInicioRef.current}/>
    <TestBadge/>
    <link rel="stylesheet" href={FONT}/>
    <style>{css}</style>
  </>;
}
