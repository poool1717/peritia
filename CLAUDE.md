# PERIT.IA — CLAUDE.md
> Instrucciones permanentes para Claude Code. Leer siempre al iniciar una nueva sesión.

---

## Qué es PERIT.IA

SaaS de generación automática de informes periciales de seguros con IA. El perito sube el PDF del encargo y la póliza, la IA extrae los datos y genera el informe completo (secciones 1–4) listo para exportar en PDF y Word. Ahorra 2–4h por informe.

**Usuario:** Pol (no programador). Explicar siempre en lenguaje claro, sin jerga técnica. Las analogías de construcción y archivos físicos funcionan bien.

---

## Stack técnico

| Capa | Tecnología |
|---|---|
| Frontend | React 18 · Next.js 14 · Lucide React |
| Hosting | Vercel (hobby plan) · auto-deploy desde GitHub |
| Base de datos | Supabase PostgreSQL · RLS por user_id |
| Auth | Supabase Auth (email+password, sin confirmación de email) |
| IA | Anthropic API · modelo `claude-sonnet-4-6` |
| Proxy API | `pages/api/claude.js` (Next.js serverless) |
| Repositorio | `github.com/poool1717/peritia` (rama `main` = producción, rama `test` = entorno paralelo) |
| Tests | `vitest` · `npm test` (982 tests) |
| CI | GitHub Actions · `.github/workflows/ci.yml` |

---

## Estructura del repositorio

