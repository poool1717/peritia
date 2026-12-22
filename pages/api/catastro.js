// Localiza en el mapa la dirección del encargo (Nominatim / Photon, mismo patrón que
// pages/api/meteocat.js). La consulta al Catastro la hace el navegador del perito
// (lib/dominio/catastro.js): el Catastro corta las conexiones de este servidor.

export const config = { api: { bodyParser: { sizeLimit: '1mb' } }, maxDuration: 30 };

const fetchJSON = async (url, ms = 12000) => {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    const r = await fetch(url, { signal: ctrl.signal, headers: { 'User-Agent': 'PeritIA/1.0 (informes periciales)' } });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return await r.json();
  } finally { clearTimeout(t); }
};

// `exacta`: el punto es el del número de la calle, no el de la calle o el municipio.
const geocodificar = async (q) => {
  const nom = await fetchJSON(
    `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=es&q=${encodeURIComponent(q)}`
  ).catch(() => null);
  if (Array.isArray(nom) && nom.length && nom[0].lat) {
    return { lat: parseFloat(nom[0].lat), lng: parseFloat(nom[0].lon), exacta: nom[0].place_rank >= 30 };
  }
  const ph = await fetchJSON(
    `https://photon.komoot.io/api/?limit=1&lang=default&q=${encodeURIComponent(q)}`
  ).catch(() => null);
  const f = ph?.features?.[0], c = f?.geometry?.coordinates;
  if (Array.isArray(c) && c.length === 2) return { lat: c[1], lng: c[0], exacta: !!f.properties?.housenumber };
  return null;
};

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'Method not allowed' });
  try {
    const { direccion = '', municipio = '', provincia = '', cp = '' } = req.body || {};
    const punto = direccion
      ? await geocodificar([direccion, cp, municipio, provincia].filter(Boolean).join(', ') + ', España')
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
