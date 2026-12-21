import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import {
  iniciarMedicion, sumarActivo, registrarExportacion, conMedicion, crearCronometro,
  resumenMedicion, formatoDuracion, MAX_EXPORTACIONES,
} from "../lib/dominio/medicion.js";
import { filaInforme } from "../lib/dominio/guardado.js";

// Piloto: demostrar cuánto tiempo ahorra PERIT.IA por informe.

describe("registro de la medición", () => {
  it("empieza con el inicio y sin tiempo activo", () => {
    expect(iniciarMedicion("2026-12-21T10:00:00Z")).toEqual({ version: 1, inicio: "2026-12-21T10:00:00Z", segundosActivos: 0, exportaciones: [] });
  });

  it("suma el tiempo activo sin modificar la medición anterior", () => {
    const m = iniciarMedicion("2026-12-21T10:00:00Z");
    const m2 = sumarActivo(sumarActivo(m, 30), 12.4);
    expect(m2.segundosActivos).toBe(42);
    expect(m.segundosActivos).toBe(0);
    expect(sumarActivo(m, 0)).toBe(m);
    expect(sumarActivo(m, -5)).toBe(m);
  });

  it("un expediente anterior a la medición empieza una sin inicio", () => {
    expect(sumarActivo(undefined, 20)).toMatchObject({ inicio: null, segundosActivos: 20 });
    expect(registrarExportacion(null, { fecha: "x", formato: "pdf" }).exportaciones).toHaveLength(1);
  });

  it("anota cada exportación y conserva las últimas", () => {
    let m = iniciarMedicion("2026-12-21T10:00:00Z");
    for (let i = 0; i < MAX_EXPORTACIONES + 5; i++) m = registrarExportacion(m, { fecha: `f${i}`, formato: i % 2 ? "word" : "pdf" });
    expect(m.exportaciones).toHaveLength(MAX_EXPORTACIONES);
    expect(m.exportaciones[0].fecha).toBe("f5");
  });

  it("conMedicion solo cambia la medición del encargo", () => {
    const caso = { id: "a", estado: "borrador", encargo: { numReferencia: "1" }, s3: { partidas: [] } };
    const nuevo = conMedicion(caso, m => sumarActivo(m, 10));
    expect(nuevo.encargo).toEqual({ numReferencia: "1", medicion: expect.objectContaining({ segundosActivos: 10 }) });
    expect(nuevo.s3).toBe(caso.s3);
    expect(caso.encargo.medicion).toBeUndefined();
  });

  it("viaja en la columna `encargo` ya existente (sin migración)", () => {
    const caso = conMedicion({ encargo: { numReferencia: "9" }, s1: {}, s2: {}, s3: {}, s4: {}, anexos: {} }, () => iniciarMedicion("2026-12-21T10:00:00Z"));
    expect(filaInforme(caso).encargo.medicion.inicio).toBe("2026-12-21T10:00:00Z");
  });
});

describe("cronómetro de tiempo activo", () => {
  const reloj = () => { let t = 1_000_000; return { ahora: () => t, avanzar: s => { t += s * 1000; } }; };

  it("cuenta el tiempo mientras el perito trabaja", () => {
    const r = reloj(), c = crearCronometro({ ahora: r.ahora });
    r.avanzar(30); c.actividad(); c.tic();
    r.avanzar(30); c.actividad(); c.tic();
    expect(c.retirar()).toBe(60);
    expect(c.retirar()).toBe(0); // ya retirado
  });

  it("no cuenta las pausas: tras 2 minutos sin tocar nada se detiene", () => {
    const r = reloj(), c = crearCronometro({ ahora: r.ahora });
    c.actividad();
    r.avanzar(20 * 60); c.tic(); // se fue a comer
    expect(c.retirar()).toBe(120);
  });

  it("no cuenta con la pestaña oculta", () => {
    const r = reloj(); let visible = true;
    const c = crearCronometro({ ahora: r.ahora, visible: () => visible });
    r.avanzar(10); c.actividad(); c.tic();
    visible = false;
    r.avanzar(60); c.actividad(); c.tic();
    visible = true;
    r.avanzar(5); c.actividad(); c.tic();
    expect(c.retirar()).toBe(15);
  });
});

describe("resumen para el piloto", () => {
  const caso = (medicion, extra = {}) => ({ encargo: { compania: "AXA", medicion }, s3: { partidas: [] }, ...extra });

  it("tiempo transcurrido hasta la primera exportación y tiempo activo", () => {
    let m = iniciarMedicion("2026-12-21T09:00:00Z");
    m = sumarActivo(m, 5400);
    m = registrarExportacion(m, { fecha: "2026-12-21T11:30:00Z", formato: "pdf" });
    m = registrarExportacion(m, { fecha: "2026-12-22T08:00:00Z", formato: "word" });
    const r = resumenMedicion(caso(m));
    expect(r).toMatchObject({ medido: true, transcurridoSegundos: 9000, activoSegundos: 5400, exportaciones: 2 });
  });

  it("sin exportar todavía no hay tiempo transcurrido", () => {
    expect(resumenMedicion(caso(iniciarMedicion("2026-12-21T09:00:00Z"))).transcurridoSegundos).toBe(null);
  });

  it("un expediente sin medición se distingue de uno medido", () => {
    expect(resumenMedicion(caso(undefined))).toMatchObject({ medido: false, transcurridoSegundos: null, activoSegundos: null });
  });

  it("incluye las correcciones sobre lo que propuso la IA (I-10)", () => {
    const c = {
      encargo: { compania: "AXA", franquicia: "150", trazaIA: { propuesta: { compania: "AXA", franquicia: "0" } }, medicion: iniciarMedicion("2026-12-21T09:00:00Z") },
      s3: {
        partidas: [{ id: 1, uds: 3 }, { id: 3, uds: 1 }],
        trazaIA: { extracciones: [{ tipo: "facturas", aplicada: true, partidas: [{ id: 1, uds: 2 }, { id: 2, uds: 5 }] }] },
      },
    };
    expect(resumenMedicion(c, ["compania", "franquicia"]).correcciones).toEqual({
      camposEncargo: 1, partidasModificadas: 1, partidasEliminadas: 1, partidasAnadidas: 1, partidasIA: 2,
    });
  });

  it("sin trazabilidad las correcciones son null, no cero", () => {
    expect(resumenMedicion(caso(iniciarMedicion("x"))).correcciones.camposEncargo).toBe(null);
  });
});

describe("formato de la duración", () => {
  it.each([[45, "45 s"], [720, "12 min"], [7500, "2 h 05 min"], [90000, "1 d 1 h"], [-1, "—"], [NaN, "—"]])("%s → %s", (s, t) => {
    expect(formatoDuracion(s)).toBe(t);
  });
});

describe("conexión con la aplicación", () => {
  const src = readFileSync(new URL("../components/Peritia.jsx", import.meta.url), "utf8");
  it("el reloj arranca al extraer el encargo y no entra en la propuesta de la IA", () => {
    expect(src).toMatch(/medicion:\s+iniciarMedicion\(inicioMedicion\)/);
    expect(src).not.toMatch(/campos: CAMPOS_ENCARGO[^)]*medicion/);
  });
  it("cada exportación se anota con su formato en la misma actualización que el estado", () => {
    expect(src).toMatch(/registrarExportacion\(sumarActivo\(m,segundosActivos\)/);
    expect(src).toMatch(/onExported\?\.\(\{nombre:perito,telefono:telPerito,dni\},'pdf'\)/);
    expect(src).toMatch(/onExported\?\.\(\{nombre:perito,telefono:telPerito,dni\},'word'\)/);
  });
});
