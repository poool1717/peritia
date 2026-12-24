# PERIT.IA — CONTEXT.md
> Estado actual del proyecto y contexto acumulado. Actualizar al cerrar cada sesión.

**Última actualización:** 24 diciembre 2026 (sesión 47, **fichas con estado y barra de avance** en el panel de documentos y círculo de progreso en el informe, solo aspecto. Antes, sesión 46, **colores «Blanco y grafito» y letra Inter**: solo aspecto, sin tocar cálculos ni Supabase. Antes, sesión 45, **mejoras tras el primer caso real de un perito**: la póliza se lee en dos partes, revisión por apartados, oficios en dos tablas. **Cambia el cálculo**: con valor de nuevo contratado la depreciación no se descuenta salvo que supere el límite de la póliza (regla elegida por Pol). Sin cambios en baremo ni Supabase. 982 tests. Rama `claude/project-thread-3vvt57`, PR hacia `test`)

**Anterior:** 22 diciembre 2026 (sesión 44, **los avisos de lectura de documentos dicen «PeritIA está leyendo…»** en vez de «La IA está leyendo…», a petición de Pol. Solo textos de pantalla. 951 tests. Rama `claude/project-thread-3vvt57`, PR hacia `test`)

**Anterior:** 22 diciembre 2026 (sesión 43, **generar, revisar y ampliar el informe en una sola pantalla**: entregas 2, 3 y 4 de la metodología, a petición de Pol. Sin cambios en cálculo, baremo, coberturas ni Supabase (lo nuevo va dentro del JSON de `encargo` y `s3`). 951 tests. Rama `claude/project-thread-3vvt57`, PR hacia `test`)

**Anterior:** 22 diciembre 2026 (sesión 42, **panel de documentos y fecha de visita**: entrega 1 de la nueva metodología aprobada por Pol. Sin cambios en cálculo, baremo, coberturas ni Supabase (los datos nuevos van dentro del JSON de `encargo` y `anexos`). 904 tests. Rama `claude/project-thread-3vvt57`, PR hacia `test`)

**Anterior:** 22 diciembre 2026 (sesión 41, **logo, firma y gabinete del perito en el informe, y comentarios de los peritos**. Migración nueva `20261222150000_parte_perito.sql`, solo para el Supabase de test; pendiente de que la ejecute Pol. Sin cambios en cálculo, baremo ni coberturas. 886 tests. Rama `claude/project-thread-ykckz0`, PR hacia `test`)

**Anterior:** 22 diciembre 2026 (sesión 40, **datos del tiempo fiables y para toda España**, a petición de Pol. Cambia qué se dice cuando falta un dato («Sin datos» en vez de «No»); no cambian los umbrales, el baremo, las coberturas ni Supabase. 869 tests. PR hacia `test`)

**Anterior:** 22 diciembre 2026 (sesión 39, **Catastro con direcciones abreviadas y comprobación de la finca**. Sin cambios en cálculo, baremo, coberturas ni Supabase. 852 tests. Rama `claude/project-thread-rfd9za`; PR hacia `test`)

