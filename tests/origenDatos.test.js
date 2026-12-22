import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { origenDato, citaContiene, sinBloqueOrigenes, instruccionOrigenes, CAMPOS_ORIGEN_POLIZA } from "../lib/dominio/origenDatos.js";

const enc = (campo, valor, { encargo, poliza, actual = valor } = {}) => ({
  [campo]: actual,
  trazaIA: {
    documentos: { encargo: { nombre: "encargo.pdf", sha256: "a" }, poliza: { nombre: "poliza.pdf", sha256: "b" } },
    propuesta: { [campo]: valor },
    encargoIA: { origenes: encargo ? { [campo]: encargo } : undefined },
    polizaIA: poliza ? { origenes: { [campo]: poliza } } : null,
  },
});

describe("la frase contiene el dato", () => {
  it.each([
    ["franquicia", "150", "con una franquicia de 150 euros por siniestro", true],
    ["franquicia", "150", "con una franquicia de 1.150 euros", false],
    ["capitalContinente", "150000", "Continente ........ 150.000,00 €", true],
    ["capitalContenido", "25000", "Contenido: 25.000.", true],
    ["fechaSiniestro", "03/12/2026", "ocurrido el 3 de diciembre de 2026", true],
    ["fechaSiniestro", "03/12/2026", "Fecha: 3/12/26", true],
    ["fechaSiniestro", "03/12/2026", "Fecha: 13/12/2026", false],
    ["fechaEfecto", "30/06/2021", "Fecha de efecto 2021-06-30", true],
    ["nifAsegurado", "00000000T", "NIF 00.000.000-T", true],
    ["asegurado", "Joan Ejemplo Prueba", "Tomador: EJEMPLO PRUEBA, JOAN", true],
    ["asegurado", "Joan Ejemplo Prueba", "Tomador: Joan Ejemplo", false],
    ["ramo", "Hogar", "", false],
  ])("%s %s en «%s» → %s", (campo, valor, cita, esperado) => {
    expect(citaContiene(campo, valor, cita)).toBe(esperado);
  });
});

describe("origen de un dato", () => {
  const p = { pagina: 4, cita: "Franquicia: 150 euros" }, e = { pagina: 1, cita: "Franquicia 300 €" };
  it("elige el documento cuya frase contiene el valor propuesto", () => {
    expect(origenDato(enc("franquicia", "150", { encargo: e, poliza: p }), "franquicia"))
      .toMatchObject({ documento: "poliza", pagina: 4, estado: "coincide", archivo: { nombre: "poliza.pdf" } });
    expect(origenDato(enc("franquicia", "300", { encargo: e, poliza: p }), "franquicia").documento).toBe("encargo");
  });
  it("si la frase no contiene el dato, pide comprobarlo", () => {
    expect(origenDato(enc("franquicia", "600", { poliza: p }), "franquicia").estado).toBe("comprobar");
  });
  it("si el perito lo ha cambiado, lo dice y conserva lo que leyó la IA", () => {
    expect(origenDato(enc("franquicia", "150", { poliza: p, actual: "200" }), "franquicia")).toMatchObject({ estado: "cambiado", propuesto: "150" });
    // El mismo importe escrito de otra forma no es un cambio.
    expect(origenDato(enc("franquicia", "150", { poliza: p, actual: "150,00" }), "franquicia").estado).toBe("coincide");
  });
  it("sin cita, sin valor, con importe cero o en un expediente antiguo no enseña nada", () => {
    expect(origenDato(enc("franquicia", "150"), "franquicia")).toBeNull();
    expect(origenDato(enc("franquicia", "0", { poliza: p }), "franquicia")).toBeNull();
    expect(origenDato(enc("ramo", "", { encargo: p }), "ramo")).toBeNull();
    expect(origenDato({ franquicia: "150" }, "franquicia")).toBeNull();
    expect(origenDato(undefined, "ramo")).toBeNull();
  });
  it("tolera respuestas mal formadas", () => {
    expect(origenDato(enc("ramo", "Hogar", { encargo: { pagina: "x", cita: "Ramo Hogar" } }), "ramo")).toMatchObject({ pagina: null, estado: "coincide" });
    expect(origenDato(enc("ramo", "Hogar", { encargo: "página 2" }), "ramo")).toBeNull();
  });
});

describe("los orígenes nunca hacen perder los datos", () => {
  it("recupera el JSON si una cita lo rompe o la respuesta se corta", () => {
    const roto = '```json\n{"ramo":"Hogar","franquicia":"150","origenes":{"ramo":{"pagina":1,"cita":"Ramo "Hogar""}}}\n```';
    expect(JSON.parse(sinBloqueOrigenes(roto))).toEqual({ ramo: "Hogar", franquicia: "150" });
    expect(JSON.parse(sinBloqueOrigenes('{"ramo":"Hogar", "origenes": {"ramo": {"pag'))).toEqual({ ramo: "Hogar" });
  });
  it("sin bloque de orígenes no toca nada", () => expect(sinBloqueOrigenes('{"ramo":"Hog')).toBeNull());
  it("la instrucción pide solo los campos dados", () => {
    expect(instruccionOrigenes(CAMPOS_ORIGEN_POLIZA)).toContain("capitalContinente, capitalContenido, franquicia, fechaEfecto");
  });
});

describe("conexión con la aplicación", () => {
  const src = readFileSync(new URL("../components/Peritia.jsx", import.meta.url), "utf8");
  it("las dos lecturas piden orígenes y pasan por la lectura tolerante", () => {
    expect(src).toMatch(/instruccionOrigenes\(CAMPOS_ORIGEN_ENCARGO\)/);
    expect(src).toMatch(/instruccionOrigenes\(CAMPOS_ORIGEN_POLIZA\)/);
    expect(src).toMatch(/const rawParsed = parseConOrigenes\(raw\)/);
    expect(src).toMatch(/pol = parseConOrigenes\(praw\)/);
  });
});
