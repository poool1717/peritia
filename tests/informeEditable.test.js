import { describe, it, expect } from "vitest";
import {
  valorEn, enLista, aplicarCambios, anotarHistorial, confirmar, sinTocar, partidaSinTocar, tablaSinTocar, firmaPartida,
  lineasInforme, lineasPartidas, estadoInforme, extrasDe, anadirExtra, cambiarExtra, quitarExtra, cambiosDeLinea,
} from "../lib/dominio/informeEditable.js";
import { registroExtraccionPartidas } from "../lib/dominio/trazabilidadIA.js";

const P = { id: 1.5, oficio: "Pintor", desc: "Pintar", uds: 2, p: 10, ivaOn: false, iva: 0, depr: false, pctDepr: 0, perceptor: "Asegurado", garantia: "continente", cobertura: true };
const conTabla = (partidas, tipo = "baremo") => ({ partidas, trazaIA: { extracciones: [registroExtraccionPartidas({ tipo, fecha: "x", modelo: "m", documentos: [], partidas: [P] })] } });
const de = (c, id, o) => lineasInforme(c, o).find(l => l.id === id);
const aplica = (c, cambios) => aplicarCambios(c, cambios).nuevo;

describe("editar y deshacer", () => {
  const c = { encargo: { asegurado: "Ana" }, s3: { partidas: [P, { ...P, id: 2 }] } };
  it("cambia por camino, sin tocar el original, y se deshace", () => {
    const { nuevo, inversos } = aplicarCambios(c, { "encargo.asegurado": "Eva", "s2.meteo.texto": "Lluvia" });
    expect(nuevo.encargo.asegurado).toBe("Eva");
    expect(nuevo.s2.meteo.texto).toBe("Lluvia");
    expect(c.encargo.asegurado).toBe("Ana");
    expect(aplica(nuevo, inversos).encargo.asegurado).toBe("Ana");
  });
  it("las partidas van por identificador: deshacer acierta aunque cambie el orden", () => {
    const { nuevo, inversos } = aplicarCambios(c, { [enLista("s3.partidas", 1.5, "p")]: 99 });
    expect(valorEn(nuevo, enLista("s3.partidas", 1.5, "p"))).toBe(99);
    const girado = { ...nuevo, s3: { partidas: [...nuevo.s3.partidas].reverse() } };
    expect(aplica(girado, inversos).s3.partidas.find(p => p.id === 1.5).p).toBe(10);
  });
  it("lo escrito seguido es un solo paso, con el valor del principio", () => {
    let h = anotarHistorial([], { inversos: { a: "" }, sesion: "x", que: "A" });
    h = anotarHistorial(h, { inversos: { a: "h" }, sesion: "x", que: "A" });
    expect(h).toHaveLength(1);
    expect(h[0].inversos.a).toBe("");
    expect(anotarHistorial(h, { inversos: {}, que: "B" })).toHaveLength(2);
  });
});

describe("estado de cada línea", () => {
  it("obligatorio vacío es falta; opcional vacío no cuenta", () => {
    expect(de({ encargo: {} }, "encargo.fechaSiniestro").estado).toBe("falta");
    expect(de({ encargo: {} }, "encargo.numPoliza").estado).toBe("opcional");
  });
  it("el texto de la IA pide revisión; editarlo o darlo por bueno la quita", () => {
    const c = { encargo: { generado: { textos: { "s2.textoAI": "Hola" } } }, s2: { textoAI: "Hola" } };
    const l = de(c, "s2.textoAI");
    expect(l.estado).toBe("revisar");
    expect(de(aplica(c, { "s2.textoAI": "Hola, editado" }), "s2.textoAI").estado).toBe("editado");
    const bueno = aplica(c, confirmar(c, [l]));
    expect(de(bueno, "s2.textoAI").estado).toBe("ok");
    expect(sinTocar(c, "s2.textoAI")).toBe(true);
    expect(sinTocar(bueno, "s2.textoAI")).toBe(false);
  });
  it("un dato confirmado que cambia después se marca como editado, no como correcto sin más", () => {
    const c = { encargo: { asegurado: "Ana", trazaIA: { propuesta: { asegurado: "Ana" } } } };
    expect(de(c, "encargo.asegurado").estado).toBe("ok");
    expect(de(aplica(c, { "encargo.asegurado": "Eva" }), "encargo.asegurado").estado).toBe("editado");
  });
  it("si el documento nuevo dice otra cosa se ve en ámbar y editarlo lo resuelve", () => {
    const c = { encargo: { asegurado: "Eva", discrepancias: { asegurado: "Ana" } } }, l = de(c, "encargo.asegurado");
    expect(l).toMatchObject({ estado: "revisar", nuevo: "Ana" });
    expect(aplica(c, cambiosDeLinea(c, l, "Ana")).encargo.discrepancias).toEqual({});
  });
  it("la fecha de visita solo se pide si hubo visita", () => {
    expect(de({ encargo: { modalidadVisita: "DOCUMENTAL" } }, "encargo.fechaVisita")).toBeUndefined();
    expect(de({ encargo: { modalidadVisita: "PRESENCIAL" } }, "encargo.fechaVisita").estado).toBe("falta");
  });
  it("el IVA de un presupuesto se avisa, sin cambiar el cálculo", () => {
    const s3 = { modoValoracion: "presupuesto", partidas: [{ ...P, ivaOn: true, iva: 21 }] };
    expect(de({ encargo: {}, s3 }, "calculo.iva")).toMatchObject({ estado: "revisar", quitarIVA: true });
    expect(de({ encargo: {}, s3: { ...s3, modoValoracion: "factura" } }, "calculo.iva")).toBeUndefined();
  });
  it("cambiar la garantía o la franquicia arrastra su copia en la valoración", () => {
    const c = { encargo: { garantia: "Robo", franquicia: "100" }, s3: { conceptoGarantia: "Robo", franquiciaVal: "100" } };
    expect(aplica(c, cambiosDeLinea(c, de(c, "encargo.garantia"), "Incendio")).s3.conceptoGarantia).toBe("Incendio");
    expect(aplica(c, cambiosDeLinea(c, de(c, "encargo.franquicia"), "50")).s3.franquiciaVal).toBe("50");
  });
});

