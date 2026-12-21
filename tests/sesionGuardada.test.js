import { describe, it, expect, vi } from "vitest";
import {
  claveSesion, leerSesionGuardada, guardarSesion, borrarSesionGuardada, restaurarSesion,
} from "../lib/dominio/sesionGuardada.js";

const almacen = (ini = {}) => {
  const d = { ...ini };
  return { d, getItem: k => (k in d ? d[k] : null), setItem: (k, v) => { d[k] = v; }, removeItem: k => { delete d[k]; } };
};
const BD = "https://bd-test.supabase.co";
const sesionOk = { access_token: "tk2", refresh_token: "rt2", user: { id: "u1" }, expires_in: 3600 };

describe("sesión guardada: lectura y escritura", () => {
  it("guarda y lee solo la llave de renovación", () => {
    const s = almacen();
    expect(guardarSesion(s, BD, "rt1")).toBe(true);
    expect(leerSesionGuardada(s, BD)).toBe("rt1");
    expect(s.d[claveSesion(BD)]).not.toMatch(/access_token|password/);
  });
  it("producción y test no comparten sesión", () => {
    const s = almacen(); guardarSesion(s, BD, "rt1");
    expect(leerSesionGuardada(s, "https://otra.supabase.co")).toBeNull();
  });
  it("no falla si no hay almacén o el contenido está corrupto", () => {
    expect(leerSesionGuardada(null, BD)).toBeNull();
    expect(guardarSesion(null, BD, "rt")).toBe(false);
    expect(leerSesionGuardada(almacen({ [claveSesion(BD)]: "{no-json" }), BD)).toBeNull();
    const roto = { getItem: () => { throw new Error("vetado"); }, setItem: () => { throw new Error("vetado"); }, removeItem: () => { throw new Error("vetado"); } };
    expect(leerSesionGuardada(roto, BD)).toBeNull();
    expect(guardarSesion(roto, BD, "rt")).toBe(false);
    expect(() => borrarSesionGuardada(roto, BD)).not.toThrow();
  });
  it("no guarda una llave vacía", () => {
    const s = almacen(); expect(guardarSesion(s, BD, "")).toBe(false); expect(s.d).toEqual({});
  });
});

describe("restaurarSesion (lo que ocurre al recargar la página)", () => {
  it("sin nada guardado no llama a Supabase", async () => {
    const refrescar = vi.fn();
    expect(await restaurarSesion({ storage: almacen(), sbUrl: BD, refrescar, entrar: vi.fn() })).toBe("sin-sesion");
    expect(refrescar).not.toHaveBeenCalled();
  });
  it("restaura la sesión y guarda la llave nueva (la antigua queda inservible)", async () => {
    const s = almacen(); guardarSesion(s, BD, "rt1");
    const entrar = vi.fn().mockResolvedValue(null);
    const refrescar = vi.fn().mockResolvedValue(sesionOk);
    expect(await restaurarSesion({ storage: s, sbUrl: BD, refrescar, entrar })).toBe("ok");
    expect(refrescar).toHaveBeenCalledWith("rt1");
    expect(entrar).toHaveBeenCalledWith({ id: "u1" }, "tk2", sesionOk);
    expect(leerSesionGuardada(s, BD)).toBe("rt2");
  });
  it("llave rechazada por Supabase: se borra y se pide entrar de nuevo", async () => {
    const s = almacen(); guardarSesion(s, BD, "rt1");
    const entrar = vi.fn();
    const r = await restaurarSesion({ storage: s, sbUrl: BD, refrescar: async () => ({ error: "invalid_grant", error_description: "Invalid Refresh Token" }), entrar });
    expect(r).toBe("caducada");
    expect(entrar).not.toHaveBeenCalled();
    expect(leerSesionGuardada(s, BD)).toBeNull();
  });
  it("sin red: no se borra la llave, para poder reintentar", async () => {
    const s = almacen(); guardarSesion(s, BD, "rt1");
    const r = await restaurarSesion({ storage: s, sbUrl: BD, refrescar: async () => { throw new TypeError("Failed to fetch"); }, entrar: vi.fn() });
    expect(r).toBe("sin-red");
    expect(leerSesionGuardada(s, BD)).toBe("rt1");
  });
  it("respuesta sin sesión ni error reconocible: tampoco se borra", async () => {
    const s = almacen(); guardarSesion(s, BD, "rt1");
    expect(await restaurarSesion({ storage: s, sbUrl: BD, refrescar: async () => ({}), entrar: vi.fn() })).toBe("sin-red");
    expect(leerSesionGuardada(s, BD)).toBe("rt1");
  });
  it("cuenta desactivada desde el admin: no se entra y se borra la sesión", async () => {
    const s = almacen(); guardarSesion(s, BD, "rt1");
    const r = await restaurarSesion({ storage: s, sbUrl: BD, refrescar: async () => sesionOk, entrar: async () => "Tu cuenta está desactivada." });
    expect(r).toBe("caducada");
    expect(leerSesionGuardada(s, BD)).toBeNull();
  });
});

// Guardia sobre el código: cerrar sesión debe borrar la llave y entrar/renovar guardarla.
describe("guardia sobre Peritia.jsx", () => {
  it("cierra sesión borrando la llave y guarda la rotada en applySession", async () => {
    const fs = await import("node:fs");
    const src = fs.readFileSync(new URL("../components/Peritia.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/const handleSignOut = \(\) => \{ borrarSesionGuardada\(/);
    expect(src).toMatch(/const applySession[\s\S]{0,200}guardarSesion\(almacenSesion\(\), SB_URL, s\.refresh_token\)/);
    expect(src).toMatch(/restaurarSesion\(\{/);
  });
});
