import { leerNumero, type Dec } from '../../calc/decimal';

export type Salida<T> = { datos: T | null; error: string | null };

/** Lee los campos y corre el cálculo: sin datos completos no hay resultado ni error; si falla, el mensaje. */
export function calcular<T>(textos: string[], fn: (...v: Dec[]) => T): Salida<T> {
  const valores = textos.map((t) => leerNumero(t));
  if (textos.some((t) => !t.trim())) return { datos: null, error: null };
  if (valores.some((v) => !v)) return { datos: null, error: 'Revisa los números: usa solo dígitos y una coma decimal' };
  try {
    return { datos: fn(...(valores as Dec[])), error: null };
  } catch (e) {
    return { datos: null, error: e instanceof Error ? e.message : 'No se pudo calcular' };
  }
}
