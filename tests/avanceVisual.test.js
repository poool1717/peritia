import { describe, it, expect } from "vitest";
import { PANEL_VACIO, anadirArchivos, progresoObligatorios } from "../lib/dominio/panelDocumentos.js";
import { porcentajeCorrectos } from "../lib/dominio/informeEditable.js";

const pdf = name => ({ name, size: 1000, type: "application/pdf", lastModified: 1 });

describe("barra de avance del panel de documentos", () => {
  it("sin nada: 0 de 2 obligatorios (encargo y póliza)", () => {
    expect(progresoObligatorios(PANEL_VACIO)).toEqual({ hechos: 0, total: 2, porcentaje: 0 });
  });
  it("con el encargo: 1 de 2; la fecha de visita no cuenta como obligatoria", () => {
    const p = anadirArchivos(PANEL_VACIO, "encargo", [pdf("e.pdf")]).panel;
    expect(progresoObligatorios({ ...p, visita: { fecha: "01/02/2026", modo: "" } })).toEqual({ hechos: 1, total: 2, porcentaje: 50 });
  });
  it("con encargo y póliza: 2 de 2", () => {
    let p = anadirArchivos(PANEL_VACIO, "encargo", [pdf("e.pdf")]).panel;
    p = anadirArchivos(p, "poliza", [pdf("p.pdf")]).panel;
    expect(progresoObligatorios(p).porcentaje).toBe(100);
  });
});

describe("círculo de progreso del informe", () => {
  it("cuenta como correcto lo correcto y lo editado, sobre todos los datos", () => {
    expect(porcentajeCorrectos({ falta: 1, revisar: 1, correctos: 10 })).toBe(83);
    expect(porcentajeCorrectos({ falta: 0, revisar: 0, correctos: 12 })).toBe(100);
  });
  it("sin datos no se queda a medias", () => {
    expect(porcentajeCorrectos({})).toBe(100);
  });
});
