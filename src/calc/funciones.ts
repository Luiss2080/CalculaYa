/** Funciones de la calculadora científica con 34 dígitos (decimal.js). */
import { D, dec, ErrorCalculo, finito, type Dec } from './decimal';
import type { Funcion } from './tokens';

export type Angulo = 'grados' | 'radianes';

const PI = () => D.acos(-1);
/** Lo que queda por debajo de esto tras un seno o coseno es ruido de redondeo (sin 180° = 0). */
const RUIDO = new D('1e-30');
const limpio = (v: Dec) => (v.abs().lt(RUIDO) ? new D(0) : v);

/** Ángulos exactos en grados (0, 90, 180, 270) para que sin y cos den 0 o 1 sin ruido. */
function exactoEnGrados(f: 'sin' | 'cos' | 'tan', grados: Dec): Dec | null {
  const g = grados.mod(360).plus(360).mod(360);
  if (!g.mod(90).isZero()) return null;
  const cuarto = g.div(90).toNumber();
  const seno = [0, 1, 0, -1][cuarto];
  const coseno = [1, 0, -1, 0][cuarto];
  if (f === 'sin') return new D(seno);
  if (f === 'cos') return new D(coseno);
  if (coseno === 0) throw new ErrorCalculo('La tangente no existe en ese ángulo');
  return new D(0);
}

const aRadianes = (v: Dec, a: Angulo) => (a === 'grados' ? v.times(PI()).div(180) : v);
const deRadianes = (v: Dec, a: Angulo) => (a === 'grados' ? v.times(180).div(PI()) : v);

export function aplicarFuncion(f: Funcion, x: Dec, angulo: Angulo): Dec {
  switch (f) {
    case 'sin':
    case 'cos':
    case 'tan': {
      const exacto = angulo === 'grados' ? exactoEnGrados(f, x) : null;
      if (exacto) return exacto;
      const r = aRadianes(x, angulo);
      return limpio(f === 'sin' ? D.sin(r) : f === 'cos' ? D.cos(r) : D.tan(r));
    }
    case 'asin':
    case 'acos':
      if (x.abs().gt(1)) throw new ErrorCalculo('El valor debe estar entre −1 y 1');
      return deRadianes(f === 'asin' ? D.asin(x) : D.acos(x), angulo);
    case 'atan':
      return deRadianes(D.atan(x), angulo);
    case 'ln':
    case 'log':
      if (x.lte(0)) throw new ErrorCalculo('El logaritmo necesita un número mayor que cero');
      return f === 'ln' ? D.ln(x) : D.log10(x);
    case 'sqrt':
      if (x.isNegative()) throw new ErrorCalculo('No hay raíz cuadrada real de un número negativo');
      return D.sqrt(x);
    case 'cbrt':
      return D.cbrt(x);
    case 'abs':
      return x.abs();
    case 'exp':
      return finito(D.exp(x));
  }
}

/** Factorial exacto de enteros de 0 a 1000. */
export function factorial(valor: Dec | number): Dec {
  const n = dec(valor);
  if (!n.isInteger() || n.isNegative()) throw new ErrorCalculo('El factorial es solo para enteros desde 0');
  if (n.gt(1000)) throw new ErrorCalculo('Número demasiado grande para el factorial');
  let r = new D(1);
  for (let i = 2; i <= n.toNumber(); i++) r = r.times(i);
  return r;
}
