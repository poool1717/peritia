import { describe, it, expect } from "vitest";
import { crearColaFotos, medidasFoto, nombreFoto } from "../lib/dominio/fotosVisita.js";

const ok = { subir: async f => ({ url: "u-" + f.archivo }), adjuntar: () => true };

describe("cola de fotos", () => {
  it("al subir bien, la foto entra en el informe y sale de la cola", async () => {
    const c = crearColaFotos(), dentro = [];
    const p = c.anadir("A", "f1", { ...ok, adjuntar: i => { dentro.push(i); return true; } });
    expect(c.lista("A")).toHaveLength(1);
    expect(await p).toBe(true);
    expect(dentro).toEqual([{ url: "u-f1" }]);
    expect(c.total()).toBe(0);
  });
  it("si falla la subida, la foto se conserva y se puede reintentar", async () => {
    const c = crearColaFotos();
    await c.anadir("A", "f1", { ...ok, subir: async () => { throw new Error("sin conexión"); } });
    expect(c.lista("A")[0]).toMatchObject({ archivo: "f1", estado: "error", error: "sin conexión" });
    expect(await c.reintentar("A", c.lista("A")[0].id, ok)).toBe(true);
    expect(c.total()).toBe(0);
  });
  it("si se cerró el editor mientras subía, no se pierde ni se sube dos veces", async () => {
    const c = crearColaFotos(); let subidas = 0;
    const subir = async () => { subidas++; return { url: "u" }; };
    await c.anadir("A", "f1", { subir, adjuntar: () => false });
    expect(c.lista("A")[0].estado).toBe("error");
    await c.reintentar("A", c.lista("A")[0].id, { subir, adjuntar: () => true });
    expect(subidas).toBe(1);
    expect(c.total()).toBe(0);
  });
  it("un archivo ya subido que no pudo entrar se añade después a su pestaña, sin volver a subirlo", async () => {
    const c = crearColaFotos(), dentro = [];
    c.aparcar("A", { url: "u" }, "facturas");
    const ops = { subir: () => { throw new Error("no debe subir"); }, adjuntar: (item, foto) => { dentro.push([item.url, foto.destino]); return true; } };
    expect(await c.reintentar("A", c.lista("A")[0].id, ops)).toBe(true);
    expect(dentro).toEqual([["u", "facturas"]]);
    expect(c.total()).toBe(0);
  });
  it("no mezcla expedientes y no reintenta lo que está subiendo", async () => {
    const c = crearColaFotos(); let soltar;
    const p = c.anadir("A", "f1", { ...ok, subir: () => new Promise(r => { soltar = r; }) });
    expect(c.lista("B")).toEqual([]);
    expect(await c.reintentar("A", c.lista("A")[0].id, ok)).toBe(false);
    soltar({ url: "u" });
    expect(await p).toBe(true);
  });
  it("una foto descartada mientras sube no entra en el informe", async () => {
    const c = crearColaFotos(); let soltar, adjuntada = false;
    const p = c.anadir("A", "f1", { subir: () => new Promise(r => { soltar = r; }), adjuntar: () => (adjuntada = true) });
    c.quitar("A", c.lista("A")[0].id); soltar({ url: "u" });
    expect(await p).toBe(false);
    expect(adjuntada).toBe(false);
  });
});

describe("foto", () => {
  it("reduce sin deformar y nunca amplía", () => {
    expect(medidasFoto(4800, 3600)).toEqual({ ancho: 2400, alto: 1800 });
    expect(medidasFoto(3000, 4000)).toEqual({ ancho: 1800, alto: 2400 });
    expect(medidasFoto(800, 600)).toEqual({ ancho: 800, alto: 600 });
  });
  it("el nombre lleva la fecha y la hora", () => expect(nombreFoto(new Date(2026, 0, 5, 9, 7, 3))).toBe("foto-20260105-090703.jpg"));
});
