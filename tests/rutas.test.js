import { describe, it, expect } from "vitest";
import { rutaDe, leerRuta, creaPaso, tituloDe } from "../lib/dominio/rutas.js";

describe("dirección de cada pantalla", () => {
  it("ida y vuelta de todas las pantallas", () => {
    for (const vista of ["dashboard", "upload", "perfil", "admin"]) expect(leerRuta(rutaDe({ vista }))).toEqual({ vista });
    for (const paso of ["encargo", "s1", "s2", "s3", "s4", "anexos", "informe", "exportar"]) {
      expect(leerRuta(rutaDe({ vista: "editor", caso: "ab-1", paso }))).toEqual({ vista: "editor", caso: "ab-1", paso });
    }
  });
  it("lo que no se reconoce lleva a Inicio, y un paso raro al primero", () => {
    for (const h of ["", undefined, "#", "#/loquesea", "#/informe", "#/informe/%E0%A4%A/s1"]) expect(leerRuta(h)).toEqual({ vista: "dashboard" });
    expect(leerRuta("#/informe/x/raro").paso).toBe("encargo");
  });
});

it("el informe completo tiene su propia dirección", () => {
  const lugar = { vista: "editor", caso: "abc", paso: "revisar" };
  expect(leerRuta(rutaDe(lugar))).toEqual(lugar);
  expect(tituloDe(lugar)).toBe("Revisar informe · PERIT.IA");
});

describe("creaPaso: a dónde vuelve «Atrás»", () => {
  const ed = (o) => ({ vista: "editor", local: "local_1", caso: "local_1", paso: "s1", ...o });
  it("cambiar de pantalla, de paso o de expediente se puede deshacer con Atrás", () => {
    expect(creaPaso({ vista: "dashboard" }, ed())).toBe(true);
    expect(creaPaso(ed(), ed({ paso: "s2" }))).toBe(true);
    expect(creaPaso(ed(), ed({ local: "otro", caso: "otro" }))).toBe(true);
  });
  it("guardar por primera vez o crear el informe no añade una parada", () => {
    expect(creaPaso(ed(), ed({ caso: "uuid" }))).toBe(false);
    expect(creaPaso({ vista: "upload" }, ed())).toBe(false);
    expect(creaPaso(null, ed())).toBe(false);
  });
});

it("el título de la pestaña dice la pantalla, sin datos del expediente", () => {
  expect(tituloDe({ vista: "editor", paso: "s3", caso: "x" })).toBe("Daños · PERIT.IA");
  expect(tituloDe({ vista: "dashboard" })).toBe("PERIT.IA");
});
