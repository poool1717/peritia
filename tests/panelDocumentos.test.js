import { describe, it, expect, vi } from "vitest";
import {
  PANEL_VACIO, tipoArchivo, claseDocumento, anadirArchivos, quitarArchivo, faltaPara, panelConAlgo,
  fechaDeCalendario, fechaParaCalendario, visitaEnInforme, avisoVisita, datosDelPanel, archivosParaAnexos,
  insertarEnOrden, crearTurnos, paraValorar, pasarAValoracion,
} from "../lib/dominio/panelDocumentos.js";
import { revisarInforme } from "../lib/dominio/revisionInforme.js";
import { conUrlsResueltas, rutasDeCaso } from "../lib/dominio/anexosAlmacen.js";
import { crearColaFotos } from "../lib/dominio/fotosVisita.js";
import { buildWordHTML, buildPDFHTML } from "../components/Peritia.jsx";

const pdf = (name, size = 1000) => ({ name, size, type: "application/pdf", lastModified: 1 });
const jpg = (name, size = 1000) => ({ name, size, type: "image/jpeg", lastModified: 1 });
const con = (id, archivos, base = PANEL_VACIO) => anadirArchivos(base, id, archivos).panel;

describe("archivos del panel", () => {
  it("reconoce el tipo por la extensión si el ordenador no lo dice", () => {
    expect(tipoArchivo({ name: "a.PDF", type: "" })).toBe("pdf");
    expect(tipoArchivo({ name: "a.heic", type: "" })).toBe("imagen");
    expect(tipoArchivo({ name: "a.docx", type: "" })).toBe("otro");
  });
  it("el encargo es un solo PDF: otro nuevo sustituye al anterior y una foto no entra", () => {
    let p = con("encargo", [pdf("uno.pdf")]);
    p = con("encargo", [pdf("dos.pdf")], p);
    expect(p.encargo.map(d => d.archivo.name)).toEqual(["dos.pdf"]);
    const r = anadirArchivos(p, "encargo", [jpg("x.jpg")]);
    expect(r.panel.encargo).toHaveLength(1);
    expect(r.aviso).toContain("un PDF");
  });
  it("las fotos se acumulan y no se repiten", () => {
    let p = con("fotos", [jpg("1.jpg"), jpg("2.jpg")]);
    const r = anadirArchivos(p, "fotos", [jpg("2.jpg"), jpg("3.jpg")]);
    expect(r.panel.fotos.map(d => d.archivo.name)).toEqual(["1.jpg", "2.jpg", "3.jpg"]);
    expect(r.aviso).toContain("2.jpg: ya estaba añadido");
  });
  it("avisa del tamaño: 14 MB en lo que lee la IA, 10 MB en el resto; las fotos se reducen al subir", () => {
    const mb = n => n * 1024 * 1024;
    expect(anadirArchivos(PANEL_VACIO, "poliza", [pdf("p.pdf", mb(15))]).aviso).toContain("14 MB");
    expect(anadirArchivos(PANEL_VACIO, "otros", [pdf("o.pdf", mb(11))]).aviso).toContain("10 MB");
    expect(anadirArchivos(PANEL_VACIO, "fotos", [jpg("f.jpg", mb(12))]).panel.fotos).toHaveLength(1);
  });
  it("distingue presupuesto de factura por el nombre", () => {
    expect(claseDocumento("Presupuesto pintura.pdf")).toBe("presupuestos");
    expect(claseDocumento("F-2026-31.pdf")).toBe("facturas");
  });
  it("dice qué falta y no modifica el panel vacío", () => {
    expect(faltaPara(PANEL_VACIO, true).map(c => c.id)).toEqual(["encargo", "poliza"]);
    const p = con("poliza", [pdf("p.pdf")], con("encargo", [pdf("e.pdf")]));
    expect(faltaPara(p, true)).toEqual([]);
    expect(faltaPara(p, false).map(c => c.id)).toEqual(["visita", "fotos", "notas", "facturas", "otros"]);
    expect(panelConAlgo(PANEL_VACIO)).toBe(false);
    expect(panelConAlgo({ ...PANEL_VACIO, notas: "algo" })).toBe(true);
    expect(quitarArchivo(p, "encargo", 0).encargo).toEqual([]);
  });
});