```
peritia/
├── components/
│   ├── Peritia.jsx          ← COMPONENTE PRINCIPAL (5461 líneas, solo interfaz)
│   ├── RevisarInforme.jsx   ← informe por apartados y editable, con su estado por colores y sus documentos
│   ├── PanelDocumentos.jsx  ← primera pantalla de un encargo nuevo: cuadros de documentos, fecha de visita y notas
│   └── Admin.jsx            ← panel de administración (780 líneas; solo cuentas en public.admins)
├── lib/
│   ├── dominio/
│   │   ├── calculo.js       ← motor de cálculo: baremo, valoración, reglas, indemnización
│   │   ├── alertas.js       ← avisos cuando un número calculado no cuadra (infraseguro)
│   │   ├── facturas.js      ← de dónde sale cada factura de la Sección 3 (Storage, memoria o perdida)
│   │   ├── colaGuardado.js  ← autoguardado por expediente: ningún cambio se pierde al pasar a otro
│   │   ├── escrituraTardia.js ← cuándo se aplica un resultado que llega tarde (mismo expediente, editor abierto)
│   │   ├── bloquesSeccion1.js ← qué pide la Sección 1 para darla por completa (peritación vs Instant Payment)
│   │   ├── textosInforme.js ← textos del informe: errores de IA, Markdown, textos automáticos, formatos
│   │   ├── anexosInforme.js ← cómo sale cada documento anexo (imagen, PDF citado o no disponible)
│   │   ├── panelInicio.js   ← Inicio: estado, siguiente paso, búsqueda y orden de los expedientes
│   │   ├── pasosInforme.js  ← los 7 pasos del editor, su estado y la revisión final antes de descargar
│   │   ├── rutas.js         ← dirección de cada pantalla: «Atrás» y recargar
│   │   ├── firmaPerito.js   ← logo y firma del perito: validación, tamaño en el informe y guardado
│   │   ├── gabinete.js      ← nombre y dirección del gabinete en el informe
│   │   ├── guiaInicio.js    ← guía de primer uso y avisos de «Mi perfil»
│   │   ├── origenDatos.js   ← página y frase del PDF de cada dato leído por la IA, y si coinciden
│   │   ├── panelDocumentos.js ← qué entra en cada cuadro, qué falta, fecha de visita y orden de los archivos
│   │   ├── lecturaPoliza.js ← las dos peticiones de la póliza: datos y texto literal de la garantía
│   │   ├── tiposConstruccion.js ← tipos de construcción del baremo en sus tres niveles
│   │   ├── pegado.js        ← une las líneas cortadas al pegar desde un PDF
│   │   ├── orden.js         ← cambiar el orden de oficios y fotos
│   │   ├── datosEncargo.js  ← combina lo leído del encargo y de la póliza
│   │   ├── generarInforme.js ← «Generar informe»: peticiones a la IA, rellenos automáticos y orden de los pasos
│   │   ├── informeEditable.js ← líneas del informe, su estado (falta, revisar, editado), deshacer y datos añadidos
│   │   ├── nuevosDocumentos.js ← documentos que llegan después, sin pisar lo que ha hecho el perito
│   │   ├── fotosVisita.js   ← cola de fotos de la visita: ninguna se pierde si falla la subida
│   │   ├── catastro.js      ← consulta al Catastro (desde el navegador), lectura de respuestas y referencia
│   │   ├── direcciones.js   ← calle, número y piso de una dirección, y si el mapa ha dado esa finca
│   │   ├── meteo.js         ← tiempo del día del siniestro (XEMA y AEMET), umbrales y textos
│   │   ├── anexosAlmacen.js ← ruta de cada archivo del bucket y enlaces firmados (DT-11)
│   │   └── revisionInforme.js ← revisión antes de exportar: errores confirmados y avisos
│   ├── supabase/
│   │   └── config.js        ← a qué base de datos se conecta cada despliegue (frontend y proxy)
│   ├── servidor/            ← red que solo usa el servidor: búsqueda en el mapa y AEMET
│   └── knowledge/           ← Knowledge Core (KP-01): unidades, registro, resolución,
│                              esquemas, motor de cobertura y motor de razonamiento
├── docs/                    ← arquitectura, dominio, deuda técnica, plan de migración
│   ├── migration/MIGRATION_MASTER_PLAN.md   ← hoja de ruta oficial
│   ├── architecture/        ← FOUNDATION_ARCHITECTURE.md · PERIT_EXPERT_SYSTEM.md
│   ├── domain/              ← modelo de dominio y 28 fichas de entidad
│   └── TECHNICAL_DEBT.md    ← deudas DT-01…DT-24 con prioridad y estado
├── knowledge/               ← Knowledge Library: ontología, taxonomía, plantillas, fichas
├── tests/                   ← 982 tests con vitest, incluido un caso real cerrado
├── .github/workflows/ci.yml ← CI: tests + balance de llaves + build en cada push y PR
├── vitest.config.mjs
├── pages/
│   ├── _app.js              ← <meta name="viewport"> global (Next.js Head)
│   ├── index.js             ← página raíz (carga Peritia dinámicamente)
│   └── api/
│       ├── claude.js        ← proxy seguro Anthropic API
│       ├── meteocat.js      ← datos del tiempo: XEMA en Cataluña, AEMET en el resto (Sec2) + captura de mapa
│       └── catastro.js      ← busca en el mapa la dirección del encargo (Sec1); al Catastro lo consulta el navegador
├── supabase/
│   └── migrations/          ← migraciones SQL (esquema base, bucket Storage, RLS, etc.)
├── package.json
├── next.config.js
├── vercel.json
├── .env.example             ← variables de entorno de referencia (no se lee, solo documentación)
├── CLAUDE.md                ← este archivo
├── CONTEXT.md               ← estado actual del proyecto
└── RESUMEN_PERITIA.md       ← resumen técnico completo
```

**Archivo principal:** `components/Peritia.jsx`. Excepciones: el panel de administración (`components/Admin.jsx`, solo para admins) el panel de documentos (`components/PanelDocumentos.jsx`) y el informe editable (`components/RevisarInforme.jsx`); los tres reciben la paleta por props.

**Dónde va cada cosa (desde el Sprint 4):** la lógica de negocio que no necesita
pantalla vive en `lib/dominio/`, no en `Peritia.jsx`. Si un cálculo no necesita
React, ni red, ni base de datos, su sitio es `lib/dominio/` y tiene que llegar
con test. `Peritia.jsx` es solo la interfaz.

---

## URLs importantes

- **App producción:** `https://peritia-git-main-pol-myprojects.vercel.app`
- **GitHub:** `https://github.com/poool1717/peritia`
- **Vercel dashboard:** `https://vercel.com/pol-myprojects/peritia`
- **Supabase proyecto (producción):** `https://supabase.com/dashboard/project/yrulaaxdusvmzohugmnc`
- **Supabase proyecto (test, sesión 22):** `https://supabase.com/dashboard/project/yvconlqtetxvyzxkhxib`

