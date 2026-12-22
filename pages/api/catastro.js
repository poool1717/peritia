// Localiza en el mapa la dirección del encargo (Nominatim / Photon, mismo patrón que
// pages/api/meteocat.js). La consulta al Catastro la hace el navegador del perito
// (lib/dominio/catastro.js): el Catastro corta las conexiones de este servidor.

import { prepararBusqueda, elegirFinca } from '../../lib/dominio/direcciones.js';

export const config = { api: { bodyParser: { sizeLimit: '1mb' } }, maxDuration: 30 };

const fetchJSON = async (url, ms = 9000) => {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    const r = await fetch(url, { signal: ctrl.signal, headers: { 'User-Agent': 'PeritIA/1.0 (informes periciales)' } });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return await r.json();
  } finally { clearTimeout(t); }
};

const deNominatim = (r) => {
  const a = r.address || {};
  return {
    lat: parseFloat(r.lat), lng: parseFloat(r.lon), cp: a.postcode || '', numero: a.house_number || '',
    calle: a.road || a.pedestrian || a.square || a.place || '',
    municipios: [a.city, a.town, a.village, a.municipality],
  };
};
const dePhoton = (f) => {
  const p = f.properties || {}, [lng, lat] = f.geometry?.coordinates || [];
  return { lat, lng, cp: p.postcode || '', numero: p.housenumber || '', calle: p.street || '', municipios: [p.city] };
};

// `exacta`: es la finca pedida (misma calle, número y municipio), no otra parecida.
// Los buscadores devuelven a veces el mismo número de otra calle u otro pueblo:
// elegirFinca (lib/dominio/direcciones.js) lo comprueba. Se para en cuanto aparece.
const geocodificar = async (encargo) => {
  const b = prepararBusqueda(encargo);
  if (!b.nombre) return null;
  const calle = [b.via, b.numero].filter(Boolean).join(' ');
  const texto = [calle, b.cp, b.municipio, b.provincia].filter(Boolean).join(', ');
  const nominatim = (q) => async () => {
    const r = await fetchJSON(`https://nominatim.openstreetmap.org/search?${new URLSearchParams({ format: 'jsonv2', limit: '10', addressdetails: '1', countrycodes: 'es', 'accept-language': 'es', ...q })}`);
    return Array.isArray(r) ? r.map(deNominatim) : [];
  };
  const busquedas = [
    ...(b.municipio && b.numero ? b.vias.map((via) => nominatim({ street: `${b.numero} ${via}`, city: b.municipio })) : []),
    nominatim({ q: `${texto}, España` }),
    async () => ((await fetchJSON(`https://photon.komoot.io/api/?limit=10&lang=default&q=${encodeURIComponent(texto)}`))?.features || []).map(dePhoton),
  ];
  let aproximado = null;
  const limite = Date.now() + 18000; // la función tiene 30 s y cada búsqueda puede gastar 9
  for (const buscar of busquedas) {
    if (Date.now() > limite) break;
    const candidatos = (await buscar().catch(() => [])).filter((c) => Number.isFinite(c.lat) && Number.isFinite(c.lng));
    const finca = elegirFinca(b, candidatos);
    if (finca) return { ...finca, exacta: true };
    if (!aproximado && candidatos[0]) aproximado = { lat: candidatos[0].lat, lng: candidatos[0].lng, exacta: false };
  }
  return aproximado;
};

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'Method not allowed' });
  try {
    const { direccion = '', municipio = '', provincia = '', cp = '' } = req.body || {};
    const punto = direccion
      ? await geocodificar({ direccion, municipio, provincia, cp })
      : null;
    if (!punto) {
      return res.status(200).json({ ok: false, error: 'No se pudo localizar la dirección. Revisa el lugar de intervención en Datos del Encargo o escribe la referencia catastral.' });
    }
    return res.status(200).json({ ok: true, ...punto });
  } catch (err) {
    console.error('[catastro] Exception:', err.message);
    return res.status(200).json({ ok: false, error: 'No se pudo localizar la dirección. Escribe la referencia catastral y vuelve a consultar.' });
  }
}
