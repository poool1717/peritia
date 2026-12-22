// lib/dominio/calculo.js
//
// Motor de cálculo de PERIT.IA, extraído de components/Peritia.jsx en el
// Sprint 4 (Foundation Refactor), Fase 0 — Safety Net.
//
// Extracción mínima y quirúrgica: solo funciones puras y sus datos de
// referencia directos (baremo de reparación, módulos de arquitectura,
// provincias). Ninguna lógica se ha modificado — el contenido de cada
// función es una copia exacta de la que había en Peritia.jsx.
//
// No incluye: estado, hooks, JSX, efectos, llamadas a IA, a Supabase ni a
// ninguna API. No incluye tampoco lógica de interfaz, meteorología ni
// interpretación de respuestas de IA — fuera del alcance de esta extracción,
// aunque también sean funciones puras (ver el informe de cierre de esta
// fase para la justificación de dónde se traza el límite).

// Baremo de reparaciones (precios base sin IVA). Campos:
//   oficio · desc (partida) · u (unidad) · p (precio base €) · rend (rendimiento ud/h)
//   dano (tipo de daño) · cond (condición de activación) · det (descripción)
// La partida "Costos indirectos" lleva indirecto:true → su importe = 8% del subtotal.
export const BAREMO = [
  // ── ALBAÑILERÍA ──
  {oficio:"ALBAÑILERÍA",desc:"Demolición de pavimento existente",u:"m²",p:18,rend:8,dano:"Sustitución de baldosa",cond:"Siempre",det:"Retirada de pavimento hasta soporte"},
  {oficio:"ALBAÑILERÍA",desc:"Demolición de revestimiento vertical",u:"m²",p:16,rend:7,dano:"Humedad",cond:"Si hay azulejo",det:"Picado de azulejo en paredes"},
  {oficio:"ALBAÑILERÍA",desc:"Picado de enlucido",u:"m²",p:12,rend:10,dano:"Humedad",cond:"Siempre",det:"Retirada de yeso deteriorado"},
  {oficio:"ALBAÑILERÍA",desc:"Repicado y saneado",u:"m²",p:14,rend:8,dano:"Humedad",cond:"Siempre",det:"Saneado por humedad"},
  {oficio:"ALBAÑILERÍA",desc:"Enlucido con mortero",u:"m²",p:18,rend:6,dano:"Humedad / Rotura de tubería",cond:"Siempre",det:"Regularización de superficies"},
  {oficio:"ALBAÑILERÍA",desc:"Formación de pavimento",u:"m²",p:22,rend:5,dano:"Sustitución de baldosa",cond:"Si procede",det:"Capa de mortero y preparación"},
  {oficio:"ALBAÑILERÍA",desc:"Suministro baldosa cerámica",u:"m²",p:20,rend:null,dano:"Sustitución de baldosa",cond:"Siempre",det:"Material cerámico estándar"},
  {oficio:"ALBAÑILERÍA",desc:"Colocación baldosa cerámica",u:"m²",p:28,rend:5,dano:"Sustitución de baldosa",cond:"Siempre",det:"Instalación y rejuntado"},
  {oficio:"ALBAÑILERÍA",desc:"Reparación de agujero en pared",u:"u",p:25,rend:4,dano:"Daño menor",cond:"Si procede",det:"Pequeña reparación puntual"},
  {oficio:"ALBAÑILERÍA",desc:"Cierre de cata en pladur",u:"u",p:45,rend:2,dano:"Rotura de tubería",cond:"Si se abre pared",det:"Cierre de registro"},
  {oficio:"ALBAÑILERÍA",desc:"Gestión de escombros",u:"u",p:35,rend:null,dano:"Humedad / Baldosa / Tubería",cond:"Si hay retirada",det:"Retirada y transporte"},
  {oficio:"ALBAÑILERÍA",desc:"Protecciones previas",u:"u",p:20,rend:null,dano:"Cualquier siniestro",cond:"Siempre",det:"Plásticos, cintas, cubiertas"},
  {oficio:"ALBAÑILERÍA",desc:"Desplazamiento albañil",u:"u",p:25,rend:null,dano:"Cualquier siniestro",cond:"Siempre",det:"Desplazamiento del operario"},
  // ── PINTURA ──
  {oficio:"PINTURA",desc:"Preparación de superficies",u:"m²",p:6,rend:15,dano:"Humedad / Reparaciones",cond:"Siempre",det:"Lijado y masillado"},
  {oficio:"PINTURA",desc:"Pintura plástica en paredes",u:"m²",p:10,rend:18,dano:"Humedad / Tubería / Reparaciones",cond:"Siempre",det:"Dos manos"},
  {oficio:"PINTURA",desc:"Pintura en techo",u:"m²",p:11,rend:16,dano:"Humedad",cond:"Si afecta techo",det:"Dos manos"},
  {oficio:"PINTURA",desc:"Esmaltado de carpintería",u:"m²",p:22,rend:6,dano:"Daño carpintería",cond:"Si procede",det:"Puertas, marcos, rodapiés"},
  {oficio:"PINTURA",desc:"Pintura puerta de entrada",u:"u",p:45,rend:2,dano:"Daño carpintería",cond:"Si procede",det:"Interior/exterior"},
  {oficio:"PINTURA",desc:"Reparación de pequeñas fisuras",u:"u",p:18,rend:5,dano:"Daño menor",cond:"Si procede",det:"Masilla y retoque"},
  // ── LAMPISTERÍA ──
  {oficio:"LAMPISTERÍA",desc:"Localización de fuga",u:"u",p:45,rend:1,dano:"Rotura de tubería",cond:"Siempre",det:"Pruebas y detección"},
  {oficio:"LAMPISTERÍA",desc:"Sustitución de tubería",u:"ml",p:28,rend:3,dano:"Rotura de tubería",cond:"Siempre",det:"Tubería + accesorios"},
  {oficio:"LAMPISTERÍA",desc:"Reparación de sifón/desagüe",u:"u",p:35,rend:2,dano:"Daño fontanería",cond:"Si procede",det:"Sustitución parcial"},
  {oficio:"LAMPISTERÍA",desc:"Sustitución de grifo",u:"u",p:65,rend:2,dano:"Daño fontanería",cond:"Si procede",det:"Material e instalación"},
  {oficio:"LAMPISTERÍA",desc:"Prueba de estanqueidad",u:"u",p:25,rend:2,dano:"Rotura de tubería",cond:"Siempre",det:"Comprobación final"},
  {oficio:"LAMPISTERÍA",desc:"Desplazamiento fontanero",u:"u",p:25,rend:null,dano:"Cualquier siniestro",cond:"Siempre",det:"Desplazamiento del operario"},
  // ── ELECTRICIDAD ──
  {oficio:"ELECTRICIDAD",desc:"Sustitución de mecanismo eléctrico",u:"u",p:22,rend:6,dano:"Daño eléctrico",cond:"Siempre",det:"Interruptor o enchufe"},
  {oficio:"ELECTRICIDAD",desc:"Reparación punto de luz",u:"u",p:35,rend:3,dano:"Daño eléctrico",cond:"Si procede",det:"Cableado y conexión"},
  {oficio:"ELECTRICIDAD",desc:"Sustitución de luminaria",u:"u",p:55,rend:2,dano:"Daño eléctrico",cond:"Si procede",det:"Material e instalación"},
  {oficio:"ELECTRICIDAD",desc:"Revisión instalación eléctrica",u:"u",p:40,rend:2,dano:"Daño eléctrico",cond:"Si hay riesgo",det:"Comprobación general"},
  {oficio:"ELECTRICIDAD",desc:"Desplazamiento electricista",u:"u",p:25,rend:null,dano:"Cualquier siniestro",cond:"Siempre",det:"Desplazamiento del operario"},
  // ── CARPINTERÍA ──
  {oficio:"CARPINTERÍA",desc:"Desmontaje de puerta",u:"u",p:25,rend:3,dano:"Daño carpintería",cond:"Si se sustituye",det:"Retirada de hoja y herrajes"},
  {oficio:"CARPINTERÍA",desc:"Suministro de puerta",u:"u",p:95,rend:null,dano:"Daño carpintería",cond:"Si no es reparable",det:"Material estándar"},
  {oficio:"CARPINTERÍA",desc:"Montaje de puerta",u:"u",p:65,rend:2,dano:"Daño carpintería",cond:"Si se sustituye",det:"Instalación completa"},
  {oficio:"CARPINTERÍA",desc:"Reparación de marco",u:"u",p:35,rend:2,dano:"Daño carpintería",cond:"Si es reparable",det:"Ajustes y refuerzos"},
  {oficio:"CARPINTERÍA",desc:"Sustitución de cerradura",u:"u",p:55,rend:2,dano:"Daño carpintería",cond:"Si está dañada",det:"Cerradura completa + instalación"},
  {oficio:"CARPINTERÍA",desc:"Ajustes de carpintería",u:"u",p:25,rend:3,dano:"Daño carpintería",cond:"Si procede",det:"Revisión general"},
  {oficio:"CARPINTERÍA",desc:"Desplazamiento carpintero",u:"u",p:25,rend:null,dano:"Cualquier siniestro",cond:"Siempre",det:"Desplazamiento del operario"},
  // ── CERRAJERÍA ──
  {oficio:"CERRAJERÍA",desc:"Apertura de puerta",u:"u",p:65,rend:1,dano:"Apertura urgente",cond:"Siempre",det:"Intervención urgente"},
  {oficio:"CERRAJERÍA",desc:"Sustitución de bombín",u:"u",p:45,rend:2,dano:"Apertura urgente",cond:"Si se rompe",det:"Material e instalación"},
  {oficio:"CERRAJERÍA",desc:"Reparación de cierre",u:"u",p:30,rend:2,dano:"Daño cerrajería",cond:"Si procede",det:"Ajustes y engrase"},
  {oficio:"CERRAJERÍA",desc:"Desplazamiento cerrajero",u:"u",p:25,rend:null,dano:"Cualquier siniestro",cond:"Siempre",det:"Desplazamiento del operario"},
  // ── LIMPIEZA ──
  {oficio:"LIMPIEZA",desc:"Limpieza final de obra",u:"u",p:45,rend:null,dano:"Cualquier siniestro",cond:"Si procede",det:"Retirada de polvo y restos"},
  {oficio:"LIMPIEZA",desc:"Limpieza por siniestro",u:"u",p:55,rend:null,dano:"Siniestro con suciedad",cond:"Siempre",det:"Agua, barro, hollín"},
  {oficio:"LIMPIEZA",desc:"Desinfección",u:"u",p:35,rend:null,dano:"Aguas sucias",cond:"Si procede",det:"Tratamiento químico"},
  // ── AUXILIARES ──
  {oficio:"AUXILIARES",desc:"Desplazamiento general",u:"u",p:25,rend:null,dano:"Cualquier siniestro",cond:"Siempre",det:"Desplazamiento aplicable a cualquier oficio"},
  {oficio:"AUXILIARES",desc:"Medios auxiliares",u:"u",p:15,rend:null,dano:"Cualquier siniestro",cond:"Si procede",det:"Escaleras, herramientas, EPIs"},
  {oficio:"AUXILIARES",desc:"Costos indirectos",u:"u",p:0,rend:null,dano:"Cualquier siniestro",cond:"Siempre",det:"Gestión, coordinación (8% del total)",indirecto:true},
];
// % de costes indirectos sobre el subtotal de las demás partidas
export const PCT_INDIRECTO = 8;

