# OPEN_QUESTIONS.md

> Preguntas que **el código no permite responder**. Cada una bloquea o condiciona
> una decisión de arquitectura, y ninguna puede resolverse leyendo el
> repositorio: requieren respuesta de Pol, del Arquitecto de Producto o del
> Arquitecto de Negocio.
>
> **Fecha:** 1 de agosto de 2026
>
> Regla del proyecto: **ante la duda, preguntar en lugar de inventar.** Ninguna de
> estas preguntas se ha resuelto por cuenta propia.

---

## Índice

| Ref. | Pregunta | Bloquea | Urgencia |
|---|---|---|---|
| P-01 | ¿De dónde sale el baremo y cada cuánto se actualiza? | `knowledge/`, DT-06 | Alta |
| P-02 | ¿De dónde salen los módulos de arquitectura y su vigencia? | `knowledge/`, DT-06 | Alta |
| P-03 | ¿Qué son los factores 1,486 / 1,618 / 1,366? | Documentación del dominio | Media |
| P-04 | ¿El 8 % de costes indirectos es constante o variable? | `knowledge/`, catálogos | Media |
| P-05 | ¿Qué provincias debe cubrir el producto? | Datos maestros | Media |
| P-06 | ¿Qué representa el factor 1,08 del cálculo de coste? | DT-16 | Baja |
| P-07 | ¿La publicidad del bucket de anexos es una decisión aceptada? | **DT-11** | **Crítica** |
| P-08 | ¿Las reglas de selección de capital son de negocio o heurísticas? | Reglas de negocio, DT-05 | **Alta** |
| P-09 | ¿Cuánto tiempo deben conservarse los expedientes? | DT-23 | Alta |
| P-10 | ¿El borrado en cascada del usuario es intencionado? | DT-23 | Alta |
| P-11 | ¿Qué ramos debe cubrir el producto? | `knowledge/`, dominio | Alta |
| P-12 | ¿Cuántas aseguradoras hay en producción hoy? | Prioridad de DT-05 | Alta |
| P-13 | ¿"Instant Payment" es un tipo de encargo o un flujo aparte? | Modelo de dominio | Media |
| P-14 | ¿Por qué existe el estado `completado` si nunca se usa? | Ciclo de vida | Media |
| P-15 | ¿La regla proporcional debe aplicarse al contenido por defecto? | Reglas de negocio | Media |
| P-16 | ¿El umbral se supera con "igual o mayor" o con "mayor"? | Reglas de negocio | Media |
| P-17 | ¿Se acepta que los documentos fuente no se conserven? | DT-12, trazabilidad | Alta |
| P-18 | ¿Debe ampliarse la cobertura meteorológica fuera de Catalunya? | Roadmap | Media |
| P-19 | ¿Por qué está desactivado `reactStrictMode`? | DT-20 | Baja |
| P-20 | ¿Quién es el usuario final: perito autónomo o gabinete? | Arquitectura multi-usuario | Alta |
| P-21 | ¿Debe versionarse la póliza a lo largo de su vigencia? | `POLICY_VERSION`, dominio | Media |
| P-22 | ¿`Client` debe existir separado de `Insurer`, o siempre coinciden? | `CLIENT`, `RELATIONSHIPS.md` | Media |
| P-23 | ¿Quién es responsable de mantener la base de conocimiento? | `knowledge/quality/QUALITY_RULES.md` | Alta |
| P-24 | ¿Cómo se reconcilian las carpetas de `knowledge/` del Sprint 0 con las del Sprint 2? | `knowledge/architecture/KNOWLEDGE_ARCHITECTURE.md` | Media |
| P-25 | ¿Falta la garantía de Rotura de cristales en el catálogo? | `TAXONOMY.md` §4, catálogo de garantías | **Alta** |
| P-26 | ¿El baremo debe cubrir parquet, cubierta e incendio? | Catálogo de métodos de reparación | **Alta** |
| P-27 | ¿Las facturas de la Sección 3 y las de la pestaña "Facturas" de Anexos son lo mismo? | DT-13, R-07 | Media |
| P-28 | ¿"Extraer tabla" debe respetar las partidas que el perito edita mientras la IA trabaja? | DT-13, validación PR #23 | Media |
| P-29 | ¿Qué errores de la revisión deben impedir exportar el informe? ✅ decidida (B) | DT-30, revisión antes de exportar | **Alta** |
| P-30 | ¿Cómo se incorporan al informe los presupuestos y facturas en PDF? ✅ decidida (B) | DT-30 (E7) | **Alta** |
| P-31 | ¿"Importe líquido siniestro" de la portada es el total de daños o la indemnización? ✅ decidida (C) | DT-30 (E2) | Media |