describe("partidas", () => {
  const estado = p => lineasPartidas({ s3: conTabla([p]) })[0].estado;
  it("propuesta, editada, sin precio y añadida", () => {
    expect(estado(P)).toBe("revisar");
    expect(estado({ ...P, uds: 3 })).toBe("editado");
    expect(estado({ ...P, p: 0 })).toBe("falta");
    expect(lineasPartidas({ s3: { partidas: [P] } })[0]).toMatchObject({ estado: "ok", origen: "Añadida por ti", importe: 20 });
  });
  it("darla por buena la protege", () => {
    const c = { encargo: {}, s3: conTabla([P]) }, [l] = lineasPartidas(c);
    expect(partidaSinTocar(c, P)).toBe(true);
    const d = aplica(c, confirmar(c, [l]));
    expect(l.firma).toBe(firmaPartida(P));
    expect(partidaSinTocar(d, P)).toBe(false);
    expect(lineasPartidas(d)[0].estado).toBe("ok");
  });
  it("la tabla deja de ser de la IA si se quita o se añade una partida", () => {
    expect(tablaSinTocar({ s3: conTabla([P]) })).toBe(true);
    expect(tablaSinTocar({ s3: conTabla([]) })).toBe(false);
    expect(tablaSinTocar({ s3: conTabla([P, { ...P, id: 7 }]) })).toBe(false);
  });
});

describe("estado del informe", () => {
  it("primero lo que falta, luego lo que hay que revisar; las partidas, agrupadas", () => {
    const e = estadoInforme([{ id: "a", etiqueta: "A", sec: 2, estado: "revisar" }, { id: "b", etiqueta: "B", sec: 4, estado: "falta" }, { id: "c", sec: 0, estado: "ok" }, { id: "d", sec: 0, estado: "opcional" }],
      [{ id: "p1", estado: "revisar", partida: {} }, { id: "p2", estado: "revisar", partida: {} }], [{ id: "z", etiqueta: "Z", falta: true }]);
    expect(e.pendientes.map(p => [p.etiqueta, p.estado])).toEqual([["B", "falta"], ["Z", "falta"], ["A", "revisar"], ["2 partidas", "revisar"]]);
    expect(e).toMatchObject({ falta: 2, revisar: 2, correctos: 1 });
  });
  it("sin partidas, falta la valoración", () => expect(estadoInforme([], []).falta).toBe(1));
});

describe("datos y textos añadidos", () => {
  it("se añaden, se cambian, se quitan, y vacíos no salen en el informe", () => {
    let c = aplica({ encargo: {} }, anadirExtra({}, 2, "dato", "7"));
    expect(extrasDe(c.encargo, 2)).toEqual([]);
    expect(de(c, "extra.7").estado).toBe("falta");
    c = aplica(c, cambiarExtra(c.encargo, "7", { nombre: "Testigo", valor: "Sí" }));
    expect(extrasDe(c.encargo, 2)).toHaveLength(1);
    expect(de(c, "extra.7").estado).toBe("editado");
    expect(aplica(c, quitarExtra(c.encargo, "7")).encargo.extras).toEqual([]);
  });
});
