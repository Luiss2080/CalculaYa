/** Ahorro con interés compuesto y depósitos periódicos (al final de cada periodo). */
import { centavos, D, dec, ErrorCalculo, type Dec, type Valor } from './decimal';

export type Capitalizacion = 'mensual' | 'trimestral' | 'anual';
export const PERIODOS: Record<Capitalizacion, number> = { mensual: 12, trimestral: 4, anual: 1 };

export type FilaAhorro = { ano: number; aportado: Dec; interes: Dec; saldo: Dec };
export type Proyeccion = { final: Dec; aportado: Dec; interes: Dec; filas: FilaAhorro[] };

export type DatosAhorro = { inicial: Valor; deposito: Valor; tasaAnual: Valor; anos: number; capitalizacion?: Capitalizacion };

function validar(d: DatosAhorro): void {
  if (dec(d.inicial).isNegative() || dec(d.deposito).isNegative()) throw new ErrorCalculo('Los montos no pueden ser negativos');
  if (dec(d.tasaAnual).isNegative() || dec(d.tasaAnual).gt(100)) throw new ErrorCalculo('La tasa va de 0 % a 100 % al año');
  if (!Number.isInteger(d.anos) || d.anos < 1 || d.anos > 60) throw new ErrorCalculo('El plazo va de 1 a 60 años');
}

/** Proyección año por año. El depósito se hace en cada periodo de capitalización. */
export function proyectar(d: DatosAhorro): Proyeccion {
  validar(d);
  const m = PERIODOS[d.capitalizacion ?? 'mensual'];
  const i = dec(d.tasaAnual).div(100).div(m);
  let saldo = dec(d.inicial);
  let aportado = dec(d.inicial);
  const filas: FilaAhorro[] = [];
  for (let ano = 1; ano <= d.anos; ano++) {
    for (let p = 0; p < m; p++) {
      saldo = saldo.plus(saldo.times(i)).plus(d.deposito);
      aportado = aportado.plus(d.deposito);
    }
    filas.push({ ano, aportado, interes: centavos(saldo.minus(aportado)), saldo: centavos(saldo) });
  }
  const final = centavos(saldo);
  return { final, aportado, interes: final.minus(aportado), filas };
}

/** Depósito por periodo para llegar a una meta: (meta − inicial·(1+i)^n) · i / ((1+i)^n − 1). */
export function depositoParaMeta(meta: Valor, inicial: Valor, tasaAnual: Valor, anos: number, capitalizacion: Capitalizacion = 'mensual'): Dec {
  validar({ inicial, deposito: 0, tasaAnual, anos, capitalizacion });
  const m = PERIODOS[capitalizacion];
  const n = anos * m;
  const i = dec(tasaAnual).div(100).div(m);
  const crece = i.plus(1).pow(n);
  const falta = dec(meta).minus(dec(inicial).times(crece));
  if (falta.lte(0)) return new D(0);
  return centavos(i.isZero() ? falta.div(n) : falta.times(i).div(crece.minus(1)));
}

/** Años para duplicar con la regla del 72 (aproximada) y el cálculo exacto ln 2 / ln(1+i). */
export function anosParaDuplicar(tasaAnual: Valor): { regla72: Dec; exacto: Dec } {
  const t = dec(tasaAnual);
  if (t.lte(0)) throw new ErrorCalculo('La tasa debe ser mayor que cero');
  return { regla72: new D(72).div(t), exacto: D.ln(2).div(D.ln(t.div(100).plus(1))) };
}
