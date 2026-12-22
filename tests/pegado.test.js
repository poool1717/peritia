import { describe, it, expect } from "vitest";
import { unirLineas } from "../lib/dominio/pegado.js";

describe("pegar desde un PDF", () => {
  it("une los renglones de una frase y conserva el párrafo", () => {
    expect(unirLineas("El asegurado manifiesta que el día 3 de diciembre se\nprodujo una fuga de agua en la cocina que afectó al\ntecho de la planta inferior.\nEl fontanero reparó la avería ese mismo día y aportó la\nfactura correspondiente."))
      .toBe("El asegurado manifiesta que el día 3 de diciembre se produjo una fuga de agua en la cocina que afectó al techo de la planta inferior.\nEl fontanero reparó la avería ese mismo día y aportó la factura correspondiente.");
  });
  it("quita el guion de una palabra partida, pero no el de un código", () => {
    expect(unirLineas("Los daños se limitan a la repara-\nción del techo de la cocina.")).toBe("Los daños se limitan a la reparación del techo de la cocina.");
    expect(unirLineas("Expediente de referencia número AX-\n2041 abierto por la compañía aseguradora")).toContain("AX- 2041");
  });
  it("respeta los párrafos, y une una frase cortada por un salto de página", () => {
    expect(unirLineas("Primer párrafo que ocupa toda la línea.\n\nSegundo párrafo.")).toBe("Primer párrafo que ocupa toda la línea.\n\nSegundo párrafo.");
    expect(unirLineas("La garantía comprende los daños causados\n\npor el agua en los bienes asegurados.")).toBe("La garantía comprende los daños causados por el agua en los bienes asegurados.");
  });
  it("respeta las listas", () => {
    const t = "Quedan excluidos de esta garantía los daños siguientes:\n- Los causados por falta de mantenimiento.\n- La reparación de grifos.\na) Goteras.";
    expect(unirLineas(t)).toBe(t);
  });
  it("no junta datos en columna, direcciones ni texto de una línea", () => {
    const t = "Tomador: Persona Simulada\nDirección: Calle Inventada, 1, 08001 Barcelona\nTeléfono: 000";
    expect(unirLineas(t)).toBe(t);
    expect(unirLineas("Pintor\nFontanero")).toBe("Pintor\nFontanero");
    expect(unirLineas("Una sola línea\n")).toBe("Una sola línea\n");
  });
});
