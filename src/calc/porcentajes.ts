/** Porcentajes y descuentos con decimales exactos. */
import { dec, ErrorCalculo, type Dec, type Valor } from './decimal';
import { dividir } from './operaciones';

const cien = 100;

/** ¿Cuánto es el p % de x? */
export const porcentajeDe = (p: Valor, x: Valor): Dec => dec(x).times(p).div(cien);

/** ¿Qué porcentaje es a de b? */
export function queParte(a: Valor, b: Valor): Dec {
  if (dec(b).isZero()) throw new ErrorCalculo('El total no puede ser cero');
  return dec(a).div(b).times(cien);
}

/** Variación porcentual de «antes» a «después» (positiva si sube). */
export function variacion(antes: Valor, despues: Valor): Dec {
  if (dec(antes).isZero()) throw new ErrorCalculo('El valor inicial no puede ser cero');
  return dec(despues).minus(antes).div(antes).times(cien);
}

/** Aumenta x en p %. */
export const aumentar = (x: Valor, p: Valor): Dec => dec(x).plus(porcentajeDe(p, x));
/** Disminuye x en p %. */
export const disminuir = (x: Valor, p: Valor): Dec => dec(x).minus(porcentajeDe(p, x));

/** Valor original antes de un aumento de p % (si hoy cuesta 115 tras subir 15 %, antes costaba 100). */
export const antesDelAumento = (final: Valor, p: Valor): Dec => dividir(final, dec(cien).plus(p).div(cien));

export type Descuento = { precio: Dec; ahorro: Dec; final: Dec; porcentajeTotal: Dec };

/**
 * Descuento simple o encadenado (20 % + 10 % no es 30 %: es 28 %).
 * Cada porcentaje debe estar entre 0 y 100.
 */
export function descuento(precio: Valor, porcentajes: Valor[]): Descuento {
  const p = dec(precio);
  if (p.isNegative()) throw new ErrorCalculo('El precio no puede ser negativo');
  let final = p;
  for (const d of porcentajes) {
    const x = dec(d);
    if (x.isNegative() || x.gt(cien)) throw new ErrorCalculo('Cada descuento va de 0 % a 100 %');
    final = disminuir(final, x);
  }
  const ahorro = p.minus(final);
  return { precio: p, ahorro, final, porcentajeTotal: p.isZero() ? dec(0) : ahorro.div(p).times(cien) };
}

/** Porcentaje de descuento que se aplicó: de «antes» a «ahora». */
export function descuentoAplicado(antes: Valor, ahora: Valor): Dec {
  if (dec(antes).lte(0)) throw new ErrorCalculo('El precio anterior debe ser mayor que cero');
  return dec(antes).minus(ahora).div(antes).times(cien);
}