describe("fecha de visita", () => {
  it("va y vuelve del calendario", () => {
    expect(fechaDeCalendario("2026-12-09")).toBe("09/12/2026");
    expect(fechaParaCalendario("9/12/2026")).toBe("2026-12-09");
    expect(fechaDeCalendario("")).toBe("");
  });
  it("consta en el informe salvo en un expediente documental o si no es una fecha", () => {
    const enc = { fechaVisita: "09/12/2026" };
    expect(visitaEnInforme(enc, "PRESENCIAL")).toEqual({ etiqueta: "Fecha Visita", fecha: "09/12/2026" });
    expect(visitaEnInforme(enc, "")).toMatchObject({ etiqueta: "Fecha Visita" });
    expect(visitaEnInforme(enc, "VIDEO").etiqueta).toBe("Fecha Vídeo-peritación");
    expect(visitaEnInforme(enc, "DOCUMENTAL")).toBeNull();
    expect(visitaEnInforme({}, "PRESENCIAL")).toBeNull();
    expect(visitaEnInforme({ fechaVisita: "31/02/2026" }, "PRESENCIAL")).toBeNull();
  });
  it("Word y PDF la imprimen igual, y ninguno en un expediente documental", () => {
    const informes = encargo => { const c = { encargo, s1: {}, s2: {}, s3: {}, s4: {}, anexos: { otros: [{ name: "acta.pdf", type: "application/pdf", url: "https://x/acta.pdf" }] } }; return [buildWordHTML(c), buildPDFHTML(c)]; };
    for (const h of informes({ fechaVisita: "09/12/2026", modalidadVisita: "PRESENCIAL" })) {
      expect(h).toContain("Fecha Visita"); expect(h).toContain("09/12/2026"); expect(h).toContain("Documento 1:</b> acta.pdf");
    }
    for (const h of informes({ fechaVisita: "09/12/2026", modalidadVisita: "DOCUMENTAL", notasVisita: "nota privada" })) {
      expect(h).not.toContain("09/12/2026"); expect(h).not.toContain("nota privada");
    }
  });
  it("avisa si falta, si no ha llegado o si es anterior al siniestro", () => {
    const hoy = "2026-12-22", aviso = (e, m) => avisoVisita(e, m, hoy);
    expect(aviso({}, "PRESENCIAL")).toContain("Falta");
    expect(aviso({}, "")).toBe("");
    expect(aviso({}, "DOCUMENTAL")).toBe("");
    expect(aviso({ fechaVisita: "20/12/2026" }, "DOCUMENTAL")).toContain("no saldrá");
    expect(aviso({ fechaVisita: "23/12/2026" }, "PRESENCIAL")).toContain("todavía no ha llegado");
    expect(aviso({ fechaVisita: "22/12/2026", fechaSiniestro: "01/12/2026" }, "PRESENCIAL")).toBe("");
    expect(aviso({ fechaVisita: "30/11/2026", fechaSiniestro: "01/12/2026" }, "PRESENCIAL")).toContain("anterior al siniestro");
  });
  it("en la revisión es un aviso: no impide exportar", () => {
    const r = revisarInforme({ encargo: { modalidadVisita: "PRESENCIAL" } }).find(x => x.codigo === "fecha_visita");
    expect(r).toMatchObject({ nivel: "aviso", secId: "encargo", bloquea: false });
  });
});

