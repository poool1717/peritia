import { describe, it, expect } from "vitest";
import { instruccionesDatosPoliza, peticionGarantia, leerGarantia, conGarantia, garantiaPrevista } from "../lib/dominio/lecturaPoliza.js";
import { combinarEncargo, datosRiesgoPoliza } from "../lib/dominio/datosEncargo.js";
import { coberturaDePoliza, rellenoRiesgo, rellenoValorNuevo, rellenosDelInforme, partidasDeFactura } from "../lib/dominio/generarInforme.js";
import { derivadosDelEncargo } from "../lib/dominio/nuevosDocumentos.js";
import { lineasInforme, enBloques, SECCIONES_INFORME } from "../lib/dominio/informeEditable.js";
import { conValorNuevo, getPartidas, sumReal, calcIndemnizacion } from "../lib/dominio/calculo.js";
import { tipoConstruccion, TIPOS_CONSTRUCCION } from "../lib/dominio/tiposConstruccion.js";
import { fallosServidor, mensajeErrorIA, SIN_CONEXION } from "../lib/dominio/textosInforme.js";

const enc = { ramo: "Hogar", causa: "Fuga de agua", garantia: "Daños por agua" };
const pol = {
  capitalContinente: "120.000,00", capitalContenido: "20000", tipoVivienda: "Piso", claveConstruccion: "pluri_manzana_16_40", superficie: "92 m2", anoConstruccion: "1998", estado: "reformado",
  valorNuevo: { continente: { contratado: "Sí", limiteDepreciacion: "40 %", texto: "Se indemniza a valor de nuevo." }, contenido: { contratado: "no", limiteDepreciacion: "", texto: "" } },
};

describe("qué se pide", () => {
  it("los datos piden riesgo, valor de nuevo y todas las claves de construcción", () => {
    const t = instruccionesDatosPoliza({ garantia: "Daños por agua", ramo: "Hogar" });
    for (const x of ["superficie", "claveConstruccion", "estado", "valorNuevo", "DAÑOS POR AGUA"]) expect(t).toContain(x);
    for (const [k] of TIPOS_CONSTRUCCION) expect(t).toContain(k);
  });
  it("la garantía se busca con la causa y el relato del encargo", () => {
    const p = peticionGarantia({ ...enc, descripcionSiniestro: "Rotura de tubería" });
    expect(p.texto).toContain("Daños por agua"); expect(p.texto).toContain("Rotura de tubería");
  });
  it("la garantía es la que deducirá la app; si la ha puesto el perito, manda la suya", () => {
    expect(garantiaPrevista({ ramo: "Empresa", causa: "Lluvia" })).toBe("Riesgos Extensivos");
    expect(garantiaPrevista({ garantia: "Robo", causa: "Lluvia", trazaIA: {} })).toBe("Robo");
  });
});

describe("texto de la garantía", () => {
  const r = `<nombre>Daños por agua</nombre>\n<pagina>14</pagina>\n<texto>Cubrimos los "escapes".</texto>\n<continente></continente>\n<contenido>Hasta el 100 %.</contenido>`;
  it("se copia tal cual, comillas incluidas, y llega al informe", () => {
    const g = leerGarantia(r, "Daños por agua");
    expect(g).toMatchObject({ pagina: 14, aviso: "" });
    const e = combinarEncargo({ enc, pol: conGarantia(pol, g), hayPoliza: true });
    expect(coberturaDePoliza(e)).toBe('Cubrimos los "escapes".\nContenido: Hasta el 100 %.\n\nValor de nuevo, continente: Se indemniza a valor de nuevo.');
  });
  it("si se corta se aprovecha y se avisa", () => {
    const g = leerGarantia(r.slice(0, r.indexOf("escapes") + 7), "Daños por agua");
    expect(g.texto).toBe('Cubrimos los "escapes'); expect(g.aviso).toMatch(/a medias/);
  });
  it("si falla o no está, se dice y los datos de la póliza se quedan", () => {
    expect(leerGarantia(SIN_CONEXION, "Robo").aviso).toMatch(/texto de la garantía/);
    expect(leerGarantia("<nombre></nombre><texto></texto>").aviso).toMatch(/No he encontrado/);
    expect(conGarantia(pol, leerGarantia(null))).toBe(pol);
  });
  it("dos garantías en el mismo texto no lo repiten", () => {
    expect(coberturaDePoliza({ garantia: "Daños por agua, Robo", descripciones: { "Daños por agua, Robo": { texto: "T" } } })).toBe("T");
  });
});

