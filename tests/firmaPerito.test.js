import { describe, it, expect } from "vitest";
import { imagenValida, medidasPNG, imagenInforme, imagenesDesdeFila, cambiosImagenes, CAJA_FIRMA, MAX_IMAGEN } from "../lib/dominio/firmaPerito.js";
import { buildWordHTML, buildPDFHTML } from "../components/Peritia.jsx";

// Cabecera PNG inventada con el ancho y el alto pedidos.
const png = (ancho, alto) => {
  const b = Buffer.alloc(40);
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13]).copy(b);
  b.write("IHDR", 12); b.writeUInt32BE(ancho, 16); b.writeUInt32BE(alto, 20);
  return "data:image/png;base64," + b.toString("base64");
};
const FIRMA = png(600, 100), LOGO = png(200, 200);

describe("imágenes aceptadas", () => {
  it("solo PNG en texto", () => {
    expect(imagenValida(FIRMA)).toBe(FIRMA);
    for (const v of [null, undefined, "", "https://x.es/a.png", "data:image/svg+xml;base64,AAAA", "data:image/png;base64,AAAA"]) expect(imagenValida(v)).toBe("");
  });
  it("nada que pueda colar código en el informe", () => {
    expect(imagenValida(FIRMA + '" onerror="alert(1)')).toBe("");
    expect(imagenValida(FIRMA + "\n<script>")).toBe("");
  });
  it("rechaza lo que la base de datos no admitiría", () => {
    expect(imagenValida(FIRMA.replace(/=*$/, "") + "A".repeat(MAX_IMAGEN))).toBe("");
  });
});

describe("tamaño en el informe", () => {
  it("lee las medidas del PNG", () => { expect(medidasPNG(FIRMA)).toEqual({ ancho: 600, alto: 100 }); });
  it("cabe en su caja sin deformarse, con medidas escritas para Word", () => {
    const h = imagenInforme(FIRMA, CAJA_FIRMA, "Firma");
    expect(h).toContain("width:150.0pt;height:25.0pt");
    expect(h).toContain('width="200" height="33"');
  });
});

describe("lectura y guardado", () => {
  it("si la base de datos no tiene las columnas, no se ofrecen", () => {
    expect(imagenesDesdeFila(null)).toBeNull();
    expect(cambiosImagenes(null, { firma: FIRMA })).toEqual({});
  });
  it("perfil sin imágenes", () => { expect(imagenesDesdeFila([{ firma: null, logo: null }])).toEqual({ firma: "", logo: "" }); });
  it("solo guarda lo que cambia, y quitar deja la columna vacía", () => {
    expect(cambiosImagenes({ firma: "", logo: LOGO }, { firma: FIRMA, logo: LOGO })).toEqual({ firma: FIRMA });
    expect(cambiosImagenes({ firma: FIRMA, logo: "" }, { firma: "", logo: "" })).toEqual({ firma: null });
  });
});

describe("informe exportado", () => {
  const caso = { encargo: { numReferencia: "1" }, s1: {}, s2: {}, s3: {}, s4: {}, anexos: {} };
  const cajas = h => (h.match(/<div class=['"]firma-box['"]>/g) || []).length;
  it("con firma y logo: firma en su sitio, y el VºBº sigue vacío (Word y PDF)", () => {
    for (const f of [buildWordHTML, buildPDFHTML]) {
      const h = f({ ...caso, _imagenesPerito: { firma: FIRMA, logo: LOGO } });
      expect(cajas(h)).toBe(1);
      expect(h.indexOf(LOGO)).toBeGreaterThan(0);
      expect(h.indexOf(LOGO)).toBeLessThan(h.indexOf("<h1>INFORME PERICIAL"));
      expect(h.indexOf(FIRMA)).toBeGreaterThan(h.indexOf("Firma perito:"));
    }
  });
  it("sin imágenes, el informe queda como antes: dos recuadros vacíos y ninguna imagen", () => {
    for (const f of [buildWordHTML, buildPDFHTML]) {
      const h = f(caso);
      expect(cajas(h)).toBe(2);
      expect(h).not.toContain("data:image/png");
    }
  });
});
