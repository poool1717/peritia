// Direcciones escritas a mano o copiadas de una póliza («CL ALCALA 48 3º A»): separa calle,
// número y piso, y comprueba que lo que devuelve el mapa es esa misma finca.
// Lógica pura: sin red, sin React.

const limpio = (t) => String(t ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

// Tipos de vía, con sus abreviaturas y sus nombres en catalán, gallego y euskera.
const TIPOS = {
  Calle: "calle cl c cll carrer rua kalea kale",
  Avenida: "avenida av avd avda avinguda avgda avenda etorbidea",
  Plaza: "plaza pl pz pza plza placa praza enparantza",
  Paseo: "paseo ps pso po passeig pg pasealekua",
  Carretera: "carretera ctra cra crta estrada errepidea",
  Camino: "camino cm cno cmno cami bidea",
  Ronda: "ronda rd rda",
  Travesía: "travesia tr trv trva travessera travessia",
  Pasaje: "pasaje pj psje passatge pasaxe ptge",
  Rambla: "rambla rb rbla",
  Glorieta: "glorieta gl gta",
  Bajada: "bajada bda baixada",
  Subida: "subida sbda pujada",
  Cuesta: "cuesta csta",
  Callejón: "callejon cjon callejo",
  Vía: "via",
};
const TIPO_DE = new Map(Object.entries(TIPOS).flatMap(([tipo, formas]) => formas.split(" ").map((f) => [f, tipo])));

// Como figura en el mapa en Cataluña, Baleares y la Comunitat Valenciana.
const EN_CATALAN = { Calle: "Carrer", Avenida: "Avinguda", Plaza: "Plaça", Paseo: "Passeig", Camino: "Camí", Travesía: "Travessera", Pasaje: "Passatge" };

const ABREVIADAS = {
  sta: "santa", sto: "santo", dr: "doctor", dra: "doctora", gral: "general", gnral: "general", fco: "francisco",
  ntra: "nuestra", sra: "senora", ma: "maria", prof: "profesor", ing: "ingeniero", pte: "presidente", hnos: "hermanos",
};
const VACIAS = new Set("de del la el los las l d y i e les els dels da do dos das".split(" "));

const palabras = (t) => limpio(t).replace(/[^a-z0-9ñç]+/g, " ").trim().split(" ").filter(Boolean);
const nucleo = (lista) => lista.map((p) => ABREVIADAS[p] || p).filter((p) => !VACIAS.has(p)).sort().join(" ");

// «48», «48B», «48 bis» → «48», «48b», «48bis»
const numeroLimpio = (t) => limpio(t).replace(/[^a-z0-9]/g, "").replace(/^0+(?=\d)/, "");

// { tipo, nombre, numero, piso } de una dirección. `numero` vacío si no lo hay o no está claro.
export const leerDireccion = (texto) => {
  let t = String(texto ?? "").replace(/\s+/g, " ").trim();
  let tipo = "";
  const m = t.match(/^(c\/|[^\s.,/]+)[\s.,/]*/i);
  const primera = m ? limpio(m[1]).replace(/\/$/, "") : "";
  // «Vía Augusta 3» también cabe aquí: el tipo es Vía y el nombre, Augusta.
  if (m && TIPO_DE.has(primera) && t.length > m[0].length) {
    tipo = TIPO_DE.get(primera);
    t = t.slice(m[0].length);
  }
  // El número es la primera cifra de 1 a 4 dígitos detrás del nombre; «2 de Mayo» es nombre.
  // Las letras solo cuentan pegadas («48B») o si son «bis»/«dup»; «48 3º A» es número y piso.
  const re = /[\s,.]+(?:n[º°o.]*\s*|num(?:ero)?\.?\s*|número\s*)?(\d{1,4}(?:\s*(?:bis|dup)\b|[a-z](?![a-zº°ª]))?)(?=$|[\s,.;/()-])(?!\s+de\s)(?![º°ª])/gi;
  let hallado = null;
  for (const x of t.matchAll(re)) { if (palabras(t.slice(0, x.index)).length) { hallado = x; break; } }
  // En un punto kilométrico o en «s/n» no hay número de finca.
  const nombre = (hallado ? t.slice(0, hallado.index) : t.split(",")[0]).replace(/[\s,.]+$/, "");
  if (!hallado || /\b(km|kil[oó]metro|s\/n|sin n[uú]mero)\b/i.test(nombre)) return { tipo, nombre, numero: "", piso: "" };
  const resto = t.slice(hallado.index + hallado[0].length).replace(/^[\s,.;/-]+/, "");
  // Lo que va detrás del código postal es el municipio, no el piso.
  const piso = resto.split(/\b\d{5}\b/)[0].replace(/[\s,.;-]+$/, "");
  return { tipo, nombre, numero: hallado[1].replace(/^0+(?=\d)/, "").replace(/\s+/g, " ").toUpperCase().replace("BIS", "bis"), piso };
};

// Datos para buscar en el mapa: calle y número, sin el piso y con el tipo de vía completo. El código postal y el municipio
// se toman de sus casillas y, si están vacías, de la propia dirección («…, 28014 Madrid»).
export const prepararBusqueda = ({ direccion = "", municipio = "", provincia = "", cp = "" }) => {
  const d = leerDireccion(direccion);
  const enTexto = String(direccion).match(/\b(\d{5})\b[\s,-]*([^\d,()]*)/);
  const via = `${d.tipo} ${d.nombre}`.trim();
  // Formas de pedir la misma calle: el mapa puede tenerla en catalán o con otro artículo.
  const vias = [...new Set([via, EN_CATALAN[d.tipo] && `${EN_CATALAN[d.tipo]} ${d.nombre}`, d.nombre].filter(Boolean))];
  return {
    ...d, via, vias,
    cp: String(cp).trim() || enTexto?.[1] || "",
    municipio: String(municipio).trim() || enTexto?.[2]?.trim() || "",
    provincia: String(provincia).trim(),
  };
};

const mismaCalle = (busqueda, calle) =>
  String(calle ?? "").split(/\s*\/\s*|\s+-\s+/).some((nombre) => {
    const p = palabras(nombre.replace(/\([^)]*\)/g, "")); // «Passeig de Gràcia (lateral Besòs)»
    const tipo = p.length > 1 ? TIPO_DE.get(p[0]) : undefined;
    if (nucleo(tipo ? p.slice(1) : p) !== nucleo(palabras(busqueda.nombre))) return false;
    // Calle Mayor y Plaza Mayor son sitios distintos. Sin tipo escrito se entiende «calle».
    return !tipo || tipo === (busqueda.tipo || "Calle");
  });

