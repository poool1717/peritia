// El proxy del Catastro no puede decir que ha ido bien si no ha traído ningún dato.
// Red simulada; referencia y direcciones ficticias.
import { describe, it, expect, vi, afterEach } from "vitest";
import handler from "../pages/api/catastro.js";

const RC = "0731107EG1303S0001UG";
const llamar = async (body) => {
  let salida;
  const res = { status: () => res, json: (j) => { salida = j; return res; } };
  await handler({ method: "POST", body }, res);
  return salida;
};
const red = (fn) => vi.stubGlobal("fetch", vi.fn(async (url) => {
  const t = fn(String(url));
  if (t == null) throw new Error("sin respuesta");
  return { ok: true, status: 200, headers: { get: () => "text/xml" }, text: async () => t, json: async () => JSON.parse(t) };
}));
afterEach(() => vi.unstubAllGlobals());

describe("api/catastro", () => {
  it("con referencia y el Catastro caído, devuelve error y remite a la consulta manual", async () => {
    red(() => null);
    const r = await llamar({ refCatastral: RC });
    expect(r.ok).toBe(false);
    expect(r.error).toContain("no responde");
    expect(r.error).toContain("a mano");
  });
  it("con dirección, si solo falla la consulta de datos, conserva la referencia y lo avisa", async () => {
    red((u) => u.includes("nominatim") ? '[{"lat":"41.1","lon":"1.2"}]'
      : u.includes("RCCOOR") ? "<pc1>0731107</pc1><pc2>EG1303S</pc2>" : null);
    const r = await llamar({ direccion: "Calle Ficticia 1", municipio: "Tarragona" });
    expect(r.ok).toBe(true);
    expect(r.refCatastral).toBe("0731107EG1303S");
    expect(r.aviso).toContain("no responde");
  });
  it("con datos, no hay aviso", async () => {
    red((u) => u.includes("DNPRC") ? "<bi><luso>Residencial</luso><sfc>90</sfc><ant>1985</ant></bi>" : null);
    const r = await llamar({ refCatastral: RC });
    expect(r.ok).toBe(true);
    expect(r.aviso).toBeNull();
    expect(r.superficie).toBe(90);
  });
});
