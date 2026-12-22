// Guía de primer uso y comprobación de «Mi perfil».
// Capa pura, sin React ni red. Tests en tests/guiaInicio.test.js.

export const PASOS_GUIA = [
  { titulo: "1. Sube el encargo", texto: "Pulsa «Nuevo encargo» y añade el encargo y la póliza; también puedes poner la fecha de visita, fotos, notas y facturas. La aplicación lee los datos por ti." },
  { titulo: "2. Revisa y completa", texto: "Comprueba los datos, añade la visita, las partidas y las fotos. Lo que falta te lo indica en cada paso." },
  { titulo: "3. Redacta con ayuda", texto: "La aplicación propone el texto de cada sección. Tú lo lees y lo cambias como quieras." },
  { titulo: "4. Exporta", texto: "Descarga el informe en PDF o en Word. Tus datos de firma salen de «Mi perfil»." },
];

const clave = id => `peritia_guia_${id || "anon"}`;
// `almacen` puede no existir o estar vetado por el navegador: en ese caso no se insiste.
export const guiaPendiente = (almacen, idUsuario) => {
  try { return !almacen.getItem(clave(idUsuario)); } catch { return false; }
};
export const marcarGuiaVista = (almacen, idUsuario) => {
  try { almacen.setItem(clave(idUsuario), "1"); } catch { /* solo vale para esta visita */ }
};

const limpio = v => String(v ?? "").trim();
// Devuelve los avisos de los datos del perfil (vacío = todo bien). No bloquea guardar el DNI vacío.
export const avisosPerfil = ({ nombre, telefono, dni } = {}) => {
  const a = {};
  if (!limpio(nombre)) a.nombre = "Escribe tu nombre completo: sale en la firma del informe.";
  const tel = limpio(telefono).replace(/[\s.\-()+]/g, "");
  if (tel && !/^\d{9,15}$/.test(tel)) a.telefono = "El teléfono parece incompleto. Ejemplo: 93 118 51 38.";
  const d = limpio(dni);
  if (d && !/^[A-Za-z0-9]{8,10}$/.test(d.replace(/[\s-]/g, ""))) a.dni = "El DNI o NIF parece incompleto. Ejemplo: 12345678Z.";
  return a;
};
