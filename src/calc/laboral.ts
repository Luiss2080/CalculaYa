/**
 * Beneficios sociales de Bolivia, cálculo básico y referencial (no reemplaza a un abogado ni al
 * Ministerio de Trabajo): aguinaldo, indemnización por tiempo de servicio, desahucio y vacaciones.
 * Base: promedio de los 3 últimos sueldos; meses de 30 días.
 */
import { centavos, D, dec, ErrorCalculo, type Dec, type Valor } from './decimal';
import { leerFecha, tiempoEntre, type Tiempo } from './fechas';

/** Sueldo base: promedio de los sueldos que se den (normalmente los 3 últimos). */
export function promedio(sueldos: Valor[]): Dec {
  const validos = sueldos.map(dec).filter((s) => !s.isZero());
  if (!validos.length) throw new ErrorCalculo('Escribe al menos un sueldo');
  if (validos.some((s) => s.isNegative())) throw new ErrorCalculo('Los sueldos no pueden ser negativos');
  return validos.reduce((a, b) => a.plus(b), new D(0)).div(validos.length);
}

/** Meses (con fracción de días /30) de un tiempo. */
export const mesesDe = (t: Tiempo): Dec => new D(t.anos * 12 + t.meses).plus(new D(t.dias).div(30));

/**
 * Aguinaldo de Navidad: un sueldo por año, o duodécimas por los meses trabajados en el año.
 * Corresponde desde 3 meses trabajados.
 */
export function aguinaldo(sueldo: Valor, mesesTrabajados: Valor): Dec {
  const m = dec(mesesTrabajados);
  if (m.isNegative() || m.gt(12)) throw new ErrorCalculo('Los meses del año van de 0 a 12');
  if (m.lt(3)) return new D(0);
  return centavos(dec(sueldo).times(m).div(12));
}

/** Días de vacación por año según la antigüedad (Ley General del Trabajo). */
export function diasVacacion(anosDeServicio: number): number {
  if (anosDeServicio < 1) return 0;
  if (anosDeServicio < 5) return 15;
  if (anosDeServicio < 10) return 20;
  return 30;
}

export type Motivo = 'retiro' | 'despido';
export type DatosFiniquito = { sueldos: Valor[]; ingreso: string; retiro: string; motivo: Motivo; diasVacacionPendientes: Valor; conPreaviso?: boolean };
export type Concepto = { clave: string; nombre: string; detalle: string; monto: Dec };
export type Finiquito = { sueldo: Dec; antiguedad: Tiempo; conceptos: Concepto[]; total: Dec };

export function finiquito(d: DatosFiniquito): Finiquito {
  const sueldo = promedio(d.sueldos);
  const antiguedad = tiempoEntre(d.ingreso, d.retiro);
  const meses = mesesDe(antiguedad);
  if (meses.lt(3)) throw new ErrorCalculo('Con menos de 90 días trabajados no corresponde indemnización');
  const conceptos: Concepto[] = [];
  // Indemnización: un sueldo por año y la parte proporcional de los meses y días.
  conceptos.push({ clave: 'indemnizacion', nombre: 'Indemnización por tiempo de servicio', detalle: `${meses.div(12).toDecimalPlaces(2).toFixed(2)} años × sueldo`, monto: centavos(sueldo.times(meses).div(12)) });
  if (d.motivo === 'despido' && !d.conPreaviso) {
    conceptos.push({ clave: 'desahucio', nombre: 'Desahucio', detalle: '3 sueldos por despido sin preaviso', monto: centavos(sueldo.times(3)) });
  }
  // Aguinaldo proporcional del año del retiro.
  const inicioAno = `${leerFecha(d.retiro).getUTCFullYear()}-01-01`;
  const desde = d.ingreso > inicioAno ? d.ingreso : inicioAno;
  const mesesAno = mesesDe(tiempoEntre(desde, d.retiro));
  const ag = aguinaldo(sueldo, D.min(mesesAno, 12));
  if (!ag.isZero()) conceptos.push({ clave: 'aguinaldo', nombre: 'Aguinaldo proporcional', detalle: `${mesesAno.toDecimalPlaces(1).toFixed(1)} meses del año`, monto: ag });
  const vac = dec(d.diasVacacionPendientes);
  if (vac.isNegative()) throw new ErrorCalculo('Los días de vacación no pueden ser negativos');
  if (!vac.isZero()) conceptos.push({ clave: 'vacaciones', nombre: 'Vacaciones no tomadas', detalle: `${vac.toFixed()} días × sueldo / 30`, monto: centavos(sueldo.div(30).times(vac)) });
  const total = conceptos.reduce((s, c) => s.plus(c.monto), new D(0));
  return { sueldo, antiguedad, conceptos, total };
}
