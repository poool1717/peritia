// Datos meteorológicos del día del siniestro, de la estación oficial más cercana.
//   - Cataluña: XEMA (Servei Meteorològic de Catalunya), datos abiertos de la Generalitat (Socrata), sin clave.
//       Estaciones: yqwd-vj5e · Datos medidos semihorarios: nzvn-apee
//   - Resto de España: AEMET OpenData (lib/servidor/aemet.js), con clave gratuita en AEMET_API_KEY.
//
// Flujo: dirección -> coordenadas -> estaciones por cercanía -> medidas del día.
// Qué cuenta como medido y qué estación se elige: lib/dominio/meteo.js.

import { diaEnUTC, resumirXEMA, resumirAEMET, reunirMedidas, fuenteMeteo } from '../../lib/dominio/meteo.js';
import { mismoMunicipio } from '../../lib/dominio/direcciones.js';
import { geocodificar, centroMunicipio } from '../../lib/servidor/geocodificar.js';
import { estacionesAemet, climatologiasAemet } from '../../lib/servidor/aemet.js';

export const config = { api: { bodyParser: { sizeLimit: '1mb' } }, maxDuration: 60 };

const SOCRATA = 'https://analisi.transparenciacatalunya.cat/resource';
const DS_ESTACIONS = 'yqwd-vj5e';
const DS_MESURADES = 'nzvn-apee';

// A más distancia, lo medido ya no dice nada del lugar del siniestro.
const DISTANCIA_MAXIMA_KM = 50;

// Cache de estaciones en memoria (se conserva mientras la lambda está caliente)
let _estacionsCache = null;
let _estacionsTs = 0;

const fetchJSON = async (url, opts = {}, ms = 12000) => {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    const r = await fetch(url, { ...opts, signal: ctrl.signal });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return await r.json();
  } finally { clearTimeout(t); }
};

const toRad = d => d * Math.PI / 180;
const haversineKm = (la1, lo1, la2, lo2) => {
  const dLa = toRad(la2 - la1), dLo = toRad(lo2 - lo1);
  const a = Math.sin(dLa / 2) ** 2 + Math.cos(toRad(la1)) * Math.cos(toRad(la2)) * Math.sin(dLo / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

// Captura de un mapa estático (estación XEMA + lugar del siniestro) — servicio público sin clave,
// basado en teselas OpenStreetMap. Si no está disponible, se omite sin bloquear la consulta meteo.
const capturaMapa = async (lat1, lng1, lat2, lng2) => {
  const dist = haversineKm(lat1, lng1, lat2, lng2);
  const zoom = dist < 2 ? 14 : dist < 5 ? 13 : dist < 10 ? 12 : dist < 20 ? 11 : dist < 40 ? 10 : 9;
  const centerLat = (lat1 + lat2) / 2, centerLng = (lng1 + lng2) / 2;
  const url = `https://staticmap.openstreetmap.de/staticmap.php?center=${centerLat},${centerLng}&zoom=${zoom}&size=900x650&maptype=mapnik` +
    `&markers=${lat1},${lng1},red-pushpin|${lat2},${lng2},lightblue1`;
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 15000);
  try {
    const r = await fetch(url, { signal: ctrl.signal });
    if (!r.ok) return null;
    const ct = r.headers.get('content-type') || '';
    if (!ct.includes('image')) return null;
    const buf = Buffer.from(await r.arrayBuffer());
    return `data:image/png;base64,${buf.toString('base64')}`;
  } catch { return null; }
  finally { clearTimeout(t); }
};

// "DD/MM/AAAA" -> "AAAA-MM-DD" (o null si no es válida)
const parseFecha = f => {
  const m = (f || '').match(/(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})/);
  if (!m) return null;
  let [, d, mo, y] = m;
  if (y.length === 2) y = '20' + y;
  const yyyy = +y, mm = +mo, dd = +d;
  if (mm < 1 || mm > 12 || dd < 1 || dd > 31) return null;
  return `${yyyy}-${String(mm).padStart(2, '0')}-${String(dd).padStart(2, '0')}`;
};

// ¿La ubicación cae dentro del ámbito de la red XEMA (Catalunya)?
const esCatalunya = (cp, provincia) => {
  const cp2 = (cp || '').replace(/\D/g, '').slice(0, 2);
  const p = (provincia || '').toLowerCase();
  return ['08', '17', '25', '43'].includes(cp2) ||
    /barcelona|girona|gerona|lleida|l[eé]rida|tarragona|catalu/.test(p);
};

const getEstacions = async () => {
  if (_estacionsCache && Date.now() - _estacionsTs < 6 * 3600 * 1000) return _estacionsCache;
  // Sin $select: se evita un 400 por nombre de columna y se leen los campos de forma defensiva.
  const arr = await fetchJSON(`${SOCRATA}/${DS_ESTACIONS}.json?$limit=2000`);
  const list = (arr || [])
    .map(s => ({
      codi: s.codi_estacio || s.codi || '',
      nom: s.nom_estacio || s.nom || '',
      lat: parseFloat(s.latitud), lng: parseFloat(s.longitud),
      municipi: s.nom_municipi || s.municipi || '',
      comarca: s.nom_comarca || s.comarca || '',
      baixa: s.data_baixa || s.data_baixa_ema || '',
    }))
    .filter(s => s.codi && !s.baixa && !isNaN(s.lat) && !isNaN(s.lng));
  _estacionsCache = list; _estacionsTs = Date.now();
  return list;
};

