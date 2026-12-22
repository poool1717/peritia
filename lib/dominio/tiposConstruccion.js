// ─────────────────────────────────────────────────────────────────────────────
// Tipos de construcción del baremo, en sus tres niveles: categoría, uso y tipo
//
// Capa de dominio pura: sin React ni red. Las usan la Sección 1, el informe
// editable y la lectura de la póliza, que elige una de estas claves.
// ─────────────────────────────────────────────────────────────────────────────
export const ARQ_N2 = {
  "Residencial":["Viviendas unifamiliares","Viviendas plurifamiliares"],
  "No residencial":["Uso oficinas","Uso comercial","Uso industrial y agropecuario","Uso garaje y aparcamiento","Sin uso","Uso hostelería","Uso deportivo","Uso espectáculos","Uso docente","Uso sanitario","Uso religioso","Uso funerario","Uso transportes","Uso penitenciario","Urbanización - Obra civil"],
};
export const ARQ_N3 = {
  "Viviendas unifamiliares":[{k:"unif_aislada",l:"Unifamiliar aislada"},{k:"unif_hilera_menos10",l:"Unifamiliar en hilera (< 10 viviendas)"},{k:"unif_hilera_10_25",l:"Unifamiliar en hilera (10 a 25 viviendas)"},{k:"unif_hilera_mas25",l:"Unifamiliar en hilera (> 25 viviendas)"},{k:"unif_garaje",l:"Garaje en vivienda unifamiliar"},{k:"unif_almacen",l:"Almacenes y trasteros en vivienda unifamiliar"},{k:"unif_instalaciones",l:"Instalaciones y otros en vivienda unifamiliar"}],
  "Viviendas plurifamiliares":[{k:"pluri_bloque_menos16",l:"Bloque aislado (< 16 viviendas)"},{k:"pluri_bloque_16_40",l:"Bloque aislado (16 a 40 viviendas)"},{k:"pluri_bloque_mas40",l:"Bloque aislado (> 40 viviendas)"},{k:"pluri_manzana_menos16",l:"Manzana cerrada (< 16 viviendas)"},{k:"pluri_manzana_16_40",l:"Manzana cerrada (16 a 40 viviendas)"},{k:"pluri_manzana_mas40",l:"Manzana cerrada (> 40 viviendas)"},{k:"pluri_garaje",l:"Garaje en vivienda plurifamiliar"},{k:"pluri_almacen",l:"Almacenes y trasteros en vivienda plurifamiliar"},{k:"pluri_instalaciones",l:"Instalaciones y otros en vivienda plurifamiliar"},{k:"pluri_oficinas",l:"Oficinas en vivienda plurifamiliar"},{k:"pluri_locales",l:"Locales en edificio plurifamiliar (diáfanos)"}],
  "Uso oficinas":[{k:"ofic_oficinas",l:"Oficinas"},{k:"ofic_diafanas",l:"Oficinas diáfanas (sin distribución)"}],
  "Uso comercial":[{k:"com_locales_resid",l:"Locales comerciales en edificios residenciales"},{k:"com_comercio",l:"Comercio"}],
  "Uso industrial y agropecuario":[{k:"ind_naves",l:"Naves industriales"},{k:"ind_edificios",l:"Edificios industriales diáfanos en altura"},{k:"ind_cobertizos",l:"Cobertizos o naves sin cerramientos"},{k:"ind_almacenes_agric",l:"Almacenes agrícolas / Establos"}],
  "Uso garaje y aparcamiento":[{k:"gar_planta_baja",l:"Garajes en planta baja o en altura"},{k:"gar_semisotano",l:"Garajes en semisótano o 1er sótano"},{k:"gar_2_3_sotano",l:"Garajes en 2º o 3er sótano"},{k:"gar_exterior",l:"Aparcamientos exteriores"}],
  "Sin uso":[{k:"sin_uso_local",l:"Local sin uso"}],
  "Uso hostelería":[{k:"host_hostales",l:"Hostales / Pensiones"},{k:"host_hoteles",l:"Hoteles / Aparthoteles / Moteles"},{k:"host_residencias",l:"Residencias para la tercera edad"},{k:"host_restaurantes",l:"Restaurantes"},{k:"host_cafeterias",l:"Cafeterías"},{k:"host_camping",l:"Edificaciones de servicio / Camping"}],
  "Uso deportivo":[{k:"dep_polideportivo",l:"Polideportivo cubierto"},{k:"dep_piscina_cubierta",l:"Piscina cubierta"},{k:"dep_pistas",l:"Pistas descubiertas / Instalación exterior"},{k:"dep_piscinas_exterior",l:"Piscinas al aire libre"},{k:"dep_vestuarios",l:"Vestuarios / Servicios de apoyo deportivo"},{k:"dep_graderio_desc",l:"Graderío descubierto"},{k:"dep_graderio_cub",l:"Graderío cubierto"}],
  "Uso espectáculos":[{k:"esp_discotecas",l:"Discotecas / Casinos culturales / Cines"},{k:"esp_salas_fiestas",l:"Salas de fiestas / Teatros / Auditorios"},{k:"esp_centros_culturales",l:"Centros culturales"},{k:"esp_stands",l:"Stands de feria"}],
  "Uso docente":[{k:"doc_universidades",l:"Universidades / Centros de investigación / Museos / Bibliotecas"},{k:"doc_colegios",l:"Academias / Guarderías / Colegios / Institutos"}],
  "Uso sanitario":[{k:"san_hospitales",l:"Hospitales / Clínicas / Grandes centros sanitarios"},{k:"san_ambulatorios",l:"Ambulatorios / Centros médicos / Consultorios"},{k:"san_dispensarios",l:"Dispensarios / Botiquines"}],
  "Uso religioso":[{k:"rel_iglesias",l:"Centros de culto / Iglesias / Mezquitas"},{k:"rel_capillas",l:"Capillas / Ermitas"},{k:"rel_seminarios",l:"Seminarios / Conventos / Centros parroquiales"}],
  "Uso funerario":[{k:"fun_nichos_sobre",l:"Nichos sobre rasante"},{k:"fun_nichos_bajo",l:"Nichos bajo rasante"},{k:"fun_panteon",l:"Panteón familiar"},{k:"fun_tanatorio",l:"Tanatorio / Crematorio"}],
  "Uso transportes":[{k:"tra_estacion",l:"Estación de trenes / Buses / Metro / Intercambiador"}],
  "Uso penitenciario":[{k:"pen_carcel",l:"Cárcel / Prisión / Centro de menores"}],
  "Urbanización - Obra civil":[{k:"urb_urbanizacion",l:"Urbanización / Plaza / Parque / Cementerio"}],
};

// [clave, nombre, uso, categoría]: los tres niveles en una sola lista.
export const TIPOS_CONSTRUCCION = Object.entries(ARQ_N2).flatMap(([n1, usos]) => usos.flatMap(n2 => (ARQ_N3[n2] || []).map(o => [o.k, o.l, n2, n1])));
export const tipoConstruccion = clave => TIPOS_CONSTRUCCION.find(([k]) => k === clave) || null;
