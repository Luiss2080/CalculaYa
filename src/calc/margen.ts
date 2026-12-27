/** Margen y precio de venta para comerciantes. Margen = ganancia / precio; recargo (markup) = ganancia / costo. */
import { centavos, dec, ErrorCalculo, type Dec, type Valor } from './decimal';
import { TASA_IVA } from './impuestos';

export type Analisis = { costo: Dec; precio: Dec; ganancia: Dec; margen: Dec; recargo: Dec };

function positivo(v: Valor, nombre: string): Dec {
  const x = dec(v);
  if (x.lte(0)) throw new ErrorCalculo(`${nombre} debe ser mayor que cero`);
  return x;
}

/** Con costo y precio: cuánto ganas y qué margen tienes. */
export function analizar(costo: Valor, precio: Valor): Analisis {
  const c = positivo(costo, 'El costo');
  const p = positivo(precio, 'El precio');
  const g = p.minus(c);
  return { costo: c, precio: p, ganancia: g, margen: g.div(p).times(100), recargo: g.div(c).times(100) };
}

/** Precio para ganar un margen sobre el precio de venta (30 % de margen con costo 70 → precio 100). */
export function precioPorMargen(costo: Valor, margen: Valor): Analisis {
  const m = dec(margen);
  if (m.isNegative() || m.gte(100)) throw new ErrorCalculo('El margen va de 0 % a menos de 100 %');
  const c = positivo(costo, 'El costo');
  return analizar(c, centavos(c.div(dec(1).minus(m.div(100)))));
}

/** Precio con un recargo sobre el costo (costo 70 + 30 % = 91). */
export function precioPorRecargo(costo: Valor, recargo: Valor): Analisis {
  const r = dec(recargo);
  if (r.isNegative()) throw new ErrorCalculo('El recargo no puede ser negativo');
  const c = positivo(costo, 'El costo');
  return analizar(c, centavos(c.times(dec(1).plus(r.div(100)))));
}

/** Si vendes con factura, el IVA sale del precio: este es el precio con IVA que deja el mismo neto. */
export const precioConFactura = (precioSinIva: Valor): Dec => centavos(dec(precioSinIva).div(dec(1).minus(TASA_IVA)));

/** Unidades que hay que vender para cubrir un gasto fijo (punto de equilibrio), redondeado hacia arriba. */
export function puntoEquilibrio(gastoFijo: Valor, costo: Valor, precio: Valor): Dec {
  const g = dec(precio).minus(costo);
  if (g.lte(0)) throw new ErrorCalculo('El precio debe ser mayor que el costo');
  return dec(gastoFijo).div(g).ceil();
}