---

## Credenciales de infraestructura

Las credenciales sensibles (API keys, tokens) están guardadas como variables de entorno en Vercel.
La base de datos a la que se conecta cada despliegue se decide en **un único sitio**: `lib/supabase/config.js` (`resolverSupabase`), que usan tanto el frontend (`Peritia.jsx`) como el proxy de IA (`pages/api/claude.js`). Lee `NEXT_PUBLIC_SUPABASE_URL`/`NEXT_PUBLIC_SUPABASE_ANON_KEY` (ver `.env.example`).

**Ojo:** los valores de producción siguen escritos en el código como respaldo (`SB_URL_PROD`/`SB_KEY_PROD`), ahora solo en `lib/supabase/config.js`. Ese respaldo **solo se usa en el despliegue de producción y en desarrollo local**; en un preview sin variables la app muestra `SinBDScreen` y el proxy devuelve un error de configuración, en vez de conectarse a producción (DT-02). Retirar el respaldo del todo es el paso 1.5 de la Fase 1 del plan de migración, bloqueado por el gate G-2 (variables en Vercel). Consultar Vercel dashboard si es necesario.

| Servicio | Variable de entorno |
|---|---|
| Anthropic API key | `ANTHROPIC_API_KEY` (Vercel env, compartida entre producción y test) |
| Supabase URL (producción) | `https://yrulaaxdusvmzohugmnc.supabase.co` |
| Supabase project ID (producción) | `yrulaaxdusvmzohugmnc` |
| Supabase URL (test) | `https://yvconlqtetxvyzxkhxib.supabase.co` |
| Supabase project ID (test) | `yvconlqtetxvyzxkhxib` |
| Vercel project ID | `prj_FlGP4bJXDO8w52vUE2ahNzLcseoz` |
| Gmail cuenta | `poool.1717@gmail.com` |

---

## Proxy API — reglas importantes

El archivo `pages/api/claude.js` es el proxy entre el frontend y Anthropic:
- Inyecta `ANTHROPIC_API_KEY` (nunca en el cliente)
- **Exige sesión:** valida el token de Supabase (`Authorization: Bearer`) y rechaza cuentas bloqueadas (`rpc/mi_cuenta`). Toda llamada nueva a la IA debe pasar por `callClaude` con su etiqueta de sección (5º argumento)
- Registra tokens y coste de cada llamada en `public.uso_ia` (para el panel de administración)
- Usa modelo `claude-sonnet-4-6`
- Añade `anthropic-beta: pdfs-2024-09-25` automáticamente si el body contiene `application/pdf`
- Garantiza `max_tokens` (default 1500 si el cliente no lo envía)
- `maxDuration: 60` · `bodyParser: 20mb`

---

## Supabase — esquema BD

```sql
public.informes (
  id UUID PK, user_id UUID FK → auth.users,
  num_referencia TEXT, compania TEXT, asegurado TEXT,
  estado TEXT,  -- borrador | completado | exportado
  encargo JSONB, s1 JSONB, s2 JSONB, s3 JSONB, s4 JSONB, anexos JSONB,
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ
)

public.perfiles (
  id UUID PK → auth.users,
  email TEXT, nombre TEXT, dni TEXT, telefono TEXT,
  firma TEXT, logo TEXT,  -- PNG en texto; migración 20261222150000_parte_perito (producción: sin aplicar)
  gabinete TEXT, gabinete_direccion TEXT,
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ
)
```
RLS activo en ambas tablas. Trigger `handle_updated_at` automático. Trigger `handle_new_user` crea perfil al registrarse.

Esquema versionado en `supabase/migrations/20260604120000_esquema_base.sql` (más `20260719120000_anexos_storage_bucket.sql` para el bucket). Es idempotente: aplicarlo de nuevo sobre el proyecto de producción no cambia nada.

---

## Entorno de test (sesión 22)

Existe un segundo proyecto Supabase, `PeritIA-test` (`yvconlqtetxvyzxkhxib`), con el mismo esquema que producción pero **vacío**, para poder trabajar en una versión paralela de la app sin tocar los datos reales.