describe("del panel al expediente", () => {
  const panel = { ...PANEL_VACIO, visita: { fecha: "09/12/2026", modo: "PRESENCIAL" }, notas: " Mancha en el techo " };
  it("la modalidad solo cambia si el perito la ha dicho, y nunca en un Instant Payment", () => {
    expect(datosDelPanel(panel, { tipoEncargo: "PERITACION" })).toEqual({ fechaVisita: "09/12/2026", modalidadVisita: "PRESENCIAL", notasVisita: "Mancha en el techo" });
    expect(datosDelPanel(panel, { tipoEncargo: "INSTANT_PAYMENT" })).not.toHaveProperty("modalidadVisita");
    expect(datosDelPanel({ ...panel, visita: { fecha: "09/12/2026", modo: "" } })).not.toHaveProperty("modalidadVisita");
    expect(datosDelPanel(PANEL_VACIO)).toEqual({});
  });
  it("cada archivo va a su pestaña de Anexos", () => {
    let p = con("facturas", [pdf("presupuesto.pdf"), pdf("f1.pdf")]);
    p = con("otros", [pdf("acta.pdf")], con("fotos", [jpg("1.jpg")], con("encargo", [pdf("e.pdf")], p)));
    expect(archivosParaAnexos(p).map(a => [a.archivo.name, a.destino, a.orden]))
      .toEqual([["presupuesto.pdf", "presupuestos", 0], ["f1.pdf", "facturas", 1], ["acta.pdf", "otros", 2], ["1.jpg", "fotos", 3]]);
  });
  it("las fotos quedan en el orden en que se añadieron aunque terminen desordenadas", () => {
    const camara = { id: "c" };
    const l = [{ orden: 3 }, { orden: 1 }, camara, { orden: 2 }].reduce((a, i) => insertarEnOrden(a, i), []);
    expect(l).toEqual([{ orden: 1 }, { orden: 2 }, { orden: 3 }, camara]);
  });
  it("sube como mucho tres a la vez, y un fallo no bloquea a los demás", async () => {
    let ahora = 0, tope = 0;
    const turno = crearTurnos(3);
    const r = await Promise.allSettled([...Array(10).keys()].map(n => turno(async () => {
      tope = Math.max(tope, ++ahora); await new Promise(s => setTimeout(s, 1)); ahora--;
      if (n === 1) throw new Error("x");
      return n;
    })));
    expect(tope).toBe(3);
    expect(r.filter(x => x.status === "fulfilled")).toHaveLength(9);
  });
  it("la cola recuerda la pestaña y el puesto de cada archivo, también al reintentar", async () => {
    const c = crearColaFotos(), adjuntar = vi.fn(() => true);
    await c.anadir("A", "f", { subir: async () => { throw new Error("x"); }, adjuntar }, { destino: "facturas", orden: 4 });
    expect(c.lista("A")[0]).toMatchObject({ destino: "facturas", orden: 4 });
    await c.reintentar("A", c.lista("A")[0].id, { subir: async f => ({ orden: f.orden }), adjuntar });
    expect(adjuntar.mock.calls[0][1].destino).toBe("facturas");
  });
  it("los PDF de facturas pasan de Anexos a la valoración sin duplicarse", () => {
    const cData = { anexos: { facturas: [pdf("a.pdf"), jpg("b.jpg")], presupuestos: [pdf("c.pdf")] }, s3: { modoValoracion: "factura", facturas: [pdf("z.pdf")] } };
    expect(paraValorar(cData, "factura")).toHaveLength(1);
    const r = pasarAValoracion(cData, "factura");
    expect(r.s3.facturas.map(f => f.name)).toEqual(["z.pdf", "a.pdf"]);
    expect(r.anexos.facturas.map(f => f.name)).toEqual(["b.jpg"]);
    expect(r.anexos.presupuestos).toHaveLength(1);
    expect(paraValorar({}, "presupuesto")).toEqual([]);
  });
  it("«Otros» usa enlaces firmados y no cuenta como presupuesto aportado", () => {
    const sb = "https://x.supabase.co", cData = { anexos: { otros: [{ path: "u/i/otros/a.pdf", url: "vieja" }] } };
    expect(rutasDeCaso(cData, sb)).toEqual(["u/i/otros/a.pdf"]);
    expect(conUrlsResueltas(cData, new Map([["u/i/otros/a.pdf", "firmada"]]), sb).anexos.otros[0].url).toBe("firmada");
    const rev = revisarInforme({ s3: { modoValoracion: "presupuesto" } }, { documentos: [{ tipo: "Documento", name: "a.pdf", url: "u" }] });
    expect(rev.some(r => r.codigo === "sin_documento")).toBe(true);
  });
});