**Anterior:** 22 diciembre 2026 (sesión 38, **navegación completa y tamaño de letra único**, a petición de Pol. Sin cambios en cálculo, baremo, coberturas ni Supabase. 830 tests. Rama `claude/project-thread-rfd9za`, que incluye la PR #38; PR hacia `test`)

**Anterior:** 22 diciembre 2026 (sesión 37, **«Mi perfil» y guía de primer uso**: pantalla para editar nombre, teléfono y DNI del perito y ventana de cuatro pasos que se abre la primera vez. Sin cambios en cálculo, baremo, coberturas ni Supabase (usa las columnas ya existentes de `perfiles`). 827 tests. Rama `claude/project-thread-ykckz0`)

**Anterior:** 22 diciembre 2026 (sesión 36, **corregidos cinco fallos encontrados al probar toda la app**, tres de ellos con pérdida de datos. Sin cambios en cálculo, baremo, coberturas ni Supabase. 814 tests. Rama `claude/project-thread-rfd9za`, PR hacia `test`)

**Anterior:** 22 diciembre 2026 (sesión 35, **nuevo encargo, editor por pasos, pantalla de exportar y tamaño de letra** (fases B, C y D del rediseño aprobado por Pol). Sin cambios en cálculo, baremo, coberturas ni Supabase. 803 tests. Rama `claude/project-thread-rfd9za`, PR hacia `test`)

**Anterior:** 22 diciembre 2026 (sesión 34, **los importes con punto de miles y sin decimales se leen bien**: «25.000» son 25.000 €, no 25 €. Corregido a petición expresa de Pol. Cambia la lectura de importes, no las fórmulas ni el baremo. 791 tests. Rama `claude/project-thread-rfd9za`, PR hacia `test`)

**Anterior:** 22 diciembre 2026 (sesión 33, **partidas en tarjetas en el móvil, fotos desde la visita y origen de cada dato** (las tres mejoras aprobadas por Pol). Sin cambios en cálculo, baremo, coberturas ni Supabase. 788 tests. Rama `claude/project-thread-rfd9za`, PR hacia `test`)

**Anterior:** 21 diciembre 2026 (sesión 32, **nueva pantalla de Inicio y arreglos para móvil** (fase A del rediseño aprobado por Pol). Sin cambios en cálculo, baremo, coberturas ni Supabase. 759 tests. Rama `claude/project-thread-rfd9za`, PR hacia `test`)

**Anterior:** 21 diciembre 2026 (Catastro: consulta por referencia del encargo, uso del inmueble y aviso de varios inmuebles — ver «Catastro» más abajo)

**Anterior:** 21 diciembre 2026 (sesión 31, medición del tiempo por informe para el piloto — ver «Sesión 31» más abajo)

**Anterior:** 21 diciembre 2026 (sesión 31, **recargar la página ya no cierra la sesión** (DT-03, mitad «persistencia»): se guarda en el navegador solo la llave de renovación y se restaura al abrir. Sin cambios en Supabase, cálculo ni baremo. 685 tests. Rama `claude/project-thread-6tou1g`, derivada de `test`, PR hacia `test`)

**Anterior:** 21 diciembre 2026 (DT-11 fase 1 — **la app ya sabe leer los anexos con enlaces firmados**, funcionando igual con el bucket público de hoy y con el privado de mañana. Sin cambios en Supabase. Ver "DT-11 fase 1" más abajo)

**Anterior:** 21 diciembre 2026 (sesión 31, decisiones P-29, P-30 y P-31 aplicadas — **la exportación se bloquea solo con dos errores; los PDF anexos se entregan por separado; la portada lleva total de daños e indemnización propuesta**. Detalle en «Sesión 31» más abajo. 685 tests.)

**Anterior:** 13 octubre 2026 (sesión 30, corrección de la revisión técnica — **la revisión antes de exportar ya no da errores injustificados**. Modalidad analizada por frase (negación, quién actúa, en qué texto); propuesta de indemnización comparada solo con lo que se paga y con el redondeo de la tabla; cobertura de la póliza literal; datos del encargo y partidas escapados; secundarios del flujo de exportación. Sin cambios en cálculo, baremo, cobertura ni indemnización. 674 tests. Rama `claude/informe-prueba-falsos-positivos`, derivada de `claude/prioridad-a-validacion-informe-prueba`, sin PR)

**Anterior:** 9 octubre 2026 (sesión 30, revisión del primer informe de prueba — **el informe exportado ya no imprime errores de la IA ni se contradice**. Corregidos E1–E10 del informe de prueba 27603166: error de la API en 2.1, propuesta «0,00 €» frente a 2.470,00 €, inspección inventada en un expediente documental, «a la espera de presupuestos» con presupuestos adjuntos, «Don»/«La perita», asteriscos, anexos PDF en blanco, cabecera que tapaba títulos, DNI solo en el PDF. Nueva revisión antes de exportar con errores y avisos. Sin migraciones ni cambios de fórmulas. 639 tests. Rama `claude/prioridad-a-validacion-informe-prueba`, derivada de `claude/prioridad-a-validacion` (PR #24), sin PR. Ver «Sesión 30 — revisión del primer informe de prueba»)

**Anterior:** 9 octubre 2026 (sesión 30, continuación — **la revisión antes de exportar ya no pide datos de peritación en un Instant Payment**. En un expediente Instant terminado, la revisión marcaba como pendientes "Datos del Riesgo Asegurado" y "Superficie y Arquitectura", que en la pantalla de Instant no existen. Ahora la Sección 1 en Instant solo pide su texto. Regla en `lib/dominio/bloquesSeccion1.js`. No cambia ninguna fórmula. 577 tests. Misma rama `claude/prioridad-a-validacion`)

**Anterior:** 7 octubre 2026 (sesión 30 — **prioridad A de la validación con 150 expedientes reales**. Validación técnica de la PR #23 (DT-13) y cinco correcciones necesarias para empezar a probar con expedientes reales: el informe ya no afirma una visita al riesgo que no consta (C-1), un expediente que no se ha podido guardar ya no lo parece (C-3), el Instant no imprime capitales (I-1), el perito sale de su perfil (I-2) y se conserva lo que propuso la IA (I-10). Sin migraciones. 570 tests. En rama `claude/prioridad-a-validacion`, encima de la PR #23, sin fusionar. Ver "Sesión 30" más abajo)

**Anterior:** 2 octubre 2026 (sesión 29 — **auditoría operativa de `test` y DT-13**. La auditoría confirma git limpio y 475 tests en verde (493 tras los ajustes de la PR), pero **no se ha podido recorrer la app de test de principio a fin**: el entorno de Claude Code no puede abrir `*.vercel.app` ni leer los proyectos de Supabase o las variables de Vercel. Esas comprobaciones quedan como tarea manual de Pol. Corregido DT-13: las facturas de la Sección 3 se perdían al guardar y la exportación fallaba entera al reabrir el expediente. En rama `claude/dt13-facturas-sec3`, con PR hacia `test`, sin fusionar. Ver "Sesión 29" más abajo)

**Anterior:** 30 septiembre 2026 (sesión 28 — **DT-08 cerrada: la vista previa ya no contradice al informe**. La vista previa calculaba capitales e infraseguro por su cuenta y, con el expediente real 01, enseñaba capital 6,00 € e infraseguro 100 % mientras proponía 463,59 € y el PDF decía 6.000 € y 0 %. Ahora la vista previa y la Sección 1 usan el motor, como el resto. No cambia ninguna fórmula. 455 tests. Ver "Sesión 28" más abajo)

**Anterior:** 30 septiembre 2026 (sesión 27 — **la rama `test` se pone al día con `main`**. Otra sesión construyó hoy el panel de administración y el proxy de IA protegido directamente sobre `main`, sin pasar por `test`. Se traen a `test` y se corrige un fallo que habrían introducido: el proxy nuevo comprobaba las sesiones contra la base de producción aunque el frontend las hubiera abierto en la de test, así que toda llamada a la IA habría fallado en `test`. La regla "¿a qué base me conecto?" pasa a vivir en un único sitio, `lib/supabase/config.js`. 448 tests. Ver "Sesión 27" más abajo)

**Anterior (en `main`):** 30 septiembre 2026 (sesión "22" — la tercera con ese número, ver nota de numeración en la sesión 27 — panel de administración, Fase 1: proxy de IA protegido con sesión obligatoria, registro del coste de IA por perito y por sección, panel `/admin` dentro de la app con Inicio, Ingresos (cobros manuales), Costes y margen, Peritos (ficha con plan, cuota, notas y bloqueo), Informes (solo metadatos) y Ajustes; renovación automática de la sesión de Supabase. Rama `claude/festive-cray-862qqv`. Migración `supabase/migrations/20260930120000_admin_fase1.sql` **ya aplicada en Supabase por Pol** y verificada (Pol figura en `admins`))

**Anterior (en `test`):** 16 septiembre 2026 (sesión 26 — **consolidación de las dos ramas nuevas**. Se descubre que la nueva versión de PERIT.IA se estaba construyendo por duplicado en dos ramas que se ignoraban entre sí. Esta rama las une: se toma como base la de arquitectura (Sprints 1-5) y se le portan encima las correcciones y la validación con expediente real de la otra. Cierra DT-02 (Crítica) y DT-24, esta última reclasificada de Media a Crítica. 437 tests en verde. Ver "Sesión 26" más abajo)

**Anterior:** 3 agosto 2026 (sesión 23 — Sprints 4 y 5: infraestructura de pruebas, extracción del motor de cálculo a `lib/dominio/calculo.js`, plano de arquitectura fundacional (`docs/architecture/FOUNDATION_ARCHITECTURE.md`) y Fase 1.1-1.3 del plan de migración: documentación corregida, `alert()` sustituidos por avisos en pantalla, guarda de tamaño en los PDFs de entrada. Ver sesión 23 más abajo)

**Anterior:** 1 agosto 2026 (sesión 22 — **entorno de test**: la app deja de tener la base de datos soldada en el código y pasa a leerla de variables de entorno; nuevo proyecto Supabase `PeritIA-test` con el esquema replicado y vacío; rama `test` permanente; esquema completo de la BD versionado por primera vez en el repositorio)

**Anterior a esa:** 31 julio 2026 (sesión 21 — revisión de tareas pendientes: la sesión 20 (acordeón con resumen, navegación rápida con semáforo, botón "Pendientes" con panel de revisión) está fusionada a `main` y en producción, PR #19. Pol ha validado en producción **todo** lo que quedaba pendiente de validación en el roadmap de sesiones anteriores — ver checklist actualizada más abajo. No hay Pull Requests abiertas en el repositorio; el PR #11 original del rediseño frontend, superado por la v2 ya fusionada, sigue cerrado sin fusionar, como corresponde. Sesiones 17, 18, 19 y 20 ya fusionadas a `main`)

---

## Estado actual

### Sesión 47 — fichas con estado, barra de avance y círculo de progreso (solo aspecto)
- ✅ **Panel de documentos:** fichas con sombra suave en lugar de borde discontinuo, icono en cuadro redondeado, etiqueta «Falta» (rojo) / «Listo» (verde) / «Opcional», y barra «X de 2 obligatorios» (encargo y póliza; la fecha de visita sigue siendo opcional). Lógica en `progresoObligatorios` (`lib/dominio/panelDocumentos.js`).
- ✅ **Informe:** círculo de progreso con el porcentaje de datos correctos en «Estado del informe» (`porcentajeCorrectos`, `lib/dominio/informeEditable.js`) y sombra suave en cajas y tarjetas.
- Sin cambios en cálculos, baremos, Supabase ni textos. 5 tests nuevos (987).
- Ya estaban en `test` y no se tocan: iconos de cada cuadro, indicador de pasos, resumen y lista de pendientes del informe.
- Pendiente: que Pol lo vea en `test`, en ordenador y móvil.

### Sesión 46 — «Blanco y grafito» e Inter (solo aspecto)
- ✅ **Paleta elegida por Pol (24 dic 2026):** acento granate `#9B2226` → grafito `#2E3A48`; fondo `#F7F7F5`, bordes `#E2E4E7`, etiquetas `#EEF0F2`, tono suave `#6B7C8F`. El rojo, ámbar y verde de avisos **no cambian** (siguen siendo «falta», «revisar» y «correcto»). El asterisco de «obligatorio» pasa a rojo.
- ✅ **Barras superiores blancas** (Inicio y editor) con letra oscura; el Logo tiene versión `sobreOscuro` para la barra lateral oscura de Admin (`C.sidebar` pasa a `#1F2833`).
- ✅ **Letra Inter** en toda la app y en Admin (antes DM Sans), con cifras alineadas en tablas y campos numéricos. **Word y PDF no cambian:** siguen en Arial.
- Sin cambios en cálculos, baremos, Supabase ni textos. Las mejoras de estructura de la maqueta (iconos, tarjetas, progreso) no están incluidas.
- Pendiente: que Pol lo vea en `test` (escritorio y móvil, incluido Admin).

### Sesión 45 — mejoras tras un caso real
- ✅ **Póliza en dos peticiones a la vez** (`lib/dominio/lecturaPoliza.js`): datos en JSON y texto literal de la garantía afectada con marcas. Antes copiaba siete garantías, pasaba de 60 s y se perdía todo sin aviso. `maxDuration` del proxy: 120 s. Se paga dos veces la lectura del PDF.
- ✅ **Datos del inmueble desde la póliza**: tipo de riesgo, construcción (clave de la lista del baremo), superficie, año, estado y calidad. Construcción y estado salen siempre en ámbar. Al rellenarse el tipo de construcción, la regla proporcional se activa sola si hay infraseguro (la regla ya existía).
- ✅ **Valor de nuevo** (`encargo.valorNuevo`, copiado a `s3.valorNuevo`): por bloques, con límite y cláusula. `conValorNuevo` en `calculo.js`. Los expedientes sin ese dato calculan como antes; no alcanza a los bienes de un perjudicado. La cláusula se añade detrás de la garantía en la Sección 4.
- ✅ **Revisión por apartados** (pestañas con su estado) y en cajas blancas; hasta 1.720 px de ancho.
- ✅ **«Oficios» en vez de «partidas»** en los textos visibles (en los datos se sigue llamando `partidas`), en dos tablas y con orden cambiable; fotos también (`lib/dominio/orden.js`).
- ✅ Pegado desde PDF (`lib/dominio/pegado.js`), «Correcto», «Visita presencial», «Añadir información adicional», sin «Guardar ahora» (la cabecera dice siempre «Guardando…», «Guardado» o «Sin guardar»), firma desde «Mi perfil».
- Sin probar con la IA real ni con una póliza real.

### Sesión 43 — generar, revisar y ampliar (entregas 2, 3 y 4 de 4)
- ✅ **Generar informe.** Desde el panel, un botón lee los PDF, consulta Catastro y tiempo, redacta causas y daños con las notas, prepara las partidas (factura; si no, presupuesto; si no, baremo) y monta los textos. Lo que falla se explica y se reintenta. Los precios del baremo y los importes los pone la aplicación, nunca la IA. Si no hay datos, el texto queda vacío y en rojo.
- ✅ **Informe completo editable** (`RevisarInforme.jsx`). Cada dato, texto, partida y foto se cambia ahí, con su origen. «Estado del informe» pone cada línea en rojo (falta) o ámbar (revisar) y lleva hasta ella. Hay «Deshacer», y se pueden añadir datos y textos propios, que salen en la vista previa, el Word y el PDF. Los 7 pasos siguen como «paso a paso».
- ✅ **Documentos que llegan después.** Solo se actualiza lo que sigue como lo dejó la aplicación. Lo que el perito ha cambiado o dado por bueno se queda, y si el documento dice otra cosa se le pregunta.
- ℹ️ **Dónde se guarda:** `encargo.generado`, `encargo.confirmados`, `encargo.extras`, `encargo.discrepancias`, `s3.propuestaTabla`. Sin migración.
- ⚠️ **Sin tocar, pendiente de Pol:** en valoración por presupuesto, la suma incluye el IVA leído aunque el texto dice «sin IVA». El cálculo no se ha cambiado; la revisión lo marca en ámbar y permite quitarlo.
- ⚠️ Las facturas en foto no se leen: se guardan como anexo y las partidas se escriben a mano.

### Sesión 42 — panel de documentos (entrega 1 de 4)
- ✅ «Nuevo encargo» abre un panel con siete cuadros: encargo y póliza (obligatorios), fecha de visita, fotos, notas, facturas y presupuestos, y otros. Se puede seguir sin póliza o sin documentos, como antes. La pantalla anterior sigue a un clic hasta validar la entrega 3.
- ✅ La fecha de visita (`encargo.fechaVisita`, dd/mm/aaaa) sale en la vista previa, el Word y el PDF, salvo en expedientes documentales (C-1). Si falta o no cuadra, la revisión avisa sin bloquear.
- ✅ Los archivos se suben de tres en tres mientras el perito trabaja, entran en orden aunque salga a Inicio y, si uno falla, se avisa y se puede reintentar.
- ✅ Las notas (`encargo.notasVisita`) no salen en el informe: se ven en Causas y en Daños con un botón para copiarlas.
- **No hace todavía:** redactar ni valorar solo (entrega 2), el informe completo editable (entrega 3) ni añadir documentos sin pisar correcciones (entrega 4). La IA no lee aún las notas, las fotos ni los otros documentos.

### Sesión 40 — verificación meteorológica
- ✅ Resto de España con AEMET OpenData (`lib/servidor/aemet.js`). Necesita la clave gratuita `AEMET_API_KEY` en Vercel; sin ella, la app dice que no está activada. **Probado solo con respuestas simuladas.**
- ✅ Lo que una estación no mide ya no sale como 0. Se toma de la siguiente estación que lo mida (máximo 50 km) y se dice cuál es; si no hay, «Sin datos de viento». Una estación cuenta con al menos el 70 % de las lecturas del día.
- ✅ Las lecturas de la XEMA vienen en hora universal: el día y la hora de la racha se calculan ahora en hora española.
- ✅ La distancia se mide desde la finca exacta o, si no, desde el centro del municipio, y entonces pone «aprox.».
- Límite de AEMET: no publica la lluvia por horas de días pasados. Solo se concluye «No» si en los tres días alrededor llovió menos que el umbral; si no, se recomienda pedir certificado.
- Lógica y textos en `lib/dominio/meteo.js`; búsqueda en el mapa compartida con el Catastro en `lib/servidor/geocodificar.js`.

### Sesión 39 — Catastro: direcciones abreviadas y finca comprobada
- ✅ «Consultar Catastro» entiende direcciones como «CL MARINA 253 3º A»: separa calle, número y piso (`lib/dominio/direcciones.js`) y prueba también el nombre en catalán.
- ✅ Solo acepta el resultado del mapa si coinciden calle, tipo de vía, número y municipio (y el código postal, si lo hay). Con dos fincas posibles no elige. Si no, pide la referencia y no rellena nada.
- Comprobado con Nominatim real y 11 direcciones públicas: 5 encontradas, 6 piden la referencia, ninguna equivocada. Photon no contestó desde el entorno de desarrollo.
- El piso no se usa: con varios inmuebles en la finca se sigue pidiendo la referencia de 20 caracteres.

### Sesión 38 — navegación y letra estándar
- ✅ «Atrás» y «Adelante» del navegador o del móvil cambian de pantalla y de paso, en vez de sacar de la app. Cada pantalla tiene su dirección (`lib/dominio/rutas.js`); solo lleva el identificador interno del expediente.
- ✅ Al recargar se sigue en el mismo informe y paso.
- ✅ Mismo menú en Inicio, Nuevo encargo y Mi perfil (`Cabecera`): arriba en ordenador, abajo en móvil.
- ✅ «Anterior» y «Siguiente» siempre a la vista al pie de cada paso; «Volver al informe» en Exportar.
- ✅ Antes de salir con un encargo o un perfil a medias se pregunta, se salga por donde se salga.
- ✅ Inicio recuerda búsqueda, filtros y altura de la lista al volver de un informe.
- ✅ Retirado el selector de tamaño de letra (decisión de Pol): queda el tamaño normal.

### Sesión 36 — cinco fallos encontrados al probar toda la app
- ✅ Lo que se escribe mientras la IA responde ya no se borra, ni reaparece el expediente anterior.
- ✅ Cada expediente tiene su propia espera de guardado (`lib/dominio/colaGuardado.js`). Al volver a Inicio y al salir se guarda ya; si no se puede, se pregunta antes de salir.
- ✅ La captura del Catastro o del tiempo ya no borra los datos que la propia consulta acaba de rellenar.
- ✅ Si falla el borrado de un encargo, sigue en la lista y se avisa.
- ✅ Si el Catastro no responde, se dice y se remite a la consulta manual (antes, con referencia, la app decía que había ido bien).
- ✅ **Catastro consultado desde el navegador** (`consultarInmueble`, en `lib/dominio/catastro.js`). El Catastro corta las conexiones de nuestro servidor, también desde París, y sí contesta a un móvil y a una página web (comprobado por Pol). `/api/catastro` ya solo busca la dirección en el mapa.
- El mapa se pide en WMS 1.1.1 (`srs`, longitud primero): el servicio oficial no admite la 1.3.0 que se usaba.
- Si no se encuentra el número exacto de la calle, no se rellenan datos: serían de otra finca. Se pide la referencia catastral.

### Sesión 35 — nuevo encargo, editor por pasos, exportar y tamaño de letra (fases B, C y D)
- **Nuevo encargo:** dos zonas grandes para encargo y póliza, avance real de la lectura (encargo, póliza, datos) y pantalla «Esto es lo que he encontrado. ¿Está bien?», con los campos leídos por la IA en azul y un aviso de lo que falta o conviene comprobar. También se puede «Rellenar sin documentos».
- **Redactar:** 7 pasos con círculos y estado en palabras; sustituyen al menú lateral y a la franja de accesos. Ayuda «¿Qué tengo que hacer aquí?» en cada paso (se puede plegar y se recuerda). Botones grandes «Anterior», «Guardar ahora» y «Siguiente: …».
- **Exportar:** pantalla propia en lugar del panel de pendientes y la ventana de exportar. Mantiene P-29: los dos errores que impiden exportar desactivan las descargas; lo demás avisa.
- **Tamaño de letra:** tres tamaños, en Inicio y al pie del editor (retirado en la sesión 38).
- **No se ha hecho de la maqueta:** marcar cada partida como «Correcta/Revisar» según si la depreciación es «alta». Exigiría fijar un criterio profesional que no existe.
- **Comprobado** con datos e IA simulados entre 320 y 1920 px, con los tres tamaños de letra repartidos entre los anchos. Falta un teléfono real, la IA real y guardar el PDF desde el diálogo de imprimir.

### Sesión 33 — partidas en móvil, fotos desde la visita y origen de cada dato
- **Partidas en tarjetas (móvil, hasta 767 px):** la tabla de la Sección 3 se sustituye por tarjetas con «Editar partida». Usan las mismas funciones y el mismo `calcPartida` que la tabla. En tableta y ordenador, la tabla sigue igual.
- **Fotos desde la visita:** en Inicio y en el editor (móvil), botón «Fotos»; en Anexos, «Hacer foto» abre la cámara. La foto se reduce a 2400 px de lado mayor y entra en el reportaje con pies rápidos (el pie se imprime). Si falla la subida, queda a la vista con «Reintentar»; lo que termina de subir con el expediente cerrado entra solo al volver. **Límite:** las fotos pendientes viven en memoria; si se cierra la página se pierden (avisa antes). Regla en `lib/dominio/fotosVisita.js`. Mismo bucket y mismo mecanismo de subida.
- **Origen de cada dato:** las dos lecturas de PDF piden también página y frase (`origenes`). Bajo cada campo aparece «Encargo/Póliza, página N»; al desplegar, la frase. La app comprueba que la frase contiene el dato y, si no, lo marca «Compruébalo». La página la indica la IA y no se verifica. Se guarda dentro de `encargo.trazaIA` (sin migración). Si el bloque `origenes` rompe el JSON, se descarta solo ese bloque. Los PDF no se guardan: «Ver en el PDF» funciona mientras la página está abierta; después se vuelve a elegir el archivo y se comprueba con su huella. Expedientes anteriores: no muestran origen. Regla en `lib/dominio/origenDatos.js`.
- **Sin comprobar:** cámara en un teléfono real y calidad de las páginas/frases con la IA real (aquí se ha simulado su respuesta).
- **`parseCap` y el punto de miles:** detectado aquí, corregido en la sesión 34.

### Sesión 32 — Inicio nuevo y adaptación a móvil (fase A del rediseño)
- **Inicio:** saludo, «Continúa donde lo dejaste», tiempo medio de trabajo por informe (solo si hay informes terminados con medición; no se dice «ahorrado» porque falta el dato de partida), búsqueda única, botones por estado y tarjetas grandes con «Empezar / Continuar / Revisar / Abrir». La tabla sigue en «Ver como tabla».
- **Sin menú lateral en Inicio:** Admin y Salir pasan a la cabecera. El editor conserva el suyo.
- El botón de cada expediente abre el editor en la pantalla que toca. Reglas en `lib/dominio/panelInicio.js`. «Sección hecha» sigue siendo la regla de siempre (más de dos datos guardados), que es aproximada.
- **Comprobado** con datos simulados en 320, 360, 390, 768, 844, 1024, 1440 y 1920 px. Falta probarlo en un teléfono de verdad.
- **Fases siguientes:** B, C y D, hechas en la sesión 35.

### Catastro — consulta más precisa (sin cambios de cálculo)
- Si el encargo trae referencia catastral, la consulta la usa directamente en vez de adivinar la parcela por coordenadas de la dirección.
- Se guarda también el uso del inmueble (`usoCatastral`) y se devuelve la dirección catastral.
- Si la parcela tiene varios inmuebles, **no** se rellena superficie ni año: se pide la referencia de 20 caracteres.
- Lectura de las respuestas en `lib/dominio/catastro.js`, con tests sobre XML simulados (`tests/catastro.test.js`).
- **Sin verificar contra el servicio real:** el servidor del Catastro rechazó las conexiones desde el entorno de desarrollo. Probar en `test` con una dirección pública (nunca de un expediente real). `Consulta_CPMRC` (coordenadas por referencia) es la llamada más dudosa: si falla, solo se pierde la captura del mapa.
- Solo datos no protegidos; titular y valor catastral requieren certificado y no se piden.

### Sesión 31 — medición del tiempo por informe (piloto)

**Rama.** `claude/project-thread-ahoizy`, derivada de `test`, PR hacia `test`. Sin migración: todo vive en `encargo.medicion` (columna JSON que ya existe).

**Qué se mide.** Cuando el perito pulsa «Extraer» con el PDF del encargo arranca el reloj (`inicio`). Cada vez que exporta (PDF o Word) se anota fecha y formato. Además se cuenta el **tiempo activo**: editor abierto, pestaña a la vista y ratón o teclado en uso (a los 2 minutos sin tocar nada se detiene). Se suma al expediente en cada cambio, al salir del editor y al exportar, sin guardados extra. La ventana de exportación muestra el tiempo de trabajo registrado.

**Para el análisis.** `resumenMedicion(caso)` en `lib/dominio/medicion.js` devuelve tiempo transcurrido (inicio → primera exportación), tiempo activo y las correcciones sobre lo que propuso la IA (campos del encargo cambiados, partidas modificadas/eliminadas/añadidas), apoyándose en la trazabilidad I-10. Todavía no hay pantalla de resultados.

**Límites conocidos.** Los expedientes anteriores no tienen medición (se distinguen: `medido: false`). Si el perito cierra la pestaña sin salir del editor, se pierden los últimos segundos sin guardar. El tiempo activo no distingue si el perito está leyendo o trabajando; solo que hay actividad. Sin cambios en cálculos, baremos ni indemnizaciones. Tests: 696.

### DT-11 fase 1 — código compatible con bucket público y privado

**Qué hace.** Cada archivo de anexos guarda ahora su `path` (ruta en el bucket) además de `url`, y la app pide a Supabase un enlace temporal (firmado) para mostrarlo y exportarlo. Si no consigue firmar, usa la `url` de siempre, así que con el bucket público **nada cambia a la vista**. Cubre `anexos.*` y las facturas de la Sección 3 (`s3.facturas`, DT-13). Los expedientes antiguos no se tocan: la ruta se deduce de su dirección pública.
- `lib/dominio/anexosAlmacen.js` (nuevo): `rutaAnexo`, `firmarRutas` (nunca lanza), `resolverUrl`, `rutasDeCaso`, `conUrlsResueltas`, `firmarCaso`.
- `Peritia.jsx`: `useUrlsFirmadas` en la vista de Anexos y en la vista previa del informe; `ExportModal` firma el expediente antes de `exportPDF`/`exportWord` (esas dos funciones no cambian); «Extraer tabla» descarga la factura con enlace firmado; `borrarArchivoAnexo` acepta item o url.
- `facturas.js`: una factura con solo `path` no se da por perdida.
- 693 tests (antes 674): `tests/anexosAlmacen.test.js` y un test nuevo en `facturas.test.js`; se ajustó una guardia de `perito.test.js`.
- **No se ha tocado Supabase.** En `docs/dt11/` hay dos borradores SQL **sin ejecutar** (cerrar el bucket y vuelta atrás).
- **Pendiente (decisión de Pol y manual):** probar con el bucket aún público (ver foto, PDF, exportar Word/PDF); después fase 2 (cerrar el bucket) primero en el proyecto de test y luego en producción junto al paso a `main`; fase 4 (limpieza: migrar `url`→`path`, borrar archivos huérfanos al borrar un informe). Análisis completo en el documento «DT-11: acceso público al bucket de anexos».
- Rama basada en la PR #25 (aún sin fusionar); la PR va dirigida a `test`.

### Sesión 30 — corrección de la revisión técnica (falsos positivos)

**Rama.** `claude/informe-prueba-falsos-positivos`, derivada de `claude/prioridad-a-validacion-informe-prueba`. Sin PR, sin fusionar.

- ✅ **Modalidad.** Se analiza cada frase: si está negada, quién actúa (el perito o un tercero) y en qué texto aparece (verificación del riesgo y daños, que describen la actuación del perito, frente al relato del siniestro). Error solo si la contradicción es inequívoca; aviso si es dudosa; nada si es de un tercero o está negada.
- ✅ **Indemnización.** Solo cuenta el primer importe de cada línea de perceptor; franquicias e IVA citados no se suman; formatos `2.470,00`, `2470,00`, `2470.00`, `€ 2.470,00`; negación parcial; comparación en céntimos con el importe que imprime la tabla. Si no se puede saber qué se paga: aviso.
- ✅ **Cobertura literal.** La descripción de cobertura de la póliza solo se escapa: no se quitan asteriscos ni guiones bajos.
- ✅ **Escape.** Asegurado, dirección, referencia, compañía y partidas se escapan en Word y PDF; la referencia en la cabecera de página del PDF usa escape de CSS.
- ✅ **Secundarios.** El aviso de anexo en PDF ya no obliga a abrir el panel al exportar; «Falta tu nombre de perito» solo si el perfil se leyó bien; el aviso de duplicado dice el criterio real; la vista previa limpia los textos como Word y PDF; abrir la Sección 4 de un expediente antiguo no lo reescribe solo por el formato de los millares.
- ✅ **Aviso ambiguo de indemnización.** Cuando no se puede verificar el importe, el panel lo titula «No se ha podido verificar la propuesta de indemnización» (aviso naranja, código `indemnizacion_ambigua`); las discrepancias reales siguen siendo error con «La propuesta de indemnización no cuadra».
- **Regresión:** 600 documentos (300 expedientes, Word y PDF) con los mismos importes que la rama anterior; frente a `test`, mismos importes salvo el estudio de capitales que I-1 quita en Instant Payment.

### Sesión 31 — decisiones P-29, P-30 y P-31 (Pol: «sí, confirmado»)

**Rama.** `claude/project-thread-39sbjv`, derivada de `claude/informe-prueba-falsos-positivos` (PR #25). PR hacia `test`.

- ✅ **P-29 (opción B).** Solo dos errores impiden exportar: la propuesta de indemnización que contradice la tabla y un texto con inspección presencial en un expediente **documental**. Llevan `bloquea: true` en `revisarInforme`; el panel muestra un aviso rojo «Impide exportar», oculta «Exportar igualmente» y el modal de exportación no se abre. El resto de errores y todos los avisos no bloquean. Lo presencial dicho como documental sigue siendo error, pero no bloquea (no estaba en la propuesta).
- ✅ **P-30 (opción B).** Los PDF no se incrustan: la ventana de exportación los lista para descargar y enviar junto al informe (`pdfsParaEntregar`), y la nota de Anexos dice «se entrega por separado». Opción A (pdf.js) queda para más adelante.
- ✅ **P-31 (opción C).** La portada (pantalla, Word y PDF) muestra «Total de daños» e «Indemnización propuesta». No se cambia ninguna fórmula: son las cifras que ya calculaba el informe.
- Tests: `tests/decisiones-p29-p30-p31.test.js` (11). Total 685.

### Sesión 30 — revisión del primer informe de prueba (E1–E10)

**Contexto.** Pol generó el primer informe de prueba (encargo 27603166, expediente 9705367688, Instant Payment documental) y adjuntó el Word y el PDF. Se reprodujo el informe con el mismo motor de impresión (Chromium) a partir de un expediente equivalente y se corrigió lo siguiente. Detalle técnico en DT-30.

**Rama.** `claude/prioridad-a-validacion-informe-prueba`, derivada de `claude/prioridad-a-validacion` para no cambiar la PR #24 mientras se revisa. Sin PR, sin fusionar.

**Corregido:**
- ✅ **E1 · errores de la IA.** Un error ya no sustituye al texto. Se avisa en pantalla en lenguaje claro. Un error guardado no se exporta ni cuenta como sección completa.
- ✅ **E2 · propuesta 0,00 € frente a 2.470,00 €.** El texto automático de la Sección 4 estaba guardado de cuando la tabla estaba vacía. Al exportar se recalcula (misma regla de siempre). Si el perito lo editó y no cuadra, error en la revisión y aviso en la Sección 4.
- ✅ **E3 · modalidad.** La IA recibe la modalidad y no puede inventar actuaciones. La revisión detecta «inspección ocular», «se personó», etc. en un documental (error) y «gestionado documentalmente» en un presencial (error). El texto por defecto de Instant solo dice «documental» si lo es.
- ✅ **E4 · «a la espera de presupuestos».** Con documentos aportados ya no lo dice; sin documentos no dice «aportado».
- ✅ **E5 · perito.** «emitido por <nombre>, en calidad de perito», sin «Don». La IA escribe en impersonal.
- ✅ **E6 · Markdown.** Se quitan `**`, `__`, `*`, `` ` `` y `#` de título; los textos se escapan.
- ⚠️ **E7 · anexos PDF.** Ya no salen páginas en blanco: se citan en una lista con su estado. **Su contenido sigue sin reproducirse** (P-30).
- ✅ **E8 · cabecera del PDF.** En el margen de la página; ya no tapa el primer título de cada página.
- ✅ **E9 · Word = PDF.** Mismos datos (`datosInforme`); el Word lleva el DNI.
- ✅ **E10 · formatos.** Millares siempre agrupados (2.470,00 €), consulta meteorológica en dd/mm/aaaa. La dirección no se transforma: el encargo no tiene calle y número por separado.

**Revisión antes de exportar.** Errores confirmados (cuentan como pendientes, sección en rojo) y avisos (se enseñan aparte). Ninguno bloquea: «Exportar igualmente» sigue existiendo. Qué debería bloquear: P-29.

**Pendiente de decisión (Pol):** P-29 (bloquear), P-30 (PDF anexos), P-31 (importe de portada).

**Prueba manual pendiente:** repetir el informe 27603166 en la app de test (ver pasos en el resumen de la sesión).

### Sesión 30 — Prioridad A de la validación con expedientes reales

**Contexto.** Análisis de 150 expedientes reales terminados (2.304 ficheros): la estructura de PERIT.IA encaja, pero había puntos que impedían empezar a validar. Esta sesión resuelve solo los de prioridad A.

**Rama.** `claude/prioridad-a-validacion`, creada encima de `claude/dt13-facturas-sec3` (PR #23) y apuntando a `test`. No se podía trabajar sobre `test` sin fusionar DT-13, y C-3 e I-10 tocan el mismo código. Nada fusionado.

**Validación técnica de la PR #23** (revisión de código y tests; la app no se ha podido recorrer):
- ✅ Persistencia, exportación con factura disponible, en memoria o perdida, borrado durante la subida y "nunca en otro expediente": como está documentado.
- ⚠️ Escenario B: si el perito edita partidas mientras "Extraer tabla" trabaja, la tabla nueva las sustituye. Es el comportamiento de siempre; anotado como P-28.
- ❌→✅ Escenario F (expediente nuevo): al crearse en la base de datos, el expediente abierto se sustituía por la copia del momento de crearlo y se perdía lo hecho mientras tanto; además se descartaban las subidas en curso. Corregido dentro de C-3 (DT-27).
- El recuento de tests de la PR decía "antes 475"; `test` tiene 455 (+38 de la PR = 493).

**Cambios (cada uno con tests de comportamiento):**
- **C-1 / DT-26:** la frase de comparecencia sale de la modalidad (presencial, vídeo, documental o neutra). `lib/dominio/informe.js`.
- **C-3 / DT-27:** guardado inicial con reintento, sin duplicados, sin pisar lo hecho; aviso fijo y "Reintentar guardado". `lib/dominio/guardado.js`.
- **I-1 / DT-28:** el Instant ya no imprime el estudio de capitales.
- **I-2 / DT-29:** perito desde `perfiles` (columnas existentes); Word también guarda los datos del perito.
- **I-10 / DT-12 parcial:** `encargo.trazaIA` y `s3.trazaIA` con lo que propuso la IA. `lib/dominio/trazabilidadIA.js`.
- **P-28 (protección mínima):** "Extraer tabla" / "Generar tabla" no sustituyen la tabla si el perito la cambió durante la espera; la propuesta queda en la trazabilidad como no aplicada y se avisa. `lib/dominio/tablaIA.js`.
- `buildWordHTML` y `buildPDFHTML` se exportan para probar el informe generado; `exportPDF` solo imprime.
- **Revisión antes de exportar en Instant Payment (9 oct):** la Sección 1 de un Instant solo tiene el texto, pero la revisión, el semáforo y el contador "Pendientes" le exigían estado, superficie y tipo de construcción, como a una peritación. Ahora en Instant el único bloque de la Sección 1 es "Texto de la Sección 1"; peritación sin cambios. `lib/dominio/bloquesSeccion1.js`, `tests/bloques-seccion1.test.js`.

**Base de datos:** ninguna migración. Todo en columnas existentes (`perfiles.nombre/telefono/dni`, `informes.encargo` y `informes.s3`).

**Prueba manual pendiente (Pol):** la de la PR #23 y la de esta rama, en la app de test.

---

### Sesión 29 — Auditoría operativa de `test` y DT-13

**Auditoría (pasos 1 a 5 de las instrucciones de desarrollo de la nueva versión).**

| Comprobación | Resultado |
|---|---|
| Git: `test` frente a `main` | ✅ `test` 22 commits por delante, 0 por detrás. Sin PR abiertas |
| `npm test` / `npm run build` | ✅ en verde |
| Despliegue de `test` en Vercel | ✅ listo, en el último commit. URL fija: `https://peritia-git-test-pol-myprojects.vercel.app` |
| Migración del admin en Supabase de test | ⛔ **No verificable desde Claude Code**: el conector de Supabase deniega incluso la lectura |
| Variables `NEXT_PUBLIC_SUPABASE_*` en Vercel Preview | ⛔ **No verificable**: el conector de Vercel deniega listar variables (403) |
| Recorrido completo en la app de test | ⛔ **No ejecutable**: la red del entorno bloquea `*.vercel.app`, y no hay clave de Anthropic ni acceso a la base de test para montarla en local |

**Revisión del código del flujo (lo que sí se pudo hacer).**
- ✅ Todas las llamadas a la IA pasan por `callClaude`, que envía el token de sesión. Las 9 llevan su etiqueta de sección para el registro de coste.
- ✅ El token se fija al entrar y se renueva solo antes de caducar (`applySession`, `renew`). La mitad "refresco" de DT-03 está resuelta, aunque su ficha no se había actualizado.
- ✅ **Recargar la página ya no cierra la sesión** (DT-03, sesión 31): ver abajo. Lo no guardado sigue protegido solo por el aviso del navegador al recargar.

**DT-13 — facturas de la Sección 3 (corregido, R-07).** Las facturas se guardaban solo en memoria. Al guardar el expediente se convertían en `{}`; al reabrirlo y exportar, el código tomaba ese `{}` por un archivo e **impedía generar el PDF o el Word**. Es el flujo del expediente real 01 (valoración por factura).
- Ahora se suben a Storage al adjuntarlas y guardan su dirección, como las de Anexos.
- Las que se perdieron antes del arreglo ya no rompen la exportación: salen como "[Documento adjunto]" y la Sección 3 las marca en rojo.
- "Extraer tabla" nombra las facturas que no puede leer, en vez de decir "No se encontraron líneas".
- Una carrera casi anulaba el arreglo: adjuntar y pulsar "Extraer tabla" enseguida borraba la dirección recién guardada. Las escrituras tardías de la Sección 3 usan ahora el estado más reciente, y solo mientras el editor sigue abierto.
- Tests: `tests/facturas.test.js` reproduce el fallo, simula la carrera y añade una guardia sobre el código (comprobado que falla con el código anterior).

**Ajustes tras la revisión de Pol (misma PR, antes de probarla):**
- Las facturas de la Sección 3 se guardan hasta 14 MB, lo mismo que puede leer la IA. Antes se guardaban solo hasta 10 MB: una factura de 12 MB se podía extraer, pero desaparecía al recargar. El límite de Anexos no cambia.
- Un resultado que llega tarde solo se escribe en el expediente donde empezó (`lib/dominio/escrituraTardia.js`). Límite aceptado: en un expediente recién creado, lo que se lance en el primer segundo y termine después se descarta.
- Si el perito quita una factura mientras se sube, no reaparece y su archivo se borra de Storage.
- 493 tests en verde (antes 475).

**Hallazgos nuevos, anotados y sin corregir en esta PR:**
- **DT-25:** el mismo patrón de "escritura tardía con datos viejos" sigue en la Sección 1 (Catastro, "Mejorar"), la Sección 2 (Meteo, "Redactar con IA") y en la subida de Anexos. Pérdida silenciosa de lo que el perito escribe mientras espera.
- **P-27 (decisión de producto):** ¿las facturas de la Sección 3 y las de la pestaña "Facturas" son lo mismo? Si se adjunta la misma en los dos sitios, sale dos veces en el informe. No se ha tocado nada.
- **DT-11 se agrava un poco:** las facturas de la Sección 3 ya están en el bucket `anexos`, que es público.

**No verificado en la app real:** este cambio no se ha probado en un navegador contra la base de test (ver auditoría). Probarlo antes de fusionar la PR: adjuntar una factura en la Sección 3, pulsar "Extraer tabla" enseguida, guardar, recargar, reabrir el expediente y exportar a PDF y Word. Además: una factura de entre 10 y 14 MB, y quitar una factura mientras pone "guardando…".

**Acciones manuales pendientes de Pol:**
1. Aplicar `supabase/migrations/20260930120000_admin_fase1.sql` en el proyecto de test (`yvconlqtetxvyzxkhxib`).
2. Comprobar en Vercel que `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY` están en el ámbito *Preview* apuntando al proyecto de test.
3. Recorrer el flujo completo en `https://peritia-git-test-pol-myprojects.vercel.app` con un expediente real, y probar la PR de DT-13.

---

### Sesión 28 — DT-08: la vista previa ya no contradice al informe

**El fallo, comprobado con el expediente real 01 antes de tocar nada:**

| | Vista previa (antes) | Motor, PDF y Word |
|---|---|---|
| Continente · valor asegurado | 6,00 € | 6.000,00 € |
| Continente · valor preexistente | 5.316.211,83 € | 6.000,00 € |
| Continente · infraseguro | 100 % | 0 % |
| Contenido · valor asegurado | 550,53 € | 550.534,40 € |
| Indemnización propuesta | 463,59 € | 463,59 € |

La vista previa leía el capital con `parseFloat` ("6.000,00 euros" → 6), ignoraba la corrección manual del perito y no contemplaba el primer riesgo. La indemnización salía bien porque esa sí venía del motor. El perito veía, en la misma pantalla, un infraseguro del 100 % y una propuesta de 463,59 € que no casaban, y un PDF que decía otra cosa.

**Corrección.** La vista previa y la Sección 1 usan `calcReglas`, igual que la Sección 3 y la exportación. `lib/dominio/` no se toca: no cambia ninguna fórmula ni ningún importe, solo qué valores intermedios se enseñan. La Sección 1 ya daba los mismos números (era una tercera copia de la regla, no un error), y así queda demostrado en 160 combinaciones.

**Protección contra la recaída.** `tests/dt08-infraseguro-unico.test.js` incluye una guardia que se pone en rojo si alguien vuelve a leer un capital con `parseFloat` o a escribir la fórmula del infraseguro a mano en `Peritia.jsx`. Se comprobó que falla con el código anterior al cambio y que señala las cinco líneas culpables.

**Casos oráculo.** El de 463,59 € es el expediente real 01, ya cubierto por test. El de 1.291,47 € no se puede verificar: sus datos de entrada no están en el repositorio. Para cubrirlo hace falta el expediente original.

**Revisado y sin riesgo hoy:** el motor lee la superficie construida con `parseFloat`. No hay problema porque llega de un campo numérico o del Catastro como entero, pero si algún día la extrae la IA de un PDF habrá que cambiarlo (anotado en DT-19).

---

### Sesión 27 — `test` se pone al día con `main`

**Lo que pasó.** El 30 de septiembre otra sesión construyó el panel de administración (Fase 1) y el proxy de IA protegido, y los fusionó **directamente a `main`** (PR #22), sin pasar por `test`. Al empezar esta sesión, `main` tenía 3 commits que `test` no tenía y `test` 20 que `main` no tenía: otra vez dos líneas separadas. Se detectó porque esta vez sí se hizo `git fetch` antes de nada (regla 5d).

**Qué se ha traído a `test`:** `components/Admin.jsx`, la migración `20260930120000_admin_fase1.sql`, el proxy que exige sesión y registra el coste de cada llamada en `uso_ia`, y los cambios de `Peritia.jsx` (token en cada llamada a la IA, renovación automática de la sesión, aviso de cuenta desactivada, acceso al panel para admins). Esto cierra en `test` el **paso 1.4 del plan de migración (DT-04, Crítica)**.

**El fallo que se habría colado.** El proxy nuevo decidía la base de datos con una variable propia, `SUPABASE_URL`, distinta de la del frontend (`NEXT_PUBLIC_SUPABASE_URL`), y si faltaba caía a producción. En `test` solo existe la del frontend. Resultado previsto: el frontend abre la sesión en la base de test, el proxy la comprueba contra la de producción, no la reconoce, y **cada llamada a la IA responde "Tu sesión ha caducado"**. No llegó a pasar porque se corrige en la misma fusión.

**Corrección.** La regla vive ahora en un único sitio, `lib/supabase/config.js` (`resolverSupabase`), que usan el frontend y el proxy. Es el paso 2.4 del plan (cliente de Supabase fuera de la interfaz), adelantado porque la duplicación acababa de causar un fallo. `tests/supabase-config.test.js` exige que frontend y proxy elijan siempre la misma base en cuatro entornos distintos. Las credenciales de producción ya no están en `Peritia.jsx` ni en el proxy, solo en ese archivo.

**Numeración de sesiones:** la sesión del panel de administración se llamó "22", igual que la del entorno de test del 1 de agosto. Es la tercera colisión de numeración. Esta se numera 27.

**Pendiente, y no lo resuelve el código:**
- **Aplicar la migración `20260930120000_admin_fase1.sql` también al proyecto de test** (`yvconlqtetxvyzxkhxib`), como exige CLAUDE.md para cualquier cambio de esquema. Sin ella, en `test` la IA funciona (el proxy deja pasar si faltan las tablas del admin y no bloquea si no puede registrar el coste), pero el panel de administración no.
- Comprobar en Vercel que el despliegue de `test` tiene `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY` en ámbito *Preview*. Si no las tiene, `test` enseñará la pantalla "Falta configurar la base de datos".

---

### Sesión 26 — las dos ramas nuevas eran una sola, por duplicado

**Lo que pasó.** La nueva versión de PERIT.IA se estaba construyendo en dos ramas a la vez, sin que ninguna supiera de la otra:

| | Rama de arquitectura (agosto) | Rama `test` (septiembre) |
|---|---|---|
| Qué tenía | Sprints 1-5: dominio, Knowledge Library, Knowledge Core, plan de migración, 411 tests | Red de seguridad propia, motor extraído a `core/`, 123 tests |
| Motor de cálculo | `lib/dominio/calculo.js` | `core/*.mjs` |
| Motor de tests | vitest | `node --test` |

Las dos hicieron **el mismo refactor a direcciones distintas** (extraer el motor de cálculo fuera de la interfaz) y las dos montaron **su propia red de seguridad**. Trabajo duplicado por partida doble.

**Causa.** La sesión de septiembre comprobó las ramas con `git branch -a` sobre un clon que solo tenía `test`, sin hacer `git fetch origin` antes. Con esa vista incompleta concluyó —y repitió durante cuatro sesiones— que `MIGRATION_MASTER_PLAN.md` no existía y que la Fase 4 estaba bloqueada por falta de especificación. Existía desde el 4 de agosto. **Es exactamente el fallo contra el que avisa la regla 5b de CLAUDE.md**, y se repitió.

**Qué se ha hecho.** Base: la rama de arquitectura, que tiene lo irreemplazable (28 fichas de entidad, la Knowledge Library, el Knowledge Core implementado y probado, y el plan de migración). Encima, portado de `test`:

1. **`parseCap` corregido — cierra DT-24, reclasificada de Media a Crítica.** La ficha original estimaba que el riesgo era la corrección manual del perito, "no la extracción automática", porque los prompts piden "solo el número, sin símbolo". El análisis era optimista: **la póliza real no escribe el símbolo, escribe la palabra entera** (`Edificio (primer riesgo): 6.000,00 euros`). Con ese texto, `parseCap` devolvía 6. Ahora la cifra se aísla del texto que la rodea antes de decidir el formato.
2. **`findProvincia` — la provincia no se reconocía.** El encargo dice "GERONA", la lista tiene "Girona", la comparación era exacta: caía a la tabla de precios genérica "Otras" en silencio. Estaba repetida en **tres puntos** de `Peritia.jsx` además de dentro de `calcReglas`.
3. **DT-02 cerrada (Crítica).** La caída a las credenciales de producción queda restringida al despliegue de producción y a desarrollo local. Un preview sin variables muestra `SinBDScreen` y no se conecta a ninguna base.
4. **Aviso de infraseguro absurdo** (`lib/dominio/alertas.js`). Por encima del 90 %, aviso en rojo con las causas probables, bloque en "Revisar" y entrada diferenciada en el panel de Pendientes. Aviso, no bloqueo.
5. **`tests/caso-real-01.test.js`** — el expediente real que originó todo lo anterior.

**El caso real.** Hotel en Girona, 2.899 m², continente asegurado a primer riesgo por 6.000 €. El perito propuso **463,59 €**. La app, con los mismos datos, proponía **0,52 €** — infraseguro del 99,89 %, semáforo en verde, ningún aviso. Anonimizado en el test: solo cifras y estructura. **Los documentos originales no están en el repositorio y no deben subirse.**

**Numeración de sesiones:** hubo dos sesiones llamadas "23" en paralelo (3 de agosto en la rama de arquitectura, 4 de septiembre en `test`). Esta consolidación se numera 26 para no reusar un número ya gastado.

**Pendiente y no lo resuelve el código:** comprobar en Vercel que producción tiene definidas `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Hoy producción funciona **gracias al respaldo** que acabamos de restringir.

---

---

**Sesión 22 — Panel de administración, Fase 1 (rama `claude/festive-cray-862qqv`):** Pol pidió un admin "como el de una tienda de Shopify pero adaptado a PERIT.IA", con control de ingresos y sin ver el contenido de los informes. Se hizo primero una maqueta navegable (Artifact) con las 8 pantallas y el reparto por fases; Pol la aprobó y pidió empezar la Fase 1.
- **Seguridad — el proxy de IA ya no está abierto:** `pages/api/claude.js` atendía a cualquiera que conociera la URL, a costa de los créditos de Anthropic. Ahora exige el token de sesión de Supabase (lo valida contra `/auth/v1/user`), rechaza a los peritos bloqueados (`rpc/mi_cuenta`) y registra cada llamada en `public.uso_ia` (tokens + coste en USD con la tarifa de `claude-sonnet-4-6`, 3 $/15 $ por millón). Si la migración aún no está aplicada, el proxy sigue funcionando (solo exige sesión).
- **Frontend (`Peritia.jsx`):** `callClaude` envía `Authorization: Bearer <token>` y una etiqueta `_seccion` (encargo, poliza, sec1_riesgo, sec1_texto, sec2_meteo, sec2_texto, sec3_texto, sec3_baremo, sec3_facturas) que el proxy quita antes de llamar a Anthropic. La sesión de Supabase (caduca a la hora) **se renueva sola** con el `refresh_token` antes de caducar — antes, pasada una hora, los guardados fallaban en silencio. Al iniciar sesión se consulta `mi_cuenta`: si la cuenta está bloqueada se muestra "Tu cuenta está desactivada" y no se entra; si es admin aparece el botón "Panel de administración" en la barra lateral (y "Admin" en la cabecera con la barra plegada).
- **Nuevo `components/Admin.jsx`** (excepción acordada a la regla "todo en Peritia.jsx": es una zona independiente y `Peritia.jsx` ya pasa de 4.400 líneas). Recibe paleta y `Logo` por props. Pantallas: **Inicio** (ingresos del mes, recurrente, margen, peritos de pago, informes, coste IA, gráfico ingresos vs coste 6 meses, alertas: cobros pendientes, peritos que gastan más de lo que pagan, sin actividad 30 días, nuevos sin plan), **Ingresos** (cobros manuales: registrar, marcar pagado, eliminar), **Costes y margen** (coste por sección y margen por perito), **Peritos** (tabla con filtros y buscador + ficha lateral con plan, cuota €/mes, notas internas, cobros y bloqueo con confirmación; el admin no puede bloquearse a sí mismo), **Informes** (solo metadatos) y **Ajustes** (estado de seguridad). Planes y Analíticas aparecen como "Pronto" (Fases 2 y 3).
- **Privacidad:** el admin no tiene lectura sobre `public.informes`. Lee todo a través de funciones `admin_*` (`SECURITY DEFINER`, comprueban `is_admin()`) que devuelven solo referencia, compañía, garantía, estado y fechas.
- **Verificado:** migración probada en un PostgreSQL 16 local con un esquema que imita Supabase (roles `authenticated`/`anon`, `auth.users`, `auth.uid()`): perito normal no ve ni escribe nada del admin ni puede registrar uso a nombre de otro; admin ve peritos/informes/costes pero sigue sin poder leer el contenido de los informes; bloqueo detectado; migración re-ejecutable. `next build` limpio, balance de llaves 0 en ambos archivos. Proxy probado: sin token → 401 "Inicia sesión para usar la IA"; token falso → 401 (validado contra el Supabase real). Prueba en navegador (Playwright, Supabase simulado): login admin, las 8 pantallas, escritura continua en buscador y ficha sin perder el foco, guardar ficha, bloquear, registrar cobro (con validación), móvil a 390px sin desbordamiento; login sin migración aplicada → entra como siempre sin botón de admin; cuenta bloqueada → aviso y no entra.
- **Nota de diseño:** el skill `peritia-visual-style` describe Source Serif 4 / IBM Plex Mono, pero `main` usa solo **DM Sans** (títulos incluidos) con `tabular-nums` en cifras. El admin sigue el código real, no el skill — conviene actualizar el skill.

La app está **desplegada y funcional en producción**. El flujo completo funciona:
login → subida PDFs → extracción IA → editor → guardar → exportar PDF/Word.

**Sesión 23 — Foundation Refactor (Sprints 4-5) y Fase 1.1-1.3 del plan de
migración.** Primera vez que el proyecto tiene batería de pruebas
automatizadas: Vitest, 79 tests, 100 % de cobertura de líneas y funciones
sobre `lib/dominio/calculo.js` (motor de cálculo extraído de `Peritia.jsx`
como librería independiente — `calcPartida`, `calcReglas`,
`calcIndemnizacion`, `matchBaremo` y el resto, con el baremo y los módulos
de arquitectura como datos que dependen de él). CI mínimo en
`.github/workflows/ci.yml` (build + tests en cada push/PR). Documentado el
plano de arquitectura definitiva en `docs/architecture/FOUNDATION_ARCHITECTURE.md`
(sin cambios de código). De la Fase 1 del plan de migración se completaron
los pasos 1.1 (corregidas las tres contradicciones de documentación de
DT-21), 1.2 (los 3 `alert()` que quedaban en `UploadEncargo` sustituidos
por el aviso en pantalla ya usado en Sec3) y 1.3 (guarda de 14 MB antes de
convertir un PDF a base64, en encargo, póliza y facturas). El paso 1.4
(autenticación de `/api/claude`) se pospone deliberadamente a un futuro
EPIC de Seguridad. `Peritia.jsx` pasa de 4.413 a 4.225 líneas + los efectos
de 1.2/1.3 (sin extracción adicional). Sin cambios de comportamiento salvo
el propio objetivo de cada corrección; casos oráculo no re-verificados en
esta sesión porque el motor de cálculo no se ha tocado, solo movido.

**Sesión 22 — entorno de test.** Pol pidió poder trabajar en una versión paralela de la app sin tocar producción, para más adelante decidir si pasarla a `main`. Se ha montado el "Nivel 2" de la propuesta: rama `test` permanente + base de datos de pruebas separada, coste 0 €.

El bloqueo real que había que resolver primero: **la dirección de la base de datos estaba escrita a mano dentro de `components/Peritia.jsx`** (`SB_URL`/`SB_KEY`, líneas 199-200). Es decir, hasta ahora *cualquier* despliegue de prueba — incluidas todas las preview de Vercel de las 20 ramas `claude/*` de sesiones anteriores — escribía en la base de datos real de producción. Ahora esas dos constantes se leen de `process.env.NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY`, con los valores de producción como respaldo si no hay variables definidas (así `main` no depende de que nadie configure nada para seguir funcionando).

- **Proyecto Supabase nuevo `PeritIA-test`** (`yvconlqtetxvyzxkhxib`, región `eu-west-1`, misma organización, plan gratuito → 0 €/mes). Arranca **vacío**, sin copiar ningún informe de producción, como pidió Pol.
- **Esquema replicado exacto:** tablas `informes` y `perfiles`, los 3 índices de `informes`, RLS por `user_id`/`id` en ambas tablas, las funciones `handle_updated_at` y `handle_new_user`, los 3 triggers (incluido `on_auth_user_created` sobre `auth.users`), el bucket `anexos` público y sus 3 políticas de Storage.
- **El esquema queda versionado por primera vez** en `supabase/migrations/20260604120000_esquema_base.sql`. Hasta ahora el repositorio solo tenía la migración del bucket de Storage: todo lo demás se había creado a mano desde el panel de Supabase y no existía en ninguna parte del código. La migración es idempotente, así que aplicarla sobre producción no cambiaría nada.
- **Aviso visual `ENTORNO DE PRUEBAS`** (componente `TestBadge`, esquina inferior izquierda, en las 4 pantallas). Se deduce de la propia URL de la base de datos (`ES_TEST = SB_URL !== SB_URL_PROD`) en vez de con otra variable aparte, así no puede quedar desincronizado. En producción no se renderiza nada.
- **Verificado en los dos sentidos** compilando y buscando dentro del bundle generado: con las variables puestas, el paquete contiene la URL de test y el texto del aviso; sin variables, contiene la de producción y la de test no aparece por ninguna parte.
- **Clave de Anthropic compartida** entre los dos entornos, como pidió Pol — las extracciones de prueba consumen créditos igual que las reales.
- Nuevo archivo `.env.example` documentando las tres variables (no se lee nunca, es solo referencia).

**Sesión 21:** Pol ha confirmado que todo lo que quedaba pendiente de validar en producción en sesiones anteriores (responsive en dispositivo real, Sec3/Sec4 renovadas con casos reales, frase de indemnización en los tres modos/perceptores, auto-relleno de Sec4, reorganización en 3 zonas de la sesión 15, las 16 optimizaciones de la sesión 17, nombres de zona de la sesión 18, y el acordeón/semáforo/panel de Pendientes de la sesión 20) **está validado**. No hay Pull Requests abiertas en el repositorio.

La extracción de datos desde PDFs estaba rota tras la migración a Vercel (errores 400, 400 max_tokens, créditos insuficientes). Todos resueltos. Actualmente en pruebas reales con el usuario.

`staging` (validación de inputs sesión previa + accesibilidad/responsive sesión 8) ya está fusionada en `main` (merge normal, sin squash, commit `903cf0f`). `main` incluye además el `<meta name="viewport">` (`pages/_app.js`), la Fase 2 (sidebar como drawer/overlay en móvil + topbar del editor sin desbordamiento) y la Fase 3 (LoginScreen unificado con la paleta `C`) de la sesión 9, y en la sesión 10 los dos últimos puntos del roadmap de responsive: formularios de 2–3 columnas apilados en móvil y modales (Login/Nuevo Encargo/Exportar) sin desbordar en pantallas estrechas. Con esto el roadmap de UX/UI de responsive básico queda cerrado; validado por Pol en dispositivo real en la sesión 21.

La sesión 11 (anexos a Supabase Storage, rama `claude/anexos-storage`) se desarrolló en paralelo sobre `staging` y ya está fusionada en `main` también (PR #12 a `staging` + merge de `staging` a `main`). Ya probada en staging por Pol: subida de fotos (JSONB pasa de MB a KB), export PDF, export Word (con las 3 correcciones de la galería de fotos) y borrado (verificado también a nivel de bucket en Supabase). Los casos oráculo de cálculo (463,59 € y 1.291,47 €) quedaron confirmados correctos por Pol en la sesión 13.

La sesión 12 (rediseño visual del frontend) también se desarrolló en paralelo, sobre una `staging` desactualizada — al llegar el momento de fusionar se descubrió que las sesiones 9-11 ya habían resuelto en `main` (por otra sesión de Claude Code) buena parte del mismo problema de responsive que esta sesión abordaba de forma independiente. Se reconstruyó el trabajo sobre `main` actual (rama `claude/peritia-frontend-redesign-v2`), conservando el mecanismo de sidebar/topbar ya probado de la sesión 9 y aportando solo lo genuinamente nuevo: paleta y tipografía (`Source Serif 4`/`IBM Plex Mono`), Dashboard con vista de tabla filtrable, ledger de Sección 3, rail de navegación por folios, drawer de filtros en tarjetas móvil y el marcado automático de expediente como "exportado". Ya fusionada en `main` (PR #14) y en producción.

La sesión 13 (ronda de optimizaciones pedida por Pol tras probar la app en producción) se desarrolló sobre `main` actual (rama `claude/peritia-optimizations-d3r8rw`, sin divergencia con `main`) y **ya está fusionada en `main` y en producción**: cabecera con Nº de Referencia, consulta Catastral y captura XEMA automáticas vía API, la tabla de valoración de Sección 3 dividida en tres bloques (Continente/Contenido/Resumen de Daños) con depreciación 100% manual y checkbox de IVA, fix del bug de foco en los inputs numéricos, fix de `primerRiesgo` forzado en Hogar, Sección 4 ampliada a las 7 garantías, y retirada de frases/etiquetas "IA" de la interfaz. No se ha creado Pull Request (la API de GitHub devolvió error 500 tres veces al crearla); se fusionó por `git merge --ff-only` + push directo a `main`, sin conflictos porque `main` no había avanzado. Mantiene intactas todas las tipografías y estilos visuales existentes (petición explícita de Pol). **Validado en producción por Pol:** consulta Catastro, captura XEMA y casos oráculo de cálculo (463,59 € / 1.291,47 €) confirmados correctos tras el fix de `primerRiesgo`. Sesión cerrada.

La sesión 14 (mejoras de usabilidad pedidas por Pol tras usar el editor en producción) se desarrolló sobre `main` actual (rama `claude/report-app-improvements-cle3fa`, sin divergencia con `main` al partir del commit `c796df1`). Compila limpio (`next build` OK) y se verificó en navegador con Playwright sobre una maqueta temporal del editor (descartada después). Cubre cinco puntos: (1) al cambiar de sección el contenido vuelve al principio; (2) el botón "Generar tabla" de Sec3 empareja las partidas con el baremo ignorando tildes, mayúsculas y palabras sobrantes, y avisa en pantalla en vez de con `alert()`; (3) las cajas de texto crecen con el contenido en vez de tener scroll interno; (4) "Descripción de la Cobertura" de Sec4 vuelve a autorrellenarse desde la póliza (la respuesta se cortaba por límite de tokens y se descartaba toda la póliza en silencio); (6) la barra lateral y la cabecera quedan fijas al hacer scroll. Además se sustituyeron los 14 emojis de la interfaz por iconos de `lucide-react`. **Pendiente:** el punto 5 del encargo original (reorganizar los bloques de cada sección en zonas "consultar / rellenar / calcular") se maquetó y presentó a Pol como propuesta, pero **no se ha aplicado** — queda a la espera de su decisión.

La sesión 15 cierra el punto 5 que quedó pendiente de la sesión 14: reorganiza las 6 secciones del editor (Datos del Encargo, Sec1-4, Anexos) bajo un mismo sistema de 3 zonas, en vez de rediseñar cada una a su manera. La pregunta que decide dónde va cada bloque es siempre la misma: ¿esto se consulta, se rellena, o lo calcula la app? — **Contexto**: nuevo componente `ContextBar`, una tira compacta con los datos que la sección solo consulta (capitales de póliza, garantía, franquicia…); en Sec3 lleva además un enlace "Editar parámetros" que despliega el formulario completo sin ocultar ningún campo (estado local, no toca los datos guardados). **Tu trabajo**: los campos que el perito rellena de verdad, con `ZoneLabel` como separador. **Resultado**: lo que calcula la app, con `ResultTable` (cabecera oscura, igual que la tabla del dashboard) para que "esto ya es salida" se lea igual en toda la app. Cambios por sección:
- **Sec0 (Datos del Encargo):** contexto con contador "X/22 campos extraídos" y aviso si falta algún obligatorio (*).
- **Sec1:** Catastro y Tipo de Arquitectura se fusionan en una sola tarjeta "Superficie y Arquitectura" (las dos sirven para lo mismo: sacar superficie y módulo de cálculo); Continente y Contenido pasan de dos cajas de color a una única tabla de resultado de 2 filas.
- **Sec2:** los umbrales de póliza suben al contexto; el texto pericial meteorológico y el "Texto Pericial" de IA bajan a la zona de resultado, con etiqueta "Automático".
- **Sec3 (la más grande):** los parámetros de garantía se pliegan tras el contexto; el modo de valoración y la acción que necesita (Generar tabla, o Perceptor+Facturas) se fusionan en una sola tarjeta "Cómo se valora"; Perjudicados se pliega a una línea cuando no hay ninguno.
- **Sec4:** "Texto de Valoración" y "Descripción de la Cobertura" llevan badge de origen ("Automático"/"De la póliza"); la tabla de garantías y la propuesta final bajan a la zona de resultado.
- **Anexos:** cambio mínimo a propósito (ya funcionaba bien) — solo la etiqueta de zona, sin tira de contexto (los contadores de las pestañas ya cumplen esa función).

**Bug encontrado y corregido de paso (no estaba en el encargo, pero afecta directamente al punto 4 de la sesión 14):** verificando Sec4 en navegador con Playwright, "Descripción de la Cobertura" seguía sin autorrellenarse incluso con el fix de tokens ya aplicado. Causa real: los 3 auto-rellenos de Sec4 (cobertura, texto intro, propuesta de indemnización) vivían en 3 `useEffect` separados, cada uno con su propio `onChange({...data,X})`. Al montar el componente los tres se disparaban en la misma pasada usando el mismo `data` (vacío) como base — cada `onChange` pisaba por completo el resultado del anterior, y solo sobrevivía el último. Corregido fusionando los 3 en un único `useEffect` que junta todo en un solo `patch` antes de llamar a `onChange` una vez. Verificado en navegador: los tres textos se autorrellenan juntos correctamente.

**Sesión 16 (Propuesta D — maqueta validada por Pol antes de aplicarla al código real, rama `claude/report-app-improvements-cle3fa`, PR #16):** dos peticiones — aplicar la maqueta ya validada y subir +2pt toda la tipografía. Compila limpio (`next build` OK), balance de llaves 0 verificado tras cada edición. No toca ninguna función de cálculo (`calcPartida`, `getPartidas`, `calcReglas`, `sumAjustado`, `calcIndemnizacion`, `fraseIndemn`).
- **Editor a 1180px (antes 760px):** el panel de contenido usa ahora casi todo el ancho de una pantalla de escritorio en vez de quedarse en una columna estrecha centrada.
- **Rail de navegación por bloques** (nuevos `useBlockRail`/`BlockRail`/`WorkGrid`/`RailStats`): cada sección (Sec0-4) muestra una barra lateral fija ("En esta sección") con los bloques de esa sección; resalta el bloque visible mientras se hace scroll (scroll-spy con `IntersectionObserver`) y permite saltar directamente a uno haciendo clic. En Sec1/Sec3/Sec4 la barra incluye además el resultado clave de la sección (valor preexistente, total de partidas, propuesta de indemnización) siempre visible sin necesidad de bajar hasta el final. Por debajo de 900px la barra se oculta (una sola columna, como antes).
- **Tabla de valoración de Sec3 — de 15 a 11-12 columnas:** las columnas IVA (checkbox + % + importe) y Depreciación (checkbox + %) pasan de 3 y 2 columnas sueltas a una sola celda compacta cada una; el botón "Sí"/"No" de Cobertura pasa a ser un punto de color (verde/rojo), igual de claro con menos ancho. Sin cambios de funcionalidad: mismo drag & drop, mismos campos editables, mismos totales.
- **Fórmulas de cálculo visibles** (nuevo componente `Formula`) en la zona de Resultado de Sec1, Sec3 y Sec4: además del resultado final, se muestra la fórmula genérica y un ejemplo resuelto con los números reales de ese informe (p. ej. en Sec3: "Pintura plástica: 562,50 € × (1 − 15,00%) + 118,13 € IVA = 596,25 €"), para que el perito pueda verificar de un vistazo cómo se ha llegado a cada cifra.
- **Anexos — Facturas y Presupuestos en pestañas separadas** (antes una sola pestaña "Facturas / Presupuestos" con un contador conjunto): son documentos distintos y ahora se ve de un vistazo cuál de los dos falta.
- **Colores corporativos corregidos:** la maqueta previa a esta sesión tenía dos colores inventados (no presentes en la paleta `C` real de la app) que se colaron al diseñar sobre un mockup aparte; verificados contra el uso real del código y corregidos a los tokens correctos antes de aplicar el cambio al componente.
- **+2pt en toda la tipografía de la app:** los 247 `fontSize:` numéricos del JSX (más el único caso con ternario, `sm?12:13→14:15`) suben +2 mediante un script, sin tocar los `size=` de los iconos de `lucide-react` (propiedad distinta). En el CSS global del editor, el `body` pasa de 14px a 16px; el `font-size:16px` de `input,select,textarea` en móvil se deja igual a propósito (es el umbral exacto que evita el zoom automático de iOS, no una elección estética); las celdas de tabla en móvil (`td input,td select`) suben de 11px a 13px. **No se toca ninguna de las plantillas de exportación PDF/Word** (usan `pt`, tipografía Arial y su propio diseño de documento — no son "la app").
- **Verificado con Playwright** sobre un arnés de prueba temporal (`export const ReportEditor` + `pages/__preview.js`, con datos simulados de las 6 secciones incluyendo varias partidas de Sec3 con IVA y depreciación activados) — las 6 secciones (Encargo, Sec1-4, Anexos) renderizan sin desbordamiento horizontal, la tabla de Sec3 encaja en las 1180px sin scroll lateral, el rail resalta el bloque correcto y el salto directo funciona. Sin errores de consola al navegar entre secciones (el único error visto, `ERR_CONNECTION_RESET` al cargar Google Fonts + los React errors #425/#423 de hidratación derivados de ese fallo, es un artefacto de red del entorno de pruebas en sandbox — no reproducible en producción, donde Google Fonts es alcanzable). Arnés de prueba descartado al terminar (no se ha subido al repositorio), siguiendo la lección de la sesión 15 de comprometer el trabajo real antes de tocar cualquier archivo de prueba temporal.

**Petición de Pol tras revisar la maqueta desplegada — "añade más margen debajo de los botones" (barra Guardar cambios/Siguiente):** primer intento, `marginBottom:24` en `NavBottom`, desplegado pero sin efecto visible según Pol ("sigue igual"). Investigado con el arnés de prueba y medición directa del DOM (no a ojo): la causa real es un **bug de layout preexistente en `ReportEditor`, anterior a esta rama y presente en las 6 secciones desde antes** — el panel de contenido (`contentRef`) es un contenedor `flex` sin `alignItems`, así que por defecto ("stretch") forzaba a su único hijo (el panel con `padding:"28px 28px 48px"`) a la altura del viewport en vez de a su altura real de contenido. En cualquier sección más larga que la pantalla, ese contenido se desbordaba visualmente (overflow visible, sin clip), pero tanto el `padding-bottom:48` que ya existía de antes como el `marginBottom:24` recién añadido quedaban fuera del cálculo de `scrollHeight` — es decir, nunca eran alcanzables haciendo scroll, en ninguna sección, desde mucho antes de esta sesión. Corregido con `alignItems:"flex-start"` en `contentRef`: el panel vuelve a medirse por su contenido real. Verificado midiendo el DOM al hacer scroll hasta el final: antes del fix, 0px de hueco bajo los botones pese al margen puesto; después, 72px reales (24 del margen + 48 del padding preexistente que nunca se había visto).

**Nota de proceso de esta sesión:** al limpiar el arnés de prueba temporal (una página `pages/__preview.js` + un `export` añadido a `ReportEditor`, ambos fuera de `git add`), un `git checkout -- components/Peritia.jsx` mal dirigido revirtió el archivo completo a `HEAD` en vez de solo la línea del `export`, borrando todo el trabajo de la sesión sin commit de por medio. Recuperado íntegramente reaplicando cada cambio desde el historial de la propia conversación (verificado con `next build` y Playwright tras la reconstrucción, resultado idéntico al de antes del incidente). Para la próxima sesión: **comprometer el trabajo real antes de tocar cualquier arnés de prueba temporal**, y nunca usar `git checkout --` sobre un archivo con cambios sin commitear salvo que se quiera descartarlos todos.

**Sesión 17 (rama `claude/app-peritaje-optimizations-rtks6v` — ronda de optimizaciones pedida por Pol tras usar la app, 16 peticiones):** compila limpio (`next build` OK), balance de llaves 0 verificado tras cada edición. No toca `calcPartida`, `getPartidas`, `calcReglas`, `sumAjustado`, `calcIndemnizacion` ni `parseCap`. **Fusionada a `main` por petición expresa de Pol** (`git merge --ff-only`, sin PR — `main` no había avanzado desde que se creó la rama, fast-forward limpio sin conflictos) y en producción; Vercel auto-despliega desde `main`.
- **Fix del spinner "congelado" al extraer datos (causa raíz encontrada):** las pantallas de Login y "Extrayendo datos…" (`UploadEncargo`) se renderizaban en `App` en una rama que devolvía antes de llegar al `<style>{css}</style>` que inyecta `@keyframes spin` — el icono de carga nunca tenía la animación disponible en esas dos pantallas (sí en el Dashboard y el editor, que sí incluían el `<style>`). Con el CSS ya cargado en las 4 rutas, el círculo gira de verdad.
- **Drag & drop de facturas/presupuestos en Sec3:** la caja de "Adjuntar facturas/presupuestos" solo aceptaba clic; ahora también acepta arrastrar y soltar (mismo patrón que el `DropZone` de Anexos).
- **Rail de navegación "En esta sección" (sesión 16) retirado:** Pol lo encontró más confuso que útil. Se han quitado `useBlockRail`/`BlockRail`/`RailStats`/`WorkGrid` y sus arrays `SEC0-4_BLOCKS` de las 5 secciones donde se añadieron; cada sección vuelve a ocupar el ancho completo del editor. Los totales que antes solo se veían en el rail (partidas, propuesta de indemnización) siguen visibles en la zona de Resultado de cada sección, donde ya estaban también.
- **Descripción de la Cobertura — texto exacto de la póliza (Sec4):** el JSON que se le pide a la IA al leer la póliza separaba solo por garantía; ahora `descripciones` pide el texto literal por **continente y por contenido por separado**, instruyendo explícitamente a copiar palabra por palabra (incluida la cláusula de exclusión/"no cubre" tal cual figura en la póliza si esa garantía no tiene cobertura). El auto-relleno de Sec4 junta ambos bloques ("Continente: …" / "Contenido: …").
- **Anexos — reportaje fotográfico:** quitado el desplegable de categoría de cada foto (`CATS`, sin uso real fuera de ese campo); cada tarjeta muestra ahora un título automático "Foto 1", "Foto 2"... y el pie de foto queda explícitamente marcado como opcional.
- **Botón "Generar informe" en Anexos + Informe pasa a ser la última sección:** `SECCIONES` reordenado (Encargo → Sec1-4 → Anexos → Informe), el editor arranca en "Datos del Encargo" en vez de en la vista previa, y el botón "Siguiente" de Anexos (antes sin acción) lleva directamente a la vista previa del informe.
- **Topbar del editor:** el nombre del asegurado se sustituye por el **Nº de Referencia** (en `IBM Plex Mono`) como dato principal, alineado a la derecha de la barra; la compañía queda como subtítulo.
- **"AXA Seguros" siempre:** nueva `normCompania()` normaliza cualquier variante que contenga "AXA" (extracción, edición manual, Dashboard, topbar, preview, Word y PDF) a "AXA Seguros"; el desplegable de compañías también usa ese nombre.
- **Vista previa del informe:** quitado el subtítulo "Intervención Pericial No Auto" bajo "INFORME PERICIAL".
- **Verificación meteorológica sin "XEMA":** quitada la palabra de los títulos (editor, preview, Word, PDF) y del prompt que redacta el párrafo pericial (para que la IA tampoco la cite en el texto generado); el nombre completo de la fuente (Servei Meteorològic de Catalunya) se mantiene.
- **Exportación PDF — sin pestaña de navegador y sin bloqueo de popups:** `exportPDF` ya no abre una URL `blob:` con `window.open` (eso era la "pestaña" que veía Pol); ahora escribe el HTML en un `<iframe>` oculto de la propia página y llama a `print()` desde ahí en cuanto las imágenes están listas. Se elimina también el fallback de descarga en HTML que existía por si el navegador bloqueaba el popup (ya no hace falta, no se abre ninguno).
- **Reescritura de las plantillas PDF y Word** (`exportPDF`/`buildWordHTML`):
  - **Colores:** todos los tonos granate (`#9B2226`) de bordes, cabeceras de tabla y cajas de total pasan a gris (`#555`/`#888`/`#999`), sin tocar la paleta de la app (`C.accent` sigue siendo el granate de marca).
  - **Cabecera y pie de página más ajustados** a los bordes de la hoja (menos margen en `@page` y en los `padding`/`bottom` de los bloques fijos).
  - **Sección 3 "Valoración de Daños":** se quita el título centrado con el nombre de la garantía; las tablas pasan a titularse, alineadas a la izquierda, "Daños en Continente", "Daños en Contenido" y "Resumen de Daños"; el bloque "Se propone indemnización de la siguiente manera…" se quita de aquí (vivía duplicado); el texto "Procedemos a realizar valoración correspondiente…" (antes en Sección 4) se muestra aquí.
  - **Sección 4, renombrada "Propuesta de Indemnización":** con dos sub-apartados — **4.1 Cobertura** (la descripción de cobertura de la póliza) y **4.2 Resumen por garantías. Propuesta de indemnización** (la tabla de garantías); se quita el bloque "Total propuesta de indemnización" duplicado y se conserva el bloque "Se propone indemnización de la siguiente manera…" aquí.
  - **Formato de números en las tablas:** nuevo helper `fmtSmart` — unidades y porcentajes se muestran sin decimales cuando el valor es un entero (`3` en vez de `3,00`, `21%` en vez de `21,00%`) y con 2 decimales solo si de verdad los tienen; los importes en euros siguen siempre con 2 decimales.
  - **Anexos:** se quita la mención suelta "Verificación meteorológica (Meteocat)" del resumen (ya está la tabla completa en la Sección 2); las facturas y presupuestos (los subidos en Anexos y los adjuntados en Sec3 para la extracción por IA) se incluyen ahora como una hoja más del informe, cada una en su propia página; el reportaje fotográfico pasa de cuadrícula a una columna de fotos más grandes, con el número de foto siempre visible ("Foto 1", "Foto 2"...) y el pie de foto solo si existe.
  - **Numeración de páginas:** en el Word (HTML disfrazado de `.doc`) con los campos nativos `PAGE`/`NUMPAGES` (Word los calcula solo al abrir el documento). En el PDF, rectificado tras probarlo con Playwright/Chromium: **Chrome sí soporta la numeración real vía CSS** (`@page{ @bottom-center{ content:"Página " counter(page) " de " counter(pages) } }`), sin ninguna librería — se descartó por error en un primer análisis. El pie de página del PDF combina ahora la dirección del despacho con "Página X de Y", calculado por el propio motor de impresión de Chrome (no una aproximación).
- **Perceptor de la indemnización (Sec3):** de 2 opciones (Particular/Reparador) a 3 — **Asegurado / Perjudicado / Reparador**; `fraseIndemn` usa el nombre del perceptor elegido en vez de asumir siempre "Asegurado".
- **Bug encontrado y corregido generando un PDF de prueba con datos simulados:** `sec4IndemnAuto` (la función que realmente alimenta el bloque 4.2 "Se propone indemnización…") seguía escribiendo siempre "Asegurado:" salvo con Reparador — no se había actualizado al añadir la opción Perjudicado. Corregido para usar el perceptor elegido en los 4 casos (presupuesto, factura+reparador, factura+resto, modo informativo).
- **Verificado:** `next build` limpio, balance de llaves 0, y comprobación con Playwright de que la pantalla de login carga con la animación CSS ya disponible (antes ausente en esa ruta).
- **Ajuste posterior a la primera entrega (mismo día, tras revisar un PDF de prueba con Pol):** título de la Sección 4 devuelto a "4. ESTUDIO DE COBERTURA-INDEMNIZACIÓN." (se había renombrado por error a "Propuesta de Indemnización" — Pol especificó que debía mantenerse, con 4.1/4.2 como subapartados); los saltos de página forzados entre las Secciones 1→2→3→4 se retiran (fluyen una tras otra con más separación visual, `h2{margin-top:38pt}`), dejando el salto de página solo antes de Anexos (que además ya no queda con el título solo en una página casi en blanco: el primer documento/foto comparte página con el título "Anexos."); numeración de páginas del PDF corregida — sí es posible sin librería nueva (ver arriba).
- **Bug encontrado con el mismo PDF de prueba:** `sec4IndemnAuto` (la frase "Se propone indemnización..." de 4.2) seguía escribiendo siempre "Asegurado" salvo con Reparador — no se había actualizado al añadir la opción Perjudicado. Corregido.
- **Segundo ajuste tras un tercer PDF de prueba — cortes de página mal resueltos:** el título "Daños en Continente" (Sec3) quedaba huérfano al final de una página con su tabla empezando sola en la siguiente; el bloque de firma (fecha + tabla VºBº/Firma perito) se partía a mitad, con la caja de firma cortada al principio de la página siguiente; dos fotos de Anexos no cabían nunca juntas en una página (420pt de alto cada una) y una foto podía quedar cortada por la mitad entre dos páginas. Reglas de impaginación añadidas en PDF y Word: `h2`/`h3{page-break-after:avoid}` (un título nunca queda solo, se lleva su contenido con él a la página siguiente si hace falta), `thead{display:table-header-group}` (la cabecera de una tabla larga se repite si continúa en la página siguiente), `tr{page-break-inside:avoid}` (ninguna fila de tabla se parte a la mitad), y una clase `.no-split{page-break-inside:avoid}` envolviendo como bloque atómico las tablas cortas (capitales Continente/Contenido, Resumen de Daños, tabla 4.2) y el bloque de firma completo — **nunca se cortan**, si no caben enteros pasan enteros a la página siguiente. Fotos de Anexos: cada `.anex-foto-item` (foto + número + pie) es también un bloque atómico, y su altura máxima baja de 420pt a 300pt para que **dos** quepan siempre juntas en una misma página con su numeración y pie de foto debajo; si hay una tercera, pasa entera a la página siguiente (nunca a medias).
- **Tercer ajuste — Pol reprodujo el mismo corte en "Daños en Continente" pese al fix anterior:** `page-break-after:avoid` en un `<h3>` es solo un aviso ("evita si puedes") que el motor de impresión puede ignorar si decide que el hueco en blanco resultante es demasiado grande — puede depender del motor exacto usado (impresión interactiva del navegador vs. renderizado automatizado usado para probarlo en esta sesión, que no reprodujo el fallo). Reforzado envolviendo el título **y toda su tabla** ("Daños en Continente"/"Daños en Contenido") en el mismo `.no-split` (`page-break-inside:avoid`) ya usado para "Resumen de Daños" y la tabla 4.2 — una restricción mucho más estricta: el bloque se traslada entero a la página siguiente en vez de arriesgarse a que se parta.

**Sesión 18 (rama `claude/design-visual-desplegables-bjnm7o` — propuestas de diseño visual, primer cambio aplicado al código real. Fusionada a `main`, PR #17):** las sesiones anteriores de esta rama fueron propuestas visuales (Artifacts, sin tocar el repo) para bloques desplegables en las secciones, navegación rápida en la topbar y nombres de zona más profesionales — ver hilo de la conversación. Balance de llaves 0 verificado. No toca ningún cálculo.
- **Nombres de zona unificados (`ZoneLabel`):** las 6 variantes de la etiqueta "trabajo" ("Revisa lo extraído", "Lo que aportas tras la visita", "Tu trabajo" ×3, "Revisa lo que ya está escrito") pasan todas a **"Datos del perito"**, y "Resultado final" (Sec4) pasa a **"Resultado"** — igual que en el resto de secciones. Cambio de texto puro en 11 sitios (`Peritia.jsx`); no toca el componente `ZoneLabel` ni el resto de la UI.
- **Pendiente de esta rama, aún sin aplicar al código:** acordeón con resumen en los bloques de cada sección (Opción B, maqueta validada), botones rápidos de navegación en la topbar con colores semáforo por sección (verde/naranja/rojo/rojo-por-error según campos completos/pendientes/vacíos/con error de validación — en diseño), y rediseño del resumen plegado del acordeón (integrado dentro de la misma tarjeta, con ancho automático más estrecho al plegarse).

**Sesión 19 (rama `claude/dm-sans-unification`, creada desde `main` — origen: prompt de Pol para unificar la tipografía tras validar mockups HTML. Fusionada a `main`, PR #18):** el sistema tipográfico pasa de tres familias (Source Serif 4 para títulos/marca, DM Sans para cuerpo/UI, IBM Plex Mono para números y códigos) a **una sola, DM Sans**, diferenciando jerarquía por peso/tamaño/tracking en vez de por familia, y sustituyendo la mono por `fontVariantNumeric:"tabular-nums"` en cifras. Cambio puramente visual: `next build` compila limpio, balance de llaves 0, y verificado con `diff` que `calcReglas`, `reglaPartida`, `sumAjustado`, `calcIndemnizacion`, `calcPartida`, `getPartidas`, `parseCap` y `fraseIndemn` quedan **byte a byte idénticos** a `main` — no hay forma de que los casos oráculo (463,59 € / 1.291,47 €) hayan cambiado, dado que ni una línea de esas funciones se tocó. No probado en vivo con Supabase/Anthropic reales (sin credenciales en este entorno); sí verificado el login en navegador con Playwright (screenshot limpio, wordmark "PERIT.IA" en DM Sans negrita, sin restos de fuente serif).
- **Constante `FONT`:** ahora solo carga DM Sans (400/500/600/700); `FONT_MONO` eliminada por completo (0 usos restantes, verificado con grep).
- **50 usos de `FONT_MONO`** (referencias de expediente, V.Repos/V.Real/IVA/Depr% de las tablas de valoración, indemnización, inputs numéricos, oficio de partida) pasan a `fontWeight:600` + `fontVariantNumeric:"tabular-nums"`, heredando DM Sans del body en vez de fijar familia. 3 de ellos eran ternarios condicionales (`ContextBar`, `InpCell`, la tabla resumen de `SecInforme`) — se preservó la condición, ahora sobre `fontVariantNumeric` en vez de `fontFamily`.
- **17 usos de `'Source Serif 4'`:** `SecTitle`, el `Section` local de la vista previa del informe y "Datos del Encargo" ya tenían su propio eyebrow (`SECCIÓN N` / `Datos extraídos`) — se conservan tal cual, solo cambia la tipografía del título. Se añade eyebrow nuevo en dos sitios: **"Panel de control"** sobre "Mis Encargos" (pedido explícitamente por Pol) y **"Encargos"** sobre "Nuevo Encargo". El modal "Exportar Informe" gana como eyebrow el Nº de Referencia del expediente (dato real, no inventado). Los títulos de tipo "documento" (INFORME PERICIAL, Anexos y Verificación meteorológica dentro de la vista previa) solo cambian de tipografía, sin eyebrow, por ser contenido que imita el documento final, no navegación de la app. La cifra grande de "Propuesta de Indemnización" (32px) no es un título — pasa a DM Sans + `tabular-nums` como el resto de números. Un caso (el título "Filtros" del drawer móvil) queda con un comentario `// TODO: definir texto eyebrow` en vez de inventar uno, tal como pedía el encargo.
- **Componente `Logo`** (sidebar, topbar colapsado, login): pasa a `fontFamily:"'DM Sans',sans-serif"`, `fontWeight:700`, `letterSpacing:"-0.02em"` en las 3 variantes.
- **Restricciones respetadas:** cero cambios en la paleta `C`, radios de borde, sombras, `pages/api/claude.js` o cualquier función de cálculo (verificado con diff función a función, no solo por nombre en el diff global).
- **Validado por Pol:** confirmó explícitamente la fusión a `main` de las sesiones 18 y 19 juntas ("aplícalo todo en main: 17 y 18", refiriéndose a los PR #17 y #18) tras revisar la verificación técnica anterior.

**Sesión 20 (rama `claude/accordion-seminav-topbar`, creada desde `main` — aplica las tres propuestas visuales de la sesión 18 que quedaron pendientes):** `next build` compila limpio, balance de llaves 0, y las mismas 8 funciones de cálculo verificadas función a función quedan byte a byte idénticas a `main`. No toca `pages/api/claude.js`, la paleta `C`, radios ni sombras.
- **Acordeón con resumen (`Block`, nuevo componente):** sustituye a `Card`+`SectionLabel` en los bloques de la zona "Datos del perito" de Encargo (3 bloques), Sección 1 (3), Sección 2 (1–2, el segundo condicional a siniestro atmosférico), Sección 3 (2) y Sección 4 (2) — 12–13 bloques en total. Cada uno se abre por defecto si le falta algo y se pliega si ya está completo; al plegarse se estrecha a 600px como máximo y lee como una línea de lista compacta, y al abrirse vuelve a ancho completo para los formularios de varias columnas — transición automática, sin ningún control nuevo que aprender. El resumen plegado vive dentro de la misma tarjeta (línea divisoria + espaciado propio), no flotando debajo. **"Perjudicados" (Sec3) y "Parámetros de Garantía" (Sec3) no se tocan** — ya tenían su propio patrón de plegado a medida (una línea con botón "Añadir" / el enlace "Editar parámetros" del contexto) y envolverlos habría sido redundante. Anexos sigue sin acordeón (usa pestañas con su propio contador).
- **Estado completo/pendiente por bloque:** nuevas funciones puras `encargoBlockStates`, `s1BlockStates`, `s2BlockStates`, `s3BlockStates`, `s4BlockStates`, `anexosBlockStates` — cada una devuelve un array de booleanos a partir de los campos reales (p. ej. Sec1 bloque 1 = `!!data.estado`; Encargo bloque 1 = compañía + Nº de referencia rellenos). Se usan tanto para el chip "Completo/Pendiente" de cada `<Block>` como para el semáforo de la topbar, en un único sitio para que ambas lecturas no puedan divergir.
- **Navegación rápida con semáforo:** franja fija bajo la topbar del editor con las 7 pantallas (`SECCIONES`, reutilizando los iconos de Lucide que ya tenía el array y que no se pintaban en ningún sitio hasta ahora), coloreada verde/naranja/rojo según `semaforoFromStates` — verde si todos los bloques de esa pantalla están completos, rojo si ninguno lo está, naranja si hay mezcla. La pantalla activa se ve siempre en granate por encima del color de estado. Convive con el menú lateral, no lo sustituye.
- **Rojo por error de validación — mecanismo listo, sin datos que lo activen todavía:** `semaforoFromStates` ya distingue un estado `"error"` (manda sobre naranja aunque el resto esté completo), pero **hoy ningún bloque real lo produce** porque la app no tiene validación de campos inválidos (p. ej. una franquicia en negativo) — el ejemplo de la maqueta era ficticio para ilustrar el color. Cuando se añada esa validación en algún campo, basta con que su predicado en la función `xBlockStates` correspondiente devuelva `"error"` en vez de `true`/`false`.
- **Botón "Pendientes" + panel de revisión antes de exportar:** Pol confirmó explícitamente que también quería esta cuarta propuesta de la sesión 18 ("si también quiero que lo apliques"), aplicada sobre la misma rama por depender del trabajo del acordeón. El badge "X/4" de la topbar (`doneSecs`, ya sin uso tras el acordeón) se sustituye por un botón "Pendientes N" (naranja) / "Todo listo" (verde) que abre un panel lateral con la lista de bloques incompletos de las 5 pantallas con formulario (Encargo, Sec1-4; Anexos e Informe quedan fuera por usar pestañas, no acordeón), reutilizando las mismas funciones `xBlockStates` — un único origen de verdad entre el chip de cada bloque, el semáforo de la topbar y esta lista, para que no puedan desincronizarse. Cada fila de la lista lleva directo a la pantalla y sección correspondiente al hacer clic (`goToPending`). El botón "Exportar" ahora pasa primero por este panel si hay algo pendiente (con aviso naranja arriba y un enlace "Exportar igualmente, sin revisar" para no bloquear al perito que decide mandar un borrador); si todo está completo, abre `ExportModal` directamente como antes.
- **Validado por Pol en producción y fusionado a `main`** (PR #19). Pendiente, sin urgencia: decidir si merece la pena añadir alguna validación real de campos (franquicia negativa, etc.) para que el rojo-por-error deje de ser solo un mecanismo preparado.

**Sesión 6 (auditoría técnica):** revisión completa de seguridad, fiabilidad y mantenibilidad. Aplicados en producción los puntos 1–4 y 6: protección de contraseñas filtradas (Supabase), auth sin fallback inseguro, guardado verificado con reintento e indicador visible, avisos al usuario cuando la IA falla, keys estables en tablas de partidas y dependencias correctas en los `useEffect` de auto-relleno de Sec1. Queda pendiente para una sesión dedicada el punto 5 (dividir `Peritia.jsx`, 3.107 líneas, en módulos por sección — refactor grande).

**Sesión 7 (optimizaciones tras siniestros reales):** ronda de mejoras pedidas por el perito tras probar casos reales, repartidas por todas las secciones. Compila limpio (`next build` OK). Resumen:
- **Sec 0:** causas de empresa (humo, choque, vandalismo, atmosféricos, etc.) → garantía "Riesgos Extensivos" automática; campo "Nº exp. interno" renombrado a "Nº de Encargo"; "Franquicia general" renombrada a "Franquicia" y ahora toma el valor de la franquicia de la cobertura afectada (extracción por cobertura desde la póliza: `franquicias{}`); extracción de valor nuevo (continente/contenido) y % de depreciación de la póliza.
- **Sec 1:** estado del riesgo "Regular" → "Usado"; "tablas 2025" → "tablas"; redacción IA en viñetas cortas y simplificadas.
- **Sec 2:** la verificación meteorológica XEMA solo aparece si la garantía afectada es Atmosféricos o Riesgos Extensivos; el umbral se evalúa según la causa (viento/lluvia/pedrisco); tabla meteo nueva (Temperatura ºC, Humedad rel. %, Racha máx. diaria, Intensidad máx. precipitación; fuera Viento medio, Lluvia máx y Lluvia total); proxy `meteocat.js` devuelve tempMax/humitatMax (variables XEMA 32/33). Contenido a 0 € se muestra como 0,00 € sin alerta de "no detectado".
- **Sec 3:** baremos AXA sustituidos por los baremos por oficio (ALBAÑILERÍA, PINTURA, LAMPISTERÍA, ELECTRICIDAD, CARPINTERÍA, CERRAJERÍA, LIMPIEZA, AUXILIARES); la IA selecciona partidas por tipo de daño y condición de activación; "Costos indirectos" = 8% del subtotal (automático); columna nueva "Oficio" (mayúsculas); perceptores Asegurado/Reparador + perjudicados nombrados; bloque "¿Hay perjudicados?" (Sí/No + nombres); "Por baremo" → "A modo informativo"; depreciación de póliza aplicada a partidas si hay valor nuevo.
- **Sec 4:** "en base a baremo" → "a modo informativo"; descripción de cobertura copia el texto exacto de la póliza mapeando el nombre comercial al código (RGEXT = Riesgos Extensivos); propuesta de indemnización ahora se genera y actualiza automáticamente (también en modo informativo).
- **Informe:** foto de la cartografía catastral (primera imagen del anexo Info Catastral) tras la referencia catastral, en vista previa, Word y PDF.

**Sesión 8 (rama `staging` — validación de inputs + accesibilidad y responsive, PR1+PR2):** no toca las funciones de cálculo (`calcReglas`, `reglaPartida`, `sumAjustado`, `calcIndemnizacion`) ni `pages/api/claude.js`. Compila limpio (`next build` OK).
- **PR1 — Validación de inputs (evita indemnizaciones corruptas):** en Sec3, `clampNum`/`P_LIMITS`/`clampField`/`sanP` acotan uds y precio a ≥0, IVA y %depreciación a 0–100; `updP` pasa cada cambio por `clampField`; las partidas generadas por IA (`genFromBaremo`, `extractFromFacturas`) se sanean con `sanP` antes de guardarse; `InpCell` acepta `min`/`max` y los 4 campos numéricos de la tabla los usan; la depreciación de póliza se acota a 0–100 al extraerla del PDF y en `genFromBaremo`.
- **PR2 — Accesibilidad y responsive (desktop + móvil + tablet):** estado de foco visible (`:focus-visible`) y `touch-action:manipulation` en botones; `@media(max-width:767px)` evita el zoom automático de iOS en inputs (`font-size:16px`), reduce la fuente en celdas de tabla y activa scroll horizontal en las tablas de preview del informe (clase `.tbl-scroll`, con scrollbar más visible en móvil); el sidebar arranca cerrado en pantallas <1024px (`App`); `aria-label` añadido a los 6 botones de solo icono (toggles de menú, cerrar modal de exportación, eliminar factura/partida/encargo).

**Sesión 9 (merge `staging`→`main` + UX/UI Fase 2 y 3):** no toca `calcReglas`, `reglaPartida`, `sumAjustado`, `calcIndemnizacion` ni `pages/api/claude.js` (verificado con diff línea a línea). Compila limpio (`next build` OK).
- **Merge 1:** `staging` fusionada en `main` con merge normal (sin squash, commit `903cf0f`), conservando el historial de sus 3 commits.
- **Fase 2 — Sidebar como drawer/overlay en móvil:** por debajo de 1024px el sidebar (Dashboard y ReportEditor) pasa a `position:fixed` cubriendo toda la altura (por encima de la topbar, sin conflicto de capas) con `transform:translateX()` y un backdrop semitransparente que lo cierra al hacer clic fuera (clases `.app-sidebar`/`.sb-open`/`.sidebar-backdrop`), en vez de empujar el contenido como en desktop. Incluye su propio botón de cerrar (✕, clase `.sidebar-close`, solo visible en móvil) dentro del panel — patrón estándar de drawer de navegación (Gmail, Notion, X). Primera versión subía el z-index de la topbar por encima del drawer para mantener visible el toggle; se descartó por generar un efecto de capas superpuestas poco profesional y se sustituyó por el patrón final (drawer a pantalla completa + botón ✕ propio).
- **Fase 2 — Topbar del editor sin desbordamiento:** `.editor-topbar`/`.editor-actions` con `flex-wrap` en `@media(max-width:767px)`; el bloque de acciones (guardado/consumo IA/contador/Exportar) pasa a una segunda línea en vez de desbordar horizontalmente. Verificado con un arnés de prueba aislado (mismo CSS) a 390px: sin cambios en desktop.
- **Fase 3 — `LoginScreen` unificado:** reemplazados los hex sueltos y el radio de borde propio (16) por la paleta `C` y los helpers ya usados en el resto de la app (`inpStyle`, `Btn`, mismo patrón de banners que `ExportModal`); panel a `borderRadius:12` (igual que `ExportModal`). Verificado visualmente con capturas a 1280px y 390px.
- **Merge 2:** Fase 2 y 3 vía PR #9, merge normal (sin squash, commit `c083871`) a `main`. Ya en producción (Vercel auto-despliega al mergear).

**Sesión 10 (últimos 2 puntos del audit UX/UI, directo a `main`):** no toca `calcReglas`, `reglaPartida`, `sumAjustado`, `calcIndemnizacion` ni `pages/api/claude.js` (verificado con diff línea a línea). Compila limpio (`next build` OK).
- **Formularios de 2–3 columnas apilados en móvil:** los 26 grids de Sec0–4/Anexos/modales (`gridTemplateColumns:"1fr 1fr"` / `"1fr 1fr 1fr"` / `"repeat(3,1fr)"`) llevan ahora clase `grid2`/`grid3`; en `@media(max-width:767px)` pasan a `grid-template-columns:1fr!important`, así los campos se apilan en una columna en vez de comprimirse.
- **Modales sin desbordar en pantallas estrechas:** Login (380px), Nuevo Encargo (580px) y Exportar (420px) llevan `maxWidth:'calc(100vw - 32px)'`, así nunca se cortan ni provocan scroll horizontal en móviles más estrechos que su ancho de diseño.
- Con esto se cierra el roadmap de responsive básico (viewport, sidebar drawer, topbar, tablas de preview, formularios, modales) abierto en el audit de UX/UI.

**Sesión 11 (rama `claude/anexos-storage` — anexos a Supabase Storage):** un informe con fotos ocupaba 27 MB en base de datos porque `SecAnexos` guardaba cada archivo como data URI base64 dentro del JSONB `anexos`, y `saveToSb` reescribía ese JSONB completo en cada guardado (debounce 5 s) generando ~3 GB de IO por sesión larga de edición — esto ya había provocado un outage por bloat de PostgreSQL. No toca `calcReglas`, `reglaPartida`, `sumAjustado` ni `calcIndemnizacion` (verificado con `git diff`). Compila limpio (`esbuild` sin errores, balance de llaves 0).
- **Nuevo bucket `anexos` en Supabase Storage** (migración `supabase/migrations/20260719120000_anexos_storage_bucket.sql`): público en lectura; INSERT/DELETE solo para el propio usuario autenticado (ruta `{user_id}/{informe_id}/{tab}/{timestamp}-{nombre_sanitizado}`, política RLS comprueba que el primer segmento de la ruta coincide con `auth.uid()`).
- **`addFiles` (SecAnexos):** ya no usa `FileReader.readAsDataURL`; sube cada archivo con `POST /storage/v1/object/anexos/{path}` (mismo patrón de headers que `sbDb`: `apikey` + `Authorization: Bearer {token}`) y guarda en `item.url` la URL pública (`.../storage/v1/object/public/anexos/{path}`). Límite de 10 MB por archivo (mensaje claro si se supera); indicador "Subiendo…" mientras la subida está en curso; banner de error visible si falla (el archivo no se añade al JSONB si la subida falla).
- **`delI` (SecAnexos):** borra también el objeto en Storage (`DELETE /storage/v1/object/anexos/{path}`); si el borrado remoto falla, el item se quita igualmente del JSONB (no bloquea la UI) y el error queda en consola.
- **Forma del objeto de anexo sin cambios** (`{id,name,url,type,caption,cat}`): como el preview (`SecInforme`), el export PDF y el export Word solo leen `item.url` en `<img src>`/`<iframe src>`, no ha hecho falta tocar nada de esos tres consumidores — con que `url` sea ahora una URL pública en vez de un data URI ya funciona. Los informes antiguos con data URIs en `url` se siguen mostrando igual (sin backfill: son datos de prueba).
- **Props nuevas:** `SecAnexos` recibe `token`, `userId` e `informeId` desde `ReportEditor` (que ya tenía `token`/`user` de `App`); `informeId` es `cData._sbId||cData.id` (funciona también con informes aún no guardados en Supabase).
- **`exportPDF`:** con URLs remotas las imágenes pueden no estar cargadas cuando se dispara `window.print()` (huecos en el PDF). El script embebido en la ventana de impresión ahora espera `Promise.all` sobre `img.decode()`/evento `load` de todas las `<img>` del documento, con timeout de seguridad de 10 s, antes de llamar a `window.print()`.
- **Pendiente de aplicar antes de probar en staging:** la migración SQL del bucket no se aplica sola — hay que ejecutarla en el proyecto Supabase (`yrulaaxdusvmzohugmnc`) antes de subir anexos nuevos, si no las subidas fallarán por falta de bucket/políticas.
- **Fix tras primera prueba en staging — fotos ausentes en el export Word:** al probarlo, Pol subió 3 fotos y confirmó que `anexos` ya pesa ~1 KB en BD (antes varios MB), pero el Word exportado no mostraba ninguna foto. Causa doble: (1) `buildWordHTML` nunca incluía la sección "Reportaje fotográfico" (solo incrustaba la foto de catastro; esto ya pasaba antes de esta sesión, no es nuevo del cambio a Storage) y (2) aunque se añada esa sección, Word no siempre descarga imágenes enlazadas por URL remota al abrir un HTML disfrazado de `.doc`. Solución: `buildWordHTML` incluye ahora la galería de fotos (igual que el PDF); `exportWord` es asíncrono y antes de generar el documento descarga cada imagen remota (`fetch` + `FileReader`) y la incrusta como base64 solo en el documento exportado — no se guarda nada en la BD, así que no reintroduce el problema original de bloat.
- **Fix — fotos a tamaño completo una por hoja en el Word (2 iteraciones):** la primera versión de la galería usaba `display:flex` con `calc(50% - 4pt)` (igual que el PDF); el motor de render que usa Word para abrir HTML no soporta flexbox ni `calc()`, así que cada foto salía a ancho completo. Se sustituyó por una `<table>` de 2 columnas, pero seguía sin verse bien porque el ancho puesto solo por CSS (`style="width:..."`) tampoco lo respeta siempre el filtro HTML de Word. Solución definitiva: además del CSS, cada `<td>`/`<img>` lleva también el atributo HTML `width` (herencia de HTML4, que Word sí interpreta de forma fiable) — `<td width="50%">` y `<img width="260">` — manteniendo el CSS para que en un navegador/LibreOffice se siga viendo igual de bien y de forma adaptativa.
- **Probado en staging por Pol y fusionado a `main`:** subida de 3 fotos → JSONB de `anexos` pasa de MB a ~1 KB (confirmado); export PDF con fotos; export Word con fotos en 2 columnas (tras los 3 fixes); borrado de una foto → verificado que desaparece tanto de la UI como del bucket (consulta directa a `storage.objects` en Supabase). Casos oráculo de cálculo (463,59 € / 1.291,47 €) confirmados correctos por Pol en la sesión 13.

**Sesión 12 (rediseño visual del frontend + estado "exportado" + fix de filtros móvil, reconciliada con `main`):** esta sesión se desarrolló **en paralelo** a las sesiones 9-11, partiendo de una `staging` desactualizada (antes de PR #12), sin visibilidad de que otra sesión de Claude Code estaba resolviendo el mismo problema de responsive directamente sobre `main` (PR #9/#10). Al llegar el momento de fusionar, se detectó la divergencia (rama original `claude/peritia-frontend-redesign-cd1eod`, PR #11, con `mergeable_state:"dirty"` contra `staging`) y se reconstruyó el trabajo desde cero sobre `main` actual (rama nueva `claude/peritia-frontend-redesign-v2`): se hizo `cherry-pick` de los 3 commits originales resolviendo cada conflicto caso por caso, **descartando el trabajo duplicado** (el fix de overlay/backdrop del sidebar en móvil ya estaba resuelto de forma equivalente por la sesión 9 — mismas clases `.app-sidebar`/`.sb-open`/`.sidebar-backdrop`, mismo breakpoint 1024px) y conservando únicamente lo que aportaba valor nuevo. No toca `calcReglas`, `reglaPartida`, `sumAjustado`, `calcIndemnizacion` ni `pages/api/claude.js` — verificado con `git diff` contra `main` tras cada commit. Compila limpio (`next build` OK), balance de llaves 0 verificado tras cada edición. Verificado con Playwright (arnés de pruebas local, no incluido en el commit): Login, Dashboard tabla/tarjetas/móvil, drawer de filtros, editor con folios y ledger de Sección 3, y que "Generar PDF"/"Generar Word" disparan el marcado como exportado — sin errores de consola en ninguna pantalla.

- **Tokens de diseño:** paleta `C` renovada (fondo cálido `#F4F1EA`, sidebar `#161B22`, nuevo color `plano`/`planoLight` para datos/estado informativo — reservado exclusivamente a eso, nunca usado para acciones, que siguen en `accent`). Titulares de `'DM Serif Display'` a `'Source Serif 4'` (17 usos). Nueva fuente `IBM Plex Mono` para números de referencia, importes de las tablas de valoración y códigos de oficio del Baremo. Radios de `Card`/`Btn`/`inpStyle` a 9–10px; sombra de elevación `0 12px 32px rgba(27,36,48,.13)` en hover de tarjetas.
- **`LoginScreen`:** sobre la unificación ya hecha en la sesión 9 (paleta `C`, `inpStyle`, `Btn`, `maxWidth:calc(100vw - 32px)` de la sesión 10 — todo esto se conserva), se añade una tarjeta más sobria (radio 4px, borde superior de 3px en `accent`), textura de puntos decorativa de fondo y la nueva tipografía `Source Serif 4`. Lógica de auth intacta.
- **Dashboard — vista de tabla** (nueva, por defecto; toggle "Tabla/Tarjetas" en el sidebar, junto al botón "Nuevo encargo" existente): columnas Asegurado, Compañía, Nº Referencia, Ramo, Tipo, Provincia, Estado, Progreso, Últ. modificación, con filtros (texto libre o desplegable con valores reales presentes en los expedientes cargados) y cabeceras ordenables (asc/desc). Filtrado 100% en memoria. **Campos verificados en el código real, no asumidos:** `encargo.ramo` es texto libre (no un enum HOGAR/EMPRESA) — el filtro se construye con los valores reales presentes; `encargo.tipoEncargo` sí es cerrado (`PERITACION`/`INSTANT_PAYMENT`); se usó `encargo.provincia` en vez de `lugarIntervencion` (dirección completa); `informes.estado` (`borrador`/`completado`/`exportado`) no tiene un cuarto valor "Pendiente revisión" — se deriva así: `estado==='exportado'`→**Finalizado**, si no y `done===4/4`→**Pendiente revisión**, si no→**En curso**; `informes.updated_at` existía en Supabase pero `loadCases` lo descartaba al mapear las filas — se añadió `updatedAt:r.updated_at` para poder mostrar "Últ. modificación" (único cambio de esta sesión fuera de estilos puros, no toca cálculo).
- **Drawer de filtros en la vista de tarjetas en móvil** (<768px, donde la tabla se oculta): botón "☰ Filtros" con badge del nº de filtros activos; panel inferior con los 9 campos apilados, reutilizando el mismo estado `filters`/`setF` y las mismas opciones (`compOptions`/`ramoOptions`/`tipoOptions`) que la tabla — sin duplicar lógica. **Bug encontrado y corregido de paso:** la vista de tarjetas iteraba sobre `cases` (el array completo, sin filtrar) en vez de `sorted` — los filtros nunca habían afectado a las tarjetas, ni en desktop ni en móvil, desde que existen.
- **Ledger de Sección 3** (editor y preview del informe): cabecera oscura (`C.ink`), zebra striping sutil, importes/unidades/oficio en `IBM Plex Mono`, fila de subtotal remarcada en `accentLight`/`accent`. Cambios puramente de estilo sobre las mismas celdas y expresiones existentes — ningún `colSpan`, cabecera ni binding de datos se ha modificado. Verificado a mano: 10 uds × 18 €/ud + 21% IVA = 217,80 €, correcto.
- **Rail de navegación del editor:** los iconos de `SECCIONES` se sustituyeron por folios numerados (`00`–`06`, `IBM Plex Mono`) con subtítulo; check verde sobre el número cuando la sección está completa. Misma lógica de `isDone`/sección activa que ya existía; convive con el botón de cierre (✕) que ya trajo la sesión 9 para el mismo panel.
- **Expediente marcado como "exportado"** (cambio de lógica autorizado explícitamente por Pol, no de diseño): al generar PDF o Word desde el editor, el expediente pasa a `informes.estado='exportado'` en Supabase, reutilizando el mismo `saveToSb` que ya usa el autoguardado (nueva función `markExported` en `App`, mismo patrón que `updateCase`/`flushSave` — ningún mecanismo de escritura nuevo). Se refleja al instante en memoria (`active`/`cases`) para que el Dashboard muestre "Finalizado" sin recargar. RLS verificada (no modificada): la policy `informes_own` (`ALL`, `user_id = auth.uid()`) ya cubre este `UPDATE`. Un fallo de red no bloquea la descarga/apertura del documento (el PDF/Word ya se generó en el cliente antes de llamar a `markExported`); el resultado queda reflejado en `saveState`, el mismo indicador que ya usa el autoguardado. Se dispara tanto en `handlePDF` como en el `handleWord` asíncrono de la sesión 11 (descarga+incrusta las fotos antes de generar el documento) — ambos flujos conviven sin conflicto.
- **Reconciliación con `main` — qué se descartó y por qué:** el fix de overlay/backdrop del sidebar en móvil (`position:fixed`, `.app-sidebar`/`.sb-open`/`.sidebar-backdrop`) y el fix de desbordamiento de la topbar del editor (`.editor-topbar`/`.editor-actions` con `flex-wrap`) que esta sesión había reconstruido de forma independiente **son funcionalmente equivalentes** a los que ya trajo la sesión 9 a `main` — se conservó la versión de la sesión 9 (ya probada) y se descartó la propia para no tener dos implementaciones distintas del mismo comportamiento.
- **Casos oráculo (463,59 € / 1.291,47 €):** confirmados correctos por Pol en la sesión 13. Drawer de filtros de la tabla de escritorio en móvil: fuera de alcance, ya se resolvió ocultando la tabla y mostrando las tarjetas con su propio drawer.

**Sesión 13 (rama `claude/peritia-optimizations-d3r8rw` — ronda de optimizaciones pedida por Pol tras probar la app, resumen previo validado antes de aplicar):** compila limpio (`next build` OK), balance de llaves 0 verificado tras cada edición. No toca `calcPartida`, `resolvePartidas`, `getPartidas`, `sumRepos/sumIVA/sumReal`, `reglaPartida`, `sumAjustado`, `calcIndemnizacion` ni `fraseIndemn` (verificado con `git diff` — cero hunks en esas funciones). La única función de cálculo que cambia es `calcReglas` (ver fix de `primerRiesgo` más abajo), de forma explícita y documentada.
- **Fusionado directamente a `main` (sin PR):** Pol pidió expresamente subirlo a producción a `main`. `main` no había avanzado desde que se creó la rama (fast-forward posible, sin conflictos), pero `create_pull_request` de la API de GitHub devolvió error 500 en 3 intentos distintos (incluso con título/cuerpo mínimos) — fallo del lado de GitHub, no de la petición. Se optó por `git merge --ff-only` local + `git push origin main` en su lugar: mismo resultado que una PR fusionada, sin historial de PR en GitHub. Vercel auto-despliega desde `main` (2-3 min).
- **Datos del encargo:** la cabecera "expediente" del informe (preview, Word y PDF) usa ahora siempre `enc.numReferencia`; antes caía a `enc.numExpInterno` si existía.
- **Sec1 — Consulta Catastral vía API (nuevo `pages/api/catastro.js`):** botón "Consultar Catastro" que geocodifica la dirección del encargo (Nominatim/Photon) y llama a los servicios web oficiales del Catastro (`Consulta_RCCOOR` coordenadas→referencia, `Consulta_DNPRC` referencia→superficie/año) más una captura WMS de la cartografía; rellena los campos y sube la captura a Anexos → Info Catastral automáticamente (nueva función `uploadAutoAnexo` + `addAutoAnexo` en `ReportEditor`, mismo bucket/patrón que los anexos manuales). Se ha quitado el aviso "Cómo obtener los datos" y los hints "Del Catastro" bajo los campos; el enlace manual a la Sede del Catastro se conserva como respaldo. **Validado por Pol en producción con una dirección real — funciona correctamente.**
- **Sec2 — Captura automática del mapa XEMA:** `pages/api/meteocat.js` genera además una imagen estática (estación + lugar del siniestro, servicio público `staticmap.openstreetmap.de`, sin clave) y la sube a Anexos → Info Meteosim al consultar la meteorología. Misma salvedad que el Catastro: no se ha podido probar en vivo desde este entorno.
- **Sec1 — Continente a primer riesgo:** frase cambiada a "Continente a primer riesgo contratado en póliza." y ahora solo se muestra cuando la póliza realmente lo indica. **Bug corregido:** `primerRiesgo = pol.primerRiesgo||esHogarEnc||false` forzaba primer riesgo en TODOS los siniestros de Hogar aunque la póliza no lo dijera (afectaba a `calcReglas`, a la extracción y a Sec1); ahora `primerRiesgo = !!pol.primerRiesgo` — solo true si la IA lo detectó explícitamente en la póliza. **Cambia el valor preexistente calculado en casos de Hogar sin primer riesgo explícito — casos oráculo (463,59 € / 1.291,47 €) re-verificados por Pol, correctos.**
- **Sec1 — quitado el bloque "Redacción IA — Sección 1"** completo (función `genTexto` eliminada; era la única generación de texto por IA de Sec1 fuera del flujo Instant Payment).
- **Sec2 — quitada la frase** "Habla o escribe con tus propias palabras. La IA transformará el texto al lenguaje técnico pericial."
- **Sec3 — rediseño de la tabla de valoración (cambio más grande de la sesión):**
  - **Depreciación 100% manual:** las partidas generadas por IA (Baremo o facturas) nacen siempre con `depr:false,pctDepr:0` — se ha quitado la lógica que aplicaba automáticamente el % de depreciación de la póliza (`enc.depreciacionPoliza`/`valorNuevoContinente`/`valorNuevoContenido`) y el aviso azul correspondiente. El checkbox de cada partida sigue desmarcado por defecto; al marcarlo aparece el campo %Depr para que el perito lo rellene.
  - **Fix de foco en los campos numéricos:** `InpCell` estaba definido *dentro* de `Sec3`, así que React lo trataba como un componente nuevo en cada tecla y desmontaba/remontaba el `<input>`, perdiendo el foco tras cada carácter (afectaba a Uds, V.Unitario, %IVA y %Depr). Se ha movido a nivel de módulo (fuera de `Sec3`), donde su identidad es estable entre renders.
  - **Columna checkbox de IVA** (nueva, a la izquierda de %IVA): desmarcada por defecto; al marcarla aplica 21% (editable con desplegable 10%/21%); al desmarcarla, IVA=0%. Las partidas extraídas de facturas activan el checkbox automáticamente si la factura trae IVA>0 (dato real del documento, no una decisión de la IA).
  - **Columnas eliminadas:** "Valor propuesto" (duplicaba V.Real) y "Garantía" (ahora implícita: cada partida se edita dentro de su propia tabla).
  - **Tabla única dividida en tres:** Tabla Continente y Tabla Contenido (cada una con su propio botón "Fila" y subtotal), más una Tabla Resumen de Daños con Total Continente / Total Contenido / **Total estimación de daños**, columnas "Valor a nuevo" (V.Repos) y "Valor real" (V.Real). El botón "Generar tabla" (antes "Generar tabla con IA") reparte cada partida generada a su tabla usando el campo `garantia` que la IA ya devolvía — sin lógica nueva de reparto.
  - Cambios replicados en la vista previa (`SecInforme`), el export Word (`buildWordHTML`) y el export PDF (`exportPDF`) para que los tres coincidan con el editor.
- **Sec4 — reforzado el auto-relleno de "Descripción de la Cobertura":** la extracción de póliza solo pedía el texto de 4 coberturas (INCEN/DAGUA/RCEXP/RGEXT); se ha ampliado a las 7 que soporta la app (+ROBO/DELEC/RCLOC), así que ahora también se autorrellena para siniestros de Robo, Daños eléctricos o RC Locatario (antes se quedaba vacío para esas garantías).
- **Frases/etiquetas "IA" retiradas de la interfaz visible:** sufijo "✨" quitado de 17 etiquetas de campo del formulario de Nuevo Encargo y de otros puntos sueltos; botones "Mejorar con IA"/"Extraer con IA" → "Mejorar"/"Extraer datos"; subtítulos de Sec2/Sec3/Sec0 sin mencionar "la IA"; indicador de coste "Consumo IA" → "Consumo API". Se han dejado intactos el nombre de marca "PERIT.IA" y los mensajes de error internos de `iaError` (diagnóstico técnico, no copy de producto).
- **Validado por Pol tras el despliegue:** consulta Catastro y captura XEMA probadas en producción con una dirección real; casos oráculo (463,59 € / 1.291,47 €) confirmados correctos tras el fix de `primerRiesgo`. Sesión cerrada sin pendientes.

---

## Lo que está completado y funcionando

- ✅ Los avisos de espera al leer documentos nombran a PeritIA, no a «la IA» (sesión 44). Los que avisan de que un texto lo ha redactado la IA siguen igual.
- ✅ Generar informe, informe completo editable y documentos añadidos después (`components/RevisarInforme.jsx`, `lib/dominio/generarInforme.js`, `informeEditable.js`, `nuevosDocumentos.js`, sesión 43).
- ✅ Panel de documentos (`components/PanelDocumentos.jsx`, `lib/dominio/panelDocumentos.js`, sesión 42), fecha de visita en el informe y pestaña «Otros» en Anexos.
- ✅ Mi perfil (nombre, teléfono, DNI del perito, fuera de la exportación) y guía de primer uso con botón «Ayuda» (`lib/dominio/guiaInicio.js`, sesión 37).
- ✅ Logo y firma del perito (`lib/dominio/firmaPerito.js`, sesión 41): se suben en «Mi perfil» y salen en Word y PDF. Al exportar se puede quitar la firma. Se guardan como PNG en `perfiles`, no en el bucket. Si la base de datos no tiene las columnas (hoy, producción), la app no los ofrece y el informe sale como antes. Sin comprobar con Word real.
- ✅ Gabinete del perito (`lib/dominio/gabinete.js`, sesión 41): nombre y dirección se ponen en «Mi perfil» y salen en cabecera, pie del PDF y visto bueno. Antes iban fijos los de GVP para todos. Sin rellenar, el informe no nombra a ningún gabinete; sin las columnas (hoy, producción), sale como antes.
- ✅ Comentarios de los peritos (sesión 41): botón en el menú y al pie del editor. Se guardan en `public.comentarios` con la pantalla de origen y se leen en Admin → Comentarios.

### Core
- [x] **Panel de administración — Fase 1 (sesión 22):** Inicio, Ingresos (cobros manuales), Costes y margen, Peritos (plan, cuota, notas, bloqueo), Informes (metadatos) y Ajustes. Migración aplicada en Supabase; pendiente de validar en producción tras fusionar.
- [x] **Proxy de IA protegido (sesión 22):** solo usuarios con sesión y no bloqueados; coste de cada llamada registrado en `uso_ia`.
- [x] **Renovación automática de la sesión de Supabase (sesión 22).**
- [x] Extracción IA de 24 campos desde PDFs de encargo y póliza
- [x] Editor completo Sec 0–4 + Anexos
- [x] Preview live del informe
- [x] Cálculo de valoración auditado (calcPartida, getPartidas, calcRegla — fuente única)
- [x] Exportación PDF (window.print) y Word (Blob .doc)
- [x] Login/registro con Supabase Auth
- [x] Persistencia BD Supabase (informes + perfiles)
- [x] Sidebar colapsable global (App-level state, funciona en Dashboard y Editor)
- [x] Sección 0 "Datos del Encargo" editable en el editor
- [x] Sección 0 revisada: título "Datos del Encargo", campos Producto contratado y Código postal, lógica garantía desde póliza, campos perito movidos al modal de exportación, botón "Iniciar Informe"
- [x] Dashboard reconstruido con sidebar, user info, delete encargos
- [x] Sección 1 renovada: campos Tipo vivienda, Uso vivienda, Ubicación, selector tipo arquitectura 3 niveles
- [x] TABLAS_ARQ 2025: 63 tipos arquitectura × 6 provincias (Baleares, Barcelona, Girona, Lleida, Tarragona + Otras)
- [x] Fórmula correcta valor preexistente: PEM × factor (1.486 residencial / 1.618 no residencial / 1.366 urbanización)
- [x] Valor preexistente continente: primer riesgo detectado → = capital asegurado; si no → cálculo tablas
- [x] Valor preexistente contenido editable por el perito
- [x] Calidad de acabados: extraída de póliza primero, si no → selección manual
- [x] Botón Guardar eliminado de Sec1 (guardado automático)
- [x] handleDone resiliente (abre editor aunque Supabase falle)
- [x] Deploy en Vercel con proxy seguro (API key nunca en el cliente)
- [x] **Validación de inputs en Sec3 (sesión 8, `staging`):** `clampField`/`sanP` acotan uds, precio, IVA y %depreciación (0–100) tanto en la edición manual como en las partidas generadas por IA, para que un valor fuera de rango no corrompa la indemnización propuesta.
- [x] **Accesibilidad y responsive (sesión 8, `staging`):** foco visible por teclado, inputs sin zoom automático de iOS en móvil, tablas de preview con scroll horizontal en pantallas estrechas, sidebar cerrado por defecto en móvil/tablet, `aria-label` en los botones de solo icono.
- [x] **`<meta name="viewport">` (sesión 8, `pages/_app.js`):** el móvil ya renderiza al ancho real del dispositivo en vez de forzar ancho de escritorio.
- [x] **Sidebar como drawer/overlay en móvil + topbar del editor sin desbordamiento (sesión 9, Fase 2):** por debajo de 1024px el sidebar es un panel `fixed` con backdrop en vez de empujar el contenido; la topbar del editor envuelve sus acciones en vez de desbordar en pantallas <768px.
- [x] **`LoginScreen` unificado con la paleta `C` (sesión 9, Fase 3):** mismos colores, radios de borde e inputs/botones que el resto de la app.
- [x] **Formularios apilados y modales sin desbordar en móvil (sesión 10):** los grids de 2–3 columnas (Sec0–4, Anexos, Login, Nuevo Encargo) pasan a una sola columna por debajo de 767px (clases `grid2`/`grid3`); los modales de Login/Nuevo Encargo/Exportar tienen `maxWidth` para no cortarse en pantallas estrechas.
- [x] **Anexos en Supabase Storage (sesión 11), probado en staging y ya en producción:** `addFiles` sube los archivos al bucket `anexos` y guarda solo la URL pública en el JSONB (antes guardaba el archivo completo en base64, confirmado el ahorro real: MB → ~1 KB); `delI` borra también el objeto remoto (verificado en el bucket); límite de 10 MB con aviso; espera de carga de imágenes antes de imprimir el PDF; export Word con galería de fotos en 2 columnas.
- [x] **Rediseño visual del frontend (sesión 12):** paleta y tipografía renovadas (`Source Serif 4` + `IBM Plex Mono`), Dashboard con vista de tabla de expedientes (filtros + orden, por defecto) sobre la lista de tarjetas existente (única vista en móvil), rail de navegación del editor con folios numerados, tabla de valoración de Sección 3 con estilo "ledger". Reconciliado con el trabajo ya en `main` de las sesiones 9-11 (mismo mecanismo de sidebar/topbar, sin duplicar).
- [x] **Drawer de filtros en la vista de tarjetas móvil (sesión 12):** botón "☰ Filtros" con badge + panel inferior, reutilizando el estado de filtros de la tabla; corregido de paso que las tarjetas no aplicaban ningún filtro (iteraban `cases` en vez de la lista filtrada).
- [x] **Expediente marcado como "exportado" (sesión 12):** al generar PDF o Word, el expediente pasa a `informes.estado='exportado'` reutilizando el `saveToSb` del autoguardado; el Dashboard refleja "Finalizado" sin recargar.
- [x] **Cabecera del informe = Nº de Referencia (sesión 13):** preview, Word y PDF usan `enc.numReferencia` en la cabecera "expediente"; ya no cae a `numExpInterno`.
- [x] **Consulta Catastral automática vía API (sesión 13, `pages/api/catastro.js`):** botón "Consultar Catastro" en Sec1 rellena referencia/superficie/año y adjunta la captura de cartografía en Anexos → Info Catastral. Validado en producción por Pol con dirección real.
- [x] **Captura automática del mapa XEMA (sesión 13, `pages/api/meteocat.js`):** al consultar la meteorología se adjunta también una imagen del mapa (estación + siniestro) en Anexos → Info Meteosim. Validado en producción por Pol.
- [x] **Fix `primerRiesgo` forzado en Hogar (sesión 13):** ya no se fuerza `true` solo por ser un siniestro de Hogar; solo es `true` si la póliza lo indica explícitamente. Casos oráculo re-verificados por Pol, correctos.
- [x] **Sec3 — tabla de valoración en tres bloques (sesión 13):** Continente / Contenido / Resumen de Daños (con Valor a nuevo y Valor real), reemplazando la tabla única con columnas Garantía y Valor propuesto (eliminadas). Reflejado en editor, preview, Word y PDF.
- [x] **Sec3 — depreciación 100% manual (sesión 13):** la IA ya no aplica ningún % de depreciación; el perito marca el checkbox y escribe el % a mano.
- [x] **Sec3 — checkbox de IVA por partida (sesión 13):** desmarcado por defecto; al marcarlo aplica 21% editable con desplegable 10%/21%.
- [x] **Sec3 — fix de foco en inputs numéricos (sesión 13):** `InpCell` movido a nivel de módulo; Uds/V.Unitario/%IVA/%Depr ya no pierden el foco al escribir.
- [x] **Sec4 — descripción de cobertura ampliada a las 7 garantías (sesión 13):** la extracción de póliza ahora pide también el texto de ROBO/DELEC/RCLOC (antes solo INCEN/DAGUA/RCEXP/RGEXT).
- [x] **Frases y etiquetas "IA" retiradas de la interfaz (sesión 13):** ✨ y menciones a "la IA" quitadas de labels, botones y subtítulos visibles; se conserva la marca "PERIT.IA" y los mensajes de error técnicos.
- [x] **Fix spinner "congelado" al extraer datos (sesión 17):** Login y "Extrayendo datos…" no cargaban el `<style>` con `@keyframes spin`; ya lo cargan en las 4 rutas de `App`.
- [x] **Drag & drop de facturas/presupuestos en Sec3 (sesión 17).**
- [x] **Rail de navegación "En esta sección" retirado (sesión 17):** los totales clave siguen visibles en la zona de Resultado de cada sección.
- [x] **Descripción de la Cobertura con texto exacto de la póliza, continente y contenido por separado (sesión 17):** incluye el texto literal de exclusión/"no cubre" cuando no hay cobertura.
- [x] **Anexos — reportaje fotográfico sin desplegable, con "Foto 1/2/…" automático y pie de foto opcional (sesión 17).**
- [x] **Informe (vista previa) pasa a ser la última sección, con botón "Generar informe" al final de Anexos (sesión 17).**
- [x] **Topbar del editor con Nº de Referencia en vez de Asegurado (sesión 17).**
- [x] **"AXA Seguros" normalizado en toda la app y las exportaciones (sesión 17).**
- [x] **Exportación PDF sin pestaña de navegador (iframe oculto en vez de `window.open` con blob) (sesión 17).**
- [x] **Plantillas PDF/Word reescritas (sesión 17):** colores grises en vez de granates, cabecera/pie ajustados a los bordes, Sección 3/4 reestructuradas (4.1 Cobertura / 4.2 Resumen por garantías), formato de números `fmtSmart` (sin decimales si son enteros), facturas/presupuestos como hoja adicional del informe, fotos en una columna numeradas. Numeración de páginas real en Word (campos `PAGE`/`NUMPAGES`); en PDF depende de la opción nativa del navegador (sin librería nueva no es posible forzarla).
- [x] **Perceptor de la indemnización con 3 opciones — Asegurado/Perjudicado/Reparador (sesión 17).**
- [x] **Auditoría técnica completa (sesión 6):** revisión de seguridad (Supabase RLS verificado activo, anon key pública por diseño), rendimiento y mantenibilidad. Aplicados 3 endurecimientos prioritarios:
  - **Auth segura:** `sbDb` ya no cae al anon key si falta el token de sesión; rechaza la operación (evita identidad anónima sin user_id).
  - **Guardado verificado:** `saveToSb` ahora confirma el resultado del PATCH y reintenta una vez ante fallo transitorio; nuevo estado `saveState` (idle/saving/saved/error) con indicador visible en la barra del editor. El botón "Guardar cambios" hace `flushSave` (guardado inmediato real) en vez de un spinner falso de 1,2 s.
  - **Avisos de IA:** `parseJSON` marca respuestas no interpretables con `_parseError` (en vez de `{}` silencioso); nuevo helper `iaError(parsed)`. Sec3 (generar partidas / extraer facturas) y Sec1 (texto descriptivo) avisan al usuario cuando la IA no devuelve datos válidos.
- [x] **Sección 2 — Verificación meteorológica automática (XEMA / Meteocat):** en siniestros atmosféricos, botón que localiza la estación XEMA más cercana al lugar del siniestro, consulta viento y lluvia del día del siniestro y los compara con los umbrales de la póliza. Genera tabla de datos + párrafo pericial redactado por IA. Tabla y texto se incrustan en el informe (preview, Word y PDF) y en el índice de anexos. Fuente: datos abiertos de la Generalitat (Socrata), gratis y sin clave de pago.
- [x] **Sección 3 — Valoración renovada (sesión 5):**
  - Parámetros de garantía en **dos bloques (Continente / Contenido)**, cada uno con capital asegurado, valor preexistente, infraseguro y toggle de regla proporcional.
  - **Regla proporcional por bloque** y por fila: `indemnización = valor del daño × (capital asegurado / valor preexistente)`. Cada partida se asigna a Continente o Contenido y aplica la regla de su bloque. Se auto-activa al detectar infraseguro (editable).
  - **Tres modos de valoración** (orden): Por Baremo compañía · Por Presupuesto · Por Factura.
  - **Frase de indemnización automática** según modo y perceptor (Particular/Reparador): presupuesto → "a la espera de aportación de la factura… Asegurado: €"; factura particular → "… Asegurado: € (IVA incl.)"; reparador → "… Reparador: €"; baremo → sin frase. Se incrusta en preview, Word y PDF.
  - **Checkbox exclusivo Particular / Reparador** (solo presupuesto/factura). Con Reparador no hay depreciación → columnas Depr ocultas.
  - **Columna IVA oculta** en modo Presupuesto.
  - **Columna Cobertura** muestra "Sí"/"No" (clic para alternar) en verde/rojo.
  - **Reordenar filas con drag & drop** (tirador ⠿ por fila).
  - **Subtotal corregido** (bug: en modo factura leía `pLibres` vacío; ahora `getPartidas` lee siempre `s3.partidas`).
  - **Auto-relleno de Concepto de garantía y Franquicia:** al abrir Sec3 se rellenan automáticamente desde el encargo (`enc.garantia`/`enc.causa`) y la póliza (`enc.franquicia`). Ambos campos siguen siendo editables.

### Fórmulas verificadas contra casos reales
- Case 1 (Empresa, obras reforma): 463,59 € ✅
- Case 2 (Hogar, primer riesgo, IVA mixto): 1.291,47 € ✅

### Lógica de IVA confirmada
- Modo baremo → IVA = 0% (los baremos GVP no llevan IVA)
- Modo factura → IVA del documento por partida

---

## Problemas resueltos en las últimas sesiones

| Problema | Causa | Solución |
|---|---|---|
| Con póliza, el inmueble y los capitales quedaban vacíos y sin aviso (sesión 45) | La lectura pasaba de los 60 s del servidor; el corte no llegaba en JSON y se tomaba por una póliza sin datos | Dos peticiones más cortas, 120 s de margen y aviso claro de los cortes 413 y 504 |
| Un PDF de más de unos 3 MB no llega a la IA (sesión 45) | Vercel rechaza peticiones de más de 4,5 MB, aunque la app admite 14 MB | La app lo dice. Leer PDF mayores exige pasar por el almacenamiento: pendiente de permiso |
| Al pegar de un PDF, las frases salían cortadas (sesión 45) | El PDF copia cada renglón como una línea | `unirLineas` al pegar |
| Los presupuestos de Anexos no salían en la vista previa, aunque sí en Word y PDF (sesión 42) | La vista previa solo miraba las facturas | Se listan también presupuestos y otros documentos |
| Un trozo de clave de Anthropic estaba escrito en `RESUMEN_PERITIA.md` | Se copió la clave al documentar la infraestructura | Sustituido por el nombre de la variable `ANTHROPIC_API_KEY`. El texto sigue en el historial de git; la rotación de la clave la decide Pol |
| Una estación sin medidor de viento daba «0 km/h» y «No supera umbral» (sesión 40) | La falta de dato se convertía en 0 | Sin dato es «Sin datos»; se busca otra estación que lo mida |
| Rachas del principio o el final del día fuera de la consulta, y hora de la racha con 1 o 2 h menos (sesión 40) | Se usaba la hora universal como si fuera la española | Se convierte a hora española |
| «Consultar Catastro» podía traer datos de otra finca: «CL ALCALA 48» de Madrid iba a Benidorm (sesión 39) | Se aceptaba el primer resultado del mapa con número, sin mirar calle ni municipio | Se comprueban calle, número y municipio |
| «Atrás» sacaba de la app y recargar volvía a Inicio (sesión 38) | Las pantallas no tenían dirección propia | Dirección por pantalla y paso |
| Lo escrito mientras la IA respondía se borraba, o se abría otra vez el expediente anterior (sesión 36) | El contador de tokens guardaba una copia antigua del expediente | Todo parte de la versión más reciente y, si se ha cambiado de expediente, se descarta |
| Se perdían los cambios de los últimos 5 segundos al editar otro expediente o salir (sesión 36) | Un solo temporizador para toda la app | Una espera por expediente y guardado inmediato al volver a Inicio o salir |
| Al llegar el mapa del Catastro o del tiempo se borraban los datos recién rellenados (sesión 36) | La captura se añadía sobre una copia antigua | Se añade sobre la versión más reciente |
| Un encargo que no se podía eliminar desaparecía y volvía al recargar (sesión 36) | No se miraba la respuesta del borrado | Sigue en la lista y sale un aviso |
| «Consultar Catastro» no traía nada en la versión publicada (sesión 36) | El Catastro rechaza a nuestro servidor | La consulta sale del navegador del perito |
| Con el Catastro caído, la app decía «datos añadidos» (sesión 36) | El proxy devolvía éxito sin datos | Devuelve error y remite a la consulta manual |
| Al pulsar PDF, el botón decía «Abierto en nueva pestaña» y el error pedía activar ventanas emergentes (sesión 35) | Texto antiguo: el PDF sale por la ventana de imprimir | El botón explica «elige Guardar como PDF» |
| Un capital o una franquicia escritos «25.000» se leían como 25 € y salía un infraseguro falso (sesión 34) | `parseCap` tomaba el punto como decimal si no había coma | Los grupos de tres cifras tras punto son miles; los campos de importe enseñan lo mismo que usa el cálculo |
| Dos subidas de anexos a la vez, o salir durante una, podían perder archivos o pisar otros cambios (sesión 33) | Al terminar, `addFiles` escribía sobre los anexos de cuando empezó | Escribe sobre los más recientes (`updLatest`); si el expediente está cerrado, entran al volver |
| En el móvil no se veían «Pendientes» ni «Exportar» en el editor (sesión 32) | La altura fija de 50 px de la barra superior, escrita en el propio elemento, anulaba la regla de móvil | La regla de móvil usa `!important`; el consumo de API se oculta en móvil |
| En el móvil, «Siguiente» quedaba cortado en las Secciones 2, 3, 4 y Anexos (sesión 32) | Tres botones en una sola fila | En móvil se apilan a todo el ancho |
| Recargar la página cerraba la sesión (DT-03, sesión 31) | La sesión solo vivía en memoria | Se guarda en `localStorage` solo la llave de renovación (nunca contraseña ni token de acceso), separada por base de datos. Al abrir se canjea por una sesión nueva (`lib/dominio/sesionGuardada.js`); Supabase la rota en cada canje, así que `applySession` guarda la última. Cerrar sesión la borra; si la llave caduca o la cuenta está bloqueada se borra; sin red se conserva |
| La revisión daba error de modalidad con negaciones («No se realizó inspección ocular») y con actuaciones de terceros («el fontanero acudió al domicilio») (sesión 30) | Se buscaban palabras sueltas en todo el texto | Análisis por frase: negación, quién actúa y en qué texto (`lib/dominio/revisionInforme.js`) |
| La revisión daba error de indemnización con franquicias o IVA citados, decimales con punto, negaciones parciales y medios céntimos (sesión 30) | Se sumaban todos los importes del texto y se redondeaba distinto que la tabla | Solo el primer importe de cada perceptor, en céntimos impresos; lo dudoso es aviso |
| La exportación quitaba asteriscos y guiones bajos del texto literal de la póliza (sesión 30) | Se aplicaba la limpieza de Markdown a la cobertura | La cobertura solo se escapa (`textoLiteralParaInforme`) |
| Un «<» o «&» en el asegurado, la dirección o una partida rompía el HTML del informe (anterior) | Los datos se insertaban sin escapar | Se escapan en Word y PDF |
| El informe de prueba imprimió el JSON de un error de la API de IA en 2.1 (sesión 30, E1) | `callClaude` devuelve el error como texto y «Mejorar» lo guardaba como redacción | Un error no sustituye al texto, se avisa en pantalla y nunca se exporta (`lib/dominio/textosInforme.js`) |
| Propuesta «Asegurado: 0,00 €» con una tabla de garantías de 2.470,00 € (sesión 30, E2) | El texto automático de la Sección 4 solo se recalcula con la pantalla abierta; se guardó con la tabla vacía | Al exportar se recalcula si es automático; si se editó y no cuadra, error en la revisión |
| «Inspección ocular directa» en un expediente documental (sesión 30, E3) | La petición a la IA no decía la modalidad | La petición lleva la modalidad y prohíbe inventar; la revisión detecta la contradicción (`lib/dominio/revisionInforme.js`) |
| «A la espera de presupuestos» con dos presupuestos adjuntos (sesión 30, E4) | Texto guardado en modo baremo, antes de pasar a presupuesto | Texto según modo y documentos que constan; recalculado al exportar |
| Presupuestos PDF como páginas en blanco en el PDF (sesión 30, E7) | Se metían en un `<iframe>`, que la impresión no pinta | Se citan en una lista con su estado (`lib/dominio/anexosInforme.js`) |
| El título «4. ESTUDIO DE COBERTURA» y «Presupuesto 2» tapados en el PDF (sesión 30, E8) | Cabecera `position:fixed` encima del primer renglón de cada página | Cabecera en el margen de la página (`@page @top-left/@top-right`) |
| El DNI del perito salía en el PDF y no en el Word (sesión 30, E9) | Cada plantilla sacaba los datos por su cuenta | Las dos usan `datosInforme` |
| La revisión antes de exportar marcaba "Datos del Riesgo Asegurado" y "Superficie y Arquitectura" como pendientes en un Instant Payment terminado (sesión 30) | La comprobación de la Sección 1 era la de peritación para todos los encargos; la pantalla de Instant solo tiene el texto, así que no había dónde rellenarlos | En Instant la Sección 1 solo exige su texto (`lib/dominio/bloquesSeccion1.js`); peritación igual que antes |
| El informe afirmaba siempre que el perito compareció en el riesgo (sesión 30, C-1) | Frase fija en Word y PDF; la extracción ponía PRESENCIAL por defecto | La frase sale de la modalidad (presencial, vídeo, documental o neutra); la IA ya no adivina la modalidad |
| Un expediente cuya primera creación fallaba no se guardaba nunca y sin aviso; si salía bien, se perdía lo hecho mientras tanto (sesión 30, C-3) | Autoguardado solo con `_sbId`; `handleDone` sustituía el expediente por la copia inicial y le cambiaba el id | `crearGuardador` reintenta la creación sin duplicados; id local estable y `_sbId` sobre el estado más reciente; aviso y "Reintentar guardado" |
| El informe Instant imprimía capitales con preexistencia e infraseguro a cero (sesión 30, I-1) | Bloque de capitales sin condición en Word y PDF | Se omite en Instant Payment |
| El perito del informe salía del encargo ("GABINETE DE VALORACIONES…") (sesión 30, I-2) | La extracción del encargo pedía el perito | Datos desde `perfiles`; confirmados y guardados al exportar (también en Word) |
| Exportar a PDF devolvía el expediente a "borrador" (sesión 30) | El guardado de los datos del perito terminaba después de marcar "exportado" y lo pisaba con la copia vieja | Datos del perito y estado en una sola actualización |
| Login congelado | Sin try/catch + email confirmation activa | try/catch + desactivar email confirmation en Supabase |
| CSP bloquea fetch a Supabase | Claude.ai artifact sandbox | Migrar a Vercel (fetch desde browser, sin restricciones) |
| PDF export bloqueado | document.write bloqueado por CSP | Reemplazar con Blob URL + window.open |
| Extracción falla (400) | Modelo `claude-sonnet-4-20250514` deprecado | Actualizar a `claude-sonnet-4-6` |
| Extracción falla (max_tokens) | proxy no garantizaba max_tokens | Añadir `if(!body.max_tokens) body.max_tokens=1500` |
| Extracción falla (créditos) | Cuenta Anthropic sin saldo | Usuario añadió $5 en créditos |
| Trash2 not defined | Icono usado pero no importado | Añadir Trash2 a imports lucide-react |
| Dashboard sin toggle sidebar | Componente antiguo sin props sidebarOpen | Reconstruir Dashboard completo |
| Cualquiera podía usar la IA a costa de los créditos de Anthropic | `/api/claude` no comprobaba quién llamaba | El proxy exige el token de sesión de Supabase y rechaza cuentas bloqueadas (sesión 22) |
| Pasada una hora, los guardados fallaban en silencio | El token de Supabase caduca a los 60 min y la app nunca lo renovaba | Renovación automática con `refresh_token` antes de caducar y al volver a la pestaña (sesión 22) |
| pLibres invisible en Sec4/PDF | getPartidas solo leía `partidas`, no `pLibres` | getPartidas() detecta modo y lee el array correcto |
| IVA 0% → 21% (bug) | p.iva\|\|21 cambiaba 0 a 21 (falsy) | Cambiar a p.iva??21 (nullish coalescing) |
| Toda prueba/preview escribía en la BD real | `SB_URL`/`SB_KEY` escritos a mano en `Peritia.jsx`, sin variable de entorno | Leerlos de `NEXT_PUBLIC_SUPABASE_URL`/`_ANON_KEY` (con fallback a producción); proyecto Supabase de test separado para la rama `test` |
| Regla proporcional incorrecta | Sec4 ignoraba tipoContinente/primerRiesgo | calcRegla() global con lógica correcta |
| Disk IO excesivo (guardado por keystroke) | updateCase hacía PATCH a Supabase en cada cambio de campo | Debounce de 5s con useRef: el PATCH solo se ejecuta 5s después del último cambio |
| Garantía afectada no se cruzaba con póliza | Se usaba solo el campo literal del encargo | Nueva lógica: si hay póliza, cruzar causa contra garantiasActivas de la póliza para seleccionar la cobertura correcta |
| Valor preexistente incompleto | Sólo calculaba módulo × m², sin gastos generales, honorarios ni IVA | Fórmula completa: PEM × factor (1.486 residencial / 1.618 no residencial) según tablas CYPE 2025 |
| Tipos arquitectura insuficientes (solo hotel/local) | MOD_ARQ tenía 2 tipos × 7 provincias | TABLAS_ARQ con 63 tipos × 6 provincias extraídos del Excel tablas_calculo_2025 |
| Subtotal de la tabla de valoración no sumaba (modo factura) | `getPartidas` leía `s3.pLibres` (vacío) cuando el modo era factura, pero las partidas se guardaban en `s3.partidas` | `getPartidas` lee siempre `s3.partidas` (fuente única) |
| Regla proporcional no distinguía continente de contenido | `calcRegla` devolvía un único coeficiente del continente | Nuevo `calcReglas` devuelve regla por bloque; cada partida lleva su `garantia` y aplica la regla correspondiente |
| `sbDb` caía al anon key sin sesión válida (`token\|\|SB_KEY`) | Fallback inseguro: operaba como anónimo sin user_id | `sbDb` rechaza la operación si falta token |
| Guardado "optimista" que podía mentir | `saveToSb` no comprobaba el resultado; la UI mostraba "guardado" tras 1,2 s fijos | `saveToSb` confirma el PATCH, reintenta una vez y expone `saveState`; indicador real en la barra del editor |
| La IA fallaba en silencio (campo vacío sin explicación) | `parseJSON` devolvía `{}` al no poder interpretar la respuesta | `parseJSON` marca `_parseError`; helper `iaError` + alerts en Sec1/Sec3 |
| Auto-relleno de Sec1 no se aplicaba si la póliza llegaba tras el render | `useEffect` con deps `[]`/`[esInstant]` solo corría al montar | Deps basadas en los campos de origen `enc.*`; guardas `!data.X` evitan sobrescribir |
| `key={i}` en tabla de vista previa de partidas | Índice como key podía causar bugs al reordenar/borrar | `key={p.id||i}` |
| Propuesta de indemnización no se generaba automáticamente | El `useEffect` de Sec4 tenía deps `[]` (solo al montar) y en baremo devolvía `""` | Regenera con deps `[modoVal,indemn,perceptorTipo,partidas]` mientras no se edite a mano (`textoIndemnEdited`); el modo informativo también eleva propuesta |
| Descripción de cobertura no encontraba Riesgos Extensivos | Se buscaba `enc.descripciones[nombreComercial]` pero las claves son códigos (RGEXT, DAGUA…) | Mapeo nombre→código en Sec4 (Riesgos Extensivos → RGEXT) antes de copiar el texto exacto |
| Verificación meteo aparecía en siniestros no atmosféricos | `esSiniestroAtmosferico` miraba causa/descripción además de la garantía | Ahora se limita a la GARANTÍA afectada (Atmosféricos o Riesgos Extensivos); el umbral se evalúa según la causa |
| Informes con fotos ocupaban 27 MB en BD; outage por bloat de PostgreSQL | `SecAnexos` guardaba cada archivo como data URI base64 en el JSONB `anexos`, y `saveToSb` reescribía ese JSONB completo en cada guardado (~3 GB de IO por sesión larga) | Los archivos se suben a Supabase Storage (bucket `anexos`); el JSONB solo guarda la URL pública |
| PDF con huecos si las fotos son URLs remotas | `window.print()` podía dispararse antes de que las imágenes remotas terminaran de cargar | El script de impresión espera `Promise.all` sobre `img.decode()`/`load` de todas las imágenes (timeout 10 s) antes de imprimir |
| Export Word sin fotos | `buildWordHTML` nunca tenía sección de "Reportaje fotográfico" (solo catastro), y Word no siempre descarga imágenes enlazadas por URL remota | Añadida la galería de fotos a `buildWordHTML`; `exportWord` ahora descarga cada imagen remota y la incrusta como base64 solo en el documento exportado (no se guarda en BD) |
| Los filtros del Dashboard no afectaban a la vista de tarjetas | La vista de tarjetas iteraba sobre `cases` (array completo) en vez de `sorted` (la lista ya filtrada/ordenada que usa la tabla) | La vista de tarjetas ahora itera `sorted` — mismo resultado que la tabla, en desktop y en móvil |
| PR #11 (rediseño visual) no se podía fusionar (`mergeable_state:"dirty"`) | Se desarrolló sobre una `staging` desactualizada, en paralelo a las sesiones 9-11 que resolvían el mismo problema de responsive directamente sobre `main`, sin visibilidad entre sesiones | Reconstruido sobre `main` actual en una rama nueva (`claude/peritia-frontend-redesign-v2`) vía `cherry-pick` + resolución manual de conflictos, descartando el trabajo duplicado (sidebar/topbar ya resueltos por la sesión 9) |
| Campos numéricos de la tabla de Sec3 (Uds/V.Unit/%IVA/%Depr) perdían el foco al escribir el segundo dígito | `InpCell` estaba definido dentro de `Sec3`: React lo trataba como un tipo de componente nuevo en cada render y desmontaba/remontaba el `<input>` en cada tecla | `InpCell` movido a nivel de módulo (fuera de `Sec3`), identidad estable entre renders |
| `primerRiesgo` se forzaba a `true` en todos los siniestros de Hogar aunque la póliza no lo dijera | `primerRiesgo: pol.primerRiesgo\|\|esHogarEnc\|\|false` — el `esHogarEnc` anulaba la detección real de la póliza | `primerRiesgo: !!pol.primerRiesgo` — solo `true` si la IA lo detectó explícitamente en la póliza (afecta a `calcReglas`, extracción y Sec1; oráculo re-verificado por Pol, correcto) |
| Descripción de cobertura (Sec4) no se autorrellenaba para Robo, Daños eléctricos ni RC Locatario | La extracción de póliza solo pedía el texto de 4 coberturas (INCEN/DAGUA/RCEXP/RGEXT) | Ampliada a las 7 garantías que soporta la app (+ROBO/DELEC/RCLOC) |
| "Descripción de la Cobertura" (Sec4) seguía sin autorrellenarse, y a veces faltaban también capitales y franquicias | La lectura de la póliza corría con `max_tokens:3000`, insuficiente para un JSON que incluye el texto literal de las 7 coberturas: la respuesta se cortaba, `parseJSON` fallaba y se descartaban **todos** los datos de la póliza sin avisar | `max_tokens` a 8000 en esa llamada; si aun así falla, se avisa al perito (antes fallaba en silencio) en vez de dejar los campos vacíos sin explicación |
| La extracción del encargo corría con el mínimo de tokens por defecto | Llamada a `callClaude` con **5 argumentos** (`onTokens` duplicado) sobre una firma de 4: `max_tokens` recibía una función, `JSON.stringify` la descartaba y el proxy caía a su default de 1500 | Llamada corregida a 4 argumentos con `max_tokens:4000` |
| Botón "Generar tabla" (Sec3, modo informativo) parecía no hacer nada | Dos causas: el emparejamiento con el BAREMO exigía coincidencia casi literal (una tilde o una palabra de más dejaban la partida sin precio, a 0 €), y los fallos se comunicaban con un `alert()` del navegador, fácil de pasar por alto o de bloquear | Nuevo `matchBaremo`: compara sin tildes ni mayúsculas, admite que una cadena contenga a la otra y, si no, puntúa por palabras compartidas (mínimo la mitad, para no inventar coincidencias). Los avisos se muestran en un bloque dentro de la propia sección, indicando cuántas partidas quedaron sin precio. `max_tokens` de 2000 a 4000 para que una tabla larga no se corte |
| Las cajas de texto obligaban a hacer scroll dentro de la propia caja | Todos los `<textarea>` tenían un número de filas fijo | Nuevo `AutoTextarea` (+ hook `useAutoGrow`): la caja se ajusta al contenido al escribir, al rellenarla la IA y al cambiar el ancho de la ventana. Aplicado a las 6 cajas de la app |
| Al cambiar de sección la nueva se abría a media altura | No había ningún reposicionamiento del scroll al cambiar de sección | `useEffect` sobre `sec` que devuelve el panel de contenido al principio |
| La barra lateral y la cabecera se iban hacia arriba al hacer scroll | El contenedor del editor usaba `minHeight:"100vh"`: con contenido largo crecía por encima de la pantalla y era la ventana la que hacía scroll, arrastrando barra lateral y cabecera | Clase `.editor-shell` con `height:100vh/100dvh` + `overflow:hidden`: el único elemento con scroll pasa a ser el panel de contenido, que ya lo tenía preparado |
| "Descripción de la Cobertura" (Sec4) seguía sin autorrellenarse aunque el límite de tokens ya se había subido en la sesión 14 | Los 3 auto-rellenos de Sec4 vivían en 3 `useEffect` separados; al montar, los tres disparaban en la misma pasada usando el mismo `data` (vacío) como base, y cada `onChange({...data,X})` pisaba por completo el resultado del anterior — solo sobrevivía el último | Los 3 `useEffect` se fusionan en uno solo que junta todo en un único `patch` antes de llamar a `onChange` una vez |
| Sin margen visible bajo los botones "Guardar cambios"/"Siguiente" al final de cualquier sección, incluso tras añadir `marginBottom` a `NavBottom` (sesión 16) | El panel de contenido (`contentRef`) es un `flex` sin `alignItems`: por defecto ("stretch") forzaba a su único hijo a la altura del viewport en vez de a su contenido real; en secciones más largas que la pantalla, el padding-bottom y cualquier margen final quedaban fuera del `scrollHeight` — nunca alcanzables con scroll, en las 6 secciones, desde antes de esta rama | `alignItems:"flex-start"` en `contentRef`: el panel vuelve a medirse por su contenido real (verificado midiendo el DOM: 0px de hueco antes del fix, 72px después) |
| Círculo de "Extrayendo datos…" parecía congelado (sesión 17) | `App` devolvía las pantallas de Login y `UploadEncargo` en una rama que no llegaba al `<style>{css}</style>` con `@keyframes spin`; sin esas keyframes cargadas, la animación inline del icono no tenía efecto ninguno | Las 4 ramas del `return` de `App` (Login, Upload, Editor, Dashboard) incluyen ahora `<link>`/`<style>{css}</style>` |
| Exportar PDF abría una pestaña de navegador con una URL `blob:` (sesión 17) | `exportPDF` usaba `window.open(url,'_blank')` sobre un Blob HTML, con un fallback de descarga si el navegador bloqueaba el popup | Se sustituye por un `<iframe>` oculto en la propia página: se escribe el HTML dentro con `document.write`, se espera a que carguen las imágenes y se llama a `print()` desde el iframe — no se abre ninguna pestaña ni ventana nueva |
| Sec4 tenía dos frases de indemnización casi duplicadas ("Se propone indemnización…" en Sección 3 y en Sección 4) (sesión 17) | `fraseIndemn` (fija, no editable) se mostraba al final de la tabla de Sección 3, y por separado `sec4IndemnAuto`/`s4.textoIndemn` (editable por el perito) se mostraba en Sección 4 | Se retira `fraseIndemn` de la Sección 3 del preview/Word/PDF; el bloque editable de Sección 4 (4.2) queda como única fuente de esa frase |

---

## Arquitectura del componente Peritia.jsx

```
Líneas: ~4.230 · Balance llaves: 0
Modelo IA: claude-sonnet-4-6
Proxy: /api/claude (Vercel serverless)
Proxy meteo: /api/meteocat (XEMA + captura de mapa)
Proxy catastro: /api/catastro (Consulta_RCCOOR/DNPRC + captura WMS)

Funciones globales clave:
  callClaude(system, content, onTokens, maxTok=1500)
  calcPartida(p) → {vRepos, ivaAmt, vReal}
  getPartidas(s3) → s3.partidas con cobertura (fuente única)
  calcReglas(enc, s1) → {continente, contenido, capCont, vPreexCont, capCont2, vPreexContenido, infraCont, infraContenido}
  calcRegla(enc, s1) → regla continente (compat)
  reglaPartida(p, reglas, s3) → regla efectiva de la partida según garantía y toggle
  sumAjustado(enc, s1, s3) → Σ V.Real × regla por partida
  calcIndemnizacion(enc, s1, s3) → max(0, ajustado − franquicia)
  fraseIndemn(s3, indemn) → frase de propuesta según modo y perceptor
  sumReal/sumRepos/sumIVA(rows)
  uploadAutoAnexo(dataUrl, {name,tab,cat,token,userId,informeId}) → sube una captura automática (Catastro/XEMA) al bucket `anexos`
  sbAuth(path, body) → Supabase Auth REST
  sbDb(path, method, body, token) → Supabase DB REST

Constantes:
  SB_URL/SB_KEY = process.env.NEXT_PUBLIC_SUPABASE_URL/_ANON_KEY, con
  SB_URL_PROD/SB_KEY_PROD (valores de producción, escritos en el código)
  como respaldo silencioso si esas variables no están definidas (desde la
  sesión 22 — ver DT-02, sigue sin retirarse: bloqueado por el gate G-2)

Datos hardcodeados:
  BAREMO[] — 47 partidas por oficio (IVA=0%); campos oficio/desc/u/p/rend/dano/cond; "Costos indirectos" = 8% del total (indirecto:true)
  MOD_ARQ{} — módulos arquitectura por provincia y calidad
  PROVINCIAS[] — lista provincias con código
  COMPANIAS[] — 14 aseguradoras compatibles
```

---

## Próximos pasos pendientes (roadmap)

- [ ] Probar el panel de documentos con la IA real y con un móvil real (fotos de la galería, mala cobertura).
- [ ] Probar «Generar informe» con la IA real: calidad de los textos de causas y daños y tiempo total.
- [ ] Decidir si en valoración por presupuesto se debe sumar el IVA (hoy se suma).
- [ ] Cuando Pol valide el informe editable, retirar la pantalla anterior de subir el encargo.
- [ ] Ejecutar `20261222150000_parte_perito.sql` en el Supabase de test (lo hace Pol; se puede repetir). En producción hace falta otro permiso, antes de llevar esta versión a `main`.

### Corto plazo (próxima sesión)
- Probar la lectura de pólizas con la IA real y pólizas anonimizadas (hogar, comunidad, empresa).
- Permiso de Pol para leer PDF de más de 3 MB a través del almacenamiento.
- [ ] **Prueba manual de Inicio en un móvil real** (sesión 32), y exportar un informe desde él.
- [ ] **Catastro:** datos y mapa comprobados por Pol con el servicio real desde una página de prueba; falta probar el botón de la app con una dirección pública, con y sin referencia.
- [ ] **AEMET:** Pol pide la clave gratuita en opendata.aemet.es y la pone en Vercel como `AEMET_API_KEY` (*Preview*); después, probar con datos reales.
- [ ] **Mapa de la estación:** `staticmap.openstreetmap.de` no responde; la consulta sigue sin él.
- [ ] **Lluvia por hora de la XEMA:** se suma por hora de reloj. Un chubasco entre dos horas puede quedar repartido; Pol decide si se usa la hora móvil.
- [ ] **Prueba manual de la navegación** en un móvil real: gesto de atrás y menú de abajo.
- [ ] **Prueba manual de la sesión 35** en la versión de pruebas: recorrido completo con un encargo ficticio e IA real, los tres tamaños de letra, y descargar PDF y Word desde un teléfono.
- [ ] **Prueba manual de la sesión 33** con un encargo ficticio: hacer fotos con un teléfono real (también sin cobertura) y comprobar páginas y frases contra el PDF.
- [ ] **Revisar expedientes de prueba creados antes de la sesión 34:** si un capital se guardó ya como 25 en vez de 25.000, no se corrige solo; hay que reescribirlo en Datos del Encargo.
- [ ] **Prueba manual del informe 27603166 en la app de test** (sesión 30): el panel de revisión debe marcar el texto de 1.1 («inspección ocular» en documental) y el aviso de los dos presupuestos con el mismo nombre; el informe ya no debe llevar el error de la API, ni «0,00 €», ni asteriscos.
- [ ] **Prueba manual de la revisión corregida** (sesión 30): expediente documental con «el fontanero acudió al domicilio» en 2.1 (sin incidencia); propuesta editada con la franquicia entre paréntesis (sin incidencia); abrir la Sección 4 de un expediente antiguo sin tocar nada (no debe marcarse como modificado).
- [ ] **Prueba manual de P-29/P-30/P-31 en la app de test** (sesión 31): editar la propuesta de indemnización para que no cuadre y comprobar que no sale «Exportar igualmente»; con un presupuesto en PDF, comprobar que la ventana de exportación lo ofrece para descargar; comprobar la portada con una franquicia (dos cifras distintas).
- [ ] **P-30 opción A (más adelante):** incrustar los PDF como imágenes (exige aprobar pdf.js, regla 4).
- [ ] **DT-31:** comprobar en Microsoft Word real la cabecera duplicada del Word.
- [x] Auto-relleno de concepto de garantía y franquicia en Sec3 desde encargo/póliza
- [x] **Sección 4 renovada (sesión 5):**
  - Texto de valoración fijo según modo (baremo/presupuesto/factura), editable con botón Restaurar.
  - Descripción de cobertura extraída automáticamente de la póliza (garantías contratadas según causa/cobertura afectada). Editable.
  - Eliminado bloque "Redacción IA — Sección 4".
  - Propuesta de indemnización estructurada y automática: presupuesto → "A la espera de factura… Asegurado: €"; factura+particular → "Asegurado: € (IVA incl.)"; reparador → "Reparador: €"; sin cobertura → "NO se propone indemnización". Editable con botón Restaurar.
- [x] **Anexos renovados (sesión 5):** drag & drop real en la zona de carga (feedback visual al arrastrar); PDFs se cargan y muestran correctamente con iframe; imágenes muestran tamaño completo sin recorte (objectFit contain). Actualizado en editor, preview, exportación PDF y Word.
- [x] Probar en producción la Sec3 y Sec4 renovadas con un caso real — validado por Pol (sesión 21)
- [x] **Auditoría sesión 6 — punto 1:** "Leaked Password Protection" activado en Supabase (Attack Protection)
- [x] **Auditoría sesión 6 — punto 6:** `key={p.id||i}` en la tabla de vista previa de Sec3 (la editable ya lo tenía); dependencias de los `useEffect` de auto-relleno de Sec1 ahora basadas en los campos de origen (`enc.*`) para reaccionar a la extracción asíncrona de la póliza sin bucles
- [ ] **Pendiente de la auditoría — opcional (sesión dedicada):** dividir `Peritia.jsx` (4.225 líneas a fecha de la Fase 0 del Sprint 4 — recuento de "3.107 líneas" de esta entrada, obsoleto) en módulos por sección; validar respuestas de IA con esquema (zod) en más puntos. **Diferido explícitamente por Pol (sesión 21)** — "lo dejamos para más adelante", no abordar sin que lo pida. Formalizado como Fase 5 (R-15) y R-09 en `docs/migration/MIGRATION_MASTER_PLAN.md`, ambos con gate de gobernanza propio (G-5) que exige confirmación específica antes de activarse.
- [x] Validar la frase de indemnización en los tres modos y con perceptor Particular/Reparador — validado por Pol (sesión 21)
- [ ] (Opcional) Ámbito fuera de Catalunya: integrar AEMET para el resto de España
- [ ] (Opcional) Sacar app token gratuito de Socrata si se llega a límites de peticiones
- [x] **Sesión 8 (`staging`) — validación de inputs (PR1):** uds/precio/IVA/%depreciación acotados en Sec3, tanto en edición manual como en partidas generadas por IA
- [x] **Sesión 8 (`staging`) — accesibilidad y responsive básico (PR2):** foco visible, sin zoom automático de iOS en inputs móviles, scroll horizontal en tablas de preview, sidebar cerrado por defecto en móvil/tablet, `aria-label` en botones de icono
- [x] **Sesión 8 — `<meta name="viewport">`** ya resuelto vía `pages/_app.js` (no hizo falta `pages/_document.js`)
- [x] Fusionar `staging` a `main` (sesión 9, merge normal sin squash, commit `903cf0f`)
- [x] **Sesión 9 — UX/UI Fase 2:** sidebar como drawer/overlay en móvil (backdrop + `position:fixed`) en vez de panel fijo que empuja el contenido; topbar del editor con `flex-wrap` para no desbordar en pantallas estrechas
- [x] **Sesión 9 — UX/UI Fase 3:** `LoginScreen` unificado con la paleta `C` y los helpers compartidos (`inpStyle`, `Btn`); radios de borde consistentes con el resto de la app
- [x] **Sesión 10 — formularios apilados en móvil:** los 26 grids de 2–3 columnas se apilan en una columna por debajo de 767px (clases `grid2`/`grid3`)
- [x] **Sesión 10 — modales sin desbordar en móvil:** Login, Nuevo Encargo y Exportar limitan su ancho a `calc(100vw - 32px)`
- [x] Probar en dispositivo real (móvil/tablet) todo el roadmap de responsive (drawer del sidebar, topbar, formularios apilados, modales) — validado por Pol (sesión 21), roadmap de responsive básico cerrado
- [x] **Sesión 11 — migración `supabase/migrations/20260719120000_anexos_storage_bucket.sql`** aplicada en Supabase por Pol (bucket `anexos` + políticas RLS)
- [x] **Sesión 11 — validado en staging y fusionado a `main`:** subida de fotos (JSONB en KB, no MB), export PDF, export Word (fotos en 2 columnas), borrado (verificado también en el bucket de Storage)
- [x] **Sesión 11 — casos oráculo de cálculo (463,59 € y 1.291,47 €)** confirmados correctos por Pol en la sesión 13
- [x] **Sesión 12 — rediseño visual del frontend:** paleta/tipografía (`Source Serif 4` + `IBM Plex Mono`), Dashboard con vista de tabla (filtros + orden), ledger de Sección 3, rail de folios en el editor, drawer de filtros en tarjetas móvil, expediente marcado como "exportado". Reconciliado con `main` (rama `claude/peritia-frontend-redesign-v2`), sin duplicar el trabajo ya hecho en las sesiones 9-11.
- [x] **Sesión 12 — casos oráculo (463,59 € / 1.291,47 €)** confirmados correctos por Pol en la sesión 13.
- [x] **Sesión 12 — PR #11 original** (`claude/peritia-frontend-redesign-cd1eod` → `staging`), superado por la rama reconciliada `claude/peritia-frontend-redesign-v2` → `main`: verificado en GitHub (sesión 21), ya está cerrado sin fusionar — no requiere ninguna acción.
- [ ] **`staging` sigue por detrás de `main`** (le faltan las sesiones 9, 10 y ahora 12) — no se ha tocado en esta sesión; conviene decidir si se sigue usando `staging` como paso intermedio o se trabaja directo contra `main` como han hecho ya varias sesiones recientes, para evitar que la divergencia se repita.
- [x] **Sesión 13 — ronda de optimizaciones, ya en `main`/producción:** cabecera con Nº de Referencia, consulta Catastral y captura XEMA automáticas, tabla de valoración de Sec3 en tres bloques (Continente/Contenido/Resumen de Daños), depreciación 100% manual, checkbox de IVA, fix de foco en inputs numéricos, fix de `primerRiesgo` forzado en Hogar, Sec4 ampliada a 7 garantías, frases "IA" retiradas de la interfaz.
- [x] **Sesión 13 — validado por Pol en producción:** consulta Catastro (`pages/api/catastro.js`) y captura del mapa XEMA probadas con una dirección real — funcionan correctamente.
- [x] **Sesión 13 — validado por Pol:** los casos oráculo de cálculo (463,59 € / 1.291,47 €) siguen correctos tras el fix de `primerRiesgo` (única función de cálculo, `calcReglas`, modificada esta sesión).
- [x] **Sesión 14 — usabilidad del editor:** scroll al principio al cambiar de sección, barra lateral y cabecera fijas (`.editor-shell`), cajas de texto que crecen con el contenido (`AutoTextarea`), botón "Generar tabla" de Sec3 arreglado (`matchBaremo` + avisos en pantalla), auto-relleno de "Descripción de la Cobertura" de Sec4 arreglado (límite de tokens de la póliza), emojis sustituidos por iconos de `lucide-react`.
- [x] **Sesión 15 — punto 5 aplicado:** reorganización de las 6 secciones del editor bajo el sistema de 3 zonas (Contexto · Tu trabajo · Resultado). Ver detalle en el párrafo de la sesión 15 más arriba.
- [x] **Sesión 14/15 — validado por Pol en producción (sesión 21):** la póliza rellena la "Descripción de la Cobertura" en Sec4 con un PDF real, y "Generar tabla" produce partidas con precio en un caso real.
- [x] **Sesión 15 — validado por Pol en producción (sesión 21):** la organización visual de las 6 secciones (tira de contexto, "Editar parámetros" en Sec3, tarjeta "Cómo se valora" fusionada, perjudicados plegado).
- [x] **Sesión 16 — Propuesta D aplicada:** editor a 1180px, rail de navegación por bloques (Sec0-4), tabla de valoración de Sec3 de 15 a 11-12 columnas, fórmulas de cálculo visibles con ejemplos numéricos reales (Sec1/Sec3/Sec4), Anexos con Facturas/Presupuestos en pestañas separadas, colores corporativos corregidos. Ver detalle en el párrafo de la sesión 16 más arriba.
- [x] **Sesión 16 — tipografía +2pt:** todos los `fontSize:` del JSX y el `font-size` del CSS global del editor suben +2 (excepto el umbral anti-zoom de iOS a 16px, dejado igual a propósito); no toca las plantillas de exportación PDF/Word ni los tamaños de icono.
- [x] **Sesión 16 — fix de layout preexistente (margen inferior del editor):** `alignItems:"flex-start"` en `contentRef` corrige un bug de antes de esta rama que impedía ver el padding/margen final en las 6 secciones cuando el contenido es más largo que la pantalla. Ver fila en "Problemas resueltos".
- [x] **Sesión 16 — fusionada a `main` y en producción.**
- [x] **Sesión 16 — el rail de navegación se retiró en la sesión 17** (Pol lo encontró confuso); la tabla de Sec3 rediseñada y la tipografía más grande siguen en pie.
- [x] **Sesión 17 — ronda de 16 optimizaciones aplicada:** fix del spinner de extracción, drag&drop de facturas en Sec3, rail de navegación retirado, cobertura textual exacta (continente/contenido + "no cubre"), Anexos renumerados sin desplegable + botón "Generar informe", Informe pasa a última sección, topbar con Nº Referencia, "AXA Seguros" normalizado, texto "Intervención Pericial No Auto" retirado, "XEMA" retirado de lo visible, exportación PDF sin pestaña de navegador, plantillas PDF/Word reescritas (colores grises, Sección 3/4 reestructuradas, formato de números, facturas como hoja adicional, fotos en columna numeradas), perceptor de indemnización con 3 opciones. Ver detalle en el párrafo de la sesión 17 más arriba.
- [x] **Sesión 17 — fusionada a `main` y en producción** (fast-forward, sin conflictos, sin PR, a petición de Pol).
- [x] **Sesión 17 — validado por Pol en producción (sesión 21):** todos los puntos con casos reales, incluida la impresión interactiva del navegador (la que usa el perito de verdad) y los cortes de página de tablas largas de Sec3.
- [x] **Sesión 17 — numeración de páginas del PDF resuelta (rectificación):** el primer análisis decía que no era posible sin una librería nueva; probado con Playwright/Chromium y sí lo soporta vía CSS puro (`@page{@bottom-center{content:counter(page)}}`), sin dependencias. Aplicado en el pie de página del PDF junto con la dirección del despacho.
- [x] **Sesión 18 — nombres de zona unificados:** "Datos del perito" (zona trabajo) y "Resultado" (zona resultado) en las 6 secciones, sustituyendo las 6 variantes de texto distintas que había antes. Aplicado al código real y validado visualmente por Pol (sesión 21).
- [x] **Sesión 20 — las 4 propuestas pendientes de la sesión 18 aplicadas:** acordeón con resumen en los bloques de cada sección (más estrecho al plegarse), navegación rápida con semáforo en la topbar, resumen plegado integrado en la tarjeta, y botón "Pendientes" con panel de revisión antes de exportar. Validado visualmente por Pol y fusionado a `main` (PR #19), en producción.
- [x] **Sesión 21 (revisión de tareas pendientes, sin cambios de código):** confirmado con Pol que todo el trabajo acumulado de las sesiones 14 a 20 está validado en producción con casos reales. Verificado en GitHub que no hay Pull Requests abiertas y que el PR #11 (superado) sigue cerrado. Único punto que queda fuera, a petición explícita de Pol: el refactor grande de `Peritia.jsx` en módulos (punto 10 de la auditoría, ver más arriba), diferido para más adelante.
- [x] **Sesión 22 — entorno de test creado:** rama `test` + proyecto Supabase `PeritIA-test` separado y vacío + `SB_URL`/`SB_KEY` movidos a variables de entorno + aviso visual `ENTORNO DE PRUEBAS`. Ver detalle en el párrafo de la sesión 22 más arriba.
- [ ] **Configurar en Vercel** las variables `NEXT_PUBLIC_SUPABASE_URL`/`NEXT_PUBLIC_SUPABASE_ANON_KEY` del proyecto `PeritIA-test` en el ámbito **Preview** (paso manual de Pol en el dashboard de Vercel — el agente no tiene permiso para tocar variables de entorno sin confirmación explícita). Sin este paso, las preview de la rama `test` seguirán cayendo a producción por el fallback.
- [ ] (Opcional, decisión de Pol) Crear un segundo proyecto Vercel `peritia-test` con URL fija si en algún momento hace falta enseñar la versión de prueba con un enlace estable (Nivel 3 de la propuesta) — no se ha hecho, no se pidió.

- [x] **Sesión 22 — migración `supabase/migrations/20260930120000_admin_fase1.sql` aplicada en Supabase por Pol** (SQL Editor, sin errores; `poool.1717@gmail.com` figura como admin).
- [ ] **Sesión 22 — validar en producción:** entrar al panel, asignar plan y cuota a cada perito real, registrar los cobros ya recibidos, y comprobar que una extracción real aparece en Costes y margen.
- [ ] **Admin Fase 2 (con Stripe):** planes con precios y límites aplicados por la app, cobro con tarjeta, renovaciones y facturas automáticas, avisos de impago.
- [ ] **Admin Fase 3:** Analíticas (prueba→pago, tiempo por sección, informes por garantía/compañía), control del registro (libre / con aprobación / solo invitación), baremos por compañía editables, avisos por correo.
- [ ] Actualizar el skill `peritia-visual-style`: la app ya no usa Source Serif 4 ni IBM Plex Mono, ni DM Sans (ahora Inter y paleta «Blanco y grafito», si Pol aprueba la PR).

- [x] **Sesión 30 — prioridad A de la validación con expedientes reales:** C-1, C-3, I-1, I-2, I-10 en `claude/prioridad-a-validacion` (encima de la PR #23).
- [ ] **Prueba manual de la PR #23 y de la rama de prioridad A** en la app de test (lista en el informe de la sesión 30). Después, fusionar primero la #23 y luego esta rama.
- [ ] Revisar la modalidad de intervención de los expedientes creados antes de la sesión 30 (llevan PRESENCIAL por defecto).
- [x] P-28, protección mínima: si el perito edita la tabla mientras la IA trabaja, la tabla no se sustituye y se avisa (`lib/dominio/tablaIA.js`).
- [ ] P-28, decisión de producto pendiente: mezclar tabla de la IA y del perito, y caso baremo + factura.
- [ ] DT-25: escrituras tardías en Secciones 1–2 y Anexos (pendiente, fuera del alcance de la sesión 30).
- [ ] Primera tanda de validación con expedientes reales: casos simples de Hogar; analizar `encargo.trazaIA` y `s3.trazaIA` con `resumenTrazabilidad`.

### Medio plazo (Fase 2)
- [ ] Multi-compañía: baremos propios por aseguradora (no solo AXA)
- [ ] Refinamiento de prompts de extracción con casos reales
- [x] Panel de administración básico — Fase 1 hecha (sesión 22)
- [ ] Métricas de uso: coste de IA por sección y perito ya registrado (sesión 22); falta tiempo por sección (Analíticas, Fase 3 del admin)

### Largo plazo (Fase 3–4)
- [ ] Sistema de facturación (Stripe) y planes de suscripción
- [ ] Multi-usuario por gabinete pericial
- [ ] Integración con plataformas de encargos (ISS, Seres)
- [ ] API para aseguradoras
- [ ] Módulo IA para valoración automática de fotos

---

## Datos de referencia — Baremo por oficio (sesión 7)

47 partidas con precio base por m²/ml/u. IVA siempre 0% en modo "a modo informativo".
Oficios: Albañilería, Pintura, Lampistería, Electricidad, Carpintería, Cerrajería, Limpieza, Auxiliares.
Cada partida lleva tipo de daño y condición de activación (la IA las usa para auto-seleccionar).
"Costos indirectos" (Auxiliares) = 8% del subtotal de las demás partidas (cálculo automático, `indirecto:true`).

## Datos de referencia — Módulos arquitectura

€/m² por provincia y tipología (Hotel/Local × Básica/Media/Alta).
Provincias: Baleares, Barcelona, Girona, Madrid, Málaga, Asturias, Las Palmas, Tenerife, Sevilla, Tarragona, Valencia, Otras.

---

## Notas importantes para Claude

1. **El usuario no es programador.** Siempre explicar qué hace cada cambio y por qué.
2. **Antes de aplicar cualquier cambio grande**, leer el archivo actual con bash y verificar el estado real del código — no asumir qué hay.
3. **Verificar balance de llaves** después de cada modificación con:
   ```bash
   node -e "const fs=require('fs');const c=fs.readFileSync('/mnt/user-data/outputs/peritia.jsx','utf8');let o=0,b=0;for(const x of c){if(x==='{')o++;if(x==='}')b++;}console.log('diff:',o-b);"
   ```
4. **El flujo de deploy es manual** — el usuario sube archivos a GitHub. Siempre indicar exactamente qué archivo(s) subir.
5. **Los Vercel MCP y Supabase MCP** están conectados y son funcionales para verificar deployments y BD.
6. **La extracción requiere créditos en Anthropic.** El usuario tiene ~$5 añadidos (suficiente para ~10 informes).
7. **Meteo XEMA:** nuevo proxy `pages/api/meteocat.js` (datos abiertos Socrata + geocodificación Nominatim). No requiere variables de entorno nuevas. Solo cubre Catalunya. Los datos se guardan en `s2.meteo` del informe. Helpers en Peritia.jsx: `esSiniestroAtmosferico`, `fetchMeteoXEMA`, `meteoSupera`, `MeteoTabla`, `meteoHTML`.
