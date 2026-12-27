import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

/**
 * Estado del formulario de una calculadora. Si se abrió desde el historial («Volver a calcular»),
 * empieza con los datos guardados; si no, con los valores iniciales.
 */
type Amplio<T> = { [K in keyof T]: T[K] extends string ? string : T[K] extends boolean ? boolean : T[K] };

export function useDatos<I extends Record<string, string | boolean>>(valores: I): [Amplio<I>, <K extends keyof I>(clave: K, valor: Amplio<I>[K]) => void, (d: Amplio<I>) => void] {
  type T = Amplio<I>;
  const inicial = valores as T;
  const { datos } = useLocalSearchParams<{ datos?: string }>();
  const [estado, setEstado] = useState<T>(() => {
    if (!datos) return inicial;
    try {
      const leido = JSON.parse(datos) as Partial<T>;
      const limpio = Object.fromEntries(Object.entries(leido).filter(([k, v]) => k in inicial && typeof v === typeof inicial[k as keyof T]));
      return { ...inicial, ...limpio };
    } catch {
      return inicial;
    }
  });
  const cambiar = <K extends keyof I>(clave: K, valor: T[K]) => setEstado((e) => ({ ...e, [clave]: valor }));
  return [estado, cambiar, setEstado];
}
