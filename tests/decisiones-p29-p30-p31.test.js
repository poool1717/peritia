import { describe, it, expect } from "vitest";
import { buildWordHTML, buildPDFHTML } from "../components/Peritia.jsx";
import { revisarInforme, erroresBloqueantes } from "../lib/dominio/revisionInforme.js";
import { pdfsParaEntregar, notaDocumento, ESTADO_DOC } from "../lib/dominio/anexosInforme.js";

const base = (enc = {}, s3 = {}, s4 = {}, s1 = {}, s2 = {}) => ({
  encargo: { franquicia: "0", capitalContinente: "500000", capitalContenido: "0", ...enc },
  s1, s2,
  s3: { modoValoracion: "baremo", partidas: [{ id: 1, uds: 1, p: 2470, cobertura: true, garantia: "continente", perceptor: "Asegurado" }], ...s3 },
  s4,
});
const texto = html => html.replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ");

describe("P-29 · solo dos errores impiden exportar", () => {
  it("propuesta de indemnización que contradice la tabla: bloquea", () => {
    const c = base({}, {}, { textoIndemnEdited: true, textoIndemn: "INDEMNIZACIÓN:\nAsegurado: 2.000,00 €" });
    const b = erroresBloqueantes(revisarInforme(c));
    expect(b.map(x => x.codigo)).toEqual(["indemnizacion"]);
  });
  it("inspección presencial en un expediente documental: bloquea", () => {
    const c = base({ modalidadVisita: "DOCUMENTAL" }, {}, {}, { aiText: "La perita actuante realizó una inspección ocular directa del inmueble." });
    const b = erroresBloqueantes(revisarInforme(c));
    expect(b.map(x => x.codigo)).toEqual(["modalidad"]);
  });
  it("lo documental dicho en un expediente presencial es error, pero no bloquea", () => {
    const c = base({ modalidadVisita: "PRESENCIAL" }, {}, {}, { aiText: "El perito suscrito ha gestionado documentalmente el siniestro." });
    const r = revisarInforme(c);
    expect(r.find(x => x.codigo === "modalidad")?.nivel).toBe("error");
    expect(erroresBloqueantes(r)).toEqual([]);
  });
  it("el aviso ambiguo de indemnización no bloquea", () => {
    const c = base({}, {}, { textoIndemnEdited: true, textoIndemn: "INDEMNIZACIÓN:\nAsegurado: según factura definitiva" });
    expect(erroresBloqueantes(revisarInforme(c))).toEqual([]);
  });
  it("otros errores (error técnico de la IA, anexo sin archivo) no bloquean", () => {
    const c = base({}, {}, {}, { aiText: '{"_apiError":true}' });
    const r = revisarInforme(c, { documentos: [{ name: "f.pdf", tipo: "Factura" }] });
    expect(r.filter(x => x.nivel === "error").length).toBeGreaterThanOrEqual(2);
    expect(erroresBloqueantes(r)).toEqual([]);
  });
  it("un expediente correcto no bloquea", () => {
    expect(erroresBloqueantes(revisarInforme(base()))).toEqual([]);
  });
});

describe("P-30 · los PDF se entregan por separado", () => {
  const docs = [
    { name: "PRESUPUESTO.pdf", type: "application/pdf", url: "u1", tipo: "Presupuesto" },
    { name: "foto.jpg", type: "image/jpeg", url: "u2", tipo: "Presupuesto" },
    { name: "perdido.pdf", tipo: "Factura" },
  ];
  it("solo salen los PDF con archivo, con el nombre que coincide con la lista de anexos", () => {
    expect(pdfsParaEntregar(docs)).toEqual([
      { numero: 1, tipo: "Presupuesto", url: "u1", name: "PRESUPUESTO.pdf", archivo: "Presupuesto 1 - PRESUPUESTO.pdf" },
    ]);
  });
  it("la nota del anexo dice que se entrega por separado y no que esté incluido", () => {
    const n = notaDocumento({ estado: ESTADO_DOC.NO_REPRODUCIBLE });
    expect(n).toMatch(/se entrega por separado/);
    expect(n).toMatch(/no se reproduce en este informe/);
  });
  it("el aviso de la revisión indica dónde descargarlos", () => {
    const r = revisarInforme(base(), { documentos: [docs[0]] });
    expect(r.find(x => x.codigo === "anexo_pdf").mensaje).toMatch(/descárgalo desde la ventana de exportación/);
  });
});

describe("P-31 · la portada lleva el total de daños y la indemnización propuesta", () => {
  // Franquicia 500 €: total de daños 2.470,00 €, indemnización 1.970,00 €.
  const c = base({ franquicia: "500" }, { franquiciaVal: "500" });
  for (const [nombre, f] of [["Word", buildWordHTML], ["PDF", buildPDFHTML]]) {
    it(`${nombre}: ambas cifras, con etiquetas claras, y ya no «Importe líquido»`, () => {
      const t = texto(f(c));
      expect(t).not.toContain("Importe líquido");
      expect(t).toMatch(/Total de daños 2\.470,00 €/);
      expect(t).toMatch(/Indemnización propuesta 1\.970,00 €/);
    });
  }
});
