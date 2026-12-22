import { describe, it, expect } from "vitest";
import { PASOS, estadoPaso, filasRevision } from "../lib/dominio/pasosInforme.js";
import { leerTamano, guardarTamano } from "../lib/dominio/tamanoLetra.js";

describe("estado de cada paso", () => {
  it.each([
    [[true, true], false, "listo"],
    [[true, false], false, "medias"],
    [[false, false], false, "pendiente"],
    [[true, "error"], false, "revisar"],
    [[true, true], true, "revisar"], // un error de la revisión nunca se ve como «Listo»
    [[], false, "pendiente"],
  ])("%j, error %s → %s", (bloques, error, esperado) => expect(estadoPaso(bloques, error)).toBe(esperado));
  it("todos los pasos tienen ayuda", () => PASOS.forEach(p => expect(p.ayuda.length).toBeGreaterThan(0)));
});

describe("comprobación final", () => {
  const fila = (r, id) => r.find(f => f.id === id);
  it("sin nada pendiente, todo listo y sin fila sobrante", () => {
    const r = filasRevision({ textos: { s3: "Valoración: 10 €" } });
    expect(r.every(f => f.estado === "listo")).toBe(true);
    expect(fila(r, "s3").texto).toBe("Valoración: 10 €");
    expect(fila(r, "informe")).toBeUndefined();
  });
  it("distingue error, falta y aviso", () => {
    const r = filasRevision({
      pendientes: [{ secId: "s1", label: "x" }, { secId: "s4", label: "y", esError: true, bloquea: true }],
      avisos: [{ secId: "s2", label: "z" }, { secId: "anexos", label: "pdf", informativo: true }],
    });
    expect(["s1", "s4", "s2", "anexos"].map(id => fila(r, id).estado)).toEqual(["falta", "revisar", "aviso", "listo"]);
    expect(fila(r, "anexos").avisos).toHaveLength(1); // informativo, pero a la vista
  });
  it("no pierde ninguna incidencia aunque no sea de ningún paso", () => {
    const pendientes = [{ secId: "s1" }, { secId: "perito" }, { secId: undefined }];
    const r = filasRevision({ pendientes });
    expect(r.flatMap(f => f.pendientes)).toHaveLength(3);
    expect(fila(r, "informe").pendientes).toHaveLength(2);
  });
});

describe("tamaño de letra", () => {
  const almacen = () => { const m = {}; return { getItem: k => m[k] ?? null, setItem: (k, v) => { m[k] = v; } }; };
  it("se recuerda", () => {
    const a = almacen();
    expect(leerTamano(a).id).toBe("normal");
    guardarTamano(a, "muy-grande");
    expect(leerTamano(a).zoom).toBe(1.25);
  });
  it("sin almacén o con un valor raro, letra normal", () => {
    expect(leerTamano(undefined).id).toBe("normal");
    const a = almacen(); a.setItem("peritia_letra", "gigante");
    expect(leerTamano(a).id).toBe("normal");
    expect(() => guardarTamano(undefined, "grande")).not.toThrow();
  });
});
