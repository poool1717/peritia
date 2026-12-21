// DT-11: rutas y enlaces firmados de los archivos del bucket `anexos`.
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { rutaAnexo, firmarRutas, resolverUrl, rutasDeCaso, conUrlsResueltas, firmarCaso } from "../lib/dominio/anexosAlmacen.js";

const SB = "https://abc.supabase.co";
const PUB = `${SB}/storage/v1/object/public/anexos/`;
const R1 = "u1/i1/fotos/1-a-foto.jpg";
const R2 = "u1/i1/sec3-facturas/2-b-fac.pdf";
const fetchOk = filas => vi.fn(async () => ({ ok: true, json: async () => filas }));
const op = (fetchFn, token = "tk") => ({ sbUrl: SB, apikey: "k", token, fetchFn });

describe("rutaAnexo", () => {
  it("usa path si existe", () => expect(rutaAnexo({ path: R1, url: "x" }, SB)).toBe(R1));
  it("deduce la ruta de una url pública antigua", () => expect(rutaAnexo({ url: PUB + R1 }, SB)).toBe(R1));
  it("acepta una url suelta y quita parámetros", () => expect(rutaAnexo(PUB + R1 + "?t=1", SB)).toBe(R1));
  it("null para data:, blob:, otros sitios y vacío", () => {
    for (const u of ["data:image/png;base64,AAA", "blob:http://x/1", "https://otro.com/a.png", "", undefined])
      expect(rutaAnexo({ url: u }, SB)).toBe(null);
    expect(rutaAnexo(null, SB)).toBe(null);
  });
});

describe("firmarRutas", () => {
  it("pide una sola vez todas las rutas, sin duplicados, y devuelve direcciones completas", async () => {
    const f = fetchOk([{ path: R1, signedURL: `/object/sign/anexos/${R1}?token=t1` }, { path: R2, signedURL: `/object/sign/anexos/${R2}?token=t2` }]);
    const m = await firmarRutas([R1, R2, R1, null], op(f));
    expect(f).toHaveBeenCalledTimes(1);
    expect(JSON.parse(f.mock.calls[0][1].body).paths).toEqual([R1, R2]);
    expect(f.mock.calls[0][0]).toBe(`${SB}/storage/v1/object/sign/anexos`);
    expect(m.get(R1)).toBe(`${SB}/storage/v1/object/sign/anexos/${R1}?token=t1`);
  });
  it("no pide nada sin rutas o sin sesión", async () => {
    const f = fetchOk([]);
    expect((await firmarRutas([], op(f))).size).toBe(0);
    expect((await firmarRutas([R1], op(f, ""))).size).toBe(0);
    expect(f).not.toHaveBeenCalled();
  });
  it("nunca lanza: error de red o respuesta mala dan un mapa vacío", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect((await firmarRutas([R1], op(async () => { throw new Error("red"); }))).size).toBe(0);
    expect((await firmarRutas([R1], op(async () => ({ ok: false })))).size).toBe(0);
  });
  it("ignora las filas con error", async () => {
    const m = await firmarRutas([R1, R2], op(fetchOk([{ path: R1, error: "Not found", signedURL: null }, { path: R2, signedURL: "/object/sign/anexos/x?token=t" }])));
    expect([...m.keys()]).toEqual([R2]);
  });
});

describe("resolverUrl", () => {
  const item = { url: PUB + R1 };
  it("usa la firmada si existe", () => expect(resolverUrl(item, new Map([[R1, "S"]]), SB)).toBe("S"));
  it("si no hay firma, la de siempre (el bucket público sigue funcionando)", () => {
    expect(resolverUrl(item, new Map(), SB)).toBe(item.url);
    expect(resolverUrl(item, null, SB)).toBe(item.url);
  });
  it("un data: se queda como está", () => expect(resolverUrl({ url: "data:image/png;base64,A" }, new Map(), SB)).toBe("data:image/png;base64,A"));
});

describe("expediente completo", () => {
  const caso = {
    anexos: { fotos: [{ id: 1, url: PUB + R1 }, { id: 2, url: "data:image/png;base64,A" }], catastro: [] },
    s3: { facturas: [{ id: 3, url: PUB + R2, path: R2 }, { id: 4, name: "perdida.pdf" }], modo: "x" },
    encargo: { a: 1 },
  };
  it("rutasDeCaso incluye anexos y facturas de la Sección 3", () => expect(rutasDeCaso(caso, SB)).toEqual([R1, R2]));
  it("conUrlsResueltas cambia solo las url y no toca el original", () => {
    const r = conUrlsResueltas(caso, new Map([[R1, "S1"], [R2, "S2"]]), SB);
    expect(r.anexos.fotos.map(f => f.url)).toEqual(["S1", "data:image/png;base64,A"]);
    expect(r.s3.facturas[0].url).toBe("S2");
    expect(r.s3.facturas[1].url).toBeUndefined();
    expect(r.s3.modo).toBe("x");
    expect(r.encargo).toEqual({ a: 1 });
    expect(caso.anexos.fotos[0].url).toBe(PUB + R1);
  });
  it("un expediente vacío no falla", () => {
    expect(conUrlsResueltas({}, new Map(), SB)).toEqual({ anexos: {} });
    expect(rutasDeCaso({}, SB)).toEqual([]);
  });
  it("firmarCaso: si falla la firma, el expediente sale con sus url de siempre", async () => {
    const r = await firmarCaso(caso, op(async () => ({ ok: false })));
    expect(r.anexos.fotos[0].url).toBe(PUB + R1);
  });
});

describe("guardia DT-11 en Peritia.jsx", () => {
  const src = readFileSync(new URL("../components/Peritia.jsx", import.meta.url), "utf8");
  it("ninguna pantalla ni exportación usa la url pública directamente para descargar", () => {
    expect(src).not.toMatch(/fetch\(fac\.url\)/);
  });
  it("las exportaciones firman el expediente antes de generarse", () => {
    expect(src).toMatch(/exportPDF\(await firmarCaso\(/);
    expect(src).toMatch(/exportWord\(await firmarCaso\(/);
  });
  it("las subidas guardan la ruta además de la url", () => {
    expect(src).toMatch(/return \{url:`\$\{ANEXOS_PUBLIC_PREFIX\}\$\{path\}`, path, type\}/);
  });
});

describe("DT-11: la descarga de PDF de la ventana de exportación usa enlaces firmados", () => {
  const src = readFileSync(new URL("../components/Peritia.jsx", import.meta.url), "utf8");
  it("pdfsParaEntregar recibe las direcciones ya firmadas", () => {
    expect(src).toMatch(/pdfsParaEntregar\(docsAparte\.map\(d=>\(\{\.\.\.d,url:urlDeDoc\(d\)\}\)\)\)/);
  });
});