- **Rama de trabajo:** `test` (permanente, no se borra al fusionar como las ramas `claude/*` normales)
- **Qué la diferencia de producción:** frontend y proxy de IA leen la base de `NEXT_PUBLIC_SUPABASE_URL`/`NEXT_PUBLIC_SUPABASE_ANON_KEY` a través de `lib/supabase/config.js`. Desde la sesión 26, un preview **sin** esas variables ya no cae a producción: la app muestra la pantalla "Falta configurar la base de datos" y el proxy de IA devuelve un error de configuración. Si la rama `test` enseña esa pantalla, faltan las variables del proyecto de test en Vercel, ámbito *Preview*.
- **Aviso visual:** cuando la app apunta a una base distinta de la de producción, se muestra un badge fijo "ENTORNO DE PRUEBAS" en las 4 pantallas (componente `TestBadge`). Si no aparece, la app está contra producción.
- **Anthropic API key:** compartida con producción (decisión explícita de Pol) — las pruebas consumen créditos reales.
- **Para pasar algo de `test` a `main`:** PR normal de `test` → `main`. Antes de fusionar, comprobar con `git log origin/main..origin/test` (y al revés) que no hay divergencia inesperada — mismo cuidado que con cualquier rama de larga duración (regla 5c).
- **Si se necesita ampliar el esquema de test** (nueva columna, nueva tabla): aplicar la migración correspondiente en `supabase/migrations/` a los **dos** proyectos, producción y test, no solo a uno.

Tabla `public.comentarios` (comentarios de los peritos: cada uno inserta y ve los suyos; el admin lee todos): misma migración `20261222150000_parte_perito.sql`.

Tablas del panel de administración (`admins`, `cuentas`, `uso_ia`, `cobros`) y funciones `mi_cuenta`/`admin_*`: ver `supabase/migrations/20260930120000_admin_fase1.sql` y RESUMEN_PERITIA.md.

---

## Reglas de desarrollo

1. **Nunca romper lo que funciona.** Antes de aplicar cambios, leer el archivo afectado e identificar las partes involucradas.
2. **Balance de llaves = 0 siempre.** Verificar tras cada modificación a `Peritia.jsx` con:
   ```bash
   node -e "const fs=require('fs');const c=fs.readFileSync('components/Peritia.jsx','utf8');let o=0,b=0;for(const x of c){if(x==='{')o++;if(x==='}')b++;}console.log('diff:',o-b);"
   ```
3. **Archivo principal:** `components/Peritia.jsx`. Todos los cambios de UI y lógica van aquí, salvo el panel de administración (`components/Admin.jsx`).
4. **No instalar dependencias externas** salvo las ya en `package.json`. Las librerías de `lucide-react` ya están disponibles.
4b. **Toda lógica de negocio nueva va a `lib/dominio/`, no a `Peritia.jsx`**, y llega con test.
4c. **`npm test` tiene que estar en verde antes de crear una Pull Request.** Si un test se pone en rojo, la pregunta no es "¿cómo arreglo el test?" sino "¿qué expediente acabo de cambiar sin querer?".
4d. **No cambiar una fórmula ni un precio del baremo sin decirlo explícitamente en la Pull Request.** Son dinero real en informes ya emitidos.
5. **Preguntar antes de cambios grandes.** Para refactorizaciones que afecten >5 componentes, proponer y esperar confirmación.
5b. **Antes de empezar un trabajo grande (rediseño, refactor), verificar el estado real de las ramas en GitHub** (`git log`, PRs abiertos, `git branch -a`) — no asumir que el estado de partida sigue siendo el mismo que al principio de la sesión, ni que las ramas que se mencionan en este archivo o en CONTEXT.md siguen existiendo. Pol suele lanzar varias sesiones de Claude Code en paralelo sobre el mismo repo; dos sesiones distintas ya construyeron de forma independiente el mismo fix de sidebar/responsive porque una partía de una `staging` desactualizada sin saber que la otra ya lo había resuelto en `main` (ver CONTEXT.md, sesión 12). Si el PR no se puede fusionar limpiamente (`mergeable_state` distinto de `clean`) o la rama base ha avanzado desde que se creó la rama de trabajo, avisar a Pol antes de forzar nada.
5c. **Ramas del repositorio (actualizado sesión 26):** `main` es producción (versión antigua). `test` es la rama permanente de la versión nueva, con su propia base de datos y su propio despliegue en Vercel. `archivo-nucleo-node` guarda una línea de trabajo paralela que se consolidó dentro de `test` en la sesión 26; no se desarrolla más sobre ella, está solo por si hay que recuperar algo. Antes de basar una rama nueva en `test` o en cualquier otra rama de larga duración, comprobar con `git log` que no está por detrás de `main`.

   **Correcciones a lo que decía esta regla antes, porque hicieron daño real:**
   - Decía que `staging` "ya no existe (se fusionó a `main` y se borró)". **Seguía existiendo en GitHub**, junto con `merge-staging-into-main`, ambas del 20 de julio. No dar por muerta ninguna rama sin comprobarlo.
   - En el repositorio hay unas 25 ramas, la mayoría `claude/*` de sesiones cerradas y ya fusionadas. Su existencia no significa que tengan trabajo vivo.

