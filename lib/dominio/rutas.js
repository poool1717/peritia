// ─────────────────────────────────────────────────────────────────────────────
// Dirección de cada pantalla (lo que va detrás de # en el navegador)
//
// Capa de dominio pura: sin React ni navegador. Se prueba en tests/rutas.test.js.
//
// Sirve para que «Atrás» vuelva a la pantalla anterior en vez de sacar de la
// app, y para que al recargar se siga en el mismo informe y paso. Solo lleva el
// identificador interno del expediente: ni nombres ni referencias.
// ─────────────────────────────────────────────────────────────────────────────
import { PASOS } from "./pasosInforme.js";

// "revisar" es el informe completo y editable; los demás, el paso a paso.
const PASOS_EDITOR = ["revisar", ...PASOS.map(p => p.id), "exportar"];
const SIMPLES = { dashboard: "", upload: "nuevo", perfil: "perfil", admin: "admin" };

// lugar: { vista: "dashboard"|"upload"|"perfil"|"admin"|"editor", caso, paso }
export const rutaDe = ({ vista, caso, paso }) =>
  vista === "editor" && caso
    ? `#/informe/${encodeURIComponent(caso)}/${PASOS_EDITOR.includes(paso) ? paso : "encargo"}`
    : `#/${SIMPLES[vista] || ""}`;

// Cualquier dirección que no se reconozca lleva a Inicio.
export const leerRuta = (hash) => {
  const [zona, caso, paso] = String(hash || "").replace(/^#\/?/, "").split("/");
  if (zona === "informe" && caso) {
    let id;
    try { id = decodeURIComponent(caso); } catch { return { vista: "dashboard" }; }
    return { vista: "editor", caso: id, paso: PASOS_EDITOR.includes(paso) ? paso : "encargo" };
  }
  const vista = Object.keys(SIMPLES).find(v => SIMPLES[v] && SIMPLES[v] === zona);
  return { vista: vista || "dashboard" };
};

// ¿El cambio de `antes` a `ahora` añade una pantalla a la que se pueda volver?
// No, si es el primer lugar, si solo ha cambiado el identificador al guardarse
// el expediente, o si se acaba de crear (volver al formulario vacío no sirve).
export const creaPaso = (antes, ahora) => {
  if (!antes) return false;
  if (antes.vista === "upload" && ahora.vista === "editor") return false;
  return antes.vista !== ahora.vista || antes.local !== ahora.local || antes.paso !== ahora.paso;
};

const TITULOS = { upload: "Nuevo encargo", perfil: "Mi perfil", admin: "Administración" };
export const tituloDe = ({ vista, paso }) => {
  const t = vista === "editor" ? (paso === "exportar" ? "Exportar" : paso === "revisar" ? "Revisar informe" : PASOS.find(p => p.id === paso)?.corto) : TITULOS[vista];
  return t ? `${t} · PERIT.IA` : "PERIT.IA";
};
