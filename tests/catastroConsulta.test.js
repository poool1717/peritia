// Consulta completa al Catastro (desde el navegador). Red simulada; referencia y direcciones ficticias.
import { describe, it, expect, vi, afterEach } from "vitest";
import { consultarInmueble, urlMapa } from "../lib/dominio/catastro.js";
import handler from "../pages/api/catastro.js";

const RC = "0731107EG1303S0001UG";
const DATOS = "<bi><ldt>CL FICTICIA 1</ldt><luso>Residencial</luso><sfc>90</sfc><ant>1985</ant></bi>";
const PUNTO = { ok: true, lat: 41.1, lng: 1.2, exacta: true };
// `textos`: qué contesta cada servicio; lo que no está, no responde.
const consulta = (encargo, { textos = {}, imagen = null, punto = PUNTO } = {}) => {
  const urls = [];
  const leer = async (u) => { urls.push(u); const k = Object.keys(textos).find((c) => u.includes(c)); if (!k) throw new Error("sin respuesta"); return textos[k]; };
  const leerImagen = async (u) => { urls.push(u); if (!imagen) throw new Error("sin mapa"); return imagen; };
  return consultarInmueble(encargo, { leer, leerImagen, geocodificar: async () => punto }).then((r) => ({ ...r, urls }));
};
const DIR = { direccion: "Calle Ficticia 1", municipio: "Tarragona" };

describe("consulta al Catastro", () => {
  it("con referencia y el Catastro caído, devuelve error y remite a la consulta manual", async () => {
    const r = await consulta({ refCatastral: RC });
    expect(r.ok).toBe(false);
    expect(r.error).toContain("no responde");
    expect(r.error).toContain("a mano");
  });
  it("con dirección, si solo falla la consulta de datos, conserva la referencia y lo avisa", async () => {
    const r = await consulta(DIR, { textos: { RCCOOR: "<pc1>0731107</pc1><pc2>EG1303S</pc2>" } });
    expect(r.ok).toBe(true);
    expect(r.refCatastral).toBe("0731107EG1303S");
    expect(r.aviso).toContain("no responde");
  });
  it("con datos, no hay aviso", async () => {
    const r = await consulta({ refCatastral: RC }, { textos: { DNPRC: DATOS } });
    expect(r.ok).toBe(true);
    expect(r.aviso).toBeNull();
    expect(r.superficie).toBe(90);
    expect(r.direccionCatastral).toBe("CL FICTICIA 1");
  });
  it("con referencia, trae el mapa centrado en su parcela", async () => {
    const r = await consulta({ refCatastral: RC }, { textos: { DNPRC: DATOS, CPMRC: "<xcen>1.2</xcen><ycen>41.1</ycen>" }, imagen: "data:image/png;base64,AA" });
    expect(r.imagen).toBe("data:image/png;base64,AA");
    expect(r.urls).toContain(urlMapa({ lat: 41.1, lng: 1.2 }));
  });
  it("si no se encuentra el número exacto, no consulta los datos de otra finca", async () => {
    const r = await consulta(DIR, { textos: { RCCOOR: "<pc1>0731107</pc1><pc2>EG1303S</pc2>", DNPRC: DATOS }, punto: { ...PUNTO, exacta: false } });
    expect(r.ok).toBe(false);
    expect(r.error).toContain("referencia catastral");
    expect(r.urls).toEqual([]);
  });
  it("varios inmuebles en una lista sin superficies: avisa y no rellena", async () => {
    const lista = "<control><cudnp>2</cudnp></control><lrcdnp><rcdnp><rc><car>0001</car></rc></rcdnp><rcdnp><rc><car>0002</car></rc></rcdnp></lrcdnp>";
    const r = await consulta({ refCatastral: RC.slice(0, 14) }, { textos: { DNPRC: lista } });
    expect(r).toMatchObject({ ok: true, varias: true, unidades: 2, superficie: null, anoConstruccion: null });
  });
});

describe("mapa de la parcela", () => {
  it("usa WMS 1.1.1 con srs y el recuadro en orden longitud, latitud, sin deformar", () => {
    const q = new URL(urlMapa({ lat: 41.4, lng: 2.17 })).searchParams;
    expect([q.get("version"), q.get("srs"), q.get("crs")]).toEqual(["1.1.1", "EPSG:4326", null]);
    const [x0, y0, x1, y1] = q.get("bbox").split(",").map(Number);
    expect(x0).toBeLessThan(2.17); expect(x1).toBeGreaterThan(2.17);
    expect(y0).toBeLessThan(41.4); expect(y1).toBeGreaterThan(41.4);
    expect(((x1 - x0) * Math.cos((41.4 * Math.PI) / 180)) / (y1 - y0)).toBeCloseTo(900 / 650, 2);
  });
});

describe("api/catastro: buscar la dirección", () => {
  afterEach(() => vi.unstubAllGlobals());
  const llamar = async (body, respuesta) => {
    vi.stubGlobal("fetch", vi.fn(async (u) => ({ ok: true, json: async () => respuesta(String(u)) })));
    let salida;
    const res = { status: () => res, json: (j) => { salida = j; return res; } };
    await handler({ method: "POST", body }, res);
    return salida;
  };
  it("distingue el número exacto de la calle", async () => {
    const n = (rango) => () => [{ lat: "41.1", lon: "1.2", place_rank: rango, address: { road: "Calle Ficticia", city: "Tarragona", ...(rango >= 30 && { house_number: "1" }) } }];
    expect(await llamar(DIR, n(30))).toEqual(PUNTO);
    expect((await llamar(DIR, n(26))).exacta).toBe(false);
  });
  it("no da por buena otra calle ni otro municipio con el mismo número", async () => {
    const r = (address) => () => [{ lat: "41.1", lon: "1.2", place_rank: 30, address: { road: "Calle Ficticia", house_number: "1", city: "Tarragona", ...address } }];
    expect((await llamar(DIR, r({}))).exacta).toBe(true);
    expect((await llamar(DIR, r({ road: "Avenida Ficticia" }))).exacta).toBe(false);
    expect((await llamar(DIR, r({ city: "Reus" }))).exacta).toBe(false);
    expect((await llamar(DIR, r({ house_number: "11" }))).exacta).toBe(false);
  });
  it("busca sin el piso y sin abreviaturas", async () => {
    const urls = [];
    await llamar({ direccion: "CL FICTICIA 1 3º A", municipio: "Tarragona" }, (u) => { urls.push(decodeURIComponent(u).replace(/\+/g, " ")); return []; });
    expect(urls[0]).toContain("street=1 Calle FICTICIA");
    expect(urls.join()).not.toContain("3º");
  });
  it("si no encuentra la calle, no usa el centro del municipio", async () => {
    const r = await llamar(DIR, (u) => (u.includes("nominatim") ? [] : { features: [] }));
    expect(r.ok).toBe(false);
    expect((await llamar({ municipio: "Tarragona" }, () => [{ lat: "41", lon: "1", place_rank: 16 }])).ok).toBe(false);
  });
});
