// Datos meteorológicos del día del siniestro: lectura de las estaciones de la XEMA (Cataluña)
// y de AEMET (resto de España) y comparación con los umbrales de la póliza.
// Lógica pura: sin red, sin React. Regla de base: lo que no se ha medido es `null`, nunca 0.

const r1 = (n) => Math.round(n * 10) / 10;
const KMH = 3.6; // las dos redes dan el viento en m/s

// ── Fecha y hora ────────────────────────────────────────────────────────────
// Las estaciones registran en hora universal; el siniestro ocurre en hora peninsular.
const relojMadrid = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Madrid", dateStyle: "short", timeStyle: "medium" });
const enMadrid = (ms) => relojMadrid.format(new Date(ms)); // «2026-07-10 14:30:00»

const medianocheMadrid = (fechaISO) => {
  const utc = Date.parse(`${fechaISO}T00:00:00Z`);
  return [2, 1, 0].map((h) => utc - h * 3600e3).find((ms) => enMadrid(ms) === `${fechaISO} 00:00:00`) ?? utc;
};
export const sumarDias = (fechaISO, n) => new Date(Date.parse(`${fechaISO}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10);

// Principio (incluido) y fin (excluido) del día español, en hora universal.
export const diaEnUTC = (fechaISO) => ({
  desde: new Date(medianocheMadrid(fechaISO)).toISOString().slice(0, 19),
  hasta: new Date(medianocheMadrid(sumarDias(fechaISO, 1))).toISOString().slice(0, 19),
});
const horaLocal = (utc) => enMadrid(Date.parse(`${String(utc).slice(0, 19)}Z`)).slice(11, 16);

// ── XEMA ────────────────────────────────────────────────────────────────────
// Códigos de variable: 30 viento medio a 10 m · 50 racha máxima a 10 m · 35 lluvia · 32 temperatura · 33 humedad
const XEMA = { mitja: "30", ratxa: "50", precip: "35", temp: "32", humitat: "33" };
// Meteocat da por representativo un valor diario con más del 70 % de los datos.
const MINIMO_LECTURAS = 0.7;

// Resumen del día de una estación. `lecturas`: filas de nzvn-apee del día, en hora universal.
export const resumirXEMA = (lecturas, { desde, hasta }) => {
  const horas = (Date.parse(`${hasta}Z`) - Date.parse(`${desde}Z`)) / 3600e3;
  const de = (cod) => (lecturas || [])
    .filter((l) => String(l.codi_variable) === cod && Number.isFinite(parseFloat(l.valor_lectura)))
    .map((l) => ({ valor: parseFloat(l.valor_lectura), hora: l.data_extrem || l.data_lectura, inicio: l.data_lectura, base: l.codi_base }));
  const completa = (l) => l.length > 0 && l.length >= horas * (l[0].base === "HO" ? 1 : 2) * MINIMO_LECTURAS;
  const max = (l) => (l.length ? r1(Math.max(...l.map((x) => x.valor))) : null);

  const ratxa = de(XEMA.ratxa), mitja = de(XEMA.mitja), precip = de(XEMA.precip), temps = de(XEMA.temp);
  const viento = completa(ratxa), lluvia = completa(precip);
  const pico = viento ? ratxa.reduce((a, b) => (b.valor > a.valor ? b : a)) : null;
  const porHora = {};
  for (const p of precip) porHora[p.inicio.slice(0, 13)] = (porHora[p.inicio.slice(0, 13)] || 0) + p.valor;
  return {
    rachaMax: pico ? r1(pico.valor * KMH) : null,
    rachaHora: pico ? horaLocal(pico.hora) : "",
    vientoMedioMax: viento && mitja.length ? r1(Math.max(...mitja.map((x) => x.valor)) * KMH) : null,
    precipTotal: lluvia ? r1(precip.reduce((s, p) => s + p.valor, 0)) : null,
    precipMaxHoraria: lluvia ? r1(Math.max(...Object.values(porHora))) : null,
    tempMax: max(temps),
    tempMin: temps.length ? r1(Math.min(...temps.map((x) => x.valor))) : null,
    humitatMax: max(de(XEMA.humitat)),
  };
};

// ── AEMET ───────────────────────────────────────────────────────────────────
// «12,3» → 12.3 · «Ip» (inapreciable, menos de 0,1 mm) → 0 · «Acum» o vacío → null
const numeroAemet = (t) => {
  if (String(t ?? "").trim() === "Ip") return 0;
  const n = parseFloat(String(t ?? "").replace(",", "."));
  return Number.isFinite(n) ? n : null;
};
// «413515N» (grados, minutos y segundos) → 41.5875
export const gradosAemet = (t) => {
  const m = String(t ?? "").trim().match(/^(\d{1,3})(\d{2})(\d{2})([NSEW])$/i);
  if (!m) return NaN;
  const g = +m[1] + +m[2] / 60 + +m[3] / 3600;
  return /[SW]/i.test(m[4]) ? -g : g;
};

// Resumen de una estación. `filas`: sus climatologías diarias del día anterior, el día y el siguiente.
// AEMET solo publica la lluvia de días pasados por día completo, de 7 a 7 h, no por horas:
// `precipTope` suma los tres días, así que ninguna hora del siniestro pudo llover más.
export const resumirAEMET = (filas, fechaISO) => {
  const dia = (n) => (filas || []).find((f) => f.fecha === sumarDias(fechaISO, n));
  const hoy = dia(0) || {};
  const racha = numeroAemet(hoy.racha);
  const lluvias = [-1, 0, 1].map((n) => numeroAemet(dia(n)?.prec));
  return {
    rachaMax: racha === null ? null : r1(racha * KMH),
    rachaHora: "",
    vientoMedioMax: null,
    precipTotal: lluvias[1],
    precipMaxHoraria: null,
    precipTope: lluvias.includes(null) ? null : r1(lluvias.reduce((a, b) => a + b, 0)),
    tempMax: numeroAemet(hoy.tmax),
    tempMin: numeroAemet(hoy.tmin),
    humitatMax: numeroAemet(hoy.hrMax),
  };
};

// ── Elección de estaciones ──────────────────────────────────────────────────
const tieneViento = (r) => r.rachaMax !== null;
const tieneLluvia = (r) => r.precipMaxHoraria !== null || r.precipTotal !== null;

// La más cercana con viento o lluvia es la principal. Si le falta una de las dos medidas, se toma
// de la siguiente que la tenga y se dice cuál es (`rachaEstacio`, `precipEstacio`).
//   estaciones: [{ nom, dist, ... }] por cercanía · leer(estacion) → resumen o null (puede ser asíncrono)
export const reunirMedidas = async (estaciones, leer) => {
  let principal = null, viento = null, lluvia = null;
  for (const e of estaciones) {
    const r = await leer(e);
    if (!r || (!tieneViento(r) && !tieneLluvia(r))) continue;
    principal ||= { e, r };
    if (!viento && tieneViento(r)) viento = { e, r };
    if (!lluvia && tieneLluvia(r)) lluvia = { e, r };
    if (viento && lluvia) break;
  }
  if (!principal) return null;
  const { rachaMax = null, rachaHora = "", vientoMedioMax = null } = viento?.r || {};
  const { precipTotal = null, precipMaxHoraria = null, precipTope = null } = lluvia?.r || {};
  const otra = (x, clave) => (x && x.e !== principal.e ? { [`${clave}Estacio`]: x.e.nom, [`${clave}Distancia`]: r1(x.e.dist) } : {});
  return {
    estacion: principal.e,
    medidas: {
      ...principal.r, rachaMax, rachaHora, vientoMedioMax, precipTotal, precipMaxHoraria, precipTope,
      tieneVent: !!viento, tienePrecip: !!lluvia, ...otra(viento, "racha"), ...otra(lluvia, "precip"),
    },
  };
};

// ── Umbrales de la póliza ───────────────────────────────────────────────────
// Causas atmosféricas según el encargo, para evaluar solo el umbral que toca.
export const causasMeteo = (enc) => {
  const t = `${enc?.causa || ""} ${enc?.descripcionSiniestro || ""} ${enc?.garantia || ""}`.toLowerCase();
  return {
    viento: /viento|vent\b|r[aá]fag|ratxa|temporal|vendaval/.test(t),
    lluvia: /lluvia|pluja|precipitaci|agua de lluvia|inundaci|tromba/.test(t),
    pedrisco: /pedrisco|granizo|calamarsa/.test(t),
  };
};

// Lo medido. Las consultas antiguas guardaban 0 cuando la estación no medía: ahí manda `tieneVent`/`tienePrecip`.
const rachaDe = (m) => (m?.tieneVent === false ? null : m?.rachaMax ?? null);
const lluviaHoraDe = (m) => (m?.tienePrecip === false ? null : m?.precipMaxHoraria ?? null);

// ¿Lo medido supera los umbrales? Sin dato no se dice «No».
export const meteoSupera = (m, enc) => {
  const c = causasMeteo(enc);
  const alguna = c.viento || c.lluvia || c.pedrisco;
  const uv = parseFloat(enc?.umbralViento) || 0, ul = parseFloat(enc?.umbralLluvia) || 0;
  const evalViento = (alguna ? c.viento : true) && uv > 0;
  const evalLluvia = (alguna ? c.lluvia || c.pedrisco : true) && ul > 0;
  const racha = rachaDe(m), hora = lluviaHoraDe(m);
  const sv = evalViento && racha !== null && racha >= uv;
  const sl = evalLluvia && hora !== null && hora >= ul;
  const faltaViento = evalViento && racha === null;
  // Si en los tres días no llovió ni el umbral, en una hora tampoco.
  const faltaLluvia = evalLluvia && hora === null && !((m?.precipTope ?? Infinity) < ul);
  let label = "—";
  if (evalViento || evalLluvia) {
    if (sv || sl) label = `Sí (${[sv && "viento", sl && "lluvia"].filter(Boolean).join(" y ")})`;
    else if (faltaViento || faltaLluvia) label = `Sin datos de ${[faltaViento && "viento", faltaLluvia && "lluvia por hora"].filter(Boolean).join(" ni ")}`;
    else label = "No";
  }
  return { sv, sl, label, hayUmbral: evalViento || evalLluvia, faltaViento, faltaLluvia };
};

// ── Textos ──────────────────────────────────────────────────────────────────
const conUnidad = (v, u) => (v === null || v === undefined ? "—" : `${v} ${u}`);
const deOtra = (estacion, km) => (estacion ? ` (${estacion}, a ${km} km)` : "");

// Columnas de la tabla: las mismas en pantalla, Word y PDF. [cabecera, valor]
export const columnasMeteo = (m, enc) => {
  const lluvia = lluviaHoraDe(m);
  return [
    ["Estación", m.estacio || "—"],
    ["Dist.", `${m.distanciaAprox ? "aprox. " : ""}${m.distanciaKm} km`],
    ["Temperatura", conUnidad(m.tempMax, "ºC")],
    ["Humedad rel.", conUnidad(m.humitatMax, "%")],
    ["Racha máx. diaria", conUnidad(rachaDe(m), "km/h") + deOtra(m.rachaEstacio, m.rachaDistancia)],
    lluvia === null && m.tienePrecip !== false && (m.precipTotal ?? null) !== null
      ? ["Precip. del día", conUnidad(m.precipTotal, "l/m²") + deOtra(m.precipEstacio, m.precipDistancia)]
      : ["Int. máx. precip.", conUnidad(lluvia, "l/m²·h") + deOtra(m.precipEstacio, m.precipDistancia)],
    ["¿Supera umbral?", meteoSupera(m, enc).label],
  ];
};

export const fuenteMeteo = (m) => (m?.red === "AEMET"
  ? "Agencia Estatal de Meteorología (AEMET). Climatologías diarias; precipitación medida de 7 a 7 h"
  : "Servei Meteorològic de Catalunya — Xarxa d'Estacions Meteorològiques Automàtiques. Datos abiertos de la Generalitat de Catalunya");

// Aviso para el perito cuando falta el dato que decide el umbral.
export const avisoMeteo = (m, enc) => {
  const s = meteoSupera(m, enc);
  const falta = [
    s.faltaViento && "Ninguna estación cercana midió el viento ese día.",
    s.faltaLluvia && (m?.red === "AEMET"
      ? "AEMET no publica la lluvia por horas de días pasados, así que no se puede comparar con el umbral por hora."
      : "Ninguna estación cercana midió la lluvia ese día."),
  ].filter(Boolean);
  return falta.length && !s.sv && !s.sl ? `${falta.join(" ")} Si el umbral es decisivo, pide un certificado oficial.` : "";
};

// Datos para que la IA redacte el párrafo: solo lo medido.
export const datosParaRedactar = (m, enc) => {
  const lluvia = lluviaHoraDe(m), racha = rachaDe(m), s = meteoSupera(m, enc);
  return [
    `ESTACIÓN: ${m.estacio} (${m.municipiEstacio || ""}), a ${m.distanciaKm} km ${m.distanciaAprox ? "del centro del municipio del riesgo (distancia aproximada)" : "del riesgo"}`,
    `FECHA: ${m.fecha}`,
    racha === null ? "VIENTO: sin datos de ninguna estación cercana"
      : `RACHA MÁXIMA DE VIENTO: ${racha} km/h${m.rachaHora ? ` (registrada a las ${m.rachaHora} h)` : ""}${m.rachaEstacio ? `, medida en la estación ${m.rachaEstacio}, a ${m.rachaDistancia} km` : ""}`,
    (m.vientoMedioMax ?? null) !== null && `VIENTO MEDIO MÁXIMO: ${m.vientoMedioMax} km/h`,
    lluvia !== null ? `PRECIPITACIÓN MÁXIMA EN UNA HORA: ${lluvia} l/m²`
      : "PRECIPITACIÓN MÁXIMA EN UNA HORA: sin dato",
    m.tienePrecip !== false && (m.precipTotal ?? null) !== null && `PRECIPITACIÓN TOTAL DEL DÍA: ${m.precipTotal} l/m²${m.precipEstacio ? `, medida en la estación ${m.precipEstacio}, a ${m.precipDistancia} km` : ""}`,
    `UMBRAL VIENTO PÓLIZA: ${enc?.umbralViento || "no especificado"} km/h · UMBRAL LLUVIA PÓLIZA: ${enc?.umbralLluvia || "no especificado"} l/m²/h`,
    `CONCLUSIÓN UMBRALES: ${s.hayUmbral ? s.label : "la póliza no fija umbrales"}`,
    `Fuente: ${m.red === "AEMET" ? "Agencia Estatal de Meteorología" : "Servei Meteorològic de Catalunya, datos abiertos"}.`,
    "Si algo figura «sin dato» o «sin datos», dilo expresamente y no concluyas que no se superó el umbral.",
  ].filter(Boolean).join("\n");
};
