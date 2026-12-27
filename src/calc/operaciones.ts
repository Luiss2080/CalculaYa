/** Las 6 operaciones de dos operandos de la versión Java (Operaciones.java), con las mismas reglas. */
import { D, dec, ErrorCalculo, finito, type Dec, type Valor } from './decimal';

/** Exponente entero máximo que se calcula de forma exacta. */
export const EXPONENTE_ENTERO_MAX = 999;

export type Operacion = 'sumar' | 'restar' | 'multiplicar' | 'dividir' | 'modulo' | 'potencia';

export const OPERACIONES: { clave: Operacion; simbolo: string; nombre: string }[] = [
  { clave: 'sumar', simbolo: '+', nombre: 'Suma' },
  { clave: 'restar', simbolo: '−', nombre: 'Resta' },
  { clave: 'multiplicar', simbolo: '×', nombre: 'Multiplicación' },
  { clave: 'dividir', simbolo: '÷', nombre: 'División' },
  { clave: 'modulo', simbolo: 'mod', nombre: 'Módulo (resto)' },
  { clave: 'potencia', simbolo: '^', nombre: 'Potencia' },
];

export function dividir(a: Valor, b: Valor): Dec {
  if (dec(b).isZero()) throw new ErrorCalculo('División por cero');
  return dec(a).div(b);
}

/** Resto con el signo del dividendo (−7 mod 3 = −1). */
export function modulo(a: Valor, b: Valor): Dec {
  if (dec(b).isZero()) throw new ErrorCalculo('Módulo por cero');
  return dec(a).mod(b);
}

/**
 * Potencia: exponentes enteros con |n| ≤ 999 son exactos; el resto usa coma flotante
 * (precisión de double), como en la versión Java.
 */
export function potencia(base: Valor, exponente: Valor): Dec {
  const b = dec(base);
  const n = dec(exponente);
  if (n.isInteger() && n.abs().lte(EXPONENTE_ENTERO_MAX)) {
    if (n.isNegative() && b.isZero()) throw new ErrorCalculo('Cero elevado a exponente negativo');
    return finito(b.pow(n));
  }
  const r = Math.pow(b.toNumber(), n.toNumber());
  if (Number.isNaN(r) || !Number.isFinite(r)) throw new ErrorCalculo('Resultado indefinido o fuera de rango');
  return new D(r).toSignificantDigits(16);
}

export function operar(op: Operacion, a: Valor, b: Valor): Dec {
  switch (op) {
    case 'sumar':
      return dec(a).plus(b);
    case 'restar':
      return dec(a).minus(b);
    case 'multiplicar':
      return dec(a).times(b);
    case 'dividir':
      return dividir(a, b);
    case 'modulo':
      return modulo(a, b);
    case 'potencia':
      return potencia(a, b);
  }
}
