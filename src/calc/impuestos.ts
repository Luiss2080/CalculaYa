/**
 * Impuestos de Bolivia para el día a día (referencial, no reemplaza a tu contador):
 * - IVA 13 %: va incluido en el precio facturado. En un precio de 113 el IVA no es 13: es 13 % de 113 = 14,69.
 * - IT 3 %: impuesto a las transacciones, sobre el total facturado (lo paga quien vende).
 */
import { centavos, dec, ErrorCalculo, type Dec, type Valor } from './decimal';

export const TASA_IVA = dec('0.13');
export const TASA_IT = dec('0.03');

export type Desglose = {
  /** Precio facturado (con IVA incluido). */
  total: Dec;
  /** Parte del total que es IVA (13 % del total). */
  iva: Dec;
  /** Precio sin el IVA. */
  neto: Dec;
  /** IT del 3 % sobre el total, si se pidió. */
  it: Dec;
  /** Lo que le queda a quien vende tras IVA e IT. */
  queda: Dec;
};

function validar(v: Valor): Dec {
  const x = dec(v);
  if (x.isNegative()) throw new ErrorCalculo('El monto no puede ser negativo');
  return x;
}

/** Desglosa un precio que ya incluye IVA (lo que dice la factura). */
export function desglosarConIva(total: Valor, conIt = false): Desglose {
  const t = validar(total);
  const iva = centavos(t.times(TASA_IVA));
  const it = conIt ? centavos(t.times(TASA_IT)) : dec(0);
  return { total: t, iva, neto: t.minus(iva), it, queda: t.minus(iva).minus(it) };
}

/** Desde un precio sin IVA: cuánto hay que facturar para que, quitando el 13 %, quede ese neto. */
export function agregarIva(neto: Valor, conIt = false): Desglose {
  const n = validar(neto);
  const total = centavos(n.div(dec(1).minus(TASA_IVA)));
  return desglosarConIva(total, conIt);
}

/**
 * Cuánto facturar para recibir un monto limpio después de IVA (13 %) e IT (3 %):
 * total = limpio / (1 − 0,16). Útil para cobrar un servicio con factura.
 */
export function facturarParaRecibir(limpio: Valor): Desglose {
  const l = validar(limpio);
  const total = centavos(l.div(dec(1).minus(TASA_IVA).minus(TASA_IT)));
  return desglosarConIva(total, true);
}

/** Crédito fiscal de tus compras con factura: 13 % del total facturado. */
export const creditoFiscal = (compras: Valor): Dec => centavos(validar(compras).times(TASA_IVA));
