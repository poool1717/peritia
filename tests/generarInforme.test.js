import { describe, it, expect, vi } from "vitest";
import {
  peticionCausas, peticionDanos, leerRedaccion, partidasDeBaremo, partidasDeFactura, rellenosDelInforme, rellenosVivos,
  datosDeCatastro, avisoDeCatastro, pasosNecesarios, generacionIncompleta, modoSegunDocumentos, generarInforme,
} from "../lib/dominio/generarInforme.js";
import { BAREMO, calcIndemnizacion } from "../lib/dominio/calculo.js";

const encargo = { tipoEncargo: "PERITACION", causa: "Agua", garantia: "Daños por agua", lugarIntervencion: "C/ Prueba 1", fechaSiniestro: "28/11/2026", notasVisita: "Mancha en el techo" };
const caso = (extra = {}) => ({ id: "x", encargo, s1: {}, s2: {}, s3: {}, s4: {}, anexos: {}, ...extra });
const pdf = (id, name) => ({ id, name, type: "application/pdf" });
const delBaremo = BAREMO.find(b => !b.indirecto && b.p > 0);

// Un expediente en memoria y servicios simulados.
const montar = (inicial, otros = {}) => {
  let c = inicial;
  const pedidas = [];
  const textos = { sec2_texto: "Fuga en la cocina.", sec3_texto: "Techo manchado.", sec2_meteo: "Hubo lluvia.", sec3_baremo: JSON.stringify({ partidas: [{ desc: delBaremo.desc, uds: 2 }] }) };
  const dep = {
    leer: () => c, escribir: (k, fn) => { c = { ...c, [k]: fn(c[k] || {}) }; return true; },
    pedir: async p => { pedidas.push(p.seccion); return textos[p.seccion]; },
    leerJSON: t => { try { return { datos: JSON.parse(t) }; } catch { return { error: "No se entiende." }; } },
    catastro: async () => ({ datos: { superficieConstruida: "90", refCatastral: "R" }, mensaje: "" }),
    tiempo: async () => ({ datos: { ok: true } }), leerFactura: async () => ({ partidas: partidasDeFactura({ partidas: [{ desc: "Pintar", uds: 1, p: 100, iva: 21 }] }) }),
    esperarSubidas: async () => {}, modelo: "m", ...otros,
  };
  return { dep, textos, pedidas, ver: () => c, poner: x => { c = x; } };
};

describe("peticiones de redacción", () => {
  it("llevan las notas y piden no inventar", () => {
    for (const p of [peticionCausas(encargo), peticionDanos(encargo)]) {
      expect(p.contenido).toContain("Mancha en el techo");
      expect(p.contenido).toContain("SIN DATOS");
    }
  });
  it("«SIN DATOS» deja el texto vacío y un fallo se distingue", () => {
    expect(leerRedaccion("SIN DATOS")).toEqual({ texto: "" });
    expect(leerRedaccion("«Sin datos».")).toEqual({ texto: "" });
    expect(leerRedaccion(" Hay sin datos de más ")).toEqual({ texto: "Hay sin datos de más" });
    expect(leerRedaccion(null).error).toBeTruthy();
  });
});

describe("partidas de la IA", () => {
  it("el precio sale del baremo, diga lo que diga la IA", () => {
    const { partidas, sinPrecio } = partidasDeBaremo({ partidas: [{ desc: delBaremo.desc, uds: 2, p: 99999 }, { desc: "Cosa inexistente zzz", uds: 1 }] });
    expect(partidas[0]).toMatchObject({ p: delBaremo.p, uds: 2, oficio: delBaremo.oficio });
    expect(sinPrecio).toBe(1);
    expect(partidas[1].p).toBe(0);
  });
  it("la depreciación nunca se aplica sola", () => {
    expect(partidasDeFactura({ partidas: [{ desc: "a", iva: 21, depr: true, pctDepr: 50 }] })[0]).toMatchObject({ depr: false, pctDepr: 0, ivaOn: true });
  });
});

describe("rellenos", () => {
  it("la regla proporcional espera al tipo de construcción", () => {
    const enc = { ...encargo, capitalContinente: "1000" };
    expect(rellenosDelInforme(caso({ encargo: enc, s1: { superficieConstruida: "100" } })).s3.reglaContinente).toBeUndefined();
  });
  it("lo que el perito vacía no se vuelve a rellenar mientras revisa", () => {
    const c = caso({ encargo: { ...encargo, descripciones: { DAGUA: "Texto póliza" } } });
    expect(rellenosDelInforme(c).s4.descripcionCobertura).toBe("Texto póliza");
    expect(rellenosVivos(c).s4.descripcionCobertura).toBeUndefined();
    expect(rellenosVivos(c).s3.conceptoGarantia).toBeUndefined();
  });
  it("los rellenos vivos se estabilizan: aplicarlos dos veces no cambia nada", () => {
    const c = caso({ s3: { partidas: [{ id: 1, desc: "a", uds: 1, p: 50 }] } }), r = rellenosVivos(c);
    const d = { ...c, s3: { ...c.s3, ...r.s3 }, s4: { ...c.s4, ...r.s4 } };
    expect(rellenosVivos(d)).toEqual({ s3: {}, s4: {} });
  });
  it("Catastro: datos en texto y aviso si falla o hay varios inmuebles", () => {
    expect(datosDeCatastro({ ok: true, superficie: 90, uso: "Residencial" })).toEqual({ superficieConstruida: "90", usoCatastral: "Residencial" });
    expect(datosDeCatastro({ ok: false })).toEqual({});
    expect(avisoDeCatastro({ ok: true, varias: true, unidades: 4 })).toContain("4 inmuebles");
    expect(avisoDeCatastro(null)).toBeTruthy();
  });
});

