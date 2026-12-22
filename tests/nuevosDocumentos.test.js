import { describe, it, expect } from "vitest";
import {
  fusionarEncargo, derivadosDelEncargo, textosPorRehacer, tablaPorRehacer, destinoPartidas, resolverPropuesta, quitarFactura, documentosDelInforme,
} from "../lib/dominio/nuevosDocumentos.js";
import { combinarEncargo } from "../lib/dominio/datosEncargo.js";
import { partidaSinTocar } from "../lib/dominio/informeEditable.js";
import { registroExtraccionPartidas } from "../lib/dominio/trazabilidadIA.js";

const P = { id: 1, desc: "Pintar", uds: 2, p: 10, cobertura: true, docId: "f1" };
const traza = (partidas, tipo = "baremo") => ({ extracciones: [registroExtraccionPartidas({ tipo, fecha: "x", modelo: "m", documentos: [], partidas })] });

describe("llega un encargo o una póliza después", () => {
  const anterior = combinarEncargo({ enc: { asegurado: "Ana", causa: "Agua", ramo: "Comercio" } });
  const nueva = combinarEncargo({ enc: { asegurado: "Ana", causa: "Agua", ramo: "Comercio" }, pol: { capitalContinente: "100000", franquicia: "150" }, hayPoliza: true });
  it("rellena lo que faltaba", () => {
    const { encargo, cambiados, conservados } = fusionarEncargo({ encargo: anterior }, { anterior, nueva });
    expect(encargo).toMatchObject({ capitalContinente: "100000", franquicia: "150", polizaAdjunta: true });
    expect(cambiados).toContain("capitalContinente");
    expect(conservados).toEqual([]);
  });
  it("no pisa lo que el perito corrigió y le enseña la diferencia", () => {
    const r = fusionarEncargo({ encargo: { ...anterior, capitalContinente: "90000" } }, { anterior, nueva });
    expect(r.encargo.capitalContinente).toBe("90000");
    expect(r.encargo.discrepancias).toEqual({ capitalContinente: "100000" });
    expect(r.conservados).toEqual(["capitalContinente"]);
  });
  it("lo dado por bueno tampoco se pisa", () => {
    const c = { encargo: { ...anterior, asegurado: "Ana", confirmados: { "encargo.asegurado": "Ana" } } };
    const r = fusionarEncargo(c, { anterior, nueva: { ...nueva, asegurado: "Ana María" } });
    expect(r.encargo.asegurado).toBe("Ana");
    expect(r.encargo.discrepancias.asegurado).toBe("Ana María");
  });
  it("un documento que no dice nada no borra lo que ya había", () => {
    const r = fusionarEncargo({ encargo: { asegurado: "Ana" } }, { anterior: { asegurado: "Ana" }, nueva: { asegurado: "" } });
    expect(r.encargo.asegurado).toBe("Ana");
  });
  it("no toca la forma de intervenir ni la fecha de visita", () => {
    const r = fusionarEncargo({ encargo: { modalidadVisita: "PRESENCIAL", fechaVisita: "09/12/2026" } }, { anterior, nueva });
    expect(r.encargo).toMatchObject({ modalidadVisita: "PRESENCIAL", fechaVisita: "09/12/2026" });
  });
  it("la franquicia copiada en la valoración sigue a la póliza solo si era la misma", () => {
    expect(derivadosDelEncargo({ s3: { franquiciaVal: "0" } }, { franquicia: "0" }, { franquicia: "150" }).s3).toEqual({ franquiciaVal: "150" });
    expect(derivadosDelEncargo({ s3: { franquiciaVal: "75" } }, { franquicia: "0" }, { franquicia: "150" }).s3).toEqual({});
  });
});

describe("llegan notas", () => {
  it("solo se rehace el texto que sigue como lo dejó la app", () => {
    const c = { encargo: { generado: { textos: { "s2.textoAI": "A", "s3.textoAI": "B" } } }, s2: { textoAI: "A" }, s3: { textoAI: "B cambiado" } };
    expect(textosPorRehacer(c)).toEqual({ causas: true, danos: false });
  });
  it("la tabla se rehace solo si es la del baremo y nadie la ha tocado", () => {
    expect(tablaPorRehacer({ s3: { partidas: [P], trazaIA: traza([P]) } })).toBe(true);
    expect(tablaPorRehacer({ s3: { partidas: [{ ...P, p: 11 }], trazaIA: traza([P]) } })).toBe(false);
    expect(tablaPorRehacer({ s3: { modoValoracion: "factura", partidas: [P], trazaIA: traza([P]) } })).toBe(false);
  });
});

describe("llega una factura o un presupuesto", () => {
  const destino = (s3, modo) => destinoPartidas({ s3 }, modo);
  it("cada caso", () => {
    expect(destino({}, "factura")).toBe("poner");
    expect(destino({ partidas: [P], trazaIA: traza([P]) }, "factura")).toBe("poner");
    expect(destino({ partidas: [{ ...P, p: 11 }], trazaIA: traza([P]) }, "factura")).toBe("proponer");
    expect(destino({ partidas: [P], facturas: [{ id: "f1" }], modoValoracion: "factura" }, "factura")).toBe("sumar");
    expect(destino({ partidas: [P], facturas: [{ id: "f1" }], modoValoracion: "factura" }, "presupuesto")).toBe("guardar");
  });
  it("la propuesta se usa, se suma o se descarta", () => {
    const s3 = { partidas: [P], propuestaTabla: { modo: "factura", partidas: [{ id: 2 }] } };
    expect(resolverPropuesta(s3, "sustituir")).toEqual({ modoValoracion: "factura", partidas: [{ id: 2 }] });
    expect(resolverPropuesta(s3, "sumar").partidas).toHaveLength(2);
    expect(resolverPropuesta(s3, "descartar")).toEqual({ partidas: [P] });
  });
  it("al quitarla se van sus partidas, menos las que el perito cambió", () => {
    const Q = { ...P, id: 2 }, c = { s3: { modoValoracion: "factura", facturas: [{ id: "f1" }], partidas: [P, { ...Q, p: 50 }, { id: 3, desc: "mía" }], trazaIA: traza([P, Q], "facturas") } };
    const r = quitarFactura(c, "f1", partidaSinTocar);
    expect(r).toMatchObject({ quitadas: 1, conservadas: 1 });
    expect(r.s3.partidas.map(p => p.id)).toEqual([2, 3]);
    expect(r.s3.facturas).toEqual([]);
  });
});

it("los documentos salen cada uno en su cuadro", () => {
  const d = documentosDelInforme({ encargo: { trazaIA: { documentos: { encargo: { nombre: "e.pdf" } } } }, s3: { modoValoracion: "presupuesto", facturas: [{ id: 1, name: "p.pdf" }] }, anexos: { fotos: [{ id: 2, name: "a.png" }] } });
  expect(d.encargo[0].nombre).toBe("e.pdf");
  expect(d.poliza).toEqual([]);
  expect(d.facturas[0]).toMatchObject({ donde: "s3", clase: "presupuestos" });
  expect(d.fotos).toHaveLength(1);
});
