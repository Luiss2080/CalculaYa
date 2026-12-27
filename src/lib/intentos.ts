/** Límite de intentos al iniciar sesión: tras varios fallos seguidos hay que esperar un rato. */
export const MAX_INTENTOS = 5;
export const ESPERA_MS = 30_000;

export type Intentos = { fallos: number; bloqueadoHasta: number | null };
export const SIN_INTENTOS: Intentos = { fallos: 0, bloqueadoHasta: null };

/** Suma un fallo; al llegar al máximo bloquea por ESPERA_MS y vuelve a contar desde cero. */
export function registrarFallo(i: Intentos, ahora: number): Intentos {
  const fallos = i.fallos + 1;
  return fallos >= MAX_INTENTOS ? { fallos: 0, bloqueadoHasta: ahora + ESPERA_MS } : { fallos, bloqueadoHasta: i.bloqueadoHasta };
}

/** Segundos que faltan para poder intentar otra vez (0 si ya se puede). */
export function segundosDeEspera(i: Intentos, ahora: number): number {
  return i.bloqueadoHasta && i.bloqueadoHasta > ahora ? Math.ceil((i.bloqueadoHasta - ahora) / 1000) : 0;
}

export const mensajeEspera = (segundos: number) => `Demasiados intentos. Espera ${segundos} ${segundos === 1 ? 'segundo' : 'segundos'} y vuelve a probar.`;