// Tablas módulos arquitectura 2025 — [Básica, Media, Alta] €/m²
export const TABLAS_ARQ = {
  "17":{unif_aislada:[772.07,1148.06,1721.72],unif_hilera_menos10:[666.93,939.04,1387.21],unif_hilera_10_25:[639.69,894.93,1317.77],unif_hilera_mas25:[612.47,844.59,1243.31],unif_garaje:[383.18,449.09,581.68],unif_almacen:[357.22,397.58,550.83],unif_instalaciones:[369.25,382.18,514.37],pluri_bloque_menos16:[629.56,787.58,1089.77],pluri_bloque_16_40:[633.36,715.7,1002.62],pluri_bloque_mas40:[556.72,669.18,941.42],pluri_manzana_menos16:[608.03,730.85,961.9],pluri_manzana_16_40:[572.56,682.49,894.34],pluri_manzana_mas40:[537.73,630.21,818.42],pluri_garaje:[343.91,372.8,448.12],pluri_almacen:[338.21,365.28,459.98],pluri_instalaciones:[340.75,342.46,379.6],pluri_oficinas:[443.36,532.91,683.66],pluri_locales:[233.08,268.27,308.83],ofic_oficinas:[822.11,1003.79,1488.83],ofic_diafanas:[459.83,520.98,658.47],com_locales_resid:[362.28,410.46,562.62],com_comercio:[720.77,831.05,1176.3],ind_naves:[301.49,323.79,404.9],ind_edificios:[583.33,614.83,748.42],ind_cobertizos:[200.15,203.15,232.97],ind_almacenes_agric:[146.3,154.64,164.45],gar_planta_baja:[312.88,336.03,413.94],gar_semisotano:[389.51,418.34,515.33],gar_2_3_sotano:[443.36,476.16,586.56],gar_exterior:[232.44,249.65,307.52],sin_uso_local:[244.48,281.39,323.94],host_hostales:[734.7,796.42,1001.4],host_hoteles:[982.98,1133.38,1721.21],host_residencias:[789.8,894.85,1233.67],host_restaurantes:[877.84,1037.6,1589.78],host_cafeterias:[721.4,852.7,1306.46],host_camping:[570.03,617.91,776.95],dep_polideportivo:[810.07,822.22,1039.31],dep_piscina_cubierta:[825.9,870.5,1125.71],dep_pistas:[106.4,108,136.52],dep_piscinas_exterior:[422.45,437.24,567.35],dep_vestuarios:[668.2,704.28,910.75],dep_graderio_desc:[243.85,252.38,327.49],dep_graderio_cub:[376.85,390.04,506.11],esp_discotecas:[827.18,953.73,1308.59],esp_salas_fiestas:[1034.28,1232.86,1677.6],esp_centros_culturales:[1238.22,1695.13,2168.12],esp_stands:[1371.86,2067.4,2661.42],doc_universidades:[967.15,1076.44,1413.98],doc_colegios:[696.07,754.54,969.62],san_hospitales:[1277.49,1397.58,1651.8],san_ambulatorios:[985.52,1058.44,1244.71],san_dispensarios:[818.3,862.49,1001.6],rel_iglesias:[1067.85,1125.51,1466.15],rel_capillas:[800.57,896.64,1168.84],rel_seminarios:[730.27,795.99,1007.77],fun_nichos_sobre:[335.05,363.2,436.57],fun_nichos_bajo:[419.29,454.5,546.32],fun_panteon:[994.37,1371.25,1988.75],fun_tanatorio:[822.74,948.62,1285.12],tra_estacion:[1239.49,1343.6,1716.69],pen_carcel:[1131.18,1383.44,1598.36],urb_urbanizacion:[89.94,98.39,126.18]},
  "25":{unif_aislada:[751.99,1118.21,1676.93],unif_hilera_menos10:[649.58,914.61,1351.13],unif_hilera_10_25:[623.06,871.66,1283.49],unif_hilera_mas25:[596.54,822.62,1210.96],unif_garaje:[373.22,437.42,566.55],unif_almacen:[347.92,387.24,536.5],unif_instalaciones:[359.65,372.23,500.99],pluri_bloque_menos16:[613.19,767.1,1061.43],pluri_bloque_16_40:[616.89,697.08,976.54],pluri_bloque_mas40:[542.24,651.77,916.94],pluri_manzana_menos16:[592.21,711.84,936.88],pluri_manzana_16_40:[557.67,664.74,871.08],pluri_manzana_mas40:[523.74,613.82,797.13],pluri_garaje:[334.97,363.11,436.46],pluri_almacen:[329.42,355.78,448.01],pluri_instalaciones:[331.88,333.55,369.72],pluri_oficinas:[431.83,519.05,665.87],pluri_locales:[227.02,261.29,300.8],ofic_oficinas:[800.72,977.68,1450.11],ofic_diafanas:[447.86,507.43,641.34],com_locales_resid:[352.86,399.79,547.99],com_comercio:[702.02,809.43,1145.7],ind_naves:[293.64,315.37,394.37],ind_edificios:[568.16,598.84,728.95],ind_cobertizos:[194.94,197.87,226.91],ind_almacenes_agric:[142.5,150.62,160.17],gar_planta_baja:[304.74,327.29,403.17],gar_semisotano:[379.39,407.46,501.92],gar_2_3_sotano:[431.83,463.78,571.31],gar_exterior:[226.4,243.16,299.53],sin_uso_local:[238.12,274.08,315.51],host_hostales:[715.6,775.7,975.36],host_hoteles:[957.41,1103.9,1676.44],host_residencias:[769.26,871.57,1201.58],host_restaurantes:[855.01,1010.62,1548.42],host_cafeterias:[702.64,830.52,1272.48],host_camping:[555.2,601.85,756.74],dep_polideportivo:[789,800.83,1012.28],dep_piscina_cubierta:[804.42,847.86,1096.43],dep_pistas:[103.64,105.2,132.97],dep_piscinas_exterior:[411.47,425.87,552.59],dep_vestuarios:[650.81,685.96,887.06],dep_graderio_desc:[237.5,245.81,318.97],dep_graderio_cub:[367.04,379.89,492.95],esp_discotecas:[805.66,928.93,1274.56],esp_salas_fiestas:[1007.38,1200.8,1633.97],esp_centros_culturales:[1206.01,1651.04,2111.73],esp_stands:[1336.19,2013.63,2592.2],doc_universidades:[941.99,1048.44,1377.2],doc_colegios:[677.96,734.91,944.39],san_hospitales:[1244.26,1361.23,1608.84],san_ambulatorios:[959.88,1030.91,1212.33],san_dispensarios:[797.02,840.06,975.56],rel_iglesias:[1040.07,1096.24,1428.02],rel_capillas:[779.75,873.32,1138.43],rel_seminarios:[711.27,775.28,981.56],fun_nichos_sobre:[326.34,353.75,425.21],fun_nichos_bajo:[408.38,442.68,532.12],fun_panteon:[968.51,1335.59,1937.03],fun_tanatorio:[801.34,923.94,1251.69],tra_estacion:[1207.25,1308.65,1672.04],pen_carcel:[1101.76,1347.45,1556.79],urb_urbanizacion:[87.6,95.84,122.9]},
  "43":{unif_aislada:[794.23,1181.02,1771.13],unif_hilera_menos10:[686.07,965.99,1427.02],unif_hilera_10_25:[658.05,920.62,1355.59],unif_hilera_mas25:[630.04,868.82,1278.98],unif_garaje:[394.19,461.99,598.37],unif_almacen:[367.47,408.99,566.63],unif_instalaciones:[379.85,393.14,529.13],pluri_bloque_menos16:[647.63,810.19,1121.05],pluri_bloque_16_40:[651.54,736.24,1031.39],pluri_bloque_mas40:[572.7,688.39,968.45],pluri_manzana_menos16:[625.48,751.82,989.5],pluri_manzana_16_40:[588.99,702.08,920.01],pluri_manzana_mas40:[553.16,648.3,841.91],pluri_garaje:[353.78,383.5,460.98],pluri_almacen:[347.92,375.76,473.17],pluri_instalaciones:[350.53,352.28,390.49],pluri_oficinas:[456.08,548.21,703.28],pluri_locales:[239.77,275.97,317.69],ofic_oficinas:[845.69,1032.59,1531.56],ofic_diafanas:[473.02,535.93,677.36],com_locales_resid:[372.67,422.24,578.77],com_comercio:[741.46,854.9,1210.06],ind_naves:[310.14,333.08,416.51],ind_edificios:[600.07,632.47,769.89],ind_cobertizos:[205.89,208.98,239.65],ind_almacenes_agric:[150.5,159.08,169.16],gar_planta_baja:[321.86,345.67,425.82],gar_semisotano:[400.7,430.34,530.12],gar_2_3_sotano:[456.08,489.83,603.39],gar_exterior:[239.12,256.82,316.35],sin_uso_local:[251.5,289.47,333.23],host_hostales:[755.79,819.28,1030.14],host_hoteles:[1011.2,1165.91,1770.6],host_residencias:[812.47,920.53,1269.07],host_restaurantes:[903.04,1067.39,1635.4],host_cafeterias:[742.1,877.17,1343.96],host_camping:[586.39,635.65,799.25],dep_polideportivo:[833.32,845.81,1069.14],dep_piscina_cubierta:[849.6,895.49,1158.01],dep_pistas:[109.46,111.1,140.44],dep_piscinas_exterior:[434.57,449.78,583.64],dep_vestuarios:[687.38,724.49,936.89],dep_graderio_desc:[250.84,259.62,336.89],dep_graderio_cub:[387.66,401.23,520.63],esp_discotecas:[850.91,981.11,1346.15],esp_salas_fiestas:[1063.96,1268.24,1725.75],esp_centros_culturales:[1273.75,1743.78,2230.35],esp_stands:[1411.24,2126.73,2737.8],doc_universidades:[994.91,1107.33,1454.55],doc_colegios:[716.04,776.19,997.44],san_hospitales:[1314.16,1437.69,1699.21],san_ambulatorios:[1013.8,1088.82,1280.43],san_dispensarios:[841.79,887.25,1030.35],rel_iglesias:[1098.5,1157.81,1508.24],rel_capillas:[823.55,922.37,1202.38],rel_seminarios:[751.22,818.84,1036.69],fun_nichos_sobre:[344.67,373.62,449.1],fun_nichos_bajo:[431.32,467.54,562.01],fun_panteon:[1022.91,1410.6,2045.83],fun_tanatorio:[846.35,975.84,1322],tra_estacion:[1275.06,1382.16,1765.96],pen_carcel:[1163.65,1423.14,1644.23],urb_urbanizacion:[92.52,101.22,129.8]},
  "08":{unif_aislada:[818.46,1217.06,1825.17],unif_hilera_menos10:[707,995.46,1470.56],unif_hilera_10_25:[678.13,948.71,1396.95],unif_hilera_mas25:[649.27,895.34,1318.01],unif_garaje:[406.21,476.08,616.63],unif_almacen:[378.68,421.47,583.93],unif_instalaciones:[391.44,405.14,545.27],pluri_bloque_menos16:[667.4,834.91,1155.25],pluri_bloque_16_40:[671.42,758.7,1062.86],pluri_bloque_mas40:[590.17,709.4,998],pluri_manzana_menos16:[644.56,774.77,1019.7],pluri_manzana_16_40:[606.96,723.5,948.08],pluri_manzana_mas40:[570.04,668.09,867.59],pluri_garaje:[364.58,395.21,475.04],pluri_almacen:[358.54,387.23,487.61],pluri_instalaciones:[361.22,363.03,402.41],pluri_oficinas:[470,564.93,724.73],pluri_locales:[247.08,284.39,327.38],ofic_oficinas:[871.5,1064.1,1578.29],ofic_diafanas:[487.46,552.29,698.03],com_locales_resid:[384.04,435.13,596.43],com_comercio:[764.08,880.98,1246.98],ind_naves:[319.6,343.25,429.23],ind_edificios:[618.38,651.77,793.39],ind_cobertizos:[212.17,215.36,246.96],ind_almacenes_agric:[155.09,163.94,174.32],gar_planta_baja:[331.68,356.22,438.81],gar_semisotano:[412.92,443.48,546.29],gar_2_3_sotano:[470,504.77,621.8],gar_exterior:[246.41,264.65,326],sin_uso_local:[259.17,298.31,343.4],host_hostales:[778.85,844.28,1061.58],host_hoteles:[1042.05,1201.49,1824.63],host_residencias:[837.26,948.62,1307.8],host_restaurantes:[930.59,1099.96,1685.3],host_cafeterias:[764.75,903.94,1384.97],host_camping:[604.28,655.04,823.64],dep_polideportivo:[858.74,871.62,1101.76],dep_piscina_cubierta:[875.53,922.81,1193.35],dep_pistas:[112.8,114.49,144.72],dep_piscinas_exterior:[447.83,463.51,601.44],dep_vestuarios:[708.35,746.6,965.47],dep_graderio_desc:[258.5,267.55,347.17],dep_graderio_cub:[399.5,413.48,536.52],esp_discotecas:[876.88,1011.05,1387.22],esp_salas_fiestas:[1096.43,1306.94,1778.41],esp_centros_culturales:[1312.63,1796.99,2298.4],esp_stands:[1454.3,2191.63,2821.34],doc_universidades:[1025.26,1141.12,1498.94],doc_colegios:[737.89,799.88,1027.88],san_hospitales:[1354.26,1481.56,1751.05],san_ambulatorios:[1044.74,1122.04,1319.5],san_dispensarios:[867.47,914.33,1061.79],rel_iglesias:[1132.01,1193.14,1554.26],rel_capillas:[848.68,950.52,1239.07],rel_seminarios:[774.14,843.82,1068.32],fun_nichos_sobre:[355.19,385.02,462.8],fun_nichos_bajo:[444.48,481.81,579.15],fun_panteon:[1054.13,1453.64,2108.26],fun_tanatorio:[872.18,1005.62,1362.34],tra_estacion:[1313.97,1424.34,1819.85],pen_carcel:[1199.15,1466.57,1694.41],urb_urbanizacion:[95.34,104.3,133.76]},
  "07":{unif_aislada:[782.45,1163.51,1744.88],unif_hilera_menos10:[675.9,951.67,1405.87],unif_hilera_10_25:[648.3,906.97,1335.5],unif_hilera_mas25:[620.7,855.95,1260.03],unif_garaje:[388.34,455.14,589.5],unif_almacen:[362.02,402.92,558.24],unif_instalaciones:[374.22,387.31,521.29],pluri_bloque_menos16:[638.03,798.18,1104.44],pluri_bloque_16_40:[641.88,725.33,1016.1],pluri_bloque_mas40:[564.22,678.18,954.09],pluri_manzana_menos16:[616.21,740.68,974.84],pluri_manzana_16_40:[580.26,691.67,906.38],pluri_manzana_mas40:[544.96,638.69,829.43],pluri_garaje:[348.54,377.81,454.15],pluri_almacen:[342.77,370.19,466.16],pluri_instalaciones:[345.33,347.06,384.71],pluri_oficinas:[449.32,540.08,692.85],pluri_locales:[236.21,271.88,312.98],ofic_oficinas:[833.16,1017.29,1508.86],ofic_diafanas:[466.01,527.99,667.33],com_locales_resid:[367.16,415.99,570.19],com_comercio:[730.46,842.23,1192.12],ind_naves:[305.54,328.15,410.34],ind_edificios:[591.17,623.1,758.48],ind_cobertizos:[202.84,205.88,236.1],ind_almacenes_agric:[148.27,156.73,166.66],gar_planta_baja:[317.08,340.55,419.51],gar_semisotano:[394.76,423.97,522.26],gar_2_3_sotano:[449.32,482.56,594.45],gar_exterior:[235.57,253.01,311.66],sin_uso_local:[247.77,285.18,328.3],host_hostales:[744.59,807.14,1014.88],host_hoteles:[996.2,1148.63,1744.36],host_residencias:[800.43,906.89,1250.26],host_restaurantes:[889.65,1051.57,1611.16],host_cafeterias:[731.11,864.17,1324.04],host_camping:[577.69,626.23,787.4],dep_polideportivo:[820.96,833.27,1053.29],dep_piscina_cubierta:[837.01,882.21,1140.85],dep_pistas:[107.84,109.46,138.35],dep_piscinas_exterior:[428.13,443.12,574.98],dep_vestuarios:[677.18,713.75,923],dep_graderio_desc:[247.13,255.77,331.89],dep_graderio_cub:[381.92,395.29,512.92],esp_discotecas:[838.31,966.56,1326.2],esp_salas_fiestas:[1048.19,1249.45,1700.18],esp_centros_culturales:[1254.88,1717.94,2197.29],esp_stands:[1390.32,2095.22,2697.22],doc_universidades:[980.16,1090.92,1433],doc_colegios:[705.43,764.69,982.66],san_hospitales:[1294.68,1416.38,1674.02],san_ambulatorios:[998.77,1072.68,1261.45],san_dispensarios:[829.31,874.1,1015.08],rel_iglesias:[1082.21,1140.65,1485.88],rel_capillas:[811.34,908.7,1184.56],rel_seminarios:[740.09,806.69,1021.32],fun_nichos_sobre:[339.56,368.08,442.44],fun_nichos_bajo:[424.93,460.62,553.67],fun_panteon:[1007.75,1389.7,2015.51],fun_tanatorio:[833.81,961.37,1302.41],tra_estacion:[1256.16,1361.68,1739.78],pen_carcel:[1146.4,1402.04,1619.87],urb_urbanizacion:[91.15,99.72,127.88]},
  "00":{unif_aislada:[783.84,1165.57,1747.97],unif_hilera_menos10:[677.1,953.35,1408.36],unif_hilera_10_25:[649.45,908.58,1337.86],unif_hilera_mas25:[621.8,857.46,1262.26],unif_garaje:[389.03,455.94,590.55],unif_almacen:[362.66,403.64,559.23],unif_instalaciones:[374.88,388,522.21],pluri_bloque_menos16:[639.16,799.59,1106.39],pluri_bloque_16_40:[643.02,726.61,1017.9],pluri_bloque_mas40:[565.21,679.38,955.78],pluri_manzana_menos16:[617.3,741.99,976.56],pluri_manzana_16_40:[581.29,692.9,907.98],pluri_manzana_mas40:[545.93,639.82,830.9],pluri_garaje:[349.16,378.49,454.95],pluri_almacen:[343.37,370.85,466.99],pluri_instalaciones:[345.94,347.68,385.39],pluri_oficinas:[450.12,541.04,694.08],pluri_locales:[236.63,272.36,313.54],ofic_oficinas:[834.64,1019.09,1511.53],ofic_diafanas:[466.84,528.92,668.51],com_locales_resid:[367.8,416.72,571.2],com_comercio:[731.76,843.72,1194.23],ind_naves:[306.08,328.73,411.07],ind_edificios:[592.22,624.2,759.83],ind_cobertizos:[203.2,206.25,236.52],ind_almacenes_agric:[148.53,157,166.95],gar_planta_baja:[317.65,341.15,420.25],gar_semisotano:[395.46,424.72,523.18],gar_2_3_sotano:[450.12,483.42,595.5],gar_exterior:[235.99,253.46,312.21],sin_uso_local:[248.21,285.69,328.88],host_hostales:[745.91,808.56,1016.67],host_hoteles:[997.97,1150.66,1747.45],host_residencias:[801.84,908.49,1252.48],host_restaurantes:[891.23,1053.43,1614.01],host_cafeterias:[732.4,865.7,1326.38],host_camping:[578.72,627.34,788.8],dep_polideportivo:[822.42,834.75,1055.16],dep_piscina_cubierta:[838.49,883.77,1142.87],dep_pistas:[108.03,109.65,138.6],dep_piscinas_exterior:[428.89,443.9,576],dep_vestuarios:[678.38,715.02,924.63],dep_graderio_desc:[247.56,256.23,332.48],dep_graderio_cub:[382.59,395.99,513.83],esp_discotecas:[839.79,968.28,1328.54],esp_salas_fiestas:[1050.05,1251.66,1703.18],esp_centros_culturales:[1257.1,1720.98,2201.18],esp_stands:[1392.78,2098.92,2702],doc_universidades:[981.89,1092.85,1435.53],doc_colegios:[706.68,766.04,984.4],san_hospitales:[1296.97,1418.89,1676.98],san_ambulatorios:[1000.54,1074.58,1263.68],san_dispensarios:[830.78,875.65,1016.88],rel_iglesias:[1084.13,1142.67,1488.51],rel_capillas:[812.78,910.31,1186.66],rel_seminarios:[741.4,808.12,1023.13],fun_nichos_sobre:[340.16,368.73,443.22],fun_nichos_bajo:[425.68,461.43,554.65],fun_panteon:[1009.53,1392.16,2019.08],fun_tanatorio:[835.28,963.08,1304.71],tra_estacion:[1258.39,1364.09,1742.86],pen_carcel:[1148.43,1404.53,1622.73],urb_urbanizacion:[91.31,99.89,128.1]},
};