describe("datos del riesgo", () => {
  it("se normalizan; lo que no consta o no es válido queda vacío", () => {
    expect(datosRiesgoPoliza(pol)).toMatchObject({ construccionPoliza: "pluri_manzana_16_40", superficiePoliza: "92", anoPoliza: "1998", estadoPoliza: "Reformado", valorNuevo: { continente: { contratado: "si", limite: "40" }, contenido: { contratado: "no" } } });
    expect(datosRiesgoPoliza({ claveConstruccion: "inventada", superficie: "no consta", anoConstruccion: "", estado: "regular" })).toEqual({ construccionPoliza: "", superficiePoliza: "", anoPoliza: "", estadoPoliza: "" });
  });
  it("rellenan la Sección 1 sin pisar lo del perito", () => {
    const e = combinarEncargo({ enc, pol });
    expect(rellenoRiesgo({}, e)).toMatchObject({ tipoRiesgo: "Piso / Apartamento", tipoArqKey: "pluri_manzana_16_40", tipoArqNivel1: "Residencial", superficieConstruida: "92", estado: "Reformado" });
    expect(rellenoRiesgo({ superficieConstruida: "80", tipoArqKey: "unif_aislada" }, e)).not.toHaveProperty("superficieConstruida");
    expect(e.capitalContinente).toBe("120000");
  });
  it("en hogar, si la póliza no trae capital se usa el del encargo", () =>
    expect(combinarEncargo({ enc: { ...enc, capitalContinente: "90000" }, pol: { capitalContinente: "0" } }).capitalContinente).toBe("90000"));
  it("el tipo de construcción y el estado se piden revisar; la superficie, con su página", () => {
    const propuesta = combinarEncargo({ enc, pol });
    const e = { ...propuesta, trazaIA: { propuesta, polizaIA: { origenes: { superficie: { pagina: 2, cita: "Superficie: 92 m2" } } } } };
    const ls = lineasInforme({ encargo: e, s1: rellenoRiesgo({}, e) }), de = id => ls.find(l => l.id === id);
    expect(de("s1.tipoArqKey").estado).toBe("revisar"); expect(de("s1.estado").estado).toBe("revisar");
    expect(de("s1.superficieConstruida")).toMatchObject({ estado: "ok", origen: { texto: "Póliza, pág. 2: «Superficie: 92 m2»" } });
    expect(de("encargo.valorNuevo.continente.contratado").estado).toBe("revisar");
  });
  it("una póliza nueva actualiza los tres niveles del tipo de construcción", () => {
    const antes = datosRiesgoPoliza(pol), ahora = datosRiesgoPoliza({ claveConstruccion: "com_comercio" });
    expect(derivadosDelEncargo({ s1: rellenoRiesgo({}, antes), encargo: {} }, antes, ahora).s1).toMatchObject({ tipoArqKey: "com_comercio", tipoArqNivel1: "No residencial" });
  });
  it("cada clave tiene sus tres niveles", () => expect(tipoConstruccion("host_hoteles").slice(2)).toEqual(["Uso hostelería", "No residencial"]));
});

