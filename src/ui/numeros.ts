/** Formato de números según la preferencia: «1.234,56» (coma decimal) o «1,234.56» (punto decimal). */
import { useMemo } from 'react';

import { conMiles, formatear, type Valor } from '../calc/decimal';
import { usePreferencias } from './preferencias';

export type Separador = 'coma' | 'punto';

/** Resultado exacto (15 cifras) con el separador decimal elegido. */
export function numeroConSeparador(v: Valor, separador: Separador): string {
  const t = formatear(v);
  if (separador === 'punto') return t;
  // Solo cambia el punto decimal: la parte entera del resultado no lleva separador de miles.
  return t.replace('.', ',');
}

/** Funciones de formato listas para las pantallas. */
export function useNumeros() {
  const { separador } = usePreferencias();
  return useMemo(
    () => ({
      separador,
      /** Resultado de la calculadora: 15 cifras, sin ceros sobrantes. */
      num: (v: Valor) => numeroConSeparador(v, separador),
      /** Monto en bolivianos con miles y 2 decimales. */
      bs: (v: Valor) => `Bs ${conMiles(v, 2, separador)}`,
      /** Número con miles y los decimales pedidos (por ejemplo, porcentajes con 2). */
      miles: (v: Valor, decimales = 2) => conMiles(v, decimales, separador),
      /** Porcentaje con 2 decimales: «12,50 %». */
      pct: (v: Valor) => `${conMiles(v, 2, separador)} %`,
    }),
    [separador],
  );
}