export const getModuloArq = (provCode, key, calidad) => {
  const tbl = TABLAS_ARQ[provCode] || TABLAS_ARQ["00"];
  const ci = calidad==="Alta"?2:calidad==="Básica"?0:1;
  return tbl[key]?.[ci] || 0;
};
export const getFactorArq = key => {
  if(!key) return 1.486;
  if(key.startsWith("unif_")||key.startsWith("pluri_")) return 1.486;
  if(key.startsWith("urb_")) return 1.366;
  return 1.618;
};
export const calcVPreexCont = (m2, provCode, arqKey, calidad) =>
  parseFloat(m2||0) * getModuloArq(provCode, arqKey, calidad) * getFactorArq(arqKey);

// Normaliza texto para comparar: sin tildes, en minúsculas y sin espacios
// sobrantes. "Daños por agua" y "DANOS  POR AGUA" pasan a ser iguales.
export const norm = s => String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"")
  .toLowerCase().replace(/\s+/g," ").trim();

export const PROVINCIAS = [
  {v:"07",l:"Baleares"},{v:"08",l:"Barcelona"},{v:"17",l:"Girona"},
  {v:"25",l:"Lleida"},{v:"28",l:"Madrid"},{v:"29",l:"Málaga"},{v:"33",l:"Asturias"},
  {v:"35",l:"Las Palmas"},{v:"38",l:"S.C.Tenerife"},{v:"41",l:"Sevilla"},
  {v:"43",l:"Tarragona"},{v:"46",l:"Valencia"},{v:"00",l:"Otras"},
];

