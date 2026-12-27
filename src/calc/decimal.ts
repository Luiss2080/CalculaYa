/**
 * Aritmética decimal exacta de CalculaYa (decimal.js). Es el equivalente de la versión Java:
 * 34 dígitos internos (como MathContext.DECIMAL128) y el resto con el signo del dividendo.
 */
import DecimalBase from 'decimal.js';

/** Constructor propio: no cambia la configuración global de decimal.js. */
export const D = DecimalBase.clone({ precision: 34, rounding: DecimalBase.ROUND_HALF_UP, modulo: DecimalBase.ROUND_DOWN, toExpNeg: -40, toExpPos: 40 });
export type Dec = InstanceType<typeof D>;
export type Valor = Dec | number | string;

/** Error de cálculo con un mensaje para la pantalla («División por cero»…). */
export class ErrorCalculo extends Error {
  constructor(mensaje: string) {
    super(mensaje);
    this.name = 'ErrorCalculo';
  }
}

export const dec = (v: Valor): Dec => (v instanceof D ? v : new D(v));

/** Cifras significativas que se muestran (igual que la versión Java). */
export const CIFRAS = 15;

/** Comprueba que el resultado sea un número finito; si no, lanza «Resultado fuera de rango». */
export function finito(v: Dec): Dec {
  if (!v.isFinite()) throw new ErrorCalculo(v.isNaN() ? 'Resultado indefinido' : 'Resultado fuera de rango');
  return v;
}

/**
 * Resultado a texto: 15 cifras significativas, sin ceros sobrantes y en notación científica
 * fuera del exponente −7 a 15 (RF3 y RF4 de la especificación original).
 */
export function formatear(valor: Valor): string {
  const v = dec(valor).toSignificantDigits(CIFRAS);
  if (v.isZero()) return '0';
  const exponente = v.e;
  if (exponente >= -7 && exponente <= 15) return v.toFixed();
  const [mantisa, exp] = v.toExponential().split('e');
  return `${mantisa}E${exp.startsWith('+') ? exp.slice(1) : exp}`;
}

/** Lee un número escrito por la persona: acepta coma o punto decimal y espacios. Devuelve null si no es válido. */
export function leerNumero(texto: string): Dec | null {
  const limpio = texto.trim().replace(/\s/g, '');
  if (!limpio) return null;
  let normal = limpio;
  if (limpio.includes(',') && limpio.includes('.')) {
    // El último separador es el decimal: «1.234,5» y «1,234.5».
    normal = limpio.lastIndexOf(',') > limpio.lastIndexOf('.') ? limpio.replace(/\./g, '').replace(',', '.') : limpio.replace(/,/g, '');
  } else if (limpio.includes(',')) {
    normal = limpio.replace(',', '.');
  }
  if (!/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(normal)) return null;
  return new D(normal);
}

/** Redondea a centavos (2 decimales, mitad hacia arriba), como se cobra en Bs. */
export const centavos = (v: Valor): Dec => dec(v).toDecimalPlaces(2, D.ROUND_HALF_UP);

/** Número con miles y 2 decimales: «1.234,50» (coma) o «1,234.50» (punto). */
export function conMiles(valor: Valor, decimales = 2, separador: 'coma' | 'punto' = 'coma'): string {
  const v = dec(valor).toDecimalPlaces(decimales, D.ROUND_HALF_UP);
  const negativo = v.isNegative() && !v.isZero();
  const [entera, frac] = v.abs().toFixed(decimales).split('.');
  const miles = separador === 'coma' ? '.' : ',';
  const dec_ = separador === 'coma' ? ',' : '.';
  const conPuntos = entera.replace(/\B(?=(\d{3})+(?!\d))/g, miles);
  return `${negativo ? '-' : ''}${conPuntos}${frac ? dec_ + frac : ''}`;
}

/** Monto en bolivianos: «Bs 1.234,50». */
export const bs = (valor: Valor, separador: 'coma' | 'punto' = 'coma') => `Bs ${conMiles(valor, 2, separador)}`;
