/**
 * Préstamos: sistema francés (cuota fija) y alemán (amortización fija), con tabla de amortización.
 * La tasa es nominal anual; se divide entre los pagos del año. Cada cuota se redondea a centavos
 * y la última corrige la diferencia para que el saldo termine exactamente en cero.
 */
import { centavos, D, dec, ErrorCalculo, type Dec, type Valor } from './decimal';

export type Sistema = 'frances' | 'aleman';
export type Frecuencia = 'mensual' | 'trimestral' | 'semestral' | 'anual';
export const PAGOS_POR_ANO: Record<Frecuencia, number> = { mensual: 12, trimestral: 4, semestral: 2, anual: 1 };

export type Fila = { numero: number; cuota: Dec; interes: Dec; capital: Dec; saldo: Dec };
export type Plan = { cuotaInicial: Dec; filas: Fila[]; totalPagado: Dec; totalInteres: Dec; tasaPeriodo: Dec };

export type DatosPrestamo = { monto: Valor; tasaAnual: Valor; pagos: number; sistema?: Sistema; frecuencia?: Frecuencia };

export function validarPrestamo(d: DatosPrestamo): void {
  if (dec(d.monto).lte(0)) throw new ErrorCalculo('El monto debe ser mayor que cero');
  if (dec(d.tasaAnual).isNegative() || dec(d.tasaAnual).gt(200)) throw new ErrorCalculo('La tasa va de 0 % a 200 % al año');
  if (!Number.isInteger(d.pagos) || d.pagos < 1 || d.pagos > 600) throw new ErrorCalculo('El plazo va de 1 a 600 cuotas');
}

/** Cuota fija del sistema francés: P·i / (1 − (1+i)^−n). Con tasa 0 es P / n. */
export function cuotaFrancesa(monto: Valor, tasaPeriodo: Valor, pagos: number): Dec {
  const i = dec(tasaPeriodo);
  if (i.isZero()) return dec(monto).div(pagos);
  return dec(monto).times(i).div(dec(1).minus(i.plus(1).pow(-pagos)));
}

export function planDePagos(d: DatosPrestamo): Plan {
  validarPrestamo(d);
  const sistema = d.sistema ?? 'frances';
  const i = dec(d.tasaAnual).div(100).div(PAGOS_POR_ANO[d.frecuencia ?? 'mensual']);
  const monto = dec(d.monto);
  const fija = centavos(cuotaFrancesa(monto, i, d.pagos));
  const amortFija = centavos(monto.div(d.pagos));
  let saldo = monto;
  const filas: Fila[] = [];
  for (let n = 1; n <= d.pagos; n++) {
    const interes = centavos(saldo.times(i));
    let capital = sistema === 'frances' ? fija.minus(interes) : amortFija;
    if (n === d.pagos || capital.gt(saldo)) capital = saldo;
    saldo = saldo.minus(capital);
    filas.push({ numero: n, cuota: capital.plus(interes), interes, capital, saldo });
  }
  const totalPagado = filas.reduce((s, f) => s.plus(f.cuota), new D(0));
  return { cuotaInicial: filas[0].cuota, filas, totalPagado, totalInteres: totalPagado.minus(monto), tasaPeriodo: i };
}

/** Tasa efectiva anual equivalente: (1 + i)^m − 1, en porcentaje. */
export function tasaEfectivaAnual(tasaAnual: Valor, frecuencia: Frecuencia = 'mensual'): Dec {
  const m = PAGOS_POR_ANO[frecuencia];
  return dec(tasaAnual).div(100).div(m).plus(1).pow(m).minus(1).times(100);
}

/** Cuánto te pueden prestar si puedes pagar una cuota fija (sistema francés). */
export function montoPosible(cuota: Valor, tasaAnual: Valor, pagos: number, frecuencia: Frecuencia = 'mensual'): Dec {
  const i = dec(tasaAnual).div(100).div(PAGOS_POR_ANO[frecuencia]);
  if (i.isZero()) return centavos(dec(cuota).times(pagos));
  return centavos(dec(cuota).times(dec(1).minus(i.plus(1).pow(-pagos))).div(i));
}
