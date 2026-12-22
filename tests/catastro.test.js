// Lectura de las respuestas del Catastro. Los XML son simulados (no son de un expediente real)
// y siguen la estructura documentada de la Sede Electrónica.
import { describe, it, expect } from "vitest";
import { normalizarRC, parsearRCCOOR, parsearCPMRC, parsearDNPRC, avisoSinDatos } from "../lib/dominio/catastro.js";

const unidad = (sfc, ant, luso) =>
  `<bi><debi><luso>${luso}</luso><sfc>${sfc}</sfc><ant>${ant}</ant></debi></bi>`;

describe("normalizarRC", () => {
  it("acepta 14 y 20 caracteres, con espacios, guiones y minúsculas", () => {
    expect(normalizarRC("0731107eg1303s")).toBe("0731107EG1303S");
    expect(normalizarRC(" 0731107EG1303S 0001UG ")).toBe("0731107EG1303S0001UG");
    expect(normalizarRC("0731107EG1303S-0001-UG")).toBe("0731107EG1303S0001UG");
  });
  it("rechaza lo que no es una referencia", () => {
    expect(normalizarRC("")).toBe("");
    expect(normalizarRC(null)).toBe("");
    expect(normalizarRC("12345")).toBe("");
    expect(normalizarRC("0731107EG1303S0001")).toBe("");
  });
});

describe("parsearRCCOOR", () => {
  it("une pc1 y pc2", () => {
    expect(parsearRCCOOR("<pc><pc1>0731107</pc1><pc2>EG1303S</pc2></pc>")).toEqual({ ok: true, refCatastral: "0731107EG1303S" });
  });
  it("devuelve el motivo del Catastro si no hay parcela", () => {
    const r = parsearRCCOOR("<lerr><err><cod>43</cod><des>NO HAY DATOS</des></err></lerr>");
    expect(r.ok).toBe(false);
    expect(r.error).toBe("NO HAY DATOS");
  });
});

describe("parsearCPMRC", () => {
  it("lee las coordenadas del centro", () => {
    expect(parsearCPMRC("<coord><geo><xcen>2.1774</xcen><ycen>41.3825</ycen></geo></coord>")).toEqual({ ok: true, lng: 2.1774, lat: 41.3825 });
  });
  it("falla sin coordenadas", () => expect(parsearCPMRC("<x/>").ok).toBe(false));
});

describe("parsearDNPRC", () => {
  it("un solo inmueble: superficie, año, uso y dirección", () => {
    const r = parsearDNPRC(`<consulta_dnp><ldt>CL FALSA 1 Es:1 Pl:01 Pt:A</ldt>${unidad(94, 1987, "Residencial")}</consulta_dnp>`);
    expect(r).toMatchObject({ ok: true, varias: false, superficie: 94, anoConstruccion: 1987, uso: "Residencial", direccionCatastral: "CL FALSA 1 Es:1 Pl:01 Pt:A" });
  });
  it("varios inmuebles: no elige ni suma, avisa", () => {
    const r = parsearDNPRC(`<c>${unidad(80, 1990, "Residencial")}${unidad(120, 1990, "Comercial")}</c>`);
    expect(r).toMatchObject({ ok: true, varias: true, unidades: 2, superficie: null, anoConstruccion: null, uso: null });
  });
  it("año que no es un año se descarta", () => {
    expect(parsearDNPRC(`<c>${unidad(50, 0, "Residencial")}</c>`).anoConstruccion).toBeNull();
  });
  it("sin datos devuelve el error del Catastro", () => {
    const r = parsearDNPRC("<lerr><err><des>LA REFERENCIA NO EXISTE</des></err></lerr>");
    expect(r).toEqual({ ok: false, error: "LA REFERENCIA NO EXISTE" });
  });
});

describe("avisoSinDatos", () => {
  it("no avisa si han llegado los datos", () => {
    expect(avisoSinDatos({ ok: true, superficie: 90 })).toBeNull();
  });
  it("distingue un Catastro que no responde de una referencia sin datos", () => {
    expect(avisoSinDatos({ ok: false, sinRespuesta: true })).toContain("no responde");
    const r = avisoSinDatos({ ok: false, error: "LA REFERENCIA CATASTRAL NO EXISTE" });
    expect(r).toContain("LA REFERENCIA CATASTRAL NO EXISTE");
    expect(r).not.toContain("no responde");
  });
});
