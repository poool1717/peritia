// Búsqueda de direcciones en el mapa (Nominatim y Photon, sobre OpenStreetMap). Solo para el servidor.
// Qué resultado vale lo decide lib/dominio/direcciones.js.
import { prepararBusqueda, elegirFinca, elegirMunicipio } from '../dominio/direcciones.js';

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
    municipios: [a.city, a.town, a.village, a.municipality, ...Object.values(r.namedetails || {})], provincia: a.province || '',
    poblacion: ['city', 'town', 'village', 'municipality'].includes(r.addresstype),
  };
};
const dePhoton = (f) => {
  const p = f.properties || {}, [lng, lat] = f.geometry?.coordinates || [];
  return { lat, lng, cp: p.postcode || '', numero: p.housenumber || '', calle: p.street || '', municipios: [p.city] };
};

const nominatim = (q) => async () => {
  const r = await fetchJSON(`https://nominatim.openstreetmap.org/search?${new URLSearchParams({ format: 'jsonv2', limit: '10', addressdetails: '1', countrycodes: 'es', 'accept-language': 'es', ...q })}`);
  return Array.isArray(r) ? r.map(deNominatim) : [];
};

// `exacta`: es la finca pedida (misma calle, número y municipio), no otra parecida.
// Los buscadores devuelven a veces el mismo número de otra calle u otro pueblo:
// elegirFinca (lib/dominio/direcciones.js) lo comprueba. Se para en cuanto aparece.
export const geocodificar = async (encargo, msTotal = 18000) => {
  const b = prepararBusqueda(encargo);
  if (!b.nombre) return null;
  const calle = [b.via, b.numero].filter(Boolean).join(' ');
  const texto = [calle, b.cp, b.municipio, b.provincia].filter(Boolean).join(', ');
  const busquedas = [
    ...(b.municipio && b.numero ? b.vias.map((via) => nominatim({ street: `${b.numero} ${via}`, city: b.municipio })) : []),
    nominatim({ q: `${texto}, España` }),
    async () => ((await fetchJSON(`https://photon.komoot.io/api/?limit=10&lang=default&q=${encodeURIComponent(texto)}`))?.features || []).map(dePhoton),
  ];
  let aproximado = null;
  const limite = Date.now() + msTotal; // no se empieza otra búsqueda pasado este tiempo; cada una puede gastar 9 s
  for (const buscar of busquedas) {
    if (Date.now() > limite) break;
    const candidatos = (await buscar().catch(() => [])).filter((c) => Number.isFinite(c.lat) && Number.isFinite(c.lng));
    const finca = elegirFinca(b, candidatos);
    if (finca) return { ...finca, exacta: true };
    if (!aproximado && candidatos[0]) aproximado = { lat: candidatos[0].lat, lng: candidatos[0].lng, exacta: false };
  }
  return aproximado;
};

// Centro del municipio, comprobando que es el del encargo y no otro del mismo nombre.
// Falla si el mapa no contesta, para no confundirlo con un municipio mal escrito.
export const centroMunicipio = async (encargo) => {
  const b = prepararBusqueda(encargo);
  if (!b.municipio) return null;
  // namedetails trae el nombre en todas las lenguas: «Vielha» figura como «Viella Mitg Arán».
  const buscar = nominatim({ q: [b.municipio, b.provincia, 'España'].filter(Boolean).join(', '), namedetails: '1' });
  // Nominatim rechaza a veces peticiones seguidas: se insiste una vez.
  const candidatos = await buscar().catch(() => new Promise((ok) => setTimeout(ok, 1200)).then(buscar));
  return elegirMunicipio(b, candidatos.filter((c) => Number.isFinite(c.lat) && Number.isFinite(c.lng)));
};