describe("qué pasos hacen falta", () => {
  const ids = (c, a) => pasosNecesarios(c, a).map(p => p.id);
  it("solo lo que falta y toca", () => {
    expect(ids(caso())).toEqual(["catastro", "causas", "danos", "valoracion", "textos"]);
    expect(ids(caso(), true)).toContain("tiempo");
    expect(ids(caso({ s1: { superficieConstruida: "9" }, s2: { textoRaw: "dictado" }, s3: { textoAI: "b", partidas: [{ id: 1 }] } }))).toEqual(["textos"]);
  });
  it("factura antes que presupuesto, y baremo si no hay documentos", () => {
    expect(modoSegunDocumentos(caso())).toBe("baremo");
    expect(modoSegunDocumentos(caso({ anexos: { presupuestos: [pdf(1, "p.pdf")] } }))).toBe("presupuesto");
    expect(modoSegunDocumentos(caso({ anexos: { presupuestos: [pdf(1, "p.pdf")], facturas: [pdf(2, "f.pdf")] } }))).toBe("factura");
  });
});

describe("generarInforme", () => {
  it("rellena todo, apunta lo que ha escrito y termina", async () => {
    const m = montar(caso());
    expect(await generarInforme(m.dep)).toBe(true);
    const c = m.ver();
    expect(c.s2.textoAI).toBe("Fuga en la cocina.");
    expect(c.s3.textoAI).toBe("Techo manchado.");
    expect(c.s1).toMatchObject({ superficieConstruida: "90", refCatastral: "R" });
    expect(c.s3.partidas).toHaveLength(1);
    expect(c.s4.textoIndemn).toBeTruthy();
    expect(c.encargo.generado.textos).toMatchObject({ "s2.textoAI": "Fuga en la cocina.", "s1.superficieConstruida": "90" });
    expect(generacionIncompleta(c)).toBe(false);
    // El importe es el del motor de cálculo con el precio del baremo.
    expect(calcIndemnizacion(c.encargo, c.s1, c.s3)).toBeCloseTo(delBaremo.p * 2, 2);
  });
  it("no pisa lo que el perito escribe mientras la IA responde", async () => {
    const m = montar(caso());
    const pedir = m.dep.pedir;
    m.dep.pedir = async p => { if (p.seccion === "sec2_texto") m.poner({ ...m.ver(), s2: { textoAI: "Mío" } }); return pedir(p); };
    await generarInforme(m.dep);
    expect(m.ver().s2.textoAI).toBe("Mío");
    expect(m.ver().encargo.generado.textos["s2.textoAI"]).toBeUndefined();
  });
  it("un fallo no tumba lo demás y queda explicado", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const m = montar(caso(), { catastro: async () => { throw new Error("red"); } });
    m.textos.sec2_texto = null;
    await generarInforme(m.dep);
    const { pasos, fin } = m.ver().encargo.generado;
    expect(pasos.catastro.estado).toBe("error");
    expect(pasos.causas.estado).toBe("error");
    expect(m.ver().s2.textoAI).toBeUndefined();
    expect(m.ver().s3.textoAI).toBe("Techo manchado.");
    expect(fin).toBeTruthy();
    vi.restoreAllMocks();
  });
  it("sin datos no inventa ni pide partidas", async () => {
    const m = montar(caso());
    m.textos.sec3_texto = "SIN DATOS";
    await generarInforme(m.dep);
    expect(m.pedidas).not.toContain("sec3_baremo");
    expect(m.ver().s3.partidas).toBeUndefined();
    expect(m.ver().encargo.generado.pasos.danos.estado).toBe("vacio");
  });
  it("con factura valora con ella, la mueve de los anexos y no usa el baremo", async () => {
    const m = montar(caso({ anexos: { facturas: [pdf("f1", "f.pdf")], presupuestos: [pdf("p1", "p.pdf")] } }));
    await generarInforme(m.dep);
    const { s3, anexos, encargo: e } = m.ver();
    expect(s3.modoValoracion).toBe("factura");
    expect(s3.facturas.map(f => f.id)).toEqual(["f1"]);
    expect(anexos.facturas).toEqual([]);
    expect(anexos.presupuestos).toHaveLength(1);
    expect(s3.partidas[0].docId).toBe("f1");
    expect(m.pedidas).not.toContain("sec3_baremo");
    expect(e.generado.pasos.valoracion.mensaje).toContain("presupuesto");
  });
  it("si la factura no se puede leer, al reintentar se vuelve a leer", async () => {
    const m = montar(caso({ anexos: { facturas: [pdf("f1", "f.pdf")] } }), { leerFactura: async () => ({ error: "f.pdf: no." }) });
    await generarInforme(m.dep);
    expect(m.ver().encargo.generado.pasos.valoracion).toMatchObject({ estado: "error", mensaje: "f.pdf: no." });
    m.dep.leerFactura = async () => ({ partidas: [{ id: 9, desc: "a", uds: 1, p: 10 }] });
    await generarInforme(m.dep);
    expect(m.ver().s3.partidas).toHaveLength(1);
    expect(m.ver().s3.facturas).toHaveLength(1);
  });
  it("se detiene si el editor ya no está abierto", async () => {
    const m = montar(caso(), { escribir: () => false });
    expect(await generarInforme(m.dep)).toBe(false);
    expect(m.pedidas).toEqual([]);
  });
});
