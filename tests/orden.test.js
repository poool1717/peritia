import { describe, it, expect } from "vitest";
import { moverA, moverFoto } from "../lib/dominio/orden.js";
const l = ["a", "b", "c", "d"].map((id, orden) => ({ id, orden })), ids = x => x.map(y => y.id).join("");

describe("cambiar el orden", () => {
  it("sube, baja y salta sin perder nada", () => {
    expect(ids(moverA(l, "c", "b"))).toBe("acbd"); expect(ids(moverA(l, "a", "d"))).toBe("bcda"); expect(ids(moverA(l, "d", "a"))).toBe("dabc");
  });
  it("si algo no existe, no cambia", () => { expect(moverA(l, "z", "a")).toBe(l); expect(moverA(l, "a", undefined)).toBe(l); });
  it("las fotos ordenadas a mano ya no siguen el orden de subida", () => expect(moverFoto(l, "d", "a")[0]).toEqual({ id: "d" }));
});
