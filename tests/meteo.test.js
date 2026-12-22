// Datos del tiempo del día del siniestro. Lecturas simuladas con el formato de XEMA y AEMET.
import { describe, it, expect, vi, afterEach } from "vitest";
import { diaEnUTC, resumirXEMA, resumirAEMET, gradosAemet, reunirMedidas, meteoSupera, columnasMeteo, avisoMeteo, datosParaRedactar } from "../lib/dominio/meteo.js";
import { elegirMunicipio } from "../lib/dominio/direcciones.js";
import handler from "../pages/api/meteocat.js";

const VERANO = diaEnUTC("2026-07-10");
const media = (i) => new Date(Date.parse(`${VERANO.desde}Z`) + i * 1800e3).toISOString().slice(0, 23);
const serie = (cod, valor, n = 48) => Array.from({ length: n }, (_, i) => ({ codi_variable: cod, data_lectura: media(i), valor_lectura: String(typeof valor === "function" ? valor(i) : valor), codi_base: "SH" }));

describe("día español en hora universal", () => {
  it("verano, invierno y cambio de hora", () => {
    expect(VERANO).toEqual({ desde: "2026-07-09T22:00:00", hasta: "2026-07-10T22:00:00" });
    expect(diaEnUTC("2026-12-10")).toEqual({ desde: "2026-12-09T23:00:00", hasta: "2026-12-10T23:00:00" });
    expect(diaEnUTC("2026-03-29")).toEqual({ desde: "2026-03-28T23:00:00", hasta: "2026-03-29T22:00:00" });
  });
});

describe("resumirXEMA", () => {
  it("racha en km/h con su hora española, y lluvia máxima en una hora", () => {
    const r = resumirXEMA([...serie("50", (i) => (i === 20 ? 25 : 5)), ...serie("35", (i) => (i === 10 || i === 11 ? 12.5 : 0))], VERANO);
    expect(r).toMatchObject({ rachaMax: 90, rachaHora: "10:00", precipMaxHoraria: 25, precipTotal: 25 });
  });
  it("usa la hora exacta de la racha si viene", () => {
    const l = serie("50", (i) => (i === 20 ? 25 : 5)); l[20].data_extrem = "2026-07-10T08:17:00.000";
    expect(resumirXEMA(l, VERANO).rachaHora).toBe("10:17");
  });
  it("lo que la estación no mide es null, nunca 0", () => {
    expect(resumirXEMA(serie("35", 0), VERANO)).toMatchObject({ rachaMax: null, vientoMedioMax: null, precipMaxHoraria: 0 });
    expect(resumirXEMA(serie("50", 5), VERANO)).toMatchObject({ rachaMax: 18, precipTotal: null, precipMaxHoraria: null });
    expect(resumirXEMA(undefined, VERANO).rachaMax).toBeNull();
  });
  it("con medio día de lecturas no da el día por medido", () => {
    expect(resumirXEMA(serie("50", 5, 24), VERANO).rachaMax).toBeNull();
  });
});

describe("resumirAEMET", () => {
  const f = (fecha, x) => ({ fecha, indicativo: "0000X", ...x });
  it("lee comas, «Ip» y «Acum», y pasa la racha a km/h", () => {
    const r = resumirAEMET([f("2026-07-09", { prec: "Ip" }), f("2026-07-10", { racha: "25,0", prec: "12,4", tmax: "30,1", hrMax: "80" }), f("2026-07-11", { prec: "3,0" })], "2026-07-10");
    expect(r).toMatchObject({ rachaMax: 90, precipTotal: 12.4, precipMaxHoraria: null, precipTope: 15.4, tempMax: 30.1, humitatMax: 80 });
    expect(resumirAEMET([f("2026-07-10", { prec: "Acum" })], "2026-07-10")).toMatchObject({ rachaMax: null, precipTotal: null, precipTope: null });
  });
  it("coordenadas en grados, minutos y segundos", () => {
    expect(gradosAemet("403000N")).toBe(40.5);
    expect(gradosAemet("034500W")).toBe(-3.75);
    expect(gradosAemet("")).toBeNaN();
  });
});

