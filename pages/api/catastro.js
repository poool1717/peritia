// Localiza en el mapa la dirección del encargo (Nominatim / Photon, mismo patrón que
// pages/api/meteocat.js). La consulta al Catastro la hace el navegador del perito
// (lib/dominio/catastro.js): el Catastro corta las conexiones de este servidor.

import { geocodificar } from '../../lib/servidor/geocodificar.js';

export const config = { api: { bodyParser: { sizeLimit: '1mb' } }, maxDuration: 30 };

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