const mismoNumero = (pedido, dado) => {
  const n = numeroLimpio(pedido);
  return !!n && String(dado ?? "").split(/[-;,/]/).some((x) => numeroLimpio(x) === n);
};

export const mismoMunicipio = (pedido, dados) => {
  const partes = (t) => String(t ?? "").split("/").map((x) => nucleo(palabras(x))).filter(Boolean);
  const a = partes(pedido);
  return dados.some((d) => partes(d).some((x) => a.includes(x)));
};

// De los resultados del mapa, el de la finca pedida, o null.
//   candidatos: [{ lat, lng, calle, numero, municipios: [], cp }]
// Tienen que coincidir calle, número y municipio; sin municipio, el código postal. Si hay
// dos fincas distintas que cumplen, no se elige ninguna: los datos serían de otro.
export const elegirFinca = (busqueda, candidatos) => {
  if (!busqueda.numero || !busqueda.nombre) return null;
  const validos = candidatos.filter((c) =>
    mismaCalle(busqueda, c.calle) && mismoNumero(busqueda.numero, c.numero) &&
    (busqueda.municipio ? mismoMunicipio(busqueda.municipio, c.municipios) : !!busqueda.cp && c.cp === busqueda.cp) &&
    (!busqueda.cp || !c.cp || c.cp === busqueda.cp));
  if (!validos.length) return null;
  const [a] = validos;
  const lejos = validos.some((b) => Math.abs(b.lat - a.lat) > 0.0005 || Math.abs(b.lng - a.lng) > 0.0007);
  return lejos ? null : { lat: a.lat, lng: a.lng };
};

const PROVINCIAS = {
  gerona: "girona", lerida: "lleida", alacant: "alicante", castello: "castellon", vizcaya: "bizkaia", guipuzcoa: "gipuzkoa",
  araba: "alava", orense: "ourense", navarra: "nafarroa", "balears illes": "baleares", "balears": "baleares", "baleares islas": "baleares",
  coruna: "coruna", "coruna a": "coruna",
};
// «Comunidad de Madrid», «Región de Murcia», «Principado de Asturias»
const provinciaDe = (t) => limpio(t).replace(/\b(comunidad( foral)?|region|principado|provincia)\b/g, "").split("/").map((x) => nucleo(palabras(x)).replace(/^a | a$/g, "")).filter(Boolean).map((x) => PROVINCIAS[x] || x);

// Centro del municipio pedido, o null si el mapa ha dado otro o hay dos con ese nombre.
export const elegirMunicipio = (busqueda, candidatos) => {
  const prov = provinciaDe(busqueda.provincia);
  const validos = candidatos.filter((c) =>
    c.poblacion && mismoMunicipio(busqueda.municipio, c.municipios) &&
    (!prov.length || !c.provincia || provinciaDe(c.provincia).some((p) => prov.includes(p))));
  if (!validos.length) return null;
  const [a] = validos;
  const lejos = validos.some((b) => Math.abs(b.lat - a.lat) > 0.15 || Math.abs(b.lng - a.lng) > 0.2);
  return lejos ? null : { lat: a.lat, lng: a.lng };
};