describe("valor de nuevo", () => {
  const p = (x = {}) => ({ id: 1, uds: 1, p: 1000, depr: true, pctDepr: 30, garantia: "continente", perceptor: "Asegurado", ...x });
  const s3 = (partida, valorNuevo) => ({ partidas: [partida], valorNuevo }), total = s => sumReal(getPartidas(s));
  const c = limite => ({ continente: { limite }, contenido: null });
  it("no se descuenta la depreciación hasta el límite, ni nunca si no hay límite", () => {
    expect(total(s3(p(), c(40)))).toBe(1000);
    expect(total(s3(p({ pctDepr: 40 }), c(40)))).toBe(1000);
    expect(total(s3(p({ pctDepr: 90 }), c(null)))).toBe(1000);
  });
  it("por encima del límite se descuenta entera", () => expect(total(s3(p({ pctDepr: 41 }), c(40)))).toBeCloseTo(590));
  it("va por bloques: contenido sin contratar se deprecia", () => expect(total(s3(p({ garantia: "contenido" }), c(null)))).toBeCloseTo(700));
  it("no alcanza a los bienes de un perjudicado", () => {
    expect(total(s3(p({ perceptor: "Perjudicado" }), c(null)))).toBeCloseTo(700);
    expect(total({ ...s3(p({ perceptor: "Vecina" }), c(null)), perjudicados: [{ nombre: "Vecina" }] })).toBeCloseTo(700);
  });
  it("un expediente anterior calcula como siempre, aunque la póliza dijera valor de nuevo", () => {
    expect(total(s3(p()))).toBeCloseTo(700);
    expect(rellenoValorNuevo({}, { valorNuevoContinente: true })).toEqual({});
    expect(conValorNuevo(p(), {})).toEqual(p());
  });
  it("la valoración copia lo que diga la póliza y lo sigue si el perito lo cambia", () => {
    const e = combinarEncargo({ enc, pol }), r = rellenosDelInforme({ encargo: e, s3: {} }).s3;
    expect(r.valorNuevo).toEqual({ continente: { limite: 40 }, contenido: null });
    expect(rellenoValorNuevo(r, e)).toEqual({});
    expect(rellenoValorNuevo(r, { valorNuevo: { continente: { contratado: "no" } } })).toEqual({ valorNuevo: { continente: null, contenido: null } });
    expect(calcIndemnizacion({}, {}, { ...s3(p(), r.valorNuevo) })).toBe(1000);
  });
  it("si hay depreciación marcada, el informe explica qué se hace y pide revisarlo", () => {
    const l = lineasInforme({ encargo: {}, s3: s3(p(), c(40)) }).find(x => x.id === "calculo.valorNuevo");
    expect(l).toMatchObject({ estado: "revisar", valor: "1 oficio se paga a nuevo, sin descontar la depreciación" });
  });
});

describe("apartados y tablas", () => {
  it("ninguna línea se queda sin caja", () => {
    const ls = lineasInforme({ encargo: { ...combinarEncargo({ enc, pol }), modalidadVisita: "PRESENCIAL" }, s3: { modoValoracion: "factura" } }, { esAtmosferico: true });
    SECCIONES_INFORME.forEach((_, n) => expect(enBloques(ls, n).flatMap(b => b.lineas).map(l => l.id).sort()).toEqual(ls.filter(l => l.sec === n && l.tipo !== "fotos").map(l => l.id).sort()));
  });
  it("las líneas de una factura van a continente o a contenido", () =>
    expect(partidasDeFactura({ partidas: [{ garantia: "contenido" }, {}, { garantia: "otra" }] }).map(p => p.garantia)).toEqual(["contenido", "continente", "continente"]));
});

it("los cortes del servidor se explican", () => {
  expect(fallosServidor(413)).toMatch(/3 MB/); expect(fallosServidor(504)).toMatch(/tardado demasiado/); expect(fallosServidor(500)).toBe("");
  expect(mensajeErrorIA('{"_apiError":true,"_status":504}')).toMatch(/tardado demasiado/);
});
