import { dec, type Valor } from '../decimal';

/** Dos decimales con punto, para comparar en las pruebas. */
export const bs = (v: Valor) => dec(v).toFixed(2);
export const redondo = (v: Valor) => dec(v).toDecimalPlaces(2);
