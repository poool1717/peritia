import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { crearColaGuardado } from "../lib/dominio/colaGuardado.js";

const caso = (id, texto) => ({ id, texto });
beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe("cola de guardado", () => {
  it("editar un segundo expediente no cancela el guardado del primero", async () => {
    const guardados = [];
    const cola = crearColaGuardado({ guardar: async c => { guardados.push(c); return true; } });
    cola.programar(caso("A", "a"));
    await vi.advanceTimersByTimeAsync(2000);
    cola.programar(caso("B", "b"));
    await vi.advanceTimersByTimeAsync(5000);
    expect(guardados.map(c => c.id)).toEqual(["A", "B"]);
    expect(cola.pendientes()).toBe(0);
  });

  it("varios cambios seguidos del mismo expediente se guardan una vez, con lo último", async () => {
    const guardar = vi.fn(async () => true);
    const cola = crearColaGuardado({ guardar });
    cola.programar(caso("A", "1")); cola.programar(caso("A", "2"));
    await vi.advanceTimersByTimeAsync(5000);
    expect(guardar).toHaveBeenCalledTimes(1);
    expect(guardar).toHaveBeenCalledWith(caso("A", "2"));
  });

  it("al salir se guarda todo sin esperar", async () => {
    const guardar = vi.fn(async () => true);
    const cola = crearColaGuardado({ guardar });
    cola.programar(caso("A", "a")); cola.programar(caso("B", "b"));
    expect(await cola.todo()).toBe(true);
    await vi.advanceTimersByTimeAsync(10000);
    expect(guardar).toHaveBeenCalledTimes(2);
  });

  it("si falla, lo dice y conserva el cambio", async () => {
    let ok = false;
    const cola = crearColaGuardado({ guardar: async () => { if (!ok) throw new Error("sin red"); return true; } });
    cola.programar(caso("A", "a"));
    expect(await cola.todo()).toBe(false);
    expect(cola.haFallado("A")).toBe(true);
    ok = true;
    expect(await cola.ya("A")).toBe(true);
    expect(cola.haFallado("A")).toBe(false);
    expect(cola.pendientes()).toBe(0);
  });

  it("un cambio hecho mientras se guarda no se da por guardado, y no se solapan", async () => {
    const orden = []; let soltar;
    const cola = crearColaGuardado({ guardar: c => { orden.push("empieza " + c.texto); return new Promise(r => { soltar = () => { orden.push("acaba " + c.texto); r(true); }; }); } });
    cola.anotar(caso("A", "1"));
    const uno = cola.ya("A"); await vi.advanceTimersByTimeAsync(0);
    cola.anotar(caso("A", "2"));
    const dos = cola.ya("A"); await vi.advanceTimersByTimeAsync(0);
    expect(orden).toEqual(["empieza 1"]);
    soltar(); await uno; await vi.advanceTimersByTimeAsync(0);
    expect(cola.pendientes()).toBe(1);
    soltar(); expect(await dos).toBe(true);
    expect(orden).toEqual(["empieza 1", "acaba 1", "empieza 2", "acaba 2"]);
    expect(cola.pendientes()).toBe(0);
  });

  it("un expediente eliminado deja de estar pendiente", async () => {
    const guardar = vi.fn(async () => true);
    const cola = crearColaGuardado({ guardar });
    cola.programar(caso("A", "a")); cola.olvidar("A");
    await vi.advanceTimersByTimeAsync(6000);
    expect(guardar).not.toHaveBeenCalled();
  });
});