// Nombres alternativos con los que una provincia puede llegar escrita en un
// encargo o en una póliza. La comparación era exacta, así que un encargo real
// que dice "GERONA" no encontraba "Girona": el cálculo caía a la tabla
// genérica "Otras" y usaba precios por m² equivocados, sin avisar de nada.
// El campo Provincia es de texto libre, así que esto pasaba a menudo.
const ALIAS_PROVINCIA = {
  "gerona": "17",
  "lerida": "25",
  "islas baleares": "07", "illes balears": "07", "balears": "07",
  "santa cruz de tenerife": "38", "tenerife": "38", "s.c. tenerife": "38",
  "las palmas de gran canaria": "35",
};

// Busca la provincia sin importar mayúsculas, tildes ni espacios sobrantes.
// Devuelve null si de verdad no está en la lista, para que quien llame decida
// qué hacer en vez de recibir un dato equivocado sin enterarse.
export const findProvincia = nombre => {
  const n = norm(nombre);
  if(!n) return null;
  const exacta = PROVINCIAS.find(p => norm(p.l) === n || p.v === n);
  if(exacta) return exacta;
  const code = ALIAS_PROVINCIA[n];
  return code ? PROVINCIAS.find(p => p.v === code) : null;
};

export const fmt  = n => new Intl.NumberFormat("es-ES",{minimumFractionDigits:2,maximumFractionDigits:2}).format(+n||0);
export const fmtE = n => `${fmt(n)} €`;


