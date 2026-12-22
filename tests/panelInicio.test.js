import { describe, it, expect } from "vitest";
import {
  seccionesHechas, estadoExpediente, siguientePaso, coincideBusqueda,
  masRecientePrimero, expedienteParaContinuar, tiempoMedioTerminados, saludo,
} from "../lib/dominio/panelInicio.js";

const lleno = { a: 1, b: 2, c: 3 };
const caso = (hechas = 0, extra = {}) => ({
  id: "1", _sbId: "1", estado: "borrador", encargo: {},
  ...Object.fromEntries(["s1", "s2", "s3", "s4"].map((s, i) => [s, i < hechas ? lleno : {}])), ...extra,
});

describe("estado y siguiente paso", () => {
  it("cuenta las secciones con la regla de siempre: más de dos datos", () => {
    expect(seccionesHechas(caso(0, { s1: { a: 1, b: 2 }, s2: lleno }))).toEqual([false, true, false, false]);
  });
  it("mantiene los cuatro estados que ya existían", () => {
    expect(estadoExpediente(caso(2))).toBe("En curso");
    expect(estadoExpediente(caso(4))).toBe("Pendiente revisión");
    expect(estadoExpediente(caso(1, { estado: "exportado" }))).toBe("Finalizado");
    expect(estadoExpediente(caso(4, { _sbId: undefined }))).toBe("Sin guardar");
  });
  it("lleva a la primera sección sin hacer, aunque haya otras posteriores hechas", () => {
    expect(siguientePaso(caso(2))).toEqual({ seccion: "s3", accion: "Continuar" });
    expect(siguientePaso(caso(0, { s3: lleno }))).toEqual({ seccion: "s1", accion: "Continuar" });
  });
  it("sin empezar va al encargo; completo, a la vista previa; terminado, se abre", () => {
    expect(siguientePaso(caso(0)).seccion).toBe("encargo");
    expect(siguientePaso(caso(4))).toEqual({ seccion: "informe", accion: "Revisar" });
    expect(siguientePaso(caso(4, { estado: "exportado" }))).toEqual({ seccion: "encargo", accion: "Abrir" });
  });
  it("lo que se hizo con «Generar informe» se abre entero", () => {
    expect(siguientePaso(caso(2, { encargo: { generado: {} } }))).toEqual({ seccion: "revisar", accion: "Revisar" });
    expect(siguientePaso(caso(4, { estado: "exportado", encargo: { generado: {} } }))).toEqual({ seccion: "revisar", accion: "Abrir" });
  });
});

describe("búsqueda", () => {
  const c = caso(0, { encargo: { asegurado: "Mecànica Simulada", numReferencia: "EJ-2026-01", compania: "Seguros Modelo" } });
  it("ignora tildes, mayúsculas y el orden de las palabras", () => {
    expect(coincideBusqueda(c, "MODELO mecanica")).toBe(true);
    expect(coincideBusqueda(c, "2026-01")).toBe(true);
    expect(coincideBusqueda(c, "mecanica otro")).toBe(false);
  });
  it("vacía, lo enseña todo; y no falla sin datos", () => {
    expect(coincideBusqueda(c, "  ")).toBe(true);
    expect(coincideBusqueda({}, "x")).toBe(false);
  });
});

describe("orden y continuar", () => {
  const viejo = caso(1, { id: "v", updatedAt: "2026-01-01T00:00:00Z" });
  const hecho = caso(4, { id: "h", estado: "exportado", updatedAt: "2026-03-01T00:00:00Z" });
  const nuevo = caso(1, { id: "n", updatedAt: "2026-02-01T00:00:00Z" });
  const local = caso(0, { id: "l", _sbId: undefined });
  it("ordena por última modificación, con lo no guardado delante y sin tocar la lista original", () => {
    const lista = [viejo, hecho, nuevo, local];
    expect(masRecientePrimero(lista).map(c => c.id)).toEqual(["l", "h", "n", "v"]);
    expect(lista[0].id).toBe("v");
  });
  it("propone el más reciente sin terminar, o nada", () => {
    expect(expedienteParaContinuar([viejo, hecho, nuevo]).id).toBe("n");
    expect(expedienteParaContinuar([hecho])).toBeNull();
  });
});

describe("tiempo medio", () => {
  const con = (s, estado = "exportado") => caso(4, { estado, encargo: { medicion: { segundosActivos: s } } });
  it("solo promedia informes terminados y medidos", () => {
    expect(tiempoMedioTerminados([con(3600), con(7200), con(99999, "borrador"), con(0), caso(4, { estado: "exportado" })]))
      .toEqual({ informes: 2, segundos: 5400 });
  });
  it("sin mediciones no inventa una cifra", () => {
    expect(tiempoMedioTerminados([caso(4, { estado: "exportado" })])).toBeNull();
  });
});

describe("saludo", () => {
  it("según la hora y solo con el nombre de pila", () => {
    expect(saludo("Marta Ejemplo", 9)).toBe("Buenos días, Marta");
    expect(saludo("", 15)).toBe("Buenas tardes");
    expect(saludo("Marta", 23)).toBe("Buenas noches, Marta");
    expect(saludo(null, 3)).toBe("Buenas noches");
  });
});
