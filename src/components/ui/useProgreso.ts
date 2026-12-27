import { useEffect, useRef, useState } from 'react';

import { useReducirMovimiento } from './movimiento';

/** Curva suave de salida (rápido al principio, lento al final). */
const suave = (t: number) => 1 - Math.pow(1 - t, 3);

/**
 * Avanza de 0 a 1 en `duracion` ms al montarse (o cuando cambia `clave`), cuadro a cuadro.
 * Con «reducir movimiento» devuelve 1 de inmediato. Sirve para gráficos que crecen y contadores.
 */
export function useProgreso(duracion = 700, clave: unknown = null, retraso = 0): number {
  const reducir = useReducirMovimiento();
  const [p, setP] = useState(0);
  const cuadro = useRef<number | null>(null);

  useEffect(() => {
    if (reducir) return;
    let inicio: number | null = null;
    const paso = (ahora: number) => {
      if (inicio == null) inicio = ahora + retraso;
      const t = Math.min(1, Math.max(0, (ahora - inicio) / duracion));
      setP(suave(t));
      if (t < 1) cuadro.current = requestAnimationFrame(paso);
    };
    cuadro.current = requestAnimationFrame(paso);
    return () => {
      if (cuadro.current != null) cancelAnimationFrame(cuadro.current);
    };
  }, [duracion, clave, retraso, reducir]);

  return reducir ? 1 : p;
}