// Normaliza valores monetarios extraídos por IA (6.000,00 → 6000 | 6000.00 → 6000 | 25.000 → 25000)
export const parseCap = v => {
  if(!v && v!==0) return 0;
  // Un número ya calculado no tiene formato que interpretar: 245.125 es 245,125.
  if(typeof v==="number") return Number.isFinite(v)?Math.abs(v):0;
  // Primero se aísla la cifra del texto que la rodea, y solo después se decide
  // si está en formato español o anglosajón.
  //
  // Por qué: los importes no llegan limpios. Una póliza real escribe
  // "6.000,00 euros" con la palabra entera, un encargo escribe "6.000,00 €",
  // y un PDF mete espacios duros. Cuando ese texto sobraba, la cifra no
  // encajaba con el patrón español de abajo, caía al caso genérico y
  // "1.388.139,45 euros" se convertía en 1,388. Con un capital así la regla
  // proporcional inventa un infraseguro del 99,9 % y la indemnización
  // propuesta se desploma, sin ningún mensaje de error. Caso real verificado:
  // ver tests/caso-real-01.test.js.
  //
  // Se coge el grupo de dígitos MÁS LARGO de la cadena, no el primero, para
  // que un "Pág. 11: 6.000,00 euros" siga dando 6000 y no 11.
  const trozos = String(v).match(/-?\d[\d.,\s\u00A0\u202F]*\d|-?\d/g);
  if(!trozos) return 0;
  const s = trozos
    .map(t => t.replace(/[\s\u00A0\u202F]/g, ""))
    .reduce((a, b) => (b.replace(/\D/g, "").length > a.replace(/\D/g, "").length ? b : a));
  // Spanish format: 6.000,00
  if(/^[\d.]+,\d{1,2}$/.test(s)) return parseFloat(s.replace(/\./g,"").replace(",","."));
  // Solo puntos y grupos de tres cifras: son miles ("25.000", "1.388.139").
  // Un importe en euros no lleva tres decimales. "0.125" no entra.
  if(/^-?[1-9]\d{0,2}(\.\d{3})+$/.test(s)) return parseFloat(s.replace(/\D/g,""));
  // Remove all non-numeric except dot/comma, then parse
  const clean = s.replace(/[^0-9.,]/g,"").replace(",",".");
  return parseFloat(clean)||0;
};