describe("reunirMedidas", () => {
  const E1 = { nom: "Uno", dist: 2 }, E2 = { nom: "Dos", dist: 7.04 };
  it("si la más cercana no mide viento, lo toma de la siguiente y dice de cuál", async () => {
    const r = await reunirMedidas([E1, E2], (e) => resumirXEMA(e === E1 ? serie("35", 1) : [...serie("50", 25), ...serie("35", 9)], VERANO));
    expect(r.estacion).toBe(E1);
    expect(r.medidas).toMatchObject({ rachaMax: 90, rachaEstacio: "Dos", rachaDistancia: 7, precipMaxHoraria: 2, tieneVent: true });
    expect(r.medidas.precipEstacio).toBeUndefined();
  });
  it("sin ninguna medida devuelve null", async () => {
    expect(await reunirMedidas([E1, E2], () => null)).toBeNull();
  });
});

describe("meteoSupera", () => {
  const POLIZA = { causa: "Viento y lluvia", umbralViento: "80", umbralLluvia: "40" };
  const label = (m, enc = POLIZA) => meteoSupera(m, enc).label;
  it("con datos: sí o no, como siempre", () => {
    expect(label({ rachaMax: 90, precipMaxHoraria: 41 })).toBe("Sí (viento y lluvia)");
    expect(label({ rachaMax: 90, precipMaxHoraria: 3 })).toBe("Sí (viento)");
    expect(label({ rachaMax: 59, precipMaxHoraria: 4.1 })).toBe("No");
    expect(label({ rachaMax: 90, precipMaxHoraria: 3 }, { ...POLIZA, causa: "Lluvia" })).toBe("No");
    expect(label({ rachaMax: 90, precipMaxHoraria: 3 }, {})).toBe("—");
  });
  it("sin dato no dice «No»", () => {
    expect(label({ rachaMax: null, precipMaxHoraria: 3 })).toBe("Sin datos de viento");
    expect(label({ rachaMax: 10, precipMaxHoraria: null, precipTope: 60 })).toBe("Sin datos de lluvia por hora");
    // Consultas ya guardadas, con el 0 que ponía la versión anterior
    expect(label({ rachaMax: 0, tieneVent: false, precipMaxHoraria: 3, tienePrecip: true })).toBe("Sin datos de viento");
  });
  it("si en tres días llovió menos que el umbral, en una hora tampoco se superó", () => {
    expect(label({ rachaMax: 10, precipMaxHoraria: null, precipTope: 39.9 })).toBe("No");
    expect(label({ rachaMax: 10, precipMaxHoraria: null, precipTope: 40 })).toBe("Sin datos de lluvia por hora");
  });
  it("tabla, aviso y datos para la IA no muestran ceros inventados", () => {
    const m = { red: "AEMET", estacio: "Uno", distanciaKm: 3, rachaMax: null, precipMaxHoraria: null, precipTotal: 55, precipTope: 60, tieneVent: false, tienePrecip: true, fecha: "10/07/2026" };
    const cols = Object.fromEntries(columnasMeteo(m, POLIZA));
    expect(cols["Racha máx. diaria"]).toBe("—");
    expect(cols["Precip. del día"]).toBe("55 l/m²");
    expect(avisoMeteo(m, POLIZA)).toContain("certificado oficial");
    const datos = datosParaRedactar(m, POLIZA);
    expect(datos).toContain("VIENTO: sin datos");
    expect(datos).not.toMatch(/\b0 km\/h|null|undefined/);
    expect(avisoMeteo({ rachaMax: 90, precipMaxHoraria: 1 }, POLIZA)).toBe("");
  });
});