---

## P-01 · ¿De dónde sale el baremo y cada cuánto se actualiza?

`BAREMO` (`Peritia.jsx:28-84`) contiene 47 partidas con precio base sin IVA. El
código no dice de dónde vienen esos precios, de qué año son, quién los mantiene
ni con qué frecuencia deben revisarse.

**Por qué importa.** Los precios de construcción cambian todos los años. Un
informe pericial es un documento con efectos económicos y legales: hay que poder
decir "esta valoración se hizo con el baremo de tal año". Hoy no se puede.

**Preguntas concretas:**
- ¿Es un baremo propio de Pol, de un colegio profesional, de una aseguradora o de
  una base de precios de la construcción?
- ¿Con qué periodicidad se actualiza?
- ¿Debe variar por provincia, como los módulos de arquitectura?
- ¿Debe variar por aseguradora? (`CONTEXT.md` menciona "baremos propios por
  aseguradora" en Fase 2.)
- ¿Hay que conservar las versiones históricas para poder reproducir informes
  antiguos?

**Bloquea:** el diseño de `knowledge/materiales/` y del catálogo de partidas.

---

## P-02 · ¿De dónde salen los módulos de arquitectura y cuál es su vigencia?

`TABLAS_ARQ` (`Peritia.jsx:89-96`) tiene ~1.170 valores €/m². El comentario dice
*"Tablas módulos arquitectura 2025"*, sin más.

**Preguntas concretas:**
- ¿Cuál es la fuente oficial? (¿Colegio de Arquitectos? ¿Ministerio? ¿Elaboración
  propia?)
- ¿Se publican anualmente? ¿Quién debe actualizarlas y cuándo?
- ¿Un informe emitido en 2027 debe usar las tablas de 2027 o las vigentes en la
  fecha del siniestro?
- Solo hay tablas para 6 códigos de provincia (`07`, `08`, `17`, `25`, `43` y
  `00` genérica), mientras que el selector ofrece 13. ¿Es aceptable que Madrid,
  Valencia o Sevilla usen la tabla genérica?

**Bloquea:** el diseño del catálogo de módulos y la corrección de las
valoraciones fuera de Catalunya y Baleares.

---

## P-03 · ¿Qué representan los factores 1,486 / 1,618 / 1,366?

`getFactorArq` (`Peritia.jsx:126-131`) multiplica el módulo por uno de tres
factores según la tipología: 1,486 para vivienda, 1,366 para urbanización, 1,618
para el resto. No hay ningún comentario que los explique.

El valor preexistente del continente —y con él la regla proporcional y, en último
término, la indemnización— depende directamente de ese número.

**Preguntas concretas:**
- ¿Qué son? ¿Gastos generales más beneficio industrial? ¿Honorarios técnicos y
  licencias? ¿Coeficiente de mercado?
- ¿De qué norma o fuente salen?
- ¿Deben revisarse con la misma cadencia que los módulos?
- ¿El 1,618 es un valor deliberado o coincidencia con la proporción áurea?

**Bloquea:** la documentación del dominio y cualquier revisión del motor de
cálculo.

---

## P-04 · ¿El 8 % de costes indirectos es constante o variable?

`PCT_INDIRECTO = 8` (`Peritia.jsx:86`) se aplica siempre, en todos los informes y
para todos los oficios.

**Preguntas concretas:**
- ¿Es un estándar del sector, un criterio de Pol o una imposición de la
  aseguradora?
- ¿Varía por compañía, por ramo o por volumen de obra?
- ¿Puede el perito modificarlo en un informe concreto? (Hoy no, es fijo.)

**Bloquea:** si es variable por aseguradora, pertenece a `knowledge/` como
configuración; si es constante, es una regla de negocio a documentar.

---

## P-05 · ¿Qué provincias debe cubrir el producto?

Hay tres ámbitos distintos y no coinciden:

| Ámbito | Cobertura |
|---|---|
| `PROVINCIAS` (selector) | 12 provincias + "Otras" |
| `TABLAS_ARQ` (módulos €/m²) | 5 provincias + tabla genérica |
| `/api/meteocat` | Solo Catalunya |
| `/api/catastro` | España, salvo País Vasco y Navarra |

**Preguntas concretas:**
- ¿El producto aspira a cubrir toda España o solo Catalunya y alrededores?
- ¿Es aceptable que una valoración en Madrid use la tabla genérica?
- ¿Debe aparecer un aviso al perito cuando trabaja fuera del ámbito con datos
  completos?

**Bloquea:** la prioridad de la integración con AEMET y la ampliación de tablas.

---

## P-06 · ¿Qué representa el factor 1,08 del cálculo de coste?

`Peritia.jsx:3997`: `((tokens.i/1e6*3) + (tokens.o/1e6*15)) * 1.08`.

3 y 15 son claramente los precios por millón de tokens. El `1.08` no se explica.

**Preguntas concretas:** ¿es la conversión de dólar a euro? ¿Un margen? ¿El IVA?
¿Se debe actualizar cuando cambie el tipo de cambio?

**Bloquea:** poco. Es una duda menor, pero deja un número mágico sin dueño.

---

## P-07 · ¿La publicidad del bucket de anexos es una decisión aceptada?

Es la pregunta más urgente del documento.

El bucket `anexos` concede lectura al rol `public`. Fotografías del interior de
domicilios, facturas y documentos personales son accesibles por URL sin sesión.
La migración lo justifica técnicamente (*"necesaria para que los exports a PDF y
Word puedan cargar las imágenes sin sesión"*), pero no consta que se valorase la
implicación de privacidad.

**Preguntas concretas:**
- ¿Se tomó la decisión sabiendo que cualquiera con la URL puede ver el material?
- ¿Se ha informado a los asegurados o a las aseguradoras?
- ¿Se acepta el riesgo mientras se encuentra una alternativa (URLs firmadas con
  caducidad, incrustar las imágenes en base64 al exportar)?

**Bloquea:** DT-11. No se puede proponer una corrección sin saber si el problema
que resolvía la publicidad —cargar imágenes en la exportación— tiene alguna
restricción adicional que desconozco.

---

## P-08 · ¿Las reglas de selección de capital son de negocio o heurísticas?

El prompt de extracción de póliza (`Peritia.jsx:1389`) contiene reglas de negocio
de alto impacto, redactadas en lenguaje natural **dentro del prompt**:

- *"Para DAGUA, RGEXT, INCEN: usa EDIFICIO PRIMER RIESGO si existe con valor>0.
  Si no, usa OBRAS DE REFORMA."*
- *"Para RCEXP, RCLOC: usa el capital de RC, no el de continente."*
- *"NUNCA sumes los valores, elige UNO solo el mas relevante."*
- *"Para contenido: usa el capital principal de Mobiliario y maquinaria, NO
  sublimites."*

Estas reglas determinan qué capital se usa y, por tanto, si hay infraseguro y
cuánto se indemniza.

**Preguntas concretas:**
- ¿Son reglas de negocio del oficio pericial, válidas para cualquier aseguradora?
- ¿O son heurísticas ajustadas a cómo AXA estructura sus pólizas?
- Si son de negocio, deben vivir en la documentación del dominio y aplicarse en
  código verificable, no dentro de un prompt.
- Si son específicas de AXA, deben vivir en `knowledge/` como configuración de esa
  compañía.

**Bloquea:** la separación entre dominio y configuración de aseguradora (DT-05).
Es la pregunta con mayor impacto arquitectónico del documento.

---

## P-09 · ¿Cuánto tiempo deben conservarse los expedientes?

No hay política de retención, ni borrado lógico, ni caducidad. Los expedientes y
sus anexos permanecen indefinidamente.

**Preguntas concretas:**
- ¿Hay obligación legal de conservar un informe pericial durante X años?
- ¿Hay obligación de **borrarlo** pasado ese plazo (minimización del RGPD)?
- Al borrar un expediente, hoy los archivos de Storage quedan huérfanos y siguen
  siendo públicos. ¿Debe el borrado arrastrarlos?
- ¿Hace falta poder exportar todos los datos de un asegurado (derecho de acceso)?

**Bloquea:** `docs/security/` y el diseño del ciclo de vida del expediente.

---

## P-10 · ¿El borrado en cascada del usuario es intencionado?

Ambas claves foráneas apuntan a `auth.users` con `ON DELETE CASCADE`. Borrar la
cuenta de un perito elimina de forma irreversible **todos sus expedientes**.

**Preguntas concretas:**
- ¿Es el comportamiento deseado?
- ¿O los informes deberían sobrevivir al usuario, por su valor legal y contable?
- Si un gabinete tiene varios peritos, ¿la baja de uno debe borrar su trabajo?

**Bloquea:** el modelo de propiedad de los datos y P-20.

---

## P-11 · ¿Qué ramos debe cubrir el producto?

La estructura de carpetas de este sprint prevé `knowledge/hogar/`,
`knowledge/empresa/` y `knowledge/automovil/`. La aplicación actual está
construida **solo para riesgos inmobiliarios**: las cuatro secciones, el baremo de
obra y los módulos €/m² no tienen sentido para un siniestro de automóvil.

**Preguntas concretas:**
- ¿Automóvil está en el plan de producto o la carpeta es preventiva?
- Si lo está, ¿comparte las cuatro secciones o necesita un flujo propio?
- ¿Hay más ramos previstos (responsabilidad civil, decesos, comunidades)?

**Bloquea:** el diseño de `knowledge/` y la decisión sobre si el flujo de informe
debe volverse configurable por ramo.

---

## P-12 · ¿Cuántas aseguradoras hay en producción hoy?

`COMPANIAS` lista 14, pero toda la lógica y los prompts están orientados a AXA.

**Preguntas concretas:**
- ¿Se están haciendo informes reales de otras compañías?
- Si es así, ¿qué tal funciona la extracción de sus pólizas?
- ¿Cuál es la siguiente aseguradora prevista y en qué plazo?

**Bloquea:** la prioridad real de DT-05. Si hoy solo hay AXA, la
independencia de aseguradora es trabajo preventivo; si ya hay varias, es urgente.

---

## P-13 · ¿"Instant Payment" es un tipo de encargo o un flujo aparte?

El código trata `tipoEncargo === 'INSTANT_PAYMENT'` como una variante: la Sección
1 se sustituye por una versión reducida (`Peritia.jsx:2005-2040`) con un texto
generado y sin verificación presencial.

**Preguntas concretas:**
- ¿Es un producto distinto con su propio ciclo de vida, o una modalidad del
  mismo?
- ¿Tiene reglas de valoración o de cobertura propias?
- ¿Es un concepto de AXA o del sector?
- ¿Hay más modalidades previstas?

**Bloquea:** el modelo de dominio del expediente.

---

## P-14 · ¿Por qué existe el estado `completado` si nunca se usa?

El esquema y `CLAUDE.md` documentan tres estados (`borrador`, `completado`,
`exportado`), pero **ningún camino del código escribe `completado`**. La etiqueta
"Pendiente revisión" del dashboard se calcula en vivo, no se guarda.

**Preguntas concretas:**
- ¿Se pensó un paso de revisión que nunca se implementó?
- ¿Debe existir un estado "listo para enviar" distinto de "exportado"?
- ¿O sobra y hay que retirarlo del esquema?

**Bloquea:** la documentación del ciclo de vida del expediente.

---

## P-15 · ¿La regla proporcional debe aplicarse al contenido por defecto?

`reglaPartida` (`Peritia.jsx:284-288`) aplica la regla proporcional solo si el
perito activa el interruptor correspondiente (`s3.reglaContinente` /
`s3.reglaContenido`). Por defecto están desactivados: **el infraseguro se calcula
y se muestra, pero no se aplica** salvo decisión expresa.

**Preguntas concretas:**
- ¿Es correcto que la aplicación de la regla sea siempre una decisión manual?
- ¿Hay casos en que deba aplicarse automáticamente?
- ¿Debe avisarse al perito cuando hay infraseguro y la regla está desactivada?

**Bloquea:** la documentación de la regla proporcional como regla de negocio.

---

## P-16 · ¿El umbral se supera con "igual o mayor" o con "mayor"?

`meteoSupera` (`Peritia.jsx:362-363`) usa `>=`: una racha de exactamente 80 km/h
con umbral de 80 km/h se considera superado.

**Pregunta concreta:** ¿es el criterio correcto según la redacción habitual de las
pólizas, o debería ser estrictamente mayor? La diferencia decide si un siniestro
tiene cobertura o no.

**Bloquea:** la validación de esta regla de negocio.

---

## P-17 · ¿Se acepta que los documentos fuente no se conserven?

Los PDFs del encargo y de la póliza se convierten a base64, se envían a la IA y se
descartan. No queda copia en ningún sitio.

**Preguntas concretas:**
- ¿Es una decisión deliberada (menos datos personales almacenados) o un descuido?
- El requisito de trazabilidad exige registrar el documento de origen y la página.
  ¿Cómo se cumple si el documento no se conserva?
- ¿El perito guarda los originales por su cuenta?

**Bloquea:** DT-12 y el diseño de la trazabilidad.

---

## P-18 · ¿Debe ampliarse la cobertura meteorológica fuera de Catalunya?

`/api/meteocat` solo cubre Catalunya. Fuera de ahí devuelve un mensaje pidiendo
adjuntar el informe manualmente. `CONTEXT.md` registra la integración con AEMET
como opcional.

**Preguntas concretas:** ¿cuántos informes reales caen fuera de Catalunya? ¿Es una
carencia que duela hoy o es teórica? ¿Prioridad frente al resto del roadmap?

---

## P-19 · ¿Por qué está desactivado `reactStrictMode`?

`next.config.js` lo pone a `false` sin explicación. La hipótesis más probable es
evitar el doble montaje de efectos en desarrollo, que con los efectos de
auto-relleno de la Sección 1 podría duplicar llamadas de pago a la IA.

**Pregunta concreta:** ¿se recuerda el motivo? Reactivarlo a ciegas podría
duplicar el gasto en IA durante el desarrollo.

---

## P-20 · ¿Quién es el usuario final: perito autónomo o gabinete?

Hoy el modelo es estrictamente de un usuario: RLS aísla por `user_id` y no hay
concepto de organización, equipo ni roles. `CONTEXT.md` menciona "Multi-usuario
por gabinete pericial" en Fase 3-4.

**Preguntas concretas:**
- ¿El cliente objetivo es el perito autónomo o el gabinete con varios peritos?
- ¿Debe un jefe de equipo ver los expedientes de sus peritos?
- ¿Se prevé que la aseguradora acceda a sus propios expedientes?
- ¿Hace falta separación por organización (*multi-tenant*)?

**Bloquea:** es la pregunta de arquitectura de mayor alcance de todas. La
respuesta condiciona el modelo de datos, el modelo de permisos y el de
facturación. Cuanto más tarde se responda, más caro será cambiarlo.

---

## P-21 · ¿Debe versionarse la póliza a lo largo de su vigencia? — Sprint 1

Surgida al documentar `docs/domain/entities/POLICY_VERSION.md`. Una póliza real
se renueva y sufre suplementos que cambian capitales, franquicias o garantías
contratadas. El sistema actual extrae un único juego de valores por
expediente, sin relación con ninguna versión concreta de la póliza
identificada por su fecha de efecto.

**Preguntas concretas:**
- ¿Ha habido ya, en la práctica, algún expediente donde importara distinguir
  entre dos versiones sucesivas de la misma póliza?
- Si dos siniestros del mismo asegurado ocurren en años distintos, ¿el perito
  hoy vuelve a extraer la póliza cada vez, sin relacionarlo con la extracción
  anterior? ¿Eso ha causado alguna vez una incoherencia entre expedientes?
- ¿Merece la pena modelar `PolicyVersion` como entidad propia, o es
  complejidad prematura para el volumen de trabajo actual?

**Bloquea:** el diseño de `POLICY.md` y `POLICY_VERSION.md` como entidades
reales, y cualquier futura reutilización de una póliza entre expedientes
distintos del mismo riesgo asegurado.

---

## P-22 · ¿`Client` debe existir separado de `Insurer`, o en la práctica siempre coinciden? — Sprint 1

Surgida al documentar `docs/domain/entities/CLIENT.md` y `RELATIONSHIPS.md`,
sección 9. El dominio pericial general distingue "quien encarga y paga la
peritación" de "quien asume el riesgo asegurado", porque no siempre son la
misma parte (una correduría, un despacho jurídico, un particular que pide una
contraperitación). El sistema actual no distingue nada de esto: solo existe
`enc.compania`, un campo de texto libre que se asume simultáneamente como
aseguradora y como origen del encargo.

**Preguntas concretas:**
- En el trabajo real de Pol, ¿ha habido encargos donde quien paga el servicio
  pericial no fuera la propia aseguradora?
- ¿Interviene alguna vez una correduría de forma diferenciada, o los encargos
  llegan siempre directamente de la compañía?
- Si en la práctica `Client` e `Insurer` son siempre la misma entidad, ¿tiene
  sentido mantener la distinción en el modelo de dominio, o es
  sobre-ingeniería para un caso que no ocurre?

**Bloquea:** si `CLIENT.md` y `BROKER.md` deben tratarse como entidades reales
a implementar en algún momento, o si son modelo puramente teórico sin
correspondencia con el negocio real de PERIT.IA.

---

## P-23 · ¿Quién es responsable de mantener la base de conocimiento? — Sprint 2

Surgida al documentar `knowledge/architecture/KNOWLEDGE_ARCHITECTURE.md`,
sección 9. El modelo de unidad de conocimiento (`KU`) exige un ciclo de
validación con roles (quién propone, quién revisa, quién aprueba), pero el
sistema actual es de un único usuario: no hay distinción de roles ni de
responsabilidad formal sobre ningún contenido.

**Preguntas concretas:**
- Mientras PERIT.IA siga siendo de un único perito, ¿toda `KU` se aprueba
  bajo el criterio exclusivo de Pol, sin más revisión?
- Si en el futuro hay varios peritos (`docs/OPEN_QUESTIONS.md`, P-20), ¿quién
  tiene autoridad para aprobar conocimiento que van a usar todos? ¿Es un rol
  distinto del de perito operativo?
- ¿Debe distinguirse entre responsable de conocimiento técnico (baremo,
  materiales) y responsable de conocimiento legal/normativo, dado que este
  último exige competencia legal específica (ver `knowledge/legal/README.md`)?

**Bloquea:** el criterio operativo de aprobación de
`knowledge/quality/QUALITY_RULES.md`, sección 4, y cualquier automatización
futura del ciclo de revisión.

---

## P-24 · ¿Cómo se reconcilian las carpetas de `knowledge/` del Sprint 0 con las del Sprint 2?

Surgida al crear la estructura de este sprint. El Sprint 0 creó
`knowledge/hogar/`, `empresa/`, `automovil/`, `garantias/`, `causas/`,
`objetos/`, `materiales/`, `clausulas/`, `glosario/`, `sinonimos/` y
`procedimientos/`, todas vacías. El Sprint 2 crea una estructura paralela más
granular (`branches/`, `coverages/`, `causes/`, `materials/`, `synonyms/`,
`procedures/`, `glossary/`, entre otras), con el modelo de unidad de
conocimiento que la anterior no tenía definido. Ninguna carpeta se ha movido
ni fusionado, conforme a la regla de este sprint de no tocar nada existente.

**Preguntas concretas:**
- ¿Se retiran las carpetas de Sprint 0 cuando se cargue contenido real,
  migrando todo a la nomenclatura del Sprint 2?
- ¿Se conservan ambas, con las de Sprint 0 como alias en español,
  sincronizados con las nuevas?
- ¿Las carpetas de ramo del Sprint 0 (`hogar/`, `empresa/`, `automovil/`) se
  reconvierten en subcarpetas de `branches/`?

**Bloquea:** por dónde empezar la primera carga real de conocimiento, cuando
se decida abordarla. Ver la propuesta de ADR correspondiente en el resumen
ejecutivo de cierre del Sprint 2.

---

## P-25 · ¿Falta la garantía de Rotura de cristales en el catálogo? — Sprint 3

Detectada al redactar los ejemplos de referencia del Sprint 3. El catálogo
implementado reconoce siete garantías (`INCEN`, `DAGUA`, `RGEXT`, `ROBO`,
`DELEC`, `RCEXP`, `RCLOC`). La rotura de cristales es una garantía estándar
del mercado asegurador español en los ramos de Hogar, Comunidades y Comercio,
y **no está entre ellas**: una búsqueda de "cristal" y "vidrio" en
`components/Peritia.jsx` devuelve cero coincidencias, ni como garantía, ni
como material, ni como partida de baremo.

**Preguntas concretas:**
- ¿Recibe Pol encargos de esta garantía? Si es así, ¿cómo se tramitan hoy?
- ¿Es una ausencia deliberada (porque estos siniestros no llegan al perito,
  al resolverse por vía de reparación directa de la compañía) o es un hueco
  real del catálogo?
- Si debe incorporarse, ¿qué código canónico se le asigna?
- ¿Hay otras garantías estándar igualmente ausentes? Actos vandálicos y
  Responsabilidad Civil familiar son candidatas a la misma revisión.

**Bloquea:** la completitud del catálogo de garantías de `TAXONOMY.md` §4, y
la ficha `knowledge://coverages/rotura-de-cristales`, hoy en `borrador` con
`codigo: null` porque asignarle uno sería inventar una decisión de negocio.

---

## P-26 · ¿El baremo debe cubrir parquet, cubierta e incendio? — Sprint 3

Detectada al redactar las fichas de material y de garantía del Sprint 3. Las
47 partidas verificadas del baremo cubren bien el daño por agua sobre obra
convencional, y dejan sin cubrir supuestos muy frecuentes:

| Hueco | Impacto |
|---|---|
| **Parquet / tarima** — ninguna partida | El pavimento más habitual en vivienda, y de los más sensibles al daño por agua (la garantía más frecuente del sistema) |
| **Cubierta / teja** — ninguna partida, ni medios auxiliares en altura | Supuesto característico de la garantía atmosférica, la única con verificación externa automatizada |
| **Incendio** — ninguna partida específica | Sin limpieza de hollín, desodorización, saneado de carbonizados ni desescombro |
| **Pladur** — solo cierre de cata puntual | Falta la sustitución de paño completo, que es el supuesto habitual con daño por agua |

**Preguntas concretas:**
- ¿Estos supuestos se valoran hoy a mano, por factura, o simplemente no
  llegan como encargo?
- ¿El baremo debe ampliarse, o su alcance actual es deliberado porque
  responde al tipo de expediente que Pol recibe realmente?
- Si debe ampliarse, ¿de qué fuente saldrían los precios? (enlaza con P-01,
  sobre el origen y la vigencia del baremo actual)

**Bloquea:** el alcance del catálogo de métodos de reparación
(`knowledge/repairs/`) y la utilidad real de las fichas de material ya
redactadas, que hoy no pueden referenciar ningún método aplicable.

---

## P-27 · ¿Las facturas de la Sección 3 y las de la pestaña "Facturas" son lo mismo? — sesión 29

Hoy hay **dos sitios** para adjuntar una factura o un presupuesto:
- **Sección 3**, para que la IA extraiga de ella las partidas de la valoración.
- **Anexos → pestaña "Facturas" / "Presupuestos"**, como documento del informe.

Las dos acaban en la exportación como una hoja más del informe. Si el perito
adjunta la misma factura en los dos sitios, sale dos veces.

Desde la sesión 29 (DT-13) las dos vías guardan el archivo en Storage de la
misma manera, así que unificarlas ya no tiene obstáculo técnico. Lo que falta
es la decisión:

- ¿Son el mismo documento visto desde dos pantallas, y debería adjuntarse una
  sola vez?
- ¿O son cosas distintas (la factura "que se valora" frente a documentación
  complementaria) y deben seguir separadas?
- Si se unifican, ¿dónde debe adjuntarse: en la Sección 3, en Anexos, o en
  cualquiera de los dos y verse en ambos?

**No se ha tocado nada por esta decisión**: las dos vías siguen como estaban.

---

## P-28 · ¿"Extraer tabla" debe respetar las partidas que el perito edita mientras la IA trabaja? — sesión 30

Al validar la PR #23 (escenario B): si el perito modifica una partida mientras
"Extraer tabla" o "Generar tabla" está trabajando, al volver la IA **sustituye la
tabla entera** y la modificación se pierde. El resto de la Sección 3 (textos,
dirección de las facturas) sí se conserva.

Es el comportamiento de siempre: el botón genera la tabla de nuevo. La pregunta
es de producto:
- ¿Se bloquea la edición de la tabla mientras la IA trabaja?
- ¿Se añaden las partidas nuevas a las existentes en vez de sustituirlas?
- ¿O basta con avisar antes de sustituir?

**Protección mínima aplicada (sesión 30, a petición de Pol).** Al pulsar el
botón se toma la huella de la tabla. Si al volver la IA la tabla ha cambiado,
NO se sustituye: se conservan los cambios del perito, la propuesta de la IA
queda en la trazabilidad (`s3.trazaIA`, `aplicada: false`) y se avisa de que
puede volver a pulsar para sustituirla. `lib/dominio/tablaIA.js`.

**Sigue abierto:** no se mezclan la tabla de la IA y la del perito, y una
tabla existente sin cambios durante la espera se sigue sustituyendo entera
(incluido el caso baremo + factura). Decisión de producto pendiente.

---

## P-29 · ¿Qué errores de la revisión deben impedir exportar el informe? — sesión 30

La revisión antes de exportar distingue ahora **errores confirmados** (texto
técnico de la IA, actuación incompatible con la modalidad, propuesta de
indemnización que no cuadra con la tabla, anexo sin archivo) y **avisos** (PDF
que no se reproduce, posible duplicado, partida a 0 €, valoración sin documento,
falta el nombre del perito).

**Criterio aplicado, sin inventar reglas nuevas:** se mantiene el comportamiento
documentado del panel ("es un aviso, no un bloqueo"). Los errores cuentan como
pendientes y ponen la sección en rojo; el perito puede "Exportar igualmente".
Lo único que nunca sale en el informe, pase lo que pase, es un error técnico de
la IA.

**Decisión (Pol, 21/12/2026): opción B, aplicada en la sesión 31.** Propuesta que se aprobó: bloquear la exportación (sin "Exportar igualmente")
solo con dos errores: propuesta de indemnización que contradice la tabla y texto
que describe una inspección presencial en un expediente documental. Son los dos
que hacen que el informe diga algo falso. El resto, como ahora.

## P-30 · ¿Cómo se incorporan al informe los presupuestos y facturas en PDF? — sesión 30

El navegador no puede imprimir el contenido de un PDF dentro de otro documento
(salían páginas en blanco), y Word tampoco lo admite en el formato actual. Hoy
se citan en la lista de anexos: "Presupuesto 1: nombre.pdf — documento PDF que
consta en el expediente; su contenido no se reproduce en este informe".

**Decisión (Pol, 21/12/2026): opción B, aplicada en la sesión 31** (los PDF se descargan desde la ventana de exportación y se envían junto al informe; la opción A queda para más adelante). Opciones: (a) convertir cada página del PDF en imagen al exportar, lo que exige
una librería nueva (pdf.js) y hay que aprobarla (regla 4 de CLAUDE.md); (b)
entregar los PDF junto al informe, por separado; (c) pedir al perito que suba
los presupuestos como imagen. Mientras no se decida, el perito los ve avisados en
la revisión.

## P-31 · ¿"Importe líquido siniestro" de la portada es el total de daños o la indemnización? — sesión 30

**Decisión (Pol, 21/12/2026): opción C, aplicada en la sesión 31:** la portada muestra «Total de daños» e «Indemnización propuesta». Antes: la portada ponía en "Importe líquido siniestro" el **total de daños** (valor
real de las partidas con cobertura), no la indemnización tras regla
proporcional y franquicia. En el informe de prueba coinciden (franquicia 0, sin
regla), pero no en general. No se ha cambiado: no consta cuál es el criterio
del gabinete.
