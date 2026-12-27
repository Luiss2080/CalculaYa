/**
 * Conversor de monedas con tipos de cambio que escribe la persona (no hay cotizaciones en vivo).
 * Cada tasa dice cuántos bolivianos vale una unidad de esa moneda.
 */
import { dec, ErrorCalculo, type Dec, type Valor } from './decimal';

export type Tasa = { codigo: string; nombre: string; simbolo: string; bs: string; actualizado: string | null };

/** El boliviano siempre está y vale 1. */
export const BOLIVIANO: Tasa = { codigo: 'BOB', nombre: 'Boliviano', simbolo: 'Bs', bs: '1', actualizado: null };

/**
 * Monedas sugeridas al crear la cuenta. Los valores son solo de ejemplo para empezar:
 * la app pide actualizarlos con la cotización que tú uses (banco, casa de cambio).
 */
export const TASAS_SUGERIDAS: Omit<Tasa, 'actualizado'>[] = [
  { codigo: 'USD', nombre: 'Dólar estadounidense', simbolo: '$', bs: '6.96' },
  { codigo: 'EUR', nombre: 'Euro', simbolo: '€', bs: '7.5' },
  { codigo: 'BRL', nombre: 'Real brasileño', simbolo: 'R$', bs: '1.25' },
  { codigo: 'ARS', nombre: 'Peso argentino', simbolo: '$', bs: '0.006' },
  { codigo: 'PEN', nombre: 'Sol peruano', simbolo: 'S/', bs: '1.9' },
  { codigo: 'CLP', nombre: 'Peso chileno', simbolo: '$', bs: '0.0072' },
];

export function validarTasa(bsPorUnidad: Valor): Dec {
  const t = dec(bsPorUnidad);
  if (t.lte(0)) throw new ErrorCalculo('El tipo de cambio debe ser mayor que cero');
  return t;
}

export function validarCodigo(codigo: string): string {
  const c = codigo.trim().toUpperCase();
  if (!/^[A-Z]{3}$/.test(c)) throw new ErrorCalculo('El código son 3 letras, por ejemplo USD');
  return c;
}

/** Convierte pasando por bolivianos: monto · (Bs de «de») / (Bs de «a»). */
export function convertir(monto: Valor, de: Pick<Tasa, 'bs'>, a: Pick<Tasa, 'bs'>): Dec {
  return dec(monto).times(validarTasa(de.bs)).div(validarTasa(a.bs));
}

/** Tasa cruzada: cuántas unidades de «a» vale 1 de «de». */
export const cruzada = (de: Pick<Tasa, 'bs'>, a: Pick<Tasa, 'bs'>): Dec => convertir(1, de, a);

/** Diferencia de un cambio con dos tasas (compra y venta): cuánto pierdes o ganas en Bs. */
export function spread(monto: Valor, compra: Valor, venta: Valor): Dec {
  return dec(monto).times(dec(venta).minus(compra));
}
