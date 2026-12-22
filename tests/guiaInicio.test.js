import { describe, it, expect } from "vitest";
import { PASOS_GUIA, guiaPendiente, marcarGuiaVista, avisosPerfil } from "../lib/dominio/guiaInicio.js";

const almacenFalso = () => { const m = {}; return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = v; } }; };

describe("guía de primer uso", () => {
  it("tiene cuatro pasos con título y texto", () => {
    expect(PASOS_GUIA).toHaveLength(4);
    for (const p of PASOS_GUIA) { expect(p.titulo).toBeTruthy(); expect(p.texto).toBeTruthy(); }
  });
  it("se enseña una vez por usuario", () => {
    const a = almacenFalso();
    expect(guiaPendiente(a, "u1")).toBe(true);
    marcarGuiaVista(a, "u1");
    expect(guiaPendiente(a, "u1")).toBe(false);
    expect(guiaPendiente(a, "u2")).toBe(true);
  });
  it("si el navegador veta el almacenamiento, no molesta", () => {
    const roto = { getItem() { throw new Error("vetado"); }, setItem() { throw new Error("vetado"); } };
    expect(guiaPendiente(roto, "u1")).toBe(false);
    expect(() => marcarGuiaVista(roto, "u1")).not.toThrow();
  });
});

describe("avisos de Mi perfil", () => {
  it("datos correctos: sin avisos", () => {
    expect(avisosPerfil({ nombre: "Ana Pérez", telefono: "93 118 51 38", dni: "12345678Z" })).toEqual({});
  });
  it("falta el nombre", () => { expect(avisosPerfil({ nombre: " " }).nombre).toBeTruthy(); });
  it("teléfono y DNI vacíos no dan aviso", () => {
    const a = avisosPerfil({ nombre: "Ana" });
    expect(a.telefono).toBeUndefined(); expect(a.dni).toBeUndefined();
  });
  it("teléfono y DNI incompletos dan aviso", () => {
    const a = avisosPerfil({ nombre: "Ana", telefono: "12345", dni: "123" });
    expect(a.telefono).toBeTruthy(); expect(a.dni).toBeTruthy();
  });
});
