/** Propina y cuenta dividida entre varias personas. */
import { centavos, dec, ErrorCalculo, type Dec, type Valor } from './decimal';

export type Redondeo = 'ninguno' | 'medio' | 'entero';

export type Cuenta = { consumo: Dec; propina: Dec; total: Dec; porPersona: Dec; totalRedondeado: Dec; sobrante: Dec };

/** Redondea hacia arriba a 50 centavos o a 1 Bs (para no andar con monedas chicas). */
export function redondearArriba(v: Valor, modo: Redondeo): Dec {
  const x = dec(v);
  if (modo === 'medio') return x.div('0.5').ceil().times('0.5');
  if (modo === 'entero') return x.ceil();
  return centavos(x);
}

export function dividirCuenta(consumo: Valor, porcentajePropina: Valor, personas: number, redondeo: Redondeo = 'ninguno'): Cuenta {
  const c = dec(consumo);
  if (c.isNegative()) throw new ErrorCalculo('El consumo no puede ser negativo');
  if (!Number.isInteger(personas) || personas < 1) throw new ErrorCalculo('Debe haber al menos 1 persona');
  const p = dec(porcentajePropina);
  if (p.isNegative() || p.gt(100)) throw new ErrorCalculo('La propina va de 0 % a 100 %');
  const propina = centavos(c.times(p).div(100));
  const total = c.plus(propina);
  const porPersona = redondearArriba(total.div(personas), redondeo);
  const totalRedondeado = porPersona.times(personas);
  return { consumo: c, propina, total, porPersona, totalRedondeado, sobrante: totalRedondeado.minus(total) };
}

/** Reparto exacto en centavos: los centavos que sobran van a las primeras personas (suma igual al total). */
export function repartoExacto(total: Valor, personas: number): Dec[] {
  if (!Number.isInteger(personas) || personas < 1) throw new ErrorCalculo('Debe haber al menos 1 persona');
  const enCentavos = centavos(total).times(100);
  const base = enCentavos.divToInt(personas);
  const resto = enCentavos.minus(base.times(personas)).toNumber();
  return Array.from({ length: personas }, (_, i) => base.plus(i < resto ? 1 : 0).div(100));
}
