import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { gabineteDesdeFila, textosGabinete, paraCSS, cambiosGabinete, MAX_NOMBRE } from "../lib/dominio/gabinete.js";
import { buildWordHTML, buildPDFHTML } from "../components/Peritia.jsx";

// Caso con facturas y fotos, para que salgan todas las cabeceras del informe.
const img = id => ({ id, name: `f${id}.jpg`, type: "image/jpeg", url: "https://example.invalid/f.jpg", cat: "Factura" });
const caso = { encargo: { numReferencia: "77" }, s1: {}, s2: {}, s3: { facturas: [img(1), img(2)] }, s4: {}, anexos: { fotos: [img(3)] } };
const informes = g => [buildWordHTML({ ...caso, _gabinete: g }), buildPDFHTML({ ...caso, _gabinete: g })];
const DE_SIEMPRE = /GABINETE DE VALORACIONES PERICIALES|GVP|Tarradellas|93\.118\.51\.38/;

describe("gabinete en el informe", () => {
  it("sale el del perito y no queda rastro del que iba fijo", () => {
    for (const h of informes({ nombre: "Peritos Demo", direccion: "Calle Falsa 1 · 600 000 000" })) {
      expect(h).not.toMatch(DE_SIEMPRE);
      expect(h).toContain("Peritos Demo");
      expect(h).toContain("VºBº técnico Peritos Demo");
    }
    expect(informes({ nombre: "Peritos Demo", direccion: "Calle Falsa 1" })[1]).toContain('content:"Calle Falsa 1 — Página "');
  });
  it("perfil sin rellenar: no nombra a ningún gabinete", () => {
    const [word, pdf] = informes({ nombre: "", direccion: "" });
    for (const h of [word, pdf]) expect(h).not.toMatch(DE_SIEMPRE);
    expect(pdf).toContain('content:"Página "');
    expect(word).toContain("'>expediente 77</p>");
  });
  it("base de datos sin las columnas: el informe sale como siempre", () => {
    const [word, pdf] = informes(null);
    for (const h of [word, pdf]) { expect(h).toContain("GABINETE DE VALORACIONES PERICIALES"); expect(h).toContain("VºBº técnico GVP"); }
    expect(pdf).toContain('content:"Avda. Josep Tarradellas, 38 · 08029 Barcelona · Tel: 93.118.51.38 — Página "');
  });
  it("un nombre con símbolos no puede romper el informe", () => {
    const malo = 'A "B" </style><script>x</script> & Hijos';
    for (const h of informes({ nombre: malo, direccion: malo })) {
      expect(h).not.toContain("<script>");
      expect(h.match(/<\/style>/g)).toHaveLength(1);
    }
    expect(paraCSS('a"b\\c<')).toBe("a b c\\3C ");
  });
});

describe("leer y guardar", () => {
  it("sin columnas no se ofrece; vacío es vacío", () => {
    expect(gabineteDesdeFila(null)).toBeNull();
    expect(gabineteDesdeFila([{ gabinete: null, gabinete_direccion: null }])).toEqual({ nombre: "", direccion: "" });
    expect(cambiosGabinete(null, { nombre: "X" })).toEqual({});
  });
  it("solo guarda lo que cambia, limpio y con límite", () => {
    const antes = { nombre: "Demo", direccion: "Calle 1" };
    expect(cambiosGabinete(antes, { nombre: " Demo ", direccion: "Calle 1" })).toEqual({});
    expect(cambiosGabinete(antes, { nombre: "", direccion: "Calle 2" })).toEqual({ gabinete: null, gabinete_direccion: "Calle 2" });
    expect(textosGabinete({ nombre: "x".repeat(200) }).nombre).toHaveLength(MAX_NOMBRE);
  });
});

describe("comentarios: la tabla está cerrada a los demás", () => {
  const sql = readFileSync(new URL("../supabase/migrations/20261222150000_parte_perito.sql", import.meta.url), "utf8");
  it("RLS activo, sin acceso sin sesión y sin permiso para cambiar ni borrar", () => {
    expect(sql).toMatch(/alter table public\.comentarios enable row level security/);
    expect(sql).toMatch(/revoke all on public\.comentarios from anon, authenticated/);
    expect(sql).toMatch(/grant select, insert on public\.comentarios to authenticated/);
    expect(sql).toMatch(/for insert to authenticated with check \(user_id = auth\.uid\(\)\)/);
  });
});