5d. **Hacer `git fetch origin --prune` ANTES de mirar las ramas. Siempre.** `git branch -a` sobre un clon recién creado solo enseña la rama que se ha clonado, no las demás. En la sesión 26 se descubrió que la versión nueva de PERIT.IA se había construido **por duplicado en dos ramas a la vez**: una sesión concluyó que `docs/migration/MIGRATION_MASTER_PLAN.md` no existía —porque no lo veía— y trabajó cuatro sesiones sobre esa premisa falsa, rehaciendo la red de seguridad y la extracción del motor de cálculo que ya estaban hechas. El documento llevaba ahí desde el 4 de agosto. Comprobar con una vista incompleta es peor que no comprobar, porque da falsa confianza.
6. **Después de cada cambio:** crear una Pull Request con descripción clara de qué se modificó y por qué.
7. **Actualizar documentación antes de cada Pull Request.** Es un paso obligatorio, no opcional. Hacerlo siempre antes de crear la PR, aunque el cambio parezca pequeño.

   **CONTEXT.md — actualizar siempre:**
   - En "Lo que está completado y funcionando": marcar con ✅ cualquier item completado en esta sesión
   - En "Problemas resueltos": añadir fila a la tabla con formato `| Problema | Causa | Solución |` para cada bug corregido
   - En "Próximos pasos pendientes": eliminar los items completados y añadir los nuevos que hayan surgido
   - En "Estado actual": actualizar el párrafo de estado general si ha cambiado algo relevante
   - Al inicio del archivo: actualizar la fecha de "Última actualización"

   **RESUMEN_PERITIA.md — actualizar solo si aplica:**
   - Si se añade una nueva llamada a la IA: añadir fila a la tabla "Llamadas a la IA"
   - Si cambia una fórmula de cálculo: actualizar la sección "Lógica de negocio"
   - Si se añade un componente nuevo: actualizar la sección "Componentes base"
   - Si cambia el número de líneas de Peritia.jsx: actualizar el dato en "Arquitectura"
   - Si cambia el estado de un módulo: actualizar la tabla "Estado actual"

   **CLAUDE.md — actualizar solo si aplica:**
   - Si se añade una dependencia nueva a package.json: actualizar la tabla de stack técnico
   - Si cambia la estructura de archivos del repo: actualizar el árbol de archivos
   - Si se acuerda una nueva regla de desarrollo: añadirla a esta sección

---

## Workflow de deploy (Claude Code)

```
1. Leer CONTEXT.md para entender el estado actual
2. Leer el archivo afectado antes de modificarlo
3. Aplicar cambios en components/Peritia.jsx (y/o pages/api/claude.js si toca el proxy)
4. Verificar balance de llaves con el script de arriba
5. Actualizar documentación según regla 7 (OBLIGATORIO)
6. Crear Pull Request con descripción del cambio
7. Vercel auto-despliega al hacer merge a main (2-3 min)
```

---

## MCPs disponibles (en Claude Web)

- **Supabase MCP** — gestión BD, migraciones SQL, consultas
- **Vercel MCP** — deploy, logs, gestión del proyecto

Ambos conectados con la cuenta `poool.1717@gmail.com`.
