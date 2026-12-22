// AEMET OpenData: climatologías diarias de todas las estaciones. Solo para el servidor.
// Necesita una clave gratuita en AEMET_API_KEY (https://opendata.aemet.es).
// Cada consulta son dos pasos: la API devuelve una dirección temporal y ahí están los datos.
import { sumarDias, gradosAemet } from '../dominio/meteo.js';

const API = 'https://opendata.aemet.es/opendata/api/valores/climatologicos';

const pedir = async (url, headers) => {
  const r = await fetch(url, { headers, signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(`AEMET: HTTP ${r.status}`);
  // Los archivos llegan en ISO-8859-15, no en UTF-8.
  return JSON.parse(new TextDecoder(headers ? 'utf-8' : 'iso-8859-15').decode(await r.arrayBuffer()));
};

// Lista de filas, o [] si AEMET contesta que no hay datos para esos criterios (estado 404).
const consultar = async (ruta) => {
  const paso = await pedir(`${API}/${ruta}`, { api_key: process.env.AEMET_API_KEY });
  if (paso.estado === 404) return [];
  if (paso.estado !== 200 || !paso.datos) throw new Error(`AEMET: ${paso.descripcion || paso.estado}`);
  return pedir(paso.datos);
};

let _estaciones = null, _ts = 0;
export const estacionesAemet = async () => {
  if (_estaciones && Date.now() - _ts < 24 * 3600e3) return _estaciones;
  const lista = (await consultar('inventarioestaciones/todasestaciones'))
    .map((s) => ({ codi: s.indicativo, nom: s.nombre, municipi: '', comarca: s.provincia, lat: gradosAemet(s.latitud), lng: gradosAemet(s.longitud) }))
    .filter((s) => s.codi && Number.isFinite(s.lat) && Number.isFinite(s.lng));
  _estaciones = lista; _ts = Date.now();
  return lista;
};

// Día anterior, día del siniestro y siguiente, agrupados por estación.
export const climatologiasAemet = async (fechaISO) => {
  const filas = await consultar(`diarios/datos/fechaini/${sumarDias(fechaISO, -1)}T00:00:00UTC/fechafin/${sumarDias(fechaISO, 1)}T23:59:59UTC/todasestaciones`);
  const porEstacion = new Map();
  for (const f of filas) porEstacion.set(f.indicativo, [...(porEstacion.get(f.indicativo) || []), f]);
  return porEstacion;
};
