// ─────────────────────────────────────────────────────────────────────────────
// Sesión guardada en el navegador (DT-03, mitad "persistencia")
//
// Capa de dominio pura: sin React ni fetch. Se prueba en tests/sesionGuardada.test.js.
//
// Antes, recargar la página borraba la sesión y había que volver a entrar. Ahora
// se guarda en el navegador SOLO el "refresh token" (la llave de renovación),
// nunca la contraseña ni el token de acceso, que caduca a la hora. Al abrir la
// página se canjea esa llave por una sesión nueva. Supabase rota la llave en
// cada renovación, así que hay que guardar la nueva cada vez.
//
// El almacén (`storage`) se inyecta: localStorage en el navegador, un objeto
// simulado en los tests. Si el navegador no deja usarlo (modo privado, políticas
// de cookies), todo falla en silencio y la app funciona como antes: sin recordar.
// ─────────────────────────────────────────────────────────────────────────────

// La clave lleva la base de datos de destino: producción y test no comparten sesión.
export const claveSesion = (sbUrl) => `peritia.sesion:${sbUrl || ""}`;

// Devuelve el refresh token guardado, o null.
export function leerSesionGuardada(storage, sbUrl) {
  try {
    const raw = storage?.getItem(claveSesion(sbUrl));
    if (!raw) return null;
    const rt = JSON.parse(raw)?.rt;
    return typeof rt === "string" && rt ? rt : null;
  } catch { return null; }
}

export function guardarSesion(storage, sbUrl, refreshToken) {
  if (!refreshToken || !storage) return false;
  try { storage?.setItem(claveSesion(sbUrl), JSON.stringify({ rt: refreshToken })); return true; }
  catch { return false; }
}

export function borrarSesionGuardada(storage, sbUrl) {
  try { storage?.removeItem(claveSesion(sbUrl)); } catch { /* sin almacén: nada que borrar */ }
}

// Canjea la llave guardada por una sesión nueva.
//   - `refrescar(rt)`: llamada a Supabase; devuelve su respuesta JSON o lanza si no hay red.
//   - `entrar(user, token, sesion)`: la entrada normal de la app; devuelve un texto si
//     la cuenta está desactivada o null si todo va bien.
// Resultado:
//   "ok"        sesión restaurada
//   "sin-sesion" no había nada guardado
//   "caducada"  la llave ya no vale (o la cuenta está bloqueada): se borra
//   "sin-red"   no se pudo comprobar: la llave se CONSERVA para el próximo intento
export async function restaurarSesion({ storage, sbUrl, refrescar, entrar }) {
  const rt = leerSesionGuardada(storage, sbUrl);
  if (!rt) return "sin-sesion";
  let res;
  try { res = await refrescar(rt); }
  catch { return "sin-red"; }
  if (!res || res.error || res.error_code || !res.access_token || !res.user) {
    // Respuesta de Supabase que rechaza la llave → fuera. Sin respuesta útil
    // (p. ej. un fallo del servidor sin cuerpo reconocible) → no se borra.
    if (res && (res.error || res.error_code || res.msg)) {
      borrarSesionGuardada(storage, sbUrl);
      return "caducada";
    }
    return "sin-red";
  }
  // Se guarda ya la llave nueva: la antigua quedó inutilizada al canjearla.
  guardarSesion(storage, sbUrl, res.refresh_token);
  const aviso = await entrar(res.user, res.access_token, res);
  if (aviso) { borrarSesionGuardada(storage, sbUrl); return "caducada"; }
  return "ok";
}