// Lecturas del día de varias estaciones, agrupadas por estación
const lecturasXEMA = async (codis, { desde, hasta }) => {
  const sel = encodeURIComponent('codi_estacio,codi_variable,data_lectura,data_extrem,valor_lectura,codi_base');
  const where = encodeURIComponent(`codi_estacio in(${codis.map((c) => `'${c}'`).join(',')}) AND codi_variable in('30','32','33','35','50') AND data_lectura >= '${desde}' AND data_lectura < '${hasta}'`);
  const filas = await fetchJSON(`${SOCRATA}/${DS_MESURADES}.json?$select=${sel}&$where=${where}&$order=data_lectura&$limit=20000`, {}, 20000);
  const porEstacion = new Map();
  for (const f of filas) porEstacion.set(f.codi_estacio, [...(porEstacion.get(f.codi_estacio) || []), f]);
  return porEstacion;
};

const error = (texto) => ({ ok: false, error: texto });

const consultar = async ({ direccion = '', municipio = '', provincia = '', cp = '', fecha = '' }) => {
  const fechaISO = parseFecha(fecha);
  if (!fechaISO) return error('Falta la fecha del siniestro o no es válida (formato dd/mm/aaaa).');
  const red = esCatalunya(cp, provincia) ? 'XEMA' : 'AEMET';
  if (red === 'AEMET' && !process.env.AEMET_API_KEY) {
    return error('La consulta automática fuera de Cataluña todavía no está activada: falta la clave de AEMET. Adjunta el informe meteorológico a mano.');
  }

  // 1) Dirección -> coordenadas. Si no es la finca exacta, el centro del municipio (o su estación), y se dice.
  const encargo = { direccion, municipio, provincia, cp };
  const finca = direccion ? await geocodificar(encargo, 8000) : null;
  const estaciones = red === 'XEMA' ? await getEstacions() : await estacionesAemet();
  let sinMapa = false;
  const punto = finca?.exacta ? finca : (await centroMunicipio(encargo).catch(() => { sinMapa = true; return null; })) || estaciones.find((s) => s.municipi && mismoMunicipio(municipio, [s.municipi]));
  if (!punto && sinMapa) return error('El buscador de mapas no ha respondido. Vuelve a intentarlo en unos minutos.');
  if (!punto) return error('No se pudo localizar el lugar del siniestro. Revisa el municipio y la provincia en los Datos del Encargo.');

  // 2) Estaciones por cercanía y sus medidas del día
  const cercanas = estaciones
    .map((s) => ({ ...s, dist: haversineKm(punto.lat, punto.lng, s.lat, s.lng) }))
    .filter((s) => s.dist <= DISTANCIA_MAXIMA_KM)
    .sort((a, b) => a.dist - b.dist);
  let leer;
  if (red === 'XEMA') {
    const dia = diaEnUTC(fechaISO);
    cercanas.splice(12);
    const lecturas = cercanas.length ? await lecturasXEMA(cercanas.map((s) => s.codi), dia) : new Map();
    leer = (s) => resumirXEMA(lecturas.get(s.codi), dia);
  } else {
    const filas = await climatologiasAemet(fechaISO);
    leer = (s) => resumirAEMET(filas.get(s.codi), fechaISO);
  }
  const hallado = await reunirMedidas(cercanas, leer);
  if (!hallado) {
    return error(`Ninguna estación a menos de ${DISTANCIA_MAXIMA_KM} km tiene los datos completos del ${fecha}. ${red === 'AEMET' ? 'AEMET los publica unos 4 días después.' : 'Si la fecha es muy reciente, vuelve a intentarlo más adelante.'}`);
  }

  const { estacion, medidas } = hallado;
  return {
    ok: true,
    red,
    estacio: estacion.nom,
    codiEstacio: estacion.codi,
    municipiEstacio: estacion.municipi,
    comarca: estacion.comarca,
    distanciaKm: Math.round(estacion.dist * 10) / 10,
    distanciaAprox: !finca?.exacta,
    fecha,
    ...medidas,
    imagen: await capturaMapa(estacion.lat, estacion.lng, punto.lat, punto.lng),
    fuente: fuenteMeteo({ red }),
    consultadoEl: new Date().toISOString().slice(0, 10),
  };
};

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'Method not allowed' });
  try {
    return res.status(200).json(await consultar(req.body || {}));
  } catch (err) {
    console.error('[meteocat] Exception:', err.message);
    return res.status(200).json(error('El servicio meteorológico no ha respondido. Vuelve a intentarlo en unos minutos.'));
  }
}