// ─── CÁLCULO DE PARTIDAS (fuente única de verdad) ────────────────────────────
// Baremo: sin IVA (iva=0). Factura/presupuesto: IVA del documento.
// V.Real = V.Repos × (1 − Depr%) + IVA €
export const calcPartida = p => {
  const vRepos = (p.uds||1)*(p.p||0);
  const ivaAmt = vRepos*((p.iva??0)/100);
  const vReal  = vRepos*(1-(p.depr?(p.pctDepr||0):0)/100)+ivaAmt;
  return {vRepos, ivaAmt, vReal};
};
// Valor de nuevo contratado (regla aprobada por Pol el 22-12-2026): la
// depreciación que marca el perito no se descuenta, salvo que supere el límite
// que fija la póliza; entonces se descuenta entera. Sin límite, nunca.
//   s3.valorNuevo: { continente: {limite: 40 | null} | null, contenido: … }
// Los expedientes anteriores no tienen `valorNuevo` y calculan como siempre. Lo
// de un perjudicado no se paga con la garantía del asegurado: no se aplica.
export const conValorNuevo = (p, s3) => {
  if(!p.depr || !s3?.valorNuevo) return p;
  const v = s3.valorNuevo[p.garantia==="contenido"?"contenido":"continente"];
  const deTercero = /^perjudicado/i.test(p.perceptor||"") || (s3.perjudicados||[]).some(x=>x.nombre && x.nombre===p.perceptor);
  if(!v || deTercero || (v.limite!=null && (p.pctDepr||0)>v.limite)) return p;
  return {...p, depr:false, sinDepreciar:p.pctDepr||0};
};
// Resuelve el importe de las partidas de "costes indirectos" (indirecto:true):
// su precio = PCT_INDIRECTO % del subtotal de reposición de las demás partidas.
export const resolvePartidas = rows => {
  const baseRepos = rows.filter(p=>!p.indirecto).reduce((a,p)=>a+(p.uds||1)*(p.p||0),0);
  return rows.map(p=>p.indirecto?{...p,uds:1,p:+(baseRepos*PCT_INDIRECTO/100).toFixed(2)}:p);
};
// Partidas activas (con cobertura), con costes indirectos ya calculados. Fuente única: s3.partidas
export const getPartidas = s3 => resolvePartidas((s3?.partidas||[]).filter(p=>p.cobertura!==false).map(p=>conValorNuevo(p,s3)));
export const sumRepos = rows => rows.reduce((a,p)=>a+(p.uds||1)*(p.p||0),0);
export const sumIVA   = rows => rows.reduce((a,p)=>a+calcPartida(p).ivaAmt,0);
export const sumReal  = rows => rows.reduce((a,p)=>a+calcPartida(p).vReal,0);
// Reglas proporcionales por bloque (continente / contenido)
//   regla = capital asegurado / valor preexistente  (solo si hay infraseguro)
export const calcReglas = (enc, s1) => {
  enc=enc||{}; s1=s1||{};
  const prov = findProvincia(enc.provincia);
  const arqKey = s1.tipoArqKey || "unif_aislada";
  const primerRiesgo = !!enc.primerRiesgo;
  // Continente
  const capCont = parseCap(s1.capContOverride!=null?s1.capContOverride:enc.capitalContinente);
  const vPreexCalc = calcVPreexCont(s1.superficieConstruida, prov?.v||"00", arqKey, s1.calidad||"Media");
  const vPreexCont = primerRiesgo ? capCont : vPreexCalc;
  const reglaCont = (!primerRiesgo && vPreexCont>0 && capCont>0 && capCont<vPreexCont) ? (capCont/vPreexCont) : 1;
  // Contenido
  const capCont2 = parseCap(s1.capCont2Override!=null?s1.capCont2Override:enc.capitalContenido);
  const vPreexContenido = s1.vPreexContenido!=null?parseCap(s1.vPreexContenido):capCont2;
  const reglaContenido = (vPreexContenido>0 && capCont2>0 && capCont2<vPreexContenido) ? (capCont2/vPreexContenido) : 1;
  return {continente:reglaCont, contenido:reglaContenido, capCont, vPreexCont, capCont2, vPreexContenido,
    infraCont:(reglaCont<1)?((vPreexCont-capCont)/vPreexCont*100):0,
    infraContenido:(reglaContenido<1)?((vPreexContenido-capCont2)/vPreexContenido*100):0};
};
// Compat: regla del continente (callers antiguos)
export const calcRegla = (enc, s1) => calcReglas(enc, s1).continente;
// Regla efectiva de una partida según su garantía y si el bloque tiene la regla activada
export const reglaPartida = (p, reglas, s3) => {
  const isCont = (p.garantia||"continente")==="contenido";
  const on = isCont ? !!s3?.reglaContenido : !!s3?.reglaContinente;
  return on ? (isCont?reglas.contenido:reglas.continente) : 1;
};
// Valor ajustado total (Σ V.Real × regla por partida) e indemnización
export const sumAjustado = (enc, s1, s3) => {
  const reglas = calcReglas(enc, s1);
  return getPartidas(s3).reduce((a,p)=>a+calcPartida(p).vReal*reglaPartida(p,reglas,s3),0);
};
export const calcIndemnizacion = (enc, s1, s3) => Math.max(0, sumAjustado(enc,s1,s3)-parseCap(s3?.franquiciaVal||enc?.franquicia));
// Frase de indemnización según modo de valoración y perceptor (asegurado/perjudicado/reparador)
export const fraseIndemn = (s3, indemn) => {
  const modo = s3?.modoValoracion||"baremo";
  if(modo==="baremo") return "";
  const eur = fmt(indemn)+" €";
  const perceptor = {reparador:"Reparador",perjudicado:"Perjudicado"}[s3?.perceptorTipo]||"Asegurado";
  if(s3?.perceptorTipo==="reparador") return `Se propone indemnización de la siguiente manera:\nINDEMNIZACION:\n${perceptor}: ${eur}`;
  if(modo==="presupuesto") return `A la espera de aportación de la factura, se propone indemnización a valor real sin IVA de la siguiente manera:\nINDEMNIZACION:\n${perceptor}: ${eur}`;
  return `Se propone indemnización de la siguiente manera:\nINDEMNIZACION:\n${perceptor}: ${eur} (IVA incl.)`;
};

// Busca en el BAREMO la partida que corresponde al texto devuelto por la IA.
// Antes se exigía una coincidencia casi literal, así que un cambio de tilde o
// una palabra de más dejaban la partida sin precio (aparecía a 0 €). Ahora:
//   1) coincidencia exacta ignorando tildes/mayúsculas
//   2) una contiene a la otra
//   3) la que más palabras significativas comparte (mínimo la mitad)
export const matchBaremo = txt => {
  const t = norm(txt);
  if(!t) return null;
  const exacta = BAREMO.find(b=>norm(b.desc)===t);
  if(exacta) return exacta;
  const contiene = BAREMO.find(b=>{const n=norm(b.desc);return n&&(t.includes(n)||n.includes(t));});
  if(contiene) return contiene;
  const pal = t.split(" ").filter(w=>w.length>3);
  if(!pal.length) return null;
  let mejor=null, max=0;
  for(const b of BAREMO){
    const nb = norm(b.desc);
    const hits = pal.filter(w=>nb.includes(w)).length;
    if(hits>max){ max=hits; mejor=b; }
  }
  return max>=Math.ceil(pal.length/2) ? mejor : null;
};
