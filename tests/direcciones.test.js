// Direcciones del encargo tal como llegan en las pólizas. Calles públicas o ficticias.
import { describe, it, expect } from "vitest";
import { leerDireccion, prepararBusqueda, elegirFinca } from "../lib/dominio/direcciones.js";

describe("leerDireccion", () => {
  it.each([
    ["CL ALCALA 48 3º A", "Calle", "ALCALA", "48", "3º A"],
    ["C/ Alcalá, nº 48, 3-A", "Calle", "Alcalá", "48", "3-A"],
    ["Avda. 8 de Marzo, 5, 2º", "Avenida", "8 de Marzo", "5", "2º"],
    ["Calle 2 de Mayo 14", "Calle", "2 de Mayo", "14", ""],
    ["PZ MAYOR 0001", "Plaza", "MAYOR", "1", ""],
    ["CL SERRANO 48B 1 IZQ", "Calle", "SERRANO", "48B", "1 IZQ"],
    ["Calle Ficticia 12 bis, bajo", "Calle", "Ficticia", "12 bis", "bajo"],
    ["Calle Alcalá 48, 28014 Madrid", "Calle", "Alcalá", "48", ""],
    ["Carrer d'Aragó, 255", "Calle", "d'Aragó", "255", ""],
  ])("%s", (texto, tipo, nombre, numero, piso) => {
    expect(leerDireccion(texto)).toEqual({ tipo, nombre, numero, piso });
  });
  it.each(["CL ALCALA S/N", "Ctra N-340 km 12", "Calle Mayor, 3º A", "", null])("sin número de finca: %s", (t) => {
    expect(leerDireccion(t).numero).toBe("");
  });
});

describe("prepararBusqueda", () => {
  it("saca código postal y municipio de la dirección si no están en sus casillas", () => {
    expect(prepararBusqueda({ direccion: "CL ALCALA 48 3º A, 28014 Madrid (Madrid)" })).toMatchObject({ via: "Calle ALCALA", cp: "28014", municipio: "Madrid" });
    expect(prepararBusqueda({ direccion: "CL ALCALA 48, 28014 Madrid", municipio: "Getafe", cp: "28901" })).toMatchObject({ cp: "28901", municipio: "Getafe" });
  });
});

describe("elegirFinca", () => {
  const finca = (x) => ({ lat: 40.4, lng: -3.7, calle: "Calle de Alcalá", numero: "48", municipios: ["Madrid"], cp: "28014", ...x });
  const elegir = (direccion, candidatos, mas = { municipio: "Madrid" }) => elegirFinca(prepararBusqueda({ direccion, ...mas }), candidatos);

  it("reconoce la misma calle con otra escritura", () => {
    expect(elegir("CL ALCALA 48 3º A", [finca()])).toEqual({ lat: 40.4, lng: -3.7 });
    expect(elegir("C/ Sta. María 48", [finca({ calle: "Carrer de Santa Maria" })])).not.toBeNull();
    expect(elegir("ALCALA 48", [finca({ numero: "48-50" })])).not.toBeNull();
    expect(elegir("PS ALCALA 48", [finca({ calle: "Passeig d'Alcalá (lateral mar)" })])).not.toBeNull();
  });
  it("rechaza otro número, otra calle, otro tipo de vía u otro municipio", () => {
    expect(elegir("CL ALCALA 48", [finca({ numero: "148" })])).toBeNull();
    expect(elegir("CL ALCALA 48", [finca({ numero: "48B" })])).toBeNull();
    expect(elegir("CL ALCALA 48", [finca({ calle: "Calle de Alcalá de Guadaíra" })])).toBeNull();
    expect(elegir("CL ALCALA 48", [finca({ calle: "Plaza de Alcalá" })])).toBeNull();
    expect(elegir("ALCALA 48", [finca({ calle: "Plaza de Alcalá" })])).toBeNull();
    expect(elegir("CL ALCALA 48", [finca({ municipios: ["Villajoyosa"] })])).toBeNull();
  });
  it("salta el resultado equivocado aunque venga primero", () => {
    expect(elegir("CL ALCALA 48", [finca({ lat: 38.5, municipios: ["Villajoyosa"] }), finca()])).toEqual({ lat: 40.4, lng: -3.7 });
  });
  it("con dos fincas posibles no elige; el código postal deshace la duda", () => {
    const dos = [finca(), finca({ lat: 40.5, cp: "28050" })];
    expect(elegir("CL ALCALA 48", dos)).toBeNull();
    expect(elegir("CL ALCALA 48", dos, { municipio: "Madrid", cp: "28050" })).toEqual({ lat: 40.5, lng: -3.7 });
  });
  it("sin municipio ni código postal, o sin número, no elige", () => {
    expect(elegir("CL ALCALA 48", [finca()], {})).toBeNull();
    expect(elegir("CL ALCALA S/N", [finca()])).toBeNull();
  });
});