describe("elegirMunicipio", () => {
  const c = (x) => ({ lat: 41.98, lng: 2.82, municipios: ["Girona"], provincia: "Girona", poblacion: true, ...x });
  it("acepta el nombre en castellano de la provincia y rechaza otro municipio o provincia", () => {
    expect(elegirMunicipio({ municipio: "GIRONA", provincia: "GERONA" }, [c()])).toEqual({ lat: 41.98, lng: 2.82 });
    expect(elegirMunicipio({ municipio: "Madrid", provincia: "Madrid" }, [c({ municipios: ["Madrid"], provincia: "Comunidad de Madrid" })])).not.toBeNull();
    expect(elegirMunicipio({ municipio: "Vielha", provincia: "Lérida" }, [c({ municipios: ["Viella Mitg Arán", "Vielha"], provincia: "Lérida" })])).not.toBeNull();
    expect(elegirMunicipio({ municipio: "Olot", provincia: "Girona" }, [c()])).toBeNull();
    expect(elegirMunicipio({ municipio: "Girona", provincia: "Madrid" }, [c()])).toBeNull();
    expect(elegirMunicipio({ municipio: "Girona", provincia: "" }, [c(), c({ lat: 43 })])).toBeNull();
  });
});

describe("api/meteocat", () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });
  const llamar = async (body, rutas) => {
    const urls = [];
    vi.stubGlobal("fetch", vi.fn(async (u) => {
      urls.push(String(u)); const k = Object.keys(rutas).find((x) => String(u).includes(x));
      if (!k) throw new Error("sin respuesta");
      return { ok: true, headers: { get: () => "" }, json: async () => rutas[k], arrayBuffer: async () => new TextEncoder().encode(JSON.stringify(rutas[k])) };
    }));
    let salida; const res = { status: () => res, json: (j) => { salida = j; return res; } };
    await handler({ method: "POST", body }, res);
    return { ...salida, urls };
  };
  const lugar = (city, province, lat, lon) => [{ lat, lon, addresstype: "city", address: { city, province } }];
  const MADRID = { municipio: "Madrid", provincia: "Madrid", cp: "28014", fecha: "10/07/2026" };

  it("fuera de Cataluña sin clave de AEMET, lo dice y no consulta nada", async () => {
    vi.stubEnv("AEMET_API_KEY", "");
    const r = await llamar(MADRID, {});
    expect(r.ok).toBe(false); expect(r.error).toContain("AEMET"); expect(r.urls).toEqual([]);
  });
  it("fuera de Cataluña con clave, usa la estación de AEMET más cercana", async () => {
    vi.stubEnv("AEMET_API_KEY", "clave-de-prueba");
    const r = await llamar(MADRID, {
      nominatim: lugar("Madrid", "Madrid", "40.41", "-3.70"),
      inventarioestaciones: { estado: 200, datos: "https://ejemplo/inventario" }, "ejemplo/inventario": [{ indicativo: "A", nombre: "CERCA", provincia: "MADRID", latitud: "402442N", longitud: "034200W" }, { indicativo: "B", nombre: "LEJOS", provincia: "SEVILLA", latitud: "372000N", longitud: "055900W" }],
      "diarios/datos": { estado: 200, datos: "https://ejemplo/diarios" }, "ejemplo/diarios": ["2026-07-09", "2026-07-10", "2026-07-11"].flatMap((fecha) => [{ fecha, indicativo: "A", racha: "20,0", prec: "1,0" }, { fecha, indicativo: "B", racha: "40,0", prec: "9,0" }]),
    });
    expect(r).toMatchObject({ ok: true, red: "AEMET", estacio: "CERCA", rachaMax: 72, precipTope: 3, distanciaAprox: true });
  });
  it("si el mapa devuelve otro municipio, no consulta ninguna estación", async () => {
    const r = await llamar({ municipio: "Girona", provincia: "Girona", cp: "17001", fecha: "10/07/2026" }, { nominatim: lugar("Madrid", "Madrid", "40.41", "-3.70"), "yqwd-vj5e": [{ codi_estacio: "AA", nom_estacio: "Olot", nom_municipi: "Olot", latitud: "42.1", longitud: "2.4" }] });
    expect(r.ok).toBe(false); expect(r.error).toContain("municipio");
    expect(r.urls.some((u) => u.includes("nzvn-apee"))).toBe(false);
  });
});
